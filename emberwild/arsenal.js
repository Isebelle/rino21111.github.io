'use strict';
// The same timing data drives collision, animation, input and audio.
// The combo window and the visible ready stance share an elapsed-time clock
// but expire independently. A fresh run starts at the fully stowed end.
const comboWindow=.48,weaponReadyTime=5,stowDuration=.24;
const fullyStowed=weaponReadyTime+stowDuration;
const spearPoint=.74; // Fraction of full reach where a thrust sets the point.
function move(windup,active,cycle,reach,behind,damage,push,stun,stop){
  return {windup,active,cycle,reach,behind,damage,push,stun,stop}
}
function weapon(id,name,tint,summary,...moves){
  return {id,name,tint,summary,moves,reach:moves[0].reach,damage:moves[0].damage}
}
// Individual hits share one input and recovery. The renderer reads the
// exact same offsets, even when leveling shortens the time between hits.
function beat(at,duration,front,back,damage,push,stun){
  return {at,duration,front,back,damage,push,stun}
}
function sequence(windup,cycle,stop,...beats){
  const end=beats.at(-1);
  const m=move(windup,end.at+end.duration,cycle,
    Math.max(...beats.map(h=>h.front)),Math.max(...beats.map(h=>h.back)),
    beats.reduce((v,h)=>v+h.damage,0),end.push,end.stun,stop);
  m.beats=beats.map((h,id)=>({...h,id}));
  return m
}
// Every contact names its arc. Facing, air variants, trails and damage all
// use the same beats. Shoulder poses are authored per move (gather / strike / release).
function arc(motion,...args){return {...beat(...args),motion}}
function signature(id,name,inks,summary,poseKeys,...moves){
  const item=weapon(id,name,inks[1],summary,...moves);
  item.inks=inks;item.poseKeys=poseKeys;
  return item
}
const gear=[
  weapon('sword','Old sword','#aa7957','Two quick cuts, a backhand, then a spin',
    move(.050,.105,.285,59,28,1,5,.10,.033),
    move(.060,.115,.290,64,31,1,5,.13,.033),
    {...move(.038,.087,.228,68,18,1,3,.09,.025),backhand:true},
    move(.105,.180,.500,79,75,2,27,.28,.067)),
  weapon('spear','Spear','#46ced1','Two jabs, a cross sweep, a flick and a long thrust',
    move(.066,.120,.370,104,6,3,5,.12,.033),
    move(.044,.082,.234,96,6,2,2,.09,.027),
    {...move(.090,.136,.365,73,57,3,4,.15,.036),sweep:true},
    {...move(.039,.080,.215,110,6,2,4,.08,.022),flick:true},
    move(.130,.185,.600,146,9,5,32,.26,.067)),
  weapon('greatsword','Greatsword','#d493ff','A broad cleave into a ground quake',
    move(.150,.155,.610,82,18,6,10,.28,.05),
    move(.235,.230,.910,121,19,8,44,.46,.10)),
  weapon('briarclaw','Briarclaw','#a5ef62','Reel them in, cut twice, erupt in thorns',
    sequence(.080,.39,.033,beat(0,.15,103,4,3,-38,.22)),
    sequence(.055,.37,.033,beat(0,.08,53,8,2,2,.09),beat(.116,.10,67,12,2,2,.10)),
    sequence(.130,.62,.05,beat(0,.10,56,44,2,2,.15),beat(.158,.14,98,81,5,31,.24))),
  weapon('wintertide','Wintertide','#86edff','Chill with a lance, then send three ice waves',
    sequence(.080,.35,.033,beat(0,.13,115,5,4,4,.10)),
    sequence(.151,.786,.05,beat(0,.088,93,6,2,3,.08),beat(.132,.088,125,6,2,3,.10),beat(.275,.132,164,6,4,27,.23))),
  weapon('solstice','Solstice','#ffc357','Cleave, orbit twice, then detonate the sun',
    sequence(.130,.49,.05,beat(0,.15,87,21,6,8,.175)),
    sequence(.110,.62,.05,beat(0,.124,73,56,4,3,.112),beat(.174,.135,87,82,4,9,.16)),
    sequence(.195,.914,.083,beat(0,.124,65,13,4,5,.175),beat(.283,.194,142,106,8,39,.32))),
  signature('quickstep','Quickstep',['#c95827','#ffa654','#fffbce'],'Point, cross, flick, rush, twin cuts and a lunge',
    [[-1,0,4,-2,1,0],[-1,-1,3,-1,1,1],[-3,-2,5,0,4,-1]],
    sequence(.044,.219,.026,arc('point',0,.081,66,3,2,2,.075)),
    sequence(.040,.200,.021,arc('cut',0,.078,60,16,2,2,.067)),
    sequence(.032,.183,.021,arc('rise',0,.065,61,12,1,1,.066)),
    sequence(.040,.205,.021,arc('lunge',0,.088,78,4,2,3,.080)),
    sequence(.043,.297,.026,arc('rise',0,.066,61,12,1,1,.068),arc('cut',.084,.071,67,16,1,2,.082)),
    sequence(.092,.442,.051,arc('lunge',0,.143,103,4,4,25,.21))),
  signature('hookthorn','Hookthorn',['#32735c','#b2cb67','#fff6ca'],'Hook and sweep, then drive and tear the mark',
    [[-2,-2,4,0,-2,0],[-2,0,3,-1,2,1],[-3,0,5,-2,-1,-1]],
    sequence(.078,.575,.03,arc('rake',0,.126,101,5,3,-23,.14),arc('wheel',.202,.153,80,56,2,4,.14)),
    sequence(.116,.690,.045,arc('point',0,.107,114,7,2,5,.11),arc('rake',.185,.135,137,9,4,-23,.21))),
  signature('bastion','Bastion',['#416fb4','#98bfea','#ffffdd'],'Bash with the guard, lift and smash the ground',
    [[-1,-2,4,-2,2,-1],[-2,-3,4,0,2,1],[-4,1,5,-3,3,-3]],
    sequence(.072,.391,.045,arc('bash',0,.138,65,4,3,8,.20)),
    sequence(.115,.54,.05,arc('rise',0,.177,84,17,5,8,.22)),
    sequence(.197,.856,.072,arc('crush',0,.125,78,17,5,5,.20),arc('shock',.17,.162,111,88,5,31,.3))),
  signature('foxglove','Foxglove',['#783bcb','#db85f8','#f5ffb0'],'Petal cuts, sting, spin, second sting, pollen burst',
    [[-1,-1,3,0,1,0],[-1,-1,4,-2,2,-1],[-3,1,3,-1,-1,0]],
    sequence(.052,.354,.028,arc('cut',0,.084,59,13,2,3,.082),arc('rise',.101,.090,61,15,1,3,.083)),
    sequence(.047,.265,.027,arc('point',0,.101,75,7,2,3,.10)),
    sequence(.082,.375,.035,arc('wheel',0,.135,68,57,3,4,.139)),
    sequence(.038,.226,.022,arc('lunge',0,.092,83,4,2,2,.088)),
    sequence(.114,.606,.043,arc('wheel',0,.128,62,53,2,3,.128),arc('bloom',.168,.157,89,77,4,23,.202))),
  signature('prismwake','Prismwake',['#356698','#78f9e0','#ffe4fa'],'Paired jabs, split light, rising cut, mirrored rays',
    [[-1,-1,4,-1,1,-2],[-3,-2,3,0,1,1],[-3,1,5,-1,4,-2]],
    sequence(.062,.422,.032,arc('point',0,.081,88,4,2,1,.095),arc('lunge',.113,.094,106,5,2,6,.111)),
    sequence(.069,.354,.03,arc('split',0,.137,118,6,3,3,.112)),
    sequence(.078,.345,.038,arc('rise',0,.136,79,24,3,8,.13)),
    sequence(.125,.652,.048,arc('point',0,.102,110,6,2,3,.115),arc('split',.165,.129,158,8,5,24,.23))),
  signature('millstone','Millstone',['#b14f21','#f5be5f','#e6fff3'],'Hew, wind up the wheel, spin faster, crush',
    [[-3,2,4,-3,3,-2],[-2,-1,3,0,-1,0],[-3,1,5,-3,3,-3]],
    sequence(.143,.55,.053,arc('cut',0,.174,83,18,6,9,.21)),
    sequence(.106,.492,.042,arc('wheel',0,.244,74,56,5,2,.16)),
    sequence(.055,.546,.031,arc('wheel',0,.106,76,59,2,1,.096),arc('wheel',.135,.091,80,65,2,3,.106),arc('wheel',.247,.102,85,73,3,7,.128)),
    sequence(.208,.845,.083,arc('crush',0,.222,115,20,9,36,.42))),
  signature('gloaming','Gloaming',['#473775','#9d9dff','#f0e9ff'],'Draw through a shadow, then cut through its echo',
    [[-2,-1,3,0,1,1],[-2,1,3,-1,-2,0],[-1,0,4,-2,2,-2]],
    sequence(.045,.434,.031,arc('rise',0,.103,65,17,3,4,.096),arc('wheel',.166,.122,67,58,2,3,.123)),
    sequence(.094,.664,.044,arc('cut',0,.093,73,14,2,1,.108),arc('rise',.204,.115,92,21,5,25,.214))),
  signature('stormcall','Stormcall',['#425bca','#70beff','#f8ffbb'],'Fork, jab, reverse sweep, rising flash, thunder',
    [[-2,-1,4,0,2,0],[-1,-1,3,-1,1,-1],[-3,2,4,-2,3,-2]],
    sequence(.069,.361,.034,arc('split',0,.123,99,4,3,6,.12)),
    sequence(.048,.257,.025,arc('point',0,.095,114,5,2,2,.092)),
    sequence(.077,.419,.032,arc('cut',0,.098,76,9,2,2,.087),arc('wheel',.124,.116,68,64,2,6,.102)),
    sequence(.072,.312,.031,arc('rise',0,.115,84,24,3,6,.134)),
    sequence(.146,.678,.055,arc('point',0,.109,120,4,3,1,.125),arc('storm',.20,.151,149,11,5,28,.237))),
  signature('bloodoak','Bloodoak',['#982443','#ff6063','#ffe3a7'],'Draw inward, lift, then reap on both sides',
    [[-2,-2,4,-2,-1,-1],[-2,-2,4,0,2,1],[-3,0,4,-2,-1,-2]],
    sequence(.123,.526,.05,arc('rake',0,.176,86,15,5,-20,.205)),
    sequence(.103,.448,.044,arc('rise',0,.18,82,24,5,7,.23)),
    sequence(.166,.841,.061,arc('wheel',0,.151,76,74,4,4,.155),arc('harvest',.206,.225,114,107,6,28,.35))),
  signature('starfall','Starfall',['#b75b9a','#ffe98b','#fff9ee'],'Cut, pierce, lift, then call a meteor shower',
    [[-2,0,3,-1,2,-2],[-1,0,4,-2,3,-1],[-3,1,4,-2,2,-3]],
    sequence(.061,.378,.031,arc('cut',0,.114,71,23,3,4,.099)),
    sequence(.056,.349,.031,arc('lunge',0,.095,82,3,3,6,.11)),
    sequence(.089,.396,.034,arc('rise',0,.158,79,22,4,2,.152)),
    sequence(.124,.76,.042,arc('rise',0,.093,63,11,2,1,.095),arc('meteor',.148,.085,89,10,2,2,.095),arc('meteor',.295,.13,110,17,4,28,.24))),
  signature('heartstring','Heartstring',['#b24178','#ff86a1','#ffefd5'],'Rose lash, vine hook, petal wheel and bloom',
    [[-2,0,3,-2,2,0],[-2,-2,4,-2,-2,0],[-3,-1,5,0,2,-1]],
    sequence(.078,.427,.036,arc('cut',0,.137,89,22,4,7,.135)),
    sequence(.096,.449,.034,arc('rake',0,.171,110,7,4,-26,.15)),
    sequence(.088,.409,.034,arc('wheel',0,.168,104,67,4,7,.149)),
    sequence(.106,.728,.044,arc('lunge',0,.138,134,9,4,4,.142),arc('bloom',.198,.182,155,63,4,26,.23))),
  signature('eclipse','Eclipse',['#5f3ee1','#ae77ff','#f8deff'],'Twin crescents draw foes into a collapsing star',
    [[-3,0,4,-2,2,0],[-2,1,4,-2,-2,-1],[-4,1,5,-3,2,-3]],
    sequence(.117,.798,.042,arc('cut',0,.109,78,15,3,1,.13),arc('rise',.162,.127,85,22,4,2,.15),arc('harvest',.369,.181,88,76,4,-20,.2)),
    sequence(.192,.970,.074,arc('crush',0,.13,70,11,4,-8,.17),arc('eclipse',.271,.182,130,96,8,36,.34))),
  // The first sword forged at home. Its long last step rewards spacing.
  signature('hearthblade','Hearthblade',['#597782','#e7aa63','#fff1c3'],'A clean cut, a rising slash and a long finishing thrust',
    [[-2,1,5,-1,0,1],[-1,0,3,1,-2,-1],[-3,2,6,-2,0,2]],
    sequence(.061,.331,.032,arc('cut',0,.114,63,23,3,5,.11)),
    sequence(.071,.342,.034,arc('rise',0,.127,69,18,3,9,.14)),
    sequence(.118,.536,.054,arc('lunge',0,.156,93,6,5,24,.24))),
  // Wild blades share the sword stance. The gel rebounds into a spin,
  // while the quarry blade trades tempo for a strong second impact.
  signature('slimesword','Slime Sword',['#17786f','#64e592','#e0ffac'],'Cut, jab, then spin through the pack',
    [[-1,-1,4,-1,1,0],[-2,0,4,1,0,1],[-3,1,4,0,-1,2]],
    sequence(.042,.239,.025,arc('cut',0,.089,59,18,2,3,.082)),
    sequence(.049,.223,.026,arc('point',0,.082,69,5,2,4,.102)),
    sequence(.096,.466,.049,arc('wheel',0,.162,73,68,4,19,.19))),
  signature('rocksword','Rock Sword',['#515277','#efa365','#fff1b4'],'Lift with the flat, then slam the stone edge',
    [[-3,2,4,-3,1,-2],[-2,-2,4,-1,1,1],[-4,-2,6,3,1,2]],
    sequence(.086,.383,.044,arc('rise',0,.124,62,18,3,5,.177)),
    sequence(.152,.565,.064,arc('crush',0,.159,77,13,5,29,.31)))
];
// Each move chooses a pose and forward step independently of its position
// in the chain. The order also drives the live chain indicator and inventory.
const choreography=[
  [[0,6],[1,7],[0,4,[-1,1,5,0,1,-2]],[2,10]],
  [[0,8],[1,5],[0,2,[-3,1,4,0,-1,-1]],[1,7,[-1,0,4,-2,2,0]],[2,15]],
  [[0,9],[2,12]],
  [[1,3],[0,7],[2,7]],
  [[0,6],[2,9]],
  [[0,8],[1,6],[2,10]],
  [[0,8],[1,4],[0,3,[-1,0,3,2,0,1]],[1,11,[-2,0,5,-2,1,0]],[0,5,[-2,1,4,-1,1,-1]],[2,18]],
  [[0,6],[2,5]],
  [[0,8],[1,9],[2,10]],
  [[0,6],[1,9],[0,2,[-1,1,4,0,-1,1]],[1,12,[-2,1,5,-1,1,0]],[2,5]],
  [[0,8],[1,6,[-1,0,4,-1,2,-1]],[0,4,[-2,-2,3,1,1,1]],[2,13]],
  [[0,10],[1,4],[1,10,[-2,1,5,-1,-3,1]],[2,11]],
  [[0,7],[2,10]],
  [[0,7],[1,10,[-1,0,4,-2,2,0]],[0,4,[-2,2,3,-1,0,1]],[1,5],[2,8]],
  [[0,8],[1,8],[2,6]],
  [[0,7],[1,11],[0,4,[-1,-1,4,2,1,1]],[2,8]],
  [[0,7],[1,4],[0,3,[-3,1,4,0,-2,0]],[2,11]],
  [[0,9],[2,10]],
  [[0,5],[1,5],[2,13]],
  [[0,5],[1,9],[2,5]],
  [[0,7],[2,10]]
];
// Hold the last attack for more power, or let go to strike early.
// Seconds of additional windup, maximum damage bonus, extension on each side.
const charges={
  greatsword:[.26,5,31,6],solstice:[.30,6,36,26],
  bastion:[.34,3,19,16],eclipse:[.38,7,24,22]
};
const techniques={
  sword:'Jump on the first hit for a rising cut. Pause after two cuts to spin early.',
  spear:'Dash after a hit for a long thrust. Land a tip hit in the air to spring back.',
  greatsword:'Open in the air to plunge. Hold the next swing to extend the quake.',
  solstice:'Hold to widen the burst. Release to ignite early.',
  quickstep:'Dash after a hit to keep your place and skip a cut.',
  bastion:'Hold the smash to block one hit while charging.',
  foxglove:'Pause after the spin to detonate venom early.',
  gloaming:'A perfect dodge opens directly with the echo.',
  starfall:'Attack again in midair to skip to the shower.',
  heartstring:'Dash after the hook to bloom immediately.',
  eclipse:'Hold to pull nearby foes into the collapse.',
  hearthblade:'Step back as you start the third strike to catch a foe at the tip.',
  slimesword:'Hold attack. Your spin hits harder behind you.',
  rocksword:'Land the heavy second stroke at close range for +1 damage.'
};
// The diamond glints for exactly the window in which a tap can skip a step.
const pauseDelay=.08;
function pauseFinisher(item,g){
  return g.rest>=pauseDelay&&g.rest<comboWindow&&
    ((item.id==='sword'&&g.combo===1)||(item.id==='foxglove'&&g.combo===2))
}
function linkTime(m){
  const end=m.windup+m.active;
  return end+(m.cycle-end)*.40
}
gear.forEach((item,i)=>{
  item.family=item.id==='slimesword'||item.id==='rocksword'?0:i%3;
  item.technique=techniques[item.id];
  item.moves.forEach((m,stage)=>{
    const [pose,stride,body]=choreography[i][stage];
    m.pose=pose;m.stride=stride;m.body=body;
    m.finish=stage===item.moves.length-1;
    m.link=m.finish?m.cycle:linkTime(m);
    if(m.finish&&charges[item.id])m.charge=charges[item.id]
  });
  // A dodge already supplies the windup. Keep every beat in a linked strike.
  item.dashMoves=item.moves.map(base=>{
    const windup=Math.max(.023,base.windup*.55);
    const dash={...base,windup,cycle:base.cycle-base.windup+windup,reach:base.reach+12,stride:0};
    if(base.beats)dash.beats=base.beats.map(h=>({...h,front:h.front+12}));
    dash.link=dash.finish?dash.cycle:linkTime(dash);
    return dash
  });
  item.dashAttack=item.dashMoves[0]
});

function strikeZones(a,contact){
  const m=a.move;
  if(contact< -1e-8||contact>m.active+1e-8)return [];
  if(m.beats)return m.beats.filter(h=>contact>=h.at-1e-8&&contact<=h.at+h.duration+1e-8);
  let front=m.reach;
  if(a.type===1&&!m.sweep)front*=.4+.6*smooth(0,.05,contact);
  if(a.type===2&&m.finish)front=a.groundSlam?lerp(48,front,smooth(0,.15,contact)):48;
  return [{id:0,front,back:m.behind,damage:m.damage,push:m.push,stun:m.stun}]
}
