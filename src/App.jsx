import { lazy, Suspense, useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import FondTraits from './components/FondTraits.jsx';
import { DISTANCES, DUREES, doux, fonduGlisse } from './motion.js';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import NotFound from './pages/NotFound.jsx';
import './styles/layout.css';

// Pages chargées à la demande (la carte MapLibre pèse lourd) pour alléger la
// page d'accueil. CHARGEURS garde chaque import pour pouvoir les précharger ;
// `modules` retient ceux qui sont déjà arrivés.
const modules = {};
const importer = (cle, imp) => () => imp().then((m) => (modules[cle] = m));
const CHARGEURS = {
  explorer: importer('explorer', () => import('./pages/Explorer.jsx')),
  seSoigner: importer('seSoigner', () => import('./pages/SeSoigner.jsx')),
  donnees: importer('donnees', () => import('./pages/Dashboard.jsx')),
  activites: importer('activites', () => import('./pages/Activities.jsx')),
  activite: importer('activite', () => import('./pages/ActiviteDetail.jsx')),
  infos: importer('infos', () => import('./pages/Informations.jsx')),
  ficheLieu: importer('ficheLieu', () => import('./pages/FicheLieu.jsx')),
  itineraire: importer('itineraire', () => import('./pages/Itineraire.jsx')),
  ficheSoin: importer('ficheSoin', () => import('./pages/FicheSoin.jsx')),
  confidentialite: importer('confidentialite', () => import('./pages/Confidentialite.jsx')),
  creditsPhotos: importer('creditsPhotos', () => import('./pages/CreditsPhotos.jsx')),
  parametres: importer('parametres', () => import('./pages/Parametres.jsx')),
  partenaire: importer('partenaire', () => import('./pages/Partenaire.jsx')),
  groupes: importer('groupes', () => import('./pages/PartenaireGroupes.jsx')),
  admin: importer('admin', () => import('./pages/Admin.jsx')),
};

// Une page : si son module est déjà chargé, on l'affiche directement ; sinon
// React.lazy. (lazy « suspend » même un module déjà là, et React laisse alors
// la page vide ~300 ms : elle apparaîtrait d'un coup à la fin du fondu.)
function page(cle, nom = 'default') {
  const Paresseuse = lazy(() => CHARGEURS[cle]().then((m) => ({ default: m[nom] })));
  return function Page() {
    const Composant = modules[cle]?.[nom] ?? Paresseuse;
    return <Composant />;
  };
}

const Explorer = page('explorer');
const SeSoigner = page('seSoigner');
const Dashboard = page('donnees');
const Activities = page('activites');
const ActiviteDetail = page('activite');
const ActiviteReservee = page('activite', 'ActiviteReservee');
const Informations = page('infos');
const FicheLieu = page('ficheLieu');
const Itineraire = page('itineraire');
const FicheSoin = page('ficheSoin');
const Confidentialite = page('confidentialite');
const CreditsPhotos = page('creditsPhotos');
const Parametres = page('parametres');
const ParametresCompte = page('parametres', 'ParametresCompte');
const ParametresDonnees = page('parametres', 'ParametresDonnees');
const ParametresSupprimer = page('parametres', 'ParametresSupprimer');
const Partenaire = page('partenaire');
const PartenaireCreer = page('partenaire', 'PartenaireCreer');
const PartenaireEvenements = page('partenaire', 'PartenaireEvenements');
const PartenaireGroupes = page('groupes');
const PartenaireGroupe = page('groupes', 'PartenaireGroupe');
const Admin = page('admin');
const AdminEvenements = page('admin', 'AdminEvenements');
const AdminComptes = page('admin', 'AdminComptes');

// Une fois la première page affichée, on précharge toutes les autres quand le
// navigateur n'a rien à faire : au changement de page, plus rien à télécharger,
// donc plus de saccade ni d'écran « Chargement… » pendant le fondu.
function usePrechargementPages() {
  useEffect(() => {
    const precharger = () => Object.values(CHARGEURS).forEach((charger) => charger());
    if ('requestIdleCallback' in window) {
      const id = requestIdleCallback(precharger, { timeout: 3000 });
      return () => cancelIdleCallback(id);
    }
    const id = setTimeout(precharger, 1500); // Safari : pas de requestIdleCallback
    return () => clearTimeout(id);
  }, []);
}

// Si une page n'est pas encore là : un espace vide de la même hauteur (pas de
// texte qui clignote au milieu du fondu). Le message reste lu par les lecteurs d'écran.
function Loading() {
  return (
    <div className="route-loading" aria-busy="true">
      <span className="visually-hidden">Chargement…</span>
    </div>
  );
}

// Un lien avec ancre (ex. « Télécharger l'app » → /#application) descend
// jusqu'au bloc visé, une fois la nouvelle page affichée.
function useDefilementAncre() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) return undefined;
    const id = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 400);
    return () => clearTimeout(id);
  }, [pathname, hash]);
}

// Réglage « Réduire les animations » (Paramètres) : relu à chaque changement.
function useReduireAnimations() {
  const lire = () => document.documentElement.classList.contains('reduire-animations');
  const [reduire, setReduire] = useState(lire);
  useEffect(() => {
    const surChangement = () => setReduire(lire());
    window.addEventListener('bloom:preferences', surChangement);
    return () => window.removeEventListener('bloom:preferences', surChangement);
  }, []);
  return reduire;
}

export default function App() {
  const location = useLocation();
  const reduire = useReduireAnimations();
  const systemeReduit = useReducedMotion(); // prefers-reduced-motion
  useDefilementAncre();
  usePrechargementPages();

  // Transition entre pages : fondu lent + léger glissement vertical à l'arrivée.
  // La page qui part s'efface sans bouger. L'en-tête et le pied restent en place.
  const entree = fonduGlisse(DISTANCES.page, DUREES.pageEntree, 0, reduire || systemeReduit);

  return (
    // reducedMotion « user » : suit prefers-reduced-motion du système
    <MotionConfig reducedMotion={reduire ? 'always' : 'user'}>
      <div className="app-shell">
        <a className="skip-link" href="#contenu">
          Aller au contenu
        </a>
        <Header />
        {location.pathname !== '/' ? <FondTraits /> : null}
        <main id="contenu" className="app-main">
          {/* On remonte en haut une fois l'ancienne page effacée, sans saut visible */}
          <AnimatePresence mode="wait" onExitComplete={() => !location.hash && window.scrollTo(0, 0)}>
            <motion.div
              key={location.pathname}
              className="page-transition"
              initial={entree.initial}
              animate={entree.visible}
              exit={{ opacity: 0, transition: doux(DUREES.pageSortie) }}
            >
              <Suspense fallback={<Loading />}>
                <Routes location={location}>
                  <Route path="/" element={<Home />} />
                  <Route path="/explorer" element={<Explorer />} />
                  <Route path="/lieu/:id" element={<FicheLieu />} />
                  <Route path="/lieu/:id/itineraire" element={<Itineraire />} />
                  <Route path="/soin/:id" element={<FicheSoin />} />
                  <Route path="/soin/:id/itineraire" element={<Itineraire />} />
                  <Route path="/se-soigner" element={<SeSoigner />} />
                  {/* Les crédits et sources sont regroupés dans Infos */}
                  <Route path="/credits" element={<Navigate to="/infos#sources" replace />} />
                  <Route path="/activites" element={<Activities />} />
                  <Route path="/activites/:id" element={<ActiviteDetail />} />
                  <Route path="/activites/:id/reservee" element={<ActiviteReservee />} />
                  <Route path="/donnees" element={<Dashboard />} />
                  <Route path="/infos" element={<Informations />} />
                  <Route path="/confidentialite" element={<Confidentialite />} />
                  <Route path="/credits-photos" element={<CreditsPhotos />} />
                  <Route path="/parametres" element={<Parametres />} />
                  <Route path="/parametres/compte" element={<ParametresCompte />} />
                  <Route path="/parametres/donnees" element={<ParametresDonnees />} />
                  <Route path="/parametres/supprimer" element={<ParametresSupprimer />} />
                  <Route path="/partenaire" element={<Partenaire />} />
                  <Route path="/partenaire/creer" element={<PartenaireCreer />} />
                  <Route path="/partenaire/evenements" element={<PartenaireEvenements />} />
                  <Route path="/partenaire/groupes" element={<PartenaireGroupes />} />
                  <Route path="/partenaire/groupes/:id" element={<PartenaireGroupe />} />
                  <Route path="/admin" element={<Admin />} />
                  <Route path="/admin/evenements" element={<AdminEvenements />} />
                  <Route path="/admin/comptes" element={<AdminComptes />} />
                  <Route path="/connexion" element={<Login />} />
                  {/* Redirections depuis les anciens chemins V1 */}
                  <Route path="/tableau-de-bord" element={<Navigate to="/donnees" replace />} />
                  <Route path="/informations" element={<Navigate to="/infos" replace />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
