// Ruidos sintetizados: papel, crujido de madera, latido y golpe. Sin grabaciones de terceros.
let c = null, sale = null;
export function despierta() { try { if (!c) { c = new AudioContext(); const k = c.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 9; sale = c.createGain(); sale.gain.value = 0.9; sale.connect(k).connect(c.destination); } if (c.state === 'suspended') c.resume(); } catch { c = null; } return c; }
const seguro = (fn) => (...a) => { try { if (despierta()) fn(...a); } catch { /* sin sonido */ } };
const banda = (largo, forma) => { const n = c.sampleRate * largo | 0, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * forma(i / n); const s = c.createBufferSource(); s.buffer = b; return s; };
const filtro = (tipo, f, q = 0.7) => { const b = c.createBiquadFilter(); b.type = tipo; b.frequency.value = f; b.Q.value = q; return b; };
const vol = (v) => { const g = c.createGain(); g.gain.value = v; return g; };
export const roce = seguro((largo = 0.5, tono = 2600, fuerza = 0.07) => { let k = 0; const s = banda(largo, (t) => { if (Math.random() < 0.02) k = Math.random(); return Math.sin(Math.PI * t) ** 1.5 * (0.35 + k * 0.65); }); s.connect(filtro('bandpass', tono, 0.6)).connect(vol(fuerza)).connect(sale); s.start(); });
/** Madera o bisagra que cede: golpecitos cada vez más juntos por un cuerpo resonante */
export const cruje = seguro((largo = 0.95) => { const n = c.sampleRate * largo | 0, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let f = 0, w = 1; for (let i = 0; i < n; i++) { const t = i / n, hz = 26 + 95 * t * t + 16 * Math.sin(t * 21); f += hz / c.sampleRate; if (f > 1) { f -= 1; w = 0.5 + Math.random() * 0.5; } d[i] = w * Math.exp(-f * 16) * Math.sin(Math.PI * Math.min(1, t * 1.1)) ** 0.7 * (Math.random() * 0.4 + 0.6); } const s = c.createBufferSource(); s.buffer = b; const m = vol(0.5); for (const [a, q, v] of [[430, 7, 0.9], [980, 9, 0.7], [1720, 11, 0.35]]) { const g = vol(v); s.connect(filtro('bandpass', a, q)).connect(g).connect(m); } m.connect(sale); s.start(); });
const bombo = (t, v, de = 78, a = 36, largo = 0.28) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(de, t); o.frequency.exponentialRampToValueAtTime(a, t + largo * 0.7); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + largo); o.connect(g).connect(sale); o.start(t); o.stop(t + largo + 0.05); };
export const latido = seguro((veces = 2, cada = 0.46) => { const t = c.currentTime + 0.02; for (let i = 0; i < veces; i++) { bombo(t + i * cada, 0.34, 62, 38, 0.2); bombo(t + i * cada + 0.15, 0.2, 56, 36, 0.18); } });
/** El susto: porrazo grave, latigazo de papel y un acorde áspero que se apaga */
export const golpe = seguro((fuerza = 1) => {
  const t = c.currentTime; bombo(t, 0.95 * fuerza, 118, 30, 0.55); const p = banda(0.16, (x) => (1 - x) ** 5); p.connect(filtro('highpass', 700)).connect(vol(0.55 * fuerza)).connect(sale); p.start();
  const g = c.createGain(), lp = filtro('lowpass', 2600, 1.2); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.13 * fuerza, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.15); lp.frequency.setValueAtTime(3400, t); lp.frequency.exponentialRampToValueAtTime(320, t + 1); lp.connect(g).connect(sale);
  for (const f of [207.6, 220, 311.1, 329.6, 466.2]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 1.03, t); o.frequency.exponentialRampToValueAtTime(f * 0.94, t + 1.1); o.connect(lp); o.start(t); o.stop(t + 1.2); }
});
/** Un disparo lejano y seco, sin estridencia */
export const disparo = seguro(() => { const s = banda(0.7, (x) => (1 - x) ** 9); s.connect(filtro('lowpass', 2100)).connect(vol(1.1)).connect(sale); s.start(); bombo(c.currentTime, 0.8, 150, 34, 0.4); });
/** Murmullo de gente que crece */
export const turba = seguro((largo = 1.6) => { const s = banda(largo, (x) => x ** 1.6 * (0.55 + 0.45 * Math.sin(x * 40) * Math.sin(x * 13))); const g = vol(0.5); for (const f of [320, 560, 900]) s.connect(filtro('bandpass', f, 3)).connect(g); g.connect(sale); s.start(); });
/** Nudillos en una puerta: tres golpes, pausa y uno más fuerte */
export const llama = seguro(() => { const t = c.currentTime; [[0, 0.5], [0.2, 0.55], [0.4, 0.6], [0.86, 0.95]].forEach(([d, v]) => { bombo(t + d, v * 0.8, 210, 95, 0.12); const s = banda(0.05, (x) => (1 - x) ** 4); s.connect(filtro('bandpass', 850, 2)).connect(vol(v)).connect(sale); s.start(t + d); }); });
