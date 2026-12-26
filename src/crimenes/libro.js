// Lectura del libro: pasar página, tocar las piezas, cámara, voz y textos.
import { caso } from './casos/sanroque.js';
import { crearEscena } from './escena.js';
const $ = (q) => document.querySelector(q), canvas = $('#libro'), movil = matchMedia('(pointer: coarse)').matches || innerWidth < 760, quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const E = crearEscena(canvas, caso, { movil }), { cam, THREE } = E, N = caso.pliegos.length, limpio = (t) => t.replace(/\*/g, '');
const VOZ = `./assets/crimenes/${caso.id}/`, voz = new Audio(); voz.preload = 'auto'; let conVoz = localStorage.getItem('crimenes-voz') !== 'no', ruido = null;
let paso = 0, meta = 0, pagina = 0, pasando = null, leido = null; const vistas = new Set(), metas = {};
// ---------- cámara: gira alrededor de un punto, con tope para no ver el libro por detrás ----------
const CAJA = { libro: [[-2.4, 2.4], [-0.25, 1.95], [-1.05, 1.32]], tapa: [[-0.05, 2.4], [-0.25, 0.25], [-1.33, 1.33]] }, prueba = new THREE.PerspectiveCamera(), pt = new THREE.Vector3(), alto = { arriba: 0, abajo: 0, lado: 0 };
function situa(c, { a, e, d, x, y, z }) { c.position.set(x + Math.sin(a) * Math.cos(e) * d, y + Math.sin(e) * d, z + Math.cos(a) * Math.cos(e) * d); c.lookAt(x, y, z); }
/** Distancia y centro para que la caja quepa entera en el hueco que dejan la barra y el texto */
function encaja(caja, a, e) {
  const w = innerWidth, h = innerHeight, H = h - alto.arriba - alto.abajo, W = w - alto.lado, q = { a, e, d: 8, x: (caja[0][0] + caja[0][1]) / 2, y: 0.3, z: 0 }; prueba.fov = cam.fov; prueba.aspect = w / h; prueba.updateProjectionMatrix();
  for (let i = 0; i < 14; i++) { situa(prueba, q); prueba.updateMatrixWorld(); const b = [9, -9, 9, -9]; for (const X of caja[0]) for (const Y of caja[1]) for (const Z of caja[2]) { if (Y > 1 && Z > 0) continue; pt.set(X, Y, Z).project(prueba); b[0] = Math.min(b[0], pt.x); b[1] = Math.max(b[1], pt.x); b[2] = Math.min(b[2], pt.y); b[3] = Math.max(b[3], pt.y); } const t = Math.tan(cam.fov * Math.PI / 360) * q.d, up = (b[2] + b[3]) / 2 * t; q.x += (b[0] + b[1]) / 2 * t * w / h; q.y += up * Math.cos(e) * 0.9; q.z -= up * Math.sin(e) * 0.9; q.d *= Math.max((b[1] - b[0]) / 2 * w / (W - 20), (b[3] - b[2]) / 2 * h / H) ** 0.9; }
  return q;
}
const vertical = () => innerWidth / innerHeight < 0.8, cerrado = () => encaja(CAJA.tapa, 0.1, 0.98), abierta = () => encaja(vertical() ? [[-2.2, 2.42], ...CAJA.libro.slice(1)] : CAJA.libro, 0, vertical() ? 0.78 : 0.62), camara = {}, fin = {}, encuadra = (q) => Object.assign(fin, q);
function acerca(g) { const b = abierta(), [x, y, z] = g.foco, m = vertical(), k = m ? 0.85 : 0.4; encuadra({ ...b, x: b.x + x * k, y: b.y + (y - 0.3) * k, z: b.z + (z - 0.2) * k, d: b.d * (m ? 0.56 : 0.8) }); }
function medida() { const w = innerWidth, h = innerHeight, t = $(pagina ? '#lectura' : '#portada'), tumbado = pagina && matchMedia('(max-height: 520px) and (min-aspect-ratio: 3/2)').matches; alto.arriba = tumbado ? 8 : 62; alto.lado = tumbado ? t.offsetWidth + 18 : 0; alto.abajo = tumbado ? 8 : pagina ? t.offsetHeight + 18 : t.offsetHeight - 30; E.r.setSize(w, h, false); cam.aspect = w / h; cam.setViewOffset(w, h, alto.lado / 2, (alto.abajo - alto.arriba) / 2, w, h); cam.updateProjectionMatrix(); }
addEventListener('resize', () => { medida(); encuadra(pagina ? abierta() : cerrado()); });
// ---------- sonido ----------
const despierta = () => { if (!conVoz) return; try { ruido ||= new AudioContext(); if (ruido.state === 'suspended') ruido.resume(); } catch { /* sin sonido */ } };
function roce(largo = 0.5, tono = 2600) { // papel: ruido filtrado, corto y suave
  if (!conVoz) return; try { ruido ||= new AudioContext(); const c = ruido, n = c.sampleRate * largo | 0, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let k = 0; for (let i = 0; i < n; i++) { const t = i / n; if (Math.random() < 0.02) k = Math.random(); d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * t) ** 1.5 * (0.35 + k * 0.65); } const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.frequency.value = tono; f.Q.value = 0.6; g.gain.value = 0.07; s.buffer = b; s.connect(f).connect(g).connect(c.destination); s.start(); } catch { /* sin sonido */ }
}
function habla(clave) { voz.pause(); if (!conVoz) return; voz.src = VOZ + clave + '.mp3'; voz.play().catch(() => {}); }
// ---------- textos ----------
const P = () => pagina && E.monta(pagina - 1).P;
function escribe(titulo, texto) { $('#lectura h2').textContent = titulo; $('#lectura p').textContent = limpio(texto); }
function lee() { const p = P(); escribe(p.titulo, p.es); leido = null; }
function botones() {
  const p = P(), caja = $('#piezas'); caja.replaceChildren(...p.gestos.map((g) => { const b = document.createElement('button'); b.textContent = g.titulo; b.dataset.g = g.id; b.onclick = () => alterna(g.id); return b; })); marca();
}
function marca() { if (!pagina) return; const p = P(); for (const b of $('#piezas').children) { b.classList.toggle('vista', vistas.has(p.id + b.dataset.g)); b.setAttribute('aria-pressed', metas[b.dataset.g] === 1); } $('#atras').disabled = !!pasando; $('#sigue').disabled = !!pasando; $('#sigue').textContent = pagina === N ? '↺' : '›'; $('#sigue').setAttribute('aria-label', pagina === N ? 'Cerrar el libro' : 'Página siguiente'); $('#sigue').classList.toggle('toca', p.gestos.every((g) => vistas.has(p.id + g.id))); }
function pon(id, abre) { const g = P().gestos.find((x) => x.id === id), antes = metas[id]; metas[id] = abre ? 1 : 0; if (antes !== metas[id]) roce(0.32, 3400); if (abre && leido !== id) { vistas.add(P().id + id); leido = id; escribe(g.titulo, g.es); acerca(g); habla(P().id + '-' + id); } else if (!abre && leido === id) { leido = null; encuadra(abierta()); } marca(); }
const alterna = (id) => { if (!pasando) pon(id, !metas[id]); };
// ---------- pasar página ----------
function ve(k) {
  if (pasando || k < 0 || k > N || k === pagina) return; const de = paso; voz.pause(); despierta(); if (k) habla(E.monta(k - 1).P.id); // la voz arranca con el propio toque: si no, los móviles la bloquean
  for (const i in metas) metas[i] = 0; const hay = pagina && Object.values(E.monta(pagina - 1).v).some((v) => v > 0.01);
  pagina = k; $('#portada').hidden = k > 0; $('#lectura').hidden = !k; if (k) { E.monta(k - 1); escribe(P().titulo, P().es); for (const g of P().gestos) metas[g.id] = 0; }
  document.body.dataset.estado = 'pasando'; pasando = { de, a: k, t: hay ? -0.45 : 0, dura: quieto ? 0.01 : 1.9 + 0.35 * (Math.abs(k - de) - 1) }; if (k) botones(); medida(); encuadra(k ? abierta() : cerrado()); setTimeout(() => roce(0.8, 1900), hay ? 450 : 50);
}
function llega() { pasando = null; document.body.dataset.estado = pagina ? 'leyendo' : 'cerrado'; if (movil) E.olvida(pagina - 1); if (pagina) { botones(); lee(); if (pagina < N) setTimeout(() => !pasando && E.monta(pagina), 900); } }
$('#abrir').onclick = () => ve(1); $('#atras').onclick = () => ve(pagina - 1); $('#sigue').onclick = () => ve(pagina === N ? 0 : pagina + 1);
$('#voz').onclick = () => { conVoz = !conVoz; localStorage.setItem('crimenes-voz', conVoz ? 'si' : 'no'); pinta(); if (!conVoz) voz.pause(); else if (pagina && !pasando) habla(P().id + (leido ? '-' + leido : '')); };
const pinta = () => { $('#voz').textContent = 'Voz: ' + (conVoz ? 'sí' : 'no'); $('#voz').setAttribute('aria-pressed', conVoz); }; pinta();
// ---------- índice y ficha ----------
const CASOS = [[caso.titulo, '1889', 1], ['Calle de la Piedra', '1926'], ['Los Habaneros', '1927'], ['El Chipé', '1936'], ['Los crímenes de La Aljorra', '1948 y 1949']];
$('#indice ul').append(...CASOS.map(([t, f, listo]) => { const l = document.createElement('li'), b = document.createElement('button'), s = document.createElement('small'); b.textContent = t; s.textContent = f + (listo ? '' : ' · en preparación'); b.append(s); b.disabled = !listo; b.onclick = () => { $('#indice').close(); ve(1); }; l.append(b); return l; }));
{ const d = $('#ficha div'), pon2 = (h, L, enlaces) => { const t = document.createElement('h3'), u = document.createElement('ul'); t.textContent = h; for (const x of L) { const l = document.createElement('li'); if (enlaces) { const a = document.createElement('a'); a.textContent = x[0]; a.href = x[1]; a.target = '_blank'; a.rel = 'noopener'; l.append(a); } else l.textContent = x; u.append(l); } d.append(t, u); }, f = caso.ficha; pon2('Documentado', f.documentado); pon2('Dudoso o sin comprobar', f.dudoso); pon2('Imaginado para el libro', f.imaginado); pon2('Fuentes', f.fuentes, true); }
const muestra = (d) => { d.showModal(); d.querySelector('h2').focus(); d.scrollTop = 0; }; $('#casos').onclick = () => muestra($('#indice')); $('#real').onclick = () => muestra($('#ficha')); for (const b of document.querySelectorAll('[data-cierra]')) b.onclick = () => b.closest('dialog').close();
addEventListener('keydown', (e) => { if (document.querySelector('dialog[open]')) return; if (e.key === 'ArrowRight' || e.key === 'PageDown') { if (pagina < N) ve(pagina + 1); } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { if (pagina) ve(pagina - 1); } else if (pagina && '123'.includes(e.key)) alterna(P().gestos[e.key - 1].id); });
// ---------- tocar ----------
const rayo = new THREE.Raycaster(), raton = new THREE.Vector2(), tmp = new THREE.Vector3(), dedos = new Map(); let gesto = null, pinza = 0;
function bajo(e) { // qué hay bajo el dedo: una pieza que se mueve, la esquina de una hoja o nada
  raton.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); if (!pagina || pasando) { cam.updateMatrixWorld(); rayo.setFromCamera(raton, cam); return !pagina && !pasando && rayo.ray.intersectBox(new THREE.Box3(new THREE.Vector3(0, -0.3, -1.3), new THREE.Vector3(2.36, 0.26, 1.3)), tmp) ? { tapa: true } : null; }
  const c = E.monta(pagina - 1), margen = e.pointerType === 'touch' ? [[0, 0], [16, 0], [-16, 0], [0, 16], [0, -16]] : [[0, 0]];
  for (const [dx, dy] of margen) { raton.set((e.clientX + dx) / innerWidth * 2 - 1, 1 - (e.clientY + dy) / innerHeight * 2); rayo.setFromCamera(raton, cam); const H = rayo.intersectObjects([...c.mallas, ...c.hojas], false); for (const h of H) { const { q, hoja, gesto: id } = h.object.userData; if (q && !id) { const k = h.object.material.map?.image, u = h.uv; if (k && k.getContext('2d', { willReadFrequently: true }).getImageData(Math.min(k.width - 1, u.x * k.width | 0), Math.min(k.height - 1, (1 - u.y) * k.height | 0), 1, 1).data[3] < 90) continue; if (dx || dy) break; } if (id) return { id, malla: h.object, punto: h.object.worldToLocal(h.point.clone()) }; if (hoja) { if (!dx && !dy && Math.abs(h.point.x) > 1.95 && h.point.z > 0.9) return { esquina: hoja }; break; } if (q) break; } }
  return null;
}
const enPantalla = (o, p, v) => { const c = E.monta(pagina - 1), id = o.userData.gesto, m = o.userData.q.marco({ media: Math.PI / 2, v: { ...c.v, [id]: v } }); tmp.set(...m.o).addScaledVector(new THREE.Vector3(...m.ex), p.x).addScaledVector(new THREE.Vector3(...m.ey), p.y).project(cam); return [(tmp.x + 1) / 2 * innerWidth, (1 - tmp.y) / 2 * innerHeight]; };
canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size === 2) { if (gesto?.lleva) pon(gesto.q.id, metas[gesto.q.id] > 0.5); gesto = null; const [a, b] = [...dedos.values()]; pinza = Math.hypot(a[0] - b[0], a[1] - b[1]); return; } const q = bajo(e); gesto = { q, x: e.clientX, y: e.clientY, movido: 0, v0: q?.id ? E.monta(pagina - 1).v[q.id] : 0 }; if (!q) canvas.classList.add('arrastra'); });
canvas.addEventListener('pointermove', (e) => {
  if (!dedos.has(e.pointerId)) { if (e.pointerType === 'mouse') canvas.classList.toggle('pieza', !!bajo(e)); return; }
  const u = dedos.get(e.pointerId), dx = e.clientX - u[0], dy = e.clientY - u[1]; dedos.set(e.pointerId, [e.clientX, e.clientY]);
  if (dedos.size === 2) { const [a, b] = [...dedos.values()], p = Math.hypot(a[0] - b[0], a[1] - b[1]); fin.d = lim(fin.d * pinza / (p || 1), 3.4, 18); pinza = p; mueve(-dx / 2, -dy / 2); return; }
  if (!gesto) return; gesto.movido += Math.abs(dx) + Math.abs(dy);
  if (gesto.q?.id) { const { id, malla, punto } = gesto.q, c = E.monta(pagina - 1), v = c.v[id], a = enPantalla(malla, punto, lim(v - 0.06, 0, 1)), b = enPantalla(malla, punto, lim(v + 0.06, 0, 1)), gx = b[0] - a[0], gy = b[1] - a[1], w = lim(v + 0.06, 0, 1) - lim(v - 0.06, 0, 1), k = Math.hypot(gx, gy); if (gesto.movido > 6 && k > 0.5) { c.v[id] = metas[id] = lim(v + lim((dx * gx + dy * gy) / (k * k) * w, -0.2, 0.2), 0, 1); gesto.lleva = true; } }
  else { fin.a = lim(fin.a - dx * 0.0042, -0.95, 0.95); fin.e = lim(fin.e + dy * 0.0036, 0.24, 1.42); }
});
const suelta = (e) => { dedos.delete(e.pointerId); canvas.classList.remove('arrastra'); const g = gesto; gesto = null; if (!g || dedos.size) return; const q = g.q; if (e.type === 'pointercancel') { if (q?.id) pon(q.id, metas[q.id] > 0.5); return; } if (q?.id) { if (g.lleva) { const v = metas[q.id]; pon(q.id, g.v0 > 0.5 ? v > 0.75 : v > 0.25); } else if (g.movido < 12) alterna(q.id); } else if (g.movido < 12 && q) { if (q.tapa) ve(1); else if (q.esquina > 0) { if (pagina < N) ve(pagina + 1); } else if (q.esquina < 0) ve(pagina - 1); } else if (g.movido < 6 && leido) { leido = null; encuadra(abierta()); } };
canvas.addEventListener('pointerup', suelta); canvas.addEventListener('pointercancel', suelta);
canvas.addEventListener('wheel', (e) => { e.preventDefault(); fin.d = lim(fin.d * Math.exp(e.deltaY * 0.0011), 3.4, 18); }, { passive: false });
function lim(v, a, b) { return Math.min(b, Math.max(a, v)); }
function mueve(dx, dy) { const k = fin.d / innerHeight * 0.62; fin.x = lim(fin.x + dx * k, -2.2, 2.2); fin.z = lim(fin.z + dy * k, -1, 1.4); }
// ---------- bucle ----------
let antes = performance.now(), quieta = 0, ultimo = '';
function cuadro(t) {
  requestAnimationFrame(cuadro); const dt = Math.min(0.05, (t - antes) / 1000); antes = t;
  for (const [k, c] of E.cache) for (const id in c.v) { const a = pagina === k + 1 && !pasando ? metas[id] ?? 0 : 0, d = a - c.v[id]; if (Math.abs(d) > 0.0005 && !(gesto?.lleva && gesto.q.id === id)) c.v[id] += Math.sign(d) * Math.min(Math.abs(d), dt * (pasando ? 3.2 : 1.7) * (0.25 + 1.5 * Math.sin(Math.PI * lim(c.v[id], 0.06, 0.94)))); }
  if (pasando) { pasando.t += dt; if (pasando.t > 0) { const x = lim(pasando.t / pasando.dura, 0, 1), s = x * x * (3 - 2 * x); paso = pasando.de + (pasando.a - pasando.de) * s; if (x === 1) { paso = pasando.a; llega(); } } }
  const f = 1 - Math.exp(-dt * (quieto ? 60 : 3.6)); for (const k in camara) camara[k] += (fin[k] - camara[k]) * f;
  situa(cam, camara); E.s.fog.near = camara.d + 3.5; E.s.fog.far = camara.d + 16; if (!quieto) { const l = 1 + Math.sin(t * 0.0013) * 0.018 + Math.sin(t * 0.0031) * 0.012; E.quinque.intensity = 105 * l; E.llama.intensity = 5 * l; }
  const firma = paso.toFixed(4) + [...E.cache].map(([k, c]) => k + Object.values(c.v).map((v) => v.toFixed(3)).join()).join(); if (firma !== ultimo) { E.coloca(paso); ultimo = firma; }
  if (document.hidden) return; E.r.render(E.s, cam); quieta++;
}
addEventListener('visibilitychange', () => { if (document.hidden) voz.pause(); });
medida(); Object.assign(camara, cerrado()); Object.assign(fin, camara); E.coloca(0); E.monta(0); document.body.dataset.estado = 'cerrado'; $('#abrir').disabled = false; $('#abrir').textContent = 'Abrir el libro'; requestAnimationFrame(cuadro);
// ganchos para las comprobaciones
window.libro = { E, ve, alterna, estado: () => ({ pagina, paso, pasando: !!pasando, v: pagina ? { ...E.monta(pagina - 1).v } : {}, leido, voz: voz.src, suena: !voz.paused && voz.currentTime > 0, vozError: voz.error?.code }), en: (p, v = {}) => { paso = p; pagina = Math.max(1, Math.ceil(p)); $('#portada').hidden = true; for (const i in metas) delete metas[i]; Object.assign(metas, v); const c = E.monta(pagina - 1); for (const i in c.v) { c.v[i] = v[i] ?? 0; metas[i] = v[i] ?? 0; } Object.assign(camara, abierta()); Object.assign(fin, abierta()); }, camara: fin, corta: (q) => Object.assign(camara, fin, q) && Object.assign(fin, q), enPantalla };
