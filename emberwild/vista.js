'use strict';
// The horizon moves between the hill and the row of houses. Each shore
// owns a single plate. Moving parts have anchors on that same pixel grid.
const vista=(()=>{
  const calm=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  const span=1280,depth=236,sides=[-1,1];
  let plate;
  function plinth(z,x,y,w,a,b){
    rect(z,a,x-w,y,w*2+1,5);rect(z,b,x-w,y,2*w+1);
    rect(z,a,x-w+3,y+5,2*w-5,3)
  }
  function cord(z,x,y,u,v,k,color){
    for(let i=x;i<=u;i++){
      const f=(i-x)/(u-x);
      rect(z,color,i,lerp(y,v,f)+4*k*f*(1-f),1,2)
    }
  }
  function arch(z,x,y,w,h,d,col,rim){
    for(let i=-w;i<=w;i++){
      const top=round(y-h*Math.sqrt(1-i*i/(w*w)));
      rect(z,col,x+i,top,1,d);rect(z,rim,x+i,top)
    }
  }

  // Bellwake. Low retorts and the iron galleries belong to the works.
  // The bell tower drawn behind these should still own the highest point.
  function works(z,x,y,live){
    const iron='#644051',roof='#456064',rim='#ca8264';
    for(const [dx,h,w] of [[-53,34,6],[-32,55,8],[3,33,6],[57,42,5]]){
      const u=x+dx,v=y-h;
      poly(z,iron,[u-w-3,190,u-w,v,u+w,v,u+w+4,190]);
      rect(z,rim,u-w,v,2,h);rect(z,roof,u-w-2,v-3,2*w+5,6);
      rect(z,'#87b09a',u-w-2,v-3,2*w+5);
      rect(z,iron,u-w,v-6,2*w+1,3);
      for(let j=11;j<h;j+=12)rect(z,roof,u-w-1,v+j,w*2+3,3);
      if(h>40)live.push(['smoke',u,v-7])
    }
    arch(z,x+5,y+8,37,20,7,iron,rim);
    for(const h of [y,y+24]){
      rect(z,iron,x-81,h,160,6);rect(z,rim,x-81,h,160);
      for(let i=-79;i<76;i+=11)line(z,iron,x+i,h+6,x+i+9,h+15,2)
    }
    for(const d of sides)rect(z,iron,x+d*73,y+5,4,96);
    oval(z,roof,x+29,y+8,16,22);rect(z,iron,x+12,y+8,35,90);
    plinth(z,x+29,y+7,21,iron,rim);
    for(let i=0;i<4;i++)rect(z,'#ffb265',x+16+8*i,y+15,3,7)
  }

  // Mournfen. The old viaduct still carries water far above the quays.
  function falls(z,x,y,live,r){
    const stone='#245069',shade='#233758',edge='#6ca89c';
    for(const dx of [-84,-28,28,84]){
      const u=x+dx,v=y-round(r(9,26));
      rect(z,stone,u-7,v,15,194-v);rect(z,shade,u+1,v,7,194-v);
      rect(z,edge,u-7,v,1,142-v);
      for(const h of [v,y+9,y+61])plinth(z,u,h,10,stone,edge);
      if(dx===(y===112?28:-28)){
        poly(z,stone,[u-14,v,u-12,v-36,u+3,v-42,u+11,v-36,u+12,v]);
        poly(z,shade,[u+3,v-42,u+11,v-36,u+12,v,u+2,v]);
        rect(z,shade,u-10,v-24,7,17);oval(z,shade,u-7,v-24,3);
        rect(z,'#9beace',u-8,v-20,2,11);
        for(let j=-12;j<9;j+=6)rect(z,stone,u+j,v-41-r(1,7),4,14);
        for(let j=0;j<6;j++)rect(z,edge,u-12,v-34+j*6,r(1,4),1);
        plinth(z,u,v-31,15,shade,edge)
      }
    }
    for(const u of [x-56,x,x+56])arch(z,u,y+39,22,28,7,stone,edge);
    rect(z,stone,x-103,y,196,13);rect(z,edge,x-103,y,196);
    rect(z,shade,x-103,y+9,196,3);
    for(let i=-97;i<89;i+=9)rect(z,shade,x+i,y+3,6,4);
    for(const u of [x-71,x+39,x+82]){
      for(let i=-4;i<=4;i++){
        const h=round(r(37,82));
        rect(z,i%3?'#61c2b890':'#a4ecdac4',u+i,y,1,h)
      }
      rect(z,'#b8ffdd',u-6,y-1,12,2);
      live.push(['water',u,y])
    }
    glow(z,x,y+52,129,'#25dfc8',.3,22)
  }

  // The Choir. Paired ribs grow around the enclosed throat of the island.
  function choir(z,x,y,live,r){
    const plum='#5b447f',shell='#b599bb',edge='#ead0d6';
    for(const d of sides){
      for(const i of [2,1,0]){
        const u=x+(i*41+22)*d,v=y+26*i;
        const base=round(r(153,164));
        for(let h=v;h<=base;h++){
          const a=(h-v)/(base-v),bend=sin(a*tau)*12*(1-i*.23);
          const px=u+d*round(bend),w=round(2+6*a+5*sin(a*PI)**2);
          rect(z,plum,px-w,h,2*w+1);
          rect(z,shell,px-w,h,w);rect(z,edge,px-w,h);
          if(h%11===0)rect(z,edge,px-w+3,h,2,3)
        }
        const tip=u+d*(9-i);
        poly(z,shell,[u-2,v+5,tip,v-19,u+3,v+5]);
        line(z,edge,u-2,v+3,tip,v-19);
        for(let j=0;j<4-i;j++){
          const a=v+24+j*10,bend=sin((a+7-v)/(base-v)*tau)*12*(1-i*.23);
          const end=i?u-d*43:x;
          line(z,plum,u+d*bend,a+7,end,a+23,5);
          line(z,shell,u+d*bend,a+7,end,a+23,2)
        }
      }
    }
    for(const d of sides){
      for(let i=0;i<4;i++){
        const v=y+42+8*i;
        for(let j=0;j<=22;j++){
          const h=round(v-j*.6-3*sin(j*PI/22));
          rect(z,plum,x+d*j,h,1,6);rect(z,shell,x+d*j,h,1,2)
        }
      }
      if(y!==67){
        line(z,shell,x,y+3,x+d*27,y+4);
        line(z,plum,x,y+3,x+d*29,y+5)
      }
    }
    if(y===67){
      // The smaller choir has three throats on the same curved branch.
      for(const d of [-1,0,1]){
        const u=x+d*11,v=y+17*abs(d);
        line(z,plum,u-1,v,x,y+49,3);line(z,shell,u,v,x,y+45);
        oval(z,plum,u,v,5,13);oval(z,shell,u-1,v,3,12);
        oval(z,'#bbffe6',u,v,2,8);
        live.push(['throat',u,v,14])
      }
      return
    }
    for(const d of sides){
      line(z,plum,x+9*d,y+4,x+18*d,y+17,2);
      line(z,shell,x+8*d,y+24,x+17*d,y+19);
      rect(z,'#aeffe3',x+17*d,y+19,2,5)
    }
    oval(z,plum,x,y+12,10,19);oval(z,shell,x-1,y+12,8,16);
    oval(z,'#4e447c',x,y+12,6,14);oval(z,'#acffed',x,y+12,3,10);
    live.push(['throat',x,y+12])
  }

  // Highcairn. A crowned figure and its staff stand over the old steps.
  function sentinel(z,x,y){
    const dark='#665872',shade='#93828a',sun='#e0c39d',edge='#ffedc1',red='#ac354a';
    for(const d of sides){
      const u=x+80*d,v=y+(d>0?61:45);
      rect(z,shade,u-14,v,29,183-v);rect(z,sun,u-14,v,12,183-v);
      rect(z,sun,u-9,v-15,16,13);rect(z,dark,u,v-15,8,13);
      poly(z,shade,[u-9,v-15,u,v-33,u+9,v-15]);
      plinth(z,u,v-2,19,shade,edge);plinth(z,u,v+12,17,dark,sun);
      poly(z,red,[u-7,v+13,u+7,v+13,u+7,v+55,u,v+64,u-7,v+55]);
      rect(z,'#f1bb81',u,v+16,1,30)
    }
    const top=y+35;
    poly(z,shade,[x-32,175,x-26,top+3,x-6,top-5,x+18,top-5,x+34,top+2,x+43,175]);
    poly(z,sun,[x-32,175,x-26,top+3,x-6,top-5,x+11,top-5,x-16,top+39,x-16,175]);
    poly(z,dark,[x+14,top-1,x+35,top+1,x+42,175,x+9,175]);
    poly(z,red,[x+13,top-5,x+38,top+1,x+39,top+73,x+28,top+61,x+15,top+83]);
    line(z,edge,x+13,top-4,x+29,top+58);
    for(let i=0;i<4;i++)line(z,shade,x-25,top+5+i*6,x+13,top-3+i*5,2);
    poly(z,shade,[x-13,y+3,x+12,y+3,x+11,y+27,x+19,top-2,x-8,top-2]);
    poly(z,sun,[x-15,y+3,x-1,y+4,x-5,y+29,x-15,y+28,x-14,y+18,x-19,y+18,x-14,y+11]);
    rect(z,dark,x-14,y+10,7,2);rect(z,shade,x-16,y+22,5);
    line(z,edge,x-15,y+5,x-8,y+5);line(z,edge,x-17,y+18,x-11,y+18);
    poly(z,dark,[x+11,y+5,x+19,y+32,x+8,y+30,x+3,y+13]);
    line(z,sun,x+3,y+14,x+8,y+32,2);
    oval(z,edge,x+2,y+13,3);oval(z,shade,x+2,y+13,2);
    for(let i=-2;i<=2;i++)poly(z,sun,[x+6*i-6,y+3,x+7*i-3,y-15+abs(i)*3,x+6*i+1,y+3]);
    plinth(z,x-2,y,16,shade,edge);
    for(let i=-14;i<=11;i+=6)rect(z,edge,x+i,y+2,2,2);
    oval(z,sun,x+14,top+1,6);oval(z,shade,x+14,top+1,4);
    oval(z,edge,x+14,top+1,2);
    poly(z,shade,[x-25,top+5,x-15,top+24,x-20,top+46,x-34,top+40,x-38,top+24]);
    poly(z,sun,[x-25,top+6,x-25,top+29,x-35,top+23]);
    line(z,edge,x-26,top+6,x-36,top+23,2);
    rect(z,shade,x-48,y+7,5,157-y);rect(z,edge,x-48,y+7,1,160-y);
    poly(z,sun,[x-46,y-16,x-38,y+3,x-46,y+12,x-54,y+3]);
    line(z,shade,x-46,y-9,x-46,y+11,2);
    line(z,shade,x-49,top+22,x-23,top+25,11);
    line(z,sun,x-49,top+20,x-23,top+22,6);
    for(let j=0;j<4;j++)rect(z,sun,x-53,top+17+4*j,12,3);
    line(z,dark,x-36,top+21,x-36,top+32,2);
    line(z,edge,x-34,top+21,x-34,top+33,1);
    for(let i=0;i<4;i++){
      const u=x+15+6*i;
      line(z,'#922b48',u,top+11,u+4,top+51,2)
    }
  }

  // Reed End. A linen panel is lashed to one side of each mill spar.
  const sailSet=(s,frames)=>rotatingSprite(round(s*38)+1,4,frames,(z,a)=>{
    for(let j=0;j<4;j++,a+=PI/2){
      const dx=cos(a)*s,dy=sin(a)*s,pt=(r,b)=>[r*dx-b*dy,r*dy+b*dx];
      poly(z,'#ffedb7',[...pt(10,0),...pt(36,0),...pt(36,7),...pt(10,4)]);
      line(z,'#765745',0,0,...pt(38,0),s<1?1:2);
      line(z,'#aa7852',...pt(10,4),...pt(36,7));
      for(let i=11;i<=36;i+=5)line(z,'#b88759',...pt(i,0),...pt(i,3+i/9))
    }
    oval(z,'#674946',0,0,5*s);oval(z,'#d19557',0,0,3*s);rect(z,'#ffe499',-1,-2,2,2)
  });
  const sails=sailSet(1,60),smallSails=sailSet(.66,40);
  function mill(z,x,y,live,small){
    const dark='#785647',warm='#b67745',sun='#f0c780';
    if(small){
      poly(z,warm,[x-15,y+91,x-9,y-6,x+9,y-6,x+17,y+91]);
      poly(z,sun,[x-15,y+91,x-9,y-6,x,y-6,x-1,y+91]);
      oval(z,dark,x,y-3,10,9);
      rect(z,'#ebb269',x-10,y-3,21,2);
      for(const h of [16,30,44])rect(z,dark,x-5,y+h,3,6);
      for(const dx of [-36,23]){
        const v=y+round(48+dx*.23);
        rect(z,warm,x+dx-11,v,23,40);rect(z,sun,x+dx-9,v,11,40);
        poly(z,dark,[x+dx-14,v+2,x+dx,v-10,x+dx+14,v+2])
      }
      live.push(['small',x,y]);return
    }
    poly(z,warm,[x-24,y+103,x-12,y-7,x+12,y-7,x+25,y+103]);
    poly(z,sun,[x-24,y+103,x-12,y-7,x+3,y-7,x+2,y+103]);
    for(let h=15;h<62;h+=16){
      rect(z,dark,x-7,y+h,4,9);rect(z,'#ffeda8',x-6,y+h+1,2,3)
    }
    poly(z,dark,[x-19,y-3,x-10,y-15,x,y-22,x+12,y-13,x+20,y-3]);
    line(z,sun,x-18,y-4,x,y-22);
    rect(z,dark,x-19,y-4,39,3);
    for(let j=0;j<4;j++)rect(z,'#cd8c55',x-10+j*4,y-10-j%2*4,3);
    for(let j=0;j<8;j++)rect(z,'#d59d57',x-11-j,y+6+j*8,3+j%3);
    rect(z,dark,x-25,y+45,51,4);rect(z,dark,x-25,y+36,51,2);
    for(let i=-24;i<=24;i+=6)rect(z,dark,x+i,y+36,1,9);
    for(const d of sides)line(z,dark,x+d*24,y+46,x+d*12,y+59,2);
    live.push(['sails',x,y])
  }

  // Hushwell. A constellation of lamps outlasts its broken stone arch.
  function ring(z,x,y,live,r,ruined){
    const stone='#383069',shade='#252354',rim='#827cc0';
    for(let j=0;j<24;j++){
      if([3,4,5,12,21].includes(j)||ruined&&j>=15&&j<=19)continue;
      const a=PI*j/12,b=a+PI/12-.018;
      const dis=j===6?8:j===20?6:0;
      const pt=(u,d)=>[x+cos(u)*(d+dis),y+sin(u)*(d+dis)];
      poly(z,shade,[...pt(a,50),...pt(b,50),...pt(b,66),...pt(a,66)]);
      poly(z,stone,[...pt(a,54),...pt(b,54),...pt(b,65),...pt(a,65)]);
      line(z,rim,...pt(a,66),...pt(b,66));
      if(j%3===1)line(z,'#c79f87',...pt(a+.13,55),...pt(a+.13,63))
    }
    for(const d of sides){
      const u=x+58*d;
      rect(z,shade,u-8,y-3,18,178-y);rect(z,stone,u-7,y-2,6,171-y);
      plinth(z,u,y-8,14,stone,rim);
      const v=x+96*d;
      rect(z,shade,v-6,y+18,14,162-y);plinth(z,v,y+16,9,stone,rim)
    }
    cord(z,x-97,y+18,x-58,y-5,16,stone);
    cord(z,x+58,y-5,x+96,y+16,10,stone);
    if(ruined){
      cord(z,x-53,y-18,x+55,y-23,11,stone);
      cord(z,x-53,y-18,x+55,y-23,19,stone);
      for(const d of sides){
        for(let i=1;i<=3;i++){
          const u=x+i*10*d,h=39-i*7,f=(u-x+53)/108;
          const v=round(y-18-5*f+76*f*(1-f));
          rect(z,stone,u,v,1,h);
          live.push(['lamp',u,v+h,2])
        }
      }
      return
    }
    for(let j=-3;j<=3;j++){
      if(j===-2||j===3)continue;
      const dx=13*j,dist=round(Math.sqrt(51*51-dx*dx));
      const u=x+dx,h=j?round(r(17,50)):57;
      rect(z,'#7061a1',u,y-dist,1,h);
      rect(z,rim,u-1,y-dist-2,3,3);
      live.push(['lamp',u,y-dist+h,j?2:5])
    }
  }

  function bake(site,p){
    const z=sheet(span,depth),live=[],r=randomSeed(41173+site*127);
    const xs=[150,565,820,1090];
    if(site===1)for(const [x,y] of [[150,130],[695,124],[1055,138]])works(z,x,y,live);
    if(site===2)for(const [x,y] of [[150,96],[525,112],[951,85]])falls(z,x,y,live,r);
    if(site===3)for(const [x,y] of [[150,54],[565,67],[966,41]])choir(z,x,y,live,r);
    if(site===4)for(const [x,y] of [[154,33],[756,61]])sentinel(z,x,y);
    if(site===5)xs.forEach((x,i)=>mill(z,x,[68,84,73,89][i],live,i%2));
    if(site===6)for(const [x,y] of [[150,91],[515,93],[957,76]])ring(z,x,y,live,r,x===515);
    // Fold the feet of the architecture into the hill, avoiding hard cuts
    // where an island's open mooring leaves the horizon exposed.
    const field=site===5;
    const base=[0,148,139,131,141,137,145][site];
    for(let i=0;i<(field?4:1);i++){
      const tone=field?['#96a054','#dfb455','#e4a655','#908441'][i]:ink(p.lo,p.sky[3],.28);
      const edge=field?'#ffe69d':p.rim+'70';
      for(let x=0;x<span;x++){
        const y=round(base+i*12+7*sin(tau*x*(4+i)/span+i)+4*cos(tau*9*x/span));
        rect(z,tone,x,y,1,depth-y);rect(z,edge,x,y,1,r(1,3));
        if(field&&r()<.14)rect(z,edge,x,y+r(4,9),r(3,17));
      }
    }
    rect(z,vertical(z,118,depth,[[0,p.sky[4]+'00'],[.38,p.sky[4]+'40'],[1,p.lo+'ac']]),0,118,span,depth-118);
    // Expose the cloud sea below the bluff on either side of the road.
    z.globalCompositeOperation='destination-out';
    rect(z,vertical(z,157,231,[[0,'#00000000'],[.64,'#00000080'],[1,'#000000ff']]),0,157,span,depth-157);
    return {site,art:z.canvas,live}
  }
  function draw(z,cam,w,t,site,p,town){
    if(!plate||plate.site!==site)plate=bake(site,p);
    if(calm?.matches)t=0;
    // The docked ship sits west of center. On narrow screens, position
    // the first landmark just beyond its prow. The spacing stays fixed as
    // the player walks, even when the camera reverses direction.
    const anchor=w>=420?339:round(150-Math.min(95,w*.375));
    const start=-round(.46*(cam-town.west-85))-anchor,left=-floor(w*.5);
    z.save();z.globalAlpha=.87;
    for(let u=start+span*floor((left-start)/span);u<left+w;u+=span){
      z.drawImage(plate.art,u,0);
      for(const [kind,px,y,size] of plate.live){
        const x=u+px;
        if(abs(x)>w*.5+48)continue;
        const k=.5+.5*sin(t*1.8+px);
        if(kind==='sails')sails(z,x,y,.39*t+px*.027);
        if(kind==='small')smallSails(z,x,y,.53*t+px*.023);
        if(kind==='throat')glow(z,x,y,size||26,'#64ffd6',.2+.25*k,size||34);
        if(kind==='lamp'){
          glow(z,x,y,9+3*size,'#ff923c',.4+.4*k);
          oval(z,'#ffc05a',x,y,size,round(1.5*size));rect(z,'#fff3bc',x-1,y-size+1,2,2*size-1)
        }
        if(kind==='water')for(let i=0;i<3;i++)rect(z,'#cdfceb94',x+3*i-3,y+3+(t*31+px+i*16)%42,1,8);
        if(kind==='smoke')for(let i=0;i<6;i++){
          const a=(t*.24+px+i/6)%1;
          z.globalAlpha=.42*(1-a);
          oval(z,'#6e5263',x+round(25*a*a),y-a*45,5+a*6,4+a*4);
          z.globalAlpha=.87
        }
      }
    }
    z.restore()
  }
  return {draw}
})();
