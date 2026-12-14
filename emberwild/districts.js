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
    const formation=code=>[...code].map(k=>k==='v'?(index===1?'ray':index===2?'drake':'gleaner'):units[+k]);
    const post=(lane,x,code,key='',stage='road')=>{
      // Each post has a fixed patrol area. Commit rushes inside it from the
      // first frame of the warning, even when the keeper hugs a barrier.
      const road=t.roads[lane],leash=key&&stage!=='lord'?174:500;
      const left=stage==='lord'?t.duelStart:stage==='court'?gate+20:road.from+7;
      const right=stage==='lord'?t.limit-7:stage==='court'?t.courtEnd:lane==='street'?gate-22:road.to-7;
      const p={lane,x,key,stage,foes:formation(code),done:false,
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
    turn('roof',highStart);turn('below',lowStart);
    if(size)turn('roof',map(.585));
    if(size===2)turn('below',map(.695));
    turn('roof',map(.895));turn('below',map(.93));
    // One or both ward standards can be seized. Their posts are part of the
    // street patrol, so disarming a garrison means fighting for that ground.
    const standards=size===2?[.425,.765]:[.542];
    standards.forEach((fraction,i)=>{
      const x=map(fraction),key='ward'+i;
      post('street',x,size===0?'01':size===1?'02':i?'3v':'12',key)
      post('street',x,size===0?'1':size===1?'02':i?'3v':'12',key)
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
      [[.165,'0'],[.297,'01','3'],[.426,'1'],[.67,'01','2'],[.795,'2']],
      [[.115,'0'],[.195,'1v'],[.287,'02','21'],[.369,'01'],[.46,'3','30'],[.619,'1v'],[.708,'02','30'],[.797,'3'],[.873,'1v']],
      [[.083,'01'],[.15,'v1'],[.222,'03'],[.29,'12','21'],[.357,'v3','21'],[.502,'12'],[.564,'v0'],[.63,'v02','3v'],[.695,'3'],[.833,'32','3v'],[.905,'12']]
    ][size];
    for(const [fraction,code,reserve] of bands){
      const lead=code.includes('1')&&r()<.45?code.replace('1','v'):code;
      watch(post('street',map(fraction)+round(r(-22,22)),lead),reserve)
    }
    // The bell can be silenced before a fight at the gate. The high winch
    // needs three jumps, but never a purchased traversal ability.
    const bell=map(size===2?.335:.402);
    site('roof','alarm',bell,62);high('roof',bell,62);
    site('roof','winch',gate-52,93,{key:'winch'});
    high('roof',gate-52,93);
    watch(post('roof',map(.29),size?'v0':'1'),size?'21':'3');
    if(size>0)post('roof',map(.377),'v');
    watch(post('roof',map(.492),size===2?'12':'0v'),size===2?'21':size?'30':'');
    if(size===2)post('roof',map(.56),'3');
    watch(post('roof',map(.644),size===2?'v0':size?'12':'1'),size===2?'3v':size?'30':'2');
    if(size)post('roof',map(.73),size===2?'3v':'3');
    watch(post('roof',map(.822),size?'02':'01'),size===2?'3v':'');
    if(size===2)post('roof',map(.905),'v');
    post('roof',gate-165,size===2?'132':size?'13':'01','winch');
    // The lower route loses the alarm entirely, at the cost of a defended
    // canal and a longer detour if you want both the captive and the hoard.
    const refuge=map(.466),vault=map(.746);
    site('below','refuge',refuge,0,{key:'cage'});
    if(size)post('below',map(.383),'v0');
    watch(post('below',refuge+32,size===2?'10':size?'1v':'01','cage'),size?'21':'3');
    site('below','vault',vault,62,{key:'vault'});high('below',vault,62);
    watch(post('below',vault,size===2?'23':size?'v1':'01','vault'),size===2?'3v':size?'30':'2');
    watch(post('below',map(.562),size===2?'v1':size?'02':'1'),size===2?'21':size?'30':'');
    if(size)post('below',map(.654),size===2?'3v':'1');
    watch(post('below',map(.852),size?'03':'2'),size===2?'3v':'');
    if(size===2)post('below',map(.918),'1v');
    site('below','sluice',gate-25,0,{key:'drain'});
    post('below',gate-99,size===2?'3v1':size?'3v':'10','drain');
    const gatePost=gate-(size?137:114);
    post('street',gatePost,['12','132','132'][size],'guard');
    site('street','gate',gate-36,0,{key:'guard',radius:35});
    post('street',gate-246,['0','v1','1v2'][size],'reinforcements','alarm');
    post('street',gate+145,['0','1v','13v'][size],'court','court');
    post('street',t.boss,'4','lord','lord');
    if(size)for(const x of [t.boss-128,t.boss+112])high('street',x,31);
    return t
  }
  function zone(t,x){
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
    roof:'Climb to the rooftops',below:'Enter the undercroft',backstreet:'Return to the street'
  };
  function locked(t,s){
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
      s.text=needsSeal(t,s)?sealHint(t,x??s.x):s.locked?(guardHint(t,s.key,x??s.x)||'Defeat the guards'):objectiveNames[s.kind]
    }
    return nodes
  }
  function attach(g,{msg,emit,mode,progress}){
    const d=g.drop,a=d.raid,t=a.town;
    function lane(which,x,fade=true){
      const road=t.roads[which];
      t.lane=which;t.from=road.from;t.to=road.to;
      d.room=lanes.indexOf(which);d.node.platforms=road.platforms;
      if(!fade)return;
      // A returning player must see a fresh windup before the first strike.
      for(const e of g.enemies){e.cast=e.dash=null;e.push=e.attack=0}
      g.x=x;g.cam=x;g.enemies=[];g.hazards=[];g.packFocus=0;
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
      if(method!=='storm'){
        lane('street',method==='tunnel'?t.gate+202:t.gate-42);
        if(method==='tunnel'){t.opened=d.age-1;t.inner=true}
      }
      emit('sound','crumble');emit('breach',t.gate);
      msg(method==='storm'?'The gate rises':method==='roof'?'The winch turns  ·  Guards scattered':'Past the watch  ·  Inside the keep');
      return true
    }
    function use(s){
      if(!s||s.lane!==t.lane||s.done||t.taken[s.id]||locked(t,s)||abs(s.x-g.x)>s.radius||abs(s.y-g.lift)>=14)return false;
      if(s.dest){lane(s.dest,s.x);return true}
      if(s.kind==='gate'||s.kind==='winch'||s.kind==='sluice'){
        if(t.breach)return false;
        return breach(s.kind==='winch'?'roof':s.kind==='sluice'?'tunnel':'storm')
      }
      switch(s.kind){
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
      t.taken[s.id]=true;emit('sound',s.kind==='alarm'?'echo':'restore');emit('harvest',s.x,s.y);
      return true
    }
    function advance(dt){
      t.cut=Math.max(0,t.cut-dt);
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
        t.duel=true;g.guard=Math.max(g.guard,.72);emit('sound','bell');
        msg(a.lord,1.9)
      }
    }
    return {use,advance}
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
    if(t.alert>0)return 'Watch bell  ·  '+Math.ceil(t.alert)+'s';
    if(t.duel)return 'Face the lord';
    if(t.inner)return post(t,'court').done||post(t,'court').skipped?'Enter the great hall':guardHint(t,'court',x)||'Break the inner guard';
    if(t.seals<t.required)return sealHint(t,x);
    if(t.lane==='below')return 'Sluice  ·  East';
    if(t.lane==='roof')return t.silenced?'Gate winch  ·  East':'Watch bell  ·  Gate winch';
    if(t.breach)return 'Into the keep';
    if(x>t.gate-325)return !clear(t,'guard')||t.rang&&!clear(t,'reinforcements')?guardHint(t,'guard',x)||'Break the gate guard':'Raise the gate  ·  E';
    return sizes[t.size]+'  ·  '+round((t.gate-x)/10)+' m to gate'
  }
  return {plan,zone,clear,post,ready,sites,attach,limits,objective,sizes,lanes,objectiveNames,locked}
})();
