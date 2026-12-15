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
  const g=run.state,s=g.passage,r=g.realm,api=run.claims.world.passage;
  const [left,right]=open(run,'Cabin workshop','carpentry');
  const purse=stage.firstElementChild.children[1],floor=el('div','cabinSample cabinFloor');
  const list=el('div','blueprints'),item=el('div','cabinItem'),status=el('p','craftStatus');
  const controls=el('div','cabinArrows'),actions=el('div','cabinActions');
  const here=id=>r.furniture.find(v=>v.id===id);
  const width=id=>cabinPlans[id-1][3],step=cabinBounds.step;
  const live=()=>g.mode==='carpentry'&&g.passage===s&&cabinMenu.key===key;
  let p,drag=null,stamp='';
  const put=btn('',commit,'textAction'),stow=btn('Store piece',()=>{
    if(live()&&!drag&&api.store(p.id))aim(p.id,p.x,'Stored aboard')
  },'vLink');
  floor.tabIndex=0;floor.setAttribute('role','group');
  floor.setAttribute('aria-label','Cabin floor. Left and right to move, Enter to place.');
  status.setAttribute('aria-live','polite');
  function nudge(dir){
    if(!live()||drag)return;
    aim(p.id,p.x+step*dir);
    floor.focus({preventScroll:true})
  }
  const fit=btn('Find space',()=>{
    if(!live()||drag)return;
    const x=api.fit(p.id,cabinBounds.left);
    if(x==null)status.textContent='Store a piece to make space.';
    else aim(p.id,x)
  },'vLink');
  for(const d of [-1,1]){
    const b=btn(d<0?'←':'→',()=>nudge(d),'vLink');
    b.setAttribute('aria-label',d<0?'Nudge left':'Nudge right');
    if(d>0)controls.append(fit);
    controls.append(b)
  }
  left.append(floor,controls,status);
  actions.append(put,stow);
  right.append(list,item,actions);
  const buttons=cabinPlans.map(([name],i)=>{
    const id=i+1,b=btn('',()=>choose(id),'plan');
    const pic=sheet(42,48);cabinArt.piece(pic,id,21,46,1);
    b.append(pic.canvas,el('span','',name));
    list.append(b);return b
  });
  function choose(id){
    if(!live()||drag)return;
    aim(id,here(id)?.x??api.fit(id,p.x)??p.x);
    floor.focus({preventScroll:true})
  }
  function aim(id,x,message=''){
    p=api.preview(id,x);
    s.design=id;s.placeX=p.x;
    const current=here(id),same=current?.x===p.x;
    const state=[id,r.made,!!current,api.timber()].join('/');
    if(stamp!==state){
      stamp=state;
      const [name,cost,note]=cabinPlans[id-1];
      purse.textContent=api.timber()+' wood'+(r.offcuts?'  ·  '+r.offcuts+' reclaimed':'');
      buttons.forEach((b,i)=>{
        const owned=!!(r.made&2<<i),plan=cabinPlans[i];
        const state=owned?here(i+1)?'Placed':'Stored':plan[1]+' wood';
        b.setAttribute('aria-pressed',String(i+1===id));
        b.setAttribute('data-owned',String(owned));
        b.dataset.stock=state;
        b.setAttribute('aria-label',plan[0]+' · '+state)
      });
      item.replaceChildren(el('p','seaLord',name+'  ·  '+(p.owned?'Owned':cost+' wood')),el('p','seaFine',note));
      stow.hidden=!current
    }
    put.textContent=same?'Placed':!p.owned?'Craft & place':current?'Move':'Place';
    put.disabled=!p.ok;
    const label=message||(same?'Drag a piece or choose another.':p.reason||'Drag or tap the floor to position.');
    if(status.textContent!==label)status.textContent=label;
    status.classList.toggle('bad',!message&&!same&&!p.ok)
  }
  function commit(){
    if(!live()||drag||!p.ok)return;
    const {id,x}=p;
    if(api.place(id,x))aim(id,x,'Placed '+cabinPlans[id-1][0]);
    else aim(id,x)
  }
  function position(e){
    const box=floor.getBoundingClientRect();
    return [(e.clientX-box.left)*268/box.width-90,(e.clientY-box.top)*145/box.height]
  }
  floor.onpointerdown=e=>{
    if(!live()||drag||e.button!==0||e.isPrimary===false)return;
    const [x,y]=position(e);
    if(x<cabinBounds.left-5||x>cabinBounds.right+5)return;
    const hit=y>55&&y<125&&r.furniture.find(v=>abs(v.x-x)<=width(v.id)/2);
    drag={pointer:e.pointerId,id:p.id,x:p.x,offset:hit?x-hit.x:0};
    floor.setPointerCapture(e.pointerId);floor.focus({preventScroll:true});
    aim(hit?hit.id:p.id,hit?hit.x:x)
  };
  floor.onpointermove=e=>{
    if(!live()||drag?.pointer!==e.pointerId)return;
    // Let preview snap the raw coordinate exactly as it will on release.
    const x=position(e)[0]-drag.offset;
    if(drag.last!==x){drag.last=x;aim(p.id,x)}
  };
  function cancel(){
    if(!drag)return;
    const {id,x}=drag;drag=null;aim(id,x)
  }
  floor.onpointercancel=floor.onlostpointercapture=e=>{
    if(live()&&drag?.pointer===e.pointerId)cancel()
  };
  floor.onpointerup=e=>{
    if(!live()||drag?.pointer!==e.pointerId)return;
    const [x,y]=position(e);
    if(x< -90||x>178||y<0||y>145){cancel();return}
    const offset=drag.offset;
    drag=null;aim(p.id,x-offset);
    if(p.owned&&p.ok)commit()
  };
  function key(e){
    if(!live())return false;
    if(e.code==='Escape'&&drag){cancel();return true}
    if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
      nudge(e.code==='ArrowLeft'?-1:1);return true
    }
    if(e.code==='Enter'&&(e.target===floor||e.target===document.body)){
      if(!e.repeat)commit();return true
    }
    return false
  }
  cabinMenu.key=key;
  aim(s.design,s.placeX);
  const sample={...s,cam:60};
  const still=(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)')).matches;
  illustrate(floor,268,145,(z,t)=>{
    const same=here(p.id)?.x===p.x;
    sample.furniture=p.furniture;sample.ghost=same?0:p.id;sample.blocked=!p.ok&&!same;
    sample.t=s.t+(still?0:t);
    z.save();z.translate(-116,-102);cabinArt.draw(z,532,300,sample);z.restore();
    // The floor scale is in the same coordinates as the placement cursor.
    // Mark both edges of the proposed piece, even when a post blocks it.
    const color=same?'#ffce87':p.ok?'#86ffda':'#ff7770';
    const x=90+p.x,w=width(p.id),y=55+(still?0:round(2*sin(t*3)));
    const first=90+cabinBounds.left,last=90+cabinBounds.right;
    rect(z,'#091520d9',first-3,124,last-first+7,12);
    rect(z,'#ca9159',first,125,last-first+1);
    for(let u=first;u<=last;u+=4){
      const inPiece=abs(u-x)<=w/2;
      rect(z,inPiece?color:'#b68e58',u,126,1,(u-first)%16?3:6)
    }
    rect(z,color,x-w/2,125,w+1,2);
    for(const d of [-1,1])rect(z,color,x+d*w/2,125,1,8);
    for(let i=0;i<4;i++)rect(z,color,x-3+i,y+i,7-2*i,1);
    rect(z,'#140e22',x-w/2-1,114,w+2,4);
    rect(z,color,x-w/2,115,w,2);
    for(const d of [-1,1])rect(z,color,x+d*w/2-1,111,2,6);
    seaArt.rule(z,268,145)
  });
  floor.focus({preventScroll:true})
}
