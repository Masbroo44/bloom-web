import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import MentionExemple from '../components/MentionExemple.jsx';
import Chiffre from '../components/espace/Chiffre.jsx';
import Confirmer from '../components/espace/Confirmer.jsx';
import EspaceReserve from '../components/espace/EspaceReserve.jsx';
import LigneEvenement from '../components/espace/LigneEvenement.jsx';
import MenuPartenaire from '../components/espace/MenuPartenaire.jsx';
import ChoixLieu from '../components/espace/ChoixLieu.jsx';
import { useEntete } from '../components/EnteteContext.jsx';
import { useAuth } from '../auth/useAuth.js';
import {
  DUREES,
  NIVEAUX,
  creerEvenement,
  evenementsDe,
  inscritsDe,
  supprimerEvenement,
  useServeur,
  verifierEvenement,
} from '../demo/serveur.js';
import { aCommence, dureeLisible, heureLisible, jourIso, jourLisible } from '../lib/dates.js';
import './partenaire.css';
import { V5 } from '../lib/fichiers.js';
import Apparition from '../components/Apparition.jsx';
import BandeauPage from '../components/BandeauPage.jsx';

// Espace partenaire V5 : W18 (tableau de bord) / M17, W19 (créer un événement),
// W20 (mes événements). Le coach publie des activités gratuites, ouvertes à
// tous : elles apparaissent tout de suite dans Activités. Tout reste dans ce
// navigateur (demo/serveur.js). Les pages demandent le compte partenaire de
// démonstration : ce contrôle est fait dans le navigateur, il sert la
// démonstration (voir references/auth-prevue.md).

const REGLES =
  'Réservé aux coachs et partenaires. Les événements sont publiés directement et modérés sur signalement par l’équipe Bloom. Activités gratuites uniquement. Toute personne inscrite sur Bloom peut s’inscrire aux événements publics.';
const REGLES_MOBILE =
  'Publication directe, modération sur signalement par l’équipe Bloom. Gratuit uniquement. Pour un confort optimal, gère tes événements sur ordinateur.';

export function Regles({ mobile = false }) {
  return (
    <div className="regles-partenaire">
      <Icone nom="bouclier" />
      <p>
        <span className="seulement-desktop">{REGLES}</span>
        {mobile ? <span className="seulement-mobile">{REGLES_MOBILE}</span> : null}
      </p>
    </div>
  );
}

// Sans le compte partenaire de démonstration, les pages affichent ceci.
export function ReservePartenaire({ retour = '/partenaire' }) {
  return (
    <EspaceReserve
      titre="Espace partenaire"
      texte="Espace réservé aux partenaires. Connecte-toi avec un compte partenaire de démonstration."
      retour={retour}
    />
  );
}

// Aucun événement publié par ce coach
function AucunEvenement() {
  return (
    <div className="givree partenaire__vide">
      <p className="givree__titre">Aucun événement publié pour l’instant</p>
      <p className="givree__texte">Publie ta première activité : elle apparaîtra tout de suite dans Activités.</p>
    </div>
  );
}

// Les événements de ce coach qui n'ont pas encore commencé
const aVenir = (evenements) => (evenements ?? []).filter((e) => !aCommence(e));
const somme = (evenements, champ) => evenements.reduce((total, e) => total + e[champ], 0);

// ---------- W18 / M17 : tableau de bord ----------
export default function Partenaire() {
  useEntete({ surPhoto: true, surPhotoDesktop: true });
  const { compte } = useAuth();
  const { donnees: evenements } = useServeur(() => evenementsDe(compte), [compte?.id]);
  if (compte?.role !== 'partenaire') return <ReservePartenaire />;

  const prochains = aVenir(evenements);
  return (
    <>
      <BandeauPage photo={`${V5}/photos/presentation-1.webp`} largeur="1046" hauteur="1688" cadrage="50% 45%" voile="vert" separateur="vert" className="bandeau-page--court" />
      <Apparition section className="page partenaire bande-calme bande-calme--vert">
        <MenuPartenaire compte={compte} />
        <div className="partenaire__contenu">
          <h1 className="partenaire__titre">Bonjour, {compte.nom}</h1>
          {compte.exemple ? (
            <p className="partenaire__exemple">
              <MentionExemple texte="coach partenaire" />
            </p>
          ) : null}
          <p className="partenaire__intro">Tes activités gratuites, publiées pour tous les utilisateurs Bloom.</p>

          <div className="chiffres" aria-busy={!evenements}>
            <Chiffre label="Événements publiés" valeur={evenements ? evenements.length : '–'} />
            <Chiffre label="Inscriptions à venir" valeur={evenements ? somme(prochains, 'inscrits') : '–'} />
            <Chiffre label="Places restantes" valeur={evenements ? somme(prochains, 'restantes') : '–'} />
          </div>

          <div className="partenaire__actions">
            <Link to="/partenaire/creer" className="bouton bouton--primaire">
              <Icone nom="plus" />
              Créer un événement
            </Link>
            <Link to="/partenaire/evenements" className="bouton bouton--contour">
              Voir mes événements
            </Link>
            <Link to="/partenaire/groupes" className="bouton bouton--contour seulement-mobile">
              <Icone nom="avis" />
              Mes groupes
            </Link>
          </div>

          <h2 className="partenaire__intertitre">Prochains événements</h2>
          {evenements && prochains.length === 0 ? <AucunEvenement /> : null}
          {prochains.slice(0, 3).map((e) => (
            <LigneEvenement key={e.id} evenement={e} to={`/partenaire/evenements?ev=${e.id}`}>
              {e.masque ? <span className="ligne-evenement__alerte">Masqué par l’équipe BLOOM</span> : null}
            </LigneEvenement>
          ))}
          <Regles mobile />
        </div>
      </Apparition>
    </>
  );
}

// ---------- W19 : créer un événement ----------
const VIDE = { titre: '', date: '', heure: '', minutes: '30', places: '', niveau: NIVEAUX[0], rendezVous: '', description: '' };

export function PartenaireCreer() {
  useEntete({ surPhoto: true, surPhotoDesktop: true, retour: { to: '/partenaire', label: 'Retour à l’espace partenaire' }, titre: 'Créer un événement' });
  const { compte } = useAuth();
  const navigate = useNavigate();
  const [champs, setChamps] = useState(VIDE);
  const [lieu, setLieu] = useState(null); // un lieu des données publiques
  const [erreur, setErreur] = useState('');
  const [attente, setAttente] = useState(false);
  const maj = (cle) => (e) => {
    setChamps((c) => ({ ...c, [cle]: e.target.value }));
    setErreur(''); // le message d'erreur part dès qu'on corrige
  };

  if (compte?.role !== 'partenaire') return <ReservePartenaire retour="/partenaire/creer" />;

  // Aperçu : uniquement ce que le coach a saisi.
  const infosApercu = [
    champs.date ? jourLisible(champs.date) : 'Date',
    champs.heure ? heureLisible(champs.heure) : 'Heure',
    lieu?.titre ?? 'Lieu',
  ].join(' · ');

  async function publier(e) {
    e.preventDefault();
    const probleme = verifierEvenement({ ...champs, lieu: lieu?.id });
    if (probleme) {
      setErreur(probleme);
      return;
    }
    setAttente(true);
    setErreur('');
    try {
      const evenement = await creerEvenement(compte, champs, lieu);
      navigate(`/partenaire/evenements?ev=${evenement.id}&publie=1`);
    } catch (err) {
      setErreur(err.message);
      setAttente(false);
    }
  }

  return (
    <>
      <BandeauPage photo={`${V5}/photos/presentation-1.webp`} largeur="1046" hauteur="1688" cadrage="50% 45%" voile="vert" separateur="vert" className="bandeau-page--court" />
      <Apparition section className="page partenaire bande-calme bande-calme--vert">
        <MenuPartenaire compte={compte} />
        <form className="partenaire__contenu" onSubmit={publier} noValidate>
          <h1 className="partenaire__titre seulement-desktop">Créer un événement</h1>
          <p className="partenaire__intro">Gratuit, ouvert à tous les utilisateurs Bloom. Publié directement.</p>

          <div className="creer">
            <div className="formulaire">
              <Champ id="ev-titre" label="Titre" placeholder="Ex. Yoga doux du midi" maxLength={60} valeur={champs.titre} onChange={maj('titre')} />
              <ChoixLieu
                lieu={lieu}
                onChoisir={(choisi) => {
                  setLieu(choisi);
                  setErreur('');
                }}
              />
              <Champ
                id="ev-rdv"
                label="Point de rendez-vous (facultatif)"
                placeholder="Ex. À l’entrée principale du jardin"
                maxLength={80}
                valeur={champs.rendezVous}
                onChange={maj('rendezVous')}
              />
              <div className="formulaire__duo">
                <Champ id="ev-date" label="Date" type="date" min={jourIso()} valeur={champs.date} onChange={maj('date')} />
                <Champ id="ev-heure" label="Heure" type="time" valeur={champs.heure} onChange={maj('heure')} />
              </div>
              <div className="formulaire__duo">
                <Choix id="ev-duree" label="Durée" valeur={champs.minutes} onChange={maj('minutes')}>
                  {DUREES.map((d) => (
                    <option key={d} value={d}>
                      {dureeLisible(d)}
                    </option>
                  ))}
                </Choix>
                <Choix id="ev-niveau" label="Niveau" valeur={champs.niveau} onChange={maj('niveau')}>
                  {NIVEAUX.map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </Choix>
              </div>
              <div className="formulaire__duo">
                <Champ id="ev-places" label="Nombre de places" type="number" min="1" max="100" placeholder="Ex. 15" valeur={champs.places} onChange={maj('places')} />
                <div className="champ">
                  <span className="champ__label">Prix</span>
                  <span className="champ__gratuit">
                    <Icone nom="coche" />
                    Gratuit · seule option
                  </span>
                </div>
              </div>
              <div className="champ">
                <label className="champ__label" htmlFor="ev-description">
                  Description
                </label>
                <textarea
                  id="ev-description"
                  className="champ__saisie champ__saisie--longue"
                  placeholder="Ce que vous ferez ensemble, matériel conseillé…"
                  maxLength={280}
                  value={champs.description}
                  onChange={maj('description')}
                />
              </div>
            </div>

            <div className="apercu">
              <p className="apercu__titre">Aperçu dans l’app</p>
              <div className="apercu__carte">
                <img src={`${V5}/photos/partenaire-apercu.webp`} alt="" width="480" height="320" loading="lazy" decoding="async" />
                <div className="apercu__texte">
                  <p className="ligne__titre">{champs.titre || 'Titre de l’événement'}</p>
                  <p className="ligne__sous-titre">{infosApercu}</p>
                  <div className="apercu__etiquettes">
                    <span className="etiquette etiquette--clair">Gratuit</span>
                    {champs.places ? <span className="etiquette etiquette--clair">{champs.places} places</span> : null}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {erreur ? (
            <p className="partenaire__erreur" role="alert">
              {erreur}
            </p>
          ) : null}
          <div className="partenaire__actions">
            <button type="submit" className="bouton bouton--primaire" disabled={attente}>
              Publier l’événement
            </button>
            <Link to="/partenaire" className="bouton bouton--texte">
              Annuler
            </Link>
          </div>
          <p className="partenaire__note">Publication immédiate. L’équipe Bloom n’intervient qu’en cas de signalement.</p>
        </form>
      </Apparition>
    </>
  );
}

function Champ({ id, label, valeur, onChange, ...props }) {
  return (
    <div className="champ">
      <label className="champ__label" htmlFor={id}>
        {label}
      </label>
      <input id={id} className="champ__saisie" value={valeur} onChange={onChange} {...props} />
    </div>
  );
}

function Choix({ id, label, valeur, onChange, children }) {
  return (
    <div className="champ">
      <label className="champ__label" htmlFor={id}>
        {label}
      </label>
      <select id={id} className="champ__saisie" value={valeur} onChange={onChange}>
        {children}
      </select>
    </div>
  );
}

// ---------- W20 : mes événements, avec la liste des inscrits ----------
export function PartenaireEvenements() {
  useEntete({ surPhoto: true, surPhotoDesktop: true, retour: { to: '/partenaire', label: 'Retour à l’espace partenaire' }, titre: 'Mes événements' });
  const { compte } = useAuth();
  const [parametres, setParametres] = useSearchParams();
  const { donnees: evenements, recharger } = useServeur(() => evenementsDe(compte), [compte?.id]);
  if (compte?.role !== 'partenaire') return <ReservePartenaire retour="/partenaire/evenements" />;

  const choisi = evenements?.find((e) => e.id === parametres.get('ev')) ?? evenements?.[0] ?? null;
  const publie = parametres.get('publie') && choisi?.id === parametres.get('ev');

  async function supprimer(id) {
    await supprimerEvenement(compte, id);
    setParametres({}, { replace: true });
    recharger();
  }

  return (
    <>
      <BandeauPage photo={`${V5}/photos/presentation-1.webp`} largeur="1046" hauteur="1688" cadrage="50% 45%" voile="vert" separateur="vert" className="bandeau-page--court" />
      <Apparition section className="page partenaire bande-calme bande-calme--vert">
        <MenuPartenaire compte={compte} />
        <div className="partenaire__contenu">
          <div className="partenaire__entete">
            <h1 className="partenaire__titre seulement-desktop">Mes événements</h1>
            <Link to="/partenaire/creer" className="bouton bouton--primaire">
              <Icone nom="plus" />
              Créer un événement
            </Link>
          </div>

          {publie ? (
            <div className="givree partenaire__publie" role="status">
              <p className="givree__titre">Ton événement est publié</p>
              <p className="givree__texte">Il est déjà visible dans Activités.</p>
            </div>
          ) : null}

          {evenements && evenements.length === 0 ? <AucunEvenement /> : null}
          {evenements && evenements.length > 0 ? (
            <div className="mes-evenements">
              <div className="mes-evenements__liste">
                {evenements.map((e) => (
                  <LigneEvenement
                    key={e.id}
                    evenement={e}
                    actif={e.id === choisi?.id}
                    onClick={() => setParametres({ ev: e.id }, { replace: true })}
                  >
                    {e.date < jourIso() ? <span className="ligne-evenement__alerte">Passé</span> : null}
                    {e.masque ? <span className="ligne-evenement__alerte">Masqué par l’équipe BLOOM</span> : null}
                  </LigneEvenement>
                ))}
              </div>
              {choisi ? <Inscrits key={choisi.id} evenement={choisi} onSupprimer={() => supprimer(choisi.id)} /> : null}
            </div>
          ) : null}
          <Regles mobile />
        </div>
      </Apparition>
    </>
  );
}

// Panneau « Inscriptions » (W20) : pseudos seulement, puis les actions.
const VISIBLES = 8;
function Inscrits({ evenement, onSupprimer }) {
  const { donnees: inscrits } = useServeur(() => inscritsDe(evenement.id), [evenement.id, evenement.inscrits]);
  const autres = (inscrits?.length ?? 0) - VISIBLES;
  return (
    <section className="inscrits" aria-label={`Inscriptions · ${evenement.titre}`}>
      <p className="inscrits__titre">Inscriptions · {evenement.titre}</p>
      <p className="inscrits__note">Pseudos uniquement : aucun nom, âge ou contact.</p>
      <hr className="menu-partenaire__filet" />
      {inscrits && inscrits.length === 0 ? <p className="inscrits__note">Aucune inscription pour l’instant.</p> : null}
      <ul className="inscrits__liste">
        {(inscrits ?? []).slice(0, VISIBLES).map((i, n) => (
          <li key={n} className="inscrits__personne">
            <span className="inscrits__initiale" aria-hidden="true">
              {i.pseudo.charAt(0).toUpperCase()}
            </span>
            {i.pseudo}
            {i.exemple ? <MentionExemple /> : null}
          </li>
        ))}
      </ul>
      {autres > 0 ? <p className="inscrits__note">et {autres} autre{autres > 1 ? 's' : ''}</p> : null}
      <p className="inscrits__note">
        {evenement.inscrits}/{evenement.places} places prises · {heureLisible(evenement.heure)} · {dureeLisible(evenement.minutes)}
      </p>
      <div className="inscrits__actions">
        <Link to={`/activites/${evenement.id}`} className="bouton bouton--texte bouton--petit">
          Voir dans Activités
        </Link>
        {/* Un exemple ne se supprime pas depuis l'espace coach (comme dans l'app) */}
        {!evenement.exemple ? (
          <Confirmer
            label="Supprimer l’événement"
            question="Supprimer cet événement ? Les inscriptions seront annulées."
            onConfirmer={onSupprimer}
          />
        ) : null}
      </div>
    </section>
  );
}
