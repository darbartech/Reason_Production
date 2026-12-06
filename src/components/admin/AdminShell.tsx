"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { api, AdminUser, setCsrfToken } from "@/lib/admin/api";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";

const UserContext = createContext<AdminUser | null>(null);
export const useAdminUser = () => useContext(UserContext) as AdminUser;

export default function AdminShell({ title, children }: { title: string; children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);

  useEffect(() => {
    // 401 redirects to /admin/login inside api().
    api<{ user: AdminUser; csrfToken: string }>("/auth/me")
      .then((r) => {
        setCsrfToken(r.csrfToken);
        setUser(r.user);
      })
      .catch(() => {});
  }, []);

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-3">
        <div className="h-8 w-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
        <div className="text-sm font-medium text-slate-500">Loading Reasons Portal…</div>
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
