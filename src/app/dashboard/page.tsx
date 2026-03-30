"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

type ContentType =
  | "blog-post"
  | "email"
  | "social-media"
  | "product-description"
  | "ad-copy"
  | "landing-page";

type Tone =
  | "professional"
  | "casual"
  | "persuasive"
  | "informative"
  | "humorous";

interface UserState {
  userId: string;
  plan: string;
  isPro: boolean;
  credits: number;
  dailyUsage: number;
  remainingFreeToday: number;
  totalUsage: number;
  freeDailyLimit: number;
}

interface GenerationResult {
  content: string;
  usage: {
    inputTokens: number;
    outputTokens: number;
    plan: string;
    isPro: boolean;
    remainingFreeToday: number | null;
    remainingCredits: number | null;
    totalRequests: number;
  };
}

const CONTENT_TYPES: { value: ContentType; label: string; icon: string }[] = [
  { value: "blog-post", label: "Blog Post", icon: "✍️" },
  { value: "email", label: "Email", icon: "📧" },
  { value: "social-media", label: "Social Media", icon: "📱" },
  { value: "product-description", label: "Product Description", icon: "💼" },
  { value: "ad-copy", label: "Ad Copy", icon: "🎯" },
  { value: "landing-page", label: "Landing Page", icon: "📄" },
];

const TONES: { value: Tone; label: string }[] = [
  { value: "professional", label: "Professional" },
  { value: "casual", label: "Casual" },
  { value: "persuasive", label: "Persuasive" },
  { value: "informative", label: "Informative" },
  { value: "humorous", label: "Humorous" },
];

const EXAMPLE_PROMPTS: Record<ContentType, string> = {
  "blog-post":
    "Write a blog post about the top 5 benefits of intermittent fasting for busy professionals, including scientific evidence and practical tips.",
  email:
    "Write a cold outreach email to a potential enterprise client for a project management SaaS, focusing on reducing team meeting time by 40%.",
  "social-media":
    "Create an engaging LinkedIn post announcing our startup just hit $1M ARR, sharing lessons learned and gratitude for our team.",
  "product-description":
    "Write a product description for a premium noise-canceling headphone designed for remote workers who need deep focus.",
  "ad-copy":
    "Create Google Ads copy for an online fitness coaching app targeting 30-45 year old professionals who want to lose weight.",
  "landing-page":
    "Write landing page copy for a B2B invoicing software that helps freelancers get paid 2x faster.",
};

export default function DashboardPage() {
  const [user, setUser] = useState<UserState | null>(null);
  const [contentType, setContentType] = useState<ContentType>("blog-post");
  const [tone, setTone] = useState<Tone>("professional");
  const [wordCount, setWordCount] = useState<number>(500);
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [upgradeRequired, setUpgradeRequired] = useState(false);
  const [copied, setCopied] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fetchUser = useCallback(async () => {
    try {
      const res = await fetch("/api/user");
      if (res.ok) {
        const data = await res.json();
        setUser(data);
      }
    } catch {
      console.error("Failed to fetch user");
    }
  }, []);

  useEffect(() => {
    fetchUser();

    // Check for success/cancel params
    const params = new URLSearchParams(window.location.search);
    if (params.get("success") === "1") {
      const plan = params.get("plan");
      setSuccessMessage(
        plan === "pro"
          ? "Welcome to Pro! You now have unlimited AI requests."
          : "Credits added! You can now generate content."
      );
      // Clean up URL
      window.history.replaceState({}, "", "/dashboard");
      // Refresh user data
      setTimeout(fetchUser, 1000);
    } else if (params.get("canceled") === "1") {
      window.history.replaceState({}, "", "/dashboard");
    }
  }, [fetchUser]);

  const handleGenerate = async () => {
    if (!prompt.trim() || prompt.trim().length < 10) {
      setError("Please enter a more detailed prompt (at least 10 characters).");
      return;
    }

    if (!user) {
      setError("Loading user data, please wait...");
      return;
    }

    setIsGenerating(true);
    setError(null);
    setUpgradeRequired(false);
    setResult(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          contentType,
          tone,
          wordCount,
          userId: user.userId,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Generation failed. Please try again.");
        if (data.upgradeRequired) {
          setUpgradeRequired(true);
        }
        return;
      }

      setResult(data as GenerationResult);
      // Refresh user data to show updated usage
      fetchUser();
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCheckout = async (plan: "pro" | "payg") => {
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } catch {
      setError("Failed to open checkout. Please try again.");
    }
  };

  const handleCopy = async () => {
    if (!result?.content) return;
    await navigator.clipboard.writeText(result.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const usagePercent = user
    ? Math.min(
        100,
        ((user.dailyUsage ?? 0) / (user.freeDailyLimit ?? 5)) * 100
      )
    : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-2">
                <div className="w-7 h-7 rounded gradient-brand flex items-center justify-center">
                  <span className="text-white text-xs font-bold">W</span>
                </div>
                <span className="font-bold text-gray-900">WriteAI</span>
              </Link>
              <span className="text-gray-300">|</span>
              <span className="text-sm text-gray-500">Dashboard</span>
            </div>

            {/* Usage indicator */}
            {user && (
              <div className="flex items-center gap-4">
                {user.isPro ? (
                  <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                    Pro
                  </span>
                ) : user.plan === "payg" && user.credits > 0 ? (
                  <span className="text-sm text-gray-600">
                    <span className="font-semibold text-gray-900">
                      {user.credits}
                    </span>{" "}
                    credits
                  </span>
                ) : (
                  <div className="hidden sm:flex items-center gap-2">
                    <div className="w-24 bg-gray-200 rounded-full h-1.5">
                      <div
                        className="h-1.5 rounded-full bg-blue-500 transition-all"
                        style={{ width: `${usagePercent}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-500">
                      {user.remainingFreeToday}/{user.freeDailyLimit} free
                    </span>
                  </div>
                )}

                {!user.isPro && (
                  <button
                    onClick={() => handleCheckout("pro")}
                    className="text-xs font-semibold bg-gray-900 text-white px-3 py-1.5 rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    Upgrade to Pro
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Success banner */}
        {successMessage && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <svg
                className="w-5 h-5 text-green-500"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <p className="text-green-800 font-medium text-sm">{successMessage}</p>
            </div>
            <button
              onClick={() => setSuccessMessage(null)}
              className="text-green-600 hover:text-green-800"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Left column — controls */}
          <div className="lg:col-span-2 space-y-6">
            {/* Content type */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5">
              <h2 className="font-semibold text-gray-900 mb-4 text-sm uppercase tracking-wide">
                Content Type
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {CONTENT_TYPES.map((ct) => (
                  <button
                    key={ct.value}
                    onClick={() => setContentType(ct.value)}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      contentType === ct.value
                        ? "gradient-brand text-white shadow-sm"
                        : "bg-gray-50 text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <span>{ct.icon}</span>
                    <span>{ct.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Tone */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5">
              <h2 className="font-semibold text-gray-900 mb-4 text-sm uppercase tracking-wide">
                Tone
              </h2>
              <div className="flex flex-wrap gap-2">
                {TONES.map((t) => (
                  <button
                    key={t.value}
                    onClick={() => setTone(t.value)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                      tone === t.value
                        ? "bg-gray-900 text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Word count */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5">
              <h2 className="font-semibold text-gray-900 mb-4 text-sm uppercase tracking-wide">
                Target Length
              </h2>
              <div className="space-y-3">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>~{wordCount} words</span>
                  <span className="text-gray-400">
                    {wordCount <= 300
                      ? "Short"
                      : wordCount <= 700
                      ? "Medium"
                      : "Long"}
                  </span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={user?.isPro ? 2000 : 500}
                  step={50}
                  value={wordCount}
                  onChange={(e) => setWordCount(Number(e.target.value))}
                  className="w-full accent-blue-500"
                />
                <div className="flex justify-between text-xs text-gray-400">
                  <span>100</span>
                  <span>{user?.isPro ? "2,000" : "500 (Pro: 2,000)"}</span>
                </div>
              </div>
            </div>

            {/* Pricing cards for non-pro */}
            {user && !user.isPro && (
              <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl border border-blue-100 p-5">
                <h3 className="font-semibold text-gray-900 mb-1">
                  Unlock unlimited writing
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  You have{" "}
                  <strong>{user.remainingFreeToday} free requests</strong>{" "}
                  remaining today.
                </p>
                <div className="space-y-2">
                  <button
                    onClick={() => handleCheckout("pro")}
                    className="w-full gradient-brand text-white text-sm font-semibold py-2.5 rounded-xl hover:opacity-90 transition-opacity"
                  >
                    Go Pro — $19/month
                  </button>
                  <button
                    onClick={() => handleCheckout("payg")}
                    className="w-full bg-white text-gray-700 text-sm font-medium py-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors"
                  >
                    Buy 100 credits — $2
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right column — prompt + output */}
          <div className="lg:col-span-3 space-y-6">
            {/* Prompt */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-semibold text-gray-900 text-sm uppercase tracking-wide">
                  Your Prompt
                </h2>
                <button
                  onClick={() =>
                    setPrompt(EXAMPLE_PROMPTS[contentType])
                  }
                  className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                >
                  Use example
                </button>
              </div>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={`Describe what you want to write...\n\nExample: ${EXAMPLE_PROMPTS[contentType].substring(0, 80)}...`}
                rows={6}
                className="w-full text-sm text-gray-800 border border-gray-200 rounded-xl px-4 py-3 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400"
              />
              <div className="flex items-center justify-between mt-3">
                <span className="text-xs text-gray-400">
                  {prompt.length} characters
                </span>
                <button
                  onClick={handleGenerate}
                  disabled={isGenerating || !prompt.trim()}
                  className="flex items-center gap-2 gradient-brand text-white text-sm font-semibold px-6 py-2.5 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
                >
                  {isGenerating ? (
                    <>
                      <svg
                        className="animate-spin w-4 h-4"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                        />
                      </svg>
                      Generating...
                    </>
                  ) : (
                    <>
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 10V3L4 14h7v7l9-11h-7z"
                        />
                      </svg>
                      Generate
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Error state */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-5">
                <div className="flex items-start gap-3">
                  <svg
                    className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <div>
                    <p className="text-red-800 text-sm font-medium">{error}</p>
                    {upgradeRequired && (
                      <div className="mt-3 flex gap-3">
                        <button
                          onClick={() => handleCheckout("pro")}
                          className="text-xs font-semibold bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                        >
                          Upgrade to Pro — $19/mo
                        </button>
                        <button
                          onClick={() => handleCheckout("payg")}
                          className="text-xs font-semibold bg-white text-red-700 border border-red-200 px-4 py-2 rounded-lg hover:bg-red-50"
                        >
                          Buy 100 credits — $2
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Result */}
            {result && (
              <div className="bg-white rounded-2xl border border-gray-200 p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <h2 className="font-semibold text-gray-900 text-sm uppercase tracking-wide">
                      Generated Content
                    </h2>
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                      Ready
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400">
                      {result.usage.outputTokens} tokens
                    </span>
                    <button
                      onClick={handleGenerate}
                      className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                    >
                      Regenerate
                    </button>
                    <button
                      onClick={handleCopy}
                      className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-all ${
                        copied
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {copied ? (
                        <>
                          <svg
                            className="w-3.5 h-3.5"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                          Copied!
                        </>
                      ) : (
                        <>
                          <svg
                            className="w-3.5 h-3.5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                            />
                          </svg>
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                </div>
                <div className="bg-gray-50 rounded-xl p-4 max-h-[500px] overflow-y-auto">
                  <pre className="text-sm text-gray-800 whitespace-pre-wrap font-sans leading-relaxed">
                    {result.content}
                  </pre>
                </div>

                {/* Usage footer */}
                <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
                  <span>
                    {result.usage.totalRequests} total requests generated
                  </span>
                  {!result.usage.isPro && (
                    <span>
                      {result.usage.remainingFreeToday !== null && (
                        <>{result.usage.remainingFreeToday} free requests left today</>
                      )}
                      {result.usage.remainingCredits !== null && (
                        <>{result.usage.remainingCredits} credits remaining</>
                      )}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Empty state */}
            {!result && !error && !isGenerating && (
              <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-12 text-center">
                <div className="w-14 h-14 gradient-brand rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <svg
                    className="w-7 h-7 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 10V3L4 14h7v7l9-11h-7z"
                    />
                  </svg>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">
                  Ready to generate
                </h3>
                <p className="text-sm text-gray-500 max-w-xs mx-auto">
                  Choose your content type, set the tone, describe what you want
                  to write, and hit Generate.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
