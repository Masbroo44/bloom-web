import CategoryIcon from './CategoryIcon.jsx';
import { CATEGORY_LIST } from '../lib/categories.js';
import { DAYS } from '../lib/places.js';

// Filtres compacts sur UNE ligne défilable horizontalement. On n'affiche que des
// filtres réellement portés par les données : catégorie, accès libre et
// accessibilité PSH (installations sportives), jour de tenue (marchés).

export default function FilterBar({ filters, setFilters }) {
  const { cat } = filters;
  const toggleCat = (key) =>
    setFilters((f) => ({
      // changer de catégorie réinitialise les sous-filtres spécifiques
      cat: f.cat === key ? null : key,
      q: f.q,
      accesLibre: false,
      accessiblePsh: false,
      jour: null,
    }));

  return (
    <div className="filterbar" role="group" aria-label="Filtres">
      <div className="filterbar__row">
        {CATEGORY_LIST.map((c) => (
          <button
            key={c.key}
            type="button"
            className={'chip' + (cat === c.key ? ' chip--on' : '')}
            style={cat === c.key ? { background: c.color, borderColor: c.color } : undefined}
            aria-pressed={cat === c.key}
            onClick={() => toggleCat(c.key)}
          >
            <CategoryIcon cat={c.key} size={17} color={cat === c.key ? '#fff' : c.color} />
            {c.label}
          </button>
        ))}

        {cat === 'bouger' && (
          <>
            <span className="filterbar__sep" aria-hidden="true" />
            <button
              type="button"
              className={'chip' + (filters.accesLibre ? ' chip--on chip--teal' : '')}
              aria-pressed={filters.accesLibre}
              onClick={() => setFilters((f) => ({ ...f, accesLibre: !f.accesLibre }))}
            >
              Accès libre
            </button>
            <button
              type="button"
              className={'chip' + (filters.accessiblePsh ? ' chip--on chip--teal' : '')}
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
                className={'chip' + (filters.jour === d ? ' chip--on chip--teal' : '')}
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
