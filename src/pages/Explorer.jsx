import { useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import BarreRecherche from '../components/BarreRecherche.jsx';
import CarteBloc from '../components/CarteBloc.jsx';
import Icone from '../components/Icone.jsx';
import InfoCredits from '../components/InfoCredits.jsx';
import LigneLieu from '../components/LigneLieu.jsx';
import { useData } from '../data/DataContext.jsx';
import { CATEGORY_LIST } from '../lib/categories.js';
import { distanceKm, filterPlaces } from '../lib/places.js';
import './explorer.css';

// Explorer V5 (Figma W02 desktop, M02 mobile). Liste à gauche et carte à droite
// sur ordinateur ; recherche, bulles, carte puis liste sur mobile.
// Les bulles sont des préférences : elles TRIENT la liste (tes usages d'abord),
// sans rien cacher. La recherche, elle, filtre par nom ou adresse.

const TOULOUSE = { lon: 1.4442, lat: 43.6045 };
const NB_LIGNES = 20; // lieux listés, les plus proches du centre de la carte

export const lienLieu = (lieu) => (lieu.cat === 'soin' ? `/soin/${lieu.id}` : `/lieu/${lieu.id}`);

export default function Explorer() {
  const { status, places, soins, error } = useData();
  const [params] = useSearchParams();
  const { id: idRoute } = useParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const [recherche, setRecherche] = useState(params.get('q') ?? '');
  const [preferences, setPreferences] = useState(() => (params.get('cat') ? [params.get('cat')] : []));
  const [centreCarte, setCentreCarte] = useState(TOULOUSE);
  const [erreurCarte, setErreurCarte] = useState(null);
  const [creditsOuverts, setCreditsOuverts] = useState(pathname === '/credits');

  // Tous les lieux : bouger, souffler, manger + lieux de soin FINESS.
  const tous = useMemo(() => [...places, ...soins], [places, soins]);
  const trouves = useMemo(() => filterPlaces(tous, { q: recherche }), [tous, recherche]);

  // « Voir sur la carte » depuis une fiche : /explorer?lieu=<id>
  const idMontre = params.get('lieu') ?? idRoute ?? null;
  const lieuMontre = tous.find((l) => l.id === idMontre);

  const liste = useMemo(() => {
    const avecDistance = trouves.map((l) => ({
      lieu: l,
      prefere: preferences.includes(l.cat) ? 0 : 1,
      d: distanceKm(centreCarte.lon, centreCarte.lat, l.lon, l.lat),
    }));
    avecDistance.sort((a, b) => a.prefere - b.prefere || a.d - b.d);
    // Un même espace vert peut être découpé en plusieurs parcelles qui ont le
    // même nom ET la même rue : on n'en garde qu'une ligne.
    const vus = new Set();
    const resultat = [];
    for (const { lieu } of avecDistance) {
      if (vus.has(lieu.titre)) continue;
      vus.add(lieu.titre);
      resultat.push(lieu);
      if (resultat.length === NB_LIGNES) break;
    }
    return resultat;
  }, [trouves, preferences, centreCarte]);

  function basculer(cat) {
    setPreferences((p) => (p.includes(cat) ? p.filter((c) => c !== cat) : [...p, cat]));
  }

  if (status === 'error') {
    return (
      <div className="explorer explorer--erreur">
        <div className="givree" role="alert">
          <p className="givree__titre">Données indisponibles</p>
          <p className="givree__texte">Impossible de charger les lieux ({error}). Réessaie plus tard.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="explorer">
      <BarreRecherche className="explorer__recherche" valeur={recherche} onChange={setRecherche} />

      <div className="explorer__bulles" role="group" aria-label="Tes préférences">
        {CATEGORY_LIST.map((c) => (
          <button
            key={c.key}
            type="button"
            className="bulle"
            aria-pressed={preferences.includes(c.key)}
            onClick={() => basculer(c.key)}
          >
            <Icone nom={c.icone} />
            {c.label}
          </button>
        ))}
      </div>

      <p className="explorer__aide">Tes préférences trient les lieux, tout reste visible.</p>

      <CarteBloc
        className="explorer__carte"
        erreur={erreurCarte}
        lieux={trouves}
        selectionId={lieuMontre?.id ?? null}
        centre={lieuMontre ? { lon: lieuMontre.lon, lat: lieuMontre.lat } : TOULOUSE}
        zoom={lieuMontre ? 16 : 13}
        onChoisir={(lieu) => navigate(lienLieu(lieu))}
        onErreur={setErreurCarte}
        onDeplacement={setCentreCarte}
      />

      <div className="explorer__liste" aria-live="polite">
        {status === 'loading' ? <p className="explorer__info">Chargement des lieux…</p> : null}
        {status === 'ready' && liste.length === 0 ? (
          <p className="explorer__info">Aucun lieu ne correspond à « {recherche} ».</p>
        ) : null}
        <ul>
          {liste.map((l) => (
            <li key={l.id}>
              <LigneLieu lieu={l} to={lienLieu(l)} />
            </li>
          ))}
        </ul>
      </div>

      {creditsOuverts ? (
        <InfoCredits
          onClose={() => {
            setCreditsOuverts(false);
            if (pathname === '/credits') navigate('/explorer', { replace: true });
          }}
        />
      ) : null}
    </div>
  );
}
