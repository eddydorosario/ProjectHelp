/*
  # Scope mark_access_request_accepted to the caller's own e-mail

  The function accepted any e-mail address, so a signed-in account could flip
  another person's pending invitation to "accepted". It now ignores the argument
  and uses the e-mail on the caller's own authenticated account.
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

    INSERT INTO access_request_audit (request_id, action, performed_by, details)
    VALUES (v_request.id, 'accepted', auth.uid(), jsonb_build_object('email', v_email));
  END IF;
END;
$function$;

REVOKE ALL ON FUNCTION public.mark_access_request_accepted(text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.mark_access_request_accepted(text) TO authenticated;
