import type { Grievance, GrievanceStatus } from "../types/grievance";

export interface SlaInfo {
  label: string;
  hoursRemaining: number;
  breached: boolean;
}

export function getSlaInfo(
  deadlineIso: string,
  status: GrievanceStatus,
  nowMs: number = Date.now(),
): SlaInfo {
  const diffMs = new Date(deadlineIso).getTime() - nowMs;
  const absMs = Math.abs(diffMs);
  const totalMinutes = Math.floor(absMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (status === "Resolved") {
    return {
      label: "Resolved within workflow",
      hoursRemaining: Math.max(0, Math.round((diffMs / 3600000) * 10) / 10),
      breached: false,
    };
  }

  if (status === "Cancelled") {
    return {
      label: "Cancelled / Closed",
      hoursRemaining: 0,
      breached: false,
    };
  }

  if (diffMs <= 0) {
    return {
      label: `Overdue by ${hours}h ${minutes}m`,
      hoursRemaining: -Math.round((absMs / 3600000) * 10) / 10,
      breached: true,
    };
  }

  return {
    label: `${hours}h ${minutes}m left`,
    hoursRemaining: Math.round((diffMs / 3600000) * 10) / 10,
    breached: false,
  };
}

export function buildWhatsAppShareUrl(grievance: Grievance): string {
  const deadlineStr = new Date(grievance.sla_deadline).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const locParts = [
    grievance.locality,
    grievance.taluk,
    grievance.district,
  ].filter(Boolean);

  const text = [
    `*AnushPath — Grievance Registered*`,
    `Ticket ID: *${grievance.ticket_id}*`,
    `Category: ${grievance.complaint_title}`,
    `Location: ${locParts.join(", ")} (${grievance.area_type})`,
    `Authority: ${grievance.routed_department}`,
    `Urgency: ${grievance.urgency}`,
    `Status: ${grievance.status}`,
    `SLA Target: ${deadlineStr}`,
    `Summary: ${grievance.english_summary}`,
    grievance.is_duplicate && grievance.duplicate_of_ticket_id
      ? `Linked Issue: ${grievance.duplicate_of_ticket_id}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
