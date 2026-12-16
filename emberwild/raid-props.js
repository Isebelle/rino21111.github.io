'use strict';
// Small stage pieces for the long islands. The same silhouettes and colours
// identify provisions in the field and in the ship's manifest.
const raidProps=(()=>{
  const dark='#171125',iron='#302039',slate='#4f3950',stone='#87605e',pine='#215055',
    bark='#582e33',wood='#995039',rust='#cc6d36',sun='#ffab48',brass='#ffda78',
    linen='#fff5cf',blue='#57dec3',mint='#b0ffdb',leaf='#81ad53';
  const sides=[-1,1],cache=new Map(),motion=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  function plate(key,w,h,bake){
    let canvas=cache.get(key);
    if(!canvas){
      const p=sheet(w,h);p.translate(w/2,h-4);bake(p,randomSeed(27183));
      canvas=p.canvas;cache.set(key,canvas)
    }
    return canvas
  }
  function gem(z,x,y,r,c){
    poly(z,c,[x,y-r,x+r,y,x,y+r+1,x-r,y])
  }
  function flame(z,x,y,h,t){
    const lean=round(h*.18*sin(t*4.3)),l=round(h*.27);
    poly(z,'#ef4628',[x-l,y,x-l-1,y-h*.34,x-l*.6,y-h*.6,x-1,y-h*.35,
      x+lean,y-h,x+l,y-h*.36,x+l-1,y-h*.48,x+l,y,x,y+2]);
    poly(z,sun,[x-l+1,y,x-2,y-h*.44,x-1,y-h*.28,x+lean*.6,y-h*.7,x+l-1,y,x,y+2]);
    poly(z,linen,[x-2,y,x,y-h*.4,x+2,y,x,y+1])
  }
  // Pixel stamps are 16 by 16, with a dark keyline that survives bright skies.
  const stamps={
    wood:[
      '................',
      '.........ddd....',
      '.......ddccydd..',
      '.....ddryccwwd..',
      '...ddrrwwddwbd..',
      '..drywwddrydddd.',
      '..dwwddrywbcyyd.',
      '.dddrywwdcrwwbd.',
      'dcyddwddbrwbbd..',
      'dyrydbrcyddbd...',
      'drcwdcyrrddd....',
      '.dbbdyrwwd......',
      '..dddcwbbd......',
      '.....dbbd.......',
      '......dd........',
      '................'
    ],
    food:[
      '.....dd...dd....',
      '....dggd.dgld...',
      '....dpgddlgpd...',
      '...dddgbdgdd....',
      '..daaadbbdrrdd..',
      '.daqccaaraarard.',
      '.dacqqaaararrbd.',
      'daccaaaaarrrrbd.',
      'daaaaaaarrrrbbd.',
      'daaararrrrbbbbd.',
      '.darrrrbbbrbbd..',
      '.dbrrrbbrbbdd...',
      '..dbbbbbbbbd....',
      '...ddbbdbdd.....',
      '.....dd.d.......',
      '................'
    ],
    embers:[
      '.......dd.......',
      '.......dad...d..',
      '...d..dacad.....',
      '.....daccyd.....',
      '...ddaryyyad.d..',
      '...dacyycccad...',
      '..dacccyqcycad..',
      '..daccyqqycyrd..',
      '.dracyqqqqyyrd..',
      '.drrcyqqqycarrd.',
      '..drrcyyqcarbd..',
      '..dbraccyarrbd..',
      '...dbrrraarbd...',
      '....ddbrbbdd....',
      '......dddd......',
      '................'
    ]
  };
  const inks={d:dark,b:bark,w:wood,r:'#b23c30',a:'#ff6335',c:sun,y:brass,q:linen,g:leaf,p:pine,l:'#c8e969'};
  const apples={...inks,a:'#ec3943',b:'#722034',c:'#ff8863',r:'#c5263e'};
  function icon(z,kind){
    const stamp=stamps[kind],palette=kind==='food'?apples:inks;if(!stamp)return;
    for(let y=0;y<stamp.length;y++)for(let x=0;x<stamp[y].length;x++){
      const col=palette[stamp[y][x]];if(col)rect(z,col,x,y)
    }
  }
  function lantern(z,x,y,t,lit=true){
    rect(z,dark,x-4,y-5,9,12);rect(z,wood,x-3,y-5,7,10);
    rect(z,lit?sun:iron,x-2,y-3,5,7);
    if(lit)rect(z,linen,x-1,y-2,3,5);
    rect(z,dark,x-5,y-6,11,2);rect(z,lit?brass:rust,x-4,y-6,9);
    rect(z,dark,x-4,y+4,9,2);rect(z,lit?brass:wood,x-3,y+4,7);
    if(lit)glow(z,x,y,20,'#ff7826',.48+.1*sin(5*t+x),25)
  }
  function cable(z,x0,y0,x1,y1,depth){
    for(const s of [1,0]){
      let x=x0,y=y0;
      for(let j=1;j<=10;j++){
        const f=j/10,u=lerp(x0,x1,f),v=lerp(y0,y1,f)+depth*f*(1-f)*4;
        line(z,s?dark:rust,x,y+s,u,v+s);x=u;y=v
      }
    }
  }
  function mooring(z,x,y,f){
    const a=x+31,b=y-14;
    const endX=lerp(a,28,f),endY=lerp(b,215,f);
    cable(z,x-42,y-14,lerp(x-42,-61,f),lerp(y-14,204,f),11*f);
    cable(z,x+51,y-14,lerp(x+51,40,f),lerp(y-14,202,f),7*f);
    for(const post of [-61,40]){
      rect(z,dark,post-4,201,9,16);rect(z,wood,post-2,202,5,14);
      rect(z,sun,post-2,203,1,11);rect(z,iron,post-4,204,9,4);rect(z,brass,post-4,204,8);
      oval(z,dark,post,201,4,2);oval(z,rust,post,200,3,1)
    }
    line(z,dark,a-3,b,endX-4,endY-6,8);
    line(z,wood,a-2,b,endX-3,endY-5,6);
    for(let j=0;j<13*f;j++){
      const u=round(lerp(a,28,j/13)),v=round(lerp(b,215,j/13));
      rect(z,dark,u-7,v-2,18,5);rect(z,wood,u-6,v-1,16,3);rect(z,sun,u-6,v-1,16);
      rect(z,bark,u+5,v+1,4)
    }
    for(const q of [0,.5,1]){
      const u=round(lerp(a,endX,q))+7,v=round(lerp(b,endY,q));
      line(z,dark,u,v-15,u,v,3);line(z,rust,u,v-15,u,v);
      if(q) cable(z,u-(endX-a)/2,v-15-(endY-b)/2,u,v-15,2)
    }
  }
  // The left mooring uses the Sanctuary's ship. After a theft the crew
  // catches up above the castle and pays out a second boarding ramp.
  function ship(z,t,p,homeward){
    const x=round(-42+2*sin(t*.62)-164*(1-p)**2);
    const y=round(177+2*sin(t*1.1)-165*(1-p));
    if(homeward){z.translate(62,0);z.scale(-1,1)}
    // Once docked the ship only moves through 5 x 5 pixel positions.
    // Keep the ramp aligned with it without repainting every cable each tick.
    if(p===1){
      const rig=plate('ramp/'+x+'/'+y,140,84,c=>{
        c.translate(22,-220);mooring(c,x,y,1)
      });
      z.drawImage(rig,-92,140)
    }else if(p>.82)mooring(z,x,y,smooth(.82,1,p));
    const hull=plate('blimp',224,170,(c,r)=>{c.translate(0,-7);sanctuaryArt.airship(c,r)});
    z.drawImage(hull,x-112,y-159);
    glow(z,x,y-104,23,'#51ffff',.32+.12*sin(t*2));
    glow(z,x-21,y-30,39,'#ff8529',.46);
    for(const s of sides)glow(z,x+s*46,y-31,22,'#ff8b1e',.67);
    for(let i=0;i<3;i++){
      const theta=t*4.4+i*tau/3,u=x-61+3*cos(theta),v=y-11+15*sin(theta);
      line(z,iron,x-61,y-11,u,v,3);line(z,brass,x-61,y-11,u,v)
    }
    oval(z,rust,x-60,y-10,3);oval(z,linen,x-61,y-11,1)
  }
  function logs(z){
    for(let row=0;row<3;row++)for(let i=0;i<3-row;i++){
      const x=-10+row*4+i*9,y=-6-row*8;
      line(z,dark,x-4,y-5,x+6,y-11,9);
      line(z,wood,x-3,y-4,x+6,y-9,7);
      for(const j of [-3,0,2])line(z,j<0?sun:bark,x,y+j,x+9,y+j-5);
      for(const [r,c] of [[5,dark],[4,rust],[3,brass],[2,wood],[1,sun]])oval(z,c,x,y,r);
      rect(z,linen,x-2,y-2,2);rect(z,bark,x+1,y+2,2)
    }
    for(const x of [-19,18]){
      rect(z,dark,x-2,-13,5,12);rect(z,wood,x-1,-12,3,10);
      rect(z,sun,x-1,-12,2);rect(z,rust,x-1,-10,1,7)
    }
    cable(z,-19,-8,18,-8,4);cable(z,-19,-10,18,-10,4);
    for(let j=0;j<4;j++){
      const x=-12+j*2,y=-22+j*2;
      line(z,pine,x,y,x-7,y-5,2);line(z,leaf,x,y,x-5,y-4)
    }
  }
  function harvest(z){
    // A tied sheaf, a striped cloth liner and bruised apples.
    for(let i=-4;i<=4;i++){
      const x=i*3-8,y=-28+abs(i)*1.4+sin(i*7)*3;
      line(z,bark,-8+i,-6,x,y,3);line(z,sun,-8+i,-6,x,y);
      for(let j=0;j<4;j++){
        const u=x-j*i*.3,v=y+j*2;
        line(z,j%2?rust:sun,u-1,v,u+1,v-1,2);
        rect(z,brass,u,v-1)
      }
      rect(z,linen,x,y-1)
    }
    rect(z,dark,-17,-15,19,6);rect(z,pine,-16,-14,17,4);rect(z,blue,-16,-14,17);
    for(let j=0;j<6;j++){
      const x=-2+7*(j%3)+floor(j/3)*3,y=-16+floor(j/3)*4+sin(j)*2;
      oval(z,dark,x,y,5,4);oval(z,'#993133',x,y,4,3);
      oval(z,'#ee4930',x-1,y-1,3,2);rect(z,'#ffd092',x-2,y-2,2);
      line(z,pine,x,y-3,x+2,y-6,2);rect(z,leaf,x+1,y-5,3)
    }
    rect(z,dark,-8,-14,29,14);rect(z,wood,-7,-13,27,12);
    for(let j=0;j<3;j++){
      rect(z,bark,-7,-10+j*4,27);
      for(let i=0;i<4;i++)rect(z,rust,-6+6*i+j%2*2,-12+j*4,4,2)
    }
    for(const x of [-8,17]){
      rect(z,iron,x,-14,4,13);rect(z,stone,x,-13,2,12);rect(z,brass,x,-12)
    }
    rect(z,sun,-8,-14,29);rect(z,blue,-4,-13,7,2);
    poly(z,pine,[-4,-12,3,-12,3,-8,-1,-5,-5,-9]);line(z,mint,-4,-12,-2,-8)
  }
  function store(z,kind,t){
    oval(z,'#150c24b0',0,0,23,3);
    const image=plate(kind,52,42,kind==='food'?harvest:logs);
    z.drawImage(image,-26,-38);
    const y=-39+round(sin(t*2)*2),lit=kind==='wood'?brass:mint;
    glow(z,0,-13,26,kind==='wood'?'#ff812b':'#97bb42',.24);
    glow(z,0,y,15,lit,.36);
    gem(z,0,y,5,dark);gem(z,0,y,4,lit);gem(z,0,y,2,pine);
    speck(z,-5,y-3,1,linen)
  }
  function altar(z,r){
    // The concentric brass halo is carried on two legs of blackened basalt.
    for(const s of sides){
      const x=19*s;
      poly(z,dark,[x-5,0,x-6,-29,x+s*11,-47,x+s*8,-22,x+5,0]);
      line(z,slate,x-1,-5,x+s*3,-32,3);line(z,rust,x,-8,x+s*7,-37);
      for(let k=0;k<6;k++){
        const u=s*(16+3*k),v=-24-3*k;
        poly(z,dark,[u-s*7,v-1,u+s*4,v-8,u+s,v+4,u-s*6,v+5]);
        line(z,stone,u-s*6,v,u+s*3,v-5,2);line(z,brass,u-s*6,v-1,u+s*3,v-6)
      }
    }
    for(let j=0;j<3;j++){
      const w=14+6*j,y=-19+j*7;
      rect(z,dark,-w,y,w*2+1,8);
      for(let x=1-w;x<w-2;x+=5)rect(z,r()<.5?iron:slate,x,y+2,4,4);
      rect(z,stone,-w,y+1,w*2+1);rect(z,rust,2-w,y+1,w*2-4)
    }
    for(const [w,h,c] of [[28,5,dark],[25,4,bark],[21,3,rust],[17,2,dark]])oval(z,c,0,-24,w,h);
    for(let j=-2;j<=2;j++)gem(z,j*7,-17,3,wood);
    for(let i=-16;i<=16;i+=2)rect(z,stone,i,-25,r(2,4),r(1,3))
  }
  function haloRing(z,angle,locked){
    for(let j=0;j<16;j++){
      for(let k=0;k<10;k++){
        const a=angle+tau*(j+k/11)/16,u=27*cos(a),v=27*sin(a);
        rect(z,iron,u-1,v-1,3,3);rect(z,j%2?brass:rust,u,v)
      }
    }
    for(let j=0;j<8;j++){
      const a=angle+j*PI/4,x=round(27*cos(a)),y=round(27*sin(a));
      gem(z,x,y,4,dark);gem(z,x,y,3,locked?slate:brass);gem(z,x,y,1,locked?mint:linen)
    }
  }
  function chains(z){
    z.translate(0,-30);
    for(let x=-32;x<=32;x+=4){
      const y=16-abs(x)*.82;
      oval(z,dark,x,y,4,3);oval(z,'#8594a0',x,y,3,2);oval(z,iron,x,y,2,1)
    }
    rect(z,iron,-6,9,13,9);rect(z,mint,-4,10,9,7);rect(z,iron,-2,12,5,5);
    rect(z,dark,-8,15,17,12);rect(z,'#32586b',-6,16,13,9);rect(z,blue,-6,16,13,2);
    gem(z,0,21,3,mint);rect(z,slate,0,21,1,4);
  }
  const rings=[false,true].map(locked=>rotatingSprite(33,8,32,(z,angle)=>haloRing(z,angle,locked)));
  function halo(z,t,locked){
    // One eighth of a turn repeats exactly. Keep the lock separate from
    // the ring so the moving gems never drag the chain along with them.
    rings[locked?1:0](z,0,0,t*.29);
    if(!locked)return;
    z.drawImage(plate('chains',76,54,chains),-38,-20);
    glow(z,0,20,21,'#59d8ff',.45)
  }
  // Small traces of the people keeping the fire alive. These remain in
  // the scene after the choice, even when the sky goes dark.
  function keepsake(z,index){
    oval(z,'#0b081562',-45,-2,15,3);
    if(index===0){
      // A child's blue coat hanging up to dry.
      rect(z,dark,-58,-33,4,32);rect(z,wood,-57,-31,2,30);
      rect(z,rust,-57,-31,1,25);
      cable(z,-57,-30,-27,-25,2);
      for(let i=0;i<3;i++){
        rect(z,i===1?rust:brass,-55+4*i,-29+i,2,5+i);rect(z,linen,-55+4*i,-29+i,1,2)
      }
      poly(z,dark,[-46,-22,-40,-26,-33,-23,-30,-14,-33,-12,-34,-14,-33,-7,
        -46,-7,-45,-15,-47,-12,-51,-14]);
      poly(z,pine,[-48,-15,-45,-22,-40,-25,-34,-22,-32,-15,-34,-14,-36,-19,
        -35,-9,-44,-9,-43,-19,-46,-14]);
      line(z,blue,-45,-22,-48,-16);line(z,blue,-45,-22,-39,-24);
      rect(z,mint,-48,-15,3);rect(z,mint,-34,-15,3);rect(z,mint,-44,-10,9);
      rect(z,brass,-41,-24,4);rect(z,brass,-40,-20);rect(z,brass,-40,-17)
    }else if(index===1){
      // Open ration book on a weathered stool.
      for(const x of [-55,-39]){
        rect(z,dark,x,-13,5,12);rect(z,wood,x+1,-11,2,9)
      }
      rect(z,dark,-58,-15,26,5);rect(z,rust,-58,-14,25);
      for(const side of sides){
        const edge=-45+side*10;
        poly(z,bark,[-45,-15,edge,-17,edge,-26,-45,-23]);
        poly(z,brass,[-45,-16,edge,-18,edge,-25,-45,-23]);
        line(z,linen,-45,-23,edge,-25);
        for(let j=0;j<2;j++)line(z,wood,-45+side*2,-21+2*j,edge-side*2,-22+2*j)
      }
      rect(z,iron,-45,-22,1,7)
    }else{
      for(let i=0;i<6;i++){
        const x=-59+i*5,y=-9-round(10*sin(i*.55));
        line(z,dark,x,-6,x+3,y,4);
        line(z,'#852941',x+1,-5,x+4,y+1,2);
        line(z,'#ef7a82',x+2,-10,x+4,y+1);
        gem(z,x+4,y,2,'#ffc3a3')
      }
      for(let j=0;j<2;j++){
        const y=-5-j*3;
        cable(z,-62,y,-25,y-8,6)
      }
    }
  }
  function crystal(z){
    z.translate(0,-22);
    poly(z,bark,[0,-22,13,-5,10,9,0,21,-11,8,-13,-5]);
    poly(z,'#dc3232',[0,-20,12,-5,9,8,0,18,-10,7,-12,-5]);
    poly(z,'#ff8142',[0,-19,11,-5,0,-1,-11,-5]);
    poly(z,'#ff492e',[-11,-5,0,-1,0,17,-9,7]);
    poly(z,'#ffe282',[0,-18,6,-5,0,8,-6,-5]);
    poly(z,linen,[0,-12,4,-4,0,5,-4,-4]);
    line(z,brass,-11,-5,0,-19);line(z,linen,0,-19,10,-5);
    line(z,sun,-9,6,0,17);line(z,brass,0,17,9,7)
  }
  function heart(z,t,locked,age,r){
    const spent=age>=0,life=spent?1-smooth(0,.72,age):1;
    oval(z,'#0e0924c0',0,-1,39,4);
    z.drawImage(plate('token'+r.index,144,48,c=>keepsake(c,r.index)),-72,-44);
    z.drawImage(plate('altar',88,64,altar),-44,-60);
    if(life>0){
      z.save();z.globalAlpha=life;
      const f=sin(t*5.2)*.5+.5;
      glow(z,0,-56,86,'#fd421a',.6+.1*f);
      glow(z,0,-25,52,'#ff5d0e',.82,15);
      for(let i=-2;i<=2;i++){
        flame(z,i*6,-26,10+sin(t*6+i*4)*3-abs(i),t+i);
        gem(z,i*7,-17,2,brass)
      }
      z.translate(0,-57);
      halo(z,t,locked);
      z.translate(0,round(2*sin(t*2)));
      z.drawImage(plate('crystal',32,50,crystal),-16,-24);
      glow(z,0,-4,32,'#ff6b1d',.75+.2*f);
      speck(z,0,-4,4,linen);
      for(let j=0;j<22;j++){
        const a=(t*.32+j*.35)%1,x=round(23*sin(j*4+t*.87)),y=round(34-a*82);
        rect(z,j%2?brass:linen,x,y,1,1+(j%2));
        if(j%4===0)glow(z,x,y,6,'#ff7e16',sin(a*PI)*.55)
      }
      z.restore()
    }
    if(spent){
      const fade=smooth(3,.2,age);
      for(let i=0;i<16;i++){
        const a=PI*i/8+t*.4,h=clamp(age/1.35);
        const x=round((18+25*h)*cos(a)),y=round(-57+(17+27*h)*sin(a)+110*h*h);
        if(y>-3||age>1.4)continue;
        gem(z,x,y,3,slate);gem(z,x,y,2,rust);rect(z,brass,x,y-1)
      }
      glow(z,0,-47,95,'#ffeea6',smooth(.5,0,age)*.82);
      for(let j=0;j<17;j++){
        const u=(t*(.21+j%3*.2)+j*.37)%1,x=round(sin(t+j*3)*(9+7*u)),y=round(-26-40*u);
        if(j<6)oval(z,'#75657a58',x,y,2+4*u,2+3*u);
        if(j%4===0||fade>0)rect(z,j%2?rust:sun,x,y,1,2)
      }
      glow(z,0,-26,31,'#f24623',.2+fade*.56,11)
      if(r.extinguished===false){
        // Leave a small, living spark in the cradle if only a tithe was taken.
        const y=-41+round(1.8*sin(t*2));
        for(let i=-1;i<=1;i++)flame(z,i*5,-26,8+2*sin(t*4+i*3),t+i);
        gem(z,0,y,9,bark);gem(z,0,y,7,sun);gem(z,0,y,4,brass);gem(z,0,y,2,linen);
        glow(z,0,y,36,'#ff7b21',.68+.18*sin(t*3));
        speck(z,0,y,3,linen)
      }
    }
  }
  // The people who kept their fire fly the same seal the keeper took home.
  // The pennant stays up when provisions run out, but its lamps go dark.
  function alliedPost(z,site,lit,time){
    const trim=lit?brass:stone;
    rect(z,dark,-3,-84,7,84);rect(z,wood,-1,-83,3,83);rect(z,rust,-1,-82,1,82);
    rect(z,dark,-17,-79,35,6);rect(z,trim,-16,-78,33,2);
    for(let i=0;i<26;i++){
      const seam=i===1||i===24,cut=round(7*(1-abs(i-12.5)/12.5));
      rect(z,i===0||i===25?dark:seam?trim:lit?pine:slate,i-13,-75,1,42-cut+round(2*sin(time*3+i*.22)))
    }
    z.drawImage(seaArt.portrait(site),-11,-72);
    gem(z,0,-82,5,dark);gem(z,0,-82,3,trim);
    if(lit)for(const s of sides){
      const x=17*s;
      rect(z,dark,x-2,-76,5,11);rect(z,sun,x-1,-73,3,6);
      rect(z,linen,x,-72,1,4);glow(z,x,-70,13,sun,.5+.1*sin(time*4+s))
    }
  }
  // The same hand-stitched star flies from the sailcloth shelter and relay.
  // Fold the cloth up the halyard before letting the tails catch the wind.
  function keeperFlag(z,x,y,t,f=1){
    for(let i=0;i<32*f;i++){
      const top=y+round(sin(i*.24-4*t)*i*.09),cut=Math.max(0,i-24);
      for(const side of sides){
        const edge=side<0?top:top+17;
        rect(z,dark,x+i,side<0?edge:edge-8+cut,1,9-cut);
        rect(z,i===2||i===3?brass:i<2?dark:i<19?pine:'#29746d',x+i,side<0?edge+1:edge-8+cut,1,8-cut);
        if(i>3)rect(z,side<0?blue:'#143238',x+i,edge+side*-1)
      }
      const dist=abs(i-13);
      if(dist<7){
        const h=dist<3?6-dist*2:1;
        rect(z,brass,x+i,top+9-h,1,h*2+1);
        if(dist<2)rect(z,linen,x+i,top+8,1,3)
      }
    }
  }
  function shelter(z){
    oval(z,'#1c0e2288',0,0,38,3);
    for(const s of sides){
      line(z,dark,7,-44,37*s,-3,2);line(z,'#cd8750',7,-44,37*s,-3);
      rect(z,dark,37*s-1,-7,4,8);rect(z,sun,37*s,-6,2,3)
    }
    rect(z,dark,6,-77,5,77);rect(z,rust,7,-76,2,76);gem(z,8,-76,4,dark);gem(z,8,-76,2,brass);
    // A broad folded back panel and a slit of firelight in the open fly.
    poly(z,dark,[-34,-2,-16,-44,11,-46,34,-1,24,1,-30,1]);
    poly(z,'#b65d39',[-32,-5,-15,-42,8,-44,-11,-4]);
    poly(z,'#ec9f52',[-27,-18,-15,-42,8,-44,-4,-19,-18,-6,-12,-22]);
    poly(z,brass,[-16,-40,6,-44,-12,-37,-24,-22]);
    for(const x of [-29,-21,-15])line(z,'#964331',x,-7,x+10,-30);
    poly(z,pine,[-32,-6,-30,-10,-8,-9,-10,-4,-32,-2]);line(z,blue,-30,-10,-9,-9);
    poly(z,bark,[-10,-2,9,-44,31,-2]);
    poly(z,iron,[-8,-2,9,-40,27,-2]);poly(z,dark,[0,-1,11,-35,23,-1]);
    for(const s of sides){
      const x=9+21*s;
      poly(z,s<0?brass:'#f6bf70',[9,-44,x,-2,x-6*s,-4,9+8*s,-19]);
      line(z,linen,9,-44,x,-4);line(z,bark,9+7*s,-20,9+12*s,-18,2);
      rect(z,brass,9+10*s,-19,2,3)
    }
    rect(z,dark,4,-46,11,4);rect(z,brass,5,-46,8,1);
    // A slatted crate, spare cork float and rolled blanket by the door.
    rect(z,dark,-30,-15,18,16);rect(z,wood,-29,-14,16,13);
    for(const y of [-14,-4]){rect(z,bark,-29,y,16,3);rect(z,sun,-29,y,16)}
    line(z,bark,-27,-4,-17,-12,2);line(z,rust,-27,-5,-17,-13);
    rect(z,dark,-27,-21,14,7);rect(z,pine,-26,-20,12,5);rect(z,blue,-25,-20,10);
    for(const x of [-24,-18])rect(z,brass,x,-20,2,5)
  }
  function dockhand(z,t,fireY){
    const bob=round(.6*sin(t*2));
    oval(z,'#1c0e2288',0,0,10,2);
    rect(z,dark,-8,-13,16,13);rect(z,wood,-7,-12,14,10);
    for(const y of [-11,-4])rect(z,iron,-7,y,14,2);
    // Sitting astride a barrel, turning the fish over the coals.
    rect(z,dark,-9,-12,12,6);rect(z,dark,-11,-9,5,9);rect(z,slate,-8,-10,9,3);
    rect(z,rust,-11,-4,4,2);
    z.save();z.translate(0,bob);
    rect(z,dark,-5,-20,12,10);rect(z,pine,-4,-19,10,8);
    rect(z,blue,4,-18,2,6);rect(z,brass,-5,-18,9,2);
    rect(z,dark,-6,-28,13,11);rect(z,'#bc6545',-5,-26,8,8);
    rect(z,'#ffb96c',-6,-23,6,4);rect(z,dark,-4,-23,2,2);
    rect(z,dark,-8,-27,16,3);rect(z,dark,-5,-30,11,4);
    rect(z,'#d54f37',-4,-29,9,4);rect(z,sun,-7,-26,13);
    const tip=fireY-21-bob;
    line(z,bark,-43,tip,-4,-12,2);line(z,brass,-43,tip,-4,-12);
    oval(z,dark,-41,tip+1,3,2);oval(z,'#ed8342',-41,tip+1,2,1);
    rect(z,dark,-9,-16,9,5);rect(z,pine,-5,-15,6,3);rect(z,sun,-8,-15,3,3);
    z.restore()
  }
  function cookFire(z,t){
    oval(z,dark,0,-2,11,3);
    for(const i of [-8,-3,3,8]){oval(z,slate,i,-2,2,2);rect(z,stone,i-1,-4,3)}
    rect(z,'#ce4120',-6,-5,13,3);
    flame(z,0,-6,11+2*sin(6*t),t);
    glow(z,0,-10,31,'#ff792d',.53+.07*sin(5*t));
    for(let i=0;i<5;i++){
      const f=(t*.6+i*.2)%1;
      rect(z,f>.62?rust:brass,round(3*sin(7*f+i)+6*f),-12-f*26,1,2)
    }
  }
  function westCamp(z,g,x,cam,t){
    const at=offset=>typeof terrain==='undefined'?0:round(terrain.at(g,x+offset));
    const tent=at(0),post=at(71);
    z.save();z.translate(x-cam,218-tent);
    if(tent&&typeof townProps!=='undefined')townProps.footing(z,g,x,tent,34);
    z.drawImage(plate('sailcloth',82,86,shelter),-41,-82);
    keeperFlag(z,10,-73,t);lantern(z,10,-24,t);
    // Rack follows the grade between the tent ridge and the cook's post.
    const top=tent-post-49;
    rect(z,dark,69,top,5,50);rect(z,wood,70,top+1,3,48);rect(z,sun,70,top+1,1,40);
    cable(z,10,-47,71,top+3,7);
    for(const i of [30,39,48,57]){
      const f=(i-10)/61,y=round(lerp(-47,top+3,f)+28*f*(1-f));
      rect(z,brass,i,y-1,1,5);
      const u=i+round(sin(3*t+i)*1.2);
      poly(z,dark,[i-3,y+2,i+3,y+2,i,y+6,u+3,y+9,u+1,y+14,u-2,y+14,u-3,y+9,i,y+6]);
      oval(z,i%2?stone:pine,u,y+10,2,3);rect(z,i%2?brass:blue,u-1,y+8,1,4)
    }
    const cook=at(82),fire=at(41);
    z.translate(82,tent-cook);dockhand(z,t,cook-fire);
    z.translate(-41,cook-fire);cookFire(z,t);
    z.restore()
  }
  function relayTimbers(z){
    oval(z,'#1c0e2288',0,0,36,3);
    // Braced, tapered post. The return cable passes over a pulley to the
    // left drum. A second counterweight tracks the flag on the right.
    for(const s of sides){
      const x=28*s;
      line(z,dark,-4,-49,x-4,-9,9);line(z,wood,-2,-47,x-2,-8,5);
      line(z,rust,-2,-47,x-2,-8);
      rect(z,dark,x-5,-12,11,11);rect(z,slate,x-4,-11,9,9);
      rect(z,stone,x-4,-11,9,2);rect(z,brass,x-1,-8,2,2)
    }
    poly(z,dark,[-7,-1,-4,-104,5,-104,8,-1]);
    poly(z,bark,[-5,-2,-3,-103,4,-103,6,-2]);
    poly(z,wood,[-4,-2,-3,-103,2,-103,1,-2]);
    line(z,sun,-3,-98,-5,-5);line(z,rust,1,-90,2,-8);
    for(const y of [-94,-60,-42,-12]){
      rect(z,dark,-7,y,15,7);rect(z,slate,-6,y+1,13,5);
      rect(z,stone,-6,y+1,13);rect(z,sun,-5,y+2,3,2);rect(z,rust,4,y+2,2,2)
    }
    for(const s of sides){
      line(z,dark,0,-67,s*19,-88,5);line(z,wood,1,-67,s*19+1,-87,3);
      line(z,rust,1,-67,s*19+1,-87);
      const x=s*20;
      line(z,dark,x,-87,x,-20,2);line(z,stone,x,-87,x,-20)
    }
    rect(z,dark,-26,-93,53,7);rect(z,wood,-25,-92,51,4);rect(z,sun,-25,-92,51);
    for(const x of [-20,20]){
      oval(z,dark,x,-90,5);oval(z,rust,x,-90,4);oval(z,bark,x,-90,3);oval(z,brass,x,-90,1)
    }
    // Lantern house, glazed in the same sea-green as the cable drum.
    rect(z,dark,-10,-119,21,21);rect(z,pine,-8,-117,17,15);
    for(const s of sides)rect(z,stone,s*8,-116,2,14);
    poly(z,dark,[-14,-117,-14,-121,-2,-128,2,-128,15,-121,15,-117]);
    poly(z,pine,[-11,-120,0,-127,11,-120]);line(z,blue,-10,-121,0,-126);
    rect(z,rust,-12,-120,25,1);
    rect(z,dark,-14,-102,29,5);rect(z,rust,-13,-101,27,2);rect(z,brass,-12,-101,12);
    gem(z,0,-128,4,dark);gem(z,0,-128,2,brass);
    rect(z,dark,-34,-6,69,7);rect(z,wood,-33,-5,67,4);rect(z,rust,-32,-5,65);
    for(const x of [-31,-6,8,30])rect(z,brass,x,-4,2,2);
    // A coil of hawser wrapped around a heavy cast wheel.
    oval(z,dark,-13,-20,15);
    for(let i=0;i<6;i++){
      rect(z,bark,-14+2*i,-33,3,27);rect(z,rust,-14+2*i,-32,1,25)
    }
    for(const [r,c] of [[16,dark],[14,pine],[13,stone],[11,dark],[10,iron]])
      oval(z,c,-20,-20,r)
  }
  function relay(z,e,t,age,still){
    const raised=e.raised||e.stage>=2;
    const elapsed=still||!Number.isFinite(e.raisedAt)?10:Math.max(0,age-e.raisedAt);
    const lift=raised?smooth(0,.55,elapsed):0,lit=lift>.85;
    z.drawImage(plate('relay',82,140,relayTimbers),-41,-136);
    const trim=lit||e.ready?brass:'#78b7ba';
    for(let i=0;i<8;i++){
      const a=i*PI/4+lift*tau,dx=cos(a),dy=sin(a);
      line(z,slate,-21,-21,-21+11*dx,-21+11*dy,3);
      line(z,trim,-20,-20,-20+12*dx,-20+12*dy);
      if(i%2===0){
        const x=-20+17*dx,y=-20+17*dy;
        line(z,dark,-21+13*dx,-21+13*dy,x-1,y-1,3);oval(z,rust,x,y,1)
      }
    }
    oval(z,dark,-20,-20,6);oval(z,pine,-20,-20,5);gem(z,-20,-20,4,trim);
    if(e.ready&&!raised){
      glow(z,-20,-20,36,'#ff8c29',.65+.17*sin(t*4));
      speck(z,-20,-20,3,linen)
    }
    const flagY=round(-34-50*lift),weight=-71+47*lift;
    rect(z,dark,15,weight,11,14);rect(z,slate,16,weight+1,9,11);
    for(const y of [weight+2,weight+9])rect(z,trim,16,y,9,2);
    rect(z,dark,5,flagY-2,6,23);rect(z,rust,6,flagY-1,4,21);
    keeperFlag(z,9,flagY,t,.16+.84*smooth(.25,1,lift));
    lantern(z,-20,-51,t,!!e.ready||raised);
    if(lit){
      rect(z,'#e85a2c',-7,-116,15,14);flame(z,0,-104,13+sin(6*t),t);
      glow(z,0,-109,52,'#ff8c24',.75+.1*sin(5*t));speck(z,0,-110,4,linen);
      const f=clamp((elapsed-.4)/.96);
      if(f<1){
        glow(z,0,-109,73,'#ffdf7e',1-f);
        for(let i=0;i<18;i++){
          const a=tau*i/18,r=(27+i%4*9)*f;
          speck(z,cos(a)*r,-109+sin(a)*r-11*f,round(3*(1-f)),i%2?brass:mint)
        }
      }
    }else{
      gem(z,0,-109,7,dark);gem(z,0,-109,5,'#3b777d');gem(z,0,-109,2,trim);
      if(e.ready)glow(z,0,-109,22,sun,.35+.14*sin(t*4))
    }
  }
  // Berth inland behind standards and ladders. The four middle shores
  // have room on the east side, the other two have a ladder there.
  function forwardShip(z,cam,w,t,g){
    const r=g.drop?.raid,e=r?.town?.expedition;
    if(!e?.forward||r.drained||r.defense||r.town.lane!=='street'||!Number.isFinite(e.mast))return false;
    const dir=r.site>=2&&r.site<=5?-1:1,dock=e.mast-dir*80;
    if(abs(dock-cam)>=w/2+169)return true;
    // Ground the foot of the gangway, then extend each mooring post
    // independently to meet the bank underneath it.
    const at=x=>typeof terrain==='undefined'?0:round(terrain.at(g,dock+x*dir)),rise=at(28);
    z.save();z.translate(dock-cam,-rise);
    if(dir<0)z.scale(-1,1);
    for(const x of [-61,40]){
      const depth=rise-at(x);
      if(depth>0){
        rect(z,dark,x-4,216,9,depth+3);rect(z,bark,x-3,216,7,depth+2);
        rect(z,wood,x-3,216,2,depth+2);rect(z,iron,x-4,214+depth,9,3)
      }
    }
    ship(z,motion?.matches?1.55:t,1,false);z.restore();
    return true
  }
  const times=new WeakMap();
  function draw(z,cam,w,t,g,sites=[],forward=forwardShip(z,cam,w,t,g)){
    const d=g.drop,r=d?.raid;if(!r||r.defense)return;
    const still=motion?.matches,clock=still?1.55:t;
    const near=(x,size)=>abs(x-cam)<w/2+size;
    const landing=r.town?.landing??-2315;
    if(!r.town||r.town.lane==='street'){
      const e=r.town?.expedition,mast=e?.mast,camp=e?.stage>=1;
      if(!forward&&!r.drained&&near(landing,169)){
        z.save();z.translate(landing-cam,0);ship(z,clock,1,false);z.restore()
      }
      if(camp&&near(landing+76,96))westCamp(z,g,landing+76,cam,clock);
      const bit=1<<r.site;
      if(!r.drained&&near(landing,camp?205:169)&&(g.realm?.links&g.realm?.keepsakes&bit)){
        const x=landing+(camp?183:90),rise=typeof terrain==='undefined'?0:round(terrain.at(g,x));
        z.save();z.translate(x-cam,218-rise);
        alliedPost(z,r.site,!(g.realm.starved&bit),clock);z.restore()
      }
      if(camp&&Number.isFinite(mast)&&near(mast,74)){
        const rise=typeof terrain==='undefined'?0:round(terrain.at(g,mast));
        z.save();z.translate(mast-cam,218-rise);
        if(rise&&typeof townProps!=='undefined')townProps.footing(z,g,mast,rise,34);
        relay(z,e,clock,d.age??t,still);z.restore()
      }
    }
    for(const p of sites){
      const {kind,x,y=0}=p;
      if(!near(x,kind==='heartfire'?96:36)||(kind!=='heartfire'&&kind!=='wood'&&kind!=='food'))continue;
      const rise=!y&&typeof terrain!=='undefined'?round(terrain.at(g,x)):0;
      z.save();z.translate(x-cam,218-y-rise);
      if(rise&&typeof townProps!=='undefined')townProps.footing(z,g,x,rise,21);
      if(kind==='heartfire'){if(!r.drained)heart(z,clock,p.locked,-1,r)}
      else store(z,kind,clock+x*.142);
      z.restore()
    }
    if(!r.drained)return;
    const time=d.age??t;
    if(!times.has(r))times.set(r,time);
    const age=still?10:Math.max(0,time-(r.drainedAt??times.get(r)));
    if(near(2240,280)){
      z.save();z.translate(2240-cam,0);ship(z,clock,smooth(.6,2.43,age),true);z.restore();
      z.save();z.translate(2240-cam,218);heart(z,clock,false,age,r);z.restore()
    }
    if(near(landing,54)&&sites.some(p=>p.kind==='exit'&&p.x===landing)){
      z.save();z.translate(landing-cam,218);rect(z,dark,-2,-52,5,52);rect(z,rust,-1,-52,2,52);
      line(z,dark,-12,-47,12,-47,3);line(z,sun,-12,-47,12,-47);
      for(let j=0;j<18;j++)rect(z,j%3?pine:blue,j-9,-45,1,15+3*sin(clock*2+j*.5));
      gem(z,0,-37,5,brass);glow(z,0,-37,22,'#ff8c24',.4);
      z.restore()
    }
  }
  function rampart(z,r,n){
    // A passable stockade, then a shuttered watch gallery, then a stone
    // gatehouse. The opening stays clear behind the keeper's silhouette.
    for(const side of sides){
      for(let i=0;i<3;i++){
        const x=side*(19+i*7),h=38-5*i+r(2,8);
        rect(z,dark,x-4,-h,9,h);rect(z,wood,x-3,-h,6,h-1);
        line(z,bark,x+2,-2,x+2,-h);line(z,rust,x-3,-2,x-3,-h);
        poly(z,dark,[x-4,-h,x,-h-8,x+5,-h+1]);
        poly(z,sun,[x-3,-h,x,-h-5,x+3,-h]);
        for(let j=0;j<5;j++)rect(z,j%2?bark:rust,x+r(-2,2),-r(6,h-2),1,r(2,6))
      }
      for(const y of [-9,-26]){
        const x=side<0?-40:14;
        rect(z,dark,x,y,27,7);rect(z,slate,x+1,y+1,25,4);
        rect(z,stone,x+1,y+1,24);
        for(let k=0;k<3;k++)rect(z,brass,x+4+8*k,y+2,2,2)
      }
    }
    if(n<2)return;
    for(const s of sides){
      const x=s*21;
      rect(z,dark,x-5,-59,11,59);rect(z,bark,x-4,-57,8,56);
      rect(z,rust,x-2,-57,1,56);rect(z,wood,x+2,-57,2,53);
      line(z,dark,x-2,-31,4*s-2,-46,5);line(z,rust,x,-30,4*s,-46)
    }
    rect(z,dark,-33,-62,67,19);rect(z,wood,-32,-61,65,15);
    for(let j=-3;j<=3;j++){
      const x=9*j;
      rect(z,bark,x-4,-60,9,13);rect(z,dark,x-3,-57,6,8);
      rect(z,rust,x-3,-49,6,1);rect(z,wood,x+3,-60,2,14)
    }
    rect(z,sun,-32,-46,65);rect(z,dark,-38,-65,77,6);rect(z,wood,-36,-64,73,3);rect(z,brass,-35,-64,71);
    for(const s of sides)for(let j=0;j<3;j++){
      const x=s*(24+j*4);rect(z,dark,x-1,-75+j*3,4,12-j*3);
      rect(z,rust,x-1,-74+j*3,2,9-j*3)
    }
    if(n<3)return;
    for(const s of sides){
      const x=s*24;
      rect(z,dark,x-8,-67,17,67);
      for(let j=0;j<10;j++){
        const y=-6-6*j;
        rect(z,j%3===0?slate:iron,x-7,y,15,5);
        rect(z,stone,x-7,y,15);rect(z,slate,x-7,y+2,2,3);
        rect(z,dark,x+(j%2?3:-3),y,1,5)
      }
      for(const y of [-9,-49,-67]){
        rect(z,dark,x-9,y,19,6);rect(z,slate,x-8,y+1,17,3);
        rect(z,rust,x-8,y+1,17);rect(z,brass,x-8,y+1,5)
      }
      rect(z,bark,x-6,-40,13,20);
      poly(z,dark,[x-7,-31,x,-42,x+7,-31,x,-20]);
      gem(z,x,-31,6,brass);gem(z,x,-31,4,pine);gem(z,x,-31,2,blue)
    }
    rect(z,dark,-34,-73,69,12);rect(z,slate,-32,-71,65,10);
    for(let j=-3;j<=3;j++){
      const x=j*10;
      rect(z,dark,x-5,-80,10,12);rect(z,slate,x-4,-79,8,10);
      rect(z,stone,x-4,-79,8,2);rect(z,rust,x-3,-79,5)
    }
    rect(z,iron,-36,-67,73,5);rect(z,brass,-35,-66,71);
    poly(z,dark,[-31,-71,-8,-91,0,-101,8,-91,31,-71]);
    poly(z,pine,[-26,-73,-7,-90,0,-97,7,-90,26,-73]);
    for(let j=-3;j<=3;j++)line(z,'#377274',j*2,-87,j*7,-74);
    line(z,brass,-26,-73,0,-97);line(z,brass,0,-97,26,-73);
    rect(z,dark,-14,-78,29,6);rect(z,rust,-13,-78,27);rect(z,brass,-13,-76,27);
    gem(z,0,-79,10,dark);gem(z,0,-79,8,brass);gem(z,0,-79,6,iron);
    gem(z,0,-79,4,blue);gem(z,0,-79,2,linen)
  }
  function home(z,cam,w,t,g,underAttack=false){
    const r=g.realm;if(!r)return;
    const n=clamp(floor(r.wall||0),0,3),low=r.embers<8;
    if(!n&&!low&&!underAttack)return;
    const time=motion?.matches?1.25:t;
    if(underAttack||low){
      rect(z,underAttack?'#400c2639':'#1a143b37',-w/2,-120,w,441);
      const rate=underAttack?14:6;
      for(let j=0;j<Math.ceil(w/rate);j++){
        const x=round((8*w+j*3137+time*21-cam*.46)%w-w*.5),y=223-(j*139+time*(23+j%12))%220;
        const c=underAttack?j%4?sun:linen:j%3?rust:brass;
        rect(z,c,x,y,1,j%4?1:2);
        if(j%4===0)glow(z,x,y,7,'#ff5023',.45)
      }
      if(underAttack){
        glow(z,-w/2,199,120,'#f4371a',.56+.08*sin(time*3),152);
        glow(z,w/2,187,145,'#f4371a',.51+.1*sin(time*5),167)
      }
    }
    if(abs(755-cam)>w/2+85)return;
    z.save();z.translate(755-cam,215);
    if(n>0){
      z.drawImage(plate('wall'+n,90,113,(c,rng)=>rampart(c,rng,n)),-45,-109);
      const top=n===1?-45:n===2?-68:-102;
      const pole=n===1?20:0;
      rect(z,dark,pole-1,top-23,3,25);rect(z,brass,pole-1,top-23,1,25);
      gem(z,pole,top-24,3,dark);gem(z,pole,top-24,2,sun);
      for(let j=0;j<27;j++){
        const y=top-21+round(sin(j*.32-time*3)*1.6);
        const h=j<19?12:12-j+19;
        rect(z,j%12<6?pine:'#1d424f',pole+j+2,y,1,h);
        rect(z,j%12<6?blue:'#277179',pole+j+2,y);
        if(j>3&&j<12)rect(z,brass,pole+j+2,y+1+abs(j-8),1,10-abs(j-8)*2)
      }
      for(const s of sides){
        const u=n===1?s*17:s*16,y=n===1?-29:-48;
        lantern(z,u,y,time,!low);
        if(n===3)glow(z,s*24,-31,14,'#6ae1d1',low?.1:.45)
      }
      if(n===3)glow(z,0,-79,26,'#53dacf',low?.12:.49)
    }
    if(underAttack||low){
      const x=52;
      rect(z,dark,x-2,-27,5,27);rect(z,wood,x-1,-24,2,21);
      poly(z,dark,[x-10,-29,x+10,-29,x+4,-20,x-4,-20]);
      rect(z,rust,x-9,-28,18);
      flame(z,x,-29,(low?7:18)+3*sin(time*6),time);
      glow(z,x,-32,low?18:42,'#ff4d12',low?.36:.69+.12*sin(4*time));
      for(let j=0;j<10;j++){
        const u=(j*.27+time*.54)%1;
        rect(z,j%2?sun:brass,x+u*8+sin(u*5+j)*4,-35-u*(low?16:41))
      }
    }
    z.restore()
  }
  return {draw,forwardShip,home,icon}
})();

