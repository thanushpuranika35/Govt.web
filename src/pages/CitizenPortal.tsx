import {
  Building,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileCheck2,
  FileText,
  ImagePlus,
  Layers,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Mic,
  MicOff,
  Pencil,
  Phone,
  Printer,
  RefreshCw,
  Search,
  Send,
  Share2,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  Sparkles,
  Trees,
  Upload,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { A4ComplaintLetter } from "../components/A4ComplaintLetter";
import {
  AreaTypeBadge,
  AuthorityBadge,
  CategoryBadge,
  CategoryIcon,
  SlaTimerPill,
  StatusBadge,
  UrgencyBadge,
} from "../components/Badges";
import { PhotoModal } from "../components/PhotoModal";
import { TicketDetailsGrid } from "../components/TicketDetailsGrid";
import { useApp } from "../context/useApp";
import {
  KARNATAKA_DISTRICTS,
  getTaluksForDistrict,
} from "../data/karnatakaLocations.js";
import {
  buildA4FieldsFromVerification,
  verifyGrievanceAndDraftLetter,
} from "../services/geminiTriage";
import {
  createGrievance,
  getSupportedTicketIds,
  previewNextTicketId,
  searchGrievancesByTicketOrPhone,
  supportGrievance,
} from "../services/grievanceStore";
import {
  COMPLAINT_TITLES,
  GOVT_ID_TYPES,
  type A4LetterFields,
  type AreaType,
  type ComplaintTitle,
  type GovtIdType,
  type Grievance,
  type Language,
  type SubmissionResult,
  type VerificationResult,
} from "../types/grievance";
import {
  compressImageFileToDataUrl,
  isPdfDataUrl,
  readGovtIdProofFile,
} from "../utils/imageUpload";
import {
  serializeA4LetterText,
  triggerLetterDownload,
} from "../utils/letterExport";
import { buildWhatsAppShareUrl } from "../utils/sla";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const SPEECH_LANG_MAP: Record<Language, string> = {
  en: "en-IN",
  kn: "kn-IN",
  hi: "hi-IN",
};

const GOVT_ID_DISCLAIMER =
  "Please upload any one Government ID Proof (Aadhaar, PAN, Driving Licence, or Voter ID) before generating the formal letter.";

export function CitizenPortal({
  mode = "register",
}: {
  mode?: "register" | "track";
}) {
  const { language, t, grievances, refreshGrievances } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  // Upper form states
  const [citizenName, setCitizenName] = useState("");
  const [citizenPhone, setCitizenPhone] = useState("");
  const [citizenEmail, setCitizenEmail] = useState("");
  const [district, setDistrict] = useState("Dakshina Kannada");
  const [taluk, setTaluk] = useState("Mangaluru");
  const [areaType, setAreaType] = useState<AreaType>("Urban");
  const [locality, setLocality] = useState("");
  const [duration, setDuration] = useState("3 days");
  const [complaintTitle, setComplaintTitle] = useState<ComplaintTitle>("Road");
  const [description, setDescription] = useState(() => {
    const navigationState = location.state as { draft?: unknown } | null;
    return typeof navigationState?.draft === "string"
      ? navigationState.draft
      : "";
  });
  const [photos, setPhotos] = useState<string[]>([]);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  // Mandatory Government ID Proof states
  const [govtIdType, setGovtIdType] = useState<GovtIdType | "">("");
  const [govtIdProof, setGovtIdProof] = useState<string | null>(null);
  const [govtIdFileName, setGovtIdFileName] = useState<string | null>(null);
  const [govtIdExtractedText, setGovtIdExtractedText] = useState<string>("");
  const [govtIdError, setGovtIdError] = useState<string | null>(null);
  const [govtIdDisclaimer, setGovtIdDisclaimer] = useState<string | null>(null);

  // Step 2: Verification & A4 Formal Letter states
  const [formError, setFormError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [verificationResult, setVerificationResult] =
    useState<VerificationResult | null>(null);
  const [a4Fields, setA4Fields] = useState<A4LetterFields | null>(null);
  const [isEditingLetter, setIsEditingLetter] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] =
    useState<SubmissionResult | null>(null);

  // Voice-to-text state
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const govtIdInputRef = useRef<HTMLInputElement | null>(null);
  const step2Ref = useRef<HTMLElement | null>(null);
  const successBannerRef = useRef<HTMLDivElement | null>(null);
  const [copiedTicketId, setCopiedTicketId] = useState(false);

  // Live ticket / phone tracker state
  const initialTicket = new URLSearchParams(location.search).get("ticket");
  const [searchQuery, setSearchQuery] = useState(
    initialTicket ?? "KA-2026-102",
  );
  const [trackedMatches, setTrackedMatches] = useState<Grievance[]>([]);
  const [trackerSearched, setTrackerSearched] = useState(Boolean(initialTicket));
  const [trackingLoading, setTrackingLoading] = useState(Boolean(initialTicket));
  const [trackingError, setTrackingError] = useState<string | null>(null);
  const [supportedTicketIds, setSupportedTicketIds] = useState<string[]>(() =>
    getSupportedTicketIds(),
  );
  const [supportingId, setSupportingId] = useState<string | null>(null);

  // Photo modal preview
  const [modalPhotos, setModalPhotos] = useState<{
    photos: string[];
    ticketId: string;
    index: number;
  } | null>(null);

  const availableTaluks = useMemo(
    () => getTaluksForDistrict(district),
    [district],
  );

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const displayedMatches = useMemo(() => {
    if (trackerSearched) {
      return trackedMatches.map(
        (match) =>
          grievances.find(
            (g) => g.id === match.id || g.ticket_id === match.ticket_id,
          ) ?? match,
      );
    }
    const def =
      grievances.find((g) => g.ticket_id === "KA-2026-102") ?? grievances[0];
    return def ? [def] : [];
  }, [trackerSearched, trackedMatches, grievances]);

  const invalidateVerification = () => {
    if (verificationResult || a4Fields) {
      setVerificationResult(null);
      setA4Fields(null);
      setIsEditingLetter(false);
    }
  };

  const handleDistrictChange = (nextDistrict: string) => {
    setDistrict(nextDistrict);
    const nextTaluks = getTaluksForDistrict(nextDistrict);
    setTaluk(nextTaluks[0] ?? "");
    invalidateVerification();
  };

  const handleFilesAdded = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setPhotoError(null);

    const remainingSlots = 3 - photos.length;
    if (remainingSlots <= 0) {
      setPhotoError(t.photosLimitNote);
      return;
    }

    const files = Array.from(fileList).slice(0, remainingSlots);
    const loaded: string[] = [];

    for (const file of files) {
      try {
        const compressedDataUrl = await compressImageFileToDataUrl(file);
        loaded.push(compressedDataUrl);
      } catch (err) {
        setPhotoError(
          err instanceof Error ? err.message : "Unsupported photo format.",
        );
      }
    }

    if (loaded.length > 0) {
      setPhotos((prev) => [...prev, ...loaded].slice(0, 3));
      invalidateVerification();
    }
  };

  const removePhoto = (photoIndex: number) => {
    setPhotos((prev) => prev.filter((_, idx) => idx !== photoIndex));
    setPhotoError(null);
    invalidateVerification();
  };

  const handleGovtIdUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setGovtIdError(null);
    setGovtIdDisclaimer(null);
    const file = fileList[0];
    try {
      const result = await readGovtIdProofFile(file);
      setGovtIdProof(result.dataUrl);
      setGovtIdFileName(result.fileName);
      setGovtIdExtractedText(result.extractedText);
      invalidateVerification();
    } catch (err) {
      setGovtIdError(
        err instanceof Error
          ? err.message
          : "Unsupported Government ID Proof format.",
      );
    }
  };

  const removeGovtIdProof = () => {
    setGovtIdProof(null);
    setGovtIdFileName(null);
    setGovtIdExtractedText("");
    setGovtIdError(null);
    invalidateVerification();
  };

  const toggleVoiceInput = () => {
    setVoiceError(null);

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceError(t.voiceUnsupported);
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = SPEECH_LANG_MAP[language];
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onresult = (event) => {
        let spoken = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            spoken += `${event.results[i][0].transcript} `;
          }
        }
        if (spoken.trim()) {
          setDescription((prev) =>
            prev.trim() ? `${prev.trim()} ${spoken.trim()}` : spoken.trim(),
          );
          invalidateVerification();
        }
      };

      recognition.onerror = (event) => {
        setVoiceError(`Voice recognition error: ${event.error}`);
        setListening(false);
      };

      recognition.onend = () => {
        setListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
      setListening(true);
    } catch {
      setVoiceError(t.voiceUnsupported);
      setListening(false);
    }
  };

  const runVerification = async (overrideTitle?: ComplaintTitle) => {
    setFormError(null);
    setGovtIdDisclaimer(null);
    const activeTitle = overrideTitle ?? complaintTitle;
    const phoneDigits = citizenPhone.replace(/\D/g, "");
    const emailTrimmed = citizenEmail.trim();

    if (
      !citizenName.trim() ||
      !emailTrimmed ||
      !phoneDigits ||
      !district ||
      !taluk ||
      !activeTitle ||
      !description.trim()
    ) {
      setFormError(t.requiredError);
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      setFormError(t.invalidEmailError);
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
      setFormError(t.invalidPhoneError);
      return;
    }

    if (!govtIdProof) {
      setGovtIdDisclaimer(GOVT_ID_DISCLAIMER);
      return;
    }

    setSubmissionResult(null);
    setIsEditingLetter(false);
    setVerifying(true);
    try {
      const nextTicketId = await previewNextTicketId();
      const inputPayload = {
        citizenName,
        phoneNumber: phoneDigits,
        email: emailTrimmed,
        district,
        taluk,
        areaType,
        locality,
        duration,
        complaintTitle: activeTitle,
        description,
        photos,
        govtIdType: govtIdType || undefined,
        govtIdProof,
        govtIdFileName: govtIdFileName ?? undefined,
        govtIdExtractedText,
        selectedLanguage: language,
        referenceNumber: nextTicketId,
      };

      const res = await verifyGrievanceAndDraftLetter(inputPayload);
      setVerificationResult(res);

      const resolvedIdType =
        govtIdType ||
        (GOVT_ID_TYPES.includes(res.detected_id_type as GovtIdType)
          ? (res.detected_id_type as GovtIdType)
          : "");

      if (res.status === "APPROVED") {
        setA4Fields(
          buildA4FieldsFromVerification(
            { ...inputPayload, govtIdType: resolvedIdType },
            {
              concise_subject: res.concise_subject,
              brief_issue: res.brief_issue,
              detailed_problem: res.detailed_problem,
              affected_group: res.affected_group,
            },
            nextTicketId,
          ),
        );
      } else {
        setA4Fields(null);
      }

      window.setTimeout(() => {
        step2Ref.current?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
      }, 60);
    } finally {
      setVerifying(false);
    }
  };

  const handleVerifyFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await runVerification();
  };

  const handleSwitchAndReverify = async (suggested: ComplaintTitle) => {
    setComplaintTitle(suggested);
    await runVerification(suggested);
  };

  const handleA4FieldChange = <K extends keyof A4LetterFields>(
    key: K,
    value: A4LetterFields[K],
  ) => {
    setA4Fields((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const handleFinalSubmit = async () => {
    if (
      !verificationResult ||
      verificationResult.status !== "APPROVED" ||
      !a4Fields
    ) {
      return;
    }

    const phoneDigits = citizenPhone.replace(/\D/g, "");
    const finalizedLetterText = serializeA4LetterText(a4Fields);

    setIsEditingLetter(false);
    setSubmitting(true);
    try {
      const resolvedIdLabel =
        govtIdType ||
        (GOVT_ID_TYPES.includes(
          verificationResult.detected_id_type as GovtIdType,
        )
          ? (verificationResult.detected_id_type as string)
          : "Government ID Proof");

      const result = await createGrievance({
        ticket_id: a4Fields.referenceNumber,
        citizen_name: citizenName,
        citizen_email: citizenEmail.trim(),
        phone_number: phoneDigits,
        district,
        taluk,
        area_type: areaType,
        locality,
        duration: a4Fields.durationText,
        complaint_title: complaintTitle,
        description,
        photos,
        govt_id_type: resolvedIdLabel,
        govt_id_proof: govtIdProof || undefined,
        govt_id_filename: govtIdFileName || undefined,
        id_verified: true,
        recipient_emails: a4Fields.recipientEmails,
        formal_letter: finalizedLetterText,
        verification_basis: verificationResult.verification_basis,
        selected_language: language,
      });

      setSubmissionResult(result);
      setCopiedTicketId(false);
      setSearchQuery(result.grievance.ticket_id);
      setTrackedMatches([result.grievance]);
      setTrackerSearched(true);
      await refreshGrievances();
      window.setTimeout(() => {
        successBannerRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 80);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyTicketId = async (ticketId: string) => {
    try {
      await navigator.clipboard.writeText(ticketId);
      setCopiedTicketId(true);
      window.setTimeout(() => setCopiedTicketId(false), 2000);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const handleTrackSearch = async (queryOverride?: string) => {
    const q = (queryOverride ?? searchQuery).trim();
    if (!q) return;
    setSearchQuery(q);
    setTrackingError(null);
    setTrackingLoading(true);
    setTrackerSearched(true);
    try {
      const [matches] = await Promise.all([
        searchGrievancesByTicketOrPhone(q),
        refreshGrievances(),
      ]);
      setTrackedMatches(matches);
    } catch (error) {
      setTrackingError(
        error instanceof Error ? error.message : "Unable to search complaints.",
      );
    } finally {
      setTrackingLoading(false);
    }
  };

  const handleResetForm = () => {
    setSubmissionResult(null);
    setVerificationResult(null);
    setA4Fields(null);
    setIsEditingLetter(false);
    setDescription("");
    setPhotos([]);
    setGovtIdType("");
    setGovtIdProof(null);
    setGovtIdFileName(null);
    setGovtIdExtractedText("");
    setGovtIdError(null);
    setGovtIdDisclaimer(null);
    setFormError(null);
  };

  const handleSupportTicket = async (ticket: Grievance) => {
    if (supportedTicketIds.includes(ticket.ticket_id)) return;
    setSupportingId(ticket.id);
    try {
      const { grievances: refreshed, updatedTicket } =
        await supportGrievance(ticket.id);
      setSupportedTicketIds(getSupportedTicketIds());
      if (updatedTicket) {
        setTrackedMatches((prev) =>
          prev.map((item) =>
            item.id === updatedTicket.id ? updatedTicket : item,
          ),
        );
      }
      if (refreshed.length > 0) {
        await refreshGrievances();
      }
    } finally {
      setSupportingId(null);
    }
  };

  useEffect(() => {
    const ticketId = new URLSearchParams(location.search).get("ticket");
    if (mode !== "track" || !ticketId) return;

    let active = true;
    void searchGrievancesByTicketOrPhone(ticketId)
      .then((matches) => {
        if (active) setTrackedMatches(matches);
      })
      .catch((error: unknown) => {
        if (active) {
          setTrackingError(
            error instanceof Error
              ? error.message
              : "Unable to search complaints.",
          );
        }
      })
      .finally(() => {
        if (active) setTrackingLoading(false);
      });

    return () => {
      active = false;
    };
  }, [location.search, mode]);

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      {mode === "register" && (
      <section className="no-print relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 p-6 text-white shadow-lg sm:p-7">
        <div className="relative z-10 max-w-4xl space-y-2.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-200">
            <Sparkles className="h-3.5 w-3.5" />
            Karnataka State • 31 Districts • EN / ಕನ್ನಡ / हिन्दी • Multimodal AI
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t.heroTitle}
          </h1>
          <p className="text-sm leading-relaxed text-slate-200">{t.heroDesc}</p>
        </div>
      </section>
      )}

      {/* Main 2-Column Workspace: Left Grievance Form, Right Live Tracker */}
      <div className={`no-print grid items-start gap-6 ${mode === "track" ? "lg:grid-cols-1" : "lg:grid-cols-12"}`}>
        {/* LEFT: Step 1 Grievance Form */}
        {mode === "register" && <div className="lg:col-span-12">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <h2 className="text-lg font-bold text-slate-900">
                {t.formTitle}
              </h2>
            </div>

            <form onSubmit={handleVerifyFormSubmit} className="mt-5 space-y-5">
              {/* Citizen Details */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="citizen-name"
                    className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
                  >
                    {t.citizenNameLabel} *
                  </label>
                  <input
                    id="citizen-name"
                    type="text"
                    required
                    value={citizenName}
                    onChange={(e) => {
                      setCitizenName(e.target.value);
                      invalidateVerification();
                    }}
                    placeholder={t.citizenNamePlaceholder}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="citizen-phone"
                    className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
                  >
                    {t.citizenPhoneLabel} *
                  </label>
                  <div className="mt-1.5 flex overflow-hidden rounded-xl border border-slate-300 focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-500/20">
                    <span className="inline-flex items-center gap-1 border-r border-slate-200 bg-slate-100 px-2.5 text-xs font-semibold text-slate-700">
                      <Phone className="h-3.5 w-3.5 text-slate-500" />
                      +91
                    </span>
                    <input
                      id="citizen-phone"
                      type="tel"
                      inputMode="numeric"
                      required
                      minLength={10}
                      maxLength={10}
                      value={citizenPhone}
                      onChange={(e) => {
                        setCitizenPhone(
                          e.target.value.replace(/\D/g, "").slice(0, 10),
                        );
                        invalidateVerification();
                      }}
                      placeholder={t.citizenPhonePlaceholder}
                      className="w-full px-3 py-2.5 font-mono text-sm text-slate-900 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="citizen-email"
                    className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
                  >
                    {t.citizenEmailLabel} *
                  </label>
                  <div className="relative mt-1.5">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="citizen-email"
                      type="email"
                      required
                      value={citizenEmail}
                      onChange={(e) => {
                        setCitizenEmail(e.target.value);
                        invalidateVerification();
                      }}
                      placeholder="name@example.com"
                      className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    />
                  </div>
                </div>
              </div>

              {/* Cascading Karnataka Location Selector */}
              <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-700">
                  <MapPin className="h-3.5 w-3.5 text-teal-700" />
                  Karnataka Location Selector
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="ka-district"
                      className="block text-xs font-semibold text-slate-600"
                    >
                      {t.districtLabel} *
                    </label>
                    <select
                      id="ka-district"
                      value={district}
                      required
                      onChange={(e) => handleDistrictChange(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    >
                      {KARNATAKA_DISTRICTS.map((dist) => (
                        <option key={dist} value={dist}>
                          {dist}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="ka-taluk"
                      className="block text-xs font-semibold text-slate-600"
                    >
                      {t.talukLabel} *
                    </label>
                    <select
                      id="ka-taluk"
                      value={taluk}
                      required
                      onChange={(e) => {
                        setTaluk(e.target.value);
                        invalidateVerification();
                      }}
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    >
                      {availableTaluks.map((tlk) => (
                        <option key={tlk} value={tlk}>
                          {tlk}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-3.5 sm:grid-cols-3">
                  <div>
                    <span className="block text-xs font-semibold text-slate-600">
                      {t.areaTypeLabel} *
                    </span>
                    <div
                      className="mt-1 grid grid-cols-2 gap-2"
                      role="radiogroup"
                      aria-label={t.areaTypeLabel}
                    >
                      {(["Urban", "Rural"] as const).map((typeOpt) => {
                        const selected = areaType === typeOpt;
                        return (
                          <button
                            key={typeOpt}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => {
                              setAreaType(typeOpt);
                              invalidateVerification();
                            }}
                            className={`flex flex-col items-start rounded-xl border px-2.5 py-2 text-left transition ${
                              selected
                                ? typeOpt === "Urban"
                                  ? "border-sky-600 bg-sky-50 text-sky-900 ring-1 ring-sky-600"
                                  : "border-teal-600 bg-teal-50 text-teal-900 ring-1 ring-teal-600"
                                : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            <span className="flex items-center gap-1 text-xs font-bold">
                              {typeOpt === "Urban" ? (
                                <Building className="h-3.5 w-3.5" />
                              ) : (
                                <Trees className="h-3.5 w-3.5" />
                              )}
                              {t.areas[typeOpt]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="ka-locality"
                      className="block text-xs font-semibold text-slate-600"
                    >
                      {t.localityLabel}
                    </label>
                    <input
                      id="ka-locality"
                      type="text"
                      required
                      value={locality}
                      onChange={(e) => {
                        setLocality(e.target.value);
                        invalidateVerification();
                      }}
                      placeholder={t.localityPlaceholder}
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="issue-duration"
                      className="flex items-center gap-1 text-xs font-semibold text-slate-600"
                    >
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      Issue Since / Duration
                    </label>
                    <input
                      id="issue-duration"
                      type="text"
                      value={duration}
                      onChange={(e) => {
                        setDuration(e.target.value);
                        invalidateVerification();
                      }}
                      placeholder="e.g., 3 days / Last week"
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    />
                  </div>
                </div>
              </div>

              {/* Complaint Title / Category Selector */}
              <div>
                <label
                  htmlFor="complaint-category"
                  className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
                >
                  {t.categoryLabel} *
                </label>
                <div className="mt-1.5 grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {COMPLAINT_TITLES.map((cat) => {
                    const active = complaintTitle === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setComplaintTitle(cat);
                          invalidateVerification();
                        }}
                        className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-xs font-semibold transition ${
                          active
                            ? "border-slate-900 bg-slate-900 text-white shadow-xs"
                            : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100"
                        }`}
                      >
                        <CategoryIcon category={cat} className="h-4 w-4" />
                        <span className="truncate">{t.categories[cat]}</span>
                      </button>
                    );
                  })}
                </div>
                <select
                  id="complaint-category"
                  value={complaintTitle}
                  required
                  onChange={(e) => {
                    setComplaintTitle(e.target.value as ComplaintTitle);
                    invalidateVerification();
                  }}
                  className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 focus:border-teal-600 focus:outline-none"
                >
                  {COMPLAINT_TITLES.map((cat) => (
                    <option key={cat} value={cat}>
                      {t.categories[cat]}
                    </option>
                  ))}
                </select>
              </div>

              {/* Spacious Complaint Description Box + Mic */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="complaint-description"
                    className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
                  >
                    {t.descriptionLabel} *
                  </label>
                  <span className="text-[11px] font-medium text-slate-400">
                    Voice Locale: {SPEECH_LANG_MAP[language]}
                  </span>
                </div>

                <div className="mt-1.5 flex items-stretch gap-2.5">
                  <textarea
                    id="complaint-description"
                    rows={4}
                    required
                    value={description}
                    onChange={(e) => {
                      setDescription(e.target.value);
                      invalidateVerification();
                    }}
                    placeholder={t.descriptionPlaceholder}
                    className="w-full rounded-xl border border-slate-300 p-4 text-sm leading-relaxed text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  />

                  <button
                    type="button"
                    onClick={toggleVoiceInput}
                    className={`flex shrink-0 flex-col items-center justify-center gap-1 rounded-xl border px-4 py-2 text-xs font-semibold transition ${
                      listening
                        ? "animate-pulse border-red-400 bg-red-50 text-red-700"
                        : "border-slate-300 bg-slate-50 text-slate-700 hover:border-teal-400 hover:bg-teal-50 hover:text-teal-800"
                    }`}
                    title={listening ? t.voiceStop : t.voiceStart}
                  >
                    {listening ? (
                      <MicOff className="h-5 w-5" />
                    ) : (
                      <Mic className="h-5 w-5" />
                    )}
                    <span>{listening ? t.voiceStop : t.voiceStart}</span>
                  </button>
                </div>

                {listening && (
                  <p className="mt-1.5 text-xs font-medium text-red-600">
                    ● {t.voiceListening} ({SPEECH_LANG_MAP[language]})
                  </p>
                )}
                {voiceError && (
                  <p className="mt-1.5 text-xs text-amber-700">{voiceError}</p>
                )}
              </div>

              {/* Photo Evidence Upload (up to 3 photos) */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  {t.photosLabel}
                </label>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragActive(false);
                    void handleFilesAdded(e.dataTransfer.files);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-5 text-center transition ${
                    dragActive
                      ? "border-teal-500 bg-teal-50"
                      : "border-slate-300 bg-slate-50/60 hover:border-teal-400 hover:bg-slate-50"
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      void handleFilesAdded(e.target.files);
                      e.target.value = "";
                    }}
                  />
                  <ImagePlus className="h-6 w-6 text-slate-400" />
                  <p className="mt-1.5 text-xs font-medium text-slate-600">
                    {t.photosHint}
                  </p>
                  <span className="mt-0.5 text-[11px] text-slate-400">
                    {photos.length}/3 uploaded
                  </span>
                </div>

                {photoError && (
                  <p className="mt-1.5 text-xs text-amber-700">{photoError}</p>
                )}

                {photos.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-3">
                    {photos.map((photoUrl, idx) => (
                      <div
                        key={`upload-preview-${idx}`}
                        className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
                      >
                        <img
                          src={photoUrl}
                          alt={`Uploaded evidence ${idx + 1}`}
                          className="h-20 w-20 object-cover"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removePhoto(idx);
                          }}
                          aria-label={`Remove photo ${idx + 1}`}
                          className="absolute right-1 top-1 rounded-full bg-slate-900/80 p-1 text-white hover:bg-red-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Mandatory Government ID Proof Upload */}
              <div className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-900">
                    <ShieldCheck className="h-4 w-4 text-emerald-700" />
                    Government ID Proof *
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                    Any Valid ID Accepted
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="govt-id-type"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      ID Type (Optional — Aadhaar / PAN / Driving Licence / Voter ID)
                    </label>
                    <select
                      id="govt-id-type"
                      value={govtIdType}
                      onChange={(e) => {
                        setGovtIdType(e.target.value as GovtIdType | "");
                        setGovtIdDisclaimer(null);
                        invalidateVerification();
                      }}
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    >
                      <option value="">Auto / Any Government ID</option>
                      {GOVT_ID_TYPES.map((idType) => (
                        <option key={idType} value={idType}>
                          {idType}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="govt-id-proof"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Upload Any One Government ID Proof (Aadhaar / PAN / Driving Licence / Voter ID) *
                    </label>
                    <div className="mt-1.5 flex items-center gap-2">
                      <input
                        ref={govtIdInputRef}
                        id="govt-id-proof"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,application/pdf,.jpg,.jpeg,.png,.pdf"
                        className="sr-only"
                        onChange={(e) => {
                          void handleGovtIdUpload(e.target.files);
                          e.target.value = "";
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => govtIdInputRef.current?.click()}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-emerald-400 bg-white px-3.5 py-2.5 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-50"
                      >
                        <Upload className="h-4 w-4 text-emerald-700" />
                        {govtIdProof
                          ? "Replace ID Proof File"
                          : "Choose ID Proof (JPG, PNG, PDF)"}
                      </button>
                    </div>
                  </div>
                </div>

                {govtIdError && (
                  <p className="text-xs font-medium text-red-700">
                    {govtIdError}
                  </p>
                )}

                {govtIdProof && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-white p-3">
                    <div className="flex items-center gap-3">
                      {isPdfDataUrl(govtIdProof) ? (
                        <div className="flex h-14 w-14 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-xs font-bold text-slate-700">
                          PDF
                        </div>
                      ) : (
                        <img
                          src={govtIdProof}
                          alt="Uploaded Government ID Proof preview"
                          className="h-14 w-20 rounded-lg border border-slate-200 object-cover"
                        />
                      )}
                      <div>
                        <div className="text-xs font-bold text-slate-900">
                          {govtIdType || "Government ID"} Attached
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {govtIdFileName || "Uploaded ID Proof"}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={removeGovtIdProof}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                    >
                      <X className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                )}

                {govtIdDisclaimer && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-semibold text-amber-950"
                  >
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                    <span>{govtIdDisclaimer}</span>
                  </div>
                )}
              </div>

              {formError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">
                  {formError}
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={verifying}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {verifying ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {t.verifyingBtn}
                    </>
                  ) : (
                    <>
                      <FileCheck2 className="h-4 w-4" />
                      {t.verifyBtn}
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        </div>}

        {/* RIGHT: Live Ticket ID / Phone Number Search Tracker */}
        {mode === "track" && <aside className="mx-auto w-full max-w-5xl">
          <div className="mb-4">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700">Public ticket registry</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Track a complaint</h1>
            <p className="mt-2 text-sm text-slate-600">Search by ticket ID (for example KA-2026-101) or the 10-digit phone number used to register.</p>
          </div>
          <section
            className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
          >
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {t.trackerTitle}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {t.trackerDesc}
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleTrackSearch();
              }}
              className="mt-4 flex items-center gap-2"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.trackerPlaceholder}
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 font-mono text-xs text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>
              <button
                type="submit"
                disabled={trackingLoading}
                className="rounded-xl bg-teal-700 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-teal-800"
              >
                {t.trackerSearchBtn}
              </button>
            </form>

            {/* Quick Lookup Chips */}
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-500">
                {t.trackerQuickSamples}
              </span>
              {grievances.slice(0, 6).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => void handleTrackSearch(item.ticket_id)}
                  className={`rounded-lg border px-2 py-0.5 font-mono text-[11px] font-medium transition ${
                    displayedMatches.some(
                      (m) => m.ticket_id === item.ticket_id,
                    )
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {item.ticket_id}
                </button>
              ))}
            </div>

            {/* Tracked Ticket Results */}
            <div className="mt-5 space-y-4">
              {trackingError && (
                <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-800">
                  {trackingError}
                </p>
              )}
              {trackingLoading ? (
                <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-xs text-slate-600">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Searching Karnataka ticket registry...
                </div>
              ) : displayedMatches.length > 0 ? (
                displayedMatches.map((ticket) => (
                  <div
                    key={ticket.id}
                    className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-sm font-bold text-slate-900">
                          {ticket.ticket_id}
                        </span>
                        <StatusBadge status={ticket.status} detailed />
                        <UrgencyBadge urgency={ticket.urgency} />
                      </div>
                      <SlaTimerPill
                        deadline={ticket.sla_deadline}
                        status={ticket.status}
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <CategoryBadge category={ticket.complaint_title} />
                        <AreaTypeBadge areaType={ticket.area_type} />
                        <AuthorityBadge authority={ticket.routed_department} />
                      </div>
                      <span className="inline-flex items-center gap-1 font-medium text-slate-600">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        Last Updated:{" "}
                        {new Date(ticket.updated_at).toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </span>
                    </div>

                    <ol
                      aria-label="4-Step Visual Progress Tracker"
                      className="grid grid-cols-2 gap-2 sm:grid-cols-4"
                    >
                      {(
                        [
                          "Submitted",
                          "Pending Review",
                          "In Progress",
                          ticket.status === "Cancelled"
                            ? "Cancelled"
                            : ticket.status === "Escalated"
                              ? "Escalated"
                              : "Resolved",
                        ] as const
                      ).map((stage, index) => {
                        const isCancelled = ticket.status === "Cancelled";
                        const isEscalated = ticket.status === "Escalated";
                        const activeIndex =
                          ticket.status === "Resolved" ||
                          isCancelled ||
                          isEscalated
                            ? 3
                            : ticket.status === "In Progress"
                              ? 2
                              : 1;
                        const complete = index <= activeIndex;
                        const stepStyle =
                          index === 3 && isCancelled
                            ? "border-rose-300 bg-rose-50 text-rose-900"
                            : index === 3 && isEscalated
                              ? "border-red-300 bg-red-50 text-red-900"
                              : complete
                                ? index === 2 && ticket.status === "In Progress"
                                  ? "border-blue-300 bg-blue-50 text-blue-900"
                                  : index === 1 && ticket.status === "Open"
                                    ? "border-amber-300 bg-amber-50 text-amber-900"
                                    : "border-emerald-200 bg-emerald-50 text-emerald-800"
                                : "border-slate-200 bg-white text-slate-400";
                        return (
                          <li
                            key={`${ticket.id}-stage-${index}`}
                            className={`rounded-lg border p-2.5 text-[11px] font-semibold sm:text-xs ${stepStyle}`}
                          >
                            <span className="block font-mono">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            <span className="mt-1 block leading-tight">
                              {stage}
                            </span>
                          </li>
                        );
                      })}
                    </ol>

                    {ticket.admin_remark && (
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-950">
                        <span className="font-bold uppercase tracking-wide text-emerald-800">
                          Department Remark:
                        </span>{" "}
                        {ticket.admin_remark}
                      </div>
                    )}

                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-slate-900">
                        {ticket.english_summary}
                      </p>
                      <p className="line-clamp-2 text-[11px] text-slate-500">
                        {ticket.description}
                      </p>
                    </div>

                    <TicketDetailsGrid
                      ticket={ticket}
                      supported={supportedTicketIds.includes(ticket.ticket_id)}
                      supporting={supportingId === ticket.id}
                      onSupport={(tkt) => void handleSupportTicket(tkt)}
                    />

                    {ticket.duplicate_of_ticket_id && (
                      <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-[11px] text-amber-800">
                        Linked Duplicate of{" "}
                        <span className="font-mono font-bold">
                          {ticket.duplicate_of_ticket_id}
                        </span>
                      </div>
                    )}

                    {ticket.photos.length > 0 && (
                      <div className="flex items-center gap-2">
                        <Camera className="h-3.5 w-3.5 text-slate-400" />
                        <div className="flex gap-1.5">
                          {ticket.photos.map((photoUrl, idx) => (
                            <button
                              key={`${ticket.ticket_id}-tracker-photo-${idx}`}
                              type="button"
                              onClick={() =>
                                setModalPhotos({
                                  photos: ticket.photos,
                                  ticketId: ticket.ticket_id,
                                  index: idx,
                                })
                              }
                              className="overflow-hidden rounded-lg border border-slate-200 hover:ring-2 hover:ring-teal-500"
                            >
                              <img
                                src={photoUrl}
                                alt={`${ticket.ticket_id} evidence ${idx + 1}`}
                                className="h-12 w-12 object-cover"
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {ticket.ai_action_brief?.localized_reply && (
                      <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3">
                        <div className="text-[11px] font-semibold text-indigo-800">
                          {t.localizedReplyTitle}
                        </div>
                        <p className="mt-1 text-xs text-indigo-950">
                          {ticket.ai_action_brief.localized_reply}
                        </p>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                trackerSearched && (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-600">
                    {t.trackerNotFound}
                  </div>
                )
              )}
            </div>
          </section>
        </aside>}
      </div>

      {/* BOTTOM SECTION: Step 2: AI Verification & Formal Complaint Letter (A4 Layout) */}
      {mode === "register" && (
      <section
        id="step2-verification"
        ref={step2Ref}
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="no-print flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {t.step2Title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">{t.step2Subtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <CategoryBadge category={complaintTitle} />
            <AreaTypeBadge areaType={areaType} />
            <span className="rounded-md bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
              {photos.length} Photo(s) Attached
            </span>
          </div>
        </div>

        {/* Prominent Green Success Confirmation Banner after Submission */}
        {submissionResult && (
          <div
            ref={successBannerRef}
            className="no-print mt-6 space-y-5 rounded-2xl border-2 border-emerald-500 bg-emerald-50 p-6 shadow-md"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-xs">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-emerald-950">
                    ✅ Grievance Successfully Submitted to the Officer
                    Dashboard!
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-emerald-800">
                    {submissionResult.emailNotification.status === "sent"
                      ? t.emailSentNote
                      : t.emailSimulatedNote}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-2.5 text-white">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">
                    Generated Ticket ID
                  </div>
                  <div className="font-mono text-lg font-bold">
                    {submissionResult.grievance.ticket_id}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void handleCopyTicketId(
                      submissionResult.grievance.ticket_id,
                    )
                  }
                  className="ml-2 inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-teal-300 transition hover:bg-slate-700"
                >
                  {copiedTicketId ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Copied ✓
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy ID
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Grouped Area Notice when matched with existing same-area complaint */}
            {submissionResult.grievance.is_duplicate &&
              submissionResult.grievance.duplicate_of_ticket_id && (
                <div className="flex items-start gap-3 rounded-xl border border-teal-300 bg-white p-4 text-sm text-slate-900">
                  <Layers className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" />
                  <p className="leading-relaxed">
                    Your complaint has been recorded in full and linked to
                    existing active case{" "}
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/track?ticket=${encodeURIComponent(submissionResult.grievance.duplicate_of_ticket_id!)}`)
                      }
                      className="font-mono font-bold text-teal-800 underline hover:text-teal-950"
                    >
                      {submissionResult.grievance.duplicate_of_ticket_id}
                    </button>{" "}
                    in{" "}
                    <strong>
                      {submissionResult.grievance.locality
                        ? `${submissionResult.grievance.locality}, `
                        : ""}
                      {submissionResult.grievance.taluk}
                    </strong>{" "}
                    (now{" "}
                    <strong>
                      {submissionResult.masterAffectedCount} Citizens Affected
                    </strong>
                    ) to prioritize faster resolution.
                  </p>
                </div>
              )}

            <div className="grid gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-emerald-200 bg-white p-3.5">
                <div className="text-xs font-medium text-slate-500">
                  {t.locationLabel}
                </div>
                <div className="mt-1 text-sm font-bold text-slate-900">
                  {submissionResult.grievance.locality
                    ? `${submissionResult.grievance.locality}, `
                    : ""}
                  {submissionResult.grievance.taluk},{" "}
                  {submissionResult.grievance.district}
                </div>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-white p-3.5">
                <div className="text-xs font-medium text-slate-500">
                  {t.routedDeptLabel}
                </div>
                <div className="mt-1.5">
                  <AuthorityBadge
                    authority={submissionResult.grievance.routed_department}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-white p-3.5">
                <div className="text-xs font-medium text-slate-500">
                  {t.urgencyLabel}
                </div>
                <div className="mt-1.5">
                  <UrgencyBadge urgency={submissionResult.grievance.urgency} />
                </div>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-white p-3.5">
                <div className="text-xs font-medium text-slate-500">
                  {t.slaCountdownLabel}
                </div>
                <div className="mt-1.5">
                  <SlaTimerPill
                    deadline={submissionResult.grievance.sla_deadline}
                    status={submissionResult.grievance.status}
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  navigate(`/track?ticket=${encodeURIComponent(submissionResult.grievance.ticket_id)}`)
                }
                className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
              >
                <Search className="h-4 w-4" />
                Track My Ticket
              </button>

              <button
                type="button"
                onClick={handleResetForm}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Submit Another Grievance
              </button>

              <a
                href={buildWhatsAppShareUrl(submissionResult.grievance)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-600 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50"
              >
                <Share2 className="h-4 w-4" />
                {t.shareWhatsApp}
                <ExternalLink className="h-3.5 w-3.5 opacity-80" />
              </a>
            </div>
          </div>
        )}

        {verifying ? (
          <div className="no-print mt-6 flex items-center justify-center gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/50 p-10 text-sm font-semibold text-indigo-800">
            <Loader2 className="h-5 w-5 animate-spin" />
            {t.verifyingBtn}
          </div>
        ) : !verificationResult ? (
          <div className="no-print mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 p-6 text-center sm:flex-row sm:text-left">
            <div className="flex items-center gap-3">
              <Lock className="h-5 w-5 shrink-0 text-slate-400" />
              <p className="text-sm text-slate-600">{t.step2WaitingDesc}</p>
            </div>
            <button
              type="button"
              onClick={() => void runVerification()}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
            >
              <FileCheck2 className="h-4 w-4" />
              {t.verifyBtn}
            </button>
          </div>
        ) : verificationResult.status === "INVALID" ? (
          /* INVALID — Department / Evidence Mismatch Card */
          <div
            role="alert"
            className="no-print mt-6 space-y-4 rounded-2xl border-2 border-red-300 bg-red-50/80 p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 text-red-800">
                <ShieldX className="h-6 w-6 shrink-0 text-red-600" />
                <div>
                  <h3 className="text-base font-bold">{t.invalidTitle}</h3>
                  <p className="text-xs font-medium text-red-700">
                    {verificationResult.verification_basis}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                {t.suggestedDeptLabel}:{" "}
                {t.categories[verificationResult.suggested_department]}
              </span>
            </div>

            <p className="rounded-xl border border-red-200 bg-white p-4 text-sm leading-relaxed text-red-950">
              {verificationResult.mismatch_reason}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2 text-xs font-medium text-red-800">
                <Lock className="h-4 w-4 shrink-0" />
                <span>{t.lockedNotice}</span>
              </div>

              <button
                type="button"
                onClick={() =>
                  void handleSwitchAndReverify(
                    verificationResult.suggested_department,
                  )
                }
                className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-700"
              >
                <RefreshCw className="h-4 w-4" />
                {t.switchAndReverifyBtn} (
                {t.categories[verificationResult.suggested_department]})
              </button>
            </div>
          </div>
        ) : (
          a4Fields && (
            /* APPROVED — Toolbar + A4 Formal Complaint Letter Sheet */
            <div className="mt-6 space-y-5">
              {/* Approval Status Badge */}
              <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-4">
                <div className="flex items-center gap-2.5 text-emerald-900">
                  <ShieldCheck className="h-6 w-6 shrink-0 text-emerald-600" />
                  <div>
                    <div className="text-sm font-bold">{t.approvedTitle}</div>
                    <div className="text-xs font-medium text-emerald-800">
                      {verificationResult.verification_basis} • Ref:{" "}
                      <span className="font-mono font-bold">
                        {a4Fields.referenceNumber}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {verificationResult.id_verified && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400 bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
                      ✅ Government ID Proof Attached &amp; Verified
                      {a4Fields.govtIdType &&
                      a4Fields.govtIdType !== "Government ID Proof"
                        ? ` (${a4Fields.govtIdType})`
                        : ""}
                    </span>
                  )}
                  <span className="rounded-full border border-emerald-300 bg-white px-3 py-1 text-xs font-semibold text-emerald-800">
                    {t.categories[complaintTitle]} • {verificationResult.source}
                  </span>
                </div>
              </div>

              {/* Action Toolbar Above the A4 Letter */}
              <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-100/80 p-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditingLetter((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                      isEditingLetter
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                    }`}
                  >
                    {isEditingLetter ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Save Changes
                      </>
                    ) : (
                      <>
                        <Pencil className="h-3.5 w-3.5" />
                        Edit Letter
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingLetter(false);
                      window.setTimeout(() => window.print(), 50);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print A4 Letter
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      triggerLetterDownload(a4Fields, photos, "html")
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download Letter (.html)
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      triggerLetterDownload(a4Fields, photos, "doc")
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download (.doc)
                  </button>
                </div>

                {!submissionResult && (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void handleFinalSubmit()}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {t.finalSubmittingBtn}
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Approve &amp; Submit Grievance
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* A4 Formal Complaint Letter Sheet (210mm x 297mm) */}
              <div className="rounded-2xl bg-slate-200/70 p-3 sm:p-6 print:bg-transparent print:p-0">
                <A4ComplaintLetter
                  fields={a4Fields}
                  photos={photos}
                  isEditing={isEditingLetter}
                  onChangeField={handleA4FieldChange}
                />
              </div>
            </div>
          )
        )}
      </section>
      )}

      {modalPhotos && (
        <PhotoModal
          photos={modalPhotos.photos}
          ticketId={modalPhotos.ticketId}
          initialIndex={modalPhotos.index}
          onClose={() => setModalPhotos(null)}
        />
      )}
    </div>
  );
}
