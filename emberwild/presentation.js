// Keep game controls live during transitions. Only the artwork moves.
(()=>{
  'use strict';
  if(typeof document==='undefined'||!document.documentElement)return;
  const root=document.documentElement, get=id=>document.getElementById(id);
  const options=get('options'),overlay=get('overlay'),simple=get('simple'),panel=get('panel');
  if(!overlay||!options||!simple||!panel)return;

  // Follow the actual rows (including full-width, disabled or wrapped actions).
  // Single-column lists use the existing menu controls.
  function navigate(event,items){
    const step=({ArrowUp:-1,ArrowDown:1,KeyW:-1,KeyS:1})[event.code];
    const side=({ArrowLeft:-1,ArrowRight:1,KeyA:-1,KeyD:1})[event.code];
    if(!(step||side)||items.length<7||!items.includes(document.activeElement))return false;
    const rows=[];
    for(const item of items){
      if(!item.offsetWidth)continue;
      const row=rows[rows.length-1];
      if(row&&row[0].offsetTop===item.offsetTop)row.push(item);
      else rows.push([item])
    }
    const index=rows.findIndex(row=>row.includes(document.activeElement));
    if(index<0||rows.length===items.length)return false;
    const current=rows[index],col=current.indexOf(document.activeElement);
    const dest=rows[(index+(step||0)+rows.length)%rows.length];
    event.preventDefault();
    dest[side?(col+side+dest.length)%dest.length:Math.min(col,dest.length-1)].focus();
    return true
  }
  window.emberPresentation={navigate};
  document.addEventListener('focusin',event=>{
    const target=event.target;
    // Scrolling a pointer-focused pin between press and release could move
    // the map out from under the finger and invalidate the drag coordinates.
    if(root.dataset.input!=='pad'&&!target.matches?.(':focus-visible'))return;
    if(!target.closest?.('#overlay,#creator,#ferryJournal,#harbor,#accessMenu'))return;
    target.scrollIntoView?.({block:'nearest',inline:'nearest',behavior:'instant'})
  });
  if(typeof MutationObserver!=='function')return;

  const reduced=(globalThis.gameAccess?.motion||window.matchMedia?.('(prefers-reduced-motion: reduce)'));
  const quiet=()=>reduced?.matches||root.hasAttribute('data-calm');
  const running=new Map();
  function play(element,frames,duration){
    if(!element?.animate||quiet())return;
    running.get(element)?.cancel();
    const animation=element.animate(frames,{duration,easing:'cubic-bezier(.18,.8,.35,1)'});
    running.set(element,animation);
    animation.onfinish=animation.oncancel=()=>{
      if(running.get(element)===animation)running.delete(element)
    }
  }
  function stop(){
    for(const animation of running.values())animation.cancel();
    running.clear()
  }
  function observe(target,callback,attrs){
    if(target)new MutationObserver(callback).observe(target,attrs?{attributeFilter:attrs}:{childList:true})
  }
  observe(root,()=>{if(quiet())stop()},['data-calm']);
  reduced?.addEventListener?.('change',()=>{if(quiet())stop()});

  // One entrance per screen. Changes to selection, quantities and prices on
  // the same screen should never restart the entrance or move a hit target.
  let screen='';
  function show(){
    const menu=!simple.hidden;
    const next=overlay.hidden?'':menu?'menu/'+get('heading')?.getAttribute('aria-label'):'panel/'+panel.className;
    if(screen===next)return;
    screen=next;
    stop();
    if(!screen||quiet())return;
    play(menu?simple:panel,[{opacity:.68},{opacity:1}],135);
    const flag=menu?simple.querySelector('.emblem canvas'):panel.querySelector('.guildFlag');
    play(flag,[{translate:'0 -7px',opacity:.5},{translate:'0 1px',offset:.62},{translate:'0 0',opacity:1}],230);
    if(menu){
      for(const [n,icon] of [...options.querySelectorAll('.waymark')].entries()){
        play(icon,[{translate:'-6px 0',opacity:.5},{translate:'0 0',opacity:1}],135+Math.min(n,8)*14)
      }
    }
  }
  const screens=new MutationObserver(show);
  screens.observe(overlay,{attributeFilter:['hidden']});
  screens.observe(simple,{attributeFilter:['hidden']});
  screens.observe(panel,{attributeFilter:['class','hidden']});
  screens.observe(options,{childList:true});
  show();

  // Hearts are repainted only when life changes. React on the affected
  // heart instead of flashing the full bar on every hit or recovery.
  const bar=get('hearts');
  let life=bar?.lastHP;
  observe(bar,()=>{
    const before=life;
    life=bar.lastHP;
    if(!Number.isFinite(before)||life===before||screen||root.hasAttribute('data-soft'))return;
    if(life>before){
      play(bar.children[life-1],[{translate:'0 0'},{translate:'0 -4px',offset:.36},{translate:'0 0'}],260)
    }else{
      play(bar.children[life],[{scale:1},{scale:.65,offset:.32},{scale:1}],195)
    }
  },['aria-label']);
  for(const id of ['context','roomAction','crossing']){
    const label=get(id+(id==='crossing'?'Title':'Name'));
    let last=label?.textContent;
    observe(label,()=>{
      if(last===label.textContent)return;
      last=label.textContent;
      if(!last||get(id)?.hidden||screen)return;
      if(id==='crossing')play(label,[{translate:'-5px 0',opacity:.72},{translate:'0 0',opacity:1}],205);
      else play(get(id+'Key'),[{translate:'0 -4px'},{translate:'0 1px',offset:.65},{translate:'0 0'}],165)
    })
  }
})();

