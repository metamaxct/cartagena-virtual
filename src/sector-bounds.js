// Conservamos el orden de las caras para respetar los empates del búfer de profundidad.
// Cada fila contiene mínimos, máximos y el final exclusivo en el índice original.
export function sectorBounds(position,index,ends=null,boxes=null) {
  const count=index?.length ?? position.length/3;
  const n=ends?.length ?? Math.ceil(count/768);
  const out=boxes ?? new Float64Array(n*7);
  let start=0;
  for(let i=0;i<n;i++){
    const end=ends ? ends[i] : Math.min(start+768,count), j=i*7;
    let x=Infinity,y=Infinity,z=Infinity,X=-Infinity,Y=-Infinity,Z=-Infinity;
    for(let k=start;k<end;k++){
      const p=3*(index ? index[k] : k),a=position[p],b=position[p+1],c=position[p+2];
      x=Math.min(x,a);y=Math.min(y,b);z=Math.min(z,c);
      X=Math.max(X,a);Y=Math.max(Y,b);Z=Math.max(Z,c);
    }
    const pad=.05;
    x-=pad;y-=pad;z-=pad;X+=pad;Y+=pad;Z+=pad;
    if(boxes){
      x=Math.min(x,out[j]);y=Math.min(y,out[j+1]);z=Math.min(z,out[j+2]);
      X=Math.max(X,out[j+3]);Y=Math.max(Y,out[j+4]);Z=Math.max(Z,out[j+5]);
    }
    out[j]=x;out[j+1]=y;out[j+2]=z;out[j+3]=X;out[j+4]=Y;out[j+5]=Z;
    out[j+6]=end;
    start=end;
  }
  return out;
}
