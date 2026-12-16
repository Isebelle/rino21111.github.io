'use strict';
// One keeper, one history. Access comes from deeds, never elapsed time.
const campaign=(()=>{
  const endings=['The Common Sky','Open Doors','Last Light','Unquiet Shores'];
  const count=n=>{let k=0;for(let i=1;i<=6;i++)if(n&1<<i)k++;return k};
  const flags=n=>Number.isInteger(n)&&n>=0&&n<=126&&!(n&1);
  // Keep existing satchels and journeys intact on migration. Older saves at
  // the pier have already made their agreement with Bo.
  function supplies(mended=false){
    return {mended,cleared:false,iron:0,wood:0,food:0,ore:[0,0,0],fruit:[0,0]}
  }
  function storesValid(m,stage,town){
    const stock=(n,cap)=>Number.isInteger(n)&&n>=0&&n<=cap;
    const clocks=(v,k,n)=>Array.isArray(v)&&v.length===k&&v.every(t=>Number.isFinite(t)&&t>=0&&t<=n);
    return !!m&&stage>=(town?1:3)&&typeof m.mended==='boolean'&&typeof m.cleared==='boolean'&&
      (!m.mended||stage>=(town?3:4))&&(stage<5||m.mended)&&(!m.cleared||stage>=(town?1:4))&&
      stock(m.iron,99)&&stock(m.wood,6)&&stock(m.food,6)&&clocks(m.ore,3,120)&&clocks(m.fruit,2,100)
  }
  function valid(s){
    if(!s||s.version!==1||typeof s.legacy!=='boolean'||!Number.isInteger(s.stage)||s.stage<0||s.stage>5||
        !Number.isInteger(s.wood)||s.wood<0||s.wood>7||s.stage===0&&s.wood!==0||
        (s.stage>=2)!==(s.wood===7)||!flags(s.allies)||!flags(s.hearths)||s.allies&~s.hearths||
        !Number.isSafeInteger(s.returns)||s.returns<0||s.returns>1e9||
        s.stage<5&&(s.legacy||s.returns||s.hearths)||!settlements.valid(s.ledger))return false;
    if(s.town!==undefined&&!foundations.valid(s))return false;
    if(s.expeditions!==undefined&&(s.stage!==5||s.legacy||!expeditions.valid(s.expeditions)))return false;
    if(s.mine!==undefined&&!storesValid(s.mine,s.stage,s.town))return false;
    // Pre-flight saves that already had a chart keep it. Only a new
    // satchel starts the repairs and writes a numbered flight milestone.
    if(s.flight!==undefined&&(!Number.isInteger(s.flight)||s.flight<0||s.flight>4||
        s.stage!==5||s.legacy||!s.mine?.mended||s.flight<4&&(s.returns||s.hearths)))return false;
    if(s.beacon!==undefined&&(s.flight!==4||typeof s.beacon!=='boolean'))return false;
    if(s.trained!==undefined&&(!Number.isInteger(s.trained)||s.trained<0||s.trained>127))return false;
    if(s.metSmith!==undefined&&typeof s.metSmith!=='boolean')return false;
    if(s.regrow!==undefined&&(s.stage<(s.town?1:3)||!Array.isArray(s.regrow)||s.regrow.length!==3||
        !s.regrow.every(n=>Number.isFinite(n)&&n>=0&&n<=90)))return false;
    // Older saves have no paper lantern. A walk is only in progress
    // between the furnace and the meeting at the gate.
    if(s.lantern!==undefined&&(![0,1,2].includes(s.lantern)||
        s.lantern&&(s.legacy||s.stage<3)||s.lantern===1&&s.stage!==3))return false;
    return s.chapter===1?s.ending===''&&s.hearths!==126:s.chapter===2&&endings.includes(s.ending)&&s.hearths===126
  }
  function has(g,id){
    const s=g?.campaign;
    if(!s)return true;
    if(s.legacy&&id!=='diplomacy'&&id!=='crossing')return true;
    switch(id){
      case 'fire':return s.stage>=3;
      case 'pack':case 'healing':return s.stage>=5;
      case 'map':return s.stage>=5&&(s.flight===undefined||s.flight>=3);
      case 'journal':return !!(g.realm.ferry?.found||s.hearths);
      case 'inventory':case 'horse':case 'cabin':return s.returns>0;
      case 'defense':case 'diplomacy':case 'mastery':return !!s.hearths;
      case 'archives':return !!(s.hearths&2);
      case 'harbor':return !!s.allies||s.chapter===2;
      case 'builds':case 'enhance':return count(s.hearths)>=2;
      case 'crossing':return s.chapter>=2;
      default:return false
    }
  }
  // A keeper can bring the iron and wood home on different days. The
  // old sword stays in the inventory, including its temper and practice.
  const anvilX=210;
  function canVisit(g){
    return !!g.campaign?.mine?.mended&&has(g,'inventory')&&g.weapons.includes(0)&&
      !g.floor&&!g.drop&&!g.mine&&!g.woods&&!g.hall&&!g.trial&&!g.passage
  }
  function forging(g){
    const stores=g.campaign?.mine,iron=stores?.iron||0,wood=(g.realm?.wood||0)+(stores?.wood||0);
    const practice=g.build?.bond[0]||0,forged=g.weapons.includes(18);
    return {iron,wood,practice,forged,ready:!forged&&canVisit(g)&&iron>=1&&wood>=2&&practice>=3}
  }
  function forge(g){
    if(g.mode!=='anvil'||abs(g.x-anvilX)>17||!forging(g).ready)return false;
    const stores=g.campaign.mine;
    // Use the public woodpile before drawing on the keeper's reserve.
    const fromTown=Math.min(2,g.realm.wood);
    g.realm.wood-=fromTown;stores.wood-=2-fromTown;stores.iron--;
    g.weapons.push(18);
    g.build.bond[18]=Math.min(6,g.build.bond[0]);
    g.equipped=18;
    return true
  }
  function resolve(g,raid){
    const s=g.campaign,r=g.realm;
    s.hearths|=(r.keepsakes|r.links|r.spent)&126;
    s.allies|=r.links&126;
    if(s.hearths)s.returns=Math.max(s.returns,1);
    if(s.chapter===1&&s.hearths===126){
      const result=harborTrade.result(r)||(r.cycle>1&&r.trade?.legacy);
      s.ending=harborTrade.victories[result]?.[0]||'Unquiet Shores';
      s.chapter=2;
      if(raid)raid.chapterTurn=true
    }
  }
  function attach(g,saved){
    if(!g.realm||g.homeDemo||g.trial)return;
    const old=saved?.campaign,r=g.realm,legacy=!!saved&&!old;
    // A pre-chapter keeper has already had access to the existing systems.
    // Preserve all those capabilities, even if their current route has drifted.
    g.campaign=old?{...old}:{version:1,legacy,stage:legacy?5:0,wood:legacy?7:0,
      returns:legacy?g.haven.claims:0,hearths:0,allies:0,chapter:1,ending:''};
    const s=g.campaign;
    if(s.stage>=3)s.mine??=supplies(s.stage>=4);
    // The old satchel already included a working blimp and a chart. An
    // unvisited shore can still answer on a keeper’s first crossing.
    if(old&&!s.legacy&&s.stage===5&&s.flight===undefined&&
       !s.returns&&!s.hearths&&!r.journeys&&!(r.scouted&2))s.flight=3;
    if(!saved){
      r.embers=1;r.food=3;g.potions=0;
      g.lodge.x=g.lodge.items.find(o=>o.kind==='bed').x
    }
    if(!s.legacy)g.lodge.items=g.lodge.items.filter(o=>o.action!=='rack'||o.slot===0);
    if(saved&&s.stage<5){
      // Last landmark, never an unrelated dock on the other side of town.
      g.x=g.cam=[0,-116,85,165,718][s.stage];g.facing=1
    }
    if(saved&&s.flight<3){
      g.x=g.cam=[924,965,988][s.flight];g.facing=1
    }
    resolve(g);
    if(typeof expeditions!=='undefined')expeditions.attach(g);
    if(typeof foundations!=='undefined')foundations.attach(g,old);
    if(protectedFire(g)&&s.stage===5){
      r.embers=Math.max(r.embers,4);
      if(g.mode==='ashes'){g.health=g.max;g.mode='play'}
    }
    if(s.town&&typeof lodgePlan!=='undefined')lodgePlan.arrange?.(g);
    s.ledger=settlements.create(g,old?.ledger)
  }
  // The last four coals are reserved for Bellwake until the first hearth
  // comes home. A failed voyage can still cost the entire haul.
  function protectedFire(g){return !!g.campaign&&!has(g,'defense')}
  function returned(g,raid,landed){
    if(!g.campaign)return;
    const s=g.campaign,r=g.realm;
    if(landed&&g.report.claimed){
      if(!has(g,'inventory'))raid.firstDelivery=true;
      if(raid.drained&&!has(g,'mastery'))raid.firstHearth=true;
      s.returns++
    }
    if(landed&&raid.drained&&raid.site<3){
      const next=raid.site+1;
      if(!(r.seen&1<<next))raid.nextRoute=next;
      r.seen|=1<<next
    }
    resolve(g,raid);
    if(protectedFire(g))r.embers=Math.max(4,r.embers);
    settlements.returned(g,raid,landed)
  }
  function snapshot(g){
    settlements.sync(g);
    return g.campaign
  }
  function heading(g){
    const s=g.campaign;
    return !s||s.legacy&&s.chapter===1?'The Last Sanctuary':
      s.chapter===2?'II   /   The Cinder Crown':s.stage<5?'I   /   The Last Morning':s.flight<4?'I   /   First Flight':'I   /   The Shrouded Sea'
  }
  return {valid,attach,has,returned,protectedFire,snapshot,heading,supplies,anvilX,canVisit,forging,forge}
})();
