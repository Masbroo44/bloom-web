import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import MapView from '../components/MapView.jsx';
import SearchBar from '../components/SearchBar.jsx';
import InfoCredits from '../components/InfoCredits.jsx';
import CategoryIcon from '../components/CategoryIcon.jsx';
import PlaceCard from '../components/PlaceCard.jsx';
import { CATEGORY_LIST } from '../lib/categories.js';
import { filterPlaces, rankPlaces } from '../lib/places.js';
import './explorer.css';
import './sesoigner.css';

const BASE = import.meta.env.BASE_URL;
const TOULOUSE_CENTER = { lon: 1.4442, lat: 43.6045 };
const RESULT_LIMIT = 80;

// Charge le jeu « Se soigner » (FINESS filtré Toulouse, produit par le pipeline,
// servi en statique — aucun appel direct à data.gouv.fr depuis le navigateur).
function useSoin() {
  const [state, setState] = useState({ status: 'loading', places: [], error: null });
  useEffect(() => {
    let alive = true;
    fetch(`${BASE}data/soin.geojson`)
      .then((r) => {
        if (!r.ok) throw new Error(`soin.geojson : HTTP ${r.status}`);
        return r.json();
      })
      .then((j) => {
        if (!alive) return;
        const places = j.features.map((f) => ({
          ...f.properties,
          lon: f.geometry.coordinates[0],
          lat: f.geometry.coordinates[1],
        }));
        setState({ status: 'ready', places, error: null });
      })
      .catch((e) => alive && setState({ status: 'error', places: [], error: e.message }));
    return () => {
      alive = false;
    };
  }, []);
  return state;
}

function fmtDist(d) {
  return d < 1 ? `${Math.round(d * 1000)} m` : `${d.toFixed(1)} km`;
}

export default function SeSoigner() {
  const { status, places, error } = useSoin();
  const [q, setQ] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [mapCenter, setMapCenter] = useState(TOULOUSE_CENTER);
  const [mapError, setMapError] = useState(null);
  const [geoMsg, setGeoMsg] = useState('');
  const [sheetOpen, setSheetOpen] = useState(true);
  const [infoOpen, setInfoOpen] = useState(false);

  const filtered = useMemo(() => filterPlaces(places, { q }), [places, q]);
  const origin = userLocation ?? mapCenter;
  const { visible, total } = useMemo(() => rankPlaces(filtered, origin, RESULT_LIMIT), [filtered, origin]);
  const selected = useMemo(() => places.find((p) => p.id === selectedId) ?? null, [places, selectedId]);

  function handleSelect(id) {
    setSelectedId((cur) => (cur === id ? null : id));
    setSheetOpen(true);
  }

  // Géolocalisation demandée explicitement, jamais stockée ni journalisée.
  function locate() {
    if (!('geolocation' in navigator)) {
      setGeoMsg('La géolocalisation n’est pas disponible sur cet appareil.');
      return;
    }
    setGeoMsg('Localisation en cours…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({ lon: pos.coords.longitude, lat: pos.coords.latitude });
        setGeoMsg('');
      },
      () => setGeoMsg('Position refusée ou indisponible. Vous pouvez chercher manuellement.'),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 0 },
    );
  }

  return (
    <div className="explorer">
      {mapError ? (
        <div className="explorer__mapfail" role="status">
          <div>
            <h2>Carte momentanément indisponible</h2>
            <p>{mapError} La liste des lieux ci-dessous reste utilisable.</p>
          </div>
        </div>
      ) : status === 'ready' ? (
        <MapView
          places={filtered}
          selected={selected}
          onSelect={handleSelect}
          onError={(m) => setMapError(m)}
          userLocation={userLocation}
          onMoveEnd={setMapCenter}
        />
      ) : (
        <div className="explorer__maploading">Chargement de la carte…</div>
      )}

      <div className="explorer__top">
        <SearchBar
          value={q}
          onChange={setQ}
          onLocate={locate}
          locating={geoMsg === 'Localisation en cours…'}
          onInfo={() => setInfoOpen(true)}
        />
        <div className="filterbar" role="group" aria-label="Catégories">
          <div className="filterbar__row">
            {CATEGORY_LIST.map((c) => (
              <Link key={c.key} to={`/explorer?cat=${c.key}`} className="ex-chip">
                <CategoryIcon cat={c.key} size={20} color={c.color} />
                {c.label}
              </Link>
            ))}
            <span className="ex-chip ex-chip--on" aria-current="page" style={{ background: 'var(--bloom-vert-bloom)', borderColor: 'var(--bloom-vert-bloom)' }}>
              <CategoryIcon cat="soin" size={20} color="#fff" />
              Se soigner
            </span>
          </div>
        </div>
        {geoMsg ? (
          <p className="explorer__geomsg" role="status">
            {geoMsg}
          </p>
        ) : null}
      </div>

      <div className={'explorer__panel' + (sheetOpen ? ' is-open' : '')}>
        <button
          className="explorer__handle"
          onClick={() => setSheetOpen((o) => !o)}
          aria-expanded={sheetOpen}
          aria-label={sheetOpen ? 'Réduire le panneau' : 'Ouvrir le panneau'}
        >
          <span />
        </button>
        {!selected ? (
          <img
            className="explorer__mascotte soin__mascotte"
            src={`${BASE}assets/v2/mascotte/pousse-soin.png`}
            alt=""
            aria-hidden="true"
          />
        ) : null}
        <div className="explorer__panel-scroll">
          <div className="soin">
            {!selected ? (
              <p className="results__head soin__head">
                Se soigner · pharmacies et centres de santé proches
              </p>
            ) : null}
            <p className="soin__urgence" role="note">
              Urgence : appelez le 15 (ou le 112)
            </p>
            {selected ? (
              <PlaceCard place={selected} onClose={() => setSelectedId(null)} />
            ) : (
            <div className="soin__body">
              {status === 'loading' ? (
                <p className="soin__state">Chargement de l’annuaire santé…</p>
              ) : status === 'error' ? (
                <p className="soin__state">
                  Annuaire santé momentanément indisponible ({error}). En cas d’urgence, appelez le
                  15 (ou le 112).
                </p>
              ) : (
                <>
                  <ul className="soin__list">
                    {visible.map((p) => (
                      <li key={p.id}>
                        <button
                          type="button"
                          className={'soin-row' + (selectedId === p.id ? ' soin-row--on' : '')}
                          onClick={() => handleSelect(p.id)}
                        >
                          <span className="soin-row__dot">
                            <CategoryIcon cat="soin" size={20} color="var(--bloom-vert-bloom)" />
                          </span>
                          <span className="soin-row__text">
                            <span className="soin-row__name">{p.name}</span>
                            <span className="soin-row__meta">
                              {p.type}
                              {p.address ? ` · ${p.address}` : ''}
                            </span>
                            <span className="soin-row__hours">Horaires : à vérifier</span>
                          </span>
                          {typeof p._d === 'number' ? (
                            <span className="soin-row__dist">{fmtDist(p._d)}</span>
                          ) : null}
                        </button>
                      </li>
                    ))}
                  </ul>
                  <p className="soin__source">
                    Source : FINESS, data.gouv.fr (04/05/2026). Horaires non fournis par la source.
                    {total > visible.length ? ` · ${visible.length} lieux les plus proches sur ${total}.` : ''}
                  </p>
                </>
              )}
            </div>
            )}
          </div>
        </div>
      </div>

      {infoOpen ? <InfoCredits onClose={() => setInfoOpen(false)} /> : null}
    </div>
  );
}
