import { S, D, FIL, TEM, REDE_NOME, TIPO_OS_NOME, PROD_PAI, PROD_NOME, PROD_FILHOS, prodOk, prodNome, prodTem } from '../domain/estado.js';
import Ic from './Ic.jsx';

const CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
const Ck = ({ on }) => (on ? <Ic n="ck" /> : null);

// 3 cápsulas discretas entre a barra da mediana e o gráfico de atividades: Rede · Tipo de OS · Produto.
// Cada uma abre uma lista no próprio cartão. Sem nada escolhido, a cápsula mostra só o nome do filtro.
function Cap({ m, rot, on, rotAria, children }) {
  return (
    <div className={`fcap fc-${m}`}>
      <button className={'cap' + (on ? ' on' : '')} data-act="fmenu" data-m={m} aria-haspopup="menu" aria-expanded={S.menu === m} aria-label={rotAria}><span className="ct">{rot}</span><Ic html={CHEV} /></button>
      {S.menu === m ? children : null}
    </div>
  );
}

export default function FiltrosCartao({ f = FIL }) {
  const rede = (
    <Cap m="rede" rot={f.r === 'T' ? 'Rede' : REDE_NOME[f.r]} on={f.r !== 'T'} rotAria={'Rede: ' + REDE_NOME[f.r]}>
      <div className="menu fmenu" role="menu">
        {['V1', 'V2', 'T'].map(r => <button key={r} data-rede={r} className={f.r === r ? 'on' : ''}>{REDE_NOME[r]} <Ck on={f.r === r} /></button>)}
      </div>
    </Cap>
  );
  if (!D.tipos) return <div className="fcaps">{rede}</div>;

  const tipo = (
    <Cap m="tipo" rot={f.t ? TIPO_OS_NOME[f.t] : 'Tipo de OS'} on={!!f.t} rotAria={'Tipo de OS: ' + (f.t ? TIPO_OS_NOME[f.t] : 'todos')}>
      <div className="menu fmenu" role="menu">
        <button data-tipo="" className={!f.t ? 'on' : ''}>Todos os tipos <Ck on={!f.t} /></button>
        <hr />
        {['I', 'A', 'R'].map(t => {
          const tem = prodTem(t, f.p);
          return (
            <button key={t} data-tipo={t} className={(f.t === t ? 'on' : '') + (tem ? '' : ' vazio')} title={tem ? undefined : `Sem ${prodNome(f.p)} em ${TIPO_OS_NOME[t]}`}>
              {TIPO_OS_NOME[t]}{tem ? null : <small>sem {prodNome(f.p)}</small>} <Ck on={f.t === t} />
            </button>
          );
        })}
      </div>
    </Cap>
  );

  const ok = prodOk(f.p);
  // combinação que não existe no tipo de OS escolhido fica apagada (ex.: Reparo só tem produto sozinho)
  const tem = m => !TEM || TEM[f.t || ''][m];
  const nota = f.t && [3, 5, 6, 7].every(m => !tem(m)) ? <p className="pnota">No {TIPO_OS_NOME[f.t]} só há produto sozinho; as combinações ficam apagadas.</p> : null;
  const grupos = [1, 2, 4].map(b => (
    <div className="pgr" key={b}>
      <button className={'ppai' + (f.p === 'P' + b ? ' on' : '') + (prodTem(f.t, 'P' + b) ? '' : ' vazio')} data-prod={'P' + b}>{PROD_PAI[b]} <Ck on={f.p === 'P' + b} /></button>
      <div className="pfil">
        {PROD_FILHOS[b].map(m => (
          <button key={m} className={'pf' + (f.p === 'C' + m ? ' on' : f.p && ok[m] && f.p === 'P' + b ? ' sub' : '') + (tem(m) ? '' : ' vazio')} data-prod={'C' + m}
            title={tem(m) ? undefined : `Sem atividades de ${PROD_NOME[m]}${f.t ? ' em ' + TIPO_OS_NOME[f.t] : ''}`}>{PROD_NOME[m]}</button>
        ))}
      </div>
    </div>
  ));
  const prod = (
    <Cap m="prod" rot={f.p ? prodNome(f.p).replace(/ \+ /g, '+') : 'Produto'} on={!!f.p} rotAria={'Produto: ' + (f.p ? prodNome(f.p) : 'todos')}>
      <div className="menu fmenu pmenu" role="menu">
        <button data-prod="" className={!f.p ? 'on' : ''}>Todos os produtos <Ck on={!f.p} /></button>
        <hr />
        {nota}
        {grupos}
      </div>
    </Cap>
  );
  return <div className="fcaps">{rede}{tipo}{prod}</div>;
}
