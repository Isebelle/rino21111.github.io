'use strict';
// The Sanctuary. One continuous stage on a drifting shelf of rock. All
// architecture is painted once. The sky and smaller islands move in depth.
window.sanctuaryArt=(()=>{
  const inkstone='#17172c',night='#29233b',umber='#4a2b3c',plum='#663944',
    wood='#95503b',copper='#d7793e',honey='#ffa74a',gold='#ffda79',cream='#fff6ce',
    jade='#266363',teal='#40aaa1',mint='#8dffdf',blue='#6bdafa';
  const sides=[-1,1],cache=new Map();
  const still=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  function plate(key,w,h,ox,oy,bake){
    let a=cache.get(key);
    if(!a){
      const z=sheet(w,h);
      z.translate(ox,oy);
      bake(z,randomSeed(7331+key*3709));
      a=z.canvas;cache.set(key,a)
    }
    return a
  }
  function jewel(z,x,y,r,col){
    poly(z,col,[x-r,y,x,y-r,x+r,y,x,y+r+1])
  }
  function lamp(z,x,y){
    rect(z,inkstone,x-4,y-5,9,12);rect(z,wood,x-3,y-4,7,9);
    rect(z,honey,x-2,y-4,5,8);rect(z,cream,x-1,y-3,3,6);
    rect(z,night,x-5,y-6,11,2);rect(z,copper,x-4,y-6,9);
    rect(z,gold,x-2,y+4,5);rect(z,copper,x-2,y+6,5);rect(z,gold,x,y+8)
  }
  function lampPower(life,n=0){
    if(!life)return 1;
    return life.poor?0:(.63+.4*n)*(life.bright?1.24:1)
  }
  function light(c,x,y,t,n,power=1){
    // Each lamp is part of a cached plate. Paint just the smoked glass so
    // the original chains and brass fittings can stay in place.
    if(!power){
      rect(c,'#352837',x-2,y-4,5,8);
      rect(c,'#62536b',x-1,y-3,3,6);
      rect(c,'#aba2a2',x+1,y-3,1,3);
      return
    }
    glow(c,x,y,23,'#ff772a',power*(.48+n*.22+.07*sin(4*t+x*.03)),27);
    glow(c,x,y,10,'#ffb54c',.64*power)
  }
  function cable(z,x,y,u,v,sag,color){
    let last=y;
    for(let i=1;i<=14;i++){
      const a=i/14,h=lerp(y,v,a)+4*a*(1-a)*sag;
      line(z,color,lerp(x,u,(i-1)/14),last,lerp(x,u,a),h);last=h
    }
  }
  // Build clouds from overlapping lobes. Different heights of scalloped
  // edges give the upper, sunlit surface depth above the violet shadows.
  function cloud(z,r,id){
    const bank=id>=3,span=bank?480:300;
    const palettes=[
      ['#b679a3','#ef929d','#ffc3a9','#ffebc9'],
      ['#ca89aa','#fbada5','#ffd39e','#fff1c5'],
      ['#966c9d','#cf88ac','#ffad96','#ffe4af'],
      ['#706599','#b37da4','#eea0a8','#ffd0a7'],
      ['#525589','#836aa0','#c489ad','#ffb6ac'],
      ['#413f79','#65588d','#9571a1','#d695b6']
    ];
    const cols=palettes[id],lobes=[];
    for(let j=0;j<(bank?69:28);j++){
      const x=r(0,span),h=bank?r(18,55):r(1,31)*sin(x/span*PI);
      lobes.push([x,h+r(-5,6),h*(bank?r(.43,1.18):1.36),h*.86])
    }
    const mist=gradientNoise(r,72),puff=gradientNoise(r,36);
    function profile(x,layer){
      let top=bank?7:0;
      for(const [u,y,radius,h] of lobes){
        const dx=x-u+layer*2,f=(bank?dx-span*round(dx/span):dx)/radius;
        if(abs(f)<1)top=Math.max(top,y*.52+h*Math.sqrt(1-f*f)-layer*(.11*h+3+2*sin(x*tau*9/span+u)))
      }
      return round(top+(bank?1.6*mist(x*72/span+layer)+2.4*puff(x*36/span):0))
    }
    for(let x=0;x<span;x++){
      const high=profile(x,0);if(high<1)continue;
      const foot=bank?110:round(sin(x/19)+2);
      rect(z,cols[3],x,83-high,1,high+foot);
      for(let i=1;i<4;i++){
        const h=profile(x,i);
        if(h>0)rect(z,cols[3-i],x,83-h,1,h+foot)
      }
    }
    if(bank){
      for(let j=0;j<57;j++){
        const x=round(r(12,span-12)),y=83-profile(x,0)+round(r(3,17));
        const w=round(r(2,11)),h=round(r(2,5)),k=1+j%2;
        oval(z,cols[k+1],x,y,w,h);
        oval(z,cols[k],x-1,y+2,w,h);
        rect(z,cols[k-1],x-2,y+4,w);
      }
      rect(z,vertical(z,85,172,[[0,'#23285800'],[1,'#18173588']]),0,85,span,108)
    }
    for(let j=0;j<(bank?212:105);j++){
      const x=round(r(8,span-16)),y=round(r(bank?42:70,bank?116:89)),w=round(r(1,16));
      if(!bank&&y<84&&profile(x,0)<84-y)continue;
      rect(z,bank?cols[j%3]+(y>70?'30':'54'):cols[j%3],x,y,w)
    }
  }
  function bank(c,w,cam,t,id,y,speed,parallax,alpha){
    const deep=id>2;
    const tile=plate(id,deep?480:300,deep?193:92,0,0,(z,r)=>cloud(z,r,id));
    const gap=deep?480:534;
    const shift=round(143*id+speed*t-cam*parallax);
    c.globalAlpha=alpha;
    for(let x=shift+floor((-w/2-shift)/gap)*gap;x<w/2;x+=gap){
      c.drawImage(tile,x,y-83)
    }
    c.globalAlpha=1
  }
  function sky(c,w,cam,t,n,cloud){
    const left=-floor(w/2);
    rect(c,vertical(c,-120,334,[
      [0,ink('#23285c','#080c28',n)],[.26,ink('#4759a3','#181e52',n)],
      [.4,ink('#b479ac','#444c94',n)],[.54,ink('#ffaa88','#7e69a3',n)],
      [.68,ink('#ffe6ad','#819acd',n)],[1,'#625382']]),left,-120,w,475);
    const sun=83-round(cam*.095),sy=74+round(18*n);
    for(let j=0;j<83;j++){
      const x=(j*127+900-round(cam*.04))%900-450;
      if(abs(x)>w/2+4)continue;
      const y=j*47%160-100;
      c.globalAlpha=(.32+.23*cos(j+t*1.7))*(1-smooth(5,61,y))*(.76+.24*n);
      if(j%10===0)speck(c,x,y,1,'#d9edff');else rect(c,cream,x,y)
    }
    c.globalAlpha=1;
    bank(c,w,cam,t,0,-16,1.25,.032,.56);
    bank(c,w,cam,t,1,74,1.77,.055,.57);
    glow(c,sun,sy,185,'#ff7744',(.64-.24*n)*(1-cloud),135);
    glow(c,sun,sy,79,'#ffb747',(.79-.28*n)*(1-cloud));
    // The disk and four shafts move together. Keep the bottom of the rays
    // pinned to the path while the sun sinks, using just two shared plates.
    c.globalAlpha=1-.89*cloud;
    c.drawImage(plate(38,100,54,48,24,z=>{
      oval(z,cream,0,0,23);oval(z,'#fffef2',-1,-1,21);
      for(let j=0;j<6;j++)rect(z,'#ffefb6aa',-27+round(sin(j*5)*16),12+j*3,38+round(cos(j*7)*16))
    }),sun-48,sy-24);
    c.globalAlpha=1-cloud;
    c.drawImage(plate(39,460,140,230,0,z=>{
      z.globalAlpha=.06;
      for(const d of [-2,-1,1,2])poly(z,cream,[-3,0,2,0,d*104+21,140,d*104-19,140])
    }),sun-230,sy,460,214-sy);
    bank(c,w,cam,t,2,148,2.5,.10,.57);
    if(cloud){
      c.globalAlpha=cloud;
      rect(c,vertical(c,-48,207,[[0,'#18163396'],[.6,'#33527492'],[1,'#889bb693']]),left,-120,w,475);
      c.globalAlpha=1
    }
  }
  function ruin(z,r,id){
    const big=id%3!==2;
    const stone=id<3?'#895d87':'#4d4774',edge=id<3?'#ec9c93':'#c58289';
    const rock=id<3?'#ac7190':'#65517e',shade=id<3?'#765681':'#37385d';
    const radius=big?round(r(37,57)):24;
    for(let x=-radius;x<=radius;){
      const w=round(r(3,12)),h=round(r(.55,1.23)*(1-abs(x/radius))*radius+5);
      poly(z,shade,[x,-2,x+w,-2,x+w,h*.57,x+3,h,x,h-5]);
      rect(z,rock,x,-1,w,h*.49);rect(z,stone,x,-2,w*.58,h*.72);
      rect(z,edge,x+w-2,0,2,round(h*.43));
      x+=w-1
    }
    for(let i=-radius+2;i<radius-4;i+=6){
      const y=-round(r(1,6));
      oval(z,shade,i,y,6,4);rect(z,edge,i-3,y-4,5);
      if(r()>.43)rect(z,shade,i,y,2,r(8,21))
    }
    function pillar(x,y,w){
      rect(z,stone,x,y,w,-y-5);rect(z,shade,x,y,w*.36,-y-5);
      rect(z,edge,x+w-2,y,2,-y-6);
      for(const h of [y,y+4,-12]){
        rect(z,shade,x-2,h,w+4,3);rect(z,edge,x-1,h,w+2)
      }
      for(let k=y+8;k<-13;k+=5)rect(z,rock,x+1,k,r(2,w-2))
    }
    if(big){
      const y=-round(r(37,59));
      pillar(-22,y+10,9);pillar(5,y+10,9);
      for(let x=-24;x<17;x++){
        const top=y+12-round(Math.sqrt(Math.max(0,400-(x+4)**2)));
        const base=y+13-round(Math.sqrt(Math.max(0,100-(x+4)**2)));
        rect(z,stone,x,top,1,base-top);rect(z,edge,x,top);rect(z,shade,x,base-1,1,2)
      }
      for(const x of [-31,21,30])pillar(x,round(r(y+10,-12)),6);
      rect(z,shade,-7,y-11,7,8);rect(z,edge,-8,y-11,9);
      for(let j=0;j<11;j++){
        const x=round(r(-25,-9));
        rect(z,shade,x,y+1,1,r(1,18))
      }
      jewel(z,-4,y+20,3,cream)
    }else{
      for(const x of [-14,-3,8])pillar(x,round(r(-31,-14)),7)
    }
  }
  const islands=[[-254,93,0],[-57,152,1],[190,80,2],[336,132,0],[572,97,1],
    [-185,146,3],[198,178,4],[427,111,5],[654,170,3],[862,142,4],[1014,99,5]];
  // The Living Anchor is a permanent change to the skyline. Two ribbons of
  // light drift independently high above the island, behind the ancient gates.
  function aurora(c,cam,w,t){
    for(let k=0;k<2;k++){
      const wave=plate(35+k,640,157,0,0,(z,r)=>{
        const noise=gradientNoise(r,64);
        const beam=vertical(z,0,94,[[0,'#ffffff00'],[.50,'#fff7ff18'],[1,k?'#94fff890':'#ffa1e59c']]);
        for(let x=0;x<640;x++){
          const a=tau*x/640;
          const y=round(91+20*sin(2*a+k*5)+10*cos(3*a+k*3)+6*sin(6*a+k*2)+noise(x/10));
          z.globalAlpha=.52+.25*cos(a*4)+r(-.11,.11);
          rect(z,beam,x,0,1,y);
          rect(z,k?'#a4ffe9ab':'#ffabd8af',x,y,1,r(1,4));
          rect(z,k?'#82ffd943':'#ffc0df36',x,y-28+noise(x/5)*10,1,r(9,18))
        }
        z.globalAlpha=1
      });
      const dy=round(-57+k*16+5*sin(t*.29+k)),dx=round(t*(k?4:-2)-cam*(k?.12:.075));
      for(let x=dx+640*floor((-w/2-dx)/640);x<w/2;x+=640)c.drawImage(wave,x,dy)
    }
  }
  const blooms=[[-204,133],[-156,169],[128,69],[165,118],[819,101],[1114,142],[1168,182]];
  function roots(z,r){
    // A tapered stem with alternating leaves. One continuous thread of sap
    // ties every bloom back to the stone under the path.
    function vine(x,y,u,v,endX,endY,size){
      const steps=round(Math.hypot(endX-x,endY-y)*1.52)+22;
      for(let i=0;i<=steps;i++){
        const f=i/steps,m=1-f,px=round(m*m*x+2*m*f*u+f*f*endX),py=round(m*m*y+2*m*f*v+f*f*endY);
        const w=round(1+m*size);
        oval(z,'#182942',px,py,w+1);
        if(i%29===21){
          const s=i%2?1:-1,a=px+s*(w+8),b=py-7;
          poly(z,jade,[px,py,a-s*6,b,a,b-2,a-s*2,b+6,px,py+2]);
          line(z,teal,px,py,a,b-1);line(z,mint,a,b-1,a-s*3,b+1)
        }
      }
      for(let pass=0;pass<3;pass++){
        const col=(size===4||size<3?['#194354','#247177','#49b7a6']:['#155067','#229384','#79ecca'])[pass];
        for(let i=0;i<=steps;i++){
          const f=i/steps,m=1-f,px=round(m*m*x+2*m*f*u+f*f*endX),py=round(m*m*y+2*m*f*v+f*f*endY);
          const w=round(1+m*size);
          if(pass<2)oval(z,col,px,py,pass?round(w*.58):w);
          else rect(z,col,px,py,1+(w>3),1+(w>3))
        }
      }
    }
    for(let j=0;j<7;j++){
      const x=-69+151*j,y=228+round(r(0,6));
      for(const s of sides){
        const u=x+s*round(r(45,98)),v=round(r(249,282));
        vine(x,y,x+s*15,v+16,u,v,4);
        vine(u,v,u+s*26,v-18,u+s*54,v+round(r(25,63)),2);
        vine(u,v,u-s*20,v+30,u+s*12,v+52,1)
      }
    }
    vine(-107,239,-224,229,-204,133,7);
    vine(-188,210,-144,199,-156,169,3);
    vine(134,235,76,132,128,69,6);
    vine(109,140,155,159,165,118,3);
    vine(871,232,781,177,819,101,5);
    vine(870,243,1112,341,1114,142,7);
    vine(1096,225,1119,193,1168,182,3);
    for(const [x,y] of blooms){
      const scale=x===165||x===-156||x===1168?.64:x===819?.84:1;
      z.save();z.translate(x,y);z.scale(scale,scale);z.translate(-x,-y);
      for(let i=-2;i<=2;i++){
        const u=x+i*10,v=y-24+i*i*3;
        poly(z,'#562f67',[x,y+5,u-6,v+9,u,v-5,u+6,v+8,x,y+4]);
        poly(z,'#ce5591',[x,y+3,u-5,v+8,u,v-3,u+5,v+9]);
        poly(z,'#ff99b2',[x,y+2,u-3,v+7,u,v-3,u+2,v+8]);
        line(z,'#ffefbe',u,v-3,u-4,v+6)
      }
      jewel(z,x,y-7,8,plum);jewel(z,x,y-7,6,honey);jewel(z,x,y-7,4,cream);
      for(const s of sides){
        poly(z,jade,[x,y-1,x+6*s,y-4,x+21*s,y-5,x+8*s,y+4,x,y+6]);
        line(z,mint,x,y,x+21*s,y-5)
      }
      z.restore()
    }
  }
  function livingAnchor(c,cam,w,t){
    c.drawImage(plate(37,1496,364,262,0,roots),-262,0);
    for(const [x,y] of blooms){
      if(abs(x-cam)>w*.5+63)continue;
      glow(c,x,y-8,51,'#ff6bb0',.46+.09*sin(t+x));
      glow(c,x,y-9,21,'#ffcf57',.68);
      for(let i=0;i<6;i++){
        const f=(t*.31+i*.176+x+600)%1;
        c.globalAlpha=sin(f*PI);
        speck(c,x+13*sin(i*4+f*5)+9*f,y-7-f*51,1,cream)
      }
      c.globalAlpha=1
    }
    for(let i=0;i<22;i++){
      const x=-122+56*i;
      if(abs(x-cam)>w*.5+40)continue;
      glow(c,x,264+sin(i*2)*10,42,'#10e9bc',.32+.14*sin(t*1.8+i*.87))
    }
  }
  function horizon(c,w,cam,t,n,anchored,cloud=0){
    if(still?.matches)t=0;
    sky(c,w,cam,t,anchored?Math.max(.72,n):n,cloud);
    if(anchored)aurora(c,cam,w,t);
    for(let layer=0;layer<2;layer++){
      for(const [u,y,id] of islands){
        if((id>=3)!==!!layer)continue;
        const x=round(u-cam*(layer?.52:.24));
        if(abs(x)>w/2+88)continue;
        const v=round(y+3*sin(t*.37+u));
        c.globalAlpha=(layer?.86:.56)*(1-.56*cloud);
        c.drawImage(plate(10+id,154,164,77,90,(z,r)=>ruin(z,r,id)),x-77,v-90);
        if(id%3!==2){
          for(const d of [-1,1]){
            const q=x+d*31;
            rect(c,'#b3ddff77',q,v,3,79);rect(c,'#ffecd99b',q,v,1,63);
            for(let i=0;i<8;i++){
              const k=(i/8+t*.38)%1;
              rect(c,'#fff9ecad',q+round(sin(i*3)),v+2+k*69,1,3)
            }
          }
        }
        c.globalAlpha=1
      }
      bank(c,w,cam,t,3+layer,layer?252:212,-2-layer*2,.32+layer*.3,.97)
    }
    bank(c,w,cam,t,5,314,-4.2,.73,.96);
    // Swifts turn in the thermal above the cloud deck.
    if(cloud>.5)return;
    for(let j=0;j<7;j++){
      const x=round((t*11+340)%1050-445+j*10-cam*.13),y=round(64+7*sin(t*.5+j*.4)+abs(j-3)*3);
      const v=round(1.5*sin(t*6+j));
      for(const d of sides)line(c,'#623e69',x,y,x+d*3,y-1+v)
    }
  }
  // Homes on the far side of the shelf. Their roofs sit below the skyline
  // projects. The dark panes in the plate double as storm shutters.
  const eaves=[[-339,137,31],[-206,154,46],[-64,138,38],
    [40,153,29],[156,127,42],[309,141,34]];
  function terrace(z,r){
    const back='#654359',beam='#774758',glint='#ffc178';
    function maple(x,y,s,warm){
      const shades=warm?['#88404c','#b55143','#d8673a','#ed8d49','#ffc864']:
        ['#793853','#964257','#b55251','#d76e42','#fd9c4d'];
      line(z,back,x,211,x-5,y,6);
      for(let i=0;i<8;i++){
        const u=x+round(r(-.77,.77)*s),v=y+round(r(-.5,.4)*s);
        line(z,back,x,188,u,v,3);
        for(let j=0;j<28;j++){
          const a=r(0,tau),radius=(.20+.26*r(0,1))*s;
          const dx=u+round(radius*cos(a)),dy=v+round(.57*radius*sin(a));
          const k=dy<v-3?2:dy<v+3?1:0;
          oval(z,shades[k],dx,dy,7,4);
          rect(z,shades[k+1],dx-5,dy-3,9,2);
          rect(z,shades[k+2],dx+1,dy-4,3,2)
        }
      }
    }
    maple(-282,133,30,false);maple(-121,157,28,true);maple(89,133,30,true);
    maple(251,126,42,false);maple(349,165,22,true);
    for(let k=0;k<eaves.length;k++){
      const [x,y,w]=eaves[k];
      const h=y-round(.7*w);
      rect(z,back,x-w,y,w*2,211-y);
      rect(z,'#9e5856',x-w+3,y+6,2*w-6,207-y);
      for(let u=-w+6;u<w;u+=12)rect(z,beam,x+u,y,3,211-y);
      for(let j=y+28;j<205;j+=18){
        rect(z,back,x-w,j,2*w,4);rect(z,'#d27e59',x-w,j,2*w)
      }
      // A different roofline in each gap between the restored workshops.
      rect(z,beam,x-18,h-9,7,26);rect(z,'#d78a72',x-13,h-9,2,23);
      rect(z,back,x-20,h-11,11,4);rect(z,glint,x-18,h-11,10);
      const tile=k%3===1?'#65425b':k===2?'#795267':'#87465a';
      for(let j=0;j<=y-h;j++){
        const a=round(lerp(w*(k%2?.34:.62),w+5,j/(y-h)));
        rect(z,j%4===1?back:j%4===2?'#a55c5e':tile,x-a,h+j,2*a);
        rect(z,'#efa569',x+a-2,h+j,3);
        if(j%4===2)rect(z,'#c88a70',x-r(5,a),h+j,6)
      }
      rect(z,back,x-w-5,y+1,2*w+10,4);
      rect(z,glint,x-w-5,y,2*w+10);
      if(k===0||k===4){
        const a=x+9,b=h-8;
        poly(z,back,[a-18,y+3,a,b,a+18,y+3]);
        poly(z,'#ae5651',[a-13,y,a,b+7,a+13,y]);
        line(z,glint,a,b,a+18,y+2,2);
        line(z,beam,a-17,y+1,a+16,y+1,2);
        oval(z,beam,a,y-9,7);oval(z,'#ba7961',a,y-9,5);
        rect(z,back,a-5,y-9,11);rect(z,back,a,y-14,1,11)
      }else if(k===2||k===5){
        for(const side of sides){
          const a=x+12*side,b=y-14;
          rect(z,back,a-7,b,14,12);rect(z,'#aa6055',a-5,b+1,10,9);
          rect(z,beam,a-3,b+2,6,7);rect(z,glint,a+1,b+2,1,6);
          poly(z,back,[a-10,b+1,a,b-9,a+10,b+1]);
          line(z,glint,a,b-9,a+10,b+1)
        }
      }
      for(const i of [-1,0,1]){
        const u=x+18*i;
        rect(z,back,u-7,y+8,15,17);
        for(let j=-5;j<=5;j+=4)rect(z,'#8f5159',u+j,y+9,3,14);
        rect(z,'#d1835a',u-8,y+25,17)
      }
    }
    maple(-385,164,17,true);maple(-152,180,33,false);maple(13,180,25,true);
    maple(218,176,26,true);
    z.globalCompositeOperation='source-atop';
    rect(z,vertical(z,144,211,[[0,'#4f345900'],[1,'#462e50bf']]),-411,144,822,67);
    z.globalCompositeOperation='source-over'
  }
  // One new roof behind each row of houses. Draw each guild's contribution
  // separately so changing supply routes cannot multiply the cached skyline.
  const roofs=[
    [-352,53,'#ffb356',21],[-185,47,'#7cf9de',18],[-83,49,'#ffadcc',16],
    [18,41,'#ffda8a',6],[143,52,'#ffe26e',35],[317,56,'#c097ff',21]
  ];
  function guild(z,k){
    const base='#483759',shade='#604665',warm='#cb8066',brass='#f6bd72',stone='#ad8a8b';
    const hue=roofs[k][2];
    function shaft(x,y,w,face,lip){
      rect(z,base,x-w,y,w*2+1,100-y);
      rect(z,face,x-w+2,y+3,w*2-3,97-y);
      if(w>2)rect(z,shade,x-w+2,y+3,w-2,97-y);
      rect(z,lip,x+w-2,y+2,1,98-y);
      for(let h=y;h<98;h+=17){
        rect(z,base,x-w-2,h,w*2+5,4);rect(z,lip,x-w-2,h,w*2+5)
      }
    }
    switch(k){
      case 0: // A green copper bell turret built by Bellwake's founders.
        shaft(0,26,13,'#4e7479','#8cb3a1');
        for(const s of sides)shaft(s*10,10,2,'#377176',brass);
        poly(z,base,[-18,13,0,-6,18,13]);
        poly(z,'#3d8883',[-14,10,0,-3,14,10]);
        line(z,'#9bdbb1',0,-3,12,8);rect(z,brass,-16,11,33);
        line(z,base,0,11,0,18,2);oval(z,brass,0,20,5,6);
        rect(z,warm,-5,20,11,5);rect(z,brass,-7,23,15,2);rect(z,brass,-1,25,3,3);
        break;
      case 1: // Mournfen's mill, pierced by a tide arch.
        shaft(0,24,13,'#497582','#88b3ac');
        oval(z,base,0,18,13);oval(z,'#538d90',0,18,11);
        oval(z,base,0,18,8);rect(z,base,-8,18,17,13);
        rect(z,'#92c4b8',-14,26,29,2);
        rect(z,'#b0e6e0',-1,16,3,13);
        for(const s of sides)shaft(16*s,29,3,'#548284','#87bbae');
        break;
      case 2: // The Choir's pale ribs grow round a pearl.
        shaft(0,27,9,'#8f7392','#d79f99');
        for(const s of sides)for(let j=0;j<3;j++){
          const u=(16+j*4)*s,y=j*8;
          poly(z,base,[0,39+y,u,y,u-4*s,18+y,0,50+y]);
          line(z,'#e7b9b5',u,y,0,39+y,2);
          line(z,'#b57e9a',u-3*s,y+9,0,40+y)
        }
        oval(z,'#9c6788',0,16,7,12);oval(z,'#f6afc5',0,15,5,9);
        line(z,'#fff5dc',1,10,2,17);break;
      case 3: // A sun gate and long red standards from Highcairn.
        for(const s of sides){
          shaft(9*s,12,4,'#ad8580','#edc788');
          rect(z,'#993451',9*s-2,18,5,35);
          rect(z,brass,9*s,20,1,21)
        }
        rect(z,shade,-17,10,35,6);rect(z,brass,-17,10,35,2);
        oval(z,base,0,6,8);oval(z,brass,0,6,6);oval(z,'#cd6955',0,6,4);
        for(const s of sides)line(z,brass,7*s,6,15*s,3,2);
        break;
      case 4: // The boatmen's straw watch hut, with crossed boathooks.
        for(const s of sides){
          shaft(6*s,24,2,shade,stone);
          line(z,base,s*11,2,-s*11,28,2);line(z,brass,s*11,1,-s*11,27)
        }
        shaft(0,40,11,shade,stone);
        poly(z,base,[-22,27,0,8,22,27]);
        poly(z,'#be7751',[-19,25,0,10,19,25]);
        for(let i=-4;i<5;i++)line(z,brass,i,14,i*4,26);
        rect(z,brass,-19,28,39);rect(z,base,-1,28,2,7);jewel(z,0,35,4,hue);
        break;
      case 5: // Hushwell's crescent with a single suspended echo lantern.
        for(const s of sides)shaft(s*11,18,4,'#6a5e8b','#aa8bc4');
        for(let j=0;j<=30;j++){
          const a=PI*(j/30-1);
          const x=round(15*cos(a)),y=round(18+15*sin(a));
          rect(z,base,x-3,y-3,7,6);rect(z,'#bb90bb',x-2,y-2,5,2)
        }
        line(z,base,0,4,0,19);jewel(z,0,21,5,brass);jewel(z,0,21,3,hue);
        break
    }
  }
  function skyline(c,sx,w,t,n,v){
    for(let k=0;k<roofs.length;k++){
      const [x,y,hue,tip]=roofs[k];
      if(!(v.links&(2<<k))||abs(x+sx)>w/2+32)continue;
      c.drawImage(plate(80+k,60,110,30,8,z=>guild(z,k)),x-30,y-8);
      if(k===1){
        for(let j=0;j<4;j++){
          const a=t*.27+PI*.5*j,u=cos(a),b=sin(a);
          line(c,'#483759',x,y+18,x+21*u,y+18+21*b,2);
          line(c,'#80bdb2',x+9*u-b,y+18+9*b+u,x+20*u-3*b,y+18+20*b+3*u,3)
        }
        oval(c,'#483759',x,y+18,3);oval(c,hue,x,y+18,1)
      }
      if(!v.poor&&!v.alarm)glow(c,x,y+tip,18,hue,.3+.22*n+.06*sin(t*2+k))
    }
  }
  function neighbourhood(c,w,cam,t,n,g,alarm,low,life){
    const sx=round((470-cam)*.84);
    c.save();c.translate(sx,0);
    if(life?.links){
      c.globalAlpha=.78-.09*n;
      skyline(c,sx,w,t,n,life)
    }
    c.globalAlpha=.76-.12*n;
    c.drawImage(plate(41,822,158,411,-56,terrace),-411,56);
    if(!alarm){
      const supplied=life?life.links:(g.realm?.links||0)&~(g.realm?.starved||0);
      const hour=life?.hour??19;
      const meal=hour>=6&&hour<9||hour>=12&&hour<14||hour>=17&&hour<21;
      for(let k=0;k<eaves.length;k++){
        const [x,y,span]=eaves[k];
        if(abs(sx+x)>w*.5+96)continue;
        const linked=supplied&(2<<k);
        const asleep=hour<5.2+k*.39||hour>21.6+k*.42;
        if(!low&&(!asleep||life?.festival)&&(k%2===0||linked||life?.plenty&&meal))
          villageArt.smoke(c,x-14,y-round(.7*span)-11,t+.96*k,.6,life?.scarce?.21:meal?.6:.37);
        for(let j=-1;j<=1;j++){
          if(low?(k%2||j):asleep&&!life?.festival?(!linked||j):j===(k%2?-1:1)&&!linked&&!life?.bright)continue;
          const u=x+j*18,v=y+10,angle=1.6*t+k*5+j*2;
          rect(c,'#ff9f4f',u-5,v,11,13);
          rect(c,'#ffe58d',u-4,v+2,9,10);
          // Brief silhouettes pass behind the crossbars at supper.
          if(!j&&!low&&(meal||life?.festival)){
            const q=sin(t*.64+k*1.93);
            if(abs(q)<.77){
              const a=u+round(4*q);
              oval(c,umber,a,v+5,2);
              rect(c,umber,a-2,v+7,5,6)
            }
          }
          rect(c,'#945051',u,v,1,13);rect(c,'#945051',u-5,v+5,11);
          glow(c,u,v+5,19,'#ff8a26',life&&low?.13:.36+.22*n+.07*sin(angle)+(life?.bright?.12:0))
        }
      }
    }
    c.restore()
  }
  // Jagged slate, orange turf and long trailing roots. Build it as a single
  // sheet to leave only the little streams and floating shards live.
  function shelf(z,r){
    const a=-125,b=907;
    for(let row=0;row<2;row++){
      for(let x=a;x<b;){
        const w=round(r(6,26)),edge=Math.min(1,(x-a+8)/67,(b-x+8)/60);
        const h=round(17+edge*(r(12,46)+sin(x*.045)*12+sin(x*.15)*5)*(row?.64:1.12));
        const k=row?1:0;
        const hues=['#181931','#28223d','#392747','#54374d','#775062'];
        const d=round(r(-4,4));
        poly(z,hues[k],[x,216,x+w,216,x+w+d,212+h*.67,x+w*.5+d,218+h,x+d,213+h*.6]);
        poly(z,hues[k+1],[x+1,217,x+w*.67,217,x+w*.55+d,215+h,x+1+d,211+h*.6]);
        poly(z,hues[k+2],[x+w*.7,222,x+w-2,222,x+w-1+d,212+h*.67,x+w*.55+d,217+h]);
        line(z,hues[k+3],x+w-2,224,x+w+d-1,212+h*.67);
        for(let i=0;i<w*.4;i++)rect(z,hues[k+r(1,4)|0],x+r(1,w-1),221+r(0,h*.44),1,r(2,8));
        x+=w-1
      }
    }
    rect(z,inkstone,a,207,b-a,23);
    for(let x=a;x<b;){
      const w=round(r(5,16)),h=round(r(5,13));
      rect(z,night,x,225,w,h);
      rect(z,r()<.55?'#69414a':'#553348',x+1,225,w-2,h-1);
      rect(z,wood,x+1,226,w-2,3);
      rect(z,copper,x+2,226,w-4);
      x+=w
    }
    for(let x=a;x<b;x++){
      const y=round(206+2*sin(x*.14)+r(-1,2));
      rect(z,umber,x,y,1,221-y);rect(z,wood,x,y,1,7);rect(z,copper,x,y,1,2);
      const h=r(2,8);
      rect(z,r()<.5?'#f1a840':'#b76830',x,y-h,1,h);
      if(r()<.17)rect(z,'#ffdd6e',x,y-h,2,2);
      rect(z,'#683344',x,214,1,12)
    }
    for(let y=212;y<225;y+=3)for(let x=a;x<b;){
      const w=round(r(4,17));
      rect(z,y<216?'#bd704a':y<220?'#9c5545':'#61374b',x,y,w-1,2);
      rect(z,y<216?'#e49a52':'#985342',x+1,y,r(1,w-2));x+=w
    }
    for(let j=0;j<190;j++){
      const x=round(r(a,b)),y=round(r(221,227)),height=round(r(3,13)+11*cos(x*.1)**4);
      for(let i=0;i<height;i++){
        const u=x+round(1.5*sin(i*.55));
        rect(z,'#162633',u,y+i,1,2);
        if(i%3===0){
          const v=u+(i%2?1:-2);
          rect(z,'#1c3539',v,y+i,3,3);rect(z,i<6?'#ac803c':'#427566',v,y+i,3);
          if(i>8&&r()<.17)rect(z,teal,v+1,y+i,2,2)
        }
      }
    }
    for(let i=0;i<580;i++){
      const x=r(a,b),y=r(220,226),h=r(1,5);
      rect(z,r()<.5?'#98632f':'#67432d',x,y-h,2,h);
      rect(z,r()<.4?'#fdc24d':'#c17f34',x,y-h,2)
    }
    // Windward lip and the moss tumbling over it.
    poly(z,night,[-142,210,-124,207,-113,231,-105,253,-128,238,-134,223]);
    poly(z,'#462c48',[-140,211,-124,207,-120,226,-126,238,-132,221]);
    for(let j=0;j<19;j++){
      const x=-143+j,y=210-round(j*.38)+round(r(-2,2));
      rect(z,wood,x,y,1,214-y);
      rect(z,honey,x,y,2,2);
      const drop=j%3===0?r(12,26):r(4,11);
      for(let i=0;i<drop;i++){
        const u=x+round(2*sin(i*.44));
        rect(z,i>4?jade:'#95642e',u,y+i,2,2);
        if(i%4===0)rect(z,i>9?teal:'#e5a64b',u-1,y+i,3)
      }
    }
    for(let j=0;j<24;j++){
      const x=round(r(a,b)),y=round(r(195,203));
      rect(z,jade,x,y,1,209-y);
      speck(z,x,y,1,j%3?'#ffd5d5':'#c196ff');rect(z,gold,x,y)
    }
    for(let x of [-92,12,159,339,517,645,824]){
      const h=round(r(26,50));
      for(let y=231;y<222+h;y+=4){
        rect(z,inkstone,x-2,y,4,5);rect(z,'#846076',x-1,y+1,1,3)
      }
      jewel(z,x,224+h,7,inkstone);jewel(z,x,224+h,5,copper);
      jewel(z,x,224+h,4,'#166d81');jewel(z,x,224+h,2,mint)
    }
  }
  function waterfalls(c,t,w,cam){
    for(const x of [-52,387,754]){
      if(abs(x-cam)>w*.5+35)continue;
      glow(c,x,249,28,'#148dd6',.52,53);
      for(let j=0;j<9;j++){
        const u=x+j-4,v=224+abs(j-4);
        rect(c,j%3?'#4298d3a6':'#8eecdce0',u,v,1,345-v);
        for(let k=0;k<3;k++){
          const q=(j*1.378+t*(1.1+.06*j)+k)%3;
          rect(c,'#ccffffc2',u,v+q*40,1,2+j%4)
        }
      }
      oval(c,'#78dbe1',x,226,6,2);rect(c,'#dffffe',x-5,225,10);
      glow(c,x,227,17,'#63fffa',.58,11)
    }
  }
  function tree(z,r,pink){
    const leaves=pink?['#58304b','#a33557','#dd4a66','#f88177','#ffc992']:
      ['#51283f','#8b3634','#bb4628','#eb7629','#ffbd44'];
    const limbs=(x,y,u,v,w)=>{
      line(z,inkstone,x,y,u,v,w);line(z,'#523048',x+1,y,u+1,v,w*.7);line(z,wood,x+1,y,u+1,v)
    };
    limbs(-5,-11,-13,-55,12);limbs(-13,-55,6,-88,10);limbs(6,-88,4,-118,6);
    for(const s of sides){
      limbs(-3,-24,s*17,-5,6);
      limbs(-6,-43,s*27,-72,6);
      limbs(s*27,-72,s*35,-95,5);
      limbs(4,-76,s*38,-108,4);
      limbs(4,-70,s*44,-85,3)
    }
    for(const [cx,cy,s] of [[-35,-75,20],[27,-86,19],[-42,-100,27],[10,-103,30],[46,-109,17],[-13,-123,28],[12,-137,14]]){
      for(let j=0;j<48;j++){
        const a=r(-1,1),v=r(-1,1)*Math.sqrt(1-a*a);
        const x=cx+round(a*s),y=cy+round(v*s*.58);
        const k=v+a*.23<-.2?2:v<.29?1:0;
        oval(z,leaves[k],x,y,r(5,10),r(3,7));
        for(let i=0;i<10;i++)rect(z,leaves[k+1+(i%3===0?1:0)],x+r(-6,5),y+r(-7,-1),r(2,5),r(1,4))
      }
      for(let j=0;j<20;j++)rect(z,leaves[3],cx+r(-s,s),cy+r(-s*.7,s*.8),2,1)
    }
  }
  function flowers(z,r){
    for(let j=0;j<13;j++){
      const x=-22+round(r(-3,3))+j*4,y=-round(r(16,38));
      line(z,jade,x,-3,x,y,2);line(z,'#75ad54',x,-9,x,y);
      const petals=['#ffa745','#f8a4ad','#a880ed','#ffe4cb'][j%4];
      for(const s of sides){
        line(z,'#417a4a',x,-14,x+6*s,-19,3);line(z,'#91c054',x,-14,x+6*s,-19);
        oval(z,petals,x+2*s,y,2);oval(z,petals,x,y+2*s,2)
      }
      oval(z,wood,x,y,2);rect(z,gold,x-1,y-1,2,2)
    }
    rect(z,inkstone,-26,-12,53,12);rect(z,wood,-25,-11,51,9);
    rect(z,copper,-26,-12,53,2);rect(z,honey,-24,-12,47);
    for(let j=-21;j<=21;j+=7){rect(z,umber,j,-10,1,8);rect(z,copper,j+1,-10,2,7)}
  }
  function sparks(c,t,w,cam,h){
    if(h.garden&&abs(87-cam)<w*.5+83){
      for(let j=0;j<21;j++){
        const f=(t*.127+j*.137)%1,x=round(16+j*51%99+f*41+8*sin(16*f+j));
        const y=round(87+f*120+8*sin(j*3+f*18));
        c.globalAlpha=sin(f*PI);
        rect(c,j%3?'#ffa098':'#ffe3be',x,y,2,1+round(.6*cos(f*23+j)))
      }
    }
    for(let j=0;j<120;j++){
      const x=round(-348+j*941%1785+8*sin(.6*t+j)),y=round(148+j*177%174-10*sin(t+j));
      if(abs(x-cam)>w*.5+13)continue;
      const p=.5+.5*cos(t*(.9+j%3*.3)+j*1.8);
      c.globalAlpha=p*(h.claims?.96:.61);
      if(y>229&&j%4===0){
        jewel(c,x,y,2,blue);glow(c,x,y,10,'#35ccff',.62)
      }else rect(c,y>218?mint:cream,x,y,1,2)
    }
    c.globalAlpha=1
  }
  // The keeper's roof still has its missing slates and the old pennant
  // has come down. Save the cold shell once. Windows and lamp are live.
  function weatheredLodge(z,r){
    drawLodge(z,0,0,0,0);
    z.globalCompositeOperation='destination-out';
    rect(z,night,-22,-121,43,29);
    z.globalCompositeOperation='source-atop';
    rect(z,'#2023464b',-64,-120,128,122);
    z.globalCompositeOperation='source-over';
    for(const [x,y,w] of [[-24,-70,10],[-31,-65,15],[-34,-60,8],[-40,-50,11]]){
      rect(z,inkstone,x,y,w,5);rect(z,night,x,y,w-2,2);
      rect(z,plum,x+1,y+3,w-4);rect(z,'#bd8b73',x+w-4,y,3)
    }
    for(const [x,y,u,v] of [[-33,-64,-12,-69],[-32,-61,-16,-60],[-50,-46,-29,-50],[-55,-11,-42,-33]]){
      line(z,inkstone,x-1,y-1,u-1,v-1,5);
      line(z,'#754044',x,y,u,v,3);line(z,'#b66b53',x,y,u,v);
      rect(z,night,x+2,y+1);rect(z,'#dec09c',u-1,v+1)
    }
    // A torn piece of the blue roof tarp now covers the empty log rack.
    poly(z,inkstone,[-62,-7,-55,-17,-39,-17,-34,-8,-34,0,-62,0]);
    poly(z,'#36415b',[-61,-7,-54,-16,-40,-16,-35,-8,-35,-2,-61,-1]);
    for(let i=0;i<4;i++){
      const x=-54+4*i;
      line(z,'#586877',x,-16,x-6+i*3,-6,2);
      rect(z,'#6c8998',x,-16,3)
    }
    line(z,night,-60,-6,-36,-8,2);line(z,'#98745d',-60,-6,-36,-8);
    for(let i=0;i<25;i++){
      const x=r(-61,-36),y=r(-5,-1);
      rect(z,i%2?'#495366':night,x,y,2)
    }
    for(const [x,y,w,h] of [[-43,-27,13,12],[7,-59,11,11],[8,-26,9,8],[33,-24,5,7]]){
      rect(z,'#29253b',x,y,w,h);
      rect(z,'#454660',x+1,y+1,w-2,h-2);
      rect(z,'#8291a3',x+1,y+1,1,3);
      if(w>5){
        rect(z,night,x+floor(w/2),y,1,h);rect(z,night,x,y+floor(h/2),w)
      }
    }
    poly(z,night,[7,-59,12,-64,17,-59]);
    rect(z,'#633d3b',11,-23,3,4);rect(z,'#bd6843',12,-22)
  }
  function oldLodge(c,t,heat){
    c.save();c.translate(-12,214);
    villageArt.smoke(c,-25,-91,t+.45,.93,.88*heat);
    c.drawImage(plate(42,128,124,64,121,weatheredLodge),-64,-121);
    if(heat>0){
      c.globalAlpha=heat;
      for(const [x,y,w,h] of [[-43,-27,13,12],[7,-59,11,11],[8,-26,9,8]]){
        rect(c,'#ef6929',x,y,w,h);rect(c,'#ffce51',x+1,y+2,w-2,h-2);
        rect(c,'#fff9af',x+1,y+3,w-2,h-5);
        rect(c,umber,x+floor(w/2),y,1,h);rect(c,umber,x,y+floor(h/2),w);
        glow(c,x+floor(w/2),y+5,31,'#ff751b',.62+.08*sin(5*t+x))
      }
      rect(c,honey,33,-24,5,7);rect(c,cream,34,-23,3,5);
      glow(c,35,-21,25,'#ff922d',.71+.11*sin(6*t));
      glow(c,20,-1,50,'#ff7e1b',.58,13)
    }
    c.restore()
  }
  // An air merchant's lateen-rigged skiff and its stitched lifting sail.
  // Rigging attached to the quay is drawn separately as the ship heaves.
  function airship(z,r){
    for(const s of sides){
      line(z,umber,s*57,-83,s*44,-15,2);line(z,gold,s*57,-83,s*44,-15);
      line(z,umber,s*49,-76,s*13,-16);
      line(z,umber,s*29,-69,s*39,-19);
      line(z,night,s*22,-78,s*18,-14,2);line(z,copper,s*22,-78,s*18,-14);
      cable(z,s*51,-73,s*22,-65,11,wood);
      for(let i=0;i<5;i++)rect(z,gold,s*(26+i*5),-64+7*sin(i*.73)-i*2,2,2)
    }
    // Split tail fins catch the last of the light.
    for(const s of sides){
      const q=-104+s*25;
      poly(z,night,[-48,-104,-87,q,-102,q+10*s,-91,-104]);
      poly(z,'#9d3946',[-49,-104,-87,q+2*s,-99,q+7*s,-89,-104]);
      line(z,gold,-86,q,-99,q+7*s);line(z,honey,-60,-106,-97,q+6*s);
      line(z,copper,-62,-104,-92,-104+s*12)
    }
    // Sewn ribs follow ellipses across the inflated canopy.
    const stripe=['#ffebac','#f6b662','#eb7040','#bf3e41','#7c293f','#47243d'];
    const silk=['#b8efcf','#62c1b3','#398b90','#275571','#263c57','#27213a'];
    for(let j=-46;j<=46;j++){
      const w=round(83*Math.sqrt(1-(j/46.5)**2)),y=j-104;
      rect(z,night,-w-2,y,2*w+5,2);
      for(let i=0;i<11;i++){
        const a=round(w*sin(PI*(i/11-.5))),b=round(w*sin(PI*((i+1)/11-.5)));
        const tone=i===5||i===1||i===9?silk:stripe;
        const k=clamp(floor((j+42)/19+(i%2)*.42+abs(i-6)*.09),0,5);
        rect(z,tone[k],a,y,b-a);
        if(b-a>4)rect(z,tone[Math.max(0,k-1)],a+1,y,2);
        rect(z,umber,a,y);
        if(j>-32&&j<28&&i%2===0)rect(z,copper,a+1,y)
      }
      if(abs(j)===45)rect(z,gold,-w,y,2*w);
      if(j===-3||j===2)rect(z,gold,-w,y,2*w);
      if(j>-3&&j<2)rect(z,wood,-w,y,2*w)
    }
    for(let s of sides){
      for(const x of [29,50,67]){
        const u=s*x,y=-104;
        jewel(z,u,y,5,umber);jewel(z,u,y,4,honey);jewel(z,u,y,2,cream)
      }
      const a=s*73,b=s*49;
      cable(z,a,-98,b,-77,7,umber);cable(z,b,-77,0,-68,10,gold);
      for(const x of [22,48,73]){
        const y=x===73?-95:x===48?-77:-66;
        jewel(z,s*x,y,4,night);jewel(z,s*x,y,3,copper);rect(z,gold,s*x-1,y-1,2,2)
      }
      line(z,night,80*s,-103,94*s,-103,3);line(z,gold,80*s,-103,94*s,-103)
    }
    for(const [rad,col] of [[21,umber],[19,gold],[17,copper],[15,night],[13,'#17405c']])oval(z,col,0,-104,rad);
    for(let j=0;j<8;j++){
      const a=PI*j/4,d=j%2?9:16,u=sin(a)*d,v=-104+cos(a)*d;
      poly(z,j%2?honey:gold,[u,v,-4*cos(a),-104+4*sin(a),0,-104,4*cos(a),-104-4*sin(a)])
    }
    jewel(z,0,-104,6,inkstone);jewel(z,0,-104,4,mint);jewel(z,0,-104,2,cream);
    // Cabin, wheelhouse, planked hull and a gilded wing at the prow.
    rect(z,inkstone,-40,-42,38,28);rect(z,wood,-38,-40,33,22);
    poly(z,night,[-48,-38,-35,-51,-9,-51,3,-38]);
    poly(z,jade,[-44,-39,-34,-49,-11,-49,-2,-39]);
    for(let i=0;i<5;i++)line(z,teal,-34+i*6,-49,-41+i*9,-40);
    rect(z,gold,-44,-40,44,2);rect(z,inkstone,-44,-38,43,2);
    for(let x=-36;x<-6;x+=9){
      rect(z,umber,x,-35,8,12);rect(z,honey,x+1,-34,6,10);rect(z,cream,x+2,-33,4,8);
      rect(z,copper,x,-29,8)
    }
    for(const x of [-52,-40,-12,8,24,39,53]){
      rect(z,inkstone,x,-26,4,13);rect(z,copper,x,-26,2,12);rect(z,gold,x,-27,3,2)
    }
    rect(z,night,-53,-25,108,3);rect(z,honey,-51,-25,105);
    poly(z,inkstone,[-67,-23,-39,-17,42,-17,72,-33,55,-4,33,3,-34,3,-51,-5]);
    for(let y=-15;y<=0;y++){
      const w=round(37+24*Math.sqrt(-y/16));
      rect(z,y%4?y<-6?wood:umber:plum,-w,y,2*w+1);
      rect(z,copper,-w+1,y,3);rect(z,honey,w-4,y,3)
    }
    rect(z,gold,-56,-17,111);rect(z,copper,-54,-16,107);
    for(let i=-4;i<=4;i++){
      const x=i*10;
      oval(z,night,x,-9,4);oval(z,copper,x,-9,3);oval(z,gold,x,-9,2);rect(z,cream,x,-10)
    }
    for(let i=0;i<3;i++){
      const x=75-i*5,y=-34+i*8;
      poly(z,copper,[45,-16,x,y,x-4,y+9,45,-7]);line(z,gold,46,-15+i*3,x,y)
    }
    jewel(z,49,-14,7,night);jewel(z,49,-14,5,gold);jewel(z,49,-14,3,teal);
    for(const s of sides)lamp(z,s*46,-31);
    rect(z,copper,-60,-12,9,3);
    for(let i=0;i<24;i++)rect(z,r()<.5?honey:plum,r(-35,36),r(-5,0),r(2,5))
  }
  // A hull still sealed with tar. Staggered thread on each patch follows
  // the curve of a different rib. The wheelhouse stays dark until lift.
  function patchedShip(z,r){
    airship(z,r);
    z.globalCompositeOperation='source-atop';
    rect(z,'#21284766',-111,-159,222,170);
    z.globalCompositeOperation='source-over';
    for(const [x,y,w,h,slant] of [[-56,-106,18,17,-4],[23,-134,20,15,3],[51,-97,14,11,4]]){
      for(let i=0;i<w;i++){
        const a=x+i,b=y+round(i*slant/w);
        rect(z,inkstone,a,b-1,1,h+3);
        if(i&&i<w-1){
          rect(z,i%6?'#6b524e':'#765e58',a,b,1,h+1);rect(z,'#b78c70',a,b);
          if(i%3===1){
            line(z,'#d2b696',a,b-2,a-1,b+2);
            line(z,'#b28c6b',a,b+h-2,a-1,b+h+2)
          }
        }
      }
      for(let j=3;j<h;j+=4)for(const i of [0,w])rect(z,'#e0b07c',x+i-2,y+j+(i?slant:0),4)
    }
    // Two haul ropes and an empty eyelet where the gilded trim split.
    cable(z,-74,-95,-17,-90,21,inkstone);cable(z,-74,-96,-17,-91,21,'#a76343');
    line(z,inkstone,20,-19,34,-8,3);line(z,wood,20,-19,34,-8);
    oval(z,inkstone,31,-9,3);oval(z,'#68505a',31,-9,2);
    for(let x=-36;x<-6;x+=9){
      rect(z,night,x+1,-34,6,10);rect(z,'#5e6680',x+2,-33,1,3);rect(z,umber,x,-29,8)
    }
    for(let i=-4;i<=4;i++)oval(z,night,10*i,-9,2);
    for(const s of sides)light(z,s*46,-31,0,0,0)
  }
  function pier(z,r,broken=false){
    for(let j=0;j<5;j++){
      const x=10+j*42;
      if(broken&&j===3){
        // The stanchion has snapped off just above the walking boards.
        const y=-17;
        for(let u=-5;u<=5;u++){
          const v=y+floor(r(-4,4));
          rect(z,inkstone,x+u,v,1,23-v);rect(z,plum,x+u,v+2,1,18-v);
          rect(z,'#c4845a',x+u,v+1,1,3)
        }
        line(z,inkstone,x-3,11,x-20,26,5);line(z,wood,x-2,12,x-19,27,2);
        rect(z,inkstone,x-4,y,10,12);rect(z,plum,x-3,y+1,8,12);
        rect(z,'#a36d5d',x+3,y,2,12);
        line(z,inkstone,x-2,y,x+24,y-15,6);
        line(z,wood,x-1,y+1,x+25,y-14,4);line(z,'#af7c64',x,y+1,x+26,y-14);
        continue
      }
      rect(z,inkstone,x-5,-27,11,51);rect(z,wood,x-3,-26,6,45);rect(z,copper,x-3,-23,2,43);
      rect(z,inkstone,x-6,-28,13,5);rect(z,honey,x-5,-28,11);
      if(j<4){
        if(broken){
          const span=j===2?84:42,sag=j===2?18:10;
          cable(z,x,-20,x+span,-20,sag,inkstone);cable(z,x,-21,x+span,-21,sag,'#ae7554');
          cable(z,x,-15,x+16,-7,15,night)
        }else for(let k of [-20,-13])cable(z,x,k,x+42,k,5,umber);
        line(z,inkstone,x,8,x+23,31,5);line(z,wood,x,8,x+23,31,2);
        line(z,inkstone,x+42,8,x+24,31,5);line(z,wood,x+42,8,x+24,31,2)
      }
      if(j%2===0)lamp(z,x,-35)
    }
    rect(z,inkstone,0,-5,188,17);
    for(let x=0;x<188;x+=8){
      rect(z,wood,x,-5,7,8);rect(z,copper,x,-4,7,6);rect(z,honey,x,-4,1,4);
      rect(z,plum,x+2,-2,r(1,6));rect(z,umber,x,3,8,6);
      if(x%32===0){rect(z,night,x,1,5,10);rect(z,honey,x+1,4,2,2)}
    }
    rect(z,honey,0,2,188);
    if(broken){
      rect(z,'#23233e65',0,-5,188,17);
      for(const x of [28,70,111,146,176]){
        const h=round(r(4,9));
        poly(z,inkstone,[x,12,x+3,12-h,x+5,11,x+9,8,x+12,12]);
        line(z,'#bf8363',x,11,x+3,11-h)
      }
      for(const x of [21,55,146]){
        line(z,night,x,5,x+22,0,5);line(z,wood,x+1,6,x+23,1,3);
        line(z,'#cd9362',x+1,6,x+23,1);rect(z,'#795b66',x+3,7,2);rect(z,night,x+19,3,2)
      }
    }
    for(let x=0;x<4;x++)rect(z,umber,0,-5-x*2,21-5*x,3)
  }
  // Gold trim and a tiny embroidered sigil for each working route. A faded
  // pennant stays on the beam when the Sanctuary cannot spare supplies.
  const ensigns=[
    ['#ea7636',[4,14,14,14,31,4]],
    ['#45c8c4',[4,4,14,31,31,14]],
    ['#bc94df',[7,5,4,4,28,28]],
    ['#ac1233',[21,31,14,14,10,27]],
    ['#fbcc60',[4,21,14,21,14,4]],
    ['#51449b',[4,14,17,17,14,4]]
  ];
  function pennants(c,t,realm){
    if(!realm?.links)return;
    for(let i=0;i<6;i++){
      const bit=2<<i;
      if(!(realm.links&bit))continue;
      const x=895+i*28,live=!(realm.starved&bit);
      const [hue,mark]=ensigns[i],key=50+i+(live?0:6);
      const cloth=plate(key,18,24,9,1,z=>{
        const hem=live?gold:'#ad8b83';
        poly(z,inkstone,[-7,1,8,1,8,17,0,23,-7,17]);
        poly(z,live?hue:'#675976',[-6,2,7,2,7,16,0,21,-6,16]);
        rect(z,live?'#1b133e50':'#241a3466',-6,3,3,13);
        rect(z,inkstone,-8,0,17,4);rect(z,hem,-7,1,15,1);
        for(const d of sides){
          rect(z,hem,d*5,4,1,12);
          line(z,hem,d*5,16,0,19)
        }
        for(let j=0;j<mark.length;j++)for(let u=0;u<5;u++){
          if(mark[j]&(1<<u))rect(z,live?i===4?umber:cream:hem,u-2,7+j)
        }
        if(!live)line(z,inkstone,6,5,-6,16,2)
      });
      c.drawImage(cloth,x-9,222);
      if(live)glow(c,x,225,10,'#ff8529',.37+.14*sin(t*3+i))
    }
  }
  // The gap and the two new planks share the hull's origin so they travel
  // with the ship when the winch starts to turn.
  function splitKeel(z){
    poly(z,inkstone,[-15,-18,-6,-15,1,-19,8,-16,26,-17,21,-12,31,-9,19,-6,24,-2,17,1,-8,1,-4,-5,-16,-9,-8,-13]);
    for(const [x,y,dx] of [[-14,-16,8],[-9,-12,6],[-12,-8,9],[-11,-4,8],[25,-16,-9],[28,-10,-6],[24,-5,-8]]){
      line(z,wood,x,y,x+dx,y+2,2);line(z,'#d29158',x,y,x+dx-1,y+1)
    }
    for(const x of [-1,13]){
      rect(z,plum,x,-14,3,13);rect(z,wood,x,-14,1,11);
      rect(z,copper,x,-13,1,2);rect(z,umber,x,-6,3,3)
    }
    cable(z,-12,-10,18,-13,13,night);cable(z,-12,-11,18,-14,13,'#b47449');
    line(z,inkstone,23,-8,32,5,5);line(z,wood,24,-8,33,5,3);
    line(z,'#cb8956',25,-8,34,5);rect(z,inkstone,25,-6,2,2)
  }
  function plank(z,r,low){
    const w=low?40:48;
    rect(z,inkstone,0,0,w,9);rect(z,'#87402b',1,1,w-2,6);
    rect(z,low?copper:'#e7974d',1,1,w-2,4);rect(z,low?honey:'#ffd481',2,1,w-4);
    for(let i=0;i<10;i++)rect(z,i%3?wood:'#ffe499',r(4,w-9),r(2,5),r(1,5));
    for(const x of [3,w-5]){
      rect(z,umber,x,3,3,3);rect(z,night,x,3,2,2);rect(z,cream,x,3)
    }
  }
  function bindHull(c,x,y,g,flight){
    const age=still?.matches?6:g.braceAge??6;
    if(!flight||age<.48)c.drawImage(plate(45,60,33,20,22,splitKeel),x-20,y-22);
    if(!flight)return;
    for(let j=0;j<2;j++){
      const a=age-j*.2;
      if(a<0)continue;
      const u=x-18+j*3,v=y-17+j*8;
      c.drawImage(plate(46+j,48,9,0,0,(z,r)=>plank(z,r,j)),u+round((j?18:-18)*(1-smooth(0,.23,a))),v);
      if(a>.2&&a<.62){
        const f=(a-.2)/.42;
        for(let i=0;i<10;i++){
          const s=i%2?1:-1;
          rect(c,i%3?gold:cream,u+(s<0?3:41-8*j)+s*f*(5+i),v+5-4*(i+5)*f*(1-f)+8*f*f,2,1)
        }
      }
    }
    if(flight<2)return;
    for(const u of [-9,20]){
      rect(c,inkstone,x+u-1,y-18,6,19);rect(c,'#557288',x+u,y-17,4,17);
      rect(c,'#a2ccce',x+u,y-17,1,14);
      for(const v of [-15,-4]){
        rect(c,night,x+u+1,y+v,2,2);rect(c,cream,x+u+1,y+v)
      }
    }
    jewel(c,x+5,y-9,7,night);jewel(c,x+5,y-9,5,gold);
    jewel(c,x+5,y-9,4,jade);jewel(c,x+5,y-9,2,mint)
  }
  function windlass(c,x,y,t,lift){
    oval(c,inkstone,x,y,9);oval(c,'#8498aa',x,y,7);oval(c,night,x,y,6);
    for(let i=0;i<6;i++){
      const a=t*2+i*tau/6;
      line(c,copper,x,y,x+6*cos(a),y+6*sin(a),2)
    }
    oval(c,night,x,y,4);oval(c,honey,x,y,3);rect(c,cream,x-1,y-2,2,2);
    if(lift>0&&lift<1){
      // A short vent of steam as the last mooring pays out.
      c.save();c.globalAlpha*=.62*sin(PI*lift);
      for(let i=0;i<11;i++){
        const f=(lift*1.65+i*.29)%1;
        oval(c,i%2?'#c5dbdf':'#fff2d8',x-5-31*f,y-7-i*.4-f*f*22,2+5*f,1+4*f)
      }
      c.restore()
    }
  }
  function spyglass(z){
    // Brass, green enamel and an ivory ring around the objective.
    for(const d of [-1,1,0]){
      line(z,inkstone,-1,-22,-1+d*11,-4,3);
      line(z,d===0?wood:honey,0,-22,d*11,-4);
      rect(z,inkstone,d*11-2,-4,5,2)
    }
    rect(z,inkstone,-3,-31,7,12);rect(z,copper,-2,-30,5,8);rect(z,gold,-2,-28,2,5);
    line(z,inkstone,-14,-26,13,-35,6);line(z,wood,-14,-25,13,-34,4);
    line(z,gold,-14,-25,13,-34);rect(z,inkstone,-15,-26,3,6);rect(z,copper,-14,-25,1,4);
    line(z,inkstone,-4,-31,13,-37,9);line(z,jade,-3,-30,14,-36,7);
    line(z,teal,-3,-30,14,-36,3);line(z,mint,-3,-30,14,-36);
    for(const u of [-4,3,13]){
      const v=-30-round((u+4)/3);
      line(z,umber,u,v-1,u+2,v+6,3);
      line(z,honey,u,v-1,u+2,v+6,2);rect(z,cream,u,v-1,2,2)
    }
    oval(z,inkstone,19,-33,4,6);oval(z,gold,19,-33,3,5);
    oval(z,jade,20,-33,2,4);rect(z,blue,19,-36,2,5);rect(z,cream,19,-36,2,2);
    oval(z,night,0,-23,4);oval(z,copper,0,-23,3);rect(z,cream,-1,-25,2)
  }
  function signal(c,g,t,on){
    if(!g.campaign?.town)c.drawImage(plate(48,44,45,17,45,spyglass),978,173);
    const age=still?.matches?6:g.signalAge??6;
    if(!on){
      const pulse=Math.max(0,sin(t*2));
      glow(c,1015,184,12,'#90fefa',.4*pulse);
      if(pulse>.8)speck(c,1015,182,2,mint);
      return
    }
    // A little forked flag above the end of the pier marks the bearing.
    rect(c,inkstone,1047,137,4,41);rect(c,copper,1048,138,2,39);rect(c,gold,1048,138,1,34);
    for(let i=0;i<27;i++){
      const u=1051+i,v=145+round(1.6*sin(i*.25-t*3)),h=13-Math.max(0,i-17);
      rect(c,night,u,v-1,1,h+2);rect(c,i%11<5?'#177875':jade,u,v,1,h);
      rect(c,mint,u,v);rect(c,teal,u,v+h-1)
    }
    const knot=151+round(1.6*sin(1.75-t*3));
    jewel(c,1058,knot,4,gold);jewel(c,1058,knot,2,cream);
    lamp(c,1049,135);glow(c,1049,135,27,'#ff932b',.53+.1*sin(t*3));
    if(age<2.6){
      const f=smooth(0,1.3,age),a=1049+94*f,b=135-114*f+39*f*f;
      c.save();c.globalAlpha*=1-smooth(1.3,2.6,age);
      for(let i=0;i<13;i++){
        const u=Math.max(0,f-i*.027);
        rect(c,i%3?gold:cream,1049+94*u,135-114*u+39*u*u,2,1)
      }
      speck(c,a,b,3,cream);glow(c,a,b,22,'#ff992c',.6);c.restore()
    }
  }
  function dock(c,t,n,g,power,warmth,lift,flight){
    const realm=g.realm;
    const x=966+round(2*lift*sin(t*.55)),y=175+round(29*(1-lift)+lift*3*sin(t*.93));
    for(const s of sides){
      cable(c,x+s*45,y-9,965+s*84,193,9,night);
      cable(c,x+s*45,y-10,965+s*84,192,9,warmth?wood:honey)
    }
    c.drawImage(plate(warmth?43:30,222,170,111,159,warmth?patchedShip:airship),x-111,y-159);
    if(flight!=null)bindHull(c,x,y,g,flight);
    if(warmth&&lift>0){
      c.save();c.globalAlpha=lift;
      for(let u=-36;u<-6;u+=9){
        rect(c,honey,x+u+1,y-34,6,10);rect(c,cream,x+u+2,y-33,4,8);rect(c,copper,x+u,y-29,8)
      }
      for(const s of sides)lamp(c,x+s*46,y-31);
      c.restore()
    }
    glow(c,x,y-104,23,'#51ffff',lift*(.34+.14*sin(t*2)));
    glow(c,x-21,y-30,39,'#ff8529',.46*lift);
    for(const s of sides)light(c,x+s*46,y-31,t,n,lift);
    const a=lift?t*3.5:.35;
    for(let i=0;i<3;i++){
      const u=a+i*tau/3;
      const length=flight<2&&i===2?6:17;
      line(c,umber,x-61,y-11,x-61+3*cos(u),y-11+length*sin(u),3);
      line(c,gold,x-61,y-11,x-61+3*cos(u),y-11+length*sin(u))
    }
    if(flight>=2)windlass(c,x-57,y-10,t,lift);
    else{oval(c,copper,x-60,y-10,3);oval(c,cream,x-61,y-11,1)}
    const worn=!!warmth&&!(flight>=1);
    c.drawImage(plate(worn?44:31,196,86,2,46,(z,r)=>pier(z,r,worn)),869,172);
    if(flight>=2){
      c.save();c.globalAlpha*=smooth(.1,.8,lift);
      signal(c,g,t,flight>=3);c.restore()
    }
    pennants(c,t,realm);
    // The guide light at the center of the pier is never put out.
    for(let i=0;i<3;i++){
      const u=881+i*84;
      light(c,u,183,t,n,i===1?1:warmth?warmth(u):power)
    }
  }
  function brazier(z,r,restored){
    // Split volcanic stone cradles an enamel-lined crucible.
    for(const s of sides){
      const x=s*16;
      poly(z,inkstone,[x-6,-1,x-1,-28,x+s*6,-45,x+s*10,-29,x+6,-2]);
      line(z,'#635069',x,-8,x+s*6,-38,4);line(z,copper,x,-8,x+s*6,-38);
      if(restored){
        line(z,night,x,-15,x,-50,5);line(z,copper,x,-15,x,-50,2);
        line(z,night,x,-49,0,-63,5);line(z,gold,x,-49,0,-63);
        jewel(z,x+1,-50,6,night);jewel(z,x+1,-50,4,honey);jewel(z,x+1,-50,2,cream)
      }
    }
    rect(z,inkstone,-15,-30,31,27);rect(z,wood,-14,-30,29,23);
    rect(z,'#5b3755',-13,-28,27,22);
    oval(z,inkstone,0,-15,10,12);oval(z,'#d5371d',0,-14,9,10);
    for(let x=-6;x<=6;x+=3){
      rect(z,night,x,-23,2,18);rect(z,copper,x,-20,1,12)
    }
    for(let j=0;j<3;j++){
      const w=19+3*j,y=-11+4*j;
      rect(z,inkstone,-w,y,2*w+1,5);rect(z,'#6b5261',1-w,y,2*w-1,3);
      rect(z,copper,2-w,y,2*w-4)
    }
    for(let j=0;j<9;j++){
      const w=18-j;
      rect(z,j===0||j===8?inkstone:j===1?gold:j===3?copper:plum,-w,j-34,2*w+1)
    }
    for(let x=-11;x<=11;x+=4)rect(z,honey,x,-30,2,2);
    oval(z,'#eb3420',0,-35,14,2);oval(z,gold,0,-35,11,1)
  }
  function furnace(c,t,h,life,cold=false){
    c.save();c.translate(135,216);
    const lit=h.forge;
    c.drawImage(plate(lit?33:32,64,73,32,70,(z,r)=>brazier(z,r,lit)),-32,-70);
    if(cold){
      // One buried coal remains up in the bowl, not a second fire in
      // the ash pit underneath it.
      oval(c,inkstone,0,-15,9,10);
      for(let x=-6;x<=6;x+=3){
        rect(c,'#473345',x,-22,2,15);rect(c,'#755361',x,-22,1,6)
      }
      c.restore();return
    }
    const heat=life?.poor?.43:life?.bright?1.34:1;
    for(let j=-4;j<=4;j++){
      const x=j*3,y=-37-round(heat*((5-abs(j))*(lit?4:2)+2*sin(t*7+j*2)+sin(t*13+j*5)*2));
      poly(c,'#fb4826',[x-3,-35,x+2*sin(t*4+x),y-4,x+3,-35]);
      poly(c,'#ffab25',[x-2,-35,x+sin(t*6+x),y,x+2,-35])
    }
    glow(c,0,-38,44,'#ff4b18',heat*(.52+.07*sin(8*t)),39);
    glow(c,0,-15,26,'#ff791e',heat*(.56+.07*sin(11*t)),21);
    const y=-55+round(2*sin(t*2));
    jewel(c,0,y,8,umber);jewel(c,0,y,7,gold);jewel(c,0,y,5,'#fc4526');jewel(c,0,y,3,cream);
    glow(c,0,y,21,'#ff7a24',lit?.94:.56);
    for(let j=0;j<14*heat;j++){
      const f=(t*(.39+.03*(j%5))+j*.39)%1;
      c.globalAlpha=1-f;
      rect(c,j%2?cream:honey,10*sin(j*8+f*3)+9*f,-37-f*(lit?75:52),1,2)
    }
    c.restore()
  }
  function mira(c,t){
    c.save();c.translate(815,214);
    // Chart table, a brass spyglass and a creased trail map.
    for(const s of sides)line(c,umber,27,-25,27+s*10,-2,3);
    line(c,inkstone,17,-24,42,-38,6);line(c,copper,18,-23,43,-38,4);
    line(c,gold,19,-24,43,-38);line(c,wood,42,-40,46,-34,3);
    line(c,mint,44,-40,47,-35,2);glow(c,45,-37,12,'#58faff',.34);
    rect(c,night,12,-11,28,11);rect(c,wood,13,-10,26,9);rect(c,honey,13,-10,26);
    for(const x of [16,31])rect(c,umber,x,-10,4,9);
    const sprite=plate(34,16,21,0,0,z=>{
      const colors={i:inkstone,d:'#3e274f',v:'#754282',b:'#d887c3',t:teal,m:mint,g:gold,o:copper,s:'#f69768',a:'#ffc98d',w:cream};
      const rows=['    iiiiiii','  iivvbbbbvi',' ivvbvvvbbvii','ivvvvvvvvvgvvi','idddgggggggtmii','idgggoooooggggi','iddsaaasaasddi','idsaiaaaiaisdi','idssaaaaaaasdi',' iddsaassaddi',' iddvvoogvvdi',' idvtmmggmtvi','ivvtttttttmvvi','ibvivttggtgivi','ivgiidddddiogi','idoddiiggiiodi','iddddtgggtddi','ivvvtttgttvvi','ibvvttotttvbi',' ivvttttttvvi',' iiivvvivviii'];
      for(let j=0;j<rows.length;j++)for(let x=0;x<rows[j].length;x++){
        const k=rows[j][x];if(colors[k])rect(z,colors[k],x,j)
      }
    });
    const up=round(.6*sin(t*2));
    for(const s of sides){
      rect(c,night,s*3-2,-11,5,11);rect(c,copper,s*3-1,-8,3,2)
    }
    c.translate(-7,-30+up);
    c.drawImage(sprite,0,0);
    rect(c,wood,-4,12,10,8);rect(c,gold,-3,12,8,7);rect(c,cream,-2,12,4,7);
    rect(c,copper,-2,14,3);rect(c,teal,2,15,2,2);rect(c,'#bc4131',-1,17);
    c.restore()
  }
  function garland(c,x,y,span,t,n,power){
    // Only the light cast by these lanterns flickers.
    c.drawImage(plate(40+span,span+13,222-y,1,5,z=>{
      rect(z,inkstone,span-2,4,5,210-y);
      rect(z,wood,span-1,4,3,207-y);
      rect(z,copper,span-1,5,1,204-y);
      jewel(z,span,3,5,night);jewel(z,span,3,3,gold);
      cable(z,0,0,span,7,21,night);
      for(let i=1;i<6;i++){
        const f=i/6;
        lamp(z,round(f*span),round(7*f+84*f*(1-f))+6)
      }
    }),x-1,y-5);
    for(let i=1;i<6;i++){
      const f=i/6,u=round(x+f*span),v=round(y+7*f+84*f*(1-f))+6;
      light(c,u,v,t,n,power)
    }
  }
  function draw(c,cam,w,t,g){
    if(still?.matches)t=0;
    const n=g.light??0,h=g.haven||{},show=(x,r)=>abs(x-cam)<w*.5+r;
    const alarm=!!g.drop?.raid?.defense,low=g.realm?.embers<8;
    const life=g.realm&&typeof homeLife!=='undefined'?homeLife.view(g):null;
    const power=lampPower(life,n);
    const s=g.campaign,opening=s&&!s.legacy&&!s.returns;
    const warmth=opening?x=>typeof lastMorning!=='undefined'?lastMorning.warmth(g,x):Number(s.stage>=3):null;
    c.save();horizon(c,w,cam,t,n,h.anchor,opening?1-.8*(typeof lastMorning!=='undefined'?lastMorning.sky(g):warmth(135)):0);
    if(opening)villageArt.morningLane(c,cam,w,t,warmth,g);
    else neighbourhood(c,w,cam,t,n,g,alarm,low,life);
    c.translate(-cam,0);
    if(show(-89,96))c.drawImage(plate(21,166,174,83,170,(z,r)=>tree(z,r,false)),-172,45);
    if(h.garden&&show(65,98))c.drawImage(plate(22,166,174,83,170,(z,r)=>tree(z,r,true)),-18,45);
    if(h.anchor)livingAnchor(c,cam,w,t);
    c.drawImage(plate(20,1084,155,155,-190,shelf),-155,190);
    waterfalls(c,t,w,cam);
    if(show(962,128)){
      // An older keeper at the pier already has a working ship.
      const flight=opening?(s.stage<5?0:s.flight):undefined;
      const grounded=flight!=null&&flight<2;
      const lift=grounded?0:!opening||still?.matches?1:smooth(0,1.55,g.launchAge??5);
      dock(c,t,n,g,power,warmth,lift,flight)
    }
    if(show(-99,48))props.fence(c,-113,3);
    if(show(82,45))props.fence(c,55,3);
    const gallery=s?.town?.house>=9;
    // Stand the garland post behind the house until the upper gallery
    // can carry the lights. The strand ends at the same east post.
    if(h.lantern&&!gallery&&show(36,6)){
      rect(c,inkstone,34,131,5,83);rect(c,wood,35,131,3,82);rect(c,copper,35,132,1,80);
      jewel(c,36,130,5,night);jewel(c,36,130,3,gold)
    }
    if(show(-12,145)){
      const heat=warmth?warmth(-12):1,smoke=alarm?0:low?.22:1;
      if(s?.town&&typeof houseProjects!=='undefined')
        houseProjects.exterior(c,s.town.house??0,t,-12,214,heat,n,smoke,power);
      else if(opening)oldLodge(c,t,heat);
      else props.lodge(c,-12,t,n,smoke,power)
    }
    if(h.lantern){
      if(show(-117,39)){
        const x=-117+round(2*sin(t*1.4));
        line(c,inkstone,-116,143,x,158,2);
        line(c,copper,-116,143,x,158);
        lamp(c,x,162);light(c,x,162,t,n,power)
      }
      if(show(103,95))garland(c,gallery?68:36,gallery?146:131,gallery?125:157,t,n,power);
      if(show(803,98))garland(c,720,126,160,t,n,power)
    }
    c.translate(cam,0);
    villageArt.draw(c,cam,w,t,n,h,alarm,life,power,warmth,g);
    // Keep the perch above Bo's satchel clear while its marker is out.
    if(!alarm&&g.realm&&Number.isFinite(g.x)&&(!opening||s.stage>=3&&s.stage!==4))props.birds(c,w,cam,t,g,still?.matches);
    c.translate(-cam,0);
    if(show(135,65))furnace(c,t,h,life,g.campaign?.stage<3);
    if(h.garden&&show(70,66))c.drawImage(plate(23,70,54,35,49,flowers),s?.town?.house>=7?53:35,165);
    if(h.cartographer&&show(815,65))mira(c,t);
    if(!opening)sparks(c,t,w,cam,h);
    c.restore()
  }
  return {draw,horizon,bank,airship,lampPower,oldLodge}
})();

