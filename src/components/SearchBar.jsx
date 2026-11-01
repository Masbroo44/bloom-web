import { BMark } from './Logo.jsx';

// Barre de recherche : la lettre B (vrai logo) est placée dans le champ, juste
// avant le texte « Rechercher un lieu », comme dans le prototype.

export default function SearchBar({ value, onChange, onLocate, locating, onInfo }) {
  return (
    <div className="searchbar">
      <div className="searchbar__field">
        <BMark size={26} className="searchbar__b" alt="Bloom" />
        <input
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Rechercher un lieu"
          aria-label="Rechercher un lieu"
          className="searchbar__input"
        />
        {value ? (
          <button
            type="button"
            className="searchbar__clear"
            onClick={() => onChange('')}
            aria-label="Effacer la recherche"
          >
            ×
          </button>
        ) : null}
      </div>
      <button
        type="button"
        className="searchbar__locate"
        onClick={onLocate}
        aria-label="Centrer sur ma position"
        title="Centrer sur ma position"
        disabled={locating}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="3.2" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
        </svg>
      </button>
      <button
        type="button"
        className="searchbar__locate"
        onClick={onInfo}
        aria-label="Informations et crédits"
        title="Informations et crédits"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5" />
          <circle cx="12" cy="7.6" r="0.6" fill="currentColor" />
        </svg>
      </button>
    </div>
  );
}
