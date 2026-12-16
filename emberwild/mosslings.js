'use strict';
// Each patch lives on the current run, independent of the combat roster.
// Leaving and re-entering the woods never heals a survivor or re-rolls a timer.
const mosslings=(()=>{
  const roots=[-360,-580,-925,-1360],cooldown=18;
  const beds=[roots,[-374,-537,-981,-1330],[-337,-615]];
  const grove=g=>g.campaign?.town?g.grove||0:0;
  const chime=(g,i)=>{
    const town=g.campaign?.town;
    return !!town&&(!town.quest||town.quest==='bridge')&&!grove(g)&&i<3&&town.paidSticks===3&&town.paidStone===3&&!(town.bells&1<<i)
  };
  const motion=globalThis.gameAccess?.motion||(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)'));
  const ink='#12192f',cream='#ffffd5',amber='#ffb136',warning='#ff673f';
  // Shadow, translucent body, skylight, rim, young leaf.
  const colors=[
    ['#206157','#39ab56','#94e95e','#e0ff8c','#b6ea38'],
    ['#185474','#289495','#51dfb4','#bffff5','#53de65'],
    ['#443c78','#9169af','#da98e9','#ffd7fa','#ff915a'],
    ['#7c4537','#dc8434','#ffd454','#fff5ab','#66da54']
  ];
  function sprout(g,n){
    // If a player is standing on the patch, bloom on its far edge.
    const slot=n.slot,side=g.x<n.x?1:-1;
    const x=n.x+(abs(g.x-n.x)<76?side*76:0);
    // A young slime falls to two cuts and a timed spin. A briar slime
    // needs the backhand too, unless the keeper has found a stronger blade.
    const elder=grove(g)>0,hp=elder?5:4;
    n.slime={id:slot+1,slot,kind:'slime',species:'mossling',elder,name:elder?'Briar slime':'Mossling',origin:n.x,
      x,hp,max:hp,facing:Math.sign(g.x-x)||1,phase:slot*1.43,stagger:0,push:0,
      flash:0,gone:false,hop:0,leap:null,landing:0,cd:.66,wake:.54,turn:1};
    g.enemies.push(n.slime)
  }
  function reset(g){
    const district=grove(g);
    g.groveNests??=[];
    const sites=g.campaign?.town?beds[district]:[-360,-580,-1020,-1360];
    g.nests=g.groveNests[district]??=sites.map((x,slot)=>({x,slot,slime:null,pop:null,left:0}));
    g.enemies=[];
    for(const n of g.nests){
      // Fetching construction supplies may have just cleared the path.
      // The lost chimes surface immediately when the builder sends us back.
      if(chime(g,n.slot)&&!n.slime)n.left=0;
      if(n.slime)g.enemies.push(n.slime);
      else if(!n.left)sprout(g,n)
    }
    if(district===2)kingSlime.reset(g)
  }
  function fell(g,e,emit=()=>{},progress=()=>{}){
    if(e.king)return kingSlime.fell(g,e,emit,progress);
    const n=g.nests?.[e.slot];
    if(n?.slime!==e)return;
    e.gone=true;n.slime=null;n.left=e.elder?24:cooldown;
    n.pop={x:e.x,hop:e.hop,age:0,chime:chime(g,n.slot)};
    emit('sound','slimePop',e.x-g.x);
    if(n.pop.chime)foundations.bell(g,n.slot,emit,progress);
    if(g.campaign?.town)woodlandLoot.roll(g,'slime',emit,progress,e.x)
  }
  function elapse(g,dt){
    if(!g.groveNests)return;
    for(const nests of g.groveNests){
      if(!nests)continue;
      for(const n of nests){
        if(n.left)n.left=n.left<=dt+1e-8?0:n.left-dt;
        if(n.pop&&(n.pop.age+=dt)>.43)n.pop=null
      }
    }
  }
  function windup(e,x){
    const dist=x-e.x,alert=abs(x-e.origin)<=137;
    // The target is fixed before the first flash. Casual hops do no harm.
    const reach=e.elder?91:76,strike=alert&&abs(dist)<=reach;
    const dx=strike?dist:alert?Math.sign(dist)*37:e.origin+e.turn*16-e.x;
    e.turn*=-1;
    const to=clamp(e.x+clamp(dx,-reach,reach),e.origin-128,e.origin+128);
    e.facing=Math.sign(to-e.x)||e.facing;
    const tell=strike?e.elder?.49:.58:.15;
    e.leap={from:e.x,to,age:-tell,tell,span:strike?.35:.27,strike,alert}
  }
  function tick(g,dt,playerHit,emit=()=>{}){
    if(g.mode!=='play'||g.active===false)return;
    elapse(g,dt);
    for(const n of g.nests){
      if(n.left)continue;
      if(!n.slime)sprout(g,n);
      const e=n.slime;
      e.phase=(e.phase+dt*3)%tau;
      e.wake=Math.max(0,e.wake-dt);e.cd=Math.max(0,e.cd-dt);
      e.flash=Math.max(0,e.flash-dt);e.landing=Math.max(0,e.landing-dt);
      if(e.push){
        const dx=e.push*(1-Math.exp(-19*dt));
        e.x=clamp(e.x+dx,n.x-128,n.x+128);e.push-=dx;
        if(abs(e.push)<.08)e.push=0
      }
      if(e.stagger>0){
        // Any solid hit interrupts the leap, even after takeoff.
        e.stagger=Math.max(0,e.stagger-dt);e.cd=.36;e.leap=null
      }
      const a=e.leap;
      if(!a){
        e.hop=Math.max(0,e.hop-165*dt);
        if(!e.cd&&!e.wake)windup(e,g.x);
        continue
      }
      a.age+=dt;
      if(a.age<0)continue;
      const f=clamp(a.age/a.span);
      e.x=lerp(a.from,a.to,f);e.hop=4*f*(1-f)*(a.strike?17:8);
      if(f<1)continue;
      e.leap=null;e.landing=.19;
      e.cd=a.strike?e.elder?1.12:1.42:a.alert?.23:1.7+.17*n.slot;
      if(abs(e.x-g.x)<170)emit('sound','slimeLand',e.x-g.x);
      if(a.strike&&abs(e.x-g.x)<=16&&g.lift<=16&&(!g.guard||g.evade>0)){
        // Route through the same guard, perfect dodge and damage rules as raids.
        playerHit(1);
        // Falling sends the keeper back to the lodge in the same play mode.
        if(g.mode!=='play'||!g.woods)return
      }
    }
    if(grove(g)===2)kingSlime.tick(g,dt,playerHit,emit)
  }
  function leaves(c,y,lean,dye,slot){
    const x=lean-1;
    line(c,ink,-2,y+1,x-1,y-6,3);line(c,dye,-1,y,x,y-5);
    // Two leaves on a springy stem, with dewdrops on alternate plants.
    for(const s of [-1,1]){
      const tip=y-(s===1?9:7);
      const end=x+s*(slot===2?5:7);
      poly(c,ink,[x,y-4,x+s*2,tip-1,end+s,tip-1,end-s,tip+4,x,y-3]);
      poly(c,dye,[x,y-4,x+s*3,tip,end,tip,end-s*2,tip+3,x,y-4]);
      line(c,'#247654',x,y-4,end-s*2,tip+2);
      rect(c,cream,end-s,tip,2)
    }
    if(slot%2){rect(c,ink,x-1,y-10,4,4);rect(c,'#9ffffb',x,y-10,2,3);rect(c,cream,x,y-10)}
  }
  function body(c,e,calm){
    const [shade,gel,lime,rim,dye]=colors[e.slot];
    const a=e.leap,t=calm?0:e.phase,prep=a&&a.age<0?smooth(-a.tell,0,a.age):0;
    const hit=e.flash>0&&!globalThis.gameAccess?.soft;
    const squash=calm?0:round(5*prep+4*e.landing/.19+3*e.flash/.14-3*e.hop/17+sin(t));
    const h=(e.elder?21:17)-squash,w=(e.elder?14:11)+round(squash*.58);
    const gleam=a?.strike&&a.age>-.18,edge=hit||gleam?cream:a?.strike?amber:ink;
    leaves(c,-h,round(1.5*sin(t)-e.hop*.19),a?.strike?amber:dye,e.slot);
    if(e.elder){
      // Elder shoots carry a pair of coral buds under a frosted flower.
      for(const s of [-1,1]){
        const x=8*s,y=-h-1+round(s*sin(t));
        line(c,ink,s*4-1,-h+4,x-1,y,3);line(c,dye,s*4,-h+4,x,y);
        oval(c,ink,x,y,3);oval(c,'#ff6a58',x,y,2);rect(c,cream,x-1,y-2,2)
      }
      const x=-1+round(1.5*sin(t)-e.hop*.19);
      speck(c,x,-h-10,4,ink);speck(c,x,-h-10,3,cream);oval(c,amber,x,-h-10,1)
    }
    if(a?.strike){
      // Raise the tell above the body in case the keeper covers the target.
      const flare=calm?1:prep;
      glow(c,0,-h-6,21,amber,.47+.38*flare);
      for(const s of [-1,1]){
        const x=s*(7+2*flare),y=-h-11;
        line(c,ink,x-1,y,x+s*3-1,y-4,3);
        line(c,amber,x,y+1,x+s*3,y-3,2);
        line(c,cream,x,y+1,x+s*3,y-3)
      }
    }
    // Shallow flat belly, glassy cap and translucent skirt. Expand the
    // base as the crown compresses so the blob keeps its weight.
    for(let j=0;j<=h;j++){
      const f=j/h,extent=round(w*Math.sqrt(1-((f-.68)/.72)**2));
      const y=j-h;
      rect(c,edge,-extent,y,extent*2+1);
      if(!j||j===h)continue;
      rect(c,shade,-extent+1,y,extent*2-1);
      if(j>=h-2)continue;
      rect(c,gel,2-extent,y,2*extent-4);
      if(f<.64)rect(c,hit?cream:lime,2-extent,y,2*extent-5-round(4*f));
      if(f<.5)rect(c,rim,2-extent,y,2);
      if(f>.61)rect(c,lime,extent-3,y,1)
    }
    const eye=-round(h*.47),blink=!calm&&t<.23;
    rect(c,cream,-5,3-h,4,2);rect(c,cream,-6,5-h,2);
    for(const x of [-2,5]){
      rect(c,ink,x-1,eye-1,3,blink?1:5);
      if(!blink)rect(c,cream,x,eye-1);
      rect(c,'#ffad74',x+(x<0?-4:2),eye+2,2)
    }
    rect(c,ink,1,eye+2,2);
    rect(c,lime,-6,-2,3);rect(c,rim,6,-4,2)
  }
  function warningRing(c,a,cam,g){
    const x=a.to-cam,y=218-woodland.at(a.to,g);
    const hot=a.age>=0,spread=hot?0:round(-a.age*12);
    glow(c,x,y-2,28,warning,hot?.88:.47,8);
    for(const s of [-1,1]){
      const u=x+s*16;
      rect(c,ink,u-2,y-5,5,6);rect(c,hot?cream:amber,u-1,y-4,3,4);
      for(let i=2;i<15;i+=4)rect(c,hot?amber:warning,x+s*i-1,y-1,3);
      rect(c,cream,x+s*spread,y-3,2,2)
    }
  }
  function bell(c,x,y){
    glow(c,x,y,14,amber,.67);
    oval(c,ink,x,y+4,2);rect(c,amber,x,y+4,1,2);
    rect(c,ink,x-2,y-7,5,4);rect(c,cream,x-1,y-6,3);
    poly(c,ink,[x-6,y+4,x-6,y+1,x-4,y,x-4,y-3,x,y-6,x+4,y-3,x+4,y,x+6,y+1,x+6,y+4]);
    oval(c,'#be5623',x,y,3,4);rect(c,amber,x-3,y-2,6,5);
    rect(c,cream,x-2,y-3,2,4);rect(c,amber,x-5,y+2,11);rect(c,cream,x-5,y+2,6)
  }
  function burst(c,n,cam,calm,g){
    const {x,hop,age}=n.pop,p=age/.43;
    const y=209-woodland.at(x,g)-hop;
    c.save();c.translate(round(x-cam),round(y));
    c.globalAlpha=1-smooth(.38,1,p);
    glow(c,0,0,22,colors[n.slot][2],.45*(1-p));
    if(n.pop.chime)bell(c,0,-25-(calm?0:round(23*p)));
    if(!calm)for(let i=0;i<11;i++){
      const u=sin(i*13.8)*p*(21+i),v=p*(43*p-24-5*(i%6));
      rect(c,colors[n.slot][1],u-1,v-1,3,3);rect(c,cream,u-1,v-1,2)
    }
    c.restore()
  }
  function draw(c,g,cam,w,t,hidden){
    const calm=motion?.matches;
    for(const n of g.nests){
      if(n.pop&&abs(n.pop.x-cam)<w/2+35)burst(c,n,cam,calm,g);
      const e=n.slime;
      if(!e||e.gone||abs(e.x-cam)>w/2+100)continue;
      const x=round(e.x-cam),y=round(218-woodland.at(e.x,g));
      if(e.leap?.strike)warningRing(c,e.leap,cam,g);
      oval(c,'#0e12238a',x,y,12-e.hop*.35,2);
      const z=y-round(e.hop);
      if(e.leap?.strike)glow(c,x,z-8,27,warning,.68);
      c.save();c.translate(x,z);c.scale(e.facing,1);
      if(e.wake>0)c.globalAlpha=.45+.55*(1-e.wake/.54);
      body(c,e,calm);c.restore();
      const bar=z-(e.leap?.strike?42:e.elder?40:34);
      if(chime(g,n.slot))bell(c,x,bar-10+(calm?0:round(2*sin(e.phase))));
      if(!hidden&&e.hp<e.max){
        rect(c,ink,x-9,bar,19,4);rect(c,colors[n.slot][2],x-8,bar+1,17*e.hp/e.max,2)
      }
    }
    if(grove(g)===2)kingSlime.draw(c,g,cam,w,t,hidden)
  }
  return {reset,tick,elapse,fell,draw,roots}
})();
