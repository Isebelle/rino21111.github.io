'use strict';
// All art is drawn on a shared pixel grid. One scene unit = one art pixel.
const floor=Math.floor, round=Math.round, abs=Math.abs, sin=Math.sin, cos=Math.cos, PI=Math.PI, tau=2*PI;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t;
function smooth(a,b,t){ t=clamp((t-a)/(b-a));return t*t*(3-2*t) }
function randomSeed(seed){
  let s=seed|0;
  return (a=0,b=1)=>{s^=s<<13;s^=s>>>17;s^=s<<5;return a+((s>>>0)/4294967296)*(b-a)}
}
function ink(a,b,t){
  let m=parseInt(a.slice(1),16),n=parseInt(b.slice(1),16);
  return 'rgb('+round(lerp(m>>16,n>>16,t))+','+round(lerp(m>>8&255,n>>8&255,t))+','+round(lerp(m&255,n&255,t))+')'
}
function sheet(w,h){
  const art=document.createElement('canvas');art.width=w;art.height=h;
  const ctx=art.getContext('2d');ctx.imageSmoothingEnabled=false;return ctx
}
// Lazy pixel atlas for a symmetric spinning sprite. Bake one repeating
// sector in small steps (roughly one pixel of motion around the rim).
// The caller supplies time as an angle, independent of the frame rate.
function rotatingSprite(radius,sectors,frames,paint){
  const cell=2*radius+1,cols=Math.ceil(Math.sqrt(frames)),step=tau/(frames*sectors);
  const ready=new Uint8Array(frames);
  let atlas;
  return (z,x,y,angle)=>{
    const index=(round(angle/step)%frames+frames)%frames;
    const u=index%cols*cell,v=floor(index/cols)*cell;
    if(!ready[index]){
      atlas??=sheet(cols*cell,Math.ceil(frames/cols)*cell);
      atlas.save();atlas.translate(u+radius,v+radius);
      paint(atlas,index*step);
      atlas.restore();ready[index]=1
    }
    z.drawImage(atlas.canvas,u,v,cell,cell,round(x)-radius,round(y)-radius,cell,cell)
  }
}
function rect(c,col,x,y,w=1,h=1){ c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h)) }
function line(c,col,x,y,u,v,w=1){
  x=round(x);y=round(y);u=round(u);v=round(v);
  let dx=abs(u-x),dy=abs(v-y),i=x<u?1:-1,j=y<v?1:-1,err=dx-dy;
  c.fillStyle=col;
  while(true){
    c.fillRect(x,y,w,w);
    if(x===u && y===v) break;
    let k=err*2;if(k>-dy){err-=dy;x+=i}if(k<dx){err+=dx;y+=j}
  }
}
function oval(c,col,x,y,rx,ry=rx){
  rx=Math.max(0,round(rx));ry=Math.max(0,round(ry));x=round(x);y=round(y);
  c.fillStyle=col;
  if(!ry){c.fillRect(x-rx,y,rx*2+1,1);return}
  for(let j=-ry;j<=ry;j++){
    let a=round(rx*Math.sqrt(1-j*j/((ry+.27)*(ry+.27))));
    c.fillRect(x-a,y+j,a*2+1,1)
  }
}
function poly(c,col,pts){
  let lo=1e4,hi=-1e4;
  for(let i=1;i<pts.length;i+=2){lo=Math.min(lo,pts[i]);hi=Math.max(hi,pts[i])}
  c.fillStyle=col;
  for(let y=Math.ceil(lo);y<=hi;y++){
    let xs=[];
    for(let i=0,j=pts.length-2;i<pts.length;j=i,i+=2){
      let a=pts[i+1],b=pts[j+1];
      if((a>y)!=(b>y)) xs.push(round(lerp(pts[i],pts[j],(y-a)/(b-a))))
    }
    xs.sort((a,b)=>a-b);
    for(let k=1;k<xs.length;k+=2)c.fillRect(xs[k-1],y,xs[k]-xs[k-1]+1,1)
  }
}
function vertical(c,y1,y2,stops){
  let g=c.createLinearGradient(0,y1,0,y2);
  stops.forEach(([p,color])=>g.addColorStop(p,color));return g
}
// A 192-pixel RGBA light takes 144 KiB. Keep recent palettes within a
// 13.5 MiB pixel budget even after visiting every region and gear menu.
const halos=new Map(),haloLimit=96;
function glow(c,x,y,r,color,alpha=1,h=r,mode='lighter'){
  if(alpha<=.002||r<1)return;
  let sprite=halos.get(color);
  if(!sprite){
    let z=sheet(192,192),g=z.createRadialGradient(96,96,0,96,96,96);
    for(let [t,a] of [[0,'ff'],[.09,'df'],[.24,'97'],[.45,'4b'],[.72,'18'],[1,'00']])g.addColorStop(t,color+a);
    rect(z,g,0,0,192,192);sprite=z.canvas;
    if(halos.size>=haloLimit)halos.delete(halos.keys().next().value);
    halos.set(color,sprite);
  }
  const al=c.globalAlpha,op=c.globalCompositeOperation;
  c.globalCompositeOperation=mode;c.globalAlpha=al*clamp(alpha);
  c.drawImage(sprite,round(x-r),round(y-h),round(r*2),round(h*2));
  c.globalAlpha=al;c.globalCompositeOperation=op
}
function speck(c,x,y,s,color='#fff9b8'){
  x=round(x);y=round(y);s=round(s);rect(c,color,x-s,y,2*s+1);rect(c,color,x,y-s,1,2*s+1)
}
function gradientNoise(r,n){
  const data=Array.from({length:n},()=>r(-1,1));
  return x=>{let i=floor(x),t=x-i;i=((i%n)+n)%n;return lerp(data[i],data[(i+1)%n],t*t*(3-2*t))}
}

