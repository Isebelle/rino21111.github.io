'use strict';
// The same iron block sits beside the furnace and in Bo's workshop portrait.
const anvil=(()=>{
  const quiet=globalThis.gameAccess?.motion||(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)'));
  const shadow='#10111f',blue='#253044',slate='#494c63',steel='#8596a3',cold='#c4e0db',
    dark='#311e2b',brown='#62323a',oak='#984838',honey='#dc7641',brass='#ffb750',
    hot='#ff6d29',flame='#ffcc60',white='#fff7cc',cinder='#d13728',teal='#70dfbc';
  function block(c){
    // Oak stump bound with two riveted straps.
    oval(c,'#100b26ac',0,0,16,2);
    rect(c,shadow,-9,-12,19,12);
    rect(c,brown,-8,-11,17,10);
    for(const x of [-8,-4,1,6]){
      rect(c,oak,x,-11,2,10);rect(c,honey,x,-10,1,4)
    }
    for(const y of [-10,-4]){
      rect(c,shadow,-10,y,21,3);rect(c,slate,-9,y,19);
      for(const x of [-8,-4,4,8])rect(c,steel,x,y+1)
    }
    // A narrow waist, flared feet and a polished horn.
    poly(c,shadow,[-18,-23,14,-23,14,-17,7,-16,5,-15,9,-12,9,-10,-10,-10,-10,-13,-6,-15,-8,-17,-14,-19]);
    poly(c,blue,[-15,-22,13,-22,13,-18,5,-17,3,-15,7,-12,-8,-12,-4,-15,-7,-18,-13,-19]);
    rect(c,slate,-13,-21,25,2);
    rect(c,steel,-15,-22,28);rect(c,cold,-15,-22,14);
    rect(c,steel,-7,-12,14);rect(c,honey,4,-12,3);
    line(c,slate,-6,-18,-4,-16);line(c,slate,-4,-15,-8,-12);
    line(c,honey,6,-18,3,-16);rect(c,brass,8,-22,5);
    rect(c,oak,-2,-18,4,4);rect(c,brass,-1,-17,2,2);rect(c,white,-1,-17)
  }
  function draw(c,cam,t,g,ready){
    if(quiet?.matches)t=0;
    c.save();c.translate(210-round(cam),218);
    // A hand bellows behind the little coal pan.
    poly(c,shadow,[4,-9,18,-20,23,-19,20,-10,7,-5]);
    for(let j=0;j<3;j++)line(c,j===0?honey:oak,9,-11+j*2,20,-18+j*3,2);
    rect(c,shadow,10,-9,14,9);rect(c,slate,11,-7,12,3);
    for(let i=0;i<6;i++){
      const y=-9-round(2*sin(i*7)*sin(i*3+t*5));
      rect(c,oak,11+2*i,y,2,3);rect(c,i%2?hot:flame,11+2*i,y,2,1)
    }
    block(c);
    line(c,shadow,-18,-21,-9,-5,3);line(c,honey,-17,-20,-8,-4);
    line(c,shadow,-19,-19,-14,-22,5);line(c,steel,-18,-18,-13,-21,2);
    glow(c,14,-10,19,hot,.53+.08*sin(t*7));
    for(let i=0;i<4;i++){
      const f=(t*.6+.26*i)%1;
      rect(c,i%2?hot:white,15+4*sin(i*6+t*3+f),-10-21*f)
    }
    if(ready){
      glow(c,0,-23,13,flame,.48);
      firstLight.beacon(c,0,-43,t)
    }
    c.restore()
  }
  // Bake the stonework and the rooftops once. Only flame, sparks and
  // the three hammer strokes need to be painted again on following frames.
  const width=220,height=166;
  function workshop(){
    const c=sheet(width,height),rng=randomSeed(3985),rand=(a,b)=>floor(rng(a,b));
    rect(c,vertical(c,0,113,[[0,'#141a31'],[.46,'#395379'],[.77,'#937887'],[1,'#ffb07b']]),0,0,width,height);
    for(let j=0;j<41;j++)rect(c,'#abbacf',rand(30,157),rand(12,67));
    glow(c,75,45,31,'#b0deee',.4);
    oval(c,'#efdcb6',75,45,10);oval(c,'#fff2c7',75,44,9);
    for(let j=0;j<27;j++){
      const x=rand(18,154),y=rand(39,98);
      rect(c,'#f5cca02a',x,y,rand(5,35),rand(1,3))
    }
    for(let j=0;j<3;j++){
      for(let x=22;x<177;x++){
        const y=round(74+j*12+5*sin(x*.08+j*2)+7*cos(x*.13-j)+4*sin(x*.055-j*.9));
        rect(c,['#5e5771','#403c59','#24253b'][j],x,y,1,122-y)
      }
    }
    for(let x=31;x<162;x+=23){
      const y=rand(84,98);
      rect(c,blue,x,y,17,30);
      poly(c,'#1e2035',[x-3,y+1,x+8,y-12,x+19,y+1]);
      line(c,'#866173',x-2,y,x+8,y-12);rect(c,blue,x+11,y-12,3,10);
      for(const dx of [3,7,12]){
        rect(c,brass,x+dx,y+4,2,4);glow(c,x+dx,y+6,6,honey,.47)
      }
    }
    // Thick beams against an open wall and an old rack by the threshold.
    rect(c,shadow,0,0,43,132);rect(c,shadow,0,0,220,12);
    for(let i=0;i<6;i++){
      rect(c,i===5?'#55313a':'#37202e',1+i*7,0,6,136);
      rect(c,i===5?oak:brown,6+i*7,0,1,136)
    }
    for(const [x,u] of [[42,73],[155,124]]){
      line(c,shadow,x,39,u,8,6);line(c,brown,x,40,u,9,4);line(c,oak,x,43,u,12)
    }
    rect(c,dark,0,5,220,9);rect(c,oak,0,12,220);rect(c,shadow,0,14,220,3);
    for(let i=0;i<124;i++)rect(c,brown,rand(0,216),rand(5,13),rand(1,8));
    for(const x of [10,32,64,131,176,205]){
      rect(c,shadow,x-4,4,10,11);rect(c,blue,x-3,5,8,8);
      oval(c,slate,x,9,2);rect(c,steel,x-1,8,2)
    }
    for(const x of [48,136,146]){
      const n=x===48?10:x===136?6:14;
      for(let i=0;i<n;i++){
        rect(c,shadow,x-1,14+4*i,i%2?2:4,6);
        if(i%2===0){
          rect(c,'#a96d55',x+1,15+4*i,1,4);rect(c,slate,x,14+4*i,2)
        }
      }
    }
    rect(c,brown,3,33,36,70);rect(c,dark,5,35,32,67);
    for(const x of [9,32])rect(c,oak,x,35,1,67);
    rect(c,honey,5,33,32);rect(c,shadow,7,103,30,5);
    // Coal furnace, dark flue and brick arch.
    rect(c,dark,158,0,62,122);
    for(let j=0;j<15;j++)for(let i=0;i<6;i++){
      const x=159+i*15-(j%2)*7,y=8*j;
      const tex=['#5c3440','#48283a','#533442','#6c383b'][rand(0,4)];
      rect(c,shadow,x,y,15,8);rect(c,tex,x+1,y+1,14,7);
      rect(c,'#ae6661',x+1,y+1,13);
      rect(c,'#27192a',x+2,y+7,13);
      for(let j=0;j<3;j++)rect(c,brown,x+rand(1,13),y+rand(2,6),2)
    }
    rect(c,shadow,147,37,73,14);rect(c,'#764340',148,39,72,5);
    rect(c,honey,148,39,72);rect(c,brown,148,45,72,3);
    for(let i=0;i<9;i++){
      const a=PI*(.5+i)/9,x=round(191+26*cos(a)),y=round(92-26*sin(a));
      oval(c,shadow,x,y,7,8);oval(c,brown,x,y,6,7);oval(c,oak,x,y,5,6);
      rect(c,honey,x-3,y-3,5)
    }
    oval(c,shadow,191,92,23,24);rect(c,shadow,168,92,47,20);
    oval(c,'#96321e',191,93,21,22);rect(c,'#96321e',170,93,43,17);
    rect(c,shadow,0,111,220,55);
    for(let y=112;y<166;y+=9){
      rect(c,'#37212f',0,y,width,8);
      rect(c,brown,0,y,width);rect(c,dark,0,y+6,width,2);
      for(let j=0;j<80;j++)rect(c,j%3===0?'#562e35':dark,rand(0,width),y+rand(1,6),rand(1,9))
    }
    rect(c,shadow,148,108,72,9);rect(c,honey,148,109,72);rect(c,oak,149,110,71,3);
    // A dark open silhouette keeps the blade readable against the sky.
    rect(c,'#090e2682',0,0,width,height);
    glow(c,22,67,29,'#d0602f',.41,48);
    arms.display[0](c,21,68);
    rect(c,honey,10,68,5,2);rect(c,honey,27,68,5,2);
    glow(c,165,103,83,'#ff5736',.47);
    for(let i=0;i<97;i++){
      const x=rand(151,218),y=rand(124,166);
      rect(c,shadow,x,y,rand(3,10),rand(3,7));
      rect(c,rand(0,2)?brown:oak,x+1,y+1,3)
    }
    // Workbench. Reuse the village anvil with a heavier silhouette.
    oval(c,'#130e20ad',101,150,76,9);
    const small=sheet(37,25);
    small.translate(18,23);block(small);
    c.drawImage(small.canvas,46,83,111,75);
    glow(c,142,98,40,honey,.39);
    line(c,'#a6bdca',58,88,124,88);rect(c,white,132,86,12);
    rect(c,steel,122,93,5);rect(c,steel,116,94,2);
    for(let x=76;x<=124;x+=8){
      rect(c,dark,x,127,4,17);rect(c,honey,x,127,1,17)
    }
    // Pincers and iron hinges.
    for(let i=0;i<2;i++){
      const y=145+i*7;
      line(c,shadow,10,154-i*8,42,y,4);
      line(c,slate,11,154-i*8,42,y,2);
      line(c,shadow,42,y,55,y-4+i*9,4);
      line(c,steel,43,y,54,y-4+i*9);
      rect(c,honey,55,y-4+i*9,3,2)
    }
    rect(c,shadow,32,147,6,8);rect(c,steel,33,148,4,4);
    return c.canvas
  }
  function furnace(c,t){
    const pulse=sin(t*4);
    glow(c,190,94,62,hot,.5+pulse*.08);
    for(let i=-5;i<=5;i++){
      const x=190+3*i;
      const h=20-abs(i)*2+5*sin(t*6+i*2)+2*sin(t*13+i);
      poly(c,'#fe5718',[x-5,105,x-2,95,x+2*sin(i+t*3),98-h,x+5,105]);
      poly(c,'#ffe26a',[x-3,106,x+sin(i+t*6),101-h*.7,x+4,106])
    }
    for(let i=0;i<23;i++){
      const x=169+i*19%42,y=100+i*7%8;
      rect(c,i%2?cinder:oak,x-2,y,6,3);rect(c,i%2?hot:flame,x-2,y,5);
      if(i%3===1)rect(c,white,x,y)
    }
    for(let i=1;i<=17;i++){
      const s=(i*.67+t*.33)%1;
      rect(c,i%3?honey:white,164+i*11%50+sin(9*s+i)*4,105-71*s)
    }
    glow(c,193,102,28,flame,.34+pulse*.09)
  }
  function hammer(c,x,y){
    // A pivot at the brick column keeps the trip hammer on its support.
    line(c,shadow,x,y-9,158,37,7);line(c,oak,x,y-8,158,38,5);
    line(c,honey,x,y-8,158,38);line(c,brown,x,y-4,158,42);
    oval(c,shadow,161,40,8);oval(c,slate,161,40,6);oval(c,dark,161,40,4);
    oval(c,oak,161,40,3);rect(c,brass,159,38,3,2);
    c.save();c.translate(x,y);
    rect(c,shadow,-13,-20,26,20);rect(c,blue,-12,-19,24,18);
    rect(c,slate,-11,-19,21,5);rect(c,steel,-10,-19,21);
    rect(c,brown,-7,-15,15,13);rect(c,honey,-7,-15,15,2);
    rect(c,shadow,-4,-14,8,10);rect(c,oak,-3,-14,6,9);
    rect(c,honey,-2,-13,3,6);rect(c,hot,-11,-3,23,2);
    rect(c,flame,-11,-2,23);
    c.restore()
  }
  function vignette(c,scene,time,age){
    c.drawImage(scene,0,0);
    furnace(c,time);
    const done=age>=.86;
    if(!done){
      // In the tongs sits a billet that stretches and tapers under each blow.
      const hit=age<0?0:age<.15?0:age<.45?1:age<.75?2:3;
      const reach=24+hit*4;
      glow(c,103,82,60,hot,.54+.09*sin(time*3),40);
      poly(c,cinder,[74,85,74,76+hit,101+reach,76+hit,111+reach,81,103+reach,85]);
      poly(c,flame,[76,84,76,77+hit,100+reach,77+hit,109+reach,81,103+reach,84]);
      rect(c,white,77,79+hit,24+reach);
      if(age<0){
        hammer(c,116,50)
      }else hammer(c,92+floor(age/.3)*15,78-30*abs(cos(age*PI/.3))+hit)
    }else{
      // The finished piece uses exactly the inventory sprite, including its guard.
      const up=smooth(.86,1.2,age);
      const y=round(67-21*up+sin(time*2));
      glow(c,100,52,59,'#ff943c',.54,72);
      glow(c,100,48,25,'#fff1aa',.27,49);
      arms.display[18](c,100,y);
      if(sin(time*2)>.6)speck(c,99,y-16,2,white);
      for(let i=0;i<11;i++){
        const p=(time*.24+i*.8)%1;
        rect(c,i%2?brass:teal,78+i*13%46+2*sin(i+time*2),82-61*p)
      }
    }
    for(let i=0;i<3;i++){
      const f=(age-.15-.3*i)/.44;
      if(f<0||f>=1)continue;
      const x=92+15*i;
      glow(c,x,81,51,flame,.65*(1-f));
      for(let j=0;j<15;j++){
        const dx=(j%2?-1:1)*(14+j*3),dy=-26-j*17%54;
        const u=x+f*dx,v=81+dy*f+42*f*f;
        line(c,j%2?hot:white,u,v,u-dx*(1-f)*.09,v-(dy+84*f)*(1-f)*.09)
      }
    }
  }
  function node(type,style,text){
    const el=document.createElement(type);
    el.className=style;
    if(text!==undefined)el.textContent=text;
    return el
  }
  function token(kind){
    const z=sheet(16,16);
    z.canvas.setAttribute('aria-hidden','true');
    if(kind==='sword')arms.mini(z,0);
    else if(kind==='wood')raidProps.icon(z,'wood');
    else{
      poly(z,shadow,[0,9,6,4,12,4,16,9,11,14,0,14]);
      poly(z,steel,[1,9,6,5,12,5,10,9]);
      poly(z,slate,[10,9,12,5,15,9,10,13]);
      rect(z,slate,1,9,9,4);rect(z,cold,1,9,8);
      rect(z,white,6,5,5);rect(z,honey,4,10,4)
    }
    return z.canvas
  }
  let paintFrame;
  function paint(dt=0){paintFrame?.(dt)}
  function show(run){
    const g=run.state;
    if(g.mode!=='anvil')return false;
    const overlay=$('overlay'),panel=$('panel');
    const header=node('div','panelTop'),title=node('h2','','First forging');
    title.id='panelTitle';
    const close=node('button','dismiss','x');
    close.type='button';close.setAttribute('aria-label','Close anvil');
    const active=()=>g.mode==='anvil'&&panel.firstElementChild===header;
    function back(){if(active())run.close()}
    close.onclick=back;
    header.append(title,close);
    const body=node('div','anvilBody'),art=node('div','anvilArt'),info=node('div','anvilInfo');
    const scene=workshop(),c=sheet(width,height);
    c.canvas.setAttribute('aria-hidden','true');
    const label=node('span','anvilLabel','Bo’s anvil');
    art.append(c.canvas,label);
    body.append(art,info);
    panel.className='anvil';panel.replaceChildren(header,body);
    overlay.dataset.screen='anvil';overlay.dataset.shop='';
    overlay.setAttribute('aria-labelledby','panelTitle');
    $('simple').hidden=true;overlay.hidden=panel.hidden=false;
    let time=0,age=-1;
    const status=node('p','anvilState');
    status.setAttribute('role','status');
    function update(){
      const {iron,wood,practice,ready,forged}=run.forging();
      const name=node('h3','anvilName','Hearthblade');
      const action=node('button','anvilAction',forged?'Back to Sanctuary':'Forge Hearthblade');
      action.type='button';
      info.replaceChildren(name,status);
      status.textContent=forged?'Equipped  ·  '+Math.min(6,practice)+' practice carried over':'Two cuts and a long lunge.';
      if(forged){
        label.textContent='Sanctuary steel';
        info.append(node('p','anvilSaying','“Feel that? A little weight behind the point. Give it room.”'),
          node('p','anvilCombo','Cut  3   ·   Rise  3   ·   Lunge  5'),
          node('p','anvilHint','Land the last thrust from 60 steps away or farther for +2 damage.'),
          node('p','anvilKeep','Your old sword is still in your inventory.'))
      }else{
        const list=node('div','anvilStock');
        const local=!!g.campaign?.town,wild=local&&(g.weapons.includes(19)||g.weapons.includes(20));
        for(const [id,item,n,cost,source] of [
          ['iron','Iron',iron,1,local?'The mine is west of the pond in Whispering Woods.':'Break a silver seam in the mine past the pier.'],
          ['wood','Wood',wood,2,local?'Bring timber home from an island.':'Cut fallen branches in the west woods.'],
          ['sword',wild?'Sword practice':'Old sword practice',practice,3,wild?'Defeat different slimes or golems with a local sword.':'Defeat different slimes with the old sword.']
        ]){
          const row=node('div','anvilRow'),mark=node('span',n<cost?'anvilNeed':'anvilMet',Math.min(cost,n)+' / '+cost);
          row.append(token(id),node('span','',item),mark);
          if(n<cost)row.append(node('span','anvilSource',source));
          list.append(row)
        }
        info.append(list,node('p','anvilKeep','Bo takes wood from home first, then your chest. You keep the old sword. Up to 6 practice carries over.'))
      }
      action.disabled=!forged&&!ready;
      action.onclick=()=>{
        if(!active()||action.disabled)return;
        if(forged){back();return}
        if(!run.forgeBlade())return;
        age=0;update();paint(0)
      };
      info.append(action);
      (action.disabled?close:action).focus({preventScroll:true})
    }
    if(run.forging().forged)age=2;
    update();
    let wasStill=false;
    paintFrame=dt=>{
      if(!active()){paintFrame=null;return}
      if(quiet?.matches){
        if(wasStill&&dt)return;
        if(age>=0)age=2;
        wasStill=true
      }else{
        wasStill=false;
        time+=dt;
        if(age>=0)age+=dt
      }
      vignette(c,scene,time,age)
    };
    paint(0);
    return true
  }
  return {show,draw,paint}
})();
