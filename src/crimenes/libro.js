// Lectura del libro: pasar página, tocar las piezas, cámara, voz y textos.
import { CASOS as ORIGINALES } from './casos/todos.js';
import { crearEscena } from './escena.js';
import * as son from './ruidos.js';
import { apunta, vistos } from '../lugares.js';
import { EN, cambia, ponPapel, traduce } from './idioma.js';
import { TEXTOS } from './textos.js';
const $ = (q) => document.querySelector(q), canvas = $('#libro'), movil = matchMedia('(pointer: coarse)').matches || innerWidth < 760, quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const U = EN ? (await import('./en/comun.js')).TEXTOS : TEXTOS, CASOS = EN ? await import('./en/todos.js').then((m) => { ponPapel({}, m.PAPEL); return ORIGINALES.map((c) => traduce(c, m.CASOS[c.id])); }) : ORIGINALES;
son.listas(); // las tomas de sonido se bajan mientras se prepara el libro
if (EN) { document.documentElement.lang = 'en'; document.title = U.pagina; for (const [q, t] of Object.entries(U.fijos)) for (const e of document.querySelectorAll(q)) e.innerHTML = t; for (const [q, t] of Object.entries(U.rotulos)) $(q).setAttribute('aria-label', t); }
const E = crearEscena(canvas, { movil }), { cam, THREE } = E, limpio = (t) => t.replace(/\*/g, '');
let caso = CASOS.find((c) => c.id === location.hash.slice(1)) || CASOS[0], N = caso.pliegos.length; E.usa(caso);
const voz = new Audio(); voz.preload = 'auto'; let conVoz = localStorage.getItem('crimenes-voz') !== 'no';
let paso = 0, meta = 0, pagina = 0, pasando = null, leido = null; const vistas = new Set(), metas = {}, saltos = {}, hechas = new Set(), vista = (g) => `${caso.id}/${P().id}/${g}`; let nivel = 1, temblor = 0;
// ---------- cámara: gira alrededor de un punto, con tope para no ver el libro por detrás ----------
const CAJA = { ancha: [[-3.2, 2.5], [-0.25, 1.95], [-1.05, 1.32]], libro: [[-2.4, 2.4], [-0.25, 1.95], [-1.05, 1.32]], tapa: [[-0.05, 2.4], [-0.25, 0.25], [-1.33, 1.33]] }, prueba = new THREE.PerspectiveCamera(), pt = new THREE.Vector3(), alto = { arriba: 0, abajo: 0, lado: 0 };
function situa(c, { a, e, d, x, y, z }) { c.position.set(x + Math.sin(a) * Math.cos(e) * d, y + Math.sin(e) * d, z + Math.cos(a) * Math.cos(e) * d); c.lookAt(x, y, z); }
/** Distancia y centro para que la caja quepa entera en el hueco que dejan la barra y el texto */
function encaja(caja, a, e) {
  const w = innerWidth, h = innerHeight, H = h - alto.arriba - alto.abajo, W = w - alto.lado, q = { a, e, d: 8, x: (caja[0][0] + caja[0][1]) / 2, y: 0.3, z: 0 }; prueba.fov = cam.fov; prueba.aspect = w / h; prueba.updateProjectionMatrix();
  for (let i = 0; i < 14; i++) { situa(prueba, q); prueba.updateMatrixWorld(); const b = [9, -9, 9, -9]; for (const X of caja[0]) for (const Y of caja[1]) for (const Z of caja[2]) { if (Y > 1 && Z > 0) continue; pt.set(X, Y, Z).project(prueba); b[0] = Math.min(b[0], pt.x); b[1] = Math.max(b[1], pt.x); b[2] = Math.min(b[2], pt.y); b[3] = Math.max(b[3], pt.y); } const t = Math.tan(cam.fov * Math.PI / 360) * q.d, up = (b[2] + b[3]) / 2 * t; q.x += (b[0] + b[1]) / 2 * t * w / h; q.y += up * Math.cos(e) * 0.9; q.z -= up * Math.sin(e) * 0.9; q.d *= Math.max((b[1] - b[0]) / 2 * w / (W - 20), (b[3] - b[2]) / 2 * h / H) ** 0.9; }
  return q;
}
const vertical = () => innerWidth / innerHeight < 0.8, cerrado = () => encaja(CAJA.tapa, 0.1, 0.98), abierta = () => encaja(vertical() ? [[-2.2, 2.42], ...CAJA.libro.slice(1)] : innerWidth / innerHeight > 1.25 && innerHeight > 520 ? CAJA.ancha : CAJA.libro, 0, vertical() ? 0.78 : 0.62), camara = {}, fin = {}, encuadra = (q) => Object.assign(fin, q);
function acerca(g) { const b = abierta(), [x, y, z] = g.foco, m = vertical(), k = m ? 0.85 : 0.4; encuadra({ ...b, x: b.x + x * k, y: b.y + (y - 0.3) * k, z: b.z + (z - 0.2) * k, d: b.d * (m ? 0.56 : 0.8) }); }
function medida() { const w = innerWidth, h = innerHeight, t = $(pagina ? '#lectura' : '#portada'), tumbado = pagina && matchMedia('(max-height: 520px) and (min-aspect-ratio: 3/2)').matches; alto.arriba = tumbado ? 8 : 62; alto.lado = tumbado ? t.offsetWidth + 18 : 0; alto.abajo = tumbado ? 8 : pagina ? t.offsetHeight + 18 : t.offsetHeight - 30; E.r.setSize(w, h, false); cam.aspect = w / h; cam.setViewOffset(w, h, alto.lado / 2, (alto.abajo - alto.arriba) / 2, w, h); cam.updateProjectionMatrix(); }
addEventListener('resize', () => { medida(); encuadra(pagina ? abierta() : cerrado()); });
// ---------- sonido ----------
const suena = (q, ...a) => { if (conVoz) son[q](...a); }, roce = (...a) => suena('roce', ...a);
function habla(clave) { voz.pause(); if (!conVoz) return; voz.src = `./assets/crimenes/${caso.id}/${clave}.mp3`; voz.play().catch(() => {}); }
// ---------- orden ----------
// Las piezas se cuentan en orden: cada una deja ver la siguiente cuando ha terminado de moverse. Lo ya visto queda libre.
const orden = (id) => P().gestos.findIndex((g) => g.id === id), toca = () => { const G = P().gestos, i = G.findIndex((g) => !hechas.has(vista(g.id))); return i < 0 ? null : G[i].id; };
const disponible = (id) => { const i = orden(id); return i === 0 || hechas.has(vista(id)) || hechas.has(vista(P().gestos[i - 1].id)); };
function termina(id) { if (hechas.has(vista(id))) return; hechas.add(vista(id)); marca(); if (toca()) roce(0.25, 3000); if (!conVoz) setTimeout(() => aleja(id), 4500); }
/** Acabada la frase, la cámara se retira para que se vea asomar la lengüeta siguiente */
const aleja = (id) => { if (pagina && !pasando && !gesto && leido && (!id || leido === id)) encuadra(abierta()); }; voz.addEventListener('ended', () => aleja());
let avisa = 0; const pista = () => { avisa = performance.now(); suena('cruje', 0.35); const b = $('#piezas .turno'); if (b) { b.classList.remove('tiembla'); void b.offsetWidth; b.classList.add('tiembla'); } };
// ---------- textos ----------
const P = () => pagina && E.monta(pagina - 1).P;
function escribe(titulo, texto) { $('#lectura h2').textContent = titulo; $('#lectura p').textContent = limpio(texto); }
function lee() { const p = P(); escribe(p.titulo, p.es); leido = null; }
function botones() {
  const p = P(), caja = $('#piezas'); caja.replaceChildren(...p.gestos.map((g) => { const b = document.createElement('button'); b.dataset.g = g.id; b.onclick = () => alterna(g.id); return b; })); marca();
}
function marca() { if (!pagina) return; const p = P(); const turno = toca(); [...$('#piezas').children].forEach((b, i) => { const g = p.gestos[i], si = disponible(g.id); b.disabled = !si; b.className = [vistas.has(vista(g.id)) && 'vista', g.mudo && 'mudo', !si && 'sellada', g.id === turno && 'turno', b.classList.contains('tiembla') && 'tiembla'].filter(Boolean).join(' '); b.setAttribute('aria-pressed', metas[g.id] === 1); const t = si ? g.titulo : ''; if (b.dataset.t !== t) { b.dataset.t = t; b.replaceChildren(Object.assign(document.createElement('i'), { textContent: i + 1 }), t); if (si) b.removeAttribute('aria-label'); else b.setAttribute('aria-label', U.sellada(i + 1)); } }); $('#atras').disabled = !!pasando; $('#sigue').disabled = !!pasando; { const u = pagina === N; $('#sigue').textContent = u ? '✓' : '›'; $('#sigue').setAttribute('aria-label', u ? U.cerrar : U.siguiente); } $('#sigue').classList.toggle('toca', p.gestos.every((g) => vistas.has(vista(g.id)))); }
// ---------- sustos ----------
// Un gesto con `susto` no se abre sin más: primero acecha (cruje, la vela agoniza) y luego salta de golpe. La geometría sigue dependiendo solo de v.
const ACECHO = 1.05, TOPE = 0.24;
function salta(id, t = 0) { const g = P().gestos.find((x) => x.id === id); saltos[id] = { t, g, v0: E.monta(pagina - 1).v[id], dado: false }; if (t < ACECHO) { suena(g.antes || 'cruje', ACECHO); suena('latido', 2, 0.5); } }
function brinca(s, dt) { // devuelve v
  s.t += dt; if (s.t < ACECHO) { const x = s.t / ACECHO; nivel = 1 - 0.8 * Math.min(1, x * 1.5); return Math.max(s.v0, TOPE * x * x * (3 - 2 * x) + 0.012 * Math.sin(s.t * 38) * x); }
  if (!s.dado) { s.dado = true; suena(typeof s.g.susto === 'string' ? s.g.susto : 'golpe'); temblor = 1; nivel = s.g.oscuro ?? 1.55; s.v1 = Math.max(s.v0, TOPE); setTimeout(() => { if (nivel > 0.1) nivel = 1; }, s.g.oscuro ? 900 : 260); }
  if (s.g.mudo && s.t > ACECHO + 1.25) { nivel = 0.03; if (s.t > ACECHO + 1.55) { s.fin = true; return 0; } } // la vela se ahoga y, cuando vuelve la luz, ya no hay nadie
  const u = s.t - ACECHO; return u < 0.11 ? s.v1 + (1 - s.v1) * (u / 0.11) ** 1.6 : 1 - 0.09 * Math.exp(-(u - 0.11) * 9) * Math.abs(Math.sin((u - 0.11) * 21));
}
function pon(id, abre) {
  const g = P().gestos.find((x) => x.id === id), antes = metas[id]; if (abre && !disponible(id)) { metas[id] = 0; return pista(); } if (g.mudo && saltos[id]) return; metas[id] = abre ? 1 : 0; if (!abre) { delete saltos[id]; nivel = 1; }
  if (abre && g.mudo && quieto) { const c = E.monta(pagina - 1), k = pagina, id0 = caso.id; c.v[id] = 1; setTimeout(() => { if (pagina === k && caso.id === id0 && metas[id]) { c.v[id] = 0; metas[id] = 0; termina(id); } }, 2600); } else if (abre && g.susto && !quieto && !saltos[id] && E.monta(pagina - 1).v[id] < 0.9) salta(id); else if (antes !== metas[id] && !saltos[id]) roce(0.32, 3400);
  if (abre && leido !== id) { vistas.add(vista(id)); leido = id; escribe(g.titulo, g.es); acerca(g); if (g.mudo) voz.pause(); else habla(P().id + '-' + id); } else if (!abre && leido === id) { leido = null; encuadra(abierta()); } marca();
}
const alterna = (id) => { if (!pasando) pon(id, !metas[id]); };
// ---------- pasar página ----------
function ve(k) {
  if (pasando || k < 0 || k > N || k === pagina) return; const de = paso; voz.pause(); if (conVoz) son.despierta(); for (const i in saltos) delete saltos[i]; nivel = 1; if (k) habla(E.monta(k - 1).P.id); // la voz arranca con el propio toque: si no, los móviles la bloquean
  for (const i in metas) metas[i] = 0; const hay = pagina && Object.values(E.monta(pagina - 1).v).some((v) => v > 0.01);
  pagina = k; $('#portada').hidden = k > 0; $('#lectura').hidden = !k; if (k) { E.monta(k - 1); escribe(P().titulo, P().es); for (const g of P().gestos) { metas[g.id] = 0; E.monta(k - 1).u[g.id] = 0; } }
  document.body.dataset.estado = 'pasando'; pasando = { de, a: k, t: hay ? -0.45 : 0, dura: quieto ? 0.01 : 1.9 + 0.35 * (Math.abs(k - de) - 1) }; if (k) botones(); medida(); encuadra(k ? abierta() : cerrado()); setTimeout(() => roce(0.8, 1900), hay ? 450 : 50);
}
function llega() { pasando = null; document.body.dataset.estado = pagina ? 'leyendo' : 'cerrado'; if (movil) E.olvida(pagina - 1); if (pagina) { apunta('abiertos', caso.id); if (pagina === N) apunta('casos', caso.id); botones(); lee(); if (pagina < N) setTimeout(() => !pasando && pagina < N && E.monta(pagina), 900); } }
$('#abrir').onclick = () => ve(1); $('#atras').onclick = () => ve(pagina - 1); $('#sigue').onclick = () => (pagina < N ? ve(pagina + 1) : !pasando && cierra());
// ---------- casos ----------
const otro = () => CASOS[CASOS.indexOf(caso) + 1];
/** Cambia de caso sin salir del toque: si no, los móviles bloquean la voz */
function abreCaso(c) { if (pasando) return; voz.pause(); for (const o of [metas, saltos]) for (const i in o) delete o[i]; caso = c; N = c.pliegos.length; leido = null; pagina = 0; paso = 0; gesto = null; ultimo = ''; E.usa(c); E.coloca(0); ficha(); history.replaceState(null, '', '#' + c.id); ve(1); }
$('#voz').onclick = () => { conVoz = !conVoz; localStorage.setItem('crimenes-voz', conVoz ? 'si' : 'no'); pinta(); if (!conVoz) voz.pause(); else if (pagina && !pasando) habla(P().id + (leido && !P().gestos[orden(leido)].mudo ? '-' + leido : '')); };
const pinta = () => { $('#voz').textContent = conVoz ? U.voz : U.silencio; $('#voz').setAttribute('aria-pressed', conVoz); $('#voz').setAttribute('aria-label', conVoz ? U.sonidoSi : U.sonidoNo); }; pinta();
// ---------- índice y ficha ----------
$('#indice ul').append(...CASOS.map((c) => { const l = document.createElement('li'), b = document.createElement('button'), e = (n, t, k) => Object.assign(document.createElement(n), { textContent: t, className: k }); b.append(e('span', c.fecha, 'ano'), e('strong', c.titulo, ''), e('small', c.lema, ''), e('em', c.sello, 'sello'), e('b', '', 'estado')); b.dataset.caso = c.id; b.onclick = () => { $('#indice').close(); abreCaso(c); }; l.append(b); return l; }));
function ficha() { const d = $('#ficha div'), f = caso.ficha; d.replaceChildren(); $('#ficha .folio').textContent = `${U.sumario} ${CASOS.indexOf(caso) + 1} · ${caso.titulo} · ${caso.fecha}`; for (const [h, L, k, enlaces] of [[U.documentado, f.documentado, 'si'], [U.dudoso, f.dudoso, 'duda'], [U.imaginado, f.imaginado, 'no'], [U.fuentes, f.fuentes, 'papel', true]]) { const t = document.createElement('h3'), u = document.createElement('ul'); t.textContent = h; t.className = k; for (const x of L) { const l = document.createElement('li'); if (enlaces) { const a = document.createElement('a'); a.textContent = x[0]; a.href = x[1]; a.target = '_blank'; a.rel = 'noopener'; l.append(a); } else l.textContent = x; u.append(l); } d.append(t, u); } } ficha();
const muestra = (d) => { d.showModal(); d.querySelector('h2').focus(); d.scrollTop = 0; }; $('#casos').onclick = $('#elegir').onclick = () => { const si = vistos('casos'), a = vistos('abiertos'); for (const b of $('#indice ul').querySelectorAll('button')) { const q = si.has(b.dataset.caso) ? 'cerrado' : a.has(b.dataset.caso) ? 'medias' : ''; b.dataset.estado = q; b.querySelector('.estado').textContent = q ? U[q] : ''; } muestra($('#indice')); };
// ---------- cierre: lo que se sabe, lo que no, y el sello ----------
function cierra() { voz.pause(); const d = $('#cierre'), q = otro(); $('#cierre .folio').textContent = `${U.sumario} ${CASOS.indexOf(caso) + 1} · ${caso.titulo} · ${caso.fecha}`; $('#cierre .sabe').textContent = caso.cierre.sabe; $('#cierre .duda').textContent = caso.cierre.duda; $('#otro').textContent = q ? `${U.otro} ${q.titulo}` : U.ultimo; muestra(d); d.classList.remove('sellado'); void d.offsetWidth; d.classList.add('sellado'); setTimeout(() => d.open && suena('sello'), quieto ? 0 : 620); }
$('#otro').onclick = () => { $('#cierre').close(); if (otro()) abreCaso(otro()); else ve(0); }; $('#dudas').onclick = () => { $('#cierre').close(); muestra($('#ficha')); };
$('#comparte').onclick = async () => { const url = new URL(`./casos/${caso.id}.html${EN ? '?l=en' : ''}`, location.href).href, b = $('#comparte'); if (navigator.share && matchMedia('(pointer: coarse)').matches) { navigator.share({ title: caso.titulo, url }).catch(() => {}); return; } try { await navigator.clipboard.writeText(url); b.textContent = U.copiado; setTimeout(() => { b.textContent = U.comparte; }, 2400); } catch { prompt(U.copia, url); } };
$('#idioma').onclick = () => cambia(EN ? 'es' : 'en'); $('#real').onclick = () => muestra($('#ficha')); for (const b of document.querySelectorAll('[data-cierra]')) b.onclick = () => b.closest('dialog').close();
addEventListener('keydown', (e) => { if (document.querySelector('dialog[open]')) return; if (e.key === 'ArrowRight' || e.key === 'PageDown') { if (pagina < N) ve(pagina + 1); } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { if (pagina) ve(pagina - 1); } else if (pagina && '12345'.includes(e.key) && P().gestos[e.key - 1]) alterna(P().gestos[e.key - 1].id); });
// ---------- tocar ----------
// se lee un píxel copiado: leer del lienzo grande obliga al navegador a bajarlo entero de la tarjeta en cada toque
const punta = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true }), opaco = (k, x, y) => { punta.clearRect(0, 0, 1, 1); punta.drawImage(k, x, y, 1, 1, 0, 0, 1, 1); return punta.getImageData(0, 0, 1, 1).data[3]; };
const rayo = new THREE.Raycaster(), raton = new THREE.Vector2(), tmp = new THREE.Vector3(), dedos = new Map(); let gesto = null, pinza = 0, forzado = false;
function bajo(e) { // qué hay bajo el dedo: una pieza que se mueve, la esquina de una hoja o nada
  raton.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); if (!pagina || pasando) { cam.updateMatrixWorld(); rayo.setFromCamera(raton, cam); return !pagina && !pasando && rayo.ray.intersectBox(new THREE.Box3(new THREE.Vector3(0, -0.3, -1.3), new THREE.Vector3(2.36, 0.26, 1.3)), tmp) ? { tapa: true } : null; }
  const c = E.monta(pagina - 1), margen = e.pointerType === 'touch' ? [[0, 0], [16, 0], [-16, 0], [0, 16], [0, -16]] : [[0, 0]];
  for (const [dx, dy] of margen) { raton.set((e.clientX + dx) / innerWidth * 2 - 1, 1 - (e.clientY + dy) / innerHeight * 2); rayo.setFromCamera(raton, cam); const H = rayo.intersectObjects([...c.mallas, ...c.hojas].filter((o) => o.visible), false); for (const h of H) { const { q, hoja, gesto: id } = h.object.userData; if (q && !id) { const k = h.object.material.map?.image, u = h.uv; if (k && opaco(k, Math.min(k.width - 1, u.x * k.width | 0), Math.min(k.height - 1, (1 - u.y) * k.height | 0)) < 90) continue; if (dx || dy) break; } if (id) return { id, malla: h.object, punto: h.object.worldToLocal(h.point.clone()) }; if (hoja) { if (!dx && !dy && Math.abs(h.point.x) > 1.95 && h.point.z > 0.9) return { esquina: hoja }; break; } if (q) break; } }
  return null;
}
const enPantalla = (o, p, v) => { const c = E.monta(pagina - 1), id = o.userData.gesto, m = o.userData.q.marco({ media: Math.PI / 2, v: { ...c.v, [id]: v } }); tmp.set(...m.o).addScaledVector(new THREE.Vector3(...m.ex), p.x).addScaledVector(new THREE.Vector3(...m.ey), p.y).project(cam); return [(tmp.x + 1) / 2 * innerWidth, (1 - tmp.y) / 2 * innerHeight]; };
canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size === 2) { if (gesto?.lleva) pon(gesto.q.id, metas[gesto.q.id] > 0.5); gesto = null; const [a, b] = [...dedos.values()]; pinza = Math.hypot(a[0] - b[0], a[1] - b[1]); return; } const q = bajo(e); gesto = { q, x: e.clientX, y: e.clientY, movido: 0, v0: q?.id ? E.monta(pagina - 1).v[q.id] : 0 }; if (!q) canvas.classList.add('arrastra'); });
canvas.addEventListener('pointermove', (e) => {
  if (!dedos.has(e.pointerId)) { if (e.pointerType === 'mouse') canvas.classList.toggle('pieza', !!bajo(e)); return; }
  const u = dedos.get(e.pointerId), dx = e.clientX - u[0], dy = e.clientY - u[1]; dedos.set(e.pointerId, [e.clientX, e.clientY]);
  if (dedos.size === 2) { const [a, b] = [...dedos.values()], p = Math.hypot(a[0] - b[0], a[1] - b[1]); fin.d = lim(fin.d * pinza / (p || 1), 3.4, 18); pinza = p; mueve(-dx / 2, -dy / 2); return; }
  if (!gesto || gesto.suelto) return; gesto.movido += Math.abs(dx) + Math.abs(dy);
  if (gesto.q?.id) { const { id, malla, punto } = gesto.q, c = E.monta(pagina - 1), v = c.v[id], a = enPantalla(malla, punto, lim(v - 0.06, 0, 1)), b = enPantalla(malla, punto, lim(v + 0.06, 0, 1)), gx = b[0] - a[0], gy = b[1] - a[1], w = lim(v + 0.06, 0, 1) - lim(v - 0.06, 0, 1), k = Math.hypot(gx, gy); if (gesto.movido > 6 && !disponible(id)) { if (!gesto.aviso) { gesto.aviso = true; pista(); } return; } if (gesto.movido > 6 && k > 0.5) { c.v[id] = metas[id] = lim(v + lim((dx * gx + dy * gy) / (k * k) * w, -0.2, 0.2), 0, 1); gesto.lleva = true; const G = P().gestos.find((x) => x.id === id); if (G.susto && !quieto && gesto.v0 < 0.5 && c.v[id] > TOPE) { const q = gesto; gesto = { suelto: id }; metas[id] = 1; salta(q.q.id, ACECHO); } } }
  else { fin.a = lim(fin.a - dx * 0.0042, -0.95, 0.95); fin.e = lim(fin.e + dy * 0.0036, 0.24, 1.42); }
});
const suelta = (e) => { dedos.delete(e.pointerId); canvas.classList.remove('arrastra'); const g = gesto; gesto = null; if (g?.suelto) return pon(g.suelto, true); if (!g || dedos.size) return; const q = g.q; if (e.type === 'pointercancel') { if (q?.id) pon(q.id, metas[q.id] > 0.5); return; } if (g.aviso) return; if (q?.id) { if (g.lleva) { const v = metas[q.id]; pon(q.id, g.v0 > 0.5 ? v > 0.75 : v > 0.25); } else if (g.movido < 12) alterna(q.id); } else if (g.movido < 12 && q) { if (q.tapa) ve(1); else if (q.esquina > 0) { if (pagina < N) ve(pagina + 1); } else if (q.esquina < 0) ve(pagina - 1); } else if (g.movido < 6 && leido) { leido = null; encuadra(abierta()); } };
canvas.addEventListener('pointerup', suelta); canvas.addEventListener('pointercancel', suelta);
canvas.addEventListener('wheel', (e) => { e.preventDefault(); fin.d = lim(fin.d * Math.exp(e.deltaY * 0.0011), 3.4, 18); }, { passive: false });
function lim(v, a, b) { return Math.min(b, Math.max(a, v)); }
function mueve(dx, dy) { const k = fin.d / innerHeight * 0.62; fin.x = lim(fin.x + dx * k, -2.2, 2.2); fin.z = lim(fin.z + dy * k, -1, 1.4); }
// ---------- bucle ----------
let antes = performance.now(), quieta = 0, ultimo = '';
function cuadro(t) {
  requestAnimationFrame(cuadro); const dt = Math.min(0.05, (t - antes) / 1000); antes = t;
  for (const [k, c] of E.cache) for (const id in c.v) { if (pagina === k + 1 && saltos[id]) { const s = saltos[id]; c.v[id] = brinca(s, dt); if (s.fin) { delete saltos[id]; metas[id] = 0; nivel = 1; termina(id); if (leido === id) encuadra(abierta()); } else if (!s.g.mudo && s.t > ACECHO + 0.9) { c.v[id] = 1; delete saltos[id]; termina(id); } continue; } const a = pagina === k + 1 && !pasando ? metas[id] ?? 0 : 0, d = a - c.v[id]; if (Math.abs(d) > 0.0005 && !(gesto?.lleva && gesto.q.id === id)) c.v[id] += Math.sign(d) * Math.min(Math.abs(d), dt * (pasando ? 3.2 : 1.7) * (0.25 + 1.5 * Math.sin(Math.PI * lim(c.v[id], 0.06, 0.94)))); }
  if (pagina && !pasando) { const c = E.monta(pagina - 1), G = c.P.gestos, turno = toca(); for (const g of G) { if (!g.mudo && metas[g.id] === 1 && c.v[g.id] > 0.97 && !saltos[g.id]) termina(g.id); const a = forzado || disponible(g.id) ? 1 : 0, d = a - c.u[g.id]; if (d) c.u[g.id] += Math.sign(d) * Math.min(Math.abs(d), dt * (quieto ? 99 : 1.5)); } for (const { a, id } of c.asas) { const m = a.scale.x; if (id === turno && !quieto && c.u[id] === 1 && !metas[id]) { const q = Math.sin(t / 1000 * 2.4) * 0.05 + (t - avisa < 700 ? Math.sin(t * 0.045) * 0.22 * (1 - (t - avisa) / 700) : 0); a.rotation.z = q - 0.03; a.position.z = 0.02 + 0.012 * Math.sin(t / 1000 * 2.4); } } }
  if (pasando) { pasando.t += dt; if (pasando.t > 0) { const x = lim(pasando.t / pasando.dura, 0, 1), s = x * x * (3 - 2 * x); paso = pasando.de + (pasando.a - pasando.de) * s; if (x === 1) { paso = pasando.a; llega(); } } }
  if (!pagina && !pasando && !quieto && E.libro()?.parpado) { const x = t / 1000 % 9.7, d = Math.min(Math.abs(x - 5), Math.abs(x - 5.42)); E.libro().parpado.material.opacity = lim(1 - (d - 0.07) / 0.05, 0, 1); } // el ojo de la cerradura parpadea
  const f = 1 - Math.exp(-dt * (quieto ? 60 : 3.6)); for (const k in camara) camara[k] += (fin[k] - camara[k]) * f;
  temblor *= Math.exp(-dt * 6.5); situa(cam, temblor > 0.01 ? { ...camara, a: camara.a + Math.sin(t * 0.071) * 0.012 * temblor, e: camara.e + Math.sin(t * 0.093 + 1) * 0.01 * temblor, d: camara.d * (1 - 0.05 * temblor) } : camara); E.s.fog.near = camara.d + 3.5; E.s.fog.far = camara.d + 16; E.vela.late(t / 1000, dt, nivel, quieto);
  const firma = paso.toFixed(4) + [...E.cache].map(([k, c]) => k + Object.values(c.v).map((v) => v.toFixed(3)).join() + Object.values(c.u).map((v) => v.toFixed(2)).join()).join(); if (firma !== ultimo) { E.coloca(paso); ultimo = firma; }
  if (document.hidden) return; E.r.render(E.s, cam); quieta++;
}
addEventListener('visibilitychange', () => { if (document.hidden) voz.pause(); });
await E.listo; medida(); Object.assign(camara, cerrado()); Object.assign(fin, camara); E.coloca(0); E.monta(0); document.body.dataset.estado = 'cerrado'; $('#abrir').disabled = false; $('#abrir b').textContent = U.abrir; requestAnimationFrame(cuadro);
// ganchos para las comprobaciones
window.libro = { E, ve, aleja, alterna, CASOS, abreCaso, fija: (v) => { nivel = v; }, estado: () => ({ caso: caso.id, pagina, paso, pasando: !!pasando, v: pagina ? { ...E.monta(pagina - 1).v } : {}, leido, voz: voz.src, suena: !voz.paused && voz.currentTime > 0, vozError: voz.error?.code }), disponible: (id) => disponible(id), hechas, en: (p, v = {}) => { forzado = true; paso = p; pagina = Math.max(1, Math.ceil(p)); $('#portada').hidden = true; for (const i in metas) delete metas[i]; Object.assign(metas, v); const c = E.monta(pagina - 1); for (const i in c.v) { c.v[i] = v[i] ?? 0; metas[i] = v[i] ?? 0; c.u[i] = 1; } Object.assign(camara, abierta()); Object.assign(fin, abierta()); }, camara: fin, corta: (q) => Object.assign(camara, fin, q) && Object.assign(fin, q), enPantalla };
