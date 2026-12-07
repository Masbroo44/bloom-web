import { V5 } from '../lib/fichiers.js';
import PhotoParallaxe from './PhotoParallaxe.jsx';
import SeparateurVague from './SeparateurVague.jsx';
import Vague from './Vague.jsx';

// En-tête d'une page (Explorer, Se soigner…), dans le langage de l'accueil :
// une vraie photo en parallaxe, un voile vert (nature, action) ou bleu
// (souffle, eau, calme), une vague de la charte en coin, le contenu de la page
// par-dessus, puis la vague à l'horizontale en dessous.
// L'en-tête du site passe sur la photo : la page appelle useEntete({ surPhoto:
// true, surPhotoDesktop: true }).
// - photo, largeur, hauteur, miroir, cadrage : voir PhotoParallaxe
// - voile : « vert » ou « bleu » ; separateur : « vert », « bleu » ou null
// - pousse : « zen », « coucou »… : la mascotte Pousse V2 (celle de l'app) posée
//   en bas à droite, en contrepoint dessiné de la photo ; décorative
export default function BandeauPage({
  photo,
  largeur,
  hauteur,
  miroir = false,
  cadrage,
  voile = 'vert',
  separateur = 'vert',
  pousse = null,
  className = '',
  children,
}) {
  return (
    <>
      <div className={`bandeau-page bandeau-page--${voile} ${className}`}>
        <PhotoParallaxe src={photo} largeur={largeur} hauteur={hauteur} miroir={miroir} cadrage={cadrage} prioritaire />
        <div className="bandeau-page__voile" aria-hidden="true" />
        <Vague coin="haut-droite" className="bandeau-page__vague" />
        <div className="bandeau-page__contenu">
          {children}
          {pousse ? (
            <img className="bandeau-page__pousse" src={`${V5}/mascotte/pousse-${pousse}.webp`} alt="" width="228" height="263" decoding="async" />
          ) : null}
        </div>
      </div>
      {separateur ? <SeparateurVague couleur={separateur} className="bandeau-page__separateur" /> : null}
    </>
  );
}
