// Aviso rápido no pé da tela (#toast, no Toast.jsx). app.js linha 47-48.
let tt;
export function toast(msg) {
  const t = document.querySelector('#toast');
  t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2400);
}
