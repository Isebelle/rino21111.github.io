'use strict';
// Archive finds have their own sight line. They never take over an E prompt,
// claim a pack cell, or compete with a store or a ladder for priority.
window.ferryMarks=(()=>{
  const calm=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  // Street coordinate and local coordinates of the red ribbon's brass pin.
  const places=[null,
    [-1914,13,-46,'On Ferry wharf, before the first timber pile.'],
    [-4175,14,-35,'On Old moorings, between the first timber pile and the ladder.'],
    [-2863,12,-38,"In Cantors' square, just west of the middle roof ladder."],
    [-720,11,-41,'At the palisade, between the second standard and the shrine.'],
    [-1815,14,-43,'In Ferry fields, east of the dock and before the timber.'],
    [895,12,-42,'In the throat, between the last roof ladder and the undercroft.']
  ];
  const x=site=>places[site]?.[0],hint=site=>places[site]?.[3]||'';
  const found=(g,id)=>!!(g.realm?.ferry?.found&1<<id);
  function street(g){
    const a=g.drop?.raid;
    return !g.passage&&a&&!a.defense&&!a.drained&&a.town?.lane==='street'&&
      !a.town.inner&&Number.isInteger(a.site)&&places[a.site]?a.site:0
  }
  function near(g){
    const id=street(g);
    // A running jump clears the object but the keeper can still see it.
    return id&&g.mode==='play'&&g.active!==false&&!(g.drop.arrival>0)&&
      !found(g,id)&&Math.abs(g.x-x(id))<=34?id:0
  }

  const night='#171227',iron='#3b3950',blue='#517080',copper='#b76b39',oak='#643841',
    sun='#ffbf62',paper='#fff0b4',rose='#ff7761',red='#dc273f',wine='#841b38',jade='#5edac3';
  function rail(z,x,y,u,v,body=copper,edge=sun){
    line(z,night,x-2,y-2,u-2,v-2,5);
    line(z,body,x-1,y-1,u-1,v-1,3);
    line(z,edge,x-1,y-1,u-1,v-1)
  }
  function pin(z,x,y){
    oval(z,night,x,y,3);oval(z,copper,x,y,2);rect(z,sun,x-1,y-1,3,2);rect(z,paper,x-1,y-1)
  }
  function bench(z,y){
    for(const dir of [-1,1]){
      rail(z,dir*11,y,dir*14,-2,oak,copper);
      rect(z,night,dir*14-3,-3,7,4);rect(z,iron,dir*14-2,-2,5,2)
    }
    rail(z,-18,y,18,y,oak,copper);
    rect(z,sun,-17,y-2,28);rect(z,paper,-12,y-2,7);
    for(const i of [-16,14])rect(z,sun,i,y,2)
  }
  function coat(z){
    // Six little brass buttons. The seventh has left a patch of red wool.
    rail(z,13,-1,13,-49,oak,copper);rail(z,12,-30,2,-40,oak,copper);
    rail(z,-17,-43,13,-43,oak,sun);
    line(z,night,-4,-42,-4,-36,2);rect(z,sun,-4,-41,1,4);
    poly(z,night,[-10,-35,-5,-39,0,-38,4,-34,10,-23,4,-19,3,-21,5,-9,-13,-9,-11,-21,-13,-19,-19,-23]);
    poly(z,wine,[-9,-34,-4,-37,2,-34,8,-23,5,-21,1,-26,3,-11,-11,-11,-9,-26,-14,-21,-17,-23]);
    poly(z,'#e95164',[-9,-33,-4,-36,1,-33,6,-24,4,-24,0,-29,0,-17,2,-13,-9,-13,-8,-29,-14,-23,-16,-24]);
    line(z,rose,-16,-24,-10,-33);line(z,rose,-8,-26,-10,-13);
    line(z,paper,-15,-23,-13,-22);line(z,sun,5,-23,7,-24);
    rect(z,rose,-10,-13,12);rect(z,wine,-4,-29,2,16);
    for(let y=-27;y<-16;y+=2){rect(z,sun,-4,y,2);rect(z,paper,-4,y)}
    oval(z,night,-4,-34,6,4);oval(z,wine,-4,-34,5,3);
    line(z,rose,-8,-35,-5,-37);line(z,paper,-9,-32,-4,-29,2);line(z,sun,1,-32,-3,-29,2);
    oval(z,wine,-3,-14,2);oval(z,red,-3,-14,1);rect(z,night,-3,-14);
    for(const y of [-18,-7])rect(z,copper,10,y,7,2);
    rect(z,iron,8,-4,11,5);rect(z,blue,8,-4,11)
  }
  function ledger(z){
    rail(z,14,-7,14,-35,iron,blue);bench(z,-12);
    // Seven bowls in the margins. The last is a berry-stained thumbprint.
    for(const s of [-1,1]){
      const a=16*s;
      poly(z,night,[0,-27,a,-32,a,-16,0,-11]);
      poly(z,copper,[0,-26,a-s,-30,a-s,-17,0,-13]);
      poly(z,paper,[0,-25,a-2*s,-30,a-2*s,-19,0,-15]);
      line(z,sun,0,-17,a-3*s,-21)
    }
    rect(z,oak,-1,-25,2,11);
    for(const s of [-1,1])for(let i=0;i<3;i++){
      const u=(i===2?6:5+6*i)*s,v=i===2?-21:i===1?-27:-26;
      rect(z,iron,u-2,v,5);rect(z,copper,u-1,v+1,3,2)
    }
    oval(z,wine,11,-22,1);rect(z,red,10,-23,2);
    rect(z,red,-5,-17,2,9);rect(z,rose,-5,-14,1,5);
    oval(z,night,-17,-17,4,4);rect(z,blue,-19,-19,5,5);rect(z,jade,-19,-19,2,3);
    line(z,night,-18,-20,-23,-35);line(z,paper,-20,-26,-22,-34,2);
    line(z,jade,-21,-27,-25,-33)
  }
  function roll(z){
    rail(z,12,-6,12,-38,iron,blue);bench(z,-8);
    rect(z,night,-15,-25,30,13);rect(z,iron,-14,-24,28,12);
    for(let j=0;j<9;j++)rect(z,j%3?paper:copper,-13+3*j,-16,2,5);
    // Paper travels between turned brass cheeks, then folds over the keys.
    rect(z,night,-17,-31,34,9);rect(z,copper,-14,-30,27,7);
    for(const s of [-1,1]){
      oval(z,night,s*12,-27,4,7);oval(z,copper,s*12,-27,3,6);
      rect(z,sun,s*12-1,-32,1,9);rect(z,paper,s*12,-31,1,4)
    }
    rect(z,sun,-8,-30,17,7);rect(z,paper,-8,-29,17,3);
    poly(z,paper,[-8,-26,8,-26,8,-20,4,-15,5,-6,-11,-6,-12,-14,-8,-20]);
    for(let j=0;j<6;j++){
      const u=j<3?-6:-9,v=-25+j*2;
      rect(z,iron,u+[1,5,7,9,5,1][j],v,3);
      rect(z,copper,u-1,v)
    }
    line(z,wine,-2,-11,0,-12);rect(z,copper,-10,-10);
    rect(z,sun,-11,-8,16);rect(z,copper,-10,-6,15);
    rail(z,17,-26,20,-21);pin(z,20,-20)
  }
  function grain(z){
    rail(z,11,-5,11,-41,oak,copper);
    for(let i=0;i<4;i++){
      const u=-22+3*i,h=-27-i*2;
      line(z,copper,-15+i,-2,u,h);
      for(let j=0;j<5;j++)rect(z,j%2?sun:paper,u+j%2*3-1,h+2*j,2,3)
    }
    poly(z,night,[-10,-37,3,-37,-1,-29,8,-24,14,-8,10,0,-14,0,-18,-6,-14,-22,-7,-29]);
    poly(z,copper,[-8,-35,1,-35,-3,-29,6,-23,12,-7,9,-2,-13,-2,-16,-7,-12,-21,-5,-29]);
    poly(z,'#e6a85e',[-6,-34,0,-34,-4,-29,3,-22,5,-7,-8,-4,-14,-8,-11,-20,-5,-29]);
    line(z,paper,-13,-14,-11,-21);line(z,paper,-11,-21,-5,-27);
    rect(z,wine,-9,-30,10,3);rect(z,rose,-9,-30,6);
    for(let j=0;j<8;j++)rect(z,wine,-5+7*cos(tau*j/8),-16+7*sin(tau*j/8),2,2);
    oval(z,wine,-4,-15,5);oval(z,red,-4,-15,3);rect(z,rose,-6,-17,3);
    rect(z,paper,3,-12,5,4);line(z,paper,3,-11,1,-14);
    for(let j=0;j<3;j++)rect(z,paper,3+2*j,-15-j%2,1,4);
    for(let j=0;j<7;j++)rect(z,j%3?sun:paper,11+2*j,-1-j%3,2)
  }
  function boots(z){
    rail(z,14,-3,14,-45,iron,blue);rail(z,14,-39,0,-39);
    rect(z,night,2,-37,2,8);rect(z,sun,2,-37,1,6);
    poly(z,night,[-5,-27,3,-34,11,-27,9,-14,-3,-14]);
    rect(z,iron,-3,-28,12,13);rect(z,jade,-2,-27,10,10);
    rect(z,'#ceffcb',0,-26,5,8);rect(z,'#ffffff',1,-25,2,7);
    for(const y of [-29,-16]){rect(z,night,-5,y,16,3);rect(z,sun,-4,y,14)}
    for(const u of [-14,1]){
      rect(z,night,u,-15,10,15);rect(z,night,u-5,-7,8,7);rect(z,night,u-3,-9,6,7);
      rect(z,oak,u+1,-13,7,11);rect(z,copper,u-4,-6,10,4);
      rect(z,sun,u-3,-7,6,2);rect(z,paper,u-3,-7,3);
      rect(z,wine,u-1,-15,11,4);rect(z,rose,u-1,-15,9);
      rect(z,paper,u+1,-10,4);rect(z,sun,u+2,-8,3);
      rect(z,'#bb6d44',u-3,-2,11)
    }
    rect(z,sun,-12,-15,3,2);rect(z,paper,-12,-15,2);
  }
  function pipe(z){
    rail(z,12,-4,12,-43,iron,blue);
    bench(z,-6);
    // A speaking tube with an open flared mouth and a trailing red thread.
    for(const [u,v] of [[-7,-26],[6,-31]]){
      rect(z,night,u-4,v,9,-v-8);rect(z,copper,u-3,v,7,-v-9);
      rect(z,sun,u-2,v,2,-v-9);rect(z,paper,u-2,v,1,7);
      for(const h of [-14,-19,-24])rect(z,iron,u-5,h,11,2)
    }
    poly(z,night,[-11,-24,-20,-23,-22,-39,-5,-33,-2,-23]);
    poly(z,copper,[-10,-25,-18,-25,-19,-37,-6,-32,-4,-25]);
    oval(z,night,-17,-31,6,10);oval(z,sun,-17,-31,5,9);
    oval(z,wine,-17,-31,4,7);oval(z,night,-16,-31,3,6);rect(z,paper,-20,-35,1,5);
    rect(z,night,0,-34,12,6);rect(z,copper,1,-33,10,4);rect(z,paper,1,-33,6);
    for(let j=0;j<3;j++)line(z,j===1?rose:red,-10,-20+j*2,10,-24+j*2);
    line(z,red,12,-40,9,-23);line(z,rose,-9,-17,-14,-9);line(z,red,-14,-9,-21,-4)
  }

  const paint=[null,coat,ledger,roll,grain,boots,pipe],pictures=[];
  function sprite(id){
    if(!pictures[id]){
      const z=sheet(60,60);z.translate(30,54);
      oval(z,'#120a238c',0,-1,23,3);
      paint[id](z);pictures[id]=z.canvas
    }
    return pictures[id]
  }
  function signal(z,x,y,t,read){
    z.translate(x,y);
    if(read){
      // A knotted tail replaces the loose signal, leaving the relic visible.
      for(const s of [-1,1]){
        line(z,wine,0,0,s*5,6,3);line(z,rose,0,0,s*5,6);
        oval(z,wine,s*4,-1,4,3);oval(z,red,s*4,-2,3,2)
      }
      pin(z,0,0);return
    }
    for(let j=0;j<31;j++){
      const u=j/30,f=round(u*(2*sin(j*.31-t*3)+sin(j*.12+t*1.9)));
      const h=5-Math.max(0,3-abs(28-j)*2);
      rect(z,night,-j,f-4,1,h+2);
      rect(z,j%16<9?red:wine,-j,f-3,1,h);
      rect(z,rose,-j,f-3);if(j>=5&&j<=23&&j%3===2)rect(z,paper,-j,f-1)
    }
    pin(z,0,0);
    const flicker=.5+.5*sin(t*3);
    glow(z,0,-1,19,'#ff4429',.51+.25*flicker);
    speck(z,0,-1,1+round(2*flicker),paper);
    for(let j=0;j<3;j++){
      const k=(t*.31+j/3)%1,a=-8-j*8+3*sin(k*5+j),b=-4-11*k;
      speck(z,a,b,k>.26&&k<.51?1:0,j===1?paper:sun)
    }
  }
  function draw(g,t,z,cam,w){
    const id=street(g);
    if(!id||abs(x(id)-cam)>w*.5+46)return;
    const [,u,v]=places[id],read=found(g,id),clock=calm?.matches?1.4:t;
    const rise=typeof terrain==='undefined'?0:round(terrain.at(g,x(id)));
    z.save();z.translate(round(x(id)-cam),218-rise);
    if(rise&&typeof townProps!=='undefined')townProps.footing(z,g,x(id),rise,18);
    glow(z,0,-19,43,id===5?'#199e95':'#ff772c',read?.11:.29,34);
    z.drawImage(sprite(id),-30,-54);
    if(id===5)glow(z,3,-22,22,'#35ffc7',.4+.09*sin(clock*3));
    if(!read)glow(z,-3,-1,26,'#ff8739',.41,5);
    signal(z,u,v,clock,read);
    z.restore()
  }
  return {x,hint,near,draw}
})();
