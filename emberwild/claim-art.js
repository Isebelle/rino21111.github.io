// The Orchard's props live on the same world pixel grid as the keeper.
// Cache carved and woven details. Only ropes, lights and loose parts move.
'use strict';
window.claimArt=(()=>{
  const night='#161329',ink='#281e39',wine='#65334a',clay='#985050',
    brass='#e7904c',gold='#ffe19f',sun='#fffad5',flame='#ff841e',
    pine='#123548',leaf='#267364',jade='#54c78d',mint='#96ffe3',
    blue='#20dcca',pink='#ff4564',sides=[-1,1];
  const reduced=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  const cache=new Map();
  function plate(c,fn,x=0,y=0){
    let art=cache.get(fn);
    if(!art){
      const z=sheet(110,126);
      z.translate(55,122);fn(z);
      art=z.canvas;cache.set(fn,art)
    }
    c.drawImage(art,round(x)-55,round(y)-122)
  }
  function jewel(c,x,y,w,h,base,lit){
    poly(c,night,[x-w-2,y,x,y-h-2,x+w+2,y,x,y+h+2]);
    poly(c,base,[x-w,y,x,y-h,x+w,y,x,y+h]);
    poly(c,lit,[x-w,y,x,y-h,x,y+h]);
    line(c,sun,x-w,y,x,y-h);rect(c,sun,x,y-1,1,2)
  }
  function twig(c,x,y,dx,dy){
    poly(c,pine,[x,y,x+dx*.45-2,y+dy*.5-2,x+dx,y+dy,x+dx*.54+3,y+dy*.5+3]);
    line(c,leaf,x,y,x+dx-1,y+dy,2);line(c,jade,x+dx*.5,y+dy*.5,x+dx,y+dy)
  }
  function arc(c,x,y,r,col,w=1){
    let last=[x+r,y];
    for(let i=1;i<=24;i++){
      const a=tau*i/24,u=x+cos(a)*r,v=y+sin(a)*r;
      line(c,col,last[0],last[1],u,v,w);last=[u,v]
    }
  }
  function sparks(c,x,y,t,col,r=12){
    for(let i=0;i<6;i++){
      const a=(i*.178+t*.41)%1,b=sin(PI*a);
      const u=x+sin(i*8.7+t*1.65)*r,v=y+10-a*29;
      if(b<.22)continue;
      rect(c,col,u,v);
      if(i%3===0&&b>.87)speck(c,u,v,b*1.25,col)
    }
  }
  function seal(c,y,t){
    line(c,wine,-8,y-8,7,y+7,3);line(c,wine,-8,y+7,7,y-8,3);
    oval(c,night,0,y,7);oval(c,'#8d2141',0,y,6);
    arc(c,0,y,5,'#ef4751');
    rect(c,'#ffd7a6',-3,y-1,7,2);glow(c,0,y,16,'#ff2543',.27+.05*sin(t*2))
  }
  function dock(c){
    for(let i=-3;i<4;i++){
      const x=i*9-4;
      rect(c,night,x,-6,10,8);rect(c,clay,x+1,-5,8,5);
      rect(c,brass,x+2,-5,7);rect(c,wine,x+1,-2,8,2);
      rect(c,gold,x+2,-4)
    }
    for(let x of [-19,16,26]){
      rect(c,night,x-3,-17,7,20);rect(c,wine,x-2,-16,5,17);
      rect(c,clay,x-2,-16,2,16);rect(c,gold,x-2,-16,5);
      for(let y of [-13,-10]){rect(c,brass,x-3,y,7,2);rect(c,gold,x-2,y,3)}
    }
    rect(c,night,-3,-40,7,37);rect(c,wine,-2,-38,5,33);
    rect(c,brass,-2,-37,1,31);rect(c,brass,-5,-31,11,3);
    rect(c,gold,-4,-31,9);rect(c,night,-6,-43,13,11);
    rect(c,leaf,-4,-43,9,11);rect(c,mint,-3,-42,7,9);
    rect(c,sun,-2,-41,3,7);
    poly(c,night,[-9,-43,0,-53,10,-43]);poly(c,leaf,[-7,-44,0,-51,7,-44]);
    line(c,mint,-6,-45,0,-51);rect(c,gold,-7,-44,15);rect(c,gold,-1,-53,3,3)
  }
  function skiff(c){
    // Copper-ribbed silk envelope and a string of gilded scallops.
    for(const s of sides){
      line(c,night,17*s,-64,11*s,-24,2);line(c,brass,17*s,-64,11*s,-24);
      line(c,ink,9*s,-55,6*s,-24)
    }
    for(let y=-26;y<=26;y++){
      const f=y/27,w=round((26-3*f)*Math.sqrt(1-f*f));
      const v=y-82;
      rect(c,night,-w-1,v,2*w+3);
      if(abs(y)>25)continue;
      rect(c,'#16566c',-w+1,v,2*w-1);
      for(let i=-2;i<=2;i++){
        const a=round((i-.5)*w*.38),b=round((i+.5)*w*.38);
        const silk=i<0?['#21ac9c','#14787f','#20566d']:i===0?
          ['#47dad1','#1b969c','#19637c']:['#0f7884','#185875','#263957'];
        rect(c,silk[y<-7?0:y<9?1:2],a,v,b-a);
        rect(c,i<1?mint:jade,a,v);
        if(i<1&&y<-10)rect(c,'#d3ffe1',a+2,v)
      }
    }
    for(let s of sides){
      for(let i=0;i<22;i++){
        const y=-79+round(5*sin(PI*(i%11)/11));
        rect(c,clay,s*i,y,2,2);rect(c,gold,s*i,y)
      }
      for(let u of [11,22]){
        line(c,gold,u*s,-79,u*s,-75);
        jewel(c,u*s,-74,1,2,brass,sun)
      }
    }
    jewel(c,0,-82,8,11,brass,gold);jewel(c,0,-82,5,8,pine,leaf);
    poly(c,mint,[0,-88,2,-82,0,-79,-2,-82]);
    rect(c,brass,-6,-108,13,2);rect(c,gold,-4,-109,9);rect(c,night,-1,-114,2,6);
    poly(c,'#ec564d',[0,-115,13,-113,8,-111,0,-111]);
    rect(c,night,-7,-58,15,6);rect(c,brass,-6,-58,13,4);rect(c,gold,-6,-57,13);
    for(let x of [-4,0,4])rect(c,night,x,-55,2,3);
    jewel(c,0,-47,3,6,flame,gold);
    // Carvel hull with an upturned prow and brass portholes.
    poly(c,night,[-24,-34,-10,-27,14,-27,24,-37,21,-20,11,-12,-13,-12,-21,-20]);
    poly(c,wine,[-21,-30,-10,-25,15,-25,22,-32,19,-21,10,-14,-12,-14,-19,-21]);
    for(const s of sides){
      line(c,brass,s*21,-29,s*11,-24,2);
      line(c,gold,s*21,-30,s*11,-25);
      line(c,clay,s*19,-21,s*10,-16,2);
      line(c,brass,s*17,-21,s*11,-18)
    }
    rect(c,brass,-11,-25,23,3);rect(c,gold,-12,-25,25);
    for(let x of [-9,-3,3,9]){oval(c,night,x,-19,2);oval(c,gold,x,-19,1)}
    rect(c,brass,-10,-15,21);jewel(c,21,-32,2,3,brass,sun)
  }
  function exit(c,t,locked){
    const x=round(32+2*sin(t*.96)),y=round(-7+3*sin(t*2));
    line(c,night,15,-13,x+2,y-14,2);
    line(c,brass,15,-13,x+2,y-14);
    plate(c,skiff,x,y);
    plate(c,dock);
    if(!locked){
      glow(c,x,y-47,17,flame,.57+.12*sin(8*t));
      glow(c,x,y-19,19,flame,.47,10);
      glow(c,0,-37,30,blue,.79+.1*sin(t*4));
      glow(c,0,-1,40,blue,.32,7);
      sparks(c,0,-52,t,mint,8)
    }
  }
  function portal(c){
    for(const [w,col] of [[29,night],[27,clay],[26,ink],[23,wine],[20,night],[19,brass],[18,ink]]){
      oval(c,col,0,-43,w);rect(c,col,-w,-43,w*2+1,43)
    }
    for(let j=0;j<=12;j++){
      const a=PI*j/12;
      line(c,night,20*cos(a),-43-20*sin(a),28*cos(a),-43-28*sin(a));
      rect(c,brass,24*cos(a),-43-24*sin(a),2,2)
    }
    for(const s of sides){
      const x=24*s;
      rect(c,'#765066',x-3,-42,7,39);rect(c,clay,x-3,-42,3,39);
      rect(c,brass,x-2,-42,1,39);
      for(const y of [-46,-40,-13,-8]){
        rect(c,night,x-7,y,15,6);rect(c,clay,x-6,y+1,13,4);
        rect(c,brass,x-6,y+1,13);rect(c,gold,x-4,y+1,6)
      }
      rect(c,night,x-9,-5,19,5);rect(c,wine,x-8,-4,17,3);
      rect(c,brass,x-7,-4,15);jewel(c,x,-27,4,7,brass,gold);
      for(let j=0;j<5;j++)twig(c,22*s,-61+j*3,s*(5+j),j-5)
    }
    rect(c,night,-20,-5,41,5);rect(c,clay,-19,-4,39,3);
    jewel(c,0,-68,8,11,clay,brass)
  }
  function gate(c,t,locked){
    plate(c,portal);
    if(locked){
      for(let s of sides){
        line(c,night,-18,-30+s*12,16,-30-s*12,3);
        line(c,wine,-18,-30+s*12,16,-30-s*12)
      }
      return
    }
    const fog=vertical(c,-59,-4,[[0,'#643050'],[.46,'#b44541'],[1,'#ffab48']]);
    oval(c,fog,0,-43,16);rect(c,fog,-16,-43,33,39);
    for(let j=0;j<14;j++){
      const a=(j*.139+t*.48)%1;
      rect(c,j%2?gold:brass,-15+(j*17)%31,-10-a*39,1,j%3===0?6:1)
    }
    for(let s of sides)glow(c,24*s,-27,18,flame,.64);
    rect(c,sun,-18,-5,37);glow(c,0,-4,57,flame,.6,13);
    glow(c,0,-30,35,flame,.34);glow(c,0,-68,19,flame,.48+.12*sin(t*3));
    jewel(c,0,-68,4,7,flame,sun);
    const u=round(2*sin(t*3));
    for(const [d,w,col] of [[-1,5,wine],[0,3,sun]]){
      for(let s of sides)line(c,col,u-4+d,-31+7*s+d,u+3+d,-31+d,w)
    }
  }
  function leaves(c){
    for(const s of sides)for(let j=0;j<6;j++){
      const x=s*(2+j);
      twig(c,x,-2,s*(j*3+2),j*3-19);
      if(j%2===0)rect(c,gold,x+s*(j*3+2),-21+j*3,2,1)
    }
  }
  function cachePlant(c,t,locked){
    for(const s of sides){
      line(c,leaf,0,-4,s*12,-19,2);line(c,jade,0,-4,s*12,-19);
      jewel(c,s*12,-18+round(2*sin(t*2+s)),4,6,'#f8561b','#ffbd27')
    }
    plate(c,leaves);
    const y=-24+round(2*sin(2*t));
    jewel(c,0,y,6,10,'#ff6b14','#ffcb38');
    poly(c,sun,[0,y-5,2,y,0,y+3,-2,y]);
    if(!locked){
      glow(c,0,y,35,flame,.74+.08*sin(t*4));glow(c,0,-3,28,flame,.48,9);
      sparks(c,0,y-7,t,gold,18)
    }
  }
  function seed(c,t,locked){
    const x=round(2*sin(t*2)),y=-25+round(sin(t*3));
    line(c,pine,0,-2,x,y,2);line(c,jade,0,-2,x,y);
    twig(c,0,-7,-11,-7);twig(c,1,-12,9,-5);
    for(let i=0;i<6;i++){
      const a=i*PI/3+t*.28,u=x+round(cos(a)*7),v=y+round(sin(a)*7);
      oval(c,leaf,u,v,3);oval(c,mint,u,v,2);
      rect(c,sun,u-2,v-2,2)
    }
    oval(c,brass,x,y,4);oval(c,gold,x,y,3);speck(c,x,y,3,sun);
    if(!locked){glow(c,x,y,26,blue,.59);sparks(c,x,y-6,t,mint)}
  }
  function hook(c,t,locked){
    const x=round(4*sin(t*1.5)),y=-76+round(sin(t*3));
    let u=-2,v=-330;
    for(let j=0;j<25;j++){
      const a=j/24,w=round(a*x+3*sin(j*1.9+t*.7)),h=-322+round((y+313)*a);
      line(c,night,u-2,v,w-2,h,5);line(c,leaf,u-1,v,w-1,h,3);line(c,jade,u-1,v,w-1,h);
      if(j%2===0)twig(c,w,h-3,(j%4?1:-1)*9,-5);
      u=w;v=h
    }
    for(let i=0;i<3;i++){rect(c,brass,x-4,y-16+i*3,9,2);rect(c,gold,x-3,y-16+i*3,4)}
    arc(c,x-2,y-2,9,night,5);arc(c,x-1,y-1,9,brass,3);arc(c,x,y,8,gold);
    jewel(c,x,y+9,3,4,leaf,mint);
    if(!locked){
      glow(c,x,y,27,flame,.4);
      const a=t*2.3;speck(c,x+cos(a)*9,y+sin(a)*9,2+sin(3*t),sun);
      for(let i=0;i<5;i++){
        const d=(t*.53+i*.2)%1;
        rect(c,d<.6?brass:gold,x+sin(d*9)*3,-8-d*51,1,3)
      }
    }
  }
  function bell(c,x,y,t,locked){
    c.save();c.translate(x,y);
    const a=locked?0:round(2*sin(3*t)),u=a*2;
    oval(c,night,0,-14,4);oval(c,brass,0,-14,3);oval(c,ink,0,-14,1);
    oval(c,night,u-a,5,4);oval(c,brass,u-a,5,3);rect(c,gold,u-a-1,6,2);
    poly(c,night,[-11+u,5,-7+a,-3,-6+a,-10,-2,-14,3,-14,7+a,-10,8+a,-3,12+u,5]);
    poly(c,clay,[-9+u,3,-5+a,-5,-4+a,-10,0,-12,5+a,-9,6+a,-3,10+u,3]);
    poly(c,brass,[-8+u,3,-4+a,-8,-2,-11,1,-10,a+1,-4,u+3,3]);
    line(c,gold,a-3,-7,u-5,1,2);
    rect(c,gold,a-5,-9,11);rect(c,brass,u-10,2,21,3);rect(c,gold,u-9,2,17);
    jewel(c,a,-4,2,3,leaf,mint);
    if(!locked){
      glow(c,u,4,23,flame,.48+.16*sin(t*3));
      for(let s of sides){
        const k=(t*.95)%1;
        if(k<.73)line(c,k<.4?gold:brass,u+s*(12+k*7),-5,u+s*(13+k*8),-2)
      }
    }
    c.restore()
  }
  function rack(c){
    rect(c,night,-18,-55,7,55);rect(c,wine,-17,-54,5,53);
    rect(c,brass,-13,-51,1,49);line(c,clay,-15,-34,-3,-47,3);
    rect(c,night,-23,-51,37,6);rect(c,clay,-21,-50,34,4);
    rect(c,brass,-22,-50,35);rect(c,gold,-17,-50,8);
    for(let i=0;i<3;i++)rect(c,brass,-18,-51+i*3,7,1);
    line(c,brass,0,-49,0,-29);line(c,night,1,-49,1,-29);
    twig(c,-16,-51,-6,-7);twig(c,-16,-51,9,-5);
    twig(c,-17,-1,-8,-9);twig(c,-16,-2,7,-4)
  }
  function bellStand(c,t,locked){plate(c,rack);bell(c,0,-24,t,locked)}
  const miraRows=[
    '            bbggg',
    '         bbbgwwbb',
    '      nnnggbbbbn',
    '     nnwwwgwwwnn',
    '    nwwnnnnnnnwwn',
    '   nnnnssggggssnnn',
    '  nsgggggbbbbbbbsn',
    ' nsgbsskkkqqbbgsnn',
    ' nsbskkkkkkkqbsbsn',
    ' nsbqnnkknnkqbsn',
    '  nsqkkqskkkqbsn',
    '   nssqqqqqssnn',
    '  nnvvwwwwvvvvnn',
    '  nvvmvmmmvvvsvvn',
    ' nvmnvvbgbsnvvmmvn',
    ' nvnwwwbgbsnwwwmvn',
    ' nmvnwwnggnwwnvvmn',
    '  nvvnnwggwnnvvmn',
    '   nnvvnnnnvvnnn'
  ];
  function mira(c){
    const palette={n:night,s:wine,b:clay,g:brass,k:'#ffcf92',q:'#d68260',v:'#1d646f',m:'#62d4b2',w:sun};
    miraRows.forEach((row,j)=>{
      for(let i=0;i<row.length;i++)if(palette[row[i]])rect(c,palette[row[i]],i-9,j-29)
    })
  }
  function rescue(c,t,locked){
    plate(c,rack,20);bell(c,20,-24,t,locked);
    oval(c,night,-6,-4,14,5);oval(c,pine,-6,-6,12,5);
    rect(c,night,-11,-13,12,5);rect(c,pine,-10,-12,10,3);
    plate(c,mira,-5,round(sin(t*2.7)));
    for(let j=0;j<2;j++){
      const x=-19+j*9;
      line(c,ink,x,-3,x+6,-8,5);rect(c,night,x-3,-5,8,5);
      rect(c,clay,x-2,-4,6,2);rect(c,brass,x-1,-4,4)
    }
    rect(c,sun,-12,-9,4,3);rect(c,sun,-14,-7,3,2);
    // A rolled chart left open on the landing.
    poly(c,gold,[8,-5,25,-7,32,-1,10,0]);line(c,clay,13,-3,26,-5);
    for(let x of [8,26]){line(c,brass,x,-6,x+3,-2,3);line(c,sun,x,-6,x+3,-2)}
    if(!locked){glow(c,-4,-20,24,flame,.25);sparks(c,-3,-35,t,gold)}
  }
  function gear(c,t,locked){
    const y=-19+round(sin(t*2)*2);
    for(let i=0;i<8;i++){
      const a=i*PI/4+t*.34,x=cos(a),v=sin(a);
      line(c,night,x*8-3,y+v*8-3,x*13-3,y+v*13-3,7);
      line(c,brass,x*8-2,y+v*8-2,x*13-2,y+v*13-2,5);
      rect(c,gold,12*x-1,y+13*v-2,3)
    }
    oval(c,clay,0,y,12);arc(c,0,y,11,gold);arc(c,-1,y-1,8,brass,2);
    oval(c,night,0,y,6);arc(c,0,y,5,brass);rect(c,gold,-1,y-5,3);
    if(!locked){glow(c,0,y,29,flame,.38);sparks(c,0,y-10,t,gold)}
  }
  function shrine(c){
    for(let s of sides){
      poly(c,night,[0,-10,s*10,-16,s*19,-32,s*23,-24,s*18,-8,s*27,0,0,0]);
      poly(c,'#6e5472',[s*3,-10,s*13,-16,s*19,-28,s*20,-24,s*15,-7]);
      line(c,brass,s*12,-13,s*19,-26,2);
      twig(c,s*12,-2,s*11,-8);twig(c,s*15,-8,s*10,-14)
    }
    rect(c,night,-14,-10,29,10);rect(c,wine,-11,-10,23,7);
    rect(c,brass,-13,-10,27,2);rect(c,gold,-12,-10,25);
    jewel(c,0,-6,3,3,brass,sun)
  }
  function relic(c,t,locked){
    plate(c,shrine);
    const y=-34+round(sin(t*2.4)*3);
    if(!locked){
      glow(c,0,y,39,'#bf6aff',.72);glow(c,0,-15,8,'#a593ff',.57,32);
      for(const s of sides){
        const a=2*t+(s<0?PI:0);
        jewel(c,round(cos(a)*16),y+round(sin(a)*5),2,3,brass,gold)
      }
    }
    jewel(c,0,y,8,15,'#752398','#cd8cff');
    poly(c,'#edddff',[-6,y,0,y-14,-2,y]);jewel(c,0,y,3,7,'#613788',mint);
    if(!locked){speck(c,-4,y-6,round(1+sin(t*3)),sun);sparks(c,0,y-5,t,'#f5dfff')}
  }
  function heart(c,t,locked){
    const a=locked?0:(t*1.16)%1;
    const pulse=Math.max(0,1-abs(a-.2)*10,.55-abs(a-.41)*6);
    const y=-46+round(sin(t*1.9)*3),r=round(9+2*pulse);
    for(let s of sides){
      for(let j=0;j<5;j++){
        const x=s*(21+3*sin(j*3)),v=-8-j*10;
        line(c,night,x-2,v+6,x+s*3-2,v-9,5);
        line(c,leaf,x,v+6,x+s*3,v-9,2);
        twig(c,x,v,s*11,-6+2*j);twig(c,x,v+2,-s*7,-5)
      }
      twig(c,20*s,-55,3*s,-15)
    }
    plate(c,shrine);
    if(!locked){
      glow(c,0,y,66,pink,.64+pulse*.26);
      glow(c,0,-12,25,'#ff5928',.54,45);
      sparks(c,0,y-13,t,gold,17);
      if(a>.16&&a<.75){
        const alpha=c.globalAlpha;c.globalAlpha*=.75-a;
        arc(c,0,y,round(15+a*21),gold);c.globalAlpha=alpha
      }
    }
    for(const s of sides){
      const u=s*(r-1);
      oval(c,night,u,y-4,r+2);oval(c,'#872346',u,y-4,r);
      oval(c,pink,u,y-6,r-2);oval(c,'#ff9866',u-1,y-9,4,2)
    }
    poly(c,'#8e1b48',[-r*2+1,y-3,2*r,y-3,0,y+r+9]);
    poly(c,'#df2550',[-2*r+2,y-4,2*r-2,y-4,0,y+r+6]);
    poly(c,'#ff6547',[-2*r+2,y-4,0,y-4,0,y+r+6]);
    jewel(c,0,y+1,4,8,brass,gold);speck(c,0,y+1,3+2*pulse,sun);
    if(!locked)glow(c,0,y+1,20,flame,.74)
  }
  // A paper swallow folded from Mira's chart. Follow the keeper in world
  // space, easing through reversals instead of popping past the head.
  const followers=new WeakMap();
  function companion(c,cam,t,g){
    const dir=g.facing||1,target=g.x-dir*30;
    let p=followers.get(g.drop);
    if(!p||abs(p.x-target)>110||t<p.time){p={x:target,time:t};followers.set(g.drop,p)}
    p.x=lerp(p.x,target,1-Math.exp(-10*(t-p.time)));p.time=t;
    const x=round(p.x-cam),y=round(161+sin(t*3)*4-(g.lift||0)*.57),wing=round(7*sin(t*12));
    c.save();c.translate(x,y);c.scale(dir,1);
    glow(c,0,0,22,blue,.52);
    for(let i=1;i<=4;i++)rect(c,i%2?jade:mint,-10-i*5,round(i+2*sin(i+t*5)),1,1);
    poly(c,'#8acce0',[-5,1,2,-1,-7,-3-wing]);
    poly(c,sun,[-11,-2,-4,0,5,-3,10,-1,-4,4]);
    poly(c,gold,[-6,3,1,1,-11,5]);
    poly(c,mint,[-5,2,3,0,-5,2-wing]);rect(c,ink,5,-2);rect(c,brass,8,-2,3);
    c.restore()
  }
  const shelves=new WeakMap(),lootArt=new Map();
  // Broken balconies put a bright, continuous lip precisely at foot height.
  // Paint each shelf once and leave air around its ends for the jump arc.
  function shelvesFor(c,d,cam,W,t){
    for(const ledge of d.node?.platforms||[]){
      const [x,height,w]=ledge,u=round(x-cam-w/2),v=218-height;
      if(u>W/2+8||u+w< -W/2-8)continue;
      if(!shelves.has(ledge)){
        const z=sheet(w+12,46),random=randomSeed(w*739+height*391+d.room);
        z.translate(6,7);
        const id=d.island,col=islands[id].tint;
        const [low,mid,cap]=[['#341d34','#8a4241','#ffad6b'],['#142337','#386178','#9ed2bc'],['#2b1746','#71547e','#ceb4ef']][id];
        const x0=floor(w*.5);
        for(let k=0;k<2;k++){
          const a=k===0?8:w-9,b=k===0?1:-1;
          poly(z,night,[a-5*b,4,a+18*b,5,a+6*b,15,a+3*b,18]);
          line(z,mid,a,6,a+5*b,14);line(z,mid,a+6*b,14,a+15*b,6);
          if(id===1){
            for(let j=0;j<4;j++){rect(z,night,a-2,6+j*4,4,5);rect(z,'#548a94',a-1,7+j*4,2,2)}
            jewel(z,a,23,3,4,leaf,mint)
          }
          if(id===2){
            poly(z,mid,[a+10*b,4,a+17*b,4,a+12*b,24]);
            line(z,cap,a+10*b,5,a+12*b,21)
          }
        }
        rect(z,night,0,0,w,8);rect(z,low,2,1,w-4,5);
        for(let i=1;i<w-3;){
          const run=Math.min(w-i-1,floor(random(9,21)));
          rect(z,mid,i,1,run-1,3);rect(z,cap,i,1,run-1);
          rect(z,brass,i+1,4);rect(z,mid,i+3,6,run-4);i+=run
        }
        rect(z,cap,0,0,w);rect(z,sun,x0-10,0,21);
        for(const a of [3,x0,w-4]){
          rect(z,night,a-2,0,5,9);rect(z,mid,a-1,1,3,6);rect(z,cap,a-1,1,3);
          if(a===x0)jewel(z,a,5,3,4,mid,col)
        }
        if(id===0)for(let i=0;i<w*.16;i++){
          const a=floor(random(1,w-3)),h=floor(random(4,20));
          line(z,pine,a,5,a+2,h);
          for(let j=0;j<h;j+=3)rect(z,j<3?'#9ba94a':j<9?leaf:pine,a+round(2*sin(j+i)),j,3,2);
          if(i%4===0)rect(z,'#ff8b73',a+1,h,2,3)
        }
        for(let i=0;i<3;i++){
          const a=floor(random(2,w-6));rect(z,cap,a,-1,3);
          if(id===0)twig(z,a,-1,3,-4);
          else rect(z,mid,a+2,-2,2,2)
        }
        shelves.set(ledge,z.canvas)
      }
      c.drawImage(shelves.get(ledge),u-6,v-7);
      glow(c,round(u+w/2),v+5,11,islands[d.island].tint,.28+.1*sin(t*1.8+x),6)
    }
  }
  function lever(c,t){
    glow(c,0,-24,28,'#ffbe48',.52+.13*sin(t*3));
    rect(c,night,-12,-6,25,6);rect(c,brass,-11,-5,23);rect(c,clay,-10,-3,21,2);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      rect(c,brass,round(10*cos(a))-2,round(10*sin(a))-18,5,5)
    }
    for(const [r,col] of [[10,ink],[9,gold],[7,wine],[5,brass],[4,night]])oval(c,col,0,-16,r);
    line(c,ink,0,-16,11,-32,4);line(c,gold,0,-16,11,-32,2);
    jewel(c,11,-32,4,5,flame,gold);speck(c,11,-32,3,sun);
    jewel(c,0,-16,3,3,flame,gold);sparks(c,9,-32,t,gold,9)
  }
  function lootIcon(item){
    const stamp=item.kind+item.key;
    let icon=lootArt.get(stamp);
    if(!icon){
      const z=sheet(16,16);packIcon(z,item);icon=z.canvas;
      lootArt.set(stamp,icon)
    }
    return icon
  }
  function pile(c,point,cam,t,age){
    const list=point.items,n=Math.min(4,list.length),lead=list[0],key=lead.kind==='good';
    // Only placement follows the camera. Seed the pulse and bob in world
    // space so a sprint, dash or camera shake cannot advance their clocks.
    const phase=point.x*.19,still=reduced.matches,time=still?0:t;
    const x=round(point.x-cam),y=218-(point.y||0);
    const find=list.find(item=>item.prize);
    const color=key?'#ffbe48':find?find.tint:lead.kind==='gear'?'#d5a5ff':lead.tint;
    oval(c,'#150e28ad',x,y-1,n*6+6,3);
    glow(c,x,y-9,key?36:19,color,.47+.09*sin(time*4+phase),key?44:15);
    if(find&&!key){
      const high=y-43+round(sin(time*2.8+phase)*2);
      glow(c,x,high,25,color,.56,28);
      for(const s of [-1,1]){
        line(c,color,x+s*12,high-4,x+s*12,high+4);
        line(c,color,x+s*12,high-4,x+s*7,high-9);
        line(c,color,x+s*12,high+4,x+s*7,high+9);
        rect(c,'#fff7d3',x+s*14,high,2,2)
      }
      c.drawImage(lootIcon(find),x-8,high-8);
      speck(c,x,high+12,2,'#ffecaf')
    }else if(key){
      rect(c,'#ffdd8554',x-2,y-51,5,44);
      rect(c,'#ffeb95bd',x,y-39,1,30);
      speck(c,x,y-48+2*sin(time*3),4,'#fff5ba');
      if(!still)sparks(c,x,y-30,time,gold,12)
    }
    for(let i=n-1;i>=0;i--){
      const item=list[i],span=still?1:clamp((age-(item.born??-1))*2.7);
      if(item===find&&!key)continue;
      const dx=(i-(n-1)*.5)*11*smooth(0,.86,span);
      const bob=still?0:round(sin(time*2.6+phase+(item.uid??i))*1.6-abs(sin(span*PI))*14-(1-span)*13);
      c.drawImage(lootIcon(item),round(x+dx)-8,y-17+bob)
    }
    if(key||(!still&&sin(time*3.6+phase)>.62))speck(c,x+5,y-19,key?3:2,sun)
  }
  function direction(c,t,side,locked){
    const y=round(-84+(reduced.matches?0:1.5*sin(t*2.76)));
    const base=side?'#5ef7ef':'#ffcd65';
    if(!locked)glow(c,0,y,15,base,.46);
    for(let j=0;j<(side?1:2);j++){
      const x=side?-3:j*6-7;
      line(c,night,x,y-4,x+5,y,4);line(c,night,x+5,y,x,y+4,4);
      line(c,base,x,y-4,x+5,y,2);line(c,base,x+5,y,x,y+4,2)
    }
  }
  const paint={exit,gate,lever,cache:cachePlant,hook,rescue,relic,heart,seed,gear,bell:bellStand};
  const seals={lever:-27,exit:-38,gate:-29,cache:-23,hook:-76,rescue:-19,relic:-34,heart:-45,seed:-25,gear:-19,bell:-28};
  function draw(c,cam,W,t,g,points){
    if(!g.drop)return;
    shelvesFor(c,g.drop,cam,W,t);
    const d=g.drop;
    if(d.node?.side&&abs(d.node.chime-cam)<W/2+40){
      const x=round(d.node.chime-cam),spent=d.taken[d.room+':chime'];
      const col=islands[d.island].tint;
      c.save();c.translate(x,145);
      for(let j=0;j<3;j++){
        const u=(j-1)*12,v=j===1?-17:-36-4*j;
        const end=j===1?-172:-78;
        line(c,night,u,v,u,end,2);line(c,clay,u,v,u,end);
        if(j!==1){line(c,brass,u,v,0,-16);jewel(c,u,v,2,5,clay,col)}
      }
      if(!spent){glow(c,0,1,38,col,.45+.13*sin(t*3));sparks(c,0,2,t,col,11)}
      else c.globalAlpha=.5;
      bell(c,0,0,t,spent);c.restore()
    }
    for(const point of points){
      const {kind,x,locked,y=0}=point;
      if(abs(x-cam)>W/2+77||!paint[kind])continue;
      c.save();c.translate(round(x-cam),218-y);
      if((kind==='exit'||kind==='gate')&&x<0)c.scale(-1,1);
      oval(c,'#100c24b3',0,-1,kind==='gate'||kind==='exit'?33:21,3);
      if(locked)c.globalAlpha=.64;
      paint[kind](c,locked?0:t,locked);
      if(locked){c.globalAlpha=1;seal(c,seals[kind],t)}
      if(kind==='gate'||kind==='hook')direction(c,t,point.side,locked);
      c.restore()
    }
    for(const point of points)if(point.kind==='loot'&&abs(point.x-cam)<W/2+38)pile(c,point,cam,t,g.drop.age);
    if(g.drop.rescued||g.drop.kit?.mira&&!g.drop.echoSpent)companion(c,cam,t,g)
  }
  // Billows peel upward in three depths, making a window onto the landing.
  // The last wind streaks fade while the player regains full visibility.
  let cloud;
  function cloudBank(){
    if(!cloud){
      const z=sheet(184,102),rng=randomSeed(1559);
      for(let i=0;i<12;i++){
        const x=22+i*12,y=60-32*sin(PI*i/12)+rng(-8,9),r=rng(13,22);
        oval(z,'#ffedbc',x,y,r,r*.81);
        oval(z,'#f3ae8e',x,y+4,r,r*.81);
        oval(z,'#bc7b9e',x,y+10,r,r*.82)
      }
      for(let i=0;i<10;i++)oval(z,'#956497',30+i*13,67+rng(-8,13),22,rng(11,21));
      for(let i=0;i<10;i++)rect(z,'#ffd5b7',rng(18,117),rng(34,69),rng(8,50));
      cloud=z.canvas
    }
    return cloud
  }
  function flight(c,cam,W,t,g){
    if(!(g.drop?.arrival>0))return;
    const p=clamp(1-g.drop.arrival/1.5),fade=1-smooth(.42,1,p);
    const x=round(g.x-cam),h=c.canvas?.height||300,top=-round((h-300)*.7);
    c.save();
    c.globalAlpha=.86*(1-smooth(0,.52,p));
    rect(c,'#ffeed6',-W,top,W*2,h);
    if(!reduced?.matches){
      const bank=cloudBank(),lift=1-(1-p)**3;
      for(let j=0;j<3;j++){
        const size=1+j*.52,w=round(184*size),height=round(102*size);
        c.globalAlpha=(1-.17*j)*(1-smooth(.16,.75,p));
        for(let i=-1;i<W/(w*.7)+1;i++){
          const u=round(i*w*.7-W*.5+(i%2?1:-1)*p*85+j*31);
          const y=round(top+(j*.38+.12*sin(i*3+j))*h-lift*(h*.96+j*19));
          c.drawImage(bank,u,y,w,height)
        }
      }
      c.globalAlpha=fade*.69;
      for(let j=0;j<Math.ceil(W/8);j++){
        const u=round(((j*.618034)%1-.5)*W+sin(t*2+j)*7);
        const v=round(top+h*((j*.413+5-p*(j%3+1)*1.6)%1));
        if(abs(u-x)<20)continue;
        const length=round((j%6+3)*(2+3*fade));
        rect(c,j%3?sun:mint,u,v,1,length);
        if(j%7===0)speck(c,u,v,2,sun)
      }
      c.globalAlpha=.8*fade;
      for(const s of sides)for(let j=0;j<8;j++){
        const a=(p*1.12+j*.1)%1;
        const u=x+s*(21+a*117),v=213-15*sin(a*PI)-j*1.4;
        rect(c,j%2?mint:sun,u,v,(1-a)*19,1)
      }
    }
    c.restore()
  }
  return {draw,flight,pile,lootIcon}
})();

