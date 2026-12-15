'use strict';
// All chart movement uses the same world coordinates as the painted islands.
// Boarding starts a playable journey. Inspecting a route costs nothing.
function seaViews({open,el,btn,illustrate,stage,overlay}){
  let chartKey=null;
  const text=(s,cls='seaNote')=>el('p',cls,s);
  const link=(s,fn)=>btn(s,fn,'vLink');
  const action=(s,fn)=>btn(s,fn,'textAction course');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const islandName=i=>i?shores[i-1].name:'Sanctuary';
  function stores(source){
    const box=el('div','cargoTotals');
    for(const key of ['embers','wood','food']){
      const value=source[key]||0,cell=el('span','bulk'),icon=sheet(16,16);
      raidProps.icon(icon,key);
      cell.append(icon.canvas,el('span','bulkValue',String(value)),el('span','bulkName',key));
      cell.setAttribute('aria-label',value+' '+key);
      cell.classList.toggle('scarce',!value);box.append(cell)
    }
    return box
  }
  function heading(r){
    const purse=stage.firstElementChild.children[1];purse.replaceChildren(stores(r))
  }
  function sea(run){
    const g=run.state,r=g.realm,a=g.drop?.raid,api=run.claims.world;
    const [left,right]=open(run,'The Shrouded Sea','seaChart');
    heading(r);
    const w=510,h=300,sites=seaArt.sites;
    const at=a&&!a.defense?a.site:0;
    const names=sites.map((_,i)=>i).filter(i=>r.seen&1<<i);
    let sel=g.chartSite,drag=null,moved=false;
    const chart=el('div','seaPaper'),routes=el('div','seaRoutes'),pins=[],tabs=[];
    left.append(chart,routes);
    const state={cx:475,cy:370,seen:r.seen,scouted:r.scouted,spent:r.spent,selected:sel,at,links:r.links,starved:r.starved};
    function move(x,y){
      state.cx=clamp(round(x),w/2,1100-w/2);state.cy=clamp(round(y),h/2,700-h/2);
      for(const i of names){
        const point=sites[i],px=w/2+point.x-state.cx,py=h/2+point.y-state.cy;
        const pin=pins[i];
        if(!pin)continue;
        pin.style.left=px/w*100+'%';pin.style.top=py/h*100+'%';
        pin.hidden=px<0||px>w||py<0||py>h
      }
    }
    function center(i){
      const q=sites[i],origin=sites[at];
      // Leave room for the full island and its label, even at the far
      // northern capital. Use the same camera on open and on re-selection.
      move(q.x+clamp((origin.x-q.x)/2,-170,170),q.y+clamp((origin.y-q.y)/2-13,-80,72))
    }
    function choose(i){
      if(g.mode!=='sea')return;
      sel=state.selected=g.chartSite=i;
      center(i);
      audioEngine.play('click');describe()
    }
    center(sel);
    illustrate(chart,w,h,(z,t)=>seaArt.draw(z,w,h,reduced.matches?0:t,state));
    for(const i of names){
      const name=islandName(i),b=btn('',ev=>{if(!moved||!ev?.detail)choose(i)},'islePin');
      b.append(el('span','',name));b.setAttribute('aria-label','Select '+name);
      b.tabIndex=-1;pins[i]=b;chart.append(b);
      const tab=btn(name,()=>choose(i),'routeTab');
      tab.style.setProperty('--route',i?shores[i-1].tint:'#9beedd');
      routes.append(tab);tabs[i]=tab
    }
    if(names.length<sites.length)routes.append(el('span','inFog','Uncharted'));
    chart.onpointerdown=ev=>{
      if(drag||ev.button!==0)return;
      moved=false;
      drag={id:ev.pointerId,x:ev.clientX,y:ev.clientY,cx:state.cx,cy:state.cy}
    };
    chart.onpointermove=ev=>{
      if(ev.pointerId!==drag?.id)return;
      const x=drag.x-ev.clientX,y=drag.y-ev.clientY;
      if(!moved&&abs(x)+abs(y)<5)return;
      if(!moved)chart.setPointerCapture(ev.pointerId);
      moved=true;
      const scale=w/chart.getBoundingClientRect().width;
      move(drag.cx+x*scale,drag.cy+y*scale)
    };
    chart.onpointerup=chart.onpointercancel=ev=>{
      if(drag?.id===ev.pointerId)drag=null
    };
    chart.onlostpointercapture=ev=>{
      // Touch begins with implicit capture by a pin. Its loss bubbles when
      // the paper takes capture and must not end the newly started pan.
      if(ev.target===chart&&drag?.id===ev.pointerId)drag=null
    };
    chart.onpointerleave=()=>{if(!moved)drag=null};
    function describe(){
      const q=shores[sel-1],known=!!(r.scouted&1<<sel),lost=!!(r.spent&1<<sel);
      state.starved=r.starved;
      for(const i of names){
        tabs[i].dataset.link=r.starved&1<<i?'dark':r.links&1<<i?'live':'';
        for(const b of [pins[i],tabs[i]])b.setAttribute('aria-pressed',String(i===sel))
      }
      right.replaceChildren();
      const add=(s,cls)=>right.append(text(s,cls));
      function depart(label,site,go,home=false){
        const fare=shores[site-1].fare,cost=home?r.returnFare:fare*2;
        const rate=fare===1?'1 ember':fare+' embers';
        add(api.distance(site)+'s  ·  '+rate+(home?' to return':' each way'),'routeBill');
        if(!home)add('Round trip  ·  '+cost+' embers'+(r.food?' + 1 food':'  ·  No rations'),'seaFine');
        const doomed=r.embers<=cost;
        let confirmed=false;
        if(doomed)add('The fire will go out before your cargo lands. Everything will be lost.','seaLoss');
        else if(r.embers<=cost+2)add('Little fuel left for time ashore.','seaLoss');
        const b=action(label,()=>{
          if(doomed&&!confirmed){confirmed=true;b.textContent='Risk everything';return}
          go()
        });
        right.append(b)
      }
      right.style.setProperty('--tint',q?q.tint:'#a7e9df');
      const nav=el('div','seaLinks');
      if(!sel){
        add(a?.alarm?'Under attack':api.complete()?'The last light':'Home waters','seaEyebrow');
        add('Sanctuary','seaTitle');
        if(a){
          add(a.defense?api.defenseText()+'  ·  Protect the Sanctuary.':
            a.alarm?'The warning bell is ringing. The east gate will fall in '+Math.ceil(a.alarm)+' seconds.':
            api.canReturn()?a.raided?'The raiders have left. The way home is clear.':
              'The Sanctuary has a '+api.returnChance(at)+'% chance of an attack on the flight home.':
              'Find the blimp on the western shore or take the castle fire to call it east.');
          right.append(stores(a));
          if(api.canReturn())depart(a.alarm?'Defend home':'Fly home',at,api.home,true);
          nav.append(link('Resume',run.close))
        }else{
          add(api.complete()?'The last voice on the wind was ours. Another chain of islands drifts into reach.':
            r.food?'The fire burns while you are away. At zero embers, everyone falls.':'Our people are hungry. The watch burns more fuel and fewer soldiers stand guard.');
          if(r.links){
            const n=api.count(r.links);
            add(api.active()+' / '+n+' supplied  ·  +'+api.active()*6+'s warning','routeActive');
            add('Each return  ·  '+n+' ember'+(n>1?'s':'')+' + '+n+' food','routeBill');
            if(r.starved)add('Select a red route to send relief.','seaLoss')
          }
          add(['Gate unguarded','Timber palisade','Reinforced gate','Watchtower'][r.wall]+'  ·  '+r.wall+' / 3','seaEyebrow');
          if(r.wall<3){
            const b=action('Fortify',()=>{if(api.fortify()){heading(r);describe()}});
            b.disabled=r.wood<api.cost();right.append(b);add(api.cost()+' wood  ·  delays raiders','seaFine')
          }else add('The watch buys us 24 extra seconds.','seaFine');
          if(api.complete())nav.append(link('Sail onward',api.drift));
          nav.append(link('Return',run.close))
        }
      }else{
        const bound=!!(r.links&1<<sel),cut=!!(r.starved&1<<sel);
        add(lost?'Extinguished':cut?'Supply interrupted':bound?'Sanctuary territory':known?q.kind:'Through the mist','seaEyebrow');
        add(q.name,'seaTitle');
        if(!lost)add(['Village','Town','City'][q.size]+'  ·  '+(q.size+1)+' seal'+(q.size?'s':''),'routeBill');
        if(!lost&&!a)add('Home raid risk  ·  '+api.raidChance(sel)+'% in 90s ashore  ·  '+api.returnChance(sel)+'% flying back','seaFine');
        add(lost?'The fire is cold. Nothing answers our signal.':cut?'Their watch has gone silent.':bound?'Their lookouts give us six more seconds to reach the gate.':q.rumor);
        if(bound){
          add('1 ember + 1 food per return',cut?'seaLoss':'routeActive');
          if(cut&&!a){
            const b=link('Send relief',()=>{if(api.supply(sel)){heading(r);describe()}});
            b.disabled=r.embers<=1||!r.food;right.append(b);
            if(b.disabled)add(r.food?'Keep the last ember burning.':'Bring home food to reopen this route.','seaFine')
          }
        }
        if(known&&!lost){
          add(q.lord,'seaLord');
          add(api.yieldFor(q,false)+' to '+api.yieldFor(q,true)+' embers  ·  '+q.stores.reduce((v,n,i)=>v+([0,2,4,5].includes(i)?n:0),0)+' wood  ·  '+q.stores.reduce((v,n,i)=>v+([1,3,6].includes(i)?n:0),0)+' food','seaFine')
        }
        if(a){
          if(at===sel){
            add(a.drained?'The blimp waits at the castle.':a.defeated?'The hearth lies east.':districts.objective(a.town,g.x),'seaFine');
            right.append(stores(a))
          }
          if(a.alarm)depart('Defend home',at,api.home,true);
          nav.append(link('Resume',run.close))
        }else if(!lost){
          if(g.equipped<0)add('Choose a weapon in the lodge first.','seaFine');
          else{
            if(r.links&&(!bound||api.count(r.links)>1)){
              const n=api.count(r.links);
              add('All routes  ·  '+n+' ember'+(n>1?'s':'')+' + '+n+' food on return','seaFine')
            }
            depart('Set sail',sel,()=>api.sail(sel))
          }
        }else nav.append(link('Sanctuary',()=>choose(0)))
      }
      if(a&&!a.defense)nav.append(link('Raid map',api.atlas));
      if(!a&&g.equipped>=0)nav.append(link('Old expeditions',api.archives));
      right.append(nav)
    }
    chartKey=code=>{
      if(code==='ArrowLeft'||code==='ArrowRight'){
        choose(names[(names.indexOf(sel)+(code==='ArrowLeft'?names.length-1:1))%names.length]);return true
      }
      return false
    };
    center(sel);describe()
  }
  function vignette(left,id,dead=false){
    const window=el('div','skyWindow');left.append(window);
    const q=seaArt.sites[id];
    illustrate(window,292,194,(z,t)=>{
      seaArt.draw(z,292,194,reduced.matches?0:t,{cx:q.x,cy:q.y-10,seen:1<<id,scouted:1<<id,spent:dead?1<<id:0,selected:-1,at:id})
    })
  }
  function heartfire(run){
    const g=run.state,a=g.drop.raid,q=shores[a.site-1];
    const [left,right]=open(run,q.name,'fireChoice');
    heading(g.realm);vignette(left,a.site);
    left.append(text(q.story,'fireStory'));
    right.style.setProperty('--tint',q.tint);
    right.append(text('The castle hearth','seaEyebrow'),text('What will you leave them?','seaTitle'));
    for(const all of [false,true]){
      const count=run.claims.world.yieldFor(q,all);
      const b=btn('',()=>run.claims.world.take(all),'emberChoice');
      b.append(el('span','choiceName',all?'Extinguish':'Leave a spark'),el('span','yield','+'+count+' embers'),
        el('span','choiceHint',all?'The island falls. Any supply line ends.':'Join our territory. Send 1 ember and 1 food on every return for 6s more warning.'));
      right.append(b)
    }
    const vendor=islands[a.index];
    if(!(g.haven.restored&1<<a.index))right.append(text('Either choice brings home the '+treasures[vendor.key]+' for the '+vendor.vendor+'.','seaFine'));
    right.append(link('Step away',run.close))
  }
  function arrival(run){
    const g=run.state,b=g.report,a=b.raid,q=shores[a.site-1],won=b.reason==='safe';
    const [left,right]=open(run,won?a.defense?'The gate holds':'Homecoming':'Lost cargo','seaReturn');
    heading(g.realm);vignette(left,a.site,won&&a.extinguished);
    left.append(text(won&&a.extinguished?q.name+' slipped beneath the clouds.':won&&a.drained?'A light still burns in '+q.name+'.':q.name,'fireStory'));
    right.style.setProperty('--tint',q.tint);right.append(text(won?'Blimp hold':'Lost at sea','seaEyebrow'),stores(a));
    right.append(text(b.coins+' gold  ·  '+b.xp+' XP'+(b.finds.length?'  ·  '+b.finds.length+' gear':'')));
    if(b.restored)right.append(text(treasures[islands[b.island].key]+'  ·  '+islands[b.island].vendor+' restored','seaLord'));
    if(a.shipments)right.append(text('Sent to allies  ·  '+a.shipments+' ember'+(a.shipments>1?'s':'')+' + '+a.shipments+' food','routeActive'));
    if(a.interrupted)right.append(text('Supply interrupted  ·  '+shores.filter((q,i)=>g.realm.starved&2<<i).map(q=>q.name).join(', '),'seaLoss'));
    if(a.raided)right.append(text('Pillaged at home  ·  -'+a.raided.embers+' embers, -'+a.raided.wood+' wood, -'+a.raided.food+' food','seaLoss'));
    else if(a.defense&&won)right.append(text('The watch saved our stores. Two rations recovered.','seaLord'));
    else if(!won)right.append(text('The rescue cost two embers. You kept your experience.','seaLoss'));
    if(a.revealed)right.append(text('New route  ·  '+shores[a.revealed-1].name,'seaLord'));
    if(a.town.breach)left.append(text(({storm:'Front gate',roof:'Rooftop winch',tunnel:'Sluice passage'})[a.town.breach]+'  ·  '+(a.town.silenced?'Bell silenced':a.town.rang?'Watch alerted':'Unseen')+'  ·  '+a.town.captured+' / '+a.town.standards+' wards','seaFine'));
    if(run.claims.world.complete())right.append(text('Every other light has gone out. Select Sanctuary on the map to sail onward.','seaFine'));
    right.append(action('Return',run.close))
  }
  function ashes(run){
    const [left,right]=open(run,'The last ember','seaReturn');
    stage.firstElementChild.children[2].hidden=true;
    heading(run.state.realm);vignette(left,0,true);
    right.append(text('The bells go quiet.','seaTitle'),
      text('The last fire dies. The Sanctuary falls, taking you and the watch with it.'),
      text('This journey is over. A new keeper starts with an empty pack, a fresh chart and no Mastery.','seaFine'),
      action('New keeper',run.claims.world.restart))
  }
  return {sea,heartfire,arrival,ashes,stores,seaKey:code=>chartKey?.(code),releaseChart:()=>{chartKey=null}}
}
