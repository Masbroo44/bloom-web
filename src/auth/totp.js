import { effacer, ecrire, lire } from '../lib/stockage.js';

// Le code à 6 chiffres demandé aux administrateurs après le mot de passe
// (décision cyber : MFA obligatoire pour les admins). Même fichier que dans
// l'app (bloom-app, src/demo/totp.js), seule la ligne d'import change.
//
// C'est un TOTP (RFC 6238) : HMAC-SHA-1 de l'heure découpée en pas de 30 s,
// réduit à 6 chiffres (RFC 4226). Toute application d'authentification
// (Google Authenticator, Microsoft Authenticator, l'app Mots de passe de
// l'iPhone…) calcule le même code. Calcul par crypto.subtle, sans bibliothèque.
//
// Le secret TOTP n'est jamais dans le dépôt. Le code contient seulement le
// secret chiffré (AES-GCM), avec une clé tirée du mot de passe admin (PBKDF2,
// SHA-256, 100 000 tours). Sans le mot de passe, on ne peut pas le déchiffrer.
// Le secret en clair et son adresse otpauth:// sont donnés à part, avec les
// mots de passe. Pour le changer : scripts/chiffrer-totp.mjs (site).
//
// 5 codes faux, puis 5 minutes d'attente. Le compte est gardé dans ce
// navigateur (clé « bloom.mfa » : un nombre et une heure, rien d'autre).

const PAS_S = 30; // un code toutes les 30 s
const CHIFFRES = 6;
const ESSAIS_MAX = 5;
const ATTENTE_MS = 5 * 60 * 1000;
const CLE_ESSAIS = 'mfa';
const TOURS = 100000;

const deHexa = (texte) => new Uint8Array(texte.match(/../g).map((paire) => parseInt(paire, 16)));

// Déchiffre le secret avec le mot de passe, et le prépare comme clé HMAC
// SHA-1 non exportable. Échoue si le mot de passe est faux.
export async function cleDuCode(motDePasse, { sel, iv, chiffre }) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(motDePasse), 'PBKDF2', false, ['deriveKey']);
  const cleAes = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: deHexa(sel), iterations: TOURS },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt'],
  );
  const secret = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deHexa(iv) }, cleAes, deHexa(chiffre));
  return crypto.subtle.importKey('raw', secret, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
}

// Le code d'un pas de temps (RFC 4226, section 5.3)
async function codeDuPas(cle, pas) {
  const compteur = new DataView(new ArrayBuffer(8));
  compteur.setUint32(0, Math.floor(pas / 2 ** 32));
  compteur.setUint32(4, pas % 2 ** 32);
  const h = new Uint8Array(await crypto.subtle.sign('HMAC', cle, compteur.buffer));
  const debut = h[h.length - 1] & 0x0f;
  const nombre = ((h[debut] & 0x7f) << 24) | (h[debut + 1] << 16) | (h[debut + 2] << 8) | h[debut + 3];
  return String(nombre % 10 ** CHIFFRES).padStart(CHIFFRES, '0');
}

// Le code tapé est-il juste ? On accepte aussi le pas d'avant et celui d'après
// (30 s de décalage d'horloge entre le téléphone et l'appareil, RFC 6238 § 5.2).
export async function codeJuste(cle, code) {
  if (!/^\d{6}$/.test(code)) return false;
  const pas = Math.floor(Date.now() / 1000 / PAS_S);
  for (const ecart of [0, -1, 1]) {
    if ((await codeDuPas(cle, pas + ecart)) === code) return true;
  }
  return false;
}

// ---------- 5 essais, puis 5 minutes d'attente ----------

function lireEssais() {
  const gardes = lire(CLE_ESSAIS, {});
  return {
    rates: Number.isInteger(gardes?.rates) ? gardes.rates : 0,
    jusqua: Number.isFinite(gardes?.bloqueJusqua) ? gardes.bloqueJusqua : 0,
  };
}

// Le temps d'attente restant en millisecondes (0 : on peut essayer).
export function attenteRestante() {
  return Math.max(0, lireEssais().jusqua - Date.now());
}

export function messageAttente(ms = attenteRestante()) {
  const minutes = Math.max(1, Math.ceil(ms / 60000));
  return `Trop d’essais. Réessaie dans ${minutes} min.`;
}

// Un code faux de plus. Renvoie le nombre d'essais qui restent (0 : bloqué).
export function noterCodeFaux() {
  const rates = lireEssais().rates + 1;
  if (rates >= ESSAIS_MAX) {
    ecrire(CLE_ESSAIS, { rates: 0, bloqueJusqua: Date.now() + ATTENTE_MS });
    return 0;
  }
  ecrire(CLE_ESSAIS, { rates, bloqueJusqua: 0 });
  return ESSAIS_MAX - rates;
}

export function oublierEssais() {
  effacer(CLE_ESSAIS);
}
