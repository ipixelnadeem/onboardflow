"use client";

import React, { useState } from "react";
import {
  Send,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  FileText,
  ExternalLink,
  Download,
  Share2,
  RefreshCw,
  Search,
  Filter,
  Check,
  X,
  Building2,
  User,
  Sparkles,
  Trash2,
} from "lucide-react";

interface SubmissionItem {
  id: string;
  portalTitle: string;
  clientName: string;
  clientEmail: string;
  submittedAt: string;
  status: "REVIEW_PENDING" | "APPROVED" | "REJECTED";
  values: Record<string, string>;
  files: Array<{
    filename: string;
    mimeType: string;
    sizeBytes: number;
    sha256Hash: string;
    width?: number;
    height?: number;
    format?: string;
    previewUrl?: string;
  }>;
}

export default function SubmissionsPage() {
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubmission, setSelectedSubmission] = useState<SubmissionItem | null>(null);
  const [exportingWebhook, setExportingWebhook] = useState(false);
  const [actionMessage, setActionMessage] = useState<{ text: string; type: "success" | "error" | "info" } | null>(null);

  const [submissions, setSubmissions] = useState<SubmissionItem[]>([
    {
      id: "sub-991",
      portalTitle: "Acme Corp Enterprise Intake",
      clientName: "Alex Morgan",
      clientEmail: "alex.morgan@acmeinc.com",
      submittedAt: "Today at 2:15 PM",
      status: "REVIEW_PENDING",
      values: {
        "Company Legal Name": "Acme Global Solutions Inc.",
        "Tax Identification Number / EIN": "12-3456789",
        "Primary Contact Email": "alex.morgan@acmeinc.com",
        "Expected Onboarding Launch Date": "2026-09-01",
      },
      files: [
        {
          filename: "acme_certificate_of_incorporation_sharp_clean.png",
          mimeType: "image/png",
          sizeBytes: 1048576,
          sha256Hash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
          width: 1920,
          height: 1080,
          format: "png",
        },
        {
          filename: "acme_transparent_logo_v2.png",
          mimeType: "image/png",
          sizeBytes: 524288,
          sha256Hash: "a4f8c12098fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852c999",
          width: 800,
          height: 600,
          format: "png",
        },
      ],
    },
    {
      id: "sub-992",
      portalTitle: "Stripe Vendor Compliance Portal",
      clientName: "Sarah Jenkins",
      clientEmail: "s.jenkins@stripe.com",
      submittedAt: "Yesterday at 4:30 PM",
      status: "APPROVED",
      values: {
        "Vendor Legal Title": "Stripe Connect Services",
        "EIN": "98-7654321",
        "Compliance Contact": "s.jenkins@stripe.com",
      },
      files: [
        {
          filename: "stripe_vendor_tax_w9_verified.pdf",
          mimeType: "application/pdf",
          sizeBytes: 2097152,
          sha256Hash: "b8c0d12098fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852d777",
          format: "pdf",
        },
      ],
    },
  ]);

  const handleUpdateStatus = (id: string, newStatus: "APPROVED" | "REJECTED") => {
    setSubmissions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: newStatus } : s))
    );
    if (selectedSubmission?.id === id) {
      setSelectedSubmission((prev) => (prev ? { ...prev, status: newStatus } : null));
    }
    setActionMessage({
      text: newStatus === "APPROVED" ? "Submission Approved Successfully! Client notified." : "Submission Marked for Resubmission. Client notified.",
      type: newStatus === "APPROVED" ? "success" : "info",
    });

    setTimeout(() => {
      setActionMessage(null);
    }, 4000);
  };

  const handleDeleteSubmission = (id: string) => {
    setSubmissions((prev) => prev.filter((s) => s.id !== id));
    if (selectedSubmission?.id === id) setSelectedSubmission(null);
    setActionMessage({
      text: "Submission deleted from Workspace.",
      type: "info",
    });
    setTimeout(() => setActionMessage(null), 3000);
  };

  const handleTriggerWebhook = async (submission: SubmissionItem) => {
    setExportingWebhook(true);
    setActionMessage(null);
    try {
      const res = await fetch("/api/webhooks/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId: submission.id,
          portalTitle: submission.portalTitle,
          clientName: submission.clientName,
          clientEmail: submission.clientEmail,
          values: submission.values,
          files: submission.files,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Export failed");
      setActionMessage({
        text: "Webhook payload exported to Notion/Slack successfully!",
        type: "success",
      });
    } catch (err: any) {
      setActionMessage({
        text: `Export error: ${err.message || "Failed to dispatch webhook"}`,
        type: "error",
      });
    } finally {
      setExportingWebhook(false);
      setTimeout(() => {
        setActionMessage(null);
      }, 4000);
    }
  };

  const filteredSubmissions = submissions.filter((s) => {
    const matchesStatus = filterStatus === "ALL" || s.status === filterStatus;
    const matchesSearch =
      s.portalTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.clientEmail.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-xl">
        <div>
          <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full text-xs font-semibold text-emerald-400 mb-3">
            <ShieldCheck className="w-3.5 h-3.5" /> Sharp EXIF Inspection Active
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Client Submissions Review Center
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Review completed client intake submissions, verify Sharp file metrics, approve assets, and trigger webhook exports.
          </p>
        </div>
      </div>

      {/* Filter & Submissions List */}
      <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
            {["ALL", "REVIEW_PENDING", "APPROVED", "REJECTED"].map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition border cursor-pointer whitespace-nowrap ${
                  filterStatus === st
                    ? "bg-indigo-600 text-white border-indigo-500 shadow-md"
                    : "bg-slate-950/80 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-white"
                }`}
              >
                {st === "ALL" ? "All Submissions" : st.replace("_", " ")}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by client or portal..."
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-9 pr-8 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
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

        {/* Submissions List Grid */}
        {filteredSubmissions.length === 0 ? (
          <div className="text-center py-12 bg-slate-950/40 rounded-2xl border border-slate-800/60 space-y-2">
            <FileText className="w-8 h-8 text-slate-600 mx-auto" />
            <p className="text-sm font-semibold text-slate-300">No client submissions found</p>
            <p className="text-xs text-slate-500">
              No submissions match your filter settings.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredSubmissions.map((sub) => (
              <div
                key={sub.id}
                className="bg-slate-950/60 border border-slate-800/80 hover:border-slate-700 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition duration-200"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h3 className="text-base font-bold text-white truncate">{sub.portalTitle}</h3>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                        sub.status === "APPROVED"
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                          : sub.status === "REJECTED"
                          ? "bg-rose-500/10 text-rose-400 border-rose-500/30"
                          : "bg-amber-500/10 text-amber-400 border-amber-500/30"
                      }`}
                    >
                      {sub.status.replace("_", " ")}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400">
                    Client: <strong className="text-slate-200">{sub.clientName}</strong> ({sub.clientEmail}) • {sub.submittedAt}
                  </p>

                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-[11px] text-slate-500">
                      {Object.keys(sub.values).length} Fields Completed • {sub.files.length} Sharp Sanitized Files
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                  <button
                    onClick={() => handleDeleteSubmission(sub.id)}
                    title="Delete Submission"
                    className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => setSelectedSubmission(sub)}
                    className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md transition cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Inspect Submission
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Detailed Submission Inspection */}
      {selectedSubmission && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 md:p-8 shadow-2xl max-h-[90vh] overflow-y-auto space-y-6">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 border-b border-slate-800">
              <div>
                <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">
                  Submission Detail #{selectedSubmission.id}
                </span>
                <h2 className="text-xl font-bold text-white mt-0.5">{selectedSubmission.portalTitle}</h2>
              </div>
              <button
                onClick={() => setSelectedSubmission(null)}
                className="p-2 text-slate-400 hover:text-white rounded-xl bg-slate-800/60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Notification Toast inside Modal */}
            {actionMessage && (
              <div
                className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-between animate-in fade-in duration-150 ${
                  actionMessage.type === "success"
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                    : actionMessage.type === "error"
                    ? "bg-rose-500/10 border-rose-500/30 text-rose-300"
                    : "bg-indigo-500/10 border-indigo-500/30 text-indigo-300"
                }`}
              >
                <span>✓ {actionMessage.text}</span>
                <button
                  onClick={() => setActionMessage(null)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Client Info Grid */}
            <div className="grid grid-cols-3 gap-3 bg-slate-950/60 border border-slate-800 rounded-2xl p-4 text-xs">
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Client Name</span>
                <span className="font-bold text-white mt-0.5 block">{selectedSubmission.clientName}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Client Email</span>
                <span className="font-bold text-white mt-0.5 block">{selectedSubmission.clientEmail}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Submitted</span>
                <span className="font-bold text-white mt-0.5 block">{selectedSubmission.submittedAt}</span>
              </div>
            </div>

            {/* Submitted Values */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Submitted Form Values</h3>
              <div className="space-y-2">
                {Object.entries(selectedSubmission.values).map(([label, val]) => (
                  <div key={label} className="bg-slate-950/40 border border-slate-800/80 p-3 rounded-xl">
                    <span className="text-xs font-semibold text-slate-400 block">{label}</span>
                    <span className="text-sm font-medium text-slate-100 mt-0.5 block">{val}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Sharp File Attachments Inspection */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" /> Sharp Verified File Attachments
              </h3>
              <div className="space-y-3">
                {selectedSubmission.files.map((file, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-950 border border-emerald-500/30 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center font-mono font-bold text-emerald-400 text-xs">
                        {file.format?.toUpperCase() || "FILE"}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white font-mono">{file.filename}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {(file.sizeBytes / 1024).toFixed(1)} KB • {file.width ? `${file.width}x${file.height}px` : "Document"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-full font-bold">
                        <ShieldCheck className="w-3 h-3" /> Magic Bytes Verified & EXIF Stripped
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Bar inside Modal */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-800">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => handleUpdateStatus(selectedSubmission.id, "APPROVED")}
                  className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-lg transition cursor-pointer ${
                    selectedSubmission.status === "APPROVED"
                      ? "bg-emerald-600 opacity-90 shadow-emerald-500/20 ring-2 ring-emerald-400"
                      : "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/20"
                  }`}
                >
                  <Check className="w-4 h-4" />
                  <span>{selectedSubmission.status === "APPROVED" ? "Approved" : "Approve Intake"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdateStatus(selectedSubmission.id, "REJECTED")}
                  className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 text-rose-300 font-bold text-xs px-4 py-2.5 rounded-xl border transition cursor-pointer ${
                    selectedSubmission.status === "REJECTED"
                      ? "bg-rose-600/30 border-rose-500/60 text-white ring-2 ring-rose-400"
                      : "bg-rose-600/20 hover:bg-rose-600/30 border-rose-500/30 text-rose-300"
                  }`}
                >
                  <X className="w-4 h-4" />
                  <span>{selectedSubmission.status === "REJECTED" ? "Rejected" : "Reject & Request Resubmission"}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleTriggerWebhook(selectedSubmission)}
                disabled={exportingWebhook}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-lg shadow-indigo-500/25 transition cursor-pointer disabled:opacity-50"
              >
                <Share2 className="w-4 h-4" />
                {exportingWebhook ? "Exporting Webhook..." : "Export to Notion / Slack"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
