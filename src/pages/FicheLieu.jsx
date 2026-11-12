import { Link, useParams } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import Vague from '../components/Vague.jsx';
import { useEntete } from '../components/EnteteContext.jsx';
import { useData } from '../data/DataContext.jsx';
import { categoryOf, illustrationDe } from '../lib/categories.js';
import './fiche.css';

// Fiche lieu V5 (Figma W03/W17 desktop, M03 mobile). Nos lieux n'ont pas de
// photo réelle : on affiche l'illustration générique du type avec la mention
// « Illustration » en coin (W17). Les étiquettes viennent des vraies données.

// Ligne « Source » au format Figma, une par jeu de données.
const SOURCES = {
  fitness: 'Source : Toulouse Métropole, modules communaux de fitness · Licence Ouverte (Etalab).',
  'installations-sportives': 'Source : Mairie de Toulouse, installations sportives · Licence Ouverte (Etalab).',
  'espaces-verts': 'Source : Mairie de Toulouse, espaces verts · Licence Ouverte (Etalab).',
  marches: 'Source : Mairie de Toulouse, marchés couverts et de plein-vent · Licence Ouverte (Etalab).',
};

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
  useEntete({ surPhoto: true, retour: { to: '/explorer', label: 'Retour à la carte' } });

  if (status === 'loading') return <div className="route-loading">Chargement…</div>;
  if (!lieu) return <LieuIntrouvable />;

  const categorie = categoryOf(lieu.cat);
  const sousTitre = [lieu.address, lieu.type].filter(Boolean).join(' · ');

  return (
    <div className="fiche">
      <Vague coin="bas-gauche" className="fiche__vague" />

      <div className="fiche__visuel">
        <img src={illustrationDe(lieu)} alt="" />
        <span className="etiquette etiquette--clair fiche__mention">Illustration</span>
      </div>

      <div className="fiche__feuille">
        <Link to="/explorer" className="bouton bouton--texte fiche__retour">
          <Icone nom="retour" />
          Retour à la carte
        </Link>

        <div className="fiche__titres">
          <h1 className="fiche__titre">{lieu.name}</h1>
          <p className="fiche__sous-titre">{sousTitre}</p>
        </div>

        <div className="fiche__etiquettes">
          <span className="etiquette etiquette--vert">{categorie?.label}</span>
          {etiquettesDe(lieu).map((e) => (
            <span key={e} className="etiquette etiquette--clair">
              {e}
            </span>
          ))}
        </div>

        {/* Texte et source recopiés de Figma (seule catégorie renseignée : Bouger) */}
        {lieu.cat === 'bouger' ? (
          <div className="givree">
            <p className="givree__titre">Pourquoi c’est bon pour toi</p>
            <p className="givree__texte seulement-desktop">
              Chaque mouvement compte : bouger un peu aide à réduire le stress. Source : OMS, lignes
              directrices 2020.
            </p>
            <p className="givree__texte seulement-mobile">
              Chaque mouvement compte : bouger un peu aide à réduire le stress. Source : OMS, 2020.
            </p>
          </div>
        ) : null}

        {/* Avis d'exemple : aucun avis réel n'existe, il reste marqué « Exemple ». */}
        <div className="givree">
          <p className="givree__titre">Exemple · « Des chiens le midi, mais de la place sur les bancs. »</p>
          <p className="givree__texte">Un utilisateur BLOOM · le 3 novembre 2026</p>
        </div>

        <p className="fiche__source">{SOURCES[lieu.source] ?? SOURCES['espaces-verts']}</p>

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
    </div>
  );
}

// Lien cassé ou lieu retiré de la source : on propose de revenir à la carte.
export function LieuIntrouvable() {
  return (
    <div className="fiche fiche--introuvable">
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
