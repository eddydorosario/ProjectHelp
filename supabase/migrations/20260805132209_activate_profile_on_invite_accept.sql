/*
  # Activate user profile on invitation acceptance

  1. Purpose
     When a user accepts their invitation and logs in for the first time,
     the mark_access_request_accepted function flips the access request to
     "accepted". It must also activate the user_profiles row and ensure it is
     linked to the correct organization, so the user can immediately access
     their country's admin area.

  2. Changes
     - Updated mark_access_request_accepted to also set is_active = true on
       the matching user_profiles row, and fill organization_id, country,
       and role from the access request if they are missing.
     - This makes the "accept invitation" step complete the full onboarding.

  3. Idempotency
     - The function only acts on requests with status = 'invite_sent'.
     - The user_profiles update uses the access request data, so re-running
       is safe (sets the same values).
*/

CREATE OR REPLACE FUNCTION public.mark_access_request_accepted(p_email text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $function$
DECLARE
  v_email   text;
  v_request global_access_requests%ROWTYPE;
BEGIN
  SELECT lower(u.email) INTO v_email
  FROM auth.users u
  WHERE u.id = auth.uid();

  IF v_email IS NULL THEN
    RETURN;
  END IF;

  SELECT * INTO v_request
  FROM global_access_requests
  WHERE email = v_email
    AND status = 'invite_sent'
  ORDER BY created_at DESC
  LIMIT 1;

  IF FOUND THEN
    UPDATE global_access_requests
    SET status = 'accepted', accepted_at = now()
    WHERE id = v_request.id;

    -- Activate the user profile and ensure org linkage
    UPDATE user_profiles
    SET is_active       = true,
        organization_id = COALESCE(organization_id, v_request.organization_id),
        country          = COALESCE(country, v_request.country),
        role             = COALESCE(role, v_request.requested_admin_role),
        updated_at       = now()
    WHERE id = auth.uid();

    INSERT INTO access_request_audit (request_id, action, performed_by, details)
    VALUES (v_request.id, 'accepted', auth.uid(), jsonb_build_object('email', v_email));
  END IF;
END;
$function$;

REVOKE ALL ON FUNCTION public.mark_access_request_accepted(text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.mark_access_request_accepted(text) TO authenticated;
