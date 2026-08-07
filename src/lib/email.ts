import { Resend } from "resend";

export function getResendClient() {
  const rawApiKey = process.env.RESEND_API_KEY || "";
  const resendApiKey = rawApiKey.replace(/['"“]/g, "").trim();
  return new Resend(resendApiKey || "re_placeholder");
}

export interface MagicLinkEmailOptions {
  clientEmail: string;
  clientName: string;
  portalTitle: string;
  magicToken: string;
  workspaceName?: string;
  baseUrl?: string;
}

export interface ReminderEmailOptions {
  clientEmail: string;
  clientName: string;
  portalTitle: string;
  magicToken: string;
  incompleteCount: number;
  workspaceName?: string;
  baseUrl?: string;
}

export async function sendMagicLinkPortalEmail(options: MagicLinkEmailOptions) {
  const {
    clientEmail,
    clientName,
    portalTitle,
    magicToken,
    workspaceName = "Acme Corp Agency",
    baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  } = options;

  const resend = getResendClient();
  const portalUrl = `${baseUrl}/p/${magicToken}`;

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #020617; color: #f8fafc; padding: 40px 20px; }
          .container { max-width: 560px; margin: 0 auto; background: #0f172a; border: 1px solid #1e293b; border-radius: 24px; padding: 32px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5); }
          .badge { display: inline-block; background: rgba(99, 102, 241, 0.15); border: 1px solid rgba(99, 102, 241, 0.3); color: #818cf8; font-size: 11px; font-weight: 700; padding: 4px 12px; border-radius: 9999px; text-transform: uppercase; letter-spacing: 0.05em; }
          h1 { font-size: 24px; font-weight: 800; color: #ffffff; margin-top: 16px; margin-bottom: 8px; }
          p { color: #94a3b8; font-size: 14px; line-height: 1.6; margin-bottom: 24px; }
          .btn { display: inline-block; background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%); color: #ffffff !important; font-weight: 700; font-size: 14px; text-decoration: none; padding: 14px 28px; border-radius: 16px; box-shadow: 0 10px 20px -5px rgba(99, 102, 241, 0.4); }
          .footer { border-top: 1px solid #1e293b; margin-top: 32px; padding-top: 20px; font-size: 12px; color: #64748b; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="badge">${workspaceName}</div>
          <h1>Action Required: ${portalTitle}</h1>
          <p>Hello ${clientName},</p>
          <p>Your service provider at <strong>${workspaceName}</strong> has prepared your secure client intake portal. Please use your magic link below to upload required assets and submit project details.</p>

          <div style="text-align: center; margin: 32px 0;">
            <a href="${portalUrl}" class="btn">Open Client Intake Portal &rarr;</a>
          </div>

          <p style="font-size: 12px; color: #64748b;">This secure portal link requires no password and utilizes 256-bit encryption. All uploaded assets are sanitized by Sharp.</p>

          <div class="footer">
            Powered by OnboardFlow &bull; Secure Client Onboarding Platform
          </div>
        </div>
      </body>
    </html>
  `;

  try {
    const data = await resend.emails.send({
      from: "OnboardFlow <onboarding@resend.dev>",
      to: [clientEmail],
      subject: `Action Required: ${portalTitle} - ${workspaceName}`,
      html,
    });
    return { success: true, data };
  } catch (error: any) {
    console.error("Failed to send magic link portal email:", error);
    return { success: false, error: error.message };
  }
}

export async function sendReminderEmail(options: ReminderEmailOptions) {
  const {
    clientEmail,
    clientName,
    portalTitle,
    magicToken,
    incompleteCount,
    workspaceName = "Acme Corp Agency",
    baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  } = options;

  const resend = getResendClient();
  const portalUrl = `${baseUrl}/p/${magicToken}`;

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #020617; color: #f8fafc; padding: 40px 20px; }
          .container { max-width: 560px; margin: 0 auto; background: #0f172a; border: 1px solid #1e293b; border-radius: 24px; padding: 32px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5); }
          .badge { display: inline-block; background: rgba(244, 63, 94, 0.15); border: 1px solid rgba(244, 63, 94, 0.3); color: #fb7185; font-size: 11px; font-weight: 700; padding: 4px 12px; border-radius: 9999px; text-transform: uppercase; letter-spacing: 0.05em; }
          h1 { font-size: 24px; font-weight: 800; color: #ffffff; margin-top: 16px; margin-bottom: 8px; }
          p { color: #94a3b8; font-size: 14px; line-height: 1.6; margin-bottom: 24px; }
          .btn { display: inline-block; background: linear-gradient(135deg, #f43f5e 0%, #e11d48 100%); color: #ffffff !important; font-weight: 700; font-size: 14px; text-decoration: none; padding: 14px 28px; border-radius: 16px; box-shadow: 0 10px 20px -5px rgba(244, 63, 94, 0.4); }
          .footer { border-top: 1px solid #1e293b; margin-top: 32px; padding-top: 20px; font-size: 12px; color: #64748b; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="badge">Reminder: ${incompleteCount} Pending Items</div>
          <h1>Complete Your Onboarding Form</h1>
          <p>Hello ${clientName},</p>
          <p>You have <strong>${incompleteCount} incomplete items</strong> remaining on your onboarding intake portal for <strong>${portalTitle}</strong>.</p>

          <div style="text-align: center; margin: 32px 0;">
            <a href="${portalUrl}" class="btn">Resume Client Onboarding Portal &rarr;</a>
          </div>

          <div class="footer">
            Powered by OnboardFlow &bull; ${workspaceName}
          </div>
        </div>
      </body>
    </html>
  `;

  try {
    const data = await resend.emails.send({
      from: "OnboardFlow Reminders <onboarding@resend.dev>",
      to: [clientEmail],
      subject: `Reminder: ${incompleteCount} Pending Onboarding Items - ${portalTitle}`,
      html,
    });
    return { success: true, data };
  } catch (error: any) {
    console.error("Failed to send reminder email:", error);
    return { success: false, error: error.message };
  }
}
