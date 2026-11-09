import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Wordmark } from './Logo.jsx';
import { useAuth } from '../auth/AuthContext.jsx';

// En-tête V2 : barre arrondie claire, logo noir à gauche, onglets en pastilles
// (onglet actif = pastille vert Bloom), « Se connecter » à droite. Sur mobile, la
// rangée d'onglets défile horizontalement : aucun bouton n'en masque un autre.
const links = [
  { to: '/', label: 'Projet', end: true },
  { to: '/explorer', label: 'Explorer' },
  { to: '/activites', label: 'Activités' },
  { to: '/donnees', label: 'Données' },
];

export default function Header() {
  const { user, isAuth, signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="topbar">
      <div className="topbar__inner">
        <Link to="/" className="topbar__brand" aria-label="Bloom — accueil">
          <Wordmark height={36} />
        </Link>

        <nav className="topbar__nav" aria-label="Navigation principale">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) => 'navpill' + (isActive ? ' navpill--on' : '')}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="topbar__account">
          {isAuth ? (
            <button
              type="button"
              className="navpill"
              onClick={signOut}
              title={`${user.name} — se déconnecter`}
            >
              {user.name.split(' ')[0].slice(0, 11)}
            </button>
          ) : (
            <button type="button" className="navpill" onClick={() => navigate('/connexion')}>
              Se connecter
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
