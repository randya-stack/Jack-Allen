import { NextRequest, NextResponse } from "next/server";
import { anthropic, buildSystemPrompt } from "@/lib/anthropic";
import type { ContentType, Tone } from "@/lib/anthropic";
import {
  canUserGenerate,
  incrementUsage,
  decrementCredits,
  getOrCreateUser,
  FREE_DAILY_LIMIT,
  getUserDailyUsage,
} from "@/lib/db";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { prompt, contentType, tone, wordCount, userId } = body as {
      prompt: string;
      contentType: ContentType;
      tone: Tone;
      wordCount?: number;
      userId: string;
    };

    // Validate inputs
    if (!prompt || typeof prompt !== "string" || prompt.trim().length < 10) {
      return NextResponse.json(
        { error: "Prompt must be at least 10 characters." },
        { status: 400 }
      );
    }

    if (!userId) {
      return NextResponse.json(
        { error: "User ID is required." },
        { status: 400 }
      );
    }

    const validContentTypes: ContentType[] = [
      "blog-post",
      "email",
      "social-media",
      "product-description",
      "ad-copy",
      "landing-page",
    ];
    if (!validContentTypes.includes(contentType)) {
      return NextResponse.json(
        { error: "Invalid content type." },
        { status: 400 }
      );
    }

    // Check if user can generate (rate limiting / subscription check)
    const permission = canUserGenerate(userId);
    if (!permission.allowed) {
      return NextResponse.json(
        {
          error: permission.reason,
          upgradeRequired: true,
        },
        { status: 429 }
      );
    }

    const user = getOrCreateUser(userId);
    const systemPrompt = buildSystemPrompt(contentType, tone, wordCount);

    // Call Claude API
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: Math.min((wordCount ?? 500) * 2, 4096),
      system: systemPrompt,
      messages: [
        {
          role: "user",
          content: prompt.trim(),
        },
      ],
    });

    const content = message.content[0];
    if (content.type !== "text") {
      throw new Error("Unexpected response type from AI");
    }

    // Deduct from appropriate quota
    if (user.isPro) {
      // Pro users: just track usage
      incrementUsage(userId);
    } else if (user.plan === "payg" && user.credits > 0) {
      // PAYG: deduct a credit
      decrementCredits(userId);
      incrementUsage(userId);
    } else {
      // Free tier: increment daily usage
      incrementUsage(userId);
    }

    // Get fresh user state for response
    const updatedUser = getOrCreateUser(userId);
    const dailyUsage = getUserDailyUsage(userId);
    const remainingFree = Math.max(0, FREE_DAILY_LIMIT - dailyUsage);

    return NextResponse.json({
      content: content.text,
      usage: {
        inputTokens: message.usage.input_tokens,
        outputTokens: message.usage.output_tokens,
        plan: updatedUser.plan,
        isPro: updatedUser.isPro,
        remainingFreeToday: updatedUser.isPro ? null : remainingFree,
        remainingCredits: updatedUser.plan === "payg" ? updatedUser.credits : null,
        totalRequests: updatedUser.totalUsage,
      },
    });
  } catch (error: unknown) {
    console.error("Generate error:", error);

    if (error instanceof Error && error.message.includes("rate_limit")) {
      return NextResponse.json(
        { error: "AI service is temporarily busy. Please try again in a moment." },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { error: "Failed to generate content. Please try again." },
      { status: 500 }
    );
  }
}
