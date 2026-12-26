# DENHUB SMART MAP V1.0 — NESTRA Architecture Implementation Summary

- **Primary Engine**: MapLibre GL JS (`src/components/map/MapLibreCanvas.tsx`) with **OpenFreeMap** vector styles (`liberty`, `positron`, `bright`), native GeoJSON marker clustering, optional 3D pitch, price labels, and lazy code splitting.
- **Automatic Fallback Engine**: Leaflet + OpenStreetMap (`src/components/map/LeafletFallbackCanvas.tsx`) with bounded retries (`maxRetries = 2`) and zero infinite fallback loops.
- **Provider Resilience State Machine**: `INITIALIZING`, `LOADING_STYLE`, `READY`, `DEGRADED`, `PROVIDER_ERROR`, `WEBGL_UNAVAILABLE`, `OFFLINE`, `RETRYING`.
- **Internal GEO Engine (`src/services/geo/geoEngine.ts`)**: `MapProviderService`, `GeoLocationService`, `LocationPermissionService`, `GeoDistanceService`, `GeoBoundsService`, `GeoClusteringService`, `GeoSearchService`, `GeocodingProvider`, `ReverseGeocodingProvider`, `RoutingProvider`, `SavedAreaService`, and `MapDiagnosticsService`.
- **Shared Availability (`src/services/geo/availabilityService.ts`)**: `DentalAvailabilityService` syncs slots across Smart Map, Clinic 360, and Booking.
- **DENHUB Connect Engine (`src/services/geo/connectEngine.ts`)**: Versioned `/api/v1/discovery/*` contracts (zero clinical records exposed), idempotent sync events, retry queue, and consent checks.
- **Dataset (`src/data/geoSeedData.ts`)**: 250 synthetic Vietnam locations (150 clinics, 30 labs, 50 suppliers, 20 training centers) + 300 dentist profiles across 14 toggleable layers.
- **Admin Control Center (`/workspace/geo`)**: WebGL & tile diagnostics, invalid/duplicate coordinate audit, verification queue (never auto-publishes unverified locations), interactive draggable Location Picker, and Connect Engine monitor.
- **Database Migration**: `supabase/migrations/002_denhub_geo_postgis.sql` prepares all 12 PostGIS tables with GIST spatial indexes and RLS.
- **Privacy**: Exact GPS coordinates are never written to public URLs; straight-line distances are honestly labeled estimated when no live routing provider is configured.
