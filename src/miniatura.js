// Portada de los dioramas: tarjetas por época y filtro. La época puede venir en la dirección: miniatura.html#romana
import { epocas, tarjetas } from './diorama/catalogo.js';

const nav = document.querySelector('nav'), main = document.querySelector('main');
tarjetas(main);
const filtros = [{ id: '', nombre: 'Todas' }, ...epocas].map((e) => {
  const b = document.createElement('button');
  b.textContent = e.nombre;
  b.onclick = () => { history.replaceState(null, '', e.id ? '#' + e.id : location.pathname); filtra(e.id); };
  nav.append(b);
  return [e.id, b];
});
function filtra(id) {
  if (!epocas.some((e) => e.id === id)) id = '';
  for (const s of main.children) s.hidden = !!id && s.dataset.epoca !== id;
  for (const [k, b] of filtros) b.setAttribute('aria-pressed', k === id);
}
addEventListener('hashchange', () => filtra(location.hash.slice(1)));
filtra(location.hash.slice(1));
