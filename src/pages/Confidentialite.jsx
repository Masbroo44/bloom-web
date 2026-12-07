import { Link } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import { useEntete } from '../components/EnteteContext.jsx';
import './informations.css';
import Apparition from '../components/Apparition.jsx';
import BandeauPage from '../components/BandeauPage.jsx';
import { V5 } from '../lib/fichiers.js';

// Confidentialité V5 (Figma W23 desktop, M20 mobile). « Ce qu'on garde » dit
// ce que le site garde vraiment, dans ce navigateur seulement : réglages,
// session, comptes créés (empreinte du mot de passe), inscriptions, événements,
// messages des groupes et signalements (voir lib/preferences.js).
// La mention « Politique de confidentialité · version 1 » est retirée : cette
// politique décrit des comptes et Matomo, elle est à réécrire avec la cybersécurité.
export default function Confidentialite() {
  useEntete({ surPhoto: true, surPhotoDesktop: true, retour: { to: '/infos', label: 'Retour' }, titre: 'Confidentialité' });
  return (
    <>
      <BandeauPage photo={`${V5}/photos/question-duree.webp`} largeur="900" hauteur="600" cadrage="50% 50%" voile="bleu" separateur="bleu">
        <h1 className="page-texte__titre">Confidentialité</h1>
      </BandeauPage>
      <Apparition section className="page page-texte bande-calme">
        <Link to="/infos" className="bouton bouton--texte fiche__retour seulement-desktop">
          <Icone nom="retour" />
          Retour
        </Link>

        <div className="givree">
          <p className="givree__titre">Ce qu’on garde</p>
          <p className="givree__texte">
            Dans ce navigateur seulement : tes réglages d’accessibilité, ta session (le compte connecté), les comptes
            créés ici (e-mail, pseudo et une empreinte du mot de passe), tes inscriptions aux activités, les événements
            publiés par un coach, les messages des groupes et les signalements. Rien n’est envoyé à BLOOM.
          </p>
        </div>
        <div className="givree">
          <p className="givree__titre">Ce qu’on ne garde jamais</p>
          <p className="givree__texte">
            Ta position, ton mot de passe, tes recherches dans Se soigner. Quand tu ouvres un itinéraire sur OpenStreetMap,
            ton point de départ lui est transmis, et son service d’itinéraire (FOSSGIS) peut garder cette demande dans ses
            journaux.
          </p>
        </div>
        <div className="givree">
          <p className="givree__titre">Tes droits</p>
          <p className="givree__texte">Accès, export et suppression, directement dans Paramètres.</p>
        </div>

        <Link to="/parametres" className="ligne">
          <span className="ligne__pastille">
            <Icone nom="reglages" />
          </span>
          <span className="ligne__textes">
            <span className="ligne__titre">Gérer mes données</span>
            <span className="ligne__sous-titre">Paramètres et données</span>
          </span>
          <Icone nom="chevron" className="ligne__chevron" />
        </Link>

      </Apparition>
    </>
  );
}
