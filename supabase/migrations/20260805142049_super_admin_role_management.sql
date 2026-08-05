/*
# Super Admin role management functions

1. Purpose
   Allow an existing active super_admin to promote or demote another
   user_profiles row to/from the super_admin role. These are SECURITY DEFINER
   functions so the browser (anon-key client) can call them via RPC without
   needing direct UPDATE access to user_profiles.

2. New Functions
   - promote_to_super_admin(p_target_email text)
     * Caller must be an active super_admin.
     * Target must exist in user_profiles.
     * Sets target role = 'super_admin', is_active = true.
     * Records an audit row in access_request_audit.
     * Returns jsonb with status.
   - demote_super_admin(p_target_email text)
     * Caller must be an active super_admin.
     * Target must be a super_admin.
     * Caller cannot demote themselves.
     * At least one other active super_admin must remain after demotion.
     * Sets target role = 'viewer' (least-privilege fallback).
     * Records an audit row in access_request_audit.
     * Returns jsonb with status.

3. Security
   - Both functions are SECURITY DEFINER with search_path = public, pg_temp.
   - Both check is_super_admin(auth.uid()) at the start.
   - No direct grants on user_profiles are changed — the functions are the
     only path for role changes from the browser.
   - Execute granted to authenticated only.

4. Audit
   - Reuses the existing access_request_audit table.
   - action = 'promote_super_admin' or 'demote_super_admin'.
   - performed_by = caller's auth.uid().
   - details stores target email and previous role.
*/

CREATE OR REPLACE FUNCTION public.promote_to_super_admin(p_target_email text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $function$
DECLARE
  v_caller_id   uuid := auth.uid();
  v_target_id   uuid;
  v_target_name text;
  v_old_role    text;
BEGIN
  IF v_caller_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Not authenticated');
  END IF;

  IF NOT public.is_super_admin(v_caller_id) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Only a Super Admin can promote users');
  END IF;

  SELECT id, full_name, role INTO v_target_id, v_target_name, v_old_role
  FROM public.user_profiles
  WHERE email = p_target_email;

  IF v_target_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'User not found');
  END IF;

  IF v_old_role = 'super_admin' THEN
    RETURN jsonb_build_object('ok', false, 'error', 'User is already a Super Admin');
  END IF;

  UPDATE public.user_profiles
  SET role = 'super_admin', is_active = true, updated_at = now()
  WHERE id = v_target_id;

  INSERT INTO public.access_request_audit (action, performed_by, details)
  VALUES (
    'promote_super_admin',
    v_caller_id,
    jsonb_build_object('target_email', p_target_email, 'target_name', v_target_name, 'previous_role', v_old_role)
  );

  RETURN jsonb_build_object('ok', true, 'target_email', p_target_email, 'target_name', v_target_name);
END;
$function$;

REVOKE ALL ON FUNCTION public.promote_to_super_admin(text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.promote_to_super_admin(text) TO authenticated;

CREATE OR REPLACE FUNCTION public.demote_super_admin(p_target_email text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $function$
DECLARE
  v_caller_id   uuid := auth.uid();
  v_caller_email text;
  v_target_id   uuid;
  v_target_name text;
  v_active_sa_count int;
BEGIN
  IF v_caller_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Not authenticated');
  END IF;

  IF NOT public.is_super_admin(v_caller_id) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Only a Super Admin can demote users');
  END IF;

  SELECT email INTO v_caller_email
  FROM public.user_profiles
  WHERE id = v_caller_id;

  IF v_caller_email = p_target_email THEN
    RETURN jsonb_build_object('ok', false, 'error', 'You cannot remove your own Super Admin access');
  END IF;

  SELECT id, full_name INTO v_target_id, v_target_name
  FROM public.user_profiles
  WHERE email = p_target_email AND role = 'super_admin';

  IF v_target_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Target is not a Super Admin');
  END IF;

  SELECT count(*) INTO v_active_sa_count
  FROM public.user_profiles
  WHERE role = 'super_admin' AND is_active = true;

  IF v_active_sa_count <= 1 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Cannot remove the last active Super Admin');
  END IF;

  UPDATE public.user_profiles
  SET role = 'viewer', updated_at = now()
  WHERE id = v_target_id;

  INSERT INTO public.access_request_audit (action, performed_by, details)
  VALUES (
    'demote_super_admin',
    v_caller_id,
    jsonb_build_object('target_email', p_target_email, 'target_name', v_target_name, 'previous_role', 'super_admin')
  );

  RETURN jsonb_build_object('ok', true, 'target_email', p_target_email, 'target_name', v_target_name);
END;
$function$;

REVOKE ALL ON FUNCTION public.demote_super_admin(text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.demote_super_admin(text) TO authenticated;

CREATE OR REPLACE FUNCTION public.toggle_super_admin_active(p_target_email text, p_active boolean)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $function$
DECLARE
  v_caller_id   uuid := auth.uid();
  v_caller_email text;
  v_target_id   uuid;
  v_target_name text;
  v_active_sa_count int;
BEGIN
  IF v_caller_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Not authenticated');
  END IF;

  IF NOT public.is_super_admin(v_caller_id) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Only a Super Admin can change access');
  END IF;

  SELECT email INTO v_caller_email
  FROM public.user_profiles
  WHERE id = v_caller_id;

  IF v_caller_email = p_target_email THEN
    RETURN jsonb_build_object('ok', false, 'error', 'You cannot disable your own Super Admin access');
  END IF;

  SELECT id, full_name INTO v_target_id, v_target_name
  FROM public.user_profiles
  WHERE email = p_target_email AND role = 'super_admin';

  IF v_target_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Target is not a Super Admin');
  END IF;

  IF p_active = false THEN
    SELECT count(*) INTO v_active_sa_count
    FROM public.user_profiles
    WHERE role = 'super_admin' AND is_active = true;

    IF v_active_sa_count <= 1 THEN
      RETURN jsonb_build_object('ok', false, 'error', 'Cannot disable the last active Super Admin');
    END IF;
  END IF;

  UPDATE public.user_profiles
  SET is_active = p_active, updated_at = now()
  WHERE id = v_target_id;

  INSERT INTO public.access_request_audit (action, performed_by, details)
  VALUES (
    CASE WHEN p_active THEN 'enable_super_admin' ELSE 'disable_super_admin' END,
    v_caller_id,
    jsonb_build_object('target_email', p_target_email, 'target_name', v_target_name)
  );

  RETURN jsonb_build_object('ok', true, 'target_email', p_target_email, 'target_name', v_target_name, 'is_active', p_active);
END;
$function$;

REVOKE ALL ON FUNCTION public.toggle_super_admin_active(text, boolean) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.toggle_super_admin_active(text, boolean) TO authenticated;
