-- DENHUB Migration 006: Onboarding Verification Queue, Storage Buckets & File Access Audit Log
-- Non-destructive, idempotent SQL prepared for Supabase PostgreSQL (Services Last phase).

CREATE TABLE IF NOT EXISTS public.onboarding_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  requested_role TEXT NOT NULL CHECK (
    requested_role IN ('patient', 'dentist', 'clinic_owner', 'supplier', 'lab_manager', 'instructor')
  ),
  organization_name TEXT,
  license_ref TEXT,
  verification_status TEXT NOT NULL DEFAULT 'pending_verification' CHECK (
    verification_status IN ('pending_email', 'pending_verification', 'approved', 'rejected')
  ),
  reviewed_by UUID,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.file_access_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID NOT NULL,
  actor_role TEXT NOT NULL,
  organization_id UUID,
  bucket_id TEXT NOT NULL,
  object_path TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('signed_url_issued', 'upload', 'delete_blocked')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_onboarding_status ON public.onboarding_applications(verification_status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_file_audit_actor ON public.file_access_audit_logs(actor_user_id, created_at DESC);

ALTER TABLE public.onboarding_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.file_access_audit_logs ENABLE ROW LEVEL SECURITY;

-- Prevent unauthorized users from reading other applicants' verification records
CREATE POLICY onboarding_admin_only ON public.onboarding_applications
  FOR SELECT USING (
    coalesce(current_setting('request.jwt.claims', true)::json->>'role', '') IN ('platform_admin', 'super_admin')
  );

-- Private medical buckets (public = false) & Public asset buckets (public = true)
INSERT INTO storage.buckets (id, name, public) VALUES
  ('patient-documents', 'patient-documents', false),
  ('dental-images', 'dental-images', false),
  ('xray-images', 'xray-images', false),
  ('medical-consents', 'medical-consents', false),
  ('treatment-records', 'treatment-records', false),
  ('clinic-documents', 'clinic-documents', false),
  ('clinic-public-images', 'clinic-public-images', true),
  ('product-images', 'product-images', true),
  ('marketing-assets', 'marketing-assets', true)
ON CONFLICT (id) DO NOTHING;

-- Block anonymous reads across all 6 private medical buckets
CREATE POLICY private_medical_deny_anon ON storage.objects
  FOR SELECT USING (
    bucket_id NOT IN ('patient-documents', 'dental-images', 'xray-images', 'medical-consents', 'treatment-records', 'clinic-documents')
    OR auth.role() = 'authenticated'
  );
