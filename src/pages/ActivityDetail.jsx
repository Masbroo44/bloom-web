import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import BadgePousse from '../components/BadgePousse.jsx';
import CarteBloc from '../components/CarteBloc.jsx';
import Icone from '../components/Icone.jsx';
import { useEntete } from '../components/EnteteContext.jsx';
import { useInscriptions } from '../activities/InscriptionsContext.jsx';
import { useData } from '../data/DataContext.jsx';
import { useActivities, useActivity } from '../services/useActivities.js';
import { ACTIVITIES, heureTexte, isFull, jourTexte, spotsLeft } from '../lib/activities.js';
import { categoryOf } from '../lib/categories.js';
import './fiche.css';
import './activities.css';

// Une activité, quatre écrans Figma selon son état :
// - détail (W11/M11) avec « Je m'inscris »
// - place réservée (W12/M12) une fois inscrit
// - complète (W06/M06) avec « Me prévenir » et les alternatives du même jour
// - alerte activée (W13/M13) juste après « Me prévenir » (?vue=alerte)
// Tout reste dans le navigateur : aucune donnée n'est envoyée.

const titreDe = (a) => `Exemple · ${a.titre}`;

export default function ActivityDetail() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { status, data: activite } = useActivity(id);
  const { isRegistered } = useInscriptions();

  if (status === 'loading') return <div className="route-loading">Chargement…</div>;
  if (!activite) return <Introuvable />;

  const inscrit = isRegistered(activite.id);
  if (inscrit) return <PlaceReservee activite={activite} />;
  if (isFull(activite, false)) {
    return params.get('vue') === 'alerte' ? <AlerteActivee activite={activite} /> : <Complete activite={activite} />;
  }
  return <Detail activite={activite} />;
}

// ---------- W11 / M11 : détail ----------
function Detail({ activite }) {
  useEntete({ retour: { to: '/activites', label: 'Retour aux activités' } });
  const { register } = useInscriptions();
  const { places } = useData();
  const lieu = places.find((p) => p.id === activite.lieuId);
  const [erreurCarte, setErreurCarte] = useState(null);
  const [envoi, setEnvoi] = useState(false);

  async function inscrire() {
    setEnvoi(true);
    await register(activite.id); // l'écran « place réservée » s'affiche ensuite
    setEnvoi(false);
  }

  return (
    <div className="detail">
      <div className="detail__contenu">
        <Link to="/activites" className="bouton bouton--texte fiche__retour">
          <Icone nom="retour" />
          Retour aux activités
        </Link>
        <div className="fiche__titres">
          <h1 className="fiche__titre">{titreDe(activite)}</h1>
          <p className="fiche__sous-titre">
            {jourTexte(activite)} · {heureTexte(activite)}
            {activite.duree ? ` · ${activite.duree}` : ''}
          </p>
        </div>
        <div className="fiche__etiquettes">
          <span className="etiquette etiquette--vert">{categoryOf(activite.cat)?.label}</span>
          {activite.niveau ? <span className="etiquette etiquette--clair">{activite.niveau}</span> : null}
          <span className="etiquette etiquette--clair">{spotsLeft(activite, false)} places restantes</span>
        </div>
        {activite.description ? (
          <div className="givree">
            <p className="givree__titre">Ce que tu vas faire</p>
            <p className="givree__texte">{activite.description}</p>
          </div>
        ) : null}
        <div className="detail__infos">
          <Link to={`/explorer?lieu=${activite.lieuId}`} className="ligne">
            <span className="ligne__pastille">
              <Icone nom="itineraire" />
            </span>
            <span className="ligne__textes">
              <span className="ligne__titre">{activite.lieu}</span>
              <span className="ligne__sous-titre">{activite.rendezVous ?? lieu?.address}</span>
            </span>
            <Icone nom="chevron" className="ligne__chevron" />
          </Link>
          <div className="ligne">
            <span className="ligne__pastille">
              <Icone nom={categoryOf(activite.cat)?.icone} />
            </span>
            <span className="ligne__textes">
              <span className="ligne__titre">Organisé par BLOOM</span>
              <span className="ligne__sous-titre">{activite.capacite} personnes maximum</span>
            </span>
          </div>
        </div>
        <button type="button" className="bouton bouton--primaire detail__action" onClick={inscrire} disabled={envoi}>
          Je m’inscris
        </button>
      </div>

      {lieu ? (
        <CarteBloc
          className="detail__carte"
          label={`Carte : ${activite.lieu}`}
          erreur={erreurCarte}
          onErreur={setErreurCarte}
          lieux={[lieu]}
          selectionId={lieu.id}
          centre={{ lon: lieu.lon, lat: lieu.lat }}
          zoom={15}
        />
      ) : null}
    </div>
  );
}

// ---------- W06 / M06 : complète ----------
function Complete({ activite }) {
  useEntete({ surPhoto: true, retour: { to: '/activites', label: 'Retour aux activités' } });
  const { activerAlerte } = useInscriptions();
  const navigate = useNavigate();
  const { data: toutes } = useActivities();
  // « Pas loin, au même moment » : autres activités du même jour avec des places
  const alternatives = (toutes.length ? toutes : ACTIVITIES).filter(
    (a) => a.id !== activite.id && a.jour === activite.jour && !isFull(a, false),
  );

  async function prevenir() {
    await activerAlerte(activite.id);
    navigate(`/activites/${activite.id}?vue=alerte`);
  }

  return (
    <div className="fiche">
      <div className="fiche__visuel">
        <img src="/assets/v5/photos/activite-complete.jpg" alt="" />
      </div>
      <div className="fiche__feuille detail__complete">
        <Link to="/activites" className="bouton bouton--texte fiche__retour">
          <Icone nom="retour" />
          Retour aux activités
        </Link>
        <span className="etiquette etiquette--contour">Complet</span>
        <h1 className="fiche__titre">{titreDe(activite)}</h1>
        <p className="fiche__sous-titre">
          Plus de place disponible · {jourTexte(activite, { majuscule: false })} · {heureTexte(activite)} ·{' '}
          {activite.lieu}
        </p>
        <button type="button" className="bouton bouton--secondaire detail__prevenir" onClick={prevenir}>
          <Icone nom="cloche" />
          Me prévenir si une place se libère
        </button>
        {alternatives.length ? (
          <>
            <h2 className="detail__sous-titre">Pas loin, au même moment</h2>
            <ul className="activites__liste">
              {alternatives.map((a) => (
                <li key={a.id}>
                  <Link to={`/activites/${a.id}`} className="ligne">
                    <span className="ligne__textes">
                      <span className="ligne__titre">{titreDe(a)}</span>
                      <span className="ligne__sous-titre">
                        {jourTexte(a)} · {heureTexte(a)} · {a.lieu} · {spotsLeft(a, false)} places
                      </span>
                    </span>
                    <Icone nom="chevron" className="ligne__chevron" />
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>
    </div>
  );
}

// ---------- W12 / M12 : place réservée ----------
function PlaceReservee({ activite }) {
  useEntete();
  return (
    // M12 : sur mobile, « Voir le lieu sur la carte » passe au-dessus
    <div className="confirmation confirmation--inverse-mobile">
      <div className="confirmation__carte">
        <BadgePousse pose="bravo" halo />
        <h1 className="confirmation__titre">Ta place est réservée</h1>
        <p className="confirmation__texte seulement-desktop">
          {titreDe(activite)} · {jourTexte(activite, { majuscule: false })} à {heureTexte(activite)} ·{' '}
          {activite.lieu}
        </p>
        <p className="confirmation__texte seulement-mobile">
          {titreDe(activite)} · {jourTexte(activite, { majuscule: false })} à {heureTexte(activite)}. Arrive 5
          minutes avant, tu peux annuler jusqu’au début.
        </p>
        <div className="givree confirmation__givree seulement-desktop">
          <p className="givree__titre">Bon à savoir</p>
          <p className="givree__texte">Arrive 5 minutes avant. Tu peux annuler jusqu’au début.</p>
        </div>
        <div className="confirmation__actions">
          <Link to="/activites" className="bouton confirmation__secondaire">
            Retour aux activités
          </Link>
          <Link to={`/explorer?lieu=${activite.lieuId}`} className="bouton confirmation__principal">
            Voir le lieu sur la carte
          </Link>
        </div>
      </div>
    </div>
  );
}

// ---------- W13 / M13 : alerte activée ----------
function AlerteActivee({ activite }) {
  useEntete();
  return (
    <div className="confirmation">
      <div className="confirmation__carte">
        <BadgePousse pose="coucou" halo />
        <h1 className="confirmation__titre">On te prévient</h1>
        <p className="confirmation__texte seulement-desktop">
          Si une place se libère pour {titreDe(activite)} ({jourTexte(activite, { majuscule: false })} ·{' '}
          {heureTexte(activite)}), tu reçois un e-mail. Tu peux l’annuler dans Paramètres et données.
        </p>
        <p className="confirmation__texte seulement-mobile">
          Si une place se libère pour {titreDe(activite)}, tu reçois un e-mail. Annulable dans Paramètres et
          données.
        </p>
        <div className="confirmation__actions">
          <Link to={`/activites/${activite.id}`} className="bouton confirmation__secondaire">
            Retour à l’activité
          </Link>
          <Link to="/activites" className="bouton confirmation__principal">
            Voir d’autres activités
          </Link>
        </div>
      </div>
    </div>
  );
}

function Introuvable() {
  return (
    <div className="fiche fiche--introuvable">
      <div className="givree">
        <p className="givree__titre">Activité introuvable</p>
        <p className="givree__texte">Cette activité n’existe plus.</p>
      </div>
      <Link to="/activites" className="bouton bouton--contour">
        Retour aux activités
      </Link>
    </div>
  );
}
