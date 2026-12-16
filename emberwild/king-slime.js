'use strict';
// The crown is part of the canopy. When the king jumps the jewel hangs for a
// beat, then follows his arc. Each attack commits to its marks at first light.
const kingSlime=(()=>{
  const west=-1445,east=-998,seat=-1250;
  const motion=globalThis.gameAccess?.motion||(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)'));
  const ink='#100f28',deep='#262254',copper='#b05b2f',wine='#743445',gold='#ffb639',
    honey='#ffe576',milk='#ffffde',ember='#ff552e',aqua='#3feada',ice='#bbfff3';
  const dew=['#1a386c','#136a93','#1baaaf','#58ecd7','#b4fae6'];
  const gale=['#2d2361','#45439b','#557bd0','#67d9ff','#d9faff'];
  const ground=(g,x)=>218-round(woodland.at(x,g));
  function reset(g){
    delete g.slimeKing;
    if(g.campaign.town.crown)return;
    // With the worn blade this takes about 20–26 s of close pursuit.
    // The wild swords can still earn a faster win through both phases.
    const hp=96;
    const e=g.slimeKing={id:90,x:seat,kind:'slime',species:'kingSlime',king:true,boss:true,
      name:'King Slime',hp,max:hp,awake:false,facing:1,phase:0,stagger:0,push:0,flash:0,
      gone:false,hop:28,rise:0,landing:0,cast:null,cd:.65,second:false,beat:0,turn:0};
    g.enemies.push(e)
  }
  function fell(g,e,emit,progress){
    if(e!==g.slimeKing||e.fallen||g.campaign.town.crown)return;
    e.gone=true;e.cast=null;e.splash=null;e.fallen={age:0,x:e.x,y:ground(g,e.x)-e.rise};
    emit('sound','slimePop',e.x-g.x);
    foundations.victory(g,emit,progress);
    woodlandLoot.roll(g,'slime',emit,progress,e.x-18)
  }
  function begin(g,e,emit){
    // The leap teaches timing before the volley and shorter second bounce.
    // Flanking the royal dais invites a volley instead of a short leap.
    const sequence=e.second?['rain','leap','skip']:['leap','rain'];
    const type=g.x>east+26||g.x<west-26?'rain':sequence[e.beat++%sequence.length];
    const rain=type==='rain',skip=type==='skip';
    const wind=skip?.48:rain?.78:e.second?.57:.75,travel=skip?.37:rain?.38:.49;
    const to=rain?clamp(g.x,-1484,-870):clamp(g.x,west,east);
    const marks=rain?(e.second?[-82,0,82]:[-94,0,94]).map(d=>to+d).filter(x=>x>=-1490&&x<=-870):[to];
    e.cast={type,wind,travel,age:-wind,from:e.x,to,marks,r:rain?22:skip?31:41};
    emit('sound',rain?'peal':'undertide',e.x-g.x)
  }
  function tick(g,dt,playerHit,emit){
    const e=g.slimeKing;
    if(!e)return;
    if(e.gone){
      if(e.fallen&&(e.fallen.age+=dt)>1.48)delete g.slimeKing;
      return
    }
    e.phase=(e.phase+dt*2.7)%tau;
    e.flash=Math.max(0,e.flash-dt);e.stagger=Math.max(0,e.stagger-dt);
    e.push=0;
    e.landing=Math.max(0,e.landing-dt);
    if(e.splash&&(e.splash.age+=dt)>.43)e.splash=null;
    if(!e.awake){
      if(g.x>seat+213&&e.hp===e.max)return;
      e.awake=true;emit('sound','rulerArrival',1)
    }
    const a=e.cast;
    if(!a){
      if(!e.second&&e.hp<=e.max*.5){
        e.second=true;e.turn=e.cd=.87;e.beat=0;
        emit('sound','rulerTurn',1)
      }
      e.cd=Math.max(0,e.cd-dt);
      e.turn=Math.max(0,e.turn-dt);
      // The first squash is an opening. Then the royal jelly springs back
      // to a fresh patch, leaving the keeper a clear lane to follow.
      if(e.rebound){
        const b=e.rebound;
        b.age+=dt;
        const p=clamp(b.age/.52);
        e.x=lerp(b.from,b.to,p);e.rise=4*p*(1-p)*21;e.hop=28+e.rise;
        if(p<1)return;
        e.rebound=null;e.landing=.13;emit('sound','slimeLand',e.x-g.x)
      }
      if(abs(g.x-e.x)>5)e.facing=Math.sign(g.x-e.x);
      if(!e.cd&&g.x<=east+128)begin(g,e,emit);
      return
    }
    a.age+=dt;
    // Rain suspends the king over the dais long enough for a jumping
    // strike. Only the marks on the ground are dangerous.
    if(a.type==='rain'){
      const q=clamp((a.age+a.wind)/(a.wind+a.travel));
      e.rise=54*smooth(.07,.46,q)*(1-smooth(.69,1,q));e.hop=28+e.rise
    }
    if(a.age<0)return;
    const p=clamp(a.age/a.travel),rain=a.type==='rain';
    if(!rain){
      e.x=lerp(a.from,a.to,p);
      e.rise=4*p*(1-p)*(a.type==='skip'?35:52);e.hop=28+e.rise
    }
    if(p<1)return;
    e.cast=null;e.landing=rain?0:.35;e.splash={marks:a.marks,r:a.r,age:0};
    const follow=e.second&&a.type==='leap';
    e.cd=follow?.25:e.second?1.5:1.1;
    if(!rain&&!follow){
      const dx=e.x<seat?113:-113;
      e.rebound={from:e.x,to:e.x+dx,age:-.28}
    }
    emit('sound',rain?'slimePop':'stoneThump',a.to-g.x);
    if(!rain)emit('sound','slimeLand',e.x-g.x);
    if((!g.guard||g.evade>0)&&g.lift<=(rain?17:22)&&a.marks.some(x=>abs(g.x-x)<=a.r))playerHit(1)
  }
  function gem(c,x,y,power){
    glow(c,x,y,16+power*12,gold,.49+power*.36);
    poly(c,ink,[x-7,y,x,y-11,x+7,y,x,y+10]);
    poly(c,copper,[x-5,y,x,y-8,x+5,y,x,y+7]);
    poly(c,gold,[x-4,y,x,y-8,x+5,y,x,y+3]);
    poly(c,honey,[x-4,y,x,y-8,x,y+5]);
    line(c,milk,x-4,y,x-1,y-5);rect(c,milk,x-2,y-2,3,3);
    if(power>.48)speck(c,x+3,y-4,2,milk)
  }
  function crown(c,x,y,t,power){
    c.save();c.translate(x,y);
    // Four crooked prongs like new saplings, with the roof stone at the centre.
    for(const s of [-1,1]){
      const side=(col,pts)=>poly(c,col,pts.map((n,i)=>i%2?n:s*n));
      side(ink,[0,-13,6,-9,11,-19,14,-8,23,-14,17,2,0,4]);
      side(wine,[0,-10,7,-7,11,-14,13,-5,20,-10,16,1,0,2]);
      side(gold,[2,-8,7,-6,11,-15,10,-4,19,-9,15,-1,3,0]);
      side(honey,[10,-4,19,-9,15,-5,14,-4]);
      line(c,honey,7*s,-6,11*s,-14);
      for(const [u,v] of [[11,-16],[21,-12]]){
        oval(c,ink,s*u,v,3);oval(c,copper,s*u,v,2);
        rect(c,honey,s*u-1,v-1,3,2);rect(c,milk,s*u-1,v-1)
      }
      for(let j=0;j<2;j++){
        const px=s*(22+j*5),py=-18-j*4+round(2*sin(t+s+j));
        line(c,deep,21*s,-12,px,py,2);line(c,aqua,21*s,-12,px,py);
        oval(c,ink,px,py,3,2);oval(c,aqua,px,py,2,1);rect(c,milk,px-1,py-1,2)
      }
    }
    rect(c,ink,-18,-3,37,7);rect(c,copper,-17,-2,35,5);rect(c,gold,-17,-2,35,3);
    rect(c,honey,-15,-2,25);
    for(const u of [-12,-7,7,12]){
      rect(c,wine,u-1,-2,3,4);rect(c,aqua,u-1,-1,3,2);rect(c,milk,u-1,-1)
    }
    gem(c,0,-8,power);c.restore()
  }
  function body(c,e,calm){
    const a=e.cast,t=calm?0:e.phase;
    const load=a?smooth(-a.wind,0,a.age):0,air=e.rise/52;
    const power=Math.max(e.turn/.87,a?load:0);
    const glowHit=e.flash>.051&&!globalThis.gameAccess?.soft;
    const squash=calm?0:round(11*(a&&a.age<0?load:0)+12*e.landing/.35-8*air+sin(t)*1.8+e.flash*17);
    const h=48-squash,w=32+round(.59*squash),palette=e.second?gale:dew;
    const [shadow,dark,blue,light,rim]=palette;
    const outline=glowHit?milk:a?gold:ink;
    // Hollow glassy cap, caustics in the belly, rippling skirt.
    for(let j=0;j<=h;j++){
      const f=j/h,span=round(w*Math.sqrt(1-((f-.684)/.702)**2)+3*smooth(.71,.88,f));
      const y=j-h;
      rect(c,outline,-span,y,span*2+1);
      if(j<2||j>h-2)continue;
      rect(c,shadow,2-span,y,span*2-3);
      if(f>.92)continue;
      rect(c,dark,3-span,y,span*2-6);
      if(f<.77)rect(c,glowHit?light:blue,4-span,y,2*span-8-round(7*f));
      if(f<.49)rect(c,glowHit?ice:light,4-span,y,2*span-8-round(15*f));
      if(f<.43)rect(c,rim,3-span,y,2);
      if(f>.43&&f<.84)rect(c,light,span-4,y,2)
    }
    for(let i=-3;i<=3;i++){
      const x=round(i*w*.301),y=-round(5+sin(t*2+i)*1.5);
      oval(c,shadow,x,y,6,4);oval(c,blue,x,y-1,5,3);rect(c,rim,x-3,y,4)
    }
    for(let i=0;i<11;i++){
      const side=i%2?1:-1;
      const x=side*round(w*(.62+.1*sin(t+i*2)));
      const y=-round(h*(.25+.23*(1+sin(t+.83*i))));
      oval(c,light,x,y,i%3?1:2);rect(c,rim,x-1,y-1)
    }
    const glint=-round(w*.40);
    rect(c,milk,glint,6-h,7,2);rect(c,milk,glint-3,8-h,6,3);rect(c,ice,glint-6,11-h,3,4);
    const eye=-round(h*.52),open=e.awake&&(calm||a||t<5.99);
    for(const s of [-1,1]){
      const x=s*11+3;
      oval(c,light,x,eye+3,6,6);
      if(open){
        oval(c,ink,x,eye,4,6);
        if(e.second||load>.7)rect(c,honey,x-2,eye-2,5,5);
        rect(c,milk,x-2,eye-4,3,3);rect(c,ice,x+1,eye+2,2,2)
      }else rect(c,ink,x-4,eye+1,9,2);
      const brow=eye-10+round(load*3);
      line(c,ink,x-5*s,brow+3,x+5*s,brow-1,3);
      line(c,milk,x-5*s,brow+2,x+5*s,brow-2,2);
      rect(c,'#ffac94',x+5*s-2,eye+5,6,2)
    }
    // Two curled petals form the moustache.
    for(const s of [-1,1]){
      const x=3,y=eye+6+round(sin(t)*1.2);
      const side=(col,pts)=>poly(c,col,pts.map((n,i)=>i%2?y+n:x+n*s));
      side(ink,[0,0,5,-1,13,3,18,2,20,-1,19,5,15,8,8,8,2,5]);
      side(ice,[1,1,5,0,13,4,18,3,17,5,12,7,6,6]);
      line(c,milk,x+2*s,y+1,x+11*s,y+4,2)
    }
    const crownY=-h-4-(calm?0:round(2*sin(t-.54)+air*6+9*e.turn/.87+8*e.landing/.35));
    if(e.second||a)glow(c,0,crownY,34,a?ember:aqua,.42+power*.4);
    crown(c,calm?0:round(1.7*sin(t)),crownY,t,power)
  }
  function marks(c,g,a,cam){
    const hot=a.age>=0,f=clamp(1+a.age/a.wind),r=a.r;
    for(const x of a.marks){
      const u=x-cam,y=ground(g,x);
      glow(c,u,y,r+16,ember,.44+.34*f,11);
      for(let z=-r;z<r;z+=4){
        const v=ground(g,x+z);
        rect(c,ink,u+z,v-2,4,4);rect(c,hot?milk:gold,u+z,v-1,3,2)
      }
      for(const s of [-1,1]){
        const i=s*r,v=ground(g,x+i),d=round(i*(1-f));
        rect(c,ink,u+i-2,v-12,5,13);rect(c,hot?milk:gold,u+i-1,v-11,3,11);
        rect(c,hot?milk:gold,u+i-4,v-10,9,2);rect(c,milk,u+d-1,ground(g,x+d)-6,3,4)
      }
      if(a.type==='rain'){
        const f=clamp(a.age/a.travel),j=y-round(100*(1-f*f))-5;
        for(let h=0;h<98;h+=7)rect(c,gold,u,y-h-4,1,2);
        glow(c,u,j,26,ember,.65);
        oval(c,ink,u,j,9,11);oval(c,copper,u,j,7,9);oval(c,gold,u,j-2,6,6);
        speck(c,u,j-3,4,milk)
      }
    }
  }
  function splash(c,g,s,cam){
    const p=s.age/.43;
    for(const x of s.marks){
      const y=ground(g,x);
      glow(c,x-cam,y,s.r+14,gold,.67*(1-p),21);
      if(!motion?.matches)for(let i=0;i<20;i++){
        const u=x+round((i-10)*s.r*.156*p),v=ground(g,u)-sin(PI*p)*(13+i%4*5);
        rect(c,i%3?gold:aqua,u-cam-1,v-3,3,4);rect(c,milk,u-cam-1,v-4,2,2)
      }
    }
  }
  function farewell(c,g,cam,fall){
    const t=fall.age,x=fall.x-cam,y=fall.y;
    const p=clamp(t/.82),calm=motion?.matches;
    glow(c,x,y-25,90,aqua,.67*(1-p));
    if(!calm)for(let i=0;i<32;i++){
      const dx=round(96*sin(i*16)*p),v=round(lerp(y-17,ground(g,fall.x+dx),p)-sin(p*PI)*(12+i%7*10));
      const r=round((4+i%4)*(1-p));
      if(!r)continue;
      oval(c,ink,x+dx,v,r+1);oval(c,i%3?aqua:gold,x+dx,v,r);rect(c,milk,x+dx-1,v-r,2)
    }
    const f=smooth(.82,1.4,t);
    c.save();c.globalAlpha=1-smooth(1.29,1.48,t);
    const u=calm?x:round(lerp(x,g.x-cam,f)),v=calm?y-56:round(lerp(y-56,ground(g,g.x)-g.lift-20,f)-sin(p*PI)*28);
    glow(c,u,v,44,gold,.75);
    gem(c,u,v,1);
    for(let i=0;i<5;i++){
      const a=i*tau/5+(calm?0:2*t);
      speck(c,u+cos(a)*21,v+sin(a)*17,1,gold)
    }
    c.restore()
  }
  function draw(c,g,cam,w,t,hidden){
    const e=g.slimeKing;
    if(!e)return;
    if(e.fallen){farewell(c,g,cam,e.fallen);return}
    if(abs(e.x-cam)>w/2+350)return;
    const x=round(e.x-cam),y=ground(g,e.x),z=y-round(e.rise);
    if(e.cast)marks(c,g,e.cast,cam);
    oval(c,'#0c102379',x,y,36-e.rise*.31,4);
    if(e.splash)splash(c,g,e.splash,cam);
    c.save();c.translate(x,z);c.scale(e.facing,1);body(c,e,motion?.matches);c.restore();
    if(e.awake&&!hidden){
      const u=x-34,v=z-94-round(e.rise*.18);
      rect(c,ink,u-2,v-2,73,7);rect(c,wine,u,v,69,3);rect(c,e.second?gold:aqua,u,v,69*e.hp/e.max,3);
      rect(c,milk,x,v-1,1,5);rect(c,gold,u-4,v,3,3);rect(c,gold,u+70,v,3,3)
    }
  }
  return {reset,tick,fell,draw,seat}
})();
