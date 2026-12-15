'use strict';
// The keep is a continuous cutaway. Raise the grate to reveal the occupied
// rooms behind the curtain wall. Only visible bays need a painted plate.
const keepArt=(()=>{
  const motion=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  const I='#100c20',D='#21142a',bronze='#96513e',gold='#eea658',linen='#ffedb2',sides=[-1,1];
  const palettes=[
    ['#161124','#232033','#3d2c38','#71453e','#b46b4a','#feb357','#ff6c19','#fff1be','#215258','#348e7f'],
    ['#0c1026','#162138','#1d3349','#30546c','#487d8b','#6ec6bb','#2df7d5','#d1fff0','#1b4161','#347c8b'],
    ['#120c28','#241638','#383059','#605081','#b095bb','#fbe6d9','#4fffd3','#c6fff1','#513d7f','#806ec3'],
    ['#19152e','#302941','#534b63','#796c72','#c2ad94','#ffeac4','#ff9346','#fff2cc','#7c1031','#bd1f38'],
    ['#21152a','#362437','#57323b','#854e37','#cf8b50','#ffdf91','#ffab39','#fff5c6','#335444','#64824d'],
    ['#0a0921','#181539','#272450','#363063','#524b8d','#938fc9','#ffa947','#fff5ac','#38376a','#6550a6']
  ];
  let id,p,plates,sails;
  function block(z,x,y,w,h,r,c=1){
    rect(z,p[c],x,y,w,h);
    for(let j=0;j<h;j+=7){
      const v=y+j,b=Math.min(6,h-j-1);
      if(b<=0)continue;
      for(let u=x+1;u<x+w-1;){
        const n=Math.min(x+w-u-1,floor(r(8,23)));
        const q=c+(r()>.67?2:1);
        rect(z,p[q],u,v,n,b);
        rect(z,p[c],u,v+b-1,n,1);
        if(r()>.4)rect(z,p[q+1],u,v,round(n*r(.24,.84)));
        if(n>4)rect(z,p[c+1],u+2,v+round(b*.4),round(n*.25));
        u+=n+1
      }
    }
  }
  function gem(z,x,y,s,c){
    poly(z,c,[x,y-s,x+s,y,x,y+s+1,x-s,y])
  }
  function bar(z,x,y,w){
    rect(z,I,x,y,w,8);rect(z,p[3],x+1,y+1,w-2,5);
    rect(z,p[5],x,y+1,w);rect(z,p[2],x+1,y+4,w-2,2);
    for(let i=x+5;i<x+w-3;i+=8)rect(z,p[4],i,y+3,3,2)
  }
  function pillar(z,x,y,b=213){
    rect(z,I,x-10,y,21,b-y);
    for(const [a,n,c] of [[-8,17,2],[-7,4,4],[-6,1,5],[-2,5,3],[4,2,1],[7,2,3]])rect(z,p[c],x+a,y,n,b-y);
    for(let k=y+26;k<b-18;k+=46)bar(z,x-11,k,23);
    bar(z,x-14,b-10,29);bar(z,x-16,b-4,33);
    for(let j=0;j<3;j++)bar(z,x-17+2*j,y+j*5,35-4*j)
  }
  function chain(z,x,y,b){
    rect(z,I,x-1,y,3,b-y);
    for(let j=y;j<b;j+=6){
      rect(z,p[4],x-1,j,1,4);rect(z,p[5],x,j+3,1,2);rect(z,p[3],x+1,j+2,1,4)
    }
  }
  function lamp(z,live,x,y,h=1){
    rect(z,I,x-4,y-5,9,11);rect(z,bronze,x-5,y-5,11,2);
    poly(z,I,[x-6,y-5,x,y-11,x+6,y-5]);
    rect(z,gold,x-4,y-5,8);rect(z,gold,x-4,y+4,8);
    rect(z,p[6],x-2,y-3,5,7);rect(z,p[7],x-1,y-2,3,5);
    gem(z,x,y+7,2,bronze);glow(z,x,y,22*h,p[6],.42);
    live.push(['lamp',x,y,h])
  }
  function candle(z,live,x,y,n=1){
    for(let j=0;j<n;j++){
      const u=x+5*j,v=y-7-j*13%9;
      rect(z,p[3],u-1,v,3,y-v);rect(z,p[7],u-1,v,1,y-v);
      oval(z,p[6],u,v-2,1,2);rect(z,linen,u,v-4,1,3)
    }
    live.push(['lamp',x+n*2,y-12,.85])
  }
  function banner(z,x,y,h,w,r){
    rect(z,I,x-w-5,y,w*2+11,4);rect(z,gold,x-w-3,y,w*2+6);
    for(let j=-w;j<=w;j++){
      const k=Math.floor((j+w)*4/(w*2+1)),n=h-abs(j)*.74-(id?round(r(0,7)):0);
      rect(z,k%2?p[8]:p[9],x+j,y+3,1,n);
      if(abs(j)===w-2)rect(z,gold,x+j,y+3,1,n-1);
      rect(z,id===1?p[5]:gold,x+j,y+n,1,1)
    }
    if(h<=40){
      gem(z,x,y+14,6,p[1]);gem(z,x,y+14,5,gold);gem(z,x,y+14,3,p[8]);gem(z,x,y+14,1,p[7]);
      return
    }
    gem(z,x,y+23,9,p[1]);gem(z,x,y+23,8,gold);gem(z,x,y+23,6,p[8]);gem(z,x,y+23,4,p[7]);
    for(const d of sides){
      line(z,gold,x+d*4,y+37,x+d*9,y+29);
      line(z,gold,x+d*4,y+37,x,y+34)
    }
    rect(z,gold,x,y+12,1,6);rect(z,gold,x,y+28,1,20)
  }
  function slit(z,x,y,w,h,lit=true){
    for(const [j,c] of [[5,I],[4,p[4]],[3,p[2]],[1,I],[0,lit?p[5]:p[1]]]){
      rect(z,c,x-w-j,y,2*(w+j)+1,h+j);
      poly(z,c,[x-w-j,y,x,y-w*2-j*2,x+w+j,y])
    }
    if(lit){
      rect(z,p[7],x-w,y,w*2+1,1);rect(z,p[7],x-w,y,1,h);
      for(let j=y;j<=y+h;j+=9)rect(z,p[2],x-w,j,w*2+1);
      rect(z,p[1],x,y-w*2,1,h+2*w);
      glow(z,x,y+h*.4,w*4,p[6],.23,h+2*w)
    }
  }
  function embers(z,live,x,y){
    rect(z,I,x-3,y,7,15);bar(z,x-8,y-2,17);
    poly(z,I,[x-11,y-4,x+11,y-4,x+5,y+3,x-5,y+3]);
    rect(z,p[4],x-10,y-3,21);rect(z,p[5],x-9,y-2,18);
    glow(z,x,y-6,34,p[6],.28);
    live.push(['flame',x,y-4,1])
  }
  function stair(z,x,y,span,n){
    for(let j=0;j<n;j++){
      const a=span+j*7;
      rect(z,p[0],x-a-2,y+j*4-1,2*a+5,5);
      rect(z,p[2],x-a,y+j*4,2*a+1,2);
      rect(z,p[4],x-a,y+j*4,2*a+1);
      rect(z,p[1],x-18-j*2,y+j*4,37+4*j,3);
      rect(z,p[8],x-17-j*2,y+j*4,35+4*j,2);
      rect(z,p[9],x-15-j*2,y+j*4,31+4*j);
      for(const d of sides)rect(z,gold,x+d*(15+j*2),y+j*4,1,2)
    }
  }
  // Each bay ends on a full column. Their widths match all three keep plans.
  function foundation(z,r,x,w){
    rect(z,I,x,217,w,32);
    rect(z,p[2],x,218,w,7);rect(z,p[4],x,218,w,3);rect(z,p[5],x,217,w);
    for(let j=0;j<w-3;j+=16){
      const u=x+j,n=Math.min(w-j,16);
      rect(z,p[1],u,218,1,4);
      rect(z,p[3],u+1,219,n-1);
      rect(z,linen,u+3,217,round(r(1,Math.min(8,n-2))));
      rect(z,p[1],u,227,n-1,15);rect(z,p[2],u+1,227,n-3,13);
      rect(z,p[3],u,234,n-2,2);
      if(n>8){rect(z,p[4],u+4,227,2,6);rect(z,p[1],u+6,227,2,14)}
    }
    rect(z,p[3],x,225,w);rect(z,p[4],x,244,w);
    for(let u=x+6;u<x+w-6;u+=53){
      const h=round(r(7,19));
      poly(z,I,[u-6,246,u+6,246,u,248+h]);
      poly(z,p[3],[u-4,245,u+4,245,u,245+h]);
      gem(z,u,245,2,p[5])
    }
  }
  function stoneArch(z,x,y,w){
    for(const [n,c] of [[12,I],[10,p[4]],[9,p[2]],[6,p[3]],[4,p[1]],[1,p[4]],[0,p[0]]])
      oval(z,c,x,y,w+n,w+n);
    rect(z,p[0],x-w,y,2*w+1,208-y);
    for(let j=-7;j<=7;j++){
      const a=j*PI/16;
      line(z,p[1],x+sin(a)*(w+2),y-cos(a)*(w+2),x+sin(a)*(w+10),y-cos(a)*(w+10))
    }
    gem(z,x,y-w-5,9,I);gem(z,x,y-w-5,7,p[5]);gem(z,x,y-w-5,5,p[2]);gem(z,x,y-w-5,2,p[7])
  }
  // Reuse nine sizes of bone joint. A cathedral contains over a thousand
  // joints, but each is only a blit when its wall first comes into view.
  let joints;
  function makeJoints(){
    const z=sheet(9*21,2*19);
    const bone=['#231439','#5d4779','#a385ab','#cdb4c9','#ffefde'];
    for(const d of sides)for(let n=0;n<=8;n++)for(let k=0;k<5;k++){
      const h=round(n*[1,.88,.69,.49,.18][k]);
      oval(z,bone[k],n*21+10+n*d*k*.17,d===1?9:28,h,h)
    }
    return z.canvas
  }
  function rib(z,x,y,d,len){
    if(!joints)joints=makeJoints();
    for(let j=0;j<=22;j++){
      const u=j/22,v=u*u;
      const px=x+d*(v*len*.74-u*len*1.12),py=y+(1-(1-u)**2)*len*.67;
      const n=Math.ceil(8*(1-u)**.6);
      z.drawImage(joints,n*21,d===1?0:19,21,19,round(px)-10,round(py)-9,21,19)
    }
  }
  function ribcage(z,r,x,y,h){
    for(let j=0;j<h;j+=13){
      const v=j/h,px=x+round(4*sin(v*7)),n=round(47+52*sin(v*PI)+r(-6,6));
      for(const d of sides)rib(z,px+d*3,y+j,d,n);
      oval(z,p[0],px,y+j,8,6);oval(z,p[2],px,y+j,6,5);
      rect(z,p[3],px-1,y+j-3,4,6);rect(z,p[5],px-3,y+j-3,2,4)
    }
  }
  function web(z,r,x,y,w,h){
    for(let j=0;j<38;j++){
      const u=round(r(0,w)),a=x+u,v=y+r(0,h*.35),len=round((.35+.5*sin(u*.17))*h);
      if(len<5)continue;
      rect(z,p[2],a,v,2,len);rect(z,p[3],a,v,1,len);
      if(r()<.5)oval(z,p[5],a,v+len,1,2)
    }
  }
  function shutter(z,live,x,y,s){
    const a=round(1.4*s);
    for(const [k,c] of [[1,I],[.94,p[4]],[.9,p[2]],[.82,p[9]],[.75,p[3]],[.71,p[0]]])oval(z,c,x,y,round(a*k),round(s*k));
    live.push(['eye',x,y,s])
  }
  function terrace(z,x,r,live){
    for(let u=x;u<x+184;u+=26){
      rect(z,I,u,186,5,31);rect(z,p[3],u+1,187,3,30);
      bar(z,u-3,187,11);rect(z,p[2],u,192,26,5);
      rect(z,p[5],u,192,26)
    }
    for(let j=0;j<5;j++){
      const u=x+157+j*7;
      rect(z,p[0],u,179+j*6,7,38-6*j);rect(z,p[4],u,179+j*6,4,3)
    }
    pillar(z,x+139,149,214);embers(z,live,x+139,139);
    stair(z,x+32,196,26,5);
    foundation(z,r,x,192)
  }
  function shaft(z,x,y,a,h,d=1){
    poly(z,p[5]+'12',[x-a,y,x+a,y,x+a+round(h*.37*d)+13,y+h,x-a+round(h*.37*d)-13,y+h]);
    poly(z,p[7]+'12',[x-a+1,y,x-2,y,x+round(h*.37*d)-5,y+h,x-a+round(h*.37*d)-6,y+h])
  }
  function rafter(z,x,y,u,v){
    line(z,I,x-6,y-5,u-6,v-5,12);line(z,p[3],x-4,y-3,u-4,v-3,8);
    line(z,p[4],x-4,y-3,u-4,v-3,1);line(z,p[2],x-3,y+1,u-3,v+1,3);
    for(let j=1;j<6;j++)rect(z,p[1],lerp(x,u,j/6),lerp(y,v,j/6),2,2)
  }
  function wheel(z,x,y,n){
    for(const [a,c] of [[6,I],[4,p[3]],[3,p[5]],[2,p[1]],[0,p[4]],[-3,p[1]],[-5,p[3]],[-7,I]])
      oval(z,c,x,y,n+a)
  }
  function antlers(z,x,y,d){
    const bone='#dc9a66';
    const branches=[
      [[3,1],[13,9],[21,6],[27,0],[35,-6],[48,-7],[55,-14],[58,-23]],
      [[22,5],[23,-5],[18,-15],[20,-22]],
      [[35,-6],[37,-15],[33,-23],[35,-33]],
      [[47,-7],[47,-19],[51,-25]],
      [[23,-6],[26,-12],[26,-16]],
      [[56,-18],[63,-27]]
    ];
    for(const pts of branches){
      for(let j=1;j<pts.length;j++){
        let [u,v]=pts[j-1],[a,b]=pts[j];
        const w=Math.ceil(4*(1-j/pts.length));
        u=x+d*u;v+=y;a=x+d*a;b+=y;
        line(z,p[1],u-1,v-1,a-1,b-1,w+1);line(z,bone,u,v,a,b,w);line(z,linen,u,v,a,b)
      }
    }
  }
  function bellwake(z,r,live){
    // A smoke-blackened longhouse with a giant sun dial and stag crest.
    rect(z,p[1],-178,-114,356,334);
    for(let u=-177;u<173;u+=8){
      rect(z,r()<.36?p[1]:p[2],u,-114,7,329);
      for(let j=0;j<6;j++)rect(z,p[1],u+r(0,6),r(-90,160),1,r(5,26))
    }
    for(let i=-3;i<=3;i++)bar(z,-178,i*54,356);
    for(const d of sides){
      rafter(z,0,-69,d*166,55);rafter(z,d*57,-116,d*167,35);
      rafter(z,0,-30,d*126,73);
      rafter(z,d*165,142,d*83,54);rafter(z,d*65,60,d*164,6);
      chain(z,d*77,-18,39);lamp(z,live,d*77,46,1.2);
      pillar(z,d*161,39);pillar(z,d*84,57);
      for(const j of [99,120,141]){
        slit(z,d*j,83-13*(j===120),6,56+(j===120?13:0));
        shaft(z,d*j,84,5,92,-d)
      }
      bar(z,d*120-33,145,66);
      banner(z,d*66,71,97,13,r);
      const u=137*d;
      for(let j=-1;j<=1;j++){
        const k=u+j*17;
        line(z,p[0],k-10,197,k+6,153,3);
        line(z,gold,k-9,198,k+7,154);
        gem(z,k+7,153,3,linen)
      }
      for(let j=0;j<3;j++){
        const a=u+d*(j*17-16),b=181+3*j;
        oval(z,I,a,b,12);oval(z,p[4],a,b,11);oval(z,p[1],a,b,10);
        oval(z,p[8],a,b,9);rect(z,p[4],a-1,b-9,3,19);rect(z,p[4],a-9,b-1,19,3);
        oval(z,I,a,b,5);oval(z,gold,a,b,4);oval(z,bronze,a,b,3)
      }
    }
    wheel(z,0,66,60);
    oval(z,vertical(z,13,119,[[0,'#70243e'],[.52,'#dd5620'],[.85,'#ffc64b'],[1,'#ffdc89']]),0,66,52);
    for(let j=0;j<28;j++){
      const a=j*tau/28,b=a+tau/28,s=j%2?25:20;
      poly(z,j%2?'#f6aa4f':'#f6792a',[s*cos(a),66+s*sin(a),50*cos(a),66+50*sin(a),50*cos(b),66+50*sin(b)]);
      line(z,p[1],s*cos(a),66+s*sin(a),54*cos(a),66+54*sin(a),2);
      gem(z,round(57*cos(a)),66+round(57*sin(a)),3,gold)
    }
    for(let j=0;j<3;j++)oval(z,[p[1],gold,linen][j],0,66,23-2*j);
    glow(z,0,63,95,'#fc6126',.46);
    poly(z,'#ffc15e12',[-29,53,29,53,65,212,-65,212]);
    for(const d of sides){
      banner(z,d*124,-92,102,21,r);
      antlers(z,0,105,d)
    }
    const crest=[-15,100,-8,107,0,102,8,107,15,100,9,114,11,122,5,125,4,137,0,142,-4,137,-5,125,-11,122,-9,114];
    poly(z,p[0],crest);poly(z,gold,crest.map((a,j)=>j%2?a:a*.75));
    poly(z,linen,[-8,111,0,106,8,111,2,127,0,134,-2,124]);
    for(const d of sides)oval(z,p[0],d*5,119,2,3);
    gem(z,0,132,2,p[1]);
    live.push(['sun',0,66,27])
  }
  function effigy(z,x,y,d){
    // Hooded tomb wardens. The masks are pale even under the waterline.
    const pts=[-9,42,-12,17,-15,-11,-8,-25,1,-28,11,-22,14,-11,10,4,18,19,17,49,25,71,-23,71,-14,53];
    poly(z,I,pts.map((a,j)=>j%2?y+a:x+a*d));
    poly(z,p[3],pts.map((a,j)=>j%2?y+a*.94:x+a*d*.94));
    for(let j=0;j<5;j++){
      const u=x+(j-2)*7;
      poly(z,j%2?p[1]:p[2],[x,y-6,u-4,y+59,u+3,y+69])
    }
    oval(z,p[1],x,y-7,12,16);oval(z,p[4],x,y-6,7,11);
    poly(z,p[5],[x-8,y-14,x,y-12,x+8,y-14,x+4,y+2,x,y+7,x-4,y+2]);
    for(const k of sides){
      line(z,I,x+2*k,y-7,x+5*k,y-9,2);
      line(z,p[5],x+10*k,y-12,x+12*k,y+11);
      line(z,p[4],x+12*k,y+4,x+3*k,y+18)
    }
    rect(z,p[7],x,y-11,1,15);gem(z,x,y-20,3,p[6]);glow(z,x,y-20,14,p[6],.6)
  }
  function drowned(z,r,live){
    block(z,-178,-114,356,333,r,0);
    stoneArch(z,0,93,89);
    for(const d of sides){
      stoneArch(z,d*135,82,27);
      slit(z,d*135,74,13,71);
      pillar(z,d*97,5);pillar(z,d*171,12);
      pillar(z,d*117,139);pillar(z,d*151,142);
      for(let j=0;j<4;j++){
        const x=d*(8+j*19);
        slit(z,x,32+j*j*3,6,111-j*j*3)
      }
      for(let j=0;j<4;j++){
        const x=d*(76+j*20),h=round(r(0,48));
        chain(z,x,-106,h);lamp(z,live,x,h,1)
      }
      shaft(z,d*115,59,11,131,-d);
      effigy(z,d*115,134,-d);
      web(z,r,d*89-16,9,31,104);
      chain(z,d*60,-104,88);
      for(let j=0;j<2;j++){
        const x=d*(73+82*j);
        rect(z,p[4]+'58',x-5,95,11,117);
        rect(z,p[5]+'57',x+1,95,3,117);
        bar(z,x-7,89,15);
        live.push(['fall',x,99,1])
      }
    }
    // A rusted tide clock hangs between paired waterfalls.
    wheel(z,0,83,64);
    oval(z,vertical(z,30,132,[[0,'#163850'],[.46,'#227473'],[.65,'#2b9c98'],[1,'#82e0b9']]),0,83,56);
    for(let j=0;j<16;j++){
      const a=j*tau/16;
      line(z,p[2],25*cos(a),83+25*sin(a),55*cos(a),83+55*sin(a),2);
      oval(z,p[4],60*cos(a),83+60*sin(a),2)
    }
    for(let u=-41;u<40;u++){
      const h=r(4,22)+sin(7*u)*6;
      rect(z,'#c6ffd622',u,95-h,1,h);
      rect(z,'#10334377',u,103-h*.5,1,h)
    }
    oval(z,p[5],0,82,25);oval(z,p[7],0,82,23);
    oval(z,'#1c6976',7,75,21);glow(z,0,82,98,p[6],.23);
    live.push(['wheel',0,83,47]);
    for(let j=0;j<22;j++)rect(z,p[7],r(-35,30),r(58,95));
    rect(z,p[0]+'ea',-178,189,356,28);
    for(let j=0;j<76;j++){
      const x=round(r(-177,175)),y=round(r(191,217));
      rect(z,j%3?p[3]:p[5],x,y,Math.min(round(r(2,15)),177-x))
    }
  }
  function choir(z,r,live){
    block(z,-178,-114,356,333,r,0);
    for(const d of sides){
      for(let j=0;j<4;j++){
        const x=(96+j*21)*d;
        slit(z,x,38+21*j,8,133-21*j);shaft(z,x,55+20*j,6,110,-d)
      }
      for(let j=0;j<5;j++){
        const x=(40+j*31)*d;
        chain(z,x,-106,j*11);oval(z,p[3],x,11*j,4,6);
        rect(z,p[5],x-1,11*j-1,1,4)
      }
      for(let j=0;j<5;j++)rib(z,d*(148+j*6),21+j*17,d,120);
      ribcage(z,r,d*87,55,96);
      for(let j=0;j<3;j++){
        const x=(91+25*j)*d,v=162+(j%2)*16;
        oval(z,p[2],x,v,22,31);oval(z,p[1],x,v,17,29);
        for(const a of sides)oval(z,p[3],x+a*6,v-5,4,10);
        oval(z,I,x,v+16,8,13);
        for(let a=-1;a<=1;a++){
          const u=x+4*a;
          poly(z,p[4],[u-2,v+4,u+2,v+4,u,v+11])
        }
      }
      pillar(z,d*170,98);web(z,r,d*141-29,22,38,127)
    }
    wheel(z,0,69,82);
    for(let j=0;j<18;j++){
      const a=j*tau/18,b=a+tau/18,s=round(cos(a)*68),v=69+round(sin(a)*68);
      poly(z,j%2?p[3]:p[8],[0,69,s,v,round(cos(b)*68),69+round(sin(b)*68)]);
      line(z,p[5],round(46*cos(a)),69+round(46*sin(a)),s,v,2);
      oval(z,p[1],s,v,9,9);oval(z,p[8],s,v,6,6);
      oval(z,p[6],s,v,3,3);rect(z,p[7],s-1,v-2,1,3)
    }
    for(let j=0;j<7;j++){
      const h=round(13+11*j);
      for(const d of sides){
        const x=(33+j*4)*d;
        poly(z,p[4],[x-5,h,x+5,h,x-d*12,h+20]);
        line(z,p[5],x-4*d,h,x-d*12,h+19)
      }
    }
    shutter(z,live,0,66,37);
    for(const d of sides){
      for(let j=0;j<3;j++)shutter(z,live,(9+j*16)*d,116-j*5,6);
      for(let j=0;j<3;j++)rib(z,d*(72+j*8),117+j*13,d,97)
    }
    glow(z,0,61,120,p[6],.19)
  }
  function crown(z,x,y,n){
    const fan=[-1,-.55,-.63,-.2,-.45,-.76,-.21,-.33,0,-1,.21,-.33,.45,-.76,.63,-.2,1,-.55,.68,.25,-.68,.25];
    for(const [size,col] of [[1.1,I],[1,p[5]],[.86,gold]]){
      poly(z,col,fan.map((v,j)=>(j%2?y:x)+v*n*size))
    }
    const w=round(.7*n);
    rect(z,p[5],x-w,y+n*.14,2*w+1,n*.12);
    rect(z,p[1],x-w,y+n*.32,2*w+1,n*.07);
    rect(z,gold,x-w,y+n*.42,2*w+1,n*.08);
    gem(z,x,y-.15*n,n*.2,p[8])
  }
  function highcairn(z,r,live){
    // The arch is cut right through the mountain. The crown hangs against
    // the sky, with worn steps climbing above the cloud bank behind it.
    block(z,-178,-114,356,333,r,1);
    stoneArch(z,0,85,85);
    const sky=vertical(z,6,147,[[0,'#526595'],[.52,'#c7c1bf'],[1,'#ffc787']]);
    for(let u=-80;u<=80;u++){
      const y=round(86-Math.sqrt(80*80-u*u));
      rect(z,sky,u,y,1,205-y)
    }
    for(let j=0;j<37;j++){
      const x=r(-64,64),y=r(81,154);
      oval(z,'#ffecd787',x,y,r(6,16),r(3,6))
    }
    for(const d of sides){
      for(let i=0;i<5;i++){
        const x=d*(28+i*12),y=107+i*6;
        rect(z,p[2],x-6,y,13,84);
        rect(z,p[4],x-6,y,6,84);
        rect(z,p[5],x-6,y,11,3);
        poly(z,p[3],[x-5,y,x,y-34,x+5,y]);
        line(z,p[5],x-5,y,x,y-34)
      }
      for(let j=0;j<3;j++){
        const x=d*(99+j*35);
        pillar(z,x,6);
        for(let i=0;i<28;i++){
          const a=r(-5,4)+x,b=r(20,164);
          rect(z,p[1]+'54',a,b,r(1,4),r(1,5))
        }
      }
      for(let j=0;j<2;j++){
        const x=d*(116+j*35);
        slit(z,x,38,7,117);
        shaft(z,x,48,7,144,-d)
      }
      chain(z,d*46,-114,39);
      chain(z,d*64,-114,75);
      lamp(z,live,d*64,79,1.08);
      banner(z,d*134,21,132,22,r);
      banner(z,d*71,-103,102,17,r);
      for(let i=0;i<5;i++){
        const x=d*(17+i*4),y=57+i*7;
        poly(z,p[2],[x,y,d*(72-i*3),y-32+i*3,d*(58-i*2),y-5,x-11*d,y+12]);
        poly(z,p[4],[x,y,d*(69-i*3),y-28+i*3,d*(58-i*2),y-8,x-9*d,y+11]);
        line(z,p[5],x,y,d*(68-i*3),y-28+i*3,2)
      }
    }
    for(let i=0;i<9;i++){
      const w=35+i*5;
      rect(z,p[2],-w,105+i*5,w*2,6);rect(z,p[4],-w,105+i*5,w*2,2)
    }
    wheel(z,0,68,40);
    oval(z,p[8],0,68,32);oval(z,p[9],0,68,30);
    crown(z,0,74,24);
    live.push(['gilt',0,68,36])
  }
  function sheaf(z,x,y,n){
    for(let j=-1;j<=1;j++){
      const u=x+n*j*.7,v=y-n*.82+abs(j)*n*.17;
      line(z,gold,x,y+n*.83,u,v,2);
      for(let i=0;i<3;i++){
        const a=lerp(u,x,i*.13),b=v+i*n*.21;
        for(const d of sides)line(z,d<0?linen:gold,a,b,a+d*n*.17,b-n*.12,2)
      }
    }
    rect(z,p[8],x-.31*n,y+.27*n,n*.62,4);
    rect(z,p[5],x-.31*n,y+.27*n,n*.62)
  }
  function reedEnd(z,r,live){
    // The threshing hall looks out through a timber frame. The sail wheel
    // turns outside, above the last uncut field of the season.
    rect(z,p[1],-178,-114,356,335);
    rect(z,vertical(z,0,130,[[0,'#528f9d'],[.5,'#c6dbc6'],[1,'#ffdf91']]),-139,-30,279,196);
    oval(z,p[7],46,52,20);
    glow(z,46,52,72,p[6],.34);
    for(let i=0;i<37;i++)rect(z,'#fffcdb76',r(-138,89),r(14,110),r(13,48));
    for(let x=-139;x<=139;x++){
      const y=round(102+9*sin(.04*x)+11*sin(.023*x+1.1));
      rect(z,'#7f9048',x,y,1,134-y);
      rect(z,'#dca53f',x,y+12,1,124-y);
      rect(z,p[5],x,y+10+r(-4,2),1,r(2,5))
    }
    for(let j=0;j<87;j++){
      const x=r(-136,135),y=r(103,129);
      line(z,'#8f6730',x,156,x+6,y);
      rect(z,j%3?p[5]:'#f0ac44',x+6,y-8,2,9)
    }
    poly(z,p[2],[-26,156,-14,69,14,69,26,156]);
    poly(z,p[3],[-23,155,-13,70,12,70,23,155]);
    poly(z,p[4],[-23,155,-13,70,-3,70,-3,155]);
    poly(z,p[8],[-19,71,0,43,19,71]);
    poly(z,p[9],[-18,69,0,44,3,69]);
    for(let j=0;j<26;j++)rect(z,p[2]+'66',r(-12,11),r(74,131),r(2,6),2);
    bar(z,-19,74,39);bar(z,-22,110,45);bar(z,-25,125,51);
    for(const d of sides)slit(z,d*6,93,2,11,false);
    for(const d of sides){
      rafter(z,0,-88,d*173,35);rafter(z,0,-27,d*146,63);
      pillar(z,d*142,-53);pillar(z,d*164,-39);
      banner(z,d*110,18,93,16,r);
      chain(z,79*d,-114,59);lamp(z,live,79*d,63,1.12);
      for(let i=0;i<4;i++){
        const x=d*(66+i*24);
        rect(z,p[1],x-4,128,9,26);
        rect(z,p[4],x-3,127,6,24)
      }
      bar(z,d*97-49,132,99);
      shaft(z,d*84,64,17,143,-d);
      for(let i=0;i<6;i++){
        const x=d*(99+19*(i%3)),y=180-23*floor(i/3);
        oval(z,p[2],x,y,12,15);oval(z,p[3],x,y-2,11,12);
        oval(z,p[4],x-3,y-4,6,8);rect(z,p[5],x-9,y-12,17,2);
        rect(z,p[8],x-11,y,22,5)
      }
    }
    live.push(['sails',0,69,51])
  }
  function pendant(z,live,x,y,n){
    for(const [s,col] of [[1.1,p[0]],[1,p[5]],[.9,p[2]],[.75,p[6]],[.49,p[7]]]){
      const a=n*s;
      poly(z,col,[x,y-a,x+a*.55,y-a*.16,x+a*.36,y+a*.58,x,y+a,x-a*.36,y+a*.58,x-a*.55,y-a*.16])
    }
    rect(z,linen,x-1,y-n*.41,2,n*.68);
    live.push(['lamp',x,y,n/14])
  }
  function hushwell(z,r,live){
    rect(z,vertical(z,-80,184,[[0,p[0]],[.73,'#323070'],[1,'#7f6396']]),-178,-114,356,333);
    for(let i=0;i<361;i++)rect(z,i%9?p[5]+'ad':p[7],r(-177,177),r(-112,156));
    for(let i=-12;i<=12;i++){
      const y=r(105,158);
      rect(z,p[1],i*14-7,y,12,220-y);rect(z,p[3],i*14-7,y,11,3)
    }
    for(const d of sides){
      for(let i=0;i<3;i++){
        const x=d*(110+i*29);
        pillar(z,x,round(r(-39,99)));
        web(z,r,x-11,87,19,64)
      }
      for(let i=0;i<5;i++){
        const x=d*(66+i*24),y=[19,81,46,16,79][i];
        chain(z,x,-114,y-12);pendant(z,live,x,y,13+i%2*4)
      }
      chain(z,42*d,-114,28);
      line(z,p[5],d*42,28,d*24,49);
      for(let j=0;j<3;j++){
        const x=d*(9+28*j);
        chain(z,x,94-j*12,124-j*4);
        gem(z,x,126-j*4,4,p[6]);gem(z,x,125-j*4,2,p[7])
      }
    }
    for(let j=0;j<24;j++){
      if(j===4||j===15||j===16||j===23)continue;
      const a=j*PI/12,b=a+PI/12-.033;
      const u=(n,k)=>[cos(k)*n,68+sin(k)*n];
      poly(z,p[1],[...u(50,a),...u(65,a),...u(65,b),...u(50,b)]);
      line(z,p[4],...u(64,a),...u(64,b),2);
      line(z,p[5],...u(52,a),...u(52,b));
      line(z,p[3],...u(52,a),...u(64,a));
      gem(z,...u(58,(a+b)/2),2,j%3?p[4]:p[6])
    }
    chain(z,0,-114,30);pendant(z,live,0,63,35);
    live.push(['orbit',0,68,43])
  }
  function throne(z,r,live){
    [bellwake,drowned,choir,highcairn,reedEnd,hushwell][id](z,r,live);
    // Throne, broad stairs, and a dim strip of flagstones for attack tells.
    for(const d of sides){
      rect(z,p[0],d*20-4,133,9,66);
      bar(z,d*20-6,132,13);
      gem(z,d*20,131,6,p[3]);gem(z,d*20,130,4,p[5])
    }
    rect(z,p[0],-19,140,39,57);
    rect(z,p[3],-16,144,33,49);
    rect(z,p[8],-14,145,29,37);
    gem(z,0,155,10,p[2]);gem(z,0,155,8,p[4]);gem(z,0,155,5,p[1]);
    for(const d of sides){
      bar(z,d*23-7,167,15);
      rect(z,p[2],d*23-5,174,11,25);
      rect(z,p[4],d*23-4,174,1,24);
      rect(z,p[1],d*23,174,2,24);
      candle(z,live,d*30,198,2)
    }
    bar(z,-21,180,43);
    stair(z,0,198,44,5);
    for(const d of sides){
      const x=d*64;
      pillar(z,x,178,216);embers(z,live,x,171);
      bar(z,d*133-27,198,55);candle(z,live,d*133-9,198,4)
    }
    rect(z,vertical(z,101,217,[[0,I+'00'],[.38,I+'35'],[.72,I+'95'],[1,I+'bd']]),-178,101,356,116);
    foundation(z,r,-178,356);
    for(let j=-3;j<=3;j++)gem(z,j*49,234,4,p[3]);
    live.push(['dust',0,40,166])
  }
  function corridor(z,r,live){
    block(z,-73,-114,146,332,r,0);
    stoneArch(z,0,102,60);
    for(const d of sides){
      pillar(z,d*62,91);slit(z,d*36,92,9,63);
      shaft(z,d*36,86,7,100,-d);
      if(id===1)effigy(z,d*34,132,-d);
      if(id===2)ribcage(z,r,d*56,46,123);
      if(!id||id===4)rafter(z,65*d,89,0,20);
      if(id===3)pillar(z,d*48,30,179);
      if(id===5){
        chain(z,d*37,-114,73);pendant(z,live,d*37,88,16)
      }
      chain(z,23*d,-106,41);lamp(z,live,23*d,45)
    }
    banner(z,0,66,86,16,r);
    if(id===2)shutter(z,live,0,95,10);
    if(id===3)crown(z,0,128,12);
    if(id===4)sheaf(z,0,124,14);
    if(id===5)pendant(z,live,0,122,13);
    bar(z,-51,177,103);bar(z,-44,184,89);
    for(const d of sides)candle(z,live,d*32-6,176,3);
    rect(z,vertical(z,121,217,[[0,I+'00'],[.68,I+'7f'],[1,I+'ce']]),-73,121,146,96);
    foundation(z,r,-73,146)
  }
  function curtain(z,r,live){
    block(z,-73,82,146,136,r);
    for(let j=0;j<8;j++){
      const x=j*18-72;
      block(z,x,71,13,14,r);rect(z,p[5],x,71,12)
    }
    pillar(z,-64,76);bar(z,-73,86,146);
    for(let j=-1;j<=1;j++){
      slit(z,j*33,125,4,26);
      if(j)banner(z,j*33,91,28,8,r)
    }
    if(id===2)ribcage(z,r,-56,83,91);
    else if(id===1)web(z,r,-61,73,125,90);
    if(!id||id===4)rafter(z,-61,156,42,95);
    if(id===3)banner(z,0,76,78,14,r);
    if(id===5){
      chain(z,0,77,110);pendant(z,live,0,125,15)
    }
    rect(z,vertical(z,113,217,[[0,I+'00'],[1,I+'e5']]),-73,113,146,104);
    foundation(z,r,-73,146)
  }
  function gatehouse(z,r,live){
    // Leave the crest controls and the high winch clear.
    for(const d of sides){
      const x=d*54;
      block(z,x-13,19,27,38,r);
      bar(z,x-17,15,35);
      slit(z,x,31,2,9);
      if(id===0||id===4){
        poly(z,I,[x-19,15,x,-15,x+19,15]);
        for(let j=0;j<8;j++){
          const y=14-j*3;
          rect(z,j%2?p[8]:p[9],x-15+j*2,y-2,31-j*4,2);
          rect(z,p[5],x-15+j*2,y-2,4)
        }
      }else if(id===3){
        poly(z,p[4],[x-14,14,x,-14,x+14,14]);
        line(z,p[5],x-14,14,x,-14,2);
        rect(z,p[5],x,-32,1,32);
        live.push(['pennon',x,-31,34])
      }else if(id===5){
        for(let j=-2;j<=2;j++)block(z,x+5*j-2,j*3,5,16-j*3,r);
        rect(z,p[4],x-22,12,45,2);
        chain(z,x+21*d,12,20);pendant(z,live,x+21*d,30,10)
      }else if(id===1){
        for(let j=-2;j<=2;j++){
          const h=round(r(3,24));
          block(z,x+7*j-2,15-h,6,h,r)
        }
        web(z,r,x-11,9,22,31)
      }else rib(z,x,5,-d,57)
    }
    for(let i=0;i<7;i++){
      const x=-109+i*6,v=165-i*5;
      rect(z,I,x,v,7,218-v);rect(z,p[2],x+2,v+2,4,216-v);
      rect(z,p[4],x+2,v+2,1,213-v);
      poly(z,p[4],[x,v,x+6,v,x+3,v-7])
    }
    block(z,-72,53,145,165,r);
    for(let i=-5;i<=5;i++){
      const x=i*13;
      block(z,x-5,40,11,14,r);rect(z,p[5],x-5,40,11)
    }
    for(const y of [51,60,122])bar(z,-77,y,155);
    for(const d of sides){
      pillar(z,61*d,59);
      slit(z,d*44,83,4,21);
      slit(z,d*48,162,4,18);
      lamp(z,live,d*36,152);
      if(id===2)rib(z,d*70,47,d,62);
      if(id===1)web(z,r,d*43-10,51,18,61);
      if(!id)rafter(z,d*71,113,d*38,64)
      if(id===3)banner(z,d*55,61,79,13,r);
      if(id===4)rafter(z,d*69,66,d*43,112);
      if(id===5)web(z,r,d*52-10,56,31,79)
    }
    // Seal above the portcullis.
    for(const [n,c] of [[32,I],[30,p[4]],[29,p[2]],[25,p[5]],[23,I]])oval(z,c,0,83,n);
    if(id===3)crown(z,0,88,18);
    else if(id===4)sheaf(z,0,84,18);
    else if(id===5)pendant(z,live,0,83,19);
    else if(id===2)shutter(z,live,0,83,14);
    else if(id===1){
      oval(z,p[5],0,83,17);oval(z,p[1],5,78,15);
      gem(z,2,81,4,p[7]);glow(z,0,83,36,p[6],.3)
    }else{
      for(let j=0;j<16;j++)gem(z,round(17*cos(j*PI/8)),83+round(17*sin(j*PI/8)),3,gold);
      oval(z,gold,0,83,12);oval(z,linen,0,83,8);glow(z,0,83,38,p[6],.5)
    }
    rect(z,p[0],-23,128,47,90);
    for(const d of sides){
      pillar(z,d*29,129);
      rect(z,p[3],d*19-1,132,3,86);
      rect(z,p[5],d*19,132,1,86);
      line(z,p[4],d*21,153,d*6,130,3)
    }
    const n=19;
    for(let i=-n;i<=n;i++)rect(z,p[1],i,132,1,84);
    for(let j=0;j<10;j++)rect(z,I,-18+j*2,154+j*6,32-3*j,4);
    foundation(z,r,-89,162)
  }
  function grate(z,r,live){
    for(let j=-2;j<=2;j++){
      const u=j*8;
      rect(z,I,u-2,133,5,79);rect(z,p[3],u-1,133,3,78);rect(z,p[5],u-1,133,1,78);
      poly(z,p[5],[u-3,209,u+3,209,u,218]);
      poly(z,p[2],[u,209,u+3,209,u,218])
    }
    for(const y of [137,153,174,198]){
      rect(z,I,-19,y,39,7);rect(z,p[4],-19,y+1,39,4);rect(z,p[5],-19,y+1,39);
      for(let j=-2;j<=2;j++){rect(z,p[1],j*8-1,y+2,3,3);rect(z,p[7],j*8,y+2)}
    }
    gem(z,0,175,14,I);gem(z,0,175,12,gold);gem(z,0,175,10,p[1]);gem(z,0,175,7,p[8]);
    gem(z,0,175,4,'#ff7049');gem(z,0,175,2,linen)
  }
  function millSails(z,q){
    for(let j=0;j<4;j++){
      const a=q+j*PI*.5;
      const u=(d,s=0)=>[cos(a)*d-sin(a)*s,sin(a)*d+cos(a)*s];
      poly(z,'#863a24',[...u(11),...u(49),...u(49,11),...u(11,7)]);
      poly(z,'#f6d096',[...u(12),...u(48),...u(48,10),...u(12,6)]);
      line(z,'#352436',0,0,...u(50),3);
      line(z,'#b46c3b',0,0,...u(50));
      for(let k=13;k<49;k+=6)line(z,'#c1784d',...u(k,1),...u(k,5+k*.1))
    }
    for(const [n,col] of [[9,I],[7,bronze],[5,gold],[4,I],[2,linen]])oval(z,col,0,0,n)
  }
  function animate(z,live,x,t,w){
    for(const [kind,u,y,n] of live){
      const a=x+u,k=t+u*.071;
      if(abs(a)>w/2+Math.max(44,n+20))continue;
      if(kind==='lamp'){
        glow(z,a,y,n*24,p[6],.43+.13*sin(k*3.6)+.12*cos(k*7))
      }else if(kind==='gilt'){
        for(let j=0;j<4;j++){
          const angle=j*PI*.5+t*.22,b=round(a+n*cos(angle)),v=round(y+n*sin(angle));
          speck(z,b,v,1,p[7]);glow(z,b,v,15,p[6],.57)
        }
      }else if(kind==='sails'){
        sails??=rotatingSprite(53,4,84,millSails);
        sails(z,a,y,t*.39)
      }else if(kind==='orbit'){
        for(let j=0;j<9;j++){
          const angle=j*tau/9+t*.18,dx=round(n*cos(angle)),dy=round(n*sin(angle));
          gem(z,a+dx,y+dy,3,p[3]);gem(z,a+dx,y+dy,1,j%3?p[5]:p[7]);
          if(j%3===0)glow(z,a+dx,y+dy,11,p[6],.52)
        }
      }else if(kind==='pennon'){
        for(let i=0;i<n;i++){
          const v=round(y+sin(i*.17-t*3)*i*.12),h=15-floor(i*.17);
          rect(z,i%19<10?p[9]:p[8],a+i,v,1,h);
          rect(z,gold,a+i,v,1,1);rect(z,gold,a+i,v+h-1,1,1)
        }
      }else if(kind==='flame'){
        glow(z,a,y-11,52,p[6],.46+.09*sin(k*5));
        for(let j=-2;j<=2;j++){
          const b=a+3*j,h=round(15+4*sin(6*k+2*j)-abs(j)*3);
          poly(z,p[6],[b-3,y,b+4,y,b+3,y-h*.3,b+round(4*cos(k*4+j)),y-h,b-3,y-h*.43]);
          oval(z,p[7],b,y-3,2,round(.4*h))
        }
        for(let j=0;j<5;j++){
          const v=(t*.61+j*.38)%1;
          rect(z,p[7],a+8*sin(v*8+j),y-6-v*37,1,2)
        }
      }else if(kind==='eye'){
        const h=round(n*.64*smooth(.994,.956,cos(1.3*k))),b=round(a+n*.22*sin(k*.46));
        if(!h)continue;
        oval(z,p[8],a,y,n,h);
        oval(z,p[6],b,y,.62*h,h);
        oval(z,p[7],b,y,.39*h,h*.92);
        oval(z,I,b,y,.2*h,h*.93);
        speck(z,b-.16*n,y-h*.36,round(h*.17),linen);
        glow(z,b,y,n*1.62,p[6],.28+.13*sin(t*5),n)
      }else if(kind==='sun'){
        glow(z,a,y,84,p[6],.15+.06*sin(k),67)
      }else if(kind==='fall'){
        for(let j=0;j<9;j++)rect(z,p[5]+'9b',a-4+(j*7%9),y+(t*49+j*29)%92,1,6+j%7);
        for(let j=0;j<5;j++)rect(z,p[5],a-20+(j*13%29),202+3*sin(t*6+j),4+2*j)
      }else if(kind==='wheel'){
        for(let j=0;j<14;j++){
          const angle=j*tau/14+t*.11,b=round(a+cos(angle)*n),v=round(y+sin(angle)*n);
          rect(z,p[0],b-4,v-4,9,9);rect(z,p[4],b-3,v-3,7,7);
          gem(z,b,v,3,p[2]);rect(z,p[7],b-1,v-1,2,2)
        }
        for(let j=0;j<16;j++){
          const v=(t*.16+j*.39)%1;
          rect(z,p[5],a-100+(j*81%190),197+j*5%20,4+j%7)
        }
      }else{
        for(let j=0;j<45;j++){
          const v=(t*.07+j*.537)%1,b=a-n+(j*71)%(n*2)+sin(j+v*9)*8;
          rect(z,p[5],b,201-v*187,1,j%3?1:2)
        }
      }
    }
  }
  function plate(name,x,w,make){
    if(!plates.has(name)){
      const c=sheet(w,377),live=[];
      c.translate(-x,114);
      make(c,randomSeed(913479+id*831+x*27),live);
      plates.set(name,{canvas:c.canvas,live})
    }
    return plates.get(name)
  }
  function draw(z,cam,w,t,g){
    const a=g.drop.raid,q=a.town;
    if(!q||a.defense||cam+w*.5<q.gate-111)return;
    // Sibling islands share encounters but never share a gate or court.
    const place=a.index+(a.site>3?3:0);
    if(!plates||place!==id){id=place;p=palettes[id];plates=new Map();sails=null}
    const time=motion?.matches?1.75:t,scroll=round(cam),gate=q.gate-scroll,boss=q.boss-scroll;
    const progress=q.breach?(motion?.matches||q.opened==null?1:smooth(0,.9,g.drop.age-q.opened)):0;
    function show(name,x,left,width,make){
      if(x+left>w*.5||x+left+width<-w*.5)return;
      const s=plate(name,left,width,make);
      z.drawImage(s.canvas,x+left,-114);
      animate(z,s.live,x,time,w)
    }
    z.save();
    const bays=round((boss-gate-242)/146);
    if(progress>0){
      for(let i=0;i<bays;i++)show('corridor',boss-251-i*146,-73,146,corridor);
      show('throne',boss,-178,356,throne)
    }
    if(progress<1){
      z.globalAlpha=1-progress;
      for(let i=0;i<bays+3;i++)show('curtain',boss+119-i*146,-73,146,curtain);
      z.globalAlpha=1
    }
    if(boss+179<w*.5){
      show('terrace',boss+178,0,192,(z,r,live)=>terrace(z,0,r,live))
    }
    show('gate',gate,-110,189,gatehouse);
    if(abs(gate)<w/2+25&&progress<1){
      const n=round(progress*85),s=plate('grate',-21,43,grate);
      z.drawImage(s.canvas,0,247+n,43,86-n,gate-21,133,43,86-n);
      glow(z,gate,175-n,20,'#ff3615',(.6+.15*sin(time*5))*(1-progress))
    }
    if(a.drained){
      const dark=smooth(0,.78,(g.drop.age??1)-(a.drainedAt??0));
      z.globalAlpha=dark;
      rect(z,a.extinguished?'#0e0c298f':'#0e0c292a',gate+65,-114,boss-gate+113,364)
    }
    z.restore()
  }
  return {draw}
})();

