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
  adminId?: string;
  adminEmail?: string;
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
      return new Response(
        JSON.stringify({ error: "Server configuration missing" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Admin client with service role key — bypasses RLS
    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const body: RequestBody = await req.json();
    const { requestId, action } = body;

    if (!requestId || !action) {
      return new Response(
        JSON.stringify({ error: "Missing requestId or action" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Extract IP for audit
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;

    // ─── Fetch the access request ──────────────────────────────────────────

    const { data: accessRequest, error: fetchErr } = await adminClient
      .from("global_access_requests")
      .select("*")
      .eq("id", requestId)
      .maybeSingle();

    if (fetchErr || !accessRequest) {
      return new Response(
        JSON.stringify({ error: "Access request not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // ─── Duplicate protection: check if user already exists in auth.users ────

    const { data: existingUsers } = await adminClient.auth.admin.listUsers();
    const existingUser = existingUsers?.users?.find(
      (u) => u.email?.toLowerCase() === accessRequest.email.toLowerCase(),
    );

    if (existingUser && action === "approve_invite") {
      // User already exists — don't create duplicate
      // Update the request to reflect this
      await adminClient.from("global_access_requests").update({
        status: "invite_sent",
        invite_user_id: existingUser.id,
        invite_sent_at: accessRequest.invite_sent_at ?? new Date().toISOString(),
        approved_by: body.adminId ?? accessRequest.reviewed_by ?? null,
        approved_at: accessRequest.approved_at ?? new Date().toISOString(),
      }).eq("id", requestId);

      await adminClient.from("access_request_audit").insert({
        request_id: requestId,
        action: "invite_sent",
        performed_by: body.adminId ?? null,
        ip_address: ip,
        details: { note: "User already existed in auth.users, invite skipped", user_id: existingUser.id },
      });

      return new Response(
        JSON.stringify({ ok: true, message: "This user already exists. Invite skipped.", alreadyExists: true }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // ─── Check for existing pending invite ──────────────────────────────────

    if (action === "approve_invite" && accessRequest.status === "invite_sent") {
      return new Response(
        JSON.stringify({ error: "Invite already sent. Use resend instead." }),
        { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // ─── Build user_metadata ────────────────────────────────────────────────

    const userMetadata = {
      organization_id: accessRequest.organization_id,
      country:          accessRequest.country,
      language:         accessRequest.admin_language,
      public_language:  accessRequest.public_language,
      role:             accessRequest.requested_admin_role,
      full_name:        accessRequest.full_name,
    };

    // ─── Create Supabase invite via Admin API ────────────────────────────────

    const { data: inviteData, error: inviteErr } = await adminClient.auth.admin.inviteUserByEmail(
      accessRequest.email,
      { data: userMetadata },
    );

    if (inviteErr) {
      // Log the failure
      await adminClient.from("access_request_audit").insert({
        request_id: requestId,
        action: action === "resend_invite" ? "invite_resent" : "invite_sent",
        performed_by: body.adminId ?? null,
        ip_address: ip,
        details: { error: inviteErr.message },
      });

      return new Response(
        JSON.stringify({ error: `Invite failed: ${inviteErr.message}` }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const invitedUserId = inviteData?.user?.id ?? null;

    // ─── Upsert user_profiles ────────────────────────────────────────────────

    if (invitedUserId) {
      const { error: profileErr } = await adminClient.from("user_profiles").upsert({
        id:              invitedUserId,
        email:            accessRequest.email,
        full_name:        accessRequest.full_name,
        organization_id:  accessRequest.organization_id,
        country:          accessRequest.country,
        role:             accessRequest.requested_admin_role,
        language:         accessRequest.admin_language,
        is_active:        true,
        updated_at:       new Date().toISOString(),
      }, { onConflict: "id" });

      if (profileErr) {
        await adminClient.from("access_request_audit").insert({
          request_id: requestId,
          action: action === "resend_invite" ? "invite_resent" : "invite_sent",
          performed_by: body.adminId ?? null,
          ip_address: ip,
          details: { error: `Profile upsert failed: ${profileErr.message}`, invite_user_id: invitedUserId },
        });
      }
    }

    // ─── Update request status + timestamps ──────────────────────────────────

    const now = new Date().toISOString();
    const isResend = action === "resend_invite";

    const updateData: Record<string, unknown> = {
      status: "invite_sent",
      invite_user_id: invitedUserId ?? accessRequest.invite_user_id,
    };

    if (isResend) {
      updateData.invite_resent_at = now;
    } else {
      updateData.approved_by = body.adminId ?? accessRequest.reviewed_by ?? null;
      updateData.approved_at = accessRequest.approved_at ?? now;
      updateData.invite_sent_at = now;
      updateData.reviewed_by = body.adminId ?? accessRequest.reviewed_by ?? null;
      updateData.reviewed_at = now;
    }

    await adminClient.from("global_access_requests").update(updateData).eq("id", requestId);

    // ─── Audit log ────────────────────────────────────────────────────────────

    await adminClient.from("access_request_audit").insert({
      request_id: requestId,
      action: isResend ? "invite_resent" : "invite_sent",
      performed_by: body.adminId ?? null,
      ip_address: ip,
      details: {
        email: accessRequest.email,
        user_id: invitedUserId,
        organization_id: accessRequest.organization_id,
        country: accessRequest.country,
        role: accessRequest.requested_admin_role,
      },
    });

    if (!isResend) {
      await adminClient.from("access_request_audit").insert({
        request_id: requestId,
        action: "approved",
        performed_by: body.adminId ?? null,
        ip_address: ip,
        details: { email: accessRequest.email },
      });
    }

    return new Response(
      JSON.stringify({ ok: true, message: isResend ? "Invite resent successfully" : "Approve & invite completed" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message ?? "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
