'use strict';
// The road is continuous. Painted landmarks have independent bounds. Only
// those that intersect the camera own a sprite in the small working set.
const raidArt=(()=>{
  const calm=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)');
  const signs=[-1,1],night='#120f20',inkstone='#1f172b',brass='#d79459',flax='#ffe59c';
  const worlds=[
    {sky:['#0e122c','#37234c','#a34656','#fb9159','#ffc67a','#9c4864','#2d2442'],
      rim:'#ffaf69',sun:'#fff0b4',fire:'#ff7727',frost:'#ffe294',lo:'#40233b',stone:'#71404a',brick:'#9e5b50',high:'#dc8961',leaf:['#3f2133','#772f37','#b85432','#e38439','#ffc466']},
    {sky:['#070d28','#16284f','#215a79','#3eaba8','#8df2c9','#417284','#171d3c'],
      rim:'#78d5c4',sun:'#e8ffdd',fire:'#2bfdd7',frost:'#a4ffee',lo:'#1a223c',stone:'#273953',brick:'#39546a',high:'#5b9799',leaf:['#0c2335','#133648','#164c58','#23736d','#70d9a5']},
    {sky:['#09071d','#33163e','#7c2450','#da3b51','#ff9b62','#852552','#230f2a'],
      rim:'#ee6e69',sun:'#ffc888',fire:'#ff284f',frost:'#ffb473',lo:'#34142f',stone:'#552039',brick:'#8e2c43',high:'#c24b56',leaf:['#320e25','#57112a','#952135','#d2393c','#ff9659']}
  ];
  // Related settlements share a building tradition, but retain their own
  // weather, skyline and light even at a glance from the landing.
  const variants=[
    {sky:['#051931','#313154','#85606d','#feac57','#ffec99','#b8695a','#45233b'],
      rim:'#ffcf76',sun:'#fffaca',fire:'#ff982a',frost:'#fff3a1',lo:'#382539',stone:'#875149',brick:'#b66e44',high:'#eab265',leaf:['#3b2432','#61413c','#b16732','#e39642','#ffcd6a']},
    {sky:['#090e2b','#1b2858','#3c5391','#6599c8','#c7e6f4','#696fa0','#191939'],
      rim:'#adc7f3',sun:'#fffee4',fire:'#85d6ff',frost:'#d2fbff',lo:'#191d3b',stone:'#333657',brick:'#404f77',high:'#798eb2',leaf:['#162642','#262e4b','#434f69','#537399','#afd9ea']},
    {sky:['#0c1025','#2e1740','#752161','#be558e','#ff9e87','#873d6d','#301739'],
      rim:'#efa6d4',sun:'#ffe2c9',fire:'#f05b9a',frost:'#ffd1cb',lo:'#2c1732',stone:'#5b2449',brick:'#8f3560',high:'#cb5e74',leaf:['#260e26','#572443','#832958','#d1495f','#ffa572']}
  ];
  const alternate=(id,town)=>town?.size===[2,0,1][id];
  // Symbols on the road are unique to a location. A negative distance
  // represents the west approach seen from the mooring.
  const roads=[
    [[-2090,'hut'],[-1943,'oak'],[-1756,'mill'],[-1546,'barn'],[-1390,'hut'],[-1230,'oak'],[-1080,'mill'],[-908,'oak'],[-704,'chapel'],[-488,'house'],[-340,'house'],[-138,'tower'],[72,'oak'],[272,'house'],[416,'barn'],[610,'house'],[760,'tower'],[938,'mill'],[1132,'oak'],[1344,'chapel'],[1510,'tower'],[1650,'house'],[1814,'tower']],
    [[-2090,'dead'],[-1930,'ruin'],[-1724,'spire'],[-1516,'dead'],[-1352,'wreck'],[-1190,'ruin'],[-999,'dead'],[-803,'arch'],[-582,'dead'],[-399,'spire'],[-207,'wreck'],[-41,'dead'],[146,'arch'],[314,'ruin'],[526,'spire'],[708,'dead'],[864,'ruin'],[1043,'arch'],[1270,'dead'],[1458,'spire'],[1690,'arch'],[1828,'dead']],
    [[-2120,'wreck'],[-1965,'ribs'],[-1740,'heart'],[-1520,'dead'],[-1394,'ruin'],[-1210,'arch'],[-984,'organ'],[-756,'ribs'],[-543,'heart'],[-355,'dead'],[-160,'wreck'],[58,'organ'],[231,'spire'],[420,'heart'],[631,'ribs'],[767,'ruin'],[942,'organ'],[1160,'dead'],[1336,'ribs'],[1495,'heart'],[1677,'spire'],[1810,'organ']]
  ];
  let state;
  function reset(id,dim,variant){
    state={id,dim,variant,p:variant?variants[id]:worlds[id],pictures:new Map(),reactions:new Map(),sky:null,far:null,near:null};
    sky(state)
  }
  // District outlines track the simulation's west edge and actual gate,
  // including settlements whose sea wall is east of the old road's origin.
  // The plan stores only positions and recipes until the camera visits them.
  const districts=[
    [
      ['orchard','mill','farm','oak','barn','hut'],
      ['market','inn','washing','well','house','mill','market'],
      ['tower','guild','oak','chapel','washing','tower']
    ],[
      ['wreck','canal','ruin','ship','dead','arch','wreck'],
      ['wheel','bridge','ship','wreck','canal','wheel','dead','arch'],
      ['spire','aqueduct','ruin','bridge','dead','chapel','arch']
    ],[
      ['ribs','wreck','gut','heart','dead','ribs','organ'],
      ['basilica','gut','splice','organ','ribs','arch','heart','wreck'],
      ['splice','heart','basilica','arch','spire','organ','gut','ribs']
    ]
  ];
  const secondRoads=[
    [
      ['mill','farm','spire','inn','washing','market','hut'],
      ['belfry','market','guild','well','tower','inn','chapel','oak','house'],
      ['guild','chapel','tower','spire','belfry','washing','inn','oak']
    ],[
      ['ferry','ruin','dead','bridge'],
      ['ship','canal','arch','wheel'],
      ['wreck','dead','spire']
    ],[
      ['gut','wreck','organ','spire','ribs','heart'],
      ['pipes','heart','ribs','ruin','basilica','dead','organ'],
      ['arch','spire','pipes','splice','ribs','gut']
    ]
  ];
  function settle(town){
    state.pictures.clear();
    state.reactions.clear();
    state.source=town&&{size:town.size,west:town.west,gate:town.gate};
    state.town=town&&{
      size:Number.isFinite(town.size)?clamp(round(town.size),0,2):state.id,
      west:Number.isFinite(town.west)?240*floor(town.west/240):-2400,
      gate:Number.isFinite(town.gate)?town.gate:1500
    };
    if(!town)return;
    const {id}=state,{west,gate,size}=state.town,width=gate-west;
    const r=randomSeed(829173+id*37+size*137+width);
    const route=state.route=[],zones=(state.variant?secondRoads:districts)[id];
    const spacing=173-15*size;
    const begin=west+250;
    const steps=Math.max(5,round((gate-185-begin)/spacing));
    const n=[0,0,0];
    for(let i=0;i<=steps;i++){
      const x=round(lerp(begin,gate-185,i/steps))+round(r(-10,10));
      const f=(x-west)/width,sector=f<.42?0:f<.68?1:2;
      const types=zones[sector],k=n[sector]++;
      let kind=types[(k+floor(k/types.length)*2)%types.length];
      if(!i)kind=(state.variant?['spire','ferry','gut']:['orchard','ship','dead'])[id];
      route.push([x,kind])
    }
    state.street=terrace(state,r,size)
  }
  function picture(name,w,h,dx,dy,build,seed){
    const cache=state.pictures;
    let tile=cache.get(name);
    if(tile){tile.frame=state.frame;return tile}
    const z=sheet(w,h);z.translate(dx,dy);
    tile={canvas:z.canvas,live:[],frame:state.frame};build(z,randomSeed(seed||2919),tile.live);
    // The small reaction records outlive the painted strip. A bird that flew
    // away does not reappear just because its picture was evicted.
    for(const item of tile.live){
      if(item[0]==='watcher'||item[0]==='sparrow')item[5]=name+'/'+item[1]+'/'+item[2]
    }
    if(cache.size>=17){
      let oldest=Infinity,victim;
      for(const [key,img] of cache)if(img.frame<oldest){oldest=img.frame;victim=key}
      cache.delete(victim)
    }
    cache.set(name,tile);
    return tile
  }
  function cable(c,col,x,y,u,v,d,weight=1){
    let a=x,b=y;
    for(let j=1;j<=16;j++){
      const t=j/16,h=lerp(x,u,t),k=lerp(y,v,t)+4*t*(1-t)*d;
      line(c,col,a,b,h,k,weight);a=h;b=k
    }
  }
  function sky(s){
    const {p,id}=s,r=randomSeed(70813+id*3937);
    const z=sheet(1040,464),sun=id===2?20:-22,y=(s.variant?[49,74,53]:[69,55,65])[id],
      radius=(s.variant?[36,24,33]:[26,31,43])[id];
    z.translate(520,112);
    const stops=p.sky.map((col,i)=>[[0,.21,.32,.46,.58,.75,1][i],col]);
    rect(z,vertical(z,-112,352,stops),-520,-112,1040,464);
    for(let i=0;i<670;i++){
      const x=r(-520,520),v=r(-112,97);
      if(i%27===0){glow(z,x,v,9,p.rim,.5);speck(z,x,v,1,p.sun)}
      else rect(z,i%3?p.sun+'73':p.rim+'56',x,v)
    }
    glow(z,sun,y,200,p.fire,.66,154);glow(z,sun,y,radius+65,p.frost,.57);
    oval(z,p.sun,sun,y,radius);
    if(id===1){
      for(let i=0;i<31;i++){
        const x=round(r(-22,22)),h=round(r(-19,18));
        if(x*x+h*h<450)oval(z,'#7fbebc54',sun+x,y+h,r(2,6),r(1,4))
      }
      for(let i=0;i<4;i++){
        const x=r(-495,415),u=r(-45,67);
        line(z,'#90ffdb64',x,u,x+56,u-25);
        line(z,'#b6efde8b',x,u,x+18,u-8);
        speck(z,x,u,1,p.sun);glow(z,x,u,8,p.fire,.6)
      }
      if(s.variant){
        oval(z,'#334e88',sun+6,y-7,radius);
        glow(z,sun-11,y+13,39,p.rim,.56)
      }
    }else if(id===2){
      oval(z,s.variant?'#ef679b':'#ff5056',sun+1,y-1,radius-2);
      oval(z,'#2d0c31',sun+2,y-2,radius-3);
      for(let i=0;i<58;i++){
        const a=r()*tau,b=r(radius-4,radius+2),h=r(1,13);
        line(z,i%2?'#ff834aae':'#ffcc72aa',sun+b*cos(a),y+b*sin(a),sun+(radius+h)*cos(a+.05),y+(radius+h)*sin(a+.05))
      }
      glow(z,sun-19,y+37,39,s.variant?'#ef527e':'#ff5c21',.77);
      if(s.variant){
        for(const i of [-1,1])cable(z,'#ffacb4',sun-42,y,sun+42,y,10*i,2);
        oval(z,p.rim,sun,y,7,10);oval(z,p.sun,sun,y,3,9)
      }
    }else{
      for(let i=0;i<10;i++)rect(z,'#ffbc5e',sun+r(-45,0),y+7+i*2,r(32,75));
      for(const j of [-2,-1,1,2])poly(z,'#ffdb870e',[sun-6,y,sun+6,y,sun+96*j+21,201,sun+80*j-22,201])
    }
    s.sky=z.canvas;
    const drift=sheet(756,211);
    for(let i=0;i<48;i++){
      const x=r(76,682),v=r(0,200),w=r(31,74),h=r(2,20);
      for(let j=0;j<9;j++){
        const u=round(x+r(-.8,.8)*w),a=round(r(.1,.72)*h),b=round(r(.07,.27)*w);
        oval(drift,p.rim+'90',u,v-a,b,a+1);
        oval(drift,p.sky[2]+'cf',u,v-a+1,b,a)
      }
      rect(drift,p.sky[2]+'bd',x-w,v,2*w,2);
      rect(drift,p.rim+'a6',x-w*.65,v+2,w);
      for(let j=0;j<4;j++)rect(drift,p.sun+'70',x+r(-w,w),v+r(2,5),r(5,29))
    }
    s.wisp=drift.canvas;
    s.far=range(s,r,false);s.near=range(s,r,true)
  }
  function range(s,r,near){
    const {p,id}=s,z=sheet(914,366);
    z.translate(0,14);
    const body=near?ink(p.lo,p.sky[3],.16):ink(p.lo,p.sky[3],.55),edge=near?p.high:p.rim;
    for(let x=80;x<835;){
      const w=r(20,50),y=r(78,132)+(near?52:0);
      if(!near){
        for(let j=-w;j<w;j+=5){
          const h=round(r(.5,1.55)*(w-abs(j))+4);
          poly(z,body,[x+j,y,x+j+6,y,x+j+4,y+h*.72,x+j+2,y+h,x+j,y+h*.7]);
          rect(z,edge+'80',x+j,y,1,h*.34)
        }
        for(let j=0;j<4;j++)rect(z,edge+'68',x+r(-w*.88,w*.88),y+12,1,r(24,77))
      }
      if(near)oval(z,body,x,y+24,w+28,36);
      for(let j=-w;j<=w;j+=9){
        const a=x+j,h=round(r(7,id===2?68:52)*(1-.6*abs(j)/w)),v=y-h;
        if(id!==1||j>0){
          rect(z,body,a-4,v,10,h+3);rect(z,edge+'69',a-4,v,1,h);
          poly(z,body,[a-6,v+1,a+2,v-(id===2?h:round(h*.36)),a+7,v+1]);
          if(id===0||r()>.67)for(let k=5;k<h;k+=8)rect(z,p.sun+'a7',a+1,v+k,2,2);
          if(id===2)line(z,body,a-3,v+6,a-15,v-9)
        }else{
          rect(z,body,a-4,v,6,h+2);
          rect(z,body,a-5,v,8,3);rect(z,edge+'99',a-5,v,8);
          if(near)rect(z,body,a-3,v-6,4,7)
        }
        oval(z,body,a,y,10,4)
      }
      rect(z,p.sun+'5a',x-w,y-2,w*1.8);
      x+=r(148,289)
    }
    // Both frequencies complete a whole cycle at the texture seam.
    const hills=gradientNoise(r,12),ridges=gradientNoise(r,47),base=near?182:146;
    for(let i=0;i<914;i++){
      const y=round(base+25*hills(i*12/914)+11*ridges(i*47/914)+r(-2,2));
      rect(z,body,i,y,1,353-y);
      rect(z,edge+'95',i,y,1,r(1,3));
      if(near&&r()<.11){
        const h=r(7,21);
        for(let j=0;j<3;j++)poly(z,body,[i-j-2,y-h+j*5+9,i,y-h+j*5-4,i+j+3,y-h+j*5+9]);
        rect(z,body,i,y-h,1,h)
      }
    }
    for(let i=0;i<210;i++){
      const u=r(58,854),v=r(base+3,260),w=r(16,54);
      oval(z,p.sky[4]+'1d',u,v,w,r(2,9));rect(z,p.sun+'46',u-w,v,w*1.4)
    }
    rect(z,vertical(z,base-2,350,[[0,p.sky[4]+'00'],[.45,p.sky[4]+'56'],[1,p.sky[0]+'ba']]),0,base-2,914,354-base);
    return z.canvas
  }
  function tile(z,art,w,x,y){
    const n=art.width,left=-floor(w/2),start=round(x);
    for(let i=start+floor((left-start)/n)*n;i<left+w;i+=n)z.drawImage(art,i,y)
  }
  // A soft row of homes one street back. Houses meet along one baseline,
  // leaving the archipelago visible above steeples, cranes and aqueducts.
  function terrace({p,id},r,size){
    const c=sheet(1024,180),dusk=ink(p.lo,p.sky[3],.18),lit=ink(p.high,p.sky[4],.28);
    const edge=ink(p.stone,p.sky[3],.26);
    for(let i=0;i<25;i++){
      const x=i*41+15,v=round(r(88,125)-size*9-(id===2?size*10:0));
      const w=round(r(11,22)),h=round(r(12,25)+size*4);
      rect(c,dusk,x-w,v,w*2,180-v);
      if(id===1){
        for(let k=-w;k<=w;k+=7)rect(c,dusk,x+k,v-r(6,24),5,24);
        for(let j=0;j<3;j++)strand(c,r,x+r(-w,w),v,32,p.leaf);
        const y=52+round(16*cos(i*.7));
        if(i%4===0){
          line(c,dusk,x,v,x,y,3);line(c,dusk,x-8,y+10,x+48,y-4,3);
          line(c,edge,x+1,y+7,x+46,y-5);
          line(c,dusk,x,y+32,x+25,y+3,2);chain(c,x+39,y,36,p.brick)
        }else if(i%4===2){
          rect(c,dusk,x-6,v-h-14,12,h+15);
          rect(c,lit,x-6,v-h-14,1,h+10);
          oval(c,dusk,x,v-h-14,6,5)
        }
      }else{
        const height=id===2&&i%2===0?h+24:h;
        poly(c,dusk,[x-w-3,v+1,x,v-height,x+w+3,v+1]);
        line(c,edge,x-w-3,v+1,x,v-height);
        rect(c,dusk,x-w+5,v-height+5,4,height);
        if(id===2){
          if(i%3)line(c,edge,x,v-9,x+31,v-height-2,2);
          rect(c,dusk,x,v-height-20,1,24);
          cable(c,dusk,x,v-19,x+41,v-24,12,2)
        }
      }
      rect(c,edge,x-w,v,1,62);rect(c,edge,x-w,v+1,2*w);
      for(let j=v+7;j<136;j+=12)for(let u=x-w+3;u<x+w-3;u+=6){
        rect(c,edge,u,j,3,6);
        if(id!==1&&r()>.46)rect(c,lit,u,j,2,r(2,5))
      }
      if(id===2){
        const end=x+41,roof=v+4;
        for(const d of signs){
          const spire=x+(w-3)*d,h=round(r(10,34));
          rect(c,dusk,spire-2,v-h,5,h+5);
          poly(c,dusk,[spire-4,v-h,spire,v-h-11,spire+5,v-h]);
          rect(c,lit,spire,v-h+1,1,5)
        }
        if(i%3!==0){
          cable(c,dusk,x,roof,end,roof+18,7,3);
          cable(c,edge,x,roof,end,roof+18,7);
          for(let j=0;j<4;j++){
            rect(c,dusk,x+j*10,roof+6*j,2,20-j*3);
            rect(c,lit,x+j*10,roof+19+3*j,2,2)
          }
        }
        for(let j=v+11;j<141;j+=24){
          rect(c,dusk,x-w-4,j,2*w+9,4);rect(c,edge,x-w-4,j,2*w+9)
        }
      }
    }
    rect(c,vertical(c,60,178,[[0,p.sky[3]+'00'],[.67,p.lo+'90'],[1,night+'db']]),0,60,1024,120);
    return c.canvas
  }
  function distant(z,cam,w,t){
    const {sky,wisp,far,near,id,p}=state;
    z.drawImage(sky,-520-clamp(round(cam*.032),-95,95),-112);
    z.globalAlpha=.66;tile(z,wisp,w,-cam*.072+t*2.3,-86);
    z.globalAlpha=.78;tile(z,far,w,-cam*.164-56,-14);
    z.globalAlpha=.82;tile(z,near,w,-cam*.39+162,-14);
    if(state.town){
      const {west,gate,size}=state.town;
      const proximity=smooth(west+95,west+515,cam)*smooth(gate+114,gate-142,cam);
      z.globalAlpha=(.45+.14*size+(id===2 ? .12 : 0))*proximity;
      if(z.globalAlpha>.002)tile(z,state.street,w,-cam*.59+473,49)
    }
    z.globalAlpha=1;
    for(let i=0;i<8;i++){
      const x=round((t*(id===1?-7:13)-cam*.21+10033+i*9)%929-465),y=round(72+sin(i*2.1)*4+i*2+cos(t*1.1));
      if(abs(x)>w/2+8)continue;
      if(id===1){glow(z,x,y,9,p.fire,.52);rect(z,p.sun,x,y,2)}
      else for(const s of signs)line(z,p.lo,x,y,x+3*s,y+round(sin(t*5+i)*2))
    }
  }
  function trim(z,p,x,y,w){
    rect(z,night,x-1,y-1,w+2,6);rect(z,p.high,x,y,w,2);rect(z,p.brick,x+1,y+2,w-2,2);
    for(let j=x+5;j<x+w-1;j+=9)rect(z,p.lo,j,y+1,1,3)
  }
  function blocks(z,p,r,x,y,w,h){
    rect(z,night,x-2,y-1,w+4,h+2);
    rect(z,p.lo,x,y,w,h);
    for(let v=y;v<y+h-3;v+=5){
      for(let u=x;u<x+w-2;){
        const n=Math.min(x+w-u,round(r(6,17))),c=r();
        rect(z,c<.14?p.brick:p.stone,u,v,n-1,4);
        if(c<.7)rect(z,c<.14?p.high:p.brick,u,v,r(2,n));
        if(r()<.66)rect(z,p.lo,u+1,v+3,2);
        u+=n
      }
    }
    rect(z,'#120d223d',x+w*.65,y,w*.35,h);
    rect(z,p.high,x,y,1,h);
    rect(z,night+'7b',x+w-3,y,3,h)
  }
  function arch(z,x,y,w,h,t){
    const a=floor(w/2);
    oval(z,t,x,y-h+a,a,a);rect(z,t,x-a,y-h+a,2*a+1,h-a)
  }
  function windowLight(z,p,live,x,y,w,h,lit=true){
    arch(z,x,y,w+4,h+3,night);arch(z,x,y,w+2,h+2,p.high);arch(z,x,y,w,h,inkstone);
    if(lit&&!state.dim){
      arch(z,x,y-1,w-2,h-3,p.fire);arch(z,x,y-1,w-4,h-5,p.frost);
      if(w>=9){
        rect(z,p.lo,x-1,y-h+1,2,h);
        rect(z,p.lo,x-floor(w/2),y-floor(h*.6),w)
      }
      glow(z,x,y-h*.56,w*2+4,p.fire,.44);
      live.push(['light',x,y-floor(h/2),w*2+5])
    }
    rect(z,night,x-w*.5-3,y,w+6,3);rect(z,p.brick,x-w*.5-2,y,w+4,1)
  }
  function roof(z,p,r,x,y,a,h,banner=false){
    const tip=y-h;
    poly(z,night,[x-a-4,y+2,x,y-h-3,x+a+4,y+2]);
    for(let j=0;j<h;j++){
      const w=round(a*(j/h)**1.35);
      rect(z,j%5===0?night:j%5===1?p.brick:p.lo,x-w,tip+j,w*2+1);
      rect(z,'#130f21a4',x+1,tip+j,w);
      rect(z,j%5?brass:flax,x-w-1,tip+j,2);
      if(j%5===2)for(let i=-w+2;i<w-1;i+=5)rect(z,r()>.4?p.stone:p.brick,x+i,tip+j,2)
    }
    rect(z,night,x-a-3,y-2,2*a+7,5);rect(z,p.high,x-a-2,y-1,2*a+4);
    rect(z,brass,x,tip-5,1,7);speck(z,x,tip-4,1,flax);
    if(banner){
      rect(z,p.lo,x,tip-23,2,23);rect(z,brass,x,tip-23,1,23);speck(z,x,tip-24,2,flax)
    }
  }
  function chain(z,x,y,h,col){
    for(let j=0;j<h;j+=5){
      rect(z,night,x-1,y+j,3,4);
      rect(z,col,x-1,y+j,1,3);rect(z,night,x,y+j+3,1,3)
    }
  }
  function strand(z,r,x,y,h,p){
    const len=round(h);
    for(let j=0;j<len;j++){
      const u=x+round(1.5*sin(j*.22));
      rect(z,p[0],u,y+j,2);
      if(j%3===0){
        const a=r()<.5?-2:1;
        rect(z,p[1],u+a,y+j,3,4);
        rect(z,p[j%4?2:3],u+a,y+j,2)
      }
    }
  }
  function foliage(z,r,p,x,y,w,h){
    const count=round(w*h*.17);
    for(let i=0;i<count;i++){
      const a=r(0,tau),d=Math.sqrt(r()),u=round(x+cos(a)*w*d),v=round(y+sin(a)*h*d);
      const k=clamp(floor(1.5-1.2*sin(a)*d+r(-.7,.8)),0,3);
      const m=round(r(2,6));
      rect(z,p[k],u-m,v,m*2,3);rect(z,p[k],u-m+2,v-2,2*m-3,6);
      if(i%4===0||k===3){rect(z,p[k+1],u-m,v-1,m);rect(z,p[k+1],u,v-3,2)}
    }
  }
  function tree(z,p,r,x,y,dead){
    const v=y-round(r(69,103));
    cable(z,night,x-3,y,x-2,v,4,7);
    cable(z,p.stone,x-3,y,x-3,v,3,2);
    for(let j=0;j<6;j++){
      const s=j%2?1:-1,k=round(r(23,71)),h=v+round(r(-18,42)),u=x+k*s;
      cable(z,night,x,y-44,u,h,9,4);
      cable(z,p.brick,x,y-46,u,h,8,1);
      for(let i=0;i<6;i++){
        const b=u+round(r(-22,24)),c=h-round(r(5,33));
        line(z,p.lo,u,h,b,c,2);line(z,p.lo,b,c,b+round(r(-7,7)),c-12);
        if(dead&&i%3===0)strand(z,r,b,c,round(r(8,32)),p.leaf)
      }
      if(!dead)foliage(z,r,p.leaf,u,h-16,38,22)
    }
    if(!dead)foliage(z,r,p.leaf,x,v-32,50,31);
    for(let i=0;i<5;i++)cable(z,p.lo,x,y-16,x+r(-25,25),y,6,3)
  }
  function village(z,p,r,live,kind){
    const mill=kind==='mill',town=kind==='house',barn=kind==='barn';
    const h=round(r(48,65))+(mill?38:town?23:0),y=214-h,w=mill?21:town?48:barn?56:38;
    if(!mill){
      const x=round(w*.59);
      blocks(z,p,r,x,y-39,10,39);trim(z,p,x-2,y-43,14);live.push(['smoke',x+4,y-45])
    }
    blocks(z,p,r,-w,y,w*2,h);
    for(let v=y+2;v<206;v+=30){
      rect(z,p.brick,-w+2,v,w*2-4,24);
      for(let u=-w+2;u<w-3;u+=22){
        const last=Math.min(w-3,u+22);
        rect(z,p.lo,u,v,3,28);
        if(last-u>13&&r()>.4)line(z,p.lo,u+1,v+26,last-1,v,2)
      }
      rect(z,night,-w-1,v+26,2*w+3,4);rect(z,p.high,-w-1,v+26,w*2+2)
    }
    for(let i=-1;i<=1;i++)if(!mill||!i)windowLight(z,p,live,i*round(w*.62),y+23,10,17);
    if(state.town&&!state.dim&&!mill)live.push(['watcher',-round(w*.62),y+22,10]);
    windowLight(z,p,live,0,213,mill?13:19,33,false);
    for(let i=-6;i<=6;i+=3)rect(z,p.lo,i,187+abs(i)*.7,2,28-abs(i)*.7);
    if(!mill){
      poly(z,night,[-w-12,y+1,-w+5,y-31,w-12,y-31,w+11,y+1]);
      for(let j=0;j<6;j++){
        const a=-w+5-j*3,b=w-14+j*4,k=y-30+5*j;
        rect(z,'#843846',a,k,b-a,4);rect(z,'#d57045',a,k,b-a);
        for(let n=a+3;n<b-3;n+=7){
          rect(z,p.lo,n,k,1,4);rect(z,r()>.36?'#e58c49':'#a2453e',n+1,k+1,3);
        }
      }
      const cx=barn?-11:town?11:3;
      rect(z,p.lo,cx-15,y-27,31,30);roof(z,p,r,cx,y-24,22,23);
      windowLight(z,p,live,cx,y-4,10,16);
      if(town){
        for(let i=-4;i<=4;i++)rect(z,i%2?'#f1b975':'#a83039',i*10-5,180,10,7+(i%2?1:3));
        rect(z,night,-46,178,92,2)
      }
    }else{
      roof(z,p,r,0,y,w+6,35);
      live.push(['mill',0,y+4,53])
    }
    for(const d of signs)foliage(z,r,p.leaf,d*w,206,16,9)
  }
  function wheel(z,p,x,y,w){
    oval(z,night,x,y,w);oval(z,p.brick,x,y,w-2);oval(z,p.lo,x,y,w-3);
    for(let i=0;i<8;i++)line(z,p.brick,x,y,x+(w-2)*cos(i*PI/4),y+(w-2)*sin(i*PI/4));
    oval(z,night,x,y,3);oval(z,p.high,x,y,1)
  }
  function cart(z,p,r,x,y){
    for(let i=0;i<4;i++){
      const u=x-20+13*i;
      oval(z,p.lo,u,y-13,8,9);oval(z,i%2?'#b24a34':'#ce762e',u,y-14,7,7);
      oval(z,i%2?'#e77d44':'#ffc56a',u-1,y-15,5,6);
      rect(z,'#9b4a2a',u-2,y-20,1,12);rect(z,'#477445',u-2,y-23,4,4)
    }
    rect(z,night,x-30,y-15,60,14);
    for(let i=0;i<3;i++){
      rect(z,p.brick,x-27,y-14+i*4,55,3);rect(z,p.high,x-27,y-14+i*4,55)
    }
    for(const d of signs){
      rect(z,p.lo,x+25*d,y-16,3,13);rect(z,p.high,x+25*d,y-16,1,12);
      wheel(z,p,x+16*d,y,9)
    }
    line(z,night,x+25,y-5,x+47,y+1,3)
  }
  function fabric(z,live,x,y,u,v,sheets=false){
    const d=round((u-x)*.11);
    cable(z,night,x,y,u,v,d);cable(z,'#ffc07b',x,y-1,u,v-1,d);
    const count=round((u-x)/(sheets?28:13));
    for(let i=0;i<count;i++){
      const f=(i+.5)/count,a=round(lerp(x,u,f)),b=round(lerp(y,v,f)+d*4*f*(1-f));
      if(sheets)live.push(['linen',a,b,13,i]);
      else{
        const color=['#fbcd7e','#c33242','#66a4a2'][i%3];
        poly(z,night,[a-5,b,a+6,b,a+2,b+13]);
        poly(z,color,[a-4,b,a+5,b,a+2,b+11]);rect(z,flax,a-3,b,7)
      }
    }
  }
  function farm(z,p,r,live,kind){
    if(kind==='orchard'){
      tree(z,p,r,-19,216,false);cart(z,p,r,30,206);
      const x=49,y=147;
      rect(z,inkstone,x,y,3,61);rect(z,p.high,x,y,1,61);
      line(z,inkstone,x-14,y+13,x+16,y+9,3);
      poly(z,p.brick,[x-9,y+8,x+9,y+8,x+5,y+19,x+12,y+30,x-9,y+28,x-5,y+17]);
      oval(z,night,x+1,y+2,9,8);oval(z,'#ffb454',x+1,y+2,7,7);
      rect(z,night,x-3,y,2,2);rect(z,night,x+4,y,2,2);
      rect(z,night,x-10,y-6,23,3);rect(z,night,x-5,y-12,12,7);rect(z,brass,x-5,y-8,12,2);
      live.push(['sparrow',x,y-12,60]);
      return
    }
    if(kind==='farm'){
      const y=152,w=58;
      blocks(z,p,r,-w,y,2*w,65);
      for(let i=-w+1;i<w;i+=8){
        rect(z,'#783237',i,y,7,61);rect(z,'#ac4540',i,y,4,61)
      }
      rect(z,p.high,-w,y+9,w*2,4);
      windowLight(z,p,live,0,211,39,48,false);
      poly(z,night,[-69,y+3,-48,y-28,-7,y-60,45,y-38,67,y+3]);
      for(let i=0;i<10;i++){
        const h=round(62*(1-i/10)),x=-7-i*6,u=-7+i*7;
        line(z,i%3?'#e89e53':'#bc6941',x,y-h,u,y-h,5);
        rect(z,flax,x,y-h,5);
        for(let j=x+3;j<u;j+=5)rect(z,r()<.4?'#d88544':'#f0ad58',j,y-h,3,r(2,9))
      }
      for(let i=-1;i<=1;i++){
        const x=i*30+(i?-3:0);
        if(!i){roof(z,p,r,x,131,17,16);windowLight(z,p,live,x,148,12,18)}
        else windowLight(z,p,live,x,190,10,18)
      }
      cart(z,p,r,21,205);
      live.push(['sparrow',-6,92,62]);
      return
    }
    village(z,p,r,live,'hut');
    for(const d of signs){rect(z,night,d*68,147,3,63);rect(z,p.high,d*68,148,1,62)}
    fabric(z,live,-67,149,69,153,true)
  }
  function market(z,p,r,live){
    for(const d of signs){
      blocks(z,p,r,d*63-4,120,9,96);trim(z,p,d*63-7,118,15);
      rect(z,night,d*63,103,2,16);speck(z,d*63,103,2,flax)
    }
    fabric(z,live,-63,110,64,104);
    for(let j=0;j<2;j++){
      const a=-58+j*61,y=139+j*11;
      rect(z,inkstone,a,y,54,215-y);
      rect(z,p.lo,a+3,y+19,48,50);rect(z,p.high,a,y,54);
      for(let i=0;i<8;i++){
        const x=a+7*i,c=i%2?'#edc988':j?'#51828c':'#bb2e46';
        poly(z,c,[x,y,x+6,y,x+7,y+15,x-1,y+15]);rect(z,i%2?flax:p.high,x,y+10,7,2);
        rect(z,night,x,y+15,7);oval(z,c,x+3,y+17,3,4)
      }
      for(let k=0;k<14;k++){
        const x=a+round(r(5,48)),b=y+round(r(29,35));
        oval(z,j?'#cd3840':'#ff9043',x,b,3,2);rect(z,flax,x-1,b-1)
      }
      rect(z,p.brick,a,y+36,54,4);rect(z,p.high,a,y+36,54);
      for(let i=0;i<3;i++){
        const x=a+6+i*22;
        if(i===1)continue;
        rect(z,night,x-3,y+17,7,9);rect(z,p.fire,x-2,y+18,5,7);rect(z,p.sun,x-1,y+18,3,6);
        live.push(['light',x,y+21,21])
      }
    }
    cart(z,p,r,-35,205);live.push(['sparrow',62,113,54])
  }
  function inn(z,p,r,live,guild){
    const y=guild?91:119;
    blocks(z,p,r,-54,y,109,217-y);
    for(let v=y;v<174;v+=29){
      rect(z,'#ca7451',-54,v,109,25);
      for(let i=-2;i<=2;i++){
        const u=i*21;
        line(z,p.lo,u-11,v+19,u+4,v,2);
        rect(z,night,u-10,v,3,26);
        if(i===0&&v===y&&!state.dim){
          windowLight(z,p,live,u,v+23,15,21);
          live.push(['watcher',u,v+22,13])
        }else if(i!==-2||v!==y)windowLight(z,p,live,u,v+23,9,17,r()>.22)
      }
      trim(z,p,-59,v+24,119)
    }
    for(const d of signs){
      const x=37*d;
      rect(z,p.lo,x-14,y-3,26,69);
      roof(z,p,r,x,y-2,21,guild?42:24,guild&&d===1);
      for(let i=0;i<2;i++)windowLight(z,p,live,x,y+22+i*29,10,18);
      line(z,night,52*d,y+21,72*d,y+27,3);
      chain(z,67*d,y+25,9,p.brick);oval(z,night,67*d,y+41,10,11);
      oval(z,d>0?'#b82e3f':'#436473',67*d,y+41,8,9);
      speck(z,67*d,y+41,4,flax)
    }
    roof(z,p,r,0,y,29,guild?34:24);
    windowLight(z,p,live,0,215,24,41,false);
    fabric(z,live,-59,152,60,147);
    if(guild)live.push(['flag',38,y-67,29]);
    else live.push(['smoke',-13,y-14]);
    for(const d of signs)foliage(z,r,p.leaf,d*52,y+62,17,4)
  }
  function column(z,p,r,x,y,w,broken){
    blocks(z,p,r,x-w,y,w*2,218-y);
    for(const j of [y,y+6,200])trim(z,p,x-w-3,j,w*2+6);
    for(const s of signs){
      rect(z,p.lo,x+s*(w-3),y+10,2,189-y);
      if(broken)strand(z,r,x+s*w,y+3,r(16,57),p.leaf)
    }
    if(broken){
      for(let i=-w;i<w;i+=4)rect(z,p.stone,x+i,y-r(2,16),4,17);
      foliage(z,r,p.leaf,x,y+2,w+4,5)
    }
  }
  function arcade(z,p,r,live,w,y,broken){
    for(let i=-w;i<=w;i++){
      const u=round(Math.sqrt(w*w-i*i)),v=y-u;
      if(broken&&i<14&&i>-7)continue;
      rect(z,night,i,v-12,1,14);rect(z,p.stone,i,v-10,1,9);rect(z,p.high,i,v-12,1,2);
      rect(z,p.brick,i,v-4,1,2);
      if(i%7===0)line(z,p.lo,i,v,i+round(i*.23),v-11,2);
      if(i%8===1&&r()>.37)strand(z,r,i,v,r(16,44),p.leaf)
    }
    for(const d of signs)column(z,p,r,d*(w+4),y-7,10,true);
    if(!broken){
      chain(z,0,y-w,28,p.brick);glow(z,0,y-w+30,22,p.fire,.7);
      oval(z,p.frost,0,y-w+31,3,4);
      live.push(['light',0,y-w+30,18])
    }
  }
  function abbey(z,p,r,live,kind){
    if(kind==='arch')arcade(z,p,r,live,54,119,true);
    else if(kind==='wreck'){
      for(let i=-2;i<=2;i++){
        const y=round(r(148,182));
        blocks(z,p,r,i*25-12,y,24,218-y);
        if(i!==1)windowLight(z,p,live,i*25,y+31,12,25,false);
        foliage(z,r,p.leaf,i*25,y,14,6)
      }
      for(let j=0;j<3;j++){
        const x=-57+j*43;
        line(z,p.lo,x,156,x+39,102+j*14,4);
        line(z,p.high,x,156,x+39,102+j*14);
        strand(z,r,x+32,114+j*14,r(18,41),p.leaf)
      }
    }else{
      for(let j=-1;j<=1;j++){
        const x=j*38,y=round(r(112,158));
        column(z,p,r,x,y,j?9:13,true);
        if(j!==1)cable(z,p.lo,x,y,x+38,y+12,22,2)
      }
    }
    for(let n=0;n<9;n++){
      const x=round(r(-73,72)),y=round(r(192,210));
      rect(z,p.lo,x,y,round(r(9,22)),218-y);
      rect(z,p.high,x,y,11);
      if(state.id===1&&n%2===0){
        live.push(['spirit',x,y-45,12]);
        rect(z,p.high,x+4,y-9,2,10);oval(z,p.fire,x+5,y-10,4,2)
      }
    }
  }
  function keep(z,p,r,live,x,y,w,castle){
    const ruins=state.id===1,choir=state.id===2;
    if(ruins)y+=round(r(18,47));
    const b=y+23;
    blocks(z,p,r,x-w,y,2*w,216-y);
    for(const d of signs){
      rect(z,p.lo,x+(w-5)*d,y,4,211-y);
      rect(z,p.brick,x+(w-5)*d,y,1,211-y)
    }
    for(let k=b;k<194;k+=31){
      trim(z,p,x-w-2,k+1,w*2+4);
      for(let j=-1;j<=1;j++)windowLight(z,p,live,x+j*round(w*.56),k-2,w>20?9:7,17,!ruins&&!choir&&r()>.2)
    }
    if(ruins){
      for(let j=-w;j<w-5;j+=6)blocks(z,p,r,x+j,y-round(r(3,23)),6,23);
      foliage(z,r,p.leaf,x,y+3,w,8);
      for(let i=0;i<9;i++)strand(z,r,x+r(-w,w),y,r(6,72),p.leaf)
    }else{
      roof(z,p,r,x,y,w+5,round(w*1.8),!choir);
      if(!choir)live.push(['flag',x+1,y-round(w*1.8)-23,castle?26:18])
    }
    if(castle&&!ruins&&!choir){
      for(let k=-1;k<=1;k+=2){
        const u=x+k*(w-1);
        poly(z,night,[u-6,y+29,u+7,y+29,u+7,y+76,u,y+85,u-6,y+76]);
        poly(z,'#aa2937',[u-5,y+30,u+6,y+30,u+6,y+76,u,y+83,u-5,y+76]);
        rect(z,brass,u-6,y+30,13,2);speck(z,u,y+53,4,flax);
        rect(z,brass,u,y+41,1,24)
      }
    }
  }
  function citadel(z,p,r,live,court){
    const ruins=state.id===1,flesh=state.id===2;
    if(court){
      for(const d of signs)keep(z,p,r,live,110*d,72+(d===1?14:0),19,true);
      keep(z,p,r,live,0,49,25,true)
    }
    const w=court?76:46,y=court?105:125;
    blocks(z,p,r,-w,y,w*2,218-y);
    for(let j=-w;j<w-6;j+=11)blocks(z,p,r,j,y-7,7,9);
    if(court){
      for(const d of signs)keep(z,p,r,live,65*d,91,22,true)
    }else roof(z,p,r,0,y,w+3,43);
    const vy=y+25;
    oval(z,night,0,vy,22);oval(z,p.brick,0,vy,19);oval(z,inkstone,0,vy,17);
    for(let i=0;i<10;i++){
      const a=i*tau/10;
      line(z,p.stone,0,vy,round(16*cos(a)),vy+round(16*sin(a)),2);
      oval(z,state.dim?p.stone:p.fire,round(11*cos(a)),vy+round(11*sin(a)),2,3);
      if(!state.dim)rect(z,p.frost,round(11*cos(a)),vy+round(11*sin(a)),2)
    }
    if(!state.dim){
      oval(z,p.frost,0,vy,5);glow(z,0,vy,51,p.fire,.41);
      live.push(['light',0,vy,38])
    }
    arch(z,0,218,54,218-vy-21,inkstone);
    arch(z,0,218,50,218-vy-24,p.high);
    arch(z,0,218,46,218-vy-26,night);
    for(let i=-18;i<=18;i+=6){
      const h=round(10+Math.sqrt(360-i*i));
      rect(z,p.lo,i,177,3,h-5);rect(z,p.brick,i,177,1,h-5)
    }
    for(const d of signs){
      const x=35*d;
      column(z,p,r,x,vy+1,7,ruins);
      if(!state.dim){
        glow(z,x,vy+5,30,p.fire,.45);rect(z,p.frost,x-2,vy,4,8);
        live.push(['light',x,vy,21])
      }
      if(ruins){
        tree(z,p,r,x+d*49,214,true);
        foliage(z,r,p.leaf,x,vy,18,8);strand(z,r,x-5,vy,56,p.leaf)
      }
    }
    if(flesh){
      for(const d of signs){
        for(let n=0;n<7;n++){
          const x=d*round(r(45,121));
          cable(z,night,x,216,d*14,vy-39,26,10);
          cable(z,p.stone,x+1,216,d*14+1,vy-39,26,7);
          cable(z,p.high,x+2,216,d*14+2,vy-39,26,2)
        }
        organ(z,r,p,live,85*d,135,18)
      }
      maw(z,r,p,live,0,vy,31)
    }
  }
  function organ(z,r,p,live,x,y,w){
    for(let j=0;j<9;j++){
      const u=x+round(r(-w,w)),v=x+r(-w*2.3,w*2.3),a=r(-22,22);
      cable(z,night,u,y,v,214,a,6);cable(z,p.stone,u+1,y,v+1,214,a,4);cable(z,p.brick,u+2,y,v+2,214,a,1)
    }
    oval(z,night,x,y,w+3,w+12);
    for(let j=0;j<31;j++){
      const a=j*2.4,b=r(.25,.91),u=round(x+w*cos(a)*b),v=round(y+(w+13)*sin(a)*b);
      const h=round(r(3,w*.36));
      oval(z,p.lo,u,v,h+1,h+3);oval(z,r()>.45?p.stone:p.brick,u,v,h,h+1);
      rect(z,p.high,u-h+2,v-h+1,h,2)
    }
    for(const d of signs)for(let i=0;i<6;i++){
      const u=x+d*(w+round(r(-6,4))),v=y-w-6+i*9;
      line(z,p.lo,u,v,u-d*w*.6,v+7,4);
      line(z,'#d29280',u,v,u-d*w*.6,v+7,2);
      line(z,'#ffbd84',u,v,u-d*5,v+2)
    }
    live.push(['heart',x,y,w])
  }
  function maw(z,r,p,live,x,y,w){
    for(let j=0;j<20;j++){
      const a=tau*j/20,u=round(x+cos(a)*w),v=round(y+.76*w*sin(a));
      oval(z,night,u,v,8,7);oval(z,p.stone,u,v,6,6);oval(z,p.high,u-1,v-2,4,3)
    }
    oval(z,night,x,y,w,w*.66);
    for(const s of signs)for(let j=-w+3;j<w;j+=5){
      const v=y+s*round(.6*Math.sqrt(w*w-j*j)),u=x+j;
      poly(z,'#e3b990',[u-2,v,u+3,v,u,v-s*r(4,12)]);
      line(z,'#ab5f64',u-2,v,u,v-s*4)
    }
    live.push(['eye',x,y,w])
  }
  function monster(z,p,r,live,kind){
    if(kind==='heart'){
      for(const s of signs){
        const x=s*46;
        column(z,p,r,x,124,8,true);
        for(let j=0;j<4;j++){
          const h=r(7,34);
          cable(z,night,x,123+j*10,0,92,h,7);
          cable(z,p.brick,x,123+j*10,0,92,h,3)
        }
      }
      organ(z,r,p,live,0,121,27)
    }else{
      const arch=kind==='organ';
      for(let d=-1;d<=1;d+=2){
        for(let i=0;i<7;i++){
          const x=d*(28+i*7),y=123+i*8,h=round(r(26,51));
          cable(z,night,x,217,x-d*18,y,-11,10);
          cable(z,p.brick,x+1,217,x-d*18+1,y,-11,7);
          cable(z,'#cd7f6a',x,214,x-d*18,y,-11,4);
          poly(z,'#f1c99b',[x-d*18,y,x-d*12,y+9,x-d*11,y-h]);
          line(z,p.lo,x-d*19,y,x-d*11,y-h)
        }
      }
      if(arch){
        organ(z,r,p,live,0,119,29);maw(z,r,p,live,0,121,25)
      }
    }
  }
  function watermill(z,p,r,live,kind){
    const intact=kind==='wheel',bridge=kind==='bridge'||kind==='aqueduct';
    if(bridge){
      arcade(z,p,r,live,56,131,kind==='bridge');
      for(const d of signs){
        const u=45*d;
        column(z,p,r,u,88,9,true);
        line(z,p.lo,u,91,12*d,111,3)
      }
      if(kind==='aqueduct'){
        blocks(z,p,r,-74,66,148,17);trim(z,p,-78,62,156);
        for(let i=0;i<9;i++){
          const x=-64+i*16;blocks(z,p,r,x,52,6,12);strand(z,r,x,78,r(9,43),p.leaf)
        }
        live.push(['water',16,71,18])
      }
      return
    }
    const y=intact?108:128;
    blocks(z,p,r,-62,y,86,218-y);
    for(let i=0;i<6;i++){
      const x=-61+i*14;
      const h=i%2===1?round(r(5,21)):3;
      blocks(z,p,r,x,y-h,12,h);strand(z,r,x,y,r(21,47),p.leaf)
    }
    trim(z,p,-68,y,103);
    for(let j=0;j<2;j++){
      for(let i=0;i<4;i++)windowLight(z,p,live,-49+i*20,y+32+j*35,11,22,false);
      trim(z,p,-64,y+32+j*35,93)
    }
    if(intact){
      roof(z,p,r,-29,y-9,37,48);
      const cx=-29,cy=y+3;
      oval(z,night,cx,cy,18);oval(z,p.high,cx,cy,16);oval(z,p.lo,cx,cy,14);
      for(let i=0;i<12;i++)rect(z,p.rim,cx+12*cos(i*PI/6),cy+12*sin(i*PI/6));
      line(z,p.fire,cx,cy,cx-6,cy-6,2);line(z,p.frost,cx,cy,cx+8,cy-5);
      chain(z,17,y+4,61,p.high);
      live.push(['water',22,115,8]);live.push(['wheel',33,160,42])
    }else{
      line(z,p.lo,-42,y+2,18,y-44,6);line(z,p.high,-42,y+2,18,y-44);
      line(z,p.lo,-10,y-50,53,y+2,4);
      column(z,p,r,37,141,17,true);trim(z,p,17,131,48);
      live.push(['water',57,137,12]);live.push(['spirit',-26,140,12])
    }
    for(const d of signs)foliage(z,r,p.leaf,d*45,195,17,11)
  }
  function wreckage(z,p,r,live){
    const a=round(r(-15,15));
    line(z,night,a-18,83,a+8,202,5);line(z,p.high,a-18,83,a+8,202);
    line(z,p.lo,a-48,120,a+45,89,5);line(z,p.high,a-48,120,a+45,89);
    cable(z,p.lo,a-16,87,-73,182,13);cable(z,night,a-16,87,74,159,6,2);
    for(let j=-43;j<=36;j+=4){
      const y=104-floor(j*.34),h=round(r(13,37)+18*sin(j*.06));
      poly(z,p.stone,[a+j,y,a+j+4,y,a+j+9,y+h-2,a+j+6,y+h+9]);
      rect(z,p.brick,a+j,y,2,4);
      if(r()>.69)strand(z,r,a+j,y,r(13,39),p.leaf)
    }
    for(let i=0;i<8;i++){
      const x=-70+i*4,u=72-i*3,y=161+i*6;
      line(z,night,x,y+13,u,y,6);
      line(z,i%3===0?p.high:p.stone,x,y+13,u,y,3)
    }
    for(let i=0;i<5;i++){
      const x=-47+i*23,y=185-2*i;
      oval(z,p.brick,x,y,6);oval(z,night,x,y,4);oval(z,p.high,x,y,3)
    }
    foliage(z,r,p.leaf,-51,172,22,9);strand(z,r,-65,162,44,p.leaf);
    chain(z,51,113,42,p.brick);live.push(['spirit',51,155,13]);
    live.push(['spirit',-23,147,16])
  }
  function basilica(z,p,r,live,kind){
    const rose=kind==='basilica',h=rose?64:92;
    if(kind==='gut'){
      abbey(z,p,r,live,'wreck');
      for(const d of signs)column(z,p,r,51*d,123,7,true);
      cable(z,night,-57,95,53,102,9,5);
      cable(z,p.brick,-57,95,53,102,9,3);
      for(let i=-2;i<=2;i++){
        const x=20*i,y=round(128+15*cos(i*7.4));
        chain(z,x,102,y-102,p.high);
        oval(z,night,x,y,8,12);oval(z,p.brick,x,y,6,11);
        line(z,'#f69f8b',x-3,y-6,x-5,y+3);
        for(let j=0;j<3;j++)line(z,p.lo,x-2+j,y+4,x-5+j*4,y+24);
        live.push(['heart',x,y,8])
      }
      return
    }
    blocks(z,p,r,-51,h+27,102,191-h);
    for(const d of signs)keep(z,p,r,48*d,h+3+round(r(-18,22)),14,false);
    for(let j=-1;j<=1;j++){
      const x=j*22,y=h+59;
      windowLight(z,p,live,x,y+48,13,42,false);
      if(!state.dim){
        arch(z,x,y+47,8,34,'#950f49');
        arch(z,x,y+41,4,27,p.fire);
        rect(z,night,x-1,y+15,2,34);
        live.push(['light',x,y+23,19])
      }
      for(let i=0;i<4;i++){
        rect(z,p.brick,x-4,y+18+i*5,9,2);
        rect(z,p.high,x-2,y+18+i*5,4)
      }
    }
    trim(z,p,-50,h+53,100);roof(z,p,r,0,h+22,38,45);
    for(const d of signs){
      const x=d*47,v=rose?87:103;
      for(let i=0;i<3;i++){
        const u=x+(i-1)*8;
        rect(z,p.high,u-1,v-5,3,16);
        rect(z,state.dim?night:p.fire,u,v-4,2,13)
      }
      for(let j=0;j<3;j++){
        const u=x+d*(16+j*5),y=v+20+j*9;
        cable(z,night,x,y,u,y-21,18,5);
        cable(z,p.high,x+1,y,u,y-21,16,2);
        poly(z,'#ea9794',[u-3,y-18,u+3,y-18,u+10*d,y-41])
      }
    }
    if(rose){
      const y=h+31;
      oval(z,night,0,y,32);oval(z,p.high,0,y,30);oval(z,p.lo,0,y,28);
      for(let i=0;i<16;i++){
        const t=PI*i/8,x=20*cos(t),v=y+20*sin(t);
        oval(z,p.brick,x,v,5,6);oval(z,p.fire,x,v,3,4);
        line(z,p.lo,0,y,27*cos(t+.2),y+27*sin(t+.2),2)
      }
      maw(z,r,p,live,0,y,16);
      for(const d of signs){
        for(let j=0;j<5;j++){
          const x=d*(j*8+6);
          cable(z,p.lo,x,211,d*34,y,-3,7);cable(z,p.brick,x,211,d*34,y,-2,2);
          cable(z,p.high,x-2,211,d*34,y,-3)
        }
      }
    }else{
      for(let i=0;i<5;i++){
        const x=round(r(-60,57)),y=round(r(66,89)),d=x<0?-1:1;
        cable(z,night,0,h+23,x,y,19,6);cable(z,p.high,0,h+24,x,y,17,3);
        poly(z,'#d68989',[x-3,y+3,x+5,y+3,x+16*d,y-29])
      }
      organ(z,r,p,live,0,h+21,19)
    }
  }
  function bellpost(z,p,r,live,small){
    const w=small?27:35,y=small?132:81;
    if(!small){
      blocks(z,p,r,-w,y+56,2*w,80);
      for(let i=-1;i<=1;i++)windowLight(z,p,live,i*22,y+90,13,31);
      for(const d of signs){
        blocks(z,p,r,d*w-6,y-16,10,214-y+16);
        roof(z,p,r,d*w,y-9,11,36);
        windowLight(z,p,live,d*w,y+18,8,23)
      }
    }else{
      blocks(z,p,r,-w-2,189,2*w+5,27);trim(z,p,-w-6,185,2*w+13);
      oval(z,night,0,187,w-2,4);oval(z,p.rim,0,187,w-5,2)
    }
    for(const d of signs){
      rect(z,night,w*d-4,y-3,9,61);rect(z,p.brick,w*d-3,y,6,59);
      rect(z,p.high,w*d-2,y,2,62);trim(z,p,w*d-6,y+51,13)
    }
    roof(z,p,r,0,y,w+8,small?24:57,!small);
    chain(z,0,y+4,small?31:9,p.high);
    if(small){
      rect(z,night,-9,y+33,18,15);rect(z,p.brick,-7,y+35,14,12);
      for(let i=0;i<2;i++)rect(z,p.high,-7,y+37+i*8,14);
      live.push(['sparrow',0,y-26,60])
    }else{
      trim(z,p,-41,y+51,83);
      oval(z,night,0,y+41,6);oval(z,brass,-1,y+42,4);
      oval(z,p.lo,0,y+23,13,14);
      poly(z,p.lo,[-13,y+21,13,y+21,20,y+39,-20,y+39]);
      oval(z,p.high,0,y+23,11,11);
      poly(z,brass,[-11,y+21,10,y+21,16,y+37,-16,y+37]);
      rect(z,flax,-6,y+16,4,20);rect(z,flax,-16,y+34,32,2);
      live.push(['flag',1,y-80,22]);
      fabric(z,live,-54,149,52,148);
      if(!state.dim)live.push(['light',-3,y+23,29])
    }
    foliage(z,r,p.leaf,-w,206,24,9);foliage(z,r,p.leaf,w,206,27,8)
  }
  function ferry(z,p,r,live){
    const w=65,y=186;
    for(const d of signs){
      const x=d*55;
      blocks(z,p,r,x-4,103,8,111);trim(z,p,x-6,100,12);
      roof(z,p,r,x,105,10,20);
      line(z,p.brick,x,106,x-d*17,111,2);
      chain(z,x-d*14,111,17,p.high);
      oval(z,night,x-d*14,132,6,7);oval(z,p.fire,x-d*14,132,4,5);
      oval(z,p.sun,x-d*14,132,2,4);
      live.push(['light',x-d*14,132,24])
    }
    cable(z,night,-55,105,55,105,26,2);
    for(let i=-1;i<2;i++){
      rect(z,p.lo,22*i,157,4,28);rect(z,p.high,22*i,157,1,23)
    }
    poly(z,night,[-42,158,-23,140,28,138,43,161]);
    poly(z,p.brick,[-37,156,-22,140,27,140,36,159]);
    for(let i=0;i<4;i++)rect(z,i===0?p.rim:p.lo,-21-i*5,140+i*5,47+i*10,2);
    for(let j=0;j<21;j++){
      const x=-w+round(j*.8),t=y+j;
      cable(z,j%4===0?p.high:j%4===1?p.brick:p.lo,x,t-19,-x,t-19,12)
    }
    for(let k=0;k<31;k++){
      const x=round((.5-r())*142),h=round(r(3,27));
      line(z,p.brick,x,213,x+4,213-h);line(z,p.rim,x+4,213-h,x+5,209-h)
    }
  }
  function pipes(z,p,r,live){
    for(let j=-6;j<=6;j++){
      const h=round(54+65*Math.pow(abs(j)*.16,2)+r(-8,12)),x=j*10;
      blocks(z,p,r,x-5,h,9,216-h);
      rect(z,p.high,x-3,h,2,200-h);
      trim(z,p,x-7,h-4,14);oval(z,night,x,h-4,7,2);
      rect(z,p.fire,x-1,h+21,4,16);rect(z,p.sun,x,h+22,1,14);
      if(j%2===0&&!state.dim)live.push(['light',x,h+29,12])
    }
    for(const d of signs){
      cable(z,night,0,208,d*64,121,-10,7);cable(z,p.brick,0,208,d*64,121,-10,3);
      for(let i=0;i<6;i++){
        const x=10*i*d,y=170-8*i;
        poly(z,'#fba5c6',[x-2,y+17,x+3,y+17,x-5*d,y-4])
      }
    }
    maw(z,r,p,live,0,151,25)
  }
  function landmark(z,r,live,kind){
    const p=state.p;
    if(kind==='farm'||kind==='orchard'||kind==='washing')return farm(z,p,r,live,kind);
    if(kind==='belfry'||kind==='well')return bellpost(z,p,r,live,kind==='well');
    if(kind==='ferry')return ferry(z,p,r,live);
    if(kind==='pipes')return pipes(z,p,r,live);
    if(kind==='market')return market(z,p,r,live);
    if(kind==='inn'||kind==='guild')return inn(z,p,r,live,kind==='guild');
    if(kind==='ship')return wreckage(z,p,r,live);
    if(['wheel','bridge','canal','aqueduct'].includes(kind))return watermill(z,p,r,live,kind);
    if(['basilica','gut','splice'].includes(kind))return basilica(z,p,r,live,kind);
    if(['house','barn','hut','mill'].includes(kind))village(z,p,r,live,kind);
    else if(kind==='oak'||kind==='dead')tree(z,p,r,0,217,kind==='dead');
    else if(kind==='tower'||kind==='spire')keep(z,p,r,live,0,round(r(67,101)),22,false);
    else if(kind==='arch'||kind==='wreck'||kind==='ruin')abbey(z,p,r,live,kind);
    else if(kind==='chapel'||kind==='keep')citadel(z,p,r,live,kind==='keep');
    else monster(z,p,r,live,kind)
  }
  function millRotor(z,p,angle,n,water){
    if(water){
      for(let j=0;j<12;j++){
        const d=j*PI/6+angle,dx=cos(d),dy=sin(d);
        const at=(m,s)=>[dx*m-dy*s,dy*m+dx*s];
        if(j%2){
          line(z,night,-1,-1,...at(n-1,-1),4);line(z,p.brick,0,0,...at(n,0),2)
        }
        const v=d+PI/6;
        for(let l=0;l<3;l++){
          const h=n-l*3-2;
          line(z,[night,p.brick,night][l],...at(h,0),cos(v)*h,sin(v)*h,3)
        }
        line(z,p.lo,...at(n+3,-4),...at(n+3,4),3);
        line(z,p.high,...at(n+3,-4),...at(n+3,4))
      }
      oval(z,night,0,0,8);oval(z,p.high,0,0,5);oval(z,p.lo,0,0,3)
    }else{
      for(let i=0;i<4;i++){
        const d=angle+PI*.5*i,c=cos(d),s=sin(d);
        const at=(h,v)=>[h*c-v*s,h*s+v*c];
        poly(z,inkstone,[...at(11,0),...at(n,0),...at(n,11),...at(11,9)]);
        poly(z,'#c88b61',[...at(12,1),...at(n-1,1),...at(n-1,9),...at(12,7)]);
        line(z,night,0,0,...at(n+2,0),2);
        line(z,'#edd996',0,0,...at(n,0));
        for(let j=16;j<n;j+=7)line(z,'#674146',...at(j,0),...at(j,9))
      }
      oval(z,night,0,0,6);oval(z,brass,0,0,4);oval(z,inkstone,0,0,2)
    }
  }
  function animate(z,items,x,t,w){
    const p=state.p;
    for(const item of items){
      const [type,u,y,n,i]=item;
      const a=x+u,k=t+u*.27;
      const extent=type==='sparrow'?80:type==='heart'?n*1.7:type==='light'?n:Math.max(37,(n||0)+6);
      if(abs(a)>w*.5+extent)continue;
      if(type==='light'){
        if(!state.dim)glow(z,a,y,n,p.fire,.22+.11*sin(k*4.22)+.08*cos(k*2.5))
      }else if(type==='water'){
        for(let j=0;j<n;j+=2){
          const h=218-y,b=round((t*(64+j)+j*13)%h);
          rect(z,j%3?'#297691ab':'#99ffeb8e',a+j,y,2,h);
          rect(z,'#ddffe688',a+j,y+b,1,Math.min(8,h-b));
          rect(z,'#9feccc',a+j,214-2*sin(k*9+j),3,3)
        }
        glow(z,a+n*.5,212,23,p.fire,.45)
      }else if(type==='wheel'||type==='mill'){
        const water=type==='wheel';
        state[type]??=rotatingSprite(n+6,water?6:4,water?48:81,
          (c,angle)=>millRotor(c,p,angle,n,water));
        state[type](z,a,y,water?k*.27:state.dim?.52:t*.53)
      }else if(type==='linen'){
        const tone=['#f4d08d','#6e7189','#ca5247','#eadbb6','#729a8b'][i%5];
        const sway=sin(k*4+i)*.8+1.4;
        for(let j=0;j<5;j++){
          const shift=round(j*sway*.4),l=j===0&&i%2===0?9:6;
          rect(z,night,a-l+shift-1,y+j*4,2*l+2,5);
          rect(z,tone,a-l+shift,y+j*4,2*l,4);
          rect(z,'#52193157',a-3+shift,y+j*4,2,4)
        }
        rect(z,night,a-5,y-2,2,5);rect(z,night,a+4,y-2,2,5)
      }else if(type==='watcher'||type==='sparrow'){
        // Trigger by proximity, but finish the movement in seconds even
        // if the player stops or reverses the instant the bird takes off.
        const key=item[5];
        let start=state.reactions.get(key);
        if(start===undefined&&abs(a-state.player)<90)state.reactions.set(key,start=t);
        const age=start===undefined?0:calm?.matches?2:Math.max(0,t-start);
        if(type==='watcher'){
          const v=y-7+round(smooth(0,.27,age)*10);
          if(v<y){oval(z,night,a,v,2,2);rect(z,night,a-3,v+2,6,y-v)}
          const open=round(n*.5*smooth(.14,.3,age));
          if(open)for(const d of signs){
            const b=a+(d<0?-round(n*.5):round(n*.5)-open);
            rect(z,p.lo,b,y-13,open+1,15);rect(z,p.brick,b,y-8,open)
          }
        }else if(age<1.36){
          const b=a+round(age*55),v=y-2-round(age*86);
          oval(z,night,b,v,3,1);rect(z,night,b+1,v-3,2,3);
          for(const d of signs)line(z,night,b,v,b+d*4,v+(age?round(sin(age*22)*3):0))
        }
      }else if(type==='smoke'){
        if(!state.dim)for(let i=0;i<6;i++){
          const v=(k*.22+i/6+50)%1;
          oval(z,'#eddac624',a+v*v*26+sin(v*5)*3,y-46*v,2+v*8,2+v*4)
        }
      }else if(type==='flag'){
        for(let i=0;i<n;i++){
          const b=y+round(sin(3*t-i*.3)*i*.12+i*.08),h=round(10-7*i/n);
          rect(z,inkstone,a+i,b-1,1,h+2);
          rect(z,i%9<5?'#ab2737':'#cf433f',a+i,b,1,h);
          rect(z,p.high,a+i,b)
        }
        speck(z,a+5,y+4,2,flax)
      }else if(type==='spirit'){
        const b=round(y+sin(k)*4);
        glow(z,a,b,15,p.fire,.46+.13*sin(t+u));
        oval(z,p.frost,a,b,1,2);line(z,p.fire,a,b+1,a+3*sin(t+u),b+7)
      }else if(type==='eye'){
        const b=round(sin(k*.63)*n*.25),h=round(8*smooth(.97,.75,cos(t*1.48+u)));
        oval(z,'#a52238',a+b,y,11,h);oval(z,'#ff7144',a+b,y,7,h*.88);
        oval(z,night,a+b,y,2,h*.81);
        if(h>2)speck(z,a+b-3,y-2,1,flax);
        glow(z,a+b,y,23,p.fire,.34)
      }else if(type==='heart'){
        const v=(k*1.62+99)%1,s=.37+.52*Math.max(0,sin(v*tau))**4;
        glow(z,a,y,n*1.7,p.fire,s);
        for(let i=0;i<4;i++)rect(z,p.frost,a+sin(i*4.2)*5,y-n*.6+i*7,1,1+3*s)
      }
    }
  }
  function ground(z,r,live,x){
    const {p,id,town}=state,west=town?.west??-2400;
    for(let j=0;j<240;j+=12){
      const h=round(r(42,91)+14*cos((x+j)*.021));
      poly(z,night,[j,222,j+12,222,j+12,225+h*.72,j+3,225+h]);
      rect(z,p.lo,j,225,9,h*.62);rect(z,p.stone,j,225,4,h*.47);
      if(r()>.63)chain(z,j+6,229,h+3,p.brick)
    }
    for(let i=0;i<4;i++){
      const u=i*60;
      rect(z,p.lo,u,240,60,13);
      for(let v=u;v<u+60;v+=6)rect(z,p.stone,v,239,5,11);
      rect(z,night,u,250,60,3)
    }
    for(let j=0;j<26;j++){
      const u=r(2,236),v=r(234,255);
      strand(z,r,u,v,r(8,72),p.leaf);
      if(j%4===0){
        const px=round(u),py=round(v+18);
        oval(z,p.fire,px,py,2,3);rect(z,p.frost,px,py,1,2);
        live.push(['light',px,py,18])
      }
    }
    rect(z,night,0,217,240,18);
    for(let j=0;j<240;j+=15){
      rect(z,p.stone,j,226,14,6);rect(z,p.brick,j,226,11,2);
      if(j%30===0)rect(z,p.high,j,226,8)
    }
    rect(z,p.high,0,217,240,4);rect(z,p.lo,0,221,240,3);
    for(let j=0;j<240;j+=6){
      rect(z,p.brick,j,219,r(1,5),2);
      rect(z,p.stone,j,222,r(2,6));
      if(j%24===0)rect(z,p.lo,j,217,1,3)
    }
    for(let j=0;j<94;j++){
      const u=round(r(1,238)),v=round(r(205,216));
      if(j%3===0)rect(z,p.leaf[1],u,v,2,217-v);
      line(z,p.leaf[j%3+1],u,216,u+cos(u)*3,v+2);
      if(j%5===0)rect(z,id===1?p.fire:p.leaf[4],u,v,2,2);
      if(j%4===0)rect(z,p.frost+'98',u,217,r(1,4))
    }
    for(let i=0;i<3;i++){
      const u=round(25+i*88+r(-13,13));
      foliage(z,r,p.leaf,u,232,17,5);
      if(id===1){
        rect(z,p.rim,u+3,197,1,19);oval(z,p.fire,u+3,197,5,2)
      }else if(id===2){
        for(let j=0;j<4;j++){
          const v=u+4*j-8;
          poly(z,p.brick,[v-3,217,v+2,217,v-2,round(r(197,210))])
        }
      }
    }
    if(!id&&(town?x>=west+240&&x<west+(town.gate-west)*.36:x>=-1920&&x<-720)){
      // The cornfields at the western mills catch the last sunlight.
      for(let j=0;j<240;j+=2){
        const h=round(r(12,25)+4*sin((x+j)*.061)),a=round(r(1,4));
        line(z,r()>.4?'#70403c':'#985336',j,216,j+a,217-h);
        line(z,r()>.5?'#c67c36':'#e89745',j+a,217-h,j+a,212-h);
        rect(z,'#ffe690',j+a,212-h)
      }
    }
    if(x>=(town?.gate??1351)||x<west+470||!id){
      for(let j=0;j<240;j+=24){
        rect(z,night,j,196,5,21);rect(z,p.brick,j,196,3,20);
        rect(z,p.high,j,195,5,2);
        rect(z,night,j,201,24,4);rect(z,p.stone,j,201,24,2)
      }
    }
    if(x===west||x===2160){
      for(let j=0;j<3;j++)chain(z,x===west?4+j*9:236-j*9,227,71-j*12,p.high)
    }
  }
  function platform(z,p,x,y,w,phase){
    const u=round(x-w*.5);
    rect(z,night,u,y-1,w,8);rect(z,p.lo,u+3,y+3,w-6,6);
    rect(z,p.brick,u+1,y,w-2,3);rect(z,p.frost,u,y-1,w,2);
    for(let j=3;j<w-5;j+=9)rect(z,p.stone,u+j,y+2,7,3);
    for(const d of signs){
      const a=round(x+d*(w*.5-8));
      poly(z,night,[a-5,y+7,a+5,y+7,a,y+20]);
      rect(z,p.fire,a-1,y+6,3,6);speck(z,a,y+7,1,p.frost);
      glow(z,a,y+8,15,p.fire,.51+.12*sin(phase));
      rect(z,p.leaf[3],a-4,y-3,6,2)
    }
  }
  function platforms(z,cam,w,t,g){
    const {raid,node}=g.drop,p=(alternate(raid.index,raid.town)?variants:worlds)[raid.index],anchor=round(cam);
    const pulse=calm?.matches?0:3*t;
    for(const [u,h,b] of node.platforms||[])if(abs(u-anchor)<w*.5+b*.5+10)platform(z,p,u-anchor,218-h,b,u+pulse)
  }
  function draw(z,cam,w,t,g){
    if(calm?.matches)t=0;
    const {raid}=g.drop,id=raid.index,dim=!!(raid.extinguished??raid.drained);
    const variant=alternate(id,raid.town);
    if(!state||state.id!==id||state.variant!==variant)reset(id,dim,variant);
    else if(state.dim!==dim){state.pictures.clear();state.dim=dim}
    const src=state.source;
    if(!!src!==!!raid.town||src&&(src.west!==raid.town.west||src.gate!==raid.town.gate||src.size!==raid.town.size))settle(raid.town);
    // A fresh trip to the same shore can reuse the painted buildings, but
    // not the previous visit's frightened birds and shuttered windows.
    if(!state.trip?.has(raid)||g.drop.age<state.lastAge){
      state.trip=new WeakSet([raid]);state.reactions.clear()
    }
    state.lastAge=g.drop.age;state.frame=(state.frame||0)+1;
    const town=state.town;
    z.save();
    const p=state.p,anchor=round(cam),left=anchor-floor(w/2);
    state.player=(g.x??cam)-anchor;
    distant(z,anchor,w,t);
    // Scene-anchored structures move slightly slower than the path. The
    // distant castle catches up with the road as the camera reaches its gate.
    for(const [x,kind] of town?state.route:roads[id]){
      const u=round((x-anchor)*(town ? .94 : .86));
      if(abs(u)>w/2+124)continue;
      const view=picture(x,248,240,124,16,(c,r,live)=>landmark(c,r,live,kind),109384+x*17+id);
      z.drawImage(view.canvas,u-124,-16);animate(z,view.live,u,t,w)
    }
    if(!town&&abs(anchor-2180)<w/2+169){
      const view=picture('keep',338,282,169,58,(c,r,live)=>landmark(c,r,live,'keep'),78301+id);
      z.drawImage(view.canvas,2180-anchor-169,-58);animate(z,view.live,2180-anchor,t,w)
    }
    state.shade??=vertical(z,113,281,[[0,night+'00'],[.4,night+'47'],[.63,night+'aa'],[1,night+'00']]);
    rect(z,state.shade,-floor(w/2),113,w,168);
    for(let j=Math.max(town?town.west/240:-10,floor(left/240));j<=Math.min(9,floor((left+w)/240));j++){
      const x=j*240,bank=picture('bank'+j,240,169,0,-185,(c,r,live)=>ground(c,r,live,x),89401+x+id);
      z.drawImage(bank.canvas,x-anchor,185);animate(z,bank.live,x-anchor,t,w)
    }
    if(dim||raid.drained)rect(z,dim?'#0e0c298f':'#0e0c292a',-floor(w/2),-112,w,464);
    if(!town)platforms(z,cam,w,t,g);
    for(let j=0;j<103;j++){
      const u=round((j*179+t*(id===2?12:4)-anchor*.97+4400)%968-484);
      if(abs(u)>w/2+6)continue;
      const v=round(356-(j*73+t*(id===1?4:13+j%7))%466);
      if(v>155&&v<217&&j%4)continue;
      z.globalAlpha=.49+.37*sin(j+t*1.62);
      if(!(j%5))glow(z,u,v,8,p.fire,.9);
      rect(z,j%3?p.rim:p.frost,u,v,1+j%2,1)
    }
    z.restore()
  }
  return {draw,platforms}
})();
