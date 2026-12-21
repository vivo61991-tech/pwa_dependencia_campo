// Monta o conteúdo do pop-up de cada cartão de análise: gráfico, legenda e texto (app.js linhas 1415-1540).
// Os gráficos e os textos continuam sendo montados como HTML (texto); PopAnalise.jsx os transforma em elementos.
import { S, P, valor, dcDe, sta, comEsc, nomeDe, rotulo, rotuloCurto, COR_ST, STXT } from '../domain/estado.js';
import { esc, fmtInt, n1, pct, pp } from '../utils/formatacao.js';
import { curva } from '../graficos/geometria.js';
import { AN } from '../pages/pesquisa/analise.js';
import { UN, curto } from '../pages/pesquisa/rotulos.js';
import { rotFilho } from '../pages/pesquisa/hierarquia.js';

// gráfico de linha (ou barras) da Dependência: pts = [{p, i, dc}], destaque = índices com rótulo
export function grafAn(pts, o = {}) {
  const W = 340, H = 186, L = 38, R = 12, T = 22, B = 28, n = pts.length;
  const vals = pts.map(x => x.dc).concat((o.med || []).filter(v => v != null), (o.total || []).filter(v => v != null), o.reta || []);
  let lo = Math.min(...vals), hi = Math.max(...vals); const pad = Math.max((hi - lo) * .15, .004); lo = Math.max(0, lo - pad); hi += pad;
  if (o.barras) lo = 0;
  const x = o.barras ? (j => L + (j + .5) * (W - L - R) / n) : (j => n < 2 ? (L + W - R) / 2 : L + j * (W - L - R) / (n - 1)), y = v => T + (hi - v) / (hi - lo) * (H - T - B);
  let s = `<svg class="agraf" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.rotulo || 'Gráfico da dependência')}">`;
  for (let k = 0; k <= 3; k++) { const v = lo + (hi - lo) * k / 3; s += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#ece6f3"/><text x="${L - 5}" y="${y(v) + 3.5}" text-anchor="end" font-size="10" fill="#8a7f98">${n1(v)}%</text>`; }
  // linha suave (mesma curva dos gráficos do Painel), quebrando onde não há valor
  const linha = (arr, cor, extra) => {
    let o = '', seg = [];
    const fecha = () => { if (seg.length > 1) o += `<path d="${curva(seg)}" fill="none" stroke="${cor}" ${extra}/>`; seg = []; };
    arr.forEach((v, j) => { if (v == null) fecha(); else seg.push([+x(j).toFixed(1), +y(v).toFixed(1)]); });
    fecha(); return o;
  };
  if (o.faixa) { const [a, b] = o.faixa; s += `<rect x="${x(a) - 7}" y="${T - 6}" width="${x(b) - x(a) + 14}" height="${H - T - B + 12}" rx="8" fill="#fde7f0"/>`; }
  if (o.med) s += linha(o.med, '#9b8fab', 'stroke-width="1.5" stroke-dasharray="4 4"');
  if (o.total) s += linha(o.total, '#0164C9', 'stroke-width="2" stroke-dasharray="6 4"');
  if (o.barras) {
    const bw = Math.min(26, (W - L - R) / n * .62);
    pts.forEach((p, j) => { const st = sta(p.dc, AN.meds[p.i]); s += `<rect x="${x(j) - bw / 2}" y="${y(p.dc)}" width="${bw}" height="${y(lo) - y(p.dc)}" rx="4" fill="${COR_ST[st]}"/><text x="${x(j)}" y="${y(p.dc) - 5}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#2a1d3a">${n1(p.dc)}</text>`; });
  } else s += linha(pts.map(p => p.dc), '#642A90', 'stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"');
  if (o.reta) s += `<line x1="${x(0)}" y1="${y(o.reta[0])}" x2="${x(n - 1)}" y2="${y(o.reta[1])}" stroke="#e86f00" stroke-width="2.2" stroke-dasharray="7 4"/>`;
  const dest = new Set(o.destaque || []);
  if (!o.barras) pts.forEach((p, j) => {
    const st = sta(p.dc, AN.meds[p.i]), d = dest.has(p.i);
    s += `<circle cx="${x(j)}" cy="${y(p.dc)}" r="${d ? 6 : n > 30 ? 2.2 : 3.2}" fill="${COR_ST[st]}" stroke="#fff" stroke-width="${d ? 2 : 1}"/>`;
    if (d) { const ty = y(p.dc) - 11 < T - 6 ? y(p.dc) + 20 : y(p.dc) - 11; s += `<text x="${Math.min(W - R - 16, Math.max(L + 16, x(j)))}" y="${ty}" text-anchor="middle" font-size="12" font-weight="800" fill="#2a1d3a" stroke="#fff" stroke-width="3" paint-order="stroke">${n1(p.dc)}%</text>`; }
  });
  const marcas = new Set([0, n - 1, ...pts.map((p, j) => dest.has(p.i) ? j : -1).filter(j => j >= 0)]);
  if (o.barras) pts.forEach((_, j) => marcas.add(j));
  let ultX = -99;
  [...marcas].sort((a, b) => a - b).forEach(j => { if (x(j) - ultX < 44 && j !== n - 1) return; ultX = x(j); s += `<text x="${Math.min(W - R - 14, Math.max(L + 14, x(j)))}" y="${H - 8}" text-anchor="middle" font-size="10" fill="#5b5068">${esc(rotuloCurto(pts[j].p))}</text>`; });
  return s + '</svg>';
}
export function barrasAn(itens, total) {
  const W = 340, lin = 30, H = itens.length * lin + 8, L = 138, R = 46;
  const mx = Math.max(...itens.map(c => c.dc), total || 0) * 1.05;
  const x = v => L + v / mx * (W - L - R);
  let s = `<svg class="agraf" viewBox="0 0 ${W} ${H}" role="img" aria-label="Dependência dos maiores">`;
  itens.forEach((c, j) => {
    const y = 4 + j * lin, nm = rotFilho(c.e), curtoNm = nm.length > 19 ? nm.slice(0, 18) + '…' : nm;
    s += `<text x="${L - 7}" y="${y + 17}" text-anchor="end" font-size="11.5" font-weight="${j ? 600 : 800}" fill="#2a1d3a">${esc(curtoNm)}<title>${esc(nm)}</title></text>`
      + `<rect x="${L}" y="${y + 5}" width="${Math.max(2, x(c.dc) - L)}" height="17" rx="5" fill="${COR_ST[c.st]}"/>`
      + (c.med != null ? `<line x1="${x(c.med)}" x2="${x(c.med)}" y1="${y + 2}" y2="${y + 25}" stroke="#2a1d3a" stroke-width="2"/>` : '')
      + `<text x="${x(c.dc) + 5}" y="${y + 18}" font-size="11.5" font-weight="800" fill="#2a1d3a">${n1(c.dc)}%</text>`;
  });
  if (total != null) s += `<line x1="${x(total)}" x2="${x(total)}" y1="0" y2="${H}" stroke="#0164C9" stroke-width="1.5" stroke-dasharray="4 3"/>`;
  return s + '</svg>';
}
export function montarAnalise(id) {
  if (!AN) return null;
  const { e, meds, hist, ate, cur } = AN, [u1, uN] = UN(), nmE = e ? nomeDe(e) : 'Todas as regionais', suj = e ? nomeDe(e) : 'o total de todas as regionais';
  const legStd = `<div class="aleg"><span><i style="background:${COR_ST.ok}"></i>Normal</span><span><i style="background:${COR_ST.warn}"></i>Atenção</span><span><i style="background:${COR_ST.bad}"></i>Crítico</span><span><i class="tr"></i>mediana</span></div>`;
  const qtd = p => comEsc(e, () => valor(p));
  const det = p => { const v = qtd(p); return `${fmtInt(v.a)} atividades, ${fmtInt(v.c)} com chamada`; };
  let tit = '', st = 'na', val = '', quando = '', graf = '', leg = legStd, txt = '', extra = '';
  const medArr = arr => arr.map(p => meds[p.i]);
  if (id === 'pico' || id === 'min') {
    const alvo = id === 'pico' ? AN.mx : AN.mn, m = meds[alvo.i];
    tit = id === 'pico' ? 'Maior pico' : 'Menor dependência'; st = sta(alvo.dc, m); val = pct(alvo.dc); quando = curto(alvo.p);
    graf = grafAn(hist, { med: medArr(hist), destaque: [alvo.i], rotulo: tit });
    const atual = hist[hist.length - 1];
    txt = `<p>Em <b>${esc(rotulo(alvo.p))}</b>, ${esc(suj)} teve a ${id === 'pico' ? '<b>maior</b>' : '<b>menor</b>'} Dependência de Campo de todo o período analisado: <b>${pct(alvo.dc)}</b> (${det(alvo.p)}).</p>`
      + (m != null ? `<p>Isso ficou <b>${pp(alvo.dc - m)} ${alvo.dc >= m ? 'acima' : 'abaixo'}</b> da mediana daquele ${u1} (${pct(m)}). Situação: <b>${STXT[st]}</b>.</p>` : '')
      + (atual.i !== alvo.i ? `<p>Na data escolhida (${esc(curto(atual.p))}) a dependência está em <b>${pct(atual.dc)}</b>, ${atual.dc === alvo.dc ? 'igual ao' : `${pp(atual.dc - alvo.dc)} ${atual.dc > alvo.dc ? 'acima do' : 'abaixo do'}`} ${id === 'pico' ? 'pico' : 'ponto mais baixo'}.</p>` : `<p>Esse ${u1} é a própria data escolhida.</p>`);
  } else if (id === 'tend') {
    const u = AN.ult; tit = 'Tendência'; st = AN.tst; val = AN.ip >= .1 ? '▲ Subindo' : AN.ip <= -.1 ? '▼ Caindo' : '● Estável'; quando = `últimos ${u.length} ${uN}`;
    const my = u.reduce((a, b) => a + b.dc, 0) / u.length, mx0 = (u.length - 1) / 2;
    graf = grafAn(u, { med: medArr(u), destaque: [u[0].i, u[u.length - 1].i], reta: u.length >= 3 ? [my - AN.incl * mx0, my + AN.incl * mx0] : null, rotulo: 'Tendência dos últimos ' + uN });
    leg = legStd.replace('</div>', `<span><i class="tl"></i>tendência</span></div>`);
    const tot7 = AN.incl * (u.length - 1);
    txt = u.length < 3 ? `<p>Ainda há poucos ${uN} para medir a tendência.</p>` :
      `<p>Nos últimos ${u.length} ${uN}, a dependência ${esc(e ? 'de ' + nmE : 'do total de todas as regionais')} foi de <b>${pct(u[0].dc)}</b> (${esc(curto(u[0].p))}) para <b>${pct(u[u.length - 1].dc)}</b> (${esc(curto(u[u.length - 1].p))}).</p>`
      + `<p>A linha laranja tracejada é a tendência (a reta que melhor passa pelos pontos): ${Math.abs(AN.ip) < .1 ? `ela fica <b>praticamente estável</b>: muda menos de 0,1 p.p. por ${u1}.` : `ela <b>${AN.ip > 0 ? 'sobe' : 'cai'} ${pp(AN.incl)} por ${u1}</b>, cerca de ${pp(tot7)} no período todo.`}</p>`
      + `<p class="regra">Como é classificada: subindo ${Math.abs(.3).toLocaleString('pt-BR')} p.p. por ${u1} ou mais = crítico; a partir de 0,1 p.p. = atenção; estável ou caindo = normal.</p>`;
  } else if (id === 'alert') {
    const u = AN.ult; tit = 'Alertas recentes'; st = AN.nb >= 3 ? 'bad' : AN.nb >= 1 || AN.nw >= 3 ? 'warn' : 'ok'; val = AN.nb + AN.nw === 0 ? 'Nenhum' : `${AN.nb} crít. · ${AN.nw} atenção`; quando = `últimos ${u.length} ${uN}`;
    graf = grafAn(u, { barras: true, rotulo: 'Situação de cada ' + u1 }); leg = legStd.replace(/<span><i class="tr"><\/i>mediana<\/span>/, '');
    const lin = u.map((p, j) => `<li><span class="pill ${AN.sts[j]}">${STXT[AN.sts[j]]}</span> ${esc(curto(p.p))} · <b>${pct(p.dc)}</b>${meds[p.i] != null ? ` <small>(mediana ${pct(meds[p.i])})</small>` : ''}</li>`).join('');
    txt = `<p>Cada barra é um ${u1}, na cor da sua situação contra a mediana. Nos últimos ${u.length} ${uN}, ${esc(suj)} teve <b>${AN.nb} ${AN.nb === 1 ? 'crítico' : 'críticos'}</b> e <b>${AN.nw} em atenção</b>.</p><ul class="alist">${lin}</ul>`
      + `<p class="regra">Como é classificado: 3 ou mais críticos = crítico; 1 crítico ou 3 em atenção = atenção; menos que isso = normal.</p>`;
  } else if (id === 'seq') {
    const u = hist.slice(-Math.max(10, AN.seq + 3)); tit = 'Acima da mediana'; st = AN.seq >= 3 ? 'bad' : AN.seq >= 1 ? 'warn' : 'ok';
    val = AN.seq ? `${AN.seq} ${AN.seq === 1 ? u1 : uN} seguido${AN.seq === 1 ? '' : 's'}` : 'Não está'; quando = `até ${curto(P[ate])}`;
    graf = grafAn(u, { med: medArr(u), faixa: AN.seq ? [u.length - AN.seq, u.length - 1] : null, destaque: [u[u.length - 1].i], rotulo: 'Sequência acima da mediana' });
    if (AN.seq) leg = legStd.replace('</div>', `<span><i class="fx"></i>sequência</span></div>`);
    const atual = u[u.length - 1], m = meds[atual.i];
    txt = AN.seq ? `<p>${esc(e ? nmE : 'O total de todas as regionais')} está <b>acima da mediana há ${AN.seq} ${AN.seq === 1 ? u1 : uN} seguido${AN.seq === 1 ? '' : 's'}</b>, contando até ${esc(curto(atual.p))} (faixa rosa no gráfico).</p><p>Na data escolhida: <b>${pct(atual.dc)}</b> contra mediana de ${pct(m)} (${pp(atual.dc - m)} acima).</p>`
      : `<p>Na data escolhida (${esc(curto(atual.p))}), ${esc(suj)} está <b>na mediana ou abaixo</b>: ${pct(atual.dc)} contra ${pct(m)}.</p>`;
    txt += `<p class="regra">Como é classificado: 3 ou mais ${uN} seguidos acima = crítico; 1 ou 2 = atenção; nenhum = normal.</p>`;
  } else if (id === 'onde') {
    const o = AN.onde, top = o.cand.slice(0, 8), c0 = o.cand[0], masc = o.tf === 'C' || o.tf === 'E';
    const nm0 = rotFilho(o.ep);
    tit = o.tit; st = o.sp; val = `${nm0} · ${pct(c0.dc)}`; quando = curto(P[ate]);
    graf = barrasAn(top, dcDe(cur));
    leg = `<div class="aleg"><span><i style="background:${COR_ST.ok}"></i>Normal</span><span><i style="background:${COR_ST.warn}"></i>Atenção</span><span><i style="background:${COR_ST.bad}"></i>Crítico</span><span><i class="tr pr"></i>mediana própria</span><span><i class="tz"></i>${esc(e ? nmE : 'total')}</span></div>`;
    const nomeTipo = { R: 'regionais', C: 'clusters', M: 'cidades', E: 'escritórios (ES)', A: 'áreas telefônicas (AT)' }[o.tf];
    txt = `<p>Entre ${e ? `${masc ? 'os' : 'as'} ${o.cand.length} ${nomeTipo} de ${esc(nmE)}` : `as ${o.cand.length} regionais`} com pelo menos ${fmtInt(o.minA)} atividades em ${esc(curto(P[ate]))}, ${masc ? 'o' : 'a'} de maior dependência é <b>${esc(nm0)}</b>: <b>${pct(c0.dc)}</b> (${fmtInt(c0.v.a)} atividades, ${fmtInt(c0.v.c)} com chamada).</p>`
      + (c0.med != null ? `<p>A mediana própria ${masc ? 'dele' : 'dela'} é ${pct(c0.med)}: ficou ${pp(c0.dc - c0.med)} ${c0.dc >= c0.med ? 'acima' : 'abaixo'}. Situação: <b>${STXT[c0.st]}</b>. O gráfico mostra ${masc ? 'os' : 'as'} ${top.length} de maior dependência; o traço preto é a mediana de cada ${masc ? 'um' : 'uma'} e a linha azul, ${e ? 'a de ' + esc(nmE) : 'o total'} (${pct(dcDe(cur))}).</p>` : '')
      + (o.tf === 'E' || o.tf === 'A' ? `<p class="regra"><b>ES</b> = escritório; <b>AT</b> = área telefônica. Só São Paulo (VIVO1) tem ES e AT; nos demais estados (VIVO2) o nível mais detalhado é a cidade.${o.tf === 'E' && e && e.t === 'C' ? ' Um escritório pode atender mais de um cluster: aqui conta só a parte dele dentro deste cluster.' : ''}</p>` : '')
      + `<p class="regra">Locais com poucas atividades ficam de fora para não distorcer (um dia com 3 atividades e 2 chamadas daria 67%).</p>`;
    extra = `<button class="btn anpq" data-anpq="1">Pesquisar ${esc(nm0)}</button>`;
  } else if (id === 'total') {
    const t = AN.total; tit = 'Frente ao total'; st = t.st; val = t.d == null || t.tot == null ? '—' : `${t.d > t.tot ? '+' : t.d < t.tot ? '−' : ''}${pp(t.d - t.tot)}`; quando = curto(P[ate]);
    graf = grafAn(hist, { total: hist.map(h => dcDe(h.p)), destaque: [hist[hist.length - 1].i], rotulo: 'Comparação com o total' });
    leg = `<div class="aleg"><span><i class="ln"></i>${esc(nmE)}</span><span><i class="tz"></i>total de todas as regionais</span></div>`;
    txt = t.d == null || t.tot == null ? '<p>Sem dados para comparar nesta data.</p>' : `<p>Em ${esc(curto(P[ate]))}, ${esc(nmE)} está com <b>${pct(t.d)}</b>, contra <b>${pct(t.tot)}</b> do total de todas as regionais (<b>${pp(t.d - t.tot)} ${t.d >= t.tot ? 'acima' : 'abaixo'}</b>).</p><p>A linha roxa é ${esc(nmE)} e a azul tracejada é o total, ${u1} a ${u1}.</p>`
      + `<p class="regra">Como é classificado: igual ou abaixo do total = normal; até 10% acima do total = atenção; mais que isso = crítico.</p>`;
  } else return null;
  return { id, tit, st, val, quando, nmE, graf, leg, txt, extra };
}
