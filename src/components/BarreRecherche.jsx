import { BMark } from './Logo.jsx';
import Icone from './Icone.jsx';

// Composant Figma « Barre de recherche » : B de Bloom, champ « Où faire ta
// pause ? », loupe à droite. C'est un vrai formulaire de recherche : Entrée ou
// la loupe lancent `onRechercher(texte)`.

export default function BarreRecherche({ valeur, onChange, onRechercher, className = '' }) {
  function envoyer(e) {
    e.preventDefault();
    onRechercher?.(valeur.trim());
  }

  return (
    <form role="search" className={`barre-recherche ${className}`} onSubmit={envoyer}>
      <BMark className="barre-recherche__b" />
      <label className="visually-hidden" htmlFor="recherche-lieu">
        Où faire ta pause ?
      </label>
      <input
        id="recherche-lieu"
        type="search"
        className="barre-recherche__champ"
        placeholder="Où faire ta pause ?"
        value={valeur}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="off"
      />
      <button type="submit" className="barre-recherche__loupe" aria-label="Rechercher">
        <Icone nom="loupe" />
      </button>
    </form>
  );
}
