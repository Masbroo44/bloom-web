import { preparerNoms } from '../lib/places.js';

// Cache des données publiques : les fichiers JSON sont téléchargés et préparés
// UNE seule fois pour toute la visite (même si React monte le fournisseur deux
// fois en développement). Les appels suivants réutilisent la même promesse.

const BASE = import.meta.env.BASE_URL; // compatible avec un déploiement en sous-chemin
let promesse = null;

const lireJson = (fichier, parDefaut) =>
  fetch(`${BASE}data/${fichier}`).then((r) => {
    if (r.ok) return r.json();
    if (parDefaut !== undefined) return parDefaut; // fichier facultatif
    throw new Error(`${fichier} : HTTP ${r.status}`);
  });

// GeoJSON → liste de lieux (propriétés + coordonnées), avec noms lisibles
const enLieux = (geojson) =>
  preparerNoms(
    geojson.features.map((f) => ({
      ...f.properties,
      lon: f.geometry.coordinates[0],
      lat: f.geometry.coordinates[1],
    })),
  );

export function chargerDonnees() {
  if (!promesse) {
    promesse = Promise.all([
      lireJson('lieux.geojson'),
      // Lieux de soin : s'ils manquent, le reste du site fonctionne quand même.
      lireJson('soin.geojson', { features: [] }),
      lireJson('stats.json', null),
      lireJson('sources-meta.json', []),
    ]).then(([lieux, soin, stats, sources]) => ({
      places: enLieux(lieux),
      soins: enLieux(soin),
      stats,
      sources,
    }));
    // En cas d'échec, on pourra réessayer au prochain appel.
    promesse.catch(() => {
      promesse = null;
    });
  }
  return promesse;
}
