// Idioma del teatro y del paseo: español salvo que se pida inglés (enlace con ?l=en, botón o el idioma elegido en el menú del juego).
const CLAVE = 'cartagena-misterio-idioma', vale = (l) => l === 'es' || l === 'en';
const lee = (k) => { try { return localStorage.getItem(k); } catch { return null; } }, guarda = (l) => { try { localStorage.setItem(CLAVE, l); } catch { /* solo esta página */ } };
export function idioma() { const q = new URLSearchParams(location.search).get('l'); if (vale(q)) { guarda(q); return q; } const m = lee(CLAVE); return vale(m) ? m : lee('guia-idioma') === 'en' ? 'en' : 'es'; }
export function cambia(l) { guarda(l); const u = new URL(location.href); u.searchParams.set('l', l); location.href = u; }
