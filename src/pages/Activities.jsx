import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import MentionExemple from '../components/MentionExemple.jsx';
import { useEntete } from '../components/EnteteContext.jsx';
import { useAuth } from '../auth/useAuth.js';
import { estInscrit, listerEvenements, useServeur } from '../demo/serveur.js';
import { aCommence, dansNJours, heureLisible, jourIso, jourLisible } from '../lib/dates.js';
import './activities.css';
import { V5 } from '../lib/fichiers.js';
import Apparition from '../components/Apparition.jsx';
import BandeauPage from '../components/BandeauPage.jsx';

// Activités (Figma W05 / M05) : les événements de démonstration (inventés, dans
// de vrais lieux de Toulouse, marqués « Exemple ») et ceux publiés par un coach
// dans ce navigateur. Trois filtres comme la maquette.

const FILTRES = [
  { cle: 'semaine', label: 'Cette semaine' },
  { cle: 'jour', label: 'Aujourd’hui' },
  { cle: 'midi', label: 'Le midi' },
];

// Les événements d'un filtre, comme dans l'app. Une activité déjà commencée
// n'est plus proposée. « Cette semaine » range à part ceux d'après (« Plus tard »).
function trier(evenements, filtre) {
  const aVenir = evenements.filter((e) => !aCommence(e));
  const finSemaine = dansNJours(6);
  const cetteSemaine = aVenir.filter((e) => e.date <= finSemaine);
  if (filtre === 'jour') return { liste: aVenir.filter((e) => e.date === jourIso()), plusTard: [] };
  if (filtre === 'midi') return { liste: cetteSemaine.filter((e) => e.heure >= '11:30' && e.heure <= '14:00'), plusTard: [] };
  return { liste: cetteSemaine, plusTard: aVenir.filter((e) => e.date > finSemaine) };
}

// « Aujourd’hui · 12h30 · Lac de la Reynerie · 5 places »
function sousTitre(e) {
  const morceaux = [jourLisible(e.date), heureLisible(e.heure), e.lieuNom];
  if (e.restantes > 0) morceaux.push(e.restantes === 1 ? '1 place' : `${e.restantes} places`);
  return morceaux.join(' · ');
}

function LigneActivite({ evenement, inscrit }) {
  return (
    <Link to={`/activites/${evenement.id}`} className="ligne activite-ligne">
      <span className="ligne__textes">
        <span className="ligne__titre">
          {evenement.titre}
          {evenement.restantes === 0 && !inscrit ? ' · Complet' : ''}
        </span>
        <span className="ligne__sous-titre">{sousTitre(evenement)}</span>
      </span>
      {inscrit ? <span className="etiquette etiquette--clair">Inscrit</span> : null}
      {evenement.exemple ? <MentionExemple /> : null}
      <Icone nom="chevron" className="ligne__chevron" />
    </Link>
  );
}

export default function Activities() {
  useEntete({ surPhoto: true, surPhotoDesktop: true });
  const { compte } = useAuth();
  const [filtre, setFiltre] = useState('semaine');
  const { donnees: evenements, erreur } = useServeur(() => listerEvenements(), []);

  const { liste, plusTard } = evenements ? trier(evenements, filtre) : { liste: [], plusTard: [] };
  const mesActivites = (evenements ?? []).filter((e) => !aCommence(e) && estInscrit(compte, e.id));
  const exemples = [...liste, ...plusTard].some((e) => e.exemple);

  return (
    <>
      <BandeauPage photo={`${V5}/photos/activites.webp`} largeur="1200" hauteur="1800" cadrage="50% 45%" voile="vert" separateur="vert">
        <h1 className="activites__titre">Activités</h1>
      </BandeauPage>
      <Apparition section className="page activites bande-calme bande-calme--vert">
        <div className="activites__grille">
          <section className="activites__liste" aria-label="Liste des activités">
            <div className="activites__filtres" role="group" aria-label="Filtrer les activités">
              {FILTRES.map((f) => (
                <button
                  key={f.cle}
                  type="button"
                  className="bulle bulle--petite"
                  aria-pressed={filtre === f.cle}
                  onClick={() => setFiltre(f.cle)}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {erreur ? (
              <p className="activites__note" role="alert">
                {erreur}
              </p>
            ) : null}
            {!evenements && !erreur ? (
              <div className="activites__attente" aria-busy="true">
                <span className="visually-hidden">Chargement…</span>
              </div>
            ) : null}

            {evenements && liste.length === 0 ? <AucuneActivite /> : null}
            {liste.map((e) => (
              <LigneActivite key={e.id} evenement={e} inscrit={estInscrit(compte, e.id)} />
            ))}

            {plusTard.length > 0 ? (
              <>
                <h2 className="activites__intertitre">Plus tard</h2>
                {plusTard.map((e) => (
                  <LigneActivite key={e.id} evenement={e} inscrit={estInscrit(compte, e.id)} />
                ))}
              </>
            ) : null}

            {exemples ? (
              <p className="activites__note">« Exemple » : activité inventée pour la démonstration, dans un vrai lieu de Toulouse.</p>
            ) : null}
          </section>

          <aside className="activites__cote">
            <div className="givree">
              <p className="givree__titre">S’inscrire</p>
              <p className="givree__texte">
                Choisis une activité, puis « Je m’inscris ». C’est gratuit. L’organisateur voit seulement ton pseudo.
              </p>
            </div>
            {compte ? null : (
              <Link to="/connexion?retour=%2Factivites" className="bouton bouton--texte activites__lien">
                Se connecter ou créer un compte
              </Link>
            )}
            {compte?.role === 'partenaire' ? (
              <Link to="/partenaire/creer" className="bouton bouton--texte activites__lien">
                <Icone nom="plus" />
                Publier une activité
              </Link>
            ) : null}

            {mesActivites.length > 0 ? (
              <>
                <h2 className="activites__intertitre">Tes inscriptions</h2>
                {mesActivites.map((e) => (
                  <LigneActivite key={e.id} evenement={e} inscrit />
                ))}
              </>
            ) : null}
          </aside>
        </div>
      </Apparition>
    </>
  );
}

// Aucun événement pour ce filtre : on propose la carte.
function AucuneActivite() {
  return (
    <div className="activites__vide givree">
      <p className="givree__titre">Aucune activité pour ce choix</p>
      <p className="givree__texte">Essaie un autre filtre, ou trouve un parc, un équipement ou un marché près de toi.</p>
      <Link to="/explorer" className="bouton bouton--contour">
        <Icone nom="carte" />
        Explorer la carte
      </Link>
    </div>
  );
}
