import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SEED_GRIEVANCES } from "../data/seedGrievances";
import type {
  AIActionBrief,
  Grievance,
  GrievanceStatus,
  NewGrievanceInput,
  SubmissionResult,
  Urgency,
} from "../types/grievance";
import {
  getDepartmentRecipientEmails,
  triageComplaintWithAI,
} from "./geminiTriage";

export const LOCAL_STORAGE_KEY = "civicpulse_ka_grievances_v7";
export const GRIEVANCES_UPDATED_EVENT = "anushpath-grievances-updated";
const SUPPORTED_TICKETS_KEY = "civicpulse_supported_tickets_v1";
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function getSupportedTicketIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SUPPORTED_TICKETS_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

function markTicketSupportedLocally(ticketId: string): void {
  if (typeof window === "undefined") return;
  const current = getSupportedTicketIds();
  if (!current.includes(ticketId)) {
    window.localStorage.setItem(
      SUPPORTED_TICKETS_KEY,
      JSON.stringify([...current, ticketId]),
    );
  }
}

let supabaseClient: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  return Boolean(url && url.trim() && key && key.trim());
}

function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!supabaseClient) {
    supabaseClient = createClient(
      (import.meta.env.VITE_SUPABASE_URL as string).trim(),
      (import.meta.env.VITE_SUPABASE_ANON_KEY as string).trim(),
    );
  }
  return supabaseClient;
}

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  const last10 = digits.length >= 10 ? digits.slice(-10) : digits;
  return last10.length === 10 ? `+91 ${last10}` : raw.trim();
}

export function extractPhoneDigits(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  return digits.length >= 10 ? digits.slice(-10) : digits;
}

function normalizePhotosArray(rawPhotos: unknown): string[] {
  if (!Array.isArray(rawPhotos)) return [];
  return rawPhotos
    .map((entry) => {
      if (typeof entry === "string") return entry;
      if (
        entry &&
        typeof entry === "object" &&
        "dataUrl" in entry &&
        typeof (entry as { dataUrl: unknown }).dataUrl === "string"
      ) {
        return (entry as { dataUrl: string }).dataUrl;
      }
      return "";
    })
    .filter((url) => url.startsWith("data:image/"));
}

function normalizeGovtIdProof(rawProof: unknown): string | null {
  if (typeof rawProof !== "string") return null;
  if (
    rawProof.startsWith("data:image/") ||
    rawProof.startsWith("data:application/pdf")
  ) {
    return rawProof;
  }
  return null;
}

function normalizeGrievanceRecord(
  item: Grievance & { citizen_phone?: string },
): Grievance {
  const district = item.district || "Dakshina Kannada";
  const areaType = item.area_type || "Urban";
  const complaintTitle = item.complaint_title || "Road";

  return {
    ...item,
    district,
    taluk: item.taluk || "Mangaluru",
    area_type: areaType,
    locality: item.locality || "",
    complaint_title: complaintTitle,
    routed_department: item.routed_department || "PWD / Municipal Roads",
    citizen_email: item.citizen_email || "citizen@example.com",
    phone_number: item.phone_number || item.citizen_phone || "+91 9800000000",
    recipient_emails:
      Array.isArray(item.recipient_emails) && item.recipient_emails.length > 0
        ? item.recipient_emails
        : getDepartmentRecipientEmails(complaintTitle, district, areaType),
    photos: normalizePhotosArray(item.photos),
    govt_id_type: item.govt_id_type ?? null,
    govt_id_proof: normalizeGovtIdProof(item.govt_id_proof),
    govt_id_filename: item.govt_id_filename ?? null,
    id_verified: item.id_verified ?? Boolean(item.govt_id_type && item.govt_id_proof),
    admin_remark: item.admin_remark ?? null,
    last_emailed_at: item.last_emailed_at ?? null,
  };
}

function readLocalGrievances(): Grievance[] {
  if (typeof window === "undefined") return [...SEED_GRIEVANCES];
  const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!raw) {
    window.localStorage.setItem(
      LOCAL_STORAGE_KEY,
      JSON.stringify(SEED_GRIEVANCES),
    );
    return [...SEED_GRIEVANCES];
  }
  try {
    const parsed = JSON.parse(raw) as Grievance[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      window.localStorage.setItem(
        LOCAL_STORAGE_KEY,
        JSON.stringify(SEED_GRIEVANCES),
      );
      return [...SEED_GRIEVANCES];
    }
    return parsed.map(normalizeGrievanceRecord);
  } catch {
    window.localStorage.setItem(
      LOCAL_STORAGE_KEY,
      JSON.stringify(SEED_GRIEVANCES),
    );
    return [...SEED_GRIEVANCES];
  }
}

function writeLocalGrievances(grievances: Grievance[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(grievances));
  } catch (err) {
    console.warn("localStorage quota exceeded, trimming older photos:", err);
    const trimmed = grievances.map((g, idx) =>
      idx > 5 ? { ...g, photos: [] } : g,
    );
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(trimmed));
  }
  window.dispatchEvent(new Event(GRIEVANCES_UPDATED_EVENT));
}

export function getSlaHoursForUrgency(urgency: Urgency): number {
  if (urgency === "High") return 24;
  if (urgency === "Medium") return 48;
  return 72;
}

export function isTicketSlaBreached(grievance: Grievance): boolean {
  if (grievance.status === "Resolved" || grievance.status === "Cancelled") {
    return false;
  }
  return new Date(grievance.sla_deadline).getTime() < Date.now();
}

export function applyAutoEscalation(grievances: Grievance[]): {
  updatedList: Grievance[];
  escalatedIds: string[];
} {
  const escalatedIds: string[] = [];
  const nowIso = new Date().toISOString();

  const updatedList = grievances.map((item) => {
    if (
      item.status === "Open" &&
      new Date(item.sla_deadline).getTime() < Date.now()
    ) {
      escalatedIds.push(item.id);
      return {
        ...item,
        status: "Escalated" as GrievanceStatus,
        updated_at: nowIso,
      };
    }
    return item;
  });

  return { updatedList, escalatedIds };
}

function generateNextTicketId(existing: Grievance[]): string {
  const year = new Date().getFullYear();
  let maxNum = 100;
  for (const g of existing) {
    const match = g.ticket_id.match(/(?:KA|GRV)-\d{4}-(\d+)/i);
    if (match) {
      const num = Number.parseInt(match[1], 10);
      if (!Number.isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }
  }
  return `KA-${year}-${maxNum + 1}`;
}

export async function previewNextTicketId(): Promise<string> {
  const existing = await listGrievances();
  return generateNextTicketId(existing);
}

export async function listGrievances(): Promise<Grievance[]> {
  const supabase = getSupabase();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("grievances")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data) {
        if (data.length === 0) {
          await supabase.from("grievances").insert(
            SEED_GRIEVANCES.map((g) => ({
              ticket_id: g.ticket_id,
              citizen_name: g.citizen_name,
              citizen_email: g.citizen_email,
              phone_number: g.phone_number,
              district: g.district,
              taluk: g.taluk,
              area_type: g.area_type,
              locality: g.locality,
              duration: g.duration ?? null,
              complaint_title: g.complaint_title,
              description: g.description,
              original_language: g.original_language,
              english_summary: g.english_summary,
              routed_department: g.routed_department,
              recipient_emails: g.recipient_emails,
              urgency: g.urgency,
              urgency_reason: g.urgency_reason,
              status: g.status,
              is_duplicate: g.is_duplicate,
              duplicate_of_ticket_id: g.duplicate_of_ticket_id,
              affected_citizens_count: g.affected_citizens_count,
              photos: g.photos,
              formal_letter: g.formal_letter ?? null,
              verification_basis: g.verification_basis ?? null,
              sla_deadline: g.sla_deadline,
              created_at: g.created_at,
              updated_at: g.updated_at,
            })),
          );
          const seeded = await supabase
            .from("grievances")
            .select("*")
            .order("created_at", { ascending: false });
          if (!seeded.error && seeded.data) {
            return applyAutoEscalation(
              (seeded.data as Grievance[]).map(normalizeGrievanceRecord),
            ).updatedList;
          }
        }

        const normalized = (data as Grievance[]).map(normalizeGrievanceRecord);
        const { updatedList, escalatedIds } = applyAutoEscalation(normalized);
        if (escalatedIds.length > 0) {
          await supabase
            .from("grievances")
            .update({
              status: "Escalated",
              updated_at: new Date().toISOString(),
            })
            .in("id", escalatedIds);
        }
        return updatedList;
      }
    } catch (err) {
      console.warn("Supabase fetch failed, falling back to localStorage:", err);
    }
  }

  const local = readLocalGrievances();
  const { updatedList, escalatedIds } = applyAutoEscalation(local);
  if (escalatedIds.length > 0) {
    writeLocalGrievances(updatedList);
  }
  return updatedList;
}

export async function searchGrievancesByTicketOrPhone(
  query: string,
): Promise<Grievance[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const all = await listGrievances();
  const upper = trimmed.toUpperCase();
  const queryDigits = extractPhoneDigits(trimmed);

  return all.filter((item) => {
    if (item.ticket_id.toUpperCase() === upper) return true;
    if (item.citizen_email.toLowerCase() === trimmed.toLowerCase()) return true;
    if (queryDigits.length >= 7) {
      const itemDigits = extractPhoneDigits(item.phone_number);
      if (itemDigits.includes(queryDigits)) return true;
    }
    return false;
  });
}

export async function createGrievance(
  input: NewGrievanceInput,
): Promise<SubmissionResult> {
  const existing = await listGrievances();

  const triage = await triageComplaintWithAI({
    description: input.description,
    complaintTitle: input.complaint_title,
    district: input.district,
    taluk: input.taluk,
    areaType: input.area_type,
    locality: input.locality,
    selectedLanguage: input.selected_language,
    photos: input.photos,
  });

  const now = Date.now();
  const slaHours = getSlaHoursForUrgency(triage.urgency);
  const slaDeadline = new Date(now + slaHours * 3600 * 1000).toISOString();
  const nowIso = new Date(now).toISOString();

  // Duplicate detection: earliest unresolved ticket in same District + Taluk + Locality + Department within 7 days
  const normLoc = (val: string) => val.trim().toLowerCase().replace(/\s+/g, " ");
  const inputLocality = normLoc(input.locality);

  const areaMatches = existing
    .filter((item) => {
      const sameDistrict =
        normLoc(item.district) === normLoc(input.district);
      const sameTaluk = normLoc(item.taluk) === normLoc(input.taluk);
      const sameLocality = inputLocality
        ? normLoc(item.locality) === inputLocality
        : item.area_type === input.area_type;
      const sameTitle = item.complaint_title === input.complaint_title;
      const isUnresolved =
        item.status !== "Resolved" && item.status !== "Cancelled";
      const ageMs = now - new Date(item.created_at).getTime();

      return (
        sameDistrict &&
        sameTaluk &&
        sameLocality &&
        sameTitle &&
        isUnresolved &&
        ageMs <= SEVEN_DAYS_MS
      );
    })
    .sort(
      (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
    );

  const duplicateMatch = areaMatches[0];

  const rootTicketId = duplicateMatch
    ? duplicateMatch.duplicate_of_ticket_id || duplicateMatch.ticket_id
    : null;

  const rootTicket = rootTicketId
    ? existing.find((item) => item.ticket_id === rootTicketId) ?? duplicateMatch
    : null;

  const nextMasterCount = rootTicket
    ? rootTicket.affected_citizens_count + 1
    : 1;

  const requestedTicketId = input.ticket_id?.trim();
  const ticketIdAvailable =
    requestedTicketId &&
    !existing.some(
      (item) => item.ticket_id.toUpperCase() === requestedTicketId.toUpperCase(),
    );
  const ticketId = ticketIdAvailable
    ? requestedTicketId
    : generateNextTicketId(existing);
  const newId =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `ka-${now}`;

  const recipientEmails =
    input.recipient_emails && input.recipient_emails.length > 0
      ? input.recipient_emails
      : getDepartmentRecipientEmails(
          input.complaint_title,
          input.district,
          input.area_type,
        );

  const newGrievance: Grievance = {
    id: newId,
    ticket_id: ticketId,
    citizen_name: input.citizen_name.trim(),
    citizen_email: input.citizen_email.trim(),
    phone_number: normalizeIndianPhone(input.phone_number),
    district: input.district,
    taluk: input.taluk,
    area_type: input.area_type,
    locality: input.locality.trim(),
    duration: input.duration?.trim() || undefined,
    complaint_title: input.complaint_title,
    description: input.description.trim(),
    original_language: triage.original_language,
    english_summary: triage.english_summary,
    routed_department: triage.routed_department,
    recipient_emails: recipientEmails,
    urgency: triage.urgency,
    urgency_reason: triage.urgency_reason,
    status: "Open",
    is_duplicate: Boolean(rootTicket),
    duplicate_of_ticket_id: rootTicket ? rootTicket.ticket_id : null,
    affected_citizens_count: 1,
    photos: input.photos.slice(0, 3),
    govt_id_type: input.govt_id_type?.trim() || null,
    govt_id_proof: normalizeGovtIdProof(input.govt_id_proof),
    govt_id_filename: input.govt_id_filename?.trim() || null,
    id_verified:
      input.id_verified ?? Boolean(input.govt_id_type && input.govt_id_proof),
    formal_letter: input.formal_letter?.trim() || null,
    verification_basis: input.verification_basis?.trim() || null,
    sla_deadline: slaDeadline,
    created_at: nowIso,
    updated_at: nowIso,
    ai_action_brief: null,
    triage_source: triage.source,
  };

  let emailNotification: SubmissionResult["emailNotification"] = {
    status: "simulated",
    message: `Formal letter queued for ${recipientEmails[0]} (connect Supabase Edge Function for live SMTP delivery).`,
  };

  const supabase = getSupabase();
  let savedToSupabase = false;

  if (supabase) {
    try {
      if (rootTicket) {
        await supabase
          .from("grievances")
          .update({
            affected_citizens_count: rootTicket.affected_citizens_count + 1,
            updated_at: nowIso,
          })
          .eq("ticket_id", rootTicket.ticket_id);
      }

      const { data, error } = await supabase
        .from("grievances")
        .insert({
          ticket_id: newGrievance.ticket_id,
          citizen_name: newGrievance.citizen_name,
          citizen_email: newGrievance.citizen_email,
          phone_number: newGrievance.phone_number,
          district: newGrievance.district,
          taluk: newGrievance.taluk,
          area_type: newGrievance.area_type,
          locality: newGrievance.locality,
          duration: newGrievance.duration ?? null,
          complaint_title: newGrievance.complaint_title,
          description: newGrievance.description,
          original_language: newGrievance.original_language,
          english_summary: newGrievance.english_summary,
          routed_department: newGrievance.routed_department,
          recipient_emails: newGrievance.recipient_emails,
          urgency: newGrievance.urgency,
          urgency_reason: newGrievance.urgency_reason,
          status: newGrievance.status,
          is_duplicate: newGrievance.is_duplicate,
          duplicate_of_ticket_id: newGrievance.duplicate_of_ticket_id,
          affected_citizens_count: newGrievance.affected_citizens_count,
          photos: newGrievance.photos,
          govt_id_type: newGrievance.govt_id_type,
          govt_id_proof: newGrievance.govt_id_proof,
          govt_id_filename: newGrievance.govt_id_filename,
          id_verified: newGrievance.id_verified,
          formal_letter: newGrievance.formal_letter,
          verification_basis: newGrievance.verification_basis,
          sla_deadline: newGrievance.sla_deadline,
          created_at: newGrievance.created_at,
          updated_at: newGrievance.updated_at,
        })
        .select()
        .single();

      if (!error && data) {
        savedToSupabase = true;
        newGrievance.id = (data as Grievance).id;

        try {
          const { data: fnData, error: fnError } =
            await supabase.functions.invoke("send-grievance-email", {
              body: {
                ticket_id: newGrievance.ticket_id,
                citizen_name: newGrievance.citizen_name,
                citizen_email: newGrievance.citizen_email,
                phone_number: newGrievance.phone_number,
                district: newGrievance.district,
                taluk: newGrievance.taluk,
                area_type: newGrievance.area_type,
                locality: newGrievance.locality,
                complaint_title: newGrievance.complaint_title,
                routed_department: newGrievance.routed_department,
                recipient_emails: newGrievance.recipient_emails,
                urgency: newGrievance.urgency,
                urgency_reason: newGrievance.urgency_reason,
                english_summary: newGrievance.english_summary,
                description: newGrievance.description,
                formal_letter: newGrievance.formal_letter,
                sla_deadline: newGrievance.sla_deadline,
                is_duplicate: newGrievance.is_duplicate,
                duplicate_of_ticket_id: newGrievance.duplicate_of_ticket_id,
              },
            });

          if (!fnError && fnData?.sent) {
            emailNotification = {
              status: "sent",
              message: `Emails sent to ${newGrievance.citizen_email} & ${newGrievance.routed_department}.`,
            };
          }
        } catch (emailErr) {
          console.warn("Edge Function email invoke skipped:", emailErr);
        }
      }
    } catch (err) {
      console.warn("Supabase insert failed, saving to localStorage:", err);
    }
  }

  if (!savedToSupabase) {
    const updated = existing.map((item) => {
      if (rootTicket && item.ticket_id === rootTicket.ticket_id) {
        return {
          ...item,
          affected_citizens_count: item.affected_citizens_count + 1,
          updated_at: nowIso,
        };
      }
      return item;
    });
    writeLocalGrievances([newGrievance, ...updated]);
  }

  return {
    grievance: newGrievance,
    masterAffectedCount: nextMasterCount,
    emailNotification,
  };
}

export async function updateGrievanceStatus(
  id: string,
  status: GrievanceStatus,
  adminRemark?: string,
): Promise<Grievance[]> {
  return updateClusterStatus([id], status, adminRemark);
}

export async function updateClusterStatus(
  ids: string[],
  status: GrievanceStatus,
  adminRemark?: string,
): Promise<Grievance[]> {
  if (ids.length === 0) return listGrievances();
  const idSet = new Set(ids);
  const nowIso = new Date().toISOString();
  const hasRemarkUpdate = adminRemark !== undefined;
  const cleanedRemark = hasRemarkUpdate ? adminRemark.trim() || null : undefined;
  const supabase = getSupabase();

  if (supabase) {
    try {
      const payload: {
        status: GrievanceStatus;
        updated_at: string;
        admin_remark?: string | null;
      } = { status, updated_at: nowIso };
      if (hasRemarkUpdate) {
        payload.admin_remark = cleanedRemark ?? null;
      }

      const { error } = await supabase
        .from("grievances")
        .update(payload)
        .in("id", ids);
      if (!error) {
        return listGrievances();
      }
      if (hasRemarkUpdate) {
        const { error: statusOnlyErr } = await supabase
          .from("grievances")
          .update({ status, updated_at: nowIso })
          .in("id", ids);
        if (!statusOnlyErr) {
          return listGrievances();
        }
      }
    } catch (err) {
      console.warn("Supabase cluster status update failed, using localStorage:", err);
    }
  }

  const existing = readLocalGrievances();
  const updated = existing.map((item) =>
    idSet.has(item.id)
      ? {
          ...item,
          status,
          updated_at: nowIso,
          ...(hasRemarkUpdate ? { admin_remark: cleanedRemark } : {}),
        }
      : item,
  );
  writeLocalGrievances(updated);
  return applyAutoEscalation(updated).updatedList;
}

export async function recordTicketsEmailed(ids: string[]): Promise<Grievance[]> {
  if (ids.length === 0) return listGrievances();
  const idSet = new Set(ids);
  const nowIso = new Date().toISOString();
  const supabase = getSupabase();

  if (supabase) {
    try {
      await supabase
        .from("grievances")
        .update({ last_emailed_at: nowIso })
        .in("id", ids);
    } catch {
      // Ignore if column not yet migrated in remote DB
    }
  }

  const existing = readLocalGrievances();
  const updated = existing.map((item) =>
    idSet.has(item.id) ? { ...item, last_emailed_at: nowIso } : item,
  );
  writeLocalGrievances(updated);
  return applyAutoEscalation(updated).updatedList;
}

export async function sendStatusUpdateEmail(params: {
  ticketIds: string[];
  primaryTicketId: string;
  citizenName: string;
  citizenEmail: string;
  department: string;
  officialSender: string;
  recipientEmails: string[];
  subject: string;
  bodyText: string;
  status: GrievanceStatus;
  remark?: string | null;
  location: string;
  updatedAt: string;
}): Promise<{
  success: boolean;
  grievances: Grievance[];
  error?: string;
}> {
  const uniqueRecipients = Array.from(
    new Set(params.recipientEmails.map((e) => e.trim()).filter(Boolean)),
  );

  if (uniqueRecipients.length === 0) {
    return {
      success: false,
      grievances: [],
      error: "No valid citizen recipient email address is attached to this ticket.",
    };
  }

  const payloadBody = {
    citizenName: params.citizenName,
    citizenEmail: params.citizenEmail,
    recipientEmails: uniqueRecipients,
    ticketId: params.primaryTicketId,
    department: params.department,
    officialSender: params.officialSender,
    status: params.status,
    remark: params.remark ?? "",
    location: params.location,
    updatedAt: params.updatedAt,
    subject: params.subject,
    bodyText: params.bodyText,
  };

  const supabase = getSupabase();
  if (!supabase) {
    const localEndpoint = (
      import.meta.env.VITE_LOCAL_SMTP_ENDPOINT as string | undefined
    )?.trim();
    if (!localEndpoint) {
      return {
        success: false,
        grievances: [],
        error:
          "Configure VITE_SUPABASE_URL & deploy send-status-email with GMAIL_USER / GMAIL_APP_PASSWORD secrets",
      };
    }

    try {
      const response = await fetch(localEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadBody),
      });
      const json = (await response.json().catch(() => null)) as {
        success?: boolean;
        error?: string;
      } | null;

      if (!response.ok || !json?.success) {
        return {
          success: false,
          grievances: [],
          error:
            json?.error ||
            `Local SMTP endpoint failed with HTTP ${response.status}.`,
        };
      }

      const updatedGrievances = await recordTicketsEmailed(params.ticketIds);
      return {
        success: true,
        grievances: updatedGrievances,
      };
    } catch (err) {
      return {
        success: false,
        grievances: [],
        error:
          err instanceof Error
            ? err.message
            : "Local SMTP request failed before reaching server.",
      };
    }
  }

  try {
    const { data, error } = await supabase.functions.invoke<{
      success?: boolean;
      error?: string;
    }>("send-status-email", {
      body: payloadBody,
    });

    if (error || !data?.success) {
      return {
        success: false,
        grievances: [],
        error:
          data?.error ||
          error?.message ||
          "Failed to dispatch status email via send-status-email Edge Function.",
      };
    }

    const updatedGrievances = await recordTicketsEmailed(params.ticketIds);
    return {
      success: true,
      grievances: updatedGrievances,
    };
  } catch (err) {
    return {
      success: false,
      grievances: [],
      error:
        err instanceof Error
          ? err.message
          : "Network error invoking send-status-email Edge Function.",
    };
  }
}

export async function saveActionBrief(
  id: string,
  brief: AIActionBrief,
): Promise<Grievance[]> {
  const nowIso = new Date().toISOString();
  const supabase = getSupabase();

  if (supabase) {
    try {
      const { error } = await supabase
        .from("grievances")
        .update({
          ai_action_brief: brief,
          localized_reply: brief.localized_reply,
          updated_at: nowIso,
        })
        .eq("id", id);
      if (!error) {
        return listGrievances();
      }
    } catch (err) {
      console.warn("Supabase saveActionBrief failed, using localStorage:", err);
    }
  }

  const existing = readLocalGrievances();
  const updated = existing.map((item) =>
    item.id === id
      ? { ...item, ai_action_brief: brief, updated_at: nowIso }
      : item,
  );
  writeLocalGrievances(updated);
  return applyAutoEscalation(updated).updatedList;
}

export async function supportGrievance(id: string): Promise<{
  grievances: Grievance[];
  updatedTicket: Grievance | null;
}> {
  const nowIso = new Date().toISOString();
  const all = await listGrievances();
  const target = all.find((item) => item.id === id);
  if (!target) {
    return { grievances: all, updatedTicket: null };
  }

  const nextCount = target.affected_citizens_count + 1;
  const shouldUpgradeUrgency = nextCount >= 5 && target.urgency !== "High";
  const nextUrgency: Urgency = shouldUpgradeUrgency ? "High" : target.urgency;
  const nextReason = shouldUpgradeUrgency
    ? `${target.urgency_reason.replace(/\.$/, "")} (Auto-upgraded to High urgency at ${nextCount} affected citizens).`
    : target.urgency_reason;

  markTicketSupportedLocally(target.ticket_id);

  const supabase = getSupabase();
  if (supabase) {
    try {
      const { error } = await supabase
        .from("grievances")
        .update({
          affected_citizens_count: nextCount,
          urgency: nextUrgency,
          urgency_reason: nextReason,
          updated_at: nowIso,
        })
        .eq("id", id);

      if (!error) {
        const refreshed = await listGrievances();
        return {
          grievances: refreshed,
          updatedTicket: refreshed.find((g) => g.id === id) ?? null,
        };
      }
    } catch (err) {
      console.warn(
        "Supabase supportGrievance failed, falling back to localStorage:",
        err,
      );
    }
  }

  const existing = readLocalGrievances();
  const updated = existing.map((item) =>
    item.id === id
      ? {
          ...item,
          affected_citizens_count: nextCount,
          urgency: nextUrgency,
          urgency_reason: nextReason,
          updated_at: nowIso,
        }
      : item,
  );
  writeLocalGrievances(updated);
  const escalated = applyAutoEscalation(updated).updatedList;
  return {
    grievances: escalated,
    updatedTicket: escalated.find((g) => g.id === id) ?? null,
  };
}
