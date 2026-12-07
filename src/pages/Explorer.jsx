import { useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Apparition from '../components/Apparition.jsx';
import BandeauPage from '../components/BandeauPage.jsx';
import BarreRecherche from '../components/BarreRecherche.jsx';
import CarteBloc from '../components/CarteBloc.jsx';
import Icone from '../components/Icone.jsx';
import CarteLieu from '../components/CarteLieu.jsx';
import { useEntete } from '../components/EnteteContext.jsx';
import { useData } from '../data/DataContext.jsx';
import { CATEGORY_LIST } from '../lib/categories.js';
import { V5 } from '../lib/fichiers.js';
import { distanceKm, filterPlaces } from '../lib/places.js';
import './explorer.css';

// Explorer V5 (Figma W02 desktop, M02 mobile). Liste à gauche, carte à droite
// qui reste visible (sticky) pendant qu'on fait défiler la liste ; sur mobile :
// recherche, bulles, carte puis liste.
// Les bulles sont des préférences : elles TRIENT la liste (tes usages d'abord),
// sans rien cacher. La recherche, elle, filtre par nom ou adresse.
// Depuis le 7 décembre 2026, dans le langage de l'accueil : la recherche et les
// bulles sont posées sur un bandeau photo (une allée d'arbres, voile vert),
// l'en-tête passe dessus ; la liste est une grille de cartes avec photo (deux
// colonnes sur ordinateur, une sur mobile), 12 lieux puis « Voir plus de
// lieux », sur un plan givré qui apparaît en douceur ; la carte (repères verts,
// rien de changé) reste collée à côté, sur toute la hauteur visible.

const TOULOUSE = { lon: 1.4442, lat: 43.6045 };
const PAR_PAGE = 12; // lieux montrés, les plus proches du centre de la carte ; « Voir plus de lieux » en ajoute 12

export const lienLieu = (lieu) => (lieu.cat === 'soin' ? `/soin/${lieu.id}` : `/lieu/${lieu.id}`);

export default function Explorer() {
  // L'en-tête passe sur la photo du bandeau, comme sur l'accueil
  useEntete({ surPhoto: true, surPhotoDesktop: true });
  const { status, places, soins, error } = useData();
  const [params] = useSearchParams();
  const { id: idRoute } = useParams();
  const navigate = useNavigate();

  const [recherche, setRecherche] = useState(params.get('q') ?? '');
  const [limite, setLimite] = useState(PAR_PAGE); // combien de lieux sont montrés
  const [preferences, setPreferences] = useState(() => (params.get('cat') ? [params.get('cat')] : []));
  const [centreCarte, setCentreCarte] = useState(TOULOUSE);
  const [erreurCarte, setErreurCarte] = useState(null);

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
      if (resultat.length > limite) break; // un de plus : pour savoir s'il en reste
    }
    return resultat;
  }, [trouves, preferences, centreCarte, limite]);
  const montres = liste.slice(0, limite);
  const resteDesLieux = liste.length > limite;

  // Une nouvelle recherche : on repart des 12 premiers lieux
  function chercher(texte) {
    setRecherche(texte);
    setLimite(PAR_PAGE);
  }

  function basculer(cat) {
    setPreferences((p) => (p.includes(cat) ? p.filter((c) => c !== cat) : [...p, cat]));
    setLimite(PAR_PAGE);
  }

  if (status === 'error') {
    return (
      <div className="page">
        <div className="givree" role="alert">
          <p className="givree__titre">Données indisponibles</p>
          <p className="givree__texte">Impossible de charger les lieux ({error}). Réessaie plus tard.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="explorer-page">
      <BandeauPage
        photo={`${V5}/photos/ma-bloom.webp`}
        largeur="1000"
        hauteur="1500"
        cadrage="50% 58%"
        voile="vert"
        separateur="vert"
        className="explorer__bandeau"
      >
        <div className="explorer__outils">
          <BarreRecherche valeur={recherche} onChange={chercher} />

          <div className="explorer__bulles" role="group" aria-label="Tes préférences">
            {CATEGORY_LIST.map((c) => (
              <button
                key={c.key}
                type="button"
                className={`bulle ${c.key === 'souffler' ? 'bulle--calme' : ''}`}
                aria-pressed={preferences.includes(c.key)}
                onClick={() => basculer(c.key)}
              >
                <Icone nom={c.icone} />
                {c.label}
              </button>
            ))}
          </div>

          <p className="explorer__aide">Tes préférences trient les lieux, tout reste visible.</p>
        </div>
      </BandeauPage>

      <div className="page explorer">
        <Apparition section className="explorer__colonne plan plan--givre">
          <div className="explorer__liste" aria-live="polite">
            {status === 'loading' ? <p className="explorer__info">Chargement des lieux…</p> : null}
            {status === 'ready' && liste.length === 0 ? (
              <p className="explorer__info">Aucun lieu ne correspond à « {recherche} ».</p>
            ) : null}
            {/* La liste change quand la carte bouge : le fondu ne joue qu'une fois, sur le bloc */}
            <Apparition as="ul" className="explorer__grille">
              {montres.map((l) => (
                <li key={l.id}>
                  <CarteLieu lieu={l} to={lienLieu(l)} />
                </li>
              ))}
            </Apparition>
            {resteDesLieux ? (
              <button type="button" className="bouton bouton--contour explorer__plus" onClick={() => setLimite((n) => n + PAR_PAGE)}>
                Voir plus de lieux
              </button>
            ) : null}
          </div>
        </Apparition>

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
      </div>
    </div>
  );
}
