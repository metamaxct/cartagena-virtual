"""Prepara la voz del teatro de sombras: iguala el volumen y mide cada frase para los rótulos. Uso: python scripts/sombras/voz.py
Entrada raw/cora/sirio/*.mp3 y scripts/sombras/voz.json (rótulos); salida assets/sombras/voz/*.mp3 y src/sombras/voz.js"""
import json, re, subprocess as sp, difflib
from pathlib import Path
from faster_whisper import WhisperModel
R = Path(__file__).resolve().parents[2]; V = json.loads((R / 'scripts/sombras/voz.json').read_text(encoding='utf8')); S = R / 'assets/sombras/voz'; S.mkdir(exist_ok=True)
m = WhisperModel('mobiuslabsgmbh/faster-whisper-large-v3-turbo', local_files_only=True, device='cpu', compute_type='int8', cpu_threads=6); n = lambda s: re.sub(r'[^\wñáéíóúü ]', ' ', s.lower()).split(); o = {}
for k, t in V.items():
    f = S / f'{k}.mp3'; sp.run(['ffmpeg', '-v', 'error', '-y', '-i', str(R / f'raw/cora/sirio/{k}.mp3'), '-af', 'loudnorm=I=-17:TP=-1.5:LRA=11,aresample=44100', '-ac', '1', '-b:a', '80k', str(f)], check=True)
    d = float(sp.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)], capture_output=True, text=True).stdout)
    W = [w for s in m.transcribe(str(f), language='es', beam_size=1, word_timestamps=True)[0] for w in s.words]; oye = n(' '.join(w.word for w in W)); quiere = n(t)
    if oye != quiere: print(k, [(quiere[a:b], oye[c:e]) for x, a, b, c, e in difflib.SequenceMatcher(None, quiere, oye).get_opcodes() if x != 'equal'])
    # cada frase entra cuando se dice: busca su primera palabra en lo oído, en orden
    frases = re.findall(r'[^.?…]+[.?…]+', t); rot = []; i = 0; tot = len(quiere); c = 0
    for fr in frases:
        j = min(len(W) - 1, round(c / tot * len(W))); cand = [q for q in range(max(0, j - 3), min(len(W), j + 4)) if n(W[q].word)[:1] == n(fr)[:1]]; q = min(cand, key=lambda q: abs(q - j)) if cand else j; rot.append([round(max(0, W[q].start - .1), 2) if c else 0, fr.strip()]); c += len(n(fr))
    o[k] = {'d': round(d, 2), 'r': rot}; print(k, o[k]['d'], rot, flush=True)
(R / 'src/sombras/voz.js').write_text('// Generado por scripts/sombras/voz.py: duración y momento de cada frase\nexport const VOZ = ' + json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('},', '},\n') + ';\n', encoding='utf8')
