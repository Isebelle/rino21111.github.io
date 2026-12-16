// Individual loft pieces. Each sprite's center line is x=0, floor is y=104.
// Window landscapes have two cached light states. Candles and rays stay live.
(() => {
  'use strict';
  const ink='#180f21',plum='#301a2e',walnut='#4f2834',wood='#763b3a',oak='#9c4c38',
    copper='#ca7041',amber='#f09849',gold='#ffcb74',cream='#fff3bb',
    wine='#692036',red='#ad2f39',rose='#ec6444',moss='#335047',leaf='#64834f';
  const sides=[-1,1],cache=new Map();
  const lights={nightstand:[[-7,74,12],[0,74,7]],study:[[22,72,11],[27,72,6]]};
  const widths={dawnWindow:70,mirror:59,nightstand:31,bed:77,books:47,loftWindow:49,study:65};

  function diamond(c,x,y,w,col){
    poly(c,col,[x,y-w,x+w,y,x,y+w+1,x-w,y])
  }
  function nail(c,x,y){
    rect(c,ink,x-1,y,3,2);rect(c,amber,x-1,y-1,2,2);rect(c,cream,x-1,y-1)
  }
  function timber(c,x,y,w,h,lit=false){
    rect(c,ink,x,y,w,h);rect(c,lit?wood:walnut,x+1,y+1,w-2,h-2);
    rect(c,lit?amber:oak,x+1,y+1,w-2);rect(c,plum,x+2,y+h-2,w-3);
    if(h>5){rect(c,lit?oak:wood,x+2,y+2,round(w*.42));rect(c,'#291529a6',x+round(w*.45),y+h-3,round(w*.4))}
  }
  function post(c,x,y,h){
    rect(c,ink,x-3,y,7,h);rect(c,wood,x-2,y+1,5,h-2);
    rect(c,copper,x-2,y+1,1,h-3);rect(c,walnut,x+1,y+1,2,h-2);
    for(const j of [y+2,y+h-6]){
      rect(c,ink,x-3,j,7,4);rect(c,oak,x-3,j+1,7,2);rect(c,amber,x-3,j+1,3)
    }
  }
  function ivy(c,x,y,len,d){
    for(let j=0;j<len;j++){
      let u=x+round(sin(j*.32)*1.5);
      rect(c,moss,u,y+j,1,2);
      if(j%3)continue;
      let s=j%2?d:-d;
      line(c,'#16252b',u,y+j,u+2*s,y+j+1,3);
      line(c,moss,u,y+j,u+2*s,y+j+1,2);
      rect(c,j%4?leaf:'#a19b56',u+2*s,y+j,2)
    }
  }
  function plant(c,x,y,blossoms){
    for(let i=0;i<7;i++){
      let vx=x+(i-3)*3,vy=y-13-round(5*sin(i*.53));
      line(c,moss,x,y-5,vx,vy);
      line(c,'#1c302d',vx,vy,vx+(i>3?-1:2),vy+3,3);
      line(c,i%2?'#5a804f':'#42634b',vx,vy,vx+(i>3?-1:2),vy+2,2);
      rect(c,'#abc16d',vx,vy,2);
      if(blossoms&&i%2){
        speck(c,vx,vy-2,2,'#ed7953');rect(c,'#fff5bb',vx,vy-2,2)
      }
    }
    poly(c,ink,[x-7,y-9,x+7,y-9,x+5,y,x-5,y]);
    poly(c,'#8a4132',[x-6,y-8,x+6,y-8,x+4,y-1,x-4,y-1]);
    rect(c,copper,x-4,y-6,3,4);rect(c,ink,x-7,y-10,15,4);rect(c,copper,x-6,y-9,13,2);
    rect(c,gold,x-5,y-9,6);rect(c,amber,x-4,y-4,9)
  }
  function book(c,x,y,w,h,col){
    rect(c,ink,x,y-h,w,h);rect(c,col,x,y-h+1,w-1,h-1);
    rect(c,'#ffe4a82d',x,y-h+1,1,h-2);
    rect(c,copper,x,y-h+2,w-1);rect(c,'#d69755',x,y-3,w-1);
    if(h>12)rect(c,'#ffbe6c',x+1,y-7,w-3,2)
  }
  function volumes(c,x,y){
    for(let i=0;i<3;i++){
      const u=x+(i===1?2:0),v=y-4-i*4;
      rect(c,ink,u,v,15,5);rect(c,[wine,moss,oak][i],u,v,14,4);
      rect(c,'#bb805c',u+2,v+1,11,2);rect(c,'#f7ce88',u+2,v+1,9)
    }
  }
  function arch(c,r,y,base,col){
    for(let i=-r;i<=r;i++){
      const top=y-round(Math.sqrt(r*r-i*i));
      rect(c,col,i,top,1,base-top)
    }
  }
  function windowFrame(c,night,small,worn,cold){
    const r=small?18:26,top=small?36:34,base=small?71:77;
    const rand=randomSeed(small?112:896);
    arch(c,r+6,top,base+2,ink);arch(c,r+5,top,base+2,wood);
    arch(c,r+4,top,base+2,copper);arch(c,r+3,top,base+2,walnut);
    arch(c,r+1,top,base+2,ink);
    const sky=cold?['#304667','#6590ac','#b3d5d6']:night?['#211a52','#52518d','#8497bd']:['#815288','#ff936b','#ffdd8e'];
    arch(c,r,top,base,vertical(c,top-r,base,[[0,sky[0]],[.46,sky[1]],[.74,sky[2]]]));
    if(night&&!cold){
      for(let j=0;j<26;j++)rect(c,j%3?'#acd3ff':'#dafff9',rand(-r*.72,r*.72),rand(top-r*.59,top+12));
      speck(c,9,top+3,1,'#e2f8ff')
    }
    for(let j=0;j<9;j++){
      let u=rand(-r+2,r-10),v=rand(top-2,top+17);
      rect(c,cold?'#88b1c0':night?'#6d729e':'#ffe1a4',u,v,rand(2,9));
      rect(c,cold?'#6692b1':night?'#737ba8':'#ffd29c',u+2,v-1,rand(2,5))
    }
    if(!small&&!cold){
      const v=night?39:46;
      glow(c,0,v,26,night?'#99beff':'#ffad54',.89);
      oval(c,night?'#eaf6ff':'#fffdbf',0,v,night?6:7);
      if(night)oval(c,'#9aabd7',2,v-2,4);
      else rect(c,'#ffedac',-10,v+4,17)
    }
    // The shadows climb the edges of the glass, leaving a valley in the middle.
    for(let tier=0;tier<2;tier++){
      let pts=[-r,base];
      for(let j=0;j<=8;j++){
        let i=round(lerp(-r,r,j/8));
        pts.push(i,round(base-17-abs(i)*.54+rand(-6,4)+tier*6))
      }
      pts.push(r,base);
      poly(c,(cold?['#567694','#415579']:night?['#494e81','#343668']:['#bf7080','#934d6e'])[tier],pts)
    }
    for(let layer=0;layer<2;layer++){
      const col=(night?['#272b57','#121735']:['#673958','#392443'])[layer];
      for(let x=-r+2;x<r;x+=3){
        const y=round(base-11+layer*5+rand(-3,4)-abs(x)*.43);
        rect(c,col,x,y,1,base-y);
        for(let j=1;j<base-y;j+=2){
          const w=round(Math.min(r-abs(x),j*.28));
          rect(c,col,x-w,y+j,2*w+1)
        }
      }
    }
    const side=small?7:11;
    for(let s of sides){
      const u=side*s;
      rect(c,ink,u-1,top,3,base-top);rect(c,oak,u,top,1,base-top);
      line(c,ink,u-1,top-1,-1,top-14,3);line(c,copper,u,top,0,top-14);
      line(c,ink,0,top-1,s*8,top-10,2)
    }
    for(let yy of [top,base-17]){
      rect(c,ink,-r,yy,2*r+1,3);rect(c,copper,-r,yy,2*r+1)
    }
    diamond(c,0,top-5,5,ink);diamond(c,0,top-5,3,copper);diamond(c,0,top-5,1,cream);
    timber(c,-r-6,base,2*r+13,6,true);
    for(let s of sides)nail(c,s*(r+2),base+3);
    if(worn){
      // A crack forks to meet a scarfed repair on one side of the sill.
      line(c,'#34415f',-r+1,top+1,-r+8,top+13);
      line(c,'#b8d7da',-r+2,top+1,-r+9,top+13);
      line(c,'#485477',-r+8,top+13,-r+5,top+19);
      line(c,'#b8d7da',-r+9,top+13,-r+14,top+12);
      if(small){
        line(c,ink,-22,61,19,49,7);line(c,wood,-21,62,20,50,5);
        line(c,'#c9815d',-21,62,20,50);line(c,walnut,-13,63,8,57);
        nail(c,-18,64);nail(c,20,53)
      }else{
        for(const s of sides)for(let j=0;j<11;j++){
          const x=s*(22+j),y=17-round(j*.43),h=round(4+j*5+7*sin(j*2));
          rect(c,ink,x,y,1,h+1);rect(c,j%4===1?'#885053':'#683446',x,y,1,h);
          rect(c,'#c48062',x,y+h-2)
        }
        timber(c,-31,12,63,4)
      }
      return
    }
    if(small){
      plant(c,6,base+1,false);
      ivy(c,15,base+1,14,-1);
      return
    }
    // Silk and gold tiebacks frame the main window.
    for(let s of sides){
      for(let y=18;y<92;y++){
        const tension=y<64?(64-y)/46:(y-64)/28;
        const w=round(7+13*tension*tension),x=s<0?-33:33-w;
        rect(c,ink,x,y,w);rect(c,wine,x+1,y,w-2);rect(c,red,x+floor(w*.45),y,2);
        rect(c,rose,s<0?x+w-4:x+2,y);rect(c,amber,s<0?x+w-2:x+1,y);
        if(y===63||y===66||y===88)rect(c,gold,x,y,w)
      }
      diamond(c,s*28,65,3,amber);rect(c,cream,s*28,64);
      ivy(c,s*25,11,s<0?17:12,s)
    }
    line(c,ink,-31,10,-19,12,2);line(c,copper,-31,10,-19,12)
  }
  function mirror(c){
    oval(c,'#100c19b0',0,101,29,2);
    for(let s of sides){
      const u=s*24;
      post(c,u,58,43);diamond(c,u,57,5,ink);diamond(c,u,57,3,amber);diamond(c,u,57,1,cream);
      timber(c,u-5,98,11,6,true)
    }
    for(const [r,col] of [[24,ink],[23,oak],[22,amber],[21,wood],[20,gold],[19,ink]]){
      arch(c,r,42,97,col)
    }
    arch(c,18,42,95,vertical(c,22,95,[[0,'#332243'],[.51,'#695373'],[1,'#352942']]));
    for(let i=-18;i<=18;i++){
      for(let j=42-round(Math.sqrt(324-i*i));j<95;j++){
        const k=i+j;
        if(k===37||k>=40&&k<45||k>67&&k<72||k===74||k>=78&&k<81)rect(c,'#fceef522',i,j)
      }
    }
    for(let j=1;j<10;j++)nail(c,round(22*cos(j*PI/10)),42-round(22*sin(j*PI/10)));
    for(let s of sides){
      for(let v of [49,67,85]){diamond(c,s*22,v,2,ink);diamond(c,s*22,v,1,gold)}
      line(c,oak,0,20,s*10,13,2);line(c,gold,0,20,s*10,13);
      diamond(c,s*10,13,2,copper)
    }
    for(let j=0;j<4;j++)diamond(c,0,19,8-j*2,[ink,copper,gold,'#d14534'][j]);
    rect(c,cream,-1,17,2,2);
    timber(c,-23,94,47,5,true);rect(c,gold,-20,94,41)
  }
  function nightstand(c,worn){
    if(worn){
      timber(c,-14,77,29,6);timber(c,-12,84,24,5);
      for(const x of [-10,10])post(c,x,82,22);
      // A candle burned down to the lip of a clay saucer.
      oval(c,walnut,-1,76,7,2);rect(c,copper,-6,75,11);
      rect(c,cream,-4,72,6,4);rect(c,amber,-2,73,3,3);
      rect(c,ink,-1,70,1,2);rect(c,cream,1,74,2,4);
      return
    }
    // Trailing jasmine in a brass sling above the bedside candles.
    for(const s of sides){
      line(c,walnut,1,1,1+10*s,24,2);line(c,copper,1,0,1+10*s,23);
      line(c,oak,1+10*s,23,1,33,2)
    }
    diamond(c,1,2,3,ink);diamond(c,1,2,1,gold);
    plant(c,1,31,true);
    ivy(c,-6,21,22,1);ivy(c,8,20,14,-1);
    for(const [x,y] of [[-5,29],[10,25],[-6,40]]){
      speck(c,x,y,1,'#ffc288');rect(c,cream,x,y-1)
    }
    diamond(c,1,33,2,copper);rect(c,gold,0,32,2);
    for(let s of sides)post(c,s*10,81,23);
    rect(c,ink,-13,75,27,25);
    for(let j=0;j<3;j++){
      const y=79+j*7;
      timber(c,-11,y,23,7);nail(c,0,y+3)
    }
    timber(c,-15,74,31,6,true);
    rect(c,ink,6,67,6,7);rect(c,'#32615d',7,68,4,5);
    rect(c,gold,7,65,4,2);rect(c,'#bae5d0',8,69,1,2)
  }
  // The cat keeps its paws planted on the quilt. Body, ears and head
  // follow separate slow rhythms, with the pose driven by proximity.
  function tabby(c,t,dx,dy){
    if(!cache.has('cat')){
      const fur={x:ink,d:'#633043',b:'#a94c31',o:'#ed873b',a:'#ffbb62',
        c:'#ffe4a0',w:'#fff8cd',p:'#fa8c7b'};
      const part=(name,rows)=>{
        const z=sheet(rows[0].length,rows.length);
        rows.forEach((r,j)=>{
          for(let i=0;i<r.length;i++)if(fur[r[i]])rect(z,fur[r[i]],i,j)
        });
        cache.set(name,z.canvas)
      };
      part('cat',[
        '    xxxxxxxxxx    ',
        '  xxaccaccaacaxx  ',
        ' xaaobbaaboaaboax ',
        'xaaoooboobooobboox',
        'xoooooboobooooboox',
        'xcoaoooaoooooooobx',
        'xwccaaaoooooooooox',
        ' xcccaabbbbbbbbbx ',
        '  xddddddddddddx  ',
        '   xxxxxxxxxxxx   '
      ]);
      part('muzzle',[
        ' x         x ',
        'xax       xax',
        'xopxxxxxxxpox',
        'xopabbabbapbx',
        'xaaoobaboooox',
        'xaoooacoooobx',
        'xaoaacwcaaobx',
        'xocccwdwcccbx',
        ' xwcwwwwwccx ',
        '  xxcccccxx  ',
        '    xxxxx    '
      ])
    }
    const near=(1-smooth(22,70,abs(dx)))*(1-smooth(34,68,abs(dy)));
    const breath=round(.52+.5*sin(2.7*t)),peek=near>.42&&t%5.7>.15;
    const hx=-7+round(clamp(dx/25,-1,1)*near),hy=-10-round(3*near);
    c.save();c.translate(-10,71);
    oval(c,'#210f25be',0,0,15,2);
    c.drawImage(cache.get('cat'),-6,-10-breath);
    rect(c,ink,-7,-4,13,4);rect(c,amber,-6,-4,12,2);
    rect(c,ink,-11,-6,11,6);rect(c,gold,-10,-6,9,5);
    for(const x of [-11,-5]){
      rect(c,ink,x,-2,6,4);rect(c,cream,x+1,-2,4,3);rect(c,gold,x+3,0)
    }
    c.drawImage(cache.get('muzzle'),hx-6,hy);
    for(const s of sides){
      const u=hx+3*s;
      if(peek){
        rect(c,ink,u-1,hy+5,2,2);rect(c,'#8ff5c1',u-1,hy+5)
      }else rect(c,plum,u-1,hy+6,2);
      rect(c,cream,hx+s*6,hy+8,2)
    }
    if(t%6.5<.24)rect(c,amber,hx+5,hy-1,1,2);
    // Curled tail drapes over the blanket. Only the end flicks.
    const wave=sin(t*2.3)*(.8+near)+2*Math.max(0,sin(t*1.15))**10;
    for(let pass=0;pass<2;pass++)for(let j=0;j<12;j++){
      const u=round(8+6*sin(.28*j)+wave*j*j*.008),v=-7+j;
      if(!pass)rect(c,ink,u-2,v-1,5,5);
      else{
        rect(c,j>=9?cream:j%4<2?amber:oak,u-1,v,3,3);
        rect(c,j>=9?cream:j%4<2?gold:copper,u+1,v)
      }
    }
    c.restore()
  }
  function pennant(c){
    // A woven pennant hangs above the matching quilt.
    for(let x=-20;x<=20;x++){
      const h=47-round(abs(x)*.42),u=x-3;
      rect(c,ink,u,13,1,h+2);
      rect(c,abs(x)>17?wine:x%8===0?'#8b2436':'#9d2836',u,14,1,h);
      rect(c,copper,u,11+h,1,2);if(x%3===0)rect(c,amber,u,14+h,1,2)
    }
    for(let y of [18,21,51])rect(c,amber,-22,y,39);
    for(let j=0;j<5;j++)diamond(c,-3,36,13-j*2,[gold,wine,red,amber,wine][j]);
    speck(c,-3,36,3,gold);diamond(c,-3,36,1,cream);
    for(let s of sides)for(let j=0;j<3;j++)diamond(c,-3+s*16,28+j*7,1,copper);
    timber(c,-28,10,51,5,true);for(let x of [-28,22])diamond(c,x,12,3,amber);
  }
  function bed(c,worn){
    if(!worn)pennant(c);
    else{
      // A sun-bleached square on the wall where the old pennant hung.
      poly(c,'#ab79741e',[-23,13,17,13,17,51,-3,60,-23,51]);
      for(const x of [-23,17]){
        nail(c,x,14);line(c,'#754648',x,16,x+(x===17?-4:3),22)
      }
      for(let i=0;i<3;i++){
        const a=i*7,u=-40+a,v=32+2*i;
        line(c,walnut,u,v,u+14,v-6);
        line(c,wood,u,v+1,u+14,v-5)
      }
    }
    // Heavy wooden frame, linen rolls and layered fabric.
    for(let j=0;j<4;j++)timber(c,-32,68+j*7,65,7);
    rect(c,ink,-33,74,67,18);rect(c,'#fbd28f',-32,75,65,12);
    for(let u of [17,24]){
      oval(c,walnut,u,73,10,5);oval(c,'#d57851',u,72,9,5);
      oval(c,'#ffc883',u,71,9,4);rect(c,cream,u-5,69,6);rect(c,amber,u-2,72,7)
    }
    rect(c,'#a35348',-31,85,63,3);rect(c,'#e69a67',-31,82,63,3);
    for(let x=-31;x<=14;x++){
      const v=round(72+sin(x*.32)+.6*sin(x*.75)),h=round(18+sin(x*.4)*1.3);
      rect(c,ink,x,v,1,h+1);rect(c,(x+35)%10<3?wine:worn?'#934251':red,x,v,1,h);
      rect(c,worn?'#c76157':rose,x,v,1,3);rect(c,amber,x,v);rect(c,copper,x,v+h-4,1,2);
      if(x%3===0)rect(c,worn?copper:gold,x,v+h,1,2)
    }
    if(worn){
      for(const [x,y,w] of [[-24,77,11],[2,82,8]]){
        rect(c,plum,x,y,w,7);rect(c,'#43606a',x+1,y+1,w-2,5);
        for(let j=1;j<w;j+=3)for(const v of [0,6])rect(c,'#dcb07c',x+j,y+v,1,2)
      }
    }else for(let u of [-25,-14,-3,8]){
      diamond(c,u,81,4,copper);diamond(c,u,81,3,wine);diamond(c,u,81,1,gold)
    }
    for(let s of sides){
      const u=s*33,v=s<0?77:65;
      post(c,u,v,104-v);diamond(c,u,v-3,5,ink);diamond(c,u,v-3,3,copper);diamond(c,u,v-3,1,gold)
    }
    timber(c,-37,91,75,7,true);
    for(let x of [-33,33])nail(c,x,94)
  }
  function bucket(c){
    // An oak pail under the missing tiles. The front lip sits at 89.
    oval(c,'#182238',0,102,22,2);rect(c,'#41536e',-17,102,33);
    rect(c,'#7b9da7',-16,102,5);rect(c,'#7b9da7',12,102,4);
    for(let i=-10;i<=10;i++){
      const y=abs(i)>8?99:102;
      rect(c,ink,i,87,1,y-85);
      if(abs(i)<10)rect(c,i%5===0?walnut:i<0?'#895045':'#633642',i,87,1,y-86);
    }
    for(const v of [90,98]){
      rect(c,'#202130',-10,v,21,3);rect(c,'#5f5966',-9,v,19);
      rect(c,'#98949a',-5,v,5)
    }
    oval(c,ink,0,87,11,3);oval(c,'#b59176',0,87,10,2);
    oval(c,'#335377',0,87,9,1);rect(c,'#b2dddf',-6,87,5);
    for(const s of sides)nail(c,s*9,91)
  }
  function drip(c,t){
    const v=t%2.25;
    const u=clamp((v-1.18)/.42),y=3+u*u*84;
    rect(c,'#6d9cbb',0,0,1,2);
    if(u<1){
      const h=round(v*2+u*2);
      rect(c,'#5897b6',-1,y-h,3,1+h);
      rect(c,'#c2f8ff',0,y-h,1,h);rect(c,'#e1fbf9',0,y);
      glow(c,0,y,7,'#91f1ff',.25)
    }else if(v<1.94){
      const f=(v-1.6)/.34;
      for(const s of sides){
        rect(c,'#bde5f1',s*f*8,87,2);
        rect(c,'#baeeff',s*(2+f*6),87-6*4*f*(1-f),1,2)
      }
    }
  }
  function books(c){
    const rand=randomSeed(4782),spines=[wine,'#356462','#865054','#2f4960','#875532','#7a303d'];
    rect(c,ink,-21,32,43,68);rect(c,'#2d1827',-19,34,39,62);
    for(const x of [-19,19])post(c,x,32,72);
    for(let j=0;j<3;j++){
      const y=52+20*j;
      for(let i=0;i<8;i++){
        if(j===1&&i>2||j===2&&i<5)continue;
        book(c,-15+i*4,y,4,round(rand(9,15)),spines[floor(rand(0,spines.length))])
      }
      timber(c,-21,y,43,5)
    }
    volumes(c,-1,72);
    for(let j=0;j<3;j++){
      const u=-12+j*5,v=91-(j===1?14:10);
      rect(c,'#b17648',u,v,4,91-v);rect(c,'#f8c47a',u,v,2,91-v);
      rect(c,wine,u,86,4,2);rect(c,gold,u-1,v,5)
    }
    timber(c,-23,27,47,6,true);timber(c,-22,95,45,6,true);
    plant(c,-8,28,true);volumes(c,3,27);ivy(c,-19,28,19,-1)
  }
  function study(c){
    // Weathered vellum map with a little ridge and a dotted trail.
    rect(c,ink,-23,16,49,41);rect(c,'#a35c40',-22,17,46,38);
    rect(c,'#de9857',-20,18,42,35);rect(c,'#eab36e',-19,21,40,28);
    rect(c,'#b77d55',3,20,1,31);rect(c,'#fac880',4,20,1,31);
    line(c,'#878972',-18,41,-8,36,2);line(c,'#878972',-9,37,-4,48,2);
    for(let x of [-14,-9,-2]){
      const y=26+round(2*cos(x));
      line(c,'#8b5143',x-4,y+6,x,y);line(c,'#8b5143',x,y,x+5,y+6);
      line(c,'#fff1b6',x-1,y+2,x,y);line(c,'#fff1b6',x,y,x+2,y+2)
    }
    for(let i=0;i<10;i++)rect(c,'#a44a3c',-3+i*2,39+3*sin(i*.5),1,2);
    line(c,wine,13,33,17,37);line(c,wine,17,33,13,37);
    speck(c,13,26,4,wood);diamond(c,13,26,2,'#f9da88');
    for(let y of [14,51]){
      timber(c,-26,y,54,5,true);nail(c,-23,y+2);nail(c,24,y+2)
    }
    for(let u of [-26,26])post(c,u,77,27);
    timber(c,-31,72,63,7,true);timber(c,-23,78,47,6);nail(c,0,81);
    for(let v of [84,91]){timber(c,6,v,18,7);nail(c,15,v+3)}
    volumes(c,-27,72);
    rect(c,'#a76648',-9,70,23,2);rect(c,'#ffde9b',-9,69,20,2);rect(c,wood,-6,70,8);
    rect(c,ink,7,64,7,8);rect(c,'#2b5962',8,66,5,5);rect(c,'#6faf94',8,66,2,2);
    rect(c,copper,8,64,5);line(c,gold,10,65,2,53);
    poly(c,'#fff3c8',[1,53,6,55,9,62,3,59]);line(c,'#cc9871',2,54,6,60);
    ivy(c,-26,14,14,-1)
  }
  function lantern(c,x,y,h){
    rect(c,ink,x-3,y-2,7,2);rect(c,copper,x-2,y-2,5);
    rect(c,oak,x-1,y-h,3,h-2);rect(c,gold,x,y-h,2,h-3);
    rect(c,cream,x-1,y-h,4);rect(c,cream,x+2,y-h,1,3);rect(c,ink,x,y-h-1)
  }
  function sprite(kind,night,worn,cold){
    const key=kind+(night?'Night':'Day')+(cold?'Storm':worn?'Worn':'');
    if(cache.has(key))return cache.get(key);
    const width=widths[kind],c=sheet(width,104);
    c.translate(floor(width/2),0);
    if(kind==='dawnWindow'||kind==='loftWindow')windowFrame(c,night,kind==='loftWindow',worn,cold);
    else if(worn&&kind==='books')bucket(c);
    else if(worn&&kind==='study'){
      // The writing table has already been stripped. Nothing left on
      // the wall except a pair of hooks and the cord between them.
      for(const s of sides){
        post(c,s*23,82,22);nail(c,s*22,21);
        line(c,'#935953',s*22,22,0,31)
      }
      timber(c,-29,78,59,6);timber(c,-21,84,43,5);
      book(c,4,78,13,4,wood);book(c,2,74,14,4,moss);
      rect(c,'#dab091',-18,77,17);rect(c,'#ab805d',-17,76,12)
    }else ({mirror,nightstand,bed,books,study})[kind](c,worn);
    if(!worn)for(const p of lights[kind]||[])lantern(c,...p);
    cache.set(key,c.canvas);return c.canvas
  }
  function draw(c,kind,x,y,t,n=0,keeper=null,worn=false,cold=false){
    if(!Object.hasOwn(widths,kind))return;
    const w=widths[kind],left=-floor(w/2);
    c.save();c.translate(round(x),round(y)-104);
    c.beginPath();c.rect(-64,0,128,104);c.clip();
    c.drawImage(sprite(kind,cold,worn,cold),left,0);
    if(kind==='dawnWindow'||kind==='loftWindow'){
      if(!cold&&n>0){c.globalAlpha=n;c.drawImage(sprite(kind,true,worn,false),left,0);c.globalAlpha=1}
      const full=kind==='dawnWindow',p=full?1:.7;
      if(cold){
        for(let i=0;i<12;i++){
          const y=25+((i*71+t*(28+i%4*9))%40),u=((i*17)%25-12)*p;
          if(!full&&y>=48)continue;
          rect(c,'#acdeef73',u,y,1,5);rect(c,'#e1fcffad',u,y+4)
        }
        glow(c,0,49,65*p,'#6bb4d6',.32,63)
      }
      glow(c,0,48,54*p,'#ff842d',.49*(1-n),61);
      glow(c,0,48,50*p,'#638cff',.43*n,64);
      c.globalCompositeOperation='lighter';
      for(let i=0;i<3;i++){
        const u=(i*15-19)*p,v=6*p,drift=sin(.37*t+i)*2.4;
        c.globalAlpha=(.07+.014*sin(t*.45+i))*(1-.3*n);
        poly(c,n>.5?'#8eabfa':'#ffd36b',[u,42,u+v,42,u+v+34+drift,104,u+24+drift,104])
      }
      c.globalAlpha=1;c.globalCompositeOperation='source-over';
      glow(c,22,102,43,'#ffa345',.31*(1-n),9)
    }else if(kind==='books'&&cold){
      drip(c,t)
    }else if(kind==='bed'){
      if(worn)c.translate(-6,0);
      tabby(c,t,keeper?keeper.x-x+17:100,keeper?keeper.y-y:100);
      if(worn)c.translate(6,0);
      glow(c,-24,69,28,'#ff9427',.17+.025*sin(t*7.6))
    }else if(kind==='mirror'){
      glow(c,0,19,16,'#ff8919',.51+.13*sin(2.2*t));
      glow(c,0,60,27,'#c888df',.16,38);
      for(let s of sides){
        const shine=sin(t*1.8+s*2.2);
        if(shine>.8)speck(c,22*s,67+18*s,(shine-.8)*12,cream)
      }
    }
    if(worn&&kind==='nightstand'){
      const k=sin(t*7.6)*.35+cos(t*14)*.23;
      rect(c,'#ff681c',-2,68,3,3);rect(c,'#ffce4a',-1+k,66,1,4);
      rect(c,cream,-1,68,1,2);
      glow(c,-1,68,34,'#ff6e29',.57+k*.08);
      glow(c,-1,68,10,'#ffc03b',.81)
    }
    if(!worn)for(const [u,v,h] of lights[kind]||[]){
      const k=sin(t*7.6+u)*.46+cos(t*14-u)*.35,b=v-h-3;
      rect(c,'#ff681c',u-1,b-1,3,3);rect(c,'#ffb328',u+k,b-2,1,4);
      rect(c,'#ffffcd',u,b,1,2);
      glow(c,u,b,40,'#ff6819',.37+k*.03,43);
      glow(c,u,b,13+k*2,'#ffad26',.82);
      glow(c,u,v,16,'#ff7d16',.24,4)
    }
    c.restore()
  }
  window.loftArt={draw,has:kind=>Object.hasOwn(widths,kind)}
})();
