import { useEffect, useRef } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import urlWorker from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import { CATEGORY_LIST } from '../lib/categories.js';
import { ajouterImagesReperes, DECALAGE_POINTE, jeton, recolorerFond } from '../lib/carte.js';
import { DUREES } from '../motion.js';

// Carte V5 « OpenFreeMap adoucie » : même fournisseur qu'avant (OpenFreeMap, style
// positron), recoloré en crème et sauge le jour, en sombre le soir (le site suit
// le mode sombre du système). Repères Figma par usage, regroupés quand ils sont
// trop serrés. L'attribution reste visible : bouton ⓘ en bas à gauche.

// MapLibre dessine la carte dans un « worker » (un fichier à part). Par défaut il
// le cherche à côté de son propre code, où il n'est plus une fois le site
// construit (« Worker failed to load ») : on lui donne l'adresse du fichier que
// Vite livre avec le site (même correctif que l'app).
maplibregl.setWorkerUrl(urlWorker);

const STYLE_URL = 'https://tiles.openfreemap.org/styles/positron';
const TOULOUSE = { lon: 1.4442, lat: 43.6045 };
const DELAI_CHARGEMENT_MS = 9000;
// La carte (WebGL, style, tuiles) est lourde à créer : on attend la fin du fondu
// d'arrivée de la page pour ne pas le faire saccader.
const DELAI_CREATION_MS = DUREES.pageEntree * 1000 + 50;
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

// Lieux, lieu choisi, point de départ et tracé de l'itinéraire → sources de la carte
function appliquerDonnees(carte, { lieux, selectionId, depart, trace }) {
  carte.getSource('lieux')?.setData(enPoints(lieux));
  const choisi = lieux.find((l) => l.id === selectionId);
  carte.getSource('selection')?.setData(choisi ? enPoints([choisi]) : VIDE);
  carte.getSource('depart')?.setData(depart ? enPoints([{ ...depart, id: 'depart' }]) : VIDE);
  carte
    .getSource('trace')
    ?.setData(
      trace
        ? { type: 'Feature', geometry: { type: 'LineString', coordinates: trace }, properties: {} }
        : VIDE,
    );
}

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
  // Les rappels et données changent à chaque rendu : on garde la dernière version
  // (la carte est créée un peu plus tard, elle doit lire les valeurs à jour).
  const rappels = useRef({});
  rappels.current = {
    onChoisir,
    onErreur,
    onDeplacement,
    onClicCarte,
    lieux,
    selectionId,
    depart,
    trace,
    centre,
    zoom,
  };

  // Création de la carte (une seule fois), après le fondu d'arrivée de la page.
  useEffect(() => {
    // Crée la carte et renvoie la fonction qui la détruit.
    function creerCarte() {
      let carte;
      try {
        carte = new maplibregl.Map({
          container: conteneur.current,
          style: STYLE_URL,
          center: [rappels.current.centre.lon, rappels.current.centre.lat],
          zoom: rappels.current.zoom,
          interactive,
          attributionControl: false,
        });
      } catch (err) {
        rappels.current.onErreur?.(err?.message ?? 'Carte indisponible');
        return () => {};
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
        // Applique les données reçues pendant le chargement.
        appliquerDonnees(carte, rappels.current);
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
        carteRef.current = null;
        // Détruire la carte (WebGL) est coûteux : on attend la fin du fondu de la
        // page suivante pour ne pas le faire saccader.
        setTimeout(() => carte.remove(), DELAI_CREATION_MS);
      };
    }

    let nettoyer = () => {};
    const attente = setTimeout(() => {
      nettoyer = creerCarte();
    }, DELAI_CREATION_MS);
    return () => {
      clearTimeout(attente);
      nettoyer();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Données, sélection, départ et tracé : mis à jour quand la carte est prête
  // (sinon ils seront appliqués à la fin de son chargement).
  useEffect(() => {
    if (carteRef.current && pret.current)
      appliquerDonnees(carteRef.current, { lieux, selectionId, depart, trace });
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
