'use strict';
// Mint cloth marks the west trail and the three windfalls. Cut wood
// leaves a low, pale break so a returning player can read the path.
const woodSigns=(()=>{
  const ink='#131829',shadow='#341f31',bark='#644035',rust='#9f5636',cut='#e5964b',heart='#ffdc8a',
    pine='#18413e',fern='#358859',lime='#a4d95a',sea='#159d83',mint='#85ffcc';
  const calm=globalThis.gameAccess?.motion||(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)'));
  const needsSticks=q=>q.quest==='sticks'&&q.paidSticks+q.sticks<3;
  const needsStone=q=>q.quest==='stone'&&q.paidStone+q.stone<3;
  function beam(c,x,y,u,v,n=4){
    line(c,ink,x-1,y-1,u-1,v-1,n+2);
    line(c,bark,x,y,u,v,n);
    line(c,rust,x,y,u,v,2);
    line(c,'#ce8750',x,y,u,v)
  }
  function leaf(c,x,y,d){
    line(c,pine,x,y,x+d*5,y-4,3);
    line(c,fern,x,y,x+d*5,y-4,2);
    rect(c,lime,x+d*5,y-4,2)
  }
  function gate(c,cam,t,g){
    if(calm?.matches)t=0;
    c.save();c.translate(woodland.gate-cam,217);
    // An old plank footbridge runs behind the western rail into the mist.
    for(let j=0;j<11;j++){
      const x=-13-j*6,y=-1-floor(j*j/9);
      c.globalAlpha=1-j*.085;
      rect(c,ink,x,y,7,6);rect(c,bark,x,y,6,4);rect(c,rust,x,y,6);rect(c,cut,x+1,y,2);
      if(j%4===0){
        beam(c,x,y-14,x,y,2);
        rect(c,fern,x,y-15,4,2)
      }
    }
    c.globalAlpha=1;
    for(const [x,h] of [[-17,46],[11,50]]){
      beam(c,x,0,x-1,-h);
      rect(c,shadow,x-2,-h+9,9,6);
      for(const y of [-h+9,-h+11,-h+14])rect(c,cut,x-2,y,9);
      for(const d of [-1,1])leaf(c,x,d*2-3,d)
    }
    beam(c,-16,-32,-8,-43,3);beam(c,12,-34,6,-44,3);
    beam(c,-24,-45,19,-48,5);
    for(let i=-22;i<=22;i+=3){
      const h=-45+round(2*sin(i*1.5))-floor((i+22)/14);
      rect(c,pine,i,h-2,4,5);rect(c,fern,i,h-2,4,2);
      if(i%2)rect(c,lime,i,h-2,3);
      if(i%5===0){
        const d=i>0?1:-1;
        line(c,pine,i,h,i+d,h+13,2);leaf(c,i,h+9,d);leaf(c,i,h+15,-d)
      }
    }
    // Two looped ropes hold a left-pointing, hand-painted wooden arrow.
    for(const x of [-6,4])line(c,ink,x,-42,x,-37,2);
    poly(c,ink,[-13,-33,-6,-39,8,-39,8,-27,-6,-27]);
    poly(c,bark,[-11,-33,-5,-38,7,-38,7,-28,-5,-28]);
    rect(c,rust,-5,-38,12);rect(c,mint,-7,-33,12,2);
    for(const d of [-1,1])line(c,mint,-7,-33,-4,-33+3*d,2);
    firstLight.ribbon(c,13,-28,t);
    glow(c,-1,-26,21,mint,.18);
    const q=g.campaign.town;
    const guide=q?needsSticks(q)||needsStone(q)||q.quest==='bridge'||q.quest==='king'&&!q.crown:g.campaign.stage===1;
    if(guide)firstLight.beacon(c,0,-60,t);
    c.restore()
  }
  function grain(c,x,y){
    oval(c,ink,x,y,6,7);oval(c,rust,x,y,5,6);
    oval(c,heart,x,y-1,4,5);oval(c,cut,x,y,3,4);
    rect(c,rust,x,y-1,2,2);rect(c,heart,x-2,y-3,3);
    rect(c,shadow,x+2,y+3,2)
  }
  function limb(c,p,live,t){
    const flip=p.i===1?-1:1;
    c.save();c.scale(flip,1);
    oval(c,'#0f102887',0,0,25,3);
    for(const x of [-16,-13,17,20])leaf(c,x,-1,x>0?1:-1);
    beam(c,-19,-9,-7,-6,6);
    for(let i=0;i<4;i++)rect(c,i%2?pine:fern,i*3-20,-11+i%2,4,3);
    if(live){
      beam(c,-4,-9,10,-22-p.i,5);
      beam(c,6,-19,5,-27-p.i,3);
      beam(c,8,-19,19,-21,3);
      rect(c,heart,5,-27-p.i,3);rect(c,cut,20,-21,2,3);
      for(const d of [-1,1])leaf(c,12,-22,d);
      // Split bark and an exposed end beneath a bright loop of cloth.
      beam(c,-11,-10,13,-11,9);
      line(c,shadow,-6,-4,12,-6,2);rect(c,cut,-2,-10,5);grain(c,14,-7);
      for(const x of [-6,-3]){
        rect(c,pine,x-1,-11,4,11);
        rect(c,sea,x,-11,2,10);rect(c,mint,x,-11,2,3)
      }
      firstLight.ribbon(c,-4,-13,t);
      glow(c,-2,-13,23,'#ffc463',.24,16)
    }else{
      grain(c,-8,-4);
      for(let i=0;i<6;i++)rect(c,i%3?cut:heart,2+(i*7)%14,-i%3,2+i%2)
    }
    c.restore()
  }
  const hardwoods=[];
  // A single rigid bole pivots at the notch. The live stump, fresh rings,
  // chips and falling leaves remain separate so the cut stays grounded.
  function hardwood(p){
    const j=(p.grove-1)*3+p.i;
    if(hardwoods[j])return hardwoods[j];
    const z=sheet(144,155),r=randomSeed(929+j*683);
    const dark=p.grove===2,h=(dark?98:86)-p.i*4,w=dark?16:13;
    const stain=dark?['#2e1a36','#482b4d','#824059','#c77566','#f0ab81']:
      ['#3f2030','#70312e','#aa4f2b','#d57938','#ffb751'];
    const leaves=dark?['#251642','#352065','#7042a1','#b960bd','#ff9cce','#ffe5e5']:
      ['#40212c','#742436','#b63e24','#f37222','#ffb72e','#ffe985'];
    z.translate(72,151);
    for(const d of [-1,1]){
      for(let i=0;i<2;i++){
        const x=d*(24+i*17),y=-h+23+i*21;
        beam(z,d*3,y+18,x,y,10-i*3);
        beam(z,x,y,x+d*9,y-23,6-i*2);
        beam(z,x,y,x+d*16,y-8,4)
      }
    }
    for(let k=0;k<h;k++){
      const u=round((p.i-1)*k*.08+1.7*sin(k*.09)),radius=round(w*(1-k*.003));
      rect(z,ink,u-radius-2,-k,2*radius+4);
      for(let x=-radius;x<radius;x++){
        const f=x/radius,groove=sin(x*1.75+1.9*sin(k*.1))*.7+sin(x*.63-k*.07)*.6;
        const tone=clamp(round(1.9+f*2.6+groove),0,4);
        rect(z,stain[tone],x+u,-k)
      }
      if(k%6<3)rect(z,heart,u+radius-1,-k)
    }
    for(let i=0;i<3;i++){
      const u=-8+i*6,v=-22-i*27;
      oval(z,stain[1],u,v,4,6);oval(z,stain[3],u,v,3,5);oval(z,stain[0],u,v,2,3)
    }
    for(const [cx,cy,span] of [[-42,-h+28,22],[43,-h+23,21],[-27,-h+2,29],[28,-h-4,26],[(p.i-1)*10,-h-19,33]]){
      for(let j=0;j<13;j++){
        const a=r(-.7,.7)*span,u=cx+a,v=cy+6-j*1.2+abs(a)*.3;
        const k=j<5?0:j<10?1:2,rx=round(r(10,17)),ry=r(6,14);
        for(let x=-rx;x<=rx;x++){
          const dy=ry*Math.sqrt(1-(x/rx)**2),top=round(v-dy+r(-1,2));
          rect(z,leaves[k],u+x,top,1,dy*2+r(0,5));
          rect(z,leaves[k+1],u+x,top,1,r(2,6));
          if(r()<.52)rect(z,leaves[k+2],u+x,top-1,r(1,4),r(1,3));
          if(r()<.14)rect(z,leaves[k+3],u+x,top-2,2)
        }
      }
      for(let j=0;j<44;j++){
        const u=cx+r(-span,span),v=cy+r(-14,13)+.16*abs(cx-u);
        const n=1+Number(v<cy-4)+Number(v<cy-10);
        rect(z,leaves[n],u,v,3,2);rect(z,leaves[n+1],u+2,v-1,2);
        if(j%4===0)rect(z,leaves[n+2],u-1,v,2)
      }
    }
    // Bands of mint cloth mark trunks that can be harvested.
    const band=2*w+4;
    rect(z,ink,-w-2,-23,band,10);rect(z,pine,-w-1,-22,band-2,8);
    rect(z,sea,-w,-21,2*w,5);rect(z,mint,-w,-21,2*w,1);
    rect(z,mint,w-5,-20,3,4);rect(z,pine,-w+5,-20,3,6);
    return hardwoods[j]={image:z.canvas,leaves,w,h}
  }
  function tree(c,p,g,live,t){
    const {image,w,h,leaves}=hardwood(p);
    const hit=g.chop?.x===p.x&&g.chop.grove===p.grove&&!calm?.matches?g.chop:null;
    const age=hit?.age??2,dir=hit?.dir||1;
    const falling=!live&&age<.86,n=woodland.damage(g.campaign,p);
    oval(c,'#160e28a8',0,0,w+19,4);
    for(const d of [-1,1]){
      beam(c,-2,-14,d*(w+8),-4,6);
      beam(c,-2,-9,d*(w+12),-3,4);
      for(let j=0;j<3;j++)leaf(c,d*(w+j*4),-4,d)
    }
    rect(c,ink,-w-2,-14,w*2+4,15);rect(c,bark,-w,-14,w*2,14);
    for(let i=-w+1;i<w;i+=5)rect(c,i<0?shadow:rust,i,-8,3,8);
    if(!live){
      oval(c,ink,0,-13,w+2,6);
      for(const [scale,color] of [[1,heart],[.81,cut],[.63,heart],[.42,rust],[.2,cut]])oval(c,color,0,-13,w*scale,5*scale)
    }else{
      for(let i=-w;i<w;i+=3)rect(c,i>4?cut:i>0?rust:shadow,i,-14,2,6+round(4*cos(i)))
    }
    if(live||falling){
      c.save();c.translate(0,-13);
      const u=clamp((age-.068)/.66);
      const turn=falling?u*u*1.53-.09*sin(u*PI):age<.36?.054*sin(age*27)*(1-age/.36):0;
      if(turn)c.rotate(dir*turn);
      if(falling)c.globalAlpha=1-smooth(.5,.84,age);
      c.drawImage(image,-72,-151);firstLight.ribbon(c,-4,-19,t);
      if(n){
        c.save();c.scale(-dir,1);
        const depth=round(1.6*w*n/p.hits);
        poly(c,ink,[-w-2,-14,-w+depth+3,-7,-w-2,1]);
        poly(c,cut,[-w,-12,-w+depth,-7,-w,-1]);
        line(c,heart,-w,-12,-w+depth,-7,2);
        line(c,rust,-w,-6,-w+depth,-7);
        for(let i=0;i<n;i++)rect(c,heart,-w+2+i*3,-4,2,3);
        c.restore()
      }
      c.restore();
      if(live){
        const q=g.campaign.town;
        const target=p.grove===1&&q.quest==='bridge'&&!q.bridge&&!(q.felled&p.id)&&!(q.felled&(q.felled-1));
        if(target)firstLight.beacon(c,0,-h-54,t);
        if(n||abs(g.x-p.x)<64)for(let i=0;i<p.hits;i++){
          const x=round((i-(p.hits-1)/2)*7);
          rect(c,ink,x-3,-56,7,7);rect(c,i<n?mint:bark,x-2,-55,5,5);
          rect(c,i<n?heart:cut,x-2,-55,5)
        }
      }
    }
    if(age<1.25){
      c.save();c.globalAlpha=1-smooth(.65,1.22,age);
      for(let j=0;j<(live?12:24);j++){
        const u=(age+(.037*j)%1),a=sin(j*8.78),rx=round(sin(j+u*11)*3);
        const x=dir*age*(live?13:62)+a*46+sin(5*u+j)*12;
        const y=-h+22*cos(j*17)+58*age*age;
        line(c,leaves[2],x,y,x+rx,y+2,3);line(c,leaves[4],x,y,x+rx,y+2)
      }
      c.restore()
    }
    if(age<.35){
      const f=age/.35;
      for(let j=0;j<8;j++){
        const x=dir*(sin(j*22)*14+25)*f,v=-19-17*sin(PI*f)*sin(j*12)+16*f;
        line(c,j%2?cut:heart,x,v,x+4*cos(j+f*6),v+3*sin(j+f*6),2)
      }
    }
  }
  function boughs(c,cam,w,t,g){
    if(calm?.matches)t=0;
    for(const p of woodland.trees(g)){
      const x=p.x-cam,y=218-round(woodland.at(p.x,g));
      if(abs(x)>w/2+(p.grove?176:48))continue;
      const live=woodland.available(g.campaign,p);
      c.save();c.translate(x,y);
      if(p.grove){
        tree(c,p,g,live,t);
        c.restore();continue
      }
      limb(c,p,live,t);
      const q=g.campaign.town;
      if(live&&(!q||needsSticks(q)))firstLight.beacon(c,0,-39,t);
      const chips=g.splinters;
      if(chips?.x===p.x&&chips.age<.65&&!calm?.matches){
        const f=chips.age/.65;
        c.globalAlpha=1-f*f;
        for(let j=0;j<13;j++){
          const u=(sin(j*23)*27+chips.dir*21)*f,v=-9-(18+(j%5)*6)*sin(PI*f)+f*10;
          line(c,ink,u,v,u+cos(j+13*f)*4,v+sin(j+13*f)*4,2);
          line(c,j%3?cut:mint,u,v,u+cos(j+13*f)*4,v+sin(j+13*f)*4)
        }
      }
      c.restore()
    }
    const q=g.campaign.town;
    const back=q?q.quest==='sticks'&&!needsSticks(q)||q.quest==='stone'&&!needsStone(q):g.campaign.stage===2;
    if(!g.grove&&back&&abs(woodland.home-cam)<w/2+10)
      firstLight.beacon(c,woodland.home-cam,148,t)
  }
  // One forked twig flies clear of the stump. Draw it above the grass and
  // keeper so the landing reads even if the player runs through the break.
  function twig(c,cam,g){
    const {x:root,age,dir}=g.splinters,still=calm?.matches;
    const t=still ? .8 : age,flight=clamp(t/.44),bounce=clamp((t-.44)/.19),skip=clamp((t-.63)/.09);
    const arc=f=>4*f*(1-f);
    const pull=smooth(.95,woodland.pickupTime,t);
    const distance=22*flight+5*bounce+2*skip;
    const u=root+dir*distance,ground=218-woodland.at(u,g);
    const height=12*(1-flight)+29*arc(flight)+6*arc(bounce)+arc(skip);
    const x=round(lerp(u,g.x,pull)-cam);
    const pocket=198-woodland.at(g.x,g)-g.lift;
    const y=round(lerp(ground-4-height,pocket,pull)-12*arc(pull));
    c.save();
    c.globalAlpha*=1-smooth(woodland.pickupTime-.1,woodland.pickupTime,age);
    if(!pull)oval(c,'#140f22ab',x,ground,9-height*.12,1);
    c.translate(x,y);c.scale(dir,1);
    const tip=round(4*sin(tau*flight)-arc(bounce)+3*pull);
    const slope=round((woodland.at(u+dir*7,g)-woodland.at(u-dir*7,g))*.5);
    const a=1+tip+slope,b=-1-tip-slope;
    glow(c,0,-2,19,'#ffbc56',.42,13);
    // Dark bark, fresh cut, and a living sprig on the upper fork.
    line(c,ink,-8,a-2,4,b-2,5);line(c,ink,-2,-1,-5,-7,4);
    line(c,rust,-7,a-1,4,b-1,3);line(c,cut,-1,0,-4,-6,2);
    line(c,cut,-6,a-1,5,b-1);
    rect(c,heart,-4,-6,2);rect(c,heart,-7,a-1,3,3);rect(c,cut,-6,a,2);
    rect(c,heart,5,b-1,2,2);
    line(c,ink,0,-3,3,-6,4);line(c,fern,1,-3,3,-5,3);
    line(c,lime,1,-3,4,-6,2);rect(c,mint,4,-6,2);
    if(!still&&age>.44&&age<.72){
      const f=(age-.44)/.28;
      speck(c,8+4*f,-5-6*f,2*sin(f*PI),heart)
    }
    c.restore()
  }
  return {gate,boughs,twig}
})();
