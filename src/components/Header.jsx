import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Wordmark } from './Logo.jsx';
import { useAuth } from '../auth/AuthContext.jsx';

// En-tête conforme à la maquette finale : barre arrondie claire, logo à gauche,
// onglets en pastilles (Projet actif = pastille vert foncé), compte à droite.
const links = [
  { to: '/', label: 'Projet', end: true },
  { to: '/explorer', label: 'Explorer' },
  { to: '/activites', label: 'Activités' },
  { to: '/tableau-de-bord', label: 'Données' },
];

export default function Header() {
  const { user, isAuth, signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="topbar">
      <div className="topbar__inner">
        <Link to="/" className="topbar__brand" aria-label="Bloom — accueil">
          <Wordmark height={30} />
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
              className="navpill navpill--account"
              onClick={signOut}
              title={`${user.name} — se déconnecter de la démo`}
            >
              {/* Prénom seul pour garder la pastille à la même taille que les autres */}
              {user.name.split(' ')[0].slice(0, 11)}
            </button>
          ) : (
            <button className="navpill navpill--account" onClick={() => navigate('/connexion')}>
              Compte démo
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
