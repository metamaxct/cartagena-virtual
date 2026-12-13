import * as THREE from '../vendor/three.module.js';
import { buildingSpan } from '../src/city.js';
import { surveyedCarriageways } from '../src/furniture.js';
import { buildEditorObjects } from '../src/editor-runtime.js';
import { OBJECT_LABELS, headingFromTurn } from '../src/map-edits.js';
import { fit, MONUMENT_MODEL_SLOTS } from '../src/models.js';

export const bearing = value => ((Math.round(value)%360)+360)%360;
export const heightFromDrag = (height,dy,metres) => Math.min(200,Math.max(2.5,Math.round((height-dy*metres)*10)/10));
const rad = Math.PI/180;
const key = p => p && p.type+'_'+p.id;
const round = value => Math.round(value*100)/100;

export function disposeScene(root) {
  const resources = new Set();
  root.traverse(o=>{
    if (o.isInstancedMesh) o.dispose();
    if (o.geometry) resources.add(o.geometry);
    for (const mat of [].concat(o.material || [])) {
      resources.add(mat);
      for (const v of Object.values(mat)) if (v?.isTexture) resources.add(v);
    }
  });
  for (const resource of resources) resource.dispose();
}

// El diálogo conserva su propio borrador. Aplicar registra una operación en el historial 2D.
export function editScene({dialog,canvas,world,edits,view,scene,camera,orbit,target,draw,buildingMesh,
    nearby,radius,message,focus,buildings,monuments,mapped,limits,streets,apply}) {
  const el = name => dialog.querySelector('#'+name+'3');
  const tool = el('tool'), angle = el('angle'), height = el('height'), color = el('color');
  const abort = new AbortController();
  const on = (node,event,callback) => node.addEventListener(event,callback,{signal:abort.signal});
  dialog.addEventListener('close',()=>abort.abort(),{once:true});
  canvas.tabIndex = 0;
  canvas.setAttribute('aria-label','Editor tridimensional de Cartagena');
  tool.value = 'move';
  const base = JSON.stringify(edits);
  let draft = JSON.parse(base), last = base, selected, drag;
  const undo = [], redo = [], entries = new Map(), templates = new Map();
  const ray = new THREE.Raycaster(), cursor = new THREE.Vector2();
  const box = new THREE.Box3();
  const outline = new THREE.Box3Helper(box,0x00ffdc);
  outline.material.depthTest = false;
  outline.renderOrder = 20;
  const arrow = new THREE.ArrowHelper(new THREE.Vector3(0,0,-1),new THREE.Vector3(),4,0xffbc22);
  scene.add(outline,arrow);
  const local = {groundAt:()=>0};
  const source = new Map(mapped.map(p=>[p.id,p]));
  function objectMesh(kind) {
    if (!templates.has(kind)) {
      const objects = [{kind,heading:0,x:0,z:0}];
      templates.set(kind, buildEditorObjects(local,{objects},{collision:false}));
    }
    return templates.get(kind).clone();
  }
  function monumentMesh(item) {
    const group = new THREE.Group();
    const stone = new THREE.MeshLambertMaterial({color:'#4c796b'});
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.82,2.4,6),stone);
    pin.position.y = 1.2;
    const front = new THREE.Mesh(new THREE.ConeGeometry(0.6,1.3,4),new THREE.MeshLambertMaterial({color:'#ffcb63'}));
    front.rotation.x = Math.PI/2;
    front.position.set(0,1.8,0.85);
    group.add(pin,front);
    const slot = MONUMENT_MODEL_SLOTS[item.id];
    if (slot) import('../vendor/loaders/GLTFLoader.js').then(async ({GLTFLoader})=>{
      const file = new URL('../assets/models/'+item.id+'.glb',import.meta.url);
      const result = await new GLTFLoader().loadAsync(file.href);
      if (abort.signal.aborted) { disposeScene(result.scene); return; }
      disposeScene(group);
      group.clear().add(fit(result.scene,slot));
      refresh();
    }).catch(()=>{ /* se conserva el indicador de orientación */ });
    return group;
  }
  function register(item,mesh) {
    mesh.userData.selection = key(item);
    const entry = {item,mesh};
    entries.set(key(item),entry);
    scene.add(mesh);
    return entry;
  }
  for (const p of buildings) {
    if (p.building.p.some(([x,z])=>nearby(x,z))) register(p,buildingMesh(p.building,world,'#c9bbaa'));
  }
  for (const p of monuments) if (nearby(p.x,p.z) && !entries.has(key(p))) register(p,monumentMesh(p));
  function sync() {
    const present = new Set();
    function add(p,mapped) {
      if (!nearby(p.x,p.z)) return;
      const item = {type:'object',id:p.id,kind:p.kind,mapped,name:OBJECT_LABELS[p.kind]};
      present.add(key(item));
      if (!entries.has(key(item))) register(item,objectMesh(p.kind));
    }
    for (const p of source.values()) add(draft.placements?.[p.id] ?? p,true);
    for (const p of draft.objects) add(p,false);
    for (const [k,e] of entries) {
      if (e.item.type==='object' && !present.has(k)) {
        scene.remove(e.mesh);
        e.mesh.traverse(o=>{ if (o.isInstancedMesh) o.dispose(); });
        entries.delete(k);
        if (selected===e) selected=null;
      } else updateMesh(e);
    }
  }
  function value(item) {
    if (item.type==='building') return draft.buildings[item.id] ?? {};
    if (item.type==='monument') return {heading:draft.headings[item.id] ?? bearing(headingFromTurn(item.turn ?? 0))};
    return item.mapped ? draft.placements?.[item.id] ?? source.get(item.id) : draft.objects.find(p=>p.id===item.id);
  }
  function updateMesh({item,mesh}) {
    const v = value(item);
    if (item.type==='building') {
      mesh.scale.z = v.height == null ? 1 :
        (buildingSpan(world,{...item.building,h:v.height}).top-mesh.position.y)/mesh.geometry.parameters.options.depth;
      mesh.material.color.set(v.color ?? (v.reconstruct?'#f0b467':'#c9bbaa'));
    } else {
      const {x,z} = item.type==='object' ? v : item;
      mesh.position.set(x,world.groundAt(x,z),z);
      mesh.rotation.y = (item.type==='monument'?Math.PI:0)-v.heading*rad;
    }
  }
  const rotatable = p => p && !p.fixed && (p.type==='monument' || p.type==='object' && p.kind!=='tree');
  const generic = p => p?.type==='building' && p.generic;
  function refresh() {
    const p = selected?.item, v = p && value(p);
    outline.visible = !!p;
    arrow.visible = !!rotatable(p);
    angle.parentElement.hidden = !arrow.visible;
    height.parentElement.hidden = color.parentElement.hidden = !generic(p);
    el('remove').hidden = !(p?.type==='object' && !p.mapped);
    el('reset').hidden = !(generic(p) || p?.mapped || p?.type==='monument' && !p.fixed);
    el('center').disabled = !p;
    el('name').textContent = p ? p.name : 'Sin selección';
    if (p) {
      box.setFromObject(selected.mesh);
      if (arrow.visible) {
        angle.value = v.heading;
        arrow.position.copy(selected.mesh.position);
        arrow.position.y = box.max.y+0.4;
        arrow.setDirection(new THREE.Vector3(Math.sin(v.heading*rad),0,-Math.cos(v.heading*rad)));
        arrow.setLength(Math.max(3,orbit.distance/12));
      }
      if (generic(p)) {
        height.value = v.height ?? p.building.h ?? 8;
        color.value = '#'+selected.mesh.material.color.getHexString();
      }
    }
    message.textContent = !p ? 'Haz clic en un elemento o elige qué añadir. Los marcadores indican monumentos sin modelo en esta vista.' :
      p.type==='building' ? (p.generic?'Arrastra en vertical con Ajustar altura o elige un color.':'Edificio singular · Solo consulta en esta vista.') :
      p.type==='monument' ? (p.fixed?'Monumento fijo.':'Arrastra a izquierda o derecha para girar. La flecha marca el frente.') :
      'X '+v.x+' · Z '+v.z+' · Arrastra para mover'+(arrow.visible?' o usa Girar.':'.');
    el('back').disabled = !undo.length;
    el('forward').disabled = !redo.length;
    el('apply').disabled = last===base;
    draw();
  }
  function change(p,patch) {
    if (generic(p)) draft.buildings[p.id] = {reconstruct:false,...value(p),...patch};
    else if (p.type==='monument' && !p.fixed) draft.headings[p.id] = patch.heading;
    else if (p.mapped) {
      const {x,z,heading,kind,id} = value(p);
      (draft.placements ??= {})[id] = {x,z,heading,kind,id,...patch};
    } else if (p.type==='object') Object.assign(value(p),patch);
    updateMesh(selected);
  }
  function commit() {
    const current = JSON.stringify(draft);
    if (current!==last) {
      undo.push(last);
      if (undo.length>80) undo.shift();
      last=current;
      redo.length=0;
    }
    refresh();
  }
  function history(from,to) {
    if (!from.length || drag) return;
    to.push(last);
    last = from.pop();
    draft = JSON.parse(last);
    sync(); refresh();
  }
  function center() {
    if (!selected) return;
    box.setFromObject(selected.mesh).getCenter(target);
    orbit.distance = Math.min(radius*2,Math.max(10,box.getSize(new THREE.Vector3()).length()*1.5));
    refresh();
  }
  on(el('center'),'click',center);
  on(el('back'),'click',()=>history(undo,redo));
  on(el('forward'),'click',()=>history(redo,undo));
  on(el('apply'),'click',()=>{
    const p = selected?.item;
    apply(draft,p?.type==='object' ? {...p,...value(p)} : p);
    dialog.close();
  });
  on(el('remove'),'click',()=>{
    draft.objects = draft.objects.filter(o=>o.id!==selected.item.id);
    sync(); commit();
  });
  on(el('reset'),'click',()=>{
    const p = selected.item;
    if (p.mapped) delete draft.placements?.[p.id];
    else if (generic(p)) delete draft.buildings[p.id];
    else delete draft.headings[p.id];
    sync(); commit();
  });
  on(angle,'change',()=>{
    if (rotatable(selected?.item) && Number.isFinite(angle.valueAsNumber)) change(selected.item,{heading:bearing(angle.valueAsNumber)});
    commit();
  });
  on(height,'change',()=>{
    if (generic(selected?.item) && height.checkValidity() && Number.isFinite(height.valueAsNumber)) change(selected.item,{height:height.valueAsNumber});
    commit();
  });
  on(color,'change',()=>{if (generic(selected?.item)) change(selected.item,{color:color.value});commit();});
  function aim(event) {
    const rect = canvas.getBoundingClientRect();
    cursor.set(2*(event.clientX-rect.left)/rect.width-1,1-2*(event.clientY-rect.top)/rect.height);
    ray.setFromCamera(cursor,camera);
  }
  function floor(y) {
    if (ray.ray.direction.y>=-0.01) return;
    const t = (y-ray.ray.origin.y)/ray.ray.direction.y;
    if (t>0) return ray.ray.at(t,new THREE.Vector3());
  }
  function pick() {
    const hits = ray.intersectObjects(Array.from(entries.values(),e=>e.mesh),true);
    for (const hit of hits) {
      let m = hit.object;
      while (m && m.visible && !m.userData.selection) m=m.parent;
      if (m?.userData.selection) return entries.get(m.userData.selection);
    }
  }
  const inCarriageway = surveyedCarriageways(world,streets.halfLane);
  function valid(x,z) {
    return nearby(x,z) && limits.some(([a,b,c,d])=>x>=a && x<=b && z>=c && z<=d) &&
      world.heightAt(x,z)>=0.3 && !world.buildingAt(x,z) && !inCarriageway(x,z);
  }
  on(canvas,'contextmenu',e=>e.preventDefault());
  on(canvas,'pointerdown',e=>{
    if (drag || !e.isPrimary) return;
    aim(e);
    const mode = tool.value;
    const pan = e.button!==0 || e.shiftKey;
    const hit = !pan && mode!=='orbit' && pick();
    if (!pan && Object.hasOwn(OBJECT_LABELS,mode)) {
      let point = floor(target.y-2);
      for (let i=0;i<4 && point;i++) point=floor(world.groundAt(point.x,point.z));
      if (!point || hit?.item.type==='building' || !valid(point.x,point.z)) {
        message.textContent = 'Elige suelo libre, fuera del agua, la calzada y los edificios.';
        return;
      }
      const item = {id:crypto.randomUUID(),kind:mode,x:round(point.x),z:round(point.z),heading:0};
      draft.objects.push(item);
      sync(); selected=entries.get('object_'+item.id);
      tool.value='move';
      commit(); return;
    }
    if (!pan && mode!=='orbit') selected=hit;
    const p = hit?.item;
    const action = pan?'pan':!p?'orbit':mode==='height' && generic(p)?'height':
      rotatable(p) && (mode==='rotate'||p.type==='monument')?'rotate':
      p.type==='object' && mode==='move'?'move':'select';
    const v = p && value(p);
    drag = {id:e.pointerId,x:e.clientX,y:e.clientY,action,az:orbit.azimuth,el:orbit.elevation,
      start:target.clone(),plane:hit?.mesh.position.y,at:hit && floor(hit.mesh.position.y),
      origin:p && {x:v.x,z:v.z,heading:v.heading,height:v.height ?? p.building?.h ?? 8}};
    canvas.setPointerCapture(e.pointerId);
    refresh();
  });
  on(canvas,'pointermove',e=>{
    if (e.pointerId!==drag?.id) return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if (!drag.moved && Math.hypot(dx,dy)<3) return;
    drag.moved = true;
    const scale=orbit.distance*0.83/canvas.clientHeight;
    if (drag.action==='orbit') {
      orbit.azimuth=drag.az-dx*0.008;
      orbit.elevation=Math.max(0.13,Math.min(1.53,drag.el+dy*0.008));
    } else if (drag.action==='pan') {
      const a=orbit.azimuth;
      target.x=drag.start.x-scale*(Math.cos(a)*dx+Math.sin(a)*dy);
      target.z=drag.start.z+scale*(Math.sin(a)*dx-Math.cos(a)*dy);
    } else if (drag.action==='move') {
      aim(e);
      const at = floor(drag.plane);
      if (!at || !drag.at) return;
      const x=round(drag.origin.x+at.x-drag.at.x),z=round(drag.origin.z+at.z-drag.at.z);
      if (!valid(x,z)) {message.textContent='Destino no válido. Se mantiene la última posición libre.';return;}
      change(selected.item,{x,z});
    } else if (drag.action==='rotate') change(selected.item,{heading:bearing(drag.origin.heading+dx)});
    else if (drag.action==='height') change(selected.item,{height:heightFromDrag(drag.origin.height,dy,scale)});
    refresh();
  });
  on(canvas,'lostpointercapture',e=>{ if (drag?.id===e.pointerId) {drag=null;commit();} });
  on(canvas,'dblclick',center);
  on(canvas,'wheel',e=>{
    e.preventDefault();
    orbit.distance = Math.max(5,Math.min(radius*3,orbit.distance*Math.exp(e.deltaY*0.002)));
    refresh();
  });
  on(dialog,'keydown',e=>{
    e.stopPropagation();
    if (e.target.matches('input,select')) return;
    if ((e.ctrlKey || e.metaKey) && ['z','y'].includes(e.key.toLowerCase())) {
      e.preventDefault();
      (e.shiftKey || e.key.toLowerCase()==='y' ? el('forward') : el('back')).click();
    } else if (e.key==='Delete' && !el('remove').hidden) el('remove').click();
    else if (e.key==='ArrowLeft') orbit.azimuth+=0.15;
    else if (e.key==='ArrowRight') orbit.azimuth-=0.15;
    else if (e.key==='ArrowUp') orbit.elevation=Math.min(1.53,orbit.elevation+0.1);
    else if (e.key==='ArrowDown') orbit.elevation=Math.max(0.13,orbit.elevation-0.1);
    else if (e.key==='+') orbit.distance=Math.max(5,orbit.distance*0.8);
    else if (e.key==='-') orbit.distance=Math.min(radius*3,orbit.distance*1.25);
    else return;
    e.preventDefault();refresh();
  });
  sync();
  selected=entries.get(key(focus));
  if (selected) center(); else refresh();
}
