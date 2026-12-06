"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { api, AdminUser, setCsrfToken } from "@/lib/admin/api";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";

const UserContext = createContext<AdminUser | null>(null);
export const useAdminUser = () => useContext(UserContext) as AdminUser;

export default function AdminShell({ title, children }: { title: string; children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    // 401 redirects to the custom admin login route inside api().
    api<{ user: AdminUser; csrfToken: string }>("/auth/me")
      .then((r) => {
        if (!active) return;
        setCsrfToken(r.csrfToken);
        setUser(r.user);
      })
      .catch((e: unknown) => {
        if (active) setAuthError(e instanceof Error ? e.message : "Could not verify your admin session.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [attempt]);

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-3 px-4">
        {loading ? (
          <>
            <div className="h-8 w-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
            <div className="text-sm font-medium text-slate-500">Loading Reasons Portal…</div>
          </>
        ) : (
          <div role="alert" className="w-full max-w-lg rounded-lg border border-amber-200 bg-white p-6 text-center shadow-sm">
            <h1 className="text-lg font-semibold text-slate-900">Could not load the admin dashboard</h1>
            <p className="mt-2 text-sm text-slate-600">{authError || "The server could not verify your admin session."}</p>
            <p className="mt-2 text-sm text-slate-600">Check that the server has a stable <code>SESSION_SECRET</code> of at least 32 characters, then restart it.</p>
            <div className="mt-5 flex justify-center gap-3">
              <button type="button" className="rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800" onClick={() => { setAuthError(null); setLoading(true); setAttempt((value) => value + 1); }}>Retry</button>
              <Link className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50" href="/reasons_portal/admin_1593/login">Go to login</Link>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <UserContext.Provider value={user}>
      <div className="min-h-screen bg-slate-50/70 text-slate-900">
        <AdminSidebar role={user.role} />
        <div className="md:ml-64 flex flex-col min-h-screen">
          <AdminHeader user={user} title={title} />
          <main className="flex-1 p-4 md:p-8 max-w-[1440px] w-full mx-auto">{children}</main>
        </div>
      </div>
    </UserContext.Provider>
  );
}
