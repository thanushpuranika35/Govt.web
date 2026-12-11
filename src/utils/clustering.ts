import type { Grievance, Urgency } from "../types/grievance";

export interface IncidentCluster {
  clusterId: string;
  masterTicket: Grievance;
  relatedTickets: Grievance[];
  allTickets: Grievance[];
  highestUrgency: Urgency;
}

const URGENCY_RANK: Record<Urgency, number> = {
  High: 0,
  Medium: 1,
  Low: 2,
};

function normalizePart(val: string): string {
  return val.trim().toLowerCase().replace(/\s+/g, " ");
}

function getClusterLocationKey(ticket: Grievance): string {
  const loc = normalizePart(ticket.locality) || normalizePart(ticket.taluk);
  return [
    normalizePart(ticket.district),
    normalizePart(ticket.taluk),
    loc,
    normalizePart(ticket.complaint_title),
  ].join("::");
}

/**
 * Groups unresolved/active grievances sharing the same District + Taluk + Locality + Department
 * (or linked via duplicate_of_ticket_id) into a single chronological Master Card cluster.
 */
export function buildIncidentClusters(
  tickets: Grievance[],
): IncidentCluster[] {
  if (tickets.length === 0) return [];

  const n = tickets.length;
  const parent = Array.from({ length: n }, (_, idx) => idx);

  const find = (x: number): number => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };

  const union = (a: number, b: number) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent[rb] = ra;
  };

  const indexByTicketId = new Map<string, number>();
  tickets.forEach((t, idx) => {
    indexByTicketId.set(t.ticket_id.toUpperCase(), idx);
  });

  // 1. Link explicit duplicate_of_ticket_id chains regardless of status
  tickets.forEach((t, idx) => {
    if (t.duplicate_of_ticket_id) {
      const parentIdx = indexByTicketId.get(
        t.duplicate_of_ticket_id.toUpperCase(),
      );
      if (parentIdx !== undefined) {
        union(parentIdx, idx);
      }
    }
  });

  // 2. Link unresolved/active complaints sharing District + Taluk + Locality + Department
  const activeKeyFirstIdx = new Map<string, number>();
  tickets.forEach((t, idx) => {
    if (t.status === "Resolved" || t.status === "Cancelled") return;
    const key = getClusterLocationKey(t);
    const existingIdx = activeKeyFirstIdx.get(key);
    if (existingIdx !== undefined) {
      union(existingIdx, idx);
    } else {
      activeKeyFirstIdx.set(key, idx);
    }
  });

  const groups = new Map<number, Grievance[]>();
  tickets.forEach((t, idx) => {
    const root = find(idx);
    const arr = groups.get(root);
    if (arr) {
      arr.push(t);
    } else {
      groups.set(root, [t]);
    }
  });

  const clusters: IncidentCluster[] = Array.from(groups.values()).map(
    (group) => {
      // Chronological ascending so earliest complaint is always the Master Ticket
      const sortedAsc = [...group].sort(
        (a, b) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
      );
      const masterTicket = sortedAsc[0];
      const relatedTickets = sortedAsc.slice(1);

      let highestUrgency: Urgency = masterTicket.urgency;
      for (const item of sortedAsc) {
        if (URGENCY_RANK[item.urgency] < URGENCY_RANK[highestUrgency]) {
          highestUrgency = item.urgency;
        }
      }

      return {
        clusterId: masterTicket.id,
        masterTicket,
        relatedTickets,
        allTickets: sortedAsc,
        highestUrgency,
      };
    },
  );

  // Sort Master Cards by urgency (High first), then Escalated/Unresolved, then newest master
  return clusters.sort((a, b) => {
    const urgDiff =
      URGENCY_RANK[a.highestUrgency] - URGENCY_RANK[b.highestUrgency];
    if (urgDiff !== 0) return urgDiff;

    const aEsc = a.masterTicket.status === "Escalated";
    const bEsc = b.masterTicket.status === "Escalated";
    if (aEsc && !bEsc) return -1;
    if (bEsc && !aEsc) return 1;

    const aClosed =
      a.masterTicket.status === "Resolved" ||
      a.masterTicket.status === "Cancelled";
    const bClosed =
      b.masterTicket.status === "Resolved" ||
      b.masterTicket.status === "Cancelled";
    if (aClosed && !bClosed) return 1;
    if (bClosed && !aClosed) return -1;

    return (
      new Date(b.masterTicket.created_at).getTime() -
      new Date(a.masterTicket.created_at).getTime()
    );
  });
}
