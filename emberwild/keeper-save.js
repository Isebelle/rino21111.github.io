'use strict';
// One current keeper, with a mirror of the last committed snapshot. Loading
// and starting a new keeper never replace a record. Only a valid, equipped
// keeper can commit. Instantiating this module does not access storage.
window.createKeeperSave=(()=>{
  const key='emberwild-sanctuary-v1',mirror=key+'-backup',legacy='emberwild-tower-v1';
  let serial=0;
  const identity=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+(++serial);
  const object=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
  const uint=(n,max=1e10)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
  const numbers=(a,n,max)=>Array.isArray(a)&&a.length<=n&&a.every(i=>uint(i,max));
  const ids=(a,n)=>numbers(a,n,n-1)&&new Set(a).size===a.length;
  const optional=(o,k,valid)=>!Object.hasOwn(o,k)||valid(o[k]);
  const ledger=(o,keys)=>object(o)&&keys.every(k=>optional(o,k,n=>uint(n,1e9)));
  const flag=v=>typeof v==='boolean';
  // This is a check for accidental edits and truncated data, not a secret.
  function check(id,rev,body){
    const text=id+'|'+rev+'|'+body;
    let hash=2166136261;
    for(let i=0;i<text.length;i++)hash=Math.imul(hash^text.charCodeAt(i),16777619);
    return (hash>>>0).toString(16).padStart(8,'0')
  }
  function valid(s){
    if(s?.campaign!==undefined&&(typeof campaign==='undefined'||!campaign.valid(s.campaign)))return false;
    // The run's own restore code still owns migration, mastery refunds,
    // outfitting and the cost of a crossing interrupted in flight. Catch
    // broken structures first so they can't silently zero an entire ledger.
    const arms=gear.length,suits=armors.length;
    if(!object(s)||s.version!==1||typeof s.name!=='string'||!s.name.length||s.name.length>16||
        !object(s.look)||!uint(s.look.style,6)||!['hair','skin','cloak'].every(k=>uint(s.look[k],4))||
        !ids(s.weapons,arms)||!s.weapons.includes(s.equipped)||!ids(s.armors,suits)||
        !(s.armor===-1||s.armor<12&&s.armors.includes(s.armor))||
        !uint(s.level,31)||s.level<1||!uint(s.xp,xpCost(s.level)-1)||!uint(s.points,s.level-1)||
        !uint(s.coins)||!uint(s.potions,5)||!uint(s.speedRank,10)||!uint(s.healthRank,10)||
        s.speedRank+s.healthRank+s.points>s.level-1||
        s.build===undefined&&s.speedRank+s.healthRank+s.points!==s.level-1||!uint(s.banished,1e9)||
        !uint(s.highest,topFloor)||s.highest<1||typeof s.complete!=='boolean'||
        !numbers(s.bossKills,3,1e9)||s.bossKills.length!==3)return false;
    const b=s.build,h=s.haven;
    if(b!==undefined&&(!object(b)||!optional(b,'outfit',object)||
      !optional(b,'ranks',a=>numbers(a,18,30))||!optional(b,'materials',a=>numbers(a,5,1e8))||
      !optional(b,'bond',a=>numbers(a,arms,1e8))||!optional(b,'tonics',a=>numbers(a,2,5))||
      !optional(b,'charms',a=>ids(a,treasury.charms.length))||!optional(b,'slots',a=>ids(a,treasury.charms.length))||
      !optional(b,'enhancements',a=>Array.isArray(a)&&a.length===2&&numbers(a[0],arms,3)&&numbers(a[1],suits,3))))return false;
    if(h!==undefined&&(!object(h)||!optional(h,'realm',object)||!optional(h,'cinders',n=>uint(n))||!optional(h,'warped',flag)||
      !optional(h,'goods',a=>Array.isArray(a)&&a.every(k=>typeof k==='string'))))return false;
    const r=h?.realm;
    if(r&&(!optional(r,'ferry',f=>ledger(f,['found','told'])&&optional(f,'song',flag))||
      !optional(r,'hearth',object)||!optional(r,'trade',t=>ledger(t,['built','offers','priority','history']))||
      !optional(r,'vows',n=>uint(n,7))||!optional(r,'returnFare',n=>uint(n,3))||
      !optional(r,'watch',flag)||!optional(r,'homebound',flag)||
      !optional(r,'furniture',a=>Array.isArray(a)&&a.length<=8&&a.every(p=>
        uint(p,8)||object(p)&&uint(p.id,8)&&Number.isInteger(p.x)))||
      !ledger(r,['links','starved','spent','keepsakes','wood','food','cycle','scouted','seen'])))return false;
    return true
  }
  function inspect(raw){
    if(raw==null)return null;
    try{
      const saved=JSON.parse(raw);
      if(!object(saved))return {};
      const seal=saved.keeperSeal;
      if(saved.version>1||seal?.format>1)return {newer:true};
      if(seal!==undefined){
        delete saved.keeperSeal;
        if(seal?.format!==1||typeof seal.id!=='string'||!seal.id||!uint(seal.rev)||!seal.rev)return {};
        if(check(seal.id,seal.rev,JSON.stringify(saved))!==seal.check)return {id:seal.id}
      }
      return {saved:valid(saved)?saved:null,id:seal?.id,rev:seal?.rev}
    }catch{return {}}
  }
  return function createKeeperSave(storage=()=>localStorage){
    let store,primary,spare,good,id,rev=0,lastBody,owner;
    let writable=false,message='';
    function warn(msg,stop=true){
      message=msg;
      if(stop)writable=false;
      return false
    }
    function begin(){
      // A pending character has no claim on the previous keeper's data.
      // A failed first save must still leave both old copies usable.
      id=null;rev=0;owner=null;lastBody=null
    }
    function load(build){
      begin();writable=false;message='';good=null;
      const empty=()=>({saved:null,run:build(null)});
      let old=null;
      try{
        store=storage();primary=store.getItem(key);spare=store.getItem(mirror);
        if(primary==null&&spare==null)old=store.getItem(legacy)
      }catch{warn('Saving unavailable in this browser.');return empty()}
      const main=inspect(primary),backup=inspect(spare),tower=inspect(old);
      if(main?.newer||backup?.newer||tower?.newer){
        warn('Newer save detected. Progress in this tab will not be saved.');return empty()
      }
      for(const slot of [main,backup,tower]){
        if(!slot?.saved||main?.id&&main.id!==slot.id)continue;
        let run;
        try{run=build(slot.saved)}catch{continue}
        if(!run?.state?.active||run.state.equipped<0||run.state.name!==slot.saved.name)continue;
        writable=true;owner=run;id=slot.id;rev=slot.rev||0;
        good=slot===main?primary:slot===backup?spare:null;
        if(slot===backup)message='Recovered your keeper from the backup.';
        if(id&&primary===spare&&slot===main)lastBody=JSON.stringify(slot.saved);
        return {saved:slot.saved,run}
      }
      if(main||backup||tower)warn('Save unreadable. Stored data preserved. This session will not save.');
      else writable=true;
      return empty()
    }
    function write(record,source){
      if(!writable||!record)return false;
      let body;
      try{
        // The upstairs mirror allows a rename within the same live run.
        if(!valid(record)||Object.hasOwn(record,'keeperSeal')||
          source&&(owner&&owner!==source||source.state?.name!==record.name||source.state.trial||source.state.homeDemo))
          return warn('Incomplete save. Your last save is unchanged.',false);
        body=JSON.stringify(record)
      }catch{return warn('Incomplete save. Your last save is unchanged.',false)}
      if(body===lastBody)return true;
      try{
        if(store.getItem(key)!==primary||store.getItem(mirror)!==spare)
          return warn('Another tab changed this save. Reload to continue.');
        // For older saves with just one copy, verify the spare before
        // touching the original. A storage quota failure leaves it intact.
        if(good!=null&&spare!==good){
          store.setItem(mirror,good);
          if(store.getItem(mirror)!==good)return warn('Backup failed. Your last save is unchanged.');
          spare=good
        }
        const nextId=id||identity(),nextRev=rev+1;
        const seal={format:1,id:nextId,rev:nextRev,check:check(nextId,nextRev,body)};
        const next=body.slice(0,-1)+',"keeperSeal":'+JSON.stringify(seal)+'}';
        store.setItem(key,next);
        if(store.getItem(key)!==next)return warn('Save verification failed. Reload before continuing.');
        owner=source||owner;id=nextId;rev=nextRev;good=primary=next;
        // Mirror the *same* committed voyage. Restoring the backup must not
        // undo a hearth choice or replay a shipment from the previous trip.
        try{
          store.setItem(mirror,next);
          if(store.getItem(mirror)!==next)throw Error();
          spare=next
        }catch{return warn('Keeper saved. Backup unavailable in this browser.')}
        lastBody=body;message='';return true
      }catch{return warn('Save failed. Check browser storage and reload.')}
    }
    return {load,write,begin,get writable(){return writable},get message(){return message}}
  }
})();
