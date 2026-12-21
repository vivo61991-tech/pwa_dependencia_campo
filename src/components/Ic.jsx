import Html from './Html.jsx';
import { IC } from '../utils/icones.js';

// Ícone SVG do app (utils/icones.js) ou um SVG avulso passado em `html`.
export default function Ic({ n, html }) {
  return <Html html={html || IC[n]} />;
}
