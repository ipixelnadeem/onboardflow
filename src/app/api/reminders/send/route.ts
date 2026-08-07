import { NextRequest, NextResponse } from "next/server";
import { sendReminderEmail, sendMagicLinkPortalEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { type, clientEmail, clientName, portalTitle, magicToken, workspaceName, missingFieldsCount } = body;

    if (!clientEmail || !magicToken) {
      return NextResponse.json({ error: "clientEmail and magicToken are required." }, { status: 400 });
    }

    if (type === "MAGIC_LINK") {
      const result = await sendMagicLinkPortalEmail({
        clientEmail,
        clientName: clientName || "Valued Client",
        portalTitle: portalTitle || "Client Intake Portal",
        magicToken,
        workspaceName: workspaceName || "Acme Corp Enterprise",
      });

      return NextResponse.json({
        message: `Magic Token Email sent via Resend to ${clientEmail}`,
        ...result,
      });
    }

    const result = await sendReminderEmail({
      clientEmail,
      clientName: clientName || "Valued Client",
      portalTitle: portalTitle || "Client Intake Portal",
      magicToken,
      workspaceName: workspaceName || "Acme Corp Enterprise",
      incompleteFieldsCount: missingFieldsCount || 2,
    });

    return NextResponse.json({
      message: `Automated Reminder Email sent via Resend to ${clientEmail}`,
      ...result,
    });
  } catch (err: any) {
    console.error("Reminder email trigger error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to trigger email via Resend." },
      { status: 500 }
    );
  }
}
