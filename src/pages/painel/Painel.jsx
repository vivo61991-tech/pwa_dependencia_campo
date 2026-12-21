import { S, P, FIL, medianas, comEsc } from '../../domain/estado.js';
import { janela } from '../../domain/render.js';
import FaixaDados from './FaixaDados.jsx';
import CartaoPrincipal from './CartaoPrincipal.jsx';
import CartaoGrupos from './CartaoGrupos.jsx';
import TabelaPeriodos from './TabelaPeriodos.jsx';
import ListaRegionais from '../../components/ListaRegionais.jsx';
import Rodape from '../../components/Rodape.jsx';

// Conteúdo da página /painel
export default function Painel() {
  const { ini, k } = janela;
  const meds = comEsc(S.esc, () => medianas(P, S.esc));
  return (
    <>
      <FaixaDados />
      <CartaoPrincipal ini={ini} k={k} meds={meds} e={S.esc} acaoFiltro="semesc" f={FIL} />
      <CartaoGrupos />
      <ListaRegionais modo="R" selAtual={S.esc} dica="Toque no nome para ver a regional ou o cluster no painel inteiro · seta abre os clusters" />
      <TabelaPeriodos ini={ini} k={k} meds={meds} f={FIL} />
      <Rodape />
    </>
  );
}
