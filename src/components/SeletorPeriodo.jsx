import { useLayoutEffect, useRef } from 'react';
import { S, lista } from '../domain/estado.js';
import { estado } from '../domain/render.js';
import { usarStore } from '../store.js';

// Barra Dia / Semana / Mês (.sub). "on" = período escolhido; desligado quando não há dados daquele tipo.
export default function SeletorPeriodo() {
  usarStore();
  const ref = useRef(null);
  // a barra fica logo abaixo do cabeçalho, qualquer que seja a altura dele
  useLayoutEffect(() => {
    if (estado.renderizado && ref.current) ref.current.style.top = document.querySelector('header').offsetHeight + 'px';
  });
  const bt = (t, nome) => <button data-per={t} className={estado.renderizado && S.per === t ? 'on' : ''} disabled={estado.renderizado && !lista(t).length}>{nome}</button>;
  return (
    <div className="sub" ref={ref}><div className="wrap"><div className="seg" id="segPer">
      {bt('DIA', 'Dia')}{bt('SEMANA', 'Semana')}{bt('MES', 'Mês')}
    </div></div></div>
  );
}
