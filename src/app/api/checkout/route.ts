import { NextRequest, NextResponse } from "next/server";
import { createCheckoutSession } from "@/lib/stripe";
import type { Plan } from "@/lib/stripe";
import { USER_COOKIE } from "@/lib/userId";
import { randomUUID } from "crypto";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { plan } = body as { plan: Plan };

    if (!plan || !["pro", "payg"].includes(plan)) {
      return NextResponse.json(
        { error: "Invalid plan. Must be 'pro' or 'payg'." },
        { status: 400 }
      );
    }

    // Get user ID from cookie
    let userId = req.cookies.get(USER_COOKIE)?.value;
    if (!userId) {
      userId = randomUUID();
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

    const session = await createCheckoutSession({
      plan,
      userId,
      successUrl: `${appUrl}/dashboard?success=1&plan=${plan}`,
      cancelUrl: `${appUrl}/dashboard?canceled=1`,
    });

    const response = NextResponse.json({ url: session.url });

    // Ensure user cookie is set
    if (!req.cookies.get(USER_COOKIE)) {
      response.cookies.set(USER_COOKIE, userId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 365,
        path: "/",
      });
    }

    return response;
  } catch (error: unknown) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      { error: "Failed to create checkout session." },
      { status: 500 }
    );
  }
}
