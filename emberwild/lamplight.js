'use strict';
// Lighting in road coordinates. The nearest bright source can turn the
// direction of a cast shadow. A weak window warms a hem without flipping it.
const lamplight=(()=>{
  const still=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  const ambient=['#ffd78f','#ffa269','#8af5f6','#dcbbff','#fff2c4','#fff0ad','#b1acff'];
  const lamp=['#ffbb58','#ff963e','#60fee8','#89ffe2','#ffc465','#ffd679','#ffc775'];
  const night='#100d22',points=[],streetPosts=[143,173,769,799,881,965,1049];
  const key={x:0,y:65,r:0,color:'',power:0};
  const ground=(g,x)=>typeof terrain==='undefined'?0:round(terrain.at(g,x));
  let count=0;
  function source(x,y,r,color,power){
    if(power<=0)return;
    const p=points[count]??(points[count]={});count++;
    p.x=x;p.y=y;p.r=r;p.color=color;p.power=power
  }
  function collect(cam,w,t,g,site,sites){
    const a=g.drop?.raid,q=a?.town,side=q?.lane,home=site===0,h=g.haven;
    const view=cam+(a?.defense?755:0),roof=side==='roof';
    const sun=home?83-round(view*.095):roof?(site>3?28:0)-clamp(round((cam-(q.from||0))*.034),-45,45):
      (site%3===0?20:-22)-clamp(round(cam*.032),-95,95);
    key.x=sun;key.y=home?74+round(18*(g.light||0)):65;
    key.color=ambient[site];key.power=side==='below'||a?.extinguished?.13:.27;
    const warm=lamp[site],dim=a?.extinguished&&!home?.23:1;
    count=0;
    if(still?.matches)t=0;
    function at(x,y,r,s=1,col=warm){
      const u=x-view;
      if(abs(u)<=w/2+r)source(u,y,r,col,s*dim*(.95+.05*sin(3.1*t+x)))
    }
    if(g.mine){
      key.color='#7adce8';key.power=.39;
      at(23,168,87,.81);at(581,132,134,.73,'#84ffff');
      for(const x of mine.stones)at(x,190,46,.37,'#ff9568');
      return count
    }
    if(g.woods){
      key.color='#c5ffb2';key.power=.43;
      at(-22,176,78,.65);
      if(g.campaign.stage<3)key.color='#abe6ee';
      return count
    }
    if(home){
      if(g.campaign&&lastMorning.active(g)){
        const heat=lastMorning.warmth(g,135);
        key.color=heat>.5?'#ffd1a2':'#a6d8ff';
        key.power=.34;
        at(135,178,41+60*heat,.13+heat,'#ff872f');
        for(const x of [-12,79,366,173,769,799,965])at(x,177,75,.77*lastMorning.warmth(g,x));
        if(g.campaign.lantern===1)at(g.pipX??187,207,44,.89);
        return count
      }
      const life=g.realm&&typeof homeLife!=='undefined'?homeLife.view(g):null;
      const power=life&&typeof sanctuaryArt!=='undefined'?sanctuaryArt.lampPower(life,g.light):1;
      at(135,178,97,life?.poor||g.realm?.embers<4?.61:1.08,'#ff872f');
      at(-49,193,62,.69*power);at(0,160,84,.78*power);
      at(0,192,55,.62*(power||.36));at(23,193,55,.59*(power||.76));
      if(h?.lantern)at(-117,162,57,.66*power);
      for(const x of streetPosts)if(x>800||life||h?.lantern)at(x,x>800?183:174,57,x===965?.79:.79*power);
      for(let j=0;j<3;j++)if(h?.restored&(1<<j)){
        const x=270+200*j;at(x-18,182,63,.78*power);at(x+18,182,63,.78*power);
        if(j===0)at(224,192,89,1.18,'#ff792e')
      }
    }else if(side==='forge'){
      const f=q.foundry.cast;
      if(f.poured)at(0,139,151,f.cooled?.41:1.17,f.cooled?'#87ffe8':'#ff682c');
      at(-720,95,68,.74);
      at(520,135,71,.73,'#64ddd1')
    }else if(side==='vault'){
      at(-120,172,90,.93);at(120,172,90,.93,'#49ffeb');at(0,106,166,.84,'#70f6ed')
    }else if(side==='spire'){
      at(0,-39,181,.73)
    }else{
      const fixtures=side==='street'?raidArt:wardArt;
      if(fixtures.lights){
        for(const p of fixtures.lights())if(p.y>=81&&p.y<=218){
          source(p.x,p.y,clamp(2.35*p.r,32,111),p.color,p.power*.83*dim)
        }
      }
      if(side==='street'&&q.breach){
        at(q.gate-36,152,79,.57);at(q.gate+36,152,79,.57)
      }
      if(side==='street'&&!a.extinguished)at(q.heart,176,129,a.drained?.6:1.13,'#ff9b4b')
    }
    if(!home){
      for(const s of sites)if(s.kind==='waylamp'&&s.done)at(s.x+14,182-(s.y||ground(g,s.x)),80,.97);
      if(!q.foundry)for(const [x,y,b] of g.drop.node?.platforms||[]){
        for(const dir of [-1,1])at(x+dir*(b*.5-8),226-y,47,.51)
      }
    }
    return count
  }
  const ray={};
  function sample(x,y){
    const sky=clamp((key.x-x)/Math.max(76,y-key.y),-1,1);
    let best=0,dir=sky,col=key.color;
    for(let i=0;i<count;i++){
      const p=points[i],u=p.x-x,v=p.y-y;
      if(abs(u)>=p.r||abs(v)>=p.r)continue;
      const weight=p.power*(1-(u*u+v*v)/(p.r*p.r));
      if(weight<=best)continue;
      best=weight;col=p.color;
      dir=lerp(sky,clamp(u/31,-1,1),smooth(.07,.64,weight))
    }
    ray.dir=dir;ray.color=col;ray.intensity=clamp(key.power+.61*best);
    return ray
  }
  function cast(z,x,y,r,h,dir,alpha,g,anchor){
    const tip=round(x-dir*h),half=round(r*.55);
    // Project each end onto its section of road. A platform still casts
    // onto its own horizontal deck even if a nearby hillside rises.
    const slope=anchor!=null&&g.drop?.raid?.town?.lane==='street'&&typeof terrain!=='undefined';
    const base=u=>slope?217-ground(g,anchor+u-x):y;
    const previous=z.globalAlpha;z.globalAlpha=alpha*previous;
    poly(z,night,[x-r,base(x-r),x+r,base(x+r),tip+half,base(tip+half)+4,tip-half,base(tip-half)+4]);
    oval(z,night,tip,base(tip)+4,half,1);z.globalAlpha=previous
  }
  function scene(z,cam,w,t,g,site,sites){
    collect(cam,w,t,g,site,sites);
    // Project spill only onto surfaces close enough to catch it.
    for(let i=0;i<count;i++){
      const p=points[i],y=218-ground(g,cam+p.x),reach=p.r-(y-p.y);
      if(p.y<=y&&reach>10)glow(z,p.x,y-1,Math.min(55,reach*.82),p.color,p.power*.24,8)
    }
    for(const e of g.enemies)if(!e.gone&&abs(e.x-cam)<w*.5+46){
      const x=round(e.x-cam),rise=ground(g,e.x),l=sample(x,(e.boss?175:198)-rise);
      cast(z,x,217-rise,e.boss?18:8,e.boss?48:26,l.dir,.24+l.intensity*.24,g,e.x)
    }
  }
  // Two sprite-sized surfaces, reused across frames. Preserve the original
  // costume and weapon exactly. Expose one pixel along the light-facing edge.
  let actor,mask;
  function keeper(z,g,x,lift,paint){
    if(!actor){actor=sheet(320,224);mask=sheet(320,224)}
    const wide=!!(g.swing||g.mounted||g.draw||g.attack||g.dash);
    const w=wide?320:172,u=w/2,v=wide?156:108,h=wide?224:142;
    const y=218-lift,base=217-(g.stand||ground(g,g.x));
    const l=sample(x,y-(g.mounted?36:24)),f=smooth(0,65,base+1-y);
    cast(z,x,base,(g.mounted?19:10)*(1-.31*f),g.mounted?46:32,l.dir,(.33+l.intensity*.32)*(1-.77*f),g,g.stand?null:g.x);
    actor.clearRect(0,0,w,h);actor.globalAlpha=1;
    paint(actor,u,v);
    mask.clearRect(0,0,w,h);
    mask.drawImage(actor.canvas,0,0,w,h,0,0,w,h);
    mask.globalCompositeOperation='source-in';
    rect(mask,l.color,0,0,w,h);
    mask.globalCompositeOperation='source-over';
    const dx=abs(l.dir)<.22?0:Math.sign(l.dir);
    const opacity=z.globalAlpha;
    z.globalAlpha=opacity*l.intensity*.84;
    z.drawImage(mask.canvas,0,0,w,h,x-u+dx,y-v-1,w,h);
    z.globalAlpha=opacity;
    z.drawImage(actor.canvas,0,0,w,h,x-u,y-v,w,h)
  }
  return {scene,keeper,collect,sample}
})();
