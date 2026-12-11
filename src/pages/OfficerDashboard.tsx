import { CheckCircle2, Filter, MapPin, Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FormalLetterModal } from "../components/FormalLetterModal";
import { IncidentClusterCard } from "../components/IncidentClusterCard";
import { PhotoModal } from "../components/PhotoModal";
import { StatusEmailModal } from "../components/StatusEmailModal";
import { useApp } from "../context/useApp";
import { KARNATAKA_DISTRICTS } from "../data/karnatakaLocations.js";
import { generateActionBriefWithAI } from "../services/geminiTriage";
import {
  isTicketSlaBreached,
  saveActionBrief,
  updateClusterStatus,
} from "../services/grievanceStore";
import {
  COMPLAINT_TITLES,
  type AreaType,
  type ComplaintTitle,
  type Grievance,
  type GrievanceStatus,
  type Urgency,
} from "../types/grievance";
import {
  buildIncidentClusters,
  type IncidentCluster,
} from "../utils/clustering";

export function OfficerDashboard({
  mode = "officer",
}: {
  mode?: "officer" | "admin";
}) {
  const { t, grievances, setGrievances, refreshGrievances, nowMs } = useApp();
  const [searchParams] = useSearchParams();
  const focusedTicketId = searchParams.get("ticket");

  const [districtFilter, setDistrictFilter] = useState<string>("ALL");
  const [areaFilter, setAreaFilter] = useState<AreaType | "ALL">("ALL");
  const [categoryFilter, setCategoryFilter] = useState<ComplaintTitle | "ALL">(
    "ALL",
  );
  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const [urgencyFilter, setUrgencyFilter] = useState<Urgency | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [briefLoadingId, setBriefLoadingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>(
    () => (focusedTicketId ? { [focusedTicketId]: true } : {}),
  );
  const [expandedClusters, setExpandedClusters] = useState<
    Record<string, boolean>
  >({});
  const [letterModalTicket, setLetterModalTicket] = useState<Grievance | null>(
    null,
  );
  const [emailModalCluster, setEmailModalCluster] =
    useState<IncidentCluster | null>(null);
  const [emailToast, setEmailToast] = useState<string | null>(null);
  const [modalPhotos, setModalPhotos] = useState<{
    photos: string[];
    ticketId: string;
    index: number;
  } | null>(null);

  useEffect(() => {
    const hasNewlyBreached = grievances.some(
      (g) => g.status === "Open" && isTicketSlaBreached(g),
    );
    if (hasNewlyBreached) {
      void refreshGrievances();
    }
  }, [nowMs, grievances, refreshGrievances]);

  const filteredClusters = useMemo(() => {
    const allClusters = buildIncidentClusters(grievances);
    const q = searchQuery.trim().toLowerCase();

    return allClusters.filter((cluster) => {
      return cluster.allTickets.some((item) => {
        if (districtFilter !== "ALL" && item.district !== districtFilter)
          return false;
        if (areaFilter !== "ALL" && item.area_type !== areaFilter) return false;
        if (
          categoryFilter !== "ALL" &&
          item.complaint_title !== categoryFilter
        )
          return false;
        if (
          departmentFilter !== "ALL" &&
          item.routed_department !== departmentFilter
        )
          return false;
        if (urgencyFilter !== "ALL" && item.urgency !== urgencyFilter)
          return false;
        if (q) {
          const hay =
            `${item.ticket_id} ${item.citizen_email} ${item.phone_number} ${item.district} ${item.taluk} ${item.locality} ${item.complaint_title} ${item.routed_department} ${item.english_summary} ${item.citizen_name} ${item.description}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    });
  }, [
    grievances,
    districtFilter,
    areaFilter,
    categoryFilter,
    departmentFilter,
    urgencyFilter,
    searchQuery,
  ]);

  const handleClusterStatusChange = async (
    cluster: IncidentCluster,
    nextStatus: GrievanceStatus,
    adminRemark?: string,
  ) => {
    const ids = cluster.allTickets.map((item) => item.id);
    const updated = await updateClusterStatus(ids, nextStatus, adminRemark);
    setGrievances(updated);

    const updatedTickets = cluster.allTickets.map(
      (item) => updated.find((g) => g.id === item.id) ?? item,
    );
    setEmailModalCluster({
      ...cluster,
      masterTicket: updatedTickets[0],
      relatedTickets: updatedTickets.slice(1),
      allTickets: updatedTickets,
    });
  };

  const handleGenerateBrief = async (grievance: Grievance) => {
    setBriefLoadingId(grievance.id);
    try {
      const brief = await generateActionBriefWithAI(grievance);
      const updated = await saveActionBrief(grievance.id, brief);
      setGrievances(updated);
    } finally {
      setBriefLoadingId(null);
    }
  };

  const handleCopyReply = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const escalatedCount = grievances.filter(
    (g) => g.status === "Escalated",
  ).length;
  const activeHighCount = grievances.filter(
    (g) => g.urgency === "High" && g.status !== "Resolved",
  ).length;
  const departmentOptions = Array.from(
    new Set(grievances.map((item) => item.routed_department)),
  ).sort();

  return (
    <div className="space-y-6">
      {emailToast && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-900 shadow-sm"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
            {emailToast}
          </span>
          <button
            type="button"
            onClick={() => setEmailToast(null)}
            aria-label="Dismiss notification"
            className="rounded-lg p-1 text-emerald-700 hover:bg-emerald-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Header & Alert Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {mode === "admin" ? t.adminTitle : "Department Officer Workspace"}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {mode === "admin"
              ? t.adminSubtitle
              : "Review assigned grievances, grouped reports, urgency, and live service deadlines."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700">
            {filteredClusters.length} Incident{" "}
            {filteredClusters.length === 1 ? "Card" : "Cards"} (
            {grievances.length} Total Tickets)
          </div>
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700">
            <span className="mr-1.5 inline-block h-2 w-2 animate-ping rounded-full bg-red-600" />
            {escalatedCount} {t.statuses.Escalated}
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800">
            {activeHighCount} High-Urgency Active
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-7">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.filterSearchPlaceholder}
            className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div className="relative">
          <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <select
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            aria-label={t.filterDistrictAll}
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          >
            <option value="ALL">{t.filterDistrictAll}</option>
            {KARNATAKA_DISTRICTS.map((dist) => (
              <option key={dist} value={dist}>
                {dist}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value as AreaType | "ALL")}
            aria-label={t.filterAreaAll}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          >
            <option value="ALL">{t.filterAreaAll}</option>
            <option value="Urban">{t.areas.Urban}</option>
            <option value="Rural">{t.areas.Rural}</option>
          </select>
        </div>

        <div className="relative">
          <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as ComplaintTitle | "ALL")
            }
            aria-label={t.filterCategoryAll}
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          >
            <option value="ALL">{t.filterCategoryAll}</option>
            {COMPLAINT_TITLES.map((cat) => (
              <option key={cat} value={cat}>
                {t.categories[cat]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            aria-label="Filter by department"
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          >
            <option value="ALL">All departments</option>
            {departmentOptions.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={urgencyFilter}
            onChange={(e) => setUrgencyFilter(e.target.value as Urgency | "ALL")}
            aria-label={t.filterUrgencyAll}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          >
            <option value="ALL">{t.filterUrgencyAll}</option>
            {(["High", "Medium", "Low"] as Urgency[]).map((urg) => (
              <option key={urg} value={urg}>
                {t.urgencies[urg]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grouped Master Card Queue */}
      {filteredClusters.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          {t.noTicketsMatch}
        </div>
      ) : (
        <div className="space-y-5">
          {filteredClusters.map((cluster) => {
            const ticket = cluster.masterTicket;
            const focusIsRelated = Boolean(
              focusedTicketId &&
                cluster.relatedTickets.some(
                  (item) =>
                    item.ticket_id.toUpperCase() ===
                    focusedTicketId.toUpperCase(),
                ),
            );
            const isInlineLetterOpen = Boolean(
              expandedCards[ticket.ticket_id] ??
                focusedTicketId?.toUpperCase() ===
                  ticket.ticket_id.toUpperCase(),
            );
            const isRelatedDrawerOpen = Boolean(
              expandedClusters[cluster.clusterId] ?? focusIsRelated,
            );

            return (
              <IncidentClusterCard
                key={cluster.clusterId}
                cluster={cluster}
                focusedTicketId={focusedTicketId}
                isInlineLetterOpen={isInlineLetterOpen}
                isRelatedDrawerOpen={isRelatedDrawerOpen}
                briefLoadingId={briefLoadingId}
                copiedId={copiedId}
                onToggleInlineLetter={(ticketId, currentlyOpen) =>
                  setExpandedCards((prev) => ({
                    ...prev,
                    [ticketId]: !currentlyOpen,
                  }))
                }
                onToggleRelatedDrawer={(clusterId, currentlyOpen) =>
                  setExpandedClusters((prev) => ({
                    ...prev,
                    [clusterId]: !currentlyOpen,
                  }))
                }
                onStatusChange={handleClusterStatusChange}
                onGenerateBrief={handleGenerateBrief}
                onCopyReply={handleCopyReply}
                onOpenPhotos={(photos, ticketId, index) =>
                  setModalPhotos({ photos, ticketId, index })
                }
                onOpenLetterModal={setLetterModalTicket}
                onOpenEmailModal={setEmailModalCluster}
              />
            );
          })}
        </div>
      )}

      {/* Full-Size Photo Lightbox Modal */}
      {modalPhotos && (
        <PhotoModal
          photos={modalPhotos.photos}
          ticketId={modalPhotos.ticketId}
          initialIndex={modalPhotos.index}
          onClose={() => setModalPhotos(null)}
        />
      )}

      {/* Formal Email Letter Drawer / Modal */}
      <FormalLetterModal
        ticket={letterModalTicket}
        onClose={() => setLetterModalTicket(null)}
        onPhotoClick={(photos, ticketId, idx) =>
          setModalPhotos({ photos, ticketId, index: idx })
        }
        onSendStatusEmail={(ticket) => {
          const matchingCluster =
            filteredClusters.find((c) =>
              c.allTickets.some((t) => t.id === ticket.id),
            ) ?? null;
          setLetterModalTicket(null);
          if (matchingCluster) {
            setEmailModalCluster(matchingCluster);
          }
        }}
      />

      {/* Citizen Status Email Confirmation Modal */}
      <StatusEmailModal
        cluster={emailModalCluster}
        onClose={() => setEmailModalCluster(null)}
        onEmailSent={(msg, updatedGrievances) => {
          setGrievances(updatedGrievances);
          setEmailToast(msg);
          window.setTimeout(() => setEmailToast(null), 5000);
        }}
      />
    </div>
  );
}
