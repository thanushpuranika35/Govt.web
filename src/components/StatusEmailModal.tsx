import { AlertCircle, Loader2, Mail, Send, Users, X } from "lucide-react";
import { useEffect, useState } from "react";
import { sendStatusUpdateEmail } from "../services/grievanceStore";
import type { Grievance, GrievanceStatus } from "../types/grievance";
import type { IncidentCluster } from "../utils/clustering";

interface StatusEmailModalProps {
  cluster: IncidentCluster | null;
  officialEmail?: string;
  onClose: () => void;
  onEmailSent: (message: string, updatedGrievances: Grievance[]) => void;
}

function getDefaultProcessNote(status: GrievanceStatus): string {
  if (status === "In Progress") {
    return "Your grievance has been assigned to the department field team and work is currently underway.";
  }
  if (status === "Resolved") {
    return "Field action has been completed and your grievance has been marked as Resolved.";
  }
  if (status === "Cancelled") {
    return "This grievance has been closed/cancelled by the department review desk.";
  }
  if (status === "Escalated") {
    return "This grievance has been escalated for priority departmental attention.";
  }
  return "Your grievance is currently Open and pending departmental review.";
}

export function StatusEmailModal({
  cluster,
  officialEmail,
  onClose,
  onEmailSent,
}: StatusEmailModalProps) {
  const [coPreference, setCoPreference] = useState<{
    id: string;
    checked: boolean;
  } | null>(null);
  const [smtpError, setSmtpError] = useState<{
    id: string;
    message: string;
  } | null>(null);
  const [sending, setSending] = useState(false);

  const masterTicketId = cluster?.masterTicket.id;
  const includeCoComplainants =
    masterTicketId && coPreference?.id === masterTicketId
      ? coPreference.checked
      : true;
  const activeError =
    masterTicketId && smtpError?.id === masterTicketId
      ? smtpError.message
      : null;

  useEffect(() => {
    if (!cluster) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !sending) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cluster, sending, onClose]);

  if (!cluster) return null;

  const ticket = cluster.masterTicket;
  const related = cluster.relatedTickets;
  const department = ticket.complaint_title;
  const officialSender =
    officialEmail?.trim() || `${department.toLowerCase()}@anushpath.gov.in`;
  const subject = `[AnushPath - ${department} Dept] Grievance Status Update (${ticket.ticket_id}): ${ticket.status}`;

  const locationLabel = [
    ticket.locality,
    `${ticket.taluk} Taluk`,
    `${ticket.district} District (${ticket.area_type})`,
  ]
    .filter(Boolean)
    .join(", ");

  const workingRemark =
    ticket.admin_remark?.trim() || getDefaultProcessNote(ticket.status);

  const coEmails = Array.from(
    new Set(
      related
        .map((r) => r.citizen_email.trim())
        .filter((e) => e && e.toLowerCase() !== ticket.citizen_email.toLowerCase()),
    ),
  );

  const recipientEmails =
    includeCoComplainants && coEmails.length > 0
      ? [ticket.citizen_email, ...coEmails]
      : [ticket.citizen_email];

  const targetTicketIds =
    includeCoComplainants && related.length > 0
      ? cluster.allTickets.map((t) => t.id)
      : [ticket.id];

  const greetingName =
    includeCoComplainants && coEmails.length > 0
      ? `${ticket.citizen_name} & Co-Complainants`
      : ticket.citizen_name;

  const linkedTicketsLine =
    includeCoComplainants && related.length > 0
      ? `\nLinked Area Tickets: ${cluster.allTickets.map((t) => t.ticket_id).join(", ")}`
      : "";

  const bodyPreview = `Dear ${greetingName},

This is an official status notification from AnushPath — ${department} Department (${ticket.routed_department}).

Reference Ticket ID: ${ticket.ticket_id}${linkedTicketsLine}
Location: ${locationLabel}
Current Working Status: ${ticket.status}
Current Working Process / Remark: ${workingRemark}

You can track live updates and full complaint details anytime on the AnushPath Citizen Portal using your Ticket ID or registered phone number.

Regards,
${department} Department Control Desk
${officialSender}`;

  const handleSend = async () => {
    setSending(true);
    setSmtpError(null);
    try {
      const result = await sendStatusUpdateEmail({
        ticketIds: targetTicketIds,
        primaryTicketId: ticket.ticket_id,
        citizenName: ticket.citizen_name,
        citizenEmail: ticket.citizen_email,
        department,
        officialSender,
        recipientEmails,
        subject,
        bodyText: bodyPreview,
        status: ticket.status,
        remark: workingRemark,
        location: locationLabel,
        updatedAt: ticket.updated_at,
      });

      if (!result.success) {
        setSmtpError({
          id: ticket.id,
          message:
            result.error ||
            "Failed to send email via Gmail SMTP. Check Edge Function logs and secrets.",
        });
        return;
      }

      const toastMsg =
        coEmails.length > 0 && includeCoComplainants
          ? `✅ Official status email sent directly to ${ticket.citizen_email} (+${coEmails.length} co-complainant${coEmails.length === 1 ? "" : "s"})`
          : `✅ Official status email sent directly to ${ticket.citizen_email}`;

      onEmailSent(toastMsg, result.grievances);
      onClose();
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Email notification confirmation for ${ticket.ticket_id}`}
      onClick={() => {
        if (!sending) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <span className="rounded-xl bg-emerald-500/20 p-2 text-emerald-300">
              <Mail className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold sm:text-base">
                Send Status Update Email?
              </h2>
              <p className="text-[11px] text-slate-300">
                Status has been saved live. Confirm whether to notify the
                citizen by email.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={sending}
            onClick={onClose}
            aria-label="Close email confirmation modal"
            className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5 text-xs">
          <div className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                Recipient
              </div>
              <div className="mt-0.5 font-bold text-slate-900">
                {ticket.citizen_name}
              </div>
              <div className="break-all font-mono text-[11px] text-indigo-700">
                {ticket.citizen_email}
              </div>
            </div>

            <div>
              <div className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                Department
              </div>
              <div className="mt-0.5 font-bold text-slate-900">
                {department} Department
              </div>
              <div className="font-mono text-[11px] text-slate-600">
                {officialSender}
              </div>
            </div>

            <div className="sm:col-span-2">
              <div className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                Subject Line
              </div>
              <div className="mt-0.5 rounded-lg border border-slate-200 bg-white px-3 py-2 font-semibold text-slate-900">
                {subject}
              </div>
            </div>
          </div>

          {related.length > 0 && (
            <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-3.5">
              <label className="flex cursor-pointer items-start gap-2.5">
                <input
                  type="checkbox"
                  checked={includeCoComplainants}
                  onChange={(e) => {
                    if (masterTicketId) {
                      setCoPreference({
                        id: masterTicketId,
                        checked: e.target.checked,
                      });
                    }
                  }}
                  className="mt-0.5 h-4 w-4 rounded border-teal-400 text-teal-700 focus:ring-teal-500"
                />
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-teal-950">
                    <Users className="h-3.5 w-3.5 text-teal-700" />
                    Also notify {related.length} grouped same-area
                    co-complainant{related.length === 1 ? "" : "s"}
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-[11px] text-teal-900">
                    {related.map((sub) => (
                      <span
                        key={sub.id}
                        className="rounded-md border border-teal-200 bg-white px-2 py-0.5 font-mono"
                      >
                        {sub.ticket_id} · {sub.citizen_email}
                      </span>
                    ))}
                  </div>
                </div>
              </label>
            </div>
          )}

          <div>
            <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
              Live Email Body Preview
            </div>
            <pre className="whitespace-pre-wrap rounded-2xl border border-slate-200 bg-slate-50 p-4 font-sans text-xs leading-relaxed text-slate-800">
              {bodyPreview}
            </pre>
          </div>

          {activeError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-red-300 bg-red-50 p-3.5 text-xs font-medium text-red-900"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <div className="space-y-0.5">
                <div className="font-bold text-red-950">
                  SMTP Email Delivery Failed
                </div>
                <div className="break-words">{activeError}</div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-200 bg-white px-5 py-4">
          <button
            type="button"
            disabled={sending}
            onClick={onClose}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel Email
          </button>

          <button
            type="button"
            disabled={sending}
            onClick={() => void handleSend()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-60"
          >
            {sending ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Sending Email...
              </>
            ) : (
              <>
                <Send className="h-3.5 w-3.5" />
                Send Email
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
