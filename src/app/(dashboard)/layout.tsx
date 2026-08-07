"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOutProvider } from "@/lib/supabase";
import {
  LayoutDashboard,
  FileCode2,
  Send,
  Settings,
  PlusCircle,
  Building2,
  ChevronDown,
  Menu,
  X,
  ShieldCheck,
  User,
  LogOut,
  Sparkles,
  Zap,
  Plus,
  CheckCircle2,
} from "lucide-react";

interface Workspace {
  id: string;
  name: string;
  slug: string;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [workspaceDropdownOpen, setWorkspaceDropdownOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const [workspaces, setWorkspaces] = useState<Workspace[]>([
    { id: "ws-1", name: "Acme Corp Enterprise", slug: "acme-corp.onboardflow.io" },
    { id: "ws-2", name: "Design Agency Pro", slug: "design-agency.onboardflow.io" },
  ]);

  const [activeWorkspace, setActiveWorkspace] = useState<Workspace>(workspaces[0]);
  const [newWsName, setNewWsName] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleSignOut = async () => {
    await signOutProvider();
    router.push("/login");
    router.refresh();
  };

  const handleCreateWorkspace = (e: React.FormEvent) => {
    e.preventDefault();
    const nameToUse = newWsName.trim() || `Workspace #${workspaces.length + 1}`;

    const slug = `${nameToUse.toLowerCase().replace(/[^a-z0-9]/g, "-")}.onboardflow.io`;
    const newWs: Workspace = {
      id: `ws-${Date.now()}`,
      name: nameToUse,
      slug,
    };

    setWorkspaces((prev) => [...prev, newWs]);
    setActiveWorkspace(newWs);
    setNewWsName("");
    setCreateModalOpen(false);
    setWorkspaceDropdownOpen(false);

    setToastMessage(`Workspace "${newWs.name}" created and set as active!`);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const navItems = [
    { label: "Overview & Portals", href: "/", icon: LayoutDashboard },
    { label: "Form Templates", href: "/templates", icon: FileCode2 },
    { label: "Client Submissions", href: "/submissions", icon: Send },
    { label: "Settings", href: "/settings", icon: Settings },
    { label: "Pricing & Plans", href: "/pricing", icon: Zap },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col md:flex-row selection:bg-indigo-500 selection:text-white">
      {/* Dynamic Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[120px]" />
      </div>

      {/* Global Toast Banner */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 border border-emerald-500/40 text-emerald-300 px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-xs font-bold animate-in fade-in slide-in-from-top-3 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="text-slate-400 hover:text-white ml-2">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Mobile Top Navigation Header */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-slate-900/80 backdrop-blur-xl border-b border-slate-800 z-50 sticky top-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white shadow-md">
            O
          </div>
          <span className="font-extrabold text-white tracking-tight text-base">OnboardFlow</span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 text-slate-300 hover:text-white rounded-lg bg-slate-800/60 cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar Component */}
      <aside
        className={`fixed md:sticky top-0 left-0 h-screen w-64 bg-slate-900/70 backdrop-blur-2xl border-r border-slate-800/80 flex flex-col justify-between z-40 transition-transform duration-300 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div>
          {/* Workspace Switcher Header */}
          <div className="p-4 border-b border-slate-800/80">
            <div className="relative">
              <button
                onClick={() => setWorkspaceDropdownOpen(!workspaceDropdownOpen)}
                className="w-full flex items-center justify-between gap-3 bg-slate-950/60 hover:bg-slate-950 border border-slate-800 rounded-xl p-2.5 transition text-left cursor-pointer group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shrink-0 shadow-md">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-100 truncate group-hover:text-indigo-300 transition">
                      {activeWorkspace.name}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate">{activeWorkspace.slug}</p>
                  </div>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
              </button>

              {workspaceDropdownOpen && (
                <div className="absolute top-full left-0 mt-2 w-full bg-slate-900 border border-slate-800 rounded-2xl p-2 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150 space-y-1">
                  <p className="text-[10px] font-bold uppercase text-slate-400 px-2.5 py-1 tracking-wider">
                    Workspaces
                  </p>
                  {workspaces.map((ws) => (
                    <button
                      key={ws.id}
                      onClick={() => {
                        setActiveWorkspace(ws);
                        setWorkspaceDropdownOpen(false);
                        setToastMessage(`Switched active workspace to "${ws.name}"`);
                        setTimeout(() => setToastMessage(null), 3000);
                      }}
                      className={`w-full text-left text-xs font-medium px-2.5 py-2 rounded-xl flex items-center justify-between transition cursor-pointer ${
                        activeWorkspace.id === ws.id
                          ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 font-bold"
                          : "text-slate-300 hover:bg-slate-800/80"
                      }`}
                    >
                      <span className="truncate">{ws.name}</span>
                      {activeWorkspace.id === ws.id && (
                        <ShieldCheck className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      )}
                    </button>
                  ))}

                  <div className="pt-1 border-t border-slate-800">
                    <button
                      onClick={() => {
                        setCreateModalOpen(true);
                        setWorkspaceDropdownOpen(false);
                      }}
                      className="w-full text-left text-xs font-bold px-2.5 py-2 rounded-xl hover:bg-indigo-600/15 text-indigo-400 flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Create New Workspace
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Quick Action Button */}
          <div className="p-4 pb-2">
            <Link
              href="/templates/new"
              className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-semibold text-xs py-2.5 px-4 rounded-xl shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/35 transition group cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 transition group-hover:scale-110" />
              <span>Create Template</span>
            </Link>
          </div>

          {/* Navigation Items */}
          <nav className="p-4 space-y-1">
            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-3 mb-2">
              Navigation
            </p>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    isActive
                      ? "bg-indigo-600/15 text-indigo-300 border border-indigo-500/30 shadow-sm"
                      : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/60"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-indigo-400" : "text-slate-400"}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer User Profile */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-950/40">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-200 shrink-0 font-bold text-xs">
                JD
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-200 truncate">John Doe</p>
                <p className="text-[10px] text-slate-400 truncate">john@acme.com</p>
              </div>
            </div>
            <button
              onClick={handleSignOut}
              title="Sign Out"
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 relative z-10 p-4 md:p-8">
        {children}
      </main>

      {/* Create New Workspace Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 md:p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                  <Building2 className="w-4 h-4" />
                </div>
                <h2 className="text-lg font-extrabold text-white">Create Workspace</h2>
              </div>
              <button
                onClick={() => setCreateModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-xl bg-slate-800/60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateWorkspace} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Workspace Name
                </label>
                <input
                  type="text"
                  value={newWsName}
                  onChange={(e) => setNewWsName(e.target.value)}
                  placeholder="e.g. Venture Labs Agency"
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Subdomain Slug (Preview)
                </label>
                <div className="bg-slate-950/60 border border-slate-800/80 px-4 py-2.5 rounded-xl text-xs text-slate-400 font-mono">
                  {newWsName.trim()
                    ? `${newWsName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "workspace"}.onboardflow.io`
                    : "your-workspace.onboardflow.io"}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold text-xs py-2.5 px-5 rounded-xl shadow-lg shadow-indigo-500/25 transition cursor-pointer"
                >
                  Create & Select Workspace
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
