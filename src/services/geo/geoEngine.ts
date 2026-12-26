import type { Locale } from '../../types/denhub';
import type {
  GeoBounds,
  GeoDestinationPoint,
  GeoDiagnosticLog,
  GeoEntity,
  GeoLayerCategory,
  GeoSavedArea,
  MapEngineId,
  MapPersistedView,
  MapProviderState,
  MapStyleId,
  SmartSearchParsed,
  TravelMode,
} from '../../types/geo';

// 1. MapProviderService — OpenFreeMap vector styles & OpenStreetMap raster fallback
export const MapProviderService = {
  maxRetries: 2,
  openFreeMapStyles: {
    liberty: 'https://tiles.openfreemap.org/styles/liberty',
    positron: 'https://tiles.openfreemap.org/styles/positron',
    bright: 'https://tiles.openfreemap.org/styles/bright',
  } as Record<MapStyleId, string>,
  osmTileUrl: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution: '© OpenFreeMap · © OpenMapTiles · © OpenStreetMap contributors',
  getStyleUrl(styleId: MapStyleId): string {
    return this.openFreeMapStyles[styleId] || this.openFreeMapStyles.liberty;
  },
  isValidCoord(lat: number, lng: number): boolean {
    return Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
  },
  detectWebGL(): boolean {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      return Boolean(gl);
    } catch {
      return false;
    }
  },
};

// 2. GeoDistanceService — Straight-line Haversine distance (explicitly labeled estimated)
export const GeoDistanceService = {
  kmBetween(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Number((R * c).toFixed(2));
  },
  formatKm(km: number | null | undefined): string {
    if (km === null || km === undefined || !Number.isFinite(km)) return '—';
    return km < 1 ? `~${Math.round(km * 1000)} m` : `~${km.toFixed(1)} km`;
  },
};

// 3. GeoBoundsService
export const GeoBoundsService = {
  contains(bounds: GeoBounds, lat: number, lng: number): boolean {
    return lat >= bounds.south && lat <= bounds.north && lng >= bounds.west && lng <= bounds.east;
  },
};

// 4. GeoClusteringService — Deterministic grid clustering for fallback engine
export interface ClusterNode {
  id: string;
  lat: number;
  lng: number;
  count: number;
  items: GeoEntity[];
}

export const GeoClusteringService = {
  cluster(entities: GeoEntity[], zoom: number): ClusterNode[] {
    if (zoom >= 13) {
      return entities.map((e) => ({ id: e.id, lat: e.lat, lng: e.lng, count: 1, items: [e] }));
    }
    const cellDeg = zoom <= 6 ? 1.4 : zoom <= 8 ? 0.5 : zoom <= 10 ? 0.14 : 0.04;
    const buckets = new Map<string, GeoEntity[]>();
    for (const e of entities) {
      const key = `${Math.floor(e.lat / cellDeg)}:${Math.floor(e.lng / cellDeg)}`;
      const arr = buckets.get(key) || [];
      arr.push(e);
      buckets.set(key, arr);
    }
    return Array.from(buckets.entries()).map(([key, items]) => ({
      id: `cl-${key}`,
      lat: items.reduce((s, x) => s + x.lat, 0) / items.length,
      lng: items.reduce((s, x) => s + x.lng, 0) / items.length,
      count: items.length,
      items,
    }));
  },
};

// 5. LocationPermissionService & GeoLocationService (never leaks GPS to URLs!)
export const LocationPermissionService = {
  async queryState(): Promise<'granted' | 'denied' | 'prompt' | 'unsupported'> {
    if (!navigator.geolocation) return 'unsupported';
    try {
      if (navigator.permissions?.query) {
        const res = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
        return res.state;
      }
      return 'prompt';
    } catch {
      return 'prompt';
    }
  },
};

export const GeoLocationService = {
  requestPrivatePosition(): Promise<{ ok: true; lat: number; lng: number } | { ok: false; reason: 'denied' | 'unsupported' | 'timeout' }> {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve({ ok: false, reason: 'unsupported' });
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ ok: true, lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => resolve({ ok: false, reason: err.code === 1 ? 'denied' : 'timeout' }),
        { enableHighAccuracy: false, timeout: 7000, maximumAge: 60000 },
      );
    });
  },
};

// 6. GeocodingProvider & ReverseGeocodingProvider (Offline Vietnam lookup adapter)
export const VIETNAM_HUBS: { name: string; lat: number; lng: number; zoom: number }[] = [
  { name: 'TP. Hồ Chí Minh', lat: 10.7769, lng: 106.7009, zoom: 12 },
  { name: 'Hà Nội', lat: 21.0285, lng: 105.8542, zoom: 12 },
  { name: 'Đà Nẵng', lat: 16.0544, lng: 108.2022, zoom: 12 },
  { name: 'Cần Thơ', lat: 10.0452, lng: 105.7469, zoom: 12 },
  { name: 'Hải Phòng', lat: 20.8449, lng: 106.6881, zoom: 12 },
  { name: 'Nha Trang', lat: 12.2388, lng: 109.1967, zoom: 12 },
  { name: 'Huế', lat: 16.4637, lng: 107.5909, zoom: 12 },
  { name: 'Bình Dương', lat: 10.9804, lng: 106.6519, zoom: 12 },
  { name: 'Biên Hòa', lat: 10.9574, lng: 106.8426, zoom: 12 },
  { name: 'Vũng Tàu', lat: 10.346, lng: 107.0843, zoom: 12 },
];

export const GeocodingProvider = {
  searchRegion(query: string): { name: string; lat: number; lng: number; zoom: number } | null {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return VIETNAM_HUBS.find((h) => h.name.toLowerCase().includes(q) || (q.includes('hcm') && h.name.includes('Hồ Chí Minh'))) || null;
  },
};

export const ReverseGeocodingProvider = {
  nearestRegion(lat: number, lng: number): string {
    let best = VIETNAM_HUBS[0];
    let min = Infinity;
    for (const h of VIETNAM_HUBS) {
      const d = GeoDistanceService.kmBetween(lat, lng, h.lat, h.lng);
      if (d < min) {
        min = d;
        best = h;
      }
    }
    return best.name;
  },
};

// 7. RoutingProvider (honestly returns straight-line estimate + external links when routing API unconfigured)
export const RoutingProvider = {
  liveRoutingConfigured: false,
  estimate(originLat: number, originLng: number, destLat: number, destLng: number, mode: TravelMode) {
    const straightKm = GeoDistanceService.kmBetween(originLat, originLng, destLat, destLng);
    return {
      mode,
      straightLineKm: straightKm,
      roadDistanceKm: null as number | null,
      travelMinutes: null as number | null,
      isEstimatedOnly: true,
      externalOsmUrl: `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${originLat},${originLng};${destLat},${destLng}`,
      externalGoogleUrl: `https://www.google.com/maps/dir/?api=1&destination=${destLat},${destLng}&travelmode=${mode === 'bicycle' ? 'bicycling' : mode === 'walking' ? 'walking' : mode === 'transit' ? 'transit' : 'driving'}`,
    };
  },
};

// 8. GeoSearchService — Structured natural-language intent parser (NO AI key required)
export const GeoSearchService = {
  parse(raw: string): SmartSearchParsed {
    const q = raw.toLowerCase();
    const categories: GeoLayerCategory[] = [];
    const specialties: string[] = [];
    const languages: Locale[] = [];

    if (/trẻ em|pediatric|nhi/.test(q)) {
      categories.push('pediatric');
      specialties.push('pediatric');
    }
    if (/chỉnh nha|niềng|orthodont|braces|aligner/.test(q)) {
      categories.push('orthodontics');
      specialties.push('orthodontics');
    }
    if (/implant|cấy ghép|trồng răng/.test(q)) {
      categories.push('implant');
      specialties.push('implant');
    }
    if (/thẩm mỹ|veneer|tẩy trắng|cosmetic/.test(q)) {
      categories.push('cosmetic');
      specialties.push('cosmetic');
    }
    if (/labo|lab\b|xưởng/.test(q)) categories.push('lab');
    if (/cấp cứu|emergency|24\/7|24h/.test(q)) categories.push('emergency');
    if (/vật tư|supplier|nhà cung cấp/.test(q)) categories.push('supplier');
    if (/đào tạo|academy|học viện/.test(q)) categories.push('academy');
    if (/du lịch|tourism/.test(q)) categories.push('dental_tourism');

    const radiusMatch = q.match(/(\d+)\s*km/);
    const radiusKm = radiusMatch ? Number(radiusMatch[1]) : undefined;

    let city: string | undefined;
    if (/hồ chí minh|tp\.?\s*hcm|sài gòn|hcmc|saigon/.test(q)) city = 'TP. Hồ Chí Minh';
    else if (/hà nội|hanoi/.test(q)) city = 'Hà Nội';
    else if (/đà nẵng|da nang/.test(q)) city = 'Đà Nẵng';
    else if (/cần thơ|can tho/.test(q)) city = 'Cần Thơ';
    else if (/hải phòng|hai phong/.test(q)) city = 'Hải Phòng';
    else if (/nha trang/.test(q)) city = 'Nha Trang';
    else if (/huế|hue/.test(q)) city = 'Huế';

    if (/tiếng anh|english/.test(q)) languages.push('en');
    if (/tiếng nhật|japanese/.test(q)) languages.push('ja');
    if (/tiếng hàn|korean/.test(q)) languages.push('ko');
    if (/tiếng trung|chinese/.test(q)) languages.push('zh-CN');

    return {
      raw,
      categories,
      specialties,
      city,
      radiusKm,
      openToday: /mở cửa|hôm nay|open today|open now/.test(q) ? true : undefined,
      hasParking: /đậu xe|đỗ xe|parking/.test(q) ? true : undefined,
      acceptsInsurance: /bảo hiểm|insurance/.test(q) ? true : undefined,
      hasPediatric: /trẻ em|pediatric/.test(q) ? true : undefined,
      requireAvailableSlot: /lịch trống|còn lịch|available/.test(q) ? true : undefined,
      budgetOnly: /ngân sách|giá rẻ|tiết kiệm|budget/.test(q) ? true : undefined,
      languages,
      useCurrentLocation: /gần tôi|near me/.test(q) ? true : undefined,
      remainingText: raw.trim(),
    };
  },
};

// 9. SavedAreaService & View Persistence (no user GPS ever encoded into URL)
const SAVED_AREAS_KEY = 'denhub_geo_saved_areas_v1';
const DEST_POINTS_KEY = 'denhub_geo_destinations_v1';
const MAP_VIEW_KEY = 'denhub_geo_view_v1';
const DIAG_LOGS_KEY = 'denhub_geo_diag_v1';

export const SavedAreaService = {
  loadAreas(): GeoSavedArea[] {
    try {
      return JSON.parse(localStorage.getItem(SAVED_AREAS_KEY) || '[]');
    } catch {
      return [];
    }
  },
  saveAreas(areas: GeoSavedArea[]) {
    try {
      localStorage.setItem(SAVED_AREAS_KEY, JSON.stringify(areas.slice(0, 12)));
    } catch {
      // safe ignore
    }
  },
  loadDestinations(): GeoDestinationPoint[] {
    try {
      return JSON.parse(localStorage.getItem(DEST_POINTS_KEY) || '[]');
    } catch {
      return [];
    }
  },
  saveDestinations(dests: GeoDestinationPoint[]) {
    try {
      localStorage.setItem(DEST_POINTS_KEY, JSON.stringify(dests.slice(0, 3)));
    } catch {
      // safe ignore
    }
  },
  loadView(): MapPersistedView | null {
    try {
      const raw = sessionStorage.getItem(MAP_VIEW_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  saveView(view: MapPersistedView) {
    try {
      sessionStorage.setItem(MAP_VIEW_KEY, JSON.stringify(view));
    } catch {
      // safe ignore
    }
  },
};

// 10. MapDiagnosticsService — Health monitoring & invalid/duplicate coordinate detector
export const MapDiagnosticsService = {
  loadLogs(): GeoDiagnosticLog[] {
    try {
      return JSON.parse(localStorage.getItem(DIAG_LOGS_KEY) || '[]');
    } catch {
      return [];
    }
  },
  appendLog(engine: MapEngineId, state: MapProviderState, detail: string) {
    const entry: GeoDiagnosticLog = {
      id: `dg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      timestamp: new Date().toISOString().slice(11, 19),
      engine,
      state,
      detail,
    };
    const next = [entry, ...this.loadLogs()].slice(0, 30);
    try {
      localStorage.setItem(DIAG_LOGS_KEY, JSON.stringify(next));
    } catch {
      // safe ignore
    }
    return next;
  },
  auditCoordinates(entities: GeoEntity[]) {
    const invalid: GeoEntity[] = [];
    const seen = new Map<string, GeoEntity[]>();
    for (const e of entities) {
      if (!MapProviderService.isValidCoord(e.lat, e.lng)) {
        invalid.push(e);
        continue;
      }
      const key = `${e.lat.toFixed(4)},${e.lng.toFixed(4)}`;
      const arr = seen.get(key) || [];
      arr.push(e);
      seen.set(key, arr);
    }
    const duplicates = Array.from(seen.values()).filter((arr) => arr.length > 1);
    return { invalid, duplicates };
  },
};
