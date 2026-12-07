import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
// Nunito auto-hébergée (paquet @fontsource, licence SIL OFL) : pas de Google Fonts.
import '@fontsource/nunito/400.css';
import '@fontsource/nunito/500.css';
import '@fontsource/nunito/600.css';
import '@fontsource/nunito/700.css';
import '@fontsource/nunito/800.css';
import './styles/tokens.css';
import './index.css';
import './motion.js'; // réglages des animations (et variables CSS associées)
import App from './App.jsx';
import { DataProvider } from './data/DataContext.jsx';
import { AuthProvider } from './auth/AuthContext.jsx';
import { EnteteProvider } from './components/EnteteContext.jsx';
import { appliquerAccessibilite, lirePreferences } from './lib/preferences.js';
import { preparerSession } from './auth/session.js';

// Le site est servi sous « /bloom-web/ » sur GitHub Pages et à la racine en
// local (vite.config.js) : le routeur part de cette adresse, sans le « / » final
// (sinon « …/bloom-web » sans barre ne serait reconnu par aucune page).
const BASE_ROUTEUR = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

// Réglages d'accessibilité mémorisés sur cet appareil (Paramètres et données).
appliquerAccessibilite(lirePreferences());

// La signature de la session gardée est vérifiée avant d'afficher le site
// (quelques millisecondes) : une session écrite à la main est jetée.
preparerSession().finally(() => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <BrowserRouter basename={BASE_ROUTEUR}>
        <AuthProvider>
          <DataProvider>
            <EnteteProvider>
              <App />
            </EnteteProvider>
          </DataProvider>
        </AuthProvider>
      </BrowserRouter>
    </StrictMode>,
  );
});
