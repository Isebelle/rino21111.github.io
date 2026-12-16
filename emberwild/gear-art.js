'use strict';
// Each item is drawn at three scales - on the keeper, on the wall and on the HUD.
const arms=(()=>{
  // The smith's brass pins and split red tie belong to the newer arms.
  // The keeper's first sword predates the lodge smith.
  const outline='#151624',wine='#7e2939',brass='#ab6037',gold='#e4a94f',sun='#ffe3a3',edge='#fffde9';
  const pitted='#473942',iron='#676467',ash='#9a988c',whet='#cec5ad',
    scale='#743f35',rust='#ae5732',flake='#ce7643',rag='#baa17d',thread='#79604e';
  function jewel(z,x,y,w,c1,c2){
    poly(z,outline,[x,y-w-1,x+w+1,y,x,y+w+1,x-w-1,y]);
    poly(z,c1,[x,y-w,x+w,y,x,y+w,x-w,y]);
    poly(z,c2,[x,y-w+1,x+1,y,x,y+w-1,x-1,y]);rect(z,edge,x,y-1);
  }
  function tie(z,x,y,tail){
    poly(z,outline,[x-1,y,x+4,y,x+9,y+3,x+tail+2,y+2,x+tail-4,y+6,x+tail,y+9,x+10,y+9,x+4,y+6,x-1,y+6]);
    poly(z,wine,[x,y,x+3,y,x+9,y+3,x+tail,y+3,x+tail-5,y+6,x+tail-2,y+8,x+10,y+8,x+4,y+5,x,y+5]);
    poly(z,'#c23937',[x,y,x+4,y,x+10,y+3,x+tail,y+3,x+tail-6,y+5,x+5,y+3,x+6,y+6,x,y+4]);
    line(z,'#f26e44',x+1,y,x+4,y);line(z,'#db4932',x+4,y,x+9,y+3);
    rect(z,gold,x+3,y+1);rect(z,gold,x+5,y+2)
  }
  function fitting(z,y,x,w=5){
    rect(z,outline,x-w,y-1,w*2+1,5);
    rect(z,brass,x-w+1,y,w*2-1,3);
    rect(z,gold,x-w+1,y,w*2-3,2);
    rect(z,sun,x-w+2,y,2,2);rect(z,'#723b38',x+w-2,y,1,3)
  }
  function wrap(z,y,n){
    rect(z,outline,-3,y,7,n+2);rect(z,wine,-2,y,5,n+1);
    rect(z,'#ba6143',-2,y,1,n);
    for(let k=2;k<n;k+=3){
      line(z,'#4d2630',-2,y+k,2,y+k-2);
      line(z,'#df8850',-2,y+k-1,-1,y+k-2)
    }
  }
  function sword(z,x,y){
    z.save();z.translate(x,y);
    // The snapped point, the bite in the left edge and the crooked end of
    // the guard are large enough to survive downsampling onto the wall.
    poly(z,outline,[-5,8,-5,-6,-2,-9,-5,-10,-5,-22,-3,-22,-3,-26,1,-24,5,-30,
      5,-18,3,-16,5,-15,5,-3,4,-2,5,0,5,9]);
    poly(z,iron,[-4,7,-4,-6,-1,-9,-4,-11,-4,-21,-2,-21,-2,-24,1,-22,4,-27,
      4,-19,2,-16,4,-14,4,-4,3,-2,4,1,4,8]);
    poly(z,ash,[-4,4,-4,-6,-1,-9,-4,-11,-4,-21,-2,-21,-2,-24,0,-22,0,6]);
    line(z,whet,1,-23,4,-27);line(z,whet,-4,-20,-4,-14);
    line(z,whet,-4,-6,-1,-9);rect(z,whet,-4,-6,1,7);
    line(z,pitted,3,-16,0,-14);line(z,pitted,0,-14,1,-12);rect(z,pitted,-1,-11,2);
    line(z,pitted,2,-11,2,-6);rect(z,pitted,2,-4,2,2);
    // Oxide stains collect below the fracture, around chips and at the tang.
    poly(z,scale,[0,-21,4,-25,4,-19,1,-18,0,-16,-2,-19,-4,-19,-3,-22]);
    rect(z,rust,-3,-21,4,2);rect(z,rust,1,-20,2,3);rect(z,flake,-2,-21,2);
    rect(z,rust,-4,-12,3,2);rect(z,scale,-2,-12,2,2);rect(z,flake,-3,-13);
    rect(z,rust,-2,-5);rect(z,scale,-1,-3,2);rect(z,scale,2,-9);
    poly(z,scale,[-4,7,-4,1,-2,-1,0,2,2,2,3,0,4,2,4,8]);
    rect(z,rust,-3,0,2,5);rect(z,rust,-1,3,3,4);rect(z,flake,-3,1,2);
    // A bent strip of iron riveted to a splintered grip. The loose end
    // of the winding hangs in two frayed strands beside the hand.
    rect(z,outline,-3,9,7,20);rect(z,scale,-2,10,5,17);
    rect(z,thread,-2,12,4,12);
    for(const h of [14,17,21,24]){
      line(z,pitted,-2,h+1,2,h-1);line(z,rag,-2,h-1,2,h-3);
      line(z,whet,-2,h-1,-1,h-2)
    }
    rect(z,outline,-4,25,8,5);rect(z,iron,-3,26,6,3);
    rect(z,ash,-3,26,3);rect(z,rust,1,27,2,2);rect(z,pitted,-2,28,3);
    poly(z,outline,[2,10,9,14,11,20,9,19,8,24,5,20,4,15,1,13]);
    line(z,thread,3,11,7,15,2);line(z,thread,7,15,6,19,2);
    line(z,rag,3,11,8,15);line(z,rag,6,15,6,18);rect(z,rag,7,20,1,2);
    line(z,rag,8,16,10,18);
    poly(z,outline,[-12,5,6,5,11,8,10,13,5,11,-12,11]);
    rect(z,pitted,-11,6,18,4);rect(z,iron,-11,6,16,2);rect(z,ash,-10,6,6);
    line(z,iron,6,6,9,8,2);line(z,scale,6,8,9,10,2);
    rect(z,rust,-10,7,3,2);rect(z,scale,4,6,2,3);
    rect(z,outline,-2,6,4,4);rect(z,iron,-1,7,2,2);rect(z,ash,-1,7);
    z.restore()
  }
  function spear(z,x,y){
    z.save();z.translate(x,y);
    glow(z,0,-14,21,'#53ccb0',.18);
    rect(z,outline,-2,-10,5,44);rect(z,'#69313b',-1,-10,3,43);
    rect(z,'#c7894e',-1,-10,1,42);
    wrap(z,6,11);
    tie(z,0,-7,19);
    for(let j of [-9,-5,22,29])fitting(z,j,0,3);
    poly(z,outline,[0,-36,3,-25,8,-18,7,-14,3,-9,-3,-9,-8,-14,-8,-18,-3,-25]);
    poly(z,'#205160',[0,-34,2,-24,7,-17,6,-14,2,-10,-2,-10,-7,-14,-7,-17,-2,-24]);
    poly(z,'#6dc5b4',[0,-33,-2,-23,-7,-17,-6,-14,0,-10]);line(z,edge,0,-33,-2,-23);line(z,edge,-2,-23,-7,-17);
    line(z,'#3c9789',1,-27,6,-17);line(z,edge,0,-29,0,-16);
    for(let s of [-1,1]){
      line(z,brass,1*s,-10,7*s,-15,2);line(z,sun,0,-11,7*s,-16);
      rect(z,gold,4*s,-17)
    }
    jewel(z,0,-12,3,brass,'#82ffeb');
    z.restore()
  }
  function greatsword(z,x,y){
    z.save();z.translate(x,y);
    glow(z,0,-7,22,'#ad89cc',.18,31);
    wrap(z,10,18);fitting(z,27,0,4);
    rect(z,brass,-2,30,5,2);rect(z,gold,-1,30,2,2);
    tie(z,1,12,16);
    poly(z,outline,[-4,-34,-10,-25,-10,-4,-7,0,-9,6,-4,11,4,11,9,6,7,0,10,-4,10,-25,4,-34]);
    rect(z,'#dcd5f0',-3,-33,7,3);
    for(let s of [-1,1]){
      poly(z,s>0?'#685882':'#a89ac3',[0,-31,3*s,-32,8*s,-24,8*s,-5,5*s,2,6*s,7,0,11]);
      line(z,'#f9efff',s*3,-33,8*s,-24);rect(z,s<0?edge:'#9384af',s*8,-24,1,19);
      poly(z,'#343049',[0,-29,4*s,-23,4*s,-4,0,6]);
      line(z,'#716288',0,-27,s*3,-23);rect(z,'#716288',s*3,-23,1,8);
      poly(z,outline,[0,5,s*8,6,s*13,2,s*16,2,s*16,10,s*9,14,0,12]);
      poly(z,brass,[0,6,s*8,8,s*14,3,s*15,8,s*10,12,0,11]);
      line(z,gold,8*s,8,14*s,3);line(z,sun,0,6,s*7,8);
      rect(z,gold,14*s-1,3,3,6);rect(z,sun,14*s-1,3,3);rect(z,wine,14*s-1,7,3)
    }
    for(let y of [-17,-7]){
      rect(z,outline,-2,y-1,5,5);rect(z,brass,-1,y,3,3);rect(z,sun,-1,y,2);rect(z,gold,-1,y+1,2)
    }
    jewel(z,0,9,5,gold,'#67467a');rect(z,'#e3bdff',-1,8,3,3);rect(z,edge,-1,8);
    z.restore()
  }
  const moss=['#118269','#9aff57','#faffbc'], ice=['#4856de','#57d9ff','#e2ffff'], solar=['#d92938','#ff9d24','#fff8a8'];
  // Hearthblade. The offset ends of the guard curl in opposite directions.
  // Show the same brass pin and green wrapping as the hilt clears the case.
  const leather='#175250',cord='#569d8b',flank='#a7c2c7';
  function hearthblade(inks,extension,stroke,facet){
    const [steel,amber,linen]=inks,tip=7+extension;
    stroke(outline,-8,0,1,0,5);
    stroke(leather,-7,0,-1,0,3);
    for(const x of [-6,-4,-2])stroke(cord,x,-1,x-1,1);
    stroke(brass,-8,-1,-8,1,2);stroke(amber,-8,-2,-8,0);
    if(extension>.025){
      // Saw-tooth shoulders, a steel ridge and a narrow point.
      facet(outline,0,-4,7,-4,8,-3,23,-3,31,0,23,3,8,3,7,4,0,4);
      facet(steel,1,-3,7,-3,8,-2,23,-2,30,0,23,2,8,2,7,3,1,3);
      facet(flank,1,-3,7,-3,8,-2,23,-2,30,0,1,0);
      stroke(edge,1,-3,6,-3);stroke(edge,8,-2,23,-2);stroke(edge,23,-2,30,0);
      stroke(flank,8,2,23,2);stroke(flank,23,2,30,0);
      stroke('#35455e',4,0,21,0);stroke(linen,10,-1,14,-1);
      stroke(amber,1,0,6,0);stroke(linen,2,-1,3,-1)
    }
    for(const d of [-1,1]){
      stroke(outline,0,0,0,5*d,4);stroke(outline,0,5*d,3*d,tip*d,3);
      stroke(brass,0,0,0,5*d,2);stroke(amber,0,5*d,3*d,tip*d);
      stroke(amber,0,0,0,5*d);stroke(linen,2*d,(tip-1)*d,3*d,tip*d)
    }
    facet(outline,-3,0,0,-4,4,0,0,4);
    facet(brass,-2,0,0,-3,3,0,0,3);
    stroke(amber,-1,0,1,0,2);stroke(linen,0,-1,1,-1)
  }
  // Each of the two wild blades has a keeper-sized silhouette, including
  // the little jelly pommel and the cracked block of warm slate.
  function wildBlade(type,inks,extension,stroke,facet){
    const [dark,mid,pale]=inks,jelly=type===19;
    const spot=(x,y,color,size=1)=>stroke(color,x,y,x,y,size);
    const grip=jelly?'#347c5a':'#885144';
    stroke(outline,-8,0,0,0,5);stroke(grip,-7,0,0,0,3);
    for(const x of [-6,-4,-2])stroke(jelly?'#accf71':'#cc8051',x,-1,x-1,1);
    spot(-8,0,outline,jelly?5:6);spot(-8,0,jelly?dark:'#74718c',jelly?4:5);
    spot(-8,-1,mid,2);spot(-9,-1,pale);
    if(jelly){
      if(extension>.025){
        facet(outline,1,-5,8,-6,13,-3,19,-4,23,-7,28,-6,31,-3,30,1,26,3,21,3,13,5,6,4,1,5);
        facet(dark,1,-4,8,-5,13,-2,19,-3,23,-6,28,-5,30,-3,29,0,26,2,21,2,13,4,6,3,1,4);
        facet(mid,1,-4,7,-5,12,-2,18,-2,24,-6,28,-5,30,-3,28,-1,21,0,16,2,11,2,6,0,1,1);
        stroke(pale,5,-4,8,-4);stroke(pale,8,-4,10,-2);stroke(pale,19,-2,24,-5);
        stroke(pale,24,-5,27,-5);stroke(edge,24,-5,25,-5);
        spot(11,0,pale,2);spot(16,0,dark);spot(23,-2,pale);
        spot(26,-2,'#54c992',3);spot(27,-3,pale,2);spot(25,-1,'#a1ff99');
        spot(6,2,'#46c39d',2);spot(7,1,pale);
        spot(26,1,mid,2);spot(13,3,mid);
      }
      // Round ears and two dark eyes stay visible when worn on the hip.
      for(const d of [-1,1]){
        stroke(outline,0,0,-1,d*5,5);spot(-1,d*6,outline,4);
        stroke(dark,0,0,-1,d*5,3);spot(-1,d*6,mid,2);spot(-2,d*6,pale)
      }
      spot(0,0,outline,8);spot(0,0,dark,7);spot(0,-1,mid,6);spot(-2,-3,pale,2);
      spot(0,-2,outline);spot(0,1,outline);spot(-1,0,pale)
    }else{
      if(extension>.025){
        facet(outline,1,-6,9,-6,12,-4,16,-7,26,-7,30,-2,29,2,21,6,13,5,7,6,1,4);
        facet(dark,2,-5,9,-5,12,-3,17,-6,26,-6,29,-2,28,1,21,5,13,4,7,5,1,3);
        facet('#85859d',2,-5,9,-5,12,-3,17,-6,26,-6,29,-2,20,0,13,-1,8,1,2,0);
        facet('#b5b1b6',17,-6,26,-6,29,-2,24,-4,15,-3);
        facet('#37334e',4,1,12,1,8,4,3,3);facet('#383047',17,1,25,-1,22,3,19,4);
        stroke('#dfd3bd',2,-5,8,-5);stroke('#e9d2ae',18,-6,26,-6);
        stroke('#b75c47',4,0,12,-1,2);stroke(mid,4,0,12,-1);
        stroke(mid,12,-1,16,2);stroke(mid,16,2,21,-1);stroke(pale,12,-1,14,1);
        stroke(mid,21,-1,23,-4);spot(25,0,pale);spot(8,2,mid);
        stroke('#584c6d',5,-5,8,-3);stroke('#c7b9ac',6,-5,8,-4);
        stroke('#423549',22,4,25,1);stroke('#aea2b0',20,4,22,4);
        spot(17,-3,'#605879',2);spot(16,-3,'#b5b1b6');spot(24,-5,pale)
      }
      for(const d of [-1,1]){
        facet(outline,-3,0,-4,5*d,-1,8*d,3,8*d,5,4*d,2,0);
        facet('#76677a',-2,0,-3,5*d,0,7*d,2,7*d,4,4*d,1,0);
        stroke('#aca5a6',0,7*d,2,5*d);stroke(mid,0,3*d,1,5*d)
      }
      spot(0,0,outline,6);spot(0,0,brass,5);spot(0,0,mid,3);spot(-1,-1,pale,2)
    }
  }
  // Local blade coordinates keep the relics on the sprite's exact pixel
  // grid at every angle, from their inventory portraits to the follow-through.
  // Weapon smith's patterns. Axial distances run from crossguard to point.
  // A pole slides through both hands, so its neck is relative to the tip.
  function etched(z,type,front,extension,pt,stroke,facet){
    const item=gear[type],pole=item.family===1,big=item.family===2;
    if(type===19||type===20)return wildBlade(type,item.inks,extension,stroke,facet);
    if(type===18)return hearthblade(item.inks,extension,stroke,facet);
    const [dark,mid,light]=item.inks;
    const gem=(x,y,r=2)=>jewel(z,...pt(x,y),r,mid,light);
    if(pole){
      const n=front-16,b=front-58;
      // The ferrules are brass, the staff is darkwood. Reserve luminous
      // ink for the cutting end so it stays legible during a fast jab.
      stroke(outline,b,0,n+7,0,4);stroke('#663440',b,0,n+6,0,2);
      stroke('#c99258',b,-1,n+3,-1);
      stroke(dark,b+2,0,b+10,0,3);
      for(const t of [b+1,b+5,b+10,n-5,n-1]){
        stroke(brass,t,-2,t,2,2);stroke(gold,t,-2,t,1);stroke(sun,t,-2,t,-1)
      }
      if(type===7){
        // A single recurved bill with a void inside the hook.
        facet(outline,n-5,0,n,-5,n+11,-6,front+1,-11,n+14,6,n+6,12,n-1,11,n+6,7,n+9,2,n+5,2,n+1,7,n+1,2);
        facet(dark,n-3,0,n+1,-4,n+11,-5,front,-9,n+13,5,n+6,11,n+1,11,n+7,8,n+10,1,n+5,1,n+2,5,n+2,1);
        facet(mid,n,-1,n+12,-5,front,-9,n+12,4,n+10,6,n+11,-2);
        stroke(light,n,-4,n+11,-5);stroke(edge,n+11,-5,front,-9);
        stroke(light,front,-9,n+13,5);stroke(mid,n+13,5,n+6,10);stroke(mid,n+6,10,n+1,11);
        stroke(gold,n+2,-2,n+9,-3);stroke(gold,n-5,0,n-10,5);stroke(brass,n-10,5,n-13,4)
      }else if(type===10){
        // Three separate facets of the same window. The side panes
        // throw off different colors when they break away from the core.
        for(const d of [-1,1]){
          const tip=front-(d>0?4:2),shade=d<0?'#ec9fdc':'#64bced';
          facet(outline,n-3,d*6,n+6,d*11,tip,d*9,n+5,d*6);
          facet(shade,n-1,d*7,n+6,d*10,tip,d*9,n+5,d*7);
          stroke(light,n,d*6,n+5,d*7);stroke(mid,n+5,d*7,tip,d*9);
          stroke(sun,n-2,d*2,n-5,d*5)
        }
        facet(outline,n-1,0,n+8,-5,front+2,0,n+8,5);
        facet(dark,n,0,n+8,-4,front+1,0,n+8,4);
        facet(mid,n,0,n+8,-4,front,0,n+9,1);
        stroke(edge,n+2,0,n+8,-4);stroke(edge,n+8,-4,front,0);stroke(light,n+9,2,front,0)
      }else if(type===13){
        // The tines form an open circuit. The flash runs down the gap.
        for(const d of [-1,1]){
          const end=front+(d<0?1:-3);
          stroke(outline,n,0,n+5,6*d,5);stroke(outline,n+5,6*d,end,d*7,4);
          stroke(dark,n,0,n+5,6*d,3);stroke(mid,n+5,6*d,end,d*7,2);
          stroke(edge,n,0,n+5,6*d);stroke(light,n+5,6*d,end,d*7);
          stroke(brass,n+6,d*5,n+6,d*8,2);stroke(gold,n+7,d*5,n+7,d*8)
        }
        facet(light,n+1,0,n+10,-3,n+8,0,front,1,n+5,3,n+6,0);
        stroke('#f9d553',n+6,1,front+1,0);stroke(brass,n-3,-4,n-3,3)
      }else{
        // Twining vine, recurved leaves and a layered, cupped rose.
        for(let j=0;j<3;j++){
          const q=n-8-j*8;
          stroke('#34765d',q+3,-2,q-3,2,2);stroke('#9ddd85',q+3,-2,q+1,-1)
        }
        for(const d of [-1,1]){
          facet(outline,n-7,9*d,n,8*d,n+7,0,n,0);
          facet('#28785f',n-6,8*d,n,7*d,n+5,0,n,d);
          stroke('#98d888',n-6,8*d,n+2,d);
          facet(outline,n+1,0,n+4,7*d,n+9,10*d,n+14,8*d,n+13,3*d,front+1,0);
          facet(dark,n+2,0,n+5,6*d,n+9,9*d,n+13,7*d,n+12,3*d,front,0);
          stroke(mid,n+5,6*d,n+9,8*d,2);stroke(light,n+10,8*d,n+13,6*d);
          stroke(mid,n+10,5*d,front,0,2)
        }
        stroke(mid,n+5,-4,n+8,3,2);stroke(light,n+8,3,n+12,2,2);
        stroke(light,n+12,2,n+12,-3);stroke(mid,n+12,-3,n+10,-2,2);
        stroke(edge,n+9,-1,n+10,0)
      }
      stroke(brass,n,-3,n,3,2);stroke(sun,n,-2,n,0);return
    }

    const tail=big?-12:-8;
    stroke(outline,tail,0,2,0,5);stroke(wine,tail,0,1,0,3);
    for(let j=tail+2;j<0;j+=3)stroke('#d78c60',j,-1,j-1,1);
    stroke(brass,tail,-2,tail,2,2);stroke(gold,tail,-2,tail,1);
    if(extension>.025){
      if(type===6){
        // No gems. Quickstep is a thin tempered needle, with an open
        // basket that reads as a single brass loop around the wrist.
        stroke(outline,0,0,29,0,4);stroke('#b7734c',0,0,25,0,2);
        stroke(edge,0,-1,29,0);stroke(light,14,0,30,0);
        stroke(gold,2,1,8,1,2);stroke(dark,2,-2,8,-2);
        for(const d of [-1,1]){
          stroke(outline,-7,0,-6,d*5,3);stroke(outline,-6,d*5,-1,d*7,3);
          stroke(brass,-7,0,-6,d*5,2);stroke(mid,-6,d*5,-1,d*7,2);
          stroke(light,-4,d*6,1,d*7)
        }
      }else if(type===9){
        // A crescent petal, ending in a single drop of night sap.
        facet(outline,0,-2,13,-2,23,-5,31,-13,28,-3,21,3,12,5,0,2);
        facet('#552063',0,-1,13,-1,23,-4,30,-10,27,-3,20,2,12,4,0,1);
        facet(mid,3,2,17,1,27,-4,30,-10,27,-2,19,3,11,4);
        stroke(light,5,3,18,2);stroke(light,18,2,26,-3);stroke(edge,26,-3,30,-10);
        stroke(mid,7,-1,20,-3);stroke(dark,6,1,13,0,2);
        for(let j=0;j<3;j++)stroke('#d6ff8d',6+j*4,0,7+j*4,-1);
        facet(outline,20,1,24,8,21,11,18,8);
        facet('#a8d962',20,2,23,8,21,10,19,8);
        stroke(edge,21,7,21,8)
      }else if(type===12){
        // The afterimage bends away from its parent edge.
        facet(outline,0,-3,14,-3,30,-9,24,1,17,3,0,3);
        facet('#201b44',0,-2,15,-2,29,-8,23,0,16,2,0,2);
        stroke(mid,1,-3,15,-3);stroke(light,15,-3,29,-8);
        stroke(dark,8,1,23,0);stroke(mid,23,0,29,-8);
        for(let j=0;j<3;j++)stroke(mid,6+j*4,1,7+j*4,3);
        stroke(dark,5,-7,14,-7);stroke(mid,14,-7,24,-11);stroke(light,24,-11,27,-13)
      }else if(type===15){
        // An eight-point compass with a garnet fastening at the pole.
        facet(outline,0,-2,10,-4,17,-2,31,0,17,2,10,4,0,2);
        for(const d of [-1,1]){
          facet(d<0?light:dark,1,0,10,3*d,16,d*2,30,0);
          stroke(mid,10,3*d,30,0);
          facet(outline,6,0,11,d*12,15,0);
          facet(gold,7,0,11,d*11,14,0);
          stroke(edge,11,0,11,d*10);
          stroke(mid,6,6*d,11,0);stroke(mid,11,0,16,6*d)
        }
        stroke(edge,1,0,31,0);jewel(z,...pt(11,0),4,mid,'#ac4149')
      }else if(type===8){
        // A tower shield with three merlons, a recessed door and a
        // blunt face. The shoulders meet to form a second wall at guard.
        facet(outline,0,-5,11,-9,43,-9,43,9,11,9,0,5);
        for(const d of [-1,1]){
          facet(d<0?mid:dark,1,0,8,d*7,41,d*7,41,0);
          facet('#27375b',4,0,9,5*d,36,d*5,36,0);
          stroke(d<0?edge:mid,9,7*d,42,7*d);
          stroke(gold,11,5*d,34,5*d);stroke(gold,34,5*d,37,0);
          stroke(mid,15,2*d,25,2*d);stroke(mid,25,2*d,28,0)
        }
        for(let i=-1;i<=1;i++){
          stroke(outline,39,6*i,43,6*i,5);stroke(mid,39,6*i,43,6*i,3);
          stroke(light,43,6*i-1,43,6*i+1)
        }
        stroke(gold,37,-7,37,7,2);stroke(sun,37,-6,37,0);gem(10,0,3)
      }else if(type===11){
        facet(outline,0,-4,27,-6,36,-10,44,-6,44,4,38,8,1,5);
        facet('#562e3a',1,-3,32,-5,37,-9,43,-5,43,3,37,7,1,4);
        for(let j=0;j<5;j++){
          const q=6+j*5;
          facet(outline,q-3,-3,q+1,-10,q+3,-4);
          facet(mid,q-2,-3,q+1,-9,q+2,-4);
          stroke(light,q-2,-4,q+1,-9);stroke(dark,q+2,4,q,1,2)
        }
        stroke(mid,4,4,35,6,2);stroke(light,5,4,35,6);
        // Heavy iron flywheel, bound by copper spokes.
        for(let j=0;j<8;j++){
          const a=j*PI/4;
          stroke(brass,34+cos(a)*6,sin(a)*6,34+cos(a)*10,sin(a)*10,3);
          stroke(gold,34+cos(a)*8,sin(a)*8,34+cos(a)*10,sin(a)*10)
        }
        const p=pt(34,0);
        oval(z,outline,...p,9);oval(z,gold,...p,8);oval(z,dark,...p,7);oval(z,'#49293a',...p,6);
        for(let j=0;j<6;j++){
          const a=j*PI/3;
          stroke(mid,34,0,34+cos(a)*6,sin(a)*6,2)
        }
        oval(z,outline,...p,3);oval(z,sun,...p,2);rect(z,brass,p[0],p[1])
      }else if(type===14){
        // Three knots break out of the grain, mirroring the hooked edge.
        facet(outline,0,-3,13,-7,19,-4,35,-6,45,-3,36,5,30,4,24,7,12,4,0,4);
        facet('#582332',1,-2,13,-6,19,-3,35,-5,44,-3,35,4,29,3,24,6,12,3,1,3);
        for(const [q,d] of [[8,1],[16,-1],[24,1]]){
          facet(outline,q,0,q+1,d*8,q+10,d*12,q+6,d*6,q+12,d*3);
          facet(dark,q,0,q+2,d*7,q+9,d*11,q+5,d*6,q+10,d*3);
          stroke(mid,q,0,q+3,d*7,2);stroke(light,q+3,d*7,q+9,d*11);
          stroke(mid,q+3,d*7,q+8,d*5)
        }
        stroke(mid,4,0,28,0,3);stroke(mid,28,0,43,-3,2);
        stroke(light,10,0,22,0);stroke(light,29,-2,43,-3);
        gem(8,0,3)
      }else{
        // Eclipse has a forked blade that holds an unlit sun.
        for(const d of [-1,1]){
          facet(outline,0,0,6,d*6,25,d*5,31,d*10,39,d*8,45,0,34,d*4,21,d*2);
          facet(dark,1,0,6,d*5,25,d*4,32,d*9,39,d*7,44,0,34,d*5,21,d*2);
          stroke(mid,8,d*5,25,d*4);stroke(light,25,d*4,33,d*9);stroke(mid,39,d*7,44,0);
          stroke(light,19,d,28,d*3)
        }
        stroke(mid,4,0,16,0);
        const p=pt(34,0);
        oval(z,mid,...p,8);oval(z,light,...p,7);oval(z,'#100f23',...p,6);
        rect(z,edge,p[0]-1,p[1]-7,3)
      }
    }
    const w=big?lerp(5,9,extension):5;
    for(const d of [-1,1]){
      const tip=d*w;
      if(type===6){
        stroke(mid,0,0,0,7*d,3);stroke(light,1,0,1,7*d);
        stroke(gold,0,7*d,3,8*d,2)
      }else if(type===8){
        facet(outline,-3,0,-3,tip,1,tip+2*d,7,tip,3,0);
        stroke(gold,0,0,0,tip,4);stroke(sun,1,0,1,tip);stroke(brass,-1,tip,5,tip,3)
      }else if(type===14||type===9){
        facet(outline,-3,0,-1,tip,7,tip+3*d,3,tip-3*d,7,0);
        facet(type===14?dark:'#216053',-2,0,0,tip,6,tip+2*d,2,tip-3*d,5,0);
        stroke(type===14?mid:'#9dd384',0,0,5,tip+2*d)
      }else{
        const bend=type===12||type===17?-3:big?5:3;
        stroke(outline,0,0,1,tip,4);stroke(outline,1,tip,bend,tip+d,3);
        stroke(brass,0,0,1,tip,2);stroke(gold,1,tip,bend,tip+d,2);stroke(sun,1,0,1,tip)
      }
    }
    jewel(z,...pt(0,0),big?3:2,gold,mid)
  }
  function relic(z,index,x,y,angle,front=39,extension=1,floorY=Infinity,portrait=false){
    const family=gear[index].family,lengthToTip=family===1?front+2:family===2?45:31;
    const u=cos(angle),v=Math.min(sin(angle),(floorY-y-1)/(lengthToTip*Math.max(.02,extension)));
    const pt=(s,d)=>{
      // A hooked tip must disappear with the edge as it enters the case.
      // Keep the width of the guard and hilt unchanged.
      if(family===0&&s>6)d*=extension;
      if(s>0&&(index<18||s>3))s*=extension;
      // A tall portrait plate gives shorter pieces room to show the bevel.
      if(portrait&&family<2){
        s*=family===0?1.42:1.06;
        d*=family===0?1.25:1.1
      }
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
      const neck=front-18,base=front-58;
      stroke(outline,base,0,neck+3,0,4);stroke('#26386d',base,0,neck+3,0,2);
      stroke('#68ceef',base,-1,neck+2,-1);
      for(const n of [base+1,base+4,neck-5,neck-2]){
        stroke(brass,n,-2,n,2,2);stroke(gold,n,-2,n,1);stroke(sun,n,-2,n,-1)
      }
      // Three unequal glaciers break away from the same hollow collar.
      for(const s of [-1,1]){
        const end=front-(s>0?3:6);
        facet(outline,neck-4,0,neck+2,s*9,end,s*10,end-5,s*5,neck+3,s*4);
        facet('#4053ae',neck-3,0,neck+3,s*8,end-1,s*9,end-5,s*6,neck+3,s*5);
        stroke(ice[1],neck,s*3,neck+3,s*7,2);stroke(ice[1],neck+3,s*7,end-1,s*9,2);
        stroke(ice[2],neck+2,s*8,end-1,s*9)
      }
      facet(outline,neck-2,0,neck+7,-5,front+2,0,neck+7,5);
      facet(ice[1],neck,0,neck+7,-4,front+1,0,neck+7,4);
      facet(ice[0],neck,0,front,0,neck+7,4);
      stroke(edge,neck+7,-4,front,0);stroke(ice[2],neck+1,0,front,0);
      jewel(z,...pt(neck,0),3,gold,ice[1]);
      return
    }
    const heavy=index===5,length=heavy?12:8;
    stroke(outline,-length,0,2,0,5);stroke(heavy?wine:'#284c37',-length,0,1,0,3);
    for(let l=3;l<length;l+=3)stroke(heavy?'#d78c60':'#9ad064',-l-1,-1,-l,1);
    stroke(brass,-length,-2,-length,2,2);stroke(gold,-length,-2,-length,1);
    if(heavy){
      // A brass orrery holds a white-hot sun between two molten edges.
      if(extension>.035){
        for(const d of [1,-1]){
          facet(outline,0,0,6,d*7,24,d*11,34,d*7,45,d*2,36,d*1,21,d*5);
          facet('#a92c38',1,0,7,d*6,24,d*10,34,d*6,44,d*2,36,d*2,21,d*6);
          stroke(solar[1],7,d*5,24,d*9,2);stroke(gold,24,d*9,37,d*4,2);
          stroke(sun,8,d*6,24,d*10);stroke(edge,24,d*10,43,d*2);
          stroke(wine,4,d,18,d*2,3);stroke(solar[0],4,d,18,d*2);
          stroke(gold,19,d*3,24,d*10)
        }
        const p=pt(24,0);
        oval(z,wine,...p,7);oval(z,solar[0],...p,6);oval(z,solar[1],...p,5);oval(z,sun,...p,4);
        oval(z,edge,p[0]-1,p[1]-1,2);
        for(const d of [-1,1])stroke(sun,24,d*8,24,d*13)
      }
      for(const s of [-1,1]){
        const d=s*lerp(5,9,extension);
        stroke(outline,0,0,0,d,4);stroke(gold,0,0,0,d,2);
        stroke(sun,1,0,1,d);stroke(solar[1],0,d,6,d*1.2,2)
      }
      jewel(z,x,y,3,gold,solar[0])
    }else{
      // Long outer spine, scalloped inside edge with two backward thorns.
      facet(outline,0,3,9,-6,19,-5,31,-12,25,0,19,6,19,2,11,9,12,4);
      facet('#1d5145',1,2,9,-5,19,-4,30,-10,24,0,20,4,20,0,12,7,13,3);
      facet(moss[0],1,2,9,-5,19,-4,30,-10,22,0,14,1);
      facet(moss[1],2,1,9,-5,19,-4,30,-10,20,-1);
      stroke(moss[2],9,-5,19,-4);stroke(edge,19,-4,30,-10);
      stroke(moss[1],12,7,16,1);stroke(moss[1],20,4,23,0);
      for(const d of [1,-1]){
        facet(outline,-4,0,-4,d*5,4,d*8,1,d*3,4,0);
        facet('#38735a',-3,0,-3,d*4,3,d*7,0,d*3,3,0);
        stroke('#a5d262',-2,2*d,2,6*d)
      }
      jewel(z,x,y,2,gold,'#41be80')
    }
  }
  const display=[sword,spear,greatsword];
  for(let i=3;i<gear.length;i++)display.push((z,x,y)=>{
    if(i!==18)glow(z,x,y-5,22,gear[i].tint,.18,29);
    relic(z,i,x,y+[14,0,15][gear[i].family],-PI/2,30,1,Infinity,true)
  });
  // Engraved bag tokens. A 16 px diagonal needs its own drawing. Each
  // dot is air, with room for one keyline against either metal or cloth.
  // k/a/b/g = aged brass, t/s/f/w = steel, r/e = split claret streamers,
  // p/l = verdigris. 1/2/3 borrow each relic's own spell light.
  const metal={k:'#61343a',a:'#ac613b',b:'#e0a650',g:'#ffe1a0',
    o:scale,d:rust,i:iron,h:ash,c:whet,n:rag,j:thread,
    t:'#374258',s:'#7592a1',f:'#bbd3d1',w:'#fffde9',r:'#92273e',e:'#ec5740',
    p:'#23514c',l:'#6eb78e',x:'#101423'};
  const tokens={
    sword:[
      '...............',
      '..............h',
      '...........c.ch',
      '..........chdi',
      '..........doi',
      '.........cdi',
      '..h......hi',
      '..ci...chi',
      '...hi.chit',
      '....hdhi',
      '...nihi',
      '..njj.ihhi',
      '.hnj..nit',
      'ii...nj',
      '.t'
    ],
    spear:[
      '..............w',
      '............wwf',
      '..........wwf2p',
      '.........wf22p',
      '.........w2pp',
      '.........bgk',
      '........gaerrre',
      '.......bak.ee',
      '......bakk..rer',
      '.....ga...rr..r',
      '....ak',
      '...ba',
      '..ga',
      '.ba',
      'ga'
    ],
    greatsword:[
      '..........wwww',
      '.........wf233s',
      '........wf21t2s',
      '.......wf21t12s',
      '......wf21tb2s',
      '.....wf21tt2s',
      '.g..wf21tt2s',
      '.gba321tb2s',
      '..gbg1tt2s',
      '...agbat2',
      '...rg32b..g',
      '..brkgbgbga',
      '.grk..kaaa',
      'gb',
      '.a'
    ],
    briarclaw:[
      '..............3',
      '.............32',
      '............32p',
      '.........3332p',
      '......3332221p',
      '.....32221ppp',
      '....3221pp.1',
      '...3221p.11',
      '..p321pp.p',
      '..p21p.lp',
      '..bgppp',
      '.bgba.22',
      '..akp2p',
      '.ba.p',
      'ga'
    ],
    wintertide:[
      '...........3..3',
      '.........33..32',
      '........32..32',
      '.......321.321.',
      '.......21.321.3',
      '.......21321.32',
      '.......131..321',
      '......bg123321',
      '.....32bg.11',
      '....213.b',
      '...321',
      '..b21',
      '.ga1',
      '32',
      '1'
    ],
    solstice:[
      '.........g..3',
      '......g.33..33',
      '.......3b...33',
      '.....g3b.rrr.3',
      '.....3b.eggb.3',
      '....3b.egwwb.3',
      '....2.rbgwg.3b',
      '.g.3b.rbbb.3b.g',
      '.ba2r....3b.g',
      '..ggbeee3b',
      '...bgwgba',
      '..eragga.bg',
      '.bak.agggb',
      'gb....ak',
      '.a'
    ],
    quickstep:[
      '..............w',
      '.............w',
      '............w2',
      '...........w2',
      '..........w2',
      '.........w2',
      '........w2',
      '..gb...w2',
      '.ba.bg3b',
      '.b..bg2',
      '.a.bkgb',
      '.bbk..ag',
      '.gk...ba',
      'gbabgba',
      '.a'
    ],
    hookthorn:[
      '.........333333',
      '.....333322222p',
      '....32ppppp.2p',
      '...32p.....32p',
      '...2p.....321p',
      '...p.....321p',
      '........322p',
      '.......322ppp',
      '....g.bg2p..p1',
      '....bbgab.111',
      '....ab...p',
      '...ak',
      '..ga',
      '.ba',
      'ga'
    ],
    bastion:[
      '........3.3.3',
      '.......32g2gf3',
      '......32gb11123',
      '.....32bt111b1',
      '....32bt2f1b1',
      '...32bt2t1b1',
      '..32bt2t1b1',
      '.32gbtt1b1',
      '.3gb2b1b1',
      '..abg2b1',
      '...bbbg...g',
      '..21abgbgg',
      '.bgk.abga',
      'ba.',
      '.k'
    ],
    foxglove:[
      '............3',
      '............32',
      '...........322',
      '...........321',
      '..........3221',
      '........33221',
      '......332221',
      '....3322211..3',
      '...322211...33',
      '..2g211..3...2',
      '.2bg2...3',
      '...1gb.2',
      '..2p.22',
      '.bp',
      'ga'
    ],
    prismwake:[
      '.............32',
      '.......33..3322',
      '......32..32f21',
      '.....32..32f21',
      '.....2..32f21',
      '.......32f21..3',
      '.......2f21..32',
      '......bg21..32',
      '.....21gb..22',
      '....32..a',
      '...21',
      '..32',
      '.ga',
      'ba',
      'a'
    ],
    millstone:[
      '.........gb',
      '......b..ba.g',
      '......bgggggba',
      '....agg1atk1bg',
      '.....gbkgbbka2g',
      '...agaabwxbaag',
      '....agaabgaag',
      '...fwsgkkatgga',
      '..wftsgbagb',
      '.wftgbg.ba',
      '.aba2taa',
      '..bbga',
      '..rkag',
      '.ba',
      'ga'
    ],
    gloaming:[
      '..........2...3',
      '.........2...32',
      '........2...321',
      '.......1...321',
      '..........321',
      '.....2...32t1',
      '....2...32t1',
      '......332t11',
      '.....32tt11',
      '.32.32t11',
      '..22111..2',
      '...bg22.2',
      '..21..21',
      '.21',
      'ga'
    ],
    stormcall:[
      '...........23',
      '.........322',
      '.......3221...',
      '......32....3',
      '......21...3..3',
      '......21..33.32',
      '......21.33.321',
      '.....bg2333.32',
      '....21bg3..32',
      '...32..b3321',
      '..21...a11',
      '.32',
      'gg',
      'a',
      ''
    ],
    bloodoak:[
      '............33',
      '...........32e',
      '........3..2er',
      '.......32.32rr',
      '.......2rr2rr',
      '....3..er2er',
      '....2rr2erre22',
      '....rr2erreer',
      '..3rr2er..r',
      '..re2rr..3..2',
      '.gbggere2',
      '..bragrr',
      '..rk..a',
      '.ba',
      'ga'
    ],
    starfall:[
      '..............3',
      '.........2...32',
      '.........2..32',
      '....3....3.32',
      '........3332',
      '.......33g32',
      '....2233grg3322',
      '......23gb32',
      '.....3b1333..3',
      '.g..3b1..2',
      '..bg21...2',
      '...gbg',
      '..1kab',
      '.ba..g',
      'ga'
    ],
    heartstring:[
      '.........3..33',
      '.......33233223',
      '......322122122',
      '......321332122',
      '.......2111211',
      '...ll..222211',
      '....lp.1111..l',
      '....lplplp.llp',
      '.....lpgbllpp',
      '....ba..plp',
      '...ak...lp',
      '..lpp...p',
      '.bp',
      'ba',
      'a'
    ],
    slimesword:[
      '...........332',
      '..........3w221',
      '..........32221',
      '.........32221',
      '..........221',
      '........3321',
      '...3...3w221',
      '..32..322321',
      '...11222211',
      '...32x221',
      '..32x221',
      '...111.12',
      '..ll...32',
      '131',
      '21'
    ],
    rocksword:[
      '............fff',
      '..........ffss1',
      '.........fsst21',
      '.........fs2211',
      '........ss2tt11',
      '...s...ff11t1t',
      '...ff.fss12t11',
      '..fssst23tt11',
      '...s1221t11',
      '...ks3tf1',
      '...ba2ss',
      '..ka..1sst',
      '.ka....1t',
      's2',
      'st'
    ],
    hearthblade:[
      '..............w',
      '.............wf',
      '............wf1',
      '...........wf1s',
      '..........wf1s',
      '.........wf1s',
      '..3.....wf1s',
      '..b....wf1s',
      '..ab..wf2s',
      '....a2b1s',
      '...p23aa',
      '..plp..ba',
      '.plp.....bg',
      'blp',
      'ga'
    ],
    eclipse:[
      '.........3332',
      '.......332xx22',
      '......32xxxxx22',
      '.....32xxxxxxx2',
      '.....2xxxxxxx32',
      '....22xxxxxx321',
      '...3222xxxx321',
      '..321.2222321',
      '.321...11221',
      '.21...1121',
      '.32.11221',
      '..23g21',
      '..1k22',
      '.ba..3',
      'ga'
    ]
  };
  function stamp(item,index){
    const inks=index<6?[[iron,ash,whet],['#237b78','#5ad9c1','#caffeb'],
      ['#413956','#9987c1','#e6def7'],moss,ice,solar][index]:item.inks;
    const palette={...metal,1:inks[0],2:inks[1],3:inks[2]},rows=tokens[item.id];
    const inked=(x,y)=>palette[rows[y]?.[x]];
    const spans=[];
    for(let y=0;y<16;y++)for(let x=0;x<16;x++){
      const color=inked(x,y)||((inked(x,y-1)||inked(x-1,y)||inked(x+1,y)||inked(x,y+1))&&metal.x);
      if(!color)continue;
      const last=spans.at(-1);
      if(last&&last[0]===color&&last[2]===y&&last[1]+last[3]===x)last[3]++;
      else spans.push([color,x,y,1])
    }
    return spans
  }
  const badges=gear.map(stamp);
  function mini(z,i){
    for(const [color,x,y,w] of badges[i])rect(z,color,x,y,w)
  }
  // All slash geometry is sampled in the same pixel grid as the keeper.
  // The leading edge follows the contact frame, then lingers after the blade.
  const dust=['#825448','#b9a17e','#ece2c4'], violet=['#8c3ff1','#db88ff','#ffefff'];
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
  // The leather sleeve has split short. Leave the rough end poking out
  // even at rest so the first cut and the belt have the same silhouette.
  function oldBlade(z,x,y,point,stroke,extension,flutter,carried){
    if(extension>.05){
      poly(z,outline,[...point(0,-3),...point(8,-3),...point(10,-1),...point(12,-3),
        ...point(21,-3),...point(22,-1),...point(25,-1),...point(23,3),...point(16,3),
        ...point(15,2),...point(14,3),...point(0,3)]);
      stroke(iron,1,0,22,0,3);stroke(iron,21,1,23,0);
      stroke(ash,2,-1,8,-1);stroke(ash,12,-1,21,-1);
      stroke(whet,5,-2,8,-2);stroke(whet,12,-2,16,-2);stroke(ash,22,0,24,-1);
      stroke(pitted,8,-2,10,0);stroke(outline,9,-2,10,-1);
      stroke(pitted,15,2,17,0);stroke(pitted,4,1,8,1);
      stroke(scale,2,0,4,1,2);stroke(rust,3,-1,5,-1);
      stroke(rust,11,-1,13,0);stroke(flake,12,-1,12,-1);
      stroke(scale,18,0,20,1,2);stroke(rust,17,-1,20,0);
      stroke(flake,20,-1,20,-1);stroke(pitted,22,1,23,1)
    }
    if(carried){
      stroke(outline,2,0,12,0,6);stroke(scale,3,0,12,0,4);
      stroke(pitted,3,1,12,1);stroke(thread,4,-2,10,-2);
      stroke(pitted,8,-1,9,0);
      for(const i of [4,11,13]){
        stroke(thread,i-1,-2,i+1,2,2);stroke(rag,i-1,-2,i+1,1)
      }
    }
    // Grip bound with dirty linen. A loose thread trails the wrist.
    stroke(outline,-8,0,1,0,4);stroke(thread,-8,0,1,0,2);
    stroke(iron,-8,-1,-8,1);stroke(ash,-8,-1,-8,-1);
    for(const i of [-7,-5,-3])stroke(rag,i,1,i+1,-1);
    stroke(outline,0,-5,0,4,3);stroke(outline,0,4,-1,5,3);
    stroke(iron,0,-5,0,4);stroke(ash,0,-4,0,-2);
    stroke(rust,0,-5,0,-5);stroke(scale,0,3,-1,5);stroke(rust,-1,4,-1,4);
    stroke(pitted,0,0,0,0,3);stroke(ash,0,0,0,0);
    if(extension>.35){
      const [a,b]=point(1,2),u=x-4+flutter*.4,v=y+6+flutter*.5;
      line(z,pitted,a-1,b,u-1,v,2);line(z,rag,a,b,u,v-1);
      line(z,thread,u,v-1,u-2,v+2);rect(z,rag,u-1,v+1);
      line(z,rag,u,v,u+1,v+1)
    }
  }
  function blade(z,x,y,angle,heavy,shine,floorY,extension=1,inlay=0,flutter=0,carried=false){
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
    if(!heavy)return oldBlade(z,x,y,point,stroke,extension,flutter,carried);
    // Two tails clear the keeper's hand as the edge swings through.
    if(extension>.35){
      const tail=Math.min(floorY-3,y+4+flutter),bend=lerp(y,tail,.57);
      poly(z,wine,[x,y,x-2,y+4,x-9,tail+3,x-6,bend+2,x-10,tail,x-3,y+1]);
      line(z,'#e54e38',x-1,y+1,x-9,tail);line(z,'#be4038',x-1,y+2,x-7,tail+2)
    }
    stroke(outline,-8,0,3,0,5);stroke(wine,-8,0,2,0,3);stroke(gold,-8,0,-7,0,3);
    stroke(outline,-12,0,-7,0,4);stroke(wine,-11,0,-5,0,3);
    stroke(gold,-12,-1,-12,2,2);stroke(sun,-12,-1,-12,0);
    poly(z,outline,[...point(0,-5),...point(34,-5),...point(44,-2),...point(44,2),...point(34,5),...point(0,5)]);
    poly(z,'#8779ab',[...point(2,-4),...point(34,-4),...point(43,-1),...point(43,1),...point(34,4),...point(2,4)]);
    stroke('#c8b9df',2,-3,34,-3,2);stroke('#fff4ff',2,-4,34,-4);stroke('#fff4ff',34,-4,43,-1);
    stroke('#39304c',3,0,36,0,3);stroke('#aca5cf',3,3,34,3);stroke('#baafcb',34,3,43,1);
    // Light collects in the fuller and catches the brass pins on its way
    // to the point. The fill follows the held charge even as time pauses.
    const filled=3+inlay*33;
    if(inlay>0){
      stroke(violet[0],3,0,filled,0,2);
      stroke(violet[1],3,0,filled,0);
      if(inlay>.97)stroke(violet[2],3,0,filled,0)
    }
    for(const j of [14,26]){
      stroke(brass,j,0,j+1,0,2);stroke(shine>.5?edge:sun,j,-1,j+1,-1);
      if(filled>=j)speck(z,...point(j,0),2,violet[2])
    }
    const w=lerp(5,8,smooth(0,.33,extension));
    stroke(outline,0,-w,0,w,4);stroke(brass,0,-w,0,w,3);stroke(gold,1,-w,1,w);
    for(const d of [-1,1]){
      stroke(gold,0,w*d,3,(w+1)*d,2);stroke(sun,2,w*d,3,(w+1)*d)
    }
    jewel(z,x,y,3,gold,'#aa7fda');
    if(shine>.03){
      let [u,v]=point(len,0);
      glow(z,u,v,33,'#b567ff',shine*.87);
      if(shine>.5)speck(z,u,v,shine*3,edge)
    }
  }
  function spin(z,k,theta,reach,aerial,floorY){
    if(k<.015)return;
    const tilt=.041+.12*aerial,mid=Math.min(-28,floorY-16);
    for(let j=0;j<2;j++){
      let end=theta+j*PI;
      // Dim the far half of the orbit as it passes behind the shoulder.
      const lit=k*(.61+.39*smooth(-.51,.45,sin(end)));
      crescent(z,0,mid,reach,10,end-2.97,end,tilt,12,dust,lit*.8)
    }
    crescent(z,0,mid,reach*.85,9,theta-2.9,theta,tilt-.111,4,dust,k*.42)
  }
  function quake(z,age,reach,floorY,floorAt=null){
    if(age<0||age>.36)return;
    let k=1-smooth(.15,.355,age),front=lerp(48,reach,smooth(0,.15,age));
    glow(z,46,(floorAt?floorAt(46):floorY)-3,46,'#d55dff',1-smooth(.01,.18,age),34);
    glow(z,front,(floorAt?floorAt(front):floorY)-4,50,'#af57ff',k,18);
    const opacity=z.globalAlpha;
    z.globalAlpha*=k;
    if(floorAt){
      for(let x=46;x<=front;x++){
        const y=floorAt(x);rect(z,'#923aec',x,y-3,1,3);rect(z,'#ffdaff',x,y-2)
      }
    }else{
      line(z,'#923aec',46,floorY-2,front,floorY-2,3);
      line(z,'#ffdaff',46,floorY-2,front,floorY-2)
    }
    for(let j=0;j<7;j++){
      let x=lerp(47,reach-5,smooth(0,6,j)),p=(age-j*.024)/.204;
      if(p<0||p>=1)continue;
      let h=(j?19+sin(j*4)*8:41)*smooth(0,.19,p)*(1-smooth(.24,1,p));
      let u=x+7*h/24;
      if(floorAt)floorY=floorAt(x)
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
    if(type===0)return blade(z,x,y,angle,false,0,-1,rear?.74:1,0,0,true);
    const tint=gear[type]?.inks;
    // Midnight leather, two gilt fittings and a small ruby at the belt.
    const u=cos(angle),v=sin(angle);
    function band(color,a,b,n=1,q=0){
      const d=n>>1;
      if(rear){a*=.74;b*=.74}
      line(z,color,x+a*u-v*q-d,y+a*v+u*q-d,x+b*u-v*q-d,y+b*v+u*q-d,n)
    }
    if(type===19||type===20){
      const jelly=type===19;
      band(outline,0,25,7);band(tint[0],0,25,5);band('#29223a',2,25,1,1);
      for(const i of (jelly?[4,17,22]:[5,8,20,23])){
        band(jelly?'#296452':'#765141',i,i,5);
        band(tint[1],i,i+1,2,-1);band(tint[2],i,i,1,-2)
      }
      if(jelly){
        band('#5abc78',8,12,2);band('#a0ea7f',9,10,1,-1)
      }else{
        band(tint[1],11,13,1,-1);band(tint[1],13,15);band(tint[1],15,18,1,-1)
      }
      return relic(z,type,x,y,angle,0,0)
    }
    if(type===18){
      // Oiled teal scabbard with a stitched seam and a rubbed brass toe.
      band(outline,0,27,6);band(leather,0,27,4);band(cord,4,24,1,1);
      band('#152a35',3,24,1,-1);
      for(const i of [4,6,24,26]){
        band(brass,i,i,4);band(tint[1],i,i,2);band(tint[2],i,i,1,1)
      }
      return relic(z,type,x,y,angle,0,0)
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
      band(tint[0],-7,-3,3);band(tint[1],-8,-7,2)
    }
    // A little of the blade's silhouette remains in the scabbard. The
    // basket, quills and compass are readable behind a long cloak.
    const pip=(s,d,color,n=1)=>band(color,s,s,n,d);
    if(type===3){
      for(const s of [8,13,18]){
        band('#2f784f',s,s+3,2,-1);pip(s+2,-2,moss[1]);pip(s+3,-3,moss[2])
      }
    }else if(type===6){
      band(gold,-6,0,2,5);band(sun,-6,0,1,5);
      for(let j=0;j<6;j++)pip(-7,j,brass,2);
      band(tint[2],10,18,1,0)
    }else if(type===9){
      for(const s of [12,18]){
        pip(s,-1,tint[0],3);pip(s,-1,tint[2]);pip(s+2,-2,tint[1],2);pip(s+2,-3,tint[2])
      }
    }else if(type===12){
      band(tint[1],10,18,1,-2);band(tint[2],14,18,1,-3)
    }else if(type===15){
      const star=rear?11:14;
      band(gold,star-3,star+3);for(let q=-3;q<=3;q++)pip(star,q,tint[1]);
      pip(star,0,wine,3);pip(star,0,edge)
    }else{
      for(const s of [10,14])pip(s,0,gold);
      band(wine,3,13,2,-2);band('#ec573d',6,13,1,-3);band('#b43735',6,11,1,-4)
    }
  }
  function shaft(z,x,y,angle,front,back,t,floorY=Infinity,flutter=0){
    const ca=cos(angle),sa=sin(angle),u=x+front*ca,v=y+front*sa;
    const b=u-10*ca,d=v-10*sa;
    line(z,outline,x-ca*back-1,y-sa*back-1,u-1,v-1,4);
    line(z,'#71323a',x-ca*back-1,y-sa*back-1,u-1,v-1,2);
    line(z,'#ce9051',x-ca*back,y-sa*back,u,v);
    for(const n of [back-1,back-5,back-11]){
      rect(z,brass,x-n*ca-1,y-n*sa-1,3,3);rect(z,sun,x-n*ca,y-n*sa-1)
    }
    poly(z,outline,[u+ca,v+sa,b-sa*5,d+ca*5,b-4*ca,d-4*sa,b+sa*5,d-ca*5]);
    poly(z,'#206266',[u,v,b-sa*4,d+ca*4,b-3*ca,d-3*sa,b+sa*4,d-ca*4]);
    line(z,edge,b,d,u,v);line(z,'#8cd3bb',b+sa*3,d-ca*3,u,v);
    const tail=Math.min(d+5+round(1.5*sin(t*4)+flutter),floorY-4);
    poly(z,wine,[b,d-1,b-6,d+2,b-14,tail-2,b-9,tail+1,b-12,tail+4,b-4,d+5,b,d+3]);
    line(z,'#e55035',b-1,d,b-7,d+3,2);line(z,'#ed593a',b-7,d+3,b-13,tail-2);
    line(z,'#bd3640',b-5,d+4,b-11,tail+3);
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
    // Put the same mark on the pommel as on the blade. It is visible
    // above the shoulder when the rest of the case is behind the coat.
    const pommel=at(-15,0);
    jewel(z,...at(-2,0),2,gold,tint?tint[0]:celestial?solar[0]:'#c3aad9');
    if(type===17){
      oval(z,tint[2],...pommel,3);oval(z,outline,...pommel,2);
      stroke(tint[1],-12,0,-4,0)
    }else if(type===14){
      stroke('#bc3040',-15,0,-4,0,3);
      for(const side of [-1,1]){
        stroke(tint[1],-12,0,-15,side*2,2);stroke(tint[2],-15,side*2,-16,side*2)
      }
    }else if(type===11||celestial){
      oval(z,outline,...pommel,3);oval(z,celestial?solar[1]:gold,...pommel,2);
      oval(z,celestial?edge:brass,...pommel,1);
      if(type===11)stroke(brass,-12,0,-5,0,2)
    }else if(type===8){
      stroke(tint[0],-12,0,-4,0,3);stroke(tint[1],-14,-2,-14,2,2);
      for(const t of [-2,0,2])stroke(sun,-14,t,-16,t)
    }else{
      stroke(brass,-15,-2,-15,2,2);stroke(sun,-15,-2,-15,1);
      stroke(wine,-3,-5,5,-5,3);stroke('#e5533a',-3,-6,4,-6);
      stroke('#c14035',-3,-4,6,-4)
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
  // Wrist keys are relative to the shoulder seam. For each stroke, key the
  // gather, first damaging frame and spent pose independently. The exit from
  // the spent pose is shared by recovery and the next buffered input.
  const cuts=[
    [[6,-39,-1.98],[17,-34,.045],[13,-29,.69]],   // forehand
    [[3,-30,.60],[16,-31,-.09],[9,-41,-2.03]],    // return
    [[-3,-30,-2.96],[17,-30,-.04],[11,-28,.65]],  // backhand
    [[-5,-34,-2.75],[17,-32,0],[11,-33,tau-.42]]  // turn
  ];
  const cleaves=[
    [[-4,-39,-2.67],[17,-33,.046],[13,-29,.34]],
    [[1,-43,-2.19],[5,-34,.34],[6,-33,.31]]
  ];
  function sweep(z,heavy,a,mounted,lean,bob,aerial,bracers,lift){
    const {stage,age,move:{windup,active,cycle,reach,behind,backhand}}=a;
    const type=heavy?2:0,grip=startGrip(a,type,mounted,lean);
    const to=handoff(type,stage,mounted,age,a.move);
    const pose=a.move.pose??stage;
    const rising=pose===1,last=pose===2,slam=heavy&&last,orbit=!heavy&&last;
    const dive=a.aerial==='dive',up=a.aerial==='lift',plunge=dive&&a.plunging;
    const [set,meet,pass]=heavy?cleaves[slam?1:0]:cuts[stage];
    const dt=age-windup,force=a.charge||0,shock=a.recoil||0;
    // Keep the edge behind the head through the charge catch. Only the
    // last third of a heavy windup throws its weight into the swing.
    const load=smooth(0,windup*(heavy?.53:.43),age);
    const throwAt=windup*(slam?.67:heavy?.59:.46);
    const release=smooth(throwAt,windup,age);
    const follow=smooth(orbit?0:.009,active*(orbit?.97:heavy?.59:.78),dt);
    const back=smooth(windup+active*(slam?1.06:.86),a.move.link??cycle,age);
    const pull=load*(1-release),drive=release*(1-back);
    const energy=release**2*(1-smooth(active*.52,active*1.29,dt));
    const draw=(1-(grip.extension??1))*sin(PI*load);
    const track=(from,i,p=0,q=0)=>lerp(lerp(from,set[i]+p,load),lerp(meet[i]+q,pass[i],follow),release);
    const baseX=track(grip.x,0,-force*3,dive?-5:0)+lean*load*.59-6*draw;
    const baseY=track(grip.y-12,1,(rising?3:-3)*aerial-2*force,dive?4:aerial*2)-12*draw;
    // The turn pivots the sword hand across the waist. Pull the hilt in
    // just after the hit freezes, then straighten out for the handoff.
    const kick=4*shock*(1-shock);
    const pivot=orbit?12*(cos(pass[2]*follow)-1)*release:0;
    const x=lerp(baseX+pivot-kick*(heavy?3:1.5),to.x,back);
    const y=lerp(baseY+kick*(rising?1:-1.4),to.y-12,back);
    const len=heavy?44:26,inks=heavy?violet:dust;
    const floorY=mounted?-1:-13+bob+Math.min(lift,(dive?30:10)*aerial);
    const low=Math.asin(clamp((floorY-y-(heavy?3:2))/len,0,1));
    const start=rising?Math.min(low,set[2]+.28*aerial):set[2]-.20*force;
    // During a plunge the blade leads the fall. The low cut opens only on
    // landing, when run.js advances the contact clock past the windup.
    const plungeAngle=lerp(.12,1.18,smooth(0,32,lift)*aerial);
    const contact=slam?low:dive?plungeAngle:rising?meet[2]-(up?.16:.03):
      (orbit||backhand?0:.36*aerial)+meet[2];
    const end=up?-2.45:pass[2];
    let theta=lerp(turn(start,grip.angle,1-load),lerp(contact,end,follow),release);
    let extension=lerp(grip.extension??1,1,load);
    if(orbit||backhand){
      // Shorten the blade toward the viewer without sliding either hand.
      const tilt=orbit?.041+.12*aerial:.17*aerial-.07;
      const dx=cos(theta),dy=(orbit?.33:.24)*sin(theta)+tilt*dx;
      if(orbit)spin(z,energy,theta,reach,aerial,floorY);
      else if(energy>.01){
        const cx=(reach-behind)*.5,r=reach-cx;
        const tail=lerp(start,theta,.87*smooth(active*.20,active*1.31,dt));
        crescent(z,cx,-30,r,12,tail,theta,tilt,7,dust,energy*.82)
      }
      const orbitMix=load*(1-back);
      extension*=lerp(1,Math.hypot(dx,dy),orbitMix);
      theta=turn(theta,Math.atan2(dy,dx),orbitMix)
    }
    theta=turn(theta,to.angle,back);
    if(!orbit&&cos(theta)>0&&sin(theta)>sin(low))theta=low;
    if(last&&dt<0){
      const opacity=z.globalAlpha;
      z.globalAlpha*=load*(1-smooth(.73,.9,age/windup))*(heavy?1:.5);
      windupLight(z,x+cos(theta)*len*extension,Math.min(y+sin(theta)*len*extension,floorY-23),a,inks);
      z.globalAlpha=opacity
    }
    if(plunge){
      // Narrow wake along the spine, kept inside the brief pre-hit pose.
      for(const offset of [-5,5]){
        const tx=x+len*cos(theta)*.78+offset,ty=y+len*sin(theta)*.78;
        line(z,inks[0],tx,ty,tx-5,ty-34,2);
        line(z,inks[2],tx,ty,tx-2,ty-22)
      }
    }else if(!orbit&&!backhand&&energy>.01&&(!dive||dt>=-1e-8)){
      const tail=lerp(up?1.19:start,theta,smooth(active*.26,active*1.35,dt)*.95);
      // Metal, afterimage and the damaging rim meet at a single point.
      // On a slam the edge plants at the origin of the travelling quake.
      const radius=lerp(len,slam?len:reach-x,energy);
      const lower=Math.min(radius,(floorY-y-1)/Math.max(.01,sin(theta),sin(tail)));
      if(heavy)glow(z,reach*.5,-32,44,inks[0],energy*.32,30);
      crescent(z,x,y,radius,radius,tail,theta,0,heavy?19+3*force:up?10:7,inks,energy*(heavy?1:.84),lower);
      crescent(z,x,y,radius*.81,radius*.81,lerp(tail,theta,.24),theta,0,heavy?7:3,inks,energy*(heavy?.62:.4),lower*.81);
      const opacity=z.globalAlpha;z.globalAlpha*=energy;
      const tx=x+radius*cos(theta),ty=y+(sin(theta)>0?lower:radius)*sin(theta);
      const u=x+(len-2)*cos(theta),v=y+(len-2)*sin(theta);
      poly(z,inks[1],[u,v,tx,ty,u+3*sin(theta),v-3*cos(theta)]);
      line(z,inks[2],u,v,tx,ty);
      z.globalAlpha=opacity;
      wake(z,a,slam?tx:reach,ty,dt,inks)
    }
    const hands=brace(z,type,lean,x,y,theta,pull+drive,bracers);
    const flutter=plunge?-12:(rising?5:heavy?-8:-6)*drive*(1-1.52*follow);
    blade(z,x,y,theta,heavy,Math.max(.42*pull,plunge?.6:energy),floorY,extension,force*(1-smooth(0,.18,dt)),flutter);
    grasp(z,hands)
  }
  function comet(z,x,y,end,tilt,k,last,age,floorY=Infinity){
    if(k<.01)return;
    const opacity=z.globalAlpha,ey=y+(end-x)*tilt;
    const h=Math.min(last?10:5,Math.max(2,floorY-ey+23*tilt));
    z.globalAlpha*=k;
    glow(z,(end+x)/2,(ey+y)/2,Math.max(13,end-x),'#35cce5',.66,h*2.4);
    for(let side of [-1,1]){
      poly(z,'#239faf',[x,y,end-23,ey+h*side-23*tilt,end,ey]);
      poly(z,'#89fff3',[x,y,end-18,ey+h*.56*side-18*tilt,end,ey]);
      line(z,'#92ffff',x+7,y+h*side,end-19,ey+h*.16*side-19*tilt);
      if(last){
        let off=side<0?-(h+6+age*30):Math.min(h+6+age*30,floorY-y-1);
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
          let rx=7+j*3,ry=Math.min(17+age*39,floorY-at-2);
          rect(z,j?'#affff9':'#58dffb',center+rx*cos(q),at+ry*sin(q),2,2)
        }
      }
    }
    z.globalAlpha=opacity
  }
  // A short sweep through both sides of the stance. Project shaft and
  // hands on the same ellipse so the far grip never slips off the pole.
  const tide=['#13829c','#4ee1e9','#e2fffa'];
  function shaftClearance(y,angle,front,length,floorY){
    // Lift the grip when the ferrule turns under the wrist. Rotating the
    // hand instead would steer the head away from the collision line.
    const s=sin(angle),drop=s*(s>0?front:front-length);
    return Math.min(y,floorY-drop-2)
  }
  function shaftSweep(z,a,t,mounted,lean,aerial,bracers,floorY){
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
    const y=shaftClearance(lerp(lerp(g.y,-21+v*9,draw),to.y,back)-12,angle,front,length,floorY);
    const mid=.5*(reach-behind),radius=reach-mid,plane=Math.min(-32,floorY-18);
    if(k>.01)for(const side of [0,PI]){
      const end=theta+side;
      const tx=mid+cos(end)*radius,ty=plane+sin(end)*13+tilt*(tx-mid);
      crescent(z,mid,plane,radius,13,end-3.07,end,tilt,side?10:14,tide,k);
      glow(z,tx,ty,23,tide[1],k,12);speck(z,tx,ty,3*k,tide[2])
    }
    const hands=brace(z,1,lean,x,y,angle,load,bracers,front,length);
    shaft(z,x,y,angle,front,length-front,t,floorY,-6*u*load);
    grasp(z,hands)
  }
  // The rear hand feeds a rigid pole through the guide hand. Gather low for
  // the second jab and the flick, then bring the butt back under the arm
  // before the long drive. The sweep has its own two-sided orbit above.
  // Keys: grip x, y, exposed shaft, pitch at gather and contact, recoil y.
  const thrusts=[
    [ 2,-37,33,-.14, .080, 3],
    [-1,-27,31, .06,-.143,-4],
    null,
    [ 4,-26,35, .16, .112,-5],
    [-5,-30,30,-.29, .018, 4]
  ];
  function thrust(z,a,t,mounted,lean,aerial,bracers,lift,bob){
    const floorY=mounted?-1:-13+bob+lift*aerial;
    if(a.move.sweep)return shaftSweep(z,a,t,mounted,lean,aerial,bracers,floorY);
    const {age,stage,move:{windup,active,link,reach,flick}}=a;
    const [gx,gy,shaftOut,gather,pitch,exit]=thrusts[stage];
    const dt=age-windup,last=a.move.finish,vault=a.aerial==='vault';
    const grip=startGrip(a,1,mounted,lean),to=handoff(1,stage,mounted,age,a.move);
    const load=smooth(0,windup*(last?.60:.64),age);
    const back=smooth(windup+active*.84,link,age);
    // The damaging point travels from 40% to 100% of reach in 50ms.
    // Complete the physical push a moment earlier than the trail.
    const out=smooth(0,.05,dt),wind=smooth(windup*.64,windup,age);
    const dx=smooth(0,.043,dt),withdraw=smooth(active*.67,active*1.27,dt);
    const hit=dx*(1-withdraw),snap=a.recoil||0;
    const recoil=4*snap*(1-snap),kick=a.vaulted?1-snap:0;
    const hitX=last?19:16;
    const high=gy+(last?-4:0);
    const hx=lerp(lerp(gx,last?9:5,wind),hitX,hit)+lean*.68-2*recoil-6*kick;
    const hy=lerp(gy,high-2,hit)+exit*withdraw-3*aerial+3*kick;
    const extension=lerp(lerp(shaftOut,last?40:35,wind),47,hit)-5*kick;
    const x=lerp(lerp(grip.x,hx,load),to.x,back);
    const carry=grip.angle<-.9?7*sin(PI*load):0;
    const baseY=lerp(lerp(grip.y-12,hy,load)-carry,to.y-12,back);
    const front=lerp(lerp(grip.front,extension,load),to.front,back);
    // In flight, sight down toward the enemy instead of extending straight
    // past their head. On a vault the ferrule kicks up before the wrist does.
    const aim=(mounted?.105:0)+aerial*(vault?Math.atan((Math.min(lift,52)+6)/reach)-pitch:.17);
    const flickAngle=flick?.425*smooth(.003,.062,dt):0;
    const tilt=Math.min(aim+pitch-flickAngle,Math.atan((floorY-baseY-4)/(reach-x)));
    const strike=tilt+exit*.033*withdraw+.14*kick;
    const angle=turn(turn(grip.angle,lerp(gather,strike,wind),load),to.angle,back);
    const y=shaftClearance(baseY,angle,front,58,floorY);
    if(last&&dt<0)charge(z,x+front*cos(angle),Math.min(y+front*sin(angle),floorY-28),age/windup,'#54fff9');
    const k=smooth(-.012,0,dt)*(1-smooth(active*.65,active*1.25,dt));
    const tip=reach*(.4+.6*out),slope=Math.tan(tilt);
    if(flick&&k>.01){
      const r=Math.max(13,tip-x);
      crescent(z,x,y,r,r,.19,tilt-aim,aim,13,tide,k,Math.min(r,66))
    }
    comet(z,x+8,y+slope*8,tip,slope,k,last,dt,floorY);
    // The last section of the point is bright only while that part of
    // the thrust is live. Use the same boundary as the vault and stagger.
    const point=reach*spearPoint;
    if(tip>point&&dt<=active&&k>.01){
      const alpha=z.globalAlpha,ty=y+slope*(point-x);
      z.globalAlpha*=k*smooth(point,point+5,tip);
      for(const side of [-1,1]){
        line(z,tide[1],point-5,ty+side*6-5*slope,point+2,ty+side*3+2*slope);
        line(z,tide[2],point+2,ty+side*3+2*slope,tip,y+slope*(tip-x))
      }
      z.globalAlpha=alpha
    }
    wake(z,a,tip,y+slope*(tip-x),dt,tide);
    const hands=brace(z,1,lean,x,y,angle,load*(1-back),bracers,front);
    shaft(z,x,y,angle,front,58-front,t,floorY,(4*withdraw-5*hit)*(1-back));
    if(a.vaulted&&snap){
      const alpha=z.globalAlpha;
      z.globalAlpha*=snap;
      const tx=x+front*cos(angle),ty=y+front*sin(angle);
      glow(z,tx,ty,20,tide[1],.82);
      for(const sign of [-1,1]){
        const at=angle+sign*.37;
        line(z,tide[1],tx,ty,tx-(9+kick*21)*cos(at),ty-(9+kick*21)*sin(at))
      }
      speck(z,tx,ty,4*snap,tide[2]);
      z.globalAlpha=alpha
    }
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
    if(type===19){
      // Four beads of gel separate from the leading edge, then fall.
      for(let j=0;j<4;j++){
        const a=p*2.5+.8*j,orb=m==='wheel',u=orb?x+r*cos(2*a):20+(.8-.15*j)*(f-14)*p,
          v=y+(orb?17*sin(2*a):4*j-18*sin(PI*p))+9*p*p;
        oval(z,dark,u,v,2.3);oval(z,mid,u,v-1,1.5);rect(z,light,u-1,v-2)
      }
    }else if(type===20&&m==='crush'&&t>0){
      for(let j=0;j<5;j++){
        const u=f-19+(j-2)*13*p,v=ground-(j%2?21:13)*sin(PI*p);
        poly(z,dark,[u-3,v,u,v-5,u+2,v-1,u-1,v+2]);
        line(z,mid,u,v-4,u+1,v-2)
      }
    }
    if(m==='cut'||m==='rise'||m==='crush'){
      const up=m==='rise',heavy=m==='crush';
      const a=up?.53:-1.95,tip=lerp(a,up?-1.98:.58,burst);
      crescent(z,4,y,f-4,heavy?51:37,a,tip,tilt,type===18?7:heavy?20:11,inks,type===18?.82:1,17);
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
    }else if(type===18){
      // The thrust narrows to one bright line, flanked by two flecks of scale.
      const end=lerp(18,f,burst),v=y+end*.09*aerial;
      poly(z,mid,[15,y,end*.71,v-3,end,v,end*.71,v+3]);
      line(z,light,22,y,end,v);
      for(const s of [-1,1]){
        const a=end-11-13*p+s*4,b=v+s*(3+4*p);
        line(z,mid,a-6,b+s,a,b);rect(z,light,a,b)
      }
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
    else if(index===1)thrust(z,a,sec,mounted,lean,aerial,bracers,lift,bob);
    else sweep(z,index===2,a,mounted,lean,bob,aerial,bracers,lift)
  }
  return {display,mini,carry,pose,held,backSheath,quake}
})();

