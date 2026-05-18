import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") ?? "";
const FROM = "Project HELP <info@projecthelp.nl>";

const COPY = {
  en: {
    subject: "You're on the list — English version coming soon",
    headline: "You're on the list!",
    body: "Thanks for your interest in the English version of Project HELP. We're working hard on the translation and we'll send you a message the moment it goes live.",
    subline: "In the meantime, you can explore the Dutch version of the platform.",
    cta: "Visit Project HELP",
    footer: "You're receiving this because you signed up for the English waitlist.",
  },
  pt: {
    subject: "Você está na lista — versão em português em breve",
    headline: "Você está na lista!",
    body: "Obrigado pelo interesse na versão em português do Project HELP. Estamos trabalhando na tradução e enviaremos uma mensagem assim que estiver disponível.",
    subline: "Enquanto isso, você pode explorar a versão holandesa da plataforma.",
    cta: "Visitar Project HELP",
    footer: "Você está recebendo este e-mail porque se inscreveu na lista de espera em português.",
  },
} as const;

function buildEmail(language: string, email: string): string {
  const c = COPY[language as keyof typeof COPY] ?? COPY.en;
  const flag = language === "pt" ? "🇧🇷" : "🇬🇧";
  const langLabel = language === "pt" ? "Português" : "English";

  return `<!DOCTYPE html>
<html lang="${language}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${c.subject}</title>
</head>
<body style="margin:0;padding:0;background:#06080d;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#06080d;padding:48px 20px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">

        <!-- Header -->
        <tr><td style="background:linear-gradient(160deg,#0c0f18 0%,#0d1020 100%);border:1px solid #1a1f30;border-radius:20px 20px 0 0;padding:44px 44px 36px;text-align:center;">

          <!-- Glow circle -->
          <div style="width:72px;height:72px;margin:0 auto 24px;background:linear-gradient(135deg,rgba(249,115,22,0.18),rgba(249,115,22,0.08));border:1px solid rgba(249,115,22,0.28);border-radius:18px;position:relative;">
            <div style="font-size:36px;line-height:72px;text-align:center;">${flag}</div>
          </div>

          <p style="color:#f97316;font-size:11px;font-weight:700;letter-spacing:0.22em;text-transform:uppercase;margin:0 0 14px;font-family:'Helvetica Neue',Arial,sans-serif;">${langLabel} Waitlist</p>
          <h1 style="color:#f9fafb;font-size:26px;font-weight:700;margin:0 0 12px;letter-spacing:-0.025em;line-height:1.2;">${c.headline}</h1>
          <p style="color:#6b7280;font-size:15px;line-height:1.75;margin:0;max-width:420px;margin:0 auto;">${c.body}</p>
        </td></tr>

        <!-- Body -->
        <tr><td style="background:#0a0c14;border-left:1px solid #1a1f30;border-right:1px solid #1a1f30;padding:32px 44px;">

          <!-- Divider with icon -->
          <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
            <tr>
              <td style="height:1px;background:linear-gradient(90deg,transparent,#2a2f42,transparent);"></td>
            </tr>
          </table>

          <p style="color:#9ca3af;font-size:14px;line-height:1.8;margin:0 0 24px;text-align:center;">${c.subline}</p>

          <!-- CTA button -->
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr><td align="center">
              <a href="https://projecthelp.nl" style="display:inline-block;background:linear-gradient(135deg,#ea580c 0%,#f97316 100%);color:#fff;text-decoration:none;font-size:14px;font-weight:700;padding:14px 32px;border-radius:12px;letter-spacing:0.01em;box-shadow:0 4px 24px rgba(249,115,22,0.28);">
                ${c.cta} →
              </a>
            </td></tr>
          </table>

          <!-- What happens next -->
          <div style="margin-top:32px;background:#0d1018;border:1px solid #1a1f2e;border-radius:14px;padding:20px 24px;">
            <p style="color:#4b5563;font-size:11px;font-weight:700;letter-spacing:0.15em;text-transform:uppercase;margin:0 0 14px;">What happens next</p>
            <table width="100%" cellpadding="0" cellspacing="0">
              ${[
                language === "pt"
                  ? ["📋", "Sua inscrição foi salva", "Seu e-mail foi registrado para a versão em português."]
                  : ["📋", "Your signup is saved", "Your email is registered for the English version."],
                language === "pt"
                  ? ["🚀", "Quando lançarmos", "Você receberá um e-mail assim que a versão em português estiver disponível."]
                  : ["🚀", "When we launch", "You'll get an email the moment the English version goes live."],
                language === "pt"
                  ? ["💬", "Sem spam", "Apenas um e-mail quando a versão estiver pronta."]
                  : ["💬", "No spam", "Just one email when we're ready to launch."],
              ].map(([icon, title, desc]) => `
              <tr>
                <td style="padding:0 0 14px;width:36px;vertical-align:top;">
                  <div style="width:30px;height:30px;background:#111622;border:1px solid #1e2535;border-radius:8px;text-align:center;font-size:15px;line-height:30px;">${icon}</div>
                </td>
                <td style="padding:0 0 14px 12px;vertical-align:top;">
                  <p style="color:#e5e7eb;font-size:13px;font-weight:600;margin:0 0 2px;">${title}</p>
                  <p style="color:#6b7280;font-size:12px;margin:0;line-height:1.6;">${desc}</p>
                </td>
              </tr>`).join("")}
            </table>
          </div>

        </td></tr>

        <!-- Footer -->
        <tr><td style="background:#070910;border:1px solid #1a1f30;border-top:none;border-radius:0 0 20px 20px;padding:24px 44px;text-align:center;">
          <p style="color:#374151;font-size:12px;margin:0 0 6px;">${c.footer}</p>
          <p style="color:#1f2937;font-size:11px;margin:0;">Project HELP · <a href="https://projecthelp.nl" style="color:#374151;text-decoration:none;">projecthelp.nl</a> · info@projecthelp.nl</p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders });

  try {
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const { email, language, page_url, source = "coming_soon_overlay", _hp } = body;

    // Honeypot
    if (_hp) return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

    // Validate
    if (!email?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return new Response(JSON.stringify({ error: "Ongeldig e-mailadres." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!language || !["en", "pt"].includes(language)) {
      return new Response(JSON.stringify({ error: "Ongeldige taal." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Upsert — ignore duplicate (same email+language)
    const { error: dbErr } = await supabase
      .from("language_waitlist")
      .upsert(
        { email: email.trim().toLowerCase(), language, page_url: page_url || null, source },
        { onConflict: "email,language", ignoreDuplicates: true }
      );

    if (dbErr) {
      console.error("DB error:", dbErr);
      return new Response(JSON.stringify({ error: "Database fout." }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Send confirmation email
    if (RESEND_API_KEY) {
      const c = COPY[language as keyof typeof COPY] ?? COPY.en;
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: FROM,
          to: email.trim().toLowerCase(),
          subject: c.subject,
          html: buildEmail(language, email),
        }),
      });
    }

    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: "Interne serverfout." }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
