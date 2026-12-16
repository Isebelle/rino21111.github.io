'use strict';
// The town is drawn in three passes. The lane behind the shops shifts
// with parallax. Street furniture and storefronts stay on the path. The heavy
// work (tiles, stonework, stock, trim) happens once, on first approach.
const villageArt=(()=>{
  const outline='#21182c',coal='#312137',shadow='#472b39',oak='#714037',chestnut='#97513b',
    copper='#c76c3f',amber='#fa9e45',gold='#ffcb63',cream='#fff1b9',mint='#73e6d6';
  const masonry=['#4a3546','#644457','#785565','#926774','#b0827b'];
  const brick=['#533143','#774039','#934a37','#b05a3e','#cb7648'];
  const roofs=[
    ['#4f2535','#74313b','#984033','#b44e36','#e97d43'],
    ['#212338','#323551','#3e4564','#516286','#8ca4ad'],
    ['#1c2933','#264447','#39615a','#49856c','#89b06f']
  ];
  const {abs,round,floor,sin,cos}=Math;
  const r=rect,l=line,p=poly;
  const still=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  const shops=[270,470,670],sprites=new Map();
  function plate(key,width,height,bake){
    if(!sprites.has(key)){
      const z=sheet(width,height);
      z.translate(width/2,height-3);
      bake(z,randomSeed((key+17)*11337));
      sprites.set(key,z.canvas)
    }
    return sprites.get(key)
  }
  function stamp(c,key,x,y,w,h,bake){
    c.drawImage(plate(key,w,h,bake),x-w/2,y-h+3)
  }
  function gem(z,x,y,w,fill){
    p(z,outline,[x-w-1,y,x,y-w-1,x+w+1,y,x,y+w+2]);
    p(z,fill,[x-w,y,x,y-w,x+w,y,x,y+w+1]);r(z,cream,x-1,y-1,2)
  }
  function blocks(z,rand,x,y,w,h,colors=masonry){
    r(z,outline,x,y,w,h);
    for(let j=0;j<h-2;j+=5){
      for(let i=1;i<w-3;){
        const a=x+i,b=y+j+1,ww=Math.min(w-i-1,floor(rand(5,12))),hh=Math.min(h-j-1,4);
        const s=floor(rand(0,3));
        r(z,colors[s],a,b,ww,hh);
        r(z,colors[s+1],a,b,ww-1,1);
        r(z,colors[s+2],a+ww-2,b,2);
        if(ww>=5&&rand()<.48)r(z,colors[s+1],a+1,b+2,2);
        i+=ww+1
      }
    }
  }
  function timber(z,x,y,h){
    r(z,outline,x-3,y,7,h);r(z,oak,x-2,y+1,4,h-2);
    r(z,chestnut,x+1,y+3,1,h-5);r(z,copper,x+2,y+4,1,h-5);
    for(let v of [y+3,y+h-8]){
      r(z,coal,x-3,v,7,4);r(z,'#705264',x-3,v,7);r(z,gold,x+1,v+1)
    }
  }
  function beam(z,x,y,w){
    r(z,outline,x,y,w,5);r(z,oak,x+1,y+1,w-2,2);r(z,copper,x+1,y+1,w-3);
    for(let i=x+4;i<x+w-2;i+=9)r(z,shadow,i,y+2,2)
  }
  function brace(z,x,y,dx,dy){
    l(z,outline,x-2,y-2,x+dx-2,y+dy-2,5);
    l(z,oak,x-1,y-1,x+dx-1,y+dy-1,3);
    l(z,copper,x,y-1,x+dx,y+dy-1)
  }
  function lantern(z,x,y){
    r(z,outline,x-4,y-6,9,13);r(z,copper,x-3,y-5,7,10);
    r(z,'#ff912d',x-2,y-4,5,8);r(z,'#ffffb6',x-1,y-3,3,6);
    for(let s of [-1,1]){
      r(z,coal,x-5,y+s*5,11,2);r(z,chestnut,x-4,y+s*5,9);r(z,gold,x,y+s*7,1)
    }
    p(z,outline,[x-5,y-5,x,y-10,x+6,y-5]);l(z,amber,x,y-9,x+3,y-6)
  }
  function windowPane(z,x,y,w,h){
    r(z,outline,x-3,y-3,w+6,h+6);r(z,chestnut,x-2,y-2,w+4,h+4);
    r(z,shadow,x-1,y-1,w+2,h+2);r(z,'#ff7c28',x,y,w,h);
    r(z,gold,x+1,y+1,w-2,h-2);r(z,cream,x+1,y+3,w-2,h-5);
    for(let i=4;i<w-2;i+=5)r(z,oak,x+i,y,1,h);
    r(z,chestnut,x,y+floor(h*.5),w);beam(z,x-4,y+h+1,w+8)
  }
  function threshold(z,accent){
    for(let j=0;j<3;j++){
      const w=14+j*2;
      r(z,outline,-w,2*j-6,2*w+1,2);
      r(z,'#91575a',1-w,2*j-6,2*w-1);r(z,j?copper:accent,-9+j*2,2*j-6,13)
    }
  }
  function workshopGate(z){
    // Light from the hearth falls through the planks of a sliding barn gate.
    r(z,outline,-17,-46,35,41);
    for(let x=-14;x<=14;x+=4){
      r(z,x<0?shadow:oak,x,-42,3,37);
      r(z,x<0?oak:chestnut,x,-41,1,34)
    }
    for(let s of [-1,1]){
      brace(z,s*12,-9,s*-10,-13);
      for(let y of [-26,-10,-41]){
        r(z,coal,s*8-6,y,13,4);r(z,'#685062',s*8-5,y,11);r(z,amber,s*13,y+1)
      }
      for(let x=3;x<14;x+=4){
        r(z,'#fe6625',x*s-1,-36,3,8);r(z,gold,x*s-1,-35,2,6)
      }
      r(z,outline,s*3-1,-22,3,7);r(z,copper,s*3,-21,1,4)
    }
    r(z,gold,0,-42,1,36);r(z,amber,-14,-7,29);
    beam(z,-22,-47,45);
    for(const x of [-11,11]){oval(z,coal,x,-44,4);oval(z,'#886373',x,-44,3);r(z,cream,x,-45)}
    threshold(z,gold)
  }
  function hallGate(z){
    // Segmented keystone arch, riveted iron leaves and luminous tracery.
    for(let j=0;j<4;j++){
      const w=18-2*j,y=-32,col=[outline,'#95828a','#60485f',outline][j];
      oval(z,col,0,y,w,w);r(z,col,-w,y,2*w+1,27)
    }
    for(let i=-3;i<=3;i++){
      const a=i*PI/8;
      l(z,outline,13*sin(a),-32-13*cos(a),17*sin(a),-32-17*cos(a))
    }
    for(let i=-10;i<=10;i+=3){
      const y=-42+floor(i*i/15);
      r(z,i<0?'#24314d':'#324468',i,y,2,-4-y);
      r(z,i<0?'#365278':'#4c6389',i,y+3,1,29)
    }
    r(z,mint,0,-40,1,34);r(z,mint,-12,-7,24);
    for(const s of [-1,1]){
      for(const y of [-28,-11]){
        r(z,shadow,s*7-5,y,11,3);r(z,copper,s*7-5,y,11);
        gem(z,s*4,y+1,2,gold)
      }
      r(z,coal,s*15-4,-33,9,5);r(z,copper,s*15-4,-33,9);r(z,gold,s*15,-32,3);
      oval(z,amber,s*4,-19,2,3);oval(z,outline,s*4,-19,1,2);
      for(let i=1;i<=2;i++)l(z,amber,s*5*i,-33,s*5*i,-40+i*2)
    }
    gem(z,0,-48,5,mint);threshold(z,mint)
  }
  function gardenDoor(z){
    // Deep green Dutch door with brass handle and a warm fanlight.
    for(let j=0;j<3;j++){
      const w=15-2*j,y=-31,col=[outline,'#a76743',outline][j];
      oval(z,col,0,y,w,w);r(z,col,-w,y,2*w+1,27)
    }
    oval(z,amber,0,-31,10);oval(z,cream,0,-31,8);
    for(let i=-2;i<=2;i++)l(z,chestnut,0,-31,10*sin(i*.66),-31-10*cos(i*.66));
    for(let x=-10;x<=10;x+=3){r(z,'#234437',x,-30,3,25);r(z,'#48805c',x,-29,2,22)}
    for(const y of [-32,-21,-9]){r(z,'#153438',-11,y,23,3);r(z,'#73a95d',-10,y,21)}
    r(z,amber,-10,-6,21);r(z,outline,4,-20,5,5);oval(z,gold,6,-18,1);
    for(const s of [-1,1])for(const y of [-25,-12]){r(z,outline,s*9-2,y,5,2);r(z,amber,s*8,y)}
    threshold(z,gold)
  }
  // A steep or broad hipped shingle roof. Offsetting each course breaks
  // up the regular grid. Ragged eave tips pick up the last sunlight.
  function roof(z,rand,x,y,bottom,top,h,colors){
    const spread=bottom-top;
    for(let j=0;j<h;j++){
      const f=j/h,d=round(top+spread*(.68*f+.32*f*f*f)),yy=y-h+j;
      r(z,outline,x-d-2,yy,d*2+5);
      const row=floor(j/5),v=j%5;
      for(let k=x-d-(row%2)*4;k<x+d;k+=8){
        const a=Math.max(x-d,k),b=Math.min(x+d,k+7);
        if(a>=b)continue;
        const hue=(row*33+k*17+8976)%5;
        r(z,colors[v===4?0:v===3?3:hue===1?1:2],a,yy,b-a);
        if(v===2&&rand()<.35)r(z,colors[3],a,yy,Math.min(3,b-a));
        if(v===3&&rand()<.26)r(z,colors[4],a,yy,Math.min(2,b-a))
      }
      for(let side of [-1,1]){
        const a=x+d*side;
        r(z,colors[3],a-1,yy,3);r(z,side===1?amber:colors[4],a,yy)
      }
    }
    beam(z,x-top-2,y-h-3,2*top+5);
    beam(z,x-bottom-1,y,2*bottom+3);
    for(let i=x-bottom+5;i<x+bottom-3;i+=8){
      r(z,outline,i,y+4,4,3);r(z,chestnut,i+1,y+4,2,2);r(z,amber,i+2,y+4)
    }
    for(let side of [-1,1]){
      const a=x+bottom*side;
      brace(z,a-2*side,y+2,5*side,-5);r(z,gold,a+3*side,y-4)
    }
  }
  function ivy(z,rand,x,y,w,flowers=false){
    const leaves=['#1a2732','#284338','#3d6444','#678945','#a9af55'];
    for(let i=0;i<w;i+=2){
      const n=floor(rand(2,12));
      for(let j=n;j>=0;j--){
        let u=x+i+floor(rand(-2,2)),v=y+j;
        r(z,leaves[0],u-1,v,4,3);r(z,leaves[1+floor(rand(0,2))],u,v,3,2);
        r(z,leaves[2+floor(rand(0,3))],u,v,2)
      }
    }
    if(flowers)for(let i=0;i<w;i+=5){
      let u=x+i,v=y+floor(rand(-1,4));
      r(z,'#972e47',u-1,v,4,3);r(z,'#fa6263',u,v,3);r(z,gold,u+1,v+1)
    }
  }
  function shield(z,x,y,accent){
    for(let [d,col] of [[8,outline],[7,'#9c6752'],[6,gold],[5,accent]]){
      p(z,col,[x-d,y-d,x,y-d-2,x+d,y-d,x+d-1,y+2,x,y+d+3,x-d+1,y+2])
    }
    l(z,cream,x,y-5,x,y+5);gem(z,x,y-1,3,cream);r(z,accent,x,y-1)
  }
  function sign(z,x,y,id){
    // A silhouette on each sign remains legible above the player.
    brace(z,x-13,y-20,id===2?37:33,0);
    for(const side of [-1,1])r(z,outline,x+side*8,y-19,1,9);
    if(id===1){
      // The armory hangs a great blue shield from two brass eyes.
      for(const [d,col] of [[17,outline],[15,copper],[14,gold],[13,'#253957']]){
        p(z,col,[x-d,y-d+4,x,y-d+1,x+d,y-d+4,x+d-2,y+4,x,y+d+4,x-d+2,y+4])
      }
      for(let s of [-1,1])gem(z,x+s*8,y-13,2,gold)
    }else if(id===2){
      for(const [w,col] of [[16,outline],[15,copper],[14,amber],[13,'#1a373b'],[12,'#235042']])oval(z,col,x,y,w);
      for(const a of [-2,2]){r(z,gold,x+a*5,y-6);r(z,amber,x+a*5,y+6)}
    }else{
      r(z,outline,x-15,y-12,31,25);r(z,outline,x-13,y-14,27,29);
      r(z,copper,x-14,y-11,29,23);r(z,copper,x-12,y-13,25,27);
      r(z,amber,x-12,y-13,25);
      r(z,outline,x-13,y-10,27,21);r(z,outline,x-11,y-12,23,25);
      const fill='#69293a';
      r(z,fill,x-12,y-9,25,19);r(z,fill,x-10,y-11,21,23);
      for(const s of [-1,1])for(const a of [-1,1])r(z,gold,x+12*s,y+10*a);
    }
    if(id===0){
      p(z,outline,[x-12,y-5,x+10,y-5,x+10,y,x+5,y+2,x+4,y+4,x+8,y+8,x-6,y+8,x-3,y+2,x-9,y]);
      p(z,'#e9b47e',[x-11,y-4,x+9,y-4,x+9,y-1,x+4,y+1,x+3,y+4,x+7,y+7,x-5,y+7,x-2,y+1,x-8,y-1]);
      r(z,cream,x-11,y-5,21,2);r(z,cream,x-5,y+5,12,2);
      speck(z,x-3,y-8,2,cream);r(z,gold,x+2,y-9)
    }else if(id===1)shield(z,x,y,'#386585');
    else{
      oval(z,outline,x,y+1,8,8);oval(z,'#ff5241',x,y+1,7,7);
      oval(z,'#bc2c3e',x+2,y+3,5,5);oval(z,'#ee433a',x+1,y+1,5,5);
      r(z,cream,x-4,y-3,2,3);l(z,gold,x,y-5,x+1,y-10);
      p(z,'#95d859',[x+1,y-6,x+5,y-10,x+9,y-10,x+6,y-6])
    }
  }
  function furnace(z,rand){
    blocks(z,rand,-60,-107,27,92,brick);
    for(let y of [-111,-103,-91]){beam(z,-62,y,31);r(z,y===-111?amber:copper,-60,y,26)}
    blocks(z,rand,-65,-55,38,53,brick);
    beam(z,-67,-58,42);
    oval(z,outline,-46,-25,16,19);
    oval(z,'#772936',-46,-24,14,17);
    oval(z,'#cb4027',-46,-23,12,14);
    oval(z,'#fd641a',-46,-20,11,11);
    for(let j=0;j<9;j++){
      const a=PI*j/8,x=-46+round(16*cos(a)),y=-23-round(18*sin(a));
      r(z,outline,x-3,y-3,7,7);r(z,'#994637',x-2,y-2,5,5);r(z,copper,x-2,y+1,5);
      r(z,amber,x-1,y+2,3)
    }
    blocks(z,rand,-65,-15,38,12,brick);beam(z,-66,-16,40);
    r(z,amber,-59,-16,26);r(z,gold,-53,-16,14);
    for(let j=0;j<4;j++){
      const y=-4-4*j;
      for(let k=0;k<4-j;k++){
        const x=-77+5*k+2*j;
        r(z,outline,x-4,y-2,7,5);oval(z,copper,x,y,2);r(z,shadow,x-1,y-1,2,2);r(z,amber,x,y-2)
      }
    }
  }
  function goods(z,rand,x,y,id){
    // Slatted bins of produce, dye bottles and scroll cases.
    const colors=[['#bc2a3a','#f54445'],['#466939','#a7bd44'],['#cb662c','#f7a534']];
    for(let j=0;j<2;j++)for(let i=0;i<5-j;i++){
      const u=x+i*4-8+2*j,v=y-8-j*3-floor(rand(0,2));
      oval(z,outline,u,v,3,2);oval(z,colors[id][0],u,v,2);
      r(z,colors[id][1],u-1,v-1,3,2);r(z,cream,u-1,v-1);r(z,'#90bd55',u,v-3)
    }
    r(z,outline,x-11,y-8,23,9);
    for(let j=0;j<2;j++){r(z,oak,x-10,y-7+4*j,21,3);r(z,copper,x-10,y-7+4*j,21)}
    for(let s of [-1,1]){r(z,shadow,x+8*s-1,y-7,3,7);r(z,amber,x+8*s,y-6)}
  }
  function canopy(z){
    for(let i=0;i<9;i++){
      const a=18+i*7,shade=i%2?'#c47d53':'#8b263f',light=i%2?'#ffe1a0':'#e7493b';
      r(z,outline,a-1,-54,9,16);
      oval(z,outline,a+3,-38,4);
      r(z,light,a,-53,7,14);oval(z,shade,a+3,-39,3);
      r(z,shade,a,-52,1,12);r(z,shade,a,-42,7);
      r(z,i%2?cream:'#ff9862',a+2,-52,2,10);
      r(z,i%2?gold:'#e45236',a+1,-39,5,2)
    }
    beam(z,16,-57,67)
  }
  function smithRoof(z,rand){
    // A long leeward roof with a ridge ventilator. Ember light escapes
    // between the slats and through the bolted collar of the flue.
    roof(z,rand,4,-58,64,36,27,roofs[0]);
    r(z,outline,-21,-98,53,22);
    for(let x=-19;x<30;x+=6){
      r(z,'#a33f30',x,-95,4,15);r(z,amber,x,-93,3,11);r(z,gold,x,-88,3,5)
    }
    for(const y of [-91,-86,-81]){
      r(z,outline,-20,y,51,3);r(z,oak,-20,y,51)
    }
    roof(z,rand,5,-97,31,19,10,roofs[0]);
    for(const x of [-19,29])timber(z,x,-97,19);
    beam(z,-26,-79,63);brace(z,-22,-77,10,16);brace(z,29,-77,-10,16);
    for(let x=-4;x<=8;x+=6){r(z,outline,x,-75,3,12);r(z,'#b14c35',x,-74,2,8)}
    // Bolted iron straps around the chimney.
    furnace(z,rand);
    blocks(z,rand,-58,-124,23,20,brick);
    r(z,outline,-59,-122,25,8);
    for(let x=-57;x<=-37;x+=4){r(z,'#ef512d',x,-121,2,6);r(z,gold,x,-117,2,2)}
    for(const y of [-126,-115,-88,-68]){
      r(z,outline,-63,y,33,6);r(z,'#564054',-62,y+1,31,3);r(z,'#997074',-62,y+1,31);
      for(let x=-60;x<-32;x+=7)r(z,copper,x,y+2,2)
    }
    r(z,amber,-61,-126,27);r(z,gold,-53,-126,15)
  }
  function battlements(z,rand){
    // The two conical turrets frame a crenellated parapet and high
    // hanging silk standard. Narrow lancets sit in recessed stonework.
    blocks(z,rand,-43,-97,87,90);
    for(let x=-35;x<=35;x+=35){
      if(x===0)continue;
      r(z,outline,x-4,-86,9,20);
      r(z,'#d78d56',x-1,-83,3,14);r(z,cream,x,-82,1,12)
    }
    for(const y of [-92,-86]){
      r(z,outline,-42,y,85,5);r(z,'#6b5167',-42,y,85,3);r(z,'#9f7b81',-42,y,85)
    }
    for(let x=-32;x<=32;x+=16){
      blocks(z,rand,x-5,-104,11,9);r(z,outline,x-6,-105,13,3);r(z,'#c58c80',x-5,-105,11)
    }
    for(const s of [-1,1]){
      const x=s*46;
      blocks(z,rand,x-15,-88,31,86);
      for(const y of [-81,-43,-14]){
        r(z,outline,x-16,y,33,5);r(z,'#674f65',x-15,y+1,31,2);r(z,'#b08283',x-15,y+1,31)
      }
      for(const d of [-1,1]){
        const a=x+5*d;
        p(z,outline,[a-4,-49,a-4,-67,a,-73,a+4,-67,a+4,-49]);
        p(z,'#fc932f',[a-2,-51,a-2,-66,a,-69,a+2,-66,a+2,-51]);
        r(z,cream,a-1,-66,3,13);r(z,oak,a-2,-60,5)
      }
      beam(z,x-11,-50,23);
      roof(z,rand,x,-88,20,1,43,roofs[1]);gem(z,x,-135,3,gold);
      for(let j=0;j<3;j++){
        const y=-114+8*j;
        l(z,'#94bed4',x-6-j*3,y,x+7+j*3,y);
        gem(z,x,y,2,cream)
      }
    }
    p(z,outline,[-20,-88,20,-88,20,-62,0,-46,-20,-62]);
    p(z,'#245582',[-18,-87,18,-87,18,-63,0,-49,-18,-63]);
    for(const s of [-1,1]){
      r(z,'#39799c',s*10-3,-86,7,21);r(z,gold,s*16,-86,1,23);
      l(z,amber,s*16,-63,0,-51);r(z,'#153854',s*11,-86,2,19)
    }
    beam(z,-24,-91,49);
    for(let x=-20;x<=20;x+=10)r(z,gold,x,-90,2,4);
    shield(z,0,-72,'#29527e');
    for(let i=-1;i<=1;i++)gem(z,5*i,-61-abs(i)*3,1,cream)
  }
  function cottage(z,rand){
    // A sweep of golden straw, a curved glass dormer and an old mossy
    // ridge. The bundled reed tips hang unevenly past the drip course.
    beam(z,-63,-79,129);
    const straw=['#5c2e32','#8b4331','#b96135','#d98a3e','#f2ad50','#f8cf76'];
    p(z,outline,[-67,-76,-52,-104,-22,-114,29,-114,54,-102,67,-76]);
    for(let j=0;j<4;j++){
      const w=36+j*6;
      for(let x=-w;x<=w;x++){
        const y=-111+j*8+round(3*sin(x*.07+j*.4)+6*(x/w)**4);
        const dx=round(x/w*10),dy=floor(rand(10,15));
        const k=floor(rand(1,4));
        l(z,straw[0],x,y,x+dx,y+dy+2,2);
        l(z,straw[k],x,y,x+dx,y+dy,2);
        l(z,straw[k+1],x+dx*.32,y+4,x+dx*.8,y+dy-1,2);
        if(rand()<.45)r(z,straw[5],x+dx,y+dy)
      }
    }
    ivy(z,rand,-38,-109,70,true);
    oval(z,outline,-6,-91,22,23);oval(z,'#ab6548',-6,-91,20,21);
    r(z,outline,-28,-90,45,18);r(z,'#c98356',-26,-93,41,20);
    for(let s of [-1,1])timber(z,-6+s*18,-94,22);
    for(let i=-23;i<=23;i++){
      const y=-97-round(Math.sqrt(23*23-i*i)*.91);
      r(z,outline,-7+i,y,3,7);r(z,'#306351',-6+i,y+1,2,4);
      r(z,'#7ca350',-6+i,y+1,2);r(z,'#c5cf6d',-6+i,y+1)
    }
    for(let i=0;i<4;i++)oval(z,[outline,'#915239',amber,cream][i],-6,-91,14-2*i);
    for(let i=0;i<4;i++){
      const a=i*PI/4,dx=10*cos(a),dy=10*sin(a);
      l(z,chestnut,-6-dx,-91-dy,-6+dx,-91+dy)
    }
    gem(z,-6,-91,3,gold);
    beam(z,-31,-74,51);
    ivy(z,rand,-35,-74,27,true);ivy(z,rand,8,-73,22,true);
    // Scalloped flower box and a fan of old walnut beams.
    for(let s of [-1,1]){
      brace(z,-3,-52,14*s,-16);
      for(let i=0;i<3;i++)r(z,amber,-4+s*(6+i*3),-57-i*3,2)
    }
    gem(z,-3,-59,3,'#83b064');
    for(const x of [-57,45]){
      ivy(z,rand,x,-77,13,true);
      for(let i=0;i<4;i++)ivy(z,rand,x+floor(rand(0,8)),-68+i*4,3)
    }
  }
  function storefront(z,rand,id){
    // Walls and staggered footings behind the door.
    r(z,outline,-55,-68,112,67);
    for(let j=0;j<14;j++){
      const y=-65+j*4;
      r(z,j%2?oak:shadow,-54,y,110,3);
      for(let i=0;i<10;i++)r(z,rand()<.45?chestnut:shadow,rand(-52,47),y+rand(0,2),rand(2,7))
    }
    blocks(z,rand,-58,-10,118,10);
    for(let x of [-54,-20,20,54])timber(z,x,-61,54);
    if(!id){
      // The smithy. Its broad chimney breaks the squat red roofline.
      smithRoof(z,rand);sign(z,-77,-49,id);
      windowPane(z,31,-45,14,14);
      timber(z,64,-48,47);brace(z,64,-38,-10,-11);
      beam(z,19,-52,51);roof(z,rand,43,-51,29,19,10,roofs[0]);
      // Dark steel tongs, chains and bright ingots on the smith's table.
      for(let u of [25,56]){
        l(z,outline,u,-47,u,-34);
        for(let j=0;j<4;j++)r(z,'#b07865',u,-46+j*3);
        l(z,coal,u-1,-36,u+2,-28,2);l(z,coal,u+2,-36,u-1,-28,2)
      }
      for(let i=0;i<3;i++){
        r(z,outline,51+i*2,-6-4*i,17-i*4,5);
        r(z,'#798297',52+i*2,-5-4*i,15-i*4,3);r(z,'#ddd2b7',52+i*2,-5-4*i,13-i*4)
      }
      ivy(z,rand,13,-55,11);
    }else if(id===1){
      // A heraldic blue hall with two pointed corner towers.
      battlements(z,rand);
      sign(z,-75,-44,id);
      ivy(z,rand,-57,-63,11);ivy(z,rand,27,-74,10);
      for(let j=0;j<3;j++){
        const u=-66+j*10;
        r(z,outline,u-3,-22,6,20);r(z,oak,u-1,-21,2,19);
        shield(z,u,-15+(j%2)*3,['#8d3541','#375885','#497151'][j])
      }
      beam(z,-74,-6,36)
    }else{
      // Plaster, walnut braces and a thatched herb garden for the grocer.
      r(z,'#b5775b',-50,-77,102,27);
      for(const s of [-1,1]){
        for(let x of [18,42])timber(z,x*s,-80,33);
        brace(z,18*s,-50,23*s,-22);
        windowPane(z,30*s-6,-69,12,11)
      }
      cottage(z,rand);
      beam(z,-55,-51,113);
      ivy(z,rand,-51,-72,24,true);ivy(z,rand,6,-65,17,true);
      windowPane(z,-45,-38,19,16);
      ivy(z,rand,-48,-20,22,true);
      timber(z,76,-48,45);
      r(z,coal,21,-42,53,35);
      for(let u=23;u<72;u+=6){
        const hue=rand()<.6?'#55978d':'#9f4778';
        r(z,hue,u,-34,3,5);r(z,copper,u+1,-36,1,3);r(z,gold,u,-34)
      }
      beam(z,21,-29,52);
      z.save();z.translate(0,-5);canopy(z);z.restore();
      sign(z,-73,-47,id);
      goods(z,rand,-68,-3,2);goods(z,rand,66,-3,1)
    }
    [workshopGate,hallGate,gardenDoor][id](z);
    for(let s of [-1,1]){
      const u=s*18;r(z,outline,u,-47,1,12);lantern(z,u,-32)
    }
    // Tiny clusters at the foundations break up the hard corners.
    for(let x of [-85,-25,23,77]){
      for(let j=0;j<8;j++){
        const u=x+floor(rand(-5,6)),v=floor(rand(-8,-2));
        l(z,'#384b3a',x,-1,u,v,2);r(z,'#85964b',u,v,2);
        if(j%3===1){r(z,id?'#e45556':'#ffae45',u-1,v-1,3,2);r(z,cream,u,v-1)}
      }
    }
  }
  // The derelict sites share their footing and palette with their finished
  // buildings. Keep missing walls transparent so the sky shows through.
  const ash=['#372637','#50313b','#703d3e','#9c5142','#cb7650'];
  const slate=['#2d253a','#413349','#51455c','#746075','#9e8590'];
  function scree(z,rand,x,y,w,h,colors){
    oval(z,outline,x,y-1,w,2);
    for(let j=h;j>=2;j-=4){
      const span=round(w*(1-.68*j/h));
      for(let k=-span;k<span;){
        const a=x+k,b=y-j+floor(rand(-2,1)),u=floor(rand(4,11)),v=floor(rand(3,7));
        const s=floor(rand(0,3));
        p(z,outline,[a-1,b+2,a+1,b-v+2,a+u-1,b-v,a+u+1,b,a+u-2,b+2]);
        p(z,colors[s],[a,b+1,a+2,b-v+3,a+u-2,b-v+1,a+u,b+1]);
        l(z,colors[s+2],a+2,b-v+3,a+u-2,b-v+1);r(z,colors[s+1],a+u-2,b-v+2,2,v-2);
        k+=u
      }
    }
  }
  function shards(z,rand,x,y,w,dip,colors){
    // A section of slipped, overlapping tile courses on a broken rafter.
    brace(z,x,y,w,dip);
    for(let j=3;j>=0;j--){
      const cut=round(rand(.48,.92)*w)-j*3;
      for(let i=j%2*3;i<cut;i+=7){
        const a=x+i,b=y+round(i*dip/w)-4*j;
        const d=round(6*dip/w),s=floor(rand(1,3));
        p(z,outline,[a,b,a,b-7,a+8,b+d-7,a+8,b+d+1]);
        for(let v=0;v<5;v++)l(z,colors[v===4?3:s],a+1,b-6+v,a+6,b+d-6+v);
        if(rand()<.35)r(z,colors[4],a+4,b+d-3,2)
      }
    }
  }
  function fractures(z,x,y,dir){
    for(const [dx,dy] of [[-4,6],[6,7],[-3,3],[2,7]]){
      const u=x+dx*dir,v=y+dy;
      l(z,'#97666a',x+1,y,u+1,v);l(z,outline,x,y,u,v);
      x=u;y=v
    }
  }
  function brokenForge(z,rand){
    // An open, soot-blackened hearth under the surviving half of the flue.
    blocks(z,rand,-56,-79,24,56,ash);
    blocks(z,rand,-55,-92,13,14,ash);
    blocks(z,rand,-43,-84,7,7,ash);
    r(z,outline,-53,-95,8,4);r(z,'#b16e59',-53,-95,8);
    for(const y of [-69,-55]){
      r(z,outline,-58,y,29,5);r(z,'#644653',-57,y+1,27,3);
      for(let x=-55;x<-30;x+=6)r(z,copper,x,y+1,2)
    }
    fractures(z,-40,-78,1);
    blocks(z,rand,-63,-46,38,42,ash);beam(z,-65,-48,42);
    oval(z,outline,-44,-19,16,19);oval(z,'#180f20',-44,-17,12,15);
    for(let i=0;i<9;i++){
      const a=PI*i/8,x=-44+round(16*cos(a)),y=-18-round(17*sin(a));
      r(z,outline,x-3,y-3,7,7);r(z,'#773b3c',x-2,y-2,5,5);r(z,'#af6450',x-2,y-1,5)
    }
    l(z,outline,-44,-39,-45,-33,2);
    // The ridge has fallen into the workbay. The iron chain hangs free.
    timber(z,56,-48,45);brace(z,55,-38,-27,-17);
    brace(z,60,-47,-11,-12);brace(z,-27,-62,45,52);
    shards(z,rand,-30,-48,66,34,roofs[0]);
    l(z,outline,-34,-74,3,-60,4);l(z,oak,-34,-74,3,-60,2);
    l(z,'#c07b59',-32,-74,2,-61);r(z,outline,1,-63,4,4);
    ivy(z,rand,-56,-73,12);ivy(z,rand,-33,-51,9);
    scree(z,rand,-49,-2,30,7,ash);
    scree(z,rand,7,-2,35,13,ash);scree(z,rand,55,-2,26,8,ash);
    brace(z,-18,-6,44,-10);brace(z,18,-22,48,17);
    // The smith's abandoned anvil sits on a split stump.
    oval(z,outline,36,-8,12,5);r(z,outline,24,-18,24,16);
    for(let i=26;i<47;i+=4){
      r(z,shadow,i,-17,3,14);r(z,oak,i,-17,1,floor(rand(5,14)))
    }
    beam(z,23,-19,26);
    p(z,outline,[15,-34,49,-34,49,-26,42,-24,48,-18,24,-18,30,-25,21,-26]);
    p(z,'#76596a',[18,-33,48,-33,48,-28,39,-25,45,-20,28,-20,33,-26,22,-28]);
    p(z,'#3d354c',[21,-31,45,-31,39,-27,37,-24,31,-21,33,-26,24,-28]);
    r(z,'#9b8793',17,-34,31,2);r(z,'#efd2ad',18,-34,14);
    r(z,copper,27,-21,18);r(z,shadow,42,-33,2,3)
  }
  function brokenHall(z,rand){
    // The left tower is sheared off, exposing a rib of the vaulted hall.
    blocks(z,rand,-56,-33,25,29,slate);blocks(z,rand,-47,-44,15,12,slate);
    blocks(z,rand,-35,-59,12,52,slate);
    blocks(z,rand,29,-77,32,74,slate);
    for(const [x,y,w] of [[33,-84,17],[48,-90,12],[54,-97,7],[48,-101,8]]){
      blocks(z,rand,x,y,w,12,slate)
    }
    for(const y of [-72,-33,-11]){
      r(z,outline,27,y,36,5);r(z,dusk,28,y+1,34,3);r(z,'#a58887',28,y+1,34)
    }
    for(const x of [39,50]){
      p(z,outline,[x-4,-43,x-4,-58,x,-65,x+4,-58,x+4,-43]);
      r(z,'#374362',x-2,-56,4,12);r(z,'#59849a',x,-55,2,7);
      l(z,outline,x-2,-53,x+2,-47,2)
    }
    beam(z,33,-43,24);fractures(z,34,-78,-1);fractures(z,53,-35,1);
    for(const s of [-1,1]){
      const at=(radius,a)=>[round(s*radius*cos(a)),-32-round(radius*sin(a))];
      for(let j=0;j<(s===1?5:3);j++){
        const a=j*.24,b=a+.24;
        p(z,outline,[...at(17,a),...at(31,a),...at(31,b),...at(17,b)]);
        p(z,j%2?'#5e4d67':'#75607a',[...at(19,a),...at(30,a),...at(30,b),...at(19,b)]);
        l(z,'#ad8785',...at(29,a),...at(29,b));
        l(z,'#413349',...at(19,a),...at(19,b),2);
        l(z,outline,...at(18,b),...at(31,b))
      }
      blocks(z,rand,24*s-6,-31,13,27,slate);beam(z,24*s-8,-33,17)
    }
    ivy(z,rand,-33,-47,8);ivy(z,rand,21,-51,10);
    gem(z,25,-30,3,'#5a8593');gem(z,-24,-30,3,'#5a8593');
    // A fallen spire, with its pointed finial almost buried.
    p(z,outline,[-76,-8,-37,-31,-35,-6]);
    for(let j=1;j<=5;j++){
      const x=-77+j*7;
      l(z,roofs[1][2],x,-8-j*4,x,-9,5);
      l(z,roofs[1][3],x,-8-j*4,x+2,-10);
      l(z,roofs[1][4],x,-8-j*4,x+3,-10-j*4)
    }
    gem(z,-75,-11,3,'#d49e62');scree(z,rand,-36,-1,34,14,slate);
    scree(z,rand,22,-2,45,8,slate);scree(z,rand,60,-2,20,11,slate);
    ivy(z,rand,44,-76,17);ivy(z,rand,-45,-34,11);
    shield(z,-23,-15,'#2f5170');l(z,outline,-24,-24,-20,-17,2);l(z,outline,-20,-17,-24,-9);
    scree(z,rand,-19,-2,18,4,slate);
    // Upper end of the torn standard anchored to a snapped shaft.
    brace(z,33,-88,9,11);
    l(z,outline,14,-87,51,-95,4);l(z,oak,15,-86,51,-94,2);
    l(z,'#bf855b',15,-87,51,-95);gem(z,14,-85,2,'#7c929f');
    r(z,outline,49,-96,4,7);r(z,'#928195',50,-95,2,5);r(z,cream,50,-94)
  }
  function brokenMarket(z,rand){
    // The apple tree has grown through the roof of the abandoned store.
    for(const [x,y,u,v,size] of [[-45,-8,-37,-46,10],[-37,-46,-45,-70,7],
      [-40,-52,-18,-72,5],[-45,-68,-68,-80,4],[-44,-67,-35,-92,4]]){
      l(z,outline,x-2,y,u-2,v,size);l(z,'#543043',x-1,y,u-1,v+1,size-2);
      l(z,'#a75648',x+size-3,y,u+size-3,v+3)
    }
    for(const [x,y,w] of [[-60,-78,18],[-37,-94,23],[-17,-74,19],[-51,-67,19]]){
      for(let j=0;j<57;j++){
        const u=x+floor(rand(-w,w)),v=y+round(rand(-9,8)+((x-u)/w)**2*6);
        const shade=floor(rand(0,3));
        oval(z,['#1b2935','#20353a','#26514a'][shade],u,v,6,4);
        r(z,['#305149','#44694b','#65884b'][shade],u-3,v-3,7,2);
        r(z,shade===2?'#b0b956':'#7ca564',u,v-4,3);
        if(rand()<.14){oval(z,'#722137',u,v+3,2);r(z,'#fa6c56',u-1,v+1,3,2);r(z,cream,u,v+1)}
      }
    }
    // Empty, exposed gables. One broken wheel of the dormer remains.
    for(const [x,y,h] of [[-53,-55,53],[-17,-47,45],[38,-48,45],[69,-31,28]])timber(z,x,y,h);
    brace(z,-58,-47,39,-28);brace(z,-19,-75,33,24);
    brace(z,6,-62,42,22);brace(z,-30,-59,-19,25);
    beam(z,-56,-51,79);beam(z,30,-42,23);
    for(let j=0;j<5;j++){
      const x=-49+j*5,y=-32+floor(rand(-4,4));
      r(z,outline,x,y,6,-y);r(z,j%2?'#235042':'#31624f',x+1,y+1,4,-y-2);
      r(z,'#659465',x+1,y+2,1,15)
    }
    brace(z,-50,-19,29,-7);brace(z,-44,-31,15,15);
    oval(z,outline,-9,-42,15);oval(z,oak,-9,-42,13);oval(z,'#283041',-9,-42,11);
    for(let i=0;i<6;i++){
      const a=i*PI/4;
      l(z,'#a6714e',-9,-42,-9+cos(a)*11,-42+sin(a)*11)
    }
    gem(z,-9,-42,2,'#86a565');ivy(z,rand,-29,-54,14,true);ivy(z,rand,3,-51,12);
    for(let i=0;i<50;i++){
      const x=-26+floor(rand(0,34)),y=-70+round((x+21)*.65);
      const dx=round(rand(3,9)),dy=round(rand(5,13));
      l(z,'#572e3c',x,y,x+dx,y+dy+2,2);l(z,'#af7141',x,y,x+dx,y+dy);
      r(z,'#dfaa5c',x+dx,y+dy)
    }
    // Bent market cart, one low axle and a few broken crate sides.
    brace(z,25,-8,44,-18);brace(z,29,-3,42,-16);
    for(let j=0;j<2;j++){
      const x=20+18*j;
      l(z,outline,x,-19-j*8,x+6,-8-j*8,4);l(z,chestnut,x,-18-j*8,x+6,-8-j*8,2)
    }
    oval(z,outline,54,-13,13);oval(z,chestnut,54,-13,11);oval(z,coal,54,-13,9);
    for(let i=0;i<4;i++)l(z,copper,54+cos(i*.785)*10,-13+sin(i*.785)*10,54-cos(i*.785)*10,-13-sin(i*.785)*10);
    gem(z,54,-13,3,shadow);
    scree(z,rand,-41,-2,32,11,slate);scree(z,rand,-5,-2,35,5,ash);
    for(let x of [-73,-53,-26,6,58])ivy(z,rand,x,-11,16,true);
    for(let x of [-40,-24,-10,21]){
      oval(z,shadow,x,-6,4);oval(z,'#9d3546',x,-6,3);r(z,'#ef6351',x-1,-8,3,2);
      l(z,'#8eb151',x,-9,x+3,-11,2)
    }
  }
  function ruin(z,rand,id){
    const stones=id===1?slate:ash;
    blocks(z,rand,-58,-8,118,8,stones);
    [brokenForge,brokenHall,brokenMarket][id](z,rand);
    for(let j=0;j<56;j++){
      const x=floor(rand(-83,84)),v=floor(rand(-6,-1));
      l(z,'#24233a',x,-1,x+1,v,2);r(z,j%4?'#45715a':'#93884e',x+1,v,2);
      if(j%6===0)r(z,['#cf7852','#879dc3','#e5866f'][id],x,v-1,2)
    }
  }
  function remnant(z,id,t,cold=false){
    if(id===0){
      // A slow iron pendulum and a few embers under the ash.
      let x=1;
      for(let j=0;j<8;j++){
        x=1+round(j*.44*sin(t*1.3-j*.05));
        r(z,outline,x-1,-60+j*3,3,5);r(z,'#927685',x,-59+j*3,1,2)
      }
      oval(z,outline,x,-34,4);oval(z,'#736077',x,-34,3);oval(z,outline,x,-34,2);
      if(cold)return;
      for(let i=0;i<6;i++)r(z,i%2?'#ca4e37':'#ec874b',-53+i*3,-13+round(1.4*sin(i*3)),2);
      glow(z,-45,-14,20,'#f55225',.38+.12*cos(t*2.6),10)
    }else if(id===1){
      // Faded swallowtail with a missing stripe, lifting in the same
      // westward wind as the pennants of the restored hall.
      for(let y=0;y<32;y++){
        const a=round(16-y*.16+sin(t*2.4-y*.21)*y*.08),b=-84+y;
        for(let j=0;j<14;j++){
          if(y>22+abs(j-7)*1.4-(j*7%5)||j===9&&y>14)continue;
          const edge=j===0||j===13;
          r(z,edge?'#ae7c56':j===2||j===11?'#5888a7':j<6?'#244369':'#2e5478',a+j,b-floor(j*.19))
        }
        if(abs(y-11)<6)r(z,'#92b4be',a+6,y-86,2)
      }
    }else{
      for(let i=0;i<5;i++){
        const f=(i*.39+t*.16)%1,x=-20-i*9-23*f+6*sin(f*8+i),y=-74+65*f;
        r(z,i%2?'#ffad76':'#c1b962',x,y,2,1+round(.56+.5*cos(t*4+i)))
      }
      // Torn striped awning.
      for(let i=0;i<30;i++){
        const x=40+i,y=-43+round(.33*i+2*sin(i*.1));
        const len=round(9+4*sin(i*.5)+1.4*sin(i*2));
        const lean=round(1+sin(t*2.4+i*.16));
        const col=floor(i/6)%2?'#bd9667':'#9c3944';
        l(z,col,x,y,x-lean,y+len);r(z,amber,x,y);
        if(i%6===0)r(z,'#70283e',x-1,y+1,1,len)
      }
    }
  }
  function merchant(z,id,t){
    // The stall keepers work just behind the edge of the path.
    const x=[39,43,44][id],base=-2,bob=round(sin(t*2.4+id)*.64);
    const y=base-30+bob,skin=['#da8052','#ffba85','#e99767'][id];
    const dye=['#aa462b','#475a86','#368270'][id],hi=['#f28d3f','#89a8c4','#a2c46e'][id];
    const hair=['#773734','#764f46','#7b302f'][id];
    for(let s of [-1,1]){
      r(z,outline,x+s*4-2,-14,5,13);r(z,shadow,x+s*4-1,-10,3,7);
      r(z,outline,x+s*4-4,-5,7,4);r(z,copper,x+s*4-3,-4,4)
    }
    r(z,outline,x-8,y+6,17,16);r(z,dye,x-7,y+6,15,14);
    r(z,hi,x-7,y+8,2,9);r(z,hi,x+5,y+9,2,7);r(z,coal,x-7,y+16,15,3);r(z,gold,x-4,y+16,3,2);
    r(z,outline,x-7,y-6,14,15);r(z,outline,x-8,y-3,16,9);
    r(z,hair,x-6,y-5,13,11);r(z,skin,x-7,y-2,11,8);
    r(z,cream,x-7,y,2,4);r(z,skin,x-8,y+3,3,2);r(z,skin,x+4,y+2,2,3);
    for(let i of [-6,-2]){
      r(z,coal,x+i,y+1,1,(t+id)%3.9<.14?1:3);
      if(id!==2)r(z,hair,x+i-1,y-1,3)
    }
    r(z,id===1?'#e28d66':'#b76046',x,y+4,2);
    r(z,cream,x+5,y+3);
    if(!id){
      // Red scarf and a broad copper beard.
      r(z,'#842d33',x-7,y-6,15,4);r(z,'#e34937',x-7,y-5,14,2);r(z,gold,x+4,y-5,2,2);
      r(z,hair,x-7,y+5,12,5);r(z,hair,x-6,y+9,9,3);
      for(let i=0;i<4;i++)r(z,copper,x-6+i*2,y+6+i%2,1,5-i%3);
      r(z,skin,x-5,y+5,4);r(z,cream,x-4,y+5,2);
      r(z,shadow,x-4,y+12,10,5);r(z,oak,x-4,y+12,9,3);
      r(z,'#552338',x+3,y+7,2,9);r(z,amber,x+3,y+11,2,2);
      r(z,outline,x+6,y+10,5,9);r(z,copper,x+7,y+10,3,7);r(z,skin,x+7,y+16,3,3);
      // A raised work mallet comes down on the counter at a steady cadence.
      const phase=t*.78%1,hit=smooth(.54,.66,phase),swing=(1-hit)*smooth(.12,.49,phase);
      const hand=x-8-round(swing*3),handY=y+16-round(10*swing);
      l(z,outline,x-6,y+11,hand,handY,4);l(z,dye,x-5,y+12,hand,handY,2);
      const tx=hand-6+round(4*swing),ty=handY-1-round(7*swing);
      l(z,outline,hand,handY,tx,ty,3);l(z,copper,hand+1,handY+1,tx+1,ty+1);
      r(z,skin,hand,handY,3,3);
      r(z,outline,tx-3,ty-3,8,6);r(z,'#8c8290',tx-2,ty-2,6,4);r(z,cream,tx-2,ty-2,6);
      r(z,outline,20,-13,18,4);r(z,'#837889',21,-12,16,2);
      r(z,coal,24,-10,9,8);r(z,'#796275',25,-10,3,6);r(z,amber,23,-14,8);
      const a=phase-.65;
      if(a>=0&&a<.24)for(let i=0;i<7;i++){
        r(z,i%2?gold:cream,27+(i-3)*a*19,-14-a*(94+i*9)+a*a*350)
      }
    }else if(id===1){
      // The armorer wears a plumed cap above plated shoulders.
      r(z,outline,x-8,y-6,16,6);r(z,'#53739c',x-7,y-5,14,4);
      r(z,'#adcee0',x-5,y-6,8,2);r(z,amber,x-9,y-2,17,2);gem(z,x-2,y-3,2,gold);
      p(z,'#da3940',[x-1,y-7,x+2,y-11,x+8,y-10,x+12,y-6+round(sin(t*2.42)),x+4,y-7]);
      r(z,'#ff8252',x+1,y-10,5);
      r(z,shadow,x-4,y+6,3);r(z,'#adcee0',x-7,y+9,15,2);
      gem(z,x-1,y+12,3,mint);
      r(z,outline,x-9,y+9,5,10);r(z,'#647894',x-9,y+10,4,6);r(z,cream,x-9,y+10,4);
      r(z,skin,x-8,y+16,3,3);
      shield(z,61,-12,'#831f3f');
      const polish=t%5.6,reach=smooth(0,.34,polish)*(1-smooth(1.85,2.22,polish));
      const u=x+7+round((7+3*cos(polish*7))*reach),v=y+16+round((4+3*sin(polish*7))*reach);
      l(z,outline,x+6,y+10,u,v,4);l(z,'#547fa2',x+7,y+11,u+1,v,2);
      r(z,cream,x+6,y+10,4);r(z,skin,u,v,3,3);r(z,cream,u+2,v,4,4);r(z,'#bc9983',u+1,v+3,4,2);
      if(polish>2.1&&polish<2.75){
        const scale=2*sin((polish-2.1)*PI/.65);
        speck(z,62,-15,scale,cream);glow(z,62,-15,9,'#ffd989',scale*.37)
      }
    }else{
      // Apron and bright kerchief.
      oval(z,outline,x+5,y-5,4);oval(z,'#b95137',x+5,y-5,3);
      r(z,hair,x-7,y-4,11,3);r(z,'#b95241',x-5,y-4,8,2);
      r(z,'#ba3450',x-6,y-6,11,2);r(z,gold,x-5,y-6,3);
      r(z,skin,x+2,y+2,2,2);r(z,'#a24132',x-4,y+5,3);
      r(z,cream,x-4,y+10,8,10);r(z,amber,x-2,y+12,4,3);
      for(let s of [-1,1])r(z,skin,x+s*6-1,y+14,3,4);
      // An apple passes from her palm to the air and back again.
      const toss=t%4.8,arc=clamp((toss-.2)/.72),rise=round(15*4*arc*(1-arc));
      const palmY=y+13-round(3*Math.max(0,1-abs(toss-.2)*5))-round(3*Math.max(0,1-abs(toss-.92)*5));
      l(z,dye,x-6,y+10,x-11,palmY,3);r(z,skin,x-13,palmY,5,3);
      const apple=rise?y+7-rise:palmY-3;
      oval(z,outline,x-11,apple,4);oval(z,'#dd2d40',x-11,apple,3);
      r(z,cream,x-13,apple-1,2);r(z,'#a2cc5a',x-11,apple-4,3);
      stamp(z,5,40,0,50,26,(q,rand)=>{
        beam(q,-19,-14,39);r(q,oak,-18,-10,37,8);
        goods(q,rand,-9,-2,0);goods(q,rand,10,-2,2)
      })
    }
  }
  const dusk='#48344e',plane='#65445a',edge='#af6e68',lit='#e49a75',
    plaster='#975f66',deep='#392d45',glass='#ffc772';
  function sash(z,x,y,w=8,h=12){
    r(z,deep,x-2,y-2,w+4,h+5);r(z,'#e48157',x,y,w,h);
    r(z,glass,x+1,y+1,w-2,h-3);r(z,plane,x+floor(w/2),y,1,h);
    r(z,plane,x,y+4,w);r(z,edge,x-3,y+h+1,w+6)
  }
  function mill(z){
    // Tapered plaster mill with a slatted lookout around the sail shaft.
    p(z,deep,[-32,0,-19,-86,18,-86,33,0]);
    p(z,plaster,[-29,0,-17,-84,15,-84,30,0]);
    p(z,plane,[-28,0,-17,-84,-3,-84,-9,0]);
    p(z,'#c68572',[11,-83,15,-83,28,-2,21,-2]);
    for(let s of [-1,1])l(z,dusk,s*13,-84,s*23,0,2);
    for(const y of [-72,-28]){
      const w=y===-72?20:27;
      r(z,deep,-w,y,w*2,4);r(z,lit,-w,y,w*2)
    }
    sash(z,-4,-67);sash(z,-5,-44,10,12);
    oval(z,deep,0,-16,9,10);r(z,deep,-9,-16,19,16);
    for(let i=-6;i<=6;i+=3)r(z,plane,i,-21,2,19);
    r(z,edge,-6,-10,13);r(z,edge,-6,-16,13);r(z,glass,3,-13,2);
    r(z,deep,-34,-51,69,4);r(z,lit,-34,-51,68);
    for(let x=-32;x<=32;x+=4)r(z,dusk,x,-58,2,7);
    r(z,dusk,-33,-60,67,2);r(z,lit,-33,-60,66);
    for(let s of [-1,1])l(z,dusk,31*s,-49,s*24,-38,2);
    p(z,deep,[-27,-82,-4,-113,5,-113,27,-82]);
    p(z,plane,[-23,-85,-4,-111,4,-111,23,-85]);
    l(z,lit,5,-112,26,-83);r(z,edge,-25,-84,51);
    for(let y=-105;y<-87;y+=5)r(z,dusk,-y-112,y,2*(y+112))
  }
  function sails(z,x,t){
    const cy=-88;
    for(let i=0;i<4;i++){
      const a=t*.39+i*PI*.5,dx=cos(a),dy=sin(a);
      const at=(r,h)=>[x+r*dx-h*dy,cy+r*dy+h*dx];
      p(z,dusk,[...at(9,-1),...at(47,-1),...at(47,10),...at(9,5)]);
      p(z,'#d19078',[...at(10,0),...at(46,0),...at(46,8),...at(10,4)]);
      l(z,'#e9ad85',...at(10,3),...at(46,6));
      for(let i=12;i<47;i+=7)l(z,plane,...at(i,0),...at(i,3+i*.14));
      l(z,deep,x,cy,...at(49,0),2);l(z,edge,x,cy,...at(48,0))
    }
    oval(z,deep,x,cy,6);oval(z,edge,x,cy,4);oval(z,deep,x,cy,2)
  }
  function inn(z){
    // Timbered inn with an offset chimney and projecting upper story.
    r(z,deep,-30,-77,60,78);r(z,plane,-28,-66,56,65);
    for(let x of [-21,5])sash(z,x,-41,15);
    r(z,deep,-28,-111,9,56);r(z,plane,-26,-109,6,41);
    r(z,deep,-30,-113,13,4);r(z,edge,-30,-113,13);
    r(z,deep,-36,-79,73,29);r(z,plaster,-34,-78,69,22);
    for(const s of [-1,1]){
      l(z,dusk,8*s,-77,27*s,-57,3);
      for(const x of [7,30])r(z,dusk,x*s-1,-78,3,24);
      sash(z,20*s-5,-73,10,13)
    }
    sash(z,-4,-72,8,14);
    p(z,deep,[-43,-74,-10,-111,17,-111,42,-74]);
    p(z,'#854753',[-39,-78,-10,-110,16,-110,38,-78]);
    for(let i=0;i<5;i++)r(z,plane,-12-i*5,-107+6*i,30+i*9,2);
    l(z,lit,17,-110,42,-75);r(z,edge,-41,-76,83);
    p(z,dusk,[-23,-77,0,-125,23,-77]);
    p(z,plaster,[-18,-77,0,-116,18,-77]);
    l(z,lit,0,-125,23,-77);l(z,edge,0,-125,-22,-79);
    sash(z,-4,-100,9,16);r(z,dusk,-13,-84,27,2);
    for(let s of [-1,1])l(z,dusk,4*s,-101,13*s,-83,2);
    for(let x=-35;x<=35;x+=5)r(z,dusk,x,-61,2,12);
    r(z,dusk,-36,-62,73,2);r(z,edge,-36,-62,73);
    for(let s of [-1,1])l(z,dusk,s*35,-51,s*28,-43,2)
  }
  function clockhouse(z){
    r(z,deep,-18,-115,37,115);r(z,plaster,-16,-110,33,109);
    r(z,plane,-16,-110,8,95);r(z,edge,12,-110,4,85);
    for(let y of [-111,-78,-34]){
      r(z,deep,-21,y,43,5);r(z,edge,-20,y,41)
    }
    for(let x=-12;x<=8;x+=8)sash(z,x,-67,6,18);
    oval(z,dusk,0,-92,14);oval(z,edge,0,-92,12);oval(z,glass,0,-92,11);
    for(let i=0;i<12;i++)r(z,dusk,round(9*cos(i*PI/6)),round(-92+9*sin(i*PI/6)),2,2);
    // A weathered copper cupola crowned with a crescent finial.
    oval(z,deep,0,-119,19,16);oval(z,'#466971',0,-119,17,15);
    p(z,'#466971',[-17,-123,-5,-138,0,-148,6,-138,16,-123]);
    for(let s of [-1,1]){
      l(z,'#83a498',0,-143,s*11,-124);l(z,'#83a498',s*11,-124,s*8,-111);
      l(z,'#325060',s*6,-121,0,-137)
    }
    for(const y of [-136,-115])r(z,edge,y===-136?-7:-20,y,y===-136?15:41,2);
    r(z,dusk,-1,-154,3,17);r(z,lit,0,-151,1,14);
    oval(z,glass,0,-153,5);oval(z,dusk,2,-155,4)
  }
  function conservatory(z){
    // Curved leaded glasshouse, lamplit fern silhouettes behind the glazing.
    oval(z,deep,0,-39,36,54);oval(z,'#526478',0,-39,34,51);
    r(z,plane,-36,-50,73,50);
    for(let i=-28;i<=28;i+=7){
      r(z,'#d07356',i,-47,6,35);r(z,'#f2ac67',i+1,-46,4,25);
      const spread=round(i*.75);
      l(z,dusk,i,-49,spread,-78,2);l(z,dusk,spread,-78,0,-90,2);
      l(z,'#8da9a5',i+2,-50,spread+2,-77)
    }
    for(let i=-28;i<=28;i+=6){
      const h=13+sin(i*8)*10;
      l(z,dusk,i,-24,i+2,-15-h);
      l(z,dusk,i,-17-h*.64,i+5,-22-h*.64,2);l(z,dusk,i,-19-h*.56,i-4,-20-h*.56,2)
    }
    for(let d of [[-49,37],[-69,30],[-81,23],[-92,9]]){
      r(z,deep,-d[1],d[0],d[1]*2+1,4);r(z,edge,-d[1],d[0],d[1]*2+1)
    }
    r(z,dusk,-5,-101,11,10);r(z,edge,-7,-101,15,2);
    for(let s of [-1,1])r(z,glass,2*s-1,-98,2,6)
  }
  // Individual houses across the river bend. Keeping them on one plate
  // anchors the clock and the millshaft to the same parallax plane.
  const homes=[[-320,mill],[-108,inn],[92,clockhouse],[305,conservatory]];
  function skyline(z,rand,house){
    // Ruins on the far bank stay a shade lighter than the street.
    if(house===inn){
      r(z,plane,-30,-43,61,43);r(z,dusk,-27,-80,8,53);
      r(z,edge,-27,-79,8,2);
      for(let i of [-31,-9,15,30])r(z,deep,i,-48,3,48);
      l(z,dusk,-39,-45,-16,-67,4);l(z,edge,-39,-45,-16,-67);
      l(z,dusk,-16,-67,23,-37,4);l(z,edge,-16,-67,23,-37);
      l(z,deep,-33,-39,32,-45,3);
      for(let i of [-22,-3,16])r(z,dusk,i,-34,9,17)
    }else if(house===conservatory){
      r(z,dusk,-35,-14,70,14);
      for(let i=-34;i<=34;i+=8){
        const y=-round(20+rand(4,14));
        l(z,plane,i,-3,i,y,2);l(z,plane,i,y,i*.79,y-15,2)
      }
      l(z,edge,-35,-21,34,-17,2);l(z,dusk,-35,-24,34,-20,3)
    }else{
      const isMill=house===mill,w=isMill?28:18;
      for(let i=-w;i<w;i+=4){
        const h=floor((isMill?31:59)+i*.53+rand(0,9));
        r(z,i<0?dusk:plane,i,-h,4,h);r(z,edge,i,-h,4)
      }
      r(z,deep,-w-1,-21,w*2+3,4);r(z,edge,-w-1,-21,w*2+3);
      if(!isMill)for(let x=-12;x<=8;x+=8)r(z,deep,x,-46,6,16);
      else{
        l(z,deep,-17,-43,22,-12,3);l(z,edge,-17,-43,22,-12);
        l(z,deep,15,-49,-11,-10,3);l(z,edge,15,-49,-11,-10);
        oval(z,edge,1,-28,5);oval(z,dusk,1,-28,4)
      }
    }
  }
  function distance(z,rand,mask){
    for(const [x,house] of homes){
      z.save();z.translate(x,0);
      const bit=house===mill?1:house===clockhouse?2:house===conservatory?4:8;
      if(mask&bit)house(z);else skyline(z,rand,house);
      for(let s of [-1,1]){
        for(let i=0;i<9;i++){
          const u=s*floor(rand(10,38)),v=floor(rand(5,15));
          oval(z,dusk,u,-v*.5,6,v*.57);
          r(z,'#5b525c',u-3,-v+1,5,2);r(z,edge,u,-v,2)
        }
      }
      z.restore()
    }
  }
  // Keep the mullions and slate gleam on an unlit window. The shutters
  // are a few extra pixels over an existing house, never another town plate.
  function closePane(c,x,y,w,h){
    r(c,'#211d3acc',x,y,w,h);
    r(c,'#817499',x+w-3,y+2,1,2);
    r(c,'#655e81',x+1,y+1,2)
  }
  function lane(c,sx,w,t,n,haven,life,power){
    c.save();c.translate(sx,-3);c.globalAlpha=.91-n*.16;
    const mask=haven?(haven.mill?1:0)|(haven.bell?2:0)|(haven.garden?4:0)|(haven.restored&1?8:0):15;
    stamp(c,20+mask,0,0,748,165,(z,rand)=>distance(z,rand,mask));
    if(mask&1&&abs(sx-320)<w*.5+56){
      if(!power){closePane(c,-324,-67,8,12);closePane(c,-325,-44,10,12)}
      sails(c,-320,t)
    }
    if(mask&2&&abs(sx+92)<w*.5+32){
      // The distant clock keeps the same time as the families on the road.
      const clock=Number.isFinite(life?.hour);
      const minute=clock?life.hour*tau:t*.11;
      const hour=clock?minute/12:minute/12+1.9;
      if(!power)oval(c,'#393255ad',92,-92,11);
      for(const [a,h] of [[minute,8],[hour,6]])l(c,power?dusk:lit,92,-92,92+sin(a)*h,-92-cos(a)*h,2);
      glow(c,92,-92,26,'#ed903e',power*(.35+.27*n));
      if(haven){
        oval(c,deep,92,-63,10,9);r(c,deep,82,-64,21,15);
        const x=92+round(1.5*sin(t*1.6));
        l(c,oak,92,-75,x,-66,2);
        oval(c,gold,x,-63,5);r(c,copper,x-5,-62,11,6);
        r(c,gold,x-4,-64,3,9);r(c,cream,x-3,-64,1,6);
        r(c,amber,x-7,-57,15,3);r(c,gold,x-7,-57,15);oval(c,gold,x,-53,2);
        glow(c,x,-60,18,'#ff8d30',.42*power)
      }
    }
    if(mask&8&&abs(sx-108)<w*.5+44){
      const quiet=life&&!life.festival&&(life.hour<6||life.hour>=22);
      if(!power||quiet){
        closePane(c,-112,-100,9,16);closePane(c,-112,-72,8,14);
        for(const s of [-1,1])closePane(c,-113+20*s,-73,10,13)
      }else{
        smoke(c,-131,-112,t+.87,.67,.58);
        c.globalAlpha=.7;glow(c,-108,-92,18,'#ff9033',.54*power)
      }
    }
    if(!power&&mask&4&&abs(sx+305)<w*.5+40){
      for(let i=-28;i<=28;i+=7)r(c,'#211d3ac7',i+305,-47,6,35)
    }
    c.restore()
  }
  function glowStreet(c,x,y,t,n,phase=x,power=1){
    if(!power){
      r(c,outline,x-2,y-4,5,8);r(c,'#524960',x-1,y-3,3,6);
      r(c,'#928091',x+1,y-2,1,2);return
    }
    glow(c,x,y,27,'#ff771a',power*(.56+n*.46+sin(t*6+phase)*.055));
    glow(c,x,y,10,'#ffba3a',.53*power)
  }
  // Peach light along one rim and lavender shade along the other. The
  // hot draft curls in the direction of the flags before it disperses.
  function smoke(c,x,y,t,size=1,strength=1){
    if(!strength)return;
    const puff=plate(40,32,28,z=>{
      for(const [dx,dy,w,h] of [[-6,-11,7,5],[4,-11,9,6],[0,-15,8,7]]){
        oval(z,'#685366ca',dx,dy,w,h);
        oval(z,'#c2999fba',dx+1,dy-1,w-1,h-1);
        oval(z,'#ffd6b570',dx+2,dy-3,w-2,h-3)
      }
    });
    const alpha=c.globalAlpha;
    const clock=still?.matches?0:t,drift=1+.18*cos(.65*clock);
    for(let i=0;i<11;i++){
      const u=(clock*.19+i/11)%1;
      const a=round(size*(6+u*14)),b=round(.84*a);
      const dx=size*u*(9*sin(9*u-1.35*clock)-42*u*drift);
      c.globalAlpha=alpha*strength*.73*(1-u)**1.55;
      c.drawImage(puff,x+round(dx)-a,y-round(size*(58*u+1))-b,2*a,2*b)
    }
    c.globalAlpha=alpha
  }
  function hearth(c,t,n){
    const x=-46,y=-17;
    for(let i=-4;i<=4;i++){
      const h=round(6+3*sin(t*8+i*4)+5*(1-abs(i*.25))+2*sin(t*13+i*2));
      const u=x+i*2;
      p(c,'#ffb12c',[u-3,y,u+1+sin(t*6+i)*2,y-h,u+3,y]);
      r(c,cream,u-1,y-h*.5,3,h*.5)
    }
    for(let i=0;i<12;i++){
      const u=(t*.74+i*.73)%1;
      r(c,u>.75?copper:gold,x+sin(i*i+u*4)*8,y-3-21*u)
    }
    glow(c,x,y-5,49,'#fe5012',.79+.09*sin(t*11),35);
    glow(c,x,y,22,'#ff9d24',.74+.16*sin(t*8),17);
    glow(c,x,-1,36,'#ff6a19',.39+n*.33,8)
  }
  function bluePennant(z,x,t){
    r(z,outline,x-1,-153,3,17);r(z,amber,x,-152,1,15);
    for(let i=1;i<23;i++){
      const wind=i*.33+t*3.2;
      const y=-151+round((1.5*sin(wind)+sin(t*.98))*i/21);
      const trim=Math.max(0,i-16),col=cos(wind)>.2?'#39779c':'#27527e';
      r(z,outline,x-i,y-1,1,7-trim);r(z,outline,x-i,y+5+trim,1,7-trim);
      r(z,col,x-i,y,1,6-trim);r(z,col,x-i,y+5+trim,1,6-trim);
      r(z,amber,x-i,y);r(z,'#86acbf',x-i,y+10);
      if(abs(8-i)<4)r(z,cream,x-i,y+2+abs(8-i),1,7-abs(8-i)*2)
    }
    gem(z,x,-154,2,gold)
  }
  function bench(z){
    timber(z,-20,-49,49);brace(z,-20,-39,9,-9);
    beam(z,-23,-49,19);r(z,outline,-9,-47,1,6);lantern(z,-9,-37);
    for(const x of [-15,14])timber(z,x,-18,17);
    beam(z,-18,-13,37);beam(z,-18,-20,37)
  }
  function minstrel(c,x,t){
    // A passing lute player outside the inn. The strumming hand and the
    // fingering hand follow different tempos on the same four-beat bar.
    stamp(c,7,x,0,54,60,bench);
    c.save();c.translate(x+3,-1);
    const beat=t*5.7,up=round(.76*sin(beat*.5));
    const face='#efab71',wool='#6b3864',velvet='#a4547a';
    for(const d of [-1,1]){
      const u=4*d,v=-3+(d<0?0:round(.8*sin(beat)));
      r(c,outline,u-3,-13,6,12);r(c,'#695673',u-2,-11,4,5);
      r(c,outline,u-3,v,8,4);r(c,chestnut,u-2,v+1,6,2)
    }
    r(c,outline,-7,-24+up,15,14);r(c,wool,-6,-23+up,13,12);
    r(c,velvet,-6,-23+up,11,4);
    const y=-29+up;
    oval(c,outline,1,y,7,7);oval(c,face,2,y,5,6);r(c,face,6,y+1,3,2);
    for(let u of [1,5])r(c,coal,u,y,2);
    r(c,copper,-5,y-4,5,9);r(c,amber,-4,y,2,5);
    r(c,outline,-9,y-5,19,3);r(c,velvet,-8,y-4,17);
    p(c,outline,[-8,y-4,-3,y-11,4,y-9,7,y-5]);
    p(c,wool,[-6,y-5,-3,y-10,3,y-8,5,y-5]);
    r(c,copper,-6,y-6,12,2);
    l(c,cream,-5,y-5,-10,y-13);l(c,mint,-7,y-9,-9,y-10,2);
    // Carved pear-shaped lute, the sound hole and a single glint of wire.
    const a=-16+up,b=-23+up;
    oval(c,outline,-1,a,7,6);oval(c,chestnut,-1,a,6,5);
    oval(c,'#e68b45',-1,a-1,5,4);oval(c,coal,1,a-1,2);
    l(c,outline,2,a,14,b,3);l(c,copper,3,a,15,b,2);l(c,gold,-2,a,16,b);
    for(let i=0;i<3;i++)r(c,chestnut,12+2*i,b-2,1,5);
    r(c,velvet,-8,a-5,4,6);r(c,face,-5,a-2+round(1.3*sin(beat)),3,3);
    r(c,face,8+round(sin(beat*.25)),b+2,3,3);
    c.restore()
  }
  function fountainStone(z){
    for(let y of [-4,-11,-24]){
      const w=y===-24?9:y===-11?20:16;
      if(y===-24){r(z,outline,-5,-31,11,22);r(z,'#6e6379',-4,-30,9,20);r(z,'#aaa0a2',1,-29,2,18)}
      oval(z,outline,0,y,w+1,4);oval(z,'#736179',0,y,w,3);
      r(z,'#b39491',-w,y-1,2*w);r(z,'#daa877',-w*.75,y-1,3)
    }
    r(z,outline,-19,-10,39,7);r(z,'#675770',-18,-10,37,6);
    for(let x=-15;x<19;x+=6){r(z,dusk,x,-9,1,5);r(z,'#867a91',x+1,-9,4,4)}
    for(const [w,y] of [[19,-12],[8,-25]]){
      r(z,'#266077',-w,y,w*2,2);r(z,'#76cace',-w+2,y,w*2-4)
    }
    gem(z,0,-30,3,mint)
  }
  function fountain(c,x,t){
    stamp(c,8,x,0,50,43,fountainStone);
    const travel=(t*2.4)%1;
    for(let side of [-1,1]){
      for(let i=0;i<12;i++){
        const f=i/12,u=x+side*(7+7*f),y=-25-4*f+17*f*f;
        r(c,'#4196b2',u,y,2,2);
        r(c,(1+f-travel)%1<.29?cream:'#82d4d5',u,y)
      }
      const v=(t*2.4+(side>0?.37:0))%1;
      r(c,mint,x+(14+3*v)*side,-13-10*v*(1-v));
      r(c,'#c6f3ed',x+(11+2*sin(t*3))*side,-11,4)
    }
    glow(c,x,-26,18,'#4292c8',.49);
    glow(c,x,-11,24,'#339fcc',.43,8)
  }
  function cat(z,t){
    // The shop cat is watching the produce basket below.
    z.save();z.translate(52,-63);
    const fur='#6a4f58',pose=sin(t*1.18)>.56?1:0;
    let x=2,y=-4;
    for(let i=0;i<=13;i++){
      const a=.19*i+t*2.5;
      x+=i<7?1:sin(a)*.64;y+=i<7?.21:.95;
      r(z,outline,x,y,4,3);r(z,i%4===1?fur:'#926567',x+1,y+1,2)
    }
    oval(z,outline,0,-4,7,5);oval(z,fur,0,-4,6,4);r(z,'#b47760',-1,-8,5);
    z.translate(-5,-8+pose);
    p(z,outline,[-5,0,-5,-6,-1,-3,1,-3,4,-6,5,0,3,4,-3,4]);
    r(z,fur,-4,-2,8,5);r(z,'#ede1c0',-2,2,3,2);
    r(z,'#d89365',-4,-4,2,2);r(z,'#d89365',2,-4,2,2);
    r(z,'#c97d54',-1,-2,2,1);r(z,cream,-2,3,3);
    const blink=t%4.5<.16;
    for(let u of [-3,1])r(z,gold,u,-1,1,blink?1:2);
    z.restore()
  }
  function streetLamp(c,broken=false){
    const x=0;
    timber(c,x,-54,54);
    for(let s of [-1,1]){
      if(broken&&s<0){
        l(c,outline,-5,-50,0,-50,3);r(c,oak,-4,-50,4);
        r(c,chestnut,-4,-49,2);continue
      }
      brace(c,x,-39,10*s,-10);
      l(c,outline,x,-51,x+s*18,-51,3);
      l(c,copper,x,-51,x+s*18,-51);
      lantern(c,x+s*15,-40)
    }
    gem(c,x,-55,3,gold)
  }
  function bunting(z,id,t){
    // Sagging lines tied to the eaves across each side street.
    const start=id?-93:-74,end=id?-86:-94;
    const height=f=>round(start+(end-start)*f+f*(1-f)*51);
    for(let i=0;i<12;i++){
      const a=height(i/12),b=height((i+1)/12);
      l(z,'#714049',i*9,a,i*9+9,b);
      if(i%2===0){
        const x=i*9+8,y=b,tip=x+round(1.5+sin(t*2-i)*1.4);
        const color=['#d04a43','#df9b4d','#4b9692'][(i/2+id)%3];
        p(z,color,[x-3,y,x+4,y,tip,y+8]);
        r(z,amber,x-2,y,5);r(z,cream,x,y+2)
      }else r(z,gold,i*9+4,round((a+b)*.5)+1,2,2)
    }
  }
  // The two surviving households and the empty shells on the far side
  // of the street. Keep each silhouette separate from the windows so a
  // ripple of firelight never puts an intermediate frame in the atlas.
  const cottages=[
    {x:79,w:27,eave:-43,rise:26,flue:16,glass:[[-12,-34],[7,-34]]},
    {x:366,w:36,eave:-63,rise:31,flue:-22,glass:[[-20,-52],[1,-52],[21,-52]]},
    {x:563,w:30,eave:-47,rise:23},
    {x:808,w:35,eave:-56,rise:32}
  ];
  function tenement(z,rand,id){
    const {w,eave:y,rise,flue,glass}=cottages[id],top=y-rise;
    const rail='#433047',wet='#755059',rim='#a9796b';
    const wall=['#694757','#78525a','#89595b','#61465b'][id];
    const tiles=[['#293447','#344759','#456267','#567674','#8e9d8c'],
      ['#3d2e48','#5e3b4c','#804957','#a0655e','#bb8171'],slate,roofs[1]][id];
    r(z,deep,-w,y,2*w+1,-y);
    for(let v=y+4;v<-2;v+=4){
      r(z,wall,2-w,v,2*w-3,3);
      r(z,wet,2-w,v,2*w-3);r(z,rim,rand(3-w,w-10),v,rand(3,9))
    }
    for(let u=-w+2;u<w;u+=Math.floor((w-2)/2)){
      r(z,rail,u-1,y,4,-y);r(z,wet,u+1,y+1,1,-y-2)
    }
    for(const s of [-1,1]){
      l(z,rail,s*(w-4),y+13,s*(w-16),y+1,3);
      l(z,wet,s*(w-4),y+13,s*(w-16),y+1)
    }
    if(glass){
      const a=flue;
      blocks(z,rand,a-5,top-12,11,28,slate);
      for(const v of [top-15,top-11]){
        r(z,deep,a-6,v,14,3);r(z,'#b78e87',a-5,v,12)
      }
      roof(z,rand,0,y,w+4,w-10,rise,tiles);
      // Tarred felt pinned over a missing course of shingles.
      const u=id?9:-19;
      p(z,rail,[u,top+6,u+11,top+7,u+15,y-9,u-4,y-7]);
      l(z,wet,u-3,y-10,u+15,y-14,3);l(z,rim,u-3,y-10,u+15,y-14);
      r(z,'#cab0a2',u,y-9);r(z,'#cab0a2',u+13,y-12);
      for(const [x,v] of glass){
        r(z,deep,x-7,v-2,15,17);
        r(z,'#3a374f',x-5,v,11,12);
        for(let i=-4;i<5;i+=6)r(z,'#685f78',x+i,v+1,2,4);
        r(z,rail,x-8,v+12,17,3);r(z,rim,x-7,v+12,15)
      }
      if(id===1){
        // One boarded storey below the windows of the shared rooms.
        beam(z,-w-1,-35,2*w+3);
        for(const x of [-20,0,20]){
          r(z,deep,x-6,-27,13,19);
          for(let i=-5;i<6;i+=4)r(z,wet,x+i,-26,3,17);
          brace(z,x-8,-13,15,-9)
        }
        ivy(z,rand,23,-35,12)
      }else{
        // Nell's old planting boxes and the last few seed heads.
        for(let i=-23;i<24;i+=3){
          const v=floor(rand(-19,-9));
          l(z,'#394351',i,-5,i+2,v);
          r(z,i%3?'#bb925e':'#7f815a',i+1,v,3,2)
        }
        beam(z,-24,-8,49);ivy(z,rand,-29,-43,8)
      }
    }else{
      // Roof tiles slid into a V. Three broken rafters protrude at
      // different heights above the skyline, with daylight in between.
      brace(z,-w-2,y,-1+w,-rise+3);brace(z,-2,top+3,w+6,rise);
      for(const x of [-15,1,13]){
        const v=round(top+rand(1,16));
        l(z,rail,x,y,x-4,v,4);l(z,wet,x,y,x-4,v);
        r(z,rim,x-4,v,3)
      }
      shards(z,rand,-w-1,y-4,w+5,id===2?5:8,tiles);
      shards(z,rand,5,y+2,w+4,-10,tiles);
      beam(z,-w-3,y,2*w+7);
      for(const x of [-15,13]){
        r(z,deep,x-8,y+10,17,24);
        for(let i=-6;i<=6;i+=4)r(z,'#493e53',x+i,y+11,2,22);
        brace(z,x-10,y+17,19,6);brace(z,x-9,y+31,18,-15)
      }
      ivy(z,rand,-w+7,y+2,13);ivy(z,rand,w-14,y,14)
    }
    z.globalCompositeOperation='source-atop';
    r(z,vertical(z,-86,0,[[0,'#5860872b'],[1,'#2d2a46c2']]),-50,-116,100,118);
    z.globalCompositeOperation='source-over'
  }
  function morningLane(c,cam,w,t,warmth,g){
    for(const [id,house] of cottages.entries()){
      if(id===2&&g?.campaign?.town)continue;
      const {x,eave,rise,flue,glass}=house,u=round((x-cam)*.94);
      if(abs(u)>w/2+78)continue;
      c.save();c.translate(u,209);
      stamp(c,50+id,0,0,102,127,(z,rand)=>tenement(z,rand,id));
      if(glass){
        const heat=warmth(x);
        if(heat>0){
          smoke(c,flue,eave-rise-16,t+id*.8,.78,.76*heat);
          c.globalAlpha=heat;
          for(const [a,b] of glass){
            r(c,'#f07739',a-5,b,11,12);
            r(c,'#ffb34f',a-4,b+1,9,11);
            r(c,'#ffed98',a-4,b+4,9,7);
            // A face comes to the window to see the lamps come on.
            const lean=sin(.79*t+id*1.8);
            if(a===glass[0][0]&&lean>-.6){
              const q=a+round(2*lean);
              oval(c,dusk,q,b+6,2);r(c,dusk,q-2,b+8,5,4)
            }
            r(c,oak,a,b,1,12);r(c,oak,a-5,b+4,11);
            glow(c,a,b+6,26,'#ff8624',.53+.06*sin(t*4+a))
          }
        }
      }
      c.restore()
    }
  }
  function draw(c,cam,W,t,n,haven,alarm=false,life=null,power=1,warmth=null,g){
    if(cam+W*.5<10||cam-W*.5>913)return;
    if(still?.matches)t=0;
    c.save();
    c.translate(0,214);
    if(!warmth)lane(c,round((470-cam)*.94),W,t,n,haven,life,power);
    const restored=haven?haven.restored:7;
    for(let i=0;i<2;i++){
      if(((restored>>i)&3)!==3)continue;
      const u=round(316+i*200-cam);
      if(abs(u+54)<=W*.5+57){
        c.save();c.translate(u,0);bunting(c,i,t);c.restore()
      }
    }
    if(!alarm&&!life&&restored&1&&abs(361-cam)<W*.5+43){
      minstrel(c,361-cam,t);glowStreet(c,352-cam,-37,t,n,352)
    }
    if(!g?.campaign?.town&&(!haven||haven.bell)&&abs(565-cam)<W*.5+43)fountain(c,565-cam,t);
    for(let x of [158,784]){
      if(abs(x-cam)>W*.5+43)continue;
      const u=round(x-cam);
      const broken=!!warmth&&x===158;
      stamp(c,broken?54:6,u,0,50,66,z=>streetLamp(z,broken));
      for(const s of [-1,1]){
        if(broken&&s<0)continue;
        const at=x+s*15;
        glowStreet(c,u+s*15,-40,t,n,at,warmth?warmth(at):power)
      }
    }
    for(let id=0;id<shops.length;id++){
      const x=round(shops[id]-cam);
      if(abs(x)>W*.5+103)continue;
      c.save();c.translate(x,0);
      // During a homecoming, the two normal cached plates are the building
      // materials. Never put an intermediate frame in the town sprite cache.
      const raising=haven?.raising?.id===id?haven.raising:null;
      if(raising?.assemble){
        const old=plate(10+id,188,122,(z,rand)=>ruin(z,rand,id));
        const shop=plate(id,188,148,(z,rand)=>storefront(z,rand,id));
        raising.assemble(c,old,shop);
        c.restore();continue
      }
      if(!(restored&(1<<id))){
        stamp(c,10+id,0,0,188,122,(z,rand)=>ruin(z,rand,id));
        remnant(c,id,t,!!warmth);c.restore();continue
      }
      if(!id)smoke(c,-46,-126,t,1,power?1:.21);
      stamp(c,id,0,0,188,148,(z,rand)=>storefront(z,rand,id));
      for(let a of [-18,18]){
        glowStreet(c,a,-32,t,n,a,power);
        glow(c,a,-2,22,'#ff8d23',power*(.28+n*.35),7)
      }
      glow(c,0,-32,38,'#ff8520',power*(.36+n*.3));
      if(!id){
        if(!power)closePane(c,31,-45,14,14);
        // Keep the forge alive even after the shop windows go dark.
        hearth(c,t,n);glow(c,4,-87,41,'#ff6217',.48*power,21);glow(c,-46,-122,27,'#ff5323',.64*power,15)
      }else if(id===1){
        for(let x of [-46,46])bluePennant(c,x,t+x*.51);
        glow(c,0,-71,18,'#359cfe',.39);
        for(let a of [-46,46]){
          if(!power){
            for(let u of [a-5,a+5])p(c,'#211d3ac7',[u-2,-51,u-2,-66,u,-69,u+3,-66,u+3,-51])
          }else glow(c,a,-59,26,'#ff8a26',.58*power)
        }
      }else{
        if(!alarm)cat(c,t);
        if(!power){
          closePane(c,-45,-38,19,16);
          for(let a of [-30,30])closePane(c,a-6,-69,12,11);
          oval(c,'#211d3ac7',-6,-91,11)
        }else{
          for(let a of [-30,30])glow(c,a,-63,32,'#ff8124',.55*power);
          glowStreet(c,-6,-91,t,n,-6,power);
          glow(c,-36,-32,31,'#ff8723',.56*power)
        }
      }
      if(raising)c.globalAlpha=raising.owner;
      if(!alarm)merchant(c,id,t);
      c.restore()
    }
    c.restore();
    if(g?.campaign?.town)townHall.outside(c,g,t,cam,W)
  }
  return {draw,merchant,cat,smoke,morningLane}
})();
