import {
  AlertOctagon,
  Ban,
  CheckCircle2,
  ClipboardList,
  Clock,
  FolderOpen,
  MapPin,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CategoryIcon } from "../components/Badges";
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
import type {
  AreaType,
  ComplaintTitle,
  Grievance,
  GrievanceStatus,
  Urgency,
} from "../types/grievance";
import type { AdminSession } from "../utils/adminAuth";
import {
  buildIncidentClusters,
  type IncidentCluster,
} from "../utils/clustering";

interface DepartmentSectionMeta {
  category: ComplaintTitle;
  label: string;
  authority: string;
  activeTabClass: string;
  badgeClass: string;
}

const ADMIN_DEPARTMENTS: DepartmentSectionMeta[] = [
  {
    category: "Road",
    label: "Road",
    authority: "PWD / Municipal Roads",
    activeTabClass:
      "border-amber-600 bg-amber-50/90 text-amber-950 ring-2 ring-amber-500/25",
    badgeClass: "bg-amber-600 text-white",
  },
  {
    category: "Transport",
    label: "Transport",
    authority: "KSRTC / Regional Transport Authority",
    activeTabClass:
      "border-sky-600 bg-sky-50/90 text-sky-950 ring-2 ring-sky-500/25",
    badgeClass: "bg-sky-600 text-white",
  },
  {
    category: "Garbage",
    label: "Garbage",
    authority: "Solid Waste Management & Sanitation",
    activeTabClass:
      "border-emerald-600 bg-emerald-50/90 text-emerald-950 ring-2 ring-emerald-500/25",
    badgeClass: "bg-emerald-600 text-white",
  },
  {
    category: "Electricity",
    label: "Electricity",
    authority: "MESCOM / BESCOM Electricity",
    activeTabClass:
      "border-yellow-600 bg-yellow-50/90 text-yellow-950 ring-2 ring-yellow-500/25",
    badgeClass: "bg-yellow-600 text-white",
  },
  {
    category: "Drainage",
    label: "Drainage",
    authority: "Underground Drainage & Storm Water Board",
    activeTabClass:
      "border-indigo-600 bg-indigo-50/90 text-indigo-950 ring-2 ring-indigo-500/25",
    badgeClass: "bg-indigo-600 text-white",
  },
  {
    category: "Water",
    label: "Water",
    authority: "KUWSDB / Rural Water Supply",
    activeTabClass:
      "border-cyan-600 bg-cyan-50/90 text-cyan-950 ring-2 ring-cyan-500/25",
    badgeClass: "bg-cyan-600 text-white",
  },
];

interface DeptStats {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  cancelled: number;
  escalated: number;
}

export function AdminDashboard({ session }: { session: AdminSession }) {
  const { t, grievances, setGrievances, refreshGrievances, nowMs } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const focusedTicketId = searchParams.get("ticket");
  const deptParam = searchParams.get("department") as ComplaintTitle | null;
  const isSuperAdmin = session.allowedDepartment === "ALL";

  const initialDept = useMemo<ComplaintTitle>(() => {
    if (session.allowedDepartment !== "ALL") {
      return session.allowedDepartment;
    }
    if (
      deptParam &&
      ADMIN_DEPARTMENTS.some((dept) => dept.category === deptParam)
    ) {
      return deptParam;
    }
    if (focusedTicketId) {
      const matched = grievances.find(
        (g) => g.ticket_id.toUpperCase() === focusedTicketId.toUpperCase(),
      );
      if (matched) return matched.complaint_title;
    }
    return "Road";
  }, [deptParam, focusedTicketId, grievances, session.allowedDepartment]);

  const [selectedDepartment, setSelectedDepartment] =
    useState<ComplaintTitle>(initialDept);

  // Strict lock: Department Officials can ONLY ever view their assigned department
  const activeDepartment: ComplaintTitle =
    session.allowedDepartment !== "ALL"
      ? session.allowedDepartment
      : selectedDepartment;

  const [districtFilter, setDistrictFilter] = useState<string>("ALL");
  const [areaFilter, setAreaFilter] = useState<AreaType | "ALL">("ALL");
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

  const activeDepartmentMeta =
    ADMIN_DEPARTMENTS.find((dept) => dept.category === activeDepartment) ??
    ADMIN_DEPARTMENTS[0];

  const departmentCounts = useMemo(() => {
    const counts = new Map<ComplaintTitle, DeptStats>();
    for (const dept of ADMIN_DEPARTMENTS) {
      counts.set(dept.category, {
        total: 0,
        open: 0,
        inProgress: 0,
        resolved: 0,
        cancelled: 0,
        escalated: 0,
      });
    }
    for (const item of grievances) {
      if (
        session.allowedDepartment !== "ALL" &&
        item.complaint_title !== session.allowedDepartment
      ) {
        continue;
      }
      const entry = counts.get(item.complaint_title);
      if (!entry) continue;
      entry.total += 1;
      if (item.status === "Open") entry.open += 1;
      if (item.status === "In Progress") entry.inProgress += 1;
      if (item.status === "Resolved") entry.resolved += 1;
      if (item.status === "Cancelled") entry.cancelled += 1;
      if (item.status === "Escalated" || isTicketSlaBreached(item)) {
        entry.escalated += 1;
      }
    }
    return counts;
  }, [grievances, session.allowedDepartment]);

  const departmentTickets = useMemo(
    () =>
      grievances.filter((item) => item.complaint_title === activeDepartment),
    [grievances, activeDepartment],
  );

  const filteredClusters = useMemo(() => {
    const deptClusters = buildIncidentClusters(departmentTickets);
    const q = searchQuery.trim().toLowerCase();

    return deptClusters.filter((cluster) =>
      cluster.allTickets.some((item) => {
        if (item.complaint_title !== activeDepartment) return false;
        if (districtFilter !== "ALL" && item.district !== districtFilter)
          return false;
        if (areaFilter !== "ALL" && item.area_type !== areaFilter) return false;
        if (urgencyFilter !== "ALL" && item.urgency !== urgencyFilter)
          return false;
        if (q) {
          const hay =
            `${item.ticket_id} ${item.citizen_email} ${item.phone_number} ${item.district} ${item.taluk} ${item.locality} ${item.complaint_title} ${item.routed_department} ${item.english_summary} ${item.citizen_name} ${item.description}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      }),
    );
  }, [
    departmentTickets,
    activeDepartment,
    districtFilter,
    areaFilter,
    urgencyFilter,
    searchQuery,
  ]);

  const activeStats: DeptStats = departmentCounts.get(activeDepartment) ?? {
    total: 0,
    open: 0,
    inProgress: 0,
    resolved: 0,
    cancelled: 0,
    escalated: 0,
  };

  const handleSelectDepartment = (category: ComplaintTitle) => {
    if (!isSuperAdmin) return;
    setSelectedDepartment(category);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("department", category);
    setSearchParams(nextParams, { replace: true });
  };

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

      {/* Page Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            {isSuperAdmin
              ? "AnushPath · 6-Department Administration"
              : `${activeDepartmentMeta.label} Department Control Portal — ${session.email}`}
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {isSuperAdmin
              ? "Admin Dashboard"
              : `${activeDepartmentMeta.label} Department Dashboard`}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {isSuperAdmin
              ? "Complaints registered by citizens automatically route into their respective department queue below with full details and photo evidence."
              : `Strictly scoped to ${activeDepartmentMeta.label} (${activeDepartmentMeta.authority}) grievances submitted by citizens.`}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-2xs">
          {isSuperAdmin ? (
            <>
              Total Across All 6 Departments:{" "}
              <span className="font-bold text-slate-950">
                {grievances.length}
              </span>
            </>
          ) : (
            <>
              Total {activeDepartmentMeta.label} Tickets:{" "}
              <span className="font-bold text-slate-950">
                {activeStats.total}
              </span>
            </>
          )}
        </div>
      </header>

      {/* 6 Dedicated Department Tabs (Shown ONLY for Super Admin) */}
      {isSuperAdmin && (
        <section aria-label="Department sections">
          <div
            role="tablist"
            aria-label="Admin department queues"
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
          >
            {ADMIN_DEPARTMENTS.map((dept) => {
              const isActive = activeDepartment === dept.category;
              const stats = departmentCounts.get(dept.category) ?? {
                total: 0,
                open: 0,
                inProgress: 0,
                resolved: 0,
                cancelled: 0,
                escalated: 0,
              };

              return (
                <button
                  key={dept.category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectDepartment(dept.category)}
                  className={`flex flex-col justify-between rounded-2xl border p-4 text-left shadow-2xs transition ${
                    isActive
                      ? dept.activeTabClass
                      : "border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${
                        isActive
                          ? dept.badgeClass
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      <CategoryIcon
                        category={dept.category}
                        className="h-4 w-4"
                      />
                    </span>
                    <span
                      className={`inline-flex min-w-7 items-center justify-center rounded-full px-2 py-0.5 text-xs font-bold ${
                        isActive
                          ? dept.badgeClass
                          : "bg-slate-100 text-slate-800"
                      }`}
                    >
                      {stats.total}
                    </span>
                  </div>

                  <div className="mt-3">
                    <div className="text-sm font-bold">{dept.label}</div>
                    <div className="mt-0.5 line-clamp-2 text-[11px] leading-4 text-slate-600">
                      {dept.authority}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Active Department Summary Header */}
      <section
        aria-label={`${activeDepartmentMeta.label} department summary`}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${activeDepartmentMeta.badgeClass}`}
            >
              <CategoryIcon
                category={activeDepartmentMeta.category}
                className="h-5 w-5"
              />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                {activeDepartmentMeta.label} Department Queue
              </h2>
              <p className="text-xs text-slate-600">
                {activeDepartmentMeta.authority}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-6">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
              <ClipboardList className="h-4 w-4 text-slate-600" />
              <div>
                <div className="text-sm font-bold text-slate-900">
                  {activeStats.total}
                </div>
                <div className="text-[10px] font-semibold uppercase text-slate-500">
                  Total
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2">
              <FolderOpen className="h-4 w-4 text-amber-700" />
              <div>
                <div className="text-sm font-bold text-amber-900">
                  {activeStats.open}
                </div>
                <div className="text-[10px] font-semibold uppercase text-amber-700">
                  Open
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2">
              <Clock className="h-4 w-4 text-blue-700" />
              <div>
                <div className="text-sm font-bold text-blue-900">
                  {activeStats.inProgress}
                </div>
                <div className="text-[10px] font-semibold uppercase text-blue-700">
                  In Progress
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-700" />
              <div>
                <div className="text-sm font-bold text-emerald-900">
                  {activeStats.resolved}
                </div>
                <div className="text-[10px] font-semibold uppercase text-emerald-700">
                  Resolved
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-slate-100 px-3 py-2">
              <Ban className="h-4 w-4 text-rose-700" />
              <div>
                <div className="text-sm font-bold text-rose-900">
                  {activeStats.cancelled}
                </div>
                <div className="text-[10px] font-semibold uppercase text-rose-700">
                  Cancelled
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2">
              <AlertOctagon className="h-4 w-4 text-red-700" />
              <div>
                <div className="text-sm font-bold text-red-900">
                  {activeStats.escalated}
                </div>
                <div className="text-[10px] font-semibold uppercase text-red-700">
                  Escalated
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Department Queue Filters */}
        <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${activeDepartmentMeta.label} tickets, citizen, locality...`}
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
      </section>

      {/* Selected Department Grievance Queue */}
      {filteredClusters.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No {activeDepartmentMeta.label} complaints match the current filters.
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

      {/* Formal Letter Modal */}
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
        officialEmail={isSuperAdmin ? undefined : session.email}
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
