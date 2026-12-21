// Dados dos 6 cartões de análise (app.js linhas 1226-1284). O cartão em si está em AnalisePesquisa.jsx;
// o resultado completo fica em AN, que o pop-up de cada cartão lê.
import { S, P, DIM, SEP, valor, dcDe, sta, mediana, comEsc, nomeDe, rotuloCurto } from '../../domain/estado.js';
import { ATENCAO, SEM_REGIONAL } from '../../utils/regras.js';
import { MES, WDP, esc, fmtInt, pct, n1, pp } from '../../utils/formatacao.js';
import { UN, curto } from './rotulos.js';
import { filhosNo, tipoFilho, rotFilho, TIT_FILHO } from './hierarquia.js';

export let AN = null;
export function calcularAnalise(e, meds) {
  const ate = S.sel;
  const { hist, curV } = comEsc(e, () => ({
    hist: P.slice(0, ate + 1).map((p, i) => ({ p, i, dc: dcDe(valor(p)) })).filter(x => x.dc != null),
    curV: valor(P[ate]),
  }));
  const [u1, uN] = UN(), cards = [];
  const card = (st, tit, val, sub, id) => cards.push({ st, tit, val, sub, id }); 
  if (!hist.length) return null;
  AN = { e, meds, hist, ate, cur: curV };   // guardado para o pop-up de cada cartão
  // 1) maior pico e 2) menor dependência
  const mx = hist.reduce((a, b) => b.dc > a.dc ? b : a), mn = hist.reduce((a, b) => b.dc < a.dc ? b : a);
  card(sta(mx.dc, meds[mx.i]), 'Maior pico', pct(mx.dc), `${esc(curto(mx.p))}${meds[mx.i] != null ? ` · ${mx.dc > meds[mx.i] ? '+' : ''}${n1(mx.dc - meds[mx.i])} p.p. da mediana` : ''}`, 'pico');
  card(sta(mn.dc, meds[mn.i]), 'Menor dependência', pct(mn.dc), esc(curto(mn.p)), 'min');
  Object.assign(AN, { mx, mn });
  // 3) tendência: inclinação dos últimos 7 (mínimos quadrados), em p.p. por período
  const ult = hist.slice(-7);
  let incl = 0;
  if (ult.length >= 3) { const xs = ult.map((_, j) => j), mxs = (ult.length - 1) / 2, my = ult.reduce((s, x) => s + x.dc, 0) / ult.length; incl = xs.reduce((s, xx, j) => s + (xx - mxs) * (ult[j].dc - my), 0) / xs.reduce((s, xx) => s + (xx - mxs) ** 2, 0); }
  const ip = Math.round(incl * 1000) / 10, tst = ip >= .3 ? 'bad' : ip >= .1 ? 'warn' : 'ok';
  card(tst, 'Tendência', ip >= .1 ? '▲ Subindo' : ip <= -.1 ? '▼ Caindo' : '● Estável', ult.length >= 3 ? `${ip > 0 ? '+' : ip < 0 ? '−' : ''}${Math.abs(ip).toLocaleString('pt-BR', { maximumFractionDigits: 1, minimumFractionDigits: 1 })} p.p. por ${u1} (últimos ${ult.length} ${uN})` : `poucos ${uN} para medir`, 'tend');
  Object.assign(AN, { ult, incl, ip, tst });
  // 4) frequência de alerta nos últimos 7
  const sts = ult.map(x => sta(x.dc, meds[x.i])), nb = sts.filter(x => x === 'bad').length, nw = sts.filter(x => x === 'warn').length;
  card(nb >= 3 ? 'bad' : nb >= 1 || nw >= 3 ? 'warn' : 'ok', 'Alertas recentes', nb + nw === 0 ? 'Nenhum' : `${nb} crít. · ${nw} atenção`, `nos últimos ${ult.length} ${uN}`, 'alert');
  Object.assign(AN, { sts, nb, nw });
  // 5) sequência acima da mediana até a data escolhida
  let seq = 0;
  for (let j = hist.length - 1; j >= 0 && hist[j].i === ate - (hist.length - 1 - j); j--) { const m = meds[hist[j].i]; if (m != null && hist[j].dc > m) seq++; else break; }
  card(seq >= 3 ? 'bad' : seq >= 1 ? 'warn' : 'ok', 'Acima da mediana', seq ? `${seq} ${seq === 1 ? u1 : uN} seguido${seq === 1 ? '' : 's'}` : 'Não está', `até ${esc(curto(P[ate]))}`, 'seq');
  AN.seq = seq;
  // 6) onde olhar: desce um nível na hierarquia e mostra o mais crítico (com volume)
  //    todas → regional → cluster → (SP) escritório ES → área telefônica AT
  //    estado → cidade → (SP) AT;  cluster fora de SP → cidade (nível mínimo da VIVO2)
  const tf = tipoFilho(e, ate);
  if (tf) {
    const atual = filhosNo(P[ate], e, tf);
    const minA = Math.max(tf === 'A' ? 15 : 20, Math.round(curV.a * .02));
    const cand = Object.entries(atual).filter(([k, x]) => k !== SEM_REGIONAL && x.a >= minA);
    const tit6 = TIT_FILHO[tf];
    if (cand.length) {
      // mediana de cada candidato só com as atividades dentro do recorte escolhido (um ES pode estar em mais de um cluster)
      const series = P.map((p, j) => j === ate ? atual : filhosNo(p, e, tf));
      const medDe = k => mediana(series.filter((_, j) => j !== ate).map(f => f[k] ? dcDe(f[k]) : null));
      const lista = cand.map(([k, x]) => { const ek = { t: tf, k }, m = medDe(k); return { e: ek, v: x, dc: dcDe(x), med: m, st: sta(dcDe(x), m) }; }).sort((a, b) => b.dc - a.dc);
      const c0 = lista[0];
      card(c0.st, tit6, `${esc(rotFilho(c0.e))} · ${pct(c0.dc)}`, `${fmtInt(c0.v.a)} atividades${c0.med != null ? ` · mediana própria ${pct(c0.med)}` : ''}`, 'onde');
      AN.onde = { tit: tit6, tf, ep: c0.e, sp: c0.st, minA, cand: lista };
    } else card('ok', tit6, '—', 'sem volume suficiente nesta data', 'nada');
  } else {
    const tot = dcDe(P[ate]), d = dcDe(curV);
    const st6 = d == null || tot == null ? 'na' : d <= tot ? 'ok' : d <= tot * (1 + ATENCAO) ? 'warn' : 'bad';
    card(st6, 'Frente ao total', d == null || tot == null ? '—' : `${d > tot ? '+' : d < tot ? '−' : ''}${pp(d - tot)}`, `total de todas as regionais: ${pct(tot)}`, 'total');
    AN.total = { st: st6, d, tot };
  }
  const rp = p => p.tipo === 'DIA' ? `${+p.inicio.slice(8, 10)}/${MES[+p.inicio.slice(5, 7) - 1]}` : rotuloCurto(p);
  const pIni = hist[0].p, pFim = P[ate];
  const perTxt = pIni === pFim ? rp(pFim) : `${rp(pIni)} a ${rp(pFim)}`;
  return { cards, perTxt, u1, uN, ate };
}
