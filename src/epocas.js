import * as T from '../vendor/three.module.js';
import { buildModel, sectors } from './epocas-modelos.js';
import { shoreline, phases } from './epocas-litoral.js';
import { gomera } from './epocas-gomera.js';
import { bathSite, fortressSite } from './epocas-sectores.js';

// Dioramas de detalle, en página propia para no cargar dos escenas a la vez.
const dioramas = { punica: [['muralla', 'Muralla púnica'], ['puerto', 'Puerto púnico']], romana: [['teatro', 'Teatro'], ['foro', 'Foro y Augusteum'], ['termas', 'Termas del Puerto']], medieval: [['alcazaba', 'Alcazaba'], ['casas', 'Casas con patio']], 1899: [['puertas', 'Puertas del Muelle'], ['palacio', 'Palacio Consistorial, 1908'], ['mayor', 'Calle Mayor, 1916'], ['hotel', 'Gran Hotel, 1916']] };

const $ = (q) => document.querySelector(q),
  canvas = $('canvas'),
  status = $('#status');
async function start() {
  const response = await fetch('./data/epocas-base.json');
  if (!response.ok) throw Error('Relieve no disponible');
  const data = await response.json(),
    sites = sectors(data);
  const extras = { romana: bathSite, medieval: fortressSite };
  const labels = {
    romana: ['Termas', 'Teatro'],
    medieval: ['Alcazaba', 'Gomera'],
    punica: ['Muralla completa', 'Ver corte'],
    1899: ['Aislar casa', 'Ver calle'],
  };
  let secondary = false,
    models = [],
    platforms = [];
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(46, 1, 0.12, 6200);
  const plan = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 5000);
  plan.up.set(0, 0, -1);
  const contours = new T.Group();
  const ink = new T.LineBasicMaterial({
    color: 0x00304b,
    depthTest: false,
    depthWrite: false,
    transparent: true,
    fog: false,
  });
  scene.add(contours);
  let overhead = false,
    planAspect = 1;
  function setPlan(on) {
    if (on && !overhead) planAspect = camera.aspect;
    overhead = contours.visible = on;
    $('#north').setAttribute('aria-pressed', on);
    if (on) angle = 0;
    draw();
  }
  const sky = new T.Color(0xb4dae1),
    surround = new T.Color(0x0c232a);
  scene.background = sky;
  scene.fog = new T.FogExp2(0xc9dfe0, 0.00047);
  const sun = new T.DirectionalLight(0xffefd6, 2.13);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.bias = -0.0002;
  sun.shadow.normalBias = 0.027;
  scene.add(sun, sun.target, new T.HemisphereLight(0xfff6e5, 0xd7bda0, 1.68));
  const { bay, town } = data;
  function sample(g, x, z) {
    const u = T.MathUtils.clamp((x - g.x) / g.step, 0, g.nx - 1.001),
      v = T.MathUtils.clamp((z - g.z) / g.step, 0, g.dm.length / g.nx - 1.001);
    const i = Math.floor(u),
      j = Math.floor(v),
      idx = i + g.nx * j;
    const row = (k) => T.MathUtils.lerp(g.dm[k], g.dm[k + 1], u - i);
    return T.MathUtils.lerp(row(idx), row(idx + g.nx), v - j) / 10;
  }
  const ground = (x, z) => sample(Math.abs(x - 180) < 550 && Math.abs(z + 180) < 510 ? town : bay, x, z);
  const sea = new T.Mesh(
    new T.PlaneGeometry((bay.nx - 1) * bay.step, (bay.dm.length / bay.nx - 1) * bay.step),
    new T.MeshStandardMaterial({ color: 0x247887, roughness: 0.7 }),
  );
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(
    bay.x + ((bay.nx - 1) * bay.step) / 2,
    0.12,
    bay.z + ((bay.dm.length / bay.nx - 1) * bay.step) / 2,
  );
  scene.add(sea);
  const lagoon = new T.Mesh(
    new T.ShapeGeometry(new T.Shape(data.coast.estero.map(([x, z]) => new T.Vector2(x, -z)))).rotateX(
      -Math.PI / 2,
    ),
    new T.MeshBasicMaterial({ color: 0x459995 }),
  );
  lagoon.position.y = 0.2;
  scene.add(lagoon);
  const coarse = bay.step,
    rows = bay.dm.length / bay.nx;
  const axis = (start, n, lo, hi) => {
    let a = [];
    for (let i = 0; i < n; i++) {
      let p = start + i * coarse;
      a.push(p);
      if (p >= lo && p < hi) a.push(p + 5, p + 10, p + 15);
    }
    return a;
  };
  const xs = axis(bay.x, bay.nx, -390, 740),
    zs = axis(bay.z, rows, -705, 335);
  const layer = shoreline(data.coast, xs, zs);
  let historical = true,
    archaeology = false;
  const geo = new T.PlaneGeometry(1, 1, xs.length - 1, zs.length - 1).rotateX(-Math.PI / 2);
  const pos = geo.attributes.position,
    colors = [],
    heights = [];
  for (let j = 0; j < zs.length; j++)
    for (let i = 0; i < xs.length; i++) {
      const x = xs[i],
        z = zs[j],
        y = ground(x, z);
      pos.setXYZ(heights.length, x, y, z);
      heights.push(y);
      const color = new T.Color(0xdac095).lerp(new T.Color(0x838860), Math.min(y / 100, 0.88));
      colors.push(color.r, color.g, color.b);
    }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  const terrain = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true }));
  terrain.receiveShadow = true;
  scene.add(terrain);
  const target = new T.Vector3(),
    focus = new T.Vector3();
  const marker = document.createElement('button');
  marker.id = 'locate';
  marker.onclick = () => view(site.view);
  $('main').append(marker);
  let radius = 1,
    angle = 0,
    pitch = 0.5,
    site,
    era,
    lock = false,
    raf = 0;
  function paint() {
    raf = 0;
    const horizontal = radius * Math.cos(pitch);
    camera.position
      .set(horizontal * Math.sin(angle), radius * Math.sin(pitch), horizontal * Math.cos(angle))
      .add(target);
    camera.lookAt(target);
    camera.near = Math.max(0.08, radius / 350);
    camera.updateProjectionMatrix();
    if (overhead) {
      const w = radius * 0.48 * planAspect,
        h = w / camera.aspect;
      Object.assign(plan, { left: -w, right: w, top: h, bottom: -h });
      plan.position.set(target.x, 500, target.z);
      plan.lookAt(target);
      plan.updateProjectionMatrix();
    }
    scene.fog.density = Math.min(0.00047, 0.21 / radius);
    const active = overhead ? plan : camera;
    scene.background = radius >= 360 ? surround : sky;
    renderer.render(scene, active);
    const p = focus.clone().project(active);
    marker.hidden = radius < 360 || Math.abs(p.x) > 0.84 || Math.abs(p.y) > 0.87 || Math.abs(p.z) > 1;
    const mx = ((p.x + 1) * canvas.clientWidth) / 2,
      my = ((1 - p.y) * canvas.clientHeight) / 2;
    marker.style.left =
      T.MathUtils.clamp(mx, marker.offsetWidth / 2 + 5, canvas.clientWidth - marker.offsetWidth / 2 - 5) +
      'px';
    marker.style.top = Math.max(my + 25, status.offsetHeight + 39) + 'px';
    $('#metric').textContent =
      'X ' +
      Math.round(target.x) +
      ' · Z ' +
      Math.round(target.z) +
      '  /  ' +
      (overhead
        ? 'Ancho ' + (radius * 0.96 * planAspect).toFixed(1) + ' m · Trazo azul © OpenStreetMap'
        : Math.round(radius) + ' m de cámara');
    status.textContent =
      radius >= 360
        ? historical
          ? phases[era].join(' · ')
          : 'Litoral actual · Referencia del juego'
        : overhead
          ? 'Norte ↑ · ' +
            (era === 'punica'
              ? 'Centro de interpretación actual'
              : era === '1899'
                ? 'Huella y eje de calle actuales'
                : site === fortressSite
                  ? 'Castillo actual'
                  : site === bathSite
                    ? 'Cubierta actual del Molinete'
                    : 'Recinto actual del teatro')
          : lock
            ? 'Cámara fija · Pulsa Conjunto para localizar el sector'
            : 'Maqueta provisional · ' + (historical ? 'Litoral interpretado' : 'Relieve actual adaptado');
  }
  function draw() {
    if (!raf) raf = requestAnimationFrame(paint);
  }
  function resize() {
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    draw();
  }
  function view(preset) {
    const [yaw, tilt, dist, h] = preset;
    setPlan(false);
    angle = yaw + site.yaw;
    pitch = tilt;
    radius = dist * (site.street ? 1 : Math.max(1, 1.14 / camera.aspect));
    target.copy(focus);
    target.y += h;
    const [dx, dz] = (site.detail === preset ? site.detailOffset : site.offset) || [0, 0];
    target.x += dx * Math.cos(site.yaw) + dz * Math.sin(site.yaw);
    target.z += dz * Math.cos(site.yaw) - dx * Math.sin(site.yaw);
    if (site.make === gomera) {
      target.x += 14;
      target.z += 8;
    }
    draw();
  }
  function updateTerrain() {
    lagoon.visible = historical && era === 'punica';
    const coastHeight = layer(era);
    const color = new T.Color();
    for (let i = 0; i < heights.length; i++) {
      const u = pos.getX(i),
        v = pos.getZ(i);
      const h = historical ? coastHeight(i, u, v, heights[i]) : heights[i];
      let y = h;
      for (const { x, z, span, level } of platforms) {
        const distance = Math.hypot(u - x, v - z);
        if (distance < span + 22)
          y = T.MathUtils.lerp(level - 0.19, y, T.MathUtils.smoothstep(distance, span, span + 22));
      }
      pos.setY(i, y);
      color.fromArray(colors, i * 3);
      if (historical && h === 0.26) color.setHex(0x779659);
      if (historical && h === -0.32) color.setHex(0x508c80);
      geo.attributes.color.setXYZ(i, color.r, color.g, color.b);
    }
    pos.needsUpdate = geo.attributes.color.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
  }
  function select(id, initial = false, force = false) {
    if (era === id && !force) return;
    if (id !== era) secondary = false;
    const animados = dioramas[id] || [];
    $('#diorama').hidden = !animados.length;
    $('#diorama').replaceChildren(
      ...animados.map(([clave, nombre]) => {
        const a = document.createElement('a');
        a.href = './diorama.html#' + clave;
        a.textContent = `Diorama animado: ${nombre} ›`;
        return a;
      })
    );
    for (const model of models) {
      scene.remove(model);
      const materials = new Set();
      for (const mesh of model.children) {
        mesh.dispose();
        mesh.geometry.dispose();
        materials.add(mesh.material);
      }
      materials.forEach((m) => m.dispose());
    }
    models = [];
    era = id;
    site = sites[id];
    $('#walls').hidden = id !== 'medieval' || secondary;
    $('#sector').textContent = labels[id][Number(secondary)];
    if (id === 'medieval' && archaeology) {
      site = {
        ...site,
        make: gomera,
        yaw: 0,
        span: 51,
        title: 'Gomera · Muros de los siglos XII y XIII',
        view: [0.05, 1.14, 77, 1],
        detail: [0.14, 0.91, 38, 1],
        note: 'Selección de ejes de muro de la lámina TRC 1.5. El arco verde señala el graderío romano. La posición sobre la ladera es aproximada. Altura y espesor son simbólicos.',
        url: 'https://museosregiondemurcia.carm.es/documents/443248/519499/Rey%20Lobo%20-%20El%20legado%20de%20Ibn%20Mardanis/8e98ef78-b3cb-8363-99be-54dc1e17e96e?t=1751612134313#page=96',
      };
    }
    if (id === 'punica' && secondary)
      site = {
        ...site,
        closed: true,
        view: [1.09, 0.55, 46, 4],
        detail: [-1.2, 0.25, 17, 5],
        title: 'Qart Hadasht · Camino de ronda',
        note: 'Ensayo del lienzo completo con enlucido claro. El cierre de las cámaras, la escalera y las almenas ilustran una solución posible. La longitud representada sigue limitada al tramo de 30 m.',
      };
    if (id === '1899' && secondary)
      site = {
        ...site,
        isolated: true,
        street: false,
        offset: [0, 0],
        span: 36,
        view: [0.44, 0.32, 35, 8],
        detail: [-0.43, 0.06, 14, 9],
      };
    const activeSites = extras[id] ? [site, extras[id]] : [site];
    if (secondary && extras[id]) site = extras[id];
    marker.textContent = '⊕ ' + site.title.split(' · ')[1];
    for (const item of contours.children) item.geometry.dispose();
    contours.clear();
    const outlines =
      id === 'punica'
        ? [data.centro]
        : id === '1899'
          ? [data.cervantes, data.mayor, ...data.vecinos.map((v) => v.p)]
          : [data.teatro, id === 'romana' ? data.cubierta : data.castillo];
    for (const outline of outlines) {
      const Type = outline === data.mayor ? T.Line : T.LineLoop;
      const line = new Type(
        new T.BufferGeometry().setFromPoints(outline.map(([x, z]) => new T.Vector3(x, 0, z))),
        ink,
      );
      line.renderOrder = 10;
      contours.add(line);
    }
    const { x, z, span } = site;
    focus.set(x, ground(x, z), z);
    platforms = [];
    for (const sector of activeSites) {
      const { x, z, span } = sector,
        level = ground(x, z);
      const object = buildModel(sector, data, ground);
      object.position.set(x, level, z);
      scene.add(object);
      models.push(object);
      if (span) platforms.push({ x, z, span, level });
    }
    updateTerrain();
    sun.target.position.copy(focus);
    sun.position.set(45, 83, 56).add(focus);
    const light = (limit) => ({ left: -limit, right: limit, top: limit, bottom: -limit, near: 1, far: 226 });
    Object.assign(sun.shadow.camera, light((span || 104) * 1.35));
    sun.shadow.camera.updateProjectionMatrix();
    document
      .querySelectorAll('button[data-era]')
      .forEach((b) => b.setAttribute('aria-pressed', b.dataset.era === era));
    $('h1').textContent = site.title;
    $('#note').textContent = site.note;
    $('#source').href = site.url;
    if ((initial || (!lock && radius < 360)) && !force) view(site.view);
    document.body.dataset.era = id;
    history.replaceState(null, '', '#' + id);
    draw();
  }
  new ResizeObserver(resize).observe(canvas);
  resize();
  select(Object.hasOwn(sites, location.hash.slice(1)) ? location.hash.slice(1) : 'romana', true);
  window.addEventListener('hashchange', () => {
    const id = location.hash.slice(1);
    if (Object.hasOwn(sites, id)) select(id);
  });
  $('#walls').onclick = () => {
    archaeology = !archaeology;
    $('#walls').setAttribute('aria-pressed', archaeology);
    select(era, false, true);
    if (!lock && !overhead && radius < 360) view(site.view);
  };
  $('#sector').onclick = () => {
    const wasPlan = overhead;
    secondary = !secondary;
    select(era, false, true);
    view(site.view);
    if (wasPlan) setPlan(true);
  };
  $('#shore').onclick = () => {
    historical = !historical;
    $('#shore').setAttribute('aria-pressed', historical);
    $('#shore').textContent = historical ? 'Costa histórica' : 'Costa actual';
    updateTerrain();
    draw();
  };
  document.querySelectorAll('button[data-era]').forEach(
    (b) =>
      (b.onclick = () => {
        const wasPlan = overhead;
        select(b.dataset.era);
        if (wasPlan) setPlan(true);
      }),
  );
  $('#reset').onclick = () => view(site.view);
  $('#detail').onclick = () => view(site.detail);
  $('#bay').onclick = () => {
    setPlan(false);
    target.set(115, 0, 380);
    angle = 0;
    pitch = 1.5707;
    radius = Math.min(4600, Math.max(3760, 3100 / camera.aspect));
    draw();
  };
  $('#compare').setAttribute('aria-pressed', 'false');
  $('#compare').onclick = () => {
    lock = !lock;
    $('#compare').setAttribute('aria-pressed', lock);
    draw();
  };
  $('#north').onclick = () => setPlan(!overhead);
  function zoom(factor) {
    radius = T.MathUtils.clamp(radius * factor, 3, 4600);
    draw();
  }
  $('#plus').onclick = () => zoom(0.75);
  $('#minus').onclick = () => zoom(1.33);
  canvas.onwheel = (e) => {
    e.preventDefault();
    zoom(Math.exp(0.001 * e.deltaY));
  };
  function pan(dx, dy) {
    const step = overhead
      ? (radius * 0.96 * planAspect) / canvas.clientWidth
      : (radius * 0.85) / canvas.clientHeight;
    target.x = T.MathUtils.clamp(
      target.x - step * (dx * Math.cos(angle) + dy * Math.sin(angle)),
      -1100,
      1450,
    );
    target.z = T.MathUtils.clamp(target.z - step * (dy * Math.cos(angle) - dx * Math.sin(angle)), -970, 1920);
    draw();
  }
  const fingers = new Map();
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, e);
  };
  canvas.onlostpointercapture =
    canvas.onpointerup =
    canvas.onpointercancel =
      (e) => fingers.delete(e.pointerId);
  canvas.oncontextmenu = (e) => e.preventDefault();
  canvas.onpointermove = (e) => {
    const old = fingers.get(e.pointerId);
    if (!old) return;
    fingers.set(e.pointerId, e);
    const dx = e.clientX - old.clientX,
      dy = e.clientY - old.clientY;
    if (fingers.size > 1) {
      const other = [...fingers.values()].find((p) => p.pointerId !== e.pointerId);
      const dist = (p) => Math.max(1, Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY));
      zoom(dist(old) / dist(e));
      pan(dx / 2, dy / 2);
    } else if (overhead || e.buttons === 2 || e.shiftKey) pan(dx, dy);
    else {
      angle -= dx * 0.007;
      pitch = T.MathUtils.clamp(pitch + dy * 0.006, site.street ? -0.4 : 0.035, 1.5707);
      draw();
    }
  };
  window.onkeydown = (e) => {
    const keys = { ArrowUp: [0, 28], ArrowDown: [0, -28], ArrowRight: [-28, 0], ArrowLeft: [28, 0] };
    if (Object.hasOwn(keys, e.key)) {
      e.preventDefault();
      pan(...keys[e.key]);
    }
  };
}
start().catch((e) => {
  status.textContent = 'No se pudo abrir la maqueta. Comprueba WebGL y recarga la página.';
  console.error(e);
});
