'use strict';
// A Light Kept. Lio's three waylamp notes become the pickup of a longer
// song in 6/8. Each row has a bass, fifth, inside voice and high answer,
// then six eighths for the lead. A zero leaves the last note to decay.
window.createHearthSong=({tone,rustle,pluck,hz,harp,reed,gain,ctx,scenery,strings})=>{
  const tune=[
    [38,45,53,74,   57,60,62, 69, 0,67],
    [34,41,50,70,   65, 0,62, 58, 0,60],
    [41,48,57,72,   62, 0,65, 69,67,65],
    [36,43,52,67,   64, 0, 0,  0, 0, 0],

    [38,45,53,77,   57,60,62, 65,67,69],
    [31,38,46,74,   70, 0,69, 67, 0,62],
    [36,43,52,72,   64, 0,67, 60, 0, 0],
    [38,45,53,69,   62, 0, 0,  0, 0, 0],

    [41,48,57,77,   57,60,62, 72, 0,69],
    [36,43,52,76,   67, 0, 0, 64,67,64],
    [34,41,50,70,   65, 0,67, 69, 0,62],
    [33,40,48,72,   64, 0, 0,  0, 0, 0],

    [38,45,53,74,   57,60,62, 69, 0,67],
    [34,41,50,70,   65, 0,62, 60, 0,58],
    [33,40,49,69,   57, 0,64, 67,64,61],
    [38,45,53,74,   62, 0, 0,  0, 0, 0]
  ];
  // The second time around the lantern tune climbs above the roofs.
  // Change the third phrase, keeping the ending.
  const descant=[
    [41,48,57,72,   65,69,72, 76, 0,72],
    [36,43,52,76,   74, 0,72, 67, 0,64],
    [34,41,50,70,   65, 0,62, 58,60,62],
    [33,40,48,72,   60, 0, 0,  0, 0, 0]
  ];
  let bus,band,ornaments,state,step,at,level,backing,detail;
  function reset(t=ctx.currentTime){
    // Release the old performance, including its one scheduled pickup.
    if(bus)bus.gain.setTargetAtTime(0,t,.027);
    bus=band=ornaments=state=null
  }
  function begin(t,phase){
    reset(t);
    state=phase;step=0;
    at=t+(phase==='cold'?2.7:phase==='ashes'?.65:.04);
    level=backing=detail=1;
    bus=gain(scenery,1);
    if(phase==='home'){
      band=gain(bus,1);
      ornaments=gain(band,1)
    }
  }
  function lead(t,note,v,length){
    const f=hz(note);
    // A breath that goes a few cents flat when the air runs out.
    tone(t,reed,f,v,.042,length,.025,f*.997,bus)
  }
  function ending(t){
    // Just the first two bars and their resolution. Let a longer breath
    // out at each rest, then stay silent until a new keeper takes over.
    if(step>12)return;
    const n=tune[Math.floor(step/6)][4+step%6];
    const late=step/12;
    if(n)lead(t,n,.053-.018*late,step===12?4.8:1.32+late*1.56);
    at=t+.40+late*late*.55;step++
  }
  // Only the first two notes of Lio's call reach the house through the
  // rain. Leave the resolving D for the instant the furnace catches.
  function cold(t){
    const pitch=hz(step?60:57);
    tone(t,reed,pitch,.015,.24,3.1,step?.12:-.17,pitch*.995,bus);
    at=t+(step?16.8:.94);step=1-step
  }
  // The same pickup carried through the boughs. Pluck a low string, then
  // answer it from the other side of the canopy. The last note of the
  // call stays silent until the furnace has been lit back in town.
  const path=[
    [45,57,60,0], [41,65,60,57], [43,55,60,0], [45,57,60,62],
    [41,53,57,60], [43,60,55,0], [45,57,60,62], [0,0,0,0]
  ];
  function woods(t,warm){
    const i=Math.floor(step/4),j=step%4,n=path[i][j];
    const side=i%2?.36:-.36;
    if(!j&&n){
      const f=hz(n);
      tone(t,reed,f,.018,.33,4.6,side*.5,f*.998,bus);
      tone(t+.18,'sine',f*1.5,.011,.25,3.8,-side,f*1.5,bus)
    }else if(n&&(warm||n!==62)){
      strings(t,n,warm?.021:.015,j===2?-side:side,2.1,bus);
      if(warm&&j===3)tone(t+.12,'sine',hz(n+12),.008,.16,2.6,-side,hz(n+12),bus)
    }
    at=t+[1.27,.65,.64,2.56][j];step=(step+1)%32
  }
  // A bowed bass and the hollow ring of a suspended rail. Each phrase
  // reaches the far wall on the opposite side. The warden's chamber
  // adds a pulse, replaced by the waylamp notes once the stone settles.
  const shafts=[
    [38,65,62,57], [34,62,57,53], [36,60,55,0], [38,57,53,50],
    [41,69,65,60], [36,67,64,60], [33,64,60,57], [38,62,57,0]
  ];
  function mine(t,g){
    const i=Math.floor(step/4),j=step%4,side=i%2?.34:-.34;
    const deep=Math.max(0,Math.min(1,((g.x||0)-1120)/250));
    const cleared=g.campaign?.mine?.cleared;
    const pulse=cleared?0:deep,n=cleared&&i===7&&j?[57,60,62][j-1]:shafts[i][j];
    if(!j){
      const f=hz(n);
      tone(t,reed,f,.021,.53,6.4,side*.3,f*.997,bus);
      tone(t+.17,'sine',2*f,.011,.6,4.8,-side,2.006*f,bus)
    }else if(n){
      const f=hz(n);
      tone(t,harp,f,.016,.013,3.2,side,f,bus);
      tone(t+.006,'sine',f*2.66,.004,.019,1.41,side,f*2.65,bus);
      tone(t+.29,'sine',f,.008,.09,2.36,-side,f*.998,bus)
    }
    if(pulse>.02){
      tone(t,'sine',110,.03*pulse,.042,.39,0,58,bus);
      tone(t+.23,reed,99,.012*pulse,.034,.26,-.14,66,bus)
    }
    at=t+[1.85,1.26,.92,2.84][j]*(1-.4*pulse);step=(step+1)%32
  }
  function kindle(t){
    // Start a fresh bar only on the live action. Continuing a save halfway
    // through the walk to the pier simply starts the normal home score.
    begin(t,'home');
    const root=hz(50);
    tone(t,reed,root,.041,.26,4.3,-.09,root,bus);
    tone(t+.16,'sine',root*1.5,.026,.31,3.62,.16,root*1.5,bus);
    for(const [delay,note,pan] of [[.32,57,-.24],[.73,60,.08],[1.14,62,.28]]){
      strings(t+delay,note,.032,pan,2.6,bus)
    }
    lead(t+1.22,62,.034,3.6);
    at=t+3.5
  }
  function town(g){
    if(g.realm&&typeof homeLife!=='undefined')return homeLife.view(g);
    const r=g.realm||{},poor=(r.embers??g.haven?.cinders??14)<8,scarce=r.food<=2;
    return {hour:12,poor,scarce,festival:r.embers>=22&&r.food>=10,
      links:r.links&~r.starved,damage:!!r.hearth?.damage}
  }
  function mix(g,v){
    const indoors=!!g.passage||g.mode==='lodge'||g.mode==='create'||g.mode==='bag'&&g.returnedFrom==='lodge';
    const quiet=v.poor||v.damage,dance=v.festival&&!quiet&&!v.scarce;
    const day=v.hour>=6&&v.hour<21;
    const soft=indoors?.71:g.mode==='talk'?.68:day||dance?1:.84;
    if(level!==soft)bus.gain.setTargetAtTime(level=soft,ctx.currentTime,.19);
    const solo=g.heardDemo===0||quiet;
    const players=solo?0:v.scarce?.52:1;
    const extras=solo||v.scarce?0:1;
    if(players!==backing)band.gain.setTargetAtTime(backing=players,ctx.currentTime,.13);
    if(extras!==detail)ornaments.gain.setTargetAtTime(detail=extras,ctx.currentTime,.15);
    return {dance,day,indoors,quiet}
  }
  function answer(t,site,pitch){
    // The six visiting players keep their own timbre but fit the local key.
    const f=hz(pitch),pan=site%2?.47:-.42;
    switch(site){
      case 1:
        tone(t,harp,f,.014,.008,.98,pan,f,ornaments);
        tone(t,'sine',f*2.008,.005,.003,.77,pan,f*2,ornaments);break;
      case 2:
        tone(t,reed,f*.5,.018,.121,1.4,pan,f*.5,ornaments);
        tone(t,'sine',f*.95,.008,.088,.99,pan,f,ornaments);break;
      case 3:strings(t,pitch,.012,pan,1.36,ornaments);break;
      case 4:pluck(t,pitch-12,.016,pan,1.55,ornaments);break;
      case 5:tone(t,'sine',f,.018,.071,1.15,pan,f*.991,ornaments);break;
      case 6:
        tone(t,reed,f,.013,.063,1.32,pan,f,ornaments);
        tone(t+.072,'sine',f*2.01,.005,.079,.71,-pan,f*2,ornaments);break
    }
  }
  function accompany(g,v,feel,t,row,b,i){
    const h=g.haven||{},[root,fifth,third,high]=row,n=row[b+4],down=b%3===0;
    const {dance,day,indoors}=feel;
    const x=g.x??190;
    const pan=u=>Math.max(-.77,Math.min(.77,(u-x)/318));
    const close=Math.max(0,1-Math.abs(x-190)/(v.bright?620:418));
    // The melody continues past the last pier. Lio's pick stays where he
    // stands on the street, audible at night only when the dance is on.
    if(!indoors&&(dance||day&&close>.035)&&n&&(down||(!v.scarce&&i%4===0))){
      strings(t+.014,n,(.023*close*close+(dance?.012:0))*(down?1:.69),pan(190),down?1.35:.71,band)
    }
    // The smith brings a bass viol, the tailor a small harp, the market a
    // hammered psaltery. Only the two lowest voices survive a lean pantry.
    if((h.restored&1)&&b===0){
      const f=hz(root);
      tone(t,reed,f,.032,.081,3.8,-.18,f,band);
      // The low G1 and A1 speak through an overtone on smaller speakers.
      tone(t+.016,'sine',f*2,.013,.145,2.25,-.12,f*2.001,band)
    }
    if(!detail)return;
    if((h.restored&2)&&(b===2||b===4&&i%4!==3)){
      pluck(t+.009,b===2?fifth+12:third+12,b===2?.016:.013,-.35,1.55,ornaments)
    }
    if((h.restored&4)&&(b===3&&i%2===0||b===1&&i%4===3)){
      const f=hz(high-12);
      tone(t,harp,f,.018,.006,1.86,.29,f,ornaments);
      tone(t+.019,'sine',f*2.003,.008,.006,.83,.33,f*2,ornaments)
    }
    // The pulse of a wheel, the anvil and the answering belfry. These are
    // separate from the sounds of the actual buildings at close range.
    if(h.mill&&b===5&&i%4!==3)tone(t,harp,186,.013,.004,.11,-.28,105,ornaments);
    if(h.forge&&b===2&&i%2===1)rustle(t,1430,.012,.02,.19,.48,ornaments);
    if(h.bell&&i%4===3&&b===0){
      const f=hz(high);
      tone(t+.015,'sine',f,.016,.015,3.31,.23,f,ornaments);
      tone(t+.019,'sine',f*2.015,.004,.008,1.08,.31,f*2,ornaments)
    }
    if(h.garden&&i%4===1&&b===4){
      tone(t,'sine',hz(high-5),.009,.053,.48,.31,hz(high),ornaments)
    }
    if(h.lantern&&i%4===0&&b===5)pluck(t,high,.011,-.48,1.46,ornaments);
    if(h.anchor&&i%2===0&&b===0){
      const f=hz(fifth);
      tone(t,'sine',f,.022,.42,3.38,.18,f*1.001,ornaments)
    }
    if(h.cartographer&&i%4===2&&b===3){
      tone(t,reed,hz(high-12),.015,.19,1.62,.56,hz(high-12),ornaments)
    }
    // Leave a hole for the visitor at the end of every other bar.
    if(v.links&&i%2===1&&b===3){
      const site=v.guest||31-Math.clz32(v.links&-v.links);
      answer(t+.048,site,high)
    }
    if(dance&&down){
      const side=pan(b?350:570);
      tone(t,'sine',b?168:132,.02,.006,.143,side,74,ornaments);
      rustle(t+.012,b?1250:820,.015,.004,.09,side,ornaments);
      if(b&&i%2===0){
        const f=hz(high);
        tone(t+.049,reed,f*.997,.016,.087,.96,pan(560),f,ornaments)
      }
    }
  }
  function tick(g,t,phase){
    if(phase!=='home'&&phase!=='cold'&&phase!=='woods'&&phase!=='mine'&&phase!=='ashes'){reset(t);return}
    if(state!==phase)begin(t,phase);
    if(phase==='ashes'&&step>12)return;
    // Schedule one eighth ahead. A sleeping tab never sends its missed
    // notes in a burst, and moving past Lio never restarts the phrase.
    if(at>t+.17)return;
    const start=Math.max(at,t+.012);
    if(phase==='mine'){mine(start,g);return}
    if(phase==='woods'){woods(start,!(g.campaign?.stage<3));return}
    if(phase==='cold'){cold(start);return}
    if(phase==='ashes'){ending(start);return}
    const v=town(g),feel=mix(g,v);
    const beat=step%6,i=Math.floor(step/6)%18;
    const row=step>=108&&i>=8&&i<12?descant[i-8]:tune[i];
    const pace=feel.quiet?.39:v.scarce?.345:feel.dance?.245:.3;
    if(row){
      const n=row[beat+4],held=!row[beat+5];
      if(n){
        const volume=(feel.quiet?.025:v.scarce?.035:.046)*(beat%3===0?1:.79);
        const length=held?(i%4===3?3.7:1.95):1.03;
        lead(start,n,volume,length*pace/.3)
      }
      if(backing)accompany(g,v,feel,start,row,beat,i)
    }
    // Two empty bars between verses, long enough for a footstep or a
    // resident's voice to become the foreground again.
    at=start+pace;step=(step+1)%216
  }
  return {tick,reset,kindle}
};

