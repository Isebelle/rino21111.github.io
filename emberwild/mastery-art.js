'use strict';
// Three constellations grow from one Cinder. The positions also drive the
// HTML targets and arrow-key navigation, so the drawing has no hidden hit map.
const masteryArt=(()=>{
  const width=480,height=306,core=[240,268];
  const dyes=[
    ['#f8a270','#d95336','#753c33','#301c22'],
    ['#85dcc7','#35ad9d','#236569','#102930'],
    ['#efca79','#e29c35','#835933','#2a211f']
  ];
  const nodes=[],routes=[];
  for(let p=0;p<3;p++){
    const base=80+p*160,side=1-p,tip=p*6;
    const loc=(offset,y)=>[base+offset,y];
    const points=[loc(-31,204),loc(31,204),loc(-49,145),loc(49,145),loc(0,87),loc(0,30),loc(0,145)];
    const foot=loc(0,242),jewel=18+p;
    for(let i=0;i<7;i++){
      const id=i===6?jewel:tip+i,art=i===6,branch=paths[p];
      const [name,max,need,desc]=art?[branch.art,1,3,branch.effect]:branch.skills[i];
      const [x,y]=points[i];
      nodes[id]={id,p,i,name,desc,max,need,x,y,art,r:art?19:i===5?20:i===4?17:15}
    }
    // Every junction is shared. A talent never implies a prerequisite on
    // its immediate neighbour. A fork lights up for the whole tier at once.
    function wire(from,to,a,b,gate){
      const pts=[];
      for(let k=0;k<=64;k++){
        const t=k/64,h=1-t;
        pts.push([0,1].map(j=>round(from[j]*h*h*h+3*a[j]*t*h*h+3*b[j]*t*t*h+to[j]*t*t*t)))
      }
      routes.push({pts,p,gate,stem:from===core})
    }
    wire(core,foot,[core[0]-side*59,265],[foot[0],side?286:245],0);
    for(const k of [0,1]){
      const s=k?1:-1;
      wire(foot,points[k],loc(0,222),loc(s*25,224),0);
      wire(points[k],points[k+2],loc(s*47,192),loc(s*49,159),nodes[tip+2].need);
      wire(points[k+2],points[4],loc(s*49,118),loc(s*27,87),nodes[tip+4].need);
      wire(points[k+2],points[6],loc(s*30,145),loc(s*20,145),3)
    }
    wire(points[4],points[5],loc(0,64),loc(0,51),nodes[tip+5].need)
  }
  function star(z,x,y,r,fill,center){
    poly(z,fill,[x,y-r,x+r,y,x,y+r+1,x-r,y]);
    if(center)poly(z,center,[x,y-r+2,x+r-2,y,x,y+r-1,x-r+2,y])
  }
  function orbit(z,x,y,r,ink,from=0,to=tau,ry=r){
    const n=Math.ceil((to-from)*r*1.5);
    z.fillStyle=ink;
    for(let j=0;j<=n;j++){
      const a=lerp(from,to,j/n);z.fillRect(round(x+r*cos(a)),round(y+ry*sin(a)),1,1)
    }
  }
  // The top of each scale is the zero mark. Eleven rank slots sweep
  // clockwise around the glass. The exact count comes from the skill book.
  const brass='#ba8e55',patina='#795740',light='#f5d392',deep='#07141d';
  function compass(z,x,y,rx,ry,angle,ink){
    const a=cos(angle),b=sin(angle),h=rx*.24;
    poly(z,deep,[x+rx*a,y+ry*b,x-h*b,y+h*a,x-rx*a,y-ry*b,x+h*b,y-h*a]);
    for(let s of [-1,1]){
      const px=x+(rx-1)*a*s,py=y+(ry-1)*b*s;
      poly(z,s>0?ink:'#70858a',[px,py,x-(h-1)*b*s,y+(h-1)*a*s,x,y]);
      poly(z,s>0?'#f3b16e':'#ede6c9',[px,py,x+(h-1)*b*s,y-(h-1)*a*s,x,y])
    }
  }
  function dial(z,p,level){
    const {x,y}=nodes[18+p],d=dyes[p],rx=71,ry=92;
    const cap=paths[p].skills.reduce((n,row)=>n+row[1],0);
    glow(z,x,y,84,d[2],.34,123);
    orbit(z,x,y,rx+3,'#8970466b',0,tau,ry+4);
    orbit(z,x,y,rx+1,'#231b1d',0,tau,ry+1);
    orbit(z,x,y,rx,'#987549',0,tau,ry);
    orbit(z,x,y,rx-6,'#63979159',0,tau,ry-7);
    for(let i=0;i<cap;i++){
      const a=tau*i/cap-PI/2;
      const on=i<level;
      if(on){
        for(let j=0;j<2;j++)orbit(z,x,y,rx-j,d[j],a+.036,a+tau/cap-.036,ry-j)
      }
      for(let j=0;j<6;j++){
        const b=a+tau*j/(cap*6),c=cos(b),s=sin(b),len=j===0?7:j===3?4:2;
        line(z,on?d[0]:j?'#695b45':'#b2915e',x+c*rx,y+s*ry,x+c*(rx-len),y+s*(ry-len));
        if(!j)star(z,round(x+c*rx),round(y+s*ry),2,'#11202a',on?light:'#c19455')
      }
    }
    orbit(z,x,y,33,'#9eb4ac3a');
    for(let j=0;j<8;j++){
      const a=tau*j/8;
      const k=j%2?44:34;
      line(z,'#9eb4ac54',x+24*cos(a),y+24*sin(a),x+k*cos(a),y+k*sin(a))
    }
  }
  function vane(z,x,y,side){
    rect(z,'#6d8c8e',x,y,1,14);
    rect(z,'#ffce7b',x,y-1,1,2);
    poly(z,'#b04b3c',[x+side,y+1,x+12*side,y+1,x+8*side,y+3,x+11*side,y+5,x+side,y+5]);
    line(z,'#ec8660',x+side,y+1,x+10*side,y+1)
  }
  function port(z,x,y,side){
    const roof='#14303b',wall='#102430',shade='#0a1923',lamp='#efae66';
    z.save();z.translate(x,y);z.scale(side,1);
    // Two silhouettes identify the departure and arrival quays.
    if(side===1){
      rect(z,wall,-3,-26,9,26);rect(z,roof,-3,-26,3,26);
      rect(z,shade,-6,-21,15,3);
      rect(z,brass,-3,-26,9,5);rect(z,lamp,-1,-26,4,5);
      poly(z,wall,[-7,-26,1,-34,9,-26]);vane(z,1,-42,1);
      for(let i=-3;i<=6;i+=4)rect(z,wall,i,-26,1,5);
      glow(z,1,-24,18,'#ff9c44',.53,10);
      for(let i=0;i<2;i++)rect(z,lamp,2,-13+i*7,1,3)
    }else{
      for(const [u,h,w] of [[1,25,6],[13,14,4],[-9,11,4]]){
        rect(z,wall,u-w,-h,2*w+1,h);rect(z,roof,u-w,-h,w,h);
        poly(z,shade,[u-w-2,-h,u,-h-w-2,u+w+2,-h]);
        for(let i=-2;i<=2;i+=4)rect(z,lamp,u+i,-h+3,1,3)
      }
      vane(z,1,-41,-1)
    }
    for(const [u,v,h] of [[-18,-3,6],[18,-1,7],[27,0,3]]){
      rect(z,wall,u-5,v-h,10,h+3);
      poly(z,shade,[u-7,v-h,u,v-h-5,u+6,v-h]);
      rect(z,lamp,u-2,v-h+2,2,1);
      if(h>=5)rect(z,lamp,u+2,v-h+2,1,3)
    }
    rect(z,shade,-25,0,66,3);rect(z,'#866745',-21,-1,62,1);
    for(const u of [21,31,40])rect(z,shade,u,-4,1,9);
    poly(z,shade,[-23,2,27,2,21,11,10,13,5,27,-4,17,-9,21,-15,10,-19,9]);
    for(const [u,h] of [[-13,7],[-8,13],[-4,8],[5,17],[11,9],[14,4]]){
      rect(z,wall,u,4,3,h);rect(z,roof,u,5,1,h/2)
    }
    line(z,shade,23,11,37,2);line(z,shade,18,11,30,2);
    for(let i=0;i<44;i++)rect(z,wall,39+i,1+sin(i*PI/44)*7-i*.1);
    for(const u of [19,39]){rect(z,lamp,u,-5,2,2);glow(z,u,-4,8,'#ffac53',.56)}
    z.restore()
  }
  let backdrop;
  function firmament(){
    if(backdrop)return backdrop;
    const z=sheet(width,height);
    rect(z,vertical(z,0,height,[[0,'#0d1c28'],[.51,'#102732'],[.69,'#183c46'],[.8,'#365453'],[.92,'#152f3d'],[1,'#0b1c27']]),0,0,width,height);
    // Traces of the celestial meridians behind the three brass dials.
    for(let i=-2;i<=2;i++){
      const x=240+i*158;
      line(z,'#6fa9ae28',x,0,240,268)
    }
    for(const r of [184,237,242,272])orbit(z,240,268,r,'#7eafac24',PI,tau);
    for(const [x,y] of [[42,49],[151,68],[172,17],[208,104],[290,61],[334,32],[385,188],[438,38],[446,87],[26,209],[310,191],[176,101],[126,42],[366,74],[215,216]]){
      speck(z,x,y,1,'#c0dace');glow(z,x,y,6,'#84d8c2',.44)
    }
    // Bands of cloud and the silhouettes of the distant sky islands.
    glow(z,240,243,242,'#dc7b44',.28,27);
    for(let i=0;i<3;i++){
      const c=['#345154','#22404a','#142f3d'][i],y=236+i*14;
      for(let x=0;x<width;x+=2){
        const top=round(y+4*sin(x/13+i*2)+6*sin(x/31-i*2));
        rect(z,c,x,top,2,height-top)
      }
      for(let j=0;j<8;j++){
        const x=(j*103+i*47)%width;
        rect(z,'#f4cb8423',x,y+4,7+j%4*5)
      }
    }
    for(const [x,y,w] of [[149,239,22],[329,246,22],[88,229,17],[359,235,10],[272,240,12]]){
      for(const [i,k] of [[-9,6],[3,9],[8,5]]){
        rect(z,'#1d3940',x+i-2,y-k,5,k);rect(z,'#e3a964',x+i,y-k+1,1,2)
      }
      poly(z,'#19343f',[x-w,y,x+w,y,x+8,y+4,x+4,y+11,x,y+8,x-5,y+15,x-9,y+5])
    }
    port(z,24,264,1);port(z,455,264,-1);
    backdrop=z.canvas;return backdrop
  }
  function wires(z,levels){
    for(const {pts,p,gate} of routes){
      const reached=levels[p]>=gate,lit=reached&&levels[p]>0,d=dyes[p];
      for(const [col,w] of [[deep,5],[reached?d[2]:'#435255',3],[lit?d[0]:reached?'#cfa96a':'#738482',1]]){
        const l=floor(w/2);
        for(let j=1;j<pts.length;j++){
          const [x,y]=pts[j-1],[u,v]=pts[j];
          if(x!==u||y!==v)line(z,col,x-l,y-l,u-l,v-l,w)
        }
      }
      if(gate!==3){
        const [x,y]=pts[32];
        oval(z,deep,x,y,3);oval(z,lit?d[0]:reached?brass:'#637576',x,y,2);
        rect(z,lit?light:deep,x-1,y,3)
      }
    }
  }
  function cinder(z){
    const [x,y]=core;
    glow(z,x,y,45,'#ffc87b',.3,35);
    oval(z,deep,x,y,28);
    orbit(z,x,y,27,patina);orbit(z,x,y,25,light);
    for(let i=0;i<48;i++){
      const a=tau*i/48,u=cos(a),v=sin(a);
      line(z,i%4?patina:light,x+u*24,y+v*24,x+u*(i%4?23:20),y+v*(i%4?23:20))
    }
    for(let i=0;i<8;i++){
      const a=tau*i/8,u=cos(a),v=sin(a),s=i%2?15:23;
      poly(z,i%2?'#35565c':'#8da691',[x+u*s,y+v*s,x-v*5,y+u*5,x,y]);
      poly(z,i%2?'#243942':'#47656a',[x+u*s,y+v*s,x+v*5,y-u*5,x,y]);
      if(i%2===0)star(z,x+round(u*27),y+round(v*27),4,brass,light)
    }
  }
  function crest(z,x,y,p,mid,gold){
    for(const s of [-1,1]){
      if(p===0){
        // The rising sun, a flared chapel bell and a wind-carved wing.
        for(const [k,h] of [[23,-17],[34,-10],[38,1],[31,12]]){
          const u=x+s*17,v=y+h/2;
          poly(z,mid,[u,v-4,x+s*k,y+h,u,v+4]);line(z,gold,u,v-4,x+s*k,y+h)
        }
      }else if(p===1){
        poly(z,mid,[x+s*16,y-13,x+s*22,y-8,x+s*25,y+1,x+s*33,y+5,x+s*28,y+8,x+s*16,y+10]);
        line(z,gold,x+s*23,y-7,x+s*26,y+1);
        line(z,gold,x+s*26,y+1,x+s*33,y+5);
        line(z,mid,x+s*26,y+10,x+s*20,y+14);
        star(z,x+s*28,y+12,2,gold)
      }else{
        for(let j=0;j<3;j++){
          const h=y+6*j-8,k=x+s*(40-j*5);
          poly(z,mid,[x+s*17,h-1,k,h-6,x+s*23,h+2,x+s*12,h+7]);
          line(z,gold,x+s*17,h-1,k,h-6)
        }
      }
    }
  }
  function socket(z,n,levels,rank,active){
    const {x,y,id,p,need,r,max,i,art}=n,d=dyes[p];
    const locked=levels[p]<need,bright=!!rank,major=i===5||art;
    const gold=locked?'#84908a':bright?light:d[0];
    const mid=locked?'#394f54':bright?'#aa7142':d[2];
    if(!locked)glow(z,x,y,r+15,d[1],bright?.36:.15);
    if(i===5)crest(z,x,y,p,locked?patina:mid,locked?brass:gold);
    if(art){
      star(z,x,y,r+7,deep);star(z,x,y,r+5,gold,d[2])
    }
    oval(z,deep,x,y,r+2);oval(z,mid,x,y,r+1);oval(z,deep,x,y,r);
    orbit(z,x,y,r,gold,PI+.22,tau-.22);
    if(bright)orbit(z,x,y,r,gold,0,PI);
    oval(z,locked?'#101f2c':d[3],x,y,r-2);
    if(major||bright)orbit(z,x,y,r-3,bright?d[0]:mid);
    if(major){
      for(const s of [-1,1])star(z,x+s*r,y,3,deep,gold);
      star(z,x,y-r,4,mid,gold)
    }
    if(bright)glow(z,x,y,r,d[1],.32);
    z.save();z.translate(x-12,y-12);drawMasteryIcon(z,id,locked);z.restore();
    const b=y+r;
    if(locked){
      rect(z,deep,x-4,b-3,9,8);rect(z,deep,x-3,b-6,7,5);
      rect(z,'#cba873',x-2,b-5,5,1);
      for(const s of [-1,1])rect(z,'#cba873',x+s*2,b-4,1,3);
      rect(z,'#96744c',x-3,b-2,7,6);rect(z,'#d5b682',x-3,b-2,7,2);
      rect(z,deep,x,b,1,3)
    }else if(art){
      if(active){
        star(z,x,y-r,5,'#f6bb59','#fffacd');glow(z,x,y-r,12,'#ffad35',.52);
        poly(z,'#a7352c',[x-5,b-4,x+5,b-4,x+5,b+10,x,b+6,x-5,b+10]);
        rect(z,'#e4503c',x-4,b-3,6,8);rect(z,light,x-6,b-5,13);
        speck(z,x,b,2,light)
      }
    }else for(let j=0;j<max;j++){
      const u=x+(j-(max-1)/2)*8,v=b-round(abs(u-x)*.24);
      star(z,u,v,5,deep);star(z,u,v,3,j<rank?'#ffde77':'#cfa669',j<rank?'#fffee2':'#16222b');
      if(j<rank)glow(z,u,v,6,'#ffad30',.48)
    }
  }
  function poster(g){
    const z=sheet(width,height),levels=paths.map((_,i)=>g.build.ranks.slice(6*i,6*i+6).reduce((a,v)=>a+v,0));
    z.drawImage(firmament(),0,0);
    levels.forEach((value,p)=>dial(z,p,value));
    wires(z,levels);cinder(z);
    for(const node of nodes)socket(z,node,levels,node.art?+(levels[node.p]>=node.need):g.build.ranks[node.id],g.build.art===node.p);
    return {canvas:z.canvas,levels}
  }
  function frame(z,t,map,selected,hover=-1,since=-1,still=false){
    z.drawImage(map.canvas,0,0);
    if(!still){
      for(const [i,{pts,p,gate,stem}] of routes.entries()){
        if(map.levels[p]<gate||(!map.levels[p]&&!stem))continue;
        if(stem&&p===1)continue;
        const at=(t*.44+i*.347)%1,[x,y]=pts[round(14+at*34)];
        glow(z,x,y,5,dyes[p][1],.45*sin(at*PI));
        rect(z,dyes[p][0],x,y)
      }
    }
    const {x,y,r,p}=nodes[selected],s=still?0:round(sin(t*3));
    const [u,v]=core;
    compass(z,u,v,24,24,Math.atan2(y-v,x-u),'#e05239');
    oval(z,deep,u,v,6);oval(z,brass,u,v,5);oval(z,'#b73d32',u,v,4);
    star(z,u,v,3,'#ff8837',light);
    if(hover>=0&&hover!==selected){
      const {x,y,r}=nodes[hover];
      orbit(z,x,y,r+3,'#fff0bc');glow(z,x,y,24,'#ffc478',.24)
    }
    orbit(z,x,y,r+4,'#fff8ca');
    for(let j=0;j<4;j++){
      const a=PI*(j*.5+.25),v=r+7+s;
      const i=round(x+v*cos(a)),k=round(y+v*sin(a));
      orbit(z,x,y,v,light,a-.28,a+.28);
      star(z,i,k,4,deep);star(z,i,k,3,light,'#fffde1');
      glow(z,i,k,8,'#ffc663',.46)
    }
    if(since>=0&&since<.64&&!still){
      const u=since/.64;
      glow(z,x,y,60,dyes[p][0],.9*(1-u));
      z.globalAlpha=1-u;
      orbit(z,x,y,r+u*35,'#ffe190');
      for(let j=0;j<16;j++){
        const a=PI*j/8,d=r+u*(21+j%5*7);
        speck(z,x+d*cos(a),y+d*sin(a),j%3?0:1,'#ffefa7')
      }
      z.globalAlpha=1
    }
  }
  function emblem(node){
    const z=sheet(124,74),d=dyes[node.p],x=62,y=37;
    glow(z,x,y,56,d[1],.17,35);
    for(const s of [-1,1]){
      line(z,patina,x+24*s,y,x+59*s,y);
      star(z,x+55*s,y,3,brass,light);
      for(let j=0;j<3;j++)rect(z,j===0?light:brass,x+(39+j*3)*s,y-3+j,1,7-j*2)
    }
    oval(z,deep,x,y,34);orbit(z,x,y,33,patina);orbit(z,x,y,31,light);orbit(z,x,y,26,brass);
    for(let i=0;i<48;i++){
      const a=tau*i/48,u=cos(a),v=sin(a),k=i%3?30:28;
      line(z,i%3?patina:light,x+round(u*31),y+round(v*31),x+round(u*k),y+round(v*k));
      if(i%12===0)star(z,x+round(u*31),y+round(v*31),5,brass,light)
    }
    oval(z,d[3],x,y,24);glow(z,x,y,26,d[1],.27);
    z.translate(x-24,y-24);z.scale(2,2);drawMasteryIcon(z,node.id);
    z.canvas.setAttribute('aria-hidden','true');return z.canvas
  }
  return {nodes,width,height,poster,frame,emblem}
})();
