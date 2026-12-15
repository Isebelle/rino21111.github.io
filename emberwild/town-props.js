'use strict';
// Settlement landmarks. Amber marks treasure, mint the district routes, scarlet
// an armed watch. Used sites keep their physical silhouettes for navigation.
const townProps=(()=>{
  const motion=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  const black='#100d1f',iron='#251929',plum='#39233b',slate='#5f4250',dust='#b78a72',
    ox='#502636',tan='#8b4236',cu='#ce6d36',gold='#ffb64f',silk='#ffe58a',white='#fff7d2',
    deep='#123042',sea='#176667',aqua='#47efce',mint='#c0ffdf',blood='#8e2234',
    scarlet='#e93a38',peach='#ff9162',signs=[-1,1];
  const lands=[
    {rock:'#543148',stone:'#875053',rim:'#da865b',light:'#ffbb70',trim:'#367783',cloth:'#a52f28'},
    {rock:'#1d253b',stone:'#365369',rim:'#68a8a3',light:'#a8efe0',trim:'#204760',cloth:'#26667e'},
    {rock:'#36162d',stone:'#7a2943',rim:'#d54b53',light:'#ff9b69',trim:'#873460',cloth:'#752044'}
  ];
  const cache=new Map();
  // One little plate per visible prop and used state. The biome is fixed
  // within a crossing. Changing islands releases all the old plates.
  let biome=-1;
  function diamond(c,x,y,r,col){
    for(let j=-r;j<=r;j++)rect(c,col,x-r+abs(j),y+j,(r-abs(j))*2+1)
  }
  function bar(c,x,y,w,h,face=tan,edge=cu){
    rect(c,black,x,y,w,h);
    rect(c,face,x+1,y+1,w-2,h-2);
    rect(c,edge,x+1,y+1,w-2);
    rect(c,edge,x+1,y+1,1,h-2)
  }
  function beam(c,x,y,u,v){
    line(c,black,x-2,y-2,u-2,v-2,5);
    line(c,tan,x-1,y-1,u-1,v-1,3);
    line(c,cu,x-1,y-1,u-1,v-1)
  }
  function bevel(c,x,y,w,h,p){
    bar(c,x,y,w,h,p.rock,p.rim);rect(c,p.stone,x+2,y+2,w-3,Math.max(1,h-4));
    rect(c,p.light,x+1,y+1,round(w*.3))
  }
  function ironPin(c,x,y){
    rect(c,black,x-1,y-1,3,3);rect(c,silk,x,y)
  }
  function lamp(c,x,y){
    bar(c,x-4,y-6,9,12,tan,cu);rect(c,gold,x-2,y-4,5,8);
    rect(c,white,x-1,y-3,3,6);
    rect(c,black,x-5,y-7,11,2);rect(c,silk,x-4,y-6,7);
    rect(c,black,x-3,y+6,7,2);rect(c,cu,x-2,y+6,4)
  }
  function wick(c,x,y,t){
    glow(c,x,y,23,'#ff7d36',.39+.08*sin(t*5+x),28);
    rect(c,white,x+1,y-3+sin(t*5+.31*x))
  }
  function track(c,x,y,t,dx,dy){
    // Twin chevrons still indicate direction with reduced motion enabled.
    const side=dx||dy;
    for(let k=0;k<2;k++){
      const u=x-k*4*dx,v=y-k*4*dy;
      for(let j=-4;j<=4;j++)rect(c,black,dx?u-side*abs(j)-1:u+j-1,dy?v-side*abs(j)-1:v+j-1,3,3)
    }
    for(let k=0;k<2;k++){
      const u=x-k*4*dx,v=y-k*4*dy,col=(sin(t*3.5-k*2)>-.3)?mint:aqua;
      for(let j=-4;j<=4;j++)rect(c,col,dx?u-side*abs(j):u+j,dy?v-side*abs(j):v+j,dx?2:1,dy?2:1)
    }
    glow(c,x-4*dx,y-4*dy,14,'#2cecbb',.27+.07*sin(3*t))
  }
  function finial(c,x,y){
    diamond(c,x,y,5,black);diamond(c,x,y,4,cu);diamond(c,x,y,3,silk);
    diamond(c,x,y,2,tan);rect(c,white,x-1,y-2)
  }
  function port(c,x,y,rad,p){
    oval(c,black,x,y,rad+2);rect(c,black,x-rad-2,y,rad*2+5,-y);
    rect(c,p.rock,x-rad,y,rad*2+1,-y);
    for(let i=0;i<13;i++){
      const a=PI*i/13+.01,b=PI*(i+1)/13-.014;
      const v=rad-(i===6?-2:i===2?2:0);
      poly(c,i%3?p.stone:p.rock,[x+v*cos(a),y-v*sin(a),x+v*cos(b),y-v*sin(b),
        x+(rad-7)*cos(b),y-(rad-7)*sin(b),x+(rad-7)*cos(a),y-(rad-7)*sin(a)]);
      line(c,p.rim,x+v*cos(a),y-v*sin(a),x+v*cos(b),y-v*sin(b));
      line(c,p.rock,x+v*cos(a),y-v*sin(a),x+(v-6)*cos(a),y-(v-6)*sin(a))
    }
    for(const s of signs){
      const u=x+s*(rad-3);
      for(let j=y;j<=-5;j+=7)bevel(c,u-4,j,9,8,p);
      bevel(c,u-5,y-1,11,5,p);
      bevel(c,u-6,-7,13,8,p)
    }
    oval(c,black,x,y,rad-8);rect(c,black,x-rad+8,y,2*rad-15,-y)
  }
  function ladder(c,p){
    beam(c,-14,-55,13,-16);beam(c,-13,-15,12,-54);
    for(const s of signs){
      const x=13*s;
      bar(c,x-3,-82,7,83,ox,tan);rect(c,cu,x-2,-81,1,68);
      bevel(c,x-5,-10,11,11,p);
      line(c,black,x,-88,x+20*s,-66,2);
      line(c,gold,x,-89,x+20*s,-67);
      finial(c,x,-89);
      beam(c,x,-47,x+17*s,-66)
    }
    bar(c,-34,-69,69,7,p.rock,p.rim);
    for(let j=-3;j<=3;j++){
      const x=j*9;
      rect(c,j%2?tan:ox,x-4,-71,8,6);rect(c,cu,x-4,-71,8,2);
      rect(c,gold,x-4,-71,4);ironPin(c,x,-67)
    }
    // Frayed lengths of green cloth mark the rooftop route.
    for(let j=0;j<3;j++){
      const x=18+4*j,len=24-5*j;
      rect(c,black,x-1,-64,6,len+1);rect(c,j===1?deep:sea,x,-64,4,len);
      rect(c,aqua,x,-64,1,len);rect(c,aqua,x,-67+len,4)
    }
    for(let j=0;j<10;j++){
      const x=round(j*.6)-4,y=-6-j*7;
      bar(c,x-7,y-2,15,5,tan,gold)
    }
    for(const s of signs){
      const x=s*8;
      for(const [color,w,dx] of [[black,5,-2],[tan,3,-1],[gold,1,-1]])line(c,color,x+dx-4,-1,x+dx+2,-75,w);
      for(let j=0;j<7;j++){
        const u=x-3+round(j*.75),v=-5-j*10;
        rect(c,iron,u-2,v,5,2);rect(c,cu,u-2,v,3)
      }
    }
    line(c,black,-28,-65,-28,-53,2);lamp(c,-28,-49)
  }
  function canal(c,p){
    for(const s of signs){
      const x=s*25;
      for(let i=0;i<3;i++)bevel(c,x-8,-8*(i+1),17,9,p)
    }
    port(c,0,-18,26,p);
    for(let j=-2;j<=2;j++){
      const x=j*7;
      bar(c,x-2,-35+abs(j)*3,5,10+abs(j),slate,p.rim)
    }
    oval(c,black,0,-34,9);oval(c,sea,0,-34,8);oval(c,deep,0,-34,7);
    oval(c,deep,0,-3,32,4);
    for(let j=0;j<4;j++)rect(c,sea,-14-j*5,-10+j*3,29+j*10,2);
    for(const s of signs){
      const x=s*27;
      for(let j=-3;j<=3;j++){
        const y=-5-(j+3)*3;
        rect(c,p.rock,x+j*2,y,3,-y);
        rect(c,p.rim,x+j*2,y,1,-y);rect(c,p.light,x+j*2,y,2)
      }
    }
  }
  function returnDoor(c,p){
    port(c,0,-36,22,p);
    for(let i=-3;i<=3;i++){
      const x=i*4,y=-48+round(i*i*.86);
      rect(c,i>0?ox:tan,x-1,y,3,-y);rect(c,i>0?tan:cu,x-1,y,1,-y)
    }
    rect(c,black,-1,-49,2,49);rect(c,gold,-2,-47,1,46);
    for(const s of signs){
      const x=19*s;
      for(const y of [-39,-12]){bar(c,s<0?-14:3,y,12,4,iron,slate);ironPin(c,x-s*10,y+2)}
      line(c,black,x,-38,x+9*s,-38,3);
      line(c,gold,x,-38,x+s*10,-38);
      lamp(c,28*s,-31)
    }
    finial(c,0,-58);
    bevel(c,-20,-5,41,6,p);rect(c,silk,-13,-4,27);
    oval(c,black,0,-28,10);oval(c,sea,0,-28,9);oval(c,deep,0,-28,8)
  }
  function bell(c,p,done){
    for(const s of signs){
      const x=s*17;
      beam(c,x,-13,s*27,-2);beam(c,x,-36,s*6,-54);
      bar(c,x-3,-57,7,56,ox,tan);rect(c,p.rim,x-2,-55,1,49);
      for(let i=0;i<3;i++)bar(c,x-4,-46+i*16,9,5,p.rock,p.rim);
      bevel(c,x-6,-8,13,9,p);
      rect(c,black,x-4,-62,9,8);rect(c,cu,x-3,-61,7,6);ironPin(c,x,-59)
    }
    bar(c,-25,-58,51,7,ox,cu);
    rect(c,gold,-24,-57,46);
    for(let j=-3;j<=3;j++)ironPin(c,7*j,-54);
    bar(c,-3,-53,7,10,iron,cu);
    const u=done?-3:0,v=done?-28:-49;
    // The fallen bell and severed bellcord stay at the foot of the tower.
    c.save();c.translate(u,v);
    for(let j=0;j<23;j++){
      const w=j<6?3+j:j<14?8:8+floor((j-13)*.45);
      rect(c,black,-w-1,j,w*2+3,3);rect(c,done?plum:tan,-w,j,w*2+1);
      rect(c,done?slate:cu,-w,j,w+round(w*.6));
      if(!done){
        rect(c,gold,-w+1,j,3);rect(c,silk,-w+3,j,w>6?2:1);
        rect(c,gold,w-1,j)
      }
    }
    for(const y of [7,16,21]){
      const w=y===21?14:y===16?10:9;
      bar(c,-w,y,2*w+1,5,done?plum:tan,done?slate:gold);
      rect(c,done?dust:silk,1-w,y+1,w)
    }
    if(done){line(c,black,3,8,0,14);line(c,black,1,14,4,16);line(c,black,4,16,0,23)}
    else{
      diamond(c,0,13,3,tan);diamond(c,0,13,1,silk);
      oval(c,black,0,28,4);oval(c,gold,-1,27,3);rect(c,silk,-2,25,2)
    }
    c.restore();
    if(done){line(c,tan,-1,-43,-3,-37);line(c,dust,1,-44,0,-36);rect(c,ox,7,-5,7,3)}
    else{line(c,black,0,-18,0,-9,2);line(c,gold,0,-18,0,-8);rect(c,scarlet,-2,-10,6,5);rect(c,peach,-2,-9,5)}
  }
  function treasury(c,p,done){
    for(let j=0;j<2;j++)bevel(c,j*4-25,-6-j*5,51-j*8,7,p);
    for(let j=-17;j<=17;j++){
      const y=round(-44+j*j*.03);
      rect(c,black,j,y,1,-y-24);
      if(abs(j)<17){
        rect(c,done?iron:ox,j,y+2,1,-y-26);
        rect(c,done?slate:cu,j,y+1,1,1)
      }
    }
    for(const s of signs){
      const x=s*12;
      bar(c,x-2,-40,5,28,tan,gold);ironPin(c,x,-37)
    }
    if(!done){
      for(let j=-4;j<=4;j++){
        const x=j*4,y=-29-round(6*cos(j*.87)**2);
        for(let k=y;k<-22;k+=2){
          rect(c,tan,x-2,k,5,2);rect(c,(j+k)%3?gold:silk,x-2,k,4)
        }
      }
      diamond(c,5,-34,5,deep);diamond(c,5,-35,4,aqua);diamond(c,4,-36,2,mint)
    }
    bar(c,-20,-26,41,17,done?iron:tan,cu);
    for(let j=0;j<3;j++)rect(c,done?black:ox,-19,-21+j*4,39);
    for(const x of [-15,0,15]){
      bar(c,x-3,-27,7,17,done?plum:cu,done?slate:gold);
      for(const y of [-24,-14])ironPin(c,x,y)
    }
    if(!done){
      bar(c,-20,-27,41,5,tan,gold);finial(c,0,-20);
      for(let j=0;j<4;j++){rect(c,cu,7+j*3,-4,4,2);rect(c,silk,7+j*3,-4,3)}
    }
  }
  function shrine(c,p,done){
    for(let j=0;j<3;j++)bevel(c,5*j-23,-6*(j+1),47-j*10,7,p);
    for(const s of signs){
      for(let j=0;j<5;j++){
        const x=s*(10+j*3),y=-30-j*6;
        poly(c,black,[s*4,-17,x+s*7,y,x+s*3,y+15,s*6,-13]);
        line(c,p.stone,s*5,-17,x+s*4,y+4,3);
        line(c,p.rim,s*6,-19,x+s*5,y+3);
        line(c,p.light,x+s*2,y+8,x+s*5,y+3)
      }
      for(let j=0;j<3;j++){
        const x=s*(23+j*3),y=-11+j*3;
        rect(c,black,x-2,y,5,-y);
        rect(c,j===1?dust:silk,x-1,y+1,3,-y-2);rect(c,white,x-1,y+1,1,4)
      }
    }
    bevel(c,-8,-44,17,28,p);bevel(c,-14,-47,29,7,p);bevel(c,-11,-25,23,7,p);
    oval(c,black,0,-39,14);oval(c,p.rim,0,-39,13);oval(c,p.rock,0,-39,12);
    oval(c,done?black:sea,0,-39,10);
    const col=done?slate:mint;
    rect(c,col,-2,-46,5,15);rect(c,col,-7,-41,15,5);
    diamond(c,0,-17,3,done?slate:aqua)
  }
  function windingGear(c,p,done){
    for(const s of signs){
      const x=s*15;
      beam(c,x,-16,s*24,-3);
      bar(c,x-3,-31,7,32,ox,cu);
      bevel(c,x-5,-8,11,9,p);
      for(let j=0;j<5;j++){
        const y=-7-j*7;
        oval(c,black,s*22,y,4,5);oval(c,p.rim,s*22,y,3,4);
        oval(c,black,s*22,y,2,3);rect(c,cu,s*22,y-6,1,6)
      }
    }
    bar(c,-25,-33,51,9,tan,cu);
    for(let j=0;j<12;j++){
      const a=j*PI/6,x=round(16*cos(a)),y=-24+round(16*sin(a));
      oval(c,black,x,y,4);oval(c,done?slate:cu,x,y,3);rect(c,done?dust:silk,x-2,y-2,5)
    }
    for(const [r,col] of [[17,black],[16,done?slate:gold],[15,done?plum:cu],[13,iron],[11,black]])oval(c,col,0,-24,r)
    for(let j=0;j<5;j++){
      const a=j*tau/5+.18;
      line(c,slate,-1,-25,round(14*cos(a))-1,round(14*sin(a))-25,3);
      line(c,done?dust:gold,0,-24,14*cos(a),14*sin(a)-24)
    }
    oval(c,black,0,-24,6);oval(c,done?slate:gold,0,-24,5);
    diamond(c,0,-24,4,iron);diamond(c,0,-24,2,done?aqua:silk);
    const x=done?12:-12;
    line(c,black,x-1,-35,x*1.5-1,-42,4);
    line(c,p.light,x,-35,x*1.5,-42,2);
    bar(c,x*1.5-4,-45,9,7,done?sea:scarlet,done?aqua:peach)
  }
  function plaque(c,p,done){
    bar(c,-3,-22,7,22,iron,tan);
    bevel(c,-9,-4,19,5,p);
    for(let j=0;j<3;j++){
      const u=12-j*2;
      poly(c,[black,done?slate:gold,p.rock][j],[0,-34+j*2,u,-30+j*2,u,-16,0,-7-j*2,-u,-16,-u,-30+j*2])
    }
    if(done){
      line(c,aqua,-6,-21,-2,-17,2);line(c,mint,-2,-17,5,-25,2)
    }else{
      oval(c,silk,0,-24,5);oval(c,iron,0,-24,3);rect(c,iron,-3,-24,7,4);
      bar(c,-7,-23,15,11,cu,gold);rect(c,white,-6,-22,9);
      oval(c,black,0,-19,2);rect(c,black,-1,-19,3,5)
    }
  }
  function post(c,p){
    bevel(c,-12,-6,25,7,p);bevel(c,-7,-12,15,7,p);
    bar(c,-3,-74,7,64,ox,tan);
    rect(c,p.light,-2,-70,1,58);
    bar(c,-20,-70,41,6,ox,gold);
    for(const s of signs){
      finial(c,s*22,-67);ironPin(c,5*s,-68);
      line(c,tan,s*16,-63,s*2,-47,2)
    }
    finial(c,0,-75);diamond(c,0,-75,2,p.light)
  }
  function cloth(c,p,t,done){
    const hem=done?aqua:gold,base=done?sea:p.cloth;
    for(let j=-14;j<=14;j++){
      const wave=sin(j*.41+t*3),drop=round(5*cos(j*.22+t*2));
      const h=37-round(abs(j)*.7)+round(1.7*wave),u=round(sin(t*2+j*.17)*1.7);
      rect(c,black,j,-65,1,h+2);
      rect(c,wave>.51?iron:base,j,-64,1,h);
      rect(c,hem,j,-67,1,2);
      if(abs(j)>=13)rect(c,hem,j,-62,1,h-3);
      rect(c,hem,j,-64+h-3,1,2);
      const crest=8-abs(j);
      if(crest>=0){
        const y=-47+u;
        rect(c,hem,j,y-crest,1,crest*2+1);
        if(crest>1)rect(c,black,j,y-crest+2,1,crest*2-3);
        if(crest>4)rect(c,white,j,y-crest+5,1,crest*2-9)
      }
      if(abs(j)>6&&abs(j)<12)rect(c,hem,j,-59+round(abs(j)*.45)+round(drop*.25),1,5-floor(abs(j)*.3))
    }
  }
  function cage(c,p,done){
    rect(c,black,-22,-40,45,39);rect(c,iron,-20,-40,41,35);
    for(let j=0;j<8;j++){rect(c,plum,-20+j*5,-40,4,37);rect(c,p.stone,-19+j*5,-39,1,36)}
    for(let j=0;j<17;j++)rect(c,j%3?cu:tan,-20+j*2,-6+(j*7)%4,6,2);
    // The kneeling traveler wears a little sea-green shawl.
    if(!done){
      for(const s of signs){
        oval(c,black,-2+8*s,-10,6,5);oval(c,tan,-2+8*s,-11,4,4)
      }
      poly(c,black,[-13,-7,-12,-18,-6,-25,4,-24,11,-13,10,-6]);
      poly(c,deep,[-11,-8,-10,-17,-6,-22,3,-22,9,-12,8,-7]);
      line(c,sea,-8,-18,-10,-11,3);line(c,aqua,-8,-16,-10,-13);
      oval(c,black,-2,-27,9,10);oval(c,sea,-3,-28,8,8);
      oval(c,black,-1,-26,7,7);oval(c,'#b76650',0,-25,6,5);
      rect(c,'#ffc97f',-4,-27,9,5);rect(c,ox,-5,-29,10,2);
      for(const x of [-3,2])rect(c,black,x,-25,2,1);
      line(c,sea,-7,-20,5,-18,3);line(c,aqua,-7,-20,4,-18);
      line(c,gold,-8,-15,-2,-11,3);line(c,gold,5,-13,0,-11,3);
      rect(c,iron,-3,-12,4,3);rect(c,dust,-2,-12,2)
    }
    for(let j=-3;j<=3;j++){
      if(done&&abs(j)<2)continue;
      const x=j*7-2;
      if(j===0)continue;
      bar(c,x,-41,4,40,p.rock,p.rim);rect(c,p.light,x+1,-37,1,7)
    }
    for(const s of signs)beam(c,s*20,-42,0,-53);
    oval(c,black,0,-56,5);oval(c,p.rim,0,-56,4);oval(c,black,0,-56,3);
    for(const y of [-44,-6]){
      bevel(c,-25,y,51,7,p);
      for(let j=-2;j<=2;j++)ironPin(c,j*10,y+2)
    }
    if(!done)finial(c,12,-18);
    else for(let j=0;j<3;j++){
      const x=17+j*4;
      line(c,black,x,-37,x+5,-4,4);
      line(c,p.rim,x+1,-36,x+6,-5)
    }
  }
  function works(c,p,done){
    for(const s of signs){
      const x=s*22;
      for(let j=0;j<5;j++)bevel(c,x-5,j*-9-10,11,11,p);
      bevel(c,x-7,-52,15,9,p);
      ironPin(c,x,-48)
    }
    rect(c,black,-16,-49,33,48);
    for(let j=0;j<10;j++){
      const x=-15+3*j;
      rect(c,done?deep:p.rock,x,-42,2,41);
      rect(c,done?sea:p.stone,x,-34,1,33)
    }
    for(let j=0;j<3;j++)bar(c,-18,-46+j*6-(done?13:0),37,7,tan,cu);
    for(const x of [-10,10])bar(c,x-2,-46-(done?12:0),5,18,p.rock,p.rim);
    oval(c,deep,0,-2,25,3);oval(c,sea,0,-1,20,2);
    if(!done)waterwheel(c,0,false)
  }
  function waterwheel(c,t,done){
    const tone=done?sea:tan,rim=done?aqua:gold;
    if(done)for(let j=0;j<11;j++){
      const x=round(-14+3*j),y=-30+(t*39+j*7)%22;
      rect(c,j%3?aqua:mint,x,y,1,6);
      rect(c,j%3?mint:aqua,x+round(sin(t*2+j)*4)-3,-2+sin(t*3+j),7)
    }
    for(let i=0;i<10;i++){
      const a=i*tau/10+(done?t*.76:.06),x=round(cos(a)*19),y=-23+round(sin(a)*19);
      line(c,black,-1,-24,x-1,y-1,4);line(c,tone,0,-23,x,y,2);
      line(c,rim,0,-23,x,y);
      line(c,black,x-3,y-3,x+2,y+2,4);
      line(c,tone,x-2,y-2,x+3,y+3,2)
    }
    for(let j=0;j<104;j++){
      const x=round(17*cos(j*tau/104)),y=-23+round(17*sin(j*tau/104));
      rect(c,black,x-1,y-1,4,4);rect(c,rim,x,y,2,2)
    }
    oval(c,black,0,-23,6);oval(c,tone,0,-23,5);oval(c,rim,0,-23,4);
    diamond(c,0,-23,3,black);diamond(c,0,-23,2,done?mint:aqua)
  }
  const marks={
    roof:[ladder,103,39],below:[canal,49,36],backstreet:[returnDoor,70,38],alarm:[bell,68,33],
    vault:[treasury,52,30],healer:[shrine,66,35],winch:[windingGear,51,28],gate:[plaque,39,16],
    seal:[post,85,32],refuge:[cage,65,34],sluice:[works,64,32]
  };
  function paint(c,kind,p,h,t,done,locked,dir){
    const pulse=.5+.5*sin(t*3);
    if(kind==='roof'){
      track(c,0,-90,t,0,-1);wick(c,-28,-49,t)
    }else if(kind==='below'){
      for(let i=0;i<9;i++){
        const x=((i*13+t*8)%46)-23;
        rect(c,i%2?aqua:mint,x,-2-i%3*2,2+round(sin(i+t*3)*2))
      }
      glow(c,0,-4,32,'#4df0ca',.31,9);
      track(c,0,-30,t,0,1)
    }else if(kind==='backstreet'){
      for(const s of signs)wick(c,28*s,-31,t);
      track(c,4*dir,-28,t,dir,0)
    }else if(kind==='seal'){
      cloth(c,p,t,done);
      glow(c,0,-49,24,done?'#22f1c2':'#ffc33d',.2+pulse*.1)
    }else if(kind==='sluice'){
      if(done)waterwheel(c,t,true);
      else glow(c,0,-23,17,'#35edc2',.29+.1*pulse)
    }else if(!done){
      if(kind==='healer'){
        glow(c,0,-39,31,'#46e38e',.41+.15*pulse);
        for(const s of signs)for(let j=0;j<3;j++){
          const x=s*(23+j*3),y=-10+3*j;
          rect(c,gold,x-1,y-3,3,3);
          rect(c,white,x,y-3-round(sin(t*6+j)),1,3)
        }
      }else if(kind==='alarm'){
        glow(c,-4,-36,29,'#ff5c22',.42+.19*pulse);
        for(const s of signs)for(let j=-6;j<=6;j++){
          const x=round(s*(12+4*pulse-abs(j)*.45));
          rect(c,peach,x,-37+j)
        }
      }else if(kind==='vault')glow(c,0,-32,28,'#ffb527',.39+.19*pulse);
      else if(kind==='refuge'){
        glow(c,0,-26,22,'#ee9131',.22);
        if(sin(t*2.7)<.94)rect(c,white,2,-25,1,2)
      }else glow(c,0,-18,17,'#ff9022',.23+.12*pulse)
    }
    if(done)return;
    if(locked){
      const y=-h-1;
      oval(c,black,0,y-3,5);oval(c,peach,0,y-3,4);
      oval(c,black,0,y-3,2);bar(c,-6,y-3,13,10,blood,peach);
      rect(c,black,-1,y,3,4);rect(c,peach,0,y,1,2);
      glow(c,0,y,18,'#fe3f20',.41+pulse*.16)
    }else if(kind!=='backstreet'&&kind!=='roof'&&kind!=='below'){
      const good=kind==='healer'||kind==='refuge';
      for(let i=0;i<4;i++){
        const q=(t*.35+i*.213)%1,x=round(14*sin(t*1.2+i*8)),y=round(-8-h*q*.89);
        const size=Math.max(0,round(1.5*sin(q*PI)));
        if(size)speck(c,x,y,size,good?mint:silk)
      }
    }
  }
  // Keep a prop upright. Short stone courses under its downhill side
  // close the gap to the road without tilting the sprite or its marker.
  function footing(z,g,x,rise,radius){
    if(rise<2)return;
    const p=lands[g.drop.raid.index];
    if(!p)return;
    for(const dir of signs){
      if(rise-round(terrain.at(g,x+dir*radius))<2)continue;
      for(let j=1;j<radius;j+=4){
        const width=Math.min(4,radius-j+1),start=dir===1?j:1-j-width;
        const depth=rise-round(terrain.at(g,x+dir*(j+width-1)));
        if(depth<1)continue;
        rect(z,black,start,-1,width,depth+3);
        rect(z,p.rock,start,0,width-1,depth+1);
        rect(z,p.stone,start,0,width,1);
        if(depth>5)rect(z,black,start,4,width)
      }
    }
  }
  const widthAtFoot={roof:18,below:33,healer:31,seal:13,gate:10};
  function draw(z,cam,w,t,g,sites=[]){
    const raid=g.drop?.raid;
    if(!raid||raid.defense)return;
    if(biome!==raid.index){cache.clear();biome=raid.index}
    const p=lands[biome],time=motion?.matches?1.02:t;
    for(const site of sites){
      const kind=site.kind,mark=marks[kind];
      if(!mark||abs(site.x-cam)>w*.5+mark[2]+8)continue;
      const [build,h,r]=mark,done=!!site.done;
      const key=kind+(done?1:0);
      let plate=cache.get(key);
      if(!plate){
        const ctx=sheet(r*2+1,h+5);
        ctx.translate(r,h);
        oval(ctx,'#0d061cb0',0,-1,r-3,3);
        build(ctx,p,done);
        plate=ctx.canvas;cache.set(key,plate)
      }
      const rise=!site.y&&typeof terrain!=='undefined'?round(terrain.at(g,site.x)):0;
      z.save();z.translate(round(site.x-cam),218-round(site.y||0)-rise);
      if(rise)footing(z,g,site.x,rise,widthAtFoot[kind]||r-5);
      z.drawImage(plate,-r,-h);
      paint(z,kind,p,h,time+site.x*.063+300,done,site.locked,site.dir===-1?-1:1);
      z.restore()
    }
  }
  return {draw,footing}
})();
