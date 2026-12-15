'use strict';
// A lord's seal appears behind them as they wind up. The same motif follows
// each committed target through release. encounters owns the shared warnings.
const duelArt=(()=>{
  const still=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  const floorY=218,ink='#140e24',light='#ffffed',mint='#73ffdd',sides=[-1,1];
  const palette=[null,
    ['#802437','#ff5527','#ffcc59'], // bronze
    ['#103987','#248cf5','#a4fdff'], // water
    ['#621342','#ee275d','#ffb794'], // thorn
    ['#a0451e','#ffaf23','#fff885'], // gilded glass
    ['#135159','#23ceb3','#c3ffb2'], // marsh light
    ['#591589','#dc59ff','#ffe0ff']  // song
  ];
  const styles={forge:1,brine:2,fang:3,sun:4,lantern:5,note:6};
  function stroke(z,col,x,y,u,v){
    line(z,ink,x-1,y-1,u-1,v-1,3);line(z,col,x,y,u,v)
  }
  function kite(z,x,y,w,h,c){
    for(let j=-h;j<=h;j++){
      const r=round(w*(1-abs(j)/h));
      rect(z,ink,x-r-1,y+j,2*r+3);
      rect(z,c[1],x-r,y+j,r+1);rect(z,c[2],x,y+j,r+1)
    }
    speck(z,x,y,1,light)
  }
  function arc(z,x,y,rx,ry,a,b,col,n=11){
    let u=x+rx*cos(a),v=y+ry*sin(a);
    for(let i=1;i<=n;i++){
      const k=lerp(a,b,i/n),p=x+rx*cos(k),q=y+ry*sin(k);
      stroke(z,col,u,v,p,q);u=p;v=q
    }
  }
  function seal(z,x,site,p,t){
    const c=palette[site],y=floorY-47,r=round((site===3||site===6?53:47)+5*p),turn=t*.46;
    glow(z,x,y,r+28,c[1],.24+.32*p);
    const count=[0,8,3,7,12,5,18][site];
    for(let j=0;j<count;j++){
      const u=tau/count,a=turn+u*j,b=a+u*.8;
      const dx=cos(a),dy=sin(a),v=x+r*dx,w=y+r*dy;
      if(site===1){
        // Interlocking teeth on a brass wheel.
        stroke(z,c[2],v,w,x+r*cos(b),y+r*sin(b));
        kite(z,v,w,3,4,c)
      }else if(site===2){
        arc(z,x,y,r,r,a,b,c[2]);
        arc(z,x+(r-6)*dx,y+(r-6)*dy,6,6,a,a-4.6,c[2],8);
        oval(z,c[2],x+(r-6)*dx,y+(r-6)*dy,2)
      }else if(site===3){
        arc(z,x,y,r,r,a,b,c[1],5);
        const tip=a+.27;
        poly(z,ink,[v,w,x+(r+11)*cos(tip),y+(r+11)*sin(tip),x+(r-4)*cos(tip),y+(r-4)*sin(tip)]);
        stroke(z,c[2],v,w,x+(r+10)*cos(tip),y+(r+10)*sin(tip))
      }else if(site===4){
        const l=r+(j%3?3:11);
        stroke(z,c[1],x+(r-5)*dx,y+(r-5)*dy,x+l*dx,y+l*dy);
        arc(z,x,y,r-3,r-3,a,b,c[2],4);
        if(!(j%3))speck(z,x+l*dx,y+l*dy,2,light)
      }else if(site===5){
        stroke(z,c[1],v,w,x+r*cos(a+u*2),y+r*sin(a+u*2));
        glow(z,v,w,15,c[1],.7);kite(z,v,w,3,6,c)
      }else{
        const l=r+6*sin(t*8+j*2);
        stroke(z,c[2],x+(r-7)*dx,y+(r-7)*dy,x+l*dx,y+l*dy);
        arc(z,x,y,r-9,r-9,a,b,c[1],3)
      }
    }
  }
  // These little emblems sit above the top of the marked region, away
  // from the common red arrow and the keeper's head.
  function lantern(z,x,y,c,t){
    glow(z,x,y,20,c[1],.7);
    oval(z,ink,x,y-9,4,5);oval(z,c[2],x,y-9,2,3);oval(z,ink,x,y-9,1,2);
    rect(z,ink,x-7,y-7,15,16);rect(z,c[0],x-6,y-6,13,14);
    rect(z,c[1],x-4,y-5,9,11);
    rect(z,c[2],x-3,y-6,1,12);rect(z,c[2],x+3,y-6,1,12);
    poly(z,light,[x-2,y+2,x-1,y-2,x+sin(t*9)*2,y-5,x+2,y+1,x,y+4]);
    for(const d of sides){
      rect(z,ink,x-8,y+7*d-1,17,3);rect(z,c[2],x-7,y+7*d,15)
    }
    stroke(z,c[1],x,y+9,x+sin(t*9)*3,y+13)
  }
  function eye(z,x,y,c){
    oval(z,ink,x,y,9,6);oval(z,c[1],x,y,8,5);
    oval(z,c[2],x,y,7,4);oval(z,ink,x,y,2,4);
    rect(z,light,x-2,y-2,2,2)
  }
  function hammer(z,x,y,c,w){
    rect(z,ink,x-3,y-20,7,19);rect(z,c[0],x-2,y-19,5,18);
    for(let j=10;j<19;j+=4)rect(z,c[2],x-2,y-j,5,2);
    rect(z,ink,x-w,y-8,2*w+1,17);
    rect(z,c[0],x-w+1,y-7,2*w-1,15);
    for(const d of sides){
      const u=x+(w-3)*d;
      rect(z,ink,u-3,y-10,7,21);rect(z,c[1],u-2,y-9,5,19);
      rect(z,c[2],u-1,y-9,3,16);rect(z,light,u,y-8,1,6)
    }
    rect(z,c[1],x-w+6,y-6,w*2-11,3);kite(z,x,y,4,6,c)
  }
  // The two forge hammers only descend if the falling bell missed both
  // fighters. Their inward stroke ends on the first frame of the echo.
  function bellHammers(z,s,cam,w){
    const m=s.marks[0],x=round(m.x-cam);
    if(s.broken||s.spent||abs(x)>w/2+80)return;
    const charge=s.echo?clamp(s.age/s.time):0;
    const recoil=s.echo?smooth(0,.18,s.age-s.time):0;
    if(recoil===1)return;
    const close=smooth(.74,1,charge)*(1-recoil);
    const spread=round(lerp(49+13*sin(PI*charge),round(.74*m.r)+9,close));
    const y=round(122+36*smooth(0,.74,charge)+38*close);
    const c=palette[1];
    z.save();
    z.globalAlpha*=(1-recoil)*(s.echo?1:smooth(0,.25,s.age));
    for(const d of sides){
      const a=x+d*51,b=x+d*spread;
      // Paired bronze pivots and strips of crimson cloth above the foundry.
      for(let j=1;j<=5;j++)rect(z,j%2?'#70293c':'#e3543d',a-3,6*j,7,6);
      oval(z,ink,a,40,10);oval(z,c[0],a,40,8);oval(z,c[2],a,40,6);
      oval(z,ink,a,40,4);rect(z,light,a-1,39,3,3);
      for(let i=0;i<2;i++){
        const off=i?3:-3;
        stroke(z,i?c[0]:c[2],a+off,46,b+off,y-15)
      }
      for(let i=0;i<5;i++){
        const k=i/5;
        rect(z,c[2],lerp(a,b,k)-3,lerp(47,y-15,k),7,2)
      }
      glow(z,b,y,24,c[1],.3+.55*charge);
      hammer(z,b,y,c,10);
      if(close>.65)speck(z,b-9*d,y,4,light)
    }
    z.restore()
  }
  function sword(z,x,y,c,len){
    const top=y-len;
    stroke(z,c[1],x,top-9,x,top+1);
    poly(z,ink,[x-5,top,x,top-3,x+5,top,x+4,y-8,x,y+3,x-4,y-8]);
    poly(z,c[1],[x-3,top,x,top,x,y,x-3,y-9]);
    poly(z,c[2],[x,top,x+3,top,x+3,y-9,x,y]);
    rect(z,light,x+2,top+3,1,Math.max(1,len-15));
    for(const d of sides)stroke(z,c[2],x,top,x+9*d,top-4);
    kite(z,x,top,3,4,c)
  }
  function emblem(z,x,y,site,p,t,double){
    const c=palette[site];
    glow(z,x,y,25,ink,.95,25,'source-over');glow(z,x,y,23,c[1],.44+.4*p);
    if(site===1)hammer(z,x,y,c,13);
    else if(site===2){
      oval(z,ink,x,y+2,8,9);oval(z,c[1],x,y+2,6,7);
      poly(z,c[2],[x-5,y+2,x,y-11,x+4,y+1,x,y+7]);
      speck(z,x-2,y,2,light)
    }else if(site===3)eye(z,x,y,c);
    else if(site===4)sword(z,x,y+14,c,21);
    else if(site===5)lantern(z,x,y,c,t);
    else{
      const u=double?x-6:x;
      oval(z,ink,u-2,y+4,6,4);oval(z,c[2],u-2,y+4,4,3);
      stroke(z,c[2],u+2,y+4,u+2,y-11);
      if(double){
        oval(z,ink,x+5,y+2,6,4);oval(z,c[2],x+5,y+2,4,3);
        stroke(z,c[2],x+9,y+2,x+9,y-13);
        stroke(z,c[2],u+2,y-11,x+9,y-13)
      }else stroke(z,c[2],u+2,y-11,u+9,y-8);
      for(const d of sides)arc(z,x,y,double?16:12,12,PI*(d+1)/2-.48,PI*(d+1)/2+.48,c[1],5)
    }
    if(p>.77)speck(z,x+8,y-10,round(2+8*(p-.77)),light)
  }
  function target(z,m,cam,w,site,p,t,bossX,double=false){
    if(m.v||m.style==='dash'||abs(m.x-cam)>w/2+23)return;
    // Leave space for the caster's danger icon when the keeper hugs them.
    const x=round(m.x-cam),y=Math.max(25,floorY-(m.height||80)-(abs(m.x-bossX)<30?43:18));
    emblem(z,x,y-(still?.matches?0:round((1-p)*7)),site,p,t,double)
  }
  function column(z,h,x,site,t){
    const c=palette[site],r=round(h.r),y=floorY-2,H=h.height||80;
    const p=clamp(h.age/.19),rise=still?.matches?1:smooth(0,.04,h.age);
    const top=y-H*rise,fall=y-12-(H-12)*(1-rise);
    glow(z,x,y-H/2,r+16,ink,.98,H,'source-over');
    glow(z,x,y-H/2,r+15,c[1],.86,H);
    rect(z,c[0]+'82',x-r,y-H,2*r+1,H);
    // Release breaks the warning rails apart into a spray of light.
    for(const d of sides){
      const u=x+d*r;
      rect(z,c[2],u,top,1,9);
      rect(z,light,u,y-9,1,9);
      for(let j=0;j<4;j++){
        const k=still?.matches?j/4:(h.age*3+j*.29)%1;
        rect(z,j%2?c[2]:light,u-d*(1+5*sin(k*PI)),y-k*H,1,3+j%2*3)
      }
    }
    if(site===1){
      for(let i=0;i<7;i++){
        const u=x+sin(i*4.7)*r*.68,v=y-H+sin(i*8+t*11)*10;
        const w=i%2?3:1;
        poly(z,c[1],[u-w,fall,u,v,u+w,fall]);line(z,c[2],u,v+10,u,fall)
      }
      for(let j=fall-21;j>y-H-3;j-=7){
        rect(z,ink,x-3,j-5,7,7);rect(z,c[0],x-2,j-4,5,6);
        rect(z,c[2],x-1,j-4,3);rect(z,c[1],x-1,j-3,1,4)
      }
      hammer(z,x,fall,c,Math.max(9,r-1));
      if(p>.2)for(const d of sides)for(let j=1;j<=4;j++){
        const u=x+d*j*r/5,v=y-15-abs(sin(j*4+t*8))*26;
        line(z,c[2],u,v,u-d*2,v+5)
      }
    }else if(site===2){
      for(let j=-2;j<=2;j++){
        const u=x+j*.29*r,v=top+j*j*6+sin(t*8+j)*5;
        const k=round(r*.22),w=u+j*3;
        poly(z,c[1],[u-k,y,u+j-3,v+14,w,v,u+j+3,v+13,u+k,y]);
        line(z,c[2],w,v,u,v+13,2);line(z,c[2],u,v+13,u-2*j,y,2);
        oval(z,c[2],w,v,k+1,4);oval(z,light,w-2,v-1,2);
        oval(z,c[2],u,v-8-j%2*3,1,2);
        if(j)arc(z,w,v+6,6,6,PI*1.5,PI*(1.5+Math.sign(j)*.8),c[2],6)
      }
      for(const d of sides)for(let i=1;i<=4;i++){
        const u=x+d*r*(.58+.09*i),v=y-i*10+sin(t*13+i)*3;
        oval(z,c[2],u,v,2);oval(z,c[1],u,v,1)
      }
    }else if(site===3){
      for(const d of sides){
        const u=x+d*r*.8;
        const v=lerp(y,top,.8);
        poly(z,ink,[x,y,u,y,u,v,x,top,x+d*4,v+9]);
        line(z,c[1],x+d*r*.4,y,u,v,3);line(z,c[1],u,v,x,top,2);
        for(let j=0;j<4;j++){
          const a=x+d*(.43+.11*j)*r,b=y-(j*.17+.15)*(y-top);
          poly(z,c[2],[a,b+4,a-d*r*.37,b-10,a,b-2])
        }
      }
      eye(z,x,top+10,c)
    }else if(site===4){
      const v=y-H+12;
      arc(z,x,v,12,12,0,tau,c[2],22);
      for(let i=0;i<8;i++){
        const a=i*PI/4;
        stroke(z,c[2],x+cos(a)*14,v+sin(a)*14,x+cos(a)*17,v+sin(a)*17)
      }
      for(const d of sides){
        const u=x+.61*r*d;
        line(z,c[1],u,v,u,y,2);line(z,light,u,v,u,y);
        kite(z,u,y-H*.49+sin(t*14)*8,3,8,c)
      }
      sword(z,x,fall+9,c,Math.max(16,round((H-16)*rise)))
    }else if(site===5){
      for(const d of sides)for(let i=1;i<=2;i++){
        const u=x+d*i*r*.38,v=top+sin(t*7+i*3+d)*9+13+i*11;
        poly(z,c[1],[x+d*3,y,u+d*4,y-14,u+d*3,v,u-d*6,v+20]);
        line(z,c[2],u,v,u+d*3,y-19);
        oval(z,c[2],u,v,4,5);rect(z,c[0],u-2,v-1,1,3);rect(z,c[0],u+2,v-1,1,3)
      }
      rect(z,c[1],x-1,top+20,3,y-top-20);
      lantern(z,x,top+7,c,t)
    }else{
      for(let j=-3;j<=3;j++){
        const u=x+r*j*.28,v=top+abs(j)*4+(1+cos(j*1.6+t*16))*8;
        rect(z,c[1],u-1,v,3,y-v);rect(z,c[2],u,v,1,y-v);
        speck(z,u,v,2,light)
      }
      for(let j=0;j<3;j++){
        const v=y-((t*120+j*H/3)%H);
        arc(z,x,v,r,4,0,tau,c[2])
      }
    }
    rect(z,c[1],x-r,y-1,2*r+1,5);rect(z,light,x-r,y,2*r+1,2);
    glow(z,x,y,r+14,c[2],.76,9)
  }
  function shot(z,h,x,site,t){
    const c=palette[site],d=Math.sign(h.v),y=floorY-10,r=round(h.r),lead=x+d*r;
    const tail=Math.min(43,round(h.age*abs(h.v)));
    glow(z,x,y,29,ink,.92,26,'source-over');glow(z,x-d*6,y,31,c[1],.82,20);
    for(let i=-2;i<=2;i++){
      const length=tail*(.7+.3*sin(t*11+i*9)),v=y+i*3;
      line(z,c[0],x,v,x-d*length,v+sin(t*13+i)*3,2);
      line(z,i===0?c[2]:c[1],x,v,x-d*length*.8,v)
    }
    if(site===1){
      kite(z,x,y,Math.max(4,r-1),8,c);
      for(let j=0;j<5;j++)speck(z,x-d*(8+j*6),y+sin(j+t*14)*7,1,c[2])
    }else if(site===2){
      const middle=d>0?0:PI;
      for(let i=0;i<4;i++)arc(z,x-d*i,y,r,9,middle-1.54,middle+1.54,i===3?c[2]:c[1],9)
    }else if(site===3){
      for(let i=0;i<6;i++){
        const a=i*PI/3+t*9;
        stroke(z,c[1],x,y,x+r*cos(a),y+9*sin(a))
      }
      eye(z,x,y,c)
    }else if(site===4){
      const a=x-d*12;
      poly(z,ink,[lead+2*d,y,a,y-6,a,y+7]);
      poly(z,c[2],[lead,y,a,y-4,a,y+4]);
      line(z,light,a,y,lead,y);stroke(z,c[1],a,y-8,a,y+8);kite(z,a,y,3,4,c)
    }else if(site===5){
      oval(z,ink,x,y,r,8);oval(z,c[1],x,y,r-1,6);
      oval(z,c[2],x+d*2,y,4,5);
      for(const s of sides)rect(z,ink,x+d*2+s*2,y-1,1,3)
    }else{
      for(let j=0;j<5;j++){
        const u=x+d*(r-2-j*4),k=5+3*sin(t*13+j);
        stroke(z,c[2],u,y-k,u,y+k)
      }
      kite(z,x,y,4,5,c)
    }
    speck(z,lead,y,2,light)
  }
  function dash(z,e,x,c,t){
    const d=e.dash.dir,len=Math.min(100,abs(e.x-e.dash.from));
    for(let j=0;j<7;j++){
      const a=x-d*len*(1-.13*j),v=floorY-10-j*8;
      const b=v+sin(j*5+t*7)*6;
      line(z,c[0],a,b,x,v,3);line(z,c[1],a,b,x,v);
      if(j%2)kite(z,a,b,4,2,c)
    }
  }
  function blink(z,e,x,cam,c){
    const u=round(e.blinkFrom-cam),p=clamp(1-e.blink/.28);
    const y=floorY-42;
    z.globalAlpha*=1-p;
    for(const side of sides){
      const a=side<0?u:x,rx=7+15*(side<0?p:1-p);
      arc(z,a,y,rx,42,0,tau,c[2],29);glow(z,a,y,rx+12,c[1],.87,52)
    }
    for(let j=0;j<13;j++){
      const f=j/12;
      speck(z,lerp(u,x,f),y-31*sin(f*PI)+sin(j*59)*9,1+j%2,c[2])
    }
  }
  function opening(z,x,t){
    const y=floorY-97;
    glow(z,x,y,32,ink,.8,14,'source-over');glow(z,x,y,32,mint,.66,14);
    for(let j=0;j<4;j++){
      const a=j*PI/2+.33;
      arc(z,x,y,20,7,a,a+.91,mint,6);
      speck(z,x+20*cos(a),y+7*sin(a),1,light)
    }
    for(const s of sides)kite(z,x+s*26,y+sin(t*6)*2,2,3,[ink,mint,light]);
    stroke(z,mint,x-5,y-2,x,y+3);stroke(z,mint,x+5,y-2,x,y+3);
    speck(z,x,y+3,2,light)
  }
  // Each throne has two illuminated carvings. Cut them once on the same
  // pixel grid as the chamber. The moving lights are painted separately.
  const carvings=[];
  function carving(site,turned){
    const id=site*2+Number(turned);
    if(carvings[id])return carvings[id];
    const z=sheet(97,57),x=48,y=28,c=palette[site],gold='#ffca63';
    if(site===1){
      // Bellwake's foundry bell splits along the fault in the bronze.
      for(const d of sides){
        stroke(z,gold,x,y-17,x+d*29,y-17);
        for(let j=0;j<4;j++){
          const a=x+d*(24+j*5),b=y-17+j*7;
          stroke(z,c[0],a,b,a+d*5,b+7);oval(z,ink,a,b,3);oval(z,gold,a,b,2);rect(z,ink,a,b)
        }
      }
      oval(z,ink,x,y-17,6);oval(z,gold,x,y-17,4);oval(z,ink,x,y-17,2);
      oval(z,ink,x,y+15,6);oval(z,gold,x,y+15,4);
      for(let i=-13;i<16;i++){
        const r=round(i<-8?6+(i+13)*1.45:13+Math.max(0,i-4)**2*.07);
        rect(z,ink,x-r-1,y+i,2*r+3);
        if(i===15)break;
        rect(z,i===10||i===-6?gold:c[0],x-r,y+i,2*r+1);
        rect(z,i>10?gold:'#d66a32',x-r+2,y+i,r+4);
        rect(z,i>10?light:gold,x-r+4,y+i,3)
      }
      if(turned){
        for(const d of sides)poly(z,c[1],[x,y+17,x+d*9,y+12,x+d*4,y-3,x+d*2,y+6,x,y-22]);
        poly(z,light,[x-5,y+16,x+1,y+1,x-3,y-1,x+3,y-12,x,y-2,x+5,y,x+1,y+16])
      }else kite(z,x,y+1,4,6,c)
    }else if(site===2){
      // A crown emerges above a pair of breaking waves.
      for(const d of sides){
        const a=x+d*24,b=y+(turned?-7:8);
        poly(z,c[0],[x,y+12,a,b-10,x+44*d,y+12,x+18*d,y+18]);
        oval(z,ink,a,b,12,11);oval(z,c[2],a,b,11,10);
        oval(z,c[1],a-d,b+3,10,10);oval(z,c[0],a-d*4,b+3,8,7);
        oval(z,c[2],a-d*6,b-3,5,4);oval(z,light,a-d*9,b-5,2);
        oval(z,c[2],a-d*13,b-12,1);
        poly(z,c[1],[a+7*d,b-4,x+42*d,y+11,a+5*d,y+13,a+3*d,b+7]);
        line(z,c[2],a+d*7,b-6,a+d*10,b);
        stroke(z,c[2],a+d*12,b,x+d*43,y+11)
      }
      for(let i=0;i<2;i++){
        const b=16-i*2,h=(turned?24:16)-i*3;
        poly(z,i?gold:ink,[x-b,y-h+6,x-7,y-1,x,y-h,x+7,y-1,x+b,y-h+6,x+b-3,y+10-i,x-b+3,y+10-i])
      }
      stroke(z,light,x-13,y+9,x+13,y+9);kite(z,x,y,4,7,c);
      for(let j=0;j<3;j++)rect(z,j===1?light:c[1],x-17+j*4,y+13+j*3,35-j*8)
    }else if(site===3){
      // Bone petals unfold to reveal the brood's other eyes.
      for(const d of sides)for(let j=-1;j<=1;j++){
        const a=x+d*(turned?41:29),b=y+j*20;
        poly(z,ink,[x,y-7,a-d*14,b-6,a,b-3,a-d*7,b+8,x,y+9]);
        poly(z,'#944469',[x,y,a-d*12,b-4,a-d*2,b-2,a-d*10,b+5,x,y+6]);
        line(z,c[2],x,y,a-d*3,b-2,2)
      }
      for(const d of sides){
        kite(z,x,y+d*10,8,12,c);
        if(turned)eye(z,x+24*d,y-1,c)
      }
      oval(z,ink,x,y,15,12);oval(z,c[0],x,y,13,10);eye(z,x,y,c)
    }else if(site===4){
      // The winged noon sun eclipses, leaving the outer blades alight.
      for(const d of sides)for(let j=0;j<4;j++){
        const a=x+d*(46-j*5),b=y-20+j*10;
        poly(z,ink,[x,y-7+j*4,a,b,a-d*8,b+10,x,y+6+j*3]);
        poly(z,'#ffe5a1',[x,y-5+j*4,a-d*3,b+2,a-d*9,b+8,x,y+4+j*3]);
        line(z,c[1],x,y+j*4,a-d*6,b+4)
      }
      for(let i=0;i<8;i++){
        const a=i*PI/4;
        kite(z,x+18*cos(a),y+18*sin(a),3,turned?8:4,c)
      }
      oval(z,ink,x,y,17);oval(z,c[1],x,y,15);oval(z,c[2],x,y,13);
      if(turned)oval(z,'#691536',x-2,y-1,12);
      kite(z,x,y,4,8,c)
    }else if(site===5){
      // Empty crossing, then the souls take their seats in the ferry.
      for(const d of sides){
        const u=x+d*19;
        if(turned){
          poly(z,c[1],[u-6,y-5,u+6,y-5,u+9,y+9,u-9,y+8]);
          oval(z,ink,u,y-7,7,8);oval(z,c[2],u,y-7,6,7);
          for(const s of sides)rect(z,c[0],u+s*2,y-9,2,4)
        }
        stroke(z,gold,x,y+13,x+d*43,y-17)
      }
      lantern(z,x,y-6,c,0);
      poly(z,ink,[x-42,y-4,x-22,y+5,x+22,y+5,x+42,y-4,x+26,y+16,x-26,y+16]);
      for(const d of sides){
        poly(z,c[0],[x,y+6,x+24*d,y+6,x+37*d,y,x+25*d,y+13,x,y+13]);
        line(z,gold,x+23*d,y+6,x+d*37,y,2)
      }
      rect(z,gold,x-23,y+6,47,2);kite(z,x,y+10,4,6,c);
      for(let j=0;j<3;j++)rect(z,c[j?1:2],x-28+j*6,y+17+j*2,57-12*j)
    }else{
      // The pipes lengthen inside the suspended sounding ring.
      for(const d of sides){
        const a=d<0?PI:0;
        arc(z,x,y,33,22,a-1.08,a+1.08,gold,17);
        arc(z,x,y,38,26,a-.47,a+.47,c[1],9);
        kite(z,x+33*d,y,3,6,c)
      }
      for(let j=-3;j<=3;j++){
        const u=x+7*j,h=turned?23-abs(j)*4:7+abs(j)*3;
        rect(z,ink,u-3,y-h-1,7,h*2+3);rect(z,c[0],u-2,y-h,5,2*h+1);
        rect(z,gold,u-1,y-h,2,h*2);rect(z,c[2],u-2,y-h,5,2);
        rect(z,c[1],u-2,y+h-1,5,2)
      }
      kite(z,x,y,7,13,c)
    }
    return carvings[id]=z.canvas
  }
  // Lights detach from the carving, cross the chamber and find a home
  // at the hearth. Keep them above the keeper and the damage markers.
  function ornament(z,x,y,site,d,t){
    const c=palette[site];
    glow(z,x,y,18,c[1],.77);
    if(site===1){
      oval(z,ink,x,y+4,3);oval(z,c[2],x,y+4,2);
      oval(z,ink,x,y-1,5,6);oval(z,c[1],x,y-1,4,5);
      rect(z,ink,x-7,y+1,15,4);rect(z,c[2],x-6,y+2,13,2);
      rect(z,light,x-2,y-4,2,5)
    }else if(site===2){
      const tail=x-d*(11+2*sin(t*8));
      poly(z,ink,[x,y,tail,y-6,tail+d*2,y,tail,y+6]);
      poly(z,c[1],[x,y,tail+d*2,y-4,tail+d*3,y,tail+d*2,y+4]);
      oval(z,ink,x,y,7,5);oval(z,c[2],x,y,6,4);
      rect(z,c[1],x-3,y+1,7,2);rect(z,ink,x+3*d-1,y-2,2,2);
      oval(z,light,x+8*d,y-6,1)
    }else if(site===3){
      for(const s of sides){
        const a=x+s*(6+2*sin(t*9));
        oval(z,ink,a,y-3,5,5);oval(z,'#edd1ff',a,y-3,4,4);
        oval(z,c[1],a,y-3,2);oval(z,ink,x+s*4,y+3,4,3);oval(z,c[2],x+s*4,y+3,3,2);
        stroke(z,c[2],x,y,x+3*s,y-6)
      }
      rect(z,ink,x-1,y-3,3,9);rect(z,light,x,y-2,1,6)
    }else if(site===4){
      poly(z,ink,[x-7*d,y+6,x-3*d,y-4,x+9*d,y-9,x+5*d,y+2,x-d,y+6]);
      poly(z,c[2],[x-6*d,y+5,x-2*d,y-3,x+7*d,y-7,x+4*d,y+1,x,y+4]);
      line(z,c[1],x-8*d,y+7,x+6*d,y-6,2);speck(z,x+7*d,y-7,2,light)
    }else if(site===5){
      rect(z,ink,x-5,y-7,11,14);rect(z,c[1],x-4,y-5,9,10);
      rect(z,c[2],x-2,y-4,5,8);rect(z,light,x,y-2,1,5);
      for(const s of sides)rect(z,'#ffcd6b',x-5,y+s*6,11);
      stroke(z,c[2],x,y+7,x+sin(t*5)*3,y+10)
    }else{
      oval(z,ink,x-2,y+4,5,4);oval(z,c[2],x-2,y+4,4,3);
      stroke(z,c[2],x+2,y+4,x+2,y-8);
      stroke(z,c[1],x+2,y-8,x+7,y-5)
    }
  }
  function procession(z,a,cam,w,t){
    const q=a.town,s=q.pageant,{site,act}=s,c=palette[site];
    const fall=act==='fall',turn=act==='turn',fixed=still?.matches;
    const p=fixed?(fall?1:.6):clamp(s.age/s.duration);
    const edge=Math.max(0,w/2-52),x=round(fall?s.x-cam:clamp(s.x-cam,-edge,edge));
    const heart=round(q.heart-cam);
    const enter=fall||turn?0:1-smooth(0,.38,p);
    const cx=round(x+(site===5?enter*66*(s.dir||1):0)),y=round(71+enter*(site===1?-35:25));
    if(fall&&p===1&&abs(heart)>w/2+106)return;
    z.save();
    if(a.drained)z.globalAlpha*=a.extinguished ? .27 : .48;
    const alpha=z.globalAlpha;
    if(!fall||p<.35){
      const f=fall?1-smooth(.06,.35,p):smooth(0,.16,p)*(1-smooth(.77,1,p));
      z.globalAlpha=alpha*f;
      const opened=fall||turn&&p>.29;
      glow(z,cx,y,78,ink,.97,52,'source-over');
      glow(z,cx,y,66,c[1],opened?.93:.53,45);
      z.drawImage(carving(site,opened),cx-48,y-28);
      if(turn&&p>.29&&!fixed)speck(z,cx,y,round(11*(1-smooth(.29,.52,p))),light);
      z.globalAlpha=alpha
    }
    for(const d of sides)for(let i=0;i<3;i++){
      const phase=t+i*1.8+d,k=fixed?p:clamp((p-.049*i)/.9);
      let u,v;
      if(fall){
        // Bell ropes, lantern cords and chime strings catch on the gallery.
        const hook=heart+d*(31+25*i),b=108-i*8;
        const hangs=site===1||site===5||site===6;
        const r=smooth(.12,.98,k),swing=sin(k*PI);
        u=lerp(x+d*(11+17*i),hook,r)+d*12*swing;
        v=lerp(103+i*6,b,r)-(37+i*7)*swing;
        // Dipping shoal, fluttering brood, feathers spiralling out and
        // marsh lamps rising one after the other from the empty boat.
        if(site===2)v+=sin(k*9+phase)*swing*20;
        if(site===3)u+=sin(phase*5)*swing*18;
        if(site===4)v+=d*swing*24;
        if(site===5)v+=swing*(i*9-12);
        if(site===6)v+=sin(phase*3)*swing*11;
        if(hangs&&k>.68){
          z.globalAlpha=alpha*smooth(.68,.98,k);
          const top=site===6?70:b-31-6*i;
          if(i===0)stroke(z,'#d89a51',heart,top+4,hook,top);
          else stroke(z,'#d89a51',hook-d*25,site===6?top:top+14,hook,top);
          stroke(z,'#d89a51',hook,b-7,hook,top);
          kite(z,hook,top,3,5,c);
          z.globalAlpha=alpha
        }
        if(!hangs){
          if(site===4){
            u-=d*9*i*r;v-=i*4*r
          }else{
            u+=3*cos(phase*1.9);v+=7*sin(phase*2)
          }
        }
        z.globalAlpha=alpha*smooth(0,.12,k)
      }else{
        const spread=turn?smooth(.22,.56,k):1-smooth(.05,.49,k);
        u=cx+d*(49+20*i+spread*26);
        v=y+12-i*9+sin(phase*4)*5+spread*(site===1?-30:18);
        if(site===2)v+=8*sin(phase*2);
        if(site===3)v+=d*9*cos(phase*3);
        if(site===4)v-=spread*36;
        if(site===5)v+=i*11;
        if(site===6)v+=10*sin(phase*6);
        z.globalAlpha=alpha*smooth(0,.2,k)*(1-smooth(.72,1,k))
      }
      if(z.globalAlpha>.01&&abs(u)<w/2+24)ornament(z,round(u),round(v),site,d,phase);
      z.globalAlpha=alpha
    }
    z.restore()
  }
  // Draw moving spells after the actors, so even the first frames of a
  // close-range volley are visible against the caster's cloak.
  function projectile(z,h,cam,time){
    if(!h.arcane||!h.v||h.age<0||h.spent||h.ally||h.friendly)return;
    const site=h.site||styles[h.style];
    if(!palette[site])return;
    z.save();
    shot(z,h,round(h.x-cam),site,still?.matches?0:time);
    z.restore()
  }
  function draw(z,g,cam,w,time){
    const e=g.enemies.find(e=>e.boss&&!e.gone),site=e?.lordSite;
    const a=g.drop?.raid,q=a?.town,scene=q?.pageant;
    const clear=e&&!e.cast&&!e.dash&&!e.exposed&&!q?.royal&&
      !g.hazards.some(h=>h.arcane&&!h.spent&&!h.v&&!h.ally&&!h.friendly);
    if(palette[scene?.site]&&!a.defense&&(scene.act==='fall'||clear&&scene.site===site))
      procession(z,a,cam,w,still?.matches?0:time);
    if(!palette[site])return;
    const x=round(e.x-cam),c=palette[site],t=still?.matches?0:time,cast=e.cast;
    z.save();
    const alpha=z.globalAlpha;
    const toll=q?.royal;
    // Keep the throne lit in sympathy with each cast. Suppress the carving
    // around live attacks so the only overhead symbols are the real tells.
    if(!scene&&q?.duel&&!a.defense&&abs(q.boss-cam)<w/2+70){
      const u=round(q.boss-cam);
      if(cast?.arcane||toll){
        const chant=toll||cast;
        const p=clamp(toll?chant.age/chant.time:1-chant.left/chant.time);
        const intensity=still?.matches ? .32 : .18+.59*p;
        glow(z,u,68,76,c[1],intensity,62)
      }else if(e.turned&&clear){
        z.globalAlpha*=.75;
        glow(z,u,68,54,ink,.89,42,'source-over');
        z.drawImage(carving(site,true),u-48,40);
        z.globalAlpha=alpha
      }
    }
    if(site===1&&toll?.fierce)bellHammers(z,toll,cam,w);
    if(e.finale&&!scene&&abs(x)<w/2+58){
      if(toll?.finale)seal(z,x,site,clamp(toll.age/toll.time),t);
      if(!e.exposed&&!cast&&!e.dash){
        for(const k of [-1,0,1])kite(z,x+10*k,floorY-76+4*abs(k),3,5,c)
      }
    }
    if(e.blink>0&&Number.isFinite(e.blinkFrom)){
      blink(z,e,x,cam,c);z.globalAlpha=alpha
    }
    if(cast?.arcane){
      const elapsed=cast.time-cast.left;
      if(abs(x)<w/2+68)seal(z,x,site,clamp(elapsed/cast.time),t);
      const double=cast.type==='call';
      for(const m of cast.marks){
        if(double&&m.lag)continue;
        target(z,m,cam,w,site,clamp(elapsed/(cast.time+(m.lag||0))),t,e.x,double)
      }
    }
    if(e.dash?.arcane&&abs(x)<w/2+106)dash(z,e,x,c,t);
    if(e.exposed>0&&abs(x)<w/2+32)opening(z,x,t);
    for(const h of g.hazards){
      if(!h.arcane||h.v||h.ally||h.friendly||abs(h.x-cam)>w/2+h.r+52)continue;
      const id=h.site||styles[h.style]||site;
      if(h.age<0){
        target(z,h,cam,w,id,clamp(1+h.age/(h.windup||h.lag)),t,e.x);continue
      }
      // A hit can spend the column on its third frame. Keep the impact
      // visible long enough to see what landed, then dim the afterimage.
      if(h.spent||h.age>=.19){
        z.globalAlpha=alpha*(1-.64*smooth(.07,.19,h.age))*(1-smooth(.19,h.life,h.age))
      }
      column(z,h,round(h.x-cam),id,t);z.globalAlpha=alpha
    }
    z.restore()
  }
  return {draw,projectile}
})();
