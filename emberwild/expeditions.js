'use strict';
// The chart is a record of safe returns. Live district objects belong to
// one crossing only, including the period spent defending the home pier.
const expeditions=(()=>{
  const deeds={alarm:1,refuge:2,ward0:4,ward1:8,chain:16,vault:32,cache:64};
  // Dry street ledges, between existing ladders, stores and garrisons.
  const masts=[-160,-1219,-2560,-2560,12,-1460];
  const count=n=>{let total=0;for(;n;n&=n-1)total++;return total};
  const blank=()=>Array(6).fill(null);
  const empty=()=>({stage:0,visits:0,watch:0,flags:0,lit:0});
  function valid(rows){
    const range=(n,cap)=>Number.isInteger(n)&&n>=0&&n<=cap;
    return Array.isArray(rows)&&rows.length===6&&rows.every((v,i)=>{
      if(v===null)return true;
      const size=[0,1,2,2,0,1][i],required=size+1;
      // Each road has two, three or four watch posts in plan order.
      return !!v&&range(v.stage,3)&&range(v.visits,1e9)&&v.visits>=Math.max(1,v.stage)&&
        range(v.watch,(1<<(6+3*size))-1)&&range(v.flags,127)&&
        !(v.flags&8&&size!==2)&&!(i&&v.flags&(16|64))&&range(v.lit,i?0:v.stage<3?3:7)&&
        (v.stage<2||count(v.watch)>=required&&!!(v.flags&15))
    })
  }
  function attach(g){
    const s=g.campaign;
    if(s.legacy||s.stage<5)return;
    if(s.expeditions){s.expeditions=s.expeditions.map(v=>v&&{...v});return}
    s.expeditions=blank();
    // Before district saves, the only provable first delivery was Bellwake.
    if(s.returns&&g.realm.cycle===1&&g.realm.scouted&2&&!((g.realm.links|g.realm.spent)&2))
      s.expeditions[0]={...empty(),stage:1,visits:1}
  }
  function summary(site,v){
    const size=shores[site-1].size;
    return {stage:v.stage,visits:v.visits,seals:Math.min(count(v.watch),size+1),required:size+1,
      captured:count(v.flags&12),silenced:!!(v.flags&1),prisoner:!!(v.flags&2),
      lamps:count(v.lit),shortcut:!!(v.flags&16),mast:masts[site-1]}
  }
  function chart(g,site){
    const s=g.campaign;
    if(!s||s.legacy||s.stage<5||!shores[site-1]||g.realm.spent&1<<site)return null;
    const v=s.expeditions?.[site-1],allied=!!(g.realm.links&1<<site);
    // Older allies have no saved approach. Never re-lock their entrances.
    if(allied!==(v?.stage===3))return null;
    return summary(site,v||empty())
  }
  const flag=p=>deeds[p.kind==='seal'?p.key:p.kind]||0;
  const helped=t=>!!(t.captured||t.silenced||t.prisoner);
  function prepare(g,site,t,forward){
    const info=chart(g,site);
    if(!info)return;
    const {stage,visits,mast}=info,v=g.campaign.expeditions?.[site-1]||empty();
    t.expedition={stage,visits,mast,raised:stage>=2,forward:stage>=2&&forward!==false,
      get ready(){return stage>=1&&t.seals>=t.required&&helped(t)}};
    t.seals=info.seals;t.captured=info.captured;t.silenced=info.silenced;t.prisoner=info.prisoner;
    t.outposts.forEach((p,i)=>{if(v.watch&1<<i)p.done=true});
    if(t.foundry){
      const f=t.foundry;
      f.lit=v.lit;t.lamps=info.lamps;f.lampTime.fill(-10);
      if(info.shortcut){
        f.shortcut=true;f.openAge=10;
        for(const w of f.walls)if(w.release)w.open=true
      }
    }
    for(const p of t.sites){
      if(v.flags&flag(p)||p.lamp&&v.lit&1<<(p.lamp-1)){
        t.taken[p.id]=true;
        if(p.key)t.named[p.key].done=true
      }
    }
    if(stage){
      const mooring={id:'mast',kind:'mast',lane:'street',x:mast,y:0,radius:28};
      t.sites.push(mooring);t.roads.street.sites.push(mooring)
    }
  }
  function hint(t){
    const e=t.expedition;
    if(e.stage===0)return 'Bring supplies home to make camp';
    if(e.raised)return 'Bring the mast signal home';
    if(t.seals<t.required)return 'Watch seals  '+t.seals+'/'+t.required;
    return e.ready?'Light the street mast':'Standard, bell or captive  ·  V'
  }
  function settle(g,a,safe){
    const t=a.town,e=t.expedition;
    if(!e)return;
    const s=g.campaign,site=a.site,before=e.stage,gains=[];
    const old=s.expeditions?.[site-1]||empty();
    if(!safe)return {...summary(site,old),before,saved:false,gains,refund:0};
    const v={...old,visits:Math.min(old.visits+1,1e9)};
    // No position, random muster, loot object or temporary boon is serialized.
    t.outposts.forEach((p,i)=>{if(p.done)v.watch|=1<<i});
    for(const p of t.sites)if(t.taken[p.id])v.flags|=flag(p);
    v.lit=t.foundry?.lit||0;
    if(before===0&&(a.wood||a.food)){v.stage=1;gains.push('Shore camp')}
    if(before===1&&e.raised){v.stage=2;gains.push('Forward landing')}
    const change=v.flags&~old.flags,seals=Math.min(t.required,count(v.watch))-Math.min(t.required,count(old.watch));
    if(seals)gains.push('+'+seals+' watch seal'+(seals>1?'s':''));
    if(change&12)gains.push(count(change&12)>1?'Both standards':'Standard taken');
    if(change&1)gains.push('Bell silenced');
    if(change&2)gains.push('Captive freed');
    if(v.lit!==old.lit)gains.push('Waylamps '+count(v.lit)+'/3');
    if(change&16)gains.push('Freight lift');
    if(change&32)gains.push('Treasury');
    if(change&64)gains.push('Pay chest');
    const refund=v.stage>before?2*a.fare:0;
    const rows=(s.expeditions||blank()).slice();
    if(a.drained&&before<3){v.stage=3;gains.push('Keep secured')}
    rows[site-1]=a.extinguished?null:v;s.expeditions=rows;
    return {...summary(site,v),before,saved:true,gains,refund}
  }
  return {attach,valid,chart,prepare,hint,settle,blank}
})();
