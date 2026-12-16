'use strict';
// The belfry, the hearth and the knock. Every motion is sampled in seconds
// so replay, a late frame or skipping a shot never changes a run or its RNG.
const prologue=(()=>{
  const duration=16;
  const lines=[
    [.5,4.8,'The night the first island fell,\nnot a single bell rang.'],
    [5.8,9.7,'Now our last ember burns low.\nOur Sanctuary will fall with it.'],
    [10.8,15.6,'Nell knocked before daybreak.\n“Quick. We’re down to one coal.”']
  ];
  const dark='#120f24',rock='#24203e',ivy='#1c4a54',sun='#fff6bc',gold='#ffbc63',
    stone='#5b4b73',lit='#c58179',roof='#813d54',fire='#ff632d',blue='#67eaff';
  const reduced=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  let shards,stage;
  // Bake the five independent pieces. Render their windows, pennants, water
  // and support beams live, each attached to its own piece as it falls.
  function church(){
    function shard(idx){
      const z=sheet(96,222),r=randomSeed(34967+idx*277),windows=[];
      const k=abs(idx),w=[25,17,12][k],x=[0,41,69][k]*Math.sign(idx);
      z.translate(48,138);
      function post(x,y,h,d){
        rect(z,dark,x-d,y,2*d+1,h);
        rect(z,stone,x-d+1,y,2*d-1,h-1);
        rect(z,rock,x-d+1,y,d,h-1);
        rect(z,lit,x+d-1,y+1,1,h-2);
        for(let i=y+6;i<y+h-3;i+=5)rect(z,rock,x-d+1,i,d+r(0,d));
        for(const v of [y,y+4,y+h-4]){
          rect(z,dark,x-d-2,v,2*d+5,4);
          rect(z,stone,x-d-1,v+1,2*d+3,2);
          rect(z,lit,x-d,v+1,2*d+1)
        }
      }
      function spire(x,y,wide,h){
        for(let j=0;j<=h;j++){
          const d=round(wide*Math.pow(j/h,1.65)),v=y-h+j;
          rect(z,dark,x-d-1,v,2*d+3);
          rect(z,roof,x-floor(d*.35),v,d+floor(d*.35)+1);
          rect(z,j%6?lit:gold,x+d,v);
          if(j%6===0)rect(z,'#512f52',x-d,v,2*d)
        }
        rect(z,dark,x-wide-2,y,2*wide+5,4);
        rect(z,lit,x-wide-2,y,2*wide+5);rect(z,gold,x+wide-4,y,8);
        line(z,dark,x,y-h-7,x,y-h+5);rect(z,gold,x,y-h-7,1,6);
        rect(z,sun,x-1,y-h-6,3)
      }
      function pane(u,v){
        rect(z,dark,u-2,v,5,8);rect(z,dark,u-1,v-2,3,2);
        rect(z,lit,u-2,v+7,5);windows.push([u,v,r(0,1)])
      }
      // Fractured slate with gold seams, outcrops and trailing roots.
      for(let i=-w;i<=w;i+=3){
        const h=round((1-abs(x+i)/104)*r(37,79)),q=round(r(3,8));
        poly(z,dark,[i,-3,i+q,0,i+q-1,h*.7,i+1,h,i-1,h*.65]);
        poly(z,rock,[i,-3,i+q,0,i+2,h*.81]);
        line(z,stone,i+q,0,i+2,h*.55);
        if(r()>.6)line(z,lit,i+q,0,i+q-1,h*.20)
      }
      for(let i=-w;i<w;i+=3){
        const h=round(r(4,26));
        line(z,ivy,i,1,i+round(r(-4,4)),h);
        rect(z,i%2?'#398078':ivy,i,h-3,2,4);
        if(i%4===0)rect(z,'#90c38e',i,h,2)
      }
      if(k===2){
        for(let j=0;j<4;j++){
          const u=-10+6*j,h=r(15,34);
          poly(z,dark,[u-6,-2,u,-h,u+6,-2]);
          for(let v=-h+5;v<0;v+=4){
            const a=3+v/h*2;
            oval(z,ivy,u,v,a*1.36,5);rect(z,'#40736c',u+a,v-2,2,3)
          }
        }
        post(4,-17,16,5);spire(4,-18,6,10);pane(4,-12)
      }else if(k===1){
        const h=idx>0?-43:-34;
        post(-8,h+6,-h-5,6);spire(-8,h+6,9,14);
        post(7,h,-h-3,8);spire(7,h,10,24);
        for(const v of [h+8,h+20]){
          pane(3,v);pane(10,v);pane(-8,v)
        }
        for(let i=0;i<20;i++){
          const u=r(-15,13),v=r(-9,0);
          oval(z,ivy,u,v,5,4);rect(z,'#618f71',u,v-4,4)
        }
      }else{
        post(0,-43,42,21);
        for(const u of [-14,-7,0,7,14])for(const v of [-32,-17])pane(u,v);
        for(const d of [-1,1]){
          post(17*d,-80,39,4);
          post(21*d,-54,51,3);
          spire(21*d,-55,5,11)
        }
        // The tinted arch opens onto the sky. The brass bell never swings.
        for(let a=-20;a<=20;a++){
          const v=-60-round(Math.sqrt(400-a*a));
          rect(z,rock,a,-81,1,7+round(abs(a)*.3));
          rect(z,stone,a,v-2,1,4);rect(z,lit,a,v+1)
        }
        spire(0,-82,24,32);
        line(z,dark,0,-78,0,-68,2);
        for(let i=0;i<16;i++){
          const u=round(5+5*(i/15)**3),v=-69+i;
          rect(z,dark,-u-1,v,u*2+3);rect(z,'#ab5c39',-u,v,u*2+1);
          rect(z,'#69364b',-u,v,u-1);rect(z,gold,u-3,v,3);
          if(i===2||i===11)rect(z,gold,-u,v,u*2+1)
        }
        oval(z,dark,0,-52,4,3);oval(z,'#c88743',0,-52,3,2);
        rect(z,dark,-13,-54,27,4);rect(z,gold,-12,-53,25);
        for(let i=-22;i<21;i+=3){
          const y=-43+round(r(1,11));
          rect(z,ivy,i,-43,2,y+43);
          if(i%2)rect(z,'#419074',i,y,2,3)
        }
        for(const d of [-1,1]){
          line(z,dark,d*14,-72,d*14,-48,3);
          rect(z,'#933946',d*14,-70,2,19);rect(z,gold,d*14,-53,2)
        }
      }
      for(let i=-w;i<w;i+=5){
        rect(z,dark,i,-4,6,8);rect(z,stone,i,-3,4,5);
        rect(z,lit,i,-3,5);rect(z,ivy,i,-5,5,2);
        rect(z,i%2?'#73b777':'#c1cb86',i,-6,r(1,4))
      }
      return {pic:z.canvas,x,idx,windows}
    }
    return [-2,2,-1,1,0].map(shard)
  }
  function pennant(c,x,y,t){
    for(let j=0;j<18;j++){
      const v=round(y+1.4*sin(.63*j-4*t)-j*.14),d=j<12?6:round((18-j)*1.1);
      rect(c,roof,x+j,v,1,d);rect(c,j%7?'#f35d4d':gold,x+j,v,1,Math.min(d,2))
    }
  }
  function drop(c,t,top){
    shards??=church();
    const release=smooth(2.25,3.22,t),pulse=1-release;
    const rumble=sin(t*40)*pulse*release*4;
    const fall=reduced?.matches ? .15:1;
    c.save();c.translate(round(rumble*fall),round(top+1.7*sin(t*1.5)));
    // The supporting threads unravel from below the island before it falls.
    for(let i=-3;i<=3;i++){
      const u=i*4+round(sin(i+t*2)*5);
      glow(c,u,75,11,blue,pulse*.26,83);
      const col=i%2?'#5ce9ff7a':'#d3ffed90';
      rect(c,col,u,0,1,round(pulse*136))
    }
    glow(c,0,32,88,blue,.34*pulse);
    for(const {pic,x,idx,windows} of shards){
      const k=abs(idx),s=Math.max(0,t-(3.68-.33*k+idx*.082));
      const dir=Math.sign(idx),dx=x+dir*12*s*s*fall,dy=(89+12*k)*s*s*fall;
      const flick=1-smooth(1.6+.14*k,3.36-.24*k,t);
      c.save();c.translate(round(dx),round(dy));
      c.drawImage(pic,-48,-138);
      for(const [u,v,delay] of windows){
        const intensity=1-smooth(1.77+delay,2.37+delay,t);
        if(intensity<.02)continue;
        c.globalAlpha=intensity;
        rect(c,lit,u-1,v,3,6);rect(c,gold,u,v,2,5);rect(c,sun,u,v,1,3);
        glow(c,u,v+2,10,fire,.48)
      }
      c.globalAlpha=1;
      if(!k){
        pennant(c,1,-119,t);
        glow(c,0,-61,23,gold,.54*flick);
        for(const d of [-1,1])glow(c,d*12,-14,36,fire,.46*flick);
        // The last spark hangs in place when the stone drops away.
        const f=clamp((t-3)*5);
        c.globalAlpha=1-f;
        for(const d of [-1,1]){
          line(c,blue,0,12,7*d,19);line(c,blue,7*d,19,13*d,12);
          line(c,sun,0,7,6*d,13);line(c,blue,13*d,12,20*d,15)
        }
        c.globalAlpha=1
      }else if(k===1){
        const q=idx*10;
        rect(c,'#68dcff63',q,0,3,65);
        for(let i=0;i<18;i++){
          const f=(.76*t+i/18)%1;
          c.globalAlpha=1-f;rect(c,'#c3e7ff',q+sin(i*17)*2,f*69,1,round(f*6)+1)
        }
      }
      c.restore()
    }
    // Small fragments separate first. Their different trajectories are all
    // deterministic, independent of display refresh rate.
    for(let j=0;j<76;j++){
      const x=(j*57)%163-81,age=t-2.32-(j%17)*.083;
      if(age<0)continue;
      const u=x+age*8*cos(j*17),v=12+14*cos(j*23)+age*age*(21+j%10*7)*fall;
      if(v>133)continue;
      const size=1+j%4;
      poly(c,rock,[u-size,v,u,v-2,u+size,v,u,v+size+1]);rect(c,stone,u,v-1,size);
      if(j%10===0)rect(c,gold,u,v)
    }
    const ember=smooth(2.7,3.64,t);
    glow(c,0,12,36,blue,.74*(1-ember));
    glow(c,0,12,42,fire,.82*ember);
    const r=4+round(sin(t*4));
    poly(c,ember>.5?gold:blue,[0,12-r*1.6,r,12,0,12+r*1.6,-r,12]);
    oval(c,sun,0,12,1,2);
    c.restore()
  }
  function sparks(c,w,h,t,x,y,r,power,col){
    for(let i=0;i<47;i++){
      const phase=i*.618+t*(.19+.027*(i%7)),a=phase-floor(phase);
      const u=x+(cos(i)*.5+sin(6*a+i*19)*.3)*r*(.22+1.9*a)+r*.5*a,v=y-h*a*.81;
      if(u<-w/2||u>w/2||v<0)continue;
      c.globalAlpha=power*sin(PI*a);
      rect(c,i%4?col:sun,u,v,1,1+i%2);
      if(!(i%4))glow(c,u,v,6,col,.8)
    }
    c.globalAlpha=1
  }
  function first(c,w,h,t){
    const y=round(h*.5),cam=round(-104+(reduced?.matches?2:t)*8);
    c.save();c.translate(0,y-148);
    sanctuaryArt.horizon(c,w,cam,t,1,false);
    rect(c,'#121e43a0',-floor(w/2),-120,w,h+200);
    // The sinking pearl stays registered with the sun on the sky plate.
    const mx=83-round(cam*.095),f=.6-.35*smooth(1.9,4.9,t);
    glow(c,mx,92,84,'#88b5ff',f);glow(c,mx,92,35,'#b4e8ff',f);
    c.globalAlpha=f;
    oval(c,'#cbebfe',mx,92,22);oval(c,'#f3ffff',mx-1,91,20);
    for(let i=0;i<3;i++)rect(c,'#bbcce9',mx-16+i*6,104+i*3,47-i*4);
    c.globalAlpha=1;
    for(let i=0;i<3;i++){
      const q=t-.8-1.37*i;
      if(q<0||q>.8)continue;
      const x=round((i%2?1:-1)*(75+i*26)-q*31),y=round(16+q*21);
      for(let j=0;j<16;j++){
        c.globalAlpha=(1-j/16)*sin(q*PI/.8);
        rect(c,'#d2e4ff',x+j,y-j*2/3)
      }
      c.globalAlpha=1
    }
    for(let j=0;j<54;j++){
      const u=(j*167+37)%858-429,v=(j*53+234)%204-106;
      c.globalAlpha=.56+.34*sin(j+t*2.5);
      if(j%12===0)speck(c,u,v,1,blue);else rect(c,'#94c2ee',u,v)
    }
    c.globalAlpha=1;
    glow(c,0,103,119,'#a4819e',.31);
    drop(c,t,148);
    sanctuaryArt.bank(c,w,cam,t,5,294,-9,.68,.88);
    rect(c,vertical(c,216,324,[[0,'#0d162c00'],[1,'#0d162c']]),-floor(w/2),206,w,196);
    c.restore();
    sparks(c,w,h,t,0,y+25,57,.5*smooth(2.4,4,t),gold)
  }
  // Use a true 2x close-up. The breathing keeper, distant ruins and hearth
  // keep their own animation rates on an integer-grid tracking shot.
  function vigil(c,w,h,t,look){
    const tw=Math.ceil(w/2),th=Math.ceil(h/2);
    if(!stage||stage.canvas.width!==tw||stage.canvas.height!==th)stage=sheet(tw,th);
    const frame=clamp((tw-92)/76);
    const ctx=stage,cam=round(109+(reduced?.matches?0:(t-2.5)*4*frame)),x=135-cam,y=round(th*.39-161);
    const power=1-smooth(.42,4,t);
    ctx.save();ctx.translate(floor(tw/2),y);
    sanctuaryArt.draw(ctx,cam,tw,t+8,{light:1,haven:{}});
    ctx.globalAlpha=.7-.24*power;rect(ctx,'#101432',-floor(tw/2),-y,tw,th);
    ctx.globalAlpha=1;
    const hero=round(88-frame*5)-cam;
    oval(ctx,'#100e2199',hero,218,16,2);
    drawHero(ctx,hero,218,t,0,0,1,look,0,-1,null);
    glow(ctx,hero+8,194,16,'#ff7236',.1+.23*power,22);
    const gem=161+round(2*sin(2*(t+8)));
    glow(ctx,x,gem,69,fire,.17+.35*power);
    glow(ctx,x,gem,23,gold,.29+.49*power);
    glow(ctx,x,178,57,fire,.26+.26*power,34);
    const s=round(2+4*power);
    poly(ctx,gold,[x-s,gem,x,gem-s-1,x+s,gem,x,gem+s+1]);
    oval(ctx,sun,x,gem,s*.5,s*.76);
    ctx.restore();
    c.drawImage(ctx.canvas,-floor(w/2),0,tw*2,th*2);
    sparks(c,w,h,t,2*x,2*(y+175),52,.28+.65*power,gold)
  }
  // Nell is the first person the keeper sees. Follow the last few steps
  // to the door, matching the three contacts to the sound of her knock.
  function knock(c,w,h,t){
    const zoom=h>=370?4:3,tw=Math.ceil(w/zoom),th=Math.ceil(h/zoom);
    if(!stage||stage.canvas.width!==tw||stage.canvas.height!==th)stage=sheet(tw,th);
    const cam=round(9-20*smooth(0,4.7,t)),lift=round(.57*th)-203,ctx=stage;
    const step=smooth(0,1.2,t),x=round(22-26*step)-cam;
    const hit=Math.max(...knocks.map(at=>1-smooth(0,.13,abs(t+10.3-at))));
    ctx.save();ctx.translate(floor(tw/2),lift);
    sanctuaryArt.draw(ctx,cam,tw,t,{light:.78,haven:{},campaign:{stage:0}});
    rect(ctx,'#15274d67',-floor(tw/2),-lift,tw,th);
    glow(ctx,-cam-10,192,29,fire,.16);
    ctx.save();ctx.translate(x,215);
    residents.draw(ctx,{role:'gardener',dir:-1,action:step<1?'walk':'idle'},t);
    if(step===1&&t<2.35){
      const hand=-8-round(hit*3);
      line(ctx,dark,-4,-11,hand,-18,4);line(ctx,ivy,-4,-11,hand,-18,2);
      rect(ctx,dark,hand-2,-20,4,4);rect(ctx,'#fdb074',hand-1,-19,2,2)
    }
    ctx.restore();
    lastMorning.shower(ctx,cam,tw,t,-lift,.89);
    ctx.restore();
    c.drawImage(ctx.canvas,-floor(w/2),0,tw*zoom,th*zoom)
  }
  const knocks=[11.6,11.87,12.32];
  function draw(c,w,h,time,look={style:6,hair:0,skin:0,cloak:0}){
    const t=clamp(time,0,duration),firstCut=5.2,lastCut=10.3;
    const a=t<firstCut?0:t<lastCut?firstCut:lastCut;
    const b=t<firstCut?firstCut:t<lastCut?lastCut:duration;
    c.save();c.imageSmoothingEnabled=false;c.translate(floor(w/2),0);
    const x=-floor(w/2);
    rect(c,dark,x,0,w,h);
    if(t<firstCut)first(c,w,h,t);
    else if(t<lastCut)vigil(c,w,h,t-a,look);
    else knock(c,w,h,t-a);
    rect(c,vertical(c,0,h,[[0,'#0a092887'],[.16,'#0a092800'],[.63,'#0a092800'],[.8,'#0c0c21c0'],[1,'#0c0c21ea']]),x,0,w,h);
    const fade=1-smooth(a,a+.57,t)*smooth(b,b-.53,t);
    if(fade>0){c.globalAlpha=fade;rect(c,dark,x,0,w,h)}
    c.restore()
  }
  return {duration,lines,draw,knocks}
})();
