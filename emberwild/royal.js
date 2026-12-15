'use strict';
// The keep joins the fight at two-thirds health. One clock controls both the
// painting and the collisions. Amber marks a jump, red a full-height strike.
const royal=(()=>{
  const ground=218,shadow='#1a0e23',ivory='#fffad9',ruby='#ff4f59',amber='#ffba38',aqua='#7effee';
  const reduced=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  const titles=['The last toll','King tide','Choir of teeth','Sword of noon','The last ferry','Echo chamber'];
  // Let the keeper walk and swing during each entrance. The ruler speaks
  // over the existing wake, then answers the first half-health break.
  const voices=[null,
    ['I cast that bell for my crew.','Strike the crack before it sings.'],
    ['The tide kneels to me.','Follow the shoal as it returns.'],
    ['Hush. My children are asleep.','Come back to the nest.'],
    ['Each village owes me grain.','Outer blades first. Stand aside.'],
    ['I keep a seat for every child.','Meet me at the landing.'],
    ['I remember your name.','The last note finds the first.']
  ];
  const scenes={arrival:['rulerArrival',1.1],turn:['rulerTurn',.9],fall:['rulerFall',1.65]};
  function moment(g,e,act,emit){
    const d=g.drop,town=d.raid.town,site=e.lordSite,[cue,duration]=scenes[act];
    const p=town.pageant={site,act,duration,x:e.x,dir:e.facing||1,age:0};
    if(act==='fall'){
      // Combat stops immediately on victory. The island clock still runs
      // until the keeper boards, and pauses in the hearth and pack menus.
      const start=d.age||0;
      Object.defineProperty(p,'age',{enumerable:true,get:()=>Math.max(0,(d.age||0)-start)})
    }else{
      const line=voices[site][act==='arrival'?0:1];
      emit('message',(e.name||d.raid.lord)+'  ·  '+line,2.45)
    }
    emit('sound',cue,site)
  }
  function fall(g,e,emit=()=>{}){
    const a=g.drop?.raid,t=a?.town;
    if(!t?.duel||a.defense||!e.lordSite||t.pageant?.act==='fall')return;
    t.royal=null;e.cast=e.dash=e.sequence=null;
    for(let i=g.hazards.length-1;i>=0;i--)if(g.hazards[i].owner===e.id)g.hazards.splice(i,1);
    moment(g,e,'fall',emit)
  }

  // Each ruler has two phrases. Below half health they link a third
  // movement into the phrase. Only the next attack samples the keeper's
  // position. A committed tell, including its delayed copies, never moves.
  const books=[null,
    {style:'forge',reach:166,pace:1.25,space:28,combos:[
      ['ram','anvil','cinders'],['cinders','ram','anvil']]},
    {style:'brine',reach:198,pace:1.08,space:103,combos:[
      ['breaker','springs','returning'],['springs','returning','breaker']]},
    {style:'fang',reach:184,pace:.85,space:42,combos:[
      ['hatch','gnash','brood'],['brood','hatch','gnash']]},
    {style:'sun',reach:196,pace:1.52,space:80,combos:[
      ['corona','lance','sunset'],['lance','sunset','corona']]},
    {style:'lantern',reach:186,pace:1.32,space:64,combos:[
      ['passage','wake','lanterns'],['lanterns','passage','wake']]},
    {style:'note',reach:192,pace:1.12,space:96,combos:[
      ['call','answer','rest'],['rest','call','answer']]}
  ];
  const chants={
    ram:['Bell rush',.76],anvil:['Anvil fall',.74],cinders:['Kiln sparks',.72],
    breaker:['Breakwater',.75],springs:['Crown springs',.82],returning:['Ebb tide',.76],
    hatch:['Hatching ground',.8],gnash:['Closing jaws',.72],brood:['Seed storm',.74],
    corona:['Solar crown',.77],lance:['Dawn lunge',.69],sunset:['Setting sun',.75],
    passage:['Ghost crossing',.82],wake:['Lantern wake',.75],lanterns:['Lost lights',.8],
    call:['First note',.78],answer:['Refrain',.74],rest:['Hollow chord',.74]
  };
  function expose(e,time,emit){
    if(!e.lordSite)return;
    if(!e.exposed){
      e.openHit=true;
      emit('sound','unbound',e.lordSite)
    }
    e.openSpan=e.exposed=Math.max(time,e.exposed||0);
    e.cd=Math.max(e.cd||0,time+.08)
  }
  function invoke(g,e,lo,hi,emit){
    const site=e.lordSite,book=books[site],seq=e.sequence;
    const type=seq.moves[seq.beat],goal=round(g.x),[name,wind]=chants[type];
    const refrain=e.turned&&type==='rest'&&!g.drop.raid.town.silenced&&e.firstNote!=null;
    const title=refrain?'Last refrain':e.turned&&type==='hatch'?'Homeward brood':
      e.turned&&type==='cinders'?'Closing kilns':name;
    const time=wind-(seq.fierce?.055:0),style=book.style;
    // A fold moves the caster before the tell, never during a strike.
    // Stay on the visible side of the player when the arena wall is near.
    const screen=typeof W==='number'?Math.max(48,W*.5-38):206;
    const blink=(side,distance)=>{
      if(e.root>0)return;
      const span=Math.min(screen,distance);
      if(side>0?hi-goal<span:goal-lo<span)side=-side;
      e.blinkFrom=e.x;e.x=clamp(goal+side*span,lo,hi);e.blink=.28
    };
    const side=Math.sign(e.x-goal)||1;
    if(type==='lance'||type==='wake')blink(-side,type==='lance'?96:85);
    if(type==='springs'&&abs(goal-e.x)<65)blink(side,104);
    if(type==='answer'&&abs(goal-e.x)<72)blink(-side,86);
    const from=e.x,dir=Math.sign(goal-from)||e.facing;
    const c=e.cast={arcane:true,type,title,time,left:time,dir,from,style,marks:[],site};
    e.lastSpell=title;e.push=0;e.facing=dir;e.step++;
    const pillar=(x,r,lag=0)=>{
      if(x+r>=lo&&x-r<=hi)c.marks.push({x,r,lag,style,tier:e.tier,height:86})
    };
    const wave=(x,sign,speed,lag=0,r=9)=>{
      c.marks.push({x:clamp(x,lo,hi),r,lag,v:sign*speed,style,tier:e.tier})
    };
    const dash=(distance,speed)=>{
      const to=c.to=clamp(from+dir*distance,lo,hi);
      c.duration=Math.max(.1,abs(to-from)/speed);c.radius=17;
      c.marks.push({x:(from+to)/2,r:abs(to-from)/2+c.radius,lag:0,style:'dash',tier:e.tier})
    };
    const twin=(d,r,delay=0)=>{pillar(goal-d,r,delay);pillar(goal+d,r,delay)};
    switch(type){
      case 'ram':dash(Math.min(abs(goal-from)+64,209),452);break;
      case 'anvil':pillar(goal,25);pillar(goal+dir*69,16,.25);break;
      case 'cinders':
        // When the bell cracks, the fires reach in from the furnaces at
        // both ends. Jump the meeting point or clear a single outer lip.
        if(e.turned){
          for(const s of [-1,1])wave(goal+Math.min(88,screen)*s,-s,164)
        }else for(const s of [-1,1])wave(from+9*s,s,164);
        break;
      case 'breaker':wave(from,dir,171);wave(from,dir,212,.8);break;
      case 'springs':twin(67,18);pillar(goal,20,.37);break;
      case 'returning':wave(goal+dir*118,-dir,190);break;
      case 'hatch':
        // Roots spread out from the nest, then reverse after the turn.
        if(e.turned){
          twin(110,15);twin(55,15,.35);pillar(goal,16,.7)
        }else{pillar(goal,16);twin(55,15,.31);twin(110,15,.62)}
        break;
      case 'gnash':twin(46,20);pillar(goal,15,.44);break;
      case 'brood':for(const s of [-1,1])wave(from+s*12,s,137,0,12);break;
      case 'corona':twin(82,15);twin(40,13,.24);pillar(goal,13,.48);break;
      case 'lance':c.force=2;dash(172,532);break;
      case 'sunset':pillar(goal,19);pillar(from,18,.26);break;
      case 'passage':dash(Math.min(206,abs(goal-from)+76),362);break;
      case 'wake':wave(from,dir,194);break;
      case 'lanterns':
        pillar(goal,17);pillar(goal-dir*62,17,.34);pillar(goal+dir*62,17,.68);break;
      case 'call':e.firstNote=seq.echo=goal;pillar(goal,17);pillar(goal,17,.67);break;
      case 'answer':
        // The answer radiates from the last note even after a side swap.
        for(const s of [-1,1])wave(seq.echo??from,s,178);break;
      case 'rest':
        twin(42,18);twin(103,22,.36);
        // Even when the phrase starts with a rest, the hall remembers
        // the last call. Silencing the alarm removes its final echo.
        if(refrain)pillar(e.firstNote,17,.99)
        break
    }
    emit('sound','invoke',site)
  }
  function release(g,e,emit){
    const c=e.cast;
    e.cast=null;e.attack=1;
    emit('sound','unleash',e.lordSite);
    if(c.to!=null){
      e.dash={...c,age:0,spent:false};
      return
    }
    for(const m of c.marks){
      g.hazards.push({...m,arcane:true,site:c.site,owner:e.id,spent:false,
        life:m.v?2.85:.43,age:-m.lag,windup:c.time+m.lag})
    }
    // Don't offer a counter while a second column is still about to land.
    e.sequence.wait=Math.max(...c.marks.map(m=>m.lag+(m.v?.34:.22)))
  }
  function fight(g,e,dt,hit,emit,lo,hi){
    const t=g.drop.raid.town,book=books[e.lordSite],seq=e.sequence;
    e.blink=Math.max(0,(e.blink||0)-dt);
    e.exposed=Math.max(0,(e.exposed||0)-dt);
    e.push=0;
    if(t.pageant?.act==='turn')return;
    if(t.royal?.finale){
      e.facing=Math.sign(g.x-e.x)||e.facing;
      e.attack=.2+.45*clamp(t.royal.age/t.royal.time);
      return
    }
    if(e.dash){
      const d=e.dash,old=e.x;
      d.age+=dt;e.moving=true;e.attack=1;
      e.x=lerp(d.from,d.to,clamp(d.age/d.duration));
      if(!d.spent&&g.lift<=26&&g.x>=Math.min(old,e.x)-d.radius&&g.x<=Math.max(old,e.x)+d.radius){
        d.spent=true;hit(d.force||1)
      }
      if(d.age>=d.duration){e.dash=null;seq.wait=.16}
      return
    }
    if(e.cast){
      const c=e.cast;
      c.left-=dt;e.attack=.22+.55*(1-clamp(c.left/c.time))**2;
      if(c.left<=0)release(g,e,emit);
      return
    }
    if(seq&&seq.wait>0){
      seq.wait-=dt;
      if(seq.wait>0)return;
      // The wave may have crossed its mark long before reaching a keeper
      // who backed up. The mint signal promises a clean counter window.
      if(seq.beat===seq.moves.length-1&&g.hazards.some(h=>h.owner===e.id&&!h.spent&&h.v&&
        (h.age<0||(h.x-g.x)*Math.sign(h.v)<=h.r))){
        seq.wait=dt;return
      }
      if(++seq.beat>=seq.moves.length){
        e.sequence=null;
        expose(e,(seq.fierce?.81:1.02)+(t.silenced?.12:0)-(e.shortFuse ? .16 : 0),emit);
        return
      }
    }
    if(e.exposed>0||e.wake>0||e.stagger>.15)return;
    const dx=g.x-e.x,d=abs(dx),dir=Math.sign(dx)||e.facing;
    const range=typeof W==='number'?Math.min(book.reach,Math.max(68,W/2-19)):book.reach;
    if(abs(dx)>1)e.facing=dir;
    if(!t.royal&&d<=range&&(seq||e.cd<=0&&g.tellGap<=0)){
      if(!seq){
        const turn=e.turn||0,fierce=e.hp<=e.max/2;
        e.turn=turn+1;
        e.sequence={beat:0,fierce,moves:book.combos[turn%2].slice(0,fierce?3:2)}
      }
      invoke(g,e,lo,hi,emit);return
    }
    // A bell bearer follows the keeper into the drop zone. Casters seek
    // their preferred range but never retreat beyond their own tell range.
    const space=t.royal?.id===0?15:Math.min(book.space,range-18);
    const step=d>space+8?dir:d<space-12&&space>38?-dir:0;
    if(step&&!e.root&&!e.stagger){
      const old=e.x;
      e.x=clamp(e.x+step*e.speed*dt*(d>range?1.85:book.pace),lo,hi);
      e.moving=e.x!==old
    }
  }
  function pattern(g,a,town,turned){
    const id=a.index,size=town.size||0;
    const aid=Number(!!town.silenced)+Number(town.breach==='roof'||town.breach==='tunnel');
    const x=round(g.x),left=town.gate,right=2360,sign=x<(left+right)/2?1:-1;
    const time=1.05+.11*aid-.05*size;
    const title=titles[a.site>3?id+3:id];
    const s={id,age:0,time,hot:.15,marks:[],left,right,spent:false,
      get title(){
        if(this.returning)return 'Undertow';
        if(this.verdict)return 'Outer blades';
        if(!this.echo)return title;
        return this.broken?'Bell shattered':this.age<this.time?'Strike the bell':'Jump the echo'
      },
      recovery:.45+.19*aid,interval:4.4-.5*size+.77*aid};
    function column(u,r,delay=0){
      if(u+r>left&&u-r<right)s.marks.push({x:u,r,delay})
    }
    if(id===0){
      // The magistrate's bell falls where the player was when it rang.
      // Extra bells in larger halls catch a panicked full-distance roll.
      const r=28+size*2-aid*4;
      // Vale reverses the order at half health. The first blades leave
      // two safe lanes to move into before the central sword falls.
      s.verdict=turned&&a.site===4&&size>aid;
      const delay=a.site===4?.94:0;
      column(x,r,s.verdict?delay:0);
      if(size>aid)column(x+sign*89,r,s.verdict?0:delay);
      if(size>aid+1)column(x-sign*89,r,s.verdict?0:delay)
    }else if(id===1){
      // A golden warning along the entire waterline except for a dry island.
      // Walking into it is always possible, even without a dodge or a mount.
      s.shoal=x+sign*(44+3*size);
      s.safe=20-size*2+6*aid;
      s.height=18+2*size-3*aid;
      if(turned&&a.site===2&&aid<2)s.ebb=x;
      if(turned&&a.site===5)s.crossing=true
    }else{
      // Two chords interlock. After the first closes, step into a vacated
      // column before the next chord strikes. Sabotage breaks the harmony.
      const r=14+size-aid*2;
      column(x,r);
      if(a.site===6&&!aid)column(x,r+7,.96);
      for(const d of [-1,1]){
        column(x+d*68,r);
        if(size>aid)column(x+d*136,r);
        if(size===2&&aid===0){
          column(x+d*34,14,.82);column(x+d*102,14,.82)
        }
      }
    }
    s.marks.sort((a,b)=>a.delay-b.delay||a.x-b.x);
    s.delay=s.marks.at(-1)?.delay||0;
    s.end=s.time+s.delay+.43;
    return s
  }
  function arena(g){
    const a=g.drop?.raid,town=a?.town;
    if(!town||a.defense||a.defeated||town.lane!=='street'||!town.breach||g.x<=town.gate)return null;
    return g.enemies.find(e=>e.boss&&!e.gone&&e.hp>0&&e.hp<=e.max*2/3)
  }
  // In the second half of Orra's duel a bell that missed both fighters
  // stays on the floor. Its clappers draw back, leaving time to strike
  // the bronze or to make space and jump the two travelling crests.
  function armBell(s,town,emit){
    const aid=Number(town.silenced)+Number(town.breach==='roof'||town.breach==='tunnel');
    const speed=194-aid*14,span=182-aid*22;
    s.echo={speed,span,reach:0,height:16,r:7};
    s.age=0;s.time=.92+aid*.13;
    s.end=s.time+span/speed+.16;
    emit('sound','invoke',1)
  }
  function strikesBell(g,m){
    const a=g.swing;
    if(!a?.released)return false;
    const d=(m.x-g.x)*a.dir,r=round(m.r*.74);
    return strikeZones(a,a.age-a.move.windup).some(z=>
      d>=-z.back-r&&d<=z.front+r&&(g.lift<=28||a.groundSlam||z.motion==='meteor'))
  }
  function echo(g,s,boss,before,age,hit,emit){
    const wave=s.echo,m=s.marks[0];
    if(s.broken)return;
    if(age<0){
      if(strikesBell(g,m)){
        s.broken=true;
        wave.shattered=s.age;s.end=s.age+.24;
        boss.stagger=1.6;boss.flash=.18;
        emit('spark',m.x,aqua);emit('sound','crystal')
      }
      return
    }
    if(before<0)emit('sound','unleash',1);
    // Sweep both fronts on the collision clock. The trail is harmless,
    // including the path back to Orra once a crest has passed.
    const last=wave.reach;
    wave.reach=age*wave.speed;
    const d=abs(g.x-m.x);
    if(!s.spent&&last<=wave.span&&g.lift<=wave.height&&
      d>=last-wave.r&&d<=Math.min(wave.reach,wave.span)+wave.r){
      s.spent=true;hit(1)
    }
  }
  function tick(g,dt,hit,emit=()=>{}){
    const a=g.drop?.raid,town=a?.town;
    if(!town||g.mode!=='play'||g.active===false||g.drop.arrival>0)return;
    const leader=town.duel&&!a.defense&&!a.defeated&&g.enemies.find(e=>e.lordSite&&!e.gone&&e.hp>0);
    if(leader){
      const p=town.pageant;
      if(!leader.greeted){
        leader.greeted=true;moment(g,leader,'arrival',emit)
      }else if(p&&p.act!=='fall'){
        p.age+=dt;
        if(p.age>=p.duration)town.pageant=null;
        else if(p.act==='turn')return
      }
    }
    const boss=arena(g);
    if(!boss){town.royal=null;return}
    const change=boss===leader&&!boss.turned&&boss.hp<=boss.max/2;
    const fierce=a.site===1&&boss.hp<=boss.max/2&&(!leader||boss.turned);
    const finale=boss===leader&&typeof tempest!=='undefined'&&tempest.ready(g,boss);
    let s=town.royal;
    if(!s){
      // Schedule the change at a clean break, including when a large hit
      // crossed half health during an opening. Never cut off that opening.
      const urgent=change||(finale?!boss.finale:fierce&&!boss.lastToll);
      boss.royalWait=urgent?0:Math.max(0,(boss.royalWait||0)-dt);
      if(boss.royalWait||boss.sequence||boss.exposed>0)return;
      // Finish the current attack, including delayed projectiles, before
      // borrowing the normal encounter's casting gap. Walking stays live.
      g.tellGap=Math.max(g.tellGap||0,.1);
      if(boss.wake>0||g.enemies.some(e=>!e.gone&&(e.cast||e.dash)))return;
      if(g.hazards.some(h=>!h.spent&&(h.age<0||(h.v?(h.x-g.x)*Math.sign(h.v)<32:h.age<.19))))return;
      if(change){
        boss.turned=true;
        moment(g,boss,'turn',emit);return
      }
      s=town.royal=finale?tempest.begin(g,boss,emit):pattern(g,a,town,boss.turned);
      if(!s.finale)emit('sound',['bell','frost','echo'][s.id])
    }
    g.tellGap=Math.max(g.tellGap||0,.1);
    if(s.finale){
      if(tempest.tick(g,s,dt,hit,emit)&&g.mode==='play'){
        boss.royalWait=s.interval;
        // A clean escape earns a counter even across the whole arena.
        // Use the existing fold trail and stay on the same side.
        if(!s.spent&&!boss.root&&abs(g.x-boss.x)>44){
          boss.blinkFrom=boss.x;boss.blink=.28;
          boss.x=g.x+Math.sign(boss.x-g.x)*32
        }
        expose(boss,s.recovery,emit);
        town.royal=null
      }
      return
    }
    const before=s.age-s.time;
    s.age+=dt;
    const age=s.age-s.time;
    if(s.echo){
      echo(g,s,boss,before,age,hit,emit);
      if(g.mode!=='play')return
    }else{
      if(fierce)s.fierce=boss.lastToll=true;
      drop(g,s,boss,a,before,age,hit,emit);
      if(g.mode!=='play')return;
      if(fierce&&!s.broken&&!s.spent&&age>=s.hot){
        armBell(s,town,emit);return
      }
    }
    if(s.age>=s.end){
      // The second flood has a fresh full warning. Its refuge is the
      // keeper's original footprint. The two surges share one damage cap.
      if(s.ebb!=null&&!s.spent){
        s.shoal=s.ebb;s.ebb=null;s.returning=true;s.age=0;
        emit('sound','frost');return
      }
      boss.royalWait=s.interval;
      expose(boss,s.broken?1.6:s.recovery+.29,emit);
      boss.cd=Math.max(boss.cd||0,s.recovery);
      boss.rest=Math.max(boss.rest||0,s.recovery);
      town.royal=null
    }
  }
  function drop(g,s,boss,a,before,age,hit,emit){
    if(before<0&&age>=0){
      emit('sound',['impact','slipstream','thunder'][s.id]);
    }
    if(s.delay&&before<s.delay&&age>=s.delay)emit('sound','impact');
    // Each bell tests only on its own beat. The Ferryman loses his footing
    // if the keeper takes his place on the shoal as the water comes in.
    const bellHit=s.id===0&&s.marks.some(m=>before<m.delay&&age>=m.delay&&abs(boss.x-m.x)<=m.r);
    const ferry=a.site===5&&before<0&&age>=0&&abs(g.x-s.shoal)<=s.safe&&g.lift===0;
    if(s.crossing&&before<0&&age>=0&&!boss.root){
      // The boat deposits its keeper beside the marked landing, right
      // in reach of a grounded player who claimed the dry stone.
      boss.blinkFrom=boss.x;boss.blink=.28;
      const side=s.shoal<(s.left+s.right)*.5?1:-1;
      boss.x=s.shoal+side*28;boss.facing=-side
    }
    if(bellHit||ferry){
      boss.stagger=Math.max(boss.stagger||0,1.6);
      s.broken=true;
      boss.flash=.18;
      emit('spark',boss.x,ferry?aqua:amber)
    }
    if(!s.spent&&age>=0){
      const touches=s.id===1?
        age<s.hot&&abs(g.x-s.shoal)>s.safe&&g.lift<=s.height:
        s.marks.some(m=>age>=m.delay&&age<m.delay+s.hot&&abs(g.x-m.x)<=m.r);
      // A single contact per cycle, even if the player slips through the
      // first chord with an invulnerable dodge. Keep riposte and wards live.
      if(touches){s.spent=true;hit(1);if(g.mode!=='play')return}
    }
  }

  function rail(z,x,r,p,top){
    const y=ground-1,bright=p>.78;
    glow(z,x,y-45,r+19,shadow,.79,72,'source-over');
    rect(z,'#d612412c',x-r,top,r*2+1,y-top);
    glow(z,x,y-12,r+12,ruby,.4+.42*p,45);
    rect(z,shadow,x-r-1,y-1,r*2+3,6);
    rect(z,'#a32a49',x-r,y,r*2+1,4);
    const fill=round(r*p);
    rect(z,ruby,x-fill,y,2*fill+1,3);
    rect(z,ivory,x-fill,y,2*fill+1);
    for(const d of [-1,1]){
      const u=x+r*d;
      for(let j=top;j<y-9;j+=9){
        rect(z,shadow,u-1,j,3,8);rect(z,ruby,u,j,1,7);
        if(j>=y-p*(y-top))rect(z,ivory,u,j+2,1,4)
      }
      rect(z,shadow,u-2,y-8,5,12);
      rect(z,ruby,u-1,y-7,3,10);rect(z,ivory,u,y-7,1,7);
      if(bright)speck(z,u,y,3,ivory)
    }
  }
  function bell(z,x,r,p,age,t,cracked=false){
    const lift=age<0?94*(1-p**8):cracked?0:12*smooth(.06,.32,age);
    const y=ground-5-round(lift),k=round(r*.74),swing=age<0?round(sin(t*12)*3*(1-p)):0;
    if(!cracked)rail(z,x,r,p,104);
    for(let b=y-39;b>-10;b-=8){
      rect(z,shadow,x-3,b-7,7,9);rect(z,'#98604f',x-2,b-6,5,7);
      rect(z,'#f3c087',x-2,b-6,1,6);rect(z,shadow,x-1,b-5,3,4);rect(z,'#f9af53',x,b-10,1,6)
    }
    glow(z,x,y-14,42,cracked?aqua:ruby,.55+.3*p,38);
    oval(z,shadow,x,y-33,6,7);oval(z,'#ffca62',x,y-33,4,5);oval(z,shadow,x,y-33,2,3);
    oval(z,shadow,x+swing,y+1,5,5);oval(z,amber,x+swing,y+1,3,3);
    for(let j=0;j<31;j++){
      const w=round(k*(.28+.29*Math.sqrt(j/30)+.42*(j/30)**6));
      const b=y-31+j;
      rect(z,shadow,x-w-2,b,2*w+5,1);
      rect(z,'#8a3b3d',x-w,b,2*w+1,2);
      rect(z,'#c46535',x-w+1,b,w+2,2);rect(z,'#fcbe50',x-w+2,b,3,2);
      if(j===30||j===27||j===24||j===6){
        rect(z,'#ffc75a',x-w-1,b,2*w+3,2);rect(z,ivory,x-w,b,w,1)
      }
    }
    rect(z,shadow,x-k-1,y,k*2+3,2);rect(z,ivory,x-k+1,y-1,k*2-1,2);
    poly(z,shadow,[x,y-24,x+5,y-16,x,y-9,x-5,y-16]);
    if(cracked){
      for(const [col,w] of [[shadow,3],[aqua,1]]){
        const off=(w-1)/2;
        line(z,col,x+3-off,y-30-off,x-2-off,y-16-off,w);
        line(z,col,x-2-off,y-16-off,x+5-off,y-12-off,w);
        line(z,col,x+5-off,y-12-off,x-4-off,y-off,w)
      }
      glow(z,x,y-16,24,aqua,.8);speck(z,x,y-16,4,ivory);
      return
    }
    poly(z,ruby,[x,y-22,x+3,y-16,x,y-11,x-3,y-16]);
    speck(z,x,y-16,2,ivory);glow(z,x,y-16,14,ruby,.88);
    if(age>=0)for(const d of [-1,1])for(let j=0;j<11;j++){
      const u=x+d*round(8+age*(35+j*8)),v=ground-5-round((11+j%4*6)*sin(PI*age/.46));
      line(z,j%2?amber:ivory,u,v,u+d*(j%5),v-3)
    }
  }
  function bellEcho(z,s,cam,w){
    const m=s.marks[0],x=round(m.x-cam),y=ground-1,wave=s.echo;
    if(s.broken){
      const p=clamp((s.age-wave.shattered)/.24);
      z.globalAlpha=1-p*p;
      glow(z,x,y-17,52,aqua,.92);
      if(reduced?.matches){speck(z,x,y-18,11,aqua);return}
      for(let i=0;i<14;i++){
        const u=x+cos(i*2.4)*(8+(31+i)*p),v=y-13-(19+i%4*7)*sin(PI*p)+sin(i)*10;
        const k=2+i%3;
        poly(z,i%3?amber:aqua,[u-k,v-k,u+k,v,u-k+2,v+k+2]);line(z,ivory,u-k,v-k,u+k,v)
      }
      return
    }
    const charging=s.age<s.time,fill=clamp(s.age/s.time);
    if(charging&&abs(x)<=w/2+40)bell(z,x,m.r,1,0,0,true);
    // Short chevrons share the existing jump language. Their endpoints
    // and the height of the advancing brass lip are the collision bounds.
    for(const side of [-1,1]){
      const u=x+side*round(Math.min(wave.reach,wave.span)),end=x+side*wave.span;
      if(charging){
        const from=side>0?x:end,lit=round(wave.span*fill);
        rect(z,shadow,from,y-1,wave.span,5);
        rect(z,'#92542e',from,y,wave.span,3);
        rect(z,amber,side>0?x:end+wave.span-lit,y,lit,2);
        for(let d=37;d<wave.span;d+=34){
          const q=x+side*d,b=y-7-round(6*fill);
          for(const k of [-1,1]){
            line(z,shadow,q-2,b-2,q-2+k*4,b+2,5);
            line(z,amber,q-1,b-1,q-1+k*4,b+3,3);
            line(z,ivory,q,b,q+k*4,b+4)
          }
        }
      }else if(abs(u)<=w/2+42){
        const r=wave.r,h=wave.height,tail=Math.min(28,round(wave.reach));
        z.globalAlpha=s.spent?.28:1-smooth(wave.span,wave.span+wave.speed*.16,wave.reach);
        glow(z,u,y-7,26,amber,.86,20);
        for(let j=0;j<3;j++)line(z,j===1?ivory:amber,u,y-j*4,u-side*tail,y-j*2);
        poly(z,shadow,[u-r-2,y+2,u,y-h-3,u+r+2,y+2]);
        poly(z,amber,[u-r,y,u,y-h,u+r,y]);
        line(z,ivory,u,y-h,u+side*r,y,2);speck(z,u,y-h,2,ivory)
      }
    }
  }
  function tide(z,s,cam,w,t,p,age){
    const x=s.shoal-cam,r=s.safe,y=ground-1;
    const start=Math.max(-w/2-3,s.left-cam),end=Math.min(w/2+3,s.right-cam);
    const surge=age>=0?s.height:round(4+p*5);
    for(const [a,b] of [[start,Math.min(x-r,end)],[Math.max(start,x+r),end]]){
      if(a>=b)continue;
      rect(z,'#0c1023b8',a,y-s.height,b-a,s.height+4);
      rect(z,'#165782',a,y-surge,b-a,surge+1);
      for(let i=round(a);i<b;i+=3){
        const l=Math.min(3,b-i);
        const h=y-surge-round(2*sin(t*8+i*.15)+sin(t*6-i*.45));
        rect(z,'#36c5df',i,h,l,5);rect(z,aqua,i,h,l,2);rect(z,ivory,i,h,l);
        if(!(i%5))rect(z,'#a0f2ff',i,h-3-(i&3),1,2)
      }
      const n=Math.max(1,floor((b-a)/34));
      for(let j=0;j<n;j++){
        const u=round(a+(b-a)*(j+.5)/n),v=y-13-round(6*p);
        glow(z,u,y-5,27,age<0?amber:aqua,.39+.22*p,26);
        if(age>=0){
          for(let k=-1;k<=1;k++)rect(z,ivory,u+k*7,y-surge-8-sin(age*20+j+k)*5,2,4)
        }else{
          for(const d of [-1,1]){
            line(z,shadow,u-2,v-6,u+d*5-2,v-1,5);
            line(z,amber,u,v-5,u+d*5,v,3);
            line(z,ivory,u,v-5,u+d*5,v)
          }
        }
      }
      rect(z,shadow,a,y-1,b-a,6);
      rect(z,'#995421',a,y,b-a,3);
      rect(z,amber,a,y,(b-a)*p,3);rect(z,ivory,a,y,(b-a)*p)
    }
    // The gap itself is an island of dry stone, marked by cool beacons.
    if(abs(x)>w/2+r+16)return;
    glow(z,x,y,r+7,aqua,.39,12);
    rect(z,shadow,x-r,y,r*2,5);rect(z,aqua,x-r,y,r*2,2);
    for(const d of [-1,1]){
      const u=x+r*d;
      rect(z,shadow,u-2,y-18,5,20);rect(z,aqua,u-1,y-18,3,19);
      rect(z,ivory,u,y-18,1,16);speck(z,u,y-17,3);glow(z,u,y-17,15,aqua,.82)
    }
  }
  function teeth(z,x,r,p,age,t){
    const beat=sin(t*13+x*.01),open=age<0?smooth(.65,1,p):1-smooth(.16,.39,age);
    const y=ground-112+round(open*5),width=9+round(2*beat);
    rail(z,x,r,p,y);
    glow(z,x,y+42,r+21,'#280833',.89,89,'source-over');
    for(const d of [-1,1]){
      const u=x+r*d;
      line(z,'#661934',u,y+15,u,ground-6,2);
      for(let j=0;j<9;j++)rect(z,p>.72?ivory:'#ff9cce',u,y+17+j*10,1,6)
    }
    glow(z,x,y,29,ruby,.62+.26*p,38);
    for(const d of [-1,1]){
      oval(z,shadow,x+d*5,y,width,12);oval(z,'#a0234e',x+d*5,y,width-2,10);
      oval(z,'#ef3e51',x+d*6,y-3,width-5,5);
      rect(z,'#ffabba',x+d*7-1,y-7,2,3)
    }
    poly(z,shadow,[x-width-4,y+4,x+width+5,y+4,x,y+22]);
    poly(z,'#b6234d',[x-width-2,y+3,x+width+2,y+3,x,y+19]);
    oval(z,shadow,x,y+5,9,7);oval(z,ivory,x,y+5,7,5);
    oval(z,'#8d193c',x,y+5,3,4);rect(z,shadow,x,y+2,1,7);rect(z,ivory,x-2,y+3,2,1);
    const bite=age<0?round(open*8):round(46*open);
    for(const d of [-1,1]){
      const a=d<0?ground-1:y+17;
      for(let k=-2;k<=2;k++){
        const u=x+round(k*r*.36),v=a+d*(6+bite+((k+2)%2)*3);
        poly(z,shadow,[u-5,a,u+5,a,u,v+d*3]);
        poly(z,'#c53951',[u-4,a,u+4,a,u,v+d*1]);
        poly(z,ivory,[u-3,a,u+1,a,u,v])
      }
    }
    if(age>=0)glow(z,x,y+65,24,ruby,.76,75)
  }
  function draw(z,g,cam,w,t){
    const s=g.drop?.raid?.town?.royal;
    if(!s||!arena(g))return;
    if(reduced?.matches)t=0;
    if(s.finale){tempest.draw(z,s,cam,w,rail);return}
    if(g.drop.raid.site>=4&&typeof hallMagic!=='undefined'){
      hallMagic.draw(z,g,s,cam,w,t,rail);return
    }
    z.save();
    const age=s.age-s.time;
    if(s.echo)bellEcho(z,s,cam,w);
    else if(s.id===1){
      z.globalAlpha=1-smooth(s.hot,.43,age);
      tide(z,s,cam,w,t,clamp(s.age/s.time),age)
    }else{
      let prior=null;
      for(const m of s.marks){
        const x=round(m.x-cam),life=age-m.delay;
        if(abs(x)>w/2+m.r+37||life>.43||m.delay&&age<.16)continue;
        const p=clamp(1+life/(m.delay?m.delay-.16:s.time));
        z.globalAlpha=1-smooth(s.hot,.43,life);
        if(s.id===0)bell(z,x,m.r,p,life,t);
        else{
          if(prior&&prior.delay===m.delay){
            const from=prior.x-cam+9,to=x-9;
            for(let i=0;i<8;i++){
              const u=i/8,v=(i+1)/8;
              const a=lerp(from,to,u),b=lerp(from,to,v);
              const h=103+9*sin(u*PI)+4*sin(u*tau+t*4);
              const k=103+9*sin(v*PI)+4*sin(v*tau+t*4);
              line(z,shadow,a,h,b,k,4);line(z,'#cc254c',a,h,b,k,2);line(z,'#ff9791',a,h,b,k)
            }
          }
          teeth(z,x,m.r,p,life,t);prior=m
        }
      }
    }
    z.restore()
  }
  return {tick,draw,fight,fall}
})();
