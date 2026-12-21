import { createPortal } from 'react-dom';
import { usarStore } from '../store.js';
import Calendario from './Calendario.jsx';
import PopAnalise from './PopAnalise.jsx';
import { pop } from './popups.js';

// Pop-ups no <body>, por cima de tudo (como o original). Abrem e fecham pelo estado em popups.js.
export default function Popups() {
  usarStore();
  return createPortal(<>{pop.cal ? <Calendario /> : null}{pop.an ? <PopAnalise /> : null}</>, document.body);
}
