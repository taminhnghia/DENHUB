-- ============================================================================
-- TIM MASTER OWNER STANDARD V1.0 — SUPPLEMENTAL MIGRATION (008)
-- Backward-compatible, additive-only. Does NOT reset DB or delete existing data.
-- Target: existing Supabase project https://hedpqmuqjtsowjvnagth.supabase.co
--
-- Master Owner:
--   Name: TIM
--   Email: taminhnghia.com@gmail.com
--   Role: SUPER_OWNER (Global, Verified Owner — linked ONLY after email verify)
-- ============================================================================

BEGIN;

-- 1. Standardized 8-tier role hierarchy (preserves all existing domain roles)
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
  ('SUPER_OWNER', 1, 'global', TRUE,  'Highest global platform ownership (TIM Master Owner)'),
  ('SUPER_ADMIN', 2, 'global', TRUE,  'Platform super administrator'),
  ('ADMIN',       3, 'global_or_org', TRUE, 'Platform or organization administrator'),
  ('MANAGER',     4, 'org_or_branch', FALSE, 'Clinic, branch, chain, or lab manager'),
  ('STAFF',       5, 'org_or_branch', FALSE, 'Licensed clinicians, assistants, front-desk, finance staff'),
  ('MEMBER',      6, 'org_or_partner', FALSE, 'Verified partner, supplier, instructor, member'),
  ('USER',        7, 'self', FALSE, 'Verified consumer or patient account'),
  ('GUEST',       8, 'public', FALSE, 'Anonymous public visitor')
ON CONFLICT (tier_role) DO NOTHING;

-- Ensure super_owner exists in existing public.roles without altering existing rows
INSERT INTO public.roles (id, workspace_group, description) VALUES
  ('super_owner', 'admin', 'TIM Master Owner (Global Highest Authority — Verified Only)')
ON CONFLICT (id) DO NOTHING;

-- 2. Immutable System Owner registry (NO unverified email escalation!)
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

-- Seed pending ownership record (user_id stays NULL until verified claim!)
INSERT INTO public.system_owners (owner_key, owner_name, owner_email, verification_status)
VALUES ('tim_master_owner', 'TIM', 'taminhnghia.com@gmail.com', 'pending_verification')
ON CONFLICT (owner_key) DO NOTHING;

-- 3. Append-only Owner & Privilege Audit Log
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

-- 4. Break-Glass Ownership Recovery Requests (no automatic takeover!)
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

-- 5. Helper: check whether current auth.uid() is the VERIFIED immutable SUPER_OWNER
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

-- 6. Safe Claim RPC: links existing verified Auth user ONLY when email matches & is confirmed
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
  FROM auth.users
  WHERE id = v_uid;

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

  UPDATE public.system_owners
  SET user_id = v_uid,
      email_verified_at = v_confirmed,
      verification_status = 'verified_active',
      linked_at = COALESCE(linked_at, now()),
      updated_at = now()
  WHERE owner_key = 'tim_master_owner';

  -- Ensure existing public.users admin flag is synced without erasing existing rows
  UPDATE public.users
  SET is_platform_admin = TRUE
  WHERE id = v_uid;

  INSERT INTO public.owner_audit_logs (actor_user_id, action, target_user_id, target_role, outcome, reason)
  VALUES (v_uid, 'claim_super_owner', v_uid, 'SUPER_OWNER', 'claimed', 'Verified email matched TIM Master Owner');

  RETURN jsonb_build_object('ok', TRUE, 'status', 'verified_active', 'user_id', v_uid);
END;
$$;

-- 7. Anti-Deletion / Anti-Demotion Trigger on public.system_owners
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

-- 8. Prevent subordinates from revoking is_platform_admin on the verified SUPER_OWNER
CREATE OR REPLACE FUNCTION public.protect_super_owner_user_flag()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_is_protected BOOLEAN;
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

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_super_owner_user ON public.users;
CREATE TRIGGER trg_protect_super_owner_user
  BEFORE UPDATE OR DELETE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.protect_super_owner_user_flag();

-- 9. Enable RLS on all new TIM Owner tables
ALTER TABLE public.tim_role_hierarchy ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_owners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.owner_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.owner_recovery_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tim_hierarchy_read ON public.tim_role_hierarchy;
DROP POLICY IF EXISTS system_owners_read ON public.system_owners;
DROP POLICY IF EXISTS owner_audit_read ON public.owner_audit_logs;
DROP POLICY IF EXISTS owner_recovery_read ON public.owner_recovery_requests;
DROP POLICY IF EXISTS owner_recovery_insert ON public.owner_recovery_requests;

CREATE POLICY tim_hierarchy_read ON public.tim_role_hierarchy
  FOR SELECT USING (TRUE);

CREATE POLICY system_owners_read ON public.system_owners
  FOR SELECT USING (public.is_super_owner() OR public.is_platform_admin());

-- Intentionally NO client UPDATE/INSERT/DELETE policies on system_owners or owner_audit_logs
-- (mutations happen strictly via verified RPC claim_tim_super_owner() or protected DB admin)
CREATE POLICY owner_audit_read ON public.owner_audit_logs
  FOR SELECT USING (public.is_super_owner() OR public.is_platform_admin());

CREATE POLICY owner_recovery_read ON public.owner_recovery_requests
  FOR SELECT USING (public.is_super_owner());
CREATE POLICY owner_recovery_insert ON public.owner_recovery_requests
  FOR INSERT WITH CHECK (
    lower(requested_email) = (SELECT lower(owner_email) FROM public.system_owners WHERE owner_key = 'tim_master_owner')
    AND status = 'pending_review'
  );

COMMIT;

-- Post-migration check (new TIM Owner tables only)
SELECT schemaname, tablename, rowsecurity AS rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('tim_role_hierarchy', 'system_owners', 'owner_audit_logs', 'owner_recovery_requests')
ORDER BY tablename;
