'use strict';
// Three wooded ledges of Sanctuary. Parallax islands hang beyond the cut
// edge, where tree roots and the stream spill out into the cloud layer.
const woodlandArt=(()=>{
  const still=globalThis.gameAccess?.motion||(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)'));
  const night='#121529',wine='#39213a',fir='#173040',bark='#493045',oak='#88504a',
    sun='#ffdf84',ivory='#fffaca',turq='#63eed7',lime='#a7d470';
  const seasons=[
    {leaf:['#132033','#1b3d40','#246449','#4a9050','#acd957'],
     deep:['#121b31','#142934','#185046','#297759','#5caa5c'],
     sky:['#163141','#73b4ad','#cdfac3','#70c4c5','#3986a4','#71c0ca'],
     near:['#255964','#33776d','#6bccb389'],distant:['#549697','#70afa2','#a2e2bdc4'],
     mist:'#badfce',isles:'#417688',glint:'#b4ffe5',rays:sun},
    {leaf:['#302035','#793348','#b84f3d','#ec8d39','#ffe784'],
     deep:['#241d35','#492940','#80404c','#bc5341','#ec863d'],
     sky:['#584261','#ee976b','#fff3b8','#ffd296','#c77978','#f8b783'],
     near:['#854858','#ae605a','#ffbd6789'],distant:['#c17a69','#efa06e','#ffdb8cb5'],
     mist:'#ffe3aa',isles:'#8c515d',glint:'#ffcf83',rays:'#ffbd62'},
    {leaf:['#171332','#32205a','#583380','#9f5eae','#f6a7c8'],
     deep:['#120f2d','#211746','#412866','#675697','#b276be'],
     sky:['#110e31','#382959','#826eac','#ce92bb','#685391','#9485ce'],
     near:['#39316d','#51427d','#8565bf6a'],distant:['#5c528a','#79609e','#cba6d194'],
     mist:'#d5b7d8',isles:'#463768',glint:'#b89fff',rays:'#a9abff'}
  ];
  const leafCache=new Map(),signX=-22,poolLeft=-905,poolRight=-755;
  const scenes=[],edgeL=-1507,edgeR=9;
  let scene,season,shade,shadeDeep,view;
  const path=x=>218-round(woodland.at(clamp(x,-1500,0),view));

  // Chipped, scalloped clumps. Keep the leaf sprites small so they can
  // sit either in the crown of a tree or along a stone sill.
  function leaves(c,x,y,r,p=shade){
    const id=view.grove*10+floor(r(0,5))+5*Number(p===shadeDeep);
    let img=leafCache.get(id);
    if(!img){
      const z=sheet(68,44),a=randomSeed(38419+id*257);
      for(let i=0;i<13;i++){
        const dx=a(-22,22),u=34+dx,v=26-i*.95+abs(dx)*.15+a(-4,4);
        const w=round(a(6,13)),h=round(a(4,9)),tone=i<4?0:i<10?1:2;
        for(let j=-w;j<=w;j++){
          const b=h*Math.sqrt(1-(j/w)**2),top=v-b+a(-2,2);
          rect(z,p[tone],u+j,top,1,v-top+b+a(0,3));
          if(a()<.7)rect(z,p[tone+1],u+j,top,1,a(1,4));
          if(a()<.24)rect(z,p[tone+2],u+j,top-1,a(1,4),a(1,3))
        }
      }
      for(let i=0;i<55;i++){
        const u=a(5,63),v=a(8,35),tone=v<17?3:v<24?2:1;
        rect(z,p[tone],u,v,3,2);rect(z,p[tone+1],u+2,v-1,2)
      }
      img=z.canvas;leafCache.set(id,img)
    }
    c.drawImage(img,round(x)-34,round(y)-22)
  }
  function ivy(c,r,x,y,len,p=shade){
    const sway=r(0,6);
    for(let j=0;j<len;j+=2){
      const u=round(x+1.65*sin(j*.17+sway)),v=y+j;
      rect(c,p[0],u,v,2,3);rect(c,p[2],u+1,v,1,2);
      if(r()<.4){
        const dir=r()<.5?1:-1;
        rect(c,p[1],u+(dir===-1?-4:1),v+1,5,3);rect(c,p[3],u+dir*3,v,3,2);
        rect(c,p[4],u+dir*3+1,v);rect(c,p[2],u+dir*3,v+3,2,2)
      }
    }
  }
  function rope(c,r,x,y,u,v,dip,p){
    for(let j=x;j<u;j++){
      const f=(j-x)/(u-x),a=round(lerp(y,v,f)+dip*4*f*(1-f));
      rect(c,p[0],j,a,1,3);rect(c,p[2],j,a,1,1);
      if(r()<.05)ivy(c,r,j,a,r(7,30),p)
    }
  }
  // Mist settles between slim trunks, creating light gaps under the crown.
  function coppice(z,r,left,right,near){
    const [col,light,haze]=near?season.near:season.distant;
    for(let x=left-50;x<right+64;x+=r(near?29:14,near?82:44)){
      if(view.grove===2&&abs(x+1250*(near?.62:.26))<(near?137:118))continue;
      const dx=r(-48,48),w=r(near?5:2,near?15:7),base=209+r(-6,18);
      poly(z,col,[x-w,base,x+dx-w*.51,-110,x+dx+w*.51,-110,x+w,base]);
      line(z,light,x+w-2,base,x+dx+w*.51-1,-110,2);
      for(let i=0;i<6;i++){
        const h=r(-27,157),a=x+(base-h)*dx/(base+110),d=r()<.5?1:-1;
        const b=a+d*r(18,71),y=h-r(15,55);
        poly(z,col,[a-3,h+8,a+4,h+11,b,y,b+2,y-7]);
        line(z,col,lerp(a,b,.65),lerp(h,y,.65),b-d*16,y-11,2);
        for(let j=0;j<6;j++)oval(z,col,b+r(-19,19),y+r(-8,8),r(5,18),r(4,12));
        if(near&&i%2)rect(z,col,b,y,1,r(7,51))
      }
    }
    for(let x=left;x<right+15;x+=6)oval(z,col,x,209,r(18,58),r(16,53));
    const mist=vertical(z,51,214,[[0,season.glint+'00'],[.69,haze],[1,season.near[0]]]);
    rect(z,mist,left+49,48,right-left-98,184);
    for(let i=0;i<49;i++){
      z.globalAlpha=smooth(0,49,i);
      rect(z,mist,left+i,48,1,184);rect(z,mist,right-i-1,48,1,184)
    }
    z.globalAlpha=1
  }
  function moss(c,r,x,y,w,p=shade){
    for(let j=0;j<w;j+=2){
      const v=round(y+r(-2,1));
      rect(c,p[1],x+j,v,3,r(4,9));rect(c,p[2],x+j,v,3,r(2,5));
      if(r()<.65)rect(c,p[3],x+j,v-1,2,r(1,4));
      if(r()<.34)rect(c,p[4],x+j,v-2,r(1,4))
    }
  }
  function fungus(c,x,y,d,big){
    const w=big?7:4,h=big?9:5;
    rect(c,night,x-2,y-h,5,h+1);rect(c,'#985441',x-1,y-h,3,h);
    rect(c,'#ffb55a',x,y-h,1,h-1);
    oval(c,wine,x+d,y-h,w+1,w*.62+1);
    oval(c,'#a42639',x+d,y-h,w,w*.62);
    rect(c,'#ffd076',x+d-w+1,y-h+1,w*2-1,2);
    rect(c,'#e54736',x+d-w+1,y-h-2,w*2-1,3);
    rect(c,'#ff8e3b',x+d-w+3,y-h-3,2*w-5,2);
    rect(c,ivory,x-1,y-h-2,2,2);rect(c,sun,x+d+3,y-h-1);
    if(big)rect(c,ivory,x+2,y-h-4,2)
  }
  function trunk(c,r,x,y,radius){
    const ht=round(y+112),seed=r(0,tau),dx=r(-.18,.18);
    const stalk=j=>round(x+sin(j*.025+seed)*5+j*dx+sin(j*.044)*2);
    const width=j=>round(radius*(1.04-.27*j/ht+1.38*Math.exp(-j/18)));
    const colors=[
      [night,'#241f33','#30243a','#413044','#563846','#76504a'],
      [night,'#301d2c','#532b32','#753c39','#9a513e','#d47e4e'],
      [night,'#1e1732','#29203e','#342447','#4a3260','#705285']
    ][view.grove];
    for(const d of [-1,1]){
      for(let i=0;i<2;i++){
        const h=round(r(i?147:79,i?219:145)),a=stalk(h),b=a+d*r(38,64),u=a+d*r(84,130);
        poly(c,colors[1],[a,y-h+25,b,y-h+2,u,y-h-31,u,y-h-40,b,y-h-10,a,y-h-6]);
        line(c,colors[3],b,y-h-6,u,y-h-35,2);
        line(c,colors[4],a,y-h-5,b,y-h-9,2);
        line(c,colors[1],b,y-h-5,b+14*d,y-h-39,5);
        ivy(c,r,b,y-h-1,r(14,43));
        for(let j=0;j<=4;j++)leaves(c,lerp(b,u,j/4),y-h-j*7-24,r,i?shadeDeep:shade)
      }
      // The foot fans out into a root that catches the yellow light.
      for(let j=0;j<3;j++){
        const span=radius*r(1.3,3.5)+20,tip=x+d*span;
        poly(c,colors[1],[x,y-66,x+radius*d,y-45,tip,y-3,tip+d*6,y+8,x,y+8]);
        line(c,colors[3],x+d*radius,y-42,tip,y-2,4);
        line(c,colors[4],x+d*radius,y-42,tip,y-2);
        if(!j)leaves(c,tip,y-9,r,shadeDeep)
      }
    }
    for(let j=0;j<ht;j++){
      const u=stalk(j),v=y-j,w=width(j);
      rect(c,colors[1],u-w,v,w*2);
      for(let i=0;i<9;i++){
        const d=sin(i*16+j*.058+seed)+sin(j*.09+i*13)*1.7;
        const a=u+(i/4.5-.92)*w+d;
        const k=clamp(floor(i/3+1.73+sin(j*.04+i)*1.1),1,5);
        rect(c,colors[k],a,v,round(w*.18)+1);
        if(j%3===0)rect(c,colors[k-1],a,v,2,3)
      }
      rect(c,colors[2],u+w-1,v,2);
      if(sin(j*.113)>-.07)rect(c,colors[5],u+w-1,v,1)
    }
    for(let i=0;i<5;i++){
      const h=round(r(20,153)),d=i%2?1:-1;
      const u=stalk(h)+d*width(h)*.91,v=y-h;
      oval(c,night,u,v,8,3);oval(c,oak,u,v-2,7,2);
      moss(c,r,u-6,v-3,12);
      if(i<2)ivy(c,r,u,v,r(12,42))
    }
    leaves(c,x-17,y-5,r,shadeDeep);
    ivy(c,r,stalk(139)+radius*.68,y-142,r(41,108),shade)
  }
  function fern(z,r,x,y,n,colors=shade){
    for(let j=-2;j<=2;j++){
      const h=r(.64,1)*n,span=j*n*.43;
      for(let k=0;k<11;k++){
        const f=k*.1,u=x+span*f,v=y-h*f*(1.88-f*(.88+.104*j*j));
        rect(z,colors[1],u,v,2,3);
        const side=k%2?1:-1,l=side*Math.ceil(4*sin(f*PI));
        line(z,colors[j>0?3:2],u,v,u+l,v-2,2);
        rect(z,colors[j>=0?4:3],u+l,v-2,2)
      }
    }
  }
  function tile(c,x,y,w,h){
    rect(c,night,x,y,w,h);
    rect(c,'#384155',x+1,y+1,w-2,h-2);
    rect(c,'#57616b',x+1,y+1,w-3,2);
    rect(c,'#697c77',x+2,y+1,w*.54);
    rect(c,'#515568',x+3,y+3,2,h-6);
    rect(c,'#293045',x+1,y+h-3,w-2,2);
    rect(c,'#293045',x+w-3,y+h-5,2,2)
  }
  function gate(c,r){
    const x=signX,y=path(x);
    c.save();c.translate(x,y);
    for(const d of [-1,1]){
      const a=d*29;
      rect(c,night,a-6,-75,13,76);rect(c,bark,a-5,-75,10,70);
      rect(c,'#854545',a-4,-67,5,61);rect(c,'#b86c43',a-4,-67,1,61);
      for(let j=0;j<9;j++)rect(c,wine,a+r(-4,3),r(-63,-16),2,r(2,9));
      line(c,night,a-2,-42,a*0.36,-62,6);
      line(c,oak,a,-41,a*.36,-62,3);
      tile(c,a-8,-14,17,14);tile(c,a-10,-19,21,7);
      tile(c,a-9,-78,19,6);tile(c,a-6,-83,13,6);
      moss(c,r,a-6,-83,12);
      for(const h of [-58,-27]){
        rect(c,night,a-7,h,15,7);rect(c,oak,a-6,h+1,13,2);
        rect(c,sun,a-1,h+2,2,2)
      }
      line(c,night,d*36,-78,d*4,-91,6);
      line(c,bark,d*36,-77,d*4,-90,4);
      line(c,oak,d*36,-78,d*4,-91,2)
    }
    tile(c,-43,-70,87,11);moss(c,r,-44,-71,86);
    ivy(c,r,-35,-70,40);ivy(c,r,33,-68,31);ivy(c,r,19,-67,13);
    for(let i=0;i<5;i++){
      const x=-41+i*8;
      line(c,night,x,-79,x+7,-79-i*2,5);
      line(c,oak,x,-79,x+7,-79-i*2,2)
    }
    // A house on a weathered plank and an unambiguous exit direction.
    poly(c,night,[-18,-74,13,-74,24,-65,13,-55,-18,-55]);
    poly(c,'#80433a',[-16,-72,13,-72,21,-65,12,-57,-16,-57]);
    rect(c,'#b66f46',-16,-72,29);rect(c,night,-15,-63,24);
    rect(c,ivory,-10,-65,9,6);rect(c,oak,-7,-63,3,4);
    line(c,sun,-12,-66,-6,-71,2);line(c,sun,-6,-71,0,-66,2);
    line(c,sun,10,-69,15,-65,2);line(c,sun,15,-65,10,-61,2);rect(c,sun,4,-65,11,2);
    rect(c,night,-40,-64,2,14);
    rect(c,night,-45,-52,12,15);rect(c,'#da6037',-44,-51,10,12);
    rect(c,sun,-43,-50,8,10);rect(c,ivory,-42,-49,6,7);rect(c,wine,-40,-51,2,12);
    rect(c,night,-46,-53,14,3);rect(c,sun,-41,-37,4,2);
    c.restore();crossing(c,x+22,y,1,true)
  }
  // The entrance and exit bridges fade into the sky beyond a physical
  // anchor. A snapped span leaves two dangling planks on the near end.
  function crossing(c,x,y,dir,open){
    c.save();c.translate(x,y);c.scale(dir,1);
    const sag=j=>open?round(10*sin(j*.183)):j<5?j:6+(j-4)*9;
    for(let j=0;j<(open?25:7);j++){
      const u=j*8,h=sag(j);
      if(open)c.globalAlpha=1-smooth(7,25,j);
      const next=sag(j+1);
      line(c,night,u,h,u+7,next,6);line(c,bark,u,h,u+7,next,4);
      line(c,oak,u,h,u+7,next,2);rect(c,'#f0ab64',u,h,6);
      if(!(j%4)){
        rect(c,night,u,h-21,5,35);rect(c,oak,u+1,h-20,3,33);
        rect(c,'#d0844e',u+1,h-18,1,30);
        rect(c,night,u-1,h-20,7,5);rect(c,sun,u,h-19,5)
      }
      line(c,night,u,h-18,u+8,next-18,3);
      line(c,'#d18a57',u,h-18,u+8,next-18);
      line(c,night,u,h+9,u+8,next+9,2);
      if(!open&&j===6){
        line(c,night,u+8,next-17,u+11,next+16,2);
        line(c,oak,u+10,next+15,u+13,next+27,2)
      }
    }
    c.restore()
  }
  function westGate(c,x,y,id){
    const r=randomSeed(963+id);
    c.save();c.translate(x,y);
    doorway(c,0,0);
    if(!id){
      for(const d of [-1,1]){
        line(c,night,-3,-103,d*44-3,-68,9);
        line(c,oak,-2,-103,d*44-2,-68,4);
        line(c,'#e4984e',0,-104,d*44,-69);
        line(c,bark,-2,-92,d*32-2,-65,5)
      }
      line(c,night,-4,-110,-4,-68,8);line(c,oak,-3,-109,-3,-68,5);
      for(let i=-2;i<=2;i++)tile(c,i*16-8,-78,17,11);
      ivy(c,r,-35,-76,36);ivy(c,r,32,-76,23);moss(c,r,-38,-79,73);
      for(const [n,col] of [[12,night],[10,'#8f4b34'],[8,sun],[6,fir],[2,turq]])
        poly(c,col,[0,-90-n,n,-90,0,-90+n,-n,-90])
    }else{
      rect(c,night,-29,-97,7,35);rect(c,oak,-27,-95,3,30);
      for(const [n,col] of [[16,night],[14,oak],[11,bark],[9,night],[7,'#ce8040'],[3,sun]])oval(c,col,-26,-85,n);
      for(let j=0;j<3;j++){
        line(c,night,-42+j*3,-84,-19+j*3,-50,2);
        line(c,'#f7c46b',-42+j*3,-84,-19+j*3,-50)
      }
      rect(c,night,-21,-54,15,4);
      tile(c,-24,-51,21,8);line(c,night,-14,-43,-14,-38,2);
      line(c,night,-14,-38,-9,-42,2);
      moss(c,r,-4,-68,43);ivy(c,r,35,-66,18)
    }
    c.restore()
  }
  function westSigns(c,cam,t,g){
    const town=g.campaign.town,id=view.grove;
    if(!town||id>1)return;
    const open=id?town.bridge:town.chime,x=-1470-cam,y=path(-1470);
    const n=town.felled,ready=town.quest==='bridge'&&(id?!!(n&(n-1))&&town.sticks>=4:town.bells===7);
    crossing(c,-1500-cam,path(-1500),-1,open||id===0);
    c.save();c.translate(x,y);
    if(!id){
      if(open||town.quest==='bridge')for(let i=-1;i<=1;i++){
        const u=i*13,h=-44-abs(i)*6,d=round(sin(t*2.3+i)*2),bell=town.bells&(1<<(i+1));
        line(c,night,u,-56,u+d,h-5,2);
        if(!open){
          oval(c,night,u+d,h-3,4,4);oval(c,bell?sun:'#a17a58',u+d,h-3,3,3);
          rect(c,night,u+d-1,h-4,3,3);
          if(bell){glow(c,u+d,h-3,17,'#ffaa43',.58);speck(c,u+d,h-3,1,ivory)}
          continue
        }
        const a=u+d;
        oval(c,night,a,h,6);oval(c,'#c96825',a,h,5);oval(c,sun,a,h-1,4);
        rect(c,ivory,a-2,h-3,2,4);rect(c,night,a-7,h+2,14,4);rect(c,sun,a-6,h+3,12);
        rect(c,'#e28f37',a-2,h+5,4,3);
        line(c,turq,a,h+7,a+d*2,h+12);rect(c,'#178774',a+d*2-1,h+12,3,5);
        glow(c,a,h,23,'#ffe578',.3+.12*sin(t*3+i))
      }
      if(!open)for(const h of [-22,-15]){
        line(c,night,-26,h-3,24,h,4);line(c,oak,-26,h-2,24,h,2)
      }
    }else if(!open){
      for(let i=0;i<Number(!!n)+Number(ready);i++){
        const v=-7-i*8;
        rect(c,night,-8,v,32,8);rect(c,oak,-7,v+1,29,6);rect(c,sun,-6,v+1,27);
        oval(c,night,23,v+3,5);oval(c,'#efb568',23,v+3,4);oval(c,bark,23,v+3,2)
      }
    }
    if(id&&open&&town.quest==='kingOffer'){
      tile(c,-13,-69,27,16);
      poly(c,ivory,[-8,-62,0,-68,8,-62,6,-62,6,-56,-6,-56,-6,-62]);
      rect(c,fir,-2,-60,4,5);
      firstLight.beacon(c,0,-83,t)
    }else if(open){
      poly(c,night,[-16,-62,-9,-69,14,-69,14,-55,-9,-55]);
      poly(c,fir,[-14,-62,-8,-67,12,-67,12,-57,-8,-57]);
      rect(c,turq,-7,-62,15,2);
      for(const d of [-1,1])line(c,turq,-8,-62,-4,-62+d*3,2)
    }else if(ready)firstLight.beacon(c,0,-118,t);
    c.restore()
  }
  function wheel(c,r){
    const x=-461,y=path(x)-23;
    c.save();c.translate(x,y);
    // A stranded millwheel. Two absent buckets and the collapsed chute
    // expose a notch in its silhouette.
    for(let i=0;i<4;i++)tile(c,21,-61+i*21,23,20);
    line(c,night,-81,-60,32,-52,8);line(c,oak,-81,-60,32,-52,4);
    for(let k=0;k<16;k++){
      const theta=(k+.13)*tau/16,d=theta+tau/16;
      const u=round(39*cos(theta)),v=round(39*sin(theta));
      if(k===9||k===10)continue;
      const a=round(39*cos(d)),b=round(39*sin(d));
      if(k%2===0){
        line(c,night,-2,-2,u-2,v-2,6);
        line(c,'#845046',0,0,u,v,3);line(c,'#be7753',0,0,u,v)
      }
      line(c,night,u-4,v-4,a-4,b-4,10);
      line(c,oak,u-3,v-3,a-3,b-3,7);
      line(c,'#cf8852',u-2,v-3,a-2,b-3,2);
      line(c,night,u*.86-2,v*.86-2,u*1.14-2,v*1.14-2,5);
      line(c,'#ad6646',u*.86-1,v*.86-1,u*1.14-1,v*1.14-1,3)
    }
    for(const [n,tone] of [[11,night],[9,oak],[6,bark],[4,'#bb7345'],[2,sun]])oval(c,tone,0,0,n);
    leaves(c,34,-56,r);ivy(c,r,22,-61,29);ivy(c,r,42,-62,42);
    ivy(c,r,-7,-48,30);moss(c,r,-73,-59,74);
    c.restore()
  }
  function aqueduct(c,r){
    // The spring leaks out of a cracked stone channel. Build the curve
    // from individual ring stones around the opening.
    const x=-837,y=184;
    for(const side of [-1,1]){
      const a=x+side*62;
      for(let j=0;j<5;j++){
        tile(c,a-12+(j%2),y-29+j*15,25,15)
      }
      tile(c,a-16,y-2,33,9);moss(c,r,a-16,y-3,32);
      tile(c,a-16,y-37,33,9);moss(c,r,a-15,y-38,30);
      ivy(c,r,a-side*12,y-35,41)
    }
    for(let i=0;i<15;i++){
      const a=PI*(1+i/15),b=a+PI/15;
      for(let k=0;k<3;k++){
        const u=49+k*.6,v=67-k*3,d=k*.009;
        poly(c,[night,'#42415a','#63757a'][k],[x+u*cos(a+d),y+u*sin(a+d),x+v*cos(a+d),y+v*sin(a+d),x+v*cos(b-d),y+v*sin(b-d),x+u*cos(b-d),y+u*sin(b-d)]);
      }
    }
    for(let i=0;i<9;i++)tile(c,x-72+16*i,y-72,16,12);
    for(const j of [-98,-69,-43,49,75])leaves(c,x+j,y-76,r,shadeDeep);
    tile(c,x-9,y-71,19,22);tile(c,x-12,y-76,25,8);
    rect(c,night,x-6,y-62,13,11);oval(c,night,x,y-61,6,4);
    moss(c,r,x-71,y-72,140);
    for(const j of [-66,-41,-34,27,31,47,50])ivy(c,r,x+j,y-70,r(23,56));
    for(const j of [14,22,-9])rect(c,'#365264',x+j,y-81,2,10)
  }
  function heart(c,r){
    const x=-1536,y=path(-1500);
    trunk(c,r,x,y,79);
    c.save();c.translate(x,y);
    // A small shrine permanently grown into the great bole.
    for(const d of [-1,1]){
      poly(c,night,[d*61,0,d*45,-92,d*18,-146,0,-152,0,-4]);
      for(let j=0;j<5;j++){
        const u=d*(37+j*6),v=-87+j*4;
        line(c,bark,u-6,v,0,-153,13);
        line(c,oak,u-2,v,0,-148,3);
        line(c,bark,u-6,v,u+45*d,-4,15);
        line(c,oak,u-3,v,u+45*d,-4,3)
      }
      leaves(c,d*40,-122,r);
      ivy(c,r,d*33,-127,66);ivy(c,r,d*18,-131,48);
      leaves(c,d*57,-43,r,shadeDeep)
    }
    for(const [s,p] of [[28,wine],[26,'#6d4445'],[23,night],[18,'#72554d'],[16,'#2a303f'],[8,'#398782'],[5,turq],[2,ivory]]){
      poly(c,p,[0,-82-1.4*s,s,-82,0,-82+1.4*s,-s,-82])
    }
    for(let i=-2;i<=2;i++){
      const h=abs(i)*7;
      rect(c,'#275a59',i*8,-54-h,2,h+18);
      rect(c,turq,i*8,-47,2,2)
    }
    for(let j=0;j<3;j++)tile(c,-36-7*j,-34+12*j,73+j*14,12);
    moss(c,r,-40,-35,80);moss(c,r,-44,-22,88);
    c.restore()
  }
  function doorway(c,x,y){
    // Plank rails converge into a tunnel. A hanging copper lamp and a
    // silver pick mark the same oiled timbers used underground.
    for(const d of [-1,1]){
      line(c,night,x+25*d-6,y-69,x+28*d-6,y-2,12);
      line(c,bark,x+25*d-5,y-68,x+28*d-5,y-1,10);
      line(c,oak,x+25*d-3,y-68,x+28*d-3,y-1,6);
      line(c,'#c77c44',x+25*d-3,y-67,x+28*d-3,y-1,2);
      for(const h of [-52,-16]){
        tile(c,x+d*27-7,y+h,15,6);rect(c,sun,x+d*27-2,y+h+2,2,2)
      }
      line(c,night,x+d*24-4,y-36,x+d*6-4,y-58,8);
      line(c,oak,x+d*24-2,y-36,x+d*6-2,y-58,5)
    }
    rect(c,night,x-37,y-68,74,13);rect(c,bark,x-35,y-66,70,9);
    rect(c,oak,x-35,y-66,70,5);rect(c,'#d48550',x-35,y-66,70,2)
  }
  function mineMouth(c,r){
    const x=-1050,y=path(x);
    c.save();c.translate(x,y);
    for(let j=0;j<3;j++)for(let i=0;i<5;i++){
      const u=-75+j*12+i*(30-5*j),v=-43-j*24+abs(i-2)*12;
      const w=round(r(33,52)-5*j);
      poly(c,night,[u-7,v+17,u+6,v,u+w-8,v-2,u+w+5,v+14,u+w-7,v+56,u-2,v+54]);
      poly(c,'#38334b',[u-5,v+18,u+7,v+2,u+w-8,v,u+w+4,v+14,u+w-10,v+39,u+4,v+45]);
      poly(c,'#635b70',[u-3,v+15,u+7,v+2,u+w-9,v+1,u+w+1,v+12,u+14,v+16]);
      line(c,'#8e8291',u+5,v+4,u+w-9,v+1,2);
      line(c,'#453b50',u+7,v+18,u+10,v+31,2);
      if(i%2||!j)moss(c,r,u+5,v+1,w*.68)
    }
    for(let i=-2;i<=2;i++){
      leaves(c,i*25,abs(i)*14-96,r,i%2?shade:shadeDeep);
      ivy(c,r,i*24+9,abs(i)*14-95,r(19,46))
    }
    poly(c,night,[-39,-8,-29,-56,-14,-63,21,-60,34,-43,34,8,-36,8]);
    for(let k=0;k<6;k++){
      const v=-21+round(24*(k/5)**2),w=8+k*2;
      rect(c,bark,-w,v,2*w,2);rect(c,oak,-w,v,2*w)
    }
    for(const d of [-1,1]){
      line(c,'#826055',5*d,-21,12*d,0,2);line(c,'#cf8758',5*d,-19,12*d,0);
      for(let j=0;j<3;j++){
        const u=d*(40+5*j),v=-21-6*abs(j-1),end=u+d*(4+j*3);
        poly(c,night,[u-7,v+19,end,v-11,u+7,v+15]);
        poly(c,'#097a8a',[u-5,v+15,end,v-8,u+5,v+11]);line(c,'#79e8d8',u,v+4,end,v-5)
      }
    }
    doorway(c,0,0);
    for(const u of [-46,-37,28,42])tile(c,u,-9,17,13);
    // Pickaxe emblem.
    for(const [w,col] of [[16,night],[14,'#a96735'],[12,bark],[10,fir]])oval(c,col,0,-63,w);
    line(c,sun,-5,-57,5,-68,2);line(c,ivory,-5,-69,2,-68,2);line(c,ivory,3,-67,7,-61,2);
    line(c,'#bfad97',6,-62,6,-59);
    rect(c,night,-20,-56,2,19);
    tile(c,-25,-46,13,5);rect(c,night,-24,-42,11,14);
    rect(c,'#ed5a31',-23,-42,9,12);rect(c,sun,-22,-41,7,9);rect(c,ivory,-21,-40,4,6);
    rect(c,oak,-19,-42,2,12);
    ivy(c,r,31,-65,28);ivy(c,r,-33,-67,21);
    c.restore()
  }
  function highroot(c,r){
    // An old canopy walk, far above the knotted roots.
    for(const [from,to,y,drop] of [[-1415,-1057,27,28],[-1057,-714,34,42],[-714,-380,24,26],[-380,-103,18,23]]){
      const slope=x=>y+round(drop*sin(PI*(x-from)/(to-from)));
      for(let x=from;x<to;x+=4){
        const h=slope(x);
        rect(c,night,x,h,4,7);rect(c,bark,x,h+1,3,4);rect(c,'#e4964a',x,h,3);
        rect(c,'#cc713a',x,h-20,4,2);
        if((x-from)%28===0)rect(c,bark,x,h-21,3,26);
        if(r()<.12)ivy(c,r,x,h+5,r(6,32),shadeDeep)
      }
      const u=from+27;tile(c,u-9,slope(u)-3,19,9);
      rope(c,r,u,slope(u)+5,to-10,y+8,18,shade)
    }
    // Wheel and rope carrying a sling of timber over the ravine.
    const u=-841,v=82;
    line(c,night,u,v-8,u,v+46,3);
    for(const [w,col] of [[11,night],[8,oak],[6,bark],[3,sun]])oval(c,col,u,v,w);
    for(const d of [-1,1])line(c,'#593348',u,v+12,u+22*d,v+45,3);
    for(let j=0;j<4;j++){
      const x=u-33+4*j,y=v+41+5*j;
      rect(c,night,x,y,57,7);rect(c,oak,x+1,y+1,55,4);rect(c,'#dda261',x+2,y+1,49)
    }
    for(const x of [u-17,u+13])rect(c,bark,x,v+40,4,23)
  }
  function dais(c,r){
    // Fragments of a coronation arch flank the open fighting ground.
    c.save();c.translate(-1250,path(-1250));
    for(let i=0;i<4;i++){
      const w=71+i*24;
      tile(c,-w,-41+i*11,w*2,12);
      for(let u=-w+7;u<w;u+=17)rect(c,'#2d2446',u,-38+i*11,3,6)
    }
    for(const d of [-1,1]){
      for(const i of [0,1,2]){
        const x=(93+i*44)*d,y=-(i===2?143:i===1?72:101)+round(r(-8,9));
        rect(c,night,x-12,y,25,-y+8);
        rect(c,'#473c64',x-10,y,21,-y+8);
        for(let k=-2;k<3;k++)rect(c,'#675783',x+k*4-1,y,2,-y);
        for(let j=0;j<2;j++){
          tile(c,x-18+j*3,y+j*10,37-j*6,11);
          tile(c,x-18+j*3,-12-j*12,37-j*6,13)
        }
        moss(c,r,x-16,y-1,32);ivy(c,r,x+9*d,y,r(29,52));
        for(let j=0;j<4;j++)rect(c,night,x-j*3,y+36+j*3,5,3)
      }
      rope(c,r,Math.min(182*d,92*d),d===1?-91:-138,Math.max(182*d,92*d),d===1?-138:-91,43,shadeDeep);
      for(const i of [0,1,2])leaves(c,d*(142+i*24),-109-i*22,r,i?shadeDeep:shade)
    }
    for(const [u,p] of [[36,night],[34,'#82627d'],[31,'#342142'],[26,'#503460']])
      poly(c,p,[0,-70-u,u,-70,0,-70+u,-u,-70]);
    poly(c,'#aa748e',[-12,-77,-5,-70,0,-81,5,-70,12,-77,9,-65,-9,-65]);
    rect(c,'#edb99b',-9,-63,18,2);rect(c,'#856da7',-9,-43,18,7);
    for(const d of [-1,1]){
      const mark=(x,y,n)=>poly(c,'#db99ab',[x-n,y,x,y-n,x+n,y,x,y+n]);
      for(let j=0;j<6;j++)mark((5+j*4)*d,-98+j*4,1);
      for(const [x,y,w] of [[46,-41,20],[53,-30,28],[68,-19,35],[76,-8,40]]){
        moss(c,r,x*d-w/2,y,w,shadeDeep);ivy(c,r,x*d,y,14)
      }
      for(let i=0;i<3;i++){
        const x=(93+i*44)*d;
        leaves(c,x,-14,r,shadeDeep);
        for(const v of [-42,-31])mark(x,v,2)
      }
      ivy(c,r,d*10,-42,9,shadeDeep);
      for(let y=-28;y<-4;y+=11)mark(d*28,y+4,2)
    }
    c.restore()
  }
  // A broken end pier holds the last tree. Its roots wrap the cliff face
  // below the moss, leaving the gold walking line to end at the keeper.
  function crownRim(c){
    const r=randomSeed(8437);
    c.save();c.translate(edgeL,path(edgeL));
    poly(c,night,[-66,-12,-25,-24,-2,-8,0,2,22,12,11,29,-23,47,-47,29,-60,15]);
    for(const [x,y,w,h] of [[-69,-15,19,27],[-45,-16,29,63],[-25,-10,33,41],[-59,-9,24,46],[-29,1,22,55],[-10,5,20,33]]){
      const u=x+round(.58*w),tip=y+h;
      poly(c,night,[x,y,x+w,y-2,x+w-2,tip-17,u,tip,x+3,tip-11]);
      poly(c,'#372449',[x+1,y,x+w-4,y-1,u+1,tip-5,x+4,tip-12]);
      poly(c,'#231c40',[x+w-8,y,x+w-2,y+4,x+w-4,tip-17,u+1,tip-3,u-3,tip-17]);
      line(c,'#80567f',x+2,y+8,x+4,tip-12);
      line(c,'#63416a',x+4,tip-12,u,tip-2);
      for(let i=0;i<8;i++)rect(c,'#573456',r(x+5,x+w-6),r(y,tip-15),r(1,4),r(2,6))
    }
    // Slabs carried downhill in the old landslip.
    for(let j=0;j<2;j++)for(let i=0;i<4;i++){
      const x=-65+i*17-j*3,y=-22+4*i+9*j;
      tile(c,x,y,19,12);
      if(!j)moss(c,r,x,y,17)
    }
    for(const [x,y,len,drift] of [[-8,-2,79,-15],[-63,-10,55,8],[-48,-7,84,9],[-28,-1,53,-24]]){
      const bend=i=>x+drift*i/len+sin(.1*i)*5;
      for(let i=0;i<len;i+=2){
        const a=bend(i),b=bend(i+2),k=round(7*(1-i/len)**2);
        line(c,night,a,y+i,b,y+i+2,k+2);
        if(k)line(c,'#402344',a+1,y+i,b+1,y+i+2,k);
        if(k>1)line(c,'#85517a',a+1,y+i,b+1,y+i+2);
        if(i===20||i===36){
          const d=i===20?-1:1;
          line(c,night,a,y+i,a+d*7,y+i+6,2);
          line(c,night,a+d*7,y+i+6,a+d*6,y+i+19)
        }
      }
      ivy(c,r,x-2,y,r(20,len-4),shadeDeep)
    }
    // Fluted stone and a moonstone echo the coronation dais.
    rect(c,night,-41,-59,27,47);
    rect(c,'#453960',-39,-58,23,43);
    for(let j=0;j<5;j++)rect(c,'#79638a',-38+j*5,-55,2,40);
    for(const y of [-64,-23])tile(c,-44,y,33,10);
    tile(c,-48,-72,41,10);
    for(const [n,col] of [[13,night],[11,'#cb90ad'],[10,'#4a3159'],[6,'#9c74b1'],[3,'#f9b8dc']])
      poly(c,col,[-28,-43-n,-28+n,-43,-28,-43+n,-28-n,-43]);
    moss(c,r,-48,-72,41);ivy(c,r,-40,-70,39);ivy(c,r,-10,-71,24,shadeDeep);
    for(const [x,y] of [[-53,-17],[-37,-9],[-22,-5]]){
      leaves(c,x,y,r,shadeDeep);
      fern(c,r,x,y+4,r(15,27));
      ivy(c,r,x-4,y+6,r(26,50))
    }
    fern(c,r,-5,0,18);moss(c,r,-24,-2,24);fern(c,r,-6,-14,24,shadeDeep);
    for(const [x,y,h] of [[-84,-166,56],[-74,-161,38],[-66,-166,50],[-53,-163,29]]){
      ivy(c,r,x,y,h);
      for(let i=0;i<8;i++){
        const u=x+r(-4,4),v=y+h-24+i*2;
        rect(c,'#74387c',u-1,v,5,4);rect(c,'#c367aa',u,v,3,3);
        rect(c,'#fdb6c6',u,v,2)
      }
    }
    c.restore()
  }
  // These plants return with the foragers. Cache the stems and blossoms
  // separately so picking a berry never repaints the map or its shrubs.
  const thickets=[],foliage=['#161d38','#174044','#19645a','#529e66','#b4d775'];
  function bramble(x){
    const z=sheet(104,72),r=randomSeed(928-x);
    z.translate(52,57);
    for(let j=-32;j<=32;j+=8){
      if(x+j>poolLeft-6)continue;
      const y=path(x+j)-path(x),h=30-abs(j)*.59;
      fern(z,r,j,y-2,h+r(-3,6),foliage);
      for(let i=0;i<20;i++){
        const u=j+r(-7,7),v=y-r(4,h),k=i<8?0:i<15?1:2,d=r()<.5?-1:1;
        line(z,foliage[k],u,v,u+d*5,v-2,4);
        rect(z,foliage[k+1],u+3*d,v-2,5,2);
        if(i%3===1)rect(z,foliage[k+2],u+4*d,v-3,3)
      }
      if(abs(j)>17){
        const v=y-h;
        line(z,foliage[3],j,y-6,j,v);
        rect(z,'#fea9ba',j-3,v-1,7,3);rect(z,ivory,j-1,v-3,3,7);rect(z,sun,j-1,v-1,3,3)
      }
    }
    for(const j of [-29,-12,9,31])if(x+j<poolLeft-4)ivy(z,r,j,path(x+j)-path(x)+3,10,foliage);
    return z.canvas
  }
  function forage(c,cam,w,t,q){
    for(const [i,x] of foundations.fruitX.entries()){
      if(abs(x-cam)>w/2+52)continue;
      const u=x-cam,y=path(x);
      c.drawImage(thickets[i]??=bramble(x),u-52,y-57);
      if(q.fruit?.[i]>0)continue;
      glow(c,u,y-18,41,'#ff9762',.26,27);
      // Golden, three-pointed calyxes give the crownberries their name.
      for(const [a,b] of [[-20,-14],[-4,-23],[14,-16]]){
        const m=u+a,h=y+b;
        for(const d of [-1,1,0]){
          const x=m+d*3,y=h+3-abs(d)*4;
          oval(c,night,x,y,4);oval(c,'#b3204e',x,y,3);
          oval(c,'#ff5146',x,y-1,2);rect(c,'#fff3a9',x-1,y-2,2);
          line(c,sun,m,h-4,m+d*4,h-8+abs(d),2)
        }
      }
      speck(c,u-4,y-31,1+sin(t*3+i),ivory)
    }
  }
  function rootRoad(c,x,t){
    c.save();c.translate(x,path(-1250));
    const f=.5+.5*sin(2.1*t);
    glow(c,0,-66,85,'#69efd4',.35+f*.13);
    for(const d of [-1,1]){
      line(c,turq,0,-101,d*31,-70);line(c,turq,d*31,-70,0,-39);
      line(c,sun,0,-84,d*15,-71,3);
      for(let j=0;j<4;j++){
        const u=16+j*10,h=-38+j*11;
        rect(c,'#42737e',d*u-6,h,12,2);rect(c,turq,d*u-2,h,5);
        rect(c,d===1?turq:ivory,d*(u-5),h+2,2,2)
      }
    }
    rect(c,ivory,-10,-72,21,13);rect(c,fir,-3,-68,7,9);rect(c,sun,2,-64);
    poly(c,ivory,[-12,-72,0,-82,12,-72]);
    for(let j=0;j<17;j++){
      const p=(t*.51+j*.21)%1;
      c.globalAlpha=sin(p*PI);
      speck(c,round((1-p)*sin(j*2.77)*46),-7-45*p,j%3?0:1,j%2?turq:sun)
    }
    c.restore()
  }
  // Two skies, above the path and under it. Cloud tops and tiny outlying
  // islands are one distant layer, so even a narrow view shows movement.
  function archipelago(c,r,left,right){
    const {mist,isles,sky}=season;
    for(let j=0;j<99;j++){
      const x=r(left,right),y=r(-83,142);
      if(view.grove===2){
        if(j%13===0)speck(c,x,y,1,'#fff4cb');
        else rect(c,'#ffd8dc',x,y)
      }
    }
    if(view.grove===2){
      const x=-225,y=65;
      glow(c,x,y,103,'#dfb6ff',.74);
      oval(c,'#ffedeb',x,y,24);oval(c,'#fff7d2',x-2,y-2,20);
      oval(c,'#ffe0c5',x-8,y-9,5,4);oval(c,'#ffe0c5',x-3,y+3,3,4);
      rect(c,mist,x-34,y+10,29,2);rect(c,mist,x+11,y+12,35)
    }
    for(let j=0;j<65;j++){
      const x=r(left,right),y=j<22?r(80,164):r(252,345),w=r(16,96);
      c.globalAlpha=r(.16,.52);
      rect(c,mist,x-w/2,y,w,2);
      for(let k=1;k<=6;k++){
        const h=round(r(.09,.21)*w*sin(PI*k/7));
        oval(c,mist,x-w/2+k*w/7,y-h/2,w*.13,h/2)
      }
      rect(c,mist,x-w*.73,y+5,w*.62);
      c.globalAlpha=1
    }
    for(const [x,y,w] of [[-511,162,65],[-366,206,38],[-278,274,22],[-192,261,12],[-95,294,35],[3,274,19],[109,161,52],[184,212,19],[307,248,73]]){
      const h=round(w*.72),color=y>245?isles+'b8':isles;
      poly(c,color,[x-w,y,x+w,y,x+w*.75,y+h*.39,x+w*.32,y+h*.55,x+w*.17,y+h,x-w*.49,y+h*.37,x-w*.85,y+h*.28]);
      for(let k=0;k<8;k++){
        const u=x+r(-.92,.92)*w,n=r(.16,.59)*w;
        const tone=y<245?color:sky[4];
        poly(c,tone,[u-n*.25,y,u,y-n,u+n*.25,y]);
        rect(c,color,u-1,y-n*.58,3,n*.68)
      }
      rect(c,isles,x-w,y-1,w*2,2);
      rect(c,mist,x-w*.92,y,w*.84);
      for(let j=0;j<5;j++){
        const u=x+r(-.66,.66)*w;
        rect(c,color,u,y+2,1,r(.28,1.4)*h)
      }
      if(w>38){
        rect(c,mist,x-.47*w,y+2,3,h*2);
        rect(c,mist,x-.47*w+5,y+2,1,h*1.46);
        rect(c,color,x-9,y-h*.44,18,h*.44);
        poly(c,color,[x-13,y-h*.38,x,y-h*.77,x+13,y-h*.38]);
        rect(c,sun,x-3,y-7,3,5);rect(c,sun,x+3,y-7,3,5)
      }
    }
    if(view.grove===2)watchIsle(c)
  }
  // On the far side of the gulf, the old forest watch still keeps a
  // light. Use the horizon's parallax so the silhouette clears the ring.
  function watchIsle(c){
    const r=randomSeed(2793),stone=season.isles;
    c.save();c.translate(-511,162);
    for(const [x,y] of [[-10,-51],[10,-69],[29,-42]]){
      rect(c,stone,x-7,y,15,-y+3);
      rect(c,'#725988',x-6,y+1,3,-y);
      for(let j=0;j<3;j++){
        const v=y+8+j*14;
        rect(c,'#372e5c',x-2,v,5,9);
        if(j<2)rect(c,'#ffd5a6',x,v+1,2,6)
      }
      poly(c,stone,[x-14,y+2,x-6,y-4,x,y-23,x+6,y-4,x+14,y+2]);
      line(c,'#b48dc0',x-9,y-1,x+9,y-1);
      rect(c,stone,x,y-31,1,13);
      poly(c,'#e297b2',[x+1,y-31,x+13,y-29,x+1,y-26])
    }
    for(let i=0;i<90;i++){
      const x=r(-61,60),y=r(-11,-3);
      if(abs(x+29)<8)continue;
      oval(c,'#524073',x,y,r(3,8),r(4,9));
      rect(c,'#9d79a5',x,y-6,r(2,6))
    }
    for(let i=0;i<22;i++){
      const x=r(-58,58),h=r(6,43)*(1-abs(x)/72);
      if(abs(x+29)<9)continue;
      poly(c,stone,[x-6,1,x+8,1,x,h+7]);line(c,'#6d5688',x-4,2,x,h);
      rect(c,stone,x,h,1,r(5,24))
    }
    for(let i=0;i<7;i++)rect(c,'#eedafb66',-33+i,r(0,5),1,r(48,111));
    glow(c,10,-57,25,'#ffb19d',.35);
    // A few weathered stumps of the same stone on a smaller outcrop.
    for(const [x,h] of [[120,14],[127,19],[136,9]]){
      rect(c,stone,x,44-h,6,h);
      rect(c,stone,x-1,44-h,8,3);rect(c,'#b795b8',x-1,44-h,6)
    }
    for(let j=0;j<21;j++){
      const x=r(111,160),y=r(40,44);
      oval(c,stone,x,y,r(3,7),r(2,5));
      rect(c,'#725988',x,45,1,r(2,9))
    }
    c.restore()
  }
  function earth(c,r,left,right){
    const at=path;
    const dirt=[
      ['#17182a','#25243b','#38293c','#573744','#74423d'],
      ['#211627','#422032','#62343a','#91513b','#b3683b'],
      ['#15132e','#231c40','#3c284d','#563458','#824663']
    ][view.grove];
    // Fractured keel. Each slate shard has its own edge, facet and taper.
    for(let x=left;x<right;){
      const w=round(r(15,47)),u=round(r(.15,.83)*w),y=at(x+w/2)+9;
      const n=round(r(20,45)+5*cos(x*.02)+7*sin(x*.057));
      poly(c,dirt[0],[x,y,x+w,y,x+w-4,y+n*.61,x+u+2,y+n+5,x+u-2,y+n+4,x+4,y+n*.65]);
      poly(c,dirt[1],[x+3,y,x+u,y,x+u-2,y+n-1,x+5,y+n*.56]);
      line(c,'#78637a',x+u+2,y+n+4,x+w-5,y+n*.63);
      if(r()<.4)rect(c,'#69c7ba',x+u-1,y+n+3,3,2);
      x+=w-6
    }
    // Broad slate steps under a thin strip of rusty needles.
    for(let x=left;x<right;x++){
      const y=at(x);
      const keel=round(31+2*sin(x*.41)+4*sin(x*.13));
      rect(c,dirt[0],x,y,1,keel);
      rect(c,dirt[1],x,y,1,r(19,26));
      rect(c,dirt[2],x,y,1,r(14,21));
      rect(c,dirt[3],x,y,1,r(5,10))
    }
    for(let j=0;j<2;j++){
      for(let x=left-3;x<right;){
        const w=round(r(9,41)),y=at(x+w/2)+7+j*9+round(r(0,6)),h=round(r(6,14));
        const q=Math.max(1,3-floor(j/2)-round(r(0,1)));
        poly(c,dirt[q-1],[x,y+4,x+4,y,x+w-4,y,x+w,y+4,x+w*.71,y+h,x+8,y+h]);
        poly(c,dirt[q],[x,y+4,x+4,y,x+w-4,y,x+w,y+4,x+w*.53,y+6]);
        rect(c,dirt[q+1],x+4,y,w*.46);
        x+=w+round(r(-2,6))
      }
    }
    for(let x=left;x<right;x++){
      const y=at(x),bed=x>poolLeft&&x<poolRight;
      if(bed){
        rect(c,'#124457',x,218,1,y-216);rect(c,'#31655a',x,y,1,4);
        continue
      }
      const l=round(2+sin(x*.08)+r(0,3));
      rect(c,'#8e5139',x,y-2,1,5);rect(c,'#d08040',x,y-1,1,2);
      if(r()<.5)rect(c,'#f4b75e',x,y-1,r(1,4));
      if(r()<.37)rect(c,'#6f3d3e',x,y+2,r(1,4));
      rect(c,shade[1],x,y+5,1,l+3);rect(c,shade[2],x,y+5,1,l+1);
      if(r()<.7)rect(c,shade[3],x,y+4,1,l);
      if(r()<.34)rect(c,lime,x,y+4,2)
    }
    for(let x=left;x<right;x+=r(5,22)){
      if(x>poolLeft&&x<poolRight)continue;
      const y=at(x)+6;
      if(r()<.33)ivy(c,r,x,y,r(8,39),shadeDeep);
      if(r()<.18)leaves(c,x,y+20,r,shadeDeep)
    }
    // Bare roots curl around the rock ribs and split out into open sky.
    for(let x=left+6;x<right;x+=r(19,66)){
      const len=r(34,78),dx=r(-21,21),y=at(x)+17,phase=r(0,tau);
      const root=h=>x+dx*h/len+sin(h*.11+phase)*3;
      for(let j=0;j<len;j+=3){
        const k=round(3*(1-j/len));
        line(c,night,root(j),y+j,root(j+3),y+j+3,k+1);
        if(k)line(c,k===3?dirt[3]:dirt[1],root(j),y+j,root(j+3),y+j+3,k);
        if(j===18||j===33){
          const a=root(j),v=y+j,d=j===33?1:-1;
          line(c,night,a,v,a+9*d,v+7,2);line(c,night,a+10*d,v+8,a+8*d,v+19);
          if(r()<.56)ivy(c,r,a,v-4,r(10,25),shadeDeep)
        }
      }
    }
    for(let x=left+4;x<right;x+=r(35,84))ivy(c,r,x,at(x)+21,r(13,60));
    for(const x of [left+7,right-6])ivy(c,r,x,at(x),72)
  }
  function layer(depth,y,bottom,seed,paint){
    const left=-round(1500*depth)-440,w=440-left,z=sheet(w,bottom-y);
    z.translate(-left,-y);
    paint(z,randomSeed(seed),left,440);
    return {canvas:z.canvas,left,y,depth}
  }
  // The animals use two little banks a few paces behind the road. Their
  // feet belong on the moss, not on the path occupied by the mosslings.
  const banks=[
    {x:-532,y:160,span:103,far:-72},
    {x:-1189,y:179,span:158,far:-87}
  ];
  const bankY=(b,x)=>b.y+round((x-b.x)*(b===banks[0]?.01:.12));
  function glade(z,b){
    const r=randomSeed(715-b.x),a=b.x+b.far;
    const top=b.y-63,s=sheet(b.span+64,100);
    s.translate(-a+32,-top);
    for(let i=0;i<b.span;i++){
      const x=a+i,y=bankY(b,x)+round(r(-1,1));
      const h=Math.min(path(x)-y-8,round(i*.9),b.span-i);
      if(h<3)continue;
      rect(z,shadeDeep[0],x,y,1,h);
      rect(z,shadeDeep[1],x,y,1,h*.68);
      rect(z,shadeDeep[2],x,y,1,h*.34);
      if(r()<.7)rect(z,shadeDeep[3],x,y-1,1,r(1,4));
      if(r()<.4)rect(s,shade[3],x,y-2,r(1,3),3)
    }
    const doe=b===banks[1];
    // A short row of fronds at the rim of the bank frames the feet.
    for(let i=8;i<b.span-6;i+=8){
      const x=a+i;
      fern(s,r,x,bankY(b,x)+8,r(7,doe?13:10),shadeDeep)
    }
    for(const d of doe?[21,33,42]:[15,21,25]){
      const x=a+d,y=bankY(b,x);
      leaves(s,x,y-(doe?12:3),r,shadeDeep);
      fern(s,r,x,y,doe?35:21)
    }
    for(const d of [12,36,b.span-9]){
      const x=a+d;
      fern(s,r,x,bankY(b,x)+6,16,shadeDeep)
    }
    b.cover=s.canvas
  }
  const coat='#ba7049',dun='#854849',sable='#5b3442',cream='#f2d7a6',rim='#efab65';
  function rabbit(c,t,age){
    // Two short bounds. The ears fold back in the air, then rise again.
    const b=banks[0],beat=clamp((age-.14)/.37,0,2),u=beat-floor(beat);
    const leap=4*u*(1-u),x=b.x-round(25*beat),spring=round(leap*10);
    c.save();c.translate(x,bankY(b,x));
    oval(c,'#0c132684',0,0,10-3*leap,2);
    c.translate(0,-spring);
    oval(c,night,10,-8,3);oval(c,cream,10,-8,2);
    rect(c,ivory,10,-10,2);
    oval(c,night,0,-6,9,6);oval(c,dun,0,-6,8,5);
    oval(c,cream,-2,-4,5,3);oval(c,coat,2,-7,6,4);
    line(c,rim,0,-11,5,-11);
    const paw=round(leap*7);
    line(c,sable,6,-4,5+paw,0,2);rect(c,cream,2+paw,0,5);
    line(c,dun,-4,-4,-5-paw,0,2);rect(c,cream,-7-paw,0,4);
    const twitch=round(2*Math.max(0,sin(t*5))**12);
    const y=round(-11+leap*3+sin(t*3)*.6);
    for(const i of [0,1]){
      const x=-8+4*i,v=x+round(i*4+twitch+leap*4),h=y-10+round(leap*6);
      line(c,night,x-2,y-2,v-2,h-2,4);
      line(c,i?rim:coat,x-1,y-1,v-1,h-1,2);
      line(c,sable,x,y-1,v,h+1)
    }
    oval(c,night,-7,y,5,5);oval(c,coat,-7,y,4,4);
    oval(c,cream,-9,y+2,3,2);rect(c,night,-13,y+1,2);
    rect(c,night,-9,y-2,3,t%4<.12?1:3);
    if(t%4>=.12)rect(c,ivory,-8,y-2);
    c.restore()
  }
  function deer(c,t,age,young){
    const b=banks[1],run=smooth(young?.78:.35,young?2.08:1.82,age);
    const advance=round(run*(young?62:46)),x=b.x+(young?32:0)-advance;
    const stride=advance*tau/(young?15:20),walk=sin(PI*run);
    const sway=round(walk*cos(2*stride)+.55*sin(t*2));
    c.save();c.translate(x,bankY(b,x));
    oval(c,'#0c152482',0,0,young?11:16,2);
    const hip=young?10:15,h=-hip-5+sway,length=young?7:11;
    // Offset the pairs of hooves so there is always a planted foot.
    for(const far of [true,false])for(const side of [-1,1]){
      const u=side*length+(far?1:-1),beat=stride+side*1.86+(far?PI:0);
      const foot=u+round(walk*5*sin(beat)),lift=round(4*walk*Math.max(0,cos(beat)));
      const knee=u+round((foot-u)*.6)+side*2;
      const tone=far?sable:dun;
      line(c,tone,u-1,h,knee-1,-hip/2-2,young?2:3);
      line(c,tone,knee-1,-hip/2-2,foot-1,-lift-2,2);
      if(!far)line(c,coat,knee-1,-hip/2-2,foot-1,-lift-2);
      rect(c,night,foot-2,-1-lift,3,2)
    }
    c.translate(0,h);
    const r=young?6:8;
    line(c,sable,length+2,-4,length+5,0,3);
    line(c,cream,length+3,-3,length+5,1,2);
    oval(c,night,0,0,length+5,r);
    oval(c,dun,0,0,length+4,r-1);
    oval(c,cream,0,r-3,length-2,2);
    oval(c,coat,0,-2,length+3,r-3);
    oval(c,coat,length,0,young?4:5,r-1);
    line(c,rim,-length+1,1-r,length,1-r);
    for(const [dx,dy] of [[-4,-3],[0,-4],[4,-3],[7,-4],[-2,0],[3,0]])
      rect(c,young?ivory:cream,dx,dy,young?2:1,1);
    const turn=smooth(.1,.34,age),dir=turn<.5?1:-1;
    const hx=-length+round(4-10*turn),hy=(young?-11:-16)+round(2*sin(PI*turn)+walk*sin(stride));
    line(c,sable,-length-4,-4,hx-4,hy-3,8);
    line(c,coat,-length-3,-3,hx-3,hy-2,6);
    const bib=turn<.5?2:-3;
    line(c,cream,-length+bib,-2,hx+bib,hy+2,2);
    oval(c,dun,-length+1,0,young?3:5,r-1);
    oval(c,coat,-length,-2,young?3:4,r-3);
    line(c,rim,-length-3,-4,hx-3,hy+2);
    rect(c,cream,-length-3,2,2,2);
    c.translate(hx,hy);c.scale(dir,1);
    const ear=round(3*Math.max(0,sin(3.7*t))**10);
    for(const sign of [-1,1]){
      const u=sign===1?3+ear:-8,v=sign===1?-10+ear:-8;
      line(c,sable,-2,-4,u-2,v-2,4);
      line(c,rim,-1,-3,u-1,v-1,2)
    }
    oval(c,night,0,0,6,5);oval(c,coat,0,0,5,4);
    line(c,rim,-2,-4,3,-4);
    const nose=round((young?6:8)*(1-.63*sin(PI*turn)));
    line(c,sable,1,-1,nose-2,1,5);
    line(c,coat,2,-1,nose-1,1,3);
    line(c,cream,1,3,nose,4,2);
    rect(c,night,nose,1,3,3);
    rect(c,night,0,-2,3,t%5<.13?1:3);
    if(t%5>=.13)rect(c,ivory,1,-2);
    c.restore()
  }
  // Local to the scene. Finish the stride even if the keeper stops,
  // then stay in the ferns until the keeper has left the clearing.
  const startled=new WeakMap();
  function wildlife(c,g,cam,w,t){
    if(!g)return;
    let times=startled.get(g);
    if(!times)startled.set(g,times=[]);
    c.save();c.translate(-cam,0);
    for(const [i,b] of banks.entries()){
      const dist=abs(g.x-b.x);
      if(dist>290||still?.matches||t<times[i])times[i]=undefined;
      if(abs(cam-b.x)>w/2+90)continue;
      if(dist<(i?122:79)&&!still?.matches)times[i]??=t;
      const age=times[i]==null?0:t-times[i];
      if(i){deer(c,t,age,false);deer(c,t+.72,age,true)}
      else rabbit(c,t,age);
      c.drawImage(b.cover,b.x+b.far-32,b.y-63)
    }
    c.restore()
  }
  function select(g){
    const id=g.grove||0,inland=!!g.campaign?.town,key=id||(!inland?3:0);
    if(scene?.key===key)return;
    view={grove:id};season=seasons[id];shade=season.leaf;shadeDeep=season.deep;
    if(!scenes[key])scenes[key]=build(id,inland,key);
    scene=scenes[key]
  }
  function build(id,inland,key){
    const horizon=layer(.18,-112,346,71540+id,archipelago);
    const far=layer(.26,-112,216,14838+id,(z,r)=>coppice(z,r,-340,-50,false));
    const grove=layer(.62,-112,216,7192+id,(z,r)=>coppice(z,r,-881,-49,true));
    const ground=layer(1,-112,346,46251+id,(z,r)=>{
      const left=edgeL,right=edgeR;
      for(let x=left;x<right;x+=19)leaves(z,x,path(x)-14+sin(.013*x)*9,r,shadeDeep);
      const trunks=[[-1372,-1243,-1190,-1044,-966,-722,-598,-545,-366,-324,-148],
        [-1415,-1283,-1057,-1014,-714,-533,-380,-357,-103],
        [-1484,-1012,-973,-723,-594,-543,-317,-124,-90]];
      for(const x of trunks[id])trunk(z,r,x,path(x)-5,round(r(14,id===1?38:30)));
      for(let x=left;x<right;x+=46){
        if(id===2&&abs(x+1250)<127)continue;
        for(let j=0;j<4;j++)leaves(z,x+8*j,-79+j*27+sin(x*.023)*25+r(-9,17),r,shadeDeep);
        if(r()<.5)rope(z,r,x,4,x+126,18,r(32,81),shadeDeep);
        if(r()<.48)ivy(z,r,x+8,0,r(28,100))
      }
      for(let x=left;x<right;x+=16){
        if(x>poolLeft&&x<poolRight)continue;
        leaves(z,x,path(x)-r(0,8),r,r()<.31?shade:shadeDeep)
      }
      if(!id){
        if(inland)mineMouth(z,r);else heart(z,r);
        wheel(z,r);aqueduct(z,r);
        for(const bank of banks)glade(z,bank)
      }else if(id===1)highroot(z,r);
      else dais(z,r);
      gate(z,r);
      if(inland&&id<2)westGate(z,-1470,path(-1470),id);
      // A trail of pale flowers, warm mushrooms and feathery bracken.
      for(let x=left;x<right;x+=r(3,10)){
        if(x>poolLeft&&x<poolRight)continue;
        const y=path(x);
        const paving=abs(abs(x-signX)-29)<10;
        for(let j=0;j<7;j++){
          const u=x+j-3,v=y-r(2,paving?4:x>0?8:14);
          line(z,shade[2],u,y-2,u+j-2,v);
          rect(z,r()<.42?lime:shade[3],u+j-2,v,1,2)
        }
        if(r()<.18&&!paving){
          for(let j=0;j<3;j++){
            const u=x+j*3,v=y-r(5,18);
            line(z,shade[3],u,y-2,u-2,v);
            rect(z,j?'#ffd144':'#ff8340',u-3,v,3,2);rect(z,ivory,u-2,v-1,1,2)
          }
        }
      }
      for(const x of [-1405,-1220,-1182,-994,-935,-734,-643,-573,-397,-330,-215,-115]){
        if(id===2&&x<-1020)continue;
        fern(z,r,x,path(x),r(16,32));
        if(x%3)fungus(z,x+11,path(x+11)-2,1,true);
        if(x%2)fungus(z,x+21,path(x+21)-2,-1,false)
      }
      earth(z,r,left,right);
      if(id===2)crownRim(z)
    });
    const pool=[];
    for(let x=poolLeft;x<=poolRight;x++)for(let j=0;j<path(x)-218;j++){
      const row=pool[j]??={left:x};row.right=x+1
    }
    const reflection=sheet(poolRight-poolLeft+1,Math.max(1,pool.length));
    return {key,horizon,far,grove,ground,pool,reflection}
  }
  function show(c,layer,cam,w){
    const x=-floor(w/2);
    c.drawImage(layer.canvas,x+round(cam*layer.depth)-layer.left,0,w,layer.canvas.height,x,layer.y,w,layer.canvas.height)
  }
  function spring(c,cam,t){
    const x=-837-cam;
    for(let i=0;i<10;i++){
      const dx=i-5,len=round(86-abs(dx)*.35);
      rect(c,'#48d6ce63',x+dx,132,1,len);
      for(let j=0;j<2;j++){
        const f=(t*1.65+i*.73+j*.5)%1;
        rect(c,i%2?'#c1fff180':'#7ae9eb86',x+dx,132+f*f*71,1,4+11*f)
      }
      const f=(t*1.92+i*.469)%1;
      rect(c,'#bffdec',x+dx*(1+2*f),218-10*sin(PI*f),2,2)
    }
    glow(c,x,214,47,'#4cf6d4',.44,19);
    // The leak in the old aqueduct continues through the underside.
    for(let i=0;i<9;i++){
      const u=x+sin(i*11.4)*7,v=268+2*sin(i*7.7);
      const f=(t*1.18+i*.37)%1;
      rect(c,'#62c6cd57',u,v,1,26);
      rect(c,'#bdf6ecad',u+2*f,v+f*f*57,1,3+f*5)
    }
  }
  function water(c,cam,w,t,offset){
    const {pool,reflection}=scene;
    const ox=floor(w/2),lo=Math.max(poolLeft-cam,-ox),hi=Math.min(poolRight-cam+1,w-ox);
    if(hi<=lo||!pool.length)return;
    const n=pool.length;
    reflection.drawImage(c.canvas,lo+ox,offset+114,hi-lo,104,0,0,hi-lo,n);
    for(let i=0;i<n;i++){
      const row=pool[i],y=218+i,a=Math.max(lo,row.left-cam),b=Math.min(hi,row.right-cam);
      if(b<=a)continue;
      rect(c,i===0?'#8ef5dc':'#147189b0',a,y,b-a);
      const dx=round(2*sin(t*3+i*.88)),from=Math.max(lo,a-dx),to=Math.min(hi,b-dx);
      c.globalAlpha=.41;
      if(from<to)c.drawImage(reflection.canvas,from-lo,n-1-i,to-from,1,from+dx,y,to-from,1);
      c.globalAlpha=1;
      for(let j=0;j<4;j++){
        const x=round(row.left-cam+(row.right-row.left)*(j+.5+.27*sin(i*12+j*19+t))/4);
        if(x>=a&&x<b)rect(c,j%2?'#acefe8ad':'#62dbcf9c',x,y,Math.min(6,b-x))
      }
    }
    for(const side of [-1,1]){
      const u=(side===-1?poolLeft:poolRight)-cam;
      for(let i=0;i<12;i++){
        const x=u+side*(i-6),y=round(198+11*sin(i*4.7)),end=x+round((i-6)*2+sin(i+t*2));
        line(c,fir,x,218,end,y,2);line(c,'#6db654',x,218,end,y);
        if(i%4===0)rect(c,'#d77342',end-1,y-5,3,6)
      }
    }
    const x=round(-837+sin(t*4)*2)-cam;
    oval(c,'#7fe9d28e',x,219,8,1)
  }
  function draw(c,cam,w,t,g,offset=0,h=300){
    select(g);
    cam=round(cam);if(still?.matches)t=.6;
    const rain=!g.grove&&g.campaign?.stage<3,left=-floor(w/2);
    c.save();
    const sky=season.sky;
    rect(c,vertical(c,-104,346,[[0,sky[0]],[.33,sky[1]],[.56,sky[2]],[.71,sky[3]],[.89,sky[4]],[1,sky[5]]]),left,-offset,w,h);
    show(c,scene.horizon,cam,w);
    show(c,scene.far,cam,w);
    show(c,scene.grove,cam,w);
    for(let i=-3;i<=1;i++){
      const x=round(i*281-cam*.42+18*sin(i+t*.3));
      glow(c,x,148+round(15*sin(i*7+t*.27)),199,season.glint,.28,40)
    }
    show(c,scene.ground,cam,w);
    if(cam-w/2<-1400)westSigns(c,cam,t,g);
    if(g.grove===2&&g.campaign.town.crown){
      if(abs(-1250-cam)<w/2+90)rootRoad(c,-1250-cam,t);
      forage(c,cam,w,t,g.campaign.town)
    }
    if(!g.grove){
      wildlife(c,g,cam,w,t);
      if(g.campaign?.town&&abs(-1050-cam)<w/2+84){
        const x=-1050-cam,y=path(-1050);
        glow(c,x-19,y-37,40,'#ff8638',.69+.07*sin(5*t));glow(c,x+43,y-21,26,turq,.25);
        const q=g.campaign.town;
        if(['start','sticks','stoneOffer'].includes(q.quest)){
          for(const d of [-1,1]){
            line(c,night,x-27,y-22+d*10,x+24,y-22-d*10,7);
            line(c,oak,x-26,y-21+d*10,x+23,y-21-d*10,5);
            line(c,'#c98446',x-26,y-21+d*10,x+23,y-21-d*10);
            rect(c,night,x-23,y-20+d*9,2,2);rect(c,night,x+20,y-20-d*9,2,2)
          }
        }else if(q.quest==='stone'&&q.paidStone+q.stone<3)firstLight.beacon(c,x,y-93,t)
      }
      if(abs(-837-cam)<w/2+32)spring(c,cam,t)
    }
    if(rain)rect(c,'#191d493e',left,-offset,w,h);
    for(const x of [-1534,-1322,-1094,-843,-663,-485,-264,-11]){
      const u=x-cam;
      if(u> w/2+88||u< -w/2-135)continue;
      if(g.grove===2&&x<-960)continue;
      const v=path(x),beam=rain?'#85eee7':season.rays;
      const lift=round(3*sin(t*.46+x));
      glow(c,u+45,74,132,beam,rain?.13:.24,176);
      c.globalAlpha=rain?.065:.105;
      for(const d of [-23,-7,36]){
        const a=u+d+lift;
        poly(c,beam,[a+54,0,a+62,0,a+19,v,a-9,v])
      }
      c.globalAlpha=1;
      glow(c,u,v-1,65,beam,rain?.16:.36,17)
    }
    glow(c,-61-cam,path(signX)-46,36,'#ff892e',.65+.09*sin(t*6));
    if(!g.campaign?.town)glow(c,-1536-cam,path(-1500)-82,51,'#5cfff2',.52+.16*sin(t*1.7));
    c.restore()
  }
  function front(c,cam,w,t,g,offset=0,h=300){
    select(g);
    cam=round(cam);if(still?.matches)t=.6;
    c.save();water(c,cam,w,t,offset);
    const rain=!g.grove&&g.campaign?.stage<3;
    if(rain){
      const height=221+offset;
      for(let i=0;i<w/4;i++){
        const x=round((i*133.83-cam*.79+t*13)%w-w/2),y=(i*73+t*(143+i%33))%height-offset;
        rect(c,'#a5e4ee41',x,y,1,5);rect(c,'#a5e4ee28',x-1,y-3,1,3)
      }
    }
    for(let j=0;j<99;j++){
      const x=round((j*493%2431)-1950+sin(t*.53+j)*10)-cam;
      if(abs(x)>w/2+5)continue;
      const y=32+(j*71+j*j*13)%181+sin(2.1*j+.93*t)*6;
      const f=.5+.5*sin(t*1.9+j*74);
      const hue=j%3===0?turq:g.grove===2?'#ffd4ff':sun;
      glow(c,x,y,9,hue,.6*f);
      c.globalAlpha=f;rect(c,hue,x,y,1,2);c.globalAlpha=1
    }
    if(g.grove)for(let j=0;j<30;j++){
      const k=(t*.103+j*.179)%1;
      const x=round((j*293)%1580-1530-cam+16*sin(t*1.7+j*4.7)+31*k);
      if(abs(x)>w/2||g.grove===2&&x+cam<-944)continue;
      const y=round(-11+209*k+6*sin(t*1.5+j)),s=round(2*cos(t*2.1+j));
      c.globalAlpha=sin(k*PI);
      line(c,season.leaf[3],x,y,x+s,y+1,2);
      line(c,season.leaf[4],x,y,x+s,y+1)
    }
    c.globalAlpha=1;
    if(g.splinters)woodSigns.twig(c,cam,g);
    c.restore()
  }
  return {draw,front}
})();
