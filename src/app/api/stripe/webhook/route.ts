import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature");

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event: any;

  if (webhookSecret && signature) {
    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err: any) {
      console.error(`Webhook Signature verification failed:`, err.message);
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }
  } else {
    // Parse event body directly if secret is not set (development mode)
    try {
      event = JSON.parse(body);
    } catch (err) {
      return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
    }
  }

  // Handle Event Types
  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      const workspaceId = session.metadata?.workspaceId;
      const planName = session.metadata?.planName;

      console.log(`💳 Stripe Webhook: Subscription activated for Workspace ${workspaceId} (${planName})`);

      if (workspaceId) {
        try {
          await prisma.workspace.update({
            where: { id: workspaceId },
            data: { name: `${planName} Workspace` },
          });
        } catch (err) {
          console.warn(`Could not update workspace database record:`, err);
        }
      }
      break;
    }
    case "customer.subscription.deleted": {
      const subscription = event.data.object;
      console.log(`⚠️ Stripe Webhook: Subscription canceled: ${subscription.id}`);
      break;
    }
    default:
      console.log(`Unhandled Stripe event type: ${event.type}`);
  }

  return NextResponse.json({ received: true });
}
