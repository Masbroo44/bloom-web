import { Link } from 'react-router-dom';
import { isFull, spotsLeft } from '../lib/activities.js';
import { useActivities } from '../services/useActivities.js';
import { useInscriptions } from '../activities/InscriptionsContext.jsx';
import { categoryOf } from '../lib/categories.js';
import CategoryIcon from '../components/CategoryIcon.jsx';
import InscriptionButton from '../components/InscriptionButton.jsx';
import './activities.css';

const BASE = import.meta.env.BASE_URL;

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
    <div className="acts">
      <section className="acts__intro">
        <div className="acts__intro-text">
          <h1 className="acts__title">Activités</h1>
          <p className="acts__lead">
            Des pauses et balades collectives, sans performance ni classement. Inscription et
            désinscription directement sur la page.
          </p>
        </div>
        <div className="acts__intro-media">
          <img
            className="illus"
            src={`${BASE}assets/v2/illustrations/activites-marche-collective.webp`}
            alt="Un petit groupe marche ensemble sur une allée bordée d’arbres"
          />
        </div>
      </section>

      {/* Mention honnête : ces activités sont des exemples, pas des événements réels. */}
      <p className="acts__notice">
        Activités fictives — exemples d’affichage, aucun partenaire ni événement réel. Les
        inscriptions sont enregistrées sur cet appareil et transmises à personne. Les lieux cités
        proviennent des données ouvertes de Toulouse Métropole.
      </p>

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
            const full = isFull(a, registered);
            const left = spotsLeft(a, registered);
            return (
              <li key={a.id} className="actcard">
                <span className="actcard__cat" style={{ color: meta.labelColor }}>
                  <CategoryIcon cat={a.cat} size={24} color={meta.color} />
                  {meta.label.toUpperCase()}
                </span>

                <h2 className="actcard__title">
                  <Link to={`/activites/${a.id}`}>{a.titre}</Link>
                </h2>

                <p className="actcard__format">
                  {a.duree}
                  {a.effort ? ` · Effort ${a.effort}` : ''}
                </p>

                <p className="actcard__info">
                  {formatDate(a.date)} · {a.heure}
                  <br />
                  {a.zone}
                </p>

                <p className="actcard__places">
                  {full ? 'Complet' : `${left} place${left > 1 ? 's' : ''} sur ${a.capacite}`}
                </p>

                <div className="actcard__foot">
                  <InscriptionButton activity={a} returnTo={`/activites/${a.id}`} showSpots={false} />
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
