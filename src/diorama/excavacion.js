// Cartagena en febrero de 1990: en un solar del casco viejo aparece el dintel que delata un teatro romano del que nadie sabía nada.
import { monta, luzDe } from './aire.js';
import { materiales, moldesE, PIEZAS, terreno, teatro, plataforma, epocas, hallazgo, barrio, catedral, obra } from './excavacion-obra.js';
import { construir } from './excavacion-escena.js';
import { sonidos } from './excavacion-sonido.js';
import { ficha } from './excavacion-ficha.js';
import * as D from './excavacion-datos.js';
export const luz = luzDe(D.luz, D.SOL, 'dia', [2, 6, 3]);
export const recursos = ['./assets/dioramas/excavacion.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 1990, recursos, levanta: 'Apuntalando las casas del barrio…', materiales, fases: [moldesE, terreno, teatro, plataforma, epocas, hallazgo, barrio, catedral, obra], construir, sonidos, ficha, capa: { texto: 'Levantar el barrio', quita: true }, piezas: PIEZAS });
