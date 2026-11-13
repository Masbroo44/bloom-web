import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import Vague from '../components/Vague.jsx';
import { useEntete } from '../components/EnteteContext.jsx';
import './partenaire.css';

// Espace partenaire V5 : W18 (tableau de bord) / M17, W19 (créer un événement),
// W20 (mes événements). Tout est un EXEMPLE : pas de vrai partenaire, chiffres
// et inscrits fictifs, préfixés « Exemple · ». Le formulaire n'envoie rien.

const EVENEMENTS = [
  {
    id: 'yoga',
    jour: 'MAR', date: '17', mois: 'NOV',
    titre: 'Yoga doux du midi', titreCourt: 'Yoga doux',
    lieu: 'Prairie des Filtres', creneau: '12h15–12h45', heure: '12h15', places: '9/15',
  },
  {
    id: 'etirements',
    jour: 'VEN', date: '20', mois: 'NOV',
    titre: 'Étirements en plein air', titreCourt: 'Étirements',
    lieu: 'Jardin des Plantes', creneau: '12h30–13h00', heure: '12h30', places: '6/12',
  },
  {
    id: 'renfo',
    jour: 'LUN', date: '23', mois: 'NOV',
    titre: 'Renfo léger', titreCourt: 'Renfo léger',
    lieu: 'Port Saint-Sauveur', creneau: '12h30', heure: '12h30', places: '3/10',
  },
];

const INSCRITS = ['Léa', 'Sam', 'Nour', 'Malik', 'Inès'];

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
      <hr className="menu-partenaire__filet" />
      <p className="menu-partenaire__compte">Exemple · Studio Exemple, coach partenaire</p>
    </nav>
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

// Ligne d'événement : pastille date, titre, lieu, « Gratuit », remplissage.
function LigneEvenement({ ev, creneau = true }) {
  return (
    <Link to="/partenaire/evenements" className="evenement">
      <span className="evenement__date" aria-hidden="true">
        <span className="evenement__jour">{ev.jour}</span>
        <span className="evenement__num">{ev.date}</span>
        <span className="evenement__mois">{ev.mois}</span>
      </span>
      <span className="evenement__textes">
        <span className="ligne__titre">
          <span className="seulement-desktop">Exemple · {ev.titre}</span>
          <span className="seulement-mobile">Exemple · {ev.titreCourt}</span>
          <span className="visually-hidden">
            , {ev.jour.toLowerCase()} {ev.date} {ev.mois.toLowerCase()}
          </span>
        </span>
        <span className="ligne__sous-titre">
          <span className="seulement-desktop">
            {ev.lieu} · {creneau ? ev.creneau : ev.heure}
          </span>
          <span className="seulement-mobile">
            {ev.lieu} · Exemple · {ev.places}
          </span>
        </span>
      </span>
      <span className="etiquette etiquette--clair seulement-desktop">Gratuit</span>
      <span className="evenement__places seulement-desktop">Exemple · {ev.places}</span>
      <Icone nom="chevron" className="ligne__chevron" />
    </Link>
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
        <h1 className="partenaire__titre">
          <span className="seulement-desktop">Bonjour, Exemple · Studio Exemple</span>
          <span className="seulement-mobile">Espace partenaire</span>
        </h1>
        <p className="partenaire__intro">
          <span className="seulement-desktop">Tes activités gratuites, publiées pour tous les utilisateurs Bloom.</span>
          <span className="seulement-mobile">Exemple · Studio Exemple, coach partenaire</span>
        </p>

        <div className="indicateurs">
          {[
            ['Événements publiés', 'publiés', '3'],
            ['Inscriptions à venir', 'inscrits', '18'],
            ['Places restantes', 'places libres', '12'],
          ].map(([libelle, court, valeur]) => (
            <div key={libelle} className="indicateur">
              <p className="indicateur__libelle seulement-desktop">{libelle}</p>
              <p className="indicateur__valeur">Exemple · {valeur}</p>
              <p className="indicateur__libelle seulement-mobile">{court}</p>
            </div>
          ))}
        </div>

        <div className="partenaire__actions">
          <Link to="/partenaire/creer" className="bouton bouton--primaire">
            <Icone nom="plus" />
            Créer un événement
          </Link>
          <Link to="/partenaire/evenements" className="bouton bouton--contour seulement-desktop">
            Voir mes événements
          </Link>
        </div>

        <h2 className="partenaire__intertitre">
          <span className="seulement-desktop">Prochains événements</span>
          <span className="seulement-mobile">Mes événements</span>
        </h2>
        <ul className="evenements">
          {EVENEMENTS.slice(0, 2).map((ev) => (
            <li key={ev.id}>
              <LigneEvenement ev={ev} />
            </li>
          ))}
        </ul>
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

  // Aperçu : ce que le partenaire tape, sinon l'exemple de la maquette.
  const dateApercu = champs.date
    ? new Date(champs.date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })
    : 'Mar. 17 nov.';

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
                <p className="ligne__titre">Exemple · {champs.titre || 'Yoga doux du midi'}</p>
                <p className="ligne__sous-titre">
                  {dateApercu.charAt(0).toUpperCase() + dateApercu.slice(1)} ·{' '}
                  {champs.heure.split('–')[0].trim() || '12h15'} · {champs.lieu || 'Prairie des Filtres'}
                </p>
                <div className="apercu__etiquettes">
                  <span className="etiquette etiquette--clair">Gratuit</span>
                  <span className="etiquette etiquette--clair">Exemple · {champs.places || '15'} places</span>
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

        <div className="mes-evenements">
          <ul className="evenements">
            {EVENEMENTS.map((ev) => (
              <li key={ev.id}>
                <LigneEvenement ev={ev} creneau={false} />
              </li>
            ))}
          </ul>

          <section className="inscrits" aria-labelledby="titre-inscrits">
            <h2 id="titre-inscrits" className="inscrits__titre">
              Inscriptions · Exemple · Yoga doux du midi
            </h2>
            <p className="inscrits__note">Pseudos uniquement : aucun nom, âge ou contact.</p>
            <hr className="menu-partenaire__filet" />
            <ul className="inscrits__liste">
              {INSCRITS.map((pseudo) => (
                <li key={pseudo}>
                  <span className="inscrits__avatar" aria-hidden="true">
                    {pseudo.charAt(0)}
                  </span>
                  Exemple · {pseudo}
                </li>
              ))}
            </ul>
            <p className="inscrits__note">Exemple · et 4 autres</p>
          </section>
        </div>
        <Regles />
      </div>
    </div>
  );
}
