import CategoryIcon from './CategoryIcon.jsx';
import { categoryOf } from '../lib/categories.js';

// Liste accessible des résultats, au-dessus de la carte. Sert aussi de repli si la
// carte ne se charge pas. Bornée (voir rankPlaces) pour rester fluide.

export default function ResultsPanel({ visible, total, selectedId, onSelect, compact }) {
  return (
    <div className={'results' + (compact ? ' results--compact' : '')}>
      <div className="results__head">
        <strong>{total.toLocaleString('fr-FR')}</strong> lieu{total > 1 ? 'x' : ''}
        {total > visible.length ? ` · ${visible.length} affichés` : ''}
      </div>
      {visible.length === 0 ? (
        <p className="results__empty">Aucun lieu ne correspond. Élargissez la recherche ou retirez un filtre.</p>
      ) : (
        <ul className="results__list">
          {visible.map((p) => {
            const meta = categoryOf(p.cat);
            return (
              <li key={p.id}>
                <button
                  type="button"
                  className={'result' + (selectedId === p.id ? ' result--on' : '')}
                  onClick={() => onSelect(p.id)}
                >
                  <span className="result__dot" style={{ background: meta?.color }}>
                    <CategoryIcon cat={p.cat} size={14} color="#fff" />
                  </span>
                  <span className="result__text">
                    <span className="result__name">{p.name}</span>
                    <span className="result__meta">
                      {p.type}
                      {p.address ? ` · ${p.address}` : ''}
                    </span>
                  </span>
                  {typeof p._d === 'number' ? (
                    <span className="result__dist">{p._d < 1 ? `${Math.round(p._d * 1000)} m` : `${p._d.toFixed(1)} km`}</span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
