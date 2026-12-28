// Teatro de sombras: el motor común. Cada historia vive en historias/ y se abre con ?h=; la única herramienta de quien mira es la luz.
import { abre } from './tela.js';
import * as son from './sonido.js';
import { LISTA, ENSAYO } from './lista.js';
import { apunta, estadoSombra } from '../lugares.js';
import { idioma, cambia } from './idioma.js';
const $ = (s) => document.querySelector(s), lienzo = $('#tela'), texto = $('#texto'), elige = $('#elige'), final = $('#final'), quieto = matchMedia('(prefers-reduced-motion: reduce)');
const mezcla = (a, b, k) => a + (b - a) * k, corta = (x) => Math.max(0, Math.min(1, x)), suave = (a, b, x) => { x = corta((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const cual = new URLSearchParams(location.search).get('h'), id = [...LISTA, ...ENSAYO].some((q) => q.id === cual) ? cual : 'sirio', ensayo = ENSAYO.some((q) => q.id === id), deVoz = id === 'sirio' ? './assets/sombras/voz/' : `./assets/sombras/voz/${id}/`;
const [modulo, { VOZ }] = await Promise.all([import(`./historias/${id}.js`), import(id === 'sirio' ? './voz.js' : `./voz/${id}.js`)]);
// en inglés cambian los rótulos y los mandos; la voz y los tiempos son los mismos
const EN = idioma() === 'en' && !ensayo ? await Promise.all([import(`./en/${id}.js`), import('./en/comun.js')]).then(([a, b]) => ({ ...a.default, ...b })) : null;
const ROTULOS = EN?.MANDOS ?? { con: 'Con sonido', sin: 'Sin sonido', enciende: 'Encender la luz', otra: 'Otra noche', copiado: 'Enlace copiado', falta: 'Te falta el otro final', vista: 'Ya vista', entera: 'Vista, con los dos finales', serie: 'teatro de sombras', aria: ['Teatro de sombras: ', ' La luz se mueve con el dedo, el ratón o las flechas.'] };
const tela = await abre(lienzo, './assets/sombras/', modulo.piezas, modulo.manos);
let ancho = 1, alto = 1, escala = 1, vertical = false, paneo = 0;
function mide() { ancho = lienzo.clientWidth; alto = lienzo.clientHeight; vertical = ancho / alto < 1.25; escala = vertical ? Math.min(alto * 0.33, ancho * 0.8) : Math.max(alto / 2, ancho / 3.56); }
new ResizeObserver(mide).observe(lienzo); mide();

const NOCHE = [0.020, 0.034, 0.056], CERRADA = 100, ABIERTA = 71;  // la mano se abre recorriendo hacia atrás el gesto de cerrarse: todos los dedos a la vez
const pieza = (tex, x, anchura, q = {}) => ({ tex, x, ancho: anchura, base: e.mar, f: 1, ang: 0, prof: 1.05, borra: 0.0022, raz: 0.5625, ...q });
const e = { corte: -9, centro: [0, 0], escala: 1, luz: [0, 0], t: 0, brillo: 0, faro: 0, foco: [-0.85, 0.22], niebla: 0.8, temblor: 0, mar: -0.42, oleaje: 0, bajo: 0, sumergida: 0, telon: 1, dia: 0, fondo: [...NOCHE], pluma: [0, 0, 0], quilla: [0, 1, 0], blanda: 0.04, blandaG: 0.05, pose: [0, -2, 0.7, 0], garra: [-2.2, 0, 1, 0], giroA: [1, 0], giroB: [1, 0], suelo: 0, llamas: [], cuadro: CERRADA, cuadroG: 0, fuente: 'mano', coro: [0.5, -1, 0.6, 0], palmeo: [0, 0, 0.05], ritmo: 34, piezas: [] };
const f = { n: -1, brillo: 0.16, manda: null, mira: null, hondura: -0.36, mueve: null, faroles: false, paso: null, sitio: 0.02, elegido: null, prisa: false }, h = { x: 0, y: -2, lado: 1, cuadro: CERRADA, ver: 0, espejo: 1, ang: 0 };
const luz = { x: -0.5, y: 0.1 }, meta = { x: -0.5, y: 0.1 }; let dedo = null, tocado = false;

// ——— reloj, tramos y voz ———
let citas = [], tramos = [], reloj = 0, decidido = null, guion = null, espera = null;
const luego = (s, fn) => citas.push({ t: reloj + s, fn });
const va = (o, k, a, s, curva = (x) => x * x * (3 - 2 * x)) => { tramos = tramos.filter((q) => q.o !== o || q.k !== k); tramos.push({ o, k, de: o[k], a, t: reloj, s, curva }); };
const vaFondo = (c, s) => c.forEach((v, i) => va(e.fondo, i, v, s));
const recta = (x) => x, cae = (x) => x * x;
const di = (s) => { texto.classList.remove('sale'); texto.textContent = EN?.di?.[s] ?? s; void texto.offsetWidth; if (s) texto.classList.add('sale'); };
const voz = new Audio(); voz.preload = 'auto'; let conSonido = true;
/** dice una frase del guion con sus rótulos y devuelve lo que dura */
function habla(n) { const v = VOZ[n]; voz.pause(); if (!ensayo) { voz.src = `${deVoz}${n}.mp3`; voz.muted = !conSonido; voz.play().catch(() => {}); } v.r.forEach(([s, es], i) => { const fr = EN?.voz[n][i] ?? es; return s ? luego(s, () => di(fr)) : di(fr); }); return v.d; }
const golpea = (ruido, fuerza) => { ruido(fuerza); if (!quieto.matches) e.temblor = 1; };
const enciende = (b = 1) => { son.fosforo(); f.brillo = b; };

// ——— ayudas para las escenas: cada `yield` espera unos segundos o a que se cumpla algo ———
function* o(cond, plazo) { const t = reloj + plazo; yield (dt) => cond(dt) || reloj > t; }
/** lleva la luz a un sitio si nadie la ha tocado todavía */
const guia = (x, y) => { if (!tocado) { meta.x = x; meta.y = y; } };
/** espera a que la luz llegue a (x, y); si tarda, va sola */
function* busca(x, y, plazo = 9, radio = 0.4, queda = 0.7) { let n = 0; const cerca = (dt) => { n += Math.hypot(luz.x - x, luz.y - y) < radio ? dt : 0; return n > queda; }; yield* o(cerca, f.prisa ? 1.6 : plazo); if (n <= queda) { f.manda = { x, y }; yield* o(cerca, 5); f.manda = null; meta.x = x; meta.y = y; } }
/** enseña los dos botones y espera; devuelve true si se elige el primero */
function* decide() { elige.hidden = false; yield () => f.elegido; elige.hidden = true; citas = []; voz.pause(); di(''); return f.elegido === 'si'; }

const M = { e, f, h, luz, meta, NOCHE, CERRADA, ABIERTA, mezcla, corta, suave, recta, cae, pieza, luego, va, vaFondo, di, habla, golpea, enciende, son, VOZ, o, busca, guia, decide, manoViva, elige, quieto, calla: () => voz.pause(), limpia: () => { citas = []; }, reloj: () => reloj, tocada: () => tocado, acaba: () => { if (!ensayo) apunta('sombras', id); if (!ensayo && decidido) apunta('finales', `${id}-${decidido}`); $('#falta').hidden = estadoSombra(id) !== 'falta'; final.hidden = false; document.body.dataset.fin = 'si'; } };
const H = modulo.default(M), ESCENAS = H.escenas, ULTIMA = ESCENAS.length - 1, DUDA = H.elige.escena;

function manoViva(dt) {
  const s = f.sitio, d = Math.hypot(luz.x - s, (luz.y - e.mar - 0.35) * 0.9), junto = suave(0.85, 0.12, d); f.cerca = mezcla(f.cerca, junto, 1 - Math.exp(-dt * 1.7)); const c = f.cerca, g = f.enorme, lado = mezcla(mezcla(0.62, 1.12, c), 2.35, g);
  h.ver = 1; h.lado = lado; h.x = s + 0.03 * g + 0.012 * Math.sin(e.t * 0.8) - (luz.x - s) * 0.1; h.y = e.mar - lado * mezcla(1.05, 0.06, f.alza) + 0.01 * Math.sin(e.t * 1.1) - g * 0.66; e.blanda = mezcla(mezcla(0.04, 0.12, c), 0.2, g);
  const nervio = Math.sin(e.t * 13) * Math.sin(e.t * 2.3) * 0.5 + Math.sin(e.t * 0.9) * 1.6; h.cuadro = mezcla(h.cuadro, mezcla(CERRADA - 3, ABIERTA, Math.max(c, g)) + nervio * (1 - g * 0.7), 1 - Math.exp(-dt * 2.4)); f.visto += c > 0.62 && f.alza > 0.8 ? dt : 0;
}
/** deja la tela en negro y monta la escena n */
function monta(n, ...a) {
  citas = []; tramos = []; voz.pause(); di(''); elige.hidden = true; final.hidden = true; delete document.body.dataset.fin; Object.assign(f, { n, brillo: 0, manda: null, mira: null, hondura: e.mar + 0.06, mueve: null, faroles: false, sitio: 0.02, elegido: null }); dedo = null; tocado = false;
  Object.assign(e, { brillo: 0, faro: 0, telon: 0, temblor: 0, sumergida: 0, bajo: 0, dia: 0, fondo: [...NOCHE], pluma: [0, 0, 0], quilla: [0, 1, 0], fuente: 'mano', mar: -0.42, foco: [-0.85, 0.22], suelo: 0, llamas: [], giroB: [1, 0] }); f.hondura = -0.36; Object.assign(h, { ver: 0, espejo: 1, ang: 0 }); e.garra[3] = 0; e.coro[3] = 0; e.corte = -9; document.body.dataset.escena = n + 1; $('#salta').hidden = n >= ULTIMA;
  guion = ESCENAS[n](...a); espera = 0; hasta = 0; avanza(0); luz.x = meta.x; luz.y = meta.y;
}
let hasta = 0;
function avanza(dt) {
  if (!guion) return; if (typeof espera === 'function' ? !espera(dt) : reloj < hasta) return; const r = guion.next();
  if (!r.done) { espera = r.value; hasta = reloj + (typeof espera === 'number' ? espera : 0); return; }
  guion = null; if (f.n + 1 < ESCENAS.length) cierra(f.n + 1);
}
function cierra(n) { guion = null; voz.pause(); di(''); elige.hidden = true; citas = []; va(e, 'telon', 0, 1.1); luego(1.3, () => monta(n)); }

const empieza = (n = 0, ...a) => { $('#portada').hidden = true; document.body.dataset.fase = 'obra'; son.enciende(); decidido = null; monta(n, ...a); lienzo.focus({ preventScroll: true }); };
$('#enciende').onclick = () => empieza(Math.max(0, Math.min(ULTIMA, (+location.hash.slice(1) || 1) - 1))); $('#otra').onclick = () => empieza(DUDA, true); $('#primera').onclick = () => empieza(0); $('#salta').onclick = () => { if (f.n >= 0 && f.n < ULTIMA) cierra(f.n + 1); lienzo.focus({ preventScroll: true }); };
$('#alumbra').onclick = () => { f.elegido = decidido = 'si'; }; $('#apaga').onclick = () => { f.elegido = decidido = 'no'; };
$('#sonido').onclick = (ev) => { conSonido = !conSonido; ev.target.setAttribute('aria-pressed', conSonido); ev.target.textContent = conSonido ? ROTULOS.con : ROTULOS.sin; voz.muted = !conSonido; son.calla(!conSonido); };
$('#real').onclick = () => { $('#ficha').showModal(); para(true); }; $('#ficha button').onclick = () => $('#ficha').close(); $('#ficha').addEventListener('close', () => para(false));

// ——— la luz ———
function puntero(ev) { const r = lienzo.getBoundingClientRect(); tocado = true; dedo = [ev.clientX - r.left, r.height - (ev.clientY - r.top)]; }
lienzo.addEventListener('pointerdown', (ev) => { try { lienzo.setPointerCapture(ev.pointerId); } catch { /* puntero ya suelto */ } puntero(ev); }); lienzo.addEventListener('pointermove', puntero);
const teclas = new Set(); addEventListener('keydown', (ev) => { if (ev.key.startsWith('Arrow') && f.n >= 0 && !$('#ficha').open) { teclas.add(ev.key); tocado = true; dedo = null; ev.preventDefault(); } }); addEventListener('keyup', (ev) => teclas.delete(ev.key)); addEventListener('blur', () => teclas.clear());

function paso(dt) {
  reloj += dt; e.t += dt; const listas = citas.filter((c) => c.t <= reloj); citas = citas.filter((c) => c.t > reloj); listas.forEach((c) => c.fn());
  const acaban = []; for (const q of tramos) { const x = corta((reloj - q.t) / q.s); q.o[q.k] = x < 1 ? mezcla(q.de, q.a, q.curva(x)) : q.a; if (x >= 1) acaban.push(q); } if (acaban.length) tramos = tramos.filter((q) => !acaban.includes(q));
  avanza(dt); f.mueve?.(dt);
  if (dedo) { meta.x = (dedo[0] - e.centro[0]) / escala; meta.y = (dedo[1] - e.centro[1]) / escala; }
  const v = 1.1 * dt; if (teclas.has('ArrowLeft')) meta.x -= v; if (teclas.has('ArrowRight')) meta.x += v; if (teclas.has('ArrowUp')) meta.y += v; if (teclas.has('ArrowDown')) meta.y -= v; meta.x = Math.max(-1.72, Math.min(1.72, meta.x)); meta.y = Math.max(f.hondura, Math.min(0.85, meta.y));
  const pasea = tocado ? 0 : 1, ir = f.manda ?? { x: meta.x + pasea * 0.16 * Math.sin(e.t * 0.31), y: meta.y + pasea * 0.05 * Math.sin(e.t * 0.43) }, k = 1 - Math.exp(-dt * (f.manda ? 1.3 : 7)); luz.x = mezcla(luz.x, ir.x, k); luz.y = mezcla(luz.y, ir.y, k);
  const pulso = 0.95 + 0.035 * Math.sin(e.t * 9.1) * Math.sin(e.t * 3.7) + 0.025 * Math.sin(e.t * 23); e.luz = [luz.x + 0.004 * Math.sin(e.t * 5), luz.y]; e.brillo = mezcla(e.brillo, f.brillo * pulso, 1 - Math.exp(-dt * (f.brillo ? 2.2 : 7)));
  e.bajo = mezcla(e.bajo, e.sumergida * suave(e.mar + 0.03, e.mar - 0.12, luz.y), 1 - Math.exp(-dt * 4)); e.temblor *= Math.exp(-dt * 7); e.pose = [h.x, h.y, h.lado, h.ver]; e.giroA = [h.espejo, h.ang]; e.cuadro = h.cuadro; e.palmeo[0] += dt * e.ritmo;
  if (f.faroles) { const q = e.t % 14; e.faro = [0, 2.4, 4.8].reduce((s, c) => s + Math.exp(-(((q - 1.2 - c) / 0.5) ** 2)), 0) * 0.8; }  // tres destellos y pausa, con subida lenta
  tela.barre(luz.x, luz.y, f.n < 0 ? 0 : dt * 2.6, dt);
  // en vertical la cámara va a donde ocurre algo o acompaña a la luz; así se ve todo el escenario
  const tope = Math.max(0, 1.72 - ancho / escala / 2), a = f.mira ?? luz.x * (tope / 1.3); paneo = mezcla(paneo, Math.max(-tope, Math.min(tope, a)), 1 - Math.exp(-dt * 1.8)); e.centro = [ancho / 2 - paneo * escala, alto * (vertical ? 0.56 : 0.52)]; e.escala = escala;
}
// calidad: si el equipo no llega, se baja la resolución antes que los cuadros
let nitidez = Math.min(devicePixelRatio || 1, 1.5), lentos = 0, antes = 0, vivo = true, manual = false; tela.calidad(nitidez);
function bucle(ms) { if (!vivo) return; const dt = Math.min(0.05, (ms - antes) / 1000 || 0.016); if (ms - antes > 24 && ms - antes < 250) lentos++; else lentos = Math.max(0, lentos - 0.5); if (lentos > 40 && nitidez > 0.55) { nitidez *= 0.8; tela.calidad(nitidez); lentos = 0; } antes = ms; paso(dt); tela.pinta(e); requestAnimationFrame(bucle); }
let sonaba = false;
/** pausa de verdad: ficha abierta o pestaña escondida */
function para(si) { if (manual || vivo === !si) return; vivo = !si; if (si) { sonaba = !voz.paused; voz.pause(); son.calla(true); } else { if (sonaba) voz.play().catch(() => {}); son.calla(!conSonido); antes = performance.now(); requestAnimationFrame(bucle); } }
document.addEventListener('visibilitychange', () => para(document.hidden || $('#ficha').open));
// la portada de cada historia y el cartel con las demás
if (EN) { document.documentElement.lang = 'en'; Object.assign(H, { titulo: EN.titulo, etiqueta: EN.etiqueta, intro: EN.intro, ficha: EN.ficha + H.ficha.slice(H.ficha.indexOf('<h3>Fuentes</h3>')).replace('Fuentes', 'Sources'), elige: { ...H.elige, botones: EN.botones, otra: EN.otra } }); for (const [q, k] of [['nav a.mando', 'menu'], ['#salta', 'salta'], ['#sonido', 'con'], ['#real', 'real'], ['#tr', 'real'], ['#primera', 'primera'], ['#comparte', 'comparte'], ['#ficha button', 'vuelve']]) $(q).textContent = ROTULOS[k]; for (const [q, k] of [['#salta', 'saltaEscena'], ['#cartel', 'cartel'], ['#elige', 'decide']]) $(q).setAttribute('aria-label', ROTULOS[k]); $('#lengua').textContent = 'Español'; $('#lengua').lang = 'es'; $('#aviso').textContent = ROTULOS.voz; $('#aviso').hidden = false; }
$('#lengua').hidden = ensayo; $('#lengua').onclick = () => cambia(EN ? 'es' : 'en');
document.title = `${H.titulo}, ${ROTULOS.serie} · Cartagena Virtual`; $('meta[name=description]').content = H.intro; lienzo.setAttribute('aria-label', ROTULOS.aria.join(H.etiqueta));
$('#portada h1').textContent = H.titulo; $('#intro').textContent = H.intro; $('#ficha div').innerHTML = H.ficha; [$('#alumbra').textContent, $('#apaga').textContent] = H.elige.botones; $('#otra').textContent = H.elige.otra ?? ROTULOS.otra; $('#falta').textContent = ROTULOS.falta;
const visto = estadoSombra(id); $('#visto').hidden = !visto; $('#visto').textContent = ROTULOS[visto] ?? '';
$('#cartel').append(...LISTA.filter((q) => q.id !== id).map((q) => { const a = document.createElement('a'), [titulo, lugar] = EN?.LISTA[q.id] ?? [q.titulo, q.lugar], como = estadoSombra(q.id); a.href = q.id === 'sirio' ? './sombras.html' : `./sombras.html?h=${q.id}`; a.innerHTML = `<b>${titulo}</b><span>${lugar}</span>${como ? `<i>${ROTULOS[como]}</i>` : ''}`; if (como) a.dataset.visto = como; return a; })); $('#cartel').hidden = false;
// se comparte la página de historias/, que lleva su propia imagen: quien la abre pasa directamente a esta
$('#comparte').onclick = async () => { const url = new URL(`./historias/${id}.html${EN ? '?l=en' : ''}`, location.href).href, b = $('#comparte'), antes = b.textContent; if (navigator.share && matchMedia('(pointer: coarse)').matches) { navigator.share({ title: H.titulo, url }).catch(() => {}); return; } try { await navigator.clipboard.writeText(url); b.textContent = ROTULOS.copiado; setTimeout(() => { b.textContent = antes; }, 2400); } catch { prompt(ROTULOS.copiado, url); } };
H.portada();
$('#enciende').disabled = false; $('#enciende').textContent = ROTULOS.enciende; requestAnimationFrame(bucle);
/** taller: lo que usa scripts/sombras/videos.py para dirigir las escenas con otro montaje */
window.sombras = { id, VOZ, e, f, h, luz, meta, monta, empieza, taller: { va, manoViva, dirige(g) { guion = g; espera = 0; hasta = 0; } }, toca(x, y) { tocado = true; dedo = null; meta.x = x; meta.y = y; }, avanza(s) { manual = true; vivo = false; for (let i = 0; i < Math.round(s * 60); i++) paso(1 / 60); tela.pinta(e); }, sigue() { manual = false; vivo = true; antes = performance.now(); requestAnimationFrame(bucle); }, get nitidez() { return nitidez; }, get reloj() { return reloj; } };
