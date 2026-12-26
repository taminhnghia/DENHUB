-- ============================================================================
-- DENHUB V1.0 — UNIFIED PRODUCTION DATABASE SETUP (SINGLE TRANSACTION)
-- Target: Fresh Supabase PostgreSQL project (zero pre-existing public tables)
-- Consolidates migrations 001–006 + seed_master_only.sql
-- Resolves schema conflicts: notifications, purchase_orders, loyalty_transactions,
--   system_settings, appointments exclusions, and private Storage RLS.
-- ZERO demo accounts, ZERO fake clinics, ZERO fake patients, ZERO mock transactions.
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 0. REQUIRED EXTENSIONS
-- ----------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "btree_gist";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- ----------------------------------------------------------------------------
-- 1. CORE IDENTITY & RBAC (Linked directly to Supabase auth.users)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  mfa_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  is_platform_admin BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  phone TEXT,
  locale TEXT NOT NULL DEFAULT 'vi' CHECK (locale IN ('vi','en','zh-CN','ja','ko','es')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.roles (
  id TEXT PRIMARY KEY,
  workspace_group TEXT NOT NULL CHECK (
    workspace_group IN ('consumer','clinic','finance','inventory','lab','marketplace','academy','insurance','admin')
  ),
  description TEXT
);

CREATE TABLE IF NOT EXISTS public.permissions (
  id TEXT PRIMARY KEY,
  domain TEXT NOT NULL,
  description TEXT
);

CREATE TABLE IF NOT EXISTS public.role_permissions (
  role_id TEXT NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  permission_id TEXT NOT NULL REFERENCES public.permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

-- ----------------------------------------------------------------------------
-- 2. MULTI-TENANT ORGANIZATIONS, BRANCHES & CHAIRS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('chain','clinic','hospital','laboratory','supplier','academy')),
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  sponsored BOOLEAN NOT NULL DEFAULT FALSE,
  subscription_tier TEXT NOT NULL DEFAULT 'clinic',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('active','pending','suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.organization_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role_id TEXT NOT NULL REFERENCES public.roles(id),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (organization_id, user_id, role_id)
);

CREATE TABLE IF NOT EXISTS public.branches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  entity_kind TEXT NOT NULL DEFAULT 'clinic' CHECK (entity_kind IN ('clinic','hospital','specialist','lab','supplier','training','emergency')),
  city TEXT NOT NULL,
  district TEXT NOT NULL,
  address TEXT NOT NULL,
  lat DOUBLE PRECISION CHECK (lat IS NULL OR lat BETWEEN -90 AND 90),
  lng DOUBLE PRECISION CHECK (lng IS NULL OR lng BETWEEN -180 AND 180),
  open_24h BOOLEAN NOT NULL DEFAULT FALSE,
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.chairs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
  room_code TEXT NOT NULL,
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available','occupied','sterilizing','maintenance'))
);

-- ----------------------------------------------------------------------------
-- 3. PATIENTS, GUARDIAN RELATIONSHIPS & PRACTITIONERS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  code TEXT NOT NULL,
  full_name TEXT NOT NULL,
  dob DATE,
  phone TEXT,
  allergies JSONB NOT NULL DEFAULT '[]'::jsonb,
  medical_history JSONB NOT NULL DEFAULT '[]'::jsonb,
  marketing_consent BOOLEAN NOT NULL DEFAULT FALSE,
  photo_public_consent BOOLEAN NOT NULL DEFAULT FALSE,
  reward_points INTEGER NOT NULL DEFAULT 0 CHECK (reward_points >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (organization_id, code)
);

CREATE TABLE IF NOT EXISTS public.patient_relationships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  guardian_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  relation TEXT NOT NULL CHECK (relation IN ('child','spouse','parent','sibling')),
  access_granted BOOLEAN NOT NULL DEFAULT FALSE,
  granted_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.practitioners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  specialty TEXT NOT NULL,
  years_experience INTEGER NOT NULL DEFAULT 0 CHECK (years_experience >= 0),
  rating NUMERIC(3,2) NOT NULL DEFAULT 0 CHECK (rating BETWEEN 0 AND 5)
);

CREATE TABLE IF NOT EXISTS public.practitioner_credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  practitioner_id UUID NOT NULL REFERENCES public.practitioners(id) ON DELETE CASCADE,
  license_code TEXT NOT NULL,
  expires_at DATE NOT NULL,
  verified BOOLEAN NOT NULL DEFAULT FALSE
);

-- ----------------------------------------------------------------------------
-- 4. CONFLICT-FREE APPOINTMENTS (11 lifecycle states aligned with app)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE RESTRICT,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE RESTRICT,
  practitioner_id UUID NOT NULL REFERENCES public.practitioners(id) ON DELETE RESTRICT,
  chair_id UUID NOT NULL REFERENCES public.chairs(id) ON DELETE RESTRICT,
  service_code TEXT NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (
    status IN ('pending','scheduled','confirmed','checked_in','waiting','in_consultation','in_chair','completed','cancelled','rescheduled','no_show')
  ),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (ends_at > starts_at),
  EXCLUDE USING gist (practitioner_id WITH =, tstzrange(starts_at, ends_at) WITH &&) WHERE (status NOT IN ('cancelled','rescheduled')),
  EXCLUDE USING gist (chair_id WITH =, tstzrange(starts_at, ends_at) WITH &&) WHERE (status NOT IN ('cancelled','rescheduled'))
);

-- ----------------------------------------------------------------------------
-- 5. ELECTRONIC DENTAL RECORDS, ODONTOGRAM, PERIO, DSD, CONSENTS, RX
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.clinical_encounters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE RESTRICT,
  practitioner_id UUID NOT NULL REFERENCES public.practitioners(id) ON DELETE RESTRICT,
  encounter_date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.medical_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  encounter_id UUID NOT NULL REFERENCES public.clinical_encounters(id) ON DELETE RESTRICT,
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE RESTRICT,
  diagnosis_code TEXT,
  diagnosis_text TEXT NOT NULL,
  clinical_notes TEXT NOT NULL,
  signed BOOLEAN NOT NULL DEFAULT FALSE,
  signed_by UUID REFERENCES public.users(id),
  signed_at TIMESTAMPTZ,
  version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
  parent_record_id UUID REFERENCES public.medical_records(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.dental_charts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE RESTRICT,
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.tooth_observations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chart_id UUID NOT NULL REFERENCES public.dental_charts(id) ON DELETE CASCADE,
  tooth_number SMALLINT NOT NULL CHECK (tooth_number BETWEEN 11 AND 85),
  surface TEXT NOT NULL,
  condition TEXT NOT NULL,
  record_kind TEXT NOT NULL CHECK (record_kind IN ('observation','existing','proposed','completed')),
  note TEXT,
  recorded_by UUID REFERENCES public.users(id),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.periodontal_charts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  recorded_by UUID NOT NULL REFERENCES public.users(id),
  chart_version INTEGER NOT NULL DEFAULT 1,
  signed BOOLEAN NOT NULL DEFAULT FALSE,
  signed_at TIMESTAMPTZ,
  measurements JSONB NOT NULL DEFAULT '{}'::jsonb,
  clinician_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.smile_design_consults (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  practitioner_id UUID REFERENCES public.practitioners(id) ON DELETE SET NULL,
  image_asset_path TEXT,
  zoom_percent INTEGER NOT NULL DEFAULT 100 CHECK (zoom_percent BETWEEN 50 AND 300),
  rotation_deg INTEGER NOT NULL DEFAULT 0,
  guide_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  consultation_note TEXT,
  disclaimer_ack BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.treatment_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE RESTRICT,
  practitioner_id UUID NOT NULL REFERENCES public.practitioners(id) ON DELETE RESTRICT,
  title TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','presented','approved','in_progress','completed','declined')),
  consent_signed BOOLEAN NOT NULL DEFAULT FALSE,
  consent_signed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.treatment_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES public.treatment_plans(id) ON DELETE CASCADE,
  tooth_number SMALLINT,
  service_code TEXT NOT NULL,
  stage SMALLINT NOT NULL DEFAULT 1,
  option_group TEXT NOT NULL DEFAULT 'standard',
  unit_price_vnd BIGINT NOT NULL CHECK (unit_price_vnd >= 0),
  discount_vnd BIGINT NOT NULL DEFAULT 0 CHECK (discount_vnd >= 0),
  status TEXT NOT NULL DEFAULT 'proposed' CHECK (status IN ('proposed','approved','in_progress','completed'))
);

CREATE TABLE IF NOT EXISTS public.medical_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE RESTRICT,
  storage_path TEXT NOT NULL,
  modality TEXT NOT NULL,
  dicom_study_uid TEXT,
  consent_for_sharing BOOLEAN NOT NULL DEFAULT FALSE,
  captured_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  scope TEXT NOT NULL,
  granted BOOLEAN NOT NULL,
  signed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.consent_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  consent_type TEXT NOT NULL CHECK (consent_type IN ('treatment_records','imaging_storage','chain_sharing','marketing_reminders','pediatric_guardian')),
  granted BOOLEAN NOT NULL,
  guardian_name TEXT,
  source_channel TEXT NOT NULL DEFAULT 'patient_portal',
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.record_correction_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  target_section TEXT NOT NULL,
  requested_change TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending_review' CHECK (status IN ('pending_review','approved_amendment','rejected')),
  reviewed_by UUID REFERENCES public.users(id),
  resolution_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.prescriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE RESTRICT,
  medical_record_id UUID NOT NULL REFERENCES public.medical_records(id) ON DELETE RESTRICT,
  prescribed_by UUID NOT NULL REFERENCES public.practitioners(id) ON DELETE RESTRICT,
  summary TEXT NOT NULL,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 6. FINANCE & PAYMENT WEBHOOK IDEMPOTENCY
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE RESTRICT,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE RESTRICT,
  code TEXT NOT NULL,
  subtotal_vnd BIGINT NOT NULL CHECK (subtotal_vnd >= 0),
  discount_vnd BIGINT NOT NULL DEFAULT 0 CHECK (discount_vnd >= 0),
  tax_vnd BIGINT NOT NULL DEFAULT 0 CHECK (tax_vnd >= 0),
  total_vnd BIGINT NOT NULL CHECK (total_vnd >= 0),
  paid_vnd BIGINT NOT NULL DEFAULT 0 CHECK (paid_vnd >= 0 AND paid_vnd <= total_vnd),
  status TEXT NOT NULL DEFAULT 'unpaid' CHECK (status IN ('unpaid','partial','paid','refunded')),
  immutable_hash TEXT NOT NULL,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (organization_id, code)
);

CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  invoice_id UUID NOT NULL REFERENCES public.invoices(id) ON DELETE RESTRICT,
  amount_vnd BIGINT NOT NULL CHECK (amount_vnd > 0),
  method TEXT NOT NULL,
  idempotency_key TEXT UNIQUE NOT NULL,
  paid_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.refunds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  payment_id UUID NOT NULL REFERENCES public.payments(id) ON DELETE RESTRICT,
  amount_vnd BIGINT NOT NULL CHECK (amount_vnd > 0),
  reason TEXT NOT NULL,
  approved_by UUID REFERENCES public.users(id),
  refunded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.payment_webhook_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL CHECK (provider IN ('payos','manual')),
  idempotency_key TEXT NOT NULL UNIQUE,
  order_code BIGINT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending','paid','cancelled','failed','duplicate_ignored')),
  amount_vnd BIGINT NOT NULL CHECK (amount_vnd >= 0),
  signature_verified BOOLEAN NOT NULL DEFAULT FALSE,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 7. SUPPLY, PROCUREMENT (RESOLVED purchase_orders), INVENTORY, LAB
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.suppliers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_id UUID REFERENCES public.suppliers(id) ON DELETE SET NULL,
  sku TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  regulated BOOLEAN NOT NULL DEFAULT FALSE,
  retail_price_vnd BIGINT NOT NULL CHECK (retail_price_vnd >= 0),
  b2b_price_vnd BIGINT NOT NULL CHECK (b2b_price_vnd >= 0),
  wholesale_min_qty INTEGER NOT NULL DEFAULT 10 CHECK (wholesale_min_qty > 0),
  wholesale_price_vnd BIGINT NOT NULL DEFAULT 0 CHECK (wholesale_price_vnd >= 0),
  unit TEXT NOT NULL DEFAULT 'đơn vị',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.supplier_rfqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  supplier_id UUID NOT NULL REFERENCES public.suppliers(id) ON DELETE RESTRICT,
  product_id TEXT NOT NULL,
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit TEXT NOT NULL,
  quoted_unit_price_vnd BIGINT NOT NULL DEFAULT 0 CHECK (quoted_unit_price_vnd >= 0),
  status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN ('requested','quoted','converted_to_po','cancelled')),
  requester_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Unified purchase_orders (resolves conflict between legacy 001 & V6 005)
CREATE TABLE IF NOT EXISTS public.purchase_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  rfq_id UUID REFERENCES public.supplier_rfqs(id) ON DELETE SET NULL,
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE RESTRICT,
  supplier_id UUID NOT NULL REFERENCES public.suppliers(id) ON DELETE RESTRICT,
  item_name TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit TEXT NOT NULL,
  total_vnd BIGINT NOT NULL CHECK (total_vnd >= 0),
  paid_vnd BIGINT NOT NULL DEFAULT 0 CHECK (paid_vnd >= 0 AND paid_vnd <= total_vnd),
  status TEXT NOT NULL DEFAULT 'ordered' CHECK (status IN ('draft','ordered','in_transit','received','paid','cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.inventory_lots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE RESTRICT,
  sku TEXT NOT NULL,
  lot_number TEXT NOT NULL,
  expiry_date DATE NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity >= 0),
  recalled BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.stock_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  lot_id UUID NOT NULL REFERENCES public.inventory_lots(id) ON DELETE RESTRICT,
  qty_delta INTEGER NOT NULL,
  reason TEXT NOT NULL,
  performed_by UUID REFERENCES public.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.branch_transfers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  from_branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE RESTRICT,
  to_branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE RESTRICT,
  sku TEXT NOT NULL,
  item_name TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN ('requested','in_transit','received')),
  created_by UUID REFERENCES public.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_distinct_branches CHECK (from_branch_id <> to_branch_id)
);

CREATE TABLE IF NOT EXISTS public.equipment (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE RESTRICT,
  serial_number TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  next_maintenance DATE,
  status TEXT NOT NULL DEFAULT 'operational' CHECK (status IN ('operational','due_service','repair','sterilization_hold'))
);

CREATE TABLE IF NOT EXISTS public.maintenance_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  equipment_id UUID NOT NULL REFERENCES public.equipment(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  verified_by UUID REFERENCES public.users(id),
  performed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.lab_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  lab_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  patient_code TEXT NOT NULL, -- Minimum-necessary internal code (BN-*), never full PII
  teeth JSONB NOT NULL DEFAULT '[]'::jsonb,
  shade TEXT NOT NULL,
  stl_storage_path TEXT,
  stage TEXT NOT NULL DEFAULT 'submitted' CHECK (
    stage IN ('draft','submitted','accepted','received','cad_design','milling','in_production','qc_glaze','quality_review','ready_for_delivery','in_delivery','delivered','accepted_by_clinic','remake','remake_requested','completed')
  ),
  due_date DATE NOT NULL,
  price_vnd BIGINT NOT NULL CHECK (price_vnd >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 8. MARKETPLACE, LOYALTY (RESOLVED), ACADEMY, INSURANCE, NOTIFICATIONS (RESOLVED)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.marketplace_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  buyer_org_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  buyer_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  total_vnd BIGINT NOT NULL CHECK (total_vnd >= 0),
  commission_vnd BIGINT NOT NULL DEFAULT 0 CHECK (commission_vnd >= 0),
  idempotency_key TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending_payment' CHECK (status IN ('pending_payment','paid_sim','paid','shipped','delivered','cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  tier TEXT NOT NULL DEFAULT 'standard' CHECK (tier IN ('standard','silver','gold','family')),
  expires_at DATE
);

-- Unified append-only loyalty_transactions (resolves conflict between 001 & 005)
CREATE TABLE IF NOT EXISTS public.loyalty_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE RESTRICT,
  tx_type TEXT NOT NULL CHECK (tx_type IN ('earn_preventive','earn_referral','redeem_voucher','gift_card_issue')),
  points_delta INTEGER NOT NULL CHECK (points_delta <> 0),
  reference_code TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  idempotency_key TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  provider TEXT NOT NULL DEFAULT 'DENHUB Academy',
  hours INTEGER NOT NULL DEFAULT 2 CHECK (hours > 0),
  fee_vnd BIGINT NOT NULL DEFAULT 0 CHECK (fee_vnd >= 0),
  accredited BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  progress_pct SMALLINT NOT NULL DEFAULT 0 CHECK (progress_pct BETWEEN 0 AND 100),
  completed_at TIMESTAMPTZ,
  UNIQUE (course_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.insurance_claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE RESTRICT,
  provider_name TEXT NOT NULL,
  amount_vnd BIGINT NOT NULL CHECK (amount_vnd > 0),
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('draft','submitted','under_review','approved_manual','rejected')),
  reviewed_by UUID REFERENCES public.users(id),
  reviewed_at TIMESTAMPTZ
);

-- Unified notifications (resolves conflict between 001 & 003)
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  channel TEXT NOT NULL CHECK (channel IN ('in_app','email_sim','sms_sim','email','sms')),
  category TEXT NOT NULL DEFAULT 'system' CHECK (category IN ('appointment','treatment','payment','lab','marketplace','system')),
  recipient TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','sent','failed','simulated')),
  privacy_sanitized BOOLEAN NOT NULL DEFAULT TRUE,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  target_type TEXT NOT NULL CHECK (target_type IN ('branch','practitioner')),
  target_id TEXT NOT NULL,
  author_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  author_label TEXT NOT NULL,
  rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  verified_visit BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('approved','pending','hidden')),
  moderated_by UUID REFERENCES public.users(id),
  moderated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.domain_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  idempotency_key TEXT NOT NULL UNIQUE,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  summary TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'processed' CHECK (status IN ('processed','retrying','failed')),
  attempts INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.users(id),
  tenant_id UUID,
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  entity_id TEXT,
  summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.feature_flags (
  key TEXT PRIMARY KEY,
  enabled BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.system_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  description TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.subscription_plans (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  target_segment TEXT NOT NULL,
  chair_limit_label TEXT NOT NULL,
  monthly_fee_vnd BIGINT NOT NULL DEFAULT 0 CHECK (monthly_fee_vnd >= 0),
  billing_active BOOLEAN NOT NULL DEFAULT FALSE,
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.onboarding_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  requested_role TEXT NOT NULL CHECK (requested_role IN ('patient','dentist','clinic_owner','supplier','lab_manager','instructor')),
  organization_name TEXT,
  license_ref TEXT,
  verification_status TEXT NOT NULL DEFAULT 'pending_verification' CHECK (verification_status IN ('pending_email','pending_verification','approved','rejected')),
  reviewed_by UUID REFERENCES public.users(id),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.file_access_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID NOT NULL REFERENCES public.users(id),
  actor_role TEXT NOT NULL,
  organization_id UUID,
  bucket_id TEXT NOT NULL,
  object_path TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('signed_url_issued','upload','delete_blocked')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 9. GEO / POSTGIS SMART MAP SCHEMA
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.geo_regions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name_vi TEXT NOT NULL,
  name_en TEXT NOT NULL,
  center GEOGRAPHY(POINT, 4326) NOT NULL,
  default_zoom SMALLINT NOT NULL DEFAULT 12
);

CREATE TABLE IF NOT EXISTS public.geo_categories (
  id TEXT PRIMARY KEY,
  color_hex TEXT NOT NULL,
  display_order SMALLINT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.geo_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  category_id TEXT NOT NULL REFERENCES public.geo_categories(id),
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  district TEXT NOT NULL,
  address TEXT NOT NULL,
  lat DOUBLE PRECISION NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lng DOUBLE PRECISION NOT NULL CHECK (lng BETWEEN -180 AND 180),
  geom GEOGRAPHY(POINT, 4326) GENERATED ALWAYS AS (ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography) STORED,
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('verified','pending','unverified')),
  sponsored BOOLEAN NOT NULL DEFAULT FALSE,
  has_parking BOOLEAN NOT NULL DEFAULT FALSE,
  wheelchair_accessible BOOLEAN NOT NULL DEFAULT FALSE,
  open_24h BOOLEAN NOT NULL DEFAULT FALSE,
  published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.clinic_locations (
  geo_location_id UUID PRIMARY KEY REFERENCES public.geo_locations(id) ON DELETE CASCADE,
  indicative_price_min_vnd BIGINT NOT NULL DEFAULT 0 CHECK (indicative_price_min_vnd >= 0),
  indicative_price_max_vnd BIGINT NOT NULL DEFAULT 0 CHECK (indicative_price_max_vnd >= 0),
  dental_tourism_ready BOOLEAN NOT NULL DEFAULT FALSE,
  insurance_accepted JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS public.branch_locations (
  branch_id UUID PRIMARY KEY REFERENCES public.branches(id) ON DELETE CASCADE,
  geo_location_id UUID UNIQUE NOT NULL REFERENCES public.geo_locations(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS public.practitioner_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  practitioner_id UUID NOT NULL REFERENCES public.practitioners(id) ON DELETE CASCADE,
  geo_location_id UUID NOT NULL REFERENCES public.geo_locations(id) ON DELETE CASCADE,
  UNIQUE (practitioner_id, geo_location_id)
);

CREATE TABLE IF NOT EXISTS public.geo_service_areas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  geo_location_id UUID NOT NULL REFERENCES public.geo_locations(id) ON DELETE CASCADE,
  radius_km NUMERIC(5,2) NOT NULL CHECK (radius_km > 0 AND radius_km <= 200)
);

CREATE TABLE IF NOT EXISTS public.geo_saved_areas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  center_lat DOUBLE PRECISION NOT NULL CHECK (center_lat BETWEEN -90 AND 90),
  center_lng DOUBLE PRECISION NOT NULL CHECK (center_lng BETWEEN -180 AND 180),
  zoom NUMERIC(4,2) NOT NULL,
  radius_km NUMERIC(5,2),
  categories JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.geo_favorites (
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  geo_location_id UUID NOT NULL REFERENCES public.geo_locations(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, geo_location_id)
);

CREATE TABLE IF NOT EXISTS public.geo_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  geo_location_id UUID NOT NULL REFERENCES public.geo_locations(id) ON DELETE CASCADE,
  proposed_lat DOUBLE PRECISION NOT NULL CHECK (proposed_lat BETWEEN -90 AND 90),
  proposed_lng DOUBLE PRECISION NOT NULL CHECK (proposed_lng BETWEEN -180 AND 180),
  proposed_address TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  submitted_by UUID REFERENCES public.users(id),
  reviewed_by UUID REFERENCES public.users(id),
  reviewer_note TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.geo_provider_settings (
  id TEXT PRIMARY KEY,
  primary_engine TEXT NOT NULL DEFAULT 'maplibre',
  default_style TEXT NOT NULL DEFAULT 'liberty',
  fallback_engine TEXT NOT NULL DEFAULT 'leaflet',
  routing_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.geo_sync_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  api_version TEXT NOT NULL DEFAULT 'v1',
  topic TEXT NOT NULL,
  external_id TEXT NOT NULL,
  idempotency_key TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL DEFAULT 'synced' CHECK (status IN ('synced','retrying','conflict','failed')),
  attempts SMALLINT NOT NULL DEFAULT 1,
  consent_verified BOOLEAN NOT NULL DEFAULT TRUE,
  payload_summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 10. INDEXES
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_org_members_user ON public.organization_members (user_id, is_active);
CREATE INDEX IF NOT EXISTS idx_patients_org ON public.patients (organization_id);
CREATE INDEX IF NOT EXISTS idx_patients_user ON public.patients (user_id);
CREATE INDEX IF NOT EXISTS idx_appointments_branch_start ON public.appointments (branch_id, starts_at);
CREATE INDEX IF NOT EXISTS idx_perio_org_patient ON public.periodontal_charts (organization_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_consent_patient_type ON public.consent_records (patient_id, consent_type, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_invoices_org_date ON public.invoices (organization_id, issued_at);
CREATE INDEX IF NOT EXISTS idx_inventory_expiry ON public.inventory_lots (expiry_date);
CREATE INDEX IF NOT EXISTS idx_rfqs_org ON public.supplier_rfqs (organization_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_po_org_branch ON public.purchase_orders (organization_id, branch_id, status);
CREATE INDEX IF NOT EXISTS idx_loyalty_patient ON public.loyalty_transactions (patient_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_webhook_order_code ON public.payment_webhook_events (order_code);
CREATE INDEX IF NOT EXISTS idx_domain_events_name_created ON public.domain_events (name, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_org_created ON public.notifications (organization_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reviews_target_status ON public.reviews (target_type, target_id, status);
CREATE INDEX IF NOT EXISTS idx_audit_tenant_created ON public.audit_logs (tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_onboarding_status ON public.onboarding_applications (verification_status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_file_audit_actor ON public.file_access_audit_logs (actor_user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_geo_locations_geom ON public.geo_locations USING GIST (geom);
CREATE INDEX IF NOT EXISTS idx_geo_locations_org ON public.geo_locations (organization_id);
CREATE INDEX IF NOT EXISTS idx_geo_locations_pub_cat ON public.geo_locations (published, category_id);
CREATE INDEX IF NOT EXISTS idx_geo_sync_status ON public.geo_sync_events (status, created_at DESC);

-- ----------------------------------------------------------------------------
-- 11. SECURITY HELPER FUNCTIONS (DB-backed RBAC — no JWT role spoofing)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_platform_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND is_platform_admin = TRUE
  );
$$;

CREATE OR REPLACE FUNCTION public.is_org_member(p_org_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.is_platform_admin() OR EXISTS (
    SELECT 1 FROM public.organization_members
    WHERE organization_id = p_org_id
      AND user_id = auth.uid()
      AND is_active = TRUE
  );
$$;

CREATE OR REPLACE FUNCTION public.has_org_role(p_org_id UUID, p_roles TEXT[])
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.is_platform_admin() OR EXISTS (
    SELECT 1 FROM public.organization_members
    WHERE organization_id = p_org_id
      AND user_id = auth.uid()
      AND is_active = TRUE
      AND role_id = ANY(p_roles)
  );
$$;

CREATE OR REPLACE FUNCTION public.is_patient_owner(p_patient_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.patients p
    WHERE p.id = p_patient_id AND p.user_id = auth.uid()
  ) OR EXISTS (
    SELECT 1 FROM public.patient_relationships pr
    WHERE pr.patient_id = p_patient_id
      AND pr.guardian_user_id = auth.uid()
      AND pr.access_granted = TRUE
  );
$$;

-- Safe UUID parser for storage object paths: {org_uuid}/{patient_or_scope_uuid}/{filename}
CREATE OR REPLACE FUNCTION public.safe_uuid(p_text TEXT)
RETURNS UUID
LANGUAGE plpgsql
IMMUTABLE
AS $$
BEGIN
  IF p_text ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN
    RETURN p_text::uuid;
  END IF;
  RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.can_access_medical_object(p_bucket_id TEXT, p_object_name TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    auth.uid() IS NOT NULL
    AND (
      public.is_platform_admin()
      OR (
        p_bucket_id = 'clinic-documents'
        AND public.has_org_role(
          public.safe_uuid((storage.foldername(p_object_name))[1]),
          ARRAY['clinic_owner','clinic_manager','chain_admin','branch_manager','accountant']
        )
      )
      OR (
        p_bucket_id IN ('patient-documents','dental-images','xray-images','medical-consents','treatment-records')
        AND (
          public.has_org_role(
            public.safe_uuid((storage.foldername(p_object_name))[1]),
            ARRAY['dentist','dental_assistant','clinic_owner','clinic_manager','chain_admin']
          )
          OR (
            public.is_patient_owner(public.safe_uuid((storage.foldername(p_object_name))[2]))
            AND EXISTS (
              SELECT 1 FROM public.patients p
              WHERE p.id = public.safe_uuid((storage.foldername(p_object_name))[2])
                AND p.organization_id = public.safe_uuid((storage.foldername(p_object_name))[1])
            )
          )
        )
      )
    );
$$;

-- Auth Trigger: sync auth.users -> public.users & public.profiles (NO self-granted admin/clinical role)
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (id, email, mfa_enabled, is_platform_admin)
  VALUES (NEW.id, NEW.email, FALSE, FALSE)
  ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email;

  INSERT INTO public.profiles (id, full_name, locale)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    CASE
      WHEN (NEW.raw_user_meta_data->>'locale') IN ('vi','en','zh-CN','ja','ko','es')
      THEN NEW.raw_user_meta_data->>'locale'
      ELSE 'vi'
    END
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- ----------------------------------------------------------------------------
-- 12. ENABLE ROW LEVEL SECURITY ON EVERY PUBLIC TABLE
-- ----------------------------------------------------------------------------
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', r.tablename);
  END LOOP;
END $$;

-- ----------------------------------------------------------------------------
-- 13. RLS POLICIES (Least-privilege, anti-escalation, cross-tenant isolated)
-- ----------------------------------------------------------------------------
-- Identity & RBAC tables
CREATE POLICY users_self_or_admin_read ON public.users FOR SELECT USING (id = auth.uid() OR public.is_platform_admin());
CREATE POLICY users_admin_update ON public.users FOR UPDATE USING (public.is_platform_admin()) WITH CHECK (public.is_platform_admin());
CREATE POLICY profiles_self_or_admin_read ON public.profiles FOR SELECT USING (id = auth.uid() OR public.is_platform_admin());
CREATE POLICY profiles_self_update ON public.profiles FOR UPDATE USING (id = auth.uid()) WITH CHECK (id = auth.uid());

CREATE POLICY roles_public_read ON public.roles FOR SELECT USING (TRUE);
CREATE POLICY permissions_public_read ON public.permissions FOR SELECT USING (TRUE);
CREATE POLICY role_permissions_public_read ON public.role_permissions FOR SELECT USING (TRUE);

-- Organizations & Memberships (users cannot self-insert admin roles!)
CREATE POLICY orgs_read_member_or_verified ON public.organizations FOR SELECT USING (verified = TRUE OR public.is_org_member(id));
CREATE POLICY orgs_admin_write ON public.organizations FOR ALL USING (public.is_platform_admin()) WITH CHECK (public.is_platform_admin());
CREATE POLICY org_members_read_scope ON public.organization_members FOR SELECT USING (user_id = auth.uid() OR public.has_org_role(organization_id, ARRAY['clinic_owner','clinic_manager','chain_admin']));
CREATE POLICY org_members_manage_scope ON public.organization_members FOR ALL
  USING (public.has_org_role(organization_id, ARRAY['clinic_owner','chain_admin']))
  WITH CHECK (
    public.has_org_role(organization_id, ARRAY['clinic_owner','chain_admin'])
    AND (role_id NOT IN ('platform_admin','super_admin') OR public.is_platform_admin())
  );

CREATE POLICY branches_read_public_or_member ON public.branches FOR SELECT USING (verified = TRUE OR public.is_org_member(organization_id));
CREATE POLICY branches_write_owner ON public.branches FOR ALL USING (public.has_org_role(organization_id, ARRAY['clinic_owner','clinic_manager','chain_admin'])) WITH CHECK (public.has_org_role(organization_id, ARRAY['clinic_owner','clinic_manager','chain_admin']));

CREATE POLICY chairs_member_read ON public.chairs FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.branches b WHERE b.id = chairs.branch_id AND public.is_org_member(b.organization_id))
);
CREATE POLICY chairs_owner_write ON public.chairs FOR ALL USING (
  EXISTS (SELECT 1 FROM public.branches b WHERE b.id = chairs.branch_id AND public.has_org_role(b.organization_id, ARRAY['clinic_owner','clinic_manager','branch_manager']))
);

-- Patients & Practitioners
CREATE POLICY patients_read_scoped ON public.patients FOR SELECT USING (
  public.is_patient_owner(id)
  OR public.has_org_role(organization_id, ARRAY['dentist','dental_assistant','receptionist','treatment_coordinator','clinic_manager','clinic_owner','chain_admin'])
);
CREATE POLICY patients_write_scoped ON public.patients FOR INSERT WITH CHECK (
  public.has_org_role(organization_id, ARRAY['receptionist','clinic_manager','clinic_owner','chain_admin'])
);
CREATE POLICY patients_update_scoped ON public.patients FOR UPDATE USING (
  public.has_org_role(organization_id, ARRAY['dentist','receptionist','clinic_manager','clinic_owner','chain_admin'])
);
CREATE POLICY patient_rel_read ON public.patient_relationships FOR SELECT USING (guardian_user_id = auth.uid() OR public.is_patient_owner(patient_id) OR public.is_platform_admin());
CREATE POLICY patient_rel_write ON public.patient_relationships FOR ALL USING (public.is_platform_admin());

CREATE POLICY practitioners_public_read ON public.practitioners FOR SELECT USING (TRUE);
CREATE POLICY practitioners_owner_write ON public.practitioners FOR ALL USING (public.has_org_role(organization_id, ARRAY['clinic_owner','clinic_manager','chain_admin']));
CREATE POLICY credentials_owner_read ON public.practitioner_credentials FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.practitioners p WHERE p.id = practitioner_credentials.practitioner_id AND public.has_org_role(p.organization_id, ARRAY['clinic_owner','clinic_manager','chain_admin']))
);
CREATE POLICY credentials_admin_write ON public.practitioner_credentials FOR ALL USING (public.is_platform_admin());

-- Appointments (patients can read & book their own; only clinic staff can modify/delete)
CREATE POLICY appointments_read_scoped ON public.appointments FOR SELECT USING (
  public.is_patient_owner(patient_id)
  OR public.has_org_role(organization_id, ARRAY['dentist','dental_assistant','receptionist','treatment_coordinator','clinic_manager','clinic_owner','branch_manager','chain_admin'])
);
CREATE POLICY appointments_insert_scoped ON public.appointments FOR INSERT WITH CHECK (
  (
    public.is_patient_owner(patient_id)
    AND EXISTS (SELECT 1 FROM public.patients p WHERE p.id = appointments.patient_id AND p.organization_id = appointments.organization_id)
  )
  OR public.has_org_role(organization_id, ARRAY['dentist','receptionist','treatment_coordinator','clinic_manager','clinic_owner','branch_manager','chain_admin'])
);
CREATE POLICY appointments_staff_manage ON public.appointments FOR UPDATE USING (
  public.has_org_role(organization_id, ARRAY['dentist','dental_assistant','receptionist','treatment_coordinator','clinic_manager','clinic_owner','branch_manager','chain_admin'])
) WITH CHECK (
  public.has_org_role(organization_id, ARRAY['dentist','dental_assistant','receptionist','treatment_coordinator','clinic_manager','clinic_owner','branch_manager','chain_admin'])
);
CREATE POLICY appointments_staff_delete ON public.appointments FOR DELETE USING (
  public.has_org_role(organization_id, ARRAY['clinic_manager','clinic_owner','branch_manager','chain_admin'])
);

-- Clinical / EHR (strictly blocks Lab, Supplier, Guest, unprivileged roles)
CREATE POLICY encounters_clinical ON public.clinical_encounters FOR ALL USING (public.has_org_role(organization_id, ARRAY['dentist','dental_assistant','clinic_manager','clinic_owner','chain_admin']));
CREATE POLICY medical_records_read ON public.medical_records FOR SELECT USING (
  public.is_patient_owner(patient_id)
  OR public.has_org_role(organization_id, ARRAY['dentist','dental_assistant','clinic_manager','clinic_owner'])
);
CREATE POLICY medical_records_write ON public.medical_records FOR INSERT WITH CHECK (public.has_org_role(organization_id, ARRAY['dentist','clinic_owner']));
CREATE POLICY medical_records_update_unsigned ON public.medical_records FOR UPDATE USING (
  signed = FALSE AND public.has_org_role(organization_id, ARRAY['dentist','clinic_owner'])
);
CREATE POLICY dental_charts_read ON public.dental_charts FOR SELECT USING (public.is_patient_owner(patient_id) OR public.has_org_role(organization_id, ARRAY['dentist','dental_assistant','clinic_manager','clinic_owner']));
CREATE POLICY dental_charts_write ON public.dental_charts FOR ALL USING (public.has_org_role(organization_id, ARRAY['dentist','clinic_owner']));
CREATE POLICY tooth_obs_read ON public.tooth_observations FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.dental_charts c WHERE c.id = tooth_observations.chart_id AND (public.is_patient_owner(c.patient_id) OR public.has_org_role(c.organization_id, ARRAY['dentist','dental_assistant','clinic_owner'])))
);
CREATE POLICY tooth_obs_clinical_write ON public.tooth_observations FOR ALL USING (
  EXISTS (SELECT 1 FROM public.dental_charts c WHERE c.id = tooth_observations.chart_id AND public.has_org_role(c.organization_id, ARRAY['dentist','clinic_owner']))
) WITH CHECK (
  EXISTS (SELECT 1 FROM public.dental_charts c WHERE c.id = tooth_observations.chart_id AND public.has_org_role(c.organization_id, ARRAY['dentist','clinic_owner']))
);
CREATE POLICY perio_read ON public.periodontal_charts FOR SELECT USING (public.is_patient_owner(patient_id) OR public.has_org_role(organization_id, ARRAY['dentist','dental_assistant','clinic_manager','clinic_owner']));
CREATE POLICY perio_write ON public.periodontal_charts FOR INSERT WITH CHECK (public.has_org_role(organization_id, ARRAY['dentist','clinic_owner']));
CREATE POLICY dsd_clinical ON public.smile_design_consults FOR ALL USING (public.has_org_role(organization_id, ARRAY['dentist','clinic_manager','clinic_owner']));
CREATE POLICY plans_read ON public.treatment_plans FOR SELECT USING (public.is_patient_owner(patient_id) OR public.has_org_role(organization_id, ARRAY['dentist','treatment_coordinator','clinic_manager','clinic_owner','chain_admin']));
CREATE POLICY plans_write ON public.treatment_plans FOR ALL USING (public.has_org_role(organization_id, ARRAY['dentist','treatment_coordinator','clinic_owner']));
CREATE POLICY treatment_items_read ON public.treatment_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.treatment_plans tp WHERE tp.id = treatment_items.plan_id AND (public.is_patient_owner(tp.patient_id) OR public.has_org_role(tp.organization_id, ARRAY['dentist','treatment_coordinator','clinic_manager','clinic_owner'])))
);
CREATE POLICY treatment_items_clinical_write ON public.treatment_items FOR ALL USING (
  EXISTS (SELECT 1 FROM public.treatment_plans tp WHERE tp.id = treatment_items.plan_id AND public.has_org_role(tp.organization_id, ARRAY['dentist','treatment_coordinator','clinic_owner']))
) WITH CHECK (
  EXISTS (SELECT 1 FROM public.treatment_plans tp WHERE tp.id = treatment_items.plan_id AND public.has_org_role(tp.organization_id, ARRAY['dentist','treatment_coordinator','clinic_owner']))
);
CREATE POLICY medical_images_read ON public.medical_images FOR SELECT USING (public.is_patient_owner(patient_id) OR public.has_org_role(organization_id, ARRAY['dentist','dental_assistant','clinic_owner']));
CREATE POLICY medical_images_write ON public.medical_images FOR INSERT WITH CHECK (public.has_org_role(organization_id, ARRAY['dentist','dental_assistant','clinic_owner']));
CREATE POLICY consents_read ON public.consents FOR SELECT USING (public.is_patient_owner(patient_id) OR public.has_org_role(organization_id, ARRAY['dentist','clinic_manager','clinic_owner']));
CREATE POLICY consents_clinical_write ON public.consents FOR ALL USING (public.has_org_role(organization_id, ARRAY['dentist','clinic_manager','clinic_owner'])) WITH CHECK (public.has_org_role(organization_id, ARRAY['dentist','clinic_manager','clinic_owner']));
CREATE POLICY consent_records_read ON public.consent_records FOR SELECT USING (public.is_patient_owner(patient_id) OR public.has_org_role(organization_id, ARRAY['dentist','clinic_manager','clinic_owner','chain_admin']));
CREATE POLICY consent_records_insert ON public.consent_records FOR INSERT WITH CHECK (public.is_patient_owner(patient_id) OR public.has_org_role(organization_id, ARRAY['dentist','clinic_manager','clinic_owner']));
CREATE POLICY corrections_read ON public.record_correction_requests FOR SELECT USING (public.is_patient_owner(patient_id) OR public.has_org_role(organization_id, ARRAY['dentist','clinic_manager','clinic_owner']));
CREATE POLICY corrections_insert ON public.record_correction_requests FOR INSERT WITH CHECK (public.is_patient_owner(patient_id));
CREATE POLICY corrections_review ON public.record_correction_requests FOR UPDATE USING (public.has_org_role(organization_id, ARRAY['dentist','clinic_manager','clinic_owner']));
CREATE POLICY prescriptions_read ON public.prescriptions FOR SELECT USING (public.is_patient_owner(patient_id) OR public.has_org_role(organization_id, ARRAY['dentist','clinic_owner']));
CREATE POLICY prescriptions_write ON public.prescriptions FOR INSERT WITH CHECK (public.has_org_role(organization_id, ARRAY['dentist']));

-- Finance & Webhooks
CREATE POLICY invoices_read ON public.invoices FOR SELECT USING (
  public.is_patient_owner(patient_id)
  OR public.has_org_role(organization_id, ARRAY['accountant','cashier','clinic_manager','clinic_owner','chain_admin'])
);
CREATE POLICY invoices_write ON public.invoices FOR ALL USING (public.has_org_role(organization_id, ARRAY['accountant','cashier','clinic_owner']));
CREATE POLICY payments_read ON public.payments FOR SELECT USING (public.has_org_role(organization_id, ARRAY['accountant','cashier','clinic_manager','clinic_owner','chain_admin']));
CREATE POLICY payments_write ON public.payments FOR INSERT WITH CHECK (public.has_org_role(organization_id, ARRAY['accountant','cashier','clinic_owner']));
CREATE POLICY refunds_scope ON public.refunds FOR ALL USING (public.has_org_role(organization_id, ARRAY['accountant','clinic_owner']));
CREATE POLICY webhook_admin_only ON public.payment_webhook_events FOR SELECT USING (public.is_platform_admin());

-- Supply, Inventory, Equipment, Lab (minimum PII!)
CREATE POLICY suppliers_public_read ON public.suppliers FOR SELECT USING (verified = TRUE OR (organization_id IS NOT NULL AND public.is_org_member(organization_id)) OR public.is_platform_admin());
CREATE POLICY suppliers_admin_write ON public.suppliers FOR ALL USING (public.is_platform_admin());
CREATE POLICY products_public_read ON public.products FOR SELECT USING (TRUE);
CREATE POLICY products_supplier_write ON public.products FOR ALL USING (
  public.is_platform_admin() OR EXISTS (SELECT 1 FROM public.suppliers s WHERE s.id = products.supplier_id AND s.organization_id IS NOT NULL AND public.has_org_role(s.organization_id, ARRAY['supplier','marketplace_seller']))
);
CREATE POLICY rfq_tenant_scope ON public.supplier_rfqs FOR ALL USING (public.is_org_member(organization_id));
CREATE POLICY po_tenant_scope ON public.purchase_orders FOR ALL USING (public.is_org_member(organization_id));
CREATE POLICY inventory_tenant_scope ON public.inventory_lots FOR ALL USING (public.has_org_role(organization_id, ARRAY['inventory_manager','procurement_manager','clinic_manager','clinic_owner','chain_admin']));
CREATE POLICY stock_movements_scope ON public.stock_movements FOR ALL USING (public.has_org_role(organization_id, ARRAY['inventory_manager','procurement_manager','clinic_manager','clinic_owner']));
CREATE POLICY transfers_tenant_scope ON public.branch_transfers FOR ALL USING (public.is_org_member(organization_id));
CREATE POLICY equipment_scope ON public.equipment FOR ALL USING (public.is_org_member(organization_id));
CREATE POLICY maintenance_scope ON public.maintenance_records FOR ALL USING (public.is_org_member(organization_id));
CREATE POLICY lab_orders_scoped ON public.lab_orders FOR ALL USING (public.is_org_member(organization_id) OR public.is_org_member(lab_id));

-- Marketplace, Loyalty (append-only!), Academy, Insurance, Notifications, Governance
CREATE POLICY mp_orders_scope ON public.marketplace_orders FOR SELECT USING (buyer_user_id = auth.uid() OR (buyer_org_id IS NOT NULL AND public.is_org_member(buyer_org_id)) OR public.is_platform_admin());
CREATE POLICY mp_orders_insert ON public.marketplace_orders FOR INSERT WITH CHECK (buyer_user_id = auth.uid() OR (buyer_org_id IS NOT NULL AND public.is_org_member(buyer_org_id)));
CREATE POLICY memberships_read ON public.memberships FOR SELECT USING (public.is_patient_owner(patient_id) OR public.is_org_member(organization_id));
CREATE POLICY memberships_write ON public.memberships FOR ALL USING (public.has_org_role(organization_id, ARRAY['clinic_manager','clinic_owner']));
CREATE POLICY loyalty_select_scoped ON public.loyalty_transactions FOR SELECT USING (public.is_patient_owner(patient_id) OR public.is_org_member(organization_id));
CREATE POLICY loyalty_insert_scoped ON public.loyalty_transactions FOR INSERT WITH CHECK (public.has_org_role(organization_id, ARRAY['receptionist','cashier','clinic_manager','clinic_owner']));
-- Intentionally NO UPDATE or DELETE policies on loyalty_transactions (append-only ledger!)

CREATE POLICY courses_public_read ON public.courses FOR SELECT USING (TRUE);
CREATE POLICY courses_instructor_write ON public.courses FOR ALL USING (public.is_platform_admin());
CREATE POLICY enrollments_self_scope ON public.enrollments FOR ALL USING (user_id = auth.uid() OR public.is_platform_admin());
CREATE POLICY claims_scope ON public.insurance_claims FOR ALL USING (public.has_org_role(organization_id, ARRAY['insurance_partner','accountant','clinic_manager','clinic_owner']));
CREATE POLICY notifications_read_scope ON public.notifications FOR SELECT USING (user_id = auth.uid() OR (organization_id IS NOT NULL AND public.is_org_member(organization_id)));
CREATE POLICY notifications_admin_insert ON public.notifications FOR INSERT WITH CHECK (
  public.is_platform_admin()
  OR (organization_id IS NOT NULL AND public.has_org_role(organization_id, ARRAY['dentist','receptionist','clinic_manager','clinic_owner','branch_manager','chain_admin']))
);
CREATE POLICY reviews_public_approved ON public.reviews FOR SELECT USING (status = 'approved' OR author_user_id = auth.uid() OR public.is_platform_admin());
CREATE POLICY reviews_auth_insert ON public.reviews FOR INSERT WITH CHECK (auth.uid() IS NOT NULL AND author_user_id = auth.uid() AND status = 'pending');
CREATE POLICY reviews_admin_moderate ON public.reviews FOR UPDATE USING (public.is_platform_admin());
CREATE POLICY domain_events_read ON public.domain_events FOR SELECT USING (public.is_platform_admin() OR (organization_id IS NOT NULL AND public.is_org_member(organization_id)));
CREATE POLICY audit_logs_read ON public.audit_logs FOR SELECT USING (public.is_platform_admin() OR (tenant_id IS NOT NULL AND public.has_org_role(tenant_id, ARRAY['clinic_owner','chain_admin'])));
CREATE POLICY feature_flags_public_read ON public.feature_flags FOR SELECT USING (TRUE);
CREATE POLICY feature_flags_admin_write ON public.feature_flags FOR ALL USING (public.is_platform_admin());
CREATE POLICY system_settings_public_read ON public.system_settings FOR SELECT USING (TRUE);
CREATE POLICY system_settings_admin_write ON public.system_settings FOR ALL USING (public.is_platform_admin());
CREATE POLICY plans_public_read ON public.subscription_plans FOR SELECT USING (TRUE);
CREATE POLICY plans_admin_write ON public.subscription_plans FOR ALL USING (public.is_platform_admin());
CREATE POLICY onboarding_self_or_admin_read ON public.onboarding_applications FOR SELECT USING (user_id = auth.uid() OR public.is_platform_admin());
CREATE POLICY onboarding_insert_no_admin ON public.onboarding_applications FOR INSERT WITH CHECK (
  (user_id IS NULL OR user_id = auth.uid())
  AND requested_role IN ('patient','dentist','clinic_owner','supplier','lab_manager','instructor')
  AND verification_status IN ('pending_email','pending_verification')
);
CREATE POLICY onboarding_admin_review ON public.onboarding_applications FOR UPDATE USING (public.is_platform_admin());
CREATE POLICY file_audit_admin_read ON public.file_access_audit_logs FOR SELECT USING (public.is_platform_admin() OR (organization_id IS NOT NULL AND public.has_org_role(organization_id, ARRAY['clinic_owner','chain_admin'])));
CREATE POLICY file_audit_insert ON public.file_access_audit_logs FOR INSERT WITH CHECK (actor_user_id = auth.uid());

-- GEO / PostGIS RLS Policies
CREATE POLICY geo_regions_public_read ON public.geo_regions FOR SELECT USING (TRUE);
CREATE POLICY geo_categories_public_read ON public.geo_categories FOR SELECT USING (TRUE);
CREATE POLICY geo_locations_public_verified ON public.geo_locations FOR SELECT USING ((published = TRUE AND verification_status = 'verified') OR public.is_org_member(organization_id));
CREATE POLICY geo_locations_org_write ON public.geo_locations FOR ALL USING (public.has_org_role(organization_id, ARRAY['clinic_owner','clinic_manager','chain_admin']));
CREATE POLICY clinic_locations_public_read ON public.clinic_locations FOR SELECT USING (TRUE);
CREATE POLICY branch_locations_public_read ON public.branch_locations FOR SELECT USING (TRUE);
CREATE POLICY practitioner_locations_public_read ON public.practitioner_locations FOR SELECT USING (TRUE);
CREATE POLICY geo_service_areas_public_read ON public.geo_service_areas FOR SELECT USING (TRUE);
CREATE POLICY geo_saved_areas_owner ON public.geo_saved_areas FOR ALL USING (user_id = auth.uid());
CREATE POLICY geo_favorites_owner ON public.geo_favorites FOR ALL USING (user_id = auth.uid());
CREATE POLICY geo_verifications_scope ON public.geo_verifications FOR SELECT USING (submitted_by = auth.uid() OR public.is_platform_admin());
CREATE POLICY geo_verifications_insert ON public.geo_verifications FOR INSERT WITH CHECK (submitted_by = auth.uid());
CREATE POLICY geo_provider_settings_read ON public.geo_provider_settings FOR SELECT USING (TRUE);
CREATE POLICY geo_provider_settings_admin ON public.geo_provider_settings FOR ALL USING (public.is_platform_admin());
CREATE POLICY geo_sync_admin_only ON public.geo_sync_events FOR SELECT USING (public.is_platform_admin());

-- ----------------------------------------------------------------------------
-- 14. STORAGE BUCKETS & STRICT PRIVATE MEDICAL POLICIES
-- (Zero wildcard auth.role() = 'authenticated' access!)
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public) VALUES
  ('patient-documents', 'patient-documents', FALSE),
  ('dental-images', 'dental-images', FALSE),
  ('xray-images', 'xray-images', FALSE),
  ('medical-consents', 'medical-consents', FALSE),
  ('treatment-records', 'treatment-records', FALSE),
  ('clinic-documents', 'clinic-documents', FALSE),
  ('clinic-public-images', 'clinic-public-images', TRUE),
  ('product-images', 'product-images', TRUE),
  ('marketing-assets', 'marketing-assets', TRUE)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS private_medical_deny_anon ON storage.objects;
DROP POLICY IF EXISTS private_medical_select_strict ON storage.objects;
DROP POLICY IF EXISTS private_medical_insert_strict ON storage.objects;
DROP POLICY IF EXISTS public_assets_select ON storage.objects;

CREATE POLICY public_assets_select ON storage.objects
  FOR SELECT USING (bucket_id IN ('clinic-public-images','product-images','marketing-assets'));

CREATE POLICY private_medical_select_strict ON storage.objects
  FOR SELECT USING (
    bucket_id IN ('patient-documents','dental-images','xray-images','medical-consents','treatment-records','clinic-documents')
    AND public.can_access_medical_object(bucket_id, name)
  );

CREATE POLICY private_medical_insert_strict ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id IN ('patient-documents','dental-images','xray-images','medical-consents','treatment-records','clinic-documents')
    AND public.can_access_medical_object(bucket_id, name)
  );

-- ----------------------------------------------------------------------------
-- 15. MASTER DATA ONLY SEED (ZERO demo accounts, ZERO fake clinics/patients)
-- ----------------------------------------------------------------------------
INSERT INTO public.roles (id, workspace_group, description) VALUES
  ('guest','consumer','Public visitor'),
  ('patient','consumer','Patient self-service'),
  ('family_manager','consumer','Family account manager'),
  ('dentist','clinic','Licensed dentist'),
  ('dental_assistant','clinic','Dental assistant'),
  ('receptionist','clinic','Front-desk receptionist'),
  ('treatment_coordinator','clinic','Treatment coordinator'),
  ('cashier','finance','Clinic cashier'),
  ('clinic_manager','clinic','Clinic manager'),
  ('clinic_owner','clinic','Clinic owner'),
  ('branch_manager','clinic','Branch manager'),
  ('chain_admin','admin','Dental chain administrator'),
  ('inventory_manager','inventory','Inventory manager'),
  ('procurement_manager','inventory','Procurement manager'),
  ('accountant','finance','Accountant'),
  ('lab_technician','lab','Lab technician (minimum PII)'),
  ('lab_manager','lab','Lab manager'),
  ('supplier','marketplace','B2B supplier'),
  ('marketplace_seller','marketplace','Marketplace seller'),
  ('instructor','academy','Academy instructor'),
  ('student','academy','Academy student'),
  ('insurance_partner','insurance','Insurance reviewer'),
  ('customer_support','admin','Customer support'),
  ('platform_admin','admin','Platform administrator'),
  ('super_admin','admin','Super administrator')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.subscription_plans (code, name, target_segment, chair_limit_label, monthly_fee_vnd, billing_active) VALUES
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

INSERT INTO public.geo_categories (id, color_hex, display_order) VALUES
  ('clinic', '#0B4F54', 1),
  ('hospital', '#0F2233', 2),
  ('specialist', '#117A54', 3),
  ('lab', '#6B3FA0', 4),
  ('supplier', '#A65C08', 5),
  ('training', '#1D4ED8', 6),
  ('emergency', '#B42318', 7)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.geo_provider_settings (id, primary_engine, default_style, fallback_engine, routing_enabled)
VALUES ('default', 'maplibre', 'liberty', 'leaflet', FALSE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.system_settings (key, value, description) VALUES
  ('platform_version', '{"version":"V1.0.0","mode":"PRODUCTION"}'::jsonb, 'Commercial release identifier'),
  ('demo_accounts_enabled', 'false'::jsonb, 'Must remain false in commercial production'),
  ('payment_simulation_enabled', 'false'::jsonb, 'Must remain false in commercial production'),
  ('ai_clinical_autodiagnosis', 'false'::jsonb, 'AI restricted to admin/assistive use only')
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.feature_flags (key, enabled) VALUES
  ('ai_demo_assistant', FALSE),
  ('marketplace_b2b', TRUE),
  ('dental_tourism_portal', TRUE),
  ('family_access_control', TRUE),
  ('payos_live_webhook', FALSE),
  ('dicom_diagnostic_mode', FALSE)
ON CONFLICT (key) DO NOTHING;

COMMIT;

-- ----------------------------------------------------------------------------
-- 16. POST-SETUP VERIFICATION QUERY (Lists all public tables + RLS status)
-- ----------------------------------------------------------------------------
SELECT
  schemaname,
  tablename,
  rowsecurity AS rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;
