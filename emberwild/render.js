'use strict';
const screenCanvas=$('scene'),c=screenCanvas.getContext('2d',{alpha:false});
const quietWeather=(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
let W,H,offset,reflection,waterTone,viewportRevision=0;
function resize(){sizeScene(innerWidth,innerHeight)}
function sizeScene(width,height){
  viewportRevision++;
  H=clamp(round(225*height/width),300,445);W=clamp(round(H*width/height),176,850);
  screenCanvas.width=W;screenCanvas.height=H;c.imageSmoothingEnabled=false;
  offset=round((H-300)*.7);
  reflection=sheet(W,H-229-offset);
  waterTone=vertical(c,229,Math.max(303,H-offset),[[0,'#0e17374f'],[.14,'#19163754'],[.65,'#19204481'],[1,'#111534d7']])
}
resize();addEventListener('resize',resize);
const ripples=(()=>{
  const r=randomSeed(45213);return Array.from({length:280},()=>[r(-495,495),r(1,122),r(1,11),r(0,24)])
})();
// Give the water at the foot of each tower region a different depth and
// surface. Keep the near bank below both the platform and the attack tells.
function undercroft(cam,t,level,h){
  const frost=level>5&&level<=10,fire=level>10;
  const bottom=229+h;
  rect(c,fire?'#9e311c32':frost?'#1666a32e':'#17424429',-floor(W/2),229,W,h);
  for(let j=0;j<18;j++){
    const seed=j*12.17+level*4.284;
    const x=round(-836+j*99+sin(j*7.81+level)*38-cam*1.12);
    if(abs(x)>W*.5+42)continue;
    const y=bottom-10-round(7*sin(seed*3.08));
    if(frost){
      if(sin(seed)<-.5)continue;
      glow(c,x,y-3,24,'#52c2ff',.22,19);
      const last=1+round(sin(seed*5.6));
      for(let i=-1;i<=last;i++){
        const r=8+round(5*cos(seed+i*2));
        const u=x+i*8,v=y+(i===0?0:4),tip=u+i*3+round(sin(seed)*5);
        poly(c,'#121d41',[u-5,bottom,tip-4,v-r+6,tip,v-r,tip+4,v-r+4,u+5,bottom]);
        poly(c,'#244476',[u-4,bottom,tip-4,v-r+6,tip,v-r,u,bottom]);
        line(c,'#6397be',tip-4,v-r+6,tip,v-r);
        line(c,'#72dbf9',tip,v-r,tip+3,v-r+3)
      }
    }else if(fire){
      const heat=.46+.14*sin(j+t*1.96);
      glow(c,x,y,78,'#ff4e0f',heat,19);
      for(let i=0;i<8;i++){
        const k=(i*.34+t*.34+j*.2)%1;
        c.globalAlpha=1-k;
        rect(c,i%3?'#ff9747':'#fff0ad',x+sin(7*i)*20+4*cos(t*2+i),y-27*k,1,i%2+1);
        rect(c,'#ffb32b',x-15+i*4,y+3*sin(t*2+i),3+3*cos(t*2+i))
      }
      c.globalAlpha=1;
      if(cos(seed*5.57)>.17){
        const a=x-8-round(6*sin(seed)),b=x+9+round(7*cos(seed));
        poly(c,'#180f22',[a-16,bottom,a,y+2,b,y,b+9,y+5,b+23,bottom]);
        line(c,'#8a3e42',a,y+2,b,y);
        rect(c,'#482337',a-2,y+5,6)
      }
    }else{
      const v=y+round(1.3*sin(t+j));
      const pads=2+round(cos(seed*2));
      for(let i=0;i<pads;i++){
        const u=x+15*i,k=v-4*(i%2);
        oval(c,'#10162b',u,k+1,10,3);oval(c,'#214047',u,k,9,2);
        rect(c,'#456454',u-4,k-2,6)
      }
      if(j%2===0){
        glow(c,x,v-4,14,'#ff9a60',.39);
        for(const s of [-1,1])line(c,'#ec8e8e',x,v-2,x+s*4,v-5,2);
        rect(c,'#ffedae',x-1,v-7,3,5)
      }
    }
  }
}
function water(cam,t,night,zone){
  const h=reflection.canvas.height,left=-floor(W/2);
  // One mirrored copy, then displace narrow horizontal strips without ever reading pixels back.
  reflection.setTransform(1,0,0,-1,0,h);
  reflection.drawImage(screenCanvas,0,229+offset-h,W,h,0,0,W,h);
  rect(c,'#15162b',left,229,W,h);
  let i=0;
  while(i<h){
    let w=i/h,step=i>=45?2:1;
    let d=round((.33+w*2.4)*(sin(i*.34+t*2.9)+.52*sin(i*1.27-t*3.6)+.48*sin(i*2.79+t*2.3)));
    c.drawImage(reflection.canvas,0,i,W,step,left+d,229+i,W,step);
    i+=step
  }
  rect(c,waterTone,left,229,W,h);
  const color=night>.65?'#739fda':'#f19982';
  for(let [u,y,w,a] of ripples){
    if(y>h)continue;
    let x=(u+1485-cam*1.03)%990-495+sin(t*.92+a)*4;
    if(abs(x)>W*.5+16)continue;
    let v=sin(t*2+a);
    c.globalAlpha=.1+.15*(v+1);
    rect(c,a<7?color:a<14?'#d9b3ac':'#130e28',x,228+y,w*(1+v*.72));
  }
  c.globalAlpha=1;
  for(let x of zone?[]:[0,270,470,670,960]){
    let u=round(x-cam);
    if(abs(u)>W*.5+20)continue;
    glow(c,u,255,17,'#fa5821',.17+night*.14,41);
    for(let k=0;k<16;k++){
      let y=231+((x*x+k*13)%47),v=sin(k*7+t*2);
      c.globalAlpha=.25+.22*v;
      rect(c,k%2?'#ffad34':'#ffc766',u+sin(k*12+t)*6-3,y,3+v*4)
    }
  }
  c.globalAlpha=1;
  if(zone)undercroft(cam,t,zone,h);
  else{props.brook(c,W,cam,t,night);land.fringe(c,cam,W,t)}
}
function streetHeight(g,x){
  return typeof terrain==='undefined'?0:round(terrain.at(g,x))
}
function drawEffects(cam,fx,g){
  for(let o of fx){
    let k=o.age/o.life,x=round(o.x-cam),y=o.y-streetHeight(g,o.x);
    if(abs(x)>W*.5+175)continue;
    c.globalAlpha=1-k;
    if(o.kind==='echo'){
      continue
    }else if(o.kind==='aura'){
      aura.draw(c,o,x,k,g)
    }else if(o.kind==='contact'||o.kind==='chip'||o.kind==='motion'){
      impact.draw(c,o,x,k,g)
    }else if(o.kind==='arrival'){
      const w=round(18*(1-k)+4);
      glow(c,x,190-streetHeight(g,o.x),w*1.5,o.color,.78*(1-k),57);
      for(let i=-3;i<=3;i++){
        const u=x+round(w*i/3);
        rect(c,i%2?'#fffcd4':o.color,u,y-22-42*k+(i*i)%7,1,round(22*(1-k)))
      }
    }else if(o.kind==='pickup'){
      const u=smooth(0,1,k),size=round(16-10*u);
      const px=round(lerp(o.x,g.x,u)-cam),py=round(lerp(y,192-g.lift-streetHeight(g,g.x),u)-15*sin(k*PI));
      c.globalAlpha=1-smooth(.62,1,k);
      glow(c,px,py,11,o.color,.42);
      c.drawImage(o.icon,px-floor(size/2),py-floor(size/2),size,size)
    }else{
      rect(c,o.color,x,y,o.w,o.w);
      if(o.w>1&&o.shines)glow(c,x,y,7,o.color,.56)
    }
  }
  c.globalAlpha=1
}
function edgeHints(g,cam){
  if(!g.floor)return;
  for(const s of [-1,1]){
    const exit=g.cleared&&!g.trial&&s===1&&!g.drop?.raid?.defense&&(g.drop?.raid?2240:g.drop?g.drop.node.half-24:277)-cam>W/2-12;
    if(!exit&&!g.enemies.some(e=>(e.x-cam)*s>W/2))continue;
    const x=s*round(W*.5-13),y=exit?181:167;
    glow(c,x,y,15,exit?'#ffad38':'#c20ede',.72);
    for(let i=-3;i<=3;i++)rect(c,exit?'#ffda82':'#ffa7ff',x+s*(3-abs(i)),y+i,2)
  }
}
function keeperLean(g,face){
  const a=g.swing;
  if(!a)return g.dash?1.05*g.dashDir*face:0;
  const {windup,active,cycle}=a.move;
  const prep=smooth(0,windup*.65,a.age),strike=smooth(windup*.57,windup+.018,a.age);
  return (-.51*prep+strike*(a.move.finish?1.93:1.55))*(1-smooth(windup+active*.55,cycle,a.age))
}
function render(g,t,fx,flash,hidden,sites=[]){
  // Round the relative position once so the keeper does not flicker a
  // pixel left and right when the world and camera advance together.
  const access=globalThis.gameAccess,shake=round(impact.offsetX()*(access?.shake??1)),cam=round(g.cam)+shake,hero=round(g.x-g.cam)-shake;
  const n=g.floor ? .82 : g.light,speed=abs(g.v)/(g.mounted?183:runSpeed);
  const raid=g.drop?.raid;
  // Old tower floors and standalone expeditions have their own lighting.
  const site=!g.floor||raid?.defense?0:raid?.site;
  const footing=streetHeight(g,g.x);
  const weatherTime=quietWeather.matches?0:t;
  function aurora(){
    if(g.realm?.cycle>1&&typeof harborArt!=='undefined'){
      c.save();c.globalAlpha=.46;
      harborArt.ribbons(c,-W/2,W,weatherTime,g.realm.cycle,cam,1.7);c.restore()
    }
  }
  const show=(x,width=65)=>abs(x-cam)<W/2+width;
  const morning=!g.hall&&!g.mine&&!g.woods&&!g.floor&&g.campaign&&lastMorning.active(g);
  c.setTransform(1,0,0,1,floor(W/2),offset);
  if(g.hall){
    townHall.inside(c,g,t,cam,W)
  }else if(g.mine){
    mineArt.draw(c,cam,W,weatherTime,g,offset,H);
    lamplight.scene(c,cam,W,t,g,site,sites);
    mineSigns.seams(c,cam,W,weatherTime,g,hidden);
    impact.ground(c,g,cam,W,t);
    caveLife.draw(c,g,cam,W,t,hidden)
  }else if(g.woods){
    woodlandArt.draw(c,cam,W,weatherTime,g,offset,H);
    lamplight.scene(c,cam,W,t,g,site,sites);
    woodSigns.boughs(c,cam,W,weatherTime,g);
    if(g.campaign?.mine&&!g.grove)mineSigns.fruit(c,cam,W,weatherTime,g);
    impact.ground(c,g,cam,W,t);
    mosslings.draw(c,g,cam,W,t,hidden)
  }else if(!g.floor){
    sanctuaryArt.draw(c,cam,W,t,g);aurora();
    if(morning)lastMorning.washed(c,cam,W,t,g,offset,H);
    else if(g.realm)raidProps.home(c,cam,W,t,g,false);
    lamplight.scene(c,cam,W,t,g,site,sites);
    if(g.campaign?.mine){
      if(mine.open(g)&&show(mine.gate,90))mineArt.gate(c,cam,weatherTime,g);
      if(!g.campaign.town&&show(135,57))mineSigns.grate(c,cam,weatherTime,g)
    }
    if(g.campaign?.stage&&show(woodland.gate,94))woodSigns.gate(c,cam,weatherTime,g);
    if(show(210,55)&&(g.anvilStudy||g.campaign?.mine&&campaign.canVisit(g)))
      anvil.draw(c,cam,weatherTime,g,!g.anvilStudy&&campaign.forging(g).ready);
    if(g.realm&&typeof homeLife!=='undefined')homeLife.draw(c,cam,W,t,g);
    if(g.campaign?.stage<5||g.campaign?.flight<3)firstLight.draw(c,g,t,cam,W);
    if(!g.mounted&&show(g.horseX)&&(!g.campaign||campaign.has(g,'horse'))){
      oval(c,'#1d10269c',g.horseX-cam,215,27,2);
      drawHorse(c,g.horseX-cam,216,t,0,0,1,false,g.look)
    }
  }else{
    if(g.drop?.raid){
      if(g.drop.raid.defense){
        sanctuaryArt.draw(c,cam+755,W,t,g);
        raidProps.home(c,cam+755,W,t,g,true);
        if(typeof homeLife!=='undefined')homeLife.draw(c,cam+755,W,t,g);
        islandAir.drift(c,cam,W,t,g,site,offset)
      }else{
        const town=g.drop.raid.town;
        if(town?.lane==='spire'){
          c.translate(0,round(town.foundry.rise));
          belfryArt.draw(c,cam,W,t,g,sites)
        }else if(town?.lane==='forge')castingArt.draw(c,cam,W,t,g,sites);
        else if(town?.lane==='vault')bellmaker.draw(c,cam,W,t,g,sites);
        else if(!town||town.lane==='street'){
          raidArt.draw(c,cam,W,t,g);aurora();
          if(town&&cam+W/2>town.gate-180)keepArt.draw(c,cam,W,t,g)
        }else wardArt.draw(c,cam,W,t,g);
        if(town&&site)islandAir.drift(c,cam,W,t,g,site,offset);
        const forward=raidProps.forwardShip(c,cam,W,t,g);
        if(town&&town.lane!=='spire'){
          if(!town.foundry)raidArt.platforms(c,cam,W,t,g);
          else if(town.lane!=='vault')bellwakeArt.draw(c,cam,W,t,g,sites);
          townProps.draw(c,cam,W,t,g,sites);
          if(town.foundry)bellmaker.props(c,cam,W,t,g,sites);
          if(town.foundry)shiftArt.draw(c,cam,W,t,g,sites);
          if(typeof ferryMarks!=='undefined')ferryMarks.draw(g,t,c,cam,W);
          if(town.inner&&cam-W/2<town.gate+26&&!g.cleared){
            const x=round(town.gate-cam);
            for(let i=0;i<=11;i++){
              const y=210-i*8;
              rect(c,'#f18240',x,y,2,7);
              speck(c,x,y,1,'#ffe3a6')
            }
          }
        }
        if(town?.lane!=='spire')raidProps.draw(c,cam,W,t,g,sites,forward)
      }
      if(site!=null)lamplight.scene(c,cam,W,t,g,site,sites);
      for(const point of sites)if(point.kind==='loot'&&show(point.x)){
        const y=streetHeight(g,point.x);
        if(y)c.translate(0,-y);
        claimArt.pile(c,point,cam,t,g.drop.age);
        if(y)c.translate(0,y)
      }
    }else if(g.drop){
      orchardArt.draw(c,cam,W,t,g);
      claimArt.draw(c,cam,W,t,g,sites)
    }else{
      spireArt.inside(c,cam,W,t,g);
      for(const p of g.piles||[])if(show(p.x))claimArt.pile(c,p,cam,t,g.elapsed)
    }
    impact.ground(c,g,cam,W,t);
    if(g.drop?.raid?.town&&!g.drop.raid.defense){
      if(!hidden)raidAtlas.beacon(c,g,cam,t);
      royal.draw(c,g,cam,W,t,hidden);
      if(g.drop.raid.town.duel)duelArt.draw(c,g,cam,W,t);
      // Show the sentries waiting beyond a machine. They cannot target
      // the keeper until the two sides of the room are connected.
      const district=g.drop.raid.town;
      if(district.foundry&&!district.inner)for(const p of district.posts){
        if(!p.actors||!districts.ready(district,p))continue;
        for(const e of p.actors)if(!e.gone&&show(e.x)&&districts.occluded(district,g.x,e.x)&&!g.enemies.includes(e)){
          encounters.sprite(c,round(e.x-cam),218-streetHeight(g,e.x),t,e,1,null,undefined,encounters.road?.(g,cam))
        }
      }
      for(const e of g.enemies){
        if(e.sealWatch&&!hidden&&g.drop.raid.town.seals<g.drop.raid.town.required){
          const x=round(e.x-cam),y=round(158+2*sin(t*3))-streetHeight(g,e.x);
          glow(c,x,y,11,'#ffb74f',.72);oval(c,'#321531',x,y,5,5);
          for(let j=-4;j<=4;j++)rect(c,'#ffca63',x-4+abs(j),y+j,9-abs(j)*2);
          rect(c,'#873d2e',x-1,y-2,3,5);rect(c,'#fff5bb',x,y-2,1,3)
        }
        if(e.cover){
          const shield=g.enemies.find(s=>s.id===e.cover&&s.blocking&&!s.gone);
          if(shield){
            const start=round(shield.x-cam),span=round(e.x-shield.x);
            for(let j=11;j<abs(span)-6;j+=6)rect(c,'#8dfddd9e',start+j*Math.sign(span),204-streetHeight(g,shield.x+j*Math.sign(span)),3)
          }
        }
        if(!e.bond)continue;
        const leader=g.enemies.find(a=>a.id===e.bond);
        if(!leader)continue;
        const x1=round(leader.x-cam),x2=round(e.x-cam);
        const y1=188-streetHeight(g,leader.x),y2=188-streetHeight(g,e.x);
        line(c,'#e799588a',x1,y1,x2,y2);
        for(let j=0;j<3;j++){
          const k=(t*.84+j/3)%1;
          speck(c,round(lerp(x1,x2,k)),round(lerp(y1,y2,k)),1,'#fffcc3')
        }
      }
    }
    encounters.draw(c,g,cam,W,t,hidden)
  }
  for(const o of fx)if(o.kind==='echo'&&show(o.x,75))encounters.defeat(c,o.x-cam,218-streetHeight(g,o.x),t,o);
  impact.trail(c,g,cam,t);
  if(g.riposte>0){
    // A short golden glint at the leading hand marks an available counter.
    const side=g.swing?.dir||g.facing,hand=hero+side*11,y=round(195-g.lift)-footing;
    const power=smooth(0,.12,g.riposte);
    glow(c,hand,y,29,'#ffb527',.78*power,25);
    for(let i=0;i<4;i++){
      const angle=t*8+i*PI*.5;
      speck(c,round(hand+cos(angle)*12),round(y+sin(angle)*9),power*(i%2?1:2),'#fff2a6')
    }
  }
  if(g.dash){
    const progress=sin(g.dash/.24*Math.PI),rise=round(g.lift)+footing;
    if(g.airDashUsed){
      // A small, split slipstream stays at launch height as the body crosses it.
      const dir=g.dashDir;
      for(const side of [-1,1]){
        const x=hero-dir*round(6+36*progress),y=197-rise+side*round(4+9*progress);
        line(c,'#389cdeb0',x,y,hero-dir*6,y-side*4,2);
        line(c,'#b7ffffe6',x,y,hero-dir*17,y-side*3)
      }
    }
    for(let j=0;j<6;j++){
      const y=194-rise+j*4,w=round((12+4*(j*3%5))*progress);
      rect(c,j%2?'#bdffffa6':'#49e2f677',hero-(g.dashDir>0?w+3:-3),y,w,1)
    }
    glow(c,hero,205-rise,26,'#83ebff',progress*.8,15)
  }
  const a=g.swing,face=a?a.dir:g.facing,action=arms.pose(g);
  const pose=keeperLean(g,face);
  impact.combo(g);
  const descent=g.drop?238*smooth(.26,1.40,g.drop.arrival):0;
  const lift=round(g.lift+descent)+footing,height=smooth(0,48,g.lift+descent);
  oval(c,height>.5?'#190d216e':'#190d21ae',hero,217-footing-(g.stand||0),(g.mounted?26:13)*(1-.42*height),2-height);
  // A wave already released on the path stays there if the keeper jumps.
  if(a?.groundSlam){
    c.save();c.translate(hero,217-footing);c.scale(face,1);
    arms.quake(c,a.age-a.move.windup,a.move.reach,0,raid?x=>footing-streetHeight(g,g.x+x*face):null);c.restore()
  }
  {
    if(!access?.soft&&g.guard>0&&!g.evade&&!g.riposte&&g.health<g.max&&sin(t*28)>0)c.globalAlpha=.52;
    const paint=(ctx,x,y)=>{
      if(g.mounted){
        const travel=abs(g.v)>4?Math.sign(g.v):face;
        drawHorse(ctx,x,y,t,g.phase*travel,speed,travel,true,g.look,pose,face,g.equipped,action,g)
      }else drawHero(ctx,x,y,t,g.phase*face,speed,face,g.look,pose,g.equipped,action,g)
    };
    if(site!=null&&!g.hall)lamplight.keeper(c,g,hero,lift,paint);
    else paint(c,hero,218-lift);
    c.globalAlpha=1;
  }
  if(g.mine)mineArt.front(c,cam,W,weatherTime,g,offset,H);
  else if(g.woods)woodlandArt.front(c,cam,W,weatherTime,g,offset,H);
  else if(site!=null&&!g.hall){
    if(site&&typeof ponds!=='undefined')ponds.front(c,cam,W,weatherTime,g);
    tide.draw(c,cam,W,weatherTime,g,site,H,offset);
    verge.draw(c,cam,W,weatherTime,g,site,H,offset)
  }
  if(g.wildFind)woodlandLoot.draw(c,g,cam,quietWeather.matches);
  if(g.campaign?.town&&!g.floor&&(!g.woods||g.grove===2))foundations.mark(c,g,cam,W,weatherTime);
  if(morning)lastMorning.front(c,cam,W,weatherTime,g,offset);
  else if(!g.floor&&!g.mine&&!g.woods&&!g.hall)props.particles(c,W,cam,weatherTime,n);
  if(g.floor&&g.build)aura.marks(c,cam,W,t,g);
  drawEffects(cam,fx,g);
  if(g.drop){
    if(!g.drop.raid)orchardArt.foreground(c,cam,W,t,g);
    claimArt.flight(c,cam,W,t,g)
  }else if(g.floor)water(cam,t,n,g.floor);
  if(g.drop?.raid?.town?.lane==='spire')c.setTransform(1,0,0,1,floor(W/2),offset);
  if(!hidden)edgeHints(g,cam);
  if(g.drop?.raid?.town?.cut>0&&!g.drop.raid.defense){
    const k=g.drop.raid.town.cut/.38;
    c.globalAlpha=k*k;rect(c,'#110d1f',-W,-offset,2*W,H);c.globalAlpha=1
  }
  if(access&&g.floor&&!hidden)access.cues(c,g,cam,W);
  if(!access?.soft&&flash>0){
    c.globalAlpha=flash*.25;rect(c,'#ff3a2f',-W,-offset,2*W,H);c.globalAlpha=1
  }
}

