import { NextRequest, NextResponse } from "next/server";
import { sendMagicLinkPortalEmail } from "@/lib/email";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const toEmail = searchParams.get("to") || "ipixelnadeem@gmail.com";

    const result = await sendMagicLinkPortalEmail({
      clientEmail: toEmail,
      clientName: "Nadeem Ansari",
      portalTitle: "Web Design & Brand Strategy Intake",
      magicToken: "demo-token-123",
      workspaceName: "Acme Corp Enterprise",
    });

    return NextResponse.json({
      message: `Test client invitation email sent successfully to ${toEmail}`,
      success: true,
      result,
    });
  } catch (err: any) {
    console.error("Test email send error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to send test email" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    let toEmail = "ipixelnadeem@gmail.com";
    try {
      const body = await req.json();
      if (body.toEmail) toEmail = body.toEmail;
    } catch (_) {}

    const result = await sendMagicLinkPortalEmail({
      clientEmail: toEmail,
      clientName: "Nadeem Ansari",
      portalTitle: "Web Design & Brand Strategy Intake",
      magicToken: "demo-token-123",
      workspaceName: "Acme Corp Enterprise",
    });

    return NextResponse.json({
      message: `Test client invitation email sent successfully to ${toEmail}`,
      success: true,
      result,
    });
  } catch (err: any) {
    console.error("Test email send error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to send test email" },
      { status: 500 }
    );
  }
}
