"""Genera solo la interpretación A con Piper y FFmpeg desde la raíz del proyecto."""
from pathlib import Path
import io
import json
import re
import subprocess
import wave
from piper import PiperVoice, SynthesisConfig

source = """
import { NARRATIONS } from './src/guide-text.js';
import { cercanaText } from './src/guide-cercana.js';
console.log(JSON.stringify(Object.fromEntries(Object.entries(NARRATIONS).map(([id,t])=>[id,cercanaText(id,t.es)]))));
"""
texts = json.loads(subprocess.check_output(['node','--input-type=module','-e',source]))
voice = PiperVoice.load(Path('raw/voices/es_ES-sharvard-medium.onnx'))
out = Path('assets/guide/es-cercana')
out.mkdir(exist_ok=True)
rate = voice.config.sample_rate
for name, text in texts.items():
    buf = io.BytesIO()
    lines = re.split(r'(?<=[.?!])\s+', text)
    with wave.open(buf,'wb') as audio:
        audio.setparams((1,2,rate,0,'NONE','NONE'))
        for i,line in enumerate(lines):
            scale = (0.97,1.08,0.96,1.03,1.1)[i%5]
            config = SynthesisConfig(speaker_id=1,length_scale=scale,noise_scale=.62,noise_w_scale=.65)
            for chunk in voice.synthesize(line,config):
                audio.writeframes(chunk.audio_int16_bytes)
            pause = .15 if i==len(lines)-1 else .42 if line.endswith('?') else (.22,.42,.18,.36,.15)[i%5]
            audio.writeframes(bytes(2*int(rate*pause)))
        duration = audio.getnframes()/rate
    target = max(20.3,min(duration,25.9))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i','pipe:0','-af',
                    f'atempo={duration/target:.5f},loudnorm=I=-16:LRA=8:TP=-2',
                    '-ar','24000','-b:a','96k',str(out/(name+'.mp3'))],input=buf.getvalue(),check=True)
    print(name,round(duration,2),flush=True)
