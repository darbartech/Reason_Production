"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, Clock, AlertTriangle, ArrowRight, UserCheck } from "lucide-react";
import { api, ApiError, Enquiry, Analytics } from "@/lib/admin/api";
import AdminShell from "@/components/admin/AdminShell";
import DashboardStats, { Stats } from "@/components/admin/DashboardStats";
import EnquiryTable from "@/components/admin/EnquiryTable";
import AnalyticsSection from "@/components/admin/AnalyticsSection";
import { isOverdue, formatDateTime } from "@/lib/admin/format";
import { PriorityBadge, StatusBadge } from "@/components/admin/EnquiryStatusBadge";

interface StatsResponse {
  stats: Stats;
  recent: Enquiry[];
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<StatsResponse | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api<StatsResponse>("/stats"),
      api<Analytics>("/analytics"),
    ])
      .then(([s, a]) => {
        setData(s);
        setAnalytics(a);
      })
      .catch((e: ApiError) => setError(e.message));
  }, []);

  return (
    <AdminShell title="Dashboard">
      {error && (
        <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50/80 p-4 text-sm font-medium text-rose-800 shadow-xs flex items-center gap-2">
          <AlertTriangle size={18} className="text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!data && !error && (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <div className="h-8 w-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
          <div className="text-sm font-medium text-slate-500">Loading live analytics & leads…</div>
        </div>
      )}

      {data && (
        <div className="space-y-8">
          {/* Header Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200/60">
            <div>
              <h2 className="text-base font-bold text-slate-900">Performance & Lead Pipeline Overview</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Real-time student enquiries, counselor follow-ups, and conversion metrics.
              </p>
            </div>
            <a
              href="/api/admin/enquiries.csv"
              download
              className="inline-flex items-center gap-2 self-start sm:self-auto rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 shadow-xs transition-colors cursor-pointer"
            >
              <Download size={14} className="text-slate-500" />
              <span>Export Enquiries (CSV)</span>
            </a>
          </div>

          {/* Metric Cards */}
          <DashboardStats stats={data.stats} />

          {/* Follow-ups Due Now (Action Required) */}
          {analytics?.dueNow && analytics.dueNow.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="h-2 w-2 rounded-full bg-amber-500 animate-ping" />
                  <h3 className="text-sm font-bold text-slate-900">Follow-ups Due & Overdue</h3>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                    {analytics.dueNow.length} due
                  </span>
                </div>
                <Link
                  href="/reasons_portal/admin_1593/enquiries?followUp=due"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                >
                  <span>View all follow-ups</span>
                  <ArrowRight size={13} />
                </Link>
              </div>

              <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] text-left text-sm">
                    <thead className="bg-slate-50/90 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      <tr>
                        <th className="px-4 py-3">Lead ID</th>
                        <th className="px-4 py-3">Student</th>
                        <th className="px-4 py-3">Target Country</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Priority</th>
                        <th className="px-4 py-3">Counsellor</th>
                        <th className="px-4 py-3 text-right">Scheduled Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {analytics.dueNow.map((r) => {
                        const overdue = isOverdue(r.nextFollowUpAt);
                        return (
                          <tr key={r.id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="px-4 py-3 whitespace-nowrap">
                              <a
                                href={`/reasons_portal/admin_1593/enquiries/${r.id}`}
                                className="font-mono text-xs font-bold text-blue-600 hover:underline bg-blue-50/60 px-2 py-0.5 rounded border border-blue-200/60"
                              >
                                {r.leadNumber}
                              </a>
                            </td>
                            <td className="px-4 py-3">
                              <a
                                href={`/reasons_portal/admin_1593/enquiries/${r.id}`}
                                className="font-semibold text-slate-900 hover:text-blue-600 transition-colors"
                              >
                                {r.fullName}
                              </a>
                              <div className="text-xs text-slate-500">{r.phone}</div>
                            </td>
                            <td className="px-4 py-3 font-medium text-slate-800">{r.country}</td>
                            <td className="px-4 py-3">
                              <StatusBadge status={r.status} />
                            </td>
                            <td className="px-4 py-3">
                              <PriorityBadge priority={r.priority} />
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-xs text-slate-600">
                              {r.assignedToName || <span className="text-slate-400 italic">Unassigned</span>}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-right">
                              <div className={`text-xs font-bold ${overdue ? "text-rose-600" : "text-slate-900"}`}>
                                {formatDateTime(r.nextFollowUpAt)}
                              </div>
                              <span
                                className={`inline-flex items-center text-[10px] font-semibold uppercase tracking-wider ${
                                  overdue ? "text-rose-600" : "text-amber-600"
                                }`}
                              >
                                {overdue ? "Overdue" : "Scheduled"}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Recent Enquiries Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900">Recent Student Enquiries</h3>
                <span className="text-xs text-slate-500">Latest submissions</span>
              </div>
              <Link
                href="/reasons_portal/admin_1593/enquiries"
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors"
              >
                <span>View all enquiries</span>
                <ArrowRight size={13} />
              </Link>
            </div>
            <EnquiryTable
              rows={data.recent}
              emptyText="No enquiries received yet. New student submissions will appear here automatically."
            />
          </div>

          {/* Analytics Breakdown & Funnel */}
          {analytics && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Lead Pipeline & Marketing Analytics</h3>
                  <p className="text-xs text-slate-500">
                    Channel attribution, conversion funnel, and destination breakdown.
                  </p>
                </div>
              </div>
              <AnalyticsSection analytics={analytics} />
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}
