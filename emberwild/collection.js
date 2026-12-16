'use strict';
// One inspection view serves the personal inventory and the three workshops.
function collectionViews({open,el,btn,purse,artwork,illustrate,vitals,overlay}){
  const db=treasury, span=(text,cls='')=>el('span',cls,text);
  const known=(g,id)=>!g.campaign||typeof campaign==='undefined'||campaign.has(g,id);
  function tabs(choices,active,onSelect){
    const box=el('div','leafTabs');
    box.setAttribute('role','group');box.setAttribute('aria-label','Shop counter');
    choices.forEach((name,i)=>{
      const b=btn(name,e=>{if(active!==i){audioEngine.play('click');onSelect(i,e.detail===0)}},'leafTab');
      b.onkeydown=e=>{
        const step={ArrowLeft:-1,ArrowRight:1}[e.code];
        if(!step)return;
        e.preventDefault();
        box.children[(i+step+choices.length)%choices.length].focus()
      };
      b.setAttribute('aria-pressed',String(active===i));box.append(b)
    });return box
  }
  function count(g,k,i){
    if(k===3)return g.build.materials[i];
    if(k===4)return i?g.build.tonics[i-2]:g.potions;
    return null
  }
  function worn(g,k,i){
    if(k===0)return g.equipped===i;
    if(k===1)return g.armor===i||Object.values(g.build.outfit).includes(i);
    return k===2&&g.build.slots.includes(i)
  }
  function requirements(recipe,g){
    const costs=el('div','costs');
    for(const [j,n] of recipe.parts){
      const a=el('span',g.build.materials[j]>=n?'have':'lack');
      a.append(artwork(3,j),span(db.materials[j].name+' '+g.build.materials[j]+'/'+n));costs.append(a)
    }
    if(recipe.gate&&!g.haven[recipe.gate])costs.append(span(recipe.gate==='forge'?'Restore Star forge':'Rescue Mira','lack'));
    return costs
  }
  function inscription(k,i){
    const note=db.craftMark(k,i);
    if(!note)return;
    const line=el('div','makersMark');
    line.append(span(note.maker,'maker'),span(note.detail,'craftNote'));
    return line
  }
  function closeup(k,i,work){
    if(k||work)return artwork(k,i);
    // The smith has room for the complete blade. Inspect that same
    // illustration from the wardrobe, leaving miniature art in the slots.
    const z=sheet(46,78);
    arms.display[i](z,23,39);
    z.canvas.className='glyph weaponStudy';z.canvas.setAttribute('aria-hidden','true');
    return z.canvas
  }
  function gearInfo(info,g,i,tier,active){
    const item=db.piece(1,i),outfit=g.build.outfit,top=item.slot==='top';
    let slot=item.slot[0].toUpperCase()+item.slot.slice(1);
    if(item.slot==='earring')slot=!active?'Either ear':outfit.leftEar===i?'Left ear':'Right ear';
    const base=top?db.describe({heart:item.hp,haste:item.speed*6}):item.summary;
    const line=el('div','gearLine');
    line.append(span(db.quality[tier]+' · '+slot,'qualityMark'),span(base,'trait'));
    info.append(line);
    if(top&&item.family>=3)info.append(span(item.summary,'itemDesc'));
    const family=db.piece(1,item.family).name;
    const n=[g.armor,...Object.values(outfit)].filter(id=>db.piece(1,id)?.family===item.family).length;
    const set=el('div','setBonus');
    set.classList.toggle('complete',n>=3);
    const clasps=el('span','setClasps');
    clasps.setAttribute('aria-hidden','true');
    for(let j=0;j<3;j++)clasps.append(el('i',n>j?'fastened':''));
    set.append(clasps,span(family+' set '+Math.min(n,3)+'/3'),span(db.describe(item.set)));
    info.append(set)
  }
  function inspect(target,run,k,i,work=false,compact=false){
    const g=run.state,p=run.growth,item=db.piece(k,i);
    const tier=db.tier(k,i),owned=k<3&&p.owned(k,i),active=worn(g,k,i);
    const info=el('div','itemInfo'),top=el('div','detailTop');
    const origin=db.origin(k,i),recipe=db.recipe(k,i);
    let status=active?'Equipped':owned?(g.drop?'At home':'Owned'):work?'':origin;
    if(k===3)status=count(g,k,i)+' stored';
    if(k===4)status=!count(g,k,i)?'General Store':i===0?(g.health>=g.max?'Full health':'Drink'):!g.floor||g.cleared?'Combat only':i===3&&g.tea?'Active':i===2&&g.shields>=3?'Shielded':'Use';
    const temper=owned&&k<2?p.enhancement(k,i):null;
    const name=span(item.name+(temper?.rank?' +'+temper.rank:''),'detailName');
    info.style.setProperty('--grade',db.tint[tier]);
    top.append(name);
    if(status)top.append(span(status,'state'+(active?' equipped':owned?'':' source')));
    info.append(top);
    if(temper?.rank)info.append(span('Smithing  ·  '+temper.current,'smithBonus'));
    if(k===0){
      const [title,desc]=db.traits[i];
      const numbers=el('div','metrics');
      const steps=item.moves.length,hits=item.moves.reduce((n,m)=>n+(m.beats?.length||1),0);
      numbers.append(span(db.quality[tier]+' '+['sword','spear','greatsword'][item.family],'qualityMark'),
        span(steps+' steps'+(hits>steps?' · '+hits+' hits':''),'goldText'),span('Reach '+item.reach));
      const damage=el('div','cadence');
      damage.append(span(temper?.rank?'Base DMG':'DMG'));
      item.moves.forEach(m=>{
        const parts=m.beats?.map(b=>b.damage).join('+')||String(m.damage);
        damage.append(span(parts,m.finish?'goldText':''));
      });
      const power=item.moves.at(-1).charge?.[1];
      if(power)damage.append(span('+'+power+' charged','charged'));
      const special=el('div','trait');
      special.append(span(title+'  ','goldText'),span(desc));
      if(!compact)info.append(numbers,damage,span(item.summary,'itemDesc'));
      if(!compact&&item.technique)info.append(span(item.technique,'technique'));
      info.append(special);
      if(owned&&!work&&!compact){
        const t=p.proficiency(i),link=el('div','bond practiceTrack'),line=el('i');
        const progress=t.goal?t.n+' / '+t.goal:t.n;
        line.style.width=(t.goal?100*(t.n-t.start)/(t.goal-t.start):100)+'%';
        link.append(line);
        info.append(link,span(t.title+'  ·  '+progress+' practice','goldText'));
        if(t.earned.length)info.append(span(t.earned.join('  ·  '),'bondText'));
        if(t.next)info.append(span('Next  ·  '+t.next,'bondText'));
        if(i===0&&g.campaign&&campaign.canVisit(g)&&!g.weapons.includes(18))
          info.append(span('Bo’s anvil  ·  '+Math.min(t.n,3)+' / 3 practice','smithBonus'))
      }
    }else if(k===1){
      if(compact)info.append(span(item.summary,'itemDesc'));
      else gearInfo(info,g,i,tier,active);
      const plan=db.signature(i);
      if(plan&&!owned&&known(g,'builds'))info.append(span(plan.source+'  ·  Pack and return','goldText'))
    }else{
      info.append(span(item.summary,'itemDesc'));
      if(k===2)info.append(span((g.drop?'Locked on this drop':'Bound '+g.build.slots.length+'/'+p.slotCap())+
        (g.level<8?'  ·  Second slot at level 8':''),'bondText'));
      if(k===3&&g.drop)info.append(span((g.drop.materials[i]||0)+' unsecured','goldText'))
    }
    const mark=!compact&&(work||known(g,'builds'))&&inscription(k,i);
    if(mark)info.append(mark);
    if(!owned&&recipe){
      info.append(requirements(recipe,g));
      if(!work)info.append(span('Commission  ·  '+recipe.gold+' gold','bondText'))
    }
    const tile=closeup(k,i,work);tile.style.setProperty('--tint',item.tint||db.tint[tier]);
    target.replaceChildren(tile,info);
    return info
  }
  function gallery(parent,run,recipes,selected,preview,tally=el('div','tally')){
    const p=run.growth,tiles=[],grid=el('div','catalogGrid');
    const detail=el('div','detail archiveDetail'),order=el('div','order');
    const ready=recipes.filter(p.available);
    const made=recipes.filter(r=>p.owned(r.kind,r.index)).length;
    if(!tally.firstElementChild)tally.append(span(made+' / '+recipes.length+' owned'));
    tally.append(span(ready.length+' ready to craft',ready.length?'canCraft':''));
    detail.setAttribute('aria-live','polite');
    parent.append(tally,grid,detail,order);
    let current=-1;
    function choose(n){
      if(n===current)return;
      current=n;
      const r=recipes[n],{kind:k,index:i}=r;
      tiles.forEach((tile,j)=>{
        tile.tabIndex=j===n?0:-1;
        tile.classList.toggle('examined',j===n)
      });
      preview(i);inspect(detail,run,k,i,true);
      const make=btn(p.owned(k,i)?'Owned':'Craft',()=>{
        if(!p.craft(k,i))return;
        const scroll=overlay.scrollTop;
        shop(run,1,i);overlay.scrollTop=scroll
      },'textAction');
      make.disabled=!p.available(r);
      const cost=purse(r.gold);
      if(run.state.coins<r.gold)cost.classList.add('short');
      order.replaceChildren(...(p.owned(k,i)?[make]:[cost,make]))
    }
    recipes.forEach((r,n)=>{
      const {kind:k,index:i}=r,item=db.piece(k,i),owned=p.owned(k,i),possible=p.available(r);
      const tile=btn('',()=>choose(n),'slot');
      tile.style.setProperty('--rim',db.tint[db.tier(k,i)]);
      tile.append(artwork(k,i),span(item.name,'sr'));
      tile.classList.toggle('possible',possible);
      tile.setAttribute('aria-pressed',String(owned));
      tile.setAttribute('aria-label',item.name+(worn(run.state,k,i)?' · Equipped':owned?' · Owned':possible?' · Ready to craft':''));
      tile.onfocus=()=>choose(n);
      tile.onkeydown=e=>{
        const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-6,ArrowDown:6}[e.code];
        if(!step)return;
        e.preventDefault();
        const next=Math.abs(step)===6?Math.min((n+6)%12,tiles.length-1):(n+step+tiles.length)%tiles.length;
        tiles[next].focus()
      };
      tiles.push(tile);grid.append(tile)
    });
    const first=recipes.find(r=>r.index===selected)||ready[0]||
      recipes.find(r=>!p.owned(r.kind,r.index))||recipes[0];
    choose(recipes.indexOf(first));
    if(first.index===selected)tiles[current].focus({preventScroll:true})
  }
  function tailor(parent,run,recipes,selected,preview){
    const labels={top:'Tops',hat:'Hats',pants:'Pants',boots:'Boots',gloves:'Gloves',
      shoulders:'Shoulders',cape:'Capes',earring:'Earrings',necklace:'Necklaces'};
    const filters=el('div','patternTabs'),page=el('div','patternBook');
    filters.setAttribute('role','group');filters.setAttribute('aria-label','Equipment type');
    parent.append(filters,page);
    const sections=Object.entries(labels).map(([slot,label])=>({
      slot,label,list:recipes.filter(r=>db.piece(1,r.index).slot===slot)
    })).filter(s=>s.list.length);
    function show(section,leaf=0,start=-1,focusPage=false){
      for(const s of sections){
        s.button.tabIndex=s===section?0:-1;
        s.button.setAttribute('aria-pressed',String(s===section))
      }
      const tally=el('div','tally'),label=span('','patternName');
      tally.append(label);
      const pages=Math.ceil(section.list.length/12);
      if(pages>1){
        for(let j=0;j<pages;j++){
          const b=btn(['Studs','Drops'][j],()=>{
            if(j===leaf)return;
            audioEngine.play('click');show(section,j,-1,true)
          },'patternPage');
          b.setAttribute('aria-pressed',String(j===leaf));
          label.append(b)
        }
      }else label.textContent=section.label;
      page.replaceChildren();
      gallery(page,run,section.list.slice(12*leaf,12*(leaf+1)),start,preview,tally);
      if(focusPage)label.children[leaf].focus({preventScroll:true})
    }
    sections.forEach((section,n)=>{
      const {slot,list,label}=section;
      const b=btn('',()=>{
        if(b.tabIndex===0)return;
        audioEngine.play('click');show(section)
      },'patternTab');
      const hint=span(label,'patternLabel'),ready=list.filter(run.growth.available).length;
      hint.setAttribute('data-ready',ready+' ready to craft');
      b.append(regalia.empty(slot,true),hint);
      b.setAttribute('aria-label',label);
      b.classList.toggle('ready',ready>0);
      b.onkeydown=e=>{
        const step={ArrowLeft:-1,ArrowRight:1}[e.code];
        if(!step)return;
        e.preventDefault();
        const dest=sections[(n+step+sections.length)%sections.length];
        dest.button.focus();show(dest)
      };
      section.button=b;filters.append(b)
    });
    // After crafting, stay on the same pattern and earring page.
    const section=sections.find(s=>s.list.some(r=>r.index===selected))||sections[0];
    const index=section.list.findIndex(r=>r.index===selected);
    show(section,Math.floor(Math.max(0,index)/12),selected)
  }
  function enhancements(run,parent,art,resume){
    const g=run.state,p=run.growth;
    const equipped=[[0,g.equipped],...[g.armor,...Object.values(g.build.outfit)].filter(i=>i>=0).map(i=>[1,i])];
    const lists=[equipped,[...g.weapons].sort((a,b)=>a-b).map(i=>[0,i]),[...g.armors].sort((a,b)=>a-b).map(i=>[1,i])];
    const filters=el('div','smithFilters'),nav=el('div','smithNav'),body=el('div','smithBook');
    filters.setAttribute('role','group');filters.setAttribute('aria-label','Owned gear');
    parent.append(filters,body);
    let preview;
    const categories=['Equipped','Weapons','Armor'].map((title,n)=>{
      const button=btn(title,()=>{audioEngine.play('click');show(n)},'patternPage');
      filters.append(button);
      return button
    });
    filters.append(nav);
    function show(group,page=0,index=0,strike=false){
      categories.forEach((button,n)=>button.setAttribute('aria-pressed',String(group===n)));
      const all=lists[group],pages=Math.ceil(all.length/12),items=all.slice(page*12,(page+1)*12);
      nav.replaceChildren();body.replaceChildren();
      if(pages>1){
        for(const dir of [-1,1]){
          const button=btn('→',()=>{
            audioEngine.play('click');show(group,page+dir);
            const next=nav.children[dir===1?2:0];
            (next.disabled?nav.children[dir===1?0:2]:next).focus({preventScroll:true})
          },'pageTurn'+(dir<0?' previous':''));
          button.disabled=page+dir<0||page+dir>=pages;
          button.setAttribute('aria-label',dir<0?'Previous page':'Next page');
          if(dir>0)nav.append(span((page+1)+' / '+pages));
          nav.append(button)
        }
      }else nav.append(span(all.length+' owned'));
      if(!items.length){
        preview={tile:regalia.empty('top',true),rank:0,color:'#efb865'};
        body.append(el('p','smithEmpty','No armor collected yet.'));return
      }
      const grid=el('div','catalogGrid smithGrid'),detail=el('div','smithDetail'),order=el('div','order');
      detail.setAttribute('aria-live','polite');
      body.append(grid,detail,order);
      let selected=-1;
      const tiles=items.map(([k,i],n)=>{
        const item=db.piece(k,i),offer=p.enhancement(k,i),b=btn('',()=>choose(n),'slot');
        b.style.setProperty('--rim',db.tint[db.tier(k,i)]);
        b.setAttribute('aria-label',item.name+' +'+offer.rank+(worn(g,k,i)?' · Equipped':'')+(offer.ready?' · Ready':''));
        if(offer.rank){
          b.setAttribute('data-rank','+'+offer.rank);
          const rank=el('i','smithRank');
          rank.setAttribute('data-plus','+'+offer.rank);rank.setAttribute('aria-hidden','true');b.append(rank)
        }
        b.classList.toggle('possible',offer.ready);
        b.append(artwork(k,i),span(item.name,'sr'));
        b.onfocus=()=>choose(n);
        b.onkeydown=e=>{
          const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-6,ArrowDown:6}[e.code];
          if(!step)return;
          e.preventDefault();
          const target=n+step;
          if(tiles[target])tiles[target].focus()
        };
        grid.append(b);return b
      });
      function choose(n,success=false){
        if(selected===n)return;
        selected=n;
        tiles.forEach((b,j)=>{
          b.tabIndex=j===n?0:-1;b.classList.toggle('examined',n===j);
          b.setAttribute('aria-pressed',String(n===j))
        });
        const [k,i]=items[n],piece=db.piece(k,i),offer=p.enhancement(k,i);
        const {rank,max,current,next,gold}=offer,full=rank>=max;
        const tier=db.tier(k,i),base=piece.slot==='top'?db.describe({heart:piece.hp,haste:piece.speed*6}):piece.summary;
        const kind=k===0?['Sword','Spear','Greatsword'][piece.family]:piece.slot==='earring'?'Earring':piece.slot[0].toUpperCase()+piece.slot.slice(1);
        preview={tile:artwork(k,i),weapon:k===0?i:null,rank,color:piece.tint||db.tint[tier],strike:success};
        const name=span(piece.name+' +'+rank,'detailName'),head=el('div','detailTop');
        detail.style.setProperty('--grade',db.tint[tier]);
        head.append(name,span(worn(g,k,i)?'Equipped':'Owned','state'));
        const identity=el('div','gearLine');
        identity.append(span(db.quality[tier]+' '+kind,'qualityMark'),span(k===0?db.traits[i][0]:base,'trait'));
        const steps=el('div','temperSteps');
        for(let r=1;r<=max;r++)steps.append(span(r<=rank?'◆':'◇',r<=rank?'lit':''));
        steps.setAttribute('aria-hidden','true');
        const actual=el('div','temperLine');
        actual.append(span('Now'),span(current),steps);
        detail.replaceChildren(head,identity,actual);
        if(!full){
          const change=el('div','temperLine next');
          change.append(span('At +'+(rank+1)),span(next));detail.append(change,requirements(offer,g))
        }
        const button=btn(full?'Max level':'Enhance +'+(rank+1),()=>{
          if(p.enhancement(k,i)?.rank!==rank||!p.enhance(k,i))return;
          const y=overlay.scrollTop;
          shop(run,2,{group,page,index:n});overlay.scrollTop=y
        },'textAction');
        button.disabled=full||!offer.ready;
        const cost=full?span(rank+' / '+max,'smithBonus'):purse(gold);
        if(!full&&gold>g.coins)cost.classList.add('short');
        order.replaceChildren(cost,button)
      }
      choose(index,strike);
      if(strike)tiles[index].focus({preventScroll:true})
    }
    if(resume)show(resume.group,resume.page,resume.index,true);
    else show(0);
    temperBench(art,illustrate,()=>preview)
  }
  function shop(run,work=0,selected=-1,focusCounter=false){
    const g=run.state,i=g.shop,s=shops[i],kind=i===2?4:i;
    const enhance=i===0&&known(g,'enhance');
    if(work===2&&!enhance)work=0;
    const [left,right]=open(run,s.name,'trade');
    const art=el('div','landscape'),caption=el('div','caption',['Flint & Bell','The Stag & Shield','Honey & Thyme'][i]);
    left.append(art,caption);
    const links=el('div','shopFoot');
    links.append(vitals(g));
    if(known(g,'inventory'))links.append(btn('Inventory',()=>{run.close();run.inventory()},'vLink'));
    left.append(links);
    const sections=['Stock',['Forge weapons','Tailor armor','Bind charms'][i]];
    if(enhance)sections.push('Enhance');
    const counters=tabs(sections,work,(v,focus)=>shop(run,v,-1,focus));
    right.append(counters);
    if(focusCounter)counters.children[work].focus({preventScroll:true});
    if(i===0&&work===2){
      enhancements(run,right,art,selected===-1?null:selected);return
    }
    if(work){
      // A newly restored smith first teaches the three basic patterns.
      const recipes=db.recipes.filter(r=>r.kind===i&&run.growth.learned(r)&&(i!==0||enhance||db.tier(i,r.index)===1));
      if(!recipes.length){
        right.append(span('Bring home a hearth to learn the first patterns.','itemDesc'));return
      }
      art.classList.add('counterStand');
      const label=el('div','counterLabel');
      art.append(label);
      const preview=counterDisplay.inspect(art,illustrate,run,i,label);
      if(i===1)tailor(right,run,recipes,selected,preview);
      else gallery(right,run,recipes,selected,preview);
      return
    }
    illustrate(art,204,170,(z,t)=>{z.translate(102,-54);villageArt.draw(z,s.x,204,t,.68)});
    for(const [j,price] of s.stock.entries()){
      const it=db.piece(kind,j);
      const b=btn('',()=>{
        if(!run.buy(j))return;
        const y=overlay.scrollTop;shop(run);overlay.scrollTop=y
      },'offer');
      const info=el('span','itemInfo'),end=el('span','price');
      const summary=i===0?db.traits[j][1]:i===1?'Top · '+it.summary:it.summary;
      const head=el('span','offerLine');
      head.append(span(it.name,'itemName'));
      if(i===0)head.append(span(db.traits[j][0],'offerTrait'));
      info.append(head,span(summary,'itemDesc'));
      b.append(artwork(kind,j),info,end);right.append(b);
      const owned=i<2&&run.growth.owned(i,j);
      const full=i===2&&(j===0?g.potions>=5:j===1?g.health===g.max:g.build.tonics[j-2]>=5);
      const {ready,iron,stock,locked}=run.stockTerms(j);
      const cost=iron?stock+' / '+iron+' iron'+(locked?'  ·  Defeat Stoneheart in the mine':''):'';
      if(cost&&!owned)info.append(span(cost,locked||stock<iron?'goldText':'itemDesc'));
      b.disabled=owned||full||!ready;
      b.classList.toggle('short',!owned&&!full&&!ready);
      b.classList.toggle('sold',owned||full);
      end.replaceChildren(owned?'Owned':full?(j===1?'Full health':'Full'):purse(price));
      b.setAttribute('aria-label',it.name+' · '+(owned||full?end.textContent:'Buy for '+price+' gold'+(cost?'  ·  '+cost:'')))
    }
  }

  return {shop,inspect}
}
