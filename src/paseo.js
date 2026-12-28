// Paseo del misterio: plano propio, paradas y GPS. La posición solo se usa aquí: ni se guarda ni se envía.
import { airArchive } from './air-archive.js';
import { paradas, LEJOS, aMapa, aGps } from './paseo-datos.js';
import { vistos, estadoSombra } from './lugares.js';
import { idioma, cambia } from './sombras/idioma.js';
const $ = (s) => document.querySelector(s), en = idioma() === 'en', L = +en, P = paradas(airArchive);
const T = {
  menu: ['Menú principal', 'Main menu'], plano: ['Plano del paseo', 'Map of the walk'], todo: ['Todo', 'All'], mas: ['Acercar', 'Zoom in'], menos: ['Alejar', 'Zoom out'], titulo: ['Paseo del misterio', 'The mystery walk'],
  intro: ['Los crímenes y las historias de miedo que se pueden seguir a pie por Cartagena. En cada parada, abre lo que ocurrió allí.', 'The crimes and ghost stories you can follow on foot around Cartagena. At each stop, open what happened there. The crime book is in Spanish; the ghost stories have English captions.'],
  empieza: ['Seguirme en el plano', 'Follow me on the map'], para: ['Dejar de seguirme', 'Stop following me'], privado: ['Tu ubicación solo se usa en este dispositivo: no se guarda ni se envía. Y al cruzar, mira la calle, no la pantalla.', 'Your location is only used on this device: it is not stored or sent. And when you cross, look at the street, not at the screen.'],
  lejos: ['Fuera del paseo', 'Beyond the walk'], porque: ['Estas quedan lejos o no tienen un sitio seguro. Se pueden abrir desde casa.', 'These are far away or have no certain location. You can open them at home.'], otra: ['Ruta a pie por los monumentos, con audioguía', 'Walking route around the monuments, with audio guide'],
  crimen: ['Crimen', 'Crime'], sombra: ['Teatro de sombras', 'Shadow theatre'], visto: ['Ya visto', 'Seen'], falta: ['Te falta el otro final', 'You have not seen the other ending'], ir: ['Cómo llegar', 'Directions'], aqui: ['Estás aquí', 'You are here'],
  busca: ['Buscando tu posición…', 'Finding your position…'], no: ['No hay permiso para usar tu ubicación. El plano y las paradas funcionan igual.', 'There is no permission to use your location. The map and the stops still work.'], sin: ['No se ha podido encontrar tu posición. Prueba al aire libre.', 'Your position could not be found. Try outdoors.'], nada: ['Este dispositivo no da su ubicación. El plano y las paradas funcionan igual.', 'This device does not share its location. The map and the stops still work.'], fuera: ['Estás lejos del paseo.', 'You are far from the walk.'],
  roto: ['No se ha podido cargar el plano. Las paradas de la lista sí funcionan.', 'The map could not be loaded. The stops in the list still work.'],
}, t = (k) => T[k][L], hecho = (q) => (q.tipo === 'crimen' ? vistos('casos').has(q.id) && 'visto' : estadoSombra(q.id));
const km = (m) => (m / 1000).toLocaleString(en ? 'en' : 'es', { maximumFractionDigits: 1 });
document.documentElement.lang = en ? 'en' : 'es'; document.title = `${t('titulo')} · Cartagena Virtual`;
for (const n of document.querySelectorAll('[data-t]')) n.textContent = t(n.dataset.t); for (const n of document.querySelectorAll('[data-a]')) n.setAttribute('aria-label', t(n.dataset.a));
$('#lengua').textContent = en ? 'Español' : 'English'; $('#lengua').lang = en ? 'es' : 'en'; $('#lengua').onclick = () => cambia(en ? 'es' : 'en');
const enlace = (q) => { const h = hecho(q); return `<a class="cosa ${q.tipo}" href="${q.href}"><small>${t(q.tipo)} · ${q.cuando[L]}</small><strong>${q.titulo[L]}</strong>${q.porque ? `<small>${q.porque[L]}</small>` : ''}${h ? `<i>${h === 'falta' ? t('falta') : t('visto')}</i>` : ''}</a>`; };
function lista() {
  $('#paradas').innerHTML = P.map((p, i) => { const g = aGps(p); return `<li id="p-${p.id}"><b>${i + 1}</b><div><h3>${p.nombre[L]} <span class="aqui" hidden>${t('aqui')}</span></h3>${p.nota ? `<p>${p.nota[L]}</p>` : ''}${p.cosas.map(enlace).join('')}<a class="ir" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${g.lat.toFixed(6)},${g.lon.toFixed(6)}&travelmode=walking">${t('ir')}</a></div></li>`; }).join('');
  $('#lejos').innerHTML = LEJOS.map((q) => `<li>${enlace(q)}</li>`).join(''); P.forEach((p, i) => pines[i].classList.toggle('hecha', p.cosas.every((q) => ['visto', 'vista', 'entera'].includes(hecho(q)))));
}
const pines = P.map((p, i) => { const b = document.createElement('button'); b.innerHTML = `<span>${i + 1}</span>`; b.setAttribute('aria-label', `${i + 1}. ${p.nombre[L]}`); b.onclick = () => elige(p.id, true); $('#chinchetas').append(b); return b; });
function elige(id, baja) { P.forEach((p, i) => { pines[i].classList.toggle('elegida', p.id === id); $(`#p-${p.id}`).classList.toggle('elegida', p.id === id); }); if (baja) $(`#p-${id}`).scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
lista(); addEventListener('pageshow', (ev) => { if (ev.persisted) lista(); });

// ——— el plano: se arrastra, se amplía con la rueda o con dos dedos ———
const caja = $('#lienzo'), svg = $('#lienzo svg'), v = { x: 0, z: 0, k: 1 }; let mapa = null, yo = null, tocado = false;
const limite = () => Math.min(caja.clientWidth / (mapa.caja[2] - mapa.caja[0]), caja.clientHeight / (mapa.caja[3] - mapa.caja[1]));
function pinta() { if (!mapa) return; const w = caja.clientWidth, h = caja.clientHeight, [a, b, c, d] = mapa.caja; v.k = Math.max(limite() * 0.9, Math.min(4, v.k)); v.x = Math.max(a, Math.min(c, v.x)); v.z = Math.max(b, Math.min(d, v.z)); const X = (x) => (x - v.x) * v.k + w / 2, Z = (z) => (z - v.z) * v.k + h / 2; svg.style.transform = `translate(${X(0)}px,${Z(0)}px) scale(${v.k})`; P.forEach((p, i) => { pines[i].style.transform = `translate(${X(p.x)}px,${Z(p.z)}px)`; }); if (yo) $('#yo').style.transform = `translate(${X(yo.x)}px,${Z(yo.z)}px)`; }
function encuadra() { const X = P.map((p) => p.x), Z = P.map((p) => p.z), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Z), d = Math.max(...Z); Object.assign(v, { x: (a + b) / 2, k: Math.min((caja.clientWidth - 70) / (b - a), (caja.clientHeight - 150) / (d - c)) }); v.z = (c + d) / 2 + 40 / v.k; pinta(); // deja sitio abajo a los mandos
 }
function amplia(q, px = caja.clientWidth / 2, py = caja.clientHeight / 2) { const dx = px - caja.clientWidth / 2, dy = py - caja.clientHeight / 2, k = Math.max(limite() * 0.9, Math.min(4, v.k * q)); v.x += dx / v.k - dx / k; v.z += dy / v.k - dy / k; v.k = k; tocado = true; pinta(); }
$('#mas').onclick = () => amplia(1.6); $('#menos').onclick = () => amplia(1 / 1.6); $('#todo').onclick = () => { tocado = false; encuadra(); };
const dedos = new Map();
caja.addEventListener('pointerdown', (ev) => { if (ev.target.closest('button')) return; caja.setPointerCapture(ev.pointerId); dedos.set(ev.pointerId, [ev.clientX, ev.clientY]); caja.classList.add('arrastra'); });
caja.addEventListener('pointermove', (ev) => { const a = dedos.get(ev.pointerId); if (!a || !mapa) return; const n = [ev.clientX, ev.clientY], otro = [...dedos].find(([i]) => i !== ev.pointerId)?.[1]; tocado = true; dedos.set(ev.pointerId, n); if (otro) { const r = caja.getBoundingClientRect(), d = (p) => Math.hypot(p[0] - otro[0], p[1] - otro[1]); v.x -= (n[0] - a[0]) / 2 / v.k; v.z -= (n[1] - a[1]) / 2 / v.k; amplia(d(n) / Math.max(1, d(a)), (n[0] + otro[0]) / 2 - r.left, (n[1] + otro[1]) / 2 - r.top); } else { v.x -= (n[0] - a[0]) / v.k; v.z -= (n[1] - a[1]) / v.k; pinta(); } });
for (const q of ['pointerup', 'pointercancel']) caja.addEventListener(q, (ev) => { dedos.delete(ev.pointerId); if (!dedos.size) caja.classList.remove('arrastra'); });
caja.addEventListener('wheel', (ev) => { ev.preventDefault(); const r = caja.getBoundingClientRect(); amplia(Math.exp(-ev.deltaY * 0.0015), ev.clientX - r.left, ev.clientY - r.top); }, { passive: false });
new ResizeObserver(() => { if (mapa) (tocado ? pinta : encuadra)(); }).observe(caja);
fetch('./data/paseo.json').then((r) => { if (!r.ok) throw Error(r.status); return r.json(); }).then((m) => {
  mapa = m; svg.innerHTML = ['mar', 'verde', 'agua', 'sendas', 'calles', 'anchas', 'casas'].map((q) => `<path class="${q}" d="${m[q]}"/>`).join('') + m.ruta.map((d) => `<path class="ruta" d="${d}"/>`).join('');
  const metros = m.metros.reduce((a, b) => a + b); $('#largo').textContent = en ? `About ${km(metros)} km from the first stop to the last. Start wherever you like. The route is worked out from the map: some parks and monuments have opening hours.` : `Unos ${km(metros)} km de la primera parada a la última. Empieza por donde quieras. El camino está calculado sobre el plano: algunos parques y monumentos tienen horario.`; encuadra();
}).catch((e) => { console.error(e); $('#largo').textContent = t('roto'); });

// ——— GPS, solo si se pide ———
const CERCA = 60; let reloj = null;
function para(dicho = '') { if (reloj !== null) navigator.geolocation.clearWatch(reloj); reloj = yo = null; $('#yo').hidden = true; $('#gps').textContent = t('empieza'); $('#estado').textContent = dicho; for (const a of document.querySelectorAll('.aqui')) a.hidden = true; }
function aqui({ coords: c }) {
  const primera = !yo; yo = aMapa(c.latitude, c.longitude); const [p, d] = P.map((q) => [q, Math.hypot(q.x - yo.x, q.z - yo.z)]).sort((a, b) => a[1] - b[1])[0], [x0, z0, x1, z1] = mapa?.caja ?? [0, 0, 0, 0], dentro = yo.x > x0 && yo.x < x1 && yo.z > z0 && yo.z < z1, llega = d <= CERCA && c.accuracy <= 60;
  $('#yo').hidden = !dentro; if (primera && dentro) { v.x = yo.x; v.z = yo.z; v.k = Math.max(v.k, 1); tocado = true; } pinta(); $('#estado').textContent = llega ? `${t('aqui')}: ${p.nombre[L]}` : !dentro ? t('fuera') : `${p.nombre[L]} · ${Math.round(d / 10) * 10} m (±${Math.round(c.accuracy)} m)`;
  for (const q of P) { const a = $(`#p-${q.id} .aqui`), si = llega && q === p; if (si && a.hidden) elige(p.id, true); a.hidden = !si; }
}
$('#gps').onclick = () => { if (reloj !== null) return para(); if (!navigator.geolocation) { $('#estado').textContent = t('nada'); return; } $('#gps').textContent = t('para'); $('#estado').textContent = t('busca'); reloj = navigator.geolocation.watchPosition(aqui, (e) => { if (e.code === 1) para(t('no')); else $('#estado').textContent = t('sin'); }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 }); };
addEventListener('pagehide', () => para());
