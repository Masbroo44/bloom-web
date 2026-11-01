import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import './home.css';

// La carte réelle est chargée à la demande (MapLibre) pour ne pas alourdir la page.
const MapView = lazy(() => import('../components/MapView.jsx'));

const TEASERS = [
  { key: 'bouger', titre: 'Bouger', desc: 'Équipements sportifs et espaces de pratique.' },
  { key: 'souffler', titre: 'Souffler', desc: 'Espaces verts pour une pause ou une marche.' },
  { key: 'manger', titre: 'Mieux manger', desc: 'Marchés de quartier, jours et horaires.' },
];

export default function Home() {
  return (
    <div className="home container">
      <h1 className="home__title">Chaque journée mérite un petit détour.</h1>
      <p className="home__kicker">
        Trouvez où bouger, souffler et mieux manger près de chez vous — librement, sans compte.
      </p>

      <section className="home__band">
        {/* Accroche */}
        <div className="pitch">
          <h2 className="pitch__head">
            Bouger un peu.
            <br />
            <span className="pitch__accent">Souffler vraiment.</span>
            <br />
            <span className="pitch__accent">Explorer autrement.</span>
          </h2>
          <p className="pitch__text">
            Bloom réunit sur une carte les lieux pour prendre soin de soi au quotidien, près de
            chez vous. À votre rythme, sans compétition.
          </p>
          <Link to="/explorer" className="btn btn-primary pitch__cta">
            Explorer la carte
          </Link>
          <Link to="/activites" className="pitch__link">
            Découvrir les activités
            <span aria-hidden="true">›</span>
          </Link>
          <p className="pitch__fine">Réservé aux adultes de 18 ans et plus.</p>
        </div>

        {/* Carte (aperçu, sans repères) */}
        <div className="home__mapwrap">
          <div className="home__map">
            <Suspense fallback={<div className="home__map-skel" aria-hidden="true" />}>
              <MapView places={[]} interactive={false} showNav={false} initialZoom={12.5} />
            </Suspense>
          </div>
          <p className="home__mapcap">Les lieux de la ville, sur une carte</p>
        </div>
      </section>

      <section className="teasers">
        {TEASERS.map((t) => (
          <Link key={t.key} to={`/explorer?cat=${t.key}`} className="teaser">
            <h3 className="teaser__title">{t.titre}</h3>
            <p className="teaser__desc">{t.desc}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
