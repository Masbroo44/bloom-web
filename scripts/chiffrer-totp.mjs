// Chiffre le secret TOTP du compte admin de démonstration, pour le code du
// site (src/auth/comptesDemo.js) et de l'app (bloom-app, src/demo/comptes.js).
//
// Le secret ne doit jamais entrer dans un dépôt. Le code garde seulement le
// secret chiffré (AES-GCM 256 bits), avec une clé tirée du mot de passe admin
// (PBKDF2, SHA-256, 100 000 tours, sel aléatoire). C'est le même calcul que
// src/auth/totp.js, qui le déchiffre après un mot de passe juste.
//
// Utilisation, depuis bloom-web (le mot de passe et le secret sont dans
// CARECITY/mots-de-passe-demo.txt, hors des dépôts) :
//   BLOOM_MDP_ADMIN='…' BLOOM_TOTP_ADMIN='…' node scripts/chiffrer-totp.mjs
// Sans BLOOM_TOTP_ADMIN, le script tire un nouveau secret et l'affiche, avec
// son adresse otpauth:// : à recopier dans mots-de-passe-demo.txt, jamais ailleurs.
// Le script affiche ensuite le bloc `totp: { … }` à coller dans les deux fichiers.

import { randomBytes, webcrypto } from 'node:crypto';

const { subtle } = webcrypto;
const TOURS = 100000;
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; // base 32 (RFC 4648)

const enHexa = (octets) => Buffer.from(octets).toString('hex');

function versBase32(octets) {
  let bits = '';
  for (const o of octets) bits += o.toString(2).padStart(8, '0');
  let texte = '';
  for (let i = 0; i < bits.length; i += 5) texte += ALPHABET[parseInt(bits.slice(i, i + 5).padEnd(5, '0'), 2)];
  return texte;
}

function depuisBase32(texte) {
  let bits = '';
  for (const lettre of texte.replace(/[\s=]/g, '').toUpperCase()) {
    const valeur = ALPHABET.indexOf(lettre);
    if (valeur < 0) throw new Error(`Lettre invalide dans le secret : ${lettre}`);
    bits += valeur.toString(2).padStart(5, '0');
  }
  const octets = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) octets.push(parseInt(bits.slice(i, i + 8), 2));
  return Uint8Array.from(octets);
}

const motDePasse = process.env.BLOOM_MDP_ADMIN;
if (!motDePasse) {
  console.error('Donne le mot de passe admin dans BLOOM_MDP_ADMIN.');
  process.exit(1);
}

let secret;
if (process.env.BLOOM_TOTP_ADMIN) {
  secret = depuisBase32(process.env.BLOOM_TOTP_ADMIN);
} else {
  secret = new Uint8Array(randomBytes(20)); // 160 bits, la taille conseillée par la RFC 4226
  const base32 = versBase32(secret);
  console.log('Nouveau secret (à garder hors des dépôts, dans mots-de-passe-demo.txt) :');
  console.log(`  ${base32}`);
  console.log(`  otpauth://totp/BLOOM:demo.admin%40bloom.example?secret=${base32}&issuer=BLOOM&algorithm=SHA1&digits=6&period=30\n`);
}

const sel = randomBytes(16);
const iv = randomBytes(12);
const base = await subtle.importKey('raw', new TextEncoder().encode(motDePasse), 'PBKDF2', false, ['deriveKey']);
const cle = await subtle.deriveKey(
  { name: 'PBKDF2', hash: 'SHA-256', salt: sel, iterations: TOURS },
  base,
  { name: 'AES-GCM', length: 256 },
  false,
  ['encrypt'],
);
const chiffre = await subtle.encrypt({ name: 'AES-GCM', iv }, cle, secret);

console.log('À coller dans le compte admin (site et app) :');
console.log(`    totp: {\n      sel: '${enHexa(sel)}',\n      iv: '${enHexa(iv)}',\n      chiffre: '${enHexa(chiffre)}',\n    },`);
