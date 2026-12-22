// Tallas del paquete palacio-adornos: material, distancias (m) a las que bajan de detalle y radio de cada una.
// Se esculpen en scripts/escultura/palacio-adornos.mjs; todas miran a +Z con la espalda en z = 0.
const t = (d1, d2, radio) => ['tallaMarmol', [d1, d2], { radio }];
export const TALLAS = {
  p_clave: t(11, 32, 1), p_cartela: t(13, 36, 1.3), p_capitelp: t(11, 32, 1), p_concha: t(18, 48, 2), p_venera: t(16, 44, 1.2), p_ojo: t(18, 48, 1.4), p_escudo: t(24, 60, 2.7), p_consola: t(12, 34, 1.4), p_voluta: t(20, 50, 2.6), p_hojas: t(12, 34, 1.3), p_marcoreloj: t(24, 60, 1.9), p_corona: t(14, 40, 1.1), p_guirnalda: t(12, 34, 1), p_florero: t(13, 36, 1.2), p_minerva: t(18, 46, 1.2), capitel: t(12, 34, 1.3),
};
