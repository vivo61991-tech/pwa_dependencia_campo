import { Fragment, useLayoutEffect } from 'react';
import { S, D } from '../domain/estado.js';
import { estado } from '../domain/render.js';
import { anim, usarStore } from '../store.js';
import { mostrarPagina } from '../iniciar.js';
import Carregando from '../components/Carregando.jsx';
import SemDados from '../components/SemDados.jsx';
import Painel from './painel/Painel.jsx';
import Localidade from './localidade/Localidade.jsx';
import Pesquisa from './pesquisa/Pesquisa.jsx';

// As 3 telas, uma por rota: /painel → Painel · /localidade → Localidade · /pesquisa → Pesquisa.
const TELAS = { painel: Painel, mapa: Localidade, pesq: Pesquisa };

// <main id="main"> das 3 rotas. O mesmo componente atende as 3 rotas (o <main> não é recriado ao trocar de tela);
// a rota (pg) só diz qual tela deve estar aberta, e quem decide o que aparece é S.pg, como no original.
//   · antes da 1ª carga: cartão "Carregando os dados…" · sem dados: problema + "Tentar de novo"
//   · com dados: a tela de S.pg. A classe "anima" e a key repetem as animações de CSS (os elementos nascem de novo,
//     como nascem no innerHTML do original).
export default function Tela({ pg }) {
  usarStore();
  useLayoutEffect(() => { mostrarPagina(pg); }, [pg]);
  let corpo;
  if (!estado.renderizado) corpo = <Carregando />;
  else if (!D) corpo = <SemDados />;
  else { const Conteudo = TELAS[S.pg]; corpo = <Fragment key={anim.chave}><Conteudo /></Fragment>; }
  return <main className={'wrap' + (D && anim.ligada ? ' anima' : '')} id="main">{corpo}</main>;
}
