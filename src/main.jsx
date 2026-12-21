import { createRoot } from 'react-dom/client';
import './styles/painel.css';
import App from './App.jsx';

// Sem <StrictMode> de propósito: iniciarPainel() registra ouvintes no document e deve rodar uma única vez.
createRoot(document.getElementById('root')).render(<App />);
