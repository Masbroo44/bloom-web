import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import MentionExemple from '../components/MentionExemple.jsx';
import { useEntete } from '../components/EnteteContext.jsx';
import { MOT_DE_PASSE_MINIMUM, connexionPossible } from '../auth/comptesDemo.js';
import { useAuth } from '../auth/useAuth.js';
import './login.css';
import Apparition from '../components/Apparition.jsx';
import BandeauPage from '../components/BandeauPage.jsx';
import { V5 } from '../lib/fichiers.js';

// Connexion V5 (Figma W22 desktop, M19 mobile) et création de compte.
// Le mot de passe est comparé dans le navigateur à une empreinte : il n'est ni
// envoyé ni gardé. Un compte créé ici est toujours un compte « utilisateur »
// (auth/comptesDemo.js). « ?retour=/activites/… » : la page où revenir après.
// Compte admin : après le mot de passe, un code à 6 chiffres (auth/totp.js).

// crypto.subtle n'existe que sur une adresse sécurisée
const ADRESSE = 'La connexion demande une adresse sécurisée (https ou localhost).';

// Seulement une page du site (« /activites/… »), jamais une autre adresse.
function pageDeRetour(texte) {
  return texte && texte.startsWith('/') && !texte.startsWith('//') && !texte.includes('\\') ? texte : null;
}

export default function Login() {
  const [parametres] = useSearchParams();
  const retour = pageDeRetour(parametres.get('retour'));
  const [mode, setMode] = useState('connexion'); // 'connexion' ou 'creation'
  const creation = mode === 'creation';
  useEntete({ surPhoto: true, surPhotoDesktop: true, retour: { to: retour ?? '/parametres', label: 'Retour' }, titre: creation ? 'Créer un compte' : 'Connexion' });
  const { compte, seConnecter, validerCode, annulerCode, creerCompte, seDeconnecter } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [pseudo, setPseudo] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [code, setCode] = useState('');
  const [codeDemande, setCodeDemande] = useState(false); // admin : le mot de passe est juste, il reste le code
  const [message, setMessage] = useState('');
  const [attente, setAttente] = useState(false);

  function changerMode(suivant) {
    setMode(suivant);
    setMessage('');
    setMotDePasse('');
  }

  function annuler() {
    annulerCode();
    setCodeDemande(false);
    setCode('');
    setMessage('');
  }

  async function envoyer(e) {
    e.preventDefault();
    if (!connexionPossible()) {
      setMessage(ADRESSE);
      return;
    }
    setAttente(true);
    try {
      if (codeDemande) {
        await validerCode(code);
        setCodeDemande(false);
        if (retour) navigate(retour, { replace: true });
      } else {
        const reponse = creation ? await creerCompte({ email, pseudo, motDePasse }) : await seConnecter(email, motDePasse);
        if (reponse.codeDemande) setCodeDemande(true);
        else if (retour) navigate(retour, { replace: true });
      }
      setMessage('');
    } catch (erreur) {
      setMessage(erreur.message);
      if (erreur.message.includes('reconnecte-toi') || erreur.message.startsWith('Trop d’essais')) setCodeDemande(false);
    }
    setMotDePasse(''); // le mot de passe ne reste pas en mémoire
    setCode('');
    setAttente(false);
  }

  return (
    <>
      <BandeauPage photo={`${V5}/photos/pret.webp`} largeur="1046" hauteur="1688" cadrage="50% 50%" voile="vert" separateur="vert">
        <h1 className="connexion__titre seulement-desktop">{creation ? 'Créer un compte' : 'Connexion'}</h1>
      </BandeauPage>
      <Apparition as="form" section className="page connexion bande-calme bande-calme--vert" onSubmit={envoyer} noValidate>
        <Link to={retour ?? '/parametres'} className="bouton bouton--texte fiche__retour seulement-desktop">
          <Icone nom="retour" />
          Retour
        </Link>
        <p className="connexion__intro">
          {creation ? 'Un compte gratuit pour t’inscrire aux activités.' : 'Connecte-toi pour t’inscrire aux activités.'}
        </p>

        <div className="givree">
          <p className="givree__titre">Ton compte reste dans ce navigateur</p>
          <p className="givree__texte">Rien n’est envoyé. Ton mot de passe n’est jamais gardé, seulement son empreinte.</p>
        </div>

        {compte ? (
          <Connecte compte={compte} onDeconnecter={seDeconnecter} />
        ) : codeDemande ? (
          <>
            <p className="connexion__note">Compte administrateur : ouvre ton application d’authentification et tape le code à 6 chiffres.</p>
            <Champ
              id="connexion-code"
              label="Code à 6 chiffres"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="123456"
              valeur={code}
              onChange={(texte) => setCode(texte.replace(/\D/g, ''))}
            />
            {message ? (
              <p className="connexion__message" role="alert">
                {message}
              </p>
            ) : null}
            <div className="connexion__actions">
              <button type="submit" className="bouton bouton--primaire" disabled={attente}>
                Valider le code
              </button>
              <button type="button" className="bouton bouton--contour" onClick={annuler}>
                Annuler
              </button>
            </div>
          </>
        ) : (
          <>
            <Champ id="connexion-email" label="E-mail" type="email" autoComplete="username" placeholder="ton.adresse@exemple.fr" valeur={email} onChange={setEmail} />
            {creation ? (
              <Champ id="connexion-pseudo" label="Pseudo" autoComplete="nickname" placeholder="Ton prénom ou un surnom" valeur={pseudo} onChange={setPseudo} maxLength={30} />
            ) : null}
            <Champ
              id="connexion-mdp"
              label="Mot de passe"
              type="password"
              autoComplete={creation ? 'new-password' : 'current-password'}
              placeholder={creation ? `${MOT_DE_PASSE_MINIMUM} caractères minimum` : 'Ton mot de passe'}
              valeur={motDePasse}
              onChange={setMotDePasse}
            />
            {creation ? <p className="connexion__note">Seul ton pseudo est visible par l’organisateur d’une activité.</p> : null}

            {message ? (
              <p className="connexion__message" role="alert">
                {message}
              </p>
            ) : null}

            <div className="connexion__actions">
              <button type="submit" className="bouton bouton--primaire" disabled={attente}>
                {creation ? 'Créer mon compte' : 'Se connecter'}
              </button>
              <button type="button" className="bouton bouton--contour" onClick={() => changerMode(creation ? 'connexion' : 'creation')}>
                {creation ? 'J’ai déjà un compte' : 'Créer un compte'}
              </button>
            </div>
          </>
        )}

        <div className="connexion__sans-compte">
          <Link to="/" className="bouton bouton--texte">
            Continuer sans compte
          </Link>
          <p>La carte, la recherche et les données restent accessibles sans compte.</p>
        </div>
      </Apparition>
    </>
  );
}

function Champ({ id, label, valeur, onChange, ...props }) {
  return (
    <div className="champ">
      <label className="champ__label" htmlFor={id}>
        {label}
      </label>
      <input id={id} className="champ__saisie" value={valeur} onChange={(e) => onChange(e.target.value)} {...props} />
    </div>
  );
}

// Déjà connecté : on le dit, on ouvre l'espace du compte, et on peut se déconnecter.
function Connecte({ compte, onDeconnecter }) {
  const espace = {
    partenaire: { to: '/partenaire', label: 'Ouvrir l’espace partenaire' },
    admin: { to: '/admin', label: 'Ouvrir l’espace admin' },
  }[compte.role] ?? { to: '/activites', label: 'Voir les activités' };
  return (
    <>
      <p className="connexion__message" role="status">
        {compte.demo
          ? `Tu es connecté avec le compte de démonstration « ${compte.nom} ».`
          : `Tu es connecté avec ton compte « ${compte.nom} ».`}
        {compte.exemple ? <> <MentionExemple /></> : null}
      </p>
      <div className="connexion__actions">
        <Link to={espace.to} className="bouton bouton--primaire">
          {espace.label}
        </Link>
        <button type="button" className="bouton bouton--contour" onClick={onDeconnecter}>
          <Icone nom="deconnexion" />
          Se déconnecter
        </button>
      </div>
    </>
  );
}
