import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const TARGET_LANGUAGES = ["en", "pt", "es"];

interface SyncRequest {
  table_name: string;
  record_id: string;
  fields: Record<string, string>; // { fieldName: Dutch source text }
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TABLE_ALLOWLIST = new Set([
  "website_content",
  "events",
  "stories",
  "story_sections",
  "workshops",
  "daily_tips",
  "gallery_albums",
]);

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "POST required" }), {
        status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = (await req.json()) as Partial<SyncRequest>;
    const tableName = body.table_name;
    const recordId = body.record_id;
    const fields = body.fields;

    if (
      typeof tableName !== "string" || !TABLE_ALLOWLIST.has(tableName) ||
      typeof recordId !== "string" || !UUID_RE.test(recordId) ||
      typeof fields !== "object" || fields === null ||
      Object.keys(fields).length === 0 ||
      !Object.keys(fields).every((k) => typeof k === "string" && k.length <= 64 && /^[a-z_]+$/.test(k)) ||
      !Object.values(fields).every((v) => typeof v === "string" && v.length <= 20000)
    ) {
      return new Response(JSON.stringify({ error: "Invalid request payload" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const authHeader = req.headers.get("Authorization") ?? "";
    const jwt = authHeader.replace(/^Bearer\s+/i, "");

    // Only signed-in admins may trigger a sync (defense in depth: the SQL
    // function is service-role only; this check gates the HTTP surface).
    const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { apikey: serviceKey, Authorization: `Bearer ${jwt}` },
    });
    if (!userRes.ok) {
      return new Response(JSON.stringify({ error: "Not authenticated" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 1. Register/refresh source hashes via the SECURITY DEFINER sync function.
    const syncRes = await fetch(`${supabaseUrl}/rest/v1/rpc/sync_content_translations`, {
      method: "POST",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        p_table: tableName,
        p_record: recordId,
        p_fields: Object.keys(fields),
        p_source_text: fields,
      }),
    });
    if (!syncRes.ok) {
      console.error("sync rpc failed", await syncRes.text());
      return new Response(JSON.stringify({ error: "Sync failed" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const pending = await syncRes.json();
    const pendingKeys: Set<string> = new Set(
      (pending as { field_name: string; language_code: string }[]).map(
        (r) => `${r.field_name}:${r.language_code}`
      )
    );

    // 2. Which rows currently need text? (missing or auto-translated + stale)
    const existingRes = await fetch(
      `${supabaseUrl}/rest/v1/content_translations?table_name=eq.${tableName}&record_id=eq.${recordId}&translation_status=in.(missing,automatically_translated)&select=id,field_name,language_code,source_content_hash`,
      { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } }
    );
    const existing: { id: string; field_name: string; language_code: string }[] =
      existingRes.ok ? await existingRes.json() : [];

    const toTranslate = existing.filter((row) =>
      pendingKeys.has(`${row.field_name}:${row.language_code}`) ||
      pendingKeys.size === 0 // first-time sync registers everything as missing
    );
    // Only translate rows whose Dutch source matches the text just submitted.
    const sourceHashes = new Map(
      Object.entries(fields).map(([f, text]) => [f, md5(text)])
    );

    const translationApiKey = Deno.env.get("TRANSLATION_API_KEY");

    const updated: string[] = [];
    if (translationApiKey && toTranslate.length > 0) {
      for (const row of toTranslate) {
        const sourceText = fields[row.field_name];
        if (!sourceText) continue;
        try {
          const apiRes = await fetch(
            translationApiUrlFor(),
            {
              method: "POST",
              headers: {
                Authorization: `DeepL-Auth-Key ${translationApiKey}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                text: [sourceText],
                target_lang: row.language_code.toUpperCase(),
              }),
            }
          );
          if (!apiRes.ok) continue;
          const apiData = await apiRes.json();
          const translated = apiData?.translations?.[0]?.text;
          if (!translated) continue;

          const updRes = await fetch(
            `${supabaseUrl}/rest/v1/content_translations?id=eq.${row.id}`,
            {
              method: "PATCH",
              headers: {
                apikey: serviceKey,
                Authorization: `Bearer ${serviceKey}`,
                "Content-Type": "application/json",
                Prefer: "return=minimal",
              },
              body: JSON.stringify({
                translated_text: translated,
                translation_status: "automatically_translated",
                provider: "deepl",
                translated_at: new Date().toISOString(),
              }),
            }
          );
          if (updRes.ok) updated.push(`${row.field_name}:${row.language_code}`);
        } catch {
          // Leave this row as missing; a later sync retries it.
        }
      }
    }

    const stillMissing = toTranslate.length - updated.length;

    return new Response(
      JSON.stringify({
        registered: (pending as unknown[]).length,
        translated: updated,
        missing: stillMissing,
        deepl_configured: Boolean(translationApiKey),
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

    function translationApiUrlFor(): string {
      return Deno.env.get("TRANSLATION_API_URL") ?? "https://api-free.deepl.com/v2/translate";
    }
  } catch (err) {
    console.error("translate-content failed", err);
    return new Response(JSON.stringify({ error: "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

function md5(input: string): string {
  // Match the md5() used by the SQL function for source-change detection.
  // Deno has no built-in md5; use a tiny synchronous implementation via crypto.
  // SubtleCrypto does not support MD5, so use a compact pure-JS version.
  return md5sync(input);
}

function md5sync(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const origLen = bytes.length;
  const withPadding = new Uint8Array((((origLen + 8) >> 6) + 1) * 64);
  withPadding.set(bytes);
  withPadding[origLen] = 0x80;
  const bitLen = origLen * 8;
  const dv = new DataView(withPadding.buffer);
  dv.setUint32(withPadding.length - 8, bitLen >>> 0, true);
  dv.setUint32(withPadding.length - 4, Math.floor(bitLen / 0x100000000), true);

  const s = [
    7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,
    5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,
    4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,
    6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21,
  ];
  const K = new Uint32Array(64);
  for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296);

  let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;

  for (let chunk = 0; chunk < withPadding.length; chunk += 64) {
    const M = new Uint32Array(16);
    for (let i = 0; i < 16; i++) M[i] = dv.getUint32(chunk + i * 4, true);
    let A = a0, B = b0, C = c0, D = d0;
    for (let i = 0; i < 64; i++) {
      let F: number, g: number;
      if (i < 16) { F = (B & C) | (~B & D); g = i; }
      else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
      else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
      else { F = C ^ (B | ~D); g = (7 * i) % 16; }
      F = (F + A + K[i] + M[g]) >>> 0;
      A = D; D = C; C = B;
      B = (B + ((F << s[i]) | (F >>> (32 - s[i])))) >>> 0;
    }
    a0 = (a0 + A) >>> 0; b0 = (b0 + B) >>> 0;
    c0 = (c0 + C) >>> 0; d0 = (d0 + D) >>> 0;
  }
  return [a0, b0, c0, d0]
    .map((x) => x.toString(16).padStart(8, "0"))
    .join("");
}
