'use strict';
// Standard Gamepad API layout. The simulation samples held controls, while
// actions only fire on a new edge. Never synthesize browser key events or
// share the physical keyboard's set of held keys.
window.createPad=({getState,press})=>{
  const get=id=>document.getElementById(id);
  const glyph=code=>({KeyW:'A',Space:'B',KeyJ:'X',KeyE:'Y',KeyZ:'RB',
    KeyC:'LT',KeyX:'RT',ShiftLeft:'LB',KeyR:'LS',KeyV:'RS',
    KeyI:'View',Escape:'Start',KeyL:'Up',KeyS:'Down'})[code]||'';
  const down=new Set();
  const api={poll,reset,held:code=>down.has(code),active:()=>active,glyph};
  let active=false,blurred=false,owner=-1,previous=0,blocked=0,axes=0,rest=false;
  let lastMode,lastScope,lastPanel,lastKeeper,repeating=0,repeatAt=0;
  let hint,caption='',hideAt=0,probe=0,lastPoll=0;
  if(typeof navigator==='undefined'||typeof navigator.getGamepads!=='function'){
    api.poll=()=>{};return api
  }

  // One controller owns the game. A disconnected controller cannot leave
  // movement held or transfer its last action to a newly connected one.
  function source(input){
    active=input==='pad';
    if(document.documentElement?.dataset)document.documentElement.dataset.input=input;
    if(!active){
      if(hint)hint.hidden=true;
      blocked|=previous;repeating=0;down.clear()
    }
  }
  function reset(){
    down.clear();previous=blocked=axes=repeating=probe=0;owner=-1;rest=true;
    lastScope=lastPanel=lastMode=lastKeeper=null;
    if(active)source('key')
  }
  window.addEventListener('keydown',()=>{if(active)source('key')},true);
  window.addEventListener('pointerdown',()=>{if(active)source('pointer')},true);
  window.addEventListener('blur',()=>{blurred=true;reset()});
  window.addEventListener('focus',()=>{blurred=false;reset()});
  document.addEventListener('visibilitychange',reset);
  window.addEventListener('gamepaddisconnected',e=>{if(e.gamepad?.index===owner)reset()});
  window.addEventListener('gamepadconnected',()=>{probe=0});

  const A=1,B=2,X=4,Y=8,LB=16,RB=32,LT=64,RT=128,VIEW=256,START=512,LS=1024,RS=2048;
  const UP=4096,DN=8192,LEFT=16384,RIGHT=32768,SCROLL=65536;
  const directions=UP|DN|LEFT|RIGHT;
  const arrows={[UP]:'ArrowUp',[DN]:'ArrowDown',[LEFT]:'ArrowLeft',[RIGHT]:'ArrowRight'};
  const actionKeys=[[A,'KeyW'],[B,'Space'],[X,'KeyJ'],[Y,'KeyE'],[RB,'KeyZ'],
    [LT,'KeyC'],[RT,'KeyX'],[LS,'KeyR'],[RS,'KeyV'],[VIEW,'KeyI']];
  function axis(v,bit){return v>((axes&bit) ? .24 : .43)?bit:0}
  function sample(pad,scope,lodge){
    let bits=0;
    for(let i=0;i<16;i++){
      const b=pad.buttons[i];
      if(b?.pressed||b?.value>.56)bits|=1<<i
    }
    // In the field only the physical D-pad can open a journal or drop
    // through a ledge. A slight diagonal while running does neither.
    const x=pad.axes[0],y=(scope||lodge)?pad.axes[1]:0;
    axes=axis(-x,LEFT)|axis(x,RIGHT)|axis(-y,UP)|axis(y,DN);
    if(scope){
      if(Math.abs(x)>Math.abs(y))axes&=LEFT|RIGHT;
      else axes&=UP|DN;
      if(Math.abs(pad.axes[3])>.35)bits|=SCROLL
    }
    return bits|axes
  }
  function event(code){
    return {gamepad:true,code,key:code,target:document.activeElement||document.body,
      repeat:false,preventDefault(){this.defaultPrevented=true}}
  }
  const send=code=>press(event(code));
  const has=(n,cls)=>n?.classList?.contains?.(cls)??n?.className?.split(' ').includes(cls);
  function menu(g,cinema){
    if(cinema)return get('cinema');
    for(const id of ['ferryJournal','accessMenu','harbor']){
      const layer=get(id);
      if(layer&&!layer.hidden)return layer
    }
    const overlay=get('overlay');
    if(overlay&&!overlay.hidden)return get('panel').hidden?get('options'):get('panel');
    return g.mode==='create'?get('creator'):null
  }
  function showHint(now,g,scope){
    const mode=g.mode;
    if((scope&&!['options','creator','panel'].includes(scope.id))||['talk','ashes','dead'].includes(mode)){
      if(hint)hint.hidden=true;
      return
    }
    if(!hint){
      const parent=get('game');if(!parent)return;
      hint=document.createElement('div');hint.id='padHint';hint.hidden=true;
      hint.setAttribute('aria-hidden','true');parent.append(hint)
    }
    const label=scope?.id==='creator'?'A Choose|Start Begin|LB/RB Cycle':
      mode==='quests'?'D-pad Browse|B Back|LB/RB Bookmarks|RS Scroll':
      mode==='pack'||mode==='extract'?'A Place|X Rotate|LB/RB Cycle|B Back':
      mode==='sea'?'A Choose|B Back|LB/RB Cycle':
      mode==='bag'?'A Select|B Back|X Tabs|LB/RB Cycle':
      scope?'A Select|B Back|LB/RB Cycle':
      mode==='lodge'?'A Jump|Y Use|Up/Down Climb|Start Guide':
      mode==='passage'?(g.passage?.site?'Y Use|Start Skip ride':'Y Use|B Outside'):
      g.woods||g.mine?'X Attack|A Jump|B Dodge|Y Use':
      g.floor?'X Attack|B Dodge|Y Use|RB Loot':
      g.campaign&&!campaign.has(g,'inventory')?'Y Use|A Jump|Start Pause':'Y Use|A Jump|View Inventory|Start Pause';
    if(caption!==label){
      caption=label;hint.replaceChildren();
      for(const item of label.split('|')){
        const [button,...words]=item.split(' '),pair=document.createElement('span');
        const badge=document.createElement('kbd');
        badge.textContent=button;pair.append(badge,words.join(' '));hint.append(pair)
      }
    }
    hideAt=now+3500;hint.hidden=false
  }

  // Menus can reflow from a column into a grid. Read geometry only when
  // navigating, never while the controller is at rest.
  function items(scope){
    return [...scope.querySelectorAll('button,select,input,[role="button"],.cabinFloor')].filter(n=>
      !n.hidden&&!n.disabled&&n.type!=='hidden'&&!has(n,'islePin')&&
      !n.closest('[hidden],[inert],[aria-disabled="true"],[aria-hidden="true"]')&&n.getClientRects().length&&
      window.getComputedStyle(n).visibility!=='hidden')
  }
  function scroll(scope,y,dt){
    const reader=scope.querySelector('.qbLeaf,.fjRoll,.harborDesk,.accessGuide:not([hidden]),.accessChoices:not([hidden])');
    const first=reader||(scope.contains(document.activeElement)?document.activeElement:scope);
    for(let n=first;n&&n!==document.body;n=n.parentElement){
      if(n.scrollHeight>n.clientHeight&&/auto|scroll/.test(window.getComputedStyle(n).overflowY)){
        n.scrollTop+=Math.sign(y)*(Math.abs(y)-.35)*dt;
        return
      }
    }
  }
  function focus(n){
    if(!n||document.activeElement===n)return;
    n.focus({preventScroll:true});
    window.audioEngine?.play?.('click')
  }
  function spatial(list,from,dir){
    const vertical=dir===UP||dir===DN,sign=dir===LEFT||dir===UP?-1:1;
    const start=from.getBoundingClientRect();
    let best,score=Infinity;
    for(const n of list){
      if(n===from)continue;
      const r=n.getBoundingClientRect();
      const x=r.left-start.left+(r.width-start.width)/2;
      const y=r.top-start.top+(r.height-start.height)/2;
      const ahead=(vertical?y:x)*sign,side=Math.abs(vertical?x:y);
      if(ahead<2)continue;
      const value=ahead+side*1.8+(side>ahead*1.5?200:0);
      if(value<score){best=n;score=value}
    }
    return best||list[(list.indexOf(from)+list.length+sign)%list.length]
  }
  function change(n,step){
    if(n.type==='range'){
      const min=Number(n.min||0),max=Number(n.max||100);
      const jump=Math.max(1,Math.round((max-min)/20/(Number(n.step)||1)));
      if(step>0)n.stepUp(jump);else n.stepDown(jump);
      n.dispatchEvent(new Event('input',{bubbles:true}))
    }else{
      const all=Array.from(n.options).filter(o=>!o.disabled);
      if(!all.length)return;
      const at=all.indexOf(n.options[n.selectedIndex]);
      n.value=all[(at+step+all.length)%all.length].value
    }
    n.dispatchEvent(new Event('change',{bubbles:true}))
  }
  function navigate(scope,g,bit){
    if(scope.id==='cinema'){
      if(bit&(A|B|START))send('Escape');
      return
    }
    if(bit===START&&scope.id==='creator'){get('begin').click();return}
    if(bit===B||bit===START||bit===VIEW){send('Escape');return}
    if(scope.id==='panel'&&g.mode==='quests'){
      if(bit===LB||bit===RB){send(bit===LB?'ArrowLeft':'ArrowRight');return}
      if(arrows[bit]){send(arrows[bit]);return}
    }
    const pack=g.mode==='pack'||g.mode==='extract';
    if(bit===X&&scope.id==='panel'){
      if(pack)send('KeyR');
      else if(g.mode==='bag')send(has(scope,'mastery')?'KeyI':'KeyK');
      return
    }
    const list=items(scope);
    if(!list.length)return;
    const target=document.activeElement,idx=list.indexOf(target);
    if(bit===LB||bit===RB){
      const tabs=list.filter(n=>n.tabIndex>=0);
      const ring=tabs.length?tabs:list,i=ring.indexOf(target);
      focus(ring[((i<0&&bit===LB?0:i)+(bit===LB?-1:1)+ring.length)%ring.length]);return
    }
    if(idx<0){
      // A fresh dialog can announce itself before it focuses a choice. The
      // first press highlights an action and can't spend a resource.
      focus(list.find(n=>n.id==='begin'||has(n,'packBoard'))||
        list.find(n=>!has(n,'dismiss'))||list[0]);return
    }
    if(bit===A){
      if(has(target,'cabinFloor')||has(target,'packBoard'))send('Enter');
      else if(target.type==='range'||target.tagName==='SELECT')change(target,1);
      else if(target.tagName==='INPUT'&&target.type==='text')focus(get('begin'));
      else target.click();
      return
    }
    const code=arrows[bit];if(!code)return;
    if(scope.id==='ferryJournal'&&target.tagName!=='SELECT'){send(code);return}
    if(bit===LEFT||bit===RIGHT){
      if(target.type==='range'||target.tagName==='SELECT'){
        change(target,bit===LEFT?-1:1);return
      }
      if(has(target,'cabinFloor')){send(code);return}
      if(g.mode==='spyglass'&&scope.id==='panel'){send(code);return}
      if(g.mode==='sea'&&scope.id==='panel'){
        send(code);
        focus(scope.querySelector('.routeTab[aria-pressed="true"]'));return
      }
    }
    if(pack&&has(target,'packBoard')){send(code);return}
    // Reuse the existing spatial traversal for mastery, inventory and shop
    // grids. If a grid ends, continue toward the surrounding controls.
    if(target.onkeydown){
      target.onkeydown(event(code));
      if(document.activeElement!==target)return
    }
    focus(spatial(list,target,bit))
  }

  function buttons(g,bits,edges){
    const mode=g.mode;
    if(!['play','lodge','passage'].includes(mode))return;
    const horizontal=bits&(LEFT|RIGHT);
    if(horizontal===LEFT)down.add('KeyA');
    if(horizontal===RIGHT)down.add('KeyD');
    if(bits&LB)down.add('ShiftLeft');
    if(bits&A)down.add('KeyW');
    if(bits&DN)down.add('KeyS');
    if(mode==='lodge'&&bits&UP)down.add('ArrowUp');
    if(mode==='play'){
      if(bits&X)down.add('KeyJ');
      if(bits&RB)down.add('KeyZ')
    }
    if(edges&START){
      send(mode==='lodge'?'Slash':mode==='passage'&&g.passage?.site?'Enter':'Escape');return
    }
    if(edges&(LEFT|RIGHT)&&horizontal!==(LEFT|RIGHT))send(horizontal===LEFT?'KeyA':'KeyD');
    if(edges&DN)send('KeyS');
    if(mode==='play'&&edges&UP){send('KeyL');return}
    if(mode==='lodge'&&edges&UP)send('ArrowUp');
    if(mode==='passage'&&edges&B){send('Escape');return}
    for(const [button,code] of actionKeys){
      if(!(button&edges))continue;
      send(code);
      // The first modal-opening action owns this frame.
      if(g.mode!==mode||button===VIEW||button===RS||button===Y)return
    }
  }
  function poll(now){
    if(blurred||document.hidden)return;
    if(owner<0&&now<probe)return;
    let pads;
    try{pads=navigator.getGamepads()}catch{reset();probe=now+1000;return}
    let pad=pads?.[owner];
    if(!pad||pad.connected===false){
      if(owner>=0)reset();
      pad=Array.from(pads||[]).find(p=>p&&p.connected!==false&&
        (p.mapping==='standard'||!p.mapping)&&p.buttons?.length>=16&&p.axes);
      if(!pad){probe=now+200;return}
      owner=pad.index
    }
    const {g,cinema,freeze}=getState();
    if(!g)return;
    const dt=Math.min(50,Math.max(0,now-lastPoll));lastPoll=now;
    const scope=menu(g,cinema),bits=sample(pad,scope,g.mode==='lodge');
    const panel=scope?.id==='panel'?scope.className:null;
    const moved=g!==lastKeeper||g.mode!==lastMode||scope!==lastScope||panel!==lastPanel;
    if(moved){
      lastKeeper=g;lastMode=g.mode;lastScope=scope;lastPanel=panel;blocked|=previous;repeating=0
    }
    if(rest){blocked|=bits;rest=false}
    blocked&=bits;
    const live=bits&~blocked,edges=live&~previous;
    previous=bits;down.clear();
    if(edges&&!active){source('pad');showHint(now,g,scope)}
    else if(active&&moved){
      showHint(now,g,scope);
      if(scope?.id==='panel'&&has(document.activeElement,'dismiss')){
        focus(scope.querySelector('.packBoard,.routeTab[aria-pressed="true"]')||
          items(scope).find(n=>n.tabIndex>=0&&!has(n,'dismiss')))
      }
    }
    if(live&SCROLL)scroll(scope,pad.axes[3],dt);
    if(hint&&!hint.hidden&&now>=hideAt)hint.hidden=true;
    if(!live){repeating=0;return}
    if(!scope){
      if(!freeze)buttons(g,live,edges);
      if(g.mode!==lastMode)down.clear();
      return
    }
    // Only navigation repeats. Held A/B never purchases or exits twice.
    const once=edges&~(directions|SCROLL);
    if(once){
      repeating=0;
      const action=once&(A|B|X|LB|RB|START|VIEW);
      if(action)navigate(scope,g,action&-action);
      return
    }
    const dirs=live&directions,dir=dirs&-dirs;
    if(!dir){repeating=0;return}
    if(dir!==repeating||now>=repeatAt){
      repeatAt=now+(dir!==repeating?365:115);repeating=dir;navigate(scope,g,dir)
    }
  }
  return api
};
