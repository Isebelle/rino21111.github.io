'use strict';
// Each item is drawn at three scales - on the keeper, on the wall and on the HUD.
const arms=(()=>{
  const outline='#261932',wine='#833138',brass='#ca6c32',gold='#ffc154',sun='#fff3ae',steel='#7192bd',frost='#cbf6ff',edge='#fffef0';
  function jewel(z,x,y,w,c1,c2){
    poly(z,outline,[x,y-w-1,x+w+1,y,x,y+w+1,x-w-1,y]);
    poly(z,c1,[x,y-w,x+w,y,x,y+w,x-w,y]);
    poly(z,c2,[x,y-w+1,x+1,y,x,y+w-1,x-1,y]);rect(z,edge,x,y-1);
  }
  function sword(z,x,y){
    z.save();z.translate(x,y);
    glow(z,0,-6,27,'#f7742b',.22);
    // Wide divided blade with a silver ridge.
    poly(z,outline,[0,-32,-5,-22,-5,1,-7,4,-4,10,4,10,7,4,5,1,5,-22]);
    poly(z,steel,[0,-29,-4,-21,-4,4,0,10,4,5,4,-21]);
    poly(z,frost,[0,-29,-4,-20,-4,3,0,8]);
    line(z,edge,0,-29,-4,-20);rect(z,edge,-4,-20,1,23);
    rect(z,'#51669e',3,-20,1,24);line(z,edge,0,-26,0,6);
    for(let i=0;i<3;i++)line(z,edge,-4,-10+i,3,-15+i);
    line(z,frost,-3,-4,2,-8);
    rect(z,outline,-3,9,7,18);rect(z,wine,-2,9,5,17);
    for(let k=0;k<4;k++)line(z,'#eb8041',-2,14+k*3,2,12+k*3);
    for(let s of [-1,1]){
      poly(z,outline,[0,6,s*7,8,s*14,3,s*13,10,s*6,12,0,14]);
      poly(z,brass,[0,7,s*7,9,s*13,5,s*11,10,0,13]);
      line(z,sun,0,7,s*8,9);line(z,gold,s*7,9,s*12,5,2)
    }
    jewel(z,0,9,5,gold,'#df3529');jewel(z,0,26,4,brass,gold);
    z.restore()
  }
  function spear(z,x,y){
    z.save();z.translate(x,y);
    glow(z,0,-14,25,'#22e9c4',.35);
    rect(z,outline,-2,-10,5,44);rect(z,'#9b4233',-1,-10,3,43);
    rect(z,'#fcab54',-1,-10,1,42);
    for(let i=0;i<5;i++)rect(z,brass,-2,8+i*3,5,2);
    for(let j of [-10,-6,24,30]){rect(z,brass,-2,j,5,3);rect(z,sun,-2,j,5)}
    poly(z,'#951b36',[1,-9,8,-9,13,-5,19,-4,13,1,11,4,6,-1,1,-2]);
    poly(z,'#f64230',[1,-9,9,-10,14,-7,20,-6,14,-4,9,-5,2,-4]);
    line(z,gold,4,-9,9,-9);
    poly(z,outline,[0,-35,4,-23,8,-17,2,-8,-2,-8,-8,-17,-4,-23]);
    poly(z,'#38899c',[0,-33,6,-17,0,-9,-6,-17]);
    poly(z,'#8dfde4',[0,-32,-6,-17,0,-11]);line(z,edge,0,-32,-6,-17);
    line(z,edge,0,-30,0,-14);
    for(let s of [-1,1])line(z,gold,0,-10,7*s,-15,2);
    jewel(z,0,-12,3,'#1099a8','#79fff4');
    z.restore()
  }
  function greatsword(z,x,y){
    z.save();z.translate(x,y);
    glow(z,0,-8,36,'#bb58fb',.46);
    rect(z,outline,-4,9,9,21);rect(z,'#71345a',-2,11,5,19);
    for(let i=0;i<4;i++)line(z,gold,-2,17+i*3,2,15+i*3);
    jewel(z,0,29,4,brass,'#e59aff');
    poly(z,outline,[0,-35,-10,-23,-10,-5,-7,0,-9,6,-4,11,4,11,9,6,7,0,10,-5,10,-23]);
    for(let s of [-1,1]){
      poly(z,s>0?'#6c528a':'#b797dc',[0,-33,8*s,-22,8*s,-6,5*s,2,6*s,7,0,11]);
      line(z,'#ffebff',0,-33,8*s,-22);rect(z,'#fff5fe',s*8,-22,1,16);
      poly(z,'#40264d',[0,-27,4*s,-20,4*s,-3,0,6]);
      poly(z,outline,[0,5,s*7,6,s*17,0,s*16,10,s*9,14,0,12]);
      poly(z,brass,[0,6,s*8,8,s*16,2,s*15,8,s*10,12,0,11]);
      line(z,gold,8*s,8,16*s,2);line(z,sun,0,6,s*7,8);
      rect(z,gold,14*s,4,2,4)
    }
    for(let j=0;j<3;j++)jewel(z,0,-18+j*9,2,'#b54fe3','#fdcffa');
    jewel(z,0,9,6,gold,'#bb5bea');z.restore()
  }
  const moss=['#118269','#9aff57','#faffbc'], ice=['#4856de','#57d9ff','#e2ffff'], solar=['#d92938','#ff9d24','#fff8a8'];
  // Local blade coordinates keep the relics on the sprite's exact pixel
  // grid at every angle, from their inventory portraits to the follow-through.
  // Weapon smith's patterns. Axial distances run from crossguard to point.
  // A pole slides through both hands, so its neck is relative to the tip.
  function etched(z,type,front,extension,pt,stroke,facet){
    const item=gear[type],pole=item.family===1,big=item.family===2;
    const [dark,mid,light]=item.inks;
    const gem=(x,y,r=2)=>jewel(z,...pt(x,y),r,mid,light);
    if(pole){
      const n=front-16,b=front-58;
      stroke(outline,b,0,n+7,0,4);stroke(dark,b,0,n+6,0,2);
      stroke(mid,b,-1,n+3,-1);
      for(const t of [b+1,b+4,n-4,n])stroke(light,t,-2,t,1);
      if(type===7){
        // A green-steel billhook with a single recurved barb.
        facet(outline,n-6,-6,n+5,-6,front+1,-1,n+4,3,n-2,9,n+1,2,n-5,0,n,-2);
        facet(dark,n-5,-5,n+5,-5,front,-1,n+2,2,n-1,6,n+1,1,n-3,0,n+2,-2);
        facet(mid,n-4,-5,n+4,-5,front,-1,n+3,-2);
        stroke(light,n-4,-5,n+4,-5);stroke(edge,n+4,-5,front,-1);stroke(mid,n-2,7,n+4,2);
        stroke(gold,n-5,0,n-11,4);stroke(brass,n-11,4,n-13,3)
      }else if(type===10){
        // The glass facets float apart around a white central thread.
        for(const d of [-1,1]){
          facet(outline,n-3,d*3,n+3,d*7,n+12,d*4,n+4,d*2);
          facet(d<0?light:dark,n-1,d*3,n+3,d*6,n+10,d*4,n+4,d*2);
          stroke(mid,n+2,d*5,n+10,d*4);stroke(edge,n+3,d*6,n+5,d*5);
        }
        facet(outline,n,0,n+8,-3,front+2,0,n+8,3);
        facet(mid,n+2,0,n+8,-2,front+1,0,n+8,2);stroke(edge,n+3,0,front,0)
      }else if(type===13){
        // Asymmetric fork. The two arms nearly meet at the tip.
        for(const d of [-1,1]){
          const end=front+(d<0?1:-3);
          stroke(outline,n,0,n+6,6*d,4);stroke(outline,n+6,6*d,end,d*3,3);
          stroke(dark,n,0,n+6,6*d,2);stroke(mid,n+6,6*d,end,d*3,2);
          stroke(edge,n,0,n+6,6*d);stroke(light,n+6,6*d,end,d*3)
        }
        stroke(light,n,0,n+9,-2,2);stroke(light,n+9,-2,n+6,1);stroke(light,n+6,1,n+12,0);
        stroke(brass,n-3,-4,n-3,3)
      }else{
        // Thorn wraps and a suspended rosebud.
        for(let j=0;j<4;j++){
          const q=n-7-j*9;
          stroke('#3fa181',q+3,-2,q-3,2,2);stroke('#a3e589',q+3,-2,q+1,-1)
        }
        for(const d of [-1,1]){
          facet(outline,n-9,7*d,n,5*d,n+6,0,n,0);
          facet('#3fa181',n-7,6*d,n,4*d,n+4,0,n,d);
          stroke('#b1f697',n-7,6*d,n+2,d);
          facet(outline,n+1,0,n+3,7*d,n+11,5*d,front+1,0);
          facet(dark,n+1,0,n+4,6*d,n+10,4*d,front,0);
          facet(mid,n+3,0,n+5,6*d,n+11,3*d,n+8,3*d)
        }
        stroke(light,n+4,-4,n+9,-1);stroke(light,n+9,-1,front,0);gem(n+6,0)
      }
      gem(n,0);return
    }

    const tail=big?-12:-8;
    stroke(outline,tail,0,2,0,5);stroke(dark,tail,0,1,0,3);
    for(let j=tail+2;j<0;j+=3)stroke(light,j,-1,j-1,1);
    gem(tail,0);
    if(extension>.025){
      if(type===6){
        stroke(outline,0,0,29,0,4);stroke('#cb8656',0,0,25,0,2);
        stroke(edge,0,-1,29,0);stroke(light,14,0,30,0);
        // The rapier's bronze basket curls back to protect the fingers.
        for(const d of [-1,1]){
          stroke(outline,-6,0,-4,d*6,3);stroke(outline,-4,d*6,1,d*6,3);
          stroke(brass,-6,0,-4,6*d,2);stroke(mid,-4,d*6,1,d*6,2);stroke(light,-2,d*6,3,d*5)
        }
      }else if(type===9){
        facet(outline,0,-2,13,-2,23,-5,31,-13,28,-3,21,3,12,5,0,2);
        facet(dark,0,-1,13,-1,23,-4,30,-10,27,-3,20,2,12,4,0,1);
        facet(mid,3,2,17,1,27,-4,30,-10,27,-2,19,3,11,4);
        stroke(light,5,3,18,2);stroke(light,18,2,26,-3);stroke(edge,26,-3,30,-10);
        for(let j=0;j<3;j++)stroke('#b1ff7a',7+j*6,1-j,9+j*6,-j)
      }else if(type===12){
        facet(outline,0,-3,14,-3,30,-8,24,1,17,3,0,3);
        facet('#201b44',0,-2,15,-2,29,-7,23,0,16,2,0,2);
        stroke(mid,1,-3,15,-3);stroke(light,15,-3,29,-7);
        stroke(dark,8,1,23,0);stroke(mid,23,0,29,-7);gem(6,0,1);
        for(let j=0;j<3;j++)stroke(mid,6+j*4,1,7+j*4,3)
      }else if(type===15){
        facet(outline,0,-2,10,-4,17,-2,31,0,17,2,10,4,0,2);
        for(const d of [-1,1]){
          facet(d<0?light:dark,1,0,10,3*d,16,d*2,30,0);
          stroke(mid,10,3*d,30,0);stroke(mid,12,0,10,d*8,2);
          stroke(edge,10,d*5,15,0)
        }
        stroke(edge,1,0,31,0);speck(z,...pt(11,0),3,light)
      }else if(type===8){
        facet(outline,0,-5,11,-8,34,-7,44,0,34,7,11,8,0,5);
        for(const d of [-1,1]){
          facet(d<0?mid:dark,1,0,8,d*6,33,d*6,43,0);
          facet('#333c65',4,0,9,4*d,32,d*3,40,0);
          stroke(light,9,6*d,33,6*d);stroke(edge,33,6*d,43,0);
          stroke(gold,29,3*d,34,0);stroke(mid,26,3*d,31,0)
        }
        stroke(light,10,0,25,0);gem(10,0,3)
      }else if(type===11){
        facet(outline,0,-4,27,-6,36,-10,44,-6,44,4,38,8,1,5);
        facet('#562e3a',1,-3,32,-5,37,-9,43,-5,43,3,37,7,1,4);
        for(let j=0;j<6;j++){
          const q=6+j*5;
          facet(outline,q-3,-3,q+1,-10,q+3,-4);
          facet(mid,q-2,-3,q+1,-9,q+2,-4);
          stroke(light,q-2,-4,q+1,-9);stroke(dark,q+2,4,q,1,2)
        }
        stroke(mid,4,4,35,6,2);stroke(light,5,4,35,6);
        for(let j=0;j<8;j++){
          const a=j*PI/4;
          stroke(gold,36+cos(a)*3,sin(a)*3,36+cos(a)*6,sin(a)*6,2)
        }
        gem(36,0,4)
      }else if(type===14){
        facet(outline,0,-3,13,-7,19,-4,35,-6,45,-3,36,5,30,4,24,7,12,4,0,4);
        facet('#582332',1,-2,13,-6,19,-3,35,-5,44,-3,35,4,29,3,24,6,12,3,1,3);
        for(const d of [-1,1]){
          stroke(dark,1,0,11,d*4,3);stroke(mid,6,0,27,d*2,2);
          stroke(light,18,0,27,d*2);stroke(mid,27,d*2,43,-3,2);
          for(let j=1;j<=3;j++)stroke(mid,10+j*6,0,15+j*6,d*4)
        }
        stroke(light,29,-3,43,-3);gem(10,0,3)
      }else{
        // Eclipse has a forked blade that holds an unlit sun.
        for(const d of [-1,1]){
          facet(outline,0,0,6,d*6,25,d*5,31,d*9,39,d*7,45,0,34,d*4,21,d*2);
          facet(dark,1,0,6,d*5,25,d*4,32,d*8,39,d*6,44,0,34,d*5,21,d*2);
          stroke(mid,8,d*5,25,d*4);stroke(light,25,d*4,33,d*8);stroke(mid,39,d*6,44,0);
          stroke(light,19,d,28,d*3)
        }
        stroke(mid,4,0,18,0);
        const p=pt(34,0);
        oval(z,light,...p,6);oval(z,dark,...p,5);oval(z,'#130f26',...p,4);
        rect(z,edge,p[0]-1,p[1]-6,3)
      }
    }
    const w=big?lerp(5,9,extension):5;
    for(const d of [-1,1]){
      const tip=d*w,bend=type===6||type===12?-2:big?5:3;
      stroke(outline,0,0,1,tip,4);stroke(outline,1,tip,bend,tip+d,3);
      stroke(dark,0,0,1,tip,2);stroke(mid,1,tip,bend,tip+d,2);stroke(light,1,0,1,tip)
    }
    gem(0,0,big?3:2)
  }
  function relic(z,index,x,y,angle,front=39,extension=1,floorY=Infinity){
    const family=gear[index].family,lengthToTip=family===1?front+2:family===2?45:31;
    const u=cos(angle),v=Math.min(sin(angle),(floorY-y-1)/(lengthToTip*Math.max(.02,extension)));
    const pt=(s,d)=>{
      // A hooked tip must disappear with the edge as it enters the case.
      // Keep the width of the guard and hilt unchanged.
      if(family===0&&s>6)d*=extension;
      if(s>0)s*=extension;
      return [x+u*s-v*d,y+v*s+u*d]
    };
    function stroke(color,a,b,c,d,w=1){
      const p=pt(a,b),q=pt(c,d),r=w>>1;
      line(z,color,p[0]-r,p[1]-r,q[0]-r,q[1]-r,w)
    }
    function facet(col,...points){
      for(let j=0;j<points.length;j+=2){
        const p=pt(points[j],points[j+1]);points[j]=p[0];points[j+1]=p[1]
      }
      poly(z,col,points)
    }
    if(index>=6)return etched(z,index,front,extension,pt,stroke,facet);
    if(index===4){
      const neck=front-14,base=front-58;
      stroke(outline,base,0,neck+3,0,4);stroke('#374695',base,0,neck+3,0,2);
      stroke('#68ceef',base,-1,neck+2,-1);
      for(const n of [base+1,base+4,neck-5,neck-2])stroke('#e1f3ff',n,-2,n,1);
      // Twin side tines branching off a long crystal shard.
      for(const s of [-1,1]){
        facet(outline,neck-5,0,neck+3,s*6,front-3,s*6,neck+6,s*2,neck,0);
        facet('#53aadf',neck-3,0,neck+3,s*5,front-5,s*5,neck+5,s*3,neck,0);
        stroke(ice[2],neck+3,s*5,front-5,s*5)
      }
      facet(outline,neck-1,0,neck+5,-4,front+2,0,neck+5,4);
      facet(ice[1],neck,0,neck+5,-3,front+1,0,neck+5,3);
      facet(ice[0],neck,0,front,0,neck+5,3);
      stroke(edge,neck+5,-3,front,0);stroke(ice[2],neck+1,0,front,0);
      jewel(z,...pt(neck,0),2,ice[0],ice[2]);
      return
    }
    const heavy=index===5,length=heavy?12:8;
    stroke(outline,-length,0,2,0,5);stroke(heavy?wine:'#284c37',-length,0,1,0,3);
    for(let l=3;l<length;l+=3)stroke(heavy?gold:'#9ad064',-l-1,-1,-l,1);
    jewel(z,...pt(-length,0),2,gold,heavy?'#ff7946':moss[1]);
    if(heavy){
      // Solstice has twin white-hot edges around a dark channel.
      if(extension>.035){
        facet(outline,0,-3,7,-7,28,-4,34,-6,45,0,34,6,28,4,7,7,0,3);
        for(const d of [1,-1]){
          facet(d>0?'#9d2839':'#ed5033',0,0,7,-6*d,29,-3*d,33,-5*d,43,0);
          facet('#59254b',2,0,8,-3*d,34,0);
          stroke(gold,7,-5*d,28,-3*d);stroke(sun,33,-4*d,43,0);
          stroke(edge,8,-6*d,26,-4*d)
        }
        for(let i=0;i<3;i++)jewel(z,...pt(8+i*9,0),i?1:2,solar[1],solar[2]);
      }
      for(const s of [-1,1]){
        const d=s*lerp(5,9,extension);
        stroke(outline,0,0,0,d,4);stroke(gold,0,0,0,d,2);
        stroke(sun,1,0,1,d);stroke(solar[1],0,d,6,d*1.2,2)
      }
      jewel(z,x,y,3,solar[1],solar[0])
    }else{
      // The green hooked edge and leaf guard are visible even at HUD scale.
      facet(outline,0,3,8,-3,19,-4,31,-10,24,0,17,4,17,1,11,6,11,3);
      facet(moss[0],1,2,8,-2,19,-3,29,-8,22,0,16,2,16,0,10,4,11,2);
      facet(moss[1],2,1,8,-2,19,-3,29,-8,20,-1);
      stroke(moss[2],8,-2,19,-3);stroke(edge,19,-3,28,-8);
      for(const d of [1,-1]){
        facet(outline,-4,0,-4,d*5,4,d*8,1,d*3,4,0);
        facet('#6baa44',-3,0,-3,d*4,3,d*7,0,d*3,3,0);
        stroke(moss[1],-2,2*d,2,6*d)
      }
      jewel(z,x,y,2,gold,'#41be80')
    }
  }
  const display=[sword,spear,greatsword];
  for(let i=3;i<gear.length;i++)display.push((z,x,y)=>{
    glow(z,x,y,36,gear[i].tint,.39);
    relic(z,i,x,y+[10,0,15][gear[i].family],-PI/2,30)
  });
  function miniature(z,i){
    const [d,m,l]=gear[i].inks;
    const ray=(color,x,y,u,v,w=1)=>line(z,color,x,y,u,v,w);
    const pole=i%3===1;
    ray(outline,-7,5,3,-5,3);ray(d,-7,6,4,-5,2);ray(m,-7,6,3,-4);
    if(!pole){
      ray(brass,-6,0,0,6,2);ray(l,-6,0,0,6);
      rect(z,m,-7,5,2,2)
    }
    switch(i){
      case 6:
        ray(m,-3,3,6,-6,2);ray(l,-3,2,7,-8);
        poly(z,d,[-7,0,-1,0,-1,6,-6,4]);
        ray(m,-7,1,-3,5,2);ray(l,-6,0,-2,4);rect(z,edge,-5,3);break;
      case 7:
        poly(z,d,[-4,-4,-1,-6,7,-7,6,0,0,4,3,-3,0,-2]);
        ray(m,-4,-4,5,-7,2);ray(m,5,-6,3,1,2);ray(l,-3,-5,6,-7);ray(l,6,-7,5,-1);
        ray(l,5,-1,1,3);ray(gold,-4,0,0,4);break;
      case 8:
        poly(z,d,[-5,1,2,-7,7,-7,7,-1,-1,5]);poly(z,m,[-5,1,1,-6,6,-6,-1,2]);
        ray(l,-5,1,2,-7);ray(l,2,-7,7,-7);ray(frost,7,-6,7,-2);
        ray(outline,-1,2,4,-4,2);ray(gold,1,-4,4,-4);ray(gold,4,-4,4,-1);break;
      case 9:
        poly(z,d,[-5,1,1,-1,5,-7,6,-3,3,2,-1,4]);poly(z,m,[-4,1,1,-1,5,-7,4,-2,1,2,-1,4]);
        ray(l,-1,4,4,0);ray(l,4,0,5,-6);
        rect(z,'#bdff79',-1,0,2,2);rect(z,'#bdff79',2,4,1,2);break;
      case 10:
        poly(z,l,[-6,-3,-1,-7,-2,-3,-4,0]);poly(z,m,[1,4,3,1,7,0,4,4]);
        poly(z,d,[-2,1,1,-5,7,-7,5,-1,1,1]);ray(m,0,0,5,-5,2);ray(l,0,-1,6,-7);break;
      case 11:
        poly(z,d,[-5,1,1,-6,5,-7,7,-5,7,-1,0,5]);
        for(let j=0;j<4;j++){const a=j*2;ray(m,a-5,1-a,a-5,-2-a,2);rect(z,l,a-5,-2-a,2)}
        ray(m,0,4,6,-2,2);ray(l,0,5,6,-1);jewel(z,3,-3,3,m,d);break;
      case 12:
        poly(z,'#28234d',[-5,1,1,-3,3,-7,4,-1,-2,4]);
        ray(l,-4,1,0,-3);ray(m,0,-3,3,-7);ray(m,-2,4,4,-2);
        ray(d,-5,-1,1,5,2);rect(z,l,1,3,2,1);rect(z,m,5,-6,1,2);break;
      case 13:
        ray(m,-2,1,-1,-5,2);ray(l,-1,-5,4,-7);ray(d,-1,1,4,0,2);
        ray(m,4,0,6,-4,2);ray(l,5,0,7,-4);ray(l,0,0,3,-4);ray(l,3,-4,2,-2);ray(l,2,-2,6,-6);break;
      case 14:
        poly(z,d,[-5,1,-4,-3,0,-3,2,-7,7,-7,5,-2,0,5]);
        ray(m,-4,1,6,-6,2);ray(l,-2,0,5,-5);ray(m,-1,1,-1,-4);ray(l,-1,1,3,1);
        ray(m,2,4,5,1);rect(z,m,4,4,1,2);break;
      case 15:
        ray(m,-3,2,6,-7,2);ray(l,-3,1,7,-8);
        poly(z,m,[1,-7,2,-3,7,-2,2,-1,1,4,0,-1,-5,-2,0,-3]);
        speck(z,1,-2,3,l);rect(z,d,1,-2);rect(z,l,4,2);break;
      case 16:
        poly(z,'#51b382',[-5,-4,-1,-3,0,1,4,2,1,5,-3,1]);
        for(const [x,y] of [[0,-5],[4,-4],[2,-2]]){oval(z,d,x,y,3);oval(z,m,x,y-1,2)}
        ray(l,0,-4,2,-2);ray(l,2,-2,5,-5);rect(z,l,-1,-7,2);break;
      case 17:
        poly(z,d,[-5,1,1,-7,6,-7,0,-1,7,-5,7,-1,1,5]);
        ray(m,-5,1,1,-6,2);ray(m,0,4,6,-2,2);ray(l,-4,0,1,-6);ray(l,1,4,6,-1);
        oval(z,l,3,-3,4);oval(z,outline,3,-3,3);rect(z,m,4,-6,2);break
    }
    if(!pole)jewel(z,-3,2,1,m,l)
  }
  function mini(z,i){
    z.save();z.translate(8,8);
    if(i>=6)miniature(z,i);
    else if(i===3){
      line(z,brass,-6,6,-1,1,2);
      poly(z,outline,[-5,3,-2,-4,3,-5,7,-8,5,-2,1,2,0,0,-2,4]);
      poly(z,moss[0],[-4,3,-1,-3,3,-4,6,-7,4,-2,0,1,-1,0,-3,4]);
      line(z,moss[1],-3,1,-1,-3);line(z,moss[2],-1,-3,5,-6);
      line(z,'#80da47',-6,-1,-2,4,2);rect(z,gold,-4,1,2,2)
    }else if(i===4){
      line(z,ice[0],-7,5,5,-6,3);line(z,ice[2],-6,6,6,-6);
      for(const d of [-1,1]){
        line(z,ice[1],0,0,1+d*3,-1+d*3,2);
        line(z,ice[2],1+d*3,-1+d*3,4+d*3,-4+d*3)
      }
      jewel(z,1,-1,2,ice[0],ice[1])
    }else if(i===5){
      line(z,brass,-6,5,-1,0,2);
      poly(z,solar[0],[-5,0,0,-6,7,-7,6,0,0,5]);
      line(z,solar[2],-5,0,0,-5);line(z,gold,0,-5,6,-7);line(z,solar[1],0,5,6,-1);
      line(z,outline,-2,1,5,-6,2);rect(z,solar[2],1,-2,2,2);
      line(z,gold,-7,-1,0,6,2);rect(z,edge,-4,2,2,2)
    }else if(i===0){
      line(z,outline,-4,2,4,-6,4);line(z,steel,-3,3,5,-5,2);
      line(z,edge,-3,2,5,-6);line(z,gold,-6,5,-2,1,2);line(z,gold,-5,0,0,5,2);rect(z,'#d6432c',-3,2,2,2);
    }else if(i===1){
      line(z,wine,-7,6,5,-6,2);line(z,gold,-7,6,4,-5);
      poly(z,'#52bfb7',[1,-4,7,-7,4,-1,1,-1]);line(z,edge,1,-2,6,-7);rect(z,'#ef533d',1,0,5,2);
    }else{
      poly(z,outline,[-6,0,1,-7,7,-7,7,-1,0,6]);
      poly(z,'#bb8edb',[-5,0,1,-6,6,-6,6,-1,0,5]);
      line(z,'#fff5ff',-5,0,1,-6);line(z,'#fff5ff',1,-6,6,-6);
      line(z,'#653c84',-2,1,3,-4,2);rect(z,'#ffdefe',2,-3,2,2);
      line(z,brass,-7,6,-3,2,2);line(z,gold,-6,-1,0,5,2);
      rect(z,'#ffc1ff',-4,2,2,2);rect(z,sun,-7,6,2,2)
    }
    z.restore()
  }
  // All slash geometry is sampled in the same pixel grid as the keeper.
  // The leading edge follows the contact frame, then lingers after the blade.
  const amber=['#f15423','#ffac31','#fff5a9'], violet=['#8c3ff1','#db88ff','#ffefff'];
  function crescent(z,x,y,rx,ry,start,end,tilt,width,inks,strength,lower=ry){
    if(strength<.015||abs(end-start)<.08)return;
    const opacity=z.globalAlpha,n=Math.ceil(11*abs(end-start))+4;
    const rim=[],outer=[],core=[],inside=[],echo=[];
    for(let i=0;i<=n;i++){
      let p=i/n,angle=lerp(start,end,p),u=rx*cos(angle),sy=sin(angle);
      let v=(sy>0?lower:ry)*sy+tilt*u;
      let r=1-.22*(1-p)**2,d=width/rx*sin(PI*p)*(.29+1.28*p);
      let a=r-d,b=r-d*.47,e=r-d*.19;
      rim.push(x+r*u,y+r*v);outer.push(x+a*u,y+a*v);
      core.push(x+b*u,y+b*v);inside.push(x+e*u,y+e*v);
      if(p>.18&&p<.76)echo.push(x+u*(r+.061),y+v*(r+.061));
    }
    z.globalAlpha=opacity*strength;
    for(let [pts,color] of [[outer,inks[0]],[core,inks[1]],[inside,inks[2]]]){
      for(let i=rim.length-2;i>=0;i-=2)pts.push(rim[i],rim[i+1]);
      poly(z,color,pts)
    }
    z.globalAlpha*=.69;
    for(let i=2;i<echo.length;i+=2){
      if(i===10||i===12)continue;
      line(z,inks[1],echo[i-2],echo[i-1],echo[i],echo[i+1])
    }
    z.globalAlpha=opacity
  }
  // Contact, follow-through and the next anticipation are a single path.
  // Starter and relic poses share a pair of exit grips. Signatures can
  // finish any link on a different stroke, even in the same chain.
  const links=[
    [[13,-17,.53],[12,-24,-1.67]],
    [[8,-21,.10,40],[6,-16,-.19,37]],
    [[12,-16,.29],[13,-24,-1.72]],
    [[12,-25,-1.30],[7,-17,.36]],
    [[10,-23,-.41,41],[7,-25,-.61,35]],
    [[12,-17,.33],[13,-24,-1.74]],
    [[14,-20,-.11],[13,-16,.55]], [[5,-16,.39,31],[10,-24,-.62,38]], [[12,-25,-1.24],[11,-19,.03]],
    [[9,-24,-1.48],[14,-22,-.17]], [[12,-19,.07,43],[10,-24,-1.38,37]], [[11,-16,.33],[10,-23,-.82]],
    [[11,-24,-1.69],[7,-18,.11]], [[11,-23,-.19,44],[9,-24,-.49,38]], [[6,-17,.24],[13,-24,-1.6]],
    [[11,-17,.34],[13,-22,-.19]], [[12,-18,.26,40],[7,-16,.26,34]], [[9,-23,-1.5],[5,-18,.23]]
  ];
  function turn(from,to,t){
    const d=to-from;
    return from+t*(d-tau*round(d/tau))
  }
  // End of a cut, height relative to the shoulders, pitch and spear reach.
  // A hook retracts to the hip while an uppercut finishes above the head.
  const exits={
    point:[13,-21,-.12,42],lunge:[16,-19,.04,46],split:[12,-22,-.26,42],
    cut:[13,-16,.43,38],rise:[11,-25,-1.74,35],crush:[14,-15,.27,35],
    rake:[5,-18,.26,31],bash:[7,-21,-2.58,29],wheel:[8,-18,-.52,36],
    harvest:[6,-17,.19,33],bloom:[9,-23,-1.11,34],storm:[15,-23,-.06,45],
    shock:[11,-17,.21,35],meteor:[12,-21,-.84,37],eclipse:[9,-20,-.93,35]
  };
  function handoff(type,stage,mounted,age,move){
    const item=gear[type],home=ready(item.family,0,mounted);
    const m=move||item.moves[stage];
    if(!m||m.finish||m.link===m.cycle)return home;
    const shape=m.pose??stage;
    const grip=m.sweep?exits.wheel:exits[m.beats?.at(-1).motion]||links[type][shape];
    if(!grip)return home;
    const [x,y,angle,front]=grip;
    const k=smooth(m.link,m.cycle,age??m.link);
    return {x:lerp(x,home.x,k),y:lerp(y-(mounted?3:0),home.y,k),
      angle:turn(angle,home.angle,k),front:item.family===1?lerp(front,home.front,k):undefined}
  }
  function startGrip(a,type,mounted,lean){
    return a.flow&&a.stage>0?handoff(type,a.stage-1,mounted,a.fromAge,a.fromMove):
      drawnGrip(gear[type].family,a.restBefore,mounted,lean)
  }
  // Draw both elbows under the weapon and close the fingers over its shaft.
  // The guiding hand slides down the pole rather than floating behind it.
  function brace(z,family,lean,x,y,angle,effort,bracers,front=0,length=58){
    const u=cos(angle),v=sin(angle),near=family===1?0:3;
    const far=family===1?Math.min(13,length-1-front):9;
    const hx=x-near*u,hy=y-near*v,fx=x-far*u,fy=y-far*v;
    if(family!==0){
      const ex=lerp(lean-4,(lean-3+fx)*.5-2,effort);
      arm(z,lean-3,-34,ex,lerp(-27,(fy-34)*.5+5,effort),fx,fy,bracers,true)
    }
    const bend=clamp(1-abs(hx-lean-3)/15);
    arm(z,lean+3,-34,lerp(lean+4,(lean+3+hx)*.5-2*bend,effort),
      lerp(-27,(hy-34)*.5+2+5*bend,effort),hx,hy,bracers);
    return {hx,hy,fx,fy,two:family!==0,bracers}
  }
  function grasp(z,h){
    if(h.two)gripHand(z,h.fx,h.fy,h.bracers);
    gripHand(z,h.hx,h.hy,h.bracers)
  }
  // A fast attack out of a dodge trails a compact wake at the tip.
  function wake(z,a,x,y,t,inks){
    if((!a.dashOpener&&a.variant!=='dash')||t<-.035||t>.14)return;
    const power=smooth(-.035,.005,t)*(1-smooth(.018,.14,t));
    const alpha=z.globalAlpha;
    z.globalAlpha*=power;
    const w=lerp(16,39,smooth(-.035,.06,t)),v=y+2*t;
    for(const side of [-1,1]){
      const h=(4+16*t)*side;
      poly(z,inks[1],[x-w,v+h*1.5,x-8,v+h*.62,x+3,v,x-10,v+h*.21]);
      line(z,inks[2],x-w+9,v+h*1.05,x-9,v+h*.4)
    }
    line(z,edge,x-w*.8,v,x+4,v);
    glow(z,x-7,v,21,inks[1],.82,9);speck(z,x,v,3,edge);
    z.globalAlpha=alpha
  }
  // Gathering motes telegraph a finisher. They collapse into one hot glint.
  function charge(z,x,y,p,color){
    if(p<=0||p>=1)return;
    const radius=24*(1-p),o=z.globalAlpha;
    z.globalAlpha*=smooth(0,.5,p);
    glow(z,x,y,24,color,p);
    for(let j=0;j<6;j++){
      let theta=j*tau/6+p*.9,u=cos(theta),v=sin(theta);
      line(z,color,x+u*radius,y+v*radius,x+u*(radius+4),y+v*(radius+4))
    }
    speck(z,x,y,1+4*p,edge);z.globalAlpha=o
  }
  // On a held finisher the windup stops halfway through. The gathered
  // light winds around the edge, then cuts forward as that stored force
  // is released. The core stays small enough to read the enemy behind it.
  function windupLight(z,x,y,a,inks){
    const p=clamp(a.age/a.move.windup),force=a.charge||0;
    if(!force){charge(z,x,y,p,inks[1]);return}
    const fade=1-smooth(.74,1,p),radius=6+force*10;
    const alpha=z.globalAlpha;
    z.globalAlpha*=fade;
    const phase=force*tau*1.48;
    glow(z,x,y,21+25*force,inks[1],.5+.45*force);
    for(const side of [0,PI]){
      const end=phase+side;
      crescent(z,x,y,radius,radius*.83,end-2.19,end,.12,4,inks,.86);
      speck(z,x+radius*cos(end),y+radius*.83*sin(end),1+force,inks[2])
    }
    for(let i=0;i<6;i++){
      const k=(force*2+i*.55)%1,theta=i*tau/6+phase*.16;
      const dist=radius+(1-k)*13;
      line(z,inks[1],x+cos(theta)*dist,y+sin(theta)*dist,
        x+cos(theta)*(dist+4),y+sin(theta)*(dist+4))
    }
    if(force>.76)speck(z,x,y,5+9*smooth(.76,1,force),inks[1]);
    speck(z,x,y,2+4*force,inks[2]);
    z.globalAlpha=alpha
  }
  function blade(z,x,y,angle,heavy,shine,floorY,extension=1){
    // Foreshorten the low recovery pass as the keeper brings it across the body.
    const len=heavy?44:26;
    // Only the exposed edge is limited by the floor. The hilt must still
    // line up with the case when the blade is fully inside.
    const ca=cos(angle),sa=Math.min(sin(angle),(floorY-y-1)/(len*Math.max(.01,extension)));
    const point=(u,v)=>[x+u*extension*ca-v*sa,y+u*extension*sa+v*ca];
    const stroke=(color,u,v,w,b,size=1)=>{
      const d=size>>1;
      if(u>1)u*=extension;
      if(w>1)w*=extension;
      line(z,color,x+u*ca-v*sa-d,y+u*sa+v*ca-d,x+w*ca-b*sa-d,y+w*sa+b*ca-d,size)
    };
    stroke(outline,-8,0,3,0,5);stroke(wine,-8,0,2,0,3);stroke(gold,-8,0,-7,0,3);
    if(heavy){
      stroke(outline,-12,0,-7,0,4);stroke(wine,-11,0,-5,0,3);
      jewel(z,x-12*ca,y-12*sa,2,gold,'#d784ff');
      poly(z,outline,[...point(0,-4),...point(32,-3),...point(45,0),...point(32,3),...point(0,4)]);
      poly(z,'#9465bd',[...point(2,-3),...point(32,-2),...point(43,0),...point(32,2),...point(2,3)]);
      stroke('#d6b5f6',2,-2,32,-1,2);stroke('#fff4ff',2,-3,32,-2);stroke('#fff4ff',32,-2,43,0);
      stroke('#503269',3,0,37,0,2);stroke('#d094ed',3,2,32,2);stroke('#ad87cb',32,2,43,0);
      for(let j=0;j<3;j++)stroke(shine>.5?edge:'#dc98ff',8+j*9,0,10+j*9,0)
    }else{
      stroke(outline,1,0,23,0,5);stroke(steel,1,0,24,0,3);
      stroke(frost,1,0,25,0);stroke(edge,2,-1,26,-1);
      stroke(steel,4,2,21,2)
    }
    const w=heavy?lerp(5,8,smooth(0,.33,extension)):5;
    stroke(outline,0,-w,0,w,4);stroke(brass,0,-w,0,w,3);stroke(gold,1,-w,1,w);
    jewel(z,x,y,heavy?3:2,gold,heavy?'#dc71ff':'#d94522');
    if(shine>.03){
      let [u,v]=point(len,0);
      glow(z,u,v,heavy?33:21,heavy?'#b567ff':'#ff9b28',shine*.87);
      if(shine>.5)speck(z,u,v,shine*3,edge)
    }
  }
  function spin(z,k,theta,reach,aerial){
    if(k<.015)return;
    const tilt=.041+.12*aerial;
    for(let j=0;j<2;j++){
      let end=theta+j*PI;
      const u=reach*cos(end),v=-28+10*sin(end)+tilt*u;
      // Dim the far half of the orbit as it passes behind the shoulder.
      const lit=k*(.61+.39*smooth(-.51,.45,sin(end)));
      crescent(z,0,-28,reach,10,end-2.97,end,tilt,22,amber,lit);
      glow(z,u,v,29,'#ff7b1b',lit,14);speck(z,u,v,lit*4,sun)
    }
    crescent(z,0,-28,reach*.85,9,theta-2.9,theta,tilt-.111,9,amber,k*.59)
  }
  function quake(z,age,reach,floorY){
    if(age<0||age>.36)return;
    let k=1-smooth(.15,.355,age),front=lerp(48,reach,smooth(0,.15,age));
    glow(z,46,floorY-3,46,'#d55dff',1-smooth(.01,.18,age),34);
    glow(z,front,floorY-4,50,'#af57ff',k,18);
    const opacity=z.globalAlpha;
    z.globalAlpha*=k;
    line(z,'#923aec',46,floorY-2,front,floorY-2,3);
    line(z,'#ffdaff',46,floorY-2,front,floorY-2);
    for(let j=0;j<7;j++){
      let x=lerp(47,reach-5,smooth(0,6,j)),p=(age-j*.024)/.204;
      if(p<0||p>=1)continue;
      let h=(j?19+sin(j*4)*8:41)*smooth(0,.19,p)*(1-smooth(.24,1,p));
      let u=x+7*h/24;
      poly(z,'#7639c1',[x-8,floorY,x-4,floorY-h*.4,u,floorY-h,x+5,floorY]);
      poly(z,'#e6a3ff',[x-5,floorY,u,floorY-h,x+2,floorY]);
      line(z,edge,x-5,floorY,u,floorY-h);
      rect(z,'#f7d1ff',x+8*p,floorY-h-5-p*14,2,3)
    }
    z.globalAlpha=opacity
  }
  // Positions are relative to the keeper's feet. The ready pose is its own
  // idle animation, independent of the running cycle and the combo counter.
  const belt={x:-1,y:-16,angle:2.80};
  // The scabbard and the end of the draw animation use one shoulder anchor.
  // Its profile follows the jacket. The rear view shows the full diagonal.
  const spine={x:-8,y:-26,dx:3,dy:20},across={x:-7,y:-27,dx:14,dy:20};
  const backAngle=Math.atan2(spine.dy,spine.dx);
  const hilt={x:spine.x-2*cos(backAngle),y:spine.y-2*sin(backAngle),angle:backAngle-tau,extension:0};
  function pose(g){
    if(g.swing)return g.swing;
    if(g.equipped<0||g.rest>=fullyStowed)return null;
    return g.rest<weaponReadyTime?{settle:g.rest}:{stow:g.rest}
  }
  function shoulder(lean=0,bob=0,t=0,phase=0,speed=0){
    // Pivot the entire sprite around the shoulder seam, keeping the hand
    // a fixed distance along the shaft instead of pivoting around the hip.
    const angle=-2.64-.09*speed+.023*sin(2.7*t)+speed*.027*sin(phase*2-.6);
    return {x:lean-2-11*cos(angle),y:-25-bob-11*sin(angle),angle,front:48}
  }
  function ready(index,seconds,mounted){
    const breath=sin(seconds*2.7),sway=sin(seconds*2.7-.65);
    if(index===0)return {x:11+.5*sway,y:(mounted?-23:-20)-.75*breath,
      angle:(mounted?-1.04:-.61)+.046*sway};
    if(index===1)return {x:11+.7*sway,y:(mounted?-24:-20)-.7*breath,
      angle:(mounted?-.63:-.135)+.031*sway,front:39};
    return {x:12+.4*sway,y:(mounted?-23:-19)-.85*breath,
      angle:(mounted?-1.17:-.91)+.034*sway}
  }
  // Keep the full five seconds in guard. The following quarter-second
  // return is visual only and can be interrupted at any frame.
  function drawnGrip(index,seconds,mounted,lean=0){
    const parked=index===0?{...belt,x:belt.x+lean}:index===1?shoulder(lean):{...hilt,x:hilt.x+lean};
    if(seconds==null||seconds>=fullyStowed)return parked;
    const guard=ready(index,seconds,mounted);
    if(seconds<=weaponReadyTime)return guard;
    const u=clamp((seconds-weaponReadyTime)/stowDuration);
    if(index===2){
      const arc=smooth(0,.71,u),seat=smooth(.71,1,u),slide=10*(arc-seat);
      return {x:lerp(guard.x,parked.x,arc)-cos(backAngle)*slide,y:lerp(guard.y,parked.y,arc)-sin(backAngle)*slide,
        angle:lerp(guard.angle,parked.angle,arc),extension:1-.78*arc-.22*seat}
    }
    // Take the short arc over the shoulder. A direct interpolation from
    // guard to belt points ornate blades through the ground mid-return.
    const f=smooth(0,1,u);
    return {x:lerp(guard.x,parked.x,f),y:lerp(guard.y,parked.y,f)-sin(PI*f)*(index?6:1),
      angle:turn(guard.angle,parked.angle,f),front:index===1?lerp(39,48,f):0,
      extension:index===0?1-smooth(.54,1,u):1}
  }
  function scabbard(z,x,y,angle,rear,briar=false,type=0){
    const tint=gear[type]?.inks;
    // Midnight leather, two gilt fittings and a small ruby at the belt.
    const u=cos(angle),v=sin(angle);
    function band(color,a,b,n=1,q=0){
      const d=n>>1;
      if(rear){a*=.74;b*=.74}
      line(z,color,x+a*u-v*q-d,y+a*v+u*q-d,x+b*u-v*q-d,y+b*v+u*q-d,n)
    }
    band(outline,-8,23,5);band('#32274a',-8,23,3);
    band(outline,23,26,3);band(gold,23,25);
    band(tint?tint[1]:briar?moss[1]:'#b49ca2',3,22,1,1);band('#39213a',3,23,1,-1);
    for(const j of [3,6,21,23]){
      band(brass,j,j,3);band(gold,j,j,1,1);band(sun,j,j)
    }
    band(wine,-7,-1,3);band('#e58243',-7,-2,1,1);
    band(gold,-8,-7,3);band(sun,-8,-7,1,1);
    const dx=round(v*5),dy=round(u*5);
    line(z,outline,x-dx-1,y+dy-1,x+dx-1,y-dy-1,3);
    line(z,gold,x-dx,y+dy,x+dx,y-dy);
    jewel(z,x,y,2,brass,tint?tint[1]:briar?moss[1]:'#f45034');
    if(tint){
      band(tint[0],-7,-3,3);
      for(let j=0;j<floor(type/3)-1;j++)band(tint[2],9+j*3,9+j*3,2);
      band(tint[1],-8,-7,2)
    }
  }
  function shaft(z,x,y,angle,front,back,t){
    const ca=cos(angle),sa=sin(angle),u=x+front*ca,v=y+front*sa;
    const b=u-10*ca,d=v-10*sa;
    line(z,outline,x-ca*back-1,y-sa*back-1,u-1,v-1,3);
    line(z,'#be6234',x-ca*back,y-sa*back,u,v,2);line(z,gold,x-ca*back,y-sa*back,u,v);
    for(const n of [back-1,back-5]){
      rect(z,brass,x-n*ca-1,y-n*sa-1,3,3);rect(z,sun,x-n*ca,y-n*sa-1)
    }
    poly(z,outline,[u+ca,v+sa,b-sa*4,d+ca*4,b-3*ca,d-3*sa,b+sa*4,d-ca*4]);
    poly(z,'#31959c',[u,v,b-sa*3,d+ca*3,b-2*ca,d-2*sa,b+sa*3,d-ca*3]);
    line(z,edge,b,d,u,v);line(z,'#abfff4',b+sa*2,d-ca*2,u,v);
    const tail=d+4+round(1.5*sin(t*4));
    poly(z,'#9c243c',[b,d-1,b-6,d+2,b-12,tail-2,b-8,tail,b-8,tail+2,b-3,d+4,b,d+3]);
    line(z,'#ff5939',b-1,d,b-7,d+3);line(z,'#ff5939',b-7,d+3,b-11,tail-1);
    rect(z,brass,b-2,d-1,4,3);rect(z,sun,b-1,d-1,2)
  }
  function gripHand(z,x,y,bracers){
    rect(z,outline,x-2,y-2,5,5);
    rect(z,bracers?.shadow??'#9a4b34',x-1,y-1,3,3);
    rect(z,bracers?.leather??gold,x-1,y-1,3,2);
    rect(z,bracers?.highlight??sun,x,y-1,2)
  }
  function arm(z,x,y,elbowX,elbowY,wristX,wristY,bracers,far=false){
    const segment=(a,b,d,e,color,size)=>{
      const n=size>>1;
      line(z,color,a-n,b-n,d-n,e-n,size)
    };
    segment(x,y,elbowX,elbowY,outline,5);
    segment(elbowX,elbowY,wristX,wristY,outline,5);
    if(bracers){
      const cloth=far?bracers.shadow:bracers.sleeve;
      segment(x,y,elbowX,elbowY,cloth,3);
      segment(elbowX,elbowY,wristX,wristY,cloth,3);
      // Keep the silver cuff at the wrist as the elbow opens and closes.
      const dx=elbowX-wristX,dy=elbowY-wristY;
      const reach=5/Math.max(5,Math.hypot(dx,dy));
      const cx=wristX+dx*reach,cy=wristY+dy*reach;
      segment(cx,cy,wristX,wristY,bracers.steel,3);
      if(!far)segment(cx,cy-1,wristX,wristY-1,bracers.edge,1);
      return
    }
    segment(x,y,elbowX,elbowY,far?'#44344d':'#674159',3);
    segment(elbowX,elbowY,wristX,wristY,far?'#7c3b30':'#ac5731',3);
    segment(elbowX,elbowY-1,wristX,wristY-1,far?brass:gold,1)
  }
  function backSheath(z,lean,bob,rear,sheathed,celestial=false,type=-1){
    const tint=gear[type]?.inks;
    const anchor=rear?across:spine;
    const {dx,dy}=anchor,x=lean+anchor.x,y=anchor.y-bob;
    const len=Math.hypot(dx,dy),u=dx/len,v=dy/len;
    const at=(d,w)=>[x+d*u+w*v,y+d*v-w*u];
    function stroke(color,a,w,b,h,size=1){
      const [sx,sy]=at(a,w),[ex,ey]=at(b,h),k=size>>1;
      line(z,color,sx-k,sy-k,ex-k,ey-k,size)
    }
    if(!rear){
      line(z,outline,x+1,-26-bob,lean-1,-20-bob,3);
      line(z,'#a35332',x+1,-26-bob,lean-1,-20-bob,2);
      line(z,gold,x+1,-26-bob,lean-1,-20-bob)
    }
    // A single highlight down one seam, with brass only at the two ends.
    poly(z,outline,[...at(0,-3),...at(0,3),...at(len-6,2),...at(len,0),...at(len-6,-2)]);
    poly(z,'#473056',[...at(1,-2),...at(1,2),...at(len-6,1),...at(len-2,0),...at(len-6,-1)]);
    stroke(tint?tint[1]:celestial?solar[1]:'#a785b5',1,-2,len-6,-1);
    stroke('#271b35',3,1,len-4,0);
    stroke(brass,len-6,-1,len-6,1,2);stroke(gold,len-6,-1,len-2,0);
    stroke(outline,0,-3,0,3,3);stroke(brass,0,-3,0,3);stroke(gold,1,-2,1,1);
    if(!sheathed)return;
    stroke(outline,-14,0,-2,0,4);stroke('#78304e',-13,0,-2,0,2);
    for(let d=-12;d<-4;d+=3)stroke('#df915e',d,-1,d+1,0);
    const span=rear?7:5;
    for(const s of [-1,1]){
      const tip=span*s;
      stroke(outline,-2,0,-2,tip,3);stroke(outline,-2,tip-s,-4,tip+s,3);
      stroke(brass,-2,0,-2,tip,2);stroke(gold,-3,0,-3,tip);
      stroke(sun,-3,tip-s,-4,tip+s)
    }
    jewel(z,...at(-2,0),2,gold,tint?tint[0]:celestial?solar[0]:'#dd8bff');
    jewel(z,...at(-15,0),2,gold,tint?tint[1]:celestial?solar[1]:'#e295ff');
    if(tint){
      stroke(tint[0],-12,0,-4,0,2);
      for(let j=0;j<3;j++)stroke(tint[2],-12+j*3,-1,-11+j*3,0);
      stroke(tint[1],-2,-4,-2,4)
    }
  }
  function carry(z,type,lean,bob,t,phase,speed,rear=false,bracers=null){
    const index=type>=3?gear[type].family:type;
    if(index===0){
      const rock=rear?0:speed*.026*sin(phase*2-.6);
      scabbard(z,belt.x+lean+(rear?2:0),belt.y-bob,belt.angle+rock+(rear?-.32:.06*speed),rear,type===3,type)
    }else if(index===1){
      // The climbing sprite needs both hands on the rungs.
      if(rear){
        if(type>=4)relic(z,type,lean-3,-24-bob,-2.10,34);
        else shaft(z,lean-3,-24-bob,-2.10,34,24,t);
        return
      }
      const g=shoulder(lean,bob,t,phase,speed);
      arm(z,lean+2,-22-bob,lean+3,-15-bob,g.x,g.y,bracers);
      if(type>=4)relic(z,type,g.x,g.y,g.angle,g.front);
      else shaft(z,g.x,g.y,g.angle,g.front,58-g.front,t);
      gripHand(z,g.x,g.y,bracers)
    }else if(index===2)backSheath(z,lean,bob,rear,true,type===5,type)
  }
  function sweep(z,heavy,a,mounted,lean,bob,aerial,bracers){
    const {stage,age,move:{windup,active,cycle,reach,behind,backhand}}=a;
    const type=heavy?2:0,grip=startGrip(a,type,mounted,lean);
    const to=handoff(type,stage,mounted,age,a.move),floorY=mounted?-1:-13+bob+8*aerial;
    const pose=a.move.pose??stage;
    const rising=pose===1,last=pose===2,slam=heavy&&last,orbit=!heavy&&last;
    const dt=age-windup,prep=Math.min(heavy?.104:.062,windup*.62);
    const load=smooth(0,windup-prep,age),release=smooth(-prep,.002,dt);
    const follow=smooth(0,active*(orbit?.93:.74),dt);
    const back=smooth(windup+active*.86,a.move.link??cycle,age);
    const energy=smooth(-prep,.002,dt)*(1-smooth(active*.49,active*1.42,dt));
    const pull=load*(1-release),push=release*(1-.14*follow);
    const lift=(1-(grip.extension??1))*sin(PI*load);
    const baseX=lerp(grip.x,8,load)-4*pull+8*push-6*lift+lean*load*.56;
    // Draw higher, then drive down through the contact pose. The return
    // cut starts low and lifts, so a midair link retains its direction.
    const arc=aerial*((rising?3:-4)*pull+(rising?-2:2)*push);
    const baseY=lerp(grip.y-12,-32,load)+(rising?5:slam?-11:backhand?2:-6)*pull+(rising?-6:slam?4:backhand?2:-1)*push-11*lift+arc;
    const x=lerp(baseX,to.x,back),y=lerp(baseY,to.y-12,back);
    const low=Math.asin(clamp((floorY-y-1)/(heavy?44:26),0,1));
    const start=rising?low:orbit||backhand?-2.89:(slam?-2.02:heavy?-1.98:-1.65)-.28*aerial;
    const meet=slam?low:rising?-.12-.22*aerial:.045+(heavy?.28:.36)*aerial;
    const end=orbit?tau-.58:backhand?.39:slam?low:rising?-1.81:low;
    let theta=turn(grip.angle,start,load);
    // The final sword sweep turns all the way through. Project that rotation
    // into a shallow ellipse, shortening the edge when it points toward us.
    if(load===1)theta=lerp(lerp(start,meet,release),end,follow);
    let extension=lerp(grip.extension??1,1,load);
    if(orbit||backhand){
      if(orbit)spin(z,energy,theta,reach,aerial);
      else if(energy>.01){
        // A low, flat return stroke across the waist, swept from behind.
        const cx=(reach-behind)*.5,r=reach-cx,tilt=.17*aerial-.07;
        const tail=lerp(start,theta,.83*smooth(0,active,dt));
        const tx=cx+r*cos(theta),ty=-30+sin(theta)*12+(tx-cx)*tilt;
        crescent(z,cx,-30,r,12,tail,theta,tilt,10,amber,energy);
        glow(z,tx,ty,33,amber[1],energy*.75,10);
        speck(z,tx,ty,4*energy,amber[2])
      }
      const orbitMix=(orbit?release:load)*(1-back),dx=cos(theta);
      const dy=orbit?.33*sin(theta)+.12*aerial*dx:.24*sin(theta)+(.17*aerial-.07)*dx;
      extension*=lerp(1,Math.hypot(dx,dy),orbitMix);
      theta=turn(theta,Math.atan2(dy,dx),orbitMix)
    }
    theta=turn(theta,to.angle,back);
    const inks=heavy?violet:amber,len=heavy?44:26;
    if(a.move.finish&&dt<0)windupLight(z,x+cos(theta)*len,y+sin(theta)*len,a,inks);
    if(!orbit&&!backhand&&energy>.01){
      // Both traces terminate on the leading edge. A slim highlight bridges
      // the metal tip and the outer arc while the trailing edge catches up.
      const tip=theta,tail=lerp(start,tip,smooth(active*.27,active*1.44,dt)*.89);
      const radius=lerp(len+2,slam?48:reach-x,energy);
      const lower=Math.min(radius,(floorY-y-1)/Math.max(.01,sin(tip),sin(tail)));
      glow(z,reach*.58,-32,43,inks[0],energy*.42,31);
      crescent(z,x,y,radius,radius,tail,tip,0,heavy?17:13,inks,energy,lower);
      crescent(z,x,y,radius*.81,radius*.81,lerp(tail,tip,.20),tip,0,6,inks,energy*.67,lower*.81);
      const opacity=z.globalAlpha;z.globalAlpha*=energy;
      const tx=x+radius*cos(tip),ty=y+(sin(tip)>0?lower:radius)*sin(tip);
      const u=x+(len-2)*cos(tip),v=y+(len-2)*sin(tip);
      poly(z,inks[1],[u,v,tx,ty,u+3*sin(tip),v-3*cos(tip)]);
      line(z,inks[2],u,v,tx,ty);
      z.globalAlpha=opacity;
      wake(z,a,reach,-32,dt,inks)
    }
    const hands=brace(z,heavy?2:0,lean,x,y,theta,load*(1-back),bracers);
    blade(z,x,y,theta,heavy,Math.max(.48*pull,energy),floorY,extension);
    grasp(z,hands)
  }
  function comet(z,x,y,end,tilt,k,last,age){
    if(k<.01)return;
    const opacity=z.globalAlpha,h=last?10:5,ey=y+(end-x)*tilt;
    z.globalAlpha*=k;
    glow(z,(end+x)/2,(ey+y)/2,Math.max(13,end-x),'#35cce5',.66,h*2.4);
    for(let side of [-1,1]){
      poly(z,'#239faf',[x,y,end-23,ey+h*side-23*tilt,end,ey]);
      poly(z,'#89fff3',[x,y,end-18,ey+h*.56*side-18*tilt,end,ey]);
      line(z,'#92ffff',x+7,y+h*side,end-19,ey+h*.16*side-19*tilt);
      if(last){
        let off=side*(h+6+age*30);
        line(z,'#4ef5f9',x-6,y+off,end-28,ey+off*.48);
        line(z,'#c5feff',end-28,ey+off*.48,end-8,ey+off*.48-3*side);
      }
    }
    line(z,edge,x,y,end,ey,2);speck(z,end,ey,last?5:3,edge);
    glow(z,end,ey,30,'#5dfdf7',.98,17);
    if(last&&age>0){
      for(let j=0;j<2;j++){
        let center=34+j*31+age*118;
        if(center>end-18)continue;
        let at=y+(center-x)*tilt;
        for(let q=-1.44;q<=1.45;q+=.079){
          let rx=7+j*3,ry=17+age*39;
          rect(z,j?'#affff9':'#58dffb',center+rx*cos(q),at+ry*sin(q),2,2)
        }
      }
    }
    z.globalAlpha=opacity
  }
  // A short sweep through both sides of the stance. Project shaft and
  // hands on the same ellipse so the far grip never slips off the pole.
  const tide=['#13829c','#4ee1e9','#e2fffa'];
  function shaftSweep(z,a,t,mounted,lean,aerial,bracers){
    const {age,stage,move:{windup,active,link,reach,behind}}=a;
    const g=startGrip(a,1,mounted,lean),to=handoff(1,stage,mounted,age,a.move);
    const dt=age-windup,draw=smooth(0,windup*.72,age);
    const back=smooth(windup+active*.88,link,age),load=draw*(1-back);
    const k=smooth(-.028,.004,dt)*(1-smooth(active*.63,active+.062,dt));
    const theta=-2.26+tau*smooth(-.022,active,dt),tilt=.07+.12*aerial;
    const u=cos(theta),v=.36*sin(theta)+tilt*u;
    const angle=turn(turn(g.angle,Math.atan2(v,u),draw),to.angle,back);
    const length=58*lerp(1,Math.hypot(u,v),load);
    const front=length*lerp(lerp(g.front,36,draw),to.front,back)/58;
    const x=lerp(lerp(g.x,4+lean*.55+u*8,draw),to.x,back);
    const y=lerp(lerp(g.y,-21+v*9,draw),to.y,back)-12;
    const mid=.5*(reach-behind),radius=reach-mid;
    if(k>.01)for(const side of [0,PI]){
      const end=theta+side;
      const tx=mid+cos(end)*radius,ty=-32+sin(end)*13+tilt*(tx-mid);
      crescent(z,mid,-32,radius,13,end-3.07,end,tilt,side?10:14,tide,k);
      glow(z,tx,ty,23,tide[1],k,12);speck(z,tx,ty,3*k,tide[2])
    }
    const hands=brace(z,1,lean,x,y,angle,load,bracers,front,length);
    shaft(z,x,y,angle,front,length-front,t);
    grasp(z,hands)
  }
  function thrust(z,a,t,mounted,lean,aerial,bracers){
    if(a.move.sweep)return shaftSweep(z,a,t,mounted,lean,aerial,bracers);
    const {age,stage,move:{windup,active,link,reach,flick}}=a;
    const pose=a.move.pose??stage;
    const dt=age-windup,last=pose===2,high=pose===1;
    const grip=startGrip(a,1,mounted,lean),to=handoff(1,stage,mounted,age,a.move);
    const load=smooth(0,windup,age),out=smooth(0,.05,dt);
    const back=smooth(windup+active*.85,link,age);
    const hit=out*(1-smooth(active*.62,active*1.45,dt));
    // The two jabs keep different heights. The flick whips the point
    // upward after the sweep, ready to pull back for the long thrust.
    const aim=(mounted?.105:0)+aerial*(high?.215:last?.14:.17);
    const tilt=aim+(flick?.105-.385*smooth(-.009,.065,dt):high?-.143:last?.028:.097);
    // The pole retracts through the rear hand, then snaps from the hip.
    // Keeping a visible butt behind the hand makes each jab read separately.
    const angle=turn(turn(grip.angle,tilt-.05*(1-hit),load),to.angle,back);
    const x=lerp(lerp(grip.x,3+hit*13+lean*.6,load),to.x,back);
    const y=lerp(lerp(grip.y-12,-32+(high?4:last?0:-4)-hit*2-aerial*(5-4*hit),load),to.y-12,back);
    const front=lerp(lerp(grip.front,31+16*hit,load),to.front,back);
    if(last&&dt<0)charge(z,x+front*cos(angle),y+front*sin(angle),age/windup,'#54fff9');
    const k=smooth(-.025,.004,dt)*(1-smooth(active*.57,active*1.56,dt));
    const tip=reach*(.4+.6*out);
    if(flick&&k>.01){
      const r=Math.max(13,tip-x);
      crescent(z,x,y,r,r,.19,tilt-aim,aim,13,tide,k,Math.min(r,66))
    }
    comet(z,x+8,y+tilt*8,tip,tilt,k,last,dt);
    wake(z,a,tip,y+tilt*(tip-x),dt,['#239faf','#54fff9','#e4ffff']);
    const hands=brace(z,1,lean,x,y,angle,load*(1-back),bracers,front);
    shaft(z,x,y,angle,front,58-front,t);
    grasp(z,hands)
  }
  // Each magical trail follows the same plane as its airborne weapon.
  function frostTilt(stage,id,aerial){
    return stage===0?-.05+.24*aerial:(id-1)*.085+.115*aerial
  }
  function relicTrail(z,type,stage,h,t,y,inks,rotation,hx,hy,theta,aerial){
    const k=smooth(-.04,0,t)*(1-smooth(h.duration*.5,h.duration+.07,t));
    if(k<.01)return;
    const {id,front,back}=h,p=smooth(-.05,.005,t),phase=clamp(t/h.duration);
    const o=z.globalAlpha;
    z.globalAlpha*=k;
    if(type===3&&stage===1){
      // Hook the furthest target, retracting the vine through the blade.
      const tip=lerp(18,front,p*(1-smooth(.065,.21,t)));
      for(let j=0;j<15;j++){
        const x=lerp(14,tip,j/15),u=lerp(14,tip,(j+1)/15);
        const v=-32+6*sin(j*.65+phase*5)+aerial*.15*x,w=-32+6*sin((j+1)*.65+phase*5)+aerial*.15*u;
        line(z,moss[0],x,v,u,w,4);line(z,moss[1],x,v,u,w,2);
        if(j%3===2)poly(z,moss[2],[x,v,u,w,x-6,v+(j%2?8:-8)])
      }
      crescent(z,tip-9,-33+aerial*.15*tip,11,15,-2.1,2.4,0,8,moss,1)
    }else if(type===3&&stage===2){
      for(const d of [-1,1]){
        const reach=d>0?front:back;
        for(let j=0;j<6;j++){
          const x=d*(17+(reach-31)*j/5);
          const rise=smooth(-.056,.011,t-.004*j);
          const v=y-rise*((id?36:22)+10*cos(j*3+id)),u=x+d*14*rise;
          poly(z,moss[0],[x-9,y,x-4,Math.min(y,v+15),u,v,x+6,Math.min(y,v+19),x+9,y]);
          poly(z,moss[1],[x-6,y,u,v,x,Math.min(y,v+19),x+2,y]);
          line(z,moss[2],x-6,y,u,v);
          rect(z,moss[2],x+2*d,v-11*phase,2,3)
        }
        glow(z,d*reach*.55,y-4,reach*.6,moss[1],k*.58,17)
      }
    }else if(type===4&&stage!==1){
      const tilt=frostTilt(stage,id,aerial);
      const tip=lerp(26,front,p),v=-34+tip*tilt;
      comet(z,18,-34+18*tilt,tip,tilt,k,stage===2,Math.max(t,0));
      for(let j=0;j<4;j++){
        const u=tip-j*12,w=v-tilt*j*12+(j%2?1:-1)*phase*16;
        poly(z,ice[0],[u,w,u-14,w-4,u-19,w,u-14,w+4]);
        poly(z,ice[2],[u,w,u-14,w-4,u-17,w]);
        line(z,ice[1],u,w,u-14,w+4)
      }
    }else if(stage===1){
      const theta=rotation;
      const mid=(front-back)/2,r=(front+back)/2,tilt=(id?-.07:.05)+.12*aerial;
      for(const d of [0,PI]){
        const end=theta+d;
        crescent(z,mid,-29,r,11,end-2.92,end,tilt,21,inks,.58+.42*smooth(-.4,.6,sin(end)));
        const u=mid+r*cos(end),v=-29+11*sin(end)+(u-mid)*tilt;
        glow(z,u,v,34,inks[1],k,18);speck(z,u,v,4,inks[2])
      }
    }else if(type===5&&id===1){
      const mid=(front-back)/2,r=(front+back)/2*lerp(.36,1,p);
      glow(z,mid,-22,r,solar[0],k,63);
      for(let j=0;j<13;j++){
        const a=PI*j/12;
        const u=mid+r*cos(a),v=-17-52*sin(a),s=(1-phase*.58)*.65;
        const x=lerp(u,mid,s),w=lerp(v,-17,s);
        line(z,solar[0],x,w,u,v,4);line(z,solar[1],x,w,u,v,2);speck(z,u,v,3,solar[2])
      }
      crescent(z,mid,-17,r,52,-PI,0,0,19,solar,1);
      crescent(z,mid,-17,r*.84,43,0,-PI,0,13,solar,.78)
    }else{
      const start=id?.36+.22*aerial:-1.98-.28*aerial,end=id?-1.5-.22*aerial:.35+.22*aerial;
      const lead=lerp(start,end,smooth(-.04,.016,t));
      const tail=lerp(start,lead,smooth(h.duration*.17,h.duration+.07,t)*.97);
      glow(z,front*.6,-32,43,inks[1],k*.56,27);
      const radius=lerp(type===5?44:31,front-11,p);
      crescent(z,11,-32,radius,38,tail,lead,0,type===5?19:14,inks,1,31);
      crescent(z,11,-32,radius*.81,29,lerp(tail,lead,.24),lead,0,6,inks,.76,25);
      if(type===5){
        // Pull light directly off the solar edge as it cleaves the air.
        const tipX=11+radius*cos(lead),tipY=-32+(lead>0?31:38)*sin(lead);
        const u=hx+39*cos(theta),v=hy+39*Math.min(sin(theta),(y+8*aerial-hy-1)/45);
        glow(z,u,v,21,solar[1],k*.83,14);
        poly(z,solar[1],[u,v-5,tipX,tipY,u,v+2]);
        line(z,solar[2],u,v,tipX,tipY)
      }
    }
    z.globalAlpha=o
  }
  function relicStrike(z,type,a,mounted,lean,bob,aerial,bracers){
    const {age,move:{pose:stage=a.stage,windup,active,link,beats}}=a;
    const family=gear[type].family,inks=[moss,ice,solar][family];
    const dt=age-windup,draw=smooth(0,windup*.63,age);
    const back=smooth(windup+active*.89,link,age);
    const g=startGrip(a,type,mounted,lean),to=handoff(type,a.stage,mounted,age,a.move);
    const y0=mounted?-1:-13+bob;
    const lance=type===4&&stage!==1,spin=type!==3&&stage===1;
    let angle=lance?-.37:spin?-2.29:-1.98-.28*aerial,reach=0;
    for(const h of beats){
      const t=dt-h.at,pass=smooth(-.04,.016,t);
      const hit=pass*(1-smooth(h.duration*.45,h.duration+.035,t));
      reach=Math.max(reach,hit);
      if(lance){
        const tilt=frostTilt(stage,h.id,aerial);
        angle=lerp(angle,tilt,hit)
      }else if(spin){
        angle+=tau*smooth(-.04,h.duration,t)
      }else if(stage===0){
        // The hooked edge comes up across the first slash in the second cut.
        angle=lerp(angle,h.id?-1.5-.22*aerial:.35+.22*aerial,pass)
      }else if(stage===1){
        angle=lerp(angle,-.02+.15*aerial,pass)+.42*smooth(.055,.16,t)
      }else if(!h.id){
        angle=lerp(angle,.42+.22*aerial,pass)
      }else{
        // Gather at the floor before the second bloom or the solar release.
        angle=lerp(angle,type===5?-1.26:-.81,smooth(-.025,.092,t))
      }
    }
    const rotation=angle;
    const slide=sin(PI*draw)*(1-(g.extension??1));
    let dx=6+reach*(lance?10:8),dy=-34+(lance?angle*6:-5*(1-reach))-4*aerial*(1-reach);
    let extension=lerp(g.extension??1,1,draw);
    if(spin){
      const u=cos(angle),v=sin(angle),slant=.12*aerial*u;
      dx=4+10*u;dy=-35+4*v+10*slant;
      extension*=lerp(1,Math.hypot(u,.36*v+slant),draw*(1-back));
      angle=Math.atan2(.36*v+slant,u)
    }else if(stage===2&&beats.length>1&&dt>0){
      const press=smooth(0,.065,dt)*(1-smooth(beats[1].at,beats[1].at+.1,dt));
      dy+=9*press
    }
    const x=lerp(lerp(g.x,dx+.52*lean,draw)-6*slide,to.x,back);
    const y=lerp(lerp(g.y-12,dy,draw)-12*slide,to.y-12,back);
    const theta=turn(turn(g.angle,angle,draw),to.angle,back);
    const front=type===4?lerp(lerp(g.front,33+14*reach,draw),to.front,back):type===3?30:44;
    for(const h of beats){
      const t=dt-h.at;
      relicTrail(z,type,stage,h,t,y0,inks,rotation,x,y,theta,aerial);
      if(!h.id)wake(z,a,h.front,lance?-34-h.front*.05:-32,t,inks)
    }
    if(a.move.finish&&dt<0)windupLight(z,x+front*cos(theta),y+front*sin(theta),a,inks);
    if(type===5&&stage===2&&beats.length>1&&dt>0&&dt<beats[1].at)
      charge(z,25,y0-5,dt/beats[1].at,solar[1]);
    const hands=brace(z,family,lean,x,y,theta,draw*(1-back),bracers,front);
    relic(z,type,x,y,theta,front,extension,y0+8*aerial);
    grasp(z,hands)
  }
  // Signature beats are scheduled by the same contact clock as collision.
  // Keep a short fading afterimage when the next contact begins.
  function signatureTrail(z,type,h,t,ground,aerial,drop){
    const {motion:m,front:f,back:b,duration:d}=h;
    const k=smooth(-.046,0,t)*(1-smooth(.48*d,d+.054,t));
    if(k<.015)return;
    const inks=gear[type].inks,[dark,mid,light]=inks;
    const alpha=z.globalAlpha,p=smooth(-.035,d,t),burst=smooth(-.04,.036,t);
    const x=(f-b)*.5,r=f-x,tilt=.10*aerial,y=-33+3*aerial;
    z.globalAlpha=alpha*k;
    if(m==='cut'||m==='rise'||m==='crush'){
      const up=m==='rise',heavy=m==='crush';
      const a=up?.53:-1.95,tip=lerp(a,up?-1.98:.58,burst);
      crescent(z,4,y,f-4,heavy?51:37,a,tip,tilt,heavy?20:11,inks,1,17);
      if(type===12||type===17){
        crescent(z,1,y-5,f-13,31,a,tip-.3,-.08,7,[outline,dark,mid],.83,12)
      }
      if(type===15)speck(z,4+(f-4)*cos(tip),y+sin(tip)*(tip<0?37:17),4,light);
      if(type===11){
        for(let j=1;j<=8;j++){
          const th=tip-j*.23,l=sin(th)<0?40:16;
          const u=f*cos(th),v=y+l*sin(th);
          poly(z,mid,[u-6,v-3,u+6,v-6,u+3,v+3])
        }
      }
      if(heavy){
        const q=smooth(.005,d,t),end=18+q*(f-18);
        glow(z,end,ground,34,mid,.8,10);
        poly(z,mid,[12,ground,end+5,ground-1,end-2,ground-11*q]);
        line(z,light,13,ground,end+2,ground-2)
      }
    }else if(m==='wheel'||m==='harvest'||m==='bloom'){
      const angle=-2.42+tau*smooth(-.04,d,t);
      const span=m==='wheel'?3.7:5.4;
      crescent(z,x,y,r,21,angle-span,angle,tilt,13,inks,1,15);
      if(type===11){
        for(let j=1;j<=7;j++){
          const th=angle-j*.43,c=cos(th),s=sin(th);
          const u=x+r*c,v=y+(s<0?21:15)*s+tilt*(u-x);
          poly(z,mid,[u-5*s,v+3*c,u+5*s,v-3*c,u+8*c-6*s,v+5*s+3*c]);
          line(z,light,u-5*s,v+3*c,u+8*c-6*s,v+5*s+3*c)
        }
      }
      if(m!=='wheel'){
        crescent(z,x,y,r*.9,26,PI-angle+4.3,PI-angle,-.07,9,inks,.77,13);
        for(let j=0;j<12;j++){
          const w=j*PI/6+1.5*p,scale=m==='harvest'?1-.64*p:.54+.46*p;
          const u=x+cos(w)*r*scale,v=y+sin(w)*21-7*p;
          const s=sin(w)*5,c=cos(w)*8;
          poly(z,mid,[u+c,v+s,u-s*.6,v+c*.3,u-c,v-s,u+s*.6,v-c*.3]);
          line(z,light,u,v,u+c*.8,v+s*.8)
        }
      }
    }else if(m==='bash'){
      // Project the shield-shaped guard ahead of a short, reversed strike.
      const u=17+(f-17)*burst;
      for(let j=0;j<3;j++){
        const q=u-9*j,dy=17-3*j;
        poly(z,inks[j],[q-14,y-dy,q-6,y-dy,q,y,q-6,y+dy,q-14,y+dy,q-8,y]);
        line(z,light,q-6,y-dy,q,y)
      }
      glow(z,u,y,19,mid,.68);
      speck(z,u,y,4,light)
    }else if(m==='storm'){
      const end=f*burst;
      let u=22,v=y;
      for(let j=1;j<=11;j++){
        const vx=22+(end-22)*j/11,vy=y+tilt*vx+9*sin(j*5.6+floor(t*42)*1.77)+4*(j%2);
        line(z,dark,u-2,v-2,vx-2,vy-2,5);line(z,mid,u-1,v-1,vx-1,vy-1,3);
        line(z,light,u,v,vx,vy);
        if(j%3===2){
          line(z,mid,vx,vy,vx+14,vy-18,2);line(z,light,vx+14,vy-18,vx+8,vy-14)
        }
        u=vx;v=vy
      }
      glow(z,u,v,34,mid,1);speck(z,u,v,5,light)
    }else if(m==='meteor'){
      for(let j=0;j<3;j++){
        const q=smooth(-.05+j*.015,.028+j*.013,t);
        const u=f-j*f*.31-(21+drop*.32)*(1-q),v=ground-55*(1-q)-2+drop*q;
        const tail=63+drop*q;
        poly(z,dark,[u-tail*.53,v-tail,u-7,v,u+5,v-6]);
        poly(z,mid,[u-tail*.43,v-tail+3,u-3,v,u+3,v-4]);
        line(z,light,u-tail*.24,v-tail*.56,u,v,2);
        speck(z,u,v,5,light);glow(z,u,v,23,mid,.91);
        if(q===1&&drop>0){
          const span=6+13*p;
          line(z,mid,u-span,v+2,u+span,v+2,2);
          line(z,light,u-span*.62,v+1,u+span*.62,v+1)
        }
      }
    }else if(m==='shock'){
      for(const side of [-1,1]){
        const reach=side>0?f:b;
        for(let j=1;j<=6;j++){
          const q=clamp((burst-j*.08)*2),u=side*reach*j/6,v=ground-(13+j*3)*q*(1-p*.5);
          poly(z,dark,[u-11,ground,u+side*7,v,u+8,ground]);
          poly(z,mid,[u-5,ground,u+side*7,v,u+2,ground]);
          line(z,light,u+side*7,v,u+side*5,v+5);
          rect(z,light,u,v-p*18,2,2)
        }
      }
    }else if(m==='eclipse'){
      const radius=5+22*(1-p);
      glow(z,x,y,69,mid,.95);
      oval(z,mid,x,y,radius+2);oval(z,'#1b122e',x+2,y-1,radius);
      for(let j=0;j<2;j++){
        const a=PI*j+p*3.4;
        crescent(z,x,y,r*(1-.57*p),23,a-3.1,a,j?.11:-.11,12,inks,1)
      }
      line(z,mid,-b,y,f,y);line(z,light,-b+16,y,f-16,y);speck(z,x,y,10,light)
    }else{
      const rake=m==='rake',split=m==='split';
      const end=lerp(18,f,burst)*(rake?1-.54*p:1),w=m==='lunge'?8:5;
      const slope=.071*aerial+(m==='point'?-.08:rake?.08:-.01);
      const v=y+slope*end;
      poly(z,dark,[11,y,end*.51,y-w,end,v,end*.36,y+w]);
      poly(z,mid,[23,y,end*.68,v-3,end,v,end*.68,v+3]);
      line(z,light,29,y+29*slope,end,v);speck(z,end,v,3,light);
      if(rake){
        crescent(z,end-17,v-8,19,18,-1.3,2.4,0,8,inks,1);
        for(let j=0;j<4;j++)line(z,mid,end+j*7,v+3,end+j*7+9,v-5)
      }
      if(split)for(const side of [-1,1]){
        const u=end*.84,v2=v+side*13;
        poly(z,side>0?mid:light,[33,y,u-16,v2-2,u,v2,u-18,v2+2]);
        speck(z,u,v2,2,light)
      }
      glow(z,end,v,26,mid,.82,12)
    }
    z.globalAlpha=alpha
  }
  function signatureStrike(z,type,a,mounted,lean,bob,aerial,bracers,lift){
    const {stage,age,move:{windup,active,link,beats}}=a;
    const {family,inks}=gear[type];
    const dt=age-windup,draw=smooth(0,windup*.58,age);
    const back=smooth(windup+active*.84,link,age);
    const g=startGrip(a,type,mounted,lean),to=handoff(type,stage,mounted,age,a.move);
    const ground=(mounted?-1:-13+bob)+8*aerial;
    const first=beats[0].motion;
    let angle=first==='rise'?.52:first==='cut'||first==='crush'?-2.17:
      first==='wheel'||first==='harvest'?-2.42:first==='bash'?-2.92:-.42;
    let reach=0,spin=false;
    for(const h of beats){
      const t=dt-h.at,m=h.motion;
      if(t<-.046)continue;
      const pass=smooth(-.042,.018,t),p=smooth(-.04,h.duration,t);
      const punch=pass*(1-smooth(h.duration*.49,h.duration+.023,t));
      reach=Math.max(reach,m==='rake'?punch*(1-p*.82):punch);
      spin=m==='wheel'||m==='harvest'||m==='bloom';
      if(spin){
        angle=turn(angle,-2.42,smooth(-.046,-.023,t))+tau*p
      }else if(m==='rise')angle=lerp(angle,-1.63+.18*aerial,pass);
      else if(m==='cut'||m==='crush')angle=lerp(angle,.44+.18*aerial,pass);
      else if(m==='bash')angle=lerp(angle,-3.25,pass);
      else if(m==='shock'||m==='meteor'||m==='eclipse')angle=lerp(angle,-1.12+.55*h.id,p);
      else angle=lerp(angle,(m==='point'?-.12:m==='rake'?.19-.48*p:.014)+.11*aerial,punch)
    }
    const slide=sin(PI*draw)*(1-(g.extension??1));
    let dx=5+reach*(family===1?11:9),dy=-34-5*(1-reach)+aerial*(7*reach-4);
    let extension=lerp(g.extension??1,1,draw);
    if(spin){
      const u=cos(angle),v=sin(angle),slant=.12*aerial*u;
      dx=4+10*u;dy=-34+4*v+10*slant;
      extension*=lerp(1,Math.hypot(u,.36*v+slant),draw*(1-back));
      angle=Math.atan2(.36*v+slant,u)
    }else if(first==='crush'){
      dy+=8*smooth(-.02,.066,dt)*(1-smooth(.106,.206,dt))
    }
    const x=lerp(lerp(g.x,dx+.48*lean,draw)-6*slide,to.x,back);
    const y=lerp(lerp(g.y-12,dy,draw)-11*slide,to.y-12,back);
    const theta=turn(turn(g.angle,angle,draw),to.angle,back);
    const front=family===1?lerp(lerp(g.front,31+16*reach,draw),to.front,back):family===2?44:30;
    // Starfall's skyward finisher rains down from the airborne keeper.
    // The meteor impacts stay on the path as the player descends.
    const drop=type===15&&a.variant==='air'?Math.max(0,round(lift)-8*aerial):0;
    for(const h of beats)signatureTrail(z,type,h,dt-h.at,ground,aerial,drop);
    wake(z,a,beats[0].front,-32,dt,inks);
    if(a.move.finish&&dt<0)windupLight(z,x+front*cos(theta),y+front*sin(theta),a,inks);
    if(type===17&&a.move.finish&&beats.length>1&&dt>=0&&dt<beats[1].at)charge(z,17,-33,dt/beats[1].at,inks[1]);
    const hands=brace(z,family,lean,x,y,theta,draw*(1-back),bracers,front);
    relic(z,type,x,y,theta,front,extension,ground);
    grasp(z,hands)
  }
  function readyHands(z,type,age,t,mounted,lean,bracers,bob){
    const index=type>=3?gear[type].family:type;
    const grip=drawnGrip(index,age,mounted,lean);
    const x=grip.x,y=grip.y-12+Math.min(0,bob+4),angle=grip.angle,u=cos(angle),v=sin(angle);
    const front=index===1?0:3,back=index===1?13:8;
    const hx=x-front*u,hy=y-front*v,fx=x-back*u,fy=y-back*v;
    // Release the supporting hand as the main arm comes up over the shoulder.
    const lift=index===2?smooth(weaponReadyTime+.045,weaponReadyTime+.105,age):0;
    const supportX=lerp(fx,lean-4,lift),supportY=lerp(fy,-27,lift);
    if(index!==0)arm(z,lean-3,-34,lean-4,-27,supportX,supportY,bracers,true);
    arm(z,lean+3-6*lift,-34,lean+4-13*lift,-27-15*lift,hx,hy,bracers);
    if(type>=3)relic(z,type,x,y,angle,grip.front,grip.extension,mounted?-1:-13);
    else if(index===1)shaft(z,x,y,angle,grip.front,58-grip.front,t);
    else blade(z,x,y,angle,index===2,0,mounted?-1:-13,grip.extension);
    if(index!==0)gripHand(z,supportX,supportY,bracers);
    gripHand(z,hx,hy,bracers)
  }
  function held(z,index,a,sec,mounted=false,lean=0,bob=0,aerial=0,bracers=null,lift=0){
    if(index<0||!a)return;
    if(!a.move)return readyHands(z,index,a.settle??a.stow,sec,mounted,lean,bracers,bob);
    if(index>=6)signatureStrike(z,index,a,mounted,lean,bob,aerial,bracers,lift);
    else if(index>=3)relicStrike(z,index,a,mounted,lean,bob,aerial,bracers);
    else if(index===1)thrust(z,a,sec,mounted,lean,aerial,bracers);
    else sweep(z,index===2,a,mounted,lean,bob,aerial,bracers)
  }
  return {display,mini,carry,pose,held,backSheath,quake}
})();

