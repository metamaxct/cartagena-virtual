// Todo el inglés del libro. PAPEL: lo que se repite en varios casos (lengüetas, etiquetas).
import { romero, borja, sanjulian, sanroque } from './a.js';
import { descargador, piedra, habaneros, chipe, aljorra } from './b.js';
import { pan, copas, portman } from './c.js';
export const CASOS = { romero, borja, sanjulian, sanroque, descargador, piedra, habaneros, pan, chipe, aljorra, copas, portman };
export const PAPEL = { ABRIR: 'OPEN', '← ABRIR': '← OPEN', 'ABRIR →': 'OPEN →', TIRAR: 'PULL', 'TIRAR →': 'PULL →', 'NO TIRAR': 'DO NOT PULL', LEVANTAR: 'LIFT', LLAMAR: 'KNOCK', DESLIZAR: 'SLIDE', '← DESLIZAR': '← SLIDE', 'DESLIZAR →': 'SLIDE →', FORENSE: 'FORENSIC', 'LA PRENSA': 'THE PRESS' };
