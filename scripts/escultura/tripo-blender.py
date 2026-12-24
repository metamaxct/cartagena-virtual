# Reduce un modelo de Tripo (GLB) a varios niveles y saca sus texturas. Se ejecuta dentro de Blender:
#   blender -b --factory-startup -P scripts/escultura/tripo-blender.py -- modelo.glb carpeta altura 120000,40000,11000,2600 [óvalo]
import bpy, sys, os, json
import numpy as np
glb, sale, alto, caras, *alisa = sys.argv[sys.argv.index('--') + 1:]   # alisa: x,y,z,rx,ry,rz de un óvalo que conviene dejar liso
glb, sale = os.path.abspath(glb), os.path.abspath(sale); os.makedirs(sale, exist_ok=True); sitio = os.path.join(sale, 'sitio.npy'); os.path.exists(sitio) and os.remove(sitio); alto = float(alto); caras = [int(v) for v in caras.split(',')]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=glb)
objs = [o for o in bpy.context.scene.objects if o.type == 'MESH']; bpy.context.view_layer.objects.active = objs[0]
for o in objs: o.select_set(True)
if len(objs) > 1: bpy.ops.object.join()
base = bpy.context.view_layer.objects.active; bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM'); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
v = np.empty(len(base.data.vertices) * 3, np.float32); base.data.vertices.foreach_get('co', v); v = v.reshape(-1, 3); lo, hi = v.min(0), v.max(0); k = alto / (hi[2] - lo[2])
print('caja', lo, hi, 'triángulos', len(base.data.polygons))
# Texturas de cada enchufe
mat = base.data.materials[0]; bsdf = next(n for n in mat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
def imagen(s):
    n = s.links[0].from_node if s.links else None
    while n and n.type != 'TEX_IMAGE': n = next((i.links[0].from_node for i in n.inputs if i.links), None)
    return n.image if n else None
for nombre, s in (('color', 'Base Color'), ('rugosidad', 'Roughness'), ('relieve', 'Normal')):
    im = imagen(bsdf.inputs[s])
    if im: im.filepath_raw = os.path.join(sale, nombre + '.png'); im.file_format = 'PNG'; im.save(); print(nombre, list(im.size))
# Soldar costuras de posición antes de reducir (las UV van por esquina y no se pierden)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=1e-6); bpy.ops.object.mode_set(mode='OBJECT')
if alisa:
    q = np.array([float(n) for n in alisa[0].split(',')]); g = base.vertex_groups.new(name='liso')
    for p in base.data.vertices:
        c = np.array([(p.co.x - (lo[0] + hi[0]) / 2) * k, (p.co.z - lo[2]) * k, -(p.co.y - (lo[1] + hi[1]) / 2) * k]); r = float((((c - q[:3]) / q[3:]) ** 2).sum())
        if r < 1: g.add([p.index], min(1, 3 * (1 - r)), 'REPLACE')
    m = base.modifiers.new('liso', 'SMOOTH'); m.vertex_group = 'liso'; m.factor = 0.6; m.iterations = 260; bpy.ops.object.modifier_apply(modifier='liso')
total = len(base.data.polygons)
for i, n in enumerate(caras):
    o = base.copy(); o.data = base.data.copy(); bpy.context.collection.objects.link(o)
    m = o.modifiers.new('r', 'DECIMATE'); m.ratio = min(1, n / total); e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.shade_smooth(); e.calc_loop_triangles()
    L = len(e.loops); vi = np.empty(L, np.int32); e.loops.foreach_get('vertex_index', vi); uv = np.empty(L * 2, np.float32); e.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    co = np.empty(len(e.vertices) * 3, np.float32); e.vertices.foreach_get('co', co); co = co.reshape(-1, 3); no = np.empty(len(e.vertices) * 3, np.float32); e.vertices.foreach_get('normal', no); no = no.reshape(-1, 3)
    tri = np.empty(len(e.loop_triangles) * 3, np.int32); e.loop_triangles.foreach_get('loops', tri)
    clave = np.column_stack([vi, np.round(uv * 65535).astype(np.int64)]); u, primero, inv = np.unique(clave, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1)
    c = (co[vi[primero]] - [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]]) * k; q = no[vi[primero]]
    pos = np.column_stack([c[:, 0], c[:, 2], -c[:, 1]]).astype('<f4'); nor = np.column_stack([q[:, 0], q[:, 2], -q[:, 1]]).astype('<f4'); t = uv[primero].copy(); t[:, 1] = 1 - t[:, 1]
    for nombre, a in (('pos', pos), ('nor', nor), ('uv', t.astype('<f4')), ('idx', inv[tri].astype('<u4'))): a.tofile(os.path.join(sale, f'{nombre}{i}.bin'))
    print('nivel', i, len(pos), 'vértices', len(tri) // 3, 'triángulos', 'caja', pos.min(0), pos.max(0))
