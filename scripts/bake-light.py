"""Genera luz indirecta urbana. Requiere NumPy, Pillow, SciPy y KTX-Software 4.4.2."""
from pathlib import Path
import argparse
import json
import subprocess
import tempfile
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, map_coordinates

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets' / 'lighting'
N, CELL, X0, Z0 = 2048, 1.5, -1536, -2400


def atlas():
    # Las alturas son las mismas que emplea el juego, incluidas las excepciones de los monumentos.
    source = """import {applyHeights} from './src/world.js';
    import {readFileSync} from 'node:fs';
    const map=JSON.parse(readFileSync('data/cartagena.json'));
    import {extendMap} from './src/map-extension.js';
    for(const name of ['avance-costa','escombreras','algameca','costa-ampliada','barrios','rutas','palos'])
      extendMap(map,JSON.parse(readFileSync('data/'+name+'.json')));
    applyHeights(map.buildings,JSON.parse(readFileSync('data/heights.json')).heights);
    const buildings=map.buildings.filter(b=>b.p.some(([x,z])=>Math.abs(x)<1600&&z>-2500&&z<750));
    map.far.h=Array.from(map.far.h);
    console.log(JSON.stringify([buildings,map.terrain,map.far]));"""
    buildings, terrain, far = json.loads(subprocess.check_output(
        ['node', '--input-type=module', '-e', source], cwd=ROOT))
    h = np.asarray(terrain['h'], dtype='f').reshape(terrain['nz'], terrain['nx']) / 10
    axis = (np.arange(N, dtype='f')+.5)*CELL
    z, x = np.meshgrid((axis+Z0-terrain['z0'])/terrain['step'],
                       (axis+X0-terrain['x0'])/terrain['step'], indexing='ij')
    floor = map_coordinates(h, [z, x], order=1, mode='nearest')
    outside = (x<0)|(x>=terrain['nx']-1)|(z<0)|(z>=terrain['nz']-1)
    fx=(x[outside]*terrain['step']+terrain['x0']-far['x0'])/far['step']
    fz=(z[outside]*terrain['step']+terrain['z0']-far['z0'])/far['step']
    floor[outside]=map_coordinates(np.asarray(far['h'],dtype='f').reshape(far['nz'],far['nx'])/10,
                                  [fz,fx],order=1,mode='nearest')
    print(len(buildings), 'huellas en el entorno')
    def polygon(points):
        return [((x-X0)/CELL, (z-Z0)/CELL) for x, z in points]
    raster = Image.new('F', (N, N))
    draw = ImageDraw.Draw(raster)
    for b in sorted(buildings, key=lambda b: b['h']):
        if b.get('gone') or b.get('cave') or len(b['p']) < 3:
            continue
        draw.polygon(polygon(b['p']), fill=b['h'])
        for hole in b.get('holes', []):
            draw.polygon(polygon(hole), fill=0)
    buildings = np.asarray(raster)
    skyline = buildings+floor
    occlusion = np.zeros_like(floor)
    # Integra el horizonte de 16 direcciones con peso coseno sobre el hemisferio.
    for angle in np.arange(16)*np.pi/8:
        slope = np.zeros_like(floor)
        for radius in (1, 2, 3, 5, 8, 12, 19, 30, 48):
            dz, dx = round(np.sin(angle)*radius), round(np.cos(angle)*radius)
            sample = np.roll(skyline, (-dz, -dx), axis=(0, 1))
            np.maximum(slope, (sample-floor-1.2)/(CELL*np.hypot(dx, dz)), out=slope)
        occlusion += slope**2/(1+slope**2)/16
    shade = gaussian_filter(occlusion, .8)
    contact = gaussian_filter((buildings > 0).astype('f'), 1.3)
    # Aproximación de luz cálida reflejada por muros expuestos al cielo.
    bounce = gaussian_filter(contact*(1-shade), 3)*2.5
    fade = np.clip(np.minimum(np.arange(N), np.arange(N)[::-1])/48, 0, 1)
    fade = np.minimum.outer(fade, fade)
    channels = [shade*fade, contact*fade, bounce*fade, (floor+8)/128]
    return np.rint(np.clip(np.stack(channels, axis=-1), 0, 1)*255).astype('uint8')


def encode(ktx, image, name, directory):
    png = directory/(name+'.png')
    image.save(png)
    source = directory/(name+'.ktx2')
    subprocess.run([ktx,'create','--format','R8G8B8A8_UNORM','--assign-tf','linear',
                    '--generate-mipmap','--encode','uastc','--uastc-quality','2',png,source],check=True)
    for variant, target in [('bc7','bc7'), ('etc2','etc-rgba')]:
        dest = OUT/f'{name}-{variant}.ktx2'
        subprocess.run([ktx,'transcode','--target',target,'--zlib','8',source,dest],check=True)
        subprocess.run([ktx,'validate',dest],check=True)
        print(dest.name, dest.stat().st_size, flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--ktx',default='ktx')
    args = parser.parse_args()
    OUT.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        image = Image.fromarray(atlas())
        encode(args.ktx, image, 'centro', Path(tmp))
        # Cada canal tiene significado propio. Evita premultiplicar el canal de altura.
        small=Image.merge('RGBA',[c.resize((1024,1024),Image.Resampling.BOX) for c in image.split()])
        encode(args.ktx, small, 'centro-compacto', Path(tmp))
        fallback=OUT/'centro-rgba.ktx2'
        subprocess.run([args.ktx,'create','--format','R8G8B8A8_UNORM','--assign-tf','linear',
                        '--generate-mipmap','--zlib','8',Path(tmp)/'centro-compacto.png',fallback],check=True)
        subprocess.run([args.ktx,'validate',fallback],check=True)
