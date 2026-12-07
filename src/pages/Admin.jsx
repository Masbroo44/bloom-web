import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import MentionExemple from '../components/MentionExemple.jsx';
import Chiffre from '../components/espace/Chiffre.jsx';
import Confirmer from '../components/espace/Confirmer.jsx';
import EspaceReserve from '../components/espace/EspaceReserve.jsx';
import MenuEspace from '../components/espace/MenuEspace.jsx';
import { useEntete } from '../components/EnteteContext.jsx';
import { useAuth } from '../auth/useAuth.js';
import { supprimerCompte, suspendreCompte, tousLesComptes } from '../auth/comptesDemo.js';
import {
  listerEvenements,
  masquerEvenement,
  nombreInscriptions,
  signalementsDe,
  supprimerEvenement,
  tousLesSignalements,
  useServeur,
} from '../demo/serveur.js';
import { dateCourte, heureLisible, jourLisible } from '../lib/dates.js';
import './partenaire.css';
import './admin.css';
import Apparition from '../components/Apparition.jsx';
import BandeauPage from '../components/BandeauPage.jsx';
import { V5 } from '../lib/fichiers.js';

// Espace admin (pas de maquette : même mise en page que l'espace partenaire,
// menu à gauche et contenu). L'équipe BLOOM modère les événements (masquer,
// remontrer, supprimer, voir les signalements) et les comptes créés dans ce
// navigateur (suspendre, réactiver, supprimer). Les comptes de démonstration
// sont en lecture seule. Réservé au compte admin de démonstration : contrôle
// fait dans le navigateur, il sert la démonstration. La double
// authentification des admins est prévue avec le serveur (references/auth-prevue.md).

const LIENS = [
  { to: '/admin', end: true, icone: 'graphique', label: 'Tableau de bord' },
  { to: '/admin/evenements', icone: 'calendrier', label: 'Événements' },
  { to: '/admin/comptes', icone: 'utilisateur', label: 'Comptes' },
];
const RETOUR = { to: '/admin', label: 'Retour à l’espace admin' };
const ROLES = { utilisateur: 'Utilisateur', partenaire: 'Coach partenaire', admin: 'Administrateur' };

function MenuAdmin({ compte }) {
  return <MenuEspace titre="Espace admin" liens={LIENS} pied={`Compte de démonstration · ${compte.nom}`} />;
}

function ReserveAdmin({ retour }) {
  return (
    <EspaceReserve
      titre="Espace admin"
      texte="Espace réservé à l’équipe BLOOM. Connecte-toi avec le compte admin de démonstration."
      retour={retour}
    />
  );
}

const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

// ---------- Tableau de bord ----------
export default function Admin() {
  useEntete({ surPhoto: true, surPhotoDesktop: true });
  const { compte } = useAuth();
  const { donnees: evenements } = useServeur(() => listerEvenements({ masques: true }), []);
  if (compte?.role !== 'admin') return <ReserveAdmin retour="/admin" />;

  const comptes = tousLesComptes();
  const signalements = tousLesSignalements();
  const signales = (evenements ?? []).filter((e) => signalementsDe(e.id).length > 0);
  const exemples = (evenements ?? []).filter((e) => e.exemple).length;
  const masques = (evenements ?? []).filter((e) => e.masque).length;

  return (
    <>
      <BandeauPage photo={`${V5}/photos/aucun-lieu.webp`} largeur="1074" hauteur="900" cadrage="50% 50%" voile="vert" separateur="vert" className="bandeau-page--court" />
      <Apparition section className="page partenaire bande-calme bande-calme--vert">
        <MenuAdmin compte={compte} />
        <div className="partenaire__contenu">
          <h1 className="partenaire__titre">Espace admin</h1>
          <p className="partenaire__intro">La modération des événements et des comptes de ce navigateur.</p>

          <div className="chiffres chiffres--quatre" aria-busy={!evenements}>
            <Chiffre
              label="Événements"
              valeur={evenements ? evenements.length : '–'}
              precision={evenements ? `dont ${pluriel(exemples, 'exemple')} · ${pluriel(masques, 'masqué')}` : ''}
            />
            <Chiffre label="Inscriptions" valeur={nombreInscriptions()} precision="faites dans ce navigateur" />
            <Chiffre
              label="Comptes"
              valeur={comptes.length}
              precision={`dont ${comptes.filter((c) => c.demo).length} de démonstration`}
            />
            <Chiffre label="Signalements" valeur={signalements.length} />
          </div>

          <div className="partenaire__actions">
            <Link to="/admin/evenements" className="bouton bouton--primaire">
              Gérer les événements
            </Link>
            <Link to="/admin/comptes" className="bouton bouton--contour">
              Gérer les comptes
            </Link>
          </div>

          <h2 className="partenaire__intertitre">Événements signalés</h2>
          {evenements && signales.length === 0 ? (
            <div className="givree partenaire__vide">
              <p className="givree__texte">Aucun signalement.</p>
            </div>
          ) : null}
          {signales.map((e) => (
            <Link key={e.id} to="/admin/evenements?filtre=signales" className="ligne">
              <span className="ligne__pastille">
                <Icone nom="bouclier" />
              </span>
              <span className="ligne__textes">
                <span className="ligne__titre">{e.titre}</span>
                <span className="ligne__sous-titre">
                  {pluriel(signalementsDe(e.id).length, 'signalement')}
                  {e.masque ? ' · masqué' : ''}
                </span>
              </span>
              {e.exemple ? <MentionExemple /> : null}
              <Icone nom="chevron" className="ligne__chevron" />
            </Link>
          ))}
        </div>
      </Apparition>
    </>
  );
}

// ---------- Événements ----------
const FILTRES = [
  { cle: 'tous', label: 'Tous' },
  { cle: 'signales', label: 'Signalés' },
  { cle: 'masques', label: 'Masqués' },
];

export function AdminEvenements() {
  useEntete({ surPhoto: true, surPhotoDesktop: true, retour: RETOUR, titre: 'Événements' });
  const { compte } = useAuth();
  const [parametres, setParametres] = useSearchParams();
  const filtre = parametres.get('filtre') ?? 'tous';
  const choisirFiltre = (cle) => setParametres(cle === 'tous' ? {} : { filtre: cle }, { replace: true });
  const { donnees: evenements, recharger } = useServeur(() => listerEvenements({ masques: true }), []);
  if (compte?.role !== 'admin') return <ReserveAdmin retour="/admin/evenements" />;

  const visibles = (evenements ?? []).filter((e) => {
    if (filtre === 'signales') return signalementsDe(e.id).length > 0;
    if (filtre === 'masques') return e.masque;
    return true;
  });

  return (
    <>
      <BandeauPage photo={`${V5}/photos/aucun-lieu.webp`} largeur="1074" hauteur="900" cadrage="50% 50%" voile="vert" separateur="vert" className="bandeau-page--court" />
      <Apparition section className="page partenaire bande-calme bande-calme--vert">
        <MenuAdmin compte={compte} />
        <div className="partenaire__contenu">
          <h1 className="partenaire__titre seulement-desktop">Événements</h1>
          <p className="partenaire__intro">Un événement masqué disparaît d’Activités. Il reste ici, et tu peux le remontrer.</p>
          <div className="admin__filtres" role="group" aria-label="Filtrer les événements">
            {FILTRES.map((f) => (
              <button key={f.cle} type="button" className="bulle bulle--petite" aria-pressed={filtre === f.cle} onClick={() => choisirFiltre(f.cle)}>
                {f.label}
              </button>
            ))}
          </div>
          {evenements && visibles.length === 0 ? (
            <div className="givree partenaire__vide">
              <p className="givree__texte">Aucun événement ici.</p>
            </div>
          ) : null}
          {visibles.map((e) => (
            <EvenementAdmin key={e.id} evenement={e} compte={compte} onChange={recharger} />
          ))}
        </div>
      </Apparition>
    </>
  );
}

function EvenementAdmin({ evenement: e, compte, onChange }) {
  const [attente, setAttente] = useState(false);
  const signalements = signalementsDe(e.id);

  async function basculerMasque() {
    setAttente(true);
    await masquerEvenement(compte, e.id, !e.masque).catch(() => {});
    setAttente(false);
    onChange();
  }

  return (
    <article className={`admin-ligne ${e.masque ? 'admin-ligne--masque' : ''}`}>
      <div className="admin-ligne__haut">
        <p className="ligne__titre">{e.titre}</p>
        {e.exemple ? <MentionExemple /> : null}
        {e.masque ? <span className="etiquette etiquette--clair">Masqué</span> : null}
      </div>
      <p className="ligne__sous-titre">
        {jourLisible(e.date)} · {heureLisible(e.heure)} · {e.lieuNom} · par {e.organisateurNom} · {e.inscrits}/{e.places} inscrits
      </p>
      {signalements.length > 0 ? (
        <p className="admin-ligne__signalements">
          <Icone nom="bouclier" taille={20} />
          {pluriel(signalements.length, 'signalement')} · le dernier le {dateCourte(signalements.at(-1).jour)}
        </p>
      ) : null}
      <div className="admin-ligne__actions">
        <Link to={`/activites/${e.id}`} className="bouton bouton--texte bouton--petit">
          Voir
        </Link>
        <button type="button" className="bouton bouton--contour bouton--petit" disabled={attente} onClick={basculerMasque}>
          {e.masque ? 'Remontrer' : 'Masquer'}
        </button>
        <Confirmer
          label="Supprimer"
          question="Supprimer cet événement ? Les inscriptions seront annulées."
          onConfirmer={async () => {
            await supprimerEvenement(compte, e.id);
            onChange();
          }}
        />
      </div>
    </article>
  );
}

// ---------- Comptes ----------
export function AdminComptes() {
  useEntete({ surPhoto: true, surPhotoDesktop: true, retour: RETOUR, titre: 'Comptes' });
  const { compte } = useAuth();
  const [comptes, setComptes] = useState(tousLesComptes);
  if (compte?.role !== 'admin') return <ReserveAdmin retour="/admin/comptes" />;

  const relire = () => setComptes(tousLesComptes());
  const demo = comptes.filter((c) => c.demo);
  const crees = comptes.filter((c) => c.cree);

  return (
    <>
      <BandeauPage photo={`${V5}/photos/aucun-lieu.webp`} largeur="1074" hauteur="900" cadrage="50% 50%" voile="vert" separateur="vert" className="bandeau-page--court" />
      <Apparition section className="page partenaire bande-calme bande-calme--vert">
        <MenuAdmin compte={compte} />
        <div className="partenaire__contenu">
          <h1 className="partenaire__titre seulement-desktop">Comptes</h1>
          <p className="partenaire__intro">Les comptes créés dans ce navigateur sont toujours des comptes utilisateur.</p>

          <h2 className="partenaire__intertitre">Comptes de démonstration</h2>
          {demo.map((c) => (
            <article key={c.id} className="admin-ligne">
              <div className="admin-ligne__haut">
                <p className="ligne__titre">{c.nom}</p>
                {c.exemple ? <MentionExemple /> : null}
                <span className="etiquette etiquette--clair">{ROLES[c.role]}</span>
              </div>
              <p className="ligne__sous-titre">{c.email} · lecture seule</p>
            </article>
          ))}

          <h2 className="partenaire__intertitre">Comptes créés dans ce navigateur</h2>
          {crees.length === 0 ? (
            <div className="givree partenaire__vide">
              <p className="givree__texte">Aucun compte créé dans ce navigateur.</p>
            </div>
          ) : null}
          {crees.map((c) => (
            <CompteCree key={c.id} cible={c} compte={compte} onChange={relire} />
          ))}
        </div>
      </Apparition>
    </>
  );
}

function CompteCree({ cible, compte, onChange }) {
  const [attente, setAttente] = useState(false);

  async function basculer() {
    setAttente(true);
    await suspendreCompte(compte, cible.id, !cible.suspendu).catch(() => {});
    setAttente(false);
    onChange();
  }

  return (
    <article className={`admin-ligne ${cible.suspendu ? 'admin-ligne--masque' : ''}`}>
      <div className="admin-ligne__haut">
        <p className="ligne__titre">{cible.nom}</p>
        <span className="etiquette etiquette--clair">{cible.suspendu ? 'Suspendu' : 'Actif'}</span>
      </div>
      <p className="ligne__sous-titre">
        {cible.email}
        {cible.creeLe ? ` · créé le ${dateCourte(cible.creeLe)}` : ''}
      </p>
      <div className="admin-ligne__actions">
        <button type="button" className="bouton bouton--contour bouton--petit" disabled={attente} onClick={basculer}>
          {cible.suspendu ? 'Réactiver' : 'Suspendre'}
        </button>
        <Confirmer
          label="Supprimer"
          question="Supprimer ce compte ? Ses inscriptions seront annulées."
          onConfirmer={async () => {
            await supprimerCompte(compte, cible.id);
            onChange();
          }}
        />
      </div>
    </article>
  );
}
