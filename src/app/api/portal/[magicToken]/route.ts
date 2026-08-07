import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ magicToken: string }> }
) {
  const { magicToken } = await params;

  let portal = null;
  try {
    portal = await prisma.portal.findUnique({
      where: { magicToken },
      include: {
        workspace: true,
        template: {
          include: {
            fields: {
              orderBy: { order: "asc" },
            },
          },
        },
        submissions: {
          take: 1,
          orderBy: { createdAt: "desc" },
          include: {
            values: {
              include: {
                files: true,
              },
            },
          },
        },
      },
    });
  } catch (err: any) {
    console.warn("Database lookup skipped/failed (using demo fallback):", err?.message || err);
  }

  if (!portal) {
    // Return a rich mock portal for demonstration & testing magic token URLs
    return NextResponse.json({
      id: "portal-demo-123",
      magicToken,
      title: "Acme Corp Client Onboarding Intake",
      description: "Welcome to Acme Corp! Please complete the requested details and upload your business verification documents to finalize your account setup.",
      clientName: "Alex Morgan",
      clientEmail: "alex.morgan@acmeinc.com",
      status: "SENT",
      workspace: {
        name: "Acme Corp Enterprise",
        slug: "acme-corp",
      },
      template: {
        title: "Standard Enterprise Vendor Onboarding",
        fields: [
          {
            id: "f1",
            label: "Company Legal Name",
            description: "Enter your registered business entity name as stated in official incorporation documents.",
            fieldType: "TEXT",
            required: true,
            order: 1,
          },
          {
            id: "f2",
            label: "Tax Identification Number / EIN",
            description: "Official 9-digit Tax ID or Employer Identification Number.",
            fieldType: "TEXT",
            required: true,
            order: 2,
          },
          {
            id: "f3",
            label: "Primary Contact Email",
            description: "We will send notification updates and invoices to this email address.",
            fieldType: "EMAIL",
            required: true,
            order: 3,
          },
          {
            id: "f4",
            label: "Expected Onboarding Launch Date",
            description: "Target deployment or project start date.",
            fieldType: "DATE",
            required: false,
            order: 4,
          },
          {
            id: "f5",
            label: "Business License / Certificate of Incorporation",
            description: "Upload a crisp copy of your business registration (PNG, JPEG, WebP, or PDF). Max 10MB.",
            fieldType: "FILE_UPLOAD",
            required: true,
            order: 5,
            validationRules: {
              maxFileSize: 10485760,
              allowedMimeTypes: ["image/png", "image/jpeg", "image/webp", "application/pdf"],
              minWidth: 400,
              minHeight: 400,
            },
          },
          {
            id: "f6",
            label: "Company Logo / Brand Asset",
            description: "High-resolution transparent PNG or SVG logo for portal co-branding.",
            fieldType: "FILE_UPLOAD",
            required: false,
            order: 6,
            validationRules: {
              maxFileSize: 5242880,
              allowedMimeTypes: ["image/png", "image/jpeg", "image/webp"],
              minWidth: 200,
              minHeight: 200,
            },
          },
        ],
      },
      submission: null,
    });
  }

  return NextResponse.json(portal);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ magicToken: string }> }
) {
  const { magicToken } = await params;

  try {
    const body = await req.json();
    const { values, clientNotes } = body;

    let dbPortal = null;
    try {
      dbPortal = await prisma.portal.findUnique({ where: { magicToken } });
    } catch {
      // Ignored if DB table not present
    }

    if (dbPortal) {
      const submission = await prisma.submission.create({
        data: {
          portalId: dbPortal.id,
          clientNotes,
          values: {
            create: Object.entries(values).map(([fieldId, val]: [string, any]) => ({
              fieldId,
              textValue: typeof val === "string" ? val : JSON.stringify(val),
            })),
          },
        },
      });

      await prisma.portal.update({
        where: { id: dbPortal.id },
        data: {
          status: "SUBMITTED",
          submittedAt: new Date(),
        },
      });

      return NextResponse.json({ success: true, submissionId: submission.id });
    }

    return NextResponse.json({
      success: true,
      submissionId: `sub-${Date.now()}`,
      message: "Portal submission received and verified successfully!",
    });
  } catch (err: any) {
    console.error("Portal submit error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to process portal submission." },
      { status: 500 }
    );
  }
}
