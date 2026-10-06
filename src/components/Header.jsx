import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Wordmark } from './Logo.jsx';
import { useAuth } from '../auth/AuthContext.jsx';

const links = [
  { to: '/explorer', label: 'Explorer' },
  { to: '/tableau-de-bord', label: 'Tableau de bord' },
  { to: '/activites', label: 'Activités' },
];

export default function Header() {
  const { user, isAuth, signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="app-header">
      <div className="app-header__inner">
        <Link to="/" className="app-header__brand" aria-label="Bloom — accueil">
          <Wordmark height={26} />
        </Link>

        <nav className="app-header__nav" aria-label="Navigation principale">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                'app-header__link' + (isActive ? ' is-active' : '')
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="app-header__auth">
          {isAuth ? (
            <>
              <span className="app-header__who" title={user.email}>
                {user.name}
              </span>
              <button className="btn btn-outline btn--sm" onClick={signOut}>
                Quitter
              </button>
            </>
          ) : (
            <button
              className="btn btn-outline btn--sm"
              onClick={() => navigate('/connexion')}
            >
              Connexion
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
