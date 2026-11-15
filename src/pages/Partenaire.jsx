import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import Vague from '../components/Vague.jsx';
import { useEntete } from '../components/EnteteContext.jsx';
import './partenaire.css';

// Espace partenaire V5 : W18 (tableau de bord) / M17, W19 (créer un événement),
// W20 (mes événements). Aucun partenaire réel n'est encore inscrit : les pages
// affichent un état vide, sans nom, chiffre ni inscrit inventé.
// Le formulaire « Créer un événement » n'envoie rien.


const REGLES =
  'Réservé aux coachs et partenaires. Les événements sont publiés directement et modérés sur signalement par l’équipe Bloom. Activités gratuites uniquement. Toute personne inscrite sur Bloom peut s’inscrire aux événements publics.';
const REGLES_MOBILE =
  'Publication directe, modération sur signalement par l’équipe Bloom. Gratuit uniquement. Pour un confort optimal, gère tes événements sur ordinateur.';

// Menu latéral « Espace partenaire » (desktop)
function MenuPartenaire() {
  const lien = ({ isActive }) => `menu-partenaire__lien ${isActive ? 'est-actif' : ''}`;
  return (
    <nav className="menu-partenaire" aria-label="Espace partenaire">
      <p className="menu-partenaire__titre">Espace partenaire</p>
      <NavLink to="/partenaire" end className={lien}>
        <Icone nom="graphique" />
        Tableau de bord
      </NavLink>
      <NavLink to="/partenaire/creer" className={lien}>
        <Icone nom="plus" />
        Créer un événement
      </NavLink>
      <NavLink to="/partenaire/evenements" className={lien}>
        <Icone nom="calendrier" />
        Mes événements
      </NavLink>
    </nav>
  );
}

// Aucun événement publié pour l'instant (pas de données inventées)
function AucunEvenement() {
  return (
    <div className="givree partenaire__vide">
      <p className="givree__titre">Aucun événement publié pour l’instant</p>
      <p className="givree__texte">Les événements que tu publies apparaîtront ici.</p>
    </div>
  );
}

function Regles({ mobile = false }) {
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


// ---------- W18 / M17 : tableau de bord ----------
export default function Partenaire() {
  useEntete();
  return (
    <div className="partenaire">
      <Vague coin="bas-droite" className="partenaire__vague" />
      <MenuPartenaire />
      <div className="partenaire__contenu">
        <h1 className="partenaire__titre">Espace partenaire</h1>
        <p className="partenaire__intro">Tes activités gratuites, publiées pour tous les utilisateurs Bloom.</p>

        <div className="partenaire__actions">
          <Link to="/partenaire/creer" className="bouton bouton--primaire">
            <Icone nom="plus" />
            Créer un événement
          </Link>
        </div>

        <h2 className="partenaire__intertitre">Prochains événements</h2>
        <AucunEvenement />
        <Regles mobile />
      </div>
    </div>
  );
}

// ---------- W19 : créer un événement ----------
export function PartenaireCreer() {
  useEntete({ retour: { to: '/partenaire', label: 'Retour à l’espace partenaire' }, titre: 'Créer un événement' });
  const navigate = useNavigate();
  const [champs, setChamps] = useState({ titre: '', lieu: '', date: '', heure: '', places: '', description: '' });
  const maj = (cle) => (e) => setChamps((c) => ({ ...c, [cle]: e.target.value }));

  // Aperçu : uniquement ce que le partenaire a saisi.
  const dateApercu = champs.date
    ? new Date(champs.date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })
    : 'Date';
  const infosApercu = [
    dateApercu.charAt(0).toUpperCase() + dateApercu.slice(1),
    champs.heure.split('–')[0].trim() || 'Heure',
    champs.lieu || 'Lieu',
  ].join(' · ');

  function publier(e) {
    e.preventDefault();
    // Interface seule : rien n'est enregistré ni envoyé (comptes partenaires à venir).
    navigate('/partenaire/evenements');
  }

  return (
    <div className="partenaire">
      <MenuPartenaire />
      <form className="partenaire__contenu" onSubmit={publier}>
        <h1 className="partenaire__titre seulement-desktop">Créer un événement</h1>
        <p className="partenaire__intro">Gratuit, ouvert à tous les utilisateurs Bloom. Publié directement.</p>

        <div className="creer">
          <div className="formulaire">
            <Champ id="ev-titre" label="Titre" placeholder="Ex. Yoga doux du midi" valeur={champs.titre} onChange={maj('titre')} />
            <Champ id="ev-lieu" label="Lieu" placeholder="Cherche un parc, un jardin, une adresse…" valeur={champs.lieu} onChange={maj('lieu')} />
            <div className="formulaire__duo">
              <Champ id="ev-date" label="Date" type="date" valeur={champs.date} onChange={maj('date')} />
              <Champ id="ev-heure" label="Heure" placeholder="12h15 – 12h45" valeur={champs.heure} onChange={maj('heure')} />
            </div>
            <div className="formulaire__duo">
              <Champ id="ev-places" label="Nombre de places" type="number" min="1" placeholder="Ex. 15" valeur={champs.places} onChange={maj('places')} />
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
                placeholder="Niveau, matériel conseillé, point de rendez-vous…"
                value={champs.description}
                onChange={maj('description')}
              />
            </div>
          </div>

          <div className="apercu">
            <p className="apercu__titre">Aperçu dans l’app</p>
            <div className="apercu__carte">
              <img src="/assets/v5/photos/partenaire-apercu.jpg" alt="" />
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

        <div className="partenaire__actions">
          <button type="submit" className="bouton bouton--primaire">
            Publier l’événement
          </button>
          <Link to="/partenaire" className="bouton bouton--texte">
            Annuler
          </Link>
        </div>
        <p className="partenaire__note">Publication immédiate. L’équipe Bloom n’intervient qu’en cas de signalement.</p>
      </form>
    </div>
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

// ---------- W20 : mes événements ----------
export function PartenaireEvenements() {
  useEntete({ retour: { to: '/partenaire', label: 'Retour à l’espace partenaire' }, titre: 'Mes événements' });
  return (
    <div className="partenaire">
      <MenuPartenaire />
      <div className="partenaire__contenu">
        <div className="partenaire__entete">
          <h1 className="partenaire__titre seulement-desktop">Mes événements</h1>
          <Link to="/partenaire/creer" className="bouton bouton--primaire">
            <Icone nom="plus" />
            Créer un événement
          </Link>
        </div>
        <AucunEvenement />
        <Regles />
      </div>
    </div>
  );
}
