// Sonido del teatro de sombras, todo sintetizado: mar, viento, golpes en el casco y en la puerta.
let c = null, sale = null, mar = null, viento = null, mudo = false;
const banda = (largo, forma = () => 1) => { const n = c.sampleRate * largo | 0, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * forma(i / n); const s = c.createBufferSource(); s.buffer = b; return s; };
const filtro = (tipo, f, q = 0.7) => { const b = c.createBiquadFilter(); b.type = tipo; b.frequency.value = f; b.Q.value = q; return b; };
const vol = (v) => { const g = c.createGain(); g.gain.value = v; return g; };
const seguro = (fn) => (...a) => { try { if (c) fn(...a); } catch { /* sin sonido */ } };
export function enciende() {
  try {
    if (!c) {
      c = new AudioContext(); sale = vol(mudo ? 0 : 0.9); const k = c.createDynamicsCompressor(); k.threshold.value = -16; k.ratio.value = 8; sale.connect(k).connect(c.destination);
      const s = banda(9); s.loop = true; mar = vol(0.10); s.connect(filtro('lowpass', 420)).connect(mar).connect(sale); const o = c.createOscillator(), p = vol(0.055); o.frequency.value = 0.11; o.connect(p).connect(mar.gain); o.start(); s.start();
      const w = banda(11); w.loop = true; viento = vol(0.035); const f = filtro('bandpass', 520, 5), lf = c.createOscillator(), lp = vol(210); lf.frequency.value = 0.07; lf.connect(lp).connect(f.frequency); lf.start(); w.connect(f).connect(viento).connect(sale); w.start();
    }
    if (c.state === 'suspended') c.resume();
  } catch { c = null; }
}
export const calla = (si) => { mudo = si; if (c) sale.gain.setTargetAtTime(si ? 0 : 0.9, c.currentTime, 0.05); };
/** sube o baja el ambiente: 0 silencio, 1 normal */
export const ambiente = seguro((v, tarda = 0.8, agua = v) => { mar.gain.setTargetAtTime(0.10 * agua, c.currentTime, tarda); viento.gain.setTargetAtTime(0.035 * v, c.currentTime, tarda); });
/** golpe de nudillos en un casco de hierro hueco: porrazo sordo y resonancia inarmónica larga */
export const casco = seguro((fuerza = 1) => { const t = c.currentTime; for (const [f, v, l] of [[58, 0.6, 1.3], [97, 0.34, 1.9], [161, 0.2, 2.6], [274, 0.09, 2.1], [431, 0.04, 1.2]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f * 1.02, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.12); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * fuerza, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + l); o.connect(g).connect(sale); o.start(t); o.stop(t + l + 0.05); } const s = banda(0.06, (x) => (1 - x) ** 4); s.connect(filtro('bandpass', 700, 1.2)).connect(vol(0.5 * fuerza)).connect(sale); s.start(); });
/** golpe en una puerta de madera */
export const puerta = seguro((fuerza = 1) => { const t = c.currentTime; for (const [f, v] of [[96, 0.9], [188, 0.4], [320, 0.16]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f * 1.7, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * fuerza, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2); o.connect(g).connect(sale); o.start(t); o.stop(t + 0.25); } const s = banda(0.07, (x) => (1 - x) ** 5); s.connect(filtro('bandpass', 1100, 1.5)).connect(vol(0.6 * fuerza)).connect(sale); s.start(); });
/** nota grave que crece mientras la mano se acerca */
export const crece = seguro((largo = 6, fuerza = 0.16) => { const t = c.currentTime, g = c.createGain(), l = filtro('lowpass', 180); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(fuerza, t + largo * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + largo + 1.5); l.frequency.exponentialRampToValueAtTime(900, t + largo); for (const f of [55, 55.7, 82.4, 116.5]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(l); o.start(t); o.stop(t + largo + 1.6); } l.connect(g).connect(sale); });
/** fósforo */
export const fosforo = seguro((fuerza = 1) => { const s = banda(0.7, (x) => Math.min(1, x * 30) * (1 - x) ** 3); s.connect(filtro('highpass', 2400)).connect(vol(0.35 * fuerza)).connect(sale); s.start(); });
/** golpe de mar: una ola grande que rompe contra piedra */
export const ola = seguro((fuerza = 1) => { const s = banda(4.5, (x) => Math.min(1, x * 7) * (1 - x) ** 2.2), l = filtro('lowpass', 300); l.frequency.setValueAtTime(240, c.currentTime); l.frequency.linearRampToValueAtTime(2600, c.currentTime + 0.6); l.frequency.exponentialRampToValueAtTime(260, c.currentTime + 4); s.connect(l).connect(vol(0.85 * fuerza)).connect(sale); s.start(); });
/** hierro que se rasga y cruje, con quejidos que bajan de tono */
export const cruje = seguro((largo = 3, fuerza = 1) => { const t0 = c.currentTime; for (let i = 0; i < 9; i++) { const t = t0 + (i / 9) * largo * 0.8 + Math.random() * 0.12, o = c.createOscillator(), g = c.createGain(), f = 70 + Math.random() * 190; o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.62, t + 0.7); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.17 * fuerza, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8); o.connect(filtro('bandpass', 260 + Math.random() * 500, 4)).connect(g).connect(sale); o.start(t); o.stop(t + 0.85); } const s = banda(largo, (x) => (1 - x) ** 1.6 * (0.4 + 0.6 * Math.abs(Math.sin(x * 40)))); s.connect(filtro('bandpass', 330, 0.8)).connect(vol(0.55 * fuerza)).connect(sale); s.start(); });
const tono = (f, v, t, l, { baja = 1, ataque = 0.006, tipo = 'sine', a = sale } = {}) => { const o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * baja, t + l); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + l); o.connect(g).connect(a); o.start(t); o.stop(t + l + 0.05); };
const soplo = (l, forma, f, q, v, tipo = 'bandpass') => { const s = banda(l, forma), b = filtro(tipo, f, q); s.connect(b).connect(vol(v)).connect(sale); s.start(); return b; };
/** campana lejana */
export const campana = seguro((fuerza = 1) => { const t = c.currentTime; for (const [f, v, l] of [[196, 0.16, 6], [392.6, 0.10, 4.6], [470, 0.09, 3.6], [588, 0.05, 2.6], [784, 0.03, 2]]) tono(f, v * fuerza, t, l); });
/** gozne de hierro que chirría */
export const verja = seguro((largo = 1.6) => { const t = c.currentTime; for (let i = 0; i < 7; i++) { const o = c.createOscillator(), g = c.createGain(), f = 520 + 260 * Math.sin(i * 1.7) + i * 40, a = t + (i / 7) * largo; o.type = 'sawtooth'; o.frequency.setValueAtTime(f, a); o.frequency.linearRampToValueAtTime(f * 1.22, a + 0.22); g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(0.05, a + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, a + 0.3); o.connect(filtro('bandpass', 1300, 5)).connect(g).connect(sale); o.start(a); o.stop(a + 0.35); } });
/** algo que hurga en una cerradura */
export const cerradura = seguro(() => { const t = c.currentTime; for (const d of [0, 0.07, 0.19]) { tono(1900 + d * 2600, 0.10, t + d, 0.05); tono(620, 0.12, t + d, 0.07); } soplo(0.25, (x) => (Math.sin(x * 60) > 0 ? 1 : 0.2) * (1 - x), 2600, 2, 0.16); });
/** soplo que apaga una llama */
export const sopla = seguro(() => { soplo(0.45, (x) => Math.min(1, x * 9) * (1 - x) ** 2, 900, 0.8, 0.4); });
/** gallo al amanecer */
export const gallo = seguro((fuerza = 0.05) => { const t = c.currentTime + 0.4; for (const [d, f0, f1, l] of [[0, 520, 700, 0.16], [0.24, 640, 820, 0.18], [0.5, 760, 980, 0.34], [0.86, 960, 560, 0.62]]) { const o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, t + d); o.frequency.linearRampToValueAtTime(f1, t + d + l); g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(fuerza, t + d + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + d + l); o.connect(filtro('bandpass', 1500, 1.4)).connect(g).connect(sale); o.start(t + d); o.stop(t + d + l + 0.05); } });
/** piedras que caen: polvo, golpes sordos y un trueno corto */
export const derrumbe = seguro((fuerza = 1) => { const t = c.currentTime; soplo(3.6, (x) => Math.min(1, x * 14) * (1 - x) ** 2, 220, 0.6, 1.5 * fuerza, 'lowpass'); for (let i = 0; i < 12; i++) tono(60 + Math.random() * 110, 0.42 * fuerza * (1 - i / 14), t + Math.random() * 1.7, 0.22, { baja: 0.5 }); });
/** polvo y piedrecillas */
export const polvo = seguro((fuerza = 1) => { soplo(1.8, (x) => (Math.random() < 0.12 ? 1 : 0.16) * (1 - x) ** 1.5, 2100, 0.9, 0.42 * fuerza); });
/** madera que cruje bajo peso */
export const madera = seguro((fuerza = 1) => { const t = c.currentTime; for (let i = 0; i < 9; i++) tono(150 + Math.random() * 120, 0.16 * fuerza, t + i * (0.05 + Math.random() * 0.05), 0.09, { tipo: 'sawtooth', baja: 0.7 }); });
/** gota que cae en agua, con eco */
export const gota = seguro((fuerza = 1) => { const t = c.currentTime; [0, 0.28, 0.55].forEach((d, i) => tono(900 - i * 40, 0.11 * fuerza / (i * 2 + 1), t + d, 0.09, { baja: 1.7 })); });
/** uñas en la madera */
export const rasca = seguro((fuerza = 1) => { for (let k = 0; k < 3; k++) { const s = banda(0.42, (x) => (0.35 + 0.65 * Math.abs(Math.sin(x * 46))) * Math.min(1, x * 8) * (1 - x)); s.connect(filtro('bandpass', 1500 - k * 180, 1.6)).connect(vol(0.75 * fuerza)).connect(sale); s.start(c.currentTime + k * 0.36); } });
/** cañonazo lejano: retumbo y eco */
export const bomba = seguro((fuerza = 1) => { const t = c.currentTime; tono(62, 0.75 * fuerza, t, 1.6, { baja: 0.45 }); tono(38, 0.5 * fuerza, t + 0.03, 2.2, { baja: 0.6 }); soplo(2.6, (x) => Math.min(1, x * 40) * (1 - x) ** 3, 300, 0.6, 0.9 * fuerza, 'lowpass'); });
/** pasos sobre losas */
export const pasos = seguro((cuantos = 6, fuerza = 1) => { const t = c.currentTime; for (let i = 0; i < cuantos; i++) { tono(120, 0.2 * fuerza, t + i * 0.62, 0.09, { baja: 0.6 }); tono(420, 0.05 * fuerza, t + i * 0.62 + 0.05, 0.05); } });
/** una palmada, seca y con eco de sala */
export const palma = seguro((fuerza = 1) => { [0, 0.09, 0.21].forEach((d, i) => { const s = banda(0.09, (x) => Math.min(1, x * 60) * (1 - x) ** 5); s.connect(filtro('bandpass', 1250 - i * 260, 0.9)).connect(vol(1.5 * fuerza / (i * 2.6 + 1))).connect(sale); s.start(c.currentTime + d); }); });
/** muchas palmas: crecen, se sostienen y se cortan de golpe */
export const aplauso = seguro((largo = 5, fuerza = 1, sube = 0.35) => { const n = Math.round(largo * 46), t = c.currentTime; for (let i = 0; i < n; i++) { const x = i / n; if (Math.random() > Math.min(1, 0.08 + x / sube)) continue; const s = banda(0.05, (y) => Math.min(1, y * 40) * (1 - y) ** 4); s.connect(filtro('bandpass', 700 + Math.random() * 1300, 1)).connect(vol((0.10 + Math.random() * 0.22) * fuerza)).connect(sale); s.start(t + x * largo + Math.random() * 0.04); } });
/** un golpe de bomba de cadena: hierro, madera y agua que sube */
export const achica = seguro((fuerza = 1) => { const t = c.currentTime; tono(84, 0.32 * fuerza, t, 0.2, { baja: 0.6 }); for (let i = 0; i < 4; i++) tono(1250 + i * 170, 0.035 * fuerza, t + 0.1 + i * 0.09, 0.06, { tipo: 'square' }); soplo(0.9, (x) => Math.sin(x * 3.14) ** 2, 640, 0.8, 0.26 * fuerza); });
/** aleteo */
export const aleteo = seguro((fuerza = 1) => { soplo(1.1, (x) => Math.max(0, Math.sin(x * 50)) * (1 - x), 700, 0.7, 0.5 * fuerza); });
