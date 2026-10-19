import { Link } from 'react-router-dom';
import { occupancy } from '../lib/activities.js';
import { useActivities } from '../services/useActivities.js';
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
  const { status, data: activities, error } = useActivities();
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
          <span className="tag tag-demo">Données d’exemple</span> Activités fictives : aucun
          partenaire ni événement réel. Vos inscriptions sont enregistrées sur cet appareil.
        </p>
      </header>

      {/* États chargement / erreur / vide / prêt (gérés via le service) */}
      {status === 'loading' ? (
        <p className="acts__state">Chargement des activités…</p>
      ) : status === 'error' ? (
        <p className="acts__state acts__state--error" role="alert">
          Impossible de charger les activités{error ? ` (${error})` : ''}.
        </p>
      ) : status === 'empty' ? (
        <p className="acts__state">Aucune activité proposée pour le moment.</p>
      ) : (
        <ul className="acts__list">
          {activities.map((a) => {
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
                  <span className="tag tag-demo">Données d’exemple</span>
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
                  {/* Inscription directement dans l'aperçu */}
                  <InscriptionButton activity={a} returnTo={`/activites/${a.id}`} />
                  <Link to={`/activites/${a.id}`} className="actcard__detail">
                    Détails
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
