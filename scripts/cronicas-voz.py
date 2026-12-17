"""Genera pistas de narración y marcas de tiempo de las crónicas. Ejecutar desde la raíz."""
from pathlib import Path
import wave, json, subprocess as sp, sys
from piper import PiperVoice, SynthesisConfig
out=Path('assets/cronicas')
out.mkdir(exist_ok=True)
lang=sys.argv[1] if len(sys.argv)>1 else 'es'
voice=PiperVoice.load(next(Path('raw/voices').glob(lang+'*.onnx')))
lines=Path('scripts/cronicas.txt').read_text(encoding='utf8').splitlines()
translation=iter(Path('scripts/cronicas-'+lang+'.txt').read_text(encoding='utf8').splitlines()) if lang!='es' else None
for line in lines:
 if line.startswith('#'):
  key=line[1:].split('|')[0]
  n=0
 elif '|' in line:
  n+=1
  cues=[]
  stem=key+str(n)+'-'+lang
  w=wave.open('raw/'+stem+'.wav','wb')
  rate=voice.config.sample_rate
  w.setparams((1,2,rate,0,'NONE','NONE'))
 else:
  if translation:line=next(translation)
  cues.append([round(w.getnframes()/rate,3),line])
  w.writeframes(bytes(2*int(.32*rate)))
  for chunk in voice.synthesize(line,SynthesisConfig(speaker_id=1 if lang=='es' else None,length_scale=1.19 if lang=='es' else 1.12,noise_scale=.52,noise_w_scale=.55)):
   w.writeframes(chunk.audio_int16_bytes)
  w.writeframes(bytes(2*int(.9*rate)))
  if len(cues)==3:
   cues.append([round(w.getnframes()/rate,3),''])
   w.close()
   sp.run(['ffmpeg','-loglevel','error','-y','-i','raw/'+stem+'.wav','-af','loudnorm=I=-16:TP=-2:LRA=9','-ar','24000','-b:a','64k',str(out/(stem+'.mp3'))],check=True)
   Path('raw/'+stem+'.json').write_text(json.dumps(cues,ensure_ascii=False),encoding='utf8')
   print(stem,cues[-1][0],flush=True)
