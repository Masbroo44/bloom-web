// Outils communs aux tests de sécurité : compiler et servir les deux projets,
// ouvrir des pages dans Chromium (Playwright, déjà installé dans bloom-web) et
// noter les résultats. Aucune dépendance en plus.

import { execFileSync, spawn } from 'node:child_process';
import { createHmac } from 'node:crypto';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

export const RACINE = path.resolve(import.meta.dirname, '..', '..'); // le dossier CARECITY
export const WEB = path.join(RACINE, 'bloom-web');
export const APP = path.join(RACINE, 'bloom-app');

// Ports des deux serveurs locaux pendant les tests
export const PORT_APP = 4401;
export const PORT_WEB = 4402;
export const URL_APP = `http://localhost:${PORT_APP}`;
export const URL_WEB = `http://localhost:${PORT_WEB}`;

// Position de test, choisie pour ne ressembler à aucune valeur du code
// (le centre de Toulouse du code est 43.6045, 1.4442).
export const POSITION_TEST = { latitude: 43.611111, longitude: 1.433333 };
export const TRACES_POSITION = ['43.6111', '1.4333'];

// Un lieu réel des données, et un lieu de soin, pour les parcours
export const LIEU_TEST = 'installations-sportives-2';

const vite = (projet) => path.join(projet, 'node_modules', 'vite', 'bin', 'vite.js');

// ---------- Compiler et servir ----------

// Compile un projet dans un dossier temporaire : dist/ et ios/ ne sont pas touchés.
export function compiler(projet) {
  const dossier = mkdtempSync(path.join(tmpdir(), `bloom-tests-${path.basename(projet)}-`));
  // « --base / » : les tests servent le site à la racine de localhost (le site
  // publié, lui, vit sous /bloom-web/, voir vite.config.js).
  execFileSync(process.execPath, [vite(projet), 'build', '--base', '/', '--outDir', dossier, '--emptyOutDir'], {
    cwd: projet,
    stdio: 'pipe',
  });
  return dossier;
}

// Lance « vite preview » sur un dossier compilé ; attend que le serveur réponde.
export async function servir(projet, dossier, port) {
  const serveur = spawn(process.execPath, [vite(projet), 'preview', '--base', '/', '--outDir', dossier, '--port', String(port), '--strictPort'], {
    cwd: projet,
    stdio: 'ignore',
  });
  for (let essai = 0; essai < 60; essai += 1) {
    try {
      const reponse = await fetch(`http://localhost:${port}/`);
      if (reponse.ok) return serveur;
    } catch {
      /* pas encore prêt */
    }
    await attendre(250);
  }
  serveur.kill();
  throw new Error(`Le serveur de ${path.basename(projet)} ne répond pas sur le port ${port}`);
}

export function nettoyer(dossiers, serveurs) {
  for (const serveur of serveurs) serveur.kill();
  for (const dossier of dossiers) rmSync(dossier, { recursive: true, force: true });
}

export const attendre = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// ---------- Navigateur ----------

// Ouvre une page qui note tout : requêtes, messages de la console, erreurs,
// fenêtres d'alerte. `geo` : la position simulée (null : position refusée).
export async function ouvrirPage(navigateur, { largeur = 390, hauteur = 844, geo = POSITION_TEST, avantChargement } = {}) {
  const contexte = await navigateur.newContext({
    viewport: { width: largeur, height: hauteur },
    ...(geo ? { geolocation: geo, permissions: ['geolocation'] } : {}),
  });
  const page = await contexte.newPage();
  page.requetes = []; // { url, methode, corps, quand } (quand : heure de la demande, en ms)
  page.consoles = []; // textes de la console
  page.erreurs = []; // erreurs JavaScript non rattrapées
  page.alertes = []; // alert(), confirm(), prompt()
  page.on('request', (r) => page.requetes.push({ url: r.url(), methode: r.method(), corps: r.postData() ?? '', quand: Date.now() }));
  page.on('console', (m) => page.consoles.push(`${m.type()}: ${m.text()}`));
  page.on('pageerror', (e) => page.erreurs.push(e.message));
  page.on('dialog', (d) => {
    page.alertes.push(`${d.type()}: ${d.message()}`);
    d.dismiss().catch(() => {});
  });
  if (avantChargement) await page.addInitScript(avantChargement);
  return page;
}

// App : l'accueil est déjà fait, la carte ne redemande rien (pour aller droit aux écrans).
export function appDejaOuverte() {
  try {
    localStorage.setItem('bloom.onboarding', 'true');
    localStorage.setItem('bloom.carte', '{"refusVu":true,"infoBulleVues":2}');
  } catch {
    /* stockage indisponible */
  }
}

export async function aller(page, url, attente = 1500) {
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(attente);
}

// Tout ce que le navigateur garde pour ce site : stockage local, de session,
// IndexedDB, caches et cookies.
export async function toutLeStockage(page) {
  const dedans = await page.evaluate(async () => {
    const lire = (zone) => Object.fromEntries(Object.keys(zone).map((cle) => [cle, zone.getItem(cle)]));
    let bases = [];
    try {
      bases = (await indexedDB.databases()).map((b) => b.name);
    } catch {
      /* non pris en charge */
    }
    let caches_ = [];
    try {
      caches_ = await caches.keys();
    } catch {
      /* non pris en charge */
    }
    return { local: lire(localStorage), session: lire(sessionStorage), indexedDB: bases, caches: caches_ };
  });
  dedans.cookies = (await page.context().cookies()).map((c) => `${c.name}=${c.value}`);
  return dedans;
}

// ---------- Comptes de démonstration ----------
// Les mots de passe et le secret TOTP de l'admin sont donnés par variables
// d'environnement, jamais écrits dans le dépôt (voir README).

export const COMPTES = {
  utilisateur: { email: 'demo.utilisateur@bloom.example', variable: 'BLOOM_MDP_UTILISATEUR' },
  partenaire: { email: 'demo.partenaire@bloom.example', variable: 'BLOOM_MDP_PARTENAIRE' },
  admin: { email: 'demo.admin@bloom.example', variable: 'BLOOM_MDP_ADMIN' },
};

function depuisBase32(texte) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = '';
  for (const lettre of texte.replace(/[\s=]/g, '').toUpperCase()) bits += alphabet.indexOf(lettre).toString(2).padStart(5, '0');
  const octets = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) octets.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(octets);
}

// Le code TOTP du moment (RFC 6238 : SHA-1, 6 chiffres, 30 s), calculé par Node.
// `decalage` : en pas de 30 s (-10 : le code d'il y a 5 minutes).
export function codeTotp(secret = process.env.BLOOM_TOTP_ADMIN, decalage = 0) {
  const compteur = Buffer.alloc(8);
  compteur.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000) + decalage));
  const h = createHmac('sha1', depuisBase32(secret)).update(compteur).digest();
  const debut = h[h.length - 1] & 0x0f;
  return String((h.readUInt32BE(debut) & 0x7fffffff) % 1000000).padStart(6, '0');
}

// Tape le mot de passe d'un compte de démonstration (sans le code admin).
// `projet` : 'app' ou 'site'. Renvoie false si le mot de passe n'est pas fourni.
export async function taperMotDePasse(page, projet, id) {
  const { email, variable } = COMPTES[id];
  const mdp = process.env[variable];
  if (!mdp) return false;
  if (projet === 'app') {
    await aller(page, `${URL_APP}/compte`, 1200);
    const sortir = page.getByRole('button', { name: 'Se déconnecter' });
    if (await sortir.count()) {
      await sortir.click();
      await page.waitForTimeout(400);
    }
    await page.getByLabel('E-mail').fill(email);
    await page.getByLabel('Mot de passe').fill(mdp);
    await page.locator('form button[type="submit"]').click();
  } else {
    await aller(page, `${URL_WEB}/connexion`, 1200);
    const sortir = page.getByRole('button', { name: 'Se déconnecter' });
    if (await sortir.count()) {
      await sortir.click();
      await page.waitForTimeout(400);
    }
    await page.fill('#connexion-email', email);
    await page.fill('#connexion-mdp', mdp);
    await page.getByRole('button', { name: 'Se connecter', exact: true }).click();
  }
  await page.waitForTimeout(1500);
  return true;
}

// Tape un code à 6 chiffres (écran du code admin), puis attend la réponse.
export async function taperCode(page, projet, code) {
  if (projet === 'app') await page.getByLabel('Code à 6 chiffres').fill(code);
  else await page.fill('#connexion-code', code);
  await page.getByRole('button', { name: 'Valider le code' }).click();
  await page.waitForTimeout(900);
}

// Connexion complète avec un compte de démonstration : mot de passe, puis code
// pour l'admin. Renvoie false si un mot de passe ou le secret TOTP manque.
export async function seConnecter(page, projet, id) {
  if (id === 'admin' && !process.env.BLOOM_TOTP_ADMIN) return false;
  if (!(await taperMotDePasse(page, projet, id))) return false;
  if (id === 'admin') await taperCode(page, projet, codeTotp());
  return true;
}

// ---------- Résultats ----------

// Un résultat : OK, ÉCHEC, LIMITE (connue et décrite), NON TESTÉ (avec la raison) ou N/A.
export function nouveauRapport() {
  const lignes = [];
  return {
    lignes,
    noter(test, projet, verification, resultat, detail = '') {
      lignes.push({ test, projet, verification, resultat, detail: String(detail) });
      const court = String(detail).replace(/\s+/g, ' ').slice(0, 160);
      console.log(`  [${resultat}] ${projet} · ${verification}${court ? ` — ${court}` : ''}`);
    },
    // Raccourci : OK si la condition est vraie, sinon ÉCHEC
    verifier(test, projet, verification, condition, detail = '') {
      this.noter(test, projet, verification, condition ? 'OK' : 'ÉCHEC', detail);
    },
  };
}

export const domaine = (url) => {
  try {
    return new URL(url).host;
  } catch {
    return url.split(':')[0];
  }
};

// Les fichiers JavaScript d'un dossier compilé
export function fichiersJs(dossier) {
  return readdirSync(dossier, { recursive: true })
    .filter((f) => String(f).endsWith('.js'))
    .map((f) => path.join(dossier, String(f)));
}
