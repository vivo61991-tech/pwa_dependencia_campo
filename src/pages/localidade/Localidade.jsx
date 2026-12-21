import { S } from '../../domain/estado.js';
import CartaoMapa from './CartaoMapa.jsx';
import ListaRegionais from '../../components/ListaRegionais.jsx';
import Rodape from '../../components/Rodape.jsx';
import { corDe } from './cores.js';

// Conteúdo da página /localidade
export default function Localidade() {
  return (
    <>
      <CartaoMapa />
      <ListaRegionais
        modo={S.mapModo}
        selAtual={S.mapSel}
        cores={corDe(S.mapModo)}
        dica={'O mapa e a lista filtram um ao outro: toque num nome aqui, numa sigla ou num círculo do mapa · seta abre ' + (S.mapModo === 'R' ? 'os clusters' : 'as cidades')}
        foco={S.mapSel}
      />
      <Rodape />
    </>
  );
}
