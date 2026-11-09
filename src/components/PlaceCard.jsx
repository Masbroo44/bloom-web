import CategoryIcon from './CategoryIcon.jsx';
import { categoryOf } from '../lib/categories.js';

// Fiche d'un lieu (Figma V2 · W02). N'affiche QUE les champs réellement présents
// dans la source (pas d'horaires/gratuité inventés). Un bandeau de catégorie en
// tête, une ligne de source, et — pour les lieux de plein air — un bloc « Avis de
// la communauté » explicitement présenté comme un EXEMPLE FICTIF (aucune vraie
// source d'avis n'existe encore). Les lieux « Se soigner » ne sont jamais notés.

function Row({ label, children }) {
  if (children == null || children === '') return null;
  return (
    <div className="placecard__row">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

const SOURCE_LABEL = {
  'installations-sportives': 'Installations sportives — Mairie de Toulouse',
  fitness: 'Modules de fitness — Mairie de Toulouse',
  'espaces-verts': 'Espaces verts — Mairie de Toulouse',
  marches: 'Marchés — Mairie de Toulouse',
  finess: 'FINESS, data.gouv.fr (04/05/2026)',
};

// Repères et avis d'exemple (fictifs) — présentés comme tels. À remplacer le jour
// où une vraie source communautaire existe (cf. règles projet).
const REPERES = [
  ['Calme', 12],
  ['Ombragé', 9],
  ['Bancs', 7],
  ['Familles et enfants', 4],
];
const AVIS = [
  ['« Très calme en semaine vers 13 h. »', 'Léa'],
  ['« Des chiens le midi, mais de la place sur les bancs. »', 'Karim'],
];

function AvisExemple() {
  return (
    <div className="placecard__avis-wrap">
      <section className="placecard__avis" aria-label="Avis de la communauté (exemple)">
        <h3 className="placecard__avis-title">Avis de la communauté</h3>
        <p className="placecard__avis-note">Exemple d’affichage, avis fictifs.</p>
        <div className="placecard__score">
          <span>Agréable</span>
          <span className="placecard__bar" aria-hidden="true">
            <span className="placecard__bar-fill" style={{ width: '80%' }} />
          </span>
          <span className="placecard__score-val">4 / 5</span>
        </div>
        <ul className="placecard__reperes">
          {REPERES.map(([label, n]) => (
            <li key={label} className="placecard__repere">
              {label} · {n}
            </li>
          ))}
        </ul>
        {AVIS.map(([texte, nom]) => (
          <blockquote key={nom} className="placecard__avis-item">
            <p>{texte}</p>
            <cite>{nom}</cite>
          </blockquote>
        ))}
      </section>
    </div>
  );
}

export default function PlaceCard({ place, onClose }) {
  if (!place) return null;
  const meta = categoryOf(place.cat);

  return (
    <section className="placecard" aria-label={`Fiche : ${place.name}`}>
      <header className="placecard__head" style={{ background: meta?.color }}>
        <span className="placecard__cat">
          <CategoryIcon cat={place.cat} size={22} color="#fff" />
          {meta?.label}
        </span>
        <button className="placecard__close" onClick={onClose} aria-label="Fermer la fiche">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </header>

      <div className="placecard__body">
        <h2 className="placecard__title">{place.name}</h2>
        <p className="placecard__type">{place.type}</p>

        <dl className="placecard__list">
          <Row label="Adresse">{place.address}</Row>
          <Row label="Quartier">{place.quartier}</Row>
          {place.equipement && place.equipement !== place.name ? (
            <Row label="Équipement">{place.equipement}</Row>
          ) : null}
          <Row label="Gestionnaire">{place.gestionnaire}</Row>

          {place.acces_libre === true ? (
            <Row label="Accès">Accès libre (indiqué par la source ; tarif et réservation non précisés)</Row>
          ) : null}
          {place.acces_libre === false ? (
            <Row label="Accès">Accès non libre (indiqué par la source)</Row>
          ) : null}
          {place.accessible_psh === true ? (
            <Row label="Accessibilité">Accessible aux personnes à mobilité réduite (indiqué par la source)</Row>
          ) : null}
          {place.nb_equipements ? <Row label="Équipements">{place.nb_equipements}</Row> : null}
          {place.detail ? <Row label="Détail">{place.detail}</Row> : null}
          {place.cat === 'soin' ? <Row label="Horaires">À vérifier</Row> : null}
          {typeof place.horaires === 'string' ? (
            <Row label="Horaires (source)">{place.horaires}</Row>
          ) : null}
          {place.date_maj ? <Row label="Mise à jour (source)">{place.date_maj}</Row> : null}

          {Array.isArray(place.jours) && place.jours.length ? (
            <Row label="Jours de tenue">
              <ul className="placecard__days">
                {place.jours.map((j) => (
                  <li key={j}>
                    {j}
                    {place.horaires_jour?.[j] ? ` · ${place.horaires_jour[j]}` : ''}
                  </li>
                ))}
              </ul>
            </Row>
          ) : null}
        </dl>

        {place.cat === 'souffler' ? (
          <p className="placecard__note">
            Espace vert recensé par la ville. La donnée ne précise ni s’il est librement visitable,
            ni son calme, ni ses horaires.
          </p>
        ) : null}

        <p className="placecard__source">
          Source : {SOURCE_LABEL[place.source] ?? 'Mairie de Toulouse'}
          {place.cat === 'soin' ? '. Horaires non fournis par la source.' : ' · Licence Ouverte (Etalab)'}
        </p>
      </div>

      {place.cat !== 'soin' ? <AvisExemple /> : null}
    </section>
  );
}
