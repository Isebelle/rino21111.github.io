'use strict';
// These records describe the people behind a route. Only the realm pays for
// food, buildings and relief. Reading the chart never simulates another day.
const settlements=(()=>{
  const sites=[0,1,2,3,4,5,6],islands=sites.slice(1);
  const populations=[10,38,76,126,142,31,64];
  const rival={name:'The Cinder Crown',status:'Hostile',relationship:-60};
  const homeStates=['Cold hearth','Rekindled','Steady','Rationing','Gate damaged','Thriving'];
  const shoreStates=['Independent','Hostile','Allied','Supply cut','Displaced','Resettled'];
  const limit=(v,lo=0,hi=100)=>Math.min(hi,Math.max(lo,v));
  const inside=(v,lo=0,hi=100)=>Number.isSafeInteger(v)&&v>=lo&&v<=hi;
  const count=bits=>islands.filter(i=>bits&1<<i).length;
  const name=i=>i?shores[i-1].name:'Sanctuary';
  const faction=(site,status)=>!site||status==='Resettled'?'Sanctuary':status==='Displaced'?'None':name(site);
  function valid(b){
    if(b?.version!==1||!inside(b.cycle,1,1e9)||!inside(b.lastJourney,0,1e9)||
      !Array.isArray(b.trust)||b.trust.length!==7||!Array.isArray(b.rows)||b.rows.length!==7||
      b.rival?.name!==rival.name||b.rival.status!==rival.status||b.rival.relationship!==rival.relationship)return false;
    return sites.every(i=>{
      const a=b.rows[i];
      return inside(b.trust[i],-20,20)&&a?.site===i&&a.name===name(i)&&
        (i?shoreStates:homeStates).includes(a.status)&&a.faction===faction(i,a.status)&&
        inside(a.population,0,10000)&&inside(a.workforce,0,a.population)&&
        inside(a.soldiers,0,a.population-a.workforce)&&inside(a.food,0,1e10)&&
        inside(a.happiness)&&inside(a.loyalty)&&inside(a.relationship,-100,100)&&inside(a.development,0,5)
    })
  }
  function row(site,status,population,workers,soldiers,food,happiness,loyalty,relationship,development){
    return {site,name:name(site),status,faction:faction(site,status),population,
      workforce:Math.min(workers,population-soldiers),soldiers,food,
      happiness:limit(happiness),loyalty:limit(loyalty),relationship:limit(relationship,-100,100),development}
  }
  function home(g,trust){
    const r=g.realm,h=r.hearth||{},stage=g.campaign?.stage??5;
    // Count households by their island of origin. Sheltered families keep
    // their rooms across crossings and cannot move in twice.
    const shops=count((g.haven?.restored&7)<<1),families=count(h.settled);
    const waiting=count(r.spent&~h.settled),population=populations[0]+shops+families*3;
    const lit=stage>=3&&r.embers>0,hungry=r.food<=2,feast=r.food>=10&&r.embers>=22;
    const status=!lit?'Cold hearth':h.damage?'Gate damaged':hungry?'Rationing':
      stage<5?'Rekindled':feast?'Thriving':'Steady';
    const morale=trust+families*3-waiting*4-(h.damage?12:0)-(hungry?16:0);
    const development=lit?(stage<5?1:2+shops):0;
    const soldiers=lit?r.wall||0:0;
    return row(0,status,population,5+shops+2*families,soldiers,r.food,
      (lit?58:32)+morale+(lit&&feast?12:0),65+morale+development*2,100,development)
  }
  function shore(r,i,trust){
    const bit=1<<i;
    if(r.spent&bit){
      const housed=!!(r.hearth?.settled&bit);
      return row(i,housed?'Resettled':'Displaced',0,0,0,0,0,0,housed?-35:-75,0)
    }
    const ally=!!(r.links&bit),cut=!!(ally&&r.starved&bit);
    const status=ally?(cut?'Supply cut':'Allied'):(r.scouted&bit?'Hostile':'Independent');
    const workshop=Number(!!(ally&&r.trade?.built&bit)),size=shores[i-1].size;
    const rescued=i===1?(r.hearth?.families||0):0;
    const population=populations[i],soldiers=Math.floor(population/10);
    const workers=Math.floor(population*(cut?.4:.55))+workshop*2;
    const food=cut?0:5+size*4+workshop*3+Math.max(0,Math.floor(trust/4));
    const goodwill=trust+workshop*5+rescued*2;
    return row(i,status,population,workers,soldiers,food,
      (cut?26:ally?58:45)+goodwill,(cut?32:ally?60:25)+goodwill,
      (cut?25:ally?50:status==='Hostile'?-30:0)+goodwill,
      1+size+workshop+Number(ally&&trust>=10))
  }
  function project(g,b){
    const r=g.realm;
    if(b.cycle!==r.cycle){
      // New routes have new crews. Keep the Sanctuary's standing.
      b.cycle=r.cycle;b.trust.fill(0,1)
    }
    b.rows=sites.map(i=>i?shore(r,i,b.trust[i]):home(g,b.trust[0]));
    return b
  }
  function create(g,saved){
    if(!g?.realm)return null;
    const r=g.realm,old=valid(saved);
    // Derive all balances and ownership anew, including for pre-campaign
    // keepers. Never copy a saved row over a more recent realm decision.
    return project(g,{version:1,cycle:old?saved.cycle:r.cycle,
      lastJourney:old?Math.min(r.journeys,saved.lastJourney):r.journeys,
      trust:old?saved.trust.slice():sites.map(()=>0),rival:{...rival}})
  }
  function sync(g){
    const b=g?.campaign?.ledger;
    return b&&g.realm?project(g,b):null
  }
  function get(g,site){
    return sites.includes(site)?sync(g)?.rows[site]??null:null
  }
  function returned(g,raid,landed){
    const b=sync(g),r=g?.realm;
    if(!b||!islands.includes(raid?.site)||r.journeys<=b.lastJourney)return false;
    b.lastJourney=r.journeys;
    // Only banking a hearth advances the route relationships. Reboarding
    // at the wharf still changes live supplies but cannot farm trust.
    const delivery=landed&&raid.drained&&r.embers>0;
    const change=(i,n)=>{b.trust[i]=limit(b.trust[i]+n,-20,20)};
    if(delivery){
      for(const i of islands)if(r.links&1<<i)change(i,r.starved&1<<i?-3:2);
      change(0,raid.extinguished?-1:1)
    }
    if(landed&&raid.defense)change(0,3);
    if(raid.raided)change(0,-3);
    project(g,b);return true
  }
  return {create,sync,get,returned,valid}
})();
