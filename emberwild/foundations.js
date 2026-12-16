'use strict';
// Permanent landmarks on the home island. Save the work completed, never
// references to the enemies, falling trees or scenery from a live map.
const foundations=(()=>{
  const lot=578,cart=1580,throne=-1250,door=-153,desk=22;
  const fruitX=[-1450,-1150,-935],fire=135;
  const order=['start','sticks','stoneOffer','stone','bridgeOffer','bridge','kingOffer','king','built'];
  const count=n=>(n&1)+(n>>1&1)+(n>>2&1);
  const funded=q=>q.paidSticks===3&&q.paidStone===3;
  const fresh=()=>({
    quest:'start',fruit:[0,0,0],sticks:0,stone:0,paidSticks:0,paidStone:0,treeHits:Array(6).fill(0),regrow:Array(6).fill(0),
    rockHits:[0,0,0],bells:0,chime:false,felled:0,bridge:false,crown:false,built:false,cart:false,house:0,path:0
  });
  function valid(s){
    const q=s.town,stock=(n,k)=>Number.isInteger(n)&&n>=0&&n<=k;
    const list=(a,n,f)=>Array.isArray(a)&&a.length===n&&a.every(f);
    if(!q||!stock(q.sticks,999)||!stock(q.stone,999)||!stock(q.paidSticks,3)||
      !stock(q.paidStone,3)||!stock(q.house,q.quest===undefined?3:10)||!stock(q.path,5)||!stock(q.bells,7)||!stock(q.felled,7)||
      !['chime','bridge','crown','built','cart'].every(k=>typeof q[k]==='boolean')||
      !list(q.regrow,6,t=>Number.isFinite(t)&&t>=0&&t<=150)||
      !list(q.treeHits,6,(n,i)=>stock(n,i<3?2:3)&&!(n&&q.regrow[i]))||
      !list(q.rockHits,3,(n,i)=>stock(n,1)&&!(n&&s.mine?.ore[i]))||
      s.stage&&(!s.mine||!s.regrow)||q.cart&&!s.mine?.cleared)return false;
    if(q.bells&&!funded(q)||q.chime&&q.bells!==7||q.felled&&!q.chime||q.bridge&&count(q.felled)<2||
      q.crown&&!q.bridge||q.built&&!q.crown||q.house&&!q.built)return false;
    const old=q.quest===undefined;
    for(let site=1;site<=q.house-(old?1:6);site++)if(!(s.hearths&1<<site))return false;
    if(!old){
      const step=order.indexOf(q.quest);
      if(step<0||!list(q.fruit,3,t=>Number.isFinite(t)&&t>=0&&t<=100)||
        !q.crown&&q.fruit.some(Boolean)||(step===0)!==(s.stage===0)||
        (step>=2)!==(q.paidSticks===3)||(step>=4)!==funded(q)||
        step<5&&q.bells||(step>=6)!==q.bridge||step<7&&(q.crown||q.path===3)||
        (step===8)!==q.built)return false
    }
    if(q.path&&!s.stage||q.path===2&&!q.chime||q.path===3&&!q.bridge||q.path===5&&!q.built)return false;
    // Keepers with a working skyship can do the whole quest on their
    // return, without surrendering voyages or being granted the crown.
    return s.stage===5||s.stage<2&&!funded(q)||s.stage===3&&!q.built||s.stage===4&&q.built
  }
  // Old saves have no offer state. Preserve accepted work, including a
  // keeper already over the bridge, and credit each finished building.
  function migrate(s){
    const q=s.town;
    q.fruit=[0,0,0];
    if(q.house)q.house+=5;
    q.quest=q.built?'built':q.crown||q.path===3?'king':q.bridge?'kingOffer':
      q.bells?'bridge':funded(q)?'bridgeOffer':q.paidSticks===3?
        (q.path===4||q.paidStone||s.stage===3?'stone':'stoneOffer'):s.stage?'sticks':'start'
  }
  function attach(g,old){
    const s=g.campaign;
    const earlier=s.town?.quest===undefined;
    if(!s.town){
      const q=s.town=fresh();
      if(old&&s.stage<5){
        // Count every pre-update branch and seam. Old grate and lantern
        // work is retained, even for a keeper in the middle of the walk.
        q.paidSticks=count(s.wood);
        q.paidStone=Math.min(3,(s.mine?.iron||0)+(s.mine?.mended?2:0));
        if(s.stage===2){s.wood=0;s.stage=1}
        if(s.stage===4)s.stage=3
        if(s.stage===1)g.x=g.cam=-116;
        else if(s.stage===3)g.x=g.cam=lot
      }
    }else s.town=JSON.parse(JSON.stringify(s.town));
    if(s.stage){
      s.mine??=campaign.supplies(s.stage>=4);
      s.regrow??=[0,0,0]
    }
    if(earlier)migrate(s);
    if(s.town.path&&g.mode==='play')place(g,s.town.path)
  }
  function place(g,path,x,face){
    const q=g.campaign.town;
    q.path=path;
    g.mounted=false;g.enemies=[];g.hazards=[];g.grove=path>=1&&path<=3?path-1:0;
    g.hall=path===5;g.mine=path===4;g.woods=path>0&&path<4;
    delete g.splinters;delete g.chop;delete g.chip;delete g.slimeKing;
    g.x=x??(g.hall?-112:g.mine?65:g.woods?-62:lot);
    g.cam=g.hall?0:g.x;g.facing=face??(g.woods?-1:1);g.guard=1.6;
    if(g.mine)caveLife.reset(g);
    if(g.woods)mosslings.reset(g)
  }
  function travel(g,o,fallen){
    const q=g.campaign.town;
    if(fallen){
      place(g,0,0);g.health=g.max;
      return 'Nell carried you home. Your materials are safe.'
    }
    if(o.kind==='hall'){
      place(g,g.hall?0:5);return g.hall?'Town Hall  ·  Bram’s workshop':'Sanctuary'
    }
    if(o.kind==='cart'){
      const haul=!q.cart;
      if(haul){q.stone=Math.min(999,q.stone+3);q.cart=true}
      place(g,0,540);return haul?'Quarry cart  ·  +3 stone for the village':'Quarry cart  ·  Sanctuary'
    }
    if(o.kind==='liftHome'){
      place(g,0,33);return 'Back in Sanctuary  ·  Nell is waiting at the garden'
    }
    if(o.kind==='throne'){
      place(g,0,532);return 'The old root road leads to Bram.'
    }
    if(o.kind==='mine'){
      if(g.mine){place(g,1,mine.forest+32,1);return woodland.names[0]}
      place(g,4);return 'Abandoned Mine  ·  Strike the silver seams twice'
    }
    const west=!g.woods||o.grove>g.grove;
    if(o.grove<0){place(g,0,-118);return 'Sanctuary'}
    place(g,o.grove+1,west?-62:-1422,west?-1:1);
    return woodland.names[g.grove]
  }
  function villager(g,q){
    const bo=q.quest==='stoneOffer',role=bo?'carpenter':'gardener';
    const actor=homeLife.cast(g,homeLife.view(g)).find(a=>a.role===role);
    return {kind:'builder',quest:q.quest,actor,x:actor?.x??(bo?718:67),text:bo?'Bo  ·  Gate carpenter':'Nell  ·  Garden',person:bo?'bo':'nell'}
  }
  function point(g,x){
    const s=g.campaign,q=s.town;
    if(!q||g.floor||g.drop)return;
    const by=(at,d=25)=>Math.abs(x-at)<=d;
    const hit=(kind,x,text)=>({kind,x,text});
    if(g.hall){
      if(by(door))return hit('hall',door,'Outside');
      if(by(desk,38))return hit('projects',desk,'Bram  ·  House plans');
      return
    }
    if(g.mine){
      if(by(cart,33))return hit('cart',cart,s.mine.cleared?q.cart?'Ride to town':'Take stone and ride home':'Defeat Stoneheart first');
      return
    }
    if(g.woods){
      if(!g.grove&&by(mine.forest,26)&&!mine.open(g))
        return hit('closedMine',mine.forest,q.quest==='stoneOffer'?'Ask Bo about the mine':'Take the sticks to Bram first');
      if(g.grove===2&&q.crown&&by(throne,47))return hit('throne',throne,'Root road to town');
      if(!by(woodland.next,32))return;
      if(!g.grove&&!q.chime)return hit('chime',woodland.next,q.quest!=='bridge'?'Help the town first':q.bells===7?'Hang the wind chimes':'Lost bells  '+count(q.bells)+' / 3');
      if(g.grove===1&&q.quest==='kingOffer')return hit('liftHome',woodland.next,'Ride back to Nell');
      if(g.grove===1&&!q.bridge)return hit('bridge',woodland.next,count(q.felled)>=2?'Build bridge  ·  4 sticks':'Fell two Highroots');
      return
    }
    if(q.quest==='stone'&&by(fire,29)){
      const have=Math.min(3,q.stone+q.paidStone);
      return hit('ignite',fire,have===3?'Light the furnace':'Furnace  ·  Stone '+have+' / 3')
    }
    if(q.quest==='stoneOffer'||q.quest==='kingOffer'){
      const p=villager(g,q);
      if(by(p.x))return p
    }
    if(by(lot,23))return q.built?hit('hall',lot,'Enter Town Hall'):{...hit('builder',lot,'Bram  ·  Builder'),person:'bram',quest:q.quest}
  }
  function bell(g,i,emit,progress){
    const q=g.campaign?.town;
    if(!q||!g.woods||g.grove||q.quest!=='bridge'||!funded(q)||!Number.isInteger(i)||i<0||i>=3||q.bells&1<<i)return false;
    q.bells|=1<<i;
    emit('sound','waylamp'+count(q.bells));
    emit('message',q.bells===7?'Three bells  ·  Hang them at the west arch':'Lost bell  ·  '+count(q.bells)+' / 3',2.8);
    progress();return true
  }
  function victory(g,emit,progress){
    const q=g.campaign?.town;
    if(!q||q.quest!=='king'||!q.bridge||q.crown||!g.woods||g.grove!==2)return false;
    q.crown=true;
    emit('sound','firstPeal');emit('message','Crownstone found  ·  The berry grounds are free',4);
    progress();return true
  }
  function buildPath(g,kind){
    const q=g.campaign.town;
    if(q.quest!=='bridge')return;
    if(kind==='chime'&&q.bells===7&&!q.chime){
      q.chime=true;g.health=g.max;
      return 'The wind sings again. The path to Highroot is open.'
    }
    if(kind==='bridge'&&count(q.felled)>=2&&!q.bridge&&q.sticks>=4){
      q.sticks-=4;q.bridge=true;q.quest='kingOffer';g.health=g.max;
      return 'Bridge repaired  ·  Ride home to meet Nell'
    }
  }
  function talk(g,p={}){
    const q=g.campaign.town;
    const line=(line,note,offer)=>({name:'Bram',actor:{role:'carpenter',dir:1,action:'idle',builder:true},title:'Town builder',line,note,offer});
    if(p.person==='bo')return {
      name:'Bo',actor:p.actor,title:'Gate carpenter',
      line:'Bram’s got the timber. Now we need a fire to bend it. Our furnace cracked in the frost.',
      note:'The mine is open, just past the forest pond. Strike each silver seam twice. Fit three stones at the furnace by your house.',
      offer:'Rekindle the flame'
    };
    if(p.person==='nell')return {
      name:'Nell',actor:p.actor,title:'Kitchen garden',
      line:'I took a basket over your bridge this morning. The King Slime chased me all the way back. Nobody can forage in Crownwood.',
      note:'Will you drive him out? The old Crownstone is caught in his crown. Bring it to Bram for the hall.',
      offer:'Free the berry grounds'
    };
    if(q.quest==='start')return line('I’ve got the plans. Nell has a better eye for timber than I ever will.','Find her at the garden fence.');
    if(q.quest==='sticks'){
      const n=Math.min(3-q.paidSticks,q.sticks);
      return line('The storm took the hall clean off the island. I’ll use the straight sticks for the first frame.',
        'On site  ·  '+q.paidSticks+' / 3 sticks. Look for green ribbons in Whispering Woods.',
        n?'Give '+n+' stick'+(n>1?'s':''):null)
    }
    if(q.quest==='stoneOffer')return line('The timbers are ready. Bo came by looking for you.', 'He’s just east of here at the gate.');
    if(q.quest==='stone')return line('A cold furnace won’t do us much good. Bo knows how to get it going.', 'Three stones from the forest mine should seal the cracks.');
    if(q.quest==='bridgeOffer')return line('See that frame? We’ll have a hall again soon. But the foragers can’t get across Highroot ravine. Will you mend the bridge?',
      'The path is sealed. Recover three bells from the ringing slimes and hang them at the west arch. Cut two Highroots for beams.',
      'Repair the bridge');
    if(q.crown)return line('Look at those berry stains! You’ve brought the foragers home and found our missing Crownstone.',
      'I’ll keep a desk here for your house plans.','Set the Crownstone');
    if(q.bridge)return line('I heard that bridge settle all the way from here.', q.quest==='kingOffer'?'Nell came running back from the grove. Find her at the garden.':'Cross Highroot into Crownwood. Watch where his shadow falls.');
    if(q.chime)return line('The old ropes are good. We need new beams.', 'Fell two thick trees in Highroot Grove. Use four sticks at the broken bridge.');
    return line('The arch opens to the sound of three bells. Now they’re bouncing all over the forest.',
      'Find the ringing slimes in Whispering Woods. Hang their bells at the arch.')
  }
  function ignite(g){
    const s=g.campaign,q=s.town,cost=3-q.paidStone;
    if(point(g,g.x)?.kind!=='ignite'||q.stone<cost)return;
    q.stone-=cost;q.paidStone=3;q.quest='bridgeOffer';
    if(s.stage<3){s.stage=3;s.wood=7}
    g.realm.embers=Math.max(6,g.realm.embers);
    g.kindledAge=0;g.hallAge=0;g.health=g.max;
    return 'The flame catches  ·  Meet Bram at the new frame'
  }
  function deliver(g,task){
    const s=g.campaign,q=s.town,p=point(g,g.x);
    if(p?.kind!=='builder'||task&&(task.person!==p.person||task.quest!==q.quest))return;
    if(p.person==='bo'){
      q.quest='stone';
      return 'Mine open  ·  Find the entrance beyond the forest pond'
    }
    if(p.person==='nell'){
      q.quest='king';g.health=g.max;
      return 'Cross the bridge into Crownwood  ·  Free the berry grounds'
    }
    if(q.quest==='sticks'){
      const n=Math.min(3-q.paidSticks,q.sticks);
      if(!n)return;
      q.paidSticks+=n;q.sticks-=n;
      if(q.paidSticks<3)return 'Bram stacked the sticks  ·  '+q.paidSticks+' / 3';
      q.quest='stoneOffer';
      return 'Timber delivered  ·  Speak to Bo at the east gate'
    }
    if(q.quest==='bridgeOffer'){
      q.quest='bridge';
      return 'Repair the bridge  ·  Find three ringing slimes in the woods'
    }
    if(q.quest!=='king'||!q.crown)return;
    q.built=true;q.quest='built';g.hallAge=0;g.health=g.max;
    if(s.stage<5){
      s.stage=4;s.mine.mended=true;
      g.realm.embers=Math.max(14,g.realm.embers);
      g.realm.wood=Math.min(1e9,g.realm.wood+2);
      if(s.lantern===1)s.lantern=2
    }
    return 'Town Hall complete  ·  Step inside to see Bram’s house plans'
  }
  function goal(g){
    const s=g.campaign,q=s.town,m=s.mine;
    const at=(x,text)=>({x,text}),home=woodland.home,west=woodland.next;
    const worked=funded(q),tree=g.woods&&woodland.nearest(g);
    if(!s.stage)return at(67,'Talk to Nell at the garden');
    if(g.hall)return at(desk,'Bram  ·  House plans');
    if(g.mine){
      if(m.cleared&&g.x>1170)return at(cart,q.cart?'Quarry cart to town':'Recover the quarry cart');
      if(!m.cleared&&g.x>1160)return at(1430,'Stoneheart  ·  Guard of the quarry');
      const seam=mine.nearest(g);
      if(q.quest==='sticks')return at(mine.home,'Return to the woods for sticks');
      if(q.quest==='stoneOffer')return at(mine.home,'Return home to talk to Bo');
      if(!worked&&q.paidStone+q.stone<3)return at(seam?.x??mine.home,'Strike seams twice  ·  Stone '+(q.paidStone+q.stone)+'/3');
      if(!worked)return at(mine.home,'Take the stone back to the woods');
      if(s.flight===1&&m.iron<1)return at(seam?.x??mine.home,'Iron for the lift');
      return at(g.x,'Quarry  ·  '+q.stone+' stone  ·  '+m.iron+' iron')
    }
    if(!worked){
      const wood=q.paidSticks+q.sticks,stone=q.paidStone+q.stone;
      if(q.quest==='sticks'){
        if(g.woods)return wood<3?at(tree?.x??home,'Cut ribboned branches  ·  Sticks '+wood+'/3'):at(home,'Bring the sticks east to Bram');
        return wood>=3?at(lot,'Give Bram three sticks'):at(woodland.gate,'Whispering Woods  ·  Sticks '+wood+'/3')
      }
      if(q.quest==='stoneOffer')return g.woods?at(home,'Return east to Bo'):at(villager(g,q).x,'Talk to Bo at the east gate');
      if(g.woods)return stone<3?at(mine.forest,'Enter the hillside mine'):at(home,'Take the stone home to the furnace');
      return stone<3?at(woodland.gate,'Mine in the woods  ·  Stone '+stone+'/3'):at(fire,'Light the furnace  ·  Three stones')
    }
    if(s.lantern===1&&!g.woods)return at(366,'Walk Pip to the inn');
    if(q.quest==='bridgeOffer')return g.woods?at(home,'Return east to Bram'):at(lot,'Talk to Bram by the new frame');
    if(q.quest==='kingOffer'){
      if(g.woods)return g.grove?at(west,'Ride back to Nell from the bridge'):at(home,'Return to Nell in town');
      return at(villager(g,q).x,'Meet Nell at the garden')
    }
    if(!q.crown){
      if(!g.woods)return at(woodland.gate,q.bridge?'Free the berry grounds in Crownwood':q.chime?'Highroot  ·  The broken crossing':'Recover three bells in the woods');
      if(!q.chime){
        const i=[0,1,2].find(i=>!(q.bells&1<<i));
        return i===undefined?at(west,'Hang the bells at the arch'):at(g.nests?.[i]?.slime?.x??mosslings.roots[i],'Ringing slimes  ·  '+count(q.bells)+'/3 bells')
      }
      if(!g.grove)return at(west,'West to Highroot Grove');
      if(!q.bridge){
        const next=woodland.trees(g).find(p=>!(q.felled&p.id));
        return count(q.felled)<2?at(next?.x??west,'Fell thick trees  '+count(q.felled)+'/2'):
          q.sticks<4?at(tree?.x??home,'Gather four sticks for the bridge'):at(west,'Repair the bridge  ·  4 sticks')
      }
      if(g.grove===1)return at(west,'Cross into Crownwood');
      return g.slimeKing?.awake?at(g.x,'King Slime  ·  Jump the golden marks'):at(throne,'Find the King Slime')
    }
    if(!q.built)return g.woods?g.grove===2?at(throne,'Root road back to town'):at(home,'Take the Crownstone east'):at(lot,'Give Bram the Crownstone');
    if(g.woods){
      if(s.flight===1&&!m.iron)return g.grove?at(home,'East to Whispering Woods'):at(mine.forest,'Mine iron for the lift');
      return at(g.x,woodland.names[g.grove]+'  ·  '+q.sticks+' sticks')
    }
    if(s.stage===4)return at(924,'Collect Bo’s satchel at the pier');
    if(s.flight===0)return firstLight.timber(g)>=2?at(924,'Brace the hull  ·  2 wood'):at(woodland.gate,'Gather sticks for the hull');
    if(s.flight===1)return m.iron?at(965,'Fix the lift  ·  1 iron'):at(woodland.gate,'Find iron in the forest mine');
    if(s.flight===2)return at(960,'Enter the Sky Dock observatory');
    return null
  }
  // The book reads the same milestones as the world. No second log to
  // keep in sync on a reload, a partial delivery or a return from a raid.
  function journal(g){
    const s=g.campaign,q=s.town,n=order.indexOf(q.quest),pages=[];
    const add=(id,title,from,location,story,done,...steps)=>{
      // Before speaking to the next villager only reveal the meeting.
      const offer=!done&&({start:'sticks',stoneOffer:'stone',bridgeOffer:'bridge',kingOffer:'king'})[q.quest]===id;
      pages.push({id,title,from,location,story,done,picture:id==='king'&&offer?'bridge':id,
        steps:(offer?steps.slice(0,1):steps).map(([text,ok])=>({text,done:done||!!ok}))})
    };
    const tally=(name,have,need)=>[name+'  '+Math.min(have,need)+' / '+need,have>=need];
    const sticks=Math.min(3,q.paidSticks+q.sticks),stone=Math.min(3,q.paidStone+q.stone);
    add('sticks','The first timbers','Nell','Whispering Woods',
      n?'Green ribbons mark the dry branches west of home. Take the sticks to Bram by the market, east of the furnace.':
        'The storm took the town hall. Nell is waiting by the kitchen garden, just east of your door.',n>=2,
      ['Speak to Nell at the garden',n],tally('Cut ribboned branches',sticks,3),tally('Give sticks to Bram',q.paidSticks,3));
    if(n>=2)add('stone','A spark in the ash','Bo','Forest mine',
      n===2?'The timbers are stacked. Bo needs a hand with the cold furnace. Find him at the town gate east of Bram.':
      'The mine lies just west of the pond in Whispering Woods. Hit silver seams twice. Bring the stone to the furnace by your house.',n>=4,
      ['Speak to Bo at the east gate',n>=3],tally('Gather stones',stone,3),['Relight the furnace in town',funded(q)]);
    if(n>=4)add('bridge','The broken crossing','Bram','Highroot Grove',
      n===4?'The furnace is warm and the hall is taking shape. Stop by the frame near the market. Bram has news from the west.':
      'Three ringing slimes carry the bells for the west arch. Hang them to enter Highroot, then cut two thick trees for the bridge.',q.bridge,
      ['Talk to Bram at the frame',n>=5],['Ring the west arch  ·  '+count(q.bells)+' / 3 bells',q.chime],
      tally('Fell Highroots',count(q.felled),2),['Repair bridge  ·  '+(q.bridge?4:Math.min(4,q.sticks))+' / 4 sticks',q.bridge]);
    if(n>=6)add('king','The berry grounds','Nell','Crownwood',
      n===6?'The bridge stands again, but the foragers came back empty-handed. Ride east from the crossing to see Nell by the garden.':
      'The King Slime has driven the foragers out. Follow the path west over the bridge. His crown holds the missing stone for Town Hall.',q.built,
      ['Meet Nell at the garden',n>=7],['Defeat the King Slime',q.crown],['Set the Crownstone with Bram',q.built]);
    if(s.lantern)add('pip','A lantern for Jun','Pip','Sanctuary',
      'Pip is trying to keep a little paper lantern dry. Walk with him to the inn, just past the forge.',s.lantern===2,
      ['Meet Pip',true],['Walk Pip to the inn',false]);
    if(q.built){
      const current=houseProjects.quote(g);
      for(const [i,p] of houseProjects.plans.entries()){
        if(i>q.house)break;
        const done=i<q.house;
        const needs=done?[[p.sticks+' sticks and '+p.stone+' stones',true],...(p.site?[[p.item,true]]:[])]:
          current.stock.map(([,label,have,need])=>tally(label,have,need));
        const hint=!done&&p.site&&!(s.hearths&1<<p.site)?' '+current.stock[2][4]:'';
        add('house'+(i+1),p.name,'Bram','Town Hall  ·  '+(i+1)+' / 10',
          done?p.done:p.detail+hint,done,...needs,['Turn in at Bram’s workbench',done])
      }
    }
    if(q.built||s.stage===5){
      const flight=s.stage===5?s.flight??4:-1;
      add('ship','A ship of our own','Bo','Sky Dock',
        'Bo left a satchel at the pier east of the gate. Brace the hull, then use iron from the forest mine to mend the lift.',flight>=2,
        ['Take Bo’s satchel at the pier',flight>=0],['Brace the hull with two wood',flight>=1],['Fix the lift with one iron',flight>=2]);
      if(flight>=2)add('flight','A light in the fog','Bo','Observatory',
        'Step inside the Sky Dock and look east through the telescope. Follow the answering light on your chart.',flight>=4,
        ['Find the signal in the telescope',flight>=3],['Follow the light on the chart',flight>=4]);
      if(flight>=4&&!s.legacy)for(let i=0;i<6;i++){
        const bit=1<<(i+1),v=s.expeditions?.[i],done=!!(s.hearths&bit);
        if(!done&&!v&&!(g.realm.scouted&bit))continue;
        const place=shores[i].name;
        add('island'+(i+1),place,'Sanctuary','Expedition',
          'Bring food or timber home to establish camp. Earn seals, help the locals and raise the forward mast to reach the keep.',done,
          ['Establish shore camp',v?.stage>=1],['Raise the forward mast',v?.stage>=2],['Bring the hearth home',done])
      }
    }
    return pages.sort((a,b)=>Number(a.done)-Number(b.done))
  }
  function mark(c,g,cam,w,t){
    const s=g.campaign,q=s.town;
    if(!s.stage||g.mine)return;
    if(g.woods){
      if(q.crown&&Math.abs(throne-cam)<w/2)firstLight.beacon(c,throne-cam,133,t);
      return
    }
    if(g.hall){
      firstLight.beacon(c,door-cam,151,t);
      if(q.house<10)firstLight.beacon(c,desk-cam,160,t);
      return
    }
    if(q.quest==='stoneOffer'||q.quest==='kingOffer')firstLight.beacon(c,villager(g,q).x-cam,168,t);
    if(q.quest==='stone')firstLight.beacon(c,fire-cam,155,t);
    const x=lot-cam;
    if(Math.abs(x)>w/2+84)return;
    if(!q.built&&(q.crown||q.quest==='sticks'||q.quest==='bridgeOffer'))firstLight.beacon(c,x,160,t);
    const age=g.hallAge;
    if(age==null||age>2.6||!t)return;
    // Sparks from the joinery, then a brief shower of gold at completion.
    for(let i=0;i<24;i++){
      const u=(age-i%7*.1)*.72;
      if(u<0||u>1)continue;
      const a=x+Math.sin(i*17)*u*(q.built?103:47);
      const y=(q.built?127:192)-Math.sin(Math.PI*u)*(i%5+2)*9+u*u*58;
      speck(c,Math.round(a),Math.round(y),u<.5?2:1,i%3?'#ffd66f':'#ffffdf')
    }
  }
  return {mark,valid,fresh,attach,place,travel,point,bell,victory,buildPath,talk,deliver,goal,funded,lot,cart,throne,fruitX,ignite,journal}
})();
