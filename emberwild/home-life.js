'use strict';
// Only landed choices live in realm.hearth. The people, their position and
// what's on the tables are derived from the same clock the keeper sees.
const homeLife=(()=>{
  const mask=126,day=144;
  const still=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  const names=['','Ves','Osa','Rill','Nemi','Pell','Siv'];
  const stations={feast:559,rations:559,repairs:718,allies:368,refugees:884,music:190};
  const localNames={gardener:'Nell',elder:'Ione',child:'Pip',friend:'Jun',dancer:'May',merchant:'Mina',
    musician:'Lio',carpenter:'Bo',nurse:'Ada',patient:'Tavi'};
  function restore(g,old){
    const r=g.realm,s=old||{};
    const flags=k=>Number.isSafeInteger(s[k])&&s[k]>=0&&s[k]<=mask?s[k]&mask:0;
    g.homeTime=Number.isFinite(s.time)&&s.time>=0&&s.time<day?s.time:0;
    r.hearth={
      time:g.homeTime,site:Number.isInteger(s.site)&&s.site>=1&&s.site<=6?s.site:0,
      damage:s.damage===true,victory:s.victory===true&&s.damage!==true,
      settled:flags('settled')&(r.spent|(r.cycle>1?r.keepsakes:0)),
      gifts:flags('gifts')&r.links,picked:s.picked===true,meal:s.meal===true,
      families:Number.isInteger(s.families)&&s.families>=1&&s.families<=3?s.families:0
    };
    clock(g,0)
  }
  function clock(g,dt){
    const h=g.realm.hearth;
    g.homeTime=h.time=(((g.homeTime||0)+dt)%day+day)%day;
    if(g.reception>0)g.reception=Math.max(0,g.reception-dt);
    // Noon is high, midnight is cool. No offline simulation or resource drain.
    const hour=8+g.homeTime/6;
    g.light=.06+.81*(.5+.5*Math.cos(hour*Math.PI/12))
  }
  function choose(bits,paid,site,turn){
    const pending=bits&~paid;
    if(pending&&pending&1<<site)return site;
    for(let i=0;i<6;i++){
      const s=1+(turn+i)%6;
      if((pending||bits)&1<<s)return s
    }
    return 0
  }
  function view(g){
    const r=g.realm||{},h=r.hearth||{},hour=(8+(g.homeTime??h.time??0)/6)%24;
    const poor=r.embers<8,bright=r.embers>=22,scarce=r.food<=2,plenty=r.food>=10;
    const alarm=!!g.drop?.raid?.defense,damage=!!h.damage,victory=!!h.victory;
    const links=r.links&~r.starved&mask,spent=r.spent&mask,site=h.site||0;
    const festival=!alarm&&!damage&&bright&&plenty;
    const shift=Math.floor(hour/4);
    return {hour,poor,bright,scarce,plenty,alarm,damage,victory,links,spent,site,festival,
      guest:choose(links,h.gifts,site,shift),refuge:choose(spent|h.settled,h.settled,site,shift)}
  }
  function land(g,a,safe){
    const r=g.realm,h=r.hearth;
    h.victory=!!(safe&&a.defense);
    if(h.victory)h.damage=false;
    if(a.raided)h.damage=true;
    if(safe){
      h.picked=false;
      if(a.drained)h.site=a.site;
      if(a.site===1)h.families=Math.max(h.families,a.town?.lamps||0)
    }
    // Crossings move the sun even when the player skips the flight.
    clock(g,14+6*(a.fare||1));
    g.reception=safe?12:0
  }
  function stage(g,key){
    if(!Object.hasOwn(stations,key))return;
    const r=g.realm??={},haven=g.haven??={};
    const rich=key==='feast'||key==='music',low=key==='rations',broken=key==='repairs';
    Object.assign(haven,{restored:7,lantern:true,garden:true,bell:true});
    Object.assign(r,{food:low?1:rich?16:7,embers:low?4:rich?36:17,wood:9,starved:0,wall:broken?2:1,
      links:key==='allies'?4:rich?2:0,spent:key==='refugees'?2:0});
    r.scouted=(r.scouted||1)|r.links|r.spent;r.keepsakes=(r.keepsakes||0)|r.links|r.spent;
    r.seen=(r.seen||3)|r.scouted;
    restore(g,{time:({feast:66,music:78,rations:72,repairs:6,allies:21,refugees:55})[key],
      site:r.links===4?2:1,damage:broken,victory:key==='music',families:rich?3:0});
    return stations[key]
  }
  // The same poses drive interaction, silhouettes, and the live art guide.
  function cast(g,v){
    const out=[],time=still?.matches?0:g.homeTime||0;
    const day=v.hour>=6&&v.hour<21,meal=v.plenty&&(v.festival||v.hour>=11&&v.hour<14||v.hour>=17&&v.hour<20);
    const greet=g.reception>0,woods=g.haven?.garden;
    function add(role,x,act,dir=1,site=0,range=22,y=214){
      const phase=out.length*1.37,x0=Math.round(x);
      const near=Math.abs(g.x-x0)<57;
      if(near&&act==='idle')dir=g.x>x0?1:-1;
      out.push({role,x:x0,y,dir,site,action:act,phase,range,name:site?names[site]:localNames[role]})
    }
    if(v.alarm){
      add('gardener',531,'shelter',1,0,0,206);add('child',546,'shelter',-1,0,0,207);
      add('merchant',973,'shelter',-1,0,0,207);return out
    }
    if(g.campaign&&!g.campaign.legacy&&!g.campaign.returns){
      lastMorning.cast(g,add);
      return out
    }
    // The workers walk their actual route in both directions. Only run
    // errands when nobody needs the emergency harvest back at the garden.
    function errand(role,start,from,to,travel,stay,job,enabled){
      const age=(v.hour-start)*6;
      if(!enabled||still?.matches||age<0||age>=2*travel+stay)return false;
      const back=age>=travel+stay,there=age>=travel&&!back;
      const f=there?1:back?(2*travel+stay-age)/travel:age/travel;
      add(role,from+(to-from)*f,there?job:'walk',back||there?-1:1,0,there?15:11);return true
    }
    if(!errand('elder',13,-65,97,4,7,'idle',!v.damage&&!v.poor))
      add('elder',-65,v.poor||!day?'rest':greet?'wave':'idle',1);
    if(!errand('gardener',10,67,615,8,5,'sell',!v.scarce&&g.campaign?.stage!==0))
      add('gardener',67,day&&woods?'tend':v.scarce?'carry':day?'tend':'idle',1);
    add('musician',190,v.festival||day&&!v.poor&&!v.damage?'play':'rest',1,0,25);
    if(v.guest)add('visitor',367,greet?'wave':day?'sell':'idle',-1,v.guest,30);
    add('merchant',g.campaign?.town?534:559,v.scarce?'wait':meal?'eat':day||v.plenty?'sell':'idle',-1,0,29);
    if(!errand('carpenter',16,718,994,6,6,'mend',!v.damage&&!greet&&g.campaign?.stage!==3))
      add('carpenter',718,v.damage?'mend':v.victory||greet?'wave':day?'idle':'rest',1,0,18);
    if(v.damage){
      add('patient',770,'rest',-1,0,0);add('nurse',788,'tend',-1,0,0)
    }
    if(v.refuge){
      const housed=g.realm.hearth?.settled&1<<v.refuge;
      add('refugee',884,housed?greet?'wave':'idle':'carry',-1,v.refuge,31)
    }
    // The children run between the bakery and the fountain. They queue
    // together when the pot runs low and go indoors overnight.
    if(greet){
      const x=g.welcomeX||931;
      add('child',x-34,'wave',1,0,17);
      add('friend',x+35,v.victory?'dance':'wave',-1,0,17)
    }else if(v.scarce||meal){
      add('child',v.scarce?540:531,v.scarce?'wait':'eat',1,0,14);
      add('friend',v.scarce?523:609,v.scarce?'wait':'eat',v.scarce?1:-1,0,15)
    }else if(day||v.festival){
      for(let i=0;i<2;i++){
        const p=time*.59-i*.55,dir=Math.cos(p)>0?1:-1;
        add(i?'friend':'child',479+113*Math.sin(p),Math.abs(Math.cos(p))>.28?'walk':'play',dir,0,13)
      }
    }
    if(v.festival&&meal&&!greet){
      add('dancer',222,'dance',-1,0,13,211)
    }
    return out
  }
  function near(g,at){
    if(!g.realm||g.floor||g.drop||g.equipped<0)return null;
    let pick=null,dist=Infinity;
    for(const actor of cast(g,view(g))){
      const d=Math.abs(at-actor.x);
      if(actor.range&&d<=actor.range&&d<dist){pick=actor;dist=d}
    }
    return pick&&{kind:'talk',actor:pick,text:pick.name,x:pick.x}
  }
  function news(g,returning=false){
    const v=view(g),h=g.realm.hearth,raid=returning&&g.report?.raid;
    if(v.damage)return 'Tavi is hurt. Take 2 wood to Bo, just left of the gate.';
    if(raid?.defense&&v.victory)return 'The gate crew is home. The children are waiting to meet you.';
    if(raid?.drained&&g.report.reason==='safe'){
      if(raid.extinguished&&v.refuge===raid.site)return names[raid.site]+' arrived on the last ship. Look beside the Sky dock.';
      if(v.guest===raid.site)return names[raid.site]+' has set up between the smith and the armory.'
    }
    if(v.scarce&&!h.picked)return 'Nell has food to spare in the lodge garden.';
    if(v.refuge&&!(h.settled&1<<v.refuge))return names[v.refuge]+' needs a room. Take 2 wood to the Sky dock.';
    if(v.guest&&!(h.gifts&1<<v.guest))return names[v.guest]+' brought goods to the west market.';
    if(h.meal)return 'Supper packed. One extra draught on your next island.';
    if(v.poor)return 'Only the beacon and the hearths are burning. Bring back embers.';
    if(v.festival)return 'The lantern dance has begun. Meet Lio by the furnace.';
    if(v.plenty)return 'Mina is packing suppers between the armory and the store.';
    if(v.scarce)return 'The kitchen is rationing food. Gather provisions on your next voyage.';
    return ''
  }
  function draw(c,cam,w,t,g){
    if(!g.realm)return;
    const v=view(g),now=still?.matches?0:t;
    const morning=g.campaign&&!g.campaign.legacy&&!g.campaign.returns;
    if(!morning&&typeof streetArt!=='undefined')streetArt.draw(c,cam,w,now,g,v);
    if(g.campaign?.lantern===2)lastMorning.lantern(c,cam,now);
    if(typeof residents==='undefined')return;
    for(const a of cast(g,v)){
      if(Math.abs(a.x-cam)>w*.5+32)continue;
      c.save();c.translate(a.x-cam,a.y);
      residents.draw(c,a,now);
      if(morning&&a.role==='child'&&g.campaign.lantern!==2)lastMorning.paper(c,a,now,g.campaign);
      c.restore()
    }
  }
  return {restore,clock,view,land,stage,stations,cast,near,draw,news}
})();

