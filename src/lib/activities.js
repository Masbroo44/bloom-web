// Activités de DÉMONSTRATION uniquement. Aucune n'est réelle : pas de partenaire
// réel, pas d'événement réel. Toutes portent l'étiquette « Démonstration » dans l'UI.
// Les lieux sont des zones génériques de Toulouse (territoire test des données),
// pas des adresses de partenaires inventés.
//
// L'inscription/désinscription et l'état « complet » fonctionnent réellement, mais
// le stockage est LOCAL (navigateur) tant que la Phase 4 (serveur + comptes validés
// par la cyber) n'est pas en place.

export const ACTIVITIES = [
  {
    id: 'demo-marche-collective',
    titre: 'Marche douce collective',
    cat: 'souffler',
    zone: 'Jardin des Plantes (secteur)',
    date: '2026-11-15',
    heure: '10:00',
    duree: '45 min',
    effort: 'doux',
    capacite: 12,
    deja: 5, // places déjà réservées (démo)
    resume: 'Une boucle tranquille pour couper mentalement, sans performance ni chrono.',
    details:
      "Rendez-vous pour une marche lente en petit groupe, pensée pour les personnes qui " +
      "passent la journée assises. On avance à son rythme. Prévoir de l'eau et des chaussures confortables.",
  },
  {
    id: 'demo-pause-active',
    titre: 'Pause active 15 minutes',
    cat: 'bouger',
    zone: 'Quartier Compans-Caffarelli',
    date: '2026-11-16',
    heure: '12:30',
    duree: '15 min',
    effort: 'modéré',
    capacite: 8,
    deja: 3,
    resume: 'Micro-pause d’étirements et de mobilité entre deux créneaux de télétravail.',
    details:
      'Quelques mouvements simples de mobilité pour le dos et la nuque, à faire en tenue de ville. ' +
      'Idéal pour couper une longue période assise, au travail comme à la maison.',
  },
  {
    id: 'demo-decouverte-marche',
    titre: 'Découverte d’un marché de quartier',
    cat: 'manger',
    zone: 'Marché Saint-Aubin (secteur)',
    date: '2026-11-17',
    heure: '09:30',
    duree: '1 h',
    capacite: 10,
    deja: 10, // COMPLET pour démontrer l'état « complet »
    resume: 'Balade gourmande pour repérer les étals de produits frais de saison.',
    details:
      'Petit tour collectif d’un marché de plein-vent pour apprendre à composer un panier de saison ' +
      'à petit budget. Les jours et horaires des marchés proviennent des données publiques de la ville.',
  },
  {
    id: 'demo-footing-debutant',
    titre: 'Footing débutant très lent',
    cat: 'bouger',
    zone: 'Prairie des Filtres (secteur)',
    date: '2026-11-18',
    heure: '18:15',
    duree: '30 min',
    effort: 'doux',
    capacite: 15,
    deja: 7,
    resume: 'Premier footing sans pression, alternance marche et course.',
    details:
      'Séance d’initiation en groupe, sans classement ni chrono. On s’arrête dès qu’on en a besoin. ' +
      'Le parcours exact est choisi sur place (le site ne calcule pas d’itinéraire).',
  },
];

export function getActivity(id) {
  return ACTIVITIES.find((a) => a.id === id) ?? null;
}

const KEY = 'bloom.demo.inscriptions';

export function readInscriptions() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function writeInscriptions(ids) {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    /* stockage indisponible : on garde l'état en mémoire pour la session */
  }
}

// Nombre de places occupées = base de démo + 1 si l'utilisateur est inscrit.
export function occupancy(activity, registered) {
  return activity.deja + (registered ? 1 : 0);
}
export function isFull(activity, registered) {
  return occupancy(activity, registered) >= activity.capacite;
}
export function spotsLeft(activity, registered) {
  return Math.max(0, activity.capacite - occupancy(activity, registered));
}
