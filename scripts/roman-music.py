"""Ocho composiciones originales para Carthago Nova. Python, NumPy, SciPy y FFmpeg."""
from pathlib import Path
import subprocess
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve

root=Path(__file__).resolve().parents[1]
folder=root/'assets'/'time-tour'/'music'
folder.mkdir(exist_ok=True)
sr=44100
# Tónica, pulso, modo, frase de la tibia, intensidad del tambor y brillo de la cuerda.
pieces={
    'teatro':(146.83,82,[0,2,3,5,7,9,10],[4,5,4,2,3,1,0,2,4,6,5,3,2,1,0,0],.46,.75),
    'augusteum':(130.81,69,[0,1,3,5,7,8,10],[7,6,4,3,4,5,4,1,3,2,1,0],.34,.51),
    'fortuna':(164.81,79,[0,2,3,5,7,8,10],[2,4,5,7,6,4,5,3,2,1,2,0],.08,.64),
    'molinete':(174.61,88,[0,2,4,5,7,9,10],[4,6,5,3,2,3,4,7,6,5,2,0],.22,.81),
    'decumano':(138.59,97,[0,1,3,5,7,8,10],[0,2,1,0,3,4,2,1,4,5,4,0],.63,.66),
    'decumanoMerced':(196,106,[0,2,4,5,7,9,10],[2,4,3,2,1,0,4,5,7,6,5,4,2,3,1,0],.54,.9),
    'ciega':(123.47,63,[0,2,3,5,7,8,10],[4,3,1,2,1,0,-1,0],.03,.42),
    'anfiteatro':(110,110,[0,1,3,5,7,8,10],[0,4,4,3,4,7,6,5,4,3,1,0],1,.85)
}
def movement(name,number,params,part):
    rootnote,bpm,scale,melody,drum,brightness=params
    rng=np.random.default_rng(814+number+part*33)
    melody=[melody,melody[4:]+melody[:4],list(reversed(melody)),melody[2:]+melody[:2],melody][part]
    drum*=[1,.47,.74,.38,.84][part]
    brightness*=[1,.85,1,.75,.9][part]
    bpm+=[0,-5,4,-3,0][part]
    duration=24
    beat=60/bpm
    song=np.zeros((sr*duration,2))
    def hz(degree):
        return rootnote*2**(degree//7+scale[degree%7]/12)
    def mix(start,sound,pan):
        a=max(0,round(sr*start))
        end=min(len(song),a+len(sound))
        if end>a:song[a:end]+=sound[:end-a,None]*np.sqrt([.5-.42*pan,.5+.42*pan])
    def noise(t,lo,hi):
        a=sosfilt(butter(2,[lo,hi],fs=sr,btype='bandpass',output='sos'),rng.normal(size=len(t)))
        return a/max(a.std(),.00001)
    def lyre(at,d,amp,pan):
        t=np.arange(sr*2)/sr
        f=hz(d)*rng.uniform(.997,1.003)
        tone=np.zeros(len(t))
        pick=rng.uniform(.14,.28)
        for i in range(1,13):
            partial=f*i*(1+.000031*i*i)
            gain=np.sin(np.pi*i*pick)*i**(-1.5+brightness*.67)
            tone+=gain*np.sin(2*np.pi*partial*t)*np.exp(-t*(1.9+i*.65+i*i*.088))
        tone+=.055*noise(t,1230,6200)*np.exp(-t*82)
        mix(at,tone*(1-np.exp(-t*1100))*amp,pan)
    def reed(at,d,length,amp):
        t=np.arange(round(length*sr))/sr
        pitch=hz(d)*(1-.023*np.exp(-t*25)+.0036*np.sin(t*31)*np.minimum(1,t*3)+.00085*np.sin(t*16.1))
        phase=2*np.pi*np.cumsum(pitch)/sr
        envelope=(1-np.exp(-t*22))*np.clip((length-t)/.125,0,1)**1.4
        tone=np.sin(phase)+(.065+.09*brightness)*np.sin(2*phase+.3)+.129*np.sin(3*phase+.1)+.031*np.sin(5*phase)
        air=noise(t,850,5100)*(.018+.054*np.exp(-t*19))
        mix(at,(tone+air)*amp*envelope*(1+.034*np.sin(27*t)),.1)
    def strike(at,amp,rim):
        t=np.arange(sr//2)/sr
        f=154 if rim else 78
        tone=np.sin(2*np.pi*f*(t+.004*(1-np.exp(-t*86))))+.42*np.sin(2*np.pi*f*1.54*t)
        hit=noise(t,430,3300)*(.58 if rim else .19)*np.exp(-t*52)
        mix(at,amp*(tone*np.exp(-t*(22 if rim else 11))+hit)*(1-np.exp(-t*1400)),-.12)
    patterns=[[0,4,7,9,4,7],[0,7,4,3,4,7],[0,2,4,7,9,4],[0,4,9,7,4,2]]
    for i in range(int(21.3/beat)):
        t=.10+i*beat
        bass=[0,0,-3,-3,-4,-4,0,0][i%8]
        if i%2==0:
            lyre(t,bass,.43,-.26)
            if drum>.12:strike(t+.005,.27*drum,False)
        if i%2 or drum>.52:strike(t+beat*.51,.147*drum,True)
        for j in range(2):
            k=i*2+j
            if (k+number)%11==7:continue
            d=patterns[(number+part)%4][k%6]+(7 if name=='fortuna' and k%3==0 else 0)
            lyre(t+j*beat*.5+rng.uniform(-.011,.013),d,.27*rng.uniform(.62,1.14),(-.58,.51)[j])
        if i%4==3 and drum>.25:
            u=np.arange(sr//4)/sr
            mix(t+beat*.756,noise(u,5500,10200)*np.exp(-u*28)*.041*drum,.68)
    i=0
    at=.14+beat*.5
    while at<20.4:
        length=[1.46,.52,.96,1.04,.71,.64,1.48,1.05][i%8]*beat
        d=melody[i%len(melody)]
        if name=='ciega':length*=1.34
        if part!=1 or i%8<3:reed(at,d+7,length,.151 if name!='fortuna' else .102)
        if i%4==0 and name in ('anfiteatro','augusteum','teatro'):reed(at+.031,4,length*1.5,.077)
        at+=length+(.28 if i%4==3 else .004)
        i+=1
    for d,off in [(0,0),(4,.076),(7,.144),(14,.22)]:lyre(21.36+off,d,.33,.15)
    for channel in range(2):
        t=np.arange(sr*2)/sr
        ir=rng.normal(size=len(t))*np.exp(-t*(4.3 if name in ('fortuna','augusteum') else 5.2))
        ir[:int(sr*.024)]=0
        ir=ir/np.linalg.norm(ir)
        song[:,channel]+=.235*fftconvolve(song[:,channel],ir)[:len(song)]
    song*=np.minimum(1,np.arange(len(song))[::-1]/(sr*1.05))[:,None]
    song*=.86/np.max(np.abs(song))
    return song.astype('<f4')
def compose(name,number,params):
    song=np.concatenate([movement(name,number,params,part) for part in range(5)])
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-',
        '-af','loudnorm=I=-18:LRA=8:TP=-2','-ar',str(sr),'-b:a','128k','-metadata','artist=Cartagena Virtual',
        '-metadata','title=Carthago Nova - '+name,str(folder/(name+'.mp3'))],input=song.astype('<f4').tobytes(),check=True)
if __name__=='__main__':
    for number,(name,params) in enumerate(pieces.items()):compose(name,number,params)
