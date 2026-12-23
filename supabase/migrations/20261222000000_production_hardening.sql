-- Production hardening (2026-12-22)
-- 1. Deny-by-default RLS on the two legacy Prisma-era tables that were missing it.
--    The app does not query them directly, so no policies are added (service role only).
ALTER TABLE IF EXISTS public."CropCycle" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public."TelemetryLog" ENABLE ROW LEVEL SECURITY;

-- 2. Reject simulated bKash transaction ids unless the database explicitly allows the demo flow.
--    Enable only on a sandbox DB:  ALTER DATABASE postgres SET app.allow_payment_sim = 'on';
CREATE OR REPLACE FUNCTION public.reject_simulated_bkash_trx()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.bkash_trx_id IS NOT NULL
     AND upper(NEW.bkash_trx_id) LIKE 'SIM%'
     AND coalesce(current_setting('app.allow_payment_sim', true), 'off') <> 'on' THEN
    RAISE EXCEPTION 'Simulated payments are disabled in this environment'
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_reject_simulated_bkash_trx ON public.orders;
CREATE TRIGGER trg_reject_simulated_bkash_trx
  BEFORE INSERT OR UPDATE OF bkash_trx_id ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.reject_simulated_bkash_trx();
