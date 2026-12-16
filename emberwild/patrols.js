'use strict';
// A post holds species and a location until its first appearance. After that
// the same actors sleep outside the camera, retaining health and their IDs.
function createPatrols(g,roll,growth,emit=()=>{}){
  const d=g.drop,raid=d.raid,index=raid.defense?0:raid.index;
  const names={
    gleaner:'Gate Guard',porter:'Ward Militia',miller:'Banner Knight',lockkeeper:'Bell Keeper',graftmother:'Marshal Orra',
    crab:'Gravecrab',owl:'Mire Owl',bell:'Lost Sexton',ray:'Ghostlight',ram:'Bog Ram',sluiceking:'The Hollow King',
    scarab:'Joined Husk',jackal:'Houndborn',glasswright:'Vitreous Singer',serpent:'Twinned Maw',drake:'Fleshwing',prismqueen:'Mother Many'
  };
  const formations=[
    ['porter','gleaner','porter gleaner','miller','porter lockkeeper','gleaner miller','graftmother'],
    ['crab','owl crab','bell','owl ray','ram crab','crab bell owl','sluiceking'],
    ['scarab jackal','glasswright jackal','drake scarab','serpent jackal','drake scarab glasswright','scarab serpent drake','prismqueen']
  ];
  const wall=clamp(raid.wall||0,0,3);
  const wave=raid.wave||1,tier=raid.defenseTier||0;
  const invasion=wave===1?['gleaner','porter']:wave===2?['miller','gleaner']:['miller','lockkeeper'];
  if((tier>0||wave>1)&&wall<2)invasion.push(wave===1?'miller':'porter');
  if(raid.hungry||tier===2&&wave===3&&wall===0)invasion.push(wave===1?'lockkeeper':'gleaner');
  const town=raid.defense?null:raid.town;
  if(town&&typeof tempest!=='undefined')tempest.muster(g,town);
  const shore=(raid.waveSide||1)*258;
  const posts=raid.defense?[{x:shore,foes:invasion}]:town?town.posts:
    [-1600,-1010,-270,360,970,1470,2000].map((x,i)=>({x,foes:formations[index][i].split(' ')}));
  // Consume the same single random value on any viewport. Widening the
  // window or revisiting a patrol cannot change future rolls for loot.
  const seed=1+floor(roll()*2147483646);
  g.tellGap=.35;g.cleared=!!raid.defeated;
  function spawn(post,i){
    // Plant in a scratch scene so neither the camera nor a neighbouring
    // encounter's projectiles and tells can be disturbed by a new patrol.
    const scene={x:-1,drop:{island:index,node:{region:index,half:250,foes:post.foes}}};
    const random=randomSeed((seed^(i+1)*0x7549af)||1);
    encounters.plant(scene,random);
    post.actors=scene.enemies;
    // Keep the original rank in place. The runner has the final ID but
    // starts out in front, leaving the strongest foe available to target.
    const flank=!!post.flank&&!post.second,rank=post.actors.length-Number(flank);
    for(const [j,e] of post.actors.entries()){
      e.id=8*i+j+1+(post.second?4:0)+(wave-1)*512;d.foeId=Math.max(d.foeId||0,e.id);
      e.name=names[e.species];e.raidIndex=index;e.site=raid.site;
      e.x=post.x+(j-(rank-1)/2)*(raid.defense?74:53);
      if(flank&&j===rank){
        e.runner=true;e.name=['Bell runner','Shoreling','Hatchling'][index];
        e.x=clamp(post.x-(rank-1)*26.5-(post.duty==='command'?199:41),post.min,post.max);
        e.wake=.39;e.cd=.64
      }
      e.facing=g.x<e.x?-1:1;
      if(raid.defense){
        // A better wall delays the landing and filters out a heavy raider.
        // Hungry guards leave more of the attack for the keeper to face.
        const power=1.36+.2*tier+.18*(wave-1)-.14*wall+(raid.hungry?.22:0);
        e.hp=e.max=Math.max(2,round(e.hp*power));
        e.speed*=1.28+.08*(wave-1)-.07*wall+(raid.hungry?.08:0);
        e.wake+=.14*wall;e.route=null
      }else{
        if(town){
          const level=town.size,elite=post.stage==='court'||post.key==='guard';
          e.post=i;
          e.sealWatch=!!post.seal;
          if(post.second){e.wake+=.58;e.cd+=.58}
          const strength=town.foundry?(e.boss?1.3:1.08):e.boss?[1.72,1.88,2.06][level]:[1.48,1.56,1.65][level];
          e.max=e.hp=e.runner?2+level:Math.max(2,round(e.hp*strength));
          e.speed*=[.94,1,1.07][level];
          if(e.boss){
            e.name=raid.lord;e.lordSite=raid.site;
            if(raid.site>3){e.step=2;e.regalia=raid.site}
            e.wake=Math.max(1.12,e.wake);e.route=null;
            growth?.scale(e);continue
          }
          if(j===0&&(elite&&level>0||post.second||post.duty==='command')){
            e.captain=true;e.name='Captain  ·  '+e.name;
            e.max=e.hp+=level*2;e.elite=true
          }
          if(town.highWatch)e.hp=e.max=Math.ceil(e.max*1.15);
          watchTactics.assign(town,post,e,j)
        }
        if(!e.route)e.route={home:e.x,dir:-1,wait:0,notice:194};
        else e.route.home=e.x
        if(post.alerted)e.route=null;
        if(e.route&&e.runner)e.route.notice=197;
        if(e.route&&town&&post.key)e.route.notice=216
      }
      growth?.scale(e)
    }
  }
  const fallen=e=>e.gone;
  function reinforce(p){
    // Calls add one ordinary guard in the unused fourth slot of this rank.
    // A summoned guard belongs to the post even if the player changes roads.
    p.request=false;
    const i=posts.indexOf(p),species=['porter','crab','scarab'][index];
    const scene={x:-1,drop:{island:index,node:{region:index,half:250,foes:[species]}}};
    encounters.plant(scene,randomSeed((seed^(i+1)*0x31a28d)||1));
    const e=scene.enemies[0];
    e.post=i;e.id=8*i+4+(p.second?4:0);d.foeId=Math.max(d.foeId,e.id);
    e.role='recruit';e.raidIndex=index;e.site=raid.site;e.name=names[species];
    e.x=clamp(p.x+(g.x<p.x?1:-1)*109,p.min,p.max);
    e.facing=Math.sign(g.x-e.x)||-1;e.route=null;e.wake=1.15;e.cd=1.44;
    if(town.highWatch)e.hp=e.max=Math.ceil(e.max*1.15);
    e.reinforcement=true;e.signalSpent=true;
    p.foes.push(species);p.actors.push(e);growth?.scale(e);
    emit('sound','watchAnswer',e.x);emit('message','A reserve answers',1.35)
  }
  function settle(){
    for(const post of posts){
      if(post.request)reinforce(post);
      if(post.done||!post.actors||!post.actors.every(fallen))continue;
      if(post.seal&&!post.second&&town.seals<town.required){
        // Once the scouts fall, the local captain leads a counterattack.
        // Return via another road and the same survivors are still here.
        post.second=true;post.foes=post.reserve;post.actors=null;
        emit('message','The watch captain answers',1.35);emit('sound','bell');continue
      }
      post.done=true;
      if(post.seal&&town.seals<town.required){
        town.seals++;emit('sound','crystal');
        emit('message','Watch seal  ·  '+town.seals+' / '+town.required+(town.seals!==town.required?'':town.expedition?.stage<2?'  ·  '+expeditions.hint(town):'  ·  Keep exposed'),2.7)
      }
      if(raid.defense||post.actors[0].boss){
        raid.defeated=true;g.cleared=true;
        g.hazards.length=g.enemies.length=0;
        return true
      }
      if((!town||post.second)&&g.health>0&&g.health<g.max){
        g.health=Math.min(g.max,g.health+1);emit('health')
      }
    }
    return false
  }
  function clear(){
    if(!g.enemies.length)g.hazards.length=0;
    // Between posts the active list is often empty without a single kill.
    return !raid.defeated&&settle()
  }
  function update(){
    if(raid.defeated||settle())return;
    const view=typeof W==='number'?W*.5:267,range=Math.max(225,view+55);
    for(let j=g.enemies.length-1;j>=0;j--){
      const e=g.enemies[j];
      if(e.gone){g.enemies.splice(j,1);continue}
      if(raid.defense||(!town||districts.ready(town,posts[e.post])&&!districts.occluded(town,g.x,e.x))&&(e.boss&&town||abs(g.x-e.x)<=range+45))continue;
      e.cast=e.dash=e.reaction=e.signal=null;e.attack=e.push=e.flash=e.cover=0;e.blocking=false;
      g.enemies.splice(j,1)
    }
    for(let i=0;i<posts.length;i++){
      const post=posts[i];
      if(post.done||town&&!districts.ready(town,post))continue;
      const royal=town&&post.stage==='lord';
      if(!post.actors){
        if(!raid.defense&&!royal&&abs(post.x-g.x)>range+55)continue;
        spawn(post,i)
      }
      for(const e of post.actors){
        if(e.gone||(!raid.defense&&!royal&&abs(e.x-g.x)>range)||town&&districts.occluded(town,g.x,e.x))continue;
        if(g.enemies.includes(e))continue;
        // Streaming and road changes both detach the active group. A
        // returning runner should never resume a charge at an old target.
        if(e.flanking){e.flanking=false;e.crossed=true}
        e.reaction=e.signal=null;e.flash=e.cover=0;e.blocking=false;
        e.wake=Math.max(e.wake,.36);e.cd=Math.max(e.cd,.45);
        if(e.boss)g.enemies.unshift(e);else g.enemies.push(e)
      }
    }
    if(town){
      watchTactics.form(g,town);
      // Standard bearers keep their own formation protected until broken.
      for(const e of g.enemies){
        const leader=posts[e.post].actors[0];
        e.bond=leader!==e&&leader.captain&&!leader.broken&&!leader.gone&&abs(e.x-leader.x)<=136&&g.enemies.includes(leader)?leader.id:0
      }
    }
    for(let j=g.hazards.length-1;j>=0;j--){
      const h=g.hazards[j];
      if(!g.enemies.some(e=>e.id===h.owner))g.hazards.splice(j,1)
    }
  }
  function remaining(){
    if(raid.defeated)return 0;
    let n=0;
    for(const post of posts){
      if(post.done||post.skipped||post.stage==='alarm'&&!town?.rang)continue;
      if(!post.actors)n+=post.foes.length;
      else for(const e of post.actors)if(!e.gone)n++
    }
    return n
  }
  return {update,clear,remaining}
}

// A fast, harmless pass through the front line. A runner can be intercepted
// in transit. It must stop and telegraph an ordinary strike on the far side.
function crossFlank(g,e,dt,lo,hi){
  if(e.crossed)return false;
  if(e.stagger>0||e.retort||e.root>0||e.step){
    e.crossed=true;e.flanking=false;return false
  }
  if(!e.flanking){
    if(abs(g.x-e.x)>94)return false;
    const dir=Math.sign(g.x-e.x)||e.facing;
    const goal=clamp(g.x+dir*41,lo,hi);
    if((goal-g.x)*dir<26)return false;
    e.flankX=goal;e.flanking=true
  }
  // The intended landing is fixed on the first beat, even if the player
  // turns, jumps or dashes. Do not chase a moving target through a wall.
  const dx=e.flankX-e.x,step=150*dt;
  e.facing=Math.sign(dx)||e.facing;e.moving=true;
  e.x+=clamp(dx,-step,step);
  if(abs(dx)<=step){
    e.flanking=false;e.crossed=true;e.facing=Math.sign(g.x-e.x)||e.facing;
    e.cd=Math.max(e.cd,.18)
  }
  return true
}

// On a raid, a post is also a squad. The keeper can read an order while it
// forms and change the outcome before the call completes. No choices here
// consume the combat or loot RNG, including when a patrol is streamed twice.
const watchTactics=(()=>{
  const crest='#83ffed',gold='#ffda74';
  const bossesOrGone=e=>e.boss||e.gone;
  function assign(t,p,e,j){
    const n=p.foes.length-Number(!!p.flank);
    const pair=p.screened&&!p.second||p.duty==='screen'||p.key==='casters'||p.key==='ward0'&&t.foundry||
      !p.key&&!p.seal&&n>=2&&p.stage==='road'&&(p.foes[1]==='bell'||p.foes[1]==='glasswright'||p.foes[1]==='lockkeeper');
    if(e.runner)e.role='runner';
    else if(e.captain)e.role='captain';
    else if(p.second)e.role='recruit';
    else if(pair)e.role=j?'ranged':'shield';
    else if(j===0&&p.seal&&!p.key)e.role='scout';
    else if(j===0&&['keepers','guard','vault','drain','winch','cage'].includes(p.key))e.role='guardian';
    else if(j===0&&(p.flank||p.key==='ward1')||j===1&&p.seal)e.role='fanatic';
    else if((j===0&&e.kind==='moss'&&!p.key)||j>0&&p.stage==='court')e.role='recruit';
    else e.role='veteran';
    if(e.role==='guardian')e.anchor=e.x;
    if(e.role==='ranged')e.rank=j;
    if(e.role==='shield'){e.faceLock=e.facing;e.turn=0}
  }
  function form(g,t){
    for(const e of g.enemies){e.cover=0;e.blocking=false}
    for(const e of g.enemies){
      if(e.role!=='shield'||e.gone||e.broken||e.dash||e.cast||e.stagger>0||e.wake>0)continue;
      const p=t.posts[e.post];
      for(const ally of p.actors){
        if(ally.role!=='ranged'||ally.gone||!g.enemies.includes(ally))continue;
        const gap=(e.x-ally.x)*e.faceLock;
        e.blocking=true;
        if(gap>4&&gap<=133&&(g.x-e.x)*e.faceLock>=0)ally.cover=e.id
      }
    }
  }
  function cancel(e){
    e.signal=null;e.signalSpent=true;e.retort=false;
    e.cd=Math.max(e.cd,.84);e.rest=Math.max(e.rest,.58)
  }
  function interrupt(g,e,emit){
    if(!e.signal)return;
    cancel(e);e.broken=Math.max(e.broken||0,1.45);
    emit('sound','rankBreak',e.x);emit('spark',e.x,gold);
    emit('message',e.role==='scout'?'Horn silenced':'Rally cut short',1.2)
  }
  function loss(g,e,emit){
    const t=g.drop.raid.town,p=t.posts[e.post];
    for(const other of g.enemies){
      if(bossesOrGone(other)||other.post!==e.post&&
        !(p.duty&&t.posts[other.post].duty)&&abs(other.x-e.x)>119)continue;
      if(other.cover===e.id)other.cover=0;
      if(other.role==='recruit'&&!other.fled){
        other.panic=.94;other.fled=true;other.retort=false;
        if(!other.cast?.braced)other.cast=null
      }
      if(other.role==='fanatic'){
        other.fury=4;other.cd=Math.min(other.cd,.24);
        emit('spark',other.x,'#ff8b56')
      }
    }
  }
  function catchHit(g,e,a,m,emit){
    const shield=e.blocking?e:g.enemies.find(s=>s.id===e.cover);
    if(!shield?.blocking||shield.gone||shield.broken)return false;
    const rear=(g.x-shield.x)*shield.faceLock<0;
    const pierce=g.riposte>0||m.finish||a.aerial==='dive'||a.groundSlam||a.charge>0;
    if(shield===e&&(rear||pierce||shield.dent)){
      shield.blocking=false;shield.dent=false;shield.broken=1.65;
      shield.cd=Math.max(shield.cd,.47);
      for(const other of g.enemies)if(other.cover===shield.id)other.cover=0;
      emit('sound','rankBreak',shield.x);emit('spark',shield.x,crest);
      return false
    }
    if(rear||pierce)return false;
    // A wide swing can intersect both ranks. Spend one guard impact per
    // beat, and never award a hit, health steal or kill behind intact cover.
    if(shield===e){
      shield.dent=true;
      emit('spark',shield.x+shield.faceLock*9,crest);emit('sound','shieldCatch',shield.x);
      g.hitStop=Math.max(g.hitStop,.045)
    }
    return true
  }
  function answer(g,e,emit){
    const t=g.drop.raid.town,p=t.posts[e.post],horn=e.role==='scout';
    cancel(e);
    if(horn){
      let nearest,range=840;
      for(const q of t.posts){
        const dx=abs(q.x-p.x);
        if(q===p||q.stage!=='road'||q.done||q.skipped||q.alerted||q.lane!==t.lane||
          dx>=range||districts.occluded(t,e.x,q.x))continue;
        if(q.actors?.every(ally=>ally.gone||!ally.route))continue;
        nearest=q;range=dx
      }
      if(nearest){
        nearest.alerted=true;
        for(const ally of nearest.actors||[])ally.route=null
      }
      emit('message',nearest?'The next patrol heard the horn':'The watch is ready',1.65);
      emit('sound','watchAnswer',e.x)
    }else{
      if(p.duty==='command'&&!t.silenced&&!p.called){
        p.called=p.request=true
      }else{
        emit('message',t.silenced?'Rally  ·  No reserves':'The watch rallies',1.5);
        emit('sound','watchAnswer',e.x)
      }
    }
    for(const ally of g.enemies){
      if(bossesOrGone(ally)||abs(ally.x-e.x)>220)continue;
      ally.route=null;ally.panic=0;ally.rally=horn?2.1:3.35;
      if(!ally.cast&&!ally.dash)ally.cd=Math.min(ally.cd,.46);
      emit('spark',ally.x,gold)
    }
  }
  function move(e,target,dt,mult,lo,hi){
    if(e.root>0)return;
    const step=dt*e.speed*mult,old=e.x;
    e.x=clamp(old+clamp(target-old,-step,step),lo,hi);e.moving=abs(e.x-old)>.01
  }
  function progress(g,e,dt,lo,hi,emit){
    if(e.fury>0)e.fury=Math.max(0,e.fury-dt);
    if(e.rally>0)e.rally=Math.max(0,e.rally-dt);
    if(e.hold>0)e.hold=Math.max(0,e.hold-dt);
    if(e.signal){
      if(e.stagger>0||e.broken){interrupt(g,e,emit);return true}
      e.signal.left-=dt;
      if(e.signal.left<=0)answer(g,e,emit);
      return true
    }
    if(e.cast||e.dash||e.wake>0)return false;
    if(e.panic>0){
      e.panic=Math.max(0,e.panic-dt);
      e.facing=Math.sign(g.x-e.x)||e.facing;
      if(!e.stagger)move(e,e.x-85*e.facing,dt,1.46,lo,hi);
      return true
    }
    if(e.hold>0&&!e.stagger)return true;
    if(e.role==='guardian'&&abs(g.x-e.anchor)>116){
      e.facing=Math.sign(g.x-e.x)||e.facing;
      if(!e.stagger)move(e,e.anchor,dt,1.25,lo,hi);
      return true
    }
    return false
  }
  function act(g,e,d,dt,lo,hi,emit){
    const t=g.drop.raid.town,p=t.posts[e.post];
    if(e.role==='recruit'&&!e.hesitated&&e.hp===e.max){
      e.hesitated=true;e.hold=.45;return true
    }
    if(e.role==='shield'&&!e.broken){
      if(e.facing!==e.faceLock){
        e.turn+=dt;
        if(e.turn<.53){e.facing=e.faceLock;return true}
        e.turn=0;e.faceLock=e.facing
      }else e.turn=0;
      if(e.blocking&&d>40&&p.actors.some(a=>a.cover===e.id)){
        // Advance in step. The shield sets the pace and the rear rank
        // closes the gap. Neither chases a moving offset on the other.
        for(const ally of g.enemies)if(ally.cover===e.id||
          p.duty==='screen'&&t.posts[ally.post].duty==='command')ally.route=null;
        move(e,g.x-52*e.faceLock,dt,.72,lo,hi);
        return true
      }
    }
    const scout=e.role==='scout';
    const reach=typeof W==='number'?Math.max(53,Math.min(135,W*.5-23)):135;
    if((scout||e.captain)&&!e.signalSpent&&!e.broken&&!e.stagger){
      // A solo watch captain never conjures a new squad. Only the paired
      // command post can call a reserve, and the roof bell can deny it.
      const support=p.duty==='command'||p.actors.some(a=>a!==e&&!a.gone&&g.enemies.includes(a)&&abs(a.x-e.x)<=220);
      if(!scout&&!support)return false;
      if(d>reach){
        if(g.x<lo-reach||g.x>hi+reach)return false;
        move(e,g.x,dt,1.25,lo,hi);
        return true
      }
      const time=scout?1.45:1.72;
      e.signal={kind:scout?'scout':'rally',time,left:time};
      emit('sound',scout?'watchCall':'rally',e.x);
      return true
    }
    return false
  }
  function position(g,e,dt,lo,hi){
    if(e.role!=='ranged')return false;
    const s=g.drop.raid.town.posts[e.post].actors[0];
    if(s.gone||s.broken||!s.blocking)return false;
    const x=s.x-s.faceLock*(37+(e.rank-1)*44);
    move(e,x,dt,.84,lo,hi);return true
  }
  // Reuse the existing objective line only during an interrupt window.
  function cue(g){
    const caller=g.enemies.find(e=>e.signal&&!e.gone);
    if(!caller)return '';
    if(caller.role==='scout')return 'Stop the horn';
    const t=g.drop.raid.town;
    return !t.silenced&&t.posts[caller.post].duty==='command'?'Stop the reinforcements':'Break the rally'
  }
  return {assign,form,loss,interrupt,catchHit,progress,act,position,cue}
})();
