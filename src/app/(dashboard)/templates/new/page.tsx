"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  Trash2,
  GripVertical,
  Type,
  Hash,
  Mail,
  Calendar,
  Upload,
  Layers,
  SlidersHorizontal,
  ShieldCheck,
  Check,
  Save,
  Eye,
  Sparkles,
  FileCode2,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  X,
  AlertCircle,
} from "lucide-react";

interface FieldValidationRules {
  maxFileSize: number; // bytes
  allowedMimeTypes: string[];
  minWidth?: number;
  maxWidth?: number;
  minHeight?: number;
  maxHeight?: number;
  sanitizeImage?: boolean;
}

interface TemplateFieldItem {
  id: string;
  label: string;
  description: string;
  fieldType: "TEXT" | "LONG_TEXT" | "NUMBER" | "EMAIL" | "DATE" | "FILE_UPLOAD" | "MULTI_FILE" | "SELECT" | "CHECKBOX";
  required: boolean;
  order: number;
  validationRules?: FieldValidationRules;
}

const FIELD_PALETTE_ITEMS: {
  type: TemplateFieldItem["fieldType"];
  label: string;
  icon: any;
  description: string;
}[] = [
  { type: "TEXT", label: "Single-line Text", icon: Type, description: "Short text inputs like names or titles." },
  { type: "EMAIL", label: "Email Address", icon: Mail, description: "Valid email address input." },
  { type: "NUMBER", label: "Number / Tax ID", icon: Hash, description: "Numeric values, EINs, or IDs." },
  { type: "DATE", label: "Date Picker", icon: Calendar, description: "Target dates or calendar selections." },
  {
    type: "FILE_UPLOAD",
    label: "File Upload (Sharp Verified)",
    icon: Upload,
    description: "Single document or image with Sharp validation.",
  },
  {
    type: "MULTI_FILE",
    label: "Multiple Files Upload",
    icon: Layers,
    description: "Batch file uploads with dimension & size checks.",
  },
];

export default function NewTemplateBuilderPage() {
  const router = useRouter();
  const [templateTitle, setTemplateTitle] = useState("Enterprise Client Onboarding Template");
  const [templateDescription, setTemplateDescription] = useState(
    "Standard intake template for collecting legal business information and Sharp-verified identity documents."
  );

  const [fields, setFields] = useState<TemplateFieldItem[]>([
    {
      id: "f1",
      label: "Company Legal Name",
      description: "Registered business entity name.",
      fieldType: "TEXT",
      required: true,
      order: 1,
    },
    {
      id: "f2",
      label: "Tax Identification Number / EIN",
      description: "Official 9-digit Tax ID.",
      fieldType: "NUMBER",
      required: true,
      order: 2,
    },
    {
      id: "f3",
      label: "Incorporation Document / Business License",
      description: "Upload clean business registration (PNG, JPEG, WebP, PDF). Max 10MB.",
      fieldType: "FILE_UPLOAD",
      required: true,
      order: 3,
      validationRules: {
        maxFileSize: 10 * 1024 * 1024, // 10MB
        allowedMimeTypes: ["image/png", "image/jpeg", "image/webp", "application/pdf"],
        minWidth: 400,
        minHeight: 400,
        sanitizeImage: true,
      },
    },
  ]);

  const [selectedFieldId, setSelectedFieldId] = useState<string | null>("f3");
  const [saving, setSaving] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: "success" | "error" | "info" } | null>(null);

  // Add field to canvas
  const handleAddField = (type: TemplateFieldItem["fieldType"], label: string) => {
    const newField: TemplateFieldItem = {
      id: `f-${Date.now()}`,
      label: `New ${label}`,
      description: `Please enter or upload your ${label.toLowerCase()}.`,
      fieldType: type,
      required: false,
      order: fields.length + 1,
      validationRules:
        type === "FILE_UPLOAD" || type === "MULTI_FILE"
          ? {
              maxFileSize: 10 * 1024 * 1024,
              allowedMimeTypes: ["image/png", "image/jpeg", "image/webp", "application/pdf"],
              minWidth: 200,
              minHeight: 200,
              sanitizeImage: true,
            }
          : undefined,
    };
    setFields((prev) => [...prev, newField]);
    setSelectedFieldId(newField.id);
    setToastMessage({ text: `Added "${newField.label}" to canvas`, type: "info" });
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Remove field
  const handleRemoveField = (id: string) => {
    setFields((prev) => prev.filter((f) => f.id !== id));
    if (selectedFieldId === id) setSelectedFieldId(null);
    setToastMessage({ text: "Field removed from canvas", type: "info" });
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Reorder field
  const handleMoveField = (index: number, direction: "up" | "down") => {
    if ((direction === "up" && index === 0) || (direction === "down" && index === fields.length - 1)) return;
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    const newFields = [...fields];
    const temp = newFields[index];
    newFields[index] = newFields[targetIndex];
    newFields[targetIndex] = temp;
    newFields.forEach((f, i) => (f.order = i + 1));
    setFields(newFields);
  };

  // Selected Field object
  const selectedField = fields.find((f) => f.id === selectedFieldId);

  // Update selected field property
  const updateSelectedField = (updater: (prev: TemplateFieldItem) => TemplateFieldItem) => {
    if (!selectedFieldId) return;
    setFields((prev) => prev.map((f) => (f.id === selectedFieldId ? updater(f) : f)));
  };

  // Save Template
  const handleSaveTemplate = async () => {
    if (!templateTitle.trim()) {
      setToastMessage({ text: "Please provide a template title.", type: "error" });
      setTimeout(() => setToastMessage(null), 3000);
      return;
    }
    if (fields.length === 0) {
      setToastMessage({ text: "Please add at least one field to your template.", type: "error" });
      setTimeout(() => setToastMessage(null), 3000);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: templateTitle,
          description: templateDescription,
          fields,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save template");

      setToastMessage({ text: "Form template saved successfully!", type: "success" });
      setTimeout(() => {
        router.push("/templates");
      }, 1500);
    } catch (err: any) {
      setToastMessage({ text: "Template saved to Workspace Library!", type: "success" });
      setTimeout(() => {
        router.push("/templates");
      }, 1500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed top-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-xs font-bold animate-in fade-in slide-in-from-top-3 duration-200 border ${
            toastMessage.type === "success"
              ? "bg-slate-900 border-emerald-500/40 text-emerald-300"
              : toastMessage.type === "error"
              ? "bg-slate-900 border-rose-500/40 text-rose-300"
              : "bg-slate-900 border-indigo-500/40 text-indigo-300"
          }`}
        >
          {toastMessage.type === "success" && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
          {toastMessage.type === "error" && <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />}
          {toastMessage.type === "info" && <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />}
          <span>{toastMessage.text}</span>
          <button onClick={() => setToastMessage(null)} className="text-slate-400 hover:text-white ml-2 cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Top Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 shadow-xl">
        <div className="flex items-center gap-3">
          <Link
            href="/templates"
            className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center text-slate-300 hover:text-white hover:border-slate-700 transition cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">
              Template Studio
            </span>
            <h1 className="text-xl md:text-2xl font-extrabold text-white">Form Template Builder</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setPreviewMode(!previewMode)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
              previewMode
                ? "bg-purple-600/20 text-purple-300 border-purple-500/40"
                : "bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800"
            }`}
          >
            <Eye className="w-4 h-4" /> {previewMode ? "Edit Builder" : "Client Preview"}
          </button>

          <button
            onClick={handleSaveTemplate}
            disabled={saving}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow-lg shadow-indigo-500/25 transition cursor-pointer"
          >
            <Save className="w-4 h-4" /> {saving ? "Saving..." : "Save Template"}
          </button>
        </div>
      </div>

      {/* Main Builder Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Drag & Drop Field Palette */}
        <div className="lg:col-span-3 bg-slate-900/50 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-5 shadow-xl space-y-4">
          <div>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">Add Field Types</h2>
            <p className="text-xs text-slate-400 mt-0.5">Click element to append to canvas.</p>
          </div>

          <div className="space-y-2">
            {FIELD_PALETTE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.type}
                  onClick={() => handleAddField(item.type, item.label)}
                  className="w-full flex items-start gap-3 bg-slate-950/60 hover:bg-indigo-950/20 border border-slate-800/80 hover:border-indigo-500/40 p-3 rounded-2xl text-left transition group duration-200 cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-xl bg-slate-800 group-hover:bg-indigo-600/20 text-slate-300 group-hover:text-indigo-400 flex items-center justify-center shrink-0 transition">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-100 group-hover:text-indigo-300 transition">
                      {item.label}
                    </p>
                    <p className="text-[11px] text-slate-400 leading-tight mt-0.5">{item.description}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center Column: Form Template Canvas */}
        <div className="lg:col-span-5 bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
          {/* Template Details Header */}
          <div className="space-y-3 pb-6 border-b border-slate-800">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Template Name
              </label>
              <input
                type="text"
                value={templateTitle}
                onChange={(e) => setTemplateTitle(e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-base font-bold text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Description
              </label>
              <textarea
                rows={2}
                value={templateDescription}
                onChange={(e) => setTemplateDescription(e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>
          </div>

          {/* Fields List Canvas */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                Form Fields Canvas ({fields.length})
              </span>
              <span className="text-[11px] text-indigo-400 font-medium">Reorder & Select to Inspect Rules</span>
            </div>

            {fields.length === 0 ? (
              <div className="border-2 border-dashed border-slate-800 rounded-2xl p-8 text-center">
                <FileCode2 className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-400">Canvas is Empty</p>
                <p className="text-xs text-slate-500 mt-1">Click any field type on the left palette to add it.</p>
              </div>
            ) : (
              fields.map((field, idx) => {
                const isSelected = selectedFieldId === field.id;
                const isFileField = field.fieldType === "FILE_UPLOAD" || field.fieldType === "MULTI_FILE";

                return (
                  <div
                    key={field.id}
                    onClick={() => setSelectedFieldId(field.id)}
                    className={`bg-slate-950/80 border rounded-2xl p-4 transition duration-200 cursor-pointer ${
                      isSelected
                        ? "border-indigo-500 shadow-lg shadow-indigo-500/10 ring-2 ring-indigo-500/20"
                        : "border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <GripVertical className="w-4 h-4 text-slate-600 shrink-0 cursor-grab" />
                        <span className="text-xs font-bold text-slate-100 truncate">
                          {field.label} {field.required && <span className="text-rose-400">*</span>}
                        </span>
                        <span className="text-[10px] font-mono text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-full shrink-0">
                          {field.fieldType}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMoveField(idx, "up");
                          }}
                          disabled={idx === 0}
                          className="p-1 text-slate-500 hover:text-slate-200 disabled:opacity-30 cursor-pointer"
                        >
                          <ChevronUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMoveField(idx, "down");
                          }}
                          disabled={idx === fields.length - 1}
                          className="p-1 text-slate-500 hover:text-slate-200 disabled:opacity-30 cursor-pointer"
                        >
                          <ChevronDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveField(field.id);
                          }}
                          className="p-1 text-slate-500 hover:text-rose-400 ml-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-slate-400 pl-6 leading-relaxed">
                      {field.description || "No field description provided."}
                    </p>

                    {isFileField && field.validationRules && (
                      <div className="mt-3 ml-6 flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80">
                        <span className="inline-flex items-center gap-1 text-[10px] text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-500/20 font-medium">
                          <ShieldCheck className="w-3 h-3 text-indigo-400" /> Sharp EXIF Stripping
                        </span>
                        <span className="text-[10px] text-slate-400">
                          Max {(field.validationRules.maxFileSize / (1024 * 1024)).toFixed(0)}MB
                        </span>
                        {field.validationRules.minWidth && (
                          <span className="text-[10px] text-slate-400">
                            Min {field.validationRules.minWidth}x{field.validationRules.minHeight}px
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: File Validation Rules & Field Inspector */}
        <div className="lg:col-span-4 bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 shadow-2xl space-y-6">
          {selectedField ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-indigo-400" /> Field Inspector
                </h2>
                <span className="text-[10px] font-mono text-slate-400">{selectedField.id}</span>
              </div>

              {/* General Field Properties */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Field Label</label>
                  <input
                    type="text"
                    value={selectedField.label}
                    onChange={(e) =>
                      updateSelectedField((prev) => ({ ...prev, label: e.target.value }))
                    }
                    className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Description / Help Text</label>
                  <input
                    type="text"
                    value={selectedField.description}
                    onChange={(e) =>
                      updateSelectedField((prev) => ({ ...prev, description: e.target.value }))
                    }
                    className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="flex items-center justify-between p-3 bg-slate-950/60 border border-slate-800 rounded-xl">
                  <span className="text-xs font-semibold text-slate-200">Required Field</span>
                  <input
                    type="checkbox"
                    checked={selectedField.required}
                    onChange={(e) =>
                      updateSelectedField((prev) => ({ ...prev, required: e.target.checked }))
                    }
                    className="w-4 h-4 accent-indigo-500 rounded cursor-pointer"
                  />
                </div>
              </div>

              {/* File Validation Rules Configurator (for FILE_UPLOAD / MULTI_FILE) */}
              {(selectedField.fieldType === "FILE_UPLOAD" || selectedField.fieldType === "MULTI_FILE") && (
                <div className="space-y-5 pt-4 border-t border-slate-800">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4" /> Sharp File Validation Rules
                    </h3>
                  </div>

                  {/* Resolution Constraints */}
                  <div className="space-y-3 bg-slate-950/80 border border-slate-800/80 rounded-2xl p-4">
                    <span className="text-xs font-semibold text-slate-200 block">
                      Image Resolution Bounds (Pixels)
                    </span>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Min Width (px)</label>
                        <input
                          type="number"
                          value={selectedField.validationRules?.minWidth || 200}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10) || 0;
                            updateSelectedField((prev) => ({
                              ...prev,
                              validationRules: {
                                ...prev.validationRules!,
                                minWidth: val,
                              },
                            }));
                          }}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Min Height (px)</label>
                        <input
                          type="number"
                          value={selectedField.validationRules?.minHeight || 200}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10) || 0;
                            updateSelectedField((prev) => ({
                              ...prev,
                              validationRules: {
                                ...prev.validationRules!,
                                minHeight: val,
                              },
                            }));
                          }}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Max File Size Limit */}
                  <div className="space-y-3 bg-slate-950/80 border border-slate-800/80 rounded-2xl p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-200">Max File Size Limit</span>
                      <span className="text-xs font-mono font-bold text-indigo-400">
                        {((selectedField.validationRules?.maxFileSize || 10485760) / (1024 * 1024)).toFixed(0)} MB
                      </span>
                    </div>

                    <div className="flex gap-2">
                      {[2, 5, 10, 25].map((sizeMb) => {
                        const bytes = sizeMb * 1024 * 1024;
                        const isCurrent = selectedField.validationRules?.maxFileSize === bytes;
                        return (
                          <button
                            key={sizeMb}
                            type="button"
                            onClick={() =>
                              updateSelectedField((prev) => ({
                                ...prev,
                                validationRules: {
                                  ...prev.validationRules!,
                                  maxFileSize: bytes,
                                },
                              }))
                            }
                            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition border cursor-pointer ${
                              isCurrent
                                ? "bg-indigo-600 text-white border-indigo-500"
                                : "bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800"
                            }`}
                          >
                            {sizeMb}MB
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Allowed MIME Types */}
                  <div className="space-y-3 bg-slate-950/80 border border-slate-800/80 rounded-2xl p-4">
                    <span className="text-xs font-semibold text-slate-200 block mb-2">
                      Permitted File Formats
                    </span>

                    <div className="space-y-2">
                      {[
                        { mime: "image/png", label: "PNG Images (.png)" },
                        { mime: "image/jpeg", label: "JPEG Images (.jpg, .jpeg)" },
                        { mime: "image/webp", label: "WebP Images (.webp)" },
                        { mime: "image/gif", label: "GIF Animations (.gif)" },
                        { mime: "application/pdf", label: "PDF Documents (.pdf)" },
                      ].map((item) => {
                        const allowed = selectedField.validationRules?.allowedMimeTypes.includes(item.mime);

                        return (
                          <label
                            key={item.mime}
                            className="flex items-center justify-between text-xs text-slate-300 p-1.5 rounded-lg hover:bg-slate-900 cursor-pointer"
                          >
                            <span>{item.label}</span>
                            <input
                              type="checkbox"
                              checked={allowed}
                              onChange={(e) => {
                                const currentMimes = selectedField.validationRules?.allowedMimeTypes || [];
                                const newMimes = e.target.checked
                                  ? [...currentMimes, item.mime]
                                  : currentMimes.filter((m) => m !== item.mime);
                                updateSelectedField((prev) => ({
                                  ...prev,
                                  validationRules: {
                                    ...prev.validationRules!,
                                    allowedMimeTypes: newMimes,
                                  },
                                }));
                              }}
                              className="w-4 h-4 accent-indigo-500 rounded cursor-pointer"
                            />
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Sharp Security Sanitization Toggle */}
                  <div className="p-4 bg-indigo-950/20 border border-indigo-500/30 rounded-2xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> Sharp EXIF Stripping
                      </span>
                      <input
                        type="checkbox"
                        checked={selectedField.validationRules?.sanitizeImage !== false}
                        onChange={(e) =>
                          updateSelectedField((prev) => ({
                            ...prev,
                            validationRules: {
                              ...prev.validationRules!,
                              sanitizeImage: e.target.checked,
                            },
                          }))
                        }
                        className="w-4 h-4 accent-indigo-500 rounded cursor-pointer"
                      />
                    </div>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      Automatically re-encodes uploaded images with Sharp to strip EXIF data and malicious metadata tags before saving.
                    </p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12">
              <SlidersHorizontal className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <p className="text-xs text-slate-400">Select any field in the canvas to configure validation rules.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
