'use strict';
// The same street seen from Orra's hearth and from the homeward flight.
// Cache the masonry, sky and roofs. The light, shutters and figures below
// are local to the illustration and never write to a raid or the chart.
function bellwakeEvening(){
  const w=224,h=136,z=sheet(w,h),rng=randomSeed(912),windows=[];
  const ink='#101727',pine='#253345',rim='#976750',brass='#df9c52';
  rect(z,vertical(z,0,97,[[0,'#142444'],[.34,'#565379'],[.68,'#ca776b'],[1,'#ffcb88']]),0,0,w,h);
  for(let i=0;i<66;i++)rect(z,'#fff2c37a',rng(0,w),rng(2,42));
  oval(z,'#ffe288',132,41,13);oval(z,'#fff2bc',132,40,12);
  glow(z,132,40,44,'#ffa34d',.34);
  for(let i=0;i<26;i++){
    const x=rng(15,210),y=rng(19,62),l=rng(10,50);
    rect(z,'#f5997945',x-l/2,y,l,rng(1,3));rect(z,'#ffcf986e',x-l/4,y+2,l/2)
  }
  // The little foundry roofs sit behind the great bell.
  for(let x=0;x<w;x+=7){
    const y=round(rng(59,76));
    rect(z,'#5a475f',x,y,9,98-y);
    if(rng()<.42){
      rect(z,'#5a475f',x+1,y-14,4,16);rect(z,'#483c58',x,y-15,6,2);
      for(let j=0;j<6;j++)oval(z,'#62486366',x+2+j*3,y-18-j*2,3+j,2+j*.4)
    }
  }
  const tower=96;
  rect(z,'#302b46',82,55,29,39);rect(z,'#58394b',105,56,6,28);
  for(const x of [82,106]){
    rect(z,'#25223c',x,31,5,27);rect(z,rim,x+4,33,1,22)
  }
  for(const y of [31,55,59]){
    rect(z,ink,79,y,35,4);rect(z,'#ad6b59',79,y,35);
    rect(z,'#784858',82,y+2,29)
  }
  poly(z,'#29243c',[75,31,85,23,tower,7,107,23,117,31]);
  poly(z,'#714455',[tower,7,107,23,117,31,102,28]);
  for(const x of [80,86,106,112])line(z,'#c77659',x,29,tower,9);
  rect(z,ink,tower,2,1,12);speck(z,tower,5,2,'#ffcc75');
  for(let row=0;row<2;row++){
    let x=-5;
    while(x<w){
      const b=round(rng(13,26)),y=round(rng(69,78))+row*11;
      const roof=row?'#232236':'#392e47';
      rect(z,row?'#292336':'#51374a',x,y,b,100-y);
      poly(z,roof,[x-2,y,x+b*.4,y-rng(7,14),x+b+1,y]);
      rect(z,'#96604e',x,y,b);
      for(let k=3;k<b-3;k+=6){
        const u=x+k;
        if(rng()<.7&&u>35&&u<145&&(u<43||u>72))windows.push([u,y+3])
      }
      x+=b
    }
  }
  rect(z,vertical(z,97,h,[[0,'#775062'],[1,'#152034']]),0,97,w,h-97);
  for(let i=0;i<220;i++){
    const y=round(rng(98,h));
    rect(z,i%2?'#c3816a70':'#241d36b0',rng(0,w),y,rng(1,9),y>116?2:1)
  }
  // Timbered doorway, fluted lintel and a recessed pair of shutters.
  rect(z,ink,153,22,72,90);
  for(let y=30;y<111;y+=5)rect(z,y%2?'#382c39':'#483340',155,y,69,4);
  poly(z,'#222238',[135,45,193,0,w,0,w,43]);
  for(let j=0;j<5;j++)line(z,'#513947',139+14*j,43,195+14*j,0,2);
  line(z,ink,133,44,193,-2,5);line(z,rim,134,45,193,0);
  rect(z,ink,145,42,79,7);rect(z,'#8d5345',144,42,80,2);
  for(const x of [152,195,215]){
    rect(z,ink,x,47,8,65);rect(z,'#744838',x+1,49,2,60);
    rect(z,'#523b42',x-1,54,10,3);rect(z,brass,x+2,55,2)
  }
  rect(z,ink,160,56,35,53);rect(z,'#734639',160,55,34,2);
  rect(z,'#52383c',151,109,57,4);rect(z,ink,147,113,61,5);
  rect(z,rim,147,113,61);rect(z,'#362939',142,118,68,3);
  // Wrought-iron bracket and the post that carries the red ribbons.
  rect(z,ink,20,0,13,122);rect(z,'#50343d',27,0,4,118);rect(z,rim,31,20,2,91);
  line(z,ink,30,49,53,25,4);line(z,rim,32,50,54,27);
  for(const y of [23,31,70,97,112]){
    rect(z,ink,18,y,18,5);rect(z,'#9f6745',19,y+1,16,1);rect(z,brass,31,y+2,2)
  }
  rect(z,ink,16,20,56,7);rect(z,'#8c5345',17,21,54,2);
  rect(z,ink,15,116,23,9);rect(z,'#674234',15,116,23);
  for(let y=26;y<45;y+=4){
    rect(z,ink,56,y,4,5);rect(z,rim,57,y+1,2,3)
  }
  // A dark, rounded edge anchors the view in the paused journal.
  function draw(c,time,state,lamps){
    const dark=state==='dark',home=state==='spark',dim=state==='dim';
    const pulse=sin(time*4.2),light=dark?0:dim?.42:home?1:.78;
    c.drawImage(z.canvas,0,0);
    if(dark||dim)rect(c,dark?'#092039b8':'#13203955',0,0,w,h);
    if(light){
      for(const [x,y] of windows){
        if(!home&&x%3)continue;
        rect(c,dim?'#b87c60':'#ffbd6a',x,y,2,3);
        if(x%5===0)glow(c,x,y,9,'#ff7935',.32*light)
      }
    }
    // The bell and its clapper move around separate pivots.
    const dx=home?round(3*sin(time*3)):0,head=tower+dx;
    const gold=dark?'#4b4350':'#f5b45e';
    rect(c,ink,tower-1,34,3,7);
    oval(c,ink,head,43,6,6);rect(c,ink,head-6,43,13,6);
    rect(c,ink,head-8,48,17,3);oval(c,gold,head-dx,52,2);
    rect(c,gold,head-7,48,15,1);rect(c,gold,head+3,41,2,7);
    glow(c,tower,46,29,'#ff9830',light*.44);
    if(dark){
      for(const x of [161,178]){
        rect(c,'#182436',x,58,15,51);
        for(let y=60;y<107;y+=5)rect(c,'#253043',x+1,y,13,2);
        line(c,'#101a28',x+1,99,x+11,68,3)
      }
      for(let i=0;i<12;i++)rect(c,'#c8e3f995',61+i*9,80+36*((time*.14+i*.29)%1))
    }else{
      rect(c,vertical(c,57,108,[[0,'#bc582e'],[1,'#ffdc84']]),161,58,32,51);
      rect(c,'#9c4b32',162,84,30);rect(c,'#ffe49a',174,68,16,12);
      rect(c,'#98533b',181,68,2,12);rect(c,'#98533b',174,73,16,2);
      poly(c,'#ffac4e52',[161,109,193,109,172,135,63,135]);
      glow(c,171,89,52,'#ff812a',.5*light);
      for(const side of [-1,1]){
        const width=home?2:dim?14:7,x=side===1?193-width:161;
        rect(c,'#402434',x,58,width,51);
        for(let y=60;y<106;y+=5)rect(c,'#71413a',x,y,width,2)
      }
      if(!dim){
        // A worker stoops to meet the child on the step.
        const nod=home?round(2*sin(time*2)):0;
        if(home){
          oval(c,ink,154,78+nod,5,6);rect(c,ink,147,76+nod,15,2);
          poly(c,ink,[149,81+nod,157,84+nod,155,101,140,101,144,87+nod]);
          for(const x of [143,151])rect(c,ink,x,100,4,10);
          line(c,ink,154,86+nod,166,94,3);
          line(c,'#d57541',155,85+nod,162,90);
          line(c,'#ef5742',156,85+nod,146,83+nod,2);rect(c,'#ffbe63',158,81+nod,1,3)
        }
        const x=home?168:174;
        oval(c,'#402534',x,90,4,5);rect(c,'#702c36',x-5,88,10,2);
        poly(c,home?'#982e37':'#402534',[x-3,94,x+3,94,x+5,105,x-5,105]);
        for(const dx of [-3,1])rect(c,'#402534',x+dx,103,2,6);
        line(c,'#402534',x+3,95,x+5,100,2);
        if(home){
          line(c,'#402534',x-2,96,160,91+nod,2);
          for(const y of [96,99,102])rect(c,'#ffd05c',x-1,y)
        }else line(c,'#402534',x-3,95,x-7,92,2)
      }
    }
    // Three small waylamps remember the families who reached shelter.
    for(let i=0;i<3;i++){
      const x=77+i*23,y=90+i*2;
      rect(c,ink,x-1,y,2,102-y);rect(c,ink,x-3,y-5,6,7);
      if(i<lamps&&!dark){
        rect(c,'#fff0a2',x-2,y-4,4,5);rect(c,'#ff6451',x,y+3,5);
        glow(c,x,y-2,12,'#ff9237',.69)
      }
    }
    poly(c,ink,[42,53,56,41,60,41,74,53]);rect(c,ink,44,52,28,28);
    rect(c,'#69403a',43,51,30,2);rect(c,'#8a5942',43,76,30,2);
    if(light){
      rect(c,'#ed7b2b',47,54,22,21);rect(c,'#ffd267',50,56,16,18);
      for(const x of [51,64])rect(c,'#81412d',x,54,2,21);
      oval(c,'#fff9c6',58,67,4,6+pulse);rect(c,'#ffecac',57,58+pulse,2,7);
      glow(c,58,66,56,'#ff812e',light*(.67+.05*pulse));
      glow(c,58,66,21,'#ffd54b',.66*light)
    }
    if(dim)rect(c,'#17213575',0,0,w,h);
    rect(c,ink,55,80,6,4);
    for(let j=0;j<32;j++){
      const y=round(86+3*sin(time*2-j*.27)+j*.18);
      rect(c,dark?'#61364b':'#b63442',31+j,y,1,j>26?2:5);
      rect(c,dark?'#814552':'#fa5944',31+j,y,1);
      if(j<21)rect(c,dark?'#5c3644':'#923045',29+j*.76,87+j*.68+sin(time*2-j*.26)*2,2,4)
    }
    rect(c,dark?'#802e3b':'#ee4c38',19,82,16,7);rect(c,'#893441',20,85,11);
    if(light)for(let i=0;i<12;i++){
      const k=(i*.37+time*.23)%1;
      rect(c,'#ffde9b',46+i*8+sin(k*7+i)*8,113-50*k)
    }
  }
  return {w,h,draw}
}
// All chart movement uses the same world coordinates as the painted islands.
// Boarding starts a playable journey. Inspecting a route costs nothing.
function seaViews({open,el,btn,illustrate,stage,overlay}){
  let chartKey=null;
  const unlocked=(g,id)=>typeof campaign==='undefined'||campaign.has(g,id);
  const text=(s,cls='seaNote')=>el('p',cls,s);
  const link=(s,fn)=>btn(s,fn,'vLink');
  const action=(s,fn)=>btn(s,fn,'textAction course');
  const reduced=(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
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
  function souvenir(site,label,story=false){
    const q=shores[site-1],row=el('div','souvenir'),note=el('div');
    note.append(text(label,'seaEyebrow'),text(q.keepsake,'souvenirName'));
    if(story)note.append(text(q.memory,'seaFine'));
    row.append(seaArt.keepsake(site),note);
    return row
  }
  function cabinet(mask,count){
    const shelf=el('div','keepsakes'),slots=el('div','keepsakeSlots'),note=el('div');
    const owned=new Map();
    note.setAttribute('aria-live','polite');
    function inspect(site){
      for(const [i,b] of owned)b.setAttribute('aria-pressed',String(i===site));
      const q=shores[site-1];
      note.replaceChildren(text(q.keepsake+'  ·  '+q.lord,'souvenirName'),text(q.memory,'seaFine'))
    }
    for(let site=1;site<=shores.length;site++){
      if(!(mask&1<<site)){slots.append(el('span','emptySlot'));continue}
      const q=shores[site-1],b=btn('',()=>inspect(site),'keepsakeSlot');
      b.setAttribute('aria-label',q.keepsake+' from '+q.name);
      b.append(seaArt.keepsake(site));owned.set(site,b);slots.append(b)
    }
    inspect(owned.keys().next().value);
    shelf.append(text('Keepsakes  ·  '+count+' / '+shores.length,'seaEyebrow'),slots,note);
    return shelf
  }
  // The same little route appears on the chart and in the ship's log.
  // Verdigris marks safe returns, gold the next stop, slate the road ahead.
  function shoreRoute(stage){
    const c=sheet(58,16);
    for(let i=0;i<3;i++){
      const x=7+22*i;
      const [light,shade]=i<stage?['#a6ead6','#418686']:i===stage?['#ffdc87','#b66439']:['#748fa0','#3d5666'];
      if(i<2)for(let dx=9;dx<15;dx+=4)rect(c,i<stage?light:'#63798b',x+dx,10,2);
      rect(c,shade,x-6,13,13);rect(c,shade,x-4,14,8);
      if(!i){
        poly(c,shade,[1,12,6,4,9,4,14,12]);
        poly(c,light,[1,12,6,4,10,12]);
        poly(c,'#182938',[4,12,6,8,8,12]);
        rect(c,light,6,1,1,4);rect(c,light,7,1,4,2)
      }else if(i===1){
        line(c,shade,23,12,29,4);line(c,shade,35,12,29,4);
        rect(c,light,28,2,2,11);rect(c,shade,30,2,5,3);
        rect(c,light,26,7,6);rect(c,light,27,1,4,3);
        rect(c,'#172d38',28,2,2);rect(c,light,25,12,8)
      }else{
        rect(c,shade,45,7,13,6);rect(c,light,49,4,5,9);
        for(const u of [45,54]){
          rect(c,light,u,5,4,2);rect(c,light,u+1,7,2,6)
        }
        for(const u of [49,51,53])rect(c,light,u,2,1,2);
        rect(c,'#182938',50,10,3,3);rect(c,'#182938',51,9)
      }
    }
    c.canvas.setAttribute('aria-hidden','true');
    return c.canvas
  }
  function shoreProgress(e,town=e){
    const group=el('div','shoreProgress'),head=el('div','shoreStep');
    const title=['Establish camp','Light the mast','Breach the keep','Keep secured'][e.stage];
    const gains=e.saved?e.gains.filter(s=>s!==title):[];
    head.append(shoreRoute(e.stage),el('span','',title));
    group.append(head);
    let detail;
    if(e.stage===0)detail='Bring timber or food home from the west wharf.';
    if(e.stage===1){
      const {seals,required,captured,silenced,prisoner}=town;
      const deed=captured?'Standard taken':silenced?'Bell silenced':prisoner?'Captive freed':'';
      group.append(text('Watch seals  '+seals+' / '+required+(deed&&!gains.includes(deed)?'  ·  '+deed:''),'shoreSeals'));
      detail=deed?seals<required?'Defeat the marked watch, then light the mast on the street.':
        'Light the mast on the street and fly home.':'Take a standard, silence the bell or free a captive.'
    }
    if(e.stage===2&&e.saved!==undefined)detail='Land at the forward mast or the west wharf.';
    if(detail)group.append(text(detail,'seaFine'));
    if(e.saved&&e.refund)gains.push('Travel refunded  +'+e.refund+' embers');
    if(e.saved===false&&e.stage)gains.push('Your earlier progress stands.');
    if(gains.length)group.append(text(gains.join('  ·  '),'shoreGains'));
    return group
  }
  function sea(run){
    const g=run.state,r=g.realm,a=g.drop?.raid,api=run.claims.world;
    const harbor=unlocked(g,'harbor'),defense=unlocked(g,'defense');
    const onward=harbor&&unlocked(g,'crossing'),chapter=g.campaign?.chapter===2;
    const [left,right]=open(run,'The Shrouded Sea','seaChart');
    heading(r);
    const w=510,h=300,sites=seaArt.sites;
    const at=a&&!a.defense?a.site:0;
    // The first chart records a bearing from the telescope. It gains a
    // place name, heraldry and local knowledge only when the ship lands.
    const signal=g.campaign?.flight===3,light='A light in the fog';
    const names=signal?[0,1]:sites.map((_,i)=>i).filter(i=>r.seen&1<<i);
    const landings=new Map();
    let sel=names.includes(g.chartSite)?g.chartSite:0,drag=null,moved=false;
    const chart=el('div','seaPaper'),routes=el('div','seaRoutes'),pins=[],tabs=[];
    routes.setAttribute('role','group');routes.setAttribute('aria-label','Destinations');
    chart.setAttribute('role','group');chart.setAttribute('aria-label','Drag the chart to pan. Choose a destination with the left and right arrows.');
    left.append(chart,routes);
    const state={cx:475,cy:370,seen:signal?3:r.seen,scouted:signal?1:r.scouted,spent:r.spent,selected:sel,at,links:r.links,starved:r.starved,keepsakes:r.keepsakes,signal};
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
      const unknown=signal&&i===1,name=unknown?light:islandName(i);
      const b=btn('',ev=>{if(!moved||!ev?.detail)choose(i)},'islePin');
      b.append(el('span','',unknown?'Signal':name));b.setAttribute('aria-label',unknown?'Select the light in the fog':'Select '+name);
      b.tabIndex=-1;pins[i]=b;chart.append(b);
      const tab=btn('',()=>choose(i),'routeTab');
      tab.append(seaArt.badge(i,false,unknown),el('span','',name));
      tab.style.setProperty('--route',i?shores[i-1].tint:'var(--teal)');
      routes.append(tab);tabs[i]=tab
    }
    if(!g.campaign&&names.length<sites.length)routes.append(el('span','inFog',(sites.length-names.length)+' in fog'));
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
      function destination(status,name){
        const mast=el('div','chartMast');
        mast.append(seaArt.badge(sel,true,signal&&sel===1),text(status,'seaEyebrow'),el('h3','seaTitle',name));
        // Seeing an outline on the chart is not a visit. The first report
        // comes from people met ashore, and follows later supply changes.
        if(!signal&&known&&g.campaign&&unlocked(g,'diplomacy')&&typeof settlements!=='undefined'){
          const town=settlements.get(g,sel);
          if(town){
            const people=el('div','seaPeople'),score=town.relationship;
            const detail=sel?'Standing '+(score>0?'+':'')+score:town.happiness+'% happy';
            people.append(el('span','',town.status),el('span','',town.population+' residents'),el('span','',detail));
            mast.append(people)
          }
        }
        right.append(mast)
      }
      // Keep fares and the single return risk on separate lines.
      function entry(label,value,style=''){
        const line=el('div','seaEntry'+(style?' '+style:''));
        line.append(el('span','',label),el('span','',value));
        right.append(line)
      }
      function depart(label,site,go,home=false){
        const fare=shores[site-1].fare,cost=home?r.returnFare:fare*2;
        const fuel=home?cost:fare;
        const rate=fuel===1?'1 ember':fuel+' embers';
        entry(home?'Flight home':'Each way',api.distance(site)+'s  ·  '+rate,'seaFare');
        if(!home)entry('Round trip',cost+' embers'+(r.food?' + 1 food':'  ·  No rations'));
        const doomed=r.embers<=cost;
        if(!signal&&!home&&api.trade&&r.links&&!doomed){
          const plan=api.trade.forecast(fare);
          entry('Supply after fares',plan.covered+' / '+plan.total+' routes',plan.short?'seaLoss':'routeActive');
          if(plan.short)add('Bring back supplies for '+shores[plan.short-1].name+(harbor?' or change priority in the Harbor.':'.'),'seaFine')
        }
        if(!signal&&!home&&r.vows&&api.trade)add('Vows   /   '+harborTrade.vows.filter((_,j)=>r.vows&1<<j).map(v=>v[0]).join(' + '),'seaFine');
        let confirmed=false;
        if(doomed)add('The fire will go out before your cargo lands. Everything will be lost.','seaLoss');
        else if(signal)add('The furnace holds steady while you’re ashore.','seaFine');
        else if(!home&&!unlocked(g,'inventory'))add('No upkeep ashore until you bring your first cargo home.','seaFine');
        else if(!home&&defense&&r.embers<=cost+2)add('Little fuel left for time ashore.','seaLoss');
        const b=action(label,()=>{
          if(doomed&&!confirmed){confirmed=true;b.dataset.danger='true';b.textContent='Risk everything';return}
          go()
        });
        right.append(b)
      }
      right.style.setProperty('--tint',q?q.tint:'#a7e9df');
      if(signal){
        if(!sel){
          destination('Home waters','Sanctuary');
          add('From the end of our pier you can see a light blinking through the eastern clouds.');
          right.append(action('Plot a course',()=>choose(1)),link('Return',run.close))
        }else{
          destination('First crossing',light);
          add('Two flashes. A pause. Then two more.');
          depart('Set sail',1,()=>api.sail(1));
          add('Walk east to load timber. Return to the western mooring and board the blimp to fly home.','seaFine')
        }
        return
      }
      const nav=el('div','seaLinks');
      let navPlaced=false;
      const ending=api.trade?.win(),victory=ending&&harborTrade.victories[ending];
      const sortie=a?.town?.expedition;
      if(!sel){
        destination(a?.defense?'Under attack':chapter?'Chapter II   ·   The Cinder Crown':victory?victory[0]:'Home waters','Sanctuary');
        if(a){
          const canReturn=api.canReturn();
          if(a.defense)add(api.defenseText()+'  ·  Protect the Sanctuary.');
          else if(canReturn&&defense){
            entry('Home raid risk',api.returnChance(at)+'% on return','seaRisk');
            add('If the bell rings on the flight home, defend the gate on arrival.')
          }else if(!canReturn){
            if(sortie)add(a.drained?'Board at the castle fire.':
              a.town.inner?'Take the castle fire to call the blimp east.':
              sortie.raised?'Board on the street at the forward mast or west wharf.':
              sortie.ready?'Light the mast on the street to board there, or return to the west wharf.':'Board at the west wharf.');
            else add('Find the blimp on the western shore or take the castle fire to call it east.')
          }
          right.append(stores(a));
          if(canReturn){
            depart('Fly home',at,api.home,true);
            if(sortie?.stage===0)add(a.wood||a.food?'Supplies aboard. A safe return establishes camp.':
              'Load timber or food before leaving to establish camp.','seaFine');
            if(sortie?.stage===1)add(sortie.raised?'Mast lit. Return safely to land there next time.':
              sortie.ready?'Light the mast before leaving to unlock the forward landing.':
              'A safe return keeps the watch seals and deeds you earned.','seaFine')
          }
          nav.append(link('Resume',run.close))
        }else{
          if(chapter){
            add('Chapter I   ·   '+g.campaign.ending,'seaLord');
            add(r.starved?'Send relief to the routes marked in red.':
              r.spent&~r.hearth?.settled?'Meet the families at the dock. Each room costs 2 wood.':
              victory?victory[1]:'A red pennant flies beyond our chart.','seaFine')
          }else if(!defense)add('The watch keeps four embers in reserve until you bring home your first hearth fire.');
          else add(victory?victory[1]:
            r.food?'The fire burns while you are away. At zero embers, everyone falls.':'Our people are hungry. The watch burns more fuel.');
          if(r.hearth){
            const news=homeLife.news(g);
            if(news)add(news,r.hearth.damage?'seaLoss':'routeActive')
          }
          if(r.links){
            const n=api.count(r.links);
            add(api.active()+' / '+n+' supplied'+(api.active()?'  ·  up to '+api.active()*6+'s earlier warning':''),'routeActive');
            add('Each return  ·  '+n+' ember'+(n>1?'s':'')+' + '+n+' food','routeBill');
            if(r.starved&&!chapter)add('Select a red route to send relief.','seaLoss')
          }
          if(defense){
            entry(['Gate unguarded','Timber palisade','Reinforced gate','Watchtower'][r.wall],r.wall+' / 3','seaFare');
            if(r.wall<3){
              const b=action('Fortify',()=>{if(api.fortify()){heading(r);describe()}});
              b.disabled=r.wood<api.cost();right.append(b);add(api.cost()+' wood  ·  lowers raid risk','seaFine')
            }else add('Watchtower ready. Raid risk reduced by 15 percentage points.','seaFine')
          }
          if(r.keepsakes)right.append(cabinet(r.keepsakes,api.count(r.keepsakes)));
          if(run.openBook&&unlocked(g,'journal'))nav.append(link('The Seventh Seat',()=>run.openBook(0)));
          if(onward&&api.complete()&&run.openHarbor)nav.append(link('Next crossing',()=>run.openHarbor(0,true)));
          nav.append(link('Return',run.close))
        }
      }else{
        const bound=!!(r.links&1<<sel),cut=!!(r.starved&1<<sel);
        const condition=lost?'Extinguished':cut?'Supply interrupted':bound?'Sanctuary territory':known?q.kind:'Through the mist';
        destination(condition,q.name);
        const expedition=!a&&!lost&&api.expedition?.(sel);
        // Keep the fare, supply warning and primary action together at the
        // top. Extra records should never push departure below the chart.
        if(!lost&&!a){
          if(defense)entry('Home raid risk',api.returnChance(sel)+'% on return','seaRisk');
          if(g.equipped<0)add('Choose a weapon in the lodge first.','seaFine');
          else{
            if(r.links&&(!bound||api.count(r.links)>1)){
              const n=api.count(r.links);
              add('All routes  ·  '+n+' ember'+(n>1?'s':'')+' + '+n+' food on return','seaFine')
            }
            if(expedition?.stage>=2){
              const row=el('div','shoreLanding'),site=sel;
              row.setAttribute('role','group');row.setAttribute('aria-label','Landing');
              function select(forward){
                landings.set(site,forward);
                west.setAttribute('aria-pressed',String(!forward));
                mast.setAttribute('aria-pressed',String(forward))
              }
              const west=btn('West wharf',()=>select(false),'shoreStop');
              const mast=btn('Forward mast',()=>select(true),'shoreStop');
              select(landings.get(site)??true);
              row.append(west,mast);right.append(row);
              depart('Set sail',site,()=>api.sail(site,landings.get(site)))
            }else depart('Set sail',sel,()=>api.sail(sel))
          }
          if(g.equipped>=0){right.append(nav);navPlaced=true}
        }
        if(harbor&&api.trade&&!lost&&known){
          const port=harborTrade.ports[sel];
          add(port.name+'   /   '+harborTrade.manifest(port.cargo)+' per hearth delivery','seaFine')
        }
        const here=at===sel&&sortie;
        const early=(here||expedition)?.stage<2;
        if(expedition)right.append(shoreProgress(expedition));
        else if(!lost&&!here)add((known&&!bound?'':['Village','Town','City'][q.size]+'  ·  ')+(q.size+1)+' watch seal'+(q.size?'s':''),'routeBill');
        if(sel===1&&(bound||lost)){
          const signal=el('div','bellSignal');
          signal.append(lantern(lost||cut),text(lost?'You send the evening signal. Only the wind answers.':
            cut?'The lamps have dimmed. Send relief to bring the watch back.':
            'The evening bell answers. Their watch warns you of raids up to six seconds earlier.'));
          right.append(signal)
        }else if(bound||!expedition&&!here)add(lost?'The fire is cold. Nothing answers our signal.':cut?'Their watch has gone silent.':bound?'Their lookouts signal raids up to six seconds earlier on the flight home.':q.rumor);
        if(bound){
          add('1 ember + 1 food per return',cut?'seaLoss':'routeActive');
          if(cut&&!a){
            const b=link('Send relief',()=>{if(api.supply(sel)){heading(r);describe()}});
            b.disabled=r.embers<=1||!r.food;right.append(b);
            if(b.disabled)add(r.food?'Keep the last ember burning.':'Bring home food to reopen this route.','seaFine')
          }
        }
        if(known&&!lost&&!early){
          add(q.lord,'seaLord');
          const drop=unlocked(g,'inventory')&&run.growth?.prize?.(sel);
          if(drop&&(!a||at!==sel||!a.defeated))add('Next drop  ·  '+treasury.piece(...drop).name,'routeActive');
          add(api.yieldFor(q,false)+' to '+api.yieldFor(q,true)+' embers  ·  '+q.stores.reduce((v,n,i)=>v+([0,2,4,5].includes(i)?n:0),0)+' wood  ·  '+q.stores.reduce((v,n,i)=>v+([1,3,6].includes(i)?n:0),0)+' food','seaFine')
        }
        if(known&&(r.keepsakes&1<<sel))right.append(souvenir(sel,'At Sanctuary'));
        if(a){
          if(at===sel){
            if(here?.stage===1&&here.raised)add('Mast lit. Fly home from here or the west wharf.','routeActive');
            else if(here&&here.stage<2)right.append(shoreProgress(here,a.town));
            else add(a.drained?'The blimp waits at the castle.':a.defeated?'The hearth lies east.':districts.objective(a.town,g.x),'seaFine');
            right.append(stores(a))
          }
          nav.append(link('Resume',run.close))
        }else if(lost) nav.append(link('Sanctuary',()=>choose(0)))
      }
      if(a&&!a.defense)nav.append(link('Raid map',api.atlas));
      if(!a&&g.equipped>=0&&run.openHarbor&&harbor)nav.append(link('Harbor',()=>run.openHarbor(sel)));
      if(!a&&g.equipped>=0&&unlocked(g,'archives'))nav.append(link('Old expeditions',api.archives));
      if(!navPlaced)right.append(nav)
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
    // A cabin porthole. Bake the two brass rims and their hinge pins
    // once, leaving the clouds free to move behind the glass.
    const q=seaArt.sites[id],rim=sheet(292,194),sigil=seaArt.badge(id,true);
    const border=['#06131f','#a67547','#edbd74','#593d34','#362c2b','#80553a','#b88e60','#17232b','#08111cd6'];
    for(let j=0;j<border.length;j++){
      const w=136-j,h=85-j;
      for(let u=0;u<960;u++){
        const a=tau*u/960;
        rect(rim,border[j],146+w*cos(a),91+h*sin(a),2,2)
      }
    }
    for(let u=0;u<16;u++){
      const a=tau*u/16,x=round(146+132*cos(a)),y=round(91+81*sin(a));
      oval(rim,'#101c28',x,y,2);oval(rim,'#bf8753',x,y,1);rect(rim,'#fff0b8',x,y-1)
    }
    for(const d of [-1,1]){
      const x=146+d*134;
      rect(rim,'#091520',x-5,76,11,31);
      rect(rim,'#885638',x-4,77,9,29);
      for(const y of [77,88,100]){
        rect(rim,'#e7b170',x-4,y,9,3);rect(rim,'#56342a',x-4,y+3,9)
      }
      rect(rim,'#ffe6a3',x-3,77,2,27)
    }
    rim.drawImage(sigil,132,156);
    illustrate(window,292,194,(z,t)=>{
      seaArt.draw(z,292,194,reduced.matches?0:t,{cx:q.x,cy:q.y-7,seen:1<<id,scouted:1<<id,spent:dead?1<<id:0,selected:-1,at:id})
    });
    rim.canvas.setAttribute('aria-hidden','true');window.append(rim.canvas)
  }
  function lantern(all){
    const z=sheet(24,28),edge=all?'#ac6452':'#e8b971',light=all?'#dc7059':'#9aeacd';
    z.canvas.setAttribute('aria-hidden','true');
    oval(z,edge,12,5,4);oval(z,'#101c28',12,5,2);
    for(const x of [4,19])rect(z,edge,x,11,1,12);
    for(let i=0;i<5;i++)rect(z,edge,9-i,6+i,6+2*i);
    rect(z,light,3,10,18);rect(z,edge,3,23,18,2);rect(z,edge,6,25,12,2);
    if(all){
      for(const d of [-1,1])line(z,light,12+4*d,13,12-4*d,20,2)
    }else{
      glow(z,12,18,12,'#65ecbe',.32);
      poly(z,light,[8,19,11,15,11,12,15,17,15,16,16,20,13,22,10,22]);
      rect(z,'#fff6bf',11,18,2,3)
    }
    return z.canvas
  }
  function tally(left,lamps){
    if(lamps)left.append(text(lamps===1?'One waylamp lit. One family reached shelter.':
      lamps+' waylamps lit. '+lamps+' families reached shelter.','lampTally'))
  }
  function bellwakeView(left,town,initial,story){
    const frame=el('div','bellWindow'),scene=bellwakeEvening(),lamps=town.lamps||0;
    // Keyboard focus and the pointer can be on separate choices. A preview
    // only changes the painting. The choice itself is still one activation.
    let focus=null,hover=null;
    left.append(frame,text(story,'fireStory'));
    tally(left,lamps);
    illustrate(frame,scene.w,scene.h,(z,t)=>scene.draw(z,reduced.matches?0:t,hover||focus||initial,lamps));
    return (button,all)=>{
      const state=all?'dark':'spark';
      button.onfocus=()=>{focus=state};
      button.onblur=()=>{focus=null};
      button.onpointerenter=ev=>{if(ev.pointerType!=='touch')hover=state};
      button.onpointerleave=button.onpointercancel=()=>{hover=null}
    }
  }
  function heartfire(run){
    const g=run.state,a=g.drop.raid,q=shores[a.site-1];
    const [left,right]=open(run,q.name,'fireChoice');
    heading(g.realm);
    const bellwake=a.site===1;
    let preview;
    if(bellwake){
      preview=bellwakeView(left,a.town,'waiting','A little coat dries by the hearth. At the evening bell, children carry lamps to meet the foundry shift.')
    }else{
      vignette(left,a.site);left.append(text(q.story,'fireStory'))
    }
    right.style.setProperty('--tint',q.tint);
    right.append(text(bellwake?"Orra's hearth":'The castle hearth','seaEyebrow'),
      text(bellwake?'Will the lamps stay lit?':'What will you leave them?','seaTitle'));
    if(run.claims.world.trade&&unlocked(g,'harbor')){
      const p=harborTrade.ports[a.site];
      right.append(text('A living port can build the '+p.name+' for '+harborTrade.manifest(p.cargo)+' per delivery.','seaFine'))
    }
    for(const all of [false,true]){
      const count=run.claims.world.yieldFor(q,all);
      const b=btn('',()=>run.claims.world.take(all),'emberChoice');
      const hint=bellwake?
        all?'Bellwake sinks. Ves flees to your dock. You cannot sail back. All shipments end.':
          'Ves brings brass. Send 1 ember and 1 food each return for earlier raid warnings.':
        all?'The island falls. Survivors seek shelter at the dock. Any supply line ends.':'Send 1 ember and 1 food on every return for earlier raid warnings and a visiting trader.';
      b.append(lantern(all),el('span','choiceName',all?'Extinguish':'Leave a spark'),el('span','yield','+'+count+' embers'),
        el('span','choiceHint',hint));
      if(preview)preview(b,all);
      right.append(b)
    }
    const vendor=islands[a.index];
    const unclaimed=g.drop.loose?.find(item=>item.prize);
    if(unclaimed)right.append(text(unclaimed.name+' is still on the ground. Pack it before flying home.','seaLoss'));
    if(!(g.haven.restored&1<<a.index))right.append(text(bellwake?
      'Either choice restores the Blacksmith if you bring the Forgebrand home.':
      'Either choice brings home the '+treasures[vendor.key]+' for the '+vendor.vendor+'.','seaFine'));
    if(!(g.realm.keepsakes&1<<a.site))right.append(text('Return safely with either choice to keep the '+q.keepsake+'.','seaFine'));
    right.append(link('Step away',run.close))
  }
  // The last cargo still belongs to the same crossing. Mark the chapter in
  // its ordinary report so closing it, skipping or reloading never drifts.
  function chapterTurn(g,left,right){
    const frame=el('div','crownWindow'),r=g.realm;
    left.append(frame);
    illustrate(frame,280,154,(c,time)=>{
      const t=reduced.matches?0:time;
      harborArt.scene(c,0,r,t,true);
      // The watch tied the unfamiliar colors to the eastern post. Sample
      // the folds column by column so both the hem and crest catch the wind.
      const brass='#e9a254',coal='#231c31',gold='#ffe49a';
      line(c,coal,244,23,244,98,3);
      line(c,brass,243,23,243,86);oval(c,coal,244,22,4);
      oval(c,brass,244,21,3);rect(c,gold,242,20,2,2);
      for(let x=0;x<57;x++){
        const u=x/56,v=sin(x*.17-2.4*t)*u;
        const a=242-x,y=31+round(4*v+3*u),h=34;
        const edge=17-round(Math.max(0,x-39)*.76);
        const fill=v<-.34?'#722634':v>.13?'#c34a42':'#a6353c';
        for(const top of [y,y+h-edge]){
          rect(c,coal,a,top-1,1,edge+2);
          rect(c,fill,a,top,1,edge)
        }
        for(const dy of [1,h-2])rect(c,brass,a,y+dy);
        const dx=Math.abs(x-22);
        if(dx<=12){
          const point=dx<7?5+dx*2:19-dx;
          rect(c,coal,a,y+point+1,1,23-point);
          rect(c,dx<=1||dx>=10?gold:brass,a,y+point,1,22-point);
          rect(c,gold,a,y+24,1,2);
          if(dx<3)rect(c,'#862338',a,y+15+dx,1,6-2*dx)
        }
      }
      for(const y of [31,63,80,84])rect(c,gold,241,y,6,2);
    });
    left.append(text('Bo fishes a crimson pennant from the tide. Someone stitched a chart of our six shores into the lining.','fireStory'));
    right.append(text('Chapter I   ·   '+g.campaign.ending,'seaEyebrow'),
      text('The Cinder Crown','seaTitle'),
      text(r.starved?'Red pins mark the ports our shipments missed.':
        r.spent===126?'Only our island still has a light. A red thread circles it.':
        r.spent?'A red thread follows the ferry past each empty harbor.':
        'Six strands of red thread follow our supply ships home.','seaNote'))
  }
  function arrival(run){
    const g=run.state,b=g.report,a=b.raid,q=shores[a.site-1],won=b.reason==='safe';
    const turn=won&&a.chapterTurn&&g.campaign?.chapter===2;
    const [left,right]=open(run,turn?'Chapter II':won?a.defense?'The gate holds':'Homecoming':'Lost cargo','seaReturn');
    heading(g.realm);
    right.style.setProperty('--tint',turn?'#ffc881':q.tint);
    // Outcomes only become permanent when cargo reaches the Sanctuary.
    if(turn)chapterTurn(g,left,right);
    else if(a.site===1&&won&&a.drained){
      const state=a.extinguished?'dark':g.realm.starved&2?'dim':'spark';
      bellwakeView(left,a.town,state,state==='dark'?
        'The shutters closed one by one. You watched Bellwake sink into the clouds without a sound.':
        state==='dim'?'One light still burns in Bellwake. The watch waits for a shipment from home.':
        'The evening bell rings. A worker stoops to button the little coat. Two shadows walk home together.')
    }else{
      vignette(left,a.site,won&&a.extinguished);
      left.append(text(won&&a.extinguished?q.name+' slipped beneath the clouds.':won&&a.drained?'A light still burns in '+q.name+'.':q.name,'fireStory'));
      if(a.site===1&&won)tally(left,a.town.lamps)
    }
    if(a.expedition&&!turn)left.append(shoreProgress(a.expedition));
    const manifest=el('div','holdList');
    manifest.append(text(won?'Blimp hold':'Lost at sea','seaEyebrow'),stores(a),
      text(b.coins+' gold  ·  '+b.xp+' XP'+(b.finds.length?'  ·  '+b.finds.length+' gear':''),'seaNote'));
    right.append(manifest);
    if(g.campaign?.town&&a.firstKeepsake&&won&&a.site<=4){
      right.append(text(['Bell glass','Tide brass','Echo crystal','Crown slate'][a.site-1]+'  ·  Delivered to Bram at Town Hall','routeActive'))
    }
    if(a.firstDelivery)right.append(text('Inventory and horse ready. Visit Bo’s anvil east of the furnace.','routeActive'));
    if(a.firstHearth)right.append(text('The fire holds. Spend your saved points in Mastery.','seaNote'));
    if(a.milestoneXP)right.append(text('Includes '+a.milestoneXP+' XP  ·  '+(a.firstDelivery&&a.firstHearth?'First delivery and hearth':a.firstDelivery?'First delivery':'First hearth'),'routeActive'));
    if(a.prize){
      const [k,i]=a.prize,name=treasury.piece(k,i).name;
      const packed=b.finds.some(([kind,id])=>kind===k&&id===i);
      if(won&&packed)right.append(text(unlocked(g,'builds')?name+'  ·  '+treasury.builds[a.site-1].name+' build':name+' packed','routeActive'));
      else if(!packed)right.append(text('Left behind  ·  '+name,'seaFine'))
    }
    if(won&&a.firstKeepsake)right.append(souvenir(a.site,'New keepsake  ·  '+run.claims.world.count(g.realm.keepsakes)+' / '+shores.length,true));
    if(b.restored)right.append(text(treasures[islands[b.island].key]+'  ·  '+islands[b.island].vendor+' restored','seaLord'));
    if(a.shipments)right.append(text('Sent to allies  ·  '+a.shipments+' ember'+(a.shipments>1?'s':'')+' + '+a.shipments+' food','routeActive'));
    if(a.interrupted)right.append(text('Supply interrupted  ·  '+shores.filter((q,i)=>g.realm.starved&2<<i).map(q=>q.name).join(', '),'seaLoss'));
    if(a.raided)right.append(text('Pillaged at home  ·  -'+a.raided.embers+' embers, -'+a.raided.wood+' wood, -'+a.raided.food+' food','seaLoss'));
    else if(a.defense&&won)right.append(text('The watch saved our stores. Two rations recovered.','seaLord'));
    else if(!won)right.append(text('The rescue cost two embers. You kept your experience.','seaLoss'));
    const routes=[a.nextRoute,a.revealed].filter(site=>site&&(g.realm.seen&1<<site));
    if(routes.length)right.append(text((routes.length===1?'New route':'New routes')+'  ·  '+routes.map(i=>shores[i-1].name).join(' + '),'seaLord'));
    if(a.freight&&Object.keys(a.freight).length)right.append(text('Harbor delivery   +'+harborTrade.manifest(a.freight),'routeActive'));
    if(a.ferryMeal)right.append(text('The kitchen boat brought 1 food.','routeActive'));
    if(a.recovered)right.append(text('The survivors brought a record from '+q.name+'.','seaFine'));
    if(g.realm.hearth){
      const news=homeLife.news(g,true);
      if(news)right.append(text(news,'seaNote'))
    }
    if(a.town.breach)left.append(text(({storm:'Front gate',roof:'Rooftop winch',tunnel:'Sluice passage'})[a.town.breach]+'  ·  '+(a.town.silenced?'Bell silenced':a.town.rang?'Watch alerted':'Unseen')+'  ·  '+a.town.captured+' / '+a.town.standards+' wards','seaFine'));
    if(turn)right.append(text('Your choices stand. Return to the Sanctuary to tend your people.','routeActive'));
    else if(run.claims.world.complete()&&unlocked(g,'harbor')&&unlocked(g,'crossing'))
      right.append(text('An optional crossing is available at the Harbor.','routeActive'));
    if(run.openBook&&g.realm.ferry&&unlocked(g,'journal')){
      const end=ferryTale.ending(g.realm)!=='open';
      if(end||g.realm.ferry.found&1<<a.site)
        right.append(link(end?'Journal · '+ferryTale.page(g,0).title:'Read · '+ferryTale.records[a.site].title,()=>run.openBook(end?0:a.site)))
    }
    right.append(action('Return',run.close))
  }
  function ashes(run){
    const [left,right]=open(run,'The last ember','seaReturn');
    stage.firstElementChild.children[2].hidden=true;
    heading(run.state.realm);vignette(left,0,true);
    if(run.openBook&&unlocked(run.state,'journal'))left.append(link('Epilogue · Cold Water',()=>run.openBook(0)));
    right.append(text('The bells go quiet.','seaTitle'),
      text('The last fire dies. The Sanctuary falls, taking you and the watch with it.'),
      text('This journey is over. A new keeper starts with an empty pack, a fresh chart and no Mastery.','seaFine'),
      action('New keeper',run.claims.world.restart))
  }
  return {sea,heartfire,arrival,ashes,stores,seaKey:code=>chartKey?.(code),releaseChart:()=>{chartKey=null}}
}
