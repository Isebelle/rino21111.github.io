'use strict';
// A single reader for the campaign and the no-save edition in the guide.
// The pages are projections of the keeper's state. Only the preview gets
// controls for changing that state, and the reader never commits an outcome.
window.ferryBook=(()=>{
  const endings={open:'Opening',chorus:'The Seventh Voice',kept:'The Long Route',mixed:'Lights Apart',
    harbor:'Room for Seven',alone:'One Light',ashes:'Cold Water'};
  let openPage=null;
  function el(tag,style,text){
    const node=document.createElement(tag);
    if(style)node.className=style;
    if(text)node.textContent=text;
    if(tag==='button')node.type='button';
    return node
  }

  // The small brass tabs repeat the six silhouettes on the chart.
  // Each symbol is cut on a 16 pixel square. The swatches are enamel.
  function mark(site){
    const canvas=el('canvas','fjMark');
    canvas.width=canvas.height=16;canvas.setAttribute('aria-hidden','true');
    const z=canvas.getContext('2d');
    const gold='#e2a658',sun='#fff0ae',edge='#945035',ink='#1d2332';
    const color=['#8bdad0','#fd8a60','#7ee4d2','#ffaaa9','#ffe178','#a3cdf8','#efadc9'][site]||sun;
    const box=(c,x,y,w=1,h=1)=>{z.fillStyle=c;z.fillRect(x,y,w,h)};
    const line=(c,x,y,dx,dy,n)=>{for(let i=0;i<n;i++)box(c,x+dx*i,y+dy*i)};
    switch(site){
      case 0: // Ferry
        box(gold,7,1,1,11);box(color,8,1,4,2);box(sun,8,2,2);
        for(let i=0;i<5;i++){box(sun,5-i,5+i,i+2);box(gold,8,5+i,i+1)}
        box(gold,0,10,16);box(edge,2,11,12);box(gold,4,12,8);
        box(color,1,14,5);box(color,8,14,7);break;
      case 1: // Vesper bell
        box(color,7,1,2,3);box(sun,5,3,6);box(gold,4,4,8,2);box(gold,3,6,10,4);
        box(edge,10,6,2,4);box(sun,5,5,1,4);box(gold,2,10,12);
        box(sun,1,11,14);box(edge,1,12,14);box(color,7,13,2,2);break;
      case 2: // Drowned crown
        for(let i=0;i<6;i++)box(gold,7-Math.min(i,4),3+i,2+2*Math.min(i,4));
        for(let i=0;i<6;i++){box(sun,1,4+i,i+1);box(gold,14-i,4+i,i+1)}
        box(color,7,1,2,2);box(ink,6,6,4,4);box(color,7,6,2,4);box(color,6,7,4,2);
        box(gold,2,10,12,3);box(sun,2,11,12);box(color,2,14,4);box(color,8,14,6);break;
      case 3: // Singing egg
        box(sun,6,1,4);box(gold,5,2,6,12);box(sun,4,4,8,9);box(gold,3,6,10,5);
        box(ink,5,5,6,6);box(color,7,4,2,8);box(color,6,6,4,4);
        box(sun,7,7,2);box(edge,6,14,4);
        for(let i of [0,15]){box(color,i,6,1,4);box(sun,i?14:1,3)}
        break;
      case 4: // Noon seal
        box(color,7,0,2,16);box(color,0,7,16,2);
        line(sun,2,2,1,1,12);line(sun,2,13,1,-1,12);
        box(edge,5,3,6,10);box(edge,3,5,10,6);box(gold,4,4,8,8);
        box(color,5,5,6,6);box(sun,7,6,2,4);box(sun,6,7,4,2);break;
      case 5: // Ferry lamp
        box(gold,6,0,4);box(gold,5,1,1,3);box(gold,10,1,1,3);
        box(gold,4,3,8);box(sun,2,4,12);box(edge,3,5,10);
        box(gold,4,6,1,6);box(gold,11,6,1,6);box(color,6,8,4,4);
        box(color,7,6,1,3);box(sun,7,9,2,3);box(gold,3,12,10,2);box(sun,5,14,6);break;
      case 6: // Echo pipes
        for(let i=0;i<4;i++){
          const x=2+3*i,y=4-i,h=11-i;
          box(gold,x,y,2,h);box(sun,x,y+1,1,h-2);box(color,x,y,2)
        }
        box(edge,1,7,13,3);box(color,1,8,13);box(sun,6,7,2,3);break;
      case 7: // Open book
        box(edge,0,4,16,10);box(gold,1,3,14,10);box(sun,2,2,4,10);box(sun,10,2,4,10);
        box(edge,7,4,2,10);box('#cc4c36',10,2,2,8);box('#cc4c36',11,10);break;
      case 8: case 9:
        for(let i=0;i<6;i++){
          const x=site===8?8-i:6+i;
          box(sun,x,2+i,2,2);box(sun,x,12-i,2,2)
        }
        break;
      default:
        for(let i=0;i<9;i++){
          box(sun,3+i,3+i,2,2);box(sun,3+i,11-i,2,2)
        }
    }
    return canvas
  }

  function hide(){
    const a=openPage;
    if(!a)return;
    openPage=null;
    if(a.frame!=null)cancelAnimationFrame(a.frame);
    a.root.remove();
    if(a.world)a.world.inert=a.wasInert;
    if(a.focus?.isConnected)a.focus.focus?.({preventScroll:true})
  }
  function key(ev){
    const a=openPage;
    if(!a)return false;
    const code=ev.code||ev.key;
    if(code==='Escape'||code==='KeyL'||code==='l'||code==='L'){
      ev.preventDefault();if(!ev.repeat)a.exit()
    }else if(code==='Tab'){
      const ring=a.ring(),i=ring.indexOf(document.activeElement),n=ring.length;
      ev.preventDefault();
      ring[ev.shiftKey?(i<=0?n-1:i-1):(i+1)%n].focus()
    }else if(document.activeElement!==a.picker&&['ArrowUp','ArrowDown','PageUp','PageDown'].includes(code)){
      // On a short screen the leaves scroll independently of the binding.
      // Don't let those keys move the guide underneath the journal.
      ev.preventDefault();
      const step=code.startsWith('Page')?Math.max(42,a.roll.clientHeight-42):42;
      a.roll.scrollTop+=code.endsWith('Up')?-step:step
    }else if(document.activeElement!==a.picker&&['ArrowLeft','ArrowRight','Home','End'].includes(code)){
      ev.preventDefault();
      const site=code==='Home'?0:code==='End'?6:(a.site+(code==='ArrowLeft'?6:1))%7;
      if(!ev.repeat){a.show(site);a.tabs[site].focus({preventScroll:true})}
    }
    // Enter, Space and the native select keep their browser behaviour.
    return true
  }

  function open({g,site=0,close,choose,read,preview=false}){
    hide();
    const root=el('section'),world=document.getElementById('game')||document.getElementById('book');
    const a=openPage={root,world,wasInert:world?.inert,focus:document.activeElement,tabs:[],site:-1};
    const sample=preview&&typeof choose==='function';
    root.id='ferryJournal';
    root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
    root.setAttribute('aria-label','The Seventh Seat');
    if(world)world.inert=true;
    function exit(){
      if(openPage!==a)return;
      hide();close?.()
    }
    function button(caption,style,action){
      const b=el('button',style,caption);
      b.onclick=()=>{if(openPage===a)action()};
      return b
    }
    a.exit=exit;
    const stage=el('div','fjStage'),top=el('div','fjTop'),tabs=el('div','fjTabs');
    const count=el('span','fjCount'),dismiss=button('','fjClose',exit);
    dismiss.setAttribute('aria-label','Close journal');dismiss.setAttribute('aria-keyshortcuts','Escape L');
    dismiss.append(el('span','','Close'),mark(10));
    const mast=el('div','fjMast');
    top.append(mark(7),mast,el('div','fjRule'),count,dismiss);
    tabs.setAttribute('role','navigation');tabs.setAttribute('aria-label','Journal pages');
    const viewport=a.roll=el('div','fjRoll'),cover=el('div','fjCover');
    const left=el('div','fjLeft'),right=el('div','fjRight');
    const location=el('div','fjLocation'),place=el('span'),number=el('span','fjNumber');
    location.append(place,el('div','fjRule'),number);
    const inset=el('div','fjInset'),art=el('canvas','fjView');
    art.width=320;art.height=164;inset.append(art);
    const note=el('p','fjNote');
    left.append(location,inset,note);
    const heading=el('h2','fjHeading'),kicker=el('div','fjKicker'),body=el('p','fjText');
    const quote=el('div','fjQuote'),by=el('div','fjBy'),voice=el('p','fjVoice');
    quote.append(by,voice);
    right.append(kicker,heading,body,quote);
    cover.append(left,right,el('div','fjBinding'));
    viewport.append(cover);
    const foot=el('div','fjFooter'),tip=el('div','fjTip');
    const prev=button('','fjPrev',()=>show((a.site+6)%7));
    const next=button('','fjNext',()=>show((a.site+1)%7));
    prev.setAttribute('aria-label','Previous page');next.setAttribute('aria-label','Next page');
    prev.setAttribute('aria-keyshortcuts','ArrowLeft');next.setAttribute('aria-keyshortcuts','ArrowRight');
    prev.append(mark(8),el('span','','Previous'));next.append(el('span','','Next'),mark(9));
    foot.append(prev,tip,next);
    const live=el('span','fjLive');live.setAttribute('role','status');
    stage.append(top,tabs,viewport,foot,live);root.append(stage);

    // Keep controls mounted during changes so adjusting an ending never
    // drops focus, and a touch only changes the current page once.
    const choices=el('div','fjChoices');
    function change(value){
      if(!sample||openPage!==a)return;
      choose(a.site,value);
      if(openPage===a)show(a.site)
    }
    const keep=button('Keep lit','fjKeep',()=>{if(a.site)change('lit')});
    const take=button('Take all','fjTake',()=>{if(a.site)change('dark')});
    const picker=a.picker=el('select','fjPicker');
    if(sample){
      picker.setAttribute('aria-label','Preview an ending');
      for(const [key,label] of Object.entries(endings)){
        const option=el('option','',label);option.value=key;picker.append(option)
      }
      picker.onchange=()=>{if(!a.site&&Object.hasOwn(endings,picker.value))change(picker.value)};
      choices.append(el('span','','Preview · No save'),picker,keep,take);right.append(choices)
    }
    a.ring=()=>[dismiss,...a.tabs,...(sample?(a.site?[keep,take]:[picker]):[]),prev,next];

    function paint(t){
      if(openPage!==a)return;
      window.ferryArt.draw(art,a.site,a.state,t)
    }
    function show(index){
      if(openPage!==a)return;
      const changed=index!==a.site;
      if(changed)read?.(index);
      const pages=Array.from({length:7},(_,i)=>window.ferryTale.page(g,i));
      const p=pages[index];
      a.site=index;a.state=p.state;
      mast.textContent='The Seventh Seat'===p.title?"Keeper's journal":'The Seventh Seat';
      count.textContent=pages.slice(1).filter(page=>page.known).length+' / 6 records';
      pages.forEach((page,i)=>{
        if(!a.tabs[i]){
          const tab=button('','fjTab',()=>show(i));
          tab.append(mark(i),el('span'));
          a.tabs.push(tab);tabs.append(tab)
        }
        const tab=a.tabs[i];
        tab.setAttribute('aria-current',i===index?'page':'false');
        tab.setAttribute('aria-label',page.place);
        tab.setAttribute('data-found',!i||page.known?'yes':'no');
        tab.children[1].textContent=page.place
      });
      place.textContent=p.place;
      number.textContent=index?'0'+index:'';
      art.setAttribute('aria-label',p.place+' · '+p.title);
      // The chapter record remembers the first six decisions. The ferry
      // story below still reflects later relief and newly housed families.
      const chapter=!index&&!sample&&g.campaign?.chapter===2&&p.state!=='ashes';
      kicker.textContent=chapter?'Chapter I   ·   '+g.campaign.ending:p.kicker;
      heading.textContent=p.title;body.textContent=p.text;
      by.textContent=p.by;voice.textContent=p.voice;quote.hidden=!p.voice;
      note.textContent=chapter?p.note+'   ·   Chapter II   /   The Cinder Crown':p.note;tip.textContent=p.foot;
      live.textContent=[p.place,p.title,p.note].filter(Boolean).join('. ');
      if(sample){
        picker.hidden=!!index;
        take.hidden=keep.hidden=!index;
        keep.setAttribute('aria-pressed',String(p.state==='lit'||p.state==='dim'));
        take.setAttribute('aria-pressed',String(p.state==='dark'));
        if(!index)picker.value=p.state
      }
      if(changed)viewport.scrollTop=0;
      paint(0)
    }
    a.show=show;
    document.body.append(root);
    show(Number.isInteger(site)&&site>=0&&site<7?site:0);
    a.tabs[a.site].focus?.({preventScroll:true});
    if(typeof cancelAnimationFrame==='function'&&typeof requestAnimationFrame==='function'){
      const reduced=(globalThis.gameAccess?.motion||window.matchMedia?.('(prefers-reduced-motion: reduce)'));
      if(reduced?.matches)return;
      let last=0;
      function animate(time){
        if(openPage!==a)return;
        if(time-last>80&&!document.hidden&&!reduced?.matches){paint(time/1000);last=time}
        a.frame=requestAnimationFrame(animate)
      }
      a.frame=requestAnimationFrame(animate)
    }
  }
  return {open,hide,key}
})();

