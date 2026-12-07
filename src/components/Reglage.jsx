import { V5 } from '../lib/fichiers.js';

// Composant Figma « Réglage » : titre, précision facultative et interrupteur.
// L'interrupteur est un vrai bouton à bascule (role="switch") lisible au clavier.

export default function Reglage({ titre, texte, actif, onChange }) {
  return (
    <div className="reglage">
      <span className="reglage__textes">
        <span className="ligne__titre">{titre}</span>
        {texte ? <span className="ligne__sous-titre">{texte}</span> : null}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={actif}
        aria-label={titre}
        className="interrupteur"
        onClick={() => onChange(!actif)}
      >
        <img src={`${V5}/icons/interrupteur-${actif ? 'oui' : 'non'}.svg`} alt="" />
      </button>
    </div>
  );
}
