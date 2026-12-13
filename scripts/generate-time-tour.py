"""Reconstruye las cuatro pistas y sus marcas de subtítulos con Piper y FFmpeg."""
import io
import json
import subprocess
import wave
import sys
from pathlib import Path
from piper import PiperVoice, SynthesisConfig

scripts = {
    'es': [
        'Viajamos a Carthago Nova, en tiempos del emperador Augusto.',
        'El teatro acaba de abrir sus puertas. La ladera de la colina sostiene las gradas.',
        'Frente a ti, dos pisos de columnas se elevan sobre el escenario.',
        'El travertino rosado de Mula contrasta con el mármol blanco de los capiteles.',
        'Tras la fachada, un jardín porticado invita a pasear. La representación va a comenzar.',
    ],
    'es-cercana': [
        'Ven conmigo. Vamos a retroceder dos mil años.',
        '¿Oyes el murmullo de las gradas? Estamos en Carthago Nova, en tiempos de Augusto.',
        'Mira el escenario. ¿Ves esas dos filas de columnas rosadas?',
        'La piedra viene de Mula. Y arriba, los capiteles son de mármol blanco.',
        'Imagina que todo el teatro guarda silencio. Acaba de salir el primer actor.',
    ],
    'en': [
        'Travel back two thousand years, to Carthago Nova in the age of Augustus.',
        'Imagine taking your seat on the hillside, among the other spectators.',
        'Across the stage, two tiers of columns rise above the actors.',
        'Their pink stone comes from Mula. Look up at the white marble capitals.',
        'Behind the stage lies a garden surrounded by colonnades. The performance is about to begin.',
    ],
    'fr': [
        'Remontons le temps. Nous voici à Carthago Nova, sous le règne d’Auguste.',
        'Prenez place sur les gradins, à flanc de colline.',
        'Face à vous, deux étages de colonnes encadrent la scène.',
        'La pierre rose de Mula contraste avec le marbre blanc des chapiteaux.',
        'Derrière la scène se cache un jardin bordé de portiques. Le spectacle va bientôt commencer.',
    ],
}
folder = Path('assets/time-tour')
extra = '--stops' in sys.argv
stops = json.loads(Path('scripts/roman-stops.json').read_text(encoding='utf-8')) if extra else {'teatro':None}
folder.mkdir(exist_ok=True)
cues = {name:{} for name in stops}
for index, key in enumerate(scripts):
    lang = key[:2]
    model = PiperVoice.load(next(Path('raw/voices').glob(lang+'*.onnx')))
    rate = model.config.sample_rate
    for name, texts in stops.items():
        lines = texts[index].split('|') if extra else scripts[key]
        buf = io.BytesIO()
        marks = []
        audio = wave.open(buf,'wb')
        audio.setparams((1,2,rate,0,'NONE','NONE'))
        for i,line in enumerate(lines):
            marks.append([audio.getnframes()/rate,line])
            scale = [.97,1.08,.96,1.03,1.1][i] if key=='es-cercana' else 1.05
            config = SynthesisConfig(speaker_id=1 if lang=='es' else None,length_scale=scale,
                                     noise_scale=.62 if key=='es-cercana' else .52,noise_w_scale=.65 if key=='es-cercana' else .55)
            for chunk in model.synthesize(line,config):
                audio.writeframes(chunk.audio_int16_bytes)
            audio.writeframes(bytes(2*int(rate*.42)))
        duration = audio.getnframes()/rate
        audio.close()
        marks.append([duration,''])
        speed = duration/max(20.5,min(duration,29)) if extra else 1
        cues[name][key] = [[round(t/speed,3),line] for t,line in marks]
        dest = folder/name if extra else folder
        dest.mkdir(exist_ok=True)
        subprocess.run(['ffmpeg','-loglevel','error','-y','-i','pipe:0','-af',f'atempo={speed},loudnorm=I=-16:LRA=8:TP=-2',
                        '-ar','24000','-b:a','96k',str(dest/(key+'.mp3'))], input=buf.getvalue(),check=True)
        print(name,key,round(duration/speed,2),flush=True)
path = Path('src/roman-cues.js' if extra else 'src/time-cues.js')
path.write_text('export const cues = '+json.dumps(cues if extra else cues['teatro'],ensure_ascii=False,indent=2)+';\n',encoding='utf-8')
