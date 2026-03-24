'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Link from 'next/link';

const plans = [
  {
    name: 'Free',
    price: 'LKR 0',
    period: 'forever',
    description: 'Get started with AI-powered quizzes',
    features: [
      '3 quizzes per day',
      'All subjects available',
      'All difficulty levels',
      'Instant results & explanations',
      'Basic dashboard',
    ],
    limitations: [
      'Limited to 3 quizzes/day',
      'No quiz history sync',
    ],
    cta: 'Get Started',
    ctaLink: '/quiz',
    popular: false,
  },
  {
    name: 'Pro',
    price: 'LKR 499',
    period: '/month',
    description: 'Unlimited quizzes for serious learners',
    features: [
      'Unlimited quizzes per day',
      'All subjects available',
      'All difficulty levels',
      'Instant results & explanations',
      'Full quiz history & analytics',
      'Priority AI generation',
      'Export quiz results',
    ],
    limitations: [],
    cta: 'Upgrade to Pro',
    ctaLink: null,
    popular: true,
  },
];

export default function PricingPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleUpgrade = async () => {
    if (!session) {
      router.push('/auth/signin?callbackUrl=/pricing');
      return;
    }

    if (session.user.tier === 'pro') return;

    setLoading(true);
    try {
      const res = await fetch('/api/payment/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!res.ok) throw new Error('Failed to create checkout');

      const data = await res.json();
      // Redirect to PayHere or open payment form
      if (data.paymentUrl) {
        window.location.href = data.paymentUrl;
      } else if (data.formData) {
        // Submit PayHere form
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = data.actionUrl;
        Object.entries(data.formData).forEach(([key, value]) => {
          const input = document.createElement('input');
          input.type = 'hidden';
          input.name = key;
          input.value = value as string;
          form.appendChild(input);
        });
        document.body.appendChild(form);
        form.submit();
      }
    } catch {
      alert('Failed to initiate payment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const isCurrentPlan = (planName: string) => {
    if (!session) return false;
    return (session.user.tier || 'free') === planName.toLowerCase();
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-gray-50 py-16 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Simple, Transparent Pricing</h1>
          <p className="text-lg text-gray-500 max-w-2xl mx-auto">
            Start free and upgrade when you need unlimited quizzes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative bg-white rounded-2xl border-2 p-8 transition-shadow ${
                plan.popular
                  ? 'border-blue-600 shadow-lg'
                  : 'border-gray-200'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="bg-blue-600 text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wide">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h2>
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                  <span className="text-gray-500">{plan.period}</span>
                </div>
                <p className="text-gray-500 mt-2 text-sm">{plan.description}</p>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 text-sm">
                    <svg className="w-5 h-5 text-green-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
                {plan.limitations.map((limitation) => (
                  <li key={limitation} className="flex items-start gap-3 text-sm">
                    <svg className="w-5 h-5 text-gray-300 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    <span className="text-gray-400">{limitation}</span>
                  </li>
                ))}
              </ul>

              {isCurrentPlan(plan.name) ? (
                <button
                  disabled
                  className="w-full py-3 px-4 rounded-lg font-medium text-sm bg-gray-100 text-gray-500 cursor-not-allowed"
                >
                  Current Plan
                </button>
              ) : plan.ctaLink ? (
                <Link
                  href={plan.ctaLink}
                  className="block w-full py-3 px-4 rounded-lg font-medium text-sm text-center border-2 border-gray-200 text-gray-700 hover:bg-gray-50 transition"
                >
                  {plan.cta}
                </Link>
              ) : (
                <button
                  onClick={handleUpgrade}
                  disabled={loading}
                  className="w-full py-3 px-4 rounded-lg font-medium text-sm bg-blue-600 text-white hover:bg-blue-700 transition disabled:opacity-50"
                >
                  {loading ? 'Processing...' : plan.cta}
                </button>
              )}
            </div>
          ))}
        </div>

        <p className="text-center text-sm text-gray-400 mt-8">
          Payments processed securely via PayHere. Cancel anytime.
        </p>
      </div>
    </div>
  );
}
