'use strict';
// The small quarry golems reassemble. Stoneheart's rest is permanent.
const caveLife=(()=>{
  const quiet=globalThis.gameAccess?.motion||(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)'));
  const ink='#101229',shade='#262541',rock='#474563',slate='#646284',edge='#9d9abd',ice='#d8f2ef';
  const rust='#944339',copper='#d87d42',gold='#ffce64',bright='#fffac0',hot='#ff6e23';
  const mint='#9dffe0',teal='#30c7b4',pine='#14605e',fern='#82cb54';
  const ground=x=>218-round(mine.at(x));
  const pillars=[410,925,1430];
  function awaken(g,i){
    const warden=i===2,golem=!warden&&!!g.campaign?.town;
    const hp=warden?14:golem?5:4;
    const origin=pillars[i],x=golem&&abs(g.x-origin)<80?origin+(g.x<origin?82:-82):origin;
    g.enemies.push({id:i+1,x,origin,kind:'slime',species:warden?'stoneheart':golem?'rockGolem':'orebug',warden,golem,
      name:warden?'Stoneheart':golem?'Rock golem':'Ore beetle',facing:-1,hp,max:hp,phase:i*1.7,pace:0,
      stagger:0,push:0,flash:0,gone:false,hop:warden?36:golem?14:0,rise:0,cd:0,
      cast:null,land:0,awake:0,patrol:1})
  }
  function reset(g){
    const rebuild=g.caverns?.rebuild||[0,0];
    // Consume elapsed game time between visits, never wall clock time.
    const away=Math.max(0,(g.elapsed||0)-(g.caverns?.last||0));
    g.caverns={pieces:[],rebuild,last:g.elapsed||0};
    g.enemies=[];
    for(let i=0;i<2;i++){
      rebuild[i]=Math.max(0,rebuild[i]-away);
      if(!rebuild[i])awaken(g,i)
    }
    if(!g.campaign.mine.cleared)awaken(g,2)
  }
  function fell(g,e,emit=()=>{},progress=()=>{}){
    if(e.broken||!g.enemies.includes(e))return;
    e.broken=true;e.gone=true;
    g.caverns.pieces.push({x:e.x,age:0,rise:e.rise,id:e.id,warden:e.warden});
    emit('sound',e.warden?'stoneFall':e.golem?'oreSplit':'shellPop',e.x-g.x);
    if(e.golem)g.caverns.rebuild[e.id-1]=22;
    if(g.campaign?.town&&(e.warden||e.golem))woodlandLoot.roll(g,'rock',emit,progress,e.x)
  }
  function begin(e,goal,leash){
    const wind=e.warden?.83:e.golem?.61:.44,travel=e.warden?.47:.39;
    // Both attacks commit to the first mark. Duck back or leap when
    // the little stones gather at the ends of the warning.
    const to=clamp(goal,e.origin-leash,e.origin+leash),r=e.warden?43:e.golem?25:18;
    e.cast={from:e.x,to,age:-wind,wind,travel,r,marks:[{x:to,r,style:'hop'}]}
  }
  function tick(g,dt,playerHit,emit=()=>{}){
    if(g.mode!=='play'||g.active===false||!g.mine)return;
    const {pieces,rebuild}=g.caverns;
    g.caverns.last=g.elapsed||0;
    for(let i=0;i<2;i++)if(rebuild[i]){
      rebuild[i]=rebuild[i]<=dt+1e-8?0:rebuild[i]-dt;
      if(!rebuild[i])awaken(g,i)
    }
    for(let i=pieces.length-1;i>=0;i--)if((pieces[i].age+=dt)>.88)pieces.splice(i,1);
    for(const e of g.enemies){
      if(e.gone)continue;
      const big=e.warden,leash=big?190:146;
      const near=abs(g.x-e.origin)<=(big?225:160),dx=g.x-e.x;
      e.awake=clamp(e.awake+(near?dt*2.6:-dt));
      e.phase=(e.phase+dt*2.6)%tau;
      e.land=Math.max(0,e.land-dt);e.flash=Math.max(0,e.flash-dt);
      e.cd=Math.max(0,e.cd-dt);
      if(e.stagger>0){
        e.stagger=Math.max(0,e.stagger-dt);
        if(!big){e.cast=null;e.cd=.36;e.rise=0;e.hop=e.golem?14:0}
      }
      if(e.push){
        // Weight keeps the warden on the marked trajectory.
        const shift=e.push*(1-Math.exp(-19*dt));
        if(!e.cast)e.x=clamp(e.x+shift*(big?.15:1),e.origin-leash,e.origin+leash);
        e.push-=shift;if(abs(e.push)<.08)e.push=0
      }
      if(e.cast){
        const a=e.cast;a.age+=dt;
        if(a.age<0)continue;
        const f=clamp(a.age/a.travel);
        e.x=lerp(a.from,a.to,f);
        e.rise=4*f*(1-f)*(big?29:e.golem?16:0);e.hop=(big?36:e.golem?14:0)+e.rise;
        if(f<1)continue;
        e.cast=null;e.land=big?.55:.32;e.cd=big?1.43:1.18;
        if(big||e.golem)emit('sound','stoneThump',e.x-g.x);
        if(abs(g.x-e.x)<=a.r&&g.lift<=(big?22:15)&&(!g.guard||g.evade>0)){
          playerHit(1);
          if(!g.mine||g.mode!=='play')return
        }
        continue
      }
      if(e.land>.14||e.stagger>0)continue;
      if(near&&abs(dx)>1)e.facing=Math.sign(dx);
      if(near&&e.awake===1&&!e.cd&&abs(dx)<=(big?103:94)){
        begin(e,g.x,leash);continue
      }
      // A pair of short tunnel walks. The warden settles back into
      // the dais once the keeper leaves the chamber.
      if(abs(e.x-e.origin-e.patrol*32)<1)e.patrol*=-1;
      const home=e.origin+(big?0:e.patrol*32);
      const goal=near?abs(dx)>62?g.x:e.x:home;
      const stride=(big?34:near?48:15)*dt;
      const x=clamp(e.x+clamp(goal-e.x,-stride,stride),e.origin-leash,e.origin+leash);
      if(x!==e.x){
        if(!near)e.facing=Math.sign(x-e.x);
        e.pace=(e.pace+abs(x-e.x)*(big?.16:.48))%tau;e.x=x
      }
    }
  }
  function jewel(c,x,y,r,lit,dim){
    poly(c,ink,[x-r-2,y,x,y-r-3,x+r+2,y,x,y+r+4]);
    poly(c,dim,[x-r,y,x,y-r-1,x+r,y,x,y+r+2]);
    poly(c,lit,[x-r,y,x,y-r-1,x,y+r+1]);
    poly(c,bright,[x-r,y,x,y-r-1,x+1,y-1]);rect(c,ice,x-1,y-3,2,2)
  }
  function warn(c,a,cam){
    const p=clamp((a.age+a.wind)/(a.wind+a.travel));
    const x=round(a.to-cam),y=ground(a.to),lit=a.age>=0?bright:gold;
    glow(c,x,y-1,a.r+12,hot,.42+.47*p,11);
    for(let i=-a.r;i<=a.r;i+=4)rect(c,hot,x+i-1,ground(a.to+i)-1,3,2);
    for(const s of [-1,1]){
      const u=s*a.r,v=ground(a.to+u);
      line(c,ink,x+u-1,v-1,x+u-1,v-9,3);line(c,lit,x+u,v,x+u,v-8);
      rect(c,lit,x+u-2,v-9,5,2);
      const d=s*round(a.r*(1-p));
      rect(c,lit,x+d-1,ground(a.to+d)-3,3,3)
    }
  }
  function beetle(c,e,t){
    const warm=e.id===1,coat=warm?rust:pine,mid=warm?copper:teal,shine=warm?gold:mint;
    const a=e.cast,sub=a&&a.age>=0,phase=quiet?.matches?0:e.pace;
    const flash=e.flash>0&&!globalThis.gameAccess?.soft;
    const lift=sub?-5:a?-2:e.land>0?round(6*sin(PI*e.land/.32)):round(sin(phase*2));
    if(!sub)for(let i=-1;i<=1;i++){
      const x=i*8,y=-7-lift,s=round(2*sin(phase+2*i));
      line(c,ink,x,y,x+s-3,-2,3);line(c,shine,x,y,x+s-3,-2);
      rect(c,ink,x+s-5,-2,5,2)
    }
    c.save();c.translate(0,-lift);
    oval(c,ink,-1,-11,15,9);oval(c,coat,-2,-11,13,7);
    // Layered carapace, curled copper feelers and two little ore nodules.
    for(let i=-2;i<=1;i++){
      const x=i*6,top=-21+i*i;
      poly(c,ink,[x-4,-7,x-3,top+4,x+1,top,x+6,top+1,x+4,-7]);
      poly(c,flash?bright:mid,[x-3,-8,x-2,top+5,x+1,top+1,x+5,top+2,x+3,-8]);
      line(c,shine,x,top+3,x+4,top+2);line(c,coat,x-2,-9,x+3,-13,2);
      rect(c,bright,x+2,top+2,2)
    }
    jewel(c,-4,-20,3,shine,coat);jewel(c,2,-18,2,shine,coat);
    if(!sub){
      oval(c,ink,10,-9,7,7);oval(c,shade,11,-9,5,5);
      for(const x of [9,14]){
        line(c,ink,x-1,-12,x+2,-19,2);
        rect(c,shine,x+2,-20,2,2);
        rect(c,a?gold:mint,x-1,-11,2,4);rect(c,bright,x-1,-11,2)
      }
      poly(c,ink,[9,-6,16,-7,21,-11,19,-4,14,-2]);
      line(c,ice,14,-5,19,-8,2)
    }
    c.restore();
    if(a){
      glow(c,0,-16,24,hot,.68);speck(c,-4,-20-lift,2,bright);
      if(sub)for(let i=0;i<11;i++){
        const f=(t*3+i*.27)%1;
        rect(c,i%3?slate:copper,9-i*2,1-f*(11+i%5),3,3)
      }
    }
  }
  // Each basalt plate has a bevel, a cool chipped face and a shadow lip.
  function stone(c,x,y,w,h,lit=false){
    const a=x-w,b=x+w,u=y-h,v=y+h;
    poly(c,ink,[a-2,v-3,a-2,u+3,a+3,u-2,b-3,u-2,b+2,u+2,b+2,v-2,b-1,v+2,a+3,v+2]);
    poly(c,shade,[a,v-3,a,u+3,a+3,u,b-3,u,b,u+2,b,v-2,b-2,v,a+3,v]);
    poly(c,lit?edge:rock,[a,v-4,a,u+3,a+3,u,b-3,u,b-2,v-5,a+4,v-1]);
    poly(c,lit?ice:slate,[a,u+3,a+3,u,b-3,u,b-1,u+3,a+5,y+1,a+1,v-4]);
    line(c,lit?bright:edge,a+1,u+3,a+4,u+1,2);rect(c,edge,a+5,u+1,w);
    rect(c,shade,b-5,v-5,2);rect(c,shade,b-3,u+4,2,3);
    if(w>9){
      line(c,ink,x+4,v,x+1,v-6);
      line(c,shade,x+1,v-6,x+4,y-1);
      line(c,edge,x+2,v-5,x+5,y-1)
    }
  }
  function warden(c,e,t){
    const calm=quiet?.matches,a=e.cast,p=a?clamp(1+a.age/a.wind):0;
    const excited=!!a,lit=e.flash>.04&&!globalThis.gameAccess?.soft;
    const eye=excited?gold:mint,shine=excited?hot:teal;
    const breath=calm?0:sin(e.phase),sway=calm?0:sin(e.pace);
    const braced=smooth(.26,.78,p),lift=e.land>.16?sin(PI*(e.land-.16)/.39):0;
    const bob=round((1-e.awake)*6+breath*1.3+3*braced+6*lift);
    for(const s of [-1,1]){
      const x=s*11+round(3*s*sway),y=round(Math.max(0,s*cos(e.pace))*3);
      stone(c,x,-8-y,8,6);rect(c,copper,x-6,-12-y,12,2);
      rect(c,gold,x-5,-12-y,4);rect(c,shade,x-3,-4-y,2,4)
    }
    c.save();c.translate(0,bob);
    stone(c,0,-21,12,6);
    stone(c,0,-33,18,12,lit);
    // The heart hangs from a hammered copper yoke.
    for(const s of [-1,1]){
      line(c,ink,14*s-2,-45,-2,-35,5);
      line(c,copper,14*s-1,-44,-1,-34,3);
      line(c,gold,14*s,-44,0,-34);
      rect(c,bright,13*s,-43,2,2)
    }
    glow(c,0,-32,20,shine,.68);
    jewel(c,0,-32,6,eye,excited?rust:pine);
    for(const s of [-1,1]){
      const high=round((calm?0:2*breath*s)+braced*28+e.awake*3);
      const u=s*(26+round(5*braced)),y=-20-high;
      line(c,ink,s*16-4,-39,u-4,y,9);line(c,slate,s*16-2,-37,u-2,y,5);
      stone(c,s*20,-39,7,7,lit);rect(c,copper,s*20-5,-41,11,3);
      rect(c,gold,s*20-5,-41,7);
      stone(c,u,y,9,10,lit);
      rect(c,rust,u-8,y-6,17,4);rect(c,gold,u-8,y-6,17);
      for(let j=-1;j<=1;j++){
        rect(c,shade,u+j*5-2,y+4,4,6);rect(c,slate,u+j*5-2,y+4,3,3)
      }
      rect(c,eye,u-1,y-4,3,4);
      if(excited){
        glow(c,u,y,21,hot,.67);speck(c,u,y-3,2,bright)
      }
    }
    const tilt=round(3*(1-e.awake)-2*p);
    c.translate(2,tilt);
    stone(c,0,-54,14,10,lit);
    rect(c,ink,-10,-59,23,11);rect(c,shade,-10,-59,21,2);
    rect(c,edge,-9,-48,19);
    for(const x of [-4,6]){
      const blink=!excited&&(e.awake<.15||!calm&&e.phase<.21);
      glow(c,x,-53,9,shine,blink?.23:.64);
      rect(c,eye,x-2,-54,4,blink?1:5);rect(c,bright,x-1,-54,2,blink?1:3)
    }
    // A living patch of maidenhair has taken root between the capstones.
    for(let i=-2;i<=2;i++){
      const x=i*5,y=-65+abs(i);
      oval(c,pine,x,y,5,3);rect(c,fern,x-3,y-2,7,2);
      rect(c,'#e1ed7e',x-2,y-3,4);
      if(i<0)rect(c,fern,x,y,2,2-i*2)
    }
    const tip=round(-3+breath*2);
    line(c,pine,-5,-65,tip,-75,2);line(c,fern,-5,-65,tip,-75);
    line(c,fern,tip,-70,tip+4,-73,2);
    oval(c,ink,tip,-76,4);speck(c,tip,-76,3,bright);oval(c,gold,tip,-76,1);
    c.restore()
  }
  function golem(c,e){
    const calm=quiet?.matches,lit=e.flash>.04&&!globalThis.gameAccess?.soft;
    const stride=calm?0:sin(e.pace*.56),bob=calm?0:round(1.3*sin(e.phase)+2*abs(stride));
    const wind=e.cast?smooth(-e.cast.wind,0,e.cast.age):0;
    const face=e.id===1?mint:gold,glint=e.id===1?teal:copper;
    const dip=e.cast&&e.cast.age<0?round(4*wind):e.land?round(4*e.land/.32):0;
    for(const s of [-1,1]){
      const x=7*s+round(3*stride*s),y=round(3*Math.max(0,s*stride))-dip;
      stone(c,x,-5-y,5,3,lit);rect(c,glint,x-4,-6-y,9)
    }
    c.save();c.translate(0,dip-bob);
    // Brass belts and a small seam run right through the blocky face.
    stone(c,0,-13,9,5,lit);rect(c,rust,-9,-14,19,3);rect(c,gold,-8,-14,16);
    stone(c,0,-24,12,8,lit);
    rect(c,ink,-8,-28,19,8);rect(c,shade,-6,-27,17,2);
    for(const s of [-1,1]){
      const u=s*5+2,v=-26+round(wind);
      rect(c,e.cast?gold:face,u-2,v,4,e.awake<.08?1:4);rect(c,bright,u-1,v,2);
      const x=15*s,y=-12+round(2*s*stride-13*wind);
      line(c,ink,9*s-2,-20,x-2,y,4);stone(c,x,y,5,6,lit);
      rect(c,copper,x-5,y-3,11,3);rect(c,gold,x-3,y-3,6);
      for(let p=-2;p<=2;p+=2)rect(c,shade,x+p,y+2,1,3)
    }
    for(const [x,y,r] of [[-8,-34,4],[-2,-37,5],[4,-33,3]])jewel(c,x,y,r,face,glint);
    glow(c,1,-24,14,e.cast?hot:glint,e.cast?.72:.27);
    if(e.cast)speck(c,-2,-39,2,bright);
    c.restore()
  }
  function debris(c,o,cam){
    const p=o.age/.88,large=o.warden,calm=quiet?.matches;
    c.save();c.translate(round(o.x-cam),round(ground(o.x)-o.rise));
    c.globalAlpha=1-smooth(.37,1,p);
    glow(c,0,large?-28:-8,large?47:20,large?mint:gold,.52*(1-p));
    if(!calm)for(let i=0;i<(large?16:9);i++){
      const f=clamp(p*1.25),dx=round((large?58:27)*sin(i*13.1)*f);
      const y=round(-((i%6+2)*(large?7:4))*(1-f)-sin(PI*f)*(12+i%5*3));
      const size=large?3+i%3:2;
      rect(c,ink,dx-size,y-size,2*size,2*size);
      rect(c,i%3?slate:copper,dx-size+1,y-size+1,2*size-1,size);
      rect(c,i%3?edge:gold,dx-size+1,y-size+1,size)
    }
    if(large)jewel(c,0,-round(32*(1-p)),5,mint,pine);
    c.restore()
  }
  function draw(c,g,cam,w,t,hidden=false){
    if(quiet?.matches)t=0;
    for(const e of g.enemies){
      const x=round(e.x-cam),y=ground(e.x);
      if(e.gone||abs(x)>w/2+155)continue;
      if(e.cast)warn(c,e.cast,cam);
      oval(c,'#070c249b',x,y,e.warden?28:14,3);
      c.save();c.translate(x,y-round(e.rise));c.scale(e.facing,1);
      if(e.warden)warden(c,e,t);else if(e.golem)golem(c,e);else beetle(c,e,t);
      c.restore();
      if(e.land>0&&!quiet?.matches){
        const f=1-e.land/(e.warden?.55:.32);
        for(let i=0;i<15;i++){
          const d=round((i-7)*f*(e.warden?8:4));
          rect(c,i%4?slate:gold,x+d,ground(e.x+d)-sin(PI*f)*(7+i%6),2,2)
        }
      }
      if(!hidden&&e.hp<e.max){
        const half=e.warden?27:e.golem?15:12,top=y-round(e.rise)-(e.warden?89:e.golem?55:37);
        rect(c,ink,x-half-1,top-1,2*half+2,5);rect(c,shade,x-half,top,2*half,3);
        rect(c,e.warden?mint:gold,x-half,top,2*half*e.hp/e.max,2)
      }
    }
    for(const o of g.caverns.pieces)if(abs(o.x-cam)<w/2+68)debris(c,o,cam)
  }
  return {reset,tick,fell,draw}
})();
