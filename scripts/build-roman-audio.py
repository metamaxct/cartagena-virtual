"""Genera las visitas ilustradas con Piper. Ejecutar desde la raíz con los modelos de raw/voices."""
from pathlib import Path
import io,json,sys,subprocess,wave
import onnxruntime as ort
from piper import PiperVoice, SynthesisConfig
from piper.config import PiperConfig

period='military' if '--military' in sys.argv else 'modern' if '--modern' in sys.argv else 'roman'

def build(key):
    lang=key[:2]
    model=next(Path('raw/voices').glob(lang+'*.onnx'))
    opt=ort.SessionOptions()
    opt.intra_op_num_threads=3
    opt.inter_op_num_threads=1
    voice=PiperVoice(session=ort.InferenceSession(str(model),sess_options=opt,providers=['CPUExecutionProvider']),
                     config=PiperConfig.from_dict(json.loads(Path(str(model)+'.json').read_text(encoding='utf8'))))
    rate=voice.config.sample_rate
    target=Path('assets/time-tour')
    script=Path('scripts',period+'-stories',lang+'.txt').read_text(encoding='utf8')
    data={}
    for section in script.strip().split('# ')[1:]:
        name,*lines=section.strip().splitlines()
        buf=io.BytesIO()
        marks=[]
        with wave.open(buf,'wb') as audio:
            audio.setparams((1,2,rate,0,'NONE','NONE'))
            for i,line in enumerate(lines):
                if not line:continue
                marks.append([audio.getnframes()/rate,line])
                warm=key=='es-cercana'
                scale=[1.04,1.10,1.02,1.07,1.11][i%5] if warm else {'es':1.06,'en':1.06,'fr':1.06}[lang]
                scale*=dict(es=1.15,en=1.03,fr=1.055)[lang]
                conf=SynthesisConfig(speaker_id=1 if lang=='es' else None,length_scale=scale,
                    noise_scale=.62 if warm else .52,noise_w_scale=.65 if warm else .55)
                for chunk in voice.synthesize(line,conf):
                    audio.writeframes(chunk.audio_int16_bytes)
                audio.writeframes(bytes(2*int(rate*(1.45 if i%4==3 else .88))))
            duration=audio.getnframes()/rate
        speed=duration/120
        dest=target if name=='teatro' else target/name
        dest.mkdir(exist_ok=True,parents=True)
        subprocess.run(['ffmpeg','-loglevel','error','-y','-i','pipe:0','-af',
            f'atempo={speed},loudnorm=I=-16:LRA=8:TP=-2,apad=whole_dur=120,atrim=duration=120',
            '-ar','24000','-b:a','96k',str(dest/(key+'.mp3'))],input=buf.getvalue(),check=True)
        data[name]=[[round(t/speed,3),s] for t,s in marks]+[[120,'']]
        print(key,name,round(duration,2),round(speed,3),flush=True)
    Path('raw',key+'-'+period+'.json').write_text(json.dumps(data,ensure_ascii=False),encoding='utf8')

def combine():
    tracks={k:json.loads(Path('raw',k+'-'+period+'.json').read_text(encoding='utf8')) for k in ['es','es-cercana','en','fr']}
    data={name:{k:v[name] for k,v in tracks.items()} for name in tracks['es']}
    assert len(data)=={'modern':4,'military':5,'roman':8}[period]
    groups=[(period,data)] if period!='roman' else [('time',data.pop('teatro')),('roman',data)]
    for name,obj in groups:
        Path('src',name+'-cues.js').write_text('export const cues = '+json.dumps(obj,ensure_ascii=False,indent=2)+';\n',encoding='utf8')

if __name__=='__main__':
    for key in [k for k in sys.argv[1:] if k not in ('--modern','--military')] or ['es','es-cercana','en','fr','combine']:
        combine() if key=='combine' else build(key)
