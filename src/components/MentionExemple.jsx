// La mention discrète « Exemple » des événements, groupes et messages inventés
// pour la démonstration (comme « Exemple · coach partenaire » dans la maquette).
// Ce qu'une personne crée pendant la démo ne la porte jamais.
export default function MentionExemple({ texte = '' }) {
  return <span className="mention-exemple">{texte ? `Exemple · ${texte}` : 'Exemple'}</span>;
}
