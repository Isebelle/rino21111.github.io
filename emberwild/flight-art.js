'use strict';
// The distant sky, drifting cloud shelves and airship are separate pixel
// paintings. Keep just the current passage and one ship in memory.
const flightArt=(()=>{
  const edge='#171129',inkwood='#312037',umber='#522735',bark='#773737',cedar='#ad5038',
    bronze='#d8793a',amber='#ffac4b',gold='#ffdc86',ivory='#fffae1',
    steel='#333b55',cool='#87687a',jade='#19405a',sea='#246574',teal='#40a298',
    mint='#a1ffdf',wine='#8a2340',red='#cc3841',coral='#ff7050';
  const calm=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  const skys=[
    {sky:['#2b2559','#a84970','#fd835e','#ffda88','#dc6582','#603258'],
      sun:'#fffcd3',bloom:'#ff8131',rock:['#b86473','#813c5a','#693654','#ffd18b'],
      air:['#ffde9b','#fda371','#f47464','#d15169','#9e3e68','#602f5a','#40294d']},
    {sky:['#0d123b','#244889','#428ea5','#91efdc','#4882ab','#272450'],
      sun:'#edfff8',bloom:'#52faff',rock:['#5395a2','#2a506c','#232d56','#a2f3d7'],
      air:['#c1fdea','#82d7d2','#5ba7ba','#397fa8','#31527f','#262f5d','#1b1943']},
    {sky:['#210c39','#5a1e57','#ad2757','#ff9460','#ad2e63','#401843'],
      sun:'#ffc784',bloom:'#ff4d45',rock:['#b24867','#722050','#441742','#ff9c72'],
      air:['#ffbf79','#ff7967','#ef4669','#bd2e63','#852158','#551c4c','#30123b']}
  ];
  const span=1200,mid=264,top=340;
  let airship,sky;
  function gem(z,x,y,r,col){
    poly(z,col,[x,y-r,x+r,y,x,y+r+1,x-r,y])
  }
  function cord(z,x,y,u,v,sag,col,w=1){
    let a=x,b=y;
    for(let i=1;i<=16;i++){
      const k=i/16,c=lerp(x,u,k),d=lerp(y,v,k)+4*sag*k*(1-k);
      line(z,col,a,b,c,d,w);a=c;b=d
    }
  }
  function rope(z,x,y,u,v,sag){
    cord(z,x,y,u,v,sag,edge,2);
    cord(z,x,y,u,v,sag,bronze)
  }
  // Stretched cloud banks with sunlit edges and alternating ribbons of shade.
  function bank(z,x,y,rx,ry,p,layer,r){
    const width=2*rx,heights=new Float64Array(width),noise=gradientNoise(r,64);
    for(let j=0;j<20;j++){
      const u=r(-.94,.94),w=r(.08,.45),h=r(.4,1.1)*(1-u*u);
      const start=Math.max(0,floor((1+u-w)*rx)),end=Math.min(width,(1+u+w)*rx);
      for(let i=start;i<end;i++){
        const dx=(i/rx-1-u)/w;
        if(abs(dx)<1){
          const v=h*Math.sqrt(1-dx*dx);
          if(v>heights[i])heights[i]=v
        }
      }
    }
    for(let j=0;j<width;j++){
      const a=j/rx-1,peak=heights[j];
      const n=noise(j/11)+noise(j/4)*.5;
      const hi=round(peak*ry*(1-a**6)+n),lo=round(ry*.18*(1-a*a)+noise(j/16)*1.5);
      if(hi<1)continue;
      const px=x+j-rx,py=y-hi;
      rect(z,p[layer],px,py,1,hi+lo);
      rect(z,p[layer+1],px,py+1,1,hi+lo);
      if(hi>4){
        const cut=round(Math.max(1,hi*.15+n*2+ry*.05));
        rect(z,p[layer+2],px,py+cut,1,hi+lo-cut+2)
      }
      if(hi>8){
        const q=round(hi*.59+noise(j/9)*3);
        rect(z,p[layer+3],px,y-q,1,q+lo+3)
      }
    }
    for(let j=0;j<18;j++){
      const u=r(-1,1),v=r(-1,6);
      rect(z,p[layer+floor(r(1,4))],x+rx*u,y+v,r(3,23))
    }
  }
  function islet(z,x,y,w,p,r,close,kind){
    const [mist,lit,shade,trim]=p.rock;
    const a=close?lit:mist,b=close?shade:lit;
    for(let i=-w;i<w;i++){
      const u=x+i,frac=1-abs(i/w);
      const len=1+round(frac*(.55+sin(i*.16)*.2)*w+r(0,w*.16));
      const c=round(r(0,2));
      rect(z,a,u,y-c,1,len+c);
      rect(z,b,u,y+3,1,len-2);
      if(i%5===0)rect(z,a,u,y+3,1,len*.72);
      if(i%3)rect(z,trim,u,y-c,1)
    }
    for(let i=-w+3;i<w;i+=round(r(4,8))){
      const ht=round(r(2,9)),u=x+i;
      if(kind===1){
        line(z,a,u,y-ht,u,y,2);
        line(z,a,u,y-ht,u-3,y-ht-3)
      }else{
        oval(z,a,u,y-ht,3,r(1,5));
        rect(z,b,u,y-ht+1,1,ht)
      }
    }
    for(let j=0;j<4;j++){
      const u=x+round((j-1.5)*w*.38),h=round(w*(j===2?.58:r(.15,.36))),t=y-h;
      rect(z,a,u-3,t,7,h);rect(z,b,u+1,t,3,h);
      if(kind!==1){
        poly(z,b,[u-5,t,u,t-10,u+5,t]);
        line(z,trim,u-4,t-1,u,t-10);rect(z,trim,u,t-13,1,4)
      }else{
        rect(z,b,u-5,t-3,10,4);rect(z,a,u-4,t-6,3,5)
      }
      for(let i=3;i<h-2;i+=5)rect(z,trim,u-2,t+i,1,2)
    }
    if(close){
      for(let j=0;j<6;j++){
        const u=x-w*.55+j;
        rect(z,j%2?trim:mist,u,y+2,1,w*.7+r(4,26))
      }
      for(let i=0;i<8;i++){
        const u=x+r(-w,w),v=y+r(w*.36,w*.92);
        poly(z,a,[u-2,v,u+2,v,u,v+r(2,7)])
      }
    }
  }
  function skies(site,w,h){
    const kind=site-1,p=skys[kind],r=randomSeed(62117+site*731),z=sheet(w,h);
    const horizon=round(h*.545),sx=round(w*.5+Math.min(w*.36,202)),sy=horizon-21;
    rect(z,vertical(z,0,h,[[0,p.sky[0]],[.27,p.sky[1]],[.44,p.sky[2]],
      [.61,p.sky[3]],[.77,p.sky[4]],[1,p.sky[5]]]),0,0,w,h);
    for(let i=0;i<w/2;i++){
      const x=r(0,w),y=r(0,h*.47);
      z.globalAlpha=r(.08,.64);
      if(i%20)rect(z,ivory,x,y);else speck(z,x,y,1,p.sun)
    }
    z.globalAlpha=1;
    for(let i=0;i<50;i++){
      const x=r(-80,w),y=r(h*.28,h*.69),d=r(4,91);
      rect(z,p.sky[3]+'4a',x,y,d);rect(z,p.sky[3]+'2a',x+d*.7,y+2,d*.56)
    }
    glow(z,sx,sy,119,p.bloom,.71);glow(z,sx,sy,55,p.bloom,.61);
    oval(z,p.sun,sx,sy,21);
    if(kind===1){
      for(const [i,j,l] of [[-9,-8,6],[13,8,2],[3,-13,2],[-5,11,3],[-3,-4,3]])oval(z,'#c1e9e5',sx+i,sy+j,l)
    }else if(kind===2){
      oval(z,'#2a1237',sx-1,sy-1,20);speck(z,sx+13,sy+15,3,ivory)
    }
    // Paint beyond both edges and fold the margins onto the opposite side.
    // A cloud can stretch over the seam without being sliced in flight.
    const layers=[];
    function stripe(y,height,speed,roll,paint){
      const margin=224,c=sheet(span+margin*2,height),tiled=sheet(span,height);
      c.translate(margin,0);paint(c);
      for(const offset of [-span,span,0])tiled.drawImage(c.canvas,offset-margin,0);
      layers.push({img:tiled.canvas,y,speed,roll})
    }
    stripe(horizon-111,128,3,1,c=>{
      for(let i=0;i<10;i++)bank(c,i*114+78,round(r(33,112)),round(r(58,126)),r(7,21),p.air,0,r)
    });
    stripe(horizon-65,180,7,2,c=>{
      for(let i=0;i<8;i++)islet(c,i*146+76,round(r(60,104)),round(r(9,26)),p,r,false,kind);
      for(let i=0;i<10;i++)bank(c,i*126,round(r(102,127)),round(r(71,155)),r(19,44),p.air,0,r)
    });
    stripe(horizon-89,235,17,3,c=>{
      for(let i=0;i<4;i++)islet(c,i*326+92,round(r(73,129)),round(r(32,59)),p,r,true,kind)
    });
    stripe(horizon+12,h-horizon+26,34,4,c=>{
      for(let j=0;j<3;j++){
        for(let i=0;i<11;i++){
          const center=round(58+i*114+r(-24,24)),y=round(70+j*39+r(-13,12));
          bank(c,center,y,round(r(66,162)),r(24,58),p.air,j+1,r)
        }
      }
      if(h>375)for(let i=0;i<11;i++)bank(c,i*112+50,203,108,r(61,90),p.air,3,r)
    });
    // Keep the tops of tall wisps intact. Their crowns can extend above
    // the first 62 pixels of the strip, especially over Mournfen.
    stripe(h-86,116,84,6,c=>{
      c.translate(0,24);
      bank(c,160,60,130,42,p.air,3,r);bank(c,563,72,116,49,p.air,3,r);
      bank(c,960,72,208,74,p.air,3,r)
    });
    return {img:z.canvas,site,w,h,horizon,sx,sy,layers,p}
  }
  // Bellwake from the air. Keep the same crooked roofline, red ribbon
  // and great bronze bell at every distance. Only the smoke, lights and
  // ribbon move. Bake the cliff and foundry at one pixel per world unit.
  const plum='#533353',dark='#3f2b4b',brick='#934557',rust='#c9674b',
    rose='#ed8755',rim='#ffca78',slate='#49506a',patina='#467375';
  const chimneys=[[-31,-33],[-23,-39],[21,-30],[33,-35]];
  const windows=[];
  let bellwake,veil;
  function wharf(){
    const c=sheet(128,114),r=randomSeed(73291);
    c.translate(64,64);
    // Each root ends on a different facet. Chip through the outline
    // with little scars on the side facing the setting sun.
    for(const [x,w,h] of [[-51,10,10],[-39,12,20],[-32,14,26],[-18,14,39],
      [-4,13,45],[6,9,31],[24,12,36],[34,14,28],[48,12,16],[55,7,9]]){
      const tip=x-round(x*.14);
      poly(c,plum,[x-w,0,x+w,0,tip+.55*w,h*.64,tip,h,tip-.52*w,h*.72]);
      poly(c,dark,[x-w,2,x+1,2,tip,h,tip-.52*w,h*.72]);
      poly(c,brick,[x+w-3,2,x+w,1,tip+.55*w,h*.64,tip,h]);
      for(let i=0;i<6;i++){
        const v=r(.1,.73);
        rect(c,i%2?brick:plum,lerp(x,tip,v)+r(-w,w)*(1-v),h*v,r(1,3),r(1,6))
      }
      rect(c,plum,tip,h+3,2,2)
    }
    poly(c,dark,[-59,-2,59,-2,40,8,27,10,3,19,-13,15,-20,18,-44,8]);
    for(let i=-54;i<54;i+=3){
      const h=(1-abs(i/56))*r(3,14);
      rect(c,i%2?slate:plum,i,1,r(1,4),h);
      rect(c,i%3?rust:brick,i,h+1,1,r(1,5))
    }
    // Iron piers and great arcades under the furnaces.
    rect(c,plum,-54,-7,109,9);
    for(let x=-48;x<=48;x+=8){
      rect(c,dark,x-3,-3,7,6);rect(c,dark,x-2,-4,5);
      rect(c,brick,x-4,-3,1,8);rect(c,rose,x-4,-3);
      if(x%24===0)rect(c,rust,x-1,-2,2,3)
    }
    for(const [x,y] of chimneys){
      rect(c,plum,x-2,y,5,-y-6);rect(c,brick,x,y,2,-y-6);
      rect(c,rust,x+2,y,1,-y-6);
      for(let a=y;a< -10;a+=8){
        rect(c,dark,x-3,a,7,3);rect(c,rust,x-1,a,5);rect(c,rim,x+3,a)
      }
      rect(c,plum,x-3,y-1,7);rect(c,rim,x-2,y-1,6)
    }
    function gable(x,y,w,h,roof,front=false){
      rect(c,plum,x-w,y,w*2+1,h);
      rect(c,brick,x,y+1,w,h-1);rect(c,rust,x+w,y+1,1,h-1);
      poly(c,dark,[x-w-2,y+1,x,y-w-1,x+w+2,y+1]);
      poly(c,roof,[x,y-w,x+w+1,y,x,y]);
      line(c,rim,x,y-w-1,x+w+2,y+1);
      rect(c,rust,x-1,y-3,2,2);
      for(let i=x-w+2;i<=x+w-1;i+=4){
        rect(c,dark,i-1,y+2,4,5);rect(c,slate,i,y+3,2,3);
        if(front||abs(i)>13&&y< -18)windows.push([i,y+3])
      }
    }
    for(let i=-42;i<=42;i+=12)gable(i,-round(r(16,21)),6,13,i%24===6?patina:rust);
    for(const sign of [-1,1]){
      cord(c,8*sign,-35,46*sign,-14,9,plum);
      cord(c,8*sign,-33,46*sign,-12,9,plum)
    }
    // A copper belfry with an open, sunlit arch and one great bell.
    rect(c,dark,-10,-39,21,36);
    rect(c,brick,5,-39,6,36);rect(c,rust,10,-39,2,36);
    rect(c,rust,-7,-36,15,12);rect(c,rim,-6,-35,13,11);
    for(let i=-10;i<=10;i+=18){
      rect(c,plum,i,-40,3,22);rect(c,rust,i+2,-40,1,19)
    }
    for(const y of [-40,-24,-15]){
      rect(c,dark,-13,y,27,3);rect(c,rust,-10,y,24);rect(c,rim,2,y,12)
    }
    for(let x=-6;x<=6;x+=4){
      rect(c,dark,x-1,-21,4,6);rect(c,rose,x,-20,2,4);windows.push([x,-20])
    }
    rect(c,dark,0,-38,2,5);
    poly(c,dark,[-5,-26,-3,-30,-2,-34,2,-34,3,-30,5,-26]);
    rect(c,dark,-5,-27,11,2);rect(c,rust,0,-33,2,7);rect(c,rim,2,-29,1,3);
    for(let j=0;j<12;j++){
      const w=round(2+j*j*.09);
      rect(c,plum,-w,j-52,2*w+1);rect(c,j%3?rust:brick,0,j-52,w);rect(c,rim,w,j-52)
    }
    rect(c,plum,-1,-61,2,10);rect(c,rim,1,-59,1,9);
    for(let x=-48;x<=48;x+=12)gable(x,-13+round(abs(x)*.08),5,10,x%24?rust:patina,true);
    rect(c,dark,-63,-3,126,4);rect(c,rust,-62,-3,124);rect(c,rim,-62,-4,124);
    for(let x=-60;x<=60;x+=10){
      rect(c,dark,x,-6,2,9);rect(c,rose,x,-6,2);rect(c,rim,x,-7);
      if(abs(x)>=50)line(c,plum,x,1,x-Math.sign(x)*7,8,2);
      if(abs(x)<42){
        line(c,brick,x,2,x+2,8,2);line(c,rust,x+1,2,x+2,6)
      }
    }
    for(const a of [-43,31]){
      rect(c,slate,a-2,1,6,9);rect(c,patina,a-1,2,4,26);
      rect(c,'#dfa0a2',a,2,2,25);rect(c,rim,a+2,2,1,22);
      rect(c,plum,a-2,0,6,3);rect(c,rust,a-2,0,8)
    }
    for(const [a,h] of [[-25,19],[-11,28],[16,22],[37,10]]){
      line(c,brick,a,2,a,h);rect(c,plum,a-1,3,1,h-2);
      for(let i=5;i<h;i+=4)rect(c,rust,a,i,1)
    }
    return c.canvas
  }
  // Two flashes and a rest, the same call seen from the dock.
  function call(t){
    const d=abs(t%3-1);
    return calm?.matches ? .72 : 1-smooth(.06,.35,abs(d-.5))
  }
  function landfall(z,x,y,scale=1,t=0,answered=false,age=Infinity){
    if(calm?.matches){t=0;age=Infinity}
    bellwake??=wharf();
    x=round(x);y=round(y);
    const u=dx=>x+round(dx*scale),v=dy=>y+round(dy*scale);
    const opacity=z.globalAlpha;
    z.save();
    for(const [a,b] of chimneys){
      for(let i=0;i<7;i++){
        const f=(i/7+t*.29+a*.5+19)%1;
        z.globalAlpha=opacity*(1-f)*.56;
        oval(z,plum,u(a+f*f*15+sin(8*f+a)*2),v(b-3-18*f),(2+5*f)*scale,(2+3*f)*scale)
      }
    }
    z.globalAlpha=opacity;
    z.drawImage(bellwake,u(-64),v(-64),u(64)-u(-64),v(50)-v(-64));
    for(const a of [-43,31]){
      for(let i=0;i<5;i++){
        const f=(i*.2+t*.61)%1;
        z.globalAlpha=opacity*(1-f*f);
        rect(z,'#ffe4a3',u(a+(i%3)-1),v(4+32*f),scale,3*scale)
      }
      z.globalAlpha=opacity*.34;
      oval(z,'#ffd39f',u(a),v(25),9*scale,2*scale)
    }
    z.globalAlpha=opacity;
    for(let i=1;i<16;i++){
      const h=i<10?4:2;
      rect(z,i<13?red:coral,u(-i),v(-59+sin(t*3-i*.42)*i*.085),Math.max(1,scale),h*scale)
    }
    const wave=answered?smooth(.18,1.5,age):0;
    if(answered&&wave)for(const [a,b] of windows){
      if(abs(a)>wave*58)continue;
      rect(z,(a+b)%3?gold:ivory,u(a),v(b),2*scale,3*scale);
      if(abs(a%6)===1)glow(z,u(a),v(b+1),8*scale,'#ff8029',.56)
    }
    const lit=answered&&age>.18,flash=lit ? .6+.22*cos(t*3) : call(t);
    const color=lit?'#4affd7':'#ffa53d';
    // A watchman at each end of the wharf returns the keeper's call.
    if(lit)for(const a of [-50,50]){
      const delay=a<0 ? .2 : .55,shine=smooth(delay,delay+.26,age);
      glow(z,u(a),v(-8),15*scale,color,.8*shine);
      if(shine>.5)speck(z,u(a),v(-8),round(2*scale),mint)
    }
    glow(z,x,v(-24),scale*(16+flash*4),color,lit?.44:.23);
    glow(z,x,v(-61),scale*(17+flash*16),color,lit?.66:.07+.86*flash);
    speck(z,x,v(-61),round(scale*(lit?4:1+flash*5)),lit?mint:gold);
    if(lit||flash>.5)rect(z,ivory,x-1,v(-61)-1,3,3);
    z.restore()
  }
  function approach(z,w,h,s,t){
    const age=s.answered&&s.answeredAt!=null?s.t-s.answeredAt:Infinity;
    // View the belfry beyond the prow. On narrow screens, frame it
    // through the gap in the rigging above the starboard bench instead.
    const still=calm?.matches,k=still?1:clamp(s.k??0);
    const reach=smooth(.05,.98,k);
    const narrow=w<470;
    const size=(narrow ? .58 : clamp((w-350)/190,.63,1))*(.66+.34*reach);
    const dx=narrow?60-s.cam*.98:Math.max(216,w*.31)+(1-reach)*44-s.cam*.18;
    const margin=size*64+3;
    const x=round(clamp(.5*w+dx,margin,w-margin));
    const y=round(.72*h-(narrow?78:71+size*13));
    const clear=Math.max(smooth(.05,.4,k),s.answered?smooth(0,1.6,age):0);
    z.save();
    z.globalAlpha*=.23+.77*clear;
    landfall(z,x,y,size,t,s.answered,age);
    z.restore();
    // The bell clears the cloud shelf first. The beacon burns through
    // right away if the keeper has already answered from the bow.
    if(!veil){
      const c=sheet(232,52),r=randomSeed(892);
      bank(c,86,30,82,18,skys[0].air,0,r);
      bank(c,144,32,69,28,skys[0].air,0,r);
      veil=c.canvas
    }
    z.save();
    z.globalAlpha*=.76-.36*clear;
    z.drawImage(veil,round(x-(84+8*sin(.43*t)+44*k)*size),round(y+(54*clear-31)*size),
      round(232*size),round(52*size));
    z.restore()
  }
  function backdrop(z,w,h,s,t){
    if(!sky||sky.site!==s.site||sky.w!==w||sky.h!==h)sky=skies(s.site,w,h);
    const {horizon,sx,sy,layers,p}=sky;
    z.drawImage(sky.img,0,0);
    for(const {img,y,speed,roll} of layers){
      if(speed===17&&s.firstFlight){
        approach(z,w,h,s,t);
        continue
      }
      const dx=round(speed*t+roll*s.cam*.06+(s.home?295:0));
      const xx=((dx%span)+span)%span,yy=y+round(roll*.78*sin(t*.91));
      z.drawImage(img,-xx,yy);
      if(span-xx<w)z.drawImage(img,span-xx,yy);
      if(speed===7){
        glow(z,sx,sy+14,86,p.bloom,.31,49);
        for(let i=0;i<7;i++){
          const x=round(w+48-((23*t+i*14)%(w+155))),y=round(horizon-24+sin(i*9+t)*3+abs(i-3)*4);
          const wing=round(sin(t*5+i*1.6)*2);
          line(z,p.rock[2],x-3,y+wing,x,y);line(z,p.rock[2],x,y,x+3,y+wing)
        }
      }
    }
  }
  function canopy(z,r){
    // The copper braces and blue silk follow the section of the envelope.
    const fire=['#ffefa9','#ffcb67','#ff9342','#ec5c34','#b52e38','#782339','#4b1c37','#27182e'],
      silk=['#d6ffcc','#8becc2','#40b9aa','#28908e','#22627c','#1d3b5e','#1a2646','#1c1731'];
    const cy=-208,ry=94;
    for(let s of [-1,1]){
      const y=cy+s*57;
      poly(z,edge,[-138,cy,-212,y,-256,y+s*14,-234,cy]);
      poly(z,wine,[-142,cy,-211,y-s*2,-253,y+s*11,-231,cy]);
      poly(z,red,[-142,cy,-211,y-s*3,-250,y+s*8,-198,cy]);
      line(z,gold,-159,cy,-250,y+s*8);
      line(z,amber,-241,y+s*8,-226,cy);
      line(z,amber,-207,y-s*4,-192,cy)
    }
    for(let j=-ry;j<=ry;j++){
      const u=j/ry,ww=212*Math.sqrt(1-u*u),y=cy+j;
      rect(z,edge,-ww-3,y,2*ww+7,3);
      for(let i=0;i<13;i++){
        const a=round(ww*sin(PI*(i/13-.5))),b=round(ww*sin(PI*((i+1)/13-.5))),len=b-a;
        const tones=i===1||i===6||i===11?silk:fire;
        const k=clamp(floor(2.35+u*2.9+u*u*.92+abs(i-7)*.092+(i%2)*.3),0,7);
        rect(z,tones[k],a,y,len);
        if(len>7){
          rect(z,tones[clamp(k+1,0,7)],a+1,y,len*.22);
          rect(z,tones[clamp(k-1,0,7)],b-len*.21,y,len*.15+1);
          if(j%7===0)rect(z,tones[clamp(k+1,0,7)],b-5,y,2);
          if(j%9===0)rect(z,tones[clamp(k-1,0,7)],a+2,y,len*.21)
        }
        rect(z,umber,a,y,2);rect(z,k<6?amber:bronze,a+1,y);
        if(j%13===0&&len>10)rect(z,gold,a+1,y,2)
      }
      if(abs(j)<=5){
        rect(z,abs(j)===5?edge:abs(j)===4?gold:abs(j)===3?bronze:umber,-ww,y,2*ww)
      }
    }
    for(const s of [-1,1]){
      for(const a of [54,96,136,168,190,205]){
        for(const [l,c] of [[8,edge],[7,amber],[5,bark],[3,gold],[1,ivory]])gem(z,s*a,cy,l,c)
      }
      for(const [x,y,u,v,d] of [[201,6,161,59,13],[161,59,90,80,11],[90,80,0,88,11],
        [162,2,135,33,9],[135,33,62,39,22],[62,39,0,14,10]]){
        rope(z,x*s,y+cy,u*s,v+cy,d);
        for(const [l,c] of [[6,edge],[5,amber],[3,umber],[2,gold]])gem(z,u*s,cy+v,l,c)
      }
    }
    for(const [radius,c] of [[34,edge],[33,bronze],[31,gold],[30,cedar],[28,umber],[26,amber],[25,jade],[22,'#142339']])oval(z,c,0,cy+12,radius);
    for(let j=0;j<16;j++){
      const a=j*tau/16,l=j%2?13:j%4?20:29,u=sin(a),v=cos(a),d=j%2?3:6;
      const x=u*l,y=cy+12+v*l;
      poly(z,bronze,[x,y,0,cy+12,v*d,cy+12-u*d]);
      poly(z,ivory,[x,y,0,cy+12,-v*d,cy+12+u*d]);
      rect(z,gold,30*u,cy+12+30*v,2,2)
    }
    gem(z,0,cy+12,11,edge);gem(z,0,cy+12,8,teal);gem(z,0,cy+12,5,mint);gem(z,0,cy+12,3,ivory);
    for(let j=0;j<15;j++)rect(z,ivory,r(-90,90),cy+r(15,51),1,1);
    for(const a of [-159,-92,0,92,159]){
      const y=cy+(abs(a)===159?58:abs(a)===92?81:92);
      rect(z,edge,a-4,y-3,9,10);rect(z,bronze,a-3,y-2,7,8);
      rect(z,gold,a-3,y,7);rect(z,bark,a-2,y+3,5,2)
    }
  }
  function light(z,x,y){
    rect(z,edge,x-4,y-6,9,13);rect(z,bronze,x-3,y-5,7,11);
    rect(z,amber,x-2,y-4,5,8);rect(z,ivory,x-1,y-3,3,7);
    rect(z,edge,x-5,y-6,11,2);rect(z,gold,x-4,y-6,9);
    rect(z,edge,x-4,y+5,9,2);rect(z,amber,x-3,y+5,7)
  }
  function port(z,x,y){
    for(const [radius,c] of [[7,edge],[6,bronze],[5,umber],[4,amber],[3,gold]])oval(z,c,x,y,radius);
    rect(z,ivory,x-1,y-2,3,5);rect(z,cedar,x-4,y,9);rect(z,cedar,x,y-4,1,9);
    rect(z,ivory,x-2,y-6,4);rect(z,amber,x+5,y-3,1,4)
  }
  function cabin(z,r){
    z.save();z.translate(-74,0);
    rect(z,edge,-45,-52,90,52);rect(z,umber,-43,-50,86,50);
    for(let i=-41;i<42;i+=5){
      rect(z,r()<.5?bark:cedar,i,-44,4,42);rect(z,bronze,i,-44,1,40)
    }
    rect(z,inkwood,-45,-49,90,10);
    for(const s of [-1,1]){
      const x=s*29;
      rect(z,edge,x-10,-38,21,30);rect(z,bronze,x-9,-37,19,28);
      rect(z,umber,x-8,-36,17,26);rect(z,amber,x-7,-35,15,24);
      rect(z,gold,x-7,-31,15,17);rect(z,ivory,x-6,-30,13,15);
      rect(z,cedar,x-7,-20,15,1);rect(z,bark,x-7,-30,15,1);
      for(const j of [-3,3])rect(z,bark,x+j,-36,1,26);
      rect(z,edge,x-11,-10,23,4);rect(z,bronze,x-10,-10,21,2);
      for(const px of [x-3,x+3]){
        rect(z,sea,px-2,-14,4,4);rect(z,teal,px-2,-14,4);
        for(let i=0;i<6;i++)rect(z,i%2?'#346050':'#a6bd67',px+r(-3,2),-14+r(-4,0),2,2)
      }
      for(const px of [s*16,s*42]){
        rect(z,edge,px-2,-43,5,43);rect(z,cedar,px-1,-42,3,42);
        rect(z,amber,px+1,-38,1,36);
        for(const y of [-38,-5])rect(z,gold,px-2,y,5,2)
      }
    }
    // Heavy round-topped door with small lit glass and hammered brass handle.
    for(const [l,c] of [[15,edge],[13,bronze],[12,amber],[11,edge],[9,bark]]){
      oval(z,c,0,-30,l);rect(z,c,-l,-30,2*l+1,30)
    }
    for(let x=-8;x<=8;x+=4)rect(z,cedar,x,-29,1,28);
    rect(z,edge,-9,-13,19,2);rect(z,bronze,-9,-13,18);
    rect(z,edge,-9,-3,19,2);rect(z,bronze,-9,-3,18);
    port(z,0,-29);oval(z,edge,6,-15,2);oval(z,gold,6,-15,1);
    // Copper smoke stack, flared shingles and a pair of little dormers.
    rect(z,edge,-34,-79,11,30);rect(z,bark,-33,-78,9,28);
    rect(z,bronze,-26,-76,2,24);
    for(const y of [-79,-72,-65]){
      rect(z,edge,-36,y,15,4);rect(z,bronze,-35,y+1,13,2);rect(z,gold,-30,y+1,8)
    }
    poly(z,edge,[-55,-42,-38,-67,37,-67,55,-42,50,-39,-51,-39]);
    poly(z,jade,[-51,-44,-37,-65,36,-65,51,-44]);
    for(let i=0;i<4;i++){
      const w=38+i*3,y=-64+i*5;
      for(let j=-w;j<w-2;j+=6){
        rect(z,r()>.5?teal:sea,j,y,6,4);rect(z,jade,j,y,1,4);rect(z,teal,j+1,y,5)
      }
    }
    rect(z,gold,-40,-67,80);rect(z,bronze,-39,-66,78);
    rect(z,bronze,-52,-44,105,4);rect(z,gold,-54,-44,109);rect(z,edge,-53,-40,106,2);
    for(const x of [-29,29]){
      poly(z,edge,[x-9,-46,x-6,-56,x,-61,x+7,-56,x+9,-46]);
      rect(z,cedar,x-5,-54,11,8);rect(z,amber,x-4,-54,9,7);rect(z,bark,x,-54,1,7);
      line(z,gold,x-8,-53,x,-60);line(z,gold,x,-60,x+8,-53)
    }
    poly(z,edge,[-21,-43,0,-61,21,-43,15,-39,-15,-39]);
    poly(z,sea,[-19,-43,0,-58,19,-43,14,-41,-14,-41]);
    for(let s of [-1,1])line(z,amber,s*19,-42,0,-58,2);
    gem(z,0,-49,6,inkwood);gem(z,0,-49,5,amber);gem(z,0,-49,3,mint);
    line(z,edge,47,-42,47,-33,2);light(z,47,-29);
    z.restore()
  }
  function bench(z){
    z.save();z.translate(75,0);
    for(const s of [-1,1]){
      rect(z,edge,s*18-1,-16,3,16);rect(z,bronze,s*18,-15,1,14);
      oval(z,edge,s*18,-16,2);rect(z,amber,s*18-1,-17,2,2)
    }
    rect(z,edge,-18,-17,37,10);rect(z,wine,-17,-16,35,8);
    rect(z,gold,-17,-16,35);rect(z,red,-16,-15,33,4);
    for(const x of [-12,-6,0,6,12])rect(z,bronze,x,-12,1,2);
    rect(z,edge,-19,-7,39,5);rect(z,gold,-18,-7,37);rect(z,wine,-17,-6,35,3);rect(z,red,-16,-6,33);
    for(const x of [-17,15]){
      rect(z,edge,x-1,-11,5,7);rect(z,bronze,x,-10,3,6);rect(z,gold,x,-10,3)
    }
    z.restore()
  }
  function rail(z){
    rect(z,edge,-159,-12,322,3);rect(z,bronze,-159,-12,322);
    rect(z,umber,-155,-7,310,2);
    for(let x=-156;x<=156;x+=13){
      rect(z,inkwood,x-1,-12,3,12);rect(z,bronze,x,-11,1,10);
      if(x%39===0){
        rect(z,edge,x-2,-15,5,15);rect(z,bark,x-1,-14,3,14);
        rect(z,amber,x-2,-14,5);rect(z,bronze,x+1,-12,1,12)
      }
    }
  }
  function hull(z,r){
    // Scarf-jointed boards, the teal stripe and lamplit stern windows.
    poly(z,edge,[-179,-2,160,-2,182,-18,213,-24,184,-6,150,35,118,49,87,55,-119,55,-142,45,-169,26]);
    for(let y=0;y<=51;y++){
      const a=round(-175+y*.43+Math.max(0,y-23)*.84),b=round(176-y*.89-Math.max(0,y-32)*2);
      rect(z,[cedar,bark,umber,inkwood][floor(y/14)],a,y,b-a);
      if(y%5===1)rect(z,inkwood,a,y,b-a);
      if(y%5===2)rect(z,y<14?bronze:cedar,a,y,b-a);
      for(let j=0;j<5;j++)rect(z,y%2?umber:cedar,r(a,b-19),y,r(4,19))
    }
    rect(z,edge,-163,14,315,21);rect(z,jade,-161,16,309,16);
    rect(z,sea,-155,17,304,3);rect(z,bronze,-160,14,311,2);rect(z,amber,-160,14,311);
    rect(z,bronze,-149,33,292,2);rect(z,gold,-149,33,292);
    for(let i=0;i<10;i++){
      const x=-140+i*30;
      port(z,x,24);
      for(let j=0;j<2;j++)rect(z,bronze,x-13,18+j*11,2,2)
    }
    for(let x=-128;x<140;x+=30){
      line(z,edge,x-3,3,x+2,43,5);line(z,bronze,x-1,4,x+4,43,2);
      for(let j=0;j<3;j++)rect(z,gold,x-1+j*2,8+j*15,2,1)
    }
    for(const a of [-120,-64,-8,48]){
      rope(z,a,38,a+56,38,11);
      gem(z,a+28,48,4,edge);gem(z,a+28,48,3,bronze);gem(z,a+28,48,2,gold)
    }
    rect(z,edge,-170,0,337,6);rect(z,gold,-170,0,337);rect(z,cedar,-169,1,335,3);
    for(let x=-167;x<167;x+=11)rect(z,umber,x,1,1,3);
    rect(z,edge,-124,52,239,6);rect(z,bronze,-120,52,235,2);rect(z,gold,-116,52,228);
    for(const x of [-104,-83,-62,-41,43,64,85]){
      rect(z,edge,x,51,6,8);rect(z,bronze,x+1,51,4,6);rect(z,gold,x+1,51,4)
    }
    // Steam drive and aft fin.
    poly(z,edge,[-130,34,-183,42,-201,72,-148,62,-128,48]);
    poly(z,wine,[-135,38,-181,44,-196,68,-150,59,-132,46]);
    line(z,amber,-177,44,-192,66);line(z,amber,-188,64,-145,51,2);
    for(let x=-168;x<-138;x+=8)line(z,bronze,x,42,x-8,57);
    rect(z,edge,-200,15,45,12);rect(z,bronze,-198,17,40,8);
    rect(z,amber,-196,18,35,2);rect(z,umber,-196,21,38,3);
    for(let x=-182;x<-155;x+=6){
      rect(z,inkwood,x,13,5,15);rect(z,steel,x,14,3,13);rect(z,cool,x+1,14,2,5)
    }
    // A gilded bird of passage leans out over the stem.
    for(let i=0;i<4;i++){
      const x=109+i*9,y=28-i*11;
      poly(z,edge,[x,y-3,154,y-6,190,-16,x+14,y+7]);
      poly(z,bronze,[x+3,y-1,154,y-4,188,-15,x+14,y+5]);
      line(z,gold,x+6,y-1,154,y-3,2)
    }
    poly(z,edge,[133,-15,158,-10,177,-14,191,-38,199,-38,210,-32,197,-31,188,-6,174,6,153,2]);
    poly(z,bronze,[138,-13,159,-8,179,-12,192,-36,198,-36,205,-33,195,-33,186,-7,174,3,155,1]);
    line(z,gold,148,-9,171,-3,2);line(z,amber,174,-3,190,-31,2);
    line(z,ivory,192,-36,198,-36);rect(z,edge,194,-34,2,2);
    gem(z,174,-4,7,edge);gem(z,174,-4,6,gold);gem(z,174,-4,4,sea);gem(z,174,-4,2,mint);
    // Copper feather compass centered on the keel.
    for(const [l,c] of [[21,edge],[19,bronze],[17,gold],[16,umber],[14,jade],[11,sea]])oval(z,c,0,29,l);
    for(let j=0;j<8;j++){
      const a=j*PI/4,l=j%2?10:17;
      poly(z,j%2?bronze:gold,[sin(a)*l,29+cos(a)*l,4*cos(a),29-4*sin(a),0,29,-4*cos(a),29+4*sin(a)])
    }
    gem(z,0,29,7,edge);gem(z,0,29,5,teal);gem(z,0,29,3,mint)
  }
  const lamps=[[-151,-29],[-27,-29],[22,-27],[139,-27]];
  function build(){
    const z=sheet(mid*2,top+90),r=randomSeed(46881);
    z.translate(mid,top);
    for(const s of [-1,1]){
      rope(z,s*193,-182,s*151,-5,12);
      rope(z,s*161,-145,s*139,-3,3);
      rope(z,s*161,-145,s*20,-7,9);
      rope(z,s*92,-126,s*137,-8,5);
      rope(z,s*92,-126,s*20,-8,12)
    }
    // Brace lines and lights frame the view above the seat.
    rope(z,-151,-58,21,-78,36);
    rope(z,21,-78,139,-66,31);
    for(let j=1;j<9;j++){
      const k=j/9,x=round(lerp(21,139,k)),y=round(lerp(-78,-66,k)+124*k*(1-k));
      rect(z,edge,x-1,y+1,3,6);rect(z,j%3===0?mint:gold,x-1,y+3,3,3);
      glow(z,x,y+4,8,j%3===0?'#42ffd9':'#ff9824',.56)
    }
    canopy(z,r);
    for(const [x,height] of [[-151,65],[22,92],[139,72]]){
      rect(z,edge,x-2,-height,5,height);rect(z,bark,x-1,-height,3,height);
      rect(z,bronze,x+1,-height,1,height);
      for(let y=11;y<height;y+=19){
        rect(z,edge,x-3,-y,7,4);rect(z,amber,x-2,-y,5);rect(z,bronze,x-2,-y+1,5,2)
      }
      oval(z,edge,x,-height,3);oval(z,gold,x,-height,2)
    }
    rope(z,-150,-64,-125,-8,1);rope(z,139,-70,170,-14,1);
    rail(z);cabin(z,r);bench(z);hull(z,r);
    for(const [x,y] of lamps)light(z,x,y);
    return z.canvas
  }
  function prop(z,t){
    for(let i=0;i<3;i++){
      const a=t*7+i*tau/3,x=-194+7*cos(a),y=20+36*sin(a);
      line(z,edge,-196,18,x-2,y-2,5);line(z,bronze,-195,19,x-1,y-1,3);
      line(z,gold,-194,20,x,y);
      line(z,teal,x,y,x+cos(a),y+4*sin(a),2)
    }
    oval(z,edge,-194,20,6);oval(z,bronze,-194,20,5);oval(z,amber,-195,19,3);oval(z,ivory,-196,18,1)
  }
  function pennant(z,t){
    for(let i=0;i<44;i++){
      const y=round(-90+sin(i*.18-t*4)*i*.08);
      const height=i<30?12:round((44-i)*.85);
      rect(z,wine,19-i,y,1,height);rect(z,red,19-i,y,1,round(height*.64));
      rect(z,i<13?gold:coral,19-i,y,1,1)
    }
    gem(z,11,-85,4,amber);gem(z,11,-85,2,ivory)
  }
  function signal(z,s,t){
    const x=132,y=-49,pulse=call(t);
    // A bell-shaped signal lantern hangs from the inboard bow mast.
    rect(z,edge,x-2,y-11,12,3);rect(z,bronze,x-1,y-10,10);
    line(z,edge,x+7,y-4,x+2,y-10,2);line(z,gold,x+6,y-4,x+2,y-9);
    rect(z,edge,x-1,y-10,3,8);rect(z,gold,x,y-9,1,6);
    rect(z,edge,x-5,y-5,11,13);rect(z,bronze,x-4,y-4,9,11);
    rect(z,jade,x-3,y-3,7,9);
    rect(z,teal,x-2,y-2,5,7);rect(z,mint,x-1,y-2,2,6);
    poly(z,edge,[x-7,y-4,x,y-9,x+7,y-4]);
    line(z,amber,x-5,y-5,x,y-8);rect(z,gold,x-5,y-4,11);
    rect(z,edge,x-6,y+6,13,3);rect(z,amber,x-5,y+6,11);rect(z,mint,x-1,y+9,3);
    if(s.answered){
      const age=calm?.matches?Infinity:t-(s.answeredAt??-10);
      const flare=1-smooth(.12,1.24,age);
      glow(z,x,y,25+24*flare,'#4affd7',.76+.24*flare);
      speck(z,x,y+1,round(3+5*flare),ivory)
    }else glow(z,x,y,16+6*pulse,'#6eefe2',.27+.43*pulse)
  }
  function draw(z,w,h,s){
    const t=calm?.matches?0:s.t;
    z.save();
    backdrop(z,w,h,s,t);
    z.translate(round(w/2-s.cam),round(h*.72));
    if(!airship)airship=build();
    z.drawImage(airship,-mid,-top);
    prop(z,t);pennant(z,t);
    if(s.firstFlight)signal(z,s,t);
    for(let i=0;i<10;i++){
      const k=(i*.1+.47*t)%1,x=-102-k*(33+4*k)+sin(k*6)*4,y=-80-k*36;
      z.globalAlpha=.42*(1-k);
      oval(z,'#ffe6ce',x,y,round(2+k*6),round(2+k*3))
    }
    z.globalAlpha=1;
    for(const x of [-103,-45])glow(z,x,-25,32,'#ff7121',.46+.05*sin(t*2+x),34);
    for(const [x,y] of lamps)glow(z,x,y,21,'#ff8029',.6+.09*sin(t*3+x),27);
    for(let i=0;i<10;i++)glow(z,-140+i*30,24,16,'#ff7d26',.38+.11*sin(t*1.7+i));
    glow(z,0,-196,43,'#4affd7',.68+.12*sin(t*2));glow(z,0,29,28,'#4affd7',.5+.12*sin(t*2));
    glow(z,174,-4,15,'#4affd7',.57);
    glow(z,-74,-29,16,'#ff8a21',.46);
    z.restore()
  }
  function foreground(z,w,h,s){
    if(calm?.matches)return;
    z.save();
    for(let j=0;j<20;j++){
      const f=(s.t*(.12+.02*(j%4))+j*.608)%1;
      const x=round(w-(w+64)*f),y=round(h*(.46+sin(j*2.8)*.4)+7*sin(j+s.t));
      z.globalAlpha=.25+.3*sin(f*PI);
      rect(z,j%4?'#fff4d2':'#ffda72',x,y,j%3?1:7);
      if(j%4===0)glow(z,x,y,5,'#ffbe68',.72)
    }
    z.restore()
  }
  return {draw,foreground,landfall}
})();
