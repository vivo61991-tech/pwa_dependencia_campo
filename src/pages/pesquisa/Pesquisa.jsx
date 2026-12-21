import { S, P, medianas, comEsc } from '../../domain/estado.js';
import CaixaPesquisa from './CaixaPesquisa.jsx';
import ResumoPesquisa from './ResumoPesquisa.jsx';
import EvolucaoPesquisa from './EvolucaoPesquisa.jsx';
import AnalisePesquisa from './AnalisePesquisa.jsx';
import CalorCalendario from './CalorCalendario.jsx';
import Rodape from '../../components/Rodape.jsx';

// Conteúdo da página /pesquisa
export default function Pesquisa() {
  const meds = comEsc(S.pq, () => medianas(P, S.pq));
  return (
    <>
      <CaixaPesquisa />
      <ResumoPesquisa e={S.pq} meds={meds} />
      <EvolucaoPesquisa e={S.pq} meds={meds} />
      <AnalisePesquisa e={S.pq} meds={meds} />
      <CalorCalendario e={S.pq} meds={meds} />
      <Rodape />
    </>
  );
}
