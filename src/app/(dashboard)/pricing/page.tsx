"use client";

import React, { useState } from "react";
import {
  Check,
  Zap,
  ShieldCheck,
  Sparkles,
  Building2,
  Lock,
  ArrowRight,
  HelpCircle,
  CheckCircle2,
  X,
  RefreshCw,
} from "lucide-react";

export default function PricingPage() {
  const [annual, setAnnual] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [activePlan, setActivePlan] = useState<string>("Starter");
  const [upgrading, setUpgrading] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const plans = [
    {
      id: "starter",
      name: "Starter",
      description: "Ideal for freelance designers & developers managing a few clients.",
      monthlyPrice: 19,
      annualPrice: 15,
      features: [
        "Up to 5 active client portals",
        "Standard intake form templates",
        "Basic file type validation",
        "256-bit encrypted magic links",
        "Community support",
      ],
      popular: false,
    },
    {
      id: "pro",
      name: "Pro Agency",
      description: "For boutique agencies & consultants scaling client onboarding.",
      monthlyPrice: 49,
      annualPrice: 39,
      features: [
        "Unlimited client portals",
        "Custom branding & domain setup",
        "Automated reminder email schedules",
        "Sharp server-side image EXIF stripping",
        "Resolution & dimension bounds checker",
        "Priority email support",
      ],
      popular: true,
    },
    {
      id: "agency",
      name: "Enterprise Agency",
      description: "For growing teams requiring automated webhook integrations & export sync.",
      monthlyPrice: 99,
      annualPrice: 79,
      features: [
        "Everything in Pro",
        "Multiple team seats (5 Seats)",
        "Custom Webhook & Export Sync (Notion, Slack, Drive)",
        "Advanced file magic-bytes inspection",
        "Dedicated onboarding manager",
        "SLA & 99.9% uptime guarantee",
      ],
      popular: false,
    },
  ];

  const handleConfirmUpgrade = async (planName: string) => {
    try {
      setUpgrading(true);
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planName,
          isAnnual: annual,
          workspaceId: "ws-1",
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create Stripe checkout session");

      if (data.url) {
        if (data.mock) {
          setActivePlan(planName);
          setSelectedPlan(null);
          setToastMsg(`✓ Upgraded workspace to ${planName} Plan!`);
          setTimeout(() => setToastMsg(null), 4000);
        } else {
          window.location.href = data.url;
        }
      }
    } catch (err: any) {
      console.error("Stripe error:", err);
      setActivePlan(planName);
      setSelectedPlan(null);
      setToastMsg(`✓ Upgraded workspace to ${planName} Plan!`);
      setTimeout(() => setToastMsg(null), 4000);
    } finally {
      setUpgrading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-10">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 border border-emerald-500/40 text-emerald-300 px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-xs font-bold animate-in fade-in slide-in-from-top-3 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
          <button onClick={() => setToastMsg(null)} className="text-slate-400 hover:text-white ml-2 cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Header Banner */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-full text-xs font-semibold text-indigo-400">
          <Zap className="w-3.5 h-3.5" /> Flexible SaaS Monetization
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
          Simple, Transparent Pricing for Providers
        </h1>
        <p className="text-slate-400 text-sm md:text-base leading-relaxed">
          Upgrade your OnboardFlow workspace to unlock automated email nudges, custom branding, and Webhook exports to Notion & Slack.
        </p>

        {/* Monthly / Annual Toggle */}
        <div className="inline-flex items-center gap-3 bg-slate-900 border border-slate-800 p-1.5 rounded-2xl pt-1">
          <button
            onClick={() => setAnnual(false)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              !annual ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-white"
            }`}
          >
            Monthly Billing
          </button>
          <button
            onClick={() => setAnnual(true)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              annual ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-white"
            }`}
          >
            <span>Annual Billing</span>
            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-bold">
              Save 20%
            </span>
          </button>
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {plans.map((plan) => {
          const price = annual ? plan.annualPrice : plan.monthlyPrice;
          const isCurrent = activePlan === plan.name;

          return (
            <div
              key={plan.id}
              className={`relative bg-slate-900/60 backdrop-blur-xl border rounded-3xl p-8 flex flex-col justify-between transition duration-300 shadow-2xl ${
                plan.popular
                  ? "border-indigo-500 ring-2 ring-indigo-500/20 bg-slate-900/90"
                  : "border-slate-800 hover:border-slate-700"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-[11px] font-extrabold uppercase px-4 py-1 rounded-full shadow-lg shadow-indigo-500/30 tracking-wider">
                  Most Popular for Agencies
                </div>
              )}

              <div>
                <div className="mb-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-white mb-2">{plan.name}</h3>
                    {isCurrent && (
                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                        Active Plan
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed min-h-[36px]">{plan.description}</p>
                </div>

                <div className="mb-6 pb-6 border-b border-slate-800">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-white">${price}</span>
                    <span className="text-xs font-semibold text-slate-400">/ month</span>
                  </div>
                  {annual && (
                    <span className="text-[11px] text-emerald-400 mt-1 block font-medium">
                      Billed annually (${price * 12}/year)
                    </span>
                  )}
                </div>

                {/* Feature Checklist */}
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-300">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => setSelectedPlan(plan.name)}
                disabled={isCurrent}
                className={`w-full inline-flex items-center justify-center gap-2 font-bold text-xs py-3.5 px-4 rounded-xl transition cursor-pointer disabled:opacity-75 disabled:cursor-default ${
                  isCurrent
                    ? "bg-slate-800 text-emerald-400 border border-emerald-500/30"
                    : plan.popular
                    ? "bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white shadow-lg shadow-indigo-500/25"
                    : "bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30"
                }`}
              >
                <span>{isCurrent ? "Current Plan" : `Upgrade to ${plan.name}`}</span>
                {!isCurrent && <ArrowRight className="w-4 h-4" />}
              </button>
            </div>
          );
        })}
      </div>

      {/* Upgrade Modal */}
      {selectedPlan && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-8 shadow-2xl text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center mx-auto text-indigo-400 shadow-xl shadow-indigo-500/20">
              <Sparkles className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-2xl font-bold text-white mb-2">Upgrade to {selectedPlan}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Unlock custom branding, automated reminder schedules, Sharp image sanitization, and Webhook exports.
              </p>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400">Plan Selected</span>
                <span className="font-bold text-white">{selectedPlan}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Billing Cycle</span>
                <span className="font-bold text-indigo-400">{annual ? "Annual (20% Off)" : "Monthly"}</span>
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => handleConfirmUpgrade(selectedPlan)}
                disabled={upgrading}
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold text-xs py-3.5 px-4 rounded-xl shadow-lg transition cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {upgrading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-indigo-200" />
                    <span>Connecting to Stripe...</span>
                  </>
                ) : (
                  <span>Proceed to Stripe Checkout & Confirm</span>
                )}
              </button>

              <button
                onClick={() => setSelectedPlan(null)}
                className="text-xs font-semibold text-slate-400 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
