'use strict';
// The keep joins the fight at two-thirds health. One clock controls both the
// painting and the collisions. Amber marks a jump, red a full-height strike.
const royal=(()=>{
  const ground=218,shadow='#1a0e23',ivory='#fffad9',ruby='#ff4f59',amber='#ffba38',aqua='#7effee';
  const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)');
  const titles=['The last toll','King tide','Choir of teeth','Crown peal','The last ferry','Echo chamber'];
  function pattern(g,a,town){
    const id=a.index,size=town.size||0;
    const aid=Number(!!town.silenced)+Number(town.breach==='roof'||town.breach==='tunnel');
    const x=round(g.x),left=town.gate,right=2360,sign=x<(left+right)/2?1:-1;
    const time=1.05+.11*aid-.05*size;
    const s={id,title:titles[a.site>3?id+3:id],age:0,time,hot:.15,marks:[],left,right,spent:false,
      recovery:.45+.19*aid,interval:4.4-.5*size+.77*aid};
    function column(u,r,delay=0){
      if(u+r>left&&u-r<right)s.marks.push({x:u,r,delay})
    }
    if(id===0){
      // The magistrate's bell falls where the player was when it rang.
      // Extra bells in larger halls catch a panicked full-distance roll.
      const r=28+size*2-aid*4;
      column(x,r);
      const delay=a.site===4?.94:0;
      if(size>aid)column(x+sign*89,r,delay);
      if(size>aid+1)column(x-sign*89,r,delay)
    }else if(id===1){
      // A golden warning along the entire waterline except for a dry island.
      // Walking into it is always possible, even without a dodge or a mount.
      s.shoal=x+sign*(44+3*size);
      s.safe=20-size*2+6*aid;
      s.height=18+2*size-3*aid
    }else{
      // Two chords interlock. After the first closes, step into a vacated
      // column before the next chord strikes. Sabotage breaks the harmony.
      const r=14+size-aid*2;
      column(x,r);
      if(a.site===6&&!aid)column(x,r+7,.96);
      for(const d of [-1,1]){
        column(x+d*68,r);
        if(size>aid)column(x+d*136,r);
        if(size===2&&aid===0){
          column(x+d*34,14,.82);column(x+d*102,14,.82)
        }
      }
    }
    s.marks.sort((a,b)=>a.delay-b.delay||a.x-b.x);
    s.delay=s.marks.at(-1)?.delay||0;
    s.end=s.time+s.delay+.43;
    return s
  }
  function arena(g){
    const a=g.drop?.raid,town=a?.town;
    if(!town||a.defense||a.defeated||town.lane!=='street'||!town.breach||g.x<=town.gate)return null;
    return g.enemies.find(e=>e.boss&&!e.gone&&e.hp>0&&e.hp<=e.max*2/3)
  }
  function tick(g,dt,hit,emit=()=>{}){
    const a=g.drop?.raid,town=a?.town;
    if(!town||g.mode!=='play'||g.active===false||g.drop.arrival>0)return;
    const boss=arena(g);
    if(!boss){town.royal=null;return}
    let s=town.royal;
    if(!s){
      boss.royalWait=Math.max(0,(boss.royalWait||0)-dt);
      if(boss.royalWait||boss.wake>0)return;
      // Finish the current attack, including delayed projectiles, before
      // borrowing the normal encounter's casting gap. Walking stays live.
      g.tellGap=Math.max(g.tellGap||0,.1);
      if(g.enemies.some(e=>!e.gone&&(e.cast||e.dash)))return;
      if(g.hazards.some(h=>!h.spent&&(h.v?(h.x-g.x)*Math.sign(h.v)<32:h.age<.19)))return;
      s=town.royal=pattern(g,a,town);
      emit('sound',['bell','frost','echo'][s.id])
    }
    g.tellGap=Math.max(g.tellGap||0,.1);
    const before=s.age-s.time;
    s.age+=dt;
    const age=s.age-s.time;
    if(before<0&&age>=0){
      emit('sound',['impact','slipstream','thunder'][s.id]);
    }
    if(s.delay&&before<s.delay&&age>=s.delay)emit('sound','impact');
    // Each bell tests only on its own beat. The Ferryman loses his footing
    // if the keeper takes his place on the shoal as the water comes in.
    const bellHit=s.id===0&&s.marks.some(m=>before<m.delay&&age>=m.delay&&abs(boss.x-m.x)<=m.r);
    const ferry=a.site===5&&before<0&&age>=0&&abs(g.x-s.shoal)<=s.safe&&g.lift===0;
    if(bellHit||ferry){
      boss.stagger=Math.max(boss.stagger||0,1.6);
      boss.flash=.18;
      emit('spark',boss.x,ferry?aqua:amber)
    }
    if(!s.spent&&age>=0){
      const touches=s.id===1?
        age<s.hot&&abs(g.x-s.shoal)>s.safe&&g.lift<=s.height:
        s.marks.some(m=>age>=m.delay&&age<m.delay+s.hot&&abs(g.x-m.x)<=m.r);
      // A single contact per cycle, even if the player slips through the
      // first chord with an invulnerable dodge. Keep riposte and wards live.
      if(touches){s.spent=true;hit(1);if(g.mode!=='play')return}
    }
    if(s.age>=s.end){
      boss.royalWait=s.interval;
      boss.cd=Math.max(boss.cd||0,s.recovery);
      boss.rest=Math.max(boss.rest||0,s.recovery);
      town.royal=null
    }
  }

  function rail(z,x,r,p,top){
    const y=ground-1,bright=p>.78;
    glow(z,x,y-45,r+19,shadow,.79,72,'source-over');
    rect(z,'#d612412c',x-r,top,r*2+1,y-top);
    glow(z,x,y-12,r+12,ruby,.4+.42*p,45);
    rect(z,shadow,x-r-1,y-1,r*2+3,6);
    rect(z,'#a32a49',x-r,y,r*2+1,4);
    const fill=round(r*p);
    rect(z,ruby,x-fill,y,2*fill+1,3);
    rect(z,ivory,x-fill,y,2*fill+1);
    for(const d of [-1,1]){
      const u=x+r*d;
      for(let j=top;j<y-9;j+=9){
        rect(z,shadow,u-1,j,3,8);rect(z,ruby,u,j,1,7);
        if(j>=y-p*(y-top))rect(z,ivory,u,j+2,1,4)
      }
      rect(z,shadow,u-2,y-8,5,12);
      rect(z,ruby,u-1,y-7,3,10);rect(z,ivory,u,y-7,1,7);
      if(bright)speck(z,u,y,3,ivory)
    }
  }
  function bell(z,x,r,p,age,t){
    const lift=age<0?94*(1-p**8):12*smooth(.06,.32,age);
    const y=ground-5-round(lift),k=round(r*.74),swing=age<0?round(sin(t*12)*3*(1-p)):0;
    rail(z,x,r,p,104);
    for(let b=y-39;b>-10;b-=8){
      rect(z,shadow,x-3,b-7,7,9);rect(z,'#98604f',x-2,b-6,5,7);
      rect(z,'#f3c087',x-2,b-6,1,6);rect(z,shadow,x-1,b-5,3,4);rect(z,'#f9af53',x,b-10,1,6)
    }
    glow(z,x,y-14,42,ruby,.55+.3*p,38);
    oval(z,shadow,x,y-33,6,7);oval(z,'#ffca62',x,y-33,4,5);oval(z,shadow,x,y-33,2,3);
    oval(z,shadow,x+swing,y+1,5,5);oval(z,amber,x+swing,y+1,3,3);
    for(let j=0;j<31;j++){
      const w=round(k*(.28+.29*Math.sqrt(j/30)+.42*(j/30)**6));
      const b=y-31+j;
      rect(z,shadow,x-w-2,b,2*w+5,1);
      rect(z,'#8a3b3d',x-w,b,2*w+1,2);
      rect(z,'#c46535',x-w+1,b,w+2,2);rect(z,'#fcbe50',x-w+2,b,3,2);
      if(j===30||j===27||j===24||j===6){
        rect(z,'#ffc75a',x-w-1,b,2*w+3,2);rect(z,ivory,x-w,b,w,1)
      }
    }
    rect(z,shadow,x-k-1,y,k*2+3,2);rect(z,ivory,x-k+1,y-1,k*2-1,2);
    poly(z,shadow,[x,y-24,x+5,y-16,x,y-9,x-5,y-16]);
    poly(z,ruby,[x,y-22,x+3,y-16,x,y-11,x-3,y-16]);
    speck(z,x,y-16,2,ivory);glow(z,x,y-16,14,ruby,.88);
    if(age>=0)for(const d of [-1,1])for(let j=0;j<11;j++){
      const u=x+d*round(8+age*(35+j*8)),v=ground-5-round((11+j%4*6)*sin(PI*age/.46));
      line(z,j%2?amber:ivory,u,v,u+d*(j%5),v-3)
    }
  }
  function tide(z,s,cam,w,t,p,age){
    const x=s.shoal-cam,r=s.safe,y=ground-1;
    const start=Math.max(-w/2-3,s.left-cam),end=Math.min(w/2+3,s.right-cam);
    const surge=age>=0?s.height:round(4+p*5);
    for(const [a,b] of [[start,Math.min(x-r,end)],[Math.max(start,x+r),end]]){
      if(a>=b)continue;
      rect(z,'#0c1023b8',a,y-s.height,b-a,s.height+4);
      rect(z,'#165782',a,y-surge,b-a,surge+1);
      for(let i=round(a);i<b;i+=3){
        const l=Math.min(3,b-i);
        const h=y-surge-round(2*sin(t*8+i*.15)+sin(t*6-i*.45));
        rect(z,'#36c5df',i,h,l,5);rect(z,aqua,i,h,l,2);rect(z,ivory,i,h,l);
        if(!(i%5))rect(z,'#a0f2ff',i,h-3-(i&3),1,2)
      }
      const n=Math.max(1,floor((b-a)/34));
      for(let j=0;j<n;j++){
        const u=round(a+(b-a)*(j+.5)/n),v=y-13-round(6*p);
        glow(z,u,y-5,27,age<0?amber:aqua,.39+.22*p,26);
        if(age>=0){
          for(let k=-1;k<=1;k++)rect(z,ivory,u+k*7,y-surge-8-sin(age*20+j+k)*5,2,4)
        }else{
          for(const d of [-1,1]){
            line(z,shadow,u-2,v-6,u+d*5-2,v-1,5);
            line(z,amber,u,v-5,u+d*5,v,3);
            line(z,ivory,u,v-5,u+d*5,v)
          }
        }
      }
      rect(z,shadow,a,y-1,b-a,6);
      rect(z,'#995421',a,y,b-a,3);
      rect(z,amber,a,y,(b-a)*p,3);rect(z,ivory,a,y,(b-a)*p)
    }
    // The gap itself is an island of dry stone, marked by cool beacons.
    if(abs(x)>w/2+r+16)return;
    glow(z,x,y,r+7,aqua,.39,12);
    rect(z,shadow,x-r,y,r*2,5);rect(z,aqua,x-r,y,r*2,2);
    for(const d of [-1,1]){
      const u=x+r*d;
      rect(z,shadow,u-2,y-18,5,20);rect(z,aqua,u-1,y-18,3,19);
      rect(z,ivory,u,y-18,1,16);speck(z,u,y-17,3);glow(z,u,y-17,15,aqua,.82)
    }
  }
  function teeth(z,x,r,p,age,t){
    const beat=sin(t*13+x*.01),open=age<0?smooth(.65,1,p):1-smooth(.16,.39,age);
    const y=ground-112+round(open*5),width=9+round(2*beat);
    rail(z,x,r,p,y);
    glow(z,x,y+42,r+21,'#280833',.89,89,'source-over');
    for(const d of [-1,1]){
      const u=x+r*d;
      line(z,'#661934',u,y+15,u,ground-6,2);
      for(let j=0;j<9;j++)rect(z,p>.72?ivory:'#ff9cce',u,y+17+j*10,1,6)
    }
    glow(z,x,y,29,ruby,.62+.26*p,38);
    for(const d of [-1,1]){
      oval(z,shadow,x+d*5,y,width,12);oval(z,'#a0234e',x+d*5,y,width-2,10);
      oval(z,'#ef3e51',x+d*6,y-3,width-5,5);
      rect(z,'#ffabba',x+d*7-1,y-7,2,3)
    }
    poly(z,shadow,[x-width-4,y+4,x+width+5,y+4,x,y+22]);
    poly(z,'#b6234d',[x-width-2,y+3,x+width+2,y+3,x,y+19]);
    oval(z,shadow,x,y+5,9,7);oval(z,ivory,x,y+5,7,5);
    oval(z,'#8d193c',x,y+5,3,4);rect(z,shadow,x,y+2,1,7);rect(z,ivory,x-2,y+3,2,1);
    const bite=age<0?round(open*8):round(46*open);
    for(const d of [-1,1]){
      const a=d<0?ground-1:y+17;
      for(let k=-2;k<=2;k++){
        const u=x+round(k*r*.36),v=a+d*(6+bite+((k+2)%2)*3);
        poly(z,shadow,[u-5,a,u+5,a,u,v+d*3]);
        poly(z,'#c53951',[u-4,a,u+4,a,u,v+d*1]);
        poly(z,ivory,[u-3,a,u+1,a,u,v])
      }
    }
    if(age>=0)glow(z,x,y+65,24,ruby,.76,75)
  }
  function draw(z,g,cam,w,t){
    const s=g.drop?.raid?.town?.royal;
    if(!s||!arena(g))return;
    if(reduced?.matches)t=0;
    z.save();
    const age=s.age-s.time;
    if(s.id===1){
      z.globalAlpha=1-smooth(s.hot,.43,age);
      tide(z,s,cam,w,t,clamp(s.age/s.time),age)
    }else{
      let prior=null;
      for(const m of s.marks){
        const x=round(m.x-cam),life=age-m.delay;
        if(abs(x)>w/2+m.r+37||life>.43||m.delay&&age<.16)continue;
        const p=clamp(1+life/(m.delay?m.delay-.16:s.time));
        z.globalAlpha=1-smooth(s.hot,.43,life);
        if(s.id===0)bell(z,x,m.r,p,life,t);
        else{
          if(prior&&prior.delay===m.delay){
            const from=prior.x-cam+9,to=x-9;
            for(let i=0;i<8;i++){
              const u=i/8,v=(i+1)/8;
              const a=lerp(from,to,u),b=lerp(from,to,v);
              const h=103+9*sin(u*PI)+4*sin(u*tau+t*4);
              const k=103+9*sin(v*PI)+4*sin(v*tau+t*4);
              line(z,shadow,a,h,b,k,4);line(z,'#cc254c',a,h,b,k,2);line(z,'#ff9791',a,h,b,k)
            }
          }
          teeth(z,x,m.r,p,life,t);prior=m
        }
      }
    }
    z.restore()
  }
  return {tick,draw}
})();
