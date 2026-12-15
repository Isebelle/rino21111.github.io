'use strict';
// The submerged foundry. The rose, masonry and benches form a single plate.
// Leave the bell, clapper and running water free to move on the pixel grid.
const bellmaker=(()=>{
  const still=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  const black='#090b1e',night='#11152d',plum='#302036',iron='#263451',sea='#146974',
    copper='#914539',brass='#d88138',gold='#ffbd53',ivory='#fff1b4',
    jade='#24ddbf',mint='#a9ffe1',aether='#26faeb',sides=[-1,1];
  const half=320,top=112,water=237,depth=121;
  const plates=new Map();
  let hall,bell,reflected;

  function diamond(z,x,y,r,c,h=r){
    poly(z,c,[x,y-h,x+r,y,x,y+h+1,x-r,y])
  }
  function step(z,x,y,w,h,face=plum,edge=brass){
    rect(z,black,x,y,w,h);
    rect(z,face,x+1,y+1,w-2,h-2);
    rect(z,edge,x+1,y+1,w-2);
    rect(z,edge,x+1,y+1,1,h-2);
    rect(z,'#150d2559',x+2,y+h-3,w-3)
  }
  function ring(z,x,y,r,c,width=1){
    for(let j=-r;j<=r;j++){
      const outer=round(Math.sqrt((r+.25)**2-j*j));
      if(abs(j)>r-width)rect(z,c,x-outer,y+j,outer*2+1);
      else {
        const inner=round(Math.sqrt((r-width+.25)**2-j*j));
        rect(z,c,x-outer,y+j,outer-inner);
        rect(z,c,x+inner+1,y+j,outer-inner)
      }
    }
  }
  function links(z,x,y,u,v,n){
    line(z,black,x-1,y-1,u-1,v-1,3);line(z,copper,x,y,u,v);
    for(let j=0;j<=n;j++){
      const a=round(lerp(x,u,j/n)),b=round(lerp(y,v,j/n));
      rect(z,black,a-2,b-3,5,7);
      rect(z,'#85513f',a-1,b-2,3,5);
      rect(z,black,a,b-1,1,3);
      rect(z,'#df9561',a+1,b-2,1,2);
      if(j!==n)line(z,'#ad6c47',a,b+2,lerp(x,u,(j+1)/n),lerp(y,v,(j+1)/n)-2)
    }
  }
  function gear(z,x,y,r,a){
    for(let j=0;j<24;j++){
      const u=cos(a+j*PI/12),v=sin(a+j*PI/12);
      if(j%4===0){
        line(z,black,x-2,y-2,x+u*(r-2)-2,y+v*(r-2)-2,5);
        line(z,copper,x-1,y-1,x+u*(r-2)-1,y+v*(r-2)-1,3);
        line(z,brass,x,y-1,x+u*(r-2),y+v*(r-2)-1)
      }
      rect(z,black,x+u*r-2,y+v*r-2,5,5);
      rect(z,copper,x+u*r-1,y+v*r-1,3,3);
      rect(z,brass,x+u*r-1,y+v*r-1,3)
    }
    ring(z,x,y,r,black,5);ring(z,x,y,r-1,copper,3);ring(z,x,y-1,r-1,brass);
    for(const [rad,col] of [[7,black],[6,brass],[5,copper],[3,plum],[1,gold]])oval(z,col,x,y,rad)
  }
  const wheel=rotatingSprite(31,6,21,(z,a)=>gear(z,0,0,28,a));

  // Radial stained glass. Break the repeating spokes with irregular panes.
  function rose(z,r){
    const cy=84;
    glow(z,0,cy,182,'#22e9ee',.64);
    oval(z,black,0,cy,103);
    oval(z,vertical(z,0,176,[[0,'#233969'],[.35,'#216589'],[.65,'#287889'],[1,'#15233f']]),0,cy,90);
    for(let j=0;j<32;j++){
      const a=j*PI/16,u=cos(a),v=sin(a),h=j%2?73:85;
      const point=(d,b)=>[cos(a+b)*d,cy+sin(a+b)*d];
      poly(z,j%2?'#4bc9c360':'#5fffe9a0',[...point(30,0),...point(h-12,-.09),...point(h,0),...point(h-12,.09)]);
      line(z,'#122c46',0,cy,u*90,cy+v*90);
      line(z,'#140f29',u*90-1,cy+v*90-1,u*100-1,cy+v*100-1,3);
      if(j%2===0)diamond(z,u*78,cy+v*78,2,mint,3);
      diamond(z,u*96,cy+v*96,2,j%2?copper:gold)
    }
    for(const [rad,col,width] of [[102,iron,3],[99,copper,1],[92,'#355467',3],[89,'#84dbca',1],
      [87,night,2],[83,'#307890',1],[72,'#172a48',2],[70,'#48c7bc',1],[58,'#17324a',1]])ring(z,0,cy,rad,col,width);
    for(let j=0;j<110;j++){
      const a=r(0,tau),d=r(32,84);
      rect(z,j%2?'#b7faff70':'#0841684d',d*cos(a),cy+d*sin(a),r(1,4),r(1,3))
    }
    glow(z,0,97,112,aether,.59);
    // Broken suspension chains still terminate in the old mounting rings.
    for(const [y,w] of [[-88,113],[-75,94],[-63,59]]){
      step(z,-w,y,2*w,13,plum,copper);
      for(let x=8-w;x<w;x+=16)rect(z,brass,x,y+5,2,2)
    }
    links(z,0,-54,0,-14,6);
    ring(z,0,-9,7,black,4);ring(z,0,-10,6,brass,2);
    for(const d of sides){
      links(z,36*d,-113,131*d,17,22);
      links(z,164*d,-113,50*d,63,29);
      ring(z,50*d,68,7,black,4);ring(z,50*d,67,6,brass,2);
      diamond(z,50*d,76,3,plum,5);diamond(z,50*d,76,2,gold,4);
      links(z,195*d,-113,195*d,59,26);
      for(let j=0;j<4;j++){
        const x=d*(70+13*j);
        poly(z,'#82fff617',[x,35-j*20,x+d*6,53-j*20,x-d*91,216,x-d*(94+6*j),216])
      }
    }
    rect(z,vertical(z,136,218,[[0,'#13152a00'],[.64,'#0a102aa4'],[1,black]]),-150,136,300,82)
  }
  function colonnade(z,d,r){
    for(const a of [132,238]){
      const x=d*a;
      rect(z,black,x-17,-112,35,330);
      for(let k=-2;k<=2;k++){
        rect(z,k%2?night:iron,x+6*k-2,-112,5,330);
        rect(z,k===-2*d?'#3a7b80':'#30435d',x+6*k-d*2,-112,1,330)
      }
      for(const y of [-56,3,10,106,111,187,195,203,211]){
        step(z,x-19,y,39,8,iron,y===10||y===195?brass:'#426178');
        rect(z,night,x-13,y+3,25,2)
      }
      for(let j=0;j<20;j++){
        const u=x+r(-19,19),v=j%2?12:113,h=r(6,47);
        line(z,'#0a2734',u,v,u,v+h);
        for(let k=0;k<h;k+=4){
          const a=u+(k%8?1:-1);
          rect(z,k<10?sea:'#0b434a',a-1,v+k,3,3);
          rect(z,'#2a9581',a-1,v+k,2)
        }
      }
    }
    const x=d*184;
    // Tall lancet windows behind the tool racks.
    for(let j=-1;j<=1;j++){
      const a=x+20*j,y=j?43:26;
      const glass=vertical(z,y,166,[[0,'#203158'],[.46,'#17617b'],[1,'#16304a']]);
      poly(z,glass,[a,y,a+8,y+18,a+8,161,a-8,161,a-8,y+18]);
      for(const s of sides)line(z,'#478b91',a,y,a+s*8,y+18);
      for(let k=y+22;k<145;k+=23){
        diamond(z,a,k,7,'#359996',11);diamond(z,a,k,6,'#1c526b',10)
      }
    }
    gear(z,d*215,43,37,.15);gear(z,d*164,62,19,.03);
    rect(z,'#0e112d70',x-51,-112,103,330);
    links(z,d*97,-110,d*97,90,30);
    const lamp=d*97;
    poly(z,black,[lamp,85,lamp-8,98,lamp-5,113,lamp,118,lamp+5,113,lamp+8,98]);
    step(z,lamp-8,96,17,5,copper,brass);step(z,lamp-6,110,13,5,copper,gold);
    rect(z,brass,lamp-4,100,9,11);rect(z,ivory,lamp-2,100,5,10);
    diamond(z,lamp,118,2,brass,4);
    glow(z,lamp,105,49,'#ff732d',.53);
    links(z,d*259,-112,d*259,198,45);
  }
  function bench(z,center,r){
    z.save();z.translate(center,0);
    for(const a of [-30,24])step(z,a,194,7,25,plum,copper);
    step(z,-36,188,73,8,copper,brass);
    step(z,-31,201,63,5,plum,copper);
    for(let j=0;j<3;j++)step(z,-17+j*14,205,14,12,plum,copper);
    if(center<0){
      // Hung tongs, files and casting hammers.
      step(z,-33,141,67,6,copper,brass);
      for(let j=0;j<6;j++){
        const x=j*10-25,h=r(11,23);
        rect(z,black,x-2,142,4,h+3);
        rect(z,brass,x-1,142,2,h);rect(z,copper,x,143,1,h);
        if(j%2===0)step(z,x-5,150,11,7,iron,'#a58778');
        else for(const s of sides){
          line(z,black,x-1,149,x+s*3-1,159,3);
          line(z,'#668194',x,149,x+s*3,159)
        }
      }
      poly(z,black,[-30,174,3,174,-3,180,-8,181,-9,184,-4,188,-27,188,-22,184,-22,181,-30,179]);
      rect(z,'#91756b',-30,174,33,2);rect(z,'#e9a962',-30,174,22);
      rect(z,'#3f3444',-21,176,12,8);rect(z,'#716065',-21,176,2,7);
      step(z,3,183,18,5,copper,brass);
      rect(z,gold,7,182,10);rect(z,ivory,8,182,3)
    }else{
      // Jars of enamel and a ledger laid open under a taper.
      for(const y of [148,170]){
        step(z,-28,y,56,5,plum,brass);
        for(let j=0;j<5;j++){
          const x=j*10-20,h=round(r(5,10)),col=[sea,brass,'#b64956'][floor(r(0,3))];
          step(z,x-2,y-h-3,5,5,copper,gold);
          step(z,x-4,y-h,9,h+1,col,'#929f97');rect(z,ivory,x-2,y-h+2,2)
        }
      }
      for(const d of sides){
        poly(z,brass,[0,184,d*10,181,d*13,187,0,188]);
        line(z,ivory,0,184,d*10,181);line(z,copper,2*d,185,d*9,183)
      }
    }
    const cx=center<0?26:-24;
    for(let j=0;j<3;j++){
      const x=cx+5*j-5,y=[178,172,181][j];
      rect(z,brass,x-1,y,3,188-y);rect(z,ivory,x-1,y,1,188-y);
      diamond(z,x,y-3,1,ivory,3)
    }
    glow(z,cx,174,35,'#ff732d',.54);
    z.restore()
  }
  function platform(z,r){
    rect(z,black,-242,217,485,20);
    for(let j=-10;j<=10;j++){
      const x=j*23;
      step(z,x-11,217,24,7,iron,'#458394');
      rect(z,abs(j)<=5?mint:'#539a95',x-10,217,r(8,21));
      rect(z,'#2d5774',x+r(-8,1),220,r(3,8));
      step(z,x-11,224,24,11,night,'#324b62');
      diamond(z,x,228,3,plum);diamond(z,x,228,2,j%2?copper:brass);
      if(abs(j)>3)for(let k=0;k<6;k++){
        const a=x+r(-9,9),h=r(1,7);
        rect(z,'#144450',a,217,2,h);rect(z,'#2e8878',a,217,2)
      }
    }
    for(const d of sides){
      for(let j=0;j<19;j++){
        const x=d*r(41,101),h=r(3,17);
        const u=x+r(-10,10);
        line(z,'#0c4648',x-1,216,u-1,217-h,3);
        line(z,'#168676',x,216,u,217-h);
        if(j%3===0)diamond(z,u,217-h,1,'#61dbc2',2)
      }
      for(let i=0;i<3;i++)step(z,d*234-17+i*3,207-8*i,35-i*6,10,iron,'#426178');
      for(let i=0;i<23;i++){
        const x=d*r(230,282),y=r(194,228);
        oval(z,black,x,y,10,10);oval(z,night,x,y-1,8,7);
        rect(z,iron,x-5,y-7,7)
      }
    }
  }
  function castBell(){
    const z=sheet(131,156),r=randomSeed(5224);z.translate(65,0);
    for(const d of sides){
      const x=d*8;
      ring(z,x,36,9,black,6);ring(z,x,36,8,copper,4);
      ring(z,x,35,8,gold);ring(z,x,37,5,brass)
    }
    ring(z,0,27,10,black,6);ring(z,0,27,9,brass,4);
    ring(z,0,26,9,gold);ring(z,0,28,7,copper);
    step(z,-12,37,25,8,copper,gold);
    // A cast shoulder, slender waist and flared mouth share the same facets.
    for(let y=42;y<130;y++){
      const w=round(y<64?11+17*Math.sqrt(1-((64-y)/22)**2):y<118?
        28+16*((y-64)/54)**3:44+6*smooth(117,124,y));
      const band=[57,61,71,101,114,118,122,127].some(b=>b===y||b+1===y);
      const a=w+(band?2:0);
      rect(z,plum,-a-2,y,2*a+5);
      for(const [p,c] of [[-1,gold],[-.92,copper],[-.78,brass],[-.54,gold],[-.39,ivory],
        [-.33,gold],[-.15,brass],[.18,'#bc5d2f'],[.41,copper],[.64,'#552839'],[.86,copper],[.95,brass]]){
        const x=round(a*p);
        rect(z,c,x,y,a-x+1)
      }
      if(band)rect(z,y%2?'#441435a3':'#ffda7cc2',-a,y,2*a+1);
      if(y%3===1)rect(z,'#55283955',r(-w+3,w-6),y,r(2,5))
    }
    for(const d of sides){
      for(let j=0;j<3;j++){
        const y=75+j*6;
        poly(z,copper,[10*d,y+7,25*d,y,24*d,y+5,11*d,y+9]);
        line(z,gold,10*d,y+7,24*d,y)
      }
    }
    for(let j=-3;j<=3;j++){
      diamond(z,j*7,67,2,plum,3);diamond(z,j*7,66,1,gold);
      diamond(z,j*10,108,4,copper,5);diamond(z,j*10,107,3,brass,4);
      diamond(z,j*10,107,1,plum,2)
    }
    diamond(z,0,87,12,copper,16);diamond(z,0,86,11,gold,15);diamond(z,0,86,9,plum,13);
    diamond(z,0,86,6,sea,10);diamond(z,0,86,4,jade,7);diamond(z,-1,84,2,mint,4);
    oval(z,plum,0,130,53,9);oval(z,brass,0,130,51,8);
    oval(z,gold,0,129,50,7);oval(z,'#492238',0,130,48,6);
    oval(z,'#132236',0,131,42,4);oval(z,sea,0,130,35,3);oval(z,jade,0,131,24,2);
    for(const path of [
      [2,43,8,51,6,58,17,69,10,78,17,87,12,94,23,101,16,109,21,115,14,122,18,131],
      [13,64,-2,56,-9,57,-15,50],[13,94,5,100,3,107],[18,115,31,110,37,110]
    ]){
      for(const [c,w] of [[plum,5],[sea,3],[mint,1]]){
        const d=(w-1)/2;
        for(let j=2;j<path.length;j+=2)line(z,c,path[j-2]-d,path[j-1]-d,path[j]-d,path[j+1]-d,w)
      }
    }
    glow(z,16,110,34,aether,.51);glow(z,0,86,17,aether,.51);
    return z.canvas
  }
  function chime(z,t){
    const swing=round(sin(t*1.39)*12);
    z.save();z.translate(0,round(3*sin(t*1.22)));
    glow(z,0,118,85,aether,.44);
    z.drawImage(bell,-65,0);
    line(z,plum,-2,128,swing-2,144,5);line(z,brass,-1,128,swing-1,144,3);
    line(z,gold,-1,128,swing-1,144);
    oval(z,plum,swing,144,6,7);oval(z,brass,swing,143,5);
    oval(z,gold,swing-1,142,3);rect(z,ivory,swing-3,140,2,2);
    const pulse=.39+.21*sin(t*2.1);
    glow(z,0,131,64,aether,pulse,13);
    glow(z,13,83,20,aether,pulse,47);glow(z,swing,145,16,'#ffb747',pulse);
    for(let j=0;j<9;j++){
      const d=j%2?1:-1,y=54+j*11+4*sin(j+t*1.61),x=d*(39+(j*17)%11+7*sin(j+t)+Math.max(j-5,0)*5);
      diamond(z,x,y,2,copper,4);diamond(z,x-d,y-1,1,j%3?gold:jade,3);
      if(sin(t*2+j)>.79)speck(z,x-1,y-2,2,ivory)
    }
    z.restore()
  }
  function shadeEdges(z,y,h){
    for(const d of sides){
      const shade=z.createLinearGradient(d*226,0,d*305,0);
      shade.addColorStop(0,'#090b1e00');shade.addColorStop(1,black);
      rect(z,shade,d<0?-half:226,y,half-226,h)
    }
  }
  function bake(){
    const z=sheet(half*2,top+water+depth),r=randomSeed(83653);
    z.translate(half,top);
    rect(z,black,-half,-top,half*2,top+water+depth);
    for(let y=-top;y<216;y+=11)for(let x=-298;x<282;){
      const w=round(r(9,31));rect(z,r()>.5?night:'#141b32',x,y,w,10);
      if(r()>.51)rect(z,'#1e233b',x,y,r(6,w));
      x+=w+1
    }
    rose(z,r);
    for(const d of sides){
      colonnade(z,d,r);bench(z,187*d,r);
      for(const [x,y,w] of [[53,126,14],[66,118,5],[79,94,3]]){
        poly(z,'#66ffeb11',[x*d,y,(x+w)*d,y-8,(x+w*2+24)*d,216,(x+22)*d,216])
      }
    }
    platform(z,r);
    shadeEdges(z,-top,water+top);
    bell=castBell();
    return z
  }
  function pool(g,sites){
    // Compress the reflected architecture, including the suspended bell,
    // into the pool. Repaint the offerings when the keeper makes a choice.
    const below=sheet(half*2,water);below.translate(half,0);
    below.drawImage(hall.canvas,-half,-top);chime(below,0);
    props(below,0,half*2,0,g,sites);
    for(let i=0;i<depth;i++){
      const y=water-1-round(i*1.8);
      hall.drawImage(below.canvas,0,y,half*2,1,-half,water+i,half*2,1)
    }
    rect(hall,vertical(hall,water,water+depth,[[0,'#15264459'],[.33,'#07162ea9'],[1,'#090b1ef7']]),-half,water,half*2,depth);
    rect(hall,'#2e7785',-240,water,480);
    shadeEdges(hall,water,depth)
  }
  function draw(z,cam,w,time,g,sites){
    if(!hall)hall=bake();
    const choice=g?.drop?.raid?.town?.foundry?.boon||'waiting';
    if(reflected!==choice){pool(g,sites);reflected=choice}
    const t=still?.matches?0:time,x=round(cam);
    z.save();
    rect(z,black,-w,-top,w*2,top+water+depth);
    z.translate(-x,0);
    z.drawImage(hall.canvas,0,0,half*2,top+water,-half,-top,half*2,top+water);
    for(const d of sides)if(abs(x-187*d)<w/2+80){
      wheel(z,187*d,106,t*.14*d);
      glow(z,97*d,104,31,'#ff732d',.32+.11*sin(4*t+d));
      glow(z,165*d,174,22,'#ffb747',.24+.09*sin(6*t+d))
    }
    if(abs(x)<w/2+84)chime(z,t);
    for(let j=0;j<55;j++){
      const a=round(145*sin(j*15)+9*sin(j+t*.72));
      if(abs(x-a)>w/2+10)continue;
      const b=round(213-(j*67+t*(4+j%7))%305);
      z.globalAlpha=.42+.39*sin(j+t*1.73);
      if(j%8===1){glow(z,a,b,9,aether,.61);speck(z,a,b,1,mint)}
      else rect(z,j%3?mint:ivory,a,b)
    }
    z.globalAlpha=1;
    for(let j=0;j<depth;){
      const h=Math.min(depth-j,j<30?2:4),dx=round((1+j*.042)*(sin(2*t+j*.51)+sin(j*.97-1.8*t)));
      z.drawImage(hall.canvas,0,top+water+j,half*2,h,-half+dx,water+j,half*2,h);
      j+=h
    }
    for(let j=0;j<89;j++){
      const a=round((j*173)%463-231+5*cos(j+t*1.16));
      if(abs(x-a)>w/2+18)continue;
      z.globalAlpha=.35+.31*sin(j+2*t);
      rect(z,j%4?'#4fa7b7':mint,a,water+(j*37)%84,3+j%14)
    }
    z.restore()
  }

  function handbell(z,x,y,lit){
    const trim=lit?gold:copper;
    ring(z,x,y-8,3,trim,2);
    oval(z,trim,x,y-2,6);rect(z,trim,x-6,y-2,13,6);
    rect(z,copper,x+2,y-5,3,9);rect(z,lit?ivory:brass,x-4,y-5,2,8);
    step(z,x-9,y+2,19,5,copper,trim);oval(z,trim,x,y+7,2)
  }
  function passage(z,kind,lit){
    const out=kind==='vaultExit',rim=lit?jade:'#455767';
    oval(z,black,0,-34,24);rect(z,black,-24,-35,49,35);
    ring(z,0,-34,22,iron,7);ring(z,0,-34,23,'#4d7988');
    ring(z,0,-34,17,brass,2);
    for(let j=-4;j<=4;j++){
      const a=j*PI/8;
      line(z,black,17*sin(a),-34-17*cos(a),23*sin(a),-34-23*cos(a))
    }
    rect(z,black,-17,-34,35,34);
    for(const s of sides){
      const x=21*s;
      for(let j=0;j<4;j++)step(z,x-5,-36+j*9,11,10,iron,'#527383');
      step(z,x-7,-40,15,7,copper,brass);
      rect(z,rim,x-3*s,-33,1,30);
      if(!out){
        for(let j=0;j<4;j++){
          const h=[10,17,24,9][j];
          rect(z,'#134349',x+j*s,-49,2,h);
          for(let k=0;k<h;k+=4)rect(z,'#258074',x+j*s-1,-49+k,3,2)
        }
      }
    }
    if(lit){
      rect(z,vertical(z,-40,0,[[0,'#06142600'],[1,'#21cdadab']]),-15,-40,31,40);
      for(let j=0;j<4;j++)rect(z,'#5ac2ae',-5-3*j,-13+3*j,11+j*6)
    }else for(let j=-2;j<=2;j++)step(z,j*6-2,-44,5,42,iron,'#506782');
    step(z,-28,-5,57,6,iron,rim);
    oval(z,black,0,-51,12);ring(z,0,-51,11,brass,2);
    if(out){
      for(let j=0;j<2;j++)for(const d of sides)line(z,rim,-1,-57+j*6,d*5-1,-52+j*6,2)
    }else handbell(z,0,-50,lit)
  }
  function altar(z,kind,lit){
    const bright=kind==='shelter'?jade:gold,edge=lit?bright:copper;
    step(z,-22,-6,45,7,iron,brass);step(z,-18,-11,37,7,plum,copper);
    step(z,-11,-22,23,14,iron,brass);
    for(const d of sides){
      step(z,d*9-3,-23,7,15,plum,edge);
      poly(z,black,[11*d,-22,20*d,-30,17*d,-16,9*d,-13]);
      line(z,edge,12*d,-21,19*d,-28);
      diamond(z,d*18,-28,2,edge,4)
    }
    step(z,-16,-23,33,6,copper,edge);diamond(z,0,-15,5,plum,7);
    diamond(z,0,-15,3,edge,5);
    if(!lit)ring(z,0,-36,11,iron,2)
  }
  function blessing(shelter){
    const z=sheet(39,39);z.translate(19,19);
    const bright=shelter?jade:gold,light=shelter?mint:ivory;
    oval(z,black,0,0,16);
    ring(z,0,0,15,copper,3);ring(z,0,0,14,bright);
    for(const s of sides)diamond(z,16*s,0,2,light,3);
    if(shelter){
      poly(z,bright,[-8,-7,0,-10,8,-7,8,1,6,5,0,11,-6,5,-8,1]);
      poly(z,sea,[-6,-5,0,-8,6,-5,6,1,0,8,-6,1]);
      poly(z,light,[-6,-5,0,-8,0,8,-6,1])
    }else{
      poly(z,bright,[2,-10,7,-10,2,-2,7,-2,-4,11,-1,2,-7,2]);
      line(z,light,-6,1,2,-10);line(z,light,-3,9,6,-2)
    }
    return z.canvas
  }
  function lift(z,kind,lit){
    for(const d of sides){
      const x=d*17;
      links(z,x,-80,x,-4,12);
      step(z,x-4,-80,9,75,plum,copper);rect(z,brass,x-2,-78,1,73);
      for(let j=0;j<3;j++)step(z,x-5,-58+j*23,11,6,iron,brass)
    }
    step(z,-23,-76,47,9,copper,brass);
    step(z,-23,-7,47,8,copper,gold);rect(z,lit?jade:iron,-18,-6,37);
    links(z,0,-68,0,-40,4);
    oval(z,black,0,-35,13);ring(z,0,-35,12,lit?jade:copper);
    handbell(z,0,-34,lit);
    rect(z,brass,-1,-27,3,10);step(z,-6,-20,13,6,plum,lit?jade:copper)
  }
  function crank(z,kind,lit,done){
    step(z,-14,-7,29,8,iron,brass);step(z,-8,-20,17,16,copper,gold);
    links(z,-11,-33,-11,-5,4);links(z,11,-33,11,-5,4);
    step(z,-14,-34,29,6,copper,gold);
    oval(z,black,0,-20,13);gear(z,0,-20,10,.1);
    const d=done?1:-1;
    line(z,black,-2,-22,12*d-2,-35,5);line(z,brass,-1,-21,12*d-1,-34,3);
    oval(z,black,d*12,-33,5);oval(z,lit?jade:iron,d*12,-33,4);
    rect(z,lit?mint:'#698393',d*12-2,-35,3,2)
  }
  function cache(z,kind,lit,done){
    const y=done?-29:-20;
    step(z,-14,y,29,11,copper,brass);step(z,-11,y-2,23,5,plum,gold);
    if(done)step(z,-12,y+2,25,15,night,copper);
    step(z,-15,-13,31,14,copper,brass);
    for(const d of sides){
      step(z,d*11-2,-14,5,14,plum,brass);
      rect(z,gold,d*11-1,-12,2,2)
    }
    rect(z,lit?gold:plum,-13,-13,27,2);
    step(z,-4,-15,9,10,plum,lit?gold:brass);diamond(z,0,-10,2,lit?ivory:iron,3)
  }
  const objects={
    alcove:[passage,65],vaultExit:[passage,65],resonance:[altar,64],shelter:[altar,64],
    liftCall:[lift,82],chain:[crank,41],cache:[cache,35]
  };
  function props(z,cam,w,time,g,sites=[]){
    if(g?.drop?.raid?.defense)return;
    const town=g?.drop?.raid?.town,lane=town?.lane;
    for(const s of sites){
      const kind=s.kind;
      if(!Object.hasOwn(objects,kind)||lane&&s.lane&&s.lane!==lane||abs(s.x-cam)>w/2+42)continue;
      const [paint,h]=objects[kind],lit=!s.done&&!s.locked;
      const key=kind+(s.done?'used':s.locked?'shut':'open');
      let art=plates.get(key);
      if(!art){
        const c=sheet(65,h+5);c.translate(32,h);
        oval(c,'#0b081bb5',0,-1,paint===crank||paint===cache?17:26,3);
        paint(c,kind,lit,s.done);
        art=c.canvas;plates.set(key,art)
      }
      const rise=!s.y&&typeof terrain!=='undefined'?round(terrain.at(g,s.x)):0;
      z.save();z.translate(round(s.x-cam),218-round(s.y||0)-rise);
      if(rise&&typeof townProps!=='undefined')townProps.footing(z,g,s.x,rise,23);
      z.drawImage(art,-32,-h);
      const t=still?.matches?0:time,pulse=.5+.5*sin(t*3);
      if(paint===altar&&(lit||s.done&&town?.foundry?.boon===kind)){
        if(!plates.has(kind))plates.set(kind,blessing(kind==='shelter'));
        const y=lit?-45+round(2*sin(t*2)):-37;
        z.drawImage(plates.get(kind),-19,y-19)
      }
      if(s.locked&&!s.done){
        const y=paint===lift?-35:paint===cache?-16:paint===crank?-24:-32;
        ring(z,0,y-6,5,black,4);ring(z,0,y-6,4,'#ff976a',2);
        step(z,-7,y-5,15,12,'#932337','#ff976a');rect(z,black,-1,y-2,3,5);
        glow(z,0,y,21,'#ff4433',.32+pulse*.14)
      }else if(lit){
        const warm=kind==='resonance'||paint===cache,col=warm?'#ff9e2c':aether;
        const y=paint===lift?-35:paint===cache?-12:paint===crank?-29:paint===altar?-45:-16;
        if(paint===altar)glow(z,0,-17,30,col,.24,7);
        glow(z,0,y,34,col,.32+.16*pulse);
        for(let j=0;j<4;j++){
          const q=(t*.43+j*.25)%1;
          speck(z,18*sin(j*2+t),y+13-q*31,q>.3&&q<.7?1:0,warm?ivory:mint)
        }
      }
      z.restore()
    }
  }
  return {draw,props}
})();
