'use strict';
// The west arch opens back onto the Whispering Woods. Earlier keepers
// without a town record retain the old entrance on the pier.
const mine=(()=>{
  const west=0,east=1660,gate=1034,home=23,forest=-1050;
  const ridge=[[0,0],[91,0],[207,13],[264,13],[347,4],[408,6],[510,0],[582,-10],
    [651,0],[718,18],[765,18],[875,0],[977,0],[1092,15],[1140,15],[1220,0],
    [1590,0],[1660,11]];
  const heights=new Float32Array(east+1);
  for(let i=1;i<ridge.length;i++){
    const [a,u]=ridge[i-1],[b,v]=ridge[i];
    for(let x=a;x<=b;x++){
      const q=(x-a)/(b-a);
      heights[x]=u+(v-u)*q*q*(3-2*q)
    }
  }
  function at(x){
    const u=clamp(x,west,east),i=floor(u);
    return u===i?heights[i]:lerp(heights[i],heights[i+1],u-i)
  }
  const doorIn={kind:'mine',x:gate,radius:23,text:'Abandoned Mine'};
  const doorOut={kind:'mine',x:home,text:'Sanctuary'};
  const shaft={...doorIn,x:forest,radius:26};
  const woods={...doorOut,text:'Whispering Woods'};
  const grate={kind:'grate',x:135,radius:29,text:'Mend grate  ·  2 iron'};
  const open=g=>!g.floor&&!g.drop&&!g.mine&&(g.campaign?.town?
    !!g.woods&&!g.grove&&g.campaign.stage>=1&&!['start','sticks','stoneOffer'].includes(g.campaign.town.quest):!g.woods&&g.campaign?.stage>=4);
  const repairing=g=>g.campaign?.stage===4&&g.campaign.mine&&!g.campaign.mine.mended;
  function door(g,x){
    const inland=!!g.campaign?.town;
    if(g.mine)return abs(x-home)<=29?(inland?woods:doorOut):null;
    const p=inland?shaft:doorIn;
    return open(g)&&abs(x-p.x)<=p.radius?p:null
  }
  function task(g){return g.campaign.mine.iron>=2?grate:g.campaign.town?shaft:doorIn}
  const stones=[236,742,1118],berries=[-470,-1158];
  function nearest(g){
    const q=g.campaign.mine;
    let result=null;
    for(let i=0;i<stones.length;i++){
      if(!q.ore[i]&&(!result||abs(stones[i]-g.x)<abs(result.x-g.x)))result={x:stones[i],i}
    }
    return result
  }
  function goal(g){
    const q=g.campaign.mine;
    if(g.campaign.town){
      const seam=g.mine&&nearest(g);
      if(g.mine)return seam?{x:seam.x,text:'Mine stone and iron'}:{x:home,text:'Back to the woods'};
      if(g.woods&&g.grove)return {x:woodland.home,text:'Return to the Whispering Woods'};
      return {x:g.woods?forest:woodland.gate,text:'Enter the mine in the woods'}
    }
    if(!g.mine)return q.iron>=2?{x:grate.x,text:'Mend the furnace grate'}:{x:gate,text:'Enter the mine past the pier'};
    if(repairing(g)){
      if(q.iron>=2)return {x:home,text:'Take the iron home'};
      return {x:nearest(g)?.x??home,text:'Break iron seams  '+q.iron+' / 2'}
    }
    return !q.cleared&&g.x>1160?{x:g.x,text:'Stoneheart'}:
      {x:g.x,text:'Abandoned Mine  ·  '+q.iron+' iron'}
  }
  function strike(g,a,zones,emit,progress){
    if(g.lift>24||a.mined)return;
    const p=nearest(g);
    if(!p)return;
    const d=(p.x-g.x)*a.dir;
    if(!zones.some(z=>d>=-z.back-11&&d<=z.front+11))return;
    a.mined=true;
    const {mine:q,town}=g.campaign;
    if(town){
      // A saturated iron store must never prevent gathering building stone.
      const iron=q.iron<99,stone=Math.min(q.cleared?2:1,999-town.stone);
      if(!iron&&!stone){emit('message','Stone and iron stores full',2);return}
      const split=!!town.rockHits[p.i];
      g.chip={x:p.x,age:0,dir:a.dir,split};
      if(!split){
        town.rockHits[p.i]=1;
        emit('sound','stoneThump',p.x-g.x);
        progress();return
      }
      town.rockHits[p.i]=0;q.ore[p.i]=120;
      if(iron)q.iron++;
      town.stone+=stone;
      emit('sound','oreSplit',p.x-g.x);
      emit('harvest',p.x,0);
      emit('message',stone?'+'+stone+' stone'+(iron?'  ·  +1 iron':''):'+1 iron',2.4);
      progress();return
    }
    if(q.iron>=99){emit('message','Iron stores full',2);return}
    q.ore[p.i]=120;q.iron++;
    emit('sound','oreSplit',p.x-g.x);
    emit('harvest',p.x,0);
    emit('message',repairing(g)&&q.iron===2?'Enough iron. Return west to the furnace.':'+1 iron',2.4);
    progress()
  }
  function spoils(g,emit,progress){
    g.campaign.mine.cleared=true;
    emit('message',g.campaign.town?'Quarry cart east  ·  Double stone from seams':
      'Stoneheart coal  ·  Wood now gives 3 embers at the lodge.',4);
    progress()
  }
  function step(g,dt,emit,progress){
    const q=g.campaign.mine;
    if(g.chip&&(g.chip.age+=dt)>=1.2){
      if(g.chip.split)emit('sound','harvest');
      delete g.chip
    }
    const town=g.campaign.town;
    const free=g.grove===2&&town?.crown;
    for(const timers of [q.ore,q.fruit,town?.fruit||[]]){
      for(let j=0;j<timers.length;j++)if(timers[j])timers[j]=Math.max(0,timers[j]-dt)
    }
    if(!g.woods||g.grove&&!free||g.lift>20||g.realm.food>=1e9)return;
    const bushes=free?foundations.fruitX:berries,timers=free?town.fruit:q.fruit;
    for(let i=0;i<bushes.length;i++){
      const x=bushes[i];
      if(timers[i]||abs(g.x-x)>15)continue;
      const gain=Math.min(free?2:1,1e9-g.realm.food);
      timers[i]=100;g.realm.food+=gain;
      emit('harvest',x,1);emit('sound','click');
      emit('message',(free?'Crownberries':'Berries')+'  ·  +'+gain+' food',1.8);
      progress()
    }
  }
  return {west,east,gate,home,forest,at,open,door,repairing,task,stones,berries,nearest,goal,strike,spoils,step}
})();
