'use strict';
// Permanent belongings live here. The separate field pack holds only cargo
// that can be lost on this trip. Both views use the same art and item IDs.
const wardrobePlan=new WeakMap();
function wardrobe(run,{left,right,stand,bio,stats,links,el,btn,artwork,collection,refresh,mastery,wardrobeOpen}){
  const g=run.state,p=run.growth,b=g.build,db=treasury;
  const columns=8,perPage=3*columns;
  const forms=[
    ['weapon','Weapon',1,1],['leftEar','Left ear',2,1],['hat','Hat',3,1],
    ['rightEar','Right ear',4,1],['necklace','Necklace',5,1],
    ['shoulders','Shoulders',1,2],['cape','Cape',5,2],
    ['top','Top',1,3],['gloves','Gloves',5,3],
    ['pants','Pants',1,4],['leftCharm','Charm I',5,4],
    ['boots','Boots',1,5],['rightCharm','Charm II',5,5]
  ];
  const filters=['','top','hat','pants','boots','gloves','shoulders','cape','earring','necklace'];
  const names=['All armor','Tops','Hats','Pants','Boots','Gloves','Shoulders','Capes','Earrings','Necklaces'];
  const tabNames=['All','Weapons','Armor','Charms','Supplies','Builds'];
  // Before the collection opens, only make room for families already found.
  // Keep the original indices for clicks, shoulder buttons and slot filters.
  const collections=!g.campaign||typeof campaign==='undefined'||campaign.has(g,'builds');
  const visibleTab=[true,true,collections||g.armors.length>0,collections||b.charms.length>0,true,collections];
  const doll=el('div','paperDoll'),figure=el('div','figure');
  const tabs=el('div','leafTabs'),bar=el('div','pocketBar'),grid=el('div','pocketGrid');
  const picker=el('div','patternTabs pocketFilters');
  const plans=el('div','buildPlans'),buildTab=tabNames.indexOf('Builds');
  const detail=el('div','detail archiveDetail pocketDetail');
  const summary=btn('Bonuses',overview,'vLink gearSummary');
  const slots=new Map(),tiles=new Map();
  let tab=0,part=0,page=0,catalog=false,selected=null,held=null,aim=null,pendingSlot=null,bySet=false;
  const type=slot=>slot==='weapon'?0:slot.endsWith('Charm')?2:1;
  const charmIndex=slot=>Number(slot==='rightCharm');
  const openSlot=slot=>slot!=='rightCharm'||p.slotCap()>1;
  const accepts=(k,i,slot)=>openSlot(slot)&&type(slot)===k&&(k!==1||db.fits(slot,i));
  const key=(k,i)=>k+'-'+i;
  const num=(k,i)=>k===3?b.materials[i]:k===4?i===0?g.potions:b.tonics[i-2]:null;
  const active=(k,i)=>k===0?g.equipped===i:k===1?i===g.armor||Object.values(b.outfit).includes(i):k===2&&p.charm(i);
  const span=(msg,cls='')=>el('span',cls,msg);
  // Remember the page only for the round trip through Mastery or a trial.
  // This is browsing state and never changes a keeper's save.
  const pageState=wardrobePlan.get(g)||{plan:null,member:0};
  wardrobePlan.set(g,pageState);
  if(collections&&(run.resumeBuilds||wardrobeOpen&&pageState.open))tab=buildTab;
  delete run.resumeBuilds;

  stand.append(counterDisplay.portrait());
  figure.append(stand,bio);doll.append(figure);
  left.append(doll,stats);
  if(collections||g.armors.length)links.append(summary);
  right.append(tabs,picker,bar,grid,plans,detail);
  detail.setAttribute('aria-live','polite');
  tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Belongings');
  grid.setAttribute('role','group');grid.setAttribute('aria-label','Gear and supplies');
  const tabButtons=tabNames.map((name,n)=>{
    if(!visibleTab[n])return null;
    const button=btn(name,()=>choose(n),'leafTab');
    tabs.append(button);return button
  });
  function choose(n,filter=0,destination=null){
    if(!visibleTab[n])return;
    if(n!==2||destination)bySet=false;
    audioEngine.play('click');tab=n;part=filter;page=0;selected=null;pendingSlot=destination;paint()
  }
  function highlight(tile){
    for(const button of tiles.values())button.classList.toggle('examined',tile===button);
    summary.setAttribute('aria-pressed','false')
  }
  function info(k,i){
    selected=key(k,i);highlight(tiles.get(selected));
    const panel=collection.inspect(detail,run,k,i);
    if(!collections||tab===buildTab||k>2)return;
    const plan=db.builds.find(row=>[row.weapon,row.armor,row.charm][k]===i);
    if(plan)panel.append(btn('View build  ·  '+plan.name,ev=>{
      pageState.plan=plan;pageState.member=[1,0,2][k];choose(buildTab);
      if(ev.detail===0)tabButtons[tab].focus()
    },'vLink buildLink'))
  }
  function overview(){
    selected=null;highlight(null);summary.setAttribute('aria-pressed','true');
    const panel=el('div','itemInfo'),line=el('div','gearTotals');
    panel.append(span('Outfit bonuses','detailName'));
    const kit=armors[g.armor],values={...g.bonuses};
    values.heart+=kit?.hp||0;values.haste+=6*(kit?.speed||0);
    for(const [k,n] of Object.entries(values))if(n)line.append(span(db.describe({[k]:n})));
    panel.append(line);
    const counts=Array(12).fill(0);
    for(const i of [g.armor,...Object.values(b.outfit)])if(i>=0)counts[armors[i].family]++;
    const complete=counts.flatMap((n,i)=>n>=3?[armors[i].name]:[]);
    if(complete.length)panel.append(span(complete.join('  ·  '),'state'));
    else panel.append(span('Three matching pieces unlock a set bonus.','bondText'));
    if(kit?.family>=3)panel.append(span(kit.summary,'trait'));
    detail.replaceChildren(kit?artwork(1,g.armor):regalia.empty('top',true),panel)
  }
  function empty(slot,label){
    highlight(null);
    const text=el('div','itemInfo');
    text.append(span(label,'detailName'),span(!openSlot(slot)?'Unlocks at level 8':g.drop?'Loadout locked':'Empty','state'));
    detail.replaceChildren(regalia.empty(type(slot)===2?'charm':slot,true),text)
  }
  function remove(slot){
    const k=type(slot),i=run.worn(slot);
    return i>=0&&(k===1?run.unwear(slot):k===2&&p.socket(i))
  }
  function apply(k,i,slot){
    if(k===0)return run.switchWeapon(i);
    if(k===1){
      if(!slot&&active(k,i))return remove(forms.find(([s])=>type(s)===1&&run.worn(s)===i)[0]);
      return run.wear(i,slot)
    }
    if(k===2)return p.socket(i,slot?charmIndex(slot):undefined);
    return k===4&&(i===0?run.drink():p.drinkTonic(i-2))
  }
  function after(k,i,keyboard=false,slot=null){
    pendingSlot=null;selected=key(k,i);paint();
    if(keyboard)(slots.get(slot)||tiles.get(selected)||tiles.values().next().value||tabButtons[tab]).focus({preventScroll:true})
  }
  function tileStyle(button,k,i){
    button.style.setProperty('--rim',k<3?db.tint[db.tier(k,i)]:'var(--gold)');
    const rank=b.enhancements[k]?.[i];
    if(rank)button.setAttribute('data-plus','+'+rank);
    button.append(artwork(k,i))
  }
  function equipment(){
    for(const s of slots.values())s.remove();
    slots.clear();
    for(const [slot,label,x,y] of forms){
      const k=type(slot),i=run.worn(slot),locked=!openSlot(slot);
      if(!collections&&i<0){
        if(k===1&&!g.armors.some(id=>db.fits(slot,id)))continue;
        if(k===2&&(locked||b.charms.length<=charmIndex(slot)))continue
      }
      const button=btn('',ev=>{
        if(i>=0){
          if(remove(slot))after(k,i,ev.detail===0,slot);
          else info(k,i)
        }else if(!locked){
          const itemType=slot.endsWith('Ear')?'earring':slot;
          choose(k+1,k===1?filters.indexOf(itemType):0,slot)
        }
      },'dressSlot'+(i<0?' bare':' filled')+(locked?' sealed':''));
      button.style.gridArea=y+' / '+x;
      button.setAttribute('data-slot',slot);
      button.classList.toggle('pending',slot===pendingSlot);
      button.setAttribute('aria-label',label+', '+(i>=0?db.piece(k,i).name:locked?'Unlocks at level 8':'Empty'));
      if(i>=0)tileStyle(button,k,i);
      else button.append(regalia.empty(k===2?'charm':slot));
      button.append(span(locked?'Lv. 8':label,'socketName'));
      const show=()=>i>=0?info(k,i):empty(slot,label);
      button.onpointerenter=ev=>{if(!held&&ev.pointerType!=='touch')show()};
      button.onfocus=show;
      if(i>=0&&k>0&&!g.drop)drag(button,k,i,slot);
      slots.set(slot,button);doll.append(button)
    }
  }
  function entries(){
    const result=[];
    for(let k=0;k<db.groups.length;k++){
      if(tab!==0&&tab!==Math.min(k+1,4))continue;
      db.groups[k].forEach((item,i)=>{
        if(k===4&&i===1)return; // Hearth stew is eaten at the counter.
        if(tab===2&&part&&(bySet?item.family!==part-1:item.slot!==filters[part]))return;
        if(!catalog&&!(k<3?p.owned(k,i):num(k,i)>0))return;
        result.push([k,i])
      })
    }
    return result
  }
  function movePage(dir){
    page+=dir;selected=null;audioEngine.play('click');paint();
    const [back,,forward]=bar.children[1].children;
    const button=dir===1?forward:back;
    (button.disabled?(dir===1?back:forward):button).focus({preventScroll:true})
  }
  function filterName(index){
    return index&&bySet?armors[index-1].name:names[index]
  }
  // A single family contains all ten wearable pieces, including both
  // earring cuts. Slot filtering keeps different makers side by side.
  function filterArmor(group){
    const facets=['Slot','Set'].map((label,index)=>{
      const button=btn(label,()=>{
        if(index===Number(bySet))return;
        bySet=!!index;choose(2);
        picker.children[0].focus({preventScroll:true})
      },'patternPage');
      button.setAttribute('aria-pressed',String(index===Number(bySet)));
      button.setAttribute('aria-label','Group by '+label.toLowerCase());
      return button
    });
    group.append(...facets);
    picker.setAttribute('role','group');
    picker.setAttribute('aria-label',bySet?'Armor set':'Armor type');
    picker.classList.toggle('sets',bySet);
    const count=bySet?13:filters.length;
    const label=span(filterName(part),'pocketTitle');
    function jump(i){
      choose(2,i);picker.children[i].focus({preventScroll:true})
    }
    for(let i=0;i<count;i++){
      const button=btn('',()=>jump(i),'patternTab');
      if(i===0)button.append(span('All'));
      else button.append(bySet?artwork(1,i-1):regalia.empty(filters[i],true));
      button.setAttribute('aria-label',filterName(i));
      button.setAttribute('aria-pressed',String(part===i));
      button.tabIndex=part===i?0:-1;
      button.onpointerenter=e=>{if(e.pointerType!=='touch')label.textContent=filterName(i)};
      button.onpointerleave=()=>{label.textContent=filterName(part)};
      button.onkeydown=e=>{
        const dir={ArrowLeft:-1,ArrowRight:1}[e.code];
        if(!dir)return;
        e.preventDefault();jump((i+count+dir)%count)
      };
      picker.append(button)
    }
    group.append(label)
  }
  function controls(count,pages){
    const toggle=btn('Catalog',ev=>{
      catalog=!catalog;choose(tab,part,pendingSlot);
      if(ev.detail===0)bar.children[2].focus({preventScroll:true})
    },'bookToggle');
    toggle.setAttribute('aria-pressed',String(catalog));
    const group=el('div','pocketGroup');
    if(tab===2&&collections)filterArmor(group);
    else group.append(span(tab===2?filterName(part):catalog?'Collection':'Personal items','pocketTitle'));
    group.append(span(String(count),'pocketCount'));
    const nav=el('div','pocketNav');
    if(pages>1){
      for(const dir of [-1,1]){
        const button=btn('→',()=>movePage(dir),'pageTurn');
        button.setAttribute('aria-label',dir===1?'Next page':'Previous page');
        button.disabled=page+dir<0||page+dir>=pages;
        if(dir<0)button.classList.add('previous');
        else nav.append(span((page+1)+' / '+pages));
        nav.append(button)
      }
    }
    bar.replaceChildren(group,nav);
    if(collections)bar.append(toggle)
  }
  function pocket(k,i,n){
    const item=db.piece(k,i),amount=num(k,i),owned=k<3?p.owned(k,i):amount>0;
    const button=btn('',ev=>{
      if(owned&&apply(k,i,pendingSlot&&accepts(k,i,pendingSlot)?pendingSlot:undefined))after(k,i,ev.detail===0);
      else info(k,i)
    },'pocket'+(owned?'':' unknown'));
    const show=()=>info(k,i);
    tileStyle(button,k,i);button.append(span(item.name,'sr'));
    if(active(k,i))button.append(el('i','wornTab'));
    if(amount>0)button.append(span(String(amount),'quantity'));
    button.setAttribute('aria-label',item.name+(amount>0?', '+amount:'')+(active(k,i)?', equipped':owned?'':', unowned'));
    if(k<3)button.setAttribute('aria-pressed',String(active(k,i)));
    button.onpointerenter=ev=>{if(!held&&ev.pointerType!=='touch')show()};
    button.onfocus=()=>{
      for(const tile of tiles.values())tile.tabIndex=tile===button?0:-1;
      show()
    };
    button.tabIndex=n===0?0:-1;
    button.onkeydown=ev=>{
      const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-columns,ArrowDown:columns}[ev.key];
      if(!step)return;
      ev.preventDefault();
      const index=n+step;
      if(index>=0&&index<tiles.size)[...tiles.values()][index].focus()
    };
    if(k<3&&owned&&!g.drop)drag(button,k,i);
    tiles.set(key(k,i),button);grid.append(button)
  }
  function buildBook(){
    const choices=db.builds;
    if(!pageState.plan){
      pageState.plan=choices.find(row=>row.armor===g.armor)||
        choices.find(row=>row.weapon===g.equipped)||choices.find(row=>p.owned(1,row.armor))||choices[0]
    }
    const plan=pageState.plan,{weapon,armor,charm,skill}=plan;
    const family=armors[armor],path=paths[floor(skill/6)],[talent,max,need,perk]=path.skills[skill%6];
    const rank=p.rank(skill),missing=need-p.points(floor(skill/6));
    const gear=[[1,armor],[0,weapon],[2,charm]];
    const rail=el('div','buildRail'),head=el('div','buildHead'),pieces=el('div','buildPieces');
    rail.setAttribute('role','group');rail.setAttribute('aria-label','Signature armor');
    pieces.setAttribute('role','group');pieces.setAttribute('aria-label','Build pieces');
    plans.style.setProperty('--thread',family.tint);
    const go=(n,focus)=>{
      pageState.plan=choices[n];pageState.member=0;
      audioEngine.play('click');const next=buildBook();
      if(focus)next.rail.children[n].focus()
    };
    choices.forEach((row,n)=>{
      const coat=armors[row.armor],own=p.owned(1,row.armor);
      const tile=btn('',ev=>go(n,ev.detail===0),'buildSeal');
      tile.style.setProperty('--dye',coat.tint);
      tile.append(artwork(1,row.armor),span(coat.name));
      tile.classList.toggle('found',own);
      tile.setAttribute('aria-label',coat.name+' · '+row.name+(g.armor===row.armor?' · Equipped':own?' · Owned':''));
      tile.setAttribute('aria-pressed',String(row===plan));
      tile.tabIndex=row===plan?0:-1;
      tile.onkeydown=ev=>{
        const dir={ArrowLeft:-1,ArrowRight:1}[ev.key];
        if(!dir)return;
        ev.preventDefault();go((n+dir+choices.length)%choices.length,true)
      };
      rail.append(tile)
    });
    const worn=gear.filter(([k,i])=>active(k,i)).length;
    head.append(span(plan.name,'buildName'),span(worn+' / 3 equipped','buildCount'));
    const trial=run.tryBuild&&!g.floor&&!g.drop&&g.returnedFrom==='play';
    if(trial)head.append(btn('Try build',()=>run.tryBuild(armor),'vLink buildTry'));
    const site=choices.indexOf(plan)+1,next=p.prize(site);
    const note=!trial?'Try builds outdoors at the Sanctuary.':next&&(g.realm?.spent&1<<site)?
      plan.source+'  ·  Extinguished until the next drift.':next?
      plan.source+'  ·  Next drop  '+db.piece(...next).name:'All three pieces owned. The coat works on its own.';
    plans.replaceChildren(rail,head,el('p','buildTip',plan.tip),pieces,el('p','buildNote',note));
    function inspect(n){
      pageState.member=n;highlight(null);
      for(const [j,tile] of [...pieces.children].entries())tile.setAttribute('aria-pressed',String(j===n));
      if(n===3){
        const body=el('div','itemInfo');
        body.append(span(talent,'detailName'),span(path.name+'  ·  Rank '+rank+' / '+max,'goldText'),
          span(perk,'itemDesc'));
        if(missing>0)body.append(span('Invest '+missing+' more in '+path.name+'.','bondText'));
        body.append(btn('Open Mastery',()=>{audioEngine.play('click');mastery(run,skill)},'vLink buildLink'));
        const seal=masteryArt.emblem(masteryArt.nodes[skill]);seal.className='glyph';
        detail.replaceChildren(seal,body);
        return
      }
      const [k,i]=gear[n],panel=collection.inspect(detail,run,k,i,false,true);
      if(p.owned(k,i)&&!active(k,i)){
        if(g.drop)panel.append(span('Loadout locked on this journey.','bondText'));
        else panel.append(btn(k===2?'Bind charm':'Equip '+db.piece(k,i).name,ev=>{
          if(g.mode!=='bag'||active(k,i)||!apply(k,i))return;
          const next=paint();
          if(ev.detail===0)next.pieces.children[n].focus()
        },'vLink buildLink'))
      }
    }
    // Choosing a piece only inspects it. Equipping and training stay explicit.
    for(let n=0;n<4;n++){
      let icon,name,state,equipped;
      if(n===3){
        const z=sheet(24,24);drawMasteryIcon(z,skill,missing>0);
        icon=z.canvas;icon.className='glyph';name=talent;
        equipped=rank>0;state='Mastery  '+rank+'/'+max
      }else{
        const [k,i]=gear[n];
        icon=artwork(k,i);name=db.piece(k,i).name;equipped=active(k,i);
        state=equipped?'Equipped':p.owned(k,i)?'Owned':db.origin(k,i)
      }
      const tile=btn('',()=>inspect(n),'buildPiece'),label=span('','buildLabel');
      tile.classList.toggle('equipped',equipped);
      label.append(span(name),span(state,'buildState'));tile.append(icon,label);
      tile.setAttribute('aria-label','Inspect '+name+' · '+state);
      tile.onkeydown=ev=>{
        const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-2,ArrowDown:2}[ev.key];
        if(!step)return;
        ev.preventDefault();const next=(n+4+step)%4;
        inspect(next);pieces.children[next].focus()
      };
      pieces.append(tile)
    }
    inspect(pageState.member);
    return {rail,pieces}
  }
  function paint(){
    const building=tab===buildTab;
    pageState.open=building;
    tabButtons.forEach((button,n)=>button?.setAttribute('aria-pressed',String(tab===n)));
    plans.hidden=!building;bar.hidden=grid.hidden=building;
    detail.classList.toggle('buildReadout',building);
    picker.replaceChildren();picker.hidden=!collections||tab!==2;
    plans.replaceChildren();bar.replaceChildren();grid.replaceChildren();tiles.clear();
    equipment();refresh();
    if(building)return buildBook();
    const list=entries(),pages=Math.max(1,Math.ceil(list.length/perPage));
    page=Math.min(page,pages-1);
    controls(list.length,pages);
    const view=list.slice(page*perPage,(page+1)*perPage);
    view.forEach(([k,i],n)=>pocket(k,i,n));
    // Give a new keeper a single row. Keep later pages at a stable height
    // so the inspection text and controls stay put when paging a catalog.
    const cells=pages>1?perPage:columns*Math.max(1,Math.ceil(view.length/columns));
    for(let n=view.length;n<cells;n++)grid.append(el('i','pocket vacant'));
    const current=view.find(([k,i])=>key(k,i)===selected)||
      view.find(([k,i])=>active(k,i))||view[0];
    if(current)info(...current);
    else{
      const name=tab===2&&part?filterName(part):tabNames[tab];
      const note=el('div','itemInfo');
      note.append(span(name,'detailName'),span(collections?'None collected. Open the catalog to see where to find them.':'Nothing here yet.','bondText'));
      const emptyIcon=tab===2&&bySet&&part?artwork(1,part-1):regalia.empty(tab===2?filters[part]||'top':tab===1?'weapon':'charm',true);
      detail.replaceChildren(emptyIcon,note)
    }
  }

  // Capture the press on its source. Only a compatible release can commit a
  // move, and a cancelled drag cannot fall through to the button's click.
  function target(ev){
    for(let node=document.elementFromPoint(ev.clientX,ev.clientY);node;node=node.parentElement){
      if(node===grid)return grid;
      if(node.getAttribute?.('data-slot'))return node
    }
    return null
  }
  function drag(button,k,i,source=null){
    const click=button.onclick;
    let suppress=false;
    button.onclick=ev=>{if(!suppress||ev.detail===0)click(ev);suppress=false};
    button.onpointerdown=ev=>{
      if(held||ev.button!==0)return;
      suppress=false;
      held={id:ev.pointerId,x:ev.clientX,y:ev.clientY};
      button.setPointerCapture(ev.pointerId)
    };
    function update(ev){
      if(held?.id!==ev.pointerId)return;
      if(!held.ghost){
        if(Math.hypot(ev.clientX-held.x,ev.clientY-held.y)<(ev.pointerType==='touch'?9:5))return;
        suppress=true;
        const ghost=el('div','gearGhost');
        ghost.append(artwork(k,i));left.append(ghost);held.ghost=ghost;
        button.classList.add('lifting');
        for(const [s,tile] of slots)tile.classList.toggle('fits',accepts(k,i,s)&&s!==source);
        if(source)grid.classList.add('receiving')
      }
      held.ghost.style.left=ev.clientX+'px';held.ghost.style.top=ev.clientY+'px';
      const node=target(ev),slot=node?.getAttribute('data-slot');
      aim?.classList.remove('aim');
      aim=(node===grid&&source)||(slot&&slot!==source&&accepts(k,i,slot))?node:null;
      aim?.classList.add('aim')
    }
    function stop(ev,commit=false){
      if(held?.id!==ev.pointerId)return;
      if(commit)update(ev);
      const dest=aim,dragging=!!held.ghost;
      held.ghost?.remove();held=aim=null;
      if(button.hasPointerCapture(ev.pointerId))button.releasePointerCapture(ev.pointerId);
      if(!dragging)return;
      button.classList.remove('lifting');
      grid.classList.remove('receiving','aim');
      for(const tile of slots.values())tile.classList.remove('fits','aim');
      if(commit&&dest&&(dest===grid?remove(source):apply(k,i,dest.getAttribute('data-slot'))))after(k,i)
    }
    button.onpointermove=update;
    button.onpointerup=ev=>stop(ev,true);
    button.onpointercancel=button.onlostpointercapture=ev=>stop(ev)
  }
  paint()
}
