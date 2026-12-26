// Talla las piezas de un diorama y las guarda en assets/dioramas/<diorama>.bin.gz
//   node scripts/escultura/hacer.mjs foro            (o teatro, termas) todo (lo que ya esté en .talla no se repite)
//   node scripts/escultura/hacer.mjs foro capitel    sólo esas piezas, sobre el paquete anterior
//   node scripts/escultura/hacer.mjs foro --todo     todo de nuevo
import fs from 'node:fs';
import os from 'node:os';
import { gzipSync } from 'node:zlib';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { Pack } from './taller.mjs';
import { carveFigure } from './tallar.mjs';
import { crowd, players, statues } from './reparto.mjs';
import { ornaments, carveOrnament } from './ornamento.mjs';
const root = new URL('../../', import.meta.url), cache = new URL('.talla/', root);
import { people, cast, marbles, animals, reliefs, carveBeast, carveRelief } from './foro.mjs';
import { bathers, bathing, goddess, baths, carveBath } from './termas.mjs';
const paquetes = {
  teatro: [...Object.keys(players), ...Object.keys(crowd).map((k) => 'c_' + k), ...Object.keys(statues).map((k) => 'e_' + k), ...ornaments],
  foro: [...Object.keys(cast), 'flautista', 'paseante', 'dama', 'aguador', 'vendedor', ...Object.keys(people).map((k) => 'p_' + k), 'c_togado', 'c_manto', 'c_anciano', 'e_musa', 'e_togado', ...Object.keys(marbles).map((k) => 'm_' + k), ...animals, ...reliefs, 'capitel', 'roleo', 'cipres', 'olivo', 'mata'],
  termas: [...Object.keys(bathing), ...Object.keys(bathers), ...Object.keys(goddess), ...baths, 'vendedor', 'aguador', 'porteador', 'paseante', 'dama', 'mercader', 'escriba', 'burro', 'perro', 'p_palio', 'p_obrero', 'p_senora', 'p_viejo', 'c_joven', 'c_manto', 'c_anciano', 'paloma', 'capitel', 'cipres', 'olivo', 'mata'],
};
// Los paquetes del Palacio traen sus propios trabajos: cada módulo exporta `trabajos = { nombre: () => pieza }`.
const propios = { asamblea: './asamblea.mjs', 'palacio-adornos': './palacio-adornos.mjs', 'palacio-figuras': './palacio-figuras.mjs', muralla: './muralla.mjs', puerto: './puerto.mjs', alcazaba: './alcazaba.mjs', puertas: './puertas.mjs', encuentro: './encuentro.mjs', casas: './casas.mjs', mayor: './mayor.mjs', hotel: './hotel.mjs', verano: './verano.mjs', fiesta: './fiesta.mjs', concierto: './concierto.mjs', visita: './visita.mjs', guerra: './guerra.mjs', arsenal: './arsenal.mjs', escipion: './escipion.mjs', castillitos: './castillitos.mjs', anfiteatro: './anfiteatro.mjs', fortuna: './fortuna.mjs', minas: './minas.mjs', canton: './canton.mjs', peral: './peral.mjs', molinete: './molinete.mjs', refugio: './refugio.mjs', estacion: './estacion.mjs', cabo: './cabo.mjs', marmenor: './marmenor.mjs', socorro: './socorro.mjs', sanpedro: './sanpedro.mjs', resucitado: './resucitado.mjs', ciega: './ciega.mjs', bizantina: './bizantina.mjs', catedral: './catedral.mjs', marina: './marina.mjs', galeras: './galeras.mjs', pecio: './pecio.mjs', lucia: './lucia.mjs', plazas: './plazas.mjs', campo: './campo.mjs', alfonsi: './alfonsi.mjs', refineria: './refineria.mjs', aviones: './aviones.mjs', peste: './peste.mjs', excavacion: './excavacion.mjs', salazones: './salazones.mjs' }, cualEs = isMainThread ? process.argv[2] : workerData;
// Piezas comunes que además lleva un paquete propio.
const comunes = { asamblea: ['s_hombre', 's_joven', 's_viejo', 's_senora', 's_senoraB', 's_brazos', 's_bolsillos', 's_gorro', 's_abuela', 's_nino', 's_senora_brazos', 'w_camiseta', 'w_vestido', 'w_polo', 'w_mochila', 'w_abuela', 'w_nino', 'w_nina', 'w_ella_movil', 'w_sentado', 'w_sentada', 'e_musa', 'p_hojas', 'p_cartela', 'perro', 'paloma'], salazones: ['w_z_anfora', 'w_z_cuenta', 'w_z_cose', 'w_z_oficial', 'w_z_cesta', 'w_z_lleva', 'p_viejo', 'p_chico', 'p_senora', 'mercader', 'burro', 'perro', 'd_gato', 'gaviota', 'olivo'], excavacion: ['w_g_viejo', 'w_g_senora', 'w_g_senora_rebeca', 'perro', 'gaviota'], peste: ['cipres', 'w_l_soldado', 'w_l_arcabucero', 'w_l_capitan', 'w_l_regidor', 'w_l_marinero', 'w_j_fraile', 'w_j_fraile_sirve', 'w_j_convalece', 'burro', 'perro', 'gaviota'], aviones: ['gaviota'], refineria: ['w_c_maquinista', 'w_c_engrasa', 'w_c_telefono', 'w_g_mono', 'w_g_cubo', 'w_g_pescador', 'w_g_tiende', 'w_g_remero', 'w_g_viejo', 'w_g_viejo_banco', 'w_g_senora', 'w_g_senora_rebeca', 'w_g_senora_mayor', 'w_g_nino', 'q_redero', 'q_senora_teje', 'l_verano', 'l_nina', 'l_nino', 'perro', 'gaviota'], alfonsi: ['burro', 'perro', 'gaviota'], plazas: ['w_camiseta', 'w_polo', 'w_movil', 'w_mochila', 'w_vestido', 'w_ella_movil', 'w_abuela', 'w_nino', 'w_nina', 'w_sentado', 'w_sentada', 'w_guia', 'v_foto2', 'v_senor', 'v_dama', 'v_dama2', 'v_dama_sombrilla', 'v_canotier', 'v_bombin', 'v_nino', 'v_mujer', 'v_obrero', 'v_guardia', 'v_florista', 'w_j_fraile', 'w_j_mujer', 'w_g_viejo', 'w_g_pana', 'w_g_senora', 'w_m_arriero', 'burro', 'perro', 'paloma', 'c_togado', 'paseante', 'dama', 'mercader', 'aguador'], campo: ['burro', 'perro', 'paloma', 'olivo', 'j_huertana', 'j_mozo_carro', 'j_nino', 'w_m_arriero', 'w_g_viejo', 'w_g_pana', 'w_g_nino', 'q_cargador', 'w_v_cantaro'], lucia: ['q_cargador', 'q_capataz', 'q_torno', 'q_calafate', 'q_redero', 'q_senora_teje', 'q_senora_pescado', 'q_marinero', 'q_carretero', 'q_tendero', 'j_fogonero', 'j_mozo_carro', 'j_nino', 'w_g_viejo_banco', 'burro', 'perro', 'gaviota'], pecio: ['g_buzo', 'g_buza', 'g_foto', 'g_mojarra', 'g_borda', 'n_patron', 'n_marinero', 'n_manos'], galeras: ['w_j_mujer', 'w_j_fraile', 'w_a_forzado', 'w_a_forzado_carga', 'w_a_forzado_cesta', 'burro', 'perro', 'gaviota'], marina: ['w_a_soldado', 'w_a_oficial', 'w_a_ingeniero', 'w_a_oficialillo', 'w_a_maestro', 'w_a_marinero', 'w_a_mirando', 'w_a_sobrestante', 'burro', 'perro', 'gaviota'], catedral: ['y_dama', 'y_dama2', 'y_charla', 'y_vara', 'j_viajero', 'j_viajera', 'j_viajera2', 'j_abuelo', 'j_nino', 'j_huertana', 'w_g_viejo', 'w_g_senora_abrigo', 'w_g_senora', 'w_g_nino', 'w_g_pala', 'w_g_pana', 'w_guia', 'w_camiseta', 'w_vestido', 'w_polo', 'w_movil', 'w_mochila', 'w_nino', 'w_abuela', 'w_sentado', 'w_sentada', 'v_foto2', 'paloma'], bizantina: ['p_senora', 'p_viejo', 'p_chico', 'p_palio', 'burro', 'perro', 'd_gallina', 'd_gato'], ciega: ['w_f_comensal', 'w_f_comensal2', 'w_f_comensal3', 'w_f_sirve', 'w_m_arriero', 'mercader', 'escriba', 'dama', 'paseante', 'p_senora', 'p_viejo', 'p_chico', 'p_palio', 'p_cantaro', 'flautista', 'porteador', 'burro', 'perro', 'olivo', 'cipres'], marmenor: ['w_g_pescador', 'w_g_tiende', 'w_g_remero', 'w_g_viejo', 'w_g_viejo_banco', 'w_g_senora_mayor', 'q_redero', 'q_senora_teje'], canton: ['burro', 'perro'], molinete: ['burro', 'perro'], minas: ['burro', 'p_viejo', 'porteador', 'escriba', 'aguador'], fortuna: ['c_togado', 'c_manto', 'c_matrona', 'c_joven', 'c_anciano', 'citarista', 'flautista', 'escriba', 'camilo', 'vendedor', 'aguador', 'porteador', 'paseante', 'dama', 'p_senora', 'p_viejo', 'p_chico', 'p_cantaro', 'burro', 'perro', 'olivo'], anfiteatro: ['toro', 'perro', 'vendedor', 'aguador', 'acomodador', 'paseante', 'dama', 'porteador', 'lictor', 'p_senora', 'p_viejo', 'p_chico', 'cipres', 'olivo'], escipion: ['burro'], mayor: ['paloma'], casas: ['burro', 'perro', 'paloma', 'olivo', 'mata'], puertas: ['burro', 'perro', 'paloma'], muralla: ['burro', 'perro', 'paloma', 'aguador', 'porteador', 'mercader', 'escriba', 'vendedor', 'p_cantaro', 'p_obrero', 'p_viejo', 'p_senora', 'p_palio', 'p_chico', 'cipres', 'olivo', 'mata', 'z_jarra', 'z_ropa'], puerto: ['burro', 'perro', 'paloma', 'mercader', 'escriba', 'vendedor', 'p_cantaro', 'p_obrero', 'p_viejo', 'p_senora', 'p_palio', 'cipres', 'olivo', 'mata'], alcazaba: ['burro', 'perro', 'paloma', 'cipres', 'olivo', 'mata'] };
const trabajos = propios[cualEs] ? (await import(propios[cualEs])).trabajos : null; if (trabajos) paquetes[cualEs] = [...Object.keys(trabajos), ...(comunes[cualEs] || [])];
const hilos = Number(process.env.TALLA_HILOS) || Math.max(1, os.cpus().length - 2);
const V8 = await import('node:v8');
if (isMainThread) {
  fs.mkdirSync(cache, { recursive: true }); fs.mkdirSync(new URL('assets/dioramas/', root), { recursive: true });
  const [cual, ...asked] = process.argv.slice(2), jobs = paquetes[cual]; if (!jobs) throw Error('Diorama: ' + Object.keys(paquetes).join(', '));
  const todo = jobs.filter((n) => asked.includes('--todo') || asked.includes(n) || !fs.existsSync(new URL(n, cache))), t0 = Date.now();
  await Promise.all(Array.from({ length: Math.min(todo.length, hilos) }, () => new Promise((done, fail) => {
    const w = new Worker(new URL(import.meta.url), { workerData: cual }), next = () => { const n = todo.shift(); if (n) w.postMessage(n); else { w.terminate(); done(); } };
    w.on('message', next); w.on('error', fail); next();
  })));
  const P = new Pack(); let tris = 0;
  for (const n of jobs) { const r = V8.deserialize(fs.readFileSync(new URL(n, cache))); r.lods.forEach((g, i) => { P.mesh(n, i, g, r.joints ? { joints: r.joints } : {}); if (!i) tris += g.index.length / 3; }); }
  const z = gzipSync(P.buffer(), { level: 9 }); fs.writeFileSync(new URL('assets/dioramas/' + cual + '.bin.gz', root), z);
  console.log(jobs.length, 'piezas', tris, 'triángulos', (P.size / 1e6).toFixed(2), 'MB,', (z.length / 1e6).toFixed(2), 'comprimido', ((Date.now() - t0) / 1000).toFixed(0), 's');
} else parentPort.on('message', (n) => {
  const r = trabajos?.[n] ? trabajos[n]() : baths.includes(n) ? carveBath(n) // las piezas de las termas llevan prefijo: la caché va sólo por nombre
    : n.startsWith('b_') ? carveFigure(bathers[n], [5200, 3200, 480, 1200, [1500, 260]], 0.0085)
    : n.startsWith('t_') ? carveFigure(bathing[n], [8200, 5000, 850, 2200, [1800, 280]], 0.0075)
    : n.startsWith('g_') ? carveFigure(goddess[n], [9000, 5000, 900, 5200, [2400, 420]])
    : ornaments.includes(n) ? carveOrnament(n)
    : reliefs.includes(n) ? carveRelief(n) : animals.includes(n) ? carveBeast(n)
    : n.startsWith('p_') ? carveFigure(people[n.slice(2)], [5200, 3200, 480, 1500, [1500, 260]], 0.009)
    : n.startsWith('m_') ? carveFigure(marbles[n.slice(2)], [7600, 4600, 850, 1500, [1700, 260]])
    : n.startsWith('c_') ? carveFigure(crowd[n.slice(2)], [4400, 3400, 480, 1000, [1300, 190]])
    : n.startsWith('e_') ? carveFigure(statues[n.slice(2)], [6000, 3000, 500, 2500, [1500, 260]], 0.009)
    : carveFigure(cast[n] || players[n], [7600, 5000, 850, 2200, [1700, 260]]);
  // El mallado final cabe de sobra en 16 bits.
  fs.writeFileSync(new URL(n, cache), V8.serialize(r)); parentPort.postMessage(n);
});
