import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const TARGET_LANGUAGES = ["nl", "en", "fr", "de", "es", "pt", "it", "pl", "ro"];

const LANGUAGE_NAMES: Record<string, string> = {
  nl: "Nederlands",
  en: "English",
  fr: "Français",
  de: "Deutsch",
  es: "Español",
  pt: "Português",
  it: "Italiano",
  pl: "Polski",
  ro: "Română",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const post_id: unknown = body?.post_id;

    const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (typeof post_id !== "string" || !UUID_RE.test(post_id)) {
      return new Response(
        JSON.stringify({ error: "A valid post_id is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // The text to translate is read from the stored post, never taken from the
    // caller: otherwise anyone could publish arbitrary text as a translation of
    // someone else's message.
    const postRes = await fetch(
      `${supabaseUrl}/rest/v1/help_wall_posts?id=eq.${post_id}&select=id,message,language_code,status`,
      { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } }
    );
    const posts: { id: string; message: string; language_code: string | null; status: string }[] =
      postRes.ok ? await postRes.json() : [];
    const post = posts[0];

    if (!post || post.status !== "approved") {
      return new Response(
        JSON.stringify({ error: "Post not available for translation" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const message = post.message;
    const original_language = post.language_code ?? "nl";

    // Check which translations already exist
    const existingRes = await fetch(
      `${supabaseUrl}/rest/v1/help_wall_translations?post_id=eq.${post_id}&select=language_code`,
      {
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
        },
      }
    );
    const existing: { language_code: string }[] = existingRes.ok ? await existingRes.json() : [];
    const existingLangs = new Set(existing.map((t) => t.language_code));

    // Determine which languages need translation
    const langsToTranslate = TARGET_LANGUAGES.filter(
      (lang) => lang !== original_language && !existingLangs.has(lang)
    );

    if (langsToTranslate.length === 0) {
      return new Response(
        JSON.stringify({ message: "All translations already exist", count: 0 }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check for a translation API key (DeepL or similar)
    const translationApiKey = Deno.env.get("TRANSLATION_API_KEY");
    const translationApiUrl = Deno.env.get("TRANSLATION_API_URL");

    const translationsToInsert: {
      post_id: string;
      language_code: string;
      translated_message: string;
      provider: string;
      translation_status: string;
    }[] = [];

    if (translationApiKey && translationApiUrl) {
      // Use real translation API (DeepL, Google, etc.)
      for (const lang of langsToTranslate) {
        try {
          const apiRes = await fetch(translationApiUrl, {
            method: "POST",
            headers: {
              "Authorization": `DeepL-Auth-Key ${translationApiKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              text: [message],
              target_lang: lang.toUpperCase(),
            }),
          });

          if (apiRes.ok) {
            const apiData = await apiRes.json();
            const translated = apiData.translations?.[0]?.text;
            if (translated) {
              translationsToInsert.push({
                post_id,
                language_code: lang,
                translated_message: translated,
                provider: "deepl",
                translation_status: "translated",
              });
            }
          }
        } catch {
          // API call failed for this language — skip, will remain pending
        }
      }
    }

    // Fallback: no API key configured — mark translations as pending-missing
    // WITHOUT storing Dutch text as if it were a real translation.
    // This keeps the system tracking which translations are still needed.
    for (const lang of langsToTranslate) {
      const alreadyAdded = translationsToInsert.some((t) => t.language_code === lang);
      if (!alreadyAdded) {
        translationsToInsert.push({
          post_id,
          language_code: lang,
          translated_message: "", // empty = unmistakably not translated
          provider: "none",
          translation_status: "pending",
        });
      }
    }

    // Insert translations
    if (translationsToInsert.length > 0) {
      const insertRes = await fetch(
        `${supabaseUrl}/rest/v1/help_wall_translations`,
        {
          method: "POST",
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
            "Content-Type": "application/json",
            Prefer: "resolution=merge-duplicates",
          },
          body: JSON.stringify(translationsToInsert),
        }
      );

      if (!insertRes.ok) {
        console.error("translation insert failed", await insertRes.text());
        return new Response(
          JSON.stringify({ error: "Failed to insert translations" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    return new Response(
      JSON.stringify({
        message: "Translations processed",
        count: translationsToInsert.length,
        languages: langsToTranslate,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("auto-translate failed", err);
    return new Response(
      JSON.stringify({ error: "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
