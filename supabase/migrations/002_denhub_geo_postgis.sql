-- DENHUB SMART MAP V1.0 — PostGIS Geo & Connect Engine Migration
-- Strategy: CODE FIRST – SERVICES LAST – ONE-TIME SETUP – GO LIVE

CREATE EXTENSION IF NOT EXISTS "postgis";

CREATE TABLE IF NOT EXISTS geo_regions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name_vi TEXT NOT NULL,
  name_en TEXT NOT NULL,
  center GEOGRAPHY(POINT, 4326) NOT NULL,
  default_zoom SMALLINT NOT NULL DEFAULT 12
);

CREATE TABLE IF NOT EXISTS geo_categories (
  id TEXT PRIMARY KEY,
  color_hex TEXT NOT NULL,
  display_order SMALLINT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS geo_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  category_id TEXT NOT NULL REFERENCES geo_categories(id),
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
  published BOOLEAN NOT NULL DEFAULT FALSE, -- Never auto-publish unverified locations
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS clinic_locations (
  geo_location_id UUID PRIMARY KEY REFERENCES geo_locations(id) ON DELETE CASCADE,
  indicative_price_min_vnd BIGINT NOT NULL DEFAULT 0 CHECK (indicative_price_min_vnd >= 0),
  indicative_price_max_vnd BIGINT NOT NULL DEFAULT 0 CHECK (indicative_price_max_vnd >= 0),
  dental_tourism_ready BOOLEAN NOT NULL DEFAULT FALSE,
  insurance_accepted JSONB NOT NULL DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS branch_locations (
  branch_id UUID PRIMARY KEY REFERENCES branches(id) ON DELETE CASCADE,
  geo_location_id UUID UNIQUE NOT NULL REFERENCES geo_locations(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS practitioner_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  practitioner_id UUID NOT NULL REFERENCES practitioners(id) ON DELETE CASCADE,
  geo_location_id UUID NOT NULL REFERENCES geo_locations(id) ON DELETE CASCADE,
  UNIQUE (practitioner_id, geo_location_id)
);

CREATE TABLE IF NOT EXISTS geo_service_areas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  geo_location_id UUID NOT NULL REFERENCES geo_locations(id) ON DELETE CASCADE,
  radius_km NUMERIC(5,2) NOT NULL CHECK (radius_km > 0 AND radius_km <= 200)
);

CREATE TABLE IF NOT EXISTS geo_saved_areas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  center_lat DOUBLE PRECISION NOT NULL CHECK (center_lat BETWEEN -90 AND 90),
  center_lng DOUBLE PRECISION NOT NULL CHECK (center_lng BETWEEN -180 AND 180),
  zoom NUMERIC(4,2) NOT NULL,
  radius_km NUMERIC(5,2),
  categories JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS geo_favorites (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  geo_location_id UUID NOT NULL REFERENCES geo_locations(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, geo_location_id)
);

CREATE TABLE IF NOT EXISTS geo_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  geo_location_id UUID NOT NULL REFERENCES geo_locations(id) ON DELETE CASCADE,
  proposed_lat DOUBLE PRECISION NOT NULL CHECK (proposed_lat BETWEEN -90 AND 90),
  proposed_lng DOUBLE PRECISION NOT NULL CHECK (proposed_lng BETWEEN -180 AND 180),
  proposed_address TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  submitted_by UUID REFERENCES users(id),
  reviewed_by UUID REFERENCES users(id),
  reviewer_note TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS geo_provider_settings (
  id TEXT PRIMARY KEY,
  primary_engine TEXT NOT NULL DEFAULT 'maplibre',
  default_style TEXT NOT NULL DEFAULT 'liberty',
  fallback_engine TEXT NOT NULL DEFAULT 'leaflet',
  routing_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS geo_sync_events (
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

-- Spatial & Tenant Indexes
CREATE INDEX IF NOT EXISTS idx_geo_locations_geom ON geo_locations USING GIST (geom);
CREATE INDEX IF NOT EXISTS idx_geo_locations_org ON geo_locations (organization_id);
CREATE INDEX IF NOT EXISTS idx_geo_locations_pub_cat ON geo_locations (published, category_id);
CREATE INDEX IF NOT EXISTS idx_geo_sync_status ON geo_sync_events (status, created_at DESC);

-- RLS Policies
ALTER TABLE geo_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE geo_saved_areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE geo_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE geo_verifications ENABLE ROW LEVEL SECURITY;

-- Public discovery reads ONLY published & verified business locations (never private patient addresses)
CREATE POLICY public_read_verified_locations ON geo_locations
  FOR SELECT USING (published = TRUE AND verification_status = 'verified');

CREATE POLICY owner_manage_saved_areas ON geo_saved_areas
  FOR ALL USING (user_id = auth.uid());

CREATE POLICY owner_manage_geo_favorites ON geo_favorites
  FOR ALL USING (user_id = auth.uid());
