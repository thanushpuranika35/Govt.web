import type { A4LetterFields } from "../types/grievance";
import { isPdfDataUrl } from "../utils/imageUpload";

interface A4ComplaintLetterProps {
  fields: A4LetterFields;
  photos: string[];
  isEditing?: boolean;
  onChangeField?: <K extends keyof A4LetterFields>(
    key: K,
    value: A4LetterFields[K],
  ) => void;
  onPhotoClick?: (index: number) => void;
  id?: string;
}

export function A4ComplaintLetter({
  fields,
  photos,
  isEditing = false,
  onChangeField,
  onPhotoClick,
  id = "a4-formal-letter",
}: A4ComplaintLetterProps) {
  const inputClass =
    "rounded border border-indigo-300 bg-indigo-50/40 px-2 py-0.5 text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none";

  const localityTalukLine = fields.exactLocation.includes(", ")
    ? fields.exactLocation.replace(/,\s*[^,]+ District$/, "")
    : fields.talukOffice.replace(/ (Municipal Office|Taluk \/ Grama Panchayat)$/, " Taluk");

  const toTalukLine = fields.talukOffice.replace(
    / (Municipal Office|Taluk \/ Grama Panchayat)$/,
    " Taluk",
  );

  return (
    <div
      id={id}
      className="mx-auto max-w-[210mm] border border-slate-300 bg-white p-10 font-sans text-[15px] leading-relaxed text-slate-900 shadow-sm md:p-14"
    >
      {/* From Block */}
      <div className="mb-6 space-y-0.5">
        <div className="font-semibold">From,</div>
        <div>{fields.citizenName}</div>
        {isEditing && onChangeField ? (
          <input
            type="text"
            aria-label="Edit complainant address"
            value={fields.citizenAddress}
            onChange={(e) => onChangeField("citizenAddress", e.target.value)}
            className={`${inputClass} w-80`}
          />
        ) : (
          <>
            <div>{localityTalukLine},</div>
            <div>{fields.districtName} District, Karnataka</div>
          </>
        )}
        <div>Phone: {fields.citizenPhone}</div>
        <div>Email: {fields.citizenEmail}</div>
        {(fields.govtIdType || fields.govtIdProof) && (
          <div className="font-medium text-emerald-800">
            Verified ID Proof:{" "}
            {fields.govtIdType && fields.govtIdType !== "Government ID Proof"
              ? `${fields.govtIdType} — Attached`
              : "Attached"}
          </div>
        )}
      </div>

      {/* Date */}
      <div className="mb-6">
        <span className="font-semibold">Date:</span> {fields.dateStr}
      </div>

      {/* To Block */}
      <div className="mb-6 space-y-0.5">
        <div className="font-semibold">To,</div>
        <div>The Concerned Officer,</div>
        <div>
          {isEditing && onChangeField ? (
            <input
              type="text"
              aria-label="Edit verified department"
              value={fields.departmentName}
              onChange={(e) => onChangeField("departmentName", e.target.value)}
              className={`${inputClass} w-72`}
            />
          ) : (
            `${fields.departmentName},`
          )}
        </div>
        <div>
          {toTalukLine}, {fields.districtName} District,
        </div>
        <div>Karnataka.</div>
      </div>

      {/* Subject */}
      <div className="mb-6 font-semibold">
        Subject: Formal Complaint Regarding{" "}
        {isEditing && onChangeField ? (
          <input
            type="text"
            aria-label="Edit letter subject"
            value={fields.subject}
            onChange={(e) => onChangeField("subject", e.target.value)}
            className={`${inputClass} mt-1 w-full font-semibold`}
          />
        ) : (
          fields.subject
        )}
      </div>

      {/* Salutation & Body */}
      <div className="space-y-4">
        <p>Respected Sir/Madam,</p>

        <p>
          I am writing to formally bring to your attention an issue regarding{" "}
          {isEditing && onChangeField ? (
            <textarea
              rows={2}
              aria-label="Edit complaint summary"
              value={fields.detailedProblem}
              onChange={(e) => onChangeField("detailedProblem", e.target.value)}
              className={`${inputClass} my-1 w-full`}
            />
          ) : (
            fields.detailedProblem
          )}{" "}
          at{" "}
          {isEditing && onChangeField ? (
            <input
              type="text"
              aria-label="Edit exact location"
              value={fields.exactLocation}
              onChange={(e) => onChangeField("exactLocation", e.target.value)}
              className={`${inputClass} w-80`}
            />
          ) : (
            fields.exactLocation
          )}
          . This problem has been causing severe inconvenience to local
          residents and commuters.
        </p>

        <p>
          I kindly request your department to inspect the location and take the
          necessary action to resolve this issue at the earliest.
        </p>

        <p>Thank you for your time and consideration.</p>
      </div>

      {/* Standard Sign-Off */}
      <div className="print-avoid-break mt-6 space-y-4">
        <p>Yours faithfully,</p>
        <div className="space-y-0.5">
          <div className="font-semibold">{fields.citizenName}</div>
          <div>Phone: {fields.citizenPhone}</div>
          <div>Email: {fields.citizenEmail}</div>
        </div>
      </div>

      {/* Verified Government ID Proof Attachment */}
      {(fields.govtIdType || fields.govtIdProof) && (
        <div className="print-avoid-break mt-6 border-t border-slate-200 pt-5">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-slate-900">
              Verified ID Proof:{" "}
              {fields.govtIdType && fields.govtIdType !== "Government ID Proof"
                ? `${fields.govtIdType} — Attached`
                : "Attached"}
            </span>
            {fields.idVerified && (
              <span className="inline-flex items-center rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-900">
                ✅ Government ID Proof Attached &amp; Verified
              </span>
            )}
          </div>
          {fields.govtIdProof &&
            (isPdfDataUrl(fields.govtIdProof) ? (
              <div className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700">
                PDF Document Attached:{" "}
                <span className="font-semibold text-slate-900">
                  {fields.govtIdFileName || "Govt-ID-Proof.pdf"}
                </span>
              </div>
            ) : (
              <img
                src={fields.govtIdProof}
                alt={`Verified Government ID Proof (${fields.govtIdType || "ID"})`}
                className="max-h-52 max-w-xs rounded border border-slate-300 bg-slate-50 object-contain"
              />
            ))}
        </div>
      )}

      {/* Clean Photo Attachment Display (When Uploaded) */}
      {photos.length > 0 && (
        <div className="print-avoid-break mt-8 border-t border-slate-200 pt-5">
          <div className="mb-3 font-semibold text-slate-900">
            Attachments: Photographic Evidence
          </div>
          <div
            className={`grid gap-4 ${
              photos.length >= 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"
            }`}
          >
            {photos.map((photoUrl, idx) =>
              onPhotoClick ? (
                <button
                  key={`letter-photo-${idx}`}
                  type="button"
                  onClick={() => onPhotoClick(idx)}
                  className="block w-full overflow-hidden rounded border border-slate-300 text-left hover:opacity-95"
                >
                  <img
                    src={photoUrl}
                    alt={`Photographic Evidence ${idx + 1}`}
                    className="max-h-64 w-full rounded border border-slate-300 object-cover"
                  />
                </button>
              ) : (
                <img
                  key={`letter-photo-${idx}`}
                  src={photoUrl}
                  alt={`Photographic Evidence ${idx + 1}`}
                  className="max-h-64 w-full rounded border border-slate-300 object-cover"
                />
              ),
            )}
          </div>
        </div>
      )}
    </div>
  );
}
