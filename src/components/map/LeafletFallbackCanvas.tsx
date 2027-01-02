import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { LAYER_COLORS } from '../../i18n/geoTranslations';
import { GeoClusteringService, MapProviderService } from '../../services/geo/geoEngine';
import type { GeoBounds, GeoDestinationPoint, GeoEntity, MapProviderState } from '../../types/geo';

interface LeafletFallbackCanvasProps {
  entities: GeoEntity[];
  selectedId: string;
  onSelectEntity: (id: string) => void;
  center: { lat: number; lng: number };
  zoom: number;
  showPrices: boolean;
  radiusKm: number | null;
  destinations?: GeoDestinationPoint[];
  onMoveEnd?: (center: { lat: number; lng: number }, zoom: number, bounds: GeoBounds) => void;
  onStateChange: (state: MapProviderState, detail: string) => void;
  pickerMode?: boolean;
  pickerCoord?: { lat: number; lng: number };
  onPickCoord?: (lat: number, lng: number) => void;
}

const LeafletFallbackCanvas: React.FC<LeafletFallbackCanvasProps> = ({
  entities,
  selectedId,
  onSelectEntity,
  center,
  zoom,
  showPrices,
  radiusKm,
  destinations = [],
  onMoveEnd,
  onStateChange,
  pickerMode = false,
  pickerCoord,
  onPickCoord,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const circleRef = useRef<L.Circle | null>(null);
  const pickerRef = useRef<L.Marker | null>(null);
  const [liveZoom, setLiveZoom] = useState(zoom);

  const onStateChangeRef = useRef(onStateChange);
  const onMoveEndRef = useRef(onMoveEnd);
  const onSelectEntityRef = useRef(onSelectEntity);
  const onPickCoordRef = useRef(onPickCoord);

  useEffect(() => {
    onStateChangeRef.current = onStateChange;
    onMoveEndRef.current = onMoveEnd;
    onSelectEntityRef.current = onSelectEntity;
    onPickCoordRef.current = onPickCoord;
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      onStateChangeRef.current('OFFLINE', 'Browser offline — Leaflet list fallback active.');
      return;
    }

    let disposed = false;
    const map = L.map(el, {
      center: [center.lat, center.lng],
      zoom,
      zoomControl: true,
    });

    const tileLayer = L.tileLayer(MapProviderService.osmTileUrl, {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
      maxZoom: 18,
    });

    let tileErrors = 0;
    let tileLoaded = false;
    const watchdog = window.setTimeout(() => {
      if (!disposed && !tileLoaded) {
        onStateChangeRef.current('PROVIDER_ERROR', 'OpenStreetMap raster tiles did not load within 8 seconds.');
      }
    }, 8000);
    tileLayer.on('tileerror', () => {
      if (disposed) return;
      tileErrors += 1;
      if (!tileLoaded && tileErrors >= 3) {
        onStateChangeRef.current('PROVIDER_ERROR', 'Unable to load OpenStreetMap raster tiles.');
      }
    });
    // Leaflet "load" also fires after failed tiles settle. Only tileload proves
    // an actual raster image was loaded, and permits recovery after a timeout.
    tileLayer.on('tileload', () => {
      if (disposed || tileLoaded) return;
      tileLoaded = true;
      window.clearTimeout(watchdog);
      onStateChangeRef.current('READY', 'Leaflet + OpenStreetMap raster tile loaded.');
    });

    tileLayer.addTo(map);
    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const scheduleInvalidate = () => {
      if (disposed) return;
      requestAnimationFrame(() => {
        if (!disposed && mapRef.current) {
          mapRef.current.invalidateSize({ animate: false });
        }
      });
    };
    scheduleInvalidate();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleInvalidate) : null;
    ro?.observe(el);

    map.on('zoomend', () => {
      if (!disposed) setLiveZoom(map.getZoom());
    });

    map.on('moveend', () => {
      if (disposed || !onMoveEndRef.current) return;
      const c = map.getCenter();
      const b = map.getBounds();
      onMoveEndRef.current(
        { lat: Number(c.lat.toFixed(5)), lng: Number(c.lng.toFixed(5)) },
        map.getZoom(),
        { west: b.getWest(), south: b.getSouth(), east: b.getEast(), north: b.getNorth() },
      );
    });

    if (pickerMode) {
      map.on('click', (e) => {
        onPickCoordRef.current?.(Number(e.latlng.lat.toFixed(5)), Number(e.latlng.lng.toFixed(5)));
      });
    }

    if (!tileLoaded) onStateChangeRef.current('INITIALIZING', 'Loading Leaflet + OpenStreetMap raster tiles.');

    return () => {
      disposed = true;
      window.clearTimeout(watchdog);
      ro?.disconnect();
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-sync center / zoom only when changed externally
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const c = map.getCenter();
    const diff = Math.abs(c.lat - center.lat) + Math.abs(c.lng - center.lng);
    if (diff > 0.0005 || Math.abs(map.getZoom() - zoom) >= 1) {
      map.setView([center.lat, center.lng], zoom, { animate: true });
    }
  }, [center.lat, center.lng, zoom]);

  // Render markers & dynamic clusters tied to liveZoom
  useEffect(() => {
    const group = layerGroupRef.current;
    const map = mapRef.current;
    if (!group || !map) return;
    group.clearLayers();

    const validEntities = entities.filter((e) => MapProviderService.isValidCoord(e.lat, e.lng));
    const nodes = pickerMode ? [] : GeoClusteringService.cluster(validEntities, liveZoom);

    nodes.forEach((node) => {
      if (node.count > 1) {
        const count = Number(node.count);
        const icon = L.divIcon({
          className: '',
          html: `<div style="width:32px;height:32px;border-radius:999px;background:#0B4F54;color:#fff;border:2.5px solid #fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;">${count}</div>`,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        });
        L.marker([node.lat, node.lng], { icon })
          .on('click', () => map.setView([node.lat, node.lng], Math.min(15, map.getZoom() + 2)))
          .addTo(group);
      } else {
        const e = node.items[0];
        const safeColor = /^#[0-9A-Fa-f]{6}$/.test(LAYER_COLORS[e.category] || '') ? LAYER_COLORS[e.category] : '#0B4F54';
        const isSel = e.id === selectedId;
        const size = isSel ? 20 : 14;
        const hasPrice = showPrices && Number.isFinite(e.indicativePriceMinVnd) && e.indicativePriceMinVnd > 0;
        const priceTxt = hasPrice ? `${Math.round(e.indicativePriceMinVnd / 1000)}k` : '';
        const label = hasPrice
          ? `<div style="position:absolute;top:${size + 2}px;left:50%;transform:translateX(-50%);white-space:nowrap;font-size:10px;background:#fff;border:1px solid #D6E2E4;padding:1px 4px;border-radius:3px;color:#0F2233;font-weight:600;">${priceTxt}</div>`
          : '';
        const icon = L.divIcon({
          className: '',
          html: `<div style="position:relative;width:${size}px;height:${size}px;border-radius:999px;background:${safeColor};border:${isSel ? 3 : 2}px solid #fff;">${label}</div>`,
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
        });
        L.marker([e.lat, e.lng], { icon })
          .on('click', () => onSelectEntityRef.current(e.id))
          .addTo(group);
      }
    });

    // Destination reference pins using safe text DOM node for tooltip (no raw HTML injection)
    destinations.forEach((d) => {
      const dIcon = L.divIcon({
        className: '',
        html: `<div style="width:16px;height:16px;border-radius:4px;background:#B42318;border:2px solid #fff;"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });
      const tooltipEl = document.createElement('span');
      tooltipEl.textContent = d.label;
      L.marker([d.lat, d.lng], { icon: dIcon }).bindTooltip(tooltipEl, { direction: 'top' }).addTo(group);
    });
  }, [destinations, entities, liveZoom, pickerMode, selectedId, showPrices]);

  // Radius overlay
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (circleRef.current) {
      circleRef.current.remove();
      circleRef.current = null;
    }
    if (radiusKm && !pickerMode) {
      circleRef.current = L.circle([center.lat, center.lng], {
        radius: radiusKm * 1000,
        color: '#0B4F54',
        weight: 1.5,
        fillColor: '#0B4F54',
        fillOpacity: 0.08,
      }).addTo(map);
    }
  }, [center.lat, center.lng, pickerMode, radiusKm]);

  // Draggable picker pin
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !pickerMode || !pickerCoord) return;
    if (!pickerRef.current) {
      const icon = L.divIcon({
        className: '',
        html: `<div style="width:20px;height:20px;border-radius:999px;background:#0B4F54;border:3px solid #fff;"></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      });
      pickerRef.current = L.marker([pickerCoord.lat, pickerCoord.lng], { draggable: true, icon }).addTo(map);
      pickerRef.current.on('dragend', () => {
        const ll = pickerRef.current?.getLatLng();
        if (ll) onPickCoordRef.current?.(Number(ll.lat.toFixed(5)), Number(ll.lng.toFixed(5)));
      });
    } else {
      pickerRef.current.setLatLng([pickerCoord.lat, pickerCoord.lng]);
    }
  }, [pickerMode, pickerCoord?.lat, pickerCoord?.lng]);

  return <div ref={containerRef} className="w-full h-full min-h-[360px] z-0" data-map-engine="leaflet" />;
};

export default LeafletFallbackCanvas;
