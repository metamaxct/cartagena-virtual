"""Recorta y monta los sonidos reales del teatro de sombras a partir de grabaciones de dominio público (raw/sombras/sonidos-libres; fuentes en docs/sombras-sonidos.md).
Uso: python scripts/sombras/sonidos_libres.py  ->  assets/sombras/sonidos/*.mp3"""
import subprocess as sp
from pathlib import Path
import numpy as np
from scipy import signal
RAIZ = Path(__file__).resolve().parents[2]; DE = RAIZ / 'raw/sombras/sonidos-libres'; A = RAIZ / 'assets/sombras/sonidos'; SR = 48000; az = np.random.default_rng(7)

def lee(n, canales=1): return np.frombuffer(sp.run(['ffmpeg', '-v', 'error', '-i', str(DE / n), '-ac', str(canales), '-ar', str(SR), '-f', 'f32le', '-c:a', 'pcm_f32le', '-'], capture_output=True, check=True).stdout, '<f4').reshape(-1, canales).astype('f8')
def trozo(y, a, b, entra=0.004, sale=0.08):
    z = y[int(a * SR):int(b * SR)].copy(); n, m = int(entra * SR), int(sale * SR); z[:n] *= np.linspace(0, 1, n)[:, None]; z[-m:] *= (np.linspace(1, 0, m) ** 1.5)[:, None]; return z
def ritmo(y, k):
    """como una cinta: k<1 más lento y más grave"""
    return np.stack([np.interp(np.arange(0, len(y) - 1, k), np.arange(len(y)), c) for c in (signal.sosfiltfilt(signal.butter(6, min(0.99, 0.95 / max(k, 1)), output='sos'), c) if k > 1 else c for c in y.T)], 1)
def filtra(y, tipo, f, orden=2): return signal.sosfilt(signal.butter(orden, f, tipo, fs=SR, output='sos'), y, axis=0)
def aprieta(y, k):
    """acerca lo flojo a lo fuerte siguiendo la envolvente (k=1 no toca nada)"""
    e = np.sqrt(signal.sosfiltfilt(signal.butter(1, 25, fs=SR, output='sos'), (y ** 2).mean(1)).clip(1e-9)); e /= e.max(); return y * ((e + 0.004) ** (k - 1))[:, None]
def pon(m, y, t, v=1): i = int(t * SR); n = min(len(y), len(m) - i); m[i:i + n] += y[:n] * v
def guarda(n, y, k='96k'):
    y = filtra(y, 'highpass', 35); y = np.tanh(y / np.abs(y).max() * 1.25); y *= 0.89 / np.abs(y).max(); f = A / f'{n}.mp3'; sp.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(y.shape[1]), '-i', '-', '-b:a', k, str(f)], input=y.astype('<f4').tobytes(), check=True); print(f'{n:12s} {len(y) / SR:.2f} s {f.stat().st_size // 1024} KB')

A.mkdir(exist_ok=True)
# palmadas sueltas: las que tienen silencio alrededor en el aplauso de 40 personas
y = lee('aplauso40.flac'); e = np.sqrt(np.convolve(y[:, 0] ** 2, np.ones(240) / 240, 'same'))[::240]; libres = []
for k in range(40, int(9.5 * 200)):
    if e[k] == e[k - 12:k + 24].max() and e[k] > 0.012: libres.append((e[k] / (np.median(np.r_[e[k - 34:k - 10], e[k + 26:k + 44]]) + 1e-4), k / 200))
libres = sorted(libres, reverse=True)[:5]; print('palmadas en', [f'{t:.2f} ({20 * np.log10(r):.0f} dB)' for r, t in libres])
for i, (_, t) in enumerate(libres): guarda(f'palma-{i + 1}', trozo(y, t - 0.012, t + 0.2, 0.004, 0.12))
# aplauso: entrada natural (hasta 1,2 s) y cuerpo que se repite sin costura entre 1,2 y 4,6 s
y = aprieta(lee('aplauso40.flac', 2), 0.7); z = trozo(y, 0.88, 6.4, 0.004, 0.02); a, b, c = int(1.2 * SR), int(4.6 * SR), int(0.5 * SR); w = np.linspace(0, 1, c)[:, None]; z = z[:b].copy(); cola = trozo(y, 0.88, 6.4)[a - c:a]; z[b - c:b] = z[b - c:b] * np.sqrt(1 - w) + cola * np.sqrt(w); guarda('aplauso', z, '128k')
# alas: cuatro batidas reales y las mismas, algo más lentas, alejándose
y = trozo(lee('paloma.flac'), 0.07, 0.6, 0.02, 0.1); y = aprieta(y, 0.75)
for n, k in ((1, 1), (2, 0.9)): m = np.zeros((int(1.9 * SR), 1)); pon(m, ritmo(y, k), 0); pon(m, ritmo(y, k * 0.95), 0.46 / k, 0.62); pon(m, filtra(ritmo(y, k * 0.9), 'lowpass', 4500), 0.96 / k, 0.32); guarda(f'aleteo-{n}', m)
# soplo y cerilla
y = lee('soplido.flac'); guarda('sopla', trozo(y, 0.25, 0.62, 0.01, 0.12))
y = lee('cerilla.flac'); guarda('fosforo', aprieta(trozo(y, 4.28, 5.0, 0.004, 0.25), 0.55))
# derrumbe: catorce caídas reales a distinta velocidad (piedras de distinto tamaño) sobre grava frenada
P = lee('piedras.flac'); G = lee('grava.ogg'); caidas = [0.2, 1.71, 3.1, 4.64, 6.21, 8.28, 10.1, 11.69, 13.24, 14.96, 16.54, 18.63, 20.04, 25.04, 27.93]
for n in (1, 2):
    m = np.zeros((int(4.4 * SR), 1)); T = np.r_[0, 0.1, 0.22, np.sort(az.uniform(0.3, 2.9, 15) ** 1.15)]
    for i, t in enumerate(T): c0 = az.choice(caidas); k = az.uniform(0.38, 0.6) if i < 6 else az.uniform(0.5, 0.95); pon(m, ritmo(aprieta(trozo(P, c0 - 0.01, c0 + 1.1, 0.002, 0.3), 0.75), k), t, az.uniform(0.5, 1) * (1 - t / 4.6))
    g = ritmo(aprieta(trozo(G, 16.3, 18.6, 0.02, 0.8), 0.6), 0.55); g /= np.abs(g).max(); pon(m, g, 0.05, 0.6 * np.abs(m).max()); r = filtra(ritmo(aprieta(trozo(G, 41.2, 43.3, 0.02, 0.8), 0.6), 0.3), 'lowpass', 260); r /= np.abs(r).max(); m = m / np.abs(m).max(); pon(m, r, 0, 0.7); m[-int(0.9 * SR):] *= np.linspace(1, 0, int(0.9 * SR))[:, None]; guarda(f'derrumbe-{n}', aprieta(m, 0.8))
# piedrecillas: tres puñados de grava
for n, (a, b) in enumerate(((3.0, 5.2), (20.6, 23.2), (36.2, 38.6)), 1): guarda(f'polvo-{n}', aprieta(filtra(ritmo(trozo(G, a, b, 0.03, 0.9), 1.12), 'highpass', 250), 0.75))
# bombazo: la misma explosión a tres velocidades, más lejos cuanto más lenta, y su eco
y = lee('explosion.flac')[:int(2.4 * SR)]; y = aprieta(y, 0.45); m = np.zeros((int(5 * SR), 1)); pon(m, ritmo(y, 0.62), 0); pon(m, filtra(ritmo(y, 0.36), 'lowpass', 700), 0.02, 0.9); pon(m, filtra(ritmo(y, 0.5), 'lowpass', 420), 0.62, 0.35); pon(m, filtra(ritmo(y, 0.42), 'lowpass', 300), 1.35, 0.22); m[-int(1.2 * SR):] *= np.linspace(1, 0, int(1.2 * SR))[:, None]; guarda('bomba', m)
