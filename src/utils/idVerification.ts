import type { GovtIdType } from "../types/grievance";

export interface OfflineIdCheckResult {
  verified: boolean;
  detectedIdType: GovtIdType | "Non-ID" | "Unknown";
  detectedHolderName: string;
  failureReason: string;
}

interface WeightedPattern {
  regex: RegExp;
  weight: number;
}

const ID_PATTERNS: { type: GovtIdType; patterns: WeightedPattern[] }[] = [
  {
    type: "Aadhaar Card",
    patterns: [
      { regex: /\baadhaar\b/i, weight: 4 },
      { regex: /\baadhar\b/i, weight: 4 },
      { regex: /\buidai\b/i, weight: 4 },
      { regex: /unique identification authority/i, weight: 4 },
      { regex: /ಮೇರಾ ಆಧಾರ್|ಆಧಾರ್|मेरा आधार|आधार/u, weight: 4 },
      { regex: /\b\d{4}[\s-]\d{4}[\s-]\d{4}\b/, weight: 3 },
      { regex: /\bgovernment of india\b/i, weight: 1 },
    ],
  },
  {
    type: "PAN Card",
    patterns: [
      { regex: /\bincome tax department\b/i, weight: 5 },
      { regex: /\bpermanent account number\b/i, weight: 5 },
      { regex: /\b[A-Z]{5}[0-9]{4}[A-Z]\b/, weight: 4 },
      { regex: /\bpan[_\-\s]?card\b/i, weight: 4 },
      { regex: /\bpan\b/i, weight: 3 },
      { regex: /\bgovt\.?\s*of\s*india\b/i, weight: 1 },
    ],
  },
  {
    type: "Driving Licence",
    patterns: [
      { regex: /indian union driving licen[cs]e/i, weight: 5 },
      { regex: /driving\s*licen[cs]e/i, weight: 4 },
      { regex: /\bmotor\s*vehicles\b/i, weight: 3 },
      { regex: /\btransport\s*department\b/i, weight: 3 },
      { regex: /\b[A-Z]{2}[-\s]?\d{2}[-\s]?\d{4}\s?\d{5,8}\b/, weight: 4 },
      { regex: /\b[A-Z]{2}\d{2}\s?\d{11}\b/, weight: 4 },
      { regex: /\b(?:cov|lmv|mcwg|hmv)\b/i, weight: 2 },
      { regex: /\bvalid\s*till\b/i, weight: 2 },
      { regex: /\bbadge\b/i, weight: 2 },
      { regex: /\bdl\b/i, weight: 3 },
    ],
  },
  {
    type: "Voter ID",
    patterns: [
      { regex: /election\s*commission(?:\s*of\s*india)?/i, weight: 5 },
      { regex: /elector(?:'s)?\s*photo\s*identity\s*card/i, weight: 5 },
      { regex: /\bassembly\s*constituency\b/i, weight: 4 },
      { regex: /\b[A-Z]{3}[0-9]{7}\b/, weight: 4 },
      { regex: /\bvoter[_\-\s]?id\b/i, weight: 4 },
      { regex: /\bepic\b/i, weight: 3 },
      { regex: /\belector\b/i, weight: 3 },
      { regex: /\bvoter\b/i, weight: 3 },
    ],
  },
];

/**
 * Extracts printable ASCII and UTF-8 text runs from raw file bytes (SVG, PDF text streams,
 * PNG tEXt/iTXt chunks, EXIF comments) before canvas re-encoding strips metadata.
 */
export async function extractEmbeddedTextFromFile(file: File): Promise<string> {
  try {
    const buffer = await file.slice(0, 512 * 1024).arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const decoded = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
    const matches = decoded.match(/[\p{L}\p{N}.,:/()'\-\s]{4,}/gu) ?? [];
    return matches.join(" ").replace(/\s+/g, " ").slice(0, 8000);
  } catch {
    return "";
  }
}

export function detectIdTypeFromText(text: string): GovtIdType | null {
  let bestType: GovtIdType | null = null;
  let bestScore = 0;

  for (const entry of ID_PATTERNS) {
    const score = entry.patterns.reduce(
      (acc, { regex, weight }) => acc + (regex.test(text) ? weight : 0),
      0,
    );
    if (score > bestScore) {
      bestScore = score;
      bestType = entry.type;
    }
  }

  return bestScore >= 2 ? bestType : null;
}

/**
 * Accepts any uploaded Government ID Proof file and optionally identifies
 * its ID type from embedded text or filename for display labeling.
 */
export async function analyzeGovtIdOffline(params: {
  govtIdType?: GovtIdType | "";
  govtIdProof: string;
  govtIdFileName?: string;
  govtIdExtractedText?: string;
  citizenName: string;
}): Promise<OfflineIdCheckResult> {
  if (!params.govtIdProof?.trim()) {
    return {
      verified: false,
      detectedIdType: "Unknown",
      detectedHolderName: "",
      failureReason:
        "Please upload any one Government ID Proof (Aadhaar, PAN, Driving Licence, or Voter ID) before generating the formal letter.",
    };
  }

  const combinedText =
    `${params.govtIdFileName || ""} ${params.govtIdExtractedText || ""}`.trim();
  const autoDetected = detectIdTypeFromText(combinedText);
  const resolvedType =
    (params.govtIdType ? params.govtIdType : autoDetected) ?? "Unknown";

  return {
    verified: true,
    detectedIdType: resolvedType,
    detectedHolderName: params.citizenName.trim(),
    failureReason: "",
  };
}
