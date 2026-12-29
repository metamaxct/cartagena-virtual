// Pantalla encendida mientras se mira una historia: sin tocarla, el móvil y la tableta bajan el brillo y se apagan.
// Usa la Screen Wake Lock API. Si el navegador no la tiene o el ahorro de batería la niega, todo sigue como antes.
const OLVIDO = 30 * 60e3; // media hora sin tocar nada: se suelta, por si se han dejado el aparato encima de la mesa

export function mantiene({ nav = navigator, doc = document, ventana = window, ahora = () => Date.now(), olvido = OLVIDO } = {}) {
  if (!nav.wakeLock) return null;
  let cerrojo = null, pidiendo = false, ultimo = ahora();
  const olvidada = () => ahora() - ultimo > olvido;
  async function pide() {
    if (cerrojo || pidiendo || doc.hidden || olvidada()) return;
    pidiendo = true;
    try {
      const c = cerrojo = await nav.wakeLock.request('screen');
      // El sistema lo suelta solo al cambiar de pestaña o con poca batería.
      c.addEventListener('release', () => { if (cerrojo === c) cerrojo = null; });
    } catch { /* negado: se vuelve a intentar con el siguiente toque */ }
    pidiendo = false;
  }
  const repasa = () => { if (olvidada()) cerrojo?.release(); else pide(); };
  const toca = () => { ultimo = ahora(); pide(); };
  for (const t of ['pointerdown', 'pointerup', 'keydown']) ventana.addEventListener(t, toca, { capture: true, passive: true });
  doc.addEventListener('visibilitychange', () => { if (!doc.hidden) toca(); });
  setInterval(repasa, 20e3)?.unref?.();
  pide();
  return { repasa, get encendida() { return Boolean(cerrojo); } };
}

if (typeof document !== 'undefined') mantiene();
