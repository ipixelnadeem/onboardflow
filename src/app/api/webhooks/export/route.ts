import { NextRequest, NextResponse } from "next/server";
import { dispatchSubmissionWebhook, WebhookPayload } from "@/lib/webhooks";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { webhookUrl, submissionId, portalTitle, clientName, clientEmail, values, files } = body;

    const targetUrl = webhookUrl || process.env.DEFAULT_WEBHOOK_URL;

    const payload: WebhookPayload = {
      event: "submission.completed",
      submissionId: submissionId || `sub-${Date.now()}`,
      portalTitle: portalTitle || "Enterprise Client Onboarding",
      clientName: clientName || "Alex Morgan",
      clientEmail: clientEmail || "alex.morgan@acmeinc.com",
      submittedAt: new Date().toISOString(),
      workspace: {
        name: "Acme Corp Enterprise",
        slug: "acme-corp",
      },
      values: values || { companyLegalName: "Acme Corp", ein: "12-3456789" },
      files: files || [
        {
          filename: "business_registration_sharp_verified.png",
          mimeType: "image/png",
          sizeBytes: 1048576,
          sha256Hash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
          sanitized: true,
          metadata: { width: 1920, height: 1080, format: "png" },
        },
      ],
    };

    if (!targetUrl) {
      // Mock success response if no target URL is provided
      return NextResponse.json({
        success: true,
        mock: true,
        payload,
        message: "Webhook payload generated and validated successfully (No endpoint URL configured).",
      });
    }

    const result = await dispatchSubmissionWebhook(targetUrl, payload);
    return NextResponse.json(result);
  } catch (err: any) {
    console.error("Export webhook route error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to trigger export webhook." },
      { status: 500 }
    );
  }
}
