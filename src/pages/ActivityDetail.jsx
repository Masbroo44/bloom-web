import { useParams, Link } from 'react-router-dom';
import { occupancy, isFull } from '../lib/activities.js';
import { useActivity } from '../services/useActivities.js';
import { useInscriptions } from '../activities/InscriptionsContext.jsx';
import { categoryOf } from '../lib/categories.js';
import InscriptionButton from '../components/InscriptionButton.jsx';
import './activities.css';

export default function ActivityDetail() {
  const { id } = useParams();
  const { status, data: activity, error } = useActivity(id);
  const { isRegistered } = useInscriptions();

  if (status === 'loading') {
    return (
      <div className="container acts">
        <p className="acts__state">Chargement de l’activité…</p>
      </div>
    );
  }
  if (status === 'error') {
    return (
      <div className="container acts">
        <p className="acts__state acts__state--error" role="alert">
          Impossible de charger l’activité{error ? ` (${error})` : ''}.
        </p>
        <Link className="btn btn-primary" to="/activites">
          Retour aux activités
        </Link>
      </div>
    );
  }
  if (status === 'notfound' || !activity) {
    return (
      <div className="container acts">
        <h1>Activité introuvable</h1>
        <Link className="btn btn-primary" to="/activites">
          Retour aux activités
        </Link>
      </div>
    );
  }

  const meta = categoryOf(activity.cat);
  const registered = isRegistered(activity.id);
  const occ = occupancy(activity, registered);
  const full = isFull(activity, registered);
  const ratio = Math.min(100, Math.round((occ / activity.capacite) * 100));

  return (
    <div className="container acts acts--detail">
      <p className="acts__back">
        <Link to="/activites">← Toutes les activités</Link>
      </p>

      <div className="actdetail">
        <div className="actdetail__header">
          <span className="actcard__cat">
            <span className="actcard__dot" style={{ background: meta.color }} />
            {meta.label}
          </span>
          <span className="tag tag-demo">Données d’exemple</span>
        </div>

        <div className="actdetail__body">
          <h1 className="actdetail__title">{activity.titre}</h1>
          <p className="actdetail__resume">{activity.resume}</p>

          <dl className="actdetail__meta">
            <div>
              <dt>Date</dt>
              <dd>
                {new Date(activity.date + 'T00:00:00').toLocaleDateString('fr-FR', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </dd>
            </div>
            <div>
              <dt>Horaire</dt>
              <dd>
                {activity.heure} · durée {activity.duree}
              </dd>
            </div>
            <div>
              <dt>Zone</dt>
              <dd>{activity.zone}</dd>
            </div>
          </dl>

          <p className="actdetail__details">{activity.details}</p>

          <div className="actdetail__capacity">
            <div className="cap__bar" aria-hidden="true">
              <span style={{ width: `${ratio}%`, background: full ? '#9a2a2a' : meta.color }} />
            </div>
            <p className="cap__text">
              {occ} / {activity.capacite} participants
              {full ? ' — complet' : ''}
            </p>
          </div>

          <InscriptionButton activity={activity} returnTo={`/activites/${activity.id}`} />

          <p className="actdetail__note">
            Lieu et point de rendez-vous indicatifs. Le site ne calcule pas d’itinéraire.
            Activité fictive (données d’exemple), sans partenaire réel. Votre inscription reste
            sur cet appareil et n’est transmise à personne.
          </p>
        </div>
      </div>
    </div>
  );
}
