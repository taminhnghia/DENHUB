-- DENHUB V3.0 Migration: Clinical Excellence, Patient Privacy Rights & SaaS Plans
-- Target: PostgreSQL / Supabase (apply after 001, 002, and 003)
-- Note: Demo mode stores state locally; run this migration when provisioning production Postgres.

-- 1. Periodontal Charting (clinician-entered probing measurements, non-diagnostic)
CREATE TABLE IF NOT EXISTS periodontal_charts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES branches(id) ON DELETE SET NULL,
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  recorded_by UUID NOT NULL,
  chart_version INTEGER NOT NULL DEFAULT 1,
  signed BOOLEAN NOT NULL DEFAULT FALSE,
  signed_at TIMESTAMPTZ,
  measurements JSONB NOT NULL DEFAULT '{}'::jsonb, -- keyed by FDI tooth number: probingMm, recessionMm, bop, mobility (0-3), furcation (0|I|II|III)
  clinician_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_perio_org_patient ON periodontal_charts (organization_id, patient_id);

ALTER TABLE periodontal_charts ENABLE ROW LEVEL SECURITY;

CREATE POLICY periodontal_select_clinical
  ON periodontal_charts FOR SELECT
  USING (
    organization_id = (auth.jwt() ->> 'organization_id')::uuid
    AND (auth.jwt() ->> 'role') IN ('doctor', 'dentist', 'clinic_admin', 'chain_admin', 'platform_admin')
  );

CREATE POLICY periodontal_insert_clinical
  ON periodontal_charts FOR INSERT
  WITH CHECK (
    organization_id = (auth.jwt() ->> 'organization_id')::uuid
    AND (auth.jwt() ->> 'role') IN ('doctor', 'dentist', 'clinic_admin')
  );

-- 2. Digital Smile Design (DSD) Consultation Records (manual guide overlay, non-diagnostic)
CREATE TABLE IF NOT EXISTS smile_design_consults (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  practitioner_id UUID,
  image_asset_path TEXT, -- private storage object key only, never public URL
  zoom_percent INTEGER NOT NULL DEFAULT 100 CHECK (zoom_percent BETWEEN 50 AND 300),
  rotation_deg INTEGER NOT NULL DEFAULT 0,
  guide_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  consultation_note TEXT,
  disclaimer_ack BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE smile_design_consults ENABLE ROW LEVEL SECURITY;

CREATE POLICY dsd_clinical_isolation
  ON smile_design_consults FOR ALL
  USING (
    organization_id = (auth.jwt() ->> 'organization_id')::uuid
    AND (auth.jwt() ->> 'role') IN ('doctor', 'dentist', 'clinic_admin', 'platform_admin')
  );

-- 3. Granular Patient Consent Records (auditable opt-in / withdrawal log)
CREATE TABLE IF NOT EXISTS consent_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  consent_type TEXT NOT NULL CHECK (consent_type IN ('treatment_records', 'imaging_storage', 'chain_sharing', 'marketing_reminders', 'pediatric_guardian')),
  granted BOOLEAN NOT NULL,
  guardian_name TEXT,
  source_channel TEXT NOT NULL DEFAULT 'patient_portal',
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_consent_patient_type ON consent_records (patient_id, consent_type, recorded_at DESC);

ALTER TABLE consent_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY consent_patient_self_or_admin
  ON consent_records FOR SELECT
  USING (
    patient_id = (auth.jwt() ->> 'patient_id')::uuid
    OR (
      organization_id = (auth.jwt() ->> 'organization_id')::uuid
      AND (auth.jwt() ->> 'role') IN ('doctor', 'dentist', 'clinic_admin', 'chain_admin', 'platform_admin')
    )
  );

CREATE POLICY consent_insert_self
  ON consent_records FOR INSERT
  WITH CHECK (
    patient_id = (auth.jwt() ->> 'patient_id')::uuid
    OR (
      organization_id = (auth.jwt() ->> 'organization_id')::uuid
      AND (auth.jwt() ->> 'role') IN ('clinic_admin', 'doctor', 'dentist')
    )
  );

-- 4. Non-Destructive Record Correction Requests (signed EHR remains immutable)
CREATE TABLE IF NOT EXISTS record_correction_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  target_section TEXT NOT NULL,
  requested_change TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending_review' CHECK (status IN ('pending_review', 'approved_amendment', 'rejected')),
  reviewed_by UUID,
  resolution_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at TIMESTAMPTZ
);

ALTER TABLE record_correction_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY correction_patient_read_create
  ON record_correction_requests FOR SELECT
  USING (
    patient_id = (auth.jwt() ->> 'patient_id')::uuid
    OR (
      organization_id = (auth.jwt() ->> 'organization_id')::uuid
      AND (auth.jwt() ->> 'role') IN ('doctor', 'dentist', 'clinic_admin', 'platform_admin')
    )
  );

CREATE POLICY correction_patient_insert
  ON record_correction_requests FOR INSERT
  WITH CHECK (patient_id = (auth.jwt() ->> 'patient_id')::uuid);

CREATE POLICY correction_clinical_update
  ON record_correction_requests FOR UPDATE
  USING (
    organization_id = (auth.jwt() ->> 'organization_id')::uuid
    AND (auth.jwt() ->> 'role') IN ('doctor', 'dentist', 'clinic_admin', 'platform_admin')
  );

-- 5. SaaS Subscription Plans (9 configurable tiers, billing disabled until payment provider live)
CREATE TABLE IF NOT EXISTS subscription_plans (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  target_segment TEXT NOT NULL,
  chair_limit_label TEXT NOT NULL,
  monthly_fee_vnd BIGINT NOT NULL DEFAULT 0,
  billing_active BOOLEAN NOT NULL DEFAULT FALSE,
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO subscription_plans (code, name, target_segment, chair_limit_label, monthly_fee_vnd, billing_active)
VALUES
  ('FREE_PUBLIC', 'Consumer & Patient Free', 'Consumer / Patient / Family', '1 profile + family', 0, FALSE),
  ('SOLO_DOCTOR', 'Solo Doctor', 'Independent dentist', '1 chair / 2 staff', 490000, FALSE),
  ('CLINIC_STARTER', 'Clinic Starter', 'Small clinic', '3 chairs / 8 staff', 1290000, FALSE),
  ('CLINIC_GROWTH', 'Clinic Growth', 'Growing clinic', '8 chairs / 25 staff', 2990000, FALSE),
  ('CLINIC_PRO', 'Clinic Pro Clinical', 'Specialty Implant / Ortho', '15 chairs / 50 staff', 5490000, FALSE),
  ('LAB_CONNECT', 'Labo Connect', 'Dental Laboratory', 'Unlimited PII-masked orders', 1990000, FALSE),
  ('SUPPLIER_B2B', 'Supplier Marketplace', 'Material & Equipment Supplier', 'B2B store + RFQ', 2490000, FALSE),
  ('CHAIN_360', 'Dental Chain 360', 'Multi-branch dental chain', '3-20 branches', 12900000, FALSE),
  ('ENTERPRISE', 'Enterprise Hospital', 'Dental hospital / group', 'Custom SLA & SSO', 0, FALSE)
ON CONFLICT (code) DO NOTHING;

ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY plans_public_read
  ON subscription_plans FOR SELECT
  USING (TRUE);

CREATE POLICY plans_platform_admin_write
  ON subscription_plans FOR ALL
  USING ((auth.jwt() ->> 'role') = 'platform_admin');
