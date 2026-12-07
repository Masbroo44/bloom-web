import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { DISTANCES, DUREES, doux } from '../motion.js';
import { Wordmark } from './Logo.jsx';
import Icone from './Icone.jsx';
import Vague from './Vague.jsx';
import { useReglagesEntete } from './EnteteContext.jsx';
import { useAuth } from '../auth/useAuth.js';

// En-tête V5. Desktop (W01–W24) : logo, 6 onglets, puis « Paramètres et données »
// et « Télécharger l'app » à droite. Mobile (M00–M17) : logo (ou ←) et bouton ☰
// qui ouvre le menu plein écran M00. Aucun bouton n'en recouvre un autre.

const ONGLETS = [
  { to: '/', label: 'Accueil', actif: (p) => p === '/' },
  { to: '/explorer', label: 'Explorer', actif: (p) => p === '/explorer' || p.startsWith('/lieu/') || p === '/credits' },
  { to: '/se-soigner', label: 'Se soigner', actif: (p) => p === '/se-soigner' || p.startsWith('/soin/') },
  { to: '/activites', label: 'Activités', actif: (p) => p.startsWith('/activites') || p.startsWith('/partenaire') },
  { to: '/infos', label: 'Infos', actif: (p) => p === '/infos' },
  { to: '/donnees', label: 'Données', actif: (p) => p === '/donnees' },
];

// « Télécharger l'app » mène au bloc « L'application BLOOM » de l'accueil :
// aucune application n'est publiée sur les stores.
const LIEN_APP = '/#application';

export default function Header() {
  const { pathname } = useLocation();
  const { surPhoto, surPhotoDesktop, retour, titre } = useReglagesEntete();
  // Le menu mémorise la page où il a été ouvert : changer de page le referme.
  const [menuOuvertSur, setMenuOuvertSur] = useState(null);
  const menuOuvert = menuOuvertSur === pathname;
  const boutonMenu = useRef(null);

  const fermerMenu = useCallback(() => setMenuOuvertSur(null), []);
  // ✕ ou Échap : on referme et on rend le focus au bouton ☰.
  const fermerMenuEtRevenir = useCallback(() => {
    setMenuOuvertSur(null);
    boutonMenu.current?.focus();
  }, []);

  const classes = [
    'entete',
    surPhoto ? 'entete--photo-mobile' : '',
    surPhotoDesktop ? 'entete--photo-desktop' : '',
  ].join(' ');

  return (
    <header className={classes}>
      <div className="entete__barre">
        {/* Mobile avec retour : ← à la place du logo (M03, M09…) */}
        {retour ? (
          <Link
            to={retour.to}
            className={`rond ${surPhoto ? 'rond--verre' : 'rond--blanc'} entete__retour`}
            aria-label={retour.label}
          >
            <Icone nom="retour" />
          </Link>
        ) : null}
        <Link to="/" className={`entete__logo ${retour ? 'entete__logo--desktop' : ''}`} aria-label="Bloom, accueil">
          <Wordmark className="entete__logo-grand" />
          <Wordmark className="entete__logo-petit" largeur={74.76} hauteur={28.98} />
        </Link>
        {titre ? <p className="entete__titre">{titre}</p> : null}

        <nav className="entete__onglets" aria-label="Navigation principale">
          {ONGLETS.map((o) => {
            const actif = o.actif(pathname);
            return (
              <Link key={o.to} to={o.to} className="entete__onglet" aria-current={actif ? 'page' : undefined}>
                {/* Bulle de l'onglet actif : un seul élément partagé (layoutId) qui
                    glisse lentement d'un onglet à l'autre, sans rebond. La bulle
                    intérieure s'étire à peine pendant le trajet puis reprend sa forme. */}
                {actif ? (
                  <motion.span
                    layoutId="bulle-onglet"
                    className="entete__bulle"
                    transition={doux(DUREES.bulle)}
                  >
                    <motion.span
                      className="entete__bulle-fond"
                      initial={{ scaleX: DISTANCES.etirementBulle }}
                      animate={{ scaleX: 1 }}
                      transition={doux(DUREES.bulle)}
                    />
                  </motion.span>
                ) : null}
                <span className="entete__onglet-texte">{o.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="entete__actions">
          <NavLink to="/parametres" className="entete__action">
            Paramètres et données
          </NavLink>
          <Link to={LIEN_APP} className="entete__action">
            Télécharger l’app
          </Link>
        </div>

        <button
          ref={boutonMenu}
          type="button"
          className={`rond ${surPhoto ? 'rond--verre' : 'rond--blanc'} entete__menu`}
          aria-label="Ouvrir le menu"
          aria-expanded={menuOuvert}
          aria-controls="menu-mobile"
          onClick={() => setMenuOuvertSur(pathname)}
        >
          <Icone nom="menu" />
        </button>
      </div>

      {menuOuvert ? (
        <MenuMobile pathname={pathname} onFermer={fermerMenuEtRevenir} onChoisir={fermerMenu} />
      ) : null}
    </header>
  );
}

// Menu plein écran du web mobile (M00). ✕ referme, Échap aussi.
function MenuMobile({ pathname, onFermer, onChoisir }) {
  const boutonFermer = useRef(null);
  const { compte } = useAuth();

  useEffect(() => {
    boutonFermer.current?.focus();
    const surTouche = (e) => e.key === 'Escape' && onFermer();
    document.addEventListener('keydown', surTouche);
    // La page derrière ne défile pas tant que le menu est ouvert.
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', surTouche);
      document.body.style.overflow = overflow;
    };
  }, [onFermer]);

  return (
    <div id="menu-mobile" className="menu-mobile" role="dialog" aria-modal="true" aria-label="Menu">
      <Vague coin="haut-gauche" className="menu-mobile__vague-haut" />
      <Vague coin="bas-droite" className="menu-mobile__vague-bas" />
      <div className="menu-mobile__barre">
        <Link to="/" className="entete__logo" onClick={onChoisir} aria-label="Bloom, accueil">
          <Wordmark largeur={74.76} hauteur={28.98} />
        </Link>
        <button
          ref={boutonFermer}
          type="button"
          className="rond rond--plein"
          aria-label="Fermer le menu"
          onClick={onFermer}
        >
          <Icone nom="fermer" />
        </button>
      </div>
      <nav className="menu-mobile__liens" aria-label="Menu principal">
        {ONGLETS.map((o) => (
          <Link
            key={o.to}
            to={o.to}
            className="menu-mobile__lien"
            aria-current={o.actif(pathname) ? 'page' : undefined}
            onClick={onChoisir}
          >
            {o.label}
          </Link>
        ))}
        <Link to="/parametres" className="menu-mobile__lien" onClick={onChoisir}>
          Paramètres et données
        </Link>
        <Link to="/connexion" className="menu-mobile__lien menu-mobile__lien--petit" onClick={onChoisir}>
          Se connecter
        </Link>
        <Link to={LIEN_APP} className="menu-mobile__lien menu-mobile__lien--petit" onClick={onChoisir}>
          Télécharger l’app
        </Link>
        <Link to="/partenaire" className="menu-mobile__lien menu-mobile__lien--petit" onClick={onChoisir}>
          Espace partenaire
        </Link>
        {compte?.role === 'admin' ? (
          <Link to="/admin" className="menu-mobile__lien menu-mobile__lien--petit" onClick={onChoisir}>
            Espace admin
          </Link>
        ) : null}
      </nav>
    </div>
  );
}
