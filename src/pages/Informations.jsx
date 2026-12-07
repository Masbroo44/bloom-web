import { Link } from 'react-router-dom';
import Apparition from '../components/Apparition.jsx';
import Icone from '../components/Icone.jsx';
import { useEntete } from '../components/EnteteContext.jsx';
import { useData } from '../data/DataContext.jsx';
import './informations.css';
import { V5 } from '../lib/fichiers.js';
import BandeauPage from '../components/BandeauPage.jsx';

// Infos V5 (Figma W07 desktop, M07 mobile). Toutes les sources du site sont
// regroupées ici (ancre #sources) : les autres pages n'en affichent plus.
// Les jeux de Toulouse viennent de public/data/sources-meta.json (pipeline).

// Sources qui ne passent pas par le pipeline Toulouse
const AUTRES_SOURCES = [
  { titre: 'Lieux de soin', texte: 'FINESS, data.gouv.fr · Licence Ouverte · extraction du 04/05/2026' },
  { titre: 'Fond de carte', texte: '© OpenFreeMap © OpenMapTiles © contributeurs OpenStreetMap' },
  {
    titre: 'Fiche d’un lieu pour bouger',
    texte:
      'OMS, « Stress », questions-réponses, 30 mars 2026 · Santé.fr, « Activité physique » · OMS, « Pour une meilleure santé, chaque mouvement compte », communiqué du 25 novembre 2020',
  },
  { titre: 'Photos', texte: 'Pexels · licence Pexels · liste complète des auteurs dans Crédits photos' },
  { titre: 'Typographie', texte: 'Nunito · SIL Open Font License' },
];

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
  useEntete({ surPhoto: true, surPhotoDesktop: true });
  const { sources } = useData();

  return (
    <>
      <BandeauPage photo={`${V5}/photos/infos.webp`} largeur="840" hauteur="1260" cadrage="50% 40%" voile="bleu" separateur="bleu" pousse="zen">
        <h1 className="infos__titre">Infos</h1>
        <p className="infos__intro">
          Trouver où bouger, souffler et mieux manger près de chez soi, à partir de données publiques ouvertes.
        </p>
      </BandeauPage>
      <Apparition section className="page infos bande-calme">
        <div className="infos__contenu">
          <h2 id="sources" className="infos__sous-titre">
            Sources
          </h2>
          <ul className="bloc-liste">
            {/* Jeux de données de Toulouse réellement utilisés par le site */}
            {sources.map((s) => (
              <li key={s.key} className="ligne">
                <span className="ligne__textes">
                  <a className="ligne__titre infos__lien" href={s.url} target="_blank" rel="noopener noreferrer">
                    {s.title}
                    <span className="visually-hidden"> (nouvel onglet)</span>
                  </a>
                  <span className="ligne__sous-titre">
                    {s.publisher} · {s.license} · mise à jour {s.modified?.slice(0, 10)} · récupéré le {s.retrieved}
                    {s.doublons_exclus ? ` · ${s.doublons_exclus} doublons retirés (déjà dans les installations sportives)` : ''}
                    {s.non_alimentaires_exclus
                      ? ` · ${s.non_alimentaires_exclus} marchés non alimentaires retirés (livres, brocantes, fleurs…)`
                      : ''}
                  </span>
                </span>
              </li>
            ))}
            {AUTRES_SOURCES.map((s) => (
              <li key={s.titre} className="ligne">
                <span className="ligne__textes">
                  <span className="ligne__titre">{s.titre}</span>
                  <span className="ligne__sous-titre">{s.texte}</span>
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
            {LIENS_MOBILE.map((l, i) => (
              <Apparition key={l.to} as="li" rang={i}>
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
              </Apparition>
            ))}
          </ul>
        </div>
      </Apparition>
    </>
  );
}
