'use strict';
// Three stretches of the same western forest. Each west edge meets the
// next map at its eastern height. Walking east always leads home.
const woodland=(()=>{
  const west=-1500,east=0,gate=-124,home=-22,next=-1470;
  const left=-905,right=-755;
  const fields=[
    [[-1500,34],[-1392,20],[-1322,26],[-1272,26],[-1140,3],[-1072,16],[-1005,16],
     [-905,0],[-829,-11],[-755,0],[-706,9],[-659,9],[-532,36],[-399,7],[-302,18],
     [-272,20],[-230,20],[-138,3],[-81,0],[0,0]],
    [[-1500,17],[-1430,17],[-1315,6],[-1216,27],[-1173,27],[-1090,43],[-996,28],
     [-905,0],[-835,-14],[-755,0],[-648,35],[-599,35],[-513,10],[-430,8],
     [-328,41],[-276,41],[-180,17],[-74,34],[0,34]],
    // Leave a broad level fighting ring beyond Crownwood's last pool.
    [[-1500,24],[-1430,11],[-1052,11],[-994,15],[-905,0],[-824,-9],[-755,0],
     [-699,13],[-651,13],[-546,37],[-493,31],[-447,31],[-346,7],[-292,12],
     [-225,27],[-178,27],[-80,17],[0,17]]
  ].map(rises=>{
    const heights=new Float32Array(east-west+1);
    for(let i=1;i<rises.length;i++){
      const [a,start]=rises[i-1],[b,end]=rises[i];
      for(let x=a;x<=b;x++){
        const p=(x-a)/(b-a);
        heights[x-west]=start+(end-start)*p*p*(3-2*p)
      }
    }
    return heights
  });
  function at(x,g){
    const heights=fields[g?.grove||0];
    const v=clamp(x-west,0,east-west),i=floor(v),h=heights[i];
    return v===i?h:h+(heights[i+1]-h)*(v-i)
  }
  const groves=[[-252,-684,-1295],[-302,-622,-1195],[-201,-469,-675]].map((xs,grove)=>
    xs.map((x,i)=>({x,i,id:1<<i,grove,hits:[1,3,4][grove],slot:grove?(grove-1)*3+i:i})));
  const trees=g=>groves[g.grove||0],wood=groves[0];
  const names=['Whispering Woods','Highroot Grove','Crownwood'];
  const trail=(x,grove)=>({kind:'trail',x,text:names[grove]||'Sanctuary',grove});
  const entry=trail(gate,0),exits=names.map((_,i)=>trail(home,i-1));
  const paths=[trail(next,1),trail(next,2)];
  const open=g=>!!g.campaign?.stage&&!g.drop&&!g.floor&&!g.mine;
  function door(g,x){
    if(!open(g))return null;
    if(!g.woods)return abs(x-gate)<=21?entry:null;
    const grove=g.grove||0,town=g.campaign.town;
    if(abs(x-home)<=29)return exits[grove];
    if(abs(x-next)<=32&&(grove===0?town?.chime:grove===1&&town?.bridge&&town.quest!=='kingOffer'))return paths[grove];
    return null
  }
  function available(s,p){
    if(s.town)return s.stage>0&&!(p.grove?s.town.regrow:s.regrow)[p.slot];
    if(s.stage===1)return !(s.wood&p.id);
    return s.stage>=3&&!s.regrow?.[p.i]
  }
  function damage(s,p){
    if(!available(s,p))return p.hits;
    return p.grove?s.town.treeHits[p.slot]:0
  }
  function nearest(g){
    let closest;
    for(const p of trees(g)){
      if(available(g.campaign,p)&&(!closest||abs(p.x-g.x)<abs(closest.x-g.x)))closest=p
    }
    return closest
  }
  function goal(g){
    const s=g.campaign,n=(s.wood&1)+((s.wood>>1)&1)+((s.wood>>2)&1);
    if(!g.woods)return {text:'Enter the Whispering Woods',x:gate};
    const trunk=nearest(g);
    if(s.town)return trunk?{text:names[g.grove||0],x:trunk.x}:{text:exits[g.grove||0].text,x:home};
    if(s.stage===1)return {text:'Cut fallen wood  '+n+' / 3',x:trunk.x};
    if(s.stage===2)return {text:'Bring the wood home',x:home};
    return trunk?{text:'Whispering Woods',x:g.x}:{text:'Return to Sanctuary',x:home}
  }
  // Award wood at impact. The loose twig only follows the keeper for the
  // pickup animation, so a fall, a gate crossing or a reload cannot lose it.
  const pickupTime=1.2;
  function step(g,dt,emit){
    if(!g.woods&&g.nests)mosslings.elapse(g,dt);
    const clocks=g.campaign.regrow;
    if(clocks)for(let k=0;k<3;k++)clocks[k]=Math.max(0,clocks[k]-dt);
    const tall=g.campaign.town?.regrow;
    if(tall)for(let k=0;k<tall.length;k++)if(tall[k])tall[k]=Math.max(0,tall[k]-dt);
    if(g.chop&&(g.chop.age+=dt)>=1.4)delete g.chop;
    if(g.splinters&&(g.splinters.age+=dt)>=pickupTime){
      delete g.splinters;
      emit?.('sound','harvest')
    }
  }
  // The same swing can be active for several frames. Mark it on contact
  // and save each notch so a return trip can finish a half-cut tree.
  function strike(g,a,zones,emit,progress){
    if(g.lift>24||a.cutWood)return;
    const p=nearest(g);
    if(!p)return;
    const d=(p.x-g.x)*a.dir;
    if(!zones.some(z=>d>=-z.back-10&&d<=z.front+10))return;
    const s=g.campaign;
    a.cutWood=true;
    let message;
    if(s.town){
      const q=s.town;
      const firstCut=p.grove===1&&!(q.felled&p.id);
      if(q.sticks>=999&&!firstCut){emit('message','Stick bundle full',2);return}
      const hits=p.hits,taken=damage(s,p)+1;
      g.chop={x:p.x,grove:p.grove,dir:a.dir,age:0,hits,damage:taken};
      if(taken<hits){
        q.treeHits[p.slot]=taken;
        emit('sound','woodSnap',p.x-g.x);
        progress();return
      }
      if(p.grove){
        q.regrow[p.slot]=150;q.treeHits[p.slot]=0;
        if(p.grove===1)q.felled|=p.id
      }else s.regrow[p.i]=90;
      const count=Math.min(p.grove?3:1,999-q.sticks);
      q.sticks+=count;
      message=count?'+'+count+(count>1?' sticks':' stick'):'Tree felled  ·  Stick bundle full'
    }else if(s.stage===1){
      s.wood|=p.id;
      if(s.wood===7){
        s.stage=2;message='Enough for the furnace. Take the east path home.'
      }else message='Dry wood gathered'
    }else{
      if(g.realm.wood>=1e9)return;
      s.regrow??=[0,0,0];
      s.regrow[p.i]=90;
      g.realm.wood++;message='+1 wood for Sanctuary'
    }
    g.splinters={x:p.x,age:0,dir:a.dir};
    emit('sound','woodSnap',p.x-g.x);
    emit('harvest',p.x,0);emit('message',message,2);
    progress()
  }
  return {west,east,left,right,gate,home,next,names,at,wood,trees,open,door,goal,step,strike,nearest,available,damage,pickupTime}
})();
