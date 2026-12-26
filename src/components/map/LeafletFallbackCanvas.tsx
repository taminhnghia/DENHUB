import React, { useEffect, useRef } from 'react';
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

  useEffect(() => {
    if (!containerRef.current) return;
    if (!navigator.onLine) {
      onStateChange('OFFLINE', 'Trình duyệt ngoại tuyến — Leaflet chuyển sang danh sách.');
      return;
    }

    const map = L.map(containerRef.current, {
      center: [center.lat, center.lng],
      zoom,
      zoomControl: true,
    });

    const tileLayer = L.tileLayer(MapProviderService.osmTileUrl, {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 18,
    });

    let tileErrors = 0;
    tileLayer.on('tileerror', () => {
      tileErrors += 1;
      if (tileErrors >= 6) {
        onStateChange('PROVIDER_ERROR', 'Không tải được raster tile OpenStreetMap.');
      }
    });
    tileLayer.on('load', () => {
      onStateChange('DEGRADED', 'Đang chạy dự phòng ổn định bằng Leaflet + OpenStreetMap.');
    });

    tileLayer.addTo(map);
    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    map.on('moveend', () => {
      if (!onMoveEnd) return;
      const c = map.getCenter();
      const b = map.getBounds();
      onMoveEnd(
        { lat: Number(c.lat.toFixed(5)), lng: Number(c.lng.toFixed(5)) },
        map.getZoom(),
        { west: b.getWest(), south: b.getSouth(), east: b.getEast(), north: b.getNorth() },
      );
    });

    if (pickerMode && onPickCoord) {
      map.on('click', (e) => {
        onPickCoord(Number(e.latlng.lat.toFixed(5)), Number(e.latlng.lng.toFixed(5)));
      });
    }

    onStateChange('DEGRADED', 'Khởi chạy dự phòng Leaflet + OpenStreetMap.');

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-sync center / zoom
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.setView([center.lat, center.lng], zoom, { animate: true });
  }, [center.lat, center.lng, zoom]);

  // Render markers & clusters
  useEffect(() => {
    const group = layerGroupRef.current;
    const map = mapRef.current;
    if (!group || !map) return;
    group.clearLayers();

    const nodes = pickerMode ? [] : GeoClusteringService.cluster(entities, map.getZoom());

    nodes.forEach((node) => {
      if (node.count > 1) {
        const icon = L.divIcon({
          className: '',
          html: `<div style="width:32px;height:32px;border-radius:999px;background:#0B4F54;color:#fff;border:2.5px solid #fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;">${node.count}</div>`,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        });
        L.marker([node.lat, node.lng], { icon })
          .on('click', () => map.setView([node.lat, node.lng], Math.min(15, map.getZoom() + 2)))
          .addTo(group);
      } else {
        const e = node.items[0];
        const color = LAYER_COLORS[e.category] || '#0B4F54';
        const isSel = e.id === selectedId;
        const size = isSel ? 20 : 14;
        const label = showPrices ? `<div style="position:absolute;top:${size + 2}px;left:50%;transform:translateX(-50%);white-space:nowrap;font-size:10px;background:#fff;border:1px solid #D6E2E4;padding:1px 4px;border-radius:3px;color:#0F2233;font-weight:600;">${Math.round(e.indicativePriceMinVnd / 1000)}k</div>` : '';
        const icon = L.divIcon({
          className: '',
          html: `<div style="position:relative;width:${size}px;height:${size}px;border-radius:999px;background:${color};border:${isSel ? 3 : 2}px solid #fff;">${label}</div>`,
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
        });
        L.marker([e.lat, e.lng], { icon })
          .on('click', () => onSelectEntity(e.id))
          .addTo(group);
      }
    });

    // Destination reference pins
    destinations.forEach((d) => {
      const dIcon = L.divIcon({
        className: '',
        html: `<div style="width:16px;height:16px;border-radius:4px;background:#B42318;border:2px solid #fff;"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });
      L.marker([d.lat, d.lng], { icon: dIcon }).bindTooltip(d.label).addTo(group);
    });
  }, [destinations, entities, onSelectEntity, pickerMode, selectedId, showPrices, zoom]);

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
        if (ll && onPickCoord) onPickCoord(Number(ll.lat.toFixed(5)), Number(ll.lng.toFixed(5)));
      });
    } else {
      pickerRef.current.setLatLng([pickerCoord.lat, pickerCoord.lng]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pickerMode, pickerCoord?.lat, pickerCoord?.lng]);

  return <div ref={containerRef} className="w-full h-full min-h-[420px] z-0" />;
};

export default LeafletFallbackCanvas;
