import type { Locale } from './denhub';

export type GeoLayerCategory =
  | 'clinic'
  | 'hospital'
  | 'chain_branch'
  | 'dentist_office'
  | 'orthodontics'
  | 'implant'
  | 'pediatric'
  | 'cosmetic'
  | 'lab'
  | 'supplier'
  | 'academy'
  | 'emergency'
  | 'insurance_partner'
  | 'dental_tourism';

export type MapStyleId = 'liberty' | 'positron' | 'bright';

export type MapEngineId = 'maplibre' | 'leaflet';

export type MapProviderState =
  | 'INITIALIZING'
  | 'LOADING_STYLE'
  | 'READY'
  | 'DEGRADED'
  | 'PROVIDER_ERROR'
  | 'WEBGL_UNAVAILABLE'
  | 'OFFLINE'
  | 'RETRYING';

export type TravelMode = 'walking' | 'bicycle' | 'motorcycle' | 'car' | 'transit';

export interface GeoEntity {
  id: string;
  organizationId: string;
  branchId?: string;
  slug: string;
  name: string;
  category: GeoLayerCategory;
  secondaryCategories: GeoLayerCategory[];
  city: string;
  district: string;
  address: string;
  lat: number;
  lng: number;
  phone: string;
  openingHours: string;
  openToday: boolean;
  open24h: boolean;
  verified: boolean;
  verificationStatus: 'verified' | 'pending' | 'unverified';
  sponsored: boolean;
  specialties: string[];
  treatmentCategories: string[];
  indicativePriceMinVnd: number;
  indicativePriceMaxVnd: number;
  priceBand: '$' | '$$' | '$$$';
  rating: number;
  reviewCount: number;
  supportedLanguages: Locale[];
  insuranceAccepted: string[];
  hasParking: boolean;
  wheelchairAccessible: boolean;
  hasPediatricServices: boolean;
  dentalTourismReady: boolean;
  hasPromotion: boolean;
  promotionTitle?: string;
  nearbyAmenities: string[];
  chairCount: number;
  image: string;
  isDemo: boolean;
  dataSource?: 'demo_seed' | 'osm_public' | 'self_registered' | 'admin_verified' | 'supabase_branch';
  sourceAttribution?: string;
  sourceUrl?: string;
  lastSyncedAt?: string;
  availabilityKnown?: boolean;
}

export interface GeoDentistSummary {
  id: string;
  geoEntityId: string;
  name: string;
  title: string;
  specialty: string;
  yearsExperience: number;
  licenseCode: string;
  languages: Locale[];
  rating: number;
  isDemo: true;
}

export interface GeoBounds {
  west: number;
  south: number;
  east: number;
  north: number;
}

export interface GeoSavedArea {
  id: string;
  label: string;
  centerLat: number;
  centerLng: number;
  zoom: number;
  radiusKm: number | null;
  categories: GeoLayerCategory[];
  createdAt: string;
}

export interface GeoDestinationPoint {
  id: string;
  label: string;
  lat: number;
  lng: number;
  travelMode: TravelMode;
}

export interface GeoVerificationRequest {
  id: string;
  entityId: string;
  entityName: string;
  organizationId: string;
  proposedLat: number;
  proposedLng: number;
  proposedAddress: string;
  submittedBy: string;
  submittedAt: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewerNote?: string;
}

export interface GeoDiagnosticLog {
  id: string;
  timestamp: string;
  engine: MapEngineId;
  state: MapProviderState;
  detail: string;
}

export interface ConnectSyncEvent {
  id: string;
  version: 'v1';
  topic:
    | 'clinic.profile.updated'
    | 'branch.location.updated'
    | 'practitioner.location.synced'
    | 'service.catalog.synced'
    | 'availability.slot.changed'
    | 'booking.created'
    | 'lab.directory.synced'
    | 'supplier.directory.synced'
    | 'referral.authorized';
  externalId: string;
  idempotencyKey: string;
  status: 'synced' | 'retrying' | 'conflict' | 'failed';
  attempts: number;
  payloadSummary: string;
  timestamp: string;
  consentVerified: boolean;
}

export interface SmartSearchParsed {
  raw: string;
  categories: GeoLayerCategory[];
  specialties: string[];
  city?: string;
  radiusKm?: number;
  openToday?: boolean;
  hasParking?: boolean;
  acceptsInsurance?: boolean;
  hasPediatric?: boolean;
  requireAvailableSlot?: boolean;
  budgetOnly?: boolean;
  languages: Locale[];
  useCurrentLocation?: boolean;
  remainingText: string;
}

export interface MapPersistedView {
  lat: number;
  lng: number;
  zoom: number;
  styleId: MapStyleId;
  selectedId: string;
  radiusKm: number | null;
}
