# La Patrona de la Caridad, para ver de lejos: parte de las piezas de un grupo anterior (.talla/tripo-piedad), con la túnica encarnada y el manto azul.
#   python scripts/escultura/tripo-patrona.py <carpeta con las tres láminas png>   y después
#   node scripts/escultura/tripo-paquete.mjs tripo-patrona i_patrona=.talla/tripo-patrona/cuerpo i_patronacara=.talla/tripo-patrona/cara i_patronacristo=.talla/tripo-patrona/cristo
import sys, shutil, os
import numpy as np
from PIL import Image
def pasa(a, de, a2): return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8'), de).convert(a2)) / 255.
rgb_to_hsv = lambda a: pasa(a, 'RGB', 'HSV')
hsv_to_rgb = lambda a: pasa(a, 'HSV', 'RGB')
lam = sys.argv[1]
for n, o in (('cuerpo', 'cuerpo-puesto'), ('cara', 'cara-puesta'), ('cristo', 'cristo-puesto')):
    d = f'.talla/tripo-patrona/{n}'; os.makedirs(d, exist_ok=True)
    for j, i in enumerate((1, 2, 3)):
        for k in ('pos', 'nor', 'uv', 'idx'):
            f = f'.talla/tripo-piedad/{o}/{k}{i}.bin'
            if os.path.exists(f): shutil.copy(f, f'{d}/{k}{j}.bin')
for n, t in (('', 1024), ('-cara', 512), ('-cristo', 512)):
    a = np.asarray(Image.open(f'{lam}/tripo-piedad{n}.webp').convert('RGB').resize((t, t), Image.LANCZOS)) / 255.; L = rgb_to_hsv(a); h, s, v = L[..., 0], L[..., 1], L[..., 2]
    frio = np.clip((s - .12) / .12, 0, 1) * ((h > .22) & (h < .75)); vino = np.clip((s - .38) / .12, 0, 1) * ((h > .9) | (h < .03)) * (v < .62)
    b = hsv_to_rgb(np.stack([np.full_like(h, .605), np.clip(s * .5 + .5, 0, .85), np.clip(v * 1.5 + .06, 0, 1)], -1)); r = hsv_to_rgb(np.stack([np.full_like(h, .03), np.clip(s * 1.05, 0, .86), np.clip(v * 1.75 + .05, 0, 1)], -1))
    if n == '': a = a * (1 - frio[..., None]) + b * frio[..., None]; a = a * (1 - vino[..., None]) + r * vino[..., None]
    else: a = a * (1 - frio[..., None]) + b * frio[..., None]
    Image.fromarray((a * 255).clip(0, 255).astype('uint8')).save(f'assets/dioramas/tripo-patrona{n}.webp', quality=86)
