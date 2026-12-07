import { motion, useReducedMotionConfig } from 'framer-motion';
import { DECALAGE_APPARITION, DISTANCES, DUREES, fonduGlisse } from '../motion.js';

// Fondu à l'apparition au défilement, une seule fois. `rang` décale un peu
// chaque bloc d'une liste (effet en cascade). `as` choisit la balise (div, li…).
// `distance` (px) et `duree` (s) : pour une section entière, une montée un peu
// plus visible (accueil). Les autres attributs (aria-…, id) sont transmis à la
// balise. Seuls opacity et transform sont animés (calculés par la carte
// graphique, donc fluides).
export default function Apparition({ rang = 0, as = 'div', distance = DISTANCES.apparition, duree = DUREES.apparition, children, ...autres }) {
  const Balise = motion[as];
  // Animations réduites (système ou réglage BLOOM, via MotionConfig) : fondu seul
  const reduit = useReducedMotionConfig();
  const anim = fonduGlisse(distance, duree, Math.min(rang, 8) * DECALAGE_APPARITION, reduit);
  return (
    <Balise
      {...autres}
      initial={anim.initial}
      whileInView={anim.visible}
      viewport={{ once: true, margin: '0px 0px -40px 0px' }}
    >
      {children}
    </Balise>
  );
}
