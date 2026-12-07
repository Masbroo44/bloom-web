import { useState } from 'react';
import Icone from '../Icone.jsx';

// Bouton d'une action définitive (supprimer) : un premier appui demande de
// confirmer, juste à côté. `onConfirmer` est une fonction async.
export default function Confirmer({ label, question, oui = 'Oui, supprimer', onConfirmer }) {
  const [etape, setEtape] = useState('repos'); // repos, question, attente
  const [erreur, setErreur] = useState('');

  async function confirmer() {
    setEtape('attente');
    setErreur('');
    try {
      await onConfirmer();
    } catch (e) {
      setErreur(e.message);
      setEtape('question');
    }
  }

  if (etape === 'repos') {
    return (
      <button type="button" className="bouton bouton--texte bouton--petit" onClick={() => setEtape('question')}>
        <Icone nom="poubelle" taille={20} />
        {label}
      </button>
    );
  }
  return (
    <div className="confirmer" role="group" aria-label={question}>
      <p className="confirmer__question">{question}</p>
      <button type="button" className="bouton bouton--primaire bouton--petit" disabled={etape === 'attente'} onClick={confirmer}>
        {oui}
      </button>
      <button type="button" className="bouton bouton--texte bouton--petit" onClick={() => setEtape('repos')}>
        Annuler
      </button>
      {erreur ? (
        <p className="confirmer__question" role="alert">
          {erreur}
        </p>
      ) : null}
    </div>
  );
}
