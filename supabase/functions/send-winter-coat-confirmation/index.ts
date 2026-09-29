import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") ?? "";
const FROM = "Project HELP <info@projecthelp.nl>";

function donorEmailHtml(naam: string, aantal: number, locatieNaam: string, straat: string, postcode: string, plaats: string): string {
  return `<!DOCTYPE html>
<html lang="nl">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0a0c10;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0c10;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
        <tr><td style="background:linear-gradient(135deg,#0d1117,#0f1520);border:1px solid #1e2535;border-radius:16px 16px 0 0;padding:40px 40px 36px;text-align:center;">
          <div style="width:56px;height:56px;background:rgba(249,115,22,0.10);border:1px solid rgba(249,115,22,0.22);border-radius:14px;margin:0 auto 20px;">
            <span style="font-size:28px;line-height:56px;display:block;">🧥</span>
          </div>
          <h1 style="color:#f9fafb;font-size:24px;font-weight:700;margin:0 0 10px;">Bedankt voor uw bijdrage!</h1>
          <p style="color:#6b7280;font-size:14px;margin:0;line-height:1.7;">${naam}, u heeft <strong style="color:#f97316;">${aantal} winterjas${aantal > 1 ? "sen" : ""}</strong> toegezegd voor de Project HELP Winterjassenactie.</p>
        </td></tr>
        <tr><td style="background:#0d1117;border-left:1px solid #1e2535;border-right:1px solid #1e2535;padding:32px 40px;">
          <p style="color:#6b7280;font-size:12px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;margin:0 0 8px;">Uw gekozen inleverlocatie</p>
          <div style="background:#080a0e;border:1px solid #1a1f2e;border-radius:10px;padding:18px 20px;">
            <p style="color:#e5e7eb;font-size:15px;font-weight:600;margin:0 0 4px;">${locatieNaam}</p>
            <p style="color:#9ca3af;font-size:14px;margin:0;">${straat}<br>${postcode} ${plaats}</p>
          </div>
          <p style="color:#d1d5db;font-size:14px;line-height:1.8;margin:16px 0 0;">Vermeld bij het afgeven dat de jas(sen) bestemd zijn voor de <strong style="color:#f97316;">Project HELP Winterjassenactie</strong>.</p>
        </td></tr>
        <tr><td style="background:#080a0e;border:1px solid #1e2535;border-top:none;border-radius:0 0 16px 16px;padding:26px 40px;text-align:center;">
          <p style="color:#9ca3af;font-size:13px;margin:0 0 6px;">Project HELP · projecthelp.nl/winterjassen</p>
          <p style="color:#374151;font-size:12px;margin:0;">Deze inzamelingsactie is een initiatief van Project HELP en betrokken initiatiefnemers.</p>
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
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to, subject, html }),
    });
    return res.ok;
  } catch { return false; }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders });

  try {
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const body = await req.json();
    const { naam, email, aantal, locatie_naam, straat, postcode, plaats } = body;

    if (!email?.trim()) {
      return new Response(JSON.stringify({ error: "E-mailadres is verplicht." }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!isEmail) {
      return new Response(JSON.stringify({ error: "Ongeldig e-mailadres." }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (RESEND_API_KEY) {
      await sendEmail(
        email.trim(),
        `🧥 Uw aanmelding voor de Winterjassenactie — Project HELP`,
        donorEmailHtml(naam?.trim() ?? "", aantal ?? 1, locatie_naam ?? "", straat ?? "", postcode ?? "", plaats ?? "")
      );
    }

    return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: "Interne serverfout." }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
