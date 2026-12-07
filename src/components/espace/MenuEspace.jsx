import { NavLink } from 'react-router-dom';
import Icone from '../Icone.jsx';

// Menu latéral des espaces partenaire et admin (W18–W20), sur ordinateur.
// Sur mobile il est caché : chaque page a ses boutons et son lien « Retour ».
// liens : [{ to, icone, label, end }] ; pied : petit texte sous le filet.
export default function MenuEspace({ titre, liens, pied }) {
  const classe = ({ isActive }) => `menu-partenaire__lien ${isActive ? 'est-actif' : ''}`;
  return (
    <nav className="menu-partenaire" aria-label={titre}>
      <p className="menu-partenaire__titre">{titre}</p>
      {liens.map((l) => (
        <NavLink key={l.to} to={l.to} end={l.end} className={classe}>
          <Icone nom={l.icone} />
          {l.label}
        </NavLink>
      ))}
      {pied ? (
        <>
          <hr className="menu-partenaire__filet" />
          <p className="menu-partenaire__pied">{pied}</p>
        </>
      ) : null}
    </nav>
  );
}
