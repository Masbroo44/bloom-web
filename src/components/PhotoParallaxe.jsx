import { motion, useReducedMotionConfig, useScroll, useTransform } from 'framer-motion';
import { DISTANCES } from '../motion.js';

// Une vraie photo posée en fond d'un bloc (photo de l'accueil, bandeaux des
// pages), qui descend un peu moins vite que la page : une parallaxe légère.
// Animations réduites (système ou réglage BLOOM) : elle ne bouge pas.
// - miroir : la photo retournée horizontalement
// - cadrage : la partie de la photo à garder (object-position CSS)
// - prioritaire : photo du haut de page, chargée en premier
// Décorative : alt vide (le sens est porté par le texte de la page).
export default function PhotoParallaxe({
  src,
  largeur,
  hauteur,
  miroir = false,
  cadrage = 'center',
  prioritaire = false,
  className = '',
}) {
  const reduit = useReducedMotionConfig();
  const { scrollY } = useScroll();
  const decalage = useTransform(scrollY, [0, 800], [0, DISTANCES.parallaxe]);
  return (
    <motion.div className={`photo-parallaxe ${className}`} style={reduit ? undefined : { y: decalage }}>
      <img
        src={src}
        alt=""
        width={largeur}
        height={hauteur}
        fetchPriority={prioritaire ? 'high' : undefined}
        decoding="async"
        style={{ objectPosition: cadrage, transform: miroir ? 'scaleX(-1)' : undefined }}
      />
    </motion.div>
  );
}
