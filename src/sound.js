// Sonido de cada vehículo, sintetizado con Web Audio: no hay archivos de audio.

const clamp = (v) => Math.max(0, Math.min(1, v));

// Vueltas dentro de la marcha, de 0 a 1: suben, cambia, y vuelven a subir desde más arriba.
function revs(fraction, gears) {
  const gear = Math.min(gears - 1, Math.floor(fraction * gears));
  return 0.25 + 0.75 * clamp(fraction * gears - gear) * (gear ? 0.85 : 1);
}

// Qué debe sonar. speed en m/s, throttle de -1 a 1, top la velocidad máxima del vehículo.
// freq y level: tono principal; sub: segundo tono, en múltiplos del primero; cutoff: filtro;
// pulse y depth: petardeo; hiss y hissCutoff: ruido de rodadura y viento. alt (0 a 1) solo cuenta
// para el dron: la altura sobre el suelo entre 0 y su techo.
export function engineSound(id, speed, throttle, top, alt = 0) {
  const v = clamp(Math.abs(speed) / top);
  const gas = Math.abs(throttle);
  const hiss = v * v;
  switch (id) {
    case 'tuktuk': {
      const r = revs(v, 3);
      return { wave: 'square', freq: 38 + 55 * r, sub: 0.5, level: 0.1 + 0.07 * gas, cutoff: 500 + 700 * r, pulse: 11 + 22 * r, depth: 0.75, hiss: 0.05 * hiss, hissCutoff: 900 };
    }
    case 'moto': {
      // Motor pequeño de moto: más agudo y revolucionado que el del coche, con cinco marchas.
      const r = revs(v, 5);
      return { wave: 'sawtooth', freq: 78 + 165 * r, sub: 2, level: 0.035 + 0.03 * gas, cutoff: 1000 + 2400 * r, pulse: 26 + 38 * r, depth: 0.45, hiss: 0.04 * hiss, hissCutoff: 1500 };
    }
    case 'dron': {
      // Hélices: zumbido agudo que sube con la velocidad y con la altura (alt de 0 a 1). Hay un
      // zumbido también en el aire parado: no calla nunca.
      const h = clamp(alt);
      return { wave: 'sawtooth', freq: 190 + 150 * v + 120 * h, sub: 2.02, level: 0.04 + 0.03 * v, cutoff: 2200 + 2600 * v + 1200 * h, pulse: 46 + 26 * v, depth: 0.22, hiss: 0.06 * hiss, hissCutoff: 2800 };
    }
    case 'lancha':
      return { wave: 'triangle', freq: 52 + 93 * v + 24 * gas, sub: 0.5, level: 0.055 + 0.06 * gas, cutoff: 460 + 1200 * v, pulse: 17 + 27 * v, depth: 0.38, hiss: 0.14 * hiss, hissCutoff: 1900 };
    case 'tesla':
      // Parado no suena nada.
      return { wave: 'sine', freq: 180 + 1100 * v, sub: 2.01, level: v > 0.002 ? 0.02 + 0.03 * gas : 0, cutoff: 5000, pulse: 1, depth: 0, hiss: 0.18 * hiss, hissCutoff: 1100 };
    case 'bici':
      // El motor solo ayuda al pedalear.
      return { wave: 'triangle', freq: 260 + 340 * v, sub: 3, level: throttle > 0 && v > 0.01 ? 0.022 : 0, cutoff: 2600, pulse: 1, depth: 0, hiss: 0.06 * hiss, hissCutoff: 2600 };
    default: {
      const r = revs(v, 5);
      return { wave: 'sawtooth', freq: 42 + 95 * r, sub: 0.5, level: 0.045 + 0.04 * gas, cutoff: 350 + 1300 * r + 300 * gas, pulse: 1, depth: 0, hiss: 0.05 * hiss, hissCutoff: 800 };
    }
  }
}

// La banda de las juntas y gravilla se suma al ruido continuo de los neumáticos.
const ROAD_NOISE = {
  stone: { gain: 0.058, cutoff: 1420, band: 540, spacing: 0.64 },
  setts: { gain: 0.088, cutoff: 1130, band: 320, spacing: 0.32 },
  gravel: { gain: 0.072, cutoff: 2420, band: 1260, spacing: 0.43 },
};

export function rollingSound(surface, speed) {
  const profile = Object.hasOwn(ROAD_NOISE, surface) ? ROAD_NOISE[surface] : null;
  const motion = clamp(Math.abs(speed) / 12);
  return {
    level: profile ? profile.gain * motion ** 1.4 : 0,
    band: profile?.band ?? 800,
    cutoff: profile?.cutoff,
    pulse: profile ? 4 + Math.min(42, Math.abs(speed) / profile.spacing) : 1,
  };
}

// El navegador solo deja sonar después de una pulsación: hasta unlock() no se crea nada.
export function createSound({ makeContext = () => new AudioContext(), muted = false } = {}) {
  let context;
  let nodes;
  let narrating = false;

  // La guía va directamente al destino. Este canal reúne motor, radio y ambiente.
  function mixWorld() {
    if (!nodes) return;
    const silent = muted || narrating;
    nodes.master.gain.setTargetAtTime(silent ? 0 : 1, context.currentTime, silent ? 0.003 : 0.06);
  }

  function build() {
    const gain = (value, to) => {
      const node = context.createGain();
      node.gain.value = value;
      node.connect(to);
      return node;
    };
    const filter = (to) => {
      const node = context.createBiquadFilter();
      node.type = 'lowpass';
      node.connect(to);
      return node;
    };
    const tone = (to) => {
      const node = context.createOscillator();
      node.connect(to);
      node.start();
      return node;
    };

    const master = gain(muted || narrating ? 0 : 1, context.destination);
    const level = gain(0, master);
    const tremolo = gain(1, level);
    const body = filter(tremolo);
    const main = tone(body);
    const second = tone(gain(0.45, body));
    // El petardeo es una onda lenta que sube y baja el volumen.
    const depth = context.createGain();
    depth.gain.value = 0;
    depth.connect(tremolo.gain);
    const pulse = tone(depth);
    pulse.type = 'square';

    const noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    const hiss = gain(0, master);
    const road = filter(hiss);
    const source = context.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    source.connect(road);
    source.start();

    const textureLevel = gain(0, master);
    const textureMod = gain(0.65, textureLevel);
    const texture = context.createBiquadFilter();
    texture.type = 'bandpass';
    texture.Q.value = 0.85;
    texture.connect(textureMod);
    source.connect(texture);
    const textureDepth = context.createGain();
    textureDepth.gain.value = 0.34;
    textureDepth.connect(textureMod.gain);
    const texturePulse = tone(textureDepth);

    nodes = { master, level, tremolo, body, main, second, pulse, depth, hiss, road, texture, textureLevel, texturePulse };
  }

  return {
    get context() { return context; },
    get nodes() { return nodes; },
    get muted() { return muted; },
    unlock() {
      if (!context) {
        context = makeContext();
        build();
      }
      if (context.state === 'suspended') context.resume?.()?.catch?.(() => {});
    },
    setMuted(value) {
      muted = value;
      mixWorld();
    },
    setNarrating(value) {
      if (narrating === value) return;
      narrating = value;
      mixWorld();
    },
    update(id, speed, throttle, top, alt = 0, surface = 'asphalt') {
      if (!nodes || muted) return;
      const s = engineSound(id, speed, throttle, top, alt);
      const rolling = rollingSound(surface, speed);
      const to = (param, value) => param.setTargetAtTime(value, context.currentTime, 0.05);
      nodes.main.type = s.wave;
      nodes.second.type = s.wave;
      to(nodes.main.frequency, s.freq);
      to(nodes.second.frequency, s.freq * s.sub);
      to(nodes.pulse.frequency, s.pulse);
      to(nodes.body.frequency, s.cutoff);
      to(nodes.road.frequency, rolling.cutoff ?? s.hissCutoff);
      to(nodes.tremolo.gain, 1 - s.depth / 2);
      to(nodes.depth.gain, s.depth / 2);
      to(nodes.level.gain, s.level);
      to(nodes.hiss.gain, s.hiss);
      to(nodes.textureLevel.gain, rolling.level);
      to(nodes.texture.frequency, rolling.band);
      to(nodes.texturePulse.frequency, rolling.pulse);
    },
    // Timbre de bicicleta: dos campanadas.
    bell() {
      if (!nodes || muted) return;
      for (const start of [0, 0.16]) {
        for (const [freq, volume] of [[2093, 0.12], [3140, 0.06]]) {
          const at = context.currentTime + start;
          const osc = context.createOscillator();
          const ring = context.createGain();
          osc.frequency.value = freq;
          ring.gain.setValueAtTime(volume, at);
          ring.gain.exponentialRampToValueAtTime(0.001, at + 0.5);
          osc.connect(ring).connect(nodes.master);
          osc.start(at);
          osc.stop(at + 0.5);
        }
      }
    },
  };
}
