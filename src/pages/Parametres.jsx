import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import Reglage from '../components/Reglage.jsx';
import { useEntete } from '../components/EnteteContext.jsx';
import { useAuth } from '../auth/useAuth.js';
import {
  effacerDonneesLocales,
  ecrirePreferences,
  exporterDonnees,
  lirePreferences,
} from '../lib/preferences.js';
import './parametres.css';
import Apparition from '../components/Apparition.jsx';
import BandeauPage from '../components/BandeauPage.jsx';
import { V5 } from '../lib/fichiers.js';

// Paramètres et données V5 : W08/M08 (accueil), W14/M14 (compte et
// notifications), W15/M15 (mes données), W16/M16 (effacer mes données).
// Rien n'est envoyé. Tout ce que le site garde reste dans ce navigateur :
// réglages, session, comptes créés, inscriptions, événements, messages et
// signalements (voir auth/comptesDemo.js et demo/serveur.js).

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

// Ligne de liste avec pastille d'icône (lien, bouton, ou simple information).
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
  if (!to && !onClick) return <div className="ligne">{contenu}</div>;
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

// Ce que le site garde vraiment, dans ce navigateur. Pas de mesure d'audience
// (voir lib/preferences.js).
const GARDE =
  'Tes réglages, ta session, les comptes créés ici, tes inscriptions, les événements publiés, les messages des groupes et les signalements restent dans ce navigateur jusqu’à ce que tu les effaces.';
const CONSERVATION_DESKTOP = `${GARDE} Aucune mesure d’audience. Se soigner : rien n’est enregistré. Position : jamais envoyée.`;
const CONSERVATION_MOBILE = `${GARDE} Aucune mesure d’audience. Se soigner : rien n’est enregistré.`;
const PAS_DE_COMPTE = 'Aucun compte connecté sur cet appareil';
// « Compte de démonstration · Exemple · Camille » ou « Compte créé dans ce navigateur · Léa »
function texteCompte(compte) {
  if (!compte) return PAS_DE_COMPTE;
  if (!compte.demo) return `Compte créé dans ce navigateur · ${compte.nom}`;
  return `Compte de démonstration · ${compte.exemple ? 'Exemple · ' : ''}${compte.nom}`;
}

// L'espace d'un compte coach ou admin, s'il en a un
const ESPACES = {
  partenaire: { to: '/partenaire', icone: 'calendrier', titre: 'Espace partenaire', texte: 'Publier et gérer tes événements' },
  admin: { to: '/admin', icone: 'bouclier', titre: 'Espace admin', texte: 'Événements, comptes et signalements' },
};

// ---------- W08 / M08 ----------
// Retirés de la maquette, car faux pour le site : les statistiques Matomo et la
// ligne « Mes avis » (on ne peut laisser aucun avis). « Supprimer mon compte »
// devient « Effacer mes données de cet appareil ». « Se déconnecter » n'apparaît
// qu'avec un compte de démonstration connecté.
export default function Parametres() {
  useEntete({ surPhoto: true, surPhotoDesktop: true });
  const [prefs, changer] = usePreferences();
  const { compte, seDeconnecter } = useAuth();

  return (
    <>
      <BandeauPage photo={`${V5}/photos/moi.webp`} largeur="1200" hauteur="675" cadrage="50% 50%" voile="bleu" separateur="bleu" pousse="coucou">
        <h1 className="parametres__titre">Paramètres et données</h1>
      </BandeauPage>
      <Apparition section className="page parametres bande-calme">
        <div className="parametres__colonne">
          <ul className="bloc-liste">
            {compte ? null : (
              <li>
                <LigneIcone
                  to="/connexion"
                  icone="utilisateur"
                  titre={<><span className="seulement-desktop">Se connecter ou créer un compte</span><span className="seulement-mobile">Se connecter</span></>}
                  texte="Ton compte reste dans ce navigateur"
                />
              </li>
            )}
            {ESPACES[compte?.role] ? (
              <li>
                <LigneIcone {...ESPACES[compte.role]} />
              </li>
            ) : null}
            <li>
              <LigneIcone to="/parametres/compte" icone="enveloppe" titre="Compte" texte={texteCompte(compte)} />
            </li>
            <li className="seulement-desktop">
              <LigneIcone to="/parametres/compte" icone="cloche" titre="Notifications" texte="Pas de notification dans cette version" />
            </li>
            {/* Sur mobile (M08), « Exporter mes données » rejoint ce bloc */}
            <li className="seulement-mobile">
              <LigneIcone to="/parametres/donnees" icone="telecharger" titre="Exporter mes données" texte="Fichier JSON" />
            </li>
          </ul>

          <p className="parametres__intertitre seulement-desktop">Accessibilité · enregistrée sur cet appareil uniquement</p>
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
          <div className="givree">
            <p className="givree__titre">Conservation</p>
            <p className="givree__texte">{CONSERVATION_DESKTOP}</p>
          </div>
          <div className="parametres__actions">
            {compte ? (
              <button type="button" className="bouton bouton--contour" onClick={seDeconnecter}>
                <Icone nom="deconnexion" />
                Se déconnecter
              </button>
            ) : null}
            <Link to="/parametres/supprimer" className="bouton bouton--texte">
              <Icone nom="poubelle" />
              Effacer mes données de cet appareil
            </Link>
          </div>
        </div>

        <Link to="/parametres/supprimer" className="bouton bouton--texte parametres__supprimer-mobile">
          <Icone nom="poubelle" />
          Effacer mes données de cet appareil
        </Link>
      </Apparition>
    </>
  );
}

// En-tête commun des sous-pages : ← sur mobile, « Retour aux paramètres » sur ordinateur.
function SousPage({ titre, titreDesktop = titre, children }) {
  useEntete({ surPhoto: true, surPhotoDesktop: true, retour: { to: '/parametres', label: 'Retour aux paramètres' }, titre });
  return (
    <>
      <BandeauPage photo={`${V5}/photos/moi.webp`} largeur="1200" hauteur="675" cadrage="50% 50%" voile="bleu" separateur="bleu">
        <h1 className="page-reglages__titre seulement-desktop">{titreDesktop}</h1>
      </BandeauPage>
      <Apparition section className="page page-reglages bande-calme">
        <Link to="/parametres" className="bouton bouton--texte fiche__retour seulement-desktop">
          <Icone nom="retour" />
          Retour aux paramètres
        </Link>
        {children}
      </Apparition>
    </>
  );
}

// ---------- W14 / M14 : compte et notifications ----------
// Compte de démonstration ou compte créé dans ce navigateur (voir
// auth/comptesDemo.js), pas de notification.
export function ParametresCompte() {
  const { compte, seDeconnecter } = useAuth();
  return (
    <SousPage titre="Compte">
      {compte ? (
        <>
          <LigneIcone icone="utilisateur" titre={texteCompte(compte)} texte={compte.email} chevron={false} />
          <div className="page-reglages__actions">
            <button type="button" className="bouton bouton--contour" onClick={seDeconnecter}>
              <Icone nom="deconnexion" />
              Se déconnecter
            </button>
          </div>
        </>
      ) : (
        <LigneIcone to="/connexion" icone="utilisateur" titre={PAS_DE_COMPTE} texte="Se connecter ou créer un compte" />
      )}
      <h2 className="parametres__sous-titre">Notifications</h2>
      <p className="page-reglages__texte">Pas de notification dans cette version.</p>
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
      <div className="givree">
        <p className="givree__titre">Combien de temps on garde</p>
        <p className="givree__texte">
          {GARDE} Se soigner : rien n’est enregistré.
        </p>
      </div>
    </SousPage>
  );
}

// ---------- W16 / M16 : effacer mes données (« Supprimer mon compte » dans la maquette) ----------
export function ParametresSupprimer() {
  const navigate = useNavigate();

  async function effacer() {
    await effacerDonneesLocales(); // attend aussi la clé de signature (IndexedDB)
    navigate('/');
    window.location.reload(); // le site repart avec ses réglages par défaut
  }

  return (
    <SousPage titre="Effacer mes données" titreDesktop="Tout effacer sur cet appareil ?">
      <p className="page-reglages__question seulement-mobile">Tout effacer sur cet appareil ?</p>
      <p className="page-reglages__texte">
        Tes réglages, ta session, les comptes créés ici, tes inscriptions, les événements publiés, les messages des
        groupes et les signalements, gardés dans ce navigateur, seront effacés. C’est définitif.
      </p>
      <LigneIcone onClick={exporterDonnees} icone="document" titre="Exporter mes données d’abord" texte="Fichier JSON" />
      <div className="page-reglages__actions">
        <Link to="/parametres" className="bouton bouton--contour">
          Annuler
        </Link>
        <button type="button" className="bouton bouton--primaire" onClick={effacer}>
          Effacer définitivement
        </button>
      </div>
    </SousPage>
  );
}
