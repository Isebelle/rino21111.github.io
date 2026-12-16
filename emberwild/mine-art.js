'use strict';
// The abandoned mine. The far shaft, gantries, path and near silhouettes
// scroll separately. Geology and all carpentry stay fixed on each layer.
const mineArt=(()=>{
  const calm=globalThis.gameAccess?.motion||(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)'));
  const inkstone='#100e22',dark='#26182a',oak='#62313a',rust='#ab5337',cut='#e0924a',
    fire='#ffac39',gold='#ffda7c',cream='#fff8cb',lake='#64eadc',opal='#f999fc';
  const slate=['#0e1026','#171933','#262746','#363656','#494767','#62597a'];
  const dusk=['#110f22','#21172e','#39203c','#4d294a','#6b3757','#905071'];
  const teal=['#152b4c','#1f5171','#22778f','#37bcc3','#a4f5ed'];
  const amethyst=['#2c1e4c','#44295f','#8b4f9d','#e887e1','#ffceda'];
  const poolL=510,poolR=651;
  const road=x=>218-round(mine.at(clamp(x,0,1660)));
  const lamps=[[62,161],[177,86],[329,123],[439,80],[687,102],[817,140],[1033,69],[1174,119],[1256,87],[1611,107]];
  let back,mid,bed,frame,pool,mouth;
  function beam(c,x,y,u,v,n=6){
    line(c,inkstone,x-1,y-1,u-1,v-1,n+2);
    line(c,oak,x,y,u,v,n);line(c,rust,x,y,u,v,Math.ceil(n*.4));
    line(c,cut,x,y,u,v)
  }
  function iron(c,x,y,w){
    rect(c,inkstone,x,y,w,7);rect(c,'#33344c',x+1,y+1,w-2,4);
    rect(c,'#716779',x+1,y+1,w-2);rect(c,cut,x+2,y+2,2,2);rect(c,cut,x+w-4,y+2,2,2)
  }
  function chain(c,x,y,end){
    rect(c,inkstone,x,y,2,end-y);
    for(let j=y;j<end-3;j+=7){
      rect(c,inkstone,x-2,j,6,6);rect(c,'#685163',x-1,j,4,5);
      rect(c,inkstone,x,j+1,2,3);rect(c,cut,x-1,j,2)
    }
  }
  function lamp(c,x,y){
    rect(c,inkstone,x-6,y-7,13,14);
    rect(c,'#db4b2b',x-5,y-6,11,12);rect(c,fire,x-4,y-5,9,10);
    rect(c,cream,x-3,y-4,7,7);rect(c,rust,x-1,y-6,2,12);
    iron(c,x-8,y-10,17);rect(c,inkstone,x-7,y+5,15,3);rect(c,cut,x-4,y+6,9)
  }
  function arrow(c,x,y,d){
    c.save();c.translate(x,y);c.scale(d,1);
    poly(c,inkstone,[-12,-8,6,-8,15,0,6,8,-12,8]);
    poly(c,oak,[-10,-6,5,-6,12,0,5,6,-10,6]);rect(c,rust,-10,-6,16,2);
    rect(c,gold,-7,-1,14,2);
    for(const i of [-1,1])line(c,cream,5,0,1,i*4,2);
    c.restore()
  }
  // Faceted basalt with a stepped upper rim and a broken shadow plane.
  function stone(c,r,x,y,w,h,p=slate,k=1){
    const a=round(w*r(.12,.36)),b=round(w*r(.63,.9));
    const l=round(h*r(.21,.65)),m=round(h*r(.16,.38)),u=round(w*.73);
    poly(c,p[0],[x,y+l,x+a,y,x+b,y,x+w,y+m,x+w-2,y+h,x+2,y+h]);
    poly(c,p[k],[x+1,y+l,x+a,y+1,x+b,y+1,x+w-2,y+m,x+u,y+h-2,x+5,y+h-2]);
    poly(c,p[k+1],[x+1,y+l,x+a,y,x+b,y,x+w-2,y+m,x+b-2,y+m-1,x+a-1,y+l+2]);
    rect(c,p[k+2],x+a,y,b-a,2);
    line(c,p[k+2],x+a,y,x+2,y+l);
    if(w>22){
      line(c,p[0],x+b,y+m,x+u-5,y+h-2,2);
      rect(c,p[k+1],x+a+1,y+l+4,round(w*.13));
      rect(c,p[k+1],x+a-2,y+l+8,3,2)
    }
    if(h>39&&w>23){
      const tone=p[k+1];
      for(let i=0;i<6;i++){
        const u=x+round(w*(.4+.17*sin(x+i))),v=y+h*(.53+.21*cos(i*24));
        rect(c,tone,u,v,2+i%3,1+i%2)
      }
      line(c,p[0],x+a+4,y,x+a,y+6);
      line(c,p[0],x+a,y+6,x+a+2,y+11)
    }
  }
  function crystal(c,x,y,h,w,d,p){
    const u=x+d,v=y-h,l=u-w,b=u+w;
    poly(c,p[0],[x-w-2,y,l-2,v+w,u,v-2,b+2,v+w,x+w+2,y]);
    poly(c,p[1],[x-w,y,l,v+w,u,v,b,v+w,x+w,y]);
    poly(c,p[2],[x-w,y,l,v+w,u+2,v+w+2,x+2,y]);
    poly(c,p[3],[l,v+w,u,v,b,v+w,u,v+w*2]);
    line(c,p[3],l,v+w,x-w,y-1);line(c,p[4],l,v+w,u,v);
    line(c,p[4],u,v,u+1,v+w,2);
    line(c,p[3],u+1,v+w*2,x+2,y-2)
  }
  function bloom(c,x,y,s,p){
    const flip=x%2===0?1:-1;
    for(const [a,b,d,w] of [[2,23,10,5],[-2,33,-4,6],[-6,14,-9,4],[5,11,6,3]]){
      if(x%4===2&&b===23)continue;
      crystal(c,x+round(s*a)*flip,y,round(b*s),Math.max(2,round(w*s)),round(d*s)*flip,p)
    }
  }
  function struts(c,r,l,b,near){
    const p=near?'#182040':'#283863',edge=near?'#333458':'#344d76';
    for(let x=l-30;x<b;x+=r(31,103)){
      const w=r(16,52),a=x+r(-32,32),y=r(26,133);
      poly(c,p,[x-w,-107,x+w,-107,a+6,y,a-5,y+16]);
      line(c,edge,x-w,-107,a-6,y+13,3);
      poly(c,p,[x-w*1.4,238,x-3,243-y,x+w*1.3,238]);
      if(r()<.3)rect(c,p,x-8,-107,17,324)
    }
    for(let i=0;i<2;i++){
      const y=near?138+i*66:92+83*i,step=near?66:43;
      rect(c,p,l,y,b-l,6);rect(c,p,l,y-7,b-l,2);rect(c,edge,l,y-1,b-l,2);
      for(let x=l;x<b;x+=step){
        rect(c,p,x,y-9,5,121);line(c,p,x,y+step,x+step,y,4);
        line(c,p,x,y,x+step,y+step,3);
        for(let j=0;j<4;j++)rect(c,p,x+j*step/4,y-8,2,10);
        if(r()<.52){
          rect(c,p,x+11,y-5,22,5);
          for(let j=0;j<5;j++){
            const h=r(6,26);
            rect(c,p,x+13+j*4,y-h,3,h);rect(c,'#ca9064',x+14+j*4,y-h+2,2,3)
          }
        }
      }
    }
  }
  function support(c,r,x,y,w){
    for(const d of [-1,1]){
      const a=x+d*w,u=a+d*10,b=road(u);
      beam(c,a-5,y,u-5,b,11);
      beam(c,a-2,y+44,a-d*38,y+4,7);
      iron(c,a-7,y+11,16);iron(c,u-9,b-23,19);
      for(let j=0;j<7;j++){
        const v=r(.22,.87);
        rect(c,dark,lerp(a,u,v)+r(-2,4),lerp(y,b,v),2,r(4,14))
      }
      stone(c,r,u-11,b-16,25,20,slate,2)
    }
    beam(c,x-w-17,y-2,x+w+9,y,11);
    for(let i=-1;i<=1;i++)iron(c,x+i*w-7,y-2,16)
  }
  function drum(c,x,y,n){
    for(const [a,p] of [[0,inkstone],[2,rust],[4,oak],[6,dark]])oval(c,p,x,y,n-a);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      line(c,oak,x-1,y-1,x+(n-4)*sin(a)-1,y+(n-4)*cos(a)-1,3)
    }
    oval(c,inkstone,x,y,6);oval(c,cut,x,y,4);oval(c,oak,x,y,2)
  }
  function lift(c,r,x,y){
    const bottom=road(x);
    for(const d of [-1,1]){
      const a=x+d*30;
      beam(c,a-4,-108,a-4,bottom,8);
      for(let v=-62;v<bottom;v+=47)iron(c,a-6,v,13)
    }
    beam(c,x-38,y-40,x+30,y-40,9);
    chain(c,x-14,-108,y+7);chain(c,x+14,-108,y+7);
    drum(c,x,y-36,16);
    for(const d of [-1,1]){
      rect(c,inkstone,x+21*d,y,4,47);
      beam(c,x+20*d,y,x+20*d,y+46,4)
    }
    beam(c,x-24,y,x+22,y,5);
    beam(c,x-24,y+44,x+20,y+44,9);
    for(let i=0;i<3;i++)beam(c,x-19,y+25+i*6,x+16,y+25+i*6,5);
    for(let i=-1;i<=1;i++)iron(c,x+18*i-5,y+44,11);
    for(let i=0;i<4;i++)stone(c,r,x+r(-36,22),bottom-r(3,20),18,23)
  }
  function cart(c,r,x){
    const y=road(x);
    c.save();c.translate(x,y);
    for(const d of [-1,1])drum(c,13*d,-9,8);
    for(let i=0;i<6;i++)stone(c,r,r(-21,7),r(-45,-35),r(11,17),15,slate,2);
    poly(c,inkstone,[-28,-34,28,-34,21,-11,-21,-11]);
    poly(c,'#6e3540',[-25,-32,25,-32,19,-14,-19,-14]);
    for(let j=-2;j<=2;j++)line(c,rust,j*10-2,-29,j*8-2,-18,4);
    iron(c,-29,-36,58);iron(c,-22,-17,44);
    for(let i=-1;i<=1;i++){
      rect(c,dark,i*15-2,-30,5,14);
      rect(c,'#4b4456',i*15-1,-30,3,13);
      rect(c,cut,i*15-1,-25,2,2)
    }
    c.restore()
  }
  // The last tram doubles as a cage lift. The two hauling ropes vanish
  // into the ceiling. The signal changes when Stoneheart releases the line.
  function quarry(c,x,t,g){
    const ready=g.campaign.mine.cleared,loaded=!g.campaign.town.cart;
    const pulse=ready?.5+.5*sin(t*3):0,y=road(x);
    c.save();c.translate(x,y);
    for(const side of [-1,1]){
      const dx=side*9;
      rect(c,inkstone,dx-2,-330,5,250);
      rect(c,oak,dx-1,-330,3,250);
      for(let j=-330;j< -81;j+=6){
        rect(c,rust,dx-1,j,3,3);line(c,cut,dx-1,j+3,dx+1,j+1)
      }
      line(c,inkstone,side*4-2,-76,side*26-2,-38,5);
      line(c,rust,side*4-1,-76,side*26-1,-38,3);
      line(c,gold,side*4,-76,side*26,-38);
      for(const v of [-62,-47])iron(c,round((-v-83)*-.56)*side-5,v,10)
    }
    // Brass pulley, pin and a bell-shaped shackle.
    iron(c,-14,-79,29);
    drum(c,0,-84,12);oval(c,gold,0,-84,4);oval(c,oak,0,-84,2);
    rect(c,inkstone,-5,-75,11,7);rect(c,cut,-3,-74,7,4);
    rect(c,inkstone,-1,-73,3,2);
    if(ready){
      // Two tracer bands rising in sequence indicate the direction of travel.
      for(let k=0;k<2;k++){
        const y=-100-((t*.44+k*.5)%1)*150;
        const u=-9;
        line(c,lake,u-4,y+4,u,y,2);line(c,lake,u,y,u+4,y+4,2);
        glow(c,u,y,13,lake,.46)
      }
    }
    oval(c,inkstone,0,-2,33,3);
    for(const d of [-1,1]){
      oval(c,inkstone,d*16,-8,8);oval(c,rust,d*16,-8,6);
      oval(c,oak,d*16,-8,4);oval(c,gold,d*16,-8,2);
      rect(c,cut,d*16-3,-14,6)
    }
    // Leave the cargo silhouette visibly empty after its first delivery.
    rect(c,inkstone,-28,-40,57,8);rect(c,slate[4],-27,-39,55,2);
    if(loaded){
      const r=randomSeed(3377);
      for(const [u,h] of [[-24,15],[7,14],[-9,21]]){
        stone(c,r,u,-h-32,18,h,slate,3);
        line(c,'#d1d8ec',u+3,-h-29,u+6,-h-32,2);rect(c,cream,u+7,-h-32,5);
        if(ready&&sin(t*3+u)>.81)speck(c,u+8,-h-33,2,cream)
      }
    }
    poly(c,inkstone,[-29,-36,29,-36,24,-10,-24,-10]);
    for(let j=0;j<3;j++){
      const left=-26+j*2,v=-32+j*6;
      rect(c,j===2?oak:rust,left,v,1-2*left,5);rect(c,cut,left,v,1-2*left);
      rect(c,oak,left+6+j*7,v+2,9)
    }
    iron(c,-31,-38,63);iron(c,-25,-16,51);
    for(const d of [-1,1]){
      line(c,inkstone,d*22-3,-34,d*18-3,-19,7);
      line(c,slate[4],d*22-2,-34,d*18-2,-19,5);
      for(let j=0;j<3;j++)rect(c,gold,d*(22-j)-1,-32+j*9,2,2)
    }
    // The signal is also legible at the bare edge of the screen.
    const color=ready?lake:'#be6848';
    rect(c,inkstone,27,-60,4,28);rect(c,cut,28,-59,2,26);
    rect(c,inkstone,23,-65,13,16);iron(c,21,-69,17);
    rect(c,ready?teal[2]:dark,25,-62,9,10);rect(c,color,26,-61,7,8);
    rect(c,ready?cream:oak,28,-60,3,6);rect(c,cut,25,-51,9,1);
    oval(c,inkstone,0,-24,11);oval(c,cut,0,-24,9);oval(c,teal[0],0,-24,8);
    if(ready){
      rect(c,lake,-1,-26,3,8);
      line(c,cream,-6,-24,-1,-29,3);line(c,cream,-1,-29,4,-24,3);
      glow(c,29,-57,41,lake,.37+.22*pulse);glow(c,29,-57,13,lake,.85);
      glow(c,0,-24,18,lake,.2+.16*pulse)
    }else{
      rect(c,color,-4,-25,9,3)
    }
    c.restore()
  }
  function opening(c,r){
    // A last patch of daylight beyond the return arch.
    poly(c,dark,[-80,218,-52,92,19,67,68,109,86,218]);
    poly(c,'#996150',[-48,218,-42,98,17,78,63,117,76,218]);
    poly(c,vertical(c,93,210,[[0,'#c7694d'],[.53,'#ffce82'],[1,'#ffd99a']]),[-51,218,-32,112,21,92,53,123,68,218]);
    for(let j=0;j<4;j++){
      rect(c,'#ffe498',-14+j*13,149+round(5*sin(j*8)),12,2);
      rect(c,'#ffedba',-8+j*7,161+j,11)
    }
    for(let i=0;i<2;i++){
      const tone=i?'#7b6070':'#c68461';
      for(let x=-60;x<80;x+=14){
        const y=round(r(153+i*28,210));
        poly(c,tone,[x-15,218,x-4,y+24,x-9,y+24,x-2,y+13,x-5,y+13,x,y,x+9,218])
      }
    }
    for(let j=0;j<5;j++){
      stone(c,r,-62+j*3,186-j*21,35,37,slate,2);
      stone(c,r,54-j*2,189-j*21,26,36,slate,2)
    }
    stone(c,r,-27,74,52,31,slate,2);stone(c,r,11,67,36,39,slate,2);
    support(c,r,19,105,43);chain(c,23,108,136);
    arrow(c,23,137,-1)
  }
  function vault(c,r){
    // A split, half-buried stone orrery around the guardian's chamber.
    const x=1430,y=194;
    for(let k=0;k<26;k++){
      const a=(k+.02)*PI/26,b=(k+.98)*PI/26,n=k%4===0?145:136;
      if(k===8||k===22)continue;
      for(const [u,v,tone] of [[108,n,inkstone],[110,n-2,'#573451'],[112,n-7,'#35223e'],[117,119,'#9d5264'],[121,123,'#843e5b']]){
        poly(c,tone,[x+u*cos(a),y-u*sin(a),x+v*cos(a),y-v*sin(a),x+v*cos(b),y-v*sin(b),x+u*cos(b),y-u*sin(b)])
      }
      if(k%3===0){
        const u=x+118*cos((a+b)/2),v=y-118*sin((a+b)/2);
        oval(c,dark,u,v,5);oval(c,opal,u,v,2)
      }
    }
    for(const d of [-1,1]){
      const a=x+129*d;
      for(let j=0;j<6;j++)stone(c,r,a-19,113+j*17,40,21,dusk,2);
      stone(c,r,a-23,102,49,18,dusk,3);
      bloom(c,a,105,1.3,amethyst);
      for(let j=0;j<5;j++)stone(c,r,a+r(-42,20),190+r(-16,22),42,43,dusk,2)
    }
    for(let i=0;i<6;i++)stone(c,r,1650+r(-12,19),i*43-39,116,69,dusk,2)
  }
  function rocks(c,r,l,b){
    for(let x=l-24;x<b;x+=r(9,26)){
      const y=road(x),p=x>1215?dusk:slate;
      if(x<poolL||x>poolR)stone(c,r,x,y-r(5,39),r(18,59),46,p,1);
      const v=round(23+22*sin(x*.027)+r(0,29));
      if(x>562&&x<632)continue;
      const n=r(10,61);
      poly(c,p[0],[x-n,-110,x+n,-110,x+n,v-34,x+4,v,x-15,v-11]);
      poly(c,p[2],[x-18,v-56,x+14,v-30,x+4,v,x-15,v-11]);
      poly(c,p[1],[x+14,v-30,x+6,v,x-2,v-22,x-14,v-32,x-25,-110,x+15,-110]);
      if(r()<.5)line(c,p[3],x-14,v-31,x+2,v)
    }
    for(const x of [-104,101,283,360,482,675,875,1002,1194,1265,1582,1699]){
      const p=x>1215?dusk:slate;
      rect(c,p[0],x,-108,17,road(x)+108);
      for(let j=0;j<8;j++){
        const u=x+r(-19,9),v=road(x)-40*j-r(12,39);
        stone(c,r,u,v,r(25,57),r(46,77),p,1)
      }
    }
    poly(c,slate[1],[494,36,537,33,575,49,625,34,671,17,687,42,629,81,584,57,539,81]);
    poly(c,slate[2],[511,39,546,38,589,48,636,31,666,28,646,49,584,59,540,51]);
    for(const d of [-1,1]){
      const x=582+d*49;
      for(let i=0;i<6;i++)stone(c,r,x+r(-19,6),r(29,65),26,27,slate,2);
      for(let i=0;i<8;i++){
        const a=x+r(-15,21),b=r(62,103);
        line(c,'#164459',a,53,a,b,2);
        for(let j=55;j<b;j+=5)rect(c,'#319e92',a-2+sin(j)*2,j,4,2)
      }
    }
    stone(c,r,567,47,36,14,slate,3);
    rect(c,'#153d5b',572,55,21,6);rect(c,lake,575,57,15,3)
  }
  function track(c,r,l,b){
    for(let x=l;x<b;x++){
      const y=road(x),p=x>1215?dusk:slate;
      rect(c,p[0],x,y,1,346-y);
      rect(c,p[1],x,y,1,r(18,43));rect(c,p[2],x,y,1,r(8,23))
    }
    for(let j=0;j<5;j++){
      for(let x=l-20;x<b;){
        const y=road(x)+8+j*13+r(-1,7),w=r(19,60),p=x>1215?dusk:slate;
        stone(c,r,x,y,w,r(12,27),p,j>1?1:2);
        x+=r(.7,1.08)*w
      }
    }
    for(let x=l;x<b;x++){
      const y=road(x);
      if(x>poolL&&x<poolR){
        rect(c,'#134466',x,218,1,y-214);
        continue
      }
      rect(c,inkstone,x,y-2,1,8);
      rect(c,'#92504b',x,y-1,1,4);
      rect(c,'#f7c47b',x,y-1);
      if(abs(x%11)<6){
        rect(c,oak,x,y+4,1,6);rect(c,rust,x,y+4,1,2)
      }
      if(x%11===1)rect(c,cream,x,y+3,2);
      if(r()<.064)rect(c,'#72637f',x,y-5,3,3)
    }
    // Thin mineral bands run through the broken rock below the sleepers.
    for(let x=l+16;x<b;x+=r(92,169)){
      const y=road(x)+r(14,23),p=x>1215?amethyst:teal;
      for(let i=0;i<11;i++){
        const u=x+3*i,v=y+round(i*1.6+sin(i)*3);
        rect(c,p[0],u,v,5,5);rect(c,p[1],u,v,4,2);
        if(i%3===0)rect(c,p[2],u,v,3)
      }
    }
    rect(c,vertical(c,214,309,[[0,'#0a0e2500'],[1,'#0a0b1d']]),l,212,b-l,137)
  }
  // Slumped rock closes the track beyond both ends of the walkable path.
  // Keep the walls in world space even on an ultrawide display.
  function collapse(c,x,d,p){
    const r=randomSeed(1638);
    c.save();c.translate(x,0);c.scale(d,1);
    rect(c,p[0],27,-108,421,367);
    for(let i=0;i<6;i++){
      for(let j=0;j<7;j++){
        const y=j*56+r(-11,11)-115,u=i*69+r(0,16);
        stone(c,r,u,y,round(r(72,105)),round(r(61,88)),p,Math.max(1,2-i))
      }
    }
    for(let j=0;j<9;j++)stone(c,r,r(-18,39),r(188,221),r(28,46),38,p,2);
    for(const y of [63,139,211]){
      const u=r(48,80);
      for(let i=0;i<14;i++)rect(c,p[i%3+1],u+i*6,y-2*i+sin(i)*4,r(4,12),r(1,5))
    }
    rect(c,vertical(c,167,297,[[0,'#0a0e2500'],[1,'#0a0b1d']]),-18,173,466,173);
    c.restore()
  }
  function layer(depth,top,bottom,seed,paint){
    const l=-440,b=round(1660*depth)+440,z=sheet(b-l,bottom-top);
    z.translate(-l,-top);paint(z,randomSeed(seed),l,b);
    return {canvas:z.canvas,depth,top}
  }
  function build(){
    back=layer(.24,-108,238,2413,(c,r,l,b)=>{
      rect(c,vertical(c,-35,218,[[0,'#11142d'],[.43,'#34477b'],[.87,'#6393b4'],[1,'#385494']]),l,-108,b-l,346);
      struts(c,r,l,b,false);
      rect(c,vertical(c,39,220,[[0,'#37507000'],[1,'#466aa4']]),l,39,b-l,194)
    });
    mid=layer(.6,-108,239,485,(c,r,l,b)=>{
      struts(c,r,l,b,true);
      rect(c,vertical(c,74,224,[[0,'#39316100'],[1,'#524671bc']]),l,75,b-l,160)
    });
    bed=layer(1,-108,346,38823,(c,r,l,b)=>{
      rocks(c,r,l,b);
      opening(c,r);support(c,r,199,59,71);support(c,r,394,69,69);
      support(c,r,762,85,87);support(c,r,1101,55,77);
      lift(c,r,947,72);lift(c,r,292,39);
      cart(c,r,128);cart(c,r,883);vault(c,r);
      for(const [u,v,h] of [[54,192,54],[232,415,23],[342,450,14],[680,814,35],[835,1068,45],[1026,1211,37],[1558,1719,45]]){
        for(let x=u;x<v;x++){
          const f=(x-u)/(v-u),y=-8+4*f*(1-f)*h;
          rect(c,inkstone,x,y,1,4);rect(c,'#7d4b4a',x,y+1);
          if(x%9===1)rect(c,oak,x,y,2,4)
        }
      }
      for(const [a,y] of lamps){
        chain(c,a,-108,y-6);lamp(c,a,y)
      }
      for(const x of [92,189,357,467,508,659,795,985,1050,1190,1275,1335,1551,1643]){
        const y=road(x);
        bloom(c,x,y-3,r(.42,1.16),x>1215?amethyst:teal);
        for(let j=0;j<4;j++)stone(c,r,x+r(-18,12),y-r(3,10),r(6,17),12,x>1215?dusk:slate,2)
      }
      track(c,r,l,b);
      collapse(c,-45,-1,slate);collapse(c,1687,1,dusk)
    });
    frame=layer(1.23,236,346,443,(c,r,l,b)=>{
      for(let x=l-36;x<b;x+=r(17,43)){
        const y=286+16*sin(x*.024)+r(-8,26);
        if(r()<.33)crystal(c,x,y+16,r(26,44),10,r(-22,22),slate);
        stone(c,r,x,y,r(41,91),77,slate,1)
      }
      rect(c,vertical(c,249,330,[[0,'#07071700'],[1,'#070717']]),l,249,b-l,110)
    });
    let depth=1;
    for(let x=poolL;x<=poolR;x++)depth=Math.max(depth,road(x)-218);
    pool=sheet(poolR-poolL+1,depth)
  }
  function show(c,L,cam,w){
    const x=-floor(w/2);
    c.drawImage(L.canvas,440+x+round(cam*L.depth),0,w,L.canvas.height,x,L.top,w,L.canvas.height)
  }
  function waterfall(c,x,t){
    for(let i=-6;i<7;i++){
      rect(c,'#60eeff67',x+i,59,1,159);
      for(let j=0;j<3;j++){
        const a=(t*1.26+i*.7+j/3+6)%1;
        rect(c,i%3?'#ccfffb83':'#9aecfda1',x+i,59+a*a*135,1,5+18*a)
      }
      const f=(t*1.7+i*.37+3)%1;
      rect(c,'#affff3',x+i*(1+f*3),216-13*sin(f*PI),2,2)
    }
    glow(c,x,217,78,lake,.48,25)
  }
  function draw(c,cam,w,t,g,offset=0,h=300){
    if(!bed)build();
    cam=round(cam);if(calm?.matches)t=0;
    c.save();
    show(c,back,cam,w);show(c,mid,cam,w);
    glow(c,18-cam,165,205,'#ffc563',.5);
    glow(c,582-cam,134,240,lake,.5);
    glow(c,1430-cam,142,288,'#fc50a1',.53);
    show(c,bed,cam,w);
    if(abs(582-cam)<w/2+175){
      const x=582-cam;
      glow(c,x,29,163,lake,.38,228);
      c.globalAlpha=.19;
      for(const k of [-19,-4,24]){
        poly(c,'#b9fffa',[x+k+42,-106,x+k+54,-106,x+k-10,218,x+k-42,218])
      }
      c.globalAlpha=1;
      waterfall(c,x,t)
    }
    for(const [x,y] of lamps){
      if(abs(x-cam)>w/2+105)continue;
      glow(c,x-cam,y,89,'#ff7024',.48+.04*sin(4*t+x));
      glow(c,x-cam,y,23,fire,.64)
    }
    for(const x of [92,357,467,659,985,1050,1190,1301,1559,1643]){
      if(abs(x-cam)<w/2+49)glow(c,x-cam,road(x)-19,47,x>1215?opal:lake,.23+.04*sin(t+x))
    }
    if(g.campaign?.town&&abs(foundations.cart-cam)<w/2+80){
      c.translate(-cam,0);quarry(c,foundations.cart,t,g)
    }
    c.restore()
  }
  function front(c,cam,w,t,g,offset=0,h=300){
    if(!bed)build();
    cam=round(cam);if(calm?.matches)t=0;
    c.save();
    const ox=floor(w/2),a=Math.max(poolL-cam,-ox),b=Math.min(poolR-cam+1,w-ox);
    if(a<b){
      const d=pool.canvas.height;
      pool.drawImage(c.canvas,a+ox,offset+124,b-a,94,0,0,b-a,d);
      for(let i=0;i<d;i++){
        let l=a,u=b;
        while(l<u&&road(l+cam)<=218+i)l++;
        while(u>l&&road(u-1+cam)<=218+i)u--;
        if(u<=l)continue;
        const dx=round(2*sin(i+t*3)),lo=Math.max(l,l-dx),hi=Math.min(u,u-dx);
        rect(c,i?'#0b6a8fc6':'#b1fff7',l,218+i,u-l);
        c.globalAlpha=.42;
        if(hi>lo)c.drawImage(pool.canvas,lo-a,d-1-i,hi-lo,1,lo+dx,218+i,hi-lo,1);
        c.globalAlpha=1;
        for(let j=0;j<4;j++){
          const x=l+(u-l)*(j+.4+.32*sin(i*17+j*11+t*2))/4;
          rect(c,'#83fcfaac',x,218+i,Math.min(5,u-x))
        }
      }
    }
    show(c,frame,cam,w);
    for(let j=0;j<113;j++){
      const x=(j*527)%2491-390-cam+sin(j+t*.36)*7;
      if(abs(x)>w/2+6)continue;
      const y=(j*71+j*j*13+t*5)%247-24,f=.5+.5*sin(t+j*41);
      const tint=x+cam>1210?opal:gold;
      if(j%3===0)glow(c,x,y,6,tint,.4*f);
      c.globalAlpha=.72*f;rect(c,tint,x,y,j%2+1,1)
    }
    c.restore()
  }
  function gate(c,cam,t,g){
    if(calm?.matches)t=0;
    if(!mouth){
      mouth=sheet(87,114);
      const z=mouth,r=randomSeed(941);
      z.translate(29,78);
      // Tuck the last rocks under the end of the dock.
      poly(z,slate[0],[8,-5,54,-5,43,13,28,19,19,32,10,19]);
      poly(z,slate[1],[10,-4,49,-3,29,8,20,26,18,12]);
      poly(z,slate[2],[26,1,46,-3,33,7,20,23]);
      rect(z,'#226c67',24,5,2,13);rect(z,lake,24,14,2,4);
      for(let j=0;j<5;j++)stone(z,r,9+j*4,-60+j*12,28,27,slate,2);
      stone(z,r,-14,-58,41,22,slate,2);
      poly(z,inkstone,[-16,0,-16,-38,0,-49,21,-42,24,0]);
      beam(z,-16,-43,-18,-6,5);beam(z,16,-44,17,-6,5);
      beam(z,-22,-46,19,-46,6);
      for(const d of [-1,1]){
        beam(z,15*d,-29,4*d,-42,4);iron(z,16*d-3,-40,11);
        line(z,'#855147',5*d,-19,10*d,-1,2);
        line(z,cut,5*d,-19,10*d,-1)
      }
      for(let i=0;i<4;i++)rect(z,rust,-6-i,-19+round(i*i*1.62),13+i*2,2);
      for(let i=0;i<4;i++)stone(z,r,11+r(3,24),r(-15,-6),19,16,slate,2);
      crystal(z,27,-38,18,4,7,teal);crystal(z,33,-34,12,3,6,teal);
      arrow(z,1,-47,1);lamp(z,-14,-25)
    }
    const x=1034-round(cam);
    c.drawImage(mouth.canvas,x-29,140);
    glow(c,x-14,193,36,fire,.58+.06*sin(t*4));
    glow(c,x+32,170,21,lake,.32)
  }
  return {draw,front,gate}
})();
