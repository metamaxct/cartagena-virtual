// Trasera del Teatro Romano: el solar excavado detrás de la escena, donde estaba el pórtico (porticus post
// scaenam). Hoy es un rectángulo de tierra con matorral, cercado, con la cimentación de casas posteriores en
// retícula de muros bajos a los lados y, en medio, el arranque del pórtico: estilóbato con basas y fustes
// rotos. Disposición tomada de la vista aérea de Google Maps (solo mirada); medidas y alturas aproximadas.
// Todo va en el sistema de la escena: s a lo largo del frente, t (= d) hacia el fondo, alejándose del graderío.
import * as THREE from '../vendor/three.module.js';
import { box, frame, lathe, mesher, noise, quad } from './landmarks-kit.js';
import { THEATRE } from './theatre.js';

// Rectángulo del solar en el sistema de la escena (la escena acaba en t = 14,1).
export const EXCAVACION = { s0: -22, s1: 30, t0: 16.5, t1: 46 };
const PASEO = 14.3; // pasarela entre el muro de la escena y el solar

const ux = Math.sin(THEATRE.facing), uz = Math.cos(THEATRE.facing);
export const F = frame([THEATRE.x, THEATRE.z], [Math.cos(THEATRE.facing), -Math.sin(THEATRE.facing)], [-ux, -uz]);

const TIERRA = ['#b49572', '#a98a68', '#bc9f7c', '#a28362'];
const MURO = ['#b8a587', '#a89676', '#c2b192', '#9f8d70'];
const SILLAR = '#cbbb9c';
const BARANDA = '#3b3f42';
const VERDE = ['#5d6e3c', '#6b7a45', '#55663a'];

// Punto del sistema local en planta.
const xz = (s, t) => { const p = F.at(s, 0, t); return [p[0], p[2]]; };

export function inExcavacion(x, z) {
  const dx = x - THEATRE.x, dz = z - THEATRE.z;
  const s = dx * F.along[0] + dz * F.along[1];
  const t = dx * F.out[0] + dz * F.out[1];
  return s >= EXCAVACION.s0 - 1 && s <= EXCAVACION.s1 + 1 && t >= PASEO - 0.2 && t <= EXCAVACION.t1 + 1;
}

export function buildTeatroExcavaciones(world) {
  const m = mesher(1.5);
  const ground = mesher(1.5);
  const y = (s, t) => world.heightAt(...xz(s, t));
  const { s0, s1, t0, t1 } = EXCAVACION;

  // Tierra del solar, con manchas de tono y una senda más clara en diagonal.
  const STEP = 2;
  for (let s = s0; s < s1 - 0.01; s += STEP) {
    for (let t = t0; t < t1 - 0.01; t += STEP) {
      const sa = Math.min(s1, s + STEP), ta = Math.min(t1, t + STEP);
      const path = Math.abs((s + STEP / 2 - 4) - (t + STEP / 2 - t0) * 0.45) < 1.6;
      const col = path ? '#cdb592' : TIERRA[Math.floor(noise(s * 0.37, t * 0.29) * TIERRA.length)];
      const at = (a, b) => F.at(a, y(a, b) + 0.12, b);
      quad(ground, at(s, t), at(sa, t), at(sa, ta), at(s, ta), col);
    }
  }

  // Pasarela de losas junto al muro de la escena y baranda de hierro sobre el solar.
  for (let s = s0; s < s1 - 0.01; s += 2) {
    const sa = Math.min(s1, s + 2);
    const ya = y(s, PASEO), yb = y(sa, PASEO);
    const top = Math.max(ya, yb) + 0.35;
    box(m, F, s, sa, Math.min(ya, yb) - 0.4, top, PASEO, t0 - 0.05, '#d8cdb6');
  }
  const rail = (sa, ta, sb, tb) => {
    const len = Math.hypot(sb - sa, tb - ta);
    const n = Math.max(1, Math.round(len / 2));
    for (let i = 0; i <= n; i++) {
      const s = sa + ((sb - sa) * i) / n, t = ta + ((tb - ta) * i) / n;
      const yy = y(s, t) + 0.35;
      box(m, F, s - 0.04, s + 0.04, yy, yy + 1.05, t - 0.04, t + 0.04, BARANDA);
      if (i < n) {
        const s2 = sa + ((sb - sa) * (i + 1)) / n, t2 = ta + ((tb - ta) * (i + 1)) / n;
        const y2 = y(s2, t2) + 0.35;
        for (const h of [0.5, 1.02]) {
          quad(m, F.at(s, yy + h, t), F.at(s2, y2 + h, t2), F.at(s2, y2 + h + 0.05, t2), F.at(s, yy + h + 0.05, t), BARANDA);
        }
      }
    }
  };
  rail(s0, t0, s1, t0);

  // Cerca del resto del perímetro: murete de mampostería con verja.
  const cerca = (sa, ta, sb, tb) => {
    const len = Math.hypot(sb - sa, tb - ta);
    const n = Math.max(1, Math.round(len / 2));
    for (let i = 0; i < n; i++) {
      const a = [sa + ((sb - sa) * i) / n, ta + ((tb - ta) * i) / n];
      const b = [sa + ((sb - sa) * (i + 1)) / n, ta + ((tb - ta) * (i + 1)) / n];
      const ya = y(...a), yb = y(...b);
      const lo = Math.min(ya, yb) - 0.4, hi = Math.max(ya, yb) + 0.7;
      const P = (p, h, off) => F.at(p[0] + (sa === sb ? off : 0), h, p[1] + (ta === tb ? off : 0));
      for (const off of [-0.25, 0.25]) quad(m, P(a, lo, off), P(b, lo, off), P(b, hi, off), P(a, hi, off), '#b7a98e');
      quad(m, P(a, hi, -0.25), P(b, hi, -0.25), P(b, hi, 0.25), P(a, hi, 0.25), '#cfc3aa');
    }
    rail(sa, ta, sb, tb);
  };
  cerca(s0, t0, s0, t1);
  cerca(s1, t0, s1, t1);
  cerca(s0, t1, s1, t1);

  // Retícula de cimientos a los lados: estancias de unos 3,5 x 4 m con muros de 0,6 m y alturas desiguales.
  const muro = (sa, sb, ta, tb, k) => {
    const h = 0.25 + noise(sa * 1.3 + k, ta * 0.7) * 1.1;
    if (h < 0.35) return; // tramo perdido
    const base = Math.min(y(sa, ta), y(sb, tb)) - 0.3;
    const top = Math.max(y(sa, ta), y(sb, tb)) + 0.12 + h;
    box(m, F, sa, sb, base, top, ta, tb, MURO[Math.floor(noise(sb, tb * 1.7) * MURO.length)]);
  };
  for (const [a, b] of [[s0 + 1, -8], [18, s1 - 1]]) {
    for (let s = a; s <= b + 0.01; s += 3.5) {
      for (let t = t0 + 1.5; t < t1 - 1.5; t += 4) muro(s - 0.3, s + 0.3, t, Math.min(t1 - 1.5, t + 4), 1);
    }
    for (let t = t0 + 1.5; t <= t1 - 1.5; t += 4) {
      for (let s = a; s < b - 0.01; s += 3.5) muro(s + 0.3, Math.min(b, s + 3.5) - 0.3, t - 0.3, t + 0.3, 2);
    }
  }

  // Pórtico tras la escena: estilóbato corrido con basas cada 2,9 m y fustes rotos; un segundo alineamiento
  // más al fondo, peor conservado, y el muro de cierre del pórtico junto al borde norte.
  const COLUMNA = '#d9d0bd';
  const BRECHA = '#a9786a';
  for (const [t, from, to, keep] of [[20.5, -6, 16.5, 1], [28, -5, 15.5, 0.55]]) {
    for (let s = from; s < to - 0.01; s += 2) {
      const sa = Math.min(to, s + 2);
      if (keep < 1 && noise(s, t) > keep) continue;
      const base = Math.min(y(s, t), y(sa, t)) - 0.3;
      box(m, F, s, sa, base, Math.max(y(s, t), y(sa, t)) + 0.55, t - 0.8, t + 0.8, SILLAR);
    }
    for (let s = from + 1; s < to - 0.5; s += 2.9) {
      if (keep < 1 && noise(s * 2, t) > keep) continue;
      const top = Math.max(y(s - 1, t), y(s + 1, t)) + 0.55;
      const [x, z] = xz(s, t);
      lathe(m, x, z, [[0.62, top], [0.62, top + 0.2], [0.5, top + 0.28], [0.52, top + 0.38], [0.42, top + 0.45], [0, top + 0.45]], 10, COLUMNA);
      const stub = noise(s * 3.1, t * 0.7) * 2.6;
      if (stub > 0.6) lathe(m, x, z, [[0.4, top + 0.45], [0.38, top + 0.5 + stub], [0, top + 0.5 + stub]], 10, BRECHA);
    }
  }
  for (let s = -8; s < 19.9; s += 2) {
    const sa = s + 2;
    const t = t1 - 3;
    const h = 0.3 + noise(s, 9.1) * 0.9;
    box(m, F, s, sa, Math.min(y(s, t), y(sa, t)) - 0.3, Math.max(y(s, t), y(sa, t)) + 0.12 + h, t - 0.45, t + 0.45, MURO[1]);
  }
  // Tambores de columna y sillares sueltos, tumbados en filas junto al estilóbato.
  for (let i = 0; i < 9; i++) {
    const s = -4 + i * 2.4, t = 24;
    const yy = y(s, t) + 0.12;
    if (i % 3 === 2) box(m, F, s - 0.6, s + 0.6, yy, yy + 0.55, t - 0.4, t + 0.4, SILLAR);
    else box(m, F, s - 0.7, s + 0.7, yy, yy + 0.7, t - 0.35, t + 0.35, i % 2 ? BRECHA : COLUMNA);
  }

  // Matorral bajo esparcido por el solar.
  for (let i = 0; i < 40; i++) {
    const s = -7 + noise(i, 3.3) * 24, t = t0 + 1 + noise(i, 7.7) * (t1 - t0 - 2);
    if (Math.abs(t - 20.5) < 1.2 || Math.abs(t - 28) < 1.2) continue;
    const r = 0.5 + noise(i, 1.1) * 0.9;
    const yy = y(s, t) + 0.1;
    const col = VERDE[i % VERDE.length];
    const top = F.at(s, yy + r * 1.3, t);
    const ring = Array.from({ length: 5 }, (_, k) => F.at(s + Math.cos(k * 1.2566) * r, yy + r * 0.5, t + Math.sin(k * 1.2566) * r));
    for (let k = 0; k < 5; k++) {
      const a = ring[k], b = ring[(k + 1) % 5];
      m.tri(a, b, top, col);
      m.tri(b, a, F.at(s, yy, t), col);
    }
  }

  // El coche no entra en el solar: obstáculos a lo largo de la cerca (la pasarela sigue siendo de peatones).
  for (const [sa, ta, sb, tb] of [[s0, t0, s0, t1], [s1, t0, s1, t1], [s0, t1, s1, t1]]) {
    const len = Math.hypot(sb - sa, tb - ta);
    for (let d = 0; d <= len; d += 2) world.addObstacle(...xz(sa + ((sb - sa) * d) / len, ta + ((tb - ta) * d) / len), 1);
  }

  const group = new THREE.Group();
  group.name = 'Excavaciones tras la escena del Teatro Romano';
  const solid = new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  solid.name = 'Pórtico y cimientos tras la escena';
  const earth = new THREE.Mesh(ground.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  earth.name = 'Tierra del solar excavado';
  group.add(earth, solid);
  group.userData.triangles = m.triangles() + ground.triangles();
  return group;
}
