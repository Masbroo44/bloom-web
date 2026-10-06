import { Link } from 'react-router-dom';
import { Wordmark, BMark } from '../components/Logo.jsx';
import CategoryIcon from '../components/CategoryIcon.jsx';
import { CATEGORY_LIST } from '../lib/categories.js';
import { useData } from '../data/DataContext.jsx';
import './home.css';

const PERSONAS = [
  {
    nom: 'Nathan, étudiant',
    phrase:
      '« Je passe mes journées assis, en cours puis en révisions. Je veux bouger près de chez moi, sans abonnement. »',
    besoin: 'Pauses actives gratuites d’accès et coins de verdure pour décompresser.',
  },
  {
    nom: 'Camélia, en télétravail',
    phrase:
      '« Sédentaire à domicile, j’ai mal au dos. J’ai besoin de vraies coupures et d’une alimentation saine de quartier. »',
    besoin: 'Micro-pauses, espaces verts et marchés de proximité pour souffler et mieux manger.',
  },
];

export default function Home() {
  const { stats } = useData();
  const totaux = stats?.totaux;

  const counts = {
    bouger: totaux?.bouger,
    souffler: totaux?.souffler,
    manger: totaux?.manger,
  };

  return (
    <div className="home">
      {/* HERO */}
      <section className="hero">
        <div className="hero__blob" aria-hidden="true" />
        <div className="container hero__inner">
          <Wordmark height={54} className="hero__word" />
          <h1 className="hero__title">
            Bouger, souffler, mieux manger — près de chez vous.
          </h1>
          <p className="hero__lead">
            Bloom réunit sur une seule carte les lieux de bien-être de votre ville, à partir
            de <strong>données publiques ouvertes</strong>. Pas de performance, pas de
            classement : juste ce qui existe autour de vous.
          </p>
          <div className="hero__cta">
            <Link className="btn btn-primary" to="/explorer">
              Explorer la carte
            </Link>
            <Link className="btn btn-outline" to="/tableau-de-bord">
              Voir les données
            </Link>
          </div>
          <p className="hero__note">
            Démarrage sur <strong>Toulouse</strong>, territoire test des données ouvertes —
            pas (encore) une couverture nationale.
          </p>
        </div>
      </section>

      {/* TROIS ENTRÉES */}
      <section className="container section">
        <h2>Trois façons de prendre soin de soi</h2>
        <p className="section__lead">
          Chaque entrée s’appuie sur un jeu de données réel de la ville. Les nombres
          ci-dessous sont comptés directement dans ces données.
        </p>
        <div className="entries">
          {CATEGORY_LIST.map((c) => (
            <Link
              key={c.key}
              to={`/explorer?cat=${c.key}`}
              className="entry"
              style={{ '--c': c.color }}
            >
              <span className="entry__icon" style={{ background: c.color }}>
                <CategoryIcon cat={c.key} size={26} color="#fff" />
              </span>
              <span className="entry__label">{c.label}</span>
              <span className="entry__sub">{c.subtitle}</span>
              <span className="entry__count">
                {counts[c.key] != null ? counts[c.key].toLocaleString('fr-FR') : '—'}{' '}
                <small>lieux</small>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* POUR QUI */}
      <section className="section section--soft">
        <div className="container">
          <h2>Pensé pour des journées trop assises</h2>
          <div className="personas">
            {PERSONAS.map((p) => (
              <article key={p.nom} className="persona">
                <h3 className="persona__nom">{p.nom}</h3>
                <p className="persona__phrase">{p.phrase}</p>
                <p className="persona__besoin">
                  <strong>Ce que Bloom apporte :</strong> {p.besoin}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CONFIANCE */}
      <section className="container section">
        <h2>Des données publiques, vérifiables</h2>
        <div className="trust">
          <ul className="trust__list">
            <li>
              <strong>Sources officielles</strong> de la Mairie de Toulouse, sous Licence
              Ouverte (Etalab).
            </li>
            <li>
              <strong>Date de mise à jour affichée</strong> pour chaque jeu de données.
            </li>
            <li>
              <strong>Pas d’invention</strong> : ni horaires, ni gratuité, ni calme, ni
              qualité nutritionnelle qui ne figurent pas dans la source.
            </li>
            <li>
              <strong>Pas d’itinéraire calculé</strong> dans cette version : les données ne
              le permettent pas, on ne le simule pas.
            </li>
          </ul>
          <Link className="btn btn-secondary" to="/tableau-de-bord">
            Explorer le tableau de bord
          </Link>
        </div>
      </section>

      <footer className="home-foot">
        <div className="container home-foot__inner">
          <BMark size={34} />
          <p>
            Bloom — projet pédagogique CareCity / DataCity. Données :{' '}
            <a href="https://data.toulouse-metropole.fr" target="_blank" rel="noreferrer">
              data.toulouse-metropole.fr
            </a>
            , Licence Ouverte (Etalab). Fond de carte : OpenFreeMap © OpenMapTiles, données
            OpenStreetMap.
          </p>
        </div>
      </footer>
    </div>
  );
}
