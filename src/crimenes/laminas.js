// Ilustraciones y materiales del libro (generados con Gemini y recortados por scripts/crimenes/laminas.py). Aquí solo se cargan; quien pinta los pide por su nombre.
export const FIGURAS = ['cuerda', 'navaja', 'hacha', 'pistola', 'espectro', 'reptil', 'ojo', 'gancho', 'turba', 'florentina', 'pedro', 'petra', 'obrero', 'guardia', 'ella-espalda', 'bombin-espalda', 'gorra-espalda', 'juez1', 'juez2', 'gentio', 'reo1', 'reo2', 'reo3', 'rea1', 'rea2', 'reo4', 'nariz', 'criada', 'gorra26', 'luto26', 'revisor', 'viuda', 'nina', 'mozo1', 'mozo2', 'entierro', 'nube1', 'nube2', 'luna', 'sol', 'arbol', 'molino', 'farola', 'mecido', 'chaqueta', 'silla', 'quinque', 'tranvia', 'coche'];
export const MATERIALES = ['cal', 'piel', 'tablones', 'adoquin', 'sillar', 'teja', 'lana', 'tapiz', 'guardas', 'cantos', 'cartulina', 'cartulina-relieve'];
const sacos = { laminas: new Map(), materiales: new Map() };
const trae = (saco, n) => new Promise((ok) => { const i = new Image(); i.onload = () => { sacos[saco].set(n, i); ok(); }; i.onerror = () => { console.warn('falta la lámina', n); ok(); }; i.src = `./assets/crimenes/${saco}/${n}.webp`; });
export const cargaLaminas = () => Promise.all([...FIGURAS.map((n) => trae('laminas', n)), ...MATERIALES.map((n) => trae('materiales', n))]);
export const lamina = (n) => sacos.laminas.get(n), material = (n) => sacos.materiales.get(n);
