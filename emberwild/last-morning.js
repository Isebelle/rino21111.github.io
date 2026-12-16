'use strict';
// The Last Morning. Only the promise to Pip belongs in the save. A returning
// keeper sees steady lamps and a moored ship without retriggering either cue.
const lastMorning=(()=>{
  const motion=globalThis.gameAccess?.motion||(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)'));
  const ink='#17182a',brass='#d48b49',cream='#fff6cb',amber='#ffbd52',wick='#ff7529',glass='#c9eeff';
  const active=g=>!!g.campaign&&!g.campaign.legacy&&!g.campaign.returns;
  function warmth(g,x){
    if(g.campaign.stage<3)return 0;
    if(g.kindledAge==null||motion?.matches)return 1;
    const arrival=Math.abs(x-135)/172;
    return smooth(arrival,arrival+.42,g.kindledAge)
  }
  function sky(g){
    return warmth(g,135)*smooth(0,3.9,motion?.matches?4:g.kindledAge??4)
  }
  function step(g,dt,emit,progress){
    for(const timer of ['kindledAge','braceAge','launchAge','signalAge','mendedAge']){
      if(g[timer]==null)continue;
      g[timer]+=dt;
      if(g[timer]>6||motion?.matches)delete g[timer]
    }
    // Keep a pace behind the keeper. He waits at the hearth if they
    // double back. Passing the inn at a sprint also counts as walking home.
    if(g.campaign.lantern!==1||g.mine||g.woods||g.hall)return;
    const target=clamp(g.x-17,187,345),x=g.pipX??187;
    g.pipStride=clamp(target-x,-141*dt,141*dt);
    g.pipX=x+g.pipStride;
    if(g.x>=350){
      g.campaign.lantern=2;
      delete g.pipStride;delete g.pipX;
      emit('sound','waylamp2');emit('message','Pip hangs his lantern outside the inn.',3);
      progress()
    }
  }
  function cast(g,add){
    const s=g.campaign,warm=s.stage>=3,lit=s.lantern===2;
    add('elder',-75,warm?'idle':'rest',1,0,18);
    add('gardener',67,!warm?'idle':g.kindledAge<4?'wave':'tend',1,0,20);
    add('carpenter',718,warm?'wave':'mend',-1,0,21);
    if(s.stage<4||lit){
      const dx=g.pipStride||0,moving=abs(dx)>.1;
      add('child',lit?346:g.pipX??187,lit?'wave':moving?'walk':'idle',moving?Math.sign(dx):lit?1:-1,0,s.lantern===1?0:19);
      if(warm)add('friend',386,lit?'wave':'idle',-1,0,18)
    }
  }
  function story(g,role,words){
    const s=g.campaign,warm=s.stage>=3,lit=s.lantern===2;
    if(s.town&&s.stage>0&&s.stage<5){
      if(role==='carpenter')return words('Gate carpenter',s.town.built?
        'That stone shines halfway across the harbor. The satchel is yours. Take it from the first mooring post.':
        'Bram’s by the market, west of here. I’m keeping an eye on the ship until the hall is finished.');
      if(role==='gardener')return words('Kitchen garden',s.town.quest==='sticks'?
        'Three green ribbons, three dry sticks. Take them to Bram, by the market.':
        s.town.quest==='stoneOffer'?'Bo was asking for you. He’s at the east gate.':
        s.town.quest==='stone'?'Past the pond there’s a timber arch in the hillside. Two solid knocks on a seam should free the stone.':
        s.town.crown?'The foragers are home. Pick some crownberries on your next trip west. I’m making jam.':
        s.town.bridge?'Beyond the bridge, look for a crown under the branches. He’s still there.':
        'I can see the berries from the broken bridge. If only we could get across.');
      if(role==='elder')return words('Keeper of names',s.town.crown?'I remember that glow from the day we laid the first beams.':
        'Those bells once led our children home in fog. I still hear them sometimes, hopping through the ferns.')
    }
    if(role==='elder'&&s.stage<5)return words('Keeper of names',warm?
      'The inn and the kitchen have smoke again. There used to be so many chimneys I lost count by the time I reached the gate.':
      'I asked everyone to sleep in the three houses nearest the furnace. The rest can wait for spring.');
    if(role==='gardener'&&s.stage<5)return words('Kitchen garden',warm?
      'Hear that tapping? The pipes are warming up. I thought I’d have to dig them all out.':
      s.stage===2?'Hurry. The last coal is under the ash in the furnace.':
      'Go left past Ione. Take the trail into the woods. Look for green ribbons on the fallen branches.');
    if(role==='carpenter'&&s.stage===4&&s.mine&&!s.mine.mended)return words('Gate carpenter',s.mine.iron>=2?
      'That will do it. The broken grate is by the fire west of here. I’ll put my satchel out on the pier.':
      'The old mine is just past the pier. Look for rust-red rock with silver running through it. We need two pieces.');
    if(role==='carpenter'&&s.flight<4)return words('Gate carpenter',[
      'A gust took the planks off her belly. Two lengths of wood from the west trail will brace it.',
      'One piece of iron for the lift. There’s a seam past the underground pool if you stopped at two.',
      s.town?'Use the telescope inside the Sky Dock. Look east past the gulls.':'That glass on the end of the pier still works. Look east of the gulls. Someone used to keep watch out there.',
      'When you see their light, try the signal lamp at the bow. My father used to do that on his way home.'
    ][s.flight]);
    if(role==='carpenter'&&s.stage<5)return words('Gate carpenter',warm?
      'Mind the gap in the railing. My satchel is just past the first mooring post.':
      'No lift in her until the furnace catches. Nell’s by the garden fence. She went looking for dry wood.');
    if(role==='child')return words('Dock runner',lit?
      'Look up! You’ll be able to see it from the ship. I’ll keep it lit till you get back.':
      warm?'Jun can see the road from the inn. I promised I’d bring her a light.':
      'I made this out of an old map. Jun drew the little star on it.');
    if(role==='friend')return words('At the inn',lit?
      'Pip made the lantern. I drew the star. You can tell which house is ours now.':
      'I’ve been watching the road for Pip. Can you see him from here?')
  }
  // Keep the player's own hood, hair and colors through the whole wake-up.
  // Sample the head from the normal character pose. A quilt covers the body.
  let sleeper;
  function bed(c,g,t){
    const a=g.waking.age;
    if(a>=1.35)return false;
    const up=smooth(.56,1.25,a),breath=round(sin(a*5));
    const x=round(233-17*up),y=round(61+3*up)+breath;
    sleeper??=sheet(54,61);
    sleeper.clearRect(0,0,54,61);
    drawHero(sleeper,27,55,t,0,0,1,g.look,0,-1,null,g);
    if(up>.32){
      const h=round(28*smooth(.32,1,up));
      c.drawImage(sleeper.canvas,7,23,40,h,x-20,y+18,40,h)
    }
    c.drawImage(sleeper.canvas,12,5,30,21,x-15,y,30,21);
    if(up<.82){
      const side=round(227-up*14),top=round(73+up*10)+breath;
      poly(c,ink,[193,80,200,top-1,side-6,top-3,side,top,side+3,85,195,85]);
      poly(c,'#633443',[194,80,201,top,side-6,top-2,side-1,top+1,side+1,84,196,84]);
      line(c,'#bf6651',197,79,204,top+1,2);line(c,'#d5845b',204,top+1,side-7,top-1);
      line(c,brass,side-5,top,side-2,83,3);line(c,cream,side-5,top,side-2,82)
    }
    return true
  }
  function lamp(c,x,y,t,lit){
    const bright=lit?.89+.11*sin(t*4):0;
    rect(c,ink,x-4,y-4,9,9);rect(c,brass,x-3,y-4,7,8);
    rect(c,lit?wick:'#58384a',x-3,y-3,7,6);
    rect(c,ink,x-4,y-5,9,2);rect(c,brass,x-3,y-5,7);
    rect(c,ink,x-4,y+3,9,2);rect(c,brass,x-2,y+4,5);
    rect(c,'#db513a',x,y+5,1,3);
    rect(c,lit?cream:'#d7a37a',x-2,y,5);rect(c,lit?cream:'#d7a37a',x,y-2,1,5);
    if(lit)glow(c,x,y,21,amber,.63*bright)
  }
  function paper(c,a,t,s){
    const x=a.dir*10,y=-7+round(sin(t*4));
    line(c,ink,x,y-6,a.dir*5,-9,2);line(c,brass,x,y-6,a.dir*5,-9);
    lamp(c,x,y,t,s.lantern===1);
    if(s.stage===3&&!s.lantern){
      const h=-34+round(sin(3*t));
      glow(c,0,h,12,amber,.56);
      rect(c,ink,-9,h-4,19,10);rect(c,ink,-2,h+6,4,2);rect(c,ink,-1,h+8,2);
      rect(c,brass,-7,h-4,15);
      for(let i=-5;i<=5;i+=5)rect(c,cream,i-1,h,2,2)
    }
  }
  function lantern(c,cam,t){
    // A little iron bracket on the eaves. The star stays above even
    // a tall keeper standing in front of the door.
    const x=411-cam;
    line(c,ink,x-11,153,x-11,169,3);
    line(c,ink,x-11,166,x,155,3);line(c,brass,x-11,166,x,155);
    line(c,ink,x-14,153,x+5,153,3);line(c,brass,x-14,153,x+5,153);
    rect(c,ink,x+4,152,3,4);rect(c,cream,x+5,153);
    const sway=round(1.5*sin(1.7*t));
    line(c,ink,x,154,x+sway,161,2);
    lamp(c,x+sway,165,t,true);glow(c,x,212,22,amber,.24,5)
  }
  // Sample rain from the scene clock. Every streak falls along its own line
  // to a fixed stone, then breaks into two spray pixels at the point of contact.
  function shower(c,cam,w,t,top,power){
    if(power<=0)return;
    if(motion?.matches)t=.67;
    const h=218-top;
    c.save();
    for(let j=0;j<2;j++){
      const span=511,scroll=round(cam*(j?1:.62)),gap=j?6:3,reach=j?7:3;
      const first=floor((scroll-w/2-52)/span),last=floor((scroll+w/2)/span);
      for(let i=0;i<round(span/gap*power);i++){
        const speed=(j?239:145)+(i*41%50);
        const age=(t*speed+(i*79%337))%(h+27);
        const dx=round((h-age)*.16),y=round(age+top);
        for(let k=first;k<=last;k++){
          const x=(i*193+17*j)%span+k*span-scroll+dx;
          if(abs(x)>w/2+3)continue;
          if(age<h){
            c.globalAlpha=(j?.23:.13)*power;
            rect(c,glass,x,y-reach,1,reach);
            rect(c,glass,x+1,y-reach-3,1,3)
          }else if(j&&x+cam>-144&&x+cam<1053){
            const f=(age-h)/27,b=round(f*4);
            c.globalAlpha=.6*power*(1-f);
            const u=x-dx;
            rect(c,glass,u-b,218,b*2+1);
            for(const d of [-1,1])rect(c,glass,u+d*b,217-3*sin(f*PI))
          }
        }
      }
    }
    c.restore()
  }
  function washed(c,cam,w,t,g,offset,h){
    const stage=g.campaign.stage;
    if(stage>=5)return;
    const heat=sky(g),left=-floor(w/2),top=-offset;
    c.save();
    if(motion?.matches)t=.67;
    c.globalAlpha=.34-.27*heat;
    rect(c,vertical(c,top,248,[[0,'#0c1a39'],[.45,'#304e6e'],[.89,'#172845'],[1,'#112749']]),left,top,w,h);
    c.globalAlpha=1;
    // Streaks of sky reflected along the broken paving near the three houses.
    for(let k=-1;k<=10;k++){
      const x=99*k+(k*43)%26+18-cam;
      if(abs(x)>w/2+28)continue;
      const y=218+abs(k)%3;
      oval(c,'#11172faf',x,y,19,2);
      oval(c,'#8acaf950',x,y-1,16,1);
      for(let j=0;j<4;j++){
        const dx=round(13*sin(j*47+k*32+t*1.2));
        rect(c,j===1?'#cdfaffad':'#91c8f960',x+dx-2,y+(j%3)-1,3+j)
      }
    }
    if(heat){
      const age=g.kindledAge;
      if(age!=null&&age<5.7&&!motion?.matches){
        for(const side of [-1,1]){
          const wave=135+side*age*172-cam;
          if(abs(wave)>w/2+75||wave+cam< -130||wave+cam>1048)continue;
          glow(c,wave,214,52,wick,.64,17);
          for(let j=0;j<31;j++){
            const f=(t*1.25+j*.173)%1,x=wave-side*f*63,y=213-sin(f*PI)*(7+j*13%32);
            c.globalAlpha=1-f;
            rect(c,j%3?amber:cream,x,y,1+j%3,1)
          }
          c.globalAlpha=1
        }
        if(age<2){
          const soft=globalThis.gameAccess?.soft;
          glow(c,135-cam,177,soft?48:100,wick,(soft?.35:.8)*sin(PI*age*.5))
        }
      }
    }
    c.restore()
  }
  function front(c,cam,w,t,g,offset){
    const s=g.campaign;
    const rain=s.stage>=5?0:1-.72*sky(g);
    shower(c,cam,w,t,-offset,rain)
  }
  return {active,step,warmth,sky,cast,story,bed,lantern,paper,washed,front,shower}
})();
