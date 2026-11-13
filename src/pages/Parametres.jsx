import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import Reglage from '../components/Reglage.jsx';
import Vague from '../components/Vague.jsx';
import { useEntete } from '../components/EnteteContext.jsx';
import { useAuth } from '../auth/AuthContext.jsx';
import {
  effacerDonneesLocales,
  ecrirePreferences,
  exporterDonnees,
  lirePreferences,
} from '../lib/preferences.js';
import './parametres.css';

// Paramètres et données V5 : W08/M08 (accueil), W14/M14 (compte et
// notifications), W15/M15 (mes données), W16/M16 (supprimer mon compte).
// Interface seule : aucun compte réel, rien n'est envoyé. Les réglages sont
// mémorisés sur cet appareil.

// Réglages partagés par les pages : lus une fois, enregistrés à chaque bascule.
function usePreferences() {
  const [prefs, setPrefs] = useState(lirePreferences);
  const changer = (cle) => (valeur) => {
    const suivantes = { ...prefs, [cle]: valeur };
    setPrefs(suivantes);
    ecrirePreferences(suivantes);
  };
  return [prefs, changer];
}

// Ligne de liste avec pastille d'icône (lien ou bouton).
function LigneIcone({ to, onClick, icone, titre, texte, chevron = true }) {
  const contenu = (
    <>
      <span className="ligne__pastille">
        <Icone nom={icone} />
      </span>
      <span className="ligne__textes">
        <span className="ligne__titre">{titre}</span>
        <span className="ligne__sous-titre">{texte}</span>
      </span>
      {chevron ? <Icone nom="chevron" className="ligne__chevron" /> : null}
    </>
  );
  return to ? (
    <Link to={to} className="ligne">
      {contenu}
    </Link>
  ) : (
    <button type="button" className="ligne ligne--bouton" onClick={onClick}>
      {contenu}
    </button>
  );
}

const CONSERVATION_DESKTOP =
  'Compte inactif supprimé après 2 ans (e-mail 30 jours avant). Inscriptions effacées 3 mois après l’activité. Se soigner : rien n’est enregistré. Position : jamais envoyée.';
const CONSERVATION_MOBILE =
  'Compte inactif supprimé après 2 ans (e-mail 30 jours avant). Inscriptions effacées 3 mois après. Se soigner : rien n’est enregistré.';

// ---------- W08 / M08 ----------
export default function Parametres() {
  useEntete();
  const [prefs, changer] = usePreferences();
  const { signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="parametres">
      <Vague coin="bas-droite" className="parametres__vague" />

      <div className="parametres__colonne">
        <h1 className="parametres__titre">Paramètres et données</h1>
        <ul className="bloc-liste">
          <li>
            <LigneIcone
              to="/connexion"
              icone="utilisateur"
              titre={<><span className="seulement-desktop">Se connecter ou créer un compte</span><span className="seulement-mobile">Se connecter</span></>}
              texte={<><span className="seulement-desktop">Pour garder tes favoris et tes préférences</span><span className="seulement-mobile">Pour garder tes favoris</span></>}
            />
          </li>
          <li>
            <LigneIcone
              to="/parametres/compte"
              icone="enveloppe"
              titre="Compte"
              texte={<><span className="seulement-desktop">E-mail, pseudo, mot de passe (chiffré Argon2id)</span><span className="seulement-mobile">E-mail, pseudo, mot de passe</span></>}
            />
          </li>
          <li className="seulement-desktop">
            <LigneIcone to="/parametres/compte" icone="cloche" titre="Notifications" texte="Désactivées par défaut" />
          </li>
          {/* Sur mobile (M08), les deux lignes « Mes données » rejoignent ce bloc */}
          <li className="seulement-mobile">
            <LigneIcone to="/parametres/donnees" icone="telecharger" titre="Exporter mes données" texte="Fichier JSON" />
          </li>
          <li className="seulement-mobile">
            <LigneIcone to="/parametres/donnees" icone="avis" titre="Mes avis" texte="Signés « Un utilisateur BLOOM »" />
          </li>
        </ul>

        <p className="parametres__intertitre seulement-desktop">Accessibilité · enregistrée sur cet appareil uniquement</p>
        <div className="seulement-mobile">
          <Reglage
            titre="Statistiques anonymes"
            texte="Matomo. Tu peux refuser."
            actif={prefs.statistiques}
            onChange={changer('statistiques')}
          />
        </div>
        <div className="seulement-desktop">
          <Reglage titre="Réduire les animations" actif={prefs.reduireAnimations} onChange={changer('reduireAnimations')} />
        </div>
        <div className="seulement-mobile">
          <Reglage
            titre="Réduire les animations"
            texte="Sur cet appareil uniquement"
            actif={prefs.reduireAnimations}
            onChange={changer('reduireAnimations')}
          />
        </div>
        <div className="seulement-desktop">
          <Reglage titre="Contraste renforcé" actif={prefs.contrasteRenforce} onChange={changer('contrasteRenforce')} />
        </div>
        <div className="givree seulement-mobile">
          <p className="givree__titre">Conservation</p>
          <p className="givree__texte">{CONSERVATION_MOBILE}</p>
        </div>
      </div>

      <div className="parametres__colonne seulement-desktop">
        <h2 className="parametres__sous-titre">Mes données</h2>
        <LigneIcone to="/parametres/donnees" icone="telecharger" titre="Exporter mes données" texte="Fichier JSON" />
        <Reglage
          titre="Statistiques anonymes"
          texte="Mesure d’audience Matomo. Tu peux refuser."
          actif={prefs.statistiques}
          onChange={changer('statistiques')}
        />
        <LigneIcone to="/parametres/donnees" icone="avis" titre="Mes avis" texte="Signés « Un utilisateur BLOOM »" />
        <div className="givree">
          <p className="givree__titre">Conservation</p>
          <p className="givree__texte">{CONSERVATION_DESKTOP}</p>
        </div>
        <div className="parametres__actions">
          <button
            type="button"
            className="bouton bouton--contour"
            onClick={() => {
              signOut();
              navigate('/');
            }}
          >
            <Icone nom="deconnexion" />
            Se déconnecter
          </button>
          <Link to="/parametres/supprimer" className="bouton bouton--texte">
            <Icone nom="poubelle" />
            Supprimer mon compte
          </Link>
        </div>
      </div>

      <Link to="/parametres/supprimer" className="bouton bouton--texte parametres__supprimer-mobile">
        <Icone nom="poubelle" />
        Supprimer mon compte
      </Link>
    </div>
  );
}

// En-tête commun des sous-pages : ← sur mobile, « Retour aux paramètres » sur ordinateur.
function SousPage({ titre, titreDesktop = titre, children }) {
  useEntete({ retour: { to: '/parametres', label: 'Retour aux paramètres' }, titre });
  return (
    <div className="page-reglages">
      <Link to="/parametres" className="bouton bouton--texte fiche__retour seulement-desktop">
        <Icone nom="retour" />
        Retour aux paramètres
      </Link>
      <h1 className="page-reglages__titre seulement-desktop">{titreDesktop}</h1>
      {children}
    </div>
  );
}

// ---------- W14 / M14 : compte et notifications ----------
export function ParametresCompte() {
  const [prefs, changer] = usePreferences();
  const { user } = useAuth();
  // Sans compte réel, on montre le compte d'exemple de la maquette.
  const email = user?.email || 'lea@exemple.fr';
  const pseudo = user?.name || 'Léa';

  return (
    <SousPage titre="Compte">
      <ul className="bloc-liste">
        <li className="ligne">
          <span className="ligne__textes">
            <span className="ligne__titre">E-mail</span>
            <span className="ligne__sous-titre">{email}</span>
          </span>
        </li>
        <li className="ligne">
          <span className="ligne__textes">
            <span className="ligne__titre">Pseudo</span>
            <span className="ligne__sous-titre">{pseudo}</span>
          </span>
        </li>
        <li className="ligne">
          <span className="ligne__textes">
            <span className="ligne__titre">Mot de passe</span>
            <span className="ligne__sous-titre">Modifier</span>
          </span>
        </li>
      </ul>
      <p className="page-reglages__note seulement-desktop">
        Ton mot de passe est chiffré (Argon2id) : personne ne peut le lire, même pas l’équipe BLOOM.
      </p>
      <p className="page-reglages__note seulement-mobile">Ton mot de passe est chiffré (Argon2id).</p>
      <h2 className="parametres__sous-titre">Notifications</h2>
      <Reglage
        titre="Places libérées"
        texte="E-mail quand une place se libère"
        actif={prefs.placesLiberees}
        onChange={changer('placesLiberees')}
      />
      <Reglage
        titre="Rappel de pause"
        texte="Désactivé par défaut"
        actif={prefs.rappelPause}
        onChange={changer('rappelPause')}
      />
    </SousPage>
  );
}

// ---------- W15 / M15 : mes données ----------
export function ParametresDonnees() {
  return (
    <SousPage titre="Mes données">
      <LigneIcone
        onClick={exporterDonnees}
        icone="document"
        titre="Exporter mes données"
        texte={<><span className="seulement-desktop">Un fichier JSON avec tout ce qu’on garde</span><span className="seulement-mobile">Fichier JSON</span></>}
        chevron={false}
      />
      <h2 className="parametres__sous-titre">Mes avis</h2>
      <div className="givree">
        <p className="givree__titre">Exemple · « Des chiens le midi, mais de la place sur les bancs. »</p>
        <p className="givree__texte seulement-desktop">
          Jardin des Plantes · signé « Un utilisateur BLOOM » · le 3 novembre 2026
        </p>
        <p className="givree__texte seulement-mobile">Jardin des Plantes · le 3 novembre 2026</p>
      </div>
      <div className="givree">
        <p className="givree__titre">Combien de temps on garde</p>
        <p className="givree__texte seulement-desktop">
          Compte inactif : supprimé après 2 ans, avec un e-mail 30 jours avant. Inscriptions : effacées 3 mois après
          l’activité. Se soigner : rien n’est enregistré.
        </p>
        <p className="givree__texte seulement-mobile">
          Compte inactif : supprimé après 2 ans (e-mail 30 jours avant). Inscriptions : effacées 3 mois après. Se
          soigner : rien n’est enregistré.
        </p>
      </div>
    </SousPage>
  );
}

// ---------- W16 / M16 : supprimer mon compte ----------
export function ParametresSupprimer() {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  function supprimer() {
    effacerDonneesLocales();
    signOut();
    // Les inscriptions et alertes en mémoire repartent de zéro : rechargement.
    navigate('/');
    window.location.reload();
  }

  return (
    <SousPage titre="Supprimer mon compte" titreDesktop="Tu veux vraiment partir ?">
      <p className="page-reglages__question seulement-mobile">Tu veux vraiment partir ?</p>
      <p className="page-reglages__texte">
        Ton compte, tes préférences, tes inscriptions et tes avis seront effacés. C’est définitif.
      </p>
      <LigneIcone onClick={exporterDonnees} icone="document" titre="Exporter mes données d’abord" texte="Fichier JSON" />
      <div className="page-reglages__actions">
        <Link to="/parametres" className="bouton bouton--contour">
          Annuler
        </Link>
        <button type="button" className="bouton bouton--primaire" onClick={supprimer}>
          Supprimer définitivement
        </button>
      </div>
    </SousPage>
  );
}
