'use strict';
// Three depths of masonry. The high clerestory passes slowly, the casting
// equipment stays fixed to the floor, and the canal runs under the bridge.
const castingArt=(()=>{
  const calm=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  const dark='#100e20',iron='#20182a',reed='#41283a',rust='#91453b',copper='#c57643',
    gilt='#ffa848',hot='#ffe79b',ice='#97f2d7',aqua='#45a9ac',sides=[-1,1];
  // Only the two bays, three bell states and a few common details are baked.
  // No texture is indexed by a world coordinate, a clock or a keeper ID.
  const pieces=new Map();
  function plate(key,w,h,ox,oy,paint){
    if(!pieces.has(key)){
      const z=sheet(w,h);
      z.translate(ox,oy);paint(z);pieces.set(key,z.canvas)
    }
    return pieces.get(key)
  }
  function arch(z,col,x,y,r,base){
    oval(z,col,x,y,r);rect(z,col,x-r,y,r*2+1,base-y)
  }
  function nail(z,x,y,edge=copper){
    rect(z,dark,x-1,y-1,4,4);rect(z,edge,x-1,y-1,3,2);rect(z,reed,x,y,2,2)
  }
  function beam(z,x,y,w,edge=rust){
    rect(z,dark,x,y,w,9);rect(z,edge,x,y,w,2);rect(z,reed,x,y+2,w,2);
    rect(z,edge,x,y+6,w);
    for(let j=6;j<w-5;j+=17)nail(z,x+j,y+4,edge)
  }
  function chain(z,x,y,end,cool=false){
    rect(z,dark,x-1,y,3,end-y);
    for(let j=y;j<end-3;j+=8){
      rect(z,dark,x-3,j,7,6);rect(z,cool?'#3b5d6c':'#865046',x-2,j,5,5);
      rect(z,dark,x-1,j+1,3,3);rect(z,cool?'#569099':copper,x-2,j,1,2);
      rect(z,cool?'#336073':rust,x,j+4,1,5)
    }
  }
  function brickArch(z,x,y,r,w,cool){
    const palette=cool?['#244154','#29354f','#2f4858','#354552']:['#552e3a','#46243a','#62333a','#482837'];
    const n=round(PI*(r+w/2)/(w*1.25));
    for(let j=0;j<n;j++){
      const a=PI*j/n,b=a+PI/n-.018;
      const pt=(s,i)=>[x+s*cos(i),y-s*sin(i)];
      poly(z,palette[(j*3)%4],[...pt(r,a),...pt(r+w,a),...pt(r+w,b),...pt(r,b)]);
      line(z,cool?'#416578':'#8a493e',...pt(r,a),...pt(r,b))
    }
  }
  function bay(cool){
    return plate('bay'+cool,288,338,144,112,z=>{
      const rnd=randomSeed(cool?2138:3789);
      const mid=cool?'#1e3347':'#362438',light=cool?'#476d7f':'#a2523d',accent=cool?ice:gilt;
      // Tracery in the high windows silhouettes the far-off foundry roofs.
      rect(z,'#17162b',-144,-112,288,338);
      for(let j=0;j<27;j++)for(let i=0;i<11;i++){
        const x=-156+29*i+14*(j%2),y=-111+j*13;
        rect(z,rnd()>.45?mid:iron,x,y,28,12);rect(z,'#ffffff0a',x+1,y,rnd(6,23))
      }
      arch(z,dark,0,79,128,220);brickArch(z,0,79,110,15,cool);
      const glass=vertical(z,-37,190,cool?[[0,'#162d4a'],[.46,'#297082'],[.79,'#8ebda2'],[1,'#304258']]:
        [[0,'#422344'],[.42,'#9e4248'],[.82,'#fc9752'],[1,'#6e3044']]);
      arch(z,glass,0,79,107,220);
      for(const x of [-78,-26,26,78]){
        const top=abs(x)>50?35:1;
        for(let j=top;j<157;j+=19){
          line(z,'#271a364d',x-24,j,x+24,j+19);
          line(z,'#271a364d',x+24,j,x-24,j+19)
        }
      }
      for(let i=0;i<16;i++){
        const x=-107+i*14;let y=117+rnd(-23,30);
        rect(z,mid,x,y,14,180-y);
        if(i%4===1){
          rect(z,mid,x+2,y-46,9,47);rect(z,mid,x,y-46,13,5);
          rect(z,light,x+2,y-39,8,2);rect(z,mid,x+1,y-27,11,4)
        }else poly(z,mid,[x,y,x+7,y-rnd(7,26),x+14,y]);
        for(let v=y+6;v<164;v+=11)if(rnd()>.25)rect(z,accent,x+3,v,3,4)
      }
      for(let k=-2;k<=2;k++){
        const u=k*52;
        rect(z,iron,u-4,-24+(abs(k)===2?76:abs(k)*9),9,203);
        rect(z,light,u-4,-24+(abs(k)===2?76:abs(k)*9),1,203)
      }
      for(let j=0;j<7;j++){
        const y=12+22*j,r=y>=79?107:floor(Math.sqrt(107**2-(y-79)**2));
        rect(z,iron,-r,y,2*r,2);rect(z,light,-r,y+2,2*r)
      }
      // Lantern walk above the smoke, intentionally too fine to be a ledge.
      for(let i=-108;i<=108;i+=12)rect(z,dark,i,144,2,13);
      for(const y of [144,151,157])rect(z,dark,-108,y,217,y===157?5:1);
      for(const d of sides){
        const x=123*d;
        line(z,iron,d*130,183,d*55,157,5);
        rect(z,dark,x-18,73,37,146);rect(z,mid,x-14,73,29,146);
        rect(z,light,x-14*d,77,1,142);rect(z,light,x-8*d,77,1,142);
        for(const v of [71,79,136,193])beam(z,x-19,v,39,light);
        for(const v of [92,103,114])rect(z,light,x-3,v,7,1);
        line(z,dark,d*105,12,0,-18,3);
        for(let j=0;j<3;j++){
          const px=d*(61-20*j);
          poly(z,cool?'#73ffd510':'#ffb34e12',[px,32,px+15,32,px-43,197,px-92,197])
        }
      }
      glow(z,0,103,137,cool?'#33eac4':'#ff6226',.26);
      rect(z,vertical(z,104,213,[[0,'#271c3700'],[.78,mid+'ca'],[1,dark]]),-144,104,288,116)
    })
  }
  function cog(r,cool){
    // These wheels have eight identical arms. Cache one eighth of a turn.
    return rotatingSprite(r+6,8,24,(z,a)=>{
      const rim=cool?'#32647a':'#7d3f43',face=cool?'#6ba3a2':'#c57746';
      for(let j=0;j<32;j++){
        const p=a+j*tau/32,q=p+tau/32;
        const point=(angle,rad)=>[cos(angle)*rad,sin(angle)*rad];
        if(j%4===0){
          line(z,dark,-4,-4,cos(p)*r-4,sin(p)*r-4,9);
          line(z,rim,-2,-2,cos(p)*r-2,sin(p)*r-2,5);
          line(z,face,0,0,...point(p,r))
        }
        if(cool||j%2===0){
          const x=(r-1)*cos(p),y=(r-1)*sin(p);
          rect(z,dark,x-4,y-4,9,9);rect(z,rim,x-3,y-3,6,6);rect(z,face,x-3,y-3,6,1)
        }
        for(const [s,col,w] of [[r-7,dark,10],[r-7,rim,6],[r-5,face,1],[r-10,face,1]]){
          line(z,col,s*cos(p)-floor(w/2),s*sin(p)-floor(w/2),
            s*cos(q)-floor(w/2),s*sin(q)-floor(w/2),w)
        }
        if(j%4===0)nail(z,...point(p,r-7),face)
      }
      for(const [s,col] of [[16,dark],[13,rim],[12,iron],[8,face],[6,rim],[3,dark]])oval(z,col,0,0,s)
    })
  }
  const drive=cog(56,false),fly=cog(32,false),waterwheel=cog(61,true);
  // The same gantry carries the chain drive on the west and the millrace
  // gates on the east. Slack chains and red shift pennants mark each bay.
  function truss(cool){
    return plate('truss'+cool,322,334,161,112,z=>{
      const edge=cool?'#456e73':'#8b493a';
      for(const d of sides){
        const x=d*137;
        line(z,dark,x-6,102,x-d*81-6,10,13);
        line(z,edge,x-6,102,x-d*81-6,10,2);
        rect(z,dark,x-11,-112,23,333);rect(z,reed,x-8,-112,17,332);
        rect(z,iron,x-5,-112,10,332);rect(z,edge,x-10*d,-112,1,330);
        for(const y of [-76,-20,33,90,97,165,207])beam(z,x-14,y,29,edge);
        for(const j of [44,63,135])nail(z,x,j,edge);
        for(const y of [8,-35,-77])line(z,iron,x-3,y,-3,y-47,6);
        for(let j=0;j<13;j++){
          const u=j/13,v=(j+1)/13;
          const y=f=>-4+22*f+22*sin(f*PI);
          line(z,iron,d*137*u,y(u),d*137*v,y(v),2)
        }
        const b=x-d*24;
        rect(z,iron,b-1,9,3,38);
        poly(z,'#672139',[b-8,39,b+9,39,b+6,83,b,74,b-5,85]);
        poly(z,'#9c3541',[b-6,42,b,41,b+1,70,b-4,78]);
        rect(z,copper,b-8,40,17,2);
        poly(z,copper,[b,50,b+4,56,b,64,b-4,56]);rect(z,'#663140',b-1,54,3,5)
      }
      beam(z,-148,3,297,edge);beam(z,-148,-39,297,edge)
    })
  }
  function race(z,u,v,t){
    const x=u-11,y=v+50;
    rect(z,'#164459',x,v,23,186-v);
    for(let i=0;i<13;i++){
      const a=x+2*i-1;
      rect(z,i%4?'#327a8c':'#6ebcaf',a,v,1,185-v);
      const f=(t*.92+i*.381)%1;
      rect(z,i%3?'#8fc5c7':'#b2f1da',a,v+f*(173-v),1,i%3?8:12)
    }
    for(let i=0;i<16;i++){
      const p=(i*.31+t*1.32)%1;
      const a=u+(i%2?1:-1)*p*(10+i),b=184-sin(p*PI)*(i%7+3);
      oval(z,i%2?'#7cc8bc':'#436c87',a,b,3-p,3-p)
    }
    glow(z,u,y,45,'#45e4c9',.19,95)
  }
  function works(z,x,t,cool,odd){
    z.drawImage(truss(cool),x-161,-112);
    const d=odd?-1:1;
    if(cool){
      const u=x+d*63;
      race(z,u,51,t);
      rect(z,dark,u-17,30,35,22);
      arch(z,'#31516a',u,34,13,50);arch(z,'#1a223a',u,34,10,51);
      for(let j=-8;j<=8;j+=4)rect(z,'#4d7080',u+j,36,1,14);
      rect(z,'#569391',u-13,50,27,2);
      waterwheel(z,x+d*15,133,t*d*.31);
      chain(z,x-d*80,-20,146,true);
      const a=x-d*80;beam(z,a-9,142,19,'#476c6d');rect(z,iron,a-6,151,13,30)
    }else{
      const loop=plate('chain',7,344,3,0,z=>chain(z,0,0,344));
      for(const side of sides){
        const v=(8-round(t*17*side)%8)%8;
        z.drawImage(loop,0,v,7,330,x+d*21+side*53-3,-112,7,330)
      }
      drive(z,x+d*21,93,t*.32);
      fly(z,x-d*55,60,-t*.56);
      const arm=x+d*21+round(35*cos(t*.32)),y=93+round(35*sin(t*.32));
      line(z,dark,arm-4,y-4,x-4,182,9);line(z,rust,arm-2,y-2,x-2,182,4);
      line(z,copper,arm-1,y-1,x-1,182);
      oval(z,dark,arm,y,7);oval(z,rust,arm,y,5);nail(z,arm,y);
      const bearing=plate('bearing',53,46,26,-172,z=>{
        poly(z,dark,[-25,217,-12,180,12,180,25,217]);
        poly(z,reed,[-21,217,-10,181,9,181,21,217]);
        beam(z,-24,201,49);beam(z,-17,190,35);
        for(const [r,c] of [[13,dark],[10,rust],[9,reed],[6,dark],[4,copper]])oval(z,c,0,186,r);
        nail(z,0,186)
      });
      z.drawImage(bearing,x-26,172)
    }
  }
  // The mould and the finished bell share a profile, including the flared lip.
  // Trace the mould from its crown to its mouth, one scan line per art pixel.
  function radius(y){
    if(y<69)return round(11+29*Math.sqrt(1-((y-69)/21)**2));
    if(y<142)return round(40+1.7*(y-69)/73+17*((y-69)/73)**3);
    return round(59+13*smooth(141,154,y)-4*smooth(155,162,y))
  }
  function band(z,y,r,col,depth=1){
    for(let i=-r;i<=r;i++){
      const p=y+round(5*(1-(i/r)**2));
      rect(z,col,i,p,1,depth)
    }
  }
  function bell(stage){
    const metal=[
      [dark,'#482938','#744243','#482536','#302137','#1b162c','#3f2531','#1f1a2c','#89423a'],
      ['#831c32','#fa5229','#ffaf37','#ff781f','#ef4221','#ba2724','#ee3b1c','#f55c22','#ffad29'],
      ['#421e32','#af5d3d','#efad54','#bf7139','#904039','#552a37','#81443b','#4a283a','#bd713d']
    ][stage];
    const edge=[copper,hot,gilt][stage],lineColor=[rust,gilt,'#df8842'][stage];
    const pit=[dark,'#922239','#4e2637'][stage];
    return plate('bell'+stage,168,156,84,-26,z=>{
      const rnd=randomSeed(5392);
      for(const d of sides){
        oval(z,dark,d*11,46,11,14);oval(z,metal[2],d*11,46,9,12);
        oval(z,metal[4],d*11,46,8,11);oval(z,metal[0],d*11,46,5,7)
      }
      rect(z,metal[3],-5,32,11,27);rect(z,metal[2],-4,33,3,21);rect(z,metal[0],3,32,3,21);
      oval(z,dark,0,160,71,11);oval(z,pit,0,160,69,9);
      oval(z,metal[4],0,162,61,5);oval(z,dark,0,162,55,5);
      for(let y=48;y<=159;y++){
        const r=radius(y),p=(y-48)/112;
        rect(z,pit,-r-2,y,2*r+5);
        const stops=[-1,-.94,-.77,-.62,-.38,.19,.53,.71,.94,1];
        for(let j=0;j<9;j++){
          const a=round(stops[j]*r),b=round(stops[j+1]*r);
          rect(z,metal[j],a,y,b-a+Number(j===8))
        }
        // Broken facets, oxidised bronze and a line of reflected gold.
        for(let j=0;j<4;j++){
          const u=rnd(-.9,.9);
          rect(z,j%2?'#ffd67522':'#33102734',round(r*u),y,rnd(1,6))
        }
        if(rnd()>.24)rect(z,edge,-round(r*(.735+.04*p)),y,1+round(p*2));
        if(y>80&&y<140)rect(z,'#30112a56',-r,y,2*r+1)
      }
      for(const h of [53,64,75,130,138,150,155]){
        const r=radius(h)+2;
        band(z,h-2,r,pit,6);band(z,h-1,r,lineColor,3);
        band(z,h-1,r-1,edge);band(z,h,r,metal[3])
      }
      // Beadwork at the neck, hammer marks around the skirt.
      for(let j=-6;j<=6;j++){
        const q=j/6,x=round(q*39),y=74-round(4*q*q);
        oval(z,pit,x,y,2);rect(z,edge,x-1,y-1,2,2);
        const u=round(60*q),v=149-round(5*q*q);
        poly(z,metal[0],[u-4,v-3,u+4,v-3,u,v+2]);line(z,edge,u-3,v-3,u,v+1)
      }
      for(const d of sides){
        const path=[22,106,30,99,32,88,36,85,37,99,30,108,39,108,34,113,44,123,34,121,27,114,25,124,20,118];
        poly(z,metal[1],path.map((n,i)=>i%2?n:n*d));
        for(let i=0;i<4;i++)line(z,lineColor,d*(23+4*i),100+i*4,d*(29+3*i),94+i*5)
      }
      // The marshal's crown in a twelve-rayed sun, from the keep lintel.
      for(let j=0;j<12;j++){
        const a=j*PI/6;
        poly(z,lineColor,[18*cos(a-.19),106+18*sin(a-.19),25*cos(a),106+25*sin(a),
          18*cos(a+.19),106+18*sin(a+.19)])
      }
      for(const [r,c] of [[21,pit],[19,edge],[18,lineColor],[16,metal[3]],[15,pit],[13,metal[0]]])oval(z,c,0,106,r);
      poly(z,edge,[-11,100,-5,105,0,97,5,105,11,100,7,111,-7,111]);
      rect(z,edge,-7,112,15,2);rect(z,stage===1?'#fff9ca':'#ae3337',-1,104,3,4);
      if(!stage){
        // Unfilled sections of the shell are held by transverse wedges.
        for(const d of sides)for(let j=0;j<3;j++){
          const x=d*[39,42,58][j],y=[68,98,137][j];
          rect(z,dark,x-5,y-6,11,15);rect(z,reed,x-4,y-5,9,12);
          rect(z,rust,x-4,y-5,9);nail(z,x,y)
        }
        for(const y of [61,126]){
          const r=radius(y)+7;band(z,y,r,dark,7);band(z,y+1,r,reed,4);
          for(const d of sides)nail(z,round(r*.7)*d,y+5)
        }
      }
    })
  }
  function mouldFrame(){
    return plate('frame',384,334,192,112,z=>{
      arch(z,dark,0,94,166,219);
      brickArch(z,0,94,142,20,false);
      arch(z,vertical(z,-48,215,[[0,'#33142d'],[.5,'#862c34'],[1,'#281b33']]),0,94,140,218);
      for(let j=0;j<36;j++){
        const a=j*tau/36;
        poly(z,'#601e36',[50*cos(a),91+50*sin(a),135*cos(a+.077),91+135*sin(a+.077),
          135*cos(a+.14),91+135*sin(a+.14)])
      }
      for(const d of sides){
        const u=d*109;
        chain(z,d*79,-107,100);
        rect(z,dark,u-12,-110,25,329);rect(z,reed,u-9,-110,19,328);
        rect(z,rust,u-d*9,-110,2,328);rect(z,iron,u-4,-110,8,328);
        for(const y of [-47,0,28,36,132,159,197])beam(z,u-18,y,37);
        for(const [x,y,a,b] of [[u,-33,d*47,5],[u,137,d*164,82],[u,193,d*164,139]]){
          line(z,dark,x-5,y-5,a-5,b-5,11);line(z,reed,x-3,y-3,a-3,b-3,7);line(z,rust,x-3,y-3,a-3,b-3)
        }
        // Ceramic crucibles lean in towards the opening at the crown.
        chain(z,d*64,-107,-3);
        const vessel=[92,-18,34,-18,22,6,8,9,9,15,43,14,79,11,92,0];
        poly(z,dark,vessel.map((n,i)=>i%2?n:n*d));
        poly(z,reed,[87*d,-14,36*d,-14,24*d,6,14*d,10,43*d,10,77*d,7,86*d,-1]);
        line(z,rust,37*d,-14,25*d,6,2);line(z,rust,14*d,10,78*d,7,2);
        oval(z,dark,d*61,-2,11);oval(z,rust,d*61,-2,8);oval(z,iron,d*61,-2,6);
        nail(z,d*61,-2);
        for(let k=0;k<3;k++)chain(z,d*(1+k*6),-104,32);
        for(let j=0;j<3;j++)beam(z,d<0?-108:72,73+32*j,37);
        for(let i=0;i<7;i++)rect(z,rust,u-d*8,63+5*i,4,2)
      }
      beam(z,-114,-28,229);beam(z,-34,23,69);
      rect(z,iron,-95,186,191,32);
      for(const x of [-76,-42,42,76]){
        rect(z,dark,x-11,181,23,37);rect(z,reed,x-9,190,19,27);
        for(let i=0;i<5;i++)rect(z,rust,x-6+i*3,194,1,16)
      }
    })
  }
  function vapour(z,x,y,t,amount){
    for(let i=0;i<10;i++){
      const f=(i*.173+t*.47)%1,u=x+sin(6*f+i)*f*14,v=y-68*f;
      const r=round(2+f*12);
      z.globalAlpha=amount*(1-f)*.26;
      oval(z,'#bbeddf',u,v,r,r*.86);oval(z,'#bbeddf',u+r*.6,v-4,r*.8,r)
    }
    z.globalAlpha=1
  }
  function casting(z,x,t,s){
    const phase=s.cooled?2:s.poured?1:0;
    const age=calm?.matches?100:s.ringAge??100;
    const dx=s.rung?round(4*sin(age*20)*Math.exp(-age*3)):0;
    const strength=.73+.1*sin(5*t);
    z.drawImage(mouldFrame(),x-192,-112);
    glow(z,x,89,169,phase===2?'#59bebe':'#fe6520',phase===1?strength:.4,146);
    if(phase===1){
      for(const d of sides){
        const u=x+d*12;
        rect(z,'#ea4221',u-5,12,11,39);rect(z,gilt,u-3,12,6,39);rect(z,hot,u-1,12,3,39);
        for(let i=0;i<9;i++){
          const f=(t*1.53+i*.137)%1;
          rect(z,i%3?hot:gilt,u+d*(4+(i%4)*sin(f*PI)),11+f*39,2,4)
        }
        glow(z,u,42,54,'#ff7b18',strength)
      }
    }
    const fill=phase===1&&!calm?.matches?smooth(.15,1.65,s.pourAge??10):1;
    if(fill<1)z.drawImage(bell(0),x-84,26);
    const h=round(fill*156);
    if(h)z.drawImage(bell(phase),0,156-h,168,h,x-84+dx,182-h,168,h);
    if(phase===1){
      glow(z,x,134,102,'#fe4918',strength*.58*fill,76);
      if(fill<1)glow(z,x,182-h,82,'#ffad39',.76,11)
    }
    if(phase===2){
      const level=calm?.matches ? .2 : .25+.75*(1-smooth(0,3,s.coolAge??10));
      for(const d of sides)vapour(z,x+d*66,157,t+d*5+5,level);
      glow(z,x-26,82,45,'#ffc16a',.22);
      if(s.rung){
        glow(z,x,101,77,'#ffb438',.24+.26*Math.exp(-age));
        for(let j=0;j<3;j++){
          const p=age*.94-j*.17;if(p<0||p>=1)continue;
          z.globalAlpha=.86*(1-p);
          for(const d of sides)for(let i=0;i<21;i++){
            const a=i*.064-.65,r=54+p*82;
            rect(z,hot,x+d*cos(a)*r,108+sin(a)*r*.8,2,3)
          }
          z.globalAlpha=1
        }
      }
    }
  }
  // Daylight reaches the high grille first. The lower bars only disappear
  // when the bell has rung and the guard no longer holds the passage.
  function gate(lit,open){
    return plate('gate'+lit+open,192,272,84,52,z=>{
      arch(z,dark,0,125,80,219);brickArch(z,0,125,61,17,true);
      for(const [r,c] of [[60,rust],[57,dark],[53,'#3e3750'],[47,copper],[45,iron],[39,rust],[37,dark]])arch(z,c,0,125,r,219);
      if(lit){
        arch(z,vertical(z,89,218,[[0,'#602d57'],[.45,'#e26f4e'],[.74,'#ffce76'],[1,'#ffc264']]),0,125,35,219);
        oval(z,'#ffedaa',11,151,14);
        for(let j=0;j<3;j++){
          const x=j*20-23,y=148+((j+1)%3)*16;
          rect(z,'#a34448',x-8,y,17,50);poly(z,'#a34448',[x-10,y,x,y-16,x+10,y]);
          rect(z,'#ffb954',x-4,y+2,2,6);rect(z,'#ffb954',x+2,y+2,2,6)
        }
        for(let i=0;i<5;i++){
          const y=185+i*7,w=16+i*4;
          rect(z,'#f49b4c',-w,y,w*2,7);rect(z,'#ffda82',-w,y,w*2,2)
        }
      }
      for(let j=-3;j<=3;j++){
        const top=125-round(Math.sqrt(36**2-(10*j)**2)),end=open?124:217;
        rect(z,iron,j*10-2,top,5,end-top-6);rect(z,copper,j*10-2,top,1,end-top-6);
        poly(z,iron,[j*10-4,end-7,j*10+4,end-7,j*10,end])
      }
      beam(z,-38,104,77);
      if(!open){
        for(const y of [145,173,201])beam(z,-38,y,77);
        for(const d of sides)line(z,dark,d*36,153,-d*36,193,4);
        oval(z,dark,0,175,13);oval(z,copper,0,175,10);oval(z,reed,0,175,9);
        oval(z,dark,0,173,3);rect(z,dark,-1,173,3,8)
      }
      for(const d of sides){
        const x=d*49;
        rect(z,dark,x-14,120,29,99);rect(z,'#392942',x-11,124,23,92);
        for(let i=0;i<4;i++){
          rect(z,'#673849',x-8+i*5,131,3,69);rect(z,'#91454b',x-7+i*5,131,1,69);
          const a=.22+i*.36;nail(z,round(d*52*cos(a)),125-52*sin(a),gilt)
        }
        for(const y of [119,128,192,199,208])beam(z,x-15,y,31,copper);
        chain(z,63*d,-48,77);
        poly(z,'#691e3e',[54*d,77,77*d,77,76*d,152,66*d,134,58*d,159]);
        poly(z,'#b42843',[56*d,79,69*d,79,66*d,130,59*d,151]);
        line(z,gilt,54*d,78,77*d,78,3);
        poly(z,gilt,[66*d,89,73*d,102,65*d,117,59*d,102]);
        rect(z,rust,65*d-1,96,3,11)
      }
      for(const [r,col] of [[22,dark],[19,copper],[17,reed],[14,rust],[13,'#501637']])oval(z,col,0,77,r);
      poly(z,lit?hot:gilt,[-10,71,-5,77,0,68,5,77,10,71,7,81,-7,81]);
      rect(z,gilt,-7,82,15,2);rect(z,'#f55835',-1,76,3,4);rect(z,hot,0,76);
      if(open)glow(z,0,172,87,'#ff8d30',.65,86)
    })
  }
  function walkway(cool){
    return plate('walk'+cool,192,155,0,-197,z=>{
      const r=randomSeed(853),shade=cool?'#233546':'#3f2435',glint=cool?'#43848a':'#a75339';
      // Silhouetted pipes and brick buttresses disappear into the canal.
      for(const d of sides){
        line(z,dark,89,287,89+d*51,238,14);line(z,shade,93,287,93+d*51,238,6);
        line(z,glint,91,290,91+d*51,241,2)
      }
      rect(z,dark,74,238,45,112);
      for(let j=0;j<8;j++){
        const y=249+j*12;
        rect(z,shade,76,y,41,11);rect(z,dark,84+j%2*18,y,2,11);
        rect(z,glint,76,y,1,10);rect(z,glint,116,y,1,10)
      }
      rect(z,dark,0,252,192,5);rect(z,shade,0,254,192,2);
      rect(z,dark,0,261,192,12);rect(z,shade,0,265,192,6);rect(z,glint,0,271,192);
      for(const x of [14,58,128,171]){
        rect(z,dark,x,259,7,16);rect(z,shade,x+1,259,4,15);rect(z,glint,x+1,273,4)
      }
      // Behind the floor edge is a very fine guard rail, without highlights
      // that could be mistaken for jumpable brass.
      for(const y of [200,208])rect(z,iron,0,y,192,2);
      for(let i=0;i<192;i+=32){
        rect(z,dark,i+13,198,5,20);rect(z,shade,i+14,199,2,18);rect(z,shade,i+13,198,4,2)
      }
      rect(z,dark,0,217,192,29);
      for(let j=0;j<8;j++){
        const x=24*j;
        rect(z,shade,x,219,23,17);rect(z,glint,x,219,23,3);
        rect(z,'#e29356',x,218,23);rect(z,'#ffd687',x+2,218,r(5,19));
        rect(z,iron,x+1,224,21,9);
        if(j===0||j===7)for(let k=0;k<4;k++){
          rect(z,dark,x+3+5*k,225,3,7);
          rect(z,glint,x+3+5*k,225,3,3)
        }
        else for(const u of [5,17])nail(z,x+u,228,glint);
        for(let i=0;i<5;i++)rect(z,shade,x+r(2,21),220,1,r(1,4))
      }
      beam(z,0,237,192,shade);rect(z,glint,0,245,192);
      for(const x of [33,150])chain(z,x,240,r(272,309),cool)
    })
  }
  // Tool hooks with two aprons, a pair of work boots and a little red
  // ribbon tied to the empty peg. These belong to the missing shift.
  function locker(){
    return plate('locker',94,87,47,0,z=>{
      rect(z,dark,-42,0,85,86);rect(z,'#38202f',-40,2,81,83);
      for(let i=-38;i<40;i+=8){
        rect(z,'#492934',i,2,7,81);
        rect(z,'#61333a',i,3,1,78)
      }
      beam(z,-45,0,91);beam(z,-42,70,85,reed);
      for(const x of [-23,0,23]){
        nail(z,x,13);rect(z,rust,x,15,1,12)
      }
      for(const d of sides){
        const x=d*22;
        line(z,'#915748',x,14,x-6,31,2);line(z,'#915748',x,14,x+5,31,2);
        poly(z,dark,[x-7,27,x+8,27,x+11,62,x-11,62]);
        poly(z,d<0?'#753638':'#26505b',[x-6,28,x+6,28,x+9,60,x-9,60]);
        rect(z,'#ca7450',x-6,29,13);rect(z,'#110e254d',x-3,31,4,28);
        rect(z,iron,x-8,40,16,2);
        for(let j=0;j<2;j++){
          const u=x-8+j*8;rect(z,dark,u,71,7,14);rect(z,dark,u-3,80,9,5);
          rect(z,'#75423c',u,72,5,4);rect(z,'#633339',u,76,3,4)
        }
      }
      line(z,'#a52840',0,14,3,39,3);line(z,'#b33944',0,15,-4,27,3);rect(z,'#ca5240',0,14,3,2)
    })
  }
  // Reels of copper wire for the shift yet to come.
  function reels(){
    return plate('reels',96,72,48,-146,z=>{
      for(const [x,y] of [[-22,198],[22,198],[0,163]]){
        for(const d of sides){
          line(z,dark,x+d*16,y,x+d*10,y+18,5);
          line(z,rust,x+d*16,y,x+d*10,y+18,2)
        }
        rect(z,dark,x-21,y-13,42,26);
        for(let k=0;k<12;k++){
          const u=x-18+3*k;
          rect(z,rust,u,y-11,2,22);
          rect(z,copper,u,y-9+k%2,2,6);
          rect(z,gilt,u,y-8+k%2,2,1)
        }
        for(const d of sides){
          rect(z,dark,x+17*d-4,y-17,8,34);rect(z,reed,x+17*d-2,y-15,4,30);
          rect(z,copper,x+17*d-2,y-15,1,15);nail(z,x+17*d,y)
        }
      }
    })
  }
  function canal(z,x,t,cool){
    const c=cool?['#24435b','#367c84','#4a9a95','#79d3b6']:['#59223a','#c04329','#fa7126','#ffb748'];
    rect(z,vertical(z,238,330,[[0,c[0]],[.2,c[1]],[.56,c[0]],[1,dark]]),x,239,192,115);
    for(let j=0;j<82;j++){
      const p=(j*71+(cool?1:-1)*t*(24+j%9))%168;
      const u=x+(p<0?p+168:p)+4,y=248+((j*23)%51)+sin(t+j);
      rect(z,y>279?c[0]:c[1+(j%3)],u,y,2+j%17,1+j%2)
    }
    z.drawImage(walkway(cool),x,197);
    for(let i=0;i<2;i++)glow(z,x+12+168*i,228,22,cool?'#5cf8e5':'#ff702c',.22+.1*sin(t*3+x),13)
  }
  // A masonry sill separates the hot and cold channels directly beneath
  // the bell. The outer courses pick up the light on their respective side.
  function sill(){
    return plate('sill',84,132,42,0,z=>{
      rect(z,dark,-18,9,37,123);
      for(let j=0;j<10;j++){
        const v=j*12+17;
        rect(z,'#332737',-16,v,33,11);rect(z,dark,j%2?5:-7,v,2,11);
        rect(z,'#984032',-16,v,2,10);rect(z,'#386976',15,v,2,10)
      }
      for(const d of sides){
        line(z,dark,d*32-5,12,d*11-5,44,11);
        line(z,d>0?'#365069':'#683442',d*32-2,12,d*11-2,44,5);
        for(let j=0;j<3;j++)nail(z,d*(32-j*7),17+j*10,d>0?aqua:copper)
      }
      beam(z,-38,0,77,reed);beam(z,-32,8,65,reed);
      for(const [r,c] of [[16,dark],[14,copper],[13,reed],[11,iron],[7,rust],[5,gilt],[3,hot]]){
        poly(z,c,[0,24-r,r,24,0,24+r,-r,24])
      }
    })
  }
  function draw(z,cam,w,time,g){
    const town=g.drop.raid.town,s=town.foundry.cast;
    const t=calm?.matches?0:time,anchor=round(cam),far=round(.49*cam),mid=round(.79*cam),half=w/2;
    z.save();
    for(let n=floor((far-half+144)/288);n<=floor((far+half+144)/288);n++){
      z.drawImage(bay(n>0),288*n-144-far,-112)
    }
    for(let i=-6;i<=6;i++)if(i){
      const x=347*i-mid;
      if(abs(x)<half+168)works(z,x,t,i>0,abs(i)%2)
    }
    // Shared floor-mounted machinery keeps distant millwork and nearby
    // counterweights distinct during a sprint or a quick reversal.
    if(abs(anchor)<half+202)casting(z,-anchor,t,s);
    for(const u of [-1330,844])if(abs(u-anchor)<half+50)z.drawImage(locker(),u-47-anchor,132);
    for(const u of [-590,1098])if(abs(u-anchor)<half+50)z.drawImage(reels(),u-48-anchor,146);
    rect(z,vertical(z,107,218,[[0,'#17112700'],[.52,'#15122b3f'],[1,'#110f26de']]),-w,107,w*2,111);
    if(abs(1440-anchor)<half+110){
      const x=1440-anchor,open=!!s.rung&&(!town.named?.keepers||!!town.named.keepers.done);
      z.drawImage(gate(!!s.cooled,open),x-84,-52);
      if(open)glow(z,x,196,71,'#ff933c',.42+.09*sin(t*3),50)
    }
    for(let i=floor((anchor-half)/192);i<=floor((anchor+half)/192);i++){
      const x=i*192-anchor,cool=i>=0;
      canal(z,x,t,cool);
      for(let j=0;j<11;j++){
        const p=(t*(.09+.03*(j%4))+.618*j+.032*i+1)%1;
        const u=x+11+(j*37)%162+7*sin(t+3*j);
        if(cool){
          if(j<6)rect(z,'#b4ffec8a',u,25+161*p,1,2)
        }else{
          rect(z,p>.75?'#ff774988':'#ffb449d0',u,206-p*159,1,1+j%2);
          if(j%5===0)glow(z,u,206-p*159,6,'#fa631b',.44)
        }
      }
    }
    if(abs(anchor)<half+42)z.drawImage(sill(),-anchor-42,237);
    z.restore()
  }
  return {draw}
})();
