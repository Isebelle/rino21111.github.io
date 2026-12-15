'use strict';
// The wind is part of the scene, never the simulation. Use the same clock as
// the road so opening a map, hiding the tab or pausing also stills the rain.
const islandAir=(()=>{
  const still=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  const air=[
    ['#ffcb83','#f08142','#281733'],['#ffac67','#ff7738','#260f28'],
    ['#a2ffeb','#369eae','#070e22'],['#abfff0','#ac78e3','#200e39'],
    ['#fff2ca','#e19b86','#3c2335'],['#ffe69e','#e7af5d','#4a3037'],
    ['#ffdc98','#7666d4','#0c0c33']
  ];
  // A visit has its own pressure curve. No field is written to a save or
  // shared across keepers. Resolving an alarm lets the sky clear again.
  const visits=new WeakMap();
  function pressure(d,site){
    const a=d?.raid;
    if(!a)return 0;
    const q=a.town;
    const wanted=a.defeated||a.drained?0:!site?.48:q.duel?.88:q.inner?.69:q.breach?.54:
      (q.rang&&!q.silenced?.5:q.alert?.5*smooth(7,1,q.alert):0)+.21*clamp((q.seals||0)/(q.required||1));
    const time=d.age||0;
    const old=visits.get(a);
    if(!old||old.last>time||still?.matches){
      visits.set(a,{last:time,n:wanted});return wanted
    }
    const dt=time-old.last;
    if(dt>0){
      old.n=lerp(old.n,wanted,1-Math.exp(-dt*(old.n>wanted?.78:1.23)));
      old.last=time
    }
    return old.n
  }
  const grains=(()=>{
    const r=randomSeed(423813);
    return Array.from({length:156},()=>[r(0,955),r(0,455),r(0,1),r(0,tau)])
  })();
  // Feather the banks once. Offset three copies at different depths so a
  // road through moonlit stone feels submerged without hiding the footline.
  let mist;
  function fog(z,cam,w,t,k){
    if(!mist){
      const m=sheet(244,50);
      for(let i=0;i<6;i++)glow(m,38+i*32,22+7*sin(i*4),52,'#6deedb',.62,12+5*cos(i*5));
      mist=m.canvas
    }
    for(let j=0;j<3;j++){
      const drift=-cam*(.34+.26*j)+t*[4,-7,10][j],gap=233+j*39;
      z.globalAlpha=(.42-.09*j)*(1+k*.6);
      for(let i=floor((-w*.5-drift)/gap)-1;i*gap+drift<w*.5;i++){
        const y=84+j*43+round(8*cos(i*5+t*.24+j));
        z.drawImage(mist,round(i*gap+drift),y)
      }
    }
    z.globalAlpha=1
  }
  function showers(z,cam,w,t,top,k,cover){
    // Back streaks move more slowly. At road height only very small
    // impacts remain. No long, high-contrast line crosses an attack.
    for(let i=0;i<grains.length;i++){
      const [u,v,r,b]=grains[i],len=335,fall=(v+t*(115+r*92))%len;
      const x=round(((u+955*6-cam*(.6+.39*r)-fall*(.17+.11*k)-b*9)%955)-477);
      if(abs(x)>w/2+4)continue;
      const y=round(fall)-116;
      if(y<top-8)continue;
      const h=3+round(4*r);
      z.globalAlpha=cover*(.125+r*.22)*(1+.4*k)*(y>153?.5:1);
      rect(z,'#cefffd',x,y,1,h>>1);rect(z,'#aef4f4',x-1,y+(h>>1),1,h-(h>>1));
      if(y>211&&i%3===0)rect(z,'#bcfffb',x-2,217,3)
    }
    z.globalAlpha=1
  }
  function currents(z,site,cam,w,t,top,cover){
    const [glint,haze]=air[site],snow=site===4,wheat=site===5,choir=site===3;
    const count=[0,54,0,51,83,42,37][site];
    const speed=[0,-14,0,-7,24,11,-6][site],wind=[0,9,0,5,31,25,-4][site];
    for(let i=0;i<count;i++){
      const [u,v,r,b]=grains[i];
      const slide=t*wind*(.66+.7*r)+cos(t*(.65+r)+b)*6;
      const x=round((u+955*12-cam*(.65+r*.35)+slide)%955-477);
      if(abs(x)>w/2+5)continue;
      const y=round((v+t*speed*(.54+r)+359*900)%359-128+sin(b*2+t*1.4)*3);
      if(y<top-2||y>216)continue;
      const pulse=.55+.35*cos(t*(1.2+r)+i*1.3),h=snow||wheat?1:2;
      z.globalAlpha=cover*pulse*(y>156?.39:.85);
      if(snow){
        rect(z,'#fff9e0',x,y,1+round(r),1);
        if(r>.8)rect(z,'#f7f3ec',x,y-1)
      }else if(wheat){
        rect(z,glint,x,y,2);rect(z,'#db933c',x-1,y+round(sin(t*3+b)))
      }else{
        if(i%5===0)glow(z,x,y,8,glint,.6);
        rect(z,i%4?glint:haze,x,y,1,i%3?h:1);
        if(choir&&i%7===0)rect(z,'#d1b4fc',x-1,y+1,3)
      }
    }
    z.globalAlpha=1
  }
  // The startled flock passes once, when the watch first spots the keeper.
  // These are 6–10 pixel silhouettes, much smaller than a flying enemy.
  function flock(z,w,town,site){
    if(!town?.alert||still?.matches)return;
    const age=7-town.alert;
    if(age>=4.6)return;
    const right=site===5||site===2;
    z.globalAlpha=smooth(0,.4,age)*smooth(4.6,3.6,age)*.84;
    for(let i=0;i<7;i++){
      const beat=round(2*sin(10*age+i*1.7));
      const x=round((right?1:-1)*(24+age*58+i*11-85)),y=round(120-27*age-14*sin(i*.86));
      if(abs(x)>w*.5+6)continue;
      for(const dir of [-1,1])line(z,air[site][2],x,y,x+4*dir,y-1+beat)
    }
    z.globalAlpha=1
  }
  function drift(z,cam,w,t,g,site,offset){
    if(site===0&&!g.drop?.raid)return;
    const d=g.drop,a=d.raid,q=a.town,road=q?.lane;
    if(road==='spire'||road==='vault'||road==='forge')return;
    if(still?.matches)t=0;
    const k=pressure(d,site),top=-offset,left=-floor(w/2),[glint,hue,shade]=air[site];
    z.save();
    if(site===2&&road!=='below')fog(z,cam,w,t,k);
    if(k>.003){
      z.globalAlpha=.33*k;
      rect(z,shade,left,top,w,228-top);
      // A low bank of smoke gathers against the gate as the bell rings.
      z.globalAlpha=k;
      const u=site?clamp(q.gate-cam,-w*.5,w*.5):0;
      glow(z,u,144,w*.67,site===3?'#be81ed':'#fe5722',.33,81);
      z.globalAlpha=1
    }
    if(!site||road==='below'){z.restore();return}
    if(a.drained&&!a.extinguished){
      const f=still?.matches?1:smooth(.08,2,d.age-(a.drainedAt??0));
      glow(z,2240-cam,177,161,'#ffc469',.49*f,136)
    }
    if(site===3||site===6){
      const breath=.24+.11*cos(t*.94+site);
      glow(z,round(108*sin(t*.13)-cam*.023),128,243,hue,breath,66)
    }
    if(site===5){
      const x=round(((t*16+10084-cam*.35)%893)-446);
      glow(z,x,116,190,glint,.17,106)
    }
    flock(z,w,q,site);
    // Indoor galleries stay dry. Only weather over the open road and rooftops.
    const cover=road==='street'?smooth(q.gate+52,q.gate-40,cam):1;
    if(cover>.01){
      if(site===2)showers(z,cam,w,t,top,k,cover);
      else currents(z,site,cam,w,t,top,cover)
    }
    z.restore()
  }
  return {drift,pressure}
})();
