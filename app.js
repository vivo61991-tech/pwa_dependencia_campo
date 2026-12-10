/* Painel - Dependência de Campo — app (modelo da Repaginação do Nível de Serviço) */
(function () {
  'use strict';
  const APP_VERSION = '2.2.0';
  const $ = s => document.querySelector(s);

  // ---------------- Regras ----------------
  const JANELA = 7;                            // colunas nos gráficos: 7 dias / 6 meses anteriores + atual
  const ATENCAO = 0.10;                        // até 10% acima da mediana = Em atenção; acima disso = Crítico
  const CLUSTERS_PAGINA = 20;                  // clusters exibidos por vez ao abrir uma regional
  const SEM_REGIONAL = 'Não identificado';
  const OBRIG = ['PERIODO', 'DATA', 'QUANTIDADE_DIAS', 'REGIONAL', 'CLUSTER_', 'QTD_ATIVIDADES', 'QTD_ATIVIDADES_COM_CHAMADA'];

  // ---------------- Formatação ----------------
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtInt = v => Math.round(v).toLocaleString('pt-BR');
  const pct = (x, c = 1) => x == null ? '—' : (x * 100).toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c }) + '%';
  const n1 = x => (x * 100).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const pp = x => Math.abs(x * 100).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' p.p.';
  const MESES_NOME = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const MESL = MESES_NOME.map(m => m.toLowerCase());
  const WD = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const WDL = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  const WDP = ['domingos', 'segundas', 'terças', 'quartas', 'quintas', 'sextas', 'sábados'];
  const ymd = s => s.split('-').map(Number);
  const diasNoMes = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
  const wdDe = iso => { const [y, m, d] = ymd(iso); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); };
  const fmtData = iso => { const [y, m, d] = ymd(iso); return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${String(y).slice(2)}`; };
  const ontem = () => { const d = new Date(); d.setDate(d.getDate() - 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const ddmm = iso => { const [, m, d] = ymd(iso); return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`; };
  const fmtDT = ms => new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
  const nomeReg = n => n.replace(/^Regional\s+/i, '');
  const IC = {
    l: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
    r: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    dd: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
    ck: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>',
    tg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
    cal: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    ord: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v16M3.5 16.5L7 20l3.5-3.5M17 20V4M13.5 7.5L17 4l3.5 3.5"/></svg>',
    upA: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  };
  let tt;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2400); }

  // ---------------- Leitura e conferência do data.txt ----------------
  function lerData(s) {
    let m = /^(\d{2})\/(\d{2})\/(\d{2}|\d{4})$/.exec(s);
    let y, mo, d;
    if (m) { d = +m[1]; mo = +m[2]; y = m[3].length === 2 ? 2000 + +m[3] : +m[3]; }
    else if ((m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s))) { y = +m[1]; mo = +m[2]; d = +m[3]; }
    else return null;
    if (mo < 1 || mo > 12 || d < 1 || d > diasNoMes(y, mo)) return null;
    return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }
  // Devolve { ok, erros, avisos, dados }. Qualquer erro = arquivo recusado (o app mantém o último válido).
  function processar(texto) {
    const erros = [], avisos = [];
    const err = m => { if (erros.length < 12) erros.push(m); else if (erros.length === 12) erros.push('… e outros erros.'); };
    const linhas = texto.replace(/^﻿/, '').split(/\r?\n/);
    const cab = (linhas[0] || '').split('\t').map(c => c.trim().toUpperCase());
    const faltam = OBRIG.filter(c => !cab.includes(c));
    if (faltam.length) return { ok: false, erros: [`Colunas obrigatórias que faltam: ${faltam.join(', ')}.`], avisos };
    const ix = {}; cab.forEach((c, i) => { if (!(c in ix)) ix[c] = i; });
    const temChave = 'CNL' in ix && 'AT_' in ix;
    const chaves = new Set();
    const per = new Map();
    let n = 0;
    for (let li = 1; li < linhas.length; li++) {
      const ln = linhas[li]; if (!ln.trim()) continue;
      const f = ln.split('\t');
      const L = li + 1;
      if (f.length < cab.length) { err(`Linha ${L}: tem ${f.length} colunas, o cabeçalho tem ${cab.length}.`); continue; }
      const g = c => (f[ix[c]] || '').trim();
      const tp = g('PERIODO').toUpperCase();
      const tipo = tp === 'DATA' || tp === 'DIA' ? 'DIA' : tp === 'MES' || tp === 'MÊS' ? 'MES' : null;
      if (!tipo) { err(`Linha ${L}: PERIODO "${g('PERIODO')}" não é DATA nem MES.`); continue; }
      const ini = lerData(g('DATA'));
      if (!ini) { err(`Linha ${L}: DATA inválida ("${g('DATA')}").`); continue; }
      if (tipo === 'MES' && !ini.endsWith('-01')) { err(`Linha ${L}: no PERIODO MES a DATA deve ser o dia 1 ("${g('DATA')}").`); continue; }
      const nums = ['QUANTIDADE_DIAS', 'QTD_ATIVIDADES', 'QTD_ATIVIDADES_COM_CHAMADA'].map(c => g(c));
      if (nums.some(v => !/^\d+$/.test(v))) { err(`Linha ${L}: número inválido em QUANTIDADE_DIAS/QTD_ATIVIDADES/QTD_ATIVIDADES_COM_CHAMADA.`); continue; }
      const [qd, a, c] = nums.map(Number);
      if (c > a) { err(`Linha ${L}: atividades com chamada (${c}) maior que atividades (${a}).`); continue; }
      if (tipo === 'DIA' && qd !== 1) { err(`Linha ${L}: QUANTIDADE_DIAS de um dia deve ser 1 (veio ${qd}).`); continue; }
      const [y, m] = ymd(ini);
      if (tipo === 'MES' && (qd < 1 || qd > diasNoMes(y, m))) { err(`Linha ${L}: QUANTIDADE_DIAS ${qd} não cabe no mês.`); continue; }
      if (temChave) {
        const k = `${tipo}|${ini}|${g('CNL')}|${g('AT_')}`;
        if (chaves.has(k)) { err(`Linha ${L}: CNL ${g('CNL')} / AT ${g('AT_') || '(vazia)'} repetida em ${g('PERIODO')} ${g('DATA')} — a atividade seria contada duas vezes.`); continue; }
        chaves.add(k);
      }
      const reg = g('REGIONAL') || SEM_REGIONAL, cl = g('CLUSTER_') || SEM_REGIONAL;
      const id = tipo + ini;
      let p = per.get(id);
      if (!p) { p = { tipo, inicio: ini, dias: qd, a: 0, c: 0, regs: {} }; per.set(id, p); }
      else if (p.dias !== qd) { err(`Linha ${L}: QUANTIDADE_DIAS diferente entre linhas do mesmo período (${qd} × ${p.dias}).`); continue; }
      p.a += a; p.c += c;
      const R = p.regs[reg] || (p.regs[reg] = { a: 0, c: 0, cls: {} });
      R.a += a; R.c += c;
      const C = R.cls[cl] || (R.cls[cl] = { a: 0, c: 0 });
      C.a += a; C.c += c;
      n++;
    }
    if (!n && !erros.length) erros.push('O arquivo não tem linhas de dados.');
    const lista = [...per.values()].sort((x, z) => (x.tipo + x.inicio).localeCompare(z.tipo + z.inicio));
    const dias = lista.filter(p => p.tipo === 'DIA'), meses = lista.filter(p => p.tipo === 'MES');
    if (!dias.length && !meses.length) erros.push('Nenhum período encontrado.');
    const dataRef = dias.length ? dias[dias.length - 1].inicio : meses.length ? (() => { const u = meses[meses.length - 1]; return u.inicio.slice(0, 8) + String(u.dias).padStart(2, '0'); })() : null;
    // dias faltando dentro da faixa
    const setDias = new Set(dias.map(d => d.inicio));
    if (dias.length > 1) {
      const falta = [];
      for (let t = Date.parse(dias[0].inicio + 'T00:00Z'); t <= Date.parse(dias[dias.length - 1].inicio + 'T00:00Z'); t += 864e5) {
        const s = new Date(t).toISOString().slice(0, 10); if (!setDias.has(s)) falta.push(fmtData(s));
      }
      if (falta.length) avisos.push(`Dias sem nenhuma linha no arquivo: ${falta.slice(0, 8).join(', ')}${falta.length > 8 ? '…' : ''}.`);
    }
    // meses: completo/aberto e soma dos dias = mês (quando todos os dias do mês estão no arquivo)
    meses.forEach((m, i) => {
      const [y, mo] = ymd(m.inicio); m.diasPeriodo = diasNoMes(y, mo); m.completo = m.dias === m.diasPeriodo;
      if (!m.completo && i < meses.length - 1) avisos.push(`${MESES_NOME[mo - 1]}/${String(y).slice(2)} veio com ${m.dias} de ${m.diasPeriodo} dias e não é o último mês.`);
      const ds = dias.filter(d => d.inicio.slice(0, 7) === m.inicio.slice(0, 7));
      if (ds.length === m.dias && ds.length) {
        const sa = ds.reduce((s, d) => s + d.a, 0), sc = ds.reduce((s, d) => s + d.c, 0);
        if (sa !== m.a || sc !== m.c) erros.push(`${MESES_NOME[mo - 1]}/${String(y).slice(2)}: a soma dos dias (${fmtInt(sa)} atividades, ${fmtInt(sc)} com chamada) não bate com a linha do mês (${fmtInt(m.a)}, ${fmtInt(m.c)}).`);
      }
    });
    dias.forEach(d => { d.diasPeriodo = 1; d.completo = true; });
    if (erros.length) return { ok: false, erros, avisos };
    return { ok: true, erros, avisos, dados: { dataRef, linhas: n, per: lista, avisos } };
  }

  // ---------------- Cópia local (IndexedDB) ----------------
  // Guarda a última versão VÁLIDA (já somada). Arquivo com erro nunca substitui a cópia.
  const DB_NAME = 'dc-painel', STORE = 'dados';
  let dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise((res, rej) => {
      const rq = indexedDB.open(DB_NAME, 1);
      rq.onupgradeneeded = () => rq.result.createObjectStore(STORE, { keyPath: 'id' });
      rq.onsuccess = () => res(rq.result);
      rq.onerror = () => rej(rq.error || new Error('Falha ao abrir o banco'));
      rq.onblocked = () => rej(new Error('Banco bloqueado por outra aba do app.'));
    });
    return dbp;
  }
  async function tx(mode, fn) {
    const d = await db();
    return new Promise((res, rej) => {
      const t = d.transaction(STORE, mode); let out; const r = fn(t.objectStore(STORE));
      if (r) r.onsuccess = () => { out = r.result; };
      t.oncomplete = () => res(out);
      t.onerror = () => rej(t.error || new Error('Erro na gravação'));
      t.onabort = () => rej(t.error || new Error('Gravação abortada (espaço cheio?)'));
    });
  }
  async function salvar(obj) {
    await tx('readwrite', st => st.put(obj));
    const back = await tx('readonly', st => st.get(obj.id));
    if (!back || JSON.stringify(back.dados) !== JSON.stringify(obj.dados)) throw new Error('A conferência depois de gravar não bateu.');
  }
  const carregar = () => tx('readonly', st => st.get('atual'));


  // ---------------- Estado ----------------
  let D = null;              // dados em uso (última versão válida)
  let info = null;           // { origem: 'publicado' | 'cópia', quando }
  let prob = null;           // { tipo: 'bad' | 'warn', titulo, itens[] } — problema com o data.txt publicado
  const S = { per: 'DIA', wd: -1, sel: null, fim: null, esc: null, abertas: new Set(), qtd: {}, ord: 'ATIV', dir: -1, todos: false, faixa: false, alvo: null, menu: false };
  let P = [];

  const zero = { a: 0, c: 0 };
  function valor(p, e = S.esc) {
    if (!e) return p;
    const R = p.regs[e.reg]; if (!R) return zero;
    return e.cl ? (R.cls[e.cl] || zero) : R;
  }
  const dcDe = v => v && v.a > 0 ? v.c / v.a : null;
  function mediana(arr) {
    const s = arr.filter(v => v != null).sort((a, b) => a - b);
    if (!s.length) return null;
    const h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2;
  }
  // mediana dos DEMAIS períodos da série (o próprio período fica de fora)
  function medianas(serie, e) {
    const dcs = serie.map(p => dcDe(valor(p, e)));
    return dcs.map((_, i) => mediana(dcs.filter((v, j) => j !== i)));
  }
  function sta(dc, med) {
    if (dc == null || med == null) return 'na';
    if (dc <= med + 1e-12) return 'ok';
    return dc <= med * (1 + ATENCAO) + 1e-12 ? 'warn' : 'bad';
  }
  const STXT = { ok: 'Normal', warn: 'Em atenção', bad: 'Crítico', na: 'Sem dados' };
  const COR = { ok: '#99CC33', warn: '#FF9901', bad: '#EC357D', na: '#e6e0ee' };
  const COR_FORTE = { ok: '#3f6b00', warn: '#a34a00', bad: '#a3003f', na: '#5b5068' };
  const COR_FUNDO = { ok: '#eef7dc', warn: '#fff1dc', bad: '#fde6ef', na: '#f0ebf5' };
  const COM = '#642A90', SEM = '#cbb3e3';
  const escNome = e => !e ? '' : e.cl ? `${nomeReg(e.reg)} › ${e.cl}` : nomeReg(e.reg);

  // visão semanal: montada a partir dos dias do arquivo (semana de segunda a domingo)
  let SEMANAS = null;
  function setD(d) { D = d; SEMANAS = null; }
  function semanas() {
    const m = new Map(), DIA = 864e5;
    for (const d of D.per) {
      if (d.tipo !== 'DIA') continue;
      const [y, mo, dd] = ymd(d.inicio), t = Date.UTC(y, mo - 1, dd), wd = new Date(t).getUTCDay();
      const seg = new Date(t - ((wd + 6) % 7) * DIA).toISOString().slice(0, 10);
      let w = m.get(seg);
      if (!w) { w = { tipo: 'SEMANA', inicio: seg, fim: new Date(Date.parse(seg + 'T00:00:00Z') + 6 * DIA).toISOString().slice(0, 10), dias: 0, diasPeriodo: 7, a: 0, c: 0, regs: {} }; m.set(seg, w); }
      w.dias++; w.a += d.a; w.c += d.c;
      for (const rn of Object.keys(d.regs)) {
        const R = d.regs[rn], WR = w.regs[rn] || (w.regs[rn] = { a: 0, c: 0, cls: {} });
        WR.a += R.a; WR.c += R.c;
        for (const cn of Object.keys(R.cls)) { const C = R.cls[cn], X = WR.cls[cn] || (WR.cls[cn] = { a: 0, c: 0 }); X.a += C.a; X.c += C.c; }
      }
    }
    const out = [...m.values()].sort((a, b) => a.inicio.localeCompare(b.inicio));
    out.forEach(w => { w.completo = w.dias === 7; });
    return out;
  }
  function lista(t) { if (!D) return []; if (t === 'SEMANA') return SEMANAS || (SEMANAS = semanas()); return D.per.filter(p => p.tipo === t); }
  function periodos() {
    let s = lista(S.per);
    if (S.per === 'DIA' && S.wd >= 0) s = s.filter(p => wdDe(p.inicio) === S.wd);
    return s;
  }
  const unid = () => S.per === 'DIA' ? 'dia' : S.per === 'SEMANA' ? 'semana' : 'mês';
  const demais = () => S.per === 'DIA' ? (S.wd >= 0 ? `das demais ${WDP[S.wd]}` : 'dos demais dias') : S.per === 'SEMANA' ? 'das demais semanas' : 'dos demais meses';
  const antTxt = () => S.per === 'DIA' ? (S.wd >= 0 ? 'o mesmo dia da semana anterior' : 'o dia anterior') : S.per === 'SEMANA' ? 'a semana anterior' : 'o mês anterior';
  const porUnid = () => S.wd >= 0 && S.per === 'DIA' ? `só ${WDP[S.wd]}` : `por ${unid()}`;
  const diaCurto = iso => `${WD[wdDe(iso)]}, ${+iso.slice(8, 10)}/${MES[+iso.slice(5, 7) - 1]}`;
  const rotulo = p => p.tipo === 'DIA' ? diaCurto(p.inicio) : p.tipo === 'SEMANA' ? `${ddmm(p.inicio)} a ${ddmm(p.fim)}` : `${MESES_NOME[+p.inicio.slice(5, 7) - 1]}/${p.inicio.slice(2, 4)}`;
  const rotuloCurto = p => p.tipo === 'DIA' ? `${+p.inicio.slice(8, 10)}/${MES[+p.inicio.slice(5, 7) - 1]}` : p.tipo === 'SEMANA' ? `${ddmm(p.inicio)} a ${ddmm(p.fim)}` : `${MES[+p.inicio.slice(5, 7) - 1]}/${p.inicio.slice(2, 4)}`;
  const vsRotulo = p => p.tipo === 'DIA' ? diaCurto(p.inicio) : p.tipo === 'SEMANA' ? 'semana anterior' : MESL[+p.inicio.slice(5, 7) - 1];
  function subRotulo(p, ultimo) {
    if (p.tipo === 'DIA') return ultimo ? 'último dia com dados' : WDL[wdDe(p.inicio)];
    if (p.tipo === 'SEMANA') return p.completo ? 'semana completa' : `parcial · ${p.dias} de 7 dias`;
    return p.completo ? 'mês completo' : `parcial · ${p.dias} de ${p.diasPeriodo} dias`;
  }

  // ---------------- variações ----------------
  // Dependência: subir é ruim (vermelho), cair é bom (verde)
  const varDC = (a, b) => {
    if (a == null || b == null) return '<span class="neu">—</span>';
    const x = Math.round((a - b) * 1000);          // em décimos de p.p.: o que aparece na tela
    return x === 0 ? '<span class="neu">0,0 p.p.</span>' : `<span class="${x < 0 ? 'up' : 'dn'}">${x < 0 ? '▼ ' : '▲ '}${pp(a - b)}</span>`;
  };
  const varDCc = (a, b) => varDC(a, b).replace(' p.p.', '').replace('▼ ', '▼').replace('▲ ', '▲');
  // quantidades: 'neu' = sem cor (atividades), 'mau' = subir é ruim (com chamada), 'bom' = subir é bom (sem chamada)
  function varQ(a, b, ok, tipo) {
    if (!ok || !b) return '<span class="neu">—</span>';
    const x = (a - b) / b, sobe = x > 0;
    const cls = tipo === 'neu' ? 'neu' : (sobe === (tipo === 'bom')) ? 'up' : 'dn';
    return `<span class="${cls}">${x === 0 ? '' : sobe ? '▲' : '▼'} ${pct(Math.abs(x))}</span>`;
  }

  // ---------------- Carga ----------------
  async function iniciar() {
    try { const s = await carregar(); if (s) { setD(s.dados); info = { origem: 'cópia', quando: s.recebidoEm }; render(true); } }
    catch (e) { prob = { tipo: 'bad', titulo: 'Erro ao ler a cópia do aparelho', itens: [e.message] }; }
    await buscar(false);
  }
  async function buscar(manual) {
    let texto;
    try {
      const r = await fetch('data.txt?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      texto = await r.text();
    } catch (e) {
      prob = { tipo: D ? 'warn' : 'bad', titulo: 'Sem conexão com o data.txt', itens: [D ? `Mostrando a última cópia válida do aparelho (${fmtDT(info.quando)}).` : `Não foi possível baixar o data.txt (${e.message}) e ainda não há cópia no aparelho.`] };
      render(!D); if (manual) toast('Sem conexão: continua a última cópia.'); return;
    }
    const res = processar(texto);
    if (!res.ok) {
      prob = { tipo: 'bad', titulo: 'Arquivo publicado com erros: ignorado', itens: [(D ? 'Mostrando os últimos dados válidos.' : 'Ainda não há dados válidos no aparelho.'), ...res.erros] };
      S.faixa = true; render(false); return;
    }
    const agora = Date.now();
    prob = res.avisos.length ? { tipo: 'warn', titulo: 'Dados com avisos', itens: res.avisos } : null;
    try { await salvar({ id: 'atual', recebidoEm: agora, dados: res.dados }); }
    catch (e) { prob = { tipo: 'bad', titulo: 'Dados NÃO salvos no aparelho', itens: [`Os dados foram lidos, mas a gravação falhou (${e.message}). Sem internet, o painel não abrirá estes dados.`] }; S.faixa = true; }
    const novo = !D || JSON.stringify(D) !== JSON.stringify(res.dados);
    setD(res.dados); info = { origem: 'publicado', quando: agora };
    if (novo) { S.sel = null; S.fim = null; }
    render(novo);
    if (manual) toast(novo ? 'Dados atualizados.' : 'Já estava com os dados mais recentes.');
  }

  // ---------------- gráficos (mesmo desenho da Repaginação) ----------------
  const W = 338, PW = 310;
  const LINHA = '#FF9901', LINHA_TXT = '#c46f00';
  function curva(p) {
    if (p.length < 2) return '';
    const n = p.length, d = [], m = [];
    for (let i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]));
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
    for (let i = 0; i < n - 1; i++) {
      if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
      const a = m[i] / d[i], b = m[i + 1] / d[i], h = a * a + b * b;
      if (h > 9) { const t = 3 / Math.sqrt(h); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
    }
    let c = `M${p[0][0]},${p[0][1]}`;
    for (let i = 0; i < n - 1; i++) {
      const dx = (p[i + 1][0] - p[i][0]) / 3;
      c += ` C${p[i][0] + dx},${p[i][1] + m[i] * dx} ${p[i + 1][0] - dx},${p[i + 1][1] - m[i + 1] * dx} ${p[i + 1][0]},${p[i + 1][1]}`;
    }
    return c;
  }
  function geo(k) { const cw = PW / JANELA, larg = cw * k, x0 = (PW - larg) / 2; return { cw, bw: Math.min(30, cw * .52), cx: j => x0 + j * cw + cw / 2 }; }
  function eixoX(ini, k, g, H) {
    let s = '';
    for (let j = 0; j < k; j++) {
      const p = P[ini + j], x = g.cx(j), sel = ini + j === S.sel, ast = p.completo ? '' : '*';
      let a, b, dom = false;
      if (p.tipo === 'DIA') { const wd = wdDe(p.inicio); a = S.wd >= 0 ? ddmm(p.inicio) : String(+p.inicio.slice(8, 10)); b = S.wd >= 0 ? WD[wd].toUpperCase() : WD[wd].toUpperCase(); dom = wd === 0; }
      else if (p.tipo === 'SEMANA') { a = ddmm(p.inicio) + ast; b = 'a ' + ddmm(p.fim); }
      else { a = MES[+p.inicio.slice(5, 7) - 1] + ast; b = p.inicio.slice(0, 4); }
      s += `<text x="${x}" y="${H - 16}" text-anchor="middle" font-size="${a.length > 4 ? 10.5 : 12}" font-weight="${sel ? 800 : 650}" fill="${sel ? '#642A90' : '#1f1530'}">${a}</text>`;
      s += `<text x="${x}" y="${H - 4}" text-anchor="middle" font-size="9" fill="${dom ? '#c41a60' : '#9a90a8'}" font-weight="600" letter-spacing=".3">${b}</text>`;
    }
    return s;
  }
  function colunas(ini, k, g, H) {
    let s = '';
    for (let j = 0; j < k; j++) if (ini + j === S.sel) s += `<rect x="${g.cx(j) - g.cw / 2 + 2}" y="1" width="${g.cw - 4}" height="${H - 2}" rx="10" fill="#f6f1fa" stroke="#d5bfe7"/>`;
    return s;
  }
  function toques(ini, k, g, H) {
    let s = '';
    for (let j = 0; j < k; j++) s += `<rect class="col" data-i="${ini + j}" x="${g.cx(j) - g.cw / 2}" y="0" width="${g.cw}" height="${H}" fill="transparent"><title>${esc(rotulo(P[ini + j]))}</title></rect>`;
    return s;
  }
  const halo = 'stroke="#fff" stroke-width="3" paint-order="stroke" stroke-linejoin="round"';
  const hachDef = id => `<defs><pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2.6" height="6" fill="#fff" opacity=".6"/></pattern></defs>`;
  function passo(max, alvo) { const bruto = max / alvo, p = Math.pow(10, Math.floor(Math.log10(bruto))), n = bruto / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; }
  // escala da Dependência (0% até um pouco acima do maior valor), comum aos dois gráficos
  function escalaDC(vals) {
    const v = vals.filter(x => x != null), mx = v.length ? Math.max(...v) : .1;
    const st = passo(Math.max(mx, .01) * 1.15, 4);
    return { hi: Math.max(st, Math.ceil(mx * 1.15 / st) * st), st };
  }
  const pct0 = v => (Math.round(v * 1000) / 10).toLocaleString('pt-BR') + '%';

  // Atividades (embaixo: com chamada; em cima: sem chamada) + linha da Dependência (eixo % à direita)
  function chartAtiv(ini, k, meds) {
    const H = 252, top = 24, aH = 172, base = top + aH, g = geo(k);
    const vs = Array.from({ length: k }, (_, j) => valor(P[ini + j])), dcs = vs.map(dcDe);
    const { hi, st } = escalaDC(dcs);
    const yD = v => base - Math.max(0, Math.min(hi, v)) / hi * aH;
    const vMax = Math.max(1, ...vs.map(v => v.a)), vH = aH * .78;
    let s = colunas(ini, k, g, H);
    s += `<line x1="0" x2="${PW}" y1="${base}" y2="${base}" stroke="#e6e0ee"/>`;
    for (let v = 0; v <= hi + 1e-9; v += st) s += `<text x="${W}" y="${yD(v) + 3.5}" text-anchor="end" font-size="9.5" fill="${LINHA_TXT}" opacity=".85" font-weight="500">${pct0(v)}</text>`;
    for (let j = 0; j < k; j++) {
      const p = P[ini + j], x = g.cx(j), sel = ini + j === S.sel, v = vs[j];
      const hC = v.c / vMax * vH, hS = (v.a - v.c) / vMax * vH, yy = base - hC - hS, alt = base - yy;
      const id = `pv${ini + j}`;
      s += `<clipPath id="${id}"><rect x="${x - g.bw / 2}" y="${yy}" width="${g.bw}" height="${alt}" rx="${Math.min(5, alt / 2)}"/></clipPath>`;
      s += `<g class="bar" opacity="${sel ? 1 : .8}" style="animation-delay:${j * 35}ms"><g clip-path="url(#${id})"><rect x="${x - g.bw / 2}" y="${base - hC}" width="${g.bw}" height="${hC + .6}" fill="${COM}"/><rect x="${x - g.bw / 2}" y="${yy}" width="${g.bw}" height="${hS + .6}" fill="${SEM}"/>${p.completo ? '' : `<rect x="${x - g.bw / 2}" y="${yy}" width="${g.bw}" height="${alt}" fill="url(#hachV)"/>`}</g></g>`;
    }
    const pts = [];
    for (let j = 0; j < k; j++) if (dcs[j] != null) pts.push([g.cx(j), yD(dcs[j]), j]);
    if (pts.length > 1) { const c = curva(pts); s += `<path d="${c}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".9"/><path d="${c}" fill="none" stroke="${LINHA}" stroke-width="2.6" stroke-linecap="round"/>`; }
    for (let j = 0; j < k; j++) {
      const sel = ini + j === S.sel, a = vs[j].a;
      s += `<text x="${g.cx(j)}" y="${base + 13}" text-anchor="middle" font-size="${a >= 100000 ? 9 : 10}" fill="#1f1530" font-weight="${sel ? 800 : 600}">${fmtInt(a)}</text>`;
    }
    for (const [x, yy, j] of pts) {
      const sel = ini + j === S.sel, stt = sta(dcs[j], meds[ini + j]), yl = yy - 20 < top - 18 ? yy + 8 : yy - 20;
      s += `<circle cx="${x}" cy="${yy}" r="${sel ? 5 : 4}" fill="#fff" stroke="${LINHA}" stroke-width="2.2"/>`;
      s += `<rect x="${x - 17}" y="${yl}" width="34" height="15" rx="7.5" fill="${COR_FUNDO[stt]}"/>`;
      s += `<text x="${x}" y="${yl + 11.2}" text-anchor="middle" font-size="11" font-weight="800" fill="${COR_FORTE[stt]}">${n1(dcs[j])}</text>`;
    }
    return `<svg class="chart" id="ch1" viewBox="0 0 ${W} ${H}" role="img" aria-label="Atividades e Dependência ${porUnid()}">${hachDef('hachV')}${s}${eixoX(ini, k, g, H)}${toques(ini, k, g, H)}</svg>`;
  }
  // Dependência por período: barras na cor da situação, linha tracejada da mediana (uma por coluna)
  function chartDC(ini, k, meds) {
    const H = 228, top = 22, aH = 170, base = top + aH, g = geo(k);
    const dcs = Array.from({ length: k }, (_, j) => dcDe(valor(P[ini + j]))), mj = Array.from({ length: k }, (_, j) => meds[ini + j]);
    const { hi, st } = escalaDC(dcs.concat(mj));
    const y = v => base - Math.max(0, Math.min(hi, v)) / hi * aH;
    let s = colunas(ini, k, g, H);
    for (let v = st; v <= hi + 1e-9; v += st) s += `<line x1="0" x2="${PW}" y1="${y(v)}" y2="${y(v)}" stroke="#f0ebf5"/><text x="${W}" y="${y(v) + 3.5}" text-anchor="end" font-size="9.5" fill="#9a90a8" font-weight="500">${pct0(v)}</text>`;
    s += `<line x1="0" x2="${PW}" y1="${base}" y2="${base}" stroke="#e6e0ee"/>`;
    for (let j = 0; j < k; j++) {
      const p = P[ini + j], x = g.cx(j), sel = ini + j === S.sel, v = dcs[j];
      if (v == null) continue;
      const bx = `x="${x - g.bw / 2}" y="${y(v)}" width="${g.bw}" height="${Math.max(0, base - y(v))}" rx="5"`;
      s += `<g class="bar" style="animation-delay:${j * 35}ms"><rect ${bx} fill="${COR[sta(v, mj[j])]}" opacity="${sel ? 1 : .9}"/>${p.completo ? '' : `<rect ${bx} fill="url(#hachN)"/>`}</g>`;
    }
    // mediana: um trecho por coluna
    for (let j = 0; j < k; j++) if (mj[j] != null) s += `<line x1="${g.cx(j) - g.cw / 2 + 3}" x2="${g.cx(j) + g.cw / 2 - 3}" y1="${y(mj[j])}" y2="${y(mj[j])}" stroke="#1f1530" stroke-width="1.2" stroke-dasharray="4 3" opacity=".6"/>`;
    for (let j = 0; j < k; j++) {
      const v = dcs[j]; if (v == null) continue;
      const sel = ini + j === S.sel;
      s += `<text x="${g.cx(j)}" y="${y(v) - 6}" text-anchor="middle" font-size="11.5" font-weight="${sel ? 800 : 650}" fill="#1f1530" ${halo}>${n1(v)}</text>`;
    }
    return `<svg class="chart" id="ch2" viewBox="0 0 ${W} ${H}" role="img" aria-label="Dependência ${porUnid()}">${hachDef('hachN')}${s}${eixoX(ini, k, g, H)}${toques(ini, k, g, H)}</svg>`;
  }

  // ---------------- blocos ----------------
  function faixa() {
    const dias = lista('DIA'), meses = lista('MES');
    const iniBase = [dias[0], meses[0]].filter(Boolean).map(p => p.inicio).sort()[0];
    const totAtiv = (meses.length ? meses : dias).reduce((s, p) => s + p.a, 0);
    const t = prob ? prob.tipo : 'ok';
    const ic = t === 'ok' ? '<svg class="ic" viewBox="0 0 16 16"><circle cx="8" cy="8" r="8" fill="#99CC33"/><path d="M4.6 8.3l2.2 2.2 4.6-4.8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
      : `<svg class="ic" viewBox="0 0 16 16"><circle cx="8" cy="8" r="8" fill="${t === 'bad' ? '#EC357D' : '#FF9901'}"/><path d="M8 4v5" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="8" cy="11.8" r="1.1" fill="#fff"/></svg>`;
    const tx = prob ? prob.titulo : 'Dados atualizados';
    return `<div class="bstrip${t === 'ok' ? '' : ' ' + t}" role="group" aria-label="Situação dos dados">
      <button data-act="faixa" aria-expanded="${S.faixa}">${ic}<span class="tx">${esc(tx)}</span><span class="ate">dados até ${ddmm(D.dataRef)}</span><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button>
      ${S.faixa ? `<div class="det">
        ${prob ? `<ul>${prob.itens.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        <div class="lin"><span>Dados até</span><b>${fmtData(D.dataRef)}</b></div>
        <div class="lin"><span>Linhas</span><b>${fmtInt(D.linhas)}</b></div>
        <div class="lin"><span>Total de atividades</span><b>${fmtInt(totAtiv)}</b></div>
        <div class="lin"><span>Intervalo da base${dias.length ? `<small class="sm">visão por dia: ${fmtData(dias[0].inicio)} a ${fmtData(dias[dias.length - 1].inicio)}</small>` : ''}</span><b>${iniBase ? `${fmtData(iniBase)} a ${fmtData(D.dataRef)}` : '—'}</b></div></div>` : ''}
    </div>`;
  }
  function cardPrincipal(ini, k, meds) {
    const cur = P[S.sel], prev = P[S.sel - 1], ult = S.sel === P.length - 1;
    const v = valor(cur), dc = dcDe(v), med = meds[S.sel], st = sta(dc, med);
    const vp = prev ? valor(prev) : null, dcp = prev ? dcDe(vp) : null;
    const dist = dc != null && med != null ? dc - med : null;
    const hiT = Math.max(.05, Math.ceil(Math.max(dc || 0, med || 0) * 1.5 * 20) / 20);
    const fill = dc == null ? 0 : Math.min(100, dc / hiT * 100), mk = med == null ? null : med / hiT * 100;
    const completos = cur.completo && prev && prev.completo;
    const temParcial = P.slice(ini, ini + k).some(p => !p.completo);
    const legParc = `<span><i class="hch"></i>${S.per === 'SEMANA' ? 'semana em aberto' : 'mês em aberto'} (parcial)</span>`;
    // comparar o mesmo dia da semana (segunda com segunda…): menu "Todos os dias / Só segundas…", só no modo Dia
    const diasDisp = S.per === 'DIA' ? new Set(lista('DIA').map(p => wdDe(p.inicio))) : null;
    const wdMenu = S.per !== 'DIA' ? '' : `<div class="wdbox"><button class="chip${S.wd >= 0 ? ' on' : ''}" data-act="menu" aria-haspopup="menu" aria-expanded="${S.menu}">${S.wd < 0 ? 'Todos os dias' : 'Só ' + WDP[S.wd]} ${IC.dd}</button>
      ${S.menu ? `<div class="menu" role="menu"><button data-wd="-1" class="${S.wd < 0 ? 'on' : ''}">Todos os dias ${S.wd < 0 ? IC.ck : ''}</button><hr>${[1, 2, 3, 4, 5, 6, 0].filter(w => diasDisp.has(w)).map(w => `<button data-wd="${w}" class="${S.wd === w ? 'on' : ''}">Só ${WDP[w]} ${S.wd === w ? IC.ck : ''}</button>`).join('')}</div>` : ''}</div>`;
    // filtro de regional/cluster: faixa larga logo abaixo do título, com o ✕ sempre visível (fica claro num print)
    const tag = !S.esc ? '' : `<button class="filtro" data-act="semesc" aria-label="Tirar o filtro e voltar para todas as regionais">
        <span class="ft"><small>${S.esc.cl ? 'Cluster' : 'Regional'}</small><b>${esc(S.esc.cl || nomeReg(S.esc.reg))}</b>${S.esc.cl ? `<em>Regional ${esc(nomeReg(S.esc.reg))}</em>` : ''}</span>
        <span class="fx" aria-hidden="true">✕</span></button>`;
    const kv = [['Atividades', v.a, vp && vp.a, 'neu'], ['Com chamada', v.c, vp && vp.c, 'mau'], ['Sem chamada', v.a - v.c, vp && vp.a - vp.c, 'bom']];
    const medTxt = demais();
    // modo Dia: só a data, maior. Domingo em vermelho; o dia esperado (ontem), quando já está na base, em verde forte.
    const corDia = S.per !== 'DIA' ? '' : cur.inicio === ontem() ? ' esperado' : wdDe(cur.inicio) === 0 ? ' dom' : '';
    const dTxt = S.per === 'DIA' ? `<button class="d dbt${corDia}" data-act="cal" aria-label="${esc(rotulo(cur))}${corDia === ' esperado' ? ' (dia esperado, base em dia)' : ''}: escolher o dia no calendário"><span>${esc(rotulo(cur))}</span></button>` : `<span class="d">${esc(rotulo(cur))}<small>${subRotulo(cur, ult)}</small></span>`;
    return `<section class="card" id="cPrin">
     <div class="ch"><div class="nav"><button class="a" data-act="prev" ${S.sel === 0 ? 'disabled' : ''} aria-label="${unid()} anterior">${IC.l}</button>${dTxt}<button class="a" data-act="next" ${ult ? 'disabled' : ''} aria-label="próximo ${unid()}">${IC.r}</button></div>${wdMenu}</div>
     <div class="lbl">Dependência de Campo</div>${tag}
     <div class="hero"><div class="big num">${pct(dc)}</div><div style="padding-bottom:5px"><span class="pill ${st}">${STXT[st]}</span></div></div>
     <div class="vs">${prev ? `${varDC(dc, dcp)} vs ${esc(vsRotulo(prev))} · ` : ''}${dist == null ? '' : `<b class="${dist <= 0 ? 'up' : 'dn'}">${pp(dist)} ${dist <= 0 ? 'abaixo' : 'acima'} da mediana</b>`}</div>
     <div style="margin-top:10px"><div class="mtrack"><div class="mfill" style="width:${fill}%;background:${COR[st]}"></div>${mk == null ? '' : `<div class="mmark" style="left:${mk}%"></div>`}</div>
     <div class="mleg"><span style="left:0">0%</span>${mk == null ? '' : `<span style="left:${mk}%;transform:translateX(-50%)">mediana ${pct(med)}</span>`}<span style="right:0">${pct0(hiT)}</span></div></div>
     <div class="divi"><div class="lbl"><span>Atividades ${porUnid()}</span></div>${chartAtiv(ini, k, meds)}
       <div class="leg"><span><i style="background:${COM}"></i>com chamada</span><span><i style="background:${SEM}"></i>sem chamada</span><span><svg width="22" height="10" style="vertical-align:-1px;margin-right:4px"><path d="M1,7 C6,7 7,3 11,3 S16,7 21,6" fill="none" stroke="${LINHA}" stroke-width="2.4" stroke-linecap="round"/><circle cx="11" cy="5" r="3.2" fill="#fff" stroke="${LINHA}" stroke-width="2"/></svg>Dependência (eixo à direita)</span>${temParcial ? legParc : ''}</div></div>
     <div class="divi"><div class="lbl"><span>Dependência ${porUnid()}</span></div>${chartDC(ini, k, meds)}
       <div class="leg"><span><i style="background:#99CC33"></i>Normal</span><span><i style="background:#FF9901"></i>Em atenção</span><span><i style="background:#EC357D"></i>Crítico</span><span>- - mediana ${medTxt}</span>${temParcial ? legParc : ''}</div>
       <div class="hint">Normal = na mediana ou abaixo · Em atenção = até ${Math.round(ATENCAO * 100)}% acima · Crítico = mais de ${Math.round(ATENCAO * 100)}% acima. Toque numa coluna ou numa linha da tabela, ou use ‹ ›, para trocar ${S.per === 'MES' ? 'o mês' : S.per === 'SEMANA' ? 'a semana' : 'o dia'}${S.per === 'DIA' ? ' (ou toque na data para abrir o calendário)' : ''}. A página inteira acompanha.</div></div>
     <div class="divi"><div class="stats">${kv.map(([kk, a, b, tp]) => `<div class="st"><div class="k">${kk}</div><div class="v num">${fmtInt(a)}</div><div class="x">${prev ? varQ(a, b, completos, tp) : '<span class="neu">—</span>'}</div></div>`).join('')}</div></div>
    </section>`;
  }

  // ---------------- Regionais e clusters ----------------
  // ordena por atividades ou por Dependência; S.dir = -1 (maior primeiro) ou 1 (menor primeiro)
  function ordenar(lista) {
    const chave = x => S.ord === 'DC' ? (dcDe(x.v) ?? -1) : S.ord === 'COM' ? x.v.c : x.v.a;
    return lista.sort((a, b) => (a.fixo - b.fixo) || S.dir * (chave(a) - chave(b)) || b.v.a - a.v.a || a.nome.localeCompare(b.nome, 'pt-BR'));
  }
  function linhaRC(e, nome, cur, prev, medC, maxRef, cl) {
    const v = valor(cur, e), dc = dcDe(v), st = sta(dc, medC);
    const dcp = prev ? dcDe(valor(prev, e)) : null;
    const on = S.esc && S.esc.reg === e.reg && (S.esc.cl || null) === (e.cl || null);
    // barrinha horizontal: responde ao "Ordenar" (Atividades = com/sem chamada; Dependência = cor da situação)
    const hb = S.ord === 'DC'
      ? `<i style="width:${dc == null || !maxRef ? 0 : dc / maxRef * 100}%;background:${COR[st]}"></i>`
      : S.ord === 'COM' ? `<i style="width:${maxRef ? v.c / maxRef * 100 : 0}%;background:${COM}"></i>`
      : `<i style="width:${maxRef ? v.c / maxRef * 100 : 0}%;background:${COM}"></i><i style="width:${maxRef ? (v.a - v.c) / maxRef * 100 : 0}%;background:${SEM}"></i>`;
    const aberta = !cl && S.abertas.has(e.reg);
    const tg = cl ? '<span class="tgv"></span>' : `<button class="tg" data-exp="${esc(e.reg)}" aria-expanded="${aberta}" aria-label="${aberta ? 'Fechar' : 'Abrir'} os clusters de ${esc(nome)}">${IC.tg}</button>`;
    return `<div class="rw${cl ? ' cl' : ''}${on ? ' sel' : ''}">${tg}
      <button class="bd" data-reg="${esc(e.reg)}"${e.cl != null ? ` data-cl="${esc(e.cl)}"` : ''} aria-pressed="${on}"><span class="nm"><b>${esc(nome)}</b><small>${fmtInt(v.a)}</small></span>
        <span class="sb">${fmtInt(v.c)} com chamada · ${fmtInt(v.a - v.c)} sem</span><span class="hb">${hb}</span></button>
      <span class="dc"><span class="pill ${st} num">${pct(dc)}</span><small>${prev ? varDCc(dc, dcp) : '<span class="neu">—</span>'}</small></span></div>`;
  }
  function cardRegionais() {
    const cur = P[S.sel], prev = P[S.sel - 1];
    const ordBtn = (id, txt) => `<button data-ord="${id}" class="${S.ord === id ? 'on' : ''}" aria-pressed="${S.ord === id}">${txt}${S.ord === id ? (S.dir < 0 ? IC.down : IC.upA) : ''}</button>`;
    const regs = ordenar(Object.keys(cur.regs).map(nome => ({ nome, v: cur.regs[nome], fixo: nome === SEM_REGIONAL ? 1 : 0 })));
    const maxDe = l => S.ord === 'DC' ? Math.max(0, ...l.map(x => dcDe(x.v) ?? 0)) : S.ord === 'COM' ? Math.max(0, ...l.map(x => x.v.c)) : Math.max(0, ...l.map(x => x.v.a));
    const mxR = maxDe(regs);
    const corpo = regs.map(r => {
      const e = { reg: r.nome };
      let h = linhaRC(e, nomeReg(r.nome), cur, prev, medianas(P, e)[S.sel], mxR, false);
      if (S.abertas.has(r.nome)) {
        const cls = ordenar(Object.keys(r.v.cls).map(nome => ({ nome, v: r.v.cls[nome], fixo: 0 })));
        const n = S.qtd[r.nome] || CLUSTERS_PAGINA, mostra = cls.slice(0, n), resto = cls.length - mostra.length, mxC = maxDe(cls);
        h += mostra.map(c => { const ec = { reg: r.nome, cl: c.nome }; return linhaRC(ec, c.nome, cur, prev, medianas(P, ec)[S.sel], mxC, true); }).join('');
        if (resto > 0) h += `<div class="rw cl" style="border-top:0;padding:0 14px"><span></span><button class="mais" data-mais="${esc(r.nome)}">Exibir + ${Math.min(resto, CLUSTERS_PAGINA)} clusters</button></div>`;
      }
      return h;
    }).join('');
    const vsTxt = !prev ? '' : antTxt();
    return `<section class="card" id="cRegs"><div class="ch"><h2>Regionais · ${esc(rotuloCurto(cur))}</h2></div>
      <div class="ordbar"><span class="oic" role="img" aria-label="Ordenar" title="Ordenar">${IC.ord}</span><div class="seg">${ordBtn('ATIV', 'Atividades')}${ordBtn('COM', 'Com chamada')}${ordBtn('DC', 'Dependência')}</div></div>
      <div class="rcab"><span></span><span>${S.ord === 'DC' ? 'Barra: dependência' : S.ord === 'COM' ? 'Barra: com chamada' : 'Barra: atividades'}</span><span>Dep.</span></div>
      ${corpo}
      <div class="hint">Toque no nome para ver a regional ou o cluster no painel inteiro · seta abre os clusters · toque de novo na ordenação para inverter. Cor = situação contra a mediana ${demais()} da própria regional ou cluster${vsTxt ? `; embaixo, a variação contra ${vsTxt} (p.p.)` : ''}.</div></section>`;
  }

  function cardTabela(ini, k, meds) {
    const idx = [];
    if (S.todos) for (let i = P.length - 1; i >= 0; i--) idx.push(i);
    else for (let i = ini + k - 1; i >= ini; i--) idx.push(i);
    const nome = S.per === 'DIA' ? 'Dias' : S.per === 'SEMANA' ? 'Semanas' : 'Meses';
    const lin = idx.map(i => {
      const p = P[i], q = P[i - 1], v = valor(p), dc = dcDe(v), ast = p.completo ? '' : '*';
      const a = p.tipo === 'DIA' ? `${+p.inicio.slice(8, 10)}/${MES[+p.inicio.slice(5, 7) - 1]} <small>${WD[wdDe(p.inicio)]}</small>` : p.tipo === 'SEMANA' ? `${ddmm(p.inicio)}${ast}<small class="ate2">a ${ddmm(p.fim)}</small>` : rotuloCurto(p) + ast;
      const dz = p.tipo === 'DIA' ? '' : `<td class="num dz${p.completo ? '' : ' parc'}">${p.dias}/${p.diasPeriodo}</td>`;
      return `<tr data-i="${i}" class="${i === S.sel ? 'sel' : ''}"><td>${a}</td>${dz}<td class="num">${fmtInt(v.a)}</td><td class="num vr">${q ? varQ(v.a, valor(q).a, p.completo && q.completo, 'neu').replace(' ', '') : '—'}</td><td><span class="pill ${sta(dc, meds[i])} num">${pct(dc)}</span></td><td class="num vr">${q ? varDCc(dc, dcDe(valor(q))) : '—'}</td></tr>`;
    }).join('');
    return `<section class="card"><div class="ch"><h2>${nome}${S.wd >= 0 && S.per === 'DIA' ? ' · só ' + WDP[S.wd] : ''}</h2><button class="chip" data-act="todos">${S.todos ? 'Ver menos' : `Ver todos (${P.length})`} ${S.todos ? '' : IC.r}</button></div>
      <table><thead><tr><th>${S.per === 'DIA' ? 'Dia' : S.per === 'SEMANA' ? 'Semana' : 'Mês'}</th>${S.per === 'DIA' ? '' : '<th>Dias</th>'}<th>Ativ.</th><th>Var.</th><th>Dep.</th><th>Var. Dep.</th></tr></thead><tbody>${lin}</tbody></table>
      <div class="hint">Var. = variação das atividades (%) · Var. Dep. = em pontos percentuais; sempre contra ${antTxt()}.${S.per === 'DIA' ? '' : ` Dias = dias com dados ${S.per === 'SEMANA' ? 'da semana (seg a dom)' : 'do mês'}. * ${S.per === 'SEMANA' ? 'semana parcial' : 'mês parcial'} (sem variação de atividades).`}</div></section>`;
  }

  // ---------------- calendário (modo Dia): só os dias que existem no arquivo ----------------
  function abrirCal() {
    if (document.getElementById('calBg') || S.per !== 'DIA') return;
    const dias = lista('DIA'); if (!dias.length) return;
    const disp = new Set(dias.map(p => p.inicio)), atual = P[S.sel] ? P[S.sel].inicio : dias[dias.length - 1].inicio;
    const minM = dias[0].inicio.slice(0, 7), maxM = dias[dias.length - 1].inicio.slice(0, 7);
    let mesV = atual.slice(0, 7);
    const bg = document.createElement('div'); bg.className = 'sheet-bg'; bg.id = 'calBg';
    const desenha = () => {
      const [y, m] = mesV.split('-').map(Number), n = diasNoMes(y, m), w0 = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
      let cel = '';
      for (let i = 0; i < w0; i++) cel += '<span></span>';
      for (let d = 1; d <= n; d++) {
        const iso = `${mesV}-${String(d).padStart(2, '0')}`, dom = (w0 + d - 1) % 7 === 0;
        cel += disp.has(iso) ? `<button class="cd${iso === atual ? ' on' : ''}${dom ? ' dom' : ''}" data-dia="${iso}" aria-label="${esc(diaCurto(iso))}">${d}</button>` : `<span class="cd off" aria-hidden="true">${d}</span>`;
      }
      bg.innerHTML = `<div class="sheet cal" role="dialog" aria-modal="true" aria-label="Escolher o dia">
        <div class="caltop"><h3>Escolher o dia</h3><button class="calx" data-calx="1">✕ Fechar</button></div>
        <div class="calnav"><button class="a" data-calm="-1" ${mesV <= minM ? 'disabled' : ''} aria-label="Mês anterior">${IC.l}</button><b>${MESES_NOME[m - 1]} ${y}</b><button class="a" data-calm="1" ${mesV >= maxM ? 'disabled' : ''} aria-label="Próximo mês">${IC.r}</button></div>
        <div class="calg">${['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((x, i) => `<i class="${i === 0 ? 'dom' : ''}">${x}</i>`).join('')}${cel}</div>
        <div class="hint">Só os dias com dados: ${fmtData(dias[0].inicio)} a ${fmtData(dias[dias.length - 1].inicio)}.${S.wd >= 0 ? ` Escolher um dia que não é ${WDL[S.wd]} desliga o filtro de dia da semana.` : ''}</div></div>`;
    };
    const fechar = () => { bg.remove(); document.removeEventListener('keydown', tecla); };
    const tecla = e => { if (e.key === 'Escape') fechar(); };
    bg.addEventListener('click', e => {
      e.stopPropagation();
      if (e.target === bg || e.target.closest('[data-calx]')) { fechar(); return; }
      const mv = e.target.closest('[data-calm]');
      if (mv && !mv.disabled) { const [y, m] = mesV.split('-').map(Number), t = new Date(Date.UTC(y, m - 1 + +mv.dataset.calm, 1)); mesV = t.toISOString().slice(0, 7); desenha(); return; }
      const b = e.target.closest('[data-dia]');
      if (b) {
        const iso = b.dataset.dia;
        if (S.wd >= 0 && wdDe(iso) !== S.wd) S.wd = -1;
        S.alvo = iso; fechar(); manter(() => {});
      }
    });
    document.addEventListener('keydown', tecla);
    desenha(); document.body.appendChild(bg);
  }

  // ---------------- desenho ----------------
  function render(anima) {
    const m = $('#main');
    const porTipo = t => lista(t).length;
    document.querySelectorAll('#segPer [data-per]').forEach(b => { b.classList.toggle('on', b.dataset.per === S.per); b.disabled = !porTipo(b.dataset.per); });
    $('.sub').style.top = $('header').offsetHeight + 'px';
    if (!D) {
      m.innerHTML = `${prob ? `<div class="bstrip bad"><button aria-expanded="true"><span class="tx">${esc(prob.titulo)}</span></button><div class="det"><ul>${prob.itens.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>` : ''}<div class="card vazio"><p>Nenhum dado ainda.</p><button class="btn" data-act="buscar">Tentar de novo</button></div>`;
      $('#bLimpar').disabled = true; return;
    }
    if (!porTipo(S.per)) S.per = porTipo('DIA') ? 'DIA' : 'MES';
    P = periodos();
    if (!P.length) { S.wd = -1; P = periodos(); }
    if (S.alvo) { const i = P.findIndex(p => p.inicio === S.alvo); if (i >= 0) { S.sel = i; S.fim = null; } S.alvo = null; }
    if (S.sel == null || S.sel >= P.length) S.sel = P.length - 1;
    if (S.fim == null || S.fim >= P.length) S.fim = P.length - 1;
    const k = Math.min(JANELA, P.length);
    if (S.sel > S.fim) S.fim = S.sel;
    if (S.sel < S.fim - k + 1) S.fim = S.sel + k - 1;
    S.fim = Math.max(k - 1, Math.min(P.length - 1, S.fim));
    const ini = S.fim - k + 1;
    const meds = medianas(P, S.esc);
    m.classList.toggle('anima', !!anima);
    m.innerHTML = faixa() + cardPrincipal(ini, k, meds) + cardRegionais() + cardTabela(ini, k, meds) +
      `<div class="footer">Dependência de Campo v${APP_VERSION} · dados até ${fmtData(D.dataRef)}</div>`;
    $('#bLimpar').disabled = naMaisRecente() && !S.esc;
  }
  function naMaisRecente() {
    const todos = lista(S.per), ult = todos[todos.length - 1], cur = P[S.sel];
    return S.wd < 0 && !!cur && !!ult && cur.inicio === ult.inicio;
  }
  const reinicia = () => { S.sel = null; S.fim = null; S.todos = false; };
  const manter = fn => { const y = scrollY; fn(); render(false); scrollTo(0, y); };

  // ---------------- ações ----------------
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-per],[data-wd],[data-act],[data-i],[data-reg],[data-exp],[data-ord],[data-mais],#bLimpar');
    if (!b) { if (S.menu) manter(() => { S.menu = false; }); return; }
    const d = b.dataset;
    if (b.id === 'bLimpar') { if (!b.disabled) { S.wd = -1; S.esc = null; reinicia(); render(true); scrollTo({ top: 0, behavior: 'smooth' }); toast('Voltou para a data mais recente e todas as regionais.'); } return; }
    if (!D && d.act !== 'buscar') return;
    if (d.per) { if (S.per !== d.per) { S.per = d.per; S.wd = -1; reinicia(); render(true); } return; }
    if (d.wd != null) { const w = +d.wd; S.menu = false; if (w !== S.wd) { S.wd = w; reinicia(); render(true); } else manter(() => {}); return; }
    if (d.act === 'menu') { manter(() => { S.menu = !S.menu; }); return; }
    if (S.menu) S.menu = false;   // qualquer outro toque fecha o menu
    if (d.i != null) { manter(() => { S.sel = +d.i; }); return; }
    if (d.exp != null) { manter(() => { if (S.abertas.has(d.exp)) S.abertas.delete(d.exp); else S.abertas.add(d.exp); }); return; }
    if (d.ord) { manter(() => { if (S.ord === d.ord) S.dir = -S.dir; else { S.ord = d.ord; S.dir = -1; } }); return; }
    if (d.mais != null) { manter(() => { S.qtd[d.mais] = (S.qtd[d.mais] || CLUSTERS_PAGINA) + CLUSTERS_PAGINA; }); return; }
    if (d.reg != null) {
      manter(() => {
        const e2 = { reg: d.reg }; if (d.cl != null) e2.cl = d.cl;
        const igual = S.esc && S.esc.reg === e2.reg && (S.esc.cl || null) === (e2.cl || null);
        S.esc = igual ? null : e2;
      });
      if (S.esc) toast(`Painel mostrando: ${escNome(S.esc)}`);
      return;
    }
    if (d.act === 'cal') { abrirCal(); return; }
    if (d.act === 'prev' && S.sel > 0) { manter(() => { S.sel--; }); return; }
    if (d.act === 'next' && S.sel < P.length - 1) { manter(() => { S.sel++; }); return; }
    if (d.act === 'semesc') { manter(() => { S.esc = null; }); return; }
    if (d.act === 'faixa') { manter(() => { S.faixa = !S.faixa; }); return; }
    if (d.act === 'buscar') { buscar(true); return; }
    if (d.act === 'todos') { manter(() => { S.todos = !S.todos; }); return; }
  });
  document.addEventListener('keydown', e => {
    if (!D) return;
    if (e.key === 'Escape' && S.menu) { manter(() => { S.menu = false; }); return; }
    if (e.key === 'ArrowLeft' && S.sel > 0) manter(() => { S.sel--; });
    if (e.key === 'ArrowRight' && S.sel < P.length - 1) manter(() => { S.sel++; });
  });
  // arrastar para o lado no card principal troca o período
  let x0 = null, y0 = null;
  document.addEventListener('touchstart', e => { const ok = e.target.closest('#cPrin'); x0 = ok ? e.touches[0].clientX : null; y0 = ok ? e.touches[0].clientY : null; }, { passive: true });
  document.addEventListener('touchend', e => {
    if (x0 == null || !D) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx)) return;
    if (dx > 0 && S.sel > 0) manter(() => { S.sel--; }); else if (dx < 0 && S.sel < P.length - 1) manter(() => { S.sel++; });
  }, { passive: true });

  // exposto só para os testes automáticos
  window.DCPainel = { versao: APP_VERSION, processar, mediana, sta, estado: () => ({ D, S, P }) };

  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
  iniciar();
})();
