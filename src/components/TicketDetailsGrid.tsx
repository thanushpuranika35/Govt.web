import { Check, Mail, MapPin, Phone, ThumbsUp, Users } from "lucide-react";
import type { Grievance } from "../types/grievance";

interface TicketDetailsGridProps {
  ticket: Grievance;
  supported?: boolean;
  supporting?: boolean;
  onSupport?: (ticket: Grievance) => void;
}

export function TicketDetailsGrid({
  ticket,
  supported = false,
  supporting = false,
  onSupport,
}: TicketDetailsGridProps) {
  const locationText = [
    ticket.locality,
    `${ticket.taluk} Taluk`,
    `${ticket.district} District`,
  ]
    .filter(Boolean)
    .join(", ");

  const count = ticket.affected_citizens_count;
  const countLabel = `${count} ${count === 1 ? "Citizen" : "Citizens"}`;

  return (
    <div className="mt-3 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
      {/* 1. Location Box */}
      <div className="rounded-lg border border-slate-200/80 bg-white p-2.5">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          <MapPin className="h-3.5 w-3.5 text-teal-700" />
          <span>Location</span>
        </div>
        <div className="mt-1 text-xs font-semibold leading-snug text-slate-900">
          {locationText} ({ticket.area_type})
        </div>
      </div>

      {/* 2. Phone Box */}
      <div className="rounded-lg border border-slate-200/80 bg-white p-2.5">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          <Phone className="h-3.5 w-3.5 text-teal-700" />
          <span>Phone</span>
        </div>
        <a
          href={`tel:${ticket.phone_number.replace(/\s+/g, "")}`}
          className="mt-1 inline-block font-mono text-xs font-semibold text-teal-800 hover:underline"
        >
          {ticket.phone_number}
        </a>
      </div>

      {/* 3. Email Box */}
      <div className="rounded-lg border border-slate-200/80 bg-white p-2.5">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          <Mail className="h-3.5 w-3.5 text-indigo-600" />
          <span>Email</span>
        </div>
        <span className="mt-1 block select-all break-all text-xs font-medium text-indigo-700">
          {ticket.citizen_email}
        </span>
      </div>

      {/* 4. Affected Citizens Highlight Box */}
      <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50/80 p-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-800">
            <Users className="h-3.5 w-3.5 text-emerald-700" />
            <span>Affected Citizens</span>
          </div>
          <div className="mt-1 text-xs font-bold text-emerald-950">
            {countLabel}
          </div>
        </div>

        {onSupport ? (
          <button
            type="button"
            disabled={supported || supporting}
            onClick={() => onSupport(ticket)}
            className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
              supported
                ? "cursor-default border border-emerald-300 bg-emerald-100 text-emerald-800"
                : "bg-emerald-700 text-white shadow-xs hover:bg-emerald-800 disabled:opacity-60"
            }`}
          >
            {supported ? (
              <>
                <Check className="h-3 w-3" />
                Supported ✓
              </>
            ) : (
              <>
                <ThumbsUp className="h-3 w-3" />
                +1 Me Too
              </>
            )}
          </button>
        ) : (
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
              count >= 5
                ? "bg-red-100 text-red-800 border border-red-200"
                : "bg-emerald-100 text-emerald-800 border border-emerald-200"
            }`}
          >
            {count >= 5 ? "High Impact" : "Verified Count"}
          </span>
        )}
      </div>
    </div>
  );
}
