// Réglages des animations de BLOOM, au même endroit pour tout le site.
// BLOOM doit apaiser : mouvements lents, une seule courbe douce, aucun rebond.
// Durées en secondes (framer-motion). Le CSS reçoit les mêmes valeurs via des
// variables (voir en bas du fichier).

// Une seule courbe « ease-out » douce : démarre vite, ralentit longuement, sans dépasser.
export const COURBE = [0.22, 1, 0.36, 1];

export const DUREES = {
  bulle: 0.6, // bulle de l'onglet actif qui glisse dans le menu
  pageEntree: 0.45, // fondu d'arrivée d'une page
  pageSortie: 0.3, // fondu de départ de la page précédente
  apparition: 0.6, // bloc qui apparaît au défilement
  section: 0.7, // section entière qui apparaît au défilement (accueil)
  compteur: 1.2, // chiffres clés de la page Données
  survol: 0.3, // carte qui se soulève (CSS)
  appui: 0.2, // bouton qui s'enfonce (CSS)
  entete: 0.45, // couleurs de l'en-tête entre l'accueil et les autres pages (CSS)
};

export const DISTANCES = {
  page: 8, // glissement vertical d'une page qui arrive (px)
  apparition: 10, // glissement d'un bloc qui apparaît (px)
  section: 24, // montée d'une section entière qui apparaît (px)
  parallaxe: 140, // décalage maximal de la photo du haut de l'accueil (px)
  etirementBulle: 1.04, // étirement horizontal maximal de la bulle du menu
};

export const DECALAGE_APPARITION = 0.08; // entre deux blocs d'une même liste

// Transition « douce » prête à l'emploi pour framer-motion
export const doux = (duree, delai = 0) => ({ duration: duree, ease: COURBE, delay: delai });

// Fondu + glissement vertical, en n'animant que opacity et transform (calculés
// par la carte graphique : le mouvement reste fluide même si la page travaille).
// `transitionEnd` retire la transformation à la fin (sinon les éléments fixés
// en bas de l'écran se placeraient par rapport au bloc animé).
// `sansMouvement` (animations réduites) : fondu seul, sans glissement.
export function fonduGlisse(distance, duree, delai = 0, sansMouvement = false) {
  const depart = sansMouvement ? 0 : distance;
  return {
    initial: { opacity: 0, transform: `translateY(${depart}px)` },
    visible: {
      opacity: 1,
      transform: 'translateY(0px)',
      transition: doux(duree, delai),
      transitionEnd: { transform: 'none' },
    },
  };
}

// Les mêmes réglages pour le CSS (survol, appui, en-tête)
const racine = document.documentElement.style;
racine.setProperty('--courbe-douce', `cubic-bezier(${COURBE.join(', ')})`);
racine.setProperty('--duree-survol', `${DUREES.survol}s`);
racine.setProperty('--duree-appui', `${DUREES.appui}s`);
racine.setProperty('--duree-entete', `${DUREES.entete}s`);
