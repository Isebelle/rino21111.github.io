'use strict';
// The Cloudrunner's quarters. One cached, cut-away hull sits over two moving
// banks of clouds. The portholes are real openings onto that same sky.
const cabinArt=(()=>{
  const I='#140f20',D='#25152a',M='#492231',W='#77343a',O='#9f5038',C='#c77544',
    B='#ec964d',G='#ffc470',L='#fff2b9',R='#ae3241',V='#631e39',T='#256265',A='#76c9a1';
  const sides=[-1,1],ports=[-10,60,130], lamps=[[-96,-73],[25,-66],[95,-65],[166,-74]];
  let hull,weather,stamp;
  const widths=[40,28,28,26,28,26,30,30];
  const sprites=[];
  const reduce=typeof matchMedia==='function'?(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)')):{matches:false};
  function nail(c,x,y,col=G){
    rect(c,I,x-1,y,3,2);rect(c,O,x-1,y-1,2,2);rect(c,col,x-1,y-1)
  }
  function board(c,x,y,w,h,col=W,edge=C){
    rect(c,I,x,y,w,h);rect(c,col,x+1,y+1,w-2,h-2);
    rect(c,edge,x+1,y+1,w-2);rect(c,'#2c102b88',x+1,y+h-2,w-2)
  }
  function vine(c,x,y,n){
    for(let i=0;i<n;i++){
      let px=x+round(sin(i*.27)*2),d=i%2?1:-1;
      rect(c,'#254039',px,y+i,1,2);
      if(i%3)continue;
      line(c,'#18202a',px-1,y+i,px+3*d-1,y+i+2,3);
      line(c,d===1?'#487150':'#40504b',px,y+i,px+3*d,y+i+2,2);
      rect(c,i%4?'#96ad58':'#c7ba6e',px+2*d,y+i+1,2)
    }
  }
  function volumes(c,x,y,n){
    for(let i=0;i<n;i++){
      const h=6+i*31%5,v=['#af353c',T,V,'#806136','#658376'][i%5];
      rect(c,I,x+i*3,y-h,4,h);
      rect(c,v,x+i*3,y-h+1,3,h-1);
      rect(c,'#ffdca84d',x+i*3,y-h+1,1,h-1);
      rect(c,B,x+i*3,y-2,2);rect(c,G,x+i*3,y-h+2,2)
    }
  }
  function foot(c,x,y,h){
    rect(c,I,x-2,y,5,h);rect(c,O,x-1,y+1,3,h-2);rect(c,C,x-1,y+1,1,h-2);
    rect(c,G,x-1,y+h-3,2);rect(c,M,x+1,y+2,1,h-5)
  }
  function bottle(c,x,y,color=T){
    rect(c,I,x-1,y-9,3,9);rect(c,I,x-3,y-6,7,6);rect(c,color,x-2,y-5,5,4);
    rect(c,G,x,y-9);rect(c,'#ffd78b82',x-2,y-5,5);rect(c,L,x-1,y-4,1,2)
  }
  function needle(c,x,y,d,n,col){
    line(c,col,x,y,x+n*sin(d),y-n*cos(d))
  }
  // Sprites leave two pixels of breathing room even at their widest point.
  function furnish(c,id){
    if(id===1){
      for(const d of sides)foot(c,11*d,-8,8);
      oval(c,I,0,-25,13,9);rect(c,I,-13,-26,27,19);
      oval(c,V,0,-25,12,8);rect(c,V,-12,-26,25,18);
      oval(c,'#ed805e',0,-26,10,6);
      oval(c,R,0,-24,11,7);rect(c,R,-11,-25,23,12);
      for(let i=-1;i<=1;i++){
        for(let j=0;j<2;j++){
          const x=i*7+(j?1:-1),y=-25+j*6;
          line(c,'#83243c',x-2,y-2,x+2,y+2);
          line(c,'#cd4951',x-2,y+2,x+2,y-2);
          rect(c,V,x-1,y,3,2);rect(c,G,x,y)
        }
      }
      board(c,-13,-14,27,10,V,'#fa9254');
      rect(c,R,-10,-12,21,3);rect(c,C,-9,-6,17);
      for(const d of sides){
        board(c,12*d-3,-15,7,11,V,B);
        oval(c,I,12*d,-14,4,4);oval(c,R,12*d,-14,3,3);
        rect(c,'#ff8261',12*d-2,-16,4);nail(c,12*d,-14)
      }
      // A folded green blanket tucked over the right arm.
      rect(c,'#162532',6,-18,8,12);rect(c,T,7,-17,6,11);rect(c,A,7,-17,6,2);
      rect(c,A,8,-15,1,9);rect(c,G,7,-9,6);for(let i=7;i<=13;i+=2)rect(c,B,i,-7,1,3)
    }else if(id===2){
      for(let i=0;i<11;i++){
        const x=round((i-5)*3),y=-22-round(13*sin(i*.31))+i%3*3;
        const side=i<5?-1:1;
        line(c,'#29473b',0,-9,x,y);line(c,'#70954c',0,-9,x-1,y);
        for(let j=0;j<4;j++){
          const u=round(x*(1-j*.15)),v=y+j*3;
          const col=j%2?'#43925c':'#316650',d=j%2?-side:side;
          line(c,'#14282e',u-1,v,u+d*3-1,v-2,3);
          line(c,col,u,v,u+d*3,v-2,2);
          rect(c,j%2?'#85ce6e':'#aed265',u+d*3,v-2,2)
        }
        if(i%3===2){speck(c,x,y-2,2,'#ff864a');rect(c,L,x,y-3,2,2)}
      }
      poly(c,I,[-9,-12,9,-12,6,0,-6,0]);poly(c,'#ba5b34',[-8,-11,8,-11,5,-1,-5,-1]);
      rect(c,'#ed8950',-5,-9,3,7);rect(c,G,-6,-5,13);board(c,-10,-13,21,5,O,G)
    }else if(id===3){
      for(const d of sides)foot(c,d*12,-10,10);
      board(c,-17,-27,35,21,O,B);rect(c,I,-15,-25,31,17);
      rect(c,vertical(c,-24,-9,[[0,'#38d6d5'],[.55,'#176482'],[1,'#172849']]),-14,-24,29,15);
      rect(c,'#a3f6ef',-14,-24,29);
      for(let i=0;i<17;i++){
        const x=-13+(i*17)%27,h=3+(i*7)%6;
        if(abs(x)>6)line(c,i%2?'#48ae81':'#26655d',x,-10,x+(x<0?1:-1),-10-h);
        oval(c,i%2?'#86646a':'#4b405f',x,-10,1+i%2,1)
      }
      line(c,'#ffffff63',-7,-23,-13,-17);line(c,'#ffffff44',-4,-23,-12,-15);
      board(c,-18,-29,37,5,M,G);board(c,-18,-9,37,5,W,B);
      for(const d of sides)nail(c,d*14,-6)
    }else if(id===4){
      for(const d of sides)foot(c,d*10,-8,8);
      board(c,-14,-17,29,14,W,B);board(c,-15,-18,31,5,M,G);
      for(const d of sides){board(c,d*7-5,-13,11,8,M,O);nail(c,d*7,-9)}
      oval(c,I,-3,-19,10,2);rect(c,'#b19a92',-10,-20,12);rect(c,B,-5,-21,4,2);
      for(const [col,w] of [[I,5],[O,3],[G,1]]){
        const o=floor(w/2);
        line(c,col,10-o,-18-o,10-o,-29-o,w);line(c,col,10-o,-29-o,4-o,-31-o,w)
      }
      line(c,B,5,-19,3,-21);rect(c,L,4,-21,3);
      poly(c,I,[-9,-43,-2,-39,9,-33,8,-27,-10,-25]);
      poly(c,C,[-9,-42,1,-37,8,-32,7,-28,-10,-26]);line(c,G,-5,-40,7,-32);
      line(c,O,-4,-28,6,-29,2);
      oval(c,I,-9,-34,7,10);oval(c,B,-9,-34,6,9);oval(c,'#953f2e',-9,-34,5,8);
      oval(c,M,-8,-35,4,6);oval(c,I,-7,-36,2,3);
      rect(c,L,-11,-43,4);line(c,G,-14,-30,-12,-27)
    }else if(id===5){
      board(c,-15,-34,31,34,O,B);board(c,-17,-37,35,5,W,G);rect(c,D,-12,-32,25,28);
      for(let i=0;i<2;i++){
        const y=-5-i*14;
        board(c,-14,y,29,4,O,B);volumes(c,-11,y,5+i);
        if(i)line(c,'#377679',9,y-7,10,y-2,2);
        else bottle(c,8,y,'#da5649')
      }
      bottle(c,-8,-37);rect(c,B,2,-41,10,4);rect(c,L,2,-40,9,2);rect(c,R,2,-38,10);
      vine(c,14,-36,13)
    }else if(id===6){
      for(const d of sides)foot(c,10*d,-12,12);
      board(c,-16,-16,33,7,W,G);
      rect(c,'#cd4d46',-9,-15,17,10);rect(c,'#f89355',-9,-15,17,2);
      rect(c,G,-9,-8,17);for(let i=-8;i<8;i+=2)rect(c,G,i,-6,1,3);
      oval(c,I,1,-22,3,4);oval(c,D,1,-22,2,3);
      line(c,I,-14,-24,-10,-19,3);line(c,G,-13,-23,-10,-20,2);
      oval(c,I,-6,-21,7,5);oval(c,'#52a590',-6,-21,6,4);
      rect(c,T,-10,-20,10,2);rect(c,G,-11,-25,11);rect(c,B,-8,-27,5,2);
      rect(c,L,-9,-23,3,2);rect(c,I,5,-22,8,6);rect(c,G,6,-21,6,4);rect(c,L,7,-21,5);
      rect(c,L,4,-17,11)
    }else if(id===7){
      board(c,-11,-4,23,4,M,G);board(c,-7,-7,15,4,O,G);
      rect(c,I,-2,-15,5,9);rect(c,B,-1,-14,2,8);
      for(const d of sides){
        line(c,I,d*10,-14,d*10,-29,2);line(c,B,d*10,-14,d*10,-29);
        for(let j=0;j<12;j++){
          const u=d*10*cos(j*.14),v=-29-10*sin(j*.14);
          rect(c,I,u,v,2,2);rect(c,G,u,v)
        }
        rect(c,'#b87349',d*6,-36,1,23);rect(c,'#b87349',d*2,-38,1,23)
      }
      rect(c,G,-10,-31,21);board(c,-11,-16,23,5,W,G);rect(c,C,-7,-21,14,2);rect(c,G,-3,-21,8);
      board(c,-5,-41,11,4,W,G);oval(c,G,0,-43,2,2);rect(c,I,-1,-44,3,3)
    }else if(id===8){
      board(c,-8,-36,17,36,O,B);board(c,-6,-25,13,20,D,C);
      board(c,-10,-5,21,5,W,G);board(c,-8,-8,17,4,M,B);
      for(const d of sides)rect(c,C,d*7,-23,1,14);
      board(c,-11,-27,23,5,O,G);oval(c,I,0,-34,10,10);oval(c,O,0,-34,9);
      oval(c,B,0,-34,8);oval(c,M,0,-34,7);oval(c,'#ffe3a5',0,-34,6);
      for(let j=0;j<12;j++)rect(c,W,5*sin(j*PI/6),-34-5*cos(j*PI/6));
      for(const d of sides)nail(c,8*d,-25)
    }
  }
  function piece(c,id,x,y,t=0){
    if(!Number.isInteger(id)||id<1||id>8)return;
    if(!sprites[id]){
      const z=sheet(40,46);z.translate(20,46);furnish(z,id);sprites[id]=z.canvas
    }
    if(reduce.matches)t=0;
    x=round(x);y=round(y);c.drawImage(sprites[id],x-20,y-46);
    if(id===3){
      for(let i=0;i<2;i++){
        const u=x+round(8*sin(t*1.5+i*PI)),v=y-19+4*i+round(sin(2.7*t+i*PI)),d=cos(t*1.5+i*PI)>0?-1:1;
        line(c,'#fa914e',u+d*3,v-1,u+d*3,v+1);oval(c,i?'#fff181':'#ff935e',u,v,2,1);
        rect(c,L,u-d,v);rect(c,'#affffa',x+4+i*4,y-11-floor((t*4+6*i)%12))
      }
    }else if(id===6||id===4){
      for(let i=0;i<2;i++){
        const k=(t*.5+i*.5)%1,u=x+(id===6?-12:-15)+round(1.5*sin(k*7)),v=y-(id===6?25:37)-round((id===6?15:8)*k);
        if(id===6)line(c,'#ffe0ac98',u,v,u+1,v+2);
        else if(k<.9){rect(c,G,u,v,2);rect(c,G,u+1,v-2,1,2);rect(c,G,u+2,v-2)}
      }
    }else if(id===7){
      const v=y-24-round(Math.max(0,sin(t*3)-.7)*8),u=x+round(2*sin(t*1.4));
      rect(c,'#de8044',u-4,v+1,3,2);oval(c,'#ffc349',u,v,3,2);oval(c,G,u+1,v-2,2,2);
      rect(c,I,u+2,v-3);rect(c,'#ff8747',u+3,v-2,2);rect(c,L,u-2,v,3)
    }else if(id===8){
      const u=x+round(2.25*sin(t*4));line(c,G,x,y-22,u,y-12);
      oval(c,B,u,y-12,2);rect(c,L,u-1,y-13,2);
      needle(c,x,y-34,-1+t/180,3,I);needle(c,x,y-34,1+t/15,5,M);rect(c,R,x,y-34)
    }
  }
  // A pierced oak door, engineering desk and stove live aboard every ship.
  function galley(c){
    c.save();c.translate(-122,0);
    oval(c,I,0,-53,23);rect(c,I,-23,-53,47,55);
    for(const [r,col] of [[21,O],[19,M],[17,I],[15,'#163443']]){
      oval(c,col,0,-53,r);rect(c,col,-r,-53,r*2+1,53)
    }
    for(let i=-15;i<16;i+=5){
      rect(c,D,i,-54,1,54);rect(c,'#32797a',i+1,-56,2,56)
    }
    for(const h of [-35,-8]){
      board(c,-16,h,33,6,M,C);for(const sign of sides)nail(c,sign*12,h+3)
    }
    for(const r of [21,18])for(let i=-3;i<=3;i+=2)nail(c,round(r*sin(i*.41)),round(-53-r*cos(i*.41)));
    for(const [r,col] of [[13,I],[12,O],[11,B],[10,M],[9,I],[8,'#187787'],[6,'#35a5aa']])oval(c,col,0,-50,r);
    line(c,'#b4f6d2',-6,-50,0,-56);line(c,A,-5,-48,3,-56);
    speck(c,1,-49,5,G);rect(c,L,0,-50,3,3);
    rect(c,I,8,-27,6,13);rect(c,O,9,-26,4,11);oval(c,I,11,-22,3);oval(c,B,11,-22,2);rect(c,L,10,-23,2);
    board(c,-26,-3,53,5,M,B);
    c.restore();
    c.save();c.translate(-72,0);
    board(c,-19,-72,39,41,M,C);
    for(let i=0;i<5;i++)rect(c,D,-16,-66+i*6,33);
    board(c,-23,-76,47,6,W,B);board(c,-21,-38,43,5,W,B);
    for(let i=0;i<3;i++){
      const x=-14+i*5;
      rect(c,I,x-1,-65,4,18);rect(c,C,x,-63,2,15);
      rect(c,'#8ca1a4',x-1,-65,4,7-i);rect(c,'#e4e8cb',x,-65,2,7-i)
    }
    rect(c,'#d0985a',2,-66,13,20);rect(c,'#ffe099',2,-66,12,17);nail(c,9,-65);
    line(c,M,3,-56,7,-61);line(c,M,7,-61,11,-57);rect(c,W,4,-55,8);rect(c,C,4,-53,5);
    bottle(c,12,-38,'#3a9395');volumes(c,-15,-76,5);bottle(c,12,-76,'#9f3f53');
    for(const d of sides)foot(c,d*16,-20,20);
    board(c,-22,-25,45,7,O,G);board(c,-12,-19,25,9,W,C);nail(c,0,-15);
    rect(c,G,-13,-26,22);rect(c,L,-12,-26,12);
    for(let i=0;i<3;i++){
      rect(c,I,4+i,-6+2*i,10,2);rect(c,C,4+i,-6+2*i,8)
    }
    rect(c,G,7,-31,11);line(c,O,9,-31,16,-26,2);
    board(c,13,-33,7,9,'#594858','#94a4a0');rect(c,I,12,-35,10,4);rect(c,'#bdccba',13,-34,8);
    rect(c,C,-19,-34,5,9);rect(c,L,-18,-34,3,7);rect(c,G,-19,-30,5);rect(c,L,-17,-32,2,6);
    c.restore();
    c.save();c.translate(-168,0);
    board(c,-7,-137,15,99,'#3b3446','#604249');rect(c,'#63505b',-5,-121,3,69);
    for(let n=0;n<4;n++)board(c,-8,-56-n*19,17,6,M,C);
    for(const d of sides)foot(c,d*12,-10,10);
    board(c,-16,-40,33,35,M,O);board(c,-18,-45,37,7,W,B);board(c,-18,-9,37,6,M,C);
    oval(c,I,0,-23,13);rect(c,I,-13,-23,27,11);
    oval(c,'#bc4628',0,-22,11);rect(c,'#ef6121',-11,-22,23,8);
    oval(c,'#ff9f26',0,-18,10,5);
    for(let j=-10;j<=10;j+=5)rect(c,M,j,-29,1,16);
    rect(c,I,-17,-17,34,2);rect(c,B,-13,-17,25);
    oval(c,I,-3,-51,7);oval(c,W,-3,-51,6);oval(c,D,-3,-51,5);oval(c,I,-3,-49,8,4);
    rect(c,C,-10,-52,12);rect(c,B,-9,-51,4);rect(c,O,-10,-49,2);
    line(c,I,3,-49,7,-52,2);rect(c,C,7,-52,3);
    c.restore()
  }
  function arch(c,x){
    for(const [r,col] of [[32,I],[30,O],[29,B],[28,M],[27,W],[25,G],[24,C],[23,D],[22,I]])oval(c,col,x,-68,r);
    for(let n=0;n<12;n++)nail(c,x+27*sin(n*PI/6),-68+27*cos(n*PI/6));
    board(c,x-25,-40,51,5,M,C)
  }
  function lamp(c,x,y){
    rect(c,I,x-1,-115,3,y+106);rect(c,C,x,-114,1,y+105);
    for(let j=y-10;j>-113;j-=5)rect(c,D,x-1,j,3,2);
    oval(c,I,x,y-10,4);oval(c,B,x,y-10,3);oval(c,D,x,y-10,2);
    rect(c,I,x-6,y-6,13,16);rect(c,'#f26127',x-5,y-5,11,13);rect(c,'#ffae45',x-4,y-5,9,12);
    rect(c,L,x-3,y-4,7,10);rect(c,'#fffcef',x-2,y,5,6);
    board(c,x-8,y-8,17,5,M,G);board(c,x-7,y+7,15,5,W,G);
    for(const d of sides)rect(c,W,x+d*4,y-4,1,12);
    nail(c,x,y+13)
  }
  function carve(){
    const c=sheet(496,264),r=randomSeed(841927);
    c.save();c.translate(248,208);
    // Carvel planking below the floor. Windowed ribs and straps follow the keel.
    const keel=x=>round(39-34*Math.pow(abs(x)/219,2.9));
    for(let x=-219;x<=219;x++){
      const f=keel(x);
      rect(c,I,x,-10,1,f+14);rect(c,M,x,-8,1,f+7);
      rect(c,'#17101f',x,f-4,1,6);rect(c,C,x,f);
      for(let y=6;y<f-5;y+=6){
        const v=y-round(y*(38-f)/54);
        rect(c,I,x,v,1,3);rect(c,'#853c37',x,v-1);if(r()>.56)rect(c,W,x,v-3)
      }
      if(x%5===0)rect(c,B,x,f)
    }
    for(let j=-4;j<=4;j++){
      const x=j*46,f=keel(x);
      line(c,I,x+j*2-4,0,x-4,f-6,9);line(c,W,x+j*2-2,0,x-2,f-4,5);
      line(c,C,x+j*2-2,0,x-2,f-2);nail(c,x+1,f-4);
      if(abs(j)<4){
        board(c,x-16,9,33,7,M,O);rect(c,I,x-12,11,25,4);
        for(let i=-10;i<=10;i+=4)rect(c,i%3?'#dd733c':'#a94232',x+i,11,2,3);
        glow(c,x,12,21,'#ff6137',.18,9)
      }
    }
    // Curved shell with full height fluted oak ribs.
    for(let x=-210;x<=210;x++){
      let d=round(Math.pow(abs(x)/210,3)*44);
      rect(c,I,x,-154+d,1,154-d);rect(c,M,x,-148+d,1,148-d);rect(c,B,x,-154+d);
      rect(c,O,x,-152+d);rect(c,D,x,-146+d,1,9);
      if(!(x%7))rect(c,C,x,-146+d,1,4)
    }
    for(let j=0;j<18;j++){
      const edge=round(201-60*Math.pow(1-j/18,8)),y=-124+j*7;
      board(c,-edge,y,2*edge+1,8,j%3?M:'#502333',j%3?W:'#83393a');
      for(let i=0;i<27;i++){
        const x=round(r(-edge+3,edge-16));
        rect(c,r()>.5?'#180e226e':'#a956412f',x,y+round(r(2,6)),round(r(3,16)));if(i%14===0)nail(c,x,y+4,C)
      }
    }
    for(let j=0;j<5;j++)for(let x=-180+j;x<=176;x+=11)rect(c,D,x,-1-7*j,1,5);
    board(c,-204,-34,409,7,M,O);board(c,-204,-8,409,6,M,C);
    for(const x of [-194,-147,-96,-45,25,95,165,193]){
      board(c,x-5,-112,11,112,W,C);
      rect(c,O,x-4,-105,1,103);rect(c,M,x+1,-105,2,103);
      for(const y of [-107,-91,-36,-12]){
        board(c,x-6,y,13,8,M,C);nail(c,x,y+4)
      }
    }
    for(const d of sides){
      for(let j=0;j<17;j++){
        const x=d*(181+j);
        const v=-104+round((j/16)**2*44);
        rect(c,I,x,v,1,2-v);rect(c,W,x,v,1,4);rect(c,C,x,v)
      }
      line(c,I,d*154-3,-115,d*190-3,-81,8);line(c,O,d*154-2,-115,d*190-2,-81,4);
      line(c,B,d*154,-115,d*190,-81)
    }
    for(const x of ports)arch(c,x);
    galley(c);
    // Routing the heater pipes along the high wall.
    board(c,-172,-117,335,7,O,B);
    for(const x of [-161,-101,-41,19,79,139])board(c,x,-118,6,9,W,G);
    for(const d of sides){
      line(c,I,0,-138,d*164,-110,5);line(c,C,0,-137,d*164,-109,2);
      for(let j=0;j<=42;j++){
        const x=j*4*d,u=-134+j*.64+16*sin(j*PI/42);
        rect(c,I,x-1,u,6,3);rect(c,'#9e6443',x,u,4);
        if(j%3===0){
          rect(c,M,x,u,1,5);oval(c,B,x,u+5,2,2);rect(c,L,x-1,u+4,2,2);
          glow(c,x,u+4,12,'#ff712b',.62)
        }
      }
    }
    // A compass rose over the central window.
    oval(c,I,0,-129,16);oval(c,C,0,-129,14);oval(c,'#24424a',0,-129,12);oval(c,D,0,-129,10);
    for(let j=0;j<8;j++)needle(c,0,-129,j*PI/4,j%2?6:10,B);
    for(const d of sides)poly(c,d>0?B:L,[-3,-129,0,-129+11*d,3,-129]);
    oval(c,T,0,-129,2);rect(c,L,0,-130,2,2);
    for(const x of [-150,-44,26,92,163]){
      for(let i=0;i<4;i++)vine(c,x+4*i-6,-115,round(r(8,26)));
    }
    for(const [x,y] of lamps)lamp(c,x,y);
    // Far shelf, folded linen, spare tea, and a leafy vine.
    board(c,174,-78,20,76,W,O);
    for(let j=0;j<4;j++){
      const y=-9-j*16;
      rect(c,D,175,y-13,17,14);board(c,173,y,23,5,M,C);
      if(j%2)volumes(c,176,y,5);
      else{bottle(c,180,y);bottle(c,188,y,'#af4855')}
    }
    vine(c,179,-80,21);vine(c,187,-80,33);
    // A moored frame surrounds the cabin. Soft dark voids at each end.
    for(const d of sides){
      for(const [y,x,u,v] of [[-108,196,208,-57],[-57,208,202,-2]]){
        for(const [w,col] of [[16,I],[10,'#552136'],[6,O],[2,C]]){
          line(c,col,d*x-w/2,y-w/2,d*u-w/2,v-w/2,w)
        }
      }
      for(const y of [-100,-60,-18]){board(c,d*(y===-60?208:201)-11,y,23,9,M,C);nail(c,d*(y===-60?208:201),y+5)}
      for(let x=0;x<2;x++){
        const a=d*(175+x*38),b=d*(130+x*116);
        line(c,I,a-2,-98+x*82,b-2,-212,4);line(c,'#996050',a-1,-98+x*82,b-1,-212);
        oval(c,I,a,-98+x*82,6);oval(c,C,a,-98+x*82,4);oval(c,M,a,-98+x*82,2)
      }
    }
    board(c,-223,-2,447,11,W,G);board(c,-220,4,441,5,M,C);
    for(let i=-208;i<=208;i+=16)nail(c,i,4);
    // Long damask rug under the furnishing bays.
    rect(c,I,-50,-5,217,11);rect(c,'#91263a',-48,-4,213,9);rect(c,B,-46,-4,209);rect(c,C,-46,4,209);
    for(let i=-42;i<162;i+=8){
      poly(c,V,[i-4,0,i,-3,i+4,0,i,4]);rect(c,B,i-1,0,3);rect(c,G,i,-1,1,3)
    }
    for(let j=0;j<5;j++){
      rect(c,G,-53,-4+j*2,5);rect(c,G,165,-4+j*2,5)
    }
    // Baked pools of light and the permanent shadow under the roof.
    rect(c,vertical(c,-132,-83,[[0,'#170c2277'],[1,'#170c2200']]),-133,-132,267,50);
    for(const [x,y] of lamps){
      glow(c,x,y,60,'#fb6f2b',.53,77);glow(c,x,-4,49,'#ff7628',.21,13)
    }
    glow(c,-166,-24,69,'#ff581c',.58);glow(c,-85,-31,45,'#ff8a30',.36);
    c.restore();
    // Cut the three round windows last, leaving the brass trim intact.
    for(const x of ports){
      for(let j=-21;j<=21;j++){
        const v=round(Math.sqrt(21.15**2-j*j));
        c.clearRect(248+x-v,140+j,1+v*2,1)
      }
      const u=248+x;
      line(c,'#fff7bc44',u-16,135,u-5,124,2);line(c,'#fff7bc55',u-16,141,u-2,127);
      rect(c,'#fdd29682',u-17,148,2,4);rect(c,L,u-17,144,1,3);
      rect(c,'#2c1e33aa',u-21,140,43);rect(c,'#682f3bb5',u,119,1,43)
    }
    return c.canvas
  }
  function horizon(site){
    const palette=[
      ['#2b2559','#a84970','#fd835e','#ffda88','#dc6582','#603258'],
      ['#0d123b','#244889','#428ea5','#91efdc','#4882ab','#272450'],
      ['#210c39','#5a1e57','#ad2757','#ff9460','#ad2e63','#401843']
    ][site-1]||['#2b2559','#a84970','#fd835e','#ffda88','#dc6582','#603258'];
    const bands=[],r=randomSeed(579);
    for(let layer=0;layer<2;layer++){
      const z=sheet(512,182);
      for(let i=0;i<42;i++){
        const x=round(r(512)),y=round(r(23,74))+layer*6,rx=round(r(8,24)),ry=round(r(3,10));
        // Small lip of light over each rounded cloud bank.
        for(const u of [x-512,x,x+512]){
          if(u<-60||u>572)continue;
          oval(z,palette[3],u,y-1,rx,ry);
          oval(z,palette[4-layer*2],u,y,rx,ry);
          oval(z,palette[5-layer],u+2,y+3,rx,ry-2);
          rect(z,palette[3],u-rx/2,y+2,rx*1.8)
        }
      }
      rect(z,vertical(z,56,148,[[0,palette[5]+'00'],[1,palette[0]]]),0,56,512,126);
      for(let i=0;i<23;i++)rect(z,palette[3],round(r(494)),round(r(10,57)),round(r(6,17)))
      bands.push(z.canvas)
    }
    return {site,palette,bands}
  }
  function draw(c,w,h,s){
    if(!hull)hull=carve();
    if(!weather||weather.site!==s.site)weather=horizon(s.site);
    const t=reduce.matches?0:s.t||0,x=round(w/2-(s.cam||0)),y=round(h*.72);
    const {palette:p,bands}=weather;
    c.save();c.imageSmoothingEnabled=false;
    rect(c,vertical(c,y-192,y+52,[[0,p[0]],[.27,p[1]],[.49,p[2]],[.58,p[3]],[.72,p[4]],[1,p[0]]]),0,0,w,h);
    for(let j=0;j<77;j++){
      c.globalAlpha=.42+.37*sin(t+j);rect(c,L,((j*191-floor(t*.45))%w+w)%w,j*71%Math.max(1,y-78))
    }
    c.globalAlpha=1;
    const a=x+61-round(sin(.052*t)*12),b=y-79+round(3*sin(.1*t));
    glow(c,a,b,41,p[3],.45);oval(c,L,a,b,7);if(s.site===3)oval(c,I,a,b,6);
    for(let j=0;j<2;j++){
      const dx=round(t*(j?12:4))%512;
      c.globalAlpha=j?.73:.46;
      for(let u=-dx;u<w;u+=512)c.drawImage(bands[j],u,y-87+j*33)
    }
    c.globalAlpha=1;
    rect(c,'#100c29a8',0,0,w,y-97);
    rect(c,'#100c29a8',0,y-97,Math.max(0,x-179),69);
    rect(c,'#100c29a8',x+179,y-97,Math.max(0,w-x-179),69);
    rect(c,'#100c29a8',0,y-28,w,h);
    rect(c,vertical(c,y,y+80,[[0,'#110d2400'],[1,'#110d24']]),0,y,w,h);
    c.translate(x,y);
    if(y>208)for(const d of sides)for(const [u,v] of [[132,.4],[245,-.17]]){
      line(c,I,d*u-2,-208,d*(u-v*(y-208))-2,-y-3,4);
      line(c,'#996050',d*u-1,-208,d*(u-v*(y-208))-1,-y-3)
    }
    c.drawImage(hull,-248,-208);
    for(const u of ports){
      glow(c,u,-63,43,p[3],.13);glow(c,u+5,-20,32,p[3],.08,36);
      poly(c,'#fff1b809',[u-17,-55,u+14,-55,u+40,-1,u-4,-1])
    }
    for(const [u,v] of lamps)glow(c,u,v,26,'#ff9621',.42+sin(u+t*4)*.08,33);
    for(let j=0;j<5;j++){
      const u=-176+j*4,v=-18-round(3*sin(j+t*6));
      oval(c,'#ffbd31',u,v,1,3);rect(c,L,u,-19,1,2)
    }
    glow(c,-168,-22,31,'#ff8628',.57+.1*sin(t*7));
    oval(c,G,-89,-37,1,3);rect(c,L,-89+sin(t*8),-40,1,4);
    glow(c,-89,-36,18,'#ff8a33',.71+sin(t*6)*.13);
    for(const o of s.furniture||[]){
      if(!o)continue;
      const {id,x:u}=o;
      if(!widths[id-1])continue;
      const w=widths[id-1],h=round(w*46/40),ghost=s.ghost===id;
      if(ghost){
        const tint=s.blocked?'#ff6155':'#7cf7ce',span=cabinPlans[id-1][3];
        glow(c,u,-12,26,tint,.45);
        rect(c,tint,u-span/2,3,span,2);
        c.globalAlpha=s.blocked?.52:.84
      }
      oval(c,'#190e23bb',u,0,round(.39*w),2);
      if(w===40)piece(c,id,u,0,t);
      else{
        stamp??=sheet(40,46);stamp.clearRect(0,0,40,46);
        piece(stamp,id,20,46,t);
        c.drawImage(stamp.canvas,u-w/2,-h,w,h)
      }
      if(id===3)glow(c,u,-16,26,'#21ddd5',.26+sin(t*2)*.05);
      if(ghost)c.globalAlpha=1
    }
    for(let i=0;i<42;i++){
      const u=-170+i*53%343+3*sin(t*.5+i),v=-(t*(1.8+i%3)+i*39)%99;
      c.globalAlpha=.32+.31*sin(t*1.3+i);
      rect(c,L,u,v)
    }
    c.restore()
  }
  return {draw,piece}
})();
