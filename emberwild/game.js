'use strict';
(()=>{
  let run,g,fx=[],flash=0,t=0,last=0,pending=0,hidden=false,freeze=false,muted=false;
  let noticeEnd=0,lastNotice=-1,controlStart=0,lock=0,benchmark=0,frames=0,paint=0,slowest=0,goal=null;
  let mouseId=null,mouseX=0,hover=null,nextPickup=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const keys=new Set(),holds=new Map(),codeList=['KeyA','KeyD','KeyE','KeyZ','KeyW','KeyS','ArrowDown','ArrowRight','ArrowLeft','ShiftLeft','ShiftRight','KeyJ','KeyR','KeyQ','Space','KeyC','KeyX'];
  const coarseQuery=matchMedia('(pointer:coarse),(max-width:600px)');
  const coarse=()=>coarseQuery.matches;
  const key=code=>{
    if(keys.has(code))return true;
    if(holds.size)for(const value of holds.values())if(value===code)return true;
    return false
  };
  const step=1/60;
  let paintedRevision=-1,hudTime=0;
  const journey=createJourney(reduced,persist,coarse);
  let guidePage=-1,guidePaused=false;
  const playing=()=>!freeze&&!journey.playing&&g.mode==='play';
  const aboard=()=>!freeze&&!journey.playing&&g.mode==='passage';
  const inside=()=>g.mode==='create'||g.mode==='lodge';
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
    goal=null;hover=null;keys.clear();holds.clear();controlStart=nextPickup=0;house.clear();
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
  const saveKey='emberwild-sanctuary-v1';
  let canSave=true;
  function persist(){
    if(!canSave)return;
    try{
      const data=run.save();
      if(data)localStorage.setItem(saveKey,JSON.stringify({...data,guide:journey.record()}))
    }catch{
      if(canSave)notice('Save unavailable in this browser');
      canSave=false
    }
  }
  function stock(){
    text('coins',String(g.coins+(g.drop?.coins||0)));text('level','Lv '+g.level);
    $('xpFill').style.width=(g.level===g.cap?100:g.xp/xpCost(g.level)*100)+'%';
    $('xpTrack').setAttribute('aria-label',g.level===g.cap?'Max level':g.xp+' / '+xpCost(g.level)+' XP');
    text('pointFlag','+'+g.points);$('pointFlag').hidden=!g.points;
    text('bottles',String(g.potions));
    $('drink').disabled=!g.potions||g.health>=g.max;
    ui.life(g.health,g.max);
    const raid=g.drop?.raid;
    $('emberCount').hidden=!g.drop;
    if(raid)text('emberCount','Hold  ·  '+raid.embers+' embers  '+raid.wood+' wood  '+raid.food+' food');
    else if(g.drop)text('emberCount',g.drop.cinders+' Cinders  ·  '+g.drop.pack.used+'/'+run.claims.space(g.drop.kit)+(g.drop.ward?'  ·  Ward':''));
    const stores=$('homeStock');
    stores.hidden=!!g.floor&&!raid;
    const stamp=[g.realm.embers,g.realm.wood,g.realm.food].join('/');
    if(stores.dataset.stamp!==stamp){
      stores.dataset.stamp=stamp;stores.replaceChildren(panels.stores(g.realm))
    }
  }
  const dodgeButton=()=>g.floor||!g.mounted&&(g.lift>0||g.vy!==0);
  function movementButton(){
    const roll=dodgeButton();
    ui.label('mountTouch',roll?'Dodge':g.mounted?'Dismount':'Mount',roll?'dodge':'mount')
  }
  function controls(){
    movementButton();
    text('playerName',g.name);
    const el=$('weapon');
    if(el.dataset.item!==String(g.equipped)){
      el.dataset.item=String(g.equipped);
      el.width=16;el.height=16;el.setAttribute('aria-label',gear[g.equipped]?.name||'Unarmed');
      if(g.equipped>=0)arms.mini(el.getContext('2d'),g.equipped)
    }
    $('strain').hidden=!g.drop;
    $('clock').hidden=!g.floor;$('dodgeTrack').hidden=!g.floor;
    $('mapToggle').hidden=!!g.floor&&!g.drop?.raid;
    $('raidMapButton').hidden=!g.drop?.raid||g.drop.raid.defense;
    stock()
  }
  function onEvent(id,a,b,weapon){
    switch(id){
      case 'scene':idleKeys();$('context').hidden=true;break;
      case 'district':fx=[];flash=0;impact.reset();ui.rewards.length=0;$('rewards').replaceChildren();break;
      case 'breach':burst(a,181,['#fff4bd','#fcb35b','#ffdbc3'],28,65);break;
      case 'newKeeper':start();break;
      case 'aura':aura.trigger(fx,a,b);break;
      case 'message':notice(a,b);break;
      case 'sound':audioEngine.play(a);break;
      case 'essence':
        burst(a,193,['#ff7f43','#ffe490','#ffffdc'],15,41);
        ui.collect(a,b.n,b.xp,true,b.parts);break;
      case 'harvest':
        stock();burst(a,198-(b||0),['#ffae54','#fff6cb','#ffd068'],24,43);break;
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
      case 'equip':controls();break;
      case 'mount':controls();audioEngine.play('mount');break;
      case 'treasure':if(!g.floor||g.floor%5)audioEngine.play('dawn');break;
      case 'clear':if(a%5)audioEngine.play('crystal');break;
      case 'heal':
        audioEngine.play('crystal');
        if(g.mode==='play')burst(a,199-g.lift,['#8fffb1','#ffefac'],17,36);
        break;
      case 'pickup':{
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
        audioEngine.play('dodge');burst(a,(g.airDashUsed?199:213)-g.lift,['#c3fff6','#8fe9ff'],9,31);
        break;
      case 'evade':
        audioEngine.play('evade');burst(a,192-g.lift,['#ffdf6e','#fffdd9','#fff3ad'],16,40);
        break;
      case 'jump':
      case 'land':{
        // Push a small fan of dust out from the feet, never from midair.
        const land=id==='land',amount=(land?8:4)*(b?2:1);
        if(g.mode==='play'&&!g.floor&&!g.mounted)movementButton();
        audioEngine.play(id,b);
        for(let i=0;i<amount;i++){
          const side=i%2?1:-1;
          fx.push({x:a+side*(b?12:3)+Math.random()*5-2,y:216-g.lift,age:0,life:.15+Math.random()*.17,
            vx:side*(16+Math.random()*(land?46:23)),vy:-9-Math.random()*24,
            gravity:86,w:i%3?1:2,color:i%3?'#cb895a':'#ffce79'})
        }
        break
      }
      case 'floorStep':audioEngine.play('step');break;
      case 'step':
        audioEngine.play('step');
        for(let i=0;i<3;i++)fx.push({x:a-b*(3+Math.random()*10),y:217,age:0,life:.28+Math.random()*.22,vx:-b*19,vy:-Math.random()*26,gravity:31,w:1+i%2,color:i%2?'#ebaf6a':'#c47c42'});
        break;
      case 'swish':audioEngine.play(a,b,weapon);break;
      case 'quake':
        impact.slam(fx,a,b);break;
      case 'spark':
        if(typeof b==='object'){
          if(b.first)audioEngine.play('strike',b.stage,b.weapon,b.final,b.beat);
          impact.hit(fx,a,b)
        }else if(abs(g.cam-a)<W*.6){audioEngine.play('impact');burst(a,195,[b,'#fff5bb'],11,40)}
        break;
      case 'launch':if(abs(g.cam-a)<W*.59)audioEngine.play('launch');break;
      case 'banish':
        if(abs(g.cam-a)<W*.6)burst(a,b,['#f085ff','#ffedaf','#934585'],28,50);break;
      case 'bossDown':audioEngine.play('win');break;
      case 'hit':
        flash=1;audioEngine.play('hit');burst(a,203-g.lift,['#ff612e','#f73e23'],24,63);break;
      case 'mode':
        panels.dismiss?.();
        paintedRevision=-1;hudTime=0;
        idleKeys();journey.hideTip();pending=0;$('overlay').hidden=true;lock=performance.now()+200;
        $('crossing').hidden=a!=='passage';
        $('context').hidden=true;$('notice').style.opacity='0';noticeEnd=0;
        if(inside()){
          house.open(run);audioEngine.update(g.light,1,0);
          if(a==='lodge'&&journey.opening())cinematic(-1,()=>house.draw(0,key));
          return
        }
        $('indoors').hidden=!(a==='bag'&&g.returnedFrom==='lodge');
        $('overlay').scrollTop=0;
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
          ui.menu('The summit','<p>The sun rises over Emberwild.</p><p>Level '+g.level+' · '+g.banished+' fallen · '+g.weapons.filter(i=>i>=3).length+' / 3 relics</p>',[
            ['Return to town',run.town]
          ])
        }
        break
    }
  }
  function start(saved=null){
    panels.dismiss?.();
    ui.rewards.length=0;$('rewards').replaceChildren();
    idleKeys();run=newRun((Math.random()*0x7fffffff)|0,onEvent,saved,createClaims);g=run.state;
    journey.reset(g,saved);guidePage=-1;paintedRevision=-1;hudTime=0;
    impact.reset();freeze=false;t=0;flash=0;fx=[];noticeEnd=0;lock=0;pending=0;goal=null;
    $('notice').style.opacity='0';$('overlay').hidden=true;$('context').hidden=true;$('crossing').hidden=true;
    if(hidden)hide();
    audioEngine.place?.(g,t);audioEngine.pause(false);audioEngine.update(0,.55,0);
    if(inside()){house.open(run);return}
    $('indoors').hidden=true;controls();render(g,t,fx,flash,hidden);
    if(g.mode==='ashes'){panels.ashes(run);return}
    freeze=true;
    ui.menu('Emberwild','<p>The Last Sanctuary  ·  '+g.haven.claims+' claims  ·  Level '+g.level+'</p>',[
      ['Continue',pause,g.name+'  ·  '+gear[g.equipped].name],['New keeper',confirmNew]
    ])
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
    ui.menu('Leave the Tower?','<p>Collected rewards kept · Floor loot lost</p>',[
      ['Keep climbing',pause],['Return to town',()=>{pause();run.town()}]
    ])
  }
  function pause(){
    if(g.mode!=='play')return;
    freeze=!freeze;idleKeys();audioEngine.pause(freeze);
    if(!freeze){$('overlay').hidden=true;audioEngine.start();last=performance.now();return}
    pauseMenu()
  }
  function pauseMenu(){
    const options=[['Resume',pause]];
    options.push(['Inventory',()=>{pause();run.inventory()}]);
    options.push(['Mastery',()=>{pause();run.inventory('mastery')}]);
    options.push(['Field guide',()=>openGuide()]);
    if(!g.floor||g.drop?.raid)options.push(['World map',()=>{pause();run.claims.world.map()}]);
    if(g.drop?.raid&&!g.drop.raid.defense)options.push(['Raid map',()=>{pause();run.claims.world.atlas()}]);
    if(g.drop)options.push(['Backpack',()=>{pause();run.claims.openPack()}]);
    if(g.drop&&!g.drop.raid)options.push(['Field chart',()=>{pause();run.claims.chart()}]);
    if(g.floor)options.push([g.drop?'Abandon claim':'Return to town',confirmReturn]);
    else options.push(['New keeper',confirmNew]);
    const place=g.drop?g.drop.node.name:g.floor?spireArt.names[g.floor-1]:'The Sanctuary';
    ui.menu('Emberwild','<p>'+place+' · Level '+g.level+'</p>'+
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
  $('bagToggle').onclick=()=>{if(playing())run.inventory()};
  $('skipJourney').onclick=()=>{if(aboard())run.claims.world.passage.land()};
  $('leaveRoom').onclick=()=>{if(aboard())run.claims.world.passage.leave()};
  $('masteryToggle').onclick=()=>{if(playing())run.inventory('mastery')};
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
  function pickUp(){
    nextPickup=t+.1;
    run.pickup()
  }
  function act(code){
    if(aboard()){
      if(code==='KeyE'){goal=null;run.interact(W)}
      if(code==='KeyW')run.claims.world.passage.jump();
      return
    }
    if(!playing())return;
    audioEngine.start();run.begin();
    if(code==='KeyE'){
      // Never activate a different object behind a distant preview.
      const over=hovered();
      hover=null;
      if(g.drop||!over||over.x===run.action(W)?.x)run.interact(W)
    }
    if(code==='KeyZ')pickUp();
    if(code==='KeyW')run.pressMove('jump');
    if(code==='KeyS'||code==='ArrowDown')run.descend();
    if(code==='KeyJ')run.attack(direction());
    if(code==='KeyR')run.mount();
    if(code==='Space'){goal=null;run.pressMove('dodge',direction())}
    if(code==='KeyX')run.growth.invoke();
    if(code==='KeyC')run.drink();
    if(code==='KeyQ')confirmReturn()
  }
  addEventListener('keydown',ev=>{
    let code=ev.code;
    if(ev.altKey||ev.ctrlKey||ev.metaKey)return;
    if(journey.playing){
      ev.preventDefault();
      if(!ev.repeat){
        if(['Escape','Space','Enter'].includes(code))journey.finish();
        if(code==='KeyN')mute()
      }
      return
    }
    if(g.mode==='carpentry'&&cabinMenu.key?.(ev)){ev.preventDefault();return}
    if(g.mode==='pack'||g.mode==='extract'){
      if(code==='KeyE'){ev.preventDefault();if(!ev.repeat)run.close();return}
      if(packView.key?.(ev)){ev.preventDefault();return}
    }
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
        else openGuide((guidePage+(code==='ArrowLeft'?3:1))%4)
      }
      return
    }
    if(g.mode==='create'){
      if(code==='Escape'&&g.lodge.started&&!ev.repeat){ev.preventDefault();house.cancel()}
      if(code==='Enter'&&ev.target===document.body&&!ev.repeat){ev.preventDefault();$('creator').requestSubmit()}
      return
    }
    if(!ev.repeat){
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
        ev.preventDefault();if(!ev.repeat){keys.add(code);house.key(code)}
      }
      return
    }
    if(aboard()&&(code==='Enter'||codeList.includes(code))){
      ev.preventDefault();
      if(ev.repeat)return;
      if(code==='Enter'&&g.passage.site){run.claims.world.passage.land();return}
      keys.add(code);act(code);return
    }
    if(!ev.repeat){
      if(code==='KeyP'||code==='Escape'){pause();ev.preventDefault();return}
      if(code==='KeyG'){$('stats').hidden=!$('stats').hidden;return}
      if(code==='KeyH'){hide();return}
    }
    if(!playing()){if((ev.repeat||performance.now()<lock)&&(code==='Space'||code==='Enter'))ev.preventDefault();return}
    if(!codeList.includes(code))return;
    ev.preventDefault();if(ev.repeat)return;
    keys.add(code);
    if(!code.startsWith('Shift'))act(code)
  });
  addEventListener('keyup',ev=>{keys.delete(ev.code)});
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
    ev.preventDefault();hover=null;audioEngine.start();run.begin();
    if(ev.pointerType!=='touch'&&ev.button===0){
      mouseId=ev.pointerId;mouseX=ev.clientX;
      screenCanvas.setPointerCapture(mouseId);
      run.attack(mouseAim());return
    }
    const target=g.cam+W*(ev.clientX/innerWidth-.5);
    if(ev.pointerType==='touch'){
      if(abs(g.x-target)<19){const near=run.action(W);act(near?useCode(near):'KeyJ');return}
      if(g.enemies.some(e=>abs(e.x-target)<21&&abs(e.x-g.x)<=gear[g.equipped].reach+18)){
        run.attack(Math.sign(target-g.x));return
      }
    }
    const bound=g.drop?.node.half||303,a=g.drop?.raid;
    if(a?.town&&!a.defense){
      const [west,east]=districts.limits(a.town,g.drop.age);
      goal=clamp(target,west,east)
    }else goal=g.floor?clamp(target,-bound,bound):clamp(target,-95,1040)
  });
  // Pointer previews use the object's silhouette, never the full interaction
  // radius. Moving the camera clears stale hovers, including after a dash.
  function hovered(sites){
    if(!hover)return null;
    if(abs(hover.cam-g.cam)>3){hover=null;return null}
    const x=round(g.cam)+hover.x*W/innerWidth-floor(W/2),y=hover.y*H/innerHeight-offset;
    const a=run.actionAt(W,x,true,sites);
    if(!a||y>218-(a.y||0))return null;
    const height=a.kind==='entry'?144:a.kind==='shop'?106:84;
    return y>218-(a.y||0)-height?a:null
  }
  function updateHUD(delta,sites){
    const art=g.floor&&run.growth.art(),button=$('artCast');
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
        const a=g.drop.raid,bar=$('balance'),city=a.town,at=clamp((g.x-city.landing)/(city.heart-city.landing));
        if(!a.defense){
          const waypoint=raidAtlas.bearing(g);
          const map=$('raidMapButton'),hideMap=city.duel||g.drop.arrival>0;
          if(map.hidden!==hideMap)map.hidden=hideMap;
          text('raidMapButton',waypoint||(coarse()?'Raid map':'Raid map  ·  V'));
          map.classList.toggle('active',!!waypoint)
        }
        text('floorTitle',a.defense?g.drop.node.name:districts.zone(city,g.x));
        text('foes',a.alarm?'Raid at home  ·  M  ·  '+Math.ceil(a.alarm)+'s':
          a.defense?run.claims.world.defenseText():boss?city.royal?.title||e.name:
          a.drained?'Blimp at the castle':a.defeated?'Take the fire to the east':districts.objective(city,g.x));
        const width=round(a.alarm?100*a.alarm/a.warning:100*at)+'%';
        if(bar.style.width!==width)bar.style.width=width;
        const alert=a.alarm>0;
        if(bar.dataset.alert!==String(alert)){
          bar.dataset.alert=String(alert);bar.style.background=alert?'#ff7360':'#ffcf83'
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
      }else{
        text('floorTitle','Floor '+g.floor+'  ·  '+spireArt.names[g.floor-1]);
        text('foes',g.cleared?(g.floor===topFloor?'Summit':'Cleared'):boss?encounters.names[e.tier-1]:'')
      }
      if($('bossBar').hidden!==!boss)$('bossBar').hidden=!boss;
      if(boss){
        const width=100*e.hp/e.max+'%';
        if($('bossFill').style.width!==width)$('bossFill').style.width=width
      }
      const fraction=round(100*(1-g.dodgeCD/(g.dodgeSpan||1)))+'%';
      if($('dodgeFill').style.width!==fraction)$('dodgeFill').style.width=fraction
    }
    const near=run.action(W,sites),over=g.drop&&near?null:hovered(sites);
    if(!hidden)journey.hints(g,delta,near);
    const use=$('buildTouch'),kind=near?.kind||'none';
    const label=kind==='loot'?'Pick up':near?.text||(g.drop?'Backpack':'Interact');
    if(use.dataset.kind!==kind||use.disabled!==(!near&&!g.drop)||use.getAttribute('aria-label')!==label){
      use.dataset.kind=kind;use.disabled=!near&&!g.drop;
      use.setAttribute('aria-label',label)
    }
    const a=g.swing?null:g.drop?near||over:over||near;
    if(a){
      const sx=(floor(W/2)+a.x-round(g.cam))*innerWidth/W;
      const y=a.kind==='shop'?134:a.kind==='dock'?100:a.kind==='loot'?164-(a.y||0):g.drop?Math.max(42,150-(a.y||0)):g.floor?124:131;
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
    impact.tick(dt);
    run.tick(dt,dir,fast,mouseId!==null||key('KeyJ'),mouseId!==null?mouseAim():0);
    if(!playing())return;
    // Repeat on simulation time, independent of keyboard auto-repeat and rendering.
    if(g.floor&&key('KeyZ')&&t>=nextPickup-1e-8)pickUp();
    flash=Math.max(0,flash-dt*2.6);
    for(let i=fx.length-1;i>=0;i--){
      let o=fx[i];o.age+=dt;
      if(o.age>o.life){fx.splice(i,1);continue}
      if(o.vx!=null){o.x+=o.vx*dt;o.y+=o.vy*dt;o.vy+=o.gravity*dt}
    }
    ui.floatRewards(dt,g.cam);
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
    text('crossingTitle',room?roomNames[s.id]:alert?'Sanctuary under attack':s.home?'Sanctuary':shores[(s.shipTo||s.site)-1].name);
    text('crossingInfo',room?'':(deck?'Upper deck':'Cabin')+'  ·  '+Math.ceil(s.duration-s.t)+'s');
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
    let delta=last?clamp((now-last)*.001,0,aboard()?1:.099):0;last=now;
    const before=performance.now();
    if(journey.playing){
      if(!document.hidden)journey.paint(delta)
    }else if(!document.hidden&&guidePage>=0)panels.paint(delta);
    else if(!freeze&&!document.hidden){
      // All outdoor animation and particles advance on simulation ticks.
      // Fast monitors can request two or three copies of an identical scene.
      // New scenes and resizes still get their first frame immediately.
      if(playing()){
        pending+=delta;hudTime+=delta;
        if(pending+1e-9<step&&paintedRevision===viewportRevision){
          benchmark+=delta;requestAnimationFrame(frame);return
        }
      }
      audioEngine.place?.(g,t);
      if(inside()){
        house.draw(delta,key);
        if(!hidden&&g.mode==='lodge')journey.hints(g,delta)
      }
      else if(aboard())passageFrame(delta);
      else if(playing()){
        while(pending+1e-9>=step&&playing()){pending=Math.max(0,pending-step);update(step)}
        if(playing()){
          // Resolve drops and landmarks once, then discard this view. Button
          // events between frames always query live state for their actions.
          const sites=g.drop?run.claims.points():undefined;
          render(g,t,fx,flash,hidden,sites);updateHUD(hudTime,sites);
          paintedRevision=viewportRevision;hudTime=0
        }
      }else panels.paint(delta);
      let cost=performance.now()-before;
      paint+=cost;slowest=Math.max(slowest,cost);frames++;benchmark+=delta;
      if(benchmark>=1){
        if(!$('stats').hidden)$('stats').textContent=round(frames/benchmark)+' fps · '+(paint/frames).toFixed(1)+' ms avg · '+slowest.toFixed(1)+' ms peak';
        benchmark=0;paint=0;slowest=0;frames=0
      }
    }
    requestAnimationFrame(frame)
  }
  let saved=null;
  try{saved=JSON.parse(localStorage.getItem(saveKey)||localStorage.getItem('emberwild-tower-v1')||'null')}catch{}
  start(saved);requestAnimationFrame(frame)
})();
