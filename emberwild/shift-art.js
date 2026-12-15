'use strict';
// The last shift. Place each prop in the same coordinates as its interaction.
// Red cloth is a household signal. Gold marks the next working machine.
const shiftArt=(()=>{
  const calm=(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  const shadow='#171326',iron='#39344b',brass='#c27a3e',gold='#ffcb63',ivory='#fff4be',
    mint='#8effe0',red='#d83b40',rust='#734035';
  function rivet(z,x,y){
    rect(z,shadow,x-2,y-2,5,5);rect(z,brass,x-1,y-1,3,3);rect(z,ivory,x-1,y-1,2)
  }
  function bar(z,x,y,u,v,p=brass){
    line(z,shadow,x,y,u,v,5);line(z,p,x,y,u,v,3);line(z,gold,x,y-1,u,v-1)
  }
  function ribbon(z,x,y,t){
    for(let j=0;j<29;j++){
      const u=j/28,h=round(2*u+3*u*sin(.34*j-3*t)+u*sin(j*.45+t*2));
      const edge=y+h,dy=j>22?Math.max(0,4-abs(25-j)*2):0;
      rect(z,shadow,x-j,edge-2,1,12-dy);rect(z,j%12<6?'#ff3441':'#cf1737',x-j,edge,1,8-dy);
      rect(z,'#ff976d',x-j,edge);rect(z,'#9b1432',x-j,edge+7-dy);
      if(j===6||j===10)rect(z,ivory,x-j,edge+2,1,4)
    }
  }
  function neighbour(z,x,y,t,small,hood){
    const u=small?14:19,stride=round(2*sin(t*12));
    for(const d of [-1,1])rect(z,shadow,x+d*stride-1,y-4,3,4);
    poly(z,shadow,[x-4,y-u+4,x+4,y-u+4,x+6,y-3,x-7,y-3]);
    poly(z,hood,[x-3,y-u+4,x+2,y-u+4,x+4,y-5,x-5,y-5]);
    oval(z,shadow,x,y-u,5,5);oval(z,hood,x,y-u,4,4);
    rect(z,'#f5b779',x+1,y-u,4,4);rect(z,shadow,x+3,y-u+1);
    rect(z,'#ffc077',x-3,y-u+4,7,2);rect(z,'#e35a3b',x-7,y-u+5,5,2);
    if(!small){rect(z,gold,x+6,y-11,3,5);glow(z,x+7,y-9,10,'#ffa640',.75)}
  }
  function waylamp(z,p,t,d,f,g,rise){
    const lit=!!(f.lit&1<<(p.lamp-1)),age=lit?d.age-f.lampTime[p.lamp-1]:0;
    const k=calm.matches?1:smooth(0,.36,age);
    const cycle=.72+.18*sin(3*t+p.x)+.06*sin(17*t);
    if(lit&&!calm.matches&&age<3.4){
      const progress=smooth(.1,3.4,age);
      z.save();z.globalAlpha=smooth(0,.34,age)*(1-smooth(.76,1,progress));
      const x=-52+132*progress;
      const offset=u=>typeof terrain==='undefined'?0:rise-round(terrain.at(g,p.x+u));
      neighbour(z,x,offset(x)-1,t,false,'#497c8b');neighbour(z,x-12,offset(x-12)-2,t+1,true,'#bb4844');
      z.restore()
    }
    oval(z,'#07091899',0,-2,15,3);
    rect(z,shadow,-5,-11,12,11);rect(z,iron,-4,-9,9,8);rect(z,brass,-5,-10,11,2);
    rect(z,shadow,-3,-68,7,62);rect(z,'#784238',-2,-64,5,54);
    rect(z,'#ca8246',-2,-65,1,55);rect(z,'#442a33',1,-59,1,46);
    bar(z,0,-43,13,-56,rust);bar(z,-7,-57,19,-57,rust);rivet(z,0,-56);
    for(const y of [-63,-33,-17]){rect(z,shadow,-4,y-1,9,5);rect(z,brass,-3,y,7,2);rect(z,gold,-3,y,4)}
    ribbon(z,0,-48,t);
    for(let i=0;i<3;i++){
      const u=-8+8*i;
      rect(z,shadow,u-3,-68,7,7);rect(z,p.lamp===i+1?gold:rust,u-1,-66,3,3)
    }
    rect(z,shadow,13,-56,2,8);
    poly(z,shadow,[5,-44,14,-51,22,-44,20,-30,14,-27,7,-30]);
    rect(z,brass,8,-45,12,14);rect(z,'#30213b',9,-43,10,11);
    rect(z,ivory,8,-45,12);rect(z,gold,8,-31,12);
    if(lit){
      glow(z,13,-36,49,'#ff8021',k*cycle,56);
      rect(z,'#f4771d',9,-43,10,11);rect(z,gold,10,-42,7,10);rect(z,ivory,11,-40,4,7);
      for(let j=0;j<7;j++){
        const u=(t*.38+j/7)%1;
        rect(z,ivory,14+9*sin(j+4*u),-43-u*27,1,j%2+1)
      }
      glow(z,10,-2,33,'#ffa137',.36,8)
    }else{
      glow(z,14,-37,18,'#f3473f',.4);speck(z,14,-37,2,ivory);
      const y=-80+round(2*sin(3*t));
      glow(z,0,y,15,'#ff5330',.52);
      for(let i=-4;i<=4;i++)rect(z,shadow,i-1,y-abs(i)-1,3,5);
      for(let i=-4;i<=4;i++)rect(z,ivory,i,y-abs(i),1,2)
    }
    rect(z,'#61373b',16,-43,1,11);rect(z,shadow,13,-30,3,5);rect(z,gold,14,-28,1,4)
  }
  // The bellmaker sits sewing a small coat in the dry room. Once the
  // keeper chooses a blessing the needle rests, and he lifts his lantern.
  function maker(z,x,t,boon){
    const bob=round(.7*sin(2*t)),hand=boon?-25:-15-round(4*(.5+.5*sin(5*t)));
    z.save();z.translate(58-x,218);
    oval(z,'#050a1cb0',0,0,19,3);
    for(const i of [-5,6])rect(z,rust,i,-10,3,10);
    rect(z,shadow,-10,-13,23,5);rect(z,brass,-9,-12,21,2);
    for(const i of [-12,-6]){
      rect(z,shadow,i,-11,5,11);rect(z,'#815048',i+1,-9,3,6);
      rect(z,shadow,i-3,-3,7,3);rect(z,brass,i-2,-3,4)
    }
    poly(z,shadow,[-5,-27,5,-27,10,-19,10,-10,-11,-9,-9,-20]);
    poly(z,'#286773',[-4,-25,4,-25,8,-19,8,-12,-6,-12,-7,-19]);
    rect(z,rust,-7,-22,8,12);rect(z,gold,-6,-22,2,9);
    rect(z,red,-15,-14,18,5);rect(z,'#ff8450',-15,-14,13);
    rect(z,red,-14,-11,5,6);rect(z,gold,-14,-6,5);
    rect(z,ivory,-8,-12,1,2);
    z.save();z.translate(-3,bob);
    oval(z,shadow,0,-30,9,9);oval(z,'#aec4c5',1,-31,7,7);
    rect(z,ivory,-4,-37,8,2);rect(z,'#8a4541',-6,-32,9,7);
    rect(z,'#ffbd79',-8,-30,7,5);rect(z,shadow,-8,-32,15,3);
    rect(z,brass,-9,-33,7,5);rect(z,mint,-8,-32,4,3);
    rect(z,ivory,-8,-26,9,4);rect(z,'#bbcac7',-7,-22,5,3);rect(z,ivory,-6,-19,3,2);
    z.restore();
    line(z,shadow,4,-20,-14,hand,5);line(z,'#418188',4,-20,-14,hand,3);
    rect(z,'#ffb475',-16,hand-2,5,4);
    if(boon){
      const color=boon==='shelter'?mint:gold;
      rect(z,brass,-16,hand,1,6);rect(z,shadow,-20,hand+4,9,11);
      rect(z,color,-19,hand+6,7,7);rect(z,ivory,-17,hand+7,3,4);
      glow(z,-16,hand+9,32,color,.53)
    }else line(z,ivory,-14,hand-3,-12,-14);
    z.restore()
  }
  function machine(z,kind,c,t,ready){
    const lever=kind==='pour',done=lever?c.poured:c.cooled,color=lever?'#ffa739':mint;
    const k=done?(calm.matches?1:smooth(0,.65,lever?c.pourAge:c.coolAge)):0;
    rect(z,shadow,-19,-8,39,8);rect(z,iron,-18,-7,37,5);rect(z,brass,-18,-7,37);
    for(const d of [-1,1]){
      bar(z,13*d,-7,6*d,-28,iron);rivet(z,14*d,-4)
    }
    if(ready||done)glow(z,0,-26,37,color,done?.31:.44+.17*sin(t*4));
    if(lever){
      const x=round(lerp(-15,15,k)),y=-37-round(4*sin(PI*k));
      bar(z,0,-14,x,y,iron);
      rect(z,shadow,x-6,y-4,13,9);rect(z,red,x-5,y-3,11,7);rect(z,'#ffc284',x-4,y-3,8,2);
      oval(z,shadow,0,-14,9,8);oval(z,brass,0,-14,7,6);rivet(z,0,-14)
    }else{
      for(let i=0;i<8;i++){
        const a=i*PI/4+k*PI,b=a+PI/4;
        const x=round(15*cos(a)),y=-22+round(15*sin(a));
        line(z,iron,0,-22,x,y,3);line(z,'#67b1b5',0,-22,x,y);
        bar(z,x,y,round(15*cos(b)),-22+round(15*sin(b)),'#449da1');rivet(z,x,y)
      }
      oval(z,shadow,0,-22,5,5);oval(z,brass,0,-22,3,3);rect(z,ivory,-2,-24,3)
    }
    if(done||ready){
      const y=-55+round(2*sin(t*3));
      for(let i=-3;i<=3;i++)rect(z,done?mint:gold,-3+abs(i),y+i,7-2*abs(i));
      rect(z,ivory,0,y-2,1,3)
    }
  }
  function freight(z,x,c,t){
    // A shallow ore cart, its cable leading from the bell to the far stairs.
    rect(z,shadow,120-x,-4,761,4);rect(z,c.rung?gold:brass,120-x,-4,761);
    const a=round(c.cart??120)-x;
    for(const dir of [-1,1]){
      oval(z,shadow,a+dir*16,-4,5,5);oval(z,brass,a+dir*16,-4,4,4);rivet(z,a+dir*16,-4)
    }
    rect(z,shadow,a-27,-12,55,9);rect(z,iron,a-26,-11,53,6);
    rect(z,c.rung?gold:brass,a-26,-11,53,2);
    for(const dx of [-22,-9,9,22])rect(z,brass,a+dx,-9,2,4);
    bar(z,a+23,-10,a+23,-23);rect(z,shadow,a+17,-28,12,9);
    rect(z,c.rung?mint:rust,a+19,-26,8,5);
    if(c.rung){
      glow(z,a+22,-24,16,mint,.48);
      if(!c.trip&&!c.cart)for(let i=0;i<3;i++)for(let j=-3;j<=3;j++)rect(z,mint,a+31+i*7-abs(j)+round(2*sin(t*4)),-24+j,2)
    }
  }
  function draw(z,cam,w,t,g,sites){
    const d=g.drop,b=d.raid.town.foundry,c=b.cast,x=round(cam);
    if(calm.matches)t=0;
    if(d.raid.town.lane==='vault')maker(z,x,t,b.boon);
    if(d.raid.town.lane==='forge'){
      z.save();z.translate(0,218);freight(z,x,c,t);z.restore()
    }
    for(const p of sites){
      if(abs(p.x-x)>w*.5+94)continue;
      if(!['waylamp','pour','cool','peal'].includes(p.kind))continue;
      const rise=!p.y&&typeof terrain!=='undefined'?round(terrain.at(g,p.x)):0;
      z.save();z.translate(round(p.x-x),218-round(p.y||0)-rise);
      if(p.kind==='waylamp')waylamp(z,p,t,d,b,g,rise);
      if(p.kind==='pour'||p.kind==='cool')machine(z,p.kind,c,t,!p.locked);
      if(p.kind==='peal'){
        const dx=calm.matches?0:round(29*sin(14*c.ringAge)*Math.exp(-1.8*c.ringAge));
        const y=-20-round(dx*dx/80);
        bar(z,0,-50,dx,y,iron);oval(z,shadow,dx,y,9,10);oval(z,brass,dx,y,7,8);
        if(c.cooled){glow(z,dx,y,33,mint,.45+.18*sin(4*t));speck(z,dx,y,4,ivory)}
        rect(z,c.cooled?mint:gold,dx-4,y-6,6,2)
      }
      z.restore()
    }
  }
  return {draw}
})();
