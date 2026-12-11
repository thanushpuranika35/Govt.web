import type {
  AreaType,
  ComplaintTitle,
  GrievanceStatus,
  Language,
  Urgency,
} from "../types/grievance";

export interface Translations {
  appTitle: string;
  appSubtitle: string;
  navPortal: string;
  navAdmin: string;
  navAnalytics: string;
  modeBadgeLocal: string;
  modeBadgeSupabase: string;
  aiBadgeGemini: string;
  aiBadgeFallback: string;
  heroTitle: string;
  heroDesc: string;
  formTitle: string;
  citizenNameLabel: string;
  citizenNamePlaceholder: string;
  citizenEmailLabel: string;
  citizenPhoneLabel: string;
  citizenPhonePlaceholder: string;
  districtLabel: string;
  talukLabel: string;
  areaTypeLabel: string;
  areaUrbanDesc: string;
  areaRuralDesc: string;
  localityLabel: string;
  localityPlaceholder: string;
  categoryLabel: string;
  descriptionLabel: string;
  descriptionPlaceholder: string;
  photosLabel: string;
  photosHint: string;
  photosLimitNote: string;
  voiceStart: string;
  voiceStop: string;
  voiceListening: string;
  voiceUnsupported: string;
  submitBtn: string;
  submittingBtn: string;
  verifyBtn: string;
  verifyingBtn: string;
  step2Title: string;
  step2Subtitle: string;
  step2WaitingDesc: string;
  invalidTitle: string;
  suggestedDeptLabel: string;
  switchAndReverifyBtn: string;
  lockedNotice: string;
  approvedTitle: string;
  formalLetterLabel: string;
  formalLetterHint: string;
  finalSubmitBtn: string;
  finalSubmittingBtn: string;
  viewOnDashboardBtn: string;
  officerLetterTitle: string;
  requiredError: string;
  invalidPhoneError: string;
  invalidEmailError: string;
  confirmationTitle: string;
  ticketIdLabel: string;
  routedDeptLabel: string;
  urgencyLabel: string;
  slaCountdownLabel: string;
  summaryLabel: string;
  urgencyReasonLabel: string;
  duplicateWarningTitle: string;
  duplicateWarningDesc: string;
  affectedCitizensLabel: string;
  shareWhatsApp: string;
  emailSentNote: string;
  emailSimulatedNote: string;
  submitAnother: string;
  trackerTitle: string;
  trackerDesc: string;
  trackerPlaceholder: string;
  trackerSearchBtn: string;
  trackerNotFound: string;
  trackerQuickSamples: string;
  statusLabel: string;
  locationLabel: string;
  submittedAtLabel: string;
  slaBreachedLabel: string;
  adminTitle: string;
  adminSubtitle: string;
  filterDistrictAll: string;
  filterCategoryAll: string;
  filterUrgencyAll: string;
  filterAreaAll: string;
  filterSearchPlaceholder: string;
  inspectPhotosBtn: string;
  generateBriefBtn: string;
  generatingBriefBtn: string;
  actionChecklistTitle: string;
  localizedReplyTitle: string;
  copyReplyBtn: string;
  copiedLabel: string;
  noTicketsMatch: string;
  analyticsTitle: string;
  analyticsSubtitle: string;
  kpiTotal: string;
  kpiHighActive: string;
  kpiEscalated: string;
  kpiResolutionRate: string;
  chartCategoryTitle: string;
  chartDistrictsTitle: string;
  chartAreaBreakdownTitle: string;
  leaderboardTitle: string;
  colCategory: string;
  colTickets: string;
  colResolved: string;
  colSlaCompliance: string;
  colHighUrgency: string;
  settingsTitle: string;
  settingsDesc: string;
  geminiKeyLabel: string;
  saveKeyBtn: string;
  clearKeyBtn: string;
  categories: Record<ComplaintTitle, string>;
  urgencies: Record<Urgency, string>;
  statuses: Record<GrievanceStatus, string>;
  areas: Record<AreaType, string>;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appTitle: "AnushPath",
    appSubtitle: "Karnataka Digital Governance & Public Grievance Platform",
    navPortal: "Citizen Portal",
    navAdmin: "Officer Dashboard",
    navAnalytics: "Governance Analytics",
    modeBadgeLocal: "Local Demo DB",
    modeBadgeSupabase: "Supabase Live",
    aiBadgeGemini: "Gemini AI Ready",
    aiBadgeFallback: "Smart Offline Triage",
    heroTitle: "Report Any Civic Issue Across Karnataka",
    heroDesc:
      "Covering all 31 districts, taluks, urban wards, and rural Grama Panchayats. Type, speak in English/Kannada/Hindi, or upload up to 3 photos for instant AI classification and SLA routing.",
    formTitle: "File a New Grievance",
    citizenNameLabel: "Full Name",
    citizenNamePlaceholder: "e.g., Ramesh Shenoy",
    citizenEmailLabel: "Email ID",
    citizenPhoneLabel: "Phone Number (+91)",
    citizenPhonePlaceholder: "10-digit mobile number",
    districtLabel: "District (Karnataka)",
    talukLabel: "Taluk",
    areaTypeLabel: "Area Type",
    areaUrbanDesc: "City Corp / Municipal / Ward",
    areaRuralDesc: "Grama Panchayat / Village",
    localityLabel: "Locality / Ward / Village Name (Optional)",
    localityPlaceholder: "e.g., Hampankatta / BC Road / Jayanagar",
    categoryLabel: "Complaint Title (Category)",
    descriptionLabel: "Complaint Description",
    descriptionPlaceholder:
      "Describe the issue clearly (landmark, severity, how long it has persisted)...",
    photosLabel: "Photo Evidence (Optional, up to 3 photos)",
    photosHint: "Drag & drop JPG, PNG, or WebP images here, or click to browse",
    photosLimitNote: "Maximum 3 photos attached.",
    voiceStart: "Speak",
    voiceStop: "Stop",
    voiceListening: "Listening...",
    voiceUnsupported:
      "Voice input is unavailable in this browser. Please type your complaint.",
    submitBtn: "Submit & AI Triage",
    submittingBtn: "AI Analyzing Text & Photos...",
    verifyBtn: "Verify Details & Generate Formal Letter",
    verifyingBtn: "AI Cross-Verifying Details...",
    step2Title: "Step 2: AI Verification & Formal Complaint Letter",
    step2Subtitle:
      "AI cross-checks your complaint text and attached photo(s) against the chosen department before drafting your official Karnataka civic complaint letter.",
    step2WaitingDesc:
      "Complete the grievance form above and click \"Verify Details & Generate Formal Letter\" to unlock AI verification and your formal letter.",
    invalidTitle: "INVALID — Department / Evidence Mismatch",
    suggestedDeptLabel: "Suggested Department",
    switchAndReverifyBtn: "Switch to Suggested Department & Re-Verify",
    lockedNotice:
      "Formal complaint letter and submission to the Officer Dashboard remain locked until department & evidence alignment is approved.",
    approvedTitle: "APPROVED — Details & Department Verified",
    formalLetterLabel: "Auto-Filled Formal Civic Complaint Letter",
    formalLetterHint:
      "Review or fine-tune your formal letter below before submitting to the Officer Dashboard.",
    finalSubmitBtn: "Approve & Submit Grievance to Officer Dashboard",
    finalSubmittingBtn: "Submitting Verified Grievance...",
    viewOnDashboardBtn: "View Ticket on Officer Dashboard",
    officerLetterTitle: "Verified Formal Complaint Letter",
    requiredError:
      "Please fill in Full Name, Email ID, Phone Number, Location, Category, and Description.",
    invalidPhoneError: "Please enter a valid 10-digit Indian mobile number.",
    invalidEmailError: "Please enter a valid Email ID before verifying.",
    confirmationTitle: "Grievance Registered & Routed",
    ticketIdLabel: "Ticket ID",
    routedDeptLabel: "Routed Authority",
    urgencyLabel: "Urgency",
    slaCountdownLabel: "SLA Resolution Timer",
    summaryLabel: "AI English Summary",
    urgencyReasonLabel: "Priority Rationale",
    duplicateWarningTitle: "Duplicate Issue Linked",
    duplicateWarningDesc:
      "An unresolved ticket for this District, Taluk, Area Type & Category was logged within 7 days. Linked to",
    affectedCitizensLabel: "Affected Citizens",
    shareWhatsApp: "Share on WhatsApp",
    emailSentNote: "Alert dispatched to routed department officer.",
    emailSimulatedNote:
      "Ticket logged & notification queued (connect Supabase for live SMTP/SMS).",
    submitAnother: "Submit Another Complaint",
    trackerTitle: "Live Ticket ID / Phone Tracker",
    trackerDesc:
      "Search by Ticket ID (e.g., KA-2026-101) or 10-digit Phone Number to track live status and SLA.",
    trackerPlaceholder: "Ticket ID or 10-digit Phone...",
    trackerSearchBtn: "Search",
    trackerNotFound: "No grievance found matching that Ticket ID or Phone Number.",
    trackerQuickSamples: "Quick Lookup:",
    statusLabel: "Status",
    locationLabel: "Location",
    submittedAtLabel: "Submitted",
    slaBreachedLabel: "SLA Breached — Escalated",
    adminTitle: "Officer Resolution Dashboard",
    adminSubtitle:
      "Statewide urgency-prioritized queue with photo inspection, live SLA timers, and one-click status updates.",
    filterDistrictAll: "All 31 Districts",
    filterCategoryAll: "All Categories",
    filterUrgencyAll: "All Urgencies",
    filterAreaAll: "All Areas (Urban & Rural)",
    filterSearchPlaceholder: "Search Ticket ID, phone, taluk, or summary...",
    inspectPhotosBtn: "Inspect Photos",
    generateBriefBtn: "AI Action Brief & Reply",
    generatingBriefBtn: "Generating Brief...",
    actionChecklistTitle: "3-Step Engineer Field Checklist",
    localizedReplyTitle: "Citizen Status Update (Original Language)",
    copyReplyBtn: "Copy Reply",
    copiedLabel: "Copied!",
    noTicketsMatch: "No grievances match the selected filters.",
    analyticsTitle: "Karnataka Governance & SLA Analytics",
    analyticsSubtitle:
      "Statewide breakdown by Complaint Category, Urban vs. Rural split, Top Districts / Taluks, and SLA compliance.",
    kpiTotal: "Total Grievances",
    kpiHighActive: "High-Urgency Active",
    kpiEscalated: "Escalated (SLA Breached)",
    kpiResolutionRate: "Resolution Rate",
    chartCategoryTitle: "Complaints by Category (Title)",
    chartDistrictsTitle: "Top Districts & Taluks",
    chartAreaBreakdownTitle: "Urban vs. Rural Split",
    leaderboardTitle: "Category SLA Performance Leaderboard",
    colCategory: "Category",
    colTickets: "Total Tickets",
    colResolved: "Resolved",
    colSlaCompliance: "SLA Compliance",
    colHighUrgency: "Active High Urgency",
    settingsTitle: "Gemini API Key (Optional)",
    settingsDesc:
      "Add your Gemini API key for live multimodal text + photo AI triage, or leave blank for built-in offline classification.",
    geminiKeyLabel: "Gemini API Key",
    saveKeyBtn: "Save Key",
    clearKeyBtn: "Clear Key",
    categories: {
      Road: "Road",
      Transport: "Transport",
      Water: "Water",
      Electricity: "Electricity",
      Drainage: "Drainage",
      Garbage: "Garbage",
    },
    urgencies: {
      High: "High",
      Medium: "Medium",
      Low: "Low",
    },
    statuses: {
      Open: "Open",
      "In Progress": "In Progress",
      Resolved: "Resolved",
      Cancelled: "Cancelled",
      Escalated: "Escalated",
    },
    areas: {
      Urban: "Urban",
      Rural: "Rural",
    },
  },
  kn: {
    appTitle: "AnushPath",
    appSubtitle: "ಕರ್ನಾಟಕ ಡಿಜಿಟಲ್ ಆಡಳಿತ ಮತ್ತು ಸಾರ್ವಜನಿಕ ದೂರು ವೇದಿಕೆ",
    navPortal: "ನಾಗರಿಕ ಪೋರ್ಟಲ್",
    navAdmin: "ಅಧಿಕಾರಿ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    navAnalytics: "ಆಡಳಿತ ವಿಶ್ಲೇಷಣೆ",
    modeBadgeLocal: "ಸ್ಥಳೀಯ ಡೆಮೊ DB",
    modeBadgeSupabase: "Supabase ಲೈವ್",
    aiBadgeGemini: "Gemini AI ಸಕ್ರಿಯ",
    aiBadgeFallback: "ಆಫ್‌ಲೈನ್ ಸ್ಮಾರ್ಟ್ ಟ್ರಯಾಜ್",
    heroTitle: "ಕರ್ನಾಟಕದಾದ್ಯಂತ ಯಾವುದೇ ನಾಗರಿಕ ಸಮಸ್ಯೆ ದಾಖಲಿಸಿ",
    heroDesc:
      "ಎಲ್ಲಾ 31 ಜಿಲ್ಲೆಗಳು, ತಾಲ್ಲೂಕುಗಳು, ನಗರ ವಾರ್ಡ್‌ಗಳು ಮತ್ತು ಗ್ರಾಮ ಪಂಚಾಯತಿಗಳಿಗೆ ಸೇವೆ. ಕನ್ನಡ, ಇಂಗ್ಲಿಷ್ ಅಥವಾ ಹಿಂದಿಯಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ/ಮಾತನಾಡಿ ಮತ್ತು 3 ಫೋಟೋಗಳವರೆಗೆ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.",
    formTitle: "ಹೊಸ ದೂರು ಸಲ್ಲಿಸಿ",
    citizenNameLabel: "ಪೂರ್ಣ ಹೆಸರು",
    citizenNamePlaceholder: "ಉದಾ., ರಮೇಶ್ ಶೆಣೈ",
    citizenEmailLabel: "ಇಮೇಲ್ ವಿಳಾಸ",
    citizenPhoneLabel: "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ (+91)",
    citizenPhonePlaceholder: "10-ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ",
    districtLabel: "ಜಿಲ್ಲೆ (ಕರ್ನಾಟಕ)",
    talukLabel: "ತಾಲ್ಲೂಕು",
    areaTypeLabel: "ಪ್ರದೇಶದ ವಿಧ",
    areaUrbanDesc: "ನಗರ ಪಾಲಿಕೆ / ಪುರಸಭೆ / ವಾರ್ಡ್",
    areaRuralDesc: "ಗ್ರಾಮ ಪಂಚಾಯತಿ / ಗ್ರಾಮ",
    localityLabel: "ಪ್ರದೇಶ / ವಾರ್ಡ್ / ಗ್ರಾಮದ ಹೆಸರು (ಐಚ್ಛಿಕ)",
    localityPlaceholder: "ಉದಾ., ಹಂಪನಕಟ್ಟೆ / ಬಿ.ಸಿ. ರೋಡ್ / ಜಯನಗರ",
    categoryLabel: "ದೂರಿನ ಶೀರ್ಷಿಕೆ (ವರ್ಗ)",
    descriptionLabel: "ದೂರಿನ ವಿವರ",
    descriptionPlaceholder:
      "ಸಮಸ್ಯೆಯ ವಿವರವನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಬರೆಯಿರಿ (ಸ್ಥಳ, ತೀವ್ರತೆ, ಅವಧಿ)...",
    photosLabel: "ಫೋಟೋ ಸಾಕ್ಷ್ಯ (ಐಚ್ಛಿಕ, ಗರಿಷ್ಠ 3 ಫೋಟೋಗಳು)",
    photosHint: "JPG, PNG, ಅಥವಾ WebP ಚಿತ್ರಗಳನ್ನು ಇಲ್ಲಿ ಹಾಕಿ ಅಥವಾ ಆಯ್ಕೆಮಾಡಿ",
    photosLimitNote: "ಗರಿಷ್ಠ 3 ಫೋಟೋಗಳು ಮಾತ್ರ.",
    voiceStart: "ಮಾತನಾಡಿ",
    voiceStop: "ನಿಲ್ಲಿಸಿ",
    voiceListening: "ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದೆ...",
    voiceUnsupported:
      "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಇನ್‌ಪುಟ್ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಟೈಪ್ ಮಾಡಿ.",
    submitBtn: "ಸಲ್ಲಿಸಿ ಮತ್ತು AI ಟ್ರಯಾಜ್",
    submittingBtn: "AI ಪಠ್ಯ ಮತ್ತು ಫೋಟೋ ವಿಶ್ಲೇಷಣೆ...",
    verifyBtn: "ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಅಧಿಕೃತ ಪತ್ರ ರಚಿಸಿ",
    verifyingBtn: "AI ಪರಿಶೀಲನೆ ನಡೆಯುತ್ತಿದೆ...",
    step2Title: "ಹಂತ 2: AI ಪರಿಶೀಲನೆ ಮತ್ತು ಅಧಿಕೃತ ದೂರು ಪತ್ರ",
    step2Subtitle:
      "ಅಧಿಕೃತ ಪತ್ರವನ್ನು ರಚಿಸುವ ಮೊದಲು ನಿಮ್ಮ ದೂರಿನ ಪಠ್ಯ ಮತ್ತು ಫೋಟೋಗಳು ಆಯ್ಕೆಮಾಡಿದ ಇಲಾಖೆಗೆ ಹೊಂದಿಕೆಯಾಗುತ್ತವೆಯೇ ಎಂದು AI ಪರಿಶೀಲಿಸುತ್ತದೆ.",
    step2WaitingDesc:
      "ಮೇಲಿನ ದೂರು ಫಾರ್ಮ್ ಭರ್ತಿ ಮಾಡಿ \"ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಅಧಿಕೃತ ಪತ್ರ ರಚಿಸಿ\" ಕ್ಲಿಕ್ ಮಾಡಿ.",
    invalidTitle: "ಅಮಾನ್ಯ (INVALID) — ಇಲಾಖೆ / ಸಾಕ್ಷ್ಯ ಹೊಂದಾಣಿಕೆ ಇಲ್ಲ",
    suggestedDeptLabel: "ಸೂಚಿಸಿದ ಇಲಾಖೆ",
    switchAndReverifyBtn: "ಸೂಚಿಸಿದ ಇಲಾಖೆಗೆ ಬದಲಾಯಿಸಿ ಮತ್ತು ಮರು-ಪರಿಶೀಲಿಸಿ",
    lockedNotice:
      "ಇಲಾಖೆ ಮತ್ತು ಸಾಕ್ಷ್ಯ ಹೊಂದಾಣಿಕೆ ಅನುಮೋದನೆಯಾಗುವವರೆಗೆ ಅಧಿಕೃತ ಪತ್ರ ಮತ್ತು ಅಂತಿಮ ಸಲ್ಲಿಕೆ ಲಾಕ್ ಆಗಿರುತ್ತದೆ.",
    approvedTitle: "ಅನುಮೋದಿತ (APPROVED) — ವಿವರಗಳು ಮತ್ತು ಇಲಾಖೆ ಪರಿಶೀಲಿಸಲಾಗಿದೆ",
    formalLetterLabel: "ಸ್ವಯಂ-ಭರ್ತಿ ಮಾಡಿದ ಅಧಿಕೃತ ನಾಗರಿಕ ದೂರು ಪತ್ರ",
    formalLetterHint:
      "ಅಧಿಕಾರಿ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಸಲ್ಲಿಸುವ ಮೊದಲು ಕೆಳಗಿನ ಅಧಿಕೃತ ಪತ್ರವನ್ನು ಪರಿಶೀಲಿಸಿ.",
    finalSubmitBtn: "ಅನುಮೋದಿಸಿ ಮತ್ತು ಅಧಿಕಾರಿ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಸಲ್ಲಿಸಿ",
    finalSubmittingBtn: "ಪರಿಶೀಲಿಸಿದ ದೂರು ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...",
    viewOnDashboardBtn: "ಅಧಿಕಾರಿ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಲ್ಲಿ ಟಿಕೆಟ್ ನೋಡಿ",
    officerLetterTitle: "ಪರಿಶೀಲಿಸಿದ ಅಧಿಕೃತ ದೂರು ಪತ್ರ",
    requiredError:
      "ದಯವಿಟ್ಟು ಹೆಸರು, ಇಮೇಲ್ ವಿಳಾಸ, ಮೊಬೈಲ್ ಸಂಖ್ಯೆ, ಸ್ಥಳ, ವರ್ಗ ಮತ್ತು ವಿವರ ಭರ್ತಿ ಮಾಡಿ.",
    invalidPhoneError: "ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ 10-ಅಂಕಿಯ ಭಾರತೀಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ.",
    invalidEmailError: "ಪರಿಶೀಲಿಸುವ ಮೊದಲು ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ ಇಮೇಲ್ ವಿಳಾಸ ನಮೂದಿಸಿ.",
    confirmationTitle: "ದೂರು ದಾಖಲಾಗಿದೆ ಮತ್ತು ಇಲಾಖೆಗೆ ಕಳುಹಿಸಲಾಗಿದೆ",
    ticketIdLabel: "ಟಿಕೆಟ್ ಸಂಖ್ಯೆ",
    routedDeptLabel: "ನಿಯೋಜಿತ ಪ್ರಾಧಿಕಾರ",
    urgencyLabel: "ತುರ್ತು ಮಟ್ಟ",
    slaCountdownLabel: "SLA ಪರಿಹಾರ ಗಡುವು",
    summaryLabel: "AI ಇಂಗ್ಲಿಷ್ ಸಾರಾಂಶ",
    urgencyReasonLabel: "ಆದ್ಯತೆಯ ಕಾರಣ",
    duplicateWarningTitle: "ಹೋಲುವ ದೂರು ಲಿಂಕ್ ಮಾಡಲಾಗಿದೆ",
    duplicateWarningDesc:
      "ಕಳೆದ 7 ದಿನಗಳಲ್ಲಿ ಇದೇ ಜಿಲ್ಲೆ, ತಾಲ್ಲೂಕು, ಪ್ರದೇಶ ಮತ್ತು ವರ್ಗದಲ್ಲಿ ಬಗೆಹರಿಯದ ದೂರು ದಾಖಲಾಗಿದೆ. ಲಿಂಕ್:",
    affectedCitizensLabel: "ಪರಿಣಾಮಿತ ನಾಗರಿಕರು",
    shareWhatsApp: "WhatsApp ನಲ್ಲಿ ಹಂಚಿಕೊಳ್ಳಿ",
    emailSentNote: "ಸಂಬಂಧಿತ ಇಲಾಖೆ ಅಧಿಕಾರಿಗೆ ಎಚ್ಚರಿಕೆ ಕಳುಹಿಸಲಾಗಿದೆ.",
    emailSimulatedNote: "ಟಿಕೆಟ್ ದಾಖಲಾಗಿದೆ ಮತ್ತು ಅಧಿಸೂಚನೆ ಸಿದ್ಧವಾಗಿದೆ.",
    submitAnother: "ಮತ್ತೊಂದು ದೂರು ಸಲ್ಲಿಸಿ",
    trackerTitle: "ಲೈವ್ ಟಿಕೆಟ್ / ಮೊಬೈಲ್ ಟ್ರ್ಯಾಕರ್",
    trackerDesc:
      "ಪ್ರಸ್ತುತ ಸ್ಥಿತಿ ಮತ್ತು SLA ಪರಿಶೀಲಿಸಲು ಟಿಕೆಟ್ ಸಂಖ್ಯೆ (KA-2026-101) ಅಥವಾ 10-ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ.",
    trackerPlaceholder: "ಟಿಕೆಟ್ ಸಂಖ್ಯೆ ಅಥವಾ ಫೋನ್...",
    trackerSearchBtn: "ಹುಡುಕಿ",
    trackerNotFound: "ಈ ಟಿಕೆಟ್ ಸಂಖ್ಯೆ ಅಥವಾ ಮೊಬೈಲ್‌ಗೆ ಯಾವುದೇ ದೂರು ಕಂಡುಬಂದಿಲ್ಲ.",
    trackerQuickSamples: "ತ್ವರಿತ ಮಾದರಿಗಳು:",
    statusLabel: "ಸ್ಥಿತಿ",
    locationLabel: "ಸ್ಥಳ",
    submittedAtLabel: "ಸಲ್ಲಿಸಿದ ಸಮಯ",
    slaBreachedLabel: "SLA ಮೀರಿದೆ — ಮೇಲ್ದರ್ಜೆಗೇರಿಸಲಾಗಿದೆ",
    adminTitle: "ಅಧಿಕಾರಿ ಪರಿಹಾರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    adminSubtitle:
      "ರಾಜ್ಯವ್ಯಾಪಿ ತುರ್ತು ಆದ್ಯತೆಯ ದೂರುಗಳು, ಫೋಟೋ ಪರಿಶೀಲನೆ, ಲೈವ್ SLA ಟೈಮರ್ ಮತ್ತು ಒನ್-ಕ್ಲಿಕ್ ಸ್ಥಿತಿ ನವೀಕರಣ.",
    filterDistrictAll: "ಎಲ್ಲಾ 31 ಜಿಲ್ಲೆಗಳು",
    filterCategoryAll: "ಎಲ್ಲಾ ವರ್ಗಗಳು",
    filterUrgencyAll: "ಎಲ್ಲಾ ತುರ್ತು ಮಟ್ಟಗಳು",
    filterAreaAll: "ಎಲ್ಲಾ ಪ್ರದೇಶಗಳು (ನಗರ & ಗ್ರಾಮೀಣ)",
    filterSearchPlaceholder: "ಟಿಕೆಟ್ ಸಂಖ್ಯೆ, ಫೋನ್, ತಾಲ್ಲೂಕು ಅಥವಾ ಸಾರಾಂಶ ಹುಡುಕಿ...",
    inspectPhotosBtn: "ಫೋಟೋ ನೋಡಿ",
    generateBriefBtn: "AI ಕಾರ್ಯ ಯೋಜನೆ ಮತ್ತು ಉತ್ತರ",
    generatingBriefBtn: "ಯೋಜನೆ ರಚಿಸಲಾಗುತ್ತಿದೆ...",
    actionChecklistTitle: "ಎಂಜಿನಿಯರ್ 3-ಹಂತದ ಕ್ಷೇತ್ರ ಪರಿಶೀಲನಾ ಪಟ್ಟಿ",
    localizedReplyTitle: "ನಾಗರಿಕರಿಗೆ ಸ್ಥಿತಿ ಸಂದೇಶ (ಮೂಲ ಭಾಷೆಯಲ್ಲಿ)",
    copyReplyBtn: "ಸಂದೇಶ ನಕಲಿಸಿ",
    copiedLabel: "ನಕಲಿಸಲಾಗಿದೆ!",
    noTicketsMatch: "ಆಯ್ಕೆ ಮಾಡಿದ ಫಿಲ್ಟರ್‌ಗಳಿಗೆ ಯಾವುದೇ ದೂರುಗಳಿಲ್ಲ.",
    analyticsTitle: "ಕರ್ನಾಟಕ ಆಡಳಿತ ಮತ್ತು SLA ವಿಶ್ಲೇಷಣೆ",
    analyticsSubtitle:
      "ದೂರಿನ ವರ್ಗ, ನಗರ vs ಗ್ರಾಮೀಣ ವಿಭಜನೆ, ಪ್ರಮುಖ ಜಿಲ್ಲೆಗಳು/ತಾಲ್ಲೂಕುಗಳು ಮತ್ತು SLA ಕಾರ್ಯಕ್ಷಮತೆ.",
    kpiTotal: "ಒಟ್ಟು ದೂರುಗಳು",
    kpiHighActive: "ಸಕ್ರಿಯ ತುರ್ತು ದೂರುಗಳು",
    kpiEscalated: "ಮೇಲ್ದರ್ಜೆಗೇರಿದ (SLA ಮೀರಿದ)",
    kpiResolutionRate: "ಪರಿಹಾರ ದರ",
    chartCategoryTitle: "ವರ್ಗಾವಾರು ದೂರುಗಳು",
    chartDistrictsTitle: "ಪ್ರಮುಖ ಜಿಲ್ಲೆಗಳು ಮತ್ತು ತಾಲ್ಲೂಕುಗಳು",
    chartAreaBreakdownTitle: "ನಗರ vs ಗ್ರಾಮೀಣ ವಿಭಜನೆ",
    leaderboardTitle: "ವರ್ಗಾವಾರು SLA ಕಾರ್ಯಕ್ಷಮತೆ ಪಟ್ಟಿ",
    colCategory: "ವರ್ಗ",
    colTickets: "ಒಟ್ಟು ಟಿಕೆಟ್‌ಗಳು",
    colResolved: "ಪರಿಹರಿಸಲಾದವು",
    colSlaCompliance: "SLA ಪಾಲನೆ",
    colHighUrgency: "ಸಕ್ರಿಯ ಹೆಚ್ಚಿನ ತುರ್ತು",
    settingsTitle: "Gemini API ಕೀ (ಐಚ್ಛಿಕ)",
    settingsDesc:
      "ಲೈವ್ ಪಠ್ಯ ಮತ್ತು ಫೋಟೋ AI ವಿಶ್ಲೇಷಣೆಗಾಗಿ ನಿಮ್ಮ API ಕೀ ಸೇರಿಸಿ, ಅಥವಾ ಆಫ್‌ಲೈನ್ ವರ್ಗೀಕರಣಕ್ಕಾಗಿ ಖಾಲಿ ಬಿಡಿ.",
    geminiKeyLabel: "Gemini API ಕೀ",
    saveKeyBtn: "ಉಳಿಸಿ",
    clearKeyBtn: "ತೆರವುಗೊಳಿಸಿ",
    categories: {
      Road: "ರಸ್ತೆ",
      Transport: "ಸಾರಿಗೆ",
      Water: "ನೀರು",
      Electricity: "ವಿದ್ಯುತ್",
      Drainage: "ಚರಂಡಿ",
      Garbage: "ಕಸ",
    },
    urgencies: {
      High: "ಹೆಚ್ಚಿನ ತುರ್ತು",
      Medium: "ಮಧ್ಯಮ",
      Low: "ಕಡಿಮೆ",
    },
    statuses: {
      Open: "ತೆರೆದಿದೆ",
      "In Progress": "ಪ್ರಗತಿಯಲ್ಲಿದೆ",
      Resolved: "ಪರಿಹರಿಸಲಾಗಿದೆ",
      Cancelled: "ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ",
      Escalated: "ಮೇಲ್ದರ್ಜೆಗೇರಿಸಲಾಗಿದೆ",
    },
    areas: {
      Urban: "ನಗರ (Urban)",
      Rural: "ಗ್ರಾಮೀಣ (Rural)",
    },
  },
  hi: {
    appTitle: "AnushPath",
    appSubtitle: "कर्नाटक डिजिटल शासन एवं जन शिकायत मंच",
    navPortal: "नागरिक पोर्टल",
    navAdmin: "अधिकारी डैशबोर्ड",
    navAnalytics: "शासन विश्लेषण",
    modeBadgeLocal: "लोकल डेमो DB",
    modeBadgeSupabase: "Supabase लाइव",
    aiBadgeGemini: "Gemini AI सक्रिय",
    aiBadgeFallback: "ऑफलाइन स्मार्ट ट्रायज",
    heroTitle: "पूरे कर्नाटक में कोई भी नागरिक समस्या दर्ज करें",
    heroDesc:
      "सभी 31 जिलों, तालुकों, शहरी वार्डों और ग्रामीण ग्राम पंचायतों की सेवा। अंग्रेजी, कन्नड़ या हिंदी में लिखें/बोलें और 3 फ़ोटो तक अपलोड करें।",
    formTitle: "नई शिकायत दर्ज करें",
    citizenNameLabel: "पूरा नाम",
    citizenNamePlaceholder: "उदा., रमेश शेनॉय",
    citizenEmailLabel: "ईमेल आईडी",
    citizenPhoneLabel: "मोबाइल नंबर (+91)",
    citizenPhonePlaceholder: "10-अंकीय मोबाइल नंबर",
    districtLabel: "जिला (कर्नाटक)",
    talukLabel: "तालुक",
    areaTypeLabel: "क्षेत्र प्रकार",
    areaUrbanDesc: "नगर निगम / नगर पालिका / वार्ड",
    areaRuralDesc: "ग्राम पंचायत / गाँव",
    localityLabel: "इलाका / वार्ड / गाँव का नाम (वैकल्पिक)",
    localityPlaceholder: "उदा., हंपनकट्टा / बी.सी. रोड / जयनगर",
    categoryLabel: "शिकायत शीर्षक (श्रेणी)",
    descriptionLabel: "शिकायत विवरण",
    descriptionPlaceholder:
      "समस्या का स्पष्ट विवरण लिखें (स्थान चिह्न, गंभीरता, अवधि)...",
    photosLabel: "फ़ोटो प्रमाण (वैकल्पिक, अधिकतम 3 फ़ोटो)",
    photosHint: "JPG, PNG, या WebP चित्र यहाँ ड्रॉप करें या चुनें",
    photosLimitNote: "अधिकतम 3 फ़ोटो संलग्न किए जा सकते हैं।",
    voiceStart: "बोलें",
    voiceStop: "रोकें",
    voiceListening: "सुन रहा है...",
    voiceUnsupported:
      "इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है। कृपया टाइप करें।",
    submitBtn: "सबमिट करें और AI ट्रायज",
    submittingBtn: "AI पाठ और फ़ोटो विश्लेषण जारी...",
    verifyBtn: "विवरण सत्यापित करें और औपचारिक पत्र बनाएँ",
    verifyingBtn: "AI क्रॉस-सत्यापन जारी...",
    step2Title: "चरण 2: AI सत्यापन और औपचारिक शिकायत पत्र",
    step2Subtitle:
      "औपचारिक शिकायत पत्र तैयार करने से पहले AI आपके शिकायत पाठ और संलग्न फ़ोटो का चयनित विभाग से मिलान करता है।",
    step2WaitingDesc:
      "ऊपर दिया गया फ़ॉर्म भरें और AI सत्यापन व औपचारिक पत्र अनलॉक करने के लिए \"विवरण सत्यापित करें और औपचारिक पत्र बनाएँ\" पर क्लिक करें।",
    invalidTitle: "अमान्य (INVALID) — विभाग / प्रमाण बेमेल",
    suggestedDeptLabel: "सुझाया गया विभाग",
    switchAndReverifyBtn: "सुझाए गए विभाग पर स्विच करें और पुनः सत्यापित करें",
    lockedNotice:
      "विभाग और प्रमाण का सही मिलान स्वीकृत होने तक औपचारिक पत्र और अंतिम सबमिशन लॉक रहेंगे।",
    approvedTitle: "स्वीकृत (APPROVED) — विवरण और विभाग सत्यापित",
    formalLetterLabel: "स्वतः भरा हुआ औपचारिक नागरिक शिकायत पत्र",
    formalLetterHint:
      "अधिकारी डैशबोर्ड पर सबमिट करने से पहले नीचे दिए गए पत्र की समीक्षा करें।",
    finalSubmitBtn: "स्वीकृत करें और अधिकारी डैशबोर्ड पर शिकायत सबमिट करें",
    finalSubmittingBtn: "सत्यापित शिकायत सबमिट हो रही है...",
    viewOnDashboardBtn: "अधिकारी डैशबोर्ड पर टिकट देखें",
    officerLetterTitle: "सत्यापित औपचारिक शिकायत पत्र",
    requiredError:
      "कृपया पूरा नाम, ईमेल आईडी, फ़ोन नंबर, स्थान, श्रेणी और विवरण भरें।",
    invalidPhoneError: "कृपया एक मान्य 10-अंकीय भारतीय मोबाइल नंबर दर्ज करें।",
    invalidEmailError: "सत्यापन से पहले कृपया एक मान्य ईमेल आईडी दर्ज करें।",
    confirmationTitle: "शिकायत दर्ज और रूट की गई",
    ticketIdLabel: "टिकट आईडी",
    routedDeptLabel: "आवंटित प्राधिकरण",
    urgencyLabel: "तात्कालिकता",
    slaCountdownLabel: "SLA समाधान टाइमर",
    summaryLabel: "AI अंग्रेजी सारांश",
    urgencyReasonLabel: "प्राथमिकता कारण",
    duplicateWarningTitle: "समान शिकायत लिंक की गई",
    duplicateWarningDesc:
      "पिछले 7 दिनों में इसी जिले, तालुक, क्षेत्र और श्रेणी में एक अनसुलझी शिकायत दर्ज हुई थी। लिंक:",
    affectedCitizensLabel: "प्रभावित नागरिक",
    shareWhatsApp: "WhatsApp पर साझा करें",
    emailSentNote: "संबंधित विभाग अधिकारी को अलर्ट भेजा गया है।",
    emailSimulatedNote: "टिकट दर्ज और सूचना कतारबद्ध है।",
    submitAnother: "एक और शिकायत दर्ज करें",
    trackerTitle: "लाइव टिकट / फ़ोन ट्रैकर",
    trackerDesc:
      "लाइव स्थिति और SLA देखने के लिए टिकट आईडी (KA-2026-101) या 10-अंकीय फ़ोन नंबर खोजें।",
    trackerPlaceholder: "टिकट आईडी या फ़ोन नंबर...",
    trackerSearchBtn: "खोजें",
    trackerNotFound: "इस टिकट आईडी या फ़ोन नंबर से कोई शिकायत नहीं मिली।",
    trackerQuickSamples: "त्वरित नमूने:",
    statusLabel: "स्थिति",
    locationLabel: "स्थान",
    submittedAtLabel: "दर्ज समय",
    slaBreachedLabel: "SLA उल्लंघन — एस्केलेटेड",
    adminTitle: "अधिकारी समाधान डैशबोर्ड",
    adminSubtitle:
      "राज्यव्यापी प्राथमिकता कतार, फ़ोटो निरीक्षण, लाइव SLA टाइमर और वन-क्लिक स्थिति अपडेट।",
    filterDistrictAll: "सभी 31 जिले",
    filterCategoryAll: "सभी श्रेणियाँ",
    filterUrgencyAll: "सभी प्राथमिकताएँ",
    filterAreaAll: "सभी क्षेत्र (शहरी व ग्रामीण)",
    filterSearchPlaceholder: "टिकट आईडी, फ़ोन, तालुक या सारांश खोजें...",
    inspectPhotosBtn: "फ़ोटो देखें",
    generateBriefBtn: "AI एक्शन ब्रीफ और उत्तर",
    generatingBriefBtn: "ब्रीफ तैयार हो रहा है...",
    actionChecklistTitle: "इंजीनियर 3-चरणीय फील्ड चेकलिस्ट",
    localizedReplyTitle: "नागरिक स्थिति संदेश (मूल भाषा में)",
    copyReplyBtn: "संदेश कॉपी करें",
    copiedLabel: "कॉपी हो गया!",
    noTicketsMatch: "चयनित फ़िल्टर से कोई शिकायत मेल नहीं खाती।",
    analyticsTitle: "कर्नाटक शासन एवं SLA विश्लेषण",
    analyticsSubtitle:
      "शिकायत श्रेणी, शहरी बनाम ग्रामीण विभाजन, शीर्ष जिले/तालुक और SLA प्रदर्शन।",
    kpiTotal: "कुल शिकायतें",
    kpiHighActive: "सक्रिय उच्च-तात्कालिकता",
    kpiEscalated: "एस्केलेटेड (SLA उल्लंघन)",
    kpiResolutionRate: "समाधान दर",
    chartCategoryTitle: "शिकायत श्रेणी के अनुसार",
    chartDistrictsTitle: "शीर्ष जिले और तालुक",
    chartAreaBreakdownTitle: "शहरी बनाम ग्रामीण विभाजन",
    leaderboardTitle: "श्रेणी SLA प्रदर्शन लीडरबोर्ड",
    colCategory: "श्रेणी",
    colTickets: "कुल टिकट",
    colResolved: "हल किए गए",
    colSlaCompliance: "SLA अनुपालन",
    colHighUrgency: "सक्रिय उच्च प्राथमिकता",
    settingsTitle: "Gemini API कुंजी (वैकल्पिक)",
    settingsDesc:
      "लाइव पाठ + फ़ोटो AI ट्रायज के लिए अपनी API कुंजी जोड़ें, या ऑफलाइन वर्गीकरण के लिए खाली छोड़ें।",
    geminiKeyLabel: "Gemini API कुंजी",
    saveKeyBtn: "सहेजें",
    clearKeyBtn: "हटाएँ",
    categories: {
      Road: "सड़क (Road)",
      Transport: "परिवहन (Transport)",
      Water: "जल (Water)",
      Electricity: "बिजली (Electricity)",
      Drainage: "नाली (Drainage)",
      Garbage: "कचरा (Garbage)",
    },
    urgencies: {
      High: "उच्च",
      Medium: "मध्यम",
      Low: "निम्न",
    },
    statuses: {
      Open: "खुला",
      "In Progress": "प्रगति पर",
      Resolved: "हल किया गया",
      Cancelled: "रद्द किया गया",
      Escalated: "एस्केलेटेड",
    },
    areas: {
      Urban: "शहरी (Urban)",
      Rural: "ग्रामीण (Rural)",
    },
  },
};
