'use strict';
function journeyHas(g,id){
  return !g.campaign||typeof campaign==='undefined'||campaign.has(g,id)
}
// A scene is a presentation layer over an already committed game state.
// Skipping, losing focus or resizing can never repeat a claim or give loot.
function createJourney(reduced,save,touch){
  const frame=$('cinema'),captions=$('subtitles'),skip=$('skipFilm'),lesson=$('lesson');
  let film=null,fresh=false,enabled=true,seen=new Set(),tip=null,cooldown=0;
  const contents=['walk','climb','weapon','leave','road','mount','dock','inventory','fight',
    'dash','jump','seam','loot','pack','escape','chart','level','return','weaponShop','key',
    'raid','stores','hearth','blimp','people','bough','slimes','timber','wildBlade'];
  const welcome=['The Blacksmith lights the forge.','The Armory opens its doors.','The General Store welcomes you home.'];
  const cues=[[3.2,'crumble'],[6,'echo'],...prologue.knocks.map(t=>[t,'knock'])];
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
      if(g.equipped>=0){
        if(g.rooms&&g.campaign?.mine&&p.floor===lodgePlan.hall&&p.x<190)
          return ['chest','E',p.single?'Open the chest by the bed for supplies and a hot meal.':'Open the chest beside the fire for supplies and a hot meal.','Open'];
        if(g.rooms)return null;
        return !journeyHas(g,'map')?['leave','E','Leave by the left door to find Nell.','Use']:
          ['leave','E','Use the door on the left.','Use','Leave through the door on the left.']
      }
      if(p.climbing)return null;
      if(p.single){
        if(lodgePlan.near(p)?.action==='rack')return ['weapon','E','Take the old sword from its pegs.','Take'];
        return ['walk','A / D','Walk to the old sword between the mirror and the bed.','Walk','Use the arrows to reach the sword by the bed.']
      }
      if(p.floor===lodgePlan.loft){
        if(p.x>=338)return ['climb','S','Hold at the ladder to climb down.','Down','Hold at the ladder to descend.'];
        return ['walk','A / D','Walk right to the ladder.','Walk','Hold the right arrow to reach the ladder.']
      }
      if(!journeyHas(g,'map'))return ['weapon','E','Take the old sword beside the fireplace.','Use'];
      return ['weapon','E','Stand by a weapon to choose it.','Use','Stand by a weapon to choose it.']
    }
    if(g.mode!=='play'||d?.arrival>0)return null;
    if(g.campaign?.town&&!journeyHas(g,'inventory')&&(g.weapons.includes(19)||g.weapons.includes(20))&&
       !g.wildFind&&!seen.has('wildBlade'))
      return ['wildBlade','B','Switch between the swords you found.','Blade','Tap the blade beside your name to switch swords.'];
    if(g.mine){
      const vein=mine.nearest(g);
      if(vein&&abs(vein.x-g.x)<114&&!seen.has('seam'))
        return ['seam','Click / J',g.campaign.town?'Hit a seam twice for stone and iron.':'Strike the silver streaks to free the iron.','Attack'];
      if(g.x>1190&&!g.campaign.mine.cleared&&!seen.has('warden'))
        return ['warden','Space','Dodge the slam when the ground lights up.','Dodge'];
      return null
    }
    if(g.woods){
      const wood=woodland.nearest(g);
      if(g.grove&&wood&&abs(wood.x-g.x)<105&&!seen.has('timber'))
        return ['timber','Click / J','Hold attack to fell a thick tree. Each cut leaves a notch.','Attack'];
      if(!g.grove&&wood&&abs(wood.x-g.x)<105&&!seen.has('bough'))
        return ['bough','Click / J',g.campaign.town?'Strike fallen branches. Sticks gather automatically.':'Strike the fallen branch. Wood gathers automatically.','Attack'];
      if(g.enemies.some(e=>abs(e.x-g.x)<112)&&!seen.has('slimes'))
        return ['slimes','W','Jump clear of the amber landing mark.','Jump','Jump clear of the amber landing mark.'];
      return null
    }
    if(!g.floor){
      // The path to the first fire has a single live objective of its own.
      if(!journeyHas(g,'map'))return null;
      if(near?.kind==='shop'&&near.i===0&&journeyHas(g,'enhance'))return ['weaponShop','E','The Blacksmith enhances your gear.','Use'];
      if(near?.kind==='dock')return ['dock','E','The chart is inside, on the right.','Use'];
      if(near?.kind==='talk')return ['people','E','Talk to a neighbor. Their needs change with the town.','Use'];
      if(g.haven.claims&&g.x>745&&!seen.has('return')&&journeyHas(g,'defense'))return ['return','M','Select Sanctuary to build defenses with wood.','Map'];
      if(g.x<180&&!g.haven.attempts)return ['road','M','Chart a flight or walk right to the Sky dock.','Map','Choose an island for the blimp.'];
      if(g.x>=180&&g.x<500&&!g.mounted&&journeyHas(g,'horse'))return ['mount','R','Call your horse for the road.','Mount'];
      if(g.x>=500&&g.x<884&&journeyHas(g,'inventory'))return ['inventory','I','Equip gear before you leave.','Bag'];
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
    if(g.cleared&&g.points&&!seen.has('level')&&journeyHas(g,'mastery'))return ['level','K','Choose a talent in Mastery.','Mastery'];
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
  const smith=weapon>=18,length=weapon===2?132:smith?102:79;
  let run,frame,hit;
  function reset(){
    frame=0;hit=-100;
    run=newRun(391,event=>{if(event==='spark')hit=frame},null,()=>null);
    const bell={id:1,kind:'moss',hp:99,max:99,stagger:0,x:69+(weapon===18?79:smith?43:[46,87,58][weapon])};
    Object.assign(run.state,{mode:'play',active:true,equipped:weapon,x:69,enemies:[bell]})
  }
  return (elapsed,still)=>{
    const goal=still?(weapon===18?49:smith?41:[21,21,43][weapon]):floor(elapsed*32)%length;
    if(!run||goal<frame)reset();
    while(frame<goal){
      frame++;
      const g=run.state;
      if(weapon===0&&g.connected&&g.swing?.stage===0&&g.lift===0)run.jump();
      if((weapon===1||weapon===2)&&frame===12)run.jump();
      const hold=smith?frame>=9&&frame<62:weapon===0?frame>=12&&frame<21:weapon===2&&frame>=26&&frame<103;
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
  const knows=id=>journeyHas(g,id),total=journeyBook.pageCount(g),early=total===1;
  page=clamp(page,0,total-1);
  const story=g.campaign&&!g.campaign.legacy;
  const town=g.campaign?.town;
  const rows=[
    [
      ['A / D','Move left or right. Hold Shift to run.','Walk','Hold a direction to walk. Outside, keep holding to run.'],
      ['S / W','At the ladder on the right, hold S to climb down or W to climb up.','Ladder','Hold the down or up arrow at the ladder on the right.'],
      ['E',story?'Take the old sword beside the fireplace downstairs. Exit through the door on the left.':'Choose one weapon downstairs. Leave through the door on the left.','Use'],
      ['M','Chart a route. Both legs cost embers.'+(knows('horse')?' R calls your horse at home.':''),'Map','Check the fare both ways before sailing.'],
      ['Aboard',knows('cabin')?'The cabin is left of center. Use the workbench inside to decorate. Sit on the right deck or skip the ride.':'Walk left to visit the cabin or right to sit on the deck. You can skip the ride.']
    ],[
      ['Click / J','Aim and hold to chain attacks. Swing into an incoming bolt to cut it and prime a counter.','Attack','Hold to chain attacks. Time a swing to cut a bolt and prime a counter.'],
      ['W / S','Tap W to hop or hold for height. Attack in the air. S drops through ledges.','Jump','Tap to hop or hold for height. Attack in midair for a different strike.'],
      ['Space','Dash through a hit to counter. Counter a captain to break gold links. Strike a glowing mint boss for bonus damage.','Dodge'],
      ['V','Track your camp, a marked patrol or the forward mast. Use E at ladders and drains.','Raid map','Track supplies or the forward mast. Use ladders and drains to change routes.'],
      knows('mastery')?['C / X','Drink a draught with C. At full focus, X casts your chosen field art.','Draught','Use the bottle to heal. At full focus, tap your field art.']:
        ['C','Drink a draught to heal.','Draught','Tap the bottle to heal.']
    ],[
      ['Z','Tap to pick up loot. Hold to gather as you walk. Tap with nothing nearby or no room to open your pack. Tap again to close.','Use','Hold near loot to gather it. Tap away from objects to open your pack.'],
      ['Auto','Wood, food and matching stacks load as you pass.'+(knows('archives')?' Tower loot is instant.':'')],
      ['R','Rotate a piece. Drag to rearrange or pull it outside the bag to set it down.','Rotate'],
      ['Blimp','Return west with supplies, or take the castle fire to call the blimp east. Death costs your haul.']
    ],[
      ['Embers','Keep enough fire to make it home. Bring the castle fire back to restore a shop.'],
      knows('harbor')&&['Allies','Leaving a spark opens a supply line. Each return costs 1 food and 1 ember per island. Red routes need relief.'],
      ['Home','Talk to neighbors on the street. At 10 food Mina packs supper. With 22 embers too, Lio leads a lantern dance.'],
      knows('defense')&&['Defense','Home raids can only start on the flight back. Defend on arrival even if you skip the ride. Fortify with wood to lower the risk.'],
      knows('mastery')?['I / K',(knows('builds')?'I opens Inventory and Builds. ':'I opens Inventory. ')+'K opens Mastery. Three points in one path unlock a field art.','Mastery','Open the star beside your bag for Mastery. Three points in one path unlock a field art.']:
        ['I','Open Inventory to equip your finds before the next voyage.','Bag','Open your bag to equip your finds before the next voyage.'],
      knows('enhance')&&['Blacksmith','Bring gold and materials to Enhance. Weapon and clothing upgrades stay on that piece.']
    ].filter(Boolean)
  ];
  if(story&&g.equipped>=0)rows[0][2]=['E','Stand near a person or object to interact.','Use','Stand nearby, then tap the name or the Use button.'];
  if(town?.house<5){
    rows[0][1]=['Mirror','Stand in front of the mirror at home to change your look.'];
    if(g.equipped<0)rows[0][2]=['E','Take the old sword between the mirror and the bed. Leave through the door on the left.','Use']
  }
  if(g.mine){
    rows[0]=[
      ['Click / J',town?'Strike each silver seam twice for stone and iron.':'Break the silver seams. Each gives one iron.','Attack'],
      ['Space','Dodge when the ground glows amber.','Dodge'],
      ['E',town?'The west arch leads back to Whispering Woods.':'Return west through the lantern arch. Your iron is safe.','Use'],
      town?['Today',foundations.goal(g).text]:['Iron',g.campaign.flight<2?'Save one piece for the airship lift.':g.campaign.mine.mended?'Trade spare iron for food at the lodge chest.':'Bring two iron to the furnace just east of the lodge.']
    ]
  }else if(g.woods){
    rows[0]=[
      ['A / D',town?'West leads deeper into the woods. Follow the east gates home.':'The woods run west. Walk east to the gate to return to Sanctuary.','Walk'],
      ['Click / J',town?g.grove?'Hold attack to fell thick trees. The cuts stay if you leave.':
        'Break branches for sticks. The mine is just west of the pond.':'Strike fallen branches marked with green ribbons. Wood goes straight into your supplies.','Attack'],
      ['W','Jump out of the amber landing mark or strike a slime before it lands.','Jump'],
      town?['Today',foundations.goal(g).text]:['E','Return through the gate. Any wood you have gathered is safe.','Use']
    ]
  }else if(early){
    const notes=[
      'Nell is waiting by the garden fence. Walk right from the lodge.',
      'Take the west path past Ione. Strike the three fallen branches with green ribbons. The wood gathers automatically.',
      'Leave the woods through the eastern gate. Take the dry wood to the furnace just east of the lodge.',
      g.campaign.lantern===1?'Walk east with Pip to the inn beyond the forge.':'Follow the lit lamps east to Bo at the gate.',
      g.campaign.mine&&!g.campaign.mine.mended?(g.campaign.mine.iron<2?
        'Go past the pier into the mine. Break two iron seams.':'Take two iron to the furnace near the lodge to mend the grate.'):
        'Find the old satchel Bo left at the pier, beyond the gate.',
      [
        'Cut two fallen branches in the west woods. Brace the hull beside the satchel at the pier.',
        'Bring one iron from the mine to the lift at the center of the pier.',
        'Use the spyglass at the end of the pier. Look east past the gulls for two amber flashes.'
      ][g.campaign.flight]
    ];
    rows[0].length=3;
    if(g.mode==='lodge'&&g.campaign.stage>=3&&g.campaign.mine)
      rows[0][1]=['E',g.lodge.single?'Open the chest by the bed to store supplies or cook a meal.':'The chest beside the fireplace keeps food and wood safe. Cook a meal there to heal.','Open'];
    const local=town&&foundations.goal(g)?.text;
    rows[0].push(['Today',town?local||'Follow the light on the chart.':notes[g.campaign.stage]])
  }
  if(town){
    if(!g.woods&&!g.mine&&!g.floor&&g.equipped>=0){
      const s=g.campaign;
      if(g.hall)rows[0]=[
        ['Bram','Talk to Bram at the workbench to choose a house repair.'],
        ['Supplies','Gather sticks and stone in the woods. Find rare materials on other islands.'],
        ['E','Leave through the west door.','Use']
      ];
      else if(early&&g.mode!=='lodge'){
        rows[0][1]=['Click / J','Hold attack to chain strikes. Jump or dash to dodge.','Attack'];
        const brief=!s.stage?'Nell is waiting by the garden fence.':
          town.quest==='sticks'?'Cut three ribboned branches west of town. Give the sticks to Bram by the market.':
          town.quest==='stoneOffer'?'Find Bo at the gate east of the market.':
          town.quest==='stone'?'Strike seams twice in the forest mine. Use three stones at the furnace by home.':
          town.quest==='bridgeOffer'?'Talk to Bram at the frame near the market.':
          !town.chime?'Defeat the three bell carriers. Hang the bells at the west arch.':
          !town.bridge?'Fell two trees in Highroot Grove. Bring four sticks to the broken bridge.':
          town.quest==='kingOffer'?'Ride back from the bridge and speak to Nell at the garden.':
          !town.crown?'Drive the King Slime from the berry grounds in Crownwood.':
          !town.built?'Take the Crownstone to Bram at the building site.':
          s.stage===4?'Bram has house plans inside. Bo left a satchel on the pier.':
          ['Brace the hull beside the pier with two sticks or wood.','Bring one iron to the lift at the pier.',
           'Go inside the Sky Dock. Look east through the telescope for two flashes.'][s.flight];
        if(brief)rows[0][2]=['E',brief,'Use']
      }
    }
    if(g.equipped>=0)rows[0].push(['Q','Open the quest book for current tasks and finished work.','Book','Tap the red book to see tasks and finished work.']);
    if(!knows('inventory')&&(g.weapons.includes(19)||g.weapons.includes(20)))
      rows[0].push(['B','Switch swords outside.','Blade','Tap the blade beside your name to switch swords.'])
  }
  const tabs=el('div','leafTabs'),art=el('div','studyArt'),options=el('div','guideOptions');
  if(!early)for(const [n,title] of ['Travel','Combat','Cargo','Home'].slice(0,total).entries()){
    const b=btn(title,()=>change(n),'leafTab');
    b.setAttribute('aria-label',title);
    const mark=el('canvas','guideMark');mark.setAttribute('aria-hidden','true');
    icon(mark,['chart','attack','bag','fire'][n]);b.append(mark);
    b.setAttribute('aria-pressed',String(page===n));tabs.append(b)
  }
  if(!early)right.append(tabs);
  for(const [key,line,action,mobile] of rows[page]){
    const row=el('div','noteRow');
    row.append(el('span','',touch&&action||key),el('span','',touch&&mobile||line));right.append(row)
  }
  const foot=el('div','treeLinks');
  if(early)foot.append(btn('Back',close,'vLink'));
  else foot.append(btn(page?'Previous':'Back',page?()=>change(page-1):close,'vLink'),
    el('span','measure',(page+1)+' / '+total),btn(page===total-1?'Done':'Next',page===total-1?close:()=>change(page+1),'vLink'));
  right.append(foot);
  const hints=btn(enabled?'Hints on':'Hints off',toggle,'vLink');
  hints.setAttribute('aria-pressed',String(enabled));
  options.append(hints,btn('Replay intro',replay,'vLink'));
  const title=el('div','signature',['First steps','Timing a dodge','Bringing it back','The Sanctuary'][page]);
  left.append(art,title);
  if(page!==1)left.append(options);
  if(g.mine&&page===0){
    title.textContent='Abandoned Mine';
    illustrate(art,250,145,(z,t)=>{
      t=still?0:t;z.translate(125,-92);
      const cam=mine.nearest(g)?.x??582;
      mineArt.draw(z,cam,250,t,g,-92,145);
      mineSigns.seams(z,cam,250,t,g,true);
      drawHero(z,-45,218-round(mine.at(cam-45)),t,0,0,1,g.look,0,g.equipped,null,g);
      mineArt.front(z,cam,250,t,g,-92,145)
    })
  }else if(g.woods&&page===0){
    title.textContent=woodland.names[g.grove||0];
    illustrate(art,250,145,(z,t)=>{
      t=still?0:t;
      z.translate(125,-92);
      const cam=woodland.nearest(g)?.x??-457;
      woodlandArt.draw(z,cam,250,t,g,-92,145);
      woodSigns.boughs(z,cam,250,t,g);
      drawHero(z,44,218-round(woodland.at(cam+44,g)),t,0,0,-1,g.look,0,g.equipped,null,g);
      woodlandArt.front(z,cam,250,t,g,-92,145)
    })
  }else if(early&&g.mode==='lodge'){
    // Crop the same room the player is learning to cross. The painting
    // changes when the keeper takes the sword from the wall.
    illustrate(art,250,145,(z,t)=>{
      t=still?0:t;
      z.translate(-5,-93);
      const cold=g.campaign?.stage<3;
      if(g.lodge.single)homestead.cottage(z,g.lodge,t,cold?.84:.1,cold);
      else homestead.draw(z,t,cold?.84:.1,null,true,cold);
      for(const item of g.lodge.items){
        if(item.y!==lodgePlan.hall||item.x>286)continue;
        if(loftArt.has(item.kind))loftArt.draw(z,item.kind,item.x,item.y,t,cold?.84:.1,null,true,cold);
        else workshopArt.draw(z,item.kind,item.x,item.y,t,.1,item.action==='rack'||item.action==='door'&&g.equipped>=0,true,cold);
        if(item.action==='larder')larder.draw(z,item.x,item.y,t,g,false)
      }
      drawHero(z,140,224,t,0,0,g.equipped<0?1:-1,g.look,0,g.equipped,null,g)
    })
  }else if(page===0||page===3&&!knows('enhance')){
    illustrate(art,250,169,(z,t)=>{
      z.translate(125,-75);sanctuaryArt.draw(z,early||page===3?36:937,250,still?0:t,{light:.1,haven:g.haven,campaign:g.campaign});
      drawHero(z,-16,218,still?0:t,0,0,1,g.look,0,g.equipped,null,g)
    })
  }else if(page===1){
    const base=island(),choices=el('div','studyChoices'),tip=el('div','studyTip');
    const sword=g.equipped>=18?g.equipped:0;
    const moves=[
      sword>18?[gear[sword].name,gear[sword].technique]:sword===18?['Hearthblade','Hold attack. Let the tip of the third strike reach the bell for +2 damage.']:['Sword','Hold attack. Jump on the first hit to cut upward.'],
      ['Spear','Tap jump and attack together. A hit with the tip springs you back.'],
      ['Greatsword','Jump and hold attack. Plunge on landing, then charge the quake.'],
      ['Dodge','Dash through a hit. Strike as you pass to land a counter.']
    ];
    choices.setAttribute('role','group');choices.setAttribute('aria-label','Combat demonstrations');
    tip.setAttribute('aria-live','polite');
    title.className='studyTitle';
    const buttons=moves.map(([name],i)=>{
      if(story&&i<3&&!g.weapons.some(k=>gear[k].family===i))return null;
      const b=btn('',()=>show(i),'studyChoice'),tile=i===3?el('canvas','glyph'):artwork(0,i||sword);
      if(i===3)icon(tile,'dodge');
      b.setAttribute('aria-label',name+' demonstration');b.append(tile);choices.append(b);
      return b
    });
    left.append(choices,tip,options);
    function show(index){
      title.textContent=moves[index][0];tip.textContent=moves[index][1];
      buttons.forEach((button,i)=>button?.setAttribute('aria-pressed',String(i===index)));
      art.replaceChildren();
      let start;
      if(index<3){
        const study=techniqueStudy(index||sword);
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
    show(g.equipped<0?0:story?gear[g.equipped].family:g.equipped<3?g.equipped:3)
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
journeyBook.pageCount=g=>!journeyHas(g,'map')?1:journeyHas(g,'inventory')?4:3;
