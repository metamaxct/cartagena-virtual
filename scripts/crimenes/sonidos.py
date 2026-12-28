"""Prepara los sonidos del libro generados con ElevenLabs Sound Effects (raw/crimenes-sonidos/<nombre>-<toma>.mp3).
Uso: python scripts/crimenes/sonidos.py votar  ->  maquetas/crimenes/sonidos/nuevos (todas las tomas, recortadas, para elegir)
     python scripts/crimenes/sonidos.py        ->  assets/crimenes/sonidos (las elegidas en TOMAS)"""
import subprocess as sp, sys
from pathlib import Path
import numpy as np
RAIZ = Path(__file__).resolve().parents[2]; DE = RAIZ / 'raw/crimenes-sonidos'; SR = 48000
# la toma que eligió el titular el 29-12-2026; la lengüeta no está porque prefirió el ruido sintetizado
TOMAS = {'golpe': 1, 'disparo': 1, 'turba': 3, 'latido': 1, 'cruje': 3, 'llama': 2, 'hoja': 1, 'sello': 2, 'chorro': 2}
SECOS = {'golpe', 'disparo', 'sello', 'chorro'}  # tienen que sonar en el mismo instante del salto

def lee(f): return np.frombuffer(sp.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-c:a', 'pcm_f32le', '-'], capture_output=True, check=True).stdout, '<f4').astype('f8')
def limpia(y, seco):
    """quita el silencio de los lados; en los secos, también lo flojo que haya antes del golpe"""
    m = len(y) // 240; e = np.sqrt((y[:m * 240].reshape(m, 240) ** 2).mean(1)); on = np.nonzero(e > e.max() * (0.25 if seco else 0.05))[0]; fin = np.nonzero(e > e.max() * 0.02)[0][-1]
    z = y[max(0, on[0] * 240 - 240):min(len(y), (fin + 1) * 240 + 4800)].copy(); n = min(4800, len(z)); z[:96] *= np.linspace(0, 1, 96); z[-n:] *= np.linspace(1, 0, n); return z * 0.89 / np.abs(z).max()
def guarda(y, f): sp.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '96k', str(f)], input=y.astype('<f4').tobytes(), check=True)

if __name__ == '__main__':
    votar = sys.argv[1:] == ['votar']; A = RAIZ / ('maquetas/crimenes/sonidos/nuevos' if votar else 'assets/crimenes/sonidos'); A.mkdir(parents=True, exist_ok=True)
    for f in sorted(DE.glob('*.mp3')) if votar else [DE / f'{n}-{t}.mp3' for n, t in TOMAS.items()]:
        n = f.stem.rsplit('-', 1)[0]; y = limpia(lee(f), n in SECOS); guarda(y, A / ((f.stem if votar else n) + '.mp3')); pico = np.argmax(np.abs(y) > 0.4) / SR; print(f'{f.stem:12s} {len(y) / SR:.2f} s  ataque {pico * 1000:.0f} ms')
