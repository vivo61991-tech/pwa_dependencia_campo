// Compartilhar a imagem do Painel (html2canvas + menu de compartilhar do celular). app.js linhas 1285-1378.
// Continua imperativo de propósito: depende de tirar uma "foto" do DOM já desenhado e de uma prévia (.prev-bg) que o
// botão voltar do Android também fecha. Fica isolado neste arquivo.
import { S, D, P, rotulo } from './domain/estado.js';
import { esc } from './utils/formatacao.js';
import { toast } from './toast.js';

let h2cPronto = null;
function carregaH2C() {
  if (window.html2canvas) return Promise.resolve();
  if (!h2cPronto) h2cPronto = new Promise((ok, erro) => { const sc = document.createElement('script'); sc.src = 'html2canvas.min.js?v=1.4.1'; sc.onload = ok; sc.onerror = () => { h2cPronto = null; erro(new Error('sem o gerador de imagem')); }; document.head.appendChild(sc); });
  return h2cPronto;
}
const doisDig = n => String(n).padStart(2, '0');
function nomeArquivo() {
  const p = P && P[S.sel]; const d = p ? p.inicio : 'painel';
  return `dependencia-campo-${S.per.toLowerCase()}-${d}.png`;
}
// tira a "foto" do cartão principal do Painel: da data até os totais de atividades, com o filtro escolhido
async function gerarImagem() {
  await carregaH2C();
  const y0 = window.scrollY; window.scrollTo(0, 0);
  const agora = new Date(), carimbo = `${doisDig(agora.getDate())}/${doisDig(agora.getMonth() + 1)}/${agora.getFullYear()} ${doisDig(agora.getHours())}:${doisDig(agora.getMinutes())}`;
  const alvo = document.getElementById('cPrin');
  if (!alvo) throw new Error('painel não encontrado');
  const per = { DIA: 'Dia', SEMANA: 'Semana', MES: 'Mês' }[S.per];
  try {
    const cv = await window.html2canvas(alvo, {
      backgroundColor: '#f5f3f8', scale: Math.min(2.5, Math.max(2, window.devicePixelRatio || 1)), useCORS: true, logging: false,
      windowWidth: document.documentElement.clientWidth, scrollX: 0, scrollY: 0,
      ignoreElements: el => el.id === 'nav' || el.id === 'fabShare' || el.id === 'toast' || (el.classList && (el.classList.contains('info') || el.classList.contains('prev-bg') || el.classList.contains('sheet-bg'))),
      onclone: doc => {
        const b = doc.body; b.style.paddingBottom = '0';
        doc.querySelectorAll('header, .sub').forEach(e => { e.style.position = 'static'; });
        const lp = doc.getElementById('bLimpar'); if (lp) lp.remove();
        // cabeçalho dentro do cartão: nome do painel, visão e quando foi gerado
        const cp = doc.getElementById('cPrin');
        if (cp) {
          const c = doc.createElement('div');
          c.style.cssText = 'margin:0 0 12px;padding:0 0 10px;border-bottom:1px solid #e6e0ee;color:#642A90';
          c.innerHTML = '<div style="white-space:nowrap"><b style="font-size:16px;font-weight:800">Dependência de Campo</b><span style="font-size:13px;font-weight:700;color:#8549b5"> · ' + per + '</span></div><div style="font-size:11.5px;font-weight:600;color:#9a90a8;margin-top:2px">Gerado em ' + carimbo + '</div>';
          cp.insertBefore(c, cp.firstChild);
          cp.style.margin = '0';
        }
        // o gerador de imagem desenha mal sombra interna e números tabulares: troca por equivalentes simples
        const st = doc.createElement('style'); st.textContent = '*{font-variant-numeric:normal!important;font-feature-settings:normal!important}'; doc.head.appendChild(st);
        const win = doc.defaultView;
        doc.querySelectorAll('#cPrin *').forEach(el => { const bs = win.getComputedStyle(el).boxShadow; if (bs && bs.includes('inset')) { el.style.boxShadow = 'none'; el.style.borderLeft = '3px solid #642A90'; } });
        const m = doc.getElementById('main'); if (m) { m.style.paddingBottom = '16px'; m.style.minHeight = '0'; }
      }
    });
    return await new Promise((ok, erro) => cv.toBlob(bl => bl ? ok(bl) : erro(new Error('imagem vazia')), 'image/png'));
  } finally { window.scrollTo(0, y0); }
}
function textoCompartilhar() {
  const p = P && P[S.sel], f = document.querySelector('#main .filtro');
  return `Dependência de Campo · ${p ? rotulo(p) : ''}${f && !f.classList.contains('tudo') ? ' · ' + [...f.querySelectorAll('*')].filter(x => !x.children.length && x.textContent.trim() && x.textContent.trim() !== '✕').map(x => x.textContent.trim()).join(' ') : ''}`;
}
function baixar(blob, nome) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
// compartilha pelo menu do celular; se o navegador não deixar (ou demorar demais), mostra a imagem com os botões
async function compartilhar(blob) {
  const nome = nomeArquivo(), file = new File([blob], nome, { type: 'image/png' }), dados = { files: [file], title: 'Dependência de Campo', text: textoCompartilhar() };
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share(dados); return 'ok'; }
    catch (e) { if (e && e.name === 'AbortError') return 'cancelado'; }
  }
  previa(blob, file, dados);
  return 'previa';
}
function previa(blob, file, dados) {
  const url = URL.createObjectURL(blob), pode = !!(navigator.canShare && navigator.canShare({ files: [file] }));
  const bg = document.createElement('div'); bg.className = 'prev-bg';
  bg.innerHTML = `<div class="prev" role="dialog" aria-modal="true" aria-label="Imagem do painel"><div class="im"><img src="${url}" alt="Imagem do painel: ${esc(dados.text)}"></div>
    <div class="acoes">${pode ? '<button class="btn" data-pv="share">Compartilhar</button>' : ''}<button class="btn ${pode ? 'sec' : ''}" data-pv="baixar">Baixar imagem</button><button class="btn sec" data-pv="fechar">Fechar</button></div></div>`;
  const fechar = () => { bg.remove(); URL.revokeObjectURL(url); document.removeEventListener('keydown', tec); };
  const tec = e => { if (e.key === 'Escape') fechar(); };
  bg.addEventListener('click', async ev => {
    ev.stopPropagation();
    const a = ev.target.closest('[data-pv]');
    if (ev.target === bg || (a && a.dataset.pv === 'fechar')) return fechar();
    if (!a) return;
    if (a.dataset.pv === 'baixar') { baixar(blob, file.name); toast('Imagem baixada'); return; }
    if (a.dataset.pv === 'share') { try { await navigator.share(dados); fechar(); } catch (e) { if (!e || e.name !== 'AbortError') toast('Não deu para compartilhar. Use "Baixar imagem".'); } }
  });
  document.addEventListener('keydown', tec); document.body.appendChild(bg);
  const b0 = bg.querySelector('[data-pv]'); if (b0) b0.focus({ preventScroll: true });
}
let gerando = false;
export async function aoCompartilhar() {
  if (gerando || !D) return;
  const fab = document.getElementById('fabShare'); gerando = true; fab.classList.add('ocupado'); fab.setAttribute('aria-busy', 'true');
  try { const bl = await gerarImagem(); await compartilhar(bl); }
  catch (e) { console.error(e); toast('Não deu para gerar a imagem: ' + (e && e.message || 'erro')); }
  finally { gerando = false; fab.classList.remove('ocupado'); fab.removeAttribute('aria-busy'); }
}
export function ligarCompartilhar() {
  document.getElementById('fabShare').addEventListener('click', ev => { ev.stopPropagation(); aoCompartilhar(); });
}

