import Vague from './Vague.jsx';

// Traits verts discrets de la V5, posés dans les marges de la page (haut droite
// et bas gauche), jamais derrière le contenu. Un seul composant, ajouté par
// l'App sur toutes les pages sauf l'accueil (qui a ses propres traits).
// Masqués quand les marges sont trop étroites (voir layout.css).
export default function FondTraits() {
  return (
    <div className="fond-traits" aria-hidden="true">
      <Vague coin="haut-droite" className="fond-traits__haut" />
      <Vague coin="bas-gauche" className="fond-traits__bas" />
    </div>
  );
}
