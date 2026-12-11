import {
  AlertOctagon,
  Ban,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  FileText,
  FolderOpen,
  Layers,
  Loader2,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  Wrench,
} from "lucide-react";
import { useState } from "react";
import { useApp } from "../context/useApp";
import { isTicketSlaBreached } from "../services/grievanceStore";
import type { Grievance, GrievanceStatus } from "../types/grievance";
import type { IncidentCluster } from "../utils/clustering";
import { isPdfDataUrl } from "../utils/imageUpload";
import { grievanceToA4Fields } from "../utils/letterExport";
import { A4ComplaintLetter } from "./A4ComplaintLetter";
import {
  AreaTypeBadge,
  AuthorityBadge,
  CategoryBadge,
  SlaTimerPill,
  StatusBadge,
  UrgencyBadge,
} from "./Badges";
import { TicketDetailsGrid } from "./TicketDetailsGrid";

const PROGRESS_BUTTONS: {
  status: GrievanceStatus;
  title: string;
  subtitle: string;
  icon: typeof FolderOpen;
  activeClass: string;
  inactiveClass: string;
}[] = [
  {
    status: "Open",
    title: "Open",
    subtitle: "Pending Review",
    icon: FolderOpen,
    activeClass:
      "border-amber-500 bg-amber-50 text-amber-950 ring-2 ring-amber-400/40",
    inactiveClass:
      "border-slate-200 bg-white text-slate-700 hover:border-amber-300 hover:bg-amber-50/50",
  },
  {
    status: "In Progress",
    title: "In Progress",
    subtitle: "Work Underway",
    icon: Clock,
    activeClass:
      "border-blue-600 bg-blue-50 text-blue-950 ring-2 ring-blue-500/35",
    inactiveClass:
      "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50/50",
  },
  {
    status: "Resolved",
    title: "Resolved",
    subtitle: "Work Completed",
    icon: CheckCircle2,
    activeClass:
      "border-emerald-600 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-500/35",
    inactiveClass:
      "border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/50",
  },
  {
    status: "Cancelled",
    title: "Cancelled",
    subtitle: "Rejected / Closed",
    icon: Ban,
    activeClass:
      "border-rose-600 bg-rose-50 text-rose-950 ring-2 ring-rose-500/35",
    inactiveClass:
      "border-slate-200 bg-white text-slate-700 hover:border-rose-300 hover:bg-rose-50/50",
  },
];

const STATUS_OPTIONS: { value: GrievanceStatus; label: string }[] = [
  { value: "Open", label: "Open (Pending Review)" },
  { value: "In Progress", label: "In Progress (Work Started / Assigned)" },
  { value: "Resolved", label: "Resolved (Work Completed)" },
  { value: "Cancelled", label: "Cancelled (Rejected / Closed)" },
  { value: "Escalated", label: "Escalated" },
];

interface IncidentClusterCardProps {
  cluster: IncidentCluster;
  focusedTicketId: string | null;
  isInlineLetterOpen: boolean;
  isRelatedDrawerOpen: boolean;
  briefLoadingId: string | null;
  copiedId: string | null;
  onToggleInlineLetter: (ticketId: string, currentlyOpen: boolean) => void;
  onToggleRelatedDrawer: (clusterId: string, currentlyOpen: boolean) => void;
  onStatusChange: (
    cluster: IncidentCluster,
    nextStatus: GrievanceStatus,
    adminRemark?: string,
  ) => Promise<void>;
  onGenerateBrief: (grievance: Grievance) => Promise<void>;
  onCopyReply: (id: string, text: string) => Promise<void>;
  onOpenPhotos: (photos: string[], ticketId: string, index: number) => void;
  onOpenLetterModal: (ticket: Grievance) => void;
  onOpenEmailModal?: (cluster: IncidentCluster) => void;
}

export function IncidentClusterCard({
  cluster,
  focusedTicketId,
  isInlineLetterOpen,
  isRelatedDrawerOpen,
  briefLoadingId,
  copiedId,
  onToggleInlineLetter,
  onToggleRelatedDrawer,
  onStatusChange,
  onGenerateBrief,
  onCopyReply,
  onOpenPhotos,
  onOpenLetterModal,
  onOpenEmailModal,
}: IncidentClusterCardProps) {
  const { t } = useApp();
  const ticket = cluster.masterTicket;
  const related = cluster.relatedTickets;
  const [remarkDraft, setRemarkDraft] = useState<string | null>(null);
  const [remarkSaved, setRemarkSaved] = useState(false);
  const effectiveRemark = remarkDraft ?? ticket.admin_remark ?? "";

  const breached = isTicketSlaBreached(ticket);
  const isEscalated = ticket.status === "Escalated" || breached;
  const clusterMatchesFocus = Boolean(
    focusedTicketId &&
      cluster.allTickets.some(
        (item) =>
          item.ticket_id.toUpperCase() === focusedTicketId.toUpperCase(),
      ),
  );

  const applyProgressUpdate = async (nextStatus: GrievanceStatus) => {
    await onStatusChange(cluster, nextStatus, effectiveRemark);
    setRemarkDraft(null);
    setRemarkSaved(true);
    window.setTimeout(() => setRemarkSaved(false), 1800);
  };

  return (
    <article
      className={`rounded-2xl border bg-white p-5 shadow-xs transition ${
        clusterMatchesFocus
          ? "border-teal-500 ring-2 ring-teal-200"
          : isEscalated
            ? "border-red-300 ring-1 ring-red-200"
            : "border-slate-200"
      }`}
    >
      {/* Header Badges + Grouped Incident Badge + SLA + Master Status Dropdown */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-bold text-slate-900">
              {ticket.ticket_id}
            </span>
            <UrgencyBadge urgency={cluster.highestUrgency} />
            <StatusBadge status={ticket.status} />
            <CategoryBadge category={ticket.complaint_title} />
            <AuthorityBadge authority={ticket.routed_department} />
            <AreaTypeBadge areaType={ticket.area_type} />

            {related.length > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-300 bg-indigo-50 px-3 py-0.5 text-xs font-bold text-indigo-900">
                <Layers className="h-3.5 w-3.5 text-indigo-600" />
                Grouped Incident • {1 + related.length} Citizens Affected
              </span>
            )}
          </div>

          {isEscalated && (
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-2.5 py-1 text-xs font-semibold text-white">
              <AlertOctagon className="h-3.5 w-3.5" />
              {t.slaBreachedLabel}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <SlaTimerPill deadline={ticket.sla_deadline} status={ticket.status} />

          <select
            value={ticket.status}
            onChange={(e) =>
              void applyProgressUpdate(e.target.value as GrievanceStatus)
            }
            aria-label={`Status workflow for ${ticket.ticket_id}`}
            className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-slate-900 focus:outline-none"
          >
            {STATUS_OPTIONS.map((statusOpt) => (
              <option key={statusOpt.value} value={statusOpt.value}>
                {statusOpt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Primary / Master Ticket Body */}
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-900">
              <span className="mr-1.5 text-xs font-bold uppercase tracking-wide text-emerald-700">
                AI Summary:
              </span>
              {ticket.english_summary}
            </p>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-800">
              <span className="font-semibold text-slate-900">
                Full Written Description ({ticket.original_language.toUpperCase()}):
              </span>{" "}
              {ticket.description}
            </div>
            <p className="text-xs text-slate-600">
              <span className="font-semibold text-slate-800">
                AI Urgency Note:
              </span>{" "}
              {ticket.urgency_reason}
            </p>
          </div>

          {/* Clean 4-Cell Citizen & Location Details Grid */}
          <TicketDetailsGrid ticket={ticket} />

          {/* Verified Citizen Government ID Proof */}
          {(ticket.govt_id_type || ticket.govt_id_proof) && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-900">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                  <span>
                    Verified ID Proof:{" "}
                    {ticket.govt_id_type &&
                    ticket.govt_id_type !== "Government ID Proof"
                      ? ticket.govt_id_type
                      : "Attached"}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                    {ticket.id_verified !== false
                      ? "✅ Government ID Proof Attached & Verified"
                      : "Attached"}
                  </span>
                </div>
              </div>
              {ticket.govt_id_proof && (
                <div className="mt-2">
                  {isPdfDataUrl(ticket.govt_id_proof) ? (
                    <a
                      href={ticket.govt_id_proof}
                      download={
                        ticket.govt_id_filename ||
                        `${ticket.ticket_id}-govt-id.pdf`
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-50"
                    >
                      <FileText className="h-3.5 w-3.5 text-emerald-700" />
                      Download ID PDF (
                      {ticket.govt_id_filename || "Govt-ID-Proof.pdf"})
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenPhotos(
                          [ticket.govt_id_proof!],
                          `${ticket.ticket_id} · ${ticket.govt_id_type || "Government ID"}`,
                          0,
                        )
                      }
                      aria-label={`Inspect Government ID Proof for ${ticket.ticket_id}`}
                      className="group relative h-20 w-32 overflow-hidden rounded-xl border border-emerald-300 bg-white shadow-xs transition hover:ring-2 hover:ring-emerald-500"
                    >
                      <img
                        src={ticket.govt_id_proof}
                        alt={`${ticket.ticket_id} Government ID Proof`}
                        className="h-20 w-32 object-cover transition group-hover:scale-105"
                      />
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Uploaded Citizen Photo Evidence */}
          {ticket.photos && ticket.photos.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <Camera className="h-3.5 w-3.5 text-teal-700" />
                <span>Citizen Photo Evidence ({ticket.photos.length})</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-2.5">
                {ticket.photos.map((photoUrl, idx) => (
                  <button
                    key={`${ticket.id}-evidence-${idx}`}
                    type="button"
                    onClick={() =>
                      onOpenPhotos(ticket.photos, ticket.ticket_id, idx)
                    }
                    aria-label={`Open photo ${idx + 1} for ${ticket.ticket_id}`}
                    className="group relative h-20 w-20 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition hover:ring-2 hover:ring-indigo-500"
                  >
                    <img
                      src={photoUrl}
                      alt={`${ticket.ticket_id} photo evidence ${idx + 1}`}
                      className="h-20 w-20 rounded-xl object-cover transition group-hover:scale-105"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Inline Clean Standard Formal Letter Preview + Toggle */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/40">
            <button
              type="button"
              onClick={() =>
                onToggleInlineLetter(ticket.ticket_id, isInlineLetterOpen)
              }
              className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs font-semibold text-emerald-900 hover:bg-emerald-50"
            >
              <span className="inline-flex items-center gap-2">
                <FileText className="h-3.5 w-3.5 text-emerald-700" />
                <span>Formal Complaint Letter</span>
              </span>
              {isInlineLetterOpen ? (
                <ChevronUp className="h-4 w-4 shrink-0" />
              ) : (
                <ChevronDown className="h-4 w-4 shrink-0" />
              )}
            </button>

            {isInlineLetterOpen && (
              <div className="border-t border-emerald-200/70 bg-slate-100/70 p-3 sm:p-4">
                <A4ComplaintLetter
                  id={`card-letter-${ticket.ticket_id}`}
                  fields={grievanceToA4Fields(ticket)}
                  photos={ticket.photos}
                  onPhotoClick={(idx) =>
                    onOpenPhotos(ticket.photos, ticket.ticket_id, idx)
                  }
                />
              </div>
            )}
          </div>
        </div>

        {/* Citizen & SLA Metadata Box + Action Buttons */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
          <div className="space-y-2 text-slate-700">
            <div className="flex items-start gap-2">
              <User className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
              <div>
                <span className="font-semibold text-slate-900">
                  Citizen Name:
                </span>{" "}
                {ticket.citizen_name}
              </div>
            </div>

            <div className="border-t border-slate-200 pt-1.5 text-[11px] text-slate-600">
              <span className="font-semibold text-slate-800">SLA Due:</span>{" "}
              {new Date(ticket.sla_deadline).toLocaleString("en-IN", {
                dateStyle: "short",
                timeStyle: "short",
              })}
            </div>

            <div className="text-[11px] text-slate-500">
              <span className="font-semibold text-slate-700">Submitted:</span>{" "}
              {new Date(ticket.created_at).toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </div>

            <div className="text-[11px] text-slate-500">
              <span className="font-semibold text-slate-700">Updated:</span>{" "}
              {new Date(ticket.updated_at).toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </div>

            {ticket.last_emailed_at && (
              <div className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-800">
                <Mail className="h-3 w-3 shrink-0" />
                <span>
                  Email Sent via SMTP at{" "}
                  {new Date(ticket.last_emailed_at).toLocaleString("en-IN", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            {onOpenEmailModal && (
              <button
                type="button"
                onClick={() => onOpenEmailModal(cluster)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-900"
              >
                <Mail className="h-3.5 w-3.5 text-emerald-700" />
                Email Citizen
              </button>
            )}

            <button
              type="button"
              onClick={() => onOpenLetterModal(ticket)}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-600 bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
            >
              <FileText className="h-3.5 w-3.5" />
              View Formal Letter
            </button>

            <button
              type="button"
              disabled={briefLoadingId === ticket.id}
              onClick={() => void onGenerateBrief(ticket)}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {briefLoadingId === ticket.id ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  {t.generatingBriefBtn}
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  {t.generateBriefBtn}
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Update Work Progress Bar */}
      <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/90 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wide text-slate-800">
            Update Work Progress
          </span>
          {remarkSaved && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
              <Check className="h-3 w-3" />
              Progress Saved &amp; Synced
            </span>
          )}
        </div>

        <div
          role="group"
          aria-label={`Update work progress for ${ticket.ticket_id}`}
          className="mt-2.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4"
        >
          {PROGRESS_BUTTONS.map(
            ({ status, title, subtitle, icon: Icon, activeClass, inactiveClass }) => {
              const isActive = ticket.status === status;
              return (
                <button
                  key={status}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => void applyProgressUpdate(status)}
                  className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition ${
                    isActive ? activeClass : inactiveClass
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold leading-tight">
                      {title}
                    </div>
                    <div className="truncate text-[10px] opacity-80">
                      {subtitle}
                    </div>
                  </div>
                </button>
              );
            },
          )}
        </div>

        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <MessageSquareText className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              id={`remark-${ticket.id}`}
              type="text"
              value={effectiveRemark}
              onChange={(e) => {
                setRemarkDraft(e.target.value);
                setRemarkSaved(false);
              }}
              aria-label={`Department Update Note or Remark for ${ticket.ticket_id}`}
              placeholder="Optional note for citizen (e.g., Team dispatched / Material ordered)..."
              className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
          <button
            type="button"
            onClick={() => void applyProgressUpdate(ticket.status)}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-800"
          >
            <Check className="h-3.5 w-3.5" />
            Save Progress
          </button>
        </div>
      </div>

      {/* AI Action Brief & Localized Reply */}
      {ticket.ai_action_brief && (
        <div className="mt-4 grid gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4 md:grid-cols-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-indigo-900">
              <Wrench className="h-3.5 w-3.5" />
              {t.actionChecklistTitle}
            </div>
            <ol className="mt-2 space-y-1.5 text-xs text-slate-800">
              {ticket.ai_action_brief.checklist.map((step, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-[11px] font-bold text-white">
                    {idx + 1}
                  </span>
                  <span className="pt-0.5 leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-indigo-200 bg-white p-3.5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wide text-indigo-900">
                  {t.localizedReplyTitle}
                </span>
                <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-indigo-700">
                  {ticket.original_language} • {ticket.ai_action_brief.source}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-800">
                {ticket.ai_action_brief.localized_reply}
              </p>
            </div>

            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={() =>
                  void onCopyReply(
                    ticket.id,
                    ticket.ai_action_brief!.localized_reply,
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                {copiedId === ticket.id ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    {t.copiedLabel}
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    {t.copyReplyBtn}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Compact Expand Button & Expanded Drawer for Grouped Same-Area Complaints */}
      {related.length > 0 && (
        <div className="mt-4 border-t border-slate-200 pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() =>
                onToggleRelatedDrawer(cluster.clusterId, isRelatedDrawerOpen)
              }
              className="inline-flex items-center gap-2 rounded-xl border border-teal-300 bg-teal-50 px-3.5 py-2 text-xs font-bold text-teal-900 transition hover:bg-teal-100"
            >
              <Layers className="h-3.5 w-3.5 text-teal-700" />
              {isRelatedDrawerOpen
                ? "Hide Additional Complaints ▴"
                : `View More Complaints in Same Area (+${related.length}) ▾`}
            </button>

            <span className="text-[11px] font-medium text-slate-500">
              Status updates on this Master Card sync across all{" "}
              {1 + related.length} linked tickets.
            </span>
          </div>

          {isRelatedDrawerOpen && (
            <div className="mt-3 space-y-3 rounded-r-xl border-l-4 border-teal-500 bg-slate-50/80 py-3 pl-4 pr-3">
              {related.map((subTicket, idx) => {
                const subLocation = [
                  subTicket.locality,
                  `${subTicket.taluk} Taluk`,
                  `${subTicket.district} District`,
                ]
                  .filter(Boolean)
                  .join(", ");

                return (
                  <div
                    key={subTicket.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-teal-700 px-2 py-0.5 text-[11px] font-bold text-white">
                          Citizen #{idx + 2}
                        </span>
                        <span className="text-sm font-bold text-slate-900">
                          {subTicket.citizen_name}
                        </span>
                        <span className="font-mono text-xs font-semibold text-slate-700">
                          {subTicket.ticket_id}
                        </span>
                        <StatusBadge status={subTicket.status} />
                      </div>

                      <div className="flex items-center gap-2 text-[11px] text-slate-500">
                        <Clock className="h-3.5 w-3.5" />
                        <span>
                          {new Date(subTicket.created_at).toLocaleString(
                            "en-IN",
                            {
                              dateStyle: "medium",
                              timeStyle: "short",
                            },
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 grid gap-2 text-xs sm:grid-cols-3">
                      <div className="flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 shrink-0 text-teal-700" />
                        <a
                          href={`tel:${subTicket.phone_number.replace(/\s+/g, "")}`}
                          className="font-mono font-semibold text-teal-800 hover:underline"
                        >
                          {subTicket.phone_number}
                        </a>
                      </div>

                      <div className="flex min-w-0 items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
                        <span className="select-all break-all font-medium text-indigo-700">
                          {subTicket.citizen_email}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 text-slate-700">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                        <span>
                          {subLocation} ({subTicket.area_type})
                        </span>
                      </div>
                    </div>

                    <p className="mt-2.5 rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs leading-relaxed text-slate-800">
                      {subTicket.description}
                    </p>

                    {(subTicket.govt_id_type || subTicket.govt_id_proof) && (
                      <div className="mt-2.5 flex flex-wrap items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50/60 px-3 py-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-900">
                          <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                          {subTicket.id_verified !== false
                            ? `✅ Verified: ${subTicket.govt_id_type || "Government ID Proof"}`
                            : `ID Proof: ${subTicket.govt_id_type || "Government ID Proof"}`}
                        </span>
                        {subTicket.govt_id_proof &&
                          (isPdfDataUrl(subTicket.govt_id_proof) ? (
                            <a
                              href={subTicket.govt_id_proof}
                              download={
                                subTicket.govt_id_filename ||
                                `${subTicket.ticket_id}-govt-id.pdf`
                              }
                              className="font-semibold text-emerald-800 underline hover:text-emerald-950"
                            >
                              Download ID PDF
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                onOpenPhotos(
                                  [subTicket.govt_id_proof!],
                                  `${subTicket.ticket_id} · ${subTicket.govt_id_type || "Government ID"}`,
                                  0,
                                )
                              }
                              className="inline-flex items-center gap-1.5 rounded-md border border-emerald-300 bg-white px-2 py-1 text-[11px] font-semibold text-emerald-900 hover:bg-emerald-50"
                            >
                              Inspect ID Proof
                            </button>
                          ))}
                      </div>
                    )}

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      {subTicket.photos && subTicket.photos.length > 0 ? (
                        <div className="flex flex-wrap items-center gap-2">
                          {subTicket.photos.map((photoUrl, pIdx) => (
                            <button
                              key={`${subTicket.id}-photo-${pIdx}`}
                              type="button"
                              onClick={() =>
                                onOpenPhotos(
                                  subTicket.photos,
                                  subTicket.ticket_id,
                                  pIdx,
                                )
                              }
                              aria-label={`Open photo ${pIdx + 1} for ${subTicket.ticket_id}`}
                              className="h-16 w-16 overflow-hidden rounded-lg border border-slate-200 hover:ring-2 hover:ring-indigo-500"
                            >
                              <img
                                src={photoUrl}
                                alt={`${subTicket.ticket_id} evidence ${pIdx + 1}`}
                                className="h-16 w-16 object-cover"
                              />
                            </button>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400">
                          No photos attached
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => onOpenLetterModal(subTicket)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-600 bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        View Formal Letter
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </article>
  );
}
