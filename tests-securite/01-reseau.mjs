// Test 1 — Réseau (walkthrough, test n° 1 ; menaces « API de cartographie » et
// « Données externes »). On liste tous les domaines appelés par l'app et le site,
// au chargement des écrans puis pendant un itinéraire (et la Boucle de l'app,
// puis la Boucle avec escale, ajoutée le 02/12/2026 : jusqu'à 3 demandes).
// Attendu (décision cyber du 30/11) : seulement OpenFreeMap / OpenStreetMap, le
// service d'itinéraire et les données Toulouse.

import { readFileSync } from 'node:fs';
import { LIEU_TEST, URL_APP, URL_WEB, aller, appDejaOuverte, domaine, fichiersJs, ouvrirPage } from './outils.mjs';

const TEST = '1. Réseau';

// Domaines attendus, et pourquoi
const ATTENDUS = {
  localhost: 'fichiers de l’app ou du site (copie locale des données Toulouse comprise)',
  'tiles.openfreemap.org': 'fond de carte OpenFreeMap (tuiles, styles, polices)',
  'routing.openstreetmap.de': 'service d’itinéraire OSRM de FOSSGIS',
};
const estAttendu = (hote) => hote.startsWith('localhost') || hote in ATTENDUS;

const ECRANS_APP = [
  '/carte', '/carte/recherche', '/se-soigner', '/aide', '/ma-bloom', '/exercices', '/exercices/respirer',
  '/exercices/bulles', '/exercices/ancrage', '/moi', '/moi/semaine', '/activites', '/parametres',
  '/parametres/donnees', '/parametres/confidentialite', '/parametres/ville', '/sources',
];
const ECRANS_WEB = [
  '/', '/explorer', `/lieu/${LIEU_TEST}`, '/se-soigner', '/donnees', '/activites', '/infos',
  '/confidentialite', '/credits-photos', '/parametres', '/connexion', '/partenaire',
];

// Compte les requêtes par domaine
function parDomaine(requetes) {
  const compte = {};
  for (const r of requetes) {
    if (r.url.startsWith('data:') || r.url.startsWith('blob:')) continue;
    const hote = domaine(r.url);
    compte[hote] = (compte[hote] ?? 0) + 1;
  }
  return compte;
}

function noterDomaines(rapport, projet, moment, requetes) {
  const compte = parDomaine(requetes);
  const inattendus = Object.keys(compte).filter((h) => !estAttendu(h));
  const liste = Object.entries(compte)
    .map(([h, n]) => `${h} (${n})`)
    .join(', ');
  rapport.verifier(TEST, projet, `${moment} : seulement des domaines attendus`, inattendus.length === 0, liste);
  return compte;
}

export default async function reseau({ navigateur, rapport, resume, dossiers }) {
  resume.domaines = {};

  // ---------- App ----------
  {
    const page = await ouvrirPage(navigateur, { avantChargement: appDejaOuverte });
    await aller(page, URL_APP + '/', 1500);
    for (const ecran of ECRANS_APP) await aller(page, URL_APP + ecran, 1200);
    resume.domaines.appChargement = noterDomaines(rapport, 'app', 'chargement des écrans', page.requetes);

    // Pendant un itinéraire (« Y aller ») puis une Boucle
    page.requetes.length = 0;
    await aller(page, `${URL_APP}/carte?route=${LIEU_TEST}`, 4000);
    await aller(page, `${URL_APP}/carte?boucle=1`, 4000);
    resume.domaines.appItineraire = noterDomaines(rapport, 'app', 'itinéraire et Boucle', page.requetes);
    const versItineraire = page.requetes.filter((r) => domaine(r.url) === 'routing.openstreetmap.de');
    rapport.verifier(TEST, 'app', 'une seule demande au service d’itinéraire par trajet (2 trajets : 2 demandes)', versItineraire.length === 2, versItineraire.map((r) => r.url).join(' | '));
    rapport.verifier(TEST, 'app', 'aucune requête vers data.toulouse-metropole.fr (données livrées avec l’app)', !page.requetes.some((r) => domaine(r.url).includes('toulouse')));

    // Boucle avec escale (un parc, 45 min) : 1 à 3 demandes au service d'itinéraire,
    // une seconde d'écart au moins (règle du service), chacune départ → escale → départ
    page.requetes.length = 0;
    await aller(page, `${URL_APP}/carte?boucle=1&escale=parc&duree=45`, 9000);
    resume.domaines.appEscale = noterDomaines(rapport, 'app', 'boucle avec escale', page.requetes);
    const versEscale = page.requetes.filter((r) => domaine(r.url) === 'routing.openstreetmap.de');
    const ecarts = versEscale.slice(1).map((r, i) => r.quand - versEscale[i].quand);
    rapport.verifier(
      TEST,
      'app',
      'boucle avec escale : 1 à 3 demandes au service d’itinéraire, une seconde d’écart au moins',
      versEscale.length >= 1 && versEscale.length <= 3 && ecarts.every((e) => e >= 950),
      `${versEscale.length} demande(s), écarts : ${ecarts.join(', ') || '-'} ms`,
    );
    const points = versEscale.map((r) => r.url.split('/foot/')[1]?.split('?')[0].split(';') ?? []);
    rapport.verifier(
      TEST,
      'app',
      'boucle avec escale : chaque demande ne contient que le départ, l’escale et le retour au départ',
      points.length > 0 && points.every((p) => p.length === 3 && p[0] === p[2]),
      points.map((p) => p.join(';')).join(' | '),
    );
    await page.context().close();
  }

  // ---------- Site ----------
  {
    const page = await ouvrirPage(navigateur, { largeur: 1280, hauteur: 900 });
    for (const ecran of ECRANS_WEB) await aller(page, URL_WEB + ecran, 1200);
    resume.domaines.webChargement = noterDomaines(rapport, 'site', 'chargement des pages', page.requetes);

    // Itinéraire : le site ne calcule rien ; on regarde ce que contient le lien
    page.requetes.length = 0;
    await aller(page, `${URL_WEB}/lieu/${LIEU_TEST}/itineraire`, 2500);
    const champ = page.locator('#depart').first();
    if (await champ.isVisible()) await champ.fill('Place du Capitole');
    const lien = page.getByRole('link', { name: 'Ouvrir sur OpenStreetMap' }).first();
    const href = (await lien.count()) ? await lien.getAttribute('href') : '';
    resume.domaines.webItineraire = noterDomaines(rapport, 'site', 'page Itinéraire (avant de toucher le lien)', page.requetes);
    rapport.noter(
      TEST,
      'site',
      'lien « Ouvrir sur OpenStreetMap » : départ et arrivée partent chez OpenStreetMap quand on le touche',
      href.includes('from=') && href.includes('to=') ? 'OK' : 'ÉCHEC',
      href,
    );
    rapport.verifier(TEST, 'site', 'aucune requête vers data.toulouse-metropole.fr (copie datée servie par le site)', !page.requetes.some((r) => domaine(r.url).includes('toulouse')));
    await page.context().close();
  }

  // Le lien vers Plans (Apple) ou l'app de cartes Android ne se voit que sur
  // téléphone : on le cherche dans le code compilé de l'app.
  const compile = fichiersJs(dossiers.app).map((f) => readFileSync(f, 'utf8')).join('\n');
  rapport.verifier(TEST, 'app', 'plus aucun lien vers Plans (maps.apple.com) ni « geo: » dans le code compilé', !compile.includes('maps.apple.com') && !compile.includes('`geo:'));
  resume.attendus = ATTENDUS;
}
