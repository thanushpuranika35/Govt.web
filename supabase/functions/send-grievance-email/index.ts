// Supabase Edge Function: send-grievance-email
// Sends a formatted alert email to the assigned Karnataka department officer
// (and confirmation email if citizen_email is provided) via Gmail SMTP using nodemailer.

import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import nodemailer from "npm:nodemailer@6.9.15";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface GrievanceEmailPayload {
  ticket_id: string;
  citizen_name: string;
  phone_number: string;
  citizen_email: string;
  district: string;
  taluk: string;
  area_type: "Urban" | "Rural";
  locality?: string;
  complaint_title: string;
  routed_department: string;
  recipient_emails?: string[];
  urgency: "High" | "Medium" | "Low";
  urgency_reason: string;
  english_summary: string;
  description: string;
  formal_letter?: string;
  sla_deadline: string;
  is_duplicate?: boolean;
  duplicate_of_ticket_id?: string | null;
}

const CATEGORY_OFFICER_EMAILS: Record<string, string> = {
  Road: Deno.env.get("OFFICER_EMAIL_ROAD") ?? "roads-ka@civic.gov.in",
  Transport:
    Deno.env.get("OFFICER_EMAIL_TRANSPORT") ?? "transport-ka@civic.gov.in",
  Water: Deno.env.get("OFFICER_EMAIL_WATER") ?? "water-ka@civic.gov.in",
  Electricity:
    Deno.env.get("OFFICER_EMAIL_ELECTRICITY") ?? "escom-ka@civic.gov.in",
  Drainage:
    Deno.env.get("OFFICER_EMAIL_DRAINAGE") ?? "drainage-ka@civic.gov.in",
  Garbage: Deno.env.get("OFFICER_EMAIL_GARBAGE") ?? "waste-ka@civic.gov.in",
};

function urgencyBadgeColor(urgency: string): string {
  if (urgency === "High") return "#dc2626";
  if (urgency === "Medium") return "#d97706";
  return "#059669";
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const payload: GrievanceEmailPayload = await req.json();

    const gmailUser = Deno.env.get("GMAIL_USER");
    const gmailAppPassword = Deno.env.get("GMAIL_APP_PASSWORD");

    if (!gmailUser || !gmailAppPassword) {
      return new Response(
        JSON.stringify({
          sent: false,
          reason:
            "Missing GMAIL_USER or GMAIL_APP_PASSWORD environment secrets.",
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: gmailUser,
        pass: gmailAppPassword,
      },
    });

    const officerEmails =
      Array.isArray(payload.recipient_emails) &&
      payload.recipient_emails.length > 0
        ? payload.recipient_emails
        : [
            CATEGORY_OFFICER_EMAILS[payload.complaint_title] ??
              "civic-desk-ka@civic.gov.in",
          ];
    const formattedDeadline = new Date(payload.sla_deadline).toLocaleString(
      "en-IN",
      {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Kolkata",
      },
    );
    const badgeColor = urgencyBadgeColor(payload.urgency);
    const locationLabel = [payload.locality, payload.taluk, payload.district]
      .filter(Boolean)
      .join(", ");

    const officerHtml = `
      <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;color:#0f172a;background:#f8fafc;padding:24px;border-radius:12px;">
        <div style="background:${badgeColor};color:#ffffff;padding:18px 24px;border-radius:10px 10px 0 0;">
          <h2 style="margin:0;font-size:18px;">[${escapeHtml(payload.urgency.toUpperCase())} SLA] ${escapeHtml(payload.ticket_id)} — ${escapeHtml(payload.complaint_title)}</h2>
          <p style="margin:4px 0 0;font-size:13px;opacity:0.95;">${escapeHtml(locationLabel)} (${escapeHtml(payload.area_type)}) • ${escapeHtml(payload.routed_department)}</p>
        </div>
        <div style="background:#ffffff;padding:24px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 10px 10px;">
          <p style="margin-top:0;"><strong>AI Triage Summary:</strong> ${escapeHtml(payload.english_summary)}</p>
          <p><strong>Urgency Rationale:</strong> ${escapeHtml(payload.urgency_reason)}</p>
          <blockquote style="margin:8px 0 16px;padding:12px;border-left:4px solid #cbd5e1;background:#f8fafc;color:#334155;">
            ${escapeHtml(payload.description)}
          </blockquote>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr>
              <td style="padding:6px 0;color:#64748b;width:36%;">Citizen</td>
              <td style="padding:6px 0;">${escapeHtml(payload.citizen_name)} (${escapeHtml(payload.phone_number)} • ${escapeHtml(payload.citizen_email)})</td>
            </tr>
            <tr>
              <td style="padding:6px 0;color:#64748b;">SLA Deadline</td>
              <td style="padding:6px 0;font-weight:700;color:#dc2626;">${escapeHtml(formattedDeadline)} IST</td>
            </tr>
            ${
              payload.is_duplicate
                ? `<tr><td style="padding:6px 0;color:#64748b;">Duplicate Link</td><td style="padding:6px 0;">Linked to ${escapeHtml(payload.duplicate_of_ticket_id ?? "")}</td></tr>`
                : ""
            }
          </table>
        </div>
      </div>
    `;

    const mailTasks = [
      transporter.sendMail({
        from: `"CivicPulse Karnataka" <${gmailUser}>`,
        to: officerEmails.join(", "),
        replyTo: payload.citizen_email,
        subject: `[${payload.urgency} SLA] ${payload.ticket_id} — ${payload.complaint_title} (${payload.taluk}, ${payload.district})`,
        html: officerHtml,
      }),
      transporter.sendMail({
        from: `"CivicPulse Karnataka" <${gmailUser}>`,
        to: payload.citizen_email,
        subject: `[${payload.ticket_id}] Grievance Registered — ${payload.routed_department}`,
        html: `<p>Dear ${escapeHtml(payload.citizen_name)}, your grievance <strong>${escapeHtml(payload.ticket_id)}</strong> (${escapeHtml(payload.complaint_title)} in ${escapeHtml(locationLabel)}) has been routed to <strong>${escapeHtml(payload.routed_department)}</strong>. SLA Target: ${escapeHtml(formattedDeadline)} IST.</p>`,
      }),
    ];

    await Promise.all(mailTasks);

    return new Response(
      JSON.stringify({
        sent: true,
        officerEmails,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        sent: false,
        error: error instanceof Error ? error.message : String(error),
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
