import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.58.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface RequestBody {
  requestId: string;
  action: "approve_invite" | "resend_invite";
}

/** Roles this function is ever allowed to grant. Anything else becomes "viewer". */
const GRANTABLE_ROLES = new Set(["viewer", "editor", "country_director", "youth_leader"]);

function clampRole(requested: unknown): string {
  return typeof requested === "string" && GRANTABLE_ROLES.has(requested)
    ? requested
    : "viewer";
}

function log(step: string, details: Record<string, unknown> = {}) {
  console.log(JSON.stringify({ fn: "approve-and-invite", step, ...details }));
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    if (req.method !== "POST") {
      return new Response(
        JSON.stringify({ error: "Method not allowed" }),
        { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

    if (!supabaseUrl || !serviceRoleKey) {
      log("config_error", { hasUrl: !!supabaseUrl, hasKey: !!serviceRoleKey });
      return new Response(
        JSON.stringify({ error: "Server configuration missing" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // ─── Authorize the caller: must be an active super_admin ─────────────
    const authHeader = req.headers.get("Authorization") ?? "";
    const bearer = authHeader.toLowerCase().startsWith("bearer ")
      ? authHeader.slice(7).trim()
      : "";

    if (!bearer) {
      log("auth_no_bearer");
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const { data: callerData, error: callerErr } = await adminClient.auth.getUser(bearer);
    const caller = callerData?.user ?? null;

    if (callerErr || !caller) {
      log("auth_get_user_failed", { error: callerErr?.message ?? "no user" });
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const { data: callerProfile } = await adminClient
      .from("user_profiles")
      .select("id, role, is_active")
      .eq("id", caller.id)
      .maybeSingle();

    if (!callerProfile || callerProfile.is_active !== true || callerProfile.role !== "super_admin") {
      log("auth_forbidden", { callerId: caller.id, role: callerProfile?.role, isActive: callerProfile?.is_active });
      return new Response(
        JSON.stringify({ error: "Forbidden" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const actingAdminId = caller.id;
    log("authorized", { adminId: actingAdminId });

    const body: RequestBody = await req.json();
    const { requestId, action } = body;

    if (!requestId || (action !== "approve_invite" && action !== "resend_invite")) {
      log("bad_request", { requestId, action });
      return new Response(
        JSON.stringify({ error: "Missing requestId or action" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;

    // ─── Fetch the access request ────────────────────────────────────────
    const { data: accessRequest, error: fetchErr } = await adminClient
      .from("global_access_requests")
      .select("*")
      .eq("id", requestId)
      .maybeSingle();

    if (fetchErr || !accessRequest) {
      log("request_not_found", { requestId, error: fetchErr?.message });
      return new Response(
        JSON.stringify({ error: "Access request not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    log("request_loaded", {
      requestId,
      email: accessRequest.email,
      country: accessRequest.country,
      orgId: accessRequest.organization_id,
      status: accessRequest.status,
    });

    // ─── Idempotent country onboarding ────────────────────────────────────
    // Ensure the organization, country, and language_settings all exist
    // before sending the invite. This is safe to call every time — it never
    // creates duplicates.
    const { data: onboardingResult, error: onboardingErr } = await adminClient.rpc(
      "ensure_country_onboarding",
      {
        p_org_id: accessRequest.organization_id,
        p_country_code: accessRequest.country,
        p_language: accessRequest.public_language ?? accessRequest.admin_language ?? "en",
        p_org_name: `Project HELP ${accessRequest.country}`,
        p_intl_domain: "projecthelpeu.com",
      },
    );

    if (onboardingErr) {
      log("onboarding_error", { error: onboardingErr.message });
    } else {
      log("onboarding_complete", onboardingResult);
    }

    // ─── Duplicate protection: check if user already exists ───────────────
    const { data: existingUsers } = await adminClient.auth.admin.listUsers();
    const existingUser = existingUsers?.users?.find(
      (u) => u.email?.toLowerCase() === accessRequest.email.toLowerCase(),
    );

    if (existingUser && action === "approve_invite") {
      log("user_already_exists", { userId: existingUser.id });
      await adminClient.from("global_access_requests").update({
        status: "invite_sent",
        invite_user_id: existingUser.id,
        invite_sent_at: accessRequest.invite_sent_at ?? new Date().toISOString(),
        approved_by: actingAdminId,
        approved_at: accessRequest.approved_at ?? new Date().toISOString(),
      }).eq("id", requestId);

      await adminClient.from("access_request_audit").insert({
        request_id: requestId,
        action: "invite_sent",
        performed_by: actingAdminId,
        ip_address: ip,
        details: { note: "User already existed in auth.users, invite skipped", user_id: existingUser.id },
      });

      return new Response(
        JSON.stringify({ ok: true, message: "This user already exists. Invite skipped.", alreadyExists: true }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // ─── Check for existing pending invite ───────────────────────────────
    if (action === "approve_invite" && accessRequest.status === "invite_sent") {
      log("invite_already_sent");
      return new Response(
        JSON.stringify({ error: "Invite already sent. Use resend instead." }),
        { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // ─── Determine the granted role ───────────────────────────────────────
    // The first approved leader for a country becomes youth_leader regardless
    // of what they requested. Subsequent joiners get the role they requested
    // (clamped to the grantable set).
    const { count: existingOrgMembers } = await adminClient
      .from("user_profiles")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", accessRequest.organization_id);

    const isFirstLeader = (existingOrgMembers ?? 0) === 0;
    const grantedRole = isFirstLeader ? "youth_leader" : clampRole(accessRequest.requested_admin_role);

    log("role_determined", {
      isFirstLeader,
      requestedRole: accessRequest.requested_admin_role,
      grantedRole,
      existingOrgMembers,
    });

    const userMetadata = {
      organization_id: accessRequest.organization_id,
      country:          accessRequest.country,
      language:         accessRequest.admin_language,
      public_language:  accessRequest.public_language,
      role:             grantedRole,
      full_name:        accessRequest.full_name,
    };

    // ─── Create Supabase invite via Admin API ─────────────────────────────
    const { data: inviteData, error: inviteErr } = await adminClient.auth.admin.inviteUserByEmail(
      accessRequest.email,
      { data: userMetadata },
    );

    if (inviteErr) {
      log("invite_failed", { error: inviteErr.message });
      await adminClient.from("access_request_audit").insert({
        request_id: requestId,
        action: action === "resend_invite" ? "invite_resent" : "invite_sent",
        performed_by: actingAdminId,
        ip_address: ip,
        details: { error: inviteErr.message },
      });

      return new Response(
        JSON.stringify({ error: "Could not send the invitation. Please try again." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const invitedUserId = inviteData?.user?.id ?? null;
    log("invite_sent_ok", { userId: invitedUserId });

    // ─── Upsert user_profiles ─────────────────────────────────────────────
    if (invitedUserId) {
      const { error: profileErr } = await adminClient.from("user_profiles").upsert({
        id:              invitedUserId,
        email:            accessRequest.email,
        full_name:        accessRequest.full_name,
        organization_id:  accessRequest.organization_id,
        country:          accessRequest.country,
        role:             grantedRole,
        language:         accessRequest.admin_language,
        is_active:        true,
        updated_at:       new Date().toISOString(),
      }, { onConflict: "id" });

      if (profileErr) {
        log("profile_upsert_failed", { error: profileErr.message, userId: invitedUserId });
        await adminClient.from("access_request_audit").insert({
          request_id: requestId,
          action: action === "resend_invite" ? "invite_resent" : "invite_sent",
          performed_by: actingAdminId,
          ip_address: ip,
          details: { error: `Profile upsert failed: ${profileErr.message}`, invite_user_id: invitedUserId },
        });
      } else {
        log("profile_upserted", { userId: invitedUserId, role: grantedRole });
      }
    }

    // ─── Update request status + timestamps ──────────────────────────────
    const now = new Date().toISOString();
    const isResend = action === "resend_invite";

    const updateData: Record<string, unknown> = {
      status: "invite_sent",
      invite_user_id: invitedUserId ?? accessRequest.invite_user_id,
    };

    if (isResend) {
      updateData.invite_resent_at = now;
    } else {
      updateData.approved_by = actingAdminId;
      updateData.approved_at = accessRequest.approved_at ?? now;
      updateData.invite_sent_at = now;
      updateData.reviewed_by = actingAdminId;
      updateData.reviewed_at = now;
    }

    await adminClient.from("global_access_requests").update(updateData).eq("id", requestId);

    // ─── Audit log ────────────────────────────────────────────────────────
    await adminClient.from("access_request_audit").insert({
      request_id: requestId,
      action: isResend ? "invite_resent" : "invite_sent",
      performed_by: actingAdminId,
      ip_address: ip,
      details: {
        email: accessRequest.email,
        user_id: invitedUserId,
        organization_id: accessRequest.organization_id,
        country: accessRequest.country,
        role: grantedRole,
        onboarding: onboardingResult,
      },
    });

    if (!isResend) {
      await adminClient.from("access_request_audit").insert({
        request_id: requestId,
        action: "approved",
        performed_by: actingAdminId,
        ip_address: ip,
        details: { email: accessRequest.email, grantedRole, isFirstLeader },
      });
    }

    log("complete", { action, requestId, grantedRole });

    return new Response(
      JSON.stringify({
        ok: true,
        message: isResend ? "Invite resent successfully" : "Approve & invite completed",
        onboarding: onboardingResult,
        grantedRole,
        isFirstLeader,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    console.error("approve-and-invite failed", err);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
