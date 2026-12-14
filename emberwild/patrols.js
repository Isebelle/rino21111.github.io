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
    for(const [j,e] of post.actors.entries()){
      e.id=8*i+j+1+(post.second?4:0)+(wave-1)*512;d.foeId=Math.max(d.foeId||0,e.id);
      e.name=names[e.species];e.raidIndex=index;
      e.x=post.x+(j-(post.actors.length-1)/2)*(raid.defense?74:53);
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
          const strength=e.boss?[1.72,1.88,2.06][level]:[1.48,1.56,1.65][level];
          e.max=e.hp=Math.max(2,round(e.hp*strength));
          e.speed*=[.94,1,1.07][level];
          if(e.boss){
            e.name=raid.lord;
            if(raid.site>3){e.step=2;e.regalia=raid.site}
            e.wake=Math.max(1.12,e.wake);e.route=null;
            growth?.scale(e);continue
          }
          if(j===0&&(elite&&level>0||post.second)){
            e.captain=true;e.name='Captain  ·  '+e.name;
            e.max=e.hp+=level*2;e.elite=true
          }
        }
        if(!e.route)e.route={home:e.x,dir:-1,wait:0,notice:194};
        else e.route.home=e.x
        if(town&&post.key)e.route.notice=216
      }
      growth?.scale(e)
    }
  }
  const fallen=e=>e.gone;
  function settle(){
    for(const post of posts){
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
        emit('message','Watch seal  ·  '+town.seals+' / '+town.required+(town.seals===town.required?'  ·  Keep exposed':''),2.7)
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
      if(raid.defense||(!town||districts.ready(town,posts[e.post]))&&(e.boss&&town||abs(g.x-e.x)<=range+45))continue;
      e.cast=e.dash=null;e.attack=e.push=0;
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
        if(e.gone||(!raid.defense&&!royal&&abs(e.x-g.x)>range))continue;
        if(g.enemies.includes(e))continue;
        e.wake=Math.max(e.wake,.36);e.cd=Math.max(e.cd,.45);
        if(e.boss)g.enemies.unshift(e);else g.enemies.push(e)
      }
    }
    if(town){
      // Standard bearers keep their own formation protected until broken.
      for(const e of g.enemies){
        const leader=posts[e.post].actors[0];
        e.bond=leader!==e&&leader.captain&&!leader.gone&&abs(e.x-leader.x)<=136&&g.enemies.includes(leader)?leader.id:0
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
      if(post.skipped||post.stage==='alarm'&&!town?.rang)continue;
      if(!post.actors)n+=post.foes.length;
      else for(const e of post.actors)if(!e.gone)n++
    }
    return n
  }
  return {update,clear,remaining}
}
