// Pipeline de données BLOOM — télécharge les jeux ouverts de Toulouse Métropole,
// conserve les originaux, puis produit des fichiers légers pour le navigateur et
// des statistiques calculées (jamais écrites à la main) pour le tableau de bord.
//
// Exécution : `npm run build:data`
// Les originaux vont dans data/sources/, les fichiers transformés dans
// data/processed/, et une copie servie au navigateur dans public/data/.
//
// `npm run build:data -- --depuis-sources` refait les fichiers à partir des
// originaux déjà gardés dans data/sources/, sans rien télécharger : les chiffres
// ne bougent que si les règles de ce fichier changent. Les métadonnées (titre,
// licence, date de récupération…) sont reprises du dernier sources-meta.json.
//
// Rien ici n'invente d'horaires, de gratuité, de calme ou de qualité nutritionnelle :
// on ne garde que les champs réellement présents dans la source.

import { writeFile, mkdir, copyFile, readdir, readFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const SOURCES = join(ROOT, 'data', 'sources');
const PROCESSED = join(ROOT, 'data', 'processed');
const PUBLIC = join(ROOT, 'public', 'data');

const API = 'https://data.toulouse-metropole.fr/api/explore/v2.1/catalog/datasets';

// Sans téléchargement : on repart des originaux gardés et des métadonnées connues.
const DEPUIS_SOURCES = process.argv.includes('--depuis-sources');
const ANCIENNES_METAS = DEPUIS_SOURCES
  ? JSON.parse(await readFile(join(PROCESSED, 'sources-meta.json'), 'utf8'))
  : [];
// Date de récupération : aujourd'hui, ou celle des originaux gardés.
const RETRIEVED = DEPUIS_SOURCES ? ANCIENNES_METAS[0].retrieved : new Date().toISOString().slice(0, 10);

// Un descripteur par jeu de données réellement exploité.
const DATASETS = [
  {
    key: 'installations-sportives',
    id: 'installations-sportives-de-la-ville-de-toulouse',
    categorie: 'bouger',
  },
  { key: 'espaces-verts', id: 'espaces-verts', categorie: 'souffler' },
  {
    key: 'fitness',
    id: 'site-communal-dimplantation-de-fitness',
    categorie: 'bouger',
  },
  {
    key: 'marches',
    id: 'marches-couverts-et-de-plein-vent',
    categorie: 'manger',
  },
];

const DAYS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];

// Marchés qui ne vendent pas à manger, d'après le champ « type » de la source :
// livres, brocantes, forains, fleurs, vente entre particuliers. Ils sont retirés
// de « Manger » (décision de l'équipe du 30/11/2026). Un marché sans type (le
// Capitole) est gardé : la source ne dit pas ce qu'il vend.
const MARCHES_NON_ALIMENTAIRES = [
  'Livres',
  'Brocante',
  'Brocante mensuelle',
  'Fleurs',
  'Forain',
  'Espace de vente destiné aux vendeurs non professionnels',
];

// Famille des « stations fitness » dans le jeu des installations sportives (2026).
// Sert à détecter les doublons avec le jeu « fitness » (2022), plus ancien.
const FITNESS_FAMILY = "Equipement d'activités de forme et de santé";
const DEDUP_DISTANCE_M = 150;

// Distance en mètres (équirectangulaire, suffisante à l'échelle d'une ville).
function distanceM(aLon, aLat, bLon, bLat) {
  const x = ((bLon - aLon) * Math.PI) / 180 * Math.cos(((aLat + bLat) / 2 * Math.PI) / 180);
  const y = ((bLat - aLat) * Math.PI) / 180;
  return Math.sqrt(x * x + y * y) * 6371000;
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} sur ${url}`);
  return res.json();
}

async function fetchMeta(ds) {
  const d = await fetchJson(`${API}/${ds.id}`);
  const m = d?.metas?.default ?? {};
  return {
    title: m.title ?? ds.id,
    license: m.license ?? null,
    modified: m.modified ?? null,
    publisher: m.publisher ?? null,
    records_count: m.records_count ?? null,
  };
}

// Extrait un point [lon, lat] propre depuis geo_point_2d (centroïde fourni par la source).
// On évite volontairement geo_shape (polygones lourds) pour ne pas charger le navigateur.
function pointOf(props) {
  const p = props.geo_point_2d;
  if (p && typeof p.lon === 'number' && typeof p.lat === 'number') return [p.lon, p.lat];
  return null;
}

const yesNo = (v) => {
  if (v == null) return null;
  const s = String(v).trim().toLowerCase();
  if (['oui', 'true', '1', 't'].includes(s)) return true;
  if (['non', 'false', '0', 'f'].includes(s)) return false;
  return null;
};

const clean = (v) => {
  if (v == null) return null;
  const s = String(v).trim();
  return s === '' ? null : s;
};

// Normalise une entité source en « lieu » minimal et homogène pour la carte/les fiches.
function normalize(ds, props, idx) {
  const coord = pointOf(props);
  if (!coord) return null; // sans position, pas de point sur la carte

  const base = {
    id: `${ds.key}-${idx}`,
    source: ds.key,
    cat: ds.categorie,
    coord,
  };

  if (ds.key === 'installations-sportives') {
    return {
      ...base,
      type: clean(props.famille_equipement) ?? 'Équipement sportif',
      name: clean(props.nom_installation) ?? clean(props.nom_equipement) ?? 'Installation sportive',
      equipement: clean(props.nom_equipement),
      address: clean(props.adresse),
      quartier: clean(props.quartier),
      acces_libre: yesNo(props.acces_libre),
      accessible_psh: yesNo(props.accessibilite_psh),
      gestionnaire: clean(props.nom_gestionnaire),
    };
  }
  if (ds.key === 'fitness') {
    return {
      ...base,
      type: 'Fitness / Street workout',
      name: clean(props.ins_nom) ?? clean(props.ins_complexe_nom) ?? 'Module de fitness',
      address: clean(props.ins_adresse),
      quartier: clean(props.quartier),
      acces_libre: yesNo(props.acces_libre),
      nb_equipements: props.ins_nb_equ ?? null,
      detail: clean(props.ins_detail_equ),
      horaires: clean(props.acces_public_horaires), // champ source, affiché tel quel si présent
    };
  }
  if (ds.key === 'espaces-verts') {
    return {
      ...base,
      type: 'Espace vert',
      name: clean(props.nom) ?? 'Espace vert',
      address: clean(props.adresse),
      quartier: clean(props.quartier),
      commune: clean(props.commune),
      date_maj: clean(props.date_maj),
    };
  }
  if (ds.key === 'marches') {
    // Dans la source, chaque champ jour (lundi…dimanche) contient l'horaire réel
    // quand le marché s'y tient, et null sinon. On déduit donc les jours de la
    // présence d'une valeur, et on conserve les horaires tels quels (non inventés).
    const horaires_jour = {};
    const jours = [];
    for (const d of DAYS) {
      const h = clean(props[d]);
      if (h) {
        const label = d[0].toUpperCase() + d.slice(1);
        jours.push(label);
        horaires_jour[label] = h;
      }
    }
    return {
      ...base,
      type: clean(props.type) ? `Marché (${clean(props.type)})` : 'Marché',
      name: clean(props.nom) ?? 'Marché',
      address: clean(props.adresse),
      code_postal: clean(props.code_postal),
      jours, // jours de tenue réels (déduits des champs source non vides)
      horaires_jour, // horaires réels par jour, issus de la source
      jours_texte: clean(props.jours_de_tenue),
      // Le champ « infobulle » de la source n'est pas repris : c'est du HTML, et
      // BLOOM ne l'affiche nulle part (contrôle des données importées, 30/11/2026).
    };
  }
  return base;
}

// --- Statistiques calculées à partir des données réelles (pour le tableau de bord) ---

function countBy(items, keyFn) {
  const m = new Map();
  for (const it of items) {
    const k = keyFn(it);
    if (k == null) continue;
    m.set(k, (m.get(k) ?? 0) + 1);
  }
  return m;
}

function topEntries(map, n) {
  return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
}

function buildStats(byKey, dedup) {
  const sport = byKey['installations-sportives'];
  const verts = byKey['espaces-verts'];
  const marches = byKey['marches'];
  const fitness = byKey['fitness'];

  // 1. Équipements sportifs par famille
  const famille = topEntries(countBy(sport, (x) => x.type), 10);

  // 2. Accès libre vs réservé (installations + fitness qui portent le champ)
  const avecAcces = [...sport, ...fitness].filter((x) => x.acces_libre !== null);
  const libre = avecAcces.filter((x) => x.acces_libre === true).length;
  const reserve = avecAcces.filter((x) => x.acces_libre === false).length;

  // 3. Espaces verts par quartier (où souffler)
  const vertsQuartier = topEntries(countBy(verts, (x) => x.quartier), 12);

  // 4. Marchés par jour de tenue (jours réels)
  const parJour = DAYS.map((d) => {
    const label = d[0].toUpperCase() + d.slice(1);
    return [label, marches.filter((m) => m.jours.includes(label)).length];
  });

  // 5. Accessibilité PSH des installations sportives
  const avecPsh = sport.filter((x) => x.accessible_psh !== null);
  const pshOui = avecPsh.filter((x) => x.accessible_psh === true).length;
  const pshNon = avecPsh.filter((x) => x.accessible_psh === false).length;

  return {
    generated_at: RETRIEVED,
    dedup, // traçabilité du dédoublonnage fitness/installations
    totaux: {
      bouger: sport.length + fitness.length, // fitness déjà dédoublonné
      souffler: verts.length,
      manger: marches.length,
    },
    equipements_par_famille: {
      labels: famille.map((e) => e[0]),
      values: famille.map((e) => e[1]),
    },
    acces_libre: { libre, reserve, total: avecAcces.length },
    verts_par_quartier: {
      labels: vertsQuartier.map((e) => e[0]),
      values: vertsQuartier.map((e) => e[1]),
    },
    marches_par_jour: {
      labels: parJour.map((e) => e[0]),
      values: parJour.map((e) => e[1]),
    },
    accessibilite_psh: { oui: pshOui, non: pshNon, total: avecPsh.length },
  };
}

async function main() {
  for (const d of [SOURCES, PROCESSED, PUBLIC]) await mkdir(d, { recursive: true });

  const byKey = {};
  const sourcesMeta = [];
  let sitesSportifs = 0;

  for (const ds of DATASETS) {
    process.stdout.write(`→ ${ds.key} … `);
    let geo;
    let meta;
    if (DEPUIS_SOURCES) {
      // Original gardé lors du dernier téléchargement, et ses métadonnées
      geo = JSON.parse(await readFile(join(SOURCES, `${ds.key}.geojson`), 'utf8'));
      const ancienne = ANCIENNES_METAS.find((m) => m.key === ds.key);
      meta = { ...ancienne, records_count: ancienne.records_source };
    } else {
      [geo, meta] = await Promise.all([fetchJson(`${API}/${ds.id}/exports/geojson`), fetchMeta(ds)]);
      // Original conservé tel quel.
      await writeFile(join(SOURCES, `${ds.key}.geojson`), JSON.stringify(geo));
    }

    const items = [];
    let nonAlimentaires = 0; // marchés retirés de « Manger »
    geo.features.forEach((f, i) => {
      if (ds.key === 'marches' && MARCHES_NON_ALIMENTAIRES.includes(clean(f.properties?.type))) {
        nonAlimentaires += 1;
        return; // les autres lieux gardent leur identifiant (numéro dans la source)
      }
      const n = normalize(ds, f.properties, i);
      if (n) items.push(n);
    });
    byKey[ds.key] = items;

    // Les enregistrements sportifs sont des ÉQUIPEMENTS, pas des lieux distincts.
    // La source ne fournit PAS d'identifiant stable d'installation : on regroupe donc
    // par `nom_installation` (un nom, pas un identifiant). Le résultat est une
    // APPROXIMATION du nombre de sites, à ne pas présenter comme certain.
    if (ds.key === 'installations-sportives') {
      sitesSportifs = new Set(
        geo.features.map((f) => f.properties?.nom_installation).filter(Boolean),
      ).size;
    }

    sourcesMeta.push({
      key: ds.key,
      categorie: ds.categorie,
      dataset_id: ds.id,
      url: `https://data.toulouse-metropole.fr/explore/dataset/${ds.id}/`,
      title: meta.title,
      license: meta.license,
      modified: meta.modified,
      publisher: meta.publisher,
      records_source: meta.records_count ?? geo.features.length,
      records_geolocalises: items.length,
      retrieved: RETRIEVED,
      ...(nonAlimentaires ? { non_alimentaires_exclus: nonAlimentaires } : {}),
    });

    console.log(
      `${items.length} lieux géolocalisés (sur ${geo.features.length})` +
        (nonAlimentaires ? `, ${nonAlimentaires} marchés non alimentaires retirés` : ''),
    );
  }

  // --- Déduplication fitness vs installations sportives ---
  // Le jeu « fitness » (2022) recoupe largement les « stations fitness » déjà présentes
  // dans les installations sportives (2026). On exclut de la carte et des comptes tout
  // site fitness situé à moins de 150 m d'une station fitness des installations, pour ne
  // pas compter deux fois le même équipement. Les sites fitness réellement distincts sont
  // conservés. L'original complet reste dans data/sources/.
  const stationsFitness = byKey['installations-sportives'].filter(
    (x) => x.type === FITNESS_FAMILY,
  );
  const fitnessUnique = [];
  let fitnessDoublons = 0;
  for (const f of byKey['fitness']) {
    const [lon, lat] = f.coord;
    const estDoublon = stationsFitness.some(
      (s) => distanceM(lon, lat, s.coord[0], s.coord[1]) < DEDUP_DISTANCE_M,
    );
    if (estDoublon) fitnessDoublons += 1;
    else fitnessUnique.push(f);
  }
  byKey['fitness'] = fitnessUnique;
  const dedup = {
    fitness_source: fitnessDoublons + fitnessUnique.length,
    fitness_doublons_exclus: fitnessDoublons,
    fitness_uniques_conserves: fitnessUnique.length,
    seuil_m: DEDUP_DISTANCE_M,
  };
  console.log(
    `→ dédoublonnage fitness : ${fitnessDoublons} doublon(s) exclu(s), ${fitnessUnique.length} unique(s) conservé(s)`,
  );

  // Met à jour le compte géolocalisé du jeu fitness dans les métadonnées (après dédoublonnage).
  const metaFitness = sourcesMeta.find((m) => m.key === 'fitness');
  if (metaFitness) {
    metaFitness.records_geolocalises = fitnessUnique.length;
    metaFitness.doublons_exclus = fitnessDoublons;
  }

  // GeoJSON léger combiné (points uniquement) pour la carte et les listes.
  const all = Object.values(byKey).flat();
  const lieux = {
    type: 'FeatureCollection',
    features: all.map((it) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: it.coord },
      properties: (({ coord, ...rest }) => rest)(it),
    })),
  };

  const stats = buildStats(byKey, dedup);
  // Périmètre sportif : équipements (certain) vs regroupement par nom (approché).
  stats.sport_perimetre = {
    equipements: byKey['installations-sportives'].length + byKey['fitness'].length,
    noms_installations_distincts: sitesSportifs,
    // La source n'a pas d'identifiant d'installation : ce nombre est une approximation
    // (regroupement par nom), à ne pas présenter comme un décompte certain de sites.
    installations_methode: 'regroupement par nom_installation (pas d’identifiant stable dans la source)',
    certain: false,
  };

  await writeFile(join(PROCESSED, 'lieux.geojson'), JSON.stringify(lieux));
  await writeFile(join(PROCESSED, 'stats.json'), JSON.stringify(stats, null, 2));
  await writeFile(join(PROCESSED, 'sources-meta.json'), JSON.stringify(sourcesMeta, null, 2));

  // Copie servie au navigateur (public/data est généré, voir .gitignore).
  for (const f of await readdir(PROCESSED)) {
    await copyFile(join(PROCESSED, f), join(PUBLIC, f));
  }

  console.log(`\n✓ ${all.length} lieux au total.`);
  console.log(`✓ data/processed/ et public/data/ à jour (récupéré le ${RETRIEVED}).`);
}

main().catch((e) => {
  console.error('Échec du pipeline :', e.message);
  process.exit(1);
});
