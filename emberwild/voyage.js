'use strict';
// Expedition journal. All text remains live DOM type, all illustrations use
// the same pixel painters as the corresponding places in the world.
function voyageViews({open,el,btn,illustrate,artwork,glyph,stage,overlay}){
  const tools={
    hook:['         ##  ','       ##**# ','      #***#  ','      #**#   ','       ##    ','      #*#    ','  #  #*#     ',' #*##*#      ',' #***#   #   ','  #*#  ##*#  ','   #***#*#   ','    #####    '],
    satchel:['    #####    ','   #*   *#   ','  #########  ',' ##*******## ',' #++***++**# ',' #*******++# ',' ########### ',' #***#*#***# ',' #*++###++*# ',' #*++***++*# ','  #*******#  ','   #######   '],
    ward:['     ##      ','   ##**##    ',' ##******##  ',' #***++***#  ',' #**++++**#  ',' #*++..++*#  ','  #*++++*#   ','  #**++**#   ','   #****#    ','    #**#     ','     ##      '],
    swift:['        #### ','      ##**#  ','     #***#   ','    #**##    ','   #***#     ','  #**##   ## ','  #**#####*# ',' ##******##  ','#***#####    ',' ###         '],
    mira:['             ','#            ','##         ##','#*#     ###*#',' #*#  ##***# ',' #**##***##  ',' #++*++*#    ','#++***##     ',' ##*#*#      ','  ## #*#     ','       ##    '],
    bare:['    #***#    ','  ##*****##  ',' ##*##*##*## ',' #***#*#***# ','  ###***###  ','   #**#**#   ','   #**#**#   ','   #**#**#   ','  #***#***#  ','  #########  ']
  };
  function rune(key){
    const tile=el('canvas','glyph');tile.width=tile.height=14;
    const ctx=tile.getContext('2d'),warm=key==='satchel'||key==='bare';
    tools[key].forEach((row,y)=>[...row].forEach((px,x)=>{
      if(px===' ')return;
      rect(ctx,px==='#'?(warm?'#8c4851':'#447484'):px==='*'?(warm?'#f7b871':'#a9ecde'):'#fff5c7',x+1,y+1)
    }));
    return tile
  }
  function link(label,action){return btn(label,action,'vLink')}
  function note(text){return el('p','vNote',text)}
  function cap(text){return el('div','caption',text)}
  function title(text){return el('div','signature',text)}
  function place(parent,g,room,focus=0,island=0){
    const pic=el('div','vista');
    parent.append(pic);
    const view={...g,light:.15,drop:{room,island,node:islands[island].nodes[room],stability:100,arrival:0,tide:g.haven.attempts%3}};
    illustrate(pic,302,177,(z,t)=>{
      z.translate(151,-67);
      const x=round(focus+9*sin(t*.21));
      if(room===-1)sanctuaryArt.draw(z,x,302,t,view);
      else{orchardArt.draw(z,x,302,t,view);orchardArt.foreground(z,x,302,t,view)}
    })
  }
  function cost(amount,max=amount){
    const line=el('span','beads');
    line.setAttribute('aria-label',amount+' attunement');
    for(let i=0;i<Math.max(max,amount);i++)line.append(el('i',i>=max?'over':i<amount?'lit':''));
    return line
  }
  function row(img,head,sub,action){
    const b=btn('',action,'vRow'),info=el('span','itemInfo');
    info.append(el('span','vName',head));
    if(sub)info.append(el('span','itemDesc',sub));
    b.append(img,info);
    return b
  }
  const accents=['#ffa58b','#82dbda','#e6b1ff'];
  const charted=(h,i,id)=>!!(h.seen&(1<<(8*i+id)));
  const restored=(h,i)=>!!(h.restored&(1<<i));
  function lastProject(h){
    if(h.anchor)return 'All three shops are open.';
    if(!h.goods.includes('heart')){
      const node=islands.at(-1).nodes.find(n=>n.good==='heart');
      if(node)return 'Bring the '+treasures.heart+' home from '+node.name.replace(/^The /,'the ')+'.'
    }
    return 'Next  ·  Living anchor at the Cinder furnace'
  }
  function keyGlyph(key){
    const tile=el('canvas','recoveryIcon');tile.width=tile.height=16;
    packIcon(tile.getContext('2d'),{kind:'good',key});
    return tile
  }
  function objective(info){
    const obj=el('div','recovery');
    obj.append(keyGlyph(info.key),el('span','',treasures[info.key]+'  →  '+info.vendor));
    return obj
  }
  // The chain of islands and the local surveys share their night sky.
  // Cache the stonework. Only the moving sails, dust and lights use the clock.
  function firmament(z,t){
    glow(z,156,74,167,'#8852bd',.16,95);
    glow(z,205,51,107,'#2bb5de',.11,56);
    for(let j=0;j<96;j++){
      const x=(157*j+13)%298,y=(37*j+round(4*sin(j*2.25)))%132;
      if(sin(j*11+t)>.94)speck(z,x,y,1,'#ffdfa595');
      else rect(z,j%4?'#cebccd57':'#fbe1ae96',x,y)
    }
  }
  const drawings=[];
  function miniature(i){
    if(drawings[i])return drawings[i];
    const z=sheet(88,110),r=randomSeed(328+i*97),sun=accents[i];
    const plum='#261e37',vault='#443554',dusk='#624764',rim='#ae6976',ivory='#fff4c6';
    // Split pillars, gravel, and the roots compressed between the stones.
    for(let j=-4;j<=4;j++){
      const x=44+j*7,y=65,jag=round(r(1,9)),low=y+30-abs(j)*5+jag;
      poly(z,plum,[x-8,60,x+7,y,x+5,low-9,x-1,low,x-6,low-5]);
      poly(z,j%2?dusk:vault,[x-7,y-3,x+1,y,x,low-7,x-4,low-4]);
      line(z,rim,x-5,y-4,x-5,low-13);
      for(let n=0;n<6;n++)rect(z,n%2?vault:plum,x+r(-7,-2),r(y,low-4),r(1,5));
      if(j%2)rect(z,sun,x+1,low+3,1,2)
    }
    line(z,plum,5,62,82,62,2);
    const garden=(x,y,w,shade,leaf)=>{
      oval(z,'#372741',x,y+3,w+1,w*.58);
      for(let j=-2;j<=2;j++){
        const u=x+j*w*.32,v=y-((j+2)%2?2:1)+j*j*.7,b=round(w*.41);
        oval(z,shade,u,v,b+1,b);
        oval(z,leaf,u-1,v-2,b,b*.66);
        line(z,sun,u-b,v-4,u,v-b*.62-2)
      }
      for(let j=0;j<w*1.6;j++)rect(z,j%3?sun:ivory,x+r(-w,w),y+r(-w*.55,0),j%3?2:1,1)
    };
    if(i===0){
      for(const [x,w,y,d] of [[21,6,41,-1],[69,8,44,1],[42,14,29,-1]]){
        poly(z,plum,[x-7,63,x-1,54,x+3*d,y+2,x+1+2*d,41,x+4,56,x+11,63]);
        line(z,'#a65b65',x,57,x+2*d,y+2,2);
        line(z,plum,x,49,x-d*11,y+8,2);
        if(w>10){
          garden(x+14,y+6,10,'#943d68','#e06781');
          garden(x-16,y+8,8,'#97315b','#ec6e7c')
        }
        garden(x,y,w,'#a03c67',w>8?'#ef687f':'#ac486e')
      }
      for(const x of [33,37,56]){
        line(z,'#944e61',x,32,x-2,43);
        oval(z,'#ff8843',x-2,45,2,3);rect(z,ivory,x-3,43,2,3)
      }
      for(let j=0;j<17;j++)rect(z,'#ffd5a6',r(16,72),r(34,54))
    }else if(i===1){
      for(const [x,h,w] of [[14,41,16],[30,30,18],[51,46,20]]){
        rect(z,'#343453',x,h,w,62-h);rect(z,'#655674',x,h,w*.63,60-h);
        poly(z,'#24253f',[x-5,h,x+w/2,h-12,x+w+5,h]);
        line(z,sun,x-4,h-1,x+w/2,h-13,2);
        line(z,'#4695a2',x+w/2,h-12,x+w+4,h-1);
        rect(z,'#271d35',x+3,h+4,7,9);rect(z,'#feb57b',x+4,h+5,5,6);
        rect(z,ivory,x+4,h+5,2,6);rect(z,'#583b53',x+6,h+4,1,8);
        rect(z,'#268296',x-2,h,w+4,2);rect(z,sun,x-2,h,w)
      }
      for(const x of [24,63]){
        rect(z,'#20818f',x-3,62,6,24);rect(z,sun,x-2,62,2,26);
        rect(z,'#82dbda55',x,82,1,12)
      }
    }else{
      for(const [x,h] of [[16,19],[62,30],[68,15],[26,33],[49,26],[37,44]]){
        const y=60-h;
        poly(z,'#7e5eb9',[x-5,60,x-5,y+11,x,y,x+6,y+12,x+6,60]);
        poly(z,'#c898dd',[x-4,60,x-4,y+11,x,y,x,51]);
        line(z,ivory,x-5,y+11,x,y);line(z,sun,x,y,x+5,y+11);
        line(z,'#563377',x-5,y+12,x+4,y+12);
        rect(z,'#6a4298',x+2,y+12,2,h-11);
        line(z,ivory,x-3,y+12,x-3,y+16);
        if(h>30)speck(z,x,y-1,2)
      }
      oval(z,'#403862',44,60,13,13);oval(z,'#ac80c6',44,60,11,11);
      for(let j=-2;j<=2;j++)line(z,'#562d75',44+j*3,49+abs(j)*1.5,44+j*5,60);
      oval(z,'#ffdc8a',44,56,3,4);rect(z,ivory,43,53,2,5)
    }
    for(const x of [13,24,65,75])garden(x,58,6,'#1d4147','#438078');
    oval(z,'#416956',44,61,38,3);
    line(z,sun,9,60,79,60);
    for(let n=0;n<66;n++){
      const x=r(9,78);
      rect(z,n%4?'#66b699':sun,x,60-r(1,4),1,3);
      if(n%5===1)rect(z,ivory,x,56)
    }
    drawings[i]=z.canvas;
    return z.canvas
  }
  function archipelago(z,t,k,h,last){
    firmament(z,t);
    const selected=k.island;
    const y=[75,65,55].map((v,i)=>v+round(2*sin(t*.83+i*2)));
    for(let i=0;i<2;i++){
      const x=50+100*i,ay=y[i],by=y[i+1];
      for(let j=0;j<18;j++){
        const p=j/18;
        rect(z,i>=last?'#796771':'#f8c880',x+100*p,lerp(ay,by,p)-20*sin(PI*p),2,1);
      }
      const v=(ay+by)/2-20;
      for(const s of [-1,1])line(z,i>=last?'#af9093':'#ffe8aa',x+49,v+3*s,x+52,v)
    }
    for(let i=0;i<3;i++){
      const x=50+i*100,v=y[i],locked=i>last,chosen=i===selected;
      if(chosen){
        glow(z,x,v-21,64,accents[i],.4,60);
        glow(z,x,v+1,38,'#ffbb57',.38,19)
      }
      z.globalAlpha=locked?.49:chosen?1:.74;
      z.drawImage(miniature(i),x-44,v-60);
      if(i===1){
        const u=x+11,b=v-10;
        oval(z,'#281c30',u,b,13);oval(z,'#956152',u,b,11);oval(z,'#313048',u,b,9);
        for(let j=0;j<8;j++){
          const a=t*.5+j*PI*.25;
          line(z,'#d49663',u,b,u+11*cos(a),b+11*sin(a));
          rect(z,'#f7da96',u+11*cos(a),b+11*sin(a),2,2)
        }
        oval(z,'#ad7158',u,b,3);rect(z,'#ffe6a2',u-1,b-1,2,2)
      }
      z.globalAlpha=1;
      for(let j=0;j<14&&!locked;j++){
        const a=(t*(6+j%4)+j*17)%42;
        rect(z,j%3?accents[i]:'#fff3ca',x+sin(j*22)*30+4*sin(a*.15+j),v+1-a)
      }
      if(locked){
        const b=v+16;
        rect(z,'#e0c896',x-4,b-8,9,7);
        rect(z,'#382b43',x-2,b-6,5,6);
        rect(z,'#1d1428',x-7,b-4,15,11);
        rect(z,'#c79d79',x-6,b-3,13,9);
        rect(z,'#ffeab8',x-6,b-3,13,2);
        rect(z,'#382634',x-1,b,3,4)
      }else if(restored(h,i)){
        line(z,'#fff4ba',x+24,v-27,x+24,v-3);
        poly(z,'#40c5ad',[x+25,v-27,x+36,v-24,x+25,v-19]);
        speck(z,x+24,v-28,2)
      }
      if(chosen){
        const b=v+33;
        glow(z,x,b,18,'#e08e37',.82);
        for(const dir of [-1,1]){
          line(z,'#ffd788',x+dir*10,b+3,x,b-2);
          line(z,'#ffd788',x+dir*8,b+4,x,b)
        }
        speck(z,x,b-1,2)
      }
    }
  }
  function dock(run){
    const g=run.state,h=g.haven,api=run.claims,k=api.plan(),i=api.tide(),last=api.frontier();
    g.draft=k;
    const [left,right]=open(run,'Sky dock','voyage departure');
    const label=cap(''),art=el('div','skyline'),options=el('div','skyChoices');
    const chosen=title(''),aim=el('div','islandGoal');
    aim.setAttribute('aria-live','polite');
    const change=btn('',()=>{
      k.landing=k.landing?0:3;
      audioEngine.play('click');scenery()
    },'vLink landing');
    illustrate(art,300,126,(z,t)=>archipelago(z,t,k,h,last));
    const buttons=islands.map((site,j)=>{
      const b=btn(['Orchard','Works','Meridian'][j],()=>{
        if(j>last||j===k.island)return;
        k.island=j;k.landing=0;
        audioEngine.play('click');scenery()
      },'skyChoice');
      b.disabled=j>last;
      b.setAttribute('aria-label',site.name+(b.disabled?' locked':restored(h,j)?' replay':''));
      options.append(b);
      return b
    });
    art.append(options);left.append(art,label,chosen,aim,change);
    const maxStar=run.growth.danger();
    if(maxStar){
      const star=btn('',()=>{k.stars=(k.stars+1)%(maxStar+1);audioEngine.play('click');rating()},'vLink threat');
      const reward=note('');
      function rating(){
        star.textContent='Threat '+k.stars+' / '+maxStar+'  →';
        reward.textContent=k.stars?'+'+(k.stars*40)+'% XP  ·  +'+k.stars+' materials per kill  ·  Stronger foes':'Normal rewards';
      }
      rating();left.append(star,reward)
    }
    if(g.build.slots.length)left.append(note(['leftCharm','rightCharm'].map(run.worn).filter(i=>i>=0).map(i=>treasury.charms[i].name).join('  ·  ')));
    function scenery(){
      const index=k.island,site=islands[index],replay=restored(h,index);
      const landing=h.cartographer&&charted(h,index,3);
      if(!landing)k.landing=0;
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(index===j)));
      label.textContent='Island '+(index+1)+' / '+islands.length+'  ·  '+(replay?'Replay':weather[i][0]);
      chosen.textContent=site.name;
      const instruction=site.boss.replace(/^The /,'the ');
      aim.replaceChildren(...(replay?
        [note(site.vendor+' restored. '+weather[i][2]),note(restored(h,last)?lastProject(h):'Next  ·  '+islands[last].name)]:
        [note('Defeat '+instruction+' and extract with the '+treasures[site.key]+'.'),objective(site)]));
      change.hidden=!landing;
      change.textContent='Land at '+site.nodes[k.landing].name+'  →'
    }
    scenery();
    const links=el('div','vLinks');
    links.append(link('Chart',api.chart),link('Furnace',api.hearth),link('The Tower',api.tower));left.append(links);
    const meter=el('div','attune'),load=el('div','loadRows'),tools=el('div','tools');
    const end=el('div','panelFoot'),cargo=note(''),go=btn('Drop',()=>{
      if(g.realm&&g.realm.embers<=2&&go.textContent!=='Risk everything'){go.textContent='Risk everything';return}
      api.launch(k)
    },'textAction');
    end.append(cargo,go);
    right.append(meter,load,tools,end);
    const choices=[];
    function slot(values,id,desc,art,price){
      const index=choices.length;
      const b=btn('',()=>{
        k[id]=values[(values.indexOf(k[id])+1)%values.length];
        audioEngine.play('click');refresh()
      },'vRow kitPick');
      b.disabled=values.length<2;
      choices[index]=()=>{
        const v=k[id],label=desc(v),suffix=values.length>1?'  →':'';
        b.replaceChildren(art(v),el('span','vName',label+suffix),cost(price(v)));
        b.setAttribute('aria-label',label+' · '+price(v)+' attunement')
      };
      load.append(b)
    }
    slot(g.weapons,'weapon',v=>gear[v].name,v=>artwork(0,v),v=>run.growth.weight(v));
    slot([-1,...g.armors.filter(i=>i<12)],'armor',v=>v<0?'No top':armors[v].name,v=>v<0?rune('bare'):artwork(1,v),v=>v<0?0:2);
    slot([0,1,2].slice(0,1+g.potions),'extra',v=>(api.free()+v)+(api.free()+v===1?' draught':' draughts'),()=>glyph('potion'),v=>v);
    for(const [key,name,n,copy] of affinities){
      if(key==='mira'&&!h.cartographer)continue;
      const b=row(rune(key),name,copy,()=>{
        k[key]=!k[key];
        const echoes=['ward','swift','mira'];
        if(k[key]&&echoes.includes(key))for(const other of echoes)if(key!==other)k[other]=false;
        audioEngine.play('click');refresh()
      });
      const mark=el('span','check');b.append(cost(n),mark);
      choices.push(()=>{b.setAttribute('aria-pressed',String(k[key]));mark.textContent=k[key]?'◆':'◇'});
      tools.append(b)
    }
    function refresh(){
      for(const show of choices)show();
      const n=api.weight(k),max=api.limit();
      meter.replaceChildren(cap('Attunement'),cost(n,max),el('span','',n+' / '+max));
      go.disabled=n>max;go.textContent=n>max?'Over limit':'Drop';
      cargo.textContent='Backpack  ·  6 × '+(api.space(k)/6)+(g.realm?'  ·  '+api.world.oldQuote():'')
    }
    refresh()
  }
  function hearth(run){
    const g=run.state,h=g.haven,api=run.claims;
    const known=id=>!g.campaign||typeof campaign==='undefined'||campaign.has(g,id);
    const [left,right]=open(run,'Cinder furnace','voyage projects');
    const pic=el('div','vArt'),legend=el('div','vSummary');
    left.append(pic,legend);
    const links=el('div','vLinks');
    if(g.realm&&known('map'))links.append(link('World map',()=>{run.close();api.world.map()}));
    if(!g.realm||known('archives'))links.append(link(g.realm?'Old expeditions':'Sky dock',api.openDock));
    left.append(links);
    const anchors={lantern:136,garden:57,mill:143,forge:270,bell:560,anchor:135};
    const locked=key=>key==='anchor'&&!h.anchor&&h.restored!==7;
    const remaining=islands.filter((_,i)=>!restored(h,i));
    function preview(key){
      const [,name,cost,part,effect]=works.find(p=>p[0]===key);
      pic.replaceChildren();place(pic,{...g,haven:{...h,[key]:true}},-1,anchors[key]);
      const source=part&&islands.map(site=>site.nodes.find(n=>n.good===part)).find(Boolean);
      const family=g.realm&&part?highStores.findIndex(cache=>Object.values(cache).includes(part)):-1;
      const site=family<0?-1:shores.findIndex((q,i)=>q.index===family&&!(g.realm.spent&2<<i));
      const placeName=site>=0&&!(g.realm.spent&2<<site)?
        (g.realm.seen&2<<site?shores[site].name+'  ·  High stores':'Beyond the clouds'):source?.name||'Uncharted';
      const status=h[key]?'Restored':locked(key)?'Shops  ·  '+(3-remaining.length)+' / 3':
        part&&!h.goods.includes(part)?placeName:'Sanctuary';
      legend.replaceChildren(cap(status),title(name),note(effect));
      if(locked(key))legend.append(note('Restore all three shops. '+(3-remaining.length)+' / 3 open.'))
      else if(g.realm&&!h[key]&&cost===h.cinders)legend.append(note('Keep the last ember burning.'))
    }
    // Before the wider chart opens, a recovered part reveals its own project.
    const projects=known('builds')?works:works.filter(([key,,,part])=>!part||h[key]||h.goods.includes(part));
    preview((projects.find(p=>api.canBuild(p[0]))||projects.find(p=>!h[p[0]])||projects.at(-1))[0]);
    for(const [key,name,n,part,effect] of projects){
      const ready=api.canBuild(key),done=h[key];
      const b=btn('',()=>{
        if(!ready){preview(key);return}
        const y=overlay.scrollTop;
        if(api.build(key)&&g.mode==='hearth'){hearth(run);overlay.scrollTop=y}
      },'vRow project');
      b.onpointerenter=ev=>{if(ev.pointerType==='mouse')preview(key)};
      b.onfocus=()=>preview(key);
      const info=el('span','itemInfo');
      info.append(el('span','vName',name),el('span','itemDesc',locked(key)?'Restore all three shops first.':effect));
      const need=el('span','need',done?'Restored':ready?'Restore':'');
      if(!done){
        const parts=el('span','priceLine');
        if(part)parts.append(el('span',h.goods.includes(part)?'met':'',treasures[part]));
        parts.append(glyph('fire'),el('span',h.cinders>=n+Number(!!g.realm)?'met':'',String(n)));
        need.append(parts)
      }
      b.setAttribute('aria-disabled',String(!ready));
      b.append(el('span','check',done?'◆':'◇'),info,need);right.append(b)
    }
  }
  // The main path is always legible. Both branches are drawn from the
  // traversable joins rather than a second, separately maintained diagram.
  function chart(run){
    const g=run.state,h=g.haven,d=g.drop,all=h.cartographer||d?.rescued;
    const [left,right]=open(run,all?"Mira's atlas":'Field chart','voyage logbook');
    const kit=d?.kit||g.draft||run.claims.plan(),index=d?.island??kit.island;
    const info=islands[index],nodes=info.nodes;
    const pic=el('div','routeArt'),legend=el('div','vSummary');
    const start=d?.room??kit.landing;
    const hasKey=d?.goods.includes(info.key);
    const goal=restored(h,index)?note('Open crossing  ·  '+info.vendor+' restored'):objective(info);
    left.append(cap(info.name),pic,legend,goal);
    const known=i=>all||charted(h,index,i);
    const cleared=i=>!!(d&&(d.clear&(1<<i)));
    const exposed=n=>!n.side||known(n.id)||known(n.from)||known(n.to);
    const labels=[],picks=[];
    let active=start;
    function status(n){
      if(d?.room===n.id)return 'Here';
      if(!d&&n.id===start)return 'Landing';
      if(cleared(n.id))return 'Clear';
      if(n.boss)return 'Boss';
      if(n.exit)return 'Extract';
      if(n.hook&&!kit.hook)return 'Hook needed';
      if(n.side)return (n.from+1)+' → '+(n.to+1);
      return ''
    }
    function describe(n){
      if(n.boss){
        if(hasKey)return 'Extract with the '+treasures[info.key]+' at the east skiff.';
        if(cleared(n.id))return restored(h,index)?'The way home is clear.':'Collect the '+treasures[info.key]+' and extract.';
        return info.boss+'  ·  East skiff'
      }
      if(n.side){
        const path=nodes[n.from].name+' → '+nodes[n.to].name;
        const why=n.hook&&!kit.hook?'Climbing hook needed':known(n.id)&&n.good?treasures[n.good]:'High road';
        return why+'  ·  '+path+(known(n.id)?'  ·  A hidden chime hangs within jumping reach.':'')
      }
      const facts=[];
      if(n.exit)facts.push('Extraction');
      if(n.rescue&&!h.cartographer&&!d?.rescued)facts.push('Stranded cartographer');
      if(known(n.id)&&n.good)facts.push(treasures[n.good]);
      if(n.lever)facts.push(n.lever);
      if(n.forks?.length)facts.push('High road'+(n.forks.length>1?'s':''));
      if(!facts.length)facts.push(known(n.id)&&n.secret?n.secret:'Follow the east path.');
      return facts.join('  ·  ')
    }
    function select(i){
      active=i;
      const n=nodes[i],place=exposed(n)?n.name:'Uncharted';
      const section=n.side?'Side route':n.boss?'Boss':'Path '+(i+1)+' / 6';
      const stamp=cleared(i)?'Cleared':d?.room===i?'Here':known(i)?'Surveyed':'';
      legend.replaceChildren(cap(section+(stamp?'  ·  '+stamp:'')),title(place),note(describe(n)));
      for(const [j,b] of labels.entries()){
        b.setAttribute('aria-pressed',String(j===i));
        picks[j].setAttribute('aria-pressed',String(j===i))
      }
    }
    const x=i=>24+i*60,track=[98,94,92,89,86,82];
    const positions=nodes.map(n=>n.side?[x((n.from+n.to)/2),n.id===6?26:151]:[x(n.id),track[n.id]]);
    const edges=[[0,1],[1,2],[2,3],[3,4],[4,5]];
    const numbers=['010110010010111','111001111100111','111001111001111','101101111001001','111100111001111'];
    for(const n of nodes.filter(n=>n.side))edges.push([n.from,n.id],[n.id,n.to]);
    illustrate(pic,348,185,(z,t)=>{
      firmament(z,t);
      // A solid golden road leads to the boss. Side trails rise in dotted arcs.
      for(const [u,v] of edges){
        const [ax,ay]=positions[u],[bx,by]=positions[v],side=nodes[u].side?nodes[u]:nodes[v].side?nodes[v]:null;
        if(!side){
          line(z,'#715244',ax,ay,bx,by,3);line(z,'#ffd084',ax,ay+1,bx,by+1);
          const dx=round(lerp(ax,bx,.5)+sin(2*t)*2),dy=round((ay+by)/2);
          for(const dir of [-1,1])line(z,'#ffe7a7',dx-3,dy+4*dir,dx+1,dy,2)
        }else{
          const blocked=side.hook&&!kit.hook;
          const tint=blocked?'#b39393':side.id===active?'#e5ffff':'#73cdc7';
          for(let i=0;i<15;i++){
            const p=(i+.5)/15;
            rect(z,tint,lerp(ax,bx,p),lerp(ay,by,smooth(0,1,p)),2,2)
          }
        }
      }
      for(const n of nodes){
        const i=n.id,[u,v]=positions[i],here=i===start,focus=i===active,done=cleared(i);
        const tint=n.boss?'#ff8879':n.side?'#98ecdf':'#ffce87',lit=here||done||focus;
        if(focus)glow(z,u,v,30,tint,.64);
        if(here)glow(z,u,v,25,'#55eed7',.5+.2*sin(2*t));
        const c=lit?tint:'#ad8b86';
        poly(z,'#23172e',[u,v-14,u+16,v,u,v+16,u-16,v]);
        poly(z,c,[u,v-12,u+14,v,u,v+14,u-14,v]);
        poly(z,done?'#30685d':'#433453',[u,v-10,u+11,v,u,v+11,u-11,v]);
        if(n.boss){
          oval(z,tint,u,v-2,6,5);rect(z,tint,u-4,v+1,9,4);
          for(const s of [-1,1]){
            line(z,tint,u+s*5,v-3,u+s*7,v-7,2);
            rect(z,'#49203f',u+s*3-1,v-3,3,3);rect(z,'#49203f',u+s*2,v+3,1,3)
          }
        }else if(n.hook){
          line(z,c,u+3,v-6,u+3,v+3,2);line(z,c,u+3,v+3,u,v+5,2);
          line(z,c,u,v+5,u-4,v+1,2);rect(z,c,u-4,v-1,2,4);rect(z,c,u-4,v,4)
        }else if(done){
          line(z,'#bbfff1',u-5,v,u-2,v+3,2);line(z,'#bbfff1',u-2,v+3,u+4,v-4,2)
        }else if(n.side){
          for(const s of [-1,1])line(z,c,u,v-3,u+s*5,v+2,2)
        }else{
          const rune=numbers[i];
          for(let j=0;j<15;j++)if(rune[j]==='1'){
            rect(z,here||focus?'#ffefb4':'#efc18c',u-3+(j%3)*2,v-5+floor(j/3)*2,2,2)
          }
        }
        if(n.exit){
          const a=v+21;
          rect(z,'#6cd5cb',u-7,a,15,2);rect(z,'#9dfced',u-5,a+2,11,2);
          line(z,'#fff5cf',u-2,a-6,u-2,a-1);
          poly(z,'#98f6e5',[u,a-7,u+6,a-1,u,a-1])
        }
        if(here){
          const b=v-20+round(sin(2*t)*2);
          glow(z,u,b,14,'#64eff9',.62);
          poly(z,'#bffdec',[u-5,b-4,u+5,b-4,u,b+2])
        }
        if(focus)for(const s of [-1,1]){
          const a=u+s*19;
          line(z,'#fff1ba',a,v-5,a+3*s,v);line(z,'#fff1ba',a,v+5,a+3*s,v)
        }
      }
    });
    right.append(cap('Main path'));
    for(const n of nodes){
      const i=n.id,name=exposed(n)?n.name:'Uncharted';
      const r=btn('',()=>select(i),'vRow routeStop'+(i===start?' routeHere':''));
      if(i===6)right.append(cap('Side routes'));
      r.append(el('span','check',n.side?'◇':String(i+1)),el('span','vName',name),note(status(n)));
      r.onpointerenter=e=>{if(e.pointerType==='mouse')select(i)};
      r.onfocus=()=>select(i);right.append(r);labels[i]=r;
      const pin=btn('',()=>select(i),'routePin');
      pin.setAttribute('aria-label',name);
      pin.tabIndex=-1;
      pin.style.left=100*positions[i][0]/348+'%';pin.style.top=100*positions[i][1]/185+'%';
      pin.onpointerenter=r.onpointerenter;
      pic.append(pin);picks[i]=pin
    }
    select(active);
    const footer=el('div','panelFoot');
    footer.append(note(d?Math.ceil(d.stability)+'% stable':all?'Mapped by Mira':'Best haul  ·  '+h.best+' Cinders'),
      btn(d?'Resume':'Sky dock',d?run.close:run.claims.openDock,'textAction'));right.append(footer)
  }
  function rescue(run){
    const d=run.state.drop,loss=run.claims.rescueCost;
    ui.menu('Mira','<p>“My charts are under this beam. Get me to the skiff and I’ll show you where to land beyond the first crossing.”</p><p>Rescue  ·  -'+loss+'% stability</p>',[
      ['Lift the beam',run.claims.rescue],['Step back',run.close]
    ]);
    if(d.stability<=loss)$('options').firstElementChild.disabled=true
  }
  function materials(d){
    return (d.materials||[]).map((n,i)=>n?treasury.materials[i].name+' ×'+n:'').filter(Boolean)
  }
  function finds(d){return (d.finds||[]).map(([k,i])=>treasury.piece(k,i).name)}
  function report(run){
    const g=run.state,r=g.report,won=r.reason==='safe';
    const site=islands[r.island],next=islands[run.claims.frontier()];
    const complete=restored(g.haven,islands.length-1);
    const [left,right]=open(run,!won?({leave:'Recalled',fallen:'Fallen',collapse:'Island lost'})[r.reason]:
      r.restored?'A shop returns':r.rescued?'A voice returns':r.claimed?'Claim secured':'Home again','voyage ledgerView');
    const stop=r.restored?shops[r.island].x:r.rescued?815:913;
    place(left,g,won?-1:r.room,won?stop:0,r.island);
    if(r.restored){
      left.append(cap(treasures[site.key]+' recovered'),title(site.vendor+' rebuilt'));
      left.append(note(complete?lastProject(g.haven):'Next island  ·  '+next.name))
    }else{
      left.append(cap(site.name),title(site.nodes[r.room].name));
      if(!won)left.append(note('Your chart and experience survived.'));
      if(complete)left.append(note(lastProject(g.haven)));
      else if(!restored(g.haven,r.island)){
        left.append(note('Extract with the '+treasures[site.key]+' to restore the '+site.vendor+'.'))
      }else left.append(note('Next island  ·  '+next.name))
    }
    if(won&&r.rescued)left.append(note('Mira charts a second landing on each island you explore.'));
    right.append(cap(won?'Brought home':'Left behind'));
    const line=(name,value)=>{
      const row=el('div','summaryLine');
      row.append(el('span','',name),el('span','',value));right.append(row)
    };
    line('Cinders',String(r.cinders));line('Gold',String(r.coins));
    if(materials(r).length)line('Materials',materials(r).join('  ·  '));
    if(finds(r).length)line('Finds',finds(r).join('  ·  '));
    if(r.goods.length)line('Cargo',r.goods.map(k=>treasures[k]).join('  ·  '));
    if(r.rescued)line('Mira',won?'Cartographer':'Missing');
    const n=site.nodes.filter(m=>r.seen&(1<<m.id)).length;
    if(!won)right.append(cap('Kept'));
    line('Experience','+'+r.xp+' XP');
    line('Ground covered',n+' / '+site.nodes.length);
    const end=el('div','panelFoot');
    end.append(link(won?'Cinder furnace':'Sky dock',won?run.claims.hearth:run.claims.openDock),
      btn('Return',run.close,'textAction'));right.append(end)
  }
  function anchored(run){
    ui.menu('A living sky','<p>The roots catch. Below the streets, the island draws its first breath in centuries.</p><p>'+run.state.haven.claims+' claims  ·  The Sanctuary holds</p>',[['Home',run.close]])
  }
  return {dock,hearth,chart,rescue,report,anchored}
}

