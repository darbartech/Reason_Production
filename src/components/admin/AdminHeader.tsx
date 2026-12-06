"use client";

import { useState } from "react";
import { KeyRound, LogOut, ShieldCheck, User } from "lucide-react";
import { api, goToLogin, AdminUser } from "@/lib/admin/api";
import ChangePasswordDialog from "./ChangePasswordDialog";

export default function AdminHeader({ user, title }: { user: AdminUser; title: string }) {
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const logout = async () => {
    setBusy(true);
    try {
      await api("/auth/logout", { method: "POST", body: {}, redirectOn401: false, csrf: false });
    } catch {
      /* session may already be gone */
    }
    goToLogin();
  };

  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "U";

  return (
    <>
      <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 md:px-8 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <h1 className="text-lg md:text-xl font-bold tracking-tight text-slate-900">{title}</h1>
          <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live Sync
          </span>
        </div>

        <div className="flex items-center gap-3 md:gap-4">
          {/* User Profile Pill */}
          <div className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-full bg-slate-50 border border-slate-200">
            <div className="h-7 w-7 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
              {initials}
            </div>
            <div className="hidden sm:block text-left leading-tight">
              <div className="text-xs font-semibold text-slate-900">{user.name}</div>
              <div className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                {user.role === "ADMIN" ? "Administrator" : "Counselor"}
              </div>
            </div>
          </div>

          <div className="h-4 w-px bg-slate-200 hidden sm:block" />

          {/* Action Buttons */}
          <button
            onClick={() => setShowPassword(true)}
            title="Change password"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 shadow-xs transition-colors cursor-pointer"
          >
            <KeyRound size={14} className="text-slate-500" />
            <span className="hidden md:inline">Password</span>
          </button>

          <button
            onClick={logout}
            disabled={busy}
            title="Sign out"
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50/50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100/80 shadow-xs transition-colors disabled:opacity-60 cursor-pointer"
          >
            <LogOut size={14} className="text-rose-600" />
            <span className="hidden md:inline">Sign out</span>
          </button>
        </div>
      </header>
      {showPassword && <ChangePasswordDialog onClose={() => setShowPassword(false)} />}
    </>
  );
}
