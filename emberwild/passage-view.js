'use strict';
function drawPassage(g,z,w,h){
  const s=g.passage;
  const art=s.kind==='deck'?flightArt:s.kind==='room'?shopRooms:cabinArt;
  // Snap the camera and walking coordinates independently, like the deck,
  // so a slow pan cannot move a still keeper relative to a floorboard.
  const pos=round(w/2-s.cam)+round(s.x),y=round(h*.72);
  z.setTransform(1,0,0,1,0,0);z.save();
  z.imageSmoothingEnabled=false;
  art.draw(z,w,h,s.kind==='room'?{...s,g}:s);
  oval(z,'#1c0e22a0',pos,y,10-s.lift*.12,2);
  drawHero(z,pos,y-round(s.lift),s.t,s.phase,abs(s.v)/115,s.facing,g.look,0,-1,null,
    {v:s.v,vy:s.vy,lift:s.lift,sitting:s.sitting,armor:g.armor,build:g.build});
  art.foreground?.(z,w,h,s);
  z.restore()
}
function cabinMenu(run,{open,el,btn,illustrate,stage}){
  const g=run.state,r=g.realm,s=g.passage,api=run.claims.world.passage;
  const [left,right]=open(run,'Cabin workshop','carpentry');
  const resources=stage.firstElementChild.children[1];
  const places=el('div','cabinPlaces'),options=el('div','blueprints');
  const preview=el('div','cabinSample'),selected=el('div','cabinItem');
  const status=el('span','craftStatus');
  status.setAttribute('aria-live','polite');
  const put=btn('',()=>{if(api.arrange(s.slot,s.design)){status.textContent='Placed '+cabinPlans[s.design-1][0];refresh()}},'textAction');
  const remove=btn('Store piece',()=>{if(api.arrange(s.slot,0)){status.textContent='Stored aboard';refresh()}},'vLink');
  left.append(preview,places,el('p','seaFine','Select a spot in the cabin. Stored pieces can be placed again for free.'));
  right.append(options,selected,put,remove,status);
  const slots=[],items=[];
  for(let i=0;i<cabinSlots.length;i++){
    const b=btn(String(i+1),()=>{s.slot=i;status.textContent='';refresh()},'placeMark');
    places.append(b);slots.push(b)
  }
  for(const [i,plan] of cabinPlans.entries()){
    const id=i+1,b=btn('',()=>{s.design=id;status.textContent='';refresh()},'plan');
    const stamp=sheet(42,48);cabinArt.piece(stamp,id,21,46,1);
    b.append(stamp.canvas,el('span','',plan[0]));items.push(b);options.append(b)
  }
  const sample={...s,cam:60,furniture:[...r.furniture]};
  function refresh(){
    const id=s.design,owned=!!(r.made&1<<id),plan=cabinPlans[id-1],here=r.furniture[s.slot];
    const same=here===id,can=owned||api.timber()>=plan[1];
    const other=r.furniture.indexOf(id);
    resources.replaceChildren(el('span','',api.timber()+' wood'+(r.offcuts?'  ·  '+r.offcuts+' reclaimed':'')));
    slots.forEach((b,i)=>{
      b.setAttribute('aria-pressed',String(s.slot===i));
      b.setAttribute('aria-label','Spot '+(i+1)+'  ·  '+(cabinPlans[r.furniture[i]-1]?.[0]||'Empty'))
    });
    items.forEach((b,i)=>{
      b.setAttribute('aria-pressed',String(i+1===id));
      b.setAttribute('data-owned',String(!!(r.made&2<<i)))
    });
    sample.furniture=[...r.furniture];
    if(other>=0)sample.furniture[other]=here;
    sample.furniture[s.slot]=id;
    selected.replaceChildren(el('span','seaLord',plan[0]+'  ·  '+(owned?'Owned':plan[1]+' wood')),el('p','seaFine',plan[2]));
    put.textContent=same?'Placed':owned?other<0?'Place':here?'Swap':'Move':can?'Craft & place':'Need '+(plan[1]-api.timber())+' wood';
    put.disabled=same||!can;remove.hidden=!here
  }
  refresh();
  illustrate(preview,208,118,(z,t)=>{
    // Crop the actual cabin so editing and playing share one set of coordinates.
    z.save();z.translate(-162,-124);sample.t=s.t+t;
    cabinArt.draw(z,532,300,sample);z.restore();
    const x=24+40*s.slot,y=32+round(2*sin(t*3));
    for(let j=0;j<4;j++)rect(z,'#ffe094',x-3+j,y+j,7-2*j,1);
    rect(z,'#fbc772',x-15,94,31,1)
  })
}
