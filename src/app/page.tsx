"use client";

import Link from "next/link";
import { useState } from "react";

const features = [
  {
    icon: "✍️",
    title: "Blog Posts & Articles",
    description:
      "Generate SEO-optimized blog posts in seconds. Just provide a topic and let AI do the heavy lifting.",
  },
  {
    icon: "📧",
    title: "Email Campaigns",
    description:
      "Write compelling cold emails, newsletters, and follow-ups that convert readers into customers.",
  },
  {
    icon: "📱",
    title: "Social Media Copy",
    description:
      "Create engaging posts for Twitter, LinkedIn, and Instagram tailored to each platform's style.",
  },
  {
    icon: "💼",
    title: "Product Descriptions",
    description:
      "Write persuasive product descriptions that highlight benefits and drive purchase decisions.",
  },
  {
    icon: "🎯",
    title: "Ad Copy",
    description:
      "Generate high-converting ad copy for Google Ads, Facebook, and other platforms instantly.",
  },
  {
    icon: "📄",
    title: "Landing Pages",
    description:
      "Craft compelling landing page copy with clear value propositions and strong calls-to-action.",
  },
];

const tiers = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Perfect for trying out WriteAI",
    features: [
      "5 AI requests per day",
      "All content types",
      "Up to 500 words per request",
      "Standard speed",
      "Community support",
    ],
    cta: "Start Free",
    href: "/dashboard",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$19",
    period: "per month",
    description: "For creators and small businesses",
    features: [
      "Unlimited AI requests",
      "All content types",
      "Up to 2,000 words per request",
      "Priority speed",
      "Email support",
      "Tone & style control",
      "Export to markdown/HTML",
    ],
    cta: "Start Pro",
    href: "/checkout?plan=pro",
    highlighted: true,
  },
  {
    name: "Pay-as-you-go",
    price: "$0.02",
    period: "per request",
    description: "For occasional or high-volume users",
    features: [
      "No monthly commitment",
      "All content types",
      "Up to 2,000 words per request",
      "Priority speed",
      "Email support",
      "Bulk purchase discounts",
    ],
    cta: "Buy Credits",
    href: "/checkout?plan=payg",
    highlighted: false,
  },
];

const testimonials = [
  {
    name: "Sarah K.",
    role: "Content Marketer",
    text: "WriteAI cut my content creation time by 80%. I now publish 3x more blog posts per week without sacrificing quality.",
    avatar: "SK",
  },
  {
    name: "Marcus T.",
    role: "SaaS Founder",
    text: "Our cold email open rates jumped from 12% to 31% after switching to AI-generated copy. The ROI is insane.",
    avatar: "MT",
  },
  {
    name: "Priya R.",
    role: "E-commerce Owner",
    text: "Writing product descriptions used to take me hours. Now I generate 50 descriptions in under 10 minutes.",
    avatar: "PR",
  },
];

export default function LandingPage() {
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "annual">(
    "monthly"
  );

  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg gradient-brand flex items-center justify-center">
                <span className="text-white text-sm font-bold">W</span>
              </div>
              <span className="font-bold text-xl text-gray-900">WriteAI</span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <a
                href="#features"
                className="text-gray-600 hover:text-gray-900 text-sm font-medium"
              >
                Features
              </a>
              <a
                href="#pricing"
                className="text-gray-600 hover:text-gray-900 text-sm font-medium"
              >
                Pricing
              </a>
              <a
                href="#testimonials"
                className="text-gray-600 hover:text-gray-900 text-sm font-medium"
              >
                Testimonials
              </a>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/dashboard"
                className="text-sm font-medium text-gray-600 hover:text-gray-900"
              >
                Sign in
              </Link>
              <Link
                href="/dashboard"
                className="text-sm font-medium bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
              >
                Get started free
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 text-sm font-medium px-4 py-2 rounded-full mb-6">
            <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
            Powered by Claude AI
          </div>
          <h1 className="text-5xl sm:text-7xl font-extrabold text-gray-900 leading-tight mb-6">
            Write 10x faster with{" "}
            <span className="gradient-text">AI that actually works</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10">
            Generate blog posts, emails, ads, and social media copy in seconds.
            No more writer&apos;s block. Start free, upgrade when you&apos;re
            ready.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/dashboard"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-semibold text-white gradient-brand rounded-xl shadow-lg hover:opacity-90 transition-opacity"
            >
              Start writing for free
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 7l5 5m0 0l-5 5m5-5H6"
                />
              </svg>
            </Link>
            <a
              href="#pricing"
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
            >
              View pricing
            </a>
          </div>
          <p className="mt-4 text-sm text-gray-500">
            No credit card required. 5 free requests daily.
          </p>
        </div>

        {/* Hero preview */}
        <div className="max-w-4xl mx-auto mt-16">
          <div className="bg-gray-900 rounded-2xl shadow-2xl overflow-hidden border border-gray-700">
            <div className="flex items-center gap-2 px-4 py-3 bg-gray-800 border-b border-gray-700">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span className="text-gray-400 text-sm ml-2">
                WriteAI Dashboard
              </span>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-400 text-xs font-medium mb-2 uppercase tracking-wide">
                    Your prompt
                  </p>
                  <div className="bg-gray-800 rounded-lg p-4">
                    <p className="text-gray-300 text-sm">
                      Write a compelling blog post introduction about the
                      benefits of remote work for software developers, including
                      statistics...
                    </p>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <span className="text-xs bg-blue-900 text-blue-300 px-2 py-1 rounded">
                      Blog Post
                    </span>
                    <span className="text-xs bg-purple-900 text-purple-300 px-2 py-1 rounded">
                      Professional
                    </span>
                    <span className="text-xs bg-green-900 text-green-300 px-2 py-1 rounded">
                      500 words
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-gray-400 text-xs font-medium mb-2 uppercase tracking-wide">
                    AI output
                  </p>
                  <div className="bg-gray-800 rounded-lg p-4">
                    <p className="text-gray-300 text-sm leading-relaxed">
                      <span className="text-green-400">
                        The Remote Revolution: Why Software Developers Are Never
                        Going Back
                      </span>
                      <br />
                      <br />
                      In 2023, 65% of software developers reported higher
                      productivity working remotely—and the numbers don&apos;t
                      lie. From eliminating soul-crushing commutes to
                      customizing your perfect dev environment...
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 bg-gray-50 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Everything you need to write faster
            </h2>
            <p className="text-xl text-gray-600">
              Six content types. Unlimited possibilities.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((f) => (
              <div
                key={f.title}
                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
              >
                <div className="text-3xl mb-4">{f.icon}</div>
                <h3 className="font-semibold text-gray-900 text-lg mb-2">
                  {f.title}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {f.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Simple, transparent pricing
            </h2>
            <p className="text-xl text-gray-600 mb-8">
              Start free. Scale as you grow.
            </p>
            <div className="inline-flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
              <button
                onClick={() => setBillingPeriod("monthly")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  billingPeriod === "monthly"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBillingPeriod("annual")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  billingPeriod === "annual"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Annual{" "}
                <span className="text-green-600 font-semibold">-20%</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {tiers.map((tier) => (
              <div
                key={tier.name}
                className={`relative rounded-2xl p-8 ${
                  tier.highlighted
                    ? "gradient-brand text-white shadow-2xl scale-105"
                    : "bg-white border border-gray-200 shadow-sm"
                }`}
              >
                {tier.highlighted && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-yellow-400 text-yellow-900 text-xs font-bold px-4 py-1 rounded-full uppercase tracking-wide">
                    Most Popular
                  </div>
                )}
                <div className="mb-6">
                  <h3
                    className={`font-bold text-xl mb-1 ${
                      tier.highlighted ? "text-white" : "text-gray-900"
                    }`}
                  >
                    {tier.name}
                  </h3>
                  <p
                    className={`text-sm mb-4 ${
                      tier.highlighted ? "text-blue-100" : "text-gray-500"
                    }`}
                  >
                    {tier.description}
                  </p>
                  <div className="flex items-baseline gap-1">
                    <span
                      className={`text-4xl font-extrabold ${
                        tier.highlighted ? "text-white" : "text-gray-900"
                      }`}
                    >
                      {tier.name === "Pro" && billingPeriod === "annual"
                        ? "$15"
                        : tier.price}
                    </span>
                    <span
                      className={`text-sm ${
                        tier.highlighted ? "text-blue-100" : "text-gray-500"
                      }`}
                    >
                      /{tier.period}
                    </span>
                  </div>
                </div>

                <ul className="space-y-3 mb-8">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-3">
                      <svg
                        className={`w-5 h-5 flex-shrink-0 ${
                          tier.highlighted ? "text-blue-100" : "text-green-500"
                        }`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      <span
                        className={`text-sm ${
                          tier.highlighted ? "text-blue-50" : "text-gray-600"
                        }`}
                      >
                        {feat}
                      </span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={tier.href}
                  className={`block text-center py-3 px-6 rounded-xl font-semibold text-sm transition-all ${
                    tier.highlighted
                      ? "bg-white text-blue-600 hover:bg-blue-50"
                      : "bg-gray-900 text-white hover:bg-gray-700"
                  }`}
                >
                  {tier.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section
        id="testimonials"
        className="py-20 bg-gray-50 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Loved by creators & businesses
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t) => (
              <div
                key={t.name}
                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
              >
                <p className="text-gray-700 text-sm leading-relaxed mb-6">
                  &ldquo;{t.text}&rdquo;
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full gradient-brand flex items-center justify-center">
                    <span className="text-white text-xs font-bold">
                      {t.avatar}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">
                      {t.name}
                    </p>
                    <p className="text-gray-500 text-xs">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <div className="gradient-brand rounded-3xl p-12">
            <h2 className="text-4xl font-bold text-white mb-4">
              Ready to write smarter?
            </h2>
            <p className="text-blue-100 text-lg mb-8">
              Join thousands of creators generating content with WriteAI. Start
              free today.
            </p>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 bg-white text-blue-600 font-semibold px-8 py-4 rounded-xl hover:bg-blue-50 transition-colors"
            >
              Get started — it&apos;s free
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 7l5 5m0 0l-5 5m5-5H6"
                />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-gray-100 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded gradient-brand flex items-center justify-center">
              <span className="text-white text-xs font-bold">W</span>
            </div>
            <span className="font-semibold text-gray-900">WriteAI</span>
          </div>
          <p className="text-sm text-gray-500">
            &copy; {new Date().getFullYear()} WriteAI. Powered by Claude AI.
          </p>
          <div className="flex items-center gap-6">
            <a href="#" className="text-sm text-gray-500 hover:text-gray-900">
              Privacy
            </a>
            <a href="#" className="text-sm text-gray-500 hover:text-gray-900">
              Terms
            </a>
            <a href="#" className="text-sm text-gray-500 hover:text-gray-900">
              Support
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
