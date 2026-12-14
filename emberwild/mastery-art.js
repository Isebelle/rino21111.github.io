'use strict';
// Three constellations grow from one Cinder. The positions also drive the
// HTML targets and arrow-key navigation, so the drawing has no hidden hit map.
const masteryArt=(()=>{
  const width=480,height=306,core=[240,268];
  const dyes=[
    ['#ff9961','#ed552d','#612436','#2d1424'],
    ['#8bf5e7','#2dcfc7','#18566c','#151b30'],
    ['#ffd675','#ffad31','#72402b','#25192a']
  ];
  const nodes=[],routes=[];
  for(let p=0;p<3;p++){
    const base=80+p*160,side=1-p,tip=p*6;
    const loc=(offset,y)=>[base+offset+round(side*(y-28)*.116),y+round(-side*offset*.128)];
    const points=[loc(-31,204),loc(31,204),loc(-49,145),loc(49,145),loc(0,87),loc(0,30),loc(0,145)];
    const foot=loc(0,235),jewel=18+p;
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
    wire(core,foot,[core[0]-side*59,265],[foot[0],side?290:245],0);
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
  // One static, unlettered layer keeps the copper engraving and sky off
  // the animation path even when every skill is lit.
  let backdrop;
  function firmament(){
    if(backdrop)return backdrop;
    const z=sheet(width,height),rand=randomSeed(8773);
    rect(z,vertical(z,0,height,[[0,'#121021'],[.47,'#1e182f'],[.8,'#282038'],[1,'#25172d']]),0,0,width,height);
    glow(z,235,278,214,'#5c426f',.48,95);
    for(let p=0;p<3;p++){
      const {x,y}=nodes[18+p],d=dyes[p];
      glow(z,x,y,104,d[2],.4,158);
      for(const r of [65,69,92]){
        orbit(z,x,y,r,'#b9a3aa23',0,tau,r*1.23)
      }
      for(let n=0;n<60;n++){
        const a=tau*n/60,r=n%5?65:62;
        line(z,'#d5b28d55',x+r*cos(a),y+1.23*r*sin(a),x+67*cos(a),y+82*sin(a))
      }
      for(let j=0;j<4;j++){
        const a=PI*(.25+j*.5);
        star(z,round(x+65*cos(a)),round(y+80*sin(a)),3,'#80615e','#efd695')
      }
    }
    for(let i=0;i<620;i++){
      const x=round(rand(3,width-3)),y=round(rand(0,height)),p=i%3;
      if(i%28===0){
        speck(z,x,y,1,dyes[p][0]+'90');glow(z,x,y,6,dyes[p][1],.36)
      }else rect(z,['#ffebad63','#b4dfe070','#fca48566','#f2d4fa40'][i%4],x,y)
    }
    for(const s of [-1,1]){
      for(let k=0;k<3;k++){
        const off=k*13;
        for(let x=0;x<200;x++){
          const h=round(219+off+x*.36+8*sin(x/27+k*7)+rand(-2,2)),xx=s<0?x:479-x;
          rect(z,['#33273b','#281e35','#181425'][k],xx,h,1,height-h);
          if(rand()<.15)line(z,'#a25d6244',xx,h,xx+2,h-1)
        }
      }
      // The broken silhouettes of the isles frame the seed.
      for(let j=0;j<3;j++){
        const x=240+s*(210-j*74),y=239+j*25;
        oval(z,'#201a2c',x,y,18,4);
        for(let k=-16;k<=16;k++){
          const h=rand(4,21)*(1-abs(k)/21);
          rect(z,'#191528',x+k,y,1,h);
          if(k%3===0)rect(z,'#56364a',x+k,y,1,rand(0,h*.5))
        }
        for(let k=-1;k<=1;k++){
          const u=x+7*k,b=y-12+abs(k)*4;
          rect(z,'#1c1829',u-3,b,6,y-b);
          poly(z,'#1c1829',[u-4,b,u,b-(k?4:10),u+4,b]);
          rect(z,'#e89e6f',u-1,b+2,1,2)
        }
        glow(z,x,y,16,'#b34f3d',.35,7)
      }
    }
    backdrop=z.canvas;return backdrop
  }
  function wires(z,levels){
    for(const {pts,p,gate} of routes){
      const reached=levels[p]>=gate,lit=reached&&levels[p]>0,d=dyes[p];
      // Outline, inset copper and a bright central filament.
      for(const [col,w] of [['#130f21',5],[reached?d[2]:'#453746',3],[lit?d[0]:reached?'#c7a476':'#7b6972',1]]){
        const l=floor(w/2);z.fillStyle=col;
        for(let j=1;j<pts.length;j++){
          const [x,y]=pts[j-1],[u,v]=pts[j];
          if(abs(x-u)+abs(y-v)>1)line(z,col,x-l,y-l,u-l,v-l,w);
          else z.fillRect(x-l,y-l,w,w)
        }
      }
      if(gate!==3){
        const [x,y]=pts[32];
        star(z,x,y,3,lit?d[0]:'#8d6e64',lit?'#fff6cf':'#1b1320')
      }
    }
  }
  function cinder(z){
    const [x,y]=core;
    glow(z,x,y,54,'#ff8740',.45,35);
    for(const s of [-1,1]){
      for(let j=0;j<3;j++){
        const a=x+s*20,b=y+6*j;
        poly(z,j===0?'#daa46a':'#966044',[a,b,a+24*s-j*s*5,b-6,a+s*10,b+4,a,b+4]);
        line(z,'#ffd887',a,b,a+24*s-j*s*5,b-6)
      }
    }
    oval(z,'#0e0b1c',x,y,25);
    orbit(z,x,y,24,'#ae744d');orbit(z,x,y,21,'#edb271');
    for(let i=0;i<8;i++)star(z,x+round(23*cos(PI*i/4)),y+round(23*sin(PI*i/4)),i%2?2:3,'#f4c578','#fff2ac');
    glow(z,x,y,23,'#ff8322',.62);
    poly(z,'#ff8126',[x,y-16,x+10,y,x,y+17,x-10,y]);
    poly(z,'#d23f27',[x,y+16,x+10,y,x+5,y-2,x,y+4,x-10,y]);
    poly(z,'#ffed89',[x,y-16,x-10,y,x-3,y-2,x,y+6]);
    poly(z,'#ffbf36',[x,y-14,x+8,y,x,y+6]);
    speck(z,x,y-2,5,'#ffe571');speck(z,x,y-2,3,'#fffee5');
    star(z,x,y+30,4,'#bc7f51','#fff9bc')
  }
  function socket(z,n,levels,rank,active){
    const {x,y,id,p,need,r,max,i,art}=n,d=dyes[p];
    const locked=levels[p]<need,bright=!!rank,major=i===5||art;
    const gold=locked?'#897387':bright?'#ffe29b':d[0];
    const mid=locked?'#514254':bright?'#cc833c':d[2];
    if(!locked)glow(z,x,y,r+19,d[1],bright?.47:.2);
    if(i===5)for(const s of [-1,1]){
      for(let j=0;j<3;j++){
        const h=y+5*j-8,k=x+s*(38-j*5);
        poly(z,mid,[x+s*17,h-1,k,h-6,x+s*23,h+3,x+s*12,h+7]);
        line(z,gold,x+s*17,h-1,k,h-6)
      }
    }
    if(art){
      star(z,x,y,r+7,'#110c1b');star(z,x,y,r+5,gold,d[2])
    }
    oval(z,'#0e0918',x,y,r+2);oval(z,mid,x,y,r+1);oval(z,'#2c1d31',x,y,r);
    orbit(z,x,y,r,gold,PI+.22,tau-.22);
    if(bright)orbit(z,x,y,r,gold,0,PI);
    oval(z,locked?'#171525':d[3],x,y,r-2);
    if(major||bright)orbit(z,x,y,r-3,bright?d[0]:mid);
    if(major){
      for(const s of [-1,1])star(z,x+s*r,y,3,'#221729',gold);
      star(z,x,y-r,4,mid,gold)
    }
    if(bright)glow(z,x,y,r,d[1],.47);
    z.save();z.translate(x-12,y-12);z.globalAlpha=locked?.64:1;drawMasteryIcon(z,id);z.restore();
    const b=y+r;
    if(locked){
      // The small clasp is separate from the artwork, including on phones.
      rect(z,'#181222',x-5,b-3,11,10);
      rect(z,'#181222',x-3,b-6,7,5);
      rect(z,'#d0b99c',x-2,b-5,5,1);
      for(const s of [-1,1])rect(z,'#d0b99c',x+s*2,b-4,1,3);
      rect(z,'#a58879',x-3,b-2,7,6);rect(z,'#ecd4a5',x-3,b-2,7,2);
      rect(z,'#291b2a',x,b,1,3)
    }else if(art){
      if(active){
        star(z,x,y-r,5,'#f6bb59','#fffacd');
        glow(z,x,y-r,12,'#ffad35',.67)
      }
    }else for(let j=0;j<max;j++){
      const u=x+(j-(max-1)/2)*8,v=b-round(abs(u-x)*.24);
      star(z,u,v,5,'#100d1e');star(z,u,v,3,j<rank?'#ffde77':'#b09272',j<rank?'#ffffc5':'#21162a');
      if(j<rank)glow(z,u,v,6,'#ffad30',.56)
    }
  }
  function poster(g){
    const z=sheet(width,height),levels=paths.map((_,i)=>g.build.ranks.slice(6*i,6*i+6).reduce((a,v)=>a+v,0));
    z.drawImage(firmament(),0,0);wires(z,levels);cinder(z);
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
      for(let i=0;i<26;i++){
        const u=(t*.12+i*.371)%1,x=round(10+(i*169)%460+sin(t+i)*3),y=round(300-u*292);
        glow(z,x,y,4,dyes[i%3][0],.45*sin(u*PI));rect(z,'#ffe5a480',x,y)
      }
      glow(z,...core,25,'#ff9337',.2+.14*sin(t*2.4))
    }
    if(hover>=0&&hover!==selected){
      const {x,y,r}=nodes[hover];
      orbit(z,x,y,r+3,'#fff0bc');glow(z,x,y,24,'#ffc478',.24)
    }
    const {x,y,r,p}=nodes[selected],s=still?0:round(sin(t*4));
    for(let j=0;j<4;j++){
      const a=PI*(j*.5+.25),v=r+5+s;
      orbit(z,x,y,v,'#ffe8aa',a-.29,a+.29);
      const u=round(x+v*cos(a)),w=round(y+v*sin(a));
      star(z,u,w,3,'#ffcf67','#fffbc2');glow(z,u,w,8,'#ffb852',.6)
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
    const z=sheet(108,62),d=dyes[node.p];
    glow(z,54,31,48,d[1],.34,32);
    for(const s of [-1,1]){
      line(z,'#79504c',54+24*s,31,54+48*s,31);
      star(z,54+44*s,31,3,'#c58a56','#ffeec2');
      star(z,54+35*s,31,2,d[0])
    }
    orbit(z,54,31,28,'#916549');orbit(z,54,31,24,'#cf9361');
    for(let i=0;i<24;i++){
      const a=tau*i/24;
      star(z,54+round(27*cos(a)),31+round(27*sin(a)),i%6?1:4,'#e8ba74',i%6?null:'#fff1b3')
    }
    oval(z,d[3],54,31,22);glow(z,54,31,26,d[1],.48);
    z.translate(30,7);z.scale(2,2);drawMasteryIcon(z,node.id);
    z.canvas.setAttribute('aria-hidden','true');return z.canvas
  }
  return {nodes,width,height,poster,frame,emblem}
})();
