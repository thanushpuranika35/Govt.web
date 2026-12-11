import { Download, Mail, Printer, ShieldCheck, X } from "lucide-react";
import { useEffect } from "react";
import type { Grievance } from "../types/grievance";
import {
  grievanceToA4Fields,
  triggerLetterDownload,
} from "../utils/letterExport";
import { A4ComplaintLetter } from "./A4ComplaintLetter";

export function FormalLetterModal({
  ticket,
  onClose,
  onPhotoClick,
  onSendStatusEmail,
}: {
  ticket: Grievance | null;
  onClose: () => void;
  onPhotoClick?: (photos: string[], ticketId: string, index: number) => void;
  onSendStatusEmail?: (ticket: Grievance) => void;
}) {
  useEffect(() => {
    if (!ticket) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [ticket, onClose]);

  if (!ticket) return null;

  const fields = grievanceToA4Fields(ticket);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Formal Email Letter for ${ticket.ticket_id}`}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-end bg-slate-950/65 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-3xl flex-col bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-6 py-4 text-white">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-sm font-bold text-teal-300">
              {ticket.ticket_id}
            </span>
            <span className="text-sm font-semibold">
              Formal Complaint Letter
            </span>
            {ticket.verification_basis && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-medium text-emerald-200">
                <ShieldCheck className="h-3 w-3" />
                {ticket.verification_basis}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close formal letter modal"
            className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Exact Email-Style Letter with Handwritten Sign-Off & Embedded Photos */}
        <div className="flex-1 overflow-y-auto bg-slate-100 p-4 sm:p-6">
          <A4ComplaintLetter
            id="modal-a4-formal-letter"
            fields={fields}
            photos={ticket.photos}
            onPhotoClick={
              onPhotoClick
                ? (idx) => onPhotoClick(ticket.photos, ticket.ticket_id, idx)
                : undefined
            }
          />
        </div>

        {/* Footer Quick Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-6 py-4">
          <div className="flex flex-wrap items-center gap-2">
            {onSendStatusEmail && (
              <button
                type="button"
                onClick={() => onSendStatusEmail(ticket)}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                <Mail className="h-4 w-4" />
                Send Status Reply Email
              </button>
            )}

            <button
              type="button"
              onClick={() => triggerLetterDownload(fields, ticket.photos, "html")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" />
              Download (.html)
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
