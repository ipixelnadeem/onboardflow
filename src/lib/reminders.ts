import { Resend } from "resend";

const resendApiKey = process.env.RESEND_API_KEY;
const resend = resendApiKey ? new Resend(resendApiKey) : null;

export interface ReminderEmailParams {
  clientEmail: string;
  clientName: string;
  portalTitle: string;
  magicToken: string;
  workspaceName: string;
  missingFieldsCount?: number;
}

export async function sendClientReminderEmail(params: ReminderEmailParams) {
  const portalUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/p/${params.magicToken}`;

  const emailHtml = `
    <div style="font-family: Arial, sans-serif; background-color: #020617; color: #f8fafc; padding: 40px; borderRadius: 16px;">
      <h2 style="color: #6366f1; font-size: 24px; margin-bottom: 8px;">${params.workspaceName} - Intake Reminder</h2>
      <p style="font-size: 16px; color: #cbd5e1; line-height: 1.5;">
        Hi ${params.clientName},
      </p>
      <p style="font-size: 15px; color: #94a3b8; line-height: 1.6;">
        This is a friendly reminder to complete your onboarding intake form for <strong>"${params.portalTitle}"</strong>.
        ${params.missingFieldsCount ? `You still have ${params.missingFieldsCount} required items remaining.` : ""}
      </p>
      <div style="margin: 32px 0;">
        <a href="${portalUrl}" style="background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%); color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 12px; font-weight: bold; display: inline-block;">
          Access Your Intake Portal &rarr;
        </a>
      </div>
      <p style="font-size: 12px; color: #64748b; margin-top: 32px;">
        Secured passwordless access via OnboardFlow. No account registration required.
      </p>
    </div>
  `;

  if (resend) {
    try {
      const data = await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL || "OnboardFlow <onboarding@resend.dev>",
        to: [params.clientEmail],
        subject: `Action Required: Complete your intake for ${params.portalTitle}`,
        html: emailHtml,
      });
      return { success: true, data };
    } catch (err: any) {
      console.error("Resend reminder email error:", err);
      return { success: false, error: err.message || "Failed to deliver email" };
    }
  }

  // Fallback transaction log if Resend API key is not configured yet
  console.log(`[MOCK EMAIL DELIVERED] Reminder sent to ${params.clientEmail} for portal "${params.portalTitle}". URL: ${portalUrl}`);
  return {
    success: true,
    mock: true,
    portalUrl,
    message: `Reminder email simulated for ${params.clientEmail}`,
  };
}
