import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, useParams, useLocation, useNavigate } from 'react-router-dom';
import { categoryOf } from '../lib/categories.js';
import MapView from '../components/MapView.jsx';
import SearchBar from '../components/SearchBar.jsx';
import FilterBar from '../components/FilterBar.jsx';
import ResultsPanel from '../components/ResultsPanel.jsx';
import PlaceCard from '../components/PlaceCard.jsx';
import InfoCredits from '../components/InfoCredits.jsx';
import { useData } from '../data/DataContext.jsx';
import { filterPlaces, rankPlaces } from '../lib/places.js';
import './explorer.css';

const TOULOUSE_CENTER = { lon: 1.4442, lat: 43.6045 };
const RESULT_LIMIT = 80;

export default function Explorer() {
  const { status, places, error } = useData();
  const { id: routeId } = useParams(); // /lieu/:id — ouverture directe d'une fiche
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isCredits = pathname === '/credits'; // W26 : carte + fenêtre crédits ouverte
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState(() => ({
    cat: searchParams.get('cat') || null,
    q: '',
    accesLibre: false,
    accessiblePsh: false,
    jour: null,
  }));
  const [selectedId, setSelectedId] = useState(routeId ?? null);
  const [userLocation, setUserLocation] = useState(null);
  const [mapCenter, setMapCenter] = useState(TOULOUSE_CENTER);
  const [mapError, setMapError] = useState(null);
  const [geoMsg, setGeoMsg] = useState('');
  const [sheetOpen, setSheetOpen] = useState(true); // panneau (mobile)
  const [infoOpen, setInfoOpen] = useState(isCredits); // fenêtre informations et crédits

  // Garde l'URL ?cat= en phase avec le filtre catégorie (liens entrants depuis l'accueil).
  useEffect(() => {
    const next = new URLSearchParams(searchParams);
    if (filters.cat) next.set('cat', filters.cat);
    else next.delete('cat');
    setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.cat]);

  const filtered = useMemo(() => filterPlaces(places, filters), [places, filters]);
  const origin = userLocation ?? mapCenter;
  const { visible, total } = useMemo(
    () => rankPlaces(filtered, origin, RESULT_LIMIT),
    [filtered, origin],
  );
  const selected = useMemo(
    () => places.find((p) => p.id === selectedId) ?? null,
    [places, selectedId],
  );

  function handleSelect(id) {
    setSelectedId(id);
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
        // Utilisée uniquement pour centrer la carte, en mémoire volatile.
        setUserLocation({ lon: pos.coords.longitude, lat: pos.coords.latitude });
        setGeoMsg('');
      },
      () => {
        setGeoMsg('Position refusée ou indisponible. Vous pouvez chercher manuellement.');
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 0 },
    );
  }

  if (status === 'error') {
    return (
      <div className="explorer-error container">
        <h1>Données indisponibles</h1>
        <p>Impossible de charger les lieux ({error}). Réessayez plus tard.</p>
      </div>
    );
  }

  return (
    <div className="explorer">
      {/* Carte en arrière-plan, ou repli si le fournisseur ne répond pas */}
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

      {/* Barre de recherche + filtres, au-dessus de la carte */}
      <div className="explorer__top">
        <SearchBar
          value={filters.q}
          onChange={(q) => setFilters((f) => ({ ...f, q }))}
          onLocate={locate}
          locating={geoMsg === 'Localisation en cours…'}
          onInfo={() => setInfoOpen(true)}
        />
        <FilterBar filters={filters} setFilters={setFilters} />
        {mapError ? (
          <p className="explorer__banner" role="alert">
            Carte indisponible — utilisez la liste des lieux ci-dessous.
          </p>
        ) : null}
        {geoMsg ? (
          <p className="explorer__geomsg" role="status">
            {geoMsg}
          </p>
        ) : null}
      </div>

      {/* Panneau : fiche si un lieu est sélectionné, sinon liste des résultats */}
      <div className={'explorer__panel' + (sheetOpen ? ' is-open' : '')}>
        <button
          className="explorer__handle"
          onClick={() => setSheetOpen((o) => !o)}
          aria-expanded={sheetOpen}
          aria-label={sheetOpen ? 'Réduire le panneau' : 'Ouvrir le panneau'}
        >
          <span />
        </button>
        <img
          className={'explorer__mascotte' + (selected ? ' explorer__mascotte--fiche' : '')}
          src={`${import.meta.env.BASE_URL}assets/v2/mascotte/${
            selected ? (categoryOf(selected.cat)?.mascotte ?? 'pousse-loupe.png') : 'pousse-loupe.png'
          }`}
          alt=""
          aria-hidden="true"
        />
        <div className="explorer__panel-scroll">
          {selected ? (
            <PlaceCard place={selected} onClose={() => setSelectedId(null)} />
          ) : (
            <ResultsPanel
              visible={visible}
              total={total}
              selectedId={selectedId}
              onSelect={handleSelect}
            />
          )}
        </div>
      </div>

      {infoOpen ? (
        <InfoCredits
          onClose={() => {
            setInfoOpen(false);
            if (isCredits) navigate('/explorer', { replace: true });
          }}
        />
      ) : null}
    </div>
  );
}
