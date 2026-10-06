import { NavLink } from 'react-router-dom';

// Barre d'onglets en bas d'écran, affichée uniquement sur mobile (CSS).
// Zones tactiles larges ; icônes + libellés. Pas de bouton « version mobile » :
// c'est le même site qui s'adapte.

const tabs = [
  {
    to: '/explorer',
    label: 'Carte',
    d: 'M9 3 3 5v16l6-2 6 2 6-2V3l-6 2-6-2zm0 0v16m6-14v16',
  },
  {
    to: '/tableau-de-bord',
    label: 'Données',
    d: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  },
  {
    to: '/activites',
    label: 'Activités',
    d: 'M8 7V3m8 4V3M4 11h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z',
  },
];

export default function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Navigation (mobile)">
      {tabs.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          className={({ isActive }) => 'bottom-nav__tab' + (isActive ? ' is-active' : '')}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d={t.d} />
          </svg>
          <span>{t.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
