import sharp from "sharp";
import crypto from "crypto";

export interface FileValidationOptions {
  maxSizeBytes?: number; // default 10MB
  allowedMimeTypes?: string[];
  minWidth?: number;
  maxWidth?: number;
  minHeight?: number;
  maxHeight?: number;
  sanitizeImage?: boolean; // Re-encode image with sharp to strip EXIF and dangerous tags
}

export interface ImageMetadataInfo {
  format?: string;
  width?: number;
  height?: number;
  space?: string;
  channels?: number;
  hasAlpha?: boolean;
  isProgressive?: boolean;
  orientation?: number;
}

export interface FileValidationResult {
  isValid: boolean;
  mimeType: string;
  detectedFormat: string;
  sizeBytes: number;
  sha256Hash: string;
  error?: string;
  metadata?: ImageMetadataInfo;
  sanitizedBuffer?: Buffer;
}

// Magic bytes signatures for popular file types
const MAGIC_SIGNATURES: { mime: string; format: string; check: (buf: Buffer) => boolean }[] = [
  {
    mime: "image/png",
    format: "png",
    check: (buf) =>
      buf.length >= 8 &&
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a,
  },
  {
    mime: "image/jpeg",
    format: "jpeg",
    check: (buf) => buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff,
  },
  {
    mime: "image/webp",
    format: "webp",
    check: (buf) =>
      buf.length >= 12 &&
      buf.toString("ascii", 0, 4) === "RIFF" &&
      buf.toString("ascii", 8, 12) === "WEBP",
  },
  {
    mime: "image/gif",
    format: "gif",
    check: (buf) =>
      buf.length >= 6 &&
      (buf.toString("ascii", 0, 6) === "GIF87a" || buf.toString("ascii", 0, 6) === "GIF89a"),
  },
  {
    mime: "image/tiff",
    format: "tiff",
    check: (buf) =>
      buf.length >= 4 &&
      ((buf[0] === 0x49 && buf[1] === 0x49 && buf[2] === 0x2a && buf[3] === 0x00) ||
        (buf[0] === 0x4d && buf[1] === 0x4d && buf[2] === 0x00 && buf[3] === 0x2a)),
  },
  {
    mime: "application/pdf",
    format: "pdf",
    check: (buf) => buf.length >= 4 && buf.toString("ascii", 0, 4) === "%PDF",
  },
];

/**
 * Inspect magic bytes of a buffer to verify authentic file signature
 */
export function detectMagicFileType(buffer: Buffer): { mime: string; format: string } | null {
  for (const sig of MAGIC_SIGNATURES) {
    if (sig.check(buffer)) {
      return { mime: sig.mime, format: sig.format };
    }
  }
  return null;
}

/**
 * Server-side file validator using Sharp for image metadata inspection and EXIF stripping
 */
export async function validateAndProcessFile(
  buffer: Buffer,
  declaredMimeType: string,
  options: FileValidationOptions = {}
): Promise<FileValidationResult> {
  const maxSizeBytes = options.maxSizeBytes ?? 10 * 1024 * 1024; // 10MB default
  const allowedMimeTypes = options.allowedMimeTypes ?? [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "application/pdf",
  ];

  const sha256Hash = crypto.createHash("sha256").update(buffer).digest("hex");
  const sizeBytes = buffer.length;

  // 1. Size Check
  if (sizeBytes > maxSizeBytes) {
    const sizeMb = (maxSizeBytes / (1024 * 1024)).toFixed(1);
    return {
      isValid: false,
      mimeType: declaredMimeType,
      detectedFormat: "unknown",
      sizeBytes,
      sha256Hash,
      error: `File size (${(sizeBytes / (1024 * 1024)).toFixed(2)}MB) exceeds the maximum allowed limit of ${sizeMb}MB.`,
    };
  }

  // 2. Magic Bytes Inspection
  const detected = detectMagicFileType(buffer);
  if (!detected) {
    return {
      isValid: false,
      mimeType: declaredMimeType,
      detectedFormat: "unknown",
      sizeBytes,
      sha256Hash,
      error: "Invalid file signature (magic bytes mismatch). File headers do not match allowed formats.",
    };
  }

  // Check if detected type matches allowed types
  if (!allowedMimeTypes.includes(detected.mime)) {
    return {
      isValid: false,
      mimeType: detected.mime,
      detectedFormat: detected.format,
      sizeBytes,
      sha256Hash,
      error: `File type '${detected.mime}' is not permitted. Allowed formats: ${allowedMimeTypes.join(", ")}.`,
    };
  }

  // 3. Document / Non-Image File Handling (e.g. PDF)
  if (detected.mime === "application/pdf") {
    return {
      isValid: true,
      mimeType: detected.mime,
      detectedFormat: detected.format,
      sizeBytes,
      sha256Hash,
      sanitizedBuffer: buffer,
    };
  }

  // 4. Sharp Image Inspection & Processing
  try {
    const image = sharp(buffer);
    const meta = await image.metadata();

    const imageMetadata: ImageMetadataInfo = {
      format: meta.format,
      width: meta.width,
      height: meta.height,
      space: meta.space,
      channels: meta.channels,
      hasAlpha: meta.hasAlpha,
      isProgressive: meta.isProgressive,
      orientation: meta.orientation,
    };

    // Dimension validations
    if (options.minWidth && meta.width && meta.width < options.minWidth) {
      return {
        isValid: false,
        mimeType: detected.mime,
        detectedFormat: detected.format,
        sizeBytes,
        sha256Hash,
        metadata: imageMetadata,
        error: `Image width (${meta.width}px) is less than required minimum of ${options.minWidth}px.`,
      };
    }

    if (options.maxWidth && meta.width && meta.width > options.maxWidth) {
      return {
        isValid: false,
        mimeType: detected.mime,
        detectedFormat: detected.format,
        sizeBytes,
        sha256Hash,
        metadata: imageMetadata,
        error: `Image width (${meta.width}px) exceeds maximum allowed of ${options.maxWidth}px.`,
      };
    }

    if (options.minHeight && meta.height && meta.height < options.minHeight) {
      return {
        isValid: false,
        mimeType: detected.mime,
        detectedFormat: detected.format,
        sizeBytes,
        sha256Hash,
        metadata: imageMetadata,
        error: `Image height (${meta.height}px) is less than required minimum of ${options.minHeight}px.`,
      };
    }

    if (options.maxHeight && meta.height && meta.height > options.maxHeight) {
      return {
        isValid: false,
        mimeType: detected.mime,
        detectedFormat: detected.format,
        sizeBytes,
        sha256Hash,
        metadata: imageMetadata,
        error: `Image height (${meta.height}px) exceeds maximum allowed of ${options.maxHeight}px.`,
      };
    }

    // 5. Image Sanitization with Sharp
    // Rotate auto-orientates based on EXIF, then strip EXIF/metadata tags by default to sanitize
    let sanitizedBuffer = buffer;
    if (options.sanitizeImage !== false) {
      if (meta.format === "png") {
        sanitizedBuffer = await sharp(buffer).rotate().png({ compressionLevel: 8 }).toBuffer();
      } else if (meta.format === "jpeg") {
        sanitizedBuffer = await sharp(buffer).rotate().jpeg({ quality: 90 }).toBuffer();
      } else if (meta.format === "webp") {
        sanitizedBuffer = await sharp(buffer).rotate().webp({ quality: 88 }).toBuffer();
      } else if (meta.format === "gif") {
        sanitizedBuffer = await sharp(buffer).gif().toBuffer();
      } else {
        sanitizedBuffer = await sharp(buffer).rotate().toBuffer();
      }
    }

    return {
      isValid: true,
      mimeType: detected.mime,
      detectedFormat: detected.format,
      sizeBytes: sanitizedBuffer.length,
      sha256Hash: crypto.createHash("sha256").update(sanitizedBuffer).digest("hex"),
      metadata: imageMetadata,
      sanitizedBuffer,
    };
  } catch (err: any) {
    return {
      isValid: false,
      mimeType: detected.mime,
      detectedFormat: detected.format,
      sizeBytes,
      sha256Hash,
      error: `Failed to parse image data: ${err.message || "Corrupted or malformed image buffer."}`,
    };
  }
}
