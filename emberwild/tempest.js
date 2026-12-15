'use strict';
// Return crossings change the garrison before a single actor is planted.
// The route and crossing select the formation, never the loot stream.
const tempest=(()=>{
  const units=[
    ['porter','lockkeeper','miller'],
    ['crab','bell','ram'],
    ['scarab','glasswright','serpent']
  ];
  function muster(g,t){
    const cycle=g.realm?.cycle||1;
    if(cycle<2||t.mustered)return;
    t.mustered=true;t.highWatch=!!(g.realm.vows&1);
    const [light,caller,heavy]=units[t.index];
    const counts={};
    for(const p of t.posts){
      // Leave objective guards, the command pair, the court and all
      // follow-up waves intact. Slot four is reserved for a live summons.
      if(p.stage!=='road'||p.key||p.duty||p.actors)continue;
      const turn=counts[p.lane]||0;
      counts[p.lane]=turn+1;
      // Keep one in three native companies and never shrink a full rank.
      // A screen with a third member has a flanker guarding its blind side.
      if(turn%3===2)continue;
      const full=p.foes.length===3;
      if((turn+cycle)%2===0){
        p.screened=true;p.flank=false;
        p.foes=[turn%3?heavy:light,caller];
        if(full){p.foes.push(light);p.flank=true}
      }else{
        // The last actor is the runner. Putting them at the head of a
        // charge forces a choice between the scout and the flanker.
        p.foes=[p.foes[0]===light?heavy:p.foes[0],light];
        if(full)p.foes.splice(1,0,caller);
        p.flank=true
      }
      if(t.highWatch&&!full&&turn%3===0){
        if(p.flank)p.foes.splice(1,0,heavy);
        else p.foes.push(caller)
      }
    }
  }
  const names=['','Kiln break','Crown current','Devour','Sun lattice','Pale crossing','Canon'];
  const count=[0,2,3,3,3,2,3];
  function ready(g,e){
    return g.realm?.cycle>=2&&e.turned&&(e.finale||e.hp<=e.max*((g.realm.vows&2) ? .42 : .30))
  }
  function begin(g,e,emit){
    const site=e.lordSite,t=g.drop.raid.town,home=round(g.x);
    const aid=Number(!!t.silenced)+Number(t.breach==='roof'||t.breach==='tunnel');
    if(!e.finale){
      emit('message','Phase III  ·  '+names[site],1.6);
      emit('sound','rulerTurn',site)
    }
    e.finale=true;e.shortFuse=!!(g.realm.vows&2);
    const s={finale:true,site,home,aid,beat:0,total:count[site],spent:false,
      get title(){return this.cue+'  '+(this.beat+1)+'/'+this.total},
      left:t.duelStart,right:t.limit,dir:home<(t.duelStart+t.limit)/2?1:-1,
      interval:(e.shortFuse?2.55:3.2)+aid*.35,recovery:(e.shortFuse ? .87 : 1.17)+aid*.14,
      marks:[]};
    warn(g,s,emit);
    return s
  }
  // A refuge is literally the open interval between two danger zones.
  // Both the art and the impacts use the exact same frozen rectangles.
  function warn(g,s,emit){
    const {site,beat:b,home:x,left,right,dir}=s;
    s.age=0;s.time=(b ? .93 : 1.18)+s.aid*.09;
    s.refuge=null;s.jump=false;
    if(site!==6)s.marks=[];
    function mark(x,r){s.marks.push({x,r,style:'star'})}
    function gap(u,r){
      s.refuge=u;s.radius=r;
      const a=u-r,z=u+r;
      if(left<=a)mark((left+a)/2,(a-left)/2);
      if(z<=right)mark((right+z)/2,(right-z)/2)
    }
    function jump(){
      s.jump=true;
      s.marks.push({x:(left+right)/2,r:(right-left)/2,style:'dash'})
    }
    let cue;
    switch(site){
      case 1:
        if(!b){mark(x,25);cue='Dodge the press'}
        else{jump();cue='Jump the sparks'}
        break;
      case 2:
        gap(x+(b+1)*dir*36,20);
        cue='Follow the shoal';break;
      case 3:
        if(!b){gap(x,23);cue='Stay in the gap'}
        else if(b===1){mark(x,25);cue='Leave the nest'}
        else{jump();cue='Jump the teeth'}
        break;
      case 4:
        for(let u=x+34*(b%2)-68*Math.ceil((x-left+52)/68);u<right+17;u+=68){
          if(u>=left-16)mark(u,16)
        }
        cue='Weave the rays';break;
      case 5:
        if(!b){jump();cue='Jump the wake'}
        else{gap(round(g.x)+36*(g.x<(left+right)/2?1:-1),20);cue='Board the ferry'}
        break;
      case 6:
        // Record one more footprint only at the start of a fresh tell.
        // Discard an old echo if the wall would force a dash through it.
        mark(round(g.x),17);
        const escape=d=>{
          const u=g.x+d;
          return u>=left&&u<=right&&s.marks.every(m=>abs(u-m.x)>m.r+3)
        };
        while(s.marks.length>1&&![30,-30,42,-42].some(escape))s.marks.shift();
        cue='Leave the notes';break
    }
    s.cue=cue;
    emit('sound','invoke',site)
  }
  function tick(g,s,dt,hit,emit){
    const before=s.age;
    s.age+=dt;
    if(before<s.time&&s.age>=s.time){
      emit('sound','unleash',s.site);
      if((!s.jump||g.lift<=15)&&s.marks.some(m=>abs(g.x-m.x)<=m.r)){
        // An evasion spends the whole attack, as does a ward or a hit.
        // The impact has a visible afterimage but no lingering hitbox.
        s.spent=true;hit(1)
      }
    }
    if(s.age<s.time+.22)return false;
    if(s.spent||s.beat+1===s.total)return true;
    s.beat++;warn(g,s,emit);return false
  }
  // Only isolated displays can jump to the keep. Normal runs always
  // enter via the court, including on later crossings.
  function stage(g,tick){
    const a=g.drop?.raid,t=a?.town;
    if(!g.homeDemo||!(g.realm?.cycle>=2)||!t||a.defense||a.defeated)return false;
    Object.assign(t,{lane:'street',breach:'storm',inner:true,duel:true,opened:-5,seals:t.required});
    t.named.court.done=true;
    g.hazards.length=0;g.drop.arrival=0;
    g.x=g.cam=t.boss-78;g.guard=1.5;g.active=true;
    g.lift=g.vy=g.v=g.stand=g.camLead=0;
    tick(1/60);
    const e=g.enemies.find(e=>e.lordSite);
    if(!e)return false;
    t.pageant=t.royal=null;
    e.turned=e.greeted=true;e.wake=e.exposed=e.royalWait=0;
    e.hp=Math.max(1,Math.floor(e.max*.29));
    tick(1/60);
    return e
  }
  const ink='#1e1129',red='#ff495e',cream='#fff9da',mint='#6effd9',gold='#ffb735',y=218;
  const still=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  function tooth(z,x,h,color){
    poly(z,ink,[x-7,y,x-3,y-h-4,x+7,y]);
    poly(z,color,[x-5,y,x-3,y-h,x+5,y]);
    line(z,cream,x-3,y-h,x-4,y-4)
  }
  function sweep(z,s,cam,w,p){
    const low=s.jump,col=low?gold:red,hot=s.age>=s.time;
    for(const m of s.marks){
      const a=round(Math.max(-w/2,m.x-m.r-cam)),b=round(Math.min(w/2,m.x+m.r-cam));
      if(b<a)continue;
      const n=b-a+1,h=low?15:92;
      rect(z,low?'#ffad251f':'#f012452c',a,y-h,n,h);
      rect(z,ink,a,y-1,n,6);rect(z,col,a,y,n,4);rect(z,cream,a,y,n*p);
      for(let u=a+9;u<b;u+=19){
        if(s.site===3){
          tooth(z,u,hot?h:5+round(6*p),col)
        }else if(s.site===1){
          const height=hot?15:4+round(5*p);
          line(z,gold,u-8,y-4,u-5,y-height,2);speck(z,u,y-height+2,2,cream)
        }else{
          const v=y-(hot?h:round((low?5:11)*p)+3);
          poly(z,s.site===5?'#108689':'#2165bb',[u-10,y,u-5,v+3,u+6,v,u+10,y]);
          line(z,cream,u-8,v+4,u+5,v,2)
        }
        // Low fires, fangs and waves always carry upward jump arrows.
        if(low&&!hot){
          for(const d of [-1,1]){
            line(z,ink,u-2,y-21,u-2+d*5,y-16,4);
            line(z,gold,u-1,y-20,u-1+d*5,y-15,2)
          }
        }else if(!low){
          for(let k=0;k<6;k++)rect(z,k/6<p?red:'#792b50',u,y-25-10*k,1,6)
        }
      }
    }
    if(low)return;
    const x=round(s.refuge-cam),r=s.radius;
    if(abs(x)>w/2+r){
      const d=Math.sign(x),u=d*round(w/2-6);
      for(const k of [-1,1]){
        line(z,ink,u-2,y-38,u-d*7-2,y-38+k*6,5);
        line(z,mint,u-1,y-37,u-d*7-1,y-37+k*6,3)
      }
      return
    }
    glow(z,x,y-18,27,mint,.44,49);
    rect(z,ink,x-r+1,y-1,r*2-1,6);rect(z,mint,x-r+1,y,r*2-1,3);
    for(const d of [-1,1]){
      const u=x+d*r;
      rect(z,ink,u-2,y-94,5,96);rect(z,red,u-1,y-93,3,94);
      rect(z,cream,u,y-round(91*p),1,round(91*p));
      line(z,mint,u,y-1,u-d*6,y-7,2)
    }
    // Each refuge has a crest, so it also reads without its color.
    const v=y-70;
    if(s.site===5){
      poly(z,ink,[x-17,v-4,x+17,v-4,x+9,v+6,x-9,v+6]);
      poly(z,mint,[x-13,v-2,x+13,v-2,x+8,v+3,x-8,v+3]);
      rect(z,ink,x-2,v-19,4,17);poly(z,cream,[x+1,v-19,x+11,v-7,x+1,v-7])
    }else if(s.site===2){
      for(const j of [-1,0,1]){
        const u=x+7*j;
        line(z,ink,u-2,v-9+abs(j)*4,u-2,v+3,5);
        line(z,mint,u-1,v-8+abs(j)*4,u-1,v+3,3);
        speck(z,u,v-8+abs(j)*4,2,cream)
      }
      rect(z,mint,x-8,v+2,17,3)
    }else{
      oval(z,ink,x,v,14,9);oval(z,mint,x,v,11,6);
      oval(z,ink,x,v,4,6);speck(z,x-2,v-2,2,cream)
    }
    for(const d of [-1,1])line(z,mint,x-1,v+17,x-1+d*5,v+12,3)
  }
  function sigil(z,site,x,v,p){
    if(site===1){
      rect(z,ink,x-9,0,19,v);rect(z,'#bb6939',x-6,0,13,v);rect(z,gold,x-5,0,3,v);
      rect(z,ink,x-24,v-19,49,23);rect(z,'#a34330',x-22,v-17,45,18);
      for(const d of [-1,1]){
        rect(z,gold,x+17*d-2,v-17,5,17);rect(z,cream,x+17*d-2,v-16,1,14)
      }
      rect(z,gold,x-22,v-3,45,4);speck(z,x,v-11,5,cream)
    }else if(site===3){
      oval(z,ink,x,v-11,20,12);oval(z,'#ca3152',x,v-11,17,10);
      oval(z,cream,x,v-11,11,6);oval(z,ink,x,v-11,3,6);
      for(let u=x-17;u<x+22;u+=9)tooth(z,u,5+round(17*p),red)
    }else if(site===4){
      oval(z,ink,x,v-21,13);oval(z,gold,x,v-21,11);
      oval(z,ink,x,v-21,7);oval(z,cream,x,v-21,4);
      poly(z,ink,[x-8,v-18,x+8,v-18,x,v+5]);
      poly(z,gold,[x-6,v-17,x+6,v-17,x,v+1]);line(z,cream,x,v-19,x,v)
    }else{
      oval(z,ink,x-4,v-7,9,7);oval(z,'#e575fa',x-4,v-7,7,5);
      rect(z,ink,x+1,v-26,5,20);rect(z,cream,x+2,v-25,3,20);
      line(z,'#e575fa',x+4,v-25,x+10,v-19,4)
    }
  }
  function draw(z,s,cam,w,rail){
    const p=clamp(s.age/s.time),age=s.age-s.time;
    z.save();
    z.globalAlpha*=1-smooth(.07,.22,age);
    if(s.jump||s.refuge!=null)sweep(z,s,cam,w,p);
    else for(const m of s.marks){
      const x=round(m.x-cam);
      if(abs(x)>w/2+m.r+12)continue;
      rail(z,x,m.r,p,111);
      const v=114+(still?.matches?0:round(99*p**7));
      glow(z,x,v-9,27,s.site===6?'#d85fff':red,.56);
      sigil(z,s.site,x,v,p);
      if(age>=0){
        rect(z,cream,x-1,117,3,98);
        speck(z,x,y-2,7,cream);glow(z,x,y-4,31,red,.8)
      }
    }
    z.restore()
  }
  return {muster,ready,begin,tick,draw,stage}
})();
if(typeof window!=='undefined')window.tempest=tempest;

