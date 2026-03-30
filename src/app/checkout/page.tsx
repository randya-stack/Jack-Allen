"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";

function CheckoutContent() {
  const params = useSearchParams();
  const plan = params.get("plan") as "pro" | "payg" | null;
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const planDetails = {
    pro: {
      name: "Pro Monthly",
      price: "$19/month",
      description: "Unlimited AI content generation",
      features: [
        "Unlimited requests",
        "2,000 words per request",
        "All content types",
        "Priority speed",
        "Cancel anytime",
      ],
    },
    payg: {
      name: "100 AI Credits",
      price: "$2 one-time",
      description: "Pay only for what you use",
      features: [
        "100 AI requests",
        "Credits never expire",
        "All content types",
        "No monthly commitment",
        "Buy more anytime",
      ],
    },
  };

  const selectedPlan = plan ? planDetails[plan] : null;

  const handleCheckout = async () => {
    if (!plan) return;
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setError(data.error ?? "Failed to create checkout session.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (plan) {
      handleCheckout();
    }
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg gradient-brand flex items-center justify-center">
              <span className="text-white text-sm font-bold">W</span>
            </div>
            <span className="font-bold text-xl text-gray-900">WriteAI</span>
          </Link>
        </div>

        {error ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center shadow-sm">
            <p className="text-red-600 mb-4">{error}</p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={handleCheckout}
                className="gradient-brand text-white font-semibold px-6 py-3 rounded-xl"
              >
                Try again
              </button>
              <Link
                href="/dashboard"
                className="bg-gray-100 text-gray-700 font-semibold px-6 py-3 rounded-xl hover:bg-gray-200"
              >
                Back to dashboard
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm text-center">
            <div className="w-14 h-14 gradient-brand rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-7 h-7 text-white animate-spin"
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
            </div>
            <h2 className="font-bold text-xl text-gray-900 mb-2">
              {selectedPlan ? `Opening ${selectedPlan.name} checkout...` : "Loading..."}
            </h2>
            {selectedPlan && (
              <>
                <p className="text-gray-500 text-sm mb-6">
                  {selectedPlan.price} — {selectedPlan.description}
                </p>
                <ul className="space-y-2 text-left mb-6">
                  {selectedPlan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-gray-700">
                      <svg
                        className="w-4 h-4 text-green-500"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>
              </>
            )}
            <p className="text-xs text-gray-400">
              You will be redirected to Stripe&apos;s secure checkout.
              <br />
              <Link href="/dashboard" className="text-blue-500 hover:underline">
                Cancel and go back
              </Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense>
      <CheckoutContent />
    </Suspense>
  );
}
