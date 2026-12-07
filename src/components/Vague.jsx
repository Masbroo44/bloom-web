import { V5 } from '../lib/fichiers.js';

// Décor « Vague pinceau · fondu aux extrémités » (Figma, composant « Décor /
// Vague pinceau »). Trait discret posé dans un coin de la page (vert en haut,
// bleu « eau » en bas : fichiers « -bleu »), jamais sur une zone d'exercice.
// Purement décoratif : invisible pour les lecteurs d'écran. Halo « néon »
// doux de sa couleur (vert en haut, bleu en bas), voir .neon dans layout.css.
// La position exacte de chaque vague est réglée dans la feuille de style de la
// page (classe passée en `className`).

const COINS = {
  'haut-droite': { vague: 'vague-haut-droite', masques: ['masque-haut-droite-1', 'masque-haut-droite-2'] },
  'haut-droite-mobile': {
    vague: 'vague-haut-droite',
    masques: ['masque-haut-droite-mobile-1', 'masque-haut-droite-mobile-2'],
  },
  'bas-gauche': { vague: 'vague-bas-gauche', masques: ['masque-bas-gauche-1', 'masque-bas-gauche-2'] },
  'haut-gauche': { vague: 'vague-haut-gauche', masques: ['masque-haut-gauche-1', 'masque-haut-gauche-2'] },
  'bas-droite': { vague: 'vague-bas-droite', masques: ['masque-bas-droite-1', 'masque-bas-droite-2'] },
};

const DOSSIER = `${V5}/decor`;

export default function Vague({ coin, className = '' }) {
  const { vague, masques } = COINS[coin];
  const masque = masques.map((m) => `url(${DOSSIER}/${m}.svg)`).join(', ');
  return (
    <div
      className={`vague vague--${coin} neon neon--${coin.startsWith('bas') ? 'bleu' : 'vert'} ${className}`}
      aria-hidden="true"
      style={{ maskImage: masque, WebkitMaskImage: masque }}
    >
      <img src={`${DOSSIER}/${vague}${coin.startsWith('bas') ? '-bleu' : ''}.svg`} alt="" />
    </div>
  );
}
