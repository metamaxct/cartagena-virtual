// Comisaría de la Policía Nacional, institutos y edificios de la Universidad Politécnica (UPCT) que el mapa
// solo traía como cajas genéricas, y los edificios singulares de las calles Juan Fernández y Jabonerías
// (parroquia de San Fulgencio, Centro de Día «Cartagena III» y dos colegios), y de Ángel Bruna y Wssel de
// Guimbarda (Palacio de Justicia, Hogar de la Infancia y un supermercado).
//
// Plantas e ids de OpenStreetMap (los edificios que caen dentro de cada recinto escolar o universitario y no
// tenían modelo propio). El aspecto (colores, plantas, huecos, bandas y remates) se ha tomado de Street View,
// de la vista aérea y de las fotos de Google Maps, solo miradas; ninguna imagen pasa al juego. Medidas a ojo.
// Quedan fuera los edificios del campus de San José y de algunos institutos cuyo uso no se ha podido
// comprobar en la vista aérea.
import * as THREE from '../vendor/three.module.js';
import { box, cap, inset, mesher, noise, quad } from './landmarks-kit.js';
import { addStreetDetail } from './texturas-calles.js';
import { faces, walls } from './bahia-edificios.js';
import { facing, signboard } from './centros-comerciales.js';

const VIDRIO = '#34434c';
const MARCO = '#f3f1ea';
const PERSIANA = '#8b8577';
const TEJA = '#a9573a';

export const EDUCACION_POLICIA = {
  // Comisaría de Policía Nacional (calle Menéndez Pelayo, junto a la rambla de Benipila): bloque de cinco
  // plantas, crema pálido con la fachada de la calle en verde lima con acanaladuras horizontales, zócalo gris,
  // ventanas cuadradas con persiana exterior y el rótulo azul oscuro sobre la entrada. La fachada a la calle
  // es el lado largo del este de la planta (el que va del vértice 2 al 3).
  w342057980: { kind: 'comisaria', h: 15.5, ground: 3.6, floors: 4, street: 2 },
  // UPCT, campus Muralla del Mar. Edificio I+D+i y los dos de Laboratorios de Investigación: volúmenes
  // modernos de paneles grises con bandas corridas de vidrio oscuro.
  w83250586: { kind: 'moderno', h: 9.5, floors: 3 },
  w133150631: { kind: 'moderno', h: 9.5, floors: 3 },
  w133150634: { kind: 'moderno', h: 9.5, floors: 3 },
  // Casa del Estudiante (calle Ángel): ladrillo rojo con ventanas altas de marco blanco y bajo de piedra.
  w226851248: { kind: 'ladrillo', h: 12.5, floors: 4, brick: '#9c4f36', tall: true },
  // UPCT, campus Alfonso XIII (el antiguo cuartel): aularios de dos y tres plantas en blanco con zócalo,
  // impostas y cornisa de ladrillo asalmonado; el ala baja del sur, con cubierta de teja.
  w224276007: { kind: 'campus', h: 9.5, floors: 3 },
  w224276009: { kind: 'campus', h: 9.5, floors: 3 },
  w279399524: { kind: 'campus', h: 6.5, floors: 2 },
  w224276013: { kind: 'campus', h: 6.5, floors: 2, roof: 'teja' },
  w502654053: { kind: 'campus', h: 3.5, floors: 1 },
  // IES Isaac Peral (paseo Alfonso XIII): tres plantas de ladrillo claro con bandas blancas corridas de ventanas.
  w224989637: { kind: 'bandas', h: 10, floors: 3 },
  w224989644: { kind: 'bandas', h: 10, floors: 3 },
  // IES Jiménez de la Espada (paseo Alfonso XIII): edificio racionalista ocre de dos plantas con zócalo
  // rosado y persianas en las ventanas.
  w225751463: { kind: 'racionalista', h: 8.5, floors: 2 },
  w1455802825: { kind: 'racionalista', h: 4.5, floors: 1 },
  // CIFP Carlos III: crema con paños de ladrillo rojo entre las calles de ventanas, cuatro plantas.
  w225751470: { kind: 'cifp', h: 13, floors: 4 },
  // Escuela de Hostelería y Turismo y el CEA (Centro de Educación de Adultos) junto al IES Antonio Arévalo:
  // ladrillo rojo con ventanas en hilera.
  w77213500: { kind: 'ladrillo', h: 10, floors: 3, brick: '#a2583d' },
  w225741933: { kind: 'ladrillo', h: 9.5, floors: 3, brick: '#a2583d' },
  // IES Ben Arabí: pabellones bajos claros con cubierta de teja.
  w224554824: { kind: 'campus', h: 6.5, floors: 2, roof: 'teja', wall: '#efe9dc', trim: '#c9b9a0' },
  // Escuela Técnica de la Sociedad Española de Construcción Naval (calle Real con avenida Pío XII, frente al
  // muro del Arsenal): crema con zócalo alto de mampostería, pilastras, ventanas altas de carpintería verde
  // y cornisa con pretil. Las plantas son las de OSM (building:levels); las alturas, a ojo.
  w1453410054: { kind: 'escuela', h: 11.5, floors: 3 },
  w1453410055: { kind: 'escuela', h: 8, floors: 2 },
  w1453410056: { kind: 'escuela', h: 11.5, floors: 3 },
  // Calle Juan Fernández y calle Jabonerías (mirados en Street View, medidas a ojo):
  // Parroquia de San Fulgencio: nave de una altura enlucida en crema, con zócalo y recercados de ladrillo y
  // frontón con cruz hacia la calle.
  w224024709: { kind: 'parroquia', h: 6.5, floors: 1, calle: 'Calle Juan Fernández' },
  // Centro de Día para personas mayores «Cartagena III»: ladrillo rojo, tres alturas de ventanas y dos
  // hastiales apuntados sobre la entrada.
  w224543053: { kind: 'hastiales', h: 9.5, floors: 3, calle: 'Calle Juan Fernández' },
  // Colegio de la calle Juan Fernández: zócalo alto de mampostería, enlucido rosado y bandas corridas de
  // ventanas con lamas blancas.
  w248271386: { kind: 'lamas', h: 10, floors: 2 },
  // CEIP Hermanos San Isidoro y Santa Florentina (Infantil): galería ocre de una planta con pilares,
  // balaustrada calada y zócalo de mampostería.
  w1455335818: { kind: 'galeria', h: 4.2, floors: 1 },
  // Calle Ángel Bruna, Wssel de Guimbarda y prolongación de Ángel Bruna (Street View y vista aérea):
  // Palacio de Justicia: bloque alto blanco con bandas corridas de vidrio verdoso, zócalo de piedra y los
  // mástiles con banderas en la entrada. OSM no da plantas; se cuentan unas ocho en Street View.
  w48979246: { kind: 'juzgado', h: 27, floors: 8, calle: 'Calle Ángel Bruna' },
  // Hogar de la Infancia: pabellones bajos de ladrillo con tejado de teja.
  w224746947: { kind: 'campus', h: 4.5, floors: 1, roof: 'teja', wall: '#b9784f', trim: '#8f5a3f' },
  w1456297845: { kind: 'campus', h: 7, floors: 2, roof: 'teja', wall: '#b9784f', trim: '#8f5a3f' },
  // Supermercado de la prolongación de Ángel Bruna: nave de chapa clara acanalada con zócalo de ladrillo y
  // franja verde bajo el alero (sin rótulo de marca).
  w221400851: { kind: 'nave', h: 8, floors: 1 },
};

export function educacionBuildings(world) {
  return world.data.buildings.flatMap((b, i) => (EDUCACION_POLICIA[b.id] ? [i] : []));
}

// Una fachada pegada a otro edificio (medianera) no lleva huecos.
function medianera(world, self, f, len) {
  for (const s of [len * 0.3, len * 0.7]) {
    const [x, , z] = f.at(s, 0, 1.2);
    const other = world.buildingAt?.(x, z);
    if (other && other !== self) return true;
  }
  return false;
}

function ventana(m, f, s0, s1, y0, y1, marco = MARCO) {
  box(m, f, s0 - 0.1, s1 + 0.1, y0 - 0.1, y1 + 0.1, 0, 0.05, marco);
  box(m, f, s0, s1, y0, y1, 0, 0.08, VIDRIO);
}

// Calles de ventanas repartidas a lo largo de una fachada.
function calles(len, every, margin = 1) {
  const n = Math.max(1, Math.floor((len - 2 * margin) / every));
  const step = (len - 2 * margin) / n;
  return Array.from({ length: n }, (_, k) => margin + step * (k + 0.5));
}

// Cubierta de teja a cuatro aguas sobre la planta (faldones hasta el anillo interior y cumbrera plana).
function tejado(m, ring, y, rise = 1.8, depth = 3) {
  const inner = inset(ring, depth);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], c = inner[(i + 1) % ring.length], d = inner[i];
    quad(m, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], y + rise, c[1]], [d[0], y + rise, d[1]], TEJA);
  }
  cap(m, inner, y + rise, '#9a4f35');
}

function comisaria(m, world, b, base, spec, group) {
  const ring = b.p;
  const top = base + spec.h + 0.3;
  const CREMA = '#ece8c4';
  const LIMA = '#b9c43f';
  walls(m, ring, base, top, CREMA);
  faces(ring).forEach(({ len, f }, i) => {
    if (len < 1.5) return;
    const street = i === spec.street;
    // Zócalo gris de piedra.
    box(m, f, 0, len, base, base + 1.1, 0, 0.1, '#a7a6a0');
    if (street) {
      // Paño verde lima con acanaladuras cada 0,6 m hasta la tercera planta.
      const limTop = base + spec.ground + 2 * 3;
      box(m, f, 0, len, base + 1.1, limTop, 0, 0.12, LIMA);
      for (let y = base + 1.7; y < limTop; y += 0.6) box(m, f, 0, len, y, y + 0.04, 0.12, 0.13, '#a2ad33');
      // Entrada acristalada retranqueada, cerca del extremo norte, con el rótulo encima.
      const e = Math.min(len - 4, len * 0.22);
      box(m, f, e - 1.6, e + 1.6, base, base + 3.1, -0.02, 0.14, '#2a3238');
      box(m, f, e - 1.4, e + 1.4, base + 0.05, base + 2.9, 0.14, 0.16, '#55707c');
      box(m, f, e - 1.75, e + 1.75, base + 3.1, base + 3.3, 0, 0.5, '#d9d7cf');
      signboard(group, { text: 'COMISARÍA DE POLICÍA', at: f.at(e + 4.2, base + 3.75, 0.17), angle: facing(f.out), width: 7.5, height: 0.7, fg: '#1f2f6b', font: '800' });
    }
    if (medianera(world, b, f, len)) return;
    // Ventanas cuadradas con persiana exterior medio bajada.
    for (const c of calles(len, 3.2, 1.2)) {
      for (let p = 0; p <= spec.floors; p++) {
        const y = base + (p ? spec.ground + (p - 1) * 3 : 0);
        if (!p && street) continue;
        const y0 = y + (p ? 0.9 : 1.3), y1 = y + (p ? 2.3 : 2.7);
        box(m, f, c - 0.75, c + 0.75, y0, y1, 0, 0.13, VIDRIO);
        box(m, f, c - 0.75, c + 0.75, y0 + (y1 - y0) * 0.45, y1, 0, 0.15, PERSIANA);
        for (let s = y0 + (y1 - y0) * 0.45; s < y1; s += 0.12) box(m, f, c - 0.75, c + 0.75, s, s + 0.02, 0.15, 0.16, '#6d685d');
        if (p && !street) box(m, f, c - 0.85, c + 0.85, y0 - 0.12, y0, 0, 0.18, '#d8d5c8');
      }
    }
    // Pretil de remate.
    box(m, f, -0.05, len + 0.05, top - 0.4, top + 0.6, 0, 0.16, street ? '#e3dfba' : CREMA);
  });
  cap(m, ring, top, '#a9a7a0');
  // Mástiles con banderas en el extremo sur (vértice 3, la esquina del sur de la fachada a la calle).
  const s = faces(ring)[spec.street];
  for (let k = 0; k < 3; k++) {
    const [x, , z] = s.f.at(s.len - 1.2 - k * 1.1, 0, 1.6);
    box(m, { at: (u, y, t) => [x + u, y, z + t] }, -0.04, 0.04, base, base + 8.5, -0.04, 0.04, '#d7d9db');
    const flag = ['#c60b1e', '#c60b1e', '#1d3f94'][k];
    box(m, { at: (u, y, t) => [x + s.f.along[0] * u, y, z + s.f.along[1] * u] }, 0.05, 1.3, base + 7.4, base + 8.3, 0, 0.02, flag);
    if (k < 2) box(m, { at: (u, y, t) => [x + s.f.along[0] * u, y, z + s.f.along[1] * u] }, 0.05, 1.3, base + 7.7, base + 8.0, 0.02, 0.03, '#ffc400');
  }
  return top;
}

function moderno(m, world, b, base, spec) {
  const ring = b.p, top = base + spec.h;
  walls(m, ring, base, top, '#a3a6a6');
  for (const { len, f } of faces(ring)) {
    if (len < 2 || medianera(world, b, f, len)) continue;
    const storey = spec.h / spec.floors;
    for (let p = 0; p < spec.floors; p++) {
      const y = base + p * storey;
      box(m, f, 0.6, len - 0.6, y + 0.9, y + storey - 0.5, 0, 0.08, '#2c3940');
      for (let s = 0.6; s < len - 0.6; s += 1.5) box(m, f, s, s + 0.07, y + 0.9, y + storey - 0.5, 0, 0.11, '#c4c7c7');
      box(m, f, 0, len, y + storey - 0.5, y + storey, 0, 0.14, '#b8bbbb');
    }
    box(m, f, -0.1, len + 0.1, top - 0.2, top + 0.7, 0, 0.18, '#8e9292');
  }
  cap(m, ring, top, '#9a9d9c');
  return top;
}

function ladrillo(m, world, b, base, spec) {
  const ring = b.p, top = base + spec.h;
  const storey = (spec.h - 0.8) / spec.floors;
  walls(m, ring, base, top, spec.brick);
  for (const { len, f } of faces(ring)) {
    if (len < 2) continue;
    box(m, f, 0, len, base, base + 1, 0, 0.1, '#c3bba9');
    if (medianera(world, b, f, len)) continue;
    for (const c of calles(len, spec.tall ? 2.4 : 2.8)) {
      for (let p = 0; p < spec.floors; p++) {
        const y = base + 0.3 + p * storey;
        if (spec.tall) ventana(m, f, c - 0.55, c + 0.55, y + 0.8, y + storey - 0.4);
        else ventana(m, f, c - 0.9, c + 0.9, y + 1, y + storey - 0.6);
      }
    }
    for (let p = 1; p < spec.floors; p++) box(m, f, 0, len, base + 0.3 + p * storey - 0.15, base + 0.3 + p * storey, 0, 0.12, '#e7e2d6');
    box(m, f, -0.1, len + 0.1, top - 0.5, top + 0.4, 0, 0.18, '#e7e2d6');
  }
  cap(m, ring, top, '#a8a49b');
  return top;
}

function campus(m, world, b, base, spec) {
  const ring = b.p, wall = spec.wall ?? '#f2efe8', trim = spec.trim ?? '#c9805f';
  const top = base + spec.h + (spec.roof ? -1.2 : 0);
  const storey = (top - base - 0.5) / spec.floors;
  walls(m, ring, base, top, wall);
  for (const { len, f } of faces(ring)) {
    if (len < 2) continue;
    box(m, f, 0, len, base, base + 0.9, 0, 0.1, trim);
    if (medianera(world, b, f, len)) continue;
    for (const c of calles(len, 3)) {
      for (let p = 0; p < spec.floors; p++) {
        const y = base + 0.5 + p * storey;
        ventana(m, f, c - 0.6, c + 0.6, y + 0.8, y + storey - 0.5, '#ffffff');
      }
    }
    for (let p = 1; p < spec.floors; p++) box(m, f, 0, len, base + 0.5 + p * storey - 0.2, base + 0.5 + p * storey, 0, 0.1, trim);
    if (!spec.roof) box(m, f, -0.12, len + 0.12, top - 0.45, top + 0.35, 0, 0.2, trim);
    else box(m, f, -0.3, len + 0.3, top - 0.18, top, 0, 0.35, wall);
  }
  if (spec.roof) tejado(m, ring, top, 1.6, 3);
  else cap(m, ring, top, '#b3aca1');
  return top;
}

function bandas(m, world, b, base, spec) {
  const ring = b.p, top = base + spec.h;
  const storey = (spec.h - 0.6) / spec.floors;
  walls(m, ring, base, top, '#cf9877');
  for (const { len, f } of faces(ring)) {
    if (len < 2 || medianera(world, b, f, len)) continue;
    for (let p = 0; p < spec.floors; p++) {
      const y = base + 0.3 + p * storey;
      // Banda blanca de hormigón con la hilera de ventanas.
      box(m, f, 0.5, len - 0.5, y + 0.75, y + storey - 0.35, 0, 0.1, '#f1efe9');
      for (const c of calles(len, 2.2, 0.8)) box(m, f, c - 0.85, c + 0.85, y + 0.95, y + storey - 0.55, 0.1, 0.14, VIDRIO);
    }
    box(m, f, -0.1, len + 0.1, top - 0.3, top + 0.5, 0, 0.15, '#efe9df');
  }
  cap(m, ring, top, '#a8a49b');
  return top;
}

function racionalista(m, world, b, base, spec) {
  const ring = b.p, top = base + spec.h;
  const storey = (spec.h - 1) / spec.floors;
  walls(m, ring, base, top, '#dcc496');
  for (const { len, f } of faces(ring)) {
    if (len < 2) continue;
    box(m, f, 0, len, base, base + 1.2, 0, 0.12, '#cf9c8e');
    if (medianera(world, b, f, len)) continue;
    for (const c of calles(len, 3.1)) {
      for (let p = 0; p < spec.floors; p++) {
        const y = base + 0.6 + p * storey;
        box(m, f, c - 0.65, c + 0.65, y + 0.9, y + storey - 0.5, 0, 0.1, VIDRIO);
        box(m, f, c - 0.65, c + 0.65, y + storey - 1.1, y + storey - 0.5, 0, 0.13, '#d6d0c0');
        box(m, f, c - 0.8, c + 0.8, y + 0.78, y + 0.9, 0, 0.16, '#efe6d2');
      }
    }
    box(m, f, -0.12, len + 0.12, top - 0.5, top + 0.35, 0, 0.2, '#e9dcc0');
  }
  cap(m, ring, top, '#b0a898');
  return top;
}

function cifp(m, world, b, base, spec) {
  const ring = b.p, top = base + spec.h;
  const storey = (spec.h - 0.8) / spec.floors;
  walls(m, ring, base, top, '#eadcbd');
  for (const { len, f } of faces(ring)) {
    if (len < 2 || medianera(world, b, f, len)) continue;
    const cs = calles(len, 3.4, 0.8);
    const step = cs.length > 1 ? cs[1] - cs[0] : len;
    cs.forEach((c, k) => {
      // Paños de ladrillo rojo cada dos calles, de arriba abajo.
      if (k % 2 === 1) box(m, f, c - step / 2 + 0.2, c + step / 2 - 0.2, base + 1, top - 0.6, 0, 0.1, '#a3503a');
      for (let p = 0; p < spec.floors; p++) {
        const y = base + 0.4 + p * storey;
        ventana(m, f, c - 1, c + 1, y + 0.9, y + storey - 0.6, '#ffffff');
      }
    });
    box(m, f, -0.1, len + 0.1, top - 0.4, top + 0.4, 0, 0.16, '#efe5cc');
  }
  cap(m, ring, top, '#aaa59b');
  return top;
}

// Zócalo de mampostería: hiladas de piedras de largo y tono distintos, con la junta clara entre ellas.
function mamposteria(m, f, len, y0, y1) {
  box(m, f, 0, len, y0, y1, 0, 0.1, '#bdb2a0');
  let row = 0;
  for (let y = y0 + 0.04; y < y1 - 0.08; y += 0.34, row++) {
    let s = 0.05 + (row % 2) * 0.22;
    while (s < len - 0.1) {
      const w = 0.35 + 0.45 * noise(s * 3.1 + row, y * 7.3);
      const e = Math.min(len - 0.05, s + w);
      const n = noise(s * 5.7, row * 1.9);
      const tone = ['#8f8574', '#a69a83', '#7e7566', '#b0a48c', '#978b76'][Math.floor(n * 5) % 5];
      box(m, f, s, e - 0.04, y, Math.min(y1 - 0.04, y + 0.3), 0.1, 0.15 + 0.03 * n, tone);
      s = e;
    }
  }
  box(m, f, -0.05, len + 0.05, y1 - 0.06, y1 + 0.08, 0, 0.2, '#d8d1c2');
}

function escuela(m, world, b, base, spec) {
  const ring = b.p, top = base + spec.h;
  const CREMA = '#ece3cf', PILASTRA = '#f5efe2', CARPINTERIA = '#3e5b47';
  const plinth = base + 1.5;
  const storey = (spec.h - 2.3) / spec.floors;
  walls(m, ring, base, top, CREMA);
  for (const { len, f } of faces(ring)) {
    if (len < 1.5) continue;
    mamposteria(m, f, len, base, plinth);
    if (medianera(world, b, f, len)) {
      box(m, f, -0.05, len + 0.05, top - 0.5, top + 0.5, 0, 0.12, CREMA);
      continue;
    }
    const cs = calles(len, 3.6, 1.1);
    const step = cs.length > 1 ? cs[1] - cs[0] : len;
    for (const c of [...cs.map((v) => v - step / 2), cs.at(-1) + step / 2]) {
      if (c < 0.3 || c > len - 0.3) continue;
      box(m, f, c - 0.3, c + 0.3, plinth, top - 0.7, 0, 0.14, PILASTRA);
    }
    for (const c of cs) {
      for (let p = 0; p < spec.floors; p++) {
        const y = plinth + 0.2 + p * storey;
        const y0 = y + (p ? 0.6 : 0.3), y1 = y + storey - 0.45;
        // Recerco claro, vidrio, carpintería verde con travesaño y montante, y alféizar.
        box(m, f, c - 0.78, c + 0.78, y0 - 0.12, y1 + 0.15, 0, 0.06, PILASTRA);
        box(m, f, c - 0.62, c + 0.62, y0, y1, 0, 0.08, VIDRIO);
        box(m, f, c - 0.62, c + 0.62, y1 - 0.55, y1 - 0.49, 0.08, 0.11, CARPINTERIA);
        box(m, f, c - 0.03, c + 0.03, y0, y1, 0.08, 0.11, CARPINTERIA);
        for (const e of [-0.62, 0.58]) box(m, f, c + e, c + e + 0.04, y0, y1, 0.08, 0.11, CARPINTERIA);
        box(m, f, c - 0.8, c + 0.8, y0 - 0.16, y0 - 0.04, 0, 0.18, '#d9d0bd');
      }
    }
    for (let p = 1; p < spec.floors; p++) box(m, f, 0, len, plinth + 0.2 + p * storey - 0.12, plinth + 0.2 + p * storey + 0.02, 0, 0.16, PILASTRA);
    // Cornisa volada y pretil.
    box(m, f, -0.15, len + 0.15, top - 0.75, top - 0.5, 0, 0.32, '#dcd3c0');
    box(m, f, -0.05, len + 0.05, top - 0.5, top + 0.55, 0, 0.14, CREMA);
    box(m, f, -0.1, len + 0.1, top + 0.55, top + 0.65, 0, 0.18, '#d6cdb9');
  }
  cap(m, ring, top, '#a9a397');
  return top;
}

// La fachada de la calle: la cara más cercana a la calle `name` (o a cualquier calzada si no se da).
function fachadaCalle(world, ring, name) {
  const segments = name ? world.data.roads.filter((r) => r.n === name).flatMap((r) => r.p.slice(1).map((b, i) => [r.p[i], b])) : [];
  const distance = (x, z) => segments.length
    ? Math.min(...segments.map(([a, b]) => {
      const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz;
      const t = l ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l)) : 0;
      return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
    }))
    : world.nearestRoad?.(x, z, 2)?.d ?? Infinity;
  let best = null;
  for (const face of faces(ring)) {
    if (face.len < 4) continue;
    const [x, , z] = face.f.at(face.len / 2, 0, 3);
    const d = distance(x, z);
    if (!best || d < best.d) best = { ...face, d };
  }
  return best;
}

function parroquia(m, world, b, base, spec) {
  const ring = b.p, top = base + spec.h;
  const CREMA = '#e8dcc2', LADRILLO = '#a8573c';
  walls(m, ring, base, top, CREMA);
  for (const { len, f } of faces(ring)) {
    if (len < 1.2) continue;
    box(m, f, 0, len, base, base + 0.9, 0, 0.08, LADRILLO);
    box(m, f, -0.05, len + 0.05, top - 0.35, top, 0, 0.12, LADRILLO);
    if (len < 5 || medianera(world, b, f, len)) continue;
    for (const c of calles(len, 6, 1.5)) {
      box(m, f, c - 0.75, c + 0.75, base + 1.6, base + 3.4, 0, 0.06, LADRILLO);
      box(m, f, c - 0.55, c + 0.55, base + 1.75, base + 3.25, 0, 0.09, '#d9d3c4');
      for (let k = -2; k <= 2; k++) box(m, f, c + k * 0.22 - 0.02, c + k * 0.22 + 0.02, base + 1.75, base + 3.25, 0.09, 0.12, '#4b4a46');
    }
  }
  cap(m, ring, top, '#b9ad98');
  // Frontón hacia la calle con recerco de ladrillo, óculo y cruz.
  const front = fachadaCalle(world, ring, spec.calle);
  if (front) {
    const { len, f } = front, w = Math.min(14, len * 0.8), s0 = (len - w) / 2, s1 = s0 + w, rise = 3.2;
    const at = (s, y, t = 0) => f.at(s, y, t);
    quad(m, at(s0, top), at(s1, top), at((s0 + s1) / 2, top + rise), at((s0 + s1) / 2, top + rise), CREMA);
    for (const [a, c] of [[s0, (s0 + s1) / 2], [(s0 + s1) / 2, s1]]) {
      const ya = a === s0 ? top : top + rise, yc = c === s1 ? top : top + rise;
      quad(m, at(a, ya, 0.02), at(c, yc, 0.02), at(c, yc + 0.35, 0.02), at(a, ya + 0.35, 0.02), LADRILLO);
    }
    for (const s of [s0, s1]) box(m, f, s - 0.4, s + 0.4, base, top, 0, 0.1, LADRILLO);
    const mid = (s0 + s1) / 2;
    box(m, f, mid - 0.6, mid + 0.6, top + 0.6, top + 1.8, 0, 0.08, '#6f5a4a');
    box(m, f, mid - 0.09, mid + 0.09, top + rise + 0.3, top + rise + 2.0, 0, 0.18, '#3f3b36');
    box(m, f, mid - 0.55, mid + 0.55, top + rise + 1.3, top + rise + 1.48, 0, 0.18, '#3f3b36');
    box(m, f, mid - 1.1, mid + 1.1, base, base + 3.2, 0, 0.12, '#5b4535');
  }
  return top;
}

function hastiales(m, world, b, base, spec) {
  const ring = b.p, top = base + spec.h, BRICK = '#a5573f';
  const storey = (spec.h - 0.6) / spec.floors;
  walls(m, ring, base, top, BRICK);
  for (const { len, f } of faces(ring)) {
    if (len < 2) continue;
    box(m, f, 0, len, base, base + 0.6, 0, 0.1, '#8d4a36');
    box(m, f, -0.05, len + 0.05, top - 0.3, top, 0, 0.12, '#93503a');
    if (medianera(world, b, f, len)) continue;
    for (const c of calles(len, 3.2, 1.2)) {
      for (let p = 0; p < spec.floors; p++) {
        const y = base + 0.6 + p * storey;
        ventana(m, f, c - 0.45, c + 0.45, y + 0.8, y + storey - 0.5, '#e9e4d9');
      }
    }
  }
  cap(m, ring, top, '#a39d92');
  const front = fachadaCalle(world, ring, spec.calle);
  if (front) {
    const { len, f } = front, w = Math.min(7, len / 3), mid = len / 2;
    for (const c of [mid - w * 0.55, mid + w * 0.55]) {
      const a = c - w / 2, e = c + w / 2, rise = w * 0.75;
      quad(m, f.at(a, top, 0.15), f.at(e, top, 0.15), f.at(c, top + rise, 0.15), f.at(c, top + rise, 0.15), BRICK);
      box(m, f, a, e, base, top, 0, 0.15, BRICK);
      for (let p = 1; p < spec.floors; p++) {
        const y0 = base + 0.6 + p * storey + 0.6, y1 = base + 0.6 + (p + 1) * storey - 0.4;
        for (const d of [-0.75, 0.75]) {
          box(m, f, c + d - 0.45, c + d + 0.45, y0 - 0.1, y1 + 0.1, 0.15, 0.2, '#e9e4d9');
          box(m, f, c + d - 0.35, c + d + 0.35, y0, y1, 0.15, 0.23, VIDRIO);
        }
      }
    }
    box(m, f, mid - 1.6, mid + 1.6, base, base + 2.8, 0.05, 0.2, '#2f2a27');
  }
  return top;
}

function lamas(m, world, b, base, spec) {
  const ring = b.p, top = base + spec.h, ROSA = '#c58a7d', BLANCO = '#efede6';
  const plinth = base + 1.9, storey = (spec.h - 2.4) / spec.floors;
  walls(m, ring, base, top, ROSA);
  for (const { len, f } of faces(ring)) {
    if (len < 1.5) continue;
    mamposteria(m, f, len, base, plinth);
    box(m, f, -0.05, len + 0.05, top - 0.4, top, 0, 0.12, '#b77b6f');
    if (len < 4 || medianera(world, b, f, len)) continue;
    for (let p = 0; p < spec.floors; p++) {
      const y0 = plinth + 0.5 + p * storey, y1 = y0 + storey - 1.1;
      for (const c of calles(len, 2.2, 0.8)) {
        box(m, f, c - 0.95, c + 0.95, y0, y1, 0, 0.07, BLANCO);
        for (let y = y0 + 0.12; y < y1 - 0.05; y += 0.16) box(m, f, c - 0.9, c + 0.9, y, y + 0.05, 0.07, 0.12, '#d6d3ca');
      }
    }
  }
  cap(m, ring, top, '#a9a397');
  return top;
}

function galeria(m, world, b, base, spec) {
  const ring = b.p, top = base + spec.h, OCRE = '#d6b475', CLARO = '#ead7a8';
  const plinth = base + 1.2;
  walls(m, ring, base, top, OCRE);
  for (const { len, f } of faces(ring)) {
    if (len < 1.5) continue;
    mamposteria(m, f, len, base, plinth);
    if (medianera(world, b, f, len)) continue;
    const cs = calles(len, 3.1, 0.2);
    const step = cs.length > 1 ? cs[1] - cs[0] : len;
    // Hueco de la galería, pilares con capitel, imposta y antepecho calado.
    box(m, f, 0.2, len - 0.2, plinth, top - 1.1, -0.6, 0.02, '#6d5f4c');
    for (const c of [...cs.map((v) => v - step / 2), cs.at(-1) + step / 2]) {
      if (c < 0 || c > len) continue;
      box(m, f, c - 0.32, c + 0.32, plinth, top - 1.1, 0, 0.3, OCRE);
      box(m, f, c - 0.45, c + 0.45, top - 1.35, top - 1.1, 0, 0.38, CLARO);
    }
    box(m, f, -0.05, len + 0.05, top - 1.1, top - 0.85, 0, 0.35, CLARO);
    for (const c of cs) {
      box(m, f, c - step / 2 + 0.4, c + step / 2 - 0.4, top - 0.8, top - 0.15, 0.1, 0.2, CLARO);
      for (const d of [-0.6, 0, 0.6]) box(m, f, c + d - 0.18, c + d + 0.18, top - 0.72, top - 0.23, 0.2, 0.26, '#c9a463');
    }
    box(m, f, -0.1, len + 0.1, top - 0.15, top + 0.05, 0, 0.32, CLARO);
  }
  cap(m, ring, top, '#a9a397');
  return top;
}

function juzgado(m, world, b, base, spec) {
  const ring = b.p, top = base + spec.h, BLANCO = '#ecebe6', CRISTAL = '#6f8a86';
  const plinth = base + 1.4, storey = (spec.h - 2.2) / spec.floors;
  walls(m, ring, base, top, BLANCO);
  for (const { len, f } of faces(ring)) {
    if (len < 1.5) continue;
    box(m, f, 0, len, base, plinth, 0, 0.12, '#a69d8c');
    if (len < 5 || medianera(world, b, f, len)) continue;
    // Bandas corridas de vidrio con montantes y antepechos blancos.
    for (let p = 0; p < spec.floors; p++) {
      const y0 = plinth + 0.3 + p * storey + 0.85, y1 = plinth + 0.3 + (p + 1) * storey - 0.2;
      box(m, f, 0.6, len - 0.6, y0, y1, 0, 0.06, CRISTAL);
      for (let s = 0.6; s <= len - 0.6; s += 1.6) box(m, f, s - 0.05, s + 0.05, y0, y1, 0.06, 0.1, '#d9dbd6');
    }
    box(m, f, -0.1, len + 0.1, top - 0.6, top, 0, 0.18, '#dcdbd5');
  }
  cap(m, ring, top, '#a9a7a0');
  const front = fachadaCalle(world, ring, spec.calle);
  if (front) {
    const { len, f } = front, mid = len / 2;
    box(m, f, mid - 2.5, mid + 2.5, base, plinth + 2.6, 0.05, 0.25, '#3d4a4a');
    for (let k = 0; k < 3; k++) {
      const s = mid + 4 + k * 1.2;
      box(m, f, s - 0.04, s + 0.04, base, base + 8.5, 1.4, 1.48, '#d7d9db');
      const flag = ['#c60b1e', '#8f1f3a', '#1d3f94'][k];
      box(m, f, s + 0.05, s + 1.3, base + 7.4, base + 8.3, 1.42, 1.45, flag);
      if (k === 0) box(m, f, s + 0.05, s + 1.3, base + 7.7, base + 8.0, 1.45, 1.46, '#ffc400');
    }
  }
  return top;
}

function nave(m, world, b, base, spec) {
  const ring = b.p, top = base + spec.h, CHAPA = '#dcdedb';
  walls(m, ring, base, top, CHAPA);
  for (const { len, f } of faces(ring)) {
    if (len < 1.5) continue;
    box(m, f, 0, len, base, base + 1.2, 0, 0.12, '#a5674c');
    for (let s = 0.4; s < len - 0.2; s += 0.6) box(m, f, s - 0.06, s + 0.06, base + 1.2, top - 1.1, 0, 0.06, '#c8cbc8');
    box(m, f, -0.05, len + 0.05, top - 1.1, top - 0.35, 0, 0.1, '#3c8a3a');
    box(m, f, -0.1, len + 0.1, top - 0.35, top, 0, 0.16, '#eef0ee');
  }
  cap(m, ring, top, '#b8bab6');
  return top;
}

export function buildEducacionPolicia(world) {
  const m = mesher(2);
  const group = new THREE.Group();
  group.name = 'Comisaría, institutos y universidad';
  let count = 0;
  for (const b of world.data.buildings) {
    const spec = EDUCACION_POLICIA[b.id];
    if (!spec) continue;
    count++;
    const base = Math.min(...b.p.map(([x, z]) => world.heightAt(x, z))) - 0.3;
    ({ comisaria, moderno, ladrillo, campus, bandas, racionalista, cifp, escuela, parroquia, hastiales, lamas, galeria, juzgado, nave })[spec.kind](m, world, b, base, spec, group);
  }
  const material = addStreetDetail(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { floor: 0.6 });
  const mesh = new THREE.Mesh(m.geometry(), material);
  mesh.name = 'Comisaría, institutos y universidad';
  group.add(mesh);
  group.userData.count = count;
  return group;
}
