'use strict';
// Frame-sized, local impact effects. No extra fullscreen layers or filters.
const impact=(()=>{
  const reduced=(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  const rise=(g,x)=>g&&typeof terrain!=='undefined'?round(terrain.at(g,x)):0;
  const depth=(g,x)=>g&&typeof terrain!=='undefined'?terrain.water(g,x):0;
  const palette=[
    ['#ff731f','#ffd654','#fff6b9'],
    ['#19afc5','#60ffe7','#e4ffff'],
    ['#9457fa','#eb99ff','#ffe9ff'],
    ['#30b56f','#bcff61','#faffd7'],['#3ea7ff','#99faff','#ffffff'],['#e64428','#ffbd39','#fffbbe'],
    ...gear.slice(6).map(item=>item.inks)
  ];
  let kick=0,age=1,sign=1,fresh=false;
  // Three small, reusable silhouette buffers. Capture by distance on the
  // pixel grid so fast displays never add extra ghosts to a slide.
  const trails=Array.from({length:3},()=>({art:null,x:0,age:1}));
  // Tall crests and a returning spear reach well beyond the idle silhouette.
  const half=58,top=78,height=84;
  let next=0,lastX=null;
  function trail(c,g,cam,t){
    if(reduced.matches)return;
    for(const o of trails)if(o.age<.115){
      c.globalAlpha=.28*(1-o.age/.115);
      c.drawImage(o.art.canvas,round(o.x-cam)-half,o.y-top)
    }
    c.globalAlpha=1;
    if(!g.dash){lastX=null;return}
    if(lastX!==null&&abs(g.x-lastX)<12)return;
    const o=trails[next];next=(next+1)%trails.length;
    const z=o.art||(o.art=sheet(half*2,height));
    z.clearRect(0,0,half*2,height);
    drawHero(z,half,top,t,g.phase*g.facing,0,g.facing,g.look,1.05*g.dashDir*g.facing,g.equipped,arms.pose(g),g);
    z.globalCompositeOperation='source-in';
    rect(z,g.riposte>0?'#ffda63':'#77eaff',0,0,half*2,height);
    z.globalCompositeOperation='source-over';
    o.x=lastX=g.x;o.y=218-round(g.lift||0)-rise(g,g.x);o.age=0
  }
  const badge=$('chain'),z=badge.getContext('2d');
  function reset(){
    age=1;kick=0;fresh=false;badge.hidden=true;lastX=null;tower=null;for(const o of trails)o.age=1
  }
  function tick(dt,g,fx){
    // Impacts arrive during the simulation step immediately before tick.
    // Keep frame zero so even a two-frame tap has a readable direction.
    if(!fresh)age+=dt;fresh=false;
    for(const o of trails)if(o.age<.115)o.age+=dt;
    if(g?.floor&&fx&&g.mode==='play')disturb(g,fx,dt)
  }
  function push(dir,power){
    if(age<.055&&power<kick)return;
    age=0;kick=power;sign=dir;fresh=true
  }
  function offsetX(){
    if(reduced.matches||age>.17)return 0;
    return round(sign*kick*Math.cos(age*50)*(1-age/.17)**2)
  }
  const angles={rise:-.82,rake:-.82,bash:1.22,crush:1.22,meteor:1.22,wheel:-.08,
    harvest:-.08,point:-.08,lunge:-.08,cut:.63};
  function hit(fx,x,b){
    const {first,dir,stage,type,y,defeated,beat=0}=b;
    const move=gear[b.weapon??type].moves[stage],motion=move?.beats?.[beat]?.motion;
    const final=b.final??(move?.finish&&beat===(move.beats?.length||1)-1);
    // A tight flurry builds to one clear impact. A different contact angle
    // on the return stroke keeps successive cuts visible at the same point.
    const light=!final&&!b.counter&&(move?.link<.217||move?.beats?.length>1);
    const theta=angles[motion]??(move?.sweep ? .46 : type===1 ? -.06 : move?.pose===1 ? -.78 : type===2&&final ? 1.22 : .65);
    const weight=b.dive?1.25:b.tip?1.18:1+.16*(b.charge||0);
    if(first)push(dir,Math.min(4,(type===2?1.8:1)*(light?.54:1)*weight+(final?1.3:0)+(b.counter?.85:0)+(defeated?.45:0)));
    const power=(final?1.23:light?.74:1)*(first?1:.65)*(type===2?1.14:1)*(b.counter?1.3:1)*weight;
    if(defeated){
      // A lethal hit leaves the lit silhouette for a few frames even though
      // the monster no longer participates in collision or loot checks.
      const drift=reduced.matches?0:dir*(defeated.boss?5:14)*power;
      fx.push({kind:'echo',x,y:218,age:0,life:defeated.boss?.62:.38,drift,foe:defeated})
    }
    fx.push({kind:'contact',x,y,age:0,life:final?.245:b.tip?.215:light?.122:.18,type,weapon:b.weapon,counter:b.counter,
      ring:final||b.counter||type===2&&!light,tip:b.tip,dive:b.dive,theta,dir,power});
    const count=reduced.matches?0:Math.min(first?13:5,round((light?6:9)*power));
    for(let i=0;i<count;i++){
      const angle=(Math.random()-.58)*(b.tip?.84:2.3),v=(70+Math.random()*145)*Math.min(power,1.52);
      const dx=(i%4===3?-.63:1)*dir*cos(angle),dy=sin(angle);
      fx.push({kind:'chip',x,y,origin:x,age:0,life:.14+.21*Math.random(),dx,dy,vx:dx*v,vy:dy*v,
        gravity:174,w:1+(i%5===0),color:palette[b.weapon??type][i%3]})
    }
  }
  function slam(fx,x,dir){
    push(dir,1.9);
    if(reduced.matches)return;
    for(let i=0;i<10;i++){
      const dx=(i%4===0?-1:1)*dir;
      fx.push({kind:'chip',x:x+dx*i,origin:x+dx*i,y:217,age:0,life:.23+Math.random()*.21,dx,dy:-.85,
        vx:dx*(13+Math.random()*50),vy:-40-Math.random()*71,gravity:295,w:1+i%3,color:i%2?'#e7abfe':'#b5795b'})
    }
  }
  // Flower pots are scenery. Keep their state outside the run and remember
  // the broken ones when the player doubles back through a different lane.
  const roads=new WeakMap(),empty=[];
  let tower=null;
  const glaze=[
    ['#713444','#bf6040','#faab65','#6b973e','#ffc26d'],
    ['#2e3557','#396d86','#93d9d0','#478e7a','#a1e1ed'],
    ['#482442','#8e4261','#d58c9a','#835481','#e3adc3']
  ];
  const pot=x=>({x,bend:0,toss:0,broken:false});
  function pots(g){
    if(!g.drop)return tower??=(g.floor%5?[-157,102].map(pot):empty);
    const raid=g.drop.raid,t=raid?.town;
    if(!t||raid.defense||!t.roads)return empty;
    const road=t.roads[t.lane];
    if(!road)return empty;
    if(roads.has(road))return roads.get(road);
    let xs=[];
    if(t.foundry){
      xs=({street:[-1940,-1446,-888,-362,248,862,1504],roof:[-1270,-288,330,1172],
        below:[-1208,-438,862,1446]})[t.lane]||[]
    }else{
      // Keep the silhouette of every provision and objective unobstructed.
      for(const p of t.posts)if(p.lane===t.lane&&p.stage==='road'){
        const x=[p.x-42,p.x+40,p.x-78].find(u=>u>road.from+60&&u<t.gate-70&&
          !road.sites.some(s=>abs(u-s.x)<50)&&!xs.some(x=>abs(u-x)<128));
        if(x!==undefined)xs.push(x)
      }
    }
    // Tuck fragile ceramics onto dry soil, clear of the reeds at the edge.
    // Use the nearest available bank, preserving the street's authored count.
    if(t.lane==='street'&&typeof terrain!=='undefined'){
      const pools=terrain.profile?.(g)?.ponds||[];
      xs=xs.map(x=>{
        const pool=pools.find(p=>p.left-10<x&&x<p.right+10);
        if(!pool)return x;
        const choices=[pool.left-15,pool.right+15,pool.left-36,pool.right+36];
        return choices.sort((a,b)=>abs(x-a)-abs(x-b)).find(u=>
          !pools.some(p=>p.left-8<u&&u<p.right+8)&&!road.sites.some(s=>abs(u-s.x)<28))??x
      })
    }
    const list=xs.map(pot);roads.set(road,list);return list
  }
  function disturb(g,fx,dt){
    const list=pots(g);if(!list.length)return;
    const a=g.swing;
    let zones,crack=0;
    for(const p of list){
      const dx=p.x-g.x;
      if(p.broken||abs(dx)>230)continue;
      if(!reduced.matches){
        // Wind from a passing keeper bends the stalks, which overshoot once.
        const wind=g.dash?g.dashDir*2:clamp(g.v/104,-1,1);
        const near=1-smooth(5,35,abs(dx));
        const target=wind*5*near*(1-smooth(5,38,g.lift));
        p.toss+=((target-p.bend)*260-p.toss*17)*dt;
        p.bend+=p.toss*dt
      }
      if(!a?.released||(!a.groundSlam&&g.lift>19)||a.age>a.move.windup+a.move.active+1e-8)continue;
      zones??=strikeZones(a,a.age-a.move.windup);
      const d=dx*a.dir;
      if(!zones.some(s=>d>=-s.back&&d<=s.front))continue;
      const town=g.drop?.raid?.town;
      if(town?.foundry&&districts.occluded(town,g.x,p.x))continue;
      p.broken=true;crack=Math.sign(dx)||a.dir;
      if(!reduced.matches)fx.push({kind:'motion',id:'shard',x:p.x,y:217,age:0,life:.54,
        inks:glaze[province(g)],dir:crack,heavy:gear[a.type].family===2})
    }
    if(crack&&typeof audioEngine!=='undefined')audioEngine.play('pottery',crack)
  }
  function ground(c,g,cam,w,t){
    const [low,mid,high,stem,bloom]=glaze[province(g)],outline='#21162c';
    for(const p of pots(g)){
      const x=round(p.x-cam);
      if(abs(x)>w/2+24)continue;
      const y=218-rise(g,p.x);
      oval(c,'#160d2677',x,y-1,11,2);
      if(p.broken){
        rect(c,outline,x-5,y-4,10,4);rect(c,mid,x-4,y-3,8,2);
        rect(c,high,x-4,y-3,3);rect(c,low,x-5,y-6,3,4);
        const right=216-rise(g,p.x+10);
        rect(c,mid,x+9,right,4,2);rect(c,high,x+10,right,2);
        rect(c,bloom,x-9,216-rise(g,p.x-9),2);rect(c,stem,x+6,217-rise(g,p.x+6),2);
        continue
      }
      const lean=reduced.matches?0:round(p.bend+.75*sin(2.8*t+p.x));
      // Bent stems and a pair of small blossoms, tied under a glazed lip.
      for(let i=-1;i<=1;i++){
        const a=x+lean+i*6,h=y-24+abs(i)*3-i;
        line(c,stem,x+i,y-14,a,h,2);
        rect(c,stem,a-i*2-2,h+3,4,2);
        rect(c,bloom,a-1,h-1,3,3);rect(c,high,a-2,h,5);rect(c,'#fff0bc',a,h)
      }
      oval(c,outline,x,y-8,8,7);oval(c,low,x,y-8,7,6);
      oval(c,mid,x-2,y-9,5,5);rect(c,high,x-5,y-10,2,3);
      rect(c,outline,x-6,y-17,13,5);rect(c,mid,x-5,y-16,11,3);
      rect(c,high,x-5,y-16,8);rect(c,low,x-5,y-14,11);
      rect(c,high,x-6,y-6,10);rect(c,high,x-3,y-7,2,3);
      rect(c,outline,x-5,y-3,11,3);rect(c,mid,x-4,y-3,9,2)
    }
  }
  function fragments(c,o,x,k,g){
    if(reduced.matches)return;
    const [low,mid,high,stem,bloom]=o.inks;
    for(let i=0;i<9;i++){
      const f=Math.min(1,k*(1.42+i%4*.17)),d=i%3?1:-.72;
      const a=x+o.dir*d*(3+(11+i*2)*(o.heavy?1.5:1)*(1-(1-k)**2));
      const v=o.y-rise(g,o.x+a-x)-2-(1-f)*(9+4*f*(8+i%5*4))-abs(sin(9*k))*5*(1-k);
      const r=2+k*13+i*4;
      if(i<6){
        const u=a+3*cos(r),h=v+3*sin(r);
        line(c,low,a,v,u,h,3);line(c,mid,a,v,u,h,2);rect(c,high,u,h,2)
      }else{
        const y=v-(1-k)*13;
        line(c,stem,a,y,a-4*sin(r),y+3*cos(r));
        rect(c,bloom,a,y,2,2)
      }
    }
  }
  const dust=[
    ['#9e6148','#e6a062','#ffdb91'],
    ['#59788a','#7cb6b9','#d2f0df'],
    ['#754f80','#b881a1','#f3bead']
  ];
  function province(g){
    return g.drop?.raid?.town?.index??(!g.drop&&g.floor?Math.min(2,floor((g.floor-1)/5)):0)
  }
  // One world-space mark per event. Its origin stays on the takeoff,
  // landing or dodge frame, even while the camera continues to travel.
  function motion(fx,g,id,x,dir){
    const y=217-round(g.lift||0);
    if(id==='jump'&&g.lift>g.stand)return;
    dir=Math.sign(dir||g.facing||1);
    if(id==='evade'){
      fx.push({kind:'motion',id,x,y:y-21,dir,life:.34,age:0});
      return
    }
    if(reduced.matches)return;
    if(id==='dodge'){
      fx.push({kind:'motion',id,x,y:y-18,dir,life:.18,age:0});
      if(g.airDashUsed)return
    }
    const land=id==='land',step=id==='step',run=clamp(abs(g.v||0)/118);
    const force=land?clamp(g.motion?.land??.5):step?run*.55:id==='dodge'?.75:.35;
    if(land&&force>.74)push(g.facing,1.25*force);
    // A splash replaces dust only when the boots touch the water.
    if(depth(g,x)>(g.lift||0))return;
    const side=step||id==='dodge'?dir:Math.sign(g.v||0);
    fx.push({kind:'motion',id:'dust',x,y,step,land,force,dir:side,back:step||id==='dodge',
      age:0,life:step?.18+.06*run:.22+.14*force,inks:dust[province(g)],foot:g.mounted?12:4})
  }
  function drawMotion(c,o,x,k,g){
    const {id,dir}=o;
    if(id==='shard'){fragments(c,o,x,k,g);return}
    if(id==='dust'){
      if(reduced.matches)return;
      const f=o.force,b=1-(1-k)**2;
      for(let side=-1;side<=1;side+=2){
        if(o.back&&side===dir)continue;
        const u=x+side*round(o.foot+(5+15*f)*b)-dir*round(3*b);
        const ground=o.y===217;
        if(ground&&depth(g,o.x+u-x)>0)continue;
        const y=o.y-rise(g,ground?o.x+u-x:o.x);
        const r=round((o.step?1+f:1.7+2.5*f)*(1-k));
        if(o.land&&f>.56&&k<.66){
          // Compressed dust skims the surface first. The outer lip curls
          // upward a few frames later and falls back into the path.
          const v=u+side*(8+10*f)*b,h=(6+6*f)*sin(PI*k*1.45);
          const lip=ground?o.y-rise(g,o.x+v-x):y;
          poly(c,o.inks[1],[u-side*6,y-1,v-side*2,lip-3,v+side*5,lip-h,v+side*2,lip-1]);
          line(c,o.inks[2],v,lip-4,v+side*5,lip-h);
          line(c,o.inks[2],v+side*2,lip-1,v+side*round(13*(1-k)),lip-1);
          rect(c,o.inks[1],v+side*9,lip-h-3,2)
        }
        if(r>0){
          oval(c,o.inks[0],u,y-1-round(4*k),r+1,r);
          rect(c,o.inks[1],u-r,y-r-round(4*k),r+2)
        }
        const count=o.step?2:round(3+4*f);
        for(let i=0;i<count;i++){
          const p=(i*7%5)*.2;
          const a=u+side*(2+p*(6+10*f))*b,h=(2+f*7)*(1.2-i/count);
          rect(c,o.inks[(i+1)%3],a,y-1-round(4*k*(1-k)*h),1+i%2,1)
        }
        if(!o.step&&k<.53)line(c,o.inks[2],u-side*r*2,y-1,u+side*r,y-1)
      }
      return
    }
    const y=o.y-rise(g,o.x);
    const perfect=id==='evade',ink=perfect?'#ffd055':'#79f4ff',white=perfect?'#ffffcb':'#edffff';
    if(reduced.matches){
      if(perfect)speck(c,x,y-15,5,ink);
      return
    }
    // A cyan air wake opens toward travel. A perfect dodge catches a
    // second brass arc and leaves a four-point glint at the near miss.
    const b=1-(1-k)**3,r=perfect?12+16*b:6+12*b;
    const center=x+dir*round((perfect?6:14)*b);
    glow(c,center,y,r*1.35,perfect?'#ff9b25':'#34ccd8',perfect?.68:.28);
    for(let s=-1;s<=1;s+=2){
      const v=y+s*round(r*.83),u=center-dir*round(r*.52);
      line(c,ink,center-dir*round(r*.69),y+s*3,u,y+s*round(r*.56),perfect?2:1);
      line(c,white,u,y+s*round(r*.56),center,y+s*round(r),perfect?2:1);
      line(c,ink,center,y+s*round(r),center+dir*round(r*.65),v);
      if(perfect){
        const h=y+s*round(.53*r);
        line(c,ink,center+dir*round(r*.57),h,center+dir*round(r*.77),y+s*4,2);
        speck(c,u,v,round(3*(1-k)),white)
      }
    }
    if(perfect){
      const w=round(12*(1-k));
      poly(c,ink,[x,y-w-3,x+3,y,x,y+w+3,x-3,y]);
      speck(c,x,y,w,white)
    }
  }
  function draw(c,o,x,k,g){
    if(o.kind==='motion'){drawMotion(c,o,x,k,g);return}
    // Keep a chip's ballistic path relative to the point of contact, even
    // when it clears the crest and the ground drops away beneath it.
    const y=o.y-rise(g,o.origin??o.x);
    if(o.kind==='chip'){
      if(y>218-rise(g,o.x))return;
      const len=round((1-k)**2*6);
      line(c,o.color,x,y,x-len*o.dx,y-len*o.dy,o.w);
      return
    }
    const [dark,bright,white]=o.counter?['#ffa526','#ffea74','#ffffe4']:palette[o.weapon??o.type],side=o.dir;
    const power=Math.min(o.power,1.55);
    if(reduced.matches){
      speck(c,x,y,o.tip||o.ring?5:3,bright);
      rect(c,white,x-1,y-1,3,3);return
    }
    // Sharp directional cut at contact, followed by a fading hollow shock ring.
    const size=power*(1-k);
    glow(c,x,y,34*power,dark,.78,26*power);
    if(o.tip){
      // The spear's sweet spot punches through two narrow, split hoops.
      for(let j=0;j<2;j++){
        const u=x+side*round(4+16*k+j*6),r=round((9+8*k)*(1-.38*j));
        for(let s=0;s<2;s++)for(let i=-6;i<=6;i++){
          const a=i*.19+s*PI;
          rect(c,i%3?bright:white,u+cos(a)*r*.36,y+sin(a)*r,1,2)
        }
      }
      line(c,bright,x-side*11,y,x+side*round(15+20*k),y);
      speck(c,x+side*round(15+20*k),y,2,white)
    }else if(o.ring){
      const r=round(power*(5+16*(1-(1-k)**3)));
      for(let i=0;i<46;i++){
        if((i+o.type)%9<2)continue;
        const a=i*tau/46;
        rect(c,i%2?bright:white,x+cos(a)*r,y+sin(a)*r*.88,2)
      }
    }
    if(k>.68)return;
    c.save();c.translate(x,round(y));c.scale(side,1);
    const theta=o.dive?PI*.5:o.tip?0:o.theta;
    for(let i=0;i<4;i++){
      const a=theta+i*PI/2,u=cos(a),v=sin(a),l=(i%2===0?22:10)*size;
      poly(c,bright,[-v*4*size,u*4*size,u*l,v*l,v*4*size,-u*4*size,0,0]);
      line(c,white,0,0,u*l*.86,v*l*.86)
    }
    speck(c,0,0,round(4*size),white);c.restore()
  }
  function combo(g){
    if(g.combo<0){if(!badge.hidden)badge.hidden=true;return}
    if(badge.hidden)badge.hidden=false;
    const [dark,bright,white]=palette[g.equipped],a=g.swing;
    const item=gear[g.equipped],length=item.moves.length,width=11*length;
    const shortcut=pauseFinisher(item,g);
    // Only a change of chain length needs to resize the canvas.
    if(badge.width!==width)badge.width=width;
    z.clearRect(0,0,width,11);
    z.globalAlpha=clamp((comboWindow-g.rest)*7);
    rect(z,'#200f29',4,4,width-8,3);rect(z,'#8b584a',5,5,width-10);
    for(let i=0;i<length;i++){
      const x=5+11*i,lit=i<=g.combo,now=i===g.combo;
      const end=i===length-1,charging=now&&a?.charging;
      const r=end||charging||now&&a&&a.age<a.move.windup+.1?4:3;
      const height=charging?round(8*clamp(a.charge)):8;
      for(let h=-r;h<=r;h++){
        const half=r-abs(h);
        rect(z,'#200f29',x-half-1,5+h,half*2+3);
        rect(z,lit?(h<0?white:dark):end?'#ffcd83':'#997758',x-half,5+h,half*2+1);
        if(half)rect(z,lit&&4-h<=height?bright:'#342139',x-half+1,5+h,half*2-1)
      }
      if(charging){
        // The light climbs with the held attack and flares once at full charge.
        const half=4-abs(4-height);
        rect(z,white,x-half,9-height,half*2+1);
      }else if(end){
        const full=now&&a?.charge>=1-1e-8&&a.age<=a.move.windup+.05;
        const glint=full||shortcut;
        const shine=glint&&!reduced.matches&&(full||g.rest<pauseDelay+.09);
        const ink=lit||glint?white:'#ffcd83';
        if(glint)rect(z,bright,x-2,3,5,5);
        speck(z,x,5,shine?5:glint?4:lit?3:1,ink);
        rect(z,ink,x,0);rect(z,ink,x,10)
      }else if(lit){rect(z,white,x-1,4,2);if(now)speck(z,x,5,1,white)}
    }
    z.globalAlpha=1
  }
  return {hit,slam,tick,offsetX,reset,draw,combo,trail,ground,motion}
})();
