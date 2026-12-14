'use strict';
// The chart and the in-world compass read the same doors and ward state.
// A pin on another level routes the keeper via the nearest usable junction.
const raidAtlas=(()=>{
  const names={roof:'Rooftop ladder',below:'Drain entrance',backstreet:'Street exit',
    seal:'Ward standard',alarm:'Watch bell',healer:'Hearth shrine',refuge:'Captive',vault:'Treasury',
    gate:'Front gate',winch:'Rooftop winch',sluice:'Sluice passage',boss:'Great hall',dock:'Blimp'};
  const order=['roof','street','below'];
  const hues=['#ffcf78','#f5ebe0','#79e4d9'];
  const caption=(t,k)=>k==='street'?'Main street':t.zones[k==='roof'?4:5];
  const target=(t,kind)=>kind==='boss'?{x:t.boss,y:0,lane:'street',kind,id:'boss'}:
    kind==='dock'?{x:t.landing,y:0,lane:'street',kind,id:'dock'}:t.sites.find(s=>s.id===kind);
  const completed=(t,s)=>!!t.taken[s.id]||!!t.breach&&['gate','winch','sluice'].includes(s.kind);
  // Each junction leads to the same world x on the next road. A trip from
  // one side road to the other needs two turns, so cost *both* crossings.
  // The geometry never changes during a raid. Store the short list of exits
  // with their remaining distances once per goal, rather than sorting every
  // frame for both the HUD and the beacon.
  const routes=new WeakMap();
  function via(t,x){
    let route=routes.get(t);
    if(!route||route.id!==t.track||route.lane!==t.lane){
      const s=target(t,t.track),turns=[];
      if(s&&t.lane!==s.lane){
        const to=t.lane==='street'?s.lane:'street';
        for(const node of t.sites){
          if(node.lane!==t.lane||node.dest!==to)continue;
          let cost=abs(node.x-s.x);
          if(to!==s.lane){
            cost=Infinity;
            for(const second of t.sites)if(second.lane===to&&second.dest===s.lane)
              cost=Math.min(cost,abs(second.x-node.x)+abs(second.x-s.x))
          }
          turns.push({node,cost})
        }
      }
      route={id:t.track,lane:t.lane,s,turns};routes.set(t,route)
    }
    const {s,turns}=route;
    if(!s||completed(t,s)||t.inner&&s.kind!=='boss')return;
    if(t.lane===s.lane)return s;
    let best,total=Infinity,first=Infinity;
    for(const {node,cost} of turns){
      const leg=abs(node.x-x),distance=leg+cost;
      if(distance<total||distance===total&&leg<first){
        best=node;total=distance;first=leg
      }
    }
    return best
  }
  function bearing(g){
    const a=g.drop.raid,t=a.town;
    if(!t.track||t.inner||a.defeated)return '';
    const next=via(t,g.x);
    if(!next)return '';
    const dx=next.x-g.x,dist=abs(dx);
    const dy=next.y-g.lift;
    const directions=dist<=(next.radius??48)?(dy>=14?'Jump':dy<=-14?'Drop':'Here'):(dx<0?'← ':'')+Math.ceil(dist/10)+' m'+(dx>0?' →':'');
    return names[next.kind]+'  ·  '+directions
  }
  function beacon(c,g,cam,time){
    const a=g.drop.raid,t=a.town;
    if(!t.track||a.defeated||t.inner)return;
    const s=via(t,g.x);
    if(!s||abs(s.x-cam)>W*.5+10)return;
    const x=round(s.x-cam),y=round(142-s.y+3*sin(time*3));
    glow(c,x,y,16,'#76ffe5',.7);
    for(let j=0;j<5;j++)rect(c,'#bbfff5',x-4+j,y+j,9-j*2,1)
  }
  function drawMap(ctx,t,w,h,px,Y,info){
    const z=ctx,r=randomSeed(82+t.index*139+t.size),shade='#100f20';
    const sky=[['#351e3e','#b95449'],['#112641','#358d8a'],['#371435','#9e3047']][t.index];
    rect(z,vertical(z,0,170,[[0,sky[0]],[.69,sky[1]],[1,shade]]),0,0,w,h);
    for(let i=0;i<174;i++)rect(z,'#ffeec988',r(0,w),r(0,93));
    glow(z,385,65,73,'#fff18f',.49);
    oval(z,'#ffe3a5',385,65,24,24);
    if(t.index===2)oval(z,'#411937',387,63,22,22);
    for(let layer=0;layer<2;layer++)for(let x=0;x<w;x+=round(r(10,20))){
      const top=123-round(r(4,layer?37:55)+12*sin(x/74)),base=layer?'#2c1d33':'#44234369';
      rect(z,base,x,top,16,148-top);
      poly(z,base,[x-2,top,x+8,top-r(4,16),x+18,top+1]);
      if(layer)for(let i=0;i<3;i++)rect(z,'#e8ab7260',x+i*4+2,top+4,1,3)
    }
    rect(z,shade,0,148,w,146);
    for(let x=-12;x<w;x+=40){
      rect(z,'#2f263b',x,161,37,105);
      oval(z,shade,x+18,202,15,26);rect(z,shade,x+3,202,30,64);
      for(let j=0;j<6;j++)rect(z,'#433451',x,166+j*16,4);
      glow(z,x+18,237,29,'#57b9b7',.22);
      for(let j=0;j<8;j++)rect(z,'#488f9a82',x+r(-2,27),r(243,267),r(2,12))
    }
    for(let j=0;j<3;j++){
      const y=Y[order[j]],x=j===1?19:px(t.roads[order[j]].from);
      const right=j===1?w-23:432;
      rect(z,shade,x-1,y-2,right-x+2,9);
      rect(z,hues[j],x,y,right-x,2);
      for(let u=x;u<right;u+=8)rect(z,'#795053',u,y+3,6,1)
    }
    for(const s of t.sites.filter(n=>n.dest&&n.lane==='street')){
      const x=px(s.x),y0=Math.min(Y.street,Y[s.dest]),y1=Math.max(Y.street,Y[s.dest]);
      for(const dx of [-2,2])rect(z,'#be906f',x+dx,y0,1,y1-y0);
      for(let y=y0;y<y1;y+=5)rect(z,'#ffd289',x-2,y,5,1);
      for(const y of [y0,y1]){oval(z,shade,x,y,5,5);oval(z,hues[order.indexOf(s.dest)],x,y,3,3)}
    }
    // The flank routes fold into the throne hall. The castle is the only
    // destination east of all three breaches.
    for(const dy of [-1,1]){
      const y=Y.street+dy*80;
      for(let j=0;j<18;j++)rect(z,hues[dy+1],432+round(j*2.65),y-dy*round(j*4.5),2,2)
    }
    for(const [x,y] of [[458,103],[497,102],[478,85]]){
      rect(z,'#201827',x-9,y,19,146-y);
      rect(z,'#624053',x-8,y,3,145-y);
      poly(z,shade,[x-12,y,x,y-24,x+12,y]);
      rect(z,'#fdb568',x-1,y+6,2,6);rect(z,'#ffac63',x,y-23,8,3)
    }
    for(const s of info)if(s.sprite){
      const dim=completed(t,s);
      z.globalAlpha=dim?.43:1;
      glow(z,s.cx,s.cy-14,17,shade,.96);
      z.drawImage(s.sprite,s.cx-21,s.cy-33,42,35);
      z.globalAlpha=1;
      if(dim){
        line(z,'#a0ffe2',s.cx-4,s.cy-9,s.cx-1,s.cy-6,2);
        line(z,'#a0ffe2',s.cx-1,s.cy-6,s.cx+5,s.cy-14,2)
      }
    }
    for(let i=0;i<8;i++)rect(z,'#deae7275',i,i,w-2*i,1);
    for(let j=0;j<2;j++)rect(z,'#694550',0,j?h-1:0,w,1)
  }
  const info={
    dock:'The blimp will take you and your haul home until you enter the keep.',
    roof:'Glide above the street patrols. Silence the bell and reach the high winch.',
    below:'Go beneath the walls. The drains lead to a captive, treasure and the back of the keep.',
    alarm:'Climb the platforms and silence the bell before the inner street. No reinforcements will come. The lord’s special attack also weakens.',
    seal:'Defeat this watch and take their colors for two wood. One fewer guard will defend the inner court.',
    refuge:'Defeat the jailers to free a survivor. Gain three food and a ward against the next hit.',
    healer:'Restore your health and gain one ward. This shrine can be used once.',
    gate:'Break the gate guard and raise the portcullis. Seize standards first to thin the court. Captains protect allies linked in gold.',
    winch:'Defeat the rooftop watch and jump up three ledges. The winch removes a guard and weakens the lord’s special attack.',
    sluice:'Clear the channel and turn its wheel. Enter beyond the inner guard. There is no turning back.',
    boss:'Once you cross the gate, the street closes behind you. Defeat the ruler and claim the hearth.'
  };
  function openChart(run,{open,el,btn,illustrate,stage}){
    const g=run.state,a=g.drop.raid,t=a.town,q=shores[a.site-1];
    const [left,right]=open(run,q.name,'raidPlan');
    const header=stage.firstElementChild.children[1];
    header.replaceChildren(el('span','',districts.sizes[t.size]+'  ·  '+(t.silenced?'Bell silenced':t.rang?'Alarm raised':'Quiet')));
    const chart=el('div','districtSheet'),legend=el('div','roadKey');
    left.append(chart,legend);
    const w=520,h=274,Y={roof:67,street:147,below:227};
    const px=x=>round(x<=t.gate?18+414*(x-t.west)/(t.gate-t.west):432+72*(x-t.gate)/(t.heart-t.gate));
    const spots=t.sites.filter(s=>s.i==null&&!s.dest).map(s=>({...s}));
    if(!t.inner&&!a.drained)spots.unshift(target(t,'dock'));
    if(a.drained)spots.push({...target(t,'dock'),x:t.heart});
    else spots.push(target(t,'boss'));
    const pins=[],tabs=[];
    for(const s of spots){
      s.cx=px(s.x);s.cy=Y[s.lane];
      if(s.kind!=='boss'&&s.kind!=='dock'){
        const plate=sheet(120,100);
        plate.translate(60,-125);townProps.draw(plate,s.x,120,1,g,[{...s,y:0,done:completed(t,s)}]);
        s.sprite=plate.canvas
      }
    }
    const bg=sheet(w,h);
    drawMap(bg,t,w,h,px,Y,spots);
    const initial=a.drained?'dock':t.inner?'boss':t.lane==='street'?'gate':t.lane==='below'?'sluice':'winch';
    let selected=spots.find(s=>!t.inner&&t.track===s.id&&!completed(t,s))||spots.find(s=>s.kind===initial);
    const guards=[];
    for(const p of t.posts){
      if(p.done||p.skipped||a.defeated||p.stage==='alarm'&&(!t.rang||t.breach)||
        t.inner&&(p.stage==='road'||p.stage==='alarm')||p.stage==='court'&&!t.breach)continue;
      const count=p.actors?p.actors.filter(e=>!e.gone).length:p.foes.length;
      guards.push({x:px(p.x),y:Y[p.lane]+10,count,seal:p.seal&&t.seals<t.required})
    }
    const dark=matchMedia('(prefers-reduced-motion: reduce)').matches;
    illustrate(chart,w,h,(z,clock)=>{
      const time=dark?0:clock;
      z.drawImage(bg.canvas,0,0);
      for(const {x,y,count,seal} of guards){
        if(seal){
          glow(z,x,y+10,11,'#ffa340',.8);
          for(let k=-4;k<=4;k++)rect(z,'#ffce65',x-4+abs(k),y+10+k,9-abs(k)*2);
          rect(z,'#762340',x-1,y+8,3,5);rect(z,'#fffbc6',x,y+8,1,3)
        }
        for(let j=0;j<count;j++)rect(z,'#ff8677',x-2*(count-1)+4*j,y,2,3)
      }
      for(const s of spots){
        const x=s.cx,y=s.cy;
        if(s===selected){
          glow(z,x,y-12,24,'#ffc65a',.3+.09*sin(time*5));
          for(const d of [-1,1]){
            rect(z,'#ffe4a4',x+d*16,y-27,1,22);
            rect(z,'#ffe4a4',x+d*16-(d===1?4:0),y-28,5);
            rect(z,'#ffe4a4',x+d*16-(d===1?4:0),y-5,5)
          }
        }
        if(s.kind==='boss'&&!a.defeated){
          oval(z,'#fe754d',x,y-8,5,6);oval(z,'#ffeec2',x,y-7,2,3);glow(z,x,y-10,16,'#ff9854',.8)
        }
        if(s.kind==='dock'){
          oval(z,'#170f24',x,y-17,12,7);oval(z,'#fc9545',x,y-17,10,6);
          rect(z,'#ffd993',x-8,y-19,17,2);rect(z,'#c78c64',x-4,y-9,8,3)
        }
      }
      const x=px(g.x),y=Y[t.lane]-36+2*sin(time*4);
      glow(z,x,y,12,'#6cffee',.86);
      for(let j=-4;j<=4;j++)rect(z,'#afffed',x-4+abs(j),y+j,9-2*abs(j));
      line(z,'#b1fffab0',x,y+6,x,Y[t.lane]-1)
    });
    function pick(s){
      selected=s;right.replaceChildren();
      for(const [i,b] of pins.entries())b.setAttribute('aria-pressed',String(spots[i]===s));
      for(const [i,b] of tabs.entries())b.setAttribute('aria-pressed',String(order[i]===s.lane));
      right.style.setProperty('--tint',hues[order.indexOf(s.lane)]);
      const done=completed(t,s);
      const home=s.kind==='dock'&&a.drained;
      const sealed=t.seals<t.required&&['gate','winch','sluice'].includes(s.kind);
      const notes=sealed?'Defeat a gold-marked patrol and its captain to earn a seal. Seals count across all three routes.':
        home?'Board beside the castle hearth to bring your haul home.':
        s.kind==='boss'&&a.defeated?'The ruler has fallen. Take the fire at the eastern hearth to call the blimp.':
        s.kind==='vault'?'Clear the treasury guard, then climb to the chest. Its '+(2+2*t.size)+' embers travel in the hold, even on an early return.':info[s.kind];
      const status=sealed?'Watch seals  ·  '+t.seals+'/'+t.required:home?'Castle landing':done?'Completed':s.kind==='boss'?a.defeated?'Defeated':a.lord:t.inner?'Behind the gate':districts.locked(t,s)?'Guarded':caption(t,s.lane);
      right.append(el('p','seaEyebrow',status),el('p','seaTitle',names[s.kind]),el('p','seaNote',notes));
      const trackable=!t.inner&&!done&&s.kind!=='boss';
      if(trackable){
        const clear=t.track===s.id;
        right.append(btn(clear?'Clear marker':'Track route',()=>{t.track=clear?null:s.id;run.close()},'textAction'))
      }
      if(s.kind==='boss'&&!a.defeated){
        right.append(el('p','seaFine',[
          'Stand where the bell will fall, then dash out. The bell can stun the lord.',
          'A tide sweeps the hall. Jump over it or stand inside the blue seal.',
          'Watch for the gaps between the teeth. A quiet approach prevents the second bite.',
          'The side bells fall a beat late. Draw Vale into their path, then step clear.',
          'Stand on the blue seal when the tide hits to stun the Ferryman. Jump to avoid the wave elsewhere.',
          'The central mouth bites twice. Stay in the gap or silence the bell to stop its echo.'
        ][a.site-1]))
      }
      const foot=el('div','seaLinks');
      foot.append(btn('World map',()=>{run.close();run.claims.world.map()},'vLink'),btn('Resume',run.close,'vLink'));
      right.append(foot)
    }
    for(const s of spots){
      const b=btn('',()=>pick(s),'roadPin');
      b.style.left=100*s.cx/w+'%';b.style.top=100*(s.cy-14)/h+'%';
      b.setAttribute('aria-label',names[s.kind]);pins.push(b);chart.append(b)
    }
    for(const [i,lane] of order.entries()){
      const kind=['winch','gate','sluice'][i];
      const b=btn(names[kind],()=>pick(spots.find(s=>s.kind===kind)),'routeTab');
      b.style.setProperty('--route',hues[i]);legend.append(b);tabs.push(b)
    }
    left.append(el('p','seaFine',t.seals<t.required?'Gold  ·  Defeat any marked watch for a seal   /   '+t.seals+' of '+t.required:'Diamond  ·  You      /      Red marks  ·  Guards      /      Ladders  ·  Crossings'));
    pick(selected)
  }
  return {openChart,bearing,beacon}
})();
function raidPlan(run,view){raidAtlas.openChart(run,view)}
