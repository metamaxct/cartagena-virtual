"""Recorta los sonidos del teatro de sombras generados con ElevenLabs Sound Effects (raw/sombras/sonidos-generados; lista en docs/sombras-sonidos.md).
Uso: python scripts/sombras/sonidos_generados.py  ->  assets/sombras/sonidos/*.mp3"""
import subprocess as sp
from pathlib import Path
import numpy as np
RAIZ = Path(__file__).resolve().parents[2]; DE = RAIZ / 'raw/sombras/sonidos-generados'; A = RAIZ / 'assets/sombras/sonidos'; SR = 48000
# la toma que eligió el titular de cada uno
TOMAS = {'pared': 2, 'llave': 2, 'portazo': 1, 'farol': 1, 'desvanece': 1, 'arrastre': 1, 'ropa': 1, 'nudillos': 2, 'cerrojo': 2, 'abre': 2, 'reja': 2, 'remo': 2, 'cubierta': 1, 'mecha': 2, 'corre': 1, 'hunde': 2, 'chapuzon': 1, 'remada': 1, 'grupo': 1, 'brocha': 1, 'montacargas': 2, 'escalones': 1, 'vagon': 1, 'postigo': 6, 'procesion': 5, 'manga': 6, 'choque': 3}
# segundo en que empieza de verdad, si delante hay ruido que retrasaría el golpe
DESDE = {'postigo': 0.66}

def lee(f): return np.frombuffer(sp.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-c:a', 'pcm_f32le', '-'], capture_output=True, check=True).stdout, '<f4').astype('f8')
def limpia(y):
    """quita el silencio de los lados"""
    m = len(y) // 480; e = np.sqrt((y[:m * 480].reshape(m, 480) ** 2).mean(1)); on = np.nonzero(e > e.max() * 0.05)[0]; z = y[max(0, on[0] * 480 - 480):min(len(y), (on[-1] + 1) * 480 + 9600)].copy(); n = min(4800, len(z)); z[:240] *= np.linspace(0, 1, 240); z[-n:] *= np.linspace(1, 0, n); return z
def acerca(y, largo=9.2, desde=1.5, cruce=1.0):
    """el vagón viene de lejos: la misma toma, alargada con un cruce y creciendo hasta el choque"""
    n, a, c = int(largo * SR), int(desde * SR), int(cruce * SR); y = y[:-9600]; w = np.linspace(0, 1, c); z = np.r_[y[:-c], y[-c:] * np.cos(w * np.pi / 2) + y[a:a + c] * np.sin(w * np.pi / 2), y[a + c:]][:n]; return z * np.linspace(0.28, 1, len(z)) ** 1.4

if __name__ == '__main__':
    for n, t in TOMAS.items():
        y = limpia(lee(DE / f'{n}-{t}.mp3')[int(DESDE.get(n, 0) * SR):]); y = acerca(y) if n == 'vagon' else y; y *= 0.89 / np.abs(y).max(); f = A / f'{n}.mp3'
        sp.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '96k', str(f)], input=y.astype('<f4').tobytes(), check=True); print(f'{n:12s} {len(y) / SR:.2f} s {f.stat().st_size // 1024} KB')
