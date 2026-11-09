import { useEffect, useRef } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { CATEGORIES } from '../lib/categories.js';

const STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';
// Zoom initial centré sur un secteur utile de Toulouse (centre-ville), sans géolocalisation.
const TOULOUSE = { center: [1.4442, 43.6045], zoom: 12.5 };
const LOAD_TIMEOUT_MS = 9000;

function toFeatureCollection(places) {
  return {
    type: 'FeatureCollection',
    features: places.map((p) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [p.lon, p.lat] },
      properties: { id: p.id, cat: p.cat },
    })),
  };
}

// Expression data-driven : couleur du point selon la catégorie.
const catColor = [
  'match',
  ['get', 'cat'],
  'bouger',
  CATEGORIES.bouger.color,
  'souffler',
  CATEGORIES.souffler.color,
  'manger',
  CATEGORIES.manger.color,
  'soin',
  CATEGORIES.soin.color,
  '#777',
];

export default function MapView({
  places,
  selected,
  onSelect,
  onError,
  userLocation,
  onMoveEnd,
  interactive = true, // false = aperçu statique (vitrine)
  showNav = true,
  initialZoom,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const readyRef = useRef(false);

  // Création de la carte (une seule fois).
  useEffect(() => {
    let timeout;
    let map;
    try {
      map = new maplibregl.Map({
        container: containerRef.current,
        style: STYLE_URL,
        center: TOULOUSE.center,
        zoom: initialZoom ?? TOULOUSE.zoom,
        attributionControl: false,
        interactive,
      });
    } catch (err) {
      onError?.(err?.message ?? 'Carte indisponible');
      return;
    }
    mapRef.current = map;

    // Attribution obligatoire, fournie par le style (OpenFreeMap © OpenMapTiles,
    // données OpenStreetMap). Pas de customAttribution : évite le doublon de crédit.
    map.addControl(new maplibregl.AttributionControl({ compact: false }), 'bottom-right');
    if (showNav) {
      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');
    }

    // Repli si le fond de carte ne se charge pas (fournisseur non garanti).
    timeout = setTimeout(() => {
      if (!readyRef.current) onError?.('Le fond de carte n’a pas répondu.');
    }, LOAD_TIMEOUT_MS);

    map.on('load', () => {
      readyRef.current = true;
      clearTimeout(timeout);
      // Recalage de taille : le conteneur peut n'avoir ses dimensions qu'après
      // la mise en page (aperçu chargé en lazy), sinon la carte s'initialise à 0.
      map.resize();

      map.addSource('lieux', {
        type: 'geojson',
        data: toFeatureCollection(places),
        cluster: true,
        clusterRadius: 50,
        clusterMaxZoom: 14,
      });
      map.addSource('selected', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });
      map.addSource('user', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });

      // Agrégats (clusters) — teinte de marque, taille selon le nombre.
      map.addLayer({
        id: 'clusters',
        type: 'circle',
        source: 'lieux',
        filter: ['has', 'point_count'],
        paint: {
          'circle-color': '#238485',
          'circle-opacity': 0.9,
          'circle-stroke-color': '#fff',
          'circle-stroke-width': 2,
          // Diamètre réduit (max 50 px) tout en gardant les nombres lisibles.
          'circle-radius': ['step', ['get', 'point_count'], 14, 25, 18, 100, 21, 500, 25],
        },
      });
      map.addLayer({
        id: 'cluster-count',
        type: 'symbol',
        source: 'lieux',
        filter: ['has', 'point_count'],
        layout: {
          'text-field': ['get', 'point_count_abbreviated'],
          'text-font': ['Noto Sans Regular'],
          'text-size': 12,
        },
        paint: { 'text-color': '#fff' },
      });

      // Points individuels, colorés par catégorie.
      map.addLayer({
        id: 'unclustered',
        type: 'circle',
        source: 'lieux',
        filter: ['!', ['has', 'point_count']],
        paint: {
          'circle-color': catColor,
          'circle-radius': 7,
          'circle-stroke-color': '#fff',
          'circle-stroke-width': 1.6,
        },
      });

      // Lieu sélectionné : anneau bien distinct au-dessus.
      map.addLayer({
        id: 'selected-ring',
        type: 'circle',
        source: 'selected',
        paint: {
          'circle-radius': 13,
          'circle-color': catColor,
          'circle-stroke-color': '#125b4a',
          'circle-stroke-width': 3,
        },
      });

      // Position de l'utilisateur (si explicitement partagée).
      map.addLayer({
        id: 'user-dot',
        type: 'circle',
        source: 'user',
        paint: {
          'circle-radius': 8,
          'circle-color': '#1d6fe0',
          'circle-stroke-color': '#fff',
          'circle-stroke-width': 3,
        },
      });

      // Interactions.
      map.on('click', 'clusters', async (e) => {
        const f = map.queryRenderedFeatures(e.point, { layers: ['clusters'] })[0];
        const clusterId = f.properties.cluster_id;
        const zoom = await map.getSource('lieux').getClusterExpansionZoom(clusterId);
        map.easeTo({ center: f.geometry.coordinates, zoom });
      });
      map.on('click', 'unclustered', (e) => {
        const id = e.features[0].properties.id;
        onSelect?.(id);
      });
      for (const layer of ['clusters', 'unclustered']) {
        map.on('mouseenter', layer, () => (map.getCanvas().style.cursor = 'pointer'));
        map.on('mouseleave', layer, () => (map.getCanvas().style.cursor = ''));
      }
      map.on('moveend', () => {
        const c = map.getCenter();
        onMoveEnd?.({ lon: c.lng, lat: c.lat });
      });
    });

    map.on('error', (e) => {
      // Erreurs non fatales (tuiles manquantes) possibles : on ne bascule pas pour autant.
      // Le repli est géré par le timeout de chargement ci-dessus.
      if (import.meta.env.DEV) console.warn('MapLibre:', e?.error?.message ?? e);
    });

    return () => {
      clearTimeout(timeout);
      readyRef.current = false;
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Mise à jour des données quand les filtres changent.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    const src = map.getSource('lieux');
    if (src) src.setData(toFeatureCollection(places));
  }, [places]);

  // Lieu sélectionné : met à jour l'anneau et recentre doucement.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    const src = map.getSource('selected');
    if (!src) return;
    if (selected) {
      src.setData({
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [selected.lon, selected.lat] },
            properties: { cat: selected.cat },
          },
        ],
      });
      map.flyTo({ center: [selected.lon, selected.lat], zoom: Math.max(map.getZoom(), 15), speed: 0.8 });
    } else {
      src.setData({ type: 'FeatureCollection', features: [] });
    }
  }, [selected]);

  // Position utilisateur.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    const src = map.getSource('user');
    if (!src) return;
    src.setData({
      type: 'FeatureCollection',
      features: userLocation
        ? [
            {
              type: 'Feature',
              geometry: { type: 'Point', coordinates: [userLocation.lon, userLocation.lat] },
              properties: {},
            },
          ]
        : [],
    });
    if (userLocation) map.flyTo({ center: [userLocation.lon, userLocation.lat], zoom: 14 });
  }, [userLocation]);

  return <div ref={containerRef} className="map-canvas" aria-label="Carte des lieux" role="application" />;
}
