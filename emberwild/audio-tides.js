'use strict';
// The director reads the live room. A streamed actor that is still on its
// walking route hasn't seen the player. Hold the pulse across short gaps
// between strikes, but never across a doorway, crossing or ruler's fall.
window.createMusicDirector=()=>{
  let lastRoom=null,lastRaid=null,battle=0,watch=0;
  function read(g,now){
    const raid=g?.drop?.raid,town=raid?.town;
    if(raid!==lastRaid||town?.lane!==lastRoom){
      lastRaid=raid;lastRoom=town?.lane;battle=watch=0
    }
    if(!g)return null;
    if(g.mode==='ashes')return 'ashes';
    if(g.passage)return null;
    if(g.mine&&!g.drop&&!g.floor)return 'mine';
    if(g.woods&&!g.drop&&!g.floor)return 'woods';
    if(g.heardDemo!=null&&raid)return ['explore','suspicion','combat','boss','aftermath'][g.heardDemo];
    if(!g.floor&&!g.drop&&g.realm&&g.haven&&g.equipped>=0)return 'home';
    if(!raid||!town||!raid.site)return null;
    if(raid.defense)return raid.defeated?'aftermath':raid.waveBreak?'suspicion':'combat';
    if(raid.defeated||raid.drained)return 'aftermath';
    if(town.duel)return 'boss';
    if(g.drop.arrival>0)return 'explore';
    let pressure=town.alert>0;
    for(const e of g.enemies||[]){
      if(e.gone||e.hp<=0)continue;
      const d=Math.abs(e.x-g.x);
      if(e.cast||e.dash||e.attack>0||e.signal||e.flash>0||
          !e.route&&e.wake<=0&&d<190)battle=now+1.65;
      if(d<Math.min(275,(e.route?.notice||170)+76))pressure=true
    }
    if(g.hazards?.some(h=>!h.spent&&Math.abs(h.x-g.x)<215))battle=now+1.65;
    if(pressure)watch=now+.85;
    if(now<battle)return 'combat';
    return now<watch?'suspicion':'explore'
  }
  return {read}
};

// A single pulse and chord position survive a change in alert level.
// Each shore has a meter, walking bass, countermelody and a short melodic
// answer to its ruler. All pitches below are MIDI notes. An empty beat is 0.
window.createIslandScore=({ctx,gain,scenery,tone,pluck,reed,harp,hz,strings,rustle,rulerNote,themes})=>{
  const parts=[null,
    // Last Shift. Bronze bells in two groups of three.
    {step:.297,bass:[38,34,41,36,38,31,34,33],third:[3,4,4,4,3,3,4,3],
      lead:[[57,0,60,62,0,65],[62,0,0,57,0,0],[65,0,69,67,65,0],[64,0,60,0,0,0],
        [57,60,62,69,0,67],[65,0,62,0,58,0],[60,62,65,0,62,0],[57,0,0,0,0,0]],
      walk:[0,7,12,3,7,15],drum:'K..s.k'},
    // The Weir. A long breath, then a short tide, 3+2.
    {step:.372,bass:[41,37,44,39,34,41,39,36],third:[3,4,4,4,3,3,4,3],
      lead:[[65,0,60,63,65],[68,0,0,65,0],[63,0,60,0,58],[55,0,0,0,0],
        [58,60,61,65,0],[63,0,60,0,0],[58,0,55,60,0],[55,0,0,0,0]],
      walk:[0,12,7,3,10],drum:'K..sk'},
    // Many Mouths. An answering voice enters across the barline.
    {step:.244,bass:[43,39,36,38,43,41,39,38],third:[3,4,3,3,3,4,4,3],
      lead:[[67,0,63,62,0,0,55,0],[58,0,0,63,0,62,0,0],[60,0,55,0,63,0,67,0],[62,0,0,0,0,0,0,0],
        [67,0,70,0,69,67,62,0],[65,0,60,0,57,0,0,0],[58,0,62,63,0,67,0,0],[62,0,0,0,0,0,0,0]],
      walk:[0,7,3,12,0,7,15,7],drum:'K.k.s..k'},
    // Noon Without Shadows. Brass in seven, 2+2+3.
    {step:.229,bass:[45,42,38,40,45,37,38,40],third:[4,3,4,4,4,3,4,4],
      lead:[[57,64,0,69,73,0,0],[69,0,66,64,0,0,0],[62,0,66,69,0,66,0],[64,0,0,0,0,0,0],
        [69,0,73,0,76,73,0],[68,0,64,0,61,0,0],[62,64,66,0,69,0,0],[68,0,64,0,0,0,0]],
      walk:[0,7,0,12,3,7,12],drum:'K.s.K.k'},
    // A Seat on the Ferry. High whistle against a slow rocking oar.
    {step:.316,bass:[45,40,38,45,42,38,40,45],third:[4,4,4,4,3,4,4,4],
      lead:[[76,0,73,69,0,0],[71,0,68,0,0,0],[69,0,66,62,0,64],[61,0,0,0,0,0],
        [69,0,73,78,0,76],[74,0,69,66,0,0],[68,0,71,76,0,73],[69,0,0,0,0,0]],
      walk:[0,12,7,3,12,7],drum:'K..s..'},
    // Names in the Well. The upper pipe echoes one beat late.
    {step:.281,bass:[41,44,37,39,41,34,37,36],third:[3,4,4,4,3,3,4,3],
      lead:[[65,0,60,0,68,0,0,0],[67,0,63,0,60,0,0,0],[61,0,65,0,0,68,0,0],[63,0,0,0,0,0,0,0],
        [65,0,60,0,68,0,72,0],[70,0,65,0,61,0,0,0],[60,0,61,0,65,0,0,0],[60,0,0,0,0,0,0,0]],
      walk:[0,7,12,15,12,7,3,7],drum:'K..ks.k.'}
  ];
  // bass and air, signature, approaching footsteps, percussion, regent
  const levels={explore:[.88,1,0,0,0],suspicion:[.94,.66,.63,.18,0],
    combat:[1,.87,1,.96,0],boss:[1,.28,.83,1,1],aftermath:[.58,.9,0,0,0]};
  let section=null,site=0,stage=null,next=0,beat=0,gap=0;
  function reset(t=ctx.currentTime){
    if(section)section.main.gain.setTargetAtTime(0,t,.086);
    section=null;stage=null;site=0
  }
  function turn(id,phase,t,quiet){
    const finish=phase==='aftermath';
    if(!section||site!==id){
      reset(t);
      const main=gain(scenery,1);
      section={main,lanes:levels[phase].map(v=>gain(main,v))};
      site=id;beat=0;next=t+.045;gap=0
    }
    if(phase===stage&&quiet===section.quiet)return;
    if(finish||stage==='boss'||stage==='aftermath'||phase==='boss'){
      // Let the entrance and final stroke own the foreground. Hard-cutting
      // Web Audio oscillators would click, so retire the whole old group.
      section.main.gain.setTargetAtTime(0,t,finish?.059:.15);
      const main=gain(scenery,1);
      section={main,lanes:levels[phase].map(v=>gain(main,v))};
      gap=finish?1.46:phase==='boss'?.65:.13;
      beat=0;next=t+gap
    }else{
      levels[phase].forEach((v,i)=>section.lanes[i].gain.setTargetAtTime(v,t,v?.19:.34))
    }
    if(quiet)section.main.gain.setTargetAtTime(0,t,.2);
    section.quiet=quiet;stage=phase
  }
  function beatAt(t,drift){
    const part=parts[site],n=part.walk.length,j=beat%n,bar=Math.floor(beat/n),row=bar%8;
    const root=part.bass[row],third=part.third[row],pace=part.step;
    const [low,high,feet,pulse,crown]=section.lanes;
    const regal=stage==='boss',charged=stage==='combat'||regal;
    const walk=part.walk[j],side=j%2?.45:-.45;
    const f=hz(root),pan=site===2?-.32:site===5?.31:row%2?.21:-.21;
    if(stage==='aftermath'){
      // One farewell, with the A-C-D contour from home, then room tone.
      if(bar>3)return;
      const base=part.bass[0],cell=[7,10,12,19,0,17];
      if(j===0){
        const bass=hz(base);
        tone(t,reed,bass,.035,.35,3.6,-.17,bass,low);
        tone(t+.075,'sine',bass*1.5,.032,.54,3,.2,bass*1.5,low)
      }
      const step=bar===0?cell[j]:bar===1?([15,0,12,0,0,0,0,0][j]):bar===2&&j===0?7:0;
      if(step)rulerNote(t,site,hz(base+step+(base<38?12:0)),.035,2.68,pan,high);
      return
    }
    const spare=!charged&&bar%16>=12;
    if(!j){
      const length=pace*n;
      tone(t,reed,f,.037,.081,length*1.85,-.15,f*.999,low);
      tone(t+.05,'sine',hz(root+7),.024,.16,1.98*length,.22,f*1.5,low);
      if(!spare)tone(t+.09,'sine',hz(root+third+12),.012,.3,length*1.49,.39,hz(root+third+12),low)
    }
    if(!spare){
      const note=part.lead[row][j];
      if(note){
        const volume=(j?.035:.046)*(bar%16>=8?.86:1);
        rulerNote(t+drift,site,hz(note),volume,charged?.78:1.57,pan,high);
        if((site===6||site===3)&&!charged&&j%4===0){
          const answer=hz(note-(site===6?12:0));
          tone(t+pace*.91,reed,answer*1.006,.013,.128,.87,-pan,answer,high)
        }
      }
      if((j===0||j===Math.floor(n/2))&&row!==7&&!regal){
        const backing=root+12+(j?third:7);
        strings(t+.025,backing,.012,side,1.05,high)
      }
    }
    if(stage!=='explore'){
      const pitch=root+(walk===3?third:walk===15?12+third:walk===10?7:walk);
      if(charged||!(j%2)){
        pluck(t+drift,pitch,charged?.034:.028,side*.73,charged?.49:.63,feet);
        if(charged&&j%3===1)tone(t+pace*.54,harp,hz(pitch+12),.014,.007,.15,-side,hz(pitch+12),feet)
      }
      const drum=part.drum[j];
      if(drum==='K'||charged&&drum==='k'){
        const v=drum==='K'?.081:.049;
        tone(t,'sine',122,v,.004,.33,0,48,pulse);rustle(t,344,v*.39,.002,.109,side*.41,pulse)
      }else if(drum==='s'){
        rustle(t,1480,.056,.003,.148,side*.48,pulse);
        tone(t,harp,175,.038,.003,.186,side*.3,91,pulse)
      }
      if(charged&&j%2===1)rustle(t+drift,3620,.021,.005,.088,-side,pulse)
    }
    if(regal){
      const chant=themes[site].notes;
      const index=row%2===0?j:n-1-j;
      if(index<chant.length){
        const note=chant[index]+(row%2?0:-12);
        rulerNote(t+.023,site,hz(note),.047,1.2,-pan,crown);
        if(!index)tone(t,reed,f*2,.023,.106,.94,pan,f*2,crown)
      }
      if(j===n-1)rustle(t+.04,514,.054,.09,.16,.2,crown)
    }
  }
  function tick(g,t,phase){
    const raid=g.drop?.raid,id=raid?.site;
    if(!parts[id]||!levels[phase]){reset(t);return}
    turn(id,phase,t,!!(raid.drained&&raid.extinguished&&!raid.defense));
    if(section.quiet)return;
    if(next<t-.02)next=t+.014;
    const pace=parts[site].step*({combat:.88,boss:.79,aftermath:1.52}[phase]||1);
    // The shortest step is 181ms. No frame ever needs a backlog.
    if(next<=t+.18){
      beatAt(Math.max(t+.005,next),beat%2?.01:0);beat++;next+=pace
    }
  }
  return {tick,reset}
};
