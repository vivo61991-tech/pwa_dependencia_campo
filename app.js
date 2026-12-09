/* Painel - Dependência de Campo — app */
(function () {
  'use strict';
  const APP_VERSION = '1.0.0';
  const $ = s => document.querySelector(s);
  const main = $('#main');
  $('#ver').textContent = 'v' + APP_VERSION;

  // ---------------- Regras ----------------
  const LIMITE = { DIA: 7, MES: 7 };          // colunas nos gráficos: 7 dias / 6 meses anteriores + atual
  const ATENCAO = 0.10;                        // até 10% acima da mediana = Em atenção; acima disso = Crítico
  const CLUSTERS_PAGINA = 20;                  // clusters exibidos por vez ao abrir uma regional
  const SEM_REGIONAL = 'Não identificado';
  const OBRIG = ['PERIODO', 'DATA', 'QUANTIDADE_DIAS', 'REGIONAL', 'CLUSTER_', 'QTD_ATIVIDADES', 'QTD_ATIVIDADES_COM_CHAMADA'];

  // ---------------- Formatação ----------------
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtInt = v => Math.round(v).toLocaleString('pt-BR');
  const fmtPct = v => v == null ? '—' : (v * 100).toFixed(1).replace('.', ',') + '%';
  const p1 = v => (v * 100).toFixed(1).replace('.', ',');
  const r1 = v => Math.round(Math.round(v * 100) / 10) / 10;           // 1 casa sem erro de ponto flutuante
  const MESES = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
  const MESES_NOME = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const SEMANA_ABR = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
  const DIAS_SEMANA = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  const WD_PLURAL = ['domingos', 'segundas-feiras', 'terças-feiras', 'quartas-feiras', 'quintas-feiras', 'sextas-feiras', 'sábados'];
  const WD_ULTIMO = ['Último domingo', 'Última segunda', 'Última terça', 'Última quarta', 'Última quinta', 'Última sexta', 'Último sábado'];
  const WD_ANTERIOR = ['o domingo anterior', 'a segunda anterior', 'a terça anterior', 'a quarta anterior', 'a quinta anterior', 'a sexta anterior', 'o sábado anterior'];
  const ymd = s => s.split('-').map(Number);
  const wdDe = r => { const [y, m, d] = ymd(r.inicio); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); };
  const diasNoMes = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
  function rotulo(r, curto) {
    const [y, m, d] = ymd(r.inicio);
    if (r.tipo === 'DIA') return curto ? String(d) : `${String(d).padStart(2, '0')}/${MESES[m - 1]}`;
    return curto ? MESES[m - 1] : `${MESES[m - 1]}/${String(y).slice(2)}${r.completo ? '' : '*'}`;
  }
  const ddmm = r => { const [, m, d] = ymd(r.inicio); return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`; };
  const fmtData = iso => { const [y, m, d] = ymd(iso); return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${String(y).slice(2)}`; };
  const fmtDT = ms => new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
  const nomeReg = n => n.replace(/^Regional\s+/i, '');
  const Cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  function toast(msg, ms = 2600) {
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), ms);
  }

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
  let D = null;              // dados em uso
  let info = null;           // { origem, quando }
  let banner = null;         // { tipo, html }
  let modo = 'DIA';
  let filtroDia = null;      // 0..6 ou null
  let sel = null;            // período selecionado (tipo+inicio)
  let escopo = null;         // null = todas | { reg } | { reg, cl }
  const abertas = new Set(); // regionais abertas
  const qtdCl = {};          // clusters exibidos por regional
  let ordCl = 'ATIV';        // ATIV | DC

  const idDe = r => r.tipo + r.inicio;
  const zero = { a: 0, c: 0 };
  function valor(p, e = escopo) {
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
  function status(dc, med) {
    if (dc == null || med == null) return 'NA';
    if (dc <= med + 1e-12) return 'VERDE';
    return dc <= med * (1 + ATENCAO) + 1e-12 ? 'AMARELO' : 'VERMELHO';
  }
  const ST_NOME = { VERDE: 'Normal', AMARELO: 'Em atenção', VERMELHO: 'Crítico', NA: 'Sem dados' };
  function serieDe(t) {
    let s = D.per.filter(p => p.tipo === t);
    if (t === 'DIA' && filtroDia != null) { const f = s.filter(p => wdDe(p) === filtroDia); if (f.length) s = f; else filtroDia = null; }
    return s;
  }
  const escNome = e => !e ? 'Todas as regionais' : e.cl ? `${nomeReg(e.reg)} › ${e.cl}` : nomeReg(e.reg);

  // variações — Dependência maior é pior: ▲ vermelho / ▼ verde
  const seta = a => a === 0 ? '' : a > 0 ? '▲ ' : '▼ ';
  const ppDC = v => { const a = r1(v * 100); return `<span class="dlt ${a === 0 ? 'neu' : a > 0 ? 'down' : 'up'}">${seta(a)}${Math.abs(a).toFixed(1).replace('.', ',')} p.p.</span>`; };
  const pcNeu = v => { const a = r1(v * 100); return `<span class="dlt neu">${seta(a)}${Math.abs(a).toFixed(1).replace('.', ',')}%</span>`; };
  const varAtiv = (r, ant) => !ant || !r.completo || !ant.completo ? null : (() => { const a = valor(r).a, b = valor(ant).a; return b > 0 ? a / b - 1 : null; })();
  const varDC = (r, ant) => { if (!ant) return null; const a = dcDe(valor(r)), b = dcDe(valor(ant)); return a == null || b == null ? null : a - b; };
  const nomePrev = (t, r) => t === 'DIA' ? rotulo(r) : rotulo(r).replace('*', '');

  // ---------------- Carga ----------------
  async function iniciar() {
    try { const s = await carregar(); if (s) { D = s.dados; info = { origem: 'cópia', quando: s.recebidoEm }; render(); } }
    catch (e) { banner = { tipo: 'bad', html: `Não foi possível ler a cópia salva no aparelho: ${esc(e.message)}` }; }
    await buscar(false);
  }
  async function buscar(manual) {
    let texto;
    try {
      const r = await fetch('data.txt?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      texto = await r.text();
    } catch (e) {
      banner = D ? { tipo: 'warn', html: `Sem conexão com o <code>data.txt</code> — mostrando a última cópia válida do aparelho (${esc(fmtDT(info.quando))}).` }
        : { tipo: 'bad', html: `Não foi possível baixar o <code>data.txt</code> (${esc(e.message)}) e ainda não há cópia no aparelho.` };
      render(); return;
    }
    const res = processar(texto);
    if (!res.ok) {
      banner = { tipo: 'bad', html: `O <code>data.txt</code> publicado tem erros e foi <b>ignorado</b>${D ? ' — mostrando os últimos dados válidos' : ''}:<ul>${res.erros.map(e => `<li>${esc(e)}</li>`).join('')}</ul>` };
      render(); return;
    }
    const agora = Date.now();
    try { await salvar({ id: 'atual', recebidoEm: agora, dados: res.dados }); banner = null; }
    catch (e) { banner = { tipo: 'bad', html: `Os dados foram lidos, mas <b>não foram salvos</b> no aparelho (${esc(e.message)}). Sem internet, o painel não abrirá estes dados.` }; }
    D = res.dados; info = { origem: 'publicado', quando: agora };
    if (res.avisos.length && !banner) banner = { tipo: 'warn', html: `Avisos do arquivo:<ul>${res.avisos.map(a => `<li>${esc(a)}</li>`).join('')}</ul>` };
    render();
    if (manual) toast('Dados atualizados');
  }

  // ---------------- Painel ----------------
  function manterRolagem(fn) { const y = window.scrollY; fn(); render(); window.scrollTo(0, y); }
  function render() {
    const ban = banner ? `<div class="banner ${banner.tipo}">${banner.html}</div>` : '';
    if (!D) { main.innerHTML = `${ban}<div class="card empty"><p>Nenhum dado ainda.</p><button class="btn" id="bTentar">Tentar de novo</button></div>`; $('#bTentar').onclick = () => buscar(true); return; }
    const por = t => D.per.filter(p => p.tipo === t);
    if (!por(modo).length) { modo = por('DIA').length ? 'DIA' : 'MES'; sel = null; }
    const serie = serieDe(modo);
    const items = serie.slice(-LIMITE[modo]);
    if (sel && !items.some(r => idDe(r) === sel)) sel = null;
    const selRow = sel ? items.find(r => idDe(r) === sel) : null;
    main.innerHTML = `${ban}
      <div class="card topbar">
        <div class="seg" role="tablist" aria-label="Período">
          ${['DIA', 'MES'].map(t => `<button role="tab" data-m="${t}" class="${modo === t ? 'on' : ''}" ${por(t).length ? '' : 'disabled'}>${t === 'DIA' ? 'Dia' : 'Mês'}</button>`).join('')}
        </div>
        <div class="meta-line"><span>Dados até <b>${fmtData(D.dataRef)}</b></span><span>${info.origem === 'publicado' ? 'atualizado' : 'cópia de'} ${fmtDT(info.quando)}</span></div>
        ${escopo ? `<button class="selchip escchip" id="bEsc"><span>Vendo: <b>${esc(escNome(escopo))}</b> · toque para ver todas</span><span aria-hidden="true">✕</span></button>` : ''}
        ${selRow ? `<button class="selchip" id="bLimpar"><span>Selecionado: <b>${esc(rotulo(selRow))}</b> · toque para limpar</span><span aria-hidden="true">✕</span></button>` : ''}
      </div>
      <div id="pag">${painel(modo, items, serie, selRow)}</div>
      <div class="card small muted">${fmtInt(D.linhas)} linhas no <code>data.txt</code> · dias de ${fmtData(por('DIA')[0] ? por('DIA')[0].inicio : D.dataRef)} a ${fmtData(D.dataRef)}.
        <div style="margin-top:10px"><button class="btn sec" id="bAtual">Buscar dados novos</button></div></div>`;
    main.querySelectorAll('.seg[role=tablist] button').forEach(b => b.onclick = () => { if (b.dataset.m !== modo) setModo(b.dataset.m); });
    if ($('#bEsc')) $('#bEsc').onclick = () => manterRolagem(() => { escopo = null; });
    if ($('#bLimpar')) $('#bLimpar').onclick = () => manterRolagem(() => { sel = null; });
    $('#bAtual').onclick = () => buscar(true);
    main.querySelectorAll('.wdf button[data-wd]').forEach(b => b.onclick = () => manterRolagem(() => { const w = +b.dataset.wd; filtroDia = filtroDia === w ? null : w; sel = null; }));
    if ($('#bWdx')) $('#bWdx').onclick = () => manterRolagem(() => { filtroDia = null; sel = null; });
    ligarToques(items);
  }

  function painel(t, items, serie, selRow) {
    const cur = selRow || items[items.length - 1];
    const ic = serie.indexOf(cur), prev = ic > 0 ? serie[ic - 1] : null;
    const meds = medianas(serie, escopo);
    const medCur = meds[ic];
    const v = valor(cur), dc = dcDe(v);
    const st = status(dc, medCur);
    const kc = selRow ? 'kpi ksel' : 'kpi';
    const vsPrev = prev ? ` vs ${esc(nomePrev(t, prev))}` : '';
    const dDC = varDC(cur, prev), dAt = varAtiv(cur, prev);
    const fd = t === 'DIA' ? filtroDia : null;
    const sDC = dDC == null ? 'sem período anterior' : `${ppDC(dDC)}${vsPrev}`;
    const sAt = !prev ? 'sem período anterior' : dAt == null ? '<span class="parc">parcial</span> · sem variação' : `${pcNeu(dAt)}${vsPrev}`;
    const tituloPer = t === 'DIA' ? (fd != null && !selRow ? WD_ULTIMO[fd] : selRow ? 'Dia selecionado' : 'Último dia') : selRow ? 'Mês selecionado' : 'Último mês';
    const valorPer = t === 'DIA' ? fmtData(cur.inicio) : `${MESES_NOME[ymd(cur.inicio)[1] - 1]}/${cur.inicio.slice(2, 4)}`;
    const sitPer = t === 'DIA' ? DIAS_SEMANA[wdDe(cur)] : cur.completo ? `completo · ${cur.dias} dias` : `<b class="dias">incompleto</b> · ${cur.dias} de ${cur.diasPeriodo} dias`;
    const k = `
      <div class="${kc} kdc"><div class="l">Dependência de Campo</div><div class="v">${fmtPct(dc)}</div><div class="s">${sDC}</div></div>
      <div class="${kc} kat"><div class="l">Atividades</div><div class="v">${fmtInt(v.a)}</div><div class="s">${sAt}</div></div>
      <div class="${kc} kmed"><div class="l">Distância da mediana</div><div class="v">${dc == null || medCur == null ? '—' : ppDC(dc - medCur)}</div><div class="s"><span class="pill ${st}">${ST_NOME[st]}</span> mediana ${fmtPct(medCur)}</div></div>
      <div class="${kc} kper"><div class="l">${tituloPer}</div><div class="v">${esc(valorPer)}</div><div class="s">${sitPer}</div></div>`;
    const diasDisp = t === 'DIA' ? new Set(D.per.filter(p => p.tipo === 'DIA').map(wdDe)) : null;
    const filtro = t !== 'DIA' ? '<div style="height:12px"></div>' : `
      <div class="wdf" role="group" aria-label="Comparar o mesmo dia da semana">
        ${[0, 1, 2, 3, 4, 5, 6].map(w => `<button data-wd="${w}" class="${w === 0 ? 'dom' : ''}${fd === w ? ' on' : ''}" aria-pressed="${fd === w}" ${diasDisp.has(w) ? '' : 'disabled'}>${SEMANA_ABR[w]}</button>`).join('')}
        ${fd != null ? '<button class="wdx" id="bWdx" aria-label="Voltar aos dias corridos">✕</button>' : ''}
      </div>`;
    const porTxt = t === 'DIA' ? (fd != null ? ` · ${WD_PLURAL[fd]}` : ' por dia') : ' por mês';
    const sub = `<small>${esc(escNome(escopo))}</small>`;
    const dica = 'Toque numa coluna para selecionar · toque de novo para limpar.';
    const cap = selRow ? esc(detalhe(selRow)) : fd != null ? `Só ${WD_PLURAL[fd]} · ${items.length} mais recentes. ${dica}` : dica;
    const medItems = items.map(r => meds[serie.indexOf(r)]);
    return `
      <div class="kpis">${k}</div>
      ${filtro}
      <div class="card chart"><h2>Atividades e Dependência${porTxt}${sub}</h2>${chartAtiv(items, t)}
        <div class="legend"><span><i style="background:var(--barCom)"></i>com chamada</span><span><i style="background:var(--barSem)"></i>sem chamada</span><span><i class="ln mk"></i>Dependência de Campo (eixo à direita)</span></div>
        <div class="cap${selRow ? ' capsel' : ''}">${selRow ? cap : t === 'MES' ? 'Hachurado = mês em aberto (total parcial). ' + dica : cap}</div></div>
      <div class="card chart"><h2>Dependência de Campo${porTxt}${sub}</h2>${chartDC(items, t, medItems)}
        <div class="legend"><span><i style="background:var(--verdeS)"></i>Normal</span><span><i style="background:var(--amareloS)"></i>Em atenção</span><span><i style="background:var(--vermelhoS)"></i>Crítico</span>${t === 'MES' ? '<span><i style="background:repeating-linear-gradient(45deg,var(--p300) 0 3px,transparent 3px 6px)"></i>mês aberto</span>' : ''}<span><i class="ln"></i>mediana dos demais ${t === 'DIA' ? (fd != null ? WD_PLURAL[fd] : 'dias') : 'meses'}</span></div>
        <div class="cap${selRow ? ' capsel' : ''}">${selRow ? cap : `Normal = na mediana ou abaixo · Em atenção = até ${Math.round(ATENCAO * 100)}% acima · Crítico = mais de ${Math.round(ATENCAO * 100)}% acima.`}</div></div>
      ${cardRegionais(t, cur, serie)}
      ${tabela(t, items, serie, fd)}`;
  }
  function detalhe(r) {
    const v = valor(r);
    return `${rotulo(r)}${r.tipo === 'MES' ? ` (${r.completo ? r.dias + ' dias' : r.dias + ' de ' + r.diasPeriodo + ' dias'})` : ''} — Dependência ${fmtPct(dcDe(v))} · ${fmtInt(v.a)} atividades · ${fmtInt(v.c)} com chamada · ${fmtInt(v.a - v.c)} sem chamada`;
  }

  // ---------------- Regionais e clusters ----------------
  function linhaEsc(e, cur, serie, ic, cls) {
    const v = valor(cur, e), dc = dcDe(v);
    const meds = medianas(serie, e), st = status(dc, meds[ic]);
    const prev = ic > 0 ? serie[ic - 1] : null;
    const dv = prev ? (() => { const b = dcDe(valor(prev, e)); return dc == null || b == null ? null : dc - b; })() : null;
    const on = escopo && escopo.reg === e.reg && (escopo.cl || null) === (e.cl || null);
    return `<button class="rgb${on ? ' sel' : ''}" data-reg="${esc(e.reg)}"${e.cl ? ` data-cl="${esc(e.cl)}"` : ''} aria-pressed="${on}">
      <span class="nm"><b>${esc(e.cl || nomeReg(e.reg))}</b><small>${fmtInt(v.a)} ativ. · ${fmtInt(v.c)} com chamada</small></span>
      <span class="vl"><span class="pill ${st}">${fmtPct(dc)}</span><small>${dv == null ? '<span class="dlt neu">—</span>' : ppDC(dv)}</small></span></button>`;
  }
  function cardRegionais(t, cur, serie) {
    const ic = serie.indexOf(cur);
    const regs = Object.keys(cur.regs).sort((a, b) => (a === SEM_REGIONAL) - (b === SEM_REGIONAL) || cur.regs[b].a - cur.regs[a].a);
    const per = t === 'DIA' ? fmtData(cur.inicio) : rotulo(cur);
    const corpo = regs.map(reg => {
      const aberta = abertas.has(reg);
      let cl = '';
      if (aberta) {
        const R = cur.regs[reg];
        const nomes = Object.keys(R.cls).sort((a, b) => ordCl === 'DC'
          ? (dcDe(R.cls[b]) ?? -1) - (dcDe(R.cls[a]) ?? -1) || R.cls[b].a - R.cls[a].a
          : R.cls[b].a - R.cls[a].a);
        const n = qtdCl[reg] || CLUSTERS_PAGINA, mostra = nomes.slice(0, n), resto = nomes.length - mostra.length;
        cl = `<div class="cls">
          <div class="ord"><span>Ordenar</span><div class="seg"><button data-ord="ATIV" class="${ordCl === 'ATIV' ? 'on' : ''}">Atividades</button><button data-ord="DC" class="${ordCl === 'DC' ? 'on' : ''}">Dependência</button></div></div>
          ${mostra.map(c => linhaEsc({ reg, cl: c }, cur, serie, ic)).join('')}
          ${resto > 0 ? `<button class="mais" data-mais="${esc(reg)}">Exibir + ${Math.min(resto, CLUSTERS_PAGINA)} clusters</button>` : ''}</div>`;
      }
      return `<div class="rg"><div class="rgl">${linhaEsc({ reg }, cur, serie, ic)}
        <button class="exp" data-exp="${esc(reg)}" aria-expanded="${aberta}" aria-label="${aberta ? 'Fechar' : 'Abrir'} clusters de ${esc(nomeReg(reg))}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button></div>${cl}</div>`;
    }).join('');
    return `<div class="card" id="cRegs"><h2>Regionais<small>${esc(per)} · toque para filtrar os gráficos · seta abre os clusters</small></h2>${corpo}
      <div class="small muted" style="margin-top:8px">Valor = Dependência de Campo do ${t === 'DIA' ? 'dia' : 'mês'}, na cor da situação contra a mediana dos demais ${t === 'DIA' ? (filtroDia != null ? WD_PLURAL[filtroDia] : 'dias') : 'meses'} da própria regional/cluster. Abaixo, a variação contra ${t === 'DIA' ? (filtroDia != null ? WD_ANTERIOR[filtroDia] : 'o dia anterior') : 'o mês anterior'}.</div></div>`;
  }

  // ---------------- Tabela de períodos ----------------
  function tabela(t, items, serie, fd) {
    const tdV = (a, suf, inv) => a == null ? '<td class="tv nd">—</td>' : (() => { const x = r1(a * 100); const cls = inv ? 'neu' : x === 0 ? 'neu' : x > 0 ? 'down' : 'up'; return `<td class="tv"><span class="dlt ${cls}">${x === 0 ? '' : x > 0 ? '▲' : '▼'}${Math.abs(x).toFixed(1).replace('.', ',')}${suf}</span></td>`; })();
    const meds = medianas(serie, escopo);
    return `<div class="card"><h2>${t === 'DIA' ? (fd != null ? Cap(WD_PLURAL[fd]) : 'Dias') : 'Meses'}<small>${esc(escNome(escopo))}</small></h2><div style="overflow-x:auto"><table class="conf">
      <thead><tr><th>${t === 'DIA' ? 'DIA' : 'MÊS'}</th>${t === 'DIA' ? '' : '<th>DIAS</th>'}<th>ATIV.</th><th>VAR.</th><th>DEP.</th><th>VAR. DEP.</th></tr></thead><tbody>
      ${[...items].reverse().map(r => { const i = serie.indexOf(r), ant = serie[i - 1], v = valor(r), dc = dcDe(v);
        return `<tr data-id="${idDe(r)}" class="${idDe(r) === sel ? 'sel' : ''}"><td>${esc(rotulo(r))}</td>${t === 'DIA' ? '' : `<td class="${r.completo ? '' : 'dias-aberto'}">${r.completo ? r.dias : r.dias + '/' + r.diasPeriodo}</td>`}
        <td>${fmtInt(v.a)}</td>${tdV(varAtiv(r, ant), '%', true)}<td><span class="pill ${status(dc, meds[i])}">${fmtPct(dc)}</span></td>${tdV(varDC(r, ant), '', false)}</tr>`; }).join('')}
      </tbody></table></div>
      <div class="small muted" style="margin-top:6px">VAR. = variação de atividades (%) · VAR. DEP. = variação da Dependência (p.p.), sempre contra ${t === 'DIA' ? (fd != null ? WD_ANTERIOR[fd] : 'o dia anterior') : 'o mês anterior'}.${t === 'MES' ? ' Mês aberto: DIAS mostra dias até agora / dias do mês; a variação de atividades só aparece com o mês fechado.' : ''}</div></div>`;
  }

  // ---------------- Gráficos (SVG) ----------------
  const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const corSt = s => s === 'VERDE' ? css('--verdeS') : s === 'AMARELO' ? css('--amareloS') : s === 'VERMELHO' ? css('--vermelhoS') : css('--line');
  const halo = () => `paint-order="stroke" stroke="${css('--card')}" stroke-width="3" stroke-linejoin="round"`;
  const opac = r => sel && idDe(r) !== sel ? ' opacity=".42"' : '';
  function numCurto(v, largo) {
    if (largo) return fmtInt(v);
    if (v >= 1000) return (v / 1000).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + 'k';
    return String(Math.round(v));
  }
  function faixaSel(items, L, bw, T, h) {
    const i = items.findIndex(r => idDe(r) === sel);
    return i < 0 ? '' : `<rect x="${L + i * bw + 1}" y="${T - 14}" width="${bw - 2}" height="${h + 14}" rx="6" fill="${css('--selbg')}" stroke="${css('--selln')}" stroke-width="1"/>`;
  }
  function xLabels(items, t, L, bw, H) {
    return items.map((d, i) => {
      const cx = L + i * bw + bw / 2, s = idDe(d) === sel, cor = s ? css('--selink') : css('--ink2');
      if (t === 'DIA') {
        const wd = wdDe(d), dom = wd === 0;
        return `<text x="${cx}" y="${H - 22}" font-size="10.5" font-weight="${s ? 800 : 600}" text-anchor="middle" fill="${dom ? css('--vermelho') : cor}">${filtroDia != null ? ddmm(d) : rotulo(d, true)}</text>
          <text x="${cx}" y="${H - 8}" font-size="9.5" font-weight="${dom || s ? 700 : 400}" text-anchor="middle" fill="${dom ? css('--vermelho') : s ? css('--selink') : css('--ink3')}">${SEMANA_ABR[wd]}</text>`;
      }
      return `<text x="${cx}" y="${H - 22}" font-size="10.5" font-weight="${s ? 800 : 600}" text-anchor="middle" fill="${cor}">${rotulo(d, true)}</text>
        <text x="${cx}" y="${H - 8}" font-size="9.5" text-anchor="middle" fill="${s ? css('--selink') : d.completo ? css('--ink3') : css('--user')}" font-weight="${d.completo && !s ? 400 : 700}">${d.dias}d</text>`;
    }).join('');
  }
  const RAIO = 4;
  function barra(x, yTop, w, yBase, fill, raio = true) {
    const h = Math.max(0, yBase - yTop); if (h <= 0) return '';
    const r = raio ? Math.min(RAIO, w / 2, h) : 0;
    return `<path d="M${x},${yBase} V${yTop + r} A${r},${r} 0 0 1 ${x + r},${yTop} H${x + w - r} A${r},${r} 0 0 1 ${x + w},${yTop + r} V${yBase} Z" fill="${fill}"/>`;
  }
  const largura = bw => Math.max(8, Math.min(28, bw * 0.56));
  const hits = (items, L, bw, T, h) => items.map((d, i) => `<rect class="hit" data-i="${i}" x="${L + i * bw}" y="${T - 14}" width="${bw}" height="${h + 14}" fill="transparent"/>`).join('');
  const hatch = id => `<defs><pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3" height="6" fill="#fff" fill-opacity=".5"/></pattern></defs>`;
  function passo(max, alvo) { const bruto = max / alvo, p = Math.pow(10, Math.floor(Math.log10(bruto))), n = bruto / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; }

  // barras empilhadas (embaixo: com chamada; em cima: sem chamada) + linha da Dependência (eixo direito)
  function chartAtiv(items, t) {
    const W = 360, H = 226, L = 28, R = 28, T = 24, B = 40, iw = W - L - R, ih = H - T - B;
    const vs = items.map(d => valor(d));
    const maxA = Math.max(...vs.map(v => v.a), 1);
    const stA = passo(maxA, 4), max = Math.ceil(maxA * 1.02 / stA) * stA;
    const y = v => T + ih - v / max * ih;
    const dcs = vs.map(dcDe).filter(v => v != null);
    // eixo direito: a linha fica na faixa de cima, acima da maioria das barras
    const dMin = Math.min(...dcs, 0.5), dMax = Math.max(...dcs, 0);
    const amp = Math.max(dMax - dMin, 0.01);
    const stD = passo(amp * 2.4, 4);
    const hi = Math.ceil((dMax + amp * 0.25) / stD) * stD;
    const lo = Math.max(0, hi - stD * Math.max(4, Math.ceil((hi - dMin + amp * 1.2) / stD)));
    const yn = v => T + ih - (v - lo) / (hi - lo) * ih;
    const bw = iw / items.length, w = largura(bw), largo = bw >= 40, fs = bw >= 34 ? 9.5 : bw >= 24 ? 8.5 : 7.5;
    let g = '';
    for (let v = 0; v <= max + 1e-9; v += stA) g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="${css('--line')}"/><text x="${L - 3}" y="${y(v) + 3}" font-size="7.5" text-anchor="end" fill="${css('--ink3')}">${v >= 1000 ? (v / 1000).toLocaleString('pt-BR') + 'k' : Math.round(v)}</text>`;
    for (let v = lo; v <= hi + 1e-9; v += stD) g += `<text x="${W - R + 3}" y="${yn(v) + 3}" font-size="7.5" text-anchor="start" fill="${css('--laranjaL')}">${(v * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%</text>`;
    const bars = items.map((d, i) => {
      const v = vs[i], x0 = L + i * bw + (bw - w) / 2, yb = y(0), yc = y(v.c), yt = y(v.a);
      return `<g${opac(d)}>${barra(x0, yt, w, yb, css('--barSem'))}${barra(x0, yc, w, yb, css('--barCom'), v.c === v.a)}${!d.completo ? barra(x0, yt, w, yb, 'url(#hatchA)') : ''}</g>`;
    }).join('');
    const labs = items.map((d, i) => { const s = idDe(d) === sel; return `<text x="${L + i * bw + bw / 2}" y="${(y(vs[i].a) - 5).toFixed(1)}" font-size="${s ? fs + .5 : fs}" font-weight="700" text-anchor="middle" fill="${s ? css('--selink') : css('--ink2')}" ${halo()}${opac(d)}>${numCurto(vs[i].a, largo)}</text>`; }).join('');
    const pts = items.map((d, i) => { const dc = dcDe(vs[i]); return dc == null ? null : [L + i * bw + bw / 2, yn(dc), d, dc]; }).filter(Boolean);
    // rótulo da Dependência: em cima, embaixo ou ao lado do marcador, onde não encavalar
    const fsN = bw >= 34 ? 9 : bw >= 24 ? 8.5 : 7.5;
    const curva = amostrasCurva(pts);
    const obst = items.map((d, i) => { const x = L + i * bw + bw / 2, yv = y(vs[i].a) - 5, hw = numCurto(vs[i].a, largo).length * fs * 0.3 + 1.5; return [x - hw, yv - fs * 0.95 - 1.5, x + hw, yv + fs * 0.25 + 1.5]; })
      .concat(pts.map(p => { const r = (idDe(p[2]) === sel ? 5 : 3.6) + 1.6; return [p[0] - r, p[1] - r, p[0] + r, p[1] + r]; }));
    const area = [L - 2, 2, W - R + 2, y(0) - 1];
    const sobre = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
    const rot = pts.map(p => {
      const [x, py, d, dc] = p, sl = idDe(d) === sel, rr = sl ? 5 : 3.6, f = sl ? fsN + .5 : fsN;
      const txt = p1(dc), hw = txt.length * f * 0.3 + 1;
      const cima = py - rr - 2.5 - f * 0.22, baixo = py + rr + 2.5 + f * 0.92, lado = hw + rr + 2.5;
      const cands = [];
      for (const [b, pv] of [[cima, 0], [baixo, 0.5], [py + f * 0.35, 3]])
        for (const [dx, ph] of [[0, 0], [-0.5, 1], [0.5, 1], [-1, 2], [1, 2]]) {
          if (pv === 3 && dx === 0) continue;
          const cx = Math.min(Math.max(x + dx * lado, area[0] + hw), area[2] - hw);
          cands.push([cx, b, pv + ph + Math.abs(cx - x) / lado * 0.5]);
        }
      let best = null;
      for (const [cx, b, pref] of cands) {
        const bx = [cx - hw, b - f * 0.92, cx + hw, b + f * 0.22];
        let c = pref;
        for (const o of obst) { const a = sobre(bx, o); if (a > 0) c += 50 + a; }
        if (curva.some(q => q[0] > bx[0] - 1 && q[0] < bx[2] + 1 && q[1] > bx[1] - 1 && q[1] < bx[3] + 1)) c += 20;
        if (bx[0] < area[0] || bx[2] > area[2] || bx[1] < area[1] || bx[3] > area[3]) c += 1000;
        if (!best || c < best.c) best = { c, cx, b, bx };
      }
      obst.push(best.bx);
      return `<text x="${best.cx.toFixed(1)}" y="${best.b.toFixed(1)}" font-size="${f}" font-weight="800" text-anchor="middle" fill="${css('--dcLab')}" ${halo()}>${txt}</text>`;
    });
    const linha = pts.length ? `<path d="${curvaSuave(pts)}" fill="none" stroke="${css('--laranjaL')}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" opacity="${sel ? .65 : 1}"/>
      ${pts.map((p, j) => `<g${opac(p[2])}><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${idDe(p[2]) === sel ? 5 : 3.6}" fill="${css('--card')}" stroke="${css('--laranjaL')}" stroke-width="2.2"/>${rot[j]}</g>`).join('')}` : '';
    return `<svg viewBox="0 0 ${W} ${H}" id="ch1" role="img" aria-label="Atividades e Dependência de Campo">${hatch('hatchA')}
      ${faixaSel(items, L, bw, T, ih + B)}${g}${bars}${labs}${linha}${xLabels(items, t, L, bw, H)}${hits(items, L, bw, T, ih + B)}</svg>`;
  }
  // barras da Dependência na cor da situação + linha tracejada da mediana (uma por coluna)
  function chartDC(items, t, meds) {
    const W = 360, H = 220, L = 24, R = 6, T = 24, B = 40, iw = W - L - R, ih = H - T - B;
    const dcs = items.map(d => dcDe(valor(d)));
    const todos = dcs.concat(meds).filter(v => v != null);
    const mx = todos.length ? Math.max(...todos) : 0.1;
    const st = passo(mx * 1.15, 5), hi = Math.ceil(mx * 1.15 / st) * st || st, lo = 0;
    const y = v => T + ih - (v - lo) / (hi - lo) * ih;
    const bw = iw / items.length, w = largura(bw);
    let g = '';
    for (let v = lo; v <= hi + 1e-9; v += st) g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="${css('--line')}"/><text x="${L - 3}" y="${y(v) + 3}" font-size="7.5" text-anchor="end" fill="${css('--ink3')}">${(v * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}</text>`;
    const bars = items.map((d, i) => {
      if (dcs[i] == null) return '';
      const x = L + i * bw + (bw - w) / 2, yt = y(dcs[i]), yb = y(lo);
      return `<g${opac(d)}>${barra(x, yt, w, yb, corSt(status(dcs[i], meds[i])))}${!d.completo ? barra(x, yt, w, yb, 'url(#hatchD)') : ''}</g>`;
    }).join('');
    // mediana: um trecho por coluna (mediana igual entre vizinhas = linha contínua)
    let ml = '', ini = 0;
    for (let i = 1; i <= items.length; i++) if (i === items.length || Math.abs((meds[i] ?? -1) - (meds[ini] ?? -1)) > 1e-12) {
      if (meds[ini] != null) ml += `<line x1="${(L + ini * bw).toFixed(1)}" x2="${(L + i * bw).toFixed(1)}" y1="${y(meds[ini]).toFixed(1)}" y2="${y(meds[ini]).toFixed(1)}" stroke="${css('--ink2')}" stroke-dasharray="4 3" stroke-width="1.5"/>`;
      ini = i;
    }
    const fs = bw >= 34 ? 10.5 : bw >= 24 ? 9 : 7.5;
    const vl = items.map((d, i) => dcs[i] == null ? '' : `<text x="${L + i * bw + bw / 2}" y="${y(dcs[i]) - 5}" font-size="${idDe(d) === sel ? fs + 1 : fs}" font-weight="800" text-anchor="middle" fill="${idDe(d) === sel ? css('--selink') : css('--ink')}" ${halo()}${opac(d)}>${p1(dcs[i])}</text>`).join('');
    return `<svg viewBox="0 0 ${W} ${H}" id="ch2" role="img" aria-label="Dependência de Campo">${hatch('hatchD')}
      ${faixaSel(items, L, bw, T, ih + B)}${g}${bars}${ml}${vl}${xLabels(items, t, L, bw, H)}${hits(items, L, bw, T, ih + B)}</svg>`;
  }
  // curva suave monotônica (Fritsch–Carlson)
  function tangentes(pts) {
    const n = pts.length, dx = [], m = [], t = new Array(n);
    for (let i = 0; i < n - 1; i++) { dx[i] = pts[i + 1][0] - pts[i][0]; m[i] = (pts[i + 1][1] - pts[i][1]) / dx[i]; }
    t[0] = m[0]; t[n - 1] = m[n - 2];
    for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
    for (let i = 0; i < n - 1; i++) {
      if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue; }
      const a = t[i] / m[i], b = t[i + 1] / m[i], h = a * a + b * b;
      if (h > 9) { const k = 3 / Math.sqrt(h); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; }
    }
    return { dx, t };
  }
  function curvaSuave(pts) {
    const n = pts.length;
    if (n < 3) return pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('');
    const { dx, t } = tangentes(pts);
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < n - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], h3 = dx[i] / 3;
      d += ` C${(x0 + h3).toFixed(1)},${(y0 + t[i] * h3).toFixed(1)} ${(x1 - h3).toFixed(1)},${(y1 - t[i + 1] * h3).toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`;
    }
    return d;
  }
  function amostrasCurva(pts) {
    const n = pts.length, out = [];
    if (n < 2) return pts.map(p => [p[0], p[1]]);
    if (n < 3) { for (let k = 0; k <= 40; k++) { const u = k / 40; out.push([pts[0][0] + (pts[1][0] - pts[0][0]) * u, pts[0][1] + (pts[1][1] - pts[0][1]) * u]); } return out; }
    const { dx, t } = tangentes(pts);
    for (let i = 0; i < n - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], h3 = dx[i] / 3, c1 = [x0 + h3, y0 + t[i] * h3], c2 = [x1 - h3, y1 - t[i + 1] * h3];
      for (let k = 0; k <= 30; k++) { const u = k / 30, v = 1 - u; out.push([v * v * v * x0 + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * x1, v * v * v * y0 + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * y1]); }
    }
    return out;
  }

  // ---------------- Toques ----------------
  function ligarToques(items) {
    const toggle = id => manterRolagem(() => { sel = sel === id ? null : id; });
    ['#ch1', '#ch2'].forEach(s => { const el = $(s); if (el) el.addEventListener('click', e => { const h = e.target.closest('[data-i]'); if (h) toggle(idDe(items[+h.dataset.i])); }); });
    main.querySelectorAll('table.conf tbody tr').forEach(tr => tr.addEventListener('click', () => toggle(tr.dataset.id)));
    main.querySelectorAll('.rgb').forEach(b => b.onclick = () => manterRolagem(() => {
      const e = { reg: b.dataset.reg }; if (b.dataset.cl != null) e.cl = b.dataset.cl;
      const igual = escopo && escopo.reg === e.reg && (escopo.cl || null) === (e.cl || null);
      escopo = igual ? null : e;
    }));
    main.querySelectorAll('.exp').forEach(b => b.onclick = () => manterRolagem(() => { const r = b.dataset.exp; if (abertas.has(r)) abertas.delete(r); else abertas.add(r); }));
    main.querySelectorAll('[data-ord]').forEach(b => b.onclick = () => manterRolagem(() => { ordCl = b.dataset.ord; }));
    main.querySelectorAll('[data-mais]').forEach(b => b.onclick = () => manterRolagem(() => { const r = b.dataset.mais; qtdCl[r] = (qtdCl[r] || CLUSTERS_PAGINA) + CLUSTERS_PAGINA; }));
  }

  // ---------------- Dia ⇄ Mês (botões e arrastar para o lado) ----------------
  const ORDEM_MODOS = ['DIA', 'MES'];
  const semAnim = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function setModo(m, dir) {
    if (dir == null) dir = Math.sign(ORDEM_MODOS.indexOf(m) - ORDEM_MODOS.indexOf(modo)) || 1;
    manterRolagem(() => { modo = m; sel = null; });
    const pag = $('#pag'); if (!pag || semAnim()) return;
    pag.style.transition = 'none'; pag.style.transform = `translateX(${dir * 38}%)`; pag.style.opacity = '0';
    requestAnimationFrame(() => requestAnimationFrame(() => { pag.style.transition = 'transform .24s cubic-bezier(.2,.8,.2,1), opacity .24s'; pag.style.transform = ''; pag.style.opacity = ''; }));
  }
  function vizinho(step) {
    if (!D) return null;
    const i = ORDEM_MODOS.indexOf(modo), alvo = ORDEM_MODOS[i + step];
    return alvo && D.per.some(p => p.tipo === alvo) ? alvo : null;
  }
  (function gesto() {
    let st = null, arrastou = false;
    main.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' || !e.isPrimary) return;
      const pag = $('#pag'); if (!pag || !e.target.closest('#pag')) return;
      st = { x: e.clientX, y: e.clientY, id: e.pointerId, dir: null, dx: 0, pag };
    });
    main.addEventListener('pointermove', e => {
      if (!st || e.pointerId !== st.id) return;
      const dx = e.clientX - st.x, dy = e.clientY - st.y;
      if (!st.dir) { if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return; st.dir = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'h' : 'v'; if (st.dir === 'h') st.pag.style.transition = 'none'; }
      if (st.dir !== 'h') return;
      st.dx = dx;
      const mov = vizinho(dx < 0 ? 1 : -1) ? dx : dx * 0.22;
      st.pag.style.transform = `translateX(${mov}px)`;
      st.pag.style.opacity = String(1 - Math.min(0.45, Math.abs(mov) / 700));
    });
    const fim = e => {
      if (!st || e.pointerId !== st.id) return;
      const s = st; st = null;
      if (s.dir !== 'h') return;
      arrastou = true; setTimeout(() => { arrastou = false; }, 350);
      const W = main.clientWidth, step = s.dx < 0 ? 1 : -1, alvo = vizinho(step);
      if (alvo && Math.abs(s.dx) > Math.min(70, W * 0.18)) {
        if (semAnim()) { setModo(alvo, step); return; }
        s.pag.style.transition = 'transform .14s ease-in, opacity .14s'; s.pag.style.transform = `translateX(${-step * W * 0.6}px)`; s.pag.style.opacity = '0';
        setTimeout(() => setModo(alvo, step), 140);
      } else { s.pag.style.transition = 'transform .22s cubic-bezier(.2,.8,.2,1), opacity .22s'; s.pag.style.transform = ''; s.pag.style.opacity = ''; }
    };
    main.addEventListener('pointerup', fim);
    main.addEventListener('pointercancel', fim);
    main.addEventListener('click', e => { if (arrastou) { e.stopPropagation(); e.preventDefault(); } }, true);
  })();

  // exposto só para os testes automáticos
  window.DCPainel = { versao: APP_VERSION, processar, mediana, status, estado: () => ({ D, modo, filtroDia, sel, escopo }) };

  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
  iniciar();
})();
