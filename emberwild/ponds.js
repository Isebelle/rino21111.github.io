'use strict';
// Shallow street pools share the same profile as the feet crossing them.
// The riverbed and far reeds precede the cast. Water, mirrored sky and
// splashes come last, clipped to each contour of the basin.
const ponds=(()=>{
  const still=globalThis.gameAccess?.motion||(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)'));
  const banks=new WeakMap(),sides=[-1,1];
  // Deep water, shallows, reflected sky, glint, reed shadow, leaf, flower.
  const colors=[null,
    ['#122439','#155573','#50cec7','#fff5bc','#173344','#83be65','#ff9842'],
    ['#0c1a34','#135771','#43dbc3','#d6fff3','#0d2635','#5bac88','#f1c55d'],
    ['#23163e','#4a3276','#9c9cff','#c3fff4','#281839','#9280c8','#5afddd'],
    ['#1c213b','#345376','#71cddd','#fff9c7','#2b1c35','#d0ad7a','#ed5263'],
    ['#122f3b','#286875','#8bdab8','#fffbb4','#32322b','#b3b24f','#eda949'],
    ['#150e30','#292760','#9895fe','#ffe5bd','#211942','#7e67ba','#ff97c1']
  ];
  let mirror;
  function geometry(g,pool,site){
    const {left,right,level}=pool,x0=Math.ceil(left),x1=floor(right),top=round(level);
    const rows=[],r=randomSeed(96457+site*9311+x0*179),reeds=[];
    for(let x=x0;x<=x1;x++){
      const depth=top-round(terrain.at(g,x));
      for(let i=0;i<depth;i++){
        const spans=rows[i]??=[];
        if(spans.length&&spans[spans.length-1]===x)spans[spans.length-1]=x+1;
        else spans.push(x,x+1)
      }
    }
    for(const d of sides){
      const x=d>0?x0:x1;
      for(let j=0;j<(site===5?10:7);j++){
        const u=round(x+d*r(-9,13)),h=round(r(7,site===5?29:22));
        reeds.push({x:u,y:218-Math.max(top,round(terrain.at(g,u))),h,
          lean:round((u-x)*.43),seed:r(0,6),bloom:j<2})
      }
    }
    const bank={x0,x1,y:218-top,rows,reeds,site,p:colors[site],seed:r(0,6),tracks:new WeakMap()};
    banks.set(pool,bank);return bank
  }
  function stems(c,b,cam,t){
    const {p,site}=b;
    for(const q of b.reeds){
      const a=q.x-cam,y=q.y,x=a+q.lean+round(1.6*sin(t*1.7+q.seed)),h=y-q.h;
      const mid=round((x+a)/2),d=q.lean<0?-1:1;
      line(c,p[4],a,y,mid,y-round(q.h*.6),2);
      line(c,p[4],mid,y-round(q.h*.6),x,h,2);
      line(c,p[5],a,y,x,h);
      line(c,p[4],a,y-1,a-d*5,y-6,2);
      if(!q.bloom)continue;
      if(site===3||site===6){
        // The submerged choirs have pearl bells. Hushwell's open down.
        const side=site===3?-1:1;
        glow(c,x,h,9,p[6],.47);
        for(let j=0;j<5;j++){
          rect(c,p[4],x-j,h+j*side,j*2+2,2);
          if(j>0)rect(c,p[6],x-j+1,h+j*side,2*j)
        }
        rect(c,p[3],x,h+side*3,2,3)
      }else if(site===4){
        for(const s of sides)oval(c,p[6],x+s*2,h,2,2);
        rect(c,p[3],x,h,2,2)
      }else{
        const width=site===5?3:2;
        rect(c,p[4],x-1,h-7,width+2,9);rect(c,p[6],x,h-6,width,7);
        rect(c,p[3],x,h-6,1,4)
      }
    }
  }
  function back(c,cam,W,t,g){
    const profile=terrain.profile(g);
    if(!profile?.ponds.length)return;
    cam=round(cam);if(still?.matches)t=0;
    for(const pool of profile.ponds){
      if(pool.right<cam-W/2-22||pool.left>cam+W/2+22)continue;
      const b=banks.get(pool)||geometry(g,pool,profile.site);
      const {p,rows,y}=b;
      stems(c,b,cam,t);
      for(let j=0;j<rows.length;j++){
        const row=rows[j];
        for(let i=0;i<row.length;i+=2){
          const l=row[i]-cam,r=row[i+1]-cam;
          rect(c,j===0?p[2]:j<=2?p[1]:p[0]+'d8',l,y+j,r-l);
          for(const edge of [l,r-1])rect(c,p[2]+'82',edge,y+j)
        }
      }
    }
  }
  // The source is the small section of rendered scene above this pool.
  // One copy also includes nearby players, local plants and passersby.
  function water(c,b,cam,w,t){
    const {p,rows,y,x0,x1,seed}=b,n=rows.length;
    const matrix=c.getTransform?.(),ox=round(matrix?.e??floor(w/2));
    const oy=round(matrix?.f??(typeof offset==='number'?offset:0));
    const lo=Math.max(x0-cam,-ox),hi=Math.min(x1-cam+1,w-ox);
    if(hi<=lo||!n)return;
    const width=hi-lo,sky=Math.min(n*6,y+oy);
    if(!mirror||mirror.canvas.width<width||mirror.canvas.height<n)mirror=sheet(Math.max(256,width),Math.max(16,n));
    mirror.drawImage(c.canvas,lo+ox,y+oy-sky,width,sky,0,0,width,n);
    const alpha=c.globalAlpha;
    for(let j=0;j<n;j++){
      const ripple=sin(t*1.65+j*.86+seed)+sin(j*1.83-t*1.3);
      const row=rows[j],shift=round(ripple*(.35+j/n));
      for(let k=0;k<row.length;k+=2){
        const l=Math.max(lo,row[k]-cam),r=Math.min(hi,row[k+1]-cam);
        if(l>=r)continue;
        c.globalAlpha=alpha*(j===0?.68:.29);
        rect(c,j<3?p[2]:p[1],l,y+j,r-l);
        const src=Math.max(l,l-shift),end=Math.min(r,r-shift);
        c.globalAlpha=alpha*(.36-.14*j/n);
        if(end>src)c.drawImage(mirror.canvas,src-lo,n-1-j,end-src,1,src+shift,y+j,end-src,1);
        c.globalAlpha=alpha;
        // Keep broken glints anchored to the water rather than the camera.
        const size=row[k+1]-row[k];
        for(let i=0;i<size/37;i++){
          const f=seed+j*9.78+i*32.16,light=sin(f+t*1.5);
          const start=row[k]-cam+round((i+.5+.31*sin(f))*size/Math.ceil(size/37)+ripple);
          const a=Math.max(l,start-5),v=Math.min(r,start+2+round(4*light));
          if(v>a)rect(c,light>.84?p[3]+'c2':p[2]+'81',a,y+j,v-a)
        }
      }
    }
    c.globalAlpha=alpha
  }
  function pad(c,p,x,y,blossom){
    oval(c,p[4],x,y,6,2);oval(c,p[5],x,y-1,5,1);
    rect(c,p[3],x-3,y-2,4);rect(c,p[4],x+1,y,4);
    if(blossom){
      for(const d of sides)line(c,p[6],x,y-3,x+3*d,y-5,2);
      rect(c,p[3],x,y-6,2,4)
    }
  }
  function wildlife(c,b,cam,t,g){
    const {x0,x1,y,p,seed,site,rows}=b,n=x1-x0;
    if(n<44||rows.length<4)return;
    const x=x0-cam+round(n*.23),v=y+2;
    // Keep both ends of a floating pad inside the submerged contour.
    if(terrain.water(g,x+cam-6)>=4&&terrain.water(g,x+cam+6)>=4){
      const frog=site===2||site===5;
      pad(c,p,x,v,!frog);
      if(frog){
        const phase=(t*.18+seed)%1;
        if(phase<.72){
          const f=smooth(.63,.72,phase),hop=round(f*Math.min(23,.32*n));
          const a=x+hop,h=v-3-round(9*sin(f*PI));
          oval(c,p[4],a,h-1,4,3);oval(c,p[5],a,h-1,3,2);
          rect(c,p[4],a+2,h-5,3,4);rect(c,p[3],a+3,h-4);
          rect(c,p[3],a,h,4)
        }
      }
    }
    const u=x0-cam+round(n*.76);
    if(n>=94&&terrain.water(g,u+cam-6)>=5&&terrain.water(g,u+cam+6)>=5)pad(c,p,u,y+3,true);
    // A shoal in the deep middle, scattering away from the keeper.
    for(let i=0;i<(n>120?3:2);i++){
      const phase=t*.73+seed+i*.37,mid=x0+n*.5;
      let a=round(mid+n*(.19*sin(phase)+(i-1)*.066));
      if(!still?.matches&&abs(a-g.x)<21&&g.lift<12)a+=round((a-g.x)*.53);
      const depth=round(terrain.water(g,a));
      if(depth<6||terrain.water(g,a-6)<5||terrain.water(g,a+6)<5)continue;
      const d=cos(phase)>0?-1:1,h=y+3+round((depth-6)*(.5+.42*sin(phase*2)));
      a-=cam;
      rect(c,p[6]+'bb',a-2,h,5,2);rect(c,p[2],a-2,h,3);
      rect(c,p[3],a-d*2,h);rect(c,p[6],a+d*3,h+round(sin(t*7+i)),2,2)
    }
    if(site!==2&&site!==5){
      const a=round(x0+n*(.6+.25*sin(seed+t*.82)))-cam,h=y-13+round(4*sin(t*2.4+seed));
      const k=round(2*sin(t*19));
      glow(c,a,h,6,p[2],.34);
      for(const d of sides)line(c,p[3],a,h,a+d*3,h-1+k);
      rect(c,p[4],a,h-1,1,5);rect(c,p[6],a,h,1,2)
    }
  }
  function wake(c,b,cam,t,g){
    if(still?.matches||!Number.isFinite(g.x))return;
    const {x0,x1,y,p,rows,tracks}=b,key=g.drop||g;
    const depth=terrain.water(g,g.x),wet=g.x>=x0&&g.x<=x1&&depth>1&&g.lift<depth;
    let state=tracks.get(key);
    if(!state||state.time>t||state.time<t-.6){
      state={last:g.x,time:t,wet:wet&&!g.v&&!g.landing&&!(g.vy<0),list:[]};tracks.set(key,state)
    }
    const landed=wet&&!state.wet&&(g.vy<0||g.landing>0);
    if(wet&&(!state.wet||abs(state.last-g.x)>14)||!wet&&state.wet&&g.vy>0){
      state.list.push({x:wet?g.x:state.last,t,landed});
      if(state.list.length>6)state.list.shift();
      state.last=g.x
    }
    state.time=t;state.wet=wet;
    if(wet){
      const l=Math.max(rows[0][0],round(g.x)-8),r=Math.min(rows[0][1]-1,round(g.x)+8);
      rect(c,p[3],l-cam,y,r-l+1)
    }
    const alpha=c.globalAlpha;
    for(const a of state.list){
      const elapsed=t-a.t;
      if(elapsed<0||elapsed>=.62)continue;
      const radius=(a.landed?39:22)*Math.sqrt(elapsed);
      c.globalAlpha=alpha*(1-elapsed/.62);
      for(const side of sides){
        const x=round(a.x+side*radius);
        if(x>x0+2&&x<x1-2){
          const h=Math.min(4,floor(terrain.water(g,x-2))-1,floor(terrain.water(g,x+2))-1);
          if(h>=0)rect(c,p[2],x-cam-2,y+h,5)
        }
        for(let j=0;j<(a.landed?5:2);j++){
          const k=elapsed/((a.landed?.29:.18)+.022*j);
          if(k>=1)continue;
          const u=round(a.x+side*(4+k*(6+3*j)));
          if(!rows[1]||u<rows[1][0]||u+1>=rows[1][1])continue;
          const height=(a.landed?13:6)+3*sin(j*1.7);
          rect(c,j%2?p[3]:p[2],u-cam,y-4*height*k*(1-k),2,2)
        }
      }
    }
    c.globalAlpha=alpha
  }
  function front(c,cam,W,t,g){
    const profile=terrain.profile(g);
    if(!profile?.ponds.length)return;
    cam=round(cam);if(still?.matches)t=0;
    for(const pool of profile.ponds){
      if(pool.right<cam-W/2||pool.left>cam+W/2)continue;
      const b=banks.get(pool)||geometry(g,pool,profile.site);
      if(!b.rows.length)continue;
      water(c,b,cam,W,t);wildlife(c,b,cam,t,g);
      if(g.x>b.x0-40&&g.x<b.x1+40)wake(c,b,cam,t,g)
    }
  }
  return {back,front}
})();
