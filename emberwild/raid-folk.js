'use strict';
// The same encounter clock drives the pose, the warning light and the
// release. These island inhabitants share hit profiles with old residents,
// but carry their own silhouettes, dyes and death echoes.
const raidFolk=(()=>{
  const ink='#120d20',shade='#261833',warm='#fff4c2',gold='#f5b963',brass='#ad6136',
    plum='#462444',steel='#637594',silver='#a9cee1',pearl='#edf7e8',
    tide='#51e7cb',glass='#b1ffdd',peat='#28364b',kelp='#335e65',moss='#72b39b',
    bone='#ffdda6',clay='#bb7363',blood='#6e1738',rose='#d63959',raw='#fa8b72',eye='#ff994c';
  const hues=['#f99742','#25e6cb','#ef2d65'];
  const sides=[-1,1],poses=new Map();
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
    const x=round(m+4*l-2*a),y=round((porter?-12:-14)+abs(k)*m+2*a-l);
    const cloth=porter?'#912b37':priest?'#844143':'#243966',stripe=porter?'#d54932':priest?'#eb8f4a':'#4f86b5';
    if(banner){
      segment(z,x-6,y-5,x-10,y-25,0,brass);
      standard(z,x-10,y-24,16,13,k,cloth)
    }
    mantle(z,x-3,y-6,16,banner?13:8,s,m,cloth,stripe);
    if(!priest)boots(z,x,y,s,k,m,1);
    else{
      poly(z,ink,[x-6,y-5,x+5,y-5,x+10,0,x-11,0]);
      poly(z,cloth,[x-5,y-5,x+4,y-5,x+8,-2,x-9,-2]);
      line(z,stripe,x+2,y-1,x+5,-3,2);rect(z,gold,x-8,-4,16)
    }
    const ax=x+10+round(7*l-3*a),ay=y-5-round(8*a)+round(s);
    segment(z,x+3,y-6,ax,ay,1,steel,silver);
    if(priest){
      segment(z,ax,ay+10,ax+2,ay-13,0,brass,gold);
      bell(z,ax+2,ay-13,4);speck(z,ax+2,ay-19,1,warm)
    }else if(!porter){
      const u=ax+round(15+10*l-10*a),v=ay-round(9+9*a-9*l);
      line(z,ink,ax-1,ay-1,u,v,3);line(z,silver,ax,ay,u,v);
      line(z,pearl,ax,ay-1,u,v-1);line(z,brass,ax-3,ay-4,ax+2,ay+2,2)
    }else{
      segment(z,ax-3,ay+3,ax+6,ay-8,0,brass);
      rect(z,ink,ax+4,ay-12,6,7);rect(z,silver,ax+5,ay-11,4,5);rect(z,warm,ax+8,ay-11,1,5)
    }
    rect(z,ink,x-6,y-10,12,16);rect(z,cloth,x-5,y-9,10,13);
    rect(z,stripe,x+1,y-9,4,13);rect(z,gold,x-5,y,10,2);
    rect(z,banner?gold:silver,x-4,y-9,8,5);
    helmet(z,x+1,y-12,porter||priest);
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
      const u=x-3+round(l*8-a*2),v=y+round(m*k*.8-2*a);
      segment(z,x-4,y-6,u,v,1,steel,silver);
      ward(z,u,v,porter?5:7,cloth);
      if(banner)bell(z,u,v,3)
    }
  }
  function marshal(z,q){
    const {s,k,m,a,l}=q,x=round(2*m+7*l-4*a),y=-26+round(m*2*abs(k)+a*4);
    const blue='#294a7d',sky='#548bb5';
    segment(z,x-11,y-2,x-17,y-51,0,brass,gold);
    standard(z,x-17,y-48,28,24,k,blue);bell(z,x-30,y-37,5);
    jewel(z,x-17,y-52,3,gold,warm);
    mantle(z,x-7,y-16,38,29,s,m,blue,sky);
    boots(z,x,y,s,k,m,1.8);
    const ax=x+19+round(13*l-4*a),ay=y-9-round(15*a)+round(2*s);
    segment(z,x+8,y-13,ax,ay,3,steel,silver);
    const u=ax+round(23-18*a+8*l),v=ay-round(19-16*l+10*a);
    poly(z,ink,[ax-4,ay+1,u,v-4,u+3,v,ax+4,ay+4]);
    poly(z,silver,[ax-3,ay,u,v-2,ax+3,ay+3]);
    line(z,warm,ax-2,ay,u,v-3);line(z,'#76e3fc',ax+2,ay+1,u,v);
    segment(z,ax-5,ay-4,ax+5,ay+5,1,brass,gold);jewel(z,ax,ay,3,gold,warm);
    poly(z,ink,[x-10,y-21,x+12,y-21,x+7,y-1,x+13,y+12,x-12,y+12,x-7,y-2]);
    poly(z,blue,[x-9,y-20,x+10,y-20,x+6,y-1,x+10,y+10,x-10,y+10,x-6,y-1]);
    for(let j=0;j<4;j++){
      const w=10-j,v=y-18+4*j;
      poly(z,steel,[x-w,v,x+w,v-2,x+w-1,v+2,x+3,v+6,x-w,v+3]);
      line(z,silver,x-w,v,x+3,v+3);line(z,pearl,x+3,v+3,x+w,v-1,2)
    }
    rect(z,brass,x-7,y-2,15,4);jewel(z,x+4,y,3,gold,warm);
    line(z,gold,x+7,y+2,x+10,y+10);
    const h=y-27;
    // The plume and hair trail the thrust and flutter independently.
    for(let i=0;i<4;i++){
      const f=h-11+i*2+round(3*sin(i+s));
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
    const bx=x-7+round(l*9-a*3),by=y-3-round(a*4);
    ward(z,bx,by,12,blue);bell(z,bx,by,5);
    line(z,gold,bx-7,by-5,bx-7,by+5);line(z,gold,bx+7,by-5,bx+7,by+5)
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
      return
    }
    const v=-27+round(3*s+4*a);
    if(species==='bell'){
      wraith(z,x,v+1,s,k,8,22,true);
      oval(z,ink,x,v,10,10);ivory(z,x+2,v+2,6);
      poly(z,ink,[x-12,v,x-7,v-9,x,v-15,x+8,v-10,x+11,v]);
      line(z,moss,x-9,v,x-4,v-9,2);line(z,glass,x-4,v-9,x,v-13);
      const u=x+14+round(l*5),h=v-round(8*a);
      segment(z,x+4,v+8,u,h,1,peat,kelp);bell(z,u,h,5);
      rect(z,tide,u-1,h+8,2,3)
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
  }
  function hollow(z,q){
    const {s,k,a,l}=q,x=round(5*l),y=-46+round(3*s-4*a);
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
      const hand=u+d*round(13+7*l),v=y+20+round(k*3*d-26*a);
      segment(z,u,y,hand,v,3,peat,moss);
      oval(z,ink,hand,v,7,7);oval(z,moss,hand,v,6,5);
      for(let i=-2;i<=2;i++){
        const b=hand+i*3;
        segment(z,b,v-1,b+i,v-7+abs(i),0,moss,bone)
      }
      jewel(z,hand,v-14,4,tide,warm);
      for(let j=0;j<5;j++){
        const h=y+j*5-3;
        segment(z,x+d*18,h,x+d*(10+abs(j-2)),h+3,1,kelp,glass)
      }
    }
    for(const d of sides){
      segment(z,x+d*20,y+22,x,y+28,2,peat,moss);
      segment(z,x+d*20,y-5,x,y-14,3,kelp,moss)
    }
    for(let j=0;j<16;j++){
      const theta=tau*j/16+s*.52,u=x+cos(theta)*10,h=y+sin(theta)*15+9;
      rect(z,glass,u,h,2,2)
    }
    jewel(z,x,y+27,5,brass,gold);ivory(z,x,y-12,10);
    const v=y-23+round(2*k);
    for(let i=-2;i<=2;i++){
      const u=x+5*i,h=v-9-abs(i)*2;
      poly(z,ink,[u-4,v,u+i,h-3,u+4,v]);
      poly(z,brass,[u-3,v,u+i,h,u+3,v]);
      line(z,gold,u+i,h,u+2,v);speck(z,u+i,h,1,glass)
    }
    rect(z,ink,x-12,v-2,25,5);rect(z,gold,x-11,v-1,23,2);jewel(z,x,v,4,tide,glass)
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
    }else voice(z,head,v,6,clamp(.3+a*2))
  }
  function many(z,q){
    const {s,k,a,m,l,phase}=q,x=round(7*l-3*a),y=-37+round(4*s+5*a);
    for(const d of sides){
      for(let j=0;j<4;j++){
        const u=x+d*(21+9*j)+round(5*sin(phase+j)),v=y-34+j*13+round(12*cos(phase+j)-12*a);
        tendril(z,x+d*10,y,u,v,d*(j%2?8:-6),4);
        if(j%2)for(let i=-1;i<=1;i++)line(z,clay,u,v,u+d*(2+i*2),v-5+i);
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
    const open=round(8+3*a+2*l+2*abs(k));
    maw(z,x,y+2,open,20);
    for(let i=0;i<7;i++){
      const angle=i*PI/5-PI*.1;
      const u=x+round(26*cos(angle)+2*sin(i+phase)),v=y-round(26*sin(angle)+4*cos(i+phase)+6*a);
      tendril(z,x+round(21*cos(angle)),y-round(20*sin(angle)),u,v,2,3);
      oval(z,blood,u,v,9,9);
      voice(z,u,v,6,clamp(.5+.5*sin(i*3+phase)+a+.5*l))
    }
    for(const d of sides){
      const b=x+d*(open+2);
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
  const bosses=[marshal,hollow,many],foes=[bellwake,mourn,joined];
  // A sunburst, a pair of ferry lanterns, or a fan of watching eyes. Paint
  // behind the silhouette so the lord's pose and attack tell stay readable.
  function regalia(z,site,q,lights){
    const y=-42+round(2*q.s);
    if(site===4){
      lights.push([0,y,49,gold,.48]);
      for(let i=-4;i<=4;i++){
        const a=i*.39,r=i%2?34:40,x=round(sin(a)*r),v=y-round(cos(a)*r);
        poly(z,ink,[-8,y+4,x,v-3,8,y+4]);
        poly(z,brass,[-6,y+4,x,v,6,y+4]);line(z,gold,x,v,0,y,2);
        if(!(i%2))jewel(z,x,v,3,blood,warm)
      }
    }else if(site===5){
      for(const d of sides){
        const x=d*(38+round(q.s*3)),v=y-14+round(5*q.k*d);
        line(z,peat,0,y+21,x,v-5,3);line(z,moss,0,y+21,x,v-5);
        lights.push([x,v,21,tide,.78]);
        rect(z,ink,x-5,v-8,11,17);rect(z,glass,x-3,v-5,7,11);
        rect(z,tide,x-2,v-2,5,7);rect(z,warm,x-1,v-5,3,8);
        for(const i of [-7,6])rect(z,brass,x-6,v+i,13,2);
        jewel(z,x,v+12,2,tide,warm)
      }
    }else{
      for(let i=-2;i<=2;i++){
        const x=i*19,v=y-34+i*i*5+round(3*sin(q.phase+i));
        tendril(z,0,y+14,x,v,i*6,2);
        lights.push([x,v,17,rose,.54]);oval(z,ink,x,v,7,5);oval(z,raw,x,v,6,4);
        oval(z,warm,x,v,4,3);rect(z,blood,x-1,v-3,3,7);rect(z,pearl,x,v-2)
      }
    }
  }
  function frame(e,index,phase){
    const step=floor(phase*16/tau)%16,m=+!!e.moving,
      wind=e.cast?1+round(4*clamp(1-e.cast.left/e.cast.time)):0,
      release=e.cast?0:round(clamp(e.attack||0)*4);
    const key=[index,e.species,step,m,wind,release,e.boss,e.regalia].join(':');
    const found=poses.get(key);
    if(found){
      // Retain active walk cycles when a crowd introduces attack frames.
      poses.delete(key);poses.set(key,found);
      return found
    }
    const w=e.boss?164:106,h=e.boss?108:60,z=sheet(w,h);
    z.translate(w/2,h-6);
    const angle=step*tau/16;
    const pose={phase:angle,s:sin(angle),k:cos(angle),m,a:wind/5,l:release/4};
    const lights=e.regalia?[]:null;
    if(lights)regalia(z,e.regalia,pose,lights);
    if(e.boss)bosses[index](z,pose);
    else foes[index](z,e.species,pose);
    const cached={art:z.canvas,x:-w/2,y:6-h,lights};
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
  function draw(z,x,y,t,e,opacity=1,rim=null){
    const index=e.raidIndex,phase=(e.phase??t*2.6)+(e.id||0)*1.73;
    const art=frame(e,index,phase),h=e.boss?40:e.kind==='wisp'?26:16,lit=hues[index];
    z.save();z.translate(round(x),round(y));
    if(e.facing<0)z.scale(-1,1);
    z.globalAlpha=opacity;
    if(!e.gone)oval(z,'#0c081ab5',0,-1,e.boss?31:12,e.boss?4:2);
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
      z.drawImage(mask(art,rim.color,true),art.x-1,art.y-1)
    }
    z.globalAlpha=opacity;z.drawImage(art.art,art.x,art.y);
    if(e.elite&&!e.gone){
      for(let i=-1;i<=1;i++)jewel(z,9*i,-46-2*(i===0)+round(2*sin(t*3+i)),2,lit,warm)
    }
    if(e.boss&&e.hp>0&&e.hp<=e.max*.5){
      glow(z,0,-h,40,lit,.34+.17*sin(t*6));
      for(let j=0;j<10;j++)rect(z,warm,sin(j*5+t)*34,-(t*36+j*11)%68,1,2+j%3)
    }
    if(e.flash>0){
      z.globalAlpha=opacity*clamp(e.flash/.14)*.9;
      z.drawImage(mask(art,'#ffefd4',false),art.x-1,art.y-1)
    }
    z.restore()
  }
  return {draw}
})();

