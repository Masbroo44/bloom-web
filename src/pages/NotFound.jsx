import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
      <h1>Page introuvable</h1>
      <p>Cette page n’existe pas (ou plus).</p>
      <Link className="btn btn-primary" to="/">
        Retour à l’accueil
      </Link>
    </div>
  );
}
