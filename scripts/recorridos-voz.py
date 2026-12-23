"""Voz y tiempos de los recorridos guiados de las maquetas. Ejecutar desde la raíz.

  python scripts/recorridos-voz.py teatro            los tres idiomas, con voces sintéticas: Kokoro 1.0, y Piper en francés
  python scripts/recorridos-voz.py teatro es         solo un idioma (se pueden lanzar los tres a la vez)
  python scripts/recorridos-voz.py teatro es --grabado CARPETA
      usa grabaciones propias (ElevenLabs): un archivo por escena, 01.mp3, 02.mp3…, en el orden del guion
  --salida CARPETA   escribe en otro sitio, para probar

Escribe assets/dioramas/voz/<maqueta>-<idioma>.mp3 y, al lado, un .json con los tiempos de cada frase.
En francés Kokoro se come sílabas; por eso se usa Piper (raw/voices), con la misma locutora, SIWIS.
Con --grabado, faster-whisper (si está) escucha dónde cambia cada frase.
Necesita ffmpeg, kokoro_onnx y la carpeta con kokoro-v1.0.onnx y voices-v1.0.bin (KOKORO, si no está en la de siempre).
"""
from pathlib import Path
import difflib, json, os, re, subprocess as sp, sys, unicodedata
import numpy as np

SR = 24000; ENTRA, FRASE, ESCENA, FINAL = 1.2, 0.55, 1.4, 3.0  # silencios, en segundos
OUT = Path(sys.argv[sys.argv.index('--salida') + 1] if '--salida' in sys.argv else 'assets/dioramas/voz'); VOZ = {'es': ('ef_dora', 'es', 0.92), 'en': ('bf_emma', 'en-gb', 0.93)}  # voz, pronunciación y ritmo
LANGS = ['es', 'en', 'fr']; PIPER = Path('raw/voices/Scripts/python.exe')
MODELOS = Path(os.environ.get('KOKORO', Path.home() / 'Desktop/claude/herramientas/modelos'))

def guion(maqueta):
    js = "import {recorrido as r} from './src/diorama/recorridos/%s.js'; import {dicho} from './src/diorama/recorrido.js'; console.log(JSON.stringify(r.map(e=>({aire:e.aire,frases:e.frases.map(f=>({es:dicho(f,'es'),en:dicho(f,'en'),fr:dicho(f,'fr')}))}))))" % maqueta
    return json.loads(sp.check_output(['node', '--input-type=module', '-e', js]).decode('utf8'))
def lee(fuente, **k):
    return np.frombuffer(sp.run(['ffmpeg', '-v', 'error', *fuente, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], stdout=sp.PIPE, check=True, **k).stdout, np.int16)
def recorta(x, umbral=260):  # quita el silencio de los extremos
    i = np.flatnonzero(np.abs(x.astype(np.int32)) > umbral); return x[max(0, i[0] - 480):i[-1] + 1200] if len(i) else x
def kokoro(lang):
    from kokoro_onnx import Kokoro
    k = Kokoro(str(MODELOS / 'kokoro-v1.0.onnx'), str(MODELOS / 'voices-v1.0.bin')); voz, habla, ritmo = VOZ[lang]
    def di(texto):
        x, sr = k.create(texto, voice=voz, speed=ritmo, lang=habla)
        return recorta(lee(['-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', 'pipe:0'], input=np.asarray(x, np.float32).tobytes()))
    return di
def piper(frases):
    prog = """import sys,json;from pathlib import Path;from piper import PiperVoice,SynthesisConfig
v=PiperVoice.load(next(Path('raw/voices').glob('fr*.onnx')));c=SynthesisConfig(length_scale=1.17,noise_scale=.5,noise_w_scale=.6)
print(json.dumps([v.config.sample_rate,[b''.join(k.audio_int16_bytes for k in v.synthesize(t,c)).hex() for t in json.loads(sys.stdin.buffer.read())]]))"""
    sr, l = json.loads(sp.run([str(PIPER), '-c', prog], input=json.dumps(frases).encode(), stdout=sp.PIPE, check=True).stdout)
    hechas = {f: recorta(lee(['-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', 'pipe:0'], input=bytes.fromhex(x))) for f, x in zip(frases, l)}
    return hechas.__getitem__
def oyente():
    """Con faster-whisper, dónde se oye cada palabra de una grabación. Sin él, None: las frases se reparten por su longitud."""
    try:
        sys.path.insert(0, str(MODELOS.parent)); import transcribir; transcribir.preparar_cuda()
        from faster_whisper import WhisperModel
        w = WhisperModel('large-v3-turbo', device='cuda', compute_type='float16')
    except Exception as e: print('Sin transcriptor, los cortes de frase son aproximados:', e); return None
    llano = lambda s: re.sub(r'[^a-z0-9 ]', '', ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if not unicodedata.combining(c)))
    def oye(x, frases, lang):
        """Entre qué dos segundos cae cada cambio de frase; None si ahí no se reconoce lo dicho."""
        pal = [p for s in w.transcribe(np.interp(np.arange(0, len(x), SR / 16000), np.arange(len(x)), x).astype(np.float32) / 32768, language=lang, word_timestamps=True, condition_on_previous_text=False)[0] for p in s.words]
        a = [t for f in frases for t in llano(f).split()]; b = [llano(p.word).strip() for p in pal]; par = {}
        for i, j, l in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks(): par.update({i + q: j + q for q in range(l)})
        for p in pal: p.start = max(p.start, p.end - 1.5)  # si se salta el principio, estira la primera palabra que oye
        out, k, antes = [], 0, 0
        for f in frases[:-1]:
            k += len(llano(f).split()); antes += len(f) * 0.035; u = par.get(k - 1)
            v = next((par[q] for q in (k, k + 1, k + 2) if q in par and (q == k or k in par) and pal[par[q]].start > antes), None)  # nadie habla tan deprisa: esa palabra es otra igual de antes
            out.append((pal[u].end, pal[v].start) if u is not None and v is not None else (pal[v].start - 0.5, pal[v].start) if v is not None else (pal[u].end, pal[u].end + 0.5) if u is not None else None)
        return out
    return oye
def reparte(x, frases, oido=None):
    """Dónde acaba cada frase en una escena grabada de una pieza: el silencio más claro cerca de donde se oye el cambio o, si no se sabe, de donde toca por longitud."""
    w = SR // 50; e = np.sqrt(np.convolve(np.array([np.mean(x[i:i + w].astype(float) ** 2) for i in range(0, len(x) - w, w)]), np.ones(7) / 7, 'same')); D = len(e)
    n = np.cumsum([len(f) + 6 for f in frases]); cortes = [0]
    for q, k in enumerate(n[:-1]):
        o = oido and oido[q]; c = sum(o) / 2 * SR / w if o else k / n[-1] * D; ancho = 25 if o else 0.16 * D
        peso = e / (np.median(e) + 1) + ((np.arange(D) - c) / ancho) ** 2; peso[:cortes[-1] + 15] = 1e9; cortes.append(int(np.argmin(peso)))
    return [round(c * w / SR, 2) for c in cortes] + [round(len(x) / SR, 2)]

def main():
    arg = sys.argv[1:]; grabado = Path(arg[arg.index('--grabado') + 1]) if '--grabado' in arg else None
    maqueta = arg[0]; langs = [a for a in arg[1:] if a in LANGS] or LANGS; rec = guion(maqueta); oye = oyente() if grabado else None; OUT.mkdir(parents=True, exist_ok=True)
    if grabado and len(langs) != 1: sys.exit('Con --grabado hay que decir un solo idioma')
    for lang in langs:
        partes, marcas, t = [np.zeros(int(ENTRA * SR), np.int16)], [], ENTRA; di = None if grabado else kokoro(lang) if lang in VOZ else piper([f[lang] for e in rec for f in e['frases']])
        def pon(x):
            nonlocal t; partes.append(x); t += len(x) / SR
        for i, e in enumerate(rec):
            frases = [f[lang] for f in e['frases']]
            if grabado:
                a = next(iter(sorted(grabado.glob('%02d*.*' % (i + 1)))), None)
                if not a: sys.exit('Falta la grabación %02d en %s' % (i + 1, grabado))
                x = recorta(lee(['-i', str(a)])); c = reparte(x, frases, oye and oye(x, frases, lang)); marcas += [[round(t + c[k], 2), round(t + c[k + 1], 2)] for k in range(len(frases))]; pon(x)
            else:
                for k, f in enumerate(frases):
                    if k: pon(np.zeros(int(FRASE * SR), np.int16))
                    x = di(f); marcas.append([round(t, 2), round(t + len(x) / SR, 2)]); pon(x)
            pon(np.zeros(int((e.get('aire') or ESCENA) * SR), np.int16))
        pon(np.zeros(int((FINAL - ESCENA) * SR), np.int16))
        sp.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', 'pipe:0', '-af', 'loudnorm=I=-16:TP=-2:LRA=9', '-ar', str(SR), '-b:a', '64k', str(OUT / f'{maqueta}-{lang}.mp3')], input=np.concatenate(partes).tobytes(), check=True)
        (OUT / f'{maqueta}-{lang}.json').write_text(json.dumps({'dur': round(t, 2), 'frases': marcas}, separators=(',', ':')) + '\n', encoding='utf8', newline='\n')
        print(maqueta, lang, '%d:%02d' % divmod(round(t), 60), flush=True)
if __name__ == '__main__': main()
