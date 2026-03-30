import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-06-20",
});

export const PLANS = {
  pro: {
    name: "Pro Monthly",
    priceId: process.env.STRIPE_PRO_MONTHLY_PRICE_ID!,
    amount: 1900, // $19.00 in cents
    interval: "month" as const,
    description: "Unlimited AI requests",
  },
  payg: {
    name: "Pay-as-you-go Credits",
    priceId: process.env.STRIPE_PAY_PER_USE_PRICE_ID!,
    amount: 200, // $2.00 for 100 credits (100 x $0.02)
    description: "100 AI request credits",
    creditsPerPurchase: 100,
  },
} as const;

export type Plan = keyof typeof PLANS;

export async function createCheckoutSession({
  plan,
  userId,
  successUrl,
  cancelUrl,
}: {
  plan: Plan;
  userId: string;
  successUrl: string;
  cancelUrl: string;
}): Promise<Stripe.Checkout.Session> {
  const planConfig = PLANS[plan];

  if (plan === "pro") {
    return stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [
        {
          price: planConfig.priceId,
          quantity: 1,
        },
      ],
      metadata: {
        userId,
        plan,
      },
      success_url: successUrl,
      cancel_url: cancelUrl,
      allow_promotion_codes: true,
    });
  } else {
    // Pay-as-you-go: one-time payment for credits
    return stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: "WriteAI Credits — 100 AI Requests",
              description:
                "100 AI content generation credits. Never expire.",
            },
            unit_amount: planConfig.amount,
          },
          quantity: 1,
        },
      ],
      metadata: {
        userId,
        plan,
        credits: String(PLANS.payg.creditsPerPurchase),
      },
      success_url: successUrl,
      cancel_url: cancelUrl,
    });
  }
}

export function constructWebhookEvent(
  payload: string | Buffer,
  signature: string
): Stripe.Event {
  return stripe.webhooks.constructEvent(
    payload,
    signature,
    process.env.STRIPE_WEBHOOK_SECRET!
  );
}
