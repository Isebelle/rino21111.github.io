'use strict';
// A hill is a slice through the island. The old wharf and its anchors are
// still visible below the roots. Nothing is stretched to fit a given slope.
const hillArt=(()=>{
  // Basalt through weathered stone, then leaf shadow through bright edges.
  const places=[null,
    {stone:['#190f26','#342036','#553140','#804343','#b56646'],leaf:['#293239','#515635','#97a443','#ffd375'],
      path:'#bd7046',sun:'#ffca76',bed:'#396464',bud:'#ff603b'},
    {stone:['#0a1025','#13223a','#20324b','#2c4d61','#43717a'],leaf:['#103542','#1c5f66','#41a994','#98f5c5'],
      path:'#5f9991',sun:'#aff4cc',bed:'#28616f',bud:'#55ffe0'},
    {stone:['#180e32','#321d4c','#502e68','#76477e','#ae749c'],leaf:['#372351','#743988','#b963bd','#ffc9ce'],
      path:'#c989ad',sun:'#ffe5c8',bed:'#4b4781',bud:'#7fffd6'},
    {stone:['#211b32','#39344c','#57495d','#786878','#af9487'],leaf:['#492039','#8b303b','#db4d3a','#ffb25e'],
      path:'#d5aa85',sun:'#ffedbb',bed:'#5a7588',bud:'#ffdc6e'},
    {stone:['#22162c','#402337','#683b38','#925333','#c0763b'],leaf:['#314034','#5a7436','#acbf44','#ffef80'],
      path:'#d89346',sun:'#fff5a2',bed:'#4d7665',bud:'#fa6033'},
    {stone:['#0c0c25','#201840','#30265f','#453a78','#625596'],leaf:['#171c4b','#334585','#668ed0','#b9e5ff'],
      path:'#817abd',sun:'#c8c8ff',bed:'#3e478a',bud:'#ffce74'}
  ];
  const calm=globalThis.gameAccess?.motion||(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)'));
  const span=240,top=128,limit=12;
  let current,tiles;

  // An outcrop has a plane facing the sky and two sides in shadow. Vary
  // the angles, so a large weathered slab can sit beside narrow shards.
  function slab(z,p,r,x,y,w,h,light){
    const [ink,low,mid,high,edge]=p.stone;
    const a=x+round(r(.08,.26)*w),b=x+round(r(.64,.86)*w),c=x+w;
    const l=y+round(h*.31),k=y+round(h*.16),q=y+h,m=x+round(r(.37,.64)*w);
    poly(z,ink,[x-1,l,a,y-1,b,y-1,c,k,c-2,q-2,m,q+1,x+1,q-3]);
    poly(z,light?mid:low,[x,l,a,y,b,y,c-1,k,c-3,q-3,m,q,x+2,q-4]);
    poly(z,light?low:ink,[b,y,c-1,k,c-3,q-3,m,q,m+2,l]);
    poly(z,light?high:mid,[x,l,a,y,b,y,m+2,l]);
    rect(z,light?edge:high,a,y,r(2,Math.max(3,b-a)));
    if(h>8&&w>12){
      line(z,ink,m+3,k,m,l+1);
      line(z,low,m,l+1,m-2,l+4)
    }
  }
  function crystal(z,p,x,y,dx,h){
    const a=x+dx,l=y-h;
    poly(z,p.stone[1],[x-3,y,a-2,l+4,a,l-1,a+3,l+3,x+2,y]);
    poly(z,p.leaf[2],[x-2,y,a-1,l+4,a,l,a+2,l+3,x+1,y]);
    line(z,p.leaf[3],a,l,x-1,y-4);
    rect(z,p.sun,a,l,1,2)
  }
  function tuft(z,p,r,x,y,site){
    const [shade,low,mid,tip]=p.leaf;
    const tall=site===5,flower=r()<.27;
    for(let j=-5;j<=5;j+=2){
      const u=x+j,b=y-round(r(2,tall?13:8)),a=u+round(j*.45+r(-1,3));
      line(z,shade,u,y,a,b,2);
      line(z,j<1?low:mid,u,y,a,b);
      if(tall&&j%3){
        line(z,p.path,a,b,a+2,b-5,2);
        rect(z,tip,a,b-2,2);rect(z,tip,a+2,b-5,1,2)
      }else if(r()<.61)rect(z,tip,a,b,1,2)
    }
    if(!flower)return;
    const side=r()<.5?-1:1;
    for(let j=0;j<3;j++){
      const u=x+j*side*3,b=y-round(r(5,14));
      line(z,low,u,y,u+2,b);
      rect(z,mid,u,b+4,2,2);
      if(site===2||site===6){
        oval(z,shade,u+2,b,3,2);rect(z,p.bud,u,b,5);rect(z,p.sun,u+1,b-1,2)
      }else{
        rect(z,p.bud,u,b-1,4,2);rect(z,p.bud,u+1,b-2,2,4);rect(z,p.sun,u+1,b-1)
      }
    }
  }
  // Start cells beyond both tile edges. A rock spanning two tiles uses the
  // same seed and origin in both, independent of camera or paint order.
  function scatter(left,stride,site,kind,fn){
    const start=floor((left-36)/stride),stop=floor((left+span+36)/stride);
    for(let i=start;i<=stop;i++){
      const r=randomSeed(Math.imul(i+7319,317041)+Math.imul(site,93187)+kind*172813);
      fn(i*stride+floor(r(0,stride*.87)),r)
    }
  }
  function paint(land,left){
    const p=places[land.site],site=land.site;
    const [ink,low,mid,high,edge]=p.stone;
    const [deep,moss,blade,tip]=p.leaf;
    const at=x=>round(land.heights[x-land.west]||0);
    const pools=land.ponds.filter(a=>a.left<left+span+48&&a.right>left-48);
    const bed=(x,pad=0)=>pools.some(a=>x>=a.left-pad&&x<=a.right+pad);
    let occupied=false;
    for(let x=left-32;x<left+span+32&&!occupied;x++)occupied=at(x)>0;
    if(!occupied&&!pools.length)return null;
    const z=sheet(span,276-top);
    z.translate(-left,-top);
    // Offset continuous coloured layers by the slope, with broad shelves
    // below them. Their torn underside buries the level road's straight line.
    for(let x=left;x<left+span;x++){
      const h=at(x);
      if(!h&&!bed(x))continue;
      const y=217-h,n=bed(x)?1:smooth(0,11,h),u=floor(x/4);
      const seam=round(3*sin(x*.073)+2*cos(x*.19)+sin(u*3.7));
      const foot=225+round(n*(14+seam+3*sin(x*.28)+3*sin(x*.031)));
      const rise=round(h*.62),ledge=round(h*.34);
      rect(z,ink,x,y,1,foot-y);
      rect(z,low,x,y,1,foot-y-3-round(1.8*sin(u*.61)));
      rect(z,mid,x,y,1,10+rise+seam);
      rect(z,low,x,y,1,7+ledge+seam);
      rect(z,high,x,y,1,5+ledge+seam);
      if(h>10||bed(x)){
        const border=216+round(2*sin(x*.05)+sin(u*2.1)-h*.12);
        rect(z,low,x,border,1,foot-border-2);
        rect(z,ink,x,border+4,1,Math.max(1,foot-border-5))
      }
    }
    // Broken seams in the deepest layer. Chalk and clay split in sheets,
    // whereas the two crystalline islands have angular, vertical inclusions.
    scatter(left,24,site,6,(x,r)=>{
      const h=at(x);
      if(h<13&&!bed(x))return;
      const y=round(r(216,224))+Math.max(0,9-h),w=round(r(8,23)),d=round(r(5,13));
      const b=site===3||site===6?2:w-4;
      poly(z,low,[x,y,x+w,y-3,x+b,y+d,x-2,y+d+1]);
      poly(z,mid,[x,y,x+w,y-3,x+w-3,y+1,x-1,y+3]);
      rect(z,high,x+3,y,r(2,7));
      line(z,low,x+b+1,y+d,x+1,y+d+3);
      if(site===3||site===6)line(z,high,x+3,y+d-2,x+5,y+2)
    });
    // Hand-cut facets. Low loose rocks sit in front of slab roots. Higher
    // layers follow the actual crest, leaving a clean band for the path.
    for(let row=0;row<3;row++){
      scatter(left,[19,14,10][row],site,11+row,(x,r)=>{
        const h=at(x);
        if(h<[12,17,27][row]||r()<.1)return;
        const w=round(r(8,27-row*4)),v=round(r(4,Math.min(h*.55,16)));
        const y=round(217-h+h*[.87,.53,.26][row]+r(0,4));
        slab(z,p,r,x-round(w*.5),y,w,v,row===2||r()<.25)
      })
    }
    // Hanging roots and pockets of mineral colour in the shade.
    scatter(left,38,site,17,(x,r)=>{
      const h=at(x);
      if(h<9)return;
      const y=222-h,d=r()<.5?1:-1;
      let u=x;
      for(let j=0,stop=round(r(7,Math.min(33,h+5)));j<stop;j++){
        if(j%3===1)u+=round(r(-1,1)+d*.4);
        rect(z,ink,u,y+j,2);
        rect(z,j<9?moss:deep,u,y+j);
        if(j%4===2){
          const a=j%8===2?-1:1;
          rect(z,deep,u+a*2-1,y+j,3,3);
          rect(z,j<8?blade:moss,u+a*2-1,y+j,2,2)
        }
      }
      if(h>23)for(let i=0;i<4;i++){
        const a=x+round(r(-7,9)),b=y+round(r(.4,.9)*h);
        rect(z,low,a-1,b-1,5,3);rect(z,i?edge:p.path,a,b,r(1,4))
      }
    });
    scatter(left,49,site,19,(x,r)=>{
      const h=at(x);
      if(h<12||r()<.23)return;
      const root=round(r(220,230)),d=r()<.5?-1:1;
      let u=x;
      for(let j=0,stop=round(r(14,34));j<stop;j++){
        if(j%5===2)u+=round(r(-1,1)+.5*d);
        rect(z,ink,u,root+j,2);
        rect(z,j>13?deep:low,u,root+j);
        if(j%4===0){
          const a=j%8===4?-1:1;
          rect(z,deep,u+a*2-1,root+j,4,4);
          rect(z,moss,u+a*2-1,root+j,3,2);
          if(r()<.5)rect(z,blade,u+a*3,root+j)
        }
      }
    });
    // Crest outcrops sit behind the walking surface. Clusters of flowers
    // and ore are deliberately small enough to keep feet and warnings clear.
    scatter(left,106,site,22,(x,r)=>{
      const h=at(x);
      if(h<8||bed(x,12))return;
      const y=217-h;
      if(site===3||site===6){
        for(let i=-1;i<=1;i++)crystal(z,p,x+i*4,y+2,i*4,round(r(8,16))-abs(i)*4)
      }else{
        slab(z,p,r,x-8,y-round(r(6,11)),15,12,true);
        slab(z,p,r,x+4,y-4,10,7,false)
      }
    });
    scatter(left,18,site,23,(x,r)=>{
      const h=at(x);
      if(h<2||bed(x,9)||r()<.17)return;
      tuft(z,p,r,x,218-h,site)
    });
    // The bright lip belongs to the exact contact contour. Inside a pond
    // it becomes rounded, water-darkened gravel under the water layer.
    for(let x=left;x<left+span;x++){
      const h=at(x),wet=bed(x);
      if(!h&&!wet)continue;
      const y=217-h,j=floor(x/3);
      const overhang=round(1.5+1.2*sin(j*.42)+.8*cos(j*1.63));
      const bare=sin(j*.18)+cos(j*.51)>.72||h<3;
      rect(z,ink,x,y,1,6+overhang);
      rect(z,wet?low:bare?mid:deep,x,y,1,5+overhang);
      rect(z,wet?mid:bare?high:moss,x,y,1,3+overhang);
      rect(z,wet?p.bed:bare?p.path:blade,x,y,1,3);
      rect(z,wet?edge:bare?p.sun:tip,x,y);
      if((x*x+23*x+site)%7<2)rect(z,wet?low:bare?high:moss,x,y+2)
    }
    scatter(left,7,site,28,(x,r)=>{
      const h=at(x),y=217-h;
      if(bed(x)){
        const w=round(r(1,4)),b=y+round(r(1,5));
        oval(z,ink,x,b+1,w+1,2);oval(z,r()<.4?mid:p.bed,x,b,w,1);
        rect(z,r()<.75?edge:blade,x-1,b-1,2)
      }else if(h>3){
        rect(z,p.sun,x,y,round(r(1,4)));
        if(r()<.6)rect(z,blade,x,y+3,2,2)
      }
    });
    return z.canvas
  }
  function draw(c,cam,w,t,g){
    if(typeof terrain==='undefined')return;
    const land=terrain.profile(g);
    if(!land||!places[land.site])return;
    if(land!==current){current=land;tiles=new Map()}
    const center=round(cam),left=center-floor(w/2),end=Math.min(land.east+1,left+w);
    for(let x=floor(Math.max(left,land.west)/span)*span;x<end;x+=span){
      if(!tiles.has(x)){
        if(tiles.size>=limit)tiles.delete(tiles.keys().next().value);
        tiles.set(x,paint(land,x))
      }
      const tile=tiles.get(x);
      if(tile)c.drawImage(tile,x-center,top)
    }
    if(calm?.matches)t=0;
    if(g.drop?.raid?.drained||land.site===4)return;
    // A few small wing lights trace the banks, never a moving collision cue.
    const color=places[land.site].bud;
    for(let i=floor((left-16)/83);i*83<end+16;i++){
      const x=i*83+29,h=land.heights[x-land.west]||0;
      if(h<14)continue;
      const f=sin(t*1.7+i*29),a=round(x-center+7*cos(t+i)),y=round(201-h+5*f);
      glow(c,a,y,8,color,.23+.14*f);
      rect(c,color,a,y,1,1)
    }
  }
  return {draw}
})();
