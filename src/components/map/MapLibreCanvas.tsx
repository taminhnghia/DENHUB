import React, { useEffect, useRef } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { LAYER_COLORS } from '../../i18n/geoTranslations';
import { MapProviderService } from '../../services/geo/geoEngine';
import type { GeoBounds, GeoDestinationPoint, GeoEntity, MapProviderState, MapStyleId } from '../../types/geo';

interface MapLibreCanvasProps {
  entities: GeoEntity[];
  selectedId: string;
  onSelectEntity: (id: string) => void;
  center: { lat: number; lng: number };
  zoom: number;
  styleId: MapStyleId;
  show3d: boolean;
  showPrices: boolean;
  destinations?: GeoDestinationPoint[];
  onMoveEnd?: (center: { lat: number; lng: number }, zoom: number, bounds: GeoBounds) => void;
  onStateChange: (state: MapProviderState, detail: string) => void;
  pickerMode?: boolean;
  pickerCoord?: { lat: number; lng: number };
  onPickCoord?: (lat: number, lng: number) => void;
}

const MapLibreCanvas: React.FC<MapLibreCanvasProps> = ({
  entities,
  selectedId,
  onSelectEntity,
  center,
  zoom,
  styleId,
  show3d,
  showPrices,
  destinations = [],
  onMoveEnd,
  onStateChange,
  pickerMode = false,
  pickerCoord,
  onPickCoord,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const pickerMarkerRef = useRef<maplibregl.Marker | null>(null);
  const destMarkersRef = useRef<maplibregl.Marker[]>([]);
  const styleReadyRef = useRef(false);
  const lastFlyRef = useRef('');

  const buildGeoJson = (list: GeoEntity[]) => ({
    type: 'FeatureCollection' as const,
    features: list.map((e) => ({
      type: 'Feature' as const,
      geometry: { type: 'Point' as const, coordinates: [e.lng, e.lat] },
      properties: {
        id: e.id,
        name: e.name,
        category: e.category,
        color: LAYER_COLORS[e.category] || '#0B4F54',
        priceLabel: `${Math.round(e.indicativePriceMinVnd / 1000)}k`,
        selected: e.id === selectedId ? 1 : 0,
      },
    })),
  });

  // Init MapLibre once
  useEffect(() => {
    if (!containerRef.current) return;

    if (!navigator.onLine) {
      onStateChange('OFFLINE', 'Trình duyệt đang ngoại tuyến.');
      return;
    }

    if (!MapProviderService.detectWebGL()) {
      onStateChange('WEBGL_UNAVAILABLE', 'Không phát hiện hỗ trợ WebGL trên trình duyệt này.');
      return;
    }

    onStateChange('INITIALIZING', 'Khởi tạo MapLibre GL JS + OpenFreeMap.');
    let didLoad = false;
    let map: maplibregl.Map;

    const watchdog = window.setTimeout(() => {
      if (!didLoad) {
        onStateChange('PROVIDER_ERROR', 'Quá thời gian tải vector style OpenFreeMap (7s).');
      }
    }, 7000);

    try {
      map = new maplibregl.Map({
        container: containerRef.current,
        style: MapProviderService.getStyleUrl(styleId),
        center: [center.lng, center.lat],
        zoom,
        attributionControl: false,
      });
    } catch (err) {
      window.clearTimeout(watchdog);
      onStateChange('PROVIDER_ERROR', err instanceof Error ? err.message : 'Lỗi khởi tạo MapLibre.');
      return;
    }

    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'top-right');
    map.addControl(new maplibregl.AttributionControl({ compact: true, customAttribution: MapProviderService.attribution }), 'bottom-right');

    onStateChange('LOADING_STYLE', `Đang tải style OpenFreeMap: ${styleId}`);

    const syncLayers = () => {
      if (!map.isStyleLoaded()) return;
      if (!map.getSource('denhub-entities')) {
        map.addSource('denhub-entities', {
          type: 'geojson',
          data: buildGeoJson(entities),
          cluster: !pickerMode,
          clusterMaxZoom: 13,
          clusterRadius: 46,
        });

        // Native Cluster Circle Layer
        map.addLayer({
          id: 'denhub-clusters',
          type: 'circle',
          source: 'denhub-entities',
          filter: ['has', 'point_count'],
          paint: {
            'circle-color': '#0B4F54',
            'circle-radius': ['step', ['get', 'point_count'], 16, 15, 22, 40, 27],
            'circle-stroke-width': 2.5,
            'circle-stroke-color': '#FFFFFF',
          },
        });

        map.addLayer({
          id: 'denhub-cluster-count',
          type: 'symbol',
          source: 'denhub-entities',
          filter: ['has', 'point_count'],
          layout: {
            'text-field': ['get', 'point_count_abbreviated'],
            'text-size': 12,
          },
          paint: { 'text-color': '#FFFFFF' },
        });

        // Unclustered Point Layer
        map.addLayer({
          id: 'denhub-points',
          type: 'circle',
          source: 'denhub-entities',
          filter: ['!', ['has', 'point_count']],
          paint: {
            'circle-color': ['get', 'color'],
            'circle-radius': ['case', ['==', ['get', 'selected'], 1], 11, 7],
            'circle-stroke-width': ['case', ['==', ['get', 'selected'], 1], 3, 2],
            'circle-stroke-color': '#FFFFFF',
          },
        });

        // Optional Price Tag Label Layer
        map.addLayer({
          id: 'denhub-price-labels',
          type: 'symbol',
          source: 'denhub-entities',
          filter: ['!', ['has', 'point_count']],
          layout: {
            'text-field': ['get', 'priceLabel'],
            'text-size': 10,
            'text-offset': [0, 1.5],
            'text-anchor': 'top',
            visibility: showPrices ? 'visible' : 'none',
          },
          paint: {
            'text-color': '#0F2233',
            'text-halo-color': '#FFFFFF',
            'text-halo-width': 1.5,
          },
        });

        map.on('click', 'denhub-clusters', async (e: maplibregl.MapLayerMouseEvent) => {
          const features = map.queryRenderedFeatures(e.point, { layers: ['denhub-clusters'] });
          if (!features.length) return;
          const clusterId = features[0].properties?.cluster_id;
          const src = map.getSource('denhub-entities') as maplibregl.GeoJSONSource;
          const geom = features[0].geometry;
          if (geom.type !== 'Point') return;
          const coords: [number, number] = [geom.coordinates[0], geom.coordinates[1]];
          try {
            const expansionZoom = await src.getClusterExpansionZoom(clusterId);
            map.easeTo({ center: coords, zoom: Math.min(expansionZoom, 15) });
          } catch {
            map.easeTo({ center: coords, zoom: map.getZoom() + 2 });
          }
        });

        map.on('click', 'denhub-points', (e: maplibregl.MapLayerMouseEvent) => {
          const id = e.features?.[0]?.properties?.id;
          if (id) onSelectEntity(String(id));
        });

        map.on('mouseenter', 'denhub-points', () => {
          map.getCanvas().style.cursor = 'pointer';
        });
        map.on('mouseleave', 'denhub-points', () => {
          map.getCanvas().style.cursor = '';
        });
      }
    };

    map.on('load', () => {
      didLoad = true;
      styleReadyRef.current = true;
      window.clearTimeout(watchdog);
      syncLayers();
      onStateChange('READY', `OpenFreeMap (${styleId}) tải thành công.`);
    });

    map.on('style.load', () => {
      syncLayers();
    });

    map.on('error', (evt: maplibregl.ErrorEvent) => {
      if (!didLoad) {
        window.clearTimeout(watchdog);
        onStateChange('PROVIDER_ERROR', evt.error?.message || 'Không thể tải tile bản đồ OpenFreeMap.');
      }
    });

    map.on('moveend', () => {
      if (!onMoveEnd) return;
      const c = map.getCenter();
      const b = map.getBounds();
      onMoveEnd(
        { lat: Number(c.lat.toFixed(5)), lng: Number(c.lng.toFixed(5)) },
        Number(map.getZoom().toFixed(2)),
        { west: b.getWest(), south: b.getSouth(), east: b.getEast(), north: b.getNorth() },
      );
    });

    if (pickerMode && onPickCoord) {
      map.on('click', (e: maplibregl.MapMouseEvent) => {
        onPickCoord(Number(e.lngLat.lat.toFixed(5)), Number(e.lngLat.lng.toFixed(5)));
      });
    }

    return () => {
      window.clearTimeout(watchdog);
      styleReadyRef.current = false;
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Switch OpenFreeMap Style
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !styleReadyRef.current) return;
    map.setStyle(MapProviderService.getStyleUrl(styleId));
    onStateChange('LOADING_STYLE', `Chuyển style sang ${styleId}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [styleId]);

  // Update GeoJSON data + price visibility
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !styleReadyRef.current) return;
    const src = map.getSource('denhub-entities') as maplibregl.GeoJSONSource | undefined;
    if (src) src.setData(buildGeoJson(entities));
    if (map.getLayer('denhub-price-labels')) {
      map.setLayoutProperty('denhub-price-labels', 'visibility', showPrices ? 'visible' : 'none');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entities, selectedId, showPrices]);

  // Toggle optional 3D pitch
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !styleReadyRef.current) return;
    map.easeTo({ pitch: show3d ? 45 : 0, duration: 350 });
  }, [show3d]);

  // Smooth flyTo when parent changes hub center externally
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const sig = `${center.lat.toFixed(3)}:${center.lng.toFixed(3)}:${zoom.toFixed(1)}`;
    if (lastFlyRef.current && lastFlyRef.current !== sig) {
      map.easeTo({ center: [center.lng, center.lat], zoom, duration: 450 });
    }
    lastFlyRef.current = sig;
  }, [center.lat, center.lng, zoom]);

  // Draggable picker marker
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !pickerMode || !pickerCoord) return;
    if (!pickerMarkerRef.current) {
      pickerMarkerRef.current = new maplibregl.Marker({ draggable: true, color: '#0B4F54' })
        .setLngLat([pickerCoord.lng, pickerCoord.lat])
        .addTo(map);
      pickerMarkerRef.current.on('dragend', () => {
        const p = pickerMarkerRef.current?.getLngLat();
        if (p && onPickCoord) onPickCoord(Number(p.lat.toFixed(5)), Number(p.lng.toFixed(5)));
      });
    } else {
      pickerMarkerRef.current.setLngLat([pickerCoord.lng, pickerCoord.lat]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pickerMode, pickerCoord?.lat, pickerCoord?.lng]);

  // Destination reference pins
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    destMarkersRef.current.forEach((m) => m.remove());
    destMarkersRef.current = destinations.map((d) =>
      new maplibregl.Marker({ color: '#B42318' }).setLngLat([d.lng, d.lat]).addTo(map),
    );
  }, [destinations]);

  return <div ref={containerRef} className="w-full h-full min-h-[420px]" />;
};

export default MapLibreCanvas;
