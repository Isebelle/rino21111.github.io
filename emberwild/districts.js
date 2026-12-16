'use strict';
// Every road has the same horizontal coordinates. At a junction you can look
// down on the place you just left, then come back to the same patrol and loot.
const districts=(()=>{
  const sizes=['Village','Town','City'];
  const lanes=['street','roof','below'];
  const districtsByLand=[
    ['Ferry fields','Cider market','Bell square','The palisade','High rafters','Smugglers’ run','Oak hall'],
    ['Old moorings','Weavers’ row','Flooded mill','The dead locks','Bell lofts','The aqueduct','Sunken court'],
    ['The molting','Marrow row','Cantors’ square','The throat','Organ spires','Living cistern','Heart chapel']
  ];
  const troops=[
    ['porter','gleaner','lockkeeper','miller','graftmother'],
    ['crab','owl','bell','ram','sluiceking'],
    ['scarab','jackal','glasswright','serpent','prismqueen']
  ];
  function plan(index,size,seed=1){
    const west=[-2160,-5280,-8400][size],gate=[1640,1500,1350][size];
    const map=f=>west+round(f*(gate-west)),landing=west+85;
    const t={index,size,west,gate,landing,boss:2030,heart:2240,limit:2360,seals:0,required:1+size,
      lane:'street',from:west,to:2360,roads:{},posts:[],named:Object.create(null),sites:[],taken:{},zones:districtsByLand[index],
      alert:0,silenced:false,rang:false,captured:0,standards:size===2?2:1,breach:null,opened:0,
      duel:false,inner:false,threshold:map(.665),cut:0,treasure:0,prisoner:false,track:null};
    t.courtEnd=gate+259;t.duelStart=Math.max(t.boss-293,gate+20);
    const highStart=map(.20),lowStart=map(.32);
    const bounds=[[west,2360],[highStart-45,gate+4],[lowStart-46,gate+17]];
    lanes.forEach((k,i)=>t.roads[k]={from:bounds[i][0],to:bounds[i][1],platforms:[],sites:[]});
    const r=randomSeed((seed*317+index*701+size*93+2017)|0);
    const units=troops[index],posts=t.posts;
    // A trailing f adds one light flanker to the first rank. It belongs
    // to the post, so the map, watch seals and return visits all count it.
    const variant=['gleaner','ray','drake'][index];
    const formation=code=>[...code].map(k=>k==='f'?units[0]:k==='v'?variant:units[+k]);
    const post=(lane,x,code,key='',stage='road')=>{
      // Each post has a fixed patrol area. Commit rushes inside it from the
      // first frame of the warning, even when the keeper hugs a barrier.
      const road=t.roads[lane],leash=key&&stage!=='lord'?174:500;
      const left=stage==='lord'?t.duelStart:stage==='court'?gate+20:road.from+7;
      const right=stage==='lord'?t.limit-7:stage==='court'?t.courtEnd:lane==='street'?gate-22:road.to-7;
      const p={lane,x,key,stage,foes:formation(code),flank:code.endsWith('f'),done:false,
        min:Math.max(left,x-leash),max:Math.min(right,x+leash)};
      if(key)t.named[key]=p;
      posts.push(p);return p
    };
    // Watch seals travel with the squad even when its patrol position varies.
    t.outposts=[];
    function watch(p,reserve){
      if(!reserve)return;
      p.seal=true;p.reserve=formation(reserve);
      p.min=Math.max(p.min,p.x-210);p.max=Math.min(p.max,p.x+210);
      t.outposts.push(p)
    }
    function site(lane,kind,x,y=0,extra={}){
      const node={lane,kind,x,y,id:kind+t.sites.length,radius:23,...extra};
      t.sites.push(node);t.roads[lane].sites.push(node);return node
    }
    function high(lane,x,y,dir=1){
      const platforms=t.roads[lane].platforms;
      for(let level=y;level>=31;level-=31){
        platforms.push([x-dir*((y-level)/31)*76,level,91])
      }
    }
    function turn(lane,x){
      site('street',lane,x,0,{dest:lane,dir:1});
      site(lane,'backstreet',x,0,{dest:'street',dir:-1})
    }
    if(index===0&&size===0)foundry();
    else roads();
    function foundry(){
      // One continuous works, with three crossings at different heights.
      // The caps remain as bridges even after the counterweights rise.
      const b=t.foundry={walls:[],hazards:[],shortcut:false,openAge:0,boon:null,visited:false,rise:0};
      t.lamps=0;b.lit=0;b.lampTime=[0,0,0];
      b.cast={poured:false,cooled:false,rung:false,pourAge:0,coolAge:0,ringAge:0};
      t.roads.roof.from=-1720;t.roads.below.from=-1430;t.threshold=800;
      t.roads.vault={from:-220,to:220,platforms:[],sites:[]};
      t.roads.spire={from:-222,to:222,platforms:[],sites:[]};
      t.roads.forge={from:-1520,to:1520,platforms:[],sites:[]};
      const platform=(lane,...p)=>{t.roads[lane].platforms.push(p);return p};
      function wall(lane,x,y,style){
        const release=x===650;
        b.walls.push({lane,x,y,w:78,style,release,open:false});
        platform(lane,x,y,78,'cap');
        for(const dir of [-1,1]){
          platform(lane,x+dir*72,y-31,84,'step');
          // Run right into the wall and jump in place, or take the whole
          // approach at speed. Both should catch the lowest scaffold.
          if(y===93)platform(lane,x+dir*118,31,152,'step')
        }
        if(release)site(lane,'chain',x,y)
      }
      function vent(lane,x,delay){
        b.hazards.push({lane,x,w:38,phase:'idle',progress:0,delay,hit:false})
      }
      function lift(lane,x,offset){
        const p=platform(lane,x,8,74,'lift');
        Object.assign(p,{min:8,max:84,offset,dy:0})
      }
      // The tower doubles back above itself. Broad landings beneath each
      // turn catch missed jumps. The left branch ends in the paymaster's loft.
      for(const [i,x] of [-112,-40,32,104,104,32,-40,-112,-40,32,104,145].entries()){
        platform('spire',x,31*(i+1),i===11?96:84,i===3||i===7||i===11?'bridge':'step')
      }
      platform('spire',-175,279,82,'bridge');
      site('spire','coffer',-175,279,{radius:27});site('spire','summit',145,372,{radius:32});
      for(const x of [-1670,-40,1295])turn('roof',x);
      for(const x of [-1380,325,1425])turn('below',x);
      lanes.forEach((lane,i)=>{
        wall(lane,650,[93,62,93][i],['press','loom','wheel'][i]);
        site(lane,'liftCall',80,0,{dest:['below','street','roof'][i]})
      });
      // Landing, casting floor, plaza. The first press teaches the two
      // jumps in safety. The standard cuts the heat on the eastern road.
      t.stores=[-1840,-1550,-690,-435,215,920,1350];
      t.stores.forEach((x,i)=>{
        const y=i===2||i===5?62:0;
        site('street',[0,2,4,5].includes(i)?'wood':'food',x,y,{i,radius:26});
        if(y)high('street',x,y,i===5?-1:1)
      });
      post('street',-1490,'0');
      wall('street',-1170,62,'press');
      watch(post('street',-915,'1'),'3');
      site('street','seal',-275,0,{key:'ward0'});post('street',-275,'01f','ward0');
      vent('street',410,.4);vent('street',1110,2);
      platform('street',380,31,90,'bridge');
      watch(post('street',910,'0'),'2');
      site('street','healer',1240);
      // A rising skip to the pay chest, or climb up and double back
      // from the crest of the loom. Neither approach requires an upgrade.
      wall('roof',-1480,62,'loom');
      watch(post('roof',-1190,'1'),'3');
      site('roof','alarm',-937,62);high('roof',-937,62);
      vent('roof',-790,.85);lift('roof',-696,0);
      platform('roof',-613,93,78,'bridge');site('roof','cache',-613,93);
      wall('roof',-485,93,'loom');
      post('roof',-215,'0');
      watch(post('roof',397,'1f'),'2');
      vent('roof',1040,2.4);platform('roof',880,31,106,'bridge');platform('roof',980,62,108,'bridge');
      site('roof','winch',gate-52,93,{key:'winch'});high('roof',gate-52,93);
      post('roof',gate-165,'01','winch');
      // The cell, waterwheel, and a concealed side room above the drains.
      site('below','refuge',-1105,0,{key:'cage'});
      watch(post('below',-1090,'01','cage'),'3');
      wall('below',-820,62,'wheel');vent('below',-590,1.9);
      post('below',-406,'1f');
      for(let i=0;i<3;i++)platform('below',-266+68*i,31+31*i,84,'step');
      site('below','alcove',-130,93,{dest:'vault'});
      site('vault','vaultExit',0,0,{dest:'below'});
      site('vault','resonance',-120);site('vault','shelter',120);
      vent('below',415,0);vent('below',1240,1.6);
      lift('below',1075,1);
      site('below','vault',950,62,{key:'vault'});high('below',950,62);
      watch(post('below',950,'01','vault'),'2');
      site('below','sluice',gate-25,0,{key:'drain'});post('below',gate-99,'10','drain');
      // Three families. The middle household can see the same signal
      // from above, at street level, or through the drains.
      for(const [lane,x,lamp] of [['street',-1780,1],['street',-530,2],['roof',-340,2],['below',-675,2],['forge',1010,3]]){
        site(lane,'waylamp',x,0,{lamp,radius:25})
      }
      // Pour from the high ladle, cross to the sluice and double back
      // to ring the bell. The upper path works without an air dash.
      site('forge','pour',-720,93,{key:'casters',radius:29});
      high('forge',-720,93);lift('forge',-627,0);
      site('forge','cool',520,62,{radius:27});high('forge',520,62);
      site('forge','peal',0,0,{radius:45});
      site('forge','ride',120,0,{radius:30});
      site('forge','courtDoor',1440,0,{key:'keepers',radius:37});
      for(const [x,y,w] of [[-545,62,90],[-454,31,92],[204,31,78],[279,62,78],[357,93,84],
        [597,31,83],[764,31,85],[840,62,84]])platform('forge',x,y,w,'bridge');
      for(const [x,delay] of [[-380,.4],[-256,1.2],[260,2.1],[390,1.05],[780,.7]])vent('forge',x,delay);
      for(const p of posts)for(const w of b.walls){
        if(p.lane!==w.lane)continue;
        if(p.x<w.x)p.max=Math.min(p.max,w.x-w.w/2-7);
        else p.min=Math.max(p.min,w.x+w.w/2+7)
      }
    }
    function roads(){
      turn('roof',highStart);turn('below',lowStart);
      if(size)turn('roof',map(.585));
      if(size===2)turn('below',map(.695));
      turn('roof',map(.895));turn('below',map(.93));
      // One or both ward standards can be seized. Their posts are part of the
      // street patrol, so disarming a garrison means fighting for that ground.
      const standards=size===2?[.425,.765]:[.542];
      standards.forEach((fraction,i)=>{
        const x=map(fraction),key='ward'+i;
        site('street','seal',x,0,{key});
        post('street',x,size===0?'01':size===1?'02':i?'3v':'12',key)
      });
      const stores=[.137,.263,.383,.48,.642,.727,.855].map(map);
      t.stores=stores;
      stores.forEach((x,i)=>{
        const y=i===2||i===5?62:index===2&&i===3?31:0;
        site('street',[0,2,4,5].includes(i)?'wood':'food',x,y,{i,radius:26});
        if(y)high('street',x,y,i===5?-1:1)
      });
      site('street','healer',map(.81));
      // A different local muster on every visit. Use a separate stream from
      // combat and treasure, so changing screen size never changes a garrison.
      const bands=[
        [[.165,'0'],[.297,'01','3'],[.426,'1f'],[.67,'01','2'],[.795,'2f']],
        [[.115,'0'],[.195,'1v'],[.287,'02f','21'],[.369,'01'],[.46,'3f','30'],[.619,'1v'],[.708,'02','30'],[.797,'3f'],[.873,'1v']],
        [[.083,'01'],[.15,'v1f'],[.222,'03'],[.29,'12','21'],[.357,'v3f','21'],[.502,'12f'],[.564,'v0'],[.63,'v02','3v'],[.695,'3'],[.833,'32f','3v'],[.905,'12']]
      ][size];
      for(const [fraction,code,reserve] of bands){
        const lead=code.includes('1')&&r()<.45?code.replace('1','v'):code;
        const x=map(fraction)+round(r(-22,22));
        // Two ranks in the same square, still streamed independently.
        // Consume the normal muster rolls so other patrols keep their seed.
        if(size===2&&fraction===.502){
          t.screen=post('street',x,'022');
          t.screen.duty='screen'
        }else if(size===2&&fraction===.564){
          const command=post('street',t.screen.x+112,'1f');
          command.duty='command'
        }else watch(post('street',x,lead),reserve)
      }
      // The bell can be silenced before a fight at the gate. The high winch
      // needs three jumps, but never a purchased traversal ability.
      const bell=map(size===2?.335:.402);
      site('roof','alarm',bell,62);high('roof',bell,62);
      site('roof','winch',gate-52,93,{key:'winch'});
      high('roof',gate-52,93);
      watch(post('roof',map(.29),size?'v0':'1'),size?'21':'3');
      if(size>0)post('roof',map(.377),'vf');
      watch(post('roof',map(.492),size===2?'12':size?'0v':'0vf'),size===2?'21':size?'30':'');
      if(size===2)post('roof',map(.56),'3f');
      watch(post('roof',map(.644),size===2?'v0':size?'12':'1'),size===2?'3v':size?'30':'2');
      if(size)post('roof',map(.73),size===2?'3v':'3f');
      watch(post('roof',map(.822),size===2?'02f':size?'02':'01'),size===2?'3v':'');
      if(size===2)post('roof',map(.905),'v');
      post('roof',gate-165,size===2?'132':size?'13':'01','winch');
      // The lower route loses the alarm entirely, at the cost of a defended
      // canal and a longer detour if you want both the captive and the hoard.
      const refuge=map(.466),vault=map(.746);
      site('below','refuge',refuge,0,{key:'cage'});
      if(size)post('below',map(.383),size===2?'v0f':'v0');
      watch(post('below',refuge+32,size===2?'10':size?'1v':'01','cage'),size?'21':'3');
      site('below','vault',vault,62,{key:'vault'});high('below',vault,62);
      watch(post('below',vault,size===2?'23':size?'v1':'01','vault'),size===2?'3v':size?'30':'2');
      watch(post('below',map(.562),size===2?'v1f':size?'02f':'1f'),size===2?'21':size?'30':'');
      if(size)post('below',map(.654),size===2?'3v':'1');
      watch(post('below',map(.852),size?'03f':'2'),size===2?'3v':'');
      if(size===2)post('below',map(.918),'1v');
      site('below','sluice',gate-25,0,{key:'drain'});
      post('below',gate-99,size===2?'3v1':size?'3v':'10','drain');
    }
    const gatePost=gate-(size?137:114);
    post('street',gatePost,['12','132','132'][size],'guard');
    site('street','gate',gate-36,0,{key:'guard',radius:35});
    post('street',gate-246,['0','v1','1v2'][size],'reinforcements','alarm');
    post('street',gate+145,['0','1v','13v'][size],'court','court');
    post('street',t.boss,'4','lord','lord');
    if(t.foundry){
      post('forge',-1060,'01','casters');
      post('forge',1240,'21','keepers')
    }
    if(size)for(const x of [t.boss-128,t.boss+112])high('street',x,31);
    return t
  }
  function zone(t,x){
    if(t.foundry){
      if(t.lane==='forge')return x< -490?'The pouring floor':x<670?'Great Foundry':x<1100?'Workers walk':'The brass guard';
      if(t.lane==='spire')return 'The great belfry';
      if(t.lane==='vault')return 'Bellmaker’s chamber';
      if(t.lane==='roof')return x<-790?'Bell loft':x<650?'The looms':'Crane walk';
      if(t.lane==='below')return x<-590?'Flooded cells':x<650?'Wheel pit':'Mint drains';
      return x< -1860?'Ferry wharf':x< -1610?'Waterfront':x< -1170?'Shutter market':x<0?'Casting floor':x<650?'Chain works':x<t.gate?'Furnace row':x<1784?'Inner court':"Orra's hall"
    }
    if(t.lane!=='street')return t.zones[t.lane==='roof'?4:5];
    if(x>t.gate)return t.zones[6];
    const v=(x-t.west)/(t.gate-t.west);
    return t.zones[v<.2?0:v<.42?1:v<.68?2:3]
  }
  function post(t,key){return t.named[key]}
  function clear(t,key){return !key||!!post(t,key)?.done}
  function ready(t,p){
    if(t.lane!==p.lane||p.done||p.skipped)return false;
    if(p.stage==='lord')return t.duel;
    if(p.stage==='court')return t.inner&&!t.duel;
    if(t.inner)return false;
    if(p.stage==='alarm')return t.rang&&!t.breach;
    return true
  }
  const objectiveNames={
    seal:'Claim the standard',alarm:'Silence the bell',healer:'Rest at the shrine',refuge:'Free the captive',
    vault:'Open the treasury',gate:'Raise the portcullis',sluice:'Slip into the court',winch:'Lift the gate',
    roof:'Climb to the rooftops',below:'Enter the undercroft',backstreet:'Return to the street',
    chain:'Raise all three gates',liftCall:'Ride the freight lift',cache:'Take the pay chest',
    alcove:'Enter the bellmaker’s chamber',vaultExit:'Return to the wheel pit',
    resonance:'Resonance  ·  +1 damage to Orra',shelter:'Shelter  ·  Heal and renew ward',
    coffer:'Open the bell coffer',summit:'Enter the Great Foundry'
  };
  const shiftNames={waylamp:'Light the waylamp',pour:'Pour the bronze',cool:'Turn the cooling wheel',
    peal:'Ring the shift bell',ride:'Ride the freight line east',courtDoor:'Enter the courtyard'};
  function shiftLock(t,s){
    const c=t.foundry.cast;
    if(s.kind==='cool'&&!c.poured)return 'Pull the west lever first';
    if(s.kind==='peal'&&!c.cooled)return c.poured?'Turn the east wheel':'Pour the bronze first';
    if((s.kind==='ride'||s.kind==='courtDoor')&&!c.rung)return 'Ring the great bell first';
    return ''
  }
  const earlyGate=(t,s)=>t.expedition?.stage<2&&['gate','winch','sluice'].includes(s.kind);
  function locked(t,s){
    if(earlyGate(t,s))return true;
    if(s.kind==='mast')return !t.expedition.ready&&!t.expedition.raised;
    if(s.lane==='forge'&&shiftLock(t,s))return true;
    if(s.kind==='liftCall')return !t.foundry.shortcut;
    if(needsSeal(t,s))return true;
    if(s.kind==='gate'&&t.rang&&!clear(t,'reinforcements'))return true;
    return !clear(t,s.key)
  }
  function guardHint(t,key,x){
    const watch=key==='guard'&&clear(t,key)&&t.rang&&!clear(t,'reinforcements');
    const p=post(t,watch?'reinforcements':key);
    if(!p||p.done)return '';
    let dx=Infinity;
    for(const e of p.actors||[])if(!e.gone&&abs(e.x-x)<abs(dx))dx=e.x-x;
    if(dx===Infinity)dx=p.x-x;
    if(abs(dx)<115)return '';
    const label=watch?'Watch':key==='court'?'Inner guard':'Guard';
    return label+'  ·  '+(dx<0?'← ':'')+Math.ceil(abs(dx)/10)+' m'+(dx>0?' →':'')
  }
  function sites(t,x){
    const nodes=t.roads[t.lane].sites;
    for(const s of nodes){
      s.done=!!t.taken[s.id]||!!t.breach&&(s.kind==='winch'||s.kind==='gate'||s.kind==='sluice');
      s.locked=locked(t,s);
      if(s.kind==='mast'||earlyGate(t,s)){
        s.text=s.kind!=='mast'||s.locked?expeditions.hint(t):
          t.expedition.raised?'Board at the forward mast':'Light the forward mast';
        continue
      }
      if(shiftNames[s.kind]){
        s.text=s.locked?shiftLock(t,s)||guardHint(t,s.key,x??s.x)||'Defeat the watch':shiftNames[s.kind];
        continue
      }
      if(s.kind==='liftCall'){
        s.text=s.locked?'Pull the chain atop the east gate':'Freight lift  ·  '+({street:'Street',roof:'Roof',below:'Drains'})[s.dest];
        continue
      }
      s.text=needsSeal(t,s)?sealHint(t,x??s.x):s.locked?(guardHint(t,s.key,x??s.x)||'Defeat the guards'):objectiveNames[s.kind]
    }
    return nodes
  }
  function attach(g,{msg,emit,mode,progress}){
    const d=g.drop,a=d.raid,t=a.town;
    function lane(which,x,fade=true){
      const road=t.roads[which];
      t.lane=which;t.from=road.from;t.to=road.to;
      d.room=which==='vault'?3:which==='spire'?4:which==='forge'?5:lanes.indexOf(which);d.node.platforms=road.platforms;
      if(t.foundry)t.foundry.rise=t.foundry.frameY=0;
      if(!fade)return;
      // A returning player must see a fresh windup before the first strike.
      for(const e of g.enemies){
        e.cast=e.dash=e.signal=null;e.push=e.attack=e.cover=0;e.blocking=false
      }
      g.x=x;g.cam=(which==='spire'||which==='vault')&&typeof W==='number'&&W>=520?0:x;
      g.enemies=[];g.hazards=[];g.packFocus=0;
      g.guard=Math.max(g.guard,1.1);g.tellGap=.55;
      t.cut=.38;mode('play');emit('district');emit('sound','door')
    }
    lane('street',t.landing,false);
    const court=post(t,'court'),roster=court.foes;
    // Raising the gate leaves the streets open. A detour for a standard
    // or the bell still counts until the keeper actually steps inside.
    function muster(){
      const method=t.breach;
      if(!method||t.inner)return;
      let n=method==='tunnel'?0:roster.length-(method==='roof'?1:0)-t.captured;
      if(method==='storm'&&t.rang&&!t.silenced)n++;
      court.skipped=n<=0;court.foes=roster.slice(0,Math.max(0,n));
      if(n>roster.length)court.foes.push(troops[t.index][0])
    }
    function breach(method){
      t.breach=method;t.opened=d.age;t.alert=0;muster();
      if(t.foundry){
        t.track=null;
        const upper=method==='roof',powered=t.foundry.shortcut||method==='tunnel';
        if(powered)t.roads.spire.platforms.push(Object.assign([-184,8,65,'lift'],{min:8,max:218,offset:-d.age,dy:0}));
        lane('spire',upper?104:-184);
        if(upper){g.stand=g.lift=124;t.foundry.rise=t.foundry.frameY=56}
        emit('sound','crumble');
        msg(upper?'Roof access  ·  Above the first flight':powered?'Freight lift  ·  Ride it up the west wall':'Climb the belfry  ·  Follow the brass steps');
        return true
      }
      if(method!=='storm'){
        lane('street',method==='tunnel'?t.gate+202:t.gate-42);
        if(method==='tunnel'){t.opened=d.age-1;t.inner=true}
      }
      emit('sound','crumble');emit('breach',t.gate);
      msg(method==='storm'?'The gate rises':method==='roof'?'The winch turns  ·  Guards scattered':'Past the watch  ·  Inside the keep');
      return true
    }
    function light(s){
      const bit=1<<(s.lamp-1),f=t.foundry;
      if(f.lit&bit)return false;
      f.lit|=bit;f.lampTime[s.lamp-1]=d.age;t.lamps++;
      for(const lamp of t.sites)if(lamp.lamp===s.lamp)t.taken[lamp.id]=true;
      if(t.taken[t.track])t.track=null;
      emit('sound','waylamp'+t.lamps);
      msg(['One family sheltered. Your fire burns more slowly.','Two families safe. The watch saves fuel.',
        "All three families safe. A ward awaits at Orra's door."][t.lamps-1],3.2);
      return true
    }
    function peal(){
      const c=t.foundry.cast;
      if(t.lane!=='forge'||!c.cooled||c.rung)return false;
      c.rung=true;
      const bell=t.roads.forge.sites.find(p=>p.kind==='peal');
      t.taken[bell.id]=true;
      if(t.track===bell.id)t.track=null;
      emit('sound','firstPeal');g.health=Math.min(g.max,g.health+2);emit('health');
      msg('The shift bell answers. Take the freight line east.',3);
      return true
    }
    function strike(swing,zones){
      if(t.lane!=='forge'||g.lift>42||!t.foundry.cast.cooled||t.foundry.cast.rung)return;
      const dx=-g.x*swing.dir;
      if(zones.some(z=>dx>=-z.back-9&&dx<=z.front+9))peal()
    }
    function use(s){
      if(!s||s.lane!==t.lane||s.done||t.taken[s.id]||locked(t,s)||abs(s.x-g.x)>s.radius||abs(s.y-g.lift)>=14)return false;
      if(s.kind==='mast'){
        const e=t.expedition;
        if(e.raised||e.stage!==1||t.inner||!e.ready||abs(g.x-e.mast)>28||g.lift)return false;
        e.raised=true;e.raisedAt=d.age;t.track=null;
        emit('sound','forwardMast');msg('Signal lit  ·  Board here to secure the landing',3.5);
        return true
      }
      if(s.kind==='alcove'||s.kind==='vaultExit'){
        const entering=s.kind==='alcove',target=t.roads[s.dest].sites.find(p=>p.dest===s.lane&&p.kind!=='liftCall');
        t.foundry.visited=true;
        if(t.track===s.id)t.track=null;
        lane(s.dest,target.x);g.stand=g.lift=target.y;
          if(entering)msg("The bellmaker  ·  Strike the crack in Orra's bell.",4);
        return true
      }
      if(s.dest){
        if(t.track===s.id)t.track=null;
        lane(s.dest,s.x);return true
      }
      if(s.kind==='gate'||s.kind==='winch'||s.kind==='sluice'){
        if(t.breach)return false;
        return breach(s.kind==='winch'?'roof':s.kind==='sluice'?'tunnel':'storm')
      }
      switch(s.kind){
        case 'summit':
          t.track=null;t.taken[s.id]=true;
          // The winch drops us behind the casters. A raised standard
          // sends part of the brass guard back out to the street.
          if(t.breach==='roof')t.named.casters.done=t.named.casters.skipped=true;
          if(t.captured)t.named.keepers.foes=t.named.keepers.foes.slice(0,1);
          lane('forge',t.breach==='roof'?-720:-1440);
          if(t.breach==='roof')g.lift=g.stand=93;
          msg(t.breach==='roof'?'Above the watch. Pull the ladle.':t.breach==='tunnel'?'Sluice open. The grates are cold.':'The last shift needs its bell.',2.6);return true;
        case 'waylamp':return light(s);
        case 'pour':
          t.foundry.cast.poured=true;
          msg('Bronze flows. Open the water wheel to the east.',2.8);emit('sound','castPour');break;
        case 'cool':
          t.foundry.cast.cooled=true;
          msg('The casting is cool. Return west and strike the bell.',3);emit('sound','quench');break;
        case 'peal':return peal();
        case 'ride':
          if(t.track===s.id)t.track=null;
          t.taken[s.id]=true;t.foundry.cast.trip={start:g.x,age:0};g.v=0;
          emit('sound','steamJet');return true;
        case 'courtDoor':
          t.track=null;t.taken[s.id]=true;
          lane('street',t.breach==='tunnel'?t.gate+202:t.gate-42);
          if(t.breach==='tunnel')t.inner=true;
          emit('breach',t.gate);
          msg(t.breach==='tunnel'?'A hidden way behind the watch':court.skipped?'The hall lies open':'Break the inner guard');return true;
        case 'coffer':
          a.embers+=3;msg('Bell coffer  ·  +3 embers');break;
        case 'chain':
          t.foundry.shortcut=true;
          for(const w of t.foundry.walls)if(w.release)w.open=true;
          for(const p of t.sites)if(p.kind==='chain')t.taken[p.id]=true;
          msg('Three gates raised  ·  Freight lift restored');emit('sound','door');break;
        case 'cache':
          a.wood+=3;a.embers+=2;msg('Pay chest  ·  +3 wood  ·  +2 embers');break;
        case 'resonance':case 'shelter':
          if(t.foundry.boon)return false;
          t.foundry.boon=s.kind;
          for(const p of t.roads.vault.sites)if(p.kind!=='vaultExit')t.taken[p.id]=true;
          if(s.kind==='shelter'){
            g.health=g.max;d.ward=true;emit('health');msg('Healed  ·  Ward renews at Orra’s door')
          }else msg('Resonance  ·  +1 damage per hit against Orra');
          emit('sound','bell');break;
        case 'seal':
          t.captured++;a.wood+=2;muster();
          msg('Ward claimed  ·  Fewer guards in the keep  ·  +2 wood');break;
        case 'alarm':
          t.silenced=true;t.alert=0;muster();
          msg(t.rang?'Bell silenced  ·  The lord falters':'Bell silenced  ·  No reinforcements');break;
        case 'healer':
          g.health=g.max;d.ward=true;emit('health');msg('Health restored  ·  One ward');break;
        case 'vault':
          t.treasure=2+2*t.size;a.embers+=t.treasure;
          msg('Treasury  ·  +'+t.treasure+' embers in the hold');break;
        case 'refuge':
          t.prisoner=true;a.food+=3;d.ward=true;msg('A survivor joins the crew  ·  +3 food and a ward');break;
        default:return false
      }
      if(t.foundry&&['alarm','seal','refuge'].includes(s.kind)){
        const route={alarm:'Roof',seal:'Street',refuge:'Drain'}[s.kind];
        msg(route+' vents shut',3.1);emit('sound','crumble')
      }
      t.taken[s.id]=true;
      if(t.taken[t.track])t.track=null;
      if(s.lane!=='forge')emit('sound',s.kind==='alarm'?'echo':'restore');
      emit('harvest',s.x,s.y);
      return true
    }
    function advance(dt){
      t.cut=Math.max(0,t.cut-dt);
      if(t.foundry){
        works(t,d.age,dt,g.x,emit);
        if(t.lane==='below'&&!t.foundry.chimed&&abs(g.x+175)<122){
          t.foundry.chimed=true;emit('sound','echo')
        }
        if(t.lane==='spire'){
          // Anchor the shot to the last landing or moving lift. The whole
          // jump arc fits above that mark, even when a dash hangs at the apex.
          const f=t.foundry;
          if(g.lift===g.stand)f.frameY=clamp(g.stand-68,0,280);
          // Look down sooner during a long fall. Keep that framing if a
          // dash interrupts the descent instead of panning back up.
          const fall=smooth(180,600,-g.vy);
          f.frameY=clamp(clamp(f.frameY,g.lift-118,g.lift-40-38*fall),0,280);
          f.rise=lerp(f.rise,f.frameY,1-Math.exp(-dt*(9+3*fall)))
        }
      }
      if(!t.rang&&!t.silenced&&!t.breach){
        if(!t.alert&&t.lane==='street'&&g.x>=t.threshold){
          t.alert=7;emit('sound','bell')
        }
        if(t.alert){
          t.alert=Math.max(0,t.alert-dt);
          if(!t.alert){
            t.rang=true;emit('sound','bell');msg('The watch answers  ·  Gate reinforced')
          }
        }
      }
      if(t.breach&&g.x>=t.gate+18&&!t.inner&&t.lane==='street'){
        t.inner=true;g.hazards=[];emit('sound','door')
      }
      if(t.inner&&!t.duel&&(court.done||court.skipped)&&g.x>=Math.max(t.gate+30,t.boss-246)){
        if(t.foundry?.boon==='shelter'||t.lamps===3)d.ward=true;
        t.duel=true;g.guard=Math.max(g.guard,.72)
      }
    }
    return {use,advance,strike}
  }
  function works(t,age,dt,x,emit){
    const b=t.foundry;
    if(t.lane==='forge'){
      const c=b.cast;
      if(c.poured)c.pourAge+=dt;
      if(c.cooled)c.coolAge+=dt;
      if(c.rung)c.ringAge+=dt
    }
    if(b.shortcut)b.openAge+=dt;
    // Each route can be made safe in its own way. Use simulation time so
    // opening the map or the inventory never burns a warning window.
    for(const h of b.hazards){
      const off=h.lane==='forge'?t.breach==='tunnel'||b.cast.cooled||!b.cast.poured:
        h.lane==='street'?t.captured:h.lane==='roof'?t.silenced:t.prisoner;
      const phase=(age+h.delay)%4,prev=h.phase;
      h.phase=off?'off':phase<2.1?'idle':phase<3.3?'warn':'hot';
      if(h.lane===t.lane&&h.phase!==prev&&abs(x-h.x)<175){
        if(h.phase==='warn')emit('sound','steamWarn');
        if(h.phase==='hot')emit('sound','steamJet')
      }
      h.progress=off?0:phase<2.1?phase/2.1:phase<3.3?(phase-2.1)/1.2:(phase-3.3)/.7;
      if(h.phase!=='hot')h.hit=false
    }
    for(const p of t.roads[t.lane].platforms)if(p[3]==='lift'){
      const period=t.lane==='spire'?7:4;
      const y=p.min+(p.max-p.min)*(.5-.5*Math.cos((age+p.offset)*2*Math.PI/period));
      p.dy=y-p[1];p[1]=y
    }
  }
  function hazardHit(g){
    const t=g.drop.raid.town;
    if(g.lift>=26||g.guard>0||g.evade>0)return false;
    for(const h of t.foundry.hazards)if(h.lane===t.lane&&h.phase==='hot'&&!h.hit&&abs(g.x-h.x)<h.w/2+2){
      h.hit=true;return true
    }
    return false
  }
  function occluded(t,x,other){
    return !!t.foundry?.walls.some(w=>w.lane===t.lane&&!w.open&&(x-w.x)*(other-w.x)<0)
  }
  function limits(t,age){
    if(t.lane!=='street')return [t.from,t.to];
    const court=post(t,'court');
    const closed=!t.breach||age-t.opened<.75;
    const min=t.duel?t.duelStart:t.inner?t.gate+18:t.west;
    const max=closed?t.gate-23:t.inner&&!court.done&&!court.skipped?t.courtEnd:t.limit;
    return [min,max]
  }
  function needsSeal(t,s){
    return !t.breach&&t.seals<t.required&&(s.kind==='gate'||s.kind==='winch'||s.kind==='sluice')
  }
  function sealHint(t,x){
    let dx=Infinity;
    for(const p of t.outposts){
      if(p.done||t.lane!==p.lane)continue;
      if(!p.actors){if(abs(p.x-x)<abs(dx))dx=p.x-x;continue}
      for(const e of p.actors)if(!e.gone&&abs(e.x-x)<abs(dx))dx=e.x-x
    }
    const tag='Watch seals  '+t.seals+'/'+t.required;
    return !Number.isFinite(dx)?tag+'  ·  V':abs(dx)<48?tag+'  ·  Fight':tag+'  '+(dx<0?'← ':'')+Math.ceil(abs(dx)/10)+' m'+(dx>0?' →':'')
  }
  function objective(t,x){
    if(t.royal?.title)return t.royal.title;
    if(t.lane==='spire')return t.foundry.rise>197?'East arch  ·  Great Foundry':'Climb to the high arch';
    if(t.lane==='forge'){
      const c=t.foundry.cast;
      if(!c.poured&&!t.named.casters.done)return guardHint(t,'casters',x)||'Clear the pouring floor';
      if(!c.poured)return 'Pour lever  ·  '+(x> -690?'West':'Climb');
      if(!c.cooled)return 'Cooling wheel  ·  '+(x>550?'West':'East');
      if(!c.rung)return abs(x)<=88?'Strike the bell':'Great bell  ·  '+(x<0?'East':'West');
      if(x<1050)return 'Courtyard  ·  East';
      return t.named.keepers.done?'Enter the courtyard':guardHint(t,'keepers',x)||'Defeat the brass guard'
    }
    if(t.lane==='vault')return t.foundry.boon?'Return through the arch':'Choose one blessing';
    if(t.alert>0)return 'Watch bell  ·  '+Math.ceil(t.alert)+'s';
    if(t.duel)return 'Face the lord';
    if(t.foundry&&!t.inner){
      if(t.lane==='street'&&x< -1725&&!(t.foundry.lit&1))return 'Red ribbon  ·  Light the lamp';
      const w=t.foundry.walls.find(w=>w.lane===t.lane&&!w.open&&abs(w.x-x)<w.y+77);
      if(w)return w.release?'Climb  ·  Pull the chain at the top':'W  ·  Jump up the steps';
      if(t.foundry.hazards.some(h=>h.lane===t.lane&&h.phase!=='off'&&abs(h.x-x)<100))return 'Steam  ·  Jump or dash';
      if(t.lane==='below'&&!t.foundry.visited&&abs(x+170)<118)return 'A chime echoes overhead…'
    }
    if(t.inner)return post(t,'court').done||post(t,'court').skipped?'Enter the great hall':guardHint(t,'court',x)||'Break the inner guard';
    if(t.expedition?.stage===0)return expeditions.hint(t);
    if(t.seals<t.required)return sealHint(t,x);
    if(t.expedition?.stage===1){
      const e=t.expedition,dx=e.mast-x;
      if(!e.ready)return expeditions.hint(t);
      if(t.lane!=='street')return 'Return to the street mast  ·  V';
      const label=e.raised?'Board at mast':'Light the mast';
      return abs(dx)<=28?label:label+'  '+(dx<0?'← ':'')+Math.ceil(abs(dx)/10)+' m'+(dx>0?' →':'')
    }
    if(t.lane==='below')return 'Sluice  ·  East';
    if(t.lane==='roof')return t.silenced?'Gate winch  ·  East':'Watch bell  ·  Gate winch';
    if(t.breach)return 'Into the keep';
    if(x>t.gate-325)return !clear(t,'guard')||t.rang&&!clear(t,'reinforcements')?guardHint(t,'guard',x)||'Break the gate guard':'Raise the gate  ·  E';
    return sizes[t.size]+'  ·  '+round((t.gate-x)/10)+' m to gate'
  }
  return {plan,zone,clear,post,ready,sites,attach,limits,objective,sizes,lanes,objectiveNames,locked,hazardHit,occluded}
})();
