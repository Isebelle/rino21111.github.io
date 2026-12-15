// The keeper. Body parts share a small set of dye ramps. Repaint the static
// pieces only on a wardrobe change; gait and cloth are animated in world pixels.
(()=>{
  'use strict';
  const skin=[
    ['#8c4337','#c46b48','#ef9b66','#ffc38a','#ffdda5'],
    ['#a35850','#d5836b','#ffb699','#ffd6af','#fff1cf'],
    ['#753433','#a95439','#cf7949','#eaa05a','#ffcd86'],
    ['#532435','#753935','#a55339','#d48b56','#f4af69'],
    ['#381f31','#5c3034','#824636','#b46548','#e4a26c']
  ],hair=[
    ['#311f2d','#562b2f','#8e422b','#c46b37','#f29e51'],
    ['#4f2835','#a45731','#e79437','#ffcf65','#fff4ae'],
    ['#4b3554','#766089','#aaa1b9','#ecdbcc','#fff8db'],
    ['#1b192e','#27263f','#373551','#535073','#7b718d'],
    ['#552138','#a73129','#e74c2b','#ff8a38','#ffc463']
  ],cloak=[
    ['#551932','#91212f','#ce352c','#ef5a32','#ffac58'],
    ['#113041','#145057','#118887','#32b8a0','#97e1ab'],
    ['#241d4d','#323879','#3567b3','#599bdc','#9cdff1'],
    ['#3a2047','#67285d','#983481','#c8539e','#fc9fbc'],
    ['#682930','#a74b24','#df7c25','#ffae32','#ffe167']
  ];
  // The Thornkin uses the same joints and dyes as the other keepers.
  // Carved wood, enamel and paper each have a separate light response.
  const masks=[
    ['#503a47','#86605b','#b48d77','#debb91','#fff0c9'],
    ['#4a405b','#766487','#b7a0bd','#e6d5e8','#fffbec'],
    ['#4b2937','#8c4431','#c77136','#eea548','#ffe9a0'],
    ['#234452','#3d7587','#749c9b','#b9dbbd','#f3ffde'],
    ['#211d36','#363049','#53435b','#86616d','#eeae6c']
  ];
  const charms=[
    ['#11cec0','#a98bff','#c3fda5'],['#ffa328','#fc5c26','#ffef9d'],
    ['#b897ff','#5bbaff','#ffc7f3'],['#ff6071','#ffb559','#ffb4c9'],
    ['#94ed49','#21b8a8','#edff9c']
  ];
  // A broken crown of black quills with a pale, split wooden face.
  const visage=[
    [-6,'N    V    N'],
    [-6,'NI N DN   NV'],
    [-7,' VNNINNNNNN VI'],
    [-7,'INNDNNNNNNNNI'],
    [-8,'NDNNNNNNkkkqNNI'],
    [-7,'NNDNNNqSYqkkkNN'],
    [-7,'DNINNkkSSzzkkqN'],
    [-7,'NNNNNNNNkqNNNNN'],
    [-7,'DNNqNNNNkzNNNNN'],
    [-7,'NNNqNNNNkqNNzI'],
    [-7,'NNNzqkqkSNzkkI'],
    [-7,'NNNNqkSkNNkkzI'],
    [-7,'NNDNzkSkqkSkzI'],
    [-7,'NNNNNzNzNzNzI'],
    [-6,'NNNNNzNzzNI']
  ];
  const quills=[
    [-6,'V    N    I'],[-6,'NI I ND  VI'],
    [-7,' VNNINMNNNI VI'],[-7,'INNDVNNNNNNDI'],
    [-8,'NDNNNNNDVNNNNIN'],[-7,'VNDNNNVDNNNNDVI'],
    [-8,'DNNNDVNNNNDNNNNN'],[-7,'NNVINNDNNNVDNNI'],
    [-7,'NDNNNNDNNNNDNNI'],[-7,'NNDNNNNDVNNNDN'],
    [-6,'NNDDNNNNNNNDN'],[-6,'NNNNDNNNNNNNI'],
    [-5,'NNNNNNNNNNI'],[-4,'NNNNNNNNI']
  ];
  // Neck to waist. The two gold clasps catch the light above the sash.
  const robes=[
    [-8,'NrrsssssvvvvsssrN'],[-9,'NsveevvvevveevevrN'],
    [-10,'NrvpvpepevpvepepevsN'],[-10,'NsvesvevvsevevevevrN'],
    [-10,'NrsvvsssrrssssvvsrN'],[-10,'NrsrsrrNNtbbgtrrrsN'],
    [-10,'NsvrNDNrbolloDttDNsN'],[-10,'NverNNNNgolWogbttNsN'],
    [-10,'NvsNDNrNboggbbolotDN'],[-9,'NsrNDNNNtttNbgoobN'],
    [-9,'NrNDVvDsVsVsDNtbrN'],[-9,'NrrNDrsDDssDVNDDN'],
    [-8,'NrrNDNsvvDDsvDNN'],[-8,'NrrNNNDDNDNNNrDN'],
    [-8,'NrsrtbbbbbgooogtN'],[-8,'NrrtgbttbbltbtgNI'],
    [-8,'NrrtbtttbboobbgNI'],[-8,'NrrrNNNNNNgooogtN']
  ];
  const backWeave=[
    [-8,'NrrsssssvvvvsssrN'],[-9,'NsveevvvevveevevrN'],
    [-10,'NrvpvpepevpvepepevsN'],[-10,'NsvesvevvsevevevevrN'],
    [-10,'NrsvvsssrrssssvvsrN'],[-10,'NrverrrrrsrrrrrvsrN'],
    [-10,'NsvsrNsrrgrrsNrrvvrN'],[-10,'NverrNrsgogrNrrrsvsN'],
    [-10,'NvsrrNrgotogrNrrsvvN'],[-9,'NsrrNsgovpgorNrrvsN'],
    [-9,'NvrrNrrgovogrrNsvsN'],[-9,'NvrNrsrrgogrNrrsvN'],
    [-9,'NvrNrsrrrgrrNrrsvN'],[-9,'NvrNrsrrrorrrNrsvN'],
    [-9,'NvrNrsrrNlNrsNrsvN'],[-9,'NsrNsvrrNgrrsNrsvN'],
    [-9,'NsrNsvrrNNrrsNrsvN'],[-9,'NrrrsvrrrsrrsNsvrN']
  ];
  // Five panels, each sewn with a different red stitch. Only the bottom
  // of a panel lifts, keeping the top seam fastened under the belt.
  const papers=[
    'NrrrNrsrNrrrNrsrNrrrN',
    'NrvsNsvsNsvrNsveNsveN',
    'NsvvNveeNsvvNveeNvevN',
    'NABBNAWWNBWWNBWWNBBAI',
    'NAXBNAWXNBXWNBWWNBXBI',
    'NABXNXWWNBWWNBXXNBBBI',
    'NXBBNAXWNBXWNBWBNBXBI',
    'NABBNABWNBXXNBWBNBBBI',
    'NrssNsvsNsvsNsvvNsrsI',
    'NssrNrsrNsvvNrsrNrrrI',
    ' Nr NNsN NsvNNrN NrN '
  ];
  const streamers=[
    '                  evp',
    '            ssvevepve',
    '        srsvvevevevev',
    '      rvveeevvsvssssr',
    '    ssvvvsssssrrrrrrN',
    '  rsvvrssrrrrNNNNNNNN',
    ' rsvssrrNrNNNNNNNNNNr',
    'rvssrrNNNNDrrNNrrrrss',
    'ssrrNNNNNrrssrrsssvvr',
    'rrNN  Nrsvvvvvvvvvvsr',
    '    Nrsvvvvsssrsrrr  ',
    '  rrsvvvssrrNN       ',
    ' rsvvssrrN           ',
    ' ssrrN               ',
    ' rr                  ',
    '  r                  '
  ];
  // Branch coordinates are local to the crown. The crown itself is cached
  // on the pixel grid. Only the little suspended lights need to move.
  function antlers(){
    const c=sheet(33,25);
    c.translate(16,17);
    function limb(points,w){
      for(let i=2;i<points.length;i+=2){
        const [x,y,u,v]=points.slice(i-2,i+2);
        line(c,paint.N,x-1,y,u-1,v,w);
        line(c,paint.V,x,y,u,v,w-1);
        line(c,w===3?paint.M:paint.A,x,y,u,v);
      }
    }
    limb([-4,5,-5,-3,-7,-5,-7,-12,-10,-13],3);
    limb([-10,-13,-10,-16],2);
    limb([-10,-13,-12,-14,-13,-15],2);
    limb([-6,-5,-3,-6,-1,-9,-3,-10,1,-14],2);
    limb([1,-14,1,-16],2);
    limb([1,-14,3,-15],2);
    limb([-7,-6,-10,-5,-13,-4,-15,-7],2);
    limb([4,5,6,-1,7,-5,5,-8,8,-12],3);
    limb([6,-2,9,-5,12,-5],3);
    limb([12,-5,12,-7,11,-8],2);
    for(const [x,y] of [[-11,-13],[-7,-8],[-6,-5],[-2,-11],[6,-9],[10,-5],[5,-8],[8,-12],[6,-2],[-5,-1]])
      rect(c,paint.A,x,y);
    for(const [x,y] of [[-10,-16],[-15,-7],[1,-16],[8,-12],[11,-8]])
      rect(c,paint.B,x,y);
    return c.canvas
  }
  // Anchor x/y, cord length, gem index, phase.
  const trinkets=[[-13,-4,6,0,.2],[-9,-5,4,2,1.3],[1,-14,7,1,3.3],[12,-5,6,1,4.9]];
  function crown(z,x,h,t,wind,pulse){
    z.drawImage(crownArt,x-16,-h-17);
    for(const [u,v,len,kind,phi] of trinkets){
      const a=.15*sin(t*2.65+phi)+.065*sin(t*4+phi)-wind*(.88+.09*cos(phi+t*7));
      const bx=x+u+round(sin(a)*len),by=v-h+round(cos(a)*len);
      line(z,paint.N,x+u,v-h,bx,by);
      const col=charms[dye][kind];
      rect(z,paint.o,x+u,v-h);
      if(kind===2){
        rect(z,paint.N,bx-1,by-1,3,3);rect(z,col,bx,by);
        continue
      }
      rect(z,paint.N,bx-1,by-1,3,3);
      rect(z,paint.N,bx,by-2,1,5);
      rect(z,col,bx-1,by-1,2,2);
      rect(z,paint.W,bx-1,by-1);
      glow(z,bx,by,5,col,.28+.1*sin(t*3+phi)+.24*pulse)
    }
  }
  function hem(z,x,y,t,speed,sweep,lift){
    for(let j=0;j<5;j++){
      const side=j-2;
      const flick=sin(3.1*t+side*1.25)+speed*sin(t*8-j*.8);
      const dx=round(side*(.18+.66*lift)+flick*.28-sweep*3.5);
      const dy=round(abs(side)*lift*.6+sweep*(1.9-.65*flick)+lift*3.3);
      const u=x+side*4-2;
      // Fold the skirt away from a lifted knee. The embroidered end moves
      // as one piece so the stitches stay legible through a strike.
      const rise=clamp(dy,0,6);
      z.drawImage(panels,j*4,0,5,4,u,-y,5,4);
      z.drawImage(panels,j*4,3,5,8,u+dx,3-y-Math.min(rise,2),5,8-Math.max(0,rise-2));
    }
  }
  let crownArt,panels,dye;
  // Shade's hood has a solid ink-dark opening. All the light in it comes
  // from the two eyes, drawn separately so the glow follows the gaze.
  const eyes=['#20dfff','#6bfa9e','#ffb54d','#ce9bff','#f0f6ff'];
  const shadeCloth=[
    ['#480f26','#89112d','#ca1430','#f32831','#ff7442'],
    cloak[1],cloak[2],cloak[3],
    ['#2c1323','#522035','#84394a','#ad5057','#d58379']
  ];
  const tunics=[
    ['#371f26','#63322a','#9f4b2d','#c96a36','#ef9b50'],
    ['#110f1b','#1c1a29','#303044','#484c63','#6d788c'],
    ['#192429','#234043','#2b645d','#49907b','#98c78e'],
    ['#392632','#6a4042','#a86f54','#daa375','#ffe3a4'],
    ['#241a31','#392340','#633956','#97556d','#d68080']
  ];
  const shadeHood=[
    [-3,'NrrvvN'],
    [-5,'NrsveepvN'],
    [-6,'NrsveeevveN'],
    [-7,'NrsveevvsseN'],
    [-7,'NsveevesvsvpN'],
    [-8,'NrsvevvvsrsvpeN'],
    [-8,'NsvvevvsrvrrveN'],
    [-9,'NrsvevvsvrNNrveN'],
    [-9,'NrsvvvsvrNNNNrveN'],
    [-9,'NrsvvvsrNNNNNNrveN'],
    [-9,'NrsvesrNNNNNNNNrvvN'],
    [-9,'NrsverNNNNNNNNNNrvN'],
    [-10,'NrssvsNNNNNNNNNNNrsN'],
    [-10,'NrsvvsNNNNNNNNNNNrsN'],
    [-10,'NrsvvsrJNNNNNNNNJrsN'],
    [-10,'NrrsvvsrJJJJJJJJrsN'],
    [-9,'NrrsvvesrrrrrrrssN'],
    [-9,'NrrrssvvvssssssvN'],
    [-8,'NrsrrrssvvvvsvvN'],
    [-7,'NrrrrssssssrN']
  ];
  const shadeRear=[
    [-2,'NrsvvN'],[-3,'NrsveepN'],[-5,'NrsvveeevN'],
    [-6,'NrsveevvvevN'],[-6,'NsveevvsvvepN'],[-7,'NrsvvvsssvvevN'],
    [-8,'NrsvvvsrrsvvevN'],[-8,'NrsvvvvvrrsvveeN'],
    [-9,'NrsvvvesvrrsvvevN'],[-9,'NrsvevvesvrrsvvevN'],
    [-9,'NrsvevvvevsrrsvvvN'],[-9,'NrsvvvssvvvsrrsvvN'],
    [-9,'NrrsvvsssvvvsrsvvN'],[-9,'NrrsvvvrssvvvsvvsN'],
    [-9,'NrrssvvesrssvvvsrN'],[-9,'NrrrssvvevvvssrrN'],
    [-8,'NrrrrssvevvssrrN'],[-7,'NrrrrrsssssrrN'],
    [-6,'NrrrrrrsrrrN'],[-5,'NrrrrrrrrN']
  ];
  // Split leather tunic, dark waist cord, rolled collar and sun clasp.
  const shadeTunic=[
    [-6,'NrrssvvvssrrN'],[-7,'NrrsvvveeeevvsN'],
    [-8,'NrsvvsssvvveevsN'],[-8,'NsvvsrrrsssssvvN'],
    [-8,'NsvssrrrsvvevsrN'],[-7,'NrssrrsvvssrrrN'],
    [-7,'NrssrLLdkkyykdN'],[-6,'NrsrLddkkyyqdN'],
    [-6,'NrrLLdkkddkkLN'],[-6,'NrrLdddddkkdN'],
    [-5,'NrLLddddkkdN'],[-5,'NrrttLLLtttN'],
    [-6,'NrLtdgggttgtN'],[-6,'NrrLdddkkLdqN'],
    [-7,'NrrLdkkdkLLdkN'],[-7,'NrLLdkkykLdkqyN'],
    [-7,'NrLddkkkLLdddkN'],[-7,'NLLddLLN NLLLN']
  ];
  const shadeCollar=[
    [-9,'Nrrssr            '],
    [-9,'Nrsvvsrr         rN'],
    [-9,'NrssvvvssrrrrrrssvN'],
    [-8,'NrrssvvveevssvvvrN'],
    [-8,'NrsrrssvvvsssrrsN'],
    [-7,'NrrrssssrNfffN'],
    [-6,'NrrrrrrNfjffcN'],
    [-4,'NrrrrNffcfcN'],
    [1,'NcfffcN'],[2,'NcccN']
  ];
  let eyeColor,cowl,cuffs;
  function shadeGaze(z,x,h,t,attack,fall){
    const pulse=.5+.5*sin(t*2.55),strike=attack?.move;
    const focus=strike?1:0;
    const blink=!strike&&(t+1.4)%6.8<.09;
    const y=-h+11+round(fall*.85);
    for(let j=0;j<2;j++){
      const u=x+(j?4:-2);
      const v=y+(strike&&!j?1:0);
      const height=blink?1:strike?2:3;
      glow(z,u+1,v+1,5+focus,eyeColor,blink?.11:.35+pulse*.13+focus*.16,5);
      rect(z,eyeColor,u,v+(blink?1:0),2,height);
      if(!blink)rect(z,'#e4ffff',u,v,1,1)
    }
  }
  // Lay the cloak out between its shoulder seam and a loose split hem.
  // At rest it falls nearly straight down. The leading edge accelerates
  // first, with slower, deeper waves at the two free ends.
  function shadeCloak(z,x,bob,t,flow,toss,force,mounted,climbing,cape){
    // Flow is signed in shoulder space. On a reversal the body turns first,
    // then the trailing corners pass under the collar to the opposite side.
    const pull=clamp(flow*.9+force*.68+(mounted?.64:0),-1,1);
    const wind=clamp(abs(pull)+.5*abs(toss));
    const direction=pull<0?-1:1;
    const drift=sin(t*2.6)+.46*sin(t*4.3);
    const tail=pull*((pull<0?31:24)+4*force)+Math.max(0,toss)*5;
    const fold=climbing?0:1.35*drift;
    const rise=clamp(abs(pull)*(14+4*force+(mounted?4:0))+toss*14-5*Math.min(0,pull),-3,22);
    // Blend two fixed frequencies so a speed change never skips a phase.
    const ripple=lerp(1.05*sin(t*3.1-1.6),3.45*sin(t*6.3-1.6),wind);
    // u runs across the cloth and v down it. Each point is shared by
    // adjacent folds, so the edges cannot pull apart during the jump.
    const hem=cape?.drape;
    const flare=(climbing?1:1-.52*wind)*(hem?.[4]??1);
    function point(u,v){
      const side=climbing?0:-4.9;
      const corner=(u-.5)*direction;
      const drag=tail*(.88-.28*corner);
      const dx=lerp(-8+u*15,side+(-11+u*22)*flare-drag,v)
        +v*v*fold-1.8*sin(v*PI)*(1-u)+sin(v*PI)*toss*3;
      const dy=lerp(-30,-5.5-rise+(u-.5)*pull*15,v)
        +v*v*ripple*(1-.5*u)+wind*2.6*sin(v*5.4+u-t*6.3)*v;
      return [round(x+dx),Math.min(-2,round(dy-bob))]
    }
    const a=point(0,0),b=point(.52,0),c=point(1,0);
    const l=point(0,.3),m=point(.41,.42),r=point(1,.42);
    const h=point(0,.7),toe=point(.04,hem?.[0]??1),edge=point(.23,hem?hem[1]-.08:.92);
    const tip=point(.32,hem?.[1]??1.05),split=point(.43,hem?.[3]??.73),back=point(.53,hem?.[1]??.91);
    const notch=point(.73,hem?.[3]??.79),end=point(.97,hem?.[2]??.96),right=point(1,.64);
    const cloth=cape?.cloth||paint;
    const coords=[];
    function fill(color,...points){
      coords.length=0;
      for(const p of points)coords.push(p[0],p[1]);
      poly(z,cloth[color],coords)
    }
    const seam=(color,p,q)=>line(z,cloth[color],p[0],p[1],q[0],q[1]);
    fill('r',a,c,r,right,end,notch,back,split,tip,edge,toe,h,l);
    fill('s',a,b,m,split,tip,edge,toe,h,l);
    fill('v',a,point(.31,0),point(.18,.39),edge,toe,h,l);
    fill('e',a,point(.13,.06),point(.07,.42),h,l);
    fill('v',b,m,tip,point(.27,.73));
    fill('s',b,c,r,right,end,point(.76,.54),back,split,m);
    fill('v',c,point(.98,.65),end,point(.81,.49));
    seam('N',a,l);seam('N',l,h);seam('N',h,toe);seam('N',toe,edge);
    seam('N',edge,tip);seam('N',tip,split);seam('N',right,end);
    seam('N',split,back);seam('N',back,notch);seam('N',notch,end);
    seam('r',point(.23,.17),point(.16,.75));
    if(cape){
      // Woven border follows the cloth all the way into the split tails.
      // Inset the trim from the real hem. A fixed line would float past
      // shorter cuts, especially when the tails are snapping in the wind.
      const inset=p=>[round(lerp(p[0],m[0],.18)),round(lerp(p[1],m[1],.18))];
      const turn=inset(toe),bend=inset(edge),corner=inset(tip);
      seam('trim',inset(l),turn);seam('trim',turn,bend);
      seam('p',bend,corner);seam('trim',corner,inset(split));
      seam('trim',inset(notch),inset(end));
      if(climbing)z.drawImage(cape.patch,m[0]-2,m[1]-1)
    }
  }
  const THORN=4,ROOKIE=5,SHADE=6,style=['Hood','Short','Braid','Wild','Thornkin','Rookie','Shade'];
  window.heroOptions={
    eyes,tunic:tunics.map(x=>x[3]),shadeCloth:shadeCloth.map(x=>x[2]),
    mask:masks.map(x=>x[3]),charms:charms.map(x=>x[0]),
    skin:skin.map(x=>x[2]),hair:hair.map(x=>x[2]),style,cloak:cloak.map(x=>x[2])
  };
  window.heroSwatchNames={
    shadeCloth:['Crimson','Juniper','Cobalt','Mulberry','Burgundy'],
    eyes:['Ice','Jade','Sunfire','Violet','Starlight'],
    tunic:['Russet','Slate','Pine','Ochre','Plum'],
    mask:['Bone','Pearl','Amber','Sea glass','Obsidian'],
    charms:['Lagoon','Honey','Wisteria','Rowan','Fern'],
    skin:['Peach','Rose','Honey','Umber','Chestnut'],
    hair:['Auburn','Honey','Silver','Midnight','Copper'],
    style,cloak:['Ember','Juniper','Cobalt','Mulberry','Saffron']
  };
  const pigments={
    N:'#191828',D:'#28263b',V:'#413c52',M:'#625b71',A:'#978895',B:'#ded1ae',
    t:'#4a2931',b:'#774031',g:'#b16b3d',o:'#dda059',l:'#ffda8a',
    I:'#211927',W:'#fff0ca',E:'#522c30'
  };
  // The Rookie has a rounder three-quarter face. Leave the eyes, brows
  // and mouth to the pose so they stay sharp at the smallest game scale.
  const rookieHead=[
    [-4,'IahHHhhhII'],
    [-6,'IaHHHKKKHHHhhI'],
    [-7,'IhhHHKKHHHHHKKHI'],
    [-8,'IhHHHHHhhHHKKTHHhI'],
    [-9,'ahHHHhhHHHHHHHhaHHhI'],
    [-8,'IhHhhhHHHhhhhaaqqha'],
    [-8,'IhhhhHHhaahhaqkkkSI'],
    [-9,'ahhHHhhaqkhqkkSSSSSI'],
    [-8,'IahhhhaqkkkSSSSSSSI'],
    [-8,'IahhhaqkkkSSSSSSSSI'],
    [-8,'IahhqkkaSkSSSSSSSYI'],
    [-7,'IahqSSqakSSSSSSSYI'],
    [-8,'IahhqkqkSSSSSYYSSYI'],
    [-8,'aaahqqkkkSSSkkkSSSI'],
    [-7,'IaaahlqkkSSSSSSSYI'],
    [-6,'IahhaqqkkSSSSSSI'],
    [-7,'aahahzqkkSSSSSSI'],
    [-3,'IazzqqkkkSI'],
    [-2,'IzzqqkkkI']
  ];
  const rookieRear=[
    [-4,'IahHHhhhII'],
    [-6,'IahHHHKKHHHhhI'],
    [-7,'IhhHHKKHHHHHKKHI'],
    [-8,'IhhHHHHHHHhHHKKHhI'],
    [-9,'ahHHHhHHhHHHHHHHHha'],
    [-8,'IhhHhhhhHHHHhhhHHhI'],
    [-8,'IhhhhhHHhhHHHHHhhhI'],
    [-9,'ahhHhhHHhhHHhhhHHha'],
    [-8,'IahhHHhhhhhhHHhhhaI'],
    [-8,'IahhhhhahhhahhhahaI'],
    [-8,'IahhaahhhaahhaahhaI'],
    [-8,'IqhahahhaahhhahaqSI'],
    [-8,'IkahaahaaahhaahaqSI'],
    [-7,'IkaaahaaahaaahaqkI'],
    [-7,'IolaahaaahaaahlI'],
    [-7,'a aaaahaaaaaha a'],
    [-5,'IaaahaaahaI'],
    [-4,'IazqqqqzaI'],[-3,'IzzqqzI']
  ];
  // The loose forelock trails the head by a beat, then folds down in a run.
  const sprigs=[
    [[-3,'IhhHhI'],[-4,'Ia  hKH'],[0,'aHh'],[-1,'ahHh'],[-1,'ahHh']],
    [[-5,'ahHHhI'],[-6,'a hHKKHI'],[-3,'ahHKH'],[-1,'hHHh'],[-1,'ahHh']],
    [[0,''],[-6,'aahHHhI'],[-5,'ahhHKKHI'],[-3,'aHHKHH'],[-1,'ahHh']]
  ];
  const rookieCoat=[
    [-5,'NrrssvvveepI'],[-6,'NssvveeeepveI'],
    [-7,'NsvvevvvvveepvI'],[-7,'NrvvssssveevsoI'],
    [-7,'NrsrrsssvvsbolI'],[-7,'NtbgrrrrsrgootN'],
    [-7,'NbogtDdDDgbdywI'],[-7,'NbdydDdDgbddwdI'],
    [-7,'NddmdDgbdddmdDI'],[-7,'NDddDgbDmmmmmdI'],
    [-6,'NDDggDDDmmddDI'],[-7,'NbbbtbbboooogbN'],
    [-7,'NgboobttolbgbtN'],[-7,'NbtgbtDtgooobDN'],
    [-7,'NttbtDmmddDmddI'],[-7,'NrNDdddyydNmdwI'],
    [-7,'NrrtbbggggNbbtI'],[-7,'NNNNNNNNNN NN']
  ];
  let cowlick;
  function forelock(z,x,h,t,motion){
    const frame=clamp(round(.42+.45*sin(t*3.1-.55)+motion*1.7),0,2);
    z.drawImage(cowlick[frame],x-8,-h-3)
  }
  function expression(dot,x,h,t,flight,effort){
    const beat=(t+.31)%5.6;
    const blink=!effort&&flight<.3&&(beat<.105||beat>3.85&&beat<3.97);
    const curious=beat>1.68&&beat<2.28;
    const startled=flight>.35&&!effort;
    // A crooked eyebrow, a gap in the grin, and a startled little 'o'
    // when the feet leave the path. Swings take priority over the idle.
    for(const [offset,width] of [[0,3],[6,2]]){
      const u=x+offset;
      const y=h-8+(startled||(!effort&&curious&&!offset)?1:0);
      dot(u,y,'a',width);
      if(effort)dot(u+(offset?0:width-1),y-1,'a');
      if(blink)dot(u,h-12,'I',width);
      else{
        dot(u,h-10,'W',width,3);
        dot(u+width-2,h-10,'I',2,3);
        dot(u+width-1,h-10,'W');
        dot(u+width-1,h-12,'E')
      }
    }
    dot(x-1,h-13,'q',3);dot(x,h-13,'z');dot(x+7,h-13,'q',2);
    dot(x+4,h-12,'Y',2);dot(x+4,h-13,'k',2);dot(x+5,h-13,'q');
    if(startled){
      dot(x+3,h-14,'E',3,3);dot(x+4,h-16,'q')
    }else if(effort){
      dot(x+2,h-15,'E',4);dot(x+1,h-14,'E')
    }else{
      dot(x+1,h-14,'E');dot(x+1,h-15,'E',6);dot(x+2,h-16,'E',4);
      dot(x+2,h-15,'W',2);dot(x+5,h-15,'W');dot(x+4,h-16,'q');
      if(!curious)dot(x+6,h-14,'E')
    }
  }
  // The eye is inset under the brow. The ridge of the nose, cheekbone and
  // chin pick up the same warm light as the front edge of the collar.
  const face=[
    [-2,'IahhI'],[-3,'IhhhhhI'],[-4,'IhhhhhhaI'],
    [-4,'IhhhhhaqqI'],
    [-4,'IhhhaaqqkSI'],
    [-4,'IhhaazkSSYI'],
    [-4,'IahqkzqEakI'],
    [-4,'IahzkqkWISN'],
    [-3,'IhaqzqkSYSI'],
    [-3,'IahzqqkkqzI'],
    [-2,'IazzqkkSI'],
    [-2,'IzzkzzqqI'],
    [-2,'IzqqkI'],[-2,'IzzqI']
  ];
  const haircuts=[
    [
      [-3,'IrssvvvI'],[-5,'IrsvvveeevI'],[-6,'IrsvveeevvepI'],
      [-6,'NsvvevssrvvepI'],[-7,'NsvvvssahHHhai'],
      [-7,'NsvvssraHha'],[-7,'Nssvvsrahha'],[-7,'Nrsvvsrah'],
      [-7,'Nrsvvsrah'],[-7,'Nrssvvrra'],[-7,'Nrrsvvsr'],
      [-6,'Nrvvesrr'],[-6,'Nsvvssr'],[-5,'Nrssr']
    ],
    [
      [-2,'IhHHh  h'],[-4,'IhhHKKHHHha'],[-5,'IhHHHHhhHKKha'],
      [-5,'IhhHhhhHHHHha'],[-5,'IhhhhhHHhaa h'],
      [-5,'IahhHhhaa  a'],[-5,'Iahha  h'],[-5,'Iaha   a'],
      [-5,'Iahha'],[-5,'ahha'],[-4,'aa a'],[-4,'a']
    ],
    [
      [-2,'IhhHHha'],[-4,'IhhHHKKHHa'],[-5,'IhHHKKHhHHHa'],
      [-5,'IhhHHhhHHKHHh'],[-5,'IhhhHHHHha  h'],
      [-5,'IahhHhhaa'],[-5,'Iahhh  h'],[-5,'Iaha   h'],
      [-5,'Iaha   a'],[-6,'Iaha'],[-6,'Iahha'],[-6,'Iaha']
    ],
    [
      [-5,'hH   h  Hh'],[-4,'hHHHHhHHKKh'],[-6,'ahhHHKKHHHHha'],
      [-5,'hhHHHHhhHHHKK'],[-7,'ahhHHhhhhHHha h'],
      [-6,'IhhhHHhhaa h a'],[-6,'ahHHhaa h  a'],[-7,'ahhHha   a'],
      [-6,'ahhha    a'],[-6,'ahaah'],[-7,'aa ha'],[-5,'aa a'],[-6,'a']
    ]
  ];
  // High collar, a turned shoulder, dark wool, leather baldric and belt.
  const jacket=[
    [-4,'rrsssvvve'],[-6,'rssvvveeeevvI'],[-7,'rsvvevvssvvgoI'],
    [-7,'rsvsvssrrrbogN'],[-7,'rsrrrNNDDbgDMAN'],
    [-7,'NtggbNDVbgDVMAN'],[-7,'NDVMVDVbgVVMMVN'],
    [-7,'NDVVDDbgDDVVDN'],[-6,'NDNDtgbDDVVDN'],
    [-5,'NNtgbDDDVVDN'],[-5,'NbgNDDDVMDN'],
    [-6,'NgbbbbgggogI'],[-6,'NttttbtboogI'],
    [-6,'NbgtNDDVDNDN'],[-6,'NbtbDDVVVDVMN'],
    [-6,'NrrNDVVVVDNVgI'],[-6,'NrtbbbbggNtboI'],
    [-6,'NNNNNNNNN NN']
  ];
  // Cloth texture runs from the shoulder at the right to two tails at the left.
  const folds=[
    '                  epi',
    '           vvveeepppe',
    '       sveeeppeeeevvv',
    '    sveeeevveevvvvsss',
    '  svveeevvvsvvvvssrrr',
    ' svvvvsssssvvsssrrrrr',
    'svssrrrsssvvssrrrrrsr',
    'rrr   rssvvssrrssvvr ',
    '    rrssvvssssvvvesr ',
    '   rssssvsvvveeevss  ',
    '  rssssvvveeevvssrr  ',
    '  rsvvveeppvvssssr   ',
    ' rsvveeeevvssrr      ',
    'rsvveevvssrr         ',
    'svvvssrrr            ',
    'ssrrr                ',
    'r                    ',
    '                     '
  ];
  const braid=[
    [-2,'toot'],[-2,'ahHha'],[-2,'ahhHa'],[-2,'ahHha'],
    [-2,'ahhHa'],[-2,'ahHha'],[-1,'hHha'],[-1,'hhHa'],
    [-1,'ahHa'],[-1,'ahha'],[-1,'tlo'],[-1,'ahH'],
    [-2,'ahHha'],[-2,'aha h'],[-2,'a']
  ];
  // Rear silhouettes seen while climbing. Keep the same dye ramps as the
  // profile sprites, including the keeper's own cloak color on the hood.
  const rearHeads=[
    [
      [-3,'NrssvveN'],[-5,'NrsveeeepvvN'],[-6,'NrsvveepeeevN'],
      [-6,'NsvveevvveevvN'],[-7,'NrsvvvvsvvveevN'],[-7,'NrsvvssrrsvvevN'],
      [-7,'NrsvvsrrrsvvveN'],[-7,'NrsvvssvrrsvvvN'],[-7,'NrssvvvesrrsvvN'],
      [-6,'NrrsvvvevsrsvN'],[-6,'NrrssvvvevssN'],[-5,'NrrssvvvvssN'],
      [-4,'NrrssvvssN'],[-3,'NrrrssrN']
    ],[
      [-3,'IhhHHh h'],[-4,'IhhHKKHHHhI'],[-5,'IhhHHHHhHHKhI'],
      [-5,'IahhhHhhhHHHhI'],[-5,'IhhHhhhhhHHhhI'],[-5,'IahhHhhahhhhI'],
      [-5,'IahhhhahhHhhI'],[-5,'IqhahhaaahhkI'],[-5,'IqhaahhahahSI'],
      [-4,'IaaahahahaI'],[-4,'IaahaahhaI'],[-3,'IazqqzaI'],[-2,'IqqqI']
    ],[
      [-3,'IhhHHhhI'],[-4,'IhhHHKKHHhI'],[-5,'IhhHHHHHHKHhI'],
      [-5,'IahHHhhHHHHHhI'],[-5,'IahhHHhhhHHHhI'],[-5,'IahhhHhhHHhhI'],
      [-5,'IahhhhHHHhhhI'],[-5,'IqhahhhhahhkI'],[-5,'IqhaaahaahhSI'],
      [-4,'IaahhhhhaI'],[-3,'IahHhhaI'],[-3,'IahhhaI'],[-2,'IzzqI']
    ],[
      [-5,'ahH  h  Hh'],[-5,'hHHHhhHHKKhI'],[-6,'ahhHhHHKKHHhHh'],
      [-6,'IhhhHHHHHHhHHhI'],[-7,'ahhHHhhhHHKhHHha'],[-6,'ahhhhHhHHhHhha'],
      [-7,'ahhhahhhHhhhhHh'],[-6,'ahhHHhhahhhhahI'],[-7,'ahhhahhhhahhahha'],
      [-6,'ahahhaahhhaa a'],[-6,'aa ahhaahhhha'],[-5,'aa hhaahha a'],[-4,'a  a aa  a']
    ]
  ];
  const travelCape=[
    [-5,'NrseepppevrN'],[-7,'NrvveeesvvevevvN'],[-8,'NrevvvvsvvveeeevN'],
    [-8,'NrsvvssssssvvvssN'],[-7,'NrssvvrrssvvvsN'],[-7,'NrsvevsossvvvsN'],
    [-7,'NrsvevorsosvvsN'],[-7,'NrsveorspsosvsN'],[-7,'NrsvevorsosvvsN'],
    [-7,'NrsvevsorsvvvsN'],[-7,'NrsvvvrrsvvevsN'],[-7,'NrsvvsrsvvvevsN'],
    [-8,'NrsvvvsrsvveevvsN'],[-8,'NrsvvesrsvveevssN'],
    [-8,'NrsvevsrsvvevssgN'],[-8,'NrgvvsrrsvvegoorN'],
    [-8,'NrsoogrssvogrN'],[-8,'NrssrvoggoN'],[-8,'NN   NrrN']
  ];
  let previous=-1,paint,body,head,mantle,plait,rear,backCape;
  function stamp(rows,width,height,left=0){
    const z=sheet(width,height);
    for(let y=0;y<rows.length;y++) {
      const [start,row]=rows[y];
      for(let i=0;i<row.length;i++) {
        const color=paint[row[i]];
        if(color)rect(z,color,start+i+left,y)
      }
    }
    return z.canvas
  }
  function wardrobe(id,k,h,s,v,hat,cape){
    previous=id;
    paint={...pigments};
    const ramp=(symbols,colors)=>[...symbols].forEach((symbol,i)=>paint[symbol]=colors[i]);
    ramp('zqkSY',skin[k]);ramp('ahHKT',hair[h]);ramp('rsvep',s===SHADE?shadeCloth[v]:cloak[v]);
    rear=backCape=cuffs=null;
    if(s===SHADE){
      ramp('Ldkqy',tunics[h]);
      Object.assign(paint,{N:'#120f20',J:'#23101b',D:'#301e29',V:'#452730',M:'#61404a',
        A:'#9bbdd0',B:'#ddf4ed',t:'#4b2525',b:'#7c3925',g:'#be6325',o:'#f5a633',i:'#ffe791'});
      // The burgundy mantle closes with a silver pin.
      ramp('cfj',cape?[cape.d[2],cape.d[4],cape.d[7]]:v===4?['#818399','#c8d0dd','#f1fffa']:[paint.g,paint.o,paint.i]);
      eyeColor=eyes[k];
      cuffs={sleeve:paint.k,shadow:paint.L,leather:'#914428',highlight:'#e28c43',steel:paint.A,edge:paint.B};
      if(hat)ramp('rsvep',hat.cloth);
      // Both sides of the hood use the same dye, even when a different
      // cape replaces the cloth palette for the collar and shoulders.
      rear=stamp(shadeRear,23,20,11);
      head=stamp(shadeHood,23,20,11);
      if(cape)Object.assign(paint,cape.cloth);
      else if(hat)ramp('rsvep',shadeCloth[v]);
      body=stamp(shadeTunic,16,18,8);
      cowl=stamp(shadeCollar,22,10,11);
      return
    }
    if(s===THORN){
      ramp('zqkSY',masks[k]);
      Object.assign(paint,{N:'#151124',D:'#292038',V:'#4b3752',M:'#80647b',A:'#bd9b96',
        B:'#ecd4b0',W:'#fff0ce',X:'#aa3d39',t:'#3a2031',b:'#744039',g:'#c36736',o:'#ffad36',l:'#fff195'});
      dye=h;
      crownArt=antlers();
      head=stamp(visage,20,15,10);
      body=stamp(robes,22,18,11);
      mantle=stamp(streamers.map(row=>[0,row]),21,18);
      panels=stamp(papers.map(row=>[0,row]),21,11);
      return
    }
    paint.i='#ffdb93';
    if(s===ROOKIE){
      Object.assign(paint,{d:'#2f4f64',m:'#3f7484',y:'#77adb1',w:'#bad4c7',
        b:'#91442a',g:'#cb6a31',o:'#f6ac41',l:'#ffdf8a'});
      head=stamp(rookieHead,22,19,10);
      cowlick=sprigs.map(rows=>stamp(rows,16,5,8));
      body=stamp(rookieCoat,16,18,8);
      mantle=stamp(folds.map(row=>[0,row]),21,18);
      return
    }
    // The hair and face use separate letter codes for occlusion.
    const z=sheet(20,14);
    z.drawImage(stamp(face,20,14,10),0,0);
    z.drawImage(stamp(haircuts[s],20,14,10),0,0);
    head=z.canvas;
    body=stamp(jacket,16,18,8);
    mantle=stamp(folds.map(row=>[0,row]),21,18);
    plait=stamp(braid,6,15,3)
  }
  // Each frame is knee x/y, heel x/y, toe lift. During stance the heel moves
  // at trail speed, for 27px walk and 48px run cycles.
  const walk=[
    [4,8,7,2,1],[4,7,4,2,0],[2,7,0,2,0],[1,8,-3,2,0],
    [-1,8,-6,2,0],[1,8,-5,4,-1],[4,8,-1,5,-1],[5,9,4,4,1]
  ],run=[
    [7,8,9,2,1],[5,6,3,2,0],[3,7,-3,2,0],[-3,8,-9,4,-2],
    [-4,9,-12,8,-3],[2,10,-6,11,-3],[8,12,1,9,-2],[10,11,8,6,1]
  ];
  const {sin,cos,round,PI}=Math;
  function dress(look,hat,cape){
    look=look||{};
    const k=skin[look.skin]?+look.skin:0,h=hair[look.hair]?+look.hair:0,
      s=style[look.style]?+look.style:0,v=cloak[look.cloak]?+look.cloak:0;
    const cut=(((k*5+h)*style.length+s)*5+v)*13+(hat?hat.family+1:0);
    const id=cut*13+(cape?cape.family+1:0);
    if(id!==previous)wardrobe(id,k,h,s,v,hat,cape);
    return s
  }
  // Keep the eyes and opening of the cowl visible under the circlet. The
  // jewel on the near ear swaps places with the far one on a turn.
  function finery(z,s,x,h,items,facing,rearView=false){
    const {hat,leftEar,rightEar}=items;
    if(!hat&&!leftEar&&!rightEar)return;
    const y=-h,shade=s===SHADE;
    if(hat){
      const d=hat.d;
      line(z,d[1],x-7,y+7,x+1,y+4,2);
      line(z,d[7],x-7,y+7,x+1,y+4);
      rect(z,d[6],x+1,y+4,4,2);
      rect(z,d[5],x+1,y+4,4);
      rect(z,d[8],x+2,y+5,2);
      z.drawImage(hat.crest,x-13,y-3)
    }
    const near=facing>0?leftEar:rightEar,far=facing>0?rightEar:leftEar;
    const width=shade||s===ROOKIE?9:7,ear=y+(shade?12:s===ROOKIE?11:8);
    if(near)z.drawImage(near.jewel,x-width,ear);
    if(far){
      const dx=rearView||shade||s===THORN?width-(rearView?2:1):-width+3;
      z.drawImage(far.jewel,x+dx,ear-1)
    }
  }
  function gauntlet(z,gloves,x,h,u,v){
    const d=gloves.d;
    line(z,d[3],x-1,-h-1,u-1,-v-1,3);
    line(z,d[5],x,-h-1,u,-v-1);
    rect(z,d[7],x-1,-h,3);
    z.drawImage(gloves.hand,u-2,-v-2)
  }
  // Shoulder offsets in local pixels: gather, contact, follow-through.
  // The feet and the belt follow a shorter path than the upper body.
  // Each move selects its own pose or supplies a weapon-specific key.
  const keys=[
    [[-2, 0, 4,-2, 2,-1],[-2,-2, 3, 1, 1, 2],[-3,-2, 4,-1,-2,-2]],
    [[-3,-1, 5,-2, 2,-1],[-2,-2, 3, 1, 1, 0],[-4,-3, 6,-3, 3,-2]],
    [[-4, 1, 4,-2, 4,-3],[-2,-3, 4,-1, 2, 1],[-4, 2, 5,-4, 4,-5]],
    [[-2, 0, 3,-1, 1, 0],[-2,-1, 4,-1,-2, 0],[-2,-2, 3,-1, 0,-2]],
    [[-2, 0, 4,-2, 2,-1],[-2,-1, 3,-2,-1, 0],[-3,-2, 4,-2, 2,-1]],
    [[-3, 1, 4,-2, 3,-2],[-3,-2, 3, 0, 0,-1],[-2, 1, 4,-3, 3,-2]]
  ];
  function draw(z,x,y,t,phase,speed,facing,look,pose,mounted,weapon,attack,air,armorId=air?.armor??look?.armor){
    const family=gear[weapon]?.family??-1;
    const armor=window.regalia?.worn(armorId);
    const items=window.regalia?.layers?.(air?.build?.outfit)||{};
    const {hat,pants,boots,gloves,shoulders,cape,necklace}=items;
    const s=dress(look,hat,cape),thorn=s===THORN,rookie=s===ROOKIE,shade=s===SHADE;
    const bracers=gloves?.cuff||cuffs;
    const moving=Math.min(1,speed*3.5),fast=smooth(.52,.90,speed);
    const step=phase*4/PI,breath=sin(t*2.7);
    const stride=cos(phase*2-.45);
    // The lead leg tucks on the way up, then extends for the landing.
    // Tie this to height and velocity so the stance also works from rest.
    const height=air?.lift>0?Math.max(0,air.lift-(air.stand||0)):0;
    const flight=smooth(0,10,height);
    // Unwind the aerial pose over the final few frames of descent.
    const aerial=!mounted&&flight&&attack?.variant==='air'?
      (air.vy<0?smooth(0,23,height):flight):0;
    const fall=flight?smooth(-50,200,-(air.vy||0)):0;
    const backward=!mounted&&air?.v*facing<0;
    const dash=air?.dash?clamp(1-air.dash/.24):0;
    const evade=smooth(0,.22,dash)*(1-smooth(.53,1,dash));
    const side=air?.dashDir*facing<0?-1:1;
    const recoil=attack?.recoil||0;
    const takeoff=flight*smooth(100,290,air?.vy||0)*(1-evade);
    const land=air?.motion?.land??.44;
    const touchdown=air?.landing?clamp(1-air.landing/.12):1;
    // Fold rapidly at the knees on contact, then let the hips spring up.
    // Short hops take a single step. Deep falls leave both feet planted.
    const compress=(.39+.61*smooth(0,.24,touchdown))*(1-smooth(.29,.90,touchdown));
    const sink=compress*(.48+1.32*land)*(1-evade);
    const rebound=smooth(.54,.81,touchdown)*(1-smooth(.81,1,touchdown))*land;
    const travel=(backward?-1:1)*Math.min(1,speed);
    const trail=clamp((air?.motion?.tailX??(travel*facing))*facing,-1.22,1.22);
    const airflow=lerp(trail,travel,.22)*(1-evade)+side*evade;
    const toss=clamp(-(air?.motion?.tailY??0)+flight*(.22+.18*fall)-.27*sink,-.47,1.13);
    let tuck=0,cut=0,open=0;
    let shoulder=pose*1.6,rise=-pose,plant=0,drive=0,whip=0,brace=0,guard=0;
    if(attack?.move){
      const {age,move:{windup,active,cycle,beats},stage,flow,variant}=attack;
      const motion=gear[weapon]?.poseKeys||keys[weapon]||keys[family];
      const shape=attack.move.pose??stage;
      const p=attack.move.body||motion[shape],dt=age-windup;
      // The hand runs along the spear for 50ms before reaching full
      // extension. Stay coiled behind that hand until the point advances.
      const point=weapon===1&&!attack.move.sweep;
      const heavy=weapon===2;
      const set=smooth(0,windup*.55,age);
      const release=point?smooth(-.009,.044,dt):smooth(windup*.55,windup+.004,age);
      const finish=smooth(point?.046:.01,active*.88,dt);
      const relax=1-smooth(active*(heavy?1.05:.80),cycle-windup,dt);
      const wind=set*(1-release)*(flow?.63:1);
      // The heel plants just before contact. The shoulder follows, with a
      // second pulse on each distinct hit of a relic rather than a long hold.
      let impulse=release*(1-finish);
      if(beats&&beats.length>1){
        for(const beat of beats){
          const offset=dt-beat.at;
          const accent=smooth(-.04,.006,offset)*(1-smooth(beat.duration*.25,beat.duration+.022,offset));
          impulse=beat.id===0?accent:Math.max(impulse,accent)
        }
      }
      const dashHit=variant==='dash'||attack.dashOpener;
      const extension=dashHit?1.25:1-.25*aerial;
      drive=release*relax;
      brace=set*relax;
      guard=1-relax;
      if(!flow&&!dashHit)guard+=(1-set)*(1-smooth(weaponReadyTime,fullyStowed,attack.restBefore??fullyStowed));
      shoulder=((dashHit?2:p[0])*wind+p[2]*impulse*extension+p[4]*(release-impulse))*relax-recoil*.75;
      rise=((dashHit?-2:p[1])*wind+p[3]*impulse+p[5]*(release-impulse))*relax-recoil*.76;
      plant=brace*(heavy?1.2:point?1.1:1);
      whip=smooth(-.02,.05,dt)*(1-smooth(active*.76,cycle-windup,dt));
      if(attack.move.sweep||weapon===0&&attack.move.finish){
        // Pivot about the planted leg as the long shaft passes the torso.
        const arc=smooth(-.04,active,dt);
        shoulder+=brace*(3*cos(arc*tau)-1);
        rise-=2*brace*sin(arc*PI);
        whip=Math.max(whip,brace*sin(arc*PI))
      }
      if(attack.charge){
        // The crouch unwinds on the first contact. Use the stored load
        // rather than the render clock so a held attack can be paused.
        const load=attack.charge*set*(1-release);
        shoulder+=2*attack.charge*impulse-2*load;
        rise-=3*load+attack.charge*impulse;
        plant+=.25*load;
        whip=Math.max(whip,attack.charge*brace)
      }
      if(beats?.[0].motion){
        // Follow the wrist on each contact. A hook snaps back to the
        // belt, while a heavy blow sinks through the knees on impact.
        for(const beat of beats){
          const t=dt-beat.at;
          if(t<-.045||t>beat.duration+.055)continue;
          const k=smooth(-.045,.005,t)*(1-smooth(.58*beat.duration,beat.duration+.055,t));
          const along=smooth(0,beat.duration,t);
          switch(beat.motion){
            case 'rake':shoulder+=k*(2-6*along);rise+=k*along;break;
            case 'rise':rise+=k*(3*along-1);break;
            case 'lunge':shoulder+=k*2;rise-=k;break;
            case 'bash':shoulder+=k;rise-=2*k;break;
            case 'crush':rise-=2*k;break;
            case 'harvest':case 'wheel':case 'bloom':
              shoulder+=k*2*sin(along*tau);rise-=k;
              whip=Math.max(whip,k);break
          }
        }
      }
      // A link inherits the unfinished part of the preceding pose. Late
      // inputs naturally inherit less, and reversing mirrors the momentum.
      if(flow&&stage&&attack.fromMove&&set<1){
        const m=attack.fromMove,last=m.body||motion[m.pose??(stage-1)];
        const carry=(1-set)*(1-smooth(m.windup+m.active*.8,m.cycle,attack.fromAge??m.link??m.cycle));
        shoulder+=last[4]*carry*(attack.fromDir===facing?1:-1);
        rise+=last[5]*carry;
        plant+=carry;whip+=carry;drive+=carry
      }
      // An airborne strike coils, pitches into the swing and lets the
      // boots follow a beat later. Fade by actual height, even on a late
      // takeoff or a heavy swing that carries through the landing.
      if(aerial){
        tuck=aerial*brace;
        cut=tuck*release;
        // A plunge holds at the contact frame until the boots touch ground.
        open=attack.aerial==='dive'?cut:tuck*smooth(-.016,active*.67,dt);
        const rising=attack.aerial==='lift',vault=attack.aerial==='vault';
        shoulder+=cut*(vault?1.2:family===1?2:2.6)-1.25*(tuck-cut);
        rise+=1.4*tuck+(rising?1.8:vault?.4:shape===1?-1.4:family===2?-3:-2.4)*cut;
        if(attack.vaulted){shoulder-=2.5*open;rise+=1.6*open}
      }
      pose=shoulder*.41
    }else if(air?.dash){
      // Drive the torso into the air dash. The grounded slide stays low.
      shoulder=side*(6+2*flight)*evade;rise=(-7+4*flight)*evade;pose=side*2*evade
    }else if(attack)guard=1-smooth(weaponReadyTime,fullyStowed,attack.stow||0);
    if(guard&&!mounted){
      // The drawn guard shares the stow clock with the hands. A duelist
      // stands on the balls of the feet; the greatsword settles into a squat.
      plant+=guard*(family===0?.36:family===1?.76:.93);
      shoulder+=guard*(family===0?1:family===1?-.8:-1.3);
      rise+=guard*(family===2?-2:family===1?-1:0)
    }
    const bounce=mounted?0:-sin(phase*2)*(.8+.55*fast);
    const seated=!!air?.sitting;
    const weight=sink*(1-.58*brace);
    const bob=seated?-7:round(moving*bounce*(1-flight)*(1-brace*.74)+rise*(mounted?.5:1)
      -3.6*weight+1.7*rebound+takeoff*(1-brace));
    const strideLean=(travel*(backward?1.4:2.9)+2.2*(travel-trail))*(1-.72*brace)*(1-evade);
    const lean=round(mounted?shoulder*.54:strideLean+shoulder+flight*(1-fall)+weight*1.9);
    const hip=round(lean-shoulder*(mounted?.35:.55)-strideLean*.55-weight*1.25);
    const hipY=bob+round(2*evade);
    const carryY=Math.max(-4,bob);
    z.save();
    z.translate(round(x),round(y));if(facing<0)z.scale(-1,1);
    z.imageSmoothingEnabled=false;
    const dot=(a,b,c,w=1,H=1)=>rect(z,paint[c],a,-b,w,H);
    const limb=(a,b,u,v,w,c)=>line(z,paint[c],a-(w>>1),(w>>1)-b-w+1,u-(w>>1),(w>>1)-v-w+1,w);
    function leg(near){
      const frame=step+(near?4:0),f=frame-Math.floor(frame),i=Math.floor(frame)&7,j=(i+1)&7;
      const sign=near?-1:1;
      const launch=near?[10,13,4,7,-2]:[-4,8,-9,4,-3];
      const float=near?[9,12,6,6,1]:[-1,9,-9,9,-3];
      const reach=near?[0,8,-7,5,-2]:[7,8,8,2,1];
      function field(n,idle){
        const v=lerp(walk[i][n],walk[j][n],f),r=lerp(run[i][n],run[j][n],f);
        const base=lerp(idle,lerp(v,r,fast),moving);
        const midair=lerp(lerp(float[n],launch[n],takeoff),reach[n],fall);
        return lerp(base,midair,flight)
      }
      // A moving keeper continues to step through the blow, including
      // backwards footwork. A planted keeper drives off the trailing toe.
      const spread=plant*(1-flight)*(1-.7*moving);
      const reachX=sign*(4+spread*(3+2*drive));
      const knee=sign*2+1+(near?-1:3)*spread+hip*.6;
      const lead=sign===side;
      const leap=drive*flight;
      let kx=field(0,knee)+hip*.36+leap*(near?2:-3);
      let ky=field(1,7+Math.min(0,bob)*.45)+1;
      let ax=field(2,reachX)+leap*(near?4:-4);
      let ay=field(3,2+spread*(near?drive:0))+(near?0:leap*3);
      let tilt=field(4,near?-drive:0);
      const plantFeet=clamp(weight*.66)*(1-.7*moving);
      kx=lerp(kx,near?-4:10,plantFeet);
      ky=lerp(ky,near?4:6,plantFeet);
      ax=lerp(ax,near?-10:8,plantFeet);
      ay=lerp(ay,near?3:2,plantFeet);
      tilt=lerp(tilt,near?-1:0,plantFeet);
      if(tuck){
        // The far boot trails the hips while the near knee folds into
        // the coat. Only the leading leg reaches out of the silhouette.
        kx=lerp(kx,hip+(near?8:-5),tuck)+(near?1:-1)*cut;
        ky=lerp(ky,hipY+(near?16:8),tuck)-(near?5:0)*open;
        ax=lerp(ax,hip+(near?5:-10),tuck)+(near?6:-2)*open;
        ay=lerp(ay,hipY+(near?9:12),tuck)+(near?-5:0)*open;
        tilt=lerp(tilt,near?-2:-4,tuck)+(near?3:0)*open
        if(attack.aerial==='lift'){
          ax-=open*(near?4:2);ay+=open*(near?6:-4);ky+=open*(near?4:-2)
        }else if(attack.aerial==='vault'){
          kx-=open*(near?4:2);ax-=open*(near?6:1);ay+=open*(near?5:3)
        }else if(attack.aerial==='dive'){
          ax-=open*(near?5:3);ay+=open*(near?2:6);tilt-=open*2
        }
      }
      kx=round(lerp(kx,side*(lead?9:-5),evade));
      ky=round(lerp(ky,lead?8+7*flight:4+4*flight,evade));
      ax=round(lerp(ax,sign*(lead?12-9*flight:13+2*flight),evade));
      ay=Math.max(2,round(lerp(ay,2+(lead?5:7)*flight,evade)));
      tilt=round(lerp(tilt,lead?2-3*flight:-3*flight,evade));
        if(seated){
          kx=near?7:11;ky=near?8:9;
          ax=near?6:13;ay=2;tilt=0
        }
        const bx=sign*2+hip,by=15+hipY;
      limb(bx,by,kx,ky,5,'N');limb(bx,by,kx,ky,3,near?'V':'D');
      limb(kx,ky-1,ax,ay+1,5,'N');limb(kx,ky-1,ax,ay+1,3,near?'b':'t');
      dot(kx-2,ky+1,'t',5,2);dot(kx-1,ky+1,near?'g':'b',3);dot(kx+1,ky,near?'o':'g');
      dot(kx+1,ky-1,near?'g':'b',1,2);
      const lift=Math.max(ay+tilt,2),toe=ax+3-(near?0:round(3*tuck));
      limb(ax,ay+1,toe,lift,3,'N');limb(ax,ay,toe,lift,2,near?'b':'t');
      dot(toe-1,lift+1,near?'g':'b',2);dot(ax-1,ay+1,near?'g':'b');
      dot(ax,ay+2,near?'b':'t',2);
      dot(ax-2,ay-1,'N',4);dot(toe-2,lift-1,'N',4);
      if(shade){
        dot(kx-2,ky,'t',5,2);dot(kx-1,ky,near?'g':'b',4);
        dot(ax,ay+2,near?'b':'t',2);dot(toe,lift+1,near?'g':'b',2)
      }
      if(rookie){
        dot(ax-2,ay+4,'N',6,2);dot(ax-1,ay+4,near?'g':'b',4);
        dot(ax-1,ay+3,near?'b':'t',3);dot(ax,ay+4,near?'o':'g',2);
        dot(ax-1,ay+1,near?'b':'t',3);
        dot(toe-1,lift+2,'N',3,4);dot(toe-1,lift+1,near?'b':'t',2,2);
        dot(toe,lift+1,near?'o':'g')
      }
      if(pants){
        const d=pants.d;
        line(z,d[near?3:2],bx-1,-by-1,kx-1,-ky-1,3);
        line(z,d[near?4:3],bx+1,-by,kx+1,-ky);
        z.drawImage(pants.knee,kx-2,-ky-2)
      }else if(armor&&near)z.drawImage(armor.knee,kx-2,-ky-2);
      if(boots){
        const d=boots.d;
        line(z,d[near?3:2],kx-1,-ky+1,ax-1,-ay-1,3);
        line(z,d[near?4:3],ax-1,-ay-1,toe,-lift-1,2);
        rect(z,d[near?7:6],kx-1,-ky+2,3);
        rect(z,d[near?5:4],toe,-lift-1,2);
        rect(z,d[near?5:3],ax-1,-ay-1)
      }
    }
    if(shade||cape)shadeCloak(z,lean,bob,t,airflow,toss,whip,mounted||seated,false,cape);
    // Wear the case under the cape so the lower end stays behind the
    // cloth and the hilt emerges alongside the hair.
    if(family===2){
      if(attack)arms.backSheath(z,lean,carryY,false,false,weapon===5,weapon);
      else arms.carry(z,weapon,lean,carryY,t,phase,speed,false,bracers)
    }
    if(!shade&&!cape){
      // Sample cloth columns from a fixed texture. At speed the trailing edge
      // streams out horizontally; the folds nearest the neck scarcely move.
      const tail=(mounted?20:thorn?10:13)+airflow*(airflow<0?42:mounted?3:7)+flight*(5-speed*3)
        +whip*7+drive*3+evade*(side>0?13:-4);
      const length=clamp(round(abs(tail)),3,45);
      for(let j=length;j>=0;j--){
        const f=j/length,sway=sin(t*4.2-f*5.8)+.38*sin(t*6-f*9);
        const flutter=whip?whip*(4+sin(f*5+attack.age*18)*1.8):0;
        const height=(thorn?29:26)+bob+f*(speed*5+(mounted?4:-1)+1.45*sway+flight*(1+fall*7)*f
          +flutter+4*open-2*(tuck-cut)+evade*(8+2*sin(dash*8-f*6))+toss*5);
        const shift=mounted?2:0;
        z.drawImage(mantle,20-round(20*f),0,1,18,lean-3+(tail<0?j:-j),-Math.max(18,round(height+shift)),1,18)
      }
    }
    const bothHands=attack&&family>0;
    if(thorn&&!mounted){
      // Heavy lining hangs behind the boots. Air and momentum lift the
      // loose back corner away from the stride, leaving the feet clear.
      const pull=speed+flight*.65+whip*.52+evade;
      const tx=hip-11-round(5*pull),ty=7+hipY+round(pull*5);
      limb(lean-7,26+bob,tx,ty,5,'N');
      limb(lean-7,26+bob,tx,ty+1,3,'s');
      limb(lean-8,26+bob,tx-1,ty+3,1,'v');
      limb(lean+6,24+bob,hip+9,9+hipY+round(4*pull),5,'N');
      limb(lean+6,24+bob,hip+9,10+hipY+round(4*pull),3,'s')
    }
    if(!mounted){leg(false);leg(true)}
    // Folded back arm, then torso and belt.
    const swing=lerp(moving*cos(phase)*(mounted?0:1)*(1+.42*fast),1.22-fall*.58+takeoff*.44,flight)
      *(1-clamp(pose))*(1-evade)+.6*weight-evade*side;
    const elbowY=18+bob+round(tuck+3*cut);
    const elbowX=(thorn?-9:shade?-7:-5)+lean-round(swing*3*(1-brace))-round(pose*2+cut*1.5);
    if(!bothHands){
      limb(-3+lean,24+bob,elbowX,elbowY,4,'N');
      limb(-3+lean,24+bob,elbowX,elbowY,2,shade?'d':'V')
    }
    // Keep the collar attached to the shoulders as the waist turns. Move
    // complete rows on the pixel grid, never rotate or blur the jacket.
    const top=-29-bob;
    if(thorn){
      z.drawImage(body,0,0,22,10,lean-11,top-4,22,10);
      z.drawImage(body,0,10,22,4,round((lean+hip)*.5)-11,top+6,22,4);
      if(!mounted){
        hem(z,hip,16+hipY,t,speed,speed*.65+evade*.65+whip*.5,
          Math.min(1,flight*.75+tuck*.25+evade));
      }
      // Keep the brass belt above the moving panels, even on takeoff.
      z.drawImage(body,0,14,22,4,hip-11,-19-hipY,22,4)
    }else if(hip===lean&&hipY===bob){
      if(mounted)z.drawImage(body,0,0,16,15,lean-8,top,16,15);
      else z.drawImage(body,lean-8,top)
    }else{
      z.drawImage(body,0,0,16,7,lean-8,top,16,7);
      z.drawImage(body,0,7,16,4,round((lean+hip)*.5)-8,top+7,16,4);
      const lower=mounted?4:7;
      z.drawImage(body,0,11,16,lower,hip-8,-18-hipY,16,lower)
    }
    if(armor){
      z.drawImage(armor.vest,round((lean+hip)*.5)-5,-25-bob);
      if(!mounted)z.drawImage(armor.skirt,hip-5,-18-hipY)
    }
    if((family===0||family===1)&&!attack)arms.carry(z,weapon,lean,carryY,t,phase,speed,false,bracers);
    // The free hand hangs near the belt and counter-swings on foot. In
    // the saddle it stays on the reins. The strike supplies its own hand.
    if(!attack&&family!==1){
      const palm=mounted?7:lean+(thorn?10:shade?8:5)+round(4*swing);
      const height=seated?11:mounted?20:15+bob+round(3*abs(swing)+flight*3);
      const cuff=lean+(thorn?8:shade?6:4)+round(2*swing);
      limb(cuff,21+bob,palm,height,4,'N');limb(cuff,21+bob,palm,height,2,'b');
      dot(cuff-1,22+bob,'g',3);dot(cuff+1,22+bob,'o');
      if(shade){
        limb(cuff,21+bob,palm,height+2,3,'M');
        limb(cuff,20+bob,palm,height+2,2,'A');
        dot(cuff,20+bob,'B',2)
      }
      dot(palm-1,height+1,'g',3,2);dot(palm,height+1,'o',2);dot(palm-1,height-1,'t',3);
      if(gloves)gauntlet(z,gloves,cuff,21+bob,palm,height)
    }
    if(!bothHands){
      const wrist=elbowX+round(1+4*swing*(1-brace)+pose*3-drive*7-recoil);
      const wh=15+bob+round(2*abs(swing)+pose*3+2*brace+3*cut);
      limb(elbowX,elbowY,wrist,wh,4,'N');
      limb(elbowX,elbowY,wrist,wh,2,'b');dot(wrist-1,wh+1,'g',3);dot(wrist,wh,'o',2);
      dot(elbowX-1,elbowY+2,'g',3);
      if(shade){
        limb(elbowX,elbowY,round((elbowX+wrist)/2),round((elbowY+wh)/2),3,'M');
        dot(elbowX-1,elbowY+1,'A',3);dot(elbowX,elbowY,'A',2);dot(elbowX+1,elbowY+1,'B')
      }
      if(gloves)gauntlet(z,gloves,elbowX,elbowY,wrist,wh)
    }
    if(thorn){
      // Parchment cuffs frame the breastplate, leaving the grip visible.
      for(let side of [-1,1]){
        if(side>0&&(attack||family===1))continue;
        if(side<0&&bothHands)continue;
        const u=lean+(side<0?-10:9)+round(side*(swing*(1-brace)+drive*2));
        limb(lean+side*7,28+bob,u,25+bob,5,'N');
        limb(lean+side*7,28+bob,u,25+bob,3,'s');
        dot(u-2,27+bob,'N',5,10);
        dot(u-1,27+bob,'s',3,2);dot(u-1,27+bob,'v',2);
        dot(u-1,25+bob,'B',3,7);dot(u-1,25+bob,'W',2,6);
        dot(u,24+bob,'X');dot(u,22+bob,'X',1,2);
        dot(u+side,21+bob,'X');dot(u-1,18+bob,'v',3)
      }
    }
    // The arm passes behind the head on the way to or from the shoulder.
    const overhead=attack?.move&&(
      attack.age<attack.move.windup*.65&&(weapon===0||weapon===2||attack.move.sweep||family>0&&attack.restBefore>=weaponReadyTime)||
      attack.aerial==='vault'||attack.aerial==='lift'&&attack.age>attack.move.windup+.046);
    const behindHead=attack&&(attack.stow!==undefined||overhead);
    if(behindHead){
      z.save();z.translate(0,12-bob);
      arms.held(z,weapon,attack,t,mounted,lean,bob,aerial,bracers,air?.lift);z.restore()
    }
    const headX=lean+1+round(pose*.56+evade*side+strideLean*.56+weight*.6);
    const headY=41+bob+round(((1-moving)*.55*breath+moving*stride*.51)*(1-brace)-evade-.8*cut-weight*.65);
    if(s===2){
      for(let j=0;j<15;j++){
        const f=j/14;
        z.drawImage(plait,0,j,6,1,headX-7-round(f*(1+speed*6+sin(t*3-2*f)*1.8+whip*5+evade*8)),
          -headY+10+j-round(f*f*(speed*4+whip*3+evade*6+flight*(2+4*fall)+3*open)),6,1)
      }
    }
    if(shade){
      const h=headY+6;
      z.drawImage(head,headX-11,-h);
      shadeGaze(z,headX,h,t,attack,fall);
      z.drawImage(cowl,lean-11,-32-bob)
    }else if(thorn){
      const h=headY+4;
      const wind=airflow+flight*.15+whip*.52;
      crown(z,headX,h,t,wind,drive);
      z.drawImage(head,headX-10,-h);
      dot(headX-2,h-9,'o');dot(headX+4,h-9,drive>.5?'l':'X');
      glow(z,headX-1,-h+9,4,'#ff6417',.24+.1*breath+.34*drive);
      // Hide the mask's bottom edge in a high, two-tone knitted cowl.
      z.drawImage(body,0,1,22,4,lean-11,-31-bob,22,4);
      dot(lean-9,34+bob,'N',6,2);dot(lean-8,34+bob,'v',3);
      dot(lean-8,33+bob,'e',2);dot(lean-6,33+bob,'s',4);
      dot(lean-4,32+bob,'r',6);dot(lean-6,33+bob,'p');
      dot(lean-3,31+bob,'r',7);dot(lean+3,31+bob,'s',4)
    }else if(rookie){
      const h=headY+5;
      forelock(z,headX,h,t,speed+.45*flight+.8*whip+evade+.5*sink);
      z.drawImage(head,headX-10,-h);
      expression(dot,headX,h,t,flight,!!attack?.move||evade>.12);
      // A chunky knot and a brass button sit in front of the neckline.
      dot(lean-6,28+bob,'s',12,2);dot(lean-5,28+bob,'v',9);
      dot(lean-1,28+bob,'e',5);dot(lean+3,28+bob,'p',2);
      dot(lean+4,26+bob,'o',3,2);dot(lean+5,26+bob,'l',2);
      dot(hip+2,18+hipY,'o',3);dot(hip+2,18+hipY,'l');
    }else{
      z.drawImage(head,headX-10,-headY);
      const blink=!attack?.move&&!evade&&(t+.7)%4.3<.12;
      if(blink)dot(headX+3,headY-7,'q',2);
      dot(lean-4,29+bob,'s',8,2);dot(lean-2,29+bob,'v',7);
      dot(lean+2,29+bob,'e',3);dot(lean+1,28+bob,'e',3);
      dot(lean+4,27+bob,'o',2);dot(lean+5,27+bob,'l');
      dot(hip+2,18+hipY,'g',3);dot(hip+3,18+hipY,'l')
    }
    // Shoulder and clasp ride with the collar, above fabric and below the striking arm.
    if(shoulders){
      z.drawImage(shoulders.fringe,lean-11,-25-bob);
      z.drawImage(shoulders.plate,lean-12,-31-bob)
    }else if(armor)z.drawImage(armor.shoulder,lean-12,-31-bob);
    if(necklace){
      const d=necklace.d;
      line(z,d[6],lean-3,-27-bob,lean+3,-23-bob);
      line(z,d[7],lean+3,-23-bob,lean+6,-27-bob);
      z.drawImage(necklace.jewel,lean+1,-24-bob)
    }else if(armor)z.drawImage(armor.pin,lean+2,-27-bob);
    finery(z,s,headX,headY+(shade?6:thorn?4:rookie?5:0),items,facing);
    if(attack&&!behindHead){
      z.translate(0,12-bob);
      arms.held(z,weapon,attack,t,mounted,lean,bob,aerial,bracers,air?.lift)
    }
    z.restore()
  }
  window.drawHero=(ctx,x,y,t,phase,speed,facing,look,pose=0,weapon=-1,attack=null,air=null)=>draw(ctx,x,y,t,phase,speed,facing,look,pose,false,weapon,attack,air);
  window.drawHeroUpper=(ctx,x,y,t,phase,speed,facing,look,pose=0,weapon=-1,attack=null,armorId,build)=>draw(ctx,x,y,t,phase,speed,facing,look,pose,true,weapon,attack,{build},armorId);
  // A foot plants on one rung, then passes its partner to the next one.
  // Derive the entire pose from height so pausing and reversing are seamless.
  window.drawHeroClimbing=function(z,x,y,t,look,weapon=-1,armorId=-1,build){
    const items=window.regalia?.layers?.(build?.outfit)||{};
    const {hat,pants,boots,gloves,shoulders,cape}=items;
    const styleIndex=dress(look,hat,cape),thorn=styleIndex===THORN,rookie=styleIndex===ROOKIE,shade=styleIndex===SHADE;
    if(!rear){
      rear=rookie?stamp(rookieRear,22,19,10):stamp(thorn?quills:rearHeads[styleIndex],20,14,10);
      backCape=thorn?stamp(backWeave,22,18,11):stamp(travelCape,17,19,8)
    }
    const rise=224-y,phase=rise*PI/8;
    const lean=round(cos(phase)),bob=round(.65*sin(phase*2));
    const dot=(u,h,col,w=1,d=1)=>rect(z,paint[col],u,-h,w,d);
    function link(u,h,v,k,col){
      line(z,paint.N,u-2,-h-2,v-2,-k-2,5);
      line(z,paint[col],u-1,-h-1,v-1,-k-1,3)
    }
    function height(f){return round(8-f+16*smooth(8,16,f))}
    z.save();z.translate(round(x),round(y));z.imageSmoothingEnabled=false;
    for(let side of [-1,1]){
      const f=(rise+(side===1?8:0))%16;
      const lift=height(f),swing=f>8?sin((f-8)*PI/8):0;
      const foot=side*(4+round(swing)),knee=side*(4+round(lift*.33+2*swing));
      const kneeH=round(9+lift*.65+swing);
      link(side*3+lean,15+bob,knee,kneeH,side<0?'D':'V');
      link(knee,kneeH,foot,2+lift,side<0?'t':'b');
      dot(knee-1,kneeH+1,'g',3);dot(knee-1,kneeH+1,'o');
      dot(foot-2,lift+4,'N',5,4);dot(foot-1,lift+4,'b',3,3);
      dot(foot-1,lift+3,'g',3);dot(foot-1,lift+3,'o');
      if(pants)z.drawImage(pants.knee,knee-2,-kneeH-2);
      if(boots)z.drawImage(boots.shoe,foot-2,-lift-4);
      // Reach with the hand opposite the rising knee.
      const hand=side*10,grip=Math.min(round(y)-94,24+height((f+8)%16));
      const elbow=side*(grip>28?10:12),elbowH=round(19+(grip-24)*.52);
      link(side*5+lean,24+bob,elbow,elbowH,side<0?'D':'V');
      link(elbow,elbowH,hand,grip-1,'b');
      dot(elbow-1,elbowH+1,'g',3);dot(elbow+1,elbowH+1,'o');
      dot(hand-2,grip+3,'N',5,6);dot(hand-1,grip+2,'q',3,4);
      dot(hand-1,grip+2,'S',3,2);dot(hand-1,grip+2,'Y',2);
      dot(hand-1,grip-1,'o',3);
      if(gloves)gauntlet(z,gloves,elbow,elbowH,hand,grip)
    }
    if(shade||cape){
      shadeCloak(z,lean,bob,t,0,0,0,false,true,cape)
    }else if(thorn){
      z.drawImage(backCape,lean-11,-33-bob);
      hem(z,lean,16+bob,t,0,.1*sin(phase),.6)
    }else{
      z.drawImage(body,lean-8,-29-bob);
      for(let j=0;j<19;j++){
        const h=j/18,drift=round(1.6*h*sin(phase-h*2));
        z.drawImage(backCape,0,j,17,1,lean+drift-8,j-29-bob,17,1)
      }
    }
    const armor=window.regalia?.worn(armorId);
    const plate=shoulders?.plate||armor?.shoulder;
    if(plate){
      z.drawImage(plate,lean-12,-31-bob);
      z.save();z.scale(-1,1);z.drawImage(plate,-lean-12,-31-bob);z.restore()
    }
    if(armor)z.drawImage(armor.pin,lean-2,-26-bob);
    if(weapon>=0)arms.carry(z,weapon,lean,bob,t,phase,0,true);
    if(thorn)crown(z,lean,44+bob,t,.15*sin(phase),0);
    if(rookie)forelock(z,lean,46+bob,t,.22*sin(phase));
    if(shade)z.drawImage(rear,lean-11,-47-bob);
    else z.drawImage(rear,lean-10,(thorn?-44:rookie?-46:-41)-bob);
    finery(z,styleIndex,lean,(shade?47:thorn?44:rookie?46:41)+bob,items,1,true);
    if(styleIndex===2)for(let j=0;j<15;j++){
      const drift=round(j*.16*sin(phase-j*.12));
      z.drawImage(plait,0,j,6,1,lean+drift-3,j-30-bob,6,1)
    }
    z.restore()
  };
})();
