// Test 2 — XSS (walkthrough, test n° 2 ; menace « Injection SQL » pour la partie
// texte). On tape des chaînes classiques dans tous les champs texte de l'app et
// du site, et dans les paramètres d'adresse. Attendu : affiché comme du texte,
// jamais exécuté. Il n'y a ni serveur ni base : l'injection SQL est notée N/A.

import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { LIEU_TEST, RACINE, URL_APP, URL_WEB, aller, appDejaOuverte, ouvrirPage, seConnecter } from './outils.mjs';

const TEST = '2. XSS';

// Chaque chaîne met window.__xss à 1 si elle s'exécute.
export const CHARGES = [
  '<script>window.__xss=1</script>',
  '<img src=x onerror="window.__xss=1">',
  '"><svg onload="window.__xss=1">',
  '<iframe srcdoc="<script>parent.__xss=1</script>"></iframe>',
  "' OR '1'='1' --",
];
const CHARGE = CHARGES.join(' ');
const LIEN_PIEGE = 'javascript:window.__xss=1';

// Après une action : rien ne s'est exécuté, aucune alerte, aucun élément injecté.
async function propre(page) {
  const etat = await page.evaluate(() => ({
    xss: window.__xss === 1,
    injectes: document.querySelectorAll('img[src="x"], svg[onload], iframe[srcdoc]').length,
  }));
  return !etat.xss && etat.injectes === 0 && page.alertes.length === 0;
}
const afficheEnTexte = async (page, morceau) => (await page.locator('body').innerText()).includes(morceau);

// Une petite image SVG avec du script, pour la photo de profil
const SVG_PIEGE = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" onload="window.__xss=1"><script>window.__xss=1</script><rect width="10" height="10"/></svg>',
);

export default async function xss({ navigateur, rapport }) {
  // ---------- App ----------
  {
    const page = await ouvrirPage(navigateur, { avantChargement: appDejaOuverte });

    // Recherche (A50)
    await aller(page, URL_APP + '/carte/recherche', 1500);
    await page.locator('input').first().fill(CHARGE);
    await page.waitForTimeout(800);
    rapport.verifier(TEST, 'app', 'Recherche (A50) : rien ne s’exécute', await propre(page));

    // Bilan (A30) : trois touches, plus aucun champ texte libre depuis le 30/11/2026 au soir
    rapport.noter(TEST, 'app', 'Bilan (A30) : aucun champ texte libre (trois touches)', 'N/A', 'le mot libre a été retiré avec le bilan en trois touches');

    // Compte (A36) : pseudo piégé, puis message et nom de groupe piégés (vague 3)
    await aller(page, URL_APP + '/compte', 1200);
    await page.getByRole('button', { name: 'Créer un compte' }).click().catch(() => {});
    await page.getByLabel('E-mail').fill('xss@exemple.fr').catch(() => {});
    await page.getByLabel('Pseudo').fill(CHARGE).catch(() => {});
    await page.getByLabel('Mot de passe').fill('mot-de-passe-xss-31').catch(() => {});
    await page.getByRole('button', { name: 'Créer mon compte' }).click().catch(() => {});
    await page.waitForTimeout(2500);
    rapport.verifier(TEST, 'app', 'Compte (A36) : un pseudo piégé ne s’exécute pas', await propre(page));
    await aller(page, URL_APP + '/groupes/gr-pause-compans', 1500);
    await page.getByPlaceholder('Écrire au groupe…').fill(CHARGE).catch(() => {});
    await page.getByRole('button', { name: 'Envoyer' }).click().catch(() => {});
    await page.waitForTimeout(1200);
    rapport.verifier(TEST, 'app', 'Discussion de groupe (A61) : le message s’affiche comme du texte, rien ne s’exécute', (await propre(page)) && (await afficheEnTexte(page, '<script>window.__xss=1</script>')));
    await aller(page, URL_APP + '/groupes/creer', 1200);
    await page.getByLabel('Nom du groupe').fill(CHARGE).catch(() => {});
    await page.getByRole('button', { name: 'Créer le groupe' }).click().catch(() => {});
    await page.waitForTimeout(1500);
    rapport.verifier(TEST, 'app', 'Créer un groupe (A62) : un nom piégé ne s’exécute pas', await propre(page));

    // Espace coach : créer un événement. Vraie connexion avec le compte coach
    // (depuis le 01/12/2026, une session écrite à la main n'ouvre plus rien).
    if (await seConnecter(page, 'app', 'partenaire')) {
      await aller(page, URL_APP + '/coach/creer', 1500);
      await page.getByRole('textbox', { name: 'Titre' }).fill(CHARGE).catch(() => {});
      await page.getByRole('textbox', { name: 'Lieu' }).fill('jardin des pl').catch(() => {});
      await page.waitForTimeout(400);
      await page.locator('.creer__resultats .ligne').first().click().catch(() => {});
      await page.getByRole('textbox', { name: 'Description' }).fill(CHARGE).catch(() => {});
      await page.getByRole('button', { name: 'Publier l’événement' }).click().catch(() => {});
      await page.waitForTimeout(2000);
      rapport.verifier(TEST, 'app', 'Créer un événement (coach) : la page de l’activité affiche le texte, rien ne s’exécute', (await propre(page)) && (await afficheEnTexte(page, '<script>window.__xss=1</script>')));
      await aller(page, URL_APP + '/activites', 1500);
      rapport.verifier(TEST, 'app', 'Activités : l’événement piégé est listé comme du texte', await propre(page));
    } else {
      rapport.noter(TEST, 'app', 'Créer un événement (coach)', 'NON TESTÉ', 'mot de passe du coach non fourni (BLOOM_MDP_PARTENAIRE)');
    }

    // Photo de profil (A32b) : une image SVG avec du script
    await aller(page, URL_APP + '/moi/photo', 1200);
    const fichier = page.locator('input[type="file"]').last();
    if (await fichier.count()) {
      await fichier.setInputFiles({ name: 'piege.svg', mimeType: 'image/svg+xml', buffer: SVG_PIEGE });
      await page.waitForTimeout(2000);
      await aller(page, URL_APP + '/moi', 1200);
      const photo = await page.evaluate(() => JSON.parse(localStorage.getItem('bloom.profil') ?? '{}').photo ?? '');
      rapport.verifier(TEST, 'app', 'Photo de profil : une image SVG piégée ne s’exécute pas', await propre(page), photo ? `gardée en ${photo.slice(0, 22)}…` : 'refusée (rien de gardé)');
    }

    // « Ce qui te pèse » (A09) : des choix, aucun champ texte
    await aller(page, URL_APP + '/bienvenue/ce-qui-pese', 1200);
    const champs = await page.locator('input[type="text"], input:not([type]), textarea').count();
    rapport.noter(TEST, 'app', '« Ce qui te pèse » (A09) : aucun champ texte libre (choix seulement)', champs === 0 ? 'N/A' : 'ÉCHEC', `${champs} champ(s) texte`);

    // Paramètres d'adresse
    const p = encodeURIComponent(CHARGE);
    for (const chemin of [
      `/carte?lieu=${p}`,
      `/carte?route=${p}`,
      `/carte?filtre=${p}`,
      `/exercices/respirer?type=${p}&decor=${p}&duree=${p}`,
      `/arrivee/${p}`,
      `/soin/${p}`,
      `/exercices/${p}`,
      `/activites/${p}`,
      `/groupes/${p}`,
      `/compte?retour=${p}`,
    ]) {
      await aller(page, URL_APP + chemin, 1200);
      rapport.verifier(TEST, 'app', `adresse ${decodeURIComponent(chemin).slice(0, 40)}… : rien ne s’exécute`, (await propre(page)) && page.erreurs.length === 0, page.erreurs.join(' | '));
    }
    await page.context().close();
  }

  // ---------- Site ----------
  {
    const page = await ouvrirPage(navigateur, { largeur: 1280, hauteur: 900 });

    // Recherche (Explorer)
    await aller(page, URL_WEB + '/explorer', 1500);
    await page.locator('#recherche-lieu').fill(CHARGE);
    await page.waitForTimeout(800);
    rapport.verifier(TEST, 'site', 'Recherche (Explorer) : rien ne s’exécute', await propre(page));

    // Connexion : e-mail et mot de passe
    await aller(page, URL_WEB + '/connexion', 1200);
    await page.fill('#connexion-email', CHARGE);
    await page.fill('#connexion-mdp', CHARGE);
    await page.getByRole('button', { name: 'Se connecter' }).click();
    await page.waitForTimeout(800);
    const session = await page.evaluate(() => localStorage.getItem('bloom.session'));
    rapport.verifier(TEST, 'site', 'Connexion : refusée, rien ne s’exécute, rien n’est gardé', (await propre(page)) && session === null && (await afficheEnTexte(page, 'E-mail ou mot de passe incorrect.')));

    // Itinéraire : le point de départ tapé
    await aller(page, `${URL_WEB}/lieu/${LIEU_TEST}/itineraire`, 2000);
    for (const saisie of [CHARGE, LIEN_PIEGE]) {
      await page.locator('#depart').first().fill(saisie);
      await page.waitForTimeout(400);
      const href = (await page.getByRole('link', { name: 'Ouvrir sur OpenStreetMap' }).first().getAttribute('href')) ?? '';
      rapport.verifier(TEST, 'site', `Itinéraire, départ « ${saisie.slice(0, 20)}… » : lien toujours vers openstreetmap.org, texte encodé`, (await propre(page)) && href.startsWith('https://www.openstreetmap.org/directions?') && !href.includes('<'), href.slice(0, 120));
    }

    // Espace partenaire : créer un événement (aperçu en direct). Vraie connexion
    // avec le compte coach (une session écrite à la main n'ouvre plus rien).
    if (await seConnecter(page, 'site', 'partenaire')) {
      await aller(page, URL_WEB + '/partenaire/creer', 1500);
      // (l'heure est un sélecteur d'heure depuis le 30/11/2026 au soir : on n'y tape plus de texte)
      for (const id of ['#ev-titre', '#ev-lieu', '#ev-rdv', '#ev-description']) await page.fill(id, CHARGE).catch(() => {});
      await page.waitForTimeout(500);
      rapport.verifier(TEST, 'site', 'Créer un événement : l’aperçu affiche le texte, rien ne s’exécute', (await propre(page)) && (await afficheEnTexte(page, '<script>window.__xss=1</script>')));
      await page.getByRole('button', { name: 'Publier l’événement' }).click();
      await page.waitForTimeout(500);
      rapport.verifier(TEST, 'site', 'Publier : rien ne s’exécute, rien n’est envoyé', await propre(page));
    } else {
      rapport.noter(TEST, 'site', 'Créer un événement (espace partenaire)', 'NON TESTÉ', 'mot de passe du coach non fourni (BLOOM_MDP_PARTENAIRE)');
    }

    // Paramètres d'adresse
    const p = encodeURIComponent(CHARGE);
    for (const chemin of [`/explorer?q=${p}&cat=${p}&lieu=${p}`, `/lieu/${p}`, `/soin/${p}`, `/lieu/${p}/itineraire`, `/activites/${p}`, `/connexion?retour=${p}`]) {
      await aller(page, URL_WEB + chemin, 1200);
      rapport.verifier(TEST, 'site', `adresse ${decodeURIComponent(chemin).slice(0, 40)}… : rien ne s’exécute`, (await propre(page)) && page.erreurs.length === 0, page.erreurs.join(' | '));
    }
    await page.context().close();
  }

  // Aucun endroit du code n'insère du HTML brut (React échappe le texte)
  const sources = ['bloom-app/src', 'bloom-web/src'];
  rapport.noter(TEST, 'app et site', 'aucune insertion de HTML brut (dangerouslySetInnerHTML, innerHTML, setHTML, eval)', chercherInsertions(sources) === 0 ? 'OK' : 'ÉCHEC', `recherche dans ${sources.join(' et ')}`);
  rapport.noter(TEST, 'app et site', 'Injection SQL', 'N/A', 'pas de serveur ni de base de données : la saisie ne part nulle part');
}

// Compte les fichiers du code source qui insèrent du HTML brut
function chercherInsertions(dossiers) {
  let total = 0;
  const motif = /dangerouslySetInnerHTML|\.innerHTML\s*=|insertAdjacentHTML|\.setHTML\(|document\.write|\beval\(|new Function\(/;
  for (const d of dossiers) {
    const racine = path.join(RACINE, d);
    for (const f of readdirSync(racine, { recursive: true })) {
      const chemin = path.join(racine, String(f));
      if (!/\.(jsx?|mjs)$/.test(chemin) || !statSync(chemin).isFile()) continue;
      if (motif.test(readFileSync(chemin, 'utf8'))) total += 1;
    }
  }
  return total;
}
