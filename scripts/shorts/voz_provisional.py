"""Voz provisional de los shorts de las maquetas sin Cora. Uso: python scripts/shorts/voz_provisional.py peste   → raw/provisional/shorts/peste.mp3"""
import importlib.util, json, subprocess as sp, sys
from pathlib import Path
import numpy as np
RAIZ = Path(__file__).resolve().parents[2]; e = importlib.util.spec_from_file_location('v', RAIZ / 'scripts/recorridos-voz.py'); V = importlib.util.module_from_spec(e); e.loader.exec_module(V)
d = RAIZ / 'raw/provisional/shorts'; d.mkdir(parents=True, exist_ok=True); di = V.kokoro('es')
js = "import {shorts} from './scripts/shorts/lee.mjs'; import {dicho} from './src/diorama/recorrido.js'; console.log(JSON.stringify(Object.fromEntries(shorts().map(s=>[s.id,s.frases.map(f=>dicho(f,'es'))]))))"
G = json.loads(sp.run(['node', '--input-type=module', '-e', js], cwd=RAIZ, stdout=sp.PIPE, check=True).stdout)
for m in sys.argv[1:]:
    x = np.concatenate([y for f in G[m] for y in (di(f), np.zeros(int(V.SR * 0.3), np.int16))])
    sp.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(V.SR), '-ac', '1', '-i', '-', '-af', 'loudnorm=I=-16:TP=-1.5', '-b:a', '160k', str(d / f'{m}.mp3')], input=x.tobytes(), check=True); print(m, f'{len(x) / V.SR:.1f} s')
