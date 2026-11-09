// Pipeline « Se soigner » — à partir de l'extraction FINESS des établissements
// GÉOLOCALISÉS (data.gouv.fr), on garde uniquement, pour la commune de Toulouse,
// les pharmacies d'officine, les centres de santé et les maisons de santé.
//
// Usage : node scripts/build-soin.mjs <chemin-csv-FINESS-brut>
//   Le CSV brut (≈48 Mo) n'est PAS versionné : on le télécharge à la demande
//   (URL dans data/sources/finess/PROVENANCE.md), on l'extrait, et on versionne
//   seulement le sous-ensemble daté de Toulouse + le GeoJSON produit.
//
// Aucun horaire n'est inventé (FINESS n'en fournit pas) : la fiche affiche
// « Horaires : à vérifier ». Rien n'est noté ni journalisé.

import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const FINESS_DIR = join(ROOT, 'data', 'sources', 'finess');
const PROCESSED = join(ROOT, 'data', 'processed');
const PUBLIC = join(ROOT, 'public', 'data');

const SOURCE_URL =
  'https://static.data.gouv.fr/resources/finess-extraction-du-fichier-des-etablissements/20260512-091152/etalab-cs1100507-stock-20260512-0339.csv';
const EXTRACTION_DATE = '2026-05-04'; // date de l'extraction FINESS (champ datemaj géoloc)
const RETRIEVED = new Date().toISOString().slice(0, 10);

// --- Reprojection Lambert-93 (EPSG:2154) → WGS84 (lon/lat), formules IGN. ---
const E = 0.0818191910428158; // excentricité GRS80
const N = 0.725607765053267;
const C = 11754255.426096;
const XS = 700000.0;
const YS = 12655612.049876;
const LON0 = (3 * Math.PI) / 180;

function lambert93ToWgs84(x, y) {
  const dx = x - XS;
  const dy = y - YS;
  const R = Math.hypot(dx, dy);
  const gamma = Math.atan2(dx, -dy);
  const lon = LON0 + gamma / N;
  const latIso = (-1 / N) * Math.log(Math.abs(R / C));
  let phi = 2 * Math.atan(Math.exp(latIso)) - Math.PI / 2;
  for (let i = 0; i < 12; i++) {
    const s = E * Math.sin(phi);
    phi = 2 * Math.atan(Math.pow((1 + s) / (1 - s), E / 2) * Math.exp(latIso)) - Math.PI / 2;
  }
  return [(lon * 180) / Math.PI, (phi * 180) / Math.PI];
}

// --- Mise en forme lisible (la source est en MAJUSCULES abrégées). ---
const PARTICULES = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'et', 'au', 'aux', 'sur', 'sous', 'en']);
function titleCaseFr(str) {
  return (str || '')
    .toLowerCase()
    .split(/(\s+|-|')/)
    .map((tok, i) => {
      if (/^(\s+|-|')$/.test(tok)) return tok;
      if (i > 0 && PARTICULES.has(tok)) return tok;
      return tok.charAt(0).toUpperCase() + tok.slice(1);
    })
    .join('');
}

const TYPVOIE = {
  R: 'Rue', RUE: 'Rue', PL: 'Place', AV: 'Avenue', BD: 'Boulevard', BV: 'Boulevard', ALL: 'Allée',
  IMP: 'Impasse', CHE: 'Chemin', RTE: 'Route', QU: 'Quai', QUAI: 'Quai', CRS: 'Cours',
  PROM: 'Promenade', SQ: 'Square', ESP: 'Esplanade', PTE: 'Porte', PAS: 'Passage', MTE: 'Montée',
  DSC: 'Descente', GR: 'Grande rue', RPT: 'Rond-point', TRT: 'Traverse', CLOS: 'Clos',
  VLA: 'Villa', PRT: 'Parvis', CC: 'Centre commercial',
};

function formatAddress(numvoie, typvoie, voie) {
  const t = TYPVOIE[typvoie?.toUpperCase()] || typvoie || '';
  // Mise en casse sur la chaîne complète : les particules (de, du, la…) restent bas.
  return titleCaseFr([numvoie, t, voie].filter(Boolean).join(' ').trim());
}

// Catégories FINESS retenues → type affiché.
function soinType(libcateg) {
  const L = (libcateg || '').toLowerCase();
  if (L === "pharmacie d'officine") return 'Pharmacie';
  if (L.startsWith('centre de sant')) return 'Centre de santé';
  if (L === 'maison de santé (l.6223-3)') return 'Maison de santé';
  return null; // autres catégories exclues
}

async function main() {
  const rawPath = process.argv[2];
  if (!rawPath) {
    console.error('Usage : node scripts/build-soin.mjs <chemin-csv-FINESS-brut>');
    console.error(`Télécharger d'abord : ${SOURCE_URL}`);
    process.exit(1);
  }
  const text = await readFile(rawPath, 'utf-8');
  const lines = text.split('\n');

  const struct = new Map(); // nofinesset -> {name,type,address,commune}
  const coords = new Map(); // nofinesset -> [lon,lat]

  for (const line of lines) {
    if (line.startsWith('structureet;')) {
      const p = line.split(';');
      if (p[13] !== '31' || p[12] !== '555') continue; // Toulouse uniquement
      const type = soinType(p[19]);
      if (!type) continue;
      struct.set(p[1], {
        name: titleCaseFr(p[4] || p[3]),
        type,
        address: formatAddress(p[7], p[8], p[9]),
      });
    } else if (line.startsWith('geolocalisation;')) {
      const p = line.split(';');
      const x = parseFloat(p[2]);
      const y = parseFloat(p[3]);
      if (Number.isFinite(x) && Number.isFinite(y)) {
        const [lon, lat] = lambert93ToWgs84(x, y);
        coords.set(p[1], [Math.round(lon * 1e6) / 1e6, Math.round(lat * 1e6) / 1e6]);
      }
    }
  }

  const features = [];
  const rows = [['nofinesset', 'nom', 'type', 'adresse', 'lon', 'lat'].join(';')];
  for (const [id, s] of struct) {
    const c = coords.get(id);
    if (!c) continue; // sans coordonnées : inexploitable sur une carte
    // Garde-fou : coordonnées dans la zone toulousaine (évite une erreur de reprojection).
    if (c[0] < 1.0 || c[0] > 1.9 || c[1] < 43.3 || c[1] > 43.9) continue;
    features.push({
      type: 'Feature',
      properties: { id: `soin-${id}`, name: s.name, type: s.type, cat: 'soin', source: 'finess' },
      geometry: { type: 'Point', coordinates: c },
      // adresse dans properties aussi (lecture directe côté app)
    });
    features[features.length - 1].properties.address = s.address;
    rows.push([id, s.name, s.type, s.address, c[0], c[1]].join(';'));
  }

  // Tri stable par nom pour un diff lisible.
  features.sort((a, b) => a.properties.name.localeCompare(b.properties.name, 'fr'));

  const geojson = { type: 'FeatureCollection', features };
  const counts = features.reduce((m, f) => ((m[f.properties.type] = (m[f.properties.type] || 0) + 1), m), {});

  await mkdir(FINESS_DIR, { recursive: true });
  await mkdir(PROCESSED, { recursive: true });
  await mkdir(PUBLIC, { recursive: true });

  // Copie locale datée (sous-ensemble Toulouse « Se soigner »), versionnée.
  await writeFile(join(FINESS_DIR, `finess-toulouse-soin-${EXTRACTION_DATE}.csv`), rows.join('\n') + '\n');
  // GeoJSON servi au navigateur (source de vérité versionnée + copie publique).
  await writeFile(join(PROCESSED, 'soin.geojson'), JSON.stringify(geojson));
  await copyFile(join(PROCESSED, 'soin.geojson'), join(PUBLIC, 'soin.geojson'));

  // Provenance.
  const provenance = `# Source « Se soigner » — FINESS géolocalisé

- Jeu : FINESS Extraction du Fichier des établissements (géolocalisés), data.gouv.fr
- Fichier : etalab-cs1100507 (établissements géolocalisés)
- URL : ${SOURCE_URL}
- Date d'extraction FINESS : ${EXTRACTION_DATE}
- Téléchargé / traité le : ${RETRIEVED}
- Licence : Licence Ouverte (Etalab)
- Filtre : commune de Toulouse (dépt 31, code commune 555) ; catégories conservées :
  Pharmacie d'Officine, Centre de Santé, Maison de santé (L.6223-3).
- Reprojection : Lambert-93 (EPSG:2154) → WGS84 (formules IGN, scripts/build-soin.mjs).
- Le CSV brut (~48 Mo) n'est pas versionné : le re-télécharger depuis l'URL ci-dessus
  puis relancer \`node scripts/build-soin.mjs <csv>\`.
- FINESS ne fournit pas d'horaires : la fiche affiche « Horaires : à vérifier ».
  Aucun de ces lieux n'est noté ; aucune recherche « Se soigner » n'est journalisée.

Comptage (${EXTRACTION_DATE}) : ${JSON.stringify(counts)} — total ${features.length}.
`;
  await writeFile(join(FINESS_DIR, 'PROVENANCE.md'), provenance);

  console.log(`✓ Se soigner : ${features.length} lieux (${JSON.stringify(counts)})`);
  console.log(`  → data/processed/soin.geojson + public/data/soin.geojson`);
  console.log(`  → data/sources/finess/finess-toulouse-soin-${EXTRACTION_DATE}.csv`);
}

main().catch((e) => {
  console.error('Erreur:', e);
  process.exit(1);
});
