'use strict';
// Main paths read from west to east. Each high road is a real loop with
// two entrances. Heights are relative to the path, in simulation pixels.
const islands=(()=>{
  const hall=(name,region,motif,half,foes,options={})=>({
    name,region,motif,half,foes:foes.split(' ').filter(Boolean),...options
  });
  const list=[
    {name:'Hanging Orchard',vendor:'Blacksmith',key:'brand',boss:'The Graftmother',tint:'#ffc16a',nodes:[
      hall('Petal Landing',0,'wind',485,'gleaner porter',{good:'seed',cache:6}),
      hall('The Amber Hives',0,'hives',590,'gleaner bloom porter',{cache:5}),
      hall('Cider Press',1,'press',625,'miller gleaner porter',{lever:'Press winch',good:'gear'}),
      hall('Rainwell',2,'springs',505,'porter miller',{rescue:true,cache:7}),
      hall('The Briar Walk',3,'spines',640,'fox porter lockkeeper',{cache:9}),
      hall('Crown of Thorns',3,'crown',335,'graftmother',{cache:9}),
      hall('Lily Vault',4,'lilies',520,'porter glasswright',{from:1,to:3,good:'relic',cache:10}),
      hall('The Rookery',0,'rookery',485,'moth gleaner bloom',{from:3,to:4,hook:true,good:'bell',cache:12})
    ]},
    {name:'Drowned Works',vendor:'Armory',key:'seal',boss:'The Sluice King',tint:'#73ead4',nodes:[
      hall('Lower Locks',1,'locks',565,'porter crab miller',{cache:7}),
      hall('Split Falls',2,'falls',610,'miller crab lockkeeper',{lever:'Sluice wheel',good:'bell'}),
      hall('Rustwater Mill',1,'wheels',695,'gear miller porter bell',{good:'gear'}),
      hall('The Still Cistern',2,'cistern',540,'crab lockkeeper',{cache:8}),
      hall('Boiler Span',1,'boilers',720,'porter miller gear lockkeeper',{cache:9}),
      hall('Throne of Tides',2,'throne',350,'sluiceking',{cache:11}),
      hall('Hull of the Wren',3,'wreck',560,'crab bell porter',{from:0,to:2,hook:true,good:'seed',cache:12}),
      hall('The Coral Choir',4,'coral',640,'glasswright miller glasswright',{from:2,to:4,good:'relic',cache:14})
    ]},
    {name:'Glass Meridian',vendor:'General Store',key:'lens',boss:'The Prism Queen',tint:'#d8aeff',nodes:[
      hall('Dawn Conservatory',4,'garden',610,'gleaner glasswright moth',{cache:8,good:'seed'}),
      hall('Starbridge',2,'stars',675,'ray bell glasswright',{cache:8}),
      hall('Hall of Chimes',4,'chimes',745,'book glasswright ram lockkeeper',{good:'bell'}),
      hall('Hollow Moon',3,'moon',575,'fox moth lockkeeper',{cache:9}),
      hall('Mirror Array',4,'mirrors',775,'ray glasswright book lockkeeper',{lever:'Sun dial',good:'relic'}),
      hall('The Orrery',4,'orrery',365,'prismqueen',{good:'heart'}),
      hall('The Sand Clock',1,'sands',600,'gear ram lockkeeper',{from:1,to:2,good:'gear',cache:13}),
      hall('Comet Gallery',2,'comets',695,'moth glasswright ray glasswright',{from:3,to:5,hook:true,cache:16})
    ]}
  ];
  // [centre, elevation, span]. Adjacent rises are below the 48 px
  // jump apex. Upper paths reverse direction and reward an air dash.
  const stairs=[
    [[-120,31,88],[-25,64,105],[90,84,98],[193,39,99]],
    [[-205,26,110],[-108,61,86],[-6,92,116],[112,49,98],[213,26,73]],
    [[-143,34,93],[-36,63,103],[72,98,108],[197,68,90],[278,33,84]],
    [[-177,33,94],[-79,69,92],[88,70,102],[197,32,135]],
    [[-267,30,73],[-170,61,100],[-65,89,112],[81,93,113],[185,61,87],[272,31,88]],
    [[-187,32,126],[-62,65,120],[38,101,76],[151,68,132],[243,30,90]],
    [[-164,32,98],[-61,67,104],[45,101,80],[131,56,85],[230,35,88]]
  ];
  for(const [world,island] of list.entries())for(const [id,node] of island.nodes.entries()){
    const side=id>5,boss=id===5;
    const flip=(id+world)%2?-1:1;
    const pattern=stairs[(id+world*2)%stairs.length];
    const platforms=boss?[]:pattern.map(([x,y,w])=>[x*flip,y,w]);
    const summit=platforms.reduce((a,b)=>a[1]>b[1]?a:b,[0,0,0]);
    Object.assign(node,{id,side,boss,platforms,summit,exit:[0,3,5].includes(id)});
    if(!boss)node.secret=side?'Star cache':'High cache';
    if(side)node.chime=(node.half-136)*(id===6?1:-1);
    for(const fork of island.nodes.slice(6)){
      if(fork.from===id||fork.to===id){
        const outgoing=fork.from===id;
        (node.forks??=[]).push({outgoing,to:island.nodes.indexOf(fork),hook:fork.hook,
          x:outgoing?node.half-153:-node.half+154})
      }
    }
  }
  return list
})();
