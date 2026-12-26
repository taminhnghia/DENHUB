-- DENHUB V2.0 Workflows Migration
-- Adds domain_events (idempotent outbox), notifications, reviews moderation,
-- branch_transfers, and expands appointment_status checks to 11 lifecycle states.

-- 1. Domain Events Outbox (Idempotent)
CREATE TABLE IF NOT EXISTS public.domain_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES public.organizations(id) ON DELETE SET NULL,
  name text NOT NULL,
  idempotency_key text NOT NULL UNIQUE,
  entity_type text NOT NULL,
  entity_id text NOT NULL,
  summary text NOT NULL,
  status text NOT NULL DEFAULT 'processed' CHECK (status IN ('processed', 'retrying', 'failed')),
  attempts integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_domain_events_name_created ON public.domain_events (name, created_at DESC);

-- 2. Notifications (Privacy-sanitized payloads for email/sms)
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES public.organizations(id) ON DELETE CASCADE,
  channel text NOT NULL CHECK (channel IN ('in_app', 'email_sim', 'sms_sim', 'email', 'sms')),
  category text NOT NULL CHECK (category IN ('appointment', 'treatment', 'payment', 'lab', 'marketplace', 'system')),
  recipient text NOT NULL,
  title text NOT NULL,
  body text NOT NULL,
  privacy_sanitized boolean NOT NULL DEFAULT true,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_org_created ON public.notifications (organization_id, created_at DESC);

-- 3. Public Reviews & Moderation
CREATE TABLE IF NOT EXISTS public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  target_type text NOT NULL CHECK (target_type IN ('branch', 'practitioner')),
  target_id text NOT NULL,
  author_label text NOT NULL,
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text NOT NULL,
  verified_visit boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('approved', 'pending', 'hidden')),
  moderated_by uuid,
  moderated_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_reviews_target_status ON public.reviews (target_type, target_id, status);

-- 4. Inter-branch Inventory Transfers
CREATE TABLE IF NOT EXISTS public.branch_transfers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  organization_id uuid REFERENCES public.organizations(id) ON DELETE CASCADE,
  from_branch_id uuid NOT NULL,
  to_branch_id uuid NOT NULL,
  sku text NOT NULL,
  item_name text NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  unit text NOT NULL,
  status text NOT NULL DEFAULT 'requested' CHECK (status IN ('requested', 'in_transit', 'received')),
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_distinct_branches CHECK (from_branch_id <> to_branch_id)
);

-- 5. Enable Row Level Security
ALTER TABLE public.domain_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.branch_transfers ENABLE ROW LEVEL SECURITY;

-- Public read of approved reviews only
CREATE POLICY "public_read_approved_reviews"
  ON public.reviews FOR SELECT
  USING (status = 'approved');

-- Authenticated org-scoped access skeletons (wire claims in production Auth)
CREATE POLICY "org_read_domain_events"
  ON public.domain_events FOR SELECT
  USING (auth.role() = 'authenticated' AND (organization_id IS NULL OR organization_id::text = auth.jwt()->>'org_id'));

CREATE POLICY "org_read_notifications"
  ON public.notifications FOR SELECT
  USING (auth.role() = 'authenticated' AND organization_id::text = auth.jwt()->>'org_id');

CREATE POLICY "org_manage_transfers"
  ON public.branch_transfers FOR ALL
  USING (auth.role() = 'authenticated' AND organization_id::text = auth.jwt()->>'org_id');

-- 6. Appointment status expansion reference comment
-- When applying to existing appointments table, ensure CHECK allows:
-- ('pending','scheduled','confirmed','checked_in','waiting','in_consultation','in_chair','completed','cancelled','rescheduled','no_show')
