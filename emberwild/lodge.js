// The hearth at the landing. Local coordinates start on the path under the lodge.
(() => {
  'use strict';
  let lodge;
  const banners=[];
  const ink='#211728', deep='#322032', shade='#492837', bark='#673747',
    oak='#914a3e', cedar='#bd6343', amber='#ec9249', gold='#ffbf5a', ivory='#fff1ae';

  function paint() {
    const art=document.createElement('canvas');
    art.width=128;
    art.height=124;
    const c=art.getContext('2d');
    c.translate(64,121);
    let state=339;
    const rnd=n=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296*n)|0;
    const pick=colors=>colors[rnd(colors.length)];
    function r(x,y,w,h,col) {
      c.fillStyle=col;
      c.fillRect(x,y,w,h);
    }
    function dot(x,y,col) { r(x,y,1,1,col); }
    function line(x,y,x2,y2,col,w=1,h=1) {
      const n=Math.max(Math.abs(x2-x),Math.abs(y2-y));
      if(!n) return r(x,y,w,h,col);
      for(let i=0;i<=n;i++) r(Math.round(x+(x2-x)*i/n),Math.round(y+(y2-y)*i/n),w,h,col);
    }
    function brick(x,y,w,h,lit) {
      r(x,y,w,h,lit?'#755157':'#493446');
      r(x,y,w,1,lit?'#c3785b':'#795060');
      if(w>3) r(x+1+rnd(w-3),y+1,2,1,lit?'#93615a':'#604052');
      r(x+w-1,y,1,h-1,lit?amber:'#946161');
    }
    function post(x,y,h) {
      r(x-1,y,6,h,ink);
      r(x+1,y,3,h,shade);
      r(x+2,y+2,1,h-4,oak);
      for(let i=0;i<6;i++) r(x+1+rnd(3),y+rnd(h-5),1,2+rnd(4),pick([cedar,bark,shade]));
      for(const j of [y+4,y+h-5]) {
        r(x-1,j,6,3,deep);r(x+1,j,4,1,'#624050');dot(x+2,j+1,amber);
      }
    }
    function glass(x,y,w,h) {
      r(x,y,w,h,'#dd5424');
      r(x+1,y+1,w-2,h-1,'#ff972b');
      r(x+1,y+3,w-2,h-4,'#ffd650');
      r(x+2,y+4,w-4,Math.max(1,h-6),'#fff49a');
      for(let i=0;i<6;i++) r(x+rnd(w-1),y+rnd(h-1),2,1,pick([gold,ivory,'#f69030']));
      r(x+(w>>1),y,1,h,bark);
      r(x,y+(h>>1),w,1,oak);
    }
    function diamond(x,y,size,fill) {
      for(let j=-size;j<=size;j++) {
        const n=size-Math.abs(j);
        r(x-n,y+j,n*2+1,1,fill);
      }
    }

    // Stone courses and hewn log walls.
    r(-51,-12,99,12,ink);
    for(let j=0;j<2;j++) {
      for(let x=-50;x<46;) {
        const width=Math.min(47-x,5+rnd(6));
        brick(x,-10+5*j,width,4,x>6&&rnd(2));
        x+=width+1;
      }
    }
    r(-49,-37,94,31,ink);
    for(let y=-37;y<=-10;y+=4) {
      r(-48,y,29,3,shade);
      r(-20,y,64,3,bark);
      r(-16,y,59,1,oak);
      for(let i=0;i<23;i++) {
        let x=-48+rnd(86);
        r(x,y+rnd(3),2+rnd(4),1,x<0?pick([deep,shade,bark]):pick([oak,bark,shade]));
      }
      r(-50,y,3,3,deep);dot(-49,y,bark);
      r(43,y,4,3,oak);r(45,y,2,1,amber);dot(46,y+1,cedar);
    }
    r(-48,-37,90,6,deep);r(-49,-35,94,2,ink);
    r(-49,-10,94,3,deep);r(-48,-10,91,1,bark);
    post(-49,-35,29);post(-23,-35,29);post(41,-35,29);
    // Gable boards and half timbering.
    for(let i=-31;i<=31;i++) {
      const y=-84+Math.floor(1.52*Math.abs(i));
      r(12+i,y,1,-34-y,pick([shade,shade,bark,bark,oak]));
      if(i%4===0) r(12+i,y,1,-35-y,deep);
    }
    for(const sign of [-1,1]) {
      line(12+sign*23,-43,12+sign*6,-57,ink,2,5);
      line(12+sign*23,-43,12+sign*6,-57,oak,2,2);
      r(11+sign*10,-65,4,24,deep);
      r(13+sign*10,-58,1,17,oak);
    }
    r(-16,-45,57,6,ink);
    r(-14,-45,55,2,oak);r(-9,-45,13,1,cedar);
    // Peaked loft window.
    r(4,-61,17,16,ink);
    r(6,-63,13,16,deep);
    for(let i=0;i<7;i++) r(12-i,-67+i,1+i*2,1,ink);
    r(5,-60,1,13,cedar);r(19,-60,1,13,oak);
    glass(7,-59,11,11);
    for(let i=0;i<4;i++) {
      r(12-i,-63+i,1+i*2,1,i===3?gold:amber);
      dot(12,-63+i,bark);
    }
    for(const sign of [-1,1]) {
      line(12,-67,12+sign*9,-60,ink,1,3);
      line(12,-67,12+sign*9,-60,sign>0?amber:oak,1,1);
      r(12+sign*8,-48,1,2,cedar);
    }
    r(3,-47,19,3,deep);r(4,-47,17,1,cedar);r(8,-47,7,1,amber);
    // Side window recessed into the timber.
    r(-46,-30,19,18,ink);
    r(-44,-28,15,14,oak);
    glass(-43,-27,13,12);
    r(-40,-27,1,12,shade);r(-34,-27,1,12,shade);
    r(-46,-14,19,3,deep);r(-45,-14,16,1,cedar);r(-42,-14,7,1,amber);

    // Flared longhouse roof. Recessed scallops and irregular slate glints.
    const slope=[0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,10,10,11,12,12,13,14,
      14,15,16,16,17,18,19,19,20,21,22,23,24,25,26,27,28,29,30,32,33,35,37,39,41];
    const slates=['#3a354e','#46415e','#40415b','#38354c','#34314a','#353550'];
    const ridges=['#555271','#5c5873','#49506d','#525773','#494661'];
    // The inset gable face lies between two projecting bargeboards.
    for(let i=0;i<slope.length;i++) {
      const y=-86+i, dx=slope[i];
      if(i>7) {
        const w=Math.max(0,dx-3);
        for(const sign of [-1,1]) r(8+sign*w,y,9,1,deep);
      }
      r(-20-dx,y,33,1,ink);
    }
    for(let row=0;row<10;row++) {
      const widths=[6,5,6,7,6,6,6];
      let off=(row%2===0?-3:0);
      for(let k=0;k<widths.length;k++) {
        const w=widths[k];
        const base=pick(slates), edge=pick(ridges);
        for(let j=0;j<5;j++) {
          let yy=row*5+j, x=-20-slope[yy], a=Math.max(off,1), b=Math.min(off+w-1,31);
          if(a>b)continue;
          r(x+a,yy-86,b-a+1,1,j===4?'#262438':base);
          if(j>0&&j<4) dot(x+b-1,yy-86,edge);
          if(j<4) dot(x+b,yy-86,'#27253d');
          if(j===3&&a<b) r(x+a+1,yy-86,b-a,1,edge);
          if(j===2&&b-a>2&&rnd(3)===1) r(x+a+2,yy-86,2,1,'#78627a');
          if(j===1&&b-a>2) r(x+a,yy-86,2,1,'#2d2c48');
        }
        off+=w;
      }
    }
    // Eaves and carved sunlit fascia.
    r(-60,-36,36,5,ink);r(-59,-36,35,1,'#664960');
    r(-57,-35,32,1,shade);
    for(let i=-55;i<-22;i+=7) {
      r(i,-34,4,5,ink);r(i+1,-33,2,2,bark);dot(i+2,-33,cedar);
    }
    for(const sign of [-1,1]) {
      for(let i=0;i<slope.length;i++) {
        const x=12+sign*slope[i], y=-86+i;
        r(x-3,y,7,4,ink);
        r(x-2,y,5,2,sign===1?oak:bark);
        r(x-1,y,3,1,sign===1?cedar:oak);
        r(x+(sign===1?1:-2),y,2,1,sign===1?gold:amber);
        if(i%10===4) {
          r(x-3,y,7,2,deep);
          dot(x+1,y,amber);
        }
      }
      const a=12+sign*41;
      line(a,-36,a+sign*3,-40,ink,3,6);
      line(a,-36,a+sign*3,-40,cedar,2,2);dot(a+sign*3,-40,gold);
    }
    // Ridge tiles and chimney.
    r(-22,-88,36,3,ink);r(-21,-88,33,1,cedar);
    for(let x=-18;x<12;x+=5) {r(x,-88,3,1,amber);dot(x,-87,oak);}
    for(let j=0;j<8;j++) {
      r(-31,-73+j,6,1,ink);r(-30,-73+j,4,1,j<4?'#3a354e':'#524458');
    }
    r(-32,-76,15,5,ink);r(-31,-76,13,2,'#524458');
    r(-31,-90,12,16,ink);
    for(let i=0;i<4;i++) {
      let w=3+(i%2)*3;
      brick(-30,-87+i*3,w,2,false);brick(-29+w,-87+i*3,9-w,2,true);
    }
    r(-32,-91,14,5,ink);r(-31,-90,12,2,'#674956');
    r(-30,-91,12,1,'#b0705c');r(-23,-91,5,1,amber);r(-21,-90,2,2,cedar);
    // The banner pole, ridge finials, and carved lozenge.
    r(10,-112,4,31,ink);r(12,-113,1,27,cedar);
    r(13,-111,1,22,amber);
    for(let y of [-111,-97,-92]) {r(9,y,6,3,deep);r(10,y,5,1,gold);}
    diamond(12,-114,3,ink);diamond(12,-114,2,gold);dot(13,-114,ivory);
    for(const sign of [-1,1]) {
      line(11+sign*6,-93,11-sign*5,-79,ink,3,4);
      line(12+sign*6,-93,12-sign*5,-79,cedar,2,1);
      line(12+sign*5,-93,12-sign*6,-79,gold);
      dot(12+sign*6,-94,ivory);
    }
    diamond(12,-83,5,ink);diamond(12,-83,4,amber);
    diamond(12,-83,3,shade);diamond(12,-83,1,gold);
    // Door, hardware and a pair of laced field banners.
    r(1,-33,23,28,ink);r(3,-32,19,26,oak);r(4,-31,17,25,deep);
    for(let i=0;i<5;i++) {
      const x=5+3*i;
      r(x,-29,2,23,i<3?bark:oak);
      r(x+1,-17+rnd(6),1,5,pick([cedar,oak,bark]));
      dot(x,-7-rnd(2),oak);
    }
    r(6,-28,13,12,ink);r(7,-27,11,10,cedar);glass(8,-26,9,8);
    r(6,-17,13,1,amber);
    r(4,-15,6,2,ink);r(4,-9,6,2,ink);r(16,-15,3,4,deep);
    for(const y of [-15,-9]) {dot(5,y,cedar);dot(8,y,oak);}
    r(16,-14,2,2,gold);dot(17,-14,ivory);
    for(const x of [-6,25]) {
      r(x,-29,6,14,deep);
      r(x,-28,5,12,'#962c3e');r(x,-26,2,11,'#c84338');
      r(x,-27,5,1,amber);
      diamond(x+2,-21,2,gold);diamond(x+2,-21,1,'#b83335');
      for(let i=0;i<3;i++) r(x+i,-16+i,5-i*2,1,amber);
    }
    for(const sign of [-1,1]) {
      line(11+sign*20,-22,11+sign*12,-30,ink,3,4);
      line(11+sign*20,-22,11+sign*12,-30,oak,2,1);
      post(10+sign*21,-32,26);
    }
    // Porch with a shallow shingle awning.
    r(-17,-33,57,5,ink);r(-16,-32,55,1,oak);r(-15,-32,17,1,bark);
    for(let j=0;j<10;j++) {
      const dx=Math.floor(j/2);
      r(-12-dx,-42+j,49+dx*2,1,ink);
      r(-11-dx,-42+j,47+dx*2,1,j%5===0?'#211f33':j%5===4?'#60516a':'#373552');
      for(let i=-10+(j<5?1:-3);i<36;i+=7) {
        if(j%5===0) continue;
        dot(i,-42+j,'#242238');
        r(i+1,-42+j,2+rnd(3),1,j%5===4?'#725b69':pick(slates));
      }
      if(j>0) r(35+dx,-42+j,2,1,j>4?gold:amber);
    }
    r(-11,-43,48,1,ink);r(-10,-42,45,1,oak);r(6,-42,30,1,cedar);
    r(13,-32,26,1,cedar);r(29,-32,10,1,gold);
    for(let i=-15;i<40;i+=7) {
      r(i,-31,3,4,ink);r(i+1,-31,2,2,oak);dot(i+2,-31,amber);
    }
    // A warm glass lantern hung from the porch corner.
    r(35,-29,1,5,ink);diamond(35,-24,3,ink);r(31,-25,9,2,ink);
    r(32,-24,7,8,ink);r(33,-24,5,7,'#fc7e24');
    r(34,-23,3,5,'#ffec65');r(35,-22,2,3,'#fff7c0');
    r(31,-17,9,2,ink);r(33,-16,5,1,oak);r(34,-15,3,1,ink);
    r(34,-25,5,1,cedar);dot(38,-25,gold);
    // Platform and worn front steps.
    r(-16,-7,52,7,ink);r(-15,-7,50,1,oak);r(-12,-6,47,1,shade);
    r(3,-7,18,1,gold);r(8,-6,7,1,cedar);
    for(let i=0;i<3;i++) {
      const y=-6+2*i;
      r(-1-i*2,y,27+4*i,2,ink);
      r(-i*2,y,25+4*i,1,bark);
      r(1-i,y,20+2*i,1,oak);
      r(4+i,y,8+rnd(9),1,i===0?amber:cedar);
      dot(7+rnd(8),y,i===2?oak:gold);
    }
    // Cut firewood leant against the far wall.
    function log(x,y) {
      r(x-6,y-1,7,4,ink);r(x-6,y,6,1,bark);r(x-5,y-1,5,1,oak);
      r(x-2,y-2,5,5,ink);r(x-1,y-2,3,4,oak);r(x-2,y-1,5,2,oak);
      r(x-1,y-2,3,1,cedar);dot(x+1,y-2,amber);dot(x,y-1,bark);
    }
    for(let row=0;row<3;row++) for(let j=3-row;j>=0;j--) log(-55+6*j+3*row,-3-5*row);
    // Bound cooperage and a small provision box.
    function barrel(x,y) {
      r(x-7,y-15,15,14,ink);r(x-6,y-17,13,17,ink);
      r(x-6,y-14,13,11,shade);r(x-5,y-16,11,14,bark);
      r(x+2,y-15,3,13,oak);r(x+4,y-14,1,11,cedar);
      for(let dx=-4;dx<=3;dx+=3) r(x+dx,y-14,1,12,shade);
      for(const v of [-13,-6]) {
        r(x-6,y+v,13,3,ink);r(x-6,y+v,13,2,'#393347');r(x-3,y+v,9,1,'#746074');
        r(x+3,y+v,3,1,'#de965f');dot(x+1,y+v+1,'#544057');
      }
      r(x-5,y-16,11,1,oak);r(x-4,y-15,9,1,shade);r(x+1,y-16,5,1,amber);
    }
    barrel(44,0);
    r(48,-11,12,11,ink);r(49,-10,10,9,shade);
    r(49,-10,10,1,cedar);r(49,-9,1,8,bark);r(58,-9,1,8,oak);
    r(49,-2,10,1,bark);line(50,-2,57,-9,oak,2);dot(58,-10,gold);dot(57,-10,amber);
    // Trailing herbs at the sheltered end of the roof.
    const leaves=['#1e2b32','#294044','#375754','#486555','#658054','#b29249'];
    for(const [x,y,len] of [[-53,-36,13],[-47,-36,7],[-56,-36,4],[-50,-38,9],[-43,-36,3],
      [-27,-33,9],[-23,-32,6],[-12,-32,8],[-7,-32,3],[-10,-33,5]]) {
      for(let j=len;j>=0;j--) {
        const dx=x+rnd(3)-1,dy=y+j;
        r(dx-1,dy,2,2,leaves[rnd(2)]);
        r(dx,dy,rnd(2)+1,1,leaves[rnd(j<3?4:3)+1]);
        if(j<3&&rnd(3)===0) dot(dx+1,dy-1,leaves[5]);
      }
    }
    return art;
  }

  function banner(frame) {
    const cloth=document.createElement('canvas');
    cloth.width=32;
    cloth.height=24;
    const ctx=cloth.getContext('2d');
    // Ripples travel along the weave from the fastened edge to the two tails.
    const t=frame*Math.PI/16, drift=Math.sin(t*.5)*1.1+.7;
    const crest=11+Math.round((Math.sin(12*.29-t)*1.65+drift)*.8);
    for(let i=0;i<32;i++) {
      const wave=Math.sin(i*.29-t);
      const ox=31-i;
      const oy=5+Math.round((wave*1.65+drift)*Math.min(1,i/15));
      const light=Math.cos(i*.29-t);
      const c=light<-.35?'#a6263e':light>.3?'#eb4236':'#d52e32';
      const notch=Math.max(0,i-23);
      function band(y,h,color) {ctx.fillStyle=color;ctx.fillRect(ox,oy+y,1,h);}
      const inset=Math.round(notch*.55);
      band(0,7-inset,c);
      band(7+inset,6-inset,c);
      band(13,1,'#671f37');
      if(inset) band(6-inset,1,'#812039');
      band(0,1,light>0?gold:amber);band(12,1,light>0?amber:'#f06037');
      if(Math.abs(i-12)<=4) {
        let d=4-Math.abs(i-12);
        const center=crest-oy;
        band(center-d,1+2*d,light>0?ivory:gold);
        if(d>1) band(center-d+2,2*d-3,c);
      }
    }
    return cloth;
  }

  window.drawLodge=function(ctx,x,groundY,timeSeconds,night01) {
    if(!lodge) lodge=paint();
    x=Math.round(x);
    groundY=Math.round(groundY);
    ctx.drawImage(lodge,x-64,groundY-121);
    // One 3.2 second cycle at 20 fps. Cached frames cost two blits per lodge.
    const frame=Math.floor(timeSeconds*20)&63;
    if(!banners[frame]) banners[frame]=banner(frame);
    ctx.drawImage(banners[frame],x-21,groundY-115);
  };
})();
