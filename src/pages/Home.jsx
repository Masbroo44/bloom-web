import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import './home.css';

// La carte réelle est chargée à la demande (MapLibre) pour ne pas alourdir la page.
const MapView = lazy(() => import('../components/MapView.jsx'));

const BASE = import.meta.env.BASE_URL;
const illus = (name) => `${BASE}assets/v2/illustrations/${name}`;
const icon = (name) => `${BASE}assets/v2/icons/${name}`;

// Trois façons de prendre une pause (Figma W00/W11). Chaque carte ouvre
// l'explorateur filtré sur la catégorie.
const CATS = [
  {
    key: 'bouger',
    to: '/explorer?cat=bouger',
    icon: 'icon-sport.svg',
    img: 'bouger-agres-parcours',
    titre: 'Bouger',
    alt: 'Parcours sportif et agrès en plein air dans un parc',
    desc: 'Le mouvement, c’est la pause : boucle, parcours sportif, agrès.',
  },
  {
    key: 'souffler',
    to: '/explorer?cat=souffler',
    icon: 'icon-souffler.svg',
    img: 'souffler-parc-etirements',
    titre: 'Souffler',
    alt: 'Personne qui s’étire au calme dans un parc arboré',
    desc: 'Je m’arrête et je récupère : quelques minutes à pied, puis assis au calme.',
  },
  {
    key: 'manger',
    to: '/explorer?cat=manger',
    icon: 'icon-marches.svg',
    img: 'mieux-manger-marche',
    titre: 'Mieux manger',
    alt: 'Étal coloré de fruits et légumes sur un marché de quartier',
    desc: 'Marchés de quartier, jours et horaires.',
  },
];

const ATOUTS = [
  'Un démarrage guidé pour choisir vos envies et votre temps disponible.',
  'Des pauses actives à suivre sur place, quelques minutes entre deux rendez-vous.',
  'Des rappels de pause, vos lieux favoris et la carte autour de vous, partout.',
];

export default function Home() {
  return (
    <div className="home">
      {/* Accroche illustrée */}
      <section className="home-hero">
        <div className="home-hero__text">
          <h1 className="home-hero__title">Chaque journée mérite un petit détour.</h1>
          <p className="home-hero__sub">
            Trouvez où bouger, souffler et mieux manger près de chez vous — librement, sans compte.
          </p>
        </div>
        <div className="home-hero__media">
          <img
            className="illus"
            src={illus('hero-pause-midi.webp')}
            alt="Deux personnes marchent ensemble pour une pause à midi, dans un parc"
            width="540"
            height="304"
            fetchPriority="high"
          />
        </div>
      </section>

      {/* Présentation + aperçu de la carte */}
      <section className="home-present">
        <div className="home-present__card">
          <p className="home-present__envies">
            <span>Bouger un peu.</span>
            <span className="is-forest">Souffler vraiment.</span>
            <span className="is-forest">Explorer autrement.</span>
          </p>
          <p className="home-present__text">
            Bloom réunit sur une carte les lieux pour prendre soin de soi au quotidien, près de chez
            vous. À votre rythme, sans compétition.
          </p>
          <div className="home-present__actions">
            <Link to="/explorer" className="bloom-btn bloom-btn--primary">
              Explorer la carte
            </Link>
            <Link to="/activites" className="bloom-btn bloom-btn--secondary">
              Découvrir les activités
            </Link>
          </div>
        </div>

        <div className="home-present__map">
          <div className="home-present__mapframe">
            <Suspense fallback={<div className="home-present__mapskel" aria-hidden="true" />}>
              <MapView places={[]} interactive={false} showNav={false} initialZoom={12.5} />
            </Suspense>
          </div>
          <p className="home-present__mapcap">Les lieux de la ville, sur une carte</p>
        </div>
      </section>

      {/* Les trois envies */}
      <section className="home-cats" aria-label="Trois façons de prendre une pause">
        {CATS.map((c) => (
          <Link key={c.key} to={c.to} className="catcard">
            <img className="illus catcard__img" src={illus(`${c.img}.webp`)} alt={c.alt} loading="lazy" />
            <span className="catcard__head">
              <img className="catcard__icon" src={icon(c.icon)} alt="" width="28" height="28" />
              <span className="catcard__title">{c.titre}</span>
            </span>
            <span className="catcard__desc">{c.desc}</span>
          </Link>
        ))}
      </section>

      {/* CTA — l'application Bloom (liens stores visuels, non fonctionnels) */}
      <section className="home-app" id="telecharger-app">
        <div className="home-app__media">
          <img
            className="illus"
            src={illus('onboarding-1-trouver-un-lieu.webp')}
            alt="Aperçu de l’application Bloom : trouver un lieu autour de soi"
            loading="lazy"
          />
        </div>
        <div className="home-app__text">
          <p className="home-app__kicker">L’APPLICATION BLOOM</p>
          <h2 className="home-app__title">Vos pauses, aussi dans votre poche</h2>
          <p className="home-app__lead">Tout ce que propose le site, avec en plus :</p>
          <ul className="home-app__atouts">
            {ATOUTS.map((a) => (
              <li key={a} className="home-app__atout">
                <img className="home-app__puce" src={icon('cta-puce.svg')} alt="" width="12" height="24" />
                <span>{a}</span>
              </li>
            ))}
          </ul>
          <div className="home-app__badges">
            <span className="bloom-store-badge" role="img" aria-label="Télécharger dans l’App Store">
              <img src={icon('badge-apple.svg')} alt="" width="24" height="24" />
              <span className="store-badge__text">
                <small>Télécharger dans l’</small>
                <strong>App Store</strong>
              </span>
            </span>
            <span className="bloom-store-badge" role="img" aria-label="Disponible sur Google Play">
              <img src={icon('badge-google-play.svg')} alt="" width="24" height="24" />
              <span className="store-badge__text">
                <small>Disponible sur</small>
                <strong>Google Play</strong>
              </span>
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
