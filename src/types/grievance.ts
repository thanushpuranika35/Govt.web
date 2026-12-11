export type Language = "en" | "kn" | "hi";

export type AreaType = "Urban" | "Rural";

export type ComplaintTitle =
  | "Road"
  | "Transport"
  | "Water"
  | "Electricity"
  | "Drainage"
  | "Garbage";

export const COMPLAINT_TITLES: ComplaintTitle[] = [
  "Road",
  "Transport",
  "Water",
  "Electricity",
  "Drainage",
  "Garbage",
];

export type Urgency = "High" | "Medium" | "Low";

export type GrievanceStatus =
  | "Open"
  | "In Progress"
  | "Resolved"
  | "Cancelled"
  | "Escalated";

export type GovtIdType =
  | "Aadhaar Card"
  | "PAN Card"
  | "Driving Licence"
  | "Voter ID";

export const GOVT_ID_TYPES: GovtIdType[] = [
  "Aadhaar Card",
  "PAN Card",
  "Driving Licence",
  "Voter ID",
];

export interface AIActionBrief {
  checklist: string[];
  localized_reply: string;
  generated_at: string;
  source: "gemini" | "fallback";
}

export interface A4LetterFields {
  fromLine: string;
  departmentName: string;
  recipientEmails: string[];
  talukOffice: string;
  districtName: string;
  areaType: AreaType;
  dateStr: string;
  subject: string;
  briefIssue: string;
  detailedProblem: string;
  exactLocation: string;
  durationText: string;
  affectedGroup: string;
  citizenName: string;
  citizenAddress: string;
  citizenPhone: string;
  citizenEmail: string;
  referenceNumber: string;
  attachmentsLabel: string;
  govtIdType?: string;
  govtIdProof?: string;
  govtIdFileName?: string;
  idVerified?: boolean;
}

export interface Grievance {
  id: string;
  ticket_id: string;
  citizen_name: string;
  citizen_email: string;
  phone_number: string;
  district: string;
  taluk: string;
  area_type: AreaType;
  locality: string;
  duration?: string;
  complaint_title: ComplaintTitle;
  description: string;
  original_language: Language;
  english_summary: string;
  routed_department: string;
  recipient_emails: string[];
  urgency: Urgency;
  urgency_reason: string;
  status: GrievanceStatus;
  admin_remark?: string | null;
  is_duplicate: boolean;
  duplicate_of_ticket_id: string | null;
  affected_citizens_count: number;
  photos: string[];
  govt_id_type?: string | null;
  govt_id_proof?: string | null;
  govt_id_filename?: string | null;
  id_verified?: boolean;
  formal_letter?: string | null;
  verification_basis?: string | null;
  sla_deadline: string;
  created_at: string;
  updated_at: string;
  last_emailed_at?: string | null;
  ai_action_brief?: AIActionBrief | null;
  triage_source?: "gemini" | "fallback";
}

export interface VerificationResult {
  status: "APPROVED" | "INVALID";
  verification_basis: string;
  mismatch_reason: string;
  suggested_department: ComplaintTitle;
  id_verified: boolean;
  id_failure_reason?: string;
  detected_id_type?: GovtIdType | "Non-ID" | "Unknown";
  detected_holder_name?: string;
  concise_subject: string;
  brief_issue: string;
  detailed_problem: string;
  affected_group: string;
  formal_letter: string;
  source: "gemini" | "fallback";
}

export interface TriageResult {
  english_summary: string;
  routed_department: string;
  urgency: Urgency;
  urgency_reason: string;
  original_language: Language;
  source: "gemini" | "fallback";
}

export interface NewGrievanceInput {
  ticket_id?: string;
  citizen_name: string;
  citizen_email: string;
  phone_number: string;
  district: string;
  taluk: string;
  area_type: AreaType;
  locality: string;
  duration?: string;
  complaint_title: ComplaintTitle;
  description: string;
  photos: string[];
  govt_id_type?: string;
  govt_id_proof?: string;
  govt_id_filename?: string;
  id_verified?: boolean;
  recipient_emails?: string[];
  formal_letter?: string;
  verification_basis?: string;
  selected_language: Language;
}

export interface SubmissionResult {
  grievance: Grievance;
  masterAffectedCount: number;
  emailNotification: {
    status: "sent" | "simulated" | "failed";
    message: string;
  };
}
