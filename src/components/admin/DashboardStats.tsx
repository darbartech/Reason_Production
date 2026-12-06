import { nepalMonthStart } from "@/lib/admin/format";
import type { DashboardStats } from "@/lib/admin/api";
import {
  UserPlus,
  Clock,
  Users,
  Calendar,
  AlertCircle,
  AlertTriangle,
  CalendarClock,
  HelpCircle,
  ArrowUpRight,
} from "lucide-react";

export interface Stats extends DashboardStats {}

export default function DashboardStats({ stats }: { stats: Stats }) {
  const primaryCards = [
    {
      label: "New Leads",
      value: stats.newLeads,
      href: "/reasons_portal/admin_1593/enquiries?status=NEW",
      icon: UserPlus,
      color: "text-blue-600 bg-blue-50 border-blue-100",
      pill: "Awaiting Action",
      pillColor: "bg-blue-50 text-blue-700 border-blue-200",
    },
    {
      label: "Follow-ups Due",
      value: stats.followUpsDue,
      href: "/reasons_portal/admin_1593/enquiries?followUp=due",
      icon: Clock,
      color: "text-amber-600 bg-amber-50 border-amber-100",
      pill: "High Priority",
      pillColor: "bg-amber-50 text-amber-700 border-amber-200",
    },
    {
      label: "Total Enquiries",
      value: stats.total,
      href: "/reasons_portal/admin_1593/enquiries",
      icon: Users,
      color: "text-indigo-600 bg-indigo-50 border-indigo-100",
      pill: "All Time",
      pillColor: "bg-indigo-50 text-indigo-700 border-indigo-200",
    },
    {
      label: "This Month",
      value: stats.thisMonth,
      href: `/reasons_portal/admin_1593/enquiries?dateFrom=${nepalMonthStart()}`,
      icon: Calendar,
      color: "text-emerald-600 bg-emerald-50 border-emerald-100",
      pill: "Current Month",
      pillColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
  ];

  const hasFollowupStats =
    stats.dueToday !== undefined &&
    stats.overdue !== undefined &&
    stats.upcomingNext7 !== undefined &&
    stats.noFollowup !== undefined;

  const followupCards = hasFollowupStats
    ? [
        {
          label: "Today's Follow-ups",
          value: stats.dueToday,
          href: "/reasons_portal/admin_1593/enquiries?followUp=today",
          icon: CalendarClock,
          color: "text-blue-600 bg-blue-50",
          statusColor: "text-slate-900",
        },
        {
          label: "Overdue Follow-ups",
          value: stats.overdue,
          href: "/reasons_portal/admin_1593/enquiries?followUp=overdue",
          icon: AlertTriangle,
          color: "text-rose-600 bg-rose-50",
          statusColor: Number(stats.overdue) > 0 ? "text-rose-600" : "text-slate-900",
          badge: Number(stats.overdue) > 0 ? "Requires Attention" : "Clear",
          badgeColor: Number(stats.overdue) > 0 ? "bg-rose-50 text-rose-700 border-rose-200" : "bg-slate-50 text-slate-600 border-slate-200",
        },
        {
          label: "Upcoming (7 Days)",
          value: stats.upcomingNext7,
          href: "/reasons_portal/admin_1593/enquiries?followUp=upcoming",
          icon: Clock,
          color: "text-sky-600 bg-sky-50",
          statusColor: "text-slate-900",
        },
        {
          label: "Unscheduled",
          value: stats.noFollowup,
          href: "/reasons_portal/admin_1593/enquiries?followUp=none",
          icon: HelpCircle,
          color: "text-slate-600 bg-slate-100",
          statusColor: "text-slate-900",
        },
      ]
    : [];

  return (
    <div className="space-y-4">
      {/* Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {primaryCards.map((c) => {
          const Icon = c.icon;
          return (
            <a
              key={c.label}
              href={c.href}
              className="group relative bg-white border border-slate-200/90 rounded-xl p-5 shadow-xs hover:shadow-md hover:border-blue-400 transition-all duration-200 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{c.label}</span>
                <div className={`h-8 w-8 rounded-lg flex items-center justify-center border ${c.color} transition-transform group-hover:scale-105`}>
                  <Icon size={16} />
                </div>
              </div>

              <div className="mt-3 flex items-baseline justify-between">
                <div className="text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums">
                  {Number(c.value).toLocaleString()}
                </div>
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${c.pillColor}`}>
                  {c.pill}
                </span>
              </div>

              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-500 group-hover:text-blue-600 transition-colors">
                <span>View leads</span>
                <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </a>
          );
        })}
      </div>

      {/* Follow-up Breakdown Cards */}
      {hasFollowupStats && followupCards.length > 0 && (
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 px-1">
            Follow-up Workload
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            {followupCards.map((c) => {
              const Icon = c.icon;
              return (
                <a
                  key={c.label}
                  href={c.href}
                  className="group bg-white border border-slate-200/80 rounded-xl px-4 py-3.5 shadow-xs hover:border-slate-300 hover:shadow-sm transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500 truncate">{c.label}</span>
                    <div className={`h-6 w-6 rounded-md flex items-center justify-center ${c.color}`}>
                      <Icon size={13} />
                    </div>
                  </div>
                  <div className="mt-1 flex items-baseline justify-between">
                    <div className={`text-2xl font-bold tabular-nums ${c.statusColor}`}>
                      {Number(c.value).toLocaleString()}
                    </div>
                    {c.badge && (
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${c.badgeColor}`}>
                        {c.badge}
                      </span>
                    )}
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
