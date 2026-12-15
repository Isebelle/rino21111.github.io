'use strict';
// One timed object per proc. All secondary motion comes from the object's
// normalized age, so hit-stop and pauses work the same as the combat sprites.
window.aura=(()=>{
  const reduce=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  const sides=[-1,1],white='#fffde1',night='#21132b';
  const elevation=(g,x)=>g&&typeof terrain!=='undefined'?round(terrain.at(g,x)):0;
  // Duration, shadow, edge, highlight.
  const styles={
    ember:[.36,'#dc3927','#ff8d25','#fff696'],
    chill:[.39,'#377bf4','#63e0ff','#e7ffff'],
    venom:[.43,'#8f36b8','#da6fff','#fff3a0'],
    ward:[.4,'#309dd1','#55f4dc','#eefffc'],
    siphon:[.36,'#d62865','#ff7a91','#fff6c7'],
    arc:[.22,'#4860f8','#88dfff','#ffffff'],
    prism:[.31,'#8f48f9','#8ef6ff','#fffffc'],
    stun:[.36,'#e9652d','#ffb434','#fff694'],
    comet:[.36,'#b74add','#ff9687','#fffbce'],
    void:[.42,'#6123c2','#cb72ff','#faebe9'],
    root:[.42,'#318863','#97e64f','#fff99a'],
    rush:[.27,'#df3266','#ff9656','#fff8ab'],
    peal:[.52,'#b55a32','#ffbf51','#fff9b5'],
    cinderstep:[.34,'#9f212b','#ff6431','#ffdd5b'],
    wingbeat:[.43,'#5063bb','#59dfe6','#e3ffff'],
    undertide:[.68,'#2953b3','#49cdef','#c5fff8'],
    briarfall:[.42,'#671f75','#dd8af9','#e0ff95'],
    skybreak:[.37,'#5748bb','#a9c3ff','#fffbd6'],
    level:[1.05,'#e06824','#ffcd4f','#fffde0'],
    find:[.78,'#e98327','#ffff8e','#ffffff']
  };
  function trigger(fx,x,data){
    const id=data.id,style=styles[id];
    if(!Array.isArray(style)||!Number.isFinite(x))return;
    // Repeated area hits share a burst. Keep the on-screen budget independent
    // of attack speed and of the number of targets gathered by a pull.
    let n=0;
    for(let i=fx.length-1;i>=0;i--){
      const a=fx[i];
      if(a.kind!=='aura')continue;
      if(a.id===id&&a.age<.06&&abs(a.x-x)<7&&a.to===data.to)return;
      if(++n>=14&&id!=='level'&&id!=='find')return
    }
    const y=Number.isFinite(data.y)?data.y:199;
    fx.push({kind:'aura',id,x,y,life:style[0],age:0,dir:data.dir<0?-1:1,
      to:data.to,dx:Number.isFinite(data.to)?clamp(data.to-x,-660,660):0,
      toY:Number.isFinite(data.toY)?data.toY:199,
      color:typeof data.color==='string'&&/^#[0-9a-f]{6}$/i.test(data.color)?data.color:style[2]})
  }
  function star(c,x,y,r,col){
    const b=Math.max(1,round(r*.26));
    rect(c,col,x-b,y-b,b*2+1,b*2+1);
    rect(c,col,x-r,y,2*r+1);rect(c,col,x,y-r-1,1,2*r+3);
    rect(c,white,x,y)
  }
  function kite(c,x,y,u,v,w,a,b){
    // Long, faceted shard with a one-pixel spine.
    const dx=u-x,dy=v-y,d=Math.max(1,Math.sqrt(dx*dx+dy*dy));
    const mid=x+dx*.38,h=y+dy*.38,i=dy*w/d,j=-dx*w/d;
    poly(c,a,[x,y,mid+i,h+j,u,v,mid-i,h-j]);
    line(c,b,mid+i,h+j,u,v)
  }
  function arc(c,x,y,o,k,g){
    const n=clamp(Math.ceil(abs(o.dx)/9),4,24),rise=clamp(abs(o.dx)*.15,6,23);
    const end=o.toY-elevation(g,o.x+o.dx);
    let u=x,v=y;
    for(let i=1;i<=n;i++){
      const f=i/n,bend=sin(f*PI),d=sin(i*11.37+floor(k*3)*.92)*7;
      const a=round(x+o.dx*f),b=round(Math.min(lerp(y,end,f)+bend*(d-rise),210-elevation(g,o.x+o.dx*f)));
      if(i%4===2){
        line(c,'#797ffc',u,v,u+4,v-5);
        line(c,'#89e6ff',u+4,v-5,u+2,v-9)
      }
      line(c,'#4546a5',u-1,v-1,a-1,b-1,3);
      line(c,o.color,u,v,a,b,2);
      line(c,'#ffffff',u,v,a,b);
      if(!(i%4))glow(c,a,b,14,'#447bff',.55);
      u=a;v=b
    }
    star(c,u,v,4,o.color)
  }
  function wings(c,x,y,k){
    const p=1-(1-clamp(k*3.5))**3,drift=16*k*k;
    const base=y-3-drift,spread=1-smooth(.58,1,k)*.28;
    glow(c,x,y-20,59,'#ffac32',.48,57);
    for(const s of sides){
      const start=x+s*10;
      for(let i=4;i>=0;i--){
        const q=clamp(p*1.36-i*.085);
        const u=start+s*(4+(36-i*4)*q*spread),v=base+9+i*1.5-(45-i*8)*q;
        const a=start+s*i,b=base+3+i*2;
        // Layer quills from the inside out, with a detached gold barb.
        poly(c,'#d9642e',[a,b,u-s*4,v+12,u,v,u-s,v+10,a+s*6,b+2]);
        poly(c,i%2?'#ffb345':'#ffdc65',[a,b,u-s*5,v+12,u,v,a+s*6,b+1]);
        line(c,white,a,b,u,v);
        if(q>.68)rect(c,white,u+s*3,v+i,1,3)
      }
      for(let i=0;i<17;i++){
        const f=i/16,angle=f*3.9+k*2.6;
        const a=x+s*round((22+9*p)*cos(angle)),b=round(y+15-f*58-11*k);
        rect(c,i%3?'#ffd270':white,a,b,2,2);
        if(i===16)star(c,a,b,3,white)
      }
      for(let i=0;i<11;i++){
        const f=(i*.39+k*.94)%1,a=x+s*(8+i*3.7+3*sin(i+f*4)),b=y+15-f*79;
        if(i%4===0)speck(c,a,b,1,white);
        else rect(c,'#ffdf6b',a,b,1,i%3+1)
      }
    }
    const v=round(y-38-14*p-5*k);
    glow(c,x,v,22,'#ffbc37',.7);
    for(const s of sides){
      line(c,'#ffc350',x,v-12,x+8*s,v);
      line(c,'#ffc350',x,v+12,x+8*s,v)
    }
    star(c,x,v,5,white)
  }
  // Brass clappers double as the two stored notes. Their width matches the
  // status glyphs, so the bell can hang from a keeper's shoulder in a crowd.
  function chime(c,x,y){
    rect(c,night,x-1,y-5,3,10);rect(c,night,x-3,y-3,7,6);rect(c,night,x-4,y,9,3);
    rect(c,'#d77639',x-2,y-2,5,3);rect(c,'#ffc858',x-1,y-3,3,4);
    rect(c,'#ffe891',x-3,y+1,7);rect(c,white,x-1,y-2,1,2);rect(c,white,x,y+3)
  }
  function peal(c,x,o,k,shade,edge,light,g){
    // Three staggered fronts share the attack's 119-step outer limit.
    for(const s of sides)for(let j=0;j<3;j++){
      const f=clamp((k-j*.105)/.68);
      if(f===1||f===0&&j)continue;
      const r=16+round(103*(1-(1-f)**2)),u=x+s*r,h=10+round(13*f);
      const y=o.y-elevation(g,o.x+s*r);
      for(const d of sides){
        const v=y+d*h;
        line(c,shade,u,y,u-s*4,v,2);line(c,edge,u,y,u-s*4,v);
        line(c,light,u-s,y,u-s*2,y+d*5);
        rect(c,edge,u-s*7,v+d*2,2,1)
      }
      if(!j){glow(c,u,y,15,edge,.55,19);speck(c,u,y,2,light)}
    }
    chime(c,x,o.y-elevation(g,o.x)-34-6*k)
  }
  function wingbeat(c,x,y,k,shade,edge,light){
    // A folded fan of glass opens upwards, leaving a gap around the keeper.
    const lift=smooth(0,.37,k),fold=smooth(.38,1,k);
    for(const s of sides){
      const u=x+s*11,v=y+3-9*k;
      glow(c,u+s*10,v-6,20,edge,.5);
      for(let i=2;i>=0;i--){
        const a=u+s*(8+(15-i*4)*lift+6*fold);
        const b=v+4+i*9-(7+i*4)*fold-24*lift;
        const root=u+s*i,heel=v+i*3;
        kite(c,root,heel,a,b,5,shade,edge);
        kite(c,root+s*3,heel-1,a,b,3,edge,light);
        line(c,light,root+s*2,heel-1,a,b);
        rect(c,white,a-s*3,b+1,1,2)
      }
      speck(c,u+s*(10+16*lift),v-27*lift-5*k,2,light);
      rect(c,light,u+s*18,v+8+6*k,2,2)
    }
  }
  function undertide(c,x,o,k,shade,edge,light,g){
    // The crest follows the real wave for half a second. Spray hangs at the
    // edge a little longer so the final contact doesn't fade into the floor.
    const travel=clamp(k*styles.undertide[0]/.5),front=110*travel,f=1-(1-travel)**4;
    for(const s of sides){
      let a=x+s*Math.max(0,front-25),b=o.y+16-elevation(g,o.x+a-x);
      for(let j=1;j<=17;j++){
        const phase=f*j/17,angle=phase*5.1;
        const r=20-14*phase*phase,u=x+s*Math.max(0,front-r+sin(angle)*r);
        const v=o.y+16-elevation(g,o.x+u-x)-23*phase+(cos(angle)-1)*r*.55;
        line(c,shade,a-1,b-1,u-1,v-1,4);
        line(c,edge,a,b,u,v,2);line(c,light,a-s,b-1,u-s,v-1);
        a=u;b=v
      }
      glow(c,a,b,16,edge,.68);speck(c,a,b,2,light);
      for(let i=0;i<5;i++){
        const u=x+s*(front-5*i),v=o.y+12-elevation(g,o.x+u-x)-f*(27+(i*7)%16)+k*k*19;
        rect(c,edge,u,v,2,3);rect(c,light,u,v)
      }
    }
  }
  function briarfall(c,x,o,k,shade,edge,light,g){
    const {dx,y}=o;
    const f=smooth(0,.48,k),n=clamp(Math.ceil(abs(dx)/7),3,19),dir=Math.sign(dx)||1;
    let a=x,b=y+15-elevation(g,o.x);
    for(let i=1;i<=n;i++){
      const t=Math.min(f,i/n),u=x+dx*t,v=y+15-elevation(g,o.x+dx*t)-4*sin(PI*t)+2*sin(t*n*2.4);
      line(c,shade,a,b,u,v,3);line(c,edge,a,b,u,v);
      if(i%2===0){
        kite(c,u,v,u-dir*5,v-7,2,'#84b45d',light);
        rect(c,light,u,v,2,2)
      }
      a=u;b=v;
      if(t>=f)break
    }
    speck(c,a,b,2,light);
    if(f===1){
      const h=17*smooth(.48,.78,k);
      for(const s of sides){
        const u=a+s*6;
        line(c,shade,a,b,u,b-h,3);line(c,edge,a,b,u,b-h);
        kite(c,u,b-h*.62,u+s*6,b-h-2,2,edge,light)
      }
    }
  }
  function burst(c,o,x,k,g){
    const [,shade,,light]=styles[o.id],edge=o.color,y=o.y-elevation(g,o.x);
    const p=1-(1-k)**3;
    if(o.id==='level'){wings(c,x,y,k);return}
    if(o.id==='arc'){arc(c,x,y,o,k,g);return}
    if(o.id==='peal')return peal(c,x,o,k,shade,edge,light,g);
    if(o.id==='wingbeat')return wingbeat(c,x,y,k,shade,edge,light);
    if(o.id==='undertide')return undertide(c,x,o,k,shade,edge,light,g);
    if(o.id==='briarfall')return briarfall(c,x,o,k,shade,edge,light,g);
    if(o.id==='cinderstep'){
      for(const s of sides){
        const h=y+17-7*k;
        glow(c,x+s*9,h,20,edge,.8,11);
        for(let i=0;i<5;i++){
          const u=x+s*(4+i*3+p*7),v=h-p*(6+i*3)+k*k*9;
          kite(c,u,h,u+s*(5+i),v,3,shade,edge);
          rect(c,light,u,h-3,2,4);rect(c,edge,u+s*4,v-5,1,3)
        }
      }
      return
    }
    if(o.id==='skybreak'){
      const h=y+12-(1-smooth(0,.24,k))*48;
      kite(c,x,h-37,x,h,7,shade,light);line(c,edge,x,h-35,x,h,2);
      for(const s of sides){
        line(c,light,x,h,x+s*10,h-13);
        line(c,edge,x+s*6,h-33,x+s*6,h-46);
        const r=6+smooth(.24,1,k)*32;
        if(k>.24){
          kite(c,x+s*6,h+3,x+s*r,h-3,3,shade,light);
          speck(c,x+s*r,h-4,2,light)
        }
      }
      star(c,x,h,4,light);glow(c,x,h,24,edge,.68);return
    }
    if(o.id==='siphon'){
      const end=o.toY-elevation(g,o.x+o.dx);
      for(let i=5;i>=0;i--){
        const f=clamp(k*1.3-i*.052);
        const a=x+o.dx*f,b=lerp(y,end,f)-(18+abs(o.dx)*.08)*sin(PI*f);
        if(!i){
          glow(c,a,b,17,shade,.9);
          star(c,a,b,3,light)
        }else rect(c,i>2?shade:edge,a,b,2,2)
      }
      return
    }
    if(o.id==='find'){
      const v=y-8-p*26;
      glow(c,x,v,27,'#fb9d39',.8);
      for(let i=0;i<8;i++){
        const a=i*tau/8+.2*k;
        speck(c,x+sin(a)*p*14,v+cos(a)*p*14,1,edge)
      }
      kite(c,x,v+10,x,v-11,6,'#df7525',edge);
      kite(c,x,v-10,x,v+10,4,edge,light);
      star(c,x,v-2,4,light);return
    }
    glow(c,x,y,25,shade,.56,21);
    switch(o.id){
      case 'ember':
        for(let i=-2;i<=2;i++){
          const a=x+i*5+sin(i+9*k)*2,b=y+8-17*k;
          const top=b-(1-k*.6)*(26-5*abs(i)+2*sin(10*k+i));
          poly(c,shade,[a-3,b,a+3,top,a+3,b-3,a,b+1]);
          line(c,edge,a,b,a+2,top+4,2);
          rect(c,light,a+1,b-5,1,4);
          rect(c,edge,a-2,top-7,1,2)
        }
        break;
      case 'chill':
        for(let i=0;i<6;i++){
          const a=i*PI/3+k*.4-PI/2,r=10+p*12;
          const u=x+cos(a)*r,v=y+sin(a)*r;
          line(c,edge,x,y,u,v,2);line(c,light,x,y,u,v);
          for(const s of sides){
            const b=a+s*.82;
            line(c,edge,lerp(x,u,.56),lerp(y,v,.56),lerp(x,u,.56)+6*cos(b),lerp(y,v,.56)+6*sin(b))
          }
        }
        break;
      case 'venom':
        for(let i=0;i<8;i++){
          const a=x+sin(i*2.34+k*.5)*(7+11*p),b=y+cos(i)*7-22*k;
          const r=1+i%3;
          oval(c,shade,a,b,r);oval(c,edge,a,b,r-1);
          rect(c,light,a-1,b-1)
        }
        break;
      case 'ward':
        for(const s of sides){
          const u=x+s*(15+7*p);
          line(c,shade,x,y-21,u,y-15,2);
          line(c,edge,u,y-15,u-s*4,y+6,2);
          line(c,edge,u-s*4,y+6,x,y+18);
          line(c,light,u-2*s,y-14,u-5*s,y+4);
          speck(c,u,y-15,2,light)
        }
        break;
      case 'prism':
        for(let i=0;i<8;i++){
          const a=i*2.4+.3*k,r=13+16*p+sin(i)*5;
          const u=x+r*cos(a),v=y+r*sin(a);
          kite(c,lerp(x,u,.39),lerp(y,v,.39),u,v,i%3+1,i%2?edge:shade,light)
        }
        break;
      case 'stun':
        for(let i=0;i<26;i++){
          const a=tau*i/26+4*k,u=x+15*cos(a),v=y-18-6*p+4*sin(a);
          if(i%9===0)star(c,u,v,3,light);
          else rect(c,edge,u,v,2)
        }
        break;
      case 'comet':{
        const f=smooth(0,.32,k),u=x-o.dir*33*(1-f),v=y-51*(1-f);
        kite(c,u,v,u-o.dir*18,v-30,5,shade,edge);
        glow(c,u,v,17,shade,.68);star(c,u,v,5,light);
        if(f===1)for(let i=0;i<7;i++){
          const a=i*.45+.22,r=(k-.28)*57;
          line(c,i%2?edge:light,x+r*cos(a),y-r*sin(a),x+(r-6)*cos(a),y-(r-6)*sin(a))
        }
        break
      }
      case 'void':
        for(let i=0;i<44;i++){
          const a=tau*i/44+4*k;
          const r=(16+3*cos(3*a+k*8))*(1-.76*k);
          const u=x+r*cos(a),v=y+r*sin(a)*.76;
          rect(c,night,u-1,v-1,4,4);
          rect(c,i%7===0?light:edge,u,v,2,1);
          if(i%8===0)speck(c,x+r*cos(a)*1.55,y+r*sin(a)*1.55,1,light)
        }
        break;
      case 'root':
        for(const s of sides){
          let u=x+s*15,v=217-elevation(g,o.x+s*15);
          for(let i=1;i<8;i++){
            const a=x+s*(9+5*cos(i*.9)),b=217-elevation(g,o.x+a-x)-i*p*4;
            line(c,shade,u,v,a,b,2);line(c,edge,u,v,a,b);
            if(i%2===0)kite(c,a,b,a+s*7,b-6,2,edge,light);
            u=a;v=b
          }
        }
        break;
      case 'rush':
        for(let i=0;i<5;i++){
          const u=x+(p*28-19-i%2*7)*o.dir,v=y-10+i*5;
          line(c,i%2?edge:light,u,v,u-o.dir*(11+i*3),v+2);
          rect(c,edge,u-2*o.dir,v,3,2)
        }
        break
    }
  }
  function draw(c,o,x,k,g){
    if(k>=1)return;
    if(reduce.matches){
      // Keep a color and target cue without the sweep, flash or moving debris.
      const source=o.y-elevation(g,o.x);
      if(o.id==='peal')return chime(c,x,source-34);
      if(o.id==='briarfall')return speck(c,x+o.dx,o.y+12-elevation(g,o.x+o.dx),3,styles[o.id][3]);
      if(o.id==='wingbeat'||o.id==='undertide'||o.id==='cinderstep'){
        const v=source+(o.id==='cinderstep'?14:0);
        for(const s of sides)kite(c,x+s*12,v+4,x+s*21,v-6,3,o.color,white);
        return
      }
      const y=source-16;
      if(o.id==='arc')line(c,o.color,x,y,x+o.dx,o.toY-16-elevation(g,o.x+o.dx));
      star(c,x,y,o.id==='level'?6:3,o.color);
      return
    }
    burst(c,o,x,k,g)
  }
  function badge(c,id,x,y){
    const col=styles[id][2];
    // The colored glyph and its shape both distinguish the status.
    rect(c,night,x-3,y-3,7,7);
    if(id==='ember'){
      rect(c,col,x-2,y,5,3);rect(c,col,x,y-2,2,2);
      rect(c,white,x,y+1,1,2)
    }else if(id==='venom'){
      oval(c,col,x,y+1,2,1);line(c,col,x,y-2,x,y);rect(c,white,x-1,y)
    }else if(id==='chill'){
      line(c,col,x-2,y-2,x+2,y+2);line(c,col,x+2,y-2,x-2,y+2);
      rect(c,white,x,y-2,1,5)
    }else star(c,x,y,2,col)
  }
  function weaveMarks(c,cam,W,t,g,x,y){
    const w=g.weave,face=g.facing||1;
    // Print height belongs to the platform where it was left. Jumping and
    // climbing should move only the sparks on the keeper's own boots.
    if(w.prints)for(const a of w.prints){
      if(a.life<=0||abs(a.x-cam)>W*.5+8)continue;
      const u=round(a.x-cam),v=round(218-a.y)-elevation(g,a.x);
      const heat=clamp(a.life*2.5),flicker=sin(t*11+a.x);
      rect(c,'#742036',u-4,v-3,9,3);
      for(let j=-1;j<=1;j++){
        const h=round(heat*(7-abs(j)*4+2*sin(t*9+j*3+a.x))),b=u+3*j;
        rect(c,'#c63223',b-1,v-3,3,3);
        if(h<2)continue;
        line(c,'#ff5b23',b-1,v-3,b-1+flicker,v-h,2);
        rect(c,'#ffbf42',b,v-1-floor(h/2),1,floor(h/2));
        rect(c,'#fffbd2',b,v-2);
        if(h>5)rect(c,'#ff9330',b+j+1,v-h-3,1,2)
      }
      if(!reduce.matches)glow(c,u,v-2,11,'#ff651c',.48*heat,8)
    }
    if(abs(x)>W*.5+38)return;
    for(let i=0;i<w.chimes;i++){
      const u=x-face*(16+i*10),v=y-36+round(sin(t*4+i)*1.5)+i*3;
      chime(c,u,v)
    }
    if(w.fire>0)for(const s of sides){
      const u=x+s*6,v=y-5-round(2*sin(t*10+s));
      line(c,'#ff5432',u,v+2,u-3*face,v-2,2);rect(c,'#ffdf70',u,v,2,3);
      rect(c,'#fff8ba',u-5*face,v-4)
    }
    if(w.tide>0)for(const s of sides){
      const u=x+15*s,h=round(5+clamp(w.tide/2.5)*7);
      const v=y-15+round(sin(3*t+s));
      line(c,'#2c5da9',u,v-h,u+s*2,v,2);
      line(c,'#63dbf6',u+s*2,v,u-s,v+h,2);
      line(c,'#dcfff5',u+s,v-h+3,u+2*s,v+3);
      rect(c,'#a6fcfb',u-s,v-h-3,2,2)
    }
    if(w.charged)for(const s of sides){
      const u=x+s*14,v=y-7+round(sin(t*4));
      line(c,'#43418a',u,v-5,u-s*5,v+1,3);
      line(c,'#c0cfff',u+1,v-6,u+1-s*5,v,2);
      line(c,white,u+1,v-6,u+1-s*5,v);
      speck(c,u+s*2,v-10,1,'#ffe8a3')
    }
  }
  function marks(c,cam,W,t,g){
    for(const e of g.enemies){
      if(e.gone||e.sprouting||!(e.poison>0||e.burn>0||e.chill>0||e.mark>0))continue;
      let x=round(e.x-cam);
      if(abs(x)>W*.5+45)continue;
      // Match the health bar baseline and leave the central tell above it free.
      const y=220-elevation(g,e.x)-(e.species==='graftmother'?99:e.boss?88:e.elite?58:e.kind==='moss'?36:e.kind==='wolf'?45:53);
      const s=x>W*.5-50?-1:1;
      x+=s*18;
      if(e.poison>0){badge(c,'venom',x,y);x+=8*s}
      if(e.burn>0){badge(c,'ember',x,y);x+=8*s}
      if(e.chill>0){badge(c,'chill',x,y);x+=8*s}
      if(e.mark>0)badge(c,'find',x,y)
    }
    if(g.drop?.arrival>0||!(g.shields>0||g.frenzy>0||g.weave))return;
    const x=round(g.x-cam),y=round(218-(g.lift||0))-elevation(g,g.x),clock=reduce.matches?0:t;
    if(g.weave)weaveMarks(c,cam,W,clock,g,x,y);
    if(g.shields>0){
      const n=Math.min(3,g.shields);
      for(let j=0;j<n;j++){
        const u=x-(g.facing||1)*18,v=y-18+(j-(n-1)/2)*10+round(1.5*sin(clock*3+j));
        glow(c,u,v,10,'#53ebdd',.48);
        kite(c,u,v+5,u,v-5,3,'#3385b3','#b9fff1');rect(c,white,u,v)
      }
    }
    if(g.frenzy>0)for(let j=0;j<6;j++){
      const f=(clock*1.2+j/6)%1,u=x+round(sin(j*4+f)*12),v=y-4-25*f;
      rect(c,'#ff522d',u,v,2,3);rect(c,'#ffdd68',u,v);
      if(j%2===0)glow(c,u,v,8,'#fa4524',.56)
    }
  }
  return {trigger,draw,marks}
})();
