import { effacer, ecrire, lire } from '../lib/stockage.js';

// La session signée. Même fichier que dans l'app (bloom-app, src/demo/session.js),
// seule la ligne d'import change.
//
// Ce qui est gardé dans le navigateur (localStorage, clé « bloom.session ») :
//   { "compte": "utilisateur", "le": "2026-12-01T09:30:00.000Z", "signature": "…" }
// - compte : l'identifiant du compte. Jamais le rôle : il est relu dans la
//   liste des comptes à chaque fois (comptesDemo.js) ;
// - le : l'heure d'ouverture de la session ;
// - signature : HMAC-SHA-256 de « compte|le », calculé par crypto.subtle.
//
// La clé HMAC est créée à la première connexion (pas avant : rien n'est écrit
// sans action de la personne), puis gardée dans IndexedDB (base « bloom.cles »).
// Elle est « non exportable » : le code de la page peut signer avec elle, mais
// personne ne peut lire ses octets, ni dans le code ni dans les outils du
// navigateur.
//
// Ce que ça empêche : écrire {"compte":"admin"} à la main, ou changer « compte »
// dans une session existante. Sans la bonne signature, la session est jetée au
// lancement. Ce que ça n'empêche pas (sans serveur) : quelqu'un qui tape du code
// dans la console de la page peut encore signer avec la clé. Le vrai serveur
// gardera la clé chez lui (voir references/auth-prevue.md).

const CLE_SESSION = 'session';
const BASE = 'bloom.cles';
const RAYON = 'cles';
const NOM_CLE = 'session';

// La session vérifiée (ou qu'on vient de signer), gardée en mémoire
let verifiee = null;
// Sans IndexedDB (navigation privée stricte) : une clé pour la visite seulement
let cleEnMemoire = null;

const enHexa = (octets) => [...new Uint8Array(octets)].map((o) => o.toString(16).padStart(2, '0')).join('');
const deHexa = (texte) => new Uint8Array(texte.match(/../g).map((paire) => parseInt(paire, 16)));
const texteSigne = (session) => new TextEncoder().encode(`${session.compte}|${session.le}`);

// Une session a la bonne forme : trois textes, une signature de 64 caractères hexadécimaux
const bonneForme = (s) =>
  typeof s?.compte === 'string' && typeof s.le === 'string' && typeof s.signature === 'string' && /^[0-9a-f]{64}$/.test(s.signature);

// ---------- La clé, dans IndexedDB ----------

function ouvrirBase() {
  return new Promise((reussi, rate) => {
    const demande = indexedDB.open(BASE, 1);
    demande.onupgradeneeded = () => demande.result.createObjectStore(RAYON);
    demande.onsuccess = () => reussi(demande.result);
    demande.onerror = () => rate(demande.error);
  });
}

// Lit (ou range) une valeur dans la base, puis referme la base.
async function dansLaBase(mode, action) {
  const base = await ouvrirBase();
  try {
    return await new Promise((reussi, rate) => {
      const transaction = base.transaction(RAYON, mode);
      const demande = action(transaction.objectStore(RAYON));
      transaction.oncomplete = () => reussi(demande.result);
      transaction.onerror = () => rate(transaction.error);
    });
  } finally {
    base.close();
  }
}

// La clé de signature. `creer` : la créer si elle n'existe pas encore.
async function cleDeSignature(creer) {
  if (cleEnMemoire) return cleEnMemoire;
  try {
    const gardee = await dansLaBase('readonly', (rayon) => rayon.get(NOM_CLE));
    if (gardee || !creer) return gardee ?? null;
    const nouvelle = await crypto.subtle.generateKey({ name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
    await dansLaBase('readwrite', (rayon) => rayon.put(nouvelle, NOM_CLE));
    return nouvelle;
  } catch {
    if (!creer) return null;
    cleEnMemoire = await crypto.subtle.generateKey({ name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
    return cleEnMemoire;
  }
}

// ---------- Ouvrir, vérifier, fermer ----------

// Signe et garde une nouvelle session pour ce compte.
export async function ouvrirSession(idCompte) {
  const cle = await cleDeSignature(true);
  const session = { compte: idCompte, le: new Date().toISOString() };
  session.signature = enHexa(await crypto.subtle.sign('HMAC', cle, texteSigne(session)));
  ecrire(CLE_SESSION, session); // navigation privée : la session vaut pour la visite
  verifiee = session;
}

async function signatureJuste(session) {
  if (!bonneForme(session)) return false; // écrite à la main : on ne touche même pas à la clé
  const cle = await cleDeSignature(false);
  if (!cle) return false;
  return crypto.subtle.verify('HMAC', cle, deHexa(session.signature), texteSigne(session));
}

// Au lancement, avant d'afficher la page : vérifie la session gardée. Une
// session sans la bonne signature est effacée. Au plus 2 s d'attente.
export async function preparerSession() {
  const session = lire(CLE_SESSION, null);
  if (session === null) {
    effacer(CLE_SESSION); // absente, ou illisible (abîmée à la main) : rien à garder
    return;
  }
  const delai = new Promise((fin) => setTimeout(() => fin(false), 2000));
  const juste = await Promise.race([signatureJuste(session).catch(() => false), delai]);
  if (juste) verifiee = session;
  else effacer(CLE_SESSION);
}

// L'identifiant du compte connecté, ou null. La session gardée doit être celle
// qu'on a vérifiée ou signée : une modification à la main ne compte pas.
export function compteDeLaSession() {
  const session = lire(CLE_SESSION, null);
  const memeSession =
    verifiee !== null && session?.compte === verifiee.compte && session.le === verifiee.le && session.signature === verifiee.signature;
  return memeSession ? verifiee.compte : null;
}

export function fermerSession() {
  effacer(CLE_SESSION);
  verifiee = null;
}

// « Effacer mes données » : la clé de signature part aussi.
export function effacerCleDeSession() {
  verifiee = null;
  cleEnMemoire = null;
  return new Promise((fin) => {
    try {
      const demande = indexedDB.deleteDatabase(BASE);
      demande.onsuccess = demande.onerror = demande.onblocked = () => fin();
    } catch {
      fin();
    }
  });
}
