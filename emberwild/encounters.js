'use strict';
// Every damage source shares its position and timing with its tell.
// An amber line means jump or pass through. A red column means move out.
const encounters=(()=>{
  const names=['Briarheart','The Rime Oracle','Sol the Cinder King'];
  const path=218;
  // Ground attacks check lift above the keeper's current footing. Sample the
  // same floor across every live pixel of a cast, even as the camera moves.
  const flat=()=>path;
  function road(g,cam,base=path){
    const land=typeof terrain!=='undefined'&&terrain.profile(g);
    if(!land)return base===path?flat:()=>base;
    const {west,heights}=land;
    return x=>base-Math.round(heights[Math.round(x+cam)-west]||0)
  }
  // Group equal-height pixels to keep wide, flat casts one fill per layer.
  function bands(floorAt,x,width,paint){
    if(width<=0)return;
    let y=floorAt(x);
    if(floorAt===flat){paint(x,y,width);return}
    const end=x+width;
    for(let u=x+1;u<end;u++){
      const v=floorAt(u);
      if(v!==y){paint(x,y,u-x);x=u;y=v}
    }
    paint(x,y,end-x)
  }
  const boundary=g=>g.drop?.node?.half??303;
  const depth=g=>g.drop?.node?1+5*(g.drop.island||0):g.floor;
  // Kind stays a physical profile for the keeper's strike checks. Species
  // determines the silhouette, gait and attack rhythm within that profile.
  const menagerie={
    sprig:['moss','Sprig',['hop']],
    cap:['moss','Coppercap',['hop','spores']],
    bloom:['moss','Wild rose',['spores','hop']],
    fox:['wolf','Thornfox',['pounce']],
    moth:['wisp','Lantern moth',['pollen','spores']],
    bell:['wisp','Drowned sexton',['toll','ripple']],
    owl:['wolf','Snow screech',['pounce','gust']],
    crab:['moss','Ice crab',['hop','snap']],
    ray:['wisp','Glass ray',['bolt','hail']],
    book:['wisp','Unbound folio',['pages','bolt']],
    ram:['wolf','Amethyst ram',['pounce','quartz']],
    jackal:['wolf','Sun jackal',['pounce']],
    scarab:['moss','Gilded scarab',['hop','flare']],
    sun:['wisp','Sun mask',['flare','bolt']],
    gear:['wisp','Clockwork eye',['wheel','flare']],
    imp:['moss','Kiln sprite',['hop','flare']],
    drake:['wolf','Cinder drake',['pounce','flap']],
    serpent:['wisp','Sky eater',['comet','flap']],
    elder:['boss',names[0]],oracle:['boss',names[1]],king:['boss',names[2]]
  };
  const rooms=[
    ['sprig','cap'],['bloom','fox'],['cap','bloom','moth'],['fox','cap','bell'],['elder'],
    ['owl','crab','owl'],['crab','ray','ray'],['owl','crab','book','crab'],['crab','ram','owl','ray'],['oracle'],
    ['jackal','jackal','sun','scarab'],['gear','jackal','sun','scarab'],
    ['drake','imp','jackal','scarab','gear'],['serpent','jackal','drake','imp','sun'],['king']
  ];
  const elites=['bell','ram','serpent'];
  const patterns=[
    ['roots','stomp','roots','grove'],
    ['hail','frost','hail','winter'],
    ['rush','fire','rush','sunrise']
  ];
  const skies=['#46ffc6','#7beaff','#ff8039'];
  const ink='#190f29',bright='#fffbdc',low='#ffba38',high='#ff4f59';
  function start(g,roll=Math.random){
    const f=g.floor,tier=Math.ceil(f/5),room=rooms[f-1];
    g.tellGap=.45;g.hazards=[];
    g.enemies=room.map((species,i)=>{
      const [kind,name]=menagerie[species],boss=kind==='boss',elite=elites.includes(species);
      const x=boss?48:round(-86+i*319/(room.length-1)+roll()*16-8);
      const hp=boss?[44,92,136][tier-1]:({moss:4,wisp:4,wolf:6}[kind]+Math.floor((f-1)*.72)+Math.max(0,f-6));
      const speed=boss?[45,47,58][tier-1]:{moss:38,wolf:57,wisp:36}[kind]+f*1.6;
      return {x,id:i+1,tier,kind,species,name,boss,elite,hp,max:hp,speed,facing:-1,phase:0,
        flash:0,attack:0,cd:.45+i*.28,stagger:0,push:0,moving:false,gone:false,
        cast:null,dash:null,step:0,wake:i*.66,rest:0}
    })
  }

  // The graft took a different hold in each trade. Each resident still
  // carries a tool from their old life. Keep this roster separate from the Tower.
  const residents={
    gleaner:['wolf','Briar gleaner',['sickle','windfall'],5,47],
    porter:['moss','Basket bearer',['tumble','sourpit'],4,41],
    miller:['wolf','Wheelwright',['millrace','crush'],13,52],
    lockkeeper:['wisp','Lock keeper',['flood','spill'],11,40],
    glasswright:['wisp','Glassblower',['refraction','shatter'],10,47],
    graftmother:['boss','The Graftmother',['espalier','briarward','pollinate','reap'],72,52],
    sluiceking:['boss','The Sluice King',['undertow','wellhead','breach','waterwheel'],94,48],
    prismqueen:['boss','The Prism Queen',['crosslight','reflections','fan','starfall'],134,57]
  };
  const orchardRooms=[
    ['gleaner','porter'],['porter','miller','gleaner'],['miller','lockkeeper','gleaner'],
    ['graftmother'],['porter','glasswright','gleaner','glasswright']
  ];
  const buds=[['porter','gleaner'],['gleaner','miller'],['porter','lockkeeper'],
    ['gleaner','porter'],['gleaner','glasswright']];
  // Keep encounters in pockets. The first and last patrol leave room for
  // arrivals from either gate. On long paths the gaps are for exploration.
  function post(half,i,n,roll){
    if(n===1)return 0;
    const span=half-195;
    if(n<4)return round(span*(2*i/(n-1)-1)+roll()*24-12);
    const count=Math.ceil(n/2),pair=floor(i/2);
    const reach=Math.min(75,span/count*.67);
    const center=(span-reach)*(2*pair/(count-1)-1);
    return round(center+(i%2?reach:i===n-1?0:-reach)+roll()*20-10)
  }
  function plant(g,roll=Math.random,reinforcement=false){
    const {node,island=0}=g.drop,room=node?.region??g.drop.room,dir=g.x>0?-1:1;
    const edge=boundary(g);
    if(!reinforcement){
      g.enemies=[];g.hazards=[];g.tellGap=1;g.drop.foeId=0
    }
    const bag=buds[room];
    const list=reinforcement?[bag[Math.min(bag.length-1,floor(roll()*bag.length))]]:node?.foes??orchardRooms[room];
    for(const [i,species] of list.entries()){
      const resident=residents[species],profile=resident||menagerie[species];
      const [kind,name]=profile,boss=kind==='boss',elite=species==='lockkeeper'||elites.includes(species);
      const base=profile[3]??({moss:5,wolf:8,wisp:6}[kind]+(elite?6:0));
      const speed=profile[4]??{moss:39,wolf:56,wisp:40}[kind]+island*3;
      let x=reinforcement?0:boss?dir*36:node?dir*post(edge,i,list.length,roll):
        dir*round(-66+i*239/(list.length-1)+roll()*14-7);
      if(reinforcement){
        // Aim for an open patch just across the nearest safe margin. Never
        // place one on top of the keeper, even during a pressured retreat.
        const candidates=[];
        for(let u=43-edge;u<=edge-43;u+=74)if(abs(u-g.x)>=135)candidates.push(u);
        if(!candidates.length)return;
        const clear=candidates.filter(u=>g.enemies.every(e=>e.gone||abs(e.x-u)>42));
        const choices=clear.length?clear:candidates;
        x=choices.reduce((a,b)=>abs(abs(a-g.x)-182)<abs(abs(b-g.x)-182)?a:b)
      }
      const hp=node?(boss?(species==='graftmother'?54:base):base+4*island):base+(boss||reinforcement?0:room);
      // In crowded rooms the second resident opens. A staggered front
      // rank should never consume the entire room's first attack window.
      const patrol=!reinforcement&&room!==0&&!boss;
      const wake=reinforcement?1.28:patrol&&i===1?.58:.68+i*.19;
      const id=g.drop.foeId=(g.drop.foeId||0)+1;
      const e={x,id,kind,species,name,boss,hp,max:hp,speed,facing:Math.sign(g.x-x)||-dir,
        tier:1+island,orchard:!!resident,elite,phase:roll()*tau,flash:0,attack:0,
        cd:wake+(patrol&&i===0?.66:.2),stagger:0,push:0,moving:false,gone:false,
        cast:null,dash:null,step:room===4&&i===3?1:0,
        wake,rest:0,sprouting:reinforcement,reinforcement};
      if(!reinforcement&&!boss&&(node||room===0)){
        e.route={home:x,dir:i%2?-dir:dir,wait:0,notice:node?(kind==='wisp'?176:143):116}
      }
      g.enemies.push(e)
    }
  }
  function tend(e,dt,d,atGate){
    const r=e.route;
    // A fresh arrival can look down the trail undisturbed. Crossing the
    // threshold or landing a blow starts pursuit, even back into the gate.
    if((!atGate&&d<r.notice)||e.hp<e.max){e.route=null;return false}
    if(r.wait>0){r.wait-=dt;return true}
    e.facing=r.dir;e.moving=true;e.x+=r.dir*dt*e.speed*.46;
    if(r.dir*(e.x-r.home)>=32){r.dir*=-1;r.wait=.8}
    return true
  }

  // The player can escape any marked area after it appears. No tracking
  // during a cast, and no moving the warning if the attacker is staggered.
  function attackFor(e){
    if(e.role==='ranged'&&e.species==='gleaner')return 'windfall';
    if(e.role==='shield'&&e.blocking)return 'hop';
    if(e.orchard){
      const moves=residents[e.species][2];
      return moves[e.step%moves.length]
    }
    if(e.boss)return patterns[e.tier-1][e.step%4];
    const moves=menagerie[e.species]?.[2];
    if(!moves)return e.kind==='wolf'?'pounce':e.kind==='wisp'?'bolt':'hop';
    return moves[e.step%moves.length]
  }
  // [anticipation, engage distance, recovery cooldown, hazard, speed].
  // A speed marks a low travelling attack. The others erupt in place.
  const spells={
    sickle:[.78,73,1.29,'dash'], windfall:[.93,98,1.55,'apple'],
    tumble:[.85,54,1.47,'dash'], sourpit:[.9,125,1.74,'pit',132],
    millrace:[.82,145,1.38,'dash'], crush:[.82,70,1.31,'mill'],
    flood:[.91,161,1.43,'sluice'], spill:[.78,152,1.42,'stream',151],
    refraction:[.9,175,1.46,'glass'], shatter:[.78,145,1.41,'prism',167],
    espalier:[.97,180,1.31,'rose'], briarward:[.86,155,1.09,'briar'],
    pollinate:[.85,174,1.34,'burr',167], reap:[.87,135,1.23,'dash'],
    undertow:[.89,192,1.26,'stream',178], wellhead:[.99,172,1.3,'sluice'],
    breach:[.81,177,1.09,'dash'], waterwheel:[.92,158,1.43,'crest'],
    crosslight:[.92,181,1.19,'prism',185], reflections:[.87,172,1.2,'glass'],
    fan:[.84,157,1.18,'crystal'], starfall:[1,188,1.46,'star'],
    spores:[.84,89,1.36,'spore'], pollen:[.75,157,1.42,'seed',143],
    toll:[.91,157,1.46,'bell'], ripple:[.8,157,1.4,'wave',149],
    gust:[.83,129,1.32,'gale',163], snap:[.76,52,1.22,'shard'],
    pages:[.86,157,1.45,'page'], quartz:[.84,114,1.35,'crystal'],
    flare:[.82,152,1.32,'ember'], wheel:[.8,157,1.4,'cog',182],
    flap:[.85,129,1.4,'ember'], comet:[.84,157,1.42,'meteor',188]
  };
  const windups={hop:.66,pounce:.69,bolt:.75,grove:.77,stomp:.72,roots:.8,
    hail:.8,frost:.76,winter:.88,rush:.68,fire:.74,sunrise:.86};
  const reach={hop:39,pounce:109,bolt:157,grove:134,stomp:88,roots:183,
    hail:158,frost:170,winter:175,rush:190,fire:163,sunrise:191};
  const pauses={hop:1.12,pounce:1.21,bolt:1.42,grove:1.25,stomp:.93,roots:1.23,
    hail:1.3,frost:1.21,winter:1.33,rush:.87,fire:1.19,sunrise:1.32};
  const raiding=g=>!!g.drop?.raid?.town;
  function prepare(g,e,type,lo,hi){
    const angry=e.boss&&e.hp<=e.max/2;
    const spell=spells[type];
    const edge=boundary(g),level=depth(g);
    const time=(spell?spell[0]:windups[type])-(angry?.10:0)-(e.boss?0:.013*(level-1));
    const dir=e.facing,from=e.x,goal=g.x;
    const cast={time,left:time,type,dir,from,marks:[]};
    e.cast=cast;e.step++;g.tellGap=level<=5?.56:.42;
    if(raiding(g)){
      cast.time=cast.left=Math.max(.54,time-(e.boss?.09:.07));
      if(e.role==='veteran'){
        // Leave enough headroom for the quickest answer to remain readable.
        cast.time=cast.left=Math.max(.68,cast.time);
        e.adapt=e.nextRead||'';e.nextRead='';
        if(e.adapt)cast.time=cast.left=Math.max(.54,cast.time+(e.adapt==='fast'?-.16:.27))
      }
      if(e.blocking)e.blocking=false;
      if(e.retort){cast.braced=true;e.retort=false}
    }
    // The yellow sweep stops at the final contact position, including
    // the radius of the dashing sprite. Columns include the player's feet.
    function mark(x,r,style,lag=0,v=0){
      if(x+r< -edge-21||x-r>edge+21)return;
      const m={x,r,style,lag,tier:e.tier};
      if(v)m.v=v;
      if(g.drop?.node&&column(m)){
        // A tall strike can hit above any ledge over its horizontal span.
        // Extend the rails even when the keeper jumps after the warning.
        let altitude=g.lift||0;
        for(const [u,v,w] of g.drop.node.platforms||[]){
          if(abs(x-u)<=r+w/2)altitude=Math.max(altitude,v)
        }
        m.height=clamp(round(altitude+48),72,191)
      }
      cast.marks.push(m)
    }
    if(type==='hop'||type==='pounce'||type==='rush'||spell?.[3]==='dash'){
      cast.radius=type==='hop'?12:e.boss?21:15;
      const distance=type==='hop'?32:type==='pounce'?(e.tier===1?122:157):
        type==='tumble'?62:type==='sickle'?87:type==='millrace'?164:type==='reap'?166:224;
      cast.to=clamp(from+dir*distance,lo,hi);
      const duration=type==='hop'?.21:type==='pounce'?.31:.43;
      // A short rush against the wall must still fit inside one dodge.
      cast.duration=Math.max(.1,duration*abs(cast.to-from)/distance);
      mark((cast.to+from)/2,abs(cast.to-from)/2+cast.radius,'dash')
    }else if(spell){
      const [, , ,style,v]=spell;
      if(raiding(g)&&abs(g.v)>42&&(type==='windfall'||type==='toll'||type==='refraction')){
        mark(goal+clamp(round(g.v*(cast.time+.23)),-118,118),16,style,.15)
      }
      if(type==='undertow'){
        // At low health the water wheel sheds a second wave. Both are low
        // enough for a jump and the gap allows the keeper to land between.
        for(const s of [-1,1])mark(from+s*18,11,style,0,s*v);
        if(angry)mark(from+dir*18,11,'cog',.87,dir*187)
      }else if(type==='wellhead'){
        for(const s of [-1,1])mark(goal+s*78,19,style);
        mark(goal,23,style,.29);
        if(angry)mark(goal-dir*148,16,style,.46)
      }else if(type==='waterwheel'){
        // A curtain of foam rolls out low. Move through it or jump over
        // the tumbling crests, then clear the final spout.
        for(let j=0;j<4;j++)mark(from+dir*(24+j*48),24,style,.13*j);
        if(angry)mark(goal,16,'sluice',.68)
      }else if(type==='crosslight'){
        // The two prisms reach the marked crossing simultaneously.
        // Only launch from inside the arena when pressed against an edge.
        for(const s of [-1,1]){
          const u=goal+s*132;
          if(abs(u)<edge)mark(u,11,style,0,-s*v)
        }
        if(angry)mark(goal,14,'glass',.21)
      }else if(type==='reflections'){
        for(let j=-2;j<=2;j++)mark(goal+j*68,15,style,.115*(2-abs(j)));
        if(angry)for(const s of [-1,1])mark(goal+s*34,13,style,.62)
      }else if(type==='fan'){
        for(const s of [-1,1]){
          mark(from+43*s,39,style);
          mark(from+121*s,39,style,.17);
          if(angry)mark(from+199*s,39,style,.34)
        }
      }else if(type==='starfall'){
        // Sequential shafts strike from the rear of the keeper's position
        // toward the caster. Run at the queen or slip through a single ray.
        const count=angry?3:2;
        for(let j=-count;j<=count;j++)mark(goal-dir*j*51,19,style,.145*(count+j))
      }else if(type==='espalier'){
        // A pair of outer blooms announces the delayed flower underfoot.
        // The gaps stay open throughout both phases.
        for(const s of [-1,1])mark(goal+s*83,16,style);
        mark(goal,21,style,.26);
        if(angry)for(const s of [-1,1])mark(goal+s*154,13,style,.15)
      }else if(type==='briarward'){
        // A low hedge travels in three ripples. All roots are marked at
        // once and a single well-timed jump clears adjacent strikes.
        for(let i=0;i<3;i++)mark(from+dir*(22+i*57),31,style,i*.15)
      }else if(type==='pollinate'){
        for(const s of [-1,1]){
          mark(from+s*14,11,style);cast.marks[cast.marks.length-1].v=s*v
        }
        if(angry)mark(goal,15,'rose',.42)
      }else if(type==='crush')mark(from+dir*27,46,style);
      else if(type==='flood'||type==='refraction'){
        mark(goal,17,style);
        if(type==='flood')mark(goal-dir*52,17,style,.18);
        else mark(goal-dir*74,16,style,.22)
      }else if(v){
        mark(from+dir*14,12,style);cast.marks[0].v=dir*v
      }else if(type==='snap')mark(from,56,style);
      else if(type==='toll'||type==='pages'||type==='flap'){
        // The second strike falls where an early forward dodge would end.
        // Both positions are committed before the player starts to move.
        mark(goal,17,style);mark(goal-dir*65,15,style,.16)
      }else if(type==='quartz'){
        mark(from+dir*34,37,style);
        mark(from+dir*100,33,style,.12)
      }else mark(goal,type==='spores'?15:18,style)
    }else if(type==='stomp'){
      mark(from,94,'thorn')
    }else if(type==='grove'){
      mark(goal,22,'root');
      if(e.boss)for(let s of [-1,1])mark(goal+s*78,19,'root',.12)
    }else if(type==='hail'||type==='winter'||type==='fire'){
      const cold=type!=='fire',style=cold?'ice':'flame';
      const span=type==='winter'?2:e.boss?1:0;
      for(let j=-span;j<=span;j++){
        const pos=goal+j*(cold?73:85);
        mark(pos,cold?17:22,style,.09*abs(j))
      }
    }else{
      const both=type==='roots'||type==='sunrise';
      const style=type==='roots'?'vine':type==='sunrise'?'sun':'orb';
      const speed=type==='roots'?153:type==='sunrise'?228:e.boss?207:138+level*4;
      for(const s of both?[-1,1]:[dir]){
        mark(from+s*14,12,style);
        const m=cast.marks[cast.marks.length-1];m.v=s*speed;
        if(type==='frost')cast.marks.push({...m,lag:.87})
      }
    }
  }
  function release(g,e,emit){
    const c=e.cast;
    e.attack=1;e.cast=null;
    e.cd=(spells[c.type]?.[2]??pauses[c.type])*(e.boss&&e.hp<=e.max/2?.88:1);
    e.rest=c.to!==undefined?c.duration+.31:.43;
    if(raiding(g)){
      e.cd*=e.boss?.62:.72;
      if(e.fury>0||e.rally>0)e.cd*=e.fury>0?.64:.8;
      for(const m of c.marks)e.cd=Math.max(e.cd,m.lag+.2)
    }
    if(c.to!==undefined){
      e.dash={...c,age:0,spent:false};return
    }
    for(const m of c.marks){
      const life=m.v?4:m.style==='thorn'?.31:.38;
      g.hazards.push({...m,life,age:-m.lag,windup:c.time+m.lag,owner:e.id,spent:false})
    }
    emit('launch',e.x)
  }
  function advanceFoe(g,e,dt,hit,emit,lo,hi){
    if(e.role==='guardian'){
      lo=Math.max(lo,e.anchor-54);hi=Math.min(hi,e.anchor+54)
    }
    if(e.reaction&&(e.reaction.age+=dt)>=e.reaction.life)e.reaction=null;
    if(e.broken)e.broken=Math.max(0,e.broken-dt);
    e.flash=Math.max(0,e.flash-dt);e.attack=Math.max(0,e.attack-dt*3.7);
    e.stagger=Math.max(0,e.stagger-dt);e.moving=false;
    const raid=raiding(g);
    if(raid&&!e.boss&&e.stagger>0&&!e.cast&&!e.dash&&!e.retort){
      e.retort=true;e.rest=Math.max(e.rest,.14)
    }
    e.rest=Math.max(0,e.rest-dt);e.cd-=dt;e.wake-=dt;
    if(raid&&e.lordSite&&!g.drop.raid.defense){
      royal.fight(g,e,dt,hit,emit,lo,hi);return
    }
    if(e.role&&watchTactics.progress(g,e,dt,lo,hi,emit))return;
    if(e.dash){
      const d=e.dash;
      const old=e.x;
      d.age+=dt;
      e.x=lerp(d.from,d.to,clamp(d.age/d.duration));e.moving=true;e.attack=1;
      if(!d.spent&&g.lift<=(e.boss?31:20)&&
         g.x>=Math.min(old,e.x)-d.radius&&g.x<=Math.max(old,e.x)+d.radius){
        d.spent=true;hit(e.boss?2:1)
      }
      if(d.age>=d.duration){e.dash=null;e.attack=.55}
      return
    }
    if(e.push){
      const dx=e.push*(1-Math.exp(-19*dt));
      e.x=clamp(e.x+dx,lo,hi);e.push-=dx;
      if(abs(e.push)<.08)e.push=0
    }
    if(e.cast){
      const c=e.cast;
      // An interrupted enemy cannot drag the hitbox behind a warning.
      // Minor hits don't lock a boss out of its entire move set.
      if(!e.boss&&!c.braced&&e.stagger>0){
        if(raid)e.retort=true;
        e.cast=null;e.cd=raid?.18:.33;e.rest=.14;return
      }
      if((e.boss||c.braced)&&c.to!==undefined){e.x=c.from;e.push=0}
      c.left-=dt;
      const u=clamp(1-c.left/c.time);
      // Upper-floor attackers commit halfway through their leap tell.
      // A light hit can still interrupt them before the leading edge lights up.
      if(c.type==='pounce'&&e.tier>1&&u>=.48)c.braced=true;
      if(c.type==='millrace'&&u>=.22)c.braced=true;
      if((c.type==='flood'||c.type==='refraction')&&u>=.36)c.braced=true;
      e.attack=.21+.5*u*u;
      if(raid&&!e.boss&&u>=(e.captain?.17:.32))c.braced=true;
      if(c.left<=0)release(g,e,emit);
      return
    }
    if(e.stagger>0&&!e.retort||e.rest>0||e.wake>0)return;
    const dx=g.x-e.x,d=abs(dx);
    if(d>1)e.facing=Math.sign(dx);
    if(e.route&&tend(e,dt,d,g.drop?.node&&!g.drop.raid?.town&&abs(g.x)>hi-110)){
      e.x=clamp(e.x,lo,hi);return
    }
    if(e.role&&watchTactics.act(g,e,d,dt,lo,hi,emit))return;
    if(e.runner&&crossFlank(g,e,dt,lo,hi))return;
    let type=attackFor(e),reachLength=type==='pounce'&&e.tier>1?139:(spells[type]?.[1]??reach[type]);
    if(raid&&!e.boss&&e.role!=='guardian'&&(g.x<lo||g.x>hi||g.lift>28||d>reachLength&&(e.retort||g.v*e.facing>35))){
      type=['windfall','toll','refraction'][e.raidIndex];reachLength=174
    }
    const range=e.raidIndex!=null&&typeof W==='number'?Math.min(reachLength,Math.max(60,W*.5-18)):reachLength;
    if(d<=range&&e.cd<=0&&g.tellGap<=0){
      prepare(g,e,type,lo,hi);return
    }
    if(e.role==='ranged'&&watchTactics.position(g,e,dt,lo,hi))return;
    // A ranged creature shuffles back to cast. Melee foes spread along the
    // path, leaving enough separation to see a second attacker's intent.
    const ranged=e.kind==='wisp'||e.boss&&(e.orchard?e.species==='prismqueen':e.tier===2);
    let move=d>range*.68?e.facing:ranged&&d<76?-e.facing:0;
    if(d<35&&!ranged)move=0;
    if(e.root>0)move=0;
    const target=e.x+move*e.speed*dt*(raid?(d>range?1.65:1.2):1)*(e.fury>0?1.42:e.rally>0?1.15:1);
    for(const other of g.enemies){
      if(other.gone||other===e||other.dash||ranged||other.kind==='wisp')continue;
      if(abs(target-other.x)<30&&abs(target-other.x)<abs(e.x-other.x)){move=0;break}
    }
    if(move){
      const old=e.x;e.x=clamp(target,lo,hi);
      e.moving=old!==e.x
    }
  }
  const lowStrike=style=>style==='thorn'||style==='shard'||style==='crystal'||style==='mill'||style==='briar'||style==='crest';
  function advanceHazard(g,h,dt,hit){
    const before=h.age;
    h.age+=dt;
    if(h.age<0)return;
    if(h.v){
      const old=h.x;
      h.x+=h.v*(h.age-Math.max(0,before));
      const level=h.arcane?18:h.style==='orb'||h.style==='seed'?27:h.style==='sun'||h.style==='meteor'?24:18;
      if(!h.spent&&g.lift<=level&&g.x>=Math.min(old,h.x)-h.r&&g.x<=Math.max(old,h.x)+h.r){
        h.spent=true;hit(1)
      }
    }else if(!h.spent&&h.age>=.04&&h.age<.19&&abs(g.x-h.x)<=h.r&&
        (!lowStrike(h.style)||g.lift<=25)){
      h.spent=true;hit(h.style==='flame'||(h.style==='ice'&&g.floor===10)?2:1)
    }
  }
  function tick(g,dt,hit,emit=()=>{}){
    if(g.mode!=='play'||g.drop&&(g.active===false||g.drop.arrival>0))return;
    const raid=g.drop?.raid,town=raid?.defense?null:raid?.town;
    if(town){
      royal.tick(g,dt,hit,emit);
      if(g.mode!=='play')return
    }
    g.tellGap=Math.max(0,g.tellGap-dt);
    const edge=boundary(g);
    for(const e of g.enemies){
      if(e.gone)continue;
      if(e.sprouting&&e.wake<=dt)e.sprouting=false;
      const post=town?.posts[e.post];
      advanceFoe(g,e,dt*(e.chill>0?(e.boss?.8:.6):1),hit,emit,post?.min??-edge,post?.max??edge);
      // Carry phase over changes in gait, freezes and hitstop.
      const rate=e.kind==='wisp'?4:!e.moving?2.6:e.boss?5:e.kind==='moss'?8:12;
      e.phase=((e.phase||0)+dt*rate)%tau;
      if(g.mode!=='play')return
    }
    for(let i=g.hazards.length-1;i>=0;i--){
      const h=g.hazards[i];
      if(!g.enemies.some(e=>e.id===h.owner&&!e.gone)){g.hazards.splice(i,1);continue}
      advanceHazard(g,h,dt,hit);
      if(g.mode!=='play')return;
      if(h.age>=h.life||abs(h.x)>boundary(g)+42||h.v&&h.spent)g.hazards.splice(i,1)
    }
  }

  // Art is drawn on the keeper's pixel grid, with no full-frame buffers.
  function gem(c,x,y,w,h,base,light){
    poly(c,ink,[x,y-h-2,x+w+2,y,x,y+h+2,x-w-2,y]);
    poly(c,base,[x,y-h,x+w,y,x,y+h,x-w,y]);
    poly(c,light,[x,y-h,x,y+h,x-w,y]);
    line(c,bright,x,y-h,x-w,y);rect(c,bright,x-1,y-1,2,2)
  }
  function canopy(c,x,y,t,glint){
    for(const s of [-1,1]){
      const sway=round(sin(2.4*t+s)*2);
      for(let j=0;j<3;j++){
        const a=x+s*(13+j*8),b=y-61+j*5+sway;
        line(c,ink,a-1,b-2,x+s*20-1,y-48,4);
        line(c,'#995330',a,b,x+s*20,y-49,2);
        oval(c,'#123036',a,b,9,6);
        oval(c,'#19634a',a,b-2,8,5);
        for(let k=0;k<6;k++){
          const u=a+(7*k%15)-7,v=b-6+k%4;
          rect(c,k%2?'#41a964':'#6ab964',u,v,4,3);
          rect(c,k%2?'#cbdb65':'#add962',u,v-1,2)
        }
        const d=b+14+round(3*sin(t*2+j));
        line(c,'#2f6842',a+s*5,b+2,a+s*6,d);
        rect(c,'#b5e571',a+s*6,d-4,2,2);
        rect(c,'#48ffc3',a+s*6,d,2,3);
        if(glint)glow(c,a+s*6,d,13,skies[0],glint)
      }
    }
  }
  function solar(c,x,y,t,glint){
    const rad=35+glint*4;
    // The umbra follows the crown. Its dark centre keeps the silhouette
    // legible while the ceiling's eclipse passes behind the king.
    glow(c,x,y-9,56,'#35102a',.95,51,'source-over');
    oval(c,'#44172ddd',x,y,32,32);
    glow(c,x,y,72,'#ff4215',.34+glint*.23);
    for(let j=0;j<24;j++){
      const a=t*.34+tau*j/24,u=cos(a),v=sin(a);
      const b=rad+4+(j%3===0?8:0)+sin(t*4+j)*2;
      poly(c,'#a42e36',[x+rad*u-4*v,y+rad*v+4*u,x+b*u,y+b*v,x+rad*u+4*v,y+rad*v-4*u]);
      line(c,'#ff8434',x+(rad-3)*u,y+(rad-3)*v,x+b*u,y+b*v);
      if(j%3===0)speck(c,x+b*u,y+b*v,1,'#fff8ac')
    }
    for(let j=0;j<88;j++){
      const a=t*.34+tau*j/88;
      rect(c,j%4?'#ffaf34':bright,x+rad*cos(a),y+rad*sin(a),3,2)
    }
    for(const s of [-1,1])for(let j=0;j<4;j++){
      const u=x+s*(31+j*5),v=y-10+j*6;
      const tip=v-23+sin(t*4+j)*5;
      poly(c,'#8c2240',[x+s*15,y+21,u,v,u+s*6,tip,u-s*9,v+4]);
      line(c,'#ff631f',u,v,u+s*6,tip,2);line(c,'#ffc841',u,v,x+s*15,y+21)
    }
  }
  function oracle(c,x,y,t,e,alpha,glint,rim,stamp){
    const v=y-46+round(sin(t*3)*3);
    glow(c,x,v,66,'#38b5ff',.47+glint*.27);
    for(let s of [-1,1]){
      for(let j=0;j<4;j++){
        const u=x+s*(29+j*6),w=v+j*5-17+sin(t*3+j)*3;
        const a=x+s*(10+j*2),b=v+21-j;
        poly(c,'#17335b',[a,b,u-s*5,w+10,u,w-5,u+s*2,w+17,a+s*5,b+4]);
        poly(c,'#3989bd',[a,b,u-s*3,w+11,u,w,u,w+17,a+s*4,b+2]);
        line(c,'#beffff',u,w,u-s*3,w+12);
        line(c,'#68eaff',u-s*3,w+12,a,b)
      }
      const hx=x+s*35,hy=y-16+sin(t*3+s)*4-glint*16;
      gem(c,hx,hy,5,10,'#376eb9','#bcffff');
      glow(c,hx,hy,18,'#6ffaff',.8)
    }
    drawCreature(c,x,y,t,e,alpha,rim,stamp);
    for(let j=-1;j<=1;j++){
      const u=x+j*9,k=v-28+abs(j)*5;
      gem(c,u,k,3,6,'#4974be','#9efaff')
    }
    for(let j=0;j<3;j++){
      const a=t*1.7+j*tau/3,u=x+cos(a)*43,k=v-7+sin(a)*17;
      speck(c,u,k,2,'#eeffff');glow(c,u,k,10,'#64efff',.67)
    }
  }
  function garland(c,x,y,t,glint,angry){
    // A broken floral halo grows thorns as the Graftmother weakens.
    const u=y-49,r=32+round(glint*4);
    glow(c,x,u-3,56,'#170c24',.93,49,'source-over');
    glow(c,x,u,54,'#ab1746',.32+glint*.2);
    for(let i=0;i<54;i++){
      const a=PI*(.92+1.16*i/54),b=a+.084,dx=cos(a),dy=sin(a);
      const h=x+dx*r,v=u+dy*r;
      line(c,ink,h-1,v-1,x+cos(b)*r-1,u+sin(b)*r-1,3);
      line(c,i%3?'#a45f42':'#ffd785',h,v,x+cos(b)*r,u+sin(b)*r);
      if(i%5===2){
        const length=angry?8:4;
        line(c,'#b64752',h,v,h+dx*length,v+dy*length,2);
        speck(c,h+dx*length,v+dy*length,angry?2:1,'#ffe08b')
      }
    }
    for(let i=0;i<14;i++){
      const a=(i/14+t*(angry?.53:.31))%1;
      const h=x+sin(i*1.92+a*2)*(37+6*cos(i*2)),v=y-81+a*73;
      rect(c,i%3?'#ff7380':'#ffdf9e',h,v,i%2?1:3,i%2?3:1)
    }
  }
  function waterwheel(c,x,y,t,glint,angry){
    // The broken mill follows the king. A counter-rotating ring of
    // spillwater gathers under the paddles while the next cast winds up.
    const v=y-43,r=39,spin=t*(angry?.81:.38)+.19*glint;
    glow(c,x,v,62,'#100d29',.95,55,'source-over');
    glow(c,x,v,76,'#0ec6af',.32+.22*glint,52);
    for(let j=0;j<16;j++){
      const a=spin+j*tau/16,h=cos(a),w=sin(a),u=x+h*r,b=v+w*r;
      if(j%2===0){
        line(c,ink,x-2,v-2,u-2,b-2,5);
        line(c,'#914c36',x-1,v-1,u-1,b-1,3);
        line(c,'#f18e48',x,v,u,b)
      }
      const f=u+6*h,z=b+6*w;
      poly(c,ink,[u-w*6,b+h*6,f-w*6,z+h*6,f+w*6,z-h*6,u+w*6,b-h*6]);
      line(c,'#945835',f-2*h-w*4,z-2*w+h*4,f-2*h+w*4,z-2*w-h*4,3);
      line(c,'#f0a04b',f-w*4,z+h*4,f+w*4,z-h*4);
      const next=a+tau/16;
      const q=x+r*cos(next),k=v+r*sin(next);
      line(c,ink,u-2,b-2,q-2,k-2,6);line(c,'#915032',u-1,b-1,q-1,k-1,4);
      line(c,'#ffbd67',u,b,q,k);
      const rim=angry?'#ffab5b':'#64ffe1';
      rect(c,rim,u-1,b-1,3,3);rect(c,bright,u,b);
      if(j%2===0)glow(c,u,b,12,rim,.64+.29*glint)
    }
    for(const s of [-1,1])for(let j=0;j<7;j++){
      const phase=(t*.94+j*.16)%1,h=x+s*(39+sin(j*2+phase)*7);
      const v=y-44+phase*40;
      rect(c,j%3?'#48e6d0':'#d0ffff',h,v,1,2+4*phase);
      rect(c,'#64ffe1',h,y-2,3,1)
    }
  }
  function rosette(c,x,y,t,glint,angry){
    // Leaded panes fan outward during the tell and split in two at half
    // health. Opposite facets catch the same travelling point of light.
    const v=y-46;
    glow(c,x,v,66,'#130c2b',.94,56,'source-over');
    glow(c,x,v,70,'#dd49d3',.29+.2*glint,52);
    for(const s of [-1,1])for(let j=0;j<6;j++){
      const a=-.94+j*.297+.046*sin(t*2+j),u=cos(a)*s,w=sin(a);
      const r=41+(j%2?5:10)+round(sin(t*2+j)*3)+7*glint;
      const h=x+u*r,b=v+w*r,f=x+u*32,k=v+w*32;
      const shine=(sin(t*3-j)+1)*.5;
      const pale=(j%2===0)!==angry,col=pale?'#89fbee':'#ffb6de';
      poly(c,ink,[x,v,f-7*w,k+7*u,h+u*3,b+w*3,f+7*w,k-7*u]);
      poly(c,pale?'#376599':'#813b91',[x+u*11,v+w*11,f-5*w,k+5*u,h,b,f+5*w,k-5*u]);
      poly(c,pale?'#6ccede':'#e485dc',[f,k,h,b,f+5*w,k-5*u]);
      line(c,col,f+5*w,k-5*u,h,b);line(c,'#ffc373',f-5*w,k+5*u,h,b);
      if(angry){
        const l=h+u*(7+glint*3),m=b+w*(7+glint*3);
        line(c,ink,h,b,l,m,3);speck(c,l,m,2,col)
      }
      glow(c,h,b,13,col,.2+.64*shine);speck(c,h,b,1+shine,bright)
    }
    for(let j=0;j<18;j++){
      const a=(t*.58+j*.34)%1,u=x+sin(j*3.71+sin(t)*.1)*46;
      rect(c,j%2?'#78fcff':'#ffabd1',u,y-7-79*a,2,2)
    }
  }
  function germinate(c,x,y,t,e){
    const q=clamp(1-e.wake/1.28),color='#fc9661';
    glow(c,x,y-13,31,color,.38+.23*sin(t*8),24);
    // A broken seed circle and climbing sparks mark the safe wind-up.
    for(let j=0;j<20;j++){
      const a=t+j*tau/20;
      const h=x+cos(a)*(20-q*8),v=y-2+sin(a)*3;
      rect(c,j/20<q?bright:'#da6551',h,v,3,1)
    }
    for(let i=0;i<7;i++){
      const p=(q*2+i*.37)%1,h=x+sin(i*4.62)*15;
      line(c,'#a94148',h,y-p*39,h,y-p*39+4);
      rect(c,color,h,y-p*39,2,2)
    }
  }
  // The impulse belongs to the contact (including a pulling strike), never
  // to the next facing change. Poison ticks cannot restart a melee flinch.
  function react(e,hit){
    if(!hit?.dir||reduced.matches)return;
    const press=hit.type===2,pin=hit.type===1,force=clamp(
      .76+(press?.32:0)+(hit.tip?.4:0)+(hit.final?.26:0)+(hit.counter?.44:0)+
      (hit.dive?.25:0)+.22*(hit.charge||0),0,1.58);
    e.reaction={age:0,life:.1+.083*force,dir:Math.sign(e.push)||hit.dir,press,pin,force}
  }
  // Bend one atlas pose about its feet in whole pixel steps. The flash
  // mask and the attack outline use the same bands as the body. Neither
  // the ground shadow nor a committed strike marker follows the recoil.
  function bend(e,lean,crush,rise){
    const sign=e.facing<0?-1:1;
    const height=e.boss?69:e.kind==='moss'?24:e.kind==='wisp'?42:34;
    const amount=round(lean*sign),lift=round(rise),sy=1-crush,sx=1+.55*crush;
    return (c,art,x,y)=>{
      const w=art.width,h=art.height,width=round(w*sx/2)*2;
      const bands=abs(amount)+1;
      for(let i=0;i<bands;i++){
        const a=i===0?0:round(-y-height*(1-i/bands));
        const b=i+1===bands?h:round(-y-height*(1-(i+1)/bands));
        const top=round((a+y)*sy),bottom=round((b+y)*sy);
        const left=x+(w-width)/2+(bands-1-i)*Math.sign(amount);
        c.drawImage(art,0,a,w,b-a,left,top-lift,width,bottom-top)
      }
    }
  }
  function flinch(e){
    const r=e.reaction;
    if(!r||reduced.matches)return;
    const p=r.age/r.life;
    const mass=e.boss?(e.exposed>0?.64:.36):e.captain||e.species==='miller'?.72:1;
    // Brace keeps the feet planted and the attack silhouette readable.
    const held=e.cast?.braced||e.dash;
    const power=r.force*mass*(held?.43:1);
    const pulse=power*((1-smooth(.12,.69,p))-.22*sin(PI*clamp((p-.48)/.52)));
    const small=e.kind==='moss',spirit=e.kind==='wisp',militia=e.raidIndex===0;
    const lean=r.dir*pulse*(r.pin?6:small?2.6:4.5);
    const squash=pulse*(r.press?.22:small?.16:r.pin?-.075:.075);
    const rise=held||e.boss||militia||r.press?0:power*sin(PI*p)*(spirit?6:small?3:2);
    return bend(e,lean,squash,rise)
  }
  function sprite(c,x,y,t,e,alpha=1,rim=null,stamp=flinch(e),floorAt){
    if(e.raidIndex!=null)return raidFolk.draw(c,x,y,t,e,alpha,rim,stamp,floorAt);
    x=round(x);y=round(y);
    if(!e.boss||e.gone){drawCreature(c,x,y,t,e,alpha,rim,stamp);return}
    const glint=e.cast?clamp(1-e.cast.left/e.cast.time):0;
    c.save();c.globalAlpha=alpha;
    if(e.tier===2&&!e.orchard)oracle(c,x,y,t,e,alpha,glint,rim,stamp);
    else{
      if(e.species==='graftmother')garland(c,x,y,t,glint,e.hp<=e.max/2);
      else if(e.species==='sluiceking')waterwheel(c,x,y,t,glint,e.hp<=e.max/2);
      else if(e.species==='prismqueen')rosette(c,x,y,t,glint,e.hp<=e.max/2);
      else if(e.tier===1)canopy(c,x,y,t,glint);
      else solar(c,x,y-43,t,glint);
      drawCreature(c,x,y,t,e,alpha,rim,stamp)
    }
    c.restore()
  }
  // Echoes are detached from combat as soon as health reaches zero.
  // Advance only the visual clock, including through the lethal hit stop.
  function defeat(c,x,y,t,o){
    const e=o.foe,p=clamp(o.age/o.life),dir=Math.sign(o.drift)||1;
    const still=reduced.matches||!o.drift;
    const fall=still?0:smooth(.13,.76,p),away=still?0:1-(1-p)**3;
    const watch=e.raidIndex===0,wisp=e.raidIndex===1||e.raidIndex==null&&e.kind==='wisp';
    const small=!watch&&!wisp&&e.kind==='moss',lord=e.boss;
    const x0=round(x+o.drift*away*(watch?.48:wisp?.66:1));
    const opacity=1-smooth(.22,.9,p);
    if(opacity>0){
      const lean=dir*((lord?3:5)*(1-fall)+(watch?1:wisp?0:7)*fall);
      const rise=lord||watch?0:wisp?18*fall:(small?4:9)*sin(PI*clamp(p/.67));
      const crush=wisp?-.12*fall:fall*(lord?.24:watch?.11:small?.65:.42);
      const pose={...e,gone:true,moving:false,attack:0,cast:null,dash:null,exposed:0,
        stagger:lord&&!still&&p>.08?1:0,flash:.14*(1-smooth(.01,.27,p)),
        fall:lord?+(!still&&p>=.14):watch&&fall>.05?(fall<.58?2:3):0,reaction:null};
      sprite(c,x0,y,t-o.age,pose,opacity,null,still?null:bend(e,lean,crush,rise))
    }
    if(still||p<.1||p>=1)return;
    c.save();
    c.globalAlpha=smooth(.1,.22,p)*(1-smooth(.72,1,p));
    if(e.raidIndex!=null)raidFolk.parting(c,round(x),y,e,dir,(p-.1)/.9);
    else{
      // Seeds scatter low, wisps spiral up and heavy creatures shed
      // fragments in a higher arc matching the region's natural color.
      const color=skies[e.tier-1],span=lord?37:small?18:22;
      for(let j=0;j<(lord?12:5);j++){
        const q=clamp((p-.1-j%3*.055)*1.5),a=j*2.4+q*2;
        const u=x0+(wisp?cos(a)*11:sin(j*4.3)*span*q);
        const v=y-(wisp?27+(35+sin(j)*9)*q:3+(lord?48:13)*(1-q)+(9+j%4*3)*sin(PI*q));
        if(wisp)speck(c,u,v,1,j%2?color:bright);
        else line(c,j%2?color:bright,u,v,u+cos(a)*3,v+sin(a)*3,2)
      }
    }
    c.restore()
  }
  // Amber threats can pass under a jump. Rose lanes reach above its apex.
  // A cast may contain several pulses. Each pulse keeps one continuous
  // clock from the start of the windup until its own release.
  const reduced=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  const column=m=>!m.v&&m.style!=='dash'&&!lowStrike(m.style);
  const dangerColor=e=>e.cast?.marks?.some(column)?high:low;
  const arrival=(cast,m)=>clamp((cast.time-cast.left)/(cast.time+(m.lag||0)));
  function caster(c,e,x,ground){
    if(e.gone||!(e.cast||e.dash&&!e.dash.spent))return null;
    const color=dangerColor(e),power=e.cast?smooth(.03,.97,1-e.cast.left/e.cast.time):1;
    const h=clearance(e),y=ground-round(h*.41),w=e.boss?74:e.kind==='wolf'?47:35;
    glow(c,x,y,w+13,'#170c26',.72,h,'source-over');
    glow(c,x,y,w+7*power,color,.52+.46*power,h*.91);
    glow(c,x,ground-3,w,color,.38+.47*power,13);
    return {color,power}
  }
  // Lay the soft field below the actors so the keeper and the attacker's
  // silhouette stay intact. The two end flares mark the actual damage edges.
  function field(c,m,cam,p,floorAt){
    const x=round(m.x-cam),w=round(m.r),tall=column(m),color=tall?high:low;
    const y=floorAt(x)-2,h=tall?(m.height||72):21;
    const hot=smooth(.65,1,p),alpha=c.globalAlpha;
    glow(c,x,y-h*.35,w*1.75+12,'#140b27',.86,h*1.1,'source-over');
    // Fade the top into the scenery in pixel steps, leaving crisp side rails.
    bands(floorAt,x-w,w*2+1,(u,v,width)=>{
      for(let i=0;i<4;i++){
        const k=i===3?h-12:4,f=(i+1)*.25;
        c.globalAlpha=alpha*f*(.32+.21*p);
        rect(c,'#260e25',u,v-2-h+i*4,width,k);
        c.globalAlpha=alpha*f*(.07+.11*p+.11*hot);
        rect(c,color,u,v-2-h+i*4,width,k)
      }
      rect(c,color,u,v-11,width,9)
    });
    c.globalAlpha=alpha;
    glow(c,x,y-4,w*1.34+8,color,.39+.32*p,h*.64);
    for(const s of [-1,1])glow(c,x+s*w,floorAt(x+s*w)-2-h*.38,tall?15:10,color,.47+.49*hot,h*.9)
  }
  function warning(c,m,cam,p,floorAt){
    const x=round(m.x-cam),w=round(m.r),y=floorAt(x)-2;
    const tall=column(m),color=tall?high:low;
    const hot=p>=.8;
    glow(c,x,y,w+9,color,.32+p*.55,11);
    const n=round(w*p);
    bands(floorAt,x-w,2*w+1,(u,v,width)=>{
      rect(c,ink,u,v-3,width,6);rect(c,tall?'#982846':'#985120',u,v-2,width,4);
      const a=Math.max(x-n,u),span=Math.min(x+n+1,u+width)-a;
      if(span>0){rect(c,color,a,v-2,span,3);rect(c,bright,a,v-2,span)}
    });
    for(const s of [-1,1]){
      const a=x+w*s,b=floorAt(a)-2;
      rect(c,ink,a-2,b-9,5,13);
      rect(c,color,a-1,b-8,3,11);rect(c,bright,a,b-8,1,7);
      if(hot)speck(c,a,b-3,3,bright)
    }
    if(tall){
      // Rails and a downward spearhead read even on the ice and lava floors.
      const height=m.height||72,steps=floor(height/10);
      for(const s of [-1,1]){
        const a=x+w*s,base=floorAt(a)-2;
        for(let j=0;j<steps;j++){
          const k=base-14-j*10;
          rect(c,ink,a-1,k-1,3,8);
          rect(c,color,a,k,1,6);
          if(j/steps<p)rect(c,hot?bright:'#ffb896',a,k+2,1,4)
        }
      }
      const b=y-height+8+24*p*p;
      glow(c,x,b,20,color,.55+.4*p);
      if(m.style==='ice')gem(c,x,b,5,13,'#278cc7','#c9ffff');
      else if(m.style==='glass')gem(c,x,b,6,11,'#a44db4','#caffef');
      else if(m.style==='star'){
        gem(c,x,b,5,12,'#e7368f','#ffe191');speck(c,x,b,7,bright);
        line(c,bright,x,b-12,x,b+12)
      }
      else if(m.style==='apple'){
        const h=y-67+53*p*p;
        line(c,ink,x,h,x+2,h-9,2);line(c,'#d4ed86',x+1,h-7,x+7,h-9,2);
        oval(c,ink,x,h,8,7);oval(c,high,x,h,6,6);
        oval(c,'#ffa243',x-1,h-1,4,3);rect(c,bright,x-4,h-3,3,2)
      }else{
        poly(c,ink,[x-10,b-8,x,b+7,x+10,b-8,x,b-5]);
        poly(c,high,[x-7,b-6,x,b+5,x+7,b-6,x,b-3]);
        line(c,bright,x-4,b-3,x,b+2);line(c,bright,x,b+2,x+4,b-3);
        speck(c,x,b-8,hot?3:2,bright)
      }
    }else{
      const count=Math.max(1,floor((2*w-5)/27));
      for(let j=0;j<count;j++){
        const a=round(x+27*(j-(count-1)/2)),b=floorAt(a)-8-round(4*p);
        poly(c,ink,[a-8,b+3,a,b-7,a+8,b+3,a,b]);
        line(c,low,a-5,b,a,b-5,2);line(c,low,a,b-5,a+5,b,2);
        line(c,bright,a-4,b,a,b-4);line(c,bright,a,b-4,a+4,b)
      }
    }
    if(hot)bands(floorAt,x-w,2*w+1,(u,v,width)=>rect(c,bright,u,v-2,width,2))
  }
  function arrow(c,u,y,s,col){
    line(c,ink,u-2,y-6,u+s*4-2,y-2,5);line(c,ink,u+s*4-2,y-2,u-2,y+2,5);
    line(c,col,u,y-4,u+s*4,y,2);line(c,col,u+s*4,y,u,y+4,2)
  }
  function warnShot(c,m,cam,p,floorAt){
    const s=Math.sign(m.v),x=round(m.x-cam),alt=shotHeight(m.style),y=floorAt(x)-alt;
    const color=trail[m.style]||skies[m.tier-1];
    const range=clamp(round(abs(m.v)*.91),122,181);
    const left=x+(s>0?8:-range);
    const center=x+s*range*.47,lane=floorAt(center)-alt;
    glow(c,center,lane,range*.83,'#190d28',.85,22,'source-over');
    glow(c,center,lane,range*.72,low,.3+.38*p,13);
    const charge=round((range-8)*p),start=x+(s>0?8:-8-charge);
    bands(floorAt,left,range-7,(u,v,width)=>{
      rect(c,ink,u,v-alt-1,width,3);rect(c,'#cc7032',u,v-alt,width);
      const a=Math.max(start,u),span=Math.min(start+charge,u+width)-a;
      if(span>0)rect(c,p>.8?bright:low,a,v-alt,span)
    });
    const scroll=reduced.matches?0:round(10*p);
    for(let j=0;j<5;j++){
      const u=round(x+s*(15+scroll+(range-32)*j/4));
      arrow(c,u,floorAt(u)-alt,s,j/5<p?bright:low)
    }
    glow(c,x,y,31,low,.72+.28*p);
    oval(c,ink,x,y,4+5*p);oval(c,low,x,y,3+5*p);
    oval(c,color,x,y,2+4*p);speck(c,x,y,2+3*p,bright)
  }
  // Two sparks close in on the caster's diamond just before release.
  function alert(c,x,y,p,color){
    x=round(x);
    glow(c,x,y,24,'#190b20',.92,22,'source-over');
    glow(c,x,y,20,color,.54+p*.45);
    for(const s of [-1,1]){
      const u=round(x+s*(6+7*(1-p)));
      line(c,ink,u-1,y-1,u+3*s-1,y-5,4);
      line(c,color,u,y,u+3*s,y-4,2);rect(c,bright,u,y)
    }
    gem(c,x,y,4,7,color,p>.76?bright:color===high?'#ffbdad':'#ffed91');
    speck(c,x,y,p>.84?4:1,bright)
  }
  // The fill always reaches the same marked edges. Colour and glyphs
  // belong to the caster, but the jump/evade telegraph stays universal.
  const sigil={
    rose:['#ab2046','#ff7c8d'],briar:['#426347','#f2df51'],apple:['#a42c34','#ffc33e'],
    glass:['#884bb5','#bcffea'],sluice:['#288897','#bfffff'],mill:['#7c4a33','#ffc77a'],
    crest:['#15688c','#7efdd7'],star:['#af397d','#ffde91'],
    spore:['#d14864','#ffe563'],bell:['#207b9b','#99fff3'],page:['#8851c9','#ffda89'],
    root:['#1f694e','#99f781'],thorn:['#1f694e','#99f781'],
    ice:['#316cac','#97ffff'],shard:['#316cac','#97ffff'],crystal:['#834ada','#f9bfff'],
    ember:['#d13931','#ffa34f'],flame:['#e7432a','#ffdb64']
  };
  const trail={pit:'#ffad36',burr:'#e85772',prism:'#d194ff',stream:'#94ffdf',seed:'#ffcc31',wave:'#7effed',gale:'#c6edff',cog:'#ffbf49',meteor:'#ff6d34'};
  const shotHeight=style=>style==='orb'||style==='seed'?19:style==='sun'||style==='meteor'?16:12;
  function projectile(c,x,v,h,t,floorAt){
    const s=Math.sign(h.v),color=trail[h.style]||skies[h.tier-1];
    // The luminous leading edge marks the live side of the projectile.
    glow(c,x,v,37,'#110922',.98,32,'source-over');
    glow(c,x,v,34,low,.78,24);
    const altitude=shotHeight(h.style);
    glow(c,x-s*12,floorAt(x-s*12)-altitude,32,color,.81,17);
    oval(c,ink,x,v,11,10);oval(c,low,x,v,10,9);oval(c,ink,x,v,8,8);
    for(let j=5;j>=0;j--){
      const a=x-s*j*4,ground=floorAt(a),b=ground-altitude+j*sin(j+t*15)*.6;
      if(h.style==='vine'){
        const d=b-7+2*j,y=ground-2;
        poly(c,'#248270',[a-5,y,a,d,a+5,y]);line(c,'#cfff86',a,d,a+3,y);
      }else if(h.style==='wave'||h.style==='gale'||h.style==='stream'){
        const u=j*1.7,next=b+floorAt(a-s*7)-ground;
        line(c,color,a,b-u,a-s*7,next-u+3,2);line(c,color,a,b+u,a-s*7,next+u-3);
      }else oval(c,j>1?color:bright,a,b,7-j,6-j)
    }
    if(h.style==='prism'){
      gem(c,x,v,10,7,'#a04cc4','#a9ffd5')
    }else if(h.style==='pit'||h.style==='burr'){
      oval(c,ink,x,v,9);oval(c,'#933045',x,v,8);
      for(let i=0;i<8;i++){
        const a=t*s*4+i*PI/4;
        line(c,color,x+cos(a)*6,v+sin(a)*6,x+cos(a)*11,v+sin(a)*11,2)
      }
    }else if(h.style==='cog'||h.style==='seed'){
      const cog=h.style==='cog';
      oval(c,ink,x,v,9);oval(c,cog?'#ab5d33':'#c55048',x,v,7);
      for(let j=0;j<8;j++){
        const a=t*6*s+j*PI/4,u=x+cos(a)*8,b=v+sin(a)*8;
        if(cog)rect(c,color,u-2,b-2,4,4);
        else oval(c,color,u,b,2,2)
      }
    }else if(h.style==='meteor'){
      oval(c,'#912636',x,v,8);line(c,'#ffb12d',x-6,v+2,x+6,v-3,3)
    }
    for(let j=-7;j<=7;j++){
      const a=x+s*round(Math.sqrt(121-j*j));
      rect(c,ink,a-1,v+j,3,1);rect(c,low,a,v+j);
      if(abs(j)<5)rect(c,bright,a-s,v+j)
    }
    speck(c,x,v,4,bright)
  }
  function burst(c,x,y,h,p,grow,shade,rim){
    // Travelling rings, tumbling pages and puffing pollen share a column,
    // but have their own silhouettes even without the colour accents.
    for(let i=0;i<8;i++){
      const a=i*tau/8+p*4,u=x+sin(a)*h.r*.68,v=y-(14+i*8)*grow;
      if(h.style==='page'){
        const lean=round(4*cos(a));
        poly(c,shade,[u-5,v-6,u+5,v+lean-6,u+5,v+lean+6,u-5,v+6]);
        poly(c,rim,[u-4,v-5,u+4,v+lean-5,u+4,v+lean+5,u-4,v+5]);
        for(let k=-2;k<=2;k+=2)line(c,shade,u-2,v+k,u+2,v+k+lean*.7)
      }else if(h.style==='bell'){
        for(let k=0;k<18;k++){
          const b=k*tau/18,r=(.8+.2*cos(a))*h.r;
          rect(c,k%3?rim:bright,x+cos(b)*r,v+sin(b)*3,2,2)
        }
      }else{
        oval(c,shade,u,v,3,4);oval(c,rim,u,v-1,2,3);
        speck(c,u+4,v+2,1,bright)
      }
    }
    line(c,rim,x,y,x,y-68*grow,2);speck(c,x,y-66*grow,3,bright)
  }
  function shoot(c,x,h,p,grow,shade,rim,floorAt){
    // Buds unfurl upward from a marked stem. Mill and sluice impacts
    // share the same timing, but erupt in a wash of foam instead.
    if(h.style==='rose'||h.style==='briar'||h.style==='apple'){
      const low=h.style==='briar';
      for(const d of [-1,0,1]){
        const u=x+d*h.r*.63,y=floorAt(u)-2,v=y-(low?24:71)*grow*(1-.28*abs(d));
        const w=u+sin(d+p*9)*4;
        line(c,ink,u-2,y,w-2,v,5);line(c,'#528448',u-1,y,w-1,v,3);
        line(c,'#d6ff85',u,y,w,v);
        for(const j of [-1,1]){
          const b=y+(v-y)*(j===1?.32:.64);
          line(c,'#9dce4c',u,b,u+6*j,b-6*grow,2)
        }
        if(low){line(c,rim,w,v,w+1,v+3);continue}
        oval(c,shade,w,v,7,7);
        if(h.style==='rose'){
          for(let j=0;j<5;j++){
            const a=j*tau/5+p;
            oval(c,rim,w+cos(a)*5,v+sin(a)*5,3)
          }
        }else{
          oval(c,rim,w,v,5,6);line(c,'#a6ee65',w,v-6,w+5,v-9,2)
        }
        speck(c,w,v,2,bright)
      }
    }else{
      const size=lowStrike(h.style)?24:(h.height||70);
      for(let j=0;j<8;j++){
        const u=x+h.r*(j-3.5)/4,y=floorAt(u)-2,v=y-size*(.67+.33*cos(j*4+p*2))*grow;
        const w=u+5*sin(j+p*3);
        line(c,shade,u-2,y-4,w-2,v,5);line(c,rim,u,y-2,w,v,2);
        oval(c,bright,w,v,2,2);rect(c,rim,u,v-6*grow,2,2)
      }
    }
  }
  function hazard(c,h,cam,t,floorAt){
    const x=round(h.x-cam),y=floorAt(x)-2;
    if(h.age<0){
      if(h.v)warnShot(c,h,cam,clamp(1+h.age/h.lag),floorAt);
      else warning(c,h,cam,clamp(1+h.age/(h.windup||h.lag)),floorAt);
      return
    }
    if(h.v){projectile(c,x,floorAt(x)-shotHeight(h.style),h,t,floorAt);return}
    const danger=!h.spent&&h.age<.19;
    if(danger){
      const color=column(h)?high:low,w=round(h.r);
      glow(c,x,y-5,w+16,color,.95,17);
      bands(floorAt,x-w-1,2*w+3,(u,v,width)=>rect(c,ink,u,v-4,width,6));
      bands(floorAt,x-w,2*w+1,(u,v,width)=>{
        rect(c,color,u,v-3,width,4);rect(c,bright,u,v-2,width,2)
      })
    }
    const p=clamp(h.age/h.life),grow=smooth(0,.17,p)*(1-smooth(.44,1,p));
    const [shade,rim]=sigil[h.style]||sigil.flame;
    const short=lowStrike(h.style),n=short?Math.ceil(h.r/6):5,height=short?27:(h.height||76);
    glow(c,x,y-height*.3,h.r+12,rim,.65*grow,height*.9);
    if(h.style==='star'){
      const w=h.r*grow,b=y-height*grow;
      poly(c,shade,[x-w-2,floorAt(x-w-2)-2,x-4,b,x+4,b,x+w+2,floorAt(x+w+2)-2]);
      poly(c,rim,[x-w,floorAt(x-w)-2,x,b,x+w,floorAt(x+w)-2]);
      line(c,bright,x-1,b,x-1,y,3);
      for(let j=0;j<4;j++)speck(c,x+sin(t*8+j*3)*w,y-height*grow*(.08+j*.27),3,bright);
      return
    }
    if(h.style==='rose'||h.style==='briar'||h.style==='apple'||h.style==='mill'||h.style==='sluice'||h.style==='crest'){
      shoot(c,x,h,p,grow,shade,rim,floorAt);return
    }
    if(h.style==='page'||h.style==='bell'||h.style==='spore'){
      burst(c,x,y,h,p,grow,shade,rim);return
    }
    for(let j=0;j<n;j++){
      const u=x+h.r*((2*j+1)/n-1),w=h.r/n,base=floorAt(u)-2;
      const peak=base-height*grow*(.76+.21*sin(j*8.4+1)),tip=u+sin(j*7.7)*7;
      poly(c,shade,[u-w-1,floorAt(u-w-1)-2,u-2,Math.min(base,peak+10),tip,peak,u+w+1,floorAt(u+w+1)-2]);
      poly(c,rim,[u+1,base,u-1,Math.min(base,peak+11),tip,peak,u+w,floorAt(u+w)-2]);
      line(c,bright,tip,peak,u-1,Math.min(base,peak+9))
    }
    for(let j=0;j<8;j++)rect(c,rim,x+sin(j*7.1)*h.r*1.2,y-height*(.6+j*.08)*p,2,2)
  }
  const clearance=e=>e.boss?(e.orchard?99:88):e.elite?58:e.kind==='moss'?36:e.kind==='wolf'?45:53;
  function draw(c,g,cam,W,t,hidden){
    const floorAt=road(g,cam);
    // Keep windup lighting underneath all actors, even when casts overlap.
    for(const e of g.enemies)if(!e.gone&&e.cast)for(const m of e.cast.marks){
      if(e.cast.type==='call'&&m.lag)continue;
      if(!m.v&&abs(m.x-cam)<W/2+m.r+24)field(c,m,cam,arrival(e.cast,m),floorAt)
    }
    for(const h of g.hazards)if(!h.v&&!h.spent&&h.age<.19&&(!h.arcane||h.age<0)&&abs(h.x-cam)<W/2+h.r+24){
      field(c,h,cam,h.age>=0?1:clamp(1+h.age/(h.windup||h.lag)),floorAt)
    }
    for(const e of g.enemies){
      const x=round(e.x-cam);
      if(e.gone||abs(x)>W/2+82)continue;
      const ground=floorAt(x),rim=caster(c,e,x,ground);
      if(e.flanking){
        for(let i=0;i<3;i++){
          const u=x-e.facing*(7+i*4),v=u-e.facing*(7+i*2);
          line(c,i===1?'#fff4c4':'#bdc4bea8',u,floorAt(u)-3-i*4,v,floorAt(v)-2-i*4)
        }
      }
      if(e.dash&&!e.dash.spent){
        const d=e.dash,dir=d.dir;
        const front=x+dir*(d.radius-4);
        glow(c,x-dir*12,floorAt(x-dir*12)-14,41,low,.76,19);
        arrow(c,front,floorAt(front)-12,dir,bright);
        for(let i=0;i<6;i++){
          const length=Math.min(abs(e.x-d.from),14+19*abs(sin(i*2+t*6)));
          const u=x-dir*length;
          line(c,i%2?low:bright,u,floorAt(u)-5-i*4,x,ground-8-i*4)
        }
      }
      if(e.sprouting)germinate(c,x,ground,t,e);
      sprite(c,x,ground,t,e,e.sprouting?.22+.74*clamp(1-e.wake/1.28):1,rim,undefined,floorAt===flat?null:floorAt);
      if(e.orchard&&e.cast?.braced){
        // Three curling leaves lock in around a committed cast. Leave the
        // eyes and the ground-level contact markers clear.
        const up=e.kind==='wisp'?24:19,s=e.facing;
        const q=1-e.cast.left/e.cast.time;
        const u=x+round(s*(19+3*q)),v=ground-up;
        glow(c,u,v,20,'#ffb44c',.58);
        for(let j=-1;j<=1;j++){
          const a=u-s*3*abs(j),b=v+j*9;
          const angle=j*.8;
          line(c,ink,a-1,b-1,a+cos(angle)*s*6-1,b+sin(angle)*6-1,3);
          line(c,'#ff9a35',a,b,a+cos(angle)*s*6,b+sin(angle)*6);
          rect(c,bright,a,b,2,2)
        }
      }else if(e.cast?.braced){
        const color=skies[e.tier-1],s=e.facing;
        glow(c,x,ground-19,24,color,.76);
        for(let i=0;i<4;i++){
          const u=x+s*(6-i*3),y=ground-29+i*3;
          line(c,color,u,y,u-11*s,y-7,2);
          line(c,bright,u-5*s,y-3,u-11*s,y-7)
        }
      }
      if(!hidden&&!e.boss&&e.hp<e.max){
        const y=ground-clearance(e);
        rect(c,ink,x-13,y,26,4);rect(c,'#622741',x-12,y+1,24,2);
        rect(c,e.elite?'#ffb04a':'#ff696b',x-12,y+1,24*e.hp/e.max,2)
      }
    }
    for(const e of g.enemies){
      if(e.gone||!e.cast)continue;
      const p=clamp(1-e.cast.left/e.cast.time);
      for(const m of e.cast.marks){
        if(e.cast.type==='call'&&m.lag)continue;
        if(!m.v&&abs(m.x-cam)<W/2+m.r+24)warning(c,m,cam,arrival(e.cast,m),floorAt);
        else if(m.v&&!m.lag&&abs(m.x-cam)<W/2+194)warnShot(c,m,cam,p,floorAt)
      }
      const y=floorAt(e.x-cam)-clearance(e)-10;
      if(abs(e.x-cam)<W/2+24)alert(c,e.x-cam,y,p,dangerColor(e))
    }
    for(const h of g.hazards){
      const x=h.x-cam;
      if(abs(x)<W/2+(h.v&&h.age<0?194:h.r+36)){
        const fading=!h.v&&(h.spent||h.age>=.19);
        if(fading)c.globalAlpha=.43*(1-smooth(.19,h.life,h.age));
        if(!h.arcane||h.age<0)hazard(c,h,cam,t,floorAt);
        else if(h.v)duelArt.projectile(c,h,cam,t);
        if(fading)c.globalAlpha=1
      }
      if(h.v&&h.age>=0&&h.v*x<0&&abs(x)>W/2+8&&abs(x)-W/2<abs(h.v)*.58){
        const s=Math.sign(h.v),a=-s*round(W/2-10),y=floorAt(a)-shotHeight(h.style);
        glow(c,a,y,19,low,.81);
        arrow(c,a,y,s,bright)
      }
    }
  }
  return {start,plant,tick,draw,sprite,names,react,defeat,column,road,bands}
})();
