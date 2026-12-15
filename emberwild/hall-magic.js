'use strict';
// The outer keeps share the combat clock and warning rails with the inner
// islands. The spectacle in the air always resolves at the marked footprint.
const hallMagic=(()=>{
  const ground=217,ink='#160d26',ivory='#fffada',gold='#ffbd45',red='#ff455f',
    mint='#77fff1',violet='#cf83ff',sides=[-1,1];
  const still=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  function star(z,x,y,r,fill){
    poly(z,ink,[x,y-r-2,x+3,y-3,x+r+2,y,x+3,y+3,x,y+r+2,x-3,y+3,x-r-2,y,x-3,y-3]);
    poly(z,fill,[x,y-r,x+2,y-2,x+r,y,x+2,y+2,x,y+r,x-2,y+2,x-r,y,x-2,y-2]);
    speck(z,x,y,1,ivory)
  }
  // A long anticipatory hover keeps the sword out of the combat space.
  // The tip arrives at ground level exactly as the red rails fill.
  function verdict(z,x,r,p,age,t){
    const y=ground-64-round(76*(1-p**7)),spread=r-5;
    glow(z,x,y,44,'#761423',.75,54,'source-over');
    glow(z,x,y,35,'#ff7b21',.6+.26*p,63);
    for(let i=0;i<12;i++){
      const angle=i*PI/6+t*.35,u=cos(angle),v=sin(angle);
      const tip=18+(i%3===0?7:2);
      line(z,gold,x+u*15,y+v*15,x+u*tip,y+v*tip);
      if(i%3===0)speck(z,x+u*tip,y+v*tip,2,ivory)
    }
    oval(z,ink,x,y,16);oval(z,gold,x,y,15);oval(z,'#971e3d',x,y,14);
    oval(z,'#47172f',x,y,11);
    for(let i=0;i<8;i++){
      const a=i*PI/4-t*.38;
      rect(z,ivory,x+cos(a)*12-1,y+sin(a)*12-1,2,2)
    }
    rect(z,ink,x-3,y-25,7,26);rect(z,'#bf6332',x-1,y-25,3,26);
    for(let j=0;j<3;j++)rect(z,gold,x-2,y-23+j*4,5,1);
    star(z,x,y-28,6,gold);
    for(let j=0;j<=64;j++){
      const b=round((1-j/64)**.7*(j<9?6:8)),v=y+j;
      rect(z,ink,x-b-1,v,b*2+3);
      rect(z,'#cc4232',x-b,v,b*2+1);rect(z,gold,x-b,v,b+1);
      rect(z,ivory,x-b,v,b>3?2:1);rect(z,'#ffda64',x+b,v);
      if(b>2)rect(z,'#841732',x,v)
    }
    for(const d of sides){
      const u=x+d*spread;
      line(z,ink,x-3,y-2,u-3,y-9,7);
      line(z,'#c86328',x-2,y-1,u-2,y-8,5);
      line(z,ivory,x,y-1,u,y-8);star(z,u,y-7,4,gold);
      if(age<0){
        for(let i=0;i<3;i++){
          const v=(t*1.3+i*.33)%1;
          speck(z,x+d*(r-5-i*4),ground-10-v*58,1+round(v),gold)
        }
      }else if(!still?.matches){
        const h=clamp(age/.36);
        for(let j=0;j<6;j++){
          const u=x+d*(4+h*(r+5*j)),v=ground-2-(9+6*j)*sin(PI*h);
          line(z,j%2?ivory:gold,u,v,u-d*4,v+4)
        }
      }
    }
    star(z,x,y+1,10,red);glow(z,x,y,12,gold,.8);
    if(age>=0)glow(z,x,ground-5,r+16,gold,1-smooth(.06,.38,age),43)
  }
  function skiff(z,x,y,d){
    // The raised prow points toward the two lamps on the landing.
    const prow=x+23*d,stern=x-20*d;
    glow(z,x,y-3,38,'#56c3fc',.43,19);
    line(z,ink,x-6*d-1,y-31,x+4*d-1,y+5,3);
    line(z,'#8dbbe5',x-6*d,y-31,x+4*d,y+5);
    line(z,ink,x-8*d-1,y-30,x+7*d-1,y-32,3);
    line(z,mint,x-8*d,y-29,x+7*d,y-31);
    const lamp=x+5*d;
    rect(z,ivory,lamp,y-31,1,5);
    rect(z,ink,lamp-3,y-27,7,10);rect(z,'#4dadff',lamp-2,y-26,5,7);
    rect(z,ivory,lamp-1,y-25,3,5);glow(z,lamp,y-23,14,mint,.66);
    poly(z,ink,[stern,y-7,x,y-4,prow,y-13,x+17*d,y-1,x+9*d,y+3,x-13*d,y+3]);
    poly(z,'#32658d',[stern+3*d,y-5,x,y-2,prow-3*d,y-10,x+15*d,y-1,x+7*d,y+1,x-12*d,y+1]);
    line(z,mint,stern,y-7,x,y-4);line(z,mint,x,y-4,prow,y-13);
    line(z,'#abfbff',x-12*d,y+1,x+7*d,y+1);
    rect(z,ivory,prow-1,y-15,3,3);speck(z,prow,y-13,3,mint);
    for(let j=0;j<3;j++)rect(z,'#9ad6ff',stern-d*5-j*3,y+j*2,8+j*3)
  }
  function crossing(z,s,cam,w,t,age){
    const x=round(s.shoal-cam),r=s.safe,p=clamp(s.age/s.time);
    const left=Math.max(-w/2-3,s.left-cam),right=Math.min(w/2+3,s.right-cam);
    const top=ground-s.height,depth=age<0?4+round(p*4):s.height;
    for(const d of sides){
      const a=round(d<0?left:Math.max(left,x+r+1)),b=round(d<0?Math.min(right,x-r):right);
      if(a>=b)continue;
      rect(z,'#080e2fc4',a,top,b-a,s.height+2);
      rect(z,'#214281',a,ground-depth,b-a,depth);
      for(let u=a;u<b;u+=3){
        const y=ground-depth-round(sin(u*.23+d*t*5)+sin(u*.08+d*t*7));
        const l=Math.min(3,b-u);
        rect(z,'#36a8d1',u,y,l,4);rect(z,'#c4f9ff',u,y,l);
        if(!(u%4))rect(z,'#82bdff',u,y+4,l)
      }
      if(age<0){
        const boat=x+d*(r+30+(still?.matches?106:(1-p)*166));
        if(boat>a+23&&boat<b-23)skiff(z,boat,ground-depth-2,-d)
      }
      const n=Math.max(1,floor((b-a)/40));
      for(let j=0;j<n;j++){
        const u=round(a+(j+.5)*(b-a)/n);
        glow(z,u,ground-5,28,age<0?gold:mint,.57,19);
        if(age<0){
          const y=top+4-round(5*p);
          for(const sign of sides){
            line(z,ink,u-2,y-2,u+sign*5-2,y+3,5);
            line(z,gold,u-1,y-1,u+sign*5-1,y+4,3);
            line(z,ivory,u,y,u+sign*5,y+5)
          }
        }else{
          for(let k=-1;k<=1;k++)rect(z,ivory,u+k*6,top-(8+k*3)*sin(age*9+j*.4),2,4)
        }
      }
      rect(z,ink,a,ground-1,b-a,6);rect(z,'#9f531b',a,ground,b-a,4);
      rect(z,gold,a,ground,(b-a)*p,3);rect(z,ivory,a,ground,(b-a)*p)
    }
    if(abs(x)>w/2+r+16)return;
    // The dry dock is as wide as the actual safe zone, including both posts.
    rect(z,ink,x-r,ground,2*r+1,6);
    rect(z,mint,x-r,ground,2*r+1,2);
    glow(z,x,ground,r+8,mint,.5,17);
    for(const d of sides){
      const u=x+d*r,y=ground-25;
      rect(z,ink,u-3,y-3,7,31);rect(z,'#418ca7',u-1,y,3,26);
      rect(z,ivory,u,y,1,25);
      rect(z,ink,u-5,y-6,11,14);rect(z,mint,u-3,y-5,7,11);
      rect(z,ivory,u-1,y-3,3,7);rect(z,mint,u-4,y+7,9);
      poly(z,ink,[u-7,y-5,u,y-13,u+7,y-5]);
      rect(z,mint,u-5,y-6,11);speck(z,u,y-12,2,mint);
      glow(z,u,y,20,mint,.76)
    }
    star(z,x,ground-7,5,mint)
  }
  function chord(z,x,r,p,age,t){
    const y=103,hit=age>=0,voices=r>=14?2:1;
    glow(z,x,y-11,r+21,'#430e66',.89,42,'source-over');
    glow(z,x,y,r+14,violet,.62,34);
    for(let j=-voices;j<=voices;j++){
      const u=x+j*6,b=y+5-abs(j)*3;
      const h=round(23+(2-abs(j))*8+sin(t*9+j)*3);
      rect(z,ink,u-3,b-h,7,h+2);rect(z,'#975164',u-2,b-h+1,5,h-1);
      rect(z,gold,u-2,b-h+1,2,h-2);rect(z,ivory,u-2,b-h+2,1,h-3);
      rect(z,ink,u-2,b-12,5,6);rect(z,violet,u-1,b-9,3,2);
      rect(z,gold,u-3,b-h,7,2);rect(z,ivory,u-2,b-h,4);
      rect(z,'#fa8bd0',u-2,b-1,5,2)
    }
    const radius=voices*6+3;
    rect(z,ink,x-radius,y+2,2*radius+1,6);
    rect(z,gold,x-radius+1,y+3,2*radius-1,2);
    star(z,x,y+5,6,hit?ivory:violet);
    const reach=hit?ground-1:y+12+round(74*p*p);
    for(const d of sides){
      let prev=x;
      for(let v=y+10;v<reach;v+=4){
        const u=x+d*round((r-3)*sin(v*.16+t*11)*(.36+.55*p));
        if(hit)line(z,'#e33289',prev-1,v-1,u-1,v+3,3);
        line(z,hit?ivory:violet,prev,v,u,v+4);
        prev=u
      }
    }
    if(!hit){
      // A single descending note lands on the beat. The echo is wider.
      const b=ground-11-round((1-p)*72);
      oval(z,ink,x-1,b,5,4);oval(z,'#ffd5fc',x-1,b,4,3);
      rect(z,ink,x+1,b-14,4,14);rect(z,ivory,x+2,b-13,2,13);
      line(z,ivory,x+3,b-13,x+7,b-10,2)
    }else{
      const u=clamp(age/.35);
      rect(z,'#fffaff85',x-2,y+10,5,ground-y-10);
      for(let k=0;k<3;k++){
        const v=ground-6-((u+k/3)%1)*94;
        line(z,ivory,x-r+2,v,x+r-2,v)
      }
      glow(z,x,ground-30,r+9,'#ff5787',1-u,52)
    }
  }
  function draw(z,g,s,cam,w,t,rail){
    const site=g.drop.raid.site,age=s.age-s.time;
    if(still?.matches)t=0;
    z.save();
    if(site===5){
      z.globalAlpha=1-smooth(s.hot,.43,age);
      crossing(z,s,cam,w,t,age)
    }else for(const m of s.marks){
      const x=round(m.x-cam),life=age-m.delay;
      if(abs(x)>w/2+m.r+37||life>.43||m.delay&&age<.16)continue;
      const p=clamp(1+life/(m.delay?m.delay-.16:s.time));
      z.globalAlpha=1-smooth(s.hot,.43,life);
      rail(z,x,m.r,p,104);
      if(site===4)verdict(z,x,m.r,p,life,t);
      else chord(z,x,m.r,p,life,t)
    }
    z.restore()
  }
  return {draw}
})();
