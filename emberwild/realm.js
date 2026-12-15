'use strict';
// The old expeditions still own their room data. A crossing instead has
// one coordinate system, one hold and a persistent settlement at either end.
const shores=[
  {name:'Bellwake',kind:'Walled village',lord:'Marshal Orra',tint:'#ffc57d',index:0,size:0,fare:1,
    rumor:'Smoke above the roofs. Someone still rings the evening bell.',
    story:'Cloth strips tied to the hearth carry the names of children. Someone left a little coat to dry.',
    small:7,all:23,stores:[4,3,3,4,3,5,2]},
  {name:'Mournfen',kind:'Drowned town',lord:'The Hollow King',tint:'#9de7dc',index:1,size:1,fare:2,
    rumor:'The mills turn in still air. No lamps burn along the roads.',
    story:'A ledger lies open at the last ration. No one came to collect it. Something still tends the fire.',
    small:9,all:27,stores:[5,2,6,2,4,5,2]},
  {name:'The Choir',kind:'Fused city',lord:'Mother Many',tint:'#ffaaa9',index:2,size:2,fare:3,
    rumor:'A hundred voices answer our signal. All of them breathe together.',
    story:'From the walls, a hundred mouths whisper the same lullaby. The pulse of the fire keeps time.',
    small:12,all:34,stores:[3,4,4,5,6,6,3]},
  {name:'Highcairn',kind:'Crown city',lord:'Regent Vale',tint:'#ffd897',index:0,size:2,fare:3,
    rumor:'The valley sends its last grain here. The guard still eats well.',
    story:'Beneath the throne are six sacks of grain, each stamped with the name of a village gone dark.',
    small:13,all:36,stores:[5,7,6,6,7,5,6]},
  {name:'Reed End',kind:'Sunken village',lord:'The Ferryman',tint:'#9ad3ea',index:1,size:0,fare:1,
    rumor:'At dusk a ferry comes in. Every seat is empty.',
    story:'Tiny boots stand in a neat row along the quay. The boatman has kept them dry.',
    small:7,all:20,stores:[3,3,2,3,3,4,2]},
  {name:'Hushwell',kind:'Fused town',lord:'The First Voice',tint:'#f3a1cf',index:2,size:1,fare:2,
    rumor:'One voice sings from every window. It knows the names of our dead.',
    story:'Something stirs behind the warm stone. From all around you comes a single, whispered please.',
    small:10,all:28,stores:[5,3,6,5,5,4,4]}
];
const highStores=[{2:'seed',5:'bell'},{2:'gear'},{2:'relic',5:'heart'}];
function createRealm(g,roll,{emit,msg,progress,stats,mode,modal,growth,pack,finish,space,free,need,returnRoll=roll}){
  const h=g.haven,r=g.realm=h.realm={
    seen:3,scouted:1,spent:0,wall:0,wood:0,food:6,journeys:0,cycle:1,
    watch:false,hunger:0,burn:0,falls:0,plundered:0,
    links:0,starved:0,returnFare:0,homebound:false
  };
  // Use the existing furnace balance. Imported keepers get the same starting reserve.
  h.cinders=14;
  Object.defineProperty(r,'embers',{get:()=>h.cinders,set:n=>{h.cinders=Math.max(0,n)}});
  let patrols=null,previous='play';
  const passage=createPassage(g,{emit,msg,progress,mode,modal,chart:()=>map(),signalRaid});
  const routes=shores.map((_,i)=>i+1),allSites=(2<<shores.length)-2;
  const count=mask=>routes.filter(i=>mask&1<<i).length;
  const active=()=>count(r.links&~r.starved);
  const grace=20,waiting=65;
  const exposure=(q,hungry)=>clamp(.58+.10*q.size+.03*Math.min(4,r.cycle-1)+.025*count(r.links)+.04*Number(hungry)-.06*r.wall,.30,.92);
  const raidChance=site=>shores[site-1]?Math.round(100*exposure(shores[site-1],!r.food)*(1-Math.exp((grace-90)/waiting))):0;
  const returnChance=site=>shores[site-1]?20+10*shores[site-1].size-5*r.wall:0;
  function signalRaid(landing=false){
    const a=g.drop.raid;
    a.returnRaid=true;r.watch=true;
    if(landing)return; // Docking rings the bell and saves the defense.
    emit('sound','bell');msg('Sanctuary under attack  ·  Defend on arrival',4);
    progress()
  }
  function defenseText(){
    const a=g.drop?.raid;
    if(!a?.defense)return '';
    if(a.defeated&&a.wave===a.waves)return 'Unloading cargo';
    return (a.waveSide>0?'East':'West')+'  ·  Wave '+a.wave+'/'+a.waves+(a.waveBreak?' in '+Math.ceil(a.waveBreak)+'s':'')
  }
  const distance=site=>[0,30,60,100][shores[site-1]?.fare];
  const complete=()=>r.spent===allSites;
  function tend(){
    // Pay after unloading. An island without a shipment goes silent until
    // the next delivery. Never donate the Sanctuary's last ember.
    r.starved=0;
    for(let bit=2;bit<=allSites;bit*=2)if(r.links&bit){
      if(r.food>0&&r.embers>1){r.food--;r.embers--}
      else r.starved|=bit
    }
    return active()
  }
  function supply(site){
    if(g.mode!=='sea'||g.drop||!routes.includes(site)||!(r.starved&1<<site)||r.embers<=1||!r.food)return false;
    r.embers--;r.food--;r.starved&=~(1<<site);emit('sound','restore');progress();return true
  }
  function oldFare(){
    if(g.drop||g.floor||!['dock','entry'].includes(g.mode))return false;
    r.embers-=2;g.passage=null;
    if(fall()){progress();return false}
    tend();progress();return true
  }
  function oldQuote(){
    if(r.embers<=2)return 'This trip costs your last embers. Everything will be lost.';
    return '2 embers round trip'+(r.links?' + supplies for '+count(r.links)+' allies':'')
  }
  function restore(old,interrupted){
    if(!old||typeof old!=='object'){
      r.embers+=14;
      for(let j=0;j<3;j++)if(h.restored&(1<<j)){
        r.scouted|=2<<j;r.seen|=Math.min(15,(8<<j)-1)
      }
      return
    }
    passage.restore(old);
    for(const k of ['wood','food','journeys','cycle','falls','plundered','wall','scouted','spent','seen','links','starved']){
      if(Number.isSafeInteger(old[k])&&old[k]>=0&&old[k]<1e9)r[k]=old[k]
    }
    r.cycle=Math.max(1,r.cycle);r.wall=Math.min(3,r.wall);
    r.seen=(r.seen&allSites)|3;r.scouted=(r.scouted&r.seen)|1;r.spent&=r.scouted&allSites;
    r.links&=r.scouted&~r.spent&allSites;r.starved&=r.links;
    r.seen|=((r.links|r.spent)&14)<<3;
    for(const k of ['burn','hunger'])if(Number.isFinite(old[k]))r[k]=clamp(old[k],0,99);
    if(interrupted){
      if(old.watch===true)plunder();
      if([1,2,3].includes(old.returnFare))r.embers-=old.returnFare;
      // Boarding for home already paid the fare. The shipment is still
      // due until the hold lands, even if the player closes during flight.
      if(old.returnFare||old.watch||old.homebound===true)tend()
    }
    r.watch=false
  }
  function map(home=false){
    if(!['play','lodge','bag','passage'].includes(g.mode)||g.passage?.site||g.floor&&!g.drop?.raid||g.drop?.arrival>0)return false;
    previous=g.mode==='bag'?g.returnedFrom:g.mode;
    const a=g.drop?.raid;
    const next=routes.find(i=>r.seen&1<<i&&!(r.scouted&1<<i))??
      routes.find(i=>r.seen&1<<i&&!(r.spent&1<<i))??0;
    g.chartSite=home||a?0:next;
    return modal('sea')
  }
  function back(){
    if(g.mode==='heartfire')return modal('play');
    if(g.mode!=='sea')return false;
    return modal(previous)
  }
  const cost=()=>[6,10,14,0][r.wall];
  function fortify(){
    if(g.mode!=='sea'||g.drop||r.wall>=3||r.wood<cost())return false;
    r.wood-=cost();r.wall++;emit('sound','build');progress();return true
  }
  let city=null;
  function atlas(){
    if(!g.drop?.raid||g.drop.raid.defense||g.drop.arrival>0||!['sea','play'].includes(g.mode))return false;
    return modal('raidplan')
  }
  function sail(site){
    if(g.mode!=='sea'||g.drop||g.floor||g.equipped<0||!routes.includes(site)||
      !(r.seen&1<<site)||(r.spent&1<<site)||!r.embers)return false;
    const q=shores[site-1];
    r.embers-=q.fare;
    if(!r.embers){g.passage=null;fall();progress();return true}
    const hungry=!r.food;
    if(r.food)r.food--;
    r.returnFare=q.fare;r.journeys++;h.attempts++;h.warped=true;
    passage.board(q.index+1,false,distance(site),()=>landOn(site,hungry));g.passage.shipTo=site;
    progress();return true
  }
  function landOn(site,hungry){
    const q=shores[site-1],index=q.index,extra=Math.min(2,g.potions);
    const town=districts.plan(index,q.size,r.journeys+r.cycle*41+site*13);
    const node={name:q.name,half:Math.max(2400,-town.west),region:[0,1,4][index],platforms:town.roads.street.platforms};
    const kit={island:index,weapon:g.equipped,armor:g.armor,extra,stars:Math.min(3,r.cycle-1),satchel:!!growth?.rank(16)};
    const raid={index,wood:0,food:0,embers:0,drained:false,defeated:false,defense:false,alarm:0,
      wall:r.wall,hungry,raided:false,alarmAt:0,alarmChecked:false,fare:q.fare,warning:38+8*r.wall+active()*6,
      site,town,lord:q.lord};
    const d=g.drop={kit,island:index,raid,room:0,node,arrival:1.5,stability:100,age:0,
      visited:1,clear:0,ward:!!h.lantern,taken:{},goods:[],cinders:0,coins:0,earned:0,
      original:{weapon:g.equipped,armor:g.armor},reserve:g.potions-extra,stage:0,foeId:0};
    r.scouted|=1<<site;if(site<3)r.seen|=1<<(site+1);
    // A safe opening, then a randomized raid time. Some crossings stay quiet.
    const danger=roll()/exposure(q,hungry);
    raid.alarmAt=danger<1?grace-waiting*Math.log1p(-danger):Infinity;
    g.draft=null;g.potions=extra+(raid.hungry?0:free());
    pack.start(d,space(kit)/6);growth?.prepare(d);
    city=districts.attach(g,{msg,emit,mode,progress});
    enter(town.landing);progress();return true
  }
  function enter(x){
    const d=g.drop;
    g.floor=d.island+1;g.x=g.cam=x;g.facing=1;g.mounted=false;g.active=true;
    g.guard=1.8;g.enemies=[];g.hazards=[];g.cleared=false;
    stats();g.health=g.max;growth?.newArea();
    patrols=createPatrols(g,roll,growth,emit);patrols.update();
    emit('map',d.island+1);mode('play');emit('sound','takeoff')
  }
  function points(){
    const d=g.drop,a=d.raid,out=[];
    const add=(kind,x,text,y=0,opts={})=>out.push({kind,x,y,text,radius:32,...opts});
    if(!a.defense){
      const t=a.town;
      if(t.lane==='street'){
        if(!t.inner)add('exit',t.landing,'Board the blimp',0,{radius:48});
        if(a.drained)add('exit',t.heart,'Fly home',0,{radius:54});
        else add('heartfire',t.heart,a.defeated?'Take the fire':'Guarded by '+a.lord,0,{locked:!a.defeated,radius:44})
      }
      if(!t.inner)for(const p of districts.sites(t,g.x)){
        if(p.i!=null){
          if(d.taken[p.i])continue;
          p.count=shores[a.site-1].stores[p.i];
          p.text=(p.kind==='wood'?'Timber':'Provisions')+'  +'+p.count
        }
        out.push(p)
      }
    }
    return out
  }
  function interact(o){
    if(o.kind==='exit')return map(true);
    if(o.kind==='heartfire')return modal('heartfire');
    if(o.kind!=='wood'&&o.kind!=='food')return city.use(o);
    const d=g.drop,a=d.raid;
    if(d.taken[o.i])return false;
    d.taken[o.i]=true;a[o.kind]+=o.count;
    if(o.kind==='food'&&g.health<g.max)g.health++;
    emit('health');emit('harvest',o.x,o.y);emit('sound','harvest');
    const part=highStores[a.index][o.i];
    if(part&&need(part)){
      pack.scatter(fieldItem('good',part),o.x,o.y);
      msg('+'+o.count+' '+o.kind+'  ·  Z  '+treasures[part],2.4)
    }else msg('Blimp hold  ·  +'+o.count+' '+o.kind,1.5);
    return true
  }
  function atHeart(){
    const d=g.drop,a=d?.raid;
    if(g.mode!=='heartfire'||!a||a.defense||!a.defeated||a.drained||abs(g.x-2240)>44)return false;
    return true
  }
  function yieldFor(land,all){
    return (all?land.all:land.small)+(growth?.rank(15)||0)+Number(h.forge)
  }
  function take(all){
    if(!atHeart())return false;
    const d=g.drop,a=d.raid,land=shores[a.site-1];
    a.drained=true;a.drainedAt=d.age;a.extinguished=!!all;
    const amount=yieldFor(land,all);a.embers+=amount;
    d.clear|=32;modal('play');
    emit('sound',all?'crumble':'echo');emit('harvest',2240);
    msg((all?'The fire goes out':'A flame remains')+'  ·  +'+amount+' embers');return true
  }
  function canReturn(){
    const a=g.drop?.raid;
    return !!a&&!a.defense&&(a.alarm>0||a.town.lane==='street'&&!g.lift&&
      (abs(g.x-a.town.landing)<=48||a.drained&&abs(g.x-a.town.heart)<=54))
  }
  function home(){
    if(g.mode!=='sea'||!canReturn())return false;
    const a=g.drop.raid,site=a.site;
    r.embers-=r.returnFare;r.returnFare=0;
    if(!r.embers)return finish('ashes');
    r.homebound=true;
    passage.board(g.drop.island+1,true,distance(site),dock);
    const s=g.passage;s.shipTo=site;
    // Commit once, after paying the fare. A bell already answered or missed
    // exhausts this trip's attack. Skipping only advances the same crossing.
    if(!a.alarm&&!a.raided&&!r.watch&&returnRoll()<returnChance(site)/100)
      s.signalAt=s.duration*returnRoll(.25,.70);
    progress();return true
  }
  function dock(){
    const d=g.drop,a=d.raid;
    if(!a.alarm&&!a.returnRaid)return finish('safe');
    a.defense=true;a.defeated=false;a.alarm=0;a.hungry=r.food===0;
    a.defenseTier=r.cycle>1||count(r.links)>=3?2:a.town.size;
    a.wave=1;a.waves=a.defenseTier===2?3:2;a.waveBreak=0;a.waveSide=1;
    d.node={name:'Sanctuary gates',half:470,platforms:[],region:0};
    d.arrival=.8;d.loose=[];d.room=0;g.packFocus=0;d.ward=r.wall>0;
    enter(-180);emit('sound','bell');
    if(a.returnRaid)msg('Raiders reached the Sanctuary  ·  Hold the gate',3);
    progress();return true
  }
  function plunder(){
    const lost={embers:Math.min(r.embers,6-r.wall),wood:Math.min(r.wood,4-r.wall),food:Math.min(r.food,5-r.wall)};
    r.embers-=lost.embers;r.wood-=lost.wood;r.food-=lost.food;
    r.watch=false;r.plundered++;return lost
  }
  // The final wave can fall during combat or on the next patrol update.
  // End the threat immediately, before the last pickup window and report.
  function secureGate(a){
    if(r.watch&&a?.defense&&a.defeated&&a.wave===a.waves){
      r.watch=false;progress()
    }
  }
  function clear(){
    const cleared=patrols?.clear();
    if(cleared)secureGate(g.drop?.raid);
    return cleared
  }
  function advance(dt){
    const d=g.drop,a=d.raid;
    d.age+=dt;
    if(a.defense){
      if(a.waveBreak){
        a.waveBreak=Math.max(0,a.waveBreak-dt);
        if(a.waveBreak)return true;
        g.cleared=false;g.guard=Math.max(g.guard,.95);
        if(r.wall===3)d.ward=true;
        patrols=createPatrols(g,roll,growth,emit);emit('sound','bell')
      }
      patrols.update();
      if(a.defeated&&a.wave<a.waves){
        a.wave++;a.waveSide*=-1;a.waveBreak=3+.5*r.wall;
        a.defeated=false;patrols=null;
        emit('sound','bell');msg(a.waveSide>0?'Raiders approaching from the east':'Raiders approaching from the west',1.4)
      }else if(a.defeated){
        secureGate(a);
        a.victory=(a.victory||0)+dt;
        if(a.victory>=.9){finish('safe');return false}
      }
      return true
    }
    // No offline drain. Only time actually spent raiding feeds these clocks.
    r.hunger+=dt;r.burn+=dt*(h.bell?.75:1)*(r.food?1:1.6);
    if(r.hunger>=32){
      r.hunger-=32;r.food=Math.max(0,r.food-1);
      if(!r.food)msg('No rations  ·  The watch burns extra fuel');
      progress()
    }
    if(r.burn>=36){
      r.burn-=36;r.embers--;
      if(r.embers<=3)msg('Sanctuary fire  ·  '+r.embers+' embers left');
      progress()
    }
    if(!a.alarmChecked&&d.age>=a.alarmAt){
      a.alarmChecked=true;
      a.alarm=a.warning;r.watch=true;emit('sound','bell');msg('Raiders at home  ·  M to return',4);
      progress()
    }
    if(a.alarm>0){
      a.alarm=Math.max(0,a.alarm-dt);
      if(!a.alarm){
        a.raided=plunder();emit('sound','crumble');
        msg('Sanctuary pillaged  ·  Lost '+a.raided.embers+' embers');progress()
      }
    }
    if(!r.embers){finish('ashes');return false}
    city.advance(dt);patrols.update();return true
  }
  function settle(d,landed){
    const a=d.raid;
    // Even a recall or rescue needs to cover the return crossing.
    r.embers-=r.returnFare;r.returnFare=0;r.homebound=false;
    if(r.watch&&!landed)a.raided=plunder();
    r.watch=false;
    if(landed){
      r.wood+=a.wood;r.food+=a.food;
      // Heart embers travel in the ship's sealed hold, as does the seal of
      // the defeated house. Equipment still uses the physical backpack.
      d.cinders+=a.embers;
      if(a.drained){
        d.goods.push(islands[d.island].key);
        const bit=1<<a.site;
        if(a.site<=3&&!(r.seen&bit<<3)){a.revealed=a.site+3;r.seen|=bit<<3}
        if(a.extinguished){r.spent|=bit;r.links&=~bit;r.starved&=~bit}
        else r.links|=bit
      }
      if(a.defense)r.food+=2
    }else if(!a.raided)r.embers-=2;
    patrols=null;city=null;
    const {breach,silenced,rang,captured,standards,treasure,prisoner}=a.town;
    return {...a,town:{breach,silenced,rang,captured,standards,treasure,prisoner}}
  }
  function fall(){
    if(r.embers||g.drop)return false;
    g.health=0;mode('ashes');return true
  }
  function drift(){
    if(g.drop||g.mode!=='sea'||!complete())return false;
    r.cycle++;r.spent=0;r.seen=3;r.scouted=1;g.chartSite=1;
    emit('sound','takeoff');progress();return modal('sea')
  }
  function archives(){return g.mode==='sea'&&!g.drop&&g.equipped>=0&&modal('dock')}
  return {restore,map,back,cost,fortify,sail,points,interact,take,yieldFor,canReturn,home,advance,settle,fall,drift,archives,
    passage,distance,count,active,tend,supply,oldFare,oldQuote,complete,atlas,defenseText,raidChance,returnChance,restart:()=>g.mode==='ashes'&&emit('newKeeper'),
    clear,remaining:()=>patrols?.remaining()||0}
}
