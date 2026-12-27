// «La mano de la Hormiga»: cinco escenas de sombras con voz. La única herramienta de quien mira es la luz.
import { abre } from './tela.js';
import * as son from './sonido.js';
import { VOZ } from './voz.js';
const $ = (s) => document.querySelector(s), lienzo = $('#tela'), texto = $('#texto'), elige = $('#elige'), final = $('#final'), quieto = matchMedia('(prefers-reduced-motion: reduce)');
const mezcla = (a, b, k) => a + (b - a) * k, corta = (x) => Math.max(0, Math.min(1, x)), suave = (a, b, x) => { x = corta((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const tela = await abre(lienzo, './assets/sombras/');
let ancho = 1, alto = 1, escala = 1, vertical = false, paneo = 0;
function mide() { ancho = lienzo.clientWidth; alto = lienzo.clientHeight; vertical = ancho / alto < 1.25; escala = vertical ? Math.min(alto * 0.33, ancho * 0.8) : Math.max(alto / 2, ancho / 3.56); }
new ResizeObserver(mide).observe(lienzo); mide();

const NOCHE = [0.020, 0.034, 0.056], CERRADA = 100, ABIERTA = 71;  // la mano se abre recorriendo hacia atrás el gesto de cerrarse: todos los dedos a la vez
const pieza = (tex, x, anchura, q = {}) => ({ tex, x, ancho: anchura, base: e.mar, f: 1, ang: 0, prof: 1.05, borra: 0.0022, ...q });
const e = { centro: [0, 0], escala: 1, luz: [0, 0], t: 0, brillo: 0, faro: 0, foco: [-0.85, 0.22], niebla: 0.8, temblor: 0, mar: -0.42, oleaje: 0, bajo: 0, sumergida: 0, telon: 1, dia: 0, fondo: [...NOCHE], pluma: [0, 0, 0], quilla: [0, 1, 0], blanda: 0.04, blandaG: 0.05, pose: [0, -2, 0.7, 0], garra: [-2.2, 0, 1, 0], cuadro: CERRADA, cuadroG: 0, fuente: 'mano', piezas: [] };
const f = { n: -1, brillo: 0.16, manda: null, mira: null, hondura: -0.36, mueve: null, faroles: false, paso: null }, h = { x: 0, y: -2, lado: 1, cuadro: CERRADA, ver: 0 };
const luz = { x: -0.5, y: 0.1 }, meta = { x: -0.5, y: 0.1 }; let dedo = null, tocado = false;

// ——— reloj, tramos y voz ———
let citas = [], tramos = [], reloj = 0, guion = null, espera = null;
const luego = (s, fn) => citas.push({ t: reloj + s, fn });
const va = (o, k, a, s, curva = (x) => x * x * (3 - 2 * x)) => { tramos = tramos.filter((q) => q.o !== o || q.k !== k); tramos.push({ o, k, de: o[k], a, t: reloj, s, curva }); };
const vaFondo = (c, s) => c.forEach((v, i) => va(e.fondo, i, v, s));
const recta = (x) => x, cae = (x) => x * x;
const di = (s) => { texto.classList.remove('sale'); texto.textContent = s; void texto.offsetWidth; if (s) texto.classList.add('sale'); };
const voz = new Audio(); voz.preload = 'auto'; let conSonido = true;
/** dice una frase del guion con sus rótulos y devuelve lo que dura */
function habla(id) { const v = VOZ[id]; voz.pause(); voz.src = `./assets/sombras/voz/${id}.mp3`; voz.muted = !conSonido; voz.play().catch(() => {}); v.r.forEach(([s, fr]) => (s ? luego(s, () => di(fr)) : di(fr))); return v.d; }
const golpea = (ruido, fuerza) => { ruido(fuerza); if (!quieto.matches) e.temblor = 1; };
const enciende = (b = 1) => { son.fosforo(); f.brillo = b; };

// ——— las escenas: cada `yield` espera unos segundos o a que se cumpla algo ———
const debajo = () => { let n = 0; return (dt) => { n += e.bajo > 0.6 ? dt : 0; return n > 2.2; }; };
function* o(cond, plazo) { const t = reloj + plazo; yield (dt) => cond(dt) || reloj > t; }

function* faroViejo() {
  e.piezas = [pieza('viejo', -0.2, 1.75, { prof: 1.1 }), pieza('isla', -0.2, 1.75, { f: 0 })]; e.foco = [0, 0.41]; e.oleaje = 0.35; e.niebla = 0.55; meta.x = 0.55; meta.y = 0.2; e.faro = 0.35; f.mira = 0; son.ambiente(1.4);
  va(e, 'telon', 1, 2); enciende(); yield habla('1a') + 0.7;
  va(e, 'oleaje', 1.5, 5); son.ambiente(3.2, 2); son.crece(6, 0.2); yield (habla('1b'), 2.4);
  Object.assign(h, { x: 0.02, y: -2.1, lado: 1.75, cuadro: ABIERTA, ver: 1 }); e.blanda = 0.07; va(h, 'y', -0.68, 3.6); f.manda = { x: 0.05, y: 0.34 }; yield 4.1;
  va(h, 'cuadro', CERRADA, 1.3, cae); va(h, 'y', -0.86, 1.3, cae); va(e, 'faro', 0, 0.9); yield 1.15;
  golpea(son.ola, 1); son.cruje(2, 0.5); f.brillo = 0; di(''); va(e, 'telon', 0.12, 0.5); yield 2.6;
  h.ver = 0; f.manda = null; e.piezas[0].tex = 'ruina'; e.oleaje = 0.5; son.ambiente(1, 2); meta.x = -0.6; meta.y = 0.1; va(e, 'telon', 1, 1.5); enciende(0.8); yield 1.4;
  yield habla('1c') + 1;
  va(e, 'telon', 0, 1); yield 1.2; e.piezas[0].f = 0; e.piezas[1].f = 1; va(e, 'oleaje', 0.1, 4); f.brillo = 1; va(e, 'telon', 1, 2); yield 0.6; e.foco = [-0.02, 0.27]; va(e, 'faro', 0.5, 4); yield habla('1d') + 1.6;
}
function* cuatroDeLaTarde() {
  e.mar = -0.12; e.dia = 1; e.fondo = [0.62, 0.45, 0.24]; e.niebla = 0; e.oleaje = 0.06; e.sumergida = 1; e.foco = [-1.3, 0.2]; f.hondura = -0.72; f.brillo = e.brillo = 1; meta.x = 0.5; meta.y = 0.62; son.ambiente(0.5);
  // la isla, lejos y detrás: el casco la tapa entera al pasar y el faro no asoma por la cubierta
  const isla = pieza('isla', -1.3, 0.34, { f: 0.8 }), va1 = pieza('navega', -2.3, 1.5), roto = pieza('barco', 0.62, 1.5, { f: 0 }); e.piezas = [isla, va1, roto];
  Object.assign(h, { x: 1.08, y: -1.6, lado: 2, cuadro: 112, ver: 1 }); e.blanda = 0.035;
  f.mueve = () => { e.pluma = [va1.x - 0.02, va1.base + 0.34, va1.f * 0.95]; e.quilla = [va1.x + 0.02, 1.36, va1.f]; f.mira = f.puno ? 0.72 : Math.max(-0.9, va1.x + 0.25); }; f.puno = false;
  va(va1, 'x', -0.12, 18, (x) => 1 - (1 - x) ** 1.35); va(e, 'telon', 1, 2.5); yield 0.8; yield habla('2a') + 0.6; yield habla('2b') + 0.4;
  habla('2c'); f.puno = true; const visto = debajo(); yield* o(visto, 9); if (e.bajo < 0.6) { f.manda = { x: 0.72, y: -0.42 }; yield 3.4; }
  di(''); va(va1, 'x', 0.18, 2.4, cae); yield 2.4;
  golpea(son.casco, 1); son.cruje(4, 1); e.oleaje = 0.5; va(e, 'oleaje', 0.08, 5); va(va1, 'ang', 0.1, 1); va(va1, 'base', -0.2, 1); yield 0.35; va(e, 'telon', 0, 0.45); yield 0.55; va1.f = 0;
  f.manda = { x: 0.3, y: 0.3 }; Object.assign(roto, { base: -0.45, ang: -0.1 }); roto.f = 1; va(e, 'telon', 1, 0.9); va(roto, 'base', e.mar, 2.4); va(roto, 'ang', 0, 2.4); yield 2.2; f.manda = null; f.mueve = null; e.quilla = [0, 1, 0]; e.pluma = [0, 0, 0]; f.mira = 0.6; yield habla('2d') + 1.8;
}
function* cienEnLaRoca() {
  e.mar = -0.2; e.dia = 0.8; e.fondo = [0.52, 0.31, 0.13]; e.niebla = 0.1; e.oleaje = 0.12; e.sumergida = 1; f.hondura = -0.8; e.foco = [-3, 0]; f.brillo = e.brillo = 1; meta.x = 0.55; meta.y = 0.4; son.ambiente(0.8);
  const nadan = pieza('nada', 0.17, 0.74, { prof: 1.01 }); e.piezas = [pieza('barco', 1.2, 1.35), pieza('laud', 0.86, 0.62, { prof: 1.02 }), nadan, pieza('rescate', -1.06, 1.62, { prof: 1 })]; Object.assign(h, { x: 0.12, y: -1.62, lado: 1.15, cuadro: ABIERTA + 6, ver: 1 }); e.blanda = 0.06;
  f.mueve = () => { nadan.base = e.mar - 0.012 + 0.012 * Math.sin(e.t * 1.7) + f.alza3; nadan.ang = 0.02 * Math.sin(e.t * 1.1); h.cuadro = ABIERTA + 4 + 3 * Math.sin(e.t * 0.9); e.piezas[1].ang = 0.018 * Math.sin(e.t * 0.8); }; f.alza3 = 0;
  va(nadan, 'x', 0.1, 30, recta); va(h, 'y', -1.36, 20); va(e, 'telon', 1, 2.2); f.mira = 0.85; yield 0.8; yield habla('3a') + 0.6;
  f.mira = -0.75; if (!tocado) { meta.x = -0.5; meta.y = 0.42; } yield habla('3b') + 0.6;
  f.mira = 0.1; di('Mira debajo de los que nadan.'); const visto = debajo(); yield* o(visto, 8); if (e.bajo < 0.6) { f.manda = { x: 0.12, y: -0.52 }; yield 2.4; }
  son.crece(6, 0.1); va(h, 'y', -1.2, 5); va(f, 'alza3', 0.075, 5); yield habla('3c') + 2.6;
}
function* nueveNoches(repite) {
  const zapato = pieza('zapato', -0.395, 0.17, { f: 0, base: -0.322, prof: 1.14, borra: 0.002 });
  e.mar = -0.42; e.foco = [-0.85, 0.22]; e.piezas = [pieza('barco', 0.78, 1.95, { borra: 0.0035 }), pieza('isla', -1.02, 1.62, { prof: 1.14, borra: 0.0016 }), zapato]; e.oleaje = 0.05; e.niebla = 1; f.faroles = true; son.ambiente(1); va(e, 'telon', 1, 2.5); enciende(); meta.x = -0.6; meta.y = 0.15;
  f.elegido = null; f.cerca = 0; f.enorme = 0; f.alza = 0; f.crece = 0; f.visto = 0;
  if (!repite) { yield 0.6; yield habla('4a') + 0.6; yield habla('4b') + 0.8; }
  // los nudillos en el casco
  e.fuente = 'toca'; e.blanda = 0.045; Object.assign(h, { x: 0.13, y: -1.15, lado: 0.64, cuadro: 27, ver: 1 }); va(h, 'y', -0.5, 1.4); f.manda = { x: 0.06, y: 0.0 }; f.mira = 0.25; yield 1.1; habla('4c');
  for (const [s, q] of [[1.5, 0.75], [1.15, 0.85], [1.1, 0.9], [1.45, 1]]) { yield s - 0.2; va(h, 'cuadro', 34, 0.2, cae); yield 0.2; golpea(son.casco, q); yield 0; luego(0.12, () => va(h, 'cuadro', 28, 0.5)); }
  yield 1.8; va(h, 'y', -1.15, 1.6); yield 1.7; e.fuente = 'mano'; f.manda = null; f.mira = null; di('Busca en la niebla.');
  // la mano espera junto al barco: cuanto más cerca la luz, más grande, más borrosa y más abierta
  Object.assign(h, { cuadro: CERRADA }); f.alza = 0; f.mueve = manoViva; va(f, 'alza', 1, 2.5); f.visto = 0; yield 1.5; yield* o(() => f.visto > 1.8, 16); if (f.visto <= 1.8) { f.manda = { x: 0.02, y: 0.02 }; yield 2.5; f.manda = null; }
  luego(4.1, () => { elige.hidden = false; }); habla('4d'); yield () => f.elegido; elige.hidden = true; citas = []; voz.pause(); di('');
  if (f.elegido === 'alumbra') {
    f.manda = { x: 0.02, y: 0.02 }; va(f, 'enorme', 1, 7); va(e, 'niebla', 0.55, 5); son.crece(7); yield 7.6; yield habla('4e') + 1.2;
    va(f, 'enorme', 0, 3); va(f, 'alza', 0, 4); f.manda = { x: -0.42, y: -0.06 }; f.mira = -0.42; yield 1.4; va(zapato, 'f', 1, 2); yield 2.4; yield habla('4f') + 3.4; f.manda = null;
  } else {
    f.brillo = 0; son.ambiente(0.12, 0.3); f.faroles = false; va(e, 'faro', 0, 1); yield 0.8; va(f, 'alza', 0, 1); f.mira = -0.5; yield 1.6;
    for (const [s, q] of [[0.3, 0.7], [0.75, 0.8], [0.75, 0.9], [1.2, 1]]) { yield s; golpea(son.puerta, q); }
    f.mueve = null; h.ver = 0; yield 1.3; yield habla('4g') + 0.5; di(''); f.manda = { x: -0.25, y: 0.12 }; enciende(0.75); son.crece(6.5, 0.2); const t0 = reloj;
    f.mueve = () => { const p = reloj - t0; e.garra = [mezcla(-2.75, -1.98, suave(0, 7.5, p)), 0.1 + 0.02 * Math.sin(e.t * 0.7), mezcla(1.2, 1.5, suave(0, 8, p)), 1]; e.cuadroG = Math.min(119, p * 12.5); e.blandaG = mezcla(0.05, 0.1, suave(2, 8, p)); };
    yield 8.7; f.brillo = 0; yield 1.6; f.mueve = null; e.garra[3] = 0; yield habla('4h') + 2.2;
  }
}
function* treceDeAgosto() {
  const barco = pieza('barco', 0.78, 1.95, { borra: 0.003 }); e.mar = -0.42; e.foco = [-0.85, 0.22]; e.dia = 0.7; e.fondo = [0.30, 0.27, 0.24]; e.niebla = 0.55; e.oleaje = 0.05; e.piezas = [barco, pieza('isla', -1.02, 1.62, { prof: 1.14, borra: 0.0016 })]; f.brillo = 0.7; e.brillo = 0.5; meta.x = 0.5; meta.y = 0.25; son.ambiente(0.6); f.mira = 0.6;
  va(e, 'telon', 1, 2.5); yield 1.2; habla('5a'); yield 3; son.cruje(6, 0.9); golpea(son.casco, 0.6); e.oleaje = 0.4; va(barco, 'ang', -0.13, 8); va(barco, 'base', -1.75, 9, cae); yield 9.4; e.piezas[0].f = 0; va(e, 'oleaje', 0.04, 4);
  di(''); vaFondo(NOCHE, 5); va(e, 'dia', 0, 5); va(e, 'niebla', 0.7, 5); f.brillo = 0.3; f.mira = -0.7; yield 3.5; yield habla('5b') + 0.6; f.brillo = 0.12; di('');
  const destello = (s = 1.5, q = 1) => { va(e, 'faro', q, s * 0.45); luego(s * 0.5, () => va(e, 'faro', 0, s * 0.5)); };
  for (let i = 0; i < 3; i++) { destello(); yield 1.9; } habla('5c'); yield VOZ['5c'].d + 3; f.brillo = 0; di(''); yield 1.5;
  // el cuarto
  Object.assign(h, { x: -0.22, y: -0.5, lado: 0.42, cuadro: ABIERTA + 4, ver: 1 }); e.blanda = 0.05; f.mira = -0.5; destello(4.5, 1.3); vaFondo([0.10, 0.125, 0.13], 2); son.crece(3, 0.12); luego(2.3, () => vaFondo(NOCHE, 2)); yield 4.8; h.ver = 0; yield 1; final.hidden = false; document.body.dataset.fin = 'si';
}
const ESCENAS = [faroViejo, cuatroDeLaTarde, cienEnLaRoca, nueveNoches, treceDeAgosto];

function manoViva(dt) {
  const d = Math.hypot(luz.x - 0.02, (luz.y - e.mar - 0.35) * 0.9), junto = suave(0.85, 0.12, d); f.cerca = mezcla(f.cerca, junto, 1 - Math.exp(-dt * 1.7)); const c = f.cerca, g = f.enorme, lado = mezcla(mezcla(0.62, 1.12, c), 2.35, g);
  h.ver = 1; h.lado = lado; h.x = mezcla(0.02, 0.05, g) + 0.012 * Math.sin(e.t * 0.8) - (luz.x - 0.02) * 0.1; h.y = e.mar - lado * mezcla(1.05, 0.06, f.alza) + 0.01 * Math.sin(e.t * 1.1) - g * 0.66; e.blanda = mezcla(mezcla(0.04, 0.12, c), 0.2, g);
  const nervio = Math.sin(e.t * 13) * Math.sin(e.t * 2.3) * 0.5 + Math.sin(e.t * 0.9) * 1.6; h.cuadro = mezcla(h.cuadro, mezcla(CERRADA - 3, ABIERTA, Math.max(c, g)) + nervio * (1 - g * 0.7), 1 - Math.exp(-dt * 2.4)); f.visto += c > 0.62 && f.alza > 0.8 ? dt : 0;
}
/** deja la tela en negro y monta la escena n */
function monta(n, ...a) {
  citas = []; tramos = []; voz.pause(); di(''); elige.hidden = true; final.hidden = true; delete document.body.dataset.fin; Object.assign(f, { n, brillo: 0, manda: null, mira: null, hondura: e.mar + 0.06, mueve: null, faroles: false }); dedo = null; tocado = false;
  Object.assign(e, { brillo: 0, faro: 0, telon: 0, temblor: 0, sumergida: 0, bajo: 0, dia: 0, fondo: [...NOCHE], pluma: [0, 0, 0], quilla: [0, 1, 0], fuente: 'mano', mar: -0.42 }); f.hondura = -0.36; h.ver = 0; e.garra[3] = 0; document.body.dataset.escena = n + 1; $('#salta').hidden = n > 3;
  guion = ESCENAS[n](...a); espera = 0; hasta = 0; avanza(0); luz.x = meta.x; luz.y = meta.y;
}
let hasta = 0;
function avanza(dt) {
  if (!guion) return; if (typeof espera === 'function' ? !espera(dt) : reloj < hasta) return; const r = guion.next();
  if (!r.done) { espera = r.value; hasta = reloj + (typeof espera === 'number' ? espera : 0); return; }
  guion = null; if (f.n + 1 < ESCENAS.length) cierra(f.n + 1);
}
function cierra(n) { guion = null; voz.pause(); di(''); elige.hidden = true; citas = []; va(e, 'telon', 0, 1.1); luego(1.3, () => monta(n)); }

const empieza = (n = 0, ...a) => { $('#portada').hidden = true; document.body.dataset.fase = 'obra'; son.enciende(); monta(n, ...a); lienzo.focus({ preventScroll: true }); };
$('#enciende').onclick = () => empieza(Math.max(0, Math.min(4, (+location.hash.slice(1) || 1) - 1))); $('#otra').onclick = () => empieza(3, true); $('#primera').onclick = () => empieza(0); $('#salta').onclick = () => { if (f.n >= 0 && f.n < 4) cierra(f.n + 1); lienzo.focus({ preventScroll: true }); };
$('#alumbra').onclick = () => { f.elegido = 'alumbra'; }; $('#apaga').onclick = () => { f.elegido = 'apaga'; };
$('#sonido').onclick = (ev) => { conSonido = !conSonido; ev.target.setAttribute('aria-pressed', conSonido); ev.target.textContent = conSonido ? 'Con sonido' : 'Sin sonido'; voz.muted = !conSonido; son.calla(!conSonido); };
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
  e.bajo = mezcla(e.bajo, e.sumergida * suave(e.mar + 0.03, e.mar - 0.12, luz.y), 1 - Math.exp(-dt * 4)); e.temblor *= Math.exp(-dt * 7); e.pose = [h.x, h.y, h.lado, h.ver]; e.cuadro = h.cuadro;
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
e.piezas = [pieza('barco', 0.78, 1.95), pieza('isla', -1.02, 1.62, { prof: 1.14 })]; f.faroles = true;
$('#enciende').disabled = false; $('#enciende').textContent = 'Encender la luz'; requestAnimationFrame(bucle);
/** taller: lo que usa scripts/sombras/videos.py para dirigir las escenas con otro montaje */
window.sombras = { e, f, h, luz, meta, monta, empieza, taller: { va, manoViva, dirige(g) { guion = g; espera = 0; hasta = 0; } }, toca(x, y) { tocado = true; dedo = null; meta.x = x; meta.y = y; }, avanza(s) { manual = true; vivo = false; for (let i = 0; i < Math.round(s * 60); i++) paso(1 / 60); tela.pinta(e); }, sigue() { manual = false; vivo = true; antes = performance.now(); requestAnimationFrame(bucle); }, get nitidez() { return nitidez; }, get reloj() { return reloj; } };
