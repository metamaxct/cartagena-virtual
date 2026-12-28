// Sonido del teatro de sombras: roces, impactos y agua calculados en timbres.js; palmas, alas, piedras, bombazo, cerilla y soplo, grabaciones libres (docs/sombras-sonidos.md). Aquí se reparte: volumen, sitio, sala y variantes, para que nada suene dos veces igual.
// Todo es síncrono después de enciende(): la grabadora de vídeos dispara los sonidos sin esperar.
import * as T from './timbres.js';
let c = null, sale = null, mar = null, viento = null, cuarto = null, cueva = null, mudo = false; const hechos = new Map(), reales = new Map();
const GRABADOS = { palmada: ['palma-1', 'palma-2', 'palma-3', 'palma-4', 'palma-5'], aplauso: ['aplauso'], aleteo: ['aleteo-1', 'aleteo-2'], sopla: ['sopla'], fosforo: ['fosforo'], derrumbe: ['derrumbe-1', 'derrumbe-2'], polvo: ['polvo-1', 'polvo-2', 'polvo-3'], bombaCerca: ['bomba-cerca'], bombaLejos: ['bomba-lejos'] };
// hechos con ElevenLabs para un momento concreto de una historia; cada uno sale de una sola toma
for (const n of ['pared', 'llave', 'portazo', 'farol', 'desvanece', 'arrastre', 'ropa', 'nudillos', 'cerrojo', 'abre', 'reja', 'remo', 'cubierta', 'mecha', 'corre', 'hunde', 'chapuzon', 'remada', 'grupo', 'brocha', 'montacargas', 'escalones', 'vagon', 'postigo', 'procesion', 'manga', 'choque']) GRABADOS[n] = [n];
/** trae las grabaciones; si alguna falla, ese sonido lo hace timbres.js */
const carga = (async () => { const d = new OfflineAudioContext(1, 1, 48000); await Promise.all(Object.entries(GRABADOS).map(async ([k, L]) => { try { reales.set(k, await Promise.all(L.map(async (n) => { const r = await fetch(new URL(`../../assets/sombras/sonidos/${n}.mp3`, import.meta.url)); if (!r.ok) throw Error(n); return d.decodeAudioData(await r.arrayBuffer()); }))); } catch { /* se calcula */ } })); })().catch(() => {});
if (new URL(import.meta.url).search) await carga; // la grabadora (?real) no puede esperar después; la página sí, y arranca sin ellas
const vol = (v) => { const g = c.createGain(); g.gain.value = v; return g; };
const seguro = (fn) => (...a) => { try { if (c) fn(...a); } catch { /* sin sonido */ } };
const guarda = (canales, sr) => { const b = c.createBuffer(canales.length, canales[0].length, sr); canales.forEach((d, i) => b.getChannelData(i).set(d)); return b; };
function bucle(datos, sr, v) { const b = guarda([datos], sr), g = vol(v); for (const [de, pan] of [[0, -0.75], [0.43, 0.75]]) { const s = c.createBufferSource(), p = c.createStereoPanner(); s.buffer = b; s.loop = true; p.pan.value = pan; s.connect(p).connect(g); s.start(0, b.duration * de); } g.connect(sale); return g; }
function eco(largo, brillo) { const k = c.createConvolver(); k.buffer = guarda(T.sala(c.sampleRate, largo, brillo), c.sampleRate); k.connect(sale); return k; }
const MAR = 0.10, VIENTO = 0.10;
export function enciende() {
  try {
    if (!c) {
      c = new AudioContext(); sale = vol(mudo ? 0 : 0.9); const k = c.createDynamicsCompressor(); k.threshold.value = -16; k.ratio.value = 8; sale.connect(k).connect(c.destination);
      cuarto = eco(1.1, 5200); cueva = eco(2.9, 3000); mar = bucle(T.mar(12000), 12000, MAR); viento = bucle(T.viento(8000), 8000, VIENTO); if (!c.startRendering) adelanta();
    }
    if (c.state === 'suspended') c.resume();
  } catch { c = null; }
}
export const calla = (si) => { mudo = si; if (c) sale.gain.setTargetAtTime(si ? 0 : 0.9, c.currentTime, 0.05); };
/** sube o baja el ambiente: 0 silencio, 1 normal */
export const ambiente = seguro((v, tarda = 0.8, agua = v) => { mar.gain.setTargetAtTime(MAR * agua, c.currentTime, tarda); viento.gain.setTargetAtTime(VIENTO * v, c.currentTime, tarda); });

/** igualan el volumen de cada timbre (todos salen con pico 1) */
const NIVEL = { madera: 0.36, puerta: 1, rasca: 0.5, verja: 0.085, cruje: 0.9, casco: 0.95, cerradura: 0.5, campana: 0.95, derrumbe: 0.3, polvo: 0.5, paso: 0.38, gota: 0.15, achica: 0.42, ola: 0.85, fosforo: 0.75, sopla: 0.25, aleteo: 0.5, bomba: 0.5, bombaCerca: 1.2, bombaLejos: 1.2, palmada: 1, aplauso: 0.28, gallo: 0.045, crece: 1.9, vals: 0.16, pared: 1.7, llave: 1.25, portazo: 1.4, farol: 1.1, desvanece: 0.5, arrastre: 1.4, ropa: 0.38, nudillos: 2.2, cerrojo: 1.3, abre: 1.1, reja: 1.5, remo: 1.25, cubierta: 1, mecha: 0.35, corre: 1.55, hunde: 0.55, chapuzon: 2.1, remada: 1.3, grupo: 1.1, brocha: 1.25, montacargas: 0.55, escalones: 2.1, vagon: 0.72, postigo: 1, procesion: 1, manga: 1, choque: 2 };
/** calcula una variante nueva o reutiliza una que no sea la última que sonó */
function saca(nombre, a, sr, variantes) { const R = reales.get(nombre); if (R) { if (R.length === 1) return R[0]; const b = R.splice(Math.random() * (R.length - 1) | 0, 1)[0]; R.push(b); return b; } const clave = nombre + a, L = hechos.get(clave) || []; hechos.set(clave, L); let b; if (L.length < variantes) { const y = T[nombre](sr, ...a); b = guarda(Array.isArray(y) ? y : [y], sr); } else b = L.splice(Math.random() * (L.length - 1) | 0, 1)[0]; L.push(b); return b; }
/** en la página, deja hechos a ratos libres los más pesados, para que ninguno pare la imagen; en los vídeos no hace falta */
function adelanta() { const P = ['ola', 'gallo', 'achica', 'casco', 'madera', 'puerta', 'gota', 'paso']; const libre = window.requestIdleCallback || ((f) => setTimeout(f, 120)), uno = () => { const n = P.shift(); if (!n) return; try { if (!hechos.has(n)) { hechos.set(n, []); saca(n, [], c.sampleRate, 1); } } catch { /* se hará al usarlo */ } libre(uno); }; libre(uno); }
/** toca una de las variantes de un timbre: a = con qué se calcula; en, pan, ritmo; seco, chica y grande = cuánto va directo, a la sala y a la cueva */
function toca(nombre, v, { a = [], en = 0, pan = 0, ritmo = 1, baila = 0.05, seco = 1, chica = 0.35, grande = 0, sr = c.sampleRate, variantes = 4, igual = null, largo = 0 } = {}) {
  const b = igual || saca(nombre, a, sr, variantes), s = c.createBufferSource(), g = vol(v * NIVEL[nombre]), p = c.createStereoPanner(); s.buffer = b; s.playbackRate.value = ritmo * (1 + (Math.random() * 2 - 1) * baila); p.pan.value = pan; s.connect(g).connect(p); for (const [k, d] of [[seco, sale], [chica, cuarto], [grande, cueva]]) if (k) p.connect(vol(k)).connect(d); s.start(c.currentTime + en); if (largo) { const t = c.currentTime + en + largo; g.gain.setValueAtTime(g.gain.value, Math.max(c.currentTime, t - 0.25)); g.gain.linearRampToValueAtTime(0, t); s.stop(t + 0.01); } return b;
}
/** lo grande ocupa toda la tela: la misma toma a los dos lados, con velocidades algo distintas para que se separen */
const ancho = (nombre, v, abre, q) => { const igual = toca(nombre, v, { ...q, pan: -abre, ritmo: 0.98, baila: 0 }); toca(nombre, v, { ...q, igual, pan: abre, ritmo: 1.03, baila: 0 }); };
const lado = (k = 0.25) => (Math.random() * 2 - 1) * k;
/** golpe de nudillos en un casco de hierro hueco */
export const casco = seguro((fuerza = 1) => toca('casco', fuerza, { chica: 0, grande: 0.5 }));
/** golpe en una puerta de madera */
export const puerta = seguro((fuerza = 1) => toca('puerta', fuerza, { chica: 0.6 }));
/** algo enorme que se arrastra y crece mientras la mano se acerca */
export const crece = seguro((largo = 6, fuerza = 0.16) => { ancho('crece', fuerza, 0.6, { a: [largo], sr: 8000, chica: 0, grande: 0.35, variantes: 2 }); });
/** fósforo */
export const fosforo = seguro((fuerza = 1) => toca('fosforo', fuerza, { pan: lado(), chica: 0.2 }));
/** golpe de mar: una ola grande que rompe contra piedra */
export const ola = seguro((fuerza = 1) => { ancho('ola', fuerza, 0.6, { chica: 0, grande: 0.15 }); });
/** hierro que se rasga y cruje, con quejidos que bajan de tono */
export const cruje = seguro((largo = 3, fuerza = 1) => toca('cruje', fuerza, { a: [largo], chica: 0, grande: 0.6, variantes: 2 }));
/** campana lejana */
export const campana = seguro((fuerza = 1) => toca('campana', fuerza, { sr: 12000, baila: 0, pan: 0.2, seco: 0.7, chica: 0, grande: 0.6, variantes: 1 }));
/** un vals de caja de música, lejos */
export const vals = seguro((largo = 12, fuerza = 1) => toca('vals', fuerza, { a: [largo], baila: 0, pan: 0.3, seco: 0.45, chica: 0, grande: 0.75, variantes: 1 }));
/** gozne de hierro que chirría */
export const verja = seguro((largo = 1.6) => toca('verja', 1, { a: [largo], chica: 0.5, variantes: 2 }));
/** algo que hurga en una cerradura */
export const cerradura = seguro(() => toca('cerradura', 1, { chica: 0.4 }));
/** soplo que apaga una llama */
export const sopla = seguro(() => toca('sopla', 1, { pan: lado(), chica: 0.2 }));
/** gallo al amanecer, lejos, y otro que le contesta más lejos aún */
export const gallo = seguro((fuerza = 0.05) => { const f = fuerza / 0.05; toca('gallo', f, { en: 0.4, pan: -0.35, seco: 0.55, chica: 0, grande: 0.75 }); toca('gallo', f * 0.22, { en: 3.1, pan: 0.6, ritmo: 0.9, seco: 0.2, chica: 0, grande: 1.2 }); });
/** piedras que caen: polvo, golpes sordos y retumbo */
export const derrumbe = seguro((fuerza = 1) => { ancho('derrumbe', fuerza, 0.55, { chica: 0, grande: 0.4 }); });
/** polvo y piedrecillas */
export const polvo = seguro((fuerza = 1) => toca('polvo', fuerza, { pan: lado(0.5), chica: 0.2, grande: 0.3 }));
/** madera que cruje bajo peso: con más fuerza, viga más gruesa */
export const madera = seguro((fuerza = 1) => toca('madera', fuerza, { ritmo: 1.14 - 0.16 * fuerza, baila: 0.08, pan: lado(0.4), chica: 0.45, grande: 0.12, variantes: 6 }));
/** gota que cae en agua, en un sitio hueco */
export const gota = seguro((fuerza = 1) => toca('gota', fuerza, { pan: lado(0.5), baila: 0.1, seco: 0.7, chica: 0, grande: 0.9, variantes: 5 }));
/** uñas en la madera */
export const rasca = seguro((fuerza = 1) => toca('rasca', fuerza, { chica: 0.35 }));
/** bombazo: a plena fuerza cae al lado; con menos, enorme y lejano; alto sube el volumen sin acercarlo */
export const bomba = seguro((fuerza = 1, alto = 1) => { const n = fuerza > 0.95 ? 'bombaCerca' : 'bombaLejos', q = { pan: lado(n === 'bombaCerca' ? 0.15 : 0.5), baila: 0.04, chica: 0, grande: 0.12 }; if (reales.has(n)) toca(n, fuerza * alto, q); else toca('bomba', fuerza * alto, q); });
/** pasos sobre losas */
export const pasos = seguro((cuantos = 6, fuerza = 1) => { for (let i = 0; i < cuantos; i++) toca('paso', fuerza * (0.82 + Math.random() * 0.3) * (i % 2 ? 0.9 : 1), { en: Math.max(0, i * 0.62 + (i ? lado(0.028) : 0)), pan: i % 2 ? 0.1 : -0.1, ritmo: i % 2 ? 1.04 : 0.98, chica: 0.35, grande: 0.25, variantes: 7 }); });
/** una palmada, seca y con eco de sala */
export const palma = seguro((fuerza = 1) => toca('palmada', fuerza, { chica: 0.5, grande: 0.45, variantes: 6 }));
/** muchas palmas: crecen, se sostienen y se cortan de golpe */
export const aplauso = seguro((largo = 5, fuerza = 1, sube = 0.35) => {
  const R = reales.get('aplauso'); if (!R) { toca('aplauso', fuerza, { a: [largo, sube], baila: 0, chica: 0.35, grande: 0.12, variantes: 1 }); return; }
  const t = c.currentTime, g = vol(0), crece = Math.max(0.05, largo * sube - 0.9); g.gain.setValueAtTime(0.3 * fuerza * NIVEL.aplauso, t); g.gain.linearRampToValueAtTime(fuerza * NIVEL.aplauso, t + crece); g.gain.setValueAtTime(fuerza * NIVEL.aplauso, t + Math.max(crece, largo)); g.gain.linearRampToValueAtTime(0, t + Math.max(crece, largo) + 0.05);
  for (const [en, v, ritmo] of [[0, 1, 1], [0.7, 0.6, 0.94], [1.3, 0.5, 1.05]]) { if (en >= largo) continue; const s = c.createBufferSource(), k = vol(v); s.buffer = R[0]; s.loop = true; s.loopStart = 1.2; s.loopEnd = 4.6; s.playbackRate.value = ritmo; s.connect(k).connect(g); s.start(t + en, en ? 0.5 : 0); s.stop(t + Math.max(crece, largo) + 0.1); }
  g.connect(sale); g.connect(vol(0.25)).connect(cuarto);
});
/** un golpe de bomba de cadena: hierro, madera y agua que sube */
export const achica = seguro((fuerza = 1) => toca('achica', fuerza, { chica: 0.2, grande: 0.3 }));
/** aleteo */
export const aleteo = seguro((fuerza = 1) => toca('aleteo', fuerza, { pan: lado(0.3), chica: 0.3 }));

// ---------- hechos para un momento: (fuerza, largo) corta la toma con un fundido si la escena acaba antes; sin la grabación suena el timbre más parecido ----------
const hecho = (n, si, q = {}) => seguro((fuerza = 1, largo = 0) => { if (reales.has(n)) toca(n, fuerza, { baila: 0.02, chica: 0.15, ...q, largo }); else si(fuerza); });
/** un puño contra un muro */
export const pared = hecho('pared', puerta);
/** llave en una cerradura grande */
export const llave = hecho('llave', () => cerradura());
/** portazo */
export const portazo = hecho('portazo', puerta);
/** farol que se apoya en piedra */
export const farol = hecho('farol', () => cerradura());
/** ráfaga que se va apagando */
export const desvanece = hecho('desvanece', () => sopla());
/** piedra que arrastra sobre piedra */
export const arrastre = hecho('arrastre', polvo);
/** ropa que se mueve */
export const ropa = hecho('ropa', () => rasca(0.4));
/** varios golpes de nudillos en una puerta */
export const nudillos = hecho('nudillos', puerta);
/** cerrojo de hierro */
export const cerrojo = hecho('cerrojo', () => cerradura());
/** puerta de madera que se abre despacio */
export const abre = hecho('abre', () => verja(1.4));
/** reja de una celda */
export const reja = hecho('reja', () => verja(1.2));
/** remo contra la barca */
export const remo = hecho('remo', madera);
/** muchos marineros andando en cubierta */
export const cubierta = hecho('cubierta', (f) => pasos(9, f));
/** mecha que se apaga entre los dedos */
export const mecha = hecho('mecha', () => fosforo(0.5));
/** carrera sobre madera */
export const corre = hecho('corre', (f) => pasos(4, f));
/** barco que se va al fondo */
export const hunde = hecho('hunde', (f) => cruje(3, f), { grande: 0.2 });
/** alguien que cae al agua */
export const chapuzon = hecho('chapuzon', ola);
/** remos que entran en el agua */
export const remada = hecho('remada', madera);
/** varios hombres andando */
export const grupo = hecho('grupo', (f) => pasos(9, f));
/** un brochazo */
export const brocha = hecho('brocha', () => rasca(0.35), { baila: 0.08 });
/** cadena que sube una carga */
export const montacargas = hecho('montacargas', achica, { grande: 0.15 });
/** pisadas que bajan escalones */
export const escalones = hecho('escalones', (f) => pasos(5, f), { grande: 0.15 });
/** vagón que se acerca por un túnel y crece */
export const vagon = hecho('vagon', achica, { grande: 0.2 });
/** postigo lejano que se cierra: una ventana que se apaga */
export const postigo = hecho('postigo', () => sopla(), { baila: 0.08, grande: 0.25 });
/** mucha gente andando despacio */
export const procesion = hecho('procesion', (f) => pasos(8, f));
/** manga que entra arrastrándose por debajo de una puerta */
export const manga = hecho('manga', () => rasca(0.5));
/** vagón que choca */
export const choque = hecho('choque', casco, { grande: 0.3 });
