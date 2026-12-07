import { Link } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import { useEntete } from '../components/EnteteContext.jsx';
import { AUTRES_CREDITS, CREDITS_PHOTOS, INTRO_CREDITS } from '../lib/creditsPhotos.js';
import './informations.css';
import Apparition from '../components/Apparition.jsx';
import BandeauPage from '../components/BandeauPage.jsx';
import { V5 } from '../lib/fichiers.js';

// Crédits photos V5 (Figma W24 desktop, M21 mobile) : les 50 photos Pexels de la
// maquette, puis celles reprises de l'app (Pexels et Unsplash), en deux colonnes
// sur ordinateur, une seule sur mobile.
export default function CreditsPhotos() {
  useEntete({ surPhoto: true, surPhotoDesktop: true, retour: { to: '/infos', label: 'Retour' }, titre: 'Crédits photos' });
  const moitie = Math.ceil(CREDITS_PHOTOS.length / 2);
  const colonnes = [CREDITS_PHOTOS.slice(0, moitie), CREDITS_PHOTOS.slice(moitie)];

  return (
    <>
      <BandeauPage photo={`${V5}/photos/contexte.webp`} largeur="780" hauteur="1688" cadrage="50% 55%" voile="bleu" separateur="bleu">
        <h1 className="page-texte__titre seulement-desktop">Crédits photos</h1>
        <p className="page-texte__intro">{INTRO_CREDITS}</p>
      </BandeauPage>
      <Apparition section className="page page-texte page-texte--large bande-calme">
        <Link to="/infos" className="bouton bouton--texte fiche__retour seulement-desktop">
          <Icone nom="retour" />
          Retour
        </Link>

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
      </Apparition>
    </>
  );
}
