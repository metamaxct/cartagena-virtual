// Grabadora del teatro de sombras. La inyecta scripts/sombras/videos.py en sombras.html: la obra es la misma, pero el reloj lo lleva el número de cuadro.
(() => {
  const lim = (v, a, b) => Math.min(b, Math.max(a, v)), suave = (u) => { const x = lim(u, 0, 1); return x * x * (3 - 2 * x); };
  const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode(...u8.subarray(i, i + 32768)); return btoa(s); };
  let T = 0, mudo = true, ruidos = [], voces = [], amb = [1], golpes = 0;
  // sonido.js y la voz están sustituidos: en vez de sonar, apuntan cuándo
  window.anota = (nombre, args) => { if (nombre === 'casco') golpes++; if (nombre === 'ambiente') amb = args; if (!mudo) ruidos.push({ t: T, nombre, args }); };
  HTMLMediaElement.prototype.play = function () { if (!mudo) voces.push({ t: T, id: this.src.split('/').pop().slice(0, 2) }); return Promise.resolve(); };

  window.graba = async (o) => {
    const { ancho, alto, fps, fotos = null } = o, S = window.sombras, { e, f, h, taller } = S, tela = document.querySelector('#tela'), $ = (s) => document.querySelector(s), alta = alto > ancho, dt = 1 / fps; S.avanza(0);
    if (tela.width !== ancho || tela.height !== alto) throw Error(`la tela mide ${tela.width}×${tela.height}`);
    // ---------- rótulos ----------
    const mesa = new OffscreenCanvas(ancho, alto), x = mesa.getContext('2d', { alpha: false }), u = Math.min(ancho, alto) / 1080, X = ancho / 2 / u, H = alto / u;
    const letra = (tam, fu = 'Georgia', peso = 'bold') => { x.font = `${peso} ${tam * u}px "${fu}"`; }, sombra = (n) => { x.shadowColor = n ? '#000000d8' : 'transparent'; x.shadowBlur = n * u; x.shadowOffsetY = n ? 3 * u : 0; }, pinta = (s, cx, y, color) => { x.fillStyle = color; x.fillText(s, cx * u, y * u); };
    const cabe = (s, tam, max, fu, peso) => { letra(tam, fu, peso); while (x.measureText(s).width > max * u && tam > 20) letra(--tam, fu, peso); return tam; }, marca = (y, al = X) => { x.letterSpacing = `${5 * u}px`; letra(29); pinta('TEATRO DE SOMBRAS', al, y, '#f0c987'); x.letterSpacing = '0px'; };
    const velo = (y0, y1, a0, a1) => { const g = x.createLinearGradient(0, y0 * u, 0, y1 * u); g.addColorStop(0, `rgba(4,6,10,${a0})`); g.addColorStop(1, `rgba(4,6,10,${a1})`); x.fillStyle = g; x.fillRect(0, y0 * u, ancho, (y1 - y0) * u); }, negro = (n) => { if (n > 0) { x.globalAlpha = n; x.fillStyle = '#000'; x.fillRect(0, 0, ancho, alto); x.globalAlpha = 1; } };
    function cierre(q) {
      if (q <= 0) return; sombra(0); x.globalAlpha = q * 0.66; x.fillStyle = '#05070b'; x.fillRect(0, 0, ancho, alto); x.globalAlpha = q; sombra(14); const y = H * 0.4, d = 'metamaxct.github.io/cartagena-virtual';
      letra(alta ? 88 : 92); pinta('Ahora, la luz', X, y, '#fff3da'); pinta('la llevas tú', X, y + 102, '#fff3da'); letra(40, 'Georgia', 'italic'); pinta('Hay otro final: el de quien la apaga.', X, y + 176, '#f0dcb4'); cabe(d, 48, 900, 'Segoe UI', '700'); pinta(d, X, y + 268, '#ffcf70');
      letra(27, 'Georgia', 'italic'); pinta('El naufragio es real. La mano, los golpes y el zapato son un cuento.', X, y + 338, '#e2cfa9'); pinta('Voz: Cora (ElevenLabs) · Manos y recortes: Gemini', X, y + 378, '#e2cfa9'); x.globalAlpha = 1; sombra(0);
    }
    function palabras() {
      const q = o.grupos.find((g) => T >= g.a && T < g.b); if (!q) { sombra(0); return; }
      let tam = 70; const F = 'Segoe UI Black', max = 820; letra(tam, F, '900'); const esp = () => x.measureText(' ').width, largo = (l) => l.reduce((s, p) => s + p.m, 0) + esp() * (l.length - 1);
      const parte = () => { const L = [[]]; let w = 0; for (const p of q.p) { const m = x.measureText(p.s).width; if (L.at(-1).length && w + esp() + m > max * u) { L.push([]); w = 0; } w += (w ? esp() : 0) + m; L.at(-1).push({ ...p, m }); } if (L.length === 2) while (L[0].length > 1 && largo(L[0]) - largo(L[1]) > L[0].at(-1).m + esp()) L[1].unshift(L[0].pop()); return L; };
      let L = parte(); while ((L.length > 2 || L.some((l) => l.some((p) => p.m > max * u))) && tam > 40) { tam -= 4; letra(tam, F, '900'); L = parte(); }
      const y0 = 1390 - (L.length - 1) * tam * 0.6; x.textAlign = 'left'; x.lineJoin = 'round'; L.forEach((l, i) => { let cx = X * u - largo(l) / 2; const y = (y0 + i * tam * 1.2) * u; for (const p of l) { sombra(10); x.strokeStyle = '#080a0e'; x.lineWidth = 13 * u; x.strokeText(p.s, cx, y); sombra(0); x.fillStyle = T >= p.a && T < p.b ? '#ffcf4d' : '#ffffff'; x.fillText(p.s, cx, y); cx += p.m + esp(); } }); x.textAlign = 'center';
    }
    function rotuloCorto(portada) {
      x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.globalAlpha = 1; const yT = 250; velo(0, yT + 330, 0.6, 0); sombra(14); marca(yT); const a = portada ? 1 : 1 - suave((T - o.finGancho) / 0.25);
      if (a > 0) { x.globalAlpha = a; const z = portada ? 1 : 1 + 0.1 * Math.exp(-T * 9), tam = Math.min(...o.gancho.map((s) => cabe(s, 112, 880))); x.save(); x.translate(X * u, (yT + 130) * u); x.scale(z, z); letra(tam); sombra(22); o.gancho.forEach((s, i) => { x.fillStyle = i ? '#ffb347' : '#fff3da'; x.fillText(s, 0, i * (tam + 14) * u); }); x.restore(); }
      const b = portada ? 0 : suave((T - o.finGancho - 0.25) / 0.35) * (1 - suave((T - o.finGancho - 5.2) / 0.4)); if (b > 0) { x.globalAlpha = b; cabe(o.titulo, 58, 900); pinta(o.titulo, X, yT + 78, '#fff3da'); letra(34, 'Georgia', 'italic'); pinta(o.fecha, X, yT + 128, '#f0dcb4'); }
      x.globalAlpha = 1; if (!portada) { cierre(suave((T - o.finVoz - 0.5) / 0.5)); palabras(); } sombra(0);
    }
    let fin = null, pregunta = null;
    function papel(s, cx, y, oscuro, q) { letra(38); const w = x.measureText(s).width / u + 64; sombra(10); x.fillStyle = oscuro ? '#35261a' : '#ecc983'; x.beginPath(); x.roundRect((cx - w / 2) * u, (y - 50) * u, w * u, 76 * u, 8 * u); x.fill(); if (q > 0) { sombra(0); x.strokeStyle = `rgba(255,243,218,${q})`; x.lineWidth = 6 * u; x.stroke(); } sombra(0); pinta(s, cx, y, oscuro ? '#f0dcb4' : '#22160c'); }
    function rotuloLargo() {
      x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.globalAlpha = 1; const a = suave((T - 0.6) / 0.8) * (1 - suave((T - o.entrada + 0.9) / 0.5));
      if (a > 0) { x.globalAlpha = a; velo(0, 1080, 0.3, 0.3); sombra(18); marca(420); letra(118); pinta('La mano de la Hormiga', X, 560, '#fff3da'); letra(46, 'Georgia', 'italic'); pinta('Una historia de miedo sobre el naufragio del Sirio', X, 640, '#f0dcb4'); x.globalAlpha = 1; }
      if (T < o.entrada) negro(Math.max(1 - suave(T / 0.8), suave((T - o.entrada + 0.5) / 0.45)));
      if (pregunta != null) { const q = suave((T - pregunta) / 0.35) * (1 - suave((T - pregunta - 4.3) / 0.4)); if (q > 0) { x.globalAlpha = q; papel('Seguir alumbrando', X - 200, 968, false, suave((T - pregunta - 3.3) / 0.3)); papel('Apagar la luz', X + 220, 968, true, 0); x.globalAlpha = 1; } }
      if (fin != null) { cierre(suave((T - fin) / 0.9)); negro(suave((T - fin - o.cola + 0.8) / 0.75)); } sombra(0);
    }
    // ---------- montajes ----------
    const caps = [], texto = () => $('#texto').textContent; let hecho = {}; const una = (k, fn) => { if (!hecho[k]) { hecho[k] = T || 1e-6; fn(); } };
    function dirigeLargo() {
      if (T < o.entrada) { una('mar', () => window.anota('ambiente', [0.7, 1])); return; }
      una('empieza', () => { S.empieza(0); golpes = 0; }); if (caps.length < f.n + 1) caps.push([T, f.n]);
      if (f.n === 0) { const s = T - hecho.empieza; if (s > 2.5) una('v1', () => S.toca(0.42, 0.12)); if (s > 6) una('v2', () => S.toca(-0.02, 0.0)); if (s > 10) una('v3', () => S.toca(0.45, 0.25)); if (texto().startsWith('Arrancó')) una('v4', () => S.toca(-0.5, 0.12)); if (texto().startsWith('Redondo')) una('v5', () => S.toca(-0.42, 0.3)); }
      if (f.n === 1 && texto() === 'Mira debajo.') una('bajo', () => S.toca(0.72, -0.38)); if (hecho.bajo && golpes) una('sube', () => S.toca(0.35, 0.5));
      if (f.n === 2) { if (texto().startsWith('Su patrón')) una('p', () => S.toca(0.95, 0.35)); if (texto().startsWith('Y en la Hormiga')) una('q', () => S.toca(-0.55, 0.42)); if (texto() === 'Mira debajo de los que nadan.') una('nadan', () => S.toca(0.12, -0.5)); }
      if (f.n === 3) { if (texto().startsWith('Se quedó')) una('w', () => S.toca(0.55, 0.15)); if (texto().startsWith('Imagina')) una('w2', () => S.toca(-0.6, 0.18)); if (texto() === 'Busca en la niebla.') { una('b', () => S.toca(0.95, 0.12)); if (T - hecho.b > 2.2) una('b2', () => S.toca(0.02, 0.05)); } if (!$('#elige').hidden) { una('elige', () => { pregunta = T; }); if (T - pregunta > 4) una('clic', () => $('#alumbra').click()); } }
      if (document.body.dataset.fin && fin == null) fin = T;
    }
    const nadie = function* () { yield () => false; }, hasta = (c, tope = 60) => { for (let i = 0; i < tope * fps; i++) { S.avanza(dt); if (c()) return; } throw Error('no llega'); };
    const PLANOS = {
      debajo() { S.monta(1); S.avanza(19); return [[0.12, () => S.toca(0.72, -0.38)]]; },
      cruza() { S.monta(1); S.avanza(9.5); S.toca(-0.35, 0.62); S.avanza(1); return []; },
      choca() { S.monta(1); S.avanza(18); S.toca(0.72, -0.38); golpes = 0; hasta(() => golpes); return [[0, () => { window.anota('casco', [1]); window.anota('cruje', [4, 1]); }]]; },
      roca() { S.monta(2); S.avanza(11.5); return []; },
      viejo() { S.monta(0); hasta(() => h.ver && h.y > -1.5); return []; },
      ruina() { S.monta(0); hasta(() => texto().startsWith('Arrancó')); S.avanza(1.6); S.toca(-0.45, 0.12); return []; },
      noche(p) {
        S.monta(3); S.avanza(3.5); taller.dirige(nadie()); S.toca(0.2, 0.12); S.avanza(1.5); const k = p.golpes;
        const L = [[k[0] - 1.9, () => { e.fuente = 'toca'; e.blanda = 0.045; Object.assign(h, { x: 0.13, y: -1.15, lado: 0.64, cuadro: 27, ver: 1 }); taller.va(h, 'y', -0.5, 1.4); S.toca(0.06, 0.02); f.mira = 0.25; }]];
        k.forEach((g, i) => L.push([g - 0.2, () => taller.va(h, 'cuadro', 34, 0.2, (z) => z * z)], [g, () => { window.anota('casco', [0.75 + i * 0.09]); e.temblor = 1; }], [g + 0.14, () => taller.va(h, 'cuadro', 28, 0.34)])); return L;
      },
      mano(p) {
        S.monta(3); S.avanza(3.5); taller.dirige(nadie()); Object.assign(h, { cuadro: 100, ver: 0 }); f.alza = 0; f.mueve = taller.manoViva; taller.va(f, 'alza', 1, 1.6); S.toca(-0.55, 0.2); S.avanza(2);
        return [[0.1, () => S.toca(0.02, 0.05)], [p.crece, () => { taller.va(f, 'enorme', 1, 6); taller.va(e, 'niebla', 0.5, 4); window.anota('crece', [6]); }]];
      } };
    let plano = -1, cola = [];
    function dirigeCorto() {
      const i = o.planos.findLastIndex((p) => T >= p.t - 1e-3); if (i !== plano) { plano = i; const p = o.planos[i]; mudo = true; cola = PLANOS[p.plano](p).map(([s, fn]) => ({ t: p.t + s, fn })).sort((a, b) => a.t - b.t); mudo = false; window.anota('ambiente', [amb[0], 0.25]); }
      while (cola.length && T >= cola[0].t - 1e-3) cola.shift().fn();
    }
    // ---------- grabación ----------
    const captura = async (nom) => { const b = await mesa.convertToBlob({ type: 'image/jpeg', quality: 0.93 }); await window.foto(nom, b64(new Uint8Array(await b.arrayBuffer()))); };
    if (o.tipo === 'mini') {
      S.monta(0); hasta(() => h.ver && h.y > -0.7); S.avanza(0.35); const D = 0.74; for (const p of e.piezas) p.x += D; e.pose[0] += D; e.luz[0] += D; e.brillo *= 1.4; e.foco = [e.foco[0] + D, e.foco[1]]; e.piezas[0].x -= 0; S.avanza(0); x.drawImage(tela, 0, 0);
      const g = x.createLinearGradient(0, 0, ancho * 0.6, 0); g.addColorStop(0, 'rgba(3,5,9,.85)'); g.addColorStop(1, 'rgba(3,5,9,0)'); x.fillStyle = g; x.fillRect(0, 0, ancho, alto); x.textAlign = 'left'; sombra(16); marca(330, 84); const tam = Math.min(...o.mini.map((s) => cabe(s, 158, 900))); o.mini.forEach((s, i) => { letra(tam); sombra(24); pinta(s, 80, 350 + (i + 1) * tam * 1.08, i ? '#ffb347' : '#fff3da'); }); const y = 350 + o.mini.length * tam * 1.08 + 62; letra(62); const w = x.measureText(o.sello).width / u; sombra(0); x.fillStyle = '#ecc983'; x.beginPath(); x.roundRect(84 * u, y * u, (w + 72) * u, 108 * u, 12 * u); x.fill(); pinta(o.sello, 120, y + 75, '#22160c'); await captura('mini'); return {};
    }
    let fallo = null, listos = [], hechos = 0; const enc = fotos ? null : new VideoEncoder({ output: (c) => { const b = new Uint8Array(c.byteLength); c.copyTo(b); listos.push(b); }, error: (q) => { fallo = q; } }), cuando = performance.now();
    enc?.configure({ codec: 'avc1.640033', width: ancho, height: alto, bitrate: o.bitrate, framerate: fps, bitrateMode: 'variable', latencyMode: 'quality', hardwareAcceleration: 'prefer-hardware', avc: { format: 'annexb' } });
    const saca = async () => { if (!listos.length) return; const l = listos; listos = []; const todo = new Uint8Array(l.reduce((s, b) => s + b.length, 0)); let i = 0; for (const b of l) { todo.set(b, i); i += b.length; } await window.escribe(b64(todo)); };
    mudo = false; const corto = o.tipo === 'corto', acaba = () => (corto ? T >= o.dur - 1e-6 : fin != null && T >= fin + o.cola);
    for (let n = 0; n < 400 * fps; n++) {
      T = n / fps; if (acaba()) break; corto ? dirigeCorto() : dirigeLargo(); S.avanza(dt); x.globalAlpha = 1; x.drawImage(tela, 0, 0);
      if (corto && !fotos && Math.round(o.portada * fps) === n) { rotuloCorto(true); await captura('portada'); x.drawImage(tela, 0, 0); } hechos++;
      if (fotos) { if (Array.isArray(fotos) ? fotos.some((q) => Math.abs(q - T) < 0.5 / fps) : n % Math.round(fotos * fps) === 0) { corto ? rotuloCorto() : rotuloLargo(); await captura(T.toFixed(2).padStart(7, '0')); } else if (n % 60 === 0) await new Promise((r) => setTimeout(r)); continue; }
      corto ? rotuloCorto() : rotuloLargo(); const vf = new VideoFrame(mesa, { timestamp: Math.round((n * 1e6) / fps), duration: Math.round(1e6 / fps) }); enc.encode(vf, { keyFrame: hechos % (2 * fps) === 1 }); vf.close(); while (enc.encodeQueueSize > 4) await new Promise((r) => setTimeout(r, 1)); if (fallo) throw fallo; if (listos.length > 40) await saca();
    }
    if (enc) { await enc.flush(); await saca(); if (fallo) throw fallo; } mudo = true;
    return { cuadros: hechos, dur: hechos / fps, seg: Math.round((performance.now() - cuando) / 1000), ruidos, voces, caps, fin };
  };
  /** La banda de sonidos entera, con el sonido.js de verdad: cada orden entra en su instante */
  window.banda = async (L, dur) => {
    const SR = 48000, c = new OfflineAudioContext(2, Math.ceil(SR * dur), SR), viejo = window.AudioContext; Object.defineProperty(c, 'state', { value: 'running' }); window.AudioContext = function () { return c; }; const m = await import(new URL('./src/sombras/sonido.js?real', location.href).href); m.enciende(); window.AudioContext = viejo;
    const por = new Map(); for (const q of L) { const k = Math.floor(q.t * SR / 128); por.set(k, [...(por.get(k) || []), q]); }
    for (const [k, l] of por) { const ya = () => l.forEach((q) => m[q.nombre](...q.args)); if (k < 1) ya(); else if (k * 128 < SR * dur) c.suspend(k * 128 / SR).then(() => { ya(); OfflineAudioContext.prototype.resume.call(c); }); }
    const r = await c.startRendering(), I = r.getChannelData(0), D = r.numberOfChannels > 1 ? r.getChannelData(1) : I; for (let a = 0; a < I.length; a += SR * 10) { const n = Math.min(SR * 10, I.length - a), par = new Float32Array(n * 2); for (let i = 0; i < n; i++) { par[2 * i] = I[a + i]; par[2 * i + 1] = D[a + i]; } await window.trozo(b64(new Uint8Array(par.buffer))); }
  };
})();
