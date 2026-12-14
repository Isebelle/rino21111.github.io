// The permanent structure. All positions are in lodge coordinates, including
// the ladder opening. Furnishings live in a separate pass over this painting.
(()=>{
  'use strict';
  const shadow='#140e20',ink='#211426',pitch='#321e2f',nut='#4c2836',
    bark='#703842',oak='#94493f',cedar='#bf6342',copper='#e38a49',
    brass='#ffc563',gleam='#fff2b4',iron='#453549',steel='#896373';
  const sides=[-1,1];
  let shell;

  function gem(c,x,y,w,h,color){
    poly(c,color,[x-w,y,x,y-h,x+w,y,x,y+h+1])
  }
  function stud(c,x,y){
    rect(c,shadow,x-1,y-1,3,3);rect(c,cedar,x-1,y-1,2,2);rect(c,brass,x,y-1)
  }
  function build(){
    const c=sheet(531,304),r=randomSeed(30771);
    c.translate(25,68);
    const b=(x,y,w,h,color)=>rect(c,color,x,y,w,h);
    const d=(x,y,w,h,color)=>gem(c,x,y,w,h,color);
    const pick=list=>list[floor(r(0,list.length))];
    function plank(x,y,w,h){
      const shade=pick(['#3a2030','#452333','#492838','#402030','#4d2835']);
      b(x,y,w,h,ink);b(x+1,y+1,w-1,h-2,shade);
      b(x+1,y+1,w-1,1,pick(['#62303b','#68373e','#754042']));
      b(x+1,y+2,1,h-3,bark);
      for(let i=0;i<w/6;i++){
        const u=floor(r(2,w-2)),v=floor(r(2,h-2));
        b(x+u,y+v,Math.min(w-u,r(2,15)),1,pick(['#572c3b','#351d2e','#3a202d']));
      }
      if(w>32&&r()<.58){
        let u=round(r(x+9,x+w-10));
        b(u-4,y+4,9,1,'#311929');b(u-2,y+3,4,3,'#351927');b(u-2,y+5,4,1,'#63323d')
      }
      if(w>9)b(x+4,y+3,2,2,pitch)
    }
    function brace(x,y,s){
      // Quarter-arch corbel with an inset copper fillet.
      for(let i=0;i<33;i++){
        const h=round(34-Math.sqrt(32**2-(32-i)**2));
        let u=x+i*s;
        b(u,y,1,h+3,ink);b(u,y,1,h,nut);
        b(u,y+h-2,1,2,bark);b(u,y+h,1,1,oak)
      }
      line(c,ink,x+s*2,y+23,x+s*23,y+2,3);
      line(c,oak,x+s*2,y+23,x+s*23,y+2);
      d(x+6*s,y+6,4,4,ink);d(x+6*s,y+6,2,2,oak)
    }
    function wall(y,foot,columns){
      b(0,y,481,foot-y,shadow);
      for(let v=y;v<foot-7;v+=8){
        for(let x=4;x<476;){
          let w=Math.min(473-x,floor(r(47,90)));
          if(x+w>451)w=476-x;
          plank(x,v,w,8);x+=w
        }
      }
      for(let x of columns){
        let h=foot-y;
        b(x-6,y,14,h,ink);b(x-4,y,9,h,nut);
        b(x-4,y,1,h,oak);b(x-3,y,2,h,bark);b(x+3,y,1,h,pitch);
        for(let i=0;i<18;i++)b(x+r(-3,4),y+r(2,h-9),1,r(2,7),r()<.5?pitch:bark);
        for(let s of sides)if(x+s*32>0&&x+s*32<480)brace(x+s*4,y,s);
        for(let v of [y+6,y+28,foot-15]){
          b(x-5,v,11,5,shadow);b(x-5,v+1,11,3,iron);
          b(x-4,v+1,8,1,'#644251');b(x-2,v+2,1,1,cedar)
        }
      }
      b(6,y,469,foot-y,vertical(c,y,foot,[[0,'#09081be0'],[.32,'#130d2350'],[.7,'#1c0b1b15'],[1,'#0e0719b8']]));
      b(6,foot-11,469,7,ink);b(6,foot-10,469,1,bark);b(6,foot-9,469,5,nut);
      b(6,foot-5,469,5,pitch);
      for(let i=7;i<474;i+=22){
        b(i,foot-5,Math.min(21,475-i),2,'#61323e');b(i+4,foot-5,Math.min(r(5,16),471-i),1,oak);
        if(i+9<475)b(i+9,foot-3,Math.min(20,466-i),2,bark);
        const grain=r(3,14);
        if(i+11<475)b(i+11,foot-2,Math.min(grain,464-i),1,nut)
      }
    }
    wall(7,112,[5,79,151,255,310,359,401,475]);
    wall(122,224,[5,74,142,206,270,334,359,401,475]);

    function brick(x,y,w,h,col){
      b(x,y,w,h,ink);b(x+1,y+1,w-1,h-2,col);
      b(x+1,y+1,w-2,1,'#98615e');b(x+1,y+1,r(2,w-3),1,'#ba785d');
      b(x+w-2,y+2,2,h-3,'#433143');
      b(x+2,y+h-2,r(1,w*.5),1,'#463142')
    }
    function pillar(x){
      b(x-5,0,11,225,shadow);b(x-4,0,8,225,nut);
      b(x-4,0,1,222,cedar);b(x-3,0,2,222,oak);b(x+2,0,1,221,pitch);
      for(let i=0;i<65;i++)b(x+r(-3,2),r(6,212),1,r(2,9),pick([bark,oak,pitch]));
      for(let y of [10,43,93,126,158,202]){
        b(x-6,y,13,7,shadow);b(x-5,y+1,11,4,iron);b(x-5,y+1,10,1,steel);
        stud(c,x-2,y+3);stud(c,x+3,y+3)
      }
      for(let y of [103,212])brick(x-7,y,15,12,'#604257')
    }
    pillar(4);pillar(476);
    function beam(x,y,w,h){
      b(x,y,w,h,shadow);b(x,y+1,w,1,cedar);b(x,y+2,w,h-4,nut);
      b(x,y+2,w,1,oak);b(x,y+h-3,w,1,bark);
      for(let i=0;i<w/7;i++){
        let u=floor(r(0,w-2));
        b(x+u,y+r(3,h-4),Math.min(w-u,r(3,13)),1,pick([pitch,bark,oak]))
      }
      for(let u=x+10;u<x+w-2;u+=33){
        b(u-4,y,9,h,ink);b(u-3,y+1,7,h-2,iron);b(u-3,y+1,7,1,steel);
        b(u-3,y+2,1,h-4,'#685062');stud(c,u,y+floor(h/2))
      }
    }
    beam(-6,112,375,11);beam(392,112,95,11);
    b(-5,224,491,12,shadow);
    for(let y of [225,230]){
      for(let x=-4;x<485;){
        let w=floor(r(9,19));if(x+w>477)w=485-x;
        brick(x,y,w,6,pick(['#533848','#744957','#634458','#5e4458']));x+=w
      }
    }
    b(-6,224,493,2,ink);b(-5,224,491,1,cedar);

    // The light well is continuous through the floor beam.
    b(366,112,29,112,shadow);
    for(let j=0;j<14;j++)plank(366,112+8*j,28,8);
    b(366,112,29,112,vertical(c,112,224,[[0,'#100b1bfa'],[.5,'#100c1e8f'],[1,'#200d24bc']]));
    for(let y=112;y<224;y+=8){
      b(369,y,23,6,shadow);b(370,y,21,4,oak);b(371,y,19,1,copper);
      b(372,y+1,17,1,cedar);b(372,y+3,17,1,bark)
    }
    for(let x of [369,391]){
      b(x-3,94,7,130,shadow);b(x-2,94,5,129,bark);
      b(x-2,95,1,127,copper);b(x-1,95,1,127,cedar);b(x+2,95,1,127,nut);
      for(let y of [98,113,147,183,217]){
        b(x-3,y,7,5,ink);b(x-3,y+1,7,3,iron);b(x-2,y+1,5,1,steel);stud(c,x,y+2)
      }
      d(x,92,5,6,shadow);d(x,92,4,5,oak);d(x,91,3,3,brass);d(x-1,91,1,2,gleam)
    }

    // Staggered scallops of blue slate, with bands of cool sky reflection.
    const slate=['#343652','#413e5b','#383a57','#3c3856','#373352'];
    const sheen=['#685e78','#536082','#535777','#6b607e'];
    for(let j=0;j<6;j++){
      const y=-35+6*j,left=17-round(j*5.1+j*j*.41),right=480-left;
      b(left-2,y,right-left+5,9,shadow);
      for(let x=left;x<right;){
        let w=round(r(8,13));if(x+w>right-6)w=right-x;
        let tone=pick(slate),rim=pick(sheen),h=round(r(5,6));
        b(x,y,w,h,ink);b(x+1,y+1,w-1,h-2,tone);
        b(x+2,y+h-1,w-3,1,tone);b(x+2,y+h,w-3,1,rim);
        b(x+w-1,y+2,1,h-3,rim);b(x+1,y,1,3,'#252541');
        b(x+2,y+2,r(1,w-5),1,r()<.3?rim:'#30304c');
        if(r()<.28)b(x+3,y+h,r(1,3),1,'#998499');
        x+=w
      }
      for(let edge of [left,right]){b(edge-2,y,5,7,ink);b(edge-1,y,2,6,oak);b(edge-1,y,1,5,copper)}
    }
    b(15,-37,451,4,ink);b(15,-37,451,1,oak);
    for(let x=16;x<462;x+=10){b(x,-36,9,2,bark);b(x,-37,7,1,cedar);b(x,-37,2,1,copper)}
    for(let s of sides){
      for(let y=-37;y<=1;y++){
        const j=(y+37)/6,x=240+s*round(224+j*4.9+j*j*.35);
        b(x-3,y,7,1,shadow);b(x-2,y,4,1,bark);b(x+s,y,1,1,cedar);
        if((y+37)%10<3)b(x+s,y,1,1,copper)
      }
    }
    beam(-21,0,523,8);
    for(let s of sides){
      const x=240+s*255;
      line(c,shadow,x-2,2,x-2+s*7,-7,5);
      line(c,cedar,x-1,2,x-1+s*7,-7,2);line(c,brass,x,1,x+s*7,-7);
      for(let k=0;k<3;k++)b(240+s*(252-k*5)-1,8,4,3+k*2,ink)
    }
    function gable(x,peak,w,main){
      // Alternating bargeboards frame the stamped sunstone.
      const h=6-peak,center=main?-18:-13,rad=main?13:8;
      for(let i=0;i<h;i++){
        let u=i/h,j=round(w*(.71*u+.29*u*u));
        b(x-j,peak+i,2*j+1,1,ink);
        if(j>5)b(x-j+4,peak+i,2*j-7,1,i%5===0?pitch:nut);
      }
      for(let s of sides){
        for(let k of [1,2,3]){
          let dx=round(w*k*.23)*s,y=peak+round(h*(.1+.232*k));
          b(x+dx-2,y,5,6-y,shadow);b(x+dx-1,y,2,6-y,bark)
        }
        line(c,pitch,x-1,center,x+s*round(.67*w),4,4);
        line(c,oak,x,center,x+s*round(.67*w),4);
        for(let i=0;i<h;i++){
          const v=i/h,u=x+s*round(w*(.71*v+.29*v*v)),y=peak+i;
          b(u-5,y,11,2,shadow);b(u-3,y,7,1,bark);
          b(u-1,y,4,1,s>0?cedar:oak);b(u+s*2,y,2,1,s>0?brass:copper);
          if(i%13===8){b(u-4,y,9,2,iron);b(u-1,y,3,1,copper)}
        }
        const u=x+s*w;
        line(c,shadow,u-2,4,u+7*s-2,-5,6);line(c,oak,u-1,4,u+7*s-1,-5,3);
        line(c,brass,u,4,u+7*s,-5);d(u+7*s,-5,2,3,copper);
        for(let j=-2;j<=2;j++)line(c,abs(j)===2?shadow:j<0?cedar:oak,x+s*7+j,peak-5,x-s*6+j,peak+9)
      }
      b(x-3,peak,7,7-peak,ink);b(x-1,peak,3,7-peak,oak);
      b(x-1,peak,1,7-peak,copper);
      for(let j=0;j<5;j++)d(x,center,rad-j*2,rad+2-j*2,[shadow,cedar,brass,ink,'#af4437'][j]);
      d(x,center,main?4:2,main?6:3,brass);d(x,center,main?2:1,main?4:2,gleam);
      glow(c,x,center,rad+7,'#ff7320',.72);
      d(x,peak+1,5,6,shadow);d(x,peak+1,4,4,cedar);d(x,peak+1,2,2,brass)
    }
    gable(46,-42,48,false);gable(434,-42,48,false);
    b(238,-65,5,19,ink);b(240,-65,2,14,copper);
    d(240,-65,3,3,ink);d(240,-65,2,2,brass);
    gable(240,-52,67,true);

    // The chimney flares at the foot where it meets the flashing.
    b(97,-49,21,35,shadow);
    for(let j=0;j<6;j++){
      let split=j%2?7:12;
      brick(98,-48+j*5,split,6,'#4b3547');brick(98+split,-48+j*5,19-split,6,'#704859')
    }
    for(let y of [-50,-20]){
      b(94,y,27,6,shadow);b(95,y+1,25,3,'#66495c');b(95,y+1,25,1,'#9a6667');b(111,y+1,9,1,copper)
    }
    // Hanging porch lights at either end of the longhouse.
    for(let s of sides){
      let x=240+s*255;
      line(c,shadow,x-1,119,x-14*s-1,137,3);line(c,oak,x,119,x-14*s,137);
      b(x-1,116,3,21,shadow);b(x,118,1,16,cedar);
      for(let j=116;j<135;j+=5)b(x-1,j,3,2,iron);
      const u=s<0?x-7:x-12;
      b(u,114,20,5,shadow);b(u+1,114,18,2,oak);b(u+1,114,18,1,copper);
      d(x,140,8,8,shadow);d(x,140,6,6,oak);
      b(x-6,139,13,14,shadow);b(x-4,140,9,12,cedar);
      b(x-3,141,7,10,'#ff942c');b(x-2,141,5,10,brass);b(x-1,142,3,8,gleam);
      for(let y of [138,152]){b(x-7,y,15,3,shadow);b(x-5,y+1,11,1,cedar)}
      b(x-5,145,11,1,oak);d(x,156,3,3,ink);d(x,156,1,2,copper)
    }
    const leaves=['#19232d','#273637','#315046','#446548','#809254','#b6a65c'];
    for(let [x,y,w,h] of [[3,-4,18,44],[67,-3,15,17],[153,-8,14,18],[300,-1,15,23],[397,-5,13,16],[478,-6,17,54],[1,109,11,35],[476,110,10,21],[107,-19,13,8]]){
      for(let i=-w;i<w;i+=3){
        let len=(1-abs(i/w))*(r()<.33?r(.6,1)*h:r(.13,.52)*h);
        for(let j=0;j<len;j++){
          let u=x+i+round(sin(j*.35)*2),v=y+j;
          b(u,v,1,2,leaves[1]);
          if(j%3)continue;
          let k=j<6?round(r(3,5)):round(r(2,4)),q=r()<.5?-1:1;
          b(u+q*2-1,v,4,4,leaves[0]);b(u+q*2-1,v,3,3,leaves[k-1]);b(u+q*2-1,v,3,1,leaves[k]);
          if(r()<.055)b(u+q*3,v+2,2,2,pick([copper,'#cc3750']))
        }
      }
    }
    return c.canvas
  }

  function pennant(c,t){
    for(let i=1;i<=32;i++){
      const u=i/32,wave=sin(i*.29-t*4),y=-63+round((wave*2+.8*sin(t*2))*u);
      const notch=Math.max(0,floor((i-22)/2)),x=241+i;
      const col=cos(i*.29-t*4)>.1?'#df3936':'#a02737';
      rect(c,col,x,y,1,6-notch);rect(c,col,x,y+5+notch,1,6-notch);
      rect(c,brass,x,y);rect(c,copper,x,y+10);
      if(abs(i-11)<5){
        let h=4-abs(i-11);
        rect(c,gleam,x,y+5-h,1,2*h+1);
        if(h>1)rect(c,col,x,y+7-h,1,2*h-3)
      }
    }
  }
  // The three keepsakes hang above the ladder. Only a new combination
  // of defeated bosses needs a new painting, even on repeat victories.
  const stones=['#8dfc94','#7ceaff','#ff9e32'];
  let honors=0,display;
  function keepsakes(c,t,kills){
    const earned=(kills[0]>0?1:0)|(kills[1]>0?2:0)|(kills[2]>0?4:0);
    if(!earned)return;
    if(earned!==honors){
      const z=sheet(35,82);
      z.translate(17,0);
      const mark=(x,y,r,color)=>gem(z,x,y,r,r,color);
      const count=(earned&1)+((earned>>1)&1)+(earned>>2);
      const tip=26+(count-1)*24;
      for(let x=-12;x<=12;x++){
        const h=tip-round(abs(x)*.63);
        rect(z,shadow,x,4,1,h+1);
        rect(z,abs(x)>10?bark:abs(x)===10?oak:abs(x)===9?copper:x<0?'#274047':'#1a303b',x,5,1,h-1);
        rect(z,brass,x,h+3);
        if(x%4===0)rect(z,copper,x,h+5,1,3)
      }
      rect(z,shadow,-15,2,31,5);rect(z,oak,-15,3,31,3);rect(z,copper,-15,3,30);
      for(const s of sides){mark(s*15,4,2,copper);rect(z,gleam,s*15,3)}
      let y=17;
      for(let i=0;i<3;i++){
        if(!(earned&(1<<i)))continue;
        const hue=stones[i];
        oval(z,shadow,0,y,8);oval(z,oak,0,y,7);oval(z,pitch,0,y,6);
        for(const s of sides){
          if(i===0){
            // Briarheart's forked golden boughs.
            line(z,copper,s*2,y+4,s*7,y,2);line(z,brass,s*2,y+4,s*7,y);
            line(z,brass,s*7,y,s*7,y-5);line(z,copper,s*7,y-2,s*9,y-6);
            line(z,brass,s*7,y-4,s*4,y-7);rect(z,hue,s*9-1,y-7,3,2);
            rect(z,gleam,s*4,y-7)
          }else if(i===1){
            // The Oracle's silver frost rays.
            for(const d of sides){
              line(z,'#73abbf',0,y,s*7,y+d*6);
              line(z,hue,s*5,y+d*4,s*5,y+d*7);
              rect(z,gleam,s*7,y+d*6)
            }
            line(z,hue,0,y,0,y+s*9);line(z,hue,0,y,s*9,y)
          }else{
            // Sol's crown with a hollow ruby between the tines.
            poly(z,copper,[0,y+4,s*6,y+4,s*9,y-6,s*4,y-2,0,y-8]);
            line(z,brass,s*9,y-6,s*6,y+3);
            line(z,brass,s*4,y-2,0,y-8);
            mark(s*9,y-6,1,gleam);rect(z,brass,-6,y+4,13)
          }
        }
        gem(z,0,y,4,6,i===2?'#921a33':shadow);
        gem(z,0,y,3,5,hue);gem(z,0,y,2,3,i===2?'#e73622':i===1?'#2872cc':'#198b73');
        rect(z,gleam,-1,y-2,2,2);rect(z,gleam,0,y+2);
        y+=24
      }
      honors=earned;display=z.canvas
    }
    c.drawImage(display,-17+lodgePlan.ladder,8);
    let y=25;
    for(let i=0;i<3;i++)if(earned&(1<<i)){
      glow(c,lodgePlan.ladder,y,16,stones[i],.22+.08*sin(t*2+i*2.3));
      y+=24
    }
  }
  function draw(c,t,n=0,kills=null){
    if(!shell)shell=build();
    c.save();
    c.drawImage(shell,-25,-68);
    for(let i=0;i<8;i++){
      let u=(t*.35+i/8)%1;
      c.globalAlpha=.29*(1-u);
      oval(c,'#e3cccc',107+u*(15+sin(t*1.7+u*6)*5),-50-17*u,3+4*u,2)
    }
    c.globalAlpha=1;pennant(c,t);
    if(n>0){
      c.globalAlpha=.17*n;
      rect(c,'#17113a',8,8,465,104);rect(c,'#17113a',8,123,465,100);
      c.globalAlpha=1;
      glow(c,240,-18,49,'#ff701e',n*.29)
    }
    if(kills)keepsakes(c,t,kills);
    for(let s of sides){
      let x=240+255*s,p=.87+.08*sin(7*t+s)+.05*sin(13*t);
      glow(c,x,146,36,'#f66415',p*(.62+.18*n),52);
      glow(c,x,146,17,'#ffb534',p*.8,20)
    }
    glow(c,380,110,26,'#ff9926',.22,12);
    glow(c,380,222,32,'#ff8d24',.26,9);
    c.restore()
  }
  function front(c,t,n=0){
    for(let x of [369,391]){
      glow(c,x,91,10,'#ff9626',.38+.05*sin(t*2)+.08*n);
      rect(c,gleam,x-1,90,2,2)
    }
  }
  window.homestead={draw,front}
})();
