/**
 * DENHUB V7.1 — Fail-Closed Real Vietnam Geo Directory Loader
 *
 * Production rules:
 * - Queries Supabase ONLY (geo_directory_entries, then public branches with valid lat/lng).
 * - NEVER silently falls back to buildGeoDataset() demo seed data in PRODUCTION.
 * - Returns an honest empty state if DB is unconfigured, offline, or has zero rows so the
 *   Vietnam base map still renders independently.
 */
import type { GeoEntity, GeoLayerCategory } from '../../types/geo';
import { MapProviderService } from './geoEngine';
import { querySupabaseTable } from '../supabaseDataClient';

export type GeoLoadSource = 'supabase_directory' | 'supabase_branches' | 'supabase_empty' | 'unconfigured' | 'error';

export interface ProductionGeoLoadResult {
  entities: GeoEntity[];
  source: GeoLoadSource;
  error?: string;
}

interface RawGeoDirectoryRow {
  id: string;
  organization_id?: string | null;
  branch_id?: string | null;
  slug: string;
  name: string;
  category?: string | null;
  city: string;
  district?: string | null;
  address: string;
  lat: number;
  lng: number;
  phone?: string | null;
  opening_hours?: string | null;
  open_24h?: boolean | null;
  verification_status?: string | null;
  data_source?: string | null;
  source_attribution?: string | null;
  source_url?: string | null;
  specialties?: string[] | null;
  updated_at?: string | null;
}

interface RawBranchRow {
  id: string;
  organization_id: string;
  slug: string;
  name: string;
  entity_kind?: string | null;
  city: string;
  district: string;
  address: string;
  lat: number | null;
  lng: number | null;
  open_24h?: boolean | null;
  verified?: boolean | null;
  created_at?: string | null;
}

const VALID_CATEGORIES = new Set<GeoLayerCategory>([
  'clinic',
  'hospital',
  'chain_branch',
  'dentist_office',
  'orthodontics',
  'implant',
  'pediatric',
  'cosmetic',
  'lab',
  'supplier',
  'academy',
  'emergency',
  'insurance_partner',
  'dental_tourism',
]);

function normalizeCategory(raw: string | null | undefined): GeoLayerCategory {
  if (raw && VALID_CATEGORIES.has(raw as GeoLayerCategory)) return raw as GeoLayerCategory;
  if (raw === 'training') return 'academy';
  if (raw === 'specialist') return 'dentist_office';
  return 'clinic';
}

function normalizeVerification(raw: string | null | undefined): 'verified' | 'pending' | 'unverified' {
  if (raw === 'verified' || raw === 'pending') return raw;
  return 'unverified';
}

export async function loadProductionGeoEntities(): Promise<ProductionGeoLoadResult> {
  // 1. Primary: public.geo_directory_entries (supports OSM public imports, self-registered, verified clinics)
  const dirRes = await querySupabaseTable<RawGeoDirectoryRow>(
    'geo_directory_entries',
    'select=id,organization_id,branch_id,slug,name,category,city,district,address,lat,lng,phone,opening_hours,open_24h,verification_status,data_source,source_attribution,source_url,specialties,updated_at&order=name.asc&limit=500',
  );

  if (dirRes.ok && dirRes.data && dirRes.data.length > 0) {
    const valid = dirRes.data
      .filter((r) => MapProviderService.isValidCoord(Number(r.lat), Number(r.lng)))
      .map((r): GeoEntity => {
        const status = normalizeVerification(r.verification_status);
        return {
          id: r.id,
          organizationId: r.organization_id || 'public',
          branchId: r.branch_id || undefined,
          slug: r.slug,
          name: r.name,
          category: normalizeCategory(r.category),
          secondaryCategories: [],
          city: r.city,
          district: r.district || '',
          address: r.address,
          lat: Number(r.lat),
          lng: Number(r.lng),
          phone: r.phone || '',
          openingHours: r.opening_hours || '',
          openToday: false,
          open24h: Boolean(r.open_24h),
          verified: status === 'verified',
          verificationStatus: status,
          sponsored: false,
          specialties: Array.isArray(r.specialties) ? r.specialties : [],
          treatmentCategories: [],
          indicativePriceMinVnd: 0,
          indicativePriceMaxVnd: 0,
          priceBand: '$$',
          rating: 0,
          reviewCount: 0,
          supportedLanguages: ['vi'],
          insuranceAccepted: [],
          hasParking: false,
          wheelchairAccessible: false,
          hasPediatricServices: Array.isArray(r.specialties) && r.specialties.includes('pediatric'),
          dentalTourismReady: false,
          hasPromotion: false,
          nearbyAmenities: [],
          chairCount: 0,
          image: '',
          isDemo: false,
          dataSource: (r.data_source as GeoEntity['dataSource']) || 'osm_public',
          sourceAttribution: r.source_attribution || undefined,
          sourceUrl: r.source_url || undefined,
          lastSyncedAt: r.updated_at || undefined,
          availabilityKnown: Boolean(r.branch_id),
        };
      });
    return {
      entities: valid,
      source: valid.length > 0 ? 'supabase_directory' : 'supabase_empty',
    };
  }

  // 2. Fallback strictly to REAL public.branches table (never seed/demo!)
  const branchRes = await querySupabaseTable<RawBranchRow>(
    'branches',
    'select=id,organization_id,slug,name,entity_kind,city,district,address,lat,lng,open_24h,verified,created_at&lat=not.is.null&lng=not.is.null&limit=500',
  );

  if (branchRes.ok && branchRes.data) {
    const valid = branchRes.data
      .filter((b) => b.lat !== null && b.lng !== null && MapProviderService.isValidCoord(Number(b.lat), Number(b.lng)))
      .map((b): GeoEntity => ({
        id: b.id,
        organizationId: b.organization_id,
        branchId: b.id,
        slug: b.slug,
        name: b.name,
        category: normalizeCategory(b.entity_kind),
        secondaryCategories: [],
        city: b.city,
        district: b.district,
        address: b.address,
        lat: Number(b.lat),
        lng: Number(b.lng),
        phone: '',
        openingHours: '',
        openToday: false,
        open24h: Boolean(b.open_24h),
        verified: Boolean(b.verified),
        verificationStatus: b.verified ? 'verified' : 'unverified',
        sponsored: false,
        specialties: [],
        treatmentCategories: [],
        indicativePriceMinVnd: 0,
        indicativePriceMaxVnd: 0,
        priceBand: '$$',
        rating: 0,
        reviewCount: 0,
        supportedLanguages: ['vi'],
        insuranceAccepted: [],
        hasParking: false,
        wheelchairAccessible: false,
        hasPediatricServices: false,
        dentalTourismReady: false,
        hasPromotion: false,
        nearbyAmenities: [],
        chairCount: 0,
        image: '',
        isDemo: false,
        dataSource: 'supabase_branch',
        lastSyncedAt: b.created_at || undefined,
        availabilityKnown: true,
      }));
    return {
      entities: valid,
      source: valid.length > 0 ? 'supabase_branches' : 'supabase_empty',
    };
  }

  if (branchRes.offlineOrUnavailable && dirRes.offlineOrUnavailable) {
    return {
      entities: [],
      source: 'unconfigured',
      error: branchRes.error || dirRes.error,
    };
  }

  return {
    entities: [],
    source: 'error',
    error: branchRes.error || dirRes.error,
  };
}
