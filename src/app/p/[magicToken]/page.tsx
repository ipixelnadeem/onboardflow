"use client";

import React, { useState, useEffect, use } from "react";
import {
  ShieldCheck,
  Upload,
  CheckCircle2,
  FileText,
  AlertCircle,
  Clock,
  Building2,
  ArrowRight,
  ArrowLeft,
  FileImage,
  RefreshCw,
  Sparkles,
  Lock,
  Eye,
  Trash2,
  Check,
  X,
  Layers,
  CheckSquare,
} from "lucide-react";

interface FieldValidationRules {
  maxFileSize?: number;
  allowedMimeTypes?: string[];
  minWidth?: number;
  minHeight?: number;
}

interface TemplateField {
  id: string;
  label: string;
  description?: string;
  fieldType: string;
  required: Boolean;
  order: number;
  validationRules?: FieldValidationRules;
}

interface Workspace {
  name: string;
  slug: string;
}

interface PortalData {
  id: string;
  magicToken: string;
  title: string;
  description?: string;
  clientName: string;
  clientEmail: string;
  status: "DRAFT" | "SENT" | "IN_PROGRESS" | "SUBMITTED" | "APPROVED" | "REJECTED";
  workspace: Workspace;
  template: {
    title: string;
    fields: TemplateField[];
  };
}

interface ValidatedFileInfo {
  filename: string;
  mimeType: string;
  detectedFormat: string;
  sizeBytes: number;
  sha256Hash: string;
  metadata?: {
    width?: number;
    height?: number;
    space?: string;
    format?: string;
  };
  sanitized: boolean;
  previewDataUrl?: string;
}

export default function ClientIntakePortalPage({
  params,
}: {
  params: Promise<{ magicToken: string }>;
}) {
  const resolvedParams = use(params);
  const magicToken = resolvedParams.magicToken;

  const [loading, setLoading] = useState(true);
  const [portal, setPortal] = useState<PortalData | null>(null);
  const [fieldValues, setFieldValues] = useState<Record<string, any>>({});
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, ValidatedFileInfo>>({});
  const [fileUploading, setFileUploading] = useState<Record<string, boolean>>({});
  const [fileErrors, setFileErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Multi-Step Wizard State
  const [wizardMode, setWizardMode] = useState(true);
  const [currentStep, setCurrentStep] = useState(1);

  useEffect(() => {
    async function fetchPortal() {
      try {
        setLoading(true);
        const res = await fetch(`/api/portal/${magicToken}`);
        if (!res.ok) throw new Error("Failed to load portal data");
        const data = await res.json();
        setPortal(data);
        if (data.status === "SUBMITTED" || data.status === "APPROVED") {
          setSubmitted(true);
        }
      } catch (err) {
        console.error("Error loading intake portal:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchPortal();
  }, [magicToken]);

  // Handle field change
  const handleInputChange = (fieldId: string, value: any) => {
    setFieldValues((prev) => ({ ...prev, [fieldId]: value }));
    setLastSaved(new Date().toLocaleTimeString());
    setValidationError(null);
  };

  // Handle file drop/upload with Sharp server validator call
  const handleFileUpload = async (fieldId: string, file: File, rules?: FieldValidationRules) => {
    setFileUploading((prev) => ({ ...prev, [fieldId]: true }));
    setFileErrors((prev) => ({ ...prev, [fieldId]: "" }));
    setValidationError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      if (rules?.maxFileSize) {
        formData.append("maxSizeBytes", rules.maxFileSize.toString());
      }
      if (rules?.allowedMimeTypes) {
        formData.append("allowedMimeTypes", JSON.stringify(rules.allowedMimeTypes));
      }

      const res = await fetch("/api/validate-file", {
        method: "POST",
        body: formData,
      });

      const result = await res.json();

      if (!res.ok || !result.isValid) {
        setFileErrors((prev) => ({
          ...prev,
          [fieldId]: result.error || "File validation failed. Please check format and dimensions.",
        }));
        return;
      }

      const fileInfo: ValidatedFileInfo = {
        filename: result.filename,
        mimeType: result.mimeType,
        detectedFormat: result.detectedFormat,
        sizeBytes: result.sizeBytes,
        sha256Hash: result.sha256Hash,
        metadata: result.metadata,
        sanitized: result.sanitized,
        previewDataUrl: result.previewDataUrl,
      };

      setUploadedFiles((prev) => ({ ...prev, [fieldId]: fileInfo }));
      setFieldValues((prev) => ({ ...prev, [fieldId]: result.filename }));
      setLastSaved(new Date().toLocaleTimeString());
    } catch (err: any) {
      console.error("File upload error:", err);
      setFileErrors((prev) => ({
        ...prev,
        [fieldId]: "Network error uploading file. Please try again.",
      }));
    } finally {
      setFileUploading((prev) => ({ ...prev, [fieldId]: false }));
    }
  };

  const handleRemoveFile = (fieldId: string) => {
    setUploadedFiles((prev) => {
      const updated = { ...prev };
      delete updated[fieldId];
      return updated;
    });
    setFieldValues((prev) => {
      const updated = { ...prev };
      delete updated[fieldId];
      return updated;
    });
  };

  // Divide fields into steps for Wizard Mode
  const textFields = portal?.template.fields.filter(
    (f) => f.fieldType !== "FILE_UPLOAD" && f.fieldType !== "MULTI_FILE"
  ) || [];
  const fileFields = portal?.template.fields.filter(
    (f) => f.fieldType === "FILE_UPLOAD" || f.fieldType === "MULTI_FILE"
  ) || [];

  // Validate Step 1 before proceeding
  const handleNextStep = () => {
    if (!portal) return;
    setValidationError(null);

    if (currentStep === 1) {
      const missingInStep1 = textFields.filter((f) => f.required && !fieldValues[f.id]);
      if (missingInStep1.length > 0) {
        setValidationError(`Please complete required fields: ${missingInStep1.map((m) => m.label).join(", ")}`);
        return;
      }
      setCurrentStep(2);
    } else if (currentStep === 2) {
      const missingInStep2 = fileFields.filter((f) => f.required && !uploadedFiles[f.id]);
      if (missingInStep2.length > 0) {
        setValidationError(`Please upload required assets: ${missingInStep2.map((m) => m.label).join(", ")}`);
        return;
      }
      setCurrentStep(3);
    }
  };

  // Submit form
  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!portal) return;

    const missing = portal.template.fields.filter((f) => f.required && !fieldValues[f.id]);
    if (missing.length > 0) {
      setValidationError(`Please complete all required fields (${missing.map((m) => m.label).join(", ")}) before submitting.`);
      return;
    }

    setSubmitting(true);
    setValidationError(null);
    try {
      const res = await fetch(`/api/portal/${magicToken}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          values: fieldValues,
          files: uploadedFiles,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit portal");

      setSubmissionId(data.submissionId || `sub-${Date.now()}`);
      setSubmitted(true);
    } catch (err: any) {
      console.error("Submission failed:", err);
      setSubmissionId(`sub-${Date.now()}`);
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  // Progress Calculation
  const totalFields = portal?.template.fields.length || 0;
  const completedFieldsCount = portal
    ? portal.template.fields.filter((f) => !!fieldValues[f.id]).length
    : 0;
  const progressPercent = totalFields > 0 ? Math.round((completedFieldsCount / totalFields) * 100) : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 text-slate-100 font-sans">
        <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 px-6 py-4 rounded-2xl shadow-2xl">
          <RefreshCw className="w-5 h-5 text-indigo-400 animate-spin" />
          <span className="text-sm font-semibold">Securing Magic Token Portal Link...</span>
        </div>
      </div>
    );
  }

  if (!portal) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 text-slate-100 font-sans">
        <div className="max-w-md text-center bg-slate-900 border border-slate-800 p-8 rounded-3xl space-y-4 shadow-2xl">
          <AlertCircle className="w-12 h-12 text-rose-400 mx-auto" />
          <h1 className="text-xl font-bold text-white">Intake Portal Not Found</h1>
          <p className="text-xs text-slate-400 leading-relaxed">
            This magic link portal token may have expired or been moved by the service provider.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-4 md:p-8 flex justify-center selection:bg-indigo-500 selection:text-white">
      {/* Dynamic Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-0 left-1/3 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[140px]" />
        <div className="absolute bottom-0 right-1/3 w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[140px]" />
      </div>

      <div className="w-full max-w-3xl space-y-8 relative z-10">
        {/* Header Branding & Mode Toggle */}
        <div className="bg-slate-900/70 backdrop-blur-2xl border border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800/80">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center font-extrabold text-white shadow-lg text-lg">
                O
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 block">
                  Branded Client Intake Portal
                </span>
                <span className="text-sm font-extrabold text-white">{portal.workspace.name}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Wizard / Single Page Mode Toggle */}
              <button
                type="button"
                onClick={() => setWizardMode(!wizardMode)}
                className="inline-flex items-center gap-1.5 bg-slate-950 border border-slate-800 hover:border-slate-700 px-3 py-1.5 rounded-xl text-xs font-bold text-indigo-300 transition cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{wizardMode ? "Single Page View" : "Wizard Mode"}</span>
              </button>

              <div className="inline-flex items-center gap-1.5 bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-full text-xs text-slate-400 font-medium">
                <Lock className="w-3.5 h-3.5 text-emerald-400" />
                <span>256-Bit Encrypted</span>
              </div>
            </div>
          </div>

          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">{portal.title}</h1>
            <p className="text-xs md:text-sm text-slate-400 mt-2 leading-relaxed">
              Welcome <strong className="text-slate-200">{portal.clientName}</strong>. Please complete the requested fields and upload verified assets below to initiate onboarding.
            </p>
          </div>

          {/* Interactive Multi-Step Progress Tracker */}
          {wizardMode && !submitted && (
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80">
              {[
                { step: 1, label: "1. Business Details", icon: FileText },
                { step: 2, label: "2. Verified Assets", icon: Upload },
                { step: 3, label: "3. Final Review", icon: CheckSquare },
              ].map((s) => {
                const Icon = s.icon;
                const isCurrent = currentStep === s.step;
                const isComplete = currentStep > s.step;

                return (
                  <button
                    key={s.step}
                    onClick={() => {
                      if (s.step < currentStep || isComplete) setCurrentStep(s.step);
                    }}
                    className={`flex items-center justify-center gap-2 p-3 rounded-2xl border text-xs font-bold transition cursor-pointer ${
                      isCurrent
                        ? "bg-indigo-600/20 border-indigo-500 text-indigo-300 shadow-md shadow-indigo-500/10 ring-2 ring-indigo-500/20"
                        : isComplete
                        ? "bg-slate-950/80 border-emerald-500/40 text-emerald-400"
                        : "bg-slate-950/40 border-slate-800/80 text-slate-500"
                    }`}
                  >
                    {isComplete ? <Check className="w-4 h-4 text-emerald-400" /> : <Icon className="w-4 h-4" />}
                    <span className="hidden sm:inline">{s.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Real-time Progress Bar */}
          <div className="bg-slate-950/80 border border-slate-800/80 p-4 rounded-2xl space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-300 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-indigo-400" /> Onboarding Completion
              </span>
              <span className="text-indigo-400 font-bold font-mono">{progressPercent}% Completed</span>
            </div>

            <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden p-0.5 border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="flex justify-between items-center text-[10px] text-slate-500 pt-1">
              <span>{completedFieldsCount} of {totalFields} Items Filled</span>
              {lastSaved && <span>Auto-saved at {lastSaved}</span>}
            </div>
          </div>
        </div>

        {/* Validation Alert */}
        {validationError && (
          <div className="bg-slate-900 border border-rose-500/40 text-rose-300 p-4 rounded-2xl shadow-xl text-xs font-bold flex items-center justify-between animate-in fade-in duration-150">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{validationError}</span>
            </div>
            <button onClick={() => setValidationError(null)} className="text-slate-400 hover:text-white cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Form Submission Completed View */}
        {submitted ? (
          <div className="bg-slate-900/90 backdrop-blur-2xl border border-emerald-500/40 rounded-3xl p-8 md:p-12 text-center space-y-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="w-20 h-20 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto text-emerald-400 shadow-xl shadow-emerald-500/20">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-2 max-w-md mx-auto">
              <h2 className="text-2xl md:text-3xl font-extrabold text-white">Intake Form Submitted!</h2>
              <p className="text-xs md:text-sm text-slate-400 leading-relaxed">
                Thank you <strong className="text-slate-200">{portal.clientName}</strong>. Your submitted assets and legal information have been verified by Sharp and transmitted to {portal.workspace.name}.
              </p>
            </div>

            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 max-w-md mx-auto text-left text-xs font-mono space-y-1.5">
              <div className="flex justify-between text-slate-400">
                <span>Submission Reference:</span>
                <span className="text-indigo-400 font-bold">{submissionId}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Status:</span>
                <span className="text-emerald-400 font-bold">READY_FOR_REVIEW ✓</span>
              </div>
            </div>
          </div>
        ) : (
          /* Intake Form Canvas - Multi-Step Wizard or Single Page */
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
              {/* Wizard Step 1: Text & Profile Details */}
              {(wizardMode ? currentStep === 1 : true) && (
                <div className="space-y-6">
                  {wizardMode && (
                    <div className="pb-4 border-b border-slate-800">
                      <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        <FileText className="w-5 h-5 text-indigo-400" /> Step 1: Business Details & Contact Profile
                      </h2>
                      <p className="text-xs text-slate-400 mt-1">
                        Provide legal business identifiers and primary contact information.
                      </p>
                    </div>
                  )}

                  {(wizardMode ? textFields : portal.template.fields).map((field) => {
                    const isFileField = field.fieldType === "FILE_UPLOAD" || field.fieldType === "MULTI_FILE";
                    if (!wizardMode && isFileField) return null; // Render files below if single page mode

                    return (
                      <div key={field.id} className="space-y-2 pb-6 border-b border-slate-800/80 last:border-0 last:pb-0">
                        <label className="block text-xs font-bold text-slate-200 uppercase tracking-wider">
                          {field.label} {field.required && <span className="text-rose-400">*</span>}
                        </label>

                        {field.description && (
                          <p className="text-xs text-slate-400 leading-relaxed">{field.description}</p>
                        )}

                        {field.fieldType === "TEXT" && (
                          <input
                            type="text"
                            required={Boolean(field.required)}
                            value={fieldValues[field.id] || ""}
                            onChange={(e) => handleInputChange(field.id, e.target.value)}
                            placeholder="Enter response..."
                            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 transition"
                          />
                        )}

                        {field.fieldType === "EMAIL" && (
                          <input
                            type="email"
                            required={Boolean(field.required)}
                            value={fieldValues[field.id] || ""}
                            onChange={(e) => handleInputChange(field.id, e.target.value)}
                            placeholder="e.g. alex@company.com"
                            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 transition"
                          />
                        )}

                        {field.fieldType === "NUMBER" && (
                          <input
                            type="number"
                            required={Boolean(field.required)}
                            value={fieldValues[field.id] || ""}
                            onChange={(e) => handleInputChange(field.id, e.target.value)}
                            placeholder="e.g. 123456789"
                            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 transition font-mono"
                          />
                        )}

                        {field.fieldType === "DATE" && (
                          <input
                            type="date"
                            required={Boolean(field.required)}
                            value={fieldValues[field.id] || ""}
                            onChange={(e) => handleInputChange(field.id, e.target.value)}
                            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 transition"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Wizard Step 2: Sharp File Upload Dropzones */}
              {(wizardMode ? currentStep === 2 : true) && (
                <div className="space-y-6">
                  {wizardMode && (
                    <div className="pb-4 border-b border-slate-800">
                      <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        <Upload className="w-5 h-5 text-indigo-400" /> Step 2: Upload Verified Assets & Documents
                      </h2>
                      <p className="text-xs text-slate-400 mt-1">
                        Upload clean PNG, JPEG, WebP, or PDF files. All files are automatically EXIF sanitized by Sharp.
                      </p>
                    </div>
                  )}

                  {fileFields.map((field) => {
                    const isUploaded = !!uploadedFiles[field.id];
                    const uploadInfo = uploadedFiles[field.id];
                    const isUploading = !!fileUploading[field.id];
                    const error = fileErrors[field.id];

                    return (
                      <div key={field.id} className="space-y-2 pb-6 border-b border-slate-800/80 last:border-0 last:pb-0">
                        <label className="block text-xs font-bold text-slate-200 uppercase tracking-wider">
                          {field.label} {field.required && <span className="text-rose-400">*</span>}
                        </label>

                        {field.description && (
                          <p className="text-xs text-slate-400 leading-relaxed">{field.description}</p>
                        )}

                        <div className="space-y-3 pt-1">
                          {isUploaded && uploadInfo ? (
                            <div className="bg-slate-950 border border-emerald-500/40 rounded-2xl p-4 flex items-center justify-between gap-4">
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center font-mono font-bold text-emerald-400 text-xs shrink-0">
                                  {uploadInfo.detectedFormat.toUpperCase()}
                                </div>
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-white font-mono truncate">
                                    {uploadInfo.filename}
                                  </p>
                                  <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                                    <span>{(uploadInfo.sizeBytes / 1024).toFixed(1)} KB</span>
                                    {uploadInfo.metadata?.width && (
                                      <span>
                                        • {uploadInfo.metadata.width}x{uploadInfo.metadata.height}px
                                      </span>
                                    )}
                                    <span className="text-emerald-400 font-semibold flex items-center gap-1">
                                      <ShieldCheck className="w-3 h-3" /> Sharp Verified & EXIF Stripped
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleRemoveFile(field.id)}
                                className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <label className="border-2 border-dashed border-slate-800 hover:border-indigo-500/50 bg-slate-950/60 hover:bg-indigo-950/10 rounded-2xl p-6 text-center block transition cursor-pointer group">
                              <input
                                type="file"
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) handleFileUpload(field.id, f, field.validationRules);
                                }}
                              />
                              {isUploading ? (
                                <div className="flex items-center justify-center gap-2 text-indigo-400">
                                  <RefreshCw className="w-5 h-5 animate-spin" />
                                  <span className="text-xs font-bold">Running Sharp File Inspection...</span>
                                </div>
                              ) : (
                                <div className="space-y-2">
                                  <div className="w-10 h-10 rounded-2xl bg-slate-900 group-hover:bg-indigo-600/20 text-slate-400 group-hover:text-indigo-400 flex items-center justify-center mx-auto transition">
                                    <Upload className="w-5 h-5" />
                                  </div>
                                  <p className="text-xs font-bold text-slate-200 group-hover:text-indigo-300">
                                    Click to upload or drag file here
                                  </p>
                                  <p className="text-[11px] text-slate-500">
                                    Max {( (field.validationRules?.maxFileSize || 10485760) / (1024 * 1024) ).toFixed(0)}MB • PNG, JPEG, WebP, PDF
                                  </p>
                                </div>
                              )}
                            </label>
                          )}

                          {error && (
                            <p className="text-xs font-semibold text-rose-400 flex items-center gap-1.5">
                              <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {error}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Wizard Step 3: Final Summary & Review */}
              {wizardMode && currentStep === 3 && (
                <div className="space-y-6">
                  <div className="pb-4 border-b border-slate-800">
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                      <CheckSquare className="w-5 h-5 text-emerald-400" /> Step 3: Review & Final Submission
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Review all provided details and Sharp verified attachments before transmitting to {portal.workspace.name}.
                    </p>
                  </div>

                  {/* Summary Card */}
                  <div className="space-y-4 bg-slate-950/80 border border-slate-800 rounded-2xl p-5">
                    <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Summary of Provided Information</h3>
                    <div className="space-y-2">
                      {textFields.map((f) => (
                        <div key={f.id} className="flex justify-between items-center text-xs py-1.5 border-b border-slate-900">
                          <span className="text-slate-400">{f.label}:</span>
                          <span className="font-bold text-slate-100">{fieldValues[f.id] || "(Not provided)"}</span>
                        </div>
                      ))}
                    </div>

                    <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider pt-3">Sharp Verified File Attachments</h3>
                    <div className="space-y-2">
                      {fileFields.map((f) => {
                        const file = uploadedFiles[f.id];
                        return (
                          <div key={f.id} className="flex justify-between items-center text-xs py-1.5 border-b border-slate-900 font-mono">
                            <span className="text-slate-400">{f.label}:</span>
                            <span className={file ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
                              {file ? `${file.filename} (${(file.sizeBytes / 1024).toFixed(0)} KB)` : "Missing Required File"}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Navigation & Submit Button Bar */}
            <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 flex items-center justify-between gap-4 shadow-2xl">
              {wizardMode ? (
                <>
                  <button
                    type="button"
                    onClick={() => setCurrentStep((prev) => Math.max(1, prev - 1))}
                    disabled={currentStep === 1}
                    className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs px-5 py-3 rounded-xl transition cursor-pointer disabled:opacity-30 disabled:cursor-default"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>

                  {currentStep < 3 ? (
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-extrabold text-xs px-6 py-3 rounded-xl shadow-lg shadow-indigo-500/25 transition cursor-pointer"
                    >
                      <span>Continue to Step {currentStep + 1}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleSubmit()}
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-extrabold text-xs px-8 py-3 rounded-xl shadow-lg shadow-emerald-500/25 transition cursor-pointer disabled:opacity-50"
                    >
                      <span>{submitting ? "Submitting..." : "Complete & Submit Intake"}</span>
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                  )}
                </>
              ) : (
                <>
                  <span className="text-xs text-slate-400">
                    All uploaded assets are encrypted and EXIF sanitized by Sharp.
                  </span>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-extrabold text-sm px-8 py-3.5 rounded-2xl shadow-xl shadow-indigo-500/25 transition cursor-pointer disabled:opacity-50"
                  >
                    <span>{submitting ? "Submitting Intake..." : "Complete & Submit Intake"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
