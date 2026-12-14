'use strict';
// One fixed camera for the entire house. The mirror editor is a detail view
// of this same loft. Nothing in the transform depends on the keeper's pose.
const lodgeCamera=(()=>{
  let view,pond;
  function layout(canvas,mirror){
    const editor=!!mirror;
    const width=canvas.clientWidth||innerWidth,height=canvas.clientHeight||innerHeight;
    if(view&&width===view.width&&height===view.height&&view.mx===mirror?.x&&view.my===mirror?.y)return view;
    const aspect=width/height,stacked=innerWidth<=innerHeight;
    const h=editor?110:Math.max(354,round(532/aspect)),w=clamp(round(aspect*h),56,1140);
    const left=editor?round(w*(stacked?.5:.266))-mirror.x:floor((w-480)/2);
    const top=editor?109-mirror.y:77+floor((h-354)*.46);
    canvas.width=w;canvas.height=h;
    return view={width,height,mx:mirror?.x,my:mirror?.y,w,h,left,top}
  }
  function lake(c,w,h,y,t,n){
    const depth=Math.min(150,h-y);
    if(!pond||pond.canvas.width!==w||pond.canvas.height!==depth)pond=sheet(w,depth);
    pond.drawImage(c.canvas,0,y-depth,w,depth,0,0,w,depth);
    rect(c,'#100e22',0,y,w,h-y);
    for(let j=0;j<depth;j+=2){
      const s=Math.min(2,depth-j),dx=round((sin(j*.4+t*1.8)+sin(j*1.1-t))*Math.min(5,1+j*.05));
      c.drawImage(pond.canvas,0,depth-j-s,w,s,dx,y+j,w,s)
    }
    rect(c,vertical(c,y,y+depth,[[0,'#15122d55'],[.67,'#160f2cbe'],[1,'#100e22']]),0,y,w,depth);
    rect(c,n>.6?'#7978a6':'#bb7161',0,y,w);
    for(let i=0;i<50;i++){
      const v=1+(i*13)%Math.min(depth,68);
      c.globalAlpha=.21*(1-v/depth)*(.7+.3*sin(t*2+i));
      rect(c,n>.6?'#a1e7ff':'#ffcb88',(i*153)%w+sin(t+i)*4,y+v,3+i%17)
    }
    c.globalAlpha=1
  }
  function backdrop(c,v,t,g){
    const {w,h,top}=v;
    const y=top+8,night=g.light,high=ink('#334284','#090e2f',night);
    if(y>200)rect(c,high,0,0,w,y-200);
    c.setTransform(1,0,0,1,floor(w/2),y);
    const sun=skyArt(c,w,-107,t,night,clamp(g.elapsed/g.duration));
    land.scene(c,w,-107,t,night,sun);
    if(y>105){
      // Feather the upper edge of the forest layers in taller windows.
      rect(c,vertical(c,-112,-89,[[0,high],[1,'rgba(51,66,132,0)']]),-w/2,-112,w,23);
      rect(c,vertical(c,-y,-90,[[0,'#100e22'],[1,'#100e2200']]),-w/2,-y,w,y-90);
      for(let i=0;i<88;i++){
        c.globalAlpha=.36+.23*sin(t*1.2+i);
        rect(c,'#ffebce',(i*167)%w-w/2,-y+(i*29)%(y-90))
      }
      c.globalAlpha=1
    }
  }
  return {layout,lake,backdrop}
})();

function drawLodgeView(c,g,t,look,equipAge=1){
  const p=g.lodge,editing=g.mode==='create',n=g.light;
  const mirror=editing?p.items.find(o=>o.action==='mirror'):null;
  const v=lodgeCamera.layout(c.canvas,mirror),{w,h,left,top}=v;
  c.imageSmoothingEnabled=false;
  const active=editing?null:lodgePlan.near(p);
  if(!editing)lodgeCamera.backdrop(c,v,t,g);
  else rect(c,'#1b1329',0,0,w,h);
  c.setTransform(1,0,0,1,left,top);
  homestead.draw(c,t,n,editing?null:g.bossKills);
  let hearth;
  for(const item of p.items){
    const {kind,x,y}=item;
    if(editing&&(y!==mirror.y||x+left<-65||x+left>w+65))continue;
    if(loftArt.has(kind))loftArt.draw(c,kind,x,y,t,n,editing?null:p);
    else workshopArt.draw(c,kind,x,y,t,n,item===active);
    if(kind==='hearth')hearth=item;
    if(kind==='mirror'&&(editing||p.floor===y&&abs(p.x-x)<32&&!p.climbing)){
      // Follow the arched glass so the crown fits above the old shoulder line.
      c.save();c.beginPath();
      c.rect(x-18,y-62,37,52);
      for(let i=1;i<=17;i++){
        const radius=floor(Math.sqrt(324-i*i));
        c.rect(x-radius,y-62-i,radius*2+1,1)
      }
      c.clip();
      glow(c,x,y-31,27,'#ff9e49',editing?.5:.16);
      if(editing)drawHero(c,x,y-12,t,0,0,1,look,0,-1,null,{armor:g.armor,build:g.build});
      else{
        c.globalAlpha=.54*clamp((32-abs(p.x-x))/14);
        drawHero(c,x+(p.x-x)*.8,p.y-12,t,p.phase,abs(p.vx)/174,p.face,g.look,0,g.equipped,null,{armor:g.armor,build:g.build})
      }
      c.restore()
    }
  }
  if(!editing&&n>0){
    // Cool the wood after dusk, then let moonlight pool below the glass.
    c.globalAlpha=.17*n;
    rect(c,'#0c1232',9,8,462,216);c.globalAlpha=1;
    for(const item of p.items){
      const kind=item.kind;
      if(kind==='dawnWindow'||kind==='loftWindow'){
        const x=item.x+(kind==='dawnWindow'?16:5);
        glow(c,x,item.y-4,49,'#627eff',.32*n,11);
        glow(c,x,item.y-28,34,'#7699ff',.12*n,43)
      }else if(kind==='table'||kind==='bench'){
        // The lower windows spill onto the worktops before the floor.
        glow(c,item.x-4,item.y-26,35,'#7699ff',.23*n,8)
      }
    }
  }
  // Candlelit dust stays in house coordinates, even on the ladder.
  for(let i=0;i<34;i++){
    const x=22+i*53%435+4*sin(t*.48+i),y=106+i%2*112-(t*(1.4+i%4)+i*61)%85;
    c.globalAlpha=.18+.16*sin(t*1.6+i);rect(c,'#ffdc8d',x,y)
  }
  c.globalAlpha=1;
  if(!editing){
    if(p.climbing)drawHeroClimbing(c,p.x,p.y,t,g.look,g.equipped,g.armor,g.build);
    else{
      // The shadow lengthens away from the fire as the keeper walks past.
      const dx=hearth?p.x-hearth.x:0;
      const warmth=hearth&&p.floor===hearth.y?1-smooth(18,74,abs(dx)):0;
      if(warmth){
        const cast=round(warmth*clamp(dx*.4,-12,12));
        c.globalAlpha=.65*warmth;
        oval(c,'#100a1a',p.x+cast,p.floor-1,10+abs(cast),2);
        c.globalAlpha=1
      }
      oval(c,'#160f22aa',p.x,p.floor,13-(p.floor-p.y)*.15,2);
      glow(c,p.x,p.y-22,28,'#ffa64e',.18,34);
      drawHero(c,p.x,p.y,t,p.phase,abs(p.vx)/174,p.face,g.look,0,g.equipped,null,
        {lift:p.floor-p.y,vy:-p.vy,armor:g.armor,build:g.build})
      if(warmth)glow(c,p.x-clamp(dx,-8,8),p.floor-15,23,'#ff761b',
        warmth*(.39+.06*sin(t*9)+.04*sin(t*14)),31)
    }
    if(equipAge<.48&&g.equipped>=0){
      const k=equipAge/.48,color=gear[g.equipped].tint;
      const cx=round(p.x)-p.face*6,cy=round(p.y)-20;
      glow(c,cx,cy,32,color,.64*(1-k));
      for(let j=0;j<12;j++){
        const r=6+(j%4+3)*5*k,angle=j*2.4;
        c.globalAlpha=1-k;
        const x=cx+r*cos(angle),y=cy+r*sin(angle)-9*k;
        if(j%3===0)speck(c,x,y,2*(1-k),'#fff6bb');
        else rect(c,color,x,y,2,2)
      }
      c.globalAlpha=1
    }
    homestead.front(c,t,n);
  }
  c.setTransform(1,0,0,1,0,0);
  if(!editing)lodgeCamera.lake(c,w,h,top+236,t,n);
  return v
}
