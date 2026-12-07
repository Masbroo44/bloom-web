import { ecrire, lireListe } from '../lib/stockage.js';
import { attenteRestante, cleDuCode, codeJuste, messageAttente, noterCodeFaux, oublierEssais } from './totp.js';

// Les comptes du site, en version de démonstration : il n'y a pas de serveur
// pour le jury, tout reste dans ce navigateur. Même logique que l'app
// (bloom-app, src/demo/comptes.js), mêmes clés de stockage.
//
// Deux sortes de comptes :
// - les comptes de démonstration, écrits ici (utilisateur, partenaire, admin).
//   Leurs mots de passe sont donnés au jury à part, jamais dans le dépôt. On
//   garde seulement l'empreinte SHA-256 de « sel + mot de passe », calculée par
//   le navigateur (crypto.subtle) ;
// - les comptes créés dans ce navigateur (clé « bloom.serveur.comptes ») :
//   l'e-mail, le pseudo, un sel aléatoire de 16 octets et l'empreinte PBKDF2
//   (SHA-256, 100 000 tours) du mot de passe. Jamais le mot de passe.
//
// Le rôle vient TOUJOURS de la liste ci-dessous : un compte créé est un
// utilisateur, même si on modifie le stockage à la main.
//
// Le compte admin demande en plus un code à 6 chiffres (TOTP, voir totp.js).
// Son secret est seulement gardé chiffré ici, avec le mot de passe admin.
//
// Limite à connaître : ce fichier est envoyé au navigateur. L'empreinte cache le
// mot de passe à la lecture, mais n'empêche pas quelqu'un d'essayer des mots de
// passe un par un. La vraie authentification (serveur, hash lent et salé,
// cookies sécurisés, blocage après plusieurs essais) est décrite dans
// references/auth-prevue.md.

export const COMPTES_DEMO = [
  {
    id: 'utilisateur',
    email: 'demo.utilisateur@bloom.example',
    role: 'utilisateur',
    nom: 'Utilisateur',
    sel: 'fc475069c9c5ed6a02a71ca737fef46a',
    empreinte: '3c4dbdd43f3126ecafebf4ee4937ef5035ebcb5c07ed401943a6ddc834f84be7',
  },
  {
    id: 'partenaire',
    email: 'demo.partenaire@bloom.example',
    role: 'partenaire', // le coach : il publie des événements et anime des groupes
    nom: 'Camille', // le coach inventé des exemples, comme dans l'app
    exemple: true, // affiché avec la mention « Exemple »
    sel: '65d2707208d890a6e1b98c274a0e67e1',
    empreinte: '08290d0de6abea25f95df71159018fbe22ee8adb6f682dd2166e29b6115ee710',
  },
  {
    id: 'admin',
    email: 'demo.admin@bloom.example',
    role: 'admin', // l'équipe BLOOM : modère les événements et les comptes
    nom: 'Équipe BLOOM',
    sel: '11a9c0189b72e31a50830af85b19c14f',
    empreinte: '0f4145189af06b29240383e2391a54c8d3fc7eb0c642b751614022bcbdd6aa38',
    // Le secret du code à 6 chiffres, chiffré avec le mot de passe admin
    // (scripts/chiffrer-totp.mjs). Le même dans l'app.
    totp: {
      sel: 'fc15f0c5517b9ccfcb54ec9c98910edf',
      iv: '5e057f67bb771966df38c24c',
      chiffre: '94b4821f74b95c54d937ca0351f82dd673a1e9b2975fbbb9a4965a81a6ec976c7105b5b4',
    },
  },
];

const CLE_COMPTES = 'serveur.comptes'; // les comptes créés dans ce navigateur
const TOURS = 100000; // tours de PBKDF2 pour les comptes créés
export const MOT_DE_PASSE_MINIMUM = 10;

// Un compte créé lisible : identifiant, e-mail, pseudo, sel et empreinte en texte
const estUnCompte = (c) => ['id', 'email', 'pseudo', 'sel', 'empreinte'].every((champ) => typeof c?.[champ] === 'string');
const comptesGardes = () => lireListe(CLE_COMPTES, estUnCompte);

// Ce que les pages voient d'un compte : jamais le sel ni l'empreinte.
// Le pseudo d'un compte créé sert de nom. Le rôle n'est jamais lu dans le stockage.
const vueDemo = ({ id, email, role, nom, exemple = false }) => ({ id, email, role, nom, exemple, demo: true });
const vueCree = (c) => ({
  id: c.id,
  email: c.email,
  nom: c.pseudo,
  role: 'utilisateur',
  cree: true,
  creeLe: typeof c.creeLe === 'string' ? c.creeLe : '',
  suspendu: c.suspendu === true,
});

export function comptesCrees() {
  return comptesGardes().map(vueCree);
}

export function tousLesComptes() {
  return [...COMPTES_DEMO.map(vueDemo), ...comptesCrees()];
}

// Le compte qui porte cet identifiant, ou null. Un compte suspendu n'ouvre pas de session.
export function compteParId(id) {
  const compte = tousLesComptes().find((c) => c.id === id) ?? null;
  return compte && !compte.suspendu ? compte : null;
}

// crypto.subtle n'existe que sur une adresse sécurisée (https ou localhost).
export const connexionPossible = () => Boolean(globalThis.crypto?.subtle);

const enHexa = (octets) => [...new Uint8Array(octets)].map((o) => o.toString(16).padStart(2, '0')).join('');

// Empreinte SHA-256 d'un texte (comptes de démonstration)
async function empreinteSha256(texte) {
  return enHexa(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte)));
}

// Empreinte PBKDF2 d'un mot de passe (comptes créés), même calcul que l'app
async function empreintePbkdf2(motDePasse, sel) {
  const cle = await crypto.subtle.importKey('raw', new TextEncoder().encode(motDePasse), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(sel), iterations: TOURS },
    cle,
    256,
  );
  return enHexa(bits);
}

// Un petit délai, comme la réponse d'un serveur
const attendre = (ms) => new Promise((fin) => setTimeout(fin, ms));

// Le compte admin dont le mot de passe est juste, en attente de son code
// (gardé en mémoire seulement, 5 minutes au plus)
let codeAttendu = null;

// Renvoie le compte si l'e-mail et le mot de passe sont bons. Sinon, une erreur
// avec le même message dans les deux cas : on ne dit pas si l'e-mail existe.
// Pour l'admin, renvoie { codeDemande: true } : il reste le code à 6 chiffres.
export async function verifierConnexion(email, motDePasse) {
  await attendre(400);
  const adresse = email.trim().toLowerCase();
  const demo = COMPTES_DEMO.find((c) => c.email === adresse);
  const cree = demo ? null : comptesGardes().find((c) => c.email === adresse);
  // L'empreinte est calculée même si l'e-mail est inconnu : la réponse prend le même temps.
  const empreinte = demo
    ? await empreinteSha256(demo.sel + motDePasse)
    : await empreintePbkdf2(motDePasse, cree?.sel ?? 'e-mail inconnu');
  const attendue = (demo ?? cree)?.empreinte;
  if (!attendue || empreinte !== attendue) throw new Error('E-mail ou mot de passe incorrect.');
  if (cree?.suspendu === true) throw new Error('Ce compte est suspendu par l’équipe BLOOM.');
  if (demo?.totp) {
    if (attenteRestante() > 0) throw new Error(messageAttente());
    codeAttendu = { compte: vueDemo(demo), cle: await cleDuCode(motDePasse, demo.totp), jusqua: Date.now() + 5 * 60 * 1000 };
    return { codeDemande: true };
  }
  return demo ? vueDemo(demo) : vueCree(cree);
}

// Deuxième étape de l'admin : le code à 6 chiffres. Renvoie le compte, ou une
// erreur. 5 codes faux, puis 5 minutes d'attente (totp.js).
export async function verifierCode(code) {
  await attendre(300);
  if (!codeAttendu || Date.now() > codeAttendu.jusqua) {
    codeAttendu = null;
    throw new Error('Le délai est passé : reconnecte-toi.');
  }
  if (attenteRestante() > 0) throw new Error(messageAttente());
  if (!(await codeJuste(codeAttendu.cle, code.trim()))) {
    const restants = noterCodeFaux();
    if (restants === 0) {
      codeAttendu = null; // après l'attente, il faudra redonner le mot de passe
      throw new Error(messageAttente());
    }
    throw new Error(`Code incorrect. Encore ${restants} essai${restants > 1 ? 's' : ''}.`);
  }
  oublierEssais();
  const { compte } = codeAttendu;
  codeAttendu = null;
  return compte;
}

// « Annuler » pendant le code : on oublie la clé du code.
export function annulerCode() {
  codeAttendu = null;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Vérifie le formulaire « Créer un compte ». Renvoie le message d'erreur, ou ''.
export function verifierChamps({ email, pseudo, motDePasse }) {
  if (!EMAIL.test(email.trim())) return 'Écris une adresse e-mail valide.';
  if (pseudo.trim().length < 2) return 'Choisis un pseudo d’au moins 2 lettres.';
  if (motDePasse.length < MOT_DE_PASSE_MINIMUM) {
    return `Ton mot de passe doit faire au moins ${MOT_DE_PASSE_MINIMUM} caractères.`;
  }
  return '';
}

// Crée un compte « utilisateur » dans ce navigateur et le renvoie.
export async function enregistrerCompte({ email, pseudo, motDePasse }) {
  const erreur = verifierChamps({ email, pseudo, motDePasse });
  if (erreur) throw new Error(erreur);
  await attendre(400);
  const adresse = email.trim().toLowerCase();
  if (tousLesComptes().some((c) => c.email === adresse)) throw new Error('Un compte existe déjà avec cette adresse.');
  const sel = enHexa(crypto.getRandomValues(new Uint8Array(16)));
  const compte = {
    id: `c-${enHexa(crypto.getRandomValues(new Uint8Array(6)))}`,
    email: adresse,
    pseudo: pseudo.trim().slice(0, 30),
    sel,
    empreinte: await empreintePbkdf2(motDePasse, sel),
    creeLe: new Date().toISOString().slice(0, 10), // le jour seulement
  };
  if (!ecrire(CLE_COMPTES, [...comptesGardes(), compte])) {
    throw new Error('Le navigateur n’a pas pu enregistrer le compte.');
  }
  return vueCree(compte);
}

// ---------- Administration ----------
// Suspendre, réactiver ou supprimer un compte créé. Les comptes de
// démonstration ne changent pas. Réservé au compte admin.
function verifierAdmin(admin) {
  if (admin?.role !== 'admin') throw new Error('Réservé à l’équipe BLOOM.');
}

export async function suspendreCompte(admin, id, suspendu) {
  await attendre(250);
  verifierAdmin(admin);
  ecrire(CLE_COMPTES, comptesGardes().map((c) => (c.id === id ? { ...c, suspendu } : c)));
}

// Supprime le compte, et ses inscriptions et alertes (les places se libèrent).
export async function supprimerCompte(admin, id) {
  await attendre(250);
  verifierAdmin(admin);
  ecrire(CLE_COMPTES, comptesGardes().filter((c) => c.id !== id));
  for (const cle of ['serveur.inscriptions', 'serveur.alertes']) {
    ecrire(cle, lireListe(cle, (x) => x && typeof x === 'object' && x.compte !== id));
  }
}
