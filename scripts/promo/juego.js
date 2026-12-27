// Rueda el juego de verdad con reloj fijo: conduce, salta y vuela con las mismas teclas que quien juega. Lo inyecta scripts/promo/juego.py.
(() => {
  const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode(...u8.subarray(i, i + 32768)); return btoa(s); };
  const suave = (u) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); }, mez = (a, b, k) => a.map((v, i) => v + ((b ?? a)[i] - v) * k), espera = (ms) => new Promise((r) => setTimeout(r, ms));
  let D, B, V, pose = null, dibuja = true;
  const tecla = (code, baja) => { if (baja) dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true })); else dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true })); };
  window.prepara = async () => {
    D = window.__debug; const { template } = await import('./src/film-track.js'); B = await import('./src/boat.js'); V = (await import('./src/vehicles.js')).VEHICLES; await D.film.start(template(innerHeight > innerWidth)); D.cinematic.close(); document.querySelector('#departure').requestSubmit();
    const antes = D.visual.update; D.visual.update = (dt, c) => { pose?.(); return antes(dt, c); };
    const pinta = D.renderer.render.bind(D.renderer); D.renderer.render = (e, c) => { if (dibuja || c !== D.camera) pinta(e, c); };
    for (const c of D.city.children) if (c.isSprite) c.visible = false; D.guide.group.visible = D.nav.group.visible = false;
    if (D.renderer.domElement.width !== innerWidth) throw Error('lienzo ' + D.renderer.domElement.width); return [document.body.className, D.explorer.paused];
  };
  // o: { vehiculo, en:[x,z,rumbo°], hora, clima, pre, dur, teclas:[[t,código,baja]], cam, v }
  window.toma = async (o) => {
    const { car, camera, world } = D, alta = innerHeight > innerWidth, fps = o.fps || 30, dt = 1 / fps / (o.lento || 1); pose = null; D.keys.clear();
const num = ['coche', 'tuktuk', 'moto', 'tesla', 'bici', 'dron', 'lancha'].indexOf(o.vehiculo) + 1; if (car.spec !== V[o.vehiculo]) { tecla('Digit' + num, 1); tecla('Digit' + num, 0); } if (car.spec.name !== V[o.vehiculo].name) throw Error('no cambia a ' + o.vehiculo);
    D.daylight.setHour(o.hora ?? 10); D.visual.setWeather(o.clima || 'clear');
    const [x, z, g] = o.en, heading = (g * Math.PI) / 180;
    if (car.spec.water) B.launchBoat(world, car, { x, z, heading }); else Object.assign(car, { x, z, heading, vx: 0, vz: 0, speed: 0, turning: 0, slide: 0, slip: 0, hop: null, hit: null, tunnel: null, level: undefined });
    const puesto = [car.x, car.z];
    let t = 0, suelo = null; const c = { ...o.cam, ...(alta ? o.camAlta : {}) };
    const lee = (v, k) => (Array.isArray(v) ? v[0] + (v[1] - v[0]) * k : v);
    pose = () => {
      const k = c.lineal ? Math.max(0, Math.min(1, t / o.dur)) : suave(t / o.dur); let P, M;
      if (c.de) { P = mez(c.de, c.a, k); M = mez(c.mira, c.miraA, k); if (c.sobre) { P[1] += Math.max(0, world.heightAt(P[0], P[2])); M[1] += Math.max(0, world.heightAt(M[0], M[2])); } if (c.sigue) { const y = world.groundAt(car.x, car.z) + (car.hop?.h ?? 0) * 0.7 + (c.mirar ?? 0.8); M = [car.x, y, car.z]; } }
      else {
        const h = car.air ? car.air.y : (car.spec.water ? 0 : Math.max(world.groundAt(car.x, car.z, car.tunnel, car.level), 0)) + (car.hop?.h ?? 0) * (c.sube ?? 0.6);
        suelo = suelo == null ? h : suelo + (h - suelo) * (1 - Math.exp(-(c.firme ?? 7) * dt));
        const a = (c.rumbo != null ? (c.rumbo * Math.PI) / 180 : car.heading) + (lee(c.ang ?? 180, k) * Math.PI) / 180, r = lee(c.dist ?? 9, k), d = c.delante ?? 0, fx = Math.sin(car.heading), fz = Math.cos(car.heading), cx = car.x + fx * d, cz = car.z + fz * d;
        P = [cx + Math.sin(a) * r, suelo + lee(c.alto ?? 2, k), cz + Math.cos(a) * r]; M = [cx, suelo + (c.mirar ?? 0.8), cz];
        if (c.fija) { c.puesta ??= P; P = c.puesta; }
        P[1] = Math.max(P[1], (car.spec.water ? D.sea.heightAt(P[0], P[2]) : world.groundAt(P[0], P[2])) + 0.45);
      }
      D.guide.group.visible = D.nav.group.visible = false; camera.position.set(...P); camera.up.set(0, 1, 0); camera.lookAt(...M); const f = lee(c.fov ?? 45, k), fov = alta && !o.camAlta?.fov ? Math.min(78, (2 * Math.atan(Math.tan((f * Math.PI) / 360) * 1.35) * 180) / Math.PI) : f;
      if (Math.abs(camera.fov - fov) > 1e-3) { camera.fov = fov; } camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    };
    const pre = Math.round((o.pre ?? 6) * fps * (o.lento || 1)), total = Math.round(o.dur * fps * (o.lento || 1)), T = [...(o.teclas || [])].sort((a, b) => a[0] - b[0]); let i = 0;
    const paso = (n) => { t = n / fps / (o.lento || 1); window.sinRayos = Boolean(o.rayo) && t > -2.5; if (o.rayo && t >= o.rayo[0] && !paso.cayo) { paso.cayo = true; window.rayo = [o.rayo[1], (o.rayo[2] * Math.PI) / 180]; } while (i < T.length && T[i][0] <= t + 1e-6) { tecla(T[i][1], T[i][2]); i++; } if (o.v && n === -pre + 2) { car.vx = Math.sin(heading) * o.v; car.vz = Math.cos(heading) * o.v; car.speed = o.v; } if (o.horaA != null) D.daylight.setHour(o.hora + (o.horaA - o.hora) * Math.max(0, Math.min(1, t / o.dur))); return D.film.step(dt); };
    // antes de rodar: que cargue lo que se va a ver y asiente el clima (sin mover el coche)
    dibuja = false; const vieja = t; t = 0; for (let q = 0; q < 160; q++) { const f = D.film.step(0); if (q > 25 && !f) break; await espera(20); } t = vieja;
    const quieto = { x: car.x, z: car.z, heading: car.heading }; for (let q = 0; q < (o.clima && o.clima !== 'clear' ? 260 : 60); q++) { Object.assign(car, quieto, { vx: 0, vz: 0, speed: 0 }); t = 0; D.film.step(0.06); if (q % 20 === 0) await espera(5); }
    D.daylight.setHour(o.hora ?? 10); if (car.spec.water) B.launchBoat(world, car, { x, z, heading }); suelo = null; delete c.puesta;
    for (let n = -pre; n < 0; n++) { if (n > -4) dibuja = true; D.city.userData.blocks.pending; paso(n); if (n % 6 === 0) await espera(4); }
    dibuja = true; const cv = D.renderer.domElement, info = [];
    let fallo = null, listos = []; const saca = async () => { const l = listos; listos = []; for (const b of l) await window.escribe(b64(b)); };
    const enc = o.fotos ? null : new VideoEncoder({ output: (q) => { const b = new Uint8Array(q.byteLength); q.copyTo(b); listos.push(b); }, error: (e) => { fallo = e; } });
    enc?.configure({ codec: 'avc1.640033', width: cv.width, height: cv.height, bitrate: o.bitrate || 60e6, framerate: fps, bitrateMode: 'variable', latencyMode: 'quality', hardwareAcceleration: 'prefer-hardware', avc: { format: 'annexb' } });
    const fotos = o.fotos && new Set(o.fotos.map((f) => Math.round(f * fps * (o.lento || 1)))), cuando = performance.now();
    for (let n = 0; n < total; n++) {
      const falta = paso(n); if (falta) { for (let q = 0; q < 25 && D.film.step(0); q++) await espera(8); }
      if (n % 15 === 0) info.push([+t.toFixed(1), Math.round(car.x), Math.round(car.z), Math.round((car.heading * 180) / Math.PI), +car.speed.toFixed(1), +(car.slip || 0).toFixed(1), +(car.hop?.h ?? car.air?.agl ?? 0).toFixed(1), car.hit ? 1 : 0]);
      if (fotos) { if (fotos.has(n)) await window.foto(t, cv.toDataURL('image/jpeg', 0.9).split(',')[1]); if (n % 10 === 0) await espera(1); continue; }
      const f = new VideoFrame(cv, { timestamp: Math.round((n * 1e6) / fps), duration: Math.round(1e6 / fps) }); enc.encode(f, { keyFrame: n % 30 === 0 }); f.close();
      while (enc.encodeQueueSize > 4) await espera(1); if (fallo) throw fallo; if (listos.length > 20) await saca();
    }
    if (enc) { await enc.flush(); await saca(); enc.close(); } pose = null; for (const k of [...D.keys]) tecla(k, 0); if (car.air && o.vehiculo === 'tesla') tecla('KeyG', 1);
    return { puesto, seg: +((performance.now() - cuando) / 1000).toFixed(1), info };
  };
})();
