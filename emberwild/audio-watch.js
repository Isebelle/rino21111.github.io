'use strict';
// Only the visible, committed windup has a voice. Patrol routes, reinforcements
// waiting outside the active street and the next move in a combo stay silent.
window.createEarshot=({tone,rustle,hz,harp,reed})=>{
  const heard=new WeakMap();
  const sides=[null,null],last=[-Infinity,-Infinity];
  function reset(){
    // Preserve the cast identities across a mute or pause. A new encounter
    // allocates new casts even if it reuses the same enemy IDs.
    last[0]=last[1]=-Infinity
  }
  function warning({e,c,dx,closing},t,mix){
    // Bearings are relative to the keeper, independent of camera look-ahead,
    // shake and facing. Keep some energy in the far ear for headphones.
    const distance=Math.abs(dx),pan=.84*Math.tanh(dx/94);
    const weight=e.boss?1.22:e.elite||e.captain?1.14:1;
    const v=mix*weight*(1-.56*Math.min(1,distance/245));
    const line=c.to!=null,ray=c.marks.some(m=>m.v);
    const metal=e.role==='shield'||e.role==='guardian'||e.species==='gear'||c.braced;
    if(closing){
      // A single catch in the breath as the leading edge lights. The
      // simulation clock can slow, stop or interrupt the windup at any time.
      const pitch=metal?1042:line?457:ray?693:862;
      rustle(t,metal?2850:1830,.063*v,.003,.061,pan);
      tone(t,metal?'sine':reed,pitch,.036*v,.003,.078,pan,pitch*(line?.59:.84));
      return
    }
    if(e.lordSite){
      // The ruler already plays a full, centered invocation. Place its
      // first consonant at the caster's actual position after any fold.
      rustle(t,line?1250:2490,.083*v,.003,.094,pan);
      tone(t,harp,[0,435,317,274,590,229,415][e.lordSite]||390,.039*v,.004,.107,pan,143);
      return
    }
    const pitch=hz([0,57,60,62][e.tier]||57);
    if(line){
      // A push off the floor, from a padded paw or a plated boot.
      rustle(t,metal?2350:824,.098*v,.009,.119,pan);
      tone(t,metal?harp:reed,pitch*1.48,.059*v,.007,.162,pan,pitch*.54);
      if(metal)tone(t+.016,'sine',1162,.027*v,.003,.17,pan,1107)
    }else if(ray){
      // Travelling shots breathe inwards, then rise towards release.
      rustle(t,1500,.093*v,.061,.125,pan);
      tone(t,reed,pitch*1.14,.047*v,.047,.144,pan,pitch*2.06);
      tone(t+.043,'sine',pitch*2.26,.023*v,.029,.116,pan,pitch*3.09)
    }else{
      // Stationary marks open with a brittle double knock.
      rustle(t,2830,.07*v,.004,.087,pan);
      tone(t,harp,pitch*2.97,.042*v,.002,.136,pan,pitch*1.7);
      tone(t+.063,harp,pitch*2.14,.04*v,.003,.19,pan,pitch)
    }
    if(e.elite||e.captain||e.boss)tone(t,harp,pitch*.79,.042*v,.021,.22,pan,pitch*.44)
  }
  function scan(g,t){
    if(!g||g.mode!=='play'||!g.floor||g.active===false||g.hitStop>0||g.drop?.arrival>0||
        !g.enemies?.length||!Number.isFinite(g.x)||!Number.isFinite(t))return;
    for(const e of g.enemies){
      const c=e.cast;
      if(!c||!c.marks?.length||e.gone||e.hp<=0||e.wake>0||!(c.time>0&&c.left>0&&c.left<=c.time))continue;
      const seen=heard.get(c);
      if(seen===2)continue;
      const closing=c.left<=.17;
      if(seen&&!closing)continue;
      // A missed start must not turn into an attack sound upon unmuting.
      // Late accents are sampled live, never scheduled at cast creation.
      if(!seen&&c.time-c.left>.16){heard.set(c,2);continue}
      heard.set(c,closing?2:1);
      const dx=c.from-g.x,d=Math.abs(dx);
      if(!(d<300)||c.left<.042||e.stagger>0&&!c.braced&&!e.boss)continue;
      const side=dx<0?0:1;
      if(t-last[side]<.095)continue;
      // At most one fresh cue per side. Resolve a crowd by urgency and
      // distance, then lower the quieter side without losing its location.
      const rank=(closing?640:0)+(e.boss?320:0)+(e.captain||e.elite?44:0)-d;
      if(!sides[side]||rank>sides[side].rank)sides[side]={e,c,dx,closing,rank}
    }
    // Report only audible cues. One shared dip in the room sound covers
    // both ears, even when a full group starts winding up together.
    let emphasis=0;
    for(let i=0;i<2;i++){
      const a=sides[i],other=sides[1-i];
      if(!a)continue;
      warning(a,t+.005,!other?1:a.rank<other.rank?.65:.83);
      const urgency=(a.closing||a.e.boss) ? 1 : (a.e.elite||a.e.captain||other) ? .72 : .44;
      emphasis=Math.max(emphasis,urgency*(1-.55*Math.abs(a.dx)/300));
      last[i]=t
    }
    sides[0]=sides[1]=null;
    return emphasis
  }
  return {scan,reset}
};
