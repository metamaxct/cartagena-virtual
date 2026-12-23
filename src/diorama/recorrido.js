// Recorrido guiado: convierte las escenas y los tiempos de la voz en un camino de cámara. Sin DOM ni sonido, para poder probarlo.
const { min, max, log, exp, PI, round, hypot, abs } = Math;
const CORTE = 0.25; // el cambio llega un poco antes que la voz
const NADA = [0, 0, 0, 0];
const suave = (u) => { const x = max(0, min(1, u)); return x * x * x * (x * (x * 6 - 15) + 10); };

export const frasesDe = (rec) => rec.flatMap((e, escena) => e.frases.map((f, i) => ({ ...f, escena, i })));
export const dicho = (f, l) => f.voz?.[l] ?? f[l];
export const leido = (cora) => cora.replace(/\[[^\]]*\]/g, ' '); // lo que queda al quitar las indicaciones de ElevenLabs

// Cuánto puede alejarse la cámara en una pantalla estrecha: poco de cerca, mucho en las vistas generales. Un plano puede fijarlo con «tope».
const tope = (p) => p.tope ?? 1.45 + 1.45 * max(0, min(1, (p.d - 12) / 28));
export const vueltas = (p, q) => 2 * PI * round((q.a - p.a) / (2 * PI));
export function mezcla(p, q, k, v = vueltas(p, q)) {
  const a = p.a + (q.a - p.a - v) * k;
  return { t: p.t.map((v, i) => v + (q.t[i] - v) * k), a, b: p.b + (q.b - p.b) * k, d: exp(log(p.d) + (log(q.d) - log(p.d)) * k), tope: tope(p) + (tope(q) - tope(p)) * k, movil: (p.movil || NADA).map((v, i) => v + ((q.movil || NADA)[i] - v) * k) };
}
// En una pantalla de pie, un plano puede mirar a otro lado: «movil» = [x, y, z, giro]
export const dePie = (p) => ({ ...p, t: p.t.map((v, i) => v + p.movil[i]), a: p.a + p.movil[3] });
// tiempos: { dur, frases: [[inicio, fin], …] } en segundos, uno por frase
export function monta(rec, tiempos) {
  const frases = frasesDe(rec), primera = []; let n = 0; for (const e of rec) { primera.push(n); n += e.frases.length; }
  if (tiempos.frases.length !== n) throw Error(`Tiempos de ${tiempos.frases.length} frases para un guion de ${n}`);
  const planos = rec.flatMap((e, escena) => e.planos.map((p) => ({ ...p, escena, desde: tiempos.frases[primera[escena] + p.en][0] }))); planos[0].desde = 0;
  planos.forEach((p, i) => { p.hasta = planos[i + 1]?.desde ?? tiempos.dur; });
  // Cuánto dura el paso de un plano al siguiente: más si hay que ir lejos, sin comerse ninguno de los dos
  planos.forEach((p, i) => {
    const s = planos[i + 1]; if (!s) return; const lejos = hypot(...p.a.t.map((v, k) => v - s.de.t[k])) / 22 + abs(log(s.de.d / p.a.d)) * 0.8 + abs(mezcla(p.a, s.de, 1).a - p.a.a) * 0.5;
    if (s.corte) return; // fundido a negro: no hay camino que recorrer
    p.gira = vueltas(p.a, s.de); // se decide una vez: si no, un giro de media vuelta podría cambiar de lado a medias
    p.paso = min(1.7 + lejos, 4.6, 0.98 * min(p.hasta - p.desde, s.hasta - s.desde));
  });
  for (const p of planos) if (p.movil) { p.de = { ...p.de, movil: p.movil }; p.a = { ...p.a, movil: p.movil }; }
  for (const p of planos) if (p.tope) { p.de = { ...p.de, tope: p.tope }; p.a = { ...p.a, tope: p.tope }; }
  const en = (p, t) => mezcla(p.de, p.a, (t - p.desde) / (p.hasta - p.desde));
  const cual = (l, t) => { let i = 0; while (i < l.length - 1 && t >= l[i + 1]) i++; return i; }, inicios = planos.map((p) => p.desde - (p.corte ? CORTE : 0)), entra = tiempos.frases.map((f) => f[0]);
  const escenas = primera.map((f, i) => (i ? tiempos.frases[f][0] : 0));
  return {
    frases, planos, escenas, escenaTitulo: rec.map((e) => e.titulo), dur: tiempos.dur, tiempos: tiempos.frases,
    escena: (t) => cual(escenas, t), plano: (t) => cual(inicios, t),
    // Frase que se oye en t; un poco de margen antes y después para leerla
    frase(t) { const i = cual(entra, t + 0.12), [a, b] = tiempos.frases[i]; return t + 0.12 >= a && t < b + 0.35 ? i : -1; },
    // sobre: metros que se alza la cámara al pasar al plano siguiente, para volar por encima de un muro
    // anclas: lo que se mira puede ir andando; cada una con su peso, para pasar de una a otra sin tirones
    // corte: a ese plano se entra con un fundido, para pasar de la calle a un cuarto o de una punta a otra. velo: cuánto tapa, de 0 a 1
    velo: (t) => planos.reduce((v, p, i) => (p.corte ? max(v, min(1, 1.3 - abs(t - inicios[i]) / 0.42)) : v), 0),
    // mira: los planos en curso, para saber qué salas se destapan (destapadas)
    // quieto: planos fijos y cortes, para quien pide menos movimiento
    pose(t, quieto) {
      const i = cual(inicios, t), p = planos[i]; if (quieto) return { ...mezcla(p.de, p.a, 0.7), anclas: [[p.ancla, 1]], mira: [p] };
      for (const j of [i - 1, i]) { const u = planos[j], s = planos[j + 1]; if (!s || j < 0 || s.corte) continue; const k = (t - (s.desde - 0.55 * u.paso)) / u.paso; if (k > 0 && k < 1) { const m = mezcla(en(u, t), en(s, t), suave(k), u.gira); if (u.sobre) m.t[1] += u.sobre * Math.sin(PI * suave(k)); m.anclas = [[u.ancla, 1 - suave(k)], [s.ancla, suave(k)]]; m.mira = [u, s]; return m; } }
      return { ...en(p, t), anclas: [[p.ancla, 1]], mira: [p] };
    },
  };
}
// Salas que se destapan durante la visita: lo decide a dónde van los planos en curso, no por dónde pasa la cámara. Así ningún tejado se quita y se pone de camino.
// Una sala que se mira desde dentro sigue tapada. aspecto: ancho entre alto de la pantalla
export const cae = (s, q) => q.every((v, i) => v > s.min[i] - 0.6 && v < s.max[i] + 0.6);
export function destapadas(planos, salas, aspecto = 16 / 9) {
  const abiertas = new Set(); for (const p of planos) {
    const cual = new Map(); for (const e of [p.de, p.a]) { const q = aspecto < 1 && e.movil ? dePie(e) : e, s = salas.find(([, s]) => cae(s, q.t)); if (s) cual.set(s[0], (cual.get(s[0]) ?? true) && q.d * Math.max(1, Math.min(1.6 / aspecto, e.tope ?? Infinity)) >= s[1].d); }
    for (const [n, lejos] of cual) if (lejos) abiertas.add(n);
  }
  return abiertas;
}
