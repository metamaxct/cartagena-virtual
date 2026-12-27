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
export const ambiente = seguro((v, tarda = 0.8) => { mar.gain.setTargetAtTime(0.10 * v, c.currentTime, tarda); viento.gain.setTargetAtTime(0.035 * v, c.currentTime, tarda); });
/** golpe de nudillos en un casco de hierro hueco: porrazo sordo y resonancia inarmónica larga */
export const casco = seguro((fuerza = 1) => { const t = c.currentTime; for (const [f, v, l] of [[58, 0.6, 1.3], [97, 0.34, 1.9], [161, 0.2, 2.6], [274, 0.09, 2.1], [431, 0.04, 1.2]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f * 1.02, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.12); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * fuerza, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + l); o.connect(g).connect(sale); o.start(t); o.stop(t + l + 0.05); } const s = banda(0.06, (x) => (1 - x) ** 4); s.connect(filtro('bandpass', 700, 1.2)).connect(vol(0.5 * fuerza)).connect(sale); s.start(); });
/** golpe en una puerta de madera */
export const puerta = seguro((fuerza = 1) => { const t = c.currentTime; for (const [f, v] of [[96, 0.9], [188, 0.4], [320, 0.16]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f * 1.7, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * fuerza, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2); o.connect(g).connect(sale); o.start(t); o.stop(t + 0.25); } const s = banda(0.07, (x) => (1 - x) ** 5); s.connect(filtro('bandpass', 1100, 1.5)).connect(vol(0.6 * fuerza)).connect(sale); s.start(); });
/** nota grave que crece mientras la mano se acerca */
export const crece = seguro((largo = 6, fuerza = 0.16) => { const t = c.currentTime, g = c.createGain(), l = filtro('lowpass', 180); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(fuerza, t + largo * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + largo + 1.5); l.frequency.exponentialRampToValueAtTime(900, t + largo); for (const f of [55, 55.7, 82.4, 116.5]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(l); o.start(t); o.stop(t + largo + 1.6); } l.connect(g).connect(sale); });
/** fósforo */
export const fosforo = seguro(() => { const s = banda(0.7, (x) => Math.min(1, x * 30) * (1 - x) ** 3); s.connect(filtro('highpass', 2400)).connect(vol(0.35)).connect(sale); s.start(); });
