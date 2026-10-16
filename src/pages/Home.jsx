import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import './home.css';

// La carte réelle est chargée à la demande (MapLibre) pour ne pas alourdir la page.
const MapView = lazy(() => import('../components/MapView.jsx'));

const TEASERS = [
  { key: 'bouger', titre: 'Bouger', desc: 'Équipements et activités à découvrir.' },
  { key: 'souffler', titre: 'Souffler', desc: 'Une pause au vert ou une boucle de marche.' },
  { key: 'manger', titre: 'Mieux manger', desc: 'Marchés de plein-vent, jours et horaires réels.' },
];

export default function Home() {
  return (
    <div className="home container">
      <h1 className="home__title">Chaque journée mérite un petit détour.</h1>
      <p className="home__kicker">Site Bloom · exploration sans compte · données d’exemple</p>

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
            Bloom accompagne les petites pauses et les détours du quotidien. Pour Nathan comme
            pour Camélia, sans compétition.
          </p>
          <Link to="/explorer" className="btn btn-primary pitch__cta">
            Explorer sans compte
          </Link>
          <Link to="/activites" className="pitch__link">
            Découvrir les activités
            <span aria-hidden="true">›</span>
          </Link>
          <p className="pitch__fine">
            Application Android + site web.
            <br />
            Prototype gratuit · réservé aux adultes de 18 ans et plus.
          </p>
        </div>

        {/* Carte réelle (aperçu, sans repères) */}
        <div className="home__mapwrap">
          <div className="home__map">
            <Suspense fallback={<div className="home__map-skel" aria-hidden="true" />}>
              <MapView places={[]} interactive={false} showNav={false} initialZoom={12.5} />
            </Suspense>
          </div>
          <p className="home__mapcap">Fond réel · contenus de démonstration</p>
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
