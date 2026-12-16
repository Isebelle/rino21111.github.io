'use strict';
// The world is paused in these views. Only a small illustration keeps time.
const panels=(()=>{
  const stage=$('panel'),overlay=$('overlay');
  const region=['The Root Halls','The Glass Spire','The Solar Court'];
  let art=null,clock=0,lastFrame=-1,wardrobeOpen=false;
  function paint(dt){
    if(!art||stage.hidden||overlay.hidden)return;
    clock+=dt;
    const next=floor(clock*20);
    if(next===lastFrame)return;
    lastFrame=next;art(clock)
  }
  function illustrate(parent,w,h,draw){
    const ctx=sheet(w,h);
    ctx.canvas.className='illustration';ctx.canvas.setAttribute('aria-hidden','true');
    parent.append(ctx.canvas);
    art=t=>{ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);ctx.save();draw(ctx,t);ctx.restore()};
    lastFrame=-1;paint(0)
  }
  function el(tag,style,label){
    const o=document.createElement(tag);
    if(style)o.className=style;
    if(label!==undefined)o.textContent=label;
    return o
  }
  function btn(label,action,style=''){
    const b=el('button',style,label);b.type='button';b.onclick=action;return b
  }
  function glyph(type){
    const c=el('canvas','glyph');icon(c,type);return c
  }
  function purse(amount){
    const p=el('span','purse');p.append(glyph('coin'),el('span','',String(amount)));return p
  }
  function artwork(kind,i){
    if(kind)return regalia.icon(treasury.kinds[kind],i);
    const tile=el('canvas','glyph');tile.width=tile.height=16;
    arms.mini(tile.getContext('2d'),i);return tile
  }
  function page(run,study){
    audioEngine.play('click');
    if(study)mastery(run);else bag(run)
  }
  function keeperTabs(run,header,study){
    const tabs=el('div','keeperTabs'),g=run.state;
    const unlocked=!g.campaign||typeof campaign==='undefined'||campaign.has(g,'mastery');
    tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Character');
    const choices=(unlocked?['Inventory','Mastery']:['Inventory']).map((title,i)=>{
      const active=!!i===study,b=btn('',()=>{if(!active)page(run,!!i)},'keeperTab');
      b.append(glyph(i?'mastery':'bag'),el('span','',title));
      b.setAttribute('aria-pressed',String(active));b.setAttribute('aria-keyshortcuts',i?'K':'I');
      b.dataset.hotkey=i?'K':'I';
      if(active)b.id='panelTitle';
      tabs.append(b);
      return b
    });
    const count=el('span','talentPoints');
    count.setAttribute('aria-live','polite');
    header.append(tabs,study?count:purse(g.coins+(g.drop?.coins||0)));
    return ()=>{
      choices[1]?.setAttribute('data-points',g.points?'+'+g.points:'');
      count.textContent=g.points+' skill point'+(g.points===1?'':'s')
    }
  }
  function open(run,title,mode){
    if(typeof insignia!=='undefined')insignia.open(mode,title);
    overlay.hidden=false;$('simple').hidden=true;
    overlay.setAttribute('aria-labelledby','panelTitle');
    art=null;stage.hidden=false;stage.replaceChildren();stage.className=mode;
    const header=el('div','panelTop'),h=el('h2','',title);h.id='panelTitle';
    const close=btn('×',run.close,'dismiss');close.setAttribute('aria-label','Close');
    const total=el('span','purse');
    if(mode.startsWith('voyage')){
      total.append(glyph('fire'),el('span','',String(run.state.haven.cinders)));
      total.setAttribute('aria-label',run.state.haven.cinders+' Cinders')
    }
    let refreshTabs;
    if(mode==='equipment'||mode==='mastery'){
      overlay.scrollTop=0;
      refreshTabs=keeperTabs(run,header,mode==='mastery');refreshTabs()
    }else if(mode==='handbook'&&run.state.campaign&&typeof campaign!=='undefined'&&!campaign.has(run.state,'inventory')){
      total.hidden=true;header.append(h,total)
    }else header.append(h,mode.startsWith('voyage')?total:purse(run.state.coins+(run.state.drop?.coins||0)));
    header.append(close);stage.append(header);
    const spread=el('div','spread'),left=el('div','folio'),right=el('div','ledger');
    spread.append(left,right);stage.append(spread);
    close.focus({preventScroll:true});
    return [left,right,refreshTabs]
  }
  function vitals(g){
    const v=el('span','provisions');
    v.append(glyph('heart'),el('span','',g.health+' / '+g.max),glyph('potion'),el('span','',g.potions+' / 5'));
    return v
  }
  // A hand-built fragment of the old stone road, suspended in the starlight.
  // Bake the rock and groundcover once, then animate only the figure and sparks.
  let ledge;
  function island(){
    const z=sheet(128,96),rnd=randomSeed(94);
    oval(z,'#1b1729',64,75,43,10);
    for(let i=0;i<13;i++){
      const x=24+i*6,h=round(6+sin(PI*i/12)*rnd(4,13));
      poly(z,i%2?'#352433':'#241c30',[x,74,x+9,74,x+7,79,x+4,71+h,x+1,78]);
      line(z,'#604145',x+1,76,x+3,74+h*.45)
    }
    oval(z,'#5d3d41',64,74,41,6);oval(z,'#9b674c',64,73,39,4);
    for(let i=0;i<28;i++){
      const x=rnd(28,96),y=rnd(71,76);
      rect(z,i%2?'#c4945c':'#745044',x,y,rnd(2,6))
    }
    for(const s of [-1,1]){
      for(let i=0;i<38;i++){
        const x=64+s*rnd(24,42),y=rnd(71,78),h=rnd(1,8);
        line(z,['#413444','#365448','#76773e','#87a459'][i%4],x,y,x+s*rnd(1,4),y-h);
        if(i%7===0)rect(z,i%2?'#ffba56':'#fff4a5',x+s*2,y-h-1,2,2)
      }
      for(let k=0;k<3;k++)for(let j=0;j<6-k;j++){
        const x=64+s*(38-6*k+sin(j)),y=76+2*j;
        rect(z,j%3?'#45573f':'#697943',x+(j%2),y,2,2)
      }
    }
    oval(z,'#26192aaa',64,74,18,2);
    return z.canvas
  }
  function portrait(container,g){
    ledge??=island();
    illustrate(container,128,96,(z,t)=>{
      glow(z,64,54,60,'#d07d48',.35,44);
      for(let j=0;j<32;j++){
        const x=round(15+(j*37)%98+3*sin(j+t*.82)),y=round(83-(t*(2+j%5)+j*19)%74);
        z.globalAlpha=(.48+.44*sin(t*1.8+j))*smooth(6,27,y);
        rect(z,j%3?'#ffc581':'#b5eded',x,y);
        if(j%4===0)glow(z,x,y,4,'#ffa754',.26)
      }
      z.globalAlpha=1;z.drawImage(ledge,0,0);
      drawHero(z,65,74,t,0,0,1,g.look,0,g.equipped,null,{armor:g.armor,build:g.build});
      for(const side of [-1,1])glow(z,64+side*30,70,12,'#ffb037',.28+.12*sin(t*2+side))
    })
  }
  function bag(run){
    const g=run.state,known=id=>!g.campaign||typeof campaign==='undefined'||campaign.has(g,id);
    if(!known('inventory'))return false;
    const [left,right,refreshTabs]=open(run,'Inventory','equipment');
    const train=known('mastery');
    const stand=el('div','stand'),name=el('div','signature',g.name),bio=el('div','bio');
    const xp=el('span','experience'),bar=el('i',''),level=el('div','caption','Level '+g.level);
    bar.style.width=(g.level===g.cap?100:100*g.xp/xpCost(g.level))+'%';
    xp.append(bar);
    bio.append(name,level,xp,el('div','measure',g.level===g.cap?'Max level':g.xp+' / '+xpCost(g.level)+' XP'));
    portrait(stand,g);
    const stats=el('div','ranks'),points=el('span','points');
    const ranks=[];
    for(const key of ['health','speed']){
      const hp=key==='health',label=hp?'Health':'Attack speed';
      const b=btn('',()=>{
        if(run.spend(key)){audioEngine.play('crystal');refresh()}
      },'rank');
      const val=el('span','result'),plus=el('span','rankUp');
      b.append(el('span','',label),val,plus);stats.append(b);
      ranks.push(()=>{const max=g[key+'Rank']>=10;
        b.disabled=!train||!g.points||max;
        val.textContent=hp?g.health+' / '+g.max:round(g.speed*100)+'%';
        plus.textContent=!train?'':max?'Max':g.points?(hp?'+1':'+6%'):'';
        b.setAttribute('aria-label',label+' '+val.textContent+(b.disabled?'':', increase by '+(hp?'1':'6 percent')))
      })
    }
    const links=el('div','treeLinks'),sip=btn('',()=>{if(run.drink())bag(run)},'vLink sip'),num=el('span','');
    sip.append(glyph('potion'),el('span','sr','Healing draught'),num);
    links.append(sip);
    stats.append(points,links);
    wardrobe(run,{left,right,stand,bio,stats,links,el,btn,artwork,collection,refresh,mastery,wardrobeOpen});
    wardrobeOpen=true;
    if(g.drop&&known('pack')){
      const load=el('div','cargoLine'),d=g.drop;
      load.append(btn('Backpack  ·  '+d.pack.used+' / '+run.claims.space(d.kit),()=>run.claims.openPack(),'vLink'),
        btn(g.drop.raid?'World map':'Chart',run.claims.chart,'vLink'));
      left.append(load)
    }
    function refresh(){
      refreshTabs();
      ranks.forEach(update=>update());
      points.textContent=train&&g.points?g.points+(g.points===1?' skill point':' skill points'):'';
      num.textContent=String(g.potions);sip.disabled=g.health===g.max||!g.potions
    }
  }
  function entry(run,selected=run.state.highest){
    const g=run.state,[left,right]=open(run,'The Tower','atlas');
    const steps=[];
    for(let tier=0;tier<3;tier++){
      const section=el('div','floorTier');
      // Show the relic held by each gate with its actual inventory stamp.
      const title=el('h3','category');
      title.append(artwork(0,tier+3),el('span','',region[tier]));
      section.append(title);
      const line=el('div','floorSteps');
      for(let i=1;i<=5;i++){
        const num=tier*5+i,b=btn(String(num),()=>choose(num),'step'+(i===5?' bossStep':''));
        b.disabled=num>g.highest;
        const label='Floor '+num+' · '+spireArt.names[num-1]+(i===5?' · '+encounters.names[tier]:'');
        b.setAttribute('aria-label',label+(b.disabled?' · Locked':''));
        if(i===5)b.append(el('span','sr',' · '+encounters.names[tier]));
        line.append(b);steps.push(b)
      }
      section.append(line);right.append(section)
    }
    const footer=el('div','panelFoot');
    const go=btn('',()=>{
      if(g.realm&&g.realm.embers<=2&&go.textContent!=='Risk everything'){go.textContent='Risk everything';return}
      run.startFloor(selected)
    },'textAction');
    if(g.realm)right.append(el('p',g.realm.embers<=2?'seaLoss':'seaFine',run.claims.world.oldQuote()));
    footer.append(vitals(g),go);right.append(footer);
    function choose(n){
      selected=n;
      const tier=floor((n-1)/5),key=tier+3,boss=n%5===0;
      steps.forEach((b,k)=>b.setAttribute('aria-pressed',String(k+1===n)));
      const art=el('div','landscape'),legend=el('div','legend');
      legend.append(el('div','caption','Floor '+n),el('div','signature',spireArt.names[n-1]));
      const reward=el('div','relicLine');
      reward.append(artwork(0,key),el('span','',gear[key].name),
        el('span','state',g.weapons.includes(key)?'Collected':g.bossKills[tier]>=2?'Guaranteed':'40%'));
      legend.append(el('div','itemDesc',(boss?'':'Floor '+(tier*5+5)+'   ·   ')+encounters.names[tier]),reward);
      left.replaceChildren(art,legend);
      const view={floor:n,cleared:false};
      illustrate(art,336,206,(z,t)=>{
        z.translate(168,-19);spireArt.inside(z,0,336,t,view)
      });
      go.textContent='Enter floor '+n
    }
    choose(selected);go.focus({preventScroll:true})
  }
  const collection=collectionViews({open,el,btn,glyph,purse,artwork,illustrate,vitals,overlay});
  const showMastery=masteryView({open,el,btn,illustrate});
  const mastery=(run,skill)=>run.state.campaign&&typeof campaign!=='undefined'&&!campaign.has(run.state,'mastery')?
    bag(run):showMastery(run,skill);
  const pack=run=>packView(run,{open,el,btn,glyph,artwork,illustrate,overlay});
  const guide=(run,opts)=>journeyBook(run,opts,{open,el,btn,artwork,illustrate,island});
  const old=voyageViews({open,el,btn,illustrate,artwork,glyph,stage,overlay});
  const sky=seaViews({open,el,btn,illustrate,stage,overlay});
  const carpentry=run=>cabinMenu(run,{open,el,btn,illustrate,stage});
  // An invisible overlay can otherwise retain the previous island through
  // a map or backpack closure, including its actors, art and event targets.
  function dismiss(){
    wardrobeOpen=false;
    art=null;sky.releaseChart();packView.key=null;cabinMenu.key=null;
    stage.hidden=true;
    if(stage.firstElementChild)stage.replaceChildren()
  }
  return {shop:collection.shop,mastery,page,bag,entry,paint,guide,carpentry,dismiss,raidplan:run=>raidPlan(run,{open,el,btn,illustrate,stage}),...old,...sky,
    report:run=>run.state.report.raid?sky.arrival(run):old.report(run),pack,extract:pack}
})();


