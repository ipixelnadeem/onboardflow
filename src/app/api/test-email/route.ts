import { NextResponse } from "next/server";
import { Resend } from "resend";

export async function GET(req: Request) {
  return handleSendTestEmail("ipixelnadeem@gmail.com");
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const recipient = body.email || body.to || "ipixelnadeem@gmail.com";
    return handleSendTestEmail(recipient);
  } catch (err) {
    return handleSendTestEmail("ipixelnadeem@gmail.com");
  }
}

async function handleSendTestEmail(recipient: string) {
  try {
    const rawApiKey = process.env.RESEND_API_KEY || "";
    const apiKey = rawApiKey.replace(/['"“]/g, "").trim();

    if (!apiKey) {
      return NextResponse.json({ error: "RESEND_API_KEY environment variable is missing" }, { status: 400 });
    }

    const resend = new Resend(apiKey);
    const data = await resend.emails.send({
      from: "OnboardFlow <onboarding@resend.dev>",
      to: [recipient],
      subject: "⚡ Resend Test Email - Client Magic Link Portal Verification",
      html: `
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
              <div class="badge">Test Invitation Email</div>
              <h1>Welcome to OnboardFlow!</h1>
              <p>Hello Alex Morgan,</p>
              <p>Your client onboarding portal link is active. Please click the button below to upload your corporate incorporation documents and complete intake items.</p>

              <div style="text-align: center; margin: 32px 0;">
                <a href="http://localhost:3000/p/demo-token-123" class="btn">Open Client Intake Portal &rarr;</a>
              </div>

              <div class="footer">
                OnboardFlow &bull; Secure Client Onboarding Platform
              </div>
            </div>
          </body>
        </html>
      `,
    });

    if (data.error) {
      console.error("Resend error response:", data.error);
      return NextResponse.json({ error: data.error.message || "Failed to send test email via Resend" }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      id: data.data?.id,
      recipient,
      message: "Test client invitation email sent successfully via Resend!",
    });
  } catch (error: any) {
    console.error("Test email route error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to send test email" },
      { status: 500 }
    );
  }
}
