// Escena de prueba del teatro de sombras: la octava noche junto al Sirio. La única herramienta es la luz.
import { abre } from './tela.js';
import * as son from './sonido.js';
const $ = (s) => document.querySelector(s), lienzo = $('#tela'), texto = $('#texto'), elige = $('#elige'), quieto = matchMedia('(prefers-reduced-motion: reduce)');
const mezcla = (a, b, k) => a + (b - a) * k, corta = (x) => Math.max(0, Math.min(1, x)), suave = (a, b, x) => { x = corta((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const MANO = { x: 0.02, y: -0.42 }, CERRADA = 100, ABIERTA = 71;  // la mano se abre recorriendo hacia atrás el gesto de cerrarse: todos los dedos a la vez
const tela = await abre(lienzo, './assets/sombras/');
let ancho = 1, alto = 1, escala = 1, vertical = false, paneo = 0;
function mide() { ancho = lienzo.clientWidth; alto = lienzo.clientHeight; vertical = ancho / alto < 1.25; escala = vertical ? Math.min(alto * 0.33, ancho * 0.8) : Math.max(alto / 2, ancho / 3.56); }
new ResizeObserver(mide).observe(lienzo); mide();
const luz = { x: -0.5, y: 0.1, vx: 0, vy: 0 }, meta = { x: -0.5, y: 0.1 };
const e = { centro: [0, 0], escala: 1, luz: [0, 0], t: 0, brillo: 0, faro: 0, niebla: 1, temblor: 0, zapato: 0, blanda: 0.03, blandaG: 0.05, pose: [MANO.x, -1, 0.7, 0], garra: [-2.2, 0, 1, 0], cuadro: CERRADA, cuadroG: 0 };
const f = { fase: 'portada', desde: 0, brillo: 0.16, cerca: 0, sube: 0, crece: 0, visto: 0, manda: null, tocado: false, garra: 0 }; let citas = [], reloj = 0;
const luego = (s, fn) => citas.push({ t: reloj + s, fn });
const di = (s) => { texto.classList.remove('sale'); texto.textContent = s; void texto.offsetWidth; texto.classList.add('sale'); };
const fase = (n) => { f.fase = n; f.desde = reloj; document.body.dataset.fase = n; };
function puntero(ev) { const r = lienzo.getBoundingClientRect(); f.tocado = true; meta.x = (ev.clientX - r.left - e.centro[0]) / escala; meta.y = (r.height - (ev.clientY - r.top) - e.centro[1]) / escala; limita(); }
function limita() { meta.x = Math.max(-1.72, Math.min(1.72, meta.x)); meta.y = Math.max(-0.36, Math.min(0.85, meta.y)); }
lienzo.addEventListener('pointerdown', (ev) => { try { lienzo.setPointerCapture(ev.pointerId); } catch { /* puntero ya suelto */ } puntero(ev); }); lienzo.addEventListener('pointermove', puntero);
const teclas = new Set(); addEventListener('keydown', (ev) => { if (ev.key.startsWith('Arrow') && f.fase !== 'portada') { teclas.add(ev.key); f.tocado = true; ev.preventDefault(); } }); addEventListener('keyup', (ev) => teclas.delete(ev.key)); addEventListener('blur', () => teclas.clear());
const golpea = (ruido, fuerza) => { ruido(fuerza); if (!quieto.matches) e.temblor = 1; };

function empieza() {
  citas = []; Object.assign(f, { brillo: 1, cerca: 0, sube: 0, crece: 0, visto: 0, manda: null, tocado: false, garra: 0 }); Object.assign(e, { zapato: 0, cuadro: CERRADA, cuadroG: 0 }); e.garra[3] = 0; e.pose[3] = 0;
  $('#portada').hidden = true; elige.hidden = true; $('#otra').hidden = true; son.enciende(); son.fosforo(); son.ambiente(1); fase('busca'); lienzo.focus({ preventScroll: true });
  di('El Sirio no se hundió aquel día. Lleva ocho noches ahí, con la proa fuera.'); luego(5.5, () => di('Esta noche guardas tú la luz. Muévela.')); luego(9, () => { f.sube = 1; }); luego(11, () => { if (f.fase === 'busca') di('Hay algo en la niebla, junto al barco.'); }); luego(24, golpes);
}
function golpes() {
  if (f.fase !== 'busca') return; fase('golpes'); f.sube = 1; di('');
  [0.4, 1.7, 3.0, 4.7].forEach((s, i) => luego(s, () => golpea(son.casco, 0.7 + i * 0.12))); luego(1.2, () => di('Un golpe en el casco. Otro. Otro.')); luego(5.1, () => di('Cuatro. Una mujer y tres niños.'));
  luego(8.2, () => { di('¿Sigues alumbrando?'); elige.hidden = false; fase('decide'); });
}
function alumbra() {
  if (f.fase !== 'decide') return; elige.hidden = true; fase('alumbra'); di(''); f.manda = { x: 0.02, y: 0.02 }; f.crece = 1; son.crece(7);
  luego(8.4, () => di('No venía a llevarse a nadie.')); luego(11, () => { f.crece = 0; f.sube = 0; f.manda = { x: -0.42, y: -0.06 }; }); luego(12, () => { f.zapato = 1; }); luego(14.5, () => di('Llevaba treinta y siete años devolviendo gente a la roca.')); luego(20, fin);
}
function apaga() {
  if (f.fase !== 'decide') return; elige.hidden = true; fase('apaga'); di(''); f.brillo = 0; son.ambiente(0.12, 0.3); luego(0.8, () => { f.sube = 0; });
  [2.8, 3.5, 4.2, 5.4].forEach((s, i) => luego(s, () => golpea(son.puerta, 0.7 + i * 0.1))); luego(6.6, () => di('Ahora llaman a la puerta del faro.'));
  luego(9.6, () => { son.fosforo(); f.manda = { x: -0.25, y: 0.12 }; f.brillo = 0.75; f.garra = 1; di(''); son.crece(6.5, 0.2); }); luego(18.4, () => { f.brillo = 0; }); luego(20, () => { f.garra = 0; di('No vuelves a encender para ver quién era.'); }); luego(25, fin);
}
function fin() { fase('fin'); $('#otra').hidden = false; }
$('#enciende').onclick = empieza; $('#otra').onclick = empieza; $('#alumbra').onclick = alumbra; $('#apaga').onclick = apaga;
const voz = $('#sonido'); voz.onclick = () => { const si = voz.getAttribute('aria-pressed') !== 'true'; voz.setAttribute('aria-pressed', si); voz.textContent = si ? 'Con sonido' : 'Sin sonido'; son.calla(!si); };
$('#real').onclick = () => $('#ficha').showModal(); $('#ficha button').onclick = () => $('#ficha').close();

function paso(dt) {
  reloj += dt; e.t += dt; const listas = citas.filter((c) => c.t <= reloj); citas = citas.filter((c) => c.t > reloj); listas.forEach((c) => c.fn());
  const v = 1.1 * dt; if (teclas.has('ArrowLeft')) meta.x -= v; if (teclas.has('ArrowRight')) meta.x += v; if (teclas.has('ArrowUp')) meta.y += v; if (teclas.has('ArrowDown')) meta.y -= v; limita();
  if (!f.tocado && f.fase !== 'alumbra' && f.fase !== 'apaga') { meta.x = -0.35 + 0.75 * Math.sin(e.t * 0.23); meta.y = 0.12 + 0.14 * Math.sin(e.t * 0.37); }  // sin nadie al mando, la luz pasea sola
  if (f.manda) { meta.x = f.manda.x; meta.y = f.manda.y; }
  const k = 1 - Math.exp(-dt * (f.manda ? 1.3 : 7)); luz.x = mezcla(luz.x, meta.x, k); luz.y = mezcla(luz.y, meta.y, k);
  const pulso = 0.95 + 0.035 * Math.sin(e.t * 9.1) * Math.sin(e.t * 3.7) + 0.025 * Math.sin(e.t * 23); e.luz = [luz.x + 0.004 * Math.sin(e.t * 5), luz.y]; e.brillo = mezcla(e.brillo, f.brillo * pulso, 1 - Math.exp(-dt * (f.brillo ? 2.2 : 7)));
  e.temblor *= Math.exp(-dt * 7); e.zapato = mezcla(e.zapato, f.zapato && f.fase !== 'busca' ? 1 : 0, 1 - Math.exp(-dt * 1.6));
  const q = e.t % 14; e.faro = (f.fase === 'apaga' ? 0.25 : 1) * [0, 2.4, 4.8].reduce((s, c) => s + Math.exp(-(((q - 1.2 - c) / 0.5) ** 2)), 0) * 0.8;  // tres destellos y pausa, con subida lenta
  // la mano: cuanto más cerca la luz, más grande, más borrosa y más abierta
  const d = Math.hypot(luz.x - MANO.x, (luz.y - MANO.y - 0.35) * 0.9), junto = suave(0.85, 0.12, d); f.cerca = mezcla(f.cerca, junto, 1 - Math.exp(-dt * 1.7)); const c = f.cerca;
  e.pose[3] = f.sube || e.pose[1] > -1.6 ? 1 : 0; f.alza = mezcla(f.alza ?? 0, f.sube, 1 - Math.exp(-dt * 0.9)); f.enorme = mezcla(f.enorme ?? 0, f.crece, 1 - Math.exp(-dt * 0.42));
  const lado = mezcla(mezcla(0.62, 1.12, c), 2.35, f.enorme); e.pose[2] = lado; e.pose[0] = mezcla(MANO.x, 0.05, f.enorme) + 0.012 * Math.sin(e.t * 0.8) - (luz.x - MANO.x) * 0.1; e.pose[1] = MANO.y - lado * mezcla(1.05, 0.06, f.alza) + 0.01 * Math.sin(e.t * 1.1) - f.enorme * 0.66;
  e.blanda = mezcla(mezcla(0.04, 0.12, c), 0.2, f.enorme); const nervio = Math.sin(e.t * 13) * Math.sin(e.t * 2.3) * 0.5 + Math.sin(e.t * 0.9) * 1.6;
  const abierta = Math.max(c, f.enorme), quiere = mezcla(CERRADA - 3, ABIERTA, abierta) + nervio * (1 - f.enorme * 0.7); e.cuadro = mezcla(e.cuadro, quiere, 1 - Math.exp(-dt * 2.4));
  if (f.garra) { const p = reloj - f.desde - 9.6; e.garra = [mezcla(-2.75, -1.98, suave(0, 7.5, p)), 0.1 + 0.02 * Math.sin(e.t * 0.7), mezcla(1.2, 1.5, suave(0, 8, p)), 1]; e.cuadroG = Math.min(119, p * 12.5); e.blandaG = mezcla(0.05, 0.1, suave(2, 8, p)); } else e.garra[3] = 0;
  if (f.fase === 'busca' && f.sube) { f.visto += c > 0.62 ? dt : 0; if (f.visto > 1.6) golpes(); }
  e.niebla = mezcla(e.niebla, f.fase === 'fin' || f.enorme > 0.3 ? 0.55 : 1, dt * 0.5); tela.barre(luz.x, luz.y, f.fase === 'portada' ? 0 : dt * 2.6, dt);
  // en vertical la cámara acompaña a la luz; así se ve todo el escenario
  const medio = ancho / escala / 2, tope = Math.max(0, 1.72 - medio); paneo = mezcla(paneo, Math.max(-tope, Math.min(tope, luz.x * (tope / Math.max(0.01, 1.3)))), 1 - Math.exp(-dt * 1.8)); e.centro = [ancho / 2 - paneo * escala, alto * (vertical ? 0.56 : 0.52)]; e.escala = escala;
}
// calidad: si el equipo no llega, se baja la resolución antes que los cuadros
let nitidez = Math.min(devicePixelRatio || 1, 1.5), lentos = 0, antes = 0, vivo = true; tela.calidad(nitidez);
function bucle(ms) { if (!vivo) return; const dt = Math.min(0.05, (ms - antes) / 1000 || 0.016); if (ms - antes > 24 && ms - antes < 250) lentos++; else lentos = Math.max(0, lentos - 0.5); if (lentos > 40 && nitidez > 0.55) { nitidez *= 0.8; tela.calidad(nitidez); lentos = 0; } antes = ms; paso(dt); tela.pinta(e); requestAnimationFrame(bucle); }
document.addEventListener('visibilitychange', () => { vivo = !document.hidden; if (vivo) { antes = performance.now(); requestAnimationFrame(bucle); } });
$('#enciende').disabled = false; $('#enciende').textContent = 'Encender la luz'; requestAnimationFrame(bucle);
window.sombras = { e, f, luz, meta, avanza(s) { vivo = false; for (let i = 0; i < s * 60; i++) paso(1 / 60); tela.pinta(e); }, sigue() { vivo = true; antes = performance.now(); requestAnimationFrame(bucle); }, get nitidez() { return nitidez; } };
