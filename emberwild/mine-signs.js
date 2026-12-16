'use strict';
// Iron in the workings, berries in the west, and the two halves of the
// broken grate. The high contrast facets vanish when a seam is exhausted.
const mineSigns=(()=>{
  const dark='#17162a',rock='#383146',rust='#954733',copper='#df7b46',cream='#fff2c1',steel='#c3dce4';
  // A dark cleft stays visible after leaving the mine or reloading. Its
  // bright edge is strongest just after contact and fades to copper.
  const cracks=[[-2,-24,2,-18],[2,-18,-5,-12],[-5,-12,3,-9],[3,-9,-1,-3],[-3,-13,-11,-14],[2,-10,10,-13]];
  function fracture(c,age){
    const hot=age<.16&&!globalThis.gameAccess?.soft;
    for(const [x,y,u,v] of cracks)line(c,dark,x-1,y,u-1,v,3);
    for(const [x,y,u,v] of cracks)line(c,hot?cream:copper,x,y,u,v);
    glow(c,-1,-11,13,'#ffc766',hot?.7:.24)
  }
  // Chips scatter on contact. The loose piece bounces on the local slope
  // then follows the keeper, like the twig dropped by a fallen branch.
  function chips(c,cam,g){
    const {x,dir,age,split}=g.chip,calm=globalThis.gameAccess?.motion?.matches;
    if(age<.57&&!calm){
      for(let i=0;i<(split?11:6);i++){
        const k=age/(.33+i%5*.06);
        if(k>=1)continue;
        const d=dir*(sin(i*5.4)*6+k*(5+sin(i*7.7)*30));
        const y=218-mine.at(x+d)-(13+i%6)*(1-k)-(32+14*(i%4))*k*(1-k);
        const edge=k<.77?2:1;
        rect(c,dark,x+d-cam-2,y-2,edge+2,edge+1);
        rect(c,i%3?steel:copper,x+d-cam-1,y-2,edge,edge)
      }
    }
    if(!split)return;
    const t=calm?.72:age,pull=smooth(.89,1.2,t);
    const u=x+dir*29*(1-(1-clamp(t/.64))**2);
    const hop=t<.42?1-((t-.18)/.24)**2:t<.64?.2*(1-((t-.53)/.11)**2):0;
    const y=lerp(214-mine.at(u)-37*hop,199-mine.at(g.x)-g.lift,pull)-sin(PI*pull)*9;
    c.save();c.translate(round(lerp(u,g.x,pull)-cam),round(y));
    c.globalAlpha*=1-smooth(1.06,1.2,age);
    glow(c,0,0,12,'#8ee9ff',.42);
    poly(c,dark,[-7,1,-3,-5,3,-5,7,0,5,4,-5,4]);
    poly(c,'#626578',[-5,1,-2,-4,2,-4,5,0,4,3,-4,3]);
    poly(c,steel,[-5,1,-2,-4,2,-4,0,0]);
    line(c,copper,-1,2,3,-2);rect(c,cream,-2,-4,3,1);rect(c,cream,2,-2,2,2);
    c.restore()
  }
  function seams(c,cam,w,t,g,hidden){
    const q=g.campaign.mine;
    for(let i=0;i<mine.stones.length;i++){
      const x=mine.stones[i];
      if(abs(x-cam)>w/2+42)continue;
      c.save();c.translate(round(x-cam),218-round(mine.at(x)));
      c.scale(i===1?-1:1,1);
      oval(c,dark,0,-1,24,3);
      // Scattered tailings remain under both full and exhausted seams.
      for(let j=-23;j<=22;j+=4){
        const h=2+abs(j)%4;
        rect(c,dark,j,-h,5,h);rect(c,rock,j+1,-h,3,h-1);
        rect(c,j%3?rust:'#837782',j+1,-h,3)
      }
      if(!q.ore[i]){
        glow(c,0,-11,29,'#ff8e54',.23);
        poly(c,dark,[-17,-2,-16,-14,-10,-18,-6,-23,4,-25,11,-20,12,-15,18,-12,19,-3]);
        poly(c,rock,[-15,-4,-15,-13,-8,-17,-5,-22,4,-23,10,-19,10,-14,16,-11,17,-4]);
        poly(c,'#68616b',[-14,-13,-8,-16,-5,-22,4,-23,9,-19,0,-16,-4,-10]);
        for(const [a,b,h] of [[-11,-12,8],[2,-20,14],[11,-11,7]]){
          poly(c,rust,[a-5,b+5,a,b-2,a+5,b,a+2,b+h,a-5,b+h]);
          line(c,copper,a-4,b+4,a,b,3);line(c,steel,a-3,b+4,a,b,2);
          line(c,'#787d89',a+1,b+3,a-2,b+h,2);rect(c,cream,a,b,3,2);
          rect(c,dark,a+3,b+4,2,3);rect(c,copper,a+2,b+6,2)
        }
        rect(c,copper,-4,-15,4);rect(c,cream,-8,-18,2);rect(c,copper,8,-13,2,3);
        if(g.campaign.town?.rockHits[i])fracture(c,g.chip?.x===x?g.chip.age:Infinity);
        if(!hidden&&(g.campaign.town?g.campaign.stage===1:mine.repairing(g)&&q.iron<2))firstLight.beacon(c,0,-38,t);
        if(sin(t*2+i*4)>.68)speck(c,3,-19,1,cream)
      }
      c.restore()
    }
    if(g.chip)chips(c,cam,g)
  }
  function fruit(c,cam,w,t,g){
    if(g.grove)return;
    for(let i=0;i<mine.berries.length;i++){
      const at=mine.berries[i];
      if(abs(at-cam)>w/2+28)continue;
      c.save();c.translate(round(at-cam),218-round(woodland.at(at)));
      oval(c,'#102435',0,-3,15,4);
      for(let k=-2;k<=2;k++){
        const y=-13+abs(k)*3,x=k*6;
        line(c,dark,0,-1,x,y,2);
        oval(c,'#173c3a',x,y,6,6);oval(c,'#378150',x,y-2,5,3);
        rect(c,'#93bd5a',x-3,y-5,4);
        if(!g.campaign.mine.fruit[i]){
          oval(c,'#651935',x,y,3,3);rect(c,'#ef4445',x-2,y-2,4,3);
          rect(c,'#ffe19a',x-1,y-2);
          if(!k)glow(c,x,y-4,17,'#ff9950',.19+.04*sin(t*3))
        }
      }
      c.restore()
    }
  }
  function grate(c,cam,t,g){
    const fixed=g.campaign.mine.mended;
    c.save();c.translate(135-round(cam),202);
    for(let i=-2;i<=2;i++){
      const x=i*3,y=fixed?0:i>0?4:i===0?3:0;
      if(!fixed&&!i)continue;
      rect(c,dark,x-1,y-7,3,13);
      rect(c,fixed?'#777f85':rust,x,y-6,1,9);
      rect(c,fixed?steel:copper,x,y-5,1,3)
    }
    for(let s of [-1,1]){
      const y=s>0&&!fixed?4:0;
      line(c,dark,s*8-1,y-1,-1,y-1,3);
      line(c,fixed?'#96a6a8':rust,s*8,y,0,y);
      rect(c,copper,s*6,y)
    }
    if(!fixed){
      const k=(t*1.4)%1;
      rect(c,'#ffca53',1,-3+round(16*k),2,2)
    }else if(g.mendedAge<1.7){
      const k=g.mendedAge/1.7;
      glow(c,0,-5,26+28*k,'#ffbc62',.78*(1-k));
      for(let j=-5;j<=5;j++)rect(c,cream,round(j*6*k),-round((55-abs(j*6))*k*(2-k)),2)
    }
    c.restore()
  }
  return {seams,fruit,grate}
})();
