"use client";

import React, { useState } from "react";
import {
  Settings,
  Building2,
  Palette,
  Share2,
  Mail,
  Save,
  Check,
  ShieldCheck,
  Globe,
  Lock,
  Sparkles,
} from "lucide-react";

export default function SettingsPage() {
  const [workspaceName, setWorkspaceName] = useState("Acme Corp Enterprise");
  const [workspaceSlug, setWorkspaceSlug] = useState("acme-corp");
  const [accentColor, setAccentColor] = useState("#6366f1");
  const [webhookUrl, setWebhookUrl] = useState("https://hooks.zapier.com/hooks/catch/123456/onboardflow");
  const [resendApiKey, setResendApiKey] = useState("re_123456789_abcdefg");
  const [fromEmail, setFromEmail] = useState("onboarding@acmeinc.com");
  const [saved, setSaved] = useState(false);
  const [testingWebhook, setTestingWebhook] = useState(false);
  const [webhookResult, setWebhookResult] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleTestWebhook = async () => {
    setTestingWebhook(true);
    setWebhookResult(null);
    try {
      const res = await fetch("/api/webhooks/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ webhookUrl }),
      });
      const data = await res.json();
      setWebhookResult(data.message || "Webhook test payload dispatched successfully!");
    } catch (err: any) {
      setWebhookResult(`Error: ${err.message || "Failed to reach webhook URL"}`);
    } finally {
      setTestingWebhook(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-xl">
        <div>
          <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-full text-xs font-semibold text-indigo-400 mb-3">
            <Settings className="w-3.5 h-3.5" /> Workspace Configuration
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Settings & Integrations
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Configure custom branding, custom domain setup, Resend transactional emails, and export webhooks.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold text-xs px-6 py-3 rounded-xl shadow-lg shadow-indigo-500/25 transition cursor-pointer"
        >
          {saved ? (
            <>
              <Check className="w-4 h-4 text-emerald-300" /> Saved!
            </>
          ) : (
            <>
              <Save className="w-4 h-4" /> Save Settings
            </>
          )}
        </button>
      </div>

      {/* Settings Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Workspace & Custom Branding */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Custom Branding & Workspace</h2>
              <p className="text-xs text-slate-400">Customize how your client intake portals look to your clients.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Workspace Name
              </label>
              <input
                type="text"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Custom Subdomain / Slug
              </label>
              <div className="flex items-center bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-400">
                <input
                  type="text"
                  value={workspaceSlug}
                  onChange={(e) => setWorkspaceSlug(e.target.value)}
                  className="bg-transparent text-white font-semibold focus:outline-none w-full"
                />
                <span className="text-xs text-slate-500">.onboardflow.io</span>
              </div>
            </div>
          </div>
        </div>

        {/* Webhooks & Export Integrations */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Webhook & Export Sync (Notion / Slack / Zapier)</h2>
              <p className="text-xs text-slate-400">Automatically push submitted client assets to your internal tools.</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Destination Webhook URL
              </label>
              <input
                type="url"
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                placeholder="https://hooks.zapier.com/..."
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500 font-mono"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={handleTestWebhook}
                disabled={testingWebhook}
                className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs px-4 py-2 rounded-xl transition cursor-pointer disabled:opacity-50"
              >
                <Share2 className="w-3.5 h-3.5 text-purple-400" />
                {testingWebhook ? "Testing Destination..." : "Test Webhook Payload"}
              </button>

              {webhookResult && (
                <span className="text-xs font-semibold text-emerald-400">{webhookResult}</span>
              )}
            </div>
          </div>
        </div>

        {/* Resend Transactional Email Service */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Resend Transactional Email Settings</h2>
              <p className="text-xs text-slate-400">Send passwordless magic links and automated client reminder nudges.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Resend API Key
              </label>
              <input
                type="password"
                value={resendApiKey}
                onChange={(e) => setResendApiKey(e.target.value)}
                placeholder="re_..."
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Sender Email Address
              </label>
              <input
                type="email"
                value={fromEmail}
                onChange={(e) => setFromEmail(e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
