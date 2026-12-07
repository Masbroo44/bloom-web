import { useId } from 'react';

// Séparateur entre deux sections : la « Vague pinceau » de la charte (Décor /
// Vague pinceau, voir Vague.jsx) posée à l'horizontale. Même dessin : un trait
// épais clair et un trait fin plus soutenu, bouts arrondis, extrémités en fondu.
// `couleur` : « vert » (nature, action) ou « bleu » (souffle, eau, calme).
// Halo « néon » doux de la même couleur (voir .neon dans layout.css).
// Purement décoratif : invisible pour les lecteurs d'écran.

const TRACE = 'M20 34 C 220 8, 420 10, 600 30 S 980 54, 1180 24';

export default function SeparateurVague({ couleur = 'vert', className = '' }) {
  const id = useId();
  // Trait épais, puis trait fin à 35 % (les mêmes réglages que les vagues de la charte)
  const traits = [
    { cle: 'epais', largeur: 14, opacite: 1 },
    { cle: 'fin', largeur: 3, opacite: 0.35 },
  ];
  return (
    <div className={`separateur-vague separateur-vague--${couleur} neon neon--${couleur} ${className}`} aria-hidden="true">
      <svg viewBox="0 0 1200 60" preserveAspectRatio="none" focusable="false">
        <defs>
          {traits.map((t) => (
            <linearGradient key={t.cle} id={`${id}-${t.cle}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" className={`separateur-vague__${t.cle}`} stopOpacity="0" />
              <stop offset="0.22" className={`separateur-vague__${t.cle}`} stopOpacity={t.opacite} />
              <stop offset="0.78" className={`separateur-vague__${t.cle}`} stopOpacity={t.opacite} />
              <stop offset="1" className={`separateur-vague__${t.cle}`} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>
        {traits.map((t) => (
          <path
            key={t.cle}
            d={TRACE}
            fill="none"
            stroke={`url(#${id}-${t.cle})`}
            strokeWidth={t.largeur}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
    </div>
  );
}
