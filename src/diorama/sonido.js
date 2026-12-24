// Sonido común de los dioramas: capas sintetizadas por código, colocadas en la maqueta y apagadas hasta que se piden.
// Cada capa: { id, crea() -> { sr, datos }, pos: [x, y, z], cerca (m a los que baja a la mitad), vol, eco, compas, nivel() }
const { sin, cos, exp, max, min, abs, sqrt, floor, round, PI } = Math, TAU = 2 * PI;
export const azar = (semilla) => () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;

// ---------- síntesis: todo se escribe en círculo para que el bucle no tenga costura ----------
export const pista = (segundos, sr = 32000) => ({ sr, datos: new Float32Array(round(segundos * sr)) });
export function nivela(p, rms = 0.12, tope = 0.89) {
  let s = 0, m = 0, c = 0; const d = p.datos; for (const v of d) c += v; c /= d.length;
  for (let i = 0; i < d.length; i++) { d[i] -= c; s += d[i] * d[i]; m = max(m, abs(d[i])); }
  const k = m ? min(rms / sqrt(s / d.length), tope / m) : 0; for (let i = 0; i < d.length; i++) d[i] *= k; return p;
}
// Nota sostenida con armónicos, ataque suave y vibrato.
export function sopla(p, t, dur, f, { vol = 1, tono = [1, 0.5, 0.3], ataque = 0.05, cae = 0.09, vibra = 0.004, hz = 5.2, aire = 0, desde = 1, rnd = Math.random } = {}) {
  const { sr, datos } = p, n = floor((dur + cae) * sr), o = round(t * sr); let fase = 0, a = 0;
  for (let i = 0; i < n; i++) {
    const s = i / sr, env = min(1, s / ataque) * (s < dur ? 1 : max(0, 1 - (s - dur) / cae)) * (0.86 + 0.14 * sin(PI * min(1, s / dur)));
    fase += (TAU * f * (1 + vibra * sin(TAU * hz * s) * min(1, s * 3) + (desde - 1) * exp(-s * 26))) / sr;
    let v = 0; for (let h = 0; h < tono.length; h++) if (f * (h + 1) < sr * 0.45) v += tono[h] * sin(fase * (h + 1));
    if (aire) { a += 0.35 * (rnd() * 2 - 1 - a); v += aire * a; }
    datos[(o + i) % datos.length] += v * env * vol;
  }
}
// Cuerda pulsada (Karplus-Strong).
export function pulsa(p, t, f, { vol = 1, dura = 1.6, brillo = 0.5, rnd = Math.random } = {}) {
  const { sr, datos } = p, N = sr / f - 0.5, L = floor(N), fr = N - L, c = new Float32Array(L + 1), o = round(t * sr), n = floor(dura * sr), g = 0.001 ** (1 / (f * dura * 1.3));
  for (let i = 0, a = 0; i <= L; i++) { a += brillo * (rnd() * 2 - 1 - a); c[i] = a; }
  let q = 0, ant = 0;
  for (let i = 0; i < n; i++) { const x = c[q], y = c[(q + 1) % (L + 1)], v = x + (y - x) * (1 - fr); c[q] = g * 0.5 * (v + ant); ant = v; q = (q + 1) % (L + 1); datos[(o + i) % datos.length] += v * vol * min(1, (n - i) / (0.1 * sr)); }
}
export function golpea(p, t, f, { vol = 1, dura = 0.35, baja = 0.5, piel = 0.3, rnd = Math.random } = {}) {
  const { sr, datos } = p, o = round(t * sr), n = floor(dura * sr); let fase = 0, a = 0;
  for (let i = 0; i < n; i++) { const s = i / sr; fase += (TAU * f * (1 + baja * exp(-s * 30))) / sr; a += 0.5 * (rnd() * 2 - 1 - a); datos[(o + i) % datos.length] += vol * (sin(fase) * exp((-s * 5.5) / dura) + piel * a * exp(-s * 70)) * min(1, (n - i) / 200); }
}
// Ruido filtrado en banda, con una envolvente que cierra el bucle.
export function ruido(p, { grave = 120, agudo = 900, vol = 1, onda = () => 1, rnd = Math.random } = {}) {
  const { sr, datos } = p, n = datos.length, cola = min(n, floor(sr * 0.6)), A = 1 - exp((-TAU * agudo) / sr), G = 1 - exp((-TAU * grave) / sr), ini = new Float32Array(cola); let a = 0, b = 0, g = 0;
  for (let i = 0; i < n + cola; i++) {
    a += A * (rnd() * 2 - 1 - a); b += A * (a - b); g += G * (b - g); const v = (b - g) * vol;
    if (i < cola) ini[i] = v; else if (i < n) datos[i] += v * onda(i / n); else { const k = (i - n) / cola; datos[i - n] += (v * sqrt(1 - k) + ini[i - n] * sqrt(k)) * onda((i - n) / n); }
  }
}
// Murmullo: muchas voces con sílabas y formantes, sin palabras.
export function murmullo(segundos, { voces = 26, semilla = 7, sr = 22050 } = {}) {
  const p = pista(segundos, sr), d = p.datos, rnd = azar(semilla), vocal = [[700, 1150], [480, 1750], [330, 2100], [500, 900], [360, 760]];
  for (let v = 0; v < voces; v++) {
    const f0 = rnd() < 0.55 ? 95 + 50 * rnd() : 170 + 70 * rnd(), vol = 0.35 + 0.65 * rnd() ** 2; let t = rnd() * segundos, fin = t + segundos - 0.4;
    while (t < fin) {
      const frase = 3 + floor(rnd() * 9);
      for (let s = 0; s < frase && t < fin; s++) {
        const dur = 0.1 + 0.13 * rnd(), [F1, F2] = vocal[floor(rnd() * 4.999)], f = f0 * (1.12 - 0.22 * (s / frase) + 0.08 * rnd()), n = floor(dur * sr), o = floor(t * sr);
        const r1 = exp((-PI * 90) / sr), r2 = exp((-PI * 130) / sr), c1 = 2 * r1 * cos((TAU * F1) / sr), c2 = 2 * r2 * cos((TAU * F2) / sr); let fase = rnd(), a1 = 0, a2 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < n; i++) {
          fase += f / sr; let x = 0; if (fase >= 1) { fase -= 1; x = 1; } x += 0.03 * (rnd() - 0.5);
          const y = x + c1 * a1 - r1 * r1 * a2, z = x + c2 * b1 - r2 * r2 * b2; a2 = a1; a1 = y; b2 = b1; b1 = z; d[(o + i) % d.length] += (y + 0.45 * z) * vol * sin((PI * i) / n) ** 1.3;
        }
        t += dur * (0.95 + 0.3 * rnd());
      }
      t += 0.3 + 1.6 * rnd();
    }
  }
  return nivela(p, 0.1);
}
export function palmas(segundos, { gente = 170, semilla = 11, sr = 32000 } = {}) {
  const p = pista(segundos, sr), d = p.datos, rnd = azar(semilla);
  for (let g = 0; g < gente; g++) {
    const paso = segundos / round(segundos / (0.2 + 0.12 * rnd())), f = 700 + 1500 * rnd(), vol = 0.2 + 0.8 * rnd() ** 2, r = exp((-PI * f * 0.55) / sr), c = 2 * r * cos((TAU * f) / sr), ini = rnd() * paso;
    for (let k = 0; k < round(segundos / paso); k++) { const o = floor((ini + k * paso + 0.018 * rnd()) * sr), n = floor(0.035 * sr), fuerza = vol * (0.7 + 0.3 * rnd()); let a = 0, b = 0; for (let i = 0; i < n; i++) { const x = (rnd() * 2 - 1) * exp(-i / (0.0035 * sr)), y = x + c * a - r * r * b; b = a; a = y; d[(o + i) % d.length] += y * fuerza * (1 - i / n); } }
  }
  return nivela(p, 0.12);
}

// ---------- motor ----------
export class Sonido {
  constructor(capas, { volumen = 1.35, Contexto = globalThis.AudioContext || globalThis.webkitAudioContext } = {}) { this.capas = capas; this.volumen = volumen; this.Contexto = Contexto; this.activo = false; this.marcha = true; this.vivas = []; this.turno = 0; }
  static disponible() { return !!(globalThis.AudioContext || globalThis.webkitAudioContext); }
  async activar(v, t = 0) {
    const turno = ++this.turno; this.activo = v; this.t = t;
    if (!v) { if (this.ctx) { this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.06); setTimeout(() => { if (turno === this.turno) this.ctx?.suspend(); }, 350); } return; }
    // El contexto nace dentro de la pulsación: así lo admiten los navegadores.
    if (!this.ctx) {
      const c = (this.ctx = new this.Contexto()); this.master = c.createGain(); this.master.gain.value = 0; const lim = c.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 6; this.master.connect(lim).connect(c.destination);
      const n = floor(c.sampleRate * 1.5), ir = c.createBuffer(2, n, c.sampleRate), rnd = azar(5); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let a = 0; for (let i = 0; i < n; i++) { a += 0.4 * (rnd() * 2 - 1 - a); d[i] = a * exp((-4.2 * i) / n) * min(1, i / 500); } }
      this.eco = c.createConvolver(); this.eco.buffer = ir; this.eco.connect(this.master);
    }
    const listo = this.marcha && this.ctx.resume(); this.preparando ||= this.prepara(); await this.preparando; await listo;
    if (turno !== this.turno || !this.ctx) return;
    for (const c of this.vivas) this.arranca(c); this.master.gain.setTargetAtTime(this.volumen * (this.bajo ? 0.3 : 1), this.ctx.currentTime, 0.25);
  }
  // Más bajo mientras habla la guía
  atenua(v) { this.bajo = v; if (this.ctx && this.activo) this.master.gain.setTargetAtTime(this.volumen * (v ? 0.3 : 1), this.ctx.currentTime, 0.4); }
  async prepara() {
    for (const capa of this.capas) {
      await new Promise((r) => setTimeout(r, 0)); if (!this.ctx) return; // una a una, para no congelar la imagen
      const { sr, datos } = capa.crea(), c = this.ctx, b = c.createBuffer(1, datos.length, sr); b.copyToChannel(datos, 0);
      const g = c.createGain(), pan = c.createStereoPanner(); g.gain.value = 0; g.connect(pan).connect(this.master); if (capa.eco) { const e = c.createGain(); e.gain.value = capa.eco; pan.connect(e).connect(this.eco); }
      this.vivas.push({ capa, b, g, pan });
    }
  }
  arranca(v) {
    const ini = v.capa.compas ? this.t % v.b.duration : 0; if (v.s) { if (!v.capa.compas) return; v.s.stop(); v.s.disconnect(); }
    v.s = this.ctx.createBufferSource(); v.s.buffer = v.b; v.s.loop = true; v.s.connect(v.g); v.s.start(0, ini); v.t0 = this.ctx.currentTime - ini;
  }
  // Se llama en cada cuadro con la cámara y el reloj de la obra.
  actualiza(camara, t) {
    this.t = t; if (!this.activo || !this.ctx || this.ctx.state !== 'running') return;
    const e = camara.matrixWorld.elements, ahora = this.ctx.currentTime;
    for (const v of this.vivas) {
      if (!v.s) continue; const { g, pan } = ganancia(v.capa, e); v.g.gain.setTargetAtTime(g, ahora, 0.12); v.pan.pan.setTargetAtTime(pan, ahora, 0.12);
      if (v.capa.compas) { const D = v.b.duration, r = ((((ahora - v.t0 - t) % D) + D * 1.5) % D) - D / 2; if (abs(r) > 0.16) this.arranca(v); }
    }
  }
  detener(v) { this.marcha = !v; if (this.ctx && this.activo) v ? this.ctx.suspend() : this.ctx.resume(); }
  cerrar() { this.turno++; this.activo = false; const c = this.ctx; this.ctx = null; this.vivas = []; c?.close(); }
}
export function ganancia(capa, e) {
  const q = typeof capa.pos === 'function' ? capa.pos() : capa.pos, x = q[0] - e[12], y = q[1] - e[13], z = q[2] - e[14], d = Math.hypot(x, y, z) || 1;
  return { g: (capa.vol * (capa.nivel ? capa.nivel() : 1)) / (1 + (d / capa.cerca) ** 2), pan: (0.75 * (x * e[0] + y * e[1] + z * e[2])) / d };
}
