// Reconstrucción interpretativa, con distancias comprimidas. El acceso lateral
// enlaza el teatro con las tiendas, la calle transversal y la plaza porticada.
export function buildStreet(box,cyl,stone){
  const bone='#ffebca',clay='#ad4a32',dark='#442b21',gold='#cd9146',red='#993828',cream='#edcc98';
  const blue='#317074',green='#537244',ash='#a58163',grey='#786b63';
  const stonework=['#d5b896','#c7aa83','#d6ba99','#c8b49f'];
  const cloth=[red,blue,'#d58a32',green];
  // Módulos de columnas, armonizados con la escena del teatro.
  function column(x,y,z,h,c){
    const r=h/8;
    cyl(x,y+h/2,z,r,h,c);
    for(const [a,w,b] of [[.04,1.4,.08],[.1,1.23,.04],[.87,1.17,.03],[.94,1.33,.092]]){
      cyl(x,y+h*a,z,r*w,h*b,bone);
    }
    box(x,y+h,z,r*1.65,.18,r*1.65,bone);
    for(const side of [-1,1])stone(x+side*r*.59,y+h*.95,z+r*.56,r*.42,r*.42,.23,gold);
  }
  function tree(x,z,h){
    cyl(x,h*.27,z,.3,h*.54,dark);
    stone(x,h*.66,z,h*.23,h*.93,h*.24,green);
    stone(x-.08,h*.84,z,h*.19,h*.75,h*.18,'#456632');
  }
  // Acceso bajo el pasillo de la grada y salida hacia la calle.
  box(6,-.08,2.4,78,.28,4.8,ash);
  box(-26,5,2.4,2,10,5,cream);
  box(-24.9,2,2.4,.24,4,3.8,dark);
  for(let i=0;i<60;i++)for(let j=0;j<4;j++){
    box(10+i*.6,.066,1+j*.95,.592,.032,.941,stonework[(i+j)%4]);
  }
  box(36,5,2.3,15,2,5.5,cream);
  box(38,4,-.23,10,8,.5,cream);
  for(let i=0;i<5;i++){
    for(const z of [.35,4.35])column(30+i*3,0,z,4,ash);
  }
  // Pórtico trasero y edificios que cierran las perspectivas.
  for(let i=0;i<24;i++){
    const x=-45+i*5,z=-77+3*Math.sin(i),h=8+i%6;
    box(x,h/2,z,5,h,7,stonework[i%4]);
    for(const s of [-1,1])box(x+s*1.34,h+.44,z,2.93,.3,7.3,clay,0,-s*.35);
    tree(x,-72,5+i%5);
  }
  for(const s of [-1,1]){
    box(49+s*24,5,-54,10,10,21,cream);
    for(let i=0;i<6;i++)column(49+s*16,0,-45-i*3.5,5.2,bone);
    box(49+s*18,5.4,-54,5.2,.46,22,clay);
    box(49+s*18,5,-54,5,.25,22,bone);
    for(let i=0;i<7;i++)tree(49+s*12.8,-45-i*3,5+i%3);
  }
  // Enlosado del foro y franjas en opus sectile.
  box(49,-.13,-54,39,.32,23,grey);
  for(let i=0;i<26;i++)for(let j=0;j<15;j++){
    const x=30.25+i*1.5,z=-43.25-j*1.5;
    const edge=i===5||i===20||j===1||j===11;
    box(x,.04,z,1.485,.06,1.485,edge?red:stonework[(7*i+j*j)%4]);
    if(edge)box(x,.073,z,.71,.009,.71,bone,Math.PI/4);
  }
  // Podio, escalinata y frontón triangular de un templo corintio.
  box(49,1,-65,17,2,9,ash);
  for(let j=0;j<10;j++)box(49,.1+j*.2,-56.7-j*.39,16,.21,.4,bone);
  box(49,6.6,-68,14,9.2,6,cream);
  box(49,5,-64.98,5.8,6,.22,red);
  box(49,4.9,-64.8,5.1,5.8,.26,dark);
  for(let j=0;j<6;j++){
    const x=41.5+j*3;
    column(x,2,-61.5,8,bone);
    for(let k=0;k<12;k++)cyl(x+.45*Math.sin(k*Math.PI/6),6,-61.5+.45*Math.cos(k*Math.PI/6),.105,5.86,bone);
  }
  for(const [y,h,d,c] of [[10.25,.4,10,bone],[10.78,.68,9.8,red],[11.3,.46,10.5,bone]]){
    box(49,y,-65,18,h,d,c);
  }
  for(let j=-15;j<=15;j++){
    const h=3.12-.2*Math.abs(j);
    box(49+j*.55,11.5+h/2,-65,.552,h,9.5,cream);
    box(49+j*.55,10.76,-60,.24,.31,.2,gold);
  }
  for(const s of [-1,1]){
    box(49+s*4.44,13,-65,9.65,.39,10.7,bone,0,-s*.34);
    box(49+s*4.44,13.3,-65,9.75,.24,10.8,clay,0,-s*.34);
    const x=49+s*6.2;
    box(x,1,-54,2,2,2,ash);
    box(x,2,-54,2.3,.28,2.3,bone);
    box(x,1,-52.97,1.45,.8,.09,dark);
    cyl(x,3.58,-54,1.13,2.8,'#567369');
    stone(x,5.36,-54,.78,1,.81,'#608478');
    box(x-.8,4.66,-54,.28,1.87,.31,'#58796b',0,.6);
    box(x+.56,4.22,-54,.36,1.65,.55,'#455f56',0,.28);
  }
  // Dos vías ortogonales y un canal de drenaje en los márgenes.
  box(49,-.1,-15,11,.24,39,grey);
  box(49,-.1,-38.5,60,.24,8,grey);
  for(let i=0;i<39;i++)for(let j=0;j<8;j++){
    box(44.45+j*1.3,.053,4-i,1.282,.07,.984,stonework[(i*i+j)%4]);
  }
  for(let i=0;i<60;i++)for(let j=0;j<6;j++){
    box(19.5+i,.053,-35.2-j*1.32,.985,.07,1.3,stonework[(i+j*j)%4]);
  }
  for(const s of [-1,1]){
    box(49+s*3.37,.099,-15,.12,.034,38.94,grey);
    box(49+s*3.62,.118,-15,.31,.08,38.96,bone);
    box(49+s*30,5,-38.5,2,10,10,cream);
    box(49+s*28.96,2,-38.5,.24,4,3.8,dark);
    // Fachadas de los edificios de los dos extremos del decumano.
    for(const dir of [-1,1]){
      const z=-38.5+dir*5;
      box(49+s*22,4,z,14,8,2,stonework[dir+1]);
      box(49+s*22,7.88,z,14.4,.31,3,clay);
      box(49+s*22,4.4,z,14.2,.23,2.4,bone);
      for(let j=0;j<4;j++){
        const x=49+s*(16.9+3.45*j), face=z-dir*1.04;
        box(x,1.63,face,2.52,3.2,.11,ash);
        box(x,1.55,face-dir*.07,2.23,3.03,.12,dark);
        for(let l=-2;l<=2;l++)box(x+l*.425,1.55,face-dir*.145,.399,2.99,.052,clay);
        box(x,5.9,face,1.65,1.94,.18,bone);
        box(x,5.88,face-dir*.1,1.4,1.68,.06,dark);
        for(const t of [-1,1])box(x+t*.81,5.87,face-dir*.26,.41,1.72,.1,blue,t*.62);
        column(x-1.42,0,face-dir*.29,4.1,cream);
      }
    }
    for(const t of [-1,1])column(49+s*28.5,0,-38.5+t*2.35,5,bone);
    box(49+s*28.5,5.3,-38.5,1.6,.6,6.2,red);
    for(let j=-6;j<=6;j++)box(49+s*28.5,5.62+.1*(6-Math.abs(j)),-38.5+j*.44,1.3,.24+.2*(6-Math.abs(j)),.445,bone);
  }
  // Fuente pública en el lado de las tiendas, fuera del recorrido a pie.
  for(const [w,y,h,c] of [[2.9,.17,.24,ash],[2.65,.43,.45,cream],[2.86,.68,.14,bone],[2.55,.755,.035,blue]])
    cyl(43.2,y,-35.1,w,h,c);
  cyl(43.2,1,-35.1,.48,1.18,bone);
  stone(43.2,1.67,-35.1,.62,.66,.62,gold);
  for(const t of [-1,1]){
    cyl(43.2+t*.58,1.044,-35.1,.046,.58,'#87d2d9');
    box(43.2+t*.34,1.4,-35.1,.67,.13,.12,gold);
  }
  box(49,6,5.1,23,12,1,cream);
  for(let j=0;j<5;j++)column(43+j*3,0,4.4,6,bone);
  box(49,6.38,4.3,15,.64,2,clay);
  // Tiendas con marquesinas listadas, cerámica y fruta.
  function amphora(x,y,z,k){
    stone(x,y+.43*k,z,.52*k,.83*k,.52*k,clay);
    cyl(x,y+.86*k,z,.2*k,.27*k,clay);
    cyl(x,y+.99*k,z,.29*k,.067*k,gold);
    cyl(x,y+1.03*k,z,.19*k,.022*k,dark);
    for(const t of [-1,1])stone(x,y+.76*k,z+t*.165*k,.08*k,.34*k,.114*k,gold);
  }
  for(const s of [-1,1])for(let i=0;i<6;i++){
    if(s===-1 && i===0)continue; // paso del teatro hacia el mercado
    const x=49+s*5.25,z=1.5-i*6.5,h=7.8+1.6*((i+1)%3),c=cloth[(i+2+s)%4];
    box(x+s*4,h/2,z,8,h,6.49,stonework[i%4]);
    box(x-s*.02,.66,z,.107,1.32,6.47,red);
    box(x-s*.08,1.76,z,.16,3.47,4.06,dark);
    box(x-s*.22,3.58,z,.34,.28,4.5,ash);
    box(x-s*.29,4.18,z,.61,.24,6.48,bone);
    box(x+s*4,h,z,9,.36,6.47,clay);
    for(const t of [-1,1]){
      box(x-s*.23,1.7,z+t*2,.29,3.4,.21,ash);
      box(x-s*.07,5.79,z+t*1.6,.2,1.84,1.33,dark);
      for(let j=-2;j<3;j++)box(x-s*.22,5.79,z+t*1.6+j*.27,.16,1.81,.06,ash);
      cyl(x-s*1.63,1.55,z+t*2.1,.09,3.1,dark);
    }
    for(let j=-5;j<=5;j++){
      box(x-s*.85,3.32,z+j*.42,2.03,.095,.417,j%2?bone:c,0,s*.31);
      box(x-s*1.81,2.92,z+j*.42,.09,.24,.417,j%2?bone:c);
    }
    box(x-s*.84,.51,z,1.02,.92,3.17,ash);
    box(x-s*.84,1,z,1.16,.11,3.29,dark);
    for(let j=-2;j<=2;j++){
      if(i%2)amphora(x-s*.96,1.05,z+j*.59,.73+j*.06);
      else for(let k=-2;k<=2;k++)stone(x-s*(.91+k*.17),1.14,z+j*.53,.185,.19,.19,[red,gold,green][(i+j+3)%3]);
    }
    amphora(x-s*.78,.1,z+2.42,1.19);
  }
}
