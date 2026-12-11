// Supabase Edge Function: send-status-email
// Sends an official AnushPath citizen status update email directly via Gmail SMTP.

import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import nodemailer from "npm:nodemailer@6.9.13";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface StatusEmailPayload {
  citizenName?: string;
  citizenEmail?: string;
  ticketId?: string;
  department: string;
  status: string;
  remark?: string | null;
  location?: string;
  updatedAt?: string;
  officialSender?: string;
  recipientEmails?: string[];
  subject?: string;
  bodyText?: string;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function statusBadgeColors(status: string): { bg: string; fg: string } {
  if (status === "Resolved") return { bg: "#dcfce7", fg: "#166534" };
  if (status === "In Progress") return { bg: "#dbeafe", fg: "#1e40af" };
  if (status === "Cancelled") return { bg: "#fee2e2", fg: "#991b1b" };
  if (status === "Escalated") return { bg: "#fef2f2", fg: "#b91c1c" };
  return { bg: "#fef3c7", fg: "#92400e" };
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const payload: StatusEmailPayload = await req.json();
    const ticketId = payload.ticketId?.trim() || "ANUSHPATH-TICKET";
    const department = payload.department?.trim() || "Civic Governance";
    const citizenName = payload.citizenName?.trim() || "Citizen";
    const location = payload.location?.trim() || "Karnataka";
    const remark = payload.remark?.trim() || `Status updated to ${payload.status}.`;
    const officialSender =
      payload.officialSender?.trim() || `${department.toLowerCase()}@anushpath.gov.in`;

    const recipients = Array.from(
      new Set(
        [
          ...(Array.isArray(payload.recipientEmails) ? payload.recipientEmails : []),
          ...(payload.citizenEmail ? [payload.citizenEmail] : []),
        ]
          .map((e) => e.trim())
          .filter(Boolean),
      ),
    );

    if (recipients.length === 0) {
      return new Response(
        JSON.stringify({ success: false, error: "No recipient email addresses provided." }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const gmailUser = Deno.env.get("GMAIL_USER");
    const gmailAppPassword = Deno.env.get("GMAIL_APP_PASSWORD");
    if (!gmailUser || !gmailAppPassword) {
      return new Response(
        JSON.stringify({
          success: false,
          error:
            "Gmail SMTP secrets (GMAIL_USER / GMAIL_APP_PASSWORD) are not configured on the send-status-email Edge Function.",
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const subject =
      payload.subject?.trim() ||
      `[AnushPath - ${department} Dept] Grievance Status Update (${ticketId}): ${payload.status}`;

    const textBody =
      payload.bodyText?.trim() ||
      `Dear ${citizenName},\n\nThis is an official status update from AnushPath — ${department} Department.\n\nReference Ticket ID: ${ticketId}\nLocation: ${location}\nCurrent Working Status: ${payload.status}\nCurrent Working Process / Remark: ${remark}\nUpdated At: ${payload.updatedAt ?? new Date().toISOString()}\n\nPlease check full details on the AnushPath Citizen Portal.\n\nRegards,\n${department} Department Control Desk\n${officialSender}`;

    const badge = statusBadgeColors(payload.status);
    const htmlBody = `
      <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;color:#0f172a;background:#f8fafc;padding:24px;border-radius:12px;">
        <div style="background:#0f172a;color:#ffffff;padding:18px 24px;border-radius:10px 10px 0 0;">
          <h2 style="margin:0;font-size:17px;">AnushPath — ${escapeHtml(department)} Department</h2>
          <p style="margin:6px 0 0;font-size:12px;color:#cbd5e1;">Official Grievance Status Notification (${escapeHtml(ticketId)})</p>
        </div>
        <div style="background:#ffffff;padding:22px 24px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 10px 10px;">
          <p style="margin:0 0 12px;font-size:14px;">Dear <strong>${escapeHtml(citizenName)}</strong>,</p>
          <p style="margin:0 0 16px;font-size:13px;color:#334155;">
            Status updated by <strong>${escapeHtml(department)} Department</strong>:
            <span style="display:inline-block;margin-left:6px;padding:3px 10px;border-radius:999px;background:${badge.bg};color:${badge.fg};font-weight:700;font-size:12px;">
              ${escapeHtml(payload.status)}
            </span>
          </p>
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:14px;font-size:13px;line-height:1.6;">
            <div><strong>Reference Ticket ID:</strong> ${escapeHtml(ticketId)}</div>
            <div><strong>Location:</strong> ${escapeHtml(location)}</div>
            <div><strong>Officer Working Note / Remark:</strong> ${escapeHtml(remark)}</div>
            <div><strong>Updated At:</strong> ${escapeHtml(payload.updatedAt ?? new Date().toISOString())}</div>
          </div>
          <p style="margin:16px 0 0;font-size:12px;color:#475569;">
            Check full live complaint details anytime on AnushPath using your Ticket ID or registered phone number.
          </p>
          <p style="margin:16px 0 0;font-size:12px;color:#64748b;">
            Regards,<br/>
            <strong>${escapeHtml(department)} Department Control Desk</strong> (${escapeHtml(officialSender)})
          </p>
        </div>
      </div>
    `;

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: gmailUser,
        pass: gmailAppPassword,
      },
    });

    await transporter.sendMail({
      from: `"AnushPath ${department} Dept" <${gmailUser}>`,
      replyTo: officialSender,
      to: recipients.join(", "),
      subject,
      text: textBody,
      html: htmlBody,
    });

    return new Response(
      JSON.stringify({
        success: true,
        provider: "gmail-smtp",
        recipients,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  } catch (err) {
    return new Response(
      JSON.stringify({
        success: false,
        error:
          err instanceof Error
            ? err.message
            : "Failed to send status email via Gmail SMTP.",
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
