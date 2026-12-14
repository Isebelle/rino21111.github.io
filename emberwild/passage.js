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
];
const roomNames=['Blacksmith','Armory','General Store','Cinder furnace','Sky dock'];
const roomDetails=[
  ['Inspect the anvil','The iron still glows where the smith struck it.'],
  ['Inspect the plume','Each feather marks a watchman who never came home.'],
  ['Pet the cat','The shop cat rolls over and offers one more paw.'],
  ['Listen to the flame','A whole town breathing, just beneath the crackle.'],
  ['Look through the glass','Beyond the clouds, islands flicker like candles.']
];
const cabinSlots=[-20,20,60,100,140];
function createPassage(g,{emit,msg,progress,mode,modal,chart}){
  const r=g.realm;
  r.furniture=[0,0,0,0,0];r.made=0;r.offcuts=2;
  g.passage=null;
  let arrive=null;
  function restore(old){
    if(!old)return;
    if(Number.isInteger(old.offcuts))r.offcuts=clamp(old.offcuts,0,2);
    if(Number.isInteger(old.made))r.made=old.made&510;
    if(Array.isArray(old.furniture)){
      const seen=new Set();
      r.furniture=r.furniture.map((_,i)=>{
        const id=old.furniture[i];
        if(!Number.isInteger(id)||id<1||id>8||!(r.made&(1<<id))||seen.has(id))return 0;
        seen.add(id);return id
      })
    }
  }
  function open(kind,x,details){
    if(g.mounted){g.mounted=false;g.horseX=g.x-36}
    g.passage={kind,x,t:0,k:0,cam:0,v:0,phase:0,lift:0,vy:0,step:0,facing:1,sitting:false,
      furniture:r.furniture,slot:0,design:1,...details};
    mode('passage');emit('sound',kind==='room'?'door':'takeoff');return true
  }
  function room(id){
    if(g.mode!=='play'||g.floor||!roomNames[id]||id<3&&!(g.haven.restored&1<<id))return false;
    return open('room',-87,{id})
  }
  function board(site,home,duration,land){
    arrive=land;
    return open('deck',0,{site,home,duration})
  }
  function land(){
    if(!arrive||g.mode!=='passage'||!g.passage?.site)return false;
    const touchdown=arrive;
    arrive=null;g.passage=null;touchdown();return true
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
      if(by(-74))return hit(-74,'Enter cabin','cabin');
      if(by(75))return hit(75,'Sit on deck','sit')
    }else if(s.kind==='room'){
      if(by(-112,23))return hit(-112,'Outside','exit');
      if(by(-24))return hit(-24,roomDetails[s.id][0],'detail');
      if(by(60,33))return hit(60,['Trade & enhance','Browse armor','Trade','Tend the furnace','World map'][s.id],'counter')
    }else{
      if(by(-122))return hit(-122,'Return to deck','deck');
      if(by(-72))return hit(-72,'Furnish the cabin','bench');
      const i=cabinSlots.findIndex(x=>by(x,18));
      if(i>=0){
        const id=r.furniture[i];
        if(id===1)return hit(cabinSlots[i],'Sit by the window','sit');
        if(id===4)return hit(cabinSlots[i],'Play a record','music');
        if(id===7)return hit(cabinSlots[i],'Greet the songbird','bird');
        return hit(cabinSlots[i],id?'Rearrange':'Place furniture','slot',i)
      }
    }
    return null
  }
  function use(){
    const s=g.passage,p=near();
    if(!p)return false;
    switch(p.kind){
      case 'exit':return leave();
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
        const vacant=r.furniture.indexOf(0);
        s.slot=p.n??(vacant<0?0:vacant);
        const unmade=cabinPlans.findIndex((_,i)=>!(r.made&2<<i));
        s.design=r.furniture[s.slot]||(unmade<0?1:unmade+1);
        return modal('carpentry')
      }
    }
    return false
  }
  function timber(){return r.wood+r.offcuts}
  function arrange(slot,id){
    if(g.mode!=='carpentry'||g.passage?.kind!=='cabin'||!Number.isInteger(slot)||slot<0||slot>=5||
      !Number.isInteger(id)||id<0||id>cabinPlans.length||r.furniture[slot]===id)return false;
    if(id&&!(r.made&1<<id)){
      const cost=cabinPlans[id-1][1];
      if(timber()<cost)return false;
      const reclaimed=Math.min(cost,r.offcuts);
      r.offcuts-=reclaimed;r.wood-=cost-reclaimed;r.made|=1<<id
    }
    // A moved item swaps places with the target. Replaced pieces keep
    // their blueprint flag and can be placed again without spending wood.
    const last=id?r.furniture.indexOf(id):-1;
    if(last>=0)r.furniture[last]=r.furniture[slot];
    r.furniture[slot]=id;emit('sound',id?'build':'click');progress();return true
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
  return {restore,room,board,land,leave,near,use,jump,tick,timber,arrange}
}
