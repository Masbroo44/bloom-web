import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useData } from '../data/DataContext.jsx';
import CategoryIcon from '../components/CategoryIcon.jsx';
import './informations.css';

const BASE = import.meta.env.BASE_URL;

// Page « Informations » (Figma V2 · W22/W18) : le projet, les sources, la
// confidentialité et l'accessibilité. Contenu réel et vérifiable ; cible des liens
// du pied de page et de la fenêtre « Informations et crédits » de la carte.

export default function Informations() {
  const { sources, stats } = useData();
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [hash]);

  return (
    <div className="infos">
      <header className="infos__intro">
        <div className="infos__intro-text">
          <h1 className="infos__title">Informations</h1>
          <p className="infos__sub">
            Le projet, les sources, la confidentialité et l’accessibilité, au même endroit.
          </p>
        </div>
        <div className="infos__vignette">
          <img
            src={`${BASE}assets/v2/mascotte/pousse-intello.png`}
            alt=""
            aria-hidden="true"
            className="infos__pousse"
          />
        </div>
      </header>

      <section id="projet" className="infos__sec">
        <h2>Le projet</h2>
        <p>
          Bloom est un service pour prendre soin de soi au quotidien à Toulouse. Il réunit sur une
          carte des lieux du quotidien — pour <strong>bouger</strong>, <strong>souffler</strong> et{' '}
          <strong>mieux manger</strong> — à partir de <strong>données publiques ouvertes</strong>.
          L’exploration se fait librement, sans compte.
        </p>
        <p>
          Les données couvrent pour l’instant la ville de <strong>Toulouse</strong>, qui sert de
          territoire de départ ; il ne s’agit pas d’une couverture nationale.
        </p>
      </section>

      <aside className="infos__callout">
        <h2 className="infos__callout-title">Bouger ou souffler ?</h2>
        <p className="infos__callout-line">
          <CategoryIcon cat="bouger" size={24} color="var(--bloom-cat-bouger)" />
          <span>
            <strong>Bouger</strong> : je marche ou je fais du sport, c’est l’activité.
          </span>
        </p>
        <p className="infos__callout-line">
          <CategoryIcon cat="souffler" size={24} color="var(--bloom-cat-souffler)" />
          <span>
            <strong>Souffler</strong> : je vais à côté et je m’assois pour récupérer.
          </span>
        </p>
      </aside>

      <section id="sources" className="infos__sec">
        <h2>Sources et licences</h2>
        <p>
          Jeux de données du portail open data de Toulouse Métropole, éditeur Mairie de Toulouse,
          sous <strong>Licence Ouverte v2.0 (Etalab)</strong>
          {stats?.generated_at ? `, traités le ${stats.generated_at}` : ''}.
        </p>
        {sources && sources.length ? (
          <ul className="infos__list">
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
          Données « Se soigner » : <strong>FINESS</strong> (data.gouv.fr), extraction géolocalisée du
          04/05/2026, filtrée sur Toulouse — Licence Ouverte (Etalab).
        </p>
        <p>
          Fond de carte : <strong>OpenFreeMap</strong> © OpenMapTiles, données{' '}
          <strong>OpenStreetMap</strong>. Le détail des champs utilisés et des transformations est
          consigné dans le dépôt du projet (<code>data/README.md</code>).
        </p>
      </section>

      <section id="confidentialite" className="infos__sec">
        <h2>Confidentialité</h2>
        <ul className="infos__list">
          <li>
            La <strong>position</strong> n’est demandée qu’au moment où vous cliquez sur le bouton de
            localisation, uniquement pour centrer la carte. Elle n’est{' '}
            <strong>ni enregistrée ni journalisée</strong>, et le refus est possible.
          </li>
          <li>
            L’affichage de la carte passe par un fournisseur tiers (OpenFreeMap) : la zone que vous
            consultez transite donc par ce service. Ce n’est pas « aucune donnée ne quitte le
            navigateur ».
          </li>
          <li>
            Les comptes et inscriptions sont pour l’instant une démonstration stockée{' '}
            <strong>uniquement dans votre navigateur</strong> et ne sont transmis à personne.
          </li>
          <li>Aucun traceur publicitaire, aucune mesure d’audience.</li>
        </ul>
      </section>

      <section id="accessibilite" className="infos__sec">
        <h2>Accessibilité</h2>
        <p>
          Nous avons cherché à rendre le site utilisable au clavier (focus visible), à respecter des
          contrastes suffisants et à adapter l’affichage à l’ordinateur comme au mobile. Le site{' '}
          <strong>n’a pas fait l’objet d’un audit d’accessibilité formel</strong> : il peut subsister
          des écarts. Vos retours sont les bienvenus.
        </p>
      </section>

      <p className="infos__back">
        <Link to="/">← Retour à l’accueil</Link>
      </p>
    </div>
  );
}
