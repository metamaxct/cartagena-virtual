"""Música propia, hecha por código, para el vídeo de la colección: percusión, bajo y cuerdas pulsadas en re menor, que cae en la guerra y vuelve con la fiesta."""
import wave
import numpy as np
SR = 48000
def haz(destino, o):
    dur = o['dur']; N = int(dur * SR); L = np.zeros(N + SR * 4); R = np.zeros(N + SR * 4); rnd = np.random.default_rng(7); T = 60 / 124
    def pon(t, x, g=1.0, pan=0.0):
        i = int(t * SR)
        if i < 0 or i >= N: return
        x = x[:len(L) - i]; L[i:i + len(x)] += x * g * np.sqrt((1 - pan) / 2) * 1.41; R[i:i + len(x)] += x * g * np.sqrt((1 + pan) / 2) * 1.41
    tt = lambda s: np.arange(int(s * SR)) / SR
    def bombo(): t = tt(0.34); return np.sin(2 * np.pi * (48 * t + 9 * (1 - np.exp(-t * 28)))) * np.exp(-t * 10)
    def tam(f): t = tt(0.4); return (np.sin(2 * np.pi * f * t * (1 + 0.12 * np.exp(-t * 30))) + 0.25 * rnd.normal(size=len(t)) * np.exp(-t * 60)) * np.exp(-t * 11)
    def palma(): t = tt(0.16); x = rnd.normal(size=len(t)); x = np.diff(x, prepend=0); return x * (np.exp(-t * 42) + 0.6 * np.exp(-np.abs(t - 0.014) * 160)) * 0.5
    def aro(): t = tt(0.05); return np.diff(rnd.normal(size=len(t)), prepend=0) * np.exp(-t * 90)
    def cuerda(m, s=0.9, br=0.5):
        f = 440 * 2 ** ((m - 69) / 12); p = int(SR / f); b = rnd.uniform(-1, 1, p); b = np.convolve(b, np.ones(3) / 3, 'same'); n = int(s * SR); y = np.empty(n)
        for i in range(0, n, p): k = min(p, n - i); y[i:i + k] = b[:k]; b = (b * br + np.roll(b, 1) * (1 - br)) * 0.992
        return y * np.minimum(1, (n - np.arange(n)) / 2000)
    def bajo(m, s): t = tt(s); f = 440 * 2 ** ((m - 69) / 12); return np.tanh(1.6 * (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t))) * np.minimum(1, t * 200) * np.exp(-t * 2.2) * np.minimum(1, (s - t) * 80)
    def manto(ms, s):
        t = tt(s); x = sum(np.sin(2 * np.pi * 440 * 2 ** ((m - 69) / 12) * t * (1 + d)) / (1 + k) for m in ms for k, d in enumerate((0, 0.003, -0.003))); return x * np.sin(np.pi * np.minimum(1, t / s)) ** 0.6 / len(ms)
    acordes = [(38, (62, 65, 69, 74)), (34, (62, 65, 70, 74)), (36, (60, 64, 67, 72)), (33, (61, 64, 69, 73))]
    g = [c for c in o['cortes'] if c['m'] in ('bombardeo', 'refugio', 'olite')]; q0, q1 = g[0]['desde'], g[-1]['hasta']  # la guerra, sin percusión
    s0 = next(c['desde'] for c in o['cortes'] if c['m'] == 'socorro'); s1 = next(c['desde'] for c in o['cortes'] if c['m'] == 'campamento'); fin = o['finVoz']
    c = 0
    while c * 4 * T < dur:
        t0 = c * 4 * T; b, ac = acordes[c % 4]
        for k in range(16):
            t = t0 + k * T / 4; guerra, santa = q0 - 0.1 <= t < q1, s0 - 0.1 <= t < s1
            if t > fin + 0.9: break
            if guerra: continue
            if santa:
                if k % 8 == 0: pon(t, tam(70), 0.5)
                if k % 8 in (4, 6): pon(t, tam(105), 0.16)
                continue
            lleno = t > 5 or t >= s1
            if k in (0, 6, 8, 11) if lleno else k in (0, 8): pon(t, bombo(), 0.85)
            if lleno and k in (4, 12): pon(t, palma(), 0.5, 0.15)
            if lleno and k in (3, 7, 10, 14, 15): pon(t, tam((150, 190, 125)[k % 3]), 0.24, (-0.5, 0.5)[k % 2])
            pon(t, aro(), 0.10 if k % 4 == 2 else 0.045, 0.4)
            if k in (0, 3, 6, 8, 11, 14): pon(t, bajo(b, T * 0.7), 0.34)
            if k % 2 == 0 or lleno and k % 4 == 3: pon(t, cuerda(ac[(k * 3 // 2 + c) % 4] + (12 if k in (6, 14) else 0)), 0.30, (-0.35, 0.35)[k // 2 % 2])
        if t0 < fin: pon(t0, manto(ac[:3], min(4.4 * T, max(0.5, dur - t0))), 0.10 if not q0 <= t0 < q1 else 0.2)
        c += 1
    pon(fin + 0.95, bombo(), 1.0); pon(fin + 0.95, cuerda(50, 2.2), 0.5); pon(fin + 0.95, cuerda(62, 2.2), 0.4, 0.3); pon(fin + 0.95, cuerda(69, 2.2), 0.35, -0.3)
    # sala corta y la música por debajo de la voz
    for X in (L, R):
        for d, g2 in ((0.031, 0.22), (0.047, 0.17), (0.071, 0.12), (0.113, 0.08)): k = int(d * SR); X[k:] += X[:-k] * g2
    x = np.stack([L[:N], R[:N]], 1); t = np.arange(N) / SR; niv = np.interp(t, [0, 0.15, 0.3, fin - 0.1, fin + 0.5, dur - 0.9, dur], [0.6, 0.6, 0.15, 0.15, 0.5, 0.5, 0]); x = np.tanh(x * 0.8) * niv[:, None] * 0.5
    with wave.open(str(destino), 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
    return destino
