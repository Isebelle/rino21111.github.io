'use strict';
// The award is committed when the creature falls. The blade's little
// flight is presentation only, so leaving the area cannot lose the find.
const woodlandLoot=(()=>{
  const blades=[0,19,20],chance=.05;
  const place=g=>g.mine?'mine':g.woods?'grove'+(g.grove||0):'';
  const early=g=>!!g.campaign?.town&&!g.campaign.returns&&!g.campaign.legacy;
  function roll(g,kind,emit,progress,x=g.x){
    const id=kind==='slime'&&g.woods?19:kind==='rock'&&g.mine?20:null;
    if(!g.campaign?.town||id==null||g.floor||g.drop)return false;
    if((g.woodlandRoll||Math.random)()>=chance)return false;
    const fresh=!g.weapons.includes(id);
    if(fresh)g.weapons.push(id);
    const drop={id,x,place:place(g),age:0,dir:x<g.x?-1:1};
    (g.wildFind??=[]).push(drop);
    emit('sound','rare');
    const hint=!fresh?'Already owned':early(g)?'B or tap your blade to switch':'Equip in Inventory';
    emit('message',gear[id].name+'  ·  '+hint,4);
    if(fresh){emit('wildFind');progress()}
    return true
  }
  // During the prologue there is no inventory panel yet. Leave the
  // current weapon in hand until the player explicitly switches.
  const available=g=>early(g)&&!g.drop&&!g.floor&&g.mode==='play'&&
    blades.includes(g.equipped)&&blades.some(i=>i!==g.equipped&&g.weapons.includes(i));
  function cycle(g,emit,progress,resetCombo){
    if(!available(g)||g.health<=0)return false;
    if(g.swing||g.dash){
      emit('message','Finish the move to change swords.',1.4);return false
    }
    const choices=blades.filter(i=>g.weapons.includes(i));
    const i=choices[(choices.indexOf(g.equipped)+1)%choices.length];
    g.equipped=i;resetCombo();g.rest=0;
    emit('equip',i);emit('message',gear[i].name+'  ·  '+gear[i].summary,2.5);
    progress();return true
  }
  function control(el,g,switchBlade){
    const active=available(g),name=gear[g.equipped]?.name||'Unarmed';
    el.tabIndex=active?0:-1;
    el.setAttribute('role',active?'button':'img');
    el.setAttribute('aria-label',active?name+' · Switch sword (B)':name);
    el.style.pointerEvents=active?'auto':'';
    el.style.cursor=active?'pointer':'';
    el.onclick=active?switchBlade:null;
    el.onkeydown=active?ev=>{
      if(ev.code!=='Enter'&&ev.code!=='Space')return;
      ev.preventDefault();ev.stopPropagation();
      if(!ev.repeat)switchBlade()
    }:null
  }
  function step(g,dt,emit){
    const finds=g.wildFind;
    if(!finds)return;
    for(let i=finds.length-1;i>=0;i--){
      const f=finds[i];
      if(f.place!==place(g)){finds.splice(i,1);continue}
      f.age+=dt;
      if(f.age>=1.41){
        finds.splice(i,1);emit('sound','crystal')
      }
    }
    if(!finds.length)delete g.wildFind
  }
  function draw(c,g,cam,still){
    for(const f of g.wildFind||[]){
      if(place(g)!==f.place)continue;
      const {age:t,dir,id}=f,[dark,tint,light]=gear[id].inks;
      const fall=still?1:clamp(t/.53),collect=still?0:smooth(1,1.4,t);
      const world=f.x+dir*17*fall;
      const floorY=217-streetHeight(g,world),keeper=193-g.lift-streetHeight(g,g.x);
      const x=round(lerp(world,g.x,collect)-cam);
      const lift=still?0:96*fall*(1-fall)+sin(PI*collect)*22+sin(t*8)*fall*1.7;
      const y=round(lerp(floorY-27,keeper,collect)-lift);
      c.save();
      c.globalAlpha*=1-smooth(1.21,1.41,t);
      oval(c,'#16122688',round(world-cam),floorY,9*(1-collect),2);
      glow(c,x,y,29,tint,.42,40);
      for(let j=0;j<6;j++){
        const a=PI*j/3+(still?0:t*2),u=x+round(cos(a)*16),v=y+round(sin(a)*20);
        if(j%3===0)speck(c,u,v,2,light);
        else{rect(c,dark,u,v,2,2);rect(c,tint,u,v)}
      }
      c.translate(x,y);
      c.rotate((still?0:(1-fall)*-PI*1.22+.19)*dir);
      const scale=.72-.22*collect;
      c.scale(scale,scale);
      arms.display[id](c,0,0);
      c.restore()
    }
  }
  return {roll,cycle,control,step,draw}
})();
