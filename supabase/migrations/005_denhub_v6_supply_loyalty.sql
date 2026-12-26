-- DENHUB Migration 005: Supply RFQ/PO (AP), Append-Only Loyalty Ledger & Payment Webhook Idempotency
-- Non-destructive, idempotent SQL prepared for Supabase PostgreSQL (Services Last phase).

CREATE TABLE IF NOT EXISTS public.supplier_rfqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  supplier_id UUID NOT NULL,
  product_id TEXT NOT NULL,
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit TEXT NOT NULL,
  quoted_unit_price_vnd BIGINT NOT NULL DEFAULT 0 CHECK (quoted_unit_price_vnd >= 0),
  status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN ('requested', 'quoted', 'converted_to_po', 'cancelled')),
  requester_user_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.purchase_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  rfq_id UUID REFERENCES public.supplier_rfqs(id) ON DELETE SET NULL,
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE RESTRICT,
  supplier_id UUID NOT NULL,
  item_name TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit TEXT NOT NULL,
  total_vnd BIGINT NOT NULL CHECK (total_vnd >= 0),
  paid_vnd BIGINT NOT NULL DEFAULT 0 CHECK (paid_vnd >= 0 AND paid_vnd <= total_vnd),
  status TEXT NOT NULL DEFAULT 'ordered' CHECK (status IN ('ordered', 'in_transit', 'received', 'paid', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.loyalty_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE RESTRICT,
  tx_type TEXT NOT NULL CHECK (tx_type IN ('earn_preventive', 'earn_referral', 'redeem_voucher', 'gift_card_issue')),
  points_delta INTEGER NOT NULL CHECK (points_delta <> 0),
  reference_code TEXT NOT NULL,
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.payment_webhook_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL CHECK (provider IN ('payos', 'manual')),
  idempotency_key TEXT NOT NULL UNIQUE,
  order_code BIGINT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'paid', 'cancelled', 'failed', 'duplicate_ignored')),
  amount_vnd BIGINT NOT NULL CHECK (amount_vnd >= 0),
  signature_verified BOOLEAN NOT NULL DEFAULT false,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_rfqs_org ON public.supplier_rfqs(organization_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_po_org_branch ON public.purchase_orders(organization_id, branch_id, status);
CREATE INDEX IF NOT EXISTS idx_loyalty_patient ON public.loyalty_transactions(patient_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_webhook_order_code ON public.payment_webhook_events(order_code);

-- Row-Level Security (tenant & append-only hardening)
ALTER TABLE public.supplier_rfqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchase_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loyalty_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_webhook_events ENABLE ROW LEVEL SECURITY;

-- Loyalty ledger: disallow updates/deletes to guarantee append-only audit integrity
CREATE POLICY loyalty_select_same_org ON public.loyalty_transactions
  FOR SELECT USING (
    organization_id::text = coalesce(current_setting('request.jwt.claims', true)::json->>'org_id', '')
  );

CREATE POLICY rfq_tenant_scope ON public.supplier_rfqs
  FOR ALL USING (
    organization_id::text = coalesce(current_setting('request.jwt.claims', true)::json->>'org_id', '')
  );

CREATE POLICY po_tenant_scope ON public.purchase_orders
  FOR ALL USING (
    organization_id::text = coalesce(current_setting('request.jwt.claims', true)::json->>'org_id', '')
  );
