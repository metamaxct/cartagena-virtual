// Detalles en unidades de la escena. Los relieves comparten los lotes de piedra,
// metal y terracota con la arquitectura para evitar llamadas por pieza.
export function carve(id,box,cyl,oval,passage=0){
  const bone='#efe0bf', white='#fff2d6',shade='#bd9571',marble='#94877b',leaf='#647442',bronze='#b98642',
    porphyry='#793634',sea='#246263',black='#302d31',brick='#ab5035',gold='#e6b45e',wood='#75402a';
  let seed=942;
  const r=()=> (seed=seed*16807%2147483647)/2147483647;
  const pick=a=>a[Math.floor(r()*a.length)],pi=Math.PI;
  const stone=()=>pick([bone,'#e1cfb1','#dbc6a7','#f2dcbc','#e7cdb0']);
  function rosette(x,y,z,k,face=true){
    for(let i=0;i<8;i++){
      const a=i*pi/4;
      if(face)oval(x+Math.cos(a)*k*.68,y+Math.sin(a)*k*.68,z,k*.72,k*.35,.05,i%2?gold:bone,0,a);
      else oval(x+Math.cos(a)*k*.68,y,z+Math.sin(a)*k*.68,k*.72,.012,k*.32,i%2?sea:porphyry,-a);
    }
    oval(x,y,z, .67*k,face?.67*k:.018,face?.09:.67*k,gold);
  }
  function capital(x,z,y,k){
    for(let i=0;i<12;i++){
      const a=i*pi/6,dx=Math.sin(a),dz=Math.cos(a);
      oval(x+dx*.53*k,y-.33*k,z+dz*.53*k,.29*k,.56*k,.21*k,i%2?bone:white,a);
      oval(x+dx*.65*k,y-.12*k,z+dz*.65*k,.22*k,.2*k,.28*k,white,a);
      if(i%3===0)rosette(x+dx*.68*k,y+.07*k,z+dz*.68*k,.095*k);
    }
    for(const s of [-1,1])for(const t of [-1,1]){
      const px=x+s*.54*k,pz=z+t*.54*k;
      oval(px,y,pz,.38*k,.35*k,.35*k,bone);
      oval(px,y,pz+t*.14*k,.23*k,.23*k,.09*k,shade);
      oval(px,y,pz+t*.18*k,.14*k,.14*k,.09*k,white);
    }
  }
  function amphora(x,y,z,k,c=brick){
    oval(x,y+.51*k,z,.55*k,.88*k,.55*k,c);
    cyl(x,y+.93*k,z,.21*k,.38*k,c);
    for(const [h,w,col] of [[.22,.39,shade],[.61,.56,bronze],[.69,.53,black],[1.13,.29,bone],[1.16,.19,black]])
      cyl(x,y+h*k,z,w*k,.035*k,col);
    for(const s of [-1,1])for(let i=0;i<9;i++){
      const a=i*pi/8;
      oval(x+s*(.145+.14*Math.sin(a))*k,y+(.89+.166*Math.cos(a))*k,z,.067*k,.1*k,.069*k,c);
    }
  }
  function screen(x,y,z,w,h){
    for(let i=-4;i<=4;i++)box(x+w*i/10,y,z,.044,h,.08,wood);
    for(let i=-2;i<=2;i++)box(x,y+h*i/5,z+.02,w,.05,.08,bronze);
    for(const s of [-1,1])box(x+s*w/2,y,z,w*.1,h+.14,.12,bone);
  }
  function roseFloor(x,z,k){
    for(let i=0;i<24;i++){
      const a=i*pi/12;
      box(x+k*Math.sin(a),.029,z+k*Math.cos(a),k*.2,.018,k*.2,i%2?sea:porphyry,a+pi/4);
    }
    rosette(x,.035,z,.75*k,false);
  }
  function meander(x,z,w,y,k,c){
    for(let i=0;i<w;i++){
      const a=x+i*k;
      for(const [u,v,l,d] of [[0,0,.8,.12],[.34,.27,.12,.65],[.07,.55,.63,.12],[-.19,.385,.12,.32],[.55,.29,.12,.81]])
        box(a+u*k,y,z+v*k,l*k,.014,d*k,c);
    }
  }
  function vine(x,z,y,n,k){
    for(let j=0;j<n;j++){
      const a=j*.34,px=x+j*k,py=y+.22*Math.sin(a);
      oval(px,py,z,.13,.06,.065,leaf,0,.54*Math.cos(a));
      for(const s of [-1,1])oval(px,py+s*.073,z+.03,.17,.073,.06,j%2?leaf:'#92954c',0,s*.83);
      if(j%7===1){
        oval(px,py-.12,z+.06,.175,.2,.17,porphyry);
        oval(px,py-.018,z+.08,.08,.04,.05,gold);
      }
    }
  }
  if(id==='teatro'){
    for(const mid of [-18,0,18]){
      for(const s of [-1,1]){
        for(let i=0;i<12;i++){
          const a=(i+.5)*pi/24, x=mid+s*(2.33+2.28*Math.sin(a)),z=-9.16-2.6*Math.cos(a);
          box(x,8.48,z,.36,13.71,.36,i%2?'#dca479':'#d99b72',s*a);
          for(const y of [2.4,8.5,9.85,15.25])box(x,y,z+.13,.45,.18,.56,bone,s*a);
        }
        for(const [base,h,k] of [[1.5,6.5,1],[8.95,6,.86]]){
          for(const offset of [2.8,4.7,7.9]){
            const x=mid+s*offset,z=offset<4?-9.65:-6.55;
            capital(x,z,base+h-.26,k);
            for(const i of [0,1,2])cyl(x,base+.21+i*.25,z,1.42-.08*i,.055,marble);
            for(const y of [base+1.23,base+h-.85])cyl(x,y,z,k*1.04,.105,bone);
          }
          for(let i=0;i<17;i++)box(mid+s*(4.17+i*.295),base+h+.18,-5.64,.18,.22,.21,white);
          box(mid+s*6.6,base+h+.68,-5.6,5.25,.09,.38,white);
          for(let i=0;i<7;i++)rosette(mid+s*(4.75+i*.58),base+h+.34,-5.585,.115);
          for(const j of [0,1])box(mid+s*(5.2+j*2.9),base+h*.51,-7.21,.06,h-.83,.11,gold);
          rosette(mid+s*6.58,base+h*.54,-7.19,.63);
        }
        for(let i=0;i<4;i++)for(let j=0;j<9;j++)
          oval(mid+s*(.22+i*.45),1.96+j*.59,-11.72,.085,.085,.08,bronze);
        oval(mid+s*.34,4.06,-11.69,.25,.27,.13,gold);
      }
      for(let j=0;j<9;j++){
        const a=j*.33;
        box(mid+Math.sin(a)*.35,11.06+j*.155,-10.93,.84,.12,.14,j%2?white:bone,0,.36);
      }
      for(let j=0;j<5;j++)box(mid,1.21-j*.25,.27+j*.37,2.4,.25,.48,stone());
    }
    for(let j=-25;j<=25;j++){
      const x=j*1.04;
      for(const z of [-2,-5.5,-8.5])cyl(x,1.509,z,.036,.012,black);
      for(const y of [.15,1.22])box(x,y,.155,1.038,.12,.25,bone);
      if(j%2===0)rosette(x,.69,.15,.37);
    }
    for(let j=-50;j<50;j++){
      const a=(j+.5)*pi/100;
      for(const rr of [9.44,9.76,11.2])box(rr*Math.sin(a),.079,rr*Math.cos(a)+passage,rr*.0315,.02,.22,rr===9.76?porphyry:marble,a);
    }
    for(let i=-11;i<12;i++){
      const a=i*.128;
      box(11.45*Math.sin(a),.34,11.45*Math.cos(a)+passage,1.32,.56,.67,white,a);
      box(11.7*Math.sin(a),.68,11.7*Math.cos(a)+passage,1.32,.55,.14,white,a);
    }
  }
  if(id==='augusteum'){
    for(const s of [-1,1]){
      for(let z=-6;z<10;z+=3)capital(s*5.5,z,6.34,1);
      capital(s*2.05,-5.7,5.95,1);
      for(let j=0;j<10;j++){
        const z=-6.7+j*1.55;
        for(let i=0;i<6;i++)box(s*(.75+1.54*i),7.935,z,1.34,.27,1.31,wood);
        for(let i=0;i<5;i++){
          box(s*(.75+1.54*i),7.79,z,1.15,.06,1.12,porphyry);
          oval(s*(.75+1.54*i),7.72,z,.46,.15,.46,gold);
        }
      }
      for(let j=0;j<26;j++)box(s*(.14+j*.33),7.27,-7.45,.19,.3,.44,bone);
      for(let j=0;j<3;j++){
        const x=s*(2.32+j*2.32);
        for(const y of [1.15,5.83])rosette(x,y,-7.43,.41);
        box(x,3.54,-7.46,1.24,2.73,.11,j%2?sea:porphyry);
        rosette(x,3.54,-7.37,.54);
      }
      for(let j=0;j<8;j++){
        const z=-3+j*1.43;
        for(const x of [1.55,3.8])box(s*x,.026,z,.13,.018,1.43,black);
        box(2.61*s,.024,z,1.24,.018,1.24,sea,pi/4);
        box(2.61*s,.042,z,.73,.02,.73,bone,pi/4);
      }
      amphora(s*4.76,.04,1.6,1.46,bronze);
    }
    for(let j=0;j<3;j++){
      box(0,.022,-2.14+j*3,2.92,.012,2.92,bone);
      roseFloor(0,-2.14+j*3,1.1);
    }
    for(let j=0;j<14;j++){
      const a=(j-6.5)*.12;
      oval(Math.sin(a)*.69,3.27,-5.7+Math.cos(a)*.61,.095,2.16,.14,j%2?white:bone);
    }
    for(const s of [-1,1]){
      oval(s*.152,5.21,-5.392,.127,.044,.052,shade);
      oval(s*.152,5.25,-5.38,.165,.04,.043,bone);
      oval(s*.36,5.17,-5.65,.11,.21,.115,bone);
    }
    oval(0,5.12,-5.31,.102,.208,.137,bone);
    oval(0,5,-5.345,.19,.034,.052,shade);
    for(let i=0;i<17;i++){
      const a=pi*(i-8)/18;
      oval(.323*Math.sin(a),5.51-.22*(1-Math.cos(a)),-5.7+.3*Math.cos(a),.12,.19,.14,bone,0,-.7*a);
    }
  }
  if(id==='fortuna'){
    for(let j=-2;j<=2;j++){
      const x=j*2;
      for(const s of [-1,1]){
        oval(x+s*.11,3.04,-4.543,.073,.041,.045,black);
        oval(x+s*.11,3.075,-4.543,.122,.025,.02,wood,0,-s*.13);
        oval(x+s*.234,2.83,-4.535,.074,.11,.048,gold);
        for(let i=0;i<14;i++){
          const a=i*.28;
          oval(x+s*.79,1.43+i*.205,-4.74,.17,.09,.04,leaf,0,s*(i%2?.62:-.62));
          oval(x+s*.78+Math.sin(a)*.055,1.44+i*.205,-4.71,.046,.09,.045,gold);
        }
      }
      oval(x,2.89,-4.53,.1,.036,.028,porphyry);
      oval(x,2.98,-4.54,.05,.103,.08,'#b76742');
      rosette(x,3.98,-4.71,.2);
    }
    vine(-5.65,-4.77,1.1,100,.112);
    for(const s of [-1,1]){
      for(let j=0;j<8;j++){
        const z=-4.25+1.44*j;
        box(s*5.71,2.52,z,.087,3.21,1.28,j%2?porphyry:sea);
        for(const y of [.84,4.17])box(s*5.59,y,z,.17,.12,1.412,gold);
        for(let i=0;i<7;i++)box(s*5.59,2.17+i*.138,z,.09,.15,.15,bronze,0,pi/4);
      }
      for(let j=0;j<9;j++)box(s*1.6,.64,-1.89+.38*j,.09,.156,.06,gold);
      for(let j=0;j<6;j++)amphora(s*(3.92+r()*.7),.02,-.8+j*.56,.65+r()*.41,pick([brick,bronze,porphyry]));
    }
    for(let i=0;i<7;i++){
      const x=Math.sin(i*.9)*.86,z=Math.cos(i*.9)*.86-.6;
      for(let j=0;j<13;j++)oval(x+r()*.23-.11,1.02+r()*.084,z+r()*.2-.1,.067,.071,.07,i%2?pick([leaf,'#9b9b45']):pick(['#492a44','#673457']));
      cyl(x*.69,1.023,z*.69-.19,.114,.245,bronze);
      cyl(x*.69,1.15,z*.69-.19,.091,.012,porphyry);
    }
    // Panel de teselas con cisne, cuello curvado, ala y pico.
    box(0,.024,2.54,2.91,.02,2.89,black);
    for(let i=-22;i<=22;i++)for(let j=-22;j<=22;j++){
      const x=i/16,z=j/16,t=Math.max(Math.abs(i),Math.abs(j));
      let c=t>19?(i+j)%2?porphyry:bone:t===19?bronze:pick(['#25484a','#234345','#2f5354']);
      if(((x+.17)/.84)**2+((z-.32)/.44)**2<1||Math.abs(x-.48-.14*Math.sin(z*5))<.098&&z<.38&&z>-.54||
        ((x-.568)/.224)**2+((z+.55)/.162)**2<1)c=stone();
      if(x>.72&&x<1.01&&Math.abs(z+.53)<.28*(1.02-x))c=gold;
      if((x-.6)**2+(z+.6)**2<.003)c=black;
      if(x<.12&&x>-.92&&Math.abs(z-.06-.46*x)<.21*(x+.98))c=white;
      box(i*.062,.043,2.54+j*.062,.059,.009,.059,c);
    }
    meander(-4.5,4.12,19,.025,.5,porphyry);
  }
  if(id==='molinete'){
    // Ladrillos en espiga en el patio porticado de las termas.
    for(let i=-43;i<=43;i++)for(let j=-43;j<=43;j++){
      const step=((i-j)%4+4)%4;
      if(step!==0 && step!==3)continue;
      const across=step===0;
      const u=(i+(across?.5:0))*.35,v=(j+(across?0:.5))*.35;
      const x=(u+v)*Math.SQRT1_2,z=(v-u)*Math.SQRT1_2;
      if(Math.max(Math.abs(x),Math.abs(z))>10.2)continue;
      box(x,-.017,z,.683,.048,.338,pick(['#cb8861','#d89a70','#c78563','#dfa078']),across?pi/4:-pi/4);
    }
    for(let i=0;i<4;i++){
      const a=i*pi/2;
      const side=(x,y,z,w,h,d,c)=>box(x*Math.cos(a)+z*Math.sin(a),y,z*Math.cos(a)-x*Math.sin(a),w,h,d,c,a);
      for(let k=-4;k<4;k++){
        const x=2.7*k;
        capital(x*Math.cos(a)-10.8*Math.sin(a),-10.8*Math.cos(a)-x*Math.sin(a),4.26,.72);
        for(let j=0;j<7;j++)side(x+j*.38,4.99,-10.27,.21,.24,.31,shade);
      }
      for(let j=-34;j<=34;j++){
        side(j*.41,5.46,-12.97,.35,.17,5.22,brick);
        side(j*.41,5.48,-10.26,.37,.31,.16,shade);
      }
      for(const y of [.7,3.95])side(0,y,-14.5,29,.11,.23,porphyry);
      for(let j=-4;j<=4;j++)side(j*2.7,1.88,-14.6,1.8,3.51,.22,j%2?porphyry:wood);
      for(let j=-10;j<=10;j++)side(j, .065,-9.12,.99,.14,.29,marble);
    }
    meander(-8.1,-8.7,25,.03,.67,porphyry);
    for(const x of [-7,7]){
      for(let i=0;i<4;i++)amphora(x+i*.48,.02,-7.08,.72+r()*.61);
      for(const y of [.34,.54])box(x,y,-5.2,2.6,.19,.62,stone());
      for(const s of [-1,1])box(x+s*.96,.17,-5.2,.27,.33,.51,marble);
    }
    // Brocal y lámina de agua del patio.
    for(const [y,w,h,c] of [[.11,3.54,.22,marble],[.31,3.22,.32,bone],[.51,3.42,.14,white],[.59,2.99,.04,'#488c89']])cyl(2.5,y,-2.3,w,h,c);
    for(let j=0;j<36;j++){
      const a=pi*j/18;
      box(2.5+1.55*Math.cos(a),.375,-2.3+1.55*Math.sin(a),.18,.19,.17,j%2?sea:porphyry,a);
    }
  }
  if(id==='ciega'){
    // Reticulado entrelazado con esquinas a soga y tizón.
    for(const s of [-1,1]){
      for(let i=-5;i<5;i++)for(let j=-5;j<5;j++){
        const x=(i+.5)*.35,y=3.44+(j+.5)*.35,c=pick([shade,'#d7b991','#b89975','#d2aa84']);
        box(x,y,2.003*s,.232,.232,.097,c,0,pi/4);
        box(2.003*s,y,x,.232,.232,.097,c,pi/2,pi/4);
      }
      for(const t of [-1,1])for(let i=0;i<14;i++){
        box(1.9*s,1.58+i*.282,1.9*t,i%2?.32:.41,.269,i%2?.41:.32,stone());
      }
    }
    for(const [y,l] of [[1.47,4.32],[1.59,4.16],[5.3,4.23],[5.46,4.55],[5.73,4.29]])box(0,y,0,l,.1,l,bone);
    for(let j=0;j<56;j++){
      const a=j*pi/28;
      box(Math.sin(a)*1.69,6.135,Math.cos(a)*1.69,.18,.85,.16,stone(),a);
    }
    for(let i=-22;i<=22;i++)for(let j=0;j<5;j++)
      box(i*1.14+(j%2)*.44,.015,3.29+j*.83,1.12,.037,.81,pick(['#b9a182','#c2ac8f','#ba9e7b']));
    for(const s of [-1,1]){
      amphora(s*1.6,.38,2.42,.61);
      for(let j=0;j<31;j++)oval(s*(.34+r()*.9),.43,2.38+r()*.25,.17,.066,.094,j%2?leaf:porphyry,r()*pi);
    }
  }
  if(id==='anfiteatro'){
    for(let i=0;i<160;i++){
      const a=i*pi/80,s=Math.sin(a),c=Math.cos(a);
      if(Math.abs(s)>.15){
        for(let j=0;j<4;j++)box(15.27*s,.22+j*.47,21.28*c,.89,.456,.26,stone(),a);
        for(let k=0;k<2;k++)box(15.28*s,2.28+k*.35,21.29*c,.071,.84,.071,bronze,a);
      }
      if(i%10===5)for(let j=0;j<36;j++){
        const rx=15.85+j*.445,rz=21.85+j*.445;
        box(rx*s,2.16+j*.255,rz*c,1.1,.22,.56,stone(),a);
      }
      const xx=32.4*s,zz=38.4*c;
      cyl(xx,13.25,zz,.33,3.9,bone);
      box(xx,15.26,zz,1.62,.29,1.03,marble,a);
      box(xx,15.55,zz,1.65,.32,1.94,brick,a);
    }
    for(const s of [-1,1]){
      for(let i=-6;i<=6;i++){
        const x=i*.4;
        for(const y of [.44,2.83,3.6])oval(x,y,s*20.94,.085,.083,.086,bronze);
      }
      for(let i=0;i<21;i++){
        const a=(i+.5)*pi/21;
        box(2.53*Math.cos(a),3.12+2.08*Math.sin(a),s*20.96,.5,.56,.73,i%2?bone:shade,0,a);
      }
      for(const t of [-1,1])for(let j=0;j<7;j++)
        box(t*2.55,.23+j*.448,s*20.94,.67,.43,.65,stone());
    }
    for(let i=0;i<370;i++){
      const a=r()*2*pi,t=Math.sqrt(r());
      oval(t*14.6*Math.sin(a),.015,t*20.7*Math.cos(a),.18+r()*.37,.012,.08,pick(['#d4af7d','#e1bf8c','#eacd9b']),a);
    }
    box(0,.021,-2,2.82,.024,9,wood);
    for(let i=0;i<25;i++)box(0,.044,-6.25+i*.35,2.76,.034,.33,i%2?'#9c7049':'#b78755');
    for(const x of [-1.17,1.17])box(x,.069,-2,.11,.035,8.96,black);
  }
  if(id==='decumano'||id==='decumanoMerced'){
    const market=id==='decumanoMerced';
    for(let j=-24;j<16;j++){
      for(const s of [-1,1])box(s*3.13,.12,j,.22,.28,.98,stone());
      for(let i=-2;i<=2;i++){
        const x=i*1.14+(j%2)*.37;
        if(r()>.84)box(x,.014,j,.71,.009,.019,'#776b60',r()-.5);
      }
    }
    for(const s of [-1,1])for(let j=-4;j<=2;j++){
      const z=j*6;
      for(const y of [.44,3.44,5.52])box(s*5.9,y,z,.36,.15,6,stone());
      for(const t of [-1,1]){
        box(s*5.78,4.48,z+t*1.46,.12,1.64,1.27,wood);
        for(let k=-2;k<=2;k++)box(s*5.68,4.47,z+t*1.46+k*.21,.16,1.35,.094,black);
        box(s*5.68,3.71,z+t*1.46,.38,.15,1.54,bone);
        box(s*5.74,1.74,z+t*1.35,.44,3.38,.22,stone());
      }
      if(market){
        for(let k=0;k<15;k++)box(s*3.31,.71,z-1.77+k*.25,.16,1.05,.235,k%2?'#904b32':wood);
        for(const y of [.28,1.12])box(s*3.21,y,z,.12,.11,3.87,bronze);
        for(let k=0;k<6;k++){
          const q=z-1.56+k*.62;
          for(let l=0;l<14;l++)oval(s*(3.47+r()*.42),1.38+r()*.17,q+r()*.38,.148,.142,.16,[leaf,'#693b4f','#e3a34a',porphyry][(j+4+k)%4]);
        }
        for(let i=0;i<3;i++)amphora(s*(3.6+i*.57),.22,z-2.18,.79+r()*.35);
        for(let k=0;k<8;k++)box(s*3.29,3.08,z-2.59+k*.74,.08,.38,.728,k%2?bone:(j%2?sea:porphyry));
        box(s*3.29,3.27,z,.12,.09,6,wood);
      }else if(j>=-1){
        for(const t of [-1,1]){
          const q=z+t*1.5;
          cyl(s*3.48,2.15,q,.49,4,stone());
          for(const y of [.34,3.91])cyl(s*3.48,y,q,.76,.35,bone);
        }
        box(s*4.8,4.19,z,3.46,.23,6,wood);
        for(let k=0;k<20;k++)box(s*4.75,4.41,z-2.82+k*.3,3.7,.19,.286,brick,0,s*.09);
        amphora(s*4.62,.2,z+2,1.12);
      }
    }
    if(!market){
      for(const x of [-4.6,0,4.6]){
        for(let j=0;j<23;j++){
          const a=(j+.5)*pi/23;
          box(x+1.63*Math.cos(a),2.49+1.63*Math.sin(a),-6.33,.44,.187,.47,j%2?brick:'#bc623d',0,a);
        }
        for(const s of [-1,1])for(let j=0;j<11;j++)box(x+s*1.61,.12+j*.224,-6.38,.45,.209,.45,j%2?brick:'#b56039');
        screen(x,1.18,-6.51,2.68,2.34);
      }
      for(let i=0;i<13;i++)box(-.91+i*.154,.19+r()*.2,-6.32,.136,.28+r()*.55,.18,i%2?'#f88637':'#ffc35a',0,r()*.31);
    }
  }
}
