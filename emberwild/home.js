'use strict';
// Interior coordinates are art pixels, independent of screen size or camera.
// The cutaway, walking bounds and nearby actions all use the same floor plan.
const lodgePlan=(()=>{
  const loft=112,hall=224,ladder=380,left=18,right=462;
  const layout=[
    ['dawnWindow',48,loft],['mirror',117,loft,'mirror',22],
    ['nightstand',164,loft],['bed',216,loft],['books',281,loft],
    ['loftWindow',333,loft],['study',436,loft],
    ['door',40,hall,'door',23],['hearth',107,hall],
    ['provisions',174,hall],['table',238,hall],['chair',302,hall],
    ['sword',174,hall,'rack',31,0],['spear',238,hall,'rack',31,1],
    ['greatsword',302,hall,'rack',31,2],['banner',348,hall],['bench',436,hall]
  ];
  const furnish=([kind,x,y,action,radius,slot])=>({kind,x,y,action,radius,slot});
  function create(){
    return {items:layout.map(furnish),started:false,x:151,y:loft,floor:loft,vx:0,vy:0,face:1,phase:0,
      climbing:false,stride:0}
  }
  // Rebuild only on a change of footprint or furnishings. The actual keeper
  // survives each repair, including whether they have taken down the sword.
  function arrange(g){
    const p=g.lodge,town=g.campaign?.town;
    if(!p||!town)return;
    const level=town.house||0;
    if(p.level===level)return;
    p.level=level;p.single=level<5;
    p.width=level<2?288:level===2?364:level<5?456:480;
    const plan=p.single?[
      ['door',40,hall,'door',23],['mirror',117,hall,'mirror',22],
      ['provisions',159,hall],['bed',216,hall],['nightstand',265,hall],
      ['sword',169,hall,'rack',30,0]
    ]:layout;
    if(!level)plan.push(['books',78,hall]); // Pail under a split shingle
    if(p.single&&level>=2)plan.push(['hearth',319,hall]);
    if(p.single&&level>=3)plan.push(['table',387,hall],['chair',441,hall]);
    p.items=plan.map(furnish).filter(o=>o.action!=='rack'||(g.equipped===-1&&o.slot===0));
    if(p.single){
      stop(p);p.x=clamp(p.x,left,p.width-left);p.y=p.floor=hall
    }
  }
  // After the keeper claims one weapon, retire all three interaction zones.
  // Keep any other furnishings (and their individual positions) intact.
  function settleHall(p){
    p.items=p.items.filter(item=>item.action!=='rack')
  }
  function stop(p){
    p.vx=p.vy=p.stride=0;p.phase=0;p.climbing=false
  }
  function enter(p){
    const door=p.items.find(o=>o.action==='door');
    stop(p);p.x=door.x;p.y=p.floor=door.y;p.face=1
  }
  function atLadder(p){return !p.single&&abs(p.x-ladder)<=18}
  function edge(p){return p.single?p.width-left:right}
  function near(p){
    if(p.climbing||p.y!==p.floor)return null;
    let found=null,dist=Infinity;
    for(const o of p.items){
      if(!o.action||o.y!==p.floor)continue;
      const d=abs(o.x-p.x);
      if(d<=o.radius&&d<dist){found=o;dist=d}
    }
    return found
  }
  function step(p,dt,dx,dy,fast,jump,emit){
    let travel=0;
    const onFloor=p.y===p.floor&&!p.climbing;
    const goingUp=dy<0&&p.floor===hall,goingDown=dy>0&&p.floor===loft;
    if(p.climbing||onFloor&&atLadder(p)&&(goingUp||goingDown)){
      p.vx=p.vy=0;
      // Ease into the rails instead of teleporting sideways on the first rung.
      p.x+=clamp(ladder-p.x,-dt*170,dt*170);
      if(p.x===ladder&&dy){
        const last=p.y;
        p.y=clamp(p.y+dy*dt*(fast?119:84),loft,hall);
        travel=abs(p.y-last);
        p.climbing=p.y>loft&&p.y<hall;
        if(!p.climbing){p.floor=p.y;p.phase=0;p.face=-1}
      }
    }else{
      if(jump&&onFloor){p.vy=-238;emit('floorStep')}
      const speed=fast?174:102;
      const v=dx*speed,accel=(dx?1230:2200)*dt;
      p.vx+=clamp(v-p.vx,-accel,accel);
      const last=p.x;
      p.x=clamp(p.x+p.vx*dt,left,edge(p));
      if(p.x===left||p.x===edge(p))p.vx=0;
      if(dx)p.face=dx;
      if(p.y<p.floor||p.vy){
        p.vy+=775*dt;
        p.y+=p.vy*dt;
        if(p.y>=p.floor){p.y=p.floor;p.vy=0;p.stride=0;emit('floorStep')}
      }else{
        travel=abs(p.x-last);p.phase=(p.phase+tau*travel/(fast?48:29))%tau
      }
    }
    p.stride+=travel;
    const interval=p.climbing?16:fast?24:15;
    if(p.stride>=interval){p.stride%=interval;emit('floorStep')}
  }
  return {loft,hall,ladder,left,right,create,arrange,enter,near,atLadder,edge,step,stop,settleHall}
})();
