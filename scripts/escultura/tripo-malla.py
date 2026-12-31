# Prepara un modelo de Tripo sin texturas: lo reduce, aparta en su propia lámina lo que cae dentro de unos óvalos (las cabezas) y saca los niveles.
#   blender -b --factory-startup -P scripts/escultura/tripo-malla.py -- modelo.glb carpeta altura 55000+125000,20000+42000,7000+12000,2200+4200 "x,y,z,rx,ry,rz|…" "x,y,z,rx,ry,rz|…"
# Las caras de cada nivel van como delicadas+resto. Los óvalos van en medidas del modelo (alto 1, y hacia arriba, z al frente). Los segundos óvalos (manos, corazón) solo piden más detalle. Deja carpeta/cuerpo y carpeta/caras
import bpy, sys, os
import numpy as np
glb, sale, alto, caras, ovalos, mimos = sys.argv[sys.argv.index('--') + 1:]; alto = float(alto); caras = [[int(q) for q in v.split('+')] for v in caras.split(',')]; ovalos = [np.array([float(n) for n in o.split(',')]) for o in ovalos.split('|')]; mimos = [np.array([float(n) for n in o.split(',')]) for o in mimos.split('|')]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=os.path.abspath(glb)); o = next(x for x in bpy.context.scene.objects if x.type == 'MESH'); bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM'); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
def edita(f): bpy.ops.object.mode_set(mode='EDIT'); f(); bpy.ops.object.mode_set(mode='OBJECT')
edita(lambda: (bpy.ops.mesh.select_all(action='SELECT'), bpy.ops.mesh.remove_doubles(threshold=1e-6)))
v = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get('co', v); v = v.reshape(-1, 3); lo, hi = v.min(0), v.max(0); print('caja', lo, hi, len(o.data.polygons))
# Cabezas, manos y corazón conservan más caras; la roca y la espalda ceden las suyas
def en(q, c): c = np.column_stack([c[:, 0], c[:, 2], -c[:, 1]]); return (((c - q[:3]) / q[3:]) ** 2).sum(1) < 1
def reduce(o, n):
    # n: caras de lo delicado y del resto; cada parte se reduce por su lado y la linde no se toca
    bpy.context.view_layer.objects.active = o
    for parte, cuantas in enumerate(n):
        v = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get('co', v); v = v.reshape(-1, 3); k = np.zeros(len(v), bool)
        for q in ovalos + mimos: k |= en(q, v)
        if parte: k = ~k
        f = np.empty(len(o.data.polygons) * 3, np.int32); o.data.polygons.foreach_get('vertices', f); f = k[f.reshape(-1, 3)].all(1); r = min(1, cuantas / max(1, f.sum()))
        for x in (o.data.edges, o.data.polygons): x.foreach_set('select', np.zeros(len(x), bool))
        o.data.vertices.foreach_set('select', k); o.data.polygons.foreach_set('select', f); e = np.empty(len(o.data.edges) * 2, np.int32); o.data.edges.foreach_get('vertices', e); o.data.edges.foreach_set('select', k[e.reshape(-1, 2)].all(1)); o.data.update()
        if r < 1: edita(lambda: bpy.ops.mesh.decimate(ratio=float(r)))
reduce(o, caras[0])
o.data.materials.clear(); [o.data.materials.append(bpy.data.materials.new(n)) for n in ('cuerpo', 'caras')]
c = np.empty(len(o.data.polygons) * 3, np.float32); o.data.polygons.foreach_get('center', c); c = c.reshape(-1, 3); c = np.column_stack([c[:, 0], c[:, 2], -c[:, 1]]); k = np.zeros(len(c), bool)
for q in ovalos: k |= (((c - q[:3]) / q[3:]) ** 2).sum(1) < 1
o.data.polygons.foreach_set('material_index', k.astype(np.int32)); o.data.update()
# El despliegue se hace sobre una copia alisada (mismos vértices): así las islas son grandes y no se rompen en cada pliegue
u = o.copy(); u.data = o.data.copy(); bpy.context.collection.objects.link(u); bpy.ops.object.select_all(action='DESELECT'); u.select_set(True); bpy.context.view_layer.objects.active = u; m = u.modifiers.new('liso', 'SMOOTH'); m.factor = .5; m.iterations = 18; bpy.ops.object.modifier_apply(modifier='liso'); u.data.uv_layers.new(name='uv')
for j in (0, 1):
    u.active_material_index = j; edita(lambda: (bpy.ops.mesh.select_all(action='DESELECT'), bpy.ops.object.material_slot_select(), bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.003, area_weight=0.6, correct_aspect=True, scale_to_bounds=False)))
w = np.empty(len(u.data.loops) * 2, np.float32); u.data.uv_layers.active.data.foreach_get('uv', w); (o.data.uv_layers.active or o.data.uv_layers.new(name='uv')).data.foreach_set('uv', w); bpy.data.objects.remove(u); bpy.context.view_layer.objects.active = o; o.select_set(True)
for i, n in enumerate(caras):
    o = o.copy(); o.data = o.data.copy(); bpy.context.collection.objects.link(o)   # cada nivel sale del anterior
    if i: reduce(o, n)
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.shade_smooth(); e.calc_loop_triangles(); L = len(e.loops); lee = lambda d, a, k, t: (lambda b: (d.foreach_get(a, b), b.reshape(-1, k))[1])(np.empty(len(d) * k, t))
    vi = lee(e.loops, 'vertex_index', 1, np.int32)[:, 0]; uv = lee(e.uv_layers.active.data, 'uv', 2, np.float32); co = lee(e.vertices, 'co', 3, np.float32); no = lee(e.vertices, 'normal', 3, np.float32); tri = lee(e.loop_triangles, 'loops', 3, np.int32); mat = lee(e.loop_triangles, 'material_index', 1, np.int32)[:, 0]; x = (co - [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]]) * alto / (hi[2] - lo[2])
    for j, pieza in enumerate(('cuerpo', 'caras')):
        d = os.path.join(sale, pieza); os.makedirs(d, exist_ok=True); s = os.path.join(d, 'sitio.npy'); os.path.exists(s) and os.remove(s); t = tri[mat == j].reshape(-1); clave = np.column_stack([vi[t], np.round(uv[t] * 65535).astype(np.int64)]); _, a, r = np.unique(clave, axis=0, return_index=True, return_inverse=True); a = t[a]
        P, Q, U = x[vi[a]], no[vi[a]], uv[a].copy(); U[:, 1] = 1 - U[:, 1]
        for q, w in (('pos', np.column_stack([P[:, 0], P[:, 2], -P[:, 1]]).astype('<f4')), ('nor', np.column_stack([Q[:, 0], Q[:, 2], -Q[:, 1]]).astype('<f4')), ('uv', U.astype('<f4')), ('idx', r.reshape(-1).astype('<u4'))): w.tofile(os.path.join(d, f'{q}{i}.bin'))
        print('nivel', i, pieza, len(P), 'vértices', len(t) // 3, 'triángulos')
