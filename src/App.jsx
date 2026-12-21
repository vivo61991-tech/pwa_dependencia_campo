import { useEffect, useLayoutEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Cabecalho from './components/Cabecalho.jsx';
import SeletorPeriodo from './components/SeletorPeriodo.jsx';
import NavInferior from './components/NavInferior.jsx';
import BotaoCompartilhar from './components/BotaoCompartilhar.jsx';
import Toast from './components/Toast.jsx';
import Tela from './pages/Tela.jsx';
import Popups from './popups/Popups.jsx';
import { iniciarPainel } from './iniciar.js';
import { S } from './domain/estado.js';
import { estado } from './domain/render.js';
import { usarStore } from './store.js';
import { pgDe, caminhoDe } from './rotas.js';

let iniciado = false;

function Casca() {
  const loc = useLocation();
  const navegar = useNavigate();
  const ref = useRef({ loc, navegar });
  ref.current = { loc, navegar };
  usarStore();

  // A página aberta vira classe do body (pg-painel, pg-mapa, pg-pesq).
  useLayoutEffect(() => {
    if (!estado.renderizado) return;

    document.body.classList.remove('pg-painel', 'pg-mapa', 'pg-pesq');
    document.body.classList.add('pg-' + S.pg);
  });

  // O painel precisa do DOM já montado.
  // Quando o painel troca de página, a rota acompanha sem criar
  // uma nova entrada no histórico.
  useEffect(() => {
    if (iniciado) return;
    iniciado = true;

    iniciarPainel({
      pagina: pgDe(ref.current.loc.pathname),
      aoMudarPagina: pg => {
        const alvo = caminhoDe(pg);

        if (ref.current.loc.pathname !== alvo) {
          ref.current.navegar(alvo, { replace: true });
        }
      },
    });
  }, []);

  return (
    <>
      <Cabecalho />
      <SeletorPeriodo />

      <Routes>
        <Route path="/painel" element={<Tela pg="painel" />} />
        <Route path="/localidade" element={<Tela pg="mapa" />} />
        <Route path="/pesquisa" element={<Tela pg="pesq" />} />
        <Route path="*" element={<Navigate to="/painel" replace />} />
      </Routes>

      <NavInferior />
      <BotaoCompartilhar />
      <Toast />
      <Popups />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Casca />
    </BrowserRouter>
  );
}