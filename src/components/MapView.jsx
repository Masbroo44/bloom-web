import { useEffect, useRef } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { CATEGORY_LIST } from '../lib/categories.js';
import { ajouterImagesReperes, DECALAGE_POINTE, jeton, recolorerFond } from '../lib/carte.js';

// Carte V5 « OpenFreeMap adoucie » : même fournisseur qu'avant (OpenFreeMap, style
// positron), recoloré en crème et sauge le jour, en sombre le soir (le site suit
// le mode sombre du système). Repères Figma par usage, regroupés quand ils sont
// trop serrés. L'attribution reste visible : bouton ⓘ en bas à gauche.

const STYLE_URL = 'https://tiles.openfreemap.org/styles/positron';
const TOULOUSE = { lon: 1.4442, lat: 43.6045 };
const DELAI_CHARGEMENT_MS = 9000;
const SOMBRE = '(prefers-color-scheme: dark)';

const enPoints = (lieux) => ({
  type: 'FeatureCollection',
  features: lieux.map((l) => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [l.lon, l.lat] },
    properties: { id: l.id, cat: l.cat },
  })),
});
const VIDE = { type: 'FeatureCollection', features: [] };

export default function MapView({
  lieux = [],
  selectionId = null,
  onChoisir,
  onErreur,
  onDeplacement,
  centre = TOULOUSE,
  zoom = 13,
  interactive = true,
  depart = null, // point de départ d'un itinéraire (repère « Ma position »)
  trace = null, // [[lon, lat], [lon, lat]] : ligne droite en pointillé
  onClicCarte, // clic sur le fond de carte (choisir un point de départ)
  label = 'Carte des lieux',
}) {
  const conteneur = useRef(null);
  const carteRef = useRef(null);
  const pret = useRef(false);
  // Les rappels changent à chaque rendu : on garde la dernière version.
  const rappels = useRef({});
  rappels.current = { onChoisir, onErreur, onDeplacement, onClicCarte, lieux };

  // Création de la carte (une seule fois).
  useEffect(() => {
    let carte;
    try {
      carte = new maplibregl.Map({
        container: conteneur.current,
        style: STYLE_URL,
        center: [centre.lon, centre.lat],
        zoom,
        interactive,
        attributionControl: false,
      });
    } catch (err) {
      rappels.current.onErreur?.(err?.message ?? 'Carte indisponible');
      return undefined;
    }
    carteRef.current = carte;

    // Attribution obligatoire (OpenFreeMap © OpenMapTiles © OpenStreetMap) :
    // dépliée au départ, repliable derrière le bouton ⓘ comme dans Figma.
    carte.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-left');

    // La carte suit la taille de son bloc (styles chargés après elle, rotation
    // du téléphone, fenêtre redimensionnée…).
    const observateur = new ResizeObserver(() => carte.resize());
    observateur.observe(conteneur.current);

    const minuteur = setTimeout(() => {
      if (!pret.current) rappels.current.onErreur?.('Le fond de carte n’a pas répondu.');
    }, DELAI_CHARGEMENT_MS);

    // Le soir, le système passe en sombre : on recolore le fond aussitôt.
    const media = window.matchMedia(SOMBRE);
    const surChangementTheme = () => {
      if (!pret.current) return;
      recolorerFond(carte);
      peindreCalquesBloom(carte);
    };
    media.addEventListener('change', surChangementTheme);

    carte.on('load', async () => {
      clearTimeout(minuteur);
      carte.resize();
      recolorerFond(carte);
      await ajouterImagesReperes(carte, CATEGORY_LIST);

      carte.addSource('lieux', {
        type: 'geojson',
        data: enPoints(rappels.current.lieux),
        cluster: true,
        clusterRadius: 80,
        clusterMaxZoom: 15,
      });
      carte.addSource('selection', { type: 'geojson', data: VIDE });
      carte.addSource('depart', { type: 'geojson', data: VIDE });
      carte.addSource('trace', { type: 'geojson', data: VIDE });

      // Ligne droite départ → arrivée (estimation, pas un vrai trajet)
      carte.addLayer({
        id: 'trace',
        type: 'line',
        source: 'trace',
        layout: { 'line-cap': 'round' },
        paint: { 'line-width': 4, 'line-dasharray': [1.5, 1.5] },
      });
      // Groupes de lieux trop proches : pastille verte avec le nombre
      carte.addLayer({
        id: 'groupes',
        type: 'circle',
        source: 'lieux',
        filter: ['has', 'point_count'],
        paint: {
          'circle-stroke-width': 6,
          'circle-radius': ['step', ['get', 'point_count'], 18, 25, 22, 100, 26],
        },
      });
      carte.addLayer({
        id: 'groupes-nombre',
        type: 'symbol',
        source: 'lieux',
        filter: ['has', 'point_count'],
        layout: {
          'text-field': ['get', 'point_count_abbreviated'],
          'text-font': ['Noto Sans Bold'],
          'text-size': 14,
          'text-allow-overlap': true, // le nombre reste toujours lisible
          'text-ignore-placement': true,
        },
      });
      // Repères individuels (taille réduite) puis repère choisi (taille Figma)
      const repere = (id, source, taille) => ({
        id,
        type: 'symbol',
        source,
        filter: ['!', ['has', 'point_count']],
        layout: {
          'icon-image': ['concat', 'repere-', ['get', 'cat']],
          'icon-size': taille,
          'icon-anchor': 'bottom',
          'icon-offset': DECALAGE_POINTE,
          'icon-allow-overlap': true,
        },
      });
      carte.addLayer(repere('reperes', 'lieux', 0.75));
      carte.addLayer(repere('repere-choisi', 'selection', 1));
      carte.addLayer({
        id: 'depart',
        type: 'symbol',
        source: 'depart',
        layout: { 'icon-image': 'ma-position', 'icon-allow-overlap': true },
      });
      peindreCalquesBloom(carte);

      // Interactions
      carte.on('click', 'groupes', async (e) => {
        const f = e.features[0];
        const z = await carte.getSource('lieux').getClusterExpansionZoom(f.properties.cluster_id);
        carte.easeTo({ center: f.geometry.coordinates, zoom: z });
      });
      carte.on('click', 'reperes', (e) => {
        const id = e.features[0].properties.id;
        const lieu = rappels.current.lieux.find((l) => l.id === id);
        if (lieu) rappels.current.onChoisir?.(lieu);
      });
      carte.on('click', (e) => {
        const surRepere = carte.queryRenderedFeatures(e.point, { layers: ['reperes', 'groupes'] }).length;
        if (!surRepere) rappels.current.onClicCarte?.({ lon: e.lngLat.lng, lat: e.lngLat.lat });
      });
      for (const calque of ['groupes', 'reperes']) {
        carte.on('mouseenter', calque, () => (carte.getCanvas().style.cursor = 'pointer'));
        carte.on('mouseleave', calque, () => (carte.getCanvas().style.cursor = ''));
      }
      carte.on('moveend', () => {
        const c = carte.getCenter();
        rappels.current.onDeplacement?.({ lon: c.lng, lat: c.lat });
      });

      pret.current = true;
      // Applique tout de suite les données reçues pendant le chargement.
      carte.fire('bloom:pret');
    });

    carte.on('error', (e) => {
      // Tuiles manquantes possibles : pas bloquant, le délai gère le vrai repli.
      if (import.meta.env.DEV) console.warn('MapLibre :', e?.error?.message ?? e);
    });

    return () => {
      clearTimeout(minuteur);
      observateur.disconnect();
      media.removeEventListener('change', surChangementTheme);
      pret.current = false;
      carte.remove();
      carteRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Données, sélection, départ et tracé : appliqués dès que la carte est prête.
  useEffect(() => {
    const carte = carteRef.current;
    if (!carte) return undefined;
    const appliquer = () => {
      carte.getSource('lieux')?.setData(enPoints(lieux));
      const choisi = lieux.find((l) => l.id === selectionId);
      carte.getSource('selection')?.setData(choisi ? enPoints([choisi]) : VIDE);
      carte.getSource('depart')?.setData(depart ? enPoints([{ ...depart, id: 'depart' }]) : VIDE);
      carte.getSource('trace')?.setData(
        trace
          ? { type: 'Feature', geometry: { type: 'LineString', coordinates: trace }, properties: {} }
          : VIDE,
      );
    };
    if (pret.current) appliquer();
    else carte.once('bloom:pret', appliquer);
    return () => carte.off('bloom:pret', appliquer);
  }, [lieux, selectionId, depart, trace]);

  // Recentrage quand le centre demandé change (ex. « Voir sur la carte »).
  useEffect(() => {
    const carte = carteRef.current;
    if (!carte || !pret.current) return;
    carte.easeTo({ center: [centre.lon, centre.lat], zoom });
  }, [centre.lon, centre.lat, zoom]);

  return <div ref={conteneur} className="carte-maplibre" role="region" aria-label={label} />;
}

// Couleurs des calques BLOOM (groupes, tracé) depuis les jetons CSS.
function peindreCalquesBloom(carte) {
  carte.setPaintProperty('groupes', 'circle-color', jeton('--couleur-vert-bloom'));
  carte.setPaintProperty('groupes', 'circle-stroke-color', jeton('--couleur-vert-tendre'));
  carte.setPaintProperty('groupes-nombre', 'text-color', jeton('--couleur-creme'));
  carte.setPaintProperty('trace', 'line-color', jeton('--carte-trace'));
}
