import { NextResponse } from "next/server";
import { Resend } from "resend";

const rawKey = process.env.RESEND_API_KEY || "";
const apiKey = rawKey.replace(/['"“]/g, "").trim();
const resend = new Resend(apiKey);

export async function GET(req: Request) {
  return handleSendTestEmail("ipixelnadeem@gmail.com");
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const recipient = body.to || body.email || "ipixelnadeem@gmail.com";
    return handleSendTestEmail(recipient);
  } catch (err) {
    return handleSendTestEmail("ipixelnadeem@gmail.com");
  }
}

async function handleSendTestEmail(recipient: string) {
  try {
    if (!apiKey) {
      return NextResponse.json({ error: "RESEND_API_KEY environment variable is missing" }, { status: 400 });
    }

    const data = await resend.emails.send({
      from: "OnboardFlow <onboarding@resend.dev>",
      to: [recipient],
      subject: "⚡ Resend API Key Verification - OnboardFlow",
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
              .code-box { background: #020617; border: 1px solid #1e293b; padding: 16px; border-radius: 16px; font-family: monospace; font-size: 13px; color: #34d399; margin-bottom: 24px; }
              .footer { border-top: 1px solid #1e293b; padding-top: 20px; font-size: 12px; color: #64748b; text-align: center; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="badge">API Verification Successful</div>
              <h1>Resend API Key Verified!</h1>
              <p>Hello! Your Resend API key configuration on <strong>OnboardFlow</strong> is working perfectly. Transactional emails and client magic links can now be dispatched smoothly.</p>

              <div class="code-box">
                Status: ACTIVE ✓<br>
                Recipient: ${recipient}<br>
                Timestamp: ${new Date().toISOString()}
              </div>

              <div class="footer">
                OnboardFlow &bull; Automated Client Intake & Verification Platform
              </div>
            </div>
          </body>
        </html>
      `,
    });

    if (data.error) {
      console.error("Resend error response:", data.error);
      return NextResponse.json({ error: data.error.message || "Failed to send email via Resend" }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      id: data.data?.id,
      recipient,
      message: "Test email dispatched successfully via Resend!",
    });
  } catch (error: any) {
    console.error("Resend send email error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error dispatching email" },
      { status: 500 }
    );
  }
}
