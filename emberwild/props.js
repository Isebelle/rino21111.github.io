'use strict';
const props=(()=>{
  const r=randomSeed(4421212);
  const motes=Array.from({length:350},()=>[r(-1340,1340),r(87,227),r(0,10),r(0,6)]);
  const shadow='#211525',bark='#64313a',wood='#8d4833',cut='#eda352',lit='#ffce6f';
  function post(c,x,y,h,a=5){
    rect(c,shadow,x-floor(a/2)-1,y-h,a+2,h);
    rect(c,bark,x-floor(a/2),y-h+1,a,h-1);
    rect(c,wood,x-floor(a/2),y-h+1,2,h-1);
    rect(c,'#e4904c',x-floor(a/2),y-h+1,1,h*.55);
    rect(c,cut,x-floor(a/2),y-h,a,2);
    for(let i=0;i<2;i++){
      rect(c,shadow,x-floor(a/2)-1,y-h+4+i*3,a+2,3);
      rect(c,'#a4693b',x-floor(a/2)-1,y-h+4+i*3,a+1);
      rect(c,lit,x-floor(a/2),y-h+4+i*3,2)
    }
  }
  function fence(c,x,n){
    for(let j=0;j<n;j++){
      let a=x+j*22;
      if(j<n-1){
        for(let k=0;k<2;k++){
          rect(c,shadow,a,196+9*k,23,6);
          rect(c,bark,a,197+9*k,23,3);
          rect(c,'#ad5635',a,197+9*k,23)
        }
      }
      post(c,a,213,j%2?21:24,4)
    }
  }
  function lodge(c,x,t,n,smokeStrength=1,power=1){
    villageArt.smoke(c,x-25,123,t+.45,.93,smokeStrength);
    drawLodge(c,x,214,t,n);
    if(!power){
      // Shutter the upstairs and kitchen. Leave one porch light burning.
      rect(c,'#241d3cce',x-43,187,13,12);
      rect(c,'#241d3cce',x+7,155,11,11);
      poly(c,'#241d3cce',[x+8,155,x+12,150,x+17,155]);
      rect(c,'#6780a5',x-42,188,1,4);
      rect(c,'#6780a5',x+15,157,1,2)
    }
    for(let [u,v,a] of [[-37,-21,32],[12,-54,27],[12,-22,25],[35,-21,24]]){
      const strength=power||(u===35?.76:u===12&&v===-22?.36:0);
      glow(c,x+u,214+v,a,'#ff7610',strength*(.4+.33*n+.04*sin(u+t*7)));
      glow(c,x+u,214+v,12,'#ff9624',strength*(.26+.18*n))
    }
    glow(c,x+23,213,43,'#f6711f',(power||.4)*(.43+.22*n),12)
  }
  function particles(c,w,cam,t,n){
    for(let [a,b,u,v] of motes){
      let x=a-cam*(.82+v*.07)+sin(t*.53+u*3)*9,y=b+sin(t+v*7)*7;
      if(abs(x)>w*.5+12)continue;
      let l=.5+.5*sin(t*2.3+u*4);
      if(v<1.9){
        y=111+(b-u+t*(v*2+6))%106;x+=sin(y*.17)*5;
        c.globalAlpha=.65*(1-n*.56);rect(c,v<.9?'#e66c34':'#ffbb54',x,y,2,1);rect(c,'#cd492c',x+1,y+1)
      }else if(l>.1){
        c.globalAlpha=l*(y<130?.47:.96);
        glow(c,x,y,6,n>.4?'#85ffcd':'#ff9b18',.76);
        rect(c,n>.4?'#b3ffdb':'#ffef88',x,y,v>5.6?2:1,1)
      }
    }
    c.globalAlpha=1
  }
  // Small birds return to the same posts after the keeper has passed.
  // Use seconds on the world clock so crossing at a gallop cannot
  // accelerate their wingbeats or snap them straight back to the fence.
  const perches=[[-113,189],[99,189],[923,190]];
  const flocks=new WeakMap();
  function birds(c,w,cam,t,g,still=false){
    let flock=flocks.get(g);
    if(!flock||flock.clock>t){
      flock=perches.map(()=>({start:-9,until:-9,dir:1}));flocks.set(g,flock)
    }
    flock.clock=t;
    for(let i=0;i<perches.length;i++){
      const [x,y]=perches[i],b=flock[i],d=x-g.x;
      if(!still&&abs(d)<(g.mounted?47:33)+(g.swing?30:0)){
        if(t>b.until+.85){b.start=t;b.dir=d<0?-1:1}
        if(t<=b.until)b.until=t+.98;
        else if(t===b.start)b.until=t+1.65
      }
      if(abs(x-cam)>w/2+155)continue;
      const k=still?0:smooth(0,1.24,t-b.start)*(1-smooth(0,.85,t-b.until));
      const away=t<=b.until;
      const face=k>.002?(away?b.dir:-b.dir):sin(t*1.83+3*i)<-.76?1:-1;
      const px=round(x-cam+b.dir*k*(104+8*sin(3*t+i)));
      const py=round(y-4-k*(57+11*i+8*sin(4*t+i))-sin(k*PI)*17);
      c.save();c.translate(px,py);c.scale(face,1);
      const chest=i===2?'#fff1c0':'#ffb568',wing=i===2?'#5986a2':'#944943';
      if(k<.01){
        rect(c,shadow,-1,2,1,2);rect(c,shadow,1,2,1,2)
      }
      line(c,shadow,-3,0,-7,-2,2);rect(c,wing,-6,-1,3);
      oval(c,shadow,0,0,4,3);oval(c,chest,0,0,3,2);
      const head=k<.01&&sin(t*4.3+i)>.9?0:-2;
      oval(c,shadow,2,head,2,2);rect(c,lit,4,head,2);
      rect(c,'#fff2d0',2,head-1);
      if(k>.01){
        const beat=round(5*sin(t*28+i));
        line(c,shadow,-1,0,-4,beat,2);line(c,wing,-1,-1,-4,beat)
      }else{oval(c,wing,-2,-1,2,1);rect(c,'#d6bd91',-3,-1,2)}
      c.restore()
    }
  }
  function brook(c,w,cam,t,n){
    // Slow schools of goldfish swim just below the reflected roofline.
    for(let i=0;i<4;i++){
      const cycle=t*.29+i*2.1,face=cos(cycle)>0?1:-1;
      const u=round(77+i*253+112*sin(cycle)-cam*1.06);
      if(abs(u)>w/2+38)continue;
      c.save();c.translate(u,round(272+10*cos(t*1.4+i)));c.scale(face,1);
      for(let j=0;j<2;j++){
        const x=-19*j,y=round(j*10+1.6*sin(t*2.4+j));
        c.globalAlpha=.39-.19*n;
        oval(c,'#f78f51',x,y,5-j,1);
        const sway=round(sin(t*8+3*j));
        rect(c,'#eb8050',x-7+j,y+sway-1,2,3);
        rect(c,'#fff3c7',x+2,y-1,2);
        c.globalAlpha=.22;
        rect(c,'#ffe6a1',x-13,y-3,7);
        rect(c,'#8498db',x-10,y+3,6)
      }
      c.restore()
    }
  }
  return {particles,lodge,fence,birds,brook}
})();

