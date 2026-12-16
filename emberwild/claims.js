'use strict';
// The permanent ledger and the current expedition are deliberately separate.
// A save can contain knowledge and experience, but never an unlanded haul.

const treasures={brand:'Forgebrand',seal:'Tide Seal',lens:'Sun Lens',gear:'Mill gear',seed:'Dawnseed',bell:'Chapel bell',relic:'Prism',heart:'Anchor heart',bloom:'Nightbloom'};
const works=[
  ['lantern','Guiding flame',7,'','Block the first hit on raids. +1 attunement'],
  ['garden','Songbird garden',10,'seed','A second free draught on every drop'],
  ['mill','Waterwheel',12,'gear','One extra row in the backpack'],
  ['bell','Belfry',14,'bell','Ember burn and stability loss slow by 25%'],
  ['forge','Star forge',16,'relic','+1 ember per hearth. +1 attunement'],
  ['anchor','Living anchor',24,'heart','The Sanctuary takes root in the sky']
];
const weather=[
  ['Petal tide','Heavy fruit on the landing trees.','Gathering Cinders yields two more.'],
  ['Glass rain','An old wheel turns below the mist.','The waterwheels hide more Cinders.'],
  ['Blue dusk','A flower opens before nightfall.','Nightbloom opens at 55% stability.']
];
const affinities=[
  ['hook','Climbing hook',2,'Access to the high paths marked by vines'],
  ['satchel','Waxed satchel',2,'An extra row of six cells'],
  ['ward','Warden echo',2,'Shields the first wound in each area'],
  ['swift','Swallow echo',1,'Faster steps and a shorter dodge recovery'],
  ['mira',"Mira's echo",2,'Restores 18% stability once at 25%']
];
function blankHaven(){
  return {restored:0,claims:0,attempts:0,lost:0,cinders:0,seen:0,best:0,
    cartographer:false,lantern:false,garden:false,mill:false,bell:false,forge:false,anchor:false,
    goods:[],plan:null,warped:false}
}
function createClaims(g,roll,{emit,msg,progress,stats,mode,modal,experience,growth,returnRoll}){
  const h=g.haven=blankHaven();
  g.drop=null;g.report=null;
  function restore(old){
    if(!old||typeof old!=='object')return;
    for(const k of Object.keys(h)){
      if(typeof h[k]==='boolean')h[k]=old[k]===true;
      if(typeof h[k]==='number'&&Number.isSafeInteger(old[k])&&old[k]>=0&&old[k]<=1e10)h[k]=old[k]
    }
    if(world? h.restored>7:![0,1,3,7].includes(h.restored))h.restored=0;
    if(old.restored===undefined)h.seen=old.seen&1;
    if(Array.isArray(old.goods))h.goods=Object.keys(treasures).filter(k=>old.goods.includes(k));
    if(old.plan)h.plan=clean(old.plan);
    // Closing a browser in flight has the same stakes as abandoning the haul.
    world?.restore(old.realm,h.warped);
    if(h.warped){h.warped=false;h.lost++}
  }
  const limit=()=>6+Number(h.lantern)+Number(h.forge)+(growth?.rank(16)||0);
  const tide=()=>h.attempts%weather.length;
  const pack=createPack(g,emit,modal);
  const rescueCost=8;
  const frontier=()=>!(h.restored&1)?0:!(h.restored&2)?1:2;
  function clean(raw){
    const island=Number.isInteger(raw.island)?clamp(raw.island,0,frontier()):frontier();
    const middle=h.cartographer&&(h.seen&(1<<(island*8+3)));
    const kit={island,stars:Number.isInteger(raw.stars)?clamp(raw.stars,0,growth?.danger()||0):0,
      landing:raw.landing===3&&middle?3:0,
      weapon:g.weapons.includes(raw.weapon)?raw.weapon:g.equipped,
      armor:raw.armor<12&&g.armors.includes(raw.armor)?raw.armor:-1,
      extra:Number.isInteger(raw.extra)?clamp(raw.extra,0,Math.min(2,g.potions)):0};
    for(const [k] of affinities)kit[k]=raw[k]===true;
    if(!h.cartographer)kit.mira=false;
    if(kit.mira)kit.swift=kit.ward=false;
    if(kit.swift)kit.ward=false;
    return kit
  }
  function weight(k){
    return (growth?growth.weight(k.weapon):1+gear[k.weapon].family)+(k.armor<0?0:2)+k.extra+
      affinities.reduce((sum,[id,,cost])=>sum+(k[id]?cost:0),0)
  }
  function plan(){
    if(g.draft)return clean(g.draft);
    const k=clean({...(h.plan||{hook:true,swift:true}),weapon:g.equipped,armor:g.armor});
    if(k.island!==frontier()){k.island=frontier();k.landing=k.stars=0}
    for(const id of ['extra','swift','ward','mira','satchel','hook'])if(weight(k)>limit())k[id]=id==='extra'?0:false;
    return k
  }
  const free=()=>h.garden?2:1;
  const space=k=>6*(4+Number(h.mill)+Number(!!k.satchel)+Number(!!growth?.charm(11)));
  const leftover=()=>g.drop?g.drop.reserve+Math.min(g.drop.kit.extra,g.potions):g.potions;
  const world=typeof createRealm==='function'?createRealm(g,roll,{emit,msg,progress,stats,mode,modal,growth,pack,finish,space,free,need,returnRoll}):null;
  function snapshot(record){
    record.haven=h;
    if(g.drop){
      record.potions=leftover();
      record.equipped=g.drop.original.weapon;
      record.armor=g.drop.original.armor
    }
  }
  const passages=['exit','gate','lever','hook','heartfire'];
  function actionAt(at,includeLoot=true,sites){
    if(g.drop){
      if(g.drop.arrival>0)return null;
      // Cargo dropped beside a mooring is still visible in its pack view.
      // Loose items cannot trap a traveller at a gate or a switch.
      let loot=null,first=null;
      for(const p of sites??points(includeLoot)){
        if(p.done||abs(p.x-at)>p.radius||abs(p.y-g.lift)>=14)continue;
        if(p.kind==='loot'){if(includeLoot)loot??=p;continue}
        if(!p.locked&&(p.lane||passages.includes(p.kind)))return p;
        first??=p
      }
      return loot||first
    }
    if(abs(at-135)<=29)return {kind:'hearth',text:'Cinder furnace',x:135};
    if(world&&abs(at-755)<=29&&!(g.realm.hearth?.damage&&at<=736))return {kind:'wall',text:'Sanctuary defenses',x:755};
    if(h.cartographer&&abs(at-815)<=28)return {kind:'chart',text:'Mira',x:815};
    if(abs(at-960)<=44)return {kind:'dock',text:'Sky dock',x:960};
    return null
  }
  function stepInto(room,side=1,first=false){
    const d=g.drop;
    d.room=room;d.node=islands[d.island].nodes[room];d.ward=d.kit.ward&&!(d.visited&(1<<room));d.wake=0;
    g.floor=room+1;g.x=g.cam=-(d.node.half-86)*side;g.facing=side;
    g.mounted=false;g.active=true;g.guard=first?1.65:.65;
    g.enemies=[];g.hazards=[];g.cleared=!!(d.clear&(1<<room));
    if(d.rooms[room]){
      g.enemies=d.rooms[room];g.tellGap=1;
      d.foeId=Math.max(0,...g.enemies.map(e=>e.id));
      for(const e of g.enemies){e.wake=1;e.cast=null;e.dash=null}
    }else if(!g.cleared)encounters.plant(g,roll);
    const known=1<<(d.island*8+room);
    if(!(h.seen&known)){h.seen|=known;progress()}
    if(!(d.visited&(1<<room))&&!first)erode(2);
    if(!d.stability){finish('collapse');return}
    growth?.newArea(!(d.visited&(1<<room)));
    d.visited|=1<<room;
    emit('map',d.node.region+1);mode('play');
    if(first){
      d.arrival=1.5;emit('sound','takeoff')
    }else if(!g.cleared&&d.stability<36&&!d.node.boss&&!d.rooms[room])d.wake=3.5
  }
  function launch(raw){
    if(g.mode!=='dock'||g.drop||g.equipped<0||!raw)return false;
    if(raw.island!=null&&(!Number.isInteger(raw.island)||raw.island<0||raw.island>frontier()))return false;
    const kit=clean(raw);
    if(weight(kit)>limit())return false;
    if(world&&!world.oldFare())return false;
    const d=g.drop={kit,island:kit.island,room:kit.landing,arrival:0,stability:100,age:0,visited:0,rooms:[],clear:0,
      rescued:false,ward:false,tide:tide(),taken:{},goods:[],cinders:0,coins:0,earned:0,
      original:{weapon:g.equipped,armor:g.armor},reserve:g.potions-kit.extra,stage:0,
      wake:0,foeId:0};
    g.draft=null;h.plan=kit;h.attempts++;h.warped=true;
    g.potions=free()+kit.extra;g.armor=kit.armor;g.equipped=kit.weapon;
    stats();g.health=g.max;
    pack.start(d,space(kit)/6);growth?.prepare(d);
    stepInto(kit.landing,1,true);progress();return true
  }
  function canBuild(key){
    if(key==='anchor'&&h.restored!==7)return false;
    const row=works.find(p=>p[0]===key);
    return !!row&&!h[key]&&h.cinders>=row[2]+Number(!!world)&&(!row[3]||h.goods.includes(row[3]))
  }
  function build(key){
    if(g.mode!=='hearth'||!canBuild(key))return false;
    const [,,price,part]=works.find(p=>p[0]===key);
    h.cinders-=price;h[key]=true;
    if(part)h.goods=h.goods.filter(k=>k!==part);
    emit('sound',key==='bell'?'bell':'restore');progress();
    if(key==='anchor')modal('anchored');
    return true
  }
  function need(k){
    const project=works.find(p=>p[3]===k);
    return !h.goods.includes(k)&&!(project&&h[project[0]])
  }
  function points(includeLoot=true){
    const d=g.drop;
    if(!d)return [];
    if(d.raid){
      const list=world.points(),range=(typeof W==='number'?W:600)/2+105;
      if(!includeLoot)return list;
      for(const a of d.loose){
        if(a.room!==d.room||abs(a.wx-g.x)>range)continue;
        const pile=list.find(o=>o.kind==='loot'&&abs(o.x-a.wx)<9&&o.y===a.wy);
        if(pile){
          if(a.prize&&!a.discarded)pile.items.unshift(a);
          else pile.items.push(a);
          pile.text=pile.items[0].name+'  +'+(pile.items.length-1)
        }
        else list.push({kind:'loot',x:a.wx,y:a.wy,radius:46,items:[a],text:a.name+(a.n>1?' ×'+a.n:'')})
      }
      return list
    }
    const out=[],r=d.room,node=d.node,area=islands[d.island],wall=node.half-24;
    const taken=id=>d.taken[r+':'+id];
    function add(kind,x,text,reason='',data={}){
      out.push({kind,x,y:0,radius:kind==='gate'||kind==='exit'?32:26,text:reason||text,locked:!!reason,...data})
    }
    function gate(to,x,forward,side=false,hook=false){
      if(to==null)return;
      const road=area.nodes[to],lever=forward&&!side&&node.lever&&!taken('lever');
      const reason=hook&&!d.kit.hook?'Climbing hook required':
        forward&&!g.cleared?'Clear the path':lever?node.lever+' above':'';
      const tag=side?'Detour  ·  ':forward?'':'Back  ·  ';
      add(hook?'hook':'gate',x,tag+road.name,reason,{to,forward,side,hook})
    }
    if(node.side){
      gate(node.from,-wall,false);gate(node.to,wall,true)
    }else{
      if(r)gate(r-1,-wall,false);
      if(!node.boss)gate(r+1,wall,true);
      for(const fork of node.forks||[]){
        // Return gates open from the far side of a completed loop.
        if(!fork.outgoing&&!(d.visited&(1<<fork.to)))continue;
        gate(fork.to,fork.x,fork.outgoing,true,fork.hook&&fork.outgoing)
      }
    }
    if(node.exit){
      const x=node.boss?wall:r===0?-wall:0;
      add('exit',x,'Extract',!g.cleared&&r!==0?'Clear the mooring':'')
    }
    function cache(id,x,y,amount,caption=''){
      if(taken(id))return;
      const value=amount+(d.tide===0?2:0)+(growth?.rank(15)||0)+(growth?.charm(3)?2:0);
      add('cache',x,(caption?caption+'  ·  ':'')+value+' Cinders','',{id,y,value})
    }
    if(node.cache)cache('seam',r===0?-node.half+191:node.boss?139:-226,0,node.cache);
    if(d.tide===1&&node.region===1)cache('rain',-node.half+262,0,5);
    const [u,v]=node.summit;
    if(node.lever&&!taken('lever'))add('lever',u,node.lever,'',{id:'lever',y:v});
    else if(!node.boss)cache('peak',u,v,node.side?10:5,node.secret);
    if(node.good&&!taken(node.good)){
      const key=node.good;
      const x=node.boss?56:r===0?152:round(node.half*.41);
      if(need(key))add(key,x,treasures[key],!g.cleared?'Still guarded':'',{id:key,cost:4});
      else cache('spare',x,0,key==='heart'?14:7)
    }
    if(node.rescue&&!h.cartographer&&!d.rescued)add('rescue',177,'Rescue Mira',g.cleared?'':'Mira  ·  Guarded');
    if(!d.taken.bloom&&d.stability<=(d.tide===2?55:30)){
      add('seed',-105,'Nightbloom',g.cleared?'':'Still guarded',{id:'bloom',cost:4})
    }
    if(!includeLoot)return out;
    for(const a of d.loose){
      if(a.room!==r)continue;
      const pile=out.find(p=>p.kind==='loot'&&abs(p.x-a.wx)<9&&p.y===a.wy);
      if(pile){pile.items.push(a);pile.text=pile.items[0].name+'  +'+(pile.items.length-1)}
      else add('loot',a.wx,a.name+(a.n>1?' ×'+a.n:''),'',{items:[a],y:a.wy,radius:46})
    }
    return out
  }
  function erode(loss){
    const d=g.drop;
    d.stability=Math.max(0,d.stability-loss);
    if(d.kit.mira&&!d.echoSpent&&d.stability<=25){
      d.echoSpent=true;d.stability+=18;
      emit('sound','echo');msg('Mira  ·  +18% stability')
    }
    const stage=d.stability<=15?3:d.stability<=35?2:d.stability<=65?1:0;
    if(stage<=d.stage)return;
    d.stage=stage;emit('sound','crumble');
    if(stage===3)msg('The sky is breaking');
    else if(stage===2)msg('The roots are breaking');
    else msg('Roots stir below');
    if(!g.cleared&&!d.node.boss&&!d.wake)d.wake=1.4
  }
  function finish(reason){
    const d=g.drop;
    if(!d)return false;
    pack.settle();
    const landed=reason==='safe',key=islands[d.island].key;
    const raid=d.raid&&world.settle(d,landed);
    const restored=landed&&!!(d.clear&32)&&d.goods.includes(key)&&!(h.restored&(1<<d.island));
    const claimed=landed&&!!(d.pack.used||d.rescued||raid&&(raid.wood||raid.food||raid.embers||raid.drained));
    g.report={reason,claimed,restored,island:d.island,coins:d.coins,cinders:d.cinders,goods:d.goods.slice(),xp:d.earned,
      rescued:d.rescued,seen:d.visited,room:d.room,age:d.age};
    growth?.cash(d,landed);
    if(landed){
      if(claimed)h.claims++;
      h.cinders+=d.cinders;h.best=Math.max(h.best,d.cinders);g.coins+=d.coins;
      if(d.rescued)h.cartographer=true;
      for(const good of d.goods)if(good!==key&&!h.goods.includes(good))h.goods.push(good);
      if(restored){
        h.restored|=1<<d.island;
        h.plan={...h.plan,island:frontier(),landing:0,stars:0}
      }
    }else h.lost++;
    if(raid){
      raid.shipments=world.tend();raid.interrupted=world.count(g.realm.starved);
      world.trade?.collect(raid,landed);
      g.report.raid=raid;
      if(g.campaign){
        campaign.returned(g,raid,landed);
        const milestone=(raid.firstDelivery?6:0)+(raid.firstHearth?8:0);
        if(milestone){
          raid.milestoneXP=experience(milestone);
          g.report.xp+=raid.milestoneXP
        }
      }
    }
    h.warped=false;
    g.potions=leftover();g.equipped=d.original.weapon;g.armor=d.original.armor;
    g.drop=null;g.floor=0;g.x=g.cam=restored?shops[d.island].x:931;g.facing=-1;g.cleared=false;
    if(raid&&landed&&g.realm?.hearth)g.welcomeX=g.x;
    g.enemies=[];g.hazards=[];g.guard=0;stats();g.health=g.max;
    growth?.newArea();emit('map',0);
    if(!world?.fall())mode('report');
    emit('sound',restored?'restore':landed?'extract':'collapse');progress();return true
  }
  function interact(p){
    if(!g.drop){
      if(world&&(p.kind==='wall'||p.kind==='dock')){
        if(g.mounted){g.mounted=false;g.horseX=g.x-35}
        return world.map(p.kind==='wall')
      }
      if(['dock','hearth','chart'].includes(p.kind)){
        if(g.mounted){g.mounted=false;g.horseX=g.x-35}
        mode(p.kind);return true
      }
      return false
    }
    const d=g.drop;
    if(g.mode!=='play'||d.arrival>0)return false;
    if(p.locked){msg(p.text);return false}
    if(d.raid)return world.interact(p);
    if(p.kind==='exit'){g.packFocus=0;return modal('extract')}
    if(p.to!=null){
      d.rooms[d.room]=g.enemies;
      stepInto(p.to,p.forward?1:-1);return true
    }
    if(p.kind==='rescue')return modal('rescue');
    const id=d.room+':'+p.id;
    if(!p.id||d.taken[id])return false;
    d.taken[id]=true;
    if(p.kind==='lever'){
      emit('sound','bell');emit('harvest',p.x,p.y);msg('Eastern gate opened');
      return true
    }
    const finds=[];
    if(p.kind==='cache'){
      finds.push(fieldItem('cinders','cinders',p.value));
      if(p.id==='peak'&&growth){
        const mat=d.node.side?4:[0,2,1][d.island];
        finds.push(fieldItem('material','mat'+mat,2,3,mat))
      }
      erode(2)
    }else if(p.id==='bloom'){
      d.taken.bloom=true;
      if(growth)finds.push(fieldItem('material','mat4',1,3,4));
      finds.push(fieldItem('cinders','cinders',22));erode(4)
    }else{
      finds.push(fieldItem('good',p.id));erode(p.cost)
    }
    let focus=0;
    for(const item of finds){
      pack.scatter(item,p.x,p.y);
      if(!pack.stow(item)&&!focus)focus=item.uid
    }
    emit('harvest',p.x);emit('sound','harvest');
    if(d.stability<=0)return finish('collapse');
    if(focus)return pack.openPack(focus);
    msg(finds.map(a=>a.name+(a.n>1?' ×'+a.n:'')).join('  ·  '),1.35);
    return true
  }
  function rescue(){
    if(g.mode!=='rescue'||!g.drop||g.drop.stability<=rescueCost)return false;
    const d=g.drop;d.rescued=true;
    modal('play');erode(rescueCost);
    if(!d.stability)return finish('collapse');
    emit('sound','rescue');msg('Mira  ·  Return to a mooring');return true
  }
  function reward(e,parts=[]){
    const d=g.drop,n=e.boss?14:e.elite?4:2;
    const base=e.boss?32:e.elite?12:7;
    const coins=Math.round((e.boss?32:e.elite?12:5)*(1+.25*(d.stars||0)));
    const key=islands[d.island].key;
    // Kick the whole pile clear of a doorway, including enemies killed
    // at the outermost pixel. Never move a player's manually set-down item.
    const doors=points(false).filter(p=>p.kind==='exit'||p.kind==='gate'||p.kind==='hook'||p.kind==='heartfire');
    const edge=d.node.half-12;
    const limits=d.raid?.town&&!d.raid.defense?districts.limits(d.raid.town,d.age):[-edge,edge];
    let x=round(e.x);
    for(let delta=0;delta<=140;delta+=2){
      const sign=x>0?-1:1;
      const free=[x+sign*delta,x-sign*delta].find(u=>u>=limits[0]&&u<=limits[1]&&doors.every(p=>abs(u-p.x)>=p.radius+24));
      if(free!==undefined){x=free;break}
    }
    if(e.boss&&!d.raid&&!(h.restored&(1<<d.island)))pack.scatter(fieldItem('good',key),x);
    for(const [k,i] of parts.gear||[]){
      const item=pack.scatter(fieldItem('gear','piece'+k+'-'+i,1,k,i),x);
      if(parts.prize&&k===parts.prize[0]&&i===parts.prize[1]){
        item.prize=true;d.raid.prize=parts.prize
      }
    }
    for(const [i,count] of parts)pack.scatter(fieldItem('material','mat'+i,count,3,i),x);
    if(!d.raid)pack.scatter(fieldItem('cinders','cinders',n),x);
    pack.scatter(fieldItem('coins','coins',growth?growth.gold(coins):coins),x);
    const xp=experience(growth?growth.boost(base):base);
    d.earned+=xp;emit('essence',e.x,{n:0,xp,parts:[]});
    if(e.boss)emit('bossDown');
    progress()
  }
  // Small bells hang out of reach of a ground swing on the six detours.
  // Different pitches identify each island. The windfall stays on this floor.
  function ring(a,zones){
    const d=g.drop,x=d.node.chime,id=d.room+':chime';
    if(d.taken[id]||x==null||abs(g.lift-45)>21)return;
    const dist=(x-g.x)*a.dir;
    if(!zones.some(z=>dist>=-z.back-6&&dist<=z.front+6))return;
    d.taken[id]=true;
    const mat=[0,2,1][d.island];
    if(growth)pack.scatter(fieldItem('material','mat'+mat,3,3,mat),x);
    pack.scatter(fieldItem('cinders','cinders',8+d.island*2),x);
    if(d.island===0)g.health=Math.min(g.max,g.health+1);
    if(d.island===1)d.stability=Math.min(100,d.stability+10);
    if(d.island===2){d.ward=true;growth?.fill(30)}
    emit('sound',['bell','echo','restore'][d.island]);emit('harvest',x,74);
    msg(['Orchard chime  ·  Mending','Tide chime  ·  +10% stability','Glass chime  ·  Ward'][d.island],1.45)
  }
  function shield(){
    if(!g.drop.ward)return false;
    g.drop.ward=false;g.guard=1.1;emit('sound','echo');emit('harvest',g.x);
    return true
  }
  function advance(dt){
    const d=g.drop;
    if(d.arrival>0){
      d.arrival=Math.max(0,d.arrival-dt);
      if(!d.arrival){
        g.landing=.12;emit('land',g.x,false);
        if(d.raid?.site===1&&!d.raid.defense){
          emit('sound','shiftBell');
          msg('Bellwake  ·  The last shift',2.4)
        }
      }
      return false
    }
    if(d.raid)return world.advance(dt);
    d.age+=dt;erode(dt*(h.bell?.1725:.23));
    if(!d.stability){finish('collapse');return false}
    if(d.wake>0&&(d.wake-=dt)<=0&&!g.cleared&&g.enemies.length){
      encounters.plant(g,roll,true);if(growth)g.enemies.forEach(growth.scale);d.wake=0
    }
    return true
  }
  // Run after movement and combat so a pickup at the keeper's feet
  // registers before the next interaction, even on the last hit of a fight.
  function sweep(){
    const d=g.drop;
    if(!d||d.arrival>0||!g.active||g.mode!=='play'||g.health<=0||
      g.dash||g.vy||g.lift!==g.stand)return false;
    const loaded=d.raid&&world.sweep();
    return pack.sweep()||!!loaded
  }
  function clear(){
    if(g.drop.raid)return world.clear();
    const d=g.drop;g.cleared=true;d.clear|=1<<d.room;d.wake=0;
    g.hazards=[];g.health=Math.min(g.max,g.health+1+Number(!!growth?.charm(2)));
    emit('sound','bell');emit('health')
  }
  function retreat(){return g.mode==='play'&&!!g.drop&&finish('leave')}
  function extract(){return g.mode==='extract'&&!!g.drop&&points(false).some(p=>p.kind==='exit'&&!p.locked&&abs(p.x-g.x)<=p.radius&&g.lift===0)&&finish('safe')}
  function tower(){return g.mode==='dock'&&modal('entry')}
  function openDock(){return (!g.campaign||campaign.has(g,'archives'))&&!g.drop&&['chart','report','hearth'].includes(g.mode)&&modal('dock')}
  function chart(){return g.drop?.raid?world.map():(g.mode==='dock'||(g.drop&&['bag','play'].includes(g.mode)))&&modal('chart')}
  function hearth(){return ['report','dock'].includes(g.mode)&&modal('hearth')}
  const {cells,fits,place,take,dropItem,nearby,openPack}=pack;
  return {restore,plan,frontier,cells,fits,place,take,dropItem,nearby,openPack,pickup:pack.collect,weight,free,space,limit,launch,snapshot,actionAt,interact,build,canBuild,
    rescue,rescueCost,retreat,extract,tower,openDock,chart,hearth,points,advance,clear,shield,reward,ring,sweep,
    fallen:()=>finish('fallen'),tide,world}
}

