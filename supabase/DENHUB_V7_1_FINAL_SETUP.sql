-- ============================================================================
-- DENHUB V7.1 FINAL SUPPLEMENTAL SETUP (SINGLE IDEMPOTENT FILE)
-- Target: existing Supabase project https://hedpqmuqjtsowjvnagth.supabase.co
--
-- SAFETY GUARANTEES:
--   - Additive & backward-compatible ONLY.
--   - Does NOT reset database, does NOT re-run the 68-table baseline bootstrap.
--   - Contains ZERO DROP TABLE / TRUNCATE / DELETE statements.
--   - Contains ZERO fake clinics, fake doctors, fake prices, or fake reviews.
--   - Safe to re-run (IF NOT EXISTS / ON CONFLICT DO NOTHING / DROP POLICY IF EXISTS).
--
-- Includes:
--   A. V7.0 CMS, Promotions, Web Push, One ID & Patient Intake Lock (from 007)
--   B. TIM Master Owner Standard V1.0 & 8-tier RBAC (from 008)
--   C. V7.1 Public Vietnam Geo Directory (public.geo_directory_entries)
-- ============================================================================

BEGIN;

-- Restore missing baseline authorization helpers only.
DO $restore$
BEGIN
  IF to_regprocedure('public.is_platform_admin()') IS NULL THEN
    EXECUTE $ddl$CREATE FUNCTION public.is_platform_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $fn$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND is_platform_admin = TRUE
  );
$fn$;$ddl$;
  END IF;
  IF to_regprocedure('public.is_org_member(uuid)') IS NULL THEN
    EXECUTE $ddl$CREATE FUNCTION public.is_org_member(p_org_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $fn$
  SELECT public.is_platform_admin() OR EXISTS (
    SELECT 1 FROM public.organization_members
    WHERE organization_id = p_org_id
      AND user_id = auth.uid()
      AND is_active = TRUE
  );
$fn$;$ddl$;
  END IF;
  IF to_regprocedure('public.has_org_role(uuid,text[])') IS NULL THEN
    EXECUTE $ddl$CREATE FUNCTION public.has_org_role(p_org_id UUID, p_roles TEXT[])
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $fn$
  SELECT public.is_platform_admin() OR EXISTS (
    SELECT 1 FROM public.organization_members
    WHERE organization_id = p_org_id
      AND user_id = auth.uid()
      AND is_active = TRUE
      AND role_id = ANY(p_roles)
  );
$fn$;$ddl$;
  END IF;
END;
$restore$;


-- ============================================================================
-- A. V7.0 CMS, PROMOTIONS, PUSH, ONE ID & INTAKE LOCK
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.cms_contents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  content_type TEXT NOT NULL CHECK (content_type IN ('article', 'banner', 'faq', 'announcement')),
  locale TEXT NOT NULL DEFAULT 'vi' CHECK (locale IN ('vi', 'en')),
  title TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  cta_route TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  author_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  published_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_cms_contents_status_type ON public.cms_contents (status, content_type, locale);

CREATE TABLE IF NOT EXISTS public.promotions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
  title_vi TEXT NOT NULL,
  title_en TEXT NOT NULL,
  description_vi TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percent', 'fixed_vnd', 'consult_bundle')),
  discount_value NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (discount_value >= 0),
  valid_from TIMESTAMPTZ NOT NULL DEFAULT now(),
  valid_until TIMESTAMPTZ,
  max_redemptions INTEGER CHECK (max_redemptions IS NULL OR max_redemptions > 0),
  redemptions_count INTEGER NOT NULL DEFAULT 0 CHECK (redemptions_count >= 0),
  preventive_only BOOLEAN NOT NULL DEFAULT TRUE,
  active BOOLEAN NOT NULL DEFAULT FALSE,
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_promotions_active_dates ON public.promotions (active, valid_from, valid_until);

CREATE TABLE IF NOT EXISTS public.push_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  endpoint TEXT UNIQUE NOT NULL,
  p256dh TEXT NOT NULL,
  auth_secret TEXT NOT NULL,
  user_agent TEXT,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_push_subscriptions_user ON public.push_subscriptions (user_id, enabled);

CREATE TABLE IF NOT EXISTS public.external_identity_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  ecosystem TEXT NOT NULL CHECK (ecosystem IN ('tim_one_id', 'partner_sso')),
  external_subject_id TEXT NOT NULL,
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  linked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (ecosystem, external_subject_id),
  UNIQUE (user_id, ecosystem)
);

CREATE TABLE IF NOT EXISTS public.patient_intake_gate (
  id TEXT PRIMARY KEY DEFAULT 'global' CHECK (id = 'global'),
  allow_real_patient_intake BOOLEAN NOT NULL DEFAULT FALSE,
  security_audit_signed_at TIMESTAMPTZ,
  legal_compliance_signed_at TIMESTAMPTZ,
  approved_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  lock_reason TEXT NOT NULL DEFAULT 'Locked pending independent security audit and legal compliance sign-off.',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
INSERT INTO public.patient_intake_gate (id, allow_real_patient_intake)
VALUES ('global', FALSE)
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- B. TIM MASTER OWNER STANDARD V1.0 (8-TIER RBAC & PROTECTION)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.tim_role_hierarchy (
  tier_role TEXT PRIMARY KEY CHECK (
    tier_role IN ('SUPER_OWNER','SUPER_ADMIN','ADMIN','MANAGER','STAFF','MEMBER','USER','GUEST')
  ),
  rank_order INTEGER UNIQUE NOT NULL CHECK (rank_order BETWEEN 1 AND 8),
  authority_scope TEXT NOT NULL,
  requires_mfa BOOLEAN NOT NULL DEFAULT FALSE,
  description TEXT NOT NULL
);

INSERT INTO public.tim_role_hierarchy (tier_role, rank_order, authority_scope, requires_mfa, description) VALUES
  ('SUPER_OWNER', 1, 'global', TRUE, 'Highest global platform ownership (TIM Master Owner)'),
  ('SUPER_ADMIN', 2, 'global', TRUE, 'Platform super administrator'),
  ('ADMIN',       3, 'global_or_org', TRUE, 'Platform or organization administrator'),
  ('MANAGER',     4, 'org_or_branch', FALSE, 'Clinic, branch, chain, or lab manager'),
  ('STAFF',       5, 'org_or_branch', FALSE, 'Licensed clinicians, assistants, front-desk, finance staff'),
  ('MEMBER',      6, 'org_or_partner', FALSE, 'Verified partner, supplier, instructor, member'),
  ('USER',        7, 'self', FALSE, 'Verified consumer or patient account'),
  ('GUEST',       8, 'public', FALSE, 'Anonymous public visitor')
ON CONFLICT (tier_role) DO NOTHING;

INSERT INTO public.roles (id, workspace_group, description) VALUES
  ('super_owner', 'admin', 'TIM Master Owner (Global Highest Authority — Verified Only)')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.system_owners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_key TEXT UNIQUE NOT NULL CHECK (owner_key = 'tim_master_owner'),
  owner_name TEXT NOT NULL DEFAULT 'TIM',
  owner_email TEXT NOT NULL,
  role_code TEXT NOT NULL DEFAULT 'SUPER_OWNER' CHECK (role_code = 'SUPER_OWNER'),
  user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE RESTRICT,
  authority_level TEXT NOT NULL DEFAULT 'Highest',
  scope TEXT NOT NULL DEFAULT 'Global',
  verification_status TEXT NOT NULL DEFAULT 'pending_verification'
    CHECK (verification_status IN ('pending_verification', 'verified_active', 'recovery_pending')),
  email_verified_at TIMESTAMPTZ,
  mfa_required BOOLEAN NOT NULL DEFAULT TRUE,
  linked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
INSERT INTO public.system_owners (owner_key, owner_name, owner_email, verification_status)
VALUES ('tim_master_owner', 'TIM', 'taminhnghia.com@gmail.com', 'pending_verification')
ON CONFLICT (owner_key) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.owner_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  target_user_id UUID,
  target_role TEXT,
  outcome TEXT NOT NULL CHECK (outcome IN ('allowed', 'blocked', 'claimed', 'recovery_requested')),
  reason TEXT NOT NULL DEFAULT '',
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_owner_audit_created ON public.owner_audit_logs (created_at DESC);

CREATE TABLE IF NOT EXISTS public.owner_recovery_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_key TEXT NOT NULL REFERENCES public.system_owners(owner_key),
  requested_email TEXT NOT NULL,
  verification_method TEXT NOT NULL CHECK (verification_method IN ('email_otp_plus_mfa', 'offline_dns_proof', 'hardware_key')),
  status TEXT NOT NULL DEFAULT 'pending_review' CHECK (status IN ('pending_review', 'approved', 'rejected', 'expired')),
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at TIMESTAMPTZ
);

CREATE OR REPLACE FUNCTION public.is_super_owner()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.system_owners so
    WHERE so.owner_key = 'tim_master_owner'
      AND so.user_id = auth.uid()
      AND so.verification_status = 'verified_active'
      AND so.email_verified_at IS NOT NULL
  );
$$;

CREATE OR REPLACE FUNCTION public.is_super_owner_mfa()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.is_super_owner()
    AND COALESCE(auth.jwt() ->> 'aal', '') = 'aal2';
$$;

CREATE OR REPLACE FUNCTION public.claim_tim_super_owner()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_email TEXT;
  v_confirmed TIMESTAMPTZ;
  v_owner RECORD;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', FALSE, 'error', 'Authentication required');
  END IF;

  SELECT email, email_confirmed_at INTO v_email, v_confirmed
  FROM auth.users WHERE id = v_uid;

  SELECT * INTO v_owner
  FROM public.system_owners
  WHERE owner_key = 'tim_master_owner'
  FOR UPDATE;

  IF v_owner.user_id IS NOT NULL AND v_owner.user_id <> v_uid THEN
    INSERT INTO public.owner_audit_logs (actor_user_id, action, target_user_id, target_role, outcome, reason)
    VALUES (v_uid, 'claim_super_owner', v_owner.user_id, 'SUPER_OWNER', 'blocked', 'Owner already bound to another immutable user_id');
    RETURN jsonb_build_object('ok', FALSE, 'error', 'SUPER_OWNER is already linked to a verified user');
  END IF;

  IF lower(COALESCE(v_email, '')) <> lower(v_owner.owner_email) OR v_confirmed IS NULL THEN
    INSERT INTO public.owner_audit_logs (actor_user_id, action, target_user_id, target_role, outcome, reason)
    VALUES (v_uid, 'claim_super_owner', v_uid, 'SUPER_OWNER', 'blocked', 'Email mismatch or unverified email');
    RETURN jsonb_build_object('ok', FALSE, 'error', 'Verified email matching Master Owner is required');
  END IF;

  IF COALESCE(auth.jwt() ->> 'aal', '') <> 'aal2' THEN
    INSERT INTO public.owner_audit_logs (actor_user_id, action, target_user_id, target_role, outcome, reason)
    VALUES (v_uid, 'claim_super_owner', v_uid, 'SUPER_OWNER', 'blocked', 'Verified TOTP MFA (AAL2) required before claiming SUPER_OWNER');
    RETURN jsonb_build_object('ok', FALSE, 'error', 'Verified TOTP MFA (AAL2) is required before claiming SUPER_OWNER');
  END IF;

  UPDATE public.system_owners
  SET user_id = v_uid,
      email_verified_at = v_confirmed,
      verification_status = 'verified_active',
      linked_at = COALESCE(linked_at, now()),
      updated_at = now()
  WHERE owner_key = 'tim_master_owner';

  UPDATE public.users SET is_platform_admin = TRUE WHERE id = v_uid;

  INSERT INTO public.owner_audit_logs (actor_user_id, action, target_user_id, target_role, outcome, reason)
  VALUES (v_uid, 'claim_super_owner', v_uid, 'SUPER_OWNER', 'claimed', 'Verified email, immutable UUID, and TOTP MFA (AAL2) matched TIM Master Owner');

  RETURN jsonb_build_object('ok', TRUE, 'status', 'verified_active', 'user_id', v_uid, 'aal', 'aal2');
END;
$$;

REVOKE ALL ON FUNCTION public.claim_tim_super_owner() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.claim_tim_super_owner() TO authenticated;
REVOKE ALL ON FUNCTION public.is_super_owner_mfa() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_super_owner_mfa() TO authenticated;

CREATE OR REPLACE FUNCTION public.protect_super_owner_record()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    INSERT INTO public.owner_audit_logs (actor_user_id, action, target_user_id, target_role, outcome, reason)
    VALUES (auth.uid(), 'delete_super_owner', OLD.user_id, 'SUPER_OWNER', 'blocked', 'Deleting SUPER_OWNER record is prohibited');
    RAISE EXCEPTION 'Deleting SUPER_OWNER record is prohibited by TIM Master Owner Standard V1.0';
  END IF;
  IF TG_OP = 'UPDATE' AND OLD.verification_status = 'verified_active' THEN
    IF NEW.user_id IS DISTINCT FROM OLD.user_id OR NEW.role_code <> 'SUPER_OWNER' OR lower(NEW.owner_email) <> lower(OLD.owner_email) THEN
      IF NOT public.is_super_owner() THEN
        INSERT INTO public.owner_audit_logs (actor_user_id, action, target_user_id, target_role, outcome, reason)
        VALUES (auth.uid(), 'modify_super_owner', OLD.user_id, 'SUPER_OWNER', 'blocked', 'Subordinate cannot alter SUPER_OWNER');
        RAISE EXCEPTION 'Only verified SUPER_OWNER may modify ownership record';
      END IF;
    END IF;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_super_owner ON public.system_owners;
CREATE TRIGGER trg_protect_super_owner
  BEFORE UPDATE OR DELETE ON public.system_owners
  FOR EACH ROW EXECUTE FUNCTION public.protect_super_owner_record();

CREATE OR REPLACE FUNCTION public.protect_super_owner_user_flag()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_is_protected BOOLEAN;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM public.system_owners so
    WHERE so.user_id = OLD.id AND so.verification_status = 'verified_active'
  ) INTO v_is_protected;

  IF v_is_protected AND (TG_OP = 'DELETE' OR NEW.is_platform_admin = FALSE) THEN
    INSERT INTO public.owner_audit_logs (actor_user_id, action, target_user_id, target_role, outcome, reason)
    VALUES (auth.uid(), 'demote_or_delete_owner_user', OLD.id, 'SUPER_OWNER', 'blocked', 'Protected SUPER_OWNER account');
    RAISE EXCEPTION 'Cannot demote or delete verified SUPER_OWNER account';
  END IF;

  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_super_owner_user ON public.users;
CREATE TRIGGER trg_protect_super_owner_user
  BEFORE UPDATE OR DELETE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.protect_super_owner_user_flag();

-- ============================================================================
-- C. V7.1 PUBLIC VIETNAM DENTAL GEO DIRECTORY (ZERO FAKE SEED DATA)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.geo_directory_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dedup_key TEXT UNIQUE NOT NULL,
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'clinic' CHECK (
    category IN (
      'clinic','hospital','chain_branch','dentist_office','orthodontics',
      'implant','pediatric','cosmetic','lab','supplier','academy',
      'emergency','insurance_partner','dental_tourism'
    )
  ),
  city TEXT NOT NULL,
  district TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL,
  lat DOUBLE PRECISION NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lng DOUBLE PRECISION NOT NULL CHECK (lng BETWEEN -180 AND 180),
  phone TEXT,
  opening_hours TEXT,
  open_24h BOOLEAN NOT NULL DEFAULT FALSE,
  specialties TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  data_source TEXT NOT NULL CHECK (data_source IN ('osm_public', 'self_registered', 'admin_verified')),
  verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('verified', 'pending', 'unverified')),
  needs_update BOOLEAN NOT NULL DEFAULT FALSE,
  source_attribution TEXT,
  source_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_geo_dir_city_category ON public.geo_directory_entries (city, category, verification_status);
CREATE INDEX IF NOT EXISTS idx_geo_dir_coords ON public.geo_directory_entries (lat, lng);

-- ============================================================================
-- D. ENABLE RLS & STRICT POLICIES ON ALL V7.0–V7.1 TABLES
-- ============================================================================

ALTER TABLE public.cms_contents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.external_identity_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patient_intake_gate ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tim_role_hierarchy ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_owners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.owner_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.owner_recovery_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.geo_directory_entries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS cms_public_read_published ON public.cms_contents;
DROP POLICY IF EXISTS cms_admin_manage ON public.cms_contents;
CREATE POLICY cms_public_read_published ON public.cms_contents
  FOR SELECT USING (status = 'published' OR public.is_platform_admin());
CREATE POLICY cms_admin_manage ON public.cms_contents
  FOR ALL USING (public.is_platform_admin()) WITH CHECK (public.is_platform_admin());

DROP POLICY IF EXISTS promotions_public_read_active ON public.promotions;
DROP POLICY IF EXISTS promotions_org_or_admin_manage ON public.promotions;
CREATE POLICY promotions_public_read_active ON public.promotions
  FOR SELECT USING (
    (active = TRUE AND (valid_until IS NULL OR valid_until >= now()))
    OR public.is_platform_admin()
    OR (organization_id IS NOT NULL AND public.is_org_member(organization_id))
  );
CREATE POLICY promotions_org_or_admin_manage ON public.promotions
  FOR ALL USING (
    public.is_platform_admin()
    OR (organization_id IS NOT NULL AND public.has_org_role(organization_id, ARRAY['clinic_owner', 'clinic_manager', 'chain_admin']))
  )
  WITH CHECK (
    public.is_platform_admin()
    OR (organization_id IS NOT NULL AND public.has_org_role(organization_id, ARRAY['clinic_owner', 'clinic_manager', 'chain_admin']))
  );

DROP POLICY IF EXISTS push_owner_read ON public.push_subscriptions;
DROP POLICY IF EXISTS push_owner_write ON public.push_subscriptions;
CREATE POLICY push_owner_read ON public.push_subscriptions
  FOR SELECT USING (user_id = auth.uid() OR public.is_platform_admin());
CREATE POLICY push_owner_write ON public.push_subscriptions
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS ext_id_owner_read ON public.external_identity_links;
DROP POLICY IF EXISTS ext_id_admin_manage ON public.external_identity_links;
CREATE POLICY ext_id_owner_read ON public.external_identity_links
  FOR SELECT USING (user_id = auth.uid() OR public.is_platform_admin());
CREATE POLICY ext_id_admin_manage ON public.external_identity_links
  FOR ALL USING (public.is_platform_admin()) WITH CHECK (public.is_platform_admin());

DROP POLICY IF EXISTS intake_gate_read ON public.patient_intake_gate;
DROP POLICY IF EXISTS intake_gate_admin_update ON public.patient_intake_gate;
CREATE POLICY intake_gate_read ON public.patient_intake_gate FOR SELECT USING (TRUE);
CREATE POLICY intake_gate_admin_update ON public.patient_intake_gate
  FOR UPDATE TO authenticated USING (public.is_platform_admin())
  WITH CHECK (public.is_platform_admin() AND allow_real_patient_intake = FALSE
    AND security_audit_signed_at IS NULL AND legal_compliance_signed_at IS NULL);

DROP POLICY IF EXISTS tim_hierarchy_read ON public.tim_role_hierarchy;
CREATE POLICY tim_hierarchy_read ON public.tim_role_hierarchy FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS system_owners_read ON public.system_owners;
CREATE POLICY system_owners_read ON public.system_owners
  FOR SELECT USING (public.is_super_owner() OR public.is_platform_admin());

DROP POLICY IF EXISTS owner_audit_read ON public.owner_audit_logs;
CREATE POLICY owner_audit_read ON public.owner_audit_logs
  FOR SELECT USING (public.is_super_owner() OR public.is_platform_admin());

DROP POLICY IF EXISTS owner_recovery_read ON public.owner_recovery_requests;
DROP POLICY IF EXISTS owner_recovery_insert ON public.owner_recovery_requests;
CREATE POLICY owner_recovery_read ON public.owner_recovery_requests
  FOR SELECT USING (public.is_super_owner());
CREATE POLICY owner_recovery_insert ON public.owner_recovery_requests
  FOR INSERT WITH CHECK (
    lower(requested_email) = (SELECT lower(owner_email) FROM public.system_owners WHERE owner_key = 'tim_master_owner')
    AND status = 'pending_review'
  );

DROP POLICY IF EXISTS geo_dir_public_read ON public.geo_directory_entries;
DROP POLICY IF EXISTS geo_dir_admin_manage ON public.geo_directory_entries;
CREATE POLICY geo_dir_public_read ON public.geo_directory_entries FOR SELECT USING (TRUE);
CREATE POLICY geo_dir_admin_manage ON public.geo_directory_entries
  FOR ALL USING (public.is_platform_admin()) WITH CHECK (public.is_platform_admin());

COMMIT;

-- Post-migration verification (all V7.0–V7.1 tables)
SELECT schemaname, tablename, rowsecurity AS rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN (
    'cms_contents',
    'promotions',
    'push_subscriptions',
    'external_identity_links',
    'patient_intake_gate',
    'tim_role_hierarchy',
    'system_owners',
    'owner_audit_logs',
    'owner_recovery_requests',
    'geo_directory_entries'
  )
ORDER BY tablename;
