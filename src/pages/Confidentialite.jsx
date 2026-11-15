import { Link } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import { useEntete } from '../components/EnteteContext.jsx';
import './informations.css';

// Confidentialité V5 (Figma W23 desktop, M20 mobile), textes recopiés de Figma.
export default function Confidentialite() {
  useEntete({ retour: { to: '/infos', label: 'Retour' }, titre: 'Confidentialité' });
  return (
    <div className="page page-texte">
      <Link to="/infos" className="bouton bouton--texte fiche__retour seulement-desktop">
        <Icone nom="retour" />
        Retour
      </Link>
      <h1 className="page-texte__titre">Confidentialité</h1>

      <div className="givree">
        <p className="givree__titre">Ce qu’on garde</p>
        <p className="givree__texte">
          Ton e-mail, ton pseudo, ton mot de passe chiffré, tes préférences, tes inscriptions et tes avis.
        </p>
      </div>
      <div className="givree">
        <p className="givree__titre">Ce qu’on ne garde jamais</p>
        <p className="givree__texte">Ta position, tes recherches dans Se soigner, ton état de santé.</p>
      </div>
      <div className="givree">
        <p className="givree__titre">Tes droits</p>
        <p className="givree__texte">Accès, export, correction et suppression, directement dans Paramètres.</p>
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

      <p className="page-texte__note">Politique de confidentialité · version 1</p>
    </div>
  );
}
