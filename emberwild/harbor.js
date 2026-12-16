'use strict';
window.harbor=(()=>{
  let page=null;
  const el=(tag,style='',label='')=>{
    const e=document.createElement(tag);e.className=style;
    if(label)e.textContent=label;
    return e
  };
  function hide(){
    if(!page)return;
    const p=page;page=null;
    p.root.remove();p.world.inert=p.before
  }
  function key(ev){
    if(!page)return false;
    if(ev.code==='Escape'||ev.code==='KeyT'||ev.code==='KeyM'){
      ev.preventDefault();if(!ev.repeat)page.exit()
    }else if(ev.repeat&&['Space','Enter'].includes(ev.code))ev.preventDefault();
    else if(['Tab','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(ev.code)){
      ev.preventDefault();
      const items=[...page.root.querySelectorAll('button')].filter(b=>!b.disabled&&!b.hidden&&!b.closest?.('[hidden]'));
      const step=ev.code==='ArrowLeft'||ev.code==='ArrowUp'||ev.code==='Tab'&&ev.shiftKey?-1:1;
      items[(items.indexOf(document.activeElement)+items.length+step)%items.length]?.focus()
    }
    return true
  }
  function open(run,first,next,close){
    const g=run.state,r=g.realm,w=run.claims.world,trade=w.trade,data=harborTrade;
    if(!trade||g.mode!=='sea'||g.floor||g.drop||g.equipped<0)return;
    if(typeof campaign!=='undefined'&&!campaign.has(g,'harbor'))return;
    const canCross=typeof campaign==='undefined'||campaign.has(g,'crossing');
    hide();
    const world=$('game'),root=el('section'),desk=el('div','harborDesk');
    root.id='harbor';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
    root.setAttribute('aria-label','Sanctuary harbor');
    const p=page={root,world,before:world.inert,exit:()=>{hide();close()}};
    world.inert=true;
    const initial=first||r.trade.priority||1;
    let site=(r.seen&1<<initial)?initial:1,tab=canCross&&!!next,vows=0,confirm=false;
    const head=el('div','portHead'),nav=el('div','portTabs'),stock=el('div','portStock');
    const pane=el('div','portPane'),art=el('canvas','portArt'),capt=el('div','portCaption');
    art.width=280;art.height=154;
    const c=art.getContext('2d');c.imageSmoothingEnabled=false;
    const route=el('div','portRoute'),body=el('div','portBody'),aside=el('div','portAside');
    const feedback=el('div','portFoot');
    feedback.setAttribute('role','status');
    function btn(text,fn,style='',disabled=false){
      const b=el('button',style,text);b.type='button';b.disabled=disabled;
      b.onclick=()=>{if(page===p&&!b.disabled&&root.contains?.(b)!==false)fn(b)};
      return b
    }
    function toggle(b,value){b.setAttribute('aria-pressed',String(value))}
    function sound(){audioEngine.play('click')}
    function focus(b){if(b&&!b.disabled)b.focus({preventScroll:true})}
    const ports=btn('Harbor',b=>{tab=false;draw();focus(b);sound()}),
      onward=btn('Next crossing',b=>{tab=true;draw();focus(b);sound()});
    const quit=btn('Back',p.exit,'portQuit');
    nav.append(ports);
    if(canCross)nav.append(onward);
    head.append(nav,stock,quit);
    aside.append(art,capt);pane.append(aside,body);
    desk.append(head,route,pane,feedback);root.append(desk);document.body.append(root);
    const pins=[];
    for(let i=1;i<=6;i++){
      const known=!!(r.seen&1<<i),name=known?shores[i-1].name:'In fog';
      if(g.campaign&&!known)continue;
      const b=btn('',()=>{site=i;draw();focus(b);sound()},'portPin',!known);
      b.append(seaArt.badge(known?i:0,true),el('span','',name),el('small'));
      b.setAttribute('aria-label',name);pins[i]=b;route.append(b)
    }
    let clock=0,frame=0,pulse=-2;
    function paint(){
      harborArt.scene(c,tab?0:site,r,clock,tab,window.gameAccess?.motion.matches?2:clock-pulse)
    }
    p.advance=dt=>{
      if(window.gameAccess?.motion.matches)return;
      clock+=dt;
      if(clock-frame>=.05){frame=clock;paint()}
    };
    function draw(message='',target=''){
      confirm=false;
      const i=site,q=shores[i-1],port=data.ports[i],st=trade.orders(i);
      toggle(ports,!tab);toggle(onward,tab);
      route.hidden=tab;
      for(let j=1;j<=6;j++){
        const pin=pins[j];
        if(!pin)continue;
        const o=trade.orders(j);
        toggle(pin,j===i);
        const state=pin.disabled?'':o.lost?'Lost':!o.bound?'Unbound':!o.live?'Needs aid':o.first?'First call':o.built?'Working':'Allied';
        pin.children[2].textContent=state;pin.dataset.status=state
      }
      stock.replaceChildren();
      for(const [name,n] of [['Embers',r.embers],['Food',r.food],['Wood',r.wood]]){
        const part=el('span');part.append(el('b','',String(n)),el('span','',name));stock.append(part)
      }
      body.replaceChildren();capt.replaceChildren();
      const status=trade.win(),resolution=data.victories[status];
      const n=w.count(r.links),live=w.active(),closed=w.count(r.spent);
      function line(parent,text,style=''){parent.append(el('div',style,text))}
      function cap(label,detail){line(capt,label,'portLead');line(capt,detail)}
      function title(label,value){line(body,label,'portKicker');body.append(el('h2','',value))}
      function copy(text){line(body,text,'portCopy')}
      art.setAttribute('aria-label',tab?'The next chain of islands':q.name);
      desk.style.setProperty('--portTone',tab?'#a5ead9':q.tint);
      pulse=target?clock:-2;paint();
      if(tab){
        cap('Crossing '+r.cycle+'   /   '+live+' supplied   /   '+closed+' dark',
          resolution?resolution[1]:'Supply every remaining port. If some fires went out, house every displaced family. Or take all six fires.');
        title(g.campaign?'Optional crossing   ·   '+(r.cycle+1):
          status?'Victory   ·   Crossing '+r.cycle:'Chart the next sea',resolution?resolution[0]:'An unfinished voyage');
        if(g.campaign){
          copy('Stay to keep your routes and workshops. A new crossing resets the chart and leaves your chapter record intact.');
          body.append(btn('Stay in the Sanctuary',()=>{p.exit();run.close()},'portPrimary'))
        }
        if(resolution){
          copy({
            alliance:'At dusk six lanterns rise. For once the ferryman has no names to collect.',
            refuge:'Empty chairs fill up at supper. The children name each room after a shore.',
            solitude:'The watch rings the evening bell. For the first time, the echo is our own.'
          }[status]);
          copy('Next crossing   ·   '+resolution[2]);
          copy('Guards change formation. Each ruler gains a third phase.');
          const bonus=el('div','portReward');
          const drawBonus=()=>{bonus.textContent=vows?'Each hearth return   +'+data.tribute(vows)+' bonus embers':'No vows selected'};
          function leave(){
            if(!confirm){
              confirm=true;go.textContent='Confirm crossing '+(r.cycle+1);
              feedback.textContent='Routes, workshops and the chart reset. Keep your town, gear, records and stores.';
              return
            }
            if(trade.win()!==status){draw();return}
            hide();w.drift(vows)
          }
          const go=btn('Sail onward',leave,g.campaign?'':'portPrimary');
          data.vows.forEach(([name,tip],j)=>{
            const b=btn('',()=>{
              vows^=1<<j;toggle(b,!!(vows&1<<j));confirm=false;go.textContent='Sail onward';
              feedback.textContent='Vows last for one crossing. Each adds 2 embers per hearth return.';
              sound();drawBonus()
            },'portVow');
            b.append(el('b','',name),el('span','',tip));toggle(b,!!(vows&1<<j));body.append(b)
          });
          drawBonus();body.append(bonus,go)
        }else{
          const missing=6-n-closed,rooms=w.count(r.spent&~r.hearth?.settled);
          if(missing)copy('Bring home the hearth choice from '+missing+' more island'+(missing===1?'':'s')+'.');
          if(r.starved)copy('Send relief to '+w.count(r.starved)+' silent route'+(w.count(r.starved)===1?'':'s')+'.');
          if(rooms)copy('House '+rooms+' displaced household'+(rooms===1?'':'s')+' at the Sky dock for 2 wood each.');
          if(r.trade.legacy)copy(data.victories[r.trade.legacy][0]+'   ·   '+data.victories[r.trade.legacy][2]);
          if(r.vows)copy('Vows   ·   '+data.vows.filter((v,j)=>r.vows&1<<j).map(v=>v[0]).join(', '));
          body.append(btn('Manage routes',()=>ports.click(),'portPrimary'))
        }
      }else{
        const cargo=data.manifest(port.cargo);
        const plan=trade.forecast();
        cap(live+' of '+n+' routes supplied',n?'Upkeep costs '+n+' food and '+n+' ember'+(n===1?'':'s')+'. '+(r.trade.priority?shores[r.trade.priority-1].name+' gets the first shipment.':'Supply follows chart order.'):'Leave a spark and return safely to open a route.');
        if(plan.short)line(capt,'Current stores cover '+plan.covered+' of '+plan.total+' shipments.','portShort');
        title(q.name+'   ·   '+(st.lost?'Extinguished':!st.bound?'No route':!st.live?'Shipment due':st.built?'In production':'Allied'),port.name);
        copy(st.lost?'The island is gone. Its workshop and trade are lost for this crossing.':
          'After each safe hearth delivery, a working port sends '+cargo+'.'+(port.perk?' '+port.perk:''));
        let selected;
        function action(label,id,disabled=false,style=''){
          const b=btn(label,()=>{
            const ok=id==='relief'?w.supply(i):trade.act(i,id);
            if(!ok){draw('Stores or routes changed. Check this shipment.');return}
            const msg={relief:q.name+' is supplied.',build:port.name+' is ready.',exchange:'Received '+data.label(port.sell)+'.',priority:st.first?'Chart order restored.':q.name+' will be supplied first.'}[id];
            draw(msg+(canCross&&trade.win()?'   ·   A new crossing is available.':''),id)
          },style,disabled);
          if(target===id)selected=b;body.append(b)
        }
        if(st.bound){
          if(!st.live){
            copy('The workshop and exchange are on hold. Keep at least one ember at home.');
            action('Send relief   ·   1 food + 1 ember','relief',!st.relief,'portPrimary')
          }else{
            if(!st.built)action('Build   ·   '+port.cost+' wood','build',!st.build,'portPrimary');
            else line(body,'Working   ·   +'+cargo,'portReward');
            if(st.offer)action('Trade '+data.label(port.pay)+' for '+data.label(port.sell),'exchange',!st.exchange,st.built?'portPrimary':'');
            else copy('The next offer comes with a safe hearth delivery.')
          }
          action(st.first?'Restore chart order':'Supply first','priority');
          if(target)focus(selected&&!selected.disabled?selected:pins[i])
        }else if(!st.lost)copy('Keep the fire lit to open this workshop. Taking all the embers closes this port.');
      }
      feedback.textContent=message||(tab?(status?'Choose any vows for the next crossing, or sail without them.':'Return to the chart whenever you are ready.'):
        status&&canCross?'Keep tending this coast or choose Next crossing.':'Each supplied ally makes one offer per safe hearth delivery.')
    }
    draw();focus(tab?onward:pins[site]);
  }
  return {open,hide,key,advance:dt=>page?.advance(dt),get visible(){return !!page}}
})();
