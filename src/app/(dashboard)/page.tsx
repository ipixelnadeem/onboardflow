"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Send,
  FileCode2,
  CheckCircle2,
  ShieldCheck,
  Plus,
  Copy,
  Check,
  ExternalLink,
  Users,
  Clock,
  ArrowUpRight,
  Search,
  Filter,
  X,
} from "lucide-react";

export default function DashboardOverviewPage() {
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const handleCopyLink = (magicToken: string) => {
    const fullUrl = `${window.location.origin}/p/${magicToken}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedToken(magicToken);
    setTimeout(() => setCopiedToken(null), 2000);
  };

  const samplePortals = [
    {
      id: "p1",
      title: "Acme Corp Enterprise Intake",
      clientName: "Alex Morgan",
      clientEmail: "alex.morgan@acmeinc.com",
      magicToken: "demo-token-123",
      status: "IN_PROGRESS",
      templateTitle: "Standard Enterprise Vendor Onboarding",
      updatedAt: "10 mins ago",
    },
    {
      id: "p2",
      title: "Stripe Vendor Compliance Portal",
      clientName: "Sarah Jenkins",
      clientEmail: "s.jenkins@stripe.com",
      magicToken: "stripe-vendor-99",
      status: "SUBMITTED",
      templateTitle: "Vendor Security & Tax Verification",
      updatedAt: "2 hours ago",
    },
    {
      id: "p3",
      title: "FinTech KYC Intake",
      clientName: "David Chen",
      clientEmail: "david.c@fintechhub.co",
      magicToken: "fintech-kyc-55",
      status: "SENT",
      templateTitle: "KYC & Identity Document Verification",
      updatedAt: "1 day ago",
    },
  ];

  const filteredPortals = samplePortals.filter(
    (p) =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.clientEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.templateTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.status.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-xl">
        <div>
          <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-full text-xs font-semibold text-indigo-400 mb-3">
            <ShieldCheck className="w-3.5 h-3.5" /> Workspace Active
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Provider Dashboard
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Manage your client intake portals, build custom form templates, and inspect verified file submissions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/templates/new"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold text-xs px-5 py-3 rounded-xl shadow-lg shadow-indigo-500/20 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Build Form Template
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Active Portals
            </span>
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Send className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white">12</p>
          <p className="text-xs text-emerald-400 mt-1 font-medium flex items-center gap-1">
            <ArrowUpRight className="w-3.5 h-3.5" /> +3 this week
          </p>
        </div>

        <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Completed Submissions
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white">84</p>
          <p className="text-xs text-emerald-400 mt-1 font-medium flex items-center gap-1">
            <ArrowUpRight className="w-3.5 h-3.5" /> 98.2% completion rate
          </p>
        </div>

        <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Form Templates
            </span>
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <FileCode2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white">6</p>
          <p className="text-xs text-purple-400 mt-1 font-medium">Ready for deployment</p>
        </div>

        <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Sharp Verified Files
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white">218</p>
          <p className="text-xs text-blue-400 mt-1 font-medium">100% EXIF sanitized</p>
        </div>
      </div>

      {/* Portals Table Section */}
      <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <h2 className="text-xl font-bold text-white">Client Intake Portals</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Active intake magic links sent to clients.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search portals..."
                className="bg-slate-950/80 border border-slate-800 rounded-xl pl-9 pr-8 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 w-44 sm:w-64"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-2.5 text-slate-500 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Portals List */}
        {filteredPortals.length === 0 ? (
          <div className="text-center py-10 bg-slate-950/40 rounded-2xl border border-slate-800/60 space-y-2">
            <Search className="w-8 h-8 text-slate-600 mx-auto" />
            <p className="text-sm font-semibold text-slate-300">No client intake portals found</p>
            <p className="text-xs text-slate-500">
              No portals match your search query <span className="text-indigo-400">"{searchQuery}"</span>
            </p>
            <button
              onClick={() => setSearchQuery("")}
              className="text-xs text-indigo-400 hover:underline font-bold mt-2"
            >
              Clear Search Query
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredPortals.map((portal) => (
              <div
                key={portal.id}
                className="bg-slate-950/60 border border-slate-800/80 hover:border-slate-700 rounded-2xl p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition duration-200"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0 mt-0.5">
                    <Users className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-bold text-slate-100 truncate">{portal.title}</h3>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          portal.status === "SUBMITTED"
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                            : portal.status === "IN_PROGRESS"
                            ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/30"
                            : "bg-slate-800 text-slate-400 border-slate-700"
                        }`}
                      >
                        {portal.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Client: <span className="text-slate-200 font-medium">{portal.clientName}</span> ({portal.clientEmail})
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Template: {portal.templateTitle} • Updated {portal.updatedAt}
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                  <button
                    onClick={() => handleCopyLink(portal.magicToken)}
                    className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-xs px-3.5 py-2 rounded-xl transition cursor-pointer"
                  >
                    {copiedToken === portal.magicToken ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-slate-400" /> Copy Magic Link
                      </>
                    )}
                  </button>

                  <Link
                    href={`/p/${portal.magicToken}`}
                    target="_blank"
                    className="inline-flex items-center gap-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 font-semibold text-xs px-3.5 py-2 rounded-xl transition cursor-pointer"
                  >
                    <span>Client View</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
