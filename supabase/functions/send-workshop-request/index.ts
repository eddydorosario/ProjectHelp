import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") ?? "";
const FROM = "Project HELP <info@projecthelp.nl>";
const ADMIN_EMAIL = "info@projecthelp.nl";

const TOPIC_LABELS: Record<string, string> = {
  mentale_gezondheid: "Mentale gezondheid & veerkracht",
  identiteit: "Identiteit & zelfwaarde",
  sociale_druk: "Sociale druk & peergroep",
  relaties: "Relaties & grenzen",
  toekomst: "Toekomst & stress",
  anders: "Anders",
};

const AGE_LABELS: Record<string, string> = {
  "10_12": "10–12 jaar (basisschool)",
  "12_15": "12–15 jaar (onderbouw)",
  "15_18": "15–18 jaar (bovenbouw)",
  "18_25": "18–25 jaar (MBO / HBO)",
  gemengd: "Gemengde groep",
};

function row(label: string, value: string | undefined | null) {
  if (!value) return "";
  return `
    <tr>
      <td style="padding:10px 16px;border-bottom:1px solid #1a1f2e;color:#6b7280;font-size:13px;white-space:nowrap;width:160px;">${label}</td>
      <td style="padding:10px 16px;border-bottom:1px solid #1a1f2e;color:#e5e7eb;font-size:13px;">${value}</td>
    </tr>`;
}

function adminEmailHtml(data: Record<string, string | undefined | null>): string {
  return `<!DOCTYPE html>
<html lang="nl">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nieuwe Workshop Aanvraag</title></head>
<body style="margin:0;padding:0;background:#0a0c10;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0c10;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

        <!-- Header -->
        <tr><td style="background:linear-gradient(135deg,#0d1117 0%,#0f1520 100%);border:1px solid #1e2535;border-radius:16px 16px 0 0;padding:36px 40px 32px;">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px;">
            <div style="width:40px;height:40px;background:rgba(249,115,22,0.12);border:1px solid rgba(249,115,22,0.25);border-radius:10px;display:flex;align-items:center;justify-content:center;">
              <span style="font-size:20px;">📋</span>
            </div>
            <span style="color:#f97316;font-size:11px;font-weight:600;letter-spacing:0.2em;text-transform:uppercase;">Nieuwe Aanvraag</span>
          </div>
          <h1 style="color:#f9fafb;font-size:24px;font-weight:700;margin:0 0 8px;letter-spacing:-0.025em;">Workshop aanvraag ontvangen</h1>
          <p style="color:#6b7280;font-size:14px;margin:0;">Er is een nieuwe workshop aanvraag binnengekomen via de website.</p>
        </td></tr>

        <!-- Body -->
        <tr><td style="background:#0d1117;border-left:1px solid #1e2535;border-right:1px solid #1e2535;padding:0;">
          <table width="100%" cellpadding="0" cellspacing="0">
            ${row("School / Organisatie", data.school)}
            ${row("Contactpersoon", data.contactpersoon)}
            ${row("E-mailadres", data.email)}
            ${row("Telefoon", data.telefoon)}
            ${row("Stad", data.stad)}
            ${row("Workshop onderwerp", data.onderwerp ? (TOPIC_LABELS[data.onderwerp] ?? data.onderwerp) : null)}
            ${row("Leeftijdsgroep", data.leeftijdsgroep ? (AGE_LABELS[data.leeftijdsgroep] ?? data.leeftijdsgroep) : null)}
            ${row("Gewenste datum", data.preferred_date)}
          </table>
        </td></tr>

        <!-- Message -->
        ${data.bericht ? `
        <tr><td style="background:#0d1117;border-left:1px solid #1e2535;border-right:1px solid #1e2535;padding:0 0 0 0;">
          <div style="margin:0;padding:20px 40px;border-top:1px solid #1a1f2e;">
            <p style="color:#6b7280;font-size:12px;font-weight:600;letter-spacing:0.15em;text-transform:uppercase;margin:0 0 10px;">Bericht</p>
            <p style="color:#d1d5db;font-size:14px;line-height:1.75;margin:0;white-space:pre-wrap;">${data.bericht}</p>
          </div>
        </td></tr>` : ""}

        <!-- CTA -->
        <tr><td style="background:#0d1117;border-left:1px solid #1e2535;border-right:1px solid #1e2535;padding:28px 40px;">
          <a href="https://projecthelp.nl/admin/aanvragen" style="display:inline-block;background:linear-gradient(135deg,#ea580c,#f97316);color:#fff;text-decoration:none;font-size:14px;font-weight:600;padding:12px 24px;border-radius:10px;">
            Bekijk aanvraag in admin →
          </a>
        </td></tr>

        <!-- Footer -->
        <tr><td style="background:#080a0e;border:1px solid #1e2535;border-top:none;border-radius:0 0 16px 16px;padding:24px 40px;">
          <p style="color:#374151;font-size:12px;margin:0;">Project HELP · info@projecthelp.nl · projecthelp.nl</p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function confirmationEmailHtml(data: Record<string, string | undefined | null>): string {
  return `<!DOCTYPE html>
<html lang="nl">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bedankt voor jouw aanvraag</title></head>
<body style="margin:0;padding:0;background:#0a0c10;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0c10;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

        <!-- Header -->
        <tr><td style="background:linear-gradient(135deg,#0a1a18 0%,#0d2020 50%,#0a1a18 100%);border:1px solid #1a2e2a;border-radius:16px 16px 0 0;padding:40px 40px 36px;text-align:center;">
          <div style="width:56px;height:56px;background:rgba(20,184,166,0.12);border:1px solid rgba(20,184,166,0.25);border-radius:14px;margin:0 auto 20px;display:flex;align-items:center;justify-content:center;">
            <span style="font-size:28px;">✅</span>
          </div>
          <h1 style="color:#f9fafb;font-size:26px;font-weight:700;margin:0 0 10px;letter-spacing:-0.025em;">Bedankt voor jouw aanvraag!</h1>
          <p style="color:#6b7280;font-size:14px;margin:0;line-height:1.6;">Hoi ${data.contactpersoon ?? ""},<br>we hebben jouw workshop aanvraag goed ontvangen.</p>
        </td></tr>

        <!-- What happens next -->
        <tr><td style="background:#0d1117;border-left:1px solid #1e2535;border-right:1px solid #1e2535;padding:32px 40px;">
          <p style="color:#9ca3af;font-size:13px;font-weight:600;letter-spacing:0.15em;text-transform:uppercase;margin:0 0 20px;">Wat gebeurt er nu?</p>
          <table width="100%" cellpadding="0" cellspacing="0">
            ${[
              ["📬", "We beoordelen jouw aanvraag", "Ons team bekijkt de aanvraag zo snel mogelijk."],
              ["📞", "We nemen contact op", "Binnen 2 werkdagen bellen of mailen we je terug."],
              ["🎯", "We stemmen af", "Samen kijken we welke workshop het best past bij jullie groep."],
            ].map(([icon, title, desc]) => `
            <tr>
              <td style="padding:0 0 20px;vertical-align:top;width:44px;">
                <div style="width:36px;height:36px;background:#111827;border:1px solid #1e2535;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:18px;">${icon}</div>
              </td>
              <td style="padding:0 0 20px 14px;vertical-align:top;">
                <p style="color:#e5e7eb;font-size:14px;font-weight:600;margin:0 0 4px;">${title}</p>
                <p style="color:#6b7280;font-size:13px;margin:0;line-height:1.6;">${desc}</p>
              </td>
            </tr>`).join("")}
          </table>
        </td></tr>

        <!-- Summary -->
        <tr><td style="background:#0d1117;border-left:1px solid #1e2535;border-right:1px solid #1e2535;padding:0 40px 32px;">
          <div style="background:#080a0e;border:1px solid #1a1f2e;border-radius:12px;padding:20px 24px;">
            <p style="color:#6b7280;font-size:12px;font-weight:600;letter-spacing:0.15em;text-transform:uppercase;margin:0 0 14px;">Jouw aanvraag</p>
            <table width="100%" cellpadding="0" cellspacing="0">
              ${[
                ["School / Organisatie", data.school],
                ["Contactpersoon", data.contactpersoon],
                ["E-mailadres", data.email],
                ["Workshop onderwerp", data.onderwerp ? (TOPIC_LABELS[data.onderwerp] ?? data.onderwerp) : null],
                ["Leeftijdsgroep", data.leeftijdsgroep ? (AGE_LABELS[data.leeftijdsgroep] ?? data.leeftijdsgroep) : null],
                ["Stad", data.stad],
              ].filter(([, v]) => v).map(([label, value]) => `
              <tr>
                <td style="padding:6px 0;color:#6b7280;font-size:12px;width:140px;">${label}</td>
                <td style="padding:6px 0;color:#d1d5db;font-size:12px;">${value}</td>
              </tr>`).join("")}
            </table>
          </div>
        </td></tr>

        <!-- Footer -->
        <tr><td style="background:#080a0e;border:1px solid #1e2535;border-top:none;border-radius:0 0 16px 16px;padding:28px 40px;text-align:center;">
          <p style="color:#9ca3af;font-size:14px;margin:0 0 8px;">Vragen? Stuur een mail naar <a href="mailto:info@projecthelp.nl" style="color:#14b8a6;text-decoration:none;">info@projecthelp.nl</a></p>
          <p style="color:#374151;font-size:12px;margin:0;">Project HELP · projecthelp.nl</p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

async function sendEmail(to: string, subject: string, html: string): Promise<boolean> {
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: FROM, to, subject, html }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();

    // Honeypot check
    if (body._hp) {
      return new Response(JSON.stringify({ ok: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { school, contactpersoon, email, telefoon, stad, onderwerp, leeftijdsgroep, bericht, preferred_date } = body;

    // Validate required fields
    if (!school?.trim() || !contactpersoon?.trim() || !email?.trim()) {
      return new Response(JSON.stringify({ error: "Vul school, contactpersoon en e-mail in." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Basic email format check
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return new Response(JSON.stringify({ error: "Ongeldig e-mailadres." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = { school, contactpersoon, email, telefoon, stad, onderwerp, leeftijdsgroep, bericht, preferred_date };

    // Save to Supabase
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { error: dbErr } = await supabase.from("workshop_requests").insert({
      school: school.trim(),
      contactpersoon: contactpersoon.trim(),
      email: email.trim().toLowerCase(),
      telefoon: telefoon?.trim() || null,
      stad: stad?.trim() || null,
      onderwerp: onderwerp || null,
      leeftijdsgroep: leeftijdsgroep || null,
      bericht: bericht?.trim() || null,
      preferred_date: preferred_date || null,
      status: "nieuw",
    });

    if (dbErr) {
      console.error("DB error:", dbErr);
      return new Response(JSON.stringify({ error: "Database fout. Probeer opnieuw." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Send emails in parallel
    const [adminOk, confirmOk] = await Promise.all([
      sendEmail(
        ADMIN_EMAIL,
        `📋 Nieuwe workshop aanvraag — ${school}`,
        adminEmailHtml(data)
      ),
      sendEmail(
        email.trim().toLowerCase(),
        "Bedankt voor jouw workshop aanvraag — Project HELP",
        confirmationEmailHtml(data)
      ),
    ]);

    return new Response(
      JSON.stringify({ ok: true, emailsSent: { admin: adminOk, confirmation: confirmOk } }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Edge function error:", err);
    return new Response(JSON.stringify({ error: "Interne serverfout." }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
