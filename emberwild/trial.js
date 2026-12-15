'use strict';
// Rehearse in a separate run. Never lend gear to the campaign, even for a
// single frame. The original keeper's position, cooldowns and RNG stay put.
function createBuildTrial(build,look,emit=()=>{}){
  const {armor,weapon,charm,skill}=build;
  // Real Tower rosters. Place the first target at the right distance for
  // each technique, then leave attacks, health and movement to the live AI.
  const [room,spacing,delay]={
    8:[6,[78,128,180],1.32],       // Stagger the two owls' dives.
    7:[7,[55,104,161],.85],        // Crab in front, then two glass rays.
    9:[3,[42,86,132],.62],         // A fragile front rank within root range.
    11:[12,[49,91,146,196],.86],   // A close group under a full jump.
    3:[11,[79,125,174,218],.7],    // Two fast jackals follow the trail.
    6:[4,[95,155,210],.81]         // A tall target just beyond one dash.
  }[armor];
  const run=newRun(1979+armor,emit,null,createClaims),g=run.state;
  const path=floor(skill/6),first=path*6,rank=paths[path].skills[skill%6];
  const ranks=Array(18).fill(0);
  ranks[skill]=rank[1];
  if(skill!==first)ranks[first]=Math.max(rank[2],3-rank[1]);
  Object.assign(g,{mode:'play',active:true,trial:build,trialRound:0,floor:room,
    name:build.name,x:-80,cam:-80,potions:5,look:{...g.look,...look},
    equipped:weapon,weapons:[weapon],armor,armors:[armor],level:1+ranks.reduce((a,b)=>a+b)});
  // The save validator also enforces normal prerequisites and point costs.
  run.growth.restore({ranks,art:path,charms:[charm],slots:[charm]});
  const roll=randomSeed(121+room);
  function wave(){
    g.trialRound++;g.cleared=false;
    encounters.start(g,roll);
    const dir=g.x>46?-1:g.x< -46?1:g.facing;
    if(armor===6)g.enemies.reverse();
    for(const [i,e] of g.enemies.entries()){
      e.x=g.x+dir*spacing[i];e.facing=-dir;
      // Let the keeper read the opening cue. Later rounds have a rest
      // before the group appears, so they need only the normal windup.
      e.wake=i*delay+(g.trialRound===1?.5:0);e.cd=.56+e.wake;
      e.id+=8*(g.trialRound-1)
    }
  }
  // Reinforcements stay in this room, so a bell charge, protective wave
  // or burning trail can carry through to the next group.
  wave();run.growth.newArea();
  g.health=g.max-(armor===7?2:0);g.focus=100;
  run.growth.freshCoat();
  let rest=0;
  run.afterTick=dt=>{
    if(g.mode!=='play'||!g.cleared||g.health<=0||dt<=0)return;
    if(!rest){
      g.health=Math.min(g.max,g.health+1+Number(run.growth.charm(2)));
      g.potions=Math.min(5,g.potions+1);
      emit('health')
    }
    rest+=dt;
    if(rest>=1.35-1e-8){
      rest=0;wave();emit('sound','bell')
    }
  };
  return run
}
