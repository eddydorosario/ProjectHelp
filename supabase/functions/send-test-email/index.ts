import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") ?? "";
const FROM = "Project HELP <info@projecthelp.nl>";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders });

  try {
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // The recipient is fixed: accepting one from the request body turned this
    // endpoint into an open relay that could send mail as info@projecthelp.nl.
    const to = "info@projecthelp.nl";

    if (!RESEND_API_KEY) {
      return new Response(JSON.stringify({ ok: false, error: "RESEND_API_KEY niet geconfigureerd." }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const html = `<!DOCTYPE html>
<html lang="nl"><head><meta charset="UTF-8"></head>
<body style="margin:0;padding:40px 20px;background:#0a0c10;font-family:'Helvetica Neue',Arial,sans-serif;">
  <div style="max-width:480px;margin:0 auto;background:#0d1117;border:1px solid #1e2535;border-radius:16px;padding:36px 40px;text-align:center;">
    <div style="font-size:40px;margin-bottom:16px;">✅</div>
    <h1 style="color:#f9fafb;font-size:22px;font-weight:700;margin:0 0 10px;">Test e-mail geslaagd!</h1>
    <p style="color:#6b7280;font-size:14px;line-height:1.7;margin:0 0 20px;">De Resend integratie van Project HELP werkt correct.<br>E-mails worden verstuurd vanuit <strong style="color:#f97316;">info@projecthelp.nl</strong>.</p>
    <p style="color:#374151;font-size:12px;margin:0;">Project HELP · Admin test · ${new Date().toLocaleString("nl-NL")}</p>
  </div>
</body></html>`;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to, subject: "✅ Test e-mail — Project HELP", html }),
    });

    if (!res.ok) {
      console.error("resend error", res.status, await res.text());
      return new Response(JSON.stringify({ ok: false, error: "E-mail kon niet worden verzonden." }), { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ ok: false, error: "Interne serverfout." }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
