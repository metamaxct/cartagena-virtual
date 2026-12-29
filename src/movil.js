// Móvil y tableta: pantalla completa al empezar a jugar, el menú ☰ con lo que antes ocupaba la pantalla y el aviso de atasco.
const EMPIEZAN = '#play, #resume, #open-target, #quick-tour, #sea-start, #intro-flight, .challenge-start';
const CLAVE = 'cv-completa';

export function creaAtasco({ espera = 2.2, dura = 8 } = {}) {
  let quieto = 0, queda = 0;
  /** true mientras conviene ofrecer «Recolocar»: se pide marcha y el coche no se mueve. */
  return (dt, { pide = 0, velocidad = 0, conduce = false }) => {
    if (!conduce || Math.abs(velocidad) > 3) { quieto = queda = 0; return false; }
    quieto = Math.abs(pide) > 0.3 && Math.abs(velocidad) < 0.8 ? quieto + dt : Math.max(0, quieto - dt);
    if (quieto > espera) queda = dura; else queda = Math.max(0, queda - dt);
    return queda > 0;
  };
}

export function creaMovil({ recoloca, enseña, doc = document, ventana = globalThis }) {
  const el = (id) => doc.getElementById(id), raiz = doc.documentElement, dedo = ventana.matchMedia('(pointer: coarse)');
  let atasco = creaAtasco();
  const menu = el('menu-movil'), completa = el('completa'), atascado = el('atascado'), panel = el('options'), tarjeta = () => el('aqui');
  const pide = raiz.requestFullscreen ?? raiz.webkitRequestFullscreen, llena = () => doc.fullscreenElement ?? doc.webkitFullscreenElement;
  const suelta = ['standalone', 'fullscreen'].some((m) => ventana.matchMedia(`(display-mode: ${m})`).matches) || ventana.navigator.standalone === true;
  let quiere = true; try { quiere = localStorage.getItem(CLAVE) !== 'no'; } catch { /* sin almacenamiento */ }
  const guarda = (v) => { quiere = v; try { localStorage.setItem(CLAVE, v ? 'si' : 'no'); } catch { /* sin almacenamiento */ } };

  function repasa() { completa.hidden = !pide || suelta || !quiere || Boolean(llena()); }
  // Hay que pedirla dentro del propio toque: después el navegador la niega. Algunos la niegan siempre y se juega igual.
  async function entra() {
    if (!pide || suelta || llena()) return;
    try { await pide.call(raiz, { navigationUI: 'hide' }); } catch { /* se queda el botón ⛶ */ }
    repasa();
  }
  doc.addEventListener('click', (e) => { if (dedo.matches && quiere && e.target.closest?.(EMPIEZAN)) entra(); }, true);
  completa.onclick = entra;
  for (const t of ['fullscreenchange', 'webkitfullscreenchange']) doc.addEventListener(t, repasa);
  // En Explorar, salir a propósito se recuerda; volver a entrar, también.
  el('fullscreen').addEventListener('click', () => { guarda(!llena()); repasa(); }, true);
  el('sin-barras').hidden = !dedo.matches || Boolean(pide) || suelta;

  const copias = [...panel.querySelectorAll('[data-pulsa]')];
  function copia() {
    for (const b of copias) {
      const o = el(b.dataset.pulsa);
      b.hidden = o.hidden || (o.id === 'boat-reset' && doc.body.dataset.mode !== 'lancha');
      b.textContent = b.dataset.texto ?? (b.dataset.antes ?? '') + o.textContent.replace(/ \([A-Z]\)$/, '').replace('📻 ', '');
    }
  }
  const cierra = () => panel.open && el('return-game').click();
  menu.onclick = () => { copia(); el('explore').click(); panel.scrollTop = 0; };
  panel.addEventListener('click', (e) => {
    const b = e.target.closest('.a-mano button'); if (!b) return;
    if (b.dataset.vehicle) return void setTimeout(cierra);
    if ('recoloca' in b.dataset) { cierra(); recoloca(); return; }
    if ('ensena' in b.dataset) { cierra(); enseña(); return; }
    el(b.dataset.pulsa).click(); copia();
    if (['tesla-fly', 'boat-reset'].includes(b.dataset.pulsa)) cierra();
  });
  atascado.onclick = () => { recoloca(); atasco = creaAtasco(); atascado.hidden = true; };

  // La etiqueta del lugar se abre al tocarla y se recoge al tocar fuera o al cambiar de lugar.
  const recoge = () => tarjeta()?.classList.remove('abierta');
  doc.addEventListener('click', (e) => {
    const t = e.target.closest?.('#aqui');
    if (t && !t.classList.contains('abierta')) { if (dedo.matches && doc.body.classList.contains('simple')) { e.preventDefault(); e.stopPropagation(); t.classList.add('abierta'); } }
  }, true);
  doc.addEventListener('pointerdown', (e) => { if (!e.target.closest?.('#aqui')) recoge(); }, true);

  let oculta, lugar = '';
  new ventana.MutationObserver(() => {
    if (!el('street').textContent) return;
    doc.body.classList.add('calle-nueva'); clearTimeout(oculta);
    oculta = setTimeout(() => doc.body.classList.remove('calle-nueva'), 3500);
  }).observe(el('street'), { childList: true, characterData: true, subtree: true });

  repasa();
  let jugado = 0;
  function paso(dt, estado) {
    if (!dedo.matches) return;
    if (jugado < 7) { if (!doc.querySelector('dialog[open]') && (jugado += dt) >= 7) doc.body.classList.add('creditos-vistos'); }
    const t = tarjeta(), nombre = t && !t.hidden ? t.querySelector('b')?.textContent ?? '' : '';
    if (nombre !== lugar) { lugar = nombre; recoge(); }
    const ver = atasco(dt, estado); if (atascado.hidden === ver) atascado.hidden = !ver;
  }
  return { paso, entra };
}
