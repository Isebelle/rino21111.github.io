'use strict';
// A cutaway at the same scale as the lodge. Fixed joinery, masonry and stock
// share a single plate per visit. All light and motion use local coordinates.
const shopRooms=(()=>{
  const night='#110e21',inkstone='#22152a',wine='#402032',wood='#71333a',oak='#a54c39',
    brass='#d78047',sun='#ffbd5a',wax='#fff3bf',rim='#ffeb9b',steel='#6f6b85',sky='#b2dbea';
  const finish=[
    ['#4c2034','#9c322e','#e25e33','#ffa65b'],
    ['#1e1d38','#344069','#577e9c','#9fcad0'],
    ['#1a2430','#235755','#40906c','#b7cf75'],
    ['#281932','#6d2444','#b84143','#ffa445'],
    ['#171d32','#24455b','#3d8194','#91dcda']
  ];
  const sides=[-1,1];
  // A fixed set of five interiors. The plate stores the walls, furniture and
  // light locations only. Passing clouds and shopkeepers remain live.
  const rooms=[];
  const motion=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  function diamond(c,x,y,d,col){
    poly(c,col,[x,y-d,x+d,y,x,y+d+1,x-d,y])
  }
  function bake(id){
    const z=sheet(420,324),rand=randomSeed(70105+id*49),lanterns=[],candles=[];
    z.translate(210,216);
    const [lo,mid,hi,lit]=finish[id],R=(a,b)=>floor(rand(a,b)),pick=a=>a[R(0,a.length)];
    const b=(col,...args)=>rect(z,col,...args),o=(col,...args)=>oval(z,col,...args);
    const l=(col,...args)=>line(z,col,...args),p=(col,...args)=>poly(z,col,args);
    const d=(x,y,size,col)=>diamond(z,x,y,size,col);
    const grad=(a,y,b,v)=>vertical(z,y,v,[[0,a],[1,b]]);
    function rivet(x,y){
      b(inkstone,x-1,y-1,3,3);b(brass,x-1,y-1,2,2);b(rim,x,y-1)
    }
    function board(x,y,w,h=5){
      b(night,x,y,w,h);b(wood,x+1,y+1,w-2,h-2);b(oak,x+1,y+1,w-2);
      b(brass,x+2,y+1,Math.min(13,w-4));
      for(let i=0;i<w/10;i++)b(wine,R(x+1,x+w-4),R(y+2,y+h-1),3)
    }
    function beam(x,y,h){
      b(night,x-6,y,13,h);b(wine,x-4,y,9,h);b(wood,x-3,y,3,h);b(oak,x-4,y,1,h);
      for(let i=0;i<h/8;i++)b(inkstone,x+R(-2,5),R(y,y+h-5),1,R(1,6));
      for(let v of [y+2,y+h-12]){
        b(night,x-6,v,13,7);b('#4e3548',x-5,v+1,11,4);b('#a2615e',x-4,v+1,9);
        rivet(x-3,v+3);rivet(x+3,v+3)
      }
    }
    function blocks(x,y,w,h,rich=false){
      b(night,x,y,w,h);
      for(let j=0;j<h;j+=7)for(let u=x;u<x+w;){
        const width=Math.min(R(11,24),w+x-u);
        const tall=Math.min(7,h-j);
        if(width>2&&tall>1){
          b(rich?pick(['#5b3b48','#6a4149','#814b4b']):pick(['#292035','#322338','#392338','#432b41']),u,y+j,width-1,tall-1);
          b(rich?'#996060':'#513349',u,y+j,width-2);
          if(tall>4)b('#19112755',u+2,y+j+tall-3,width-3,2)
        }
        u+=width
      }
    }
    function rope(x,y,u,v,dip){
      for(let i=0;i<=u-x;i++){
        const f=i/(u-x);
        b(night,x+i,y+f*(v-y)+4*f*(1-f)*dip,1,2)
      }
    }
    function ivy(x,y,n,bloom=false){
      for(let i=0;i<n;i++){
        const u=x+i*3,v=y+R(-2,4),h=R(4,19);
        b('#243035',u,v,1,h);
        for(let j=0;j<h;j+=3){
          let a=u+R(-3,2);
          b('#1a202b',a-1,v+j-1,6,5);
          b(j<6?'#587b46':'#2a5746',a,v+j,4,2);
          b(j<5?'#b7bf60':'#518849',a+1,v+j,2);
          if(bloom&&rand()<.3){
            b('#ca517d',a,v+j+1,3,2);b('#ffd296',a+1,v+j)
          }
        }
      }
    }
    function chain(x,y,n){
      b(night,x-1,y,3,n);
      for(let j=0;j<n-1;j+=4){b(steel,x-1,j+y,1,2);b(oak,x,j+y+2,2)}
    }
    function lamp(x,y,from){
      chain(x,from,y-from);
      b(night,x-6,y-8,13,16);b(brass,x-5,y-7,11,14);
      b('#a6412d',x-4,y-6,9,11);b(sun,x-3,y-5,7,10);
      b(wax,x-2,y-4,5,8);
      for(let v of [-8,6]){
        b(inkstone,x-7,y+v,15,3);b(oak,x-5,y+v,11);
        b(sun,x-3,y+v,6)
      }
      d(x,y+10,3,night);d(x,y+10,2,brass);lanterns.push([x,y])
    }
    function candle(x,y,h=7){
      b(inkstone,x-3,y-2,7,3);b(brass,x-3,y-2,7);b(brass,x-1,y-h,3,h-2);
      b(wax,x-1,y-h,1,h-2);b(sun,x,y-h,2);candles.push([x,y-h-3])
    }
    function arch(x,y,r,base,col){
      o(col,x,y,r);b(col,x-r,y,2*r+1,base-y)
    }
    function windowBay(x,y,r,base,moon=true){
      arch(x,y,r+5,base+4,night);arch(x,y,r+3,base+1,wood);
      arch(x,y,r+2,base+1,brass);arch(x,y,r+1,base+1,inkstone);
      arch(x,y,r-1,base,vertical(z,y-r,base,[[0,'#1f2b57'],[.48,'#777eb0'],[.85,'#d0a5b7'],[1,'#826785']]));
      for(let i=0;i<r;i++)b('#e2deef',x+R(-r+3,r-2),R(y-5,base-6));
      if(moon){
        const u=x-round(r*.32),v=y-round(r*.19);
        o('#ffdcb0',u,v,r*.26);o('#fff8d7',u,v-1,r*.23);glow(z,u,v,r,'#ffd7aa',.48)
      }
      for(let i=1-r;i<r;i++){
        let h=5+round(3*sin(i*.32)+2*sin(i*.7)+rand(0,4));
        b('#4b456c',x+i,base-h,1,h);b('#342f52',x+i,base-round(h*.56),1,round(h*.56))
      }
      for(const i of [-1,0,1]){
        l(inkstone,x,y,x+round(i*.707*r),y-round((i?.707:1)*r),2);
        b(inkstone,x+round(i*.48*r),y,2,base-y)
      }
      b(inkstone,x-r,y,2*r+1,3);b('#a46871',x-r,y+2,2*r+1);
      d(x,y+1,4,inkstone);d(x,y+1,2,lit);board(x-r-6,base,2*r+13);
      glow(z,x,y,r*1.95,'#7acaff',.25,r*2.25)
    }
    function entrance(){
      const x=-112;
      for(const [r,col] of [[22,night],[20,wood],[18,brass],[17,night],[15,'#703038']])arch(x,-40,r,0,col);
      for(let u=-14;u<16;u+=5){
        b(wine,x+u,-40,1,40);b(oak,x+u+1,-39,1,37)
      }
      arch(x,-38,12,-32,inkstone);arch(x,-38,10,-34,'#9e9cca');
      b('#efdfc6',x-7,-40,14,4);
      for(let u of [-6,0,6])b(inkstone,x+u,-46,2,13);
      for(let v of [-30,-7]){
        b(inkstone,x-15,v,31,4);b(oak,x-15,v,31);
        rivet(x-12,v+2);rivet(x+11,v+2)
      }
      d(x+10,-16,4,inkstone);d(x+10,-16,2,sun);b(wax,x+9,-17,2);
      d(x,-60,6,night);d(x,-60,4,brass);d(x,-60,3,mid);d(x,-60,1,lit);
      b('#e7cda7',x-15,-2,31);glow(z,x,-39,24,'#7a98ff',.45);glow(z,x,-2,32,'#c293ff',.42,8)
    }
    // A jagged floating footing, with the stone cut away for the dock.
    for(let x=-169;x<162;){
      const w=R(7,19),h=R(19,39)+round((1-Math.abs(x/180))*rand(2,41));
      if(id!==4){
        p('#23192e',x,0,x+w+3,0,x+w-1,h-5,x+2,h+R(2,12));
        b('#342137',x,6,w,h-11);b('#563348',x+1,8,2,h-17);
        b(night,x+w-3,18,3,h-21)
      }
      x+=w
    }
    for(let x=-148;x<=148;x+=74){
      for(let f of sides){l(night,x,39,x+f*34,4,6);l(wood,x+1,39,x+f*34,5,2)}
      beam(x,2,id===4?78:46)
    }
    blocks(-162,5,324,id===4?5:12,true);
    for(const x of [-158,-107,84,143])ivy(x,11,R(5,10),id===2);
    // Wood and stone construction. Roof pitches, tiles and skylights vary
    // by building so the room can be recognized even in silhouette.
    const top=[-168,-154,-158,-174,-150][id],eaves=-115;
    p(night,-188,eaves,0,top-13,188,eaves);
    for(let j=0;j<=10;j++){
      const w=12+17*j,y=round(lerp(top-11,eaves,j/10));
      for(let x=-w;x<w-2;){
        const n=Math.min(R(9,18),w-x);
        b(lo,x,y,n,10);b(j%2?mid:lo,x+1,y+1,n-1,6);
        b(hi,x+1,y+1,n-1);b(hi,x+1,y+1,1,4);b(lit,x+1,y+1,R(1,5));
        x+=n
      }
    }
    if(id===0||id===3){
      blocks(-76,-191,28,59,true);blocks(-80,-195,36,9,true);
      board(-81,-190,38);b(sun,-76,-194,28);glow(z,-62,-196,25,'#eb4725',.37)
    }
    if(id===1){
      for(let sign of sides){
        const u=sign*135;
        blocks(u-21,-148,43,36);blocks(u-24,-151,49,13,true);
        for(let a=-24;a<24;a+=18)blocks(u+a,-158,13,10,true)
      }
    }
    if(id===4){
      b(night,-1,-196,4,56);b(brass,0,-196,1,56);d(0,-195,4,sun);
      p(mid,3,-192,43,-184,35,-179,43,-172,3,-175);p(lit,3,-192,43,-184,4,-189);
      d(15,-182,6,brass);d(15,-182,4,lit);d(15,-182,2,wax)
    }
    b(night,-156,-107,313,107);
    for(let y=-105;y<-4;y+=7)for(let x=-149;x<149;){
      const w=Math.min(R(32,66),150-x);
      b(pick(['#391d2c','#492231','#482335','#3c1e2e']),x,y,w-1,6);
      b('#713442',x,y,w-1);
      for(let i=0;i<w/7;i++)b('#311a29',x+R(0,w-5),y+R(1,6),R(2,6));
      x+=w
    }
    if(id===0||id===1||id===3)blocks(-149,-104,298,105);
    b(vertical(z,-107,0,[[0,'#090719e8'],[.43,'#100a1c36'],[.8,'#140b2022'],[1,'#100916eb']]),-149,-107,299,107);
    board(-148,-10,296,10);
    for(const x of [-151,-84,11,101,151]){
      for(const s of sides){
        l(night,x,-80,x+s*24,-105,5);l(wood,x,-80,x+s*24,-105,2)
      }
      beam(x,-103,103)
    }
    board(-189,-110,379,10);board(-181,-103,362,5);
    for(let side of sides){
      const u=side*149;
      l(night,side*170,-110,side*3,top-1,6);l(hi,side*170,-110,side*3,top,2);
      l(brass,side*167,-106,side*5,top+6);
      for(let i=0;i<3;i++)rivet(u+i*10*side,-106);
      lamp(side*173,-64,-101);ivy(side*174-9,-102,9,id===2)
    }
    if(id===2)for(let x=-176;x<165;x+=37)ivy(x,-109,R(7,13),true);
    if(id===4){
      rope(-172,-112,0,-172,27);rope(0,-172,172,-112,27);
      for(let sign of sides)for(let i=1;i<=6;i++){
        const f=i/7,u=sign*round(172*f),v=round(lerp(-172,-112,f)+108*f*(1-f));
        p(i%2?lit:brass,u-4,v-2,u+5,v+1,u,v+11)
      }
    }
    o(night,0,-126,21);o(mid,0,-126,19);o(brass,0,-126,16);o(inkstone,0,-126,15);
    o(lo,0,-126,13);
    for(let j=0;j<8;j++){
      const a=j*tau/8;
      l(j%2?hi:lit,0,-126,cos(a)*(j%2?9:13),-126+sin(a)*(j%2?9:13))
    }
    d(0,-126,8,night);d(0,-126,6,sun);d(0,-126,4,mid);d(0,-126,2,wax);
    entrance();
    function banner(x,y,w,h,col){
      const a=x-w,u=x+w,v=y+h;
      function cloth(left,right,top,tip,c){
        p(c,left,top,right,top,right,tip-9,x,tip,left,tip-9)
      }
      cloth(a-2,u+2,y,v+3,night);cloth(a,u,y,v,brass);cloth(a+1,u-1,y,v-2,col);
      b('#ffbc681f',a+3,y,3,h-10);b('#0f0b2845',u-4,y,3,h-10);
      board(a-3,y-3,w*2+7,4);
      for(let dir of sides)d(x+dir*(w+3),y-2,2,sun);
      for(let q of [0,1]){
        l(q?lit:sun,a+2,y+17+q*5,x,y+28+q*5);
        l(q?lit:sun,u-2,y+17+q*5,x,y+28+q*5)
      }
      d(x,y+14,7,brass);d(x,y+14,5,night);d(x,y+14,3,lit)
    }
    function shelf(x,y,w,mode){
      board(x-2,y,w+4);
      for(let u=x;u<x+w-5;){
        let h=R(6,14);
        if(mode===0){
          const m=pick(['#23606b','#734157','#7b3130','#634a49','#4b4962']);
          b(night,u,y-h,5,h);b(m,u+1,y-h,4,h);b(sun,u+1,y-h+2,3);b(brass,u+1,y-3,3);
          u+=5
        }else if(mode===1){
          const col=pick(['#56c77d','#56c9ec','#e6685f','#9b7be6','#e5a752']);
          o(night,u+3,y-4,4,4);o(col,u+3,y-4,3,3);b(col,u+2,y-h,3,h-5);
          b(brass,u+1,y-h,5,2);b(wax,u+1,y-6,2,2);b('#7c2e494d',u+1,y-3,5,2);u+=10
        }else{
          b(night,u,y-h,11,h);b(steel,u+1,y-h+1,9,h-2);b(sky,u+1,y-h+1,7);
          b('#433857',u+3,y-h+3,6,h-4);b(brass,u+5,y-h+2,2,h-3);u+=12
        }
      }
    }
    function stove(x){
      blocks(x-20,-92,41,81,true);board(x-25,-50,51);
      blocks(x-22,-45,45,45,true);
      arch(x,-22,16,-3,inkstone);arch(x,-22,13,-3,night);
      b(grad('#ff2e1900',-35,'#ff5b1f',-9),x-12,-28,25,21);
      b(sun,x-13,-9,27,2);
      for(let j=-13;j<=13;j+=3)b(j%2?wine:oak,x+j,-9+rand(-1,1),3,4);
      board(x-23,-5,47);candle(x-15,-50,10);candle(x+17,-50,6);
      d(x,-72,16,night);d(x,-72,14,brass);d(x,-72,12,mid);d(x,-72,9,lo);
      d(x,-72,6,hi);d(x,-72,4,rim);d(x,-72,2,sun)
    }
    function carpet(x,width,y){
      b(lo,x,y,width,5);b(hi,x,y,width);b(mid,x,y+1,width,2);
      for(let j=0;j<width;j+=9){
        b(lit,x+j,y+2,3);b(brass,x+j+3,y+4,1,2)
      }
    }
    function counter(x,w){
      b(night,x,-20,w,20);b(wine,x+2,-18,w-4,16);
      for(let j=x+3;j<x+w-14;j+=16){
        b(wood,j,-15,15,11);b(wine,j+1,-14,13,8);b(oak,j+2,-13,11);rivet(j+7,-11)
      }
      board(x-3,-21,w+6,6);board(x,-4,w,4);
      candle(x+4,-21,8);
      if(id===1){
        candle(x+10,-21,5)
      }else if(id===2){
        candle(x+9,-21,9)
      }else{
        candle(x+w-5,-21,11);candle(x+w-9,-21,5)
      }
    }
    function flower(x,y){
      o(wood,x,y-6,7,6);b(oak,x-6,y-10,8,8);
      b(brass,x-4,y-9,3,7);b(brass,x-8,y-12,17,3);b(sun,x-8,y-12,14);
      for(let i=0;i<13;i++){
        const u=x+R(-10,10),v=y-R(18,34);
        l('#567846',x,y-13,u,v,2);b('#84ad5a',u-1,v+2,3,2);
        o(pick(['#df5365','#b04657','#ed8072']),u,v,2);b(sun,u-1,v-1,2)
      }
    }
    if(id===0){
      stove(-60);windowBay(72,-65,25,-38);
      banner(23,-90,12,52,mid);
      for(let x=-28;x<0;x+=10){
        chain(x,-99,27+abs(x%6));b(night,x-2,-69,6,16);b(steel,x-1,-69,4,13);b(brass,x-1,-68,2,9)
      }
      for(let j=0;j<3;j++)shelf(108,-63+j*20,34,j===1?0:2);
      // Work stump, swaged top and an incandescent billet.
      b(night,-35,-14,23,14);b(wood,-33,-13,18,11);
      for(let x=-32;x<-15;x+=4)b(oak,x,-13,1,11);
      p(night,-42,-27,-7,-27,-9,-21,-17,-19,-17,-16,-13,-12,-36,-12,-33,-17,-33,-21);
      p(steel,-40,-26,-9,-26,-11,-22,-19,-20,-20,-16,-16,-14,-33,-14,-30,-17,-31,-22);
      b(sky,-40,-26,31);b(sun,-32,-29,19,3);b(wax,-28,-29,13);
      glow(z,-23,-29,28,'#ff5611',.78,20)
    }
    if(id===1){
      windowBay(-24,-64,27,-24,false);windowBay(74,-64,20,-37);
      for(const x of [-68,24,123])banner(x,-87,13,65,x===24?'#902d42':mid);
      for(let j of [-70,119]){
        o(night,j,-23,15);o(brass,j,-23,13);o(lo,j,-23,11);o(mid,j,-23,9);d(j,-23,8,lit);d(j,-23,5,lo);d(j,-23,3,sun)
      }
      const x=-24;
      // Polished harness, plated shoulders, crimson horsehair crest.
      board(-44,-8,41,8);
      for(let f of sides){
        const u=x+f*7;
        b(night,u-5,-30,10,22);b(steel,u-4,-28,7,18);b(sky,u-4,-26,2,14);
        for(let v of [-12,-22]){b(lo,u-5,v,10,2);b(brass,u-4,v,8)}
        o(night,x+13*f,-40,8,7);o(steel,x+13*f,-40,7,6);o(sky,x+13*f-1,-42,5,3);
        b(lo,x+13*f-7,-39,15,4);b(sun,x+13*f-6,-39,12);b(steel,x+13*f-4,-35,8,11);
        b(sky,x+13*f-4,-34,2,9)
      }
      o(night,x,-37,11,15);o('#728da8',x,-37,10,13);o(sky,x-3,-39,6,9);
      b(lo,x-10,-31,21,6);b(brass,x-9,-30,19,2);d(x,-37,6,lo);d(x,-37,4,sun);d(x,-37,2,night);
      p('#a83045',x-3,-60,x-2,-70,x+5,-74,x+11,-73,x+18,-65,x+17,-55,x+11,-64,x+6,-67,x+2,-64,x+2,-59);
      l('#ff7652',x-1,-70,x+6,-74,2);l('#ff7652',x+6,-74,x+13,-70);
      o(night,x,-54,10);o(steel,x,-54,9);o(sky,x-2,-56,6);
      b(night,x-9,-56,19,5);b(brass,x-9,-57,19,2);b(sun,x-1,-63,3,16);
      for(let u=-7;u<8;u+=3)b(lo,x+u,-50,1,4);
      glow(z,-23,-65,37,'#679eff',.26)
    }
    if(id===2){
      stove(-60);windowBay(-16,-64,21,-35);
      for(let j=0;j<3;j++)shelf(38,-74+j*19,100,j%2);
      for(let j=-33;j<4;j+=12){
        chain(j,-99,R(4,12));ivy(j,-93,3,true)
      }
      ivy(42,-99,16,true);ivy(118,-96,9,true);
      flower(6,-1);flower(-3,-35);
      board(-39,-10,32,10);b(brass,-38,-9,29,2);
      for(let j=-37;j<-9;j+=3)b(oak,j,-6,1,5);
      for(let j=0;j<15;j++){
        let u=R(112,138),v=R(-29,-12);o(j%2?'#b4293e':'#fa783e',u,v,4);b(wax,u-2,v-2,2);b('#98b754',u,v-4,3)
      }
      board(109,-13,34,13)
    }
    if(id===3){
      for(const x of [-72,24,122]){
        b(night,x-6,-98,14,98);b(oak,x-4,-98,9,98);b(brass,x-3,-98,3,98);
        for(let j=-90;j<0;j+=21)board(x-8,j,17,5)
      }
      const x=-24,y=-57;
      for(const [r,col] of [[45,night],[43,oak],[41,sun],[40,wine],[36,brass],[35,night],[30,mid],[28,inkstone]])o(col,x,y,r);
      for(let j=0;j<24;j++){
        const a=j*tau/24;
        d(x+38*cos(a),y+38*sin(a),j%3?2:4,night);
        d(x+38*cos(a),y+38*sin(a),j%3?1:3,j%3?brass:sun)
      }
      for(const u of [-47,-1]){
        chain(u,-101,70);d(u,-34,7,inkstone);d(u,-34,5,brass);d(u,-34,3,mid)
      }
      blocks(-57,-15,67,15,true);board(-59,-17,71);
      p(night,-56,-35,9,-35,-6,-19,-24,-14,-43,-19);
      p(oak,-54,-33,7,-33,-7,-21,-24,-16,-42,-21);
      b(brass,-53,-33,60,3);b(sun,-51,-33,54);
      d(x,-25,9,wine);d(x,-25,7,brass);d(x,-25,5,lo);d(x,-25,3,sun);
      for(const [u,v,r] of [[59,-55,19],[91,-65,12],[101,-40,10]]){
        o(night,u,v,r+3);o(brass,u,v,r);o(wine,u,v,r-1);o('#f2bf78',u,v,r-3);
        for(let i=0;i<12;i++)b(wine,u+(r-5)*cos(i*PI/6),v+(r-5)*sin(i*PI/6),2,2);
        l(inkstone,u,v,u+(r-7)*sin(u),v-(r-7)*abs(cos(u)),2);o(wine,u,v,3);o(brass,u,v,2)
      }
      for(let u of [60,73,86]){
        l(steel,u,-19,u-7,-32,3);o(inkstone,u-6,-32,4);o('#b42739',u-6,-32,3);b(sun,u-7,-34,3)
      }
    }
    if(id===4){
      windowBay(-26,-57,39,-24);banner(27,-88,11,53,mid);
      b(inkstone,46,-88,70,46);b('#b4704e',49,-85,64,40);b('#ebb780',50,-83,61,37);
      for(let j=0;j<5;j++){
        const u=R(57,105),v=R(-79,-50);o('#a4694d',u,v,7,3);o('#76845d',u-1,v-1,6,2)
      }
      for(let j=0;j<20;j++)b(wine,55+2.6*j,-64+7*sin(j*.48),2);
      board(43,-91,75);board(43,-45,75);
      shelf(48,-25,27,0);
      for(let f of [-1,0,1]){l(night,-24,-34,-24+16*f,-4,4);l(oak,-23,-32,-23+16*f,-4,2)}
      for(const [u,v,w,h] of [[-33,-36,21,8],[-43,-43,17,12],[-49,-48,8,14]]){
        p(inkstone,u,v-h/2-2,u+w,v+w*.4-h/2-2,u+w,v+w*.4+h/2+2,u,v+h/2+2);
        for(let i=0;i<w;i++){
          const y=round(v+i*.4-h/2);b(brass,u+i,y,1,h);b(rim,u+i,y+1,1,2);b(oak,u+i,y+h-3,1,3)
        }
      }
      o(mid,-49,-48,3,7);b(sky,-50,-52,2,6);o(inkstone,-24,-31,4);o(brass,-24,-31,3);
      b(brass,-12,-33,5,8);d(-23,-32,1,wax);
      for(let u of [114,128,142]){
        chain(u,-99,45);o(inkstone,u,-47,7);o(brass,u,-47,6);o(wine,u,-47,4);o(steel,u,-47,2)
      }
    }
    counter(36,68);
    if(id===4){
      p(brass,65,-31,92,-31,100,-21,58,-21);p('#ffe0aa',66,-30,91,-30,98,-22,61,-22);
      for(let j=0;j<12;j++)b(wood,68+j*2,-28+2*sin(j*.8),2);
      o(night,125,-15,15);o(oak,125,-15,13);o(lo,125,-15,11);
      for(let a=0;a<8;a++)l(brass,125,-15,125+16*cos(a*PI/4),-15+16*sin(a*PI/4),2);
      o(wine,125,-15,6);o(sun,125,-15,3)
    }
    board(-173,0,347,7);carpet(-69,162,0);
    for(let x=-153;x<160;x+=26)rivet(x,4);
    for(const x of [-111,15,124])lamp(x,x===15?-57:-75,-99);
    glow(z,-5,-14,160,'#eb6936',.13,57);
    return {id,canvas:z.canvas,lanterns,candles}
  }
  function fire(z,x,y,t,large){
    const u=large?2:1;
    glow(z,x,y-5,42*u,'#ff4711',.52+.06*sin(t*7));
    for(let i=-5;i<=5;i++){
      const w=3*u,m=x+i*2*u,h=u*(15-1.6*abs(i)+sin(i*3+t*7)*2+2*sin(i*t*1.8+t*6));
      for(const [scale,col] of [[1,'#f65720'],[.65,'#ffab19'],[.36,'#ffe357']])
        poly(z,col,[m-w,y,m-w*.5,y-h*.5*scale,m+w*sin(t*6+i),y-h*scale,m+w,y])
    }
    for(let j=0;j<12;j++){
      const k=(t*(.52+.08*(j%4))+j*.36)%1;
      z.globalAlpha=1-k;
      rect(z,j%2?rim:sun,x+u*(8*sin(j*4+k*2)+4*k),y-u*(7+k*24),1,2)
    }
    z.globalAlpha=1;
    glow(z,x,y-7*u,19*u,'#ffa527',.65+.1*sin(t*12));
    glow(z,x,y+5*u,41*u,'#ff6c28',.43,8)
  }
  function draw(z,w,h,s){
    const {id,cam}=s,t=motion?.matches?0:s.t;
    const room=rooms[id]??=bake(id);
    const y=round(h*.72),n=s.g?.light||0;
    z.save();
    z.translate(round(w*.5),y-216);
    sanctuaryArt.horizon(z,w+2,cam+[270,470,670,135,960][id],t,.57+.43*n,!!s.g?.haven?.anchor);
    rect(z,vertical(z,-110,338,[[0,'#0d0d2b73'],[.48,'#1514346a'],[.9,'#130e2cb5'],[1,'#0e0c21']]),-round(w*.5),-110,w,456);
    z.translate(round(w*.5-cam)-round(w*.5),216);
    z.drawImage(room.canvas,-210,-216);
    if(id===0||id===3){
      for(let j=0;j<8;j++){
        const k=(t*.32+j/8)%1;
        z.globalAlpha=.39*(1-k);
        oval(z,'#b38896',-63+k*(13+7*sin(k*6+t)),-198-35*k,6+k*5,3+3*k)
      }
      z.globalAlpha=1
    }
    if(id===0||id===2)fire(z,-60,-9,t,false);
    if(id===3){
      fire(z,-24,-34,t,true);
      const v=round(-63+3*sin(t*1.9));
      for(const [r,col] of [[11,night],[9,brass],[8,rim],[6,'#d43226'],[4,sun],[2,wax]])diamond(z,-24,v,r,col);
      glow(z,-24,v,33,'#ff5719',.65+.14*sin(t*2));
      for(let j=0;j<12;j++){
        const a=j*PI/6+t*.27;
        rect(z,sun,-24+27*cos(a),-57+27*sin(a),2,2)
      }
    }
    if(id<3){
      z.save();z.translate(81-[39,43,44][id],id===2?-10:-12);villageArt.merchant(z,id,t);z.restore();
      // The counter lip hides the keeper's boots, leaving their hands in view.
      z.drawImage(room.canvas,243,200,74,15,33,-16,74,15);
      if(id===2){z.save();z.translate(-76,54);villageArt.cat(z,t);z.restore()}
    }
    for(const [x,v] of room.lanterns){
      const flicker=.07*sin(t*8+x)+.05*sin(t*11-v);
      glow(z,x,v,44,'#ff702b',.54+flicker,54);glow(z,x,v,12,'#ffae4e',.69+flicker)
    }
    for(const [x,v] of room.candles){
      const s=sin(t*7+x)+.6*sin(t*16+v);
      rect(z,sun,x-1,v-1,3,4);rect(z,wax,x,v-1,1,4);rect(z,sun,x+s,v-3,1,3);
      glow(z,x,v,22,'#ff7f27',.66+.09*s,28);glow(z,x,v,7,'#ffbd48',.7)
    }
    for(let j=0;j<39;j++){
      const x=-145+(j*67)%290+4*sin(t*.65+j),v=-6-(j*41+t*(2+j%4))%85;
      z.globalAlpha=.36+.3*sin(t*1.6+j*7);rect(z,rim,x,v)
    }
    z.restore()
  }
  return {draw}
})();
