import { Link, useParams } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import { useEntete } from '../components/EnteteContext.jsx';
import { useData } from '../data/DataContext.jsx';
import { categoryOf, illustrationDe } from '../lib/categories.js';
import './fiche.css';
import { photoCarteDe } from '../lib/categories.js';
import Apparition from '../components/Apparition.jsx';
import BandeauPage from '../components/BandeauPage.jsx';

// Fiche lieu V5 (Figma W03/W17 desktop, M03 mobile). Nos lieux n'ont pas de
// photo réelle : on affiche l'illustration générique du type avec la mention
// « Illustration » en coin (W17). Les étiquettes viennent des vraies données ;
// les sources sont regroupées dans la page Infos.

// Étiquettes claires tirées des champs de la source (jamais inventées).
function etiquettesDe(lieu) {
  const liste = [];
  if (lieu.acces_libre === true) liste.push('Accès libre');
  if (lieu.accessible_psh === true) liste.push('Accessible PMR');
  if (lieu.jours_texte) liste.push(lieu.jours_texte.charAt(0).toUpperCase() + lieu.jours_texte.slice(1));
  return liste;
}

export default function FicheLieu() {
  const { id } = useParams();
  const { status, places } = useData();
  const lieu = places.find((p) => p.id === id);
  useEntete({ surPhoto: true, surPhotoDesktop: true, retour: { to: '/explorer', label: 'Retour à la carte' } });

  if (status === 'loading') return <div className="route-loading">Chargement…</div>;
  if (!lieu) return <LieuIntrouvable />;

  const categorie = categoryOf(lieu.cat);
  const sousTitre = [lieu.adresse, lieu.type].filter(Boolean).join(' · ');

  return (
    <>
      <BandeauPage photo={photoCarteDe(lieu)} largeur="480" hauteur="300" voile={lieu.cat === 'souffler' ? 'bleu' : 'vert'} separateur={null} className="bandeau-page--flou bandeau-page--fiche bandeau-page--sans-mobile" />
      <Apparition section className="page fiche fiche--sur-bandeau bande-calme bande-calme--vert">
        <div className="fiche__visuel">
          <img src={illustrationDe(lieu)} alt="" width="1152" height="864" decoding="async" />
          <span className="etiquette etiquette--clair fiche__mention">Illustration</span>
        </div>

        <div className="fiche__feuille">
          <Link to="/explorer" className="bouton bouton--texte fiche__retour">
            <Icone nom="retour" />
            Retour à la carte
          </Link>

          <div className="fiche__titres">
            <h1 className="fiche__titre">{lieu.titre}</h1>
            <p className="fiche__sous-titre">{sousTitre}</p>
          </div>

          <div className="fiche__etiquettes">
            <span className={`etiquette ${lieu.cat === 'souffler' ? 'etiquette--calme' : 'etiquette--vert'}`}>{categorie?.label}</span>
            {etiquettesDe(lieu).map((e) => (
              <span key={e} className="etiquette etiquette--clair">
                {e}
              </span>
            ))}
          </div>

          {/* Seule la catégorie Bouger a un texte (OMS, « Stress », 30 mars 2026 ;
              Santé.fr ; OMS, 25 novembre 2020). Même phrase que l'app. Les sources sont
              dans Infos > Sources, pas ici. */}
          {lieu.cat === 'bouger' ? (
            <div className="givree">
              <p className="givree__titre">Pourquoi c’est bon pour toi</p>
              <p className="givree__texte">Chaque mouvement compte : bouger régulièrement, même en marchant, peut aider à réduire le stress.</p>
            </div>
          ) : null}

          <div className="fiche__actions">
            <Link to={`/lieu/${lieu.id}/itineraire`} className="bouton bouton--primaire fiche__y-aller">
              <Icone nom="itineraire" />
              Y aller
            </Link>
            <Link to={`/explorer?lieu=${lieu.id}`} className="bouton bouton--contour seulement-desktop">
              Voir sur la carte
            </Link>
          </div>
        </div>
      </Apparition>
    </>
  );
}

// Lien cassé ou lieu retiré de la source : on propose de revenir à la carte.
export function LieuIntrouvable() {
  return (
    <div className="page fiche--introuvable">
      <div className="givree">
        <p className="givree__titre">Lieu introuvable</p>
        <p className="givree__texte">Ce lieu n’existe plus dans les données publiques.</p>
      </div>
      <Link to="/explorer" className="bouton bouton--contour">
        Retour à la carte
      </Link>
    </div>
  );
}
