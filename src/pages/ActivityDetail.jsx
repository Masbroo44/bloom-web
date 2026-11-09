import { useParams, Link } from 'react-router-dom';
import { occupancy, isFull } from '../lib/activities.js';
import { useActivity } from '../services/useActivities.js';
import { useInscriptions } from '../activities/InscriptionsContext.jsx';
import { categoryOf } from '../lib/categories.js';
import CategoryIcon from '../components/CategoryIcon.jsx';
import InscriptionButton from '../components/InscriptionButton.jsx';
import './activities.css';

const BASE = import.meta.env.BASE_URL;
const ILLUS = {
  bouger: { file: 'bouger-agres-parcours', alt: 'Parcours sportif et agrès en plein air dans un parc' },
  souffler: { file: 'souffler-parc-etirements', alt: 'Personne qui s’étire au calme dans un parc arboré' },
  manger: { file: 'mieux-manger-marche', alt: 'Étal coloré de fruits et légumes sur un marché' },
};

export default function ActivityDetail() {
  const { id } = useParams();
  const { status, data: activity, error } = useActivity(id);
  const { isRegistered } = useInscriptions();

  if (status === 'loading') {
    return (
      <div className="acts">
        <p className="acts__state">Chargement de l’activité…</p>
      </div>
    );
  }
  if (status === 'error') {
    return (
      <div className="acts">
        <p className="acts__state acts__state--error" role="alert">
          Impossible de charger l’activité{error ? ` (${error})` : ''}.
        </p>
        <Link className="actbtn actbtn--primary" to="/activites">
          Retour aux activités
        </Link>
      </div>
    );
  }
  if (status === 'notfound' || !activity) {
    return (
      <div className="acts">
        <h1 className="acts__title">Activité introuvable</h1>
        <p className="acts__back">
          <Link to="/activites">← Toutes les activités</Link>
        </p>
      </div>
    );
  }

  const meta = categoryOf(activity.cat);
  const registered = isRegistered(activity.id);
  const occ = occupancy(activity, registered);
  const full = isFull(activity, registered);
  const ratio = Math.min(100, Math.round((occ / activity.capacite) * 100));
  const illus = ILLUS[activity.cat];

  return (
    <div className="acts acts--detail">
      <p className="acts__back">
        <Link to="/activites">← Toutes les activités</Link>
      </p>

      <div className="actdetail-grid">
        <article className="actdetail">
          <span className="actcard__cat" style={{ color: meta.labelColor }}>
            <CategoryIcon cat={activity.cat} size={24} color={meta.color} />
            {meta.label.toUpperCase()}
          </span>

          <div className="actdetail__head">
            <h1 className="actdetail__title">{activity.titre}</h1>
            <p className="actdetail__format">
              {activity.duree}
              {activity.effort ? ` · Effort ${activity.effort}` : ''}
            </p>
            <p className="actdetail__resume">{activity.resume}</p>
          </div>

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
              <span
                style={{ width: `${ratio}%`, background: full ? 'var(--bloom-erreur)' : meta.color }}
              />
            </div>
            <p className="cap__text">
              {occ} / {activity.capacite} participants
              {full ? ' — complet' : ''}
            </p>
          </div>

          <InscriptionButton activity={activity} returnTo={`/activites/${activity.id}`} />

          <p className="actdetail__note">
            Lieu et point de rendez-vous indiqués par l’organisateur. Le site ne calcule pas
            d’itinéraire. Activité fictive (exemple), sans partenaire réel ; votre inscription reste
            sur cet appareil et n’est transmise à personne.
          </p>
        </article>

        {illus ? (
          <div className="actdetail__media">
            <img className="illus" src={`${BASE}assets/v2/illustrations/${illus.file}.webp`} alt={illus.alt} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
