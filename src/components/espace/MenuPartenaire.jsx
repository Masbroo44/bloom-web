import MenuEspace from './MenuEspace.jsx';

// Menu de l'espace partenaire (W18–W20), avec « Mes groupes » en plus.
const LIENS = [
  { to: '/partenaire', end: true, icone: 'graphique', label: 'Tableau de bord' },
  { to: '/partenaire/creer', icone: 'plus', label: 'Créer un événement' },
  { to: '/partenaire/evenements', icone: 'calendrier', label: 'Mes événements' },
  { to: '/partenaire/groupes', icone: 'avis', label: 'Mes groupes' },
];

// Le coach de démonstration est Camille, le coach inventé des exemples.
export default function MenuPartenaire({ compte }) {
  const nom = compte.exemple ? `Exemple · ${compte.nom}` : compte.nom;
  return <MenuEspace titre="Espace partenaire" liens={LIENS} pied={`Compte de démonstration · ${nom}`} />;
}
