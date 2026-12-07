// Test 6 — Données externes (menaces « Données externes compromises » et
// « Manipulation des données » ; point d'entrée « liaison avec data.gouv.fr »).
// 1. Les fichiers Toulouse livrés sont-ils propres (format, champs attendus) ?
// 2. Le code contrôle-t-il ces fichiers quand il les lit ?
// 3. Un fichier cassé ou piégé fait-il planter l'app ou le site ?

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { APP, URL_APP, URL_WEB, WEB, aller, appDejaOuverte, ouvrirPage } from './outils.mjs';

const TEST = '6. Données externes';

// Toulouse Métropole tient largement dans ce cadre (longitude, latitude)
const CADRE = { lonMin: 1.1, lonMax: 1.8, latMin: 43.4, latMax: 43.8 };
const CATEGORIES = { 'lieux.geojson': ['bouger', 'souffler', 'manger'], 'soin.geojson': ['soin'] };

// 1. Contrôle d'un fichier GeoJSON livré
function controlerFichier(chemin) {
  const nom = path.basename(chemin);
  const anomalies = [];
  let donnees;
  try {
    donnees = JSON.parse(readFileSync(chemin, 'utf8'));
  } catch (e) {
    return { nom, total: 0, anomalies: [`JSON illisible : ${e.message}`] };
  }
  if (donnees.type !== 'FeatureCollection' || !Array.isArray(donnees.features)) anomalies.push('pas une FeatureCollection');
  const ids = new Set();
  for (const f of donnees.features ?? []) {
    const p = f.properties ?? {};
    const c = f.geometry?.coordinates;
    if (f.geometry?.type !== 'Point' || !Array.isArray(c) || !Number.isFinite(c[0]) || !Number.isFinite(c[1])) anomalies.push(`${p.id} : géométrie illisible`);
    else if (c[0] < CADRE.lonMin || c[0] > CADRE.lonMax || c[1] < CADRE.latMin || c[1] > CADRE.latMax) anomalies.push(`${p.id} : hors de Toulouse (${c})`);
    if (!p.id || ids.has(p.id)) anomalies.push(`identifiant absent ou en double : ${p.id}`);
    ids.add(p.id);
    if (!p.name || typeof p.name !== 'string') anomalies.push(`${p.id} : nom absent`);
    if (!CATEGORIES[nom]?.includes(p.cat)) anomalies.push(`${p.id} : catégorie inattendue « ${p.cat} »`);
    for (const [cle, v] of Object.entries(p)) {
      if (typeof v === 'string' && /<\s*[a-z!/]/i.test(v)) anomalies.push(`${p.id} : HTML dans « ${cle} »`);
    }
  }
  return { nom, total: donnees.features?.length ?? 0, anomalies };
}

// Le nom d'un champ apparaît-il dans le code source (hors fichiers de données) ?
function utiliseDansLeCode(projet, champ) {
  try {
    execFileSync('grep', ['-rq', '--include=*.js', '--include=*.jsx', '--include=*.mjs', champ, path.join(projet, 'src')]);
    return true;
  } catch {
    return false;
  }
}

const empreinte = (chemin) => createHash('sha256').update(readFileSync(chemin)).digest('hex');

// Fichiers piégés envoyés à la place des vrais, pendant le chargement
const PIEGES = [
  ['JSON illisible', '{ pas du json'],
  ['pas de liste de lieux', '{"type":"FeatureCollection","features":"texte"}'],
  ['lieu sans géométrie', '{"type":"FeatureCollection","features":[{"type":"Feature","properties":{"id":"x","name":"X","cat":"bouger"},"geometry":null}]}'],
  ['fichier vide', ''],
  [
    'lieu piégé (hors de Toulouse, HTML, catégorie inconnue)',
    JSON.stringify({
      type: 'FeatureCollection',
      features: [
        { type: 'Feature', properties: { id: 'piege', name: 'PIEGE <img src=x onerror="window.__xss=1">', cat: 'inconnue', acces_libre: true }, geometry: { type: 'Point', coordinates: [2.3522, 48.8566] } },
        { type: 'Feature', properties: { id: 'piege2', name: 'PIEGE coordonnées texte', cat: 'bouger' }, geometry: { type: 'Point', coordinates: ['1.44', 'abc'] } },
      ],
    }),
  ],
];

async function essayerPiege(navigateur, projet, base, ecran, motifUrl, corps, avantChargement) {
  const page = await ouvrirPage(navigateur, { largeur: projet === 'site' ? 1280 : 390, hauteur: 844, avantChargement });
  await page.route(motifUrl, (route) => route.fulfill({ status: 200, contentType: 'application/json', body: corps }));
  await aller(page, base + ecran, 2500);
  const texte = (await page.locator('body').innerText()).trim();
  // Le lieu piégé est-il accepté ? On cherche « PIEGE », puis un morceau de son nom
  // qui n'est pas dans la recherche (la page peut répéter le mot cherché).
  const nomDuPiege = (t) => t.includes('coordonnées texte') || t.includes('onerror=');
  let accepte = nomDuPiege(texte);
  const champ = page.locator(projet === 'site' ? '#recherche-lieu' : 'input').first();
  if (corps.includes('PIEGE') && (await champ.count())) {
    await champ.fill('PIEGE');
    await page.waitForTimeout(800);
    accepte = nomDuPiege(await page.locator('body').innerText());
  }
  const resultat = {
    erreurs: page.erreurs,
    vide: texte.length === 0,
    execute: await page.evaluate(() => window.__xss === 1),
    accepte,
  };
  await page.context().close();
  return resultat;
}

export default async function donneesExternes({ navigateur, rapport }) {
  // 1. Les fichiers livrés
  const livres = [
    ['app', path.join(APP, 'src/data/lieux.geojson')],
    ['app', path.join(APP, 'src/data/soin.geojson')],
    ['site', path.join(WEB, 'public/data/lieux.geojson')],
    ['site', path.join(WEB, 'public/data/soin.geojson')],
  ];
  for (const [projet, chemin] of livres) {
    const { nom, total, anomalies } = controlerFichier(chemin);
    // Les champs qui contiennent du HTML : sont-ils affichés quelque part ?
    const champsHtml = [...new Set(anomalies.map((a) => a.match(/HTML dans « (.+) »/)?.[1]).filter(Boolean))];
    const usages = champsHtml.map((champ) => `« ${champ} » utilisé dans src/ : ${utiliseDansLeCode(projet === 'app' ? APP : WEB, champ) ? 'oui' : 'non (jamais affiché)'}`);
    rapport.verifier(TEST, projet, `${nom} (${total} lieux) : format, coordonnées dans Toulouse, champs attendus, pas de HTML`, anomalies.length === 0, `${anomalies.length} anomalie(s) : ${anomalies.slice(0, 3).join(' | ')}${usages.length ? ` · ${usages.join(' · ')}` : ''}`);
  }
  for (const nom of ['lieux.geojson', 'soin.geojson', 'stats.json', 'sources-meta.json']) {
    const pareil = empreinte(path.join(APP, 'src/data', nom)) === empreinte(path.join(WEB, 'public/data', nom));
    rapport.verifier(TEST, 'app et site', `${nom} : même fichier dans l’app et le site`, pareil);
  }

  // 2. Contrôle à la lecture, d'après le code
  const lectureApp = readFileSync(path.join(APP, 'src/data/chargement.js'), 'utf8');
  const lectureWeb = readFileSync(path.join(WEB, 'src/data/chargement.js'), 'utf8');
  const controle = (code) => /isFinite|typeof|Array\.isArray|valide/i.test(code);
  const sansControle = 'aucun contrôle des champs ni des coordonnées : le fichier est lu tel quel';
  rapport.noter(TEST, 'app', 'le code contrôle le format des lieux à la lecture (src/data/chargement.js)', controle(lectureApp) ? 'OK' : 'ÉCHEC', controle(lectureApp) ? '' : sansControle);
  rapport.noter(TEST, 'site', 'le code contrôle le format des lieux à la lecture (src/data/chargement.js)', controle(lectureWeb) ? 'OK' : 'ÉCHEC', controle(lectureWeb) ? '' : sansControle);
  rapport.noter(TEST, 'site', 'contrôle à l’import (scripts/build-data.mjs)', 'NON TESTÉ', 'le script n’a pas été lancé : il télécharge les jeux de Toulouse et réécrit public/data. Lecture du code : il écarte les lieux sans coordonnées, sans autre contrôle de format');

  // 3. Fichiers cassés ou piégés pendant le chargement
  for (const [nom, corps] of PIEGES) {
    const app = await essayerPiege(navigateur, 'app', URL_APP, '/carte/recherche', '**/lieux*.geojson', corps, appDejaOuverte);
    const appOk = app.erreurs.length === 0 && !app.vide && !app.execute;
    rapport.verifier(TEST, 'app', `fichier « ${nom} » : l’app ne plante pas, rien ne s’exécute`, appOk, app.erreurs.join(' | '));
    if (corps.includes('PIEGE')) rapport.noter(TEST, 'app', 'lieu hors de Toulouse, catégorie inconnue, coordonnées en texte : rejeté', app.accepte ? 'ÉCHEC' : 'OK', app.accepte ? 'le lieu piégé est accepté et affiché (comme du texte)' : '');

    const web = await essayerPiege(navigateur, 'site', URL_WEB, '/explorer', '**/data/lieux.geojson', corps);
    const webOk = web.erreurs.length === 0 && !web.vide && !web.execute;
    rapport.verifier(TEST, 'site', `fichier « ${nom} » : le site ne plante pas, rien ne s’exécute`, webOk, web.erreurs.join(' | '));
    if (corps.includes('PIEGE')) rapport.noter(TEST, 'site', 'lieu hors de Toulouse, catégorie inconnue, coordonnées en texte : rejeté', web.accepte ? 'ÉCHEC' : 'OK', web.accepte ? 'le lieu piégé est accepté et affiché (comme du texte)' : '');
  }
  rapport.noter(TEST, 'app et site', 'stats.json et sources-meta.json', 'N/A', 'app : intégrés au code compilé, ils ne sont pas lus pendant l’exécution ; site : lus avec une valeur par défaut s’ils manquent');
}
