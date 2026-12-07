import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import CarteBloc from '../components/CarteBloc.jsx';
import Icone from '../components/Icone.jsx';
import MentionExemple from '../components/MentionExemple.jsx';
import { useEntete } from '../components/EnteteContext.jsx';
import { useAuth } from '../auth/useAuth.js';
import { useData } from '../data/DataContext.jsx';
import { categoryOf } from '../lib/categories.js';
import { aCommence, dureeLisible, heureLisible, jourLisible } from '../lib/dates.js';
import {
  activerAlerte,
  alerteActive,
  estInscrit,
  lireEvenement,
  sInscrire,
  seDesinscrire,
  signalerEvenement,
  useServeur,
} from '../demo/serveur.js';
import './fiche.css';
import './activities.css';
import { V5 } from '../lib/fichiers.js';
import Apparition from '../components/Apparition.jsx';
import BandeauPage from '../components/BandeauPage.jsx';

// Détail d'une activité (Figma W11 / M11) et « Ta place est réservée » (W12 / M12).
// Un événement inventé porte la mention « Exemple » (étiquettes et organisateur).
// Un événement masqué par l'équipe BLOOM n'est visible que par l'admin.

const RETOUR = { to: '/activites', label: 'Retour aux activités' };

export default function ActiviteDetail() {
  const { id } = useParams();
  const { compte } = useAuth();
  const { places } = useData();
  const [erreurCarte, setErreurCarte] = useState(null);
  const { donnees: evenement, pret, recharger } = useServeur(() => lireEvenement(id), [id]);
  useEntete({ surPhoto: true, surPhotoDesktop: true, retour: RETOUR });

  if (!pret) return <div className="route-loading" aria-busy="true" />;
  if (!evenement || (evenement.masque && compte?.role !== 'admin')) return <ActiviteIntrouvable />;

  const categorie = categoryOf(evenement.sorte);
  const lieu = places.find((p) => p.id === evenement.lieu);
  const restantes = evenement.restantes > 0 ? `${evenement.restantes} place${evenement.restantes > 1 ? 's' : ''} restante${evenement.restantes > 1 ? 's' : ''}` : 'Complet';

  return (
    <>
      <BandeauPage photo={`${V5}/photos/presentation-3.webp`} largeur="1046" hauteur="1688" cadrage="50% 55%" voile="vert" separateur="vert" className="bandeau-page--court" />
      <Apparition section className="page activite bande-calme bande-calme--vert">
        <div className="activite__contenu">
          <Link to="/activites" className="bouton bouton--texte fiche__retour">
            <Icone nom="retour" />
            Retour aux activités
          </Link>

          <div className="fiche__titres">
            <h1 className="fiche__titre">{evenement.titre}</h1>
            <p className="fiche__sous-titre">
              {jourLisible(evenement.date)} · {heureLisible(evenement.heure)} · {dureeLisible(evenement.minutes)}
            </p>
          </div>

          <div className="fiche__etiquettes">
            <span className="etiquette etiquette--vert">{categorie?.label ?? 'Bouger'}</span>
            <span className="etiquette etiquette--clair">{evenement.niveau}</span>
            <span className="etiquette etiquette--clair">{restantes}</span>
            {evenement.exemple ? <MentionExemple /> : null}
          </div>

          {evenement.masque ? (
            <p className="activite__message" role="status">
              Masquée par l’équipe BLOOM : les autres ne la voient plus.
            </p>
          ) : null}

          <div className="givree">
            <p className="givree__titre">Ce que tu vas faire</p>
            <p className="givree__texte">{evenement.description}</p>
          </div>

          <ul className="bloc-liste">
            <li>
              <Link to={`/lieu/${evenement.lieu}`} className="ligne">
                <span className="ligne__pastille">
                  <Icone nom="itineraire" />
                </span>
                <span className="ligne__textes">
                  <span className="ligne__titre">{evenement.lieuNom}</span>
                  <span className="ligne__sous-titre">{evenement.rendezVous || 'Voir la fiche du lieu'}</span>
                </span>
                <Icone nom="chevron" className="ligne__chevron" />
              </Link>
            </li>
            <li className="activite__organisateur">
              <span className="ligne__pastille">
                <Icone nom={categorie?.icone ?? 'bouger'} />
              </span>
              <span className="ligne__textes">
                <span className="ligne__titre">Organisé par {evenement.organisateurNom}</span>
                <span className="ligne__sous-titre">
                  {evenement.exemple ? 'Exemple · coach partenaire' : 'Coach partenaire'} · {evenement.places} personnes
                  maximum
                </span>
              </span>
            </li>
          </ul>

          <Actions evenement={evenement} compte={compte} recharger={recharger} />
          <Signaler id={evenement.id} />
        </div>

        {lieu ? (
          <CarteBloc
            className="activite__carte"
            label={`Carte : ${evenement.lieuNom}`}
            erreur={erreurCarte}
            onErreur={setErreurCarte}
            lieux={[lieu]}
            selectionId={lieu.id}
            centre={{ lon: lieu.lon, lat: lieu.lat }}
            zoom={15}
          />
        ) : (
          <div className="carte-bloc activite__carte" aria-hidden="true" />
        )}
      </Apparition>
    </>
  );
}

// « Je m'inscris », « Me désinscrire », complet, ou « Voir les inscrits » pour l'organisateur.
function Actions({ evenement, compte, recharger }) {
  const navigate = useNavigate();
  const [attente, setAttente] = useState(false);
  const [erreur, setErreur] = useState('');
  const id = evenement.id;
  const inscrit = estInscrit(compte, id);
  const alerte = alerteActive(compte, id);

  // Pas connecté : on passe par la connexion, puis on revient ici.
  const allerSeConnecter = () => navigate(`/connexion?retour=${encodeURIComponent(`/activites/${id}`)}`);

  async function agir(action, apres) {
    if (!compte) return allerSeConnecter();
    setAttente(true);
    setErreur('');
    try {
      await action(compte, id);
      apres();
    } catch (e) {
      setErreur(e.message);
      setAttente(false);
    }
  }
  const finir = () => {
    setAttente(false);
    recharger();
  };

  if (compte && compte.id === evenement.organisateur) {
    return (
      <div className="activite__actions">
        <p className="activite__statut">C’est ton événement.</p>
        <Link to={`/partenaire/evenements?ev=${id}`} className="bouton bouton--contour">
          Voir les inscrits
        </Link>
      </div>
    );
  }

  let contenu;
  if (inscrit) {
    contenu = (
      <>
        <p className="activite__statut">Ta place est réservée.</p>
        <button type="button" className="bouton bouton--contour" disabled={attente} onClick={() => agir(seDesinscrire, finir)}>
          Me désinscrire
        </button>
      </>
    );
  } else if (aCommence(evenement)) {
    // Lien ancien ou page restée ouverte : on ne propose plus de s'inscrire
    contenu = <p className="activite__statut">Cette activité a déjà commencé.</p>;
  } else if (evenement.restantes > 0) {
    contenu = (
      <>
        {alerte ? <p className="activite__statut">Une place s’est libérée.</p> : null}
        <button
          type="button"
          className="bouton bouton--primaire"
          disabled={attente || evenement.masque}
          onClick={() => agir(sInscrire, () => navigate(`/activites/${id}/reservee`))}
        >
          Je m’inscris
        </button>
      </>
    );
  } else {
    contenu = (
      <>
        <p className="activite__statut">Plus de place disponible</p>
        {alerte ? (
          <p className="activite__message" role="status">
            C’est noté : si une place se libère, tu le verras sur cette page.
          </p>
        ) : (
          <button type="button" className="bouton bouton--contour" disabled={attente} onClick={() => agir(activerAlerte, finir)}>
            <Icone nom="cloche" />
            Me prévenir si une place se libère
          </button>
        )}
      </>
    );
  }

  return (
    <div className="activite__actions">
      {contenu}
      {erreur ? (
        <p className="activite__message" role="alert">
          {erreur}
        </p>
      ) : null}
    </div>
  );
}

// Bouton discret « Signaler » : alimente les signalements de l'espace admin.
function Signaler({ id }) {
  const [etape, setEtape] = useState('repos'); // repos, confirmer, envoi, fait
  if (etape === 'fait') {
    return (
      <p className="activite__signaler" role="status">
        Merci. L’équipe BLOOM va regarder cette activité.
      </p>
    );
  }
  if (etape === 'repos') {
    return (
      <div className="activite__signaler">
        <button type="button" className="bouton bouton--texte" onClick={() => setEtape('confirmer')}>
          Signaler
        </button>
      </div>
    );
  }
  async function envoyer() {
    setEtape('envoi');
    await signalerEvenement(id).catch(() => {});
    setEtape('fait');
  }
  return (
    <div className="activite__signaler">
      <span>Signaler cette activité à l’équipe BLOOM ?</span>
      <button type="button" className="bouton bouton--texte" disabled={etape === 'envoi'} onClick={envoyer}>
        Oui, signaler
      </button>
      <button type="button" className="bouton bouton--texte" onClick={() => setEtape('repos')}>
        Annuler
      </button>
    </div>
  );
}

function ActiviteIntrouvable() {
  return (
    <div className="page fiche--introuvable">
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

// ---------- W12 / M12 : « Ta place est réservée » ----------
export function ActiviteReservee() {
  const { id } = useParams();
  const { compte } = useAuth();
  const { donnees: evenement, pret } = useServeur(() => lireEvenement(id), [id]);
  useEntete({ surPhoto: true, surPhotoDesktop: true, retour: RETOUR });

  if (!pret) return <div className="route-loading" aria-busy="true" />;
  // Pas (ou plus) inscrit : retour à la fiche de l'activité
  if (!evenement || !estInscrit(compte, id)) return <Navigate to={`/activites/${id}`} replace />;

  const quand = `${jourLisible(evenement.date).toLowerCase()} à ${heureLisible(evenement.heure)}`;
  return (
    <>
      <BandeauPage photo={`${V5}/photos/presentation-3.webp`} largeur="1046" hauteur="1688" cadrage="50% 55%" voile="vert" separateur="vert" className="bandeau-page--court" />
      <Apparition section className="page reservee bande-calme bande-calme--vert">
        <div className="reservee__carte">
          <span className="reservee__pousse">
            <img src={`${V5}/mascotte/pousse-bravo.webp`} alt="" width="40" height="46" decoding="async" />
          </span>
          <h1 className="reservee__titre">Ta place est réservée</h1>
          <p className="reservee__infos">
            {evenement.titre} · {quand} · {evenement.lieuNom}
          </p>
          <div className="reservee__savoir">
            <p className="givree__titre">Bon à savoir</p>
            <p className="givree__texte">
              Arrive 5 minutes avant. Tu peux annuler jusqu’au début, depuis la page de l’activité.
            </p>
          </div>
          <div className="reservee__actions">
            <Link to="/activites" className="bouton bouton--contour-clair">
              Retour aux activités
            </Link>
            <Link to={`/explorer?lieu=${evenement.lieu}`} className="bouton bouton--clair">
              Voir le lieu sur la carte
            </Link>
          </div>
        </div>
      </Apparition>
    </>
  );
}
