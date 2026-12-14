'use strict';
// The returning relic calls the house back, course by course. All motion is
// sampled from a single timeline, so skipping never touches the real haven.
const rebuilding=(()=>{
  const duration=6.4,cream='#ffface',sides=[-1,1],keys=[];
  const sites=[
    {key:'brand',high:'#ffcf65',light:'#ff5a15',crest:[4,-87],
      paths:[[[0,-8],[-58,-8],[-58,-61],[-58,-90],[-58,-126],[-32,-126]],
        [[0,-8],[64,-8],[64,-58],[33,-83],[26,-106],[-16,-106]]],
      rows:[[-10,-56,-19,20,57],[-49,-66,-21,21,70],[-58,-62,-21,21],
        [-78,-33,5,35],[-97,-32],[-110,-31],[-145,-30]]},
    {key:'seal',high:'#99fffc',light:'#348aff',crest:[0,-72],
      paths:sides.map(s=>[[0,-7],[61*s,-7],[61*s,-46],[61*s,-88],[65*s,-88],[46*s,-135]]),
      rows:[[-11,-31,31],[-43,-61,-30,30,61],[-68,-30,30],[-88,-30,30],
        [-105,-31,31],[-118,0],[-145,0]]},
    {key:'lens',high:'#fff185',light:'#ff9a30',crest:[-6,-91],
      paths:sides.map(s=>[[0,-8],[54*s,-8],[54*s,-51],[54*s,-78],[65*s,-78],
        [53*s,-102],[28*s,-113],[-6,-116]]),
      rows:[[-10,-57,-20,20,60],[-49,-58,-21,20],[-56,-54,19],
        [-76,-49,-18,18,49],[-95,-30,17],[-145,-30,17]]}
  ];
  // Seams follow the foundation, doors, flues, turret caps and dormer.
  // Cropping the actual artwork keeps all of its hand-drawn details intact.
  function courses(id,rows){
    let base=3;
    const tiles=[],rand=randomSeed(4256+127*id);
    rows.forEach(([top,...seams],j)=>{
      let x=-94;
      for(const end of [...seams,94]){
        const mid=round((x+end)/2),side=Math.sign(mid);
        const delay=(id===0?end<0?0:.027:id===1?abs(mid-1)<26?0:.03:mid<0?.026:0);
        const land=.395+j*.044+delay+rand(-.014,.014);
        const shift=round(side*rand(6,23)),rise=round(rand(10,29));
        tiles.push({x,top,w:end-x,h:base-top,mid,land,shift,rise});
        x=end
      }
      base=top
    });
    return tiles
  }
  sites.forEach((site,id)=>site.tiles=courses(id,site.rows));
  const rand=randomSeed(87323);
  const motes=Array.from({length:68},()=>[rand(),rand(),rand()]);
  const pulse=(k,peak,span)=>1-smooth(0,span,abs(k-peak));

  // Light traces each house's missing timberwork just ahead of the real
  // beams. Split the trace into small strokes so the haloes stay on course.
  function traces(z,site,k){
    for(const path of site.paths){
      const head=(k-.258)*2.47;
      for(let j=1;j<path.length;j++){
        const [x,y]=path[j-1],[u,v]=path[j],n=round(Math.hypot(u-x,v-y)/3);
        for(let i=0;i<n;i++){
          const age=head-(j-1+i/n)/(path.length-1);
          if(age<0||age>.48)continue;
          const a=lerp(x,u,i/n),b=lerp(y,v,i/n);
          z.globalAlpha=.86*(1-smooth(0,.48,age));
          line(z,age<.055?cream:site.high,a,b,lerp(x,u,(i+1)/n),lerp(y,v,(i+1)/n));
          if(i%3===0)glow(z,a,b,11,site.light,.67);
          if(!i||age<.018)speck(z,a,b,1,cream)
        }
      }
    }
    z.globalAlpha=1
  }

  function assemble(z,old,shop,site,k,still){
    if(still){
      const blend=smooth(.38,.61,k);
      z.globalAlpha=1-blend;z.drawImage(old,-94,-119);
      z.globalAlpha=blend;z.drawImage(shop,-94,-145);
      return
    }
    const {tiles,high,light}=site;
    traces(z,site,k);
    const lift=smooth(.245,.447,k);
    if(lift<1){
      z.globalAlpha=1-lift;
      z.drawImage(old,-94,-119-round(7*lift))
    }
    z.globalAlpha=1;
    // Dust behind the rising walls, with fine broken masonry pulled from
    // the rubble before the last planks settle into place.
    glow(z,0,-54,126,light,.41*pulse(k,.48,.26),104);
    for(const [a,b,f] of motes){
      const u=(k-.245-.116*f)/.21;
      if(u<0||u>=1)continue;
      const x=(a-.5)*(146-58*u)+7*sin(f*11+u*4),y=-3-12*b-u*u*(49+70*b);
      z.globalAlpha=sin(PI*u);
      const w=2+round(3*f);
      rect(z,f>.6?'#6f4954':'#53344b',x,y,w,2+round(2*b));
      rect(z,f>.5?high:'#df8e63',x,y,w-1)
    }
    z.globalAlpha=.19*pulse(k,.493,.212);
    z.drawImage(shop,-94,-145);
    for(const {x,top,w,h,mid,land,shift,rise} of tiles){
      const u=smooth(land-.105,land,k);
      if(!u)continue;
      const dx=round(shift*(1-u)),dy=-round(rise*(1-u)+1.4*pulse(k,land+.008,.008));
      z.globalAlpha=smooth(.01,.69,u);
      z.drawImage(shop,x+94,145+top,w,h,x+dx,top+dy,w,h);
      if(abs(mid)>72||top< -132)continue;
      const hit=pulse(k,land,.038);
      if(hit>0){
        glow(z,mid,top+h-3,w*.78,light,hit*.84,11);
        z.globalAlpha=.65*hit;
        for(let d=-2;d<=2;d++){
          const px=mid+d*w/7;
          rect(z,d%2?high:cream,px,top+h-2-(1-hit)*(d*d+3),1+round(hit),1)
        }
      }
    }
    z.globalAlpha=1
  }

  // Follow the awake relic from the keeper's hand up into the crest.
  function relic(z,id,k,still){
    const {key,high,light,crest:[cx,cy]}=sites[id];
    if(!keys[id]){
      const ctx=sheet(16,16);
      packIcon(ctx,{kind:'good',key});keys[id]=ctx.canvas
    }
    const throwTime=still?1:smooth(.045,.218,k),ascend=still?1:smooth(.32,.68,k);
    const x=round(lerp(-51,0,throwTime)+cx*ascend),y=round(lerp(-20,-39,throwTime)-21*sin(PI*throwTime)+(cy+39)*ascend);
    const charge=pulse(k,.249,.098),wake=pulse(k,.73,.105);
    const alpha=smooth(.03,.09,k)*(1-smooth(.69,.764,k));
    if(alpha>0){
      z.globalAlpha=alpha;
      glow(z,x,y,41,light,.65+.3*charge);
      glow(z,x,y,22,high,.43+.45*charge);
      if(!still){
        for(let n=0;n<10;n++){
          const a=tau*n/10+7*k,r=15+5*charge+sin(a*3+k*17)*2;
          const u=x+r*cos(a),v=y+r*sin(a);
          if(n%5===0)speck(z,u,v,1,cream);
          else rect(z,n%2?high:cream,u,v)
        }
      }
      const size=still?24:2*round(8+4*throwTime+3*charge-6*smooth(.53,.73,k));
      z.drawImage(keys[id],x-size/2,y-size/2,size,size)
    }
    z.globalAlpha=1;
    if(still)return;
    if(charge){
      // Two waves race along the foundation and set the corners alight.
      for(const s of sides){
        const reach=smooth(.221,.335,k);
        for(let i=0;i<24;i++){
          const f=reach-i*.011;if(f<0)continue;
          const px=s*83*f,py=-39+37*smooth(0,.7,f)-3*sin(f*PI);
          z.globalAlpha=(1-i/24)*(1-smooth(.318,.351,k));
          rect(z,i<8?cream:high,px,py,2,1);
          if(i%6===0)glow(z,px,py,10,light,.64)
        }
      }
      z.globalAlpha=1;
      glow(z,0,-37,79,light,.39*charge,19);
      glow(z,0,-36,37,high,.28*charge,33)
    }
    if(wake){
      glow(z,cx,cy,90,light,.85*wake);
      glow(z,cx,cy,28,high,.9*wake,32);
      z.globalAlpha=wake;rect(z,cream,cx-16*wake,cy,1+32*wake);
      rect(z,cream,cx,cy-23*wake,1,1+46*wake);z.globalAlpha=1
    }
  }
  // Forgebrand. The first coals travel along the ridge before a plume
  // sweeps out of the chimney and turns to falling sparks.
  function forge(z,k){
    const wind=smooth(.626,.778,k);
    if(!wind)return;
    const x=round(lerp(4,-46,wind)),y=round(-87-38*wind-15*sin(wind*PI));
    glow(z,x,y,35,'#ff5418',.83*pulse(k,.728,.15));
    for(let i=0;i<motes.length;i++){
      const [a,b,f]=motes[i],u=(k-.752-f*.067)/.18;
      if(u<0||u>=1)continue;
      const sx=-46+u*(106*a-66),sy=-123-u*(85+83*b)+u*u*153;
      z.globalAlpha=1-smooth(.34,1,u);
      const len=1+round(3*b);
      line(z,i%4?'#ff8f35':cream,sx,sy,sx+(a-.5)*len,sy+(2*u-1)*len);
      if(i%5===0)glow(z,sx,sy,8,'#ff5428',.58);
      rect(z,'#ffed87',sx,sy)
    }
    z.globalAlpha=1
  }
  // Tide Seal. Two streams of light run through the crown of each
  // tower, leaving bright blue droplets over the returning pennants.
  function hall(z,k){
    if(k<.577)return;
    for(const side of sides){
      const f=(k-.577)/.209;
      for(let j=0;j<62;j++){
        const u=f-j*.008;
        if(u<0||u>1)continue;
        const px=side*(46*(1-(1-u)**3)+21*sin(u*PI)*sin(PI*1.47*u));
        const py=-70-83*u+5*sin(PI*2*u);
        z.globalAlpha=(1-j/62)*.94;
        rect(z,j%3?'#81f6ff':'#f1fff3',px,py,1+j%2,2);
        if(j%7===0)glow(z,px,py,12,'#36bbff',.7)
      }
      z.globalAlpha=1;
      glow(z,46*side,-151,36,'#70cbff',.96*pulse(k,.79,.052));
      for(let i=0;i<21;i++){
        const [a,b,d]=motes[i+(side===1?21:0)],u=(k-.769-.036*d)/.192;
        if(u<0||u>1)continue;
        const px=46*side+u*(a-.58)*98,py=-153+u*(38*b-36)+u*u*117;
        z.globalAlpha=sin(PI*u);
        if(i%4===0)speck(z,px,py,1,'#faffe4');
        else rect(z,i%2?'#a4fffd':'#77d6fb',px,py,1,2)
      }
      z.globalAlpha=1
    }
  }
  // Sun Lens. The round herb loft becomes a little sun. A gust from
  // the garden pulls peach and cherry blossom across the street.
  function market(z,k){
    if(k<.646)return;
    const flare=pulse(k,.759,.113);
    for(let i=0;i<14;i++){
      const a=tau*i/14+.65*k,b=a+.095,rx=cos(a),ry=sin(a),len=i%2?74:48;
      z.globalAlpha=flare*.29;
      poly(z,'#ffd868',[-6+rx*11,-91+ry*11,-6+rx*len,-91+ry*len,
        -6+cos(b)*len,-91+sin(b)*len]);
      z.globalAlpha=flare;rect(z,'#ffffff',-6+rx*34,-91+ry*34)
    }
    for(let i=0;i<53;i++){
      const [a,b,d]=motes[i],u=(k-.68-d*.109)/.21;
      if(u<=0||u>=1)continue;
      const x=-6+(a-.52)*(146+30*d)*smooth(0,.65,u)-38*u*u+7*sin(13*u+d*tau);
      const y=-91-(58*b+9)*sin(u*PI)+u*u*88+6*cos(a*tau+u*11);
      z.globalAlpha=sin(u*PI);
      const turn=sin(16*u+d*tau);
      rect(z,i%3?'#ff7776':'#f7cf79',x,y,2,round(abs(turn)*2)+1);
      rect(z,i%3?'#ffdbb0':cream,x+turn*1.6,y+1,2)
    }
    z.globalAlpha=1
  }
  const finish=[forge,hall,market];
  let shot;
  function draw(c,g,t,id,k,reduced=false){
    k=clamp(k);
    const site=sites[id],time=t+(reduced?0:k*duration),ready=k>=.735;
    const bit=1<<id,raising={id,owner:smooth(.746,.845,k)};
    if(k>=.245&&!ready)raising.assemble=(z,old,shop)=>assemble(z,old,shop,site,k,reduced);
    const haven={...g.haven,raising,restored:ready?g.haven.restored|bit:g.haven.restored&~bit};
    // Fit the tallest flag and reserve a quiet strip below the path for
    // captions. Draw once at native resolution, then scale with sharp pixels.
    const scale=clamp(W/252,1,1.23),w=round(W/scale),h=round(H/scale);
    if(!shot||shot.canvas.width!==w||shot.canvas.height!==h)shot=sheet(w,h);
    const cx=floor(w/2),cy=round(h*.74)-214;
    const pan=reduced?0:-round(Math.min(24,w*.08)*(1-smooth(0,.5,k)));
    const cam=shops[id].x+pan,night=lerp(.86,g.light??.3,smooth(.26,.97,k));
    const z=shot;
    z.setTransform(1,0,0,1,cx,cy);z.globalAlpha=1;
    sanctuaryArt.draw(z,cam,w,time,{light:night,haven});
    z.save();z.translate(-pan,214);
    relic(z,id,k,reduced);
    if(!reduced)finish[id](z,k);
    // The keeper stays in the foreground, clear of the returning merchant.
    const stride=reduced?1:smooth(0,.124,k),x=round(-90+28*stride);
    oval(z,'#1f132aae',x,3,13,2);
    drawHero(z,x,4,time,stride*5.6,.42*sin(stride*PI),1,g.look,
      reduced?0:-.19*pulse(k,.072,.063),g.equipped,null,{armor:g.armor,build:g.build});
    z.restore();
    z.setTransform(1,0,0,1,0,0);
    rect(z,vertical(z,0,h,[[0,'#0f10295e'],[.14,'#15112d00'],[.76,'#1e0f2600'],[1,'#100a20c5']]),0,0,w,h);
    c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
    c.drawImage(z.canvas,0,0,W,H);c.restore()
  }
  return {duration,draw}
})();
