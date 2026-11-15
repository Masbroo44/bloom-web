import { Link } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import { useEntete } from '../components/EnteteContext.jsx';
import { AUTRES_CREDITS, CREDITS_PHOTOS, INTRO_CREDITS } from '../lib/creditsPhotos.js';
import './informations.css';

// Crédits photos V5 (Figma W24 desktop, M21 mobile) : 50 photos Pexels en deux
// colonnes sur ordinateur, une seule sur mobile.
export default function CreditsPhotos() {
  useEntete({ retour: { to: '/infos', label: 'Retour' }, titre: 'Crédits photos' });
  const moitie = Math.ceil(CREDITS_PHOTOS.length / 2);
  const colonnes = [CREDITS_PHOTOS.slice(0, moitie), CREDITS_PHOTOS.slice(moitie)];

  return (
    <div className="page page-texte page-texte--large">
      <Link to="/infos" className="bouton bouton--texte fiche__retour seulement-desktop">
        <Icone nom="retour" />
        Retour
      </Link>
      <h1 className="page-texte__titre seulement-desktop">Crédits photos</h1>
      <p className="page-texte__intro">{INTRO_CREDITS}</p>

      <div className="credits">
        {colonnes.map((col, i) => (
          <ul key={i} className="credits__colonne">
            {col.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        ))}
      </div>

      <p className="page-texte__note">{AUTRES_CREDITS}</p>
    </div>
  );
}
