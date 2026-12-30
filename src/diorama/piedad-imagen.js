// provisional
import * as T from '../../vendor/three.module.js';
import { materialImagen } from './imagen-material.js';
import { COLOR_SOCORRO } from './socorro-imagen-datos.js';
export async function imagen({ im, tallas, soltar }) { const mat = materialImagen('soledad', COLOR_SOCORRO.soledad), m = new T.Mesh(tallas.get('s_soledad')[0], mat); soltar.push(mat); im.add(m); }
