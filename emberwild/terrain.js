'use strict';
// Survey marks are in map pixels above the old quay. Every island has a
// different walk from mooring to gate. Keep the authored platform footings,
// press, lifts and inner court level. The same survey drives movement and art.
const terrain=(()=>{
  const surveys=[null,
    { // Bellwake: a high wharf, cooling pools and a bank above the brass works.
      ridge:[[-2026,0],[-1902,39],[-1840,43],[-1780,33],[-1670,9],[-1564,21],
        [-1380,18],[-1308,0],[-1032,0],[-923,30],[-829,0],[-626,0],
        [-517,37],[-435,23],[-275,21],[-167,52],[-34,12],[74,7],[199,39],
        [324,0],[1063,0],[1078,3],[1110,0],[1240,12],[1295,23],[1350,24],
        [1425,11],[1513,0]],
      pools:[[-1526,-1408,14,10],[-401,-305,15,9],[1156,1212,8,6]]
    },
    { // Mournfen: wide shallows separated by tight, low spits of land.
      ridge:[[-5142,0],[-5016,34],[-4926,24],[-4580,28],[-4422,8],[-4348,11],
        [-4170,33],[-4030,14],[-3924,18],[-3650,20],[-3497,42],[-3320,8],
        [-3190,22],[-3110,23],[-2880,17],[-2830,0],[-2625,0],[-2475,40],
        [-2316,16],[-2025,22],[-1890,7],[-1735,30],[-1605,41],[-1460,9],
        [-1314,7],[-1158,31],[-928,13],[-874,16],[-507,24],[-419,0],
        [-208,0],[-45,35],[218,22],[330,10],[518,27],[788,18],[928,43],
        [1025,36],[1185,7],[1290,15],[1370,0]],
      pools:[[-4870,-4640,13,11],[-3860,-3696,12,9],[-3044,-2929,14,10],
        [-2255,-2082,10,8],[-821,-632,13,10],[-600,-541,14,6],[13,169,17,11],[578,750,12,9]]
    },
    { // The Choir: a broken sequence of high ribs above resonant basins.
      ridge:[[-8258,0],[-8068,55],[-7970,45],[-7830,8],[-7560,42],[-7415,10],[-7300,35],
        [-7216,16],[-7064,50],[-6975,47],[-6815,5],[-6640,32],[-6450,24],[-6278,52],
        [-6130,13],[-5836,25],[-5736,48],[-5590,5],[-5500,14],[-5280,42],[-5136,10],
        [-5016,43],[-4820,0],[-4595,0],[-4456,36],[-4380,21],[-4256,52],[-4030,8],
        [-3895,37],[-3790,0],[-3650,0],[-3512,44],[-3430,39],[-3325,12],[-3072,28],
        [-2863,48],[-2696,16],[-2542,53],[-2362,6],[-2140,32],[-1946,5],[-1810,44],
        [-1624,27],[-1528,41],[-1385,0],[-1160,0],[-1002,52],[-941,53],[-782,17],
        [-502,35],[-365,12],[-209,52],[-64,29],[79,4],[326,38],[506,8],[668,51],
        [758,34],[925,13],[1068,45],[1210,0]],
      pools:[[-7770,-7632,12,10],[-6080,-5915,11,8],[-3288,-3122,12,10],
        [-732,-546,18,11],[128,261,11,9]]
    },
    { // Highcairn: long climbs, high plateaus and clear mountain lakes.
      ridge:[[-8252,0],[-8040,45],[-7934,56],[-7730,22],[-7380,38],[-7064,55],[-6902,39],
        [-6770,9],[-6600,45],[-6450,53],[-6327,54],[-6100,4],[-5836,42],[-5520,17],
        [-5280,27],[-5060,55],[-4964,46],[-4810,0],[-4592,0],[-4393,50],[-4256,53],
        [-4020,10],[-3894,22],[-3720,51],[-3588,48],[-3340,6],[-3065,40],[-2830,55],
        [-2696,50],[-2500,7],[-2368,14],[-2140,52],[-1994,54],[-1830,14],[-1624,45],
        [-1540,40],[-1390,0],[-1159,0],[-941,46],[-720,12],[-608,45],[-502,51],
        [-330,23],[-64,41],[64,55],[325,15],[484,28],[668,7],[812,36],[965,54],[1214,0]],
      pools:[[-7660,-7455,18,11],[-5475,-5340,11,8],[-3240,-3121,17,10],[-283,-133,21,12],[510,632,19,9]]
    },
    { // Reed End: a chain of small islands, with an exposed bar between pools.
      ridge:[[-2025,0],[-1903,37],[-1815,30],[-1639,12],[-1400,26],[-1295,8],
        [-1161,37],[-944,25],[-852,0],[-641,0],[-525,36],[-336,22],[-100,42],
        [25,11],[280,30],[395,42],[536,0],[750,0],[918,46],[1089,19],
        [1241,29],[1374,16],[1498,0]],
      pools:[[-1762,-1686,17,9],[-1602,-1459,10,8],[-1098,-981,17,10],
        [-470,-369,18,10],[-274,-178,23,10],[75,226,12,10],[1123,1204,17,8]]
    },
    { // Hushwell: paired hollows and short, steep shelves around seam vents.
      ridge:[[-5145,0],[-5032,33],[-4935,15],[-4660,35],[-4560,7],[-4351,48],[-4175,21],
        [-4057,50],[-3924,25],[-3770,8],[-3695,23],[-3497,43],[-3348,5],[-3110,13],
        [-2987,44],[-2820,0],[-2618,0],[-2446,51],[-2340,27],[-2210,34],[-2093,0],
        [-1960,0],[-1801,48],[-1605,30],[-1480,55],[-1314,13],[-1062,19],[-927,46],
        [-808,23],[-681,44],[-570,16],[-420,0],[-209,0],[-74,38],[212,28],
        [350,50],[517,11],[788,36],[895,47],[1025,22],[1140,30],[1360,0]],
      pools:[[-4886,-4721,15,12],[-3285,-3163,9,8],[-1260,-1106,11,8],
        [-14,158,18,10],[562,729,11,8]]
    }
  ];
  const cache=new Map();
  function build(t,site){
    const survey=surveys[site],west=t.west,east=t.gate;
    const heights=new Float32Array(east-west+1);
    const ponds=survey.pools.map(([left,right,level,depth])=>({left,right,level,depth}));
    // Duplicate the rim at each bank so both ends meet the horizontal
    // waterline exactly. Unequal shoulders give each climb its own cadence.
    const knots=survey.ridge.slice();
    for(const p of ponds)knots.push([p.left,p.level],[p.right,p.level]);
    knots.sort((a,b)=>a[0]-b[0]);
    for(let j=1;j<knots.length;j++){
      const [a,h]=knots[j-1],[b,k]=knots[j];
      // Ease in and out of every grade. On narrow rises keep a longer
      // straight flank so two nearby crests never create a vertical step.
      const ramp=clamp(1-abs(k-h)/((b-a)*.47),.045,.5);
      for(let x=a;x<=b;x++){
        const u=(x-a)/(b-a),v=Math.min(u,1-u);
        const eased=(v<ramp?v*v/(2*ramp):v-ramp*.5)/(1-ramp);
        heights[x-west]=h+(k-h)*(u<=.5?eased:1-eased)
      }
    }
    for(const {left,right,level,depth} of ponds){
      const slope=Math.min(46,(right-left)*.48);
      for(let x=left;x<=right;x++){
        const u=Math.min(1,(x-left)/slope,(right-x)/slope);
        heights[x-west]=level-depth*sin(u*PI/2)
      }
    }
    return {west,east,site,heights,ponds}
  }
  function profile(g){
    const a=g?.drop?.raid,t=a?.town;
    if(!t||a.defense||t.lane!=='street')return null;
    return survey(t,a.site)
  }
  // The chart can show the whole street even from an upper or lower lane.
  function survey(t,site){
    if(!surveys[site]||!Number.isInteger(t.west)||!Number.isInteger(t.gate))return null;
    const west=surveys[site].ridge[0][0];
    if(t.west>west||t.west<west-180||t.gate<1200||t.gate>2000)return null;
    let p=cache.get(site);
    if(!p||p.west!==t.west||p.east!==t.gate){
      p=build(t,site);cache.set(site,p)
    }
    return p
  }
  function at(g,x){
    if(g?.mine)return mine.at(x);
    if(g?.woods)return woodland.at(x,g);
    const p=profile(g);
    if(!p||!(x>p.west&&x<p.east))return 0;
    const i=floor(x-p.west),u=x-p.west-i;
    return p.heights[i]+u*(p.heights[i+1]-p.heights[i])
  }
  function water(g,x){
    if(g?.mine)return Math.max(0,-mine.at(x));
    if(g?.woods)return Math.max(0,-woodland.at(x,g));
    const p=profile(g);
    if(p)for(const pond of p.ponds){
      if(x<=pond.left)break;
      if(x<pond.right)return Math.max(0,pond.level-at(g,x))
    }
    return 0
  }
  return {profile,survey,at,water}
})();
