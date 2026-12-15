'use strict';
// The fen is flooded up to the third course of stone. Narrower pools lie
// beneath the six drain walks. No sea stretches across the open sky below
// the islands: both ends of the fen reservoir have their own masonry dams.
const tide=(()=>{
  const calm=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  const falls=[-52,387,754],wakes=new WeakMap();
  // Deep shade, surface, reflected light, crest.
  const colors=[
    ['#102540','#286579','#6edbd8','#e8ffe5'],
    ['#170f26','#603440','#f09d59','#ffdfa7'],
    ['#08132d','#114560','#5addd1','#c1ffe4'],
    ['#190e33','#3f2769','#90b4fb','#e1ffe5'],
    ['#1d192c','#554755','#dda973','#ffe9ae'],
    ['#172636','#28535c','#7cc0a2','#ffefaf'],
    ['#0c0d26','#232355','#8890da','#ffd088']
  ];
  const rng=randomSeed(90216);
  // Patterns repeat beyond the widest viewport. A drop stays at a fixed
  // world position for one expanding ring even on a reversing camera.
  const flecks=Array.from({length:140},()=>[rng(0,991),rng(.04,1),rng(2,12),rng(0,6)]);
  const rain=Array.from({length:26},()=>[rng(0,991),rng(0,1),rng(0,8)]);
  const sides=[-1,1],clock=g=>g.elapsed??g.drop?.age??0;
  let copy,tint,lastSite,lastHeight,lastY,bowl,dam;

  function touch(g,x,land){
    if(calm?.matches||g.stand>0)return;
    const a=g.drop?.raid,lane=a?.town?.lane;
    if(a?.defense)x+=755;
    else if(g.floor&&lane!=='below'&&!(lane==='street'&&a.site===2))return;
    if(!g.floor||a?.defense){
      if(!falls.some(k=>abs(k-x)<32))return
    }
    const key=g.drop||g;
    let list=wakes.get(key);
    if(!list){list=[];wakes.set(key,list)}
    if(list.length>=5)list.shift();
    list.push({x,lane,defense:a?.defense,start:clock(g),land})
  }

  // Capture the finished pixel scene above the walk once per frame. This
  // includes moving actors and lamp light. Compress toward the near bank
  // and split it into uneven strips, keeping feet more legible than sky.
  function reflect(c,w,offset,y,h,lo,hi,site,t){
    const p=colors[site],mid=floor(w/2),below=y===267,bucket=!site;
    const samples=bucket?55:below?115:204;
    if(!copy||copy.canvas.width!==w)copy=sheet(w,114);
    copy.setTransform(1,0,0,-1,0,h);
    const horizon=offset+226,rows=bucket?h:Math.min(h-1,round(h*(below?.64:.52)));
    const near=bucket?samples:65;
    copy.drawImage(c.canvas,lo+mid,horizon-near,hi-lo,near,lo+mid,h-rows,hi-lo,rows);
    if(h>rows)copy.drawImage(c.canvas,lo+mid,horizon-samples,hi-lo,samples-near,lo+mid,0,hi-lo,h-rows);
    if(!tint||lastSite!==site||lastY!==y||lastHeight!==h){
      tint=vertical(c,y,y+h,[[0,p[0]+'a4'],[.32,p[1]+'69'],[.72,p[1]+'99'],[1,p[0]+'e6']]);
      lastSite=site;lastY=y;lastHeight=h
    }
    // Thin dark banks hide the edge pixels vacated by a displaced strip.
    // Only one blit per row group, even when moving through rough water.
    const edge=Math.min(7,hi-lo);
    rect(c,p[0],lo,y,edge,h);rect(c,p[0],hi-edge,y,edge,h);
    c.globalAlpha=below?.69:bucket?.76:1;
    for(let i=0;i<h;){
      const f=i/h,n=Math.min(h-i,i<17?1:i<39?2:3);
      const d=round((bucket?.65:.45+f*f*2.9)*(sin(i*.69+t*2.4)+.52*cos(i*1.37-t*3)+.32*sin(i*2.71+t*4)));
      const a=Math.max(0,d),u=Math.max(0,-d),size=hi-lo-abs(d);
      if(size>0)c.drawImage(copy.canvas,lo+mid+u,i,size,n,lo+a,y+i,size,n);
      i+=n
    }
    c.globalAlpha=1;
    rect(c,tint,lo,y,hi-lo,h);
    rect(c,p[2]+'71',lo,y,hi-lo);
    rect(c,p[0]+'b6',lo,y+1,hi-lo)
  }
  function mark(c,color,x,y,size,lo,hi){
    const start=Math.max(lo,round(x)),end=Math.min(hi,round(x+size));
    if(end>start)rect(c,color,start,y,end-start)
  }
  function ring(c,p,x,y,k,w,lo,hi){
    const r=round(w*(1-(1-k)**2)),h=round(r*.19),a=round(.5*r),b=1+round(.31*r);
    c.globalAlpha=(1-k)*.82;
    mark(c,p[2],x-a,y-h,a+2,lo,hi);
    mark(c,p[3],x-round(.3*r),y+h,a+2,lo,hi);
    for(const d of sides){
      const u=x+d*(r-b*.5);
      mark(c,p[0],u-b*.5,y+1,b,lo,hi);
      mark(c,p[2],u-b*.5,y,b,lo,hi)
    }
  }
  function response(c,g,p,cam,y,lo,hi,small=false){
    if(calm?.matches)return;
    const list=wakes.get(g.drop||g);
    if(!list)return;
    for(const v of list){
      const k=(clock(g)-v.start)/(v.land?.85:.53);
      if(k<0||k>=1||v.lane!==g.drop?.raid?.town?.lane||v.defense!==g.drop?.raid?.defense)continue;
      const x=round(v.x-cam);
      if(x<lo-30||x>hi+30)continue;
      const r=small?12:v.land?29:16;
      ring(c,p,x,y,k,r,lo,hi);
      if(v.land){
        if(k>.18)ring(c,p,x,y,(k-.18)/.82,r*.72,lo,hi);
        if(k<.34)for(const d of sides){
          const u=k/.34;
          mark(c,p[3],x+d*(2+u*9),y-7*sin(u*PI),2,lo,hi)
        }
      }
    }
    c.globalAlpha=1
  }
  function surface(c,cam,t,p,y,h,lo,hi,fen){
    const moon=-22-clamp(round(cam*.032),-95,95);
    if(fen){
      // The broken column of moonlight follows the same parallax as the
      // actual moon in raid-art. The outer ripples scatter into short bars.
      for(let i=0;i<30;i++){
        const k=(i+.5)/30,u=sin(t*2+i*11.8),n=cos(t*1.47+i*.71);
        const x=moon+(19+22*k)*sin(i*4.73)+u*5;
        const size=12+10*u+9*n*n;
        c.globalAlpha=(1-k*.48)*(.35+.23*n);
        mark(c,i%4?p[2]:p[3],x-size*.5,y+2+k*(h-3),size,lo,hi)
      }
    }
    for(const [a,v,w,phase] of flecks){
      const x=a+round(3*sin(phase+t*.83)),u=x-cam-991*round((x-cam)/991);
      if(u>hi||u<lo-19)continue;
      const k=sin(t*1.94+phase*13);
      c.globalAlpha=.21+.15*k;
      mark(c,phase<2?p[0]:phase<5?p[2]:p[3],u,y+v*h,w*(1+.49*k),lo,hi)
    }
    for(const [a,v,phase] of rain){
      if(!fen&&phase>2)continue;
      const frame=t*(fen?.75:.57)+phase,iteration=floor(frame),k=(frame-iteration)*2.1;
      if(k>=1)continue;
      const u=a+iteration*187-cam,x=round(u-991*round(u/991));
      if(x<lo-10||x>hi+10)continue;
      const b=y+4+round(v*(h-9));
      ring(c,p,x,b,k,4+phase*.65,lo,hi);
      if(k<.25)mark(c,p[3],x,b-2,1,lo,hi)
    }
    c.globalAlpha=1
  }
  function stonework(){
    const z=sheet(24,134),p=colors[2];
    rect(z,p[0],4,0,16,134);
    for(let i=0;i<11;i++){
      const y=i*13;
      rect(z,'#263953',6,y,13,12);rect(z,'#397173',6,y,3,9);
      rect(z,'#244157',10,y+4,7,5);rect(z,'#5e9c98',6,y,11);
      if(i%3===0){
        rect(z,p[0],1,y+1,22,7);rect(z,'#315060',2,y+2,19,4);
        rect(z,'#70a692',2,y+2,18)
      }
    }
    oval(z,p[0],12,16,8,8);oval(z,'#497879',12,16,6,6);oval(z,p[0],12,16,5,5);
    rect(z,p[2],10,13,4,7);rect(z,p[3],11,13,2,4);
    glow(z,12,16,12,p[2],.55);
    return z.canvas
  }

  // Copper cisterns intercept the three falls on Sanctuary's floating lip.
  // Leave a gap in the lip for the original jet, which carries on below it.
  function cistern(){
    const z=sheet(66,54),dark='#19172b',copper='#ba6844',edge='#ffbc66';
    z.translate(33,33);
    for(const d of sides){
      line(z,dark,d*20,-32,d*29,1,3);line(z,copper,d*20,-32,d*29,1);
      for(let i=0;i<7;i++)rect(z,edge,d*(21+i),i*4-25,2);
      poly(z,dark,[4*d,1,31*d,1,25*d,12,6*d,18]);
      line(z,copper,d*5,15,d*24,10,2);line(z,'#87433d',d*7,11,d*26,7);
      const u=d===1?5:-31;
      rect(z,dark,u,0,27,6);rect(z,copper,u,1,26,3);rect(z,edge,u,1,26);
      rect(z,dark,d*18-3,1,7,6);rect(z,copper,d*18-2,2,5,4);rect(z,edge,d*18-1,2,2,2);
      rect(z,dark,d*28-2,-8,5,12);rect(z,copper,d*28-1,-7,2,9);rect(z,edge,d*28-1,-7,2,2)
    }
    return z.canvas
  }
  function home(c,cam,w,t,g,offset){
    for(const k of falls){
      const x=k-cam;
      if(abs(x)>w/2+34)continue;
      const lo=Math.max(-floor(w/2),x-28),hi=Math.min(w-floor(w/2),x+28);
      if(hi>lo){
        reflect(c,w,offset,249,9,lo,hi,0,t);
        response(c,g,colors[0],cam,254,lo,hi,true)
      }
      bowl??=cistern();c.drawImage(bowl,x-33,225);
      glow(c,x,253,24,'#55ffd1',.43,10);
      for(let j=0;j<9;j++){
        const f=(t*1.42+j/9)%1,d=j%2?1:-1;
        rect(c,j%3?'#8ffff3':'#efffc8',x+d*17*f,252-4*sin(f*PI),3-2*f);
        rect(c,'#a2f8e3',x+d*25*f,253+j%4,2+3*f)
      }
    }
  }
  function draw(c,cam,w,t,g,site,H,offset){
    const a=g.drop?.raid,q=a?.town,below=q?.lane==='below',fen=site===2&&q?.lane==='street';
    if(site&&!below&&!fen)return;
    cam=round(cam)+(a?.defense?755:0);
    if(calm?.matches)t=0;
    c.save();
    if(!site)home(c,cam,w,t,g,offset);
    else{
      const left=-floor(w/2),right=left+w;
      const west=fen?q.west+29-cam:left,east=fen?q.gate-122-cam:right;
      const lo=Math.max(left,west),hi=Math.min(right,east);
      const y=fen?241:267,h=H-offset-y,p=colors[site];
      if(hi>lo&&h>0){
        reflect(c,w,offset,y,h,lo,hi,site,t);
        surface(c,cam,t,p,y,h,lo,hi,fen);
        response(c,g,p,cam,y+10,lo,hi)
      }
      if(fen){
        dam??=stonework();
        if(abs(west)<w/2+14)c.drawImage(dam,west-12,229);
        if(abs(east)<w/2+14)c.drawImage(dam,east-12,229)
      }
    }
    c.restore()
  }
  return {draw,touch}
})();
