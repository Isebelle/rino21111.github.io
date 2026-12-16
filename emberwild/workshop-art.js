'use strict';
// Furniture is anchored at the middle of its footprint. Only the little
// moving lights are painted each frame. Hardware and joinery are cached.
window.workshopArt=(()=>{
  const plates=new Map(),bays=['sword','spear','greatsword'],both=[-1,1];
  const dark='#140e20',ink='#241529',soot='#342032',walnut='#4d2937',bark='#70373b',
    oak='#96443b',copper='#c97345',amber='#f49c4e',gold='#ffd376',cream='#fff4c3',
    red='#b33038',wine='#731e31',iron='#493344',steel='#8e6560';
  const shelfCandles=[[-23,-40,8],[-17,-40,5],[20,-40,9],[25,-40,5]];
  const deskCandles=[[24,-27,9]];
  const tableCandles=[[12,-26,10]];
  function stamp(c,key,painter,...args){
    let art=plates.get(key);
    if(!art){
      const z=sheet(80,101);
      z.translate(40,101);painter(z,...args);art=z.canvas;plates.set(key,art)
    }
    c.drawImage(art,-40,-101)
  }
  function gem(c,x,y,w,color){
    poly(c,color,[x,y-w,x+w,y,x,y+w+1,x-w,y])
  }
  function pin(c,x,y){
    rect(c,ink,x-1,y-1,3,3);rect(c,copper,x-1,y-1,2,2);rect(c,gold,x-1,y-1)
  }
  function board(c,x,y,w,h){
    rect(c,dark,x,y,w,h);rect(c,walnut,x+1,y+1,w-2,h-2);
    rect(c,oak,x+1,y+1,w-2,2);rect(c,copper,x+2,y+1,w-4);
    rect(c,bark,x+w*.27,y+h-2,w*.37)
  }
  function arch(c,x,y,r,bottom,color){
    for(let d=-r;d<=r;d++){
      const v=y-round(Math.sqrt((r+.22)**2-d*d));
      rect(c,color,x+d,v,1,bottom-v)
    }
  }
  function wax(c,lights){
    for(const [x,y,h] of lights){
      rect(c,dark,x-2,y-1,6,2);rect(c,copper,x-2,y-1,5);
      rect(c,oak,x-1,y-h,3,h-1);rect(c,gold,x,y-h,2,h-2);
      rect(c,cream,x-1,y-h,4);rect(c,cream,x+1,y-h,1,3);
      rect(c,dark,x,y-h-1)
    }
  }
  function flicker(c,lights,t){
    for(const [x,y,h] of lights){
      const v=.55*sin(t*8+x)+.4*cos(13*t-x),b=y-h-3;
      glow(c,x,b,21,'#ff7623',.5+v*.06);
      rect(c,'#ff7b22',x-1,b-1,3,3);rect(c,'#ffba41',x+v,b-3,1,4);
      rect(c,cream,x,b-1,1,3);glow(c,x,b,7,'#ffbc31',.65)
    }
  }
  function door(c,moon,open){
    const rim=moon?'#85bdff':gold,shine=moon?'#d3e6ff':cream;
    const sky=vertical(c,-77,-5,moon?[[0,'#312d69'],[.42,'#859be0'],[1,'#627dcc']]:
      [[0,'#e56e49'],[.33,'#ffec93'],[.6,'#ffae51'],[1,'#fff1b5']]);
    arch(c,0,-56,25,-3,dark);arch(c,0,-56,23,-4,oak);
    arch(c,0,-56,22,-4,copper);arch(c,0,-56,21,-4,walnut);
    arch(c,0,-56,19,-4,dark);arch(c,0,-56,17,-4,sky);
    for(const s of both){
      for(let i=0;i<6;i++){
        const a=i*PI/12;
        line(c,ink,s*round(25*cos(a)),-56-round(25*sin(a)),s*round(20*cos(a)),-56-round(20*sin(a)))
      }
      const x=s*22;
      rect(c,bark,x-2,-55,5,51);rect(c,copper,x-2,-55,1,51);
      for(const y of [-57,-16]){
        board(c,x-4,y,9,6);pin(c,x,y+3)
      }
    }
    gem(c,0,-79,6,ink);gem(c,0,-79,4,copper);gem(c,0,-79,2,gold);
    rect(c,dark,-18,-57,37,4);rect(c,bark,-18,-55,37);
    for(const dx of [-12,0,12])line(c,walnut,0,-56,dx,dx?-68:-73,2);
    gem(c,0,-59,4,ink);gem(c,0,-59,2,rim);
    const edge=open?11:17;
    rect(c,ink,-17,-53,edge+18,48);
    for(let x=-16;x<edge-2;x+=5){
      rect(c,bark,x,-53,4,48);rect(c,oak,x,-53,1,48);
      rect(c,walnut,x+2,-20+round(2*sin(x)),1,5)
    }
    const mid=open?-3:0;
    arch(c,mid,-41,10,-27,ink);arch(c,mid,-41,9,-28,copper);
    arch(c,mid,-41,8,-29,sky);
    for(let dx of [-4,3])rect(c,walnut,mid+dx,-48,2,20);
    rect(c,walnut,mid-8,-39,17,2);rect(c,ink,mid-9,-30,19,2);
    rect(c,copper,mid-9,-30,19);
    for(let y of [-49,-15]){
      rect(c,dark,-18,y,8,4);rect(c,iron,-18,y,7,2);rect(c,steel,-18,y,7);
      pin(c,-14,y+1)
    }
    const latch=edge-5;
    rect(c,dark,latch-2,-26,5,10);gem(c,latch,-23,3,copper);
    gem(c,latch,-23,2,gold);rect(c,cream,latch-1,-24);
    rect(c,amber,-16,-6,edge+16);
    board(c,-24,-5,49,5);rect(c,rim,-16,-4,34);rect(c,shine,2,-4,13);
    if(open){
      rect(c,shine,12,-51,1,46);
      for(let i=0;i<5;i++)rect(c,moon?'#39406f':'#bd7354',13+i,-6-i%3,1,1+i%3)
    }
  }
  function mason(c,r,x,y,w,h){
    rect(c,dark,x,y,w,h);rect(c,r()<.5?'#534052':'#644953',x+1,y+1,w-1,h-1);
    rect(c,'#87605e',x+1,y+1,w-2);rect(c,'#413041',x+w-2,y+2,2,h-2);
    rect(c,'#372538',x+1,y+h-2,w-1,2);
    rect(c,'#93605a',x+2,y+2,r(1,w*.4))
  }
  function hearth(c,worn){
    const r=randomSeed(420);
    rect(c,dark,-21,-101,43,56);
    for(let j=0;j<9;j++){
      for(let x=-20;x<20;){
        const w=Math.min(41-(x+20),floor(r(8,16)));
        const size=21-x-w<6?21-x:w;
        mason(c,r,x,-101+j*6,size,6);x+=size
      }
    }
    rect(c,vertical(c,-101,-47,[[0,'#100619bc'],[.38,'#10061930'],[1,'#100619aa']]),-21,-101,43,54);
    if(worn){
      oval(c,'#201b2f98',0,-71,16);
      pin(c,0,-82);line(c,steel,0,-81,-3,-78);line(c,steel,-3,-78,0,-75)
    }else shield(c);
    fireplace(c,r,worn)
  }
  function shield(c){
    // Enameled sun shield and gilded rivets over the mantel.
    oval(c,dark,0,-70,18);oval(c,oak,0,-71,17);oval(c,amber,0,-71,16);
    oval(c,ink,0,-71,15);oval(c,wine,0,-71,13);
    for(let j=-12;j<=12;j++){
      let w=round(Math.sqrt(13*13-j*j));
      rect(c,red,-w,-71+j,w)
    }
    for(let j=0;j<12;j++)pin(c,round(15*cos(j*PI/6)),-71+round(15*sin(j*PI/6)));
    gem(c,0,-71,11,gold);gem(c,0,-71,9,wine);gem(c,0,-71,6,amber);
    oval(c,ink,0,-71,4);oval(c,steel,0,-71,3);rect(c,cream,-1,-73,2);
  }
  function fireplace(c,r,worn){
    for(const s of both){
      line(c,dark,s*21,-53,s*28,-42,3);
      for(let j=0;j<4;j++){
        mason(c,r,s*24-5,-35+j*8,11,8);
        rect(c,j===0?oak:copper,s*19,-34+j*8,1,6)
      }
    }
    rect(c,dark,-18,-36,37,31);
    rect(c,vertical(c,-34,-5,[[0,'#1c1021'],[1,'#772432']]),-17,-34,35,30);
    for(let i=0;i<5;i++){
      rect(c,ink,-17,-34+6*i,35);
      for(let j=-1;j<2;j++)rect(c,ink,j*11+(i%2)*5,-34+6*i,1,6)
    }
    board(c,-34,-41,69,7);rect(c,amber,-32,-40,65);
    for(let s of both){
      pin(c,29*s,-38);
      line(c,ink,-s*13,-9,s*10,-15,5);
      line(c,oak,-s*12,-9,s*11,-15,3);
      line(c,'#ff4d1d',-s*11,-10,s*10,-15);
      oval(c,bark,12*s,-9,3);oval(c,copper,12*s,-9,2);rect(c,amber,12*s,-10)
    }
    for(let j=0;j<5;j++)mason(c,r,-32+j*13,-5,13,5);
    rect(c,copper,-21,-4,42);rect(c,amber,-12,-4,24);
    if(!worn)wax(c,shelfCandles);
    else{
      rect(c,'#302035a0',-18,-34,37,29);
      for(let i=0;i<15;i++)rect(c,i%3?'#604451':'#99746b',r(-15,15),r(-10,-5),r(1,4));
      // Empty iron kettle on the cold mantle.
      oval(c,ink,-18,-51,6);oval(c,steel,-18,-51,5);oval(c,ink,-18,-51,4);
      oval(c,dark,-18,-46,8,6);oval(c,iron,-18,-46,7,5);
      rect(c,steel,-24,-50,13);rect(c,'#b6927b',-23,-49,2,4);
      line(c,ink,-13,-48,-9,-52,3);line(c,steel,-13,-48,-9,-52);
      rect(c,dark,-24,-43,13,2)
    }
  }
  function cinders(c,t){
    const k=floor(t*16)/16,p=.65+.28*sin(4*k)+.07*sin(13*k);
    glow(c,0,-10,39,'#ff5417',.29+.21*p,27);
    glow(c,0,-2,26,'#ff7227',.19+.08*p,5);
    for(let i=-2;i<=2;i++){
      const x=i*4,y=-8+(i%2);
      rect(c,'#ae3132',x-3,y-1,7,3);rect(c,'#ff6920',x-1,y-1,3);
      if(p+sin(i*13+k*3)>.75)rect(c,amber,x-2,y,2)
    }
    const h=round(1+8*p*p);
    for(let j=0;j<h;j++){
      const x=sin(12*k+j/2)*j*.2;
      rect(c,'#ff4e13',x-1,-10-j,3);
      if(j<h-2)rect(c,'#ffbf3d',x,-10-j);
      if(j<h-4)rect(c,'#fff9b8',x,-10-j)
    }
    glow(c,1,-10,17,'#ff7017',.38+.24*p);
    const u=t*.43%1;
    rect(c,u<.67?'#ff9726':'#b74328',5*sin(u*9),-12-20*u)
  }
  function fire(c,t,worn){
    const p=.94+.042*sin(9*t)+.023*sin(14*t),k=floor(t*18)/18;
    glow(c,0,-16,67,'#fa5215',.54*p,60);
    glow(c,0,-3,61,'#ff7216',.43*p,13);
    for(let i=0;i<3;i++){
      const col=['#f44a1b','#ff9126','#ffe370'][i];
      for(let j of [-1,1,0]){
        const h=round((22-i*5+sin(k*9+j*2)*3+cos(15*k-j*4)*2)*(j?.66:1));
        for(let a=0;a<h;a++){
          const f=a/h,w=round((1-f)*(6-i*1.5+sin(a*.5-k*14)));
          const x=j*8+3*f*sin(a*.45-k*8+j)+2*f*sin(k*11+2*j);
          rect(c,col,x-w,-11-a,2*w+1)
        }
      }
    }
    glow(c,0,-13,21,'#ff810f',p*.85,19);
    for(let i=0;i<11;i++){
      let u=(t*(.53+i*.021)+i*.618)%1;
      rect(c,u>.6?'#ee3811':gold,11*sin(i*3.2+t+u*2),-8-25*u,1,u>.6?1:2)
    }
    if(!worn)flicker(c,shelfCandles,t)
  }
  // Removable starter banners. The table and chairs behind them stay put.
  function bay(c,index){
    if(index===0){
      // A strip of old sacking hung from a nail. The keeper's sword rests
      // by its crooked guard on the two pegs, well clear of the splinters.
      oval(c,'#120c218e',0,-48,17,25);
      line(c,dark,0,-76,-10,-66,2);line(c,dark,0,-76,10,-66,2);
      line(c,steel,0,-76,-10,-66);line(c,steel,0,-76,10,-66);
      rect(c,ink,-1,-77,3,3);rect(c,steel,-1,-77,2,2);
      for(let x=-11;x<=11;x++){
        const h=39+(x+13)*3%5-(x===6||x===-8?5:0);
        rect(c,dark,x,-66,1,h+1);
        rect(c,x===-9||x===6?'#462d34':abs(x)>8?'#62403d':'#352836',x,-66,1,h-1)
      }
      for(let j=0;j<8;j++)line(c,'#8c6150',-10,-63+4*j,-9,-62+4*j);
      rect(c,'#724437',6,-60,5,7);
      for(let j=0;j<3;j++)rect(c,'#aa7253',6,-60+3*j,2);
      board(c,-14,-70,29,5);board(c,-12,-42,25,5);
      for(const s of both){
        rect(c,ink,s*11-1,-69,3,3);rect(c,steel,s*11-1,-69,2,2);
        rect(c,dark,s*5-2,-41,5,5);rect(c,bark,s*5-1,-40,3,3);
        rect(c,copper,s*5-1,-40,3)
      }
      const icon=sheet(46,78);arms.display[0](icon,23,39);
      c.drawImage(icon.canvas,-16,-75,33,56);
      return
    }
    const tint=[amber,'#65e5d1','#cc90fd'][index];
    const velvet=['#472031','#14303b','#332039'][index];
    oval(c,'#120c21ac',0,-49,21,30);
    for(let s of both){
      rect(c,oak,s*9-1,-82,3,9);
      rect(c,copper,s*9,-81,1,8)
    }
    board(c,-19,-77,39,5);
    for(let s of both)pin(c,s*16,-75);
    for(let x=-15;x<=15;x++){
      const h=55-round(abs(x)*.48);
      rect(c,dark,x,-72,1,h);
      if(abs(x)<=14)rect(c,abs(x)===14?copper:velvet,x,-72,1,h-2);
      rect(c,amber,x,-75+h)
    }
    rect(c,vertical(c,-72,-25,[[0,'#120b1bc2'],[.5,'#120b1b30'],[1,'#120c21a0']]),-13,-72,27,47);
    for(let s of both)rect(c,oak,s*12,-71,1,45);
    // Downsample once into the cached plate to keep the weapons at body scale.
    const icon=sheet(46,78);arms.display[index](icon,23,39);
    c.drawImage(icon.canvas,-14,-72,29,49);
    gem(c,0,-21,3,ink);gem(c,0,-21,2,tint);rect(c,cream,0,-22)
  }
  function gleam(c,t,i){
    const pulse=.8+.2*sin(t*4);
    if(i===0){
      glow(c,0,-50,24,'#ffb069',.21*pulse,35);
      for(const s of both){
        line(c,amber,s*14,-69,s*14,-66);line(c,amber,s*14,-69,s*10,-69);
        rect(c,gold,s*14,-69)
      }
      return
    }
    glow(c,0,-49,27,'#ff9a31',.28*pulse,44);
    glow(c,0,-2,33,'#ff8b39',.33*pulse,9);
    for(let s of both){
      line(c,gold,s*14,-71,s*14,-26);line(c,amber,s*14,-26,0,-19);
      rect(c,cream,s*16-1,-76,3,3);glow(c,s*16,-75,10,'#ffaa39',pulse*.64)
    }
    const f=(t*.89+i*.23)%1;
    if(f<.42)speck(c,-2+4*f,-68+f*23,2*sin(f*PI/.42),cream)
  }
  function banner(c){
    for(let x=-11;x<=11;x++){
      const h=66-round(abs(x)*.85);
      rect(c,dark,x,-91,1,h+2);
      rect(c,abs(x)>9?oak:x< -6?'#d44533':x<2?red:x<8?'#a22336':wine,x,-91,1,h);
      rect(c,amber,x,-94+h,1,2);
      if(abs(x)===9)rect(c,amber,x,-89,1,h-4)
    }
    rect(c,ink,-13,-95,27,4);rect(c,copper,-13,-94,27);
    for(const s of both){
      gem(c,12*s,-94,2,gold);
      rect(c,wine,s*7-2,-95,4,9);rect(c,red,s*7,-95,2,7)
    }
    for(let y of [-84,-43])rect(c,copper,-9,y,19);
    for(let i=0;i<4;i++)gem(c,0,-63,[9,7,5,2][i],[gold,wine,amber,cream][i]);
    for(let s of both)gem(c,0,-63+s*15,2,gold);
    rect(c,gold,0,-27,1,5);gem(c,0,-22,2,amber)
  }
  function flask(c,x,y,col,glint){
    rect(c,ink,x-2,y-13,5,9);rect(c,copper,x-1,y-13,3,2);
    rect(c,steel,x-1,y-11,3,5);
    oval(c,ink,x,y-5,5);oval(c,'#4f4055',x,y-5,4);
    rect(c,col,x-3,y-6,7,5);rect(c,glint,x-3,y-6,7);
    rect(c,cream,x-2,y-8,1,4);rect(c,glint,x+1,y-3,2)
  }
  function bench(c,moon){
    // A view through leaded panes, with the same mountains as the valley.
    arch(c,0,-73,24,-40,dark);arch(c,0,-73,22,-42,oak);
    arch(c,0,-73,21,-42,copper);arch(c,0,-73,20,-42,ink);
    const sky=moon?['#1d194c','#47468f','#82a6ce']:['#975189','#ff9357','#ffe8a0'];
    arch(c,0,-73,18,-43,vertical(c,-90,-45,[[0,sky[0]],[.53,sky[1]],[.84,sky[2]]]));
    const sx=moon?-7:7,sy=moon?-79:-69;
    if(moon)for(let i=0;i<10;i++)rect(c,'#a9ccf8',round(11*sin(i*3.5)),-70-i*1.75);
    oval(c,moon?'#eaf7ff':'#ffffbe',sx,sy,5);
    poly(c,moon?'#44386e':'#ab5d68',[-18,-62,-10,-69,0,-58,13,-66,18,-61,18,-43,-18,-43]);
    for(let j=0;j<2;j++){
      const col=(moon?['#343062','#161636']:['#884065','#47243b'])[j];
      for(let i=0;i<10;i++){
        const x=-15+i*3.25+j,y=-64+5*j+(i*11)%8;
        for(let k=0;k<6;k++){
          const w=round(k*.45);
          rect(c,col,x-w,y+k*2,1+w*2,-43-y-k*2)
        }
      }
    }
    for(let x of [-12,0,12]){
      let y=x?-87:-91;
      rect(c,ink,x-1,y,3,-42-y);rect(c,oak,x,y,1,-42-y)
    }
    rect(c,ink,-18,-73,37,3);rect(c,copper,-18,-73,37);
    gem(c,0,-72,4,bark);gem(c,0,-72,2,amber);
    board(c,-26,-46,53,5);rect(c,amber,-21,-45,43);
    for(let s of both){
      rect(c,dark,27*s-4,-23,8,23);rect(c,bark,27*s-3,-22,6,21);
      rect(c,oak,27*s-3,-22,1,21);pin(c,27*s,-17)
    }
    board(c,-32,-28,65,7);rect(c,amber,-30,-27,61);
    for(let i=0;i<3;i++){
      const x=-29+i%2*2,y=-31-i*4;
      rect(c,ink,x,y,16,4);rect(c,i===1?'#276865':wine,x+1,y,14,3);
      rect(c,'#e6ac75',x+4,y+1,11,2);rect(c,copper,x+2,y,1,3)
    }
    flask(c,-4,-27,'#187077','#60fff0');flask(c,10,-27,'#a33b5b','#ff8b95');
    wax(c,deskCandles);
    // Iron-bound supply chest under the writing surface.
    rect(c,dark,-20,-19,41,19);
    for(let j=0;j<3;j++)board(c,-19,-18+6*j,39,6);
    for(let x of [-16,12]){
      rect(c,ink,x,-19,5,18);rect(c,iron,x+1,-18,3,17);rect(c,steel,x+1,-18,1,16);
      pin(c,x+2,-16);pin(c,x+2,-4)
    }
    rect(c,dark,-19,-12,39,2);rect(c,ink,-4,-14,9,8);rect(c,copper,-3,-13,7,6);
    rect(c,gold,-3,-13,7);rect(c,dark,-1,-11,2,3)
  }
  // The settled hall. The seats face inwards, leaving space at the
  // middle of the table for the embroidered runner and a bowl of apples.
  function seat(c,x,d){
    c.save();c.translate(x,0);c.scale(d,1);
    for(const u of [0,14]){
      rect(c,dark,u-2,-14,5,14);rect(c,bark,u-1,-13,3,12);
      rect(c,oak,u+1,-12,1,11);rect(c,copper,u-1,-3,3)
    }
    board(c,-2,-9,19,4);
    rect(c,dark,-3,-37,6,32);rect(c,bark,-2,-36,4,28);
    rect(c,copper,1,-35,1,21);gem(c,0,-36,3,ink);gem(c,0,-36,2,amber);
    rect(c,ink,-1,-32,5,13);rect(c,red,0,-31,3,11);rect(c,amber,2,-30,1,9);
    board(c,-3,-15,23,5);rect(c,wine,1,-17,17,3);rect(c,red,2,-17,15,2);
    rect(c,'#ed7451',3,-17,12);pin(c,0,-13);
    c.restore()
  }
  function provisions(c){
    seat(c,16,1);
    // Stoneware crocks, stacked bowls, and loaves on an oak sideboard.
    board(c,-27,-24,36,24);
    for(let x of [-24,-9]){
      board(c,x,-21,15,18);rect(c,walnut,x+3,-17,9,11);
      rect(c,bark,x+3,-17,1,11);pin(c,x+7,-12)
    }
    board(c,-29,-29,40,7);rect(c,amber,-26,-28,29);
    for(const y of [-72,-51]){
      for(const x of [-19,19])line(c,walnut,x,-1+y,x,y+8,3);
      board(c,-24,y,49,5)
    }
    for(const y of [-51,-29]){
      for(const x of (y===-51?[-16,-3,11]:[-19,-6])){
        const h=x===-3||x===-19?14:11,teal=x===-16||x===-6;
        oval(c,ink,x,y-6,6,6);oval(c,teal?'#285057':oak,x,y-6,5);
        rect(c,teal?'#50877a':copper,x-4,y-h+2,9,h-4);
        rect(c,teal?'#a0bc86':amber,x-4,y-h+3,2,h-6);
        rect(c,walnut,x-5,y-h,11,3);rect(c,copper,x-4,y-h,9);
        rect(c,'#f9c586',x-2,y-7,5,4);rect(c,bark,x-1,y-6,3)
      }
    }
    for(let i=0;i<3;i++){
      const y=-74-i*4;
      oval(c,'#51394b',-12,y,7,3);rect(c,'#b89280',-18,y,13);
      rect(c,'#edd9aa',-19,y-1,15)
    }
    oval(c,walnut,8,-77,11,5);oval(c,copper,8,-78,10,4);
    for(let x of [1,6,11])line(c,gold,x,-78,x+3,-81);
    rect(c,oak,-3,-75,23,3);rect(c,amber,-3,-75,23)
  }
  function table(c,moon,worn,cold){
    // Round leaded-glass window. Chop each scanline to the circle so
    // the hills and their reflections stay behind the copper frame.
    for(const [r,col] of [[25,dark],[23,oak],[22,copper],[21,walnut],[19,dark]])oval(c,col,0,-69,r);
    const sky=cold?['#304667','#6590ac','#b3d5d6','#51769a']:moon?['#262452','#55559c','#97bae7','#5b679f']:['#995780','#e6896e','#ffd17d','#ba5760'];
    const glass=vertical(c,-87,-51,[[0,sky[0]],[.5,sky[1]],[.72,sky[2]],[1,sky[3]]]);
    oval(c,glass,0,-69,18);
    if(moon&&!cold)for(const [x,y] of [[-7,-81],[-13,-76],[-3,-73],[3,-84],[12,-78]])rect(c,'#96bce1',x,y);
    if(!cold)oval(c,moon?'#cbe6f9':'#ffeea6',6,-75,4);
    for(let x=-18;x<=18;x++){
      const h=floor(Math.sqrt(324-x*x)),bank=-65+round(3*sin(x*.33)+2*cos(x*.47));
      const y=Math.max(-69-h,bank-2),shore=-63+round(2*sin(x*.24));
      if(h>=8){
        if(y<shore)rect(c,moon?'#3b396a':'#9d5065',x,y,1,shore-y);
        rect(c,moon?'#292b56':'#59304b',x,shore,1,-60-shore)
      }
      if(h>10&&x%4===0)rect(c,moon?'#93b3d4':'#ffbc70',x,-59+round(2*sin(x*2)),3)
    }
    for(const x of [-10,0,10]){
      const h=x?15:19;
      rect(c,ink,x-1,-69-h,3,2*h+1);rect(c,oak,x,-69-h,1,2*h+1)
    }
    rect(c,ink,-18,-70,37,3);rect(c,oak,-18,-70,37);
    gem(c,0,-69,4,walnut);gem(c,0,-69,2,amber);
    for(const s of both){
      const x=23*s;
      rect(c,dark,x-4,-23,9,23);rect(c,bark,x-3,-22,6,21);
      rect(c,copper,x-3,-20,1,18);board(c,x-5,-5,11,5);pin(c,x,-16)
    }
    board(c,-28,-23,57,9);board(c,-34,-27,69,7);
    rect(c,amber,-32,-26,65);
    if(worn){
      // A single empty bowl and a tin cup. The cloth has been cut up.
      oval(c,ink,-7,-30,9,4);oval(c,'#574552',-7,-30,8,3);
      rect(c,'#ab8272',-16,-32,19,2);rect(c,'#d5b199',-14,-32,13);
      rect(c,walnut,-15,-33,17);line(c,'#ca9068',-18,-29,-25,-35,2);
      board(c,19,-34,7,8);rect(c,'#b79b86',20,-34,6);
      return
    }
    for(let x=-9;x<=9;x++){
      const h=19-round(abs(x)*.62);
      rect(c,ink,x,-27,1,h+1);
      rect(c,abs(x)===8?amber:abs(x)>6?wine:x<0?red:'#9a2431',x,-26,1,h-1);
      rect(c,gold,x,-29+h,1,2)
    }
    gem(c,0,-19,5,amber);gem(c,0,-19,3,wine);gem(c,0,-19,1,gold);
    for(const [x,y] of [[-12,-34],[-6,-36],[-1,-34],[-8,-33]]){
      oval(c,wine,x,y,3);oval(c,'#db442a',x,y-1,2);rect(c,amber,x-1,y-2);
      rect(c,'#818645',x,y-5,3,2)
    }
    oval(c,walnut,-7,-31,10,4);rect(c,copper,-16,-31,19,2);
    rect(c,amber,-17,-32,21);rect(c,oak,-13,-29,14,2);
    rect(c,copper,27,-33,5,5);rect(c,ink,28,-32,3,3);
    board(c,22,-34,7,8);rect(c,amber,23,-33,1,5);
    rect(c,'#ffdfb3',22,-34,7);rect(c,'#844531',23,-34,5);
    wax(c,tableCandles)
  }
  function steam(c,t){
    // Each wisp curls further away from the cup as it rises.
    for(let i=0;i<2;i++){
      const phase=(.48*t+i*.5)%1;
      for(let j=0;j<6;j++){
        const h=phase-j*.048;
        if(h<=0)break;
        const x=25+sin(h*9-t*1.8+i)*(1+2*h)+2*h;
        c.globalAlpha=.38*(1-h)*Math.min(1,h*7)*(1-j*.13);
        rect(c,'#ffeacd',x,-34-19*h,1+round(h*2),2)
      }
    }
    c.globalAlpha=1
  }
  function chair(c){
    seat(c,-16,-1);
    // Potted olive tree with a few autumn fruits.
    const r=randomSeed(91);
    for(const [x,y,d] of [[4,-50,9],[19,-55,9],[-2,-41,8],[15,-40,10],[8,-65,8],[1,-58,7]]){
      line(c,ink,10,-16,x,y,3);line(c,oak,11,-16,x,y);
      oval(c,'#19232d',x,y,d,d-2);
      for(let i=0;i<25;i++){
        let u=r(-1,1),v=r(-1,1)*Math.sqrt(1-u*u);
        const a=x+u*d,b=y+v*d;
        rect(c,v<-.4?'#7f904c':v<.1?'#4a6845':'#2b473d',a,b,4,3);
        if(u<-.2&&v<.4)rect(c,'#beae54',a,b,3)
      }
      oval(c,red,x-2,y+3,2);rect(c,amber,x-3,y+2,2)
    }
    oval(c,ink,10,-11,13,11);oval(c,oak,10,-11,11,10);
    oval(c,copper,6,-12,6,8);rect(c,amber,2,-15,2,8);
    board(c,-3,-23,27,6);rect(c,amber,-1,-22,19);
    rect(c,walnut,-1,-10,23,4);rect(c,copper,0,-9,21);board(c,1,-4,19,4)
  }
  function shutter(c,moon){
    // Fallen sash. Split braces still let in light from the quay.
    rect(c,dark,-23,-83,46,52);
    rect(c,moon?'#47607e':'#f09a67',-20,-80,40,45);
    for(let i=0;i<5;i++){
      const x=i*8-20;
      rect(c,dark,x,-80,7,45);rect(c,walnut,x+1,-80,6,43);
      rect(c,bark,x+1,-78,2,40);rect(c,i%2?oak:iron,x+1,-57+i*2,1,7)
    }
    for(const y of [-85,-36])board(c,-26,y,53,6);
    for(const s of both){
      const u=s*24;
      line(c,dark,u,-75,-u,-48,8);line(c,walnut,u+1,-74,1-u,-47,6);
      line(c,copper,u+1,-74,1-u,-47);line(c,bark,u+1,-73,1-u,-46,2);
      pin(c,u,-71);pin(c,2-u,-46)
    }
    board(c,-28,-9,37,8);board(c,-33,-16,41,8);
    rect(c,'#6d5361',-30,-15,27);rect(c,'#84524d',-17,-14,12);
    for(let i=0;i<3;i++)rect(c,steel,12+6*i,-3,5,2)
  }
  function bare(c,kind){
    if(kind==='provisions'){
      board(c,-24,-77,48,5);
      for(const x of [-18,17])rect(c,walnut,x,-72,3,7)
    }else if(kind==='chair'){
      seat(c,-16,-1);
      const r=randomSeed(21);
      for(let i=0;i<8;i++)rect(c,i%3?'#63484c':'#8e614f',r(0,35),r(-3,0),r(2,6))
    }else{
      // One iron peg, the faded outline of a banner and three torn ties.
      poly(c,'#76536736',[-11,-91,11,-91,11,-34,0,-28,-11,-34]);
      board(c,-12,-94,25,5);
      for(const x of [-9,-5,6])rect(c,wine,x,-91,3,x<0?9:16);
      pin(c,-8,-91);pin(c,7,-91)
    }
  }
  function draw(c,kind,x,y,t,n=0,active=false,worn=false,cold=false){
    c.save();c.translate(round(x),round(y));
    if(kind==='bench'&&worn){
      stamp(c,cold?'shutterWet':'shutter',shutter,cold);
      glow(c,0,-51,36,cold?'#638cd4':'#ff982f',.18)
    }else if(kind==='door'||kind==='bench'){
      const entrance=kind==='door',open=entrance&&active,paint=entrance?door:bench;
      const key=kind+(open?'Open':'');
      stamp(c,key,paint,false,open);
      if(n>0){
        c.globalAlpha=n;stamp(c,key+'Moon',paint,true,open);c.globalAlpha=1
      }
      const v=entrance?-46:-70;
      glow(c,0,v,37,'#ff8129',.39*(1-n),49);glow(c,0,v,41,'#729cff',.46*n,47);
      if(entrance){
        glow(c,4,-4,36,n<.5?'#ff8f28':'#6d88ff',open?.66:.37,9);
        if(open)glow(c,14,-29,21,n<.5?'#ff9a36':'#89baff',.62,35)
      }else{
        glow(c,-4,-32,10,'#45ffe1',.24+.05*sin(t*2));flicker(c,deskCandles,t)
      }
    }else if(kind==='hearth'){
      stamp(c,worn?'bareHearth':kind,hearth,worn);
      if(cold)cinders(c,t);
      else fire(c,t,worn)
    }else if(worn&&(kind==='banner'||kind==='chair'||kind==='provisions')){
      stamp(c,kind+'Bare',bare,kind)
    }else if(kind==='banner'){
      stamp(c,kind,banner)
    }else if(kind==='provisions'||kind==='chair'){
      stamp(c,kind,kind==='chair'?chair:provisions)
    }else if(kind==='table'){
      const key=cold?'rainTable':worn?'bareTable':kind;
      stamp(c,key,table,cold,worn,cold);
      if(!cold&&n>0){c.globalAlpha=n;stamp(c,key+'Moon',table,true,worn,false);c.globalAlpha=1}
      if(cold)for(const u of [-13,-6,-3,3,7,13]){
        const v=-79+((u+31)*31+t*37)%17;
        rect(c,'#c7efff9f',u,v,1,3)
      }
      glow(c,0,-69,41,'#ff893f',.3*(1-n));glow(c,0,-69,39,'#859fff',.28*n);
      if(!worn){flicker(c,tableCandles,t);steam(c,t)}
    }else{
      const i=bays.indexOf(kind);
      if(i>=0){stamp(c,kind,bay,i);if(active)gleam(c,t,i)}
    }
    c.restore()
  }
  return {draw}
})();
