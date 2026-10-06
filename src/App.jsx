import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Header from './components/Header.jsx';
import BottomNav from './components/BottomNav.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import NotFound from './pages/NotFound.jsx';
import './styles/layout.css';

// Routes lourdes chargées à la demande (MapLibre, Chart.js) pour alléger la page
// d'accueil : la carte et les graphiques ne sont téléchargés que si on y va.
const Explorer = lazy(() => import('./pages/Explorer.jsx'));
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const Activities = lazy(() => import('./pages/Activities.jsx'));
const ActivityDetail = lazy(() => import('./pages/ActivityDetail.jsx'));

function Loading() {
  return <div className="route-loading">Chargement…</div>;
}

export default function App() {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#contenu">
        Aller au contenu
      </a>
      <Header />
      <main id="contenu" className="app-main">
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/explorer" element={<Explorer />} />
            <Route path="/tableau-de-bord" element={<Dashboard />} />
            <Route path="/activites" element={<Activities />} />
            <Route path="/activites/:id" element={<ActivityDetail />} />
            <Route path="/connexion" element={<Login />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <BottomNav />
    </div>
  );
}
