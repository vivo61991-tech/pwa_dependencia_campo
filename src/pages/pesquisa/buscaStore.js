import { useEffect, useReducer } from 'react';
import { flushSync } from 'react-dom';

// Aviso local da caixa de pesquisa: digitar filtra a lista de resultados SEM redesenhar a página inteira
// (como no original, onde só o #resBox era atualizado e o teclado não fechava).
const ouvintes = new Set();
// desenha na hora (flushSync): quem chama (focarBusca, Enter) já encontra a lista pronta, como no original
export const avisaBusca = () => flushSync(() => ouvintes.forEach(f => f()));
export function useBusca() {
  const [, forca] = useReducer(x => x + 1, 0);
  useEffect(() => { ouvintes.add(forca); return () => ouvintes.delete(forca); }, []);
}
