'use strict';
// Bram's hall is a street landmark. The same rafters, steps and stone
// courses carry through from the work site to the finished building.
const townHall=(()=>{
  const x=578,door=-153,builder=22;
  const still=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  const sides=[-1,1],r=rect,l=line,p=poly;
  const ink='#1b152b',night='#271d35',plum='#432942',coal='#312038',iron='#62617b',steel='#a4bdc4',
    bark='#663242',oak='#934630',copper='#c9723a',honey='#ed9948',brass='#ffbb51',gold='#ffda7b',sun='#fff6c4',
    reef='#123a4b',bay='#186068',sea='#32897b',foam='#75d5b5',silk='#c3fff0',wine='#77203c',red='#bb3438';
  const plates=new Map();
  function stamp(c,key,left,top,w,h,paint){
    if(!plates.has(key)){
      const z=sheet(w,h);
      z.translate(-left,-top);paint(z,randomSeed(key*107+5413));
      plates.set(key,z.canvas)
    }
    c.drawImage(plates.get(key),left,top)
  }
  function gem(c,a,b,d,col){
    p(c,col,[a-d,b,a,b-d,a+d+1,b,a,b+d+1])
  }
  function beam(c,a,b,w,h){
    r(c,ink,a,b,w,h);r(c,bark,a+1,b+1,w-2,h-2);
    r(c,oak,a+1,b+1,w-3,h-3);
    if(w>h){
      r(c,copper,a+1,b+1,w-2);r(c,honey,a+3,b+1,w*.21);
      if(w>12)for(const i of [a+2,a+w-4])r(c,iron,i,b+2,2,1)
    }else{
      r(c,copper,a+1,b+1,1,h-2);r(c,honey,a+1,b+4,1,h*.26);
      for(const i of [b+3,b+h-5])r(c,brass,a+2,i,1,2)
    }
  }
  function brace(c,a,b,u,v){
    l(c,ink,a-2,b-2,u-2,v-2,5);l(c,bark,a-1,b-1,u-1,v-1,3);
    l(c,oak,a-1,b-1,u-1,v-1,2);l(c,honey,a-1,b-1,u-1,v-1)
  }
  function lamp(c,a,b,t){
    const f=.64+.065*sin(6*t+a)+.035*cos(10*t);
    oval(c,ink,a,b,5,7);r(c,ink,a-5,b-5,11,10);
    for(const k of [-1,1]){
      r(c,copper,a-4,b+k*5,9);r(c,brass,a-3,b+k*5,3);r(c,brass,a,b+k*7)
    }
    r(c,'#d74c23',a-3,b-4,7,9);r(c,brass,a-2,b-4,5,8);
    r(c,sun,a-1,b-3,3,6);r(c,oak,a-4,b+2,9);
    glow(c,a,b,24,'#ff781e',f,28)
  }
  function barrel(c,a,b){
    r(c,ink,a-8,b-15,17,16);r(c,bark,a-7,b-14,15,14);
    for(let i=-6;i<6;i+=4)r(c,i<1?oak:plum,a+i,b-15,3,15);
    for(const j of [-12,-4]){
      r(c,coal,a-8,b+j,17,3);r(c,iron,a-7,b+j,15);
      r(c,steel,a-6,b+j,3)
    }
    oval(c,ink,a,b-15,8,2);oval(c,copper,a,b-15,7,1);r(c,bark,a-6,b-15,13)
  }
  function paper(c,a,b,w,h){
    r(c,ink,a-2,b-2,w+4,h+4);r(c,foam,a,b,w,h);r(c,'#225580',a+1,b+1,w-2,h-2);
    for(let u=4;u<w-1;u+=4)r(c,'#386899',a+u,b+1,1,h-2);
    for(let v=4;v<h-1;v+=4)r(c,'#386899',a+1,b+v,w-2);
    const m=a+floor(w*.49),top=b+3,base=b+h-4;
    const e=b+floor(h*.49),d=floor(w*.29);
    for(const s of sides){
      l(c,silk,m,top,m+s*(d+2),e);
      r(c,silk,m+s*d,e,1,base-e);r(c,silk,m+s*3,base-5,1,5)
    }
    r(c,silk,m-3,base-5,7);r(c,silk,m-d-2,base,d*2+5);
    r(c,gold,a+2,b+2,2,2);r(c,gold,a+w-4,b+2,2,2)
  }
  // A heavy apron, a folded cap and a white braid make Bram legible
  // when he steps away from his measuring bench.
  function bram(c,a,b,t,work,face){
    const breath=round(.55*sin(2.7*t)),tap=work?Math.pow(Math.max(0,sin(t*5)),3):0;
    c.save();c.translate(round(a),b);c.scale(face,1);
    oval(c,'#190f2398',0,-1,13,2);
    for(const s of sides){
      const u=s*4;
      r(c,ink,u-3,-10,7,10);r(c,iron,u-2,-10,5,5);
      r(c,plum,u-2,-5,7,4);r(c,oak,u+1,-4,3)
    }
    c.translate(0,breath+round(tap));
    oval(c,ink,0,-15,9,10);oval(c,reef,0,-15,8,9);
    r(c,ink,-7,-20,15,13);r(c,bay,-6,-19,13,10);
    r(c,sea,-4,-19,10,7);r(c,copper,1,-19,4,10);r(c,brass,2,-17,1,3);
    r(c,bark,-7,-12,16,3);r(c,brass,1,-12,4,2);r(c,honey,-7,-12,3);
    r(c,ink,-9,-19,6,9);r(c,steel,-8,-18,4,5);r(c,sun,-8,-18,2,3);
    r(c,oak,-9,-14,5,4);r(c,honey,-8,-14,4,2);
    const h=round(-23+10*tap),u=round(10+4*tap);
    l(c,ink,4,-19,u-2,h+4,5);l(c,steel,5,-18,u-1,h+5,3);
    l(c,ink,u-1,h-2,u-1,h+10,3);l(c,honey,u,h-2,u,h+9);
    r(c,ink,u-4,h-3,9,6);r(c,iron,u-3,h-2,7,4);r(c,steel,u-3,h-2,7);
    r(c,ink,u-2,h+4,5,5);r(c,copper,u-1,h+5,4,3);r(c,gold,u,h+5,2);
    oval(c,ink,0,-26,8,7);oval(c,iron,-2,-25,6,6);r(c,steel,-7,-26,3,4);
    r(c,copper,-2,-29,9,7);r(c,honey,-1,-28,8,5);r(c,ink,4,-26,1,sin(t*2)>.98?1:2);
    r(c,copper,6,-24,3,2);r(c,brass,6,-24,2);r(c,sun,2,-28,4);
    p(c,ink,[-5,-26,-3,-25,-1,-23,7,-23,7,-18,3,-14,-1,-15,-5,-21]);
    p(c,iron,[-4,-25,0,-22,6,-22,6,-18,3,-15,-1,-17,-4,-21]);
    p(c,steel,[-2,-24,0,-22,6,-22,5,-18,2,-16,0,-19]);
    r(c,sun,1,-23,6,2);r(c,sun,4,-21,2,3);r(c,ink,3,-21,2);
    oval(c,ink,-1,-31,8,5);oval(c,red,-2,-31,6,4);
    r(c,wine,-8,-32,4,4);r(c,honey,-5,-35,6);r(c,copper,-5,-34,9);
    r(c,ink,-8,-31,18,3);r(c,copper,-7,-30,16);r(c,brass,1,-30,8);
    gem(c,1,-31,2,ink);gem(c,1,-31,1,gold);
    if(work&&tap>.91){
      speck(c,u+4,h+1,1,gold);r(c,sun,u+7,h-4);r(c,gold,u-4,h-6)
    }
    c.restore()
  }
  function roof(c,rand,y,half,h,crown){
    const top=y-h;
    for(let j=0;j<h;j++){
      const k=j/h,w=round(crown+(half-crown)*(k*.55+k*k*k*.45));
      const v=top+j;
      r(c,ink,-w-2,v,w*2+5);
      const course=floor(j/5);
      for(let i=-w;i<=w;){
        const span=Math.min(w-i+1,7-((1001+i+course%2*3)%7));
        const col=floor(rand(0,3));
        r(c,j%5===0?night:j%5===4?bay:[reef,'#215365','#225060'][col],i,v,span);
        if(j%5===1)r(c,i<1?sea:bay,i,v,span-1);
        r(c,night,i,v);i+=span
      }
      for(const s of sides){
        r(c,oak,w*s-1,v,3);r(c,s===1?copper:brass,w*s-1,v,1);
        if(w>10)r(c,s===1?bay:sea,round(w*s*.55),v,2)
      }
    }
    beam(c,-half-2,y,half*2+5,5);
    for(let i=-half+3;i<=half-2;i+=6){
      r(c,ink,i-2,y+4,5,3);r(c,oak,i-1,y+4,3,2);r(c,brass,i-1,y+4,1)
    }
  }
  function steps(c,rand){
    r(c,ink,-42,-20,85,20);
    for(let j=0;j<3;j++)for(let i=-42;i<41;){
      const w=Math.min(42-i,floor(rand(10,17))),y=-19+j*6;
      r(c,['#685062','#584155','#815967'][floor(rand(0,3))],i,y,w-1,5);
      r(c,'#ab7772',i+1,y,w-3);r(c,plum,i+1,y+4,w-3);i+=w
    }
    for(let i=0;i<3;i++){
      const w=17+3*i,v=-10+i*4;
      r(c,ink,-w,v,w*2+1,5);r(c,iron,-w+1,v,w*2-1,3);
      r(c,steel,-w+1,v,w*2-1);r(c,plum,-w+1,v+2,w*2-1)
    }
  }
  function pane(c,a,b,done){
    r(c,ink,a-6,b-4,13,19);oval(c,ink,a,b-3,6);
    oval(c,done?brass:plum,a,b-3,4);
    r(c,done?copper:coal,a-4,b-4,9,16);r(c,done?gold:iron,a-3,b-4,7,15);
    r(c,done?sun:plum,a-3,b-2,7,7);
    r(c,bark,a,b-7,1,19);r(c,bark,a-4,b-2,9);r(c,bark,a-4,b+5,9);
    beam(c,a-7,b+12,15,4)
  }
  function arch(c,a,b,int){
    c.save();c.translate(a,b);
    oval(c,ink,0,-26,16);oval(c,oak,0,-26,14);oval(c,copper,0,-26,12);
    oval(c,gold,0,-26,10);oval(c,sun,0,-26,7);
    for(let u of [-8,0,8])l(c,bark,0,-26,u,-34);
    r(c,ink,-15,-26,31,27);
    for(let i=-10;i<=10;i+=4){r(c,int?bay:reef,i,-25,3,24);r(c,sea,i,-25,1,24)}
    for(const s of sides){
      beam(c,s*13-2,-28,5,29);
      for(const y of [-22,-6]){
        r(c,plum,s*6-5,y,11,3);r(c,copper,s*6-5,y,10);r(c,gold,s*6-1,y+1)
      }
      r(c,brass,s*4-1,-14,2,3)
    }
    r(c,ink,0,-25,1,24);beam(c,-17,-29,35,4);r(c,gold,-12,-1,25);
    c.restore()
  }
  function front(c,rand,phase){
    const done=phase===4;
    if(phase>=2){
      r(c,ink,-41,-96,83,90);
      r(c,'#be7353',-39,-94,79,82);
      for(let i=-38;i<39;i+=8){
        r(c,i<0?'#e29461':'#c37854',i,-90,6,70);
        for(let j=0;j<4;j++)r(c,'#b56c51',i+rand(1,5),rand(-88,-20),1,2)
      }
      for(const s of sides){
        brace(c,39*s,-89,20*s,-70);brace(c,39*s,-56,23*s,-37);
        for(const i of [19,38])beam(c,s*i-3,-97,6,88)
      }
      for(const y of [-96,-62,-18])beam(c,-43,y,87,6);
      for(const s of sides)for(const y of [-79,-37])pane(c,s*28,y,done);
      r(c,night,-13,-36,27,31);oval(c,night,0,-36,13)
    }
    if(phase>=3){
      c.save();c.translate(0,-14);
      r(c,ink,-21,-137,43,55);r(c,bark,-19,-136,39,50);
      for(const s of sides)beam(c,s*15-3,-140,6,49);
      r(c,night,-11,-129,23,38);
      // Open bell chamber.
      if(done){
        r(c,ink,-2,-136,5,11);r(c,brass,0,-135,1,12);
        c.save();c.translate(0,-2);oval(c,oak,0,-116,7,9);oval(c,brass,-1,-116,5,8);
        p(c,honey,[-5,-119,5,-119,7,-112,10,-108,-10,-108,-7,-112]);
        r(c,gold,-3,-121,2,11);r(c,oak,-9,-110,19,2);r(c,gold,-10,-109,21);
        oval(c,copper,0,-106,2);c.restore()
      }
      beam(c,-22,-136,45,6);roof(c,rand,-136,22,22,4);c.restore();
      roof(c,rand,-97,49,11,37);
      p(c,ink,[-24,-86,-1,-122,24,-86,19,-56,-19,-56]);
      p(c,red,[-21,-87,0,-118,21,-87,16,-58,-16,-58]);
      for(const s of sides){
        brace(c,0,-118,s*24,-87);brace(c,0,-113,s*20,-84);
        beam(c,17*s-2,-87,5,33);
        r(c,bark,14*s,-83,1,18);
        r(c,honey,14*s,-83,1,12)
      }
      gem(c,0,-83,18,ink);
      gem(c,0,-83,15,copper);gem(c,0,-83,14,brass);gem(c,0,-83,13,plum);
      gem(c,0,-83,11,ink);gem(c,0,-83,10,reef);
      for(const a of [-1,1]){
        l(c,honey,3*a,-67,13*a,-76);l(c,honey,3*a,-99,13*a,-90);
        r(c,sun,15*a,-83);r(c,brass,20*a,-85,3,3)
      }
      beam(c,-21,-59,43,6);
      if(done){
        for(const s of sides){
          const a=s*37;
          r(c,ink,a-2,-95,4,19);r(c,brass,a,-93,1,16);
          p(c,night,[a-6,-77,a+7,-77,a+7,-49,a,-42,a-6,-49]);
          p(c,brass,[a-4,-76,a+5,-76,a+5,-50,a,-45,a-4,-50]);
          p(c,sea,[a-3,-76,a+4,-76,a+4,-50,a,-47,a-3,-50]);
          gem(c,a,-60,3,night);gem(c,a,-60,2,gold)
        }
      }
    }
    steps(c,rand);
    if(done)arch(c,0,-10)
  }
  function rig(c,phase){
    const high=[0,-73,-117,-145][phase],hanger=high-12;
    for(const s of sides){
      const u=s*43;
      brace(c,u,-45,s*17,-14);
      beam(c,u-3,high,6,2-high);
      if(phase===1){
        beam(c,s*19-2,-57,5,43);
        brace(c,s*19,-52,0,-31)
      }
      for(let i=high+8;i<-21;i+=34){
        beam(c,u-13,i,26,5);
        brace(c,u,i+13,u+9*s,i+5);
        r(c,gold,u-3,i+3,6);r(c,oak,u-3,i+4,6)
      }
    }
    for(let i=high+8;i<-21;i+=34)if(phase<3)beam(c,-44,i,88,5);
    // West tower, geared jib and angled braces.
    beam(c,-41,hanger-23,8,69);brace(c,-37,hanger+25,-10,hanger);
    l(c,ink,-56,hanger-2,-37,hanger-23,2);l(c,ink,-37,hanger-23,14,hanger,2);
    l(c,honey,-56,hanger-2,-37,hanger-23);l(c,gold,-37,hanger-23,14,hanger);
    beam(c,-59,hanger-3,82,6);
    for(let j=0;j<2;j++)r(c,plum,-57,hanger+3+j*6,13,5);
    r(c,iron,-56,hanger+3,1,10);r(c,iron,-47,hanger+3,1,10);
    for(const a of [-37,14]){
      oval(c,ink,a,hanger,6);oval(c,copper,a,hanger,5);
      oval(c,night,a,hanger,4);oval(c,honey,a,hanger,2);r(c,sun,a-1,hanger-1,2,1)
    }
    // Freestanding amber ladder.
    for(const s of [-3,4])l(c,ink,25+s,-10,34+s,high+18,3);
    for(const s of [-2,5])l(c,honey,25+s,-10,34+s,high+18);
    for(let i=-17;i>high+17;i-=6){
      const a=round(25+(i+10)/(high+28)*9);r(c,ink,a-2,i,8,3);r(c,brass,a-2,i+1,8)
    }
    beam(c,-32,-15,24,5);beam(c,-29,-11,5,10);beam(c,-16,-11,5,10);
    barrel(c,34,-3)
  }
  function hoist(c,phase,t){
    const top=[0,-85,-129,-157][phase];
    const h=round((phase===1?25:18)+sin(t*1.18)*11),u=14+round(sin(t*1.9));
    l(c,ink,14,top,u,top+h,2);l(c,brass,14,top,u,top+h);
    const b=top+h;
    for(const s of sides)l(c,plum,u,b,u+s*11,b+7,2);
    r(c,ink,u-15,b+6,31,11);
    for(let j=0;j<2;j++){
      const y=b+7+5*j;
      r(c,j?bark:oak,u-14,y,29,4);r(c,honey,u-14,y,29);
      r(c,brass,u+10,y,5,3)
    }
    for(const s of sides){r(c,plum,u+10*s,b+6,3,11);r(c,iron,u+10*s,b+6,1,10)}
  }
  function jewel(c,a,b){
    gem(c,a,b,8,ink);gem(c,a,b,7,honey);gem(c,a,b,6,gold);
    p(c,copper,[a,b-5,a+6,b,a,b+6]);
    p(c,sun,[a,b-6,a-6,b,a,b+1]);gem(c,a,b,3,sun)
  }
  function lightHall(c,t,age){
    // The stone seats itself. Light spreads to the windows before the
    // swallowtail breaks free and sparks climb the bell tower.
    const settle=smooth(.06,.82,age),finish=smooth(.85,1.3,age);
    const a=round(-16*sin(settle*PI)),b=round(-23-60*settle-17*sin(settle*PI));
    jewel(c,a,b);glow(c,a,b,26,'#ff941d',.69+.07*sin(t*4));
    if(finish>0){
      for(const s of sides){
        for(const i of [-79,-37])glow(c,28*s,i,22,'#ff7925',.55*finish,32);
        r(c,ink,s*18-1,-54,3,12);r(c,honey,s*18,-54,1,11);
        lamp(c,s*18,-39,t)
      }
      c.save();c.translate(0,-10);
      r(c,ink,-1,-180,3,20);r(c,brass,0,-179,1,17);gem(c,0,-181,3,ink);gem(c,0,-181,2,gold);
      for(let i=1;i<=round(31*finish);i++){
        const y=round(-178+sin(i*.24-t*3)*1.35),h=13-(i>22?Math.ceil((i-22)*.75):0);
        r(c,ink,i,y-1,1,h+2);r(c,i<13?bay:sea,i,y,1,h);r(c,foam,i,y);
        r(c,brass,i,y+h-1);
        if(i>6&&i<16){const d=4-abs(i-11);r(c,sun,i,y+6-d,1,2*d+1)}
      }
      c.restore()
    }
    if(age>.68&&age<3.3){
      const f=(age-.68)/2.62,flash=sin(PI*clamp(f*5));
      glow(c,0,-83,120,'#ffb53c',flash*.65);
      glow(c,0,-83,70,'#ffffc7',flash*.78,6);
      for(let i=0;i<51;i++){
        const v=f*(.8+.47*(i*29%47)/47),a=i*2.4,d=sin(v*PI*.83)*(42+i%11*6);
        const x=round(cos(a)*d),y=round(-83+sin(a)*d+127*v*(v-.6));
        if(y>-1||v>=1||i%5<2&&v>.75)continue;
        if(i%5)speck(c,x,y,v<.42?1:0,i%3?gold:foam);
        else r(c,i%2?foam:sun,x,y,2,3)
      }
    }
  }
  function outside(c,g,t,cam,w){
    const q=g.campaign?.town;
    if(!q||abs(x-cam)>w*.5+106)return;
    const phase=q.built?4:q.bridge?3:q.chime?2:q.paidStone===3&&q.paidSticks===3?1:0;
    if(still?.matches)t=.4;
    c.save();c.translate(x-round(cam),212);
    if(phase){
      stamp(c,phase,-63,-190,128,197,(z,rand)=>{
        front(z,rand,phase);
        if(phase<4)rig(z,phase)
      });
      if(phase===4)lightHall(c,t,still?.matches?8:g.hallAge??8);
      else hoist(c,phase,t)
    }else{
      // Survey stakes, a house plan, and the actual materials delivered.
      for(const s of sides){
        beam(c,s*25-2,-18,5,20);
        l(c,ink,s*25,-15,0,-10,2);l(c,honey,s*25,-15,0,-10)
      }
      beam(c,-18,-53,5,52);beam(c,0,-53,5,52);
      paper(c,-21,-50,29,23);
      for(let j=0;j<q.paidSticks;j++)beam(c,11+j,-5-j*5,23,6);
      for(let j=0;j<q.paidStone;j++){
        const a=-22+3*j,b=-3-4*j;
        oval(c,night,a,b,9,4);oval(c,iron,a,b,8,3);r(c,steel,a-5,b-2,9)
      }
    }
    if(phase<4&&!g.drop?.raid?.defense)bram(c,1,4,t,phase>0,phase>0||g.x<x?-1:1);
    c.restore()
  }
  function market(c,t,v){
    // The kitchen condenses to a cart in the hall square so the middle
    // of the street remains clear for the double doors.
    c.save();c.translate(534,213);
    const fabric=v.scarce?oak:sea;
    beam(c,-18,-45,4,45);beam(c,15,-45,4,45);beam(c,-22,-49,45,5);
    p(c,ink,[-19,-52,18,-52,25,-38,20,-33,-20,-33,-25,-38]);
    for(let i=-18;i<=18;i+=6){
      r(c,fabric,i-3,-45,6,9);r(c,v.scarce?copper:foam,i-3,-45,1,8);
      r(c,brass,i-3,-38,6);gem(c,i,-36,2,v.scarce?bark:bay)
    }
    gem(c,0,-46,8,ink);gem(c,0,-46,7,brass);gem(c,0,-46,6,reef);
    p(c,sun,[-4,-46,5,-46,2,-43,-2,-43]);l(c,sun,1,-46,3,-49);
    beam(c,-20,-13,41,13);r(c,wine,-9,-12,18,11);r(c,gold,-9,-4,18);
    for(const a of [-14,15]){
      oval(c,ink,a,-15,6,4);oval(c,plum,a,-15,5,3);
      oval(c,copper,a,-18,6,1);oval(c,v.scarce?ink:brass,a,-18,4,1)
    }
    if(!v.scarce)for(let i=0;i<3;i++){
      const f=(t*.62+i/3)%1;r(c,'#fff2c180',-14+3*sin(f*8),-21-f*10,2,2)
    }
    c.restore()
  }
  // The council room and Bram's home share one hearth. The house
  // drawing on his drafting table echoes the survey board outside.
  function books(c,rand,a,b,w){
    const covers=[oak,'#593048',sea,'#633141','#9c5240','#674767',reef];
    for(let i=a;i<a+w-4;){
      const size=floor(rand(3,7)),h=floor(rand(8,16));
      r(c,ink,i,b-h,size,h);
      r(c,covers[floor(rand(0,covers.length))],i,b-h+1,size-1,h-1);
      r(c,i%4?copper:honey,i,b-h+3,size-1);r(c,bark,i,b-3,size-1);
      i+=size
    }
  }
  function drape(c,a,b,h){
    const s=a>0?1:-1;
    c.save();c.translate(a,b);c.scale(s,1);
    p(c,ink,[-12,0,11,0,11,h,-7,h,3,h*.68,-11,13]);
    p(c,wine,[-10,1,9,1,9,h-2,-5,h-2,5,h*.68,-10,12]);
    for(let i=-7;i<=6;i+=6){
      l(c,red,i,3,7,h*.68,2);l(c,copper,i+1,3,7,h*.68)
    }
    r(c,honey,3,h*.68,8,2);l(c,brass,5,h*.68,1,h-4);
    r(c,honey,-5,h-3,15);gem(c,1,h*.68,2,gold);c.restore()
  }
  function port(c,rand,a,b){
    c.save();c.translate(a,b);
    r(c,ink,-24,-50,49,55);oval(c,ink,0,-50,24);
    oval(c,oak,0,-50,22);oval(c,'#304470',0,-50,20);
    r(c,vertical(c,-54,-1,[[0,'#314477'],[.53,'#5b88a4'],[1,'#ffc78b']]),-20,-54,41,54);
    for(let i=0;i<14;i++)r(c,silk,rand(-16,16),rand(-62,-26));
    for(let s of sides){
      p(c,'#313861',[s*20,-32,s*4,-25,s*2,0,s*20,0]);
      p(c,'#252749',[s*20,-19,-s*3,-6,-s*3,0,s*20,0]);
      for(let j=0;j<3;j++)r(c,honey,s*rand(10,15),-rand(3,14),1,3)
    }
    for(const i of [-11,0,11])r(c,ink,i-1,-65,2,65);
    for(const j of [-50,-25,-4])r(c,ink,-21,j,43,2);
    gem(c,0,-50,8,ink);gem(c,0,-50,6,sea);gem(c,0,-50,4,foam);
    beam(c,-27,0,55,6);c.restore()
  }
  function rose(c){
    c.save();c.translate(0,87);
    for(const [d,col] of [[39,night],[37,bark],[36,copper],[35,plum],[34,ink],[31,reef],[28,night]]){
      oval(c,col,0,0,d)
    }
    for(let j=0;j<12;j++){
      const u=j*PI/6,d=32;
      const xy=(a,v)=>[round(cos(a)*v),round(sin(a)*v)];
      const a=xy(u,29),b=xy(u+.24,19),e=xy(u-.24,19);
      p(c,j%3?'#298587':sea,[...a,...b,...xy(u,11),...e]);
      p(c,j%3?'#6abccc':foam,[...a,...b,...xy(u,16)]);
      gem(c,...xy(u,d),1,brass);gem(c,...xy(u+.26,26),2,copper)
    }
    oval(c,ink,0,0,13);oval(c,brass,0,0,12);oval(c,plum,0,0,11);
    jewel(c,0,0);glow(c,0,0,24,'#ff9732',.6);c.restore()
  }
  function tapestry(c,a,b){
    c.save();c.translate(a,b);
    p(c,ink,[-14,0,14,0,14,57,0,72,-14,57]);
    p(c,brass,[-12,0,12,0,12,56,0,69,-12,56]);
    p(c,bay,[-11,0,11,0,11,55,0,67,-11,55]);
    r(c,reef,-9,3,18,47);r(c,sea,-8,11,1,42);r(c,sea,7,11,1,42);
    p(c,foam,[-8,46,-5,39,0,44,5,39,8,46,0,57]);
    gem(c,0,29,8,bay);gem(c,0,29,6,brass);gem(c,0,29,4,reef);gem(c,0,29,2,gold);
    r(c,brass,0,11,1,11);gem(c,0,12,2,sun);gem(c,0,48,2,reef);
    beam(c,-17,0,35,5);c.restore()
  }
  function stove(c,rand){
    c.save();c.translate(82,213);
    r(c,ink,-20,-132,41,132);
    for(let j=0;j<16;j++){
      for(let i=-19;i<19;){
        const w=Math.min(39-(i+19),floor(rand(9,16)));
        const y=-132+j*8;
        r(c,['#653747','#5b3241','#40273e','#753c47'][floor(rand(0,4))],i,y,w-1,7);
        r(c,bark,i+1,y,w-2);i+=w
      }
    }
    beam(c,-28,-50,56,8);
    oval(c,ink,0,-19,15);r(c,ink,-15,-19,31,20);
    oval(c,'#6b272a',0,-13,13);r(c,wine,-12,-13,25,11);
    for(const s of sides)beam(c,21*s-3,-41,6,42);
    beam(c,-27,-3,55,5);
    // Kettle and copper cups on the mantel.
    oval(c,ink,4,-64,7);oval(c,bark,4,-64,5);oval(c,ink,4,-58,10,7);
    p(c,ink,[-4,-61,-12,-66,-14,-66,-4,-54]);
    oval(c,copper,4,-57,8,5);oval(c,oak,6,-58,6,5);
    r(c,honey,-2,-62,5);r(c,brass,-3,-60,2,4);beam(c,-4,-65,17,4);
    r(c,brass,-18,-58,6,7);r(c,bark,-18,-57,2,5);r(c,copper,-16,-55,3,4);
    c.restore()
  }
  function fileCabinet(c,rand){
    c.save();c.translate(-96,212);
    r(c,ink,-27,-88,55,89);r(c,coal,-25,-86,51,84);
    for(let j=0;j<2;j++){
      books(c,rand,-20,-69+j*18,44);
      beam(c,-22,-69+j*18,46,5)
    }
    for(let j=0;j<3;j++)for(let i=0;i<2;i++){
      const u=-22+i*23,v=-46+j*14;
      beam(c,u,v,23,14);r(c,bark,u+3,v+3,16,7);r(c,honey,u+8,v+5,6,3);r(c,ink,u+9,v+6,4)
    }
    for(const u of [-25,24])beam(c,u-2,-88,5,90);
    beam(c,-30,-93,61,8);barrel(c,-19,2);
    // Carpenter's square, rule and saw.
    r(c,ink,-15,-124,31,4);r(c,honey,-14,-123,29);
    r(c,steel,-12,-119,3,20);r(c,steel,-12,-102,9,3);
    r(c,iron,0,-119,4,20);r(c,steel,0,-119,2,20);
    for(let j=0;j<6;j++)r(c,sun,4,-115+j*3,1,1);
    r(c,oak,10,-118,3,19);r(c,copper,8,-118,7,4);
    c.restore()
  }
  function quarters(c){
    c.save();c.translate(150,215);
    r(c,ink,-34,-27,69,23);
    r(c,bark,-32,-24,65,20);
    oval(c,sun,18,-26,11,5);r(c,'#d7956b',7,-26,22,5);
    r(c,bay,-30,-26,38,17);r(c,sea,-30,-26,37,7);r(c,foam,-30,-26,37);
    for(let i=-26;i<=5;i+=6)gem(c,i,-17,2,foam);
    beam(c,-34,-10,69,6);
    for(let i of [-33,33]){
      const h=i>0?37:23;
      beam(c,i-3,-h,6,h);gem(c,i,-h,4,ink);gem(c,i,-h,2,brass)
    }
    beam(c,-36,-100,74,5);c.restore();
    drape(c,124,119,69);drape(c,179,119,69)
  }
  function trim(c,rand){
    for(const s of sides){
      c.save();c.scale(s,1);
      for(let j=0;j<6;j++){
        const y=49+j*5;
        for(let a=110-j*4;a<194+j*4;){
          const span=Math.min(floor(rand(6,10)),194+j*4-a);
          r(c,ink,a,y,span,5);r(c,j%3===0?'#2c2941':'#39314c',a+1,y,span-1,4);
          r(c,'#544760',a+1,y,span-1,1);a+=span
        }
      }
      l(c,ink,191,47,214,81,5);l(c,bark,191,47,214,81,3);
      l(c,honey,191,47,214,81);beam(c,88,46,108,5);
      for(const a of [44,85,196,207]){
        const b=a===44?31:a===85?52:a===196?56:87;
        gem(c,a,b,6,ink);gem(c,a,b,4,oak);gem(c,a,b,2,honey)
      }
      gem(c,0,7,6,ink);gem(c,0,7,4,copper);gem(c,0,7,2,brass);
      l(c,plum,205,180,205,207,2);r(c,copper,205,186,1,12);
      for(let i=0;i<3;i++){
        const a=201+i*4,b=49+i*7;
        l(c,'#304646',a,b,a+3,b+21,2);
        for(let j=0;j<5;j++){
          const u=round(a+1+j*.58)+(j%2?3:-1),v=b+j*5;
          oval(c,reef,u,v,3,2);l(c,bay,u-2,v-1,u+1,v-2)
        }
      }
      c.restore()
    }
  }
  function hallRoom(c,rand){
    // Stepped roof, cutaway rafters and raised stone footings.
    p(c,ink,[-215,91,-200,49,-88,48,0,0,88,48,200,49,215,91,208,91,208,220,-208,220,-208,91]);
    for(let i=-205;i<207;i+=7){
      const height=Math.max(0,49-abs(i)*.50),top=round(58-height);
      r(c,['#382038','#351f34','#42243a'][floor(rand(0,3))],i,top,6,217-top);
      for(let j=0;j<4;j++)r(c,'#5a2d42',i+2,rand(top+5,190),1,rand(2,14))
    }
    for(const s of sides){
      beam(c,44*s-4,27,8,52);beam(c,133*s-59,50,118,7);
      brace(c,0,6,119*s,68);brace(c,0,15,111*s,73);
      beam(c,200*s-7,80,14,140);
      brace(c,199*s,138,146*s,83);
      brace(c,48*s,27,23*s,66);
      beam(c,49*s-5,53,10,159);
      beam(c,65*s-63,79,126,7);beam(c,163*s-50,79,101,7);
      beam(c,120*s-74,157,148,5);
      for(const v of [60,90,130,174,202]){
        const a=s*200;
        r(c,ink,a-8,v,17,8);r(c,iron,a-7,v+1,15,5);
        r(c,plum,a-6,v+2,13,4);r(c,brass,a-4,v+3,2);r(c,brass,a+3,v+3,2)
      }
    }
    trim(c,rand);rose(c);tapestry(c,-52,70);tapestry(c,52,70);
    port(c,rand,-153,171);port(c,rand,150,177);
    arch(c,door,215,true);
    fileCabinet(c,rand);stove(c,rand);quarters(c);
    for(const s of sides){
      const a=s*131;
      beam(c,a-2,83,5,20);
      r(c,ink,a-1,94,3,36);r(c,oak,a,94,1,36);
      for(let j=0;j<7;j++)r(c,honey,a,96+j*5,1,2)
    }
    r(c,ink,-215,215,431,8);r(c,copper,-210,215,420,3);
    r(c,honey,-208,215,416);
    for(let j=0;j<3;j++){
      const width=216-j*8;
      for(let i=-width;i<width;){
        const span=Math.min(width-i,floor(rand(11,22)));
        r(c,j===0?bark:plum,i,220+j*6,span-1,5);
        r(c,j===0?oak:bark,i,220+j*6,span-1);i+=span
      }
    }
    beam(c,-216,238,432,9);
    for(let i=-189;i<=189;i+=42){
      r(c,ink,i-3,238,7,10);r(c,iron,i-2,239,5,7);r(c,plum,i-2,241,5,5);r(c,brass,i,241,2,2)
    }
    for(let u=-198;u<=198;u+=18){
      const d=rand(10,28);
      p(c,ink,[u-10,245,u+10,245,u+4,245+d,u-5,245+d*.74]);
      p(c,night,[u-8,245,u+7,245,u+4,242+d,u-3,243+d*.74])
    }
    // A gold-edged woven runner leads from the door to the workbench.
    r(c,ink,-94,213,181,12);r(c,wine,-92,214,177,10);r(c,red,-91,214,175,4);
    for(let v of [215,222])r(c,honey,-91,v,175);
    for(let i=-85;i<84;i+=9)gem(c,i,219,2,copper);
    for(let s of sides)for(let i=0;i<4;i++)r(c,brass,s*90-4,215+i*3,6)
  }
  function desk(c){
    for(const a of [-35,32]){
      beam(c,a-3,194,7,20);r(c,ink,a-5,205,11,5);r(c,oak,a-4,206,9,3)
    }
    beam(c,-41,190,83,8);
    r(c,ink,-28,193,27,17);r(c,oak,-27,194,25,15);r(c,brass,-17,198,6,2);
    paper(c,-29,161,31,26);
    for(let i=0;i<3;i++){
      const a=-39+i*2,b=186-i*4;
      r(c,ink,a,b,17,6);r(c,'#e8af75',a,b+1,16,4);r(c,sun,a+1,b+1,13);
      r(c,bark,a+10,b+1,2,4)
    }
    r(c,ink,-7,185,12,6);r(c,bay,-6,185,10,4);r(c,foam,-4,185,6);
    l(c,ink,0,185,9,167,3);l(c,gold,1,185,10,168);
    p(c,sun,[3,181,4,171,12,164,11,174])
  }
  function inside(c,g,t,cam=0,w=533){
    if(still?.matches)t=.4;
    c.save();
    const left=-floor(w/2);
    r(c,vertical(c,-84,315,[[0,'#171c35'],[.43,'#33203a'],[1,'#100f21']]),left,-155,w,655);
    c.translate(-round(cam),0);
    stamp(c,5,-232,-2,464,289,hallRoom);
    glow(c,0,87,90,'#317f88',.17);
    for(const a of [-131,131])lamp(c,a,134,t);
    glow(c,-153,138,62,'#3c83c8',.21);glow(c,151,139,55,'#376cbc',.19);
    for(let j=-2;j<=2;j++){
      const a=82+j*4,h=round(12+sin(t*12+j)*3-abs(j)*2);
      p(c,'#fe5720',[a-4,209,a+3,209,a+sin(t*7+j)*3,209-h]);
      oval(c,brass,a,206,2,3)
    }
    glow(c,82,203,71,'#ff6c20',.58+.08*sin(t*7));
    for(let j=0;j<4;j++){
      const k=(t*.43+j*.25)%1;
      r(c,'#fff0c361',69+sin(10*k)*3,144-k*28,2,2)
    }
    for(let i=0;i<30;i++){
      const a=i*109%354-177+3*sin(t*.5+i),b=190-(t*8+i*71)%135;
      r(c,i%2?'#ffd1a676':'#ffca6989',a,b)
    }
    glow(c,-13,177,69,'#ff8732',.26);
    desk(c);bram(c,builder,214,t,false,g.x>builder?1:-1);
    c.restore()
  }
  return {x,door,builder,outside,inside,market,bram}
})();
