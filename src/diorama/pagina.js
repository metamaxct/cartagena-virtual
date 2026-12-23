// Página del diorama: botones, ficha y estado de carga.
import { abrir, dioramas } from './visor.js';
import { tarjetas } from './catalogo.js';

const $ = (q) => document.querySelector(q), carga = $('#carga');
const id = Object.hasOwn(dioramas, location.hash.slice(1)) ? location.hash.slice(1) : 'teatro';
document.title = `Diorama: ${dioramas[id].nombre} · Cartagena Virtual`;
$('#carga b').textContent = dioramas[id].nombre;
$('canvas').setAttribute('aria-label', `Diorama: ${dioramas[id].nombre}. Arrastra para girar, usa la rueda o pellizca para acercarte y las flechas para mover la cámara.`);
// Pasar de una maqueta a otra: flechas junto al título y selector con todas
const todas = Object.keys(dioramas), junto = (n) => todas[(todas.indexOf(id) + n + todas.length) % todas.length];
for (const [q, n, t] of [['#anterior', -1, 'Anterior'], ['#otra', 1, 'Siguiente']]) { const a = $(q), k = junto(n); a.href = '#' + k; a.title = dioramas[k].nombre; a.setAttribute('aria-label', `${t}: ${dioramas[k].nombre}`); }
const coleccion = $('#coleccion');
$('#abrir-coleccion').onclick = () => { if (!$('#tarjetas').children.length) tarjetas($('#tarjetas'), id); coleccion.showModal(); $('.tarjeta[aria-current]')?.scrollIntoView({ block: 'center' }); };
$('#cerrar-coleccion').onclick = () => coleccion.close();
coleccion.addEventListener('click', (e) => { if (e.target === coleccion || e.target.closest('.tarjeta[aria-current]')) { e.preventDefault(); coleccion.close(); } });
addEventListener('hashchange', () => location.reload());
const calidad = new URLSearchParams(location.search).get('calidad');
const el = (t, texto, hijos = []) => { const e = document.createElement(t); if (texto) e.textContent = texto; e.append(...hijos); return e; };

function escribeFicha(f) {
  const lista = (t, l) => [el('h2', t), el('ul', '', l.map((x) => el('li', x)))];
  const fuentes = f.fuentes.map(([t, u]) => { const a = el('a', t + ' ↗'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; return el('li', '', [a]); });
  $('#ficha').append(...lista('Documentado', f.documentado), ...lista('Interpretado', f.interpretado), ...lista('Imaginado', f.imaginado), el('h2', 'Fuentes'), el('ul', '', fuentes));
}
async function empezar() {
  const botones = new Map();
  let d;
  const pinta = ({ vista, giro, marcha, techo }) => {
    if (techo !== undefined && d) $('#techo').setAttribute('aria-pressed', quita ? !techo : techo);
    for (const [k, b] of botones) b.setAttribute('aria-pressed', k === vista);
    $('#giro').setAttribute('aria-pressed', giro);
    $('#pausa').setAttribute('aria-pressed', !marcha);
    $('#pausa').setAttribute('aria-label', marcha ? 'Detener las figuras' : 'Poner en marcha las figuras');
  };
  d = await abrir($('canvas'), id, { nivel: ['alta', 'media', 'ligera'].includes(calidad) ? calidad : undefined, avisar: (t) => ($('#carga span').textContent = t), alCambiar: pinta });
  $('h1').textContent = d.obra.ficha.titulo;
  $('#lugar').textContent = d.obra.ficha.lugar;
  escribeFicha(d.obra.ficha);
  for (const [k, v] of Object.entries(d.obra.vistas)) { const b = el('button', v.texto); b.onclick = () => d.ir(k); botones.set(k, b); $('nav').append(b); }
  $('#mas').onclick = () => d.acerca(0.7);
  $('#menos').onclick = () => d.acerca(1.42);
  $('#giro').onclick = () => d.giro();
  $('#pausa').onclick = () => d.pausa();
  $('#aplauso').hidden = !d.obra.aplaudir;
  $('#aplauso').onclick = () => { d.pausa(true); d.aplaudir(); }; // en pausa no se vería
  const { texto, quita } = d.obra.boton;
  $('#techo').textContent = texto;
  $('#techo').onclick = () => { const v = $('#techo').getAttribute('aria-pressed') !== 'true'; d.techo(quita ? !v : v); $('#techo').setAttribute('aria-pressed', v); };
  // Siempre empieza en silencio: el sonido se pide con el botón o con la tecla M.
  const suena = $('#sonido');
  suena.hidden = !d.son;
  suena.onclick = async () => {
    const v = suena.getAttribute('aria-pressed') !== 'true';
    suena.setAttribute('aria-pressed', v); if (v) d.pausa(true);
    try { await d.sonido(v); } catch (e) { console.error(e); suena.setAttribute('aria-pressed', false); suena.disabled = true; suena.textContent = 'Sin sonido'; }
  };
  const ficha = (v) => { $('#ficha').hidden = !v; $('#ver-ficha').setAttribute('aria-expanded', v); };
  $('#ver-ficha').onclick = () => ficha($('#ficha').hidden);
  addEventListener('keydown', (e) => { if (coleccion.open) return; if (e.key === 'Escape') ficha(false); if (e.key.toLowerCase() === 'm' && !e.repeat && !e.ctrlKey && !e.metaKey && !suena.hidden) suena.click(); });
  // Al salir se libera la tarjeta gráfica; al volver con «Atrás» se monta de nuevo.
  addEventListener('pagehide', () => d.cerrar(), { once: true });
  addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
  d.ir('conjunto', true);
  carga.classList.add('fuera');
  window.diorama = d;
}
empezar().catch((e) => {
  console.error(e);
  carga.lastElementChild.textContent = 'No se pudo abrir el diorama. Comprueba que el navegador tenga WebGL activado y recarga la página.';
});
