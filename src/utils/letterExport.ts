import type { A4LetterFields, Grievance } from "../types/grievance";

export function grievanceToA4Fields(ticket: Grievance): A4LetterFields {
  const dateStr = new Date(ticket.created_at).toLocaleDateString("en-GB");

  const exactLocation = [
    ticket.locality,
    `${ticket.taluk} Taluk`,
    `${ticket.district} District`,
  ]
    .filter(Boolean)
    .join(", ");

  let parsedDepartment = ticket.routed_department;
  let parsedSubject = `${ticket.complaint_title} Issue at ${ticket.locality || ticket.taluk}, ${ticket.taluk}`;
  let parsedProblem = ticket.english_summary;
  let parsedLocation = exactLocation;

  if (ticket.formal_letter) {
    const subjMatch = ticket.formal_letter.match(
      /^Subject:\s*Formal Complaint Regarding\s+(.+)$/m,
    );
    if (subjMatch) {
      parsedSubject = subjMatch[1].trim() || parsedSubject;
    }

    const toDeptMatch = ticket.formal_letter.match(
      /^To,\s*\r?\nThe Concerned Officer,\s*\r?\n(.+?),?\s*$/m,
    );
    if (toDeptMatch) {
      parsedDepartment = toDeptMatch[1].replace(/,$/, "").trim() || parsedDepartment;
    }

    const bodyMatch = ticket.formal_letter.match(
      /I am writing to formally bring to your attention an issue regarding ([\s\S]+?) at (.+?)\. This problem/,
    );
    if (bodyMatch) {
      parsedProblem = bodyMatch[1].trim() || parsedProblem;
      parsedLocation = bodyMatch[2].trim() || parsedLocation;
    }
  }

  return {
    fromLine: `${ticket.citizen_name}`,
    departmentName: parsedDepartment,
    recipientEmails: ticket.recipient_emails,
    talukOffice: `${ticket.taluk} Taluk`,
    districtName: ticket.district,
    areaType: ticket.area_type,
    dateStr,
    subject: parsedSubject,
    briefIssue: parsedProblem,
    detailedProblem: parsedProblem,
    exactLocation: parsedLocation,
    durationText: ticket.duration || "past few days",
    affectedGroup: "local residents and commuters",
    citizenName: ticket.citizen_name,
    citizenAddress: `${parsedLocation}, Karnataka`,
    citizenPhone: ticket.phone_number,
    citizenEmail: ticket.citizen_email,
    referenceNumber: ticket.ticket_id,
    attachmentsLabel:
      ticket.govt_id_type && ticket.photos.length > 0
        ? `Verified ID Proof (${ticket.govt_id_type}), Photographic Evidence`
        : ticket.govt_id_type
          ? `Verified ID Proof (${ticket.govt_id_type})`
          : ticket.photos.length > 0
            ? "Photographic Evidence"
            : "None",
    govtIdType: ticket.govt_id_type ?? undefined,
    govtIdProof: ticket.govt_id_proof ?? undefined,
    govtIdFileName: ticket.govt_id_filename ?? undefined,
    idVerified: ticket.id_verified ?? Boolean(ticket.govt_id_type && ticket.govt_id_proof),
  };
}

export function serializeA4LetterText(fields: A4LetterFields): string {
  const localityTalukLine = fields.exactLocation.includes(", ")
    ? fields.exactLocation.replace(/,\s*[^,]+ District$/, "")
    : fields.talukOffice;
  const toTalukLine = fields.talukOffice.replace(
    / (Municipal Office|Taluk \/ Grama Panchayat)$/,
    " Taluk",
  );

  const idDisplayLabel =
    fields.govtIdType && fields.govtIdType !== "Government ID Proof"
      ? `${fields.govtIdType} — Attached`
      : "Attached";
  const idLine =
    fields.govtIdType || fields.govtIdProof
      ? `\nVerified ID Proof: ${idDisplayLabel}${
          fields.idVerified ? " (Government ID Proof Attached & Verified)" : ""
        }`
      : "";

  return `From,
${fields.citizenName}
${localityTalukLine},
${fields.districtName} District, Karnataka
Phone: ${fields.citizenPhone}
Email: ${fields.citizenEmail}${idLine}

Date: ${fields.dateStr}

To,
The Concerned Officer,
${fields.departmentName},
${toTalukLine}, ${fields.districtName} District,
Karnataka.

Subject: Formal Complaint Regarding ${fields.subject}

Respected Sir/Madam,

I am writing to formally bring to your attention an issue regarding ${fields.detailedProblem} at ${fields.exactLocation}. This problem has been causing severe inconvenience to local residents and commuters.

I kindly request your department to inspect the location and take the necessary action to resolve this issue at the earliest.

Thank you for your time and consideration.

Yours faithfully,

${fields.citizenName}
Phone: ${fields.citizenPhone}
Email: ${fields.citizenEmail}`;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function buildStandaloneA4Html(
  fields: A4LetterFields,
  photos: string[],
  forWordDoc = false,
): string {
  const localityTalukLine = fields.exactLocation.includes(", ")
    ? fields.exactLocation.replace(/,\s*[^,]+ District$/, "")
    : fields.talukOffice;
  const toTalukLine = fields.talukOffice.replace(
    / (Municipal Office|Taluk \/ Grama Panchayat)$/,
    " Taluk",
  );

  const idProofIsPdf = Boolean(
    fields.govtIdProof && fields.govtIdProof.startsWith("data:application/pdf"),
  );
  const idDisplayHtmlLabel =
    fields.govtIdType && fields.govtIdType !== "Government ID Proof"
      ? `${escapeHtml(fields.govtIdType)} — Attached`
      : "Attached";
  const idProofHtml =
    fields.govtIdType || fields.govtIdProof
      ? `<div style="margin-top:24px;padding-top:16px;border-top:1px solid #e2e8f0;page-break-inside:avoid;">
           <div style="font-weight:600;margin-bottom:6px;">Verified ID Proof: ${idDisplayHtmlLabel}</div>
           ${
             fields.idVerified
               ? `<div style="display:inline-block;margin-bottom:10px;padding:3px 10px;border-radius:999px;background:#dcfce7;border:1px solid #86efac;color:#14532d;font-size:12px;font-weight:700;">Government ID Proof Attached &amp; Verified</div>`
               : ""
           }
           ${
             fields.govtIdProof
               ? idProofIsPdf
                 ? `<div style="padding:12px 14px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;font-size:13px;">PDF Document Attached: ${escapeHtml(fields.govtIdFileName || "Govt-ID-Proof.pdf")}</div>`
                 : `<img src="${fields.govtIdProof}" alt="Verified Government ID Proof (${escapeHtml(fields.govtIdType || "ID")})" style="max-width:340px;max-height:220px;object-fit:contain;border-radius:4px;border:1px solid #cbd5e1;display:block;background:#f8fafc;" />`
               : ""
           }
         </div>`
      : "";

  const photosHtml =
    photos.length > 0
      ? `<div style="margin-top:28px;padding-top:18px;border-top:1px solid #e2e8f0;page-break-inside:avoid;">
           <div style="font-weight:600;margin-bottom:12px;">Attachments: Photographic Evidence</div>
           <div style="display:grid;grid-template-columns:repeat(${photos.length >= 2 ? 2 : 1},1fr);gap:14px;">
             ${photos
               .map(
                 (url, idx) =>
                   `<img src="${url}" alt="Photographic Evidence ${idx + 1}" style="width:100%;max-height:256px;object-fit:cover;border-radius:4px;border:1px solid #cbd5e1;display:block;" />`,
               )
               .join("")}
           </div>
         </div>`
      : "";

  const wordNs = forWordDoc
    ? `xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"`
    : "";

  return `<!DOCTYPE html>
<html lang="en" ${wordNs}>
<head>
  <meta charset="UTF-8" />
  <title>Formal Complaint Letter - ${escapeHtml(fields.referenceNumber)}</title>
  <style>
    @page { size: A4 portrait; margin: 12mm; }
    body { margin: 0; padding: 24px; background: #f1f5f9; font-family: Inter, system-ui, -apple-system, sans-serif; color: #0f172a; line-height: 1.65; }
    .a4-sheet { max-width: 210mm; margin: 0 auto; background: #ffffff; border: 1px solid #cbd5e1; padding: 48px 56px; box-sizing: border-box; font-size: 15px; }
    .block { margin-bottom: 22px; }
    @media print {
      body { background: #ffffff; padding: 0; }
      .a4-sheet { border: none; padding: 8mm 10mm; max-width: 100%; }
    }
  </style>
</head>
<body>
  <div class="a4-sheet">
    <div class="block">
      <div><strong>From,</strong></div>
      <div>${escapeHtml(fields.citizenName)}</div>
      <div>${escapeHtml(localityTalukLine)},</div>
      <div>${escapeHtml(fields.districtName)} District, Karnataka</div>
      <div>Phone: ${escapeHtml(fields.citizenPhone)}</div>
      <div>Email: ${escapeHtml(fields.citizenEmail)}</div>
      ${
        fields.govtIdType || fields.govtIdProof
          ? `<div>Verified ID Proof: ${idDisplayHtmlLabel}</div>`
          : ""
      }
    </div>

    <div class="block"><strong>Date:</strong> ${escapeHtml(fields.dateStr)}</div>

    <div class="block">
      <div><strong>To,</strong></div>
      <div>The Concerned Officer,</div>
      <div>${escapeHtml(fields.departmentName)},</div>
      <div>${escapeHtml(toTalukLine)}, ${escapeHtml(fields.districtName)} District,</div>
      <div>Karnataka.</div>
    </div>

    <div class="block"><strong>Subject: Formal Complaint Regarding ${escapeHtml(fields.subject)}</strong></div>

    <p>Respected Sir/Madam,</p>

    <p>
      I am writing to formally bring to your attention an issue regarding
      ${escapeHtml(fields.detailedProblem)} at ${escapeHtml(fields.exactLocation)}.
      This problem has been causing severe inconvenience to local residents and commuters.
    </p>

    <p>
      I kindly request your department to inspect the location and take the necessary action
      to resolve this issue at the earliest.
    </p>

    <p>Thank you for your time and consideration.</p>

    <div style="margin-top:24px;">
      <p>Yours faithfully,</p>
      <div><strong>${escapeHtml(fields.citizenName)}</strong></div>
      <div>Phone: ${escapeHtml(fields.citizenPhone)}</div>
      <div>Email: ${escapeHtml(fields.citizenEmail)}</div>
      ${
        fields.govtIdType || fields.govtIdProof
          ? `<div>Verified ID Proof: ${idDisplayHtmlLabel}</div>`
          : ""
      }
    </div>

    ${idProofHtml}
    ${photosHtml}
  </div>
</body>
</html>`;
}

export function triggerLetterDownload(
  fields: A4LetterFields,
  photos: string[],
  format: "html" | "doc",
): void {
  const content = buildStandaloneA4Html(fields, photos, format === "doc");
  const mime =
    format === "doc"
      ? "application/msword;charset=utf-8"
      : "text/html;charset=utf-8";
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${fields.referenceNumber}-Formal-Complaint-Letter.${format}`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
