-- Migration: new-user profile trigger (roles)
-- New sign-ups become FARMER or BUYER (both PENDING until verified). There is no built-in
-- administrator: after your first sign-up, promote your own account once in the SQL editor:
--
--   UPDATE public.users SET role = 'ADMIN', status = 'VERIFIED'
--   WHERE id = (SELECT id FROM auth.users WHERE lower(email) = lower('you@your-company.example'));

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_requested TEXT := upper(coalesce(new.raw_user_meta_data->>'role', 'FARMER'));
  v_role user_role;
  v_status platform_status;
BEGIN
  -- Signup metadata is chosen by the visitor: it can ask for BUYER or FARMER, never ADMIN.
  IF v_requested = 'BUYER' THEN
    v_role := 'BUYER'::user_role;
  ELSE
    v_role := 'FARMER'::user_role;
  END IF;
  v_status := 'PENDING'::platform_status;

  INSERT INTO public.users (id, full_name, role, status)
  VALUES (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'New member'),
    v_role,
    v_status
  )
  ON CONFLICT (id) DO UPDATE
    SET role = EXCLUDED.role,
        status = EXCLUDED.status,
        updated_at = NOW();

  RETURN new;
END;
$$;
