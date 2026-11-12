import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import { useEntete } from '../components/EnteteContext.jsx';
import { useInscriptions } from '../activities/InscriptionsContext.jsx';
import { useActivities } from '../services/useActivities.js';
import { estLeMidi, heureTexte, isFull, jourTexte, spotsLeft } from '../lib/activities.js';
import './activities.css';

// Activités V5 (Figma W05 desktop, M05 mobile) : bandeau photo, filtres
// « Cette semaine / Aujourd'hui / Le midi », liste. Activités d'exemple : leur
// titre commence toujours par « Exemple · ».

const FILTRES = [
  { cle: 'semaine', label: 'Cette semaine', garde: () => true },
  { cle: 'aujourdhui', label: 'Aujourd’hui', garde: (a) => a.jour === 0 },
  { cle: 'midi', label: 'Le midi', garde: estLeMidi },
];

export default function Activities() {
  useEntete({ surPhoto: true });
  const { status, data } = useActivities();
  const { isRegistered } = useInscriptions();
  const [filtre, setFiltre] = useState('semaine');
  const garde = FILTRES.find((f) => f.cle === filtre).garde;
  const liste = data.filter(garde);

  return (
    <div className="activites">
      <div className="activites__bandeau">
        <img src="/assets/v5/photos/activites.jpg" alt="" />
        <span className="activites__voile" aria-hidden="true" />
        <h1 className="activites__titre">Activités</h1>
      </div>

      <div className="activites__colonnes">
        <div className="activites__contenu">
          <div className="activites__filtres" role="group" aria-label="Quand ?">
            {FILTRES.map((f) => (
              <button
                key={f.cle}
                type="button"
                className="filtre"
                aria-pressed={filtre === f.cle}
                onClick={() => setFiltre(f.cle)}
              >
                <span className={`etiquette ${filtre === f.cle ? 'etiquette--vert' : 'etiquette--contour'}`}>
                  {f.label}
                </span>
              </button>
            ))}
          </div>

          {status === 'loading' ? <p className="activites__note">Chargement…</p> : null}
          {status === 'ready' && liste.length === 0 ? (
            <p className="activites__note">Aucune activité sur ce créneau.</p>
          ) : null}
          <ul className="activites__liste">
            {liste.map((a) => {
              const inscrit = isRegistered(a.id);
              const complet = isFull(a, inscrit) && !inscrit;
              return (
                <li key={a.id}>
                  <Link to={`/activites/${a.id}`} className="ligne">
                    <span className="ligne__textes">
                      <span className="ligne__titre">
                        Exemple · {a.titre}
                        {complet ? ' · Complet' : ''}
                      </span>
                      <span className="ligne__sous-titre">
                        {jourTexte(a)} · {heureTexte(a)} · {a.lieu}
                        {complet ? null : (
                          <span className="seulement-desktop"> · {spotsLeft(a, inscrit)} places</span>
                        )}
                      </span>
                    </span>
                    <Icone nom="chevron" className="ligne__chevron" />
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="activites__note seulement-mobile">L’inscription se fait dans l’app.</p>
        </div>

        <div className="activites__cote">
          <div className="givree seulement-desktop">
            <p className="givree__titre">S’inscrire</p>
            <p className="givree__texte">
              L’inscription se fait dans l’app BLOOM. L’organisateur voit seulement le nombre d’inscrits.
            </p>
          </div>
          <Link to="/#application" className="activites__lien-app">
            Télécharger l’app
          </Link>
        </div>
      </div>
    </div>
  );
}
