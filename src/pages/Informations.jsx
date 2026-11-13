import { Link } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import Vague from '../components/Vague.jsx';
import { useEntete } from '../components/EnteteContext.jsx';
import './informations.css';

// Infos V5 (Figma W07 desktop, M07 mobile) : sources, licences et crédits.
// Quand Figma donne un texte plus court sur mobile, les deux versions existent.

const SOURCES = [
  {
    titre: 'Lieux et équipements',
    desktop: 'Mairie de Toulouse, Toulouse Métropole · Licence Ouverte v2.0 · récupérés le 2026-11-08',
    mobile: 'Mairie de Toulouse, Toulouse Métropole · Licence Ouverte v2.0',
  },
  {
    titre: 'Lieux de soin',
    desktop: 'FINESS, data.gouv.fr · extraction du 04/05/2026',
    mobile: 'FINESS, data.gouv.fr · 04/05/2026',
  },
  { titre: 'Fond de carte', desktop: '© OpenFreeMap © OpenMapTiles © contributeurs OpenStreetMap' },
  {
    titre: 'Photos',
    desktop: 'Pexels · licence Pexels · liste complète des auteurs dans Crédits photos',
    mobile: 'Pexels · licence Pexels',
  },
  { titre: 'Typographie', desktop: 'Nunito · SIL Open Font License' },
];

// Liens en bas de page : boutons sur ordinateur (W07), lignes sur mobile (M07).
const LIENS_DESKTOP = [
  { to: '/confidentialite', icone: 'document', label: 'Politique de confidentialité' },
  { to: '/parametres', icone: 'reglages', label: 'Paramètres et données' },
  { to: '/credits-photos', icone: 'document', label: 'Crédits photos' },
];
const LIENS_MOBILE = [
  { to: '/parametres', icone: 'reglages', titre: 'Paramètres et données', texte: 'Compte, accessibilité, mes données' },
  { to: '/donnees', icone: 'graphique', titre: 'Données de la ville', texte: 'Les chiffres open data de Toulouse' },
  { to: '/confidentialite', icone: 'bouclier', titre: 'Confidentialité', texte: 'Ce qu’on garde, ce qu’on ne garde jamais' },
  { to: '/credits-photos', icone: 'document', titre: 'Crédits photos', texte: 'Auteurs et licences des photos' },
];

export default function Informations() {
  useEntete({ surPhoto: true });
  return (
    <div className="infos">
      <Vague coin="haut-droite" className="infos__vague" />

      <div className="infos__visuel">
        <img src="/assets/v5/photos/infos.jpg" alt="" />
        <span className="infos__voile" aria-hidden="true" />
      </div>

      <div className="infos__contenu">
        <h1 className="infos__titre">Infos</h1>
        <p className="infos__intro seulement-desktop">
          Trouver où bouger, souffler et mieux manger près de chez soi, à partir de données publiques ouvertes.
        </p>

        <ul className="bloc-liste">
          {SOURCES.map((s) => (
            <li key={s.titre} className="ligne">
              <span className="ligne__textes">
                <span className="ligne__titre">{s.titre}</span>
                <span className={`ligne__sous-titre ${s.mobile ? 'seulement-desktop' : ''}`}>{s.desktop}</span>
                {s.mobile ? <span className="ligne__sous-titre seulement-mobile">{s.mobile}</span> : null}
              </span>
            </li>
          ))}
        </ul>

        <div className="infos__boutons seulement-desktop">
          {LIENS_DESKTOP.map((l) => (
            <Link key={l.to} to={l.to} className="bouton bouton--contour">
              <Icone nom={l.icone} />
              {l.label}
            </Link>
          ))}
        </div>

        <ul className="infos__lignes seulement-mobile">
          {LIENS_MOBILE.map((l) => (
            <li key={l.to}>
              <Link to={l.to} className="ligne">
                <span className="ligne__pastille">
                  <Icone nom={l.icone} />
                </span>
                <span className="ligne__textes">
                  <span className="ligne__titre">{l.titre}</span>
                  <span className="ligne__sous-titre">{l.texte}</span>
                </span>
                <Icone nom="chevron" className="ligne__chevron" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
