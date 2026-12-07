import { useCallback, useEffect, useState } from 'react';
import { ecrire, lire, lireListe } from '../lib/stockage.js';
import { jourIso } from '../lib/dates.js';
import { tousLesComptes } from '../auth/comptesDemo.js';
import {
  COACH_EXEMPLE,
  EVENEMENTS_EXEMPLE,
  GROUPES_EXEMPLE,
  MESSAGES_EXEMPLE,
  REPONSES_COACH,
  dateExemple,
} from './evenementsExemple.js';

// Le « serveur » de démonstration du site : il n'y a pas de serveur pour le
// jury, tout est gardé dans ce navigateur (localStorage). Même logique et mêmes
// clés que l'app (bloom-app, src/demo/serveur.js). Chaque fonction répond un
// peu plus tard, comme un vrai serveur : les pages savent déjà attendre une
// réponse le jour où un vrai serveur arrivera.
//
// Ce qui est gardé (clés « bloom.serveur.… ») :
// - evenements   : les événements publiés par un coach dans ce navigateur
// - modifs       : les événements masqués ou retirés par l'admin
// - inscriptions : { compte, evenement, rappel }
// - alertes      : { compte, evenement } (« Me prévenir si une place se libère »)
// - signalements : { evenement, jour }
// - messages     : les messages écrits dans les groupes
// (les comptes créés sont dans « bloom.serveur.comptes », voir auth/comptesDemo.js ;
// la clé « groupes » de l'app n'existe pas ici : le site ne crée pas de groupe)
// Rien n'est envoyé. « Effacer mes données » efface tout.

const attendre = (ms = 300) => new Promise((fin) => setTimeout(fin, ms));
const garder = (cle, valeurs) => {
  if (!ecrire(`serveur.${cle}`, valeurs)) throw new Error('Le navigateur n’a pas pu enregistrer.');
};
const nouvelId = (debut) => `${debut}-${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
const pseudoDe = (id) => tousLesComptes().find((c) => c.id === id)?.nom ?? 'Un utilisateur BLOOM';

// Ce qu'on relit est vérifié, comme dans l'app : une valeur abîmée ou modifiée
// à la main est écartée, jamais affichée telle quelle (aucune page ne plante).
const estTexte = (valeur) => typeof valeur === 'string';
const estUnEvenement = (e) =>
  ['id', 'titre', 'lieu', 'lieuNom', 'niveau', 'description', 'organisateur', 'organisateurNom'].every((champ) => estTexte(e?.[champ])) &&
  /^\d{4}-\d{2}-\d{2}$/.test(e.date) &&
  /^\d{2}:\d{2}$/.test(e.heure) &&
  Number.isFinite(e.minutes) &&
  Number.isFinite(e.places) &&
  (e.rendezVous == null || estTexte(e.rendezVous));
const estUneInscription = (i) => estTexte(i?.compte) && estTexte(i.evenement); // aussi pour les alertes
const estUnSignalement = (s) => estTexte(s?.evenement) && estTexte(s.jour);
const estUnMessage = (m) =>
  ['id', 'groupe', 'auteur', 'texte', 'le'].every((champ) => estTexte(m?.[champ])) &&
  (m.proposition == null || estTexte(m.proposition.titre));
const VERIFS = {
  evenements: estUnEvenement,
  inscriptions: estUneInscription,
  alertes: estUneInscription,
  signalements: estUnSignalement,
  messages: estUnMessage,
};
// Une liste du « serveur », sans les éléments illisibles
const liste = (cle) => lireListe(`serveur.${cle}`, (x) => Boolean(x) && typeof x === 'object' && VERIFS[cle](x));
// Les modifications de l'admin : { id: 'masque' | 'retire' }, sinon un objet vide
function lireModifs() {
  const modifs = lire('serveur.modifs', {});
  return modifs && typeof modifs === 'object' && !Array.isArray(modifs) ? modifs : {};
}

// ---------- Événements ----------

// Tous les événements, triés par date puis par heure. `masques` : l'admin voit
// aussi les événements masqués.
function lireEvenements({ masques = false } = {}) {
  const modifs = lireModifs();
  const inscriptions = liste('inscriptions');
  const exemples = EVENEMENTS_EXEMPLE.map((e) => ({
    ...e,
    date: dateExemple(e),
    exemple: true,
    organisateur: COACH_EXEMPLE.id,
    organisateurNom: COACH_EXEMPLE.pseudo,
  }));
  // Un événement créé ici n'est jamais un exemple, même si le stockage le prétend
  const crees = liste('evenements').map((e) => ({ ...e, exemple: false, dejaInscrits: 0 }));
  return [...exemples, ...crees]
    .filter((e) => modifs[e.id] !== 'retire')
    .map((e) => {
      const dIci = inscriptions.filter((i) => i.evenement === e.id).length;
      const inscrits = (e.exemple ? e.dejaInscrits : 0) + dIci; // « déjà inscrits » : seulement les exemples
      return { ...e, masque: modifs[e.id] === 'masque', inscrits, restantes: Math.max(0, e.places - inscrits) };
    })
    .filter((e) => masques || !e.masque)
    .sort((a, b) => (a.date + a.heure).localeCompare(b.date + b.heure));
}

export async function listerEvenements(options) {
  await attendre();
  return lireEvenements(options);
}

export async function lireEvenement(id) {
  await attendre(200);
  return lireEvenements({ masques: true }).find((e) => e.id === id) ?? null;
}

// Les événements publiés par ce coach (pour son espace)
// Les événements d'un coach : les siens, et pour le compte coach de
// démonstration (Camille, le coach inventé des exemples) les 7 exemples aussi,
// comme dans l'app (bloom-app, ecrans/coach/EspaceCoach.jsx).
export async function evenementsDe(compte) {
  await attendre();
  const sonEvenement = (e) => e.organisateur === compte?.id || (compte?.id === 'partenaire' && e.exemple);
  return lireEvenements({ masques: true }).filter(sonEvenement);
}

export const NIVEAUX = ['Facile', 'Modéré', 'Soutenu'];
export const DUREES = [20, 30, 45, 60, 90];

// Vérifie le formulaire « Créer un événement ». Renvoie le message d'erreur, ou ''.
export function verifierEvenement(champs) {
  if (champs.titre.trim().length < 3) return 'Donne un titre d’au moins 3 lettres.';
  if (!champs.lieu) return 'Choisis un lieu dans la liste.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(champs.date) || champs.date < jourIso()) return 'Choisis une date à partir d’aujourd’hui.';
  if (!/^\d{2}:\d{2}$/.test(champs.heure)) return 'Choisis une heure.';
  const places = Number(champs.places);
  if (!Number.isInteger(places) || places < 1 || places > 100) return 'Indique un nombre de places entre 1 et 100.';
  if (champs.description.trim().length < 10) return 'Décris l’activité en quelques mots.';
  return '';
}

// Un coach publie un événement. Gratuit et ouvert à tous (règles de la maquette W19).
// `lieu` : un lieu des données publiques ({ id, titre, cat }). La sorte suit le lieu.
export async function creerEvenement(compte, champs, lieu) {
  await attendre(500);
  if (compte?.role !== 'partenaire') throw new Error('Réservé aux coachs.');
  const erreur = verifierEvenement({ ...champs, lieu: lieu?.id });
  if (erreur) throw new Error(erreur);
  const evenement = {
    id: nouvelId('ev'),
    titre: champs.titre.trim().slice(0, 60),
    sorte: ['bouger', 'souffler', 'manger'].includes(lieu.cat) ? lieu.cat : 'bouger',
    lieu: lieu.id,
    lieuNom: lieu.titre,
    rendezVous: champs.rendezVous.trim().slice(0, 80),
    date: champs.date,
    heure: champs.heure,
    minutes: DUREES.includes(Number(champs.minutes)) ? Number(champs.minutes) : 30,
    places: Number(champs.places),
    niveau: NIVEAUX.includes(champs.niveau) ? champs.niveau : NIVEAUX[0],
    description: champs.description.trim().slice(0, 280),
    organisateur: compte.id,
    organisateurNom: compte.nom,
    creeLe: jourIso(),
  };
  garder('evenements', [...liste('evenements'), evenement]);
  return evenement;
}

export async function supprimerEvenement(compte, id) {
  await attendre();
  const crees = liste('evenements');
  const evenement = crees.find((e) => e.id === id);
  const permis = compte?.role === 'admin' || (evenement && evenement.organisateur === compte?.id);
  if (!permis) throw new Error('Tu ne peux pas supprimer cet événement.');
  if (evenement) garder('evenements', crees.filter((e) => e.id !== id));
  else garder('modifs', { ...lireModifs(), [id]: 'retire' }); // un exemple : retiré
  garder('inscriptions', liste('inscriptions').filter((i) => i.evenement !== id));
  garder('alertes', liste('alertes').filter((a) => a.evenement !== id));
}

// L'admin masque un événement (il ne s'affiche plus pour les autres), ou le remontre.
export async function masquerEvenement(compte, id, masque) {
  await attendre();
  if (compte?.role !== 'admin') throw new Error('Réservé à l’équipe BLOOM.');
  const modifs = { ...lireModifs() };
  if (masque) modifs[id] = 'masque';
  else delete modifs[id];
  garder('modifs', modifs);
}

export async function signalerEvenement(id) {
  await attendre();
  garder('signalements', [...liste('signalements'), { evenement: id, jour: jourIso() }]);
}

// Les signalements d'un événement : [{ evenement, jour }]
export function signalementsDe(id) {
  return liste('signalements').filter((s) => s.evenement === id);
}

// Tous les signalements (tableau de bord admin)
export function tousLesSignalements() {
  return liste('signalements');
}

// ---------- Inscriptions ----------

export function estInscrit(compte, id) {
  return Boolean(compte) && liste('inscriptions').some((i) => i.compte === compte.id && i.evenement === id);
}

export async function sInscrire(compte, id, rappel = false) {
  await attendre(500);
  if (!compte) throw new Error('Connecte-toi pour t’inscrire.');
  const evenement = lireEvenements().find((e) => e.id === id);
  if (!evenement) throw new Error('Cet événement n’existe plus.');
  if (estInscrit(compte, id)) return evenement;
  if (evenement.restantes <= 0) throw new Error('Plus de place disponible.');
  garder('inscriptions', [...liste('inscriptions'), { compte: compte.id, evenement: id, rappel }]);
  garder('alertes', liste('alertes').filter((a) => !(a.compte === compte.id && a.evenement === id)));
  return evenement;
}

export async function seDesinscrire(compte, id) {
  await attendre();
  garder('inscriptions', liste('inscriptions').filter((i) => !(i.compte === compte?.id && i.evenement === id)));
}

export async function mesInscriptions(compte) {
  await attendre();
  const ids = liste('inscriptions').filter((i) => i.compte === compte?.id).map((i) => i.evenement);
  return lireEvenements().filter((e) => ids.includes(e.id));
}

// Toutes les inscriptions faites dans ce navigateur (tableau de bord admin)
export function nombreInscriptions() {
  return liste('inscriptions').length;
}

// Les pseudos des inscrits (le coach ne voit que ça : ni nom, ni contact).
// Pour un exemple, les personnes déjà inscrites sont des exemples elles aussi.
const PSEUDOS_EXEMPLE = ['Léa', 'Sam', 'Nour', 'Malik', 'Inès', 'Hugo', 'Jade', 'Yanis', 'Chloé', 'Tom', 'Emma', 'Noah', 'Lina', 'Adam', 'Zoé'];
export async function inscritsDe(id) {
  await attendre(200);
  const evenement = lireEvenements({ masques: true }).find((e) => e.id === id);
  const exemples = PSEUDOS_EXEMPLE.slice(0, evenement?.dejaInscrits ?? 0).map((pseudo) => ({ pseudo, exemple: true }));
  const ici = liste('inscriptions')
    .filter((i) => i.evenement === id)
    .map((i) => ({ pseudo: pseudoDe(i.compte) }));
  return [...ici, ...exemples];
}

export function alerteActive(compte, id) {
  return Boolean(compte) && liste('alertes').some((a) => a.compte === compte.id && a.evenement === id);
}

export async function activerAlerte(compte, id) {
  await attendre();
  if (!compte) throw new Error('Connecte-toi pour être prévenu.');
  if (!alerteActive(compte, id)) garder('alertes', [...liste('alertes'), { compte: compte.id, evenement: id }]);
}

// ---------- Groupes ----------

// Les groupes de démonstration (le site n'en crée pas). `membre` : la personne
// connectée en fait partie (pour le coach : les groupes qu'il anime).
// `dernier` : le texte du dernier message (ou le titre d'une proposition).
function lireGroupes(compte) {
  const messages = liste('messages');
  return GROUPES_EXEMPLE.map((g) => {
    // Les exemples du plus ancien au plus récent, puis ceux d'ici
    const exemples = MESSAGES_EXEMPLE.filter((m) => m.groupe === g.id).sort((a, b) => b.ilYa - a.ilYa);
    const dernier = [...exemples, ...messages.filter((m) => m.groupe === g.id)].at(-1);
    return {
      ...g,
      exemple: true,
      membre: Boolean(compte) && g.membre === true,
      dernier: dernier?.texte || dernier?.proposition?.titre || '',
    };
  });
}

// Les groupes dont la personne connectée fait partie
export async function mesGroupes(compte) {
  await attendre();
  return lireGroupes(compte).filter((g) => g.membre);
}

export async function lireGroupe(compte, id) {
  await attendre(200);
  return lireGroupes(compte).find((g) => g.id === id && g.membre) ?? null;
}

// ---------- Messages d'un groupe ----------

// Les messages du plus ancien au plus récent. `le` : la date, en texte ISO.
// Une proposition d'exemple ({ titre, ou, quand, partants }) s'affiche telle
// quelle : sur le site, on ne répond pas « Je viens » (c'est dans l'app).
function lireMessages(id) {
  const maintenant = Date.now();
  const exemples = MESSAGES_EXEMPLE.filter((m) => m.groupe === id).map((m, numero) => ({
    id: `ex-${id}-${numero}`,
    ...m,
    le: new Date(maintenant - m.ilYa * 60000).toISOString(),
    exemple: true,
  }));
  // Le site n'écrit que des messages avec un texte : un message vide n'est pas affiché
  const ici = liste('messages').filter((m) => m.groupe === id && m.texte);
  return [...exemples.sort((a, b) => a.le.localeCompare(b.le)), ...ici];
}

export async function messagesDe(id) {
  await attendre(200);
  return lireMessages(id);
}

// Envoie un message dans un groupe dont la personne fait partie.
export async function envoyerMessage(compte, groupe, texte) {
  await attendre(250);
  if (!compte) throw new Error('Connecte-toi pour écrire au groupe.');
  if (!lireGroupes(compte).some((g) => g.id === groupe && g.membre)) throw new Error('Tu ne fais pas partie de ce groupe.');
  const propre = texte.trim().slice(0, 500);
  if (!propre) throw new Error('Écris un message.');
  const message = {
    id: nouvelId('m'),
    groupe,
    auteur: compte.nom,
    compte: compte.id,
    texte: propre,
    le: new Date().toISOString(),
  };
  garder('messages', [...liste('messages'), message]);
  return message;
}

// Dans un groupe de démonstration, le coach fictif répond quelques secondes
// plus tard avec une réponse écrite à l'avance (marquée « Exemple »).
export function reponseDuCoach(groupe) {
  const deja = liste('messages').filter((m) => m.groupe === groupe && m.reponseCoach).length;
  const message = {
    id: nouvelId('m'),
    groupe,
    auteur: COACH_EXEMPLE.pseudo,
    coach: true,
    reponseCoach: true,
    exemple: true,
    texte: REPONSES_COACH[deja % REPONSES_COACH.length],
    le: new Date().toISOString(),
  };
  garder('messages', [...liste('messages'), message]);
  return message;
}

// ---------- Pour les pages ----------
// Charge une réponse du « serveur » et la garde. `recharger` relance la demande
// (sans effacer l'ancienne réponse, donc sans clignotement).
// `pret` passe à true à la première réponse (avant, `donnees` vaut null).
export function useServeur(demande, cles) {
  const [etat, setEtat] = useState({ donnees: null, erreur: '', pret: false });
  const [tour, setTour] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const demander = useCallback(demande, cles);
  useEffect(() => {
    let actif = true;
    demander()
      .then((donnees) => actif && setEtat({ donnees, erreur: '', pret: true }))
      .catch((e) => actif && setEtat({ donnees: null, erreur: e.message, pret: true }));
    return () => {
      actif = false;
    };
  }, [demander, tour]);
  const recharger = useCallback(() => setTour((t) => t + 1), []);
  return { ...etat, recharger };
}
