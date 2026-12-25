// La mañana en la necrópolis: el camino, el entierro de Calena, la comida con los muertos, el lapicida y la pira. Todos son adultos salvo un chico; nadie es un retrato.
import { gentio, ronda, reclina, gestos, grupo, lejania, carro, osc, lin, H } from './aire.js';
import { Fuego, Focos, parpadeo } from './foto-maqueta.js';
import { Humo } from './humo.js';
import { B, SOL, TORRE, VIA, QUEMA, CALENA, LALO, FAMILIA as FA, TALLER, suelo } from './ciega-datos.js';
const { sin, PI } = Math;
export const GOLPE = 1.1;
export async function construir(X) {
  const { A, mats, escena, uT, soltar, avisar, respiro, focos, nivel } = X;
  const LANA = [0xe2d8c0, 0xb99a6c, 0x9a6a48, 0x6f7f6a, 0x7d5a50, 0xcdb68a, 0x5f7484], G = gentio(X, (k, i) => { if (/vierte|corona/.test(k)) return { tela: [0x5a5148, 0x6a5a58, 0x4e4a4a][i % 3], manto: 0x3f3a3a, orla: 0x8a7a60 }; if (/urna/.test(k)) return { tela: 0x5e5650, orla: 0x8a7a60 }; if (/togado/.test(k)) return { tela: 0xe6dfd0, manto: 0xefe9da, orla: 0x7a3a48 }; return { tela: LANA[(i * 3) % 7], manto: LANA[(i * 5 + 2) % 7], orla: 0x8a4a34 }; }, suelo), { pon, anda } = G;
  avisar('Pasan los caminantes…'); await respiro();
  // Caminantes: dos vueltas que usan el camino y la senda de detrás de la torre
  const v1 = ronda([[11.1, -21], [11.1, 23], [9.4, 24.4], [8.6, 22], [9.0, -20], [9.8, -22.4]], suelo, 1.2), v2 = ronda([[13, 22.5], [13, -21.5], [15.2, -22.6], [15.4, -19], [15.4, 21], [14.6, 23.6]], suelo, 1); // por el arcén
  [['porteador', 0, 1.05], ['dama', 21, 0.82], ['p_viejo', 38, 0.6], ['paseante', 55, 0.95], ['p_cantaro', 74, 0.8]].forEach(([k, s, v]) => anda(k, v1, 0.85, s, { falda: /dama|cantaro/.test(k) ? 0.4 : 0.55, brazos: /viejo|cantaro|porteador/.test(k) ? 0 : 0.8 })); [['mercader', 6], ['p_senora', 26], ['p_palio', 38], ['porteador', 52], ['p_chico', 28.6], ['escriba', 71]].forEach(([k, s]) => anda(k, v2, 0.78, s, { brazos: k === 'porteador' ? 0 : 0.7, falda: 0.45 }));
  // Carro de mulas parado a la sombra de la torre
  { const x = 7.4, z = -4.6, g = 0.12, y = suelo(x, z); grupo(mats, escena, (O) => O.at(x, y, z, g, () => { carro(O); for (const [a, b] of [[-0.25, -0.5], [0.24, -0.45], [0, 0.2]]) O.lathe('barro', a, 0.82, b, [[0.1, 0], [0.15, 0.25], [0.12, 0.5], [0.05, 0.6], [0.06, 0.7]], 12, { color: lin(0xbf7a52) }); })); pon('burro', x + 2.05 * sin(g), z + 2.05, g, 'bestia'); pon('w_m_arriero', x - 1.0, z + 2.4, 1.3); }
  // Quienes miran la torre
  pon('escriba', 5.6, 1.5, -H, 'habla'); pon('p_chico', 5.5, 0.4, -H - 0.2); pon('p_viejo', 6.4, -1.4, -H + 0.3);
  // Entierro de Calena
  avisar('Se reúne la familia…'); await respiro(); const [cx, cz] = CALENA; pon('w_n_urna', cx - 1.4, cz - 0.7, H + 0.1, 'reza'); pon('w_n_vierte', cx - 1.3, cz + 1.9, H + 0.55, (a, t) => { const u = 0.5 + 0.5 * osc(t, 0.45); a.anda(0, 0); a.gira('torso', 0.06 + 0.06 * u, 0, 0); a.gira('brazoD', -0.1 * u, 0, 0); a.gira('antebrazoD', 0.35 * u, 0, -0.3 * u); a.gira('cabeza', 0.24, 0, 0); }); pon('p_senora', cx - 1.8, cz - 1.7, H - 0.45, 'reza'); pon('p_senora', cx - 2.7, cz - 0.9, H - 0.2, 'reza'); pon('p_senora', cx - 2.5, cz + 2.7, H + 0.5, 'reza'); pon('mercader', cx - 2.0, cz + 3.6, H + 0.6, 'reza'); pon('flautista', cx - 0.4, cz + 3.4, PI + 0.4, (a, t) => { a.anda(0, 0); a.gira('torso', 0.02, 0.05 * osc(t, 0.8), 0); a.gira('cabeza', 0.03 * osc(t, 1.6), 0.06 * osc(t, 0.4), 0); });
  // La tumba de Lalo
  pon('w_n_corona', LALO[0] - 1.25, LALO[1] + 0.2, H + 0.05, 'reza'); pon('p_viejo', LALO[0] - 1.6, LALO[1] - 1.1, H - 0.4, 'reza');
  // Comida en el recinto familiar
  const { x: fx, z: fz } = FA, y = A.mesa + 0.71, c = (k, i) => G.tono(k + i); [['w_f_comensal', 0.0, 2.2, 0, 0, 1], ['w_f_comensal2', 1.55, 2.2, 0, 1.7, 0], ['w_f_comensal3', 3.0, 0.65, H, 3.1, 1], ['w_f_comensal2', 3.0, -0.9, H, 4.4, 0], ['w_f_comensal', 1.2, -2.4, PI, 5.6, 1], ['w_f_comensal3', -0.3, -2.4, PI, 2.4, 0]].forEach(([k, a, b, g, f, bebe], i) => reclina(X, k, c(k, i), fx + a, y, fz + b, g, f, bebe)); pon('w_f_sirve', fx - 1.6, fz - 0.6, H, 'carga', { y: A.mesa + 0.1 }); pon('dama', fx - 2.7, fz + 1.5, 2.2, 'habla', { y: A.mesa + 0.1 }); pon('perro', fx - 1.1, fz + 0.9, 1.2, 'bestia', { y: A.mesa + 0.1 });
  // El lapicida
  { const [x, z] = TALLER; const s = suelo(x, z); A.O; pon('w_n_graba', x, z, 0.5, gestos.maza(0, GOLPE), { y: s + 0.36 }); grupo(mats, escena, (O) => O.box('canto', x - 0.02, s - 0.1, z - 0.02, 0.62, 0.46, 0.5, { yaw: 0.5, color: lin(0xb3a382), bevel: 0.05 })); pon('p_senora', x + 1.9, z + 0.8, -1.7, 'habla'); }
  // La pira ya consumida, con quienes la cuidan
  const [qx, qy, qz] = A.pira; pon('mercader', qx + 1.0, qz + 2.9, PI + 0.3, 'reza'); pon('w_m_arriero', qx - 1.1, qz + 2.8, PI - 0.4); pon('p_viejo', qx + 2.6, qz + 1.7, PI + 0.9, 'reza');
  const f1 = new Fuego([[qx - 0.3, qy + 0.45, qz, 0.8], [qx + 0.35, qy + 0.4, qz + 0.3, 0.7], [qx + 0.1, qy + 0.5, qz - 0.4, 0.6]], { n: 34 }), h = new Humo(uT, [{ p: [qx, qy + 0.8, qz], h: 6, r: 0.55, fuego: 0.25 }, { p: [CALENA[0] - 0.3, suelo(...CALENA) + 0.2, CALENA[1] - 1.1], h: 1.1, r: 0.05, fuego: 0.1 }], nivel === 'ligera' ? 0.4 : 1); escena.add(f1.m, h.malla); soltar.push(f1, h); const luz = focos.pon(0xff8a3a, 3.2, qx, qy + 1.1, qz, 7);
  G.fin();
  const lejos = lejania(A, escena, mats, { borde: B, y: 0.1, montes: [[-190, 150, 90, 40, 46, 1], [-120, 190, 60, 26, 34, 3], [-60, 240, 70, 30, 40, 5], [230, 120, 120, 60, 60, 2], [260, -120, 140, 80, 66, 4], [40, -330, 260, 70, 52, 6], [-300, -160, 140, 80, 48, 7]], dibuja: (O, M, Fo) => { // la ciudad amurallada, al suroeste
    M.fondoC2 = Fo(0xffffff, { rough: 0.9 }); for (let i = 0; i < 46; i++) { const a = -150 + (i % 23) * 8.4, b = 168 + 18 * Math.floor(i / 23) + 3 * sin(i * 3), h0 = 4 + 3 * ((i * 7) % 5) * 0.5; O.box('fondoC2', a, 0, b, 7.5, h0 + 6 * Math.floor(i / 23), 9, { color: lin([0xd8c8a8, 0xc9b48e, 0xe0d4bc][i % 3], 0.8), skip: 'b' }); O.box('fondoC2', a, h0 + 6 * Math.floor(i / 23), b, 8, 0.9, 9.6, { color: lin(0xa86a48, 0.8), skip: 'b' }); } O.box('fondoC2', -52, 0, 158, 210, 7, 3, { color: lin(0xc2b08c, 0.8) }); for (let i = 0; i < 9; i++) O.box('fondoC2', -152 + i * 25, 0, 157, 6, 10, 6, { color: lin(0xc2b08c, 0.85) });
    O.box('fondoC2', VIA.x, -0.1, 90, 4.4, 0.26, 130, { color: lin(0xb8a88c, 0.85) }); O.box('fondoC2', VIA.x, -0.1, -90, 4.4, 0.26, 130, { color: lin(0xb8a88c, 0.85) }); for (let i = 0; i < 12; i++) O.box('fondoC2', VIA.x + (i % 2 ? 9 : -8), 0, 34 + i * 9, 3, 3 + (i % 3) * 1.6, 3, { color: lin(0xcdbf9f, 0.85) }); } }); soltar.push(lejos);
  return { actualiza(t, c) { lejos.ve(c.position); f1.actualiza(t, 0.75); focos.brilla(luz, parpadeo(t)); } };
}
void Focos; void SOL; void TORRE;
