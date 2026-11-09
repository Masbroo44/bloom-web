import { Link } from 'react-router-dom';
import CategoryIcon from './CategoryIcon.jsx';
import { CATEGORY_LIST } from '../lib/categories.js';
import { DAYS } from '../lib/places.js';

const BASE = import.meta.env.BASE_URL;

// Filtres de l'explorateur (Figma V2 · W01) : une ligne défilable de pastilles
// catégorie. « Se soigner » est une catégorie à part (page dédiée + rappel
// urgences), donc un lien vers /se-soigner et non un filtre de la carte. Les
// sous-filtres (accès libre, accessibilité, jour) restent portés par les données.

export default function FilterBar({ filters, setFilters }) {
  const { cat } = filters;
  const toggleCat = (key) =>
    setFilters((f) => ({
      cat: f.cat === key ? null : key,
      q: f.q,
      accesLibre: false,
      accessiblePsh: false,
      jour: null,
    }));

  return (
    <div className="filterbar" role="group" aria-label="Filtres">
      <div className="filterbar__row">
        {CATEGORY_LIST.map((c) => {
          const on = cat === c.key;
          return (
            <button
              key={c.key}
              type="button"
              className={'ex-chip' + (on ? ' ex-chip--on' : '')}
              style={on ? { background: c.color, borderColor: c.color } : undefined}
              aria-pressed={on}
              onClick={() => toggleCat(c.key)}
            >
              <CategoryIcon cat={c.key} size={20} color={on ? '#fff' : c.color} />
              {c.label}
            </button>
          );
        })}

        <Link to="/se-soigner" className="ex-chip">
          <span
            className="ex-chip__icon"
            aria-hidden="true"
            style={{ WebkitMaskImage: `url(${BASE}assets/v2/icons/icon-soin.svg)`, maskImage: `url(${BASE}assets/v2/icons/icon-soin.svg)` }}
          />
          Se soigner
        </Link>

        {cat === 'bouger' && (
          <>
            <span className="filterbar__sep" aria-hidden="true" />
            <button
              type="button"
              className={'ex-chip ex-chip--sub' + (filters.accesLibre ? ' ex-chip--on' : '')}
              aria-pressed={filters.accesLibre}
              onClick={() => setFilters((f) => ({ ...f, accesLibre: !f.accesLibre }))}
            >
              Accès libre
            </button>
            <button
              type="button"
              className={'ex-chip ex-chip--sub' + (filters.accessiblePsh ? ' ex-chip--on' : '')}
              aria-pressed={filters.accessiblePsh}
              onClick={() => setFilters((f) => ({ ...f, accessiblePsh: !f.accessiblePsh }))}
            >
              Accessible PSH
            </button>
          </>
        )}

        {cat === 'manger' && (
          <>
            <span className="filterbar__sep" aria-hidden="true" />
            {DAYS.map((d) => (
              <button
                key={d}
                type="button"
                className={'ex-chip ex-chip--sub' + (filters.jour === d ? ' ex-chip--on' : '')}
                aria-pressed={filters.jour === d}
                onClick={() => setFilters((f) => ({ ...f, jour: f.jour === d ? null : d }))}
              >
                {d}
              </button>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
