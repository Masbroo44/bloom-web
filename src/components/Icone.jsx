import { V5 } from '../lib/fichiers.js';

// Icône V5 exportée de Figma (public/assets/v5/icons). Elle est affichée en
// masque CSS : sa couleur suit `color` du parent (vert le jour, crème le soir).
// Décorative par défaut ; passer `label` si l'icône porte seule un sens.

export default function Icone({ nom, taille = 24, label, className = '' }) {
  return (
    <span
      className={`icone ${className}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{ '--icone': `url(${V5}/icons/${nom}.svg)`, width: taille, height: taille }}
    />
  );
}
