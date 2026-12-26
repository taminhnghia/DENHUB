import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Search,
  LocateFixed,
  Maximize2,
  Minimize2,
  Layers,
  Bookmark,
  RefreshCw,
  MapPin,
  List,
  Map as MapIcon,
  SlidersHorizontal,
  Scale,
} from 'lucide-react';
import { formatVnd, specialtyLabel } from '../../i18n/translations';
import { GEO_UI, LAYER_COLORS, LAYER_LABELS, STATE_LABELS, TRAVEL_MODE_LABELS } from '../../i18n/geoTranslations';
import { buildGeoDataset } from '../../data/geoSeedData';
import {
  GeoBoundsService,
  GeoDistanceService,
  GeoLocationService,
  GeoSearchService,
  GeocodingProvider,
  MapDiagnosticsService,
  MapProviderService,
  SavedAreaService,
  VIETNAM_HUBS,
} from '../../services/geo/geoEngine';
import { DentalAvailabilityService } from '../../services/geo/availabilityService';
import { useDenhub } from '../../services/store';
import type {
  GeoBounds,
  GeoDestinationPoint,
  GeoLayerCategory,
  GeoSavedArea,
  MapEngineId,
  MapProviderState,
  MapStyleId,
  TravelMode,
} from '../../types/geo';
import { Clinic360Drawer } from '../../components/map/Clinic360Drawer';
import { Button, Modal, SectionHeading } from '../../components/ui/Primitives';

const LazyMapLibre = lazy(() => import('../../components/map/MapLibreCanvas'));
const LazyLeaflet = lazy(() => import('../../components/map/LeafletFallbackCanvas'));

const ALL_LAYERS: GeoLayerCategory[] = [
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
];

const RADIUS_OPTIONS = [1, 3, 5, 10, 20, 50];

const SMART_CHIPS = [
  'Nha khoa gần tôi',
  'Nha khoa mở cửa hôm nay',
  'Nha khoa trẻ em trong bán kính 5 km',
  'Bác sĩ chỉnh nha tại Thành phố Hồ Chí Minh',
  'Phòng khám Implant có lịch trống',
  'Nha khoa có chỗ đậu xe',
  'Nha khoa hỗ trợ bảo hiểm',
  'Nha khoa có hỗ trợ tiếng Anh',
];

export const SmartMapPage: React.FC = () => {
  const { locale, appointments, compareIds, clearCompare, pushToast, navigate } = useDenhub();
  const ui = GEO_UI[locale];
  const geoData = useMemo(() => buildGeoDataset(), []);

  const initialView = useMemo(() => SavedAreaService.loadView(), []);
  const urlParams = new URLSearchParams(window.location.search);
  const urlKind = urlParams.get('kind') as GeoLayerCategory | null;

  const [engine, setEngine] = useState<MapEngineId>('maplibre');
  const [providerState, setProviderState] = useState<MapProviderState>('INITIALIZING');
  const [fallbackCount, setFallbackCount] = useState(0);
  const [retryKey, setRetryKey] = useState(0);
  const [styleId, setStyleId] = useState<MapStyleId>(initialView?.styleId || 'liberty');
  const [show3d, setShow3d] = useState(false);
  const [showPrices, setShowPrices] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [mobileView, setMobileView] = useState<'map' | 'list'>('map');
  const [layersOpen, setLayersOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);

  const [center, setCenter] = useState<{ lat: number; lng: number }>({
    lat: initialView?.lat ?? 10.7769,
    lng: initialView?.lng ?? 106.7009,
  });
  const [zoom, setZoom] = useState<number>(initialView?.zoom ?? 12);
  const [currentBounds, setCurrentBounds] = useState<GeoBounds | null>(null);
  const [searchInBoundsOnly, setSearchInBoundsOnly] = useState(false);
  const [privateOrigin, setPrivateOrigin] = useState<{ lat: number; lng: number }>({ lat: 10.7769, lng: 106.7009 });

  // Filters & smart search
  const [query, setQuery] = useState('');
  const [activeLayers, setActiveLayers] = useState<GeoLayerCategory[]>(urlKind && ALL_LAYERS.includes(urlKind) ? [urlKind] : ALL_LAYERS);
  const [cityFilter, setCityFilter] = useState('');
  const [radiusKm, setRadiusKm] = useState<number | null>(initialView?.radiusKm ?? null);
  const [priceBand, setPriceBand] = useState('');
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [onlyOpenToday, setOnlyOpenToday] = useState(false);
  const [only24h, setOnly24h] = useState(false);
  const [onlyAvailableSlot, setOnlyAvailableSlot] = useState(false);
  const [onlyParking, setOnlyParking] = useState(false);
  const [onlyInsurance, setOnlyInsurance] = useState(false);
  const [onlyPediatric, setOnlyPediatric] = useState(false);
  const [onlyPromo, setOnlyPromo] = useState(false);
  const [langFilter, setLangFilter] = useState('');
  const [travelMode, setTravelMode] = useState<TravelMode>('motorcycle');
  const [selectedId, setSelectedId] = useState(initialView?.selectedId || geoData.entities[0]?.id || '');

  // Saved areas & max 3 destinations
  const [savedAreas, setSavedAreas] = useState<GeoSavedArea[]>(() => SavedAreaService.loadAreas());
  const [destinations, setDestinations] = useState<GeoDestinationPoint[]>(() => SavedAreaService.loadDestinations());

  // Persist view without exposing GPS in URL
  useEffect(() => {
    SavedAreaService.saveView({
      lat: center.lat,
      lng: center.lng,
      zoom,
      styleId,
      selectedId,
      radiusKm,
    });
  }, [center.lat, center.lng, radiusKm, selectedId, styleId, zoom]);

  // Listen to online/offline recovery
  useEffect(() => {
    const onOnline = () => {
      setProviderState('RETRYING');
      setRetryKey((k) => k + 1);
    };
    const onOffline = () => setProviderState('OFFLINE');
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const handleStateChange = useCallback(
    (nextState: MapProviderState, detail: string) => {
      setProviderState(nextState);
      MapDiagnosticsService.appendLog(engine, nextState, detail);
      // Automatic bounded fallback MapLibre -> Leaflet (no infinite loops!)
      if (
        engine === 'maplibre' &&
        (nextState === 'WEBGL_UNAVAILABLE' || nextState === 'PROVIDER_ERROR') &&
        fallbackCount < MapProviderService.maxRetries
      ) {
        setFallbackCount((c) => c + 1);
        setEngine('leaflet');
        setProviderState('DEGRADED');
        MapDiagnosticsService.appendLog('leaflet', 'DEGRADED', `Tự động chuyển dự phòng từ MapLibre: ${detail}`);
      }
    },
    [engine, fallbackCount],
  );

  const handleMoveEnd = useCallback((c: { lat: number; lng: number }, z: number, bounds: GeoBounds) => {
    setCenter(c);
    setZoom(z);
    setCurrentBounds(bounds);
  }, []);

  const handleRequestLocation = async () => {
    const res = await GeoLocationService.requestPrivatePosition();
    if (res.ok) {
      setPrivateOrigin({ lat: res.lat, lng: res.lng });
      setCenter({ lat: res.lat, lng: res.lng });
      setZoom(13);
      pushToast('Đã lấy vị trí thiết bị cục bộ (không ghi vào URL công khai).', 'ok');
    } else if (res.reason === 'denied') {
      pushToast('Bạn đã từ chối quyền vị trí. Vui lòng chọn tỉnh/thành thủ công.', 'warn');
    } else {
      pushToast('Không xác định được vị trí. Đang giữ khu vực hiện tại.', 'info');
    }
  };

  const applySmartSearch = (rawText: string) => {
    setQuery(rawText);
    const parsed = GeoSearchService.parse(rawText);
    if (parsed.categories.length > 0) setActiveLayers(parsed.categories);
    if (parsed.city) {
      setCityFilter(parsed.city);
      const hub = GeocodingProvider.searchRegion(parsed.city);
      if (hub) {
        setCenter({ lat: hub.lat, lng: hub.lng });
        setZoom(hub.zoom);
        setPrivateOrigin({ lat: hub.lat, lng: hub.lng });
      }
    }
    if (parsed.radiusKm) setRadiusKm(RADIUS_OPTIONS.find((r) => r >= parsed.radiusKm!) || 50);
    if (parsed.openToday) setOnlyOpenToday(true);
    if (parsed.hasParking) setOnlyParking(true);
    if (parsed.acceptsInsurance) setOnlyInsurance(true);
    if (parsed.hasPediatric) setOnlyPediatric(true);
    if (parsed.requireAvailableSlot) setOnlyAvailableSlot(true);
    if (parsed.budgetOnly) setPriceBand('$');
    if (parsed.languages.length > 0) setLangFilter(parsed.languages[0]);
    if (parsed.useCurrentLocation) void handleRequestLocation();
  };

  const resetFilters = () => {
    setQuery('');
    setActiveLayers(ALL_LAYERS);
    setCityFilter('');
    setRadiusKm(null);
    setPriceBand('');
    setOnlyVerified(false);
    setOnlyOpenToday(false);
    setOnly24h(false);
    setOnlyAvailableSlot(false);
    setOnlyParking(false);
    setOnlyInsurance(false);
    setOnlyPediatric(false);
    setOnlyPromo(false);
    setLangFilter('');
    setSearchInBoundsOnly(false);
  };

  const toggleLayer = (cat: GeoLayerCategory) => {
    setActiveLayers((prev) => (prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]));
  };

  const filteredWithDistance = useMemo(() => {
    const q = query.trim().toLowerCase();
    return geoData.entities
      .map((entity) => ({
        entity,
        distanceKm: GeoDistanceService.kmBetween(privateOrigin.lat, privateOrigin.lng, entity.lat, entity.lng),
        openSlotCount: DentalAvailabilityService.getAvailableCount(appointments, entity.branchId, '2026-12-26'),
      }))
      .filter(({ entity, distanceKm, openSlotCount }) => {
        const matchesLayer =
          activeLayers.includes(entity.category) ||
          entity.secondaryCategories.some((sc) => activeLayers.includes(sc));
        if (!matchesLayer) return false;
        if (cityFilter && entity.city !== cityFilter) return false;
        if (priceBand && entity.priceBand !== priceBand) return false;
        if (onlyVerified && !entity.verified) return false;
        if (onlyOpenToday && !entity.openToday) return false;
        if (only24h && !entity.open24h) return false;
        if (onlyParking && !entity.hasParking) return false;
        if (onlyInsurance && entity.insuranceAccepted.length === 0) return false;
        if (onlyPediatric && !entity.hasPediatricServices) return false;
        if (onlyPromo && !entity.hasPromotion) return false;
        if (onlyAvailableSlot && openSlotCount === 0) return false;
        if (langFilter && !entity.supportedLanguages.includes(langFilter as typeof locale)) return false;
        if (radiusKm && distanceKm > radiusKm) return false;
        if (searchInBoundsOnly && currentBounds && !GeoBoundsService.contains(currentBounds, entity.lat, entity.lng)) return false;
        if (q && q.length < 18) {
          const hay = `${entity.name} ${entity.district} ${entity.city} ${entity.address}`.toLowerCase();
          if (!hay.includes(q) && !GeoSearchService.parse(query).categories.length && !GeoSearchService.parse(query).city) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [
    activeLayers,
    appointments,
    cityFilter,
    currentBounds,
    geoData.entities,
    langFilter,
    only24h,
    onlyAvailableSlot,
    onlyInsurance,
    onlyOpenToday,
    onlyParking,
    onlyPediatric,
    onlyPromo,
    onlyVerified,
    priceBand,
    privateOrigin.lat,
    privateOrigin.lng,
    query,
    radiusKm,
    searchInBoundsOnly,
  ]);

  const filteredEntities = useMemo(() => filteredWithDistance.map((x) => x.entity), [filteredWithDistance]);
  const selectedItem = filteredWithDistance.find((x) => x.entity.id === selectedId) || filteredWithDistance[0] || null;
  const selectedDentists = useMemo(
    () => (selectedItem ? geoData.dentists.filter((d) => d.geoEntityId === selectedItem.entity.id) : []),
    [geoData.dentists, selectedItem],
  );
  const comparedEntities = useMemo(
    () => geoData.entities.filter((e) => compareIds.includes(e.id)),
    [compareIds, geoData.entities],
  );

  const handleSaveArea = () => {
    const area: GeoSavedArea = {
      id: `sa-${Date.now()}`,
      label: `${cityFilter || 'Vùng tùy chỉnh'} (${radiusKm ? `${radiusKm} km` : `z${Math.round(zoom)}`})`,
      centerLat: center.lat,
      centerLng: center.lng,
      zoom,
      radiusKm,
      categories: activeLayers,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const next = [area, ...savedAreas].slice(0, 8);
    setSavedAreas(next);
    SavedAreaService.saveAreas(next);
    pushToast(`Đã lưu vùng tìm kiếm: ${area.label}`, 'ok');
  };

  const handlePinDestination = () => {
    if (destinations.length >= 3) {
      pushToast(ui.maxDestinations, 'warn');
      return;
    }
    const next: GeoDestinationPoint[] = [
      ...destinations,
      { id: `dst-${Date.now()}`, label: `Điểm ${destinations.length + 1} (${cityFilter || 'Bản đồ'})`, lat: center.lat, lng: center.lng, travelMode },
    ];
    setDestinations(next);
    SavedAreaService.saveDestinations(next);
    pushToast('Đã ghim điểm đến tham chiếu.', 'ok');
  };

  const handleRetryMap = () => {
    setFallbackCount(0);
    setEngine('maplibre');
    setProviderState('RETRYING');
    setRetryKey((k) => k + 1);
  };

  const renderMapCanvas = () => {
    if (providerState === 'OFFLINE') {
      return (
        <div className="w-full h-full min-h-[420px] flex flex-col items-center justify-center bg-[#EFF7F6] p-6 text-center">
          <p className="text-sm font-semibold text-[#0F2233]">{STATE_LABELS.OFFLINE[locale]}</p>
          <p className="text-xs text-[#5D6F80] mt-1 max-w-sm">
            Danh sách {filteredWithDistance.length} cơ sở nha khoa vẫn hoạt động bình thường bên cạnh.
          </p>
          <Button size="sm" className="mt-4" onClick={handleRetryMap}>
            <RefreshCw className="w-3.5 h-3.5" /> {ui.retry}
          </Button>
        </div>
      );
    }

    return (
      <Suspense
        fallback={
          <div className="w-full h-full min-h-[420px] flex items-center justify-center bg-[#EFF7F6] text-xs text-[#3E5163]">
            {STATE_LABELS.INITIALIZING[locale]}...
          </div>
        }
      >
        {engine === 'maplibre' ? (
          <LazyMapLibre
            key={`ml-${retryKey}`}
            entities={filteredEntities}
            selectedId={selectedItem?.entity.id || ''}
            onSelectEntity={setSelectedId}
            center={center}
            zoom={zoom}
            styleId={styleId}
            show3d={show3d}
            showPrices={showPrices}
            destinations={destinations}
            onMoveEnd={handleMoveEnd}
            onStateChange={handleStateChange}
          />
        ) : (
          <LazyLeaflet
            key={`lf-${retryKey}`}
            entities={filteredEntities}
            selectedId={selectedItem?.entity.id || ''}
            onSelectEntity={setSelectedId}
            center={center}
            zoom={Math.round(zoom)}
            showPrices={showPrices}
            radiusKm={radiusKm}
            destinations={destinations}
            onMoveEnd={handleMoveEnd}
            onStateChange={handleStateChange}
          />
        )}
      </Suspense>
    );
  };

  return (
    <div className={`${fullscreen ? 'fixed inset-0 z-50 bg-[#F7FAFA] p-3 overflow-y-auto' : 'max-w-[1440px] mx-auto px-4 sm:px-6 py-6'}`}>
      {!fullscreen && (
        <SectionHeading
          title={ui.title}
          subtitle={ui.subtitle}
          action={
            <div className="flex flex-wrap gap-2">
              {compareIds.length > 0 && (
                <Button size="sm" variant="secondary" onClick={() => setCompareOpen(true)}>
                  <Scale className="w-3.5 h-3.5" /> So sánh ({compareIds.length})
                </Button>
              )}
              <Button size="sm" variant="secondary" onClick={() => navigate('/workspace/geo')}>
                GEO Admin
              </Button>
            </div>
          }
        />
      )}

      {/* Smart Search Bar + Quick Intent Chips */}
      <div className="bg-white border border-[#D6E2E4] rounded-md p-3 mb-3 space-y-2.5">
        <div className="flex flex-wrap gap-2">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-[#5D6F80] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && applySmartSearch(query)}
              placeholder={ui.searchPlaceholder}
              className="w-full h-9 pl-9 pr-3 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md focus:outline-none focus:border-[#0B4F54]"
            />
          </div>
          <Button size="sm" onClick={() => applySmartSearch(query)}>Tìm</Button>
          <Button size="sm" variant="secondary" onClick={handleRequestLocation}>
            <LocateFixed className="w-3.5 h-3.5" /> {ui.myLocation}
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setFiltersOpen(true)}>
            <SlidersHorizontal className="w-3.5 h-3.5" /> Bộ lọc nâng cao
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setLayersOpen((v) => !v)}>
            <Layers className="w-3.5 h-3.5" /> {ui.layers} ({activeLayers.length})
          </Button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SMART_CHIPS.map((chip) => (
            <button
              key={chip}
              onClick={() => applySmartSearch(chip)}
              className="px-2.5 py-1 text-[11px] bg-[#EFF7F6] text-[#0B4F54] border border-[#D6E2E4] rounded hover:border-[#0B4F54] cursor-pointer whitespace-nowrap"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      {/* Provider Controls & Status Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={cityFilter}
            onChange={(e) => {
              const val = e.target.value;
              setCityFilter(val);
              const hub = VIETNAM_HUBS.find((h) => h.name === val);
              if (hub) {
                setCenter({ lat: hub.lat, lng: hub.lng });
                setPrivateOrigin({ lat: hub.lat, lng: hub.lng });
                setZoom(hub.zoom);
              }
            }}
            className="h-8 px-2 bg-white border border-[#D6E2E4] rounded"
          >
            <option value="">Toàn quốc</option>
            {VIETNAM_HUBS.map((h) => <option key={h.name} value={h.name}>{h.name}</option>)}
          </select>

          <select
            value={radiusKm ?? ''}
            onChange={(e) => setRadiusKm(e.target.value ? Number(e.target.value) : null)}
            className="h-8 px-2 bg-white border border-[#D6E2E4] rounded"
          >
            <option value="">Mọi bán kính</option>
            {RADIUS_OPTIONS.map((r) => <option key={r} value={r}>≤ {r} km</option>)}
          </select>

          <button
            onClick={() => setSearchInBoundsOnly((v) => !v)}
            className={`h-8 px-2.5 rounded border cursor-pointer ${searchInBoundsOnly ? 'bg-[#0B4F54] text-white border-[#0B4F54]' : 'bg-white border-[#D6E2E4]'}`}
          >
            {ui.searchBounds}
          </button>

          <button onClick={handleSaveArea} className="h-8 px-2.5 bg-white border border-[#D6E2E4] rounded hover:border-[#0B4F54] inline-flex items-center gap-1 cursor-pointer">
            <Bookmark className="w-3.5 h-3.5" /> {ui.saveArea}
          </button>

          <button onClick={resetFilters} className="h-8 px-2 text-[#5D6F80] hover:text-[#0F2233] cursor-pointer">
            Đặt lại lọc
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex p-0.5 bg-[#EFF7F6] border border-[#D6E2E4] rounded">
            {(['liberty', 'positron', 'bright'] as MapStyleId[]).map((st) => (
              <button
                key={st}
                onClick={() => setStyleId(st)}
                className={`px-2 py-1 text-[11px] font-medium rounded capitalize cursor-pointer ${styleId === st ? 'bg-white text-[#0B4F54]' : 'text-[#5D6F80]'}`}
              >
                {st}
              </button>
            ))}
          </div>

          <button
            onClick={() => setEngine((e) => (e === 'maplibre' ? 'leaflet' : 'maplibre'))}
            className="h-8 px-2 bg-white border border-[#D6E2E4] rounded text-[11px] font-mono cursor-pointer"
          >
            {engine === 'maplibre' ? 'MapLibre' : 'Leaflet'}
          </button>

          <button
            onClick={() => setShowPrices((v) => !v)}
            className={`h-8 px-2 rounded border text-[11px] cursor-pointer ${showPrices ? 'bg-[#0B4F54] text-white border-[#0B4F54]' : 'bg-white border-[#D6E2E4]'}`}
          >
            {ui.priceMarkers}
          </button>

          {engine === 'maplibre' && (
            <button
              onClick={() => setShow3d((v) => !v)}
              className={`h-8 px-2 rounded border text-[11px] cursor-pointer ${show3d ? 'bg-[#0B4F54] text-white border-[#0B4F54]' : 'bg-white border-[#D6E2E4]'}`}
            >
              {ui.buildings3d}
            </button>
          )}

          <button
            onClick={() => setFullscreen((f) => !f)}
            className="h-8 px-2 bg-white border border-[#D6E2E4] rounded inline-flex items-center gap-1 cursor-pointer"
            aria-label={fullscreen ? ui.exitFullscreen : ui.fullscreen}
          >
            {fullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Expandable 14 Layer Toggles */}
      {layersOpen && (
        <div className="bg-white border border-[#D6E2E4] rounded-md p-3 mb-3 flex flex-wrap gap-2 text-xs">
          {ALL_LAYERS.map((cat) => {
            const on = activeLayers.includes(cat);
            return (
              <button
                key={cat}
                onClick={() => toggleLayer(cat)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border cursor-pointer ${
                  on ? 'bg-[#EFF7F6] border-[#0B4F54] text-[#0F2233] font-medium' : 'bg-white border-[#D6E2E4] text-[#5D6F80]'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: LAYER_COLORS[cat], opacity: on ? 1 : 0.3 }} />
                {LAYER_LABELS[cat][locale]}
              </button>
            );
          })}
        </div>
      )}

      {/* Honest Provider Status Line */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5D6F80] mb-3 px-1">
        <span>
          Trạng thái engine: <strong className="text-[#0F2233]">{STATE_LABELS[providerState][locale]}</strong> ({engine.toUpperCase()}) · {filteredWithDistance.length} kết quả · {ui.estimatedDistanceNote}
        </span>
        {(providerState === 'PROVIDER_ERROR' || providerState === 'DEGRADED' || providerState === 'WEBGL_UNAVAILABLE') && (
          <button onClick={handleRetryMap} className="text-[#0B4F54] font-medium hover:underline cursor-pointer inline-flex items-center gap-1">
            <RefreshCw className="w-3 h-3" /> {ui.retry}
          </button>
        )}
      </div>

      {/* Mobile Map/List Toggle */}
      <div className="lg:hidden flex gap-2 mb-3">
        <button onClick={() => setMobileView('map')} className={`flex-1 py-2 text-xs font-medium rounded-md border inline-flex items-center justify-center gap-1.5 cursor-pointer ${mobileView === 'map' ? 'bg-[#0B4F54] text-white border-[#0B4F54]' : 'bg-white border-[#D6E2E4]'}`}>
          <MapIcon className="w-3.5 h-3.5" /> {ui.mapToggle}
        </button>
        <button onClick={() => setMobileView('list')} className={`flex-1 py-2 text-xs font-medium rounded-md border inline-flex items-center justify-center gap-1.5 cursor-pointer ${mobileView === 'list' ? 'bg-[#0B4F54] text-white border-[#0B4F54]' : 'bg-white border-[#D6E2E4]'}`}>
          <List className="w-3.5 h-3.5" /> {ui.listToggle} ({filteredWithDistance.length})
        </button>
      </div>

      {/* Split-Screen Desktop Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Map Column */}
        <div className={`${mobileView === 'list' ? 'hidden lg:block' : 'block'} lg:col-span-8 bg-white border border-[#D6E2E4] rounded-md overflow-hidden min-h-[520px] ${fullscreen ? 'h-[calc(100vh-200px)]' : 'h-[580px]'}`}>
          {renderMapCanvas()}
        </div>

        {/* Clinic 360 Preview + Synchronized Results List */}
        <div className={`${mobileView === 'map' ? 'hidden lg:flex' : 'flex'} lg:col-span-4 flex-col gap-3 max-h-[580px]`}>
          {selectedItem && (
            <div className="shrink-0">
              <Clinic360Drawer
                entity={selectedItem.entity}
                dentists={selectedDentists}
                distanceKm={selectedItem.distanceKm}
                origin={privateOrigin}
                travelMode={travelMode}
                onClose={() => setSelectedId('')}
              />
            </div>
          )}

          <div className="bg-white border border-[#D6E2E4] rounded-md divide-y divide-[#EFF7F6] overflow-y-auto flex-1 min-h-[160px]">
            {filteredWithDistance.slice(0, 60).map(({ entity, distanceKm, openSlotCount }) => {
              const active = selectedItem?.entity.id === entity.id;
              return (
                <button
                  key={entity.id}
                  onClick={() => {
                    setSelectedId(entity.id);
                    setCenter({ lat: entity.lat, lng: entity.lng });
                    if (zoom < 13) setZoom(13);
                    setMobileView('map');
                  }}
                  className={`w-full text-left p-3 hover:bg-[#F7FAFA] cursor-pointer ${active ? 'bg-[#EFF7F6]' : ''}`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-medium" style={{ color: LAYER_COLORS[entity.category] }}>
                      {LAYER_LABELS[entity.category][locale]}
                      {entity.sponsored ? ` · ${ui.sponsoredLabel}` : ''}
                    </span>
                    <span className="font-mono text-[#5D6F80] tabular-nums">{GeoDistanceService.formatKm(distanceKm)}</span>
                  </div>
                  <p className="text-sm font-medium text-[#0F2233] mt-0.5 leading-snug">{entity.name}</p>
                  <p className="text-[11px] text-[#5D6F80] mt-0.5">
                    {entity.district}, {entity.city} · {formatVnd(entity.indicativePriceMinVnd, locale)}+
                    {entity.category !== 'lab' && entity.category !== 'supplier' && ` · ${openSlotCount} khung giờ trống`}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Saved Areas & Reference Destinations Strip */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="bg-white border border-[#D6E2E4] rounded-md p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="font-semibold text-[#0F2233]">{ui.destinations}</span>
            <Button size="sm" variant="secondary" onClick={handlePinDestination}>
              <MapPin className="w-3.5 h-3.5" /> {ui.addDestination}
            </Button>
          </div>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {(['walking', 'bicycle', 'motorcycle', 'car', 'transit'] as TravelMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setTravelMode(m)}
                className={`px-2 py-1 rounded border cursor-pointer ${travelMode === m ? 'bg-[#0B4F54] text-white border-[#0B4F54]' : 'bg-[#F7FAFA] border-[#D6E2E4]'}`}
              >
                {TRAVEL_MODE_LABELS[m][locale]}
              </button>
            ))}
          </div>
          {destinations.length === 0 ? (
            <p className="text-[#5D6F80]">Chưa ghim điểm tham chiếu. {ui.noRoutingWarning}</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {destinations.map((d) => (
                <button
                  key={d.id}
                  onClick={() => setCenter({ lat: d.lat, lng: d.lng })}
                  className="px-2 py-1 bg-[#EFF7F6] border border-[#D6E2E4] rounded cursor-pointer"
                >
                  {d.label}
                </button>
              ))}
              <button
                onClick={() => {
                  setDestinations([]);
                  SavedAreaService.saveDestinations([]);
                }}
                className="text-[#B42318] cursor-pointer"
              >
                Xóa tất cả
              </button>
            </div>
          )}
        </div>

        <div className="bg-white border border-[#D6E2E4] rounded-md p-4">
          <p className="font-semibold text-[#0F2233] mb-2">{ui.savedAreas} ({savedAreas.length})</p>
          {savedAreas.length === 0 ? (
            <p className="text-[#5D6F80]">Bấm &quot;{ui.saveArea}&quot; để lưu nhanh vùng tìm kiếm hiện tại.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {savedAreas.map((sa) => (
                <button
                  key={sa.id}
                  onClick={() => {
                    setCenter({ lat: sa.centerLat, lng: sa.centerLng });
                    setZoom(sa.zoom);
                    setRadiusKm(sa.radiusKm);
                    setActiveLayers(sa.categories);
                  }}
                  className="px-2.5 py-1 bg-[#F7FAFA] border border-[#D6E2E4] rounded hover:border-[#0B4F54] cursor-pointer"
                >
                  {sa.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Advanced Filters Modal */}
      <Modal open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Bộ lọc tìm kiếm nha khoa nâng cao" maxWidth="max-w-lg">
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <label>
              Phân khúc giá tham khảo
              <select value={priceBand} onChange={(e) => setPriceBand(e.target.value)} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded">
                <option value="">Tất cả</option>
                <option value="$">Tiết kiệm ($)</option>
                <option value="$$">Phổ thông ($$)</option>
                <option value="$$$">Cao cấp ($$$)</option>
              </select>
            </label>
            <label>
              Ngôn ngữ hỗ trợ
              <select value={langFilter} onChange={(e) => setLangFilter(e.target.value)} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded">
                <option value="">Mọi ngôn ngữ</option>
                <option value="vi">Tiếng Việt</option>
                <option value="en">English</option>
                <option value="ja">日本語</option>
                <option value="ko">한국어</option>
                <option value="zh-CN">简体中文</option>
              </select>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={onlyVerified} onChange={(e) => setOnlyVerified(e.target.checked)} /> Đã xác minh mẫu</label>
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={onlyOpenToday} onChange={(e) => setOnlyOpenToday(e.target.checked)} /> Mở cửa hôm nay</label>
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={only24h} onChange={(e) => setOnly24h(e.target.checked)} /> Cấp cứu 24/7</label>
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={onlyAvailableSlot} onChange={(e) => setOnlyAvailableSlot(e.target.checked)} /> Còn lịch trống hôm nay</label>
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={onlyParking} onChange={(e) => setOnlyParking(e.target.checked)} /> Có chỗ đậu xe</label>
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={onlyInsurance} onChange={(e) => setOnlyInsurance(e.target.checked)} /> Chấp nhận bảo hiểm</label>
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={onlyPediatric} onChange={(e) => setOnlyPediatric(e.target.checked)} /> Dịch vụ trẻ em</label>
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={onlyPromo} onChange={(e) => setOnlyPromo(e.target.checked)} /> Có ưu đãi dự phòng</label>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[#EFF7F6]">
            <Button size="sm" variant="secondary" onClick={resetFilters}>Đặt lại</Button>
            <Button size="sm" onClick={() => setFiltersOpen(false)}>Áp dụng ({filteredWithDistance.length})</Button>
          </div>
        </div>
      </Modal>

      {/* Compare Modal */}
      <Modal open={compareOpen} onClose={() => setCompareOpen(false)} title="So sánh cơ sở từ bản đồ" maxWidth="max-w-3xl">
        {comparedEntities.length === 0 ? (
          <p className="text-xs text-[#5D6F80]">Chưa chọn cơ sở nào để so sánh.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[#D6E2E4] text-left">
                  <th className="py-2 pr-3">Tiêu chí</th>
                  {comparedEntities.map((c) => <th key={c.id} className="py-2 px-3 font-semibold">{c.name}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF7F6]">
                <tr><td className="py-2 pr-3 text-[#5D6F80]">Phân loại</td>{comparedEntities.map((c) => <td key={c.id} className="py-2 px-3">{LAYER_LABELS[c.category][locale]}</td>)}</tr>
                <tr><td className="py-2 pr-3 text-[#5D6F80]">Chuyên khoa</td>{comparedEntities.map((c) => <td key={c.id} className="py-2 px-3">{c.specialties.map((s) => specialtyLabel(s, locale)).join(', ')}</td>)}</tr>
                <tr><td className="py-2 pr-3 text-[#5D6F80]">Giá tham khảo</td>{comparedEntities.map((c) => <td key={c.id} className="py-2 px-3 font-mono">{formatVnd(c.indicativePriceMinVnd, locale)}+</td>)}</tr>
                <tr><td className="py-2 pr-3 text-[#5D6F80]">Bảo hiểm / Đậu xe</td>{comparedEntities.map((c) => <td key={c.id} className="py-2 px-3">{c.insuranceAccepted.length ? 'Có BH' : 'Không'} / {c.hasParking ? 'Có bãi xe' : 'Không'}</td>)}</tr>
              </tbody>
            </table>
            <div className="mt-4 flex justify-end">
              <Button size="sm" variant="secondary" onClick={() => { clearCompare(); setCompareOpen(false); }}>Xóa danh sách so sánh</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
