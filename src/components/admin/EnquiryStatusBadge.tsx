import { priorityLabel, statusLabel } from "@/lib/admin/format";

export function StatusBadge({ status }: { status: string }) {
  const s = (status || "").toUpperCase();

  // Premium badge styling with subtle dot indicator
  switch (s) {
    case "NEW":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/80 shadow-xs">
          <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse" />
          {statusLabel(status)}
        </span>
      );
    case "CONTACTED":
    case "COUNSELLING":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200/80 shadow-xs">
          <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
          {statusLabel(status)}
        </span>
      );
    case "DOCS_PENDING":
    case "DOCS_SUBMITTED":
    case "APPLIED":
    case "OFFER_RECEIVED":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200/80 shadow-xs">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          {statusLabel(status)}
        </span>
      );
    case "VISA_LODGED":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/80 shadow-xs">
          <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
          {statusLabel(status)}
        </span>
      );
    case "VISA_GRANTED":
    case "ENROLLED":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80 shadow-xs">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          {statusLabel(status)}
        </span>
      );
    case "LOST":
    case "VISA_REJECTED":
    case "INVALID":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200/80 shadow-xs">
          <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
          {statusLabel(status)}
        </span>
      );
    case "NOT_INTERESTED":
    case "DUPLICATE":
    default:
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200 shadow-xs">
          <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
          {statusLabel(status)}
        </span>
      );
  }
}

export function PriorityBadge({ priority }: { priority: string }) {
  const p = (priority || "").toUpperCase();

  switch (p) {
    case "URGENT":
      return (
        <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-bold uppercase tracking-wider bg-rose-600 text-white shadow-xs">
          Urgent
        </span>
      );
    case "HIGH":
      return (
        <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300 shadow-xs">
          High
        </span>
      );
    case "LOW":
      return (
        <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium bg-slate-100 text-slate-500 border border-slate-200">
          Low
        </span>
      );
    case "NORMAL":
    default:
      return (
        <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium bg-slate-50 text-slate-700 border border-slate-200">
          Normal
        </span>
      );
  }
}
