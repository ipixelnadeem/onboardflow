import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";

export async function POST(req: Request) {
  try {
    const { planName, isAnnual, workspaceId } = await req.json();

    if (!planName) {
      return NextResponse.json({ error: "Plan name is required" }, { status: 400 });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    // Create Stripe Checkout Session
    if (process.env.STRIPE_SECRET_KEY && process.env.STRIPE_SECRET_KEY.startsWith("sk_")) {
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: [
          {
            price_data: {
              currency: "usd",
              product_data: {
                name: `OnboardFlow ${planName} Plan`,
                description: `SaaS subscription for workspace ${workspaceId || "Acme Corp"}`,
              },
              unit_amount: (isAnnual ? (planName === "Pro Agency" ? 39 : 79) : (planName === "Pro Agency" ? 49 : 99)) * 100,
              recurring: {
                interval: isAnnual ? "year" : "month",
              },
            },
            quantity: 1,
          },
        ],
        mode: "subscription",
        success_url: `${appUrl}/pricing?success=true&plan=${encodeURIComponent(planName)}`,
        cancel_url: `${appUrl}/pricing?canceled=true`,
        metadata: {
          workspaceId: workspaceId || "ws-1",
          planName,
        },
      });

      return NextResponse.json({ url: session.url });
    }

    // Mock response for development when API keys are not live
    return NextResponse.json({
      url: `${appUrl}/pricing?success=true&plan=${encodeURIComponent(planName)}`,
      mock: true,
      message: `Mock Stripe Checkout Session created for ${planName} (${isAnnual ? "Annual" : "Monthly"})`,
    });
  } catch (error: any) {
    console.error("Stripe Checkout Session error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create Stripe checkout session" },
      { status: 500 }
    );
  }
}
