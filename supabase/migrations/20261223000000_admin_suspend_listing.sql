-- Admins can take a listing off the marketplace. Listings RLS only lets the owning farmer
-- update a row, so this goes through one narrow SECURITY DEFINER function with its own check.
CREATE OR REPLACE FUNCTION public.admin_suspend_listing(p_listing_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only administrators can suspend listings' USING ERRCODE = '42501';
  END IF;

  UPDATE public.listings SET status = 'CANCELLED' WHERE id = p_listing_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Listing not found' USING ERRCODE = 'P0002';
  END IF;

  INSERT INTO public.audit_log (actor_id, action, entity, entity_id, details)
  VALUES (auth.uid(), 'LISTING_SUSPENDED', 'listing', p_listing_id, '{}'::jsonb);
END;
$$;

REVOKE ALL ON FUNCTION public.admin_suspend_listing(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_suspend_listing(uuid) TO authenticated;
