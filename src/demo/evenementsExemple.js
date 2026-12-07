// Les événements de démonstration : un coach fictif et des activités BLOOM
// dans de vrais lieux de Toulouse (identifiants de lieux.geojson).
// TOUT est inventé, sauf les lieux : chaque événement porte `exemple: true`,
// et l'app comme le site affichent la mention « Exemple » à côté.
// Ce fichier est le même dans bloom-app et dans bloom-web (copie conforme).
//
// Les dates suivent le jour où l'on ouvre l'app : `dans` = dans combien de
// jours (0 : aujourd'hui). La démo a donc toujours des événements à venir.

// Le coach fictif. Son nom est toujours affiché avec « Exemple ».
export const COACH_EXEMPLE = {
  id: 'coach-exemple',
  pseudo: 'Camille',
  presentation: 'Coach partenaire',
};

export const EVENEMENTS_EXEMPLE = [
  {
    id: 'ex-marche-reynerie',
    titre: 'Marche autour du lac de la Reynerie',
    sorte: 'bouger',
    lieu: 'installations-sportives-196',
    lieuNom: 'Lac de la Reynerie',
    rendezVous: 'Devant la station de fitness, au bord du lac',
    dans: 0,
    heure: '18:30', // aujourd'hui, en fin de journée : encore à venir pendant une démonstration
    minutes: 40,
    places: 12,
    dejaInscrits: 7,
    niveau: 'Facile',
    description: 'Un tour du lac à pied, sans se presser. On parle si on veut, on se tait si on préfère. Rien à apporter.',
  },
  {
    id: 'ex-etirements-plantes',
    titre: 'Étirements en plein air',
    sorte: 'souffler',
    lieu: 'espaces-verts-385',
    lieuNom: 'Jardin des Plantes',
    rendezVous: 'À l’entrée principale du jardin',
    dans: 1,
    heure: '12:30',
    minutes: 30,
    places: 12,
    dejaInscrits: 6,
    niveau: 'Facile',
    description: 'Des étirements doux en plein air, à ton rythme. Rien à apporter.',
  },
  {
    id: 'ex-yoga-grand-rond',
    titre: 'Yoga doux',
    sorte: 'souffler',
    lieu: 'espaces-verts-269',
    lieuNom: 'Jardin du Grand Rond',
    rendezVous: 'Sur la pelouse centrale',
    dans: 2,
    heure: '12:15',
    minutes: 30,
    places: 15,
    dejaInscrits: 15,
    niveau: 'Facile',
    description: 'Quelques postures simples et beaucoup de respiration. Un tapis ou une serviette suffit.',
  },
  {
    id: 'ex-respiration-daurade',
    titre: 'Pause respiration au bord de la Garonne',
    sorte: 'souffler',
    lieu: 'espaces-verts-318',
    lieuNom: 'Jardin du port de la Daurade',
    rendezVous: 'Au bord de l’eau, face à la Garonne',
    dans: 3,
    heure: '18:00',
    minutes: 20,
    places: 10,
    dejaInscrits: 4,
    niveau: 'Facile',
    description: 'Vingt minutes pour souffler après la journée : respiration lente, puis un moment de silence.',
  },
  {
    id: 'ex-marche-victor-hugo',
    titre: 'Balade jusqu’au marché Victor-Hugo',
    sorte: 'manger',
    lieu: 'marches-1',
    lieuNom: 'Marché Victor-Hugo',
    rendezVous: 'Devant l’entrée du marché couvert',
    dans: 4,
    heure: '11:00',
    minutes: 45,
    places: 8,
    dejaInscrits: 2,
    niveau: 'Facile',
    description: 'On marche un peu, puis on fait le tour des étals de saison. Chacun achète ce qu’il veut, ou rien.',
    fermeLundi: true, // le marché est fermé le lundi : la date passe au mardi
  },
  {
    id: 'ex-marche-sesquieres',
    titre: 'Marche au lac de Sesquières',
    sorte: 'bouger',
    lieu: 'installations-sportives-107',
    lieuNom: 'Base de loisirs de Sesquières',
    rendezVous: 'À l’entrée de la base de loisirs',
    dans: 5,
    heure: '10:00',
    minutes: 60,
    places: 20,
    dejaInscrits: 9,
    niveau: 'Modéré',
    description: 'Une marche d’une heure autour du lac, avec deux pauses pour regarder l’eau.',
  },
  {
    id: 'ex-renfo-argoulets',
    titre: 'Renfo léger',
    sorte: 'bouger',
    lieu: 'installations-sportives-143',
    lieuNom: 'Station fitness des Argoulets',
    rendezVous: 'Aux agrès de la station fitness',
    dans: 6,
    heure: '18:30',
    minutes: 30,
    places: 10,
    dejaInscrits: 3,
    niveau: 'Modéré',
    description: 'Des mouvements simples avec le poids du corps, adaptés à chacun.',
  },
];

// Les groupes de démonstration (A60 à A64), avec leurs premiers messages.
// `prive` : sur invitation, invisible dans la recherche.
export const GROUPES_EXEMPLE = [
  {
    id: 'gr-pause-compans',
    nom: 'Pause du midi Compans',
    description: 'On sort marcher un peu entre midi et deux.',
    prive: true,
    membres: 8,
    membre: true, // la personne fait partie de ce groupe dès le départ
  },
  {
    id: 'gr-coureurs-canal',
    nom: 'Coureurs du Canal',
    description: 'Footing doux le long du canal du Midi, sans chrono.',
    prive: false,
    membres: 31,
    membre: true,
  },
  {
    id: 'gr-yoga-berges',
    nom: 'Yoga des Berges',
    description: 'Yoga doux sur les berges de la Garonne, quand il fait beau.',
    prive: false,
    membres: 23,
    membre: false,
  },
];

// Les messages déjà écrits dans les groupes. `il y a` : en minutes.
export const MESSAGES_EXEMPLE = [
  { groupe: 'gr-pause-compans', auteur: 'Sam', texte: 'Qui est partant pour marcher jeudi à 12h30 ?', ilYa: 180 },
  { groupe: 'gr-pause-compans', auteur: 'Camille', coach: true, texte: 'Moi ! On part du square Charles-de-Gaulle ?', ilYa: 150 },
  { groupe: 'gr-pause-compans', auteur: 'Léa', texte: 'Parfait, à jeudi.', ilYa: 90 },
  { groupe: 'gr-coureurs-canal', auteur: 'Malik', texte: 'Footing doux samedi 9h, départ Ponts-Jumeaux.', ilYa: 600 },
  { groupe: 'gr-coureurs-canal', auteur: 'Camille', coach: true, texte: 'Je serai là. Rythme tranquille, on s’attend.', ilYa: 540 },
  { groupe: 'gr-yoga-berges', auteur: 'Inès', texte: 'Séance dimanche matin si le soleil est là.', ilYa: 1440 },
  // Des propositions (A61, A64) : une simple idée entre membres, pas un événement officiel
  {
    groupe: 'gr-pause-compans',
    auteur: 'Sam',
    texte: '',
    ilYa: 200,
    proposition: { sorte: 'sortie', titre: 'Marche jeudi 12h30', ou: 'Square Charles-de-Gaulle', quand: 'Jeudi · 12h30', partants: 3 },
  },
  {
    groupe: 'gr-pause-compans',
    auteur: 'Chloé',
    texte: '',
    ilYa: 60,
    proposition: { sorte: 'pause', titre: 'Pause respiration vendredi 10h30', ou: 'Au bureau, 5 minutes', quand: 'Vendredi · 10h30', partants: 2 },
  },
];

// Les réponses du coach fictif, écrites à l'avance. Quand on écrit dans un
// groupe, l'une d'elles arrive quelques secondes plus tard (marquée « Exemple »).
export const REPONSES_COACH = [
  'Merci pour ton message ! On en reparle sur place.',
  'Bonne idée. Je la propose aux autres.',
  'Avec plaisir. Prends ton temps, on s’adapte au rythme de chacun.',
];

// La date d'un événement de démonstration, à partir d'aujourd'hui (« 2026-12-02 »).
export function dateExemple(evenement, aujourdhui = new Date()) {
  const date = new Date(aujourdhui.getFullYear(), aujourdhui.getMonth(), aujourdhui.getDate() + evenement.dans);
  if (evenement.fermeLundi && date.getDay() === 1) date.setDate(date.getDate() + 1);
  const deuxChiffres = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${deuxChiffres(date.getMonth() + 1)}-${deuxChiffres(date.getDate())}`;
}
