import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import MentionExemple from '../components/MentionExemple.jsx';
import MenuPartenaire from '../components/espace/MenuPartenaire.jsx';
import { useEntete } from '../components/EnteteContext.jsx';
import { useAuth } from '../auth/useAuth.js';
import { envoyerMessage, lireGroupe, mesGroupes, messagesDe, reponseDuCoach, useServeur } from '../demo/serveur.js';
import { momentLisible } from '../lib/dates.js';
import { ReservePartenaire } from './Partenaire.jsx';
import './partenaire.css';
import Apparition from '../components/Apparition.jsx';
import BandeauPage from '../components/BandeauPage.jsx';
import { V5 } from '../lib/fichiers.js';

// Espace partenaire : « Mes groupes » (pas de maquette web, même mise en page
// que W18–W20). La liste des groupes du coach, puis une discussion par groupe.
// Les groupes et leurs premiers messages sont inventés (marqués « Exemple »),
// comme les réponses du coach fictif. Les messages écrits ici restent dans ce
// navigateur (clé « bloom.serveur.messages »).

const RETOUR_ESPACE = { to: '/partenaire', label: 'Retour à l’espace partenaire' };
const DELAI_REPONSE_MS = 2500; // la réponse écrite à l'avance du coach fictif

// ---------- La liste des groupes ----------
export default function PartenaireGroupes() {
  useEntete({ surPhoto: true, surPhotoDesktop: true, retour: RETOUR_ESPACE, titre: 'Mes groupes' });
  const { compte } = useAuth();
  const { donnees: groupes } = useServeur(() => mesGroupes(compte), [compte?.id]);
  if (compte?.role !== 'partenaire') return <ReservePartenaire retour="/partenaire/groupes" />;

  return (
    <>
      <BandeauPage photo={`${V5}/photos/presentation-1.webp`} largeur="1046" hauteur="1688" cadrage="50% 45%" voile="vert" separateur="vert" className="bandeau-page--court" />
      <Apparition section className="page partenaire bande-calme bande-calme--vert">
        <MenuPartenaire compte={compte} />
        <div className="partenaire__contenu">
          <h1 className="partenaire__titre seulement-desktop">Mes groupes</h1>
          <p className="partenaire__intro">Les groupes que tu animes. Écris aux membres ici.</p>
          {groupes && groupes.length === 0 ? (
            <div className="givree partenaire__vide">
              <p className="givree__titre">Aucun groupe pour l’instant</p>
            </div>
          ) : null}
          <div className="groupes">
            {(groupes ?? []).map((g) => (
              <Link key={g.id} to={`/partenaire/groupes/${g.id}`} className="ligne groupe-ligne">
                <span className="ligne__pastille">
                  <Icone nom="avis" />
                </span>
                <span className="ligne__textes">
                  <span className="ligne__titre">{g.nom}</span>
                  <span className="ligne__sous-titre">
                    {g.membres} membres · {g.prive ? 'sur invitation' : 'ouvert à tous'}
                  </span>
                  {g.dernier ? <span className="groupe-ligne__dernier">{g.dernier}</span> : null}
                </span>
                {g.exemple ? <MentionExemple /> : null}
                <Icone nom="chevron" className="ligne__chevron" />
              </Link>
            ))}
          </div>
        </div>
      </Apparition>
    </>
  );
}

// ---------- La discussion d'un groupe ----------
export function PartenaireGroupe() {
  const { id } = useParams();
  const { compte } = useAuth();
  const { donnees: groupe, pret } = useServeur(() => lireGroupe(compte, id), [compte?.id, id]);
  useEntete({ surPhoto: true, surPhotoDesktop: true, retour: { to: '/partenaire/groupes', label: 'Retour à mes groupes' }, titre: groupe?.nom ?? 'Groupe' });
  if (compte?.role !== 'partenaire') return <ReservePartenaire retour={`/partenaire/groupes/${id}`} />;

  return (
    <>
      <BandeauPage photo={`${V5}/photos/presentation-1.webp`} largeur="1046" hauteur="1688" cadrage="50% 45%" voile="vert" separateur="vert" className="bandeau-page--court" />
      <Apparition section className="page partenaire bande-calme bande-calme--vert">
        <MenuPartenaire compte={compte} />
        <div className="partenaire__contenu">
          <Link to="/partenaire/groupes" className="bouton bouton--texte fiche__retour seulement-desktop">
            <Icone nom="retour" />
            Retour à mes groupes
          </Link>
          {pret && !groupe ? (
            <div className="givree partenaire__vide">
              <p className="givree__titre">Groupe introuvable</p>
              <p className="givree__texte">Ce groupe n’existe pas, ou tu n’en fais pas partie.</p>
            </div>
          ) : null}
          {groupe ? <Discussion groupe={groupe} compte={compte} /> : null}
        </div>
      </Apparition>
    </>
  );
}

function Discussion({ groupe, compte }) {
  const { donnees: messages, recharger } = useServeur(() => messagesDe(groupe.id), [groupe.id]);
  const [texte, setTexte] = useState('');
  const [erreur, setErreur] = useState('');
  const [attente, setAttente] = useState(false);
  const fil = useRef(null);
  const minuteur = useRef(null);

  // Le fil descend tout seul jusqu'au dernier message.
  const nombre = messages?.length ?? 0;
  useEffect(() => {
    if (fil.current) fil.current.scrollTop = fil.current.scrollHeight;
  }, [nombre]);
  // En quittant la page, la réponse prévue du coach fictif est annulée.
  useEffect(() => () => clearTimeout(minuteur.current), []);

  async function envoyer(e) {
    e.preventDefault();
    setAttente(true);
    setErreur('');
    try {
      await envoyerMessage(compte, groupe.id, texte);
      setTexte('');
      recharger();
      if (groupe.exemple) {
        clearTimeout(minuteur.current);
        minuteur.current = setTimeout(() => {
          reponseDuCoach(groupe.id);
          recharger();
        }, DELAI_REPONSE_MS);
      }
    } catch (err) {
      setErreur(err.message);
    }
    setAttente(false);
  }

  return (
    <section className="discussion" aria-label={`Discussion du groupe ${groupe.nom}`}>
      <div className="discussion__entete">
        <h1 className="partenaire__titre discussion__titre seulement-desktop">{groupe.nom}</h1>
        {groupe.exemple ? <MentionExemple /> : null}
      </div>
      <p className="partenaire__intro">
        {groupe.membres} membres · {groupe.prive ? 'sur invitation' : 'ouvert à tous'} · {groupe.description}
      </p>

      <ol className="discussion__fil" ref={fil} aria-live="polite" aria-busy={!messages}>
        {(messages ?? []).map((m) => (
          <Message key={m.id} message={m} moi={m.compte === compte.id} />
        ))}
      </ol>

      <form className="discussion__envoi" onSubmit={envoyer} noValidate>
        <label className="visually-hidden" htmlFor="message-groupe">
          Ton message au groupe
        </label>
        <input
          id="message-groupe"
          className="champ__saisie discussion__champ"
          placeholder="Écris au groupe…"
          autoComplete="off"
          maxLength={500}
          value={texte}
          onChange={(e) => setTexte(e.target.value)}
        />
        <button type="submit" className="bouton bouton--primaire" disabled={attente || !texte.trim()}>
          Envoyer
        </button>
      </form>
      {erreur ? (
        <p className="partenaire__erreur" role="alert">
          {erreur}
        </p>
      ) : null}
    </section>
  );
}

// Une proposition faite par un membre : une idée de sortie, pas un événement officiel.
function Proposition({ proposition }) {
  const partants = Number(proposition.partants) || 0;
  return (
    <div className="message__proposition">
      <p className="message__proposition-titre">Proposition · {proposition.titre}</p>
      <p className="ligne__sous-titre">
        {[proposition.ou, proposition.quand].filter((t) => typeof t === 'string' && t).join(' · ')}
        {partants ? ` · ${partants} partant${partants > 1 ? 's' : ''}` : ''}
      </p>
    </div>
  );
}

function Message({ message, moi }) {
  return (
    <li className={`message ${moi ? 'message--moi' : ''}`}>
      <p className="message__auteur">
        {moi ? 'Toi' : message.auteur}
        {message.coach ? ' · coach' : ''}
        {message.exemple ? <MentionExemple /> : null}
        <span className="message__moment">{momentLisible(message.le)}</span>
      </p>
      {message.proposition ? <Proposition proposition={message.proposition} /> : null}
      {message.texte ? <p className="message__texte">{message.texte}</p> : null}
    </li>
  );
}
