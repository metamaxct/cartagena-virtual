"""Busca los huecos con marco en los alzados y reparte escaparates, toldos y banderolas: python huecos.py CARPETA"""
from PIL import Image
import numpy as np, json,sys
from pathlib import Path
PX=.05
def huecos(carpeta,i,t,suelo):
    a=np.array(Image.open(Path(carpeta)/f'{i}.png').convert('RGB')).astype(int);H=100
    c=a[:H].astype(float);d=2-(a[H:,:,0]*256+a[H:,:,1])/8000   # cuánto sobresale de la línea del edificio
    W=d.shape[1];fila=lambda y:int(round((5-y)/PX))
    banda=d[fila(2.1):fila(1.1)]
    base=np.median(banda);lim=np.clip(np.median(banda,axis=0),-.05,.4)
    muro=np.percentile(lim,15)
    jamba=((banda>muro+.075)&(banda<muro+.45)).mean(axis=0)>.75
    grupos=[];k=0
    while k<W:
        if jamba[k]:
            j=k
            while j<W and jamba[j]:j+=1
            grupos.append((k,j));k=j
        else:k+=1
    r=[]
    for (p0,p1),(q0,q1) in zip(grupos,grupos[1:]):
        w=(q0-p1)*PX
        if not .85<w<5.2 or (p1-p0)*PX>.5 or (q1-q0)*PX>.5:continue
        dentro=d[:,p1+1:q0-1]
        tops=[]
        for x in range(dentro.shape[1]):
            y=fila(1.9)
            while y>4 and dentro[y,x]<muro+.075:y-=1
            tops.append(y)
        tops=np.array(tops);t0=int(np.median(tops));top=5-t0*PX-PX
        if (np.abs(tops-t0)<=1).mean()<.9 or not 2.1<top<3.7:continue
        # el dintel tiene que ser marco: pieza baja y con muro encima, no una cornisa lejana
        jt=fila(1.9)
        while jt>2 and d[jt,(p0+p1)//2]>muro+.075:jt-=1
        if jt>=t0 or t0-jt>9:continue   # entre dos huecos no hay dintel
        panel=np.median(d[t0+6:fila(.9),p1+3:q0-3]);limpio=(np.abs(d[t0+4:fila(.9),p1+2:q0-2]-panel)<.05).mean()
        if limpio<.9:continue
        col=np.median(c[t0+6:fila(.9),p1+3:q0-3].reshape(-1,3),axis=0)
        # primera cosa que sobresale por encima del dintel, a todo lo ancho del toldo
        x0,x1=max(0,p0-3),min(W,q1+3);techo=top+.02;y=t0-1
        while y>0 and (d[y,x0:x1]>muro+.3).sum()==0:y-=1
        libre=5-y*PX-PX
        delante=(d[t0:fila(1.9),x0:x1]>muro+.34).any()
        tapado=(d[max(0,fila(top+.35)):fila(top-.35),q1:q1+44]>muro+.34).any()   # farola u otra cosa donde iría la banderola
        r.append(dict(tapado=bool(tapado),s0=round(p1*PX,2),s1=round(q0*PX,2),j0=round(p0*PX,2),j1=round(q1*PX,2),top=round(top,2),libre=round(libre,2),panel=round(float(panel),3),muro=round(float(muro),3),marco=round(float(np.median(banda[:,p0:p1])),3),vidrio=bool(col[2]>col[0]+2),delante=bool(delante)))
    return r

# Cuánto comercio tiene cada calle. No se pone ningún nombre: no hay rótulos inventados.
CENTRO={'Calle Mayor','Calle del Carmen','Calle Puerta de Murcia','Calle Honda','Calle San Francisco','Calle Jabonerías','Calle Santa Florentina'}
def azar(*k):
    import hashlib;return int(hashlib.md5(repr(k).encode()).hexdigest()[:8],16)/2**32
def cerca(x,z,p,q):
    dx,dz=q[0]-p[0],q[1]-p[1];k=max(0,min(1,((x-p[0])*dx+(z-p[1])*dz)/((dx*dx+dz*dz) or 1)));return ((p[0]+dx*k-x)**2+(p[1]+dz*k-z)**2)**.5
def reparte(C):
    T=json.loads((C/'tramos.json').read_text('utf8'));G=json.loads((C/'suelo.json').read_text());sale=[];puestos=[]
    for i,t in enumerate(T):
        if t.get('nombre') or t['k'] not in('pedestrian','living_street','footway'):continue   # los edificios con nombre llevan su propia fachada
        h=huecos(C/'fach',i,t,None);g=G[str(i)];ux,uz=[(t['b'][k]-t['a'][k])/t['L'] for k in(0,1)];k=0;p=.86 if t['calle'] in CENTRO else .5
        while k<len(h):
            n=2 if k+1<len(h) and h[k+1]['j0']-h[k]['j1']<1.3 and abs(h[k+1]['top']-h[k]['top'])<.1 and azar(t['a'],k,1)<.55 else 1
            tienda=h[k:k+n];abierta=azar(t['a'],k,2)<p;tipo=int(azar(t['a'],k,3)*8);tono=int(azar(t['a'],k,4)*6);toldo=azar(t['a'],k,5)<.58
            for j,q in enumerate(tienda):
                s=(q['s0']+q['s1'])/2;x=t['a'][0]+ux*s;z=t['a'][1]+uz*s
                if any(cerca(x,z,*r)<1.2 for r in t['rotulos']):continue
                if any(abs(x-a)<1 and abs(z-b)<1 for a,b in puestos):continue
                puestos.append((x,z));w=q['s1']-q['s0'];cabe=q['libre']-q['top']>=.24 and not q['delante'] and q['top']>=2.62
                es=abierta and q['vidrio'] and w>=1.2;to=tono if abierta and toldo and cabe and w>=1.1 else -1
                if not es and to<0:continue
                r=[round(x,2),round(z,2),*t['n'],round(w,2),round(g+q['top'],2),q['panel'],q['marco'],tipo if es else -1,to,0]
                sig=h[k+n]['j0'] if k+n<len(h) else None
                if j==n-1 and sig is not None and sig-q['j1']>=.5 and es and azar(t['a'],k,6)<.6 and q['libre']>=2.95 and not q['delante'] and not q['tapado']:r[10]=round((q['j1']+sig)/2-s,2)
                sale.append(r)
            k+=n
    return sale
if __name__=='__main__':
    C=Path(sys.argv[1]);L=reparte(C);D=Path(__file__).resolve().parents[2]/'data'/'comercio.json'
    D.write_text('{"campos":"x,z,nx,nz,ancho,dintel,cristal,marco,escaparate,toldo,banderola","huecos":[\n'+',\n'.join(json.dumps(r) for r in L)+'\n]}\n',encoding='utf8')
    print(len(L),'huecos',sum(r[8]>=0 for r in L),'escaparates',sum(r[9]>=0 for r in L),'toldos',sum(r[10]>0 for r in L),'banderolas')
