import {
  AlertTriangle,
  Ban,
  Building,
  Bus,
  CheckCircle2,
  Clock,
  Droplets,
  Flame,
  Landmark,
  Route,
  Trash2,
  Trees,
  Waves,
  Zap,
} from "lucide-react";
import { useApp } from "../context/useApp";
import type {
  AreaType,
  ComplaintTitle,
  GrievanceStatus,
  Urgency,
} from "../types/grievance";
import { getSlaInfo } from "../utils/sla";

export function UrgencyBadge({ urgency }: { urgency: Urgency }) {
  const { t } = useApp();
  const styles: Record<Urgency, string> = {
    High: "bg-red-50 text-red-700 border-red-200",
    Medium: "bg-amber-50 text-amber-700 border-amber-200",
    Low: "bg-emerald-50 text-emerald-700 border-emerald-200",
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles[urgency]}`}
    >
      {urgency === "High" && <Flame className="h-3 w-3" />}
      {t.urgencies[urgency]}
    </span>
  );
}

export function StatusBadge({
  status,
  detailed = false,
}: {
  status: GrievanceStatus;
  detailed?: boolean;
}) {
  const { t } = useApp();
  const styles: Record<GrievanceStatus, string> = {
    Open: "bg-amber-50 text-amber-800 border-amber-200",
    "In Progress": "bg-blue-50 text-blue-800 border-blue-200",
    Resolved: "bg-emerald-50 text-emerald-800 border-emerald-200",
    Cancelled: "bg-slate-100 text-rose-800 border-rose-300",
    Escalated: "bg-red-600 text-white border-red-700 shadow-sm",
  };

  const label = detailed
    ? status === "In Progress"
      ? "Work in Progress — Assigned to Department Team"
      : status === "Resolved"
        ? "Resolved — Issue Addressed by Department"
        : status === "Cancelled"
          ? "Cancelled"
          : t.statuses[status]
    : t.statuses[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles[status]}`}
    >
      {status === "Escalated" && (
        <AlertTriangle className="h-3.5 w-3.5 animate-pulse" />
      )}
      {status === "Resolved" && <CheckCircle2 className="h-3.5 w-3.5" />}
      {status === "Cancelled" && <Ban className="h-3.5 w-3.5" />}
      {label}
    </span>
  );
}

export function AreaTypeBadge({ areaType }: { areaType: AreaType }) {
  const { t } = useApp();
  const isUrban = areaType === "Urban";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        isUrban
          ? "border-sky-200 bg-sky-50 text-sky-700"
          : "border-teal-200 bg-teal-50 text-teal-800"
      }`}
    >
      {isUrban ? (
        <Building className="h-3 w-3" />
      ) : (
        <Trees className="h-3 w-3" />
      )}
      {t.areas[areaType]}
    </span>
  );
}

export function CategoryIcon({
  category,
  className = "h-3.5 w-3.5",
}: {
  category: ComplaintTitle;
  className?: string;
}) {
  const icons: Record<ComplaintTitle, typeof Zap> = {
    Road: Route,
    Transport: Bus,
    Water: Droplets,
    Electricity: Zap,
    Drainage: Waves,
    Garbage: Trash2,
  };
  const Icon = icons[category];
  return <Icon className={className} />;
}

export function CategoryBadge({ category }: { category: ComplaintTitle }) {
  const { t } = useApp();
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-800">
      <CategoryIcon category={category} className="h-3.5 w-3.5 text-slate-600" />
      {t.categories[category]}
    </span>
  );
}

export function AuthorityBadge({ authority }: { authority: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-800">
      <Landmark className="h-3.5 w-3.5 text-indigo-600" />
      {authority}
    </span>
  );
}

export function SlaTimerPill({
  deadline,
  status,
}: {
  deadline: string;
  status: GrievanceStatus;
}) {
  const { nowMs } = useApp();
  const info = getSlaInfo(deadline, status, nowMs);

  const style =
    status === "Resolved"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : status === "Cancelled"
        ? "bg-slate-100 text-slate-600 border-slate-200"
        : info.breached
          ? "bg-red-50 text-red-700 border-red-300 font-semibold"
          : info.hoursRemaining <= 6
            ? "bg-amber-50 text-amber-800 border-amber-200 font-medium"
            : "bg-slate-50 text-slate-700 border-slate-200";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs ${style}`}
    >
      <Clock className="h-3.5 w-3.5 shrink-0" />
      <span>{info.label}</span>
    </span>
  );
}
