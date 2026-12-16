'use strict';
// The conversation borrows the menu's focus trap. Keep the street itself
// in view and use the same actor, colors and belongings for the portrait.
window.homeChat=(()=>{
  let active=null,resize=null;
  function element(tag,style,text){
    const node=document.createElement(tag);
    node.className=style;
    if(text)node.textContent=text;
    return node
  }
  function portrait(actor){
    const tile=element('canvas','talkPortrait');
    tile.width=48;tile.height=44;tile.setAttribute('aria-hidden','true');
    const z=tile.getContext('2d');
    z.imageSmoothingEnabled=false;
    // A backlit copper dial with small wildflowers at the foot.
    const copper='#c1834a',light='#ffe597',mint='#8bdac4';
    oval(z,'#573c31',22,22,19);
    oval(z,copper,22,21,19);
    oval(z,'#122634',22,22,18);
    oval(z,'#21454a',22,21,16);
    oval(z,'#457264',22,19,13);
    oval(z,'#b58048',22,16,10);
    oval(z,light,22,16,9);
    for(const side of [-1,1]){
      const u=i=>22+i*side;
      for(let i=0;i<3;i++){
        const x=u(9+i*3),y=37-i*2;
        line(z,'#18383c',x,y,x+side*3,y-6,2);
        line(z,'#407967',x,y,x+side*3,y-6);
        rect(z,mint,x+side*2,y-5,2);
        rect(z,light,x+side*3,y-7)
      }
      speck(z,u(19),21,2,copper);speck(z,u(19),21,1,light);
      rect(z,mint,u(12),7);rect(z,light,u(15),12)
    }
    speck(z,22,2,2,copper);speck(z,22,2,1,light);
    z.save();z.translate(22,38);
    if(actor.builder)townHall.bram(z,0,0,1.4,false,1);
    else residents.draw(z,{...actor,dir:1},1.4);
    z.restore();
    return tile
  }
  // Short screens need a little camera headroom behind a wrapped line.
  // Move by whole pixels and keep the same framing through the reply.
  function frame(){
    if(!active)return;
    const height=$('overlay').clientHeight;
    if(!height)return;
    const lift=Math.ceil(Math.min(height*.42,$('panel').offsetHeight-height*.26));
    if(lift>active.lift){
      active.lift=lift;
      $('scene').style.setProperty('--talk-y',-lift+'px')
    }
  }
  function hide(){
    if(!active)return;
    active=null;resize?.disconnect();resize=null;
    const overlay=$('overlay'),panel=$('panel');
    $('scene').style.setProperty('--talk-y','0px');
    if(overlay.dataset.screen!=='talk')return;
    overlay.hidden=true;overlay.dataset.screen='';
    overlay.setAttribute('aria-labelledby','heading');
    panel.replaceChildren();panel.hidden=true;panel.className=''
  }
  function show(run){
    const g=run.state,d=g.talk;
    if(g.mode!=='talk'||!d)return false;
    const overlay=$('overlay'),panel=$('panel');
    const conversation={run,choices:[],lift:active?.lift||0};
    active=conversation;
    const head=element('div','talkHead'),speaker=element('h2','talkName',d.name);
    speaker.id='talkName';speaker.tabIndex=-1;
    head.append(speaker);
    if(d.title)head.append(element('span','talkRole',d.title));
    const words=element('p','talkLine',d.line);
    words.id='talkLine';
    speaker.setAttribute('aria-describedby',d.note?'talkLine talkNote':'talkLine');
    overlay.dataset.screen='talk';overlay.dataset.shop='';
    overlay.setAttribute('aria-labelledby','talkName');
    $('simple').hidden=true;panel.className='streetTalk';
    panel.replaceChildren(portrait(d.actor),head,words);
    if(d.note){
      const note=element('p','talkNote',d.note);note.id='talkNote';panel.append(note)
    }
    const row=element('div','talkActions');
    function choice(style,label,disabled,act){
      const b=element('button',style,label);b.type='button';
      b.disabled=!!disabled;
      // A stale button from the previous line must never spend again.
      b.onclick=()=>{
        if(active===conversation&&g.mode==='talk'&&g.talk===d&&!b.disabled)act()
      };
      if(!disabled)conversation.choices.push(b);
      row.append(b);return b
    }
    if(d.offer)choice('talkOffer',d.offer,d.disabled,()=>{
      if(run.reply()&&active===conversation)show(run)
    });
    const leave=choice('talkLeave','Leave',false,()=>run.close());
    leave.setAttribute('aria-keyshortcuts',d.task?'Escape':'E Escape');
    panel.append(row);overlay.hidden=panel.hidden=false;overlay.scrollTop=0;
    if(!resize&&typeof ResizeObserver!=='undefined'){
      resize=new ResizeObserver(frame);resize.observe(panel);resize.observe(overlay)
    }
    frame();
    // Only free opening tasks preselect a reply. Exchanges never do.
    (d.task?conversation.choices[0]:speaker).focus({preventScroll:true});
    return true
  }
  function key(ev){
    if(!active)return false;
    const {code,repeat}=ev,{choices,run}=active;
    const delta=code==='Tab'?(ev.shiftKey?-1:1):
      ({ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1})[code];
    if(!delta&&!['KeyE','Escape','Enter','NumpadEnter','Space'].includes(code))return false;
    ev.preventDefault();
    if(repeat)return true;
    const index=choices.indexOf(document.activeElement);
    if(delta){
      const from=index<0&&delta<0?0:index;
      choices[(from+delta+choices.length)%choices.length].focus()
    }else if(code!=='Escape'&&run.state.talk?.task)choices[Math.max(0,index)].click();
    else if(code==='KeyE'||code==='Escape')run.close();
    else if(index>=0)choices[index].click();
    else if(choices.length===1)run.close();
    return true
  }
  return {show,hide,key}
})();

