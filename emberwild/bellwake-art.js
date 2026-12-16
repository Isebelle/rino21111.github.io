'use strict';
// Bellwake's moving parts share the exact collision surfaces with the town.
// Brass is the common walkable edge, even down in the blue-green sluices.
const bellwakeArt=(()=>{
  const calm=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  const floorY=218,sides=[-1,1],night='#100f20',iron='#242039',slate='#3a3851',
    patina='#26545c',sea='#398586',mint='#84f2d1',umber='#552d38',wood='#8b4436',
    rust='#ba5b34',brass='#e99847',gold='#ffcb61',cream='#fff3aa';
  // Only fixed geometry is baked. Keys use dimensions, never a lift's current
  // height, the camera, the run seed or the world position.
  const tiles=new Map();
  function tile(z,key,x,y,w,h,paint){
    if(!tiles.has(key)){
      const a=sheet(w,h);
      paint(a);
      if(tiles.size>=64)tiles.delete(tiles.keys().next().value);
      tiles.set(key,a.canvas)
    }
    z.drawImage(tiles.get(key),x,y)
  }
  function pin(z,x,y){
    rect(z,night,x-2,y-1,5,3);rect(z,night,x-1,y-2,3,5);
    rect(z,rust,x-1,y-1,3,3);rect(z,gold,x-1,y-1,2,2);rect(z,cream,x-1,y-1)
  }
  function chain(z,x,y,len){
    rect(z,night,x-1,y,3,len);
    for(let i=0;i<len-2;i+=5){
      rect(z,slate,x-1,y+i,3,3);rect(z,night,x,y+i+1);
      rect(z,'#b98963',x-1,y+i,2);rect(z,wood,x,y+i+3,1,2)
    }
  }
  function lamp(z,x,y,t){
    rect(z,night,x-2,y-4,5,10);rect(z,night,x-3,y-2,7,6);
    rect(z,brass,x-1,y-4,3);rect(z,rust,x-2,y-2,5,6);
    rect(z,gold,x-1,y-2,3,5);rect(z,cream,x-1,y-1,2,3);
    rect(z,brass,x-1,y+4,3);rect(z,gold,x,y+6);
    glow(z,x,y,17,'#ff842e',.53+.07*sin(t*5))
  }
  // The sun is behind the town. The eastern bell hangs in an open arch
  // so the sky stays visible between the swinging bronze and its frame.
  const wine='#582f48',dusk='#372b48',shade='#202139',tileBlue='#37405a',
    copper='#b86a4d',lastLight='#f7b46a',ember='#f38642';
  function tower(z){
    z.translate(182,36);
    const r=randomSeed(726);
    for(const side of sides){
      // Cables continue into the next, lower row of roofs.
      for(let j=24;j<177;j++){
        const v=round(44+.78*(j-24)+.0017*(j-24)*(176-j));
        rect(z,dusk,j*side,v,1,2);rect(z,wine,j*side,v+6);
        if(j%13===8)rect(z,dusk,j*side,v,1,7)
      }
      const a=side*26;
      rect(z,dusk,a-5,32,11,141);
      rect(z,wine,a-5,32,4,133);rect(z,copper,a-5,33,1,130);
      for(const y of [34,46,78,108]){
        rect(z,dusk,a-7,y,15,5);rect(z,copper,a-6,y,8);rect(z,wine,a-6,y+1,12,2)
      }
      // Flanking chimneys with copper cowls, lit on their western rims.
      const x=side*44,y=side>0?94:81;
      rect(z,dusk,x-6,y,13,92);rect(z,wine,x-6,y,4,90);
      rect(z,copper,x-6,y,1,90);rect(z,dusk,x-8,y-4,17,8);
      rect(z,copper,x-8,y-4,16);rect(z,wine,x-6,y-2,13,2);
      for(const u of [-5,0,5]){
        rect(z,dusk,x+u-1,y-12,2,9);
        rect(z,ember,x+u+1,y-10,2,5)
      }
      poly(z,dusk,[x-10,y-11,x,y-22,x+10,y-11]);
      line(z,lastLight,x-10,y-12,x,y-23);
      for(let j=0;j<3;j++)rect(z,copper,x-5,y+11+j*17,11,1)
    }
    rect(z,dusk,-30,84,61,122);rect(z,wine,-30,84,16,115);
    for(let i=0;i<130;i++){
      const x=r(-28,22),y=r(95,175);
      rect(z,x< -17?'#985048':'#4a2e48',x,y,r(2,7),2)
    }
    for(const y of [86,117,148]){
      rect(z,dusk,-36,y-4,73,9);rect(z,copper,-35,y-4,69,2);
      rect(z,lastLight,-35,y-4,30);rect(z,wine,-30,y+1,59,2);
      for(const x of [-20,-10,0,10,20]){
        rect(z,shade,x-3,y+10,7,14);rect(z,shade,x-2,y+8,5,3);
        rect(z,ember,x-2,y+11,5,12);rect(z,lastLight,x-1,y+10,3,13);
        rect(z,wine,x-2,y+15,5)
      }
    }
    for(const side of sides){
      const a=side*22;
      line(z,dusk,a-2,60,-2,37,5);line(z,copper,a,62,0,39);
      line(z,dusk,a,73,side*11,84,3)
    }
    rect(z,dusk,-38,32,77,8);rect(z,copper,-37,33,73);rect(z,wine,-35,34,68,2);
    for(let y=8;y<33;y++){
      const a=round(4+34*((y-8)/25)**1.71);
      rect(z,dusk,-a,y,2*a+1);rect(z,y%4===0?wine:'#7b4148',-a,y,a);
      if(y%4===1)rect(z,'#a25649',-a,y,a);
      rect(z,y%4?copper:lastLight,-a-1,y,2)
    }
    rect(z,dusk,-6,5,13,5);rect(z,copper,-5,6,10);
    rect(z,dusk,-2,-29,4,35);rect(z,lastLight,-2,-29,1,35);
    oval(z,copper,0,-27,3);speck(z,0,-27,2,cream);
    oval(z,dusk,0,2,3);speck(z,0,2,2,gold)
  }
  function greatBell(z){
    z.translate(19,1);
    rect(z,dusk,-2,0,5,6);rect(z,lastLight,-1,1,2,4);
    oval(z,dusk,0,32,4);oval(z,copper,-1,32,2);
    for(const [n,col] of [[0,shade],[1,copper],[3,wine]]){
      poly(z,col,[-16+n,30,-12+n,24,-9+n,11,-6+n,6+n,6-n,6+n,9-n,11,12-n,24,16-n,30])
    }
    rect(z,copper,-7,12,6,14);rect(z,lastLight,-7,14,2,10);
    rect(z,dusk,-16,27,33,5);rect(z,ember,-15,27,31,2);
    rect(z,gold,-15,27,15);rect(z,lastLight,-8,12,16);speck(z,1,19,3,gold)
  }
  function skyline(z,cam,w,t,town){
    // Keep the bell east of the blimp on arrival, including portrait play.
    const x=round((town.gate-cam)*.043*Math.min(1,w/430));
    const strike=town.rang&&!town.silenced,angle=town.silenced?0:
      (strike?.29:.084)*sin(t*(strike?4.3:1.74));
    z.save();z.globalAlpha=.93;
    tile(z,'belfry',x-182,-36,364,244,tower);
    z.save();z.translate(x,40);z.rotate(angle);
    tile(z,'greatBell',-19,-1,39,39,greatBell);
    z.restore();
    flyRibbon(z,x+1,1,t);
    glow(z,x,62,34,'#ff8a34',strike?.4+.19*cos(t*8.6):.16);
    // The three lights in the arch echo the waylamps back in the street.
    for(let i=0;i<3;i++){
      const a=x+12*(i-1),y=37;
      oval(z,shade,a,y,3);
      if(i<town.lamps){
        oval(z,ember,a,y,2);speck(z,a,y,1,cream);
        glow(z,a,y,10,'#ff8a34',.65)
      }else rect(z,copper,a-1,y-1,3,2)
    }
    for(const d of sides){
      const a=x+44*d,y=d>0?74:61;
      for(let i=0;i<9;i++){
        const f=(t*.135+i/9+(d+1)*.17)%1;
        z.globalAlpha=.26*(1-f);
        oval(z,dusk,a+7*sin(f*9)+65*f*f,y-73*f,3+f*16,5+f*9)
      }
    }
    z.restore()
  }
  // Each 240-unit section shares its floor and spacing with the stone
  // street to the east. Under it, the timber ends hang out over the clouds.
  function pier(z,x){
    const r=randomSeed(x+4663);
    for(let i=0;i<240;i+=60){
      for(const d of sides){
        line(z,night,i+27,275,i+26*d+27,232,6);
        line(z,'#65404a',i+28,275,i+26*d+28,232,2)
      }
      rect(z,night,i+24,209,13,100);rect(z,'#483043',i+26,210,9,78);
      rect(z,'#80413e',i+26,211,2,64);rect(z,'#30223b',i+32,221,3,65);
      for(const v of [234,269,286]){
        rect(z,night,i+22,v,17,7);rect(z,slate,i+22,v+1,16,4);
        rect(z,copper,i+23,v+1,7);pin(z,i+30,v+3)
      }
      const end=round(r(30,72));
      chain(z,i+8,227,end);
      oval(z,night,i+8,226+end,4);oval(z,slate,i+8,226+end,2);
      rect(z,copper,i+6,224+end,3);
      for(let k=0;k<60;k++){
        const y=round(239+17*sin(PI*k/60));
        rect(z,night,i+k,y,1,3);rect(z,k%3?wine:copper,i+k,y)
      }
    }
    rect(z,night,0,217,240,17);rect(z,'#593249',0,226,240,6);
    for(let i=0;i<240;i+=15){
      rect(z,'#9a5250',i,217,14,6);rect(z,'#e6925a',i,217,14,2);
      rect(z,'#f9c079',i,217,r(3,12));rect(z,'#61313e',i,222,14);
      rect(z,'#81424a',i+r(1,3),220,r(4,9));
      rect(z,'#a05747',i,226,14,2);
      if(i%60===30)pin(z,i,229)
    }
    if(x===-2160)for(let i=0;i<3;i++)chain(z,3+i*6,219,101-15*i)
  }
  function skiff(z){
    // A tied-up mast, a collapsed sail and a pair of abandoned oars.
    z.translate(49,68);
    line(z,night,-12,-63,-12,-6,3);line(z,copper,-12,-63,-12,-8);
    line(z,wine,-12,-54,31,-14);line(z,wine,-12,-53,-35,-10);
    for(let i=0;i<5;i++){
      const x=-16+2*i;
      rect(z,['#8a4241','#f1ae68','#c6805a','#ffd47e','#b96849'][i],x,-49+i,2,27-i*2);
      rect(z,dusk,x,-43,2,2);rect(z,dusk,x,-29,2,2)
    }
    oval(z,night,10,-12,15,8);oval(z,tileBlue,10,-12,13,7);
    for(let i=0;i<3;i++)line(z,'#ae7460',1+8*i,-18,5+8*i,-9);
    poly(z,night,[-45,-17,-30,-11,28,-11,44,-21,36,-5,29,0,-33,0]);
    poly(z,'#724048',[-42,-15,-29,-10,28,-10,41,-18,33,-6,28,-3,-33,-4]);
    rect(z,dusk,-29,-8,58,4);rect(z,copper,-27,-6,55);
    line(z,lastLight,-42,-16,-29,-11);line(z,lastLight,-29,-11,28,-11);
    line(z,lastLight,28,-11,42,-19);
    for(const d of [-4,3]){
      line(z,dusk,d-17,-6,d+6,-27,3);line(z,copper,d-17,-6,d+6,-27);
      line(z,'#b77b59',d+3,-25,d+9,-31,3)
    }
    for(const a of [-26,26]){rect(z,'#976141',a,-11,2,8);rect(z,gold,a,-11,2,2)}
  }
  function basin(z){
    const r=randomSeed(7229);
    // A little reservoir penned inside the floating edge of the wharf.
    rect(z,night,0,9,385,62);
    rect(z,vertical(z,13,70,[[0,'#c07662'],[.3,'#786070'],[.74,'#29405a'],[1,'#1c2339']]),0,12,385,58);
    for(let j=0;j<165;j++){
      const x=r(1,371),y=r(13,67);
      rect(z,j%3?'#f8b76a59':'#40274d84',x,y,r(3,14))
    }
    for(let i=1;i<380;i+=36){
      rect(z,shade,i,2,4,15);rect(z,copper,i,2,2,15);
      rect(z,lastLight,i-1,1,6)
    }
    rect(z,shade,0,6,385,5);rect(z,copper,0,6,385);
    rect(z,shade,0,5,7,66);rect(z,copper,2,5,1,62);
    for(const x of [155,268]){
      rect(z,shade,x,26,7,41);rect(z,wine,x+1,26,4,37);
      rect(z,copper,x+1,26,1,35);
      for(const v of [26,30,32,43])rect(z,'#d69569',x-1,v,9)
    }
  }
  function waterfront(z,cam,w,t,g){
    const lit=!!(g.drop.raid.town.foundry.lit&1),near=x=>abs(x-cam)<w*.5+125;
    if(cam-w*.5<-1775){
      tile(z,'basin',-2160-cam,147,385,71,basin);
      const x=-1951-cam,y=195+round(1.5*sin(2.1*t));
      if(near(-1951)){
        oval(z,'#1b1838ae',x,y+3,38,4);
        for(let j=0;j<13;j++){
          const v=y+1+j,shift=round(4*sin(4*t+j*.77));
          rect(z,j%3?'#ffb557':'#de663e',x-28+shift,v,4+j%6);
          rect(z,'#24213fad',x+shift-19+(j*19)%41,v,4+j%7)
        }
        line(z,dusk,x-42,y-14,x-51,179);
        line(z,dusk,x+38,y-14,x+62,179);
        tile(z,'skiff',x-49,y-68,98,70,skiff);
        flyRibbon(z,x-11,y-62,t*.72);
        lamp(z,x-28,y-20,t)
      }
    }
    // Two families have left their stalls as the patrol enters the market.
    // The first waylamp tells the people upstairs it is safe to look out.
    for(const [i,u] of [-1800,-1610,-1458,-1333].entries()){
      if(!near(u))continue;
      const x=round((u-cam)*.95),high=i===1||i===3;
      tile(z,'stall/'+i,x-100,55,200,163,a=>rowhouse(a,i,high));
      if(high){
        const open=lit?1:calm?.matches?0:smooth(55,111,abs((g.x??cam)-u));
        windowFamily(z,x,116,open,t,lit)
      }
      glow(z,x+brackets[i],165,17,'#ff7e34',.39+.085*sin(4*t+i));
      if(!high)flyRibbon(z,x-46,92,t*.8);
      if(lit)glow(z,x-25,132,30,'#ff7f29',.23+.035*cos(t*2+i))
    }
    // These two lamps remember a greeting from the bow. They stand on
    // the return route, apart from the brass lamps of the foundry quest.
    if(g.campaign?.beacon&&g.drop.raid.site===1)for(const u of [-2012,-1870]){
      if(!near(u))continue;
      const x=round(u-cam);
      rect(z,night,x-3,154,6,62);rect(z,wood,x-2,155,4,59);rect(z,brass,x-2,156,1,48);
      line(z,night,x-1,169,x+12,155,2);
      rect(z,night,x-6,153,24,4);rect(z,brass,x-5,153,22);pin(z,x,155);
      chain(z,x+12,156,10);lamp(z,x+12,169,t);
      rect(z,sea,x+10,167,5,5);rect(z,mint,x+11,166,3,6);rect(z,cream,x+12,167,1,4);
      glow(z,x+12,169,22,'#48ffdf',calm?.matches?.56:.55+.15*sin(t*3));
    }
  }
  const brackets=[-61,48,48,-41];
  function rowhouse(z,i,high){
    z.translate(100,-55);
    const r=randomSeed(8783+i*31),y=high?93:116;
    const slate=i%2?'#274258':'#44304a',tiles=i%2?'#4a5b67':'#935054';
    // Staggered steep roofs, bracketed upper storeys and chimneys.
    const x=i%2?24:-24;
    rect(z,dusk,x-5,y-32,11,34);rect(z,wine,x-4,y-30,7,31);rect(z,copper,x-4,y-32,2,29);
    rect(z,shade,x-7,y-33,15,6);rect(z,copper,x-7,y-33,14);
    rect(z,night,-50,y,101,218-y);rect(z,wine,-47,y+1,95,218-y);
    for(let j=0;j<18;j++)rect(z,j%3?'#77404c':'#915050',-45+j*5,y,4,47);
    for(const a of [-47,-25,-13,12,25,44]){
      rect(z,shade,a,y,4,61);rect(z,'#a25744',a,y,1,56)
    }
    for(const v of [y,138,145]){
      rect(z,shade,-54,v,109,5);rect(z,copper,-53,v,104);rect(z,wood,-51,v+1,99,2)
    }
    const pitch=high?28:17;
    for(let j=0;j<pitch;j++){
      const w=round(31+28*(j/pitch)**1.57),v=y-pitch+j;
      rect(z,j%5?slate:shade,-w,v,2*w);
      if(j%5===1)for(let u=-w;u<w-6;u+=7)rect(z,tiles,u,v,r(4,7));
      rect(z,copper,-w-1,v,2);rect(z,shade,w-1,v,2)
    }
    rect(z,lastLight,-32,y-pitch-1,64);rect(z,copper,-32,y-pitch,65);
    if(!high){
      rect(z,dusk,-48,91,3,25);rect(z,copper,-47,91,1,24);
      oval(z,lastLight,-47,90,2)
    }
    for(const a of [-35,35]){
      const top=high?105:124;
      rect(z,shade,a-7,top-2,15,138-top);rect(z,'#f2823f',a-5,top,11,134-top);
      rect(z,'#ffc553',a-4,top+2,9,131-top);
      rect(z,shade,a-1,top,2,134-top);rect(z,shade,a-5,top+6,11,2);
      rect(z,dusk,a-9,134,19,4);rect(z,copper,a-8,134,16);
      if(high)glow(z,a,118,17,'#f45e24',.42)
    }
    // Shutters, shutter pins and a leaning stock of packing boxes.
    const edge=i===0?-12:0;
    rect(z,shade,edge-49,145,99,73);
    for(let j=-5;j<=5;j++){
      const u=edge+j*8;
      rect(z,j%3?'#452b42':'#513047',u-4,150,7,64);
      rect(z,'#724047',u-4,150,1,62)
    }
    for(const v of [168,190,206]){
      rect(z,night,edge-44,v,87,5);rect(z,'#704047',edge-43,v,84)
    }
    line(z,night,edge-33,204,edge+29,171,5);line(z,'#744048',edge-33,204,edge+29,171);
    const fabric=i===2?'#ac7545':i%2?'#285664':'#923648';
    for(let j=-5;j<=5;j++){
      const u=edge+j*10,strip=j%2?fabric:'#c6996b',v=152+round(3*cos(j*.62));
      poly(z,strip,[edge+8*j-4,140,edge+8*j+4,140,u+6,v,u-5,v]);
      rect(z,night,u-5,v,11,5);oval(z,strip,u,v+1,5,4);
      rect(z,j%2?tiles:'#edbf7d',u-4,v-3,9);
      rect(z,'#29172974',u-5,v+2,11,2)
    }
    rect(z,shade,edge-47,137,95,4);rect(z,copper,edge-46,137,92);
    const a=brackets[i];
    rect(z,shade,a-1,153,3,9);rect(z,shade,a-4,159,9,13);
    rect(z,copper,a-3,161,7,9);rect(z,gold,a-2,162,5,7);
    rect(z,cream,a-1,163,2,5);rect(z,copper,a-2,170,5);
    if(i===2){
      // Empty net and two cork floats left on the fishmonger's shutter.
      for(let j=0;j<6;j++){
        line(z,'#866059',2+j*5,163,11+j*3,184);
        line(z,'#866059',2+j*5,163,-1+j*3,184)
      }
      for(const u of [2,27]){
        oval(z,dusk,u,162,4);oval(z,copper,u,162,2);rect(z,cream,u-1,161,2)
      }
    }
    for(let j=0;j<3;j++){
      const a=edge+(i%2?-1:1)*(37+j*14),v=204-(j===1?6:0);
      rect(z,night,a-8,v-1,17,219-v);rect(z,'#633945',a-7,v,15,217-v);
      rect(z,'#975149',a-7,v,15);line(z,'#925249',a-6,v+1,a+7,216)
    }
  }
  function windowFamily(z,x,y,open,t,safe){
    rect(z,night,x-15,y-15,31,30);rect(z,copper,x-14,y-14,29,28);
    rect(z,'#ff9e44',x-12,y-12,25,24);
    rect(z,'#ffd469',x-11,y-10,23,20);
    if(open>.06){
      glow(z,x,y,27,'#ff872d',.42*open);
      // The taller figure puts a hand on the child's shoulder.
      const d=round(10*(1-open)),s=safe?round(sin(t*2)*1.1):0;
      oval(z,dusk,x+4+d,y-3,4);oval(z,dusk,x+7+d,y-6,2);
      oval(z,dusk,x+5+d,y+7,6,6);rect(z,dusk,x+2+d,y,5,6);
      oval(z,dusk,x-5+d,y+3+s,3);
      rect(z,dusk,x-8+d,y+6+s,7,6-s);
      line(z,dusk,x+5+d,y+5,x-2+d,y+7,2);
      if(safe)line(z,dusk,x-6,y+8,x-10,y+3+s,2)
    }
    const cover=round(12*(1-open));
    for(const d of sides){
      const u=x+(d<0?-18:13-cover);
      rect(z,night,u,y-13,6+cover,27);rect(z,'#31405a',u+1,y-12,4+cover,24);
      rect(z,'#716066',u+1,y-12,1,23);
      for(const v of [-9,7])rect(z,shade,u+1,y+v,4+cover,3)
    }
    rect(z,shade,x-15,y-6,31);rect(z,shade,x-1,y-13,2,26);
    rect(z,shade,x-18,y+12,37,5);rect(z,copper,x-17,y+12,35)
  }
  function deck(z,x,y,w,kind){
    const heavy=kind==='cap'||kind==='bridge',h=heavy?10:7;
    rect(z,night,x,y-1,w,h+2);rect(z,umber,x+2,y+2,w-4,h-3);
    rect(z,patina,x+3,y+4,w-6,h-5);
    for(let i=3;i<w-4;i+=12){
      const len=Math.min(w-3-i,11);
      rect(z,i%5?wood:rust,x+i,y+1,len,3);rect(z,brass,x+i,y+1,len);
      rect(z,night,x+i,y+4,len);
      if(heavy){
        rect(z,iron,x+i,y+6,len,3);rect(z,sea,x+i,y+5,len);
        if(len>6)rect(z,slate,x+i+2,y+7,len-4)
      }
    }
    for(let i=0;i<2;i++){
      const a=x+(i?w-8:2);
      rect(z,night,a-1,y,8,h+1);rect(z,wood,a,y,6,h);
      rect(z,brass,a,y,2,h-1);rect(z,rust,a+2,y+1,3,h-1);
      pin(z,a+3,y+(heavy?5:4))
    }
    rect(z,gold,x,y,w,2);rect(z,cream,x+1,y,w-2);
    for(let i=3;i<w-3;i+=12)rect(z,brass,x+i,y+1)
  }
  function trestle(z,w,tag,lane,low){
    const bridge=tag==='bridge',lift=tag==='lift',h=bridge?10:7;
    for(const d of sides){
      const a=d<0?w-6:5,b=a+d*Math.min(17,floor(w*.3));
      if(lift){
        rect(z,night,a-4,h,9,7);rect(z,sea,a-3,h,7,5);rect(z,mint,a-2,h+2,5);
        continue
      }
      poly(z,night,[a-3*d,h,a+3*d,h+11,b+4*d,h]);
      line(z,wood,a,h,a+4*d,h+7,2);line(z,rust,a+5*d,h+7,b,h);
      line(z,patina,a+3*d,h+5,a+3*d,h+1,2);
      rect(z,brass,a+3*d,h+9,2)
    }
    if(bridge&&!low){
      // A slack messenger cable and pennants hang below the load-bearing beam.
      for(let i=8;i<w-8;i++){
        const p=(i-8)/(w-16),v=h+round(44*p*(1-p));
        rect(z,night,i,v,1,2);
        if(i%3===0)rect(z,'#af7551',i,v);
        if(i%16===4&&i>20&&i<w-20){
          const cloth=(i%32===4)!==(lane==='roof');
          poly(z,cloth?'#932d47':patina,[i-3,v+1,i+4,v+1,i,v+10]);
          line(z,cloth?'#eb6451':sea,i-3,v+1,i,v+8);
          rect(z,brass,i-2,v+2,5)
        }
      }
    }
    deck(z,0,1,w,tag)
  }
  function support(z,w,h,lane){
    // Recessed timber trusses sit well behind the player. They don't have
    // the solid dark outline or bright lip of anything you can collide with.
    for(const d of sides){
      const x=d===1?14:w-15,b=x+d*(w*.5-15);
      line(z,iron,x,h-4,b,6,3);line(z,umber,x,h-5,b,5);
      rect(z,iron,x-2,0,5,h);rect(z,lane==='below'?patina:umber,x-1,0,2,h);
      rect(z,night,x-4,h-5,9,5);rect(z,slate,x-3,h-5,7);
      for(let i=h-10;i>12;i-=26){
        rect(z,iron,x-3,i,7,5);rect(z,wood,x-2,i,5,2);rect(z,brass,x-1,i)
      }
    }
  }
  function hoist(z,a,y,w,top){
    rect(z,night,a+4,top-3,w-8,6);rect(z,slate,a+5,top-2,w-10,2);
    for(const b of [a+5,a+w-6]){
      rect(z,iron,b-1,-112,2,top+112);
      chain(z,b,top,y-top);
      oval(z,night,b,top,5);oval(z,wood,b,top,4);
      oval(z,iron,b,top,3);pin(z,b,top)
    }
  }
  function platform(z,p,cam,lane,t){
    const [u,height,w,tag]=p,x=round(u-cam),y=floorY-round(height),a=x-floor(w/2),low=height<47;
    if(tag==='lift')hoist(z,a,y,w,floorY-p.max-14);
    tile(z,'deck/'+[w,tag,lane,low],a,y-1,w,32,c=>trestle(c,w,tag,lane,low));
    if(tag==='lift'){
      for(const d of sides)line(z,mint,x,y+3,x+d*4,y+6);
      glow(z,x,y+5,15,'#27ebe5',.37,7)
    }else if(!low&&(tag==='bridge'||!tag)){
      const drop=tag==='bridge'?22:9;
      chain(z,x,y+8,drop-3);lamp(z,x,y+drop+6,t+u)
    }
  }
  // Each runner is assembled from painted radial pieces. Bake just one
  // sector of rotation, with one-pixel steps at the outside of the rim.
  function blade(z,col,a,points){
    const c=cos(a),s=sin(a),v=[];
    for(let i=0;i<points.length;i+=2){
      const x=points[i],y=points[i+1];
      v.push(round(c*x-s*y),round(c*y+s*x))
    }
    poly(z,col,v)
  }
  const cog=rotatingSprite(11,4,16,(z,a)=>{
    for(let i=0;i<8;i++){
      const b=a+i*tau/8;
      blade(z,night,b,[5,-3,10,-3,10,3,5,3]);
      blade(z,rust,b,[5,-2,9,-2,9,2,5,2])
    }
    oval(z,brass,0,0,7);oval(z,wood,0,0,6);oval(z,night,0,0,5);
    for(let i=0;i<4;i++)blade(z,rust,a+i*PI/2,[0,-1,6,-1,6,1,0,1]);
    pin(z,0,0)
  });
  function runner(r,sails){
    const n=sails?4:8;
    return rotatingSprite(r+3,n,Math.ceil(tau*r/n),(z,angle)=>{
      if(!sails){
        // Tie all eight paddles to one continuous bronze hoop.
        const ring=r-5;
        for(let i=0;i<8;i++){
          const a=angle+i*tau/8,b=a+tau/8;
          const x=cos(a)*ring,y=sin(a)*ring,u=cos(b)*ring,v=sin(b)*ring;
          line(z,night,x-2,y-2,u-2,v-2,5);
          line(z,wood,x-1,y-1,u-1,v-1,3);line(z,brass,x,y,u,v)
        }
      }
      for(let i=0;i<n;i++){
        const a=angle+i*tau/n;
        blade(z,night,a,[1,-2,r,-2,r,2,1,2]);
        blade(z,rust,a,[1,-1,r-1,-1,r-1,1,1,2]);
        if(sails){
          // Silk panels, stitched edge, reefing battens and a red maker's mark.
          const b=round(.44*r);
          blade(z,night,a,[5,-2,r,-2,r-3,b+1,7,b-2]);
          blade(z,'#ddb262',a,[5,0,r-1,0,r-4,b,8,b-3]);
          blade(z,'#ffe495',a,[5,0,r-1,0,8,b-3]);
          blade(z,rust,a,[r-10,0,r-9,0,r-11,b-2,r-12,b-2]);
          blade(z,'#ab3049',a,[r-4,0,r-1,0,r-4,b,r-7,b]);
          blade(z,patina,a,[r-8,0,r-6,0,r-9,b-1,r-11,b-1]);
          blade(z,brass,a,[2,-1,r-1,-1,r-1,0,2,0])
        }else{
          blade(z,night,a,[r-6,-5,r,-5,r,5,r-6,5]);
          blade(z,wood,a,[r-6,-4,r-1,-4,r-1,4,r-6,4]);
          blade(z,brass,a,[r-3,-4,r-1,-4,r-1,4,r-3,4]);
          blade(z,sea,a,[r-6,-3,r-4,-3,r-4,3,r-6,3]);
          blade(z,gold,a,[1,-1,r-6,-1,r-6,0,1,0])
        }
      }
      oval(z,night,0,0,6);oval(z,rust,0,0,5);oval(z,brass,0,-1,4);
      oval(z,iron,0,0,3);pin(z,0,0)
    })
  }
  const wheels=[runner(19,false),runner(26,false)],vanes=[runner(19,true),runner(26,true)];
  function millFrame(z,w,h,style,open){
    const mid=floor(w/2);
    if(!open){
      rect(z,night,0,0,w,h);rect(z,slate,4,4,w-8,h-8);
      rect(z,iron,8,5,w-16,h-11);
      for(let j=14;j<h-8;j+=6){
        rect(z,night,9,j,w-18,2);
        for(let i=13+(j%12);i<w-11;i+=15)rect(z,slate,i,j+2,1,4)
      }
      const r=Math.min(mid-11,floor(h/2)-9);
      oval(z,night,mid,h/2,r+2);oval(z,patina,mid,h/2,r);
      oval(z,iron,mid,h/2+1,r-1);oval(z,night,mid,h/2,r-4);
      rect(z,night,0,h-8,w,8);rect(z,wood,2,h-7,w-4,2);
      rect(z,brass,3,h-7,w-6);rect(z,iron,3,h-4,w-6,3);
      for(let i=8;i<w-7;i+=7)rect(z,night,i,h-4,4,3)
    }
    for(const d of sides){
      const x=d<0?w-6:5;
      if(!open){
        // Riveted guide posts run to the floor, marking the solid sides.
        rect(z,night,x-5,4,11,h-4);rect(z,patina,x-3,5,7,h-7);
        rect(z,slate,x-1,5,4,h-7);rect(z,sea,x-3,5,1,h-7);
        rect(z,iron,x+2,5,1,h-7);
        for(let y=h-11;y>14;y-=23){
          rect(z,night,x-5,y,11,9);rect(z,wood,x-4,y+1,9,6);
          rect(z,brass,x-4,y+1,9);rect(z,rust,x-4,y+2,2,4);pin(z,x,y+4)
        }
        const a=x+8*d;
        rect(z,night,a-2,9,6,h-17);
        rect(z,wood,a-1,10,4,h-19);rect(z,rust,a,10,2,h-19);
        for(const y of [14,h-14]){
          rect(z,night,a-3,y,8,5);rect(z,brass,a-2,y+1,6);rect(z,wood,a-2,y+2,6,2)
        }
        if(style==='press')chain(z,a,19,h-34)
      }
      poly(z,night,[x-5*d,7,x-4*d,18,x+d,24,x+17*d,8]);
      line(z,wood,x,20,x+12*d,8,2);line(z,brass,x,20,x+12*d,8);
      rect(z,iron,x-2,10,6,6);pin(z,x,14)
    }
    deck(z,0,1,w,'cap')
  }
  function flyRibbon(z,x,y,t){
    for(let i=0;i<26;i++){
      const f=i*.2-t*4,top=y+round(sin(f)*i*.12+i*.14);
      rect(z,'#671e42',x+i,top,1,i>20?2:6);
      if(i<21)rect(z,i===4||i===17?gold:'#c33253',x+i,top+1,1,4);
      else rect(z,'#ad274c',x+i,top+4+floor((i-20)*.6),1,2);
      rect(z,i<21?'#ff7460':'#d94b5a',x+i,top)
    }
  }
  function sluice(z,x,y,w,h,t){
    const b=x+floor(w*.24),len=h-22,base=y+h;
    rect(z,'#173c52',b-6,y+11,13,len+8);rect(z,'#237285',b-4,y+11,8,len+9);
    rect(z,sea,b-5,y+11,2,len+7);
    for(let i=0;i<10;i++){
      const j=(i*19+t*(42+i%3*7))%len;
      rect(z,i%3?sea:mint,b-5+i,y+12+j,1,3+i%5);
      const r=(t*1.43+i*.37)%1;
      rect(z,i%2?sea:mint,b+r*(i*3-11),base-2-26*r*(1-r),2,1)
    }
    oval(z,'#286073',b,base-2,13,2);rect(z,'#4fc6be',b-7,base-4,14,2);
    for(let i=0;i<4;i++)rect(z,mint,b-9+(i*11+t*18)%16,base-3+i%2,3);
    glow(z,b,base-5,23,'#29cfca',.32,11)
  }
  function press(z,x,y,w,h,t){
    const cycle=(t*.62)%1,fall=smooth(.55,.72,cycle)-smooth(.8,1,cycle),
      base=y+h-10,bottom=base-round((1-fall)*(h-36)*.53);
    for(const d of sides)cog(z,x+d*round(w*.22),y+23,d*(t*1.6+fall*.7));
    // Steam ram and a hollow, flared bell mould.
    rect(z,night,x-7,y+10,15,bottom-y-23);
    rect(z,slate,x-5,y+10,11,bottom-y-23);
    rect(z,sea,x-4,y+11,2,bottom-y-24);
    rect(z,wood,x-8,y+10,17,5);rect(z,brass,x-7,y+11,15,2);
    rect(z,night,x-8,bottom-18,17,6);rect(z,wood,x-7,bottom-17,15,4);
    rect(z,brass,x-7,bottom-17,15);
    for(const [i,col] of [[0,night],[1,brass],[2,rust],[4,wood]]){
      poly(z,col,[x-15+i,bottom,x-11+i,bottom-6,x-9+i,bottom-13,x-5+i,bottom-16+i,
        x+5-i,bottom-16+i,x+9-i,bottom-13,x+11-i,bottom-6,x+15-i,bottom])
    }
    rect(z,rust,x-4,bottom-13,6,10);
    rect(z,brass,x-8,bottom-11,2,6);rect(z,cream,x-8,bottom-11,1,2);
    rect(z,night,x-15,bottom-4,31,5);rect(z,rust,x-14,bottom-3,29,3);
    rect(z,gold,x-13,bottom-3,27);pin(z,x,bottom-9);
    rect(z,'#be3d27',x-17,base-1,35,3);rect(z,gold,x-15,base-1,31);
    glow(z,x,base,34,'#ff5921',.61+.38*fall,19);
    for(let i=0;i<14;i++){
      const age=(cycle+.29+i*.003)%1;
      if(age<.3){
        const s=age/.3;
        rect(z,i%3?gold:cream,x+(i%2?1:-1)*(10+s*(i+7)),base-s*(1-s)*(i*4+17),2,1)
      }
    }
  }
  function release(z,x,y,w,h,age){
    const moving=smooth(0,.38,age),lip=y+10+round((1-moving)*Math.min(18,h-44));
    if(lip>y+10)rect(z,night,x-floor(w/2)+9,y+10,w-18,lip-y-10);
    rect(z,night,x-floor(w/2)+12,lip,w-24,4);
    for(let i=15;i<w-15;i+=6)rect(z,sea,x-floor(w/2)+i,lip+1,4,2);
    for(const d of sides){
      const u=x+d*(floor(w/2)-7);
      oval(z,mint,u,y+13,2);glow(z,u,y+13,18,'#26efdf',.52);
      if(age<.55)for(let i=0;i<13;i++){
        const p=age/.55;
        rect(z,i%2?gold:mint,u+sin(i*3)*20*p,y+15+p*(h-12-i*2),2,1)
      }
    }
  }
  function machine(z,wall,cam,t,age){
    const {w,y:h,open,style}=wall,x=round(wall.x-cam),y=floorY-h,a=x-floor(w/2);
    tile(z,'mill/'+[w,h,style,!!open],a,y-1,w,h+1,c=>millFrame(c,w,h+1,style,open));
    if(open){release(z,x,y,w,h,age);return}
    const large=Number(w>=74&&h>=76),cy=y+floor(h/2)+2;
    if(style==='press')press(z,x,y,w,h,t);
    else if(style==='loom'){
      flyRibbon(z,a+w-3,y+11,t);
      vanes[large](z,x,cy,t*.78)
    }else{
      sluice(z,x,y,w,h,t);
      wheels[large](z,x,cy,t*.62)
    }
    for(const d of sides)lamp(z,x+d*(floor(w/2)-6),y+14,t+d)
  }
  function vent(z,trap,cam,t){
    const {w,phase,progress:p}=trap,x=round(trap.x-cam),left=x-floor(w/2),
      y=floorY,hot=phase==='hot',warn=phase==='warn',off=phase==='off',
      lit=hot||warn;
    rect(z,night,left,y-2,w,9);
    rect(z,lit?'#e73127':off?patina:wood,left+1,y-1,w-2,6);
    // Pressure builds symmetrically from the ends. The final warning spans
    // exactly the damage footprint. Spent vents stay dark behind their grilles.
    const pressure=hot?1:warn?p:0;
    for(let i=2;i<w-4;i+=5){
      const full=i<pressure*w*.5||i>w-4-pressure*w*.5;
      rect(z,lit?full?cream:'#ff812e':off?iron:night,left+i,y,3,4);
      rect(z,lit?brass:off?sea:rust,left+i,y-1,3)
    }
    for(const d of sides){
      const u=x+d*(floor(w/2)-3);
      rect(z,night,u-3,y-5,7,10);rect(z,lit?'#ae2425':iron,u-2,y-4,5,8);
      rect(z,lit?gold:off?sea:brass,u-2,y-4,5);
      rect(z,lit?cream:off?patina:wood,u-1,y-2,3,3);
      if(lit){
        glow(z,u,y-2,18,'#ff3d1e',.8);
        for(let i=0;i<2;i++){
          const v=y-9-i*5;
          line(z,'#ed321e',u-4,v,u,v-4,2);line(z,'#ed321e',u,v-4,u+4,v,2);
          line(z,gold,u-4,v,u,v-4);line(z,gold,u,v-4,u+4,v)
        }
      }
    }
    if(!lit)return;
    glow(z,x,y-2,w*.84,'#ff3a17',hot?.8:.42+.37*p,hot?36:14);
    if(warn){
      for(let i=0;i<w/4;i++){
        const r=(t*2+i*.61)%1;
        rect(z,i%3?'#ff6532':gold,left+2+(i*13)%(w-4),y-3-r*(6+10*p),1,2)
      }
      return
    }
    const jets=Math.max(2,round((w-4)/8)),spacing=(w-4)/jets;
    for(let i=0;i<jets;i++){
      const u=left+2+spacing*(i+.5),r=(t*3.5+i*.63)%1,v=y-16-round(r*6);
      rect(z,'#fa4923',u-4,v,9,y-v);rect(z,'#ff922b',u-3,v,7,y-v);
      rect(z,'#ffdd69',u-2,v+1,5,y-v-1);
      rect(z,cream,u-1,v+4,3,y-v-3);
      for(let j=0;j<2;j++){
        const f=(r+j*.5)%1,a=u+round(sin(i+f*6)*2),b=y-10-round(f*13);
        oval(z,'#f14d32',a,b,5,4);oval(z,'#ffac55',a,b+1,4,4);
        oval(z,'#fff3b0',a,b+1,3,3)
      }
      rect(z,'#fff9ce',u,y-10-r*8,2,7);rect(z,'#ffe4a5',u+sin(i)*2,y-25-r*5,2,2)
    }
    rect(z,cream,left+2,y-2,w-4,2);
    if(!calm?.matches&&p<.17)glow(z,x,y-12,w,'#ffb840',1-p/.17,40)
  }
  function draw(z,cam,w,time,g,sites){
    const town=g.drop.raid.town,b=town.foundry,lane=town.lane,road=town.roads[lane];
    const anchor=round(cam),visible=(u,width)=>abs(u-anchor)<(w+width)/2+32;
    const t=calm?.matches?0:time;
    z.save();
    const alpha=z.globalAlpha;
    z.globalAlpha=alpha*.52;
    for(const [u,h,width,tag] of road.platforms)if(tag!=='lift'&&tag!=='cap'&&visible(u,width)){
      tile(z,'truss/'+[width,h,lane],round(u-anchor)-floor(width/2),floorY-h,width,h,
        c=>support(c,width,h,lane))
    }
    z.globalAlpha=alpha;
    for(const wall of b.walls)if(wall.lane===lane&&visible(wall.x,wall.w)){
      machine(z,wall,anchor,t,calm?.matches?1:b.openAge??1)
    }
    for(const trap of b.hazards)if(trap.lane===lane&&visible(trap.x,trap.w)){
      vent(z,trap,anchor,t)
    }
    for(const p of road.platforms)if(p[3]!=='cap'&&visible(p[0],p[2])){
      platform(z,p,anchor,lane,t)
    }
    z.restore()
  }
  return {draw,skyline,waterfront,pier}
})();
