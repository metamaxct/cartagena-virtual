// Visor de dioramas: cámara de coleccionista, calidad y bucle propio.
import {preparePieces} from './piezas.js';
import * as T from '../../vendor/three.module.js';
import { dropBrush } from './pintura.js';
import { cae, dePie, destapadas } from './recorrido.js';
import { cielo, Acabado } from './taller-luz.js';
import { Sonido } from './sonido.js';
import { catalogo } from './catalogo.js';

const cargar = {
  muralla: () => import('./muralla.js'),
  puerto: () => import('./puerto.js'),
  teatro: () => import('./teatro.js'),
  foro: () => import('./foro.js'),
  termas: () => import('./termas.js'),
  alcazaba: () => import('./alcazaba.js'),
  casas: () => import('./casas.js'),
  puertas: () => import('./puertas.js'),
  palacio: () => import('./palacio.js'),
  mayor: () => import('./mayor.js'),
  hotel: () => import('./hotel.js'),
  encuentro: () => import('./encuentro.js'),
  bombardeo: () => import('./bombardeo.js'),
  olite: () => import('./olite.js'),
  arsenal: () => import('./arsenal.js'),
  escipion: () => import('./escipion.js'),
  castillitos: () => import('./castillitos.js'),
  anfiteatro: () => import('./anfiteatro.js'),
  fortuna: () => import('./fortuna.js'),
  minas: () => import('./minas.js'),
  canton: () => import('./canton.js'),
  peral: () => import('./peral.js'),
  molinete: () => import('./molinete.js'),
  refugio: () => import('./refugio.js'),
  estacion: () => import('./estacion.js'),
  cabo: () => import('./cabo.js'),
  ciega: () => import('./ciega.js'),
  bizantina: () => import('./bizantina.js'),
  catedral: () => import('./catedral.js'),
  galeras: () => import('./galeras.js'),
  alfonsi: () => import('./alfonsi.js'),
  peste: () => import('./peste.js'),
  excavacion: () => import('./excavacion.js'),
  salazones: () => import('./salazones.js'),
  s80: () => import('./s80.js'),
  cavite: () => import('./cavite.js'),
  velada: () => import('./velada.js'),
  espias: () => import('./espias.js'),
  atalaya: () => import('./atalaya.js'),
  almarjal: () => import('./almarjal.js'),
  victoria: () => import('./victoria.js'),
  bahia: () => import('./bahia.js'),
  riada: () => import('./riada.js'),
  sangines: () => import('./sangines.js'),
  darsena: () => import('./darsena.js'),
  baluarte: () => import('./baluarte.js'),
  felipe: () => import('./felipe.js'),
  sierra: () => import('./sierra.js'),
  asamblea: () => import('./asamblea.js'),
  aviones: () => import('./aviones.js'),
  refineria: () => import('./refineria.js'),
  marina: () => import('./marina.js'),
  pecio: () => import('./pecio.js'),
  sanfrancisco: () => import('./sanfrancisco.js'),
  icue: () => import('./icue.js'),
  campo: () => import('./campo.js'),
  lucia: () => import('./lucia.js'),
  marmenor: () => import('./marmenor.js'),
  ramos: () => import('./ramos.js'), piedad: () => import('./piedad.js'), socorro: () => import('./socorro.js'),
  sanpedro: () => import('./sanpedro.js'),
  resucitado: () => import('./resucitado.js'),
  campamento: () => import('./campamento.js'),
  batel: () => import('./batel.js'),
  museo: () => import('./museo.js'),
};
export const dioramas = Object.fromEntries(catalogo.map((d) => [d.id, { ...d, cargar: cargar[d.id] }]));
// Hasta dónde llega la maqueta: por dónde se mueve el punto de mira y dónde hay suelo bajo la cámara.
// Distancia a la que cabe entera una silueta (puntos x, y, z) vista hacia t con giro a e inclinación b
export function cabe(puntos, t, a, b, fov, aspecto, aire = 0.94) {
  const v = Math.tan((fov * Math.PI) / 360) * aire, h = v * aspecto, s = Math.sin(a), c = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b); let d = 0;
  for (const p of puntos) { const x = p[0] - t[0], y = p[1] - t[1], z = p[2] - t[2], f = s * x + c * z; d = Math.max(d, f * cb + y * sb + Math.max(Math.abs(c * x - s * z) / h, Math.abs(y * cb - f * sb) / v)); }
  return d;
}
const LIMITES = { x: [-50, 50], y: [0.3, 19], z: [-40, 52], borde: [-52, 52, -42, 53], lejos: 175 };
export async function leerPieza(url) {
  const r = await fetch(url); if (!r.ok) throw Error('No se encontró ' + url);
  const b = await r.arrayBuffer(), h = new Uint8Array(b, 0, 2);
  // Algunos servidores ya entregan el paquete descomprimido.
  return h[0] === 0x1f && h[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b;
}
export function calidadPropia() {
  const movil = matchMedia('(pointer: coarse)').matches || innerWidth < 760, mem = navigator.deviceMemory || 8;
  return movil ? (mem >= 8 && innerWidth >= 760 ? 'media' : 'ligera') : mem < 8 || (navigator.hardwareConcurrency || 8) < 6 ? 'media' : 'alta';
}
const limita = T.MathUtils.clamp;

export async function abrir(canvas, id, { nivel = calidadPropia(), avisar = () => {}, alCambiar = () => {}, alTocar = () => {}, quieto = matchMedia('(prefers-reduced-motion: reduce)').matches } = {}) {
  const r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  r.setPixelRatio(1); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.NoToneMapping; r.info.autoReset = true;
  // Cada maqueta puede traer su hora del día (cielo, sol, luz de relleno); sin ella, la tarde romana de siempre.
  let modulo; try { modulo = await dioramas[id].cargar(); } catch (e) { r.dispose(); throw e; }
  const luz = { sol: [0xffd9a6, 3.95], cielo: undefined, relleno: [0xc3cde0, 0xc98f5c, 0.58], rebote: [0xffd2a0, 0.85], entorno: 0.5, acabado: {}, ...modulo.luz };
  const escena = new T.Scene(), camara = new T.PerspectiveCamera(36, 1, 0.1, 900), foto = luz.foto, haz = foto ? foto.cielo : () => cielo(luz.cielo), fondo = haz(); escena.add(fondo);
  const sol = new T.DirectionalLight(...luz.sol); sol.castShadow = !foto || !!foto.sombra; const tam = { alta: 4096, media: 2048, ligera: 1024 }[nivel]; sol.shadow.mapSize.set(tam, tam); sol.shadow.bias = -0.0004; sol.shadow.radius = nivel === 'ligera' ? 1.5 : 2.2;
  escena.add(sol, sol.target, new T.HemisphereLight(...luz.relleno));
  const rebote = new T.DirectionalLight(...luz.rebote); rebote.position.set(14, 22, -60); escena.add(rebote); // la escena devuelve luz al público
  const pm = new T.PMREMGenerator(r), ce = new T.Scene(), f2 = haz(); ce.add(f2); let ent = pm.fromScene(ce, 0, 1, 900); escena.environment = ent.texture; escena.environmentIntensity = luz.entorno; if (!foto) pm.dispose(); f2.geometry.dispose(); f2.material.dispose();
  const acabado = new (foto?.acabado || Acabado)(r, { nivel, ...luz.acabado });
  let obra;
  try { obra = await modulo.crear({ nivel, leer: preparePieces, avisar }); }
  catch (e) { acabado.dispose(); ent.dispose(); dropBrush(); r.dispose(); throw e; }
  escena.add(obra.escena);
  // En modo fotográfico los metales y los ojos reflejan la propia plaza, vista desde media altura
  if (foto) { avisar('Revelando la escena…'); r.setRenderTarget(acabado.rt); const listo = r.compileAsync(escena, camara); r.setRenderTarget(null); await listo; obra.antesDeReflejar?.(true); obra.actualiza(0, camara); const [x, y, z] = foto.reflejo; escena.position.set(-x, -y, -z); fondo.position.set(x, y, z); escena.updateMatrixWorld(true); const e2 = pm.fromScene(escena, 0, 0.3, 900); escena.position.set(0, 0, 0); escena.updateMatrixWorld(true); ent.dispose(); ent = e2; escena.environment = ent.texture; escena.environmentIntensity = foto.entorno ?? 1; pm.dispose(); obra.antesDeReflejar?.(false); }
  const lim = { ...LIMITES, ...obra.limites }, bd = lim.borde, solar = (x, z) => x > bd[0] && x < bd[1] && z > bd[2] && z < bd[3], lejania = Math.max(1, obra.radio / 62), salas = Object.entries(obra.salas || {});
  const son = obra.sonidos && Sonido.disponible() ? new Sonido(obra.sonidos) : null;

  // Estado de cámara: objetivo, giro, inclinación y distancia, con inercia.
  const v0 = obra.vistas.conjunto, ver = { t: new T.Vector3(...v0.t), a: v0.a, b: v0.b, d: v0.d }, meta = { t: ver.t.clone(), a: ver.a, b: ver.b, d: ver.d }, dir = new T.Vector3(), aux = new T.Vector3();
  let giro = !quieto, marcha = !quieto, viva = true, raf = 0, antes = 0, vista = 'conjunto', ojo = 0, tocado = 0, tejados = true, autoabierto = false, dentro = null, cuela = 0, ancla = null, atado = null, guiado = null, mira = null, llega = 1, salida = null; // ancla: lo que se mira avanza y la cámara va con ello
  const haciaSol = new T.Vector3(...(foto?.haciaSol || [-58, 74, 52])).normalize(), ejeX = new T.Vector3(0, 1, 0).cross(haciaSol).normalize(), ejeY = haciaSol.clone().cross(ejeX); let ancho = 0;
  const abre = (v) => { if (v ? tejados : autoabierto) { tejados = !v; autoabierto = !!v; obra.ponTecho?.(tejados); return true; } return false; }; // hay vistas que piden la maqueta abierta
  const encaja = (d) => d * Math.max(1, Math.min(1.6 / camara.aspect, 2.9));
  function ir(k, ya) { const erguida = camara.aspect < 1 && obra.vistas[k].vertical, v = { ...obra.vistas[k], ...erguida }; // en un móvil de pie, otro encuadre
     abre(v.abre); if (v.momento) { const [m, ciclo, dura] = v.momento, van = (((obra.tiempo - m) % ciclo) + ciclo) % ciclo; if (van > dura) obra.actualiza(ciclo - van, camara); } // vistas de un momento concreto del ciclo
     vista = k; meta.t.set(...v.t); ancla = v.ancla && obra.ancla ? v.ancla : null; if (ancla) { atado = obra.ancla(ancla); meta.t.x += atado[0]; meta.t.y += atado[2] || 0; meta.t.z += atado[1]; } const n = Math.round((ver.a - v.a) / (2 * Math.PI)); meta.a = v.a + n * 2 * Math.PI; meta.b = v.b; meta.d = Math.min(erguida ? v.d : v.d > 20 ? encaja(v.d) : v.d * Math.min(v.ancho || 1.45, Math.max(1, 1 / camara.aspect)), v.max || 1e3); // en vertical, sin salirse del graderío
    giro = k === 'conjunto' && !quieto; if (ya) { ver.t.copy(meta.t); ver.a = meta.a; ver.b = meta.b; ver.d = meta.d; ojo = 0; } alCambiar({ vista, giro, marcha, techo: tejados }); }
  const tocar = () => { if (guiado) alTocar(); giro = false; tocado = 1; vista = ''; alCambiar({ vista, giro, marcha }); };
  function rota(dx, dy) { tocar(); meta.a -= dx * 0.0055; meta.b = limita(meta.b + dy * 0.0045, -0.25, 1.5); }
  function acerca(k) { tocar(); meta.d = limita(meta.d * k, 1.1, encaja(lim.lejos)); }
  function mueve(dx, dy) {
    tocar(); const k = (2 * Math.tan((camara.fov * Math.PI) / 360) * meta.d) / canvas.clientHeight, s = Math.sin(meta.a), c = Math.cos(meta.a), sb = Math.sin(Math.max(meta.b, 0)), cb = Math.cos(meta.b);
    meta.t.x += (-dx * c - dy * s * sb) * k; meta.t.z += (dx * s - dy * c * sb) * k; meta.t.y += dy * cb * k; for (const e of ['x', 'y', 'z']) meta.t[e] = limita(meta.t[e], ...lim[e]);
  }
  // Recorrido guiado: el encuadre llega hecho en cada cuadro. Al empezar, seguir o saltar, la cámara viaja desde donde estaba.
  function sigueGuia(dt) {
    let p = guiado(dt); if (!p) return; mira = p.mira; if (camara.aspect < 1) p = dePie(p); const o = [0, 0, 0]; for (const [n, w] of p.anclas) if (n) { const e = obra.ancla(n); o[0] += e[0] * w; o[1] += e[1] * w; o[2] += (e[2] || 0) * w; } const q = { t: new T.Vector3(p.t[0] + o[0], p.t[1] + o[2], p.t[2] + o[1]), a: p.a, b: p.b, d: p.d * Math.max(1, Math.min(1.6 / camara.aspect, p.tope)) };
    if (llega < 1) { llega = quieto ? 1 : Math.min(1, llega + dt / 2.4); const k = T.MathUtils.smootherstep(llega, 0, 1), da = q.a - salida.a; q.t.lerpVectors(salida.t, q.t, k); q.a = salida.a + (da - 2 * Math.PI * Math.round(da / (2 * Math.PI))) * k; q.b = salida.b + (q.b - salida.b) * k; q.d = salida.d * (q.d / salida.d) ** k; }
    for (const e of [ver, meta]) { e.t.copy(q.t); e.a = q.a; e.b = q.b; e.d = q.d; }
  }
  function camaraEn(dt) {
    mira = null; if (guiado) sigueGuia(dt);
    if (ancla) { const o = obra.ancla(ancla), x = o[0] - atado[0], z = o[1] - atado[1], y = (o[2] || 0) - (atado[2] || 0); atado = o; meta.t.y += y; ver.t.y += y; meta.t.x += x; ver.t.x += x; meta.t.z += z; ver.t.z += z; }
    if (giro && marcha) { meta.a += dt * 0.045; if (obra.silueta) { const v = obra.vistas[vista]; meta.d = Math.max(camara.aspect < 1 ? 0 : v.d, cabe(obra.silueta, meta.t.toArray(), meta.a, meta.b, camara.fov, camara.aspect)); } }
    const k = dt ? 1 - Math.exp(-dt * 5.5) : 1; ver.t.lerp(meta.t, k); ver.a += (meta.a - ver.a) * k; ver.b += (meta.b - ver.b) * k; ver.d *= (meta.d / ver.d) ** k;
    dir.set(Math.sin(ver.a) * Math.cos(ver.b), Math.sin(ver.b), Math.cos(ver.a) * Math.cos(ver.b)); camara.position.copy(ver.t).addScaledVector(dir, ver.d);
    // Nunca dentro de la piedra: la cámara sube con suavidad por encima de lo construido.
    // En una sala cubierta, de cerca, la cámara respeta sus paredes; de lejos se levanta el tejado.
    const p = camara.position, blanco = ver.t.toArray(), sala = salas.find(([, s]) => cae(s, blanco)), guiadas = mira && destapadas(mira, salas, camara.aspect); dentro = sala && (ver.d < sala[1].d || (mira?.length === 1 && !guiadas.has(sala[0]))) ? sala[0] : null;
    for (const [n, s] of salas) s.abierta = !tejados || (guiadas ? guiadas.has(n) : sala?.[0] === n && !dentro); obra.cubre?.();
    cuela = dentro ? (dt ? Math.min(1, cuela + dt * 1.6) : 1) : 0;
    if (dentro) { const s = sala[1]; aux.set(...s.min).max(p); aux.set(Math.min(aux.x, s.max[0]), Math.min(aux.y, s.max[1]), Math.min(aux.z, s.max[2])); p.lerp(aux, cuela); }
    const suelo = !dentro && solar(p.x, p.z) ? obra.macizo(p.x, p.z) + Math.min(0.55, 0.12 * ver.d) : lim.suelo ?? -4.5, falta = Math.max(0, suelo - p.y);
    ojo = falta > ojo ? falta : dentro ? ojo * (1 - cuela) : ojo + (falta - ojo) * k; p.y += ojo; camara.lookAt(ver.t);
    camara.near = limita(ver.d * 0.05, 0.05, 3); camara.updateProjectionMatrix(); camara.updateMatrixWorld();
    // La sombra se ciñe a lo que se mira.
    // Tamaño a saltos y centro encajado en la rejilla vista desde el sol: así el borde de la sombra no tiembla al mover la cámara.
    const pide = limita(ver.d * 0.85, 7, obra.radio), s = sol.shadow.camera; if (pide > ancho || pide < ancho / 1.45) ancho = Math.min(obra.radio, pide * 1.12);
    const R = ancho, c = aux.copy(ver.t).lerp(obra.centro, T.MathUtils.smoothstep(pide, 30, obra.radio)), paso = (2 * R) / tam, u = c.dot(ejeX), v = c.dot(ejeY); c.addScaledVector(ejeX, Math.round(u / paso) * paso - u).addScaledVector(ejeY, Math.round(v / paso) * paso - v);
    sol.target.position.copy(c); sol.position.copy(c).addScaledVector(haciaSol, 107.5 * lejania); sol.target.updateMatrixWorld();
    if (s.right !== R) { Object.assign(s, { left: -R, right: R, top: R, bottom: -R, near: 5, far: 220 * lejania }); s.updateProjectionMatrix(); sol.shadow.normalBias = limita(paso * 1.6, 0.006, 0.05); }
    acabado.mMix.uniforms.uBruma.value = 0.00035 * Math.min(1, 90 / ver.d); acabado.mAo.uniforms.uRadio.value = limita(ver.d * 0.055, 0.12, 2.2); acabado.mFin.uniforms.uFoco.value = camara.position.distanceTo(ver.t); acabado.mFin.uniforms.uDesen.value = nivel === 'ligera' ? 0 : foto ? 1 : 1 - T.MathUtils.smoothstep(ver.d, 6, 16);
  }
  let W = 0, H = 0; const escala = { alta: 1.75, media: 1.25, ligera: 1.6 }[nivel]; let ritmo = 1, lentos = 0;
  function ajusta() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; const p = Math.min(devicePixelRatio || 1, escala) * ritmo; W = Math.round(w * p); H = Math.round(h * p); r.setSize(W, H, false); acabado.tam(W, H); camara.aspect = w / h; camara.fov = w < h ? 46 : 36; }
  function cuadro(dt) { camaraEn(dt); fondo.position.copy(camara.position); fondo.material.uniforms.uT.value += dt; obra.actualiza(marcha ? dt : 0, camara); son?.actualiza(camara, obra.tiempo); acabado.render(escena, camara); }
  function bucle(t) {
    raf = 0; if (!viva) return; const dt = Math.min(0.06, antes ? (t - antes) / 1000 : 0.016), real = antes ? t - antes : 16; antes = t;
    // Si el equipo no llega, baja la resolución antes que los personajes.
    lentos = real > 42 && real < 400 ? lentos + 1 : Math.max(0, lentos - 0.5); if (lentos > 40 && ritmo > 0.6) { ritmo *= 0.84; lentos = 0; ajusta(); }
    cuadro(dt); raf = requestAnimationFrame(bucle);
  }
  const seguir = () => { if (viva && !raf && !document.hidden) { antes = 0; raf = requestAnimationFrame(bucle); } };
  const dedos = new Map(), oye = new AbortController(), on = (o, e, f, op = {}) => o.addEventListener(e, f, { signal: oye.signal, ...op });
  on(canvas, 'pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); dedos.set(e.pointerId, e); }); for (const e of ['pointerup', 'pointercancel', 'lostpointercapture']) on(canvas, e, (x) => dedos.delete(x.pointerId));
  on(canvas, 'pointermove', (e) => {
    const o = dedos.get(e.pointerId); if (!o) return; dedos.set(e.pointerId, e); const dx = e.clientX - o.clientX, dy = e.clientY - o.clientY;
    if (dedos.size > 1) { const q = [...dedos.values()].find((p) => p.pointerId !== e.pointerId), l = (p) => Math.max(8, Math.hypot(p.clientX - q.clientX, p.clientY - q.clientY)); acerca(l(o) / l(e)); mueve(dx / 2, dy / 2); } else if (e.buttons === 2 || e.shiftKey) mueve(dx, dy); else rota(dx, dy);
  });
  on(canvas, 'wheel', (e) => { e.preventDefault(); acerca(Math.exp(limita(e.deltaY, -240, 240) * 0.0011)); }, { passive: false }); on(canvas, 'contextmenu', (e) => e.preventDefault());
  // Doble toque: acercarse a ese punto.
  on(canvas, 'dblclick', (e) => { const b = canvas.getBoundingClientRect(), q = new T.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), ray = new T.Raycaster(); ray.setFromCamera(q, camara); const p = camara.position.clone(), d = ray.ray.direction; for (let s = 0.5; s < 260 * lejania; s += Math.max(0.12, s * 0.012)) { p.copy(camara.position).addScaledVector(d, s); if (solar(p.x, p.z) && p.y < obra.macizo(p.x, p.z) + 0.7) { tocar(); meta.t.copy(p); meta.d = Math.max(3, meta.d * 0.42); return; } } });
  on(canvas, 'keydown', (e) => { const k = { ArrowLeft: () => rota(26, 0), ArrowRight: () => rota(-26, 0), ArrowUp: () => rota(0, 22), ArrowDown: () => rota(0, -22), '+': () => acerca(0.85), '=': () => acerca(0.85), '-': () => acerca(1.18), ' ': () => api.pausa() }[e.key]; if (k) { e.preventDefault(); k(); } });
  on(document, 'visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; son?.detener(true); } else { son?.detener(!marcha); seguir(); } });
  const ob = new ResizeObserver(ajusta); ob.observe(canvas); ajusta();
  const api = {
    obra, ir, acerca, nivel, guiar(f, ya) { guiado = f; if (f) { giro = false; ancla = null; vista = ''; llega = ya ? 1 : 0; salida = { t: ver.t.clone(), a: ver.a, b: ver.b, d: ver.d }; alCambiar({ vista, giro, marcha }); } }, abre(v) { if (abre(v)) alCambiar({ vista, giro, marcha, techo: tejados }); }, camara, acabado, renderer: r, ver, meta,
    giro(v = !giro) { giro = v; alCambiar({ vista, giro, marcha }); }, pausa(v = !marcha) { marcha = v; son?.detener(!v); alCambiar({ vista, giro, marcha }); },
    // Lleva la escena a un momento de su ciclo, para que lo que se cuenta coincida con lo que pasa. Sin ciclo, al instante exacto.
    hora(h, ciclo) { const falta = h - obra.tiempo, v = ciclo ? ((falta % ciclo) + ciclo) % ciclo : falta; if (Math.min(Math.abs(v), ciclo ? ciclo - v : Infinity) > 0.6) obra.actualiza(v, camara); },
    son, sonido: (v) => son?.activar(v, obra.tiempo),
    pincel(v) { acabado.mFin.uniforms.uPincel.value = v ? 1 : 0; }, get techado() { return obra.boton.quita ? tejados : !!obra.techo?.visible; }, techo(v) { tejados = v; autoabierto = false; obra.ponTecho?.(v); alCambiar({ vista, giro, marcha, techo: v }); }, aplaudir: () => obra.aplaudir(),
    // Para revisar: dibuja un instante concreto sin esperar al bucle.
    foto(k, { t = 0, w, h } = {}) { cancelAnimationFrame(raf); raf = 0; viva = false; if (w) { r.setSize(w, h, false); acabado.tam(w, h); camara.aspect = w / h; camara.fov = w < h ? 46 : 36; } if (typeof k === 'string') ir(k, true); else { meta.t.set(...k.t); Object.assign(meta, { a: k.a, b: k.b, d: k.d }); ver.t.copy(meta.t); Object.assign(ver, { a: k.a, b: k.b, d: k.d }); ojo = 0; } giro = false; camaraEn(0); fondo.position.copy(camara.position); obra.actualiza(t, camara); acabado.render(escena, camara); return acabado.stat; },
    cerrar() { viva = false; son?.cerrar(); cancelAnimationFrame(raf); oye.abort(); ob.disconnect(); escena.remove(obra.escena); obra.dispose(); fondo.geometry.dispose(); fondo.material.dispose(); sol.shadow.map?.dispose(); sol.dispose(); ent.dispose(); acabado.dispose(); dropBrush(); const m = { ...r.info.memory }; r.dispose(); return m; },
  };
  ir('conjunto', true); seguir();
  return api;
}
