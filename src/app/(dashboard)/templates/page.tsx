"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FileCode2,
  PlusCircle,
  Sparkles,
  Search,
  SlidersHorizontal,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Copy,
  Layers,
  ArrowRight,
  MoreVertical,
  Trash2,
  Check,
  X,
} from "lucide-react";

export default function TemplatesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const initialTemplates = [
    {
      id: "tpl-101",
      title: "Web Design Client Intake",
      description: "Standard onboarding questionnaire for web design projects including brand assets, vector logos, and design references.",
      category: "Web Development",
      fieldCount: 6,
      fileRulesCount: 2,
      activePortals: 4,
      updatedAt: "2 hours ago",
      sharpRules: ["PNG/JPEG/SVG", "Resolution Max 3840x2160", "EXIF Stripped"],
      badgeColor: "from-indigo-500/20 to-purple-500/20 border-indigo-500/40 text-indigo-300",
    },
    {
      id: "tpl-102",
      title: "SEO Audit & Strategy Questionnaire",
      description: "Intake form collecting domain access credentials, target keyword lists, competitor analysis files, and Google Search Console access.",
      category: "Marketing & SEO",
      fieldCount: 8,
      fileRulesCount: 1,
      activePortals: 2,
      updatedAt: "1 day ago",
      sharpRules: ["PDF/CSV", "Max Size 10MB"],
      badgeColor: "from-emerald-500/20 to-teal-500/20 border-emerald-500/40 text-emerald-300",
    },
    {
      id: "tpl-103",
      title: "Legal & Advisory Consulting Intake",
      description: "Client verification portal for incorporation certificates, tax identification numbers, and signed non-disclosure agreements.",
      category: "Legal & Advisory",
      fieldCount: 5,
      fileRulesCount: 3,
      activePortals: 3,
      updatedAt: "3 days ago",
      sharpRules: ["PDF Only", "Max Size 25MB", "256-Bit Encrypted"],
      badgeColor: "from-amber-500/20 to-orange-500/20 border-amber-500/40 text-amber-300",
    },
  ];

  const [templates, setTemplates] = useState(initialTemplates);

  const filteredTemplates = templates.filter((t) => {
    const matchesCategory = selectedCategory === "ALL" || t.category === selectedCategory;
    const matchesSearch =
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleCopyLink = (id: string) => {
    const magicUrl = `${window.location.origin}/p/demo-token-123`;
    navigator.clipboard.writeText(magicUrl);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDeleteTemplate = (id: string, title: string) => {
    setTemplates((prev) => prev.filter((t) => t.id !== id));
    setToastMsg(`Template "${title}" removed from Library.`);
    setTimeout(() => setToastMsg(null), 3000);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-semibold mb-2">
            <Layers className="w-3.5 h-3.5" />
            <span>Form Template Library</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Intake Form Templates
          </h1>
          <p className="text-slate-400 text-xs md:text-sm mt-1">
            Build, manage, and deploy reusable intake portals for your clients.
          </p>
        </div>

        <Link
          href="/templates/new"
          className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold text-xs py-3 px-5 rounded-xl shadow-lg shadow-indigo-500/25 transition cursor-pointer shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Create New Template</span>
        </Link>
      </div>

      {/* Filter & Search Controls */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 backdrop-blur-xl">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search templates..."
            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-10 pr-8 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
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

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {["ALL", "Web Development", "Marketing & SEO", "Legal & Advisory"].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition border cursor-pointer whitespace-nowrap ${
                  selectedCategory === cat
                    ? "bg-indigo-600 text-white border-indigo-500"
                    : "bg-slate-950/80 text-slate-400 border-slate-800 hover:bg-slate-800"
                }`}
              >
                {cat === "ALL" ? "All Categories" : cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Templates Grid */}
      {filteredTemplates.length === 0 ? (
        <div className="text-center py-16 bg-slate-900/40 rounded-3xl border border-slate-800/60 space-y-2">
          <FileCode2 className="w-10 h-10 text-slate-600 mx-auto mb-2" />
          <p className="text-base font-bold text-white">No form templates found</p>
          <p className="text-xs text-slate-400">Try clearing search filters or create a new template.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map((template) => (
            <div
              key={template.id}
              className="bg-slate-900/70 border border-slate-800/90 rounded-3xl p-6 backdrop-blur-xl hover:border-slate-700 transition flex flex-col justify-between space-y-5 shadow-xl group relative"
            >
              <div className="space-y-3">
                {/* Category Badge & Actions */}
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border bg-gradient-to-r ${template.badgeColor}`}
                  >
                    {template.category}
                  </span>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {template.updatedAt}
                    </span>
                    <button
                      onClick={() => handleDeleteTemplate(template.id, template.title)}
                      title="Delete Template"
                      className="p-1 text-slate-500 hover:text-rose-400 rounded-lg transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Title & Description */}
                <div>
                  <h3 className="text-base font-bold text-white group-hover:text-indigo-300 transition">
                    {template.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {template.description}
                  </p>
                </div>

                {/* Sharp Validation Rules Badges */}
                <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    Sharp Validation Rules:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {template.sharpRules.map((rule, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-medium bg-slate-950 border border-slate-800 text-slate-300 px-2 py-0.5 rounded-md flex items-center gap-1"
                      >
                        <ShieldCheck className="w-3 h-3 text-emerald-400" />
                        {rule}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Metrics & CTA Buttons */}
              <div className="space-y-4 pt-3 border-t border-slate-800/80">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>
                    <strong className="text-slate-200">{template.fieldCount}</strong> Fields
                  </span>
                  <span>
                    <strong className="text-slate-200">{template.activePortals}</strong> Active Portals
                  </span>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Link
                    href="/templates/new"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs py-2 px-3 rounded-xl transition cursor-pointer"
                  >
                    <FileCode2 className="w-3.5 h-3.5" /> Edit Builder
                  </Link>

                  <button
                    onClick={() => handleCopyLink(template.id)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 font-semibold text-xs py-2 px-3 rounded-xl transition cursor-pointer"
                  >
                    {copiedId === template.id ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Portal Link
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
