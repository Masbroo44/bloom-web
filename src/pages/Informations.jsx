import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useData } from '../data/DataContext.jsx';
import './informations.css';

// Page « Informations » : contenu réel et vérifiable, cible des liens du pied de page
// et de l'entrée « Informations et crédits » de la carte.

export default function Informations() {
  const { sources, stats } = useData();
  const { hash } = useLocation();

  // Défilement vers la section visée par l'ancre (#sources, #confidentialite, …).
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [hash]);

  return (
    <div className="container infos">
      <h1 className="infos__title">Informations</h1>

      <section id="projet" className="infos__sec">
        <h2>Le projet</h2>
        <p>
          Bloom est un projet pédagogique réalisé dans le cadre du défi CareCity / DataCity.
          Il réunit sur une carte des lieux du quotidien — pour <strong>bouger</strong>,{' '}
          <strong>souffler</strong> et <strong>mieux manger</strong> — à partir de{' '}
          <strong>données publiques ouvertes</strong>. L’exploration se fait librement, sans
          compte.
        </p>
        <p>
          Les données couvrent pour l’instant la ville de <strong>Toulouse</strong>, qui sert
          de territoire de départ ; il ne s’agit pas d’une couverture nationale. Les activités
          proposées dans la section Activités sont fictives et servent uniquement de
          démonstration du parcours d’inscription.
        </p>
      </section>

      <section id="sources" className="infos__sec">
        <h2>Sources et licences</h2>
        <p>
          Jeux de données du portail open data de Toulouse Métropole, éditeur Mairie de
          Toulouse, sous <strong>Licence Ouverte v2.0 (Etalab)</strong>
          {stats?.generated_at ? `, traités le ${stats.generated_at}` : ''}.
        </p>
        {sources && sources.length ? (
          <ul className="infos__sources">
            {sources.map((s) => (
              <li key={s.key}>
                <a href={s.url} target="_blank" rel="noreferrer">
                  {s.title}
                </a>{' '}
                — mise à jour source {s.modified?.slice(0, 10)}, récupérée le {s.retrieved}.
              </li>
            ))}
          </ul>
        ) : (
          <p className="infos__muted">Chargement des sources…</p>
        )}
        <p>
          Fond de carte : <strong>OpenFreeMap</strong> © OpenMapTiles, données{' '}
          <strong>OpenStreetMap</strong>. Le détail des champs utilisés et des transformations
          est consigné dans le dépôt du projet (<code>data/README.md</code>).
        </p>
      </section>

      <section id="confidentialite" className="infos__sec">
        <h2>Confidentialité</h2>
        <ul className="infos__list">
          <li>
            La <strong>position</strong> n’est demandée qu’au moment où vous cliquez sur le
            bouton de localisation, uniquement pour centrer la carte. Elle n’est{' '}
            <strong>ni enregistrée ni journalisée</strong>, et le refus est possible.
          </li>
          <li>
            L’affichage de la carte passe par un fournisseur tiers (OpenFreeMap) : la zone que
            vous consultez transite donc par ce service. Ce n’est pas « aucune donnée ne quitte
            le navigateur ».
          </li>
          <li>
            Les comptes et inscriptions de démonstration sont stockés <strong>uniquement dans
            votre navigateur</strong> et ne sont transmis à personne.
          </li>
          <li>Aucun traceur publicitaire, aucune mesure d’audience.</li>
        </ul>
      </section>

      <section id="accessibilite" className="infos__sec">
        <h2>Accessibilité</h2>
        <p>
          Nous avons cherché à rendre le site utilisable au clavier (focus visible), à
          respecter des contrastes suffisants et à adapter l’affichage à l’ordinateur comme au
          mobile. Le site <strong>n’a pas fait l’objet d’un audit d’accessibilité formel</strong>{' '}
          : il peut subsister des écarts. Vos retours sont les bienvenus.
        </p>
      </section>

      <p className="infos__todo">
        À compléter par l’équipe avant une diffusion publique : identité de l’éditeur, contact,
        mentions légales et politique de confidentialité détaillée. Ces éléments ne sont pas
        inventés ici.
      </p>

      <p className="infos__back">
        <Link to="/">← Retour à l’accueil</Link>
      </p>
    </div>
  );
}
