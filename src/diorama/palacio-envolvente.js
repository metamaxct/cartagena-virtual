// Lo que rodea todo el edificio de un tirón: zócalo rosado, impostas, cornisa de las alas, palmetas y los tramos corrientes de las alas de la plaza.
import { linePath, perfil } from './palacio-kit.js';
import { alt, caras, vanos, envolvente, planta } from './palacio-datos.js';
export function construir({ O, k, fino }) {
  const { poner, tramo, linea } = k, P = envolvente(fino ? 22 : 12), camino = linePath(P, true); camino.forEach((p, i) => { if (i > 0 && i < (fino ? 22 : 12)) { p.hard = false; const a = planta.punta; const d = Math.hypot(p.x - a.x, p.z - a.z); p.nx = (p.x - a.x) / d; p.nz = (p.z - a.z) / d; p.m = 1; } });
  O.sweep('rosada', camino, 0, perfil.zocalo); O.sweep('marmolB', camino, alt.imposta[0], perfil.imposta(alt.imposta[1] - alt.imposta[0], 0.3)); O.sweep('marmolB', camino, alt.imposta2[0], perfil.imposta(alt.imposta2[1] - alt.imposta2[0], 0.24));
  // La cornisa y su friso con canecillos; los tramos de esquina la tapan con la suya, más alta.
  const [y0, y1] = alt.cornisa, h = y1 - y0; O.sweep('marmolB', camino, y0, perfil.cornisa(h, 0.8));
  for (const [n, c] of Object.entries(caras)) { if (n === 'centro' || n.startsWith('chaflan')) continue; O.at(c.x, 0, c.z, c.yaw, () => { const l = c.l / 2; k.canecillos(-l + 0.3, l - 0.3, y0 + h * 0.18, 0.02, { h: h * 0.44, s: 0.5 }); const m = Math.round(c.l / 1.7); for (let i = 0; i < m; i++) poner('p_palmeta', -l + ((i + 0.5) * c.l) / m, y1, 0.5, 0, 0.62); O.box('marmolB', 0, y1, 0.3, c.l, 0.16, 0.7, { bevel: 0.02 }); }); }
  for (const n of ['alaIzq', 'alaDer']) O.at(caras[n].x, 0, caras[n].z, 0, () => vanos[n].normal.forEach((x) => tramo(x, 3.4)));
}
