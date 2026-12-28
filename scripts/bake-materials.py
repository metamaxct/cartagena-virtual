"""Genera superficies periódicas en espacio lineal. NumPy, Pillow, SciPy y KTX 4.4."""
import argparse
import runpy
import subprocess
import tempfile
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

def surface(kind):
    rng = np.random.default_rng(413)
    def noise(radius):
        n = gaussian_filter(rng.standard_normal((512, 512)), radius, mode='wrap')
        return n / n.std()
    grains, mineral, wear = noise(.6), noise(2), noise(16)
    if kind == 'calzada':
        relief = grains * .74 + mineral * .28 + np.minimum(grains + 1.4, 0)
        rough = .79 + .06 * grains + .07 * wear
    elif kind == 'losa':
        relief = grains * .13 + mineral * .12 + wear * .4
        rough = .42 + .035 * grains + .06 * wear
    else:
        relief = grains * .36 + mineral * .65 + noise(6) * .5
        rough = .88 + .04 * grains + .02 * wear
    dx, dy = [(np.roll(relief, 1, i)-np.roll(relief, -1, i))*.24 for i in [1, 0]]
    ao = .98 + .105 * np.minimum(0, relief-gaussian_filter(relief, 3, mode='wrap'))
    packed = np.stack([.5+dx, .5+dy, rough, ao], axis=-1)
    return Image.fromarray(np.rint(np.clip(packed,0,1)*255).astype('uint8'))

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--ktx',default='ktx')
    tool = parser.parse_args().ktx
    bake = runpy.run_path(str(Path(__file__).with_name('bake-light.py')))
    with tempfile.TemporaryDirectory() as tmp:
        for name in ['calzada','losa','revoco']:
            bake['encode'](tool,surface(name),name,Path(tmp))
            target = bake['OUT']/(name+'-rgba.ktx2')
            subprocess.run([tool,'create','--format','R8G8B8A8_UNORM','--assign-tf','linear',
                            '--generate-mipmap','--zlib','8',Path(tmp)/(name+'.png'),target],check=True)
            subprocess.run([tool,'validate',target],check=True)
