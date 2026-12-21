// Leitura e conferência do data.txt + cópia local (IndexedDB). Extraído sem alteração de app.js, linhas 49-212.
import { diasNoMes, ymd, fmtInt, fmtData, MESES_NOME } from './formatacao.js';
import { OBRIG, FORMATO, SEM_REGIONAL } from './regras.js';
// ---------------- Leitura e conferência do data.txt ----------------
export function lerData(s) {
  let m = /^(\d{2})\/(\d{2})\/(\d{2}|\d{4})$/.exec(s);
  let y, mo, d;
  if (m) { d = +m[1]; mo = +m[2]; y = m[3].length === 2 ? 2000 + +m[3] : +m[3]; }
  else if ((m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s))) { y = +m[1]; mo = +m[2]; d = +m[3]; }
  else return null;
  if (mo < 1 || mo > 12 || d < 1 || d > diasNoMes(y, mo)) return null;
  return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

// Devolve { ok, erros, avisos, dados }. Qualquer erro = arquivo recusado (o app mantém o último válido).
// Guarda cada linha do arquivo (local × período) para somar por qualquer recorte:
// regional, cluster, estado, cidade, escritório ou AT.
export const numCoord = s => { if (!s) return null; const v = Number(String(s).replace(',', '.')); return isFinite(v) && v !== 0 ? v : null; };
export function processar(texto) {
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
  const locIx = new Map(), locs = [];
  const brutas = [];          // [período, local, atividades, com chamada, acrônimos]
  // coluna opcional TIPOS_OS: "ACR:atividades:com_chamada;..." (a soma tem de bater com a linha)
  const temTipos = 'TIPOS_OS' in ix;
  const acrIx = new Map(), acrs = [];
  let n = 0, divergentes = 0;
  for (let li = 1; li < linhas.length; li++) {
    const ln = linhas[li]; if (!ln.trim()) continue;
    const f = ln.split('\t');
    const L = li + 1;
    if (f.length < cab.length) { err(`Linha ${L}: tem ${f.length} colunas, o cabeçalho tem ${cab.length}.`); continue; }
    const g = c => (c in ix ? (f[ix[c]] || '') : '').trim();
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
    const id = tipo + ini;
    let p = per.get(id);
    if (!p) { p = { tipo, inicio: ini, dias: qd, a: 0, c: 0 }; per.set(id, p); }
    else if (p.dias !== qd) { err(`Linha ${L}: QUANTIDADE_DIAS diferente entre linhas do mesmo período (${qd} × ${p.dias}).`); continue; }
    // local = CNL + AT, com todos os seus atributos
    const lk = `${g('CNL')}|${g('AT_')}`;
    const attr = [g('CNL'), g('AT_'), g('REGIONAL'), g('CLUSTER_'), g('UF_'), g('ESTADO_'), g('CIDADE_'), g('ES_'), g('ES_NOME'), g('AT_NOME'),
      numCoord(g('CLUSTER_LATITUDE')), numCoord(g('CLUSTER_LONGITUDE')), numCoord(g('ESTADO_LATITUDE')), numCoord(g('ESTADO_LONGITUDE')), numCoord(g('CIDADE_LATITUDE')), numCoord(g('CIDADE_LONGITUDE')), g('REG_ACR')];
    let li2 = locIx.get(lk);
    if (li2 == null) { li2 = locs.length; locIx.set(lk, li2); locs.push(attr); }
    else { const o = locs[li2]; if (o[2] !== attr[2] || o[3] !== attr[3] || o[4] !== attr[4] || o[6] !== attr[6]) divergentes++; }
    let ents = null;
    if (temTipos) {
      ents = []; let sa = 0, sc = 0, ruim = '';
      const tx = g('TIPOS_OS');
      if (tx) for (const pe of tx.split(';')) {
        const m = /^([^:;]+):(\d+):(\d+)$/.exec(pe.trim());
        if (!m) { ruim = `trecho "${pe}" fora do formato ACRÔNIMO:atividades:com_chamada`; break; }
        const x = +m[2], y = +m[3];
        if (y > x) { ruim = `${m[1]} com mais chamadas (${y}) que atividades (${x})`; break; }
        let k = acrIx.get(m[1]); if (k == null) { k = acrs.length; acrIx.set(m[1], k); acrs.push(m[1]); }
        ents.push(k, x, y); sa += x; sc += y;
      }
      if (!ruim && (sa !== a || sc !== c)) ruim = `a soma da coluna TIPOS_OS (${sa} atividades, ${sc} com chamada) não bate com a linha (${a}, ${c})`;
      if (ruim) { err(`Linha ${L}: ${ruim}.`); continue; }
    }
    p.a += a; p.c += c;
    brutas.push([id, li2, a, c, ents]);
    n++;
  }
  if (!n && !erros.length) erros.push('O arquivo não tem linhas de dados.');
  if (divergentes) avisos.push(`${fmtInt(divergentes)} linhas com o mesmo CNL/AT em regional, cluster, estado ou cidade diferentes: valeu a primeira.`);
  const lista = [...per.values()].sort((x, z) => (x.tipo + x.inicio).localeCompare(z.tipo + z.inicio));
  const dias = lista.filter(p => p.tipo === 'DIA'), meses = lista.filter(p => p.tipo === 'MES');
  if (!dias.length && !meses.length) erros.push('Nenhum período encontrado.');
  const dataRef = dias.length ? dias[dias.length - 1].inicio : meses.length ? (() => { const u = meses[meses.length - 1]; return u.inicio.slice(0, 8) + String(u.dias).padStart(2, '0'); })() : null;
  const setDias = new Set(dias.map(d => d.inicio));
  if (dias.length > 1) {
    const falta = [];
    for (let t = Date.parse(dias[0].inicio + 'T00:00Z'); t <= Date.parse(dias[dias.length - 1].inicio + 'T00:00Z'); t += 864e5) {
      const s = new Date(t).toISOString().slice(0, 10); if (!setDias.has(s)) falta.push(fmtData(s));
    }
    if (falta.length) avisos.push(`Dias sem nenhuma linha no arquivo: ${falta.slice(0, 8).join(', ')}${falta.length > 8 ? '…' : ''}.`);
  }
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
  // linhas em ordem de período: cada período guarda o trecho [início, fim) das suas linhas
  const ordem = new Map(lista.map((p, i) => [p.tipo + p.inicio, i]));
  brutas.sort((x, z) => ordem.get(x[0]) - ordem.get(z[0]));
  const rl = new Array(brutas.length), ra = new Array(brutas.length), rc = new Array(brutas.length);
  let i0 = 0;
  lista.forEach(p => { p.r = [i0, i0]; });
  brutas.forEach((b, i) => { rl[i] = b[1]; ra[i] = b[2]; rc[i] = b[3]; });
  // acrônimos de cada linha, em fila: as entradas da linha i vão de rt[i] a rt[i + 1]
  let tipos = null;
  if (temTipos) {
    const rt = new Array(brutas.length + 1), ek = [], ea = [], ec = [];
    brutas.forEach((b, i) => { rt[i] = ek.length; const e = b[4]; for (let j = 0; j < e.length; j += 3) { ek.push(e[j]); ea.push(e[j + 1]); ec.push(e[j + 2]); } });
    rt[brutas.length] = ek.length;
    tipos = { acrs, rt, ek, ea, ec };
  }
  for (let i = 0; i < brutas.length;) {
    const id = brutas[i][0], p = lista[ordem.get(id)]; let j = i;
    while (j < brutas.length && brutas[j][0] === id) j++;
    p.r = [i, j]; i = j;
  }
  return { ok: true, erros, avisos, dados: { formato: FORMATO, dataRef, linhas: n, per: lista, locs, rl, ra, rc, avisos, tipos } };
}
// ---------------- Cópia local (IndexedDB) ----------------
// Guarda a última versão VÁLIDA. Arquivo com erro nunca substitui a cópia.
export const DB_NAME = 'dc-painel', STORE = 'dados';
let dbp = null;
export function db() {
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
export async function tx(mode, fn) {
  const d = await db();
  return new Promise((res, rej) => {
    const t = d.transaction(STORE, mode); let out; const r = fn(t.objectStore(STORE));
    if (r) r.onsuccess = () => { out = r.result; };
    t.oncomplete = () => res(out);
    t.onerror = () => rej(t.error || new Error('Erro na gravação'));
    t.onabort = () => rej(t.error || new Error('Gravação abortada (espaço cheio?)'));
  });
}
export async function salvar(obj) {
  await tx('readwrite', st => st.put(obj));
  const back = await tx('readonly', st => st.get(obj.id));
  // conferência leve: o que foi lido de volta tem o mesmo "formato" do que foi gravado (antes comparava os dois JSON inteiros, ~3 MB cada)
  const a = back && back.dados, b = obj.dados;
  const tam = x => [x.formato, x.dataRef, x.linhas, x.per && x.per.length, x.locs && x.locs.length, x.rl && x.rl.length, x.ra && x.ra.length, x.rc && x.rc.length, x.tipos && x.tipos.ek && x.tipos.ek.length].join('|');
  if (!a || tam(a) !== tam(b)) throw new Error('A conferência depois de gravar não bateu.');
}
export const carregar = () => tx('readonly', st => st.get('atual'));
