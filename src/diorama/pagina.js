// Página de la maqueta: idioma, botones, ficha, recorrido guiado y estado de carga.
import { abrir, dioramas } from './visor.js';
import {sites} from '../mini-links.js';
import { tarjetas } from './catalogo.js';
import { di, idioma, idiomas, ponIdioma, deCatalogo, deVista, deBoton, deAviso } from './idioma.js';
import { fichaDe } from './fichas.js';
import { guia } from './guia.js';

const $ = (q) => document.querySelector(q), carga = $('#carga');
const id = Object.hasOwn(dioramas, location.hash.slice(1)) ? location.hash.slice(1) : 'teatro', coleccion = $('#coleccion'), suena = $('#sonido');
const todas = Object.keys(dioramas), junto = (n) => todas[(todas.indexOf(id) + n + todas.length) % todas.length], nombre = (k = id) => deCatalogo(dioramas[k]).nombre;
const calidad = new URLSearchParams(location.search).get('calidad');
const el = (t, texto, hijos = []) => { const e = document.createElement(t); if (texto) e.textContent = texto; e.append(...hijos); return e; };
const botones = new Map(); let d, G, aviso = '', estado = { marcha: true }, muda = false;

const abreColeccion = () => { tarjetas($('#tarjetas'), id); coleccion.showModal(); $('.tarjeta[aria-current]')?.scrollIntoView({ block: 'center' }); };
$('#abrir-coleccion').onclick = () => { G?.tocada(); abreColeccion(); };
$('#cerrar-coleccion').onclick = () => coleccion.close();
coleccion.addEventListener('click', (e) => { if (e.target === coleccion || e.target.closest('.tarjeta[aria-current]')) { e.preventDefault(); coleccion.close(); } });
addEventListener('hashchange', () => location.reload());
$('#idioma').append(...Object.entries(idiomas).map(([k, v]) => { const o = el('option', v); o.value = k; return o; }));
$('#idioma').onchange = (e) => { ponIdioma(e.target.value); escribe(); G?.idioma(idioma()); };

function escribeFicha() {
  const f = fichaDe(id, d.obra.ficha), lista = (t, l) => [el('h2', t), el('ul', '', l.map((x) => el('li', x)))];
  const fuentes = f.fuentes.map(([t, u]) => { const a = el('a', t + ' ↗'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; return el('li', '', [a]); });
  $('h1').textContent = f.traducida ? f.titulo : nombre(); $('#lugar').textContent = f.traducida ? f.lugar : deCatalogo(dioramas[id]).fecha;
  const nota = f.traducida ? [] : [el('p', di('soloEs'))]; $('#ficha').lang = f.traducida ? idioma() : 'es'; if (nota[0]) nota[0].lang = idioma();
  $('#ficha').replaceChildren(...nota, ...lista(di('documentado'), f.documentado), ...lista(di('interpretado'), f.interpretado), ...lista(di('imaginado'), f.imaginado), el('h2', di('fuentes')), el('ul', '', fuentes));
}
// Pone todos los textos en el idioma elegido; se puede repetir sin volver a montar la maqueta.
function escribe() {
  document.documentElement.lang = $('#idioma').value = idioma();
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = di(e.dataset.t);
  for (const e of document.querySelectorAll('[data-etiqueta]')) { const t = di(e.dataset.etiqueta); e.setAttribute('aria-label', t); if (e.tagName === 'BUTTON') e.title = t; }
  document.title = di('titulo', { n: nombre() }); $('canvas').setAttribute('aria-label', di('lienzo', { n: nombre() })); $('#carga b').textContent = nombre(); $('#inicio').setAttribute('aria-label', di('menu'));
  for (const [q, n, t] of [['#anterior', -1, 'anterior'], ['#otra', 1, 'siguiente']]) { const a = $(q), k = junto(n); a.href = '#' + k; a.title = nombre(k); a.setAttribute('aria-label', di(t, { n: nombre(k) })); }
  const home=$('#inicio');
  const back=window.parent!==window;
  const text=back ? {es:'Volver al juego',en:'Back to game',fr:'Retour au jeu'} :
    {es:'Visitar baliza asociada',en:'Visit related beacon',fr:'Voir la balise associée'};
  let link=$('#visitar-ciudad');
  if(!link){ link=home.cloneNode(false);link.id='visitar-ciudad';home.after(link); }
  link.textContent=link.ariaLabel=text[idioma()];
  link.href='./index.html?lugar='+sites[id];
  home.hidden=back;
  if(back)link.onclick=e=>{e.preventDefault();parent.postMessage('return-city',location.origin);};
  if (coleccion.open) tarjetas($('#tarjetas'), id); if (aviso) $('#carga span').textContent = deAviso(aviso); if (muda) suena.textContent = di('sinSonido');
  if (!d) return; escribeFicha(); $('#techo').textContent = deBoton(d.obra.boton.texto); for (const [k, b] of botones) b.textContent = deVista(id, k, d.obra.vistas[k].texto); pinta(estado);
}
function pinta({ vista, giro, marcha, techo }) {
  estado = { vista, giro, marcha }; if (techo !== undefined && d) $('#techo').setAttribute('aria-pressed', d.obra.boton.quita ? !techo : d.obra.techo.visible);
  for (const [k, b] of botones) b.setAttribute('aria-pressed', k === vista);
  $('#giro').setAttribute('aria-pressed', giro); $('#pausa').setAttribute('aria-pressed', !marcha); $('#pausa').setAttribute('aria-label', di(marcha ? 'detener' : 'mover')); $('#pausa').title = di(marcha ? 'detener' : 'mover');
}
async function empezar() {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches; escribe();
  d = await abrir($('canvas'), id, { nivel: ['alta', 'media', 'ligera'].includes(calidad) ? calidad : undefined, avisar: (t) => { aviso = t; $('#carga span').textContent = deAviso(t); }, alCambiar: pinta, alTocar: () => G?.tocada(), quieto });
  for (const k of Object.keys(d.obra.vistas)) { const b = el('button'); b.onclick = () => d.ir(k); botones.set(k, b); $('nav').append(b); }
  $('#mas').onclick = () => d.acerca(0.7);
  $('#menos').onclick = () => d.acerca(1.42);
  $('#giro').onclick = () => d.giro();
  $('#pausa').onclick = () => d.pausa();
  $('#aplauso').hidden = !d.obra.aplaudir;
  $('#aplauso').onclick = () => { d.pausa(true); d.aplaudir(); }; // en pausa no se vería
  $('#techo').onclick = () => { const v = $('#techo').getAttribute('aria-pressed') !== 'true'; d.techo(d.obra.boton.quita ? !v : v); };
  // Siempre empieza en silencio: el sonido se pide con el botón o con la tecla M.
  const ambiente = $('#guia-ambiente'); suena.hidden = ambiente.hidden = !d.son;
  suena.onclick = ambiente.onclick = async () => {
    const v = suena.getAttribute('aria-pressed') !== 'true', marca = (x) => { suena.setAttribute('aria-pressed', x); ambiente.setAttribute('aria-pressed', x); };
    marca(v); if (v) d.pausa(true);
    try { await d.sonido(v); } catch (e) { console.error(e); marca(false); muda = suena.disabled = ambiente.disabled = true; suena.textContent = di('sinSonido'); }
  };
  const ficha = (v) => { $('#ficha').hidden = !v; $('#ver-ficha').setAttribute('aria-expanded', v); };
  $('#ver-ficha').onclick = () => ficha($('#ficha').hidden);
  $('#recorrido').addEventListener('click', () => ficha(false));
  G = guia(d, id, { quieto });
  addEventListener('keydown', (e) => { if (coleccion.open) return; if (e.key === 'Escape') ficha(false); if (e.key.toLowerCase() === 'm' && !e.repeat && !e.ctrlKey && !e.metaKey && !suena.hidden && e.target.tagName !== 'SELECT') suena.click(); });
  // Al salir se libera la tarjeta gráfica; al volver con «Atrás» se monta de nuevo.
  addEventListener('pagehide', () => d.cerrar(), { once: true });
  addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
  escribe(); d.ir('conjunto', true);
  carga.classList.add('fuera');
  window.diorama = d; window.visita = G;
}
empezar().catch((e) => { console.error(e); aviso = ''; carga.lastElementChild.removeAttribute('data-t'); carga.lastElementChild.textContent = di('fallo'); });
