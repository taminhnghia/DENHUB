-- ============================================================================
-- DENHUB V7.0 SUPPLEMENTAL MIGRATION (007)
-- Additive ONLY — does NOT re-run or alter the 68-table baseline schema.
-- Target: existing Supabase project https://hedpqmuqjtsowjvnagth.supabase.co
--
-- Adds:
--   1. public.cms_contents            (Articles, banners, FAQs CMS workflow)
--   2. public.promotions              (Preventive-care vouchers & offers CMS)
--   3. public.push_subscriptions      (Web Push subscriptions per auth.uid())
--   4. public.external_identity_links (One ID linkage ready for TIM ecosystem)
--   5. public.patient_intake_gate     (Locked FALSE until security/legal sign-off)
-- ============================================================================

BEGIN;

-- 1. CMS Contents (Articles, Banners, FAQs)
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

-- 2. Promotions & Preventive-Care Vouchers CMS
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

-- 3. Web Push Subscriptions (strictly scoped to owning user)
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

-- 4. One ID External Linkage (ready for TIM ecosystem SSO; no self-escalation)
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

-- 5. Real Patient Intake Lock Gate (defaults to FALSE = LOCKED)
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

-- Enable RLS on every new V7.0 table
ALTER TABLE public.cms_contents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.external_identity_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patient_intake_gate ENABLE ROW LEVEL SECURITY;

-- Policies: cms_contents
DROP POLICY IF EXISTS cms_public_read_published ON public.cms_contents;
DROP POLICY IF EXISTS cms_admin_manage ON public.cms_contents;
CREATE POLICY cms_public_read_published ON public.cms_contents
  FOR SELECT USING (status = 'published' OR public.is_platform_admin());
CREATE POLICY cms_admin_manage ON public.cms_contents
  FOR ALL USING (public.is_platform_admin())
  WITH CHECK (public.is_platform_admin());

-- Policies: promotions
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

-- Policies: push_subscriptions (user manages strictly own rows)
DROP POLICY IF EXISTS push_owner_read ON public.push_subscriptions;
DROP POLICY IF EXISTS push_owner_write ON public.push_subscriptions;
CREATE POLICY push_owner_read ON public.push_subscriptions
  FOR SELECT USING (user_id = auth.uid() OR public.is_platform_admin());
CREATE POLICY push_owner_write ON public.push_subscriptions
  FOR ALL USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Policies: external_identity_links (user reads own; only platform_admin can verify/link)
DROP POLICY IF EXISTS ext_id_owner_read ON public.external_identity_links;
DROP POLICY IF EXISTS ext_id_admin_manage ON public.external_identity_links;
CREATE POLICY ext_id_owner_read ON public.external_identity_links
  FOR SELECT USING (user_id = auth.uid() OR public.is_platform_admin());
CREATE POLICY ext_id_admin_manage ON public.external_identity_links
  FOR ALL USING (public.is_platform_admin())
  WITH CHECK (public.is_platform_admin());

-- Policies: patient_intake_gate (public read status; platform_admin only to flip after audit)
DROP POLICY IF EXISTS intake_gate_read ON public.patient_intake_gate;
DROP POLICY IF EXISTS intake_gate_admin_update ON public.patient_intake_gate;
CREATE POLICY intake_gate_read ON public.patient_intake_gate
  FOR SELECT USING (TRUE);
CREATE POLICY intake_gate_admin_update ON public.patient_intake_gate
  FOR UPDATE USING (public.is_platform_admin())
  WITH CHECK (
    public.is_platform_admin()
    AND (
      allow_real_patient_intake = FALSE
      OR (security_audit_signed_at IS NOT NULL AND legal_compliance_signed_at IS NOT NULL)
    )
  );

COMMIT;

-- Post-migration verification (only checks V7.0 tables)
SELECT schemaname, tablename, rowsecurity AS rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN (
    'cms_contents',
    'promotions',
    'push_subscriptions',
    'external_identity_links',
    'patient_intake_gate'
  )
ORDER BY tablename;
