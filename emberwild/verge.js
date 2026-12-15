'use strict';
// Two planes on the near side of the road. Feet brush the first one.
// The second one is close to the lens and never reaches the walking plane.
const verge=(()=>{
  const calm=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  // Silhouette, shadow, stalk, local colour, rim, light.
  const gardens=[
    ['#171329','#402136','#743332','#b34624','#ef8938','#ffcc69'],
    ['#101925','#21313a','#386261','#43998b','#cd5831','#ffa249'],
    ['#090f23','#102538','#185058','#248387','#6adfc7','#bcffee'],
    ['#180f2b','#30224c','#605081','#b095bb','#4fffd3','#d3ffee'],
    ['#1d182b','#47263d','#782343','#ac1233','#c2ad94','#ffeac4'],
    ['#21212a','#47402e','#767531','#bc8935','#fbcc60','#fff2a9'],
    ['#0a0c23','#181539','#363063','#524b8d','#ffa947','#fff5ac']
  ];
  const stride=[122,148,108,126,147,82,144];
  const cols=11,rows=5,cell=68,depth=34,near=116,height=77;
  let atlas;

  // A stable mixer for the column. Position, species and resting angle
  // depend only on the world coordinate, including west of the landing.
  function noise(i,site){
    const h=Math.imul(i+1013*site+21,0x45d9f3b);
    return Math.imul(h^(h>>>16),0x45d9f3b)>>>0
  }
  function leaf(z,p,x,y,d,big,edge){
    const n=big?8:4;
    for(let j=0;j<n;j++){
      const h=1+round(2.2*n/8*sin(PI*j/n)),u=x+d*j,v=y-round(.54*j);
      rect(z,p[0],u,v-h-1,1,h*2+2);
      rect(z,p[edge],u,v-h,1,h);rect(z,p[edge-1],u,v,1,h);
      if(j>n/3&&j<n-1)rect(z,p[edge+1],u,v-h)
    }
  }
  function grain(z,p,x,y,d,big,edge){
    const n=big?8:5;
    line(z,p[0],x-1,y,x+d*round(n/2)-1,y-n*2,2);
    for(let j=0;j<n;j++){
      const u=x+d*floor(j/2),v=y-j*2,k=j&1?-1:1;
      rect(z,p[edge-1],u-1,v,3,2);
      rect(z,p[edge],u+k-1,v-1,3,2);
      rect(z,p[edge+1],u+k,v-2,1,2)
    }
  }
  function bud(z,site,p,x,y,d,big,edge){
    if(site===2){
      // A velvet reed head outlined by the reflected moon.
      const h=big?13:7;
      rect(z,p[0],x-2,y-h,5,h+2);rect(z,p[edge-1],x-1,y-h,3,h);
      rect(z,p[edge],x-1,y-h,1,h-1);rect(z,p[edge+1],x-1,y-h,2)
    }else if(site===3){
      const a=big?6:3;
      oval(z,p[0],x,y,a+1,a);oval(z,p[edge-1],x,y,a,a-1);
      rect(z,p[edge],x-a+1,y-2,2*a-1,2);rect(z,p[4],x-1,y+1,2,2);
      rect(z,p[5],x,y+1)
    }else if(site===5)grain(z,p,x,y,d,big,edge);
    else{
      leaf(z,p,x,y,d,big,edge);
      leaf(z,p,x,y+2,-d,big,Math.max(2,edge-1))
    }
  }
  function paintPatch(z,site,form,bend){
    const p=gardens[site],r=randomSeed(27113+site*151+form*919);
    const grainy=site===5,reeds=site===2,stalks=grainy?11:reeds?8:6;
    oval(z,p[0]+'ad',1,1,16,2);
    for(let i=0;i<stalks;i++){
      const foot=round(r(-12,12)),h=round(r(6,grainy?18:reeds?20:16));
      // Resting shoots fan out. The bases stay put as the tips flatten.
      const a=clamp(foot*.043+r(-.24,.24)+bend*.24,-1.41,1.41);
      const u=foot+round(sin(a*.58)*h*.46),v=-round(cos(a*.58)*h*.46);
      const x=u+round(sin(a)*h*.54),y=v-round(cos(a)*h*.54);
      const d=a<0?-1:1,color=i%3===0?3:2;
      line(z,p[0],foot,0,u,v,2);line(z,p[0],u,v,x,y,2);
      line(z,p[color],foot,0,u,v);line(z,p[color],u,v,x,y);
      if(i%3===0||grainy&&i%2===0)bud(z,site,p,x,y,d,false,i===0?4:3);
      else if(reeds||grainy)line(z,p[3],u,v,x+3*d,y-3);
      else leaf(z,p,x,y,d,false,2+i%2)
    }
    for(let i=0;i<12;i++){
      const x=round(r(-14,14)),y=round(r(-2,2));
      rect(z,p[0],x-1,y,4,2);rect(z,p[i%3+1],x,y,3)
    }
  }
  function finial(z,p,d,wave){
    // A low stone baluster with a strip of crimson cloth caught on it.
    rect(z,p[0],-10,-47,21,49);rect(z,p[1],-7,-46,5,46);
    rect(z,p[0],-15,-52,31,9);rect(z,p[4],-14,-52,25);
    rect(z,p[1],-13,-50,25,4);rect(z,p[4],-12,-48,4);
    for(let j=0;j<40;j++){
      const x=(j+4)*d,y=-46+round(4*sin(j*.16+wave)+.14*j);
      const h=j<31?12:12-2*(j%3)-round((j-30)*.6);
      rect(z,p[0],x,y-1,1,h+2);
      rect(z,p[sin(j*.21+wave)>.25?3:2],x,y,1,h);
      rect(z,p[3],x,y,1,2);if(j<29)rect(z,p[4],x,y+3)
    }
  }
  function bough(z,p,d,r,wave){
    // A low branch with small clusters of autumn berries at the forks.
    const x=-32*d,t=round(wave*3);
    line(z,p[0],x,-5,-4*d,-27,8);line(z,p[0],-4*d,-27,34*d,-48+t,5);
    line(z,p[1],x,0,-4*d,-27,3);line(z,p[2],-4*d,-27,34*d,-48+t);
    for(let i=0;i<7;i++){
      const u=d*(i*7-15),v=-20-i*4+t,s=i%2===0?-d:d;
      const a=u+s*round(r(4,14)),b=v-round(r(4,14));
      line(z,p[0],u,v,a,b,3);line(z,p[1],u,v,a,b);
      leaf(z,p,a,b,s,true,i%2?2:3);leaf(z,p,a,b+1,-s,true,2);
      if(i%3===0)for(let j=-1;j<2;j++){
        const h=b+7-2*abs(j);
        oval(z,p[0],a+j*4,h,3);oval(z,p[3],a+j*4,h,2);
        rect(z,p[4],a+j*4-1,h-1)
      }
    }
  }
  function ruin(z,p,d){
    // Broken arch holding one of the small votive lamps.
    rect(z,p[0],-9,-46,19,48);rect(z,p[1],-7,-45,8,45);
    rect(z,p[2],-6,-37,2,35);rect(z,p[3],-5,-32,1,9);
    for(let j=0;j<33;j++){
      const y=-50-round(15*sin(j*.046)),x=j*d;
      rect(z,p[0],x,y,1,8+round(16*(1-j/33)**4));rect(z,p[2],x,y,1,2)
    }
    const x=27*d;
    rect(z,p[0],x-1,-60,3,27);rect(z,p[3],x,-59,1,25);
    for(let i=-7;i<=7;i++){
      const h=6-abs(i)*.63;
      rect(z,p[0],x-i,-29-h-2,1,2*h+4);
      if(abs(i)<5)rect(z,p[4],x-i,-29-h,1,2*h+1)
    }
    rect(z,p[5],x-2,-32,3,7);rect(z,p[4],x,-19,1,3)
  }
  function silhouette(z,site,form,wave){
    const d=form%2?-1:1,p=gardens[site],r=randomSeed(5301+site*65+form*111);
    if(site===0&&form!==2)bough(z,p,d,r,wave);
    if(site===4&&form!==2)finial(z,p,d,wave);
    if(site===6&&form!==2)ruin(z,p,d);
    if(site===1&&form!==2){
      rect(z,p[0],-9,-53,18,56);rect(z,p[1],-6,-53,5,55);
      for(const y of [-55,-34]){
        rect(z,p[0],-13,y,26,7);rect(z,p[2],-12,y,24);
        rect(z,p[3],-10,y+2,2,2);rect(z,p[2],6,y+2,2,2)
      }
      for(let i=0;i<6;i++){
        const x=round(12*sin(i*.89+wave*.22)),y=-47+5*i;
        leaf(z,p,x,y,d,true,i===2?4:2)
      }
    }
    const reed=site===2||site===5;
    const crown=reed||site===3||form===2;
    const blades=site===2?11:reed?18:crown?11:7;
    for(let j=0;j<blades;j++){
      const start=round(r(-19,19)),s=start>0?1:-1;
      const end=start+round(s*r(5,22)+wave*4),h=round(r(11,site===2?40:crown?54:26));
      const u=round(lerp(start,end,.26));
      line(z,p[0],start,-1,u,-h*.6,4);line(z,p[0],u,-h*.6,end,-h,3);
      line(z,p[1],start,0,u,-h*.6,2);line(z,p[1],u,-h*.6,end,-h,2);
      if(j%3===0||!reed)bud(z,site,p,end,-h,s,true,j%4?2:3);
      if(reed||site===3)line(z,p[2],u,-h*.6,end+6*s,-h-3);
      else leaf(z,p,u,-h*.6,s,true,2)
    }
    if(site===2){
      for(const k of [-1,1]){
        const x=k*11+round(6*wave),y=k===d?-47:-35;
        line(z,p[0],k*4,0,x,y,2);line(z,p[2],k*4,0,x,y);
        bud(z,site,p,x,y,k,true,3);
        rect(z,p[4],x-1,y-13,2)
      }
    }
  }

  // At most two sheets for the current biome. Paint each pose on first
  // use. No per-tile canvases or state machines trail behind the camera.
  function frame(z,site,big,row,col,x,y){
    const cache=big?atlas.near:atlas.path;
    const w=big?near:cell,h=big?height:depth,n=big?5:cols;
    const i=col+n*row,u=col*w,v=row*h;
    if(!cache.ready[i]){
      const c=cache.z??=sheet(n*w,(big?3:rows)*h);
      c.save();c.translate(u+w/2,v+h-(big?3:5));
      if(big)silhouette(c,site,row,(col-2)*.5);
      else paintPatch(c,site,row,col-5);
      c.restore();cache.ready[i]=true
    }
    z.drawImage(cache.z.canvas,u,v,w,h,x-w/2,y,w,h)
  }
  function draw(z,cam,w,t,g,site,H=300,offset=0){
    const raid=g.drop?.raid,town=raid?.town;
    if((site&&town?.lane!=='street')||!gardens[site])return;
    if(atlas?.site!==site)atlas={site,near:{ready:[]},path:{ready:[]}};
    const still=calm?.matches,shift=raid?.defense?755:0;
    const anchor=round(cam)+shift,hero=(g.x??cam)+shift;
    const west=site?(town.west??-2160)+28:-102,east=site?(town.gate??1500)-93:893;
    const gap=stride[site],width=w/2;
    const velocity=(g.dash?g.dashDir*2:clamp((g.v||0)/120,-1.2,1.2))||0;
    const contact=1-smooth(2,24,g.lift||0);
    const hills=site&&typeof terrain!=='undefined'?terrain:null;
    const alpha=z.globalAlpha,opacity=site&&raid?.extinguished?alpha*.58:alpha;
    for(let i=floor((anchor-width-64)/gap);i*gap<anchor+width+64;i++){
      const seed=noise(i,site),x=i*gap+(seed%43)-21;
      if(x<west||x>east||abs(x-anchor)>width+cell/2)continue;
      // The pond owns the bank. A grass clump spreads 16 pixels on
      // either side of its anchor, well beyond the central stalk.
      if(hills&&(hills.water(g,x)||hills.water(g,x-16)||hills.water(g,x+16)))continue;
      const rise=hills?round(hills.at(g,x)):0;
      const dx=x-hero,reach=contact*(1-smooth(9,36,abs(dx)));
      const passed=-Math.sign(velocity)*dx;
      let bend=0;
      if(!still){
        const sway=sin(1.72*t+x*.025)+.48*cos(3*t-seed%31);
        const drag=contact*velocity*(smooth(-31,4,passed)-smooth(22,64,passed));
        const spring=contact*velocity*smooth(28,67,passed)*(1-smooth(67,96,passed));
        bend=clamp(round(sway+4*reach*clamp(dx/10,-1,1)+4*drag-1.7*spring),-5,5)
      }
      z.globalAlpha=opacity*(1-.76*reach);
      frame(z,site,false,(seed>>>11)%rows,bend+5,x-anchor,193+((seed>>>6)%3)-rise)
    }
    // Foreground parallax is spatial, never integrated from frame time.
    // Bound the fringe to the island so it clears the sky at either end.
    const gapNear=site===2?332:262,rate=still?1:1.18;
    const center=round(anchor*rate);
    z.globalAlpha=opacity;
    for(let i=floor((center-width-145)/gapNear);i*gapNear<center+width+145;i++){
      const seed=noise(i+335,site),x=i*gapNear+seed%119-59;
      if(x<west*rate||x>east*rate||abs(x-center)>width+near/2)continue;
      const phase=still?0:round(2*sin(t*1.48+seed%73));
      frame(z,site,true,((i+site)%3+3)%3,phase+2,x-center,H-offset-height+2+(seed>>>12)%12)
    }
    z.globalAlpha=alpha
  }
  return {draw}
})();
