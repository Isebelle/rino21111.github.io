'use strict';
(()=>{
  let run,g,fx=[],flash=0,t=0,last=null,pending=0,hidden=false,freeze=false,muted=false;
  let noticeEnd=0,lastNotice=-1,controlStart=0,lock=0,benchmark=0,frames=0,paint=0,slowest=0,goal=null;
  let mouseId=null,mouseX=0,hover=null,nextPickup=0,packTapUntil=0;
  const reduced=(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  const keys=new Set(),holds=new Map(),codeList=['KeyA','KeyD','KeyE','KeyZ','KeyW','KeyS','ArrowDown','ArrowRight','ArrowLeft','ShiftLeft','ShiftRight','KeyJ','KeyR','KeyQ','Space','KeyC','KeyX'];
  const coarseQuery=matchMedia('(pointer:coarse),(max-width:600px)');
  const coarse=()=>coarseQuery.matches;
  const key=code=>{
    if(keys.has(code)||pad.held(code))return true;
    if(holds.size)for(const value of holds.values())if(value===code)return true;
    return false
  };
  const pacing=window.createFramePacing(),step=pacing.step;
  let paintedRevision=-1,hudTime=0;
  const journey=createJourney(reduced,persist,coarse);
  const pad=window.createPad({getState:()=>({g,freeze,cinema:journey.playing}),press:handleKey});
  const storms=['bellwake','mournfen','choir','highcairn','reedend','hushwell'];
  let guidePage=-1,guidePaused=false;
  const playing=()=>!freeze&&!journey.playing&&g.mode==='play';
  const aboard=()=>!freeze&&!journey.playing&&g.mode==='passage';
  const inside=()=>g.mode==='create'||g.mode==='lodge';
  const known=id=>campaign.has(g,id);
  function firstGoal(){
    let goal=null;
    if(playing()&&g.campaign&&!g.floor){
      if(g.hall||g.mine||g.woods||g.campaign.stage<5||g.campaign.flight<3)goal=firstLight.goal(g);
      else if(g.campaign.town&&!g.campaign.town.built&&g.campaign.flight!==3)goal=foundations.goal(g);
      else if(g.campaign.flight===3)
        goal={text:coarse()?'Open the chart and follow the light':'M   ·   Follow the light in the fog',x:g.x};
      else if(!g.campaign.legacy&&campaign.canVisit(g)&&!g.weapons.includes(18)&&
        (!g.campaign.metSmith||campaign.forging(g).ready))
        goal={text:campaign.forging(g).ready?'Forge Hearthblade':'Visit Bo’s anvil',x:campaign.anvilX};
      else if(!known('inventory'))goal={text:coarse()?'Open the chart for Bellwake':'M   ·   Chart a course to Bellwake',x:g.x};
      else if(!g.campaign.hearths&&g.campaign.expeditions?.[0]?.stage){
        const camp=g.campaign.expeditions[0].stage===1;
        goal={text:(coarse()?'Chart   ·   ':'M   ·   ')+(camp?'Return to Bellwake camp':'Fly to the forward mast'),x:g.x}
      }
    }
    const el=$('firstGoal');
    if(el.hidden!==!goal)el.hidden=!goal;
    if(!goal)return;
    text('goalName',goal.text);
    const west=goal.x<g.x-24,east=goal.x>g.x+24;
    if($('goalWest').hidden===west)$('goalWest').hidden=!west;
    if($('goalEast').hidden===east)$('goalEast').hidden=!east
  }
  function text(id,s){if($(id).textContent!==s)$(id).textContent=s}
  function notice(msg,seconds=2.4){
    const sameBeat=noticeEnd>t&&t-lastNotice<.08;
    if(sameBeat&&$('notice').textContent!==msg&&$('notice').textContent.length+msg.length<84){
      msg=$('notice').textContent+'  ·  '+msg
    }
    lastNotice=t;
    text('notice',msg);$('notice').style.opacity='1';noticeEnd=t+seconds
  }
  function idleKeys(){
    pacing.cancel();
    goal=null;hover=null;keys.clear();holds.clear();controlStart=nextPickup=packTapUntil=0;house.clear();
    if(g){g.buffer=0;g.moveIntent=null}
    const id=mouseId;mouseId=null;
    if(id!==null&&screenCanvas.hasPointerCapture(id))screenCanvas.releasePointerCapture(id);
    document.querySelectorAll('.down').forEach(el=>el.classList.remove('down'))
  }
  function burst(x,y,colors,count,speed=28){
    for(let i=0;i<count;i++){
      let a=Math.random()*tau,v=speed*(.3+Math.random());
      fx.push({x,y,age:0,life:.36+Math.random()*.45,vx:cos(a)*v,vy:sin(a)*v-15,gravity:32,w:Math.random()>.45?2:1,color:colors[i%colors.length],shines:true})
    }
  }
  const keeper=window.createKeeperSave();
  let canSave=true,atHome=null;
  function persist(){
    if(!canSave||g?.trial||atHome)return;
    try{
      const data=run.save();
      if(data&&!keeper.write({...data,guide:journey.record()},run)){canSave=keeper.writable;notice(keeper.message,5)}
    }catch{
      if(canSave)notice('Save unavailable in this browser');
      canSave=false
    }
  }
  function stock(){
    text('coins',String(g.coins+(g.drop?.coins||0)));text('level','Lv '+g.level);
    $('xpFill').style.width=(g.level===g.cap?100:g.xp/xpCost(g.level)*100)+'%';
    $('xpTrack').setAttribute('aria-label',g.level===g.cap?'Max level':g.xp+' / '+xpCost(g.level)+' XP');
    text('pointFlag','+'+g.points);$('pointFlag').hidden=!g.points||!known('mastery');
    text('bottles',String(g.potions));
    $('drink').disabled=!g.potions||g.health>=g.max;
    ui.life(g.health,g.max);
    ui.cargo(g,run.claims,panels.stores);
    const materials=$('localStock'),q=g.campaign?.town;
    materials.hidden=!q||g.floor>0||!!g.drop||!(g.woods||g.mine||g.hall||!q.built&&(q.sticks||q.stone));
    if(!materials.hidden){
      if(!materials.firstElementChild){
        for(const id of ['sticks','stone']){
          const value=document.createElement('span');
          materials.append(houseProjects.icon(id),value)
        }
      }
      materials.children[1].textContent=String(q.sticks);materials.children[3].textContent=String(q.stone);
      const timberOnly=q.quest==='sticks'&&!q.stone;
      materials.children[2].hidden=materials.children[3].hidden=timberOnly;
      materials.setAttribute('aria-label',q.sticks+' sticks'+(timberOnly?'':' and '+q.stone+' stone'))
    }
  }
  const dodgeButton=()=>g.mine||g.woods||g.floor||!g.mounted&&(g.lift>0||g.vy!==0);
  function movementButton(){
    const roll=dodgeButton();
    ui.label('mountTouch',roll?'Dodge':g.mounted?'Dismount':'Mount',roll?'dodge':'mount')
  }
  function controls(){
    movementButton();
    $('player').hidden=!known('pack')&&!(g.campaign?.town&&g.weapons.some(n=>n===19||n===20));
    $('vitals').hidden=!known('inventory')&&!g.floor;
    $('drink').hidden=!known('healing');
    $('mountTouch').hidden=!g.mine&&!g.woods&&!g.floor&&!known('horse');
    $('bagToggle').hidden=!known('inventory');
    $('masteryToggle').hidden=!!g.trial||!known('mastery');
    $('bagToggle').setAttribute('aria-label',g.trial?'Practice options (I)':'Inventory (I)');
    text('playerName',g.name);
    const el=$('weapon');
    if(el.dataset.item!==String(g.equipped)){
      el.dataset.item=String(g.equipped);
      el.width=16;el.height=16;el.setAttribute('aria-label',gear[g.equipped]?.name||'Unarmed');
      if(g.equipped>=0)arms.mini(el.getContext('2d'),g.equipped)
    }
    if(g.campaign?.town)woodlandLoot.control(el,g,()=>{if(playing())run.cycleBlade()});
    $('strain').hidden=!g.drop;
    $('clock').hidden=!g.floor;$('dodgeTrack').hidden=!g.floor;
    $('questsToggle').hidden=!g.campaign?.town||!!g.trial||g.equipped<0;
    $('mapToggle').hidden=g.hall||g.mine||g.woods||!known('map')||!!g.floor&&!g.drop?.raid;
    $('raidMapButton').hidden=!g.drop?.raid||g.drop.raid.defense;
    stock()
  }
  function onEvent(id,a,b,weapon,direct){
    switch(id){
      case 'scene':idleKeys();$('context').hidden=true;break;
      case 'district':fx=[];flash=0;impact.reset();ui.rewards.length=0;$('rewards').replaceChildren();break;
      case 'breach':burst(a,181,['#fff4bd','#fcb35b','#ffdbc3'],28,65);break;
      case 'newKeeper':start();break;
      case 'aura':aura.trigger(fx,a,b);break;
      case 'message':notice(a,b);break;
      case 'record':
        notice(ferryTale.records[a].item+'  ·  '+(coarse()?'Pause for journal':'L to read'),3.6);
        break;
      case 'sound':audioEngine.play(a,b,weapon);break;
      case 'essence':
        burst(a,193,['#ff7f43','#ffe490','#ffffdc'],15,41);
        ui.collect(a,b.n,b.xp,true,b.parts);break;
      case 'harvest':
        stock();burst(a,198-(b||0),['#ffae54','#fff6cb','#ffd068'],24,43);break;
      case 'wildFind':controls();break;
      case 'discovery':controls();firstGoal();break;
      case 'progress':persist();stock();break;
      case 'health':stock();break;
      case 'map':
        ui.rewards.length=0;$('rewards').replaceChildren();
        fx=[];flash=0;goal=null;hover=null;impact.reset();audioEngine.play('door');
        if(a){
          const tint=['#afff9f','#85faff','#ffb764'][Math.floor((a-1)/5)];
          fx.push({kind:'arrival',x:g.x,y:216,age:0,life:.48,color:tint});
          burst(g.x,206,[tint,'#ffebc1'],18,31)
        }
        break;
      case 'purchase':audioEngine.play('crystal');break;
      case 'equip':audioEngine.play('kitChange',b||'weapon',a);controls();break;
      case 'mount':controls();audioEngine.play('mount');break;
      case 'treasure':if(!g.floor||g.floor%5)audioEngine.play('dawn');break;
      case 'clear':if(a%5)audioEngine.play('crystal');break;
      case 'heal':
        audioEngine.play('crystal');
        if(g.mode==='play')burst(a,199-g.lift,['#8fffb1','#ffefac'],17,36);
        break;
      case 'pickup':{
        const itemSound=a.find(it=>it.kind==='gear')||a[0];
        if(itemSound)audioEngine.play('kitPack',itemSound.kind,itemSound.i);
        stock();
        const n=Math.min(4,a.length);
        if(!reduced.matches)for(let i=0;i<n;i++){
          const item=a[i];
          fx.push({kind:'pickup',x:item.wx+11*(i-(n-1)/2),y:209-item.wy,
            age:0,life:.16+.018*i,icon:claimArt.lootIcon(item),color:item.tint})
        }
        break
      }
      case 'loot':
        ui.collect(a,b.coins,b.xp,false,b.parts);
        break;
      case 'dodge':
        audioEngine.play('dodge',b,g.airDashUsed);impact.motion(fx,g,id,a,b);
        break;
      case 'spellcut':
        audioEngine.play('spellcut',b);burst(a,205,['#8ffff0','#ffffff','#ffd571'],reduced.matches?4:18,50);
        break;
      case 'evade':
        audioEngine.play('evade',b);impact.motion(fx,g,id,a,b);
        break;
      case 'jump':
      case 'land':
        if(id==='land'){
          if(!g.mine&&!g.woods)tide.touch(g,a,true);
          const depth=terrain.water(g,a);
          if(depth>1)audioEngine.play('wade',depth,true)
        }
        if(g.mode==='play'&&!g.floor&&!g.mounted)movementButton();
        audioEngine.play(id,b,g.motion.land,g.stand);impact.motion(fx,g,id,a,b);
        break;
      case 'floorStep':audioEngine.play('step');break;
      case 'step':{
        if(!g.mine&&!g.woods)tide.touch(g,a,false);
        const depth=terrain.water(g,a);
        if(depth>1)audioEngine.play('wade',depth,false);
        else audioEngine.play('step',g.mounted,g.stand);
        impact.motion(fx,g,id,a,b);break
      }
      case 'swish':audioEngine.play(a,b,weapon,g.swing);break;
      case 'quake':
        impact.slam(fx,a,b);break;
      case 'spark':
        if(typeof b==='object'){
          if(b.first)audioEngine.play('strike',b.stage,b.weapon,b.final,b.beat,b);
          else if(b.tipCue)audioEngine.play('tip',b.dir);
          impact.hit(fx,a,b)
        }else if(abs(g.cam-a)<W*.6){audioEngine.play('impact');burst(a,195,[b,'#fff5bb'],11,40)}
        break;
      case 'launch':if(abs(g.cam-a)<W*.59)audioEngine.play('launch',Math.tanh((a-g.x)/105)*.76);break;
      case 'banish':
        if(abs(g.cam-a)<W*.6){
          if(!direct&&weapon)fx.push({kind:'echo',x:a,y:218,age:0,life:weapon.boss?.62:.38,
            drift:reduced.matches?0:-(weapon.facing||1)*4,foe:weapon});
          burst(a,b,['#ffd980','#ffeac2','#fffcda'],reduced.matches?2:7,34)
        }
        break;
      case 'bossDown':
        if(!g.drop?.raid?.town||g.drop.raid.defense)audioEngine.play('win');
        break;
      case 'hit':
        flash=1;audioEngine.play('hit');burst(a,203-g.lift,['#ff612e','#f73e23'],24,63);break;
      case 'mode':
        window.audioPanel?.hide();window.gameAccess?.hide();window.harbor?.hide();
        homeChat.hide();
        panels.dismiss?.();
        paintedRevision=-1;hudTime=0;
        idleKeys();journey.hideTip();pending=0;$('overlay').hidden=true;lock=performance.now()+200;
        $('crossing').hidden=a!=='passage';
        $('context').hidden=true;$('notice').style.opacity='0';noticeEnd=0;
        if(inside()){
          house.open(run);audioEngine.update(g.light,1,0);
          if(a==='lodge'&&journey.opening())cinematic(-1,()=>{
            if(g.campaign?.stage===0&&!reduced.matches)g.waking={age:0};
            house.draw(0,key)
          });
          return
        }
        $('indoors').hidden=a!=='larder'&&!(['bag','quests'].includes(a)&&g.returnedFrom==='lodge');
        $('overlay').scrollTop=0;
        if(a==='larder'){larder.show(run);return}
        if(a==='anvil'){anvil.show(run);return}
        if(a==='quests'){questBook.show(run);return}
        if(a==='projects'){houseProjects.show(run);return}
        if(a==='spyglass'){spyglass.show(run);return}
        if(a==='talk'){homeChat.show(run);return}
        if(g.trial&&a==='dead'){practiceMenu(true);return}
        if(a==='passage'){
          const ship=!!g.passage.site;
          $('skipJourney').hidden=$('skyMeter').hidden=!ship;
          $('leaveRoom').hidden=ship;
          $('buildTouch').disabled=false;
          return
        }
        if(a==='play'){controls();return}
        if(a==='bag'&&b==='mastery'){audioEngine.play('click');panels.mastery(run);return}
        if(a==='report'&&g.report.restored){
          cinematic(g.report.island,()=>panels.report(run));return
        }
        if(typeof panels[a]==='function'&&a!=='paint'){
          audioEngine.play(a==='bag'||a==='pack'?'click':'door');panels[a](run);return
        }
        audioEngine.play(a==='dead'?'lose':'win');
        if(a==='dead'){
          const floor=g.floor;
          ui.menu('Fallen','<p>Floor '+floor+' · '+spireArt.names[floor-1]+'</p>',[
            ['Retry floor '+floor,run.retryFloor],
            ['Return to town',run.town]
          ])
        }else if(a==='win'){
          ui.menu('The summit','<p>The sun rises over Emberwild.</p><p>Level '+g.level+' · '+g.banished+' fallen · '+g.weapons.filter(i=>i>=3&&i<=5).length+' / 3 relics</p>',[
            ['Return to town',run.town]
          ])
        }
        break
    }
  }
  function start(saved=null,demo='',prepared=null){
    if(!prepared&&!demo&&canSave)keeper.begin();
    const trail=demo.startsWith('trail-')?storms.indexOf(demo.slice(6))+1:0;
    const harborPreview=demo==='trade'||demo==='onward',storm=demo.startsWith('storm-')?storms.indexOf(demo.slice(6))+1:0;
    window.ferryBook?.hide();
    window.audioPanel?.hide();window.gameAccess?.hide();window.harbor?.hide();
    homeChat.hide();
    panels.dismiss?.();
    ui.rewards.length=0;$('rewards').replaceChildren();
    idleKeys();run=prepared||newRun((Math.random()*0x7fffffff)|0,onEvent,saved,createClaims);g=run.state;
    if(!demo)campaign.attach(g,saved);
    if(demo){
      Object.assign(g,{mode:'play',homeDemo:demo,active:true,weapons:[0],equipped:0,rooms:1});
      g.lodge.started=true;lodgePlan.settleHall(g.lodge);
      const x=demo==='bellwake'||harborPreview||storm||trail?0:homeLife.stage(g,demo==='ione'?'music':demo);
      if(demo==='ione'){
        // Six lit islands and one last record. The player can talk to both
        // witnesses and change the epilogue with no campaign storage.
        Object.assign(g.realm,{links:126,keepsakes:126,scouted:127,seen:127});
        ferryTale.restore(g.realm,{found:126,told:62,last:6});
        g.homeTime=g.realm.hearth.time=0;
      }
      const east=['feast','rations','repairs','ione'].includes(demo);
      g.x=g.cam=demo==='ione'?-82:x+(east?18:-18);
      g.facing=east?-1:1
    }
    run.openBook=openBook;
    run.openHarbor=(site=0,next=false)=>{
      if(!known('harbor')||g.mode!=='sea'||g.drop||g.floor||g.equipped<0)return;
      idleKeys();
      window.harbor.open(run,site,next,()=>panels.sea(run))
    };
    run.tryBuild=armor=>{
      const plan=treasury.signature(armor);
      if(!known('builds')||!plan||g.mode!=='bag'||g.returnedFrom!=='play'||g.drop||g.floor||atHome)return false;
      atHome={run,t,fx,flash};
      practice(plan);return true
    };
    if(typeof insignia!=='undefined')insignia.keeper(g);
    journey.reset(g,saved);guidePage=-1;paintedRevision=-1;hudTime=0;
    impact.reset();freeze=false;t=0;flash=0;fx=[];noticeEnd=0;lock=0;pending=0;goal=null;
    $('notice').style.opacity='0';$('overlay').hidden=true;$('context').hidden=true;$('crossing').hidden=true;
    if(hidden)hide();
    audioEngine.place?.(g,t);audioEngine.pause(false);audioEngine.update(0,.55,0);
    if(inside()){house.open(run);return}
    $('indoors').hidden=true;controls();render(g,t,fx,flash,hidden);
    if(demo){
      if(harborPreview){
        const r=g.realm,short=demo==='trade';
        Object.assign(r,{seen:127,scouted:127,links:126,keepsakes:126,wood:14,food:short?0:18,starved:short?64:0});
        r.embers=24;g.haven.restored=7;
        Object.assign(r.trade,{built:10,offers:62});
        run.claims.world.map(true);run.openHarbor(2,!short);return
      }
      if(trail){
        const w=run.claims.world;
        Object.assign(g.realm,{seen:127,scouted:127,food:18});
        g.realm.embers=48;
        w.map();w.sail(trail);w.passage.land();
        const a=g.drop.raid,town=a.town;
        // This view uses the campaign's movement and art. Clear road patrols
        // only in the disposable walk so it can stay open between visits.
        a.walk=true;g.enemies=[];g.drop.arrival=0;
        for(const p of town.posts)if(p.stage!=='court'&&p.stage!=='lord')p.done=true;
        town.seals=town.required;
        const pools=terrain.profile(g).ponds,pond=pools[trail===5?1:0];
        g.x=g.cam=pond.left-38;g.camLead=0;g.facing=1;
        controls();render(g,t,fx,0,hidden,run.claims.points());updateHUD(0);
        notice(shores[trail-1].name+'   /   Trail walk   /   No save',2.5);return
      }
      if(storm){
        const w=run.claims.world;
        Object.assign(g.realm,{cycle:2,vows:2,seen:127,scouted:127,food:12});
        g.realm.embers=32;g.level=16;g.healthRank=9;g.speedRank=6;g.potions=3;
        w.map();w.sail(storm);w.passage.land();g.max=g.health=14;
        tempest.stage(g,run.tick);controls();render(g,t,fx,0,hidden);updateHUD(0);pause();return
      }
      if(demo==='bellwake'){
        const world=run.claims.world;
        world.map();world.sail(1);world.passage.land();
        notice('Follow the red ribbon east  ·  No save',5);return
      }
      updateHUD(0);
      if(demo==='ione'){notice('The Seventh Seat  ·  Speak to Ione  ·  No save',5);return}
      notice(coarse()?'Sanctuary preview  ·  Pause for scenes':'Sanctuary preview  ·  E to talk  ·  Esc for scenes',3.5);
      return
    }
    if(g.mode==='ashes'){panels.ashes(run);return}
    freeze=true;
    ui.menu('Emberwild','<p>'+campaign.heading(g)+(known('inventory')?'  ·  '+g.haven.claims+' claims  ·  Level '+g.level:'')+'</p>'+(keeper.message?'<p>'+keeper.message+'</p>':''),[
      ['Continue',pause,g.name+'  ·  '+gear[g.equipped].name],['New keeper',confirmNew]
    ])
  }
  // Practice never borrows an inventory, RNG, or save slot. Keep the original
  // run suspended in its own bag, including uncommitted movement and effects.
  function practice(plan){
    const sim=createBuildTrial(plan,atHome?.run.state.look,onEvent);
    if(g)idleKeys();
    run=sim;g=run.state;
    panels.dismiss?.();fx=[];flash=t=pending=0;last=performance.now();
    freeze=false;audioEngine.pause(false);audioEngine.place?.(g,t);
    if(typeof insignia!=='undefined')insignia.keeper(g);
    impact.reset();ui.rewards.length=0;$('rewards').replaceChildren();
    onEvent('mode','play');
    render(g,t,fx,0,hidden);updateHUD(0);
    notice(coarse()?'Practice  ·  Pause for options':'Practice  ·  Esc for options',2.5)
  }
  function leavePractice(){
    if(!g.trial)return;
    if(!atHome){window.location.assign(window.location.href.split('?')[0]);return}
    idleKeys();freeze=false;audioEngine.pause(false);
    ({run,t,fx,flash}=atHome);atHome=null;g=run.state;
    last=performance.now();audioEngine.place?.(g,t);impact.reset();
    if(typeof insignia!=='undefined')insignia.keeper(g);
    controls();$('artCast').hidden=true;
    render(g,t,fx,flash,hidden);run.resumeBuilds=true;onEvent('mode','bag')
  }
  function practiceMenu(fallen=false){
    const plan=g.trial,options=[];
    if(!fallen)options.push(['Resume',pause],['Sound mix',openSound],['Access & controls',openAccess]);
    options.push(['Retry build',()=>practice(plan)]);
    if(!atHome){
      const next=treasury.builds[(treasury.builds.indexOf(plan)+1)%treasury.builds.length];
      options.push(['Try '+armors[next.armor].name,()=>practice(next)])
    }
    options.push([atHome?'Back to builds':'Open Emberwild',leavePractice]);
    ui.menu(armors[plan.armor].name,'<p>'+plan.effect+'</p><p>'+plan.tip+'</p><p>Practice only  ·  No progress saved</p>',options)
  }
  function confirmNew(){
    ui.menu('A new keeper','<p>Taking a new weapon replaces this save.</p>',[
      ['Keep playing',pause],['Start over',()=>start()]
    ])
  }
  function confirmReturn(){
    if(!g.floor)return;
    if(!freeze){idleKeys();freeze=true;audioEngine.pause(true)}
    if(g.drop){
      ui.menu(g.drop.raid?'Abandon the crossing?':'Abandon the claim?',g.drop.raid?'<p>The hold and your pack will be lost.</p>':'<p>Cargo and Cinders will be lost.</p>',[
        ['Stay',pause],['Abandon',()=>{pause();run.claims.retreat()}]
      ]);return
    }
    ui.menu('Leave the Tower?','<p>All Tower rewards are already yours.</p>',[
      ['Keep climbing',pause],['Return to town',()=>{pause();run.town()}]
    ])
  }
  function pause(){
    if(g.mode!=='play')return;
    freeze=!freeze;idleKeys();audioEngine.pause(freeze);
    if(!freeze){window.audioPanel?.hide();window.gameAccess?.hide();window.harbor?.hide();$('overlay').hidden=true;audioEngine.start();last=performance.now();return}
    pauseMenu()
  }
  function openBook(site=0){
    if(!known('journal')||!g.realm?.ferry||g.trial||journey.playing||guidePage>=0)return;
    const paused=freeze,fromGame=playing()&&g.floor;
    idleKeys();freeze=true;pending=0;journey.hideTip();
    if(fromGame)audioEngine.pause(true);
    else if(!paused)audioEngine.start();
    if(!site&&!paused&&!fromGame&&ferryTale.ending(g.realm)!=='open')
      audioEngine.play('crossing',ferryTale.ending(g.realm));
    window.ferryBook.open({g,site,close(){
      idleKeys();last=performance.now();freeze=paused;
      if(!paused&&!document.hidden)audioEngine.pause(false)
    }})
  }
  const mixKey='emberwild-mix-v1';
  function openSound(){
    window.audioPanel.open({engine:audioEngine,close:pauseMenu,changed(levels){
      if(g.trial||g.homeDemo||!canSave)return;
      try{localStorage.setItem(mixKey,JSON.stringify(levels))}catch{}
    }})
  }
  function openAccess(){window.gameAccess.open({g,close:pauseMenu})}
  function pauseMenu(){
    if(g.trial){practiceMenu();return}
    const options=[['Resume',pause]];
    if(g.homeDemo?.startsWith?.('trail-')){
      const id=storms.indexOf(g.homeDemo.slice(6)),next=(id+1)%storms.length;
      options.push(['Next   /   '+shores[next].name,()=>start(null,'trail-'+storms[next])],
        ['Restart walk',()=>start(null,g.homeDemo)],['Sound mix',openSound],['Access & controls',openAccess],
        ['Open Emberwild',()=>window.location.assign(window.location.href.split('?')[0])]);
      ui.menu(shores[id].name,'<p>Trail walk   /   No road patrols or saves</p>',options);return
    }
    if(['trade','onward'].includes(g.homeDemo)||g.homeDemo?.startsWith?.('storm-')){
      const id=storms.indexOf(g.homeDemo.slice(6));
      options.push(['Retry',()=>start(null,g.homeDemo)]);
      if(id>=0)options.push(['Next ruler',()=>start(null,'storm-'+storms[(id+1)%storms.length])]);
      else if(!g.floor)options.push(['Harbor',()=>{pause();run.claims.world.map(true);run.openHarbor()}]);
      options.push(['Sound mix',openSound],['Access & controls',openAccess],['Open Emberwild',()=>window.location.assign(window.location.href.split('?')[0])]);
      ui.menu(id>=0?shores[id].lord:'Harbor',id>=0?'<p>'+shores[id].name+'   /   Phase III   /   No save</p>':'<p>Preview only. Progress stays here.</p>',options);return
    }
    if((g.homeDemo==='ione'||g.homeDemo==='bellwake')&&!g.floor){
      options.push(['Access & controls',openAccess],['The Seventh Seat',()=>openBook()],['Start this scene again',()=>start(null,g.homeDemo)],
        ['Open Emberwild',()=>window.location.assign(window.location.href.split('?')[0])]);
      ui.menu('The Seventh Seat','<p>Story preview · No progress saved</p>',options);return
    }
    if(g.homeDemo&&!g.floor){
      const labels={feast:'Feast',rations:'Rations',repairs:'Gate repairs',allies:'Allies',refugees:'Arrivals',music:'Lantern dance'};
      const scenes=Object.keys(labels),next=scenes[(scenes.indexOf(g.homeDemo)+1)%scenes.length];
      options.push(['Sound mix',openSound],['Access & controls',openAccess]);
      options.push(['Next  ·  '+labels[next],()=>start(null,next)],['Open Emberwild',()=>window.location.assign(window.location.href.split('?')[0])]);
      ui.menu(labels[g.homeDemo],'<p>Sanctuary preview  ·  No progress saved</p>',options);return
    }
    if(g.campaign?.town&&g.equipped>=0)options.push(['Quest book',()=>{pause();run.openQuests()}]);
    if(known('inventory'))options.push(['Inventory',()=>{pause();run.inventory()}]);
    if(known('mastery'))options.push(['Mastery',()=>{pause();run.inventory('mastery')}]);
    options.push(['Field guide',()=>openGuide()]);
    if(known('journal')&&(!g.floor||g.drop?.raid))options.push(['Journal',()=>openBook(g.drop?.raid?.site||0)]);
    options.push(['Sound mix',openSound],['Access & controls',openAccess]);
    if(!g.hall&&!g.mine&&!g.woods&&known('map')&&(!g.floor||g.drop?.raid))options.push(['World map',()=>{pause();run.claims.world.map()}]);
    if(!g.hall&&!g.mine&&!g.woods&&known('harbor')&&!g.floor&&g.equipped>=0)options.push(['Harbor',()=>{pause();run.claims.world.map(true);run.openHarbor()}]);
    if(g.drop?.raid&&!g.drop.raid.defense)options.push(['Raid map',()=>{pause();run.claims.world.atlas()}]);
    if(g.drop)options.push(['Backpack',()=>{pause();run.claims.openPack()}]);
    if(g.drop&&!g.drop.raid)options.push(['Field chart',()=>{pause();run.claims.chart()}]);
    if(g.floor)options.push([g.drop?'Abandon claim':'Return to town',confirmReturn]);
    else options.push(['New keeper',confirmNew]);
    const place=g.hall?'Town Hall':g.mine?'Abandoned Mine':g.woods?woodland.names[g.grove||0]:g.drop?g.drop.node.name:g.floor?spireArt.names[g.floor-1]:'The Sanctuary';
    ui.menu('Emberwild','<p>'+(known('inventory')?place+' · Level '+g.level:g.mine||g.woods?place:campaign.heading(g))+'</p>'+
      (canSave?'':'<p>Saving unavailable</p>'),options)
  }
  function cinematic(id,done){
    idleKeys();pending=0;last=performance.now();
    journey.start(g,t,id,()=>{
      idleKeys();last=performance.now();lock=last+180;done()
    })
  }
  function openGuide(page=0){
    if(journey.playing||!['play','lodge'].includes(g.mode))return;
    if(guidePage<0){
      guidePaused=freeze;freeze=true;idleKeys();audioEngine.pause(true);
      journey.hideTip()
    }
    guidePage=page;$('overlay').scrollTop=0;
    panels.guide(run,{page,touch:coarse(),enabled:journey.enabled,change:openGuide,close:closeGuide,
      toggle:()=>{journey.toggle();openGuide(page)},
      replay:()=>{
        $('overlay').hidden=true;audioEngine.start();audioEngine.pause(false);
        cinematic(-1,()=>{
          if(g.mode==='play')render(g,t,fx,flash,hidden,g.drop?run.claims.points():[]);
          audioEngine.pause(true);openGuide(page)
        })
      }
    })
  }
  function closeGuide(){
    guidePage=-1;idleKeys();last=performance.now();
    if(guidePaused){pauseMenu();return}
    freeze=false;$('overlay').hidden=true;audioEngine.pause(false)
  }
  $('lodgeGuide').onclick=()=>openGuide();
  function mute(){
    muted=!muted;audioEngine.setMuted(muted);ui.label('sound',muted?'Unmute (N)':'Mute (N)',muted?'mute':'sound')
  }
  function full(){
    if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
    else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>notice('Fullscreen is unavailable in this view.'));
    else notice('Fullscreen is unavailable in this view.')
  }
  function hide(){
    paintedRevision=-1;
    hidden=!hidden;for(let id of ['hud','touch','stats','context','notice','rewards','lesson','crossing'])$(id).style.visibility=hidden?'hidden':'';
  }
  $('artCast').onclick=()=>act('KeyX');
  const useCode=near=>near?.kind==='loot'?'KeyZ':'KeyE';
  $('context').onclick=()=>{
    if(aboard()){run.interact(W);return}
    if(!playing())return;
    const near=run.action(W);
    if(near)act(useCode(near))
  };
  $('bagToggle').onclick=()=>{if(playing())g.trial?pause():run.inventory()};
  $('skipJourney').onclick=()=>{if(aboard())run.claims.world.passage.land()};
  $('leaveRoom').onclick=()=>{if(aboard())run.claims.world.passage.leave()};
  $('masteryToggle').onclick=()=>{if(playing())run.inventory('mastery')};
  const cover=document.createElement('canvas');
  cover.width=cover.height=20;
  questBook.icon(cover);
  const shortcut=document.createElement('kbd');shortcut.textContent='Q';
  $('questsToggle').append(cover,shortcut);
  $('questsToggle').onclick=()=>{if(playing())run.openQuests()};
  $('mapToggle').onclick=()=>{if(playing())run.claims.world.map()};
  $('raidMapButton').onclick=()=>{if(playing())run.claims.world.atlas()};
  $('drink').onclick=()=>{if(playing())run.drink()};
  $('pause').onclick=pause;$('full').onclick=full;$('sound').onclick=mute;
  if(!document.fullscreenEnabled)$('full').hidden=true;
  document.addEventListener('fullscreenchange',()=>{
    let isFull=!!document.fullscreenElement;
    ui.label('full',isFull?'Exit fullscreen (F)':'Fullscreen (F)',isFull?'small':'full')
  });
  function direction(){return (key('KeyD')||key('ArrowRight')?1:0)-(key('KeyA')||key('ArrowLeft')?1:0)}
  function pickUp(keyboardTap=false){
    nextPickup=t+.1;
    // Collect immediately. Only a short release can open the pack, so
    // holding Z through gaps between piles never interrupts movement.
    const picked=run.pickup();
    if(picked&&!g.packFocus)packTapUntil=0;
    else if(keyboardTap&&g.drop&&run.canPickup())packTapUntil=performance.now()+250
  }
  function act(code,keyboard=false){
    if(aboard()){
      if(code==='KeyE'){goal=null;run.interact(W)}
      if(code==='KeyW')run.claims.world.passage.jump();
      return
    }
    if(!playing())return;
    if(code!=='KeyA'&&code!=='KeyD'&&code!=='ArrowLeft'&&code!=='ArrowRight')pacing.press(performance.now());
    audioEngine.start();run.begin();
    if(code==='KeyE'){
      // Never activate a different object behind a distant preview.
      const over=hovered();
      hover=null;
      if(g.drop||!over||over.x===run.action(W)?.x)run.interact(W,!keyboard)
    }
    if(code==='KeyZ')pickUp(keyboard);
    if(code==='KeyW')run.pressMove('jump');
    if(code==='KeyS'||code==='ArrowDown')run.descend();
    if(code==='KeyJ')run.attack(direction());
    if(code==='KeyR')run.mount();
    if(code==='Space'){goal=null;run.pressMove('dodge',direction())}
    if(code==='KeyX'&&known('mastery'))run.growth.invoke();
    if(code==='KeyC'&&known('healing'))run.drink();
    if(code==='KeyQ')g.trial?leavePractice():g.homeDemo&&!g.floor?pause():confirmReturn()
  }
  function handleKey(ev){
    if(ev.gamepad){hover=null;goal=null}
    let code=ev.code;
    if(ev.altKey||ev.ctrlKey||ev.metaKey)return;
    if(window.harbor?.key(ev)||window.gameAccess?.key(ev))return;
    if(window.ferryBook?.key(ev))return;
    if(window.audioPanel?.key(ev))return;
    if(journey.playing){
      ev.preventDefault();
      if(!ev.repeat){
        if(['Escape','Space','Enter'].includes(code))journey.finish();
        if(code==='KeyN')mute()
      }
      return
    }
    if(g.mode==='quests'&&code!=='Tab'){questBook.key(ev);return}
    if(g.mode==='spyglass'&&spyglass.key(ev))return;
    if(g.mode==='talk'&&homeChat.key(ev))return;
    if(g.mode==='carpentry'&&cabinMenu.key?.(ev)){ev.preventDefault();return}
    if(g.mode==='pack'||g.mode==='extract'){
      if(code==='KeyZ'||(g.mode==='extract'&&code==='KeyE')){
        ev.preventDefault();if(!ev.repeat)run.close();return
      }
      if(packView.key?.(ev)){ev.preventDefault();return}
    }
    if(!$('overlay').hidden&&!$('simple').hidden&&typeof insignia!=='undefined'&&insignia.navigate(ev))return;
    if(code==='Tab'&&!$('overlay').hidden){
      const scope=$('panel').hidden?$('options'):$('panel');
      const choices=[...scope.querySelectorAll('button')].filter(el=>!el.disabled&&!el.hidden&&!el.closest?.('[hidden]')&&el.tabIndex!==-1);
      if(choices.length){
        const current=choices.indexOf(document.activeElement);
        const target=ev.shiftKey?(current<=0?choices.length-1:current-1):(current+1)%choices.length;
        ev.preventDefault();choices[target].focus()
      }
      return
    }
    if(guidePage>=0){
      if(['ArrowLeft','ArrowRight','Escape','Slash'].includes(code)){
        ev.preventDefault();if(ev.repeat)return;
        if(code==='Escape'||code==='Slash')closeGuide();
        else{
          const count=journeyBook.pageCount(g);
          openGuide((guidePage+(code==='ArrowLeft'?count-1:1))%count)
        }
      }
      return
    }
    if(g.mode==='create'){
      if(code==='Escape'&&g.lodge.started&&!ev.repeat){ev.preventDefault();house.cancel()}
      if(code==='Enter'&&ev.target===document.body&&!ev.repeat){ev.preventDefault();$('creator').requestSubmit()}
      return
    }
    if(!ev.repeat){
      if(g.trial&&['KeyI','KeyB','KeyK','KeyM','KeyV','Slash','KeyQ','Escape'].includes(code)){
        ev.preventDefault();
        if(code==='KeyQ'||g.mode==='dead')leavePractice();
        else pause();
        return
      }
      if(code==='KeyQ'&&g.campaign?.town&&!freeze){
        ev.preventDefault();run.openQuests();return
      }
      if(code==='KeyB'&&!known('inventory')&&playing()&&g.campaign?.town){
        ev.preventDefault();run.cycleBlade();return
      }
      if((code==='KeyT'&&!known('harbor'))||(code==='KeyL'&&!known('journal'))||
          (code==='KeyM'&&!known('map'))||(code==='KeyK'&&!known('mastery'))||
          ((code==='KeyI'||code==='KeyB')&&!known('inventory')))return;
      if(code==='KeyT'&&!g.hall&&!g.mine&&!g.woods&&!g.trial&&!freeze&&!g.drop&&!g.floor&&g.equipped>=0&&(playing()||g.mode==='sea')){
        ev.preventDefault();if(playing())run.claims.world.map(true);run.openHarbor(g.chartSite);return
      }
      if(code==='KeyL'&&!g.trial&&!freeze&&g.equipped>=0&&
          (playing()||['report','ashes','sea','heartfire'].includes(g.mode))){
        ev.preventDefault();openBook(g.drop?.raid?.site||0);return
      }
      if(code==='Slash'&&(playing()||g.mode==='lodge')){ev.preventDefault();openGuide();return}
      if(code==='KeyF'){full();return}
      if(code==='KeyN'){mute();return}
      if(g.mode==='sea'&&panels.seaKey(code)){ev.preventDefault();return}
      if(code==='KeyM'&&!freeze){
        ev.preventDefault();
        if(g.mode==='sea')run.close();
        else if(g.mode==='raidplan'){run.close();run.claims.world.map()}
        else if(g.drop&&!g.drop.raid){if(g.mode==='chart')run.close();else run.claims.chart()}
        else run.claims.world.map();
        return
      }
      if(code==='KeyV'&&!freeze&&g.drop){
        ev.preventDefault();
        if(g.mode==='chart'||g.mode==='raidplan')run.close();
        else if(g.drop.raid)run.claims.world.atlas();
        else run.claims.chart();
        return
      }
      if((code==='KeyI'||code==='KeyB'||code==='KeyK')&&!freeze){
        ev.preventDefault();
        const study=code==='KeyK';
        if(g.mode==='bag'){
          if(study===($('panel').className==='mastery'))run.close();
          else panels.page(run,study)
        }else{
          if(g.mode==='shop')run.close();
          run.inventory(study?'mastery':'equipment')
        }
        return
      }
      if(code==='Escape'&&run.close()){ev.preventDefault();return}
    }
    if(inside()){
      if(['Enter','ArrowRight','ArrowLeft','ArrowUp','ArrowDown','ShiftLeft','ShiftRight','KeyA','KeyD','KeyW','KeyS','KeyE','Digit1','Digit2','Digit3'].includes(code)){
        ev.preventDefault();if(!ev.repeat){if(!ev.gamepad)keys.add(code);house.key(code)}
      }
      return
    }
    if(aboard()&&(code==='Enter'||codeList.includes(code))){
      ev.preventDefault();
      if(ev.repeat)return;
      if(code==='Enter'&&g.passage.site){run.claims.world.passage.land();return}
      if(!ev.gamepad)keys.add(code);act(code);return
    }
    if(!ev.repeat){
      if(code==='KeyP'||code==='Escape'){pause();ev.preventDefault();return}
      if(code==='KeyG'){$('stats').hidden=!$('stats').hidden;return}
      if(code==='KeyH'){hide();return}
    }
    if(!playing()){if((ev.repeat||performance.now()<lock)&&(code==='Space'||code==='Enter'))ev.preventDefault();return}
    if(!codeList.includes(code))return;
    ev.preventDefault();if(ev.repeat)return;
    if(!ev.gamepad)keys.add(code);
    if(!code.startsWith('Shift'))act(code,!ev.gamepad)
  }
  addEventListener('keydown',handleKey);
  addEventListener('keyup',ev=>{
    keys.delete(ev.code);
    if(ev.code!=='KeyZ'||!packTapUntil)return;
    const tap=performance.now()<=packTapUntil;
    packTapUntil=0;
    if(tap&&playing()&&g.drop&&run.canPickup())run.claims.openPack()
  });
  addEventListener('blur',()=>{idleKeys();if(g.active&&playing())pause()});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){idleKeys();if(g.active&&playing())pause();audioEngine.pause(true)}
    else if(!freeze||journey.playing)audioEngine.pause(false);
    last=performance.now()
  });
  document.querySelectorAll('[data-hold]').forEach(el=>{
    el.addEventListener('pointerdown',ev=>{
      ev.preventDefault();if(journey.playing||freeze||!playing()&&g.mode!=='lodge'&&!aboard())return;
      el.setPointerCapture(ev.pointerId);
      const code=el===$('buildTouch')&&playing()?useCode(run.action(W)):el.dataset.hold;
      holds.set(ev.pointerId,code);el.classList.add('down');
      if(g.mode==='lodge'){house.key(el.dataset.hold);return}
      if(['KeyA','KeyD'].includes(el.dataset.hold))controlStart=t;
      act(el===$('mountTouch')&&dodgeButton()?'Space':code)
    });
    function clear(ev){el.classList.remove('down');holds.delete(ev.pointerId)}
    el.onpointerup=el.onpointercancel=el.onlostpointercapture=clear
  });
  // Aim in the same pixel grid as the keeper. The camera leads movement,
  // so the center of the viewport is not the center of the character.
  function mouseAim(){
    const delta=W*(mouseX/innerWidth-.5)-(g.x-g.cam);
    return abs(delta)<2?g.facing:Math.sign(delta)
  }
  function endMouse(ev){
    if(mouseId!==ev.pointerId)return;
    mouseId=null
  }
  screenCanvas.addEventListener('pointerup',endMouse);
  screenCanvas.addEventListener('pointercancel',endMouse);
  screenCanvas.addEventListener('lostpointercapture',endMouse);
  screenCanvas.addEventListener('pointerleave',()=>{hover=null});
  screenCanvas.addEventListener('pointermove',ev=>{
    if(playing()&&ev.pointerType==='mouse'&&!ev.buttons){
      hover={x:ev.clientX,y:ev.clientY,cam:g.cam}
    }
    if(mouseId!==ev.pointerId)return;
    if(!(ev.buttons&1))endMouse(ev);
    else mouseX=ev.clientX
  });
  screenCanvas.addEventListener('contextmenu',ev=>ev.preventDefault());
  screenCanvas.addEventListener('pointerdown',ev=>{
    if(aboard()){
      ev.preventDefault();audioEngine.start();
      const s=g.passage,target=s.cam+W*(ev.clientX/innerWidth-.5);
      const p=run.claims.world.passage.near();
      if(p&&abs(p.x-target)<18)act('KeyE');
      else goal=clamp(target,-154,154);
      return
    }
    if(!playing()||(ev.button!==0&&ev.button!==2))return;
    if(ev.button===0)pacing.press(performance.now());
    ev.preventDefault();hover=null;audioEngine.start();run.begin();
    if(ev.pointerType!=='touch'&&ev.button===0){
      mouseId=ev.pointerId;mouseX=ev.clientX;
      screenCanvas.setPointerCapture(mouseId);
      run.attack(mouseAim());return
    }
    const target=g.cam+W*(ev.clientX/innerWidth-.5);
    if(ev.pointerType==='touch'){
      if(abs(g.x-target)<19){const near=run.action(W);act(near?useCode(near):'KeyJ');return}
      if(g.woods||g.mine){
        const tree=g.mine?mine.nearest(g):woodland.nearest(g);
        if(tree&&abs(tree.x-target)<25&&abs(tree.x-g.x)<=gear[g.equipped].reach+10){
          run.attack(Math.sign(tree.x-g.x));return
        }
      }
      if(g.enemies.some(e=>abs(e.x-target)<21&&abs(e.x-g.x)<=gear[g.equipped].reach+18)){
        run.attack(Math.sign(target-g.x));return
      }
    }
    const bound=g.drop?.node.half||303,a=g.drop?.raid;
    if(a?.town&&!a.defense){
      const [west,east]=districts.limits(a.town,g.drop.age);
      goal=clamp(target,west,east)
    }else goal=g.hall?clamp(target,-185,185):g.mine?clamp(target,mine.west,mine.east):g.woods?clamp(target,woodland.west,woodland.east):g.floor?clamp(target,-bound,bound):clamp(target,g.campaign?.stage?-128:-95,1040)
  });
  // Pointer previews use the object's silhouette, never the full interaction
  // radius. Moving the camera clears stale hovers, including after a dash.
  function hovered(sites){
    if(!hover)return null;
    if(abs(hover.cam-g.cam)>3){hover=null;return null}
    const x=round(g.cam)+hover.x*W/innerWidth-floor(W/2),y=hover.y*H/innerHeight-offset-round(g.drop?.raid?.town?.foundry?.rise||0);
    const a=run.actionAt(W,x,true,sites);
    if(!a)return null;
    const base=218-(a.y||0)-streetHeight(g,a.x);
    if(y>base)return null;
    const height=a.kind==='entry'?144:a.kind==='shop'?106:a.kind==='talk'?37:84;
    return y>base-height?a:null
  }
  function updateHUD(delta,sites){
    firstGoal();
    const art=g.floor&&known('mastery')&&run.growth.art(),button=$('artCast');
    if(button.hidden!==!art)button.hidden=!art;
    if(art){
      const ready=g.focus>=100&&!g.cleared,width=g.focus+'%';
      if(button.disabled!==!ready)button.disabled=!ready;
      text('artTitle',art.art+'  ·  X');
      if($('artFill').style.width!==width)$('artFill').style.width=width;
      if(button.dataset.art!==art.name){button.dataset.art=art.name;button.style.setProperty('--light',art.tint)}
    }
    if(g.floor){
      const e=g.enemies[0],boss=e?.boss;
      if(g.drop?.raid){
        const a=g.drop.raid,bar=$('balance'),city=a.town;
        const position=city.lane==='spire'?city.gate:city.lane==='vault'?-130:g.x;
        // The foundry folds back over the city. Keep progress anchored
        // to the casting sequence while walking back to the great bell.
        const castRoom=city.foundry?.cast;
        const at=!castRoom?clamp((position-city.landing)/(city.heart-city.landing)):
          city.lane==='spire'?.57+.09*clamp(g.lift/372):
          city.lane==='forge'?.66+(castRoom.rung?.18:castRoom.cooled?.12:castRoom.poured?.06:0):
          city.breach&&position>=city.gate-50?.86+.14*clamp((position-city.gate)/(city.heart-city.gate)):
          .57*clamp((position-city.landing)/(city.gate-city.landing));
        if(!a.defense){
          const waypoint=raidAtlas.bearing(g);
          const map=$('raidMapButton'),hideMap=city.duel||g.drop.arrival>0;
          if(map.hidden!==hideMap)map.hidden=hideMap;
          text('raidMapButton',waypoint||(coarse()?'Raid map':'Raid map  ·  V'));
          map.classList.toggle('active',!!waypoint)
        }
        const duel=boss&&e.lordSite&&!a.defense;
        const cast=duel&&(e.cast||e.dash),combo=duel&&e.sequence;
        const opening=duel&&e.exposed>0;
        const move=city.royal?.title||cast?.title||(combo&&e.lastSpell);
        const beat=combo?'  ·  '+(combo.beat+1)+'/'+combo.moves.length:'';
        const label=!duel?'':opening?(e.openHit?'Open  ·  Strike now':'Recovering'):move?move+beat:e.finale?'Phase III':e.hp<=e.max/2?'Frenzy':'Guard up';
        text('floorTitle',a.defense?g.drop.node.name:duel?e.name:districts.zone(city,g.x));
        const prize=a.defeated&&!a.defense&&g.drop.loose.find(item=>item.prize&&!item.discarded&&item.room===g.drop.room);
        const prompt=prize&&(abs(prize.wx-g.x)<=46?(coarse()?'Use':'Z')+'  ·  Pack '+prize.name:
          prize.wx<g.x?'←  '+prize.name:prize.name+'  →');
        const firstRun=city.expedition?city.expedition.stage===0:
          !known('inventory')&&a.site===1&&city.lane==='street'&&!city.inner&&g.x<city.stores[0]+76&&!city.lamps&&!a.defeated;
        const errand=firstRun&&(city.lane!=='street'?'Return to the street  ·  V':a.wood||a.food?
          (run.claims.world.canReturn()?'Board with the supplies':'Carry supplies west to the blimp'):
          g.x<city.stores[0]?'Gather timber east of the wharf':'Gather timber or provisions  ·  V');
        text('foes',a.defense?run.claims.world.defenseText():duel?label:boss?city.royal?.title||e.name:
          prompt||errand||(a.drained?'Blimp at the castle':a.defeated?'Take the fire to the east':watchTactics.cue(g)||districts.objective(city,g.x)));
        const charge=!duel?0:opening?e.exposed/e.openSpan:city.royal?city.royal.age/city.royal.time:
          e.cast?1-e.cast.left/e.cast.time:combo?1:0;
        const width=round(duel?100*clamp(charge):100*at)+'%';
        if(bar.style.width!==width)bar.style.width=width;
        const meter=duel?opening?'open':'cast':'road';
        if(bar.dataset.alert!==meter){
          bar.dataset.alert=meter;bar.style.background=meter==='open'?'#88ffda':meter==='road'?'#ffcf83':'#ff7360'
        }
        if($('strain').hidden!==!!a.defense)$('strain').hidden=!!a.defense
      }else if(g.drop){
        const d=g.drop,s=Math.ceil(d.stability);
        text('floorTitle',(d.node.side?'◇':(d.room+1)+' / 6')+'  ·  '+d.node.name);
        const goal=islands[d.island].key;
        const errand=g.cleared&&d.node.boss?((g.haven.restored&(1<<d.island))||d.goods.includes(goal)?'East skiff':'Collect '+treasures[goal]):
          g.cleared&&d.node.lever&&!d.taken[d.room+':lever']?d.node.lever+' above':d.rescued?'Mira':'';
        text('foes',boss?e.name:s+'% stable'+(errand?'  ·  '+errand:''));
        const bar=$('balance'),w=s+'%';
        if(bar.style.width!==w||bar.dataset.alert!==undefined){
          delete bar.dataset.alert;
          bar.style.width=w;bar.style.background=s<=20?'#ff7463':s<=50?'#f9b05f':'#8ce6df'
        }
      }else if(g.trial){
        text('floorTitle',armors[g.armor].name+'  ·  Practice '+g.trialRound);
        text('foes',g.cleared?'Next wave':g.trial.cue)
      }else{
        text('floorTitle','Floor '+g.floor+'  ·  '+spireArt.names[g.floor-1]);
        text('foes',g.cleared?(g.floor===topFloor?'Summit':'Cleared'):boss?encounters.names[e.tier-1]:'')
      }
      if($('bossBar').hidden!==!boss)$('bossBar').hidden=!boss;
      const lord=String(e?.lordSite||'');
      if($('clock').dataset.lord!==lord)$('clock').dataset.lord=lord;
      if(boss){
        const width=100*e.hp/e.max+'%';
        if($('bossFill').style.width!==width)$('bossFill').style.width=width
      }
      const fraction=round(100*(1-g.dodgeCD/(g.dodgeSpan||1)))+'%';
      if($('dodgeFill').style.width!==fraction)$('dodgeFill').style.width=fraction
    }
    const near=run.action(W,sites),over=g.drop&&near?null:hovered(sites);
    if(!hidden&&!g.trial&&!g.homeDemo)journey.hints(g,delta,near);
    const use=$('buildTouch'),kind=near?.kind||'none';
    const label=kind==='loot'?'Pick up':near?.text||(g.drop?'Backpack':'Interact');
    if(use.dataset.kind!==kind||use.disabled!==(!near&&!g.drop)||use.getAttribute('aria-label')!==label){
      use.dataset.kind=kind;use.disabled=!near&&!g.drop;
      use.setAttribute('aria-label',label)
    }
    const a=g.swing?null:g.drop?near||over:over||near;
    if(a){
      const sx=(floor(W/2)+a.x-round(g.cam))*innerWidth/W;
      const screenLift=(a.y||0)+streetHeight(g,a.x)-round(g.drop?.raid?.town?.foundry?.rise||0);
      const y=a.kind==='shop'?134:a.kind==='dock'?100:a.kind==='talk'?157:a.kind==='loot'?164-screenLift:g.drop?Math.max(42,150-screenLift):g.floor?124:131;
      ui.prompt('context',a.text,near?.x===a.x&&!coarse()?useCode(a).slice(3):'',sx,(offset+y)*innerHeight/H,innerWidth,near?.x===a.x)
    }else ui.prompt('context','');
    if(noticeEnd&&t>noticeEnd){$('notice').style.opacity='0';noticeEnd=0}
  }
  function update(dt){
    if(!playing()||document.hidden)return;
    t+=dt;let dir=direction();
    let fast=key('ShiftLeft')||key('ShiftRight')||(holds.size&&t-controlStart>.4);
    if(dir||!g.active)goal=null;
    if(goal!==null){
      let d=goal-g.x;
      if(abs(d)<4+g.v*g.v/2300)goal=null;else{dir=Math.sign(d);fast=abs(d)>95}
    }
    const stopped=g.hitStop>0;
    run.tick(dt,dir,fast,mouseId!==null||key('KeyJ'),mouseId!==null?mouseAim():0,key('KeyW'),window.gameAccess.repeat);
    if(g.trial&&playing()&&!stopped)run.afterTick(dt);
    impact.tick(dt,g,fx);
    if(!playing())return;
    // Repeat on simulation time, independent of keyboard auto-repeat and rendering.
    if(g.floor&&key('KeyZ')&&t>=nextPickup-1e-8)pickUp();
    flash=Math.max(0,flash-dt*2.6);
    for(let i=fx.length-1;i>=0;i--){
      let o=fx[i];
      if(stopped&&o.kind==='aura'&&o.id==='undertide')continue;
      o.age+=dt;
      if(o.age>o.life){fx.splice(i,1);continue}
      if(o.vx!=null){o.x+=o.vx*dt;o.y+=o.vy*dt;o.vy+=o.gravity*dt}
    }
    ui.floatRewards(dt,g.cam,g);
    audioEngine.update(g.floor ? .9 : g.light,g.floor?0:clamp(1-abs(g.x-226)/110),abs(g.v)/183)
  }
  function passageFrame(delta){
    const p=run.claims.world.passage,s=g.passage;
    let dir=direction();
    if(dir)goal=null;
    if(goal!==null){
      const d=goal-s.x;
      if(abs(d)<4+s.v*s.v/2500)goal=null;
      else dir=Math.sign(d)
    }
    t+=delta;
    const fast=key('ShiftLeft')||key('ShiftRight')||(holds.size&&t-controlStart>.4);
    // Keep walking and collision steps small, while the ship's clock tracks
    // elapsed seconds even at a low display refresh rate.
    for(let dt=delta;dt>1e-9&&aboard();dt-=1/60)p.tick(Math.min(dt,1/60),dir,fast,W);
    if(!aboard())return;
    drawPassage(g,c,W,H);
    audioEngine.update(s.kind==='deck' ? .35 : .54,s.kind==='deck'?0:.7,abs(s.v)/180);
    const near=p.near(),room=s.kind==='room',deck=s.kind==='deck';
    const alert=s.home&&g.realm.watch;
    $('crossing').classList.toggle('raidAlert',!!alert);
    text('crossingTitle',room?s.id===4&&g.campaign?.town?'Observatory':roomNames[s.id]:alert?'Sanctuary under attack':s.home?'Sanctuary':s.firstFlight?'A light in the fog':shores[(s.shipTo||s.site)-1].name);
    const lamp=s.firstFlight&&deck?(s.answered?'Windows light up':'Signal lamp to the right'):'';
    text('crossingInfo',room?s.id===4&&g.campaign?.town&&g.campaign.flight===2?'Telescope  ·  E':'':(lamp||(deck?'Upper deck':'Cabin'))+'  ·  '+Math.ceil(s.duration-s.t)+'s');
    if(!room){
      const width=round(s.k*100)+'%';
      if($('skyDistance').style.width!==width)$('skyDistance').style.width=width
    }
    const use=$('buildTouch'),label=near?.text||'Interact';
    if(use.disabled!==!near)use.disabled=!near;
    if(use.getAttribute('aria-label')!==label)use.setAttribute('aria-label',label);
    if(near&&(!s.sitting||s.t-s.satAt<2||coarse()))ui.prompt('context',near.text,coarse()?'':'E',(.5+(near.x-s.cam)/W)*innerWidth,(.72-66/H)*innerHeight,innerWidth,true);
    else ui.prompt('context','');
    if(noticeEnd&&t>noticeEnd){$('notice').style.opacity='0';noticeEnd=0}
  }
  function frame(now){
    if(!document.hidden)pad.poll(now);
    let delta=pacing.elapsed(now,last,aboard());last=now;
    const before=performance.now();
    if(!document.hidden&&!reduced.matches&&!$('overlay').hidden&&!$('simple').hidden)insignia.paint(now);
    if(journey.playing){
      if(!document.hidden)journey.paint(delta)
    }else if(!document.hidden&&guidePage>=0)panels.paint(delta);
    else if(!freeze&&!document.hidden){
      // All outdoor animation and particles advance on simulation ticks.
      // Fast monitors can request two or three copies of an identical scene.
      // New scenes and resizes still get their first frame immediately.
      if(playing()){
        pending+=delta;hudTime+=delta;
        if(!pacing.due(pending,paintedRevision!==viewportRevision)){
          benchmark+=delta;requestAnimationFrame(frame);return
        }
      }
      audioEngine.place?.(g,t);
      if(inside()){
        house.draw(delta,key);
          if(!hidden&&g.mode==='lodge'&&!g.waking)journey.hints(g,delta)
      }
      else if(aboard())passageFrame(delta);
      else if(g.mode==='talk'){
        if(paintedRevision!==viewportRevision){render(g,t,fx,0,hidden);paintedRevision=viewportRevision}
      }
      else if(playing()){
        while(pending+1e-9>=step&&playing()){pending=Math.max(0,pending-step);update(step)}
        if(playing()){
          // Resolve drops and landmarks once, then discard this view. Button
          // events between frames always query live state for their actions.
          const sites=g.drop?run.claims.points():undefined;
          render(g,t,fx,flash,hidden,sites);updateHUD(hudTime,sites);
          pacing.painted();
          paintedRevision=viewportRevision;hudTime=0
        }
      }else if(g.mode==='anvil')anvil.paint(delta);
      else if(g.mode==='projects')houseProjects.paint(delta);
      else if(g.mode==='quests')questBook.paint(delta);
      else if(g.mode==='spyglass')spyglass.paint(delta);
      else if(window.harbor.visible)window.harbor.advance(delta);
      else panels.paint(delta);
      let cost=performance.now()-before;
      paint+=cost;slowest=Math.max(slowest,cost);frames++;benchmark+=delta;
      if(benchmark>=1){
        if(!$('stats').hidden)$('stats').textContent=round(frames/benchmark)+' fps · '+(paint/frames).toFixed(1)+' ms avg · '+slowest.toFixed(1)+' ms peak'+pacing.metric();
        benchmark=0;paint=0;slowest=0;frames=0
      }
    }
    requestAnimationFrame(frame)
  }
  // Opening an isolated demonstration also skips reading the keeper's save.
  // Development scenes are local, throwaway tests. Published URLs and
  // the offline game always use the keeper's single campaign.
  const localScene=['127.0.0.1','localhost','[::1]'].includes(window.location?.hostname)?window.location.search:'';
  const exhibit=localScene.match(/^\?(harbor|storm|trail)=([a-z]+)$/i);
  if(exhibit&&(exhibit[1]==='harbor'?['trade','onward'].includes(exhibit[2]):storms.includes(exhibit[2]))){
    canSave=false;start(null,(exhibit[1]==='harbor'?'':exhibit[1]+'-')+exhibit[2]);requestAnimationFrame(frame);return
  }
  const story=localScene.match(/^\?story=(ione|bellwake)$/)?.[1];
  if(story){
    canSave=false;start(null,story);requestAnimationFrame(frame);return
  }
  const street=localScene.match(/^\?home=([a-z]+)$/i)?.[1].toLowerCase();
  if(street&&Object.hasOwn(homeLife.stations,street)){
    canSave=false;start(null,street);requestAnimationFrame(frame);return
  }
  const sample=localScene.match(/^\?practice=([a-z]+)$/i)?.[1].toLowerCase();
  const preview=sample&&treasury.builds.find(b=>armors[b.armor].name.toLowerCase()===sample);
  if(preview){
    canSave=false;practice(preview);requestAnimationFrame(frame);return
  }
  window.gameAccess.init(true);
  try{
    const mix=JSON.parse(localStorage.getItem(mixKey)||'null');
    if(mix)for(const key of ['music','world','effects'])audioEngine.level(key,mix[key])
  }catch{}
  const seed=(Math.random()*0x7fffffff)|0;
  const loaded=keeper.load(saved=>newRun(seed,onEvent,saved,createClaims));
  canSave=keeper.writable;start(loaded.saved,'',loaded.run);
  if(keeper.message)notice(keeper.message,5);
  requestAnimationFrame(frame)
})();
