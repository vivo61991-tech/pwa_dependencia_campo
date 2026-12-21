// Carga dos dados: cópia local (IndexedDB) e data.txt. app.js linhas 450-481.
// 4.0.1: se o servidor diz (ETag/Last-Modified) que o data.txt é o mesmo da cópia que já está na tela, não relê, não reprocessa e não regrava.
import { fmtDT } from '../utils/formatacao.js';
import { processar, salvar, carregar } from '../utils/dados.js';
import { S, D, info, prob, setD, setInfo, setProb } from './estado.js';
import { render } from './render.js';
import { FORMATO } from '../utils/regras.js';
// ---------------- Carga ----------------
// ETag (ou Last-Modified) do data.txt que gerou os dados que estão na tela e na cópia do aparelho; null = desconhecido
let etagGuardado = null;
export async function iniciar() {
  try {
    const s = await carregar();
    if (s && s.dados && s.dados.formato === FORMATO) { etagGuardado = s.etag || null; setD(s.dados); setInfo({ origem: 'cópia', quando: s.recebidoEm }); render(true); }
  } catch (e) { setProb({ tipo: 'bad', titulo: 'Erro ao ler a cópia do aparelho', itens: [e.message] }); }
  await buscar();
}
export async function buscar() {
  let texto, etag = null;
  try {
    // 'no-cache': o navegador pergunta ao servidor se mudou (304 = mesmo arquivo), sem precisar do "?t=" que burlava qualquer cache
    const r = await fetch('data.txt', { cache: 'no-cache' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    etag = r.headers.get('ETag') || r.headers.get('Last-Modified');
    if (etag && D && etag === etagGuardado) {
      // mesmo arquivo da cópia: o resultado seria idêntico (mesmos dados, mesmos avisos), então só atualiza o rótulo e sai
      if (r.body) r.body.cancel().catch(() => {}); // não precisa do corpo: encerra a transferência
      setProb(D.avisos && D.avisos.length ? { tipo: 'warn', titulo: 'Dados com avisos', itens: D.avisos } : null);
      setInfo({ origem: 'publicado', quando: Date.now() });
      render(false); return;
    }
    texto = await r.text();
  } catch (e) {
    setProb({ tipo: D ? 'warn' : 'bad', titulo: 'Sem conexão com o data.txt', itens: [D ? `Mostrando a última cópia válida do aparelho (${fmtDT(info.quando)}).` : `Não foi possível baixar o data.txt (${e.message}) e ainda não há cópia no aparelho.`] });
    render(!D); return;
  }
  const res = processar(texto);
  if (!res.ok) {
    setProb({ tipo: 'bad', titulo: 'Arquivo publicado com erros: ignorado', itens: [(D ? 'Mostrando os últimos dados válidos.' : 'Ainda não há dados válidos no aparelho.'), ...res.erros] });
    S.faixa = true; render(false); return;
  }
  const agora = Date.now();
  setProb(res.avisos.length ? { tipo: 'warn', titulo: 'Dados com avisos', itens: res.avisos } : null);
  try { await salvar({ id: 'atual', recebidoEm: agora, dados: res.dados, etag }); etagGuardado = etag; }
  catch (e) { setProb({ tipo: 'bad', titulo: 'Dados NÃO salvos no aparelho', itens: [`Os dados foram lidos, mas a gravação falhou (${e.message}). Sem internet, o painel não abrirá estes dados.`] }); S.faixa = true; }
  if (etagGuardado !== etag) etagGuardado = null; // não gravou: na próxima vez, reprocessa
  const novo = !D || D.dataRef !== res.dados.dataRef || D.linhas !== res.dados.linhas || JSON.stringify(D.per) !== JSON.stringify(res.dados.per);
  setD(res.dados); setInfo({ origem: 'publicado', quando: agora });
  if (novo) { S.sel = null; S.fim = null; S.mapFit = true; }
  render(novo);
}
