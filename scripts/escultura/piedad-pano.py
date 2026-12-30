# Paño de pureza de la Piedad: envuelve las caderas de la talla ya compuesta y cae sobre el manto. Escribe src/diorama/piedad-pano.js
#   python scripts/escultura/piedad-pano.py   (después de tripo-piedad.py)
import sys; sys.path.insert(0,'scripts/escultura')
from tripo_zonas import *
from scipy.spatial import ConvexHull

G=nivel('.talla/tripo-piedad/cuerpo-puesto',0); P,Q,U,I=G; S,_=puntos(P,Q,I,2500000); 
im=np.asarray(Image.open('.talla/tripo-piedad/tripo-piedad.png').convert('RGB'))/255.
x,y,z=S.T; caja=(x>-.24)&(x<.13)&(y>.60)&(y<.86)&(z>-.13)&(z<.27); 
# solo carne y lino: color claro
K=cKDTree(P); 
C=im[np.clip((U[:,1]*im.shape[0]).astype(int),0,im.shape[0]-1),np.clip((U[:,0]*im.shape[1]).astype(int),0,im.shape[1]-1)]; claro=C.max(1)>.42
S=S[caja]; S=S[claro[K.query(S)[1]]]; x,y,z=S.T
mano=((y>.800)&(x<-.03))|((z>.245-.35*np.maximum(0,x))&(x>-.005)&(y<.715)); S=S[~mano]; print(len(S))
NS,NT=30,56; th=np.radians(np.linspace(-42,196,NT)); R=np.zeros((NS,NT)); Cc=np.zeros((NS,3)); E=np.zeros((NS,3))
for i in range(NS):
    s=i/(NS-1); n=np.array([1,.12,0])*(1-s)+np.array([.49,.87,0])*s; n/=np.linalg.norm(n); 
    c=np.array([-.185,.705,.09])*(1-s)+np.array([.035,.755,.06])*s
    d=(S-c)@n; T=S[np.abs(d)<.007]; e=np.cross([0,0,1],n); e=e if e[1]>0 else -e; a=(T-c)[:,2]; b=(T-c)@e
    h=ConvexHull(np.c_[a,b]); V=np.c_[a,b][h.vertices]
    # distancia del centro al borde del casco en cada rumbo
    eq=h.equations
    for j,t in enumerate(th):
        u=np.array([np.cos(t),np.sin(t)]); q=-eq[:,2]/np.maximum(eq[:,:2]@u,1e-9); q=q[(eq[:,:2]@u)>1e-6]; R[i,j]=q.min()
    Cc[i]=c; E[i]=e

# ---------- paño ----------
NS0=NS; NS=84; NT=120; th=np.radians(np.linspace(-34,168,NT)); R2=np.zeros((NS0,NT)); th0=np.radians(np.linspace(-42,196,R.shape[1]))
for i in range(NS0): R2[i]=np.interp(th,th0,R[i])
R2=gaussian_filter(R2,(1.6,3),mode='nearest'); fila=np.linspace(0,NS0-1,NS); en=lambda M: np.stack([np.interp(fila,np.arange(NS0),M[:,k]) for k in range(M.shape[1])],1); R2=en(R2); Cc=en(Cc); E=en(E); E/=np.linalg.norm(E,axis=1,keepdims=True); s=np.linspace(0,1,NS)[:,None]; t=np.linspace(0,1,NT)[None]
# el nudo recoge los pliegues por delante, junto a la cadera
u=(s-.80)*.20; v=(t-.20)*.42; fi=np.arctan2(v,u); q=np.hypot(u,v); cresta=lambda a: 1-2*np.abs(np.sin(a/2))**.75; pl=cresta(fi*12+1.6*np.sin(q*26)+1.3)+.4*cresta(fi*25+q*40+1.1*np.sin(q*50)); an=np.clip(q/.05,0,1)*np.exp(-q*2.6)
R3=R2+.0065+.0078*pl*an+.004*an+.010*np.exp(-((s-.95)/.045)**2)*(1+.35*np.sin(t*46+s*30)) +.018*np.exp(-(q/.022)**2)
X=Cc[:,None]+R3[...,None]*(np.cos(th)[None,:,None]*np.array([0,0,1.])+np.sin(th)[None,:,None]*E[:,None])
# borde de abajo desigual
corre=(.030*np.sin(t*9+.6)+.014*np.sin(t*21))*(1-s)**2; X[...,0]+=corre
# caída por delante, sobre el manto
F=S0=puntos(P,Q,I,2500000)[0]; m=~(((F[:,0]>-.0)&(F[:,0]<.16)&(F[:,1]>.53)&(F[:,2]>.25))); F=F[m&(F[:,2]>.0)]; KF=cKDTree(F[:,:2])
NC=34; H=np.zeros((NS,NC,3)); p0=X[:,0]; largo=(.085+.045*np.sin(s[:,0]*3.1)+.02*np.sin(s[:,0]*13))
for j in range(NC):
    k=(NC-j)/NC; Y=p0.copy(); Y[:,1]-=largo*k; Y[:,2]+=.012*cresta(s[:,0]*42+k*1.5+np.sin(s[:,0]*9))*k; 
    for i in range(NS):
        w=KF.query_ball_point(Y[i,:2],.010); 
        if w: Y[i,2]=max(Y[i,2],np.quantile(F[w,2],.98)+.006+.009*(1+cresta(s[i,0]*42+k*1.5+np.sin(s[i,0]*9))))
    H[:,j]=Y
Z=np.concatenate([H,X],1); b=Z.copy(); 
for _ in range(2): b[:,1:NC+3]=(b[:,0:NC+2]+2*b[:,1:NC+3]+b[:,2:NC+4])/4
Z=b; Z[:,:NC,2]=gaussian_filter(Z[:,:NC,2],(.9,1.6),mode='nearest')
print(Z.shape,Z.min((0,1)),Z.max((0,1)))
hondo=np.clip(.5+(Z-gaussian_filter(Z,(5,5,0),mode='nearest'))@np.array([0,.45,.9])/.012,0,1); hueco=','.join(str(int(a*99)) for a in hondo.ravel())
n=','.join(str(int(round(a*1e4))) for a in Z.ravel()); open('src/diorama/piedad-pano.js','w',encoding='utf-8',newline='\n').write('// Paño de pureza del Cristo, ceñido a la talla por scripts/escultura/piedad-pano.py: filas a lo largo del cuerpo, columnas alrededor; décimas de milímetro; luz: 0 en el fondo del pliegue, 99 en la cresta.\nexport const PANO_PUREZA = { filas: %d, columnas: %d, p: [%s], luz: [%s] };\n'%(Z.shape[0],Z.shape[1],n,hueco))
