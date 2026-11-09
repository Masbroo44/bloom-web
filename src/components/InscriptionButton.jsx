import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { useInscriptions } from '../activities/InscriptionsContext.jsx';
import { isFull, spotsLeft } from '../lib/activities.js';

// Inscription / désinscription réelle (démo locale). Gère : connexion requise,
// état complet (aucune inscription possible), et le retour vers l'événement après
// connexion. Utilisé à l'identique dans l'aperçu (liste) et dans la fiche.

export default function InscriptionButton({ activity, returnTo, showSpots = true }) {
  const { isAuth } = useAuth();
  const { isRegistered, register, unregister } = useInscriptions();
  const navigate = useNavigate();
  const location = useLocation();

  const registered = isRegistered(activity.id);
  const full = isFull(activity, registered);
  const left = spotsLeft(activity, registered);

  function onClick() {
    if (registered) {
      unregister(activity.id);
      return;
    }
    if (!isAuth) {
      // Passer par la connexion, puis revenir à l'événement.
      navigate('/connexion', { state: { from: returnTo ?? location.pathname } });
      return;
    }
    register(activity.id); // le garde-fou « complet » est appliqué dans le service
  }

  let label = "M'inscrire";
  let cls = 'actbtn actbtn--primary';
  if (registered) {
    label = 'Me désinscrire';
    cls = 'actbtn actbtn--outline';
  } else if (full) {
    label = 'Complet';
  }

  return (
    <div className="insc">
      <button className={cls} onClick={onClick} disabled={!registered && full}>
        {label}
      </button>
      {showSpots ? (
        <span className="insc__spots">
          {registered ? (
            <span className="insc__ok">Vous êtes inscrit·e</span>
          ) : full ? (
            'Complet'
          ) : (
            `${left} place${left > 1 ? 's' : ''} restante${left > 1 ? 's' : ''}`
          )}
        </span>
      ) : null}
    </div>
  );
}
