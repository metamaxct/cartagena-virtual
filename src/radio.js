// Radio del coche: cuatro emisoras de música sintetizada con Web Audio y compuesta al vuelo. No hay
// grabaciones ni canciones de nadie: cada emisora sigue su estilo (armonía, ritmo e instrumentos) y va
// inventando temas de 32 compases a partir de una semilla. La parte musical (compose*) es pura y se
// prueba en tests/radio.test.mjs; la parte de audio solo existe en el navegador.

export const STATIONS = [
  { id: 'clasica', name: 'Clásica', freq: '88.4' },
  { id: 'rock', name: 'Rock', freq: '95.1' },
  { id: 'pop', name: 'Pop', freq: '99.7' },
  { id: 'metal', name: 'Heavy metal', freq: '104.3' },
];

const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const MINOR = [0, 2, 3, 5, 7, 8, 10];
const HARMONIC = [0, 2, 3, 5, 7, 8, 11];
const PHRYGIAN = [0, 1, 3, 5, 7, 8, 10];

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (r, list) => list[Math.floor(r() * list.length) % list.length];

// Nota MIDI del grado `degree` (puede pasar de 7 o ser negativo) en la escala.
export function degreeNote(root, scale, degree) {
  const n = scale.length;
  const oct = Math.floor(degree / n);
  return root + oct * 12 + scale[((degree % n) + n) % n];
}
export const freqOf = (midi) => 440 * 2 ** ((midi - 69) / 12);

// Progresiones por estilo (grados desde 0) para estrofa y estribillo.
const PROGS = {
  clasica: [[[0, 3, 4, 0], [5, 3, 1, 4]], [[0, 4, 5, 2], [3, 0, 3, 4]], [[0, 5, 3, 4], [0, 3, 4, 0]]],
  rock: [[[0, 6, 3, 0], [3, 0, 4, 4]], [[0, 4, 5, 3], [5, 3, 0, 4]], [[0, 3, 4, 3], [5, 4, 3, 4]]],
  pop: [[[0, 4, 5, 3], [5, 3, 0, 4]], [[5, 3, 0, 4], [0, 4, 5, 3]], [[0, 5, 3, 4], [3, 4, 0, 0]]],
  metal: [[[0, 0, 1, 0], [5, 6, 0, 1]], [[0, 5, 6, 0], [0, 1, 5, 6]], [[0, 0, 5, 6], [3, 1, 0, 0]]],
};

// Un tema: tonalidad, tempo, progresiones y un motivo de un compás que se repite y varía.
export function composeSong(stationId, seed) {
  const r = rng(seed * 7919 + stationId.length * 101);
  const style = {
    clasica: { roots: [55, 57, 60, 62, 53], scales: [MAJOR, MAJOR, HARMONIC], bpm: [64, 86] },
    rock: { roots: [40, 45, 43, 38], scales: [MAJOR, MINOR], bpm: [108, 136] },
    pop: { roots: [48, 50, 53, 55, 57], scales: [MAJOR], bpm: [100, 124] },
    metal: { roots: [40, 38, 42], scales: [PHRYGIAN, MINOR], bpm: [150, 188] },
  }[stationId];
  const scale = pick(r, style.scales);
  const [verse, chorus] = pick(r, PROGS[stationId]);
  // Motivo: notas de corchea (8 por compás); null es silencio, el número un grado sobre el acorde.
  const motif = Array.from({ length: 8 }, (_, i) => (r() < (i % 2 ? 0.45 : 0.8) ? Math.floor(r() * 5) - 1 : null));
  const answer = motif.map((d) => (d == null ? (r() < 0.3 ? Math.floor(r() * 4) : null) : d + pick(r, [-1, 0, 0, 1, 2])));
  return { station: stationId, seed, root: pick(r, style.roots), scale, bpm: Math.round(style.bpm[0] + r() * (style.bpm[1] - style.bpm[0])), verse, chorus, motif, answer };
}

// Sucesos de un compás (0 a 31): tiempo y duración en negras (0 a 4), instrumento, nota MIDI y fuerza.
export function composeBar(song, bar) {
  const { root, scale } = song;
  const section = Math.floor(bar / 8) % 4; // estrofa, estribillo, estrofa, estribillo
  const chorus = section % 2 === 1;
  const prog = chorus ? song.chorus : song.verse;
  const degree = prog[bar % 4];
  const chord = [0, 2, 4].map((k) => degreeNote(root, scale, degree + k));
  const out = [];
  const add = (t, dur, inst, note, vel = 1) => out.push({ t, dur, inst, note, vel });
  const phrase = bar % 2 ? song.answer : song.motif;
  const melody = (octave, every, inst, vel, len = every) => {
    phrase.forEach((d, i) => {
      if (d == null || (i * 0.5) % every) return;
      add(i * 0.5, len, inst, degreeNote(root, scale, degree + d + octave * 7), vel * (i % 4 ? 0.85 : 1));
    });
  };
  const first = bar % 8 === 0;
  switch (song.station) {
    case 'clasica': {
      // Cuerdas sostenidas, violonchelo en blancas, piano en bajo de Alberti y violín con el motivo.
      for (const n of chord) add(0, 4, 'strings', n + 12, 0.55);
      add(0, 2, 'cello', chord[0] - 12, 0.7);
      add(2, 2, 'cello', degreeNote(root, scale, degree + (bar % 2 ? 4 : 2)) - 12, 0.6);
      if (section !== 0 || bar % 8 >= 4) {
        const alberti = [chord[0], chord[2], chord[1], chord[2]];
        for (let i = 0; i < 8; i++) add(i * 0.5, 0.5, 'piano', alberti[i % 4], 0.5);
      }
      melody(1, 0.5, 'violin', chorus ? 0.8 : 0.65, 0.95);
      break;
    }
    case 'rock': {
      for (let b = 0; b < 4; b++) {
        add(b, 0.5, b % 2 ? 'snare' : 'kick', 0, 1);
        add(b, 0.5, 'hat', 0, 0.6);
        add(b + 0.5, 0.5, 'hat', 0, 0.4);
      }
      if (bar % 2) add(2.5, 0.5, 'kick', 0, 0.8);
      if (first) add(0, 2, 'crash', 0, 0.8);
      const power = chord[0];
      for (let i = 0; i < 8; i++) {
        add(i * 0.5, 0.45, 'guitar', power, i % 2 ? 0.7 : 0.9);
        add(i * 0.5, 0.45, 'bass', power - 12, 0.8);
      }
      if (chorus) melody(2, 0.5, 'lead', 0.6, 0.5);
      if (bar % 8 === 7) for (let i = 0; i < 4; i++) add(3 + i * 0.25, 0.25, i % 2 ? 'tom' : 'snare', 0, 0.8);
      break;
    }
    case 'pop': {
      for (let b = 0; b < 4; b++) {
        add(b, 0.5, 'kick', 0, 0.9);
        if (b % 2) add(b, 0.5, 'clap', 0, 0.8);
        for (let q = 0; q < 4; q++) add(b + q * 0.25, 0.25, 'hat', 0, q % 2 ? 0.25 : 0.4);
      }
      if (first) add(0, 2, 'crash', 0, 0.5);
      for (let b = 0; b < 4; b++) for (const n of chord) add(b + 0.5, 0.35, 'keys', n + 12, 0.45);
      for (let i = 0; i < 8; i++) add(i * 0.5, 0.4, 'bass', chord[0] - 12 + (i % 2 ? 12 : 0), 0.75);
      melody(chorus ? 2 : 1, 0.5, 'pluck', chorus ? 0.75 : 0.6, 0.45);
      break;
    }
    case 'metal': {
      // Doble bombo a semicorcheas, caja en 2 y 4, guitarras graves en «palm mute» con acentos de quinta.
      for (let q = 0; q < 16; q++) add(q * 0.25, 0.25, 'kick', 0, q % 2 ? 0.7 : 0.9);
      for (const b of [1, 3]) add(b, 0.5, 'snare', 0, 1);
      for (let b = 0; b < 4; b++) add(b, 0.5, 'ride', 0, 0.5);
      if (first || bar % 4 === 0) add(0, 2, 'crash', 0, 0.9);
      const low = song.root + ((chord[0] - root) % 12);
      for (let q = 0; q < 16; q++) {
        const accent = q % 4 === 0 || (bar % 2 && q === 10);
        add(q * 0.25, accent ? 0.5 : 0.2, accent ? 'guitar' : 'chug', low, accent ? 1 : 0.75);
        add(q * 0.25, 0.22, 'bass', low - 12, 0.7);
      }
      if (chorus) for (let q = 0; q < 16; q++) add(q * 0.25, 0.22, 'lead', degreeNote(root, scale, degree + 14 + (phrase[q >> 1] ?? 0)), 0.45);
      break;
    }
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------
// Audio (solo navegador).

function distortionCurve(amount) {
  const n = 1024, curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = ((1 + amount) * x) / (1 + amount * Math.abs(x));
  }
  return curve;
}

export function createRadio(sound, { initial = 0 } = {}) {
  let station = initial; // 0 apagada, 1..4 emisoras
  let ctx, out, noise, verb, drive, heavy;
  let song, bar = 0, barStart = 0, active = false, songCount = 0;

  function build() {
    ctx = sound.context;
    out = ctx.createGain();
    out.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 4;
    out.connect(comp);
    comp.connect(sound.nodes.master);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // Sala para la clásica: respuesta de ruido que se apaga en 2,4 s.
    verb = ctx.createConvolver();
    const len = Math.floor(ctx.sampleRate * 2.4);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const ch = ir.getChannelData(c);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
    }
    verb.buffer = ir;
    const wet = ctx.createGain();
    wet.gain.value = 0.35;
    verb.connect(wet);
    wet.connect(out);
    // Dos cadenas de distorsión: rock y metal.
    const chain = (amount, cutoff) => {
      const shaper = ctx.createWaveShaper();
      shaper.curve = distortionCurve(amount);
      shaper.oversample = '2x';
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = cutoff;
      const g = ctx.createGain();
      g.gain.value = 0.22;
      shaper.connect(lp);
      lp.connect(g);
      g.connect(out);
      return shaper;
    };
    drive = chain(18, 3200);
    heavy = chain(80, 2600);
  }

  const env = (g, t, a, peak, dur, rel) => {
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.setValueAtTime(peak, t + Math.max(a, dur));
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(a, dur) + rel);
  };
  function osc(type, f, t, end, dest, detune = 0) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = f;
    o.detune.value = detune;
    o.connect(dest);
    o.start(t);
    o.stop(end);
    return o;
  }
  function noiseHit(t, dur, type, freq, vel, q = 1) {
    const s = ctx.createBufferSource();
    s.buffer = noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    env(g, t, 0.002, vel, 0.005, dur);
    s.connect(f);
    f.connect(g);
    g.connect(out);
    s.start(t, Math.random() * 0.5);
    s.stop(t + dur + 0.05);
  }

  function play(e, t, beat) {
    const dur = e.dur * beat;
    const f = freqOf(e.note);
    const v = e.vel;
    switch (e.inst) {
      case 'kick': {
        const g = ctx.createGain();
        env(g, t, 0.002, 0.9 * v, 0.01, 0.22);
        g.connect(out);
        const o = osc('sine', 150, t, t + 0.3, g);
        o.frequency.setValueAtTime(150, t);
        o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
        break;
      }
      case 'snare':
        noiseHit(t, 0.16, 'bandpass', 1900, 0.5 * v, 0.7);
        { const g = ctx.createGain(); env(g, t, 0.002, 0.25 * v, 0.01, 0.08); g.connect(out); osc('triangle', 190, t, t + 0.12, g); }
        break;
      case 'clap': noiseHit(t, 0.12, 'bandpass', 1300, 0.45 * v, 1.2); noiseHit(t + 0.012, 0.1, 'bandpass', 1500, 0.3 * v, 1.2); break;
      case 'tom': { const g = ctx.createGain(); env(g, t, 0.002, 0.5 * v, 0.01, 0.2); g.connect(out); const o = osc('sine', 120, t, t + 0.3, g); o.frequency.exponentialRampToValueAtTime(70, t + 0.2); break; }
      case 'hat': noiseHit(t, 0.04, 'highpass', 7500, 0.16 * v); break;
      case 'ride': noiseHit(t, 0.3, 'highpass', 5200, 0.1 * v); break;
      case 'crash': noiseHit(t, 1.4, 'highpass', 4200, 0.22 * v); break;
      case 'bass': {
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 700;
        const g = ctx.createGain();
        env(g, t, 0.005, 0.32 * v, dur * 0.8, 0.06);
        lp.connect(g);
        g.connect(out);
        osc('sawtooth', f, t, t + dur + 0.1, lp);
        break;
      }
      case 'guitar':
      case 'chug': {
        const metal = song.station === 'metal';
        const g = ctx.createGain();
        env(g, t, 0.004, (e.inst === 'chug' ? 0.5 : 0.7) * v, dur * (e.inst === 'chug' ? 0.4 : 0.85), e.inst === 'chug' ? 0.04 : 0.12);
        g.connect(metal ? heavy : drive);
        for (const [k, dt] of [[1, -7], [1, 7], [1.5, 3], [2, -4]]) osc('sawtooth', f * k, t, t + dur + 0.2, g, dt);
        break;
      }
      case 'lead': {
        const g = ctx.createGain();
        env(g, t, 0.01, 0.35 * v, dur * 0.8, 0.08);
        g.connect(song.station === 'metal' ? heavy : drive);
        osc('square', f, t, t + dur + 0.15, g, 5);
        break;
      }
      case 'keys': {
        const g = ctx.createGain();
        env(g, t, 0.005, 0.07 * v, dur * 0.5, 0.12);
        g.connect(out);
        osc('square', f, t, t + dur + 0.2, g, -6);
        osc('square', f, t, t + dur + 0.2, g, 6);
        break;
      }
      case 'pluck': {
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(4200, t);
        lp.frequency.exponentialRampToValueAtTime(700, t + 0.3);
        const g = ctx.createGain();
        env(g, t, 0.004, 0.16 * v, 0.02, 0.35);
        lp.connect(g);
        g.connect(out);
        osc('sawtooth', f, t, t + 0.6, lp);
        osc('square', f * 2, t, t + 0.6, lp, 4);
        break;
      }
      case 'strings':
      case 'violin':
      case 'cello': {
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = e.inst === 'cello' ? 900 : 2400;
        const g = ctx.createGain();
        const peak = { strings: 0.09, violin: 0.19, cello: 0.2 }[e.inst] * v;
        env(g, t, e.inst === 'violin' ? 0.06 : 0.35, peak, dur * 0.85, e.inst === 'strings' ? 0.6 : 0.25);
        lp.connect(g);
        g.connect(out);
        g.connect(verb);
        const vib = ctx.createOscillator();
        vib.frequency.value = 5.2;
        const depth = ctx.createGain();
        depth.gain.value = e.inst === 'strings' ? 4 : 9;
        vib.connect(depth);
        vib.start(t);
        vib.stop(t + dur + 0.8);
        for (const dt of e.inst === 'strings' ? [-8, 8] : [0]) depth.connect(osc('sawtooth', f, t, t + dur + 0.8, lp, dt).detune);
        break;
      }
      case 'piano': {
        const g = ctx.createGain();
        env(g, t, 0.003, 0.15 * v, 0.02, 0.6);
        g.connect(out);
        g.connect(verb);
        osc('triangle', f, t, t + 0.9, g);
        osc('sine', f * 2, t, t + 0.5, g);
        break;
      }
    }
  }

  // Ruido de sintonía al cambiar de emisora.
  function tuneNoise() {
    if (!ctx) return;
    noiseHit(ctx.currentTime, 0.35, 'bandpass', 2400, 0.18, 0.4);
  }

  function startSong(now) {
    const id = STATIONS[station - 1].id;
    songCount++;
    song = composeSong(id, (Date.now() / 1000 + songCount * 977) | 0);
    bar = 0;
    barStart = now + 0.12;
  }

  let ducked=false;
  return {
    get station() { return station; },
    get label() { return station ? `${STATIONS[station - 1].name} ${STATIONS[station - 1].freq}` : 'Apagada'; },
    set(i) {
      station = ((i % (STATIONS.length + 1)) + STATIONS.length + 1) % (STATIONS.length + 1);
      song = null;
      tuneNoise();
      return station;
    },
    next() { return this.set(station + 1); },
    // Cada fotograma: `on` dice si debe sonar (en un vehículo, con sonido). Programa 0,4 s por delante.
    update(on, narrating=false) {
      if (!sound.context || !sound.nodes) return;
      if (!ctx) build();
      const play_ = on && station > 0;
      if (play_ !== active || (play_ && ducked !== narrating)) {
        ducked=narrating;
        out.gain.setTargetAtTime(play_ ? (ducked ? 0.085 : 0.55) : 0, ctx.currentTime, 0.15);
        active = play_;
        if (!play_) song = null;
      }
      if (!active) return;
      const now = ctx.currentTime;
      if (!song) startSong(now);
      const beat = 60 / song.bpm;
      while (barStart < now + 0.4) {
        if (barStart > now - 0.05) for (const e of composeBar(song, bar)) play(e, barStart + e.t * beat, beat);
        barStart += 4 * beat;
        bar++;
        if (bar >= 32) {
          const end = barStart;
          startSong(end);
          barStart = end + beat; // un tiempo de silencio entre temas
        }
      }
    },
  };
}
