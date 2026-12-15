'use strict';
// Inside the clock tower. Fixed parts are painted once in tower coordinates.
// The hoist ropes, pendulum and suspended platforms share the same world grid.
const belfryArt=(()=>{
  const calm=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  const sides=[-1,1],night='#0d1020',iron='#1b1c31',slate='#333247',pine='#183441',
    sea='#336063',wine='#642f3c',rust='#ac5238',brass='#e79045',gold='#ffd063',cream='#fff5b6';
  let tower;
  function arch(z,c,x,y,w,h){
    oval(z,c,x,y-h+w,w);rect(z,c,x-w,y-h+w,w*2+1,h-w)
  }
  function rivet(z,x,y){
    rect(z,night,x-2,y-2,5,5);rect(z,rust,x-1,y-1,3,3);
    rect(z,gold,x-1,y-1,2,2);rect(z,cream,x-1,y-1)
  }
  function girder(z,x,y,w){
    rect(z,night,x,y,w,11);rect(z,slate,x,y+1,w,6);
    rect(z,'#784245',x,y+1,w);rect(z,iron,x,y+4,w,4);
    for(let j=3;j<w-3;j+=13)rect(z,'#88504a',x+j,y+3,2,2)
  }
  function dial(z){
    const y=-97;
    for(const [r,c] of [[109,night],[105,'#6e3e44'],[102,iron],[96,'#bd7650'],[94,wine],[90,iron],[86,'#81484b'],[84,'#db835a'],[81,'#9b5660'],[68,'#c16a56'],[65,'#7a4659'],[62,'#51354d'],[48,'#392d45']]){
      oval(z,c,0,y,r)
    }
    for(let i=0;i<60;i++){
      const a=i*tau/60,c=cos(a),s=sin(a),b=i%5?77:69;
      line(z,i%5?'#e69766':'#ffcf77',c*b,y+s*b,c*80,y+s*80,i%5?1:2);
      if(i%5)continue;
      line(z,'#694050',c*14,y+s*14,c*64,y+s*64,2);
      oval(z,night,c*90,y+s*90,3);oval(z,'#bf7556',c*90,y+s*90,2);
      for(const d of sides)line(z,'#854c52',c*49,y+s*49,cos(a+d*.25)*63,y+sin(a+d*.25)*63)
    }
    for(const [a,r] of [[-2.31,45],[-.95,63]]){
      const c=cos(a),s=sin(a);
      line(z,iron,-c*12,y-s*12,c*r,y+s*r,4);
      line(z,'#bf7556',-c*12+1,y-s*12+1,c*r+1,y+s*r+1);
      oval(z,iron,c*r*.8,y+s*r*.8,4);oval(z,'#f6b960',c*r*.8,y+s*r*.8,2)
    }
    oval(z,night,0,y,13);oval(z,'#9b5245',0,y,10);oval(z,iron,0,y,7);rivet(z,0,y)
  }
  function backdrop(){
    const z=sheet(1280,800),rnd=randomSeed(4377);
    z.translate(640,420);
    rect(z,vertical(z,-290,218,[[0,'#6c3961'],[.15,'#f58c68'],[.26,'#ffce87'],
      [.39,'#e17960'],[.59,'#65405a'],[.76,'#2b5059'],[1,'#14333e']]),-640,-420,1280,800);
    // The illuminated harbour gives way to the dark inside of the mill below.
    oval(z,'#fff3c5',-150,-174,23);glow(z,-150,-174,84,'#ffa237',.54);
    for(let i=0;i<55;i++){
      const x=rnd(-250,250),y=rnd(-270,-106);
      rect(z,'#ffdd9c6f',x,y,rnd(5,53),1);rect(z,'#ffc78f70',x+6,y-2,rnd(4,27),2)
    }
    for(let j=0;j<3;j++){
      const c=['#b46463','#73445b','#3c324c'][j];
      for(let x=-250;x<250;){
        const w=floor(rnd(12,35)),y=round(-112+j*51+rnd(-17,27)),peak=round(rnd(6,39));
        rect(z,c,x,y,w,64);poly(z,c,[x-3,y,x+w/2,y-peak,x+w+3,y]);
        if(peak>30){
          line(z,c,x+w/2,y-peak,x+w/2,y-peak-14);
          poly(z,c,[x+w/2,y-peak-13,x+w/2+12,y-peak-10,x+w/2,y-peak-8])
        }
        for(let i=3;i<w-3;i+=6)if(rnd()>.3)rect(z,'#ffcd7666',x+i,y+4,2,5);
        x+=w
      }
    }
    // Thin mullions stay in silhouette even against the brightest sky.
    for(const d of sides){
      for(const x of [145,177]){
        rect(z,'#42273b',d*x,-268,3,450);
        for(let y=-208;y<175;y+=55)rect(z,'#42273b',d>0?96:-217,y,121,2)
      }
      for(let y=-272;y<175;y+=110){
        line(z,'#4b2e42',d*104,y,d*217,y+109,2);
        line(z,'#4b2e42',d*217,y,d*104,y+109,2)
      }
      rect(z,night,d>0?218:-640,-420,422,640);
      for(let y=-416;y<218;y+=13)for(let j=0;j<15;j++){
        const a=227+27*j+(y%2?8:0);
        rect(z,rnd()>.45?'#17182c':'#1c1b31',d>0?a:-a-26,y,26,12)
      }
      for(const u of [218,282,365,447]){
        const x=u*d;
        rect(z,night,x-11,-420,23,640);rect(z,pine,x-7,-420,15,640);
        rect(z,iron,x-4,-420,9,640);rect(z,sea,x-7*d,-420,1,640);
        for(let y=-362;y<218;y+=69)girder(z,x-13,y,27)
      }
      for(let y=-292;y<218;y+=130){
        line(z,night,218*d,y,400*d,y+116,15);
        line(z,slate,218*d,y+2,400*d,y+118,4);
        girder(z,d>0?222:-466,y+110,244)
      }
    }
    rect(z,iron,-110,-420,221,640);
    for(let i=0;i<230;i++){
      const x=floor(rnd(-105,89)),y=floor(rnd(-300,210));
      rect(z,i%3?'#202437':'#24283b',x,y,16,8)
    }
    for(const x of [-110,-79,79,110]){
      rect(z,night,x-5,-420,11,640);rect(z,slate,x-2,-420,5,640);
      rect(z,'#955051',x-2,-420,1,640);
      for(let y=-227;y<211;y+=64)girder(z,x-8,y,17)
    }
    for(const y of [-264,-217,11,101,185])girder(z,-223,y,446);
    rect(z,night,-220,-420,440,145);
    for(const d of sides){
      for(const [r,c] of [[55,night],[58,wine],[61,slate],[65,night]]){
        const x=d*164,y=-213;
        for(let i=-r;i<=r;i++){
          const top=y-round(Math.sqrt(r*r-i*i));
          rect(z,c,x+i,-277,1,Math.max(0,top+278))
        }
      }
    }
    dial(z);
    rect(z,vertical(z,8,218,[[0,'#10383e00'],[.55,'#12333da8'],[1,'#092737df']]),-221,8,443,210);
    for(const x of [-202,-122,-59,59,122,202]){
      rect(z,night,x-1,-318,3,530);
      for(let i=-310;i<211;i+=6)rect(z,'#784749',x-1,i,2,3)
    }
    rect(z,night,-640,218,1280,162);
    for(let y=233;y<370;y+=17)for(let i=-245;i<245;i+=37)
      rect(z,rnd()>.4?'#1d2333':'#162734',i+(y%2?18:0),y,35,16);
    girder(z,-222,218,445);rect(z,brass,-222,218,445,2);
    for(let x=-219;x<222;x+=19)rect(z,'#ffdfa1',x,218,17);
    return z.canvas
  }
  // Open spokes keep the wheel lighter than a traversable surface.
  function gear(r){
    return rotatingSprite(r+5,6,round(r*1.1),(z,a)=>{
      const rim=r-6;
      for(let i=0;i<24;i++){
        const u=a+i*tau/24,v=u+tau/24;
        const x=cos(u)*rim,y=sin(u)*rim,b=cos(v)*rim,k=sin(v)*rim;
        if(i%4===0){
          line(z,night,-3,-3,x-3,y-3,7);line(z,'#623747',-1,-1,x-1,y-1,4);
          line(z,'#855044',0,0,x,y)
        }
        rect(z,night,cos(u)*r-4,sin(u)*r-4,9,9);
        rect(z,'#754048',cos(u)*r-2,sin(u)*r-2,5,5);
        line(z,night,x-4,y-4,b-4,k-4,9);line(z,'#61384a',x-3,y-3,b-3,k-3,7);
        line(z,'#b3674d',x,y,b,k,2)
      }
      oval(z,night,0,0,15);oval(z,'#915148',0,0,12);
      oval(z,iron,0,0,10);oval(z,'#78464a',0,0,5);rivet(z,0,0)
    })
  }
  const large=gear(62),small=gear(39);
  function deck(z,x,y,w,tag,t){
    const a=x-floor(w/2),lift=tag==='lift',bridge=tag==='bridge';
    for(const d of sides){
      const u=x+d*(floor(w/2)-6);
      if(lift){
        rect(z,night,u-1,-296,3,y+296);
        for(let v=y-5;v>-290;v-=6)rect(z,'#976252',u-1,v,2,2);
        rect(z,night,u-4,y+6,9,7);rect(z,sea,u-3,y+7,7,4);rect(z,'#80ffdb',u-2,y+8,5)
      }else{
        poly(z,night,[u+4*d,y+4,u,y+18,u-19*d,y+4]);
        line(z,wine,u,y+14,u-11*d,y+5,2);line(z,brass,u,y+14,u-10*d,y+6);
        rect(z,'#339486',u-2*d,y+8,2,4)
      }
    }
    rect(z,night,a,y-1,w,10);rect(z,wine,a+2,y+2,w-4,5);
    for(let j=3;j<w-4;j+=11){
      const n=Math.min(10,w-3-j);
      rect(z,rust,a+j,y+2,n,2);rect(z,pine,a+j,y+5,n,2)
    }
    for(const u of [a+5,a+w-6]){
      rect(z,night,u-4,y,9,9);rect(z,brass,u-3,y+1,7,6);
      rect(z,rust,u-2,y+2,5,5);rivet(z,u,y+5)
    }
    rect(z,gold,a,y,w,2);rect(z,cream,a+1,y,w-2);
    for(let j=12;j<w-6;j+=11)rect(z,brass,a+j,y+1);
    if(bridge){
      for(const d of sides){
        const u=x+d*round(w*.29);
        poly(z,night,[u-5,y+8,u+6,y+8,u+4,y+23,u,y+19,u-4,y+23]);
        poly(z,'#a42747',[u-4,y+9,u+5,y+9,u+3,y+20,u,y+17,u-3,y+20]);
        rect(z,brass,u-3,y+10,7);rect(z,gold,u-1,y+12,2,3)
      }
    }else{
      for(const d of sides)line(z,lift?'#80ffdb':gold,x,y+3,x+4*d,y+6);
      if(lift)glow(z,x,y+4,19,'#2be6d7',.5+.1*sin(t*4),8)
    }
  }
  function door(z,x,y,t){
    for(const [r,c] of [[29,night],[27,rust],[26,brass],[25,wine],[23,iron],[21,night],[19,'#b63847'],[18,'#ed6744'],[16,'#ffab50']])
      arch(z,c,x,y,r,43+r);
    for(const d of sides){
      const u=x+d*24;
      rect(z,night,u-5,y-42,11,42);rect(z,slate,u-3,y-40,7,40);
      rect(z,brass,u-3,y-40,2,40);rect(z,wine,u+2,y-40,2,40);
      for(const v of [y-42,y-9]){
        rect(z,night,u-6,v,13,9);rect(z,rust,u-5,v+1,11,6);
        rect(z,gold,u-5,v+1,11);rivet(z,u,v+4)
      }
      for(let i=0;i<4;i++){
        const a=.28+i*.31;
        rivet(z,x+d*cos(a)*24,y-43-sin(a)*24)
      }
      for(let j=0;j<5;j++){
        const a=(t*.33+j*.21)%1;
        rect(z,cream,x+d*(7+j*2),y-3-37*a,1,2)
      }
    }
    // A three-point marshal's crown inset into the keystone.
    oval(z,night,x,y-46,15);oval(z,brass,x,y-46,13);oval(z,'#591f3d',x,y-46,11);
    poly(z,gold,[x-8,y-51,x-4,y-47,x,y-54,x+4,y-47,x+8,y-51,x+5,y-42,x-5,y-42]);
    rect(z,cream,x-5,y-41,11);rect(z,'#d74249',x-1,y-47,3,4);rect(z,cream,x,y-46);
    glow(z,x,y-12,35,'#ffb739',.72+.12*sin(t*3),32);
    glow(z,x,y-48,22,'#f34436',.34)
  }
  function chest(z,x,y,t){
    glow(z,x,y-8,26,'#ffae2f',.54+.1*sin(t*3));
    arch(z,night,x,y,12,18);
    rect(z,night,x-13,y-12,27,12);rect(z,wine,x-11,y-12,23,11);
    rect(z,brass,x-9,y-16,19,3);rect(z,rust,x-11,y-13,23,4);
    for(const d of sides){
      rect(z,gold,x+8*d-1,y-15,3,13);rect(z,rust,x+8*d-1,y-8,2,5)
    }
    rect(z,cream,x-11,y-10,23);rect(z,night,x-3,y-10,7,7);
    rect(z,gold,x-2,y-9,5,5);rect(z,night,x,y-8,1,3);
    speck(z,x+7,y-17,1+round(sin(t*4)),cream)
  }
  function draw(z,cam,w,time,g,sites=[]){
    const town=g.drop.raid.town,rise=round(town.foundry.rise||0),anchor=round(cam);
    const t=calm?.matches?0:time;
    z.save();
    tower??=backdrop();
    z.drawImage(tower,-640-anchor,-420);
    const visible=(x,y,r)=>abs(x-anchor)<w/2+r&&y+rise+r>-112&&y+rise-r<352;
    for(const [x,y,spin,paint] of [[-227,-168,1,large],[225,-21,-1,large],
      [-87,85,1,large],[10,60,-1.6,small],[74,143,1,large],[-225,168,-1,small],[222,-197,1,small]]){
      if(visible(x,y,70))paint(z,x-anchor,y,t*.18*spin)
    }
    const swing=round(sin(t*1.38)*24);
    line(z,night,-anchor,13,swing-anchor,134,4);line(z,'#9b5e4e',1-anchor,13,swing+1-anchor,134);
    oval(z,night,swing-anchor,137,15);oval(z,'#945048',swing-anchor,137,13);
    oval(z,wine,swing-anchor,137,10);oval(z,'#d58246',swing-anchor,137,5);
    for(const x of [-201,-121,121,201])for(let j=0;j<4;j++){
      const y=173-128*j+(x>0?-19:0),u=x-anchor;
      if(!visible(x,y,30))continue;
      rect(z,night,u-4,y-7,9,15);rect(z,rust,u-3,y-5,7,11);
      rect(z,gold,u-2,y-4,5,9);rect(z,cream,u-1,y-3,2,6);
      rect(z,brass,u-2,y-7,5);rect(z,brass,u-1,y+6,3);
      glow(z,u,y,29,'#ff6924',.48+.07*sin(t*4+x+j))
    }
    for(let i=0;i<65;i++){
      const x=round((i*143+10)%451-225+sin(t+i)*3),y=round(209-(i*121+t*(5+i%5))%460);
      if(visible(x,y,1))rect(z,i%3?'#ffc87299':'#98f2cb99',x-anchor,y,1+i%2,1)
    }
    for(const s of sites){
      if(!visible(s.x,218-s.y,82))continue;
      if(s.kind==='summit')door(z,s.x-anchor,218-s.y,t);
      if(s.kind==='coffer'&&!s.done)chest(z,s.x-anchor,218-s.y,t)
    }
    for(const [x,h,width,tag] of town.roads.spire.platforms){
      if(visible(x,218-h,width))deck(z,round(x-anchor),218-round(h),width,tag,t)
    }
    z.restore()
  }
  return {draw}
})();
