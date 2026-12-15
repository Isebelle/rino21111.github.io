'use strict';
// A scene is a presentation layer over an already committed game state.
// Skipping, losing focus or resizing can never repeat a claim or give loot.
function createJourney(reduced,save,touch){
  const frame=$('cinema'),captions=$('subtitles'),skip=$('skipFilm'),lesson=$('lesson');
  let film=null,fresh=false,enabled=true,seen=new Set(),tip=null,cooldown=0;
  const contents=['walk','climb','weapon','leave','road','mount','dock','inventory','fight',
    'dash','jump','seam','loot','pack','escape','chart','level','return','weaponShop','key',
    'raid','stores','hearth','blimp'];
  const welcome=['The Blacksmith lights the forge.','The Armory opens its doors.','The General Store welcomes you home.'];
  const cues=[[3.2,'crumble'],[6,'echo'],[11,'extract'],[14,'dawn']];
  function reset(g,saved){
    film=null;frame.hidden=true;hideTip();
    fresh=g.mode==='create';
    const record=fresh?null:saved?.guide;
    enabled=fresh||record?.enabled===true;
    seen=new Set(Array.isArray(record?.seen)?record.seen.filter(v=>contents.includes(v)):[])
  }
  function start(g,time,id,done){
    hideTip();
    const intro=id<0,span=intro?prologue.duration:rebuilding.duration;
    const lines=intro?prologue.lines:[
      [.35,span*.295,treasures[islands[id].key]],
      [span*.745,span,welcome[id]]
    ];
    film={g,id,time,done,span,elapsed:0,lines,frame:-1,
      sounds:intro?cues:[[span*.25,'build'],[span*.55,'wood'],[span*.76,id===1?'bell':'crystal']]};
    frame.hidden=false;frame.setAttribute('aria-label',intro?'Prologue':islands[id].vendor+' restored');
    skip.focus({preventScroll:true});paint(0)
  }
  function finish(){
    if(!film)return;
    const done=film.done;film=null;frame.hidden=true;captions.textContent='';skip.blur();done()
  }
  skip.onclick=finish;
  function paint(dt){
    const f=film,prev=f.elapsed;
    f.elapsed+=dt;
    const now=f.elapsed;
    for(const [at,name] of f.sounds)if(prev<at&&now>=at)audioEngine.play(name);
    if(now>=f.span){finish();return}
    const stamp=floor(now*30);
    if(f.frame===stamp&&f.w===W&&f.h===H)return;
    f.frame=stamp;f.w=W;f.h=H;
    c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';
    if(f.id<0){
      const clock=reduced.matches?(now<5.3?2:now<10.3?7.8:13.4):now;
      prologue.draw(c,W,H,clock,f.g.look)
    }else rebuilding.draw(c,f.g,f.time,f.id,now/f.span,reduced.matches);
    c.restore();
    const line=f.lines.find(([from,to])=>now>=from&&now<to);
    const caption=line?.[2]||'';
    if(captions.textContent!==caption)captions.textContent=caption;
    captions.style.opacity=!line?0:reduced.matches?1:Math.min(smooth(line[0],line[0]+.32,now),smooth(line[1],line[1]-.32,now))
  }
  function hideTip(){
    if(tip?.age>.6)seen.add(tip.id);
    lesson.hidden=true;tip=null;cooldown=0
  }
  function toggle(){
    enabled=!enabled;hideTip();
    if(enabled)seen.clear();
    save()
  }
  $('endHints').onclick=toggle;

  // Each lesson is linked to a place or action. A short hold is enough to
  // read it, and returning later does not bring completed lessons back.
  function suggestion(g,near){
    const p=g.lodge,d=g.drop;
    if(g.mode==='lodge'){
      if(g.equipped>=0)return !g.rooms&&['leave','E','Use the door on the left.','Use','Leave through the door on the left.'];
      if(p.climbing)return null;
      if(p.floor===lodgePlan.loft){
        if(p.x>=338)return ['climb','S','Hold at the ladder to climb down.','Down','Hold at the ladder to descend.'];
        return ['walk','A / D','Walk right to the ladder.','Walk','Hold the right arrow to reach the ladder.']
      }
      return ['weapon','E','Stand by a weapon to choose it.','Use','Stand by a weapon to choose it.']
    }
    if(g.mode!=='play'||d?.arrival>0)return null;
    if(!g.floor){
      if(near?.kind==='shop'&&near.i===0)return ['weaponShop','E','The Blacksmith enhances your gear.','Use'];
      if(near?.kind==='dock')return ['dock','E','The chart is inside, on the right.','Use'];
      if(near?.kind==='talk')return ['people','E','Talk to a neighbor. Their needs change with the town.','Use'];
      if(g.haven.claims&&g.x>745&&!seen.has('return'))return ['return','M','Select Sanctuary to build defenses with wood.','Map'];
      if(g.x<180&&!g.haven.attempts)return ['road','M','Chart a flight or walk right to the Sky dock.','Map','Choose an island for the blimp.'];
      if(g.x>=180&&g.x<500&&!g.mounted&&!g.haven.attempts)return ['mount','R','Call your horse for the road.','Mount'];
      if(g.x>=500&&g.x<884)return ['inventory','I','Equip gear before you leave.','Bag'];
      return null
    }
    if(d?.raid){
      const a=d.raid;
      if(a.defense)return null;
      if(a.drained&&near?.kind==='exit')return ['blimp','E','Bring the hold and your pack home.','Use'];
      if(a.defeated&&!a.drained&&near?.kind!=='loot')return ['hearth','E','Take the fire at the castle hearth.','Use'];
      if(a.town?.foundry&&abs(g.x-a.town.landing)<115&&!seen.has('raid'))return ['raid','V','Mark a waylamp or a gold patrol.','Raid map'];
      if(a.town&&abs(g.x-a.town.landing)<115&&!seen.has('raid'))return ['raid','V','Defeat gold-marked patrols for watch seals.','Raid map','Gold marks show which patrols hold seals.']
    }
    if(near?.kind==='loot'){
      if(d&&near.items.some(a=>a.key===islands[d.island].key))return ['key','Z','Pack the relic and extract to restore the shop.','Use'];
      return ['loot','Z','Hold to gather nearby drops.','Use','Hold near fallen loot to collect it.']
    }
    if(!d?.raid&&near?.kind==='exit'&&!near.locked&&d?.pack.used)return ['escape','E','Extract here to keep your haul.','Use'];
    if(near?.kind==='cache'&&!seen.has('seam'))return ['seam','E','Harvest Cinders, the fuel that keeps our home aloft.','Use'];
    if(d&&!g.lift&&!seen.has('jump')&&d.node.platforms.some(([x,y,w])=>y<=46&&abs(g.x-x)<w/2+45))
      return ['jump','W / S','Hold W for high ledges. Tap for a hop. S drops through.','Jump','Hold to reach ledges. Tap for a short hop.'];
    if(!g.cleared){
      if(!seen.has('fight'))return ['fight','Click / J','Aim with the mouse. Hold to chain attacks.','Attack','Hold to chain attacks.'];
      if(!seen.has('dash'))return ['dash','Space','Dash through a glowing attack, even in midair.','Dodge','Evade glowing attacks, even in midair.']
    }
    if(d?.pack.used&&!near&&!seen.has('pack'))return ['pack','Z','Tap to open or close your backpack.','Use','Open your backpack to rearrange items.'];
    if(g.cleared&&g.points&&!seen.has('level'))return ['level','K','Choose a talent in Mastery.','Mastery'];
    if(d&&!d.raid&&g.cleared)return ['chart','V','Find a skiff on the chart before stability runs out.','Skiff','Leave by skiff before stability runs out.'];
    return null
  }
  function hints(g,dt,near){
    if(!enabled||film)return;
    cooldown=Math.max(0,cooldown-dt);
    const offer=suggestion(g,near);
    if(tip){
      tip.age+=dt;
      // End indoor instructions at the moment the player acts on them.
      const moved=tip.id!==offer?.[0];
      if(moved&&(g.mode==='lodge'||['seam','loot','key','escape','dock','stores','hearth','blimp'].includes(offer?.[0])||tip.age>1.8)){
        hideTip();cooldown=.15
      }else if(tip.age>=5){
        hideTip();cooldown=.55
      }
    }
    if(!tip&&!cooldown&&offer&&!seen.has(offer[0])){
      const [id,key,line,touchKey,touchLine]=offer,mobile=touch();
      $('lessonAction').textContent=mobile&&touchKey||key;
      $('lessonText').textContent=mobile&&touchLine||line;
      tip={id,age:0};lesson.hidden=false
    }
    if(tip)lesson.style.opacity=reduced.matches?1:Math.min(smooth(0,.24,tip.age),smooth(5,4.47,tip.age))
  }
  return {
    reset,start,paint,finish,hints,hideTip,toggle,
    opening(){if(!fresh)return false;fresh=false;return true},
    get playing(){return !!film},get enabled(){return enabled},
    record:()=>({enabled,seen:tip?.age>.6?[...seen,tip.id]:[...seen]})
  }
}

// Play real inputs against a practice bell. This run has no campaign,
// persistence or sound, and receives no references to the player's state.
function techniqueStudy(weapon){
  const length=weapon===2?132:79;
  let run,frame,hit;
  function reset(){
    frame=0;hit=-100;
    run=newRun(391,event=>{if(event==='spark')hit=frame});
    const bell={id:1,kind:'moss',hp:99,max:99,stagger:0,x:69+[46,87,58][weapon]};
    Object.assign(run.state,{mode:'play',active:true,equipped:weapon,x:69,enemies:[bell]})
  }
  return (elapsed,still)=>{
    const goal=still?[21,21,43][weapon]:floor(elapsed*32)%length;
    if(!run||goal<frame)reset();
    while(frame<goal){
      frame++;
      const g=run.state;
      if(weapon===0&&g.connected&&g.swing?.stage===0&&g.lift===0)run.jump();
      if(weapon!==0&&frame===12)run.jump();
      const hold=weapon===0?frame>=12&&frame<21:weapon===2&&frame>=26&&frame<103;
      if(weapon===1&&frame===12)run.attack(1);
      run.tick(1/60,0,false,hold,1,weapon===2)
    }
    return {actor:run.state,time:frame/60,since:(frame-hit)/60}
  }
}

function drawStudy(z,base,keeper,{actor:p,time:t,since}){
  const x=round(p.x),bell=p.enemies[0].x,y=122,color=gear[p.equipped].tint;
  const ring=1-smooth(0,.33,since),sway=round(6*ring*sin(35*since));
  glow(z,107,86,104,color,.18,70);
  z.drawImage(base,-4,y-74);z.drawImage(base,65,y-74);
  // A small brass bell on a fork of dark timber. Its swing marks the hit.
  const post=bell+11;
  rect(z,'#291d30',post-3,y-42,7,43);rect(z,'#8a4b3b',post-2,y-41,4,40);
  rect(z,'#d38b4e',post-2,y-40,1,38);
  line(z,'#603c40',post,y-28,bell-1,y-39,4);
  rect(z,'#2b1f31',bell-7,y-43,25,7);rect(z,'#a35b3d',bell-6,y-42,23,4);
  rect(z,'#f4ba68',bell-6,y-42,23);
  for(const d of [-3,1,4])rect(z,'#efd48d',post-3,y-9+d,7);
  const b=bell+sway;
  line(z,'#f5b451',bell,y-37,b,y-25,2);
  oval(z,'#ffbc57',b,y-10,2,3);
  oval(z,'#4d2737',b,y-21,7,7);oval(z,'#cd7837',b,y-21,6,6);
  rect(z,'#b45431',b-6,y-21,13,9);rect(z,'#ffc154',b-5,y-23,6,10);
  rect(z,'#fff1a4',b-4,y-23,2,8);rect(z,'#ffdc6c',b-8,y-14,17,3);
  if(p.swing?.groundSlam){
    z.save();z.translate(x,y-1);arms.quake(z,p.swing.age-p.swing.move.windup,p.swing.move.reach,0);z.restore()
  }
  oval(z,'#20172c99',x,y-1,13-round(p.lift*.09),2);
  drawHero(z,x,y-round(p.lift),t,p.phase,abs(p.v)/runSpeed,1,keeper.look,
    keeperLean(p,1),p.equipped,arms.pose(p),{...p,armor:keeper.armor,build:keeper.build});
  if(ring){
    glow(z,bell,y-17,29,color,.76*ring);
    speck(z,bell,y-17,round(6*ring),'#fff6ca');
    for(let j=0;j<8;j++){
      const a=j*PI/4,r=round(21-15*ring);
      line(z,j%2?color:'#ffe7a4',bell+r*cos(a),y-17+r*sin(a),
        bell+(r+5*ring)*cos(a),y-17+(r+5*ring)*sin(a))
    }
  }
}

// The field guide is available before the first weapon choice as well as
// from the pause menu. Its illustrations never advance gameplay clocks.
function journeyBook(run,{page,touch,enabled,change,close,toggle,replay},{open,el,btn,artwork,illustrate,island}){
  const g=run.state,still=(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)')).matches;
  const [left,right]=open({state:g,close},'Field guide','handbook');
  const rows=[
    [
      ['A / D','Move left or right. Hold Shift to run.','Walk','Hold a direction to walk. Outside, keep holding to run.'],
      ['S / W','At the ladder on the right, hold S to climb down or W to climb up.','Ladder','Hold the down or up arrow at the ladder on the right.'],
      ['E','Choose one weapon downstairs. Leave through the door on the left.','Use'],
      ['M','Chart a route. Both legs cost embers. R calls your horse at home.','Map','Check the fare both ways before sailing.'],
      ['Aboard','The cabin is left of center. Use the workbench inside to decorate. Sit on the right deck or skip the ride.']
    ],[
      ['Click / J','Aim and hold to chain attacks. Swing into an incoming bolt to cut it and prime a counter.','Attack','Hold to chain attacks. Time a swing to cut a bolt and prime a counter.'],
      ['W / S','Tap W to hop or hold for height. Attack in the air. S drops through ledges.','Jump','Tap to hop or hold for height. Attack in midair for a different strike.'],
      ['Space','Dash through a hit to counter. Counter a captain to break gold links. Strike a glowing mint boss for bonus damage.','Dodge'],
      ['V','Get seals from gold-marked patrols on any route. Use E at ladders and drains, then breach the keep.','Raid map','Defeat gold-marked patrols for seals. Use ladders and drains to change routes.'],
      ['C / X','Drink a draught with C. At full focus, X casts your chosen field art.','Draught','Use the bottle to heal. At full focus, tap your field art.']
    ],[
      ['Z','Tap to pick up loot. Hold to gather as you walk. Tap with nothing nearby or no room to open your pack. Tap again to close.','Use','Hold near loot to gather it. Tap away from objects to open your pack.'],
      ['Auto','Wood, food and matching stacks load as you pass. Tower loot is instant.'],
      ['R','Rotate a piece. Drag to rearrange or pull it outside the bag to set it down.','Rotate'],
      ['Blimp','Return west with supplies, or take the castle fire to call the blimp east. Death costs your haul.']
    ],[
      ['Embers','At zero you lose everything, even gear and Mastery. Bring the castle fire home to restore a shop.'],
      ['Allies','Leaving a spark opens a supply line. Each return costs 1 food and 1 ember per island. Red routes need relief.'],
      ['Home','Talk to neighbors on the street. At 10 food Mina packs supper. With 22 embers too, Lio leads a lantern dance.'],
      ['Defense','Home raids can only start on the flight back. Defend on arrival even if you skip the ride. Fortify with wood to lower the risk.'],
      ['I / K','I opens Inventory and Builds. K opens Mastery. Three points in one path unlock a field art.','Mastery','Try Builds in your bag. Open the star beside it for Mastery. Three points in one path unlock a field art.'],
      ['Blacksmith','Bring gold and materials to Enhance. Weapon and clothing upgrades stay on that piece.']
    ]
  ];
  const tabs=el('div','leafTabs'),art=el('div','studyArt'),options=el('div','guideOptions');
  for(const [n,title] of ['Travel','Combat','Cargo','Home'].entries()){
    const b=btn(title,()=>change(n),'leafTab');
    b.setAttribute('aria-label',title);
    const mark=el('canvas','guideMark');mark.setAttribute('aria-hidden','true');
    icon(mark,['chart','attack','bag','fire'][n]);b.append(mark);
    b.setAttribute('aria-pressed',String(page===n));tabs.append(b)
  }
  right.append(tabs);
  for(const [key,line,action,mobile] of rows[page]){
    const row=el('div','noteRow');
    row.append(el('span','',touch&&action||key),el('span','',touch&&mobile||line));right.append(row)
  }
  const foot=el('div','treeLinks');
  foot.append(btn(page?'Previous':'Back',page?()=>change(page-1):close,'vLink'),
    el('span','measure',(page+1)+' / 4'),btn(page===3?'Done':'Next',page===3?close:()=>change(page+1),'vLink'));
  right.append(foot);
  const hints=btn(enabled?'Hints on':'Hints off',toggle,'vLink');
  hints.setAttribute('aria-pressed',String(enabled));
  options.append(hints,btn('Replay intro',replay,'vLink'));
  const title=el('div','signature',['First steps','Timing a dodge','Bringing it back','The Sanctuary'][page]);
  left.append(art,title);
  if(page!==1)left.append(options);
  if(page===0){
    illustrate(art,250,169,(z,t)=>{
      z.translate(125,-75);sanctuaryArt.draw(z,937,250,still?0:t,{light:.1,haven:g.haven});
      drawHero(z,-16,218,still?0:t,0,0,1,g.look,0,g.equipped,null,g)
    })
  }else if(page===1){
    const base=island(),choices=el('div','studyChoices'),tip=el('div','studyTip');
    const moves=[
      ['Sword','Hold attack. Jump on the first hit to cut upward.'],
      ['Spear','Tap jump and attack together. A hit with the tip springs you back.'],
      ['Greatsword','Jump and hold attack. Plunge on landing, then charge the quake.'],
      ['Dodge','Dash through a hit. Strike as you pass to land a counter.']
    ];
    choices.setAttribute('role','group');choices.setAttribute('aria-label','Combat demonstrations');
    tip.setAttribute('aria-live','polite');
    title.className='studyTitle';
    const buttons=moves.map(([name],i)=>{
      const b=btn('',()=>show(i),'studyChoice'),tile=i===3?el('canvas','glyph'):artwork(0,i);
      if(i===3)icon(tile,'dodge');
      b.setAttribute('aria-label',name+' demonstration');b.append(tile);choices.append(b);
      return b
    });
    left.append(choices,tip,options);
    function show(index){
      title.textContent=moves[index][0];tip.textContent=moves[index][1];
      buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
      art.replaceChildren();
      let start;
      if(index<3){
        const study=techniqueStudy(index);
        illustrate(art,214,146,(z,t)=>drawStudy(z,base,g,study(t-(start??=t),still)));
        return
      }
      illustrate(art,146,102,(z,t)=>{
        t=still?.75:t-(start??=t);
        const beat=(t%3)/3,u=smooth(.18,.41,beat),back=smooth(.62,.94,beat);
        const x=round(46+54*(u-back)),y=79,trail=sin(PI*u);
        glow(z,73,50,64,'#ab5266',.3);z.drawImage(base,9,5);
        if(beat<.44){
          const danger=still?.6:smooth(0,.29,beat);
          glow(z,53,50,27,'#ff463a',.7*danger);
          rect(z,'#ff7468',52,76-51*danger,2,51*danger);
          line(z,'#ffe59c',37,78,70,78)
        }
        for(let j=0;j<12;j++)rect(z,'#8cf7f6',x-38*trail+3*j*trail,57+(7*j)%19,trail*6,1);
        drawHero(z,x,y,t,beat*18,back*(1-back)*4,back>.12&&back<.95?-1:1,g.look,0,g.equipped,null,{...g,dash:trail*.2})
      })
    }
    show(g.equipped<0?0:g.equipped<3?g.equipped:3)
  }else if(page===2){
    const coins=fieldItem('coins','coins'),ash=fieldItem('cinders','cinders');
    const contents=[[coins,0,0],[fieldItem('material','mat0',1,3,0),1,0],[ash,4,0],[fieldItem('good','brand'),0,1]];
    const lining=packLining(6,4);
    illustrate(art,lining.W,lining.H,(z,t)=>{
      z.drawImage(lining.art,0,0);
      z.translate(lining.left,lining.top);
      const pulse=still?0:smooth(.22,.78,(t%2.5)/2.5);
      glow(z,72,44,78,'#bf652d',.2);
      for(const [a,x,y] of contents){
        for(const [u,v] of a.cells)rect(z,a.tint+'60',1+(x+u)*24,1+(y+v)*24,22,22);
        z.drawImage(claimArt.lootIcon(a),4+x*24+(a===ash?12:a.kind==='good'?24:0),4+y*24)
      }
      if(!still&&pulse<1)z.drawImage(claimArt.lootIcon(ash),112,round(76-72*pulse));
      glow(z,120,12,18,'#ff9f45',.8*sin(pulse*PI))
    })
  }else{
    const k=Math.max(0,g.equipped),preview={tile:artwork(0,k),color:'#ffc074',rank:g.build.enhancements[0][k]};
    temperBench(art,illustrate,()=>preview)
  }
}
