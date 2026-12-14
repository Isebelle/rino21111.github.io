'use strict';
// Frame-sized, local impact effects. No extra fullscreen layers or filters.
const impact=(()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const palette=[
    ['#ff731f','#ffd654','#fff6b9'],
    ['#19afc5','#60ffe7','#e4ffff'],
    ['#9457fa','#eb99ff','#ffe9ff'],
    ['#30b56f','#bcff61','#faffd7'],['#3ea7ff','#99faff','#ffffff'],['#e64428','#ffbd39','#fffbbe'],
    ...gear.slice(6).map(item=>item.inks)
  ];
  let kick=0,age=1,sign=1;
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
    o.x=lastX=g.x;o.y=218-round(g.lift||0);o.age=0
  }
  const badge=$('chain'),z=badge.getContext('2d');
  function reset(){
    age=1;kick=0;badge.hidden=true;lastX=null;for(const o of trails)o.age=1
  }
  function tick(dt){age+=dt;for(const o of trails)if(o.age<.115)o.age+=dt}
  function push(dir,power){
    if(age<.055&&power<kick)return;
    age=0;kick=power;sign=dir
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
    if(first)push(dir,(type===2?1.8:1)*(light?.54:1)+(final?1.3:0)+(b.counter?.85:0)+(defeated?.45:0));
    const power=(final?1.23:light?.74:1)*(first?1:.65)*(type===2?1.14:1)*(b.counter?1.3:1);
    if(defeated){
      // A lethal hit leaves the lit silhouette for a few frames even though
      // the monster no longer participates in collision or loot checks.
      const drift=reduced.matches?0:dir*(defeated.boss?5:14)*power;
      fx.push({kind:'echo',x,y:218,age:0,life:.19,drift,foe:defeated})
    }
    fx.push({kind:'contact',x,y,age:0,life:final?.245:light?.122:.18,type,weapon:b.weapon,counter:b.counter,
      ring:final||b.counter||type===2&&!light,theta,dir,power});
    const count=round((reduced.matches?3:light?6:9)*power);
    for(let i=0;i<count;i++){
      const angle=(Math.random()-.58)*2.3,v=(70+Math.random()*145)*power;
      const dx=(i%4===3?-.63:1)*dir*cos(angle),dy=sin(angle);
      fx.push({kind:'chip',x,y,age:0,life:.14+.21*Math.random(),dx,dy,vx:dx*v,vy:dy*v,
        gravity:174,w:1+(i%5===0),color:palette[b.weapon??type][i%3]})
    }
  }
  function slam(fx,x,dir){
    push(dir,1.9);
    for(let i=0;i<16;i++){
      const dx=(i%4===0?-1:1)*dir;
      fx.push({kind:'chip',x:x+dx*i,y:217,age:0,life:.23+Math.random()*.21,dx,dy:-.85,
        vx:dx*(13+Math.random()*50),vy:-40-Math.random()*71,gravity:295,w:1+i%3,color:i%2?'#e7abfe':'#b5795b'})
    }
  }
  function draw(c,o,x,k){
    if(o.kind==='chip'){
      const len=round((1-k)**2*6);
      line(c,o.color,x,o.y,x-len*o.dx,o.y-len*o.dy,o.w);
      return
    }
    const [dark,bright,white]=o.counter?['#ffa526','#ffea74','#ffffe4']:palette[o.weapon??o.type],y=o.y,side=o.dir;
    const power=o.power;
    // Sharp directional cut at contact, followed by a fading hollow shock ring.
    const size=power*(1-k);
    glow(c,x,y,34*power,dark,.93,26*power);
    if(o.ring){
      const r=round(power*(5+16*(1-(1-k)**3)));
      for(let i=0;i<46;i++){
        if((i+o.type)%9<2)continue;
        const a=i*tau/46;
        rect(c,i%2?bright:white,x+cos(a)*r,y+sin(a)*r*.88,2)
      }
    }
    if(k>.68)return;
    c.save();c.translate(x,round(y));c.scale(side,1);
    const theta=o.theta;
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
  return {hit,slam,tick,offsetX,reset,draw,combo,trail}
})();
