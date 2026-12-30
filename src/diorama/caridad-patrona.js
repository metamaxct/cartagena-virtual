// La Patrona en su hornacina, vista desde la puerta: el grupo de la Piedad de láminas propias, con la túnica encarnada y el manto azul, delante de la cruz con su paño blanco.
import * as T from '../../vendor/three.module.js';
import { cuelga } from './tallas-tripo.js';
import { materialTalla, mapaDe } from './talla-textura.js';
import { tubo } from './puerto-barcos.js';
import { NAVE, UMBRAL } from './socorro-datos.js';
const { sin, cos, PI } = Math, TAU = 2 * PI;
export async function patrona({ escena, tallas, nivel, soltar, obra }) {
  const g = new T.Group(); g.position.set(0, 2.72 + UMBRAL, NAVE.altar - 0.28); g.scale.setScalar(1.02); escena.add(g);
  await Promise.all([['i_patrona', 'tripo-patrona'], ['i_patronacara', 'tripo-patrona-cara'], ['i_patronacristo', 'tripo-patrona-cristo']].map(async ([n, l]) => { const mapa = await mapaDe(`./assets/dioramas/${l}.webp`), mat = materialTalla(mapa, { cuello: -9, env: 0.4, deFrente: true, mate: 0.6, key: 'talla_patrona' }); soltar.push(mapa, mat); cuelga(g, tallas.get(n), mat, nivel); }));
  obra((O) => {
    // Cruz oscura con cantoneras de oro
    O.box('madera', 0, 0, -0.42, 0.13, 2.62, 0.09, { bevel: 0.012, skip: 'b' }); O.box('madera', 0, 2.02, -0.42, 1.36, 0.13, 0.09, { bevel: 0.012, skip: '' }); for (const [x, y, w, h] of [[0, 2.56, 0.2, 0.12], [-0.68, 1.99, 0.12, 0.2], [0.68, 1.99, 0.12, 0.2]]) O.box('doradoS', x, y, -0.42, w, h, 0.13, { bevel: 0.03, skip: '' });
    // Paño blanco: pasa sobre los brazos y cae a los dos lados
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const X = (e) => s * (0.17 + 0.042 * e), Z = (e) => -0.36 + 0.018 * sin(e * 2.1), a = s > 0 ? i : i + 1, b = s > 0 ? i + 1 : i, y = 2.17, f = (e) => 1.12 - 0.05 * sin((e / 9) * PI); O.quad('blancoM', [X(a), f(a), Z(a)], [X(b), f(b), Z(b)], [X(b), y, Z(b) - 0.02], [X(a), y, Z(a) - 0.02], 1.3); }
    // Nimbo grande de rayos
    const c = [0.05, 1.36, -0.3]; for (const r of [0.27, 0.33]) tubo(O, 'doradoS', Array.from({ length: 29 }, (_, i) => [c[0] + r * cos((i / 28) * TAU), c[1] + r * sin((i / 28) * TAU), c[2]]), 0.014, 5); for (let i = 0; i < 36; i++) { const a = (i / 36) * TAU, r = i % 2 ? 0.43 : 0.52; tubo(O, 'doradoS', [[c[0] + 0.3 * cos(a), c[1] + 0.3 * sin(a), c[2]], [c[0] + r * cos(a), c[1] + r * sin(a), c[2] - 0.02]], (t) => 0.014 * (1 - 0.7 * t), 5); }
  }, g);
}
