"use client";

import { usePathname } from "next/navigation";
import Image from "next/image";
import { LayoutDashboard, Users, UserCog, ShieldCheck, ExternalLink, ContactRound } from "lucide-react";
import { Role } from "@/lib/admin/api";

const ITEMS = [
  { href: "/reasons_portal/admin_1593", label: "Dashboard", icon: LayoutDashboard, adminOnly: false },
  { href: "/reasons_portal/admin_1593/enquiries", label: "Enquiries", icon: Users, adminOnly: false },
  { href: "/reasons_portal/admin_1593/team", label: "Teams", icon: ContactRound, adminOnly: true },
  { href: "/reasons_portal/admin_1593/users", label: "Staff & Users", icon: UserCog, adminOnly: true },
];

export default function AdminSidebar({ role }: { role: Role }) {
  const pathname = (usePathname() || "").replace(/\/$/, "");
  const active = (href: string) => (href === "/reasons_portal/admin_1593" ? pathname === "/reasons_portal/admin_1593" : pathname.startsWith(href));
  const items = ITEMS.filter((i) => !i.adminOnly || role === "ADMIN");

  return (
    <aside className="bg-slate-900 text-white md:w-64 md:min-h-screen md:fixed md:inset-y-0 md:left-0 flex md:flex-col border-r border-slate-800/80 z-30 shadow-xl">
      {/* Top Branding */}
      <div className="flex items-center justify-between px-5 h-16 border-b border-slate-800">
        <a href="/reasons_portal/admin_1593" className="flex items-center gap-3 group">
          <div className="h-8 w-8 rounded-lg bg-white/10 flex items-center justify-center p-1.5 border border-white/15">
            <Image
              src="/logo/favicon-32.png"
              alt=""
              width={32}
              height={32}
              className="h-5 w-auto object-contain"
              priority
            />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold tracking-tight text-white group-hover:text-blue-400 transition-colors">
              Reasons Portal
            </span>
            <span className="text-[11px] font-medium text-slate-400">Education CRM</span>
          </div>
        </a>
        <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-blue-500/10 text-blue-400 border border-blue-500/20">
          v2.0
        </span>
      </div>

      {/* Navigation */}
      <div className="p-3 flex-1 flex flex-col justify-between overflow-y-auto">
        <div className="space-y-1">
          <div className="px-3 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Navigation
          </div>
          <nav className="flex md:flex-col gap-1" aria-label="Admin">
            {items.map(({ href, label, icon: Icon }) => {
              const isActive = active(href);
              return (
                <a
                  key={href}
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? "bg-blue-600 text-white shadow-sm shadow-blue-500/20 font-semibold"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <Icon size={18} className={isActive ? "text-white" : "text-slate-400"} />
                  <span>{label}</span>
                </a>
              );
            })}
          </nav>
        </div>

        {/* Footer in sidebar */}
        <div className="hidden md:block pt-4 border-t border-slate-800/80 space-y-2">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-3.5 py-2 text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 rounded-lg transition-colors"
          >
            <span className="inline-flex items-center gap-2">
              <ExternalLink size={14} />
              View Live Website
            </span>
            <span className="text-[10px] text-slate-400">Public</span>
          </a>

          <div className="px-3 py-2 rounded-lg bg-slate-800/40 border border-slate-800 flex items-center gap-2.5">
            <ShieldCheck size={16} className="text-emerald-400 shrink-0" />
            <div className="text-[11px] leading-tight text-slate-400">
              <div className="font-medium text-slate-200">Security Active</div>
              <div>CSRF & Session Protected</div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
