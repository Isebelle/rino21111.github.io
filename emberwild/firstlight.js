'use strict';
// The furnace and the pier use the same interaction points for prompts,
// dialogue and actions. Fallen wood is harvested out on the forest trail.
const firstLight=(()=>{
  const furnace={kind:'kindle',id:'kindle',x:135,radius:29,text:'Light the furnace'};
  const satchel={kind:'satchel',id:'satchel',x:924,radius:25,text:'Take the satchel'};
  const slipway=[
    {kind:'brace',id:'brace',x:924,radius:23,text:'Brace the hull  ·  2 wood'},
    {kind:'winch',id:'winch',x:965,radius:21,text:'Fix the lift  ·  1 iron'},
    {kind:'spyglass',id:'spyglass',x:988,radius:20,text:'Look through the spyglass'}
  ];
  function fitting(g){
    const s=g.campaign;
    if(s?.stage===5&&s.flight<3){
      if(s.town&&s.flight===2)return {kind:'observatory',id:'observatory',x:960,radius:44,text:'Enter the observatory'};
      return slipway[s.flight]
    }
  }
  const timber=g=>g.realm.wood+g.campaign.mine.wood+(g.campaign.town?.sticks||0);
  const quiet=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  function person(g,kind){
    const nell=kind==='nell',role=nell?'gardener':kind==='pip'?'child':'carpenter';
    const actor=homeLife.cast(g,homeLife.view(g)).find(a=>a.role===role);
    if(kind==='pip')return {kind,id:kind,actor,x:actor.x,radius:22,text:actor.name};
    return {kind,id:kind,actor,x:actor?.x??(nell?67:718),radius:25,text:nell?'Nell':'Bo'}
  }
  function invitation(g,at){
    if(g.campaign?.stage!==3||g.campaign.lantern||g.floor||g.drop)return;
    const child=person(g,'pip');
    if(Math.abs(child.x-at)<=child.radius)return child
  }
  function points(g){
    if(g.floor||g.drop||g.woods||g.mine||g.hall)return [];
    if(g.campaign?.town&&g.campaign.stage>0&&g.campaign.stage<5){
      const q=g.campaign.town;
      if(!q.built)return [];
      return [satchel]
    }
    switch(g.campaign?.stage){
      case 0:return [person(g,'nell')];
      case 2:return [furnace];
      case 3:return [person(g,'moor')];
      case 4:return [g.campaign.mine&&!g.campaign.mine.mended?mine.task(g):satchel];
      case 5:return fitting(g)?[fitting(g)]:[];
      default:return []
    }
  }
  function goal(g){
    if(g.campaign?.town)return foundations.goal(g);
    const p=fitting(g);
    if(p){
      const stores=g.campaign.mine;
      if(p.kind==='brace'&&timber(g)<2&&!g.mine){
        const next=g.woods&&woodland.nearest(g);
        return {text:(g.woods?'Gather wood':'West woods for the hull')+'  '+timber(g)+' / 2',x:g.woods?next?.x??g.x:woodland.gate}
      }
      if(p.kind==='winch'&&!stores.iron&&!g.woods)
        return {text:g.mine?'Break a silver seam':'Mine iron for the lift',x:g.mine?mine.nearest(g)?.x??g.x:mine.gate};
      if(g.mine||g.woods)return {text:'Return to the pier',x:g.mine?mine.home:woodland.home};
      return {text:p.text,x:p.x}
    }
    if(g.woods||g.campaign?.stage===1)return woodland.goal(g);
    if(g.mine||g.campaign?.stage===4&&g.campaign.mine&&!g.campaign.mine.mended)return mine.goal(g);
    if(g.campaign?.lantern===1)return {text:'Walk Pip home to the inn',x:366};
    const targets=points(g);
    if(!targets.length)return null;
    let closest=targets[0];
    for(const point of targets)if(Math.abs(point.x-g.x)<Math.abs(closest.x-g.x))closest=point;
    const text=closest.actor?'Speak to '+closest.text:closest.text;
    return {text,x:closest.x}
  }
  function intro(g){
    return g.campaign?.stage===0?'Nell is waiting by the garden fence.':goal(g)?.text||''
  }
  function nearby(g,p){
    if(!p||!Number.isFinite(g.x))return;
    if(p.kind==='pip')return invitation(g,g.x);
    return points(g).find(q=>q.id===p.id&&q.kind===p.kind&&Math.abs(g.x-q.x)<=q.radius)
  }
  function talk(g,p){
    const actor=nearby(g,p)?.actor;
    if(!actor)return null;
    if(p.kind==='pip')return {
      actor,name:actor.name,title:'Dock runner',
      line:'Jun’s waiting at the inn. I promised I’d bring a light, but the rain keeps getting in.',
      note:'Will you hold your coat over it? Just past the old forge.',
      offer:'Walk Pip home'
    };
    if(p.kind==='nell'&&g.campaign.town)return {
      actor,name:'Nell',title:'Kitchen garden',
      line:'The storm took our town hall and half the roof over your bed. Bram’s drawing up plans by the market.',
      note:'Look for three green ribbons in Whispering Woods. Cut the branches and bring the sticks to Bram.',
      offer:'Gather sticks'
    };
    if(p.kind==='nell')return {
      actor,name:'Nell',title:'Kitchen garden',
      line:'We burned the last of our timber yesterday. There’s dry wood under the fallen boughs in the Whispering Woods.',
      note:'Go left past Ione. Cut three branches marked with green ribbons and bring the wood back to the furnace.',
      offer:'Gather the wood'
    };
    return {
      actor,name:'Bo',title:'Gate carpenter',
      line:'See those sparks under the furnace? The grate has split. Every coal that falls through is a little less heat tonight.',
      note:'Go east past the pier. Knock two pieces of iron loose in the old mine. Fit them into the grate and my satchel is yours.',
      offer:'Find the iron'
    }
  }
  function use(g,p){
    // Resolve it again. A tap can arrive after a pickup or a scene change.
    if(!nearby(g,p))return false;
    const s=g.campaign;
    if(p.kind==='brace'){
      if(timber(g)<2)return false;
      const n=Math.min(2,g.realm.wood);
      const shelf=Math.min(2-n,s.mine.wood);
      g.realm.wood-=n;s.mine.wood-=shelf;
      if(s.town)s.town.sticks-=2-n-shelf;
      s.flight=1;g.braceAge=0;
      return 'Hull braced. The lift needs an iron pin.'
    }
    if(p.kind==='winch'){
      if(!s.mine.iron)return false;
      s.mine.iron--;s.flight=2;g.launchAge=0;
      return s.town?'She floats! Step inside the observatory to look for a signal.':'She floats! A light flickers beyond the pier.'
    }
    if(p.kind==='spyglass'||p.kind==='observatory')return false;
    if(p.kind==='grate'){
      if(s.mine.mended||s.mine.iron<2)return false;
      s.mine.iron-=2;s.mine.mended=true;
      g.realm.embers=Math.max(14,g.realm.embers);
      g.mendedAge=0;
      return 'The grate holds. Bo left his satchel at the pier.'
    }
    if(p.kind==='mine')return false;
    if(p.kind==='pip'){
      s.lantern=1;return 'Keep the light dry on the way east.'
    }
    s.stage++;
    switch(p.kind){
      case 'nell':
        if(s.town){s.town.quest='sticks';s.regrow=[0,0,0];s.mine=campaign.supplies()}
        return 'Follow the path west past the lodge.';
      case 'kindle':s.regrow=[90,90,90];s.mine=campaign.supplies();g.kindledAge=0;return 'The windows glow. The lodge chest is open.';
      case 'moor':return 'Follow the pier east to the old mine.';
      case 'satchel':
        s.flight=0;
        // A single fresh windfall on accepting the job lets a fast keeper
        // head west immediately. Subsequent cuts use normal growth clocks.
        if(timber(g)<2&&s.regrow)s.regrow[0]=s.regrow[1]=0;
        if(!s.mine.iron&&s.mine.ore.every(t=>t>0))s.mine.ore[0]=0;
        return 'Bo’s satchel  ·  A blank chart and two draughts.'
    }
  }
  const ink='#191528',wine='#4c2736',bark='#804133',amber='#c57542',cut='#f8b968',gold='#ffdc86',ivory='#fff7d7',
    deep='#164351',sea='#208883',mint='#73f2ca';
  function ribbon(c,x,y,t){
    const sway=Math.round(Math.sin(t*3));
    line(c,ink,x,y,x+6,y-3+sway,3);
    line(c,sea,x+1,y,x+6,y-3+sway,2);
    line(c,mint,x+2,y,x+6,y-3+sway);
    rect(c,ink,x-2,y-1,5,5);rect(c,sea,x-1,y,3,3);
    rect(c,mint,x-1,y,3);rect(c,ivory,x,y)
  }
  function bag(c,x,t){
    c.save();c.translate(x,216);
    oval(c,'#23162a99',0,1,15,2);
    // Oiled leather, brass buckles and the rolled, wax-sealed sea chart.
    rect(c,ink,-6,-22,12,6);rect(c,amber,-5,-21,10,4);rect(c,deep,-4,-20,8,3);
    rect(c,ink,-11,-15,22,14);rect(c,ink,-9,-19,18,20);
    rect(c,bark,-10,-14,20,12);rect(c,wine,-8,-12,16,12);
    rect(c,amber,-8,-18,16,9);rect(c,bark,-8,-14,16,4);rect(c,cut,-7,-18,14);
    rect(c,ink,-6,-8,12,8);rect(c,amber,-5,-7,10,6);rect(c,cut,-5,-7,10);
    rect(c,ink,-1,-9,2,6);rect(c,gold,-1,-6,2,2);
    for(const u of [-6,4]){
      rect(c,wine,u,-18,3,10);rect(c,cut,u,-17,1,6);
      rect(c,gold,u,-13,3,3);rect(c,bark,u+1,-12)
    }
    rect(c,ink,-13,-21,26,6);rect(c,cut,-12,-20,24,4);rect(c,ivory,-12,-20,23,2);
    oval(c,ink,11,-18,3);oval(c,gold,11,-18,2);rect(c,bark,10,-19,2,2);
    rect(c,wine,-3,-21,4,6);rect(c,'#e54c39',-2,-20,2,4);rect(c,gold,-2,-19);
    ribbon(c,-7,-20,t);
    c.restore()
  }
  function beacon(c,x,y,t){
    const phase=t*2.7,h=y+Math.round(1.6*Math.sin(phase));
    glow(c,x,h,19,'#58eccc',.23+.08*Math.sin(phase));
    // An open chevron framed like the brass fittings on the Sky dock.
    for(const side of [-1,1]){
      line(c,ink,x-1,h+3,x-1+side*4,h-1,3);
      line(c,mint,x,h+3,x+side*4,h-1,1)
    }
    rect(c,ivory,x-1,h+3,3);
    const flicker=.5+.5*Math.sin(phase*1.65);
    if(flicker>.66)speck(c,x,h-4,1,gold);
    rect(c,ivory,x,h-4)
  }
  function draw(c,g,t,cam=Math.round(g.cam),w=Infinity){
    if(g.flightStudy||!g.campaign||g.campaign.stage>=5&&!fitting(g)||g.floor||g.drop)return;
    if(quiet?.matches)t=0;
    c.save();
    if(g.campaign.stage<3&&Math.abs(135-cam)<w/2+30){
      // The coal looks almost cold until the dry wood arrives.
      const x=135-cam,ready=g.campaign.stage===2||g.campaign.town?.quest==='stone'&&g.campaign.town.paidStone+g.campaign.town.stone>=3;
      oval(c,ink,x,181,14,2);oval(c,'#534250',x,180,12,1);
      for(let i=-2;i<=2;i++)rect(c,wine,x+i*4-1,179+(i&1),3,2);
      rect(c,ready?gold:amber,x-1,180,3);glow(c,x,180,ready?17:8,'#ff772a',.44+.13*Math.sin(t*3));
      if(ready)for(let j=0;j<4;j++){
        const f=(j*.25+t*.37)%1;
        rect(c,j%2?gold:amber,x+j*3-4+Math.sin(f*7),179-13*f)
      }
    }
    for(const p of points(g)){
      const x=p.x-cam;
      if(Math.abs(x)>w/2+36)continue;
      if(p.kind==='satchel'){
        glow(c,x,209,32,'#ffbc62',.32+.06*Math.sin(t*3+p.x*.01),20);
        bag(c,x,t);
        beacon(c,x,182,t)
      }else if(p.kind==='observatory')beacon(c,x,146,t);
      else if(fitting(g))beacon(c,x,p.kind==='spyglass'?161:174,t);
      else beacon(c,x,p.kind==='mine'||p.kind==='grate'?151:p.kind==='kindle'?168:174,t)
    }
    c.restore()
  }
  return {points,goal,timber,intro,use,talk,draw,invitation,ribbon,beacon,fitting}
})();
