import { Search, X, Filter, RotateCcw } from "lucide-react";
import { Meta } from "@/lib/admin/api";
import { statusLabel } from "@/lib/admin/format";

export interface Filters {
  q: string;
  status: string;
  stage: string;
  country: string;
  intake: string;
  priority: string;
  assigned: string;
  dateFrom: string;
  dateTo: string;
  followUp: string;
}

export const EMPTY_FILTERS: Filters = {
  q: "",
  status: "",
  stage: "",
  country: "",
  intake: "",
  priority: "",
  assigned: "",
  dateFrom: "",
  dateTo: "",
  followUp: "",
};

const field =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors";
const label = "block text-[11px] font-semibold text-slate-600 mb-1";

function Select({
  id,
  text,
  value,
  onChange,
  children,
}: {
  id: string;
  text: string;
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className={label}>
        {text}
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={field}>
        {children}
      </select>
    </div>
  );
}

export default function EnquiryFilters({
  filters,
  meta,
  onChange,
}: {
  filters: Filters;
  meta: Meta | null;
  onChange: (next: Filters) => void;
}) {
  const set = (k: keyof Filters) => (v: string) => onChange({ ...filters, [k]: v });
  const active = Object.values(filters).some(Boolean);

  return (
    <div className="bg-white border border-slate-200/90 rounded-xl p-4 md:p-5 shadow-xs space-y-4">
      {/* Search Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1">
          <label htmlFor="f-q" className="sr-only">
            Search
          </label>
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            id="f-q"
            value={filters.q}
            onChange={(e) => set("q")(e.target.value)}
            placeholder="Search leads by student name, phone number, email or lead reference ID…"
            className={`${field} pl-10 text-sm`}
            autoComplete="off"
          />
          {filters.q && (
            <button
              onClick={() => set("q")("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {active && (
          <button
            onClick={() => onChange(EMPTY_FILTERS)}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <RotateCcw size={13} />
            <span>Reset Filters</span>
          </button>
        )}
      </div>

      {/* Select Filter Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 pt-1 border-t border-slate-100">
        <Select id="f-status" text="Status" value={filters.status} onChange={set("status")}>
          <option value="">All Statuses</option>
          {meta?.statuses.map((s) => (
            <option key={s} value={s}>
              {statusLabel(s)}
            </option>
          ))}
        </Select>

        <Select id="f-country" text="Destination" value={filters.country} onChange={set("country")}>
          <option value="">All Destinations</option>
          {meta?.countries.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>

        <Select id="f-priority" text="Priority" value={filters.priority} onChange={set("priority")}>
          <option value="">All Priorities</option>
          <option value="URGENT">Urgent</option>
          <option value="HIGH">High</option>
          <option value="NORMAL">Normal</option>
          <option value="LOW">Low</option>
        </Select>

        <Select id="f-assigned" text="Assigned Counsellor" value={filters.assigned} onChange={set("assigned")}>
          <option value="">All Staff</option>
          <option value="unassigned">Unassigned</option>
          {meta?.counselors.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>

        <Select id="f-followUp" text="Follow-up Stage" value={filters.followUp} onChange={set("followUp")}>
          <option value="">All Leads</option>
          <option value="due">Due / Overdue</option>
          <option value="today">Today</option>
          <option value="overdue">Overdue only</option>
          <option value="upcoming">Next 7 days</option>
          <option value="none">No follow-up set</option>
        </Select>
      </div>
    </div>
  );
}
