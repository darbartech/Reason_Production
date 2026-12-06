"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { api, ApiError, setCsrfToken } from "@/lib/admin/api";
import { Lock, Mail, ArrowRight, ShieldCheck } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const result = await api<{
        user: {
          id: string;
          email: string;
          name: string;
          role: "ADMIN" | "COUNSELOR";
        };
        csrfToken: string;
      }>("/auth/login", {
        method: "POST",
        body: { email, password },
        redirectOn401: false,
        csrf: false,
      });

      setCsrfToken(result.csrfToken);
      router.replace("/reasons_portal/admin_1593");
    } catch (err) {
      setError((err as ApiError).message);
      setBusy(false);
    }
  };

  const field =
    "w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/10 outline-none transition-all";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-100 rounded-2xl p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="h-16 w-auto flex items-center justify-center mb-4">
            <Image
              src="/logo/logo.png"
              alt="Reasons Education"
              width={657}
              height={240}
              className="h-12 w-auto object-contain"
              priority
            />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/80 mb-2">
            <ShieldCheck size={14} className="text-blue-600" />
            <span>Staff Portal Access</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">Sign in to your account</h1>
          <p className="text-xs text-slate-500 mt-1">
            Authorised counsellors and administrators of Reasons Education Consultancy.
          </p>
        </div>

        <form onSubmit={submit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="email" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Work Email
            </label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="email"
                type="email"
                autoComplete="username"
                required
                placeholder="counsellor@reasons.edu.np"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`${field} pl-10`}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="password" className="block text-xs font-semibold text-slate-700">
                Password
              </label>
            </div>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${field} pl-10`}
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 shadow-xs"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy || !email || !password}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 shadow-sm shadow-blue-500/25 disabled:opacity-60 transition-all cursor-pointer"
          >
            {busy ? (
              <>
                <div className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                <span>Authenticating…</span>
              </>
            ) : (
              <>
                <span>Sign in to Dashboard</span>
                <ArrowRight size={15} />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
          <span>Encrypted Session</span>
          <span>Reasons Education &copy; 2026</span>
        </div>
      </div>
    </div>
  );
}
