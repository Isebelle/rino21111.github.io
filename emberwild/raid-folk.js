'use strict';
// The same encounter clock drives the pose, the warning light and the
// release. These island inhabitants share hit profiles with old residents,
// but carry their own silhouettes, dyes and death echoes.
const raidFolk=(()=>{
  const ink='#120d20',shade='#261833',warm='#fff4c2',gold='#f5b963',brass='#ad6136',
    plum='#462444',steel='#637594',silver='#a9cee1',pearl='#edf7e8',
    tide='#51e7cb',glass='#b1ffdd',peat='#28364b',kelp='#335e65',moss='#72b39b',
    bone='#ffdda6',clay='#bb7363',blood='#6e1738',rose='#d63959',raw='#fa8b72',eye='#ff994c';
  const hues=['#f99742','#25e6cb','#ef2d65','#ffbf35','#4ee3fd','#d374ff'];
  const sides=[-1,1],poses=new Map();
  const reduced=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  function segment(z,x,y,u,v,r,mid,light){
    line(z,ink,x-r-1,y-r-1,u-r-1,v-r-1,r*2+3);
    line(z,mid,x-r,y-r,u-r,v-r,r*2+1);
    if(light)line(z,light,x-r,y-r,u-r,v-r)
  }
  function jewel(z,x,y,r,col,trim){
    poly(z,ink,[x,y-r-2,x+r+1,y,x,y+r+2,x-r-1,y]);
    poly(z,col,[x,y-r,x+r,y,x,y+r+1,x-r,y]);
    line(z,trim,x-r+1,y,x,y-r);rect(z,warm,x,y-1,1,2)
  }
  function bell(z,x,y,r){
    oval(z,ink,x,y,r+1,r+2);oval(z,brass,x,y,r,r+1);
    rect(z,ink,x-r-2,y+r-2,2*r+5,4);
    rect(z,gold,x-r-1,y+r-2,2*r+3,2);
    rect(z,gold,x-1,y+r+1,3,2);
    line(z,warm,x+1,y-r+1,x+r-1,y-1);
    rect(z,brass,x-r+1,y,2*r-1,1);rect(z,warm,x,y+r-2,r)
  }
  function mantle(z,x,y,h,w,s,m,fill,edge){
    for(let i=0;i<5;i++){
      const u=x-4-i*(w/5)-(m?6:0)+s*2,v=Math.min(-2,y+h-i*(2+m*2)+sin(s*2+i)*2);
      poly(z,ink,[x-4,y-2,u-3,v-1,u+4,v+2,x+3,y+9]);
      poly(z,fill,[x-3,y-1,u-2,v-2,u+3,v,x+2,y+9]);
      line(z,edge,x-4,y,u-2,v-2);
      if(i%2===0)line(z,gold,u-2,v-4,u+2,v-2)
    }
  }
  function boots(z,x,y,s,k,m,scale){
    for(const d of sides){
      const u=round((m?d*k*6:4*d)*scale),v=round((m?Math.max(0,d*s*4):0)*scale);
      const a=x+d*2*scale,b=y+2,c=round(u*.5+scale*(2+v*.7)),h=round((y-v)*.5);
      const r=scale===1?1:3;
      segment(z,a,b,c,h,r,shade,steel);
      segment(z,c,h,u,-v-r-2,r,plum,d<0?brass:gold);
      rect(z,ink,u-r-1,-v-r-3,2*r+6,r+4);
      rect(z,d<0?steel:silver,u-r,-v-r-2,2*r+3,r+1);
      rect(z,pearl,u+r+1,-v-2,2)
    }
  }
  function helmet(z,x,y,hood){
    oval(z,ink,x,y,6,6);
    rect(z,'#9d554b',x-2,y,7,5);rect(z,'#eeaa69',x+1,y,4,3);
    rect(z,bone,x+4,y+2,2);rect(z,ink,x+3,y,1,2);
    oval(z,hood?'#8e323f':steel,x,y-3,5,3);
    line(z,hood?'#ffa55d':silver,x-3,y-5,x+3,y-5,2);
    if(!hood){
      rect(z,ink,x-7,y-2,15,2);rect(z,silver,x-6,y-2,14);
      rect(z,steel,x-5,y,4,5);line(z,silver,x-5,y,x-4,y+4);
      rect(z,pearl,x+2,y-3,4)
    }else{
      rect(z,'#752538',x-5,y-4,4,9);rect(z,gold,x-3,y-2,9);
      rect(z,warm,x+1,y-3,3)
    }
  }
  function standard(z,x,y,w,h,k,col){
    const tail=round(x-w+2*k);
    poly(z,ink,[x+1,y-2,tail-2,y+2,tail+2,y+h*.4,tail-4,y+h+2,x+1,y+h-2]);
    poly(z,col,[x,y-1,tail,y+2,tail+4,y+h*.45,tail-2,y+h,x,y+h-3]);
    line(z,gold,x,y-1,tail,y+2);
    line(z,brass,x,y+h-4,tail-2,y+h);
    jewel(z,x-w*.42,y+h*.44,2,gold,warm)
  }
  function ward(z,x,y,r,col){
    poly(z,ink,[x-r-1,y-r,x,y-r-3,x+r+1,y-r,x+r,y+4,x,y+r+4,x-r,y+4]);
    poly(z,brass,[x-r,y-r+1,x,y-r-2,x+r,y-r+1,x+r-1,y+3,x,y+r+3,x-r+1,y+3]);
    poly(z,col,[x-r+2,y-r+2,x,y-r,x+r-2,y-r+2,x+r-2,y+2,x,y+r+1,x-r+2,y+2]);
    line(z,gold,x-r,y-r+1,x,y-r-2);line(z,warm,x,y-r-2,x+r,y-r+1);
    line(z,gold,x+r,y-r+1,x+r-1,y+3);
    jewel(z,x,y,Math.max(2,r/2),gold,warm)
  }
  // Bellwake's militiamen have exposed faces. The heralds and their
  // marshal wear the same little brass bell stitched on blue cloth.
  function bellwake(z,species,q){
    const {s,k,m,a,l}=q,porter=species==='porter',banner=species==='miller',priest=species==='lockkeeper';
    // At contact the guard braces behind the shield. On defeat the grip
    // gives way, one knee touches down, then the visor tips to the ground.
    const reel=q.fall===1,knee=q.fall>=2,bow=q.fall===3;
    const x=round(m+4*l-2*a)+(bow?5:knee?2:0);
    const y=round((porter?-12:-14)+abs(k)*m+2*a-l)+(bow?7:knee?4:reel?1:0);
    const cloth=porter?'#912b37':priest?'#844143':'#243966',stripe=porter?'#d54932':priest?'#eb8f4a':'#4f86b5';
    if(banner){
      segment(z,x-6,y-5,x-10,y-25,0,brass);
      standard(z,x-10,y-24,16,13,k,q.role==='captain'?rose:cloth);
      if(q.role==='captain')jewel(z,x-10,y-26,2,q.dye,warm)
    }
    mantle(z,x-3,y-6,16,banner?13:8,s,m,cloth,stripe);
    if(!priest&&knee){
      segment(z,x-2,y,-5,-3,1,steel,silver);
      segment(z,-5,-3,-10,-3,1,steel,silver);
      segment(z,x+2,y,x+6,y-1,1,steel,silver);
      segment(z,x+6,y-1,x+5,-3,1,steel,silver);
      rect(z,ink,x+3,-3,8,4);rect(z,silver,x+4,-2,6,2)
    }else if(!priest)boots(z,x,y,s,k,m,1);
    else{
      poly(z,ink,[x-6,y-5,x+5,y-5,x+10,0,x-11,0]);
      poly(z,cloth,[x-5,y-5,x+4,y-5,x+8,-2,x-9,-2]);
      line(z,stripe,x+2,y-1,x+5,-3,2);rect(z,gold,x-8,-4,16)
    }
    const ax=x+10+round(7*l-3*a)-(reel?4:0),ay=y-5-round(8*a)+round(s)+(knee&&!priest?5:0);
    segment(z,x+3,y-6,ax,ay,1,steel,silver);
    if(q.call||q.role==='shield'&&q.mode){
      rect(z,gold,ax-1,ay-1,3,3)
    }else if(priest){
      segment(z,ax,ay+10,ax+2,ay-13,0,brass,gold);
      if(!knee){bell(z,ax+2,ay-13,4);speck(z,ax+2,ay-19,1,warm)}
    }else if(!porter){
      const u=ax+round(15+10*l-10*a),v=knee?-2:ay-round(9+9*a-9*l)+(reel?7:0);
      line(z,ink,ax-1,ay-1,u,v,3);line(z,silver,ax,ay,u,v);
      line(z,pearl,ax,ay-1,u,v-1);line(z,brass,ax-3,ay-4,ax+2,ay+2,2)
    }else{
      segment(z,ax-3,ay+3,ax+6,ay-8,0,brass);
      rect(z,ink,ax+4,ay-12,6,7);rect(z,silver,ax+5,ay-11,4,5);rect(z,warm,ax+8,ay-11,1,5)
    }
    rect(z,ink,x-6,y-10,12,16);rect(z,cloth,x-5,y-9,10,13);
    rect(z,stripe,x+1,y-9,4,13);rect(z,gold,x-5,y,10,2);
    rect(z,banner?gold:silver,x-4,y-9,8,5);
    helmet(z,x+1+(bow?4:0),y-12+(bow?3:0),porter||priest);
    if(banner){
      poly(z,ink,[x-5,y-19,x-10,y-23,x+3,y-25,x+4,y-18]);
      poly(z,'#c84a3d',[x-4,y-20,x-9,y-23,x+3,y-24,x+4,y-18]);
      line(z,'#ff9160',x-8,y-23,x+2,y-24);
      line(z,pearl,x+1,y-22,x+1,y-15,2);
      rect(z,steel,x+2,y-10,5,4);
      for(let j=3;j<8;j+=2)rect(z,ink,x+j,y-9,1,3)
    }
    if(priest){
      mantle(z,x-5,y-6,15,6,-k,m,'#963f3a','#eb8854');
      line(z,brass,x-6,y-6,x+2,y+1,2);jewel(z,x+2,y,2,gold,warm);
      bell(z,x+1,y+3,2)
    }else{
      const u=x-3+round(l*8-a*2)+(reel?5:knee?-7:0),v=y+round(m*k*.8-2*a)-(reel?6:knee?-4:0);
      segment(z,x-4,y-6,u,v,1,steel,silver);
      if(!knee&&q.role!=='shield'){
        ward(z,u,v,porter?5:7,cloth);
        if(banner)bell(z,u,v,3)
      }
    }
    if(q.role)uniform(z,q,x,y-5,x+6,y-10,y-17)
  }
  // Local coordinates along an edge keep its glint and facets on the
  // pixel grid, including the suspended blades surrounding the Regent.
  function edge(z,x,y,u,v,fire){
    const w=u-x,h=v-y,r=1/Math.hypot(w,h),c=w*r,s=h*r;
    const px=(f,d)=>x+w*f-s*d,py=(f,d)=>y+h*f+c*d;
    poly(z,ink,[px(0,4),py(0,4),px(.68,5),py(.68,5),u,v,px(.68,-5),py(.68,-5),px(0,-4),py(0,-4)]);
    for(const d of sides){
      poly(z,d<0?silver:steel,[x,y,px(0,d*3),py(0,d*3),px(.68,d*3),py(.68,d*3),px(.95,0),py(.95,0)]);
      line(z,d<0?pearl:gold,px(.08,3*d),py(.08,3*d),px(.66,3*d),py(.66,3*d));
      line(z,d<0?warm:brass,px(.68,3*d),py(.68,3*d),px(.97,0),py(.97,0))
    }
    line(z,fire,x-1,y-1,px(.68,0)-1,py(.68,0)-1,3);
    line(z,warm,x,y,px(.82,0),py(.82,0));
    segment(z,px(0,-7),py(0,-7),px(0,7),py(0,7),1,brass,gold);
    jewel(z,x,y,3,fire,warm)
  }
  function marshal(z,q,lights){
    const {s,k,m,a,l,open,rush}=q,x=round(2*m+5*l-4*a+6*open-4*rush),y=-26+round(m*2*abs(k)+a*4+7*open+4*rush);
    const blue='#294a7d',sky='#548bb5';
    const pole=x-19-round(9*l+6*open),top=y-57+round(7*open);
    segment(z,x-11,y-2,pole,top,0,brass,gold);
    standard(z,pole,top+3,27,25,k,blue);bell(z,pole-13,top+14,5);
    jewel(z,pole,top-2,3,gold,warm);
    for(let i=0;i<3;i++){
      const u=pole-7-i*8,v=top+30-round(2*i+3*sin(s+i));
      line(z,ink,u,top+21,u,v);
      jewel(z,u,v,2,brass,gold)
    }
    mantle(z,x-7,y-16,38,29,s,m,blue,sky);
    boots(z,x,y,s,k,m,1.8);
    const ax=x+17+round(13*l-2*a),ay=y-10-round(15*a)+round(2*s);
    segment(z,x+8,y-13,ax,ay,3,steel,silver);
    // The guard and the edge move together around Orra's wrist. The
    // channel in the middle fills with forge light as she raises her arm.
    const angle=-.74-.92*a+.67*l+1.39*open+1.49*rush;
    const u=ax+round(37*cos(angle)),v=ay+round(37*sin(angle));
    edge(z,ax,ay,u,v,open?steel:a>.5||l?'#ff7437':gold);
    if(!open)lights.push([u,v,13+14*a,'#ff6923',.24+.56*a]);
    poly(z,ink,[x-10,y-21,x+12,y-21,x+7,y-1,x+13,y+12,x-12,y+12,x-7,y-2]);
    poly(z,blue,[x-9,y-20,x+10,y-20,x+6,y-1,x+10,y+10,x-10,y+10,x-6,y-1]);
    for(let j=0;j<4;j++){
      const w=10-j,v=y-18+4*j;
      poly(z,steel,[x-w,v,x+w,v-2,x+w-1,v+2,x+3,v+6,x-w,v+3]);
      line(z,silver,x-w,v,x+3,v+3);line(z,pearl,x+3,v+3,x+w,v-1,2)
    }
    rect(z,brass,x-7,y-2,15,4);jewel(z,x+4,y,3,gold,warm);
    line(z,gold,x+7,y+2,x+10,y+10);
    const h=y-27+3*open;
    // The plume and hair trail the thrust and flutter independently.
    for(let i=0;i<4;i++){
      const f=h-21+i*2+round(4*sin(i+s)+9*open);
      line(z,'#98253e',x+1,h-10,x-18-i*2,f,3);
      line(z,'#ff7048',x+2,h-11,x-19-i*2,f);
      poly(z,'#8c3e32',[x-6,h,x-16-i*2,h+11+i+4*k,x,h+6])
    }
    oval(z,ink,x+1,h,10,11);oval(z,steel,x+1,h-1,9,9);
    oval(z,'#bb6345',x+5,h+3,5,6);rect(z,'#ffd089',x+5,h+1,6,6);
    rect(z,ink,x+7,h+2,3,2);rect(z,warm,x+9,h+2);
    rect(z,clay,x+9,h+6,2);
    line(z,silver,x-5,h-6,x+6,h-9,2);line(z,warm,x+5,h-9,x+10,h-5);
    line(z,gold,x-8,h,x+12,h-3,2);
    line(z,gold,x-6,h,x-4,h+7,2);
    jewel(z,x+3,h-2,3,'#ee4c32',gold);
    for(let i=0;i<3;i++){
      const a=x-3-i*3;
      poly(z,brass,[a,h-1,a-3,h-9-i*2,a+4,h-2]);
      line(z,gold,a-3,h-9-i*2,a,h-1)
    }
    oval(z,ink,x-7,y-15,8,6);oval(z,steel,x-7,y-16,7,4);
    line(z,pearl,x-12,y-18,x-6,y-20,2);
    const bx=x-7+round(l*9+a*10-13*open),by=y-3-round(a*6);
    ward(z,bx,by,14,blue);
    for(const d of sides){
      segment(z,bx+d*8,by-9,bx+d*8,by+5,1,steel,pearl);
      line(z,brass,bx+d*8,by+5,bx,by+13,2);
      line(z,warm,bx+d*8,by+6,bx,by+14)
    }
    if(!q.fall)bell(z,bx,by,6);
    if(!open){
      rect(z,a>.5?warm:'#f9843d',bx-1,by-4,3,6);
      lights.push([bx,by,24,'#ff8335',.33+.54*a])
    }
  }
  // In Mournfen the little houses have begun to walk. Pale green
  // reflections pulse through the openings in their moss-grown shells.
  function ivory(z,x,y,r,dead=true){
    oval(z,ink,x,y,r+1);oval(z,dead?moss:clay,x,y,r);
    oval(z,dead?'#d3d8af':bone,x,y-1,r-1,r-2);
    const w=round(r*.6);
    rect(z,ink,x-w-1,y,w*2+3,r+3);
    rect(z,dead?'#a5bd9f':clay,x-w,y,w*2+1,r+2);
    for(const d of sides){
      const u=x+d*round(r*.48);
      oval(z,ink,u,y,Math.max(1,r>>2),2);
      rect(z,dead?glass:eye,u,y)
    }
    rect(z,ink,x-1,y+2,2);
    line(z,shade,x-w+1,y+r-1,x+w-1,y+r-1);
    for(let i=-w+2;i<w;i+=2)rect(z,bone,x+i,y+r-2,1,3);
    line(z,warm,x-r+2,y-3,x,y-r+1)
  }
  function wing(z,x,y,d,s,w,dead){
    const col=dead?kelp:blood,edge=dead?moss:rose;
    const u=x+d*w,v=clamp(y+round(s*.6*w),-34,-14);
    for(let j=0;j<5;j++){
      const tx=u-d*j*3,ty=v-5+j*3+round(s*j);
      poly(z,ink,[x,y-3,tx+d*4,ty-4,tx,ty+4,x,y+8]);
      poly(z,col,[x,y-2,tx+d*2,ty-2,tx,ty+3,x,y+7]);
      line(z,edge,x,y,tx,ty-1);
      if(j%2===0)line(z,dead?glass:raw,tx,ty-1,tx-d*4,ty)
    }
  }
  function wraith(z,x,y,s,k,w,h,cold){
    const a=cold?peat:blood,b=cold?kelp:rose,c=cold?tide:raw;
    for(let i=0;i<7;i++){
      const u=x+round((i-3)*w/3),v=Math.min(-3,y+h-abs(i%3)*4+round(3*sin(s+i)));
      const drift=round(3*k-3+i%3);
      poly(z,ink,[u-5,y,u+4,y,u+drift,v+2]);
      poly(z,a,[u-4,y,u+3,y,u+drift,v]);
      line(z,b,u-2,y,u+drift,v-3);rect(z,c,u+drift,v,1,2)
    }
  }
  function mourn(z,species,q){
    const {s,k,m,a,l}=q,x=round(5*l-2*a),y=-13+round(2*m*abs(s)+a*3);
    if(species==='crab'){
      for(const d of sides)for(let i=0;i<3;i++){
        const u=x+d*(10+4*i),v=y+3+round(k*2),r=(i%2?1:-1)*s;
        segment(z,x,y+6,u,v,1,kelp,moss);
        segment(z,u,v,u+d*(2+round(m*s*3)),round(-2-Math.max(r*d,0)*4*m),0,moss,glass)
      }
      oval(z,ink,x,y,13,11);oval(z,kelp,x,y,12,10);
      oval(z,peat,x,y+3,10,5);
      for(const d of sides)rect(z,tide,x+3*d,y+1,3,2);
      const v=y-12;
      for(let j=-1;j<=1;j++){
        const u=x+j*7,h=v+abs(j)*4;
        rect(z,ink,u-3,h-3,7,13);rect(z,moss,u-2,h-2,5,10);
        rect(z,peat,u-1,h-1,3,8);rect(z,tide,u,h+1,1,3);
        poly(z,ink,[u-5,h-2,u,h-7,u+5,h-2]);line(z,glass,u,h-7,u+4,h-3)
      }
      line(z,moss,x-12,y-4,x+11,y-4,2);
      if(q.role)uniform(z,q,x,y-3,x+6,y+4,y-16);
      return
    }
    if(species==='owl'){
      for(const d of sides)wing(z,x,y-7,d,s-1.1*a,22,true);
      oval(z,ink,x,y-2,8,10);oval(z,kelp,x,y,7,7);
      for(const d of sides){
        rect(z,ink,x+d*5,y+3,2,6);rect(z,moss,x+d*5,y+8,4,1)
      }
      const u=x+2,v=y-12;
      for(const d of sides){
        poly(z,ink,[u+d*8,v+2,u+d*10,v-12,u,v-4]);
        oval(z,ink,u+d*4,v,6,7);oval(z,moss,u+d*4,v,5,6);
        oval(z,ink,u+d*4,v,4,4);oval(z,tide,u+d*4,v,2,3);
        rect(z,ink,u+d*4,v-1,1,4);rect(z,warm,u+d*4-1,v-2)
      }
      poly(z,gold,[u-2,v+1,u+3,v+1,u,v+5]);
      if(q.role)uniform(z,q,x,y-3,u+2,v+4,v-6);
      return
    }
    if(species==='ram'){
      for(const d of sides){
        const foot=round(8*d+m*k*d*3);
        segment(z,x+d*7,y+3,foot,-3-round(m*Math.max(0,d*s)*4),1,kelp,bone)
      }
      oval(z,ink,x,y-3,14,9);oval(z,peat,x,y-3,13,8);
      for(let j=0;j<5;j++){
        const u=x+j*4-11;
        line(z,moss,u,y-10,u+1,y-3,2);line(z,glass,u,y-9,u,y-5)
      }
      const u=x+10,v=y-9+round(6*a);
      ivory(z,u+3,v,7);oval(z,ink,u-4,v-3,9,9);
      for(let j=0;j<35;j++){
        const theta=-j*.204,r=8-j*.19,b=u-4+cos(theta)*r,h=v-3+sin(theta)*r;
        rect(z,kelp,b-1,h-1,3,3);rect(z,j%3?bone:gold,b,h-1,2,2)
      }
      if(q.role)uniform(z,q,x,y-5,u+6,v+3,v-10);
      return
    }
    const v=-27+round(3*s+4*a);
    if(species==='bell'){
      wraith(z,x,v+1,s,k,8,22,true);
      oval(z,ink,x,v,10,10);ivory(z,x+2,v+2,6);
      poly(z,ink,[x-12,v,x-7,v-9,x,v-15,x+8,v-10,x+11,v]);
      line(z,moss,x-9,v,x-4,v-9,2);line(z,glass,x-4,v-9,x,v-13);
      if(!q.call){
        const u=x+14+round(l*5),h=v-round(8*a);
        segment(z,x+4,v+8,u,h,1,peat,kelp);bell(z,u,h,5);
        rect(z,tide,u-1,h+8,2,3)
      }
    }else{
      for(const d of sides)for(let j=0;j<3;j++){
        const u=x+d*(9+4*j),b=v+12-j*7;
        line(z,peat,x,v,u,b,2);segment(z,u,b,u-3,b-7-k*5,0,moss,glass)
      }
      wraith(z,x,v+3,s,k,4,17,true);
      oval(z,ink,x,v,9,12);oval(z,kelp,x,v,8,11);oval(z,peat,x,v,7,10);
      jewel(z,x,v,6,tide,glass);speck(z,x,v,3,warm);
      rect(z,tide,x,v-17,1,5);speck(z,x,v-18,2,glass)
    }
    if(q.role)uniform(z,q,x,v+8,x+6,v+5,v-10)
  }
  function hollow(z,q,lights){
    const {s,k,a,l,open,phase,rush}=q,x=round(5*l-5*rush),y=-46+round(3*s-4*a+8*open);
    // The king has no body. Pilgrim hands occupy the joints of the
    // ruined reliquary. Its central window remains empty to the sky.
    for(const d of sides){
      const u=x+d*23;
      wraith(z,u,y+7,s*d,k,10,34,true);
      poly(z,ink,[u-13,y+17,u-d*7,y-16,u+d*8,y-24,u+12,y+17]);
      rect(z,peat,u-9,y-4,19,25);
      for(let j=0;j<3;j++){
        const h=y-8-j*7,px=u+d*j*4;
        poly(z,ink,[px-8,h+4,px+4*d,h-14,px+8,h+4]);
        poly(z,kelp,[px-6,h+3,px+4*d,h-11,px+6,h+3]);
        line(z,moss,px+4*d,h-11,px+6*d,h+3);
        rect(z,ink,px-2,h-5,5,10);rect(z,glass,px,h-4,1,6);
        rect(z,brass,px-6,h+2,12,2);rect(z,gold,px,h+2,6)
      }
      const hand=u+d*round(15+9*l+10*a-9*open),v=y+18+round(k*3*d-29*a+19*rush);
      segment(z,u,y,hand,v,3,peat,moss);
      oval(z,ink,hand,v,7,7);oval(z,moss,hand,v,6,5);
      for(let i=-2;i<=2;i++){
        const b=hand+i*3;
        segment(z,b,v-1,b+i,v-7+abs(i),0,moss,bone)
      }
      if(!open){
        const h=v-16-round(5*a),r=5+round(3*a);
        oval(z,ink,hand,h,r+1);oval(z,kelp,hand,h,r);
        oval(z,tide,hand,h,r-1);oval(z,'#c7fff7',hand+1,h-1,r-3);
        for(let j=0;j<6;j++){
          const theta=j*PI/3+phase*d;
          rect(z,glass,hand+cos(theta)*(r+3),h+sin(theta)*(r+2),2,2)
        }
        lights.push([hand,h,15+14*a,tide,.5+.32*a])
      }
      for(let j=0;j<5;j++){
        const h=y+j*5-3;
        segment(z,x+d*18,h,x+d*(10+abs(j-2)),h+3,1,kelp,glass)
      }
    }
    for(const d of sides){
      segment(z,x+d*20,y+22,x,y+28,2,peat,moss);
      segment(z,x+d*20,y-5,x,y-14,3,kelp,moss)
    }
    for(let j=0;j<34;j++){
      const theta=tau*j/34+phase,u=x+cos(theta)*(9+a),h=y+sin(theta)*15+9;
      rect(z,open?kelp:j%5?moss:glass,u,h,2,2)
    }
    if(!open){
      const r=3+round(3*a);
      jewel(z,x,y+9,r,tide,glass);
      lights.push([x,y+9,28,tide,.5+.38*a])
    }
    jewel(z,x,y+27,5,brass,gold);ivory(z,x,y-12,10);
    const v=y-23+round(2*k);
    for(let i=-2;i<=2;i++){
      const u=x+5*i,h=v-9-abs(i)*2;
      poly(z,ink,[u-4,v,u+i,h-3,u+4,v]);
      poly(z,brass,[u-3,v,u+i,h,u+3,v]);
      line(z,gold,u+i,h,u+2,v);speck(z,u+i,h,1,glass)
    }
    rect(z,ink,x-12,v-2,25,5);rect(z,gold,x-11,v-1,23,2);jewel(z,x,v,4,tide,glass);
    for(const d of sides){
      const b=x+d*5;
      rect(z,open?ink:tide,b-1,y-13,3,2);
      if(!open)for(let j=0;j<6;j++){
        const y1=y-10+j;
        rect(z,j%2?kelp:tide,b,y1)
      }
      for(let j=0;j<4;j++){
        const fall=(j/4+phase/tau)%1;
        rect(z,glass,x+d*(15+4*j),y+20+round(fall*16),1,2)
      }
    }
  }
  // Every voice in the Choir has its own mouth. The six stolen faces
  // round the matriarch open independently and sing together as she casts.
  function voice(z,x,y,r,mouth){
    oval(z,ink,x,y,r+1,r+2);oval(z,clay,x,y,r,r+1);
    oval(z,bone,x+1,y-1,r-1,r);
    const gap=round(r*.44);
    for(const d of sides){
      line(z,blood,x+d*gap,y-1,x+d*gap,y+2);
      rect(z,ink,x+d*gap-1,y-2,3,2);rect(z,warm,x+d*gap,y-1)
    }
    const h=round(mouth*(r-3));
    oval(z,blood,x,y+3,1+round(h/2),h+1);oval(z,ink,x,y+3,1+round(h/3),h);
    if(h>1)rect(z,raw,x-1,y+2+h,3);
    rect(z,clay,x,y,1,2);
    for(const d of sides)line(z,blood,x+d*gap,y-1,x+d*(gap+1),y+3);
    rect(z,warm,x-1,y-r+1,3)
  }
  function tendril(z,x,y,u,v,bend,r){
    let oldX=x,oldY=y;
    const steps=12;
    for(let i=1;i<=steps;i++){
      const t=i/steps,k=sin(PI*t),tx=round(lerp(x,u,t)+bend*k),ty=round(lerp(y,v,t)+bend*k*.56);
      const w=round(r*(1-t*.9));
      line(z,ink,oldX-w-1,oldY-w-1,tx-w-1,ty-w-1,w*2+3);
      line(z,blood,oldX-w,oldY-w,tx-w,ty-w,w*2+1);
      line(z,i%3?rose:raw,oldX,oldY-w,tx,ty-w);
      oldX=tx;oldY=ty
    }
  }
  function maw(z,x,y,w,h){
    oval(z,ink,x,y,w+2,h+2);oval(z,rose,x,y,w+1,h+1);
    oval(z,blood,x,y,w,h);oval(z,'#16081c',x,y,w-1,h-1);
    for(let i=0;i<8;i++){
      const v=y-h+3+i*(2*h-6)/7;
      for(const d of sides){
        const u=x+d*round(Math.sqrt(1-((v-y)/h)**2)*w);
        const edge=u-d*(2+i%3*1.5);
        poly(z,clay,[u,v-2,edge,v+2,u,v+2]);line(z,bone,u,v-1,edge,v+2)
      }
    }
    oval(z,rose,x+1,y+2,3,5);oval(z,eye,x+1,y+2,2,4);rect(z,ink,x+1,y-1,1,6);rect(z,warm,x,y,2)
  }
  function joined(z,species,q){
    const {s,k,a,m,l}=q,x=round(5*l-2*a);
    if(species==='glasswright'||species==='serpent'){
      const y=-25+round(3*s+3*a),pair=species==='serpent';
      wraith(z,x,y,s,k,7,20,false);
      for(const d of sides){
        const u=x+d*(pair?10:14),v=y-10+round(3*d*k);
        tendril(z,x,y+8,u,v,-6*d,3);
        if(pair)voice(z,u,v,6,clamp(.5+d*s*.5+a));
        else{
          jewel(z,u,v,5,'#bf59aa','#ffbbe9');
          line(z,clay,u,v+5,u-1,v+12)
        }
      }
      if(!pair)voice(z,x,y-4,7,clamp(.2+2*a));
      else maw(z,x,y,6,8);
      if(q.role)uniform(z,q,x,y+7,x+4,y-1,y-10);
      return
    }
    const husk=species==='scarab',wings=species==='drake',y=(husk?-10:-14)+round(m*abs(s)*2+3*a);
    if(wings)for(const d of sides)wing(z,x-2,y-5,d,s-1.1*a,19,false);
    else{
      tendril(z,x-4,y,x-22,y-7+round(6*k),-3,2);
      rect(z,raw,x-24,y-9+round(6*k),4,2)
    }
    for(const d of sides)for(let j=0;j<2;j++){
      const b=s*d*(j?-1:1);
      const hand=x+round(d*(12+j*4)+k*(j?-1:1)*m*5),v=-2-round(m*Math.max(0,b)*4);
      const u=x+d*(10+j*3);
      segment(z,x+d*5,y,u,y+3+j*2,1,blood,rose);
      segment(z,u,y+3+j*2,hand,v,0,clay,bone);
      for(let i=0;i<3;i++)rect(z,bone,hand+d*i,v-1+i%2,1,2)
    }
    oval(z,ink,x,y-3,12,8);oval(z,blood,x,y-4,11,6);
    const head=x+(husk?3:10)+round(l*3),v=y-(husk?10:4);
    for(let i=0;i<4;i++){
      const u=x-9+i*5;
      line(z,clay,u,y-8,u+2,y-1,2);rect(z,bone,u,y-9,2,2)
    }
    if(!husk){
      poly(z,ink,[head-6,v,head-6,v-13,head+9,v+4]);
      poly(z,rose,[head-5,v-2,head-5,v-10,head+2,v+1]);
      rect(z,blood,head-4,v-5,15,9);rect(z,ink,head,v+1,11,3);
      rect(z,eye,head+3,v-3,4,2);
      for(let j=0;j<3;j++)rect(z,bone,head+4+j*3,v+1,1,3);
      voice(z,x-5,y-11,5,clamp(abs(s)+a))
    }else voice(z,head,v,6,clamp(.3+a*2));
    if(q.role)uniform(z,q,x,y-4,head+(husk?4:9),v+(husk?4:2),y-(husk?15:16))
  }
  function many(z,q,lights){
    const {s,k,a,m,l,phase,open,rush}=q,x=round(7*l-3*a),y=-37+round(4*s+5*a+4*open);
    for(const d of sides){
      for(let j=0;j<4;j++){
        const u=x+d*(24+9*j+round(12*a))+round(4*sin(phase+j)),v=y-34+j*13+round(10*cos(phase+j)-15*a+13*open+8*rush);
        tendril(z,x+d*10,y,u,v,d*(j%2?8:-6),4);
        if(j%2){
          const col=open?blood:eye;
          oval(z,ink,u,v,6,5);oval(z,blood,u,v,5,4);
          oval(z,col,u,v,4,2+round(2*a));rect(z,ink,u,v-2,1,4);
          if(!open)rect(z,bone,u+d,v-1,1,2)
        }
        else jewel(z,u,v,3,rose,bone)
      }
      for(let j=0;j<3;j++){
        const step=d*(j%2?1:-1);
        const u=x+d*(22+j*10),h=-25-j*3+round(3*sin(j+phase));
        const v=u+round(m*step*8*k)-d*9,f=-6-round(m*Math.max(0,s*step)*7);
        segment(z,x+d*10,y+4,u,h,3,blood,rose);
        segment(z,u,h,v,f,2,clay,bone);
        segment(z,u-3*d,h+3,v+d*5,f,0,blood,rose);
        oval(z,ink,u,h,4);oval(z,blood,u,h,3);rect(z,eye,u,h,2);
        oval(z,blood,v,f,5,3);
        for(let i=-2;i<=2;i++)line(z,bone,v+2*i,f,v+3*i+d*4,f+5-abs(i))
      }
    }
    oval(z,ink,x,y,23,26);oval(z,blood,x,y,21,25);
    for(let j=0;j<9;j++){
      const h=y-20+5*j;
      for(const d of sides){
        const u=x+d*(19-Math.round(abs(j-4)*2));
        line(z,rose,x,h,u,h+4,3);line(z,raw,x,h,u,h+4);
        rect(z,bone,u,h+3,3)
      }
    }
    const jaws=round(8+5*a+3*l+2*abs(k)-4*open);
    maw(z,x,y+2,jaws,20);
    if(!open)lights.push([x,y+2,34,rose,.38+.45*a]);
    for(let i=0;i<7;i++){
      const angle=i*PI/5-PI*.1;
      const u=x+round((26+9*a)*cos(angle)+2*sin(i+phase)),v=y-round(26*sin(angle)+4*cos(i+phase)+7*a-4*open);
      tendril(z,x+round(21*cos(angle)),y-round(20*sin(angle)),u,v,2,3);
      oval(z,blood,u,v,9,9);
      if(!q.fall||i<2||i>5)voice(z,u,v,6,clamp(.5+.5*sin(i*3+phase)+a+.5*l))
    }
    for(const d of sides){
      const b=x+d*(jaws+2);
      for(let j=0;j<5;j++){
        const v=y-11+j*6;
        line(z,rose,b,v,b+d*6,v-4,2);
        line(z,raw,b,v,b+d*5,v-4);
        poly(z,clay,[b,v-3,b-d*6,v+3,b,v+3]);
        line(z,bone,b,v-2,b-d*6,v+3)
      }
      tendril(z,x+10*d,y+15,x+round(7*d+3*k),y+28,d*6,1)
    }
    const h=y-33-round(6*a),u=x+round(k*2);
    for(let j=-2;j<=2;j++){
      const b=u+j*4,v=h-12+abs(j)*2;
      poly(z,ink,[b-4,h+4,b+j,v-2,b+4,h+4]);
      poly(z,blood,[b-3,h+4,b+j,v,b+3,h+4]);
      line(z,raw,b+j,v,b+2,h+4);speck(z,b+j,v,1,eye)
    }
    voice(z,u,h,8,clamp(.2+1.7*a+l));
    line(z,brass,u-8,h-4,u+8,h-4,2);jewel(z,u,h-4,3,rose,warm)
  }
  // Vale conducts a suspended fan of gilt blades. The fan collapses
  // toward the floor when his concentration is broken.
  function vale(z,q,lights){
    const {s,k,phase,a,l,rush,open}=q,x=round(6*l-4*a),y=-53+round(s*2-4*a+9*open);
    const wine='#8e2435',red='#ce3c29',cream='#fff0c2',blue='#3f203d';
    const hy=y-9,r=22+round(2*a);
    oval(z,ink,x,hy,r+2);oval(z,gold,x,hy,r+1);
    oval(z,brass,x,hy,r);oval(z,wine,x,hy,r-2);oval(z,blue,x,hy,r-5);
    for(let i=0;i<24;i++){
      const angle=i*tau/24+phase/4,u=cos(angle),v=sin(angle);
      line(z,i%3?gold:warm,x+u*(r-3),hy+v*(r-3),x+u*r,hy+v*r)
    }
    if(!q.fall)for(const d of sides)for(let j=-1;j<=1;j++){
      const theta=phase+d*j,bob=round(2*sin(theta));
      const h=x+d*(26+round(a*6-4*abs(j)+5*open)),v=y+8+18*j+bob-open*(13+9*j);
      const angle=open?1.16+j*.17:j*(.87-.59*a)+.08*k+.28*rush;
      const u=h+d*round(30*cos(angle)),b=v+round(30*sin(angle));
      edge(z,h,v,u,b,open?brass:'#ff992a');
      if(!open){
        lights.push([u,b,16+8*a,gold,.31+.45*a]);
        if(a>.5)speck(z,u,b,2,warm)
      }
    }
    // A long ivory coronation cloak, with another layer of scarlet silk
    // caught in the rising heat.
    for(const d of sides){
      const b=x+d*(26+round(s*3*d+6*l+5*a)),v=-6-round(4+3*k*d+6*a);
      poly(z,ink,[x,y-6,x+d*18,y+2,b+d*6,v,x,-2]);
      poly(z,red,[x,y-5,x+d*16,y+3,b+d*4,v-1,x,-5]);
      poly(z,wine,[x,y,x+d*12,y+5,b,v-3,x,-5]);
      line(z,gold,x+d*16,y+3,b+d*4,v-2);
      for(let j=0;j<4;j++)line(z,brass,x+d*(12-j*2),y+10,b-d*(4+j*3),v-2);
      const hand=x+d*round(24+10*a+8*l),h=y+round(21-22*a+11*open+15*rush);
      segment(z,x+d*10,y+5,hand,h,3,wine,gold);
      jewel(z,hand,h,5,brass,cream);
      if(!open)jewel(z,hand,h-8,3,red,gold)
    }
    poly(z,ink,[x-12,y-5,x+12,y-5,x+8,y+23,x+16,-5,x,-1,x-14,-6,x-7,y+22]);
    for(const d of sides){
      poly(z,d<0?'#b87145':cream,[x,y+1,x+d*10,y,x+d*5,y+22,x+d*12,-7,x,-4]);
      line(z,gold,x+d*6,y+22,x+d*14,-6,2);
      for(let j=0;j<4;j++){
        const b=x+d*(18-j*3),v=y-7+j*6;
        poly(z,ink,[x,y+10,b+d*4,v,x+d*14,v+10,x,v+13]);
        poly(z,brass,[x,y+10,b+d*2,v+1,x+d*12,v+9,x,v+12]);
        line(z,warm,x,y+10,b+d*2,v+1)
      }
    }
    rect(z,brass,x-7,y+18,15,4);jewel(z,x,y+19,4,red,gold);
    // A thin sun mask, faceted to catch the light along one side.
    const h=y-4+3*open;
    poly(z,ink,[x-12,h-13,x+12,h-13,x+7,h+3,x,h+10,x-7,h+3]);
    poly(z,brass,[x-10,h-11,x+10,h-11,x+6,h+3,x,h+8,x-6,h+3]);
    poly(z,gold,[x,h-11,x+10,h-11,x+6,h+3,x,h+8]);
    for(let j=-2;j<=2;j++){
      const u=x+j*4,v=h-18-(j%2?0:5);
      poly(z,ink,[u-4,h-8,u+j*2,v-3,u+4,h-8]);
      poly(z,gold,[u-3,h-9,u+j*2,v,u+3,h-9]);
      line(z,warm,u+j*2,v,u+2,h-9)
    }
    for(const d of sides){
      line(z,ink,x+d,h-1,x+7*d,h-5,2);
      if(!open)line(z,warm,x+d,h-1,x+6*d,h-4)
    }
    jewel(z,x,h-8,4,wine,cream);
    lights.push([x,hy,41,gold,open?.18:.52+.26*a])
  }
  function lantern(z,x,y,lit,lights){
    rect(z,ink,x-6,y-9,13,18);rect(z,brass,x-5,y-7,11,14);
    rect(z,lit?'#fc813b':peat,x-4,y-6,9,12);
    if(lit){
      rect(z,gold,x-3,y-4,7,10);oval(z,warm,x,y+1,2,4);
      line(z,pearl,x,y,x+1,y-5);
      lights.push([x,y,26,'#ff8f2a',.86])
    }
    for(const d of sides){
      rect(z,ink,x-8,y+d*8-1,17,4);
      rect(z,gold,x-7,y+d*8,15);
      rect(z,brass,x-7,y+d*8+1,15)
    }
    jewel(z,x,y+13,2,gold,glass)
  }
  function ferryman(z,q,lights){
    const {s,k,a,l,rush,open}=q,x=round(5*l-4*a+5*open),y=-44+round(2*s-4*a+7*open);
    const indigo='#243353',cyan='#50bfcf',mist='#bdfff6',marine='#24738a';
    // The prow stays in the water while its pilot leans into the oar.
    const keel=-7+round(s),bow=keel-17-round(3*k);
    for(let j=0;j<3;j++){
      const r=round(2*sin(j+s*2));
      line(z,marine,-45+j*12,keel+j*2+1,49-j*8,keel+j*2+1);
      for(let i=0;i<6;i++)rect(z,glass,i*15-41+r,keel+j*2+1,3+j)
    }
    for(const d of sides){
      const u=d*43,h=bow+(d<0?7:0);
      poly(z,ink,[0,keel+4,d*28,keel+4,u+d*9,h-5,d*32,h+4,0,keel-8]);
      poly(z,indigo,[0,keel+2,d*27,keel+2,u+d*6,h-3,d*30,h+6,0,keel-6]);
      line(z,cyan,d*27,keel+1,u+d*6,h-3);
      line(z,gold,d*27,keel-6,u+d*6,h-4,2);
      jewel(z,u,h+2,3,tide,gold);
      for(let j=0;j<4;j++)rect(z,marine,j*7*d,keel-5,4,1);
      lights.push([u,h,18,tide,.5])
    }
    for(let j=0;j<4;j++){
      const u=x-28-j*6,v=y-2+j*5+round(sin(k+j)*4);
      poly(z,ink,[x,y+4,u-6,v-6,u+1,v+5,x,y+14]);
      poly(z,marine,[x,y+5,u-3,v-4,u+2,v+3,x,y+12]);
      line(z,cyan,x,y+6,u-3,v-4)
    }
    poly(z,ink,[x-9,y-5,x+11,y-5,23,keel-5,-25,keel-5]);
    poly(z,indigo,[x-8,y-3,x+8,y-3,19,keel-6,-22,keel-6]);
    for(let j=-3;j<=3;j++){
      line(z,j%2?marine:cyan,x+j*2,y+7,j*6+round(2*k),keel-6);
      rect(z,gold,j*6,keel-9,1,2)
    }
    rect(z,gold,-27,keel-6,55);jewel(z,0,keel-5,3,tide,mist);
    // The lantern stays plumb as the shaft pivots.
    const hx=x+round(23+12*l-4*a),hy=y+10-round(10*a-6*open);
    const tilt=round(14-5*a+8*l+10*rush),u=hx+tilt,v=hy-39+round(.3*tilt);
    segment(z,hx-tilt,keel-1,u,v,1,brass,cyan);
    const tip=u+10;
    segment(z,u+1,v,tip,v-2,1,marine,mist);
    line(z,gold,tip,v,tip,v+9);
    if(!q.fall)lantern(z,tip,v+15,!open,lights);
    segment(z,x+7,y+5,hx,hy,3,marine,cyan);ivory(z,hx,hy,4);
    segment(z,x-5,y+4,hx-9,hy+12,3,indigo,cyan);
    line(z,gold,x-3,y+9,hx-9,hy+14,2);
    const b=y-7+4*open;
    oval(z,ink,x,b,12,16);oval(z,peat,x,b,10,15);
    oval(z,ink,x+3,b,8,11);
    for(let j=-1;j<2;j++)line(z,marine,x+j*3,b+6,x+j*5,b+18+j*2);
    if(!open){
      for(const d of sides)rect(z,glass,x+d*3+3,b+2,2,3);
      lights.push([x+2,b-1,20,tide,.67])
    }
    poly(z,ink,[x-29,b-2,x-4,b-25,x+29,b-5,x+5,b+1]);
    poly(z,marine,[x-25,b-4,x-4,b-23,x+25,b-6,x+4,b-1]);
    poly(z,indigo,[x-23,b-4,x-4,b-23,x+4,b-1]);
    for(let j=-4;j<=4;j++)line(z,j%2?cyan:kelp,x-4,b-21,x+6*j,b-4-abs(j));
    line(z,gold,x-26,b-4,x+25,b-7);jewel(z,x-4,b-23,3,tide,mist)
  }
  function firstVoice(z,q,lights){
    const {s,k,phase,a,l,open,rush}=q,y=-45+round(3*s-4*a+7*open);
    const violet='#71317e',lilac='#bd6fcc',porcelain='#fff4ed',mauve='#b4789f',night='#311638';
    // Strings and organ pipes carry the choir. The four soloists rise
    // independently, then all open together on the downbeat.
    for(const d of sides){
      for(let j=0;j<4;j++){
        const u=(16+j*7)*d,b=y-12-j*6+round(3*k*d-7*a+10*open+9*rush);
        poly(z,ink,[5*d,y+31,u-5,b,u+4,b,13*d,y+32]);
        line(z,violet,9*d,y+30,u-1,b,3);
        line(z,lilac,10*d,y+18,u,b);
        rect(z,ink,u-5,b-1,11,8);
        rect(z,gold,u-4,b,9,2);rect(z,mauve,u-3,b+2,7,4);rect(z,ink,u-2,b+2,5,3)
      }
      for(let j=0;j<2;j++){
        const u=d*(29+18*j+round(7*a)),b=y-10+j*23+round(4*sin(phase+j*2+d)-12*a+7*open);
        for(let i=-1;i<=1;i++){
          const v=y+9+i*3;
          line(z,i===0?gold:lilac,0,v,u,b+3*i)
        }
        if(q.fall)continue;
        oval(z,ink,u,b,9,12);oval(z,violet,u,b,8,11);
        voice(z,u,b,7,open?0:clamp(.32+.21*sin(phase+j+d)+a+l));
        jewel(z,u,b-9,2,lilac,porcelain);
        if(!open)lights.push([u,b,16,lilac,.43+a*.22])
      }
    }
    for(let j=-3;j<=3;j++){
      const u=j*9+round(4*sin(phase+j)),v=-5-abs(j)*4+round(2*k);
      poly(z,ink,[j*4-7,y,j*4+7,y,u+6,v,u,v+4,u-6,v]);
      poly(z,j%2?violet:night,[j*4-4,y,j*4+4,y,u+4,v-1,u,v+2,u-4,v-1]);
      line(z,lilac,j*4,y+10,u,v-2);
      if(j%2===0)jewel(z,u,v-3,3,gold,mauve)
    }
    for(const d of sides){
      const u=d*round(25+6*a+10*l),b=y+round(18-(d<0?20:33)*a+8*open+16*rush);
      segment(z,d*7,y+3,d*17,y+18,3,violet,lilac);
      segment(z,d*17,y+18,u,b,2,mauve,porcelain);
      oval(z,ink,u,b,5);oval(z,porcelain,u,b,4);
      if(d>0){
        const tip=u+round(17-10*a+5*l),v=b-22+round(18*l+7*rush);
        segment(z,u,b,tip,v,0,porcelain);
        jewel(z,tip,v,3,lilac,porcelain);
        if(!open)lights.push([tip,v,18,'#e987ff',.84])
      }
      for(let i=0;i<3;i++){
        const u=d*(18-2*i),b=y-9+i*6;
        poly(z,ink,[0,y+3,u,b,10*d,y+17,0,y+21]);
        line(z,porcelain,0,y+11+i*3,u,b+2,2);
        line(z,lilac,0,y+12+i*3,u,b+4)
      }
    }
    jewel(z,0,y+14,7,violet,gold);
    const h=y-9+3*open;
    for(const d of sides){
      const u=d*14,b=h-23;
      poly(z,ink,[0,h-8,u+d*3,b-6,u,h+5,0,h+11]);
      poly(z,mauve,[0,h-7,u+d,b-3,u-2*d,h+4,0,h+9]);
      line(z,porcelain,u,b-2,9*d,h-5,2)
    }
    oval(z,ink,0,h,13,17);oval(z,mauve,0,h,11,15);
    oval(z,porcelain,1,h-2,10,14);
    for(const d of sides){
      const u=d*5;
      line(z,ink,u,h-1,9*d,h-5,2);
      line(z,blood,u,h,u+d,h+6);
      if(!open)rect(z,'#fe76ec',u,h-2,2,2)
    }
    const r=1+round(4*a+2*l);
    oval(z,violet,0,h+7,r+1,r+2);oval(z,ink,0,h+7,r,r+1);
    if(a>.6)speck(z,0,h+7,2,porcelain);
    jewel(z,0,h-10,5,violet,porcelain);
    if(!open)lights.push([0,h-10,24,lilac,.48+.33*a])
  }
  // A front guard presents the whole kite. When the line breaks it tips
  // down to the ground and the light goes out along its split rim.
  function guard(z,x,y,mode,dye,reach){
    if(mode==='broken'){
      segment(z,x-3,y,x+7,-5,1,steel,silver);
      poly(z,ink,[x+4,-8,x+10,-11,x+25,-5,x+22,0,x+6,-2]);
      poly(z,steel,[x+6,-7,x+10,-10,x+23,-5,x+21,-2,x+7,-3]);
      line(z,silver,x+9,-9,x+22,-5);
      line(z,ink,x+16,-9,x+13,-6,2);line(z,ink,x+13,-6,x+16,-2,2);
      return
    }
    const up=!!mode,u=x+(up?17+reach:8),v=up?-16:-11,r=up?9:6,h=up?13:8;
    segment(z,x+1,y,u,v,1,steel,silver);
    poly(z,ink,[u-r,v-h+2,u,v-h-2,u+r,v-h+2,u+r,v+5,u,v+h+2,u-r,v+5]);
    poly(z,up?tide:steel,[u-r+1,v-h+3,u,v-h,u+r-1,v-h+3,u+r-1,v+4,u,v+h,u-r+1,v+4]);
    poly(z,peat,[u-r+2,v-h+4,u,v-h+2,u+r-2,v-h+4,u+r-2,v+3,u,v+h-2,u-r+2,v+3]);
    poly(z,kelp,[u,v-h+2,u+r-2,v-h+4,u+r-2,v+3,u,v+h-2]);
    for(const d of sides){
      line(z,up?glass:moss,u,v+1,u+d*(r-3),v-3,2);
      line(z,up?pearl:silver,u,v-h,u+d*(r-1),v-h+3)
    }
    jewel(z,u,v-3,2,up?glass:dye,warm);
    if(up){
      rect(z,glass,u+r-1,v-h+3,2,h+2);
      if(mode==='dent'){
        line(z,ink,u+r-1,v-7,u+3,v-3,2);line(z,ink,u+3,v-3,u+6,v,2);
        line(z,ink,u+6,v,u,v+5,2);line(z,eye,u+6,v,u,v+5)
      }else speck(z,u+r-1,v-6,3,pearl)
    }
  }
  function horn(z,x,y,trim){
    poly(z,ink,[x,y-2,x+6,y-3,x+12,y-10,x+16,y+1,x+8,y+3,x,y+2]);
    poly(z,brass,[x+1,y-1,x+7,y-2,x+12,y-7,x+15,y,x+8,y+2,x+1,y+1]);
    line(z,gold,x,y-1,x+7,y-2,2);line(z,warm,x+6,y-2,x+11,y-6);
    line(z,ink,x+11,y-9,x+14,y,3);line(z,trim,x+11,y-8,x+14,y,2);
    line(z,warm,x+12,y-8,x+15,y)
  }
  // Each body supplies moving shoulder, mouth and crown anchors. Clothing
  // shares the sprite's hit mask and follows its recoil, even in a turn.
  function uniform(z,q,x,y,u,v,h){
    const {role,dye,mode,s,k}=q;
    const b=x-5,w=round(2*k);
    q.shoulder=[b,y];
    if(role==='shield'){
      guard(z,x,y,mode,dye,Math.max(0,u-x-8))
    }else if(role==='recruit'||role==='runner'){
      const run=role==='runner',tail=b-(run?22:13)-3*q.m;
      for(let i=0;i<=(run?1:0);i++){
        const a=tail+i*6,c=y+(i?6:-4)+w-(mode==='panic'?9:0);
        poly(z,ink,[b+4,y-2,a-3,c-4,a,c+1,a-3,c+4,b,y+3]);
        poly(z,run?rose:bone,[b+3,y-1,a,c-2,a+2,c,a,c+2,b,y+2]);
        line(z,run?raw:pearl,a,c-2,b,y-1)
      }
      line(z,ink,b-1,y-2,b+6,y,4);line(z,run?raw:warm,b,y-1,b+6,y+1,2);
      jewel(z,b,y,2,dye,run?gold:warm)
    }else if(role==='veteran'){
      const fast=mode==='fast',slow=mode==='slow';
      const a=x-(slow?5:fast?22:14),c=h-(slow?11:fast?1:6)+round(s);
      const edge=fast?eye:slow?'#54bdff':'#b386ed';
      poly(z,ink,[x+2,h+3,x,h-4,a-2,c-2,a+3,c+5,b,h+4]);
      poly(z,edge,[x,h+1,x-1,h-3,a,c,a+4,c+4,b,h+2]);
      line(z,pearl,a,c,x-2,h-3);line(z,gold,b,h+2,x+2,h+1,2);
      for(let j=0;j<2;j++)segment(z,b-4,y+j*4,b+1,y-3+j*4,0,j?dye:warm)
    }else if(role==='scout'||role==='captain'){
      const scout=role==='scout',trim=scout?tide:gold;
      if(scout){
        segment(z,b,y,b-5,h-1,0,brass,gold);
        poly(z,ink,[b-4,h-5,b-18,h-1+w,b-5,h+5]);
        poly(z,tide,[b-5,h-3,b-16,h-1+w,b-5,h+3]);
        line(z,glass,b-5,h-3,b-15,h-1+w)
      }else if(q.species!=='miller'){
        segment(z,b,y,b-6,h-5,0,brass,gold);
        standard(z,b-6,h-4,15,12,k,rose);
        jewel(z,b-6,h-6,2,dye,warm)
      }
      jewel(z,b,y,3,dye,trim);
      if(q.call){
        horn(z,u,v,trim);q.bell=[u+15,v-4]
      }else if(scout)horn(z,b-12,y+6,trim)
    }else if(role==='fanatic'){
      const hot=mode==='fury';
      for(let i=-1;i<=1;i++){
        const a=x-1+i*5,c=h+(i?1:0),tx=a-4+w,ty=c-(hot?12:7);
        poly(z,ink,[a-4,c+3,tx-2,ty-2,a+5,c+1]);
        poly(z,hot?eye:rose,[a-3,c+2,tx,ty,a+4,c]);
        line(z,hot?warm:raw,tx,ty,a+2,c)
      }
      jewel(z,b,y,3,dye,hot?warm:raw)
    }else if(role==='guardian'){
      for(const d of sides){
        const a=x+d*12,c=y+2+(d>0&&u-x>10?4:0);
        segment(z,b,y+4,a,c,0,steel,silver);
        poly(z,ink,[a-6,c-4,a+6,c-4,a+5,c+3,a,c+7,a-5,c+3]);
        poly(z,steel,[a-5,c-3,a+5,c-3,a+4,c+2,a,c+5,a-4,c+2]);
        for(let i=-1;i<=1;i++)segment(z,a+i*4,c-3,a+i*4,c-5,1,brass,gold);
        line(z,warm,a-5,c-2,a+5,c-2);line(z,pearl,a-3,c,a,c+3)
      }
      jewel(z,b,y+4,2,dye,warm)
    }else if(role==='ranged'){
      const a=b-10,c=y-12-round(4*q.a);
      segment(z,b,y+6,a,c,0,steel,silver);
      oval(z,ink,a,c,7);oval(z,'#b386ed',a,c,6);oval(z,shade,a,c,4);
      jewel(z,a,c,3,q.a?pearl:dye,'#eedaff');
      if(q.a)speck(z,a,c,3+4*q.a,pearl)
    }
  }
  function cues(z,e,art,t){
    const [x,y]=art.shoulder;
    if(art.bell){
      const [u,v]=art.bell,call=e.signal;
      const p=clamp(1-call.left/call.time),col=call.kind==='scout'?tide:gold;
      // The four ridges fill from the bell outwards on the actual call clock.
      glow(z,u,v,14+9*p,col,.4+.35*p);
      for(let i=0;i<4;i++){
        const a=u+5+4*i,h=3+2*i,n=round(clamp(4*p-i)*(2*h+1));
        for(let j=-h;j<=h;j++){
          const b=a-round(3*j*j/(h*h)),c=v-i+j;
          rect(z,ink,b-1,c,4);rect(z,j+h<n?col:peat,b,c,2);
          if(j+h<n)rect(z,warm,b,c)
        }
      }
    }else if(e.panic>0){
      for(let i=0;i<2;i++){
        const a=x-7-6*i,b=y-11+4*i+round(2*sin(7*t+i));
        line(z,ink,a-1,b-4,a+1,b,3);line(z,silver,a,b-3,a+2,b+1,2);rect(z,pearl,a,b-3)
      }
    }else if(e.fury>0){
      glow(z,x+3,y-9,19,rose,.48);
      for(let i=0;i<3;i++){
        const a=x-9+6*i,b=y-15-round(6*sin(6*t+i));
        line(z,eye,a,b,a+1,b+3);rect(z,warm,a+1,b+3)
      }
    }
    if(e.cover||e.rally>0){
      for(const d of sides)line(z,e.cover?glass:gold,x,y+7,x+d*4,y+4,2)
    }
  }
  const bosses=[marshal,hollow,many,vale,ferryman,firstVoice],foes=[bellwake,mourn,joined];
  // Only discrete changes belong in the cache key. Countdown values and
  // the ID of the guard providing cover are read by cues on the live frame.
  function uniformMode(role,e){
    if(role==='shield'){
      if(e.broken>0)return 'broken';
      if(e.blocking)return e.dent?'dent':'block'
    }
    if(role==='veteran')return e.adapt;
    if(role==='recruit'&&e.panic>0)return 'panic';
    if(role==='fanatic'&&e.fury>0)return 'fury'
  }
  function frame(e,index,phase){
    const step=floor(phase*16/tau)%16,m=+!!e.moving,
      wind=e.cast?1+round(4*clamp(1-e.cast.left/e.cast.time)):0,
      open=+(e.boss&&!e.dash&&!e.cast&&(e.exposed>0||e.stagger>.23)),
      release=e.cast||open?0:round(clamp(e.dash?1:e.attack||0)*4),
      rush=e.boss&&e.cast?.to!=null?wind/5:0;
    const fall=e.fall||+(index===0&&!e.boss&&e.reaction?.age<.1&&!e.dash&&!e.cast?.braced);
    const role=!e.boss&&!e.gone&&e.role,call=role&&e.signal?.kind;
    const dye=role&&hues[(e.site||index+1)-1],mode=uniformMode(role,e);
    const key=[index,e.species,step,m,wind,release,e.boss,e.regalia,open,rush,fall,role,dye,mode,call].join(':');
    const found=poses.get(key);
    if(found){
      // Retain active walk cycles when a crowd introduces attack frames.
      poses.delete(key);poses.set(key,found);
      return found
    }
    const w=e.boss?164:106,h=e.boss?108:60,z=sheet(w,h);
    z.translate(w/2,h-6);
    const angle=step*tau/16;
    const pose={phase:angle,s:sin(angle),k:cos(angle),m,a:wind/5,l:release/4,open,rush,fall,
      species:e.species,role,dye,mode,call};
    const lights=e.boss?[]:null;
    if(e.boss)(bosses[e.regalia?e.regalia-1:index]||bosses[index])(z,pose,lights);
    else foes[index](z,e.species,pose);
    const cached={art:z.canvas,x:-w/2,y:6-h,lights,shoulder:pose.shoulder,bell:pose.bell};
    if(poses.size>=168)poses.delete(poses.keys().next().value);
    poses.set(key,cached);return cached
  }
  function mask(p,color,edge){
    const key=(edge?'outline':'flash')+color;
    if(!p[key]){
      const z=sheet(p.art.width+2,p.art.height+2);
      if(edge){
        z.drawImage(p.art,0,1);z.drawImage(p.art,2,1);
        z.drawImage(p.art,1,0);z.drawImage(p.art,1,2)
      }else z.drawImage(p.art,1,1);
      z.globalCompositeOperation='source-in';rect(z,color,0,0,z.canvas.width,z.canvas.height);
      p[key]=z.canvas
    }
    return p[key]
  }
  const stampPose=(z,art,x,y)=>z.drawImage(art,x,y);
  function draw(z,x,y,t,e,opacity=1,rim=null,stamp,floorAt){
    stamp=stamp||stampPose;
    const index=e.raidIndex,phase=(e.phase??t*2.6)+(e.id||0)*1.73;
    const art=frame(e,index,phase),h=e.boss?40:e.kind==='wisp'?26:16;
    const exposed=e.boss&&e.exposed>0&&!e.gone;
    const lit=exposed?'#88ffda':hues[e.regalia?e.regalia-1:index];
    z.save();z.translate(round(x),round(y));
    if(e.facing<0)z.scale(-1,1);
    z.globalAlpha=opacity;
    if(!e.gone){
      if(floorAt&&!e.boss){
        // The body stays upright. The contact shadow follows both banks,
        // including the reflected local x-axis when the guard turns.
        const dir=e.facing<0?-1:1;
        for(let u=-12;u<=12;u++){
          const r=abs(u)<7?2:abs(u)<11?1:0;
          rect(z,'#0c081ab5',u,floorAt(x+u*dir)-y-1-r,1,r*2+1)
        }
      }else oval(z,'#0c081ab5',0,-1,e.boss?31:12,e.boss?4:2)
    }
    glow(z,0,-h,e.boss?64:28,lit,e.boss?.38:.18);
    // Paint light under the actor. Including soft gradients in the alpha
    // mask used to tint the air around a ruler when hit or winding up.
    if(art.lights)for(const light of art.lights)glow(z,...light);
    if(e.boss||e.kind==='wisp')for(let i=0;i<(e.boss?15:5);i++){
      const r=(t*.53+i*.393)%1;
      z.globalAlpha=opacity*.84*sin(r*PI);
      rect(z,i%2?lit:warm,sin(i*3.7+2*index)*h+4*cos(r*4),-r*(e.boss?80:34)-6,1,2)
    }
    if(rim){
      z.globalAlpha=opacity*(.5+.5*rim.power);
      stamp(z,mask(art,rim.color,true),art.x-1,art.y-1)
    }
    z.globalAlpha=opacity;stamp(z,art.art,art.x,art.y);
    if(art.shoulder)cues(z,e,art,reduced.matches?0:t);
    if(e.elite&&!e.gone){
      for(let i=-1;i<=1;i++)jewel(z,9*i,-46-2*(i===0)+round(2*sin(t*3+i)),2,lit,warm)
    }
    if(exposed){
      const b=-23+round(2*sin(t*6)),r=6+round(sin(t*4));
      glow(z,0,b,23,lit,.78);
      for(const d of sides){
        const a=d*(r+3);
        line(z,'#104547',a-1,b-6,a-1,b+5,3);
        line(z,lit,a,b-5,a,b+5)
      }
      jewel(z,0,b,r,'#145154',lit);
      jewel(z,0,b,r-3,lit,pearl)
    }else if(e.boss&&e.hp>0&&e.hp<=e.max*.5){
      glow(z,0,-h,40,lit,.34+.17*sin(t*6));
      for(let j=0;j<10;j++)rect(z,warm,sin(j*5+t)*34,-(t*36+j*11)%68,1,2+j%3)
    }
    if(e.flash>0&&!globalThis.gameAccess?.soft){
      z.globalAlpha=opacity*clamp(e.flash/.14)**2*.9;
      stamp(z,mask(art,'#ffefd4',false),art.x-1,art.y-1)
    }
    z.restore()
  }
  // Leave a small piece of the island's craft behind as the body fades.
  // The parting gestures share their shapes and dyes with the living pose.
  function parting(z,x,y,e,dir,p){
    const k=e.regalia?e.regalia-1:e.raidIndex,boss=e.boss,side=e.facing<0?-1:1;
    if(k===0){
      const priest=e.species==='lockkeeper',porter=e.species==='porter';
      const u=x+side*(boss?-14:priest?12:-3)+round(dir*(boss?31:23)*p);
      const q=clamp((p-.04)/.68),bounce=sin(PI*clamp((p-.72)/.28));
      const v=y-(boss?8:6)-round((boss?15:priest?23:9)*(1-q*q)+(boss?15:9)*sin(q*PI)+bounce*4);
      if(boss||priest)bell(z,u,v,boss?6:4);
      else if(q<.91){
        ward(z,u,v,porter?4:6,porter?'#912b37':'#243966');
        if(e.species==='miller')bell(z,u,v,3)
      }else{
        oval(z,ink,u,v+3,8,3);oval(z,gold,u,v+2,7,2);
        oval(z,porter?'#912b37':'#243966',u,v+1,5,1)
      }
      if(q>=.92)for(const d of sides)speck(z,u+d*(8+8*p),y-2-6*bounce,1,gold)
    }else if(k===1){
      // The drowned lights draw inward before streaming up through
      // the central window of the Hollow King's reliquary.
      for(let i=0;i<(boss?8:3);i++){
        const angle=i*2.4+p*4,d=cos(angle)*(boss?41:15)*(1-.94*sin(PI*p));
        const u=x+d+dir*p*7,v=y-(boss?29:19)-(boss?64:32)*p+sin(angle)*6;
        glow(z,u,v,11,tide,.56);line(z,kelp,u,v,u+2*sin(angle),v+6,2);
        jewel(z,u,v,i%2?2:3,tide,glass)
      }
    }else if(k===2||k===5){
      // Mother Many's masks drop free. The voices of the choir instead
      // travel upward, with one last length of string between each pair.
      for(let i=0;i<(boss?4:2);i++){
        const d=i%2?1:-1,a=i<2?1:.6;
        const u=x+dir*9*p+d*(k===5?(i<2?29:47)+9*p:(boss?24:6)*(1+p)*a);
        const v=k===5?y-(i<2?41:19)-47*p:y-(boss?55:17)+i*2+round((boss?42:9)*p*p-14*sin(p*PI));
        if(k===5)line(z,'#bd6fcc',u,v,u-d*7,v+13*(1-p));
        voice(z,u,v,boss?5:3,1-p)
      }
    }else if(k===3){
      for(const d of sides)for(let j=0;j<3;j++){
        const q=clamp((p-j*.095)*1.37),u=x+d*(23+8*j+round(q*9)),v=y-30-round((1-q*q)*(40-12*j));
        edge(z,u,v,u+d*round(16*(1-q)),v+25,gold);
        if(q===1)speck(z,u,v+24,3,warm)
      }
    }else if(k===4){
      const u=x+side*round(50-30*p),v=y-38-42*p;
      glow(z,u,v,23,tide,.58);lantern(z,u,v,false);
      for(let j=0;j<3;j++){
        const r=round(32+30*p-j*12);
        for(const d of sides)line(z,j?kelp:glass,x+d*(r-15),y-2-j*3,x+d*r,y-3-j*3)
      }
    }
  }
  return {draw,parting}
})();

