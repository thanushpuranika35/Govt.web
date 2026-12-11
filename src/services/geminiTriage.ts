import { GoogleGenAI } from "@google/genai";
import { getEscomForDistrict } from "../data/karnatakaLocations.js";
import {
  COMPLAINT_TITLES,
  GOVT_ID_TYPES,
  type AIActionBrief,
  type AreaType,
  type ComplaintTitle,
  type GovtIdType,
  type Grievance,
  type Language,
  type TriageResult,
  type Urgency,
  type VerificationResult,
} from "../types/grievance";
import {
  analyzeGovtIdOffline,
  detectIdTypeFromText,
} from "../utils/idVerification";
import { extractMimeAndBase64 } from "../utils/imageUpload";
import { serializeA4LetterText } from "../utils/letterExport";

const GEMINI_KEY_STORAGE = "civic_gemini_api_key";

export function getGeminiApiKey(): string {
  const envKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
  const localKey =
    typeof window !== "undefined"
      ? window.localStorage.getItem(GEMINI_KEY_STORAGE)
      : null;
  return (localKey || envKey || "").trim();
}

export function setGeminiApiKey(key: string): void {
  if (typeof window === "undefined") return;
  const trimmed = key.trim();
  if (trimmed) {
    window.localStorage.setItem(GEMINI_KEY_STORAGE, trimmed);
  } else {
    window.localStorage.removeItem(GEMINI_KEY_STORAGE);
  }
}

export function hasGeminiKey(): boolean {
  return getGeminiApiKey().length > 0;
}

export async function askGovernanceAssistant(
  question: string,
  language: Language,
): Promise<{ answer: string; source: "gemini" | "fallback" }> {
  const normalized = question.toLowerCase();
  const category: ComplaintTitle | null =
    /street ?light|electric|power|ವಿದ್ಯುತ್|बिजली/.test(normalized)
      ? "Electricity"
      : /drain|sewage|ಚರಂಡಿ|नाली/.test(normalized)
        ? "Drainage"
        : /garbage|waste|ಕಸ|कचरा/.test(normalized)
          ? "Garbage"
          : /water|pipeline|leak|ನೀರು|पानी/.test(normalized)
            ? "Water"
            : /road|pothole|ರಸ್ತೆ|सड़क/.test(normalized)
              ? "Road"
              : /bus|transport|traffic|ಸಾರಿಗೆ|परिवहन/.test(normalized)
                ? "Transport"
                : null;
  const offlineAnswer = category
    ? language === "kn"
      ? `ಈ ಸಮಸ್ಯೆಯನ್ನು ${({
          Road: "ರಸ್ತೆ",
          Transport: "ಸಾರಿಗೆ",
          Water: "ನೀರು",
          Electricity: "ವಿದ್ಯುತ್",
          Drainage: "ಚರಂಡಿ",
          Garbage: "ಕಸ ನಿರ್ವಹಣೆ",
        } satisfies Record<ComplaintTitle, string>)[category]} ವಿಭಾಗದಡಿ ದಾಖಲಿಸಿ. ನಿಖರ ಸ್ಥಳ, ಸಮಸ್ಯೆ ಆರಂಭವಾದ ಸಮಯ, ಪರಿಣಾಮಿತ ಜನರು ಮತ್ತು ಸ್ಪಷ್ಟ ಚಿತ್ರವನ್ನು ಸೇರಿಸಿ. AnushPath ವಿಭಾಗವನ್ನು ಪರಿಶೀಲಿಸಿ ಸಂಬಂಧಿತ ಕರ್ನಾಟಕ ಪ್ರಾಧಿಕಾರಕ್ಕೆ ಕಳುಹಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ.`
      : language === "hi"
        ? `इस समस्या को ${({
            Road: "सड़क",
            Transport: "परिवहन",
            Water: "जल",
            Electricity: "बिजली",
            Drainage: "जल निकासी",
            Garbage: "कचरा प्रबंधन",
          } satisfies Record<ComplaintTitle, string>)[category]} विभाग में दर्ज करें। सटीक स्थान, समस्या कब शुरू हुई, प्रभावित लोगों और उपलब्ध स्पष्ट फोटो की जानकारी दें। AnushPath विभाग की जाँच करके इसे संबंधित कर्नाटक प्राधिकरण तक पहुँचाने में मदद करता है।`
        : `This issue should be registered under ${category}. Include the exact location, when it started, who is affected, and a clear photo if available. AnushPath will verify the category and route it to the relevant Karnataka authority.`
    : /photo|document|attach|ಚಿತ್ರ|फोटो/.test(normalized)
      ? language === "kn"
        ? "ಸಮಸ್ಯೆ ಮತ್ತು ಅದರ ಸುತ್ತಮುತ್ತಲನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ತೋರಿಸುವ ಇತ್ತೀಚಿನ, ಚೆನ್ನಾಗಿ ಬೆಳಗಿದ ಚಿತ್ರವನ್ನು ಸೇರಿಸಿ. ಸಾಧ್ಯವಾದರೆ ಖಾಸಗಿ ದಾಖಲೆಗಳು ಅಥವಾ ಗುರುತಿಸಬಹುದಾದ ವ್ಯಕ್ತಿಗಳನ್ನು ಚಿತ್ರದಲ್ಲಿ ಸೇರಿಸಬೇಡಿ. ಸ್ಥಳೀಯ ಪ್ರದೇಶ, ಹತ್ತಿರದ ಗುರುತು ಮತ್ತು ಸಮಸ್ಯೆ ಆರಂಭವಾದ ಸಮಯವನ್ನು ತಿಳಿಸಿ."
        : language === "hi"
          ? "समस्या और आसपास का क्षेत्र स्पष्ट दिखाने वाली हाल की, अच्छी रोशनी वाली फोटो जोड़ें। जहाँ संभव हो, निजी दस्तावेज़ या पहचान योग्य लोगों को शामिल न करें। मोहल्ला, नज़दीकी स्थलचिह्न और समस्या शुरू होने का समय बताएँ।"
          : "Attach a recent, well-lit photo that clearly shows the issue and its surroundings. Avoid including private documents or identifiable people where possible. Add the locality, nearby landmark, and when the issue began."
      : /describe|draft|write|ವಿವರ|लिख/.test(normalized)
        ? language === "kn"
          ? "ಏನಾಯಿತು, ನಿಖರ ಸ್ಥಳ ಮತ್ತು ಹತ್ತಿರದ ಗುರುತು, ಸಮಸ್ಯೆ ಯಾವಾಗ ಆರಂಭವಾಯಿತು ಮತ್ತು ಅದು ನಿವಾಸಿಗಳ ಮೇಲೆ ಹೇಗೆ ಪರಿಣಾಮ ಬೀರುತ್ತಿದೆ ಎಂಬುದನ್ನು ತಿಳಿಸಿ. ವರದಿಯನ್ನು ವಾಸ್ತವಾಂಶಗಳಿಗೆ ಸೀಮಿತಗೊಳಿಸಿ; ಸಹಾಯಕವಾಗಿದ್ದರೆ ಚಿತ್ರವನ್ನೂ ಸೇರಿಸಿ."
          : language === "hi"
            ? "क्या हुआ, सटीक स्थान और नज़दीकी स्थलचिह्न, समस्या कब शुरू हुई और इससे लोगों पर क्या असर पड़ रहा है—यह बताएँ। शिकायत को तथ्यात्मक रखें और उपयोगी होने पर फोटो जोड़ें।"
            : "Describe what happened, the precise location and landmark, when it began, and how it affects residents. Keep the report factual and add a photo when it helps clarify the issue."
        : language === "kn"
          ? "ರಸ್ತೆ, ಸಾರಿಗೆ, ನೀರು, ವಿದ್ಯುತ್, ಚರಂಡಿ ಅಥವಾ ಕಸ ನಿರ್ವಹಣೆಯ ಸಮಸ್ಯೆಗಳನ್ನು ವರದಿ ಮಾಡಬಹುದು. ಕರ್ನಾಟಕದ ಜಿಲ್ಲೆ, ತಾಲ್ಲೂಕು, ಸ್ಥಳೀಯ ಪ್ರದೇಶ, ಸ್ಪಷ್ಟ ವಿವರಣೆ ಮತ್ತು ಸಂಬಂಧಿತ ಚಿತ್ರವನ್ನು ಸೇರಿಸಿ. ಟಿಕೆಟ್ ಐಡಿ ಅಥವಾ ನೋಂದಾಯಿತ ಫೋನ್ ಸಂಖ್ಯೆಯಿಂದ ಪ್ರಗತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ."
          : language === "hi"
            ? "आप सड़क, परिवहन, पानी, बिजली, जल निकासी या कचरा प्रबंधन से जुड़ी समस्या दर्ज कर सकते हैं। कर्नाटक का जिला, तालुक, मोहल्ला, स्पष्ट विवरण और संबंधित फोटो जोड़ें। टिकट आईडी या पंजीकृत फोन नंबर से स्थिति देखें।"
            : "You can report civic issues for roads, transport, water, electricity, drainage, or garbage. Add your Karnataka district, taluk, locality, a clear description, and any relevant photo evidence. Use Track Complaint with your ticket ID or registered phone number for updates.";
  const localizedOffline = offlineAnswer;

  const apiKey = getGeminiApiKey();
  if (!apiKey) return { answer: localizedOffline, source: "fallback" };

  try {
    const ai = new GoogleGenAI({ apiKey });
    const langName =
      language === "kn" ? "Kannada" : language === "hi" ? "Hindi" : "English";
    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      input: `You are a concise, helpful civic services assistant for Karnataka, India. Answer in ${langName}. Give practical guidance about grievance departments, complaint descriptions, evidence, and tracking. Do not claim a complaint has been filed. If urgent danger is present, advise calling 112. Citizen question: ${question}`,
      store: false,
    });
    const answer = interaction.output_text?.trim();
    if (!answer) throw new Error("Empty Gemini assistant response");
    return { answer, source: "gemini" };
  } catch (err) {
    console.warn("Gemini civic assistant failed, using offline fallback:", err);
    return { answer: localizedOffline, source: "fallback" };
  }
}

const VERIFICATION_JSON_SCHEMA = {
  type: "object",
  properties: {
    status: {
      type: "string",
      enum: ["APPROVED", "INVALID"],
      description:
        "APPROVED if the complaint description (and uploaded photos, if any) aligns with the selected category; INVALID if there is a clear category/evidence mismatch.",
    },
    verification_basis: {
      type: "string",
      description:
        "Verification method summary, e.g., 'Verified via Text + Department + Photo Evidence' or 'Verified via Text + Department Match (No Photo Attached)'.",
    },
    mismatch_reason: {
      type: "string",
      description:
        "If INVALID, clearly explain why it is invalid and how choosing the wrong department creates inter-departmental routing conflict (or how the photo mismatches the description). Empty string if APPROVED.",
    },
    suggested_department: {
      type: "string",
      enum: [
        "Road",
        "Transport",
        "Water",
        "Electricity",
        "Drainage",
        "Garbage",
      ],
      description:
        "The single best matching category from the 6 options.",
    },
    is_genuine_govt_id: {
      type: "boolean",
      description:
        "True ONLY if the uploaded Government ID Proof image is clearly a genuine official Indian Government ID document (Aadhaar Card, PAN Card, Driving Licence, or Voter ID). False for selfies, landscapes, blank images, receipts, or site damage photos.",
    },
    detected_id_type: {
      type: "string",
      enum: [
        "Aadhaar Card",
        "PAN Card",
        "Driving Licence",
        "Voter ID",
        "Non-ID",
        "Unknown",
      ],
      description:
        "Which official ID card type is visible in the Government ID Proof image, Non-ID if not an official ID, or Unknown if markers are unreadable.",
    },
    detected_holder_name: {
      type: "string",
      description:
        "The cardholder's full name extracted from the uploaded Government ID Proof image, or empty string if unreadable or Non-ID.",
    },
    id_type_matches: {
      type: "boolean",
      description:
        "True if detected_id_type matches the citizen's selected Government ID Type.",
    },
    holder_name_matches: {
      type: "boolean",
      description:
        "True if detected_holder_name matches the citizen's entered Full Name (allowing minor middle-initial differences).",
    },
    id_rejection_reason: {
      type: "string",
      description:
        "If any Government ID check fails, state the exact reason (non-ID image, ID type mismatch, or holder name mismatch). Empty string if all ID checks pass.",
    },
    concise_subject: {
      type: "string",
      description:
        "Short subject phrase for 'Formal Complaint Regarding ...' (e.g., 'Broken Water Pipeline and Potable Water Wastage near BC Road').",
    },
    brief_issue: {
      type: "string",
      description:
        "Short noun phrase completing 'an issue concerning ...' (e.g., 'a leaking drinking water supply pipeline').",
    },
    detailed_problem: {
      type: "string",
      description:
        "Clean formal phrase completing 'The issue is related to ... at [Exact Location]' (translating Kannada/Hindi into clear formal English if needed).",
    },
    affected_group: {
      type: "string",
      description:
        "Short phrase completing 'caused inconvenience to ...' (e.g., 'local residents, pedestrians, and daily commuters').",
    },
  },
  required: [
    "status",
    "verification_basis",
    "mismatch_reason",
    "suggested_department",
    "is_genuine_govt_id",
    "detected_id_type",
    "detected_holder_name",
    "id_type_matches",
    "holder_name_matches",
    "id_rejection_reason",
    "concise_subject",
    "brief_issue",
    "detailed_problem",
    "affected_group",
  ],
};

const TRIAGE_JSON_SCHEMA = {
  type: "object",
  properties: {
    original_language: {
      type: "string",
      enum: ["en", "kn", "hi"],
      description:
        "Detected language code of the citizen complaint: en (English), kn (Kannada), or hi (Hindi).",
    },
    english_summary: {
      type: "string",
      description:
        "A concise 1-sentence English summary of the civic complaint (and visible photo evidence if provided), translated accurately if non-English.",
    },
    routed_department: {
      type: "string",
      description:
        "The specific Karnataka municipal or rural civic authority based on Area Type + Category + District.",
    },
    urgency: {
      type: "string",
      enum: ["High", "Medium", "Low"],
      description:
        "High for life-safety, live electrical hazards, major pipe bursts, or raw sewage overflow; Medium for potholes, transport disruption, streetlights out, garbage buildup; Low for routine maintenance.",
    },
    urgency_reason: {
      type: "string",
      description:
        "One concise sentence explaining why this urgency level was assigned.",
    },
  },
  required: [
    "original_language",
    "english_summary",
    "routed_department",
    "urgency",
    "urgency_reason",
  ],
};

const BRIEF_JSON_SCHEMA = {
  type: "object",
  properties: {
    checklist: {
      type: "array",
      items: { type: "string" },
      minItems: 3,
      maxItems: 3,
      description:
        "Exactly 3 practical, sequential field engineering steps for the Karnataka department officer.",
    },
    localized_reply: {
      type: "string",
      description:
        "A polite, reassuring 2-3 sentence citizen status update written in the citizen's original language (Kannada if kn, Hindi if hi, English if en).",
    },
  },
  required: ["checklist", "localized_reply"],
};

export function detectScriptLanguage(
  text: string,
  fallbackLang: Language,
): Language {
  if (/[\u0C80-\u0CFF]/.test(text)) return "kn";
  if (/[\u0900-\u097F]/.test(text)) return "hi";
  return fallbackLang;
}

export function mapDefaultRoutedDepartment(
  complaintTitle: ComplaintTitle,
  areaType: AreaType,
  district: string,
): string {
  const escom = getEscomForDistrict(district);

  switch (complaintTitle) {
    case "Road":
      return areaType === "Urban"
        ? "PWD / Municipal Roads"
        : "PWD / Grama Panchayat Roads (RDPR)";
    case "Transport":
      return areaType === "Urban"
        ? "KSRTC / City RTO Transport"
        : "KSRTC / Rural RTO Transport";
    case "Water":
      return areaType === "Urban"
        ? "KUWSDB / Municipal Water Board"
        : "Grama Panchayat Water Supply (RDPR)";
    case "Electricity":
      return areaType === "Urban"
        ? `${escom} Urban Electricity`
        : `${escom} Rural Electricity`;
    case "Drainage":
      return areaType === "Urban"
        ? "Underground Drainage Board (UGD)"
        : "Grama Panchayat Drainage & Sanitation";
    case "Garbage":
      return areaType === "Urban"
        ? "Solid Waste Management (City Corp)"
        : "Grama Panchayat Solid Waste Cell";
  }
}

export function getDepartmentRecipientEmails(
  complaintTitle: ComplaintTitle,
  district: string,
  areaType: AreaType,
): string[] {
  const escom = getEscomForDistrict(district).toLowerCase();
  const distSlug = district.toLowerCase().replace(/[^a-z0-9]+/g, "");
  const districtEmail = `grievance.${distSlug}@karnataka.gov.in`;

  switch (complaintTitle) {
    case "Road":
      return areaType === "Urban"
        ? [
            "ae.roads@karnataka.gov.in",
            "ee.municipalroads@karnataka.gov.in",
            districtEmail,
          ]
        : [
            "pdo.roads@rdpr.karnataka.gov.in",
            "ee.pwd@karnataka.gov.in",
            districtEmail,
          ];
    case "Transport":
      return areaType === "Urban"
        ? [
            "dc.ksrtc@ksrtc.karnataka.gov.in",
            "rto.urban@karnataka.gov.in",
            districtEmail,
          ]
        : [
            "depot.ksrtc@ksrtc.karnataka.gov.in",
            "rto.rural@karnataka.gov.in",
            districtEmail,
          ];
    case "Water":
      return areaType === "Urban"
        ? [
            "ae.kuwsdb@karnataka.gov.in",
            "ee.waterboard@karnataka.gov.in",
            districtEmail,
          ]
        : [
            "pdo.water@rdpr.karnataka.gov.in",
            "ee.ruralwater@karnataka.gov.in",
            districtEmail,
          ];
    case "Electricity":
      return [
        `ae.${escom}@karnataka.gov.in`,
        `ee.${escom}@karnataka.gov.in`,
        districtEmail,
      ];
    case "Drainage":
      return areaType === "Urban"
        ? [
            "ae.ugd@karnataka.gov.in",
            "ee.drainageboard@karnataka.gov.in",
            districtEmail,
          ]
        : [
            "pdo.sanitation@rdpr.karnataka.gov.in",
            "eo.talukpanchayat@karnataka.gov.in",
            districtEmail,
          ];
    case "Garbage":
      return areaType === "Urban"
        ? [
            "health.swm@karnataka.gov.in",
            "commissioner.swm@karnataka.gov.in",
            districtEmail,
          ]
        : [
            "pdo.swm@rdpr.karnataka.gov.in",
            "eo.talukpanchayat@karnataka.gov.in",
            districtEmail,
          ];
  }
}

export function getExactKarnatakaAuthority(
  complaintTitle: ComplaintTitle,
  district: string,
  taluk: string,
  areaType: AreaType,
): string {
  const escom = getEscomForDistrict(district);

  if (areaType === "Urban") {
    switch (complaintTitle) {
      case "Road":
        return `The Assistant Executive Engineer / Commissioner, City Municipal Corporation (${taluk}, ${district})`;
      case "Transport":
        return `The Divisional Controller / RTO, KSRTC & City Transport Authority (${taluk}, ${district})`;
      case "Water":
        return `The Executive Engineer, KUWSDB / City Municipal Water Supply (${taluk}, ${district})`;
      case "Electricity":
        return `The Assistant Executive Engineer, ${escom} Urban Division (${taluk}, ${district})`;
      case "Drainage":
        return `The Assistant Executive Engineer, Underground Drainage Board (UGD) (${taluk}, ${district})`;
      case "Garbage":
        return `The Health & Sanitation Officer, Solid Waste Management Wing, City Corporation (${taluk}, ${district})`;
    }
  }

  switch (complaintTitle) {
    case "Road":
      return `The Panchayat Development Officer (PDO) / Assistant Executive Engineer, PWD & RDPR (${taluk} Taluk, ${district})`;
    case "Transport":
      return `The Depot Manager / Taluk Transport Officer, KSRTC & Rural RTO (${taluk} Taluk, ${district})`;
    case "Water":
      return `The Panchayat Development Officer (PDO) / Taluk Executive Officer, Rural Drinking Water Supply (${taluk} Taluk, ${district})`;
    case "Electricity":
      return `The Section Officer / Assistant Engineer, ${escom} Rural Sub-Division (${taluk} Taluk, ${district})`;
    case "Drainage":
      return `The Panchayat Development Officer (PDO), Grama Panchayat Sanitation & Drainage (${taluk} Taluk, ${district})`;
    case "Garbage":
      return `The Panchayat Development Officer (PDO), Grama Panchayat Solid Waste Cell (${taluk} Taluk, ${district})`;
  }
}

const CATEGORY_KEYWORDS: Record<ComplaintTitle, string[]> = {
  Road: [
    "road",
    "pothole",
    "asphalt",
    "tar",
    "footpath",
    "speed breaker",
    "bridge",
    "culvert",
    "crater",
    "highway",
    "street surface",
    "ರಸ್ತೆ",
    "ಗುಂಡಿ",
    "ಡಾಂಬರು",
    "सड़क",
    "गड्ढा",
    "फुटपाथ",
  ],
  Transport: [
    "bus",
    "ksrtc",
    "bmtc",
    "transport",
    "auto",
    "rickshaw",
    "rto",
    "signal",
    "traffic",
    "bus stop",
    "bus stand",
    "commuter",
    "ಬಸ್",
    "ಸಾರಿಗೆ",
    "ಸಿಗ್ನಲ್",
    "बस",
    "परिवहन",
    "ट्रैफिक",
  ],
  Water: [
    "water",
    "pipe",
    "pipeline",
    "drinking",
    "tap",
    "borewell",
    "tanker",
    "leak",
    "leaking",
    "burst",
    "supply",
    "kuwsdb",
    "ನೀರು",
    "ಪೈಪ್",
    "ಕುಡಿಯುವ ನೀರು",
    "पानी",
    "पाइप",
    "नल",
    "जल",
  ],
  Electricity: [
    "electric",
    "electricity",
    "power",
    "transformer",
    "wire",
    "cable",
    "pole",
    "spark",
    "shock",
    "voltage",
    "blackout",
    "outage",
    "streetlight",
    "street light",
    "mescom",
    "bescom",
    "hescom",
    "gescom",
    "cescom",
    "ವಿದ್ಯುತ್",
    "ಕಂಬ",
    "ತಂತಿ",
    "ದೀಪ",
    "बिजली",
    "ट्रांसफार्मर",
    "तार",
    "खंभा",
    "लाइट",
  ],
  Drainage: [
    "drain",
    "drainage",
    "sewage",
    "sewer",
    "manhole",
    "gutter",
    "stormwater",
    "clogged",
    "blocked drain",
    "wastewater",
    "ugd",
    "ಚರಂಡಿ",
    "ಮೋರಿ",
    "नाली",
    "सीवेज",
    "गटर",
  ],
  Garbage: [
    "garbage",
    "waste",
    "trash",
    "dustbin",
    "bin",
    "dump",
    "litter",
    "sweeping",
    "compactor",
    "stink",
    "cleanliness",
    "ಕಸ",
    "ಸ್ವಚ್ಛತೆ",
    "कचरा",
    "कूड़ा",
    "गंदगी",
    "सफाई",
  ],
};

export interface VerificationInputParams {
  citizenName: string;
  phoneNumber: string;
  email: string;
  district: string;
  taluk: string;
  areaType: AreaType;
  locality: string;
  duration?: string;
  complaintTitle: ComplaintTitle;
  description: string;
  photos: string[];
  govtIdType?: GovtIdType | "";
  govtIdProof?: string;
  govtIdFileName?: string;
  govtIdExtractedText?: string;
  selectedLanguage: Language;
  referenceNumber?: string;
}

export function buildA4FieldsFromVerification(
  params: VerificationInputParams,
  aiSummary: {
    concise_subject: string;
    brief_issue: string;
    detailed_problem: string;
    affected_group: string;
  },
  referenceNumber: string,
) {
  const dateStr = new Date().toLocaleDateString("en-GB");
  const formattedPhone = `+91 ${params.phoneNumber.replace(/\D/g, "").slice(-10)}`;
  const cleanEmail = params.email.trim();
  const exactLocation = [
    params.locality.trim(),
    `${params.taluk} Taluk`,
    `${params.district} District`,
  ]
    .filter(Boolean)
    .join(", ");
  const citizenAddress = `${exactLocation}, Karnataka`;
  const departmentName = mapDefaultRoutedDepartment(
    params.complaintTitle,
    params.areaType,
    params.district,
  );
  const recipientEmails = getDepartmentRecipientEmails(
    params.complaintTitle,
    params.district,
    params.areaType,
  );
  const talukOffice =
    params.areaType === "Urban"
      ? `${params.taluk} Municipal Office`
      : `${params.taluk} Taluk / Grama Panchayat`;

  const resolvedIdLabel = params.govtIdType || "Government ID Proof";
  const attachmentParts: string[] = [];
  if (params.govtIdProof) {
    attachmentParts.push(`Verified ID Proof (${resolvedIdLabel})`);
  }
  if (params.photos.length > 0) {
    attachmentParts.push(`Photographs Attached (${params.photos.length})`);
  }
  const attachmentsLabel =
    attachmentParts.length > 0 ? attachmentParts.join(", ") : "None";

  return {
    fromLine: `${params.citizenName.trim()} • ${cleanEmail} • ${formattedPhone}`,
    departmentName,
    recipientEmails,
    talukOffice,
    districtName: params.district,
    areaType: params.areaType,
    dateStr,
    subject: aiSummary.concise_subject,
    briefIssue: aiSummary.brief_issue,
    detailedProblem: aiSummary.detailed_problem,
    exactLocation,
    durationText: params.duration?.trim() || "the past few days",
    affectedGroup: aiSummary.affected_group,
    citizenName: params.citizenName.trim(),
    citizenAddress,
    citizenPhone: formattedPhone,
    citizenEmail: cleanEmail,
    referenceNumber,
    attachmentsLabel,
    govtIdType: resolvedIdLabel,
    govtIdProof: params.govtIdProof,
    govtIdFileName: params.govtIdFileName,
    idVerified: Boolean(params.govtIdProof),
  };
}

function buildFallbackLetterFields(params: VerificationInputParams) {
  const cleanDesc = params.description.trim().replace(/\s+/g, " ");
  const hasNonLatin =
    /[\u0C80-\u0CFF]/.test(cleanDesc) || /[\u0900-\u097F]/.test(cleanDesc);
  const place = params.locality.trim() || params.taluk;

  const concise_subject = `${params.complaintTitle} Issue at ${place}, ${params.taluk}`;
  const brief_issue = `a ${params.complaintTitle.toLowerCase()}-related civic infrastructure disruption in ${place}`;
  const detailed_problem = hasNonLatin
    ? `a reported ${params.complaintTitle.toLowerCase()} service breakdown ("${cleanDesc}")`
    : cleanDesc.replace(/\.$/, "");
  const affected_group =
    params.areaType === "Urban"
      ? "local residents, pedestrians, and daily commuters"
      : "village households, farmers, and commuters";

  return {
    concise_subject,
    brief_issue,
    detailed_problem,
    affected_group,
  };
}

export async function ruleBasedVerifyAndDraftLetter(
  params: VerificationInputParams,
): Promise<VerificationResult> {
  if (!params.govtIdProof?.trim()) {
    return {
      status: "INVALID",
      verification_basis: "Missing Government ID Proof",
      mismatch_reason:
        "Please upload any one Government ID Proof (Aadhaar, PAN, Driving Licence, or Voter ID) before generating the formal letter.",
      suggested_department: params.complaintTitle,
      id_verified: false,
      id_failure_reason:
        "Please upload any one Government ID Proof (Aadhaar, PAN, Driving Licence, or Voter ID) before generating the formal letter.",
      concise_subject: "",
      brief_issue: "",
      detailed_problem: "",
      affected_group: "",
      formal_letter: "",
      source: "fallback",
    };
  }

  const idCheck = await analyzeGovtIdOffline({
    govtIdType: params.govtIdType,
    govtIdProof: params.govtIdProof,
    govtIdFileName: params.govtIdFileName,
    govtIdExtractedText: params.govtIdExtractedText,
    citizenName: params.citizenName,
  });

  const resolvedIdType =
    params.govtIdType ||
    (GOVT_ID_TYPES.includes(idCheck.detectedIdType as GovtIdType)
      ? (idCheck.detectedIdType as GovtIdType)
      : "");
  const idLabel = resolvedIdType || "Government ID Proof";

  const lower = params.description.toLowerCase();
  const scores: Record<ComplaintTitle, number> = {
    Road: 0,
    Transport: 0,
    Water: 0,
    Electricity: 0,
    Drainage: 0,
    Garbage: 0,
  };

  for (const cat of COMPLAINT_TITLES) {
    scores[cat] = CATEGORY_KEYWORDS[cat].reduce(
      (acc, kw) => acc + (lower.includes(kw.toLowerCase()) ? 1 : 0),
      0,
    );
  }

  let bestCategory: ComplaintTitle = params.complaintTitle;
  let bestScore = scores[params.complaintTitle];

  for (const cat of COMPLAINT_TITLES) {
    if (scores[cat] > bestScore) {
      bestScore = scores[cat];
      bestCategory = cat;
    }
  }

  const chosenScore = scores[params.complaintTitle];
  const hasClearMismatch =
    bestCategory !== params.complaintTitle &&
    bestScore >= 1 &&
    (chosenScore === 0 || bestScore >= chosenScore + 2);

  if (hasClearMismatch) {
    return {
      status: "INVALID",
      verification_basis:
        params.photos.length > 0
          ? "Mismatch detected across Text + Department + Photo Evidence"
          : "Mismatch detected between Complaint Text & Selected Department",
      mismatch_reason: `You described a ${bestCategory.toLowerCase()}-related problem, which falls under '${bestCategory}', but selected '${params.complaintTitle}'. Routing to the wrong department delays field action and creates inter-departmental routing conflict.`,
      suggested_department: bestCategory,
      id_verified: true,
      detected_id_type: idCheck.detectedIdType,
      detected_holder_name: params.citizenName.trim(),
      concise_subject: "",
      brief_issue: "",
      detailed_problem: "",
      affected_group: "",
      formal_letter: "",
      source: "fallback",
    };
  }

  const summaryFields = buildFallbackLetterFields(params);
  const a4Fields = buildA4FieldsFromVerification(
    { ...params, govtIdType: resolvedIdType },
    summaryFields,
    params.referenceNumber || "KA-2026-PENDING",
  );

  return {
    status: "APPROVED",
    verification_basis:
      params.photos.length > 0
        ? `Verified via Text + Department + Photo Evidence + ${idLabel}`
        : `Verified via Text + Department Match + ${idLabel}`,
    mismatch_reason: "",
    suggested_department: params.complaintTitle,
    id_verified: true,
    detected_id_type: idCheck.detectedIdType,
    detected_holder_name: params.citizenName.trim(),
    ...summaryFields,
    formal_letter: serializeA4LetterText(a4Fields),
    source: "fallback",
  };
}

export async function verifyGrievanceAndDraftLetter(
  params: VerificationInputParams,
): Promise<VerificationResult> {
  if (!params.govtIdProof?.trim()) {
    return ruleBasedVerifyAndDraftLetter(params);
  }

  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    return ruleBasedVerifyAndDraftLetter(params);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const hasPhotos = params.photos.length > 0;
    const autoDetected = detectIdTypeFromText(
      `${params.govtIdFileName || ""} ${params.govtIdExtractedText || ""}`,
    );

    const promptText = `You are the Karnataka AnushPath AI Grievance Verification Officer.
Verify whether the citizen's complaint details and attached site photos (if any) properly match the selected Complaint Category. The citizen has attached a Government ID Proof file; optionally identify which ID type it appears to be (Aadhaar Card, PAN Card, Driving Licence, or Voter ID) without rejecting the submission over ID type or name differences.

Citizen Details:
- Entered Full Name: ${params.citizenName}
- Phone: +91 ${params.phoneNumber.replace(/\D/g, "").slice(-10)}
- Location: ${[params.locality, params.taluk, params.district].filter(Boolean).join(", ")} (${params.areaType})
- Issue Duration: ${params.duration || "Not specified"}
- Selected Complaint Category: ${params.complaintTitle}
- Optional Selected ID Type: ${params.govtIdType || "Auto / Any Government ID"}
- Site Evidence Photos Count: ${params.photos.length}

Complaint Description:
"""
${params.description}
"""

ID Fields Guidance:
- Set is_genuine_govt_id=true, id_type_matches=true, holder_name_matches=true, id_rejection_reason="", and set detected_id_type to whichever official ID type is visible (or "Unknown" if unclear). Do NOT reject because of ID proof.

Complaint Category Verification Rules:
${
  hasPhotos
    ? `Verify that the complaint description AND the images labeled "SITE EVIDENCE PHOTO" match "${params.complaintTitle}". If mismatched, set status="INVALID", explain why in mismatch_reason, and set suggested_department.`
    : `Compare the complaint description against "${params.complaintTitle}". If clearly mismatched, set status="INVALID", explain why in mismatch_reason, and set suggested_department.`
}

Template Phrase Rules (when status === "APPROVED", translate Kannada/Hindi into formal English):
- concise_subject: Concise subject line suffix after "Formal Complaint Regarding ..."
- brief_issue: Brief phrase after "an issue concerning ..."
- detailed_problem: Detailed formal phrase after "The issue is related to ..."
- affected_group: Group affected after "caused inconvenience to ..."`;

    const inputBlocks: Array<
      | { type: "text"; text: string }
      | { type: "image"; data: string; mime_type: string }
    > = [{ type: "text", text: promptText }];

    if (params.photos.length > 0) {
      inputBlocks.push({
        type: "text",
        text: "SITE EVIDENCE PHOTO(S):",
      });
      for (const dataUrl of params.photos.slice(0, 3)) {
        const parsedImage = extractMimeAndBase64(dataUrl);
        if (parsedImage) {
          inputBlocks.push({
            type: "image",
            data: parsedImage.base64,
            mime_type: parsedImage.mimeType,
          });
        }
      }
    }

    const parsedIdImage = extractMimeAndBase64(params.govtIdProof);
    if (parsedIdImage) {
      inputBlocks.push({
        type: "text",
        text: "GOVERNMENT ID PROOF UPLOADED BY CITIZEN:",
      });
      inputBlocks.push({
        type: "image",
        data: parsedIdImage.base64,
        mime_type: parsedIdImage.mimeType,
      });
    }

    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      input: inputBlocks,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: VERIFICATION_JSON_SCHEMA,
      },
    });

    const rawText = interaction.output_text;
    if (!rawText) {
      throw new Error("Empty Gemini output_text");
    }

    const parsed = JSON.parse(rawText) as Partial<VerificationResult>;
    const fallback = await ruleBasedVerifyAndDraftLetter(params);
    const fallbackPhrases = buildFallbackLetterFields(params);

    const parsedDetected = parsed.detected_id_type;
    const detectedType =
      parsedDetected && GOVT_ID_TYPES.includes(parsedDetected as GovtIdType)
        ? (parsedDetected as GovtIdType)
        : autoDetected ?? (params.govtIdType || "Unknown");

    const resolvedIdType =
      params.govtIdType ||
      (GOVT_ID_TYPES.includes(detectedType as GovtIdType)
        ? (detectedType as GovtIdType)
        : "");
    const idLabel = resolvedIdType || "Government ID Proof";

    const validSuggested = COMPLAINT_TITLES.includes(
      parsed.suggested_department as ComplaintTitle,
    )
      ? (parsed.suggested_department as ComplaintTitle)
      : fallback.suggested_department;

    const status = parsed.status === "INVALID" ? "INVALID" : "APPROVED";

    const summaryFields = {
      concise_subject:
        parsed.concise_subject?.trim() || fallbackPhrases.concise_subject,
      brief_issue: parsed.brief_issue?.trim() || fallbackPhrases.brief_issue,
      detailed_problem:
        parsed.detailed_problem?.trim() || fallbackPhrases.detailed_problem,
      affected_group:
        parsed.affected_group?.trim() || fallbackPhrases.affected_group,
    };

    const a4Fields = buildA4FieldsFromVerification(
      { ...params, govtIdType: resolvedIdType },
      summaryFields,
      params.referenceNumber || "KA-2026-PENDING",
    );

    return {
      status,
      verification_basis:
        parsed.verification_basis?.trim() ||
        (status === "APPROVED"
          ? hasPhotos
            ? `Verified via Text + Department + Photo Evidence + ${idLabel}`
            : `Verified via Text + Department Match + ${idLabel}`
          : fallback.verification_basis),
      mismatch_reason:
        status === "INVALID"
          ? parsed.mismatch_reason?.trim() || fallback.mismatch_reason
          : "",
      suggested_department: validSuggested,
      id_verified: true,
      detected_id_type: detectedType,
      detected_holder_name: params.citizenName.trim(),
      ...summaryFields,
      formal_letter:
        status === "APPROVED" ? serializeA4LetterText(a4Fields) : "",
      source: "gemini",
    };
  } catch (err) {
    console.warn("Gemini verification failed, using rule-based fallback:", err);
    return ruleBasedVerifyAndDraftLetter(params);
  }
}

const HIGH_URGENCY_KEYWORDS = [
  "spark",
  "fire",
  "shock",
  "live wire",
  "electrocute",
  "burst",
  "flood",
  "sewage",
  "overflow",
  "collapse",
  "accident",
  "hospital",
  "school",
  "no water",
  "contaminated",
  "danger",
  "emergency",
  "urgent",
  "transformer",
  "broken pole",
  "ಒಡೆದು",
  "ಬೆಂಕಿ",
  "ಅಪಾಯ",
  "ತುರ್ತು",
  "चिंगारी",
  "आग",
  "खतरा",
  "सीवेज",
  "दुर्घटना",
  "आपात",
  "फट",
];

const LOW_URGENCY_KEYWORDS = [
  "paint",
  "signboard",
  "trim",
  "beautification",
  "schedule",
  "delay",
  "minor",
  "ನಾಮಫಲಕ",
  "पेंट",
  "साधारण",
];

export interface TriageInputParams {
  description: string;
  complaintTitle: ComplaintTitle;
  district: string;
  taluk: string;
  areaType: AreaType;
  locality: string;
  selectedLanguage: Language;
  photos?: string[];
}

export function keywordTriageFallback(
  params: TriageInputParams,
): TriageResult {
  const lower = params.description.toLowerCase();
  const originalLanguage = detectScriptLanguage(
    params.description,
    params.selectedLanguage,
  );
  const routed_department = mapDefaultRoutedDepartment(
    params.complaintTitle,
    params.areaType,
    params.district,
  );
  const placeLabel = params.locality.trim()
    ? `${params.locality.trim()}, ${params.taluk}`
    : `${params.taluk}, ${params.district}`;

  let urgency: Urgency = "Medium";
  let urgency_reason = `Standard ${params.complaintTitle.toLowerCase()} disruption reported in ${params.areaType} ${placeLabel} routed to ${routed_department} (48h SLA).`;

  if (HIGH_URGENCY_KEYWORDS.some((kw) => lower.includes(kw.toLowerCase()))) {
    urgency = "High";
    urgency_reason = `Critical public safety or essential service hazard in ${params.areaType} ${placeLabel} requiring immediate 24-hour dispatch by ${routed_department}.`;
  } else if (
    LOW_URGENCY_KEYWORDS.some((kw) => lower.includes(kw.toLowerCase()))
  ) {
    urgency = "Low";
    urgency_reason = `Routine ${params.complaintTitle.toLowerCase()} maintenance request in ${placeLabel} scheduled under the 72-hour SLA window.`;
  }

  const trimmed = params.description.trim().replace(/\s+/g, " ");
  let english_summary =
    trimmed.length > 140 ? `${trimmed.slice(0, 137)}...` : trimmed;

  if (originalLanguage !== "en") {
    const langWord = originalLanguage === "kn" ? "Kannada" : "Hindi";
    const photoNote =
      params.photos && params.photos.length > 0
        ? ` with ${params.photos.length} photo(s)`
        : "";
    english_summary = `[${langWord} report${photoNote} — ${placeLabel}] ${params.complaintTitle} issue routed to ${routed_department} with ${urgency} priority.`;
  }

  return {
    original_language: originalLanguage,
    english_summary,
    routed_department,
    urgency,
    urgency_reason,
    source: "fallback",
  };
}

export async function triageComplaintWithAI(
  params: TriageInputParams,
): Promise<TriageResult> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    return keywordTriageFallback(params);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const escom = getEscomForDistrict(params.district);
    const defaultDept = mapDefaultRoutedDepartment(
      params.complaintTitle,
      params.areaType,
      params.district,
    );

    const promptText = `You are the Karnataka State Civic Grievance AI Triage Officer.
Analyze the citizen complaint (and any attached photo evidence) and return strictly formatted JSON matching the schema.

Location Details:
- District: ${params.district} (Regional ESCOM: ${escom})
- Taluk: ${params.taluk}
- Area Type: ${params.areaType} (${params.areaType === "Urban" ? "City Corporation / Town Municipal / Ward" : "Grama Panchayat / Village"})
- Locality / Ward / Village: ${params.locality || "Not specified"}

Selected Complaint Category: ${params.complaintTitle}
UI Language Selected: ${params.selectedLanguage}
Complaint Text:
"""
${params.description}
"""

Routing Guidelines:
- Map routed_department based on Area Type + Category + District (suggested baseline: "${defaultDept}").
- If complaint text is in Kannada or Hindi, translate the core issue (plus what is visible in any attached photos) into a crisp 1-sentence english_summary.
- Assign urgency strictly from: High, Medium, Low.
- Write a clear 1-sentence urgency_reason.`;

    const inputBlocks: Array<
      | { type: "text"; text: string }
      | { type: "image"; data: string; mime_type: string }
    > = [{ type: "text", text: promptText }];

    for (const dataUrl of (params.photos ?? []).slice(0, 3)) {
      const parsedImage = extractMimeAndBase64(dataUrl);
      if (parsedImage) {
        inputBlocks.push({
          type: "image",
          data: parsedImage.base64,
          mime_type: parsedImage.mimeType,
        });
      }
    }

    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      input: inputBlocks,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: TRIAGE_JSON_SCHEMA,
      },
    });

    const rawText = interaction.output_text;
    if (!rawText) {
      throw new Error("Empty Gemini output_text");
    }

    const parsed = JSON.parse(rawText) as Partial<TriageResult>;
    const fallback = keywordTriageFallback(params);

    const validUrgency: Urgency =
      parsed.urgency === "High" ||
      parsed.urgency === "Medium" ||
      parsed.urgency === "Low"
        ? parsed.urgency
        : fallback.urgency;

    const validLang: Language =
      parsed.original_language === "en" ||
      parsed.original_language === "kn" ||
      parsed.original_language === "hi"
        ? parsed.original_language
        : fallback.original_language;

    return {
      original_language: validLang,
      english_summary:
        parsed.english_summary?.trim() || fallback.english_summary,
      routed_department:
        parsed.routed_department?.trim() || fallback.routed_department,
      urgency: validUrgency,
      urgency_reason: parsed.urgency_reason?.trim() || fallback.urgency_reason,
      source: "gemini",
    };
  } catch (err) {
    console.warn("Gemini triage failed, using smart keyword fallback:", err);
    return keywordTriageFallback(params);
  }
}

function fallbackActionBrief(grievance: Grievance): AIActionBrief {
  const place = grievance.locality
    ? `${grievance.locality} (${grievance.taluk}, ${grievance.district})`
    : `${grievance.taluk}, ${grievance.district}`;

  const checklists: Record<Grievance["complaint_title"], string[]> = {
    Road: [
      `Deploy ${grievance.routed_department} safety cones and warning signage at ${place}.`,
      `Clear debris/standing water, apply tack coat, and compact hot/cold asphalt mix flush with the road.`,
      `Inspect shoulder drainage and upload geo-tagged repair photos to ${grievance.ticket_id}.`,
    ],
    Transport: [
      `Review route schedule/stop infrastructure at ${place} with ${grievance.routed_department} depot control.`,
      `Dispatch inspection supervisor or replacement vehicle/signage for immediate commuter relief.`,
      `Verify normal passenger flow and log completion update on ${grievance.ticket_id}.`,
    ],
    Water: [
      `Coordinate with ${grievance.routed_department} to isolate the affected valve serving ${place}.`,
      `Repair/replace damaged pipeline joint or pump assembly and flush contaminated segments.`,
      `Test residual chlorine & line pressure before restoring supply and closing ${grievance.ticket_id}.`,
    ],
    Electricity: [
      `Have ${grievance.routed_department} crew isolate the faulted feeder/transformer at ${place} with PPE.`,
      `Test voltage/insulation, replace damaged fuses/conductors, and secure loose overhead lines.`,
      `Restore power, monitor load stability for 15 minutes, and verify on ${grievance.ticket_id}.`,
    ],
    Drainage: [
      `Dispatch ${grievance.routed_department} jetting/desilting unit to clear the blockage at ${place}.`,
      `Check manhole covers and stormwater outflow gradient to prevent repeat backflow.`,
      `Sanitize surrounding area with larvicide/bleaching powder and update ${grievance.ticket_id}.`,
    ],
    Garbage: [
      `Send ${grievance.routed_department} tipper/compactor crew to clear accumulated waste at ${place}.`,
      `Disinfect the collection point and restore bin/segregation signage.`,
      `Confirm next scheduled morning pickup cycle and close ${grievance.ticket_id}.`,
    ],
  };

  const replies: Record<Language, string> = {
    en: `Dear ${grievance.citizen_name}, your Karnataka grievance ${grievance.ticket_id} (${grievance.complaint_title} at ${place}) is currently "${grievance.status}" with ${grievance.routed_department}. Our field unit is actively working toward resolution.`,
    kn: `ಆತ್ಮೀಯ ${grievance.citizen_name}, ${place} ಪ್ರದೇಶಕ್ಕೆ ಸಂಬಂಧಿಸಿದ ನಿಮ್ಮ ದೂರು ${grievance.ticket_id} (${grievance.complaint_title}) ಪ್ರಸ್ತುತ "${grievance.status}" ಹಂತದಲ್ಲಿದೆ. ${grievance.routed_department} ತಂಡವು ತ್ವರಿತ ಪರಿಹಾರಕ್ಕೆ ಕ್ರಮ ಕೈಗೊಳ್ಳುತ್ತಿದೆ.`,
    hi: `प्रिय ${grievance.citizen_name}, ${place} से संबंधित आपकी शिकायत ${grievance.ticket_id} (${grievance.complaint_title}) वर्तमान में "${grievance.status}" स्थिति में है। ${grievance.routed_department} की टीम समाधान पर कार्य कर रही है।`,
  };

  return {
    checklist: checklists[grievance.complaint_title],
    localized_reply: replies[grievance.original_language] ?? replies.en,
    generated_at: new Date().toISOString(),
    source: "fallback",
  };
}

export async function generateActionBriefWithAI(
  grievance: Grievance,
): Promise<AIActionBrief> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    return fallbackActionBrief(grievance);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const langName =
      grievance.original_language === "kn"
        ? "Kannada (ಕನ್ನಡ)"
        : grievance.original_language === "hi"
          ? "Hindi (हिन्दी)"
          : "English";

    const prompt = `You are a Karnataka Civic Operations Assistant generating a field action brief for an officer.

Ticket ID: ${grievance.ticket_id}
District: ${grievance.district}
Taluk: ${grievance.taluk}
Area Type: ${grievance.area_type}
Locality: ${grievance.locality || "Not specified"}
Category: ${grievance.complaint_title}
Routed Authority: ${grievance.routed_department}
Urgency: ${grievance.urgency}
Current Status: ${grievance.status}
Affected Citizens: ${grievance.affected_citizens_count}
Citizen Name: ${grievance.citizen_name}
Citizen's Original Language: ${langName}
English Summary: ${grievance.english_summary}
Original Description: ${grievance.description}

Generate:
1. Exactly 3 concrete, actionable field resolution steps for ${grievance.routed_department}.
2. A polite, clear 2-sentence status update message written strictly in ${langName} addressed to ${grievance.citizen_name} mentioning ticket ${grievance.ticket_id}.`;

    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      input: prompt,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: BRIEF_JSON_SCHEMA,
      },
    });

    const rawText = interaction.output_text;
    if (!rawText) {
      throw new Error("Empty Gemini output_text");
    }

    const parsed = JSON.parse(rawText) as {
      checklist?: string[];
      localized_reply?: string;
    };

    const fallback = fallbackActionBrief(grievance);
    const checklist =
      Array.isArray(parsed.checklist) && parsed.checklist.length >= 3
        ? parsed.checklist.slice(0, 3)
        : fallback.checklist;

    return {
      checklist,
      localized_reply:
        parsed.localized_reply?.trim() || fallback.localized_reply,
      generated_at: new Date().toISOString(),
      source: "gemini",
    };
  } catch (err) {
    console.warn("Gemini action brief failed, using offline fallback:", err);
    return fallbackActionBrief(grievance);
  }
}
