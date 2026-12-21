import { memo } from 'react';

// Aviso rápido. Texto e classe "on" são mexidos por toast() (src/toast.js), direto no elemento, como no original.
function Toast() {
  return <div className="toast" id="toast" />;
}
export default memo(Toast);
