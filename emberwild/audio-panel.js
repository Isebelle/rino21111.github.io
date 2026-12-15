'use strict';
// A page of the pause menu. The engine owns the mix, the game owns saving
// and muting, and no part of this view needs to start the audio context.
window.audioPanel=(()=>{
  const channels=[['music','Music'],['world','Environment'],['effects','Effects']];
  const get=id=>document.getElementById(id);
  let page=null;
  function el(tag,style,text){
    const n=document.createElement(tag);
    if(style)n.className=style;
    if(text)n.textContent=text;
    if(tag==='button')n.type='button';
    return n
  }
  // Two notes, a cresting wave and a bright impact in the quay palette.
  function mark(channel){
    const c=el('canvas','mixMark');
    c.width=c.height=16;c.setAttribute('aria-hidden','true');
    const z=c.getContext('2d');
    const ink=(color,x,y,w=1,h=1)=>{z.fillStyle=color;z.fillRect(x,y,w,h)};
    const bright='#fff0b4',gold='#edb563',teal='#79d9c5',fire='#fa8153';
    if(channel==='music'){
      for(let i=0;i<3;i++){ink(gold,5+i*3,4-i,3,3);ink(bright,5+i*3,4-i,3)}
      for(const [x,y] of [[5,11],[12,9]]){
        ink(gold,x,y-5,2,7);ink(gold,x-3,y,4,3);ink(gold,x-4,y+1,1,2);
        ink(bright,x-3,y,3);ink('#bd6036',x-4,y+3,4)
      }
    }else if(channel==='world'){
      for(let x=1;x<=14;x++){
        const y=[10,10,9,9,8,6,5,4,4,4,5,5,6,6][x-1];
        ink(teal,x,y,1,x<9?12-y:1);ink('#cdf3d2',x,y);
        ink('#387889',x,x<9?12:10,1,2)
      }
      ink('#10283a',7,9,2,2);ink(teal,8,11,6);ink('#cdf3d2',11,12,4);
      ink(teal,4,4);ink('#cdf3d2',6,2)
    }else{
      for(let i=-6;i<=6;i++){
        const half=Math.abs(i)>3?0:Math.abs(i)>1?1:2;
        ink(fire,7+i,7-half,2,2*half+2);ink(gold,7-half,7+i,2*half+2,2);
        if(Math.abs(i)<3)ink(bright,7+i,7-half,2,2*half+2)
      }
      for(const [x,y] of [[2,2],[12,3],[11,12],[3,11]])ink(fire,x,y,2,2)
    }
    return c
  }
  function hide(){
    if(!page)return;
    const {panel,header}=page;
    page=null;
    // A mode change may have already replaced the shared panel.
    if(panel.firstElementChild!==header)return;
    panel.hidden=true;panel.replaceChildren();panel.className='';
    get('simple').hidden=false;
    get('overlay').setAttribute('aria-labelledby','heading')
  }
  function open({engine,close,changed}){
    hide();
    const overlay=get('overlay'),panel=get('panel');
    const header=el('div','panelTop'),heading=el('h2','','Sound');
    const dismiss=el('button','dismiss','x'),footer=el('div','mixActions');
    const reset=el('button','mixReset','Reset'),back=el('button','mixBack','Back');
    heading.id='panelTitle';
    dismiss.setAttribute('aria-label','Close sound settings');
    dismiss.setAttribute('aria-keyshortcuts','Escape');
    reset.setAttribute('aria-label','Reset all levels to 100%');
    header.append(heading,dismiss);
    footer.append(reset,back);
    overlay.hidden=false;overlay.scrollTop=0;get('simple').hidden=true;
    overlay.setAttribute('aria-labelledby','panelTitle');
    panel.className='mixer';panel.hidden=false;panel.replaceChildren(header);
    const controls=[dismiss],rows=[];
    const current=page={panel,header,controls,dismiss};
    function refresh(save){
      const levels=engine.levels();
      for(const {channel,input,readout} of rows){
        const value=levels[channel]+'%';
        input.value=String(levels[channel]);
        input.style.setProperty('--level',value);
        input.setAttribute('aria-valuetext',value);
        readout.textContent=value
      }
      if(save)changed?.(levels)
    }
    for(const [channel,label] of channels){
      const row=el('label','mixRow'),input=el('input'),readout=el('span','mixLevel');
      row.dataset.channel=channel;
      readout.setAttribute('aria-hidden','true');
      input.type='range';input.min='0';input.max='100';input.step='1';input.name=channel;
      input.setAttribute('aria-label',label);
      input.oninput=()=>{
        if(page===current)refresh(engine.level(channel,Number(input.value)))
      };
      row.append(mark(channel),el('span','mixName',label),readout,input);
      panel.append(row);controls.push(input);rows.push({channel,input,readout})
    }
    reset.onclick=()=>{
      if(page!==current)return;
      let dirty=false;
      for(const [channel] of channels)if(engine.level(channel,100))dirty=true;
      refresh(dirty)
    };
    back.onclick=dismiss.onclick=()=>{
      if(page!==current)return;
      hide();close()
    };
    controls.push(reset,back);panel.append(footer);
    refresh(false);rows[0].input.focus({preventScroll:true})
  }
  function key(ev){
    if(!page||ev.code==='KeyN'||ev.code==='KeyF')return false;
    const {controls,dismiss}=page;
    if(ev.code==='Escape'){
      ev.preventDefault();
      if(!ev.repeat)dismiss.click()
    }else if(ev.code==='Tab'){
      ev.preventDefault();
      const i=controls.indexOf(document.activeElement),n=controls.length;
      controls[ev.shiftKey?(i<=0?n-1:i-1):(i+1)%n].focus()
    }
    // Leave native range keys, button activation and pointer input alone.
    return true
  }
  return {open,hide,key}
})();
