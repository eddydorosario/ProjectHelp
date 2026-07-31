/*
  # Enforce event reservation rules on the server

  1. Security / integrity
    - Reservations were accepted for any event id, including unpublished events,
      events with reservations switched off, and events already at capacity —
      the "full" state was only honoured by the browser.
    - The insert policy now requires the event to be published with reservations
      enabled, and a BEFORE INSERT trigger rejects the row when capacity is
      reached. The trigger locks the event row, so two simultaneous reservations
      cannot both slip past the check.
*/

DROP POLICY IF EXISTS "Anyone can register for events" ON public.event_registrations;

CREATE POLICY "Anyone can register for open events"
  ON public.event_registrations FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'confirmed'
    AND EXISTS (
      SELECT 1 FROM public.events e
      WHERE e.id = event_registrations.event_id
        AND e.published = true
        AND e.reservations_enabled = true
    )
  );

CREATE OR REPLACE FUNCTION public.enforce_event_capacity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_max integer;
  v_taken integer;
BEGIN
  SELECT max_participants INTO v_max
  FROM public.events
  WHERE id = NEW.event_id
  FOR UPDATE;

  IF v_max IS NULL OR v_max <= 0 THEN
    RETURN NEW;
  END IF;

  SELECT count(*) INTO v_taken
  FROM public.event_registrations
  WHERE event_id = NEW.event_id AND status = 'confirmed';

  IF v_taken >= v_max THEN
    RAISE EXCEPTION 'event is full';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS enforce_event_capacity_trg ON public.event_registrations;
CREATE TRIGGER enforce_event_capacity_trg
  BEFORE INSERT ON public.event_registrations
  FOR EACH ROW EXECUTE FUNCTION public.enforce_event_capacity();
