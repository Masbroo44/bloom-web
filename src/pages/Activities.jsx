import { Link } from 'react-router-dom';
import { ACTIVITIES, occupancy } from '../lib/activities.js';
import { useInscriptions } from '../activities/InscriptionsContext.jsx';
import { categoryOf } from '../lib/categories.js';
import CategoryIcon from '../components/CategoryIcon.jsx';
import InscriptionButton from '../components/InscriptionButton.jsx';
import './activities.css';

function formatDate(iso) {
  try {
    return new Date(iso + 'T00:00:00').toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
  } catch {
    return iso;
  }
}

export default function Activities() {
  const { isRegistered } = useInscriptions();

  return (
    <div className="container acts">
      <header className="acts__head">
        <h1>Activités</h1>
        <p className="acts__lead">
          Des pauses et balades collectives, sans performance ni classement. Inscription et
          désinscription en direct.
        </p>
        <p className="acts__demo">
          <span className="tag tag-demo">Démonstration</span> Toutes les activités ci-dessous
          sont fictives et servent à illustrer le parcours. Aucun partenaire ni événement réel.
          Le stockage des inscriptions est local (non sécurisé) en attendant les comptes serveur.
        </p>
      </header>

      <ul className="acts__list">
        {ACTIVITIES.map((a) => {
          const meta = categoryOf(a.cat);
          const registered = isRegistered(a.id);
          const occ = occupancy(a, registered);
          return (
            <li key={a.id} className="actcard">
              <div className="actcard__top" style={{ background: meta.color }}>
                <span className="actcard__cat">
                  <CategoryIcon cat={a.cat} size={16} color="#fff" />
                  {meta.label}
                </span>
                <span className="tag tag-demo">Démonstration</span>
              </div>
              <div className="actcard__body">
                <h2 className="actcard__title">
                  <Link to={`/activites/${a.id}`}>{a.titre}</Link>
                </h2>
                <p className="actcard__resume">{a.resume}</p>
                <dl className="actcard__meta">
                  <div>
                    <dt>Quand</dt>
                    <dd>
                      {formatDate(a.date)} · {a.heure} ({a.duree})
                    </dd>
                  </div>
                  <div>
                    <dt>Zone</dt>
                    <dd>{a.zone}</dd>
                  </div>
                  <div>
                    <dt>Participants</dt>
                    <dd>
                      {occ} / {a.capacite}
                    </dd>
                  </div>
                </dl>
              </div>
              <div className="actcard__foot">
                {/* Inscription directement dans l'aperçu, comme demandé */}
                <InscriptionButton activity={a} returnTo={`/activites/${a.id}`} />
                <Link to={`/activites/${a.id}`} className="actcard__detail">
                  Détails
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
