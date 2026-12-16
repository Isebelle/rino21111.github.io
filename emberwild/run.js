'use strict';
// All gameplay uses seconds. A run saves permanent progress, never live enemies or timers.
const walkSpeed=70,runSpeed=118,topFloor=15;
const jumpSpeed=304,footGravity=960,hopRelease=jumpSpeed-.04*footGravity;
const shops=[
  {name:'Blacksmith',x:270,stock:[32,42,54]},
  {name:'Armory',x:470,stock:[55,100,260]},
  {name:'General Store',x:670,stock:[12,8]}
];
const armors=[
  {name:'Oakguard',hp:2,speed:0,tint:'#acc473',summary:'+2 maximum health'},
  {name:'Windweave',hp:0,speed:2,tint:'#73dded',summary:'+12% attack speed'},
  {name:'Sunsteel',hp:3,speed:2,tint:'#ffb65e',summary:'+3 health and +12% attack speed'}
];
// Keep aim, interaction prompts and scenery in the same world coordinates.
// Only the tiny, transient hit shake is applied at draw time.
const cameraCalm=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
function followKeeper(g,dt,min,max,shaft){
  if(dt<=0)return;
  const width=typeof W==='number'?W:530;
  if(shaft){
    // The whole belfry fits on a wide display. On phones stop panning
    // at its walls so the next switchback stays visible.
    max=Math.max(0,260-width/2);min=-max
  }
  // Base the lead on sustained travel. Facing changes, attack steps and
  // dashes have no independent influence on which way the view looks.
  const v=g.dash?0:g.v,speed=abs(v);
  const look=shaft||cameraCalm?.matches||(g.swing&&g.swing.dir*v<0)?0:
    Math.sign(v)*Math.min(width*.055,16*smooth(40,runSpeed,speed)+9*smooth(runSpeed,183,speed));
  // Even a complete reversal can only move the keeper across the view
  // at about walking speed. Ease into the final few pixels of lead.
  const prior=g.camLead||0;
  g.camLead=prior+clamp((look-prior)*(1-Math.exp(-dt*7)),-72*dt,72*dt);
  // Compensate exactly for the follow filter's lag at constant speed.
  // Keep the easing on lunges and slides so the camera never teleports.
  const k=1-Math.exp(-dt*(g.dash?14:11));
  const focus=clamp(g.x+g.camLead+v*dt*(1-k)/k,min,max);
  g.cam=lerp(g.cam,focus,k);
  if(shaft)g.cam=clamp(g.cam,min,max);
  if(!v&&!g.dash&&abs(g.camLead)<.05&&abs(g.cam-focus)<.07){
    g.cam=clamp(g.x,min,max);g.camLead=0
  }
}
function lodgeDoor(){return 0}
function xpCost(level){return 18+10*(level-1)}
function newRun(seed,emit=()=>{},saved=null,createWorld=null){
  const roll=randomSeed(seed||1);
  // Only the live simulation owns these. Resuming a save or changing rooms
  // must never replay a jump release, a rebound or a cape impulse.
  function freshMotion(){return {tailX:0,tailY:0,land:.65,cut:false,kicked:false,exit:0,perfect:false}}
  const g={
    woods:false,mine:false,name:'Rowan',look:{style:6,hair:0,skin:0,cloak:0},mode:'create',lodge:lodgePlan.create(),
    elapsed:0,duration:160,active:false,light:.09,mounted:false,horseX:80,
    x:0,v:0,lift:0,vy:0,landing:0,cam:0,camLead:0,phase:0,facing:1,health:5,max:5,guard:0,motion:freshMotion(),
    level:1,xp:0,coins:0,points:0,potions:2,speed:1,speedRank:0,healthRank:0,
    weapons:[],equipped:-1,armors:[],armor:-1,shop:-1,bonuses:{},
    piles:[],stand:0,enemies:[],hazards:[],swing:null,combo:-1,rest:fullyStowed,buffer:0,hitStop:0,
    connected:false,dashFollow:0,dash:0,dashDir:0,airDashUsed:false,dodgeCD:0,dashLink:0,evade:0,riposte:0,moveIntent:null,rooms:0,banished:0,floor:0,highest:1,cleared:false,
    bossKills:[0,0,0],complete:false,returnedFrom:'play'
  };
  // Keep the loot stream independent of combat rolls and snapshots.
  Object.defineProperty(g,'woodlandRoll',{value:randomSeed((seed^0x6577696c)||1),writable:true});
  let foot=0,ledgeGrace=0,dropThrough=null;
  const msg=(s,t=2.6)=>emit('message',s,t);
  const progress=()=>emit('progress');
  function stats(){
    const kit=armors[g.armor];
    if(growth)g.bonuses=treasury.bonuses(g.armor,g.build.outfit,g.build.enhancements[1]);
    g.max=5+g.healthRank+(kit?.hp||0)+(g.bonuses.heart||0);
    g.speed=Math.min(212,100+(g.bonuses.haste||0)+6*(g.speedRank+(kit?.speed||0))+(g.frenzy>0?20:0)+(g.tea>0?20:0))/100;
    g.health=Math.min(g.max,g.health)
  }
  const keys=['name','look','level','xp','coins','points','potions','healthRank','speedRank',
    'weapons','equipped','armors','armor','banished','highest','bossKills','complete'];
  const growth=createWorld&&typeof makeProgression==='function'?makeProgression(g,roll,{emit,msg,progress,stats,damage,resetCombo,clothRoll:randomSeed((seed^0x62e18c5)||1)}):null;
  if(growth)stats();
  g.cap=growth?31:21;
  // Return voyages have their own stream so a crossing never rerolls combat or loot.
  const claims=createWorld?.(g,roll,{emit,msg,progress,stats,mode,modal,experience,growth,
    returnRoll:randomSeed((seed^0x72616964)||1)});
  const street=g.realm&&typeof createHomeStories==='function'?createHomeStories(g,emit,progress,modal):null;
  function save(){
    if(g.trial||g.homeDemo||g.equipped<0)return null;
    const record={version:1};
    for(const k of keys)record[k]=g[k];
    if(growth)record.build=g.build;
    claims?.snapshot(record);
    if(g.campaign)record.campaign=campaign.snapshot(g);
    return JSON.parse(JSON.stringify(record))
  }
  function restore(s){
    const int=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
    const list=(a,max)=>Array.isArray(a)&&a.length<=max+1&&new Set(a).size===a.length&&a.every(i=>int(i,0,max));
    if(!s||s.version!==1||!list(s.weapons,gear.length-1)||!s.weapons.includes(s.equipped)||
        !list(s.armors,armors.length-1)||s.armor>=12||(s.armor!==-1&&!s.armors.includes(s.armor))||!int(s.highest,1,topFloor)||
        !int(s.level,1,g.cap)||!int(s.xp,0,xpCost(s.level)-1)||!int(s.points,0,g.cap-1)||!int(s.coins,0,1e10)||
        !int(s.speedRank,0,10)||!int(s.healthRank,0,10)||(s.build&&typeof s.build==='object'&&growth?s.points+s.speedRank+s.healthRank>s.level-1:s.points+s.speedRank+s.healthRank!==s.level-1)||
        !int(s.potions,0,5)||!int(s.banished,0,1e9)||!Array.isArray(s.bossKills)||s.bossKills.length!==3||
        !s.bossKills.every(v=>int(v,0,1e9))||typeof s.name!=='string'||typeof s.complete!=='boolean'||
        !s.look||!Object.keys(g.look).every(k=>int(s.look[k],0,k==='style'?6:4)))return;
    const copy=JSON.parse(JSON.stringify(s));
    for(const k of keys)g[k]=copy[k];
    growth?.restore(copy.build);claims?.restore(copy.haven);
    g.name=g.name.slice(0,16);g.lodge.started=true;lodgePlan.settleHall(g.lodge);g.rooms=1;
    stats();g.health=g.max;g.active=true;g.x=g.cam=960;g.mode='play'
    if(g.realm&&!g.realm.embers){g.health=0;g.mode='ashes'}
  }
  function resetCombo(){g.connected=false;g.dashFollow=0;g.swing=null;g.combo=-1;g.rest=fullyStowed;g.buffer=0;g.hitStop=0;g.dashLink=0;g.moveIntent=null}
  function grounded(){return g.lift===g.stand&&g.vy===0}
  function resetJump(){
    g.stand=g.lift=g.vy=g.landing=foot=ledgeGrace=0;dropThrough=null;g.airDashUsed=false;
    g.motion=freshMotion()
  }
  function mode(next){
    g.mode=next;g.camLead=g.v=g.dash=g.dodgeCD=g.evade=g.riposte=0;resetJump();resetCombo();emit('mode',next)
  }
  function modal(next,page){g.moveIntent=null;g.buffer=0;g.mode=next;emit('mode',next,page);return true}
  function inventory(page){
    if(g.campaign&&!campaign.has(g,page==='mastery'?'mastery':'inventory'))return false;
    if(g.trial||g.equipped<0||!['play','lodge','passage'].includes(g.mode)||g.passage?.site)return false;
    g.returnedFrom=g.mode;return modal('bag',page==='mastery'?'mastery':'equipment')
  }
  function openQuests(){
    if(!g.campaign?.town||g.equipped<0||g.trial||!['play','lodge','passage'].includes(g.mode))return false;
    g.returnedFrom=g.mode;return modal('quests')
  }
  function close(){
    if(g.mode==='quests')return modal(g.returnedFrom);
    if(g.mode==='spyglass')return modal(g.passage?'passage':'play');
    if(g.mode==='anvil'||g.mode==='projects')return modal('play');
    if(g.mode==='larder')return modal('lodge');
    if(g.mode==='talk'){g.talk=null;return modal('play')}
    if(g.mode==='report'&&g.reception>0)emit('sound','welcomeHome');
    if(g.mode==='passage')return claims.world.passage.leave();
    if(g.mode==='sea'||g.mode==='heartfire')return claims.world.back();
    if(!['bag','pack','shop','entry','pause','chart','dock','report','hearth','anchored','rescue','extract','carpentry','raidplan'].includes(g.mode))return false;
    g.draft=null;g.shop=-1;return modal(g.passage?'passage':g.mode==='bag'?g.returnedFrom:'play')
  }
  function switchWeapon(i){
    if(g.drop||g.mode!=='bag'||!g.weapons.includes(i)||g.equipped===i)return false;
    g.equipped=i;resetCombo();emit('equip',i);progress();return true
  }
  function forgeBlade(){
    if(!g.campaign||!campaign.forge(g))return false;
    resetCombo();emit('equip',g.equipped);emit('sound','craft');progress();
    return true
  }
  function worn(slot){
    if(slot==='weapon')return g.equipped;
    if(slot==='top')return g.armor;
    if(!growth)return -1;
    if(slot==='leftCharm'||slot==='rightCharm')return growth.charmAt(slot==='leftCharm'?0:1);
    return treasury.slots.includes(slot)?g.build.outfit[slot]:-1
  }
  function assign(slot,i){
    if(slot==='top'){g.armor=i;growth?.freshCoat()}
    else g.build.outfit[slot]=i;
    stats();emit('equip',i,slot);progress();return true
  }
  function wear(i,slot){
    if(g.drop||g.mode!=='bag'||!g.armors.includes(i)||!armors[i])return false;
    const key=armors[i].slot||'top';
    if(slot===undefined){
      if(key==='earring'){
        if(worn('leftEar')===i||worn('rightEar')===i)return false;
        slot=worn('leftEar')<0||worn('rightEar')>=0?'leftEar':'rightEar'
      }else slot=key
    }
    if(worn(slot)===i||!(growth?treasury.fits(slot,i):slot==='top'&&key==='top'))return false;
    if(key==='earring'){
      const other=slot==='leftEar'?'rightEar':'leftEar';
      if(worn(other)===i)g.build.outfit[other]=worn(slot)
    }
    return assign(slot,i)
  }
  function unwear(slot){
    if(g.drop||g.mode!=='bag'||worn(slot)<0||!(slot==='top'||growth&&treasury.slots.includes(slot)))return false;
    return assign(slot,-1)
  }
  function spend(stat){
    const key=stat+'Rank';
    if(g.campaign&&!campaign.has(g,'mastery')||g.mode!=='bag'||g.points<1||!['health','speed'].includes(stat)||g[key]>=10)return false;
    g.points--;g[key]++;stats();if(stat==='health')g.health++;progress();return true
  }
  function stockTerms(i){
    const paced=g.campaign&&!g.campaign.legacy,stores=g.campaign?.mine;
    const iron=paced&&g.shop===0&&(i===1||i===2)?i:0;
    const locked=iron===2&&!stores?.cleared;
    const stock=stores?.iron||0,price=shops[g.shop]?.stock[i];
    return {price,iron,stock,locked,ready:!!price&&g.coins>=price&&stock>=iron&&!locked}
  }
  function buy(i){
    if(g.mode!=='shop'||!Number.isInteger(i))return false;
    const {ready,price,iron}=stockTerms(i);
    if(!ready)return false;
    if(g.shop<2){
      const owned=g.shop?g.armors:g.weapons;
      if(owned.includes(i))return false;
      if(iron)g.campaign.mine.iron-=iron;
      owned.push(i)
    }else if(!i){
      if(g.potions>=5)return false;
      g.potions++
    }else if(i>=2&&growth){
      if(g.build.tonics[i-2]>=5)return false;
      g.build.tonics[i-2]++
    }else{
      if(g.health>=g.max)return false;
      g.health=g.max
    }
    g.coins-=price;emit('purchase');progress();return true
  }
  function drink(){
    if(!['play','bag'].includes(g.mode)||!g.potions||g.health>=g.max||g.health<=0)return false;
    growth?.checkHealing();
    g.potions--;g.health=Math.min(g.max,g.health+3+(growth?.rank(7)||0)+(g.armor===7?1:0));
    if(g.armor===7){growth?.fill(15);growth?.checkHealing()}
    emit('heal',g.x);progress();return true
  }
  function go(x,floor){
    g.piles=[];g.floor=floor;g.x=g.cam=x;g.facing=1;g.mounted=false;g.active=true;
    g.guard=.6;g.cleared=false;g.enemies=[];g.hazards=[];g.shop=-1;
    if(floor)encounters.start(g,roll);
    growth?.newArea();emit('map',floor);mode('play')
  }
  function startFloor(n){
    if(g.trial)return false;
    if(g.drop||!Number.isInteger(n)||n<1||n>g.highest||n>topFloor)return false;
    if(g.mode!=='entry'&&!(g.mode==='play'&&g.floor&&g.cleared&&n===g.floor+1))return false;
    if(g.mode==='entry'&&claims?.world&&!claims.world.oldFare())return false;
    go(-245,n);return true
  }
  function retryFloor(){
    if(g.trial)return false;
    if(g.mode!=='dead'||!g.floor||g.drop)return false;
    g.health=g.max;go(-245,g.floor);return true
  }
  function town(){
    if(g.trial)return false;
    if(g.drop||!g.floor||!['play','dead','win','pause'].includes(g.mode))return false;
    if(g.mode==='dead'||g.mode==='win')g.health=g.max;
    go(928,0);return true
  }
  function customize(name,look){
    if(g.mode!=='create')return;
    g.name=String(name).trim().slice(0,16)||'Rowan';
    g.look={...g.look,...look};if(g.equipped!==-1)progress();g.lodge.started=true;mode('lodge')
  }
  function homePrompt(){
    const tier=g.campaign?.town?.house;
    return {kind:'lodge',text:tier<2?'Shack':tier<5?'Cottage':'Lodge',x:0}
  }
  function nearLodge(width,at=g.x){return !g.hall&&!g.mine&&!g.woods&&!g.floor&&abs(at-lodgeDoor(width))<=38}
  function enter(width){
    if(g.mode!=='play'||!nearLodge(width)||!grounded()||g.dash)return false;
    if(g.mounted)mount();
    if(g.campaign?.town)lodgePlan.arrange?.(g);
    if(g.campaign?.mine&&g.campaign.stage>=3){
      const chest=g.lodge.items.find(o=>o.kind==='provisions');
      Object.assign(chest,{action:'larder',radius:24})
    }
    g.x=g.cam=lodgeDoor(width);lodgePlan.enter(g.lodge);mode('lodge');return true
  }
  function storeChanged(){
    if(g.mode!=='larder')return;
    emit('sound','click');progress()
  }
  function houseStep(dt,dx=0,dy=0,fast=false,jump=false){
    if(g.mode==='lodge')lodgePlan.step(g.lodge,dt,dx,dy,fast,jump,emit)
  }
  function useHouse(width){
    if(g.mode!=='lodge')return false;
    const o=lodgePlan.near(g.lodge);
    if(!o)return false;
    if(o.action==='larder'&&g.campaign?.mine&&g.campaign.stage>=3){
      lodgePlan.stop(g.lodge);emit('sound','chestOpen');return modal('larder')
    }
    if(o.action==='mirror'){lodgePlan.stop(g.lodge);mode('create');return true}
    if(o.action==='door')return leave(width);
    if(o.action==='rack')return equip(o.slot);
    return false
  }
  function equip(i){
    if(g.campaign&&!g.campaign.legacy&&i!==0)return false;
    if(g.mode!=='lodge'||g.equipped!==-1||lodgePlan.near(g.lodge)?.action!=='rack'||!Number.isInteger(i)||!gear[i]||i>2)return false;
    g.weapons.push(i);g.equipped=i;lodgePlan.settleHall(g.lodge);emit('equip',i);progress();return true
  }
  function leave(width){
    if(g.mode!=='lodge'||g.equipped<0||lodgePlan.near(g.lodge)?.action!=='door')return false;
    g.x=g.cam=lodgeDoor(width);g.facing=1;g.guard=1;
    g.rooms++;g.active=true;
    mode('play');
    return true
  }
  function begin(){
    if(g.active||g.mode!=='play')return;
    g.active=true
  }
  function mount(){
    if(g.hall||g.mine||g.woods||g.campaign&&!campaign.has(g,'horse'))return false;
    if(g.mode!=='play'||g.floor||g.dash||!grounded())return false;
    g.moveIntent=null;g.dashLink=0;g.mounted=!g.mounted;g.horseX=clamp(g.x-g.facing*32,-95,1040);
    g.v=0;resetJump();emit('mount',g.mounted);return true
  }
  function jump(){
    if(g.mode!=='play'||!g.active||g.dash||(!grounded()&&!ledgeGrace))return false;
    g.vy=g.mounted?220:jumpSpeed;g.landing=foot=ledgeGrace=0;dropThrough=null;
    g.motion.cut=!g.mounted;
    // A click and W can arrive in either order between simulation ticks.
    // Only a strike that has yet to animate can change its opening pose.
    if(g.swing?.age===0)airborneStrike(g.swing);
    // Spring from a connected first cut. A second attack is still required,
    // so jumping away without attacking remains a clean escape.
    if(g.swing?.type===0&&g.swing.stage===0&&g.connected&&!g.mounted)g.swing.spring=true;
    emit('jump',g.x,g.mounted);return true
  }
  function foundryTown(){
    const raid=g.drop?.raid;
    return raid?.town?.foundry&&!raid.defense?raid.town:null
  }
  function underfoot([x,y,w]){return y===g.stand&&abs(x-g.x)<=w/2+2}
  function carryLift(){
    if(!grounded())return;
    // The world advances before the keeper, including during hit-stop.
    for(const p of g.drop.node.platforms){
      const [x,y,w,kind]=p;
      if(kind==='lift'&&p.dy&&abs(y-p.dy-g.stand)<1e-6&&abs(x-g.x)<=w/2+2){
        g.stand=g.lift=y;return
      }
    }
  }
  function moveKeeper(dx,min,max,town){
    // Clip the entire step, including attack strides and fast dashes. Camera
    // bounds remain the full district so the next landing is always visible.
    if(town)for(const wall of town.foundry.walls){
      if(wall.lane!==town.lane||wall.open||g.lift>=wall.y)continue;
      const edge=wall.w/2+4;
      if(g.x<wall.x)max=Math.min(max,wall.x-edge);
      else min=Math.max(min,wall.x+edge)
    }
    g.x=clamp(g.x+dx,min,max);
    if(g.x===min||g.x===max)g.v=0;
    if(g.stand>0&&!g.drop?.node.platforms.some(underfoot)){
      if(grounded()&&!g.dash)ledgeGrace=.105;
      g.stand=0
    }
  }
  function descend(){
    if(g.mode!=='play'||!g.stand||!grounded()||g.dash)return false;
    const town=foundryTown();
    if(town){
      if(town.foundry.walls.some(w=>w.lane===town.lane&&!w.open&&w.y===g.stand&&abs(g.x-w.x)<=w.w/2+2))return false;
      // A fast descending lift can otherwise catch the keeper again.
      dropThrough=g.drop.node.platforms.find(p=>p[3]==='lift'&&underfoot(p))
    }
    ledgeGrace=0;g.stand=0;g.vy=-40;g.lift-=2;return true
  }
  function touchDown(speed){
    // If the click came just above the floor, touchdown can precede the
    // usual windup. Release here, before a queued jump can carry it away.
    const a=g.swing,dive=a?.aerial==='dive'&&!a.released;
    if(dive){a.age=a.move.windup;a.plunging=false}
    g.motion.land=dive?1:smooth(80,396,speed);
    g.motion.cut=g.motion.kicked=false;
    g.lift=g.stand;g.vy=ledgeGrace=0;dropThrough=null;g.landing=.12;g.airDashUsed=false;
    emit('land',g.x,g.mounted)
  }
  function dashOver(road,from){
    // Suspend an air dash at its launch altitude. Even a short crest
    // between two ticks can catch it and turn the rest into a ground slide.
    const y=g.lift+road.at(g,from),dir=Math.sign(g.x-from);
    for(let x=dir>0?floor(from)+1:Math.ceil(from)-1;dir*(g.x-x)>0;x+=dir){
      if(road.at(g,x)>=y){touchDown(0);return}
    }
    g.lift=y-road.at(g,g.x);
    if(g.lift<=0)touchDown(0)
  }
  function advanceJump(dt,jumpHeld,riseOfGround=0){
    // Integrate in world space. Lift, combat, pickups and touch-down
    // report height above the new spot on the path.
    const gravity=g.mounted?640:footGravity;
    g.lift-=riseOfGround;
    const before=g.lift;
    const groundSpeed=dt>0?riseOfGround/dt:0;
    // Releasing W once trims the rest of the ascent. The first 40 ms are
    // guaranteed, even for a tap that begins and ends between two frames.
    if(g.motion.cut&&!jumpHeld){
      const rise=Math.min(dt,Math.max(0,(g.vy-hopRelease)/gravity));
      g.lift+=(g.vy-.5*gravity*rise)*rise;g.vy-=gravity*rise;dt-=rise;
      if(g.vy<=hopRelease+1e-8){g.vy=Math.min(g.vy,147);g.motion.cut=false}
    }
    g.stand=0;
    g.lift+=(g.vy-.5*gravity*dt)*dt;
    g.vy-=gravity*dt;
    if(g.vy<=0&&g.drop){
      for(const p of g.drop.node.platforms){
        const [x,y,w]=p;
        if(p!==dropThrough&&before>=y-(p.dy||0)&&g.lift<=y&&abs(g.x-x)<=w/2+2)g.stand=Math.max(g.stand,y)
      }
    }
    const closing=(g.stand?0:groundSpeed)-g.vy;
    if(g.lift<=g.stand+1e-8&&closing>0){
      // Derive impact at contact, accounting for the bank rising into
      // the keeper. A downhill landing has a gentler closing speed.
      touchDown(Math.sqrt(Math.max(0,closing*closing-2*gravity*(g.stand-g.lift))))
    }
  }
  function action(width,sites){return actionAt(width,g.x,true,sites)}
  function actionAt(width,at,includeLoot=true,sites){
    if(g.trial)return null;
    if(g.mode!=='play'||g.dash||!grounded())return null;
    if(g.campaign?.town){
      const p=foundations.point(g,at);
      if(p||g.hall)return p||null;
      if(g.woods)return mine.door(g,at)||woodland.door(g,at)
    }
    if(g.woods)return woodland.door(g,at);
    if(g.campaign?.mine&&abs(at-campaign.anvilX)<=17&&campaign.canVisit(g)&&!g.weapons.includes(18)){
      // On festival nights a dancer stands just beyond the anvil.
      const person=street&&homeLife.near(g,at);
      if(person&&abs(person.x-at)<abs(campaign.anvilX-at))return person;
      return {kind:'anvil',text:'Bo’s anvil',x:campaign.anvilX}
    }
    if(g.mine||!g.campaign?.town&&g.campaign?.mine&&at>=1011&&!g.floor&&!g.drop)return mine.door(g,at);
    if(g.campaign?.stage&&at<=-101&&!g.floor&&!g.drop)return woodland.door(g,at);
    if(g.campaign?.stage<5||g.campaign?.flight<3){
      const spot=firstLight.points(g).find(p=>abs(p.x-at)<=p.radius);
      if(spot)return spot;
      return nearLodge(width,at)?homePrompt():firstLight.invitation(g,at)||homeLife.near(g,at)
    }
    if(claims&&(!g.floor||g.drop)){
      const special=claims.actionAt(at,includeLoot,sites);
      if(g.campaign&&special?.kind==='wall'&&!campaign.has(g,'defense'))return null;
      if(g.campaign&&special?.kind==='hearth'&&!campaign.has(g,'inventory'))return null;
      if(special||g.drop)return special
    }
    if(g.floor){
      const pile=includeLoot&&g.piles.find(p=>abs(at-p.x)<=40);
      if(pile)return pile;
      if(abs(at+277)<=26)return {kind:'town',text:'Town',x:-277};
      if(g.cleared&&abs(at-277)<=39)return {kind:'next',text:g.floor===topFloor?'Summit':'Floor '+(g.floor+1),x:277};
      return null
    }
    if(nearLodge(width,at))return homePrompt();
    const i=shops.findIndex(shop=>abs(at-shop.x)<=39);
    if(i!==-1&&g.campaign&&!g.campaign.legacy&&!(g.haven.restored&(1<<i)))return null;
    if(i!==-1&&claims&&!(g.haven.restored&(1<<i)))return {kind:'ruin',i,x:shops[i].x,text:shops[i].name+'  ·  Needs '+treasures[islands[i].key]};
    if(i!==-1)return {kind:'shop',i,text:shops[i].name,x:shops[i].x};
    if(abs(at-960)<=44)return {kind:'entry',text:'The Tower',x:960};
    return street?homeLife.near(g,at):null
  }
  function canPickup(){
    return g.mode==='play'&&g.active&&!!g.floor&&!g.dash&&grounded()&&!(g.drop?.arrival>0)
  }
  function pickup(){
    if(!canPickup())return false;
    if(g.drop)return claims.pickup();
    const pile=g.piles.find(p=>abs(g.x-p.x)<=40);
    return pile?towerLoot(pile):false
  }
  // This gate never opens a claim, consumes a fare or changes the cargo hold.
  // A fall leaves the dry wood intact and takes the keeper back to the lodge.
  function localTrip(o,fallen=false){
    if(g.mounted)mount();
    const line=foundations.travel(g,o,fallen);
    emit('district');emit('map',0);mode('play');
    emit('sound',fallen?'restore':o.kind==='throne'?'fogReply':o.kind==='cart'?'airlift':'door');
    msg(line,fallen?3.5:2.5);progress();return true
  }
  function crossTrail(fallen=false,area=g.mine?'mine':'woods'){
    if(fallen&&g.campaign?.town)return localTrip(null,true);
    const east=area==='mine',entering=!g[area];
    g[area]=entering;g.mounted=false;g.hazards=[];g.enemies=[];
    g.x=g.cam=fallen?0:east?entering?65:1024:entering?-62:-118;
    g.facing=fallen||east===entering?1:-1;g.guard=1;
    delete g.splinters;
    if(g.woods)mosslings.reset(g);
    if(g.mine)caveLife.reset(g);
    if(fallen)g.health=g.max;
    emit('district');emit('map',0);mode('play');
    if(fallen)msg(east?'Bo brought you home. Your iron is safe.':'Nell brought you home. Your wood is safe.',3.5);
    else if(g.mine)msg('Abandoned Mine',2);
    else if(g.woods)msg('Whispering Woods',2);
    progress();
    return true
  }
  function chartLight(bearing){
    const post=firstLight.fitting(g);
    if(g.mode!=='spyglass'||bearing!==spyglass.signal||!post||g.floor||g.drop||g.mine||g.woods||g.hall)return false;
    if(g.campaign.town){
      const p=g.passage;
      if(post.kind!=='observatory'||p?.kind!=='room'||p.id!==4||abs(p.x+24)>22||p.lift)return false
    }else if(post.kind!=='spyglass'||abs(post.x-g.x)>post.radius)return false;
    g.campaign.flight=3;g.signalAge=0;g.realm.seen|=2;
    emit('sound','fogSignal');progress();
    modal(g.passage?'passage':'play');emit('discovery','route');
    msg('A light in the fog  ·  First route charted',3);
    return true
  }
  function startTask(p){
    const result=firstLight.use(g,p);
    if(!result){
      if(p.kind==='brace'||p.kind==='winch')msg(p.kind==='brace'?
        'Two wood from the west trail will brace the hull.':'Find iron in the mine in Whispering Woods.',2.8);
      return false
    }
    if(p.kind==='kindle')g.realm.embers=6;
    if(p.kind==='satchel')g.potions=2;
    if(g.mode==='talk')close();
    emit('sound',p.kind==='brace'?'build':p.kind==='winch'?'airlift':p.kind==='grate'?'mendHearth':p.kind==='kindle'?'restore':p.kind==='satchel'?'kitPack':p.kind==='pip'?'waylamp1':'click');
    if(!p.actor)emit('harvest',p.x,p.kind==='kindle'?25:0);
    emit('discovery',p.kind);progress();msg(result,2.8);return true
  }
  function reply(){
    if(g.mode==='talk'&&g.talk?.task?.kind==='builder'){
      const line=foundations.deliver(g,g.talk.task);
      if(!line)return false;
      const built=g.campaign.town.built;
      close();emit('sound',built?'firstPeal':['stone','bridge','king'].includes(g.campaign.town.quest)?'waylamp1':'build');emit('health');emit('discovery','builder');
      msg(line,4.4);progress();return true
    }
    if(g.mode==='talk'&&g.talk?.task)return startTask(g.talk.task);
    return street?.reply()||false
  }
  function interact(width,packFallback=false){
    if(g.mode==='passage')return claims.world.passage.use();
    // E looks through loose items so a pile never blocks an exit or a cache.
    const o=actionAt(width,g.x,false);
    if(g.campaign?.town&&o){
      const k=o.kind;
      if(k==='builder'){
        if(g.mounted)mount();
        const talk=foundations.talk(g,o);
        g.talk={...talk,task:talk.offer?o:null};return modal('talk')
      }
      if(k==='ignite'){
        const line=foundations.ignite(g);
        if(!line){msg(o.text);return false}
        emit('sound','restore');emit('harvest',o.x,25);emit('health');emit('discovery','kindle');
        msg(line,4.2);progress();return true
      }
      if(k==='closedMine'||k==='cart'&&!g.campaign.mine.cleared){msg(o.text);return false}
      if(['trail','mine','throne','cart','hall','liftHome'].includes(k))return localTrip(o);
      if(k==='projects')return modal('projects');
      if(k==='chime'||k==='bridge'){
        const line=foundations.buildPath(g,k);
        if(!line){msg(o.text);return false}
        emit('sound',k==='chime'?'fogReply':'build');emit('health');msg(line,3.4);progress();return true
      }
      if(k==='observatory')return claims.world.passage.room(4)
    }
    if(o?.kind==='trail')return crossTrail();
    if(o?.kind==='mine')return crossTrail(false,'mine');
    if(o?.kind==='anvil'){
      if(g.mounted)mount();
      g.campaign.metSmith=true;progress();emit('sound','kitPack');
      return modal('anvil')
    }
    if(o?.kind==='talk')return street.begin(o.actor);
    if(o?.kind==='spyglass'){emit('sound','click');return modal('spyglass')}
    if((g.campaign?.stage<5||g.campaign?.flight<3)&&o&&o.kind!=='lodge'){
      const talk=firstLight.talk(g,o);
      if(!talk)return startTask(o);
      g.talk={...talk,task:o};return modal('talk')
    }
    // Touch Use and controller Y still double as a backpack button.
    if(!o)return packFallback&&g.drop&&canPickup()?claims.openPack():false;
    if(o.kind==='ruin'){
      msg(g.realm?shores[o.i].name+'  ·  '+shores[o.i].lord:islands[o.i].name+'  ·  '+islands[o.i].boss,2.6);return true
    }
    if(claims?.world&&!g.floor&&['shop','hearth','dock'].includes(o.kind))
      return claims.world.passage.room(o.kind==='shop'?o.i:o.kind==='hearth'?3:4);
    if(claims&&(g.drop||['dock','chart','hearth','wall'].includes(o.kind)))return claims.interact(o);
    if(o.kind==='town')return town();
    if(o.kind==='next'){
      if(g.floor===topFloor){mode('win');return true}
      return startFloor(g.floor+1)
    }
    if(o.kind==='lodge')return enter(width);
    if(g.mounted)mount();
    g.shop=o.i??-1;mode(o.kind);return true
  }
  function dodge(dir){
    if(g.mode!=='play'||!g.active||g.mounted||g.dodgeCD||g.dash||g.drop?.arrival>0)return false;
    // A greatsword can be feinted during its windup, but commits through
    // the first frames of the blow. A buffered dodge survives that contact.
    const a=g.swing;
    if(a?.type===2&&(a.plunging||a.released&&a.age<a.move.windup+.072))return false;
    // Only an airborne Glasswing kill can reset the second gate before landing.
    if(!grounded()){
      if(g.airDashUsed)return false;
      g.airDashUsed=true
    }
    g.dashDir=Math.sign(dir)||g.facing;g.dash=.24;g.guard=Math.max(g.guard,.28);g.dodgeCD=g.dodgeSpan=(g.drop?.kit.swift ? .72:1)*(1-.08*(growth?.rank(13)||0))*(growth?.charm(1) ? .88:1)*(1-(g.bonuses.dodge||0)/100);
    g.motion.exit=g.airDashUsed?clamp(92+g.v*g.dashDir*.46,53,154):0;
    g.motion.perfect=false;
    g.evade=.28;g.dashLink=ledgeGrace=0;g.moveIntent=null;
    g.dashFollow=dashFollow();g.connected=false;
    if(g.drop?.raid?.town&&!g.drop.raid.defense)for(const e of g.enemies){
      if(e.role==='veteran'&&e.cast&&abs(e.x-g.x)<158){
        // Read only a dash during a visible windup. Never retime a live tell.
        e.nextRead=e.cast.left>e.cast.time*.44?'slow':'fast'
      }
    }
    g.v=0;g.swing=null;g.buffer=0;g.combo=-1;g.hitStop=0;
    emit('dodge',g.x,g.dashDir);return true
  }
  // Only fresh presses use this grace period. Holding W never repeats a jump.
  function pressMove(kind,dir=0){
    if(g.drop?.arrival>0||g.mode!=='play'||!g.active||(kind!=='jump'&&kind!=='dodge'))return false;
    g.moveIntent=null;
    if(kind==='jump'?jump():dodge(dir))return true;
    const grace=kind==='jump'?.13:.12;
    const allowed=kind==='jump'||(!g.mounted&&g.dodgeCD<=grace);
    if(allowed&&(g.vy<0||g.dash>0||grounded()||kind==='dodge'&&!g.airDashUsed))g.moveIntent={kind,dir,left:grace};
    return false
  }
  function tryMove(dt){
    const q=g.moveIntent;
    if(!q)return;
    if((q.kind==='jump'?jump():dodge(q.dir))||(q.left-=dt)<=0)g.moveIntent=null
  }
  function playerHit(amount=1){
    if(g.mode!=='play')return;
    // Award one counter only when the dodge actually crossed a damage window.
    if(g.evade>0){
      g.evade=0;g.riposte=.65;g.motion.perfect=true;growth?.evade();emit('evade',g.x,g.dashDir)
    }
    if(g.guard>0)return;
    if(g.swing?.charging&&gear[g.swing.type].id==='bastion'&&!g.swing.blocked){
      g.swing.blocked=true;g.guard=.15;
      emit('aura',g.x,{id:'ward',dir:g.facing});emit('sound','evade');return
    }
    if(g.drop&&claims.shield())return;
    if(growth){amount=growth.block(amount);if(!amount)return}
    g.health=Math.max(0,g.health-amount);g.guard=(1+.15*(growth?.rank(8)||0))*(1+(g.bonuses.guard||0)/100);emit('health');emit('hit',g.x);
    growth?.checkHealing();
    if(!g.health){if(g.mine||g.woods)crossTrail(true);else if(g.drop)claims.fallen();else mode('dead')}
  }
  function experience(xp){
    const before=g.level;
    g.xp+=xp;
    while(g.level<g.cap&&g.xp>=xpCost(g.level)){g.xp-=xpCost(g.level);g.level++;g.points++}
    if(g.level===g.cap)g.xp=0;
    if(growth&&before<g.level){
      emit('aura',g.x,{id:'level'});emit('sound','rankup')
    }
    if(g.drop&&before<g.level)msg('Level '+g.level+'  ·  +'+(g.level-before)+
      (g.campaign&&!campaign.has(g,'mastery')?' point saved':' skill point'),1.8);
    return before===g.cap?0:xp
  }
  function towerLoot(p){
    const parts=[],names=[],picked=[];
    let coins=0;
    for(let i=g.piles.length-1;i>=0;i--){
      const pile=g.piles[i];
      if(pile!==p&&abs(pile.x-g.x)>40)continue;
      for(const item of pile.items){
        picked.push({...item,wx:pile.x,wy:0});
        if(item.kind==='gear'){
          if(growth.acquire(item.k,item.i))names.push(item.name);
          else coins+=8
        }
        if(item.kind==='material'){g.build.materials[item.i]+=item.n;parts.push([item.i,item.n])}
        if(item.kind==='coins')coins+=item.n;
        if(item.kind==='potion'){if(g.potions<5){g.potions++;names.push(item.name)}else coins+=8}
      }
      g.piles.splice(i,1)
    }
    g.coins+=coins;
    emit('pickup',picked);emit('loot',p.x,{coins,xp:0,parts});
    if(names.length){msg(names.join('  ·  '));emit('treasure')}
    emit('sound','harvest');progress();return true
  }
  function reward(e){
    if(g.trial)return;
    const parts=e.runner?[]:growth?.loot(e);
    if(g.drop){claims.reward(e,parts);return}
    let coins=e.boss?35+g.floor*2:6+Math.ceil(g.floor/4)+Math.floor(roll(0,4));
    const base=e.boss?45+2*g.floor:8+Math.ceil(g.floor*.7);
    const xp=growth?growth.boost(base):base;
    let item='',extra=-1,potion=false;
    if(e.boss){
      const i=g.floor/5-1,key=i+3;
      g.bossKills[i]++;
      if(roll()<.4||(!g.weapons.includes(key)&&g.bossKills[i]>=3)){
        if(g.weapons.includes(key))coins+=25;
        else if(growth)extra=key;
        else{g.weapons.push(key);item=gear[key].name}
      }
      emit('bossDown')
    }else if(roll()<.08){
      if(roll()<.30&&(!g.campaign||g.campaign.legacy||growth&&!parts.gear&&growth.horizon()>0)){
        const tiers=Math.ceil(g.floor/5);
        const i=Math.floor(roll(0,growth?Math.min(tiers,1+growth.horizon()):tiers));
        if(g.armors.includes(i))coins+=8;
        else if(growth)parts.gear=(parts.gear||[]).concat([[1,i]]);
        else{g.armors.push(i);item=armors[i].name}
      }else if(g.potions<5){if(growth)potion=true;else{g.potions++;item='Healing draught'}}
      else coins+=8
    }
    const before=g.level;experience(xp);
    if(growth){
      const items=[];
      if(extra>=0)items.push(fieldItem('gear','tower'+extra,1,0,extra));
      for(const [k,i] of parts.gear||[])items.push(fieldItem('gear','piece'+k+'-'+i,1,k,i));
      if(potion)items.push({...fieldItem('coins','coins'),kind:'potion',key:'potion',name:'Healing draught',k:4,i:0});
      for(const [i,n] of parts)items.push(fieldItem('material','mat'+i,n,3,i));
      items.push(fieldItem('coins','coins',growth.gold(coins)));
      for(const item of items)item.born=g.elapsed;
      // Tower finds have no pack footprint. Resolve even a distant poison
      // kill now, while the pickup animation can still fly from that foe.
      const pile={kind:'loot',x:e.x,y:0,items,text:items[0].name+'  +'+(items.length-1)};
      g.piles.push(pile);
      emit('essence',e.x,{n:0,xp:before===g.cap?0:xp,parts:[]});
      towerLoot(pile);
      if(before<g.level)msg('Level '+g.level+'  ·  +'+(g.level-before)+' skill point');
      return
    }
    g.coins+=coins;
    emit('loot',e.x,{coins,xp:before===g.cap?0:xp,item,parts});
    if(item||before<g.level){
      msg([item,before<g.level?'Level '+g.level+'  +'+(g.level-before)+(g.level-before===1?' point':' points'):''].filter(Boolean).join('   ·   '),3.5);
      emit('treasure')
    }
    progress()
  }
  function damage(e,amount,effect,stun,aerial=false){
    if(e.gone)return;
    if(e.signal&&effect?.dir)watchTactics.interrupt(g,e,emit);
    if(e.bond&&g.enemies.some(other=>other.id===e.bond&&!other.gone))amount=Math.max(1,Math.ceil(amount*.55));
    if(e.boss&&foundryTown()?.foundry.boon==='resonance')amount++;
    e.hp=Math.max(0,e.hp-amount);e.flash=.14;e.stagger=Math.max(e.stagger||0,e.boss?stun*.15:stun);
    if(effect?.dir)effect.defeated=e.hp===0&&!g.woods&&!g.mine?e:null;
    encounters.react(e,effect);
    emit('spark',e.x,effect);
    if(e.hp>0)return;
    e.gone=true;
    if(g.woods||g.mine)growth?.homePractice(e);
    if(g.mine){
      caveLife.fell(g,e,emit,progress);
      if(e.warden)mine.spoils(g,emit,progress);
      return
    }
    if(g.woods){mosslings.fell(g,e,emit,progress);return}
    g.banished++;
    growth?.defeat(e,e.poison>0||effect?.venom,aerial);
    if(e.lordSite&&g.drop?.raid?.town)royal.fall(g,e,emit);
    if(e.role)watchTactics.loss(g,e,emit);
    emit('banish',e.x,190,e,!!effect?.dir);
    if(g.floor)reward(e)
  }
  // A dash normally cuts a chain short. Only a connected strike can hand
  // momentum into one of the weapon's special follow-ups.
  function dashFollow(){
    const item=gear[g.equipped],i=g.combo;
    if(!item||i<0||!g.connected||item.moves[i].finish)return 0;
    const end=item.moves.length-1;
    switch(item.id){
      case 'spear':return end;
      case 'quickstep':return Math.min(end,i+2);
      case 'heartstring':return i===1?end:0;
      default:return 0
    }
  }
  function nextStage(item,dash){
    const last=item.moves.length-1;
    if(dash&&g.dashFollow)return g.dashFollow;
    if(g.combo<0||g.combo===last||g.rest>=comboWindow){
      return item.id==='gloaming'&&g.riposte>0?last:0
    }
    // Waiting past full recovery deliberately omits a setup motion. Merely
    // holding attack or buffering a click always takes the continuous path.
    if(pauseFinisher(item,g))return last;
    return g.combo+1
  }
  function airborneStrike(a){
    a.variant='air';
    const item=gear[a.type];
    if(!g.mounted&&item.id==='starfall'&&a.stage>0){
      a.stage=g.combo=item.moves.length-1;
      a.move=(a.dashOpener?item.dashMoves:item.moves)[a.stage]
    }
    a.aerial=g.mounted?'':a.type===0&&a.stage===1?'lift':
      a.type===1&&!a.move.sweep?'vault':a.type===2&&a.stage===0?'dive':''
  }
  function startStrike(face,previous=null){
    const type=g.equipped,item=gear[type],restBefore=g.rest;
    if(restBefore>=weaponReadyTime)emit('sound','kitReady',type,true);
    const dash=g.dashLink>0&&!g.mounted,stage=nextStage(item,dash);
    const m=dash?item.dashMoves[stage]:item.moves[stage];
    g.facing=face;g.buffer=0;g.combo=stage;g.rest=0;g.dashLink=0;g.dashFollow=0;g.connected=false;
    g.swing={type,stage,restBefore,move:m,dir:face,age:0,swish:false,released:false,aerial:'',
      hits:new Set(),beats:new Set(),recoil:0,flow:!!previous&&stage>0,
      fromAge:previous?.age,fromMove:previous?.move,fromDir:previous?.dir,
      charge:0,charging:false,dashOpener:dash,variant:dash?'dash':'normal'};
    if(!grounded())airborneStrike(g.swing)
  }
  // Hold through a heavy windup to build power. Letting go commits the
  // attack immediately at its current size. Charge lives on the swing only.
  function advanceWindup(a,dt,held){
    if(a.plunging)return;
    let step=dt*g.speed;
    const base=a.baseMove||a.move;
    if(base.charge&&!a.committed){
      const catchAt=base.windup*.55;
      if(a.age+step>=catchAt){
        step-=catchAt-a.age;a.age=catchAt;
        if(held){
          if(!a.baseMove){
            a.baseMove=base;
            a.move={...base,beats:base.beats?.map(h=>({...h}))};
            a.charging=true
          }
          const [time,bonus,front,back]=base.charge;
          const spent=Math.min(step,(1-a.charge)*time);
          a.charge=Math.min(1,a.charge+spent/time);step-=spent;
          const power=round(bonus*a.charge),m=a.move;
          m.damage=base.damage+power;
          m.reach=base.reach+front*a.charge;
          m.behind=base.behind+back*a.charge;
          if(m.beats){
            const original=base.beats.at(-1),zone=m.beats.at(-1);
            zone.damage=original.damage+power;
            zone.front=original.front+front*a.charge;
            zone.back=original.back+back*a.charge
          }
          if(gear[a.type].id==='eclipse'&&spent){
            // Pull in small steps so stagger, boss resistance and the
            // arena walls still apply during the windup.
            for(const e of g.enemies){
              const dx=e.x-g.x;
              if(!e.gone&&abs(dx)<176&&abs(dx)>20){
                const pull=Math.min(abs(dx)-20,spent*182)*(e.boss?.22:1);
                e.push=(e.push||0)-Math.sign(dx)*pull
              }
            }
          }
          if(a.charge<1-1e-8)return
        }
        a.committed=true;a.charging=false
      }
    }
    a.age+=step;
    // Hang on the strike frame until a real surface catches the blade. No
    // charge timer, damage or distant ground wave while above a platform.
    if(a.aerial==='dive'&&!a.released&&a.age>=base.windup-1e-8&&!grounded()){
      a.age=base.windup;a.plunging=true;g.motion.cut=false;ledgeGrace=0;
      g.vy=Math.min(-385,g.vy)
    }
  }
  function attack(dir=0){
    if(g.drop?.arrival>0||!gear[g.equipped]||g.mode!=='play'||!g.active)return false;
    const face=Math.sign(dir)||g.facing;
    if(g.dash){g.buffer=face;return false}
    const a=g.swing;
    if(a){
      // A pressed follow-up survives hit-stop. Repeated clicks never grow a
      // queue and a held button is consulted only when it can trigger a swing.
      if(a.move.finish ? a.move.cycle-a.age<=.18*g.speed : a.age>=.025*g.speed||a.released)g.buffer=face;
      return false
    }
    startStrike(face);return true
  }
  function attackStep(dir,previousAge){
    const a=g.swing;
    if(!a||dir!==a.dir||g.mounted||!grounded()||!a.move.stride)return 0;
    const {stride,windup,active}=a.move;
    const from=windup*.48,to=windup+Math.min(.085,active*.68);
    if(previousAge>=to)return 0;
    let step=stride*(smooth(from,to,a.age)-smooth(from,to,previousAge));
    // Only assist deliberate forward movement. Preserve the player's spacing
    // on a retreat and let the movement key itself decide whether to pass.
    for(const e of g.enemies){
      const gap=dir*(e.x-g.x);
      if(!e.gone&&gap>=0)step=Math.min(step,Math.max(0,gap-24))
    }
    return dir*step
  }
  // A jump clears short creatures but still intersects taller silhouettes.
  function overlaps(e,a,tip){
    if(e.king&&e.rise>g.lift+33)return false;
    const height=e.kind==='slime'?20+e.hop:e.boss?66:e.kind==='wisp'?39:e.kind==='wolf'?26:20;
    return g.lift<=height+(a.aerial==='lift'?8:tip&&a.aerial==='vault'?10:0)
  }
  // Weight belongs to a beat. Cutting through a crowd must never multiply
  // the pause. Keep short flurries legible even with attack-speed upgrades.
  function contactPause(a,zone,counter,tip,finishing){
    if(counter)return .083;
    const heavy=gear[a.type].family===2;
    const base=a.beats.size>1?.016:a.move.stop*(heavy?.94:.68);
    const weight=tip?.018:a.aerial==='dive'?.021:a.charge*.02;
    const accent=finishing?.014:zone.damage>=6?.006:0;
    return Math.min(.10,(base+weight+accent)/Math.sqrt(g.speed))
  }
  // Only the leading edge of a fresh swing cuts a bolt. The cut primes
  // the same counter as a close dodge, without making the keeper invincible.
  function cutSpell(a,zones,contact){
    if(a.cut||contact>.067||g.lift>18||!g.drop?.raid?.town||g.drop.raid.defense)return;
    for(const h of g.hazards){
      const d=(h.x-g.x)*a.dir;
      if(h.spent||h.age<0||!(h.v*a.dir<0)||d<0||!zones.some(z=>d<=z.front+h.r))continue;
      a.cut=h.spent=true;g.riposte=Math.max(g.riposte,.8);
      emit('spellcut',h.x,a.dir);return
    }
  }
  function breakRank(e){
    // A counter on a captain snaps the gold links. Finish any committed
    // rush, then give the player room to move through the broken formation.
    if(e.signal)watchTactics.interrupt(g,e,emit);
    e.broken=1.6;
    for(const other of g.enemies)if(other===e||other.bond===e.id){
      other.bond=0;other.cast=null;other.retort=false;
      other.cd=Math.max(other.cd,.85);other.rest=Math.max(other.rest,.65);
      emit('spark',other.x,'#ffe086')
    }
    emit('message','Formation broken',1.1)
  }
  function advanceCombat(dt){
    const a=g.swing;
    if(!a){
      if(g.rest<fullyStowed){
        if(g.rest<weaponReadyTime&&g.rest+dt>=weaponReadyTime-1e-8)emit('sound','kitReady',g.equipped,false);
        g.rest+=dt;
        if(abs(g.rest-weaponReadyTime)<1e-8)g.rest=weaponReadyTime;
        if(g.rest>=fullyStowed-1e-8)g.rest=fullyStowed
      }
      if(g.rest>=comboWindow)g.combo=-1;
      return
    }
    const m=a.move,item=gear[a.type];
    a.recoil=Math.max(0,a.recoil-dt/.09);
    const contact=a.age-m.windup;
    if(!a.swish&&!a.charging&&contact>=-.045){a.swish=true;emit('swish',gear[item.family].id,a.stage,a.type)}
    if(a.plunging)return;
    if(!a.released&&contact>=-1e-8){
      a.released=true;emit('attack',item.id,a.stage);
      if(a.type===2&&m.finish&&grounded()&&!g.stand){
        a.groundSlam=true;emit('quake',g.x+a.dir*43,a.dir)
      }
    }
    if(a.released&&contact<=m.active+1e-8){
      const zones=strikeZones(a,contact);
      cutSpell(a,zones,contact);
      if(g.mine)mine.strike(g,a,zones,emit,progress);
      if(g.woods)woodland.strike(g,a,zones,emit,progress);
      if(g.drop?.raid?.town?.lane==='forge'&&!g.drop.raid.defense)claims.world.strike(a,zones);
      if(g.drop?.node.side)claims.ring(a,zones);
      for(const zone of zones)for(const e of g.enemies){
        const d=(e.x-g.x)*a.dir,id=zone.id+':'+e.id;
        const tip=a.type===1&&!m.sweep&&d>=m.reach*spearPoint||a.type===18&&m.finish&&d>=60;
        if(e.gone||a.hits.has(id)||d< -zone.back||d>zone.front+(e.boss?13:0)||(!a.groundSlam&&zone.motion!=='meteor'&&!overlaps(e,a,tip)))continue;
        if((e.blocking||e.cover)&&watchTactics.catchHit(g,e,a,m,emit)){
          a.hits.add(id);continue
        }
        const first=!a.beats.has(zone.id),dir=d<0?-a.dir:a.dir;
        a.hits.add(id);a.beats.add(zone.id);g.connected=true;
        const counter=g.riposte>0;
        if(counter)g.riposte=0;
        if(counter&&e.captain&&g.drop?.raid?.town&&!g.drop.raid.defense)breakRank(e);
        let amount=counter?Math.ceil(zone.damage*1.5):zone.damage;
        const dive=a.aerial==='dive';
        // Only the extended tip can kick off a target. At most one rebound
        // per flight, even when skewering a line or attacking with haste.
        if(tip&&a.aerial==='vault'&&!grounded()&&!g.motion.kicked){
          a.vaulted=g.motion.kicked=true;g.motion.cut=false;
          g.v=-a.dir*158;g.vy=Math.max(128,g.vy)
        }
        e.push=dir*(zone.push+(tip?9:dive?12:0))*(e.boss?.22:1);
        // Foxglove consumes the poison before its finisher deals damage.
        const venom=e.poison>0;
        if(growth&&g.floor)amount=growth.contact(a,zone,e,amount,first,counter);
        else if(growth)amount+=growth.trainingBonus(a,zone,e);
        // One punish per opening, regardless of the weapon's hit count.
        if(e.lordSite&&e.exposed>0&&e.openHit){
          e.openHit=false;amount+=Math.max(2,Math.ceil(amount*.35));
          emit('spark',e.x,'#88ffda')
        }
        const final=m.finish&&zone.id===(m.beats?.length||1)-1;
        const tipCue=tip&&!a.tipped;
        if(tip)a.tipped=true;
        const effect={first,dir,counter,tip,tipCue,dive,venom,charge:a.charge,stage:a.stage,beat:zone.id,final,type:item.family,weapon:a.type,
          y:e.warden?184-e.rise:e.kind==='slime'?206-e.hop:e.boss?184:e.kind==='wisp'?193:204,defeated:null};
        damage(e,amount,effect,zone.stun+(tip?.105:dive?.09:0),a.variant==='air');
        if(first||counter){
          a.recoil=1;
          const pause=contactPause(a,zone,counter,tip,e.gone);
          g.hitStop=Math.max(1,round(pause/dt))*dt
        }
      }
    }
    if(a.age>=m.cycle-1e-8){g.swing=null;g.rest=0}
  }
  function steer(dt,dir,speed){
    const reverse=dir*g.v<0,air=!grounded();
    // Fast first step and braking on stone. A released stick in the air
    // coasts, but opposite input can always arrest a dash or vault.
    const rate=g.mounted?(dir?810:1150):
      air?(reverse?1590:!dir?620:abs(g.v)>abs(speed)?720:1050):
      reverse?2450:!dir?1830:abs(g.v)<44?1580:1110;
    const dv=rate*dt;
    g.v+=clamp(speed-g.v,-dv,dv)
  }
  function footing(road,dir){
    if(!road||!dir||g.stand||!grounded())return 1;
    // Average across a stride to avoid speed changes at individual pixels.
    // Releasing movement still stops on a hill. Leaps and dashes clear water.
    const slope=(road.at(g,g.x+dir*7)-road.at(g,g.x-dir*7))/14;
    return 1-clamp(.35*slope,-.11,.1)-.16*smooth(0,10,road.water(g,g.x))
  }
  function trailMotion(dt){
    const m=g.motion;
    const x=g.dash?g.dashDir:clamp(g.v/122,-1,1);
    const y=g.dash?0:clamp(g.vy/325,-1,1);
    m.tailX=lerp(m.tailX,x,1-Math.exp(-dt*(g.dash?27:11)));
    m.tailY=lerp(m.tailY,y,1-Math.exp(-dt*14))
  }
  function dashRemaining(u){
    // Preserve the exact burst distance and entry velocity. An air dash
    // eases into its exit velocity instead of stopping for the last frame.
    return 65*u*u+.24*g.motion.exit*u*(1-u)*(1-u)
  }
  function tick(dt,dir=0,fast=false,held=false,aim=0,jumpHeld=true,repeat=true){
    if(!g.active||g.mode!=='play')return;
    if(g.drop&&!claims.advance(dt))return;
    const town=foundryTown();
    if(town)carryLift();
    // The carriage is a moving floor. Jump or dodge to leave it early.
    const cast=town?.lane==='forge'&&town.foundry.cast;
    if(cast?.trip){
      const trip=cast.trip;
      trip.age+=dt;
      const x=lerp(trip.start,880,smooth(0,2.6,trip.age));
      cast.cart=x;
      if(!grounded()||g.dash)trip.left=true;
      if(!trip.left){g.x=x;g.v=0;dir=0}
      if(trip.age>=2.6)cast.trip=null
    }
    if(g.hitStop>0){g.hitStop=g.hitStop-dt<1e-8?0:g.hitStop-dt;return}
    ledgeGrace=Math.max(0,ledgeGrace-dt);
    g.guard=Math.max(0,g.guard-dt);
    g.evade=Math.max(0,g.evade-dt);
    g.riposte=Math.max(0,g.riposte-dt);
    g.dashLink=Math.max(0,g.dashLink-dt);
    g.dodgeCD=g.dodgeCD<=dt+1e-8?0:g.dodgeCD-dt;
    tryMove(dt);
    const half=g.drop?.node.half||303,raid=g.drop?.raid;
    const road=g.mine||g.woods?terrain:raid?.town?.lane==='street'&&!raid.defense&&typeof terrain!=='undefined'?terrain:null;
    const [min,max]=g.hall?[-185,185]:g.mine?[mine.west,mine.east]:g.woods?[woodland.west,woodland.east]:
      raid?.town&&!raid.defense?districts.limits(raid.town,g.drop.age):g.floor?[-half,half]:[g.campaign?.stage?-128:-95,1040];
    if(g.dash>0){
      // Keep lift and vertical velocity intact for the entire air dash.
      // Integrate the horizontal ease-out over time. A strike can take over
      // the last 80ms of the slide, after most of the distance is covered.
      // W and Space can arrive in a single simulation frame. Let the
      // takeoff leave the ground before suspending the arc.
      if(g.lift===g.stand&&g.vy>0)advanceJump(dt,jumpHeld);
      const before=g.dash/.24;
      g.dash=g.dash<=dt+1e-8?0:g.dash-dt;
      const linkAt=g.motion.perfect&&g.equipped===0?.12:.08;
      const linking=(held&&repeat||g.buffer)&&g.dash<=linkAt+1e-8;
      const after=linking?Math.min(before,linkAt/.24):g.dash/.24;
      const dx=g.dashDir*(dashRemaining(before)-dashRemaining(after)),from=g.x;
      moveKeeper(dx,min,max,town);
      if(road&&!grounded()&&g.x!==from)dashOver(road,from);
      if(abs(g.x-from-dx)>1e-6)g.motion.exit=0;
      if(linking)g.dash=0;
      if(!g.dash){
        g.dashLink=.14;
        if(g.motion.exit&&!grounded())g.v=g.dashDir*g.motion.exit;
        g.motion.exit=0;
        if(held&&repeat||g.buffer){
          attack((held&&aim)||g.buffer||dir||g.dashDir);
          if(g.swing)advanceWindup(g.swing,dt,held)
        }
      }
    }else{
      const a=g.swing;
      if((held&&repeat||g.buffer)&&(!a||a.spring||a.age>=a.move.link-1e-8)){
        startStrike((held&&Math.sign(aim))||g.buffer||dir||g.facing,a)
      }else if(!a&&dir&&(g.combo<0||g.rest>=.16))g.facing=dir;
      const heavy=g.swing&&gear[g.equipped].family===2;
      const weight=heavy?(g.mounted ? .72 : lerp(.76,1,smooth(0,.08,g.swing.age-g.swing.move.windup))):1;
      const speed=dir*(g.mounted?(fast?183:110):(fast?runSpeed:walkSpeed))*weight*(g.drop?.kit.swift?1.18:1)*(1+(g.bonuses.stride||0)/100);
      steer(dt,dir,speed*footing(road,dir));
      // Movement and contact share the same clock. A held windup cannot
      // spend its forward step repeatedly while the animation is paused.
      const prev=g.x,previousAge=g.swing?.age;
      if(g.swing)advanceWindup(g.swing,dt,held);
      moveKeeper(g.v*dt+attackStep(dir,previousAge),min,max,town);
      if(!grounded())advanceJump(dt,jumpHeld,road&&g.x!==prev?road.at(g,g.x)-road.at(g,prev):0);
      else{
        g.landing=Math.max(0,g.landing-dt);
        const dx=abs(g.x-prev),ratio=abs(g.v)/(g.mounted?183:runSpeed);
        const stride=g.mounted?lerp(38,70,smooth(.55,.92,ratio)):lerp(27,48,smooth(.52,.9,ratio));
        g.phase=(g.phase+tau+tau*(g.x-prev)/stride)%tau;foot+=dx/stride;
        if(foot>.49){foot-=.49;emit('step',g.x,Math.sign(g.v)||g.facing)}
      }
    }
    if(town&&districts.hazardHit(g)){
      playerHit(1);
      if(g.mode!=='play'||!g.drop)return
    }
    const shaft=town&&(town.lane==='spire'||town.lane==='vault');
    trailMotion(dt);
    followKeeper(g,dt,min,max,shaft||g.hall);
    g.elapsed+=dt;
    if(!g.floor){
      if(g.hallAge!=null&&(g.hallAge+=dt)>8)delete g.hallAge;
      if(g.wildFind)woodlandLoot.step(g,dt,emit);
      if(street)homeLife.clock(g,dt);
      else g.light=.08+.45*(1-Math.cos(g.elapsed*tau/g.duration))*.5
      if(g.campaign&&!g.campaign.legacy&&!g.campaign.returns)lastMorning.step(g,dt,emit,progress);
      if(g.woods||g.nests||g.campaign?.regrow)woodland.step(g,dt,emit);
      if(g.campaign?.mine)mine.step(g,dt,emit,progress);
    }
    if(growth&&g.floor)growth.advance(dt);
    advanceCombat(dt);
    for(let i=g.enemies.length-1;i>=0;i--)if(g.enemies[i].gone)g.enemies.splice(i,1);
    if(g.mine)caveLife.tick(g,dt,playerHit,emit);
    if(g.woods)mosslings.tick(g,dt,playerHit,emit);
    if(g.floor&&!g.cleared){
      if(g.enemies.length)encounters.tick(g,dt,playerHit,emit);
      else if(g.drop)claims.clear();
      else if(g.trial){g.cleared=true;g.hazards=[]}
      else{
        g.cleared=true;g.hazards=[];g.health=Math.min(g.max,g.health+1+Number(!!growth?.charm(2)));
        g.highest=Math.min(topFloor,Math.max(g.highest,g.floor+1));
        if(g.floor===topFloor)g.complete=true;
        emit('clear',g.floor);progress()
      }
    }
    if(g.drop)claims.sweep?.();
    if(g.floor&&g.armor===7)growth?.checkHealing()
  }
  restore(saved);
  return {state:g,descend,claims,growth,tick,begin,attack,mount,jump,dodge,pressMove,nearLodge,enter,leave,useHouse,storeChanged,houseStep,customize,equip,
    forging:()=>campaign.forging(g),forgeBlade,chartLight,
    buildHouse:()=>houseProjects.build(g,emit,progress),
    cycleBlade:()=>woodlandLoot.cycle(g,emit,progress,resetCombo),
    action,actionAt,interact,canPickup,pickup,close,reply,openQuests,inventory,switchWeapon,worn,wear,unwear,spend,stockTerms,buy,drink,startFloor,retryFloor,town,save}
}

