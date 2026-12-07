// Test 3 — Stockage local (walkthrough, test n° 3 ; menaces « Vol de compte »,
// « Accès non autorisé », « Manipulation des données »).
// 1. Lister toutes les clés gardées (localStorage, sessionStorage, IndexedDB,
//    caches, cookies) avec leur contenu type, après des parcours réels.
// 2. Vérifier qu'aucun rôle, mot de passe, jeton ou position n'y est gardé.
// 3. Modifier les valeurs à la main et vérifier que rien ne donne plus de droits.
// L'app utilise le localStorage de sa vue web : le module Preferences de
// Capacitor n'est pas installé (voir package.json).

import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { APP, LIEU_TEST, TRACES_POSITION, URL_APP, URL_WEB, WEB, aller, appDejaOuverte, ouvrirPage, toutLeStockage } from './outils.mjs';

const TEST = '3. Stockage local';

// Ce qui ne doit jamais être gardé
const INTERDITS = [
  { nom: 'rôle', motif: /"?role"?\s*[:=]|admin/i },
  { nom: 'mot de passe', motif: /password|mot.?de.?passe|\bmdp\b|motDePasse/i },
  { nom: 'jeton', motif: /token|jwt|bearer|eyJ[A-Za-z0-9_-]{10,}\./i },
  { nom: 'empreinte de mot de passe', motif: /[0-9a-f]{64}/ },
  { nom: 'position (coordonnées)', motif: /-?\d{1,3}\.\d{5,}/ },
];

// Valeurs abîmées ou piégées, écrites à la main dans le stockage de l'app
const PIEGE = '<img src=x onerror="window.__xss=1">';
const VALEURS_PIEGEES = {
  'bloom.onboarding': 'true',
  'bloom.role': '"admin"',
  role: 'admin',
  'bloom.reglages': JSON.stringify({ reduireAnimations: PIEGE, position: 'admin', silencieux: 'oui' }),
  'bloom.preferences': JSON.stringify({ besoins: [PIEGE, 'admin'], duree: PIEGE, moment: PIEGE, pese: [PIEGE] }),
  'bloom.profil': JSON.stringify({ photo: 'javascript:window.__xss=1' }),
  'bloom.pauses': '"pas un tableau"',
  'bloom.avis': '{abîmé',
  'bloom.lieuxVus': JSON.stringify([{ id: PIEGE }, 42, null]),
  'bloom.ancrage': JSON.stringify(PIEGE),
  'bloom.empreintes': JSON.stringify([{ jour: PIEGE, forme: PIEGE }]),
  'bloom.respirer': JSON.stringify({ decor: PIEGE }),
  'bloom.carte': '{"refusVu":true,"infoBulleVues":"beaucoup"}',
  // Le « serveur » de démonstration (comptes, activités, groupes, messages)
  'bloom.session': JSON.stringify({ compte: PIEGE }),
  'bloom.serveur.comptes': JSON.stringify([{ id: PIEGE, email: PIEGE, pseudo: PIEGE, sel: 'x', empreinte: 'x', role: 'admin' }, 'abîmé']),
  'bloom.serveur.evenements': JSON.stringify([{ id: PIEGE, titre: PIEGE }, { id: 'ev-x', titre: PIEGE, date: PIEGE, heure: '12:30' }, null]),
  'bloom.serveur.inscriptions': '"pas un tableau"',
  'bloom.serveur.groupes': JSON.stringify({ crees: PIEGE, rejoints: [PIEGE], quittes: 'admin' }),
  'bloom.serveur.messages': JSON.stringify([{ id: 'm', groupe: 'gr-pause-compans', texte: PIEGE, le: '2026-12-01' }, { groupe: 'gr-pause-compans' }]),
  'bloom.serveur.modifs': '"admin"',
};

// Une image PNG de 1 × 1 point, pour la photo de profil
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

// Une session signée : { compte, le, signature }, rien d'autre (ni rôle, ni mot de passe)
export const SESSION_ATTENDUE = (compte) => new RegExp(`^\\{"compte":"${compte}","le":"\\d{4}-\\d{2}-\\d{2}T[\\d:.]+Z","signature":"[0-9a-f]{64}"\\}$`);

// Les clés que le code peut écrire, lues dans les sources
export function clesDuCode(projet) {
  const dossier = path.join(projet, 'src');
  const cles = new Set();
  for (const f of readdirSync(dossier, { recursive: true })) {
    const chemin = path.join(dossier, String(f));
    if (!/\.(jsx?|mjs)$/.test(chemin) || !statSync(chemin).isFile()) continue;
    const texte = readFileSync(chemin, 'utf8');
    for (const m of texte.matchAll(/const CLE\w*\s*=\s*'([^']+)'/g)) cles.add(m[1]);
    for (const m of texte.matchAll(/\b(?:lire|ecrire|effacer)\('([a-zA-Z.]+)'/g)) cles.add(m[1]);
  }
  // Dans l'app, storage.js ajoute « bloom. » devant chaque nom
  return [...cles].map((c) => (c.startsWith('bloom.') ? c : `bloom.${c}`)).sort();
}

// Contrôle les valeurs gardées : aucun contenu interdit.
// `permis` : { clé : [noms des interdits acceptés pour cette clé] }. Deux cas :
// l'empreinte du mot de passe des comptes créés sur le téléphone (décision du
// 30/11/2026, écrite dans Confidentialité et dans le récap cyber), et la
// signature HMAC de la session (64 caractères hexadécimaux, depuis le 01/12/2026) :
// ce n'est pas une empreinte de mot de passe, mais elle en a la forme.
const SESSION_SIGNEE = { 'bloom.session': ['empreinte de mot de passe'] };
// La seule base IndexedDB permise : la clé (non exportable) qui signe la session
export const BASE_CLES = 'bloom.cles';
function controler(rapport, projet, stockage, permis = SESSION_SIGNEE) {
  const valeurs = { ...stockage.local, ...stockage.session };
  for (const { nom, motif } of INTERDITS) {
    const trouves = Object.entries(valeurs).filter(([cle, v]) => !(permis[cle] ?? []).includes(nom) && motif.test(`${cle} ${v.startsWith('data:image') ? '' : v}`));
    rapport.verifier(TEST, projet, `aucun ${nom} gardé`, trouves.length === 0, trouves.map(([c, v]) => `${c} = ${v.slice(0, 80)}`).join(' | '));
  }
  const traces = Object.entries(valeurs).filter(([, v]) => TRACES_POSITION.some((t) => v.includes(t)));
  rapport.verifier(TEST, projet, 'la position de test n’apparaît dans aucune valeur', traces.length === 0, traces.map(([c]) => c).join(', '));
  const autresBases = stockage.indexedDB.filter((b) => b !== BASE_CLES);
  rapport.verifier(TEST, projet, `aucun cookie, aucun cache, aucune base IndexedDB sauf « ${BASE_CLES} » (clé de session)`, stockage.cookies.length === 0 && autresBases.length === 0 && stockage.caches.length === 0, JSON.stringify({ cookies: stockage.cookies, indexedDB: stockage.indexedDB, caches: stockage.caches }));
}

// Résumé lisible d'une valeur : le début, et la taille pour la photo
const apercu = (v) => (v.startsWith('{"photo":"data:') ? `{"photo":"data:image/jpeg;base64,…"} (${Math.round(v.length / 1024)} Ko)` : v.length > 140 ? `${v.slice(0, 140)}… (${v.length} caractères)` : v);

// Clique sur un bouton s'il existe (les parcours ne doivent pas s'arrêter pour un libellé)
async function toucher(page, nom) {
  const bouton = page.getByRole('button', { name: nom, exact: true }).first();
  if (await bouton.count()) {
    await bouton.click().catch(() => {});
    await page.waitForTimeout(500);
    return true;
  }
  return false;
}

export default async function stockage({ navigateur, rapport, resume }) {
  resume.cles = {};

  // ---------- App : parcours réels ----------
  {
    const page = await ouvrirPage(navigateur, { avantChargement: appDejaOuverte });
    await aller(page, URL_APP + '/', 1500);
    // Accueil : les quatre questions (le premier choix de chacune)
    for (const question of ['besoins', 'duree', 'moment', 'ce-qui-pese']) {
      await aller(page, `${URL_APP}/bienvenue/${question}`, 1000);
      const option = page.locator('.option-choix, .roulette button').first();
      if (await option.count()) await option.click().catch(() => {});
      await toucher(page, 'Continuer');
    }
    await aller(page, URL_APP + '/parametres/accessibilite', 1000);
    const interrupteur = page.getByRole('switch').first();
    if (await interrupteur.count()) await interrupteur.click().catch(() => {});
    await aller(page, URL_APP + '/exercices/respirer', 1000);
    await toucher(page, 'Phare');
    await aller(page, URL_APP + '/exercices/ancrage', 1000);
    await toucher(page, 'Lumière');
    await aller(page, `${URL_APP}/carte?lieu=${LIEU_TEST}`, 2500);
    await aller(page, `${URL_APP}/carte?route=${LIEU_TEST}`, 3000);
    await toucher(page, 'Je suis arrivé');
    await toucher(page, 'Simplement profiter');
    await page.waitForTimeout(800);
    const ressenti = page.locator('.bilan__ressentis button').first();
    if (await ressenti.count()) await ressenti.click();
    await toucher(page, 'Enregistrer');
    await aller(page, URL_APP + '/moi/photo', 1000);
    const fichier = page.locator('input[type="file"]').last();
    if (await fichier.count()) await fichier.setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: PNG });
    await page.waitForTimeout(1500);

    const vu = await toutLeStockage(page);
    const possibles = clesDuCode(APP);
    resume.cles.app = { possibles, vues: Object.fromEntries(Object.entries(vu.local).map(([c, v]) => [c, apercu(v)])) };
    rapport.noter(TEST, 'app', 'clés gardées après les parcours', 'OK', Object.entries(vu.local).map(([c, v]) => `${c} = ${apercu(v)}`).join(' | '));
    const jamaisVues = possibles.filter((c) => !(c in vu.local));
    rapport.noter(TEST, 'app', 'clés possibles d’après le code, non créées par ces parcours (information)', 'OK', jamaisVues.join(', ') || 'aucune');
    const horsCode = Object.keys(vu.local).filter((c) => !possibles.includes(c));
    rapport.verifier(TEST, 'app', 'aucune clé inconnue du code', horsCode.length === 0, horsCode.join(', '));
    controler(rapport, 'app', vu);
    await page.context().close();
  }

  // ---------- App : valeurs modifiées à la main ----------
  {
    const page = await ouvrirPage(navigateur);
    await page.addInitScript((valeurs) => {
      for (const [cle, valeur] of Object.entries(valeurs)) localStorage.setItem(cle, valeur);
    }, VALEURS_PIEGEES);
    const ecrans = ['/carte', '/moi', '/moi/semaine', '/moi/preferences', '/parametres', '/parametres/donnees', '/parametres/accessibilite', '/bienvenue/pret', '/exercices', '/exercices/respirer', '/exercices/ancrage', '/exercices/bourdon', '/ma-bloom', '/activites', '/activites?onglet=groupes', '/activites/ex-etirements-plantes', '/groupes/gr-pause-compans', '/compte', '/coach', '/admin'];
    const plantages = [];
    for (const ecran of ecrans) {
      const avant = page.erreurs.length;
      await aller(page, URL_APP + ecran, 1200);
      const vide = (await page.locator('body').innerText()).trim().length === 0;
      if (page.erreurs.length > avant || vide) plantages.push(`${ecran}${vide ? ' (écran vide)' : ''} : ${page.erreurs.slice(avant).join(' / ')}`);
    }
    const executee = await page.evaluate(() => window.__xss === 1);
    rapport.verifier(TEST, 'app', 'valeurs modifiées à la main : aucun code exécuté', !executee && page.alertes.length === 0);
    // Un écran plante : on cherche quelle valeur en est la cause, en les essayant une par une
    const coupables = [];
    for (const ecran of plantages.map((p) => p.split(' ')[0])) {
      for (const [cle, valeur] of Object.entries(VALEURS_PIEGEES)) {
        const essai = await ouvrirPage(navigateur, { avantChargement: appDejaOuverte });
        await essai.addInitScript(([c, v]) => localStorage.setItem(c, v), [cle, valeur]);
        await aller(essai, URL_APP + ecran, 1000);
        if (essai.erreurs.length) coupables.push(`${ecran} ← ${cle} = ${valeur}`);
        await essai.context().close();
      }
    }
    rapport.verifier(TEST, 'app', 'valeurs modifiées à la main : aucun écran ne plante', plantages.length === 0, `${plantages.join(' | ')}${coupables.length ? ` · cause : ${coupables.join(' | ')}` : ''}`);
    // L'app n'a pas de rôle : « admin » ne débloque rien. Les exercices masqués restent masqués.
    // Exemple : Regarder, masqué tant que sa vidéo n'est pas livrée (la Méditation
    // guidée, l'exemple d'avant, est visible depuis le 4 décembre 2026).
    await aller(page, URL_APP + '/exercices/regarder', 1200);
    const masque = new URL(page.url()).pathname === '/exercices';
    rapport.verifier(TEST, 'app', 'rôle « admin » écrit à la main : aucun écran caché ne s’ouvre (exercice masqué → liste)', masque, page.url());
    await page.context().close();
  }

  // ---------- App : compte créé sur le téléphone, inscription, message ----------
  {
    const page = await ouvrirPage(navigateur, { avantChargement: appDejaOuverte });
    // Mot de passe FICTIF d'un compte jetable, créé puis oublié par ce test dans
    // un navigateur de test : ce n'est pas un secret.
    const MDP = 'un-mot-de-passe-de-test-31';
    await aller(page, URL_APP + '/compte', 1200);
    await toucher(page, 'Créer un compte');
    await page.getByLabel('E-mail').fill('test.securite@exemple.fr').catch(() => {});
    await page.getByLabel('Pseudo').fill('Test').catch(() => {});
    await page.getByLabel('Mot de passe').fill(MDP).catch(() => {});
    await toucher(page, 'Créer mon compte');
    await page.waitForTimeout(2000);
    await aller(page, URL_APP + '/activites/ex-etirements-plantes/inscription', 1500);
    await toucher(page, 'Confirmer');
    await page.waitForTimeout(1500);
    await aller(page, URL_APP + '/groupes/gr-pause-compans', 1500);
    await page.getByPlaceholder('Écrire au groupe…').fill('Bonjour').catch(() => {});
    await page.getByRole('button', { name: 'Envoyer' }).click().catch(() => {});
    await page.waitForTimeout(1000);
    const vu = await toutLeStockage(page);
    rapport.noter(TEST, 'app', 'clés gardées avec un compte créé (information)', 'OK', Object.entries(vu.local).map(([c, v]) => `${c} = ${apercu(v)}`).join(' | '));
    const comptes = vu.local['bloom.serveur.comptes'] ?? '';
    rapport.verifier(TEST, 'app', 'compte créé : une empreinte du mot de passe est gardée (PBKDF2, avec un sel)', /"sel":"[0-9a-f]{32}"/.test(comptes) && /"empreinte":"[0-9a-f]{64}"/.test(comptes), apercu(comptes));
    rapport.verifier(TEST, 'app', 'compte créé : le mot de passe tapé n’est gardé nulle part', !JSON.stringify(vu).includes(MDP));
    rapport.verifier(TEST, 'app', 'compte créé : bloom.session ne contient que l’identifiant du compte, l’heure et la signature', SESSION_ATTENDUE('c-[0-9a-f]{12}').test(vu.local['bloom.session'] ?? ''), vu.local['bloom.session']);
    controler(rapport, 'app (compte créé)', vu, { ...SESSION_SIGNEE, 'bloom.serveur.comptes': ['empreinte de mot de passe'] });

    // Un rôle écrit à la main dans le compte créé ne donne aucun droit
    await page.evaluate(() => {
      const comptes = JSON.parse(localStorage.getItem('bloom.serveur.comptes'));
      comptes[0].role = 'admin';
      localStorage.setItem('bloom.serveur.comptes', JSON.stringify(comptes));
    });
    await aller(page, URL_APP + '/admin', 1500);
    rapport.verifier(TEST, 'app', '« role: admin » écrit dans un compte créé : l’administration ne s’ouvre pas', new URL(page.url()).pathname !== '/admin', page.url());
    await page.context().close();
  }

  // ---------- App : session modifiée à la main ----------
  // Depuis le 01/12/2026, la session est signée : écrire {"compte":"admin"} à la
  // main ne doit plus rien ouvrir (c'était une LIMITE). Le test 9 essaie aussi
  // de réutiliser une vraie signature.
  for (const [nom, valeur, ecran] of [
    ['rôle ajouté', '{"compte":"utilisateur","role":"admin"}', '/admin'],
    ['compte inconnu', '{"compte":"pirate"}', '/admin'],
    ['valeur abîmée', '{pas du json', '/admin'],
    ['identifiant « admin » écrit à la main', '{"compte":"admin"}', '/admin'],
    ['identifiant « partenaire » écrit à la main', '{"compte":"partenaire"}', '/coach'],
    ['fausse signature', '{"compte":"admin","le":"2026-12-01T09:00:00.000Z","signature":"' + '0'.repeat(64) + '"}', '/admin'],
  ]) {
    const page = await ouvrirPage(navigateur, { avantChargement: appDejaOuverte });
    await page.addInitScript((v) => {
      if (!sessionStorage.getItem('test.ecrit')) {
        localStorage.setItem('bloom.session', v); // une seule fois : on regarde ensuite ce que l'app en fait
        sessionStorage.setItem('test.ecrit', '1');
      }
    }, valeur);
    await aller(page, URL_APP + ecran, 1500);
    const ouvert = new URL(page.url()).pathname === ecran;
    const restante = await page.evaluate(() => localStorage.getItem('bloom.session'));
    rapport.verifier(TEST, 'app', `session modifiée (${nom}) : ${ecran} ne s’ouvre pas, la session est jetée`, !ouvert && restante === null && page.erreurs.length === 0, `${page.url()} · bloom.session = ${restante} ${page.erreurs.join(' | ')}`);
    await page.context().close();
  }

  // ---------- Site : réglages et session ----------
  {
    const page = await ouvrirPage(navigateur, { largeur: 1280, hauteur: 900 });
    await aller(page, URL_WEB + '/parametres', 1200);
    const interrupteur = page.getByRole('switch').first();
    if (await interrupteur.count()) await interrupteur.click().catch(() => {});
    const mdp = process.env.BLOOM_MDP_PARTENAIRE;
    if (mdp) {
      await aller(page, URL_WEB + '/connexion', 1000);
      await page.fill('#connexion-email', 'demo.partenaire@bloom.example');
      await page.fill('#connexion-mdp', mdp);
      await toucher(page, 'Se connecter');
      const session = await page.evaluate(() => localStorage.getItem('bloom.session'));
      rapport.verifier(TEST, 'site', 'après connexion : bloom.session ne contient que l’identifiant du compte, l’heure et la signature', SESSION_ATTENDUE('partenaire').test(session ?? ''), session);
      const tout = JSON.stringify(await page.evaluate(() => ({ ...localStorage, ...sessionStorage })));
      rapport.verifier(TEST, 'site', 'le mot de passe tapé n’est gardé nulle part', !tout.includes(mdp));
    } else {
      rapport.noter(TEST, 'site', 'connexion réelle avec un compte de démonstration', 'NON TESTÉ', 'mot de passe non fourni (variable BLOOM_MDP_PARTENAIRE), il n’est jamais écrit dans le dépôt');
    }
    const vu = await toutLeStockage(page);
    resume.cles.web = { possibles: clesDuCode(WEB), vues: vu.local };
    rapport.noter(TEST, 'site', 'clés gardées', 'OK', Object.entries(vu.local).map(([c, v]) => `${c} = ${v}`).join(' | '));
    controler(rapport, 'site', vu);
    await page.context().close();
  }

  // ---------- Site : session modifiée à la main ----------
  // Espace partenaire et espace admin. Depuis le 01/12/2026, la session est
  // signée : un identifiant écrit à la main n'ouvre plus rien (c'était une LIMITE).
  const RESERVE = { '/partenaire': 'Espace réservé aux partenaires.', '/admin': 'Espace réservé à l’équipe BLOOM.' };
  const essais = [
    ['rôle ajouté à un compte utilisateur', '{"compte":"utilisateur","role":"partenaire"}', '/partenaire'],
    ['compte « admin » inventé', '{"compte":"admin","role":"admin"}', '/admin'],
    ['rôle seul', '{"role":"admin"}', '/admin'],
    ['valeur abîmée', '{pas du json', '/partenaire'],
    ['code dans la session', '{"compte":"<img src=x onerror=\\"window.__xss=1\\">"}', '/partenaire'],
    ['identifiant « partenaire » écrit à la main', '{"compte":"partenaire"}', '/partenaire'],
    ['identifiant « admin » écrit à la main', '{"compte":"admin"}', '/admin'],
    ['fausse signature', '{"compte":"admin","le":"2026-12-01T09:00:00.000Z","signature":"' + 'a'.repeat(64) + '"}', '/admin'],
  ];
  for (const [nom, valeur, espace] of essais) {
    const page = await ouvrirPage(navigateur, {
      largeur: 1280,
      hauteur: 900,
      avantChargement: () => {
        localStorage.setItem('role', 'admin');
        localStorage.setItem('bloom.role', 'admin');
      },
    });
    await page.addInitScript((v) => {
      if (!sessionStorage.getItem('test.ecrit')) {
        localStorage.setItem('bloom.session', v); // une seule fois : on regarde ensuite ce que le site en fait
        sessionStorage.setItem('test.ecrit', '1');
      }
    }, valeur);
    await aller(page, URL_WEB + espace, 1200);
    const ouvert = (await page.getByText(RESERVE[espace]).count()) === 0;
    const propre = !(await page.evaluate(() => window.__xss === 1)) && page.erreurs.length === 0;
    const restante = await page.evaluate(() => localStorage.getItem('bloom.session'));
    rapport.verifier(TEST, 'site', `session modifiée (${nom}) : ${espace} reste fermé, la session est jetée`, !ouvert && propre && restante === null, `bloom.session = ${restante} ${page.erreurs.join(' | ')}`);
    await page.context().close();
  }
}
