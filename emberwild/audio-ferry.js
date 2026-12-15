'use strict';
// The Seventh Seat. Each of the six pages joins two adjacent notes of
// A Light Kept. Ione takes the last note when all six shores sing together.
window.createFerryMusic=({ctx,gain,tone,hz,harp,reed,rulerNote,themes,scenery,voices})=>{
  const song=[57,60,62,69,67,65,62];
  const beats=[0,1,2,3,5,6,8];
  // Shore bells, then the last few steps home. Zeros are missing voices.
  const endings={
    chorus:[.225,50,song],
    kept:  [.245,50,[57,60,62,69,67,62,69]],
    harbor:[.275,53,[57,60,62,69,65,67,65]],
    mixed: [.285,48,[57,60,62, 0,65,64, 0]],
    alone: [.330, 0,[57,60,62, 0,57, 0, 0]],
    open:  [.260, 0,[57,60,62,69, 0, 0, 0]]
  };
  let chime,phrase;
  // Fade the whole previous phrase, including any notes still to come.
  // A page turning cannot cut off a discovery or a hostile warning.
  const fade=(bus,t)=>bus?.gain.setTargetAtTime(0,t,.014);
  function reset(t=ctx.currentTime){
    fade(chime,t);fade(phrase,t);
    chime=phrase=null
  }
  function discover(t,site){
    fade(chime,t);chime=gain(voices,1);
    // Two soft strikes from the local tune, kept at centre in combat.
    const [first,second]=themes[site].notes,octave=first<60?12:0;
    tone(t,harp,hz(first+octave),.021,.005,.27,0,undefined,chime);
    rulerNote(t+.093,site,hz(second+octave),.031,.43,0,chime)
  }
  function remember(t,site){
    const a=hz(song[site-1]),b=hz(song[site]);
    tone(t,reed,a,.042,.045,1.06,-.095,a*.997,phrase);
    rulerNote(t+.29,site,b,.043,1.38,.13,phrase);
    tone(t+.31,'sine',b/2,.017,.09,1.19,0,b/2,phrase)
  }
  function crossing(t,state){
    const [pace,bass,line]=endings[state];
    const solo=state==='alone';
    if(bass)tone(t,harp,hz(bass),.027,.054,3.24,-.13,undefined,phrase);
    for(let i=0;i<line.length;i++){
      if(!line[i])continue;
      const at=t+pace*beats[i],f=hz(line[i]);
      const held=i===6||!line[i+1],span=held?1.82:.93;
      const side=(i%2?1:-1)*.17;
      if(state==='chorus'&&i<6){
        rulerNote(at,i+1,f,.046,span,side,phrase)
      }else{
        const wave=state==='kept'||state==='open'?harp:reed;
        tone(at,wave,f,solo?.034:.041,wave===harp?.009:.052,span,
          solo||i===6?0:side,f*(solo?.987:.999),phrase)
      }
      // Full crossings settle on a low fifth beneath the last voice.
      if(i===6){
        tone(at+.019,harp,hz(bass),.028,.016,2.25,-.16,undefined,phrase);
        tone(at+.085,'sine',hz(bass+7),.019,.072,2.09,.16,undefined,phrase)
      }
    }
  }
  function play(name,t,a){
    if(!Number.isFinite(t)||t<0)return false;
    if(name==='crossing'){
      if(a==='ashes'){reset(t);return true}
      if(typeof a!=='string'||!Object.hasOwn(endings,a))return false
    }else if((name!=='remember'&&name!=='ribbon')||!Number.isInteger(a)||a<1||a>6)return false;
    if(name==='ribbon')discover(t,a);
    else{
      fade(phrase,t);phrase=gain(scenery,1);
      if(name==='remember')remember(t,a);
      else crossing(t,a)
    }
    return true
  }
  return {play,reset}
};
