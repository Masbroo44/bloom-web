// Activités d'EXEMPLE (maquette V5, frames W05/W06/W11). Aucune n'est réelle :
// pas de partenaire, pas de créneau réel. Elles s'affichent toujours avec le
// préfixe « Exemple · ». Les dates sont calculées à partir d'aujourd'hui
// (`jour` = nombre de jours à ajouter) pour ne jamais montrer un créneau passé.
// `lieuId` relie l'activité à un vrai lieu des données publiques (carte).
//
// L'inscription et l'alerte « place libérée » sont enregistrées dans le
// navigateur seulement (aucun envoi) tant que la cyber n'a pas validé les comptes.

export const ACTIVITIES = [
  {
    id: 'marche-du-midi',
    titre: 'La marche du midi',
    cat: 'bouger',
    jour: 0,
    heure: '12:30',
    duree: '30 min',
    niveau: 'Facile',
    lieu: 'Square Charles de Gaulle',
    rendezVous: 'Rendez-vous à l’entrée du square',
    lieuId: 'espaces-verts-4020',
    capacite: 12,
    deja: 6,
    description: 'Une marche lente de 30 minutes, à ton rythme. Rien à apporter.',
  },
  {
    id: 'yoga-doux',
    titre: 'Yoga doux',
    cat: 'souffler',
    jour: 1,
    heure: '12:15',
    lieu: 'Prairie des Filtres',
    lieuId: 'espaces-verts-2038',
    capacite: 15,
    deja: 15, // complet (W06)
  },
  {
    id: 'etirements-meme-jour',
    titre: 'Étirements en plein air',
    cat: 'bouger',
    jour: 1,
    heure: '12:30',
    lieu: 'Jardin des Plantes',
    lieuId: 'espaces-verts-385',
    capacite: 12,
    deja: 8,
  },
  {
    id: 'marche-lente',
    titre: 'Marche lente',
    cat: 'bouger',
    jour: 1,
    heure: '12:45',
    lieu: 'Prairie des Filtres',
    lieuId: 'espaces-verts-2038',
    capacite: 12,
    deja: 4,
  },
  {
    id: 'etirements',
    titre: 'Étirements en plein air',
    cat: 'bouger',
    jour: 2,
    heure: '12:30',
    lieu: 'Jardin des Plantes',
    lieuId: 'espaces-verts-385',
    capacite: 12,
    deja: 8,
  },
  {
    id: 'renfo-leger',
    titre: 'Renfo léger',
    cat: 'bouger',
    jour: 5,
    heure: '18:00',
    lieu: 'Compans-Caffarelli',
    lieuId: 'espaces-verts-3201',
    capacite: 12,
    deja: 4,
  },
];

export function getActivity(id) {
  return ACTIVITIES.find((a) => a.id === id) ?? null;
}

// ---------- Dates et heures au format Figma ----------

export function dateDe(activite, aujourdhui = new Date()) {
  const d = new Date(aujourdhui);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + activite.jour);
  return d;
}

// « Aujourd’hui » ou « Jeu. 12 nov. » (majuscule) / « jeu. 12 nov. »
export function jourTexte(activite, { majuscule = true } = {}) {
  if (activite.jour === 0) return majuscule ? 'Aujourd’hui' : 'aujourd’hui';
  const d = dateDe(activite);
  const semaine = d.toLocaleDateString('fr-FR', { weekday: 'short' });
  const mois = d.toLocaleDateString('fr-FR', { month: 'short' });
  const texte = `${semaine} ${d.getDate()} ${mois}`;
  return majuscule ? texte.charAt(0).toUpperCase() + texte.slice(1) : texte;
}

// « 12h30 », « 18h »
export function heureTexte(activite) {
  const [h, m] = activite.heure.split(':');
  return m === '00' ? `${Number(h)}h` : `${Number(h)}h${m}`;
}

// Le midi = créneau qui commence entre 11 h 30 et 14 h.
export function estLeMidi(activite) {
  const [h, m] = activite.heure.split(':').map(Number);
  const minutes = h * 60 + m;
  return minutes >= 11 * 60 + 30 && minutes <= 14 * 60;
}

// ---------- Inscriptions et alertes (stockage local) ----------

const CLE_INSCRIPTIONS = 'bloom.demo.inscriptions';
const CLE_ALERTES = 'bloom.demo.alertes';

function lire(cle) {
  try {
    const brut = localStorage.getItem(cle);
    return brut ? JSON.parse(brut) : [];
  } catch {
    return [];
  }
}
function ecrire(cle, valeur) {
  try {
    localStorage.setItem(cle, JSON.stringify(valeur));
  } catch {
    /* stockage indisponible : l'état reste en mémoire pour la session */
  }
}

export const readInscriptions = () => lire(CLE_INSCRIPTIONS);
export const writeInscriptions = (ids) => ecrire(CLE_INSCRIPTIONS, ids);
export const readAlertes = () => lire(CLE_ALERTES);
export const writeAlertes = (ids) => ecrire(CLE_ALERTES, ids);

// Places occupées = places d'exemple + 1 si l'utilisateur est inscrit.
export function occupancy(activity, registered) {
  return activity.deja + (registered ? 1 : 0);
}
export function isFull(activity, registered) {
  return occupancy(activity, registered) >= activity.capacite;
}
export function spotsLeft(activity, registered) {
  return Math.max(0, activity.capacite - occupancy(activity, registered));
}
