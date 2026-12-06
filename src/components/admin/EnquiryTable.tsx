import { Enquiry } from "@/lib/admin/api";
import { formatDate, isOverdue } from "@/lib/admin/format";
import { PriorityBadge, StatusBadge } from "./EnquiryStatusBadge";
import { User, Phone, Calendar, ArrowRight, AlertCircle } from "lucide-react";

export default function EnquiryTable({ rows, emptyText }: { rows: Enquiry[]; emptyText: string }) {
  if (rows.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-xs">
        <div className="h-12 w-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center mb-3">
          <User size={22} />
        </div>
        <div className="text-sm font-semibold text-slate-800">No Enquiries Found</div>
        <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">{emptyText}</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[960px] text-left text-sm">
          <thead className="bg-slate-50/90 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            <tr>
              <th scope="col" className="px-4 py-3 whitespace-nowrap">Lead ID</th>
              <th scope="col" className="px-4 py-3 whitespace-nowrap">Student Details</th>
              <th scope="col" className="px-4 py-3 whitespace-nowrap">Country</th>
              <th scope="col" className="px-4 py-3 whitespace-nowrap">Target Intake</th>
              <th scope="col" className="px-4 py-3 whitespace-nowrap">Study Level</th>
              <th scope="col" className="px-4 py-3 whitespace-nowrap">Status</th>
              <th scope="col" className="px-4 py-3 whitespace-nowrap">Priority</th>
              <th scope="col" className="px-4 py-3 whitespace-nowrap">Counsellor</th>
              <th scope="col" className="px-4 py-3 whitespace-nowrap text-right">Date Received</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r) => {
              const overdue = isOverdue(r.nextFollowUpAt);
              return (
                <tr key={r.id} className="hover:bg-slate-50/70 transition-colors group">
                  {/* Lead Number */}
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <a
                      href={`/reasons_portal/admin_1593/enquiries/${r.id}`}
                      className="inline-flex items-center gap-1 font-mono text-xs font-bold text-blue-600 bg-blue-50/70 hover:bg-blue-100/80 px-2 py-1 rounded-md border border-blue-200 transition-colors"
                    >
                      {r.leadNumber}
                      <ArrowRight size={11} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </a>
                  </td>

                  {/* Student */}
                  <td className="px-4 py-3.5">
                    <div className="flex flex-col">
                      <a
                        href={`/reasons_portal/admin_1593/enquiries/${r.id}`}
                        className="font-semibold text-slate-900 hover:text-blue-600 transition-colors whitespace-nowrap"
                      >
                        {r.fullName}
                      </a>
                      <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                        <Phone size={11} className="text-slate-400" />
                        <span>{r.phone}</span>
                      </div>
                    </div>
                  </td>

                  {/* Destination */}
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="font-medium text-slate-800">{r.country}</span>
                  </td>

                  {/* Intake */}
                  <td className="px-4 py-3.5 whitespace-nowrap text-xs text-slate-600">
                    {r.intake || "—"}
                  </td>

                  {/* Study Level */}
                  <td className="px-4 py-3.5 whitespace-nowrap text-xs text-slate-600">
                    {r.studyLevel || "—"}
                  </td>

                  {/* Status Badge */}
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <StatusBadge status={r.status} />
                  </td>

                  {/* Priority Badge */}
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <PriorityBadge priority={r.priority} />
                  </td>

                  {/* Assigned To */}
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <div className="flex flex-col">
                      {r.assignedToName ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                          <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                          {r.assignedToName}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Unassigned</span>
                      )}
                      {overdue && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 mt-0.5">
                          <AlertCircle size={10} />
                          Follow-up overdue
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Created Date */}
                  <td className="px-4 py-3.5 whitespace-nowrap text-right text-xs text-slate-500 tabular-nums">
                    {formatDate(r.createdAt)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
