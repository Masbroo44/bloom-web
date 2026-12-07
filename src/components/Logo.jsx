import { V5 } from '../lib/fichiers.js';

// Logo BLOOM V5 (composant Figma « Logo BLOOM »). Une seule couleur : affiché en
// masque CSS, il prend la couleur du texte autour (vert sur fond clair, crème
// sur photo ou le soir).
// - « Wordmark » : le mot « Bloom » (en-tête, pied de page, menu)
// - « BMark »    : la lettre B seule (barre de recherche « Où faire ta pause ? »)

const LOGO = `${V5}/logo/bloom.svg`;
const B = `${V5}/logo/b-recherche.svg`;

export function Wordmark({ largeur = 110.36, hauteur = 42.78, className = '' }) {
  return (
    <span
      role="img"
      aria-label="Bloom"
      className={`icone ${className}`}
      style={{ '--icone': `url(${LOGO})`, width: largeur, height: hauteur }}
    />
  );
}

export function BMark({ className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={`icone ${className}`}
      style={{ '--icone': `url(${B})`, width: 28, height: 31 }}
    />
  );
}
