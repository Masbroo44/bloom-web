import { useState } from 'react';
import Icone from '../Icone.jsx';
import { useData } from '../../data/DataContext.jsx';
import { categoryOf, sousTitreLieu } from '../../lib/categories.js';
import { filterPlaces } from '../../lib/places.js';

// Champ « Lieu » du formulaire W19 : on cherche parmi les vrais lieux des
// données publiques (parcs, équipements, marchés) et on en choisit un. Un
// événement est donc toujours dans un lieu qui existe, avec sa fiche et sa carte.
const PROPOSITIONS = 6;

export default function ChoixLieu({ lieu, onChoisir }) {
  const { places, status } = useData();
  const [texte, setTexte] = useState(lieu?.titre ?? '');
  const recherche = texte.trim();
  const propositions = !lieu && recherche.length >= 2 ? filterPlaces(places, { q: recherche }).slice(0, PROPOSITIONS) : [];

  function choisir(p) {
    onChoisir(p);
    setTexte(p.titre);
  }

  return (
    <div className="champ choix-lieu">
      <label className="champ__label" htmlFor="ev-lieu">
        Lieu
      </label>
      <input
        id="ev-lieu"
        className="champ__saisie"
        placeholder="Cherche un parc, un jardin, une adresse…"
        autoComplete="off"
        value={texte}
        onChange={(e) => {
          setTexte(e.target.value);
          onChoisir(null); // on cherche de nouveau : plus de lieu choisi
        }}
      />
      {propositions.length > 0 ? (
        <ul className="choix-lieu__liste" aria-label="Lieux trouvés">
          {propositions.map((p) => (
            <li key={p.id}>
              <button type="button" className="choix-lieu__option" onClick={() => choisir(p)}>
                <span className="ligne__titre">{p.titre}</span>
                <span className="ligne__sous-titre">{[sousTitreLieu(p), p.adresse].filter(Boolean).join(' · ')}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {!lieu && recherche.length >= 2 && status === 'ready' && propositions.length === 0 ? (
        <p className="choix-lieu__aide">Aucun lieu trouvé. Essaie un autre mot.</p>
      ) : null}
      {lieu ? (
        <p className="choix-lieu__aide">
          <Icone nom="coche" taille={20} />
          Lieu choisi · {categoryOf(lieu.cat)?.label}
        </p>
      ) : null}
    </div>
  );
}
