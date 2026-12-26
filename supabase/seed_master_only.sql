-- DENHUB Production Master Data Seed (NO demo patients, NO fake clinics, NO mock transactions)
-- Safe to run repeatedly (ON CONFLICT DO NOTHING).

INSERT INTO public.system_settings (key, value_json, description) VALUES
  ('platform_version', '{"version":"V1.0.0-RC","mode":"PRODUCTION"}', 'Release identifier'),
  ('demo_accounts_enabled', 'false', 'Must remain false in commercial production'),
  ('payment_simulation_enabled', 'false', 'Must remain false in commercial production'),
  ('ai_clinical_autodiagnosis', 'false', 'AI restricted to admin/assistive use only')
ON CONFLICT (key) DO NOTHING;

-- Note: Keep business tables (patients, appointments, invoices, payments, clinics) at 0 rows
-- on a fresh production database until verified clinics/users register via Supabase Auth.
