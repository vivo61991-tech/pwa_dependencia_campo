import { D } from '../domain/estado.js';
import { fmtData } from '../utils/formatacao.js';
import { APP_VERSION } from '../versao.js';

export default function Rodape() {
  return <div className="footer">Dependência de Campo v{APP_VERSION} · dados até {fmtData(D.dataRef)}</div>;
}
