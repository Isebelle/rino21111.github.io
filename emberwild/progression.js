'use strict';
// Only durable choices belong to the build. An expedition keeps all pending
// loot in its own ledger until a skiff lands. Mastery and experience persist.
function makeProgression(g,roll,{emit,msg,progress,stats,damage,resetCombo,clothRoll=roll}){
  const zeros=n=>Array(n).fill(0);
  const outfit=Object.fromEntries(treasury.slots.map(slot=>[slot,-1]));
  const b=g.build={outfit,fraction:{xp:0,gold:0},ranks:zeros(18),bond:zeros(gear.length),charms:[],slots:[],firstCharm:0,materials:zeros(5),tonics:[0,0],art:-1,crown:false};
  b.enhancements=[zeros(gear.length),zeros(armors.length)];
  const rank=i=>b.ranks[i];
  const points=p=>b.ranks.slice(p*6,p*6+6).reduce((n,v)=>n+v,0);
  const charm=i=>b.slots.includes(i);
  const slotCap=()=>g.level>=8?2:1;
  const selectable=()=>g.mode==='bag'&&!g.drop;
  const safe=()=>selectable()&&!g.floor;
  const number=(n,max=1e8)=>Number.isSafeInteger(n)&&n>=0&&n<=max?n:0;
  const pathReady=p=>Number.isInteger(p)&&p>=0&&p<3&&points(p)>=3;
  const art=()=>pathReady(b.art)?paths[b.art]:null;
  const fx=(id,x=g.x,to)=>emit('aura',x,{id,dir:g.facing,to});
  const sound=k=>emit('sound',k);
  const find=(s,x=g.x)=>{msg(s,2.4);fx('find',x);sound('rare')};
  const owned=(k,i)=>(k===0?g.weapons:k===1?g.armors:b.charms).includes(i);
  // One ledger per weapon. A defeat in a particular home patch only
  // teaches once, including across reloads. Field practice survives failure.
  const trainingSteps=[6,18,36],titles=['Learning','Familiar','Mastered','Expert'];
  const expert=['+1 on dash strikes','+2 beyond 72 steps','+2 on grounded finishers'];
  function proficiency(i){
    const n=b.bond[i],rank=trainingSteps.filter(m=>n>=m).length;
    const gains=['+1 on finishers','-1 attunement',expert[gear[i].family]];
    const earned=gains.slice(0,rank);
    return {n,rank,title:titles[rank],earned,goal:trainingSteps[rank]||0,
      next:gains[rank]||'',start:trainingSteps[rank-1]||0}
  }
  function credit(){
    const i=g.equipped,n=b.bond[i]=Math.min(1e8,b.bond[i]+1);
    if(trainingSteps.includes(n)){
      const p=proficiency(i);
      find(gear[i].name+'  ·  '+p.title+'  ·  '+p.earned.at(-1))
    }
  }
  function homePractice(e){
    if(!g.campaign||g.trial||g.drop||g.floor||g.equipped<0)return;
    const place=g.woods?e.slot:g.mine?3+e.id:-1;
    if(!Number.isInteger(place)||place<0||place>6)return;
    const s=g.campaign,bit=1<<place;
    if(s.trained&bit)return;
    s.trained=(s.trained||0)|bit;credit();
    // A lucky blade can arrive before the third training post. Count
    // those sword drills toward Bo's lesson even when carrying the find.
    if((g.equipped===19||g.equipped===20)&&!owned(0,18)&&owned(0,0)&&b.bond[0]<3)b.bond[0]++;
    if(g.equipped===0&&!owned(0,18)&&b.bond[0]<=3){
      msg('Old sword  ·  Practice '+b.bond[0]+' / 3',1.65)
    }
    progress()
  }
  function trainingBonus(a,zone,e){
    const id=a.type,n=b.bond[id],last=a.move.finish&&zone.id===(a.move.beats?.length||1)-1;
    let extra=last&&n>=6?1:0;
    if(last&&id===18&&abs(g.x-e.x)>=60)extra+=2;
    if(last&&id===19&&(e.x-g.x)*a.dir<0)extra++;
    if(last&&id===20&&abs(g.x-e.x)<=32)extra++;
    if(n>=36)switch(gear[id].family){
      case 0: if(!zone.id&&(a.dashOpener||a.variant==='dash'))extra++;break;
      case 1: if(!zone.id&&abs(g.x-e.x)>72)extra+=2;break;
      case 2: if(last&&g.lift===g.stand)extra+=2;break
    }
    return extra
  }
  // Restrict random finds and workshop patterns together. A ruler's named
  // prize or a Tower relic is a specific discovery and bypasses this check.
  const paced=()=>!!g.campaign&&!g.campaign.legacy;
  function horizon(){
    if(!paced())return 4;
    let n=0;
    for(let bits=g.campaign.hearths;bits;bits&=bits-1)n++;
    return Math.min(4,n)
  }
  const learned=r=>!paced()||owned(r.kind,r.index)||treasury.tier(r.kind,r.index)<=horizon();
  function fieldXP(n){
    if(!paced())return n;
    return Math.max(1,Math.round(n*(.30+.07*horizon())))
  }
  const weight=i=>1+gear[i].family-Number(b.bond[i]>=18);
  const danger=()=>g.haven?.anchor?3:b.crown?2:g.haven?.claims?1:0;
  let cooldowns={},lastChance=true,bell=true,journey=false;
  Object.assign(g,{focus:0,shields:0,frenzy:0,dodgeSpan:1,tea:0});
  function restore(data){
    if(!data||typeof data!=='object')return;
    const list=(a,max)=>Array.isArray(a)?[...new Set(a.filter(i=>Number.isInteger(i)&&i>=0&&i<max))]:[];
    for(const slot of treasury.slots){
      const i=data.outfit?.[slot];
      if(g.armors.includes(i)&&treasury.fits(slot,i)&&!Object.values(outfit).includes(i))outfit[slot]=i
    }
    for(const key of ['xp','gold'])b.fraction[key]=number(data.fraction?.[key],99);
    for(const [k,ranks] of b.enhancements.entries()){
      const saved=Array.isArray(data.enhancements)&&data.enhancements[k];
      if(Array.isArray(saved))for(const i of (k===0?g.weapons:g.armors))ranks[i]=number(saved[i],3)
    }
    b.charms=list(data.charms,treasury.charms.length);
    b.slots=list(data.slots,treasury.charms.length).filter(i=>b.charms.includes(i)).slice(0,slotCap());
    b.firstCharm=b.slots.length?number(data.firstCharm,slotCap()-1):0;
    for(const key of ['materials','bond','tonics'])b[key]=b[key].map((_,i)=>number(data[key]?.[i],key==='tonics'?5:1e8));
    b.crown=data.crown===true;
    // Validate in tier order. Refund any malformed or impossible investment.
    let budget=g.level-1-g.speedRank-g.healthRank;
    for(let i=0;i<b.ranks.length;i++){
      const p=floor(i/6),[,limit,need]=paths[p].skills[i%6],value=number(data.ranks?.[i],limit);
      if(points(p)>=need&&value<=budget){b.ranks[i]=value;budget-=value}
    }
    g.points=budget;
    b.art=pathReady(data.art)?data.art:paths.findIndex((_,i)=>pathReady(i))
  }
  function train(i){
    if(paced()&&!campaign.has(g,'mastery')||g.mode!=='bag'||g.points<1||!Number.isInteger(i)||i<0||i>=18)return false;
    const p=floor(i/6),[,max,need]=paths[p].skills[i%6];
    if(points(p)<need||rank(i)>=max)return false;
    b.ranks[i]++;g.points--;
    if(!art()&&pathReady(p)){b.art=p;sound('rankup')}else sound('insight');
    progress();return true
  }
  function attune(p){
    if(!safe()||!pathReady(p)||p===b.art)return false;
    b.art=p;g.focus=0;sound('insight');progress();return true
  }
  function refund(){
    if(!safe()||g.points===g.level-1)return false;
    b.ranks.fill(0);b.art=-1;g.focus=0;g.points=g.level-1;g.healthRank=g.speedRank=0;
    stats();g.health=g.max;sound('insight');progress();return true
  }
  // Saving charms in binding order preserves oldest-first replacement. Keep
  // their physical positions separate so an empty socket never moves a charm.
  const charmAt=side=>b.slots[side===b.firstCharm?0:1]??-1;
  function socket(i,position){
    if(!selectable()||!b.charms.includes(i))return false;
    if(position!==undefined&&(!Number.isInteger(position)||position<0||position>=slotCap()))return false;
    const sides=[charmAt(0),charmAt(1)];
    const from=sides.indexOf(i);
    if(from>=0){
      if(position===from)return false;
      if(position===undefined){
        b.slots=b.slots.filter(id=>id!==i);
        b.firstCharm=b.slots.length?1-from:0
      }else b.firstCharm=1-b.firstCharm
    }else{
      const to=position??(b.slots.length===slotCap()?b.firstCharm:sides.indexOf(-1));
      b.slots=b.slots.filter(id=>id!==sides[to]);
      b.firstCharm=b.slots.length?1-to:to;
      b.slots.push(i)
    }
    sound('equip');progress();return true
  }
  function enhancement(k,i){
    if((k!==0&&k!==1)||!Number.isInteger(i)||!owned(k,i)||!treasury.piece(k,i))return null;
    const rank=b.enhancements[k][i],max=3;
    function label(n){
      if(!n)return 'Base';
      if(k===1)return treasury.describe(treasury.improvement(i,n));
      return '+'+(n===3?2:1)+' per attack'+(n>=2?'  ·  +1 on finishers':'')
    }
    const current=label(rank);
    if(rank===max)return {rank,max,current,next:'',gold:0,parts:[],ready:false};
    // Rank one uses the common wood from the first landing. The final
    // temper spends Star Ash, so early finds can stay relevant on later trips.
    const gold=(k===0?[18,42,85]:[10,24,48])[rank]+treasury.tier(k,i)*(rank+1)*2;
    const parts=[[[0,k===0?2:1]],[[2,2],[3,1]],[[1,3],[4,k===0?2:1]]][rank];
    const ready=(!paced()||campaign.has(g,'enhance'))&&g.mode==='shop'&&g.shop===0&&!g.floor&&!g.drop&&!!(g.haven.restored&1)&&
      g.coins>=gold&&parts.every(([j,n])=>b.materials[j]>=n);
    return {rank,max,current,next:label(rank+1),gold,parts,ready}
  }
  function enhance(k,i){
    const offer=enhancement(k,i);
    if(!offer?.ready)return false;
    g.coins-=offer.gold;
    for(const [j,n] of offer.parts)b.materials[j]-=n;
    b.enhancements[k][i]++;
    stats();sound('craft');progress();return true
  }
  function available(r){
    return !!r&&learned(r)&&!owned(r.kind,r.index)&&g.coins>=r.gold&&(!r.gate||g.haven[r.gate])&&r.parts.every(([j,n])=>b.materials[j]>=n)
  }
  function craft(k,i){
    const r=treasury.recipe(k,i);
    if(g.mode!=='shop'||g.shop!==k||!available(r))return false;
    g.coins-=r.gold;
    for(const [j,n] of r.parts)b.materials[j]-=n;
    acquire(k,i);sound('craft');progress();return true
  }
  function acquire(k,i){
    if(![0,1,2].includes(k)||!Number.isInteger(i)||!treasury.piece(k,i)||owned(k,i))return false;
    (k===0?g.weapons:k===1?g.armors:b.charms).push(i);
    return true
  }
  function prepare(d){
    d.materials=zeros(5);d.finds=[];d.stars=d.kit.stars||0;
    journey=false
  }
  function cash(d,landed){
    g.report.materials=d.materials.slice();g.report.finds=d.finds.slice();
    if(!landed)return;
    if(d.clear&32)b.crown=true;
    d.materials.forEach((n,i)=>b.materials[i]+=n);
    for(const [k,i] of d.finds)acquire(k,i)
  }
  function scale(e){
    const stars=g.drop?.stars||0;
    if(!stars||e.scaled)return;
    e.scaled=true;e.max=e.hp=Math.ceil(e.max*(1+.55*stars));e.speed*=1+.10*stars
  }
  function newArea(fresh=true){
    const d=g.drop;
    freshCoat();
    if(!g.floor||!journey){
      g.focus=d&&charm(11)?25:0;
      g.shields=g.tea=g.frenzy=0;lastChance=true;cooldowns={};stats()
    }
    journey=!!g.floor;
    bell=fresh;
    for(const e of g.enemies)scale(e)
  }
  function prize(site){
    const set=treasury.builds[site-1];
    if(!set)return;
    return [[1,set.armor],[0,set.weapon],[2,set.charm]].find(([k,i])=>!owned(k,i))
  }
  function loot(e){
    const d=g.drop,star=d?.stars||0;
    const where=d?[0,2,3,4,1][d.node.region]:Math.floor((g.floor-1)/5);
    // Reserve the charted piece for the ruler. A patrol on an earlier,
    // inaccessible road must not be able to take the promised drop.
    const target=d?.raid&&!d.raid.defense&&prize(d.raid.site);
    const scarce=paced(),tier=horizon();
    const firstWatch=scarce&&!tier;
    // Before Bellwake, elites can carry common clothing once the player
    // has returned with cargo. Later, each hearth broadens the loot pool.
    const clothing=!firstWatch||e.elite&&g.campaign.returns>0;
    const special=scarce ? .015+.01*tier+.015*star+(e.elite?.055:0) : .075+.04*star+(e.elite?.10:0);
    const cloth=scarce ? .025+.014*tier+.01*star+(e.elite?.11:0) : .16+.03*star+(e.elite?.24:0);
    function grant(k,i){
      if(scarce&&!e.boss&&treasury.tier(k,i)>tier)return false;
      if(!e.lordSite&&target&&k===target[0]&&i===target[1])return false;
      if(owned(k,i)||parts.gear?.some(([a,b])=>a===k&&b===i)||d?.finds.some(([a,b])=>a===k&&b===i)||
        d?.loose.some(a=>a.kind==='gear'&&a.k===k&&a.i===i)||
        g.piles.some(p=>p.items.some(a=>a.kind==='gear'&&a.k===k&&a.i===i)))return false;
      (parts.gear??=[]).push([k,i]);return true
    }
    const parts=[];
    function add(i,n){
      const stack=parts.find(([id])=>id===i);
      if(stack)stack[1]+=n;else parts.push([i,n])
    }
    add(where,1+star+(e.elite?1:0));
    if(e.elite)add(3,1);
    if(e.boss){
      add(4,2+star);
      if(d){
        // A promised piece takes priority over the shared pool, even when
        // the pack is full. The player decides what makes it home.
        if(target&&e.lordSite===d.raid.site&&grant(...target)){
          parts.prize=target;
          fx('find',e.x);sound('rare')
        }
        const prizes=[[0,9],[1,9],[2,9],[0,14]];
        if(!scarce||!parts.prize)for(const [k,i] of prizes)if((!scarce||treasury.tier(k,i)<=tier)&&grant(k,i))break
      }else{
        const i=g.floor/5-1;
        grant(2,[6,8,10][i])
      }
    }else if(!firstWatch&&roll()<special){
      const pool=[
        [[0,6],[1,3],[2,0],[2,2],[1,5]],
        [[0,10],[1,4],[2,5],[1,6],[2,8]],
        [[0,7],[1,7],[2,1],[0,8],[2,3],[2,7],[0,11]],
        [[0,12],[1,8],[2,4],[0,13],[2,6]]
      ][where%4];
      const start=floor(roll(0,pool.length));
      for(let j=0;j<pool.length;j++)if(grant(...pool[(j+start)%pool.length]))break
    }
    // Roll clothing separately so accessories never displace a boss prize.
    // Each island adds families, and every piece has a workshop fallback.
    if((!scarce||!parts.gear)&&(e.boss||clothing&&clothRoll()<cloth)){
      const area=d?d.island:where,low=[0,2,5][area],high=[5,9,12][area];
      const width=high-low,start=floor(clothRoll(0,width*9));
      for(let j=0;j<width*9;j++){
        const pos=(start+j)%(width*9);
        const id=12*(1+floor(pos/width))+low+pos%width;
        if(grant(1,id))break
      }
    }
    credit();
    if(charm(6))haste(2);
    if(rank(4)&&e.burn>0)for(const enemy of nearby(e.x,100,e))burn(enemy);
    return parts
  }
  // Small rewards accumulate their fractional bonuses over successive kills.
  function gain(n,stat){
    const total=n*g.bonuses[stat]+b.fraction[stat];
    b.fraction[stat]=total%100;
    return n+floor(total/100)
  }
  function boost(n){return gain(Math.ceil(fieldXP(n)*(1+.4*(g.drop?.stars||0))),'xp')}
  function gold(n){return gain(n,'gold')}
  function fill(n){if(art())g.focus=Math.min(100,g.focus+n*(1+g.bonuses.focus/100))}
  function shields(n){g.shields=Math.min(3,g.shields+n);fx('ward')}
  function haste(t){g.frenzy=Math.max(g.frenzy,t);stats();fx('rush')}
  function heal(n,x){
    if(g.health>=g.max||g.health<=0)return;
    g.health=Math.min(g.max,g.health+n);checkHealing();fx('siphon',x,g.x);emit('health')
  }
  function drinkTonic(i){
    if(g.mode!=='bag'||!g.floor||!b.tonics[i]||g.cleared)return false;
    if(i===0&&g.shields<3)shields(2);
    else if(i===1&&!g.tea){g.tea=12;stats();fx('rush')}
    else return false;
    b.tonics[i]--;sound('crystal');progress();return true
  }
  function ready(key,time){
    if(cooldowns[key]>0)return false;
    cooldowns[key]=time;return true
  }
  function nearby(x,range,skip=null){
    return g.enemies.filter(e=>!e.gone&&e!==skip&&abs(e.x-x)<=range)
  }
  function extra(e,n,color,stun=0,aerial=false){
    if(!e.gone&&n>0)damage(e,n,color,stun,aerial)
  }
  function burn(e){if(!e.burn){e.fireTick=.5;fx('ember',e.x)}e.burn=1.51}
  function poison(e){if(!e.poison){e.sapTick=.75;fx('venom',e.x);sound('poison')}e.poison=3.01}
  function chill(e,t){if(!e.chill){fx('chill',e.x);sound('frost')}e.chill=t}
  function root(e){e.root=1.3;fx('root',e.x)}
  function chain(x,range,n,amount,exclude){
    const list=nearby(x,range,exclude).sort((a,b)=>abs(a.x-x)-abs(b.x-x)).slice(0,n);
    if(list.length)sound('thunder');
    for(const target of list){
      fx('arc',x,target.x);x=target.x;
      extra(target,amount+(charm(7)?2:0),'#9beaff',.1)
    }
  }
  // Coat abilities belong to this visit. The build save stores equipment
  // only. A new road has a different floor, so footprints cannot follow it.
  function freshCoat(){
    g.weave={armor:g.armor,chimes:0,fire:0,prints:[],tide:0,charged:false,
      peak:g.lift,room:g.drop?.room,health:g.health}
  }
  freshCoat();
  function cue(id,x=g.x,y=199-g.lift,to){
    emit('aura',x,{id,y,to,dir:g.facing});sound(id)
  }
  function toll(){
    const w=g.weave;
    if(++w.chimes<3)return;
    w.chimes=0;cue('peal');
    for(const e of nearby(g.x,119)){
      // Keep a committed charge and its warning together. Recovery holds
      // through the shock even on the watch's usual stagger counter.
      if(!e.boss&&!e.cast?.braced&&!e.dash)e.cast=null;
      const span=e.boss?.18:1;
      e.stagger=Math.max(e.stagger||0,span);
      e.rest=Math.max(e.rest||0,span);
      fx('stun',e.x)
    }
  }
  function checkHealing(){
    const w=g.weave;
    if(g.armor===7&&w.armor===7&&g.floor&&w.health>0&&g.health>w.health){
      w.tide=2.5;w.wave={x:g.x,age:0,height:g.lift};
      cue('undertide')
    }
    w.health=g.health
  }
  function footprint(w){
    const prev=w.prints.at(-1);
    if(prev&&abs(prev.x-g.x)<13&&prev.y===g.stand)return;
    w.prints.push({x:round(g.x),y:g.stand,life:2})
  }
  function coatStep(dt){
    if(g.weave.armor!==g.armor)freshCoat();
    const w=g.weave,room=g.drop?.room;
    if(w.room!==room){
      w.prints.length=0;w.room=room;w.wave=null;w.peak=g.lift
    }
    if(g.armor===7){
      checkHealing();
      w.tide=Math.max(0,w.tide-dt);
      const wave=w.wave;
      if(!wave)return;
      const before=wave.age*220;
      wave.age+=dt;
      if(wave.height<=27)for(const h of g.hazards){
        if(!h.v||h.spent||h.age<0)continue;
        const dist=abs(h.x-wave.x),r=(h.r||0)+5;
        if(dist+r+abs(h.v)*dt>=before&&dist-r<=Math.min(110,wave.age*220)){
          h.spent=true;fx('prism',h.x)
        }
      }
      if(wave.age>=.5)w.wave=null
    }else if(g.armor===3){
      for(let j=w.prints.length-1;j>=0;j--)if((w.prints[j].life-=dt)<=0)w.prints.splice(j,1);
      if(w.fire>0){
        w.fire=Math.max(0,w.fire-dt);
        if(g.lift===g.stand&&!g.vy)footprint(w)
      }
      if(w.prints.length)for(const e of g.enemies){
        if(!e.gone&&w.prints.some(p=>p.y<=(e.boss?62:21)&&abs(p.x-e.x)<13))burn(e)
      }
    }else if(g.armor===11){
      w.peak=Math.max(w.peak,g.lift);
      if(w.peak-g.lift>=36&&!w.charged){
        w.charged=true;fx('prism')
      }
      if(g.lift===g.stand&&!g.vy)w.peak=g.lift
    }
  }
  function defeat(e,venom,aerial){
    if(g.armor===6&&aerial&&g.lift>g.stand&&!g.mounted){
      // One small lift for the whole swing, even if a meteor hits a crowd.
      if(g.swing?.wingbeat)return;
      if(g.swing)g.swing.wingbeat=true;
      g.airDashUsed=false;g.dodgeCD=0;
      g.vy=Math.max(138,g.vy);g.motion.cut=false;cue('wingbeat')
    }
    if(g.armor===9&&venom){
      const others=nearby(e.x,112,e);
      for(const other of others){
        root(other);emit('aura',e.x,{id:'briarfall',to:other.x,y:199})
      }
      if(others.length)sound('briarfall')
    }
  }
  function evade(){
    fill(20+rank(9)*5);
    if(g.armor===8)toll();
    if(g.armor===4)g.guard+=.45;
    if(charm(8))for(const e of nearby(g.x,110))chill(e,3);
    if(g.equipped===12){haste(3);g.riposte=1.4}
  }
  function block(amount){
    const incoming=amount+(g.drop?.stars>=2?1:0);
    if(g.armor===7&&g.weave.tide>0){
      g.weave.tide=0;g.guard=.45;fx('ward');return 0
    }
    if(g.shields){
      g.shields--;g.guard=.7;fx('ward');
      if(rank(10))for(const e of nearby(g.x,90))extra(e,5,'#8ae5ff',.18);
      return 0
    }
    if(g.armor===11&&lastChance&&incoming>=g.health){
      lastChance=false;g.health=1;g.guard=1.5;shields(1);emit('health');return 0
    }
    if(g.armor===3){
      g.weave.fire=4;cue('cinderstep');
      if(g.lift===g.stand)footprint(g.weave);
      for(const e of nearby(g.x,90))burn(e)
    }
    if(g.armor===5)for(const e of nearby(g.x,86))extra(e,4,'#a9ef7c',.12);
    return incoming
  }
  function contact(a,zone,e,base,first,counter){
    const id=a.type,finish=a.move.finish,last=zone.id===(a.move.beats?.length||1)-1;
    const once=!a.focusGained,air=a.variant==='air',dash=a.dashOpener||a.variant==='dash';
    const final=finish&&last;
    // Pay the base bonus on a move's first beat only, never per damage
    // pulse. An upgraded finisher also gains a point on its final beat.
    const level=b.enhancements[0][id];
    let bonus=trainingBonus(a,zone,e)+(!zone.id&&level?(level===3?2:1):0)+(final&&level>=2?1:0);
    if(once){
      a.focusGained=true;
      fill(9+(finish?6+3*rank(3):0)+(air&&charm(4)?8:0)+(g.armor===9&&e.poison?5:0));
      if(g.armor===8&&bell){bell=false;shields(1)}
    }
    if(g.armor===11&&g.weave.charged){
      g.weave.charged=false;g.weave.peak=g.lift;
      bonus+=6;cue('skybreak',e.x,199)
    }
    if(counter){
      bonus+=2*rank(6)+(id===0?2:0);
      if(g.armor===10&&ready('radiant',6))heal(1,e.x)
    }
    if(!zone.id){
      if(air)bonus+=rank(12)+(g.armor===6?2:0);
      if(dash)bonus+=2*rank(14);
      if(e.hp<e.max*.3)bonus+=rank(2)
    }
    if(charm(0)&&e.hp===e.max)bonus+=2;
    if(charm(10)&&e.burn)bonus++;
    if(final){
      bonus+=rank(0)+(charm(5)?2:0);
      if(charm(10))burn(e)
    }
    switch(id){
      case 1: if(abs(g.x-e.x)>72)bonus++;break;
      case 2: if(final&&e.hp<e.max/2)bonus+=3;break;
      case 3: if(e.root)bonus++;if(final)root(e);break;
      case 4:
        if(final&&e.chill){bonus+=4;e.chill=0;fx('prism',e.x)}
        else chill(e,2);
        break;
      case 5:
        if(final){
          burn(e);
          if(first)for(const other of nearby(e.x,90,e))burn(other)
        }break;
      case 6:
        if(dash&&!zone.id){bonus+=3;if(first){g.dodgeCD*=.5;fx('rush')}}break;
      case 7:
        if(a.stage===0)e.mark=4;
        if(final&&e.mark){bonus+=5;e.mark=0;fx('root',e.x)}break;
      case 8:
        if(final&&first&&g.shields<3&&ready('bastion',8))shields(1);break;
      case 9:
        if(final&&e.poison){bonus+=4;e.poison=0;fx('venom',e.x)}
        else poison(e);
        break;
      case 10:
        if(once){chain(e.x,175,1,2,e);fx('prism',e.x)}break;
      case 11:
        if(e.stagger>0)bonus++;
        if(final){e.stagger=Math.max(e.stagger,e.boss?.16:1);fx('stun',e.x)}
        break;
      case 13: if(final&&first)chain(e.x,200,2,4,e);break;
      case 14:
        if(final&&e.hp<e.max/2&&g.health<g.max&&ready('siphon',5))heal(1,e.x);break;
      case 15:
        if(air&&once&&ready('meteor',3)){
          fx('comet',e.x);bonus+=5;
          for(const other of nearby(e.x,83,e))extra(other,5,'#ffb65e',.15,true)
        }break;
      case 16:
        if(final){root(e);poison(e)}
        if(dash&&once&&g.health<g.max&&ready('siphon',5))heal(1,e.x);
        break;
      case 17:
        if(final){
          e.push=Math.sign(g.x-e.x)*(e.boss?4:28);
          bonus+=e.hp<e.max*.25?8:4;
          if(first)fx('void',e.x)
        }break
    }
    return base+bonus
  }
  function invoke(){
    if(!art()||g.focus<100||!g.floor||g.mode!=='play'||g.drop?.arrival>0||g.cleared||g.health<=0)return false;
    if(b.art===0){
      const list=nearby(g.x,rank(5)?195:135);
      if(!list.length){msg('Out of reach',1);return false}
      for(const e of list){burn(e);fx('comet',e.x);extra(e,rank(5)?15:9,'#ffc066',.28)}
      fx('ember')
    }else if(b.art===1){
      shields(2);
      for(const e of nearby(g.x,113)){
        fx('stun',e.x);e.stagger=Math.max(e.stagger,e.boss?.18:1)
      }
      if(rank(11)){heal(2,g.x+20);g.guard=2}
    }else{
      if(!nearby(g.x,240).length){msg('Out of reach',1);return false}
      chain(g.x,240,3,7);haste(5);
      if(rank(17)){chain(g.x,240,3,7);g.dodgeCD=0}
    }
    sound(['sunbreak','stillwall','slipstream'][b.art]);g.focus=0;
    return true
  }
  function advance(dt){
    coatStep(dt);
    for(const k in cooldowns)cooldowns[k]-=dt;
    for(const k of ['frenzy','tea'])if(g[k]&&(g[k]=Math.max(0,g[k]-dt))===0)stats();
    for(const e of g.enemies){
      if(e.gone)continue;
      for(const k of ['chill','root','mark'])if(e[k])e[k]=Math.max(0,e[k]-dt);
      for(const [key,clock,interval,n,col] of pulses){
        if(!e[key]||e.gone)continue;
        if((e[clock]-=dt)<=1e-8&&e[key]+e[clock]>=-1e-8){
          e[clock]+=interval;extra(e,n(),'#'+col)
        }
        e[key]=Math.max(0,e[key]-dt)
      }
    }
  }
  const pulses=[['poison','sapTick',.75,()=>charm(9)?2:1,'b9ea62'],['burn','fireTick',.5,()=>1+rank(1),'ff934a']];
  return {train,attune,refund,socket,owned,acquire,available,craft,enhancement,enhance,prepare,cash,loot,scale,newArea,points,restore,rank,
    slotCap,safe,art,charm,charmAt,weight,danger,boost,gold,drinkTonic,fill,evade,block,contact,invoke,advance,
    freshCoat,defeat,checkHealing,prize,proficiency,homePractice,trainingBonus,learned,horizon}
}

