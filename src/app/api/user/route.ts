import { NextRequest, NextResponse } from "next/server";
import { getOrCreateUser, getUserDailyUsage, FREE_DAILY_LIMIT } from "@/lib/db";
import { USER_COOKIE } from "@/lib/userId";
import { randomUUID } from "crypto";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  // Get or create user ID from cookie
  let userId = req.cookies.get(USER_COOKIE)?.value;
  const isNewUser = !userId;

  if (!userId) {
    userId = randomUUID();
  }

  const user = getOrCreateUser(userId);
  const dailyUsage = getUserDailyUsage(userId);
  const remainingFree = Math.max(0, FREE_DAILY_LIMIT - dailyUsage);

  const response = NextResponse.json({
    userId: user.id,
    plan: user.plan,
    isPro: user.isPro,
    credits: user.credits,
    dailyUsage,
    remainingFreeToday: remainingFree,
    totalUsage: user.totalUsage,
    freeDailyLimit: FREE_DAILY_LIMIT,
  });

  // Set cookie if new user
  if (isNewUser) {
    response.cookies.set(USER_COOKIE, userId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 365, // 1 year
      path: "/",
    });
  }

  return response;
}
