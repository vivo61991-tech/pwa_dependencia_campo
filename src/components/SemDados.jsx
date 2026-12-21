import { prob } from '../domain/estado.js';

// Quando não há nenhum dado válido: faixa com os problemas (se houver) e o botão de tentar de novo.
export default function SemDados() {
  return (
    <>
      {prob && (
        <div className="bstrip bad">
          <button aria-expanded="true"><span className="tx">{prob.titulo}</span></button>
          <div className="det"><ul>{prob.itens.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
        </div>
      )}
      <div className="card vazio"><p>Nenhum dado ainda.</p><button className="btn" data-act="buscar">Tentar de novo</button></div>
    </>
  );
}
