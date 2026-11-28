import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import '@fontsource/lilita-one';
import '@fontsource/nunito/400.css';
import '@fontsource/nunito/600.css';
import '@fontsource/nunito/800.css';
import './styles.css';
import './mesa.css';
import './fx.css';
import './camino.css';
import './estilo.css';
import './campo.css';
import './sala.css';

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
