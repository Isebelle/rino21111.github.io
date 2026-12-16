'use strict';
// The chart and the in-world compass read the same doors and ward state.
// A pin on another level routes the keeper via the nearest usable junction.
const raidAtlas=(()=>{
  const names={roof:'Rooftop ladder',below:'Drain entrance',backstreet:'Street exit',line:'Shield line',
    seal:'Ward standard',alarm:'Watch bell',healer:'Hearth shrine',refuge:'Captive',vault:'Treasury',
    wood:'Timber',mast:'Forward mast',wharf:'Western wharf',
    gate:'Front gate',winch:'Rooftop winch',sluice:'Sluice passage',boss:'Great hall',dock:'Blimp',
    liftCall:'Freight lift',chain:'Release chain',cache:'Pay chest',alcove:'Hidden passage',
    vaultExit:'Chamber exit',resonance:'Resonance',shelter:'Shelter',coffer:'Belfry coffer',summit:'Summit door',
    waylamp:'Waylamp',pour:'Pour lever',cool:'Cooling wheel',peal:'Great bell',ride:'Freight ride',courtDoor:'Courtyard door'};
  const order=['roof','street','below'];
  const hues=['#edbd74','#f8edce','#84d8c2'];
  const pinName=s=>s.kind==='waylamp'&&s.lamp===2?
    ({street:'Street waylamp',roof:'Roof waylamp',below:'Drain waylamp'})[s.lane]:names[s.kind];
  const castingSteps=['pour','cool','peal','courtDoor'];
  const watchNames={pour:'Pouring crew',courtDoor:'Brass guard'};
  const pointName=p=>(p.guard?watchNames:names)[p.kind];
  function castingStep(t){
    const {poured,cooled,rung}=t.foundry.cast;
    return !poured?'pour':!cooled?'cool':!rung?'peal':'courtDoor'
  }
  // Tracking a later objective takes you to the first unfinished operation
  // and advances with the cast. The player's original pin stays selected.
  function castingGoal(t,s){
    const step=castingStep(t);
    if(s.kind==='waylamp'||step==='courtDoor')return s;
    return t.roads.forge.sites.find(p=>p.kind===step)
  }
  function castingPoint(t,s,g){
    const goal=castingGoal(t,s);
    const crew=goal.key&&districts.post(t,goal.key);
    if(!crew||crew.done||crew.skipped)return goal;
    let closest;
    for(const e of crew.actors||[])if(!e.gone&&(!closest||abs(e.x-g.x)<abs(closest.x-g.x)))closest=e;
    return {kind:goal.kind,x:closest?.x??crew.x,y:0,guard:true,radius:36}
  }
  const caption=(t,s)=>t.foundry?districts.zone({...t,lane:s.lane},s.x):s.lane==='street'?'Main street':t.zones[s.lane==='roof'?4:5];
  const target=(t,kind)=>kind==='boss'?{x:t.boss,y:0,lane:'street',kind,id:'boss'}:
    kind==='line'&&t.screen?{x:t.screen.x,y:0,lane:'street',kind,id:'line'}:
    kind==='dock'?{x:t.landing,y:0,lane:'street',kind:t.expedition&&!t.inner?'wharf':'dock',id:'dock'}:t.sites.find(s=>s.id===kind);
  const entrances={street:'gate',roof:'winch',below:'sluice'};
  const keepPin=s=>s.kind==='boss'||['gate','winch','sluice'].includes(s.kind);
  const completed=(t,s)=>s.kind!=='mast'&&(!!t.taken[s.id]||!!t.breach&&['gate','winch','sluice'].includes(s.kind)||
    s.kind==='line'&&t.posts.every(p=>!p.duty||p.done||p.skipped)||
    s.kind==='chain'&&!!t.foundry?.shortcut||s.lane==='vault'&&!!t.foundry?.boon);
  // Resolve the player's pin to the next reachable step. A tracked bundle
  // leads back to the wharf as soon as *any* supplies enter the hold.
  function destination(t,a,s){
    const exp=t.expedition;
    if(!exp||!s||t.inner||t.breach)return s;
    if(!exp.stage&&s.kind==='wood'&&(a.wood||a.food))return target(t,'dock');
    if(!keepPin(s))return s;
    if(!exp.stage)return a.wood||a.food?target(t,'dock'):t.sites.find(p=>p.i===0);
    if(exp.stage===1)return target(t,'mast');
    if(s.kind==='boss')return t.sites.find(p=>p.kind===(entrances[t.lane]||'sluice'));
    return s
  }
  // A crossing preserves world x except at the chamber threshold. No
  // shortest path needs to visit a road twice. Price every simple route
  // once, leaving just the walk to its first junction for each HUD frame.
  function crossings(t,s){
    const turns=[];
    function walk(lane,path,cost,x){
      if(lane===s.lane){
        if(path.length)turns.push({path,cost:cost+abs(x-s.x)});
        return
      }
      for(const node of t.roads[lane].sites){
        if(!node.dest||districts.locked(t,node)||path.some(p=>p.lane===node.dest))continue;
        const arrival=node.dest==='vault'||lane==='vault'?
          t.roads[node.dest].sites.find(p=>p.dest===lane).x:node.x;
        walk(node.dest,[...path,node],cost+(path.length?abs(x-node.x):0)+(t.foundry?40:0),arrival)
      }
    }
    walk(t.lane,[],0,0);
    return turns
  }
  function shortest(turns,x){
    let best,total=Infinity,first=Infinity;
    for(const {path,cost} of turns){
      const leg=abs(path[0].x-x),distance=leg+cost;
      if(distance<total||distance===total&&leg<first){
        best=path;total=distance;first=leg
      }
    }
    return best
  }
  const routes=new WeakMap();
  function via(t,g){
    let route=routes.get(t);
    const shortcut=t.foundry?.shortcut;
    const cargo=t.expedition?.stage===0&&!!(g.drop.raid.wood||g.drop.raid.food);
    if(!route||route.id!==t.track||route.lane!==t.lane||route.shortcut!==shortcut||route.cargo!==cargo||
      route.stage!==t.expedition?.stage||route.breach!==t.breach){
      const s=destination(t,g.drop.raid,target(t,t.track));
      route={id:t.track,lane:t.lane,shortcut,cargo,stage:t.expedition?.stage,breach:t.breach,s,turns:s?crossings(t,s):[]};routes.set(t,route)
    }
    const {s,turns}=route;
    if(!s||completed(t,s)||t.inner&&s.kind!=='boss')return;
    if((s.lane==='spire')!==(t.lane==='spire')||(s.lane==='forge')!==(t.lane==='forge'))return;
    if(t.lane==='forge')return castingPoint(t,s,g);
    // Keep the arrow on the landing throughout a jump, even when the
    // keeper rises past it before coming back down.
    if(t.lane==='spire'&&(!g.vy||!route.step))route.step=towerStep(g,t,s);
    return t.lane===s.lane?s:shortest(turns,g.x)?.[0]
  }
  // Aim for the next landing in the shaft. The coffer is on a spur
  // beside the ninth landing, reached from the shared step below it.
  function towerStep(g,t,goal){
    const {platforms,sites}=t.roads.spire;
    const chest=sites.find(s=>s.kind==='coffer');
    const branch=goal.kind==='coffer',atChest=g.x<chest.x+45&&abs(g.lift-chest.y)<15;
    if(branch&&atChest)return goal;
    const turn=platforms.find(p=>p[1]===chest.y-31);
    const aboard=platforms.some(p=>p[3]==='lift'&&p[1]===g.stand&&abs(p[0]-g.x)<=p[2]/2+2);
    const level=aboard?turn[1]-31:Math.min(g.lift,sites.find(s=>s.kind==='summit').y);
    if(atChest||branch&&level>turn[1]+15){
      const step=platforms.find(p=>p[1]>=turn[1]&&p[1]>=level-45);
      return {x:step[0],y:step[1]}
    }
    if(branch&&level>=turn[1]-12)return goal;
    const next=platforms.find(p=>p[3]!=='lift'&&p[1]>level+12);
    return next?{x:next[0],y:next[1],aboard}:goal
  }
  function bearing(g){
    const a=g.drop.raid,t=a.town;
    if(!t.track||t.inner||a.defeated)return '';
    const next=via(t,g);
    if(!next)return '';
    if(t.lane==='spire'){
      const step=routes.get(t).step,dx=step.x-g.x;
      if(step!==next||abs(next.y-g.lift)>=14){
        const move=step.aboard&&g.lift<step.y-38?'Ride up':step.y<g.lift-13?'Drop':'Jump';
        return names[next.kind]+'  ·  '+move+(abs(dx)<15||move==='Ride up'?'':dx<0?' ←':' →')
      }
    }
    const dx=next.x-g.x,dist=abs(dx),dy=next.y-g.lift;
    const directions=dist>(next.radius??48)?(dx<0?'← ':'')+Math.ceil(dist/10)+' m'+(dx>0?' →':''):
      dy>40&&t.lane==='forge'?'Climb':dy>=14?'Jump':dy<=-14?'Drop':next.guard?'Fight':'Here';
    return pointName(next)+'  ·  '+directions
  }
  function beacon(c,g,cam,time){
    const a=g.drop.raid,t=a.town;
    if(!t.track||a.defeated||t.inner)return;
    const goal=via(t,g);
    if(!goal)return;
    const tower=t.lane==='spire',s=tower?routes.get(t).step:goal;
    if(abs(s.x-cam)>W*.5+10)return;
    const x=round(s.x-cam),y=round((tower&&s!==goal?202:142)-s.y+3*sin(time*3))-(typeof terrain!=='undefined'?round(terrain.at(g,s.x)):0);
    glow(c,x,y,16,'#76ffe5',.7);
    for(let j=0;j<5;j++)rect(c,'#bbfff5',x-4+j,y+j,9-j*2,1)
  }
  // The three roads share a scale. The small chamber west of the channel
  // has its own coordinates and connects to the high doorway by a gold trail.
  const rise=y=>round((y||0)*.23);
  const chamberX=x=>53+round(x*.15);
  function cutaway(z,t,px,Y){
    const f=t.foundry,shade='#100f20',brass='#ffbf61',mint='#92ffe9';
    for(const [i,lane] of order.entries()){
      const y=Y[lane],color=hues[i];
      for(const wall of f.walls){
        if(wall.lane!==lane||wall.open)continue;
        const left=px(wall.x-wall.w/2),w=px(wall.x+wall.w/2)-left,top=y-rise(wall.y);
        rect(z,shade,left-1,top-1,w+2,y-top+4);
        rect(z,wall.release?'#9d5441':'#594159',left,top,w,y-top+2);
        for(let v=top+4;v<y;v+=4){
          rect(z,shade,left,v,w);
          rect(z,shade,left+round(w*((v-top)%8?.34:.66)),v-3,1,3)
        }
        rect(z,color,left,top,w,2);
        rect(z,color,left,top,1,y-top+2);rect(z,color,left+w-1,top,1,y-top+2)
      }
      for(const platform of t.roads[lane].platforms){
        const [x,height,width,tag]=platform;
        const left=px(x-width/2),w=px(x+width/2)-left,top=y-rise(height);
        if(tag==='lift'){
          for(let v=y-rise(platform.max);v<y-rise(platform.min);v+=3)rect(z,mint,px(x),v,1,2)
        }
        rect(z,shade,left-1,top-1,w+2,4);
        rect(z,tag==='lift'?mint:color,left,top,w);
        rect(z,'#ad7862',left+1,top+1,w-2)
      }
      for(const trap of f.hazards){
        if(trap.lane!==lane||trap.phase==='off')continue;
        const left=px(trap.x-trap.w/2),right=px(trap.x+trap.w/2);
        rect(z,'#652037',left-1,y-1,right-left+2,4);
        for(const x of [left,right-1]){
          rect(z,'#fd5e55',x-1,y-2,3,3);rect(z,'#ffc186',x,y-4,1,3)
        }
      }
    }
    const shaft=px(t.sites.find(s=>s.kind==='liftCall').x),lift=f.shortcut?mint:'#af8090';
    for(let y=Y.roof;y<Y.below;y+=4)rect(z,lift,shaft,y,1,f.shortcut?3:1);
    for(const lane of order){
      const y=Y[lane]-Y.slope(lane,t.sites.find(s=>s.kind==='liftCall').x);
      rect(z,shade,shaft-5,y-5,11,10);
      rect(z,lift,shaft-3,y-3,7,7);rect(z,shade,shaft-2,y-2,5,5);
      if(f.shortcut)rect(z,lift,shaft-1,y-1,3,3);
      else rect(z,lift,shaft-1,y-5,3,2)
    }
    const gate=t.sites.find(s=>s.kind==='alcove'),door=px(gate.x),cx=chamberX(0),base=Y.vault;
    const thread=f.visited?brass:'#c9a271';
    for(let x=cx;x<=door;x+=5)rect(z,thread,x,259,2,1);
    for(const [x,stop] of [[cx,base],[door,Y.below-rise(gate.y)]])
      for(let y=259;y>stop;y-=5)rect(z,thread,x,y,1,2);
    // A shuttered arch conceals the choice of boons until the first visit.
    oval(z,shade,cx,base-16,38,33);
    oval(z,'#90544f',cx,base-16,36,31);
    oval(z,'#211329',cx,base-16,34,29);
    rect(z,'#211329',cx-34,base-15,69,18);
    rect(z,shade,cx-37,base,75,8);rect(z,brass,cx-34,base,69,2);
    glow(z,cx,base-20,38,'#ea5625',.42);
    for(const dx of [-31,31]){
      rect(z,'#723b44',cx+dx-1,base-22,3,22);
      rect(z,brass,cx+dx-2,base-24,5,2);
      rect(z,'#ffffc5',cx+dx,base-27,1,3)
    }
    if(!f.visited){
      rect(z,brass,cx-4,base-25,9,3);rect(z,brass,cx+3,base-22,3,6);
      rect(z,brass,cx-1,base-17,5,3);rect(z,brass,cx-1,base-14,3,3);
      rect(z,brass,cx-1,base-9,3,3)
    }else{
      oval(z,shade,cx,base-9,5,5);rect(z,shade,cx-5,base-9,11,9);
      rect(z,brass,cx-2,base-10,5,1);rect(z,brass,cx,base-9,1,4)
    }
  }
  function smallMark(z,s){
    const x=s.cx,y=s.cy,shade='#100f20',gold='#ffcc75',mint='#91ffe0';
    if(s.kind==='waylamp'){
      rect(z,shade,x-2,y-17,5,17);rect(z,'#cd8c55',x,y-17,2,17);
      poly(z,'#ee6751',[x+1,y-9,x-8,y-7,x-5,y-5,x-9,y-2,x+1,y-5]);
      rect(z,shade,x-6,y-17,13,10);rect(z,gold,x-4,y-16,9,8);
      rect(z,'#aa392e',x-3,y-15,7,6);rect(z,'#fff5b7',x-1,y-14,3,5);
      rect(z,shade,x-6,y-19,13,3);rect(z,gold,x-3,y-20,7,3)
    }else if(s.kind==='chain'){
      rect(z,shade,x-2,y-19,5,12);
      for(let v=y-18;v<y-5;v+=4)rect(z,gold,x-1,v,3,3);
      oval(z,shade,x,y-5,5);oval(z,gold,x,y-5,4);oval(z,shade,x,y-5,2)
    }else if(s.kind==='cache'||s.kind==='coffer'){
      rect(z,shade,x-8,y-11,17,11);rect(z,'#cb7245',x-6,y-10,13,9);
      rect(z,gold,x-6,y-10,13,2);rect(z,shade,x-7,y-7,15,2);
      rect(z,gold,x-1,y-6,3,4)
    }else if(s.kind==='summit'){
      oval(z,shade,x,y-12,10);rect(z,shade,x-10,y-12,21,12);
      oval(z,gold,x,y-12,8);rect(z,gold,x-8,y-12,17,12);
      oval(z,'#9b3c3a',x,y-12,6);rect(z,'#9b3c3a',x-6,y-12,13,12);
      for(let j=0;j<4;j++)rect(z,gold,x-j,y-14+j,j*2+1);
      rect(z,gold,x-1,y-10,3,5)
    }else if(s.kind==='alcove'){
      oval(z,shade,x,y-10,7);oval(z,gold,x,y-10,6);rect(z,gold,x-6,y-10,13,10);
      oval(z,shade,x,y-10,4);rect(z,shade,x-4,y-10,9,10);rect(z,gold,x,y-9,1,5)
    }else{
      const tone=s.kind==='shelter'?mint:gold;
      rect(z,'#9a5852',x-3,y-6,7,6);rect(z,tone,x-5,y-7,11,2);
      if(s.kind==='shelter'){
        for(let j=0;j<8;j++)rect(z,mint,x-4+Math.max(0,j-3),y-18+j,9-2*Math.max(0,j-3));
        rect(z,'#217677',x-2,y-17,5,4);rect(z,mint,x,y-17,1,4)
      }else{
        speck(z,x,y-15,5,gold);
        for(const dx of [-3,3])for(const dy of [-3,3])rect(z,gold,x+dx,y-15+dy);
        oval(z,'#ff8247',x,y-15,3);oval(z,'#fff7ac',x,y-15,1)
      }
    }
  }
  const towerY=y=>247-round((y||0)*.55);
  // Draft the landmarks at chart resolution. Sampling the full-sized
  // world sprites used to lose the bell, bars and winch spokes.
  function sign(z,kind,x,y,open=false){
    const ink='#081420',brass='#be7945',gold='#f1bc68',paper='#f8edce',
      red='#c14835',sea='#39847d',mint='#96f1d5';
    z.save();z.translate(x,y);
    const box=(u,v,w,h,color)=>rect(z,color,u,v,w,h);
    const bar=(u,v,w,h,color)=>{box(u-1,v-1,w+2,h+2,ink);box(u,v,w,h,color)};
    const plinth=()=>{
      bar(-7,-4,15,4,brass);box(-7,-4,15,1,gold);box(-5,-2,11,2,ink)
    };
    if(kind==='line'){
      const shape=[-10,-21,0,-25,10,-21,9,-10,5,-4,0,-1,-5,-4,-9,-10];
      poly(z,ink,shape);
      poly(z,mint,[-8,-20,0,-23,8,-20,7,-11,0,-3,-7,-11]);
      poly(z,sea,[-6,-18,0,-21,6,-18,5,-12,0,-6,-5,-12]);
      box(-1,-18,3,9,ink);box(-4,-15,9,3,ink);box(0,-17,1,7,paper);box(-3,-14,7,1,paper)
    }else if(kind==='pour'){
      bar(-8,-23,3,21,brass);
      bar(-10,-25,18,3,gold);bar(3,-23,2,6,brass);
      poly(z,ink,[-5,-19,11,-19,9,-9,3,-6,-4,-9]);
      poly(z,'#bc623e',[-3,-17,9,-17,7,-10,3,-8,-2,-11]);
      box(-3,-17,13,2,'#ffdc84');box(-2,-15,3,5,'#ffd65e');
      box(-1,-10,2,4,'#ff853f');box(0,-6,2,4,'#ffbd5a');bar(-4,-3,14,2,gold)
    }else if(kind==='ride'){
      bar(-2,-22,4,16,gold);bar(-9,-22,18,3,brass);
      for(const u of [-6,6]){
        oval(z,ink,u,-22,4);oval(z,gold,u,-22,3);oval(z,ink,u,-22,1)
      }
      bar(-10,-12,21,10,brass);box(-9,-11,19,3,gold);
      for(let j=-6;j<=6;j+=6)box(j,-8,1,5,ink)
    }else if(kind==='wood'){
      for(const [u,v] of [[-6,-6],[3,-6],[-2,-14]]){
        bar(u,v-4,9,8,brass);box(u,v-3,8,1,gold);
        oval(z,ink,u,v,5);oval(z,gold,u,v,4);oval(z,brass,u,v,2);box(u,v,1,1,paper)
      }
      box(3,-18,2,7,paper);box(9,-10,2,7,paper)
    }else if(kind==='mast'){
      bar(-2,-22,4,19,brass);box(-1,-20,1,17,gold);
      poly(z,ink,[1,-19,12,-19,9,-14,12,-9,1,-9]);
      poly(z,open?mint:sea,[1,-18,10,-18,7,-14,10,-10,1,-10]);
      bar(-5,-23,10,2,gold);bar(-4,-22,7,7,open?gold:sea);
      box(-2,-21,3,5,open?paper:ink);plinth();
      if(open)glow(z,0,-19,11,'#ffca58',.6)
    }else if(kind==='wharf'&&open){
      // On a forward landing the old pier remains a second way home.
      for(const u of [-9,6])bar(u,-14,4,14,brass);
      bar(-11,-10,23,4,gold);box(-10,-8,21,2,brass);
      bar(-7,-24,2,13,gold);poly(z,mint,[-5,-24,7,-20,-5,-16]);
      for(let u=-10;u<11;u++)box(u,-2+round(sin(u*.7)),1,1,mint)
    }else if(kind==='wharf'||kind==='dock'){
      for(const d of [-1,1])line(z,ink,d*8,-12,d*4,-4);
      bar(-12,-19,4,8,red);
      oval(z,ink,0,-16,12,7);oval(z,brass,0,-16,10,5);
      oval(z,gold,0,-17,10,4);box(-7,-20,15,1,paper);
      for(const u of [-6,5])box(u,-20,2,9,red);
      oval(z,ink,0,-16,3);oval(z,mint,0,-16,1);
      bar(-4,-6,9,4,brass);box(-3,-6,7,2,paper)
    }else if(kind==='gate'||kind==='refuge'||kind==='courtDoor'){
      const r=kind==='refuge'?6:9,h=kind==='refuge'?11:15;
      oval(z,ink,0,-h,r+1);box(-r-1,-h,2*r+3,h+1,ink);
      oval(z,brass,0,-h,r);box(-r,-h,2*r+1,h,brass);
      oval(z,ink,0,-h,r-2);box(2-r,-h,2*r-3,h,ink);
      for(const d of [-1,1]){
        box(d*r,-h,1,h,gold);bar(d*r-2,-h-1,5,2,gold)
      }
      if(kind==='refuge'){
        oval(z,paper,0,-9,2);box(-2,-6,5,5,red);
        box(-3,-12,1,12,brass);box(3,-12,1,12,brass)
      }else{
        for(const u of [-6,-3,0,3,6])box(u,-17,1,open?4:17,gold);
        box(-6,-16,13,2,brass);
        if(!open){bar(-3,-10,7,6,red);box(0,-9,1,3,paper)}
      }
      box(-2,-h-r,5,3,gold)
    }else if(kind==='winch'||kind==='sluice'||kind==='cool'){
      plinth();bar(-2,-13,5,9,brass);
      const water=kind!=='winch',tone=water?mint:gold;
      oval(z,ink,0,-14,10);oval(z,water?sea:brass,0,-14,8);
      oval(z,tone,0,-14,7);oval(z,ink,0,-14,6);
      for(let i=0;i<8;i++){
        const a=tau*i/8,r=water?7:10;
        line(z,tone,0,-14,r*cos(a),-14+r*sin(a))
      }
      oval(z,ink,0,-14,3);oval(z,water?sea:red,0,-14,2);rect(z,paper,0,-14);
      if(water)for(let i=-9;i<=9;i++)rect(z,mint,i,-4+round(sin(i*.7)))
    }else if(kind==='vault'){
      bar(-8,-12,17,12,'#894334');box(-8,-11,17,2,gold);
      for(const u of [-7,5])box(u,-12,3,11,brass);
      box(-8,-8,17,2,ink);bar(-2,-8,5,5,gold);rect(z,ink,0,-6);
      speck(z,0,-17,3,paper)
    }else if(kind==='seal'){
      bar(-1,-25,2,24,brass);oval(z,ink,0,-25,3);oval(z,gold,0,-25,2);
      bar(-9,-22,18,2,gold);
      for(let j=-6;j<=6;j++){
        box(j,-19,1,12+abs(j)/2,ink);box(j,-19,1,10+abs(j)/2,red)
      }
      for(let j=-3;j<=3;j++)box(j,-18+abs(j),1,7-abs(j)*2,paper);
      box(-1,-16,3,3,red);bar(-4,-3,9,3,brass)
    }else if(kind==='alarm'||kind==='peal'){
      for(const d of [-1,1])bar(8*d-1,-19,3,19,brass);
      bar(-11,-22,23,3,gold);
      bar(-2,-25,5,3,brass);oval(z,ink,0,-13,6);oval(z,gold,0,-13,4);
      box(-4,-13,9,5,gold);bar(-5,-8,11,2,gold);
      box(-3,-14,2,5,paper);oval(z,gold,0,-4,1)
    }else if(kind==='healer'){
      plinth();
      for(let i=-6;i<=6;i++)box(i,-7+abs(i)/2,1,3,sea);
      for(let j=0;j<2;j++){
        const w=j?3:4,col=j?mint:ink;
        for(const d of [-1,1])oval(z,col,d*3,-16,w);
        poly(z,col,[-w-3,-15,0,-8-j*2,w+3,-15])
      }
      box(-4,-17,2,2,paper)
    }
    z.restore()
  }
  function drawBelfry(z,shaft,px){
    const shade='#100f20',brass='#ffca73',mint='#80f0dc';
    const west=px(shaft.from),east=px(shaft.to),base=towerY(0);
    rect(z,shade,west-9,0,east-west+18,274);
    // Three windows and a suspended bell behind the playable shaft.
    for(const x of [170,260,350]){
      oval(z,'#573044',x,57,35,47);
      rect(z,'#573044',x-35,57,71,188);
      oval(z,'#331e34',x,58,31,44);
      rect(z,vertical(z,56,246,[[0,'#331e34'],[.7,'#683642'],[1,'#281a32']]),x-31,56,63,190);
      rect(z,'#1b1124',x-2,15,5,231);
      for(let y=64;y<246;y+=70)rect(z,'#1b1124',x-31,y,63,5)
    }
    oval(z,'#261528',260,65,29,34);
    poly(z,'#261528',[231,65,289,65,294,100,300,112,220,112,226,100]);
    rect(z,'#783744',221,105,79,4);oval(z,'#512133',260,115,9);
    for(const x of [west-8,east+8]){
      rect(z,'#533248',x-7,0,15,274);
      for(let y=0;y<274;y+=22){
        rect(z,shade,x-7,y,15);rect(z,'#956052',x-6,y+1,3,18);
        rect(z,'#cd8158',x+3,y+4,1,5)
      }
    }
    rect(z,'#653a43',west,base,east-west,8);
    rect(z,brass,west,base,east-west,2);
    for(const p of shaft.platforms){
      const [x,height,width,kind]=p;
      const left=px(x-width/2),w=px(x+width/2)-left,y=towerY(height),moving=kind==='lift';
      if(moving)for(let v=towerY(p.max);v<towerY(p.min);v+=5)rect(z,mint,px(x),v,1,3);
      rect(z,shade,left-1,y-1,w+2,7);
      rect(z,moving?mint:brass,left,y,w,2);
      rect(z,moving?'#256477':'#9d5346',left+2,y+2,w-4,3);
      for(const dx of [5,w-6])rect(z,'#fff3b5',left+dx,y+2,1,2)
    }
  }
  const forgeY=y=>205-round((y||0)*.76);
  function drawFoundry(z,t,w,h,px){
    const f=t.foundry,{poured,cooled,rung}=f.cast,road=t.roads.forge;
    const ink='#100e20',gold='#ffce74',water='#85f3ee',floorY=forgeY(0);
    const west=px(road.from),east=px(road.to),cx=px(0);
    const r=randomSeed(769);
    rect(z,vertical(z,0,h,[[0,'#120f22'],[.57,'#482339'],[.8,'#271728'],[1,ink]]),0,0,w,h);
    // Ribbed furnace bays and a cooler row of arches on the canal side.
    for(let i=0;i<10;i++){
      const x=44+i*48,left=x<cx;
      const glowInk=left?'#fc6d32':'#37abbf';
      const y=46+round(r(0,26));
      rect(z,'#231629',x-21,29,43,floorY-29);
      oval(z,ink,x,y+13,16,21);rect(z,ink,x-16,y+13,33,floorY-y-13);
      glow(z,x,123,26,glowInk,.38,110);
      for(let j=-10;j<=10;j+=5)rect(z,'#26172c',x+j,y,2,floorY-y);
      for(let j=y+24;j<floorY;j+=28)rect(z,'#211426',x-16,j,33,2);
      rect(z,'#6d3942',x-23,30,3,floorY-30);rect(z,'#855246',x-25,28,7,3);
      line(z,'#4c2d37',x-24,62,x+2,31,3);line(z,'#4c2d37',x+23,62,x-2,31,3)
    }
    rect(z,ink,1,19,w-2,11);rect(z,'#995749',1,20,w-2,2);
    for(let x=15;x<w-6;x+=12)rect(z,'#875145',x,24,2,2);
    for(let i=0;i<124;i++)rect(z,i%2?'#ffae6b60':'#f9cb9161',r(7,w-9),r(14,192));
    // A diagram of the actual cast, with the torch and quench channels
    // connected to the bell above the keeper's route.
    const copper=poured?cooled?'#ac714c':'#ff6e33':'#523042';
    const lip=poured?cooled?gold:'#ffdf82':'#935451';
    for(const [kind,tone,active] of [['pour','#ff9a3f',poured],['cool',water,cooled]]){
      const s=road.sites.find(n=>n.kind===kind),x=px(s.x),top=forgeY(s.y)-37;
      const dx=Math.sign(cx-x);
      const path=[x,top,x,66,cx-dx*52,66,cx-dx*32,82];
      for(let j=0;j<path.length-2;j+=2){
        const [a,b,c,d]=path.slice(j,j+4);
        line(z,ink,a-3,b-3,c-3,d-3,7);
        line(z,active?tone:'#80504b',a-1,b-1,c-1,d-1,3)
      }
      if(active)glow(z,x,66,33,tone,.32)
    }
    glow(z,cx,70,82,rung?'#ffd98b':cooled?water:'#ff5a21',poured?.39:.14);
    for(const dx of [-25,25])for(let j=9;j<36;j+=5){
      rect(z,ink,cx+dx-3,j,7,5);rect(z,'#ad7052',cx+dx-1,j,3,4)
    }
    rect(z,ink,cx-37,31,75,12);rect(z,'#885146',cx-35,33,71,7);
    rect(z,'#c78758',cx-35,33,71,2);
    for(let i=-31;i<=31;i+=6)rect(z,ink,cx+i,37,2,2);
    oval(z,ink,cx,95,8);oval(z,lip,cx,95,5);
    for(let y=41;y<=90;y++){
      const a=(y-41)/49,rx=round(11+11*Math.sqrt(a)+13*a**6);
      rect(z,ink,cx-rx-2,y,2*rx+5,2);rect(z,copper,cx-rx,y,2*rx+1);
      rect(z,lip,cx-rx+3,y,4);rect(z,'#44162b83',cx+rx-8,y,6)
    }
    for(const y of [44,78,82,90]){
      const radius=y===44?17:y===90?36:28;
      rect(z,ink,cx-radius-1,y-1,2*radius+3,4);rect(z,lip,cx-radius,y,2*radius+1,2)
    }
    for(let j=-9;j<=9;j++)rect(z,lip,cx-9+abs(j),61+j,19-2*abs(j));
    oval(z,copper,cx,61,5);speck(z,cx,61,3,rung?'#fff7bc':ink);
    if(rung)for(const dir of [-1,1])for(const radius of [40,47]){
      for(let j=-12;j<=12;j++)rect(z,gold,cx+dir*radius*cos(j/19),64+radius*sin(j/19),2,2)
    }
    rect(z,ink,3,floorY,w-6,h-floorY-4);
    // Iron deck above a cutaway of the firebox and its water supply.
    for(let x=west;x<east-4;x+=18){
      const hot=x<cx;
      rect(z,hot?'#8b3a2b':'#205463',x,floorY+32,17,19);
      rect(z,hot?'#ff7935':'#61bebe',x,floorY+32,16,2);
      rect(z,'#67414a',x,floorY+3,4,54);line(z,'#483044',x+4,floorY+3,x+15,floorY+28,2);
      rect(z,hot?'#fec568':'#8ae4e7',x+1,floorY+7,2,2)
    }
    rect(z,gold,west,floorY,east-west+1,2);
    for(const [x,y,width,kind] of road.platforms){
      const a=px(x-width/2),b=px(x+width/2),level=forgeY(y);
      const moving=kind==='lift';
      rect(z,ink,a-2,level-1,b-a+5,7);
      rect(z,moving?water:gold,a,level,b-a+1,2);
      rect(z,moving?'#377d83':'#9b5c47',a+1,level+2,b-a-1,2)
    }
    for(const h of f.hazards)if(h.lane==='forge'&&h.phase!=='off'){
      for(const d of [-1,0,1])line(z,'#ff7356',px(h.x)+d*4,floorY-7,px(h.x)+d*3,floorY,2)
    }
    const ride=road.sites.find(s=>s.kind==='ride');
    const rail=px(ride.x),end=px(880),tone=rung?water:'#945655';
    line(z,tone,rail,111,end,111,2);line(z,tone,rail,111,rail,118);
    for(const x of [rail,end])for(let j=148;j<floorY;j+=6)rect(z,tone,x,j,1,3);
    for(let i=0;i<=5;i++)rect(z,tone,end-i,141-i,1,i*2+1)
  }
  function drawMap(z,t,w,h,px,Y,info){
    if(t.lane==='forge')drawFoundry(z,t,w,h,px);
    else drawExterior(z,t,w,h,px,Y);
    for(const s of info)if(!s.stop&&s.kind!=='boss'){
      const dim=completed(t,s);
      const locked=t.expedition?.stage<2&&keepPin(s);
      z.globalAlpha=(dim||locked) ? .43 : 1;
      if(s.anchor!=null)line(z,'#f8edce',s.cx,s.anchor+3,s.cx,s.cy-22);
      glow(z,s.cx,s.cy-14,17,'#081520',.96);
      if(s.small)smallMark(z,s);
      else sign(z,s.kind,s.cx,s.cy,dim||s.kind==='mast'&&t.expedition.raised||
        s.kind==='wharf'&&t.expedition.forward||s.kind==='courtDoor'&&!districts.locked(t,s));
      z.globalAlpha=1;
      if(dim&&(s.lane!=='vault'||s.kind===t.foundry.boon)){
        line(z,'#a0ffe2',s.cx-4,s.cy-9,s.cx-1,s.cy-6,2);
        line(z,'#a0ffe2',s.cx-1,s.cy-6,s.cx+5,s.cy-14,2)
      }
    }
    seaArt.rule(z,w,h)
  }
  function drawExterior(ctx,t,w,h,px,Y){
    const z=ctx,r=randomSeed(82+t.index*139+t.size),shade='#081520';
    const sky=[['#172b3c','#a6533e'],['#112c38','#35817e'],['#24182d','#8c3946']][t.index];
    rect(z,vertical(z,0,170,[[0,sky[0]],[.69,sky[1]],[1,shade]]),0,0,w,h);
    for(let i=0;i<174;i++)rect(z,'#ffeec988',r(0,w),r(0,93));
    glow(z,64,46,62,'#fff18f',.34);oval(z,'#f3d895',64,46,19);
    if(t.index===2)oval(z,'#411937',67,45,17);
    for(let layer=0;layer<2;layer++)for(let x=-5;x<w;x+=19){
      const top=(layer?121:102)-round(8*cos(x/58)+5*sin(x/17)+4*cos(x/12));
      const base=layer?'#122131':'#13283b88';
      if(t.index===0){
        // Belfries and watchtowers, with taller paired spires at the court.
        rect(z,base,x,top,17,148-top);
        poly(z,base,[x-2,top,x+8,top-(x%4?11:22),x+18,top+1]);
        if(layer)for(let i=0;i<3;i++)rect(z,'#e8ab7260',x+i*4+3,top+4,1,3)
      }else if(t.index===1){
        // Broken aqueducts.
        rect(z,base,x,top,6,148-top);
        for(let j=0;j<=13;j++)rect(z,base,x+5+j,top+5-round(5*sin(j*PI/13)),1,6);
        rect(z,base,x-2,top,10,3)
      }else{
        // The choir's long fluted pipes.
        oval(z,base,x+8,top,8,16);rect(z,base,x,top,17,148-top);
        if(layer)for(const u of [4,8,12])rect(z,'#f4767724',x+u,top-7,1,26)
      }
    }
    rect(z,shade,0,148,w,146);
    for(let x=-12;x<w;x+=40){
      rect(z,'#142737',x,161,37,105);
      oval(z,shade,x+18,202,15,26);rect(z,shade,x+3,202,30,64);
      for(let j=0;j<6;j++)rect(z,'#2a4050',x,166+j*16,4);
      glow(z,x+18,237,29,'#57b9b7',.22);
      for(let j=0;j<8;j++)rect(z,'#488f9a82',x+r(-2,27),r(243,267),r(2,12))
    }
    if(t.foundry)rect(z,'#120b2660',0,0,w,h);
    if(t.lane==='spire')drawBelfry(z,t.roads.spire,px);
    else drawRoads(z,t,w,px,Y);
  }
  function drawRoads(z,t,w,px,Y){
    const shade='#100f20';
    for(let j=0;j<3;j++){
      const y=Y[order[j]],x=j===1?19:px(t.roads[order[j]].from);
      const right=j===1?w-23:432;
      if(j===1&&Y.survey){
        // Display the actual silhouette sampled at chart resolution. Keep
        // each wet crossing horizontal and wide enough to see at phone size.
        let last=y;
        for(let col=x;col<right;col++){
          const u=t.west+(col-18)*(t.gate-t.west)/414;
          const top=y-Y.slope('street',u);
          rect(z,shade,col,top-2,1,y-top+9);
          rect(z,hues[j],col,Math.min(top,last),1,2+abs(top-last));
          if(col%8<6)rect(z,'#795053',col,top+3);
          last=top
        }
        for(const {left,right,level} of Y.survey.ponds){
          const a=px(left),b=px(right),lineY=y-rise(level);
          rect(z,'#32627a',a,lineY,b-a+1,5);
          rect(z,'#9ceef7',a,lineY,b-a+1,2);
          rect(z,'#63bdca',a+1,lineY+3,Math.max(1,b-a-2))
        }
        continue
      }
      rect(z,shade,x-1,y-2,right-x+2,9);
      rect(z,hues[j],x,y,right-x,2);
      for(let u=x;u<right;u+=8)rect(z,'#795053',u,y+3,6,1)
    }
    if(t.foundry)cutaway(z,t,px,Y);
    for(const s of t.sites.filter(n=>n.dest&&n.lane==='street'&&n.kind!=='liftCall')){
      const base=Y.street-Y.slope('street',s.x);
      const x=px(s.x),y0=Math.min(base,Y[s.dest]),y1=Math.max(base,Y[s.dest]);
      for(const dx of [-2,2])rect(z,'#be906f',x+dx,y0,1,y1-y0);
      for(let y=y0;y<y1;y+=5)rect(z,'#ffd289',x-2,y,5,1);
      for(const y of [y0,y1]){oval(z,shade,x,y,5,5);oval(z,hues[order.indexOf(s.dest)],x,y,3,3)}
    }
    // The winch drops you at the gate. The sluice skips the front court.
    if(!t.foundry)for(const dy of [-1,1]){
      const y=Y.street+dy*80;
      for(let j=0;j<18;j++)rect(z,hues[dy+1],432+round(j*2.65),y-dy*round(j*4.5),2,2)
    }
    for(const [x,y] of [[458,103],[497,102],[478,85]]){
      rect(z,'#201827',x-9,y,19,146-y);
      rect(z,'#624053',x-8,y,3,145-y);
      poly(z,shade,[x-12,y,x,y-24,x+12,y]);
      rect(z,'#fdb568',x-1,y+6,2,6);rect(z,'#ffac63',x,y-23,8,3)
    }
    if(t.foundry){
      for(const [lane,to] of [['roof',t.gate-42],['below',t.gate+202]]){
        const x=px(to),y=Y[lane];
        for(let j=0;j<16;j++){
          rect(z,hues[order.indexOf(lane)],432+round((x-432)*j/16),y+(Y.street-y)*j/16,2,2)
        }
      }
    }
  }
  const info={
    dock:'The blimp will take you and your haul home until you enter the keep.',
    roof:'Glide above the street patrols. Silence the bell and reach the high winch.',
    below:'Go beneath the walls. The drains lead to a captive, treasure and the back of the keep.',
    alarm:'Climb the platforms and silence the bell before the inner street. No reinforcements will come. The lord’s special attack also weakens.',
    seal:'Defeat this watch and take their colors for two wood. One fewer guard will defend the inner court.',
    refuge:'Defeat the jailers to free a survivor. Gain three food and a ward against the next hit.',
    healer:'Restore your health and gain one ward. This shrine can be used once.',
    gate:'Break the gate guard and raise the portcullis. Seize standards first to thin the court. Captains protect allies linked in gold.',
    winch:'Defeat the rooftop watch and jump up three ledges. The winch removes a guard and weakens the lord’s special attack.',
    sluice:'Clear the channel and turn its wheel. Enter beyond the inner guard. There is no turning back.',
    chain:'Climb a chain tower and pull the ring. All three towers open and the lift cycles from the roof to the street, then the channel and back to the roof.',
    cache:'Take the high path for three wood and two embers.',
    alcove:'Climb above the channel and step through the gold arch to find the bellmaker’s chamber.',
    resonance:'Choose one blessing. Resonance adds one damage to every hit against Orra.',
    shelter:'Choose one blessing. Shelter restores your health and grants a ward now, then another ward when the duel begins.',
    coffer:'At the second turn, jump left to the paymaster’s loft. The bell coffer holds three embers.',
    summit:'Climb the brass steps to the east arch. It leads to the Great Foundry, where the evening bell is cast.',
    cool:'Climb above the steam vents on the east walk. Turn the wheel to send water through the mould.',
    peal:'Return west to the centre of the floor. Strike the new bell or use it up close to call the workers home.',
    ride:'The first peal starts the freight line. Board just east of the bell to ride past the vents to the last waylamp.',
    courtDoor:'Step through the eastern arch into the courtyard. You won’t be able to return to the foundry.',
    boss:'Once you cross the gate, the street closes behind you. Defeat the ruler and claim the hearth.'
  };
  function castingOrder(t){
    const step=castingStep(t);
    if(step==='pour')return districts.clear(t,'casters')?'Pour the bronze':'Defeat the pouring crew';
    if(step==='courtDoor')return districts.clear(t,'keepers')?'Enter the courtyard':'Defeat the brass guard';
    return step==='cool'?'Cool the mould':'Ring the bell'
  }
  function lampNote(t,s,done){
    if(done)return 'A family followed this light to shelter.'+(t.lamps===3?' A ward awaits you at Orra’s door.':'');
    const where=s.lamp===2?'The street, roof and drain lamps share a wick. Light any one of them.':
      s.lamp===1?'Look for the red ribbon between the wharf and the market.':'Find the last red ribbon east of the cooling wheel.';
    return where+' Guide a family to shelter and slow the burn at home. Light all three to earn a ward against Orra.'
  }
  function expeditionGuide(t,a){
    const exp=t.expedition;
    if(!exp||t.inner||t.breach||a.drained||t.lane==='forge'||t.lane==='spire')return;
    if(!exp.stage){
      const loaded=a.wood||a.food;
      return {title:'First cargo',step:loaded?'Sail home':'Timber or provisions',initial:loaded?'wharf':'wood',choices:loaded?['wharf']:['wood','wharf'],
        note:loaded?'Cargo aboard. Press E at the western wharf and sail home to set up a shore camp.':
          'Walk over timber or provisions to load the hold. Press E at the western wharf and sail home to set up a shore camp.'}
    }
    if(exp.stage===1){
      const deed=t.captured||t.silenced||t.prisoner;
      const watch=t.seals<t.required?'Defeat gold-marked patrols and their captains. ':'';
      const act=deed?'':'Claim a standard, silence the bell or free the captive. ';
      return {title:exp.raised?'Mast lit':exp.ready?'Ready to light':'Shore camp',initial:'mast',
        choices:['alarm','seal','refuge'],step:exp.raised?'Sail home':deed?'Deed complete':'One deed needed',
        note:exp.raised?'Press E at the lit mast to board. Sail home to open the keep on your next crossing.':
          exp.ready?'Press E at the street mast to light it. Board here and sail home to open the keep on your next crossing.':
          watch+act+'Then press E at the street mast. A safe return saves your progress.'}
    }
    return {title:exp.stage===2?'Keep open':'Allied shore'}
  }
  function campaignNote(t,s,guide,done){
    if(!t.expedition)return;
    if(guide?.choices&&(keepPin(s)||s.kind==='mast'||s.kind==='wood'||!t.expedition.stage&&s.kind==='wharf'))return guide.note;
    if(s.kind==='mast')return 'Press E here to board, or return to the western wharf. Both landings close when you enter the keep.';
    if(s.kind==='wharf')return 'Press E here to sail home with your cargo and save your progress.';
    if(done)return {seal:'Your colors fly here. The keep has one fewer defender.',
      refuge:'The captive is safe. The cell stands empty.',
      alarm:'The bell is silent. No reinforcements will answer.',
      chain:'The lift is running and all three crossings are open.',
      vault:'The treasury has been emptied.',cache:'The pay chest is empty.'}[s.kind]
  }
  function openChart(run,{open,el,btn,illustrate,stage}){
    const g=run.state,a=g.drop.raid,t=a.town,q=shores[a.site-1];
    const guide=expeditionGuide(t,a),early=!!guide?.choices;
    const shaft=t.lane==='spire'&&t.roads.spire;
    const forge=t.lane==='forge'&&t.roads.forge;
    const [left,right]=open(run,forge?'Great Foundry':shaft?'The great belfry':q.name,'raidPlan');
    const header=stage.firstElementChild.children[1];
    const state=forge?castingOrder(t):shaft?'Climb  ·  '+Math.max(0,Math.ceil((shaft.sites.find(s=>s.kind==='summit').y-g.lift)/10))+' m to the arch':
      districts.sizes[t.size]+'  ·  '+(t.silenced?'Bell silenced':t.rang?'Alarm raised':'Quiet');
    header.replaceChildren(el('span','',guide?guide.title+'  ·  '+(guide.step||state):state));
    const f=t.foundry,chart=el('div','districtSheet'+(f?' foundrySheet':'')),legend=el('div','roadKey');
    left.append(chart,legend);
    const w=520,h=274,Y={roof:67,street:147,below:227,vault:229,forge:forgeY(0)};
    const px=forge?x=>round(24+472*(x-forge.from)/(forge.to-forge.from)):
      shaft?x=>round(118+284*(x-shaft.from)/(shaft.to-shaft.from)):
      x=>round(x<=t.gate?18+414*(x-t.west)/(t.gate-t.west):432+72*(x-t.gate)/(t.heart-t.gate));
    const mapX=(lane,x)=>lane==='vault'?chamberX(x):px(x);
    Y.survey=!shaft&&!forge&&typeof terrain!=='undefined'?terrain.survey(t,a.site):null;
    Y.slope=(lane,x)=>lane==='street'&&Y.survey?rise(Y.survey.heights[round(x)-t.west]):0;
    const mapY=(lane,y,x)=>forge?forgeY(y):shaft?towerY(y):Y[lane]-(f?rise(y):0)-Y.slope(lane,x);
    const spots=(forge?forge.sites:shaft?shaft.sites:t.sites.filter(s=>s.lane!=='spire'&&s.lane!=='forge'&&s.i==null&&
      (!s.dest||s.kind==='alcove'||s.kind==='liftCall')&&(s.lane!=='vault'||f.visited)&&!(s.kind==='mast'&&t.inner))).map(s=>({...s}));
    if(!shaft&&!forge){
      if(!t.inner&&!a.drained)spots.unshift(target(t,'dock'));
      if(guide?.initial==='wood')spots.push({...t.sites.find(s=>s.i===0)});
      if(t.screen&&!t.inner)spots.push(target(t,'line'));
      if(a.drained)spots.push({...target(t,'dock'),x:t.heart});
      else spots.push(target(t,'boss'))
    }
    const pins=[],tabs=[];
    for(const s of spots){
      s.cx=mapX(s.lane,s.x);s.cy=mapY(s.lane,s.y,s.x);
      // Give the new pins a separate row just below the walk. The timber
      // shares its stretch with a waylamp, and the mast with a standard.
      if(s.kind==='wood'||s.kind==='mast'){s.anchor=s.cy;s.cy=f?177:s.cy+46}
      // Draw the freight cabin on its overhead rail, preserving room for
      // both the bell and the boarding pin on the smallest touch displays.
      if(s.kind==='ride')s.cy=142;
      if(s.kind==='liftCall'){s.stop=true;continue}
      s.small=!!shaft||['chain','cache','alcove','resonance','shelter','waylamp'].includes(s.kind);
    }
    const bg=sheet(w,h);
    drawMap(bg,t,w,h,px,Y,spots);
    const initial=forge?castingStep(t):shaft?'summit':a.drained?'dock':t.inner?'boss':guide?.initial||(t.lane==='vault'?f.boon||'resonance':entrances[t.lane]);
    const tracked=t.track&&destination(t,a,target(t,t.track));
    let selected=spots.find(s=>!t.inner&&tracked?.id===s.id&&!completed(t,s))||spots.find(s=>s.kind===initial);
    const guards=[];
    if(!shaft)for(const p of t.posts){
      if((p.lane==='forge')!==!!forge)continue;
      if(guide&&p.seal&&p.done){
        const x=mapX(p.lane,p.x),y=Y[p.lane]+20-Y.slope(p.lane,p.x);
        line(bg,'#a0ffe2',x-3,y,x-1,y+2,2);line(bg,'#a0ffe2',x-1,y+2,x+3,y-3,2)
      }
      if(p.done||p.skipped||a.defeated||p.stage==='alarm'&&(!t.rang||t.breach)||
        t.inner&&(p.stage==='road'||p.stage==='alarm')||p.stage==='court'&&!t.breach)continue;
      const count=p.actors?p.actors.filter(e=>!e.gone).length:p.foes.length;
      guards.push({x:mapX(p.lane,p.x),y:Y[p.lane]+10-Y.slope(p.lane,p.x),count,seal:p.seal&&t.seals<t.required})
    }
    const dark=(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)')).matches;
    let path=[],landing,forgePoint;
    illustrate(chart,w,h,(z,clock)=>{
      const time=dark?0:clock;
      z.drawImage(bg.canvas,0,0);
      if(forgePoint){
        const from=px(g.x),to=px(forgePoint.x),dir=Math.sign(to-from);
        for(let i=6+(time*18)%12;i<abs(to-from)-2;i+=12){
          const x=from+dir*i;
          line(z,'#a6ffe4',x-dir*2,223,x,225);
          line(z,'#a6ffe4',x-dir*2,227,x,225)
        }
        glow(z,to,225,10,'#6cffee',.68);
        for(let j=-3;j<=3;j++)rect(z,'#a6ffe4',to-3+abs(j),225+j,7-2*abs(j))
      }
      if(landing&&landing!==selected){
        const x=px(landing.x),y=towerY(landing.y)-9+sin(time*4);
        glow(z,x,y,11,'#6cffee',.63);
        for(let j=0;j<4;j++)rect(z,'#baffef',x-3+j,y+j,7-2*j)
      }
      // The highlighted crossings are the same ones used by the compass.
      for(const p of path){
        const x=mapX(p.lane,p.x),y=mapY(p.lane,p.y,p.x);
        glow(z,x,y,12,'#6cffee',.8);
        if(p.dest==='vault'||p.lane==='vault')continue;
        const dy=Y[p.dest]-Y.slope(p.dest,p.x)-y,dir=Math.sign(dy);
        for(let j=(time*23)%13;j<abs(dy);j+=13){
          rect(z,'#b5fff6',x-1,y+dir*j,3,1);
          rect(z,'#b5fff6',x,y+dir*(j+1))
        }
      }
      for(const {x,y,count,seal} of guards){
        if(seal){
          glow(z,x,y+10,11,'#ffa340',.8);
          for(let k=-4;k<=4;k++)rect(z,'#ffce65',x-4+abs(k),y+10+k,9-abs(k)*2);
          rect(z,'#762340',x-1,y+8,3,5);rect(z,'#fffbc6',x,y+8,1,3)
        }
        for(let j=0;j<count;j++)rect(z,'#ff8677',x-2*(count-1)+4*j,y,2,3)
      }
      for(const s of spots){
        const x=s.cx,y=s.cy;
        if(s===selected){
          const radius=s.stop?8:s.small?10:16,top=s.stop?8:s.small?22:28,bottom=s.stop?-8:s.small?2:5;
          glow(z,x,s.stop?y:y-12,24,'#ffc65a',.3+.09*sin(time*5));
          for(const d of [-1,1]){
            for(const v of [y-top+1,y-bottom-4])rect(z,'#ffe4a4',x+d*radius,v,1,4);
            rect(z,'#ffe4a4',x+d*radius-(d===1?4:0),y-top,5);
            rect(z,'#ffe4a4',x+d*radius-(d===1?4:0),y-bottom,5)
          }
        }
        if(s.kind==='boss'&&!a.defeated){
          if(early)z.globalAlpha=.43;
          rect(z,'#792936',x-8,y-23,17,20);
          rect(z,'#df6751',x-8,y-23,17,2);
          poly(z,'#ffd58a',[x-7,y-16,x-3,y-13,x,y-19,x+3,y-13,x+7,y-16,x+5,y-9,x-5,y-9]);
          rect(z,'#f8edce',x-5,y-8,11,2);glow(z,x,y-13,21,'#ff9055',.32)
          z.globalAlpha=1
        }
      }
      const x=mapX(t.lane,g.x),foot=mapY(t.lane,g.lift,g.x);
      const atPin=spots.some(s=>s.lane===t.lane&&abs(x-s.cx)<12&&abs(foot-s.cy)<12);
      const y=foot-(!f?36:atPin?32:shaft?7:12)+(shaft?1:2)*sin(time*4);
      glow(z,x,y,12,'#6cffee',.86);
      for(let j=-4;j<=4;j++)rect(z,'#afffed',x-4+abs(j),y+j,9-2*abs(j));
      line(z,'#b1fffab0',x,y+6,x,foot-1)
    });
    function pick(s){
      selected=s;right.replaceChildren();
      for(const [i,b] of pins.entries())b.setAttribute('aria-pressed',String(spots[i]===s));
      for(const [i,b] of tabs.entries())b.setAttribute('aria-pressed',String(shaft||forge||early?choices[i]===s.kind:order[i]===s.lane));
      right.style.setProperty('--tint',hues[order.indexOf(s.lane)]||'#ffcf78');
      const done=completed(t,s);
      const stopLocked=s.stop&&!f.shortcut;
      const goal=stopLocked?t.roads[s.lane].sites.find(p=>p.kind==='chain'):destination(t,a,s);
      path=(f||guide)&&!t.inner&&!done&&goal.kind!=='boss'?shortest(crossings(t,goal),g.x)||[]:[];
      landing=shaft&&!done?towerStep(g,t,goal):null;
      forgePoint=forge&&!done?castingPoint(t,s,g):null;
      const prior=forgePoint&&forgePoint.kind!==s.kind;
      const home=s.kind==='dock'&&a.drained;
      const sealed=t.seals<t.required&&['gate','winch','sluice'].includes(s.kind);
      const blocked=early&&keepPin(s);
      const notes=campaignNote(t,s,guide,done)??(
        sealed&&!f?'Defeat a gold-marked patrol and its captain to earn a seal. Seals count across all three routes.':
          s.kind==='line'?done?'The street is clear.':t.silenced?'The bell is quiet. No reserve can answer the captain. Dash behind the shield or break it with two blows.':
            'Two casters shelter behind a shield. Stop the captain before the reserve arrives, or silence the bell on the roof first.':
        home?'Board beside the castle hearth to bring your haul home.':
        s.kind==='boss'&&a.defeated?'The ruler has fallen. Take the fire at the eastern hearth to call the blimp.':
        s.kind==='vault'?'Clear the treasury guard, then climb to the chest. Its '+(2+2*t.size)+' embers travel in the hold, even on an early return.':
        s.stop?stopLocked?'Pull any of the three gold rings to power this lift and raise the east gates.':
          'Ride to the '+({street:'street',below:'drains',roof:'roof'})[s.dest]+'. Ride again to reach the third stop.':
        f&&s.kind==='gate'?'Break the guard and enter the belfry at ground level. Pull a chain first to power the tower lift.':
        f&&s.kind==='winch'?'Clear the rooftop guard and turn the winch. Skip the first flight and the pouring crew. Orra’s special attack weakens.':
        f&&s.kind==='sluice'?'Clear the channel and turn the wheel. Power the belfry lift, cool the foundry vents and bypass the inner guard.':
        f&&s.kind==='seal'?'Take the standard for two wood. Shut down the street vents and thin the watch in the foundry and courtyard.':
        f&&s.kind==='alarm'?'Climb up and silence the bell. Roof vents shut down, reinforcements stay home and Orra’s special attack weakens.':
        f&&s.kind==='refuge'?'Free the captive to close the drain vents. Gain three food and a ward against the next hit.':
        s.kind==='waylamp'?lampNote(t,s,done):
        s.kind==='courtDoor'&&!districts.clear(t,s.key)?(f.cast.rung?'Clear':'Ring the bell, then clear')+' the brass guard at the eastern arch. The door leads to the courtyard.':
        s.kind==='cool'&&t.breach==='tunnel'?'The sluice keeps the vents cold. Climb the eastern ledges and turn the wheel to cool the mould.':
        s.kind==='pour'?(t.breach==='roof'?'The rooftop winch carried you past the pouring crew. ':!districts.clear(t,s.key)?'Defeat the pouring crew. ':'')+
          'Ride the west lift or climb the ledges. Pull the high lever to cast the workers’ bell.':info[s.kind]);
      const status=blocked?'Keep closed':s.kind==='mast'?t.expedition.raised?'Board here':t.expedition.ready?'Light the mast':'Street landing':
        s.kind==='wharf'?'Return home':s.kind==='wood'?'Auto pickup':sealed?'Watch seals  ·  '+t.seals+'/'+t.required:home?'Castle landing':
        done&&s.lane==='vault'?(f.boon===s.kind?'Blessing chosen':'Other blessing chosen'):done?'Completed':
        prior?'Locked':s.kind==='waylamp'&&!t.inner?'Optional  ·  '+t.lamps+' / 3':
        s.kind==='boss'?a.defeated?'Defeated':a.lord:t.inner?'Behind the gate':stopLocked?'Lift locked':districts.locked(t,s)?'Guarded':caption(t,s);
      const mast=el('div','chartMast');
      mast.append(seaArt.badge(a.site,true),el('p','seaEyebrow',status),el('h3','seaTitle',pinName(s)));
      right.append(mast,el('p','seaNote',notes));
      if(prior)right.append(el('p','seaFine','Your route starts at the '+pointName(forgePoint).toLowerCase()+'.'));
      const trackable=!t.inner&&!done&&goal.kind!=='boss';
      if(trackable){
        const clear=tracked?.id===goal.id;
        const action=stopLocked?'Track chain':goal!==s?'Track '+names[goal.kind].toLowerCase():'Track route';
        right.append(btn(clear?'Clear marker':action,()=>{t.track=clear?null:goal.id;run.close()},'textAction'))
      }
      if(s.kind==='boss'&&!a.defeated&&!blocked){
        right.append(el('p','seaFine',[
          'Jump the rush, then sidestep the hammer. Lure Orra under the falling bell to stun her. Below half health, hit the landed bell before it sends out waves.',
          'Two waves roll out before the springs erupt. Jump the tide or stand inside the blue seal.',
          'The brood hatches outward. Step into a spent mark. Slip between the teeth when the choir sings.',
          'Vale blinks before a two-heart lunge. Dodge through him. Lure him under the delayed sun blades.',
          'Watch for the lantern on the other side. Stand inside the blue seal when the tide hits to stun the Ferryman.',
          'The first note strikes twice. Its echo sends waves from that same spot. Silence the bell to break the final chord.'
        ][a.site-1]))
      }
      const foot=el('div','seaLinks');
      foot.append(btn('World map',()=>{run.close();run.claims.world.map()},'vLink'),btn('Resume',run.close,'vLink'));
      right.append(foot)
    }
    for(const s of spots){
      const b=btn('',()=>pick(s),'roadPin'+(s.small||s.stop?' smallPin':''));
      b.style.left=100*s.cx/w+'%';b.style.top=100*(s.cy-(s.stop?0:s.small?10:14))/h+'%';
      if(f&&s.cx<60)b.classList.add('westPin');
      if(s.anchor!=null)b.classList.add('streetPin');
      if(s.kind==='peal')b.classList.add('bellPin');
      b.setAttribute('aria-label',pinName(s));pins.push(b);chart.append(b)
    }
    const choices=forge?castingSteps:shaft?spots.map(s=>s.kind):guide?.choices||['winch','gate','sluice'];
    for(const [i,kind] of choices.entries()){
      const site=spots.find(s=>s.kind===kind&&(!early||!completed(t,s)))||spots.find(s=>s.kind===kind);
      const b=btn('',()=>pick(site),'routeTab');
      if(early&&completed(t,site))b.classList.add('deedDone');
      const stamp=sheet(26,28);stamp.canvas.setAttribute('aria-hidden','true');
      if(shaft)smallMark(stamp,{kind,cx:13,cy:26});
      else sign(stamp,kind,13,26);
      b.append(stamp.canvas,el('span','',forge?['Pour','Cool','Ring','Court'][i]:names[kind]));
      b.style.setProperty('--route',forge?['#ffad63','#85f3ee','#ffda82','#f8edce'][i]:hues[i]);legend.append(b);tabs.push(b)
    }
    const key=el('div','mapKey');
    key.append(el('span','keeperKey','You'));
    if(shaft)key.append(el('span','','Track a route to mark the next landing.'));
    else{
      key.append(el('span','guardKey','Guards'));
      if(f){
        key.append(el('span','steamKey','Steam'));
        key.append(el('span','lampKey','Waylamps '+t.lamps+' / 3'))
      }
      if(guide)key.append(el('span','sealKey','Watch seals  '+t.seals+' / '+t.required));
      else if(t.seals<t.required)key.append(el('span','sealKey','Marked watch  ·  '+t.seals+' / '+t.required+' seals'));
      else if(forge)key.append(el('span','','Track the door to follow each step.'));
      else if(f)key.append(el('span','',f.shortcut?'Lift open':'Pull a ring to open the lift'));
      else key.append(el('span','','Take a ladder to cross routes.'));
      if(guide?.initial==='mast'){
        const b=btn('Forward mast',()=>pick(spots.find(s=>s.kind==='mast')),'mastLink');
        key.append(b)
      }
    }
    left.append(key);
    pick(selected)
  }
  return {openChart,bearing,beacon}
})();
function raidPlan(run,view){raidAtlas.openChart(run,view)}
