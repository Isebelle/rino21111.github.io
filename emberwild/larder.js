'use strict';
// Sanctuary can only spend what is out on its shelves. These two little
// reserves travel with the keeper's history, outside the voyage manifest.
const larder=(()=>{
  const limit=6,max=1e9;
  function stock(g){
    if(g.mode==='larder'&&g.campaign?.stage>=3&&!g.drop&&!g.floor&&!g.woods&&!g.mine)
      return g.campaign.mine
  }
  // Check the actual balances again when a button is pressed. One successful
  // action is one save, even when a recipe changes two different stores.
  function actions(g){
    const s=stock(g),r=g.realm,items=[];
    if(!s)return items;
    for(const key of ['wood','food']){
      items.push(
        {verb:'store-'+key,label:'Store',ready:r[key]>0&&s[key]<limit,
          act:()=>{r[key]--;s[key]++;return 'Stored 1 '+key+'.'}},
        {verb:'take-'+key,label:'Take',ready:s[key]>0&&r[key]<max,
          act:()=>{s[key]--;r[key]++;return 'Returned 1 '+key+' to Sanctuary.'}}
      )
    }
    const spend=key=>{(s[key]?s:r)[key]--};
    items.push({verb:'cook',label:'Cook a meal',cost:'1 food',gain:'Full health',
      ready:g.health<g.max&&s.food+r.food>0,
      act:()=>{spend('food');g.health=g.max;return 'A hot meal restored your health.'}});
    const q=g.campaign.town;
    if(q?.built)items.push({verb:'bundle',label:'Bundle sticks',cost:'2 sticks',gain:'1 wood',
      ready:q.sticks>=2&&r.wood<max,
      act:()=>{q.sticks-=2;r.wood++;return 'Bundled firewood for Sanctuary.'}});
    if(s.mended){
      const heat=s.cleared?3:2;
      items.push(
        {verb:'stoke',label:'Stoke the fire',cost:'1 wood',gain:heat+' embers',
          ready:s.wood+r.wood>0&&r.embers<=max-heat,
          act:()=>{spend('wood');r.embers+=heat;return 'The fire catches.  +'+heat+' embers.'}},
        {verb:'trade',label:'Trade with Nell',cost:'1 iron',gain:'2 food',
          ready:s.iron>0&&r.food<=max-2,
          act:()=>{s.iron--;r.food+=2;return 'Nell left 2 food in the village stores.'}}
      )
    }
    return items
  }
  function use(run,verb){
    const a=actions(run.state).find(item=>item.verb===verb);
    if(!a?.ready)return false;
    const note=a.act();
    run.storeChanged();
    return note
  }
  // Oak slats, old iron straps and a green cloth tucked under the lid.
  function draw(c,x,y,t,g,near){
    const s=g.campaign?.mine;
    if(!s||g.campaign.stage<3)return;
    const ink='#191524',shadow='#3c2431',oak='#8c4939',cedar='#bd6c45',warm='#eea955',
      slate='#424252',steel='#858486',shine='#f6d290',teal='#2e7366';
    c.save();c.translate(x,y);
    oval(c,'#170d20ac',-1,-1,25,3);
    rect(c,ink,-21,-18,42,17);
    for(let i=0;i<3;i++){
      const top=-15+i*5;
      rect(c,i===2?'#62343a':oak,-20,top,40,4);
      rect(c,i===2?oak:cedar,-20,top,36,1);
      rect(c,shadow,-11+i*3,top+2,3+i*2);
      rect(c,shadow,8-i,top+1,4)
    }
    for(const u of [-19,13]){
      rect(c,ink,u,-4,6,4);rect(c,slate,u+1,-3,4,2);
      rect(c,steel,u+1,-3,3)
    }
    rect(c,ink,-22,-23,44,8);rect(c,ink,-20,-25,40,2);
    rect(c,oak,-21,-22,42,6);rect(c,cedar,-19,-24,38,5);
    rect(c,warm,-18,-24,31);rect(c,shadow,-21,-19,42);
    rect(c,cedar,-21,-18,41);rect(c,warm,-20,-18,14);
    for(const u of [-17,12]){
      rect(c,ink,u,-24,5,21);
      rect(c,slate,u+1,-23,3,19);rect(c,steel,u+1,-23,1,6);
      for(const v of [-22,-17,-13,-6])rect(c,v===-22?shine:steel,u+2,v)
    }
    rect(c,'#19353c',4,-16,7,8);rect(c,teal,5,-16,5,7);
    rect(c,'#64b494',6,-16,1,7);
    rect(c,'#a0ddb2',5,-11,5);rect(c,teal,5,-9,1,2);rect(c,teal,8,-9,2,2);
    rect(c,ink,-4,-18,8,10);rect(c,cedar,-3,-17,6,8);
    rect(c,warm,-3,-17,5,7);rect(c,shine,-3,-17,5);
    rect(c,shadow,-1,-15,2,2);rect(c,shadow,0,-13,1,2);
    // Six pegs for each reserve, visible even when the lid is closed.
    for(let i=0;i<limit;i++){
      rect(c,i<s.wood?warm:shadow,-12+i*2,-4);
      rect(c,i<s.food?'#98d4a6':shadow,1+i*2,-4)
    }
    if(near){
      const p=globalThis.gameAccess?.motion?.matches?1:.8+.2*sin(t*3);
      glow(c,0,-15,25,'#ffb052',.32*p,19);
      speck(c,-2,-17,2*p,'#fff7bf')
    }
    c.restore()
  }
  function elem(tag,style,text){
    const el=document.createElement(tag);el.className=style;
    if(text!=null)el.textContent=text;
    return el
  }
  function glyph(kind){
    const z=sheet(16,16),c=z.canvas;
    c.setAttribute('aria-hidden','true');
    if(kind==='heart')icon(c,kind);
    else if(kind==='iron'){
      poly(z,'#161627',[0,9,5,3,13,3,16,9,10,14,1,14]);
      poly(z,'#8d9caa',[1,9,6,4,12,4,10,9]);
      poly(z,'#5d6277',[10,9,13,5,15,9,10,13]);
      rect(z,'#444153',2,10,8,3);
      line(z,'#d9eacb',2,9,6,5);rect(z,'#c9d3ca',4,8,5);
      rect(z,'#ad7959',3,10,3);rect(z,'#e2a865',6,11)
    }else raidProps.icon(z,kind);
    return c
  }
  function show(run){
    const g=run.state,s=stock(g);
    if(!s)return false;
    const overlay=$('overlay'),panel=$('panel'),r=g.realm;
    const header=elem('div','panelTop'),title=elem('h2','','Lodge chest');
    title.id='panelTitle';
    const close=elem('button','dismiss','x');
    close.type='button';close.setAttribute('aria-label','Close chest');
    const active=()=>panel.firstElementChild===header&&stock(g)===s;
    close.onclick=()=>{if(active())run.close()};
    const picture=sheet(54,32);picture.canvas.setAttribute('aria-hidden','true');
    header.append(picture.canvas,title,close);
    const note=elem('p','chestNote','Food and wood in this chest stay safe during raids and voyages.');
    const balances=elem('div','chestBalances'),updates=[];
    function balance(kind,value){
      const group=elem('span',''),count=elem('span','');
      group.append(glyph(kind),count);balances.append(group);
      updates.push(()=>{count.textContent=value()})
    }
    balance('heart',()=>g.health+' / '+g.max);
    balance('embers',()=>r.embers+' embers');
    balance('iron',()=>s.iron+' iron');
    if(g.campaign.town?.built)balance('wood',()=>g.campaign.town.sticks+' sticks');
    const rows=elem('div','chestStores'),buttons=new Map();
    const status=elem('p','chestMessage');
    status.setAttribute('role','status');
    const current=actions(g);
    function button(a,resource){
      const b=elem('button',resource?'chestMove':'chestRecipe',a.label);
      b.type='button';
      if(resource)b.setAttribute('aria-label',a.label+' 1 '+resource);
      else b.append(elem('span','chestCost',a.cost),elem('span','chestGain',a.gain));
      buttons.set(a.verb,b);
      b.onclick=()=>{
        if(!active()||b.disabled)return;
        const result=use(run,a.verb);
        if(result)status.textContent=result;
        refresh();
        if(b.disabled)close.focus({preventScroll:true})
      };
      return b
    }
    const heading=elem('div','chestRow chestHead');
    for(const label of ['Goods','Home','Chest','Move one'])heading.append(elem('span','',label));
    rows.append(heading);
    for(const key of ['wood','food']){
      const row=elem('div','chestRow'),name=elem('span','chestName');
      name.append(glyph(key),key==='wood'?'Wood':'Food');
      const home=elem('span','chestHome'),saved=elem('span','chestSaved');
      const moves=elem('div','chestMoves');
      for(const a of current)if(a.verb.endsWith('-'+key))moves.append(button(a,key));
      row.append(name,home,saved,moves);
      rows.append(row);
      updates.push(()=>{home.textContent=r[key];saved.textContent=s[key]+' / '+limit})
    }
    const craft=elem('div','chestCraft');
    for(const a of current)if(a.cost)craft.append(button(a));
    const detail=elem('p','chestDetail','Cooking'+(s.mended?' and stoking draw':' draws')+' from the chest first, then from home.');
    function refresh(){
      picture.clearRect(0,0,54,32);draw(picture,27,29,0,g,true);
      for(const update of updates)update();
      for(const a of actions(g))buttons.get(a.verb).disabled=!a.ready
    }
    refresh();
    overlay.dataset.screen='larder';overlay.dataset.shop='';
    overlay.setAttribute('aria-labelledby','panelTitle');
    $('simple').hidden=true;panel.className='larder';
    panel.replaceChildren(header,note,rows,balances,craft,detail,status);
    overlay.hidden=panel.hidden=false;
    close.focus({preventScroll:true});
    return true
  }
  return {draw,show,use}
})();
