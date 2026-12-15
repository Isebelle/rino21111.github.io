'use strict';
const house=(()=>{
  const z=$('room').getContext('2d');
  const touch=()=>matchMedia('(pointer:coarse),(max-width:600px)').matches;
  let game,g,look,view,time=0,pending=0,jump=false,goal=null;
  let climbPointer=null,climbDirection=0,equippedAt=-1,hover=null;
  const btn=(text,action)=>{
    let b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=action;return b
  };
  function buildChoices(){
    $('looks').replaceChildren();
    if(typeof insignia!=='undefined')insignia.creator();
    const swatches=[],styleName=document.createElement('span'),styleLabel=document.createElement('span');
    // Thornkin is a special skin at the upstairs mirror. Keep save IDs
    // stable while skipping its slot in the first creation menu.
    const thornkin=4,shade=6;
    const dyes={
      [thornkin]:{skin:'mask',hair:'charms'},
      [shade]:{skin:'eyes',hair:'tunic',cloak:'shadeCloth'}
    };
    const styles=[...heroOptions.style.keys()].filter(id=>id!==thornkin||g.lodge.started);
    styleName.setAttribute('aria-live','polite');
    // Reuse the saved dye slots and update the existing controls in place so
    // cycling through the styles keeps keyboard focus on the same arrow.
    function refresh(){
      const special=look.style===thornkin;
      styleLabel.textContent=special?'Special':'Style';
      styleName.textContent=heroOptions.style[look.style];
      for(const {name,label,list} of swatches){
        const key=dyes[look.style]?.[name]??name;
        const title=name==='cloak'?name:key;
        const caption=title[0].toUpperCase()+title.slice(1);
        const show=i=>{
          label.textContent=i==null?caption:heroSwatchNames[key][i];
          label.classList.toggle('sample',i!=null)
        };
        show(list.sample);
        heroOptions[key].forEach((color,i)=>{
          const b=list.children[i];
          b.style.setProperty('--dye',color);
          if(typeof insignia!=='undefined')insignia.sample(b,key,color);
          b.setAttribute('aria-label',heroSwatchNames[key][i]+' '+title);
          b.setAttribute('aria-pressed',String(i===look[name]));
          b.onpointerenter=e=>{if(e.pointerType==='mouse')show(list.sample=i)};
          b.onfocus=()=>{if(b.matches?.(':focus-visible'))show(list.sample=i)};
          b.onpointerleave=b.onblur=()=>show(list.sample=null)
        })
      }
    }
    for(const name of ['skin','style','hair','cloak']){
      const row=document.createElement('div'),list=document.createElement('div');
      const label=name==='style'?styleLabel:document.createElement('span');
      row.className='choice';list.className='swatches';
      if(name==='style'){
        const count=styles.length;
        for(const d of [-1,1]){
          const b=btn('',()=>{
            look.style=styles[(styles.indexOf(look.style)+d+count)%count];refresh();audioEngine.play('click')
          }),img=document.createElement('canvas');
          b.setAttribute('aria-label',d<0?'Previous style':'Next style');icon(img,d<0?'left':'right');b.append(img);list.append(b);
          if(d<0)list.append(styleName)
        }
      }else{
        swatches.push({name,label,list});
        heroOptions[name].forEach((_,i)=>{
          list.append(btn('',()=>{
            look[name]=i;refresh();audioEngine.play('click')
          }))
        })
      }
      row.append(label,list);$('looks').append(row)
    }
    refresh()
  }
  $('creator').onsubmit=ev=>{
    ev.preventDefault();audioEngine.start();audioEngine.play('equip');$('heroName').blur();
    game.customize($('heroName').value,look)
  };
  $('heroName').onfocus=ev=>ev.target.select();
  function clear(){
    pending=0;jump=false;goal=null;hover=null;
    const id=climbPointer;
    climbPointer=null;climbDirection=0;
    if(id!==null&&$('room').hasPointerCapture(id))$('room').releasePointerCapture(id);
    if(g)g.lodge.vx=0
  }
  function open(run){
    if(game!==run)time=0;
    game=run;g=run.state;view=null;equippedAt=-1;clear();
    const creation=g.mode==='create',editing=g.lodge.started;
    $('indoors').hidden=false;$('creator').hidden=!creation;
    $('roomControls').hidden=creation;$('roomAction').hidden=true;
    $('indoorBag').hidden=creation||g.equipped<0;
    if(creation){
      look={...g.look};$('heroName').value=g.name;
      $('mirrorTitle').textContent=editing?'At the mirror':'The Last Sanctuary';
      $('begin').textContent=editing?'Save changes':'Begin journey';
      buildChoices()
    }
  }
  $('indoorBag').onclick=()=>game.inventory();
  $('roomAction').onclick=()=>{if(g.mode==='lodge'&&lodgePlan.near(g.lodge))key('KeyE')};
  function cancel(){
    $('heroName').blur();
    if(g.lodge.started)game.customize(g.name,g.look)
  }
  function key(code){
    if(g.mode!=='lodge')return;
    audioEngine.start();
    goal=hover=null;
    const unarmed=g.equipped<0;
    // W climbs at the foot of the ladder or on a rung. A tap elsewhere
    // jumps, even if the key is released before the next simulation tick.
    const p=g.lodge;
    const climbing=p.climbing||(p.floor===lodgePlan.hall&&lodgePlan.atLadder(p));
    if(code==='Jump'||(code==='KeyW'&&!climbing))jump=true;
    if(code==='KeyE'||code==='Enter'){
      const action=lodgePlan.near(g.lodge)?.action;
      if(game.useHouse(W))audioEngine.play(action==='rack'?'equip':action==='door'?'door':'click')
    }else if(/^Digit[123]$/.test(code)&&game.equip(+code.at(-1)-1))audioEngine.play('equip');
    if(unarmed&&g.equipped>=0){equippedAt=time;$('indoorBag').hidden=false}
  }
  // A click sets a horizontal destination only. A nearby object can be
  // used directly, but there is no queued interaction or change of floor.
  $('room').addEventListener('contextmenu',ev=>ev.preventDefault());
  // Preview a furnishing under the cursor without making it usable
  // from a different floor. A reachable action always gets priority.
  $('room').addEventListener('pointerleave',()=>{hover=null});
  $('room').addEventListener('pointermove',ev=>{
    if(g.mode!=='lodge'||!view||ev.pointerType!=='mouse'||ev.buttons)return;
    const bounds=$('room').getBoundingClientRect();
    const x=(ev.clientX-bounds.left)*view.w/bounds.width-view.left;
    const y=(ev.clientY-bounds.top)*view.h/bounds.height-view.top;
    hover=g.lodge.items.find(o=>o.action&&abs(o.x-x)<=Math.min(o.radius,21)&&y>=o.y-70&&y<=o.y)
  });
  $('room').addEventListener('pointerdown',ev=>{
    hover=null;
    if(g.mode!=='lodge'||!view||climbPointer!==null||(ev.button!==0&&ev.button!==2))return;
    ev.preventDefault();audioEngine.start();
    const p=g.lodge,near=lodgePlan.near(p),bounds=$('room').getBoundingClientRect();
    const x=(ev.clientX-bounds.left)*view.w/bounds.width-view.left;
    const y=(ev.clientY-bounds.top)*view.h/bounds.height-view.top;
    if(ev.button===0&&lodgePlan.atLadder(p)&&abs(x-lodgePlan.ladder)<20&&y>=lodgePlan.loft-82&&y<=lodgePlan.hall+6){
      // A held press acts like a held climb key. From mid-ladder, press
      // above or below the keeper to choose the direction.
      goal=null;climbPointer=ev.pointerId;
      climbDirection=p.climbing?(y<p.y-16?-1:1):(p.floor===lodgePlan.loft?1:-1);
      $('room').setPointerCapture(climbPointer);
      return
    }
    if(p.climbing||y<p.floor-106||y>p.floor+12)return;
    if(near&&ev.button===0&&abs(x-near.x)<near.radius+1)key('KeyE');
    else goal=clamp(x,lodgePlan.left,lodgePlan.right)
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture']){
    $('room').addEventListener(event,ev=>{
      if(ev.pointerId===climbPointer){climbPointer=null;climbDirection=0}
    })
  }
  function nearbyLabel(){
    const p=g.lodge,near=lodgePlan.near(p),up=p.floor===lodgePlan.loft;
    const ladder=!p.climbing&&lodgePlan.atLadder(p)&&p.y===p.floor;
    let label='',key='',verb='Use';
    if(ladder){
      label=up?'↓':'↑';key=up?'S':'W'
    }else if(near){
      key='E';
      if(near.action==='mirror'){verb='Edit';label='Mirror'}
      if(near.action==='door'){
        if(g.equipped>=0){verb='Exit';label='Woodland road'}
        else{key='';label='Locked'}
      }
      if(near.action==='rack'){verb='Choose';label=gear[near.slot].name}
    }
    const use=$('indoorUse');
    if(use.dataset.verb!==verb){
      use.dataset.verb=verb;use.disabled=verb==='Use';use.setAttribute('aria-label',verb)
    }
    if(!label&&hover&&p.y===p.floor&&!p.climbing){
      const title=hover.action==='rack'?gear[hover.slot].name:hover.action==='door'?'Door':'Mirror';
      return ui.prompt('roomAction',title,'',(view.left+hover.x)*view.width/view.w,
        (view.top+hover.y-81)*view.height/view.h,view.width)
    }
    if(!label)return ui.prompt('roomAction','');
    const x=ladder?lodgePlan.ladder:near.x;
    const y=p.floor-(ladder?59:81);
    ui.prompt('roomAction',label,touch()?'':key,
      (view.left+x)*view.width/view.w,(view.top+y)*view.height/view.h,view.width,!ladder&&!!key)
  }
  function draw(dt,held){
    time+=dt;
    if(g.mode==='lodge'){
      const right=held('KeyD')||held('ArrowRight'),left=held('KeyA')||held('ArrowLeft');
      const down=held('KeyS')||held('ArrowDown'),up=held('KeyW')||held('ArrowUp');
      const fast=held('ShiftLeft')||held('ShiftRight');
      if(right||left||up||down)goal=null;
      pending+=dt;
      while(pending>=1/60){
        pending-=1/60;
        let dx=right-left;
        if(goal!==null){
          const d=goal-g.lodge.x;
          if(abs(d)<3)goal=null;else dx=Math.sign(d)
        }
        game.houseStep(1/60,dx,down-up||climbDirection,fast,jump);jump=false
      }
    }
    view=drawLodgeView(z,g,time,look,time-equippedAt);
    if(g.mode==='lodge')nearbyLabel()
  }
  return {draw,key,open,clear,cancel}
})();
