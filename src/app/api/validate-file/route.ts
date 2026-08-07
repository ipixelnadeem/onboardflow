import { NextRequest, NextResponse } from "next/server";
import { validateAndProcessFile } from "@/lib/file-validator";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const maxSizeBytesStr = formData.get("maxSizeBytes") as string | null;
    const allowedMimesStr = formData.get("allowedMimeTypes") as string | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided in request form data." }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const maxSizeBytes = maxSizeBytesStr ? parseInt(maxSizeBytesStr, 10) : 10 * 1024 * 1024;
    const allowedMimeTypes = allowedMimesStr
      ? JSON.parse(allowedMimesStr)
      : ["image/jpeg", "image/png", "image/webp", "image/gif", "application/pdf"];

    const result = await validateAndProcessFile(buffer, file.type, {
      maxSizeBytes,
      allowedMimeTypes,
      sanitizeImage: true,
    });

    if (!result.isValid) {
      return NextResponse.json(
        {
          isValid: false,
          error: result.error,
          mimeType: result.mimeType,
          sizeBytes: result.sizeBytes,
        },
        { status: 422 }
      );
    }

    // Generate base64 preview data URL if image
    let previewDataUrl: string | undefined = undefined;
    if (result.sanitizedBuffer && result.mimeType.startsWith("image/")) {
      previewDataUrl = `data:${result.mimeType};base64,${result.sanitizedBuffer.toString("base64")}`;
    }

    return NextResponse.json({
      isValid: true,
      filename: file.name,
      mimeType: result.mimeType,
      detectedFormat: result.detectedFormat,
      sizeBytes: result.sizeBytes,
      sha256Hash: result.sha256Hash,
      metadata: result.metadata,
      sanitized: true,
      previewDataUrl,
    });
  } catch (err: any) {
    console.error("Error validating file:", err);
    return NextResponse.json(
      { error: err.message || "An unexpected error occurred during file validation." },
      { status: 500 }
    );
  }
}
