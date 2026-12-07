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

// Les lieux sont contrôlés à la lecture : un fichier abîmé ou modifié ne doit
// ni faire planter l'écran ni montrer un lieu faux. On ne garde que les lieux
// qui ont un point dans Toulouse Métropole, un identifiant et un nom en texte,
// une catégorie attendue, et une adresse et un type en texte s'ils existent.
// Les autres sont écartés. (Test 6 de tests-securite, dans bloom-web.)
const CADRE_TOULOUSE = { lonMin: 1.1, lonMax: 1.8, latMin: 43.4, latMax: 43.8 };
const texteOuRien = (valeur) => valeur == null || typeof valeur === 'string';

function lieuValide(feature, categories) {
  const point = feature?.geometry?.type === 'Point' ? feature.geometry.coordinates : null;
  const [lon, lat] = Array.isArray(point) ? point : [];
  const p = feature?.properties ?? {};
  return (
    Number.isFinite(lon) &&
    Number.isFinite(lat) &&
    lon >= CADRE_TOULOUSE.lonMin &&
    lon <= CADRE_TOULOUSE.lonMax &&
    lat >= CADRE_TOULOUSE.latMin &&
    lat <= CADRE_TOULOUSE.latMax &&
    typeof p.id === 'string' &&
    typeof p.name === 'string' &&
    categories.includes(p.cat) &&
    texteOuRien(p.address) &&
    texteOuRien(p.type)
  );
}

// GeoJSON → liste de lieux (propriétés + coordonnées), avec noms lisibles
const enLieux = (geojson, categories) => {
  if (!Array.isArray(geojson?.features)) throw new Error('Fichier de lieux illisible');
  return preparerNoms(
    geojson.features
      .filter((f) => lieuValide(f, categories))
      .map((f) => ({
        ...f.properties,
        lon: f.geometry.coordinates[0],
        lat: f.geometry.coordinates[1],
      })),
  );
};

export function chargerDonnees() {
  if (!promesse) {
    promesse = Promise.all([
      lireJson('lieux.geojson'),
      // Lieux de soin : s'ils manquent, le reste du site fonctionne quand même.
      lireJson('soin.geojson', { features: [] }),
      lireJson('stats.json', null),
      lireJson('sources-meta.json', []),
    ]).then(([lieux, soin, stats, sources]) => ({
      places: enLieux(lieux, ['bouger', 'souffler', 'manger']),
      soins: enLieux(soin, ['soin']),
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
