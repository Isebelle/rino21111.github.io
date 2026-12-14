'use strict';
// Permanent belongings live here. The separate field pack holds only cargo
// that can be lost on this trip. Both views use the same art and item IDs.
function wardrobe(run,{left,right,stand,bio,stats,links,el,btn,artwork,collection,refresh}){
  const g=run.state,p=run.growth,b=g.build,db=treasury;
  const perPage=24;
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
  const tabNames=['All','Weapons','Armor','Charms','Supplies'];
  const doll=el('div','paperDoll'),figure=el('div','figure');
  const tabs=el('div','leafTabs'),bar=el('div','pocketBar'),grid=el('div','pocketGrid');
  const detail=el('div','detail archiveDetail pocketDetail');
  const summary=btn('Bonuses',overview,'vLink gearSummary');
  const slots=new Map(),tiles=new Map();
  let tab=0,part=0,page=0,catalog=false,selected=null,held=null,aim=null,pendingSlot=null;
  const type=slot=>slot==='weapon'?0:slot.endsWith('Charm')?2:1;
  const charmIndex=slot=>Number(slot==='rightCharm');
  const openSlot=slot=>slot!=='rightCharm'||p.slotCap()>1;
  const accepts=(k,i,slot)=>openSlot(slot)&&type(slot)===k&&(k!==1||db.fits(slot,i));
  const key=(k,i)=>k+'-'+i;
  const num=(k,i)=>k===3?b.materials[i]:k===4?i===0?g.potions:b.tonics[i-2]:null;
  const active=(k,i)=>k===0?g.equipped===i:k===1?i===g.armor||Object.values(b.outfit).includes(i):k===2&&p.charm(i);
  const span=(msg,cls='')=>el('span',cls,msg);

  figure.append(stand,bio);doll.append(figure);
  left.append(doll,stats);
  links.append(summary);
  right.append(tabs,bar,grid,detail);
  detail.setAttribute('aria-live','polite');
  const tabButtons=tabNames.map((name,n)=>{
    const button=btn(name,()=>choose(n),'leafTab');
    tabs.append(button);return button
  });
  function choose(n,filter=0,destination=null){
    audioEngine.play('click');tab=n;part=filter;page=0;selected=null;pendingSlot=destination;paint()
  }
  function highlight(tile){
    for(const button of tiles.values())button.classList.toggle('examined',tile===button);
    summary.setAttribute('aria-pressed','false')
  }
  function info(k,i){
    selected=key(k,i);highlight(tiles.get(selected));
    collection.inspect(detail,run,k,i)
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
    const item=db.piece(k,i);
    button.style.setProperty('--rim',k<3?db.tint[db.tier(k,i)]:'#bb9d75');
    const rank=b.enhancements[k]?.[i];
    if(rank)button.setAttribute('data-plus','+'+rank);
    button.append(artwork(k,i))
  }
  function equipment(){
    for(const s of slots.values())s.remove();
    slots.clear();
    for(const [slot,label,x,y] of forms){
      const k=type(slot),i=run.worn(slot),locked=!openSlot(slot);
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
        if(tab===2&&part&&item.slot!==filters[part])return;
        if(!catalog&&!(k<3?p.owned(k,i):num(k,i)>0))return;
        result.push([k,i])
      })
    }
    return result
  }
  function movePage(dir){
    page+=dir;selected=null;audioEngine.play('click');paint()
  }
  function controls(count,pages){
    tabButtons.forEach((button,n)=>button.setAttribute('aria-pressed',String(tab===n)));
    const toggle=btn('Catalog',()=>{catalog=!catalog;choose(tab,part)},'bookToggle');
    toggle.setAttribute('aria-pressed',String(catalog));
    const group=el('div','pocketGroup');
    if(tab===2){
      const filter=btn(names[part]+'  →',()=>choose(tab,(part+1)%filters.length),'partToggle');
      filter.setAttribute('aria-label','Armor type, '+names[part]);
      group.append(filter)
    }else group.append(span(catalog?'Collection':'Personal items','pocketTitle'));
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
    bar.replaceChildren(group,nav,toggle)
  }
  function pocket(k,i,n){
    const item=db.piece(k,i),amount=num(k,i),owned=k<3?p.owned(k,i):amount>0;
    const button=btn('',ev=>{
      if(owned&&apply(k,i,pendingSlot&&accepts(k,i,pendingSlot)?pendingSlot:undefined))after(k,i,ev.detail===0);
      else info(k,i)
    },'pocket'+(owned?'':' unknown'));
    const show=()=>info(k,i);
    tileStyle(button,k,i);button.append(span(item.name,'sr'));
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
      const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-8,ArrowDown:8}[ev.key];
      if(!step)return;
      ev.preventDefault();
      const index=n+step;
      if(index>=0&&index<tiles.size)[...tiles.values()][index].focus()
    };
    if(k<3&&owned&&!g.drop)drag(button,k,i);
    tiles.set(key(k,i),button);grid.append(button)
  }
  function paint(){
    const list=entries(),pages=Math.max(1,Math.ceil(list.length/perPage));
    page=Math.min(page,pages-1);
    controls(list.length,pages);equipment();refresh();
    const view=list.slice(page*perPage,(page+1)*perPage);
    grid.replaceChildren();tiles.clear();
    view.forEach(([k,i],n)=>pocket(k,i,n));
    for(let n=view.length;n<perPage;n++)grid.append(el('i','pocket vacant'));
    const current=view.find(([k,i])=>key(k,i)===selected)||
      view.find(([k,i])=>active(k,i))||view[0];
    if(current)info(...current);
    else{
      const name=tab===2&&part?names[part]:tabNames[tab];
      const note=el('div','itemInfo');
      note.append(span(name,'detailName'),span('None collected','bondText'));
      detail.replaceChildren(regalia.empty(tab===2?filters[part]||'top':tab===1?'weapon':'charm',true),note)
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
