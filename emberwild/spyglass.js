'use strict';
// The spyglass pans a continuous strip of sky. The settlement is the same
// painting the keeper will pass on deck, at a much greater distance.
const spyglass=(()=>{
  const signal=4,spacing=128,center=151,cy=96,radius=78;
  const dark='#121528',deep='#24213a',bronze='#9f563a',gold='#edac63',lit='#ffe9a1',sea='#6ce5ce';
  const bearings=[
    ['West','The old cable ends here. The other end is lost in cloud.'],
    ['Northwest','A broken arch. Something has built a nest on top.'],
    ['North','Gulls are flying east. Follow them to find the light.'],
    ['Northeast','Smoke beyond the rocks. A gold light flashes to the right.'],
    ['East','Two flashes, a pause, then two more. Someone is keeping watch.']
  ];
  function bank(z,r,x,y,w,top,base){
    for(let i=0;i<12;i++){
      const u=r(-w,w),h=r(2,10)*(1-.6*abs(u)/w);
      oval(z,top,x+u,y-h,r(6,19),h);
      oval(z,base,x+u,y-h+2,r(9,22),h)
    }
    oval(z,base,x,y+1,w+5,4)
  }
  function panorama(){
    const z=sheet(710,193),r=randomSeed(71823);
    rect(z,vertical(z,0,170,[[0,'#2a315f'],[.34,'#9876a1'],[.63,'#ffb581'],[1,'#835a89']]),0,0,710,193);
    for(let i=0;i<160;i++)rect(z,'#ffecc3a8',r(0,710),r(9,79));
    glow(z,326,87,72,'#ff975e',.51);
    oval(z,'#ffdd9e',326,87,14);
    for(let i=0;i<39;i++)rect(z,'#ffe0a555',r(0,710),r(55,118),r(12,61),1);
    for(let i=0;i<18;i++)bank(z,r,i*43,r(79,115),28,'#ffcca3','#dfa2a0');
    for(let i=0;i<24;i++){
      const x=r(0,710),y=r(98,135),w=r(6,37);
      poly(z,'#996f91',[x-w,y+13,x-4,y,x+3,y-1,x+w,y+23]);
      line(z,'#e29e93',x-4,y,x+1,y+4)
    }
    for(let i=0;i<14;i++)bank(z,r,i*55,r(121,132),44,'#ffcf9b','#ba849b');
    // An abandoned line, an arch, and a little rock garden.
    for(const x of [92,220,476]){
      const y=x===476?118:111;
      poly(z,'#56415e',[x-31,y-3,x-5,y-10,x+28,y-3,x+24,y+13,x+7,y+35,x-18,y+14]);
      for(let i=0;i<18;i++){
        const a=r(-24,23),l=r(6,24);
        rect(z,i%2?'#463754':'#886078',x+a,y,r(2,6),l);
        oval(z,'#595575',x+a,y-3,r(3,8),r(3,8));
        oval(z,'#e29485',x+a,y-7,r(2,5),2)
      }
      if(x===92){
        rect(z,deep,x-5,58,6,54);rect(z,bronze,x-3,58,3,49);
        rect(z,dark,x-12,63,23,4);
        line(z,dark,x-65,82,x-10,65,2);line(z,dark,x+7,66,x+10,86);
        rect(z,'#aa4a45',x+9,86,4,11);rect(z,lit,x+9,88,4)
      }else if(x===220){
        for(const a of [-20,13]){
          rect(z,'#493653',x+a,82,9,20);rect(z,bronze,x+a,82,3,20)
        }
        for(let j=0;j<15;j++){
          const a=j*PI/14,u=x+16*cos(a),v=81-18*sin(a);
          rect(z,'#564263',u-4,v,9,7);rect(z,'#b07678',u-4,v,6,2)
        }
        oval(z,deep,x+3,62,9,3);oval(z,'#e4b377',x+3,61,7,1);
        rect(z,lit,x,58,3,3)
      }else{
        for(let j=0;j<4;j++){
          const u=x-17+j*11,v=r(75,96);
          rect(z,deep,u,v,7,33);
          for(let k=0;k<3;k++)oval(z,k===2?'#cf7c66':'#754862',u+4,v-3*k,13-3*k,6)
        }
      }
    }
    return z.canvas
  }
  function mount(){
    const z=sheet(303,193);
    // Pixel-cut aperture keeps the edge of the glass crisp.
    for(let y=-96;y<=96;y++){
      const w=abs(y)>radius?0:round(Math.sqrt(radius*radius-y*y));
      rect(z,dark,0,cy+y,center-w);
      rect(z,dark,center+w,cy+y,center+1-w);
      for(const d of [-1,1]){
        for(const [size,c] of [[94,'#241b2a'],[92,bronze],[90,'#563341'],[87,gold],[86,'#533343'],[80,'#2c2133']]){
          if(abs(y)>=size)continue;
          const n=round(Math.sqrt(size*size-y*y));
          rect(z,c,d<0?center-n:center+w,cy+y,n-w)
        }
      }
    }
    for(let i=0;i<80;i++){
      const a=i*tau/80,x=cos(a),y=sin(a);
      const l=i%5===0?6:2;
      line(z,i%5===0?lit:'#b87950',center+x*81,cy+y*81,center+x*(81+l),cy+y*(81+l));
      if(i%10===5){
        const u=center+x*90,v=cy+y*90;
        oval(z,deep,u,v,4);oval(z,gold,u,v-1,3);line(z,bronze,u-2,v,u+1,v-2)
      }
    }
    for(const d of [-1,1]){
      const x=center+118*d;
      line(z,bronze,x,cy-25,x,cy+25);
      for(let j=-5;j<=5;j++)rect(z,j%5?bronze:gold,x-2,cy+j*5,j%5?5:8);
      poly(z,gold,[x-4*d,cy,x-13*d,cy-4,x-13*d,cy+4]);
      for(let j=0;j<7;j++)rect(z,'#ffe9a184',center+d*(30+6*j),cy,3,1);
      for(let j=0;j<3;j++){
        const u=center+(12+j*3)*d;
        rect(z,lit,u,cy-7,1,15);
        if(j)rect(z,'#663c53',u,cy-5,1,11)
      }
      const y=cy+d*74;
      poly(z,gold,[center,y-d*7,center-4,y+4*d,center+4,y+4*d]);
    }
    return z.canvas
  }
  function lens(){
    const sky=panorama(),frame=mount(),clouds=sheet(800,91),r=randomSeed(6794);
    rect(clouds,vertical(clouds,10,69,[[0,'#ad789c00'],[.62,'#745279'],[1,'#34365e']]),0,0,800,91);
    for(let j=0;j<3;j++)for(let i=0;i<15;i++)bank(clouds,r,i*57,25+22*j+r(-6,6),47,
      ['#ffc99d','#ea9d92','#a07da3'][j],['#c3899f','#865c84','#51486f'][j]);
    return (z,b,t,still=false)=>{
      const x=round(b*spacing+92),left=center-x;
      rect(z,dark,0,0,303,193);z.drawImage(sky,left,0);
      for(let i=0;i<7;i++){
        const u=left+331+((t*9+i*14)%106),v=59+i%3*8+2*sin(t+i);
        line(z,deep,u-4,v+sin(t*3+i)*3,u,v+1);
        line(z,deep,u,v+1,u+5,v+sin(t*3+i)*3)
      }
      const lamp=left+92+spacing*signal;
      if(lamp<center+156){
        const pulse=still?.8:1-smooth(.04,.36,abs(abs(t%3-1)-.5));
        flightArt.landfall(z,lamp,139,.7,t,false);
        glow(z,lamp,96,37,'#ff8432',.21+.73*pulse);
        rect(z,lit,lamp-1,95,3,3);
        line(z,lit,lamp-2-7*pulse,96,lamp+2+7*pulse,96)
      }
      z.drawImage(clouds.canvas,left-44+round(9*sin(.25*t)),99);
      z.drawImage(frame,0,0);
      for(let i=0;i<5;i++){
        const selected=round(b)===i,x=32;
        rect(z,selected?sea:bronze,x-1,cy-14+7*i,3,3);
        rect(z,selected?sea:bronze,268,cy-14+7*i,3,3)
      }
    }
  }
  let session;
  function key(ev){
    if(!session?.live())return false;
    const dir={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1}[ev.code];
    if(!dir&&ev.code!=='KeyE')return false;
    ev.preventDefault();
    if(!ev.repeat)dir?session.pan(dir):session.mark();
    return true
  }
  function paint(dt){
    if(session?.live())session.draw(dt)
  }
  function show(run){
    const g=run.state,panel=$('panel'),overlay=$('overlay');
    const still=globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)');
    function node(tag,name,text){
      const el=document.createElement(tag);el.className=name;
      if(text)el.textContent=text;
      if(tag==='button')el.type='button';
      return el
    }
    const revisiting=g.campaign?.town&&g.campaign.flight!==2;
    let target=revisiting?signal:2,bearing=target,t=0;
    const glass=sheet(303,193),drawLens=lens();
    const head=node('div','panelTop'),title=node('h2','',g.campaign?.town?'Observatory telescope':'Pier spyglass'),close=node('button','dismiss','x');
    title.id='panelTitle';close.setAttribute('aria-label','Close spyglass');
    head.append(title,close);
    const stage=node('div','scopeStage'),description=node('div','scopeReadout');
    const rose=node('div','scopeRose'),west=node('button','scopeTurn','←'),east=node('button','scopeTurn','→');
    const dir=node('span',''),hint=node('p',''),mark=node('button','scopePlot',revisiting?'Lower telescope':'Chart the light');
    west.setAttribute('aria-label','Turn left');east.setAttribute('aria-label','Turn right');
    const note=node('p','scopeTip',revisiting?(g.realm.scouted&2?'Bellwake':'Light charted'):'Find the double flash');
    dir.setAttribute('aria-live','polite');hint.setAttribute('aria-live','polite');
    rose.append(west,dir,east);description.append(note,rose,hint,mark);
    glass.canvas.setAttribute('aria-hidden','true');
    stage.append(glass.canvas,description);
    overlay.dataset.screen='spyglass';overlay.dataset.shop='';
    overlay.setAttribute('aria-labelledby','panelTitle');
    panel.className='spyglass';panel.replaceChildren(head,stage);
    $('simple').hidden=true;overlay.hidden=panel.hidden=false;
    const live=()=>g.mode==='spyglass'&&panel.firstElementChild===head;
    function update(){
      dir.textContent=bearings[target][0];hint.textContent=bearings[target][1];
      west.disabled=target===0;east.disabled=target===signal;
      mark.disabled=!revisiting&&target!==signal
    }
    function pan(step){
      if(!live())return;
      const dest=clamp(target+step,0,signal);
      if(dest===target)return;
      target=dest;update();audioEngine.play('click');
      (target===signal?mark:step<0&&target?west:east).focus({preventScroll:true})
    }
    function chart(){
      if(!live())return;
      if(revisiting){session=null;run.close();return}
      if(target===signal&&run.chartLight(target))session=null
    }
    close.onclick=()=>{if(live()){session=null;run.close()}};
    west.onclick=()=>pan(-1);east.onclick=()=>pan(1);mark.onclick=chart;
    let start=null;
    glass.canvas.onpointerdown=e=>{start=e.clientX;glass.canvas.setPointerCapture?.(e.pointerId)};
    glass.canvas.onpointercancel=()=>{start=null};
    glass.canvas.onpointerup=e=>{
      if(start==null)return;
      const dx=e.clientX-start;start=null;
      if(abs(dx)>12)pan(dx<0?1:-1);
      else{
        const box=glass.canvas.getBoundingClientRect();
        const x=(e.clientX-box.left)/box.width;
        if(target===signal&&abs(x-.5)<.16)chart();
        else pan(x<.5?-1:1)
      }
    };
    let dirty=true;
    session={live,pan,mark:chart,draw(dt){
      if(still.matches&&!dirty&&target===bearing)return;
      if(!live())return;
      if(!still.matches)t+=dt;
      bearing=still.matches||abs(target-bearing)<.005?target:lerp(bearing,target,1-Math.exp(-16*dt));
      drawLens(glass,bearing,still.matches?.5:t,still.matches);dirty=false
    }};
    update();paint(0);(revisiting?mark:east).focus({preventScroll:true})
  }
  return {signal,lens,show,key,paint}
})();
