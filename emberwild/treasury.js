'use strict';
// Indices in the original armoury are save data. All additions follow them.
const treasury=(()=>{
  const traits=[
    ['Reprisal','Perfect counters deal +2 damage.'],
    ['Long arm','Hits beyond 72 steps deal +1 damage.'],
    ['Execution','The final slam hits wounded foes below half health for +3.'],
    ['Bramble','Finishers root foes for 1.3s. Striking a rooted foe adds 1 damage.'],
    ['Rime','Hits chill for 2s. The last ice surge shatters chilled foes for +4.'],
    ['Daybreak','Finishers ignite for 3 damage and scorch nearby foes.'],
    ['Crosswind','Dash strikes deal +3 and refund half your dodge recovery.'],
    ['Barb','The opener marks its target. A finisher tears the mark for +5.'],
    ['Stone vow','A connected finisher raises a shield every 8s.'],
    ['Night sap','Hits poison for 3s. Finishers detonate the venom for +4.'],
    ['Refraction','The first hit of each thrust sends 2 damage to a nearby foe.'],
    ['Grindstone','Finishers stun for 1s. Strikes against staggered foes add 1.'],
    ['Nightfall','A perfect dodge grants 3s of haste and extends the counter window.'],
    ['Forked sky','Finishers chain 4 lightning damage to two more foes.'],
    ['Sap rising','A finisher on a foe below half health restores a heart every 5s.'],
    ['Meteor','Air attacks call a meteor for 5 area damage every 3s.'],
    ['Wild bloom','Finishers root and poison. Dash attacks siphon a heart every 5s.'],
    ['Eventide','Finishers pull foes inward and burst for 4 damage. Double below 25%.'],
    ['Long point','The finishing thrust deals +2 damage from 60 steps away or farther.']
  ];
  // Makers are descriptive, not extra crafting requirements. These marks
  // also appear on the coat, cloak and fastenings of each family.
  const weaponMakers=[
    ['Sanctuary Forge','Sailcloth holds the grip together. The tip is long gone.'],
    ['Sanctuary Forge','Red cord flies under a leaf of sea glass.'],
    ['Sanctuary Forge','Two brass rivets bind the quarry steel.'],
    ['Briar Walk Smiths','The green hook curls like a new frond.'],
    ['Lily Vault Cutters','Three tines split the ice at the waterline.'],
    ['Highcairn Guard','The sun sits low between twin flares.'],
    ['Starbridge Pilots','A fine point slips through a closing gap.'],
    ['Orchard Coopers','The pruning hook still catches on the pull.'],
    ['Bellwake Foundry','Its guard bears the shape of a gate shield.'],
    ['Hollow Moon Guild','A venom groove follows the petal curve.'],
    ['Lily Vault Cutters','Light forks at the tip of the crystal.'],
    ['Reed End Millers','A saw from the mill keeps its iron teeth.'],
    ['Hollow Moon Guild','A pale edge follows a sliver of night.'],
    ['Starbridge Pilots','A forked rod draws lightning to the deck.'],
    ['Orchard Coopers','Red sap runs through the heartwood.'],
    ['Dawn Conservatory','A fallen star points the way up.'],
    ['Briar Walk Smiths','A single rose hides a hooked thorn.'],
    ['Hushwell Choir','Two crescents close around an empty sky.'],
    ['Bo’s anvil','A strip of the old sword’s sailcloth lines the grip.'],
    ['Forest slimes','Two tiny eyes watch from the hilt of a blade of living gel.'],
    ['Mine golems','A warm seam runs through the slate of a golem’s knuckle.']
  ].map(([maker,detail])=>({maker,detail}));
  const weaponCraft=index=>weaponMakers[index];
  const workshops=[
    ['Orchard Coopers','Oak scales cradle a brass acorn.','#c8cd91'],
    ['Rookery Sailmakers','A flight feather marks the split silk.','#99dcd8'],
    ['Highcairn Guard','Sun rays flare from a hammered disk.','#f7c476'],
    ['Bellwake Tanners','Flames lick the edges of smoked hide.','#f4906c'],
    ['Rainwell Weavers','A single dewdrop hangs from the folds.','#c4c1ea'],
    ['Briar Walk Smiths','Barbed iron curls around a rosebud.','#afcf95'],
    ['Lily Vault Cutters','Slivers of skyglass form paired wings.','#a5e1e6'],
    ['Mournfen Divers','A pearl rests inside a curling wave.','#87c7e6'],
    ['Bellwake Foundry','A brass bell hangs from a red cord.','#ebbd7c'],
    ['Hollow Moon Guild','A silver crescent breaks the dark bark.','#c9a3d3'],
    ['Dawn Conservatory','An open halo crowns ivory scales.','#f5dfad'],
    ['Starbridge Pilots','The north star guides a forked train.','#a9c5f3']
  ].map(([maker,detail,tint])=>({craft:{maker,detail},tint}));
  const familyCraft=family=>workshops[family]?.craft;
  const mail=[
    ['Emberhide',2,0,'#ff835a','Taking damage ignites foes within 90 steps.'],
    ['Mistveil',0,2,'#9cecda','Perfect dodges grant 0.45s more invulnerability.'],
    ['Thornmail',3,0,'#afe680','Taking damage strikes nearby foes for 4.'],
    ['Glasswing',1,2,'#9aeaff','Aerial strikes deal +2 damage.'],
    ['Tidemantle',2,1,'#70acd5','Draughts heal one more heart and grant 15 focus.'],
    ['Bellkeeper',3,0,'#ecbd6f','The first enemy hit in each area grants a shield.'],
    ['Nightbark',3,1,'#c076c8','Hitting a poisoned foe grants 5 extra focus per swing.'],
    ['Radiant Plate',4,0,'#ffce83','Perfect counters restore a heart every 6s.'],
    ['Skywarden',2,2,'#b6caff','Your first lethal blow per journey leaves one heart and a shield.']
  ];
  for(const [name,hp,speed,tint,summary] of mail)armors.push({name,hp,speed,tint,summary});
  // Island order is also the order on the chart. A coat works immediately.
  // The other three pieces are suggestions, never an activation requirement.
  const builds=[
    {name:'Ringing Guard',armor:8,weapon:12,charm:8,skill:9,source:'Marshal Orra · Bellwake',
      effect:'Every third perfect dodge staggers nearby foes for 1s.',
      cue:'Dodge through three strikes',
      tip:'Dodge through a hit to chill the pack. On the third toll, use Gloaming to counter while the guards stagger.'},
    {name:'Rising Tide',armor:7,weapon:14,charm:2,skill:7,source:'The Hollow King · Mournfen',
      effect:'Healing sends out a wave and blocks one hit for 2.5s.',
      cue:'Heal to turn aside a hit',
      tip:'Use a draught just before impact. Save a Bloodoak finisher for a wounded foe to bring the wave back.'},
    {name:'Briar Snare',armor:9,weapon:9,charm:9,skill:3,source:'Mother Many · The Choir',
      effect:'Poisoned kills root nearby foes for 1.3s.',
      cue:'Poison one foe in a crowd',
      tip:'Poison the weakest foe first. Its roots hold the others in reach of your next Foxglove finisher.'},
    {name:'Falling Sky',armor:11,weapon:17,charm:0,skill:2,source:'Regent Vale · Highcairn',
      effect:'Fall 36 steps to charge your next hit for +6 damage.',
      cue:'Hold jump, fall, then strike',
      tip:'Let a full jump carry you past the crest. Strike on the descent, then pull the survivors together with Eclipse.'},
    {name:'Fire Trail',armor:3,weapon:5,charm:10,skill:1,source:'The Ferryman · Reed End',
      effect:'After taking damage, leave burning footprints for 4s.',
      cue:'Take a hit, then lead them back',
      tip:'Run past a group after taking a hit. Turn and catch the pursuers with Solstice while they burn.'},
    {name:'Second Wind',armor:6,weapon:15,charm:4,skill:12,source:'The First Voice · Hushwell',
      effect:'Airborne kills lift you and refresh your air dash.',
      cue:'Jump, dash, then land an air kill',
      tip:'Dash low into the first target and strike in midair. A kill gives you lift and another dash to reach the next foe.'}
  ];
  const signature=i=>builds.find(build=>build.armor===i);
  for(const build of builds){
    const coat=armors[build.armor];
    coat.summary=build.effect+' '+coat.summary
  }
  // One row per silhouette. The first twelve persistent IDs are the original
  // coats. Ear studs and pendants are interchangeable between ears.
  const slots=['hat','pants','boots','gloves','shoulders','cape','leftEar','rightEar','necklace'];
  const rows=[
    ['hat', {heart:1},'Acorn Helm|Gale Hood|Suncrest|Ashen Cowl|Dewcap|Briar Crown|Prism Circlet|Reef Hood|Chime Helm|Moonshade|Dawn Visor|Nimbus Crown'],
    ['pants',{guard:8},'Bark Greaves|Breeze Wraps|Solar Chausses|Coalhide Pants|Fog Trousers|Bramble Wraps|Crystal Weave|Mariner Pants|Brass Greaves|Twilight Silk|Halo Greaves|Cloudwalkers'],
    ['boots',{stride:6},'Rootwalkers|Tailwinds|Sunstones|Hearth Boots|Drift Slippers|Thistle Treads|Prism Heels|Surf Striders|Bell Steps|Shadowsteps|Dawn Treads|Skybound Boots'],
    ['gloves',{haste:5},'Sap Mitts|Gale Grips|Flare Fists|Spark Gloves|Vapor Wraps|Briar Grasp|Mirror Grips|Riptide Mitts|Chime Fists|Night Claws|Halo Gloves|Storm Grips'],
    ['shoulders',{guard:10},'Oak Mantle|Wind Pads|Solar Guards|Ash Pauldrons|Rain Mantle|Thorn Guards|Shard Pads|Shell Guards|Bronze Yoke|Dusk Mantle|Gilt Pauldrons|Cloud Mantle'],
    ['cape',{dodge:6},'Leaf Cape|Gale Train|Solar Pennant|Cinder Trail|Haze Cape|Vine Shroud|Glimmer Veil|Wave Crest|Chapel Cape|Midnight Veil|Dawn Shroud|Skyfall Cape'],
    ['earring',{xp:6},'Seed Stud|Zephyr Stud|Sol Stud|Ember Stud|Mist Stud|Rose Stud|Prism Stud|Pearl Stud|Bell Stud|Dusk Stud|Halo Stud|Star Stud'],
    ['earring',{gold:10},'Acorn Drop|Feather Drop|Sun Drop|Flame Drop|Dew Drop|Bud Drop|Glass Drop|Coral Drop|Chime Drop|Moon Drop|Dawn Drop|Comet Drop'],
    ['necklace',{focus:12},'Oak Torc|Whisper Chain|Sun Medallion|Coal Pendant|Vapor Beads|Briar Chain|Light Prism|Pearl Strand|Votive Chain|Eclipse Torc|Aurora Collar|Star Compass']
  ];
  const affinity=[{guard:2},{stride:2},{haste:2},{focus:4},{dodge:2},{xp:3},
    {stride:3},{gold:6},{guard:5},{focus:6},{haste:3},{dodge:3}];
  const sets=[{heart:1},{dodge:6},{haste:7},{focus:15},{stride:7},{guard:15},
    {xp:12},{heart:1},{gold:20},{haste:9},{heart:2},{focus:20}];
  const labels={heart:'heart',haste:'attack speed',stride:'movement',guard:'hit protection',dodge:'dodge recovery',xp:'XP',gold:'gold',focus:'focus gain'};
  function describe(mods){
    return Object.entries(mods).filter(([,n])=>n).map(([k,n])=>k==='heart'?'+'+n+' heart'+(n===1?'':'s'):'+'+n+'% '+labels[k]).join('  ·  ')
  }
  function merge(base,mods){
    for(const [key,n] of Object.entries(mods))base[key]=(base[key]||0)+n;
    return base
  }
  armors.forEach((item,family)=>Object.assign(item,{slot:'top',family,set:sets[family],tint:workshops[family].tint}));
  for(const [slot,base,names] of rows){
    names.split('|').forEach((name,family)=>{
      const mods=merge({...base},affinity[family]);
      armors.push({name,slot,family,tint:armors[family].tint,mods,set:sets[family],summary:describe(mods)})
    })
  }
  function fits(slot,i){
    return (slot==='top'||slots.includes(slot))&&armors[i]?.slot===(slot==='leftEar'||slot==='rightEar'?'earring':slot)
  }
  // Store ranks, never derived bonuses. The forge preview and the active
  // outfit both use this table, including when a drop substitutes a top.
  const improvements={
    top:[{guard:5},{guard:10},{guard:10,heart:1}],
    hat:[{xp:3},{xp:6},{xp:6,heart:1}],
    pants:[{guard:3},{guard:6},{guard:9}],
    boots:[{stride:2},{stride:4},{stride:6}],
    gloves:[{haste:2},{haste:4},{haste:6}],
    shoulders:[{guard:4},{guard:8},{guard:12}],
    cape:[{dodge:2},{dodge:4},{dodge:6}],
    stud:[{xp:2},{xp:4},{xp:6}],
    drop:[{gold:4},{gold:8},{gold:12}],
    necklace:[{focus:4},{focus:8},{focus:12}]
  };
  function improvement(i,rank){
    const {slot}=armors[i],type=slot==='earring'?(i<96?'stud':'drop'):slot;
    return improvements[type][rank-1]
  }
  function bonuses(top,outfit,ranks){
    const total=Object.fromEntries(Object.keys(labels).map(k=>[k,0])),counts=Array(12).fill(0);
    for(const id of [top,...Object.values(outfit)]){
      const item=armors[id];
      if(!item)continue;
      if(item.mods)merge(total,item.mods);
      if(ranks?.[id])merge(total,improvement(id,ranks[id]));
      if(++counts[item.family]===3)merge(total,item.set)
    }
    return total
  }
  const charms=[
    ['Amber Fang','The first hit against a healthy foe deals +2.','#ffb962'],
    ["Rabbit's Foot",'Dodge recovers 12% faster.','#ffe0bb'],
    ['Moss Agate','Recover one extra heart when clearing an area.','#a8db67'],
    ['Cinder Locket','Every Cinder seam yields 2 extra Cinders.','#ff8851'],
    ['Dusk Feather','Air attacks fill 8 extra focus per swing.','#c49bff'],
    ['Mirror Shard','The last hit of a finisher repeats 2 damage.','#7aebe6'],
    ['Wolf Sigil','A kill grants 2s of haste.','#df9c94'],
    ['Copper Coil','Each lightning arc or prism bolt deals +2.','#eea866'],
    ['Frost Pearl','A perfect dodge chills nearby foes for 3s.','#94e7ff'],
    ['Thorn Crown','Venom deals 1 extra damage per pulse.','#95e06c'],
    ['Black Sun','All finishers ignite. Burning foes take +1 per hit.','#f48e5b'],
    ["Mira's Compass",'Start drops with 25 focus and one more backpack row.','#ffdc9d']
  ].map(([name,summary,tint])=>({name,summary,tint}));
  const materials=[
    ['Heartwood','Petal Landing and the Root Halls'],
    ['Skyglass','Lily Vault and the Glass Spire'],
    ['Brass','Rustwater Mill and the Solar Court'],
    ['Dusk Silk','Rainwell and elite foes'],
    ['Star Ash','Island bosses and high caches']
  ].map(([name,summary])=>({name,summary}));
  const supplies=[
    ['Healing draught','Restores three hearts.'],
    ['Hearth stew','A full recovery at the hearth.'],
    ['Ironbark tonic','Gain two shields in combat. Up to three shields.'],
    ['Swiftleaf tea','Gain 20% attack speed for 12 seconds in combat.']
  ].map(([name,summary])=>({name,summary}));
  shops[2].stock.push(19,17);
  const kinds=['weapon','armor','charm','material','supply'];
  const groups=[gear,armors,charms,materials,supplies];
  const piece=(k,i)=>groups[k][i];
  // The field pack and permanent inventory show the same maker, even
  // before a new piece has been brought home.
  const craftMark=(k,i)=>k===0?weaponCraft(i):k===1?familyCraft(piece(k,i)?.family):null;
  const quality=['Common','Fine','Rare','Relic','Mythic'];
  const tint=['#c6babc','#a5e2ac','#89d6ff','#d1a4ff','#ffd17c'];
  // A fixed recipe is also the fallback for an unlucky expedition.
  // A material requirement is [resource index, count].
  const recipes=[
    [0,6,35,[[0,2]]],[0,7,45,[[0,2],[2,1]]],[0,8,50,[[2,3]]],
    [0,9,72,[[0,5],[3,2]]],[0,10,85,[[1,5],[2,2]]],[0,11,80,[[2,6],[0,3]]],
    [0,12,105,[[3,7],[4,1]]],[0,13,115,[[1,6],[2,5],[4,1]]],[0,14,125,[[0,9],[3,4],[4,1]]],
    [0,15,170,[[2,8],[1,9],[4,4]]],[0,16,165,[[0,10],[1,7],[4,4]]],[0,17,185,[[2,9],[3,8],[4,5]]],
    [1,3,30,[[0,2]]],[1,4,50,[[1,3]]],[1,5,55,[[0,4],[2,2]]],
    [1,6,75,[[1,6],[3,2]]],[1,7,80,[[2,5],[1,3]]],[1,8,85,[[2,5],[3,4]]],
    [1,9,120,[[3,7],[0,5],[4,1]]],[1,10,140,[[2,9],[4,2]]],[1,11,160,[[3,9],[1,6],[4,4]]],
    [2,0,12,[[0,1]]],[2,1,18,[[2,1]]],[2,2,20,[[0,3]]],
    [2,3,35,[[2,3]]],[2,4,35,[[3,2]]],[2,5,45,[[1,4]]],
    [2,6,65,[[3,4],[0,4]]],[2,7,75,[[2,4],[1,4]]],[2,8,80,[[1,6],[4,1]]],
    [2,9,80,[[0,6],[3,3]]],[2,10,115,[[3,5],[4,3]]],[2,11,85,[[1,4],[2,3]],'cartographer']
  ].map(([kind,index,gold,parts,gate])=>({kind,index,gold,parts,gate:gate||(kind===0&&index>=15||kind===1&&index===11?'forge':'')}));
  // Save IDs stay stable even when the armory is filtered by type.
  const cloth=[0,1,2,0,1,0,1,2,2,3,2,3];
  for(let i=12;i<armors.length;i++){
    const {family:f,slot}=armors[i],tier=Math.floor(f/3),small=slot==='earring';
    const parts=[[cloth[f],1+tier+Number(!small)]];
    if(tier===2)parts.push([3,1]);
    if(tier===3)parts.push([4,f===11?2:1]);
    recipes.push({kind:1,index:i,gold:(small?10:18)+tier*14+f%3*3,parts,gate:f===11?'forge':''})
  }
  function tier(k,i){
    if(k===0&&[18,19,20].includes(i))return 1;
    if(k===1)i%=12;
    if(k===0)return i<3?0:i<6?3:Math.floor(i/3)-1;
    if(k===1)return i===11?4:i<3?i:Math.floor(i/3);
    return k===2?Math.min(3,1+Math.floor(i/4)):0
  }
  function origin(k,i){
    if(k===0&&i===19)return 'Western woods  ·  Slimes';
    if(k===0&&i===20)return 'Abandoned Mine  ·  Rock golems';
    if(k===0&&i===18)return 'Sanctuary  ·  Bo’s anvil';
    if(k===0&&i>=3&&i<=5)return 'Tower  ·  Floor '+(i-2)*5;
    return ['Blacksmith','Armory','General Store'][k]||''
  }
  function recipe(k,i){return recipes.find(r=>r.kind===k&&r.index===i)}
  return {builds,signature,familyCraft,weaponCraft,craftMark,slots,describe,fits,bonuses,improvement,traits,charms,materials,supplies,kinds,groups,quality,tint,recipes,piece,tier,origin,recipe}
})();

const paths=[
  {name:'Vanguard',art:'Sunbreak',tint:'#ffac75',effect:'Deal 9 damage and ignite foes within 135 steps.',
    skills:[
      ['Crescendo',3,0,'+1 finisher damage per rank.'],
      ['Kindling',2,0,'+1 damage per burn pulse per rank.'],
      ['Executioner',2,2,'+1 damage per rank to foes under 30% health.'],
      ['Pressure',2,2,'+3 focus per rank on a connected finisher.'],
      ['Wildfire',1,5,'A burning foe spreads fire on death.'],
      ['Supernova',1,8,'Sunbreak gains 60 range and deals 6 extra damage.']
    ]},
  {name:'Sentinel',art:'Stillwall',tint:'#9de3e2',effect:'Raise two shields and stagger nearby foes for 1s.',
    skills:[
      ['Riposte',3,0,'+2 perfect counter damage per rank.'],
      ['Remedy',2,0,'Draughts restore +1 heart per rank.'],
      ['Poise',2,2,'+0.15s protection after taking a hit per rank.'],
      ['Resolve',2,2,'+5 focus per rank on a perfect dodge.'],
      ['Rebuke',1,5,'Breaking a shield blasts nearby foes for 5.'],
      ['Sanctum',1,8,'Stillwall also restores two hearts and grants 2s of safety.']
    ]},
  {name:'Wayfarer',art:'Slipstream',tint:'#ffdc8f',effect:'Call 7 damage lightning on up to three foes. Gain 5s haste.',
    skills:[
      ['Skycut',3,0,'+1 damage per rank on airborne strikes.'],
      ['Footwork',2,0,'Dodge recovery is 8% shorter per rank.'],
      ['Pursuit',2,2,'+2 damage per rank on dash attacks.'],
      ['Forager',2,2,'+1 Cinder per seam per rank.'],
      ['Light pack',1,5,'One extra point of expedition attunement.'],
      ['Tempest',1,8,'Slipstream strikes twice and resets dodge recovery.']
    ]}
];

