"use client";

import { Analytics, LabelCount, FunnelStage } from "@/lib/admin/api";
import { StatusBadge } from "./EnquiryStatusBadge";
import { BarChart3, TrendingUp, Filter, Globe2, Compass } from "lucide-react";

const card = "bg-white border border-slate-200/90 rounded-xl p-5 shadow-xs";
const head = "text-sm font-bold text-slate-900";

function BreakdownChart({
  title,
  rows,
  maxRows,
  empty,
  icon: Icon,
}: {
  title: string;
  rows: LabelCount[];
  maxRows?: number;
  empty?: string;
  icon?: any;
}) {
  const list = maxRows ? rows.slice(0, maxRows) : rows;
  const total = list.reduce((n, r) => n + r.value, 0);
  const top = list[0]?.value || 1;

  return (
    <section className={card}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {Icon && <Icon size={16} className="text-slate-400" />}
          <span className={head}>{title}</span>
        </div>
        {total > 0 && (
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
            {total.toLocaleString()} total
          </span>
        )}
      </div>

      {list.length === 0 ? (
        <div className="text-xs text-slate-400 py-8 text-center">{empty ?? "No data available."}</div>
      ) : (
        <ul className="space-y-3">
          {list.map((r) => {
            const pct = total > 0 ? (r.value / total) * 100 : 0;
            const width = Math.max((r.value / top) * 100, r.value > 0 ? 5 : 0);
            return (
              <li key={r.label} className="group">
                <div className="flex items-baseline justify-between text-xs mb-1">
                  <span className="font-medium text-slate-700 truncate pr-2 group-hover:text-slate-900 transition-colors">
                    {r.label}
                  </span>
                  <div className="flex items-center gap-1.5 tabular-nums">
                    <span className="font-bold text-slate-900">{r.value.toLocaleString()}</span>
                    <span className="text-[11px] text-slate-400">({pct.toFixed(0)}%)</span>
                  </div>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full transition-all duration-500 group-hover:bg-blue-500"
                    style={{ width: `${width}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function StatusBreakdown({ title, rows }: { title: string; rows: LabelCount[] }) {
  const total = rows.reduce((n, r) => n + r.value, 0);
  const top = rows[0]?.value || 1;

  return (
    <section className={card}>
      <div className="flex items-center justify-between mb-4">
        <span className={head}>{title}</span>
        {total > 0 && (
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
            {total.toLocaleString()} total
          </span>
        )}
      </div>

      {rows.length === 0 ? (
        <div className="text-xs text-slate-400 py-8 text-center">No status data recorded yet.</div>
      ) : (
        <ul className="space-y-3">
          {rows.map((r) => {
            const pct = total > 0 ? (r.value / total) * 100 : 0;
            const width = Math.max((r.value / top) * 100, r.value > 0 ? 5 : 0);
            return (
              <li key={r.label} className="group">
                <div className="flex items-center justify-between text-xs mb-1">
                  <StatusBadge status={r.label} />
                  <div className="flex items-center gap-1.5 tabular-nums">
                    <span className="font-bold text-slate-900">{r.value.toLocaleString()}</span>
                    <span className="text-[11px] text-slate-400">({pct.toFixed(0)}%)</span>
                  </div>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-slate-700 rounded-full transition-all duration-500 group-hover:bg-slate-900"
                    style={{ width: `${width}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function Funnel({ rows }: { rows: FunnelStage[] }) {
  const first = rows[0]?.value || 0;

  return (
    <section className={card}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-slate-400" />
          <span className={head}>Lead Conversion Funnel</span>
        </div>
        <span className="text-xs font-medium text-slate-500">Pipeline Progression</span>
      </div>

      {first === 0 ? (
        <div className="text-xs text-slate-400 py-8 text-center">
          No conversion data yet. As leads progress through counselling and visa stages, metrics will display here.
        </div>
      ) : (
        <ol className="space-y-3">
          {rows.map((r, i) => {
            const widthPct = first > 0 ? Math.max((r.value / first) * 100, r.value > 0 ? 8 : 0) : 0;
            const prev = rows[i - 1]?.value ?? 0;
            const drop = prev > 0 ? ((prev - r.value) / prev) * 100 : 0;

            const isSuccess = r.key === "enrolled" || r.key === "visa_granted";
            const barColor = isSuccess
              ? "bg-emerald-600"
              : i === 0
              ? "bg-blue-600"
              : "bg-slate-700";

            return (
              <li key={r.key} className="group">
                <div className="flex items-baseline justify-between text-xs mb-1">
                  <span className="font-medium text-slate-800">{r.label}</span>
                  <div className="flex items-center gap-2 tabular-nums">
                    <span className="font-bold text-slate-900">{r.value.toLocaleString()}</span>
                    {i > 0 && drop > 0 && (
                      <span className="text-rose-600 font-semibold text-[11px]">−{drop.toFixed(0)}%</span>
                    )}
                    {i === 0 && r.value > 0 && (
                      <span className="text-slate-400 text-[11px] font-medium">(100%)</span>
                    )}
                  </div>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

function MonthlyChart({ rows }: { rows: LabelCount[] }) {
  const ordered = [...rows].sort((a, b) => a.label.localeCompare(b.label));
  const maxVal = Math.max(...ordered.map((r) => r.value), 1);

  return (
    <section className={card}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <BarChart3 size={16} className="text-slate-400" />
          <span className={head}>Monthly Lead Inflow</span>
        </div>
        <span className="text-xs font-medium text-slate-500">Historical Trend</span>
      </div>

      {ordered.length === 0 ? (
        <div className="text-xs text-slate-400 py-8 text-center">No historical enquiry data recorded yet.</div>
      ) : (
        <div className="pt-2">
          <div className="flex items-end gap-2 h-36 border-b border-slate-100 pb-2">
            {ordered.map((r) => {
              const heightPct = Math.max((r.value / maxVal) * 100, r.value > 0 ? 10 : 3);
              return (
                <div
                  key={r.label}
                  className="flex-1 flex flex-col items-center justify-end h-full group cursor-pointer"
                  title={`${r.label}: ${r.value} enquiries`}
                >
                  <span className="text-[10px] font-bold text-slate-700 opacity-0 group-hover:opacity-100 transition-opacity mb-1 tabular-nums">
                    {r.value}
                  </span>
                  <div
                    className="w-full rounded-t-md bg-blue-600/80 group-hover:bg-blue-600 transition-all duration-200"
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex gap-2">
            {ordered.map((r) => (
              <div key={r.label} className="flex-1 text-center text-[10px] font-medium text-slate-500 truncate">
                {r.label.slice(2).replace("-", "/")}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default function AnalyticsSection({ analytics }: { analytics: Analytics }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <BreakdownChart title="Leads by Target Country" rows={analytics.byCountry} icon={Globe2} empty="No country enquiries recorded yet." />
        <BreakdownChart title="Leads by Source Channel" rows={analytics.bySource} icon={Compass} maxRows={8} empty="No source channel data yet." />
        <StatusBreakdown title="Leads by Workflow Status" rows={analytics.byStatus} />
        <BreakdownChart title="Leads by Target Intake" rows={analytics.byIntake} empty="No intake data recorded yet." />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Funnel rows={analytics.funnel} />
        <MonthlyChart rows={analytics.monthly} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <BreakdownChart
          title="Top Digital Campaigns (UTM Campaign)"
          rows={analytics.byCampaign.filter((r) => r.label !== "(none)")}
          maxRows={8}
          empty="No UTM campaigns tracked yet."
        />
        <BreakdownChart
          title="Direct vs Organic vs Paid Sources"
          rows={analytics.bySource.filter((r) => r.label !== "Direct / Organic")}
          maxRows={8}
          empty="No external tracked sources recorded yet."
        />
      </div>
    </div>
  );
}
