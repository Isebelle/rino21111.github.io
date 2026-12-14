'use strict';
// All three islands are suspended well above the world. Keep the horizon,
// drifting cloud bank, distant islands, scenery and playable ledge independent.
// Cache the current room and two adjacent rooms. No pixel reads, Canvas rotations or filters.
window.orchardArt=(()=>{
  const deep='#161329',shadow='#281e39',stone='#48304a',rose='#89505a',
    gilt='#e7904c',sun='#ffe19f',pearl='#fff8d6',water='#96fff1';
  const signs=[-1,1],top=-116,high=478;
  const palettes=[
    ['#48326d','#bf729a','#ffc294','#fff3b0','#b56488','#593b67','#ff8d48','#ff8faf',-36,57,25],
    ['#182f54','#5f7995','#f3a47c','#ffd487','#91556b','#3a374e','#ff8934','#ffc567',96,61,30],
    ['#294470','#4fa7ad','#ffe0a5','#f6ffd7','#69a4ab','#345175','#73fbec','#d3fcff',-64,65,21],
    ['#100d27','#44183c','#d44555','#ff975e','#96364d','#351534','#ef3066','#ff8c49',0,78,49],
    ['#111434','#183669','#33a998','#bbf9c6','#367d90','#274669','#4cf9ba','#ffc885',0,61,18]
  ];
  const spring=['#482040','#8f3157','#d84e72','#ff8d93','#ffe4be'];
  const ivy=['#0f2235','#1d3946','#296052','#6e9958','#d9ed85'];
  const amber=['#4b1f34','#873735','#c86832','#f7a03e','#ffe891'];
  const jade=['#0c2034','#103445','#0f635b','#19a37b','#99f699'];
  const dusk=['#17122b','#331330','#6c1633','#a52244','#ff6b54'];
  const leaves=[spring,amber,ivy,dusk,jade];
  // Each landmark has a sky of its own. Last three values locate and size
  // the failing light source, shared by the sky and its fracture animation.
  const skies={
    hives:['#61244c','#c25853','#ffa353','#ffdc83','#d9764b','#612743','#ff871a','#ffe479',15,67,32],
    press:['#40375b','#b06668','#ffbd72','#fff4a3','#a56c73','#463453','#f65343','#fddd74',116,43,31],
    springs:['#243d6a','#51ada8','#ffda96','#fbffcc','#65b6ad','#404974','#81ffcc','#edffbc',-65,71,32],
    spines:['#200f34','#7a2443','#fb6865','#ffb07c','#973850','#4b1f45','#ff3159','#ff743a',-27,63,35],
    lilies:['#202053','#663d91','#de80a3','#ffd6bb','#63538d','#3b3461','#ff87cc','#ffa4bc',28,58,26],
    rookery:['#55304a','#ed7049','#ffce75','#fffca4','#b56748','#61304e','#fbb252','#ffd299',-10,65,43],
    locks:['#17264c','#8d6278','#f3956e','#ffcb87','#955b6e','#453751','#f87446','#fec25d',106,55,32],
    falls:['#23447a','#54baca','#aae6dd','#edffd8','#69a4ab','#275576','#77ffff','#c4ffdb',-75,39,24],
    wheels:['#11173c','#436898','#8ad6cb','#d4eeee','#4b80a1','#28294c','#ffb656','#8fffc9',-84,52,23],
    cistern:['#10142f','#144054','#12778b','#92fcde','#296e85','#182745','#78ffb8','#b3ffee',0,84,33],
    boilers:['#311936','#712d46','#d15032','#ffbd5e','#983c53','#382337','#ff7526','#ffc66c',58,69,43],
    throne:['#16183a','#234562','#33a097','#b9ffcb','#346a81','#1c2543','#60fbca','#baffdd',0,77,35],
    wreck:['#181631','#393252','#93546e','#f6af89','#6c486a','#222641','#ff8b38','#ffc493',116,72,27],
    coral:['#181a54','#1c5a88','#1cabad','#a7f9ca','#4b788d','#15244c','#ff7896','#afffd3',41,45,29],
    stars:['#0e1039','#342b68','#82469f','#db8cc9','#703f8d','#19193d','#a16bff','#95e1ff',-86,56,21],
    chimes:['#141347','#324485','#58aabf','#c3f8ba','#45779f','#262357','#78ffc2','#ffe6b5',72,56,24],
    moon:['#100c2e','#21184b','#533e82','#c698e7','#67538d','#1b1a40','#90bdff','#fae3ff',0,75,55],
    mirrors:['#171246','#663771','#f48178','#ffd796','#804c7d','#311c50','#ff8e73','#fff3af',-44,64,36],
    orrery:['#090b2d','#241e5d','#684794','#f3b4ce','#543872','#241439','#f19cf9','#98ffec',0,80,29],
    sands:['#48245a','#b05162','#fea052','#fae891','#99536a','#4b2c4b','#fb9e41','#ffefa2',66,78,46],
    comets:['#101338','#304b88','#5774bf','#95d5ff','#4a6da3','#17234b','#72c5fe','#afe9ff',98,62,17]
  };
  function groves(c,p,r){
    const kind=p.motif;
    if(kind==='crown')return thicket(c,p,r);
    if(kind==='spines'){
      for(let x=-p.span;x<p.span;x+=round(r(65,116))){
        const y=r(105,169),d=x>0?-1:1;
        rubble(c,r,x,y,44,112,deep,shadow,stone);
        for(let j=0;j<4;j++)branch(c,r,x,y,x+r(-88,53),y-37,x+r(-46,113),r(11,88),r(6,14),1,dusk,19);
        tuft(c,r,x,y-2,58,22,dusk);
        for(let j=0;j<5;j++)tendril(c,r,x+r(-26,33),y,r(22,68),dusk,'#ff3159');
        branch(c,r,x,y+3,x+39*d,174,x+15*d,224,9,1,dusk,13)
      }
      return
    }
    if(kind==='press'){
      mill(c,p,r);
      for(const d of signs)for(let i=0;i<3;i++){
        const x=d*(200+128*i),y=125;
        // Long wooden troughs of fruit spilling toward the cider wheel.
        for(let j=-25;j<=25;j+=5){
          const z=Math.max(1,round(4-abs(j)*.15));
          for(let n=0;n<z;n++){
            const u=x+j+n%2*2,v=y-3-n*5;
            oval(c,j%2?'#ec4238':'#cc3152',u,v,3);rect(c,sun,u-1,v-2,2)
          }
        }
        for(let j=0;j<4;j++)trim(c,x-31+j*2,y+j*5,62-j*4,j===0);
        for(const s of signs)chain(c,x+27*s,-115,y+3);
        tuft(c,r,x-10,141,24,8,ivy);tendril(c,r,x-8,141,39,ivy)
      }
      return
    }
    if(kind==='springs')aqueduct(c,p,r);
    if(kind==='lilies'||kind==='springs'){
      const pond=kind==='lilies',petals=pond?'#ff87a4':'#fffaae';
      for(let x=-p.span+8;x<p.span;x+=round(r(87,133))){
        const y=round(r(137,192)),w=round(r(27,72));
        rubble(c,r,x,y,w,64,deep,shadow,stone);
        oval(c,'#2e6074',x,y-6,w,7);oval(c,water,x,y-8,w-1,4);
        fall(c,r,p,x-w*.68,y-7,round(r(3,9)),122);
        for(let i=0;i<(pond?6:2);i++){
          const u=x+r(-.43,.56)*w;
          lily(c,r,u,y-8,r(14,pond?85:39),petals,pond?'#ffe3bc':'#8effed');
          oval(c,jade[2],u,y-8,11,2)
        }
        tendril(c,r,x+w*.67,y-4,58,ivy,p.light)
      }
      return
    }
    orchard(c,p,r);
    if(kind==='wind')return;
    const hive=kind==='hives';
    for(const side of signs)for(let i=0;i<5;i++){
      const x=side*(61+172*i),y=hive?round(r(115,133)):round(r(82,112));
      if(hive){
        branch(c,r,x+side*91,138,x+side*52,94,x-side*7,97,6,1,bark);
        tuft(c,r,x,94,23,10,amber);line(c,shadow,x,96,x,y+16,2);
        for(let j=0;j<8;j++){
          const w=round(8+12*sin(PI*(j+.3)/8)),v=y+j*5;
          oval(c,shadow,x,v,w+1,5);oval(c,'#b44e20',x,v,w,4);
          oval(c,'#eba92a',x-3,v,w-4,3);rect(c,sun,x-w+3,v-2,w)
        }
        oval(c,deep,x+4,y+25,5,6);glow(c,x-6,y+22,34,gilt,.58);
        p.lights.push({x:x-6,y:y+22,col:'#ffbd34',size:23});
        p.motions.push({x,y:y+27})
      }else{
        // Abandoned messenger towers and high nests.
        const v=y-35;
        rect(c,deep,x-5,v,11,154);rect(c,rose,x-2,v,3,147);
        for(let j=0;j<8;j++){
          rect(c,stone,x-9,v+38+j*14,18,3);rect(c,gilt,x-6,v+38+j*14,5)
        }
        rect(c,shadow,x-13,v,27,29);rect(c,'#c87a43',x-11,v,23,26);
        roof(c,r,x,v,19,24);oval(c,deep,x,v+13,7);trim(c,x-16,v+26,33);
        for(let j=0;j<21;j++)line(c,j%2?rose:gilt,x+r(-16,5),v+25,x+r(-7,16),v+r(18,30));
        for(let j=-1;j<=1;j++)oval(c,pearl,x+6*j,v+18,2,3);
        for(let j=0;j<3;j++)tendril(c,r,x-13+j*6,v+30,r(17,41),amber)
      }
    }
  }
  function works(c,p,r){
    const kind=p.motif,brick=['#182035','#394359','#253452','#698187'];
    if(kind==='locks'){
      mill(c,p,r);
      for(const d of signs)for(let q=0;q<4;q++){
        const x=d*(245+172*q);
        for(const s of signs){
          const u=x+48*s;
          masonry(c,r,u-14,23,28,183,brick);trim(c,u-18,22,36,true);
          trim(c,u-17,119,34);chain(c,u,29,151);lozenge(c,u,157,6,13,'#9b5736',gilt);
          for(let j=0;j<4;j++)tendril(c,r,u+r(-12,13),26,r(18,63),ivy)
        }
        fall(c,r,p,x,67,34,168);trim(c,x-38,61,76,true);
        for(let j=-3;j<=3;j++)rect(c,deep,x+10*j,68,4,61)
      }
      return
    }
    if(kind==='falls'){
      aqueduct(c,p,r);
      for(const x of [-693,-580,-370,-194,229,252,412,640,813]){
        const w=round(r(17,37)),y=round(r(-17,46));
        rubble(c,r,x,y,w+28,58,shadow,stone,ivy[2]);
        tuft(c,r,x,y-7,w,14,ivy);fall(c,r,p,x,y-9,w,245)
      }
      return
    }
    if(kind==='wreck'){
      for(let x=-771;x<872;x+=253){
        const y=round(r(94,174)),mast=y-96;
        for(let j=0;j<11;j++){
          const w=92-j*4;
          line(c,deep,x-w,y+j*4-11,x+w,y+j*4+11,5);
          line(c,j%3?stone:rose,x-w,y+j*4-11,x+w,y+j*4+11,2)
        }
        line(c,deep,x,y+21,x+16,mast,5);line(c,rose,x+2,y+19,x+18,mast);
        line(c,deep,x-80,y-10,x+18,mast);line(c,deep,x+18,mast,x+86,y+11);
        line(c,deep,x-32,mast+7,x+67,mast+21,4);
        // Ragged canvas torn into strips around the spar.
        for(let i=-40;i<43;i++){
          const u=x+i+16,v=mast+15+i*.14,h=round(36+24*cos(i*.1)+r(-7,7));
          line(c,i%9?'#9b4555':'#d38265',u,v,u-8,v+h)
        }
        for(let j=0;j<9;j++)oval(c,j%4?deep:gilt,x-64+j*16,y+4+j*2,4);
        for(let i=0;i<11;i++)tendril(c,r,x+r(-56,70),y+18,r(26,88),ivy)
      }
    }else if(kind==='coral'){
      const reef=['#391832','#99344f','#f87770'];
      for(let x=-p.span;x<p.span;x+=67){
        const y=r(99,207);
        rubble(c,r,x,y,46,78,deep,shadow,stone);
        tuft(c,r,x,y-8,35,14,jade);
        for(let j=0;j<6;j++){
          const u=x+r(-37,45),v=y-r(20,79);
          branch(c,r,x,y,u-11,v+6,u,v,6,2,reef);
          branch(c,r,u-7,v+12,u+8,v+5,u+10,v-16,3,1,reef);
          oval(c,'#ffb381',u,v,2,4);oval(c,'#e7fff0',u+10,v-16,2,4);
          glow(c,u+5,v-6,19,p.fire,.6)
        }
        tendril(c,r,x,y,54,jade,'#80ffbd')
      }
    }else if(kind==='boilers'){
      for(let x=-p.span;x<p.span;x+=102){
        const y=round(r(21,111));
        const stack=y-75;
        masonry(c,r,x-28,stack,16,105,brick);trim(c,x-31,stack-4,22);
        p.motions.push({x:x-20,y:stack-5});
        oval(c,deep,x,y,43,19);rect(c,deep,x-43,y,87,203-y);
        for(let j=-39;j<=39;j++){
          const h=round(14*Math.sqrt(1-(j/39)**2));
          rect(c,j<-20?'#c46338':j<4?'#7f3c35':'#462035',x+j,y-h,1,202-y+h);
          rect(c,gilt,x+j,y-h)
        }
        for(let j=y;j<195;j+=41)trim(c,x-45,j,90,true);
        oval(c,deep,x,y+22,15);ring(c,x,y+22,13,gilt);
        oval(c,'#fe5025',x,y+22,10);oval(c,'#ffdb43',x,y+23,7);
        for(let j=-6;j<=6;j+=6)rect(c,deep,x+j,y+11,2,23);
        glow(c,x,y+22,46,p.fire,.8);p.lights.push({x,y:y+22,col:p.fire,size:53});
        for(let j=0;j<3;j++)chain(c,x+28+j*4,y+4,y+r(59,101))
        for(let j=0;j<43;j++){
          const u=x+r(-34,24),v=y+r(6,113);
          rect(c,'#ffbb722f',u,v,r(2,8));rect(c,'#2a0e232e',u,v+1,5,2)
        }
        for(const s of signs){
          const u=x-28*s;
          rect(c,'#341c33',u-3,y+7,8,199-y);rect(c,'#9c5040',u-1,y+5,4,201-y);rect(c,gilt,u,y+6,1,194-y);
          for(let j=y+22;j<193;j+=35)trim(c,u-5,j,11)
        }
        line(c,deep,x-50,198,x+48,159,7);line(c,rose,x-49,198,x+48,159,2);
        trim(c,x-54,202,107)
      }
    }else{
      const throne=kind==='throne',wheels=kind==='wheels',step=throne?167:135;
      for(let x=-6*step;x<=6*step;x+=step){
        const y=round(r(5,73)),u=x+round(step*.5);
        if(throne&&abs(x)<89)continue;
        masonry(c,r,u-12,-116,24,347,brick);
        for(let j=y-54;j<=225;j+=45)trim(c,u-16,j,33,true);
        for(let j=0;j<3;j++)tendril(c,r,u+6*j,y-14,r(72,130),ivy);
        if(wheels){
          const radius=round(r(43,64)),v=y+51,n=28;
          chain(c,x-32,-116,v);chain(c,x+32,-116,v);
          for(let j=0;j<n;j++){
            const a=j*tau/n,s=sin(a),d=cos(a),a0=radius-3;
            line(c,deep,x+a0*d-4,v+a0*s-4,x+(radius+7)*d-4,v+(radius+7)*s-4,8);
            line(c,rose,x+a0*d,v+a0*s,x+(radius+6)*d,v+(radius+6)*s,3)
          }
          for(const a of [radius-11,radius-9,radius-6,radius-5,radius-3,radius-2,radius])
            ring(c,x,v,a,a%2?deep:rose);
          ring(c,x,v,radius-8,gilt);oval(c,shadow,x,v,16);ring(c,x,v,14,gilt);ring(c,x,v,11,rose);
          lozenge(c,x,v,5,9,water,p.light);glow(c,x,v,22,water,.57);
          p.motions.push({x,y:v,radius})
        }else{
          masonry(c,r,x-15,y-162,30,166,brick);trim(c,x-19,y-6,38,true);
          fall(c,r,p,x,y,15,252);chain(c,x+34,-115,y+49);
          lozenge(c,x+34,y+54,5,12,gilt,sun);glow(c,x+34,y+54,23,gilt,.71)
        }
      }
      if(throne){
        for(let j=0;j<4;j++)ring(c,0,80,59+j*4,j===1?gilt:deep);
        for(let j=0;j<17;j++){
          const a=j*PI/16;
          petal(c,64*cos(a),80-64*sin(a),25*cos(a),-25*sin(a),7,'#406281',shadow,gilt)
        }
        for(const d of signs){
          masonry(c,r,104*d-15,9,30,224,brick);trim(c,104*d-22,9,44,true);
          fall(c,r,p,104*d,17,10,192);
          for(let j=0;j<6;j++){
            const x=d*(47+j*7),y=138-j*13;
            rect(c,deep,x-4,y,9,219-y);rect(c,gilt,x-2,y,2,212-y);
            lozenge(c,x,y-5,5,14,'#227a81',water)
          }
        }
        for(let j=0;j<9;j++)trim(c,-50-j*7,143+j*7,100+14*j,j%4===0)
      }
    }
    if(kind!=='boilers'){
      // Shimmering waterline echoes the silhouette above it.
      rect(c,'#163e58ab',-p.span,167,p.span*2,62);
      for(let i=0;i<384;i++)rect(c,i%4?'#5ad8d86e':water+'ad',r(-p.span,p.span),r(167,205),r(3,27))
    }
  }
  // Alternating facets keep each shard readable against the open sky.
  function crystal(c,p,x,y,w,h,lean){
    const v=y-h,u=x+lean,a=x+lean*.68,b=v+h*.29;
    poly(c,'#201642',[x-w*.57,y,x-w,b,u,v,x+w,b,x+w*.54,y]);
    poly(c,p.fire+'98',[x-w*.57,y,x-w+2,b,u,v,a,b]);
    poly(c,'#5abffc89',[a,b,u,v,x+w-2,b,x+w*.53,y]);
    poly(c,'#fdfcff9c',[x-w+2,b,u,v,a,b]);
    line(c,water,x-w,b,u,v);line(c,p.glint,u,v,x+w,b);
    line(c,p.glint,a,b,x+w*.53,y);line(c,'#ffdcfe89',x-w+1,b,x-w*.57,y);
    line(c,'#f9edff6b',x-w+1,b,a,b);
    if(w>12){line(c,p.glint,x-w+4,b+6,a-4,b+3);speck(c,u,v,2,pearl)}
    glow(c,u,v,w*2,p.fire,.34)
  }
  function meridian(c,p,r){
    const kind=p.motif;
    if(kind==='garden')return conservatory(c,p,r);
    if(kind==='stars'||kind==='comets'){
      for(let j=0;j<73;j++){
        const x=r(-p.span,p.span),y=r(-73,134);
        if(kind==='stars'){
          let u=x,v=y;
          for(let i=0;i<4;i++){
            const h=u+r(12,42),b=v+r(-24,26);
            line(c,'#d6e4ff53',u,v,h,b);
            speck(c,u,v,i%3===0?2:1,water);glow(c,u,v,10,'#8ac6ff',.54);
            u=h;v=b
          }
        }else{
          const w=r(45,208);
          poly(c,'#adffff56',[x-4,y-1,x+w,y-.52*w,x+3,y+2]);
          line(c,'#feffe695',x,y,x+w*.73,y-.38*w);
          oval(c,pearl,x,y,j%5>1?1:3);glow(c,x,y,24,'#72c5fe',.69)
        }
      }
    }
    if(kind==='chimes'||kind==='sands'){
      const sand=kind==='sands';
      for(let x=-912;x<p.span;x+=152){
        const y=round(r(-22,63));
        if(sand){
          const base=y+109;
          chain(c,x-48,-116,y);chain(c,x+48,-116,y);
          for(const d of signs){
            const start=d===1?y:base;
            poly(c,'#4a2556aa',[x-39,start,x+39,start,x,y+54]);
            line(c,sun,x-39,start,x,y+54);line(c,pearl,x+39,start,x,y+54);
            line(c,'#fff7d6a9',x+27,start,x,y+54);
            trim(c,x-55,start-4,110,true);
            rect(c,deep,x+48*d-3,y,7,109);rect(c,rose,x+48*d-2,y,3,109)
          }
          const level=r(12,28);
          poly(c,'#ffad22',[x-28,y+16,x+28,y+16,x,y+56]);rect(c,pearl,x-28,y+16,57);
          poly(c,gilt,[x-34,base-4,x,base-level,x+34,base-4]);
          rect(c,sun,x,y+50,1,round(59-level));
          glow(c,x,y+31,57,p.fire,.71);p.lights.push({x,y:y+51,size:39,col:gilt});
          p.motions.push({x,y:y+54,height:55-level})
        }else{
          for(let j=-2;j<=2;j++){
            const u=x+j*23,v=y+25+26*cos(j*1.5);
            chain(c,u,-116,v);lozenge(c,u,v+3,6,8,gilt,sun);
            for(let i=0;i<42;i++){
              const w=round(4+7*(i/42)**4);
              rect(c,'#202144',u-w-1,v+i+8,2*w+3);
              rect(c,'#468caa',u-w,v+i+8,2*w);rect(c,water,u-w,v+i+8,w*.53)
            }
            trim(c,u-10,v+47,20,true);line(c,gilt,u,v+53,u,v+73);
            lozenge(c,u,v+73,3,7,'#55bbea',pearl);
            p.lights.push({x:u,y:v+74,size:21,col:water})
          }
        }
      }
    }
    if(kind==='moon'||kind==='orrery'){
      const orrery=kind==='orrery',cy=orrery?80:73;
      for(const s of signs){
        for(let i=0;i<3;i++){
          const x=s*(132+i*53);
          masonry(c,r,x-10,38+13*i,20,167,['#181634','#353053','#272143','#785a7e']);
          trim(c,x-15,35+13*i,30,true);
          crystal(c,p,x,35+13*i,13,r(28,51),0)
        }
      }
      for(const j of orrery?[44,47,61,76,79,96,101]:[63,69,73])ring(c,0,cy,j,j%2?gilt:shadow);
      for(let i=0;i<48;i++){
        const a=i*tau/48,u=cos(a),v=sin(a),dist=orrery?100:73;
        line(c,sun,dist*u,cy+dist*v,(dist-4)*u,cy+(dist-4)*v);
        if(i%4)continue;
        petal(c,dist*u,cy+dist*v,22*u,22*v,5,stone,shadow,gilt);
        if(orrery)p.motions.push({x:0,y:cy,phase:a,radius:47+i%5*8})
      }
      if(!orrery){
        oval(c,'#21183e',12,cy-6,52);ring(c,12,cy-6,52,'#9d88df');
        glow(c,-28,cy+30,48,p.fire,.56);speck(c,20,cy-8,6,water)
      }
    }
    for(let x=-p.span;x<p.span;x+=round(r(72,131))){
      const center=kind==='moon'||kind==='orrery';
      if(center&&abs(x)<206)continue;
      const y=round(r(146,207));
      rubble(c,r,x,y,53,67,deep,shadow,stone);
      if(kind==='mirrors'){
        const height=round(r(82,157)),v=y-height,w=34;
        poly(c,deep,[x-w,y,x-w,v+26,x,v,x+w,v+26,x+w,y]);
        for(let i=-31;i<32;i++){
          const u=x+i,h=v+5+round(.69*abs(i));
          rect(c,i<-12?'#452855':i<6?'#8d4274':'#562c69',u,h,1,y-h);
          rect(c,sun,u,h);rect(c,gilt,u,h+4)
        }
        for(const d of signs){
          rect(c,gilt,x+d*29,v+27,2,height-27);
          line(c,gilt,x,v+height*.56,x+d*28,v+26);
          line(c,gilt,x,v+height*.56,x+d*28,y)
        }
        for(const j of [2,7,9,19])line(c,'#fff4f663',x-24,y-j-17,x+24,y-j-74,2);
        lozenge(c,x,v+height*.56,7,16,p.fire,pearl);glow(c,x,v+height*.56,31,p.fire,.8)
      }else{
        const h=kind==='stars'||kind==='comets'?96:63;
        for(let i=0;i<4;i++)crystal(c,p,x+r(-27,37),y,r(9,21),r(24,h),r(-13,13))
      }
      tuft(c,r,x,y,41,11,jade);tendril(c,r,x,y,48,jade,p.light)
    }
  }
  let room;
  const cache=new Map();
  function plates(id,node,island){
    const key=node?.motif||id;
    const entry=cache.get(key)||paint(id,node,island);
    cache.delete(key);cache.set(key,entry);
    if(cache.size>3)cache.delete(cache.keys().next().value);
    return entry
  }
  function plate(width,y,h,fn){
    const c=sheet(width,h);c.translate(width/2,-y);fn(c);
    return c.canvas
  }
  function ring(c,x,y,r,col){
    for(let i=0;i<=r*.7072;i++){
      const j=round(Math.sqrt(r*r-i*i));
      for(const dx of signs)for(const dy of signs){
        rect(c,col,x+i*dx,y+j*dy);rect(c,col,x+j*dx,y+i*dy)
      }
    }
  }
  function lozenge(c,x,y,w,h,col,edge){
    poly(c,col,[x-w,y,x,y-h,x+w,y,x,y+h]);
    line(c,edge,x-w,y,x,y-h);line(c,edge,x,y-h,x+w,y);
    rect(c,pearl,x,y-1,1,2)
  }
  // Broad irregular banks of cloud with wind-sheared undersides.
  function cloud(c,r,x,y,w,h,a,b,d){
    const lobes=[];
    for(let j=0;j<17;j++)lobes.push([r(-w*.88,w*.88),r(.08,.38)*w,r(.42,1.05)]);
    let prev=0;
    for(let i=-w;i<=w;i++){
      const taper=Math.max(0,1-i*i/w/w);
      let cap=0;
      for(const [u,e,k] of lobes)if(abs(i-u)<e)cap=Math.max(cap,k*Math.sqrt(1-(i-u)**2/e/e));
      const z=round(h*taper*cap+r(-.8,.8)),bottom=round((sin(i*.12)+sin(i*.047))*taper*1.6);
      const under=round(z*.36+sin(i*.15)+r(-.8,.8));
      if(z>0){
        rect(c,a,x+i,y-z,1,Math.max(1,z+bottom));
        rect(c,b,x+i,y-z,1,Math.max(1,z-under));
        if(z>6)rect(c,d,x+i,y-z,1,Math.max(1,round(z*.37)));
        if(z>prev+1)rect(c,a,x+i,y-z,1,2)
      }
      prev=z
    }
    for(let j=0;j<19;j++){
      const a0=r(-.9,.75);
      rect(c,j%3?b:a,x+w*a0,y+r(-4,5),r(1,.35*w))
    }
  }
  function sky(c,p){
    const {id,zenith,mid,haze,light,glint,fire,sx,sy,sr}=p,r=randomSeed(73+id+p.seed);
    rect(c,vertical(c,-52,342,[[0,zenith],[.23,mid],[.44,haze],[.55,light],[.81,mid],[1,zenith]]),-500,top,1000,high);
    for(let i=0;i<520;i++){
      const x=r(-488,488),y=r(-111,327);
      if(i%12===0)speck(c,x,y,1,glint+'78');
      else rect(c,light+'86',x,y)
    }
    glow(c,sx,sy,226,fire,.87);
    glow(c,sx,sy,sr*4,light,.69);
    const eclipse=id===3&&p.domain===0;
    if(eclipse){
      for(let i=0;i<67;i++){
        const a=i*tau/67,u=cos(a),v=sin(a),len=r(sr+11,sr*3.5);
        poly(c,light+'1f',[sx+u*sr-2*v,sy+v*sr+2*u,sx+u*len,sy+v*len,sx+u*sr+2*v,sy+v*sr-2*u])
      }
      for(const radius of [sr+7,sr+11,sr+26])ring(c,sx,sy,radius,light+'97')
    }
    oval(c,eclipse?'#ffd15c':pearl,sx,sy,sr);
    if(eclipse){
      oval(c,'#f13b47',sx,sy-1,sr-2);
      oval(c,'#551733',sx,sy-3,sr-5);
      oval(c,'#220e25',sx,sy-5,sr-8);
      glow(c,sx,sy+sr,83,fire,.92,26)
    }
    if(id===4){
      ring(c,sx,sy,sr+4,light+'8f');ring(c,sx,sy,sr+9,light+'47')
    }
    for(let k=0;k<140;k++){
      const x=r(-510,440),y=r(-65,160);
      if(abs(y-sy)<sr*.85&&abs(x+22-sx)<sr+28)continue;
      rect(c,light+'57',x,y,r(7,86));
      rect(c,mid+'7a',x+r(-9,26),y+1,r(2,41))
    }
  }
  function cloudbank(c,p){
    const r=randomSeed(p.id+4929+p.seed);
    for(let i=0;i<23;i++){
      const x=r(-491,491),y=i>14?r(240,357):r(-42,168);
      if(abs(y-p.sy)<p.sr+8&&abs(x-p.sx)<104)continue;
      const w=round(r(26,103)),h=round(r(.15,.33)*w);
      cloud(c,r,x,y,w,h,p.light,ink(p.mid,p.haze,.58),ink(p.haze,p.light,.62))
    }
  }
  function rubble(c,r,x,y,w,h,a,b,rim){
    // Fractured basalt prisms taper to a hanging point.
    let max=0;
    for(let i=-w;i<w;){
      const k=Math.min(w-i,round(r(2,8)));
      const d=round(h*Math.pow(1-abs(i/w),.68)*r(.53,1.15));
      const z=round(r(2,5));
      rect(c,a,x+i,y-z,k,d+z+2);
      rect(c,b,x+i,y-z,Math.max(1,k*.5),d+z-1);
      if(k>=4){
        poly(c,a,[x+i,y+d-4,x+i+k,y+d-5,x+i+1,y+d+k]);
        rect(c,a,x+i,y+4,k-1);
        rect(c,a,x+i+1,y+8,k-2)
      }
      rect(c,rim,x+i,y-z,k);
      if(r()>.5)rect(c,rim,x+i,y-z,1,d*.4);
      if(r()<.2)rect(c,b,x+i,y+d+5,2,3);
      max=Math.max(max,d);i+=k
    }
    for(let i=0;i<w*.49;i++){
      const u=r(-w,w),v=r(4,14);
      rect(c,a,x+u,y-v,r(2,4),v-2)
    }
    return max
  }
  function temple(c,r,x,y,s,a,b,rim){
    const w=round(11*s),h=round(21*s);
    for(let i=0;i<4;i++){
      const u=round(x-w+2*w*i/3),v=i===3&&s<1?h*.52:h;
      rect(c,a,u-1,y-v,3,v);rect(c,b,u-1,y-v,1,v);
      rect(c,a,u-2,y-v-2,5,3);rect(c,rim,u-2,y-v-2,4);
      if(r()<.4)rect(c,rim,u,y-5,1,3)
    }
    if(s>=1){
      poly(c,a,[x-w-4,y-h-3,x,y-h-w*.72-2,x+w+4,y-h-3]);
      rect(c,b,x-w-5,y-h-3,2*w+11,2);
      line(c,rim,x-w-4,y-h-3,x,y-h-w*.72-2)
    }
    rect(c,b,x-w-3,y-2,w*2+7,4)
  }
  function distant(c,p){
    const r=randomSeed(721+p.id+p.seed);
    for(let z=0;z<2;z++){
      const a=ink(p.dark,p.mid,z?.32:.64),b=ink(p.haze,p.dark,.45+z*.23),rim=ink(p.light,p.mid,.25+z*.26);
      for(let x=-721;x<735;x+=round(r(65,141))){
        const y=round(r(76,154)+z*15),w=round(r(13,42)),h=round(r(26,64));
        if(abs(x-p.sx)<p.sr+24&&y<p.sy+p.sr+68)continue;
        if(r()>.23)temple(c,r,x,y-5,w/26,a,b,rim);
        rubble(c,r,x,y,w,h,a,b,rim);
        if(w>21){
          const u=x+round(.48*w);
          rect(c,p.light+'8c',u,y,2,77);rect(c,water+'80',u+3,y+4,1,81)
        }
      }
      rect(c,vertical(c,124,210,[[0,p.haze+'00'],[.6,p.haze+'91'],[1,p.haze+'00']]),-744,124,1488,97)
    }
    for(const d of signs){
      for(let i=0;i<4;i++){
        const x=d*(209+144*i),y=round(r(248,339)),w=round(r(28,55));
        const a=ink(p.dark,deep,.32),b=ink(p.dark,p.mid,.14);
        temple(c,r,x,y-3,1.56,a,b,p.haze);
        rubble(c,r,x,y,w,round(r(45,92)),a,b,p.haze)
      }
    }
  }
  // Draw botanical silhouettes on the world pixel grid. Bright edges occur
  // only on the upper surface, leaving enough dark space for moving fruit.
  function tuft(c,r,x,y,w,h,colors){
    const [deep,low,mid,high,edge]=colors;
    for(let i=0;i<13;i++){
      const u=r(-.87,.87),v=r(-.68,.64),cx=round(x+w*u),cy=round(y+h*v);
      const a=round(w*r(.19,.43)),b=round(h*r(.36,.77));
      for(let k=-a;k<=a;k++){
        const arc=Math.sqrt(1-k*k/((a+.45)*(a+.45))),z=round(arc*b*r(.61,1.08)),base=round(cy-.12*k);
        const lit=v<-.01&&r()>.14;
        rect(c,v>.26?deep:low,cx+k,base-z,1,z*2+1);
        if(r()<.5)rect(c,v>.26?low:mid,cx+k,base-z-1,1,r(1,5));
        if(lit){
          rect(c,mid,cx+k,base-z-1,1,z*.86+1);
          rect(c,high,cx+k,base-z-r(0,3),r(1,3),r(1,4));
          if(r()<.22)rect(c,edge,cx+k,base-z-r(2,5),r(1,3),2)
        }else if(r()<.19)rect(c,mid,cx+k,base+z+r(1,3),r(1,3),2)
      }
    }
  }
  function tendril(c,r,x,y,length,p,light){
    const sway=r(0,tau);
    for(let j=0;j<length;j++){
      const a=x+round(2*sin(sway+j*.17));
      rect(c,p[0],a,y+j,2);
      if(j%6===0){
        const d=j%12?1:-1;
        rect(c,p[1],a+d,y+j,3,3);rect(c,p[2],a+2*d,y+j,3,2);
        rect(c,p[3],a+3*d,y+j-1,2)
      }
      if(light&&j%11===7){
        rect(c,light,a-1,y+j,2,2);rect(c,pearl,a,y+j)
      }
    }
  }
  // A tapered branch follows a quadratic arc. Flicks of reflected light
  // and small changes in section break up the long curves of the silhouette.
  function branch(c,r,x,y,mx,my,u,v,w,end,colors,thorn=0){
    const count=Math.ceil(Math.hypot(mx-x,my-y)+Math.hypot(u-mx,v-my));
    let ax=x,ay=y,left=x,right=x;
    for(let j=0;j<=count;j++){
      const t=j/count,b=1-t,radius=w*b+end*t;
      const a=x*b*b+2*b*t*mx+u*t*t,k=y*b*b+2*b*t*my+v*t*t;
      const dx=(mx-x)*b+(u-mx)*t,dy=(my-y)*b+(v-my)*t,n=Math.hypot(dx,dy)||1;
      const ex=dy/n,ey=-dx/n;
      const s=Math.max(.5,radius+.84*sin(t*13.7)+.36*sin(t*39));
      const l=round(a+ex*s),h=round(k+ey*s);
      const f=round(a-ex*s),g=round(k-ey*s);
      line(c,colors[0],l,h,f,g,2);
      line(c,colors[1],round(a+ex*(s-2)),round(k+ey*(s-2)),round(a-ex*s*.7),round(k-ey*s*.7));
      if(radius>3){
        const d=s*.54+.97*sin(j/11);
        rect(c,colors[0],a-ex*d,k-ey*d,2,2);
        rect(c,colors[2],a+ex*d,k+ey*d,2,2)
      }
      if(j){
        line(c,r()>.38?colors[2]:colors[1],left,right,l,h);
        line(c,colors[0],ax,ay,f,g);
        if(thorn&&j%15===6){
          const d=round(r(8,thorn)),z=r(-6,5);
          poly(c,colors[1],[l-4*ey,h+4*ex,l+ex*d+z,h+ey*d+z,l+3*ey,h-3*ex]);
          line(c,colors[2],l-4*ey,h+4*ex,l+ex*d+z,h+ey*d+z)
        }
      }
      left=l;right=h;ax=f;ay=g
    }
  }
  const bark=['#1c152d','#40203a','#96505a'],roots=['#171327','#291932','#5d354c'];
  function apple(c,r,p,x,y,low=false){
    const col=low?'#e94d4a':'#ff8c2e';
    const a=round(r(21,27));
    line(c,deep,x-1,y-a,x,y);
    rect(c,'#305249',x+2,y-7,4,3);rect(c,'#abc163',x+4,y-8,3,2);
    oval(c,'#671c40',x,y,5,6);oval(c,col,x,y,4,5);
    rect(c,sun,x-3,y-3,3,4);rect(c,pearl,x-2,y-4,2,2);
    glow(c,x,y,19,col,.62);
    p.lights.push({x,y,col,size:28})
  }
  function tree(c,r,p,x,y,h,d,w,col,fruit){
    const a=x+d*w*.73,b=y-h;
    const bend=x-d*w*.43;
    // Smaller limbs at the back of the crown.
    for(let i=0;i<5;i++){
      const u=a+d*w*r(-1.7,1.1),v=b+r(-32,26);
      branch(c,r,x,y-h*.39,a,v+18,u,v,8,2,bark);
      tuft(c,r,u,v,w*.53,22,col)
    }
    branch(c,r,x,y,bend,y-h*.83,a,b,17,4,bark);
    for(let i=0;i<4;i++){
      const k=x+d*w*(i===0?-1.14:.73+i*.36);
      const m=round(b+17+i*12+sin(x+i)*9);
      branch(c,r,x,y-h*.48,k-d*w*.45,m+34,k,m,8,1,bark);
      branch(c,r,k-d*17,m+13,k-d*14,m+3,k-d*27,m-9,3,1,bark);
      tuft(c,r,k,m,round(w*.6),17,col);
      if(fruit){
        for(let j=0;j<3;j++){
          const u=k+r(-w*.36,w*.36);
          if(j===1)tendril(c,r,u,m,r(23,42),ivy,'#f7bb71');
          else apple(c,r,p,u,m+r(16,29),i%2)
        }
      }
    }
    for(let i=0;i<5;i++)branch(c,r,x,y-39,x+r(-14,14),y-5,x+r(-58,57),y+4,6,1,bark)
  }
  function orchard(c,p,r){
    const muted=['#41254a','#743357','#af516b','#da788c','#ffae99'];
    for(const x of [-846,-674,-501,-317,-46,85,287,503,637,792,939]){
      const w=round(r(31,61)),y=round(r(143,176));
      rubble(c,r,x,y,w,39,'#422842','#874659','#db7479');
      branch(c,r,x,y,x-9,y-33,x+13,y-41,6,2,bark);
      tuft(c,r,x+5,y-45,w,20,muted)
    }
    for(const x of [-47,85]){
      rect(c,water+'82',x,155,2,47);rect(c,p.light+'8a',x+4,151,1,68)
    }
    rect(c,vertical(c,72,243,[[0,'#ee939400'],[.58,'#ed81935c'],[1,'#ed819300']]),-p.span,72,p.span*2,171);
    for(const x of [-853,-681,-516,-351,-165,178,363,520,707,891]){
      if(abs(x)>p.span+55)continue;
      const d=x<0?1:-1;
      rubble(c,r,x,194,60,54,deep,shadow,rose);
      tree(c,r,p,x,197,round(r(125,177)),d,round(r(44,67)),p.foliage,p.motif!=='hives');
      tuft(c,r,x,189,44,13,ivy)
    }
    for(const d of signs){
      branch(c,r,d*(d===1?188:175),146,d*124,91,d*53,111,7,1,bark);
      tuft(c,r,d*64,103,30,12,p.foliage);
      if(p.motif!=='hives')apple(c,r,p,d*56,124)
    }
  }
  function masonry(c,r,x,y,w,h,colors){
    const [mortar,a,b,edge]=colors;
    rect(c,mortar,x,y,w,h);
    for(let v=0;v<h;v+=7){
      for(let u=0;u<w;){
        const size=Math.min(w-u,round(r(7,20)));
        rect(c,r()>.41?a:b,x+u,y+v,size,Math.min(h-v,6));
        rect(c,edge,x+u,y+v,size);
        if(size>6)rect(c,edge,x+u+r(0,size-4),y+v+2,2,1);
        u+=size+1
      }
    }
  }
  function fall(c,r,p,x,y,w,h,near=false){
    const crimson=p.id===3&&p.domain===0;
    const col=crimson?'#952340':p.id===1?'#397ca4':'#419eb1';
    const a=crimson?'#ee6188':'#a4fff0';
    for(let j=-w;j<=w;j++){
      const k=round(h*r(.64,1));
      const light=r()>.69;
      rect(c,col+'c6',x+j,y,1,k);
      rect(c,light?a+'ad':col+'97',x+j,y,1,round(k*r(.53,1)));
      rect(c,'#edfffcd7',x+j,y,1,r(2,8))
    }
    glow(c,x,y+w,w*3+6,water,.42,w*3);
    (near?p.springs:p.streams).push({x,y,w,h})
  }
  function trim(c,x,y,w,bright=false){
    rect(c,deep,x-2,y-1,w+4,7);
    rect(c,bright?gilt:rose,x-2,y,w+4);rect(c,bright?rose:stone,x,y+1,w,3);
    rect(c,bright?sun:'#966777',x+1,y,w*.52);
    for(let j=3;j<w;j+=6)rect(c,deep,x+j,y+2,2,3)
  }
  function roof(c,r,x,y,w,h){
    for(let j=1;j<=h;j++){
      const a=round(w*j/h);
      rect(c,deep,x-a-2,y-h+j,2*a+5);
      rect(c,j%7?'#643244':'#3d2136',x-a,y-h+j,2*a+1);
      rect(c,j%7?'#b84e35':'#763243',x-a,y-h+j,round(a*.67));
      rect(c,j%7?'#56283c':'#301b31',x+a*.48,y-h+j,a*.5);
      if(j%7===1){
        for(let k=-a+1;k<a-1;k+=round(r(4,11)))rect(c,k<0?'#f78c49':'#aa4d42',x+k,y-h+j,3)
      }
      rect(c,'#ffbc69',x-a,y-h+j,2)
    }
    trim(c,x-w,y,2*w,true);
    rect(c,deep,x-1,y-h-15,3,17);
    lozenge(c,x,y-h-12,3,5,gilt,sun)
  }
  function pane(c,x,y){
    rect(c,deep,x-6,y-1,13,19);rect(c,'#ed6336',x-5,y,11,17);
    rect(c,sun,x-4,y+2,9,15);rect(c,pearl,x-3,y+9,6,6);
    rect(c,deep,x,y,1,17);rect(c,deep,x-5,y+7,11);
    rect(c,rose,x-8,y+18,17,2);glow(c,x,y+8,26,'#ff7924',.63)
  }
  function chain(c,x,y,b){
    rect(c,deep,x-1,y,3,b-y);
    for(let j=y;j<b;j+=6){
      rect(c,stone,x-2,j,5,4);rect(c,deep,x-1,j+1,3,2);rect(c,rose,x-2,j,3)
    }
  }
  function mill(c,p,r){
    // The penstock and two half-timbered granaries sit behind the wheel.
    const brick=[shadow,'#593649','#41293f','#88525b'];
    for(const x of [-385,320]){
      rubble(c,r,x,166,90,72,deep,stone,rose);
      tree(c,r,p,x,168,119,x<0?1:-1,42,amber,false)
    }
    for(const [x,y,w] of [[-108,44,53],[2,77,49],[104,91,46]]){
      masonry(c,r,x-w,y,w*2,206-y,brick);
      for(let v=y;v<198;v+=41){
        for(let a=x-w+1;a<x+w-14;a+=32){
          rect(c,'#976256',a+2,v,29,34);
          rect(c,'#d49568',a+4,v+4,23,28);
          line(c,shadow,a+2,v+6,a+28,v+32,3);
          line(c,shadow,a+3,v+32,a+27,v+6,3);
          rect(c,deep,a,v,3,38);pane(c,a+14,v+9)
        }
        trim(c,x-w,v+35,w*2)
      }
      for(const d of signs)rect(c,deep,x+w*d-2,y,5,202-y);
      masonry(c,r,x+15,y-42,14,44,brick);trim(c,x+14,y-43,16);
      roof(c,r,x,y,w+9,w*.87);
      for(let i=0;i<5;i++)tendril(c,r,x-w+4*i,y+3,r(14,52),ivy)
    }
    for(let j=-954;j<p.span;j+=80){
      const x=j;
      rect(c,deep,x,124,10,83);
      line(c,deep,x+2,138,x+78,188,5);line(c,deep,x+3,188,x+77,138,5);
      trim(c,x-5,124,87);trim(c,x-5,202,88);
      if(abs(x)>269){
        chain(c,x+3,204,252);lozenge(c,x+3,256,5,9,p.fire,sun);
        glow(c,x+3,255,26,p.fire,.53);
        tendril(c,r,x+12,204,28,ivy)
      }
    }
    for(let i=-428;i<-50;i+=44){
      rect(c,deep,i,66,9,117);rect(c,stone,i+2,68,4,116);
      line(c,deep,i,68,i+44,113,5);line(c,deep,i,113,i+44,68,5);
      trim(c,i-5,62,56,true)
    }
    rect(c,'#4c9ba5',-437,56,391,5);rect(c,water,-437,56,391,1);
    fall(c,r,p,-64,56,16,159);
    fall(c,r,p,155,124,8,124);
    fall(c,r,p,-204,56,5,180);
    for(const x of [-250,-139,207,324]){
      tuft(c,r,x,136,35,13,ivy);
      for(let i=0;i<6;i++)tendril(c,r,x+r(-18,18),136,r(18,54),ivy)
    }
    // Rings are fixed, the radial framing and paddles turn inside them.
    for(const [w,col] of [[70,deep],[69,'#834045'],[68,rose],[67,deep],[63,stone],[62,deep],[58,gilt],[55,deep]]){
      ring(c,1,127,w,col)
    }
    oval(c,'#150e26d7',1,127,68)
  }
  function wheel(c,x,y,t,band){
    const spin=-t*.26;
    for(let i=0;i<16;i++){
      const a=spin+i*PI/8,u=cos(a),v=sin(a),at=(len,off)=>[x+round(len*u-off*v),y+round(len*v+off*u)];
      const [b,d]=at(67,0);
      if(i%2===0){
        poly(c,deep,[...at(7,-5),...at(62,-4),...at(62,4),...at(7,5)]);
        line(c,'#8e4336',...at(10,0),...at(61,0),3);
        line(c,gilt,...at(12,-2),...at(61,-2));
        for(const side of signs){
          line(c,deep,...at(28,side*2),...at(49,side*20),4);
          line(c,'#98544e',...at(28,side*2),...at(49,side*20))
        }
      }
      poly(c,deep,[...at(57,-13),...at(61,13),...at(74,12),...at(69,-14)]);
      poly(c,i%2?'#773843':'#8f4535',[...at(60,-11),...at(63,11),...at(72,10),...at(68,-10)]);
      line(c,gilt,...at(68,-10),...at(72,10));
      line(c,'#b06244',...at(63,-9),...at(67,9));
      rect(c,sun,b-1,d-1,2,2)
    }
    c.drawImage(band,x-59,y-59);
    oval(c,deep,x,y,19);ring(c,x,y,17,gilt);ring(c,x,y,14,rose);
    for(let i=0;i<8;i++){
      const a=spin+i*PI/4;
      rect(c,gilt,x+round(cos(a)*11)-1,y+round(sin(a)*11)-1,3,3)
    }
    oval(c,'#774337',x,y,8);ring(c,x,y,7,gilt);oval(c,sun,x,y,3);glow(c,x,y,20,gilt,.67);
    for(let i=0;i<17;i++){
      const k=(t*(.71+(i%3)*.14)+i*.132)%1;
      rect(c,water+'a8',x-62-24*k+sin(i*6.7)*7,y-24+56*k*k-22*k,1,2)
    }
  }
  function aqueduct(c,p,r){
    const brick=['#25283e','#445761','#394758','#849484'];
    // Two storeys of cracked arcades, with a gap over the nearest chasm.
    for(let z=0;z<2;z++){
      const y=z?96:73,w=z?130:87;
      for(let x=z?-931:-969;x<p.span;x+=w){
        const crumbled=z?(x<0&&x>-60)||(x>200&&x<420):abs(x+40)<141;
        if(crumbled){
          for(let i=0;i<17;i++){
            const a=x+r(4,w-8),b=y+r(2,59);
            rect(c,brick[1],a,b,r(1,5),r(2,5));rect(c,brick[3],a,b,3)
          }
          continue
        }
        const radius=round(w/2)-9;
        for(let i=0;i<w;i++){
          const k=clamp((i-w*.5)/radius,-1,1);
          const h=round(radius+22-radius*Math.sqrt(1-k*k));
          rect(c,brick[0],x+i,y,1,h);
          rect(c,brick[1],x+i,y,1,h-5);
          rect(c,brick[3],x+i,y+h-6,1,2)
        }
        for(let j=0;j<14;j++){
          const a=-PI*j/13,u=cos(a),v=sin(a),cx=x+w*.5,cy=y+radius+22;
          line(c,brick[0],cx+u*radius,cy+v*radius,cx+u*(radius+11),cy+v*(radius+11))
        }
        masonry(c,r,x-8,y+36,17,179,brick);trim(c,x-12,y+radius+17,24);
        trim(c,x-4,y+3,w+9);
        rect(c,'#5ec2b7',x,y-1,w+1,4);rect(c,p.light,x,y-1,w+1);
        for(let j=0;j<8;j++){
          const u=x+r(0,w),a=y+r(10,17);
          rect(c,brick[2],u,a,6,3);rect(c,brick[3],u,a,5)
        }
        tuft(c,r,x+1,y,17,8,ivy);
        for(let j=0;j<4;j++)tendril(c,r,x+r(-7,9),y,r(12,62),ivy)
      }
      if(!z)rect(c,vertical(c,11,291,[[0,p.haze+'00'],[.29,p.haze+'78'],[.68,p.haze+'78'],[1,p.haze+'00']]),-p.span,11,2*p.span,280)
    }
    for(const [x,w] of [[-256,4],[-42,11],[-25,2],[116,5],[229,10],[383,6]])fall(c,r,p,x,96,w,139);
    for(const x of [-305,344]){
      chain(c,x,73,154);lozenge(c,x,158,6,12,p.fire,p.light)
    }
    // A patinated hanging bell with cast relief under a cedar-shingled cap.
    const x=140;
    for(const d of signs){
      masonry(c,r,x+d*36-6,32,14,68,brick);
      trim(c,x+d*36-9,83,20,true);
      line(c,deep,x+38*d,63,x+10*d,30,4);line(c,rose,x+36*d,63,x+9*d,30)
    }
    roof(c,r,x,32,48,33);chain(c,x-1,36,53);
    oval(c,deep,x,84,4);
    for(let i=0;i<31;i++){
      const w=round(10*Math.min(1,Math.sqrt(i/8))+8*(i/31)**6);
      rect(c,deep,x-w-2,49+i,2*w+5);
      rect(c,'#2c625c',x-w,49+i,2*w+1);rect(c,'#a2b268',x-w,49+i,w*.63);
      rect(c,'#224252',x+w*.38,49+i,w*.62)
    }
    for(const [y,w] of [[57,11],[61,12],[74,13],[80,19]])trim(c,x-w,y,2*w,true);
    lozenge(c,x-2,69,3,6,gilt,sun);glow(c,x,70,27,'#fbb548',.73)
  }
  function thicket(c,p,r){
    const thorns=['#190f21','#30122b','#a22842'];
    for(const d of signs){
      for(let j=0;j<=Math.ceil((p.span-155)/129);j++){
        const x=d*(155+129*j);
        rubble(c,r,x,191,69,101,deep,shadow,rose);
        branch(c,r,x,190,x-73*d,46,x+25*d,-61,28,3,thorns,31);
        branch(c,r,x,156,x+92*d,71,x+49*d,7,14,2,thorns,24);
        branch(c,r,x,93,x-122*d,37,x-40*d,-41,11,2,thorns,29);
        for(let i=0;i<5;i++){
          const a=round(x+r(-36,34)),y=round(r(-38,52));
          tuft(c,r,a,y,35,19,dusk);
          tendril(c,r,a,y,r(23,78),dusk,'#d71e57')
        }
      }
      branch(c,r,0,184,d*98,143,d*91,26,14,1,thorns,22);
      branch(c,r,0,181,d*110,92,d*38,-34,9,1,thorns,20);
      branch(c,r,d*99,187,d*101,123,d*159,45,9,1,thorns,16);
      branch(c,r,d*224,157,d*149,57,d*123,-39,11,1,thorns,23);
      for(let j=0;j<8;j++){
        const x=(98+j*38)*d,y=r(121,159);
        branch(c,r,x,200,x+13*d,y+6,x-7*d,y,4,1,thorns,11);
        oval(c,'#ef3758',x-7*d,y,1,2);glow(c,x-7*d,y,14,p.fire,.47)
      }
    }
    for(const d of signs)branch(c,r,0,174,43*d,206,126*d,211,13,3,thorns,17);
    for(let i=0;i<10;i++){
      const x=r(-158,162),y=r(.5,46);
      if(abs(x)<53)continue;
      chain(c,x,-116,y);lozenge(c,x,y+6,3,8,p.fire,gilt)
    }
  }
  function petal(c,x,y,dx,dy,w,a,b,light){
    const n=Math.hypot(dx,dy)||1,u=w*dy/n,v=-w*dx/n;
    const ex=x+dx*.59,ey=y+dy*.59,bx=x+dx,by=y+dy;
    poly(c,a,[x,y,ex-u*.8,ey-v*.8,bx,by,ex+u,ey+v]);
    poly(c,b,[x,y,ex+u,ey+v,bx,by]);line(c,light,ex-u*.8,ey-v*.8,bx,by)
  }
  function lily(c,r,x,y,h,col,light){
    const u=x+r(-11,11),v=y-h;
    line(c,deep,x,y,u,v,3);line(c,'#43a073',x+1,y,u+1,v);
    for(const d of signs){
      petal(c,x,y,r(6,36)*d,-h*r(.27,.74),7,jade[2],jade[1],jade[3]);
      petal(c,u,v,14*d,-9,5,col,'#da4663',light);
      petal(c,u,v,9*d,-16,5,light,col,pearl)
    }
    petal(c,u,v,0,-15,4,'#fff9ee',light,pearl);
    oval(c,sun,u,v-4,6,2);glow(c,u,v-5,21,col,.76)
  }
  function conservatory(c,p,r){
    // A scalloped glass roof, narrow copper mullions and a curved fanlight.
    // Each rib reflects a different sliver of sky.
    for(let x=-1044;x<p.span;x+=232){
      if(x+232< -p.span)continue;
      const a=x+116;
      for(let i=-116;i<116;i++){
        const k=i/116;
        const y=103-round(103*Math.sqrt(1-k*k));
        rect(c,'#1c4f677d',a+i,y,1,205-y);
        rect(c,'#83fecd4b',a+i,y,1,Math.max(0,87-y));
        rect(c,deep,a+i,y-4,1,6);rect(c,gilt,a+i,y-4);
        rect(c,rose,a+i,y+2);rect(c,water+'6b',a+i,y+3,1,2)
      }
      for(let i=-5;i<=5;i++){
        const dx=round(112*i/5),u=a+dx;
        let k=a;
        for(let j=1;j<=101;j++){
          const b=a+round(dx*Math.sqrt(1-(1-j/101)**2));
          line(c,deep,k,j,b,j+1,2);line(c,gilt,k,j-1,b,j);
          k=b
        }
        rect(c,deep,u,101,3,106);rect(c,rose,u,101,1,98);
        for(let j=0;j<3;j++){
          line(c,water+'67',u+4+j*4,117,u+12+j*4,106);
          line(c,water+'3e',u+4+j*4,146,u+12+j*4,135)
        }
      }
      trim(c,x,96,232);trim(c,x,145,232);
      for(const d of signs){
        const u=a+87*d;
        chain(c,u,35,77);
        oval(c,gilt,u,77,11,4);
        for(let j=0;j<4;j++)tendril(c,r,u+r(-7,7),78,r(18,36),jade,'#ffb049');
        tuft(c,r,u,76,16,9,jade)
      }
      rect(c,deep,a-1,-32,3,33);lozenge(c,a,-13,6,11,gilt,sun);
      for(let i=0;i<2;i++){
        const y=70;
        ring(c,a,y,19+i*4,i?deep:gilt)
      }
      for(let i=0;i<10;i++){
        const angle=i*PI/5;
        petal(c,a,70,cos(angle)*18,sin(angle)*18,4,'#40d8ba','#168187',water)
      }
      lozenge(c,a,70,4,7,gilt,pearl);glow(c,a,70,29,p.fire,.65);
      rect(c,deep,x-7,46,15,160);rect(c,stone,x-4,46,9,160);
      rect(c,rose,x-4,46,2,156);trim(c,x-10,62,21,true);trim(c,x-10,99,21);
      for(let j=0;j<9;j++)petal(c,x,59,r(-34,37),r(-48,-4),7,jade[1],jade[2],jade[3]);
      tuft(c,r,x,55,29,13,jade);tendril(c,r,x,55,r(44,115),jade,'#ffa855')
    }
    for(let x=-p.span;x<p.span;x+=27){
      tuft(c,r,x,r(166,183),28,17,jade);
      if(abs(x)>43||r()<.28)lily(c,r,x,177,r(28,72),x%2?'#ff7882':'#ffa847','#ffe8a6')
    }
    for(let i=0;i<80;i++)petal(c,r(-p.span,p.span),201,r(-56,48),r(-52,-13),10,jade[1],jade[2],jade[3]);
    trim(c,-p.span,201,p.span*2,true);
    for(let i=-p.span;i<p.span;i+=58){
      line(c,deep,i,206,i+29,236,4);line(c,deep,i+29,236,i+59,206,4);
      if(i%4===0)tendril(c,r,i,208,r(29,77),jade,p.light)
    }
  }
  function undercroft(c,p,r){
    const color=p.id===3?dusk:p.id===4?jade:ivy;
    const edge=p.edge;
    if(p.id===1){
      // Wooden cross-bracing anchored by brass tension plates.
      for(let x=14-edge;x<edge;x+=76){
        rect(c,deep,x-6,230,13,115);rect(c,'#553349',x-3,230,6,115);
        rect(c,'#925144',x-3,232,1,100);
        if(x+76>edge)break;
        for(const d of signs){
          const a=x+38*(d+1),u=x+38*(1-d);
          line(c,deep,a-3,229,u-3,294,8);line(c,'#814444',a-1,229,u-1,294,3);
          line(c,gilt,a-1,230,u-1,295)
        }
        oval(c,deep,x+38,263,8);ring(c,x+38,263,6,rose);
        rect(c,gilt,x+36,261,4,4);
        trim(c,x-3,285,82)
      }
      for(let x=149*Math.ceil((40-edge)/149);x<edge-40;x+=149){
        oval(c,deep,x,239,32);
        for(const radius of [19,23,30])ring(c,x,239,radius,rose);
        for(let j=0;j<9;j++){
          const a=j*PI/8;
          line(c,rose,x+14*cos(a),239+14*sin(a),x+33*cos(a),239+33*sin(a),2);
          rect(c,gilt,x+23*cos(a),239+23*sin(a),2,2)
        }
      }
    }else if(p.id===2){
      const brick=[deep,'#343850','#2a2b42','#596878'];
      for(let x=8-edge;x<=edge-88;x+=105){
        masonry(c,r,x-6,232,14,round(r(55,100)),brick);
        trim(c,x-10,259,22);
        for(let j=0;j<=104;j++){
          const k=(j-52)/52;
          const h=round(50-38*Math.sqrt(1-k*k));
          rect(c,deep,x+j,230,1,h);
          rect(c,brick[2],x+j,231,1,h-5);
          rect(c,brick[3],x+j,224+h,1,2)
        }
        for(let j=1;j<14;j++){
          const a=PI*j/14;
          line(c,deep,x+52+52*cos(a),280-38*sin(a),x+52+60*cos(a),280-45*sin(a))
        }
        lozenge(c,x,252,4,7,gilt,sun)
      }
    }else{
      for(let x=26-edge;x<=edge-14;x+=72){
        const h=r(29,91);
        rubble(c,r,x,234,33,h,deep,shadow,stone);
        for(const d of signs){
          const y=r(260,352);
          branch(c,r,x,224,x+d*r(4,65),248,x+d*r(13,75),y,r(3,8),1,roots)
        }
        if(abs(x)<edge-51){
          const a=x+round(r(-13,18)),b=r(248,284);
          if(p.id===4){
            tendril(c,r,a,232,b-232,color,p.light);
            for(const d of signs)petal(c,a,b-12,13*d,19,4,'#ed6c74','#904965','#ff9c6f');
            petal(c,a,b-8,0,19,5,'#ffce7a','#e6695e',sun)
          }else{
            chain(c,a,233,b);lozenge(c,a,b,3,7,p.fire,p.light)
          }
          glow(c,a,b,17,p.fire,.38)
        }
      }
    }
    if(p.id===3&&p.domain===0){
      for(const d of signs)for(let i=0;i*59+16<edge;i++){
        const x=d*(i*59+16),a=x+42*d;
        branch(c,r,x,223,a,257,a-d*22,309,10,1,['#180f21','#40132f','#a22239'],16);
        branch(c,r,x,227,x-33*d,279,x+d*6,318,7,1,roots,14)
      }
    }
    for(let x=20-edge;x<edge;x+=round(r(110,165))){
      const side=x<0?-1:1;
      branch(c,r,x,221,x+69*side,254,x+39*side,336,p.id===1||p.id===2?4:10,1,bark,p.id===3?17:0)
    }
  }
  function ledge(c,p,r){
    // The trail never continues past the two dressed stone piers.
    const edge=p.edge,flora=p.domain===2?jade:p.domain===1?ivy:p.id===3?dusk:p.id===4?jade:ivy;
    undercroft(c,p,r);
    const falls=[[-288,-204,65,211],[-273,-89,-65,-48,148,272],[-309,-182,-42,116,229],[0],[-271,-150,-23,170,273]][p.id];
    for(const d of signs)for(let x=411;x<edge-30;x+=round(r(115,223)))falls.push(d*x);
    for(const x of falls){
      const y=237,w=round(r(3,p.id===1||p.id===2?16:9));
      fall(c,r,p,x,y,w,147,true);
      for(let i=-w;i<w;i+=2)rect(c,p.id===3?'#c9326d79':water+'79',x+i,y,r(1,3),r(7,64))
    }
    for(const d of signs){
      const x=(edge-5)*d;
      masonry(c,r,x-10,198,21,38,[deep,stone,shadow,rose]);
      trim(c,x-12,196,25,true);
      tuft(c,r,x,210,18,9,flora);
      branch(c,r,x-2*d,222,x+d*74,232,x+30*d,315,10,1,roots)
    }
    const [base,rim,path]=p.domain===2?['#353056','#8474af','#9986c6']:p.domain===1?
      ['#28364e','#537a85','#92aaa1']:[stone,rose,'#a26753'];
    rect(c,deep,1-edge,208,edge*2-1,30);
    for(let x=-edge;x<edge;x+=23){
      rect(c,base,x,209,22,8);rect(c,rim,x+1,209,18);
      rect(c,shadow,x+1,212,19,4);
      rect(c,rose,x+r(2,15),212,r(1,7));
      rect(c,p.id===2?'#406283':'#643d46',x,217,22,4);
      rect(c,base,x+2,222,22,9);
      rect(c,rim,x+2,222,21);
      rect(c,shadow,x+4,226,20,5);
      rect(c,stone,x+8,232,16,r(2,7));
      rect(c,shadow,x+1,230,20,5);
      if(x%3===0)lozenge(c,x,226,3,4,p.domain===2?p.fire:gilt,p.domain===2?water:sun)
    }
    rect(c,path,-edge,216,edge*2,2);
    for(let i=0;i<edge*1.3;i++){
      const x=r(1-edge,edge-1),y=r(209,219);
      rect(c,i%3?base:gilt,x,y,r(1,5))
    }
    for(let i=0;i<edge*(p.id===1||p.id===2?.14:.26);i++){
      const x=r(3-edge,edge-3);
      if(i%3)tuft(c,r,x,207,r(3,8),r(2,4),flora);
      if(i%5===0)tendril(c,r,x,225,r(18,62),flora,p.id===3?p.fire:null);
      if(i%2===0)tuft(c,r,x,228,r(6,16),r(2,5),flora);
      if(i%5===1){
        line(c,flora[2],x,208,x+3,199);
        rect(c,i%2?p.glint:gilt,x+1,198,4,2);rect(c,pearl,x+2,197,2)
      }
    }
    // Dampen the underside so the bright action strip remains the focal point.
    rect(c,vertical(c,231,337,[[0,deep+'00'],[1,deep+'6e']]),-edge-108,231,2*edge+216,128)
  }
  function canopy(c,p,r){
    const colors=p.foliage;
    for(const d of signs){
      const x=(p.edge-5)*d;
      if(p.id!==4){
        // Keep the foreground above the character, even at the pier.
        branch(c,r,x+132*d,-116,x-22*d,-4,x-91*d,12,24,2,roots,p.id===3?25:0);
        const rim=p.id===0?67:14;
        branch(c,r,x+60*d,-116,x+67*d,rim,x-30*d,rim-1,20,1,bark,p.id===3?18:0);
        tuft(c,r,x-91*d,11,25,14,colors);
        for(let j=0;j<5;j++){
          const a=x+d*(j*21-34),b=round(rim-11-22*(j*.25)**2);
          tuft(c,r,a,b,25,17,colors);
          tendril(c,r,a,b,r(27,74),colors,p.id===3?p.fire:null)
        }
        for(let j=0;j<9;j++){
          const a=x+d*r(-121,50),b=r(-71,9);
          tuft(c,r,a,b,35,22,colors);
          tendril(c,r,a,b,r(22,97),colors)
        }
      }else{
        for(let j=0;j<24;j++){
          const a=x+d*r(-166,72),b=r(-63,-12);
          tuft(c,r,a,b,36,21,jade);
          tendril(c,r,a,b,r(42,92),jade)
        }
      }
      for(let i=0;i<p.edge/55;i++){
        const a=d*r(47,p.edge+85),y=r(319,387);
        tuft(c,r,a,y,51,21,colors)
      }
    }
  }
  function paint(id,node,domain=0){
    const motif=node?.motif,seed=node?domain*481+(node.id??0)*321:0;
    const edge=node?round(((node.half??303)+23)/23)*23:322;
    // Circular landmarks need to stay close to their sun as the camera pans.
    const ratio=motif==='moon'?.087:node?.boss||id===3&&domain===0?.15:.68;
    const span=Math.ceil(edge*ratio+432);
    const [zenith,mid,haze,light,far,dark,fire,glint,sx,sy,sr]=skies[motif]||palettes[id];
    const foliage=motif==='hives'||motif==='rookery'?amber:domain===2?jade:domain===1?ivy:leaves[id];
    const p={id,domain,motif,seed,edge,ratio,span,foliage,zenith,mid,haze,light,far,dark,fire,glint,sx,sy,sr,
      lights:[],streams:[],springs:[],motions:[],mill:id===1&&(!motif||motif==='press'||motif==='locks')};
    if(p.mill){
      p.rotor=sheet(176,170);p.rotor.translate(88,85);
      p.band=plate(118,-59,118,c=>{
        for(const [w,col] of [[53,'#ae6546'],[54,deep],[55,rose],[57,gilt]])ring(c,0,0,w,col)
      })
    }
    p.sky=plate(1000,top,high,c=>sky(c,p));
    p.dimming=plate(2,top,high,c=>{
      rect(c,vertical(c,top,244,[[0,'#0f0828f5'],[.73,'#370439bd'],[1,'#810e426f']]),-1,top,2,high)
    });
    p.clouds=plate(1120,top,high,c=>cloudbank(c,p));
    p.ruins=plate(1488,top,high,c=>distant(c,p));
    p.scenery=plate(2*span,top,high,c=>{
      const r=randomSeed(7918+id*31+seed);
      if(!motif)[orchard,mill,aqueduct,thicket,conservatory][id](c,p,r);
      else [groves,works,meridian][domain](c,p,r)
    });
    p.shade=plate(2,68,203,c=>{
      const stops=node&&!node.boss?[[0,deep+'00'],[.3,deep+'58'],[.67,deep+'94'],[1,deep+'00']]:
        [[0,deep+'00'],[.53,deep+'6c'],[.7,deep+'91'],[1,deep+'00']];
      rect(c,vertical(c,68,271,stops),-1,68,2,203)
    });
    p.island=plate(2*(edge+110),177,184,c=>ledge(c,p,randomSeed(3513+id+seed)));
    p.frame=plate(2*(edge+160),top,high,c=>canopy(c,p,randomSeed(8922+id+seed)));
    return p
  }
  function stream(c,falls,x,t,w){
    for(const s of falls){
      const a=s.x-x;if(abs(a)>w*.5+s.w)continue;
      for(let i=0;i<13;i++){
        const u=a+((i*5)%s.w)*2-s.w+(i%3),v=(t*(89+i%5*7)+i*43)%(s.h-5);
        rect(c,i%3?'#d9fffaa9':'#c3ffed55',u,s.y+v,1,2+i%7)
      }
    }
  }
  function flicker(c,p,cam,w,t){
    for(const {x,y,col,size} of p.lights){
      const u=x-cam;
      if(abs(u)>w*.5+size)continue;
      glow(c,u,y,size,col,.48+.24*sin(x+t*2.1));
      if(sin(x*5+t*1.6)>.97)speck(c,u-2,y-4,2,pearl)
    }
  }
  function decay(c,p,w,cam,t,loss){
    if(loss<.005)return;
    const x=p.sx-round(cam*.07);
    c.globalAlpha=loss;
    c.drawImage(p.dimming,-430,top,860,high);
    glow(c,x,p.sy,191,'#ed2266',.71,89);
    if(p.id!==3||p.domain!==0){
      oval(c,'#fc557a',x,p.sy,p.sr+1);
      const disk=round(p.sr*loss);
      if(disk>1){
        ring(c,x,p.sy,disk+1,'#ffb578');
        oval(c,'#260f30',x,p.sy,disk)
      }
      ring(c,x,p.sy,p.sr+7,'#ffaa8d')
    }
    // Fractures grow in discrete segments. Hold only the current silhouette.
    const step=floor(loss*13);
    if(step){
      const z=p.fracture||(p.fracture=sheet(520,520));
      if(step!==p.step){
        z.clearRect(0,0,520,520);p.step=step;
        for(let i=0;i<7;i++){
          const a=i*tau/7+.09,u=cos(a),v=sin(a);
          let q=260+p.sr*u,b=260+p.sr*v;
          for(let j=1;j<=step;j++){
            const h=sin(i*5+j*31)*9,d=q+13*u-h*v,f=b+13*v+h*u;
            line(z,'#360e40',q,b,d,f,2);line(z,'#ff7791',q,b,d,f);
            if(j%3===2)line(z,'#ef7193',q,b,d+v*11,f-u*11);
            q=d;b=f
          }
        }
      }
      c.drawImage(z.canvas,x-260,p.sy-260)
    }
    c.globalAlpha=1
  }
  function localLife(c,p,cam,w,t,d){
    for(const m of p.motions){
      const x=m.x-cam,y=m.y;
      if(abs(x)>w*.5+(m.radius||60))continue;
      if(p.motif==='hives'){
        for(let j=0;j<6;j++){
          const a=j*2.42+t*(1.12+j*.31)+m.x,v=x+cos(a)*35,u=y+sin(a*2)*8+cos(a*.55)*12;
          rect(c,deep,v,u,3,2);rect(c,sun,v+1,u);rect(c,pearl,v+1,u-1,1+round(sin(t*19+j)))
        }
      }else if(p.motif==='boilers'){
        for(let j=0;j<7;j++){
          const u=(j/7+t*.41+abs(m.x)*.01)%1;
          c.globalAlpha=(1-u)*.62;
          const radius=round(4+12*u),height=round(4+7*u);
          c.drawImage(steam(),round(x+u*45+sin(14*u)*3)-radius,round(y-41*u)-height,2*radius,2*height)
        }
        c.globalAlpha=1
      }else if(p.motif==='wheels'){
        const tick=floor(t*20),z=m.hub||(m.hub=sheet(128,128));
        if(m.tick!==tick){
          z.clearRect(0,0,128,128);m.tick=tick;
          const theta=tick*(m.x%270?1:-1)*.012;
          for(let j=0;j<7;j++){
            const a=theta+j*tau/7,u=cos(a),v=sin(a),size=m.radius-9;
            line(z,deep,62+15*u,62+15*v,62+size*u,62+size*v,5);
            line(z,rose,63+16*u,63+16*v,63+size*u,63+size*v,2);
            rect(z,gilt,64+size*u,64+size*v,2,2)
          }
        }
        c.drawImage(z.canvas,x-64,y-64)
      }else if(p.motif==='sands'){
        for(let j=0;j<8;j++){
          const h=(j*.27+t*1.73)%1;
          rect(c,j%2?pearl:gilt,x+sin(j*9+h)*2,y+h*m.height,1,2)
        }
      }else if(p.motif==='orrery'){
        const a=m.phase+t*9/m.radius,u=round(x+m.radius*cos(a)),v=round(y+m.radius*sin(a));
        if(!p.orb)p.orb=plate(18,0,18,z=>{
          oval(z,shadow,0,9,7);oval(z,p.fire,-2,7,5);ring(z,0,9,7,sun)
        });
        c.drawImage(p.orb,u-9,v-9);
        glow(c,u,v,18,p.fire,.42)
      }
    }
    if(p.id===0||p.id===4){
      // A few moths dart between the branches, then hover to feed.
      for(let i=0;i<15;i++){
        const a=i*27.13,u=round(41*(i-7)+21*sin(t*.93+a)+14*cos(t*.51+i)-cam);
        if(abs(u)>w*.5+15)continue;
        const y=round(87+27*sin(a)+9*sin(t*1.23+a)+3*sin(t*2.56+a));
        const wing=round(1.4+sin(t*15+a));
        rect(c,'#402131',u,y,1,2);
        for(const side of signs){
          const x=u+side*wing;
          rect(c,i%2?water:'#ffbb72',x,y-1,2,2);rect(c,pearl,x,y-2)
        }
        glow(c,u,y,9,i%2?water:'#ffba5d',.38)
      }
      if(p.id===4&&(!p.motif||p.motif==='garden'))for(const x of [-696,-464,-232,0,232,464,696]){
        const u=x-cam;
        if(abs(u)>w/2+100)continue;
        glow(c,u,70,66,p.fire,.46+.19*sin(t*2+x));
        for(let i=0;i<4;i++){
          const a=t*.61+i*PI/2;
          speck(c,u+23*cos(a),70+23*sin(a),1,pearl)
        }
      }
    }else if(p.mill){
      if(abs(cam)<w*.5+87){
        // Cache a single quantized wheel pose. A paddle advances under one
        // art pixel per step, even on a high refresh display.
        const tick=floor(t*24);
        if(p.tick!==tick){
          const z=p.rotor;
          z.clearRect(-88,-85,176,170);wheel(z,0,0,tick/24,p.band);p.tick=tick
        }
        c.drawImage(p.rotor.canvas,-87-cam,42)
      }
      for(let i=0;i<11;i++){
        const k=(t*1.3+.381*i)%1,a=-58-cam-19*k;
        c.globalAlpha=1-k;oval(c,'#b9fffb',a,59-28*k*(1-k)+sin(i*3),2+k*3,2)
      }
      c.globalAlpha=1;
      for(const [x,y] of [[-85,1],[24,35],[126,47]]){
        if(abs(x-cam)>w*.5+50)continue;
        for(let i=0;i<10;i++){
          const k=(t*.19+i*.1)%1;
          c.globalAlpha=(1-k)*.37;
          oval(c,'#eabcd1',x-cam+31*k*k+sin(t*1.7+i)*3,y-50*k,4+7*k,3+5*k)
        }
      }
      c.globalAlpha=1
    }else if(p.id===2&&(!p.motif||p.motif==='springs'||p.motif==='falls')){
      // The distant instrument answers the player's chime by waking the
      // gilding and sending wavefronts through the air above the aqueduct.
      const a=140-cam,b=69;
      if(d.taken?.chime){
        const k=(t*.48)%1;
        c.globalAlpha=.48*(1-k);
        for(const shift of [0,6])ring(c,a,b,round(26+shift+k*48),sun);
        c.globalAlpha=1;
        glow(c,a,b,88,'#f7a349',.76-.16*k)
      }else glow(c,a,b,33,'#f7a349',.27+.17*sin(t*2.47));
      for(let i=0;i<13;i++){
        const x=round(-1-cam+39*sin(i*13.41)),y=round(136+37*cos(i*1.772)+4*sin(i+t));
        rect(c,shadow,x,y,3+i%2,4+i%3);rect(c,rose,x,y,3);rect(c,p.light,x+1,y)
      }
    }
  }
  let vapour,rain;
  function steam(){
    if(!vapour)vapour=plate(34,0,24,c=>oval(c,'#d3967e',0,12,16,11));
    return vapour
  }
  function weather(c,w,cam,t,d){
    if(d.tide===1||d.island===1){
      // Slanted threads catch the light, especially above the mill.
      if(!rain)rain=['#ffffff67','#85e2fe56'].map(color=>plate(4,0,8,c=>line(c,color,-2,0,0,7)));
      for(let i=0;i<189;i++){
        const v=t*(142+i%7*11),y=round(342-(3260+i*43-v%470)%470);
        const x=round((i*157+1980+v*.23-cam*.8)%990-495);
        if(abs(x)>w*.5+5)continue;
        c.drawImage(rain[i%3?1:0],x,y)
      }
      const half=d.node?.half||310;
      for(let j=0;j<half/21;j++){
        const k=(t*1.29+j*.285)%1,x=round(-half+(j*149)%(2*half)-cam);
        if(abs(x)>w*.5+5||k>.71)continue;
        for(const s of signs)rect(c,'#c7fff7b5',x+s*k*5,215-3*sin(k*4.4),2)
      }
    }else if(d.tide===2){
      for(let i=0;i<52;i++){
        const v=(t*.25+i*.17)%1,x=round((i*173+1980-cam*.8)%990-495+12*sin(i+v*4));
        if(abs(x)>w*.5+7)continue;
        const y=round(207-103*v+21*sin(i));
        c.globalAlpha=sin(PI*v);
        rect(c,'#cdffff',x,y,2);glow(c,x,y,8,'#42c3ff',.73)
      }
      c.globalAlpha=1
    }
  }
  function draw(c,cam,W,t,g){
    const {node,island}=g.drop,id=node?.region??g.drop.room;
    if(!room||room.id!==id||room.motif!==node?.motif)room=plates(id,node,island);
    const p=room,x=round(cam),v=round(cam*p.ratio),s=round(cam*.07);
    const loss=smooth(94,5,g.drop.stability??100);
    c.drawImage(p.sky,-500-s,top);
    const off=round((t*1.63-cam*.18+1120)%1120);
    c.drawImage(p.clouds,-560+off,top);
    if(off>560-W*.5)c.drawImage(p.clouds,-1680+off,top);
    glow(c,p.sx-s,p.sy,p.sr*2,p.fire,.37+.09*sin(t*.61));
    decay(c,p,W,cam,t,loss);
    for(let i=0;i<8;i++){
      const u=round((t*11+1208+i*13-cam*.19)%938-469),y=round(64+sin(i*6)+abs(i-4)*4+sin(t*.7)*4);
      const flap=round(2*sin(i+t*5.2));
      if(abs(u)<W*.5+6)for(const d of signs)line(c,p.dark,u,y,u+3*d,y+flap)
    }
    c.drawImage(p.ruins,-744-round(cam*.37),top);
    c.drawImage(p.scenery,-p.span-v,top);
    stream(c,p.streams,v,t,W);
    localLife(c,p,v,W,t,g.drop);
    if(id===3&&p.domain===0){
      for(let i=0;i<13;i++){
        const angle=t*.12+i*tau/13;
        lozenge(c,p.sx-s+60*cos(angle),p.sy+60*sin(angle),1,3,p.fire,p.light)
      }
    }
    flicker(c,p,v,W,t);
    if(g.drop.tide===1)rect(c,'#17366440',-430,top,860,high);
    if(g.drop.tide===2){
      rect(c,'#13115072',-430,top,860,high);
      glow(c,p.sx-s,p.sy,157,'#467cff',.83)
    }
    weather(c,W,cam,t,g.drop);
    c.drawImage(p.shade,-430,68,860,203);
    if(loss>0){
      c.globalAlpha=loss;rect(c,'#26082c64',-430,top,860,high);
      c.globalAlpha=1
    }
    c.drawImage(p.island,-p.edge-110-x,177);
    stream(c,p.springs,x,t,W)
  }
  function foreground(c,cam,W,t,g){
    if(!room||room.id!==(g.drop.node?.region??g.drop.room))return;
    const p=room,loss=smooth(94,5,g.drop.stability??100);
    c.drawImage(p.frame,-p.edge-160-round(cam*1.12),top);
    // Petals and sparks occupy two depths. Keep the actor band sparse.
    for(let i=0;i<(g.drop.tide===0?148:79);i++){
      const close=i%3===0;
      const d=close?1.17:.72,speed=close?18:9;
      const x=round((i*179+1980-cam*d+t*(speed+i%5)+7*sin(i+t*.9))%990-495);
      if(abs(x)>W*.5+5)continue;
      const y=round(((i*43+t*(speed*.43+i%6))%452)-104+sin(i+t*.92)*4);
      if(y>147&&y<219&&i%4)continue;
      c.globalAlpha=.46+.27*sin(i+t*1.31);
      const col=g.drop.tide===0&&close?'#ff9dac':i%3?p.glint:p.light;
      const w=close?round(2+sin(i+t*4)):1;
      rect(c,col,x,y,w,close?2:1);
      if(close)rect(c,p.light,x+w,y-1);
      if(i%7===0)glow(c,x,y,8,p.fire,.79)
    }
    for(let i=0;i<loss*42;i++){
      const y=round(340-(t*(19+i%14)+i*151)%459);
      const x=round((i*163+t*4-cam*.85+1880)%938-469+sin(i+t)*6);
      if(abs(x)>W*.5+9||y>156&&y<222)continue;
      c.globalAlpha=loss*.91;
      const h=3+i%7;
      poly(c,shadow,[x,y-h,x+h*.73,y,x+1,y+h*.35,x-1,y+2]);
      line(c,'#ff648a',x,y-h,x+h*.73,y)
    }
    c.globalAlpha=1
  }
  return {draw,foreground}
})();
