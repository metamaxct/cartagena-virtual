// Portada de las maquetas: tarjetas por época, filtro e idioma. La época puede venir en la dirección: miniatura.html#romana
import { epocas, tarjetas } from './diorama/catalogo.js';
import { di, idioma, idiomas, ponIdioma, deCatalogo } from './diorama/idioma.js';

const nav = document.querySelector('nav'), main = document.querySelector('main'), elige = document.querySelector('#idioma');
const filtros = ['', ...epocas.map((e) => e.id)].map((id) => {
  const b = document.createElement('button');
  b.onclick = () => { history.replaceState(null, '', id ? '#' + id : location.pathname); filtra(id); };
  nav.append(b);
  return [id, b];
});
function filtra(id) {
  if (!epocas.some((e) => e.id === id)) id = '';
  for (const s of main.children) s.hidden = !!id && s.dataset.epoca !== id;
  for (const [k, b] of filtros) b.setAttribute('aria-pressed', k === id);
}
function escribe() {
  document.documentElement.lang = elige.value = idioma(); document.title = di('miniatura') + ' · Cartagena Virtual'; elige.setAttribute('aria-label', di('idioma')); nav.setAttribute('aria-label', di('filtrar'));
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = di(e.dataset.t);
  for (const [k, b] of filtros) b.textContent = k ? deCatalogo(epocas.find((e) => e.id === k)).nombre : di('todasEpocas');
  tarjetas(main); filtra(location.hash.slice(1));
}
for (const [k, v] of Object.entries(idiomas)) elige.add(new Option(v, k));
elige.onchange = () => { ponIdioma(elige.value); escribe(); };
addEventListener('hashchange', () => filtra(location.hash.slice(1)));
escribe();
