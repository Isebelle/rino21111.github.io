'use strict';
// These rooms have their own player coordinates. The expedition underneath
// them stays frozen, including its camera, enemies and any defense deadline.
const cabinPlans=[
  ['Velvet chair',2,'Sit by the porthole and watch the clouds.'],
  ['Sun fern',2,'A sprig from the Sanctuary, warm even at night.'],
  ['Moonfish tank',5,'A little piece of the sea before it fell.'],
  ['Gramophone',4,'A brass horn and a single well-worn record.'],
  ['Bookcase',4,'A home for the journals of lost keepers.'],
  ['Tea table',3,'Two cups, in case someone comes aboard.'],
  ['Birdcage',3,'A songbird who knows the way home.'],
  ['Pendulum clock',5,'It keeps time even when the sky stands still.']
].map((plan,i)=>[...plan,[36,28,28,24,28,24,20,20][i]]);
const roomNames=['Blacksmith','Armory','General Store','Cinder furnace','Sky dock'];
const roomDetails=[
  ['Inspect the anvil','The iron still glows where the smith struck it.'],
  ['Inspect the plume','Each feather marks a watchman who never came home.'],
  ['Pet the cat','The shop cat rolls over and offers one more paw.'],
  ['Listen to the flame','A whole town breathing, just beneath the crackle.'],
  ['Look through the glass','Beyond the clouds, islands flicker like candles.']
];
const cabinBounds={left:-44,right:164,step:2};
function createPassage(g,{emit,msg,progress,mode,modal,chart,signalRaid}){
  const r=g.realm;
  const known=id=>!g.campaign||typeof campaign==='undefined'||campaign.has(g,id);
  r.furniture=[];r.made=0;r.offcuts=2;
  g.passage=null;
  let arrive=null;
  function restore(old){
    if(!old)return;
    if(Number.isInteger(old.offcuts))r.offcuts=clamp(old.offcuts,0,2);
    if(Number.isInteger(old.made))r.made=old.made&510;
    if(Array.isArray(old.furniture)){
      // Translate older slot-based saves to floor coordinates without charging again.
      const items=old.furniture.slice(0,8);
      r.furniture.length=0;
      items.forEach((p,i)=>{
        const id=typeof p==='number'?p:p?.id,x=typeof p==='number'&&i<5?40*i-20:p?.x;
        if(valid(id)&&Number.isInteger(x)&&snap(id,x)===x&&(r.made&1<<id)&&
          !r.furniture.some(o=>o.id===id)&&!block(id,x))r.furniture.push({id,x})
      })
    }
  }
  function open(kind,x,details){
    if(g.mounted){g.mounted=false;g.horseX=g.x-36}
    g.passage={kind,x,t:0,k:0,cam:0,v:0,phase:0,lift:0,vy:0,step:0,facing:1,sitting:false,
      furniture:r.furniture,placeX:0,design:1,...details};
    mode('passage');emit('sound',kind==='room'?'door':'takeoff');return true
  }
  function room(id){
    if(g.mode!=='play'||g.floor||!roomNames[id]||id<3&&!(g.haven.restored&1<<id))return false;
    if(id===4&&!known('map')&&!(g.campaign?.town&&g.campaign.flight===2))return false;
    return open('room',-87,{id})
  }
  function board(site,home,duration,land){
    arrive=land;
    return open('deck',0,{site,home,duration,firstFlight:!home&&site===1&&g.campaign?.flight===3})
  }
  function land(){
    if(!arrive||g.mode!=='passage'||!g.passage?.site)return false;
    if(g.passage.signalAt!=null)signalRaid(true);
    const touchdown=arrive;
    const crossing=g.passage;
    arrive=null;g.passage=null;touchdown(crossing);return true
  }
  function leave(){
    if(g.mode!=='passage'||g.passage?.kind!=='room')return false;
    g.passage=null;g.shop=-1;mode('play');emit('sound','door');return true
  }
  function near(){
    const s=g.passage;
    if(!s||g.mode!=='passage'||s.lift>0)return null;
    const hit=(x,text,kind,n)=>({x,text,kind,n});
    const by=(x,d=22)=>abs(s.x-x)<=d;
    if(s.sitting)return hit(s.x,'Stand up','stand');
    if(s.kind==='deck'){
      if(s.firstFlight&&!s.answered&&by(132,25))return hit(132,'Answer the light','signal');
      if(by(-74))return hit(-74,'Enter cabin','cabin');
      if(by(75))return hit(75,'Sit on deck','sit')
    }else if(s.kind==='room'){
      if(by(-112,23))return hit(-112,'Outside','exit');
      if(s.id===4&&g.campaign?.town&&by(-24))return hit(-24,'Look through the telescope','observe');
      if(s.id===4&&g.campaign?.town&&g.campaign.flight===2){
        if(by(60,33))return hit(60,'Find a signal at the telescope','uncharted');
        return null
      }
      if(by(-24))return hit(-24,roomDetails[s.id][0],'detail');
      if(s.id===3&&!known('inventory'))return null;
      if(by(60,33))return hit(60,[known('enhance')?'Trade & enhance':'Trade','Browse armor','Trade','Tend the furnace','World map'][s.id],'counter')
    }else{
      if(by(-122))return hit(-122,'Return to deck','deck');
      if(!known('cabin'))return null;
      if(by(-72))return hit(-72,'Furnish the cabin','bench');
      let nearest;
      for(const o of r.furniture)if(by(o.x,half(o.id)+2)&&(!nearest||abs(o.x-s.x)<abs(nearest.x-s.x)))nearest=o;
      if(nearest){
        const {id,x}=nearest;
        if(id===1)return hit(x,'Sit by the window','sit');
        if(id===4)return hit(x,'Play a record','music');
        if(id===7)return hit(x,'Greet the songbird','bird');
        return hit(x,'Rearrange','slot',id)
      }
      if(s.x>=cabinBounds.left)return hit(round(s.x),'Place furniture','slot')
    }
    return null
  }
  function use(){
    const s=g.passage,p=near();
    if(!p)return false;
    switch(p.kind){
      case 'exit':return leave();
      case 'observe':emit('sound','click');return modal('spyglass');
      case 'uncharted':msg('First, use the brass telescope to your left.');return true;
      case 'signal':
        s.answered=true;s.answeredAt=s.t;
        emit('sound','fogReply');
        msg('Two lights answer from the shore.',3);
        return true;
      case 'counter':
        if(s.id===4)return chart();
        if(s.id===3)return modal('hearth');
        g.shop=s.id;return modal('shop');
      case 'detail':emit('sound',['build','click','purr','bell','dawn'][s.id]);msg(roomDetails[s.id][1]);return true;
      case 'cabin':case 'deck':
        s.kind=p.kind;s.v=0;s.facing=1;s.x=s.kind==='deck'?-74:-122;
        emit('sound','door');emit('scene');return true;
      case 'stand':s.sitting=false;return true;
      case 'sit':s.x=p.x;s.sitting=true;s.satAt=s.t;s.v=0;s.facing=1;emit('floorStep');return true;
      case 'music':emit('sound','record');return true;
      case 'bird':emit('sound','songbird');return true;
      case 'bench':case 'slot':{
        const unmade=cabinPlans.findIndex((_,i)=>!(r.made&2<<i))+1;
        const stored=cabinPlans.findIndex((_,i)=>!r.furniture.some(o=>o.id===i+1))+1;
        s.design=p.n||unmade||stored||1;
        s.placeX=r.furniture.find(o=>o.id===s.design)?.x??fit(s.design,p.x)??snap(s.design,p.x);
        return modal('carpentry')
      }
    }
    return false
  }
  function timber(){return r.wood+r.offcuts}
  const valid=id=>Number.isInteger(id)&&id>0&&id<=cabinPlans.length;
  const half=id=>cabinPlans[id-1][3]/2;
  const {left,right,step}=cabinBounds;
  const snap=(id,x)=>clamp(round(x/step)*step,left+half(id),right-half(id));
  const block=(id,x)=>r.furniture.find(o=>o.id!==id&&abs(o.x-x)<half(o.id)+half(id));
  const editing=()=>g.mode==='carpentry'&&g.passage?.kind==='cabin'&&known('cabin');
  function fit(id,near=60){
    if(!valid(id)||!Number.isFinite(near))return null;
    let best=null;
    for(let x=left+half(id);x<=right-half(id);x+=step)
      if(!block(id,x)&&(best===null||abs(x-near)<abs(best-near)))best=x;
    return best
  }
  function preview(id,x){
    if(!valid(id)||!Number.isFinite(x))return {ok:false,reason:'Choose a spot'};
    x=snap(id,x);
    const blocked=block(id,x)?.id||0,owned=!!(r.made&1<<id),cost=owned?0:cabinPlans[id-1][1];
    const same=r.furniture.some(o=>o.id===id&&o.x===x);
    const reason=blocked?'Blocked by '+cabinPlans[blocked-1][0]:same?'Already placed':
      cost>timber()?'Need '+(cost-timber())+' wood':'';
    return {id,x,ok:!reason,reason,blocked,owned,cost,furniture:[...r.furniture.filter(o=>o.id!==id),{id,x}]}
  }
  function place(id,x){
    if(!editing())return false;
    const p=preview(id,x);
    if(!p.ok)return false;
    const use=Math.min(p.cost,r.offcuts);
    r.offcuts-=use;r.wood-=p.cost-use;r.made|=1<<id;
    r.furniture.splice(0,r.furniture.length,...p.furniture);
    emit('sound','build');progress();return true
  }
  function store(id){
    if(!editing())return false;
    const i=r.furniture.findIndex(o=>o.id===id);
    if(i<0)return false;
    r.furniture.splice(i,1);emit('sound','click');progress();return true
  }
  function jump(){
    const s=g.passage;
    if(g.mode!=='passage'||s.lift||s.vy)return false;
    s.sitting=false;s.vy=153;return true
  }
  function tick(dt,dir,fast,width){
    if(g.mode!=='passage')return;
    const s=g.passage;
    s.t+=dt;
    if(s.site){
      s.k=clamp(s.t/s.duration);
      if(s.t+1e-7>=s.duration){land();return}
      if(s.signalAt!=null&&s.t>=s.signalAt){
        s.signalAt=null;signalRaid()
      }
    }
    if(dir){s.sitting=false;s.facing=dir}
    s.v+=clamp((fast?115:72)*dir-s.v,-1340*dt,1340*dt);
    const bound=s.kind==='room'?135:s.kind==='cabin'?146:154,old=s.x;
    s.x=clamp(s.x+s.v*dt,-bound,bound);
    if(s.x===old)s.v=0;
    if(s.vy||s.lift){
      s.vy-=535*dt;s.lift=Math.max(0,s.lift+s.vy*dt);
      if(!s.lift){s.vy=0;emit('floorStep')}
    }else{
      const step=abs(s.x-old)/32;
      s.phase=(s.phase+tau*step)%tau;s.step+=step;
      if(s.step>=.5){emit('floorStep');s.step-=.5}
    }
    const limit=Math.max(0,bound+34-width/2);
    s.cam=lerp(s.cam,clamp(s.x,-limit,limit),1-Math.exp(-dt*12));
    if(abs(s.x-s.cam)>width/2-16)s.cam=s.x
  }
  return {restore,room,board,land,leave,near,use,jump,tick,timber,fit,preview,place,store}
}
