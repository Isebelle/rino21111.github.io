'use strict';
// A workshop is an investment in a particular island, not an item in the
// pack. A productive voyage requires landing the sealed hearth cargo.
const harborTrade=(()=>{
  const ports=[null,
    {name:'Brass foundry',cost:4,cargo:{embers:3},pay:['wood',2],sell:['embers',5]},
    {name:'Tide mill',cost:3,cargo:{food:3,wood:1},pay:['wood',1],sell:['food',4]},
    {name:'Singing loom',cost:5,cargo:{embers:1,silk:1},pay:['food',2],sell:['wood',5]},
    {name:'Seed vault',cost:6,cargo:{food:4},pay:['embers',2],sell:['food',7]},
    {name:'Pilot house',cost:4,cargo:{embers:1,food:1},pay:['food',3],sell:['embers',6],perk:'Home raid risk falls by 5 points.'},
    {name:'Heat pipes',cost:5,cargo:{embers:2},pay:['embers',1],sell:['wood',4],perk:'Home burns 20% less fuel ashore.'}
  ];
  const vows=[
    ['High watch','More patrol guards. Foes gain 15% health.'],
    ['Short fuse','Rulers rally sooner and recover faster.'],
    ['Thin air','The watch burns 50% more fuel ashore.']
  ];
  const victories={
    alliance:['The Common Sky','All six routes are supplied.','Each hearth delivery brings 2 extra wood.'],
    refuge:['Open Doors','Every surviving port has supplies and every displaced household has a room.','One extra draught on each island.'],
    solitude:['Last Light','The Sanctuary is the only fire left.','Each hearth delivery brings 2 extra embers.']
  };
  const sites=[1,2,3,4,5,6],mask=126;
  const flags=n=>Number.isSafeInteger(n)&&n>=0&&n<=mask?n&mask:0;
  const active=r=>r.links&~r.starved&mask;
  const produces=(r,site)=>!!(r.trade?.built&active(r)&1<<site);
  const noun=(name,n)=>name==='silk'?'Dusk Silk':name==='embers'&&n===1?'ember':name;
  const label=([key,n])=>n+' '+noun(key,n);
  const manifest=cargo=>Object.entries(cargo).filter(([,n])=>n>0).map(label).join(' + ');
  const tribute=v=>2*((v&1)+((v>>1)&1)+((v>>2)&1));
  function result(r){
    if(!r.embers||r.starved||((r.spent|r.links)&mask)!==mask)return '';
    if(r.spent===mask)return 'solitude';
    if(r.links===mask)return 'alliance';
    return (r.spent&r.hearth?.settled)===r.spent?'refuge':''
  }
  function restore(r,old){
    const s=old?.trade;
    const inherit=r.cycle>1&&Object.hasOwn(victories,s?.legacy)?s.legacy:'';
    r.vows=r.cycle>1&&Number.isInteger(old?.vows)&&old.vows>=0&&old.vows<=7?old.vows:0;
    r.trade={built:flags(s?.built)&r.links,offers:(s?flags(s.offers):r.links)&r.links,
      priority:sites.includes(s?.priority)&&r.links&1<<s.priority?s.priority:0,
      legacy:inherit,history:r.cycle>1?flags(s?.history)&14:0}
  }
  function create(g,emit,progress){
    const r=g.realm;
    const ready=()=>g.mode==='sea'&&!g.drop&&!g.floor&&g.equipped>=0&&r.embers>0;
    function orders(i){
      if(!sites.includes(i))return null;
      const p=ports[i],b=1<<i,s=r.trade,live=!!(active(r)&b);
      const [kind,n]=p.pay;
      return {live,lost:!!(r.spent&b),bound:!!(r.links&b),built:!!(s.built&b),
        offer:!!(s.offers&b),first:s.priority===i,
        build:live&&!(s.built&b)&&r.wood>=p.cost,
        exchange:!!(live&&s.offers&b&&r[kind]>=n+Number(kind==='embers')),
        relief:!!(r.links&r.starved&b&&r.food>0&&r.embers>1)}
    }
    function act(i,operation){
      if(!ready()||typeof campaign!=='undefined'&&!campaign.has(g,'harbor'))return false;
      const status=orders(i);
      if(!status)return false;
      const p=ports[i],b=1<<i,s=r.trade;
      switch(operation){
        case 'build':
          if(!status.build)return false;
          r.wood-=p.cost;s.built|=b;break;
        case 'exchange':
          if(!status.exchange)return false;
          r[p.pay[0]]-=p.pay[1];r[p.sell[0]]+=p.sell[1];s.offers&=~b;break;
        case 'priority':
          if(!status.bound)return false;
          s.priority=s.priority===i?0:i;break;
        default:return false
      }
      emit('sound',operation==='build'?'build':operation==='priority'?'click':'guestGift',i);
      progress();return true
    }
    function order(){
      const i=r.trade.priority;
      return i?[i,...sites.filter(s=>s!==i)]:sites
    }
    function forecast(fare=0){
      const routes=order().filter(i=>r.links&1<<i);
      const stores=Math.max(0,Math.min(r.embers-2*fare-1,r.food-Number(fare>0)));
      return {total:routes.length,covered:Math.min(stores,routes.length),short:routes[stores]||0}
    }
    // The return fare and current upkeep have already been paid. Never
    // allow income to rescue the voyage that consumed the last ember.
    function collect(a,won){
      const s=r.trade;
      s.built&=r.links;s.offers&=r.links;
      if(!(r.links&1<<s.priority))s.priority=0;
      if(!won||!a.drained||!r.embers||a.freight)return;
      const cargo={};
      s.offers=active(r);
      for(const i of sites)if(produces(r,i)){
        for(const [key,n] of Object.entries(ports[i].cargo))cargo[key]=(cargo[key]||0)+n
      }
      if(s.legacy==='alliance')cargo.wood=(cargo.wood||0)+2;
      const bonus=tribute(r.vows)+(s.legacy==='solitude'?2:0);
      if(bonus)cargo.embers=(cargo.embers||0)+bonus;
      for(const [key,n] of Object.entries(cargo)){
        if(key==='silk'){if(g.build?.materials)g.build.materials[3]+=n}
        else r[key]+=n
      }
      a.freight=cargo
    }
    // No random roll, offline clock or UI visit grants a fresh offer.
    function next(v=0){
      if(typeof campaign!=='undefined'&&(!campaign.has(g,'harbor')||!campaign.has(g,'crossing')))return false;
      const win=result(r);
      if(!ready()||!win||!Number.isInteger(v)||v<0||v>7)return false;
      const history=r.trade.history|2<<Object.keys(victories).indexOf(win);
      r.trade={built:0,offers:0,priority:0,legacy:win,history};
      r.links=r.starved=0;r.vows=v;
      return true
    }
    return {act,orders,order,forecast,collect,next,win:()=>result(r)}
  }
  return {ports,vows,victories,active,produces,manifest,label,tribute,result,restore,create}
})();
