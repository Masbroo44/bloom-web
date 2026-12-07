import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotionConfig, useScroll, useTransform } from 'framer-motion';
import Apparition from '../components/Apparition.jsx';
import BarreRecherche from '../components/BarreRecherche.jsx';
import BadgesStores from '../components/BadgesStores.jsx';
import Icone from '../components/Icone.jsx';
import SeparateurVague from '../components/SeparateurVague.jsx';
import Vague from '../components/Vague.jsx';
import { useEntete } from '../components/EnteteContext.jsx';
import './home.css';
import { V5 } from '../lib/fichiers.js';
import { DISTANCES, DUREES } from '../motion.js';

// Accueil V5 (Figma W01 desktop, M01 mobile) : grande photo, recherche,
// les quatre usages, la carte « Activités de la semaine » et le bloc app.
// Depuis le 7 décembre 2026 : la photo du haut en miroir, recadrée sur les
// mains et la salade, avec une légère parallaxe ; des sections plus aérées,
// séparées par la vague de la charte ; le bloc app sur une bande « calme »
// bleue ; chaque section apparaît en douceur au défilement, une seule fois.
// Animations réduites : ni parallaxe ni montée, un simple fondu.

// `nom` : l'icône de la bulle, la même que sur la carte (lib/categories.js).
const USAGES = [
  { nom: 'bouger', label: 'Bouger', to: '/explorer?cat=bouger' },
  { nom: 'arbre', label: 'Souffler', to: '/explorer?cat=souffler', calme: true }, // le souffle : en bleu
  { nom: 'manger', label: 'Manger', to: '/explorer?cat=manger' },
  { nom: 'soin', label: 'Soin', to: '/se-soigner' },
];

const ATOUTS = [
  'Un démarrage guidé pour choisir vos envies et votre temps disponible.',
  'Des pauses actives à suivre sur place, quelques minutes entre deux rendez-vous.',
  'Des rappels de pause, vos lieux favoris et la carte autour de vous, partout.',
];

export default function Home() {
  // L'en-tête passe sur la photo, sur ordinateur comme sur mobile.
  useEntete({ surPhoto: true, surPhotoDesktop: true });
  const navigate = useNavigate();
  const [recherche, setRecherche] = useState('');

  // Parallaxe : la photo du haut descend un peu moins vite que la page.
  const reduit = useReducedMotionConfig();
  const { scrollY } = useScroll();
  const decalage = useTransform(scrollY, [0, 800], [0, DISTANCES.parallaxe]);
  // Chaque section : fondu et légère montée, une seule fois
  const section = { distance: DISTANCES.section, duree: DUREES.section };

  function rechercher(texte) {
    navigate(texte ? `/explorer?q=${encodeURIComponent(texte)}` : '/explorer');
  }

  return (
    <div className="accueil">
      <Vague coin="haut-droite" className="accueil__vague-haut" />
      <Vague coin="haut-droite-mobile" className="accueil__vague-haut-mobile" />
      <Vague coin="bas-gauche" className="accueil__vague-bas" />

      <section className="accueil-hero">
        <motion.div className="accueil-hero__fond" style={reduit ? undefined : { y: decalage }}>
          <img
            className="accueil-hero__photo"
            src={`${V5}/photos/accueil-hero.webp`}
            alt=""
            width="1600"
            height="1067"
            fetchPriority="high"
            decoding="async"
          />
        </motion.div>
        <div className="accueil-hero__voile" aria-hidden="true" />
        <div className="accueil-hero__contenu">
          <h1 className="accueil-hero__titre">Fais une vraie pause, près de toi.</h1>
          <p className="accueil-hero__texte accueil-hero__texte--desktop">
            Bouger, souffler, mieux manger, se soigner : les bons lieux de Toulouse, à partir de
            données publiques ouvertes.
          </p>
          <p className="accueil-hero__texte accueil-hero__texte--mobile">
            Les bons lieux de Toulouse, à partir de données publiques.
          </p>
          <div className="accueil-hero__actions">
            <BarreRecherche valeur={recherche} onChange={setRecherche} onRechercher={rechercher} />
            <Link to="/explorer" className="bouton bouton--clair accueil-hero__explorer">
              <Icone nom="carte" />
              Explorer la carte
            </Link>
          </div>
        </div>
      </section>

      <SeparateurVague couleur="vert" className="accueil__separateur" />

      <div className="accueil-envies">
        <Apparition as="section" rang={0} {...section} className="accueil-usages" aria-labelledby="titre-usages">
          <h2 id="titre-usages" className="accueil-usages__titre">
            Que cherches-tu ?
          </h2>
          <div className="accueil-usages__bulles">
            {USAGES.map((u) => (
              <Link key={u.nom} to={u.to} className={`bulle ${u.calme ? 'bulle--calme' : ''}`}>
                <Icone nom={u.nom} />
                {u.label}
              </Link>
            ))}
          </div>
        </Apparition>

        <Apparition rang={1} {...section}>
          <Link to="/activites" className="accueil-activites">
            <img
              className="accueil-activites__photo"
              src={`${V5}/photos/accueil-activites.webp`}
              alt=""
              width="800"
              height="1422"
              loading="lazy"
              decoding="async"
            />
            <span className="accueil-activites__voile" aria-hidden="true" />
            <span className="accueil-activites__titre">Activités de la semaine</span>
            <span className="accueil-activites__texte">En petits groupes, près de toi</span>
          </Link>
        </Apparition>
      </div>

      <a href="#application" className="accueil__lien-app">
        Télécharger l’app
      </a>

      {/* La bande « calme » (bleu léger, bords en vague) sous le bloc app */}
      <div className="accueil-calme">
        <Apparition as="section" {...section} className="accueil-app" id="application" aria-labelledby="titre-app">
          <div className="accueil-app__visuel">
            <img
              src={`${V5}/illustrations/app-v7.webp`}
              alt="Illustration : un homme marche en ville en regardant l’application BLOOM sur son téléphone"
              width="330"
              height="440"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="accueil-app__texte">
            <p className="accueil-app__surtitre">L’APPLICATION BLOOM</p>
            <h2 id="titre-app" className="accueil-app__titre">
              Vos pauses, aussi dans votre poche
            </h2>
            <p className="accueil-app__intro">Tout ce que propose le site, avec en plus :</p>
            <ul className="accueil-app__atouts">
              {ATOUTS.map((a) => (
                <li key={a} className="accueil-app__atout">
                  <img src={`${V5}/icons/puce.svg`} alt="" width="12" height="24" />
                  <span>{a}</span>
                </li>
              ))}
            </ul>
            <BadgesStores className="accueil-app__badges" />
          </div>
        </Apparition>
      </div>
    </div>
  );
}
