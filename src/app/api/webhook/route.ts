import { NextRequest, NextResponse } from "next/server";
import { constructWebhookEvent, PLANS } from "@/lib/stripe";
import {
  activatePro,
  deactivatePro,
  addCredits,
  getOrCreateUser,
  updateUser,
} from "@/lib/db";
import Stripe from "stripe";

export const runtime = "nodejs";

// Stripe requires the raw body to construct the event
export async function POST(req: NextRequest) {
  const payload = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = constructWebhookEvent(payload, signature);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("Webhook signature verification failed:", message);
    return NextResponse.json({ error: `Webhook error: ${message}` }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;
        const plan = session.metadata?.plan;

        if (!userId) {
          console.error("No userId in checkout session metadata");
          break;
        }

        if (plan === "pro" && session.subscription) {
          const customerId = session.customer as string;
          const subscriptionId = session.subscription as string;
          activatePro(userId, customerId, subscriptionId);
          console.log(`Pro activated for user ${userId}`);
        } else if (plan === "payg") {
          const credits = parseInt(session.metadata?.credits ?? "100");
          addCredits(userId, credits);
          // Update plan to payg if they're on free
          const user = getOrCreateUser(userId);
          if (user.plan === "free") {
            updateUser(userId, { plan: "payg" });
          }
          console.log(`Added ${credits} credits for user ${userId}`);
        }
        break;
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        if (subscription.status === "active") {
          // Re-activate if suspended
          const customerId = subscription.customer as string;
          // Find user by stripeCustomerId - in production use a DB query
          console.log(`Subscription updated for customer ${customerId}: ${subscription.status}`);
        }
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        // Find user by subscription ID and deactivate pro
        // In production, do a real DB lookup
        console.log(`Subscription cancelled: ${subscription.id}`);
        // For prototype: we'd look up userId by subscription ID
        // deactivatePro(userId)
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        console.error(`Payment failed for customer ${invoice.customer}`);
        // In production: send dunning email, suspend access after grace period
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }
  } catch (error) {
    console.error("Error processing webhook event:", error);
    // Return 200 to prevent Stripe from retrying
  }

  return NextResponse.json({ received: true });
}
