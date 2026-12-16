'use strict';
// A short row of temporary structures between the permanent shop doors.
// Bake joinery and stitched cloth once per design. Only embers, the cook
// fire, rising steam and lanterns move. Coordinates are in street pixels.
window.streetArt=(()=>{
  const quiet=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  const edge='#16142b',night='#2c2541',plum='#53314c',wood='#884039',
    oak='#b85d3e',flax='#f49f59',brass='#ffd376',ivory='#fff3bf',linen='#ffe6b1',
    green='#30776e',mint='#7debbe',jade='#174650',wine='#852f41',red='#e34a3c',
    sides=[-1,1],atlas=new Map();
  // Each route brings its own building materials, cargo and dye.
  const dye=[
    null,[wine,red,'#ffbd5a'],['#1c4659','#2f9387','#99ffe2'],
    ['#69304f','#cf526c','#ffa9a0'],['#4c3651','#ce7a35','#ffe18f'],
    ['#223461','#467fba','#9addff'],['#482b5c','#ae5499','#ffbde6']
  ];
  function stamp(z,key,x,r,top,paint){
    let img=atlas.get(key);
    if(!img){
      const b=sheet(2*r+1,218-top);b.translate(r,-top);
      paint(b);img=b.canvas;atlas.set(key,img)
    }
    z.drawImage(img,x-r,top)
  }
  function gem(z,x,y,r,col){
    poly(z,col,[x-r,y,x,y-r,x+r,y,x,y+r+1])
  }
  function post(z,x,y,h){
    rect(z,edge,x-2,y,5,h);rect(z,wood,x-1,y,3,h-1);
    rect(z,oak,x-1,y,1,h-2);rect(z,flax,x-1,y+3,1,5);
    for(const v of [y+2,y+h-6]){
      rect(z,night,x-3,v,7,4);rect(z,oak,x-2,v+1,5,2);rect(z,brass,x-2,v+1,3)
    }
  }
  function counter(z,x,y,w,h){
    for(const u of [x+3,x+w-6]){
      rect(z,edge,u-1,y,5,h);rect(z,wood,u,y,3,h-1);rect(z,oak,u,y+5,1,h-7)
    }
    rect(z,edge,x,y,w,6);rect(z,oak,x+1,y+1,w-2,3);
    rect(z,flax,x+1,y+1,w-2);rect(z,wood,x+3,y+3,w-5);
    for(let i=3;i<w-2;i+=6)rect(z,brass,x+i,y+2)
  }
  function pottery(z,x,y,full){
    oval(z,edge,x,y-5,8,6);oval(z,night,x,y-5,7,5);
    oval(z,'#876078',x-2,y-5,4,3);oval(z,plum,x,y-4,5,3);
    rect(z,oak,x-4,y-2,8);rect(z,linen,x-5,y-5,2);
    oval(z,edge,x,y-8,8,3);oval(z,flax,x,y-8,7,2);
    oval(z,full?'#f37b36':plum,x,y-8,6,1);
    if(full){
      rect(z,brass,x-3,y-9,3);rect(z,mint,x+1,y-8,2);rect(z,ivory,x-1,y-8);
      rect(z,red,x+4,y-9)
    }
    line(z,edge,x+4,y-9,x+9,y-17,2);line(z,flax,x+4,y-9,x+9,y-17);
    rect(z,ivory,x+8,y-16,1,2)
  }
  function loaves(z,x,y){
    for(const [i,j] of [[-5,-2],[4,-2],[0,-6]]){
      const u=x+i,v=y+j;
      oval(z,plum,u,v,5,3);oval(z,oak,u,v,4,2);rect(z,flax,u-3,v-1,7,2);
      for(let k of [-2,1])line(z,ivory,u+k,v,u+k+1,v-2)
    }
  }
  function produce(z,x,y,main,tint){
    oval(z,edge,x,y-1,10,3);
    for(const [i,j] of [[0,-8],[-3,-5],[4,-5],[-6,-2],[0,-2],[6,-2]]){
      oval(z,wine,x+i,y+j,3,3);oval(z,main,x+i,y+j-1,2,2);
      rect(z,tint,x+i-1,y+j-2,2);rect(z,ivory,x+i-1,y+j-2);
      rect(z,green,x+i+1,y+j-4,2,2);rect(z,mint,x+i+2,y+j-4)
    }
    rect(z,edge,x-10,y,21,4);rect(z,oak,x-9,y+1,19,2);
    for(let j=-8;j<=8;j+=4)rect(z,flax,x+j,y+1,2)
  }
  function kitchen(z,n,bell){
    // The arch leaves a 44px well open for a restored fountain.
    oval(z,'#130f2bbd',0,214,48,2);
    for(const side of sides){
      post(z,side*38,153,61);
      line(z,edge,side*37,185,side*21,168,3);
      line(z,oak,side*38,185,side*22,168);
      gem(z,side*38,150,4,edge);gem(z,side*38,150,2,brass)
    }
    rect(z,edge,-36,153,73,4);rect(z,flax,-35,154,70);
    // A patched indigo awning in lean weeks. Extra fabric in market days.
    const a=n?green:'#625371',b=n?jade:'#3e324e',stripe=n?mint:'#a88795';
    poly(z,edge,[-35,152,35,152,47,167,45,172,-45,172,-47,167]);
    for(let i=0;i<9;i++){
      const x=-33+i*7.4,u=-45+i*10;
      poly(z,i%2?b:a,[x,154,x+6,154,u+9,167,u,167]);
      line(z,stripe,x,154,u,166);
      line(z,edge,u,168,u+9,168);
      const cut=!n&&(i===1||i===7)?169:175;
      poly(z,edge,[u,167,u+10,167,u+9,cut-3,u+5,cut,u+1,cut-3]);
      poly(z,i%2?b:a,[u+1,167,u+9,167,u+8,cut-4,u+5,cut-1,u+2,cut-4]);
      if(cut>169){
        line(z,flax,u+1,169,u+5,172);line(z,brass,u+5,172,u+9,169);
        if(n)rect(z,ivory,u+5,168,1,2)
      }
    }
    rect(z,night,-46,165,93,3);rect(z,n?flax:oak,-45,166,91);
    rect(z,wood,-34,153,69,2);rect(z,n?brass:oak,-34,153,69);
    if(!n){
      line(z,night,-30,158,-25,160,2);rect(z,oak,-29,157,1,3);rect(z,oak,-26,158,1,4)
    }
    // An open-shell sign with a ladle instead of lettering.
    gem(z,0,161,11,edge);gem(z,0,161,9,oak);gem(z,0,161,8,brass);gem(z,0,161,7,n?wine:night);
    poly(z,ivory,[-5,161,5,161,2,165,-2,165]);rect(z,ivory,-2,165,5);
    line(z,ivory,1,161,4,157);rect(z,flax,-3,158,1,2);rect(z,flax,-1,157,1,3);
    if(n===2)for(const s of sides){
      const x=s*29;
      for(let j=0;j<3;j++){
        const u=x+s*(j*3-3),y=178+j%2*3;
        line(z,edge,u,173,u,y);oval(z,plum,u,y,2,3);oval(z,red,u,y-1,1,2);
        rect(z,flax,u-1,y-2);rect(z,mint,u,y-4)
      }
    }
    // Keep the pots on the left. At feast time the long board carries
    // extra food, with a blue runner and a patterned gold hem.
    counter(z,-46,201,24,13);counter(z,22,201,25,13);
    if(!bell){
      counter(z,-23,201,46,13);rect(z,edge,-12,201,25,12);rect(z,b,-11,201,23,11);
      rect(z,a,-10,201,19,10);rect(z,flax,-11,209,23);
      for(let i=-8;i<=8;i+=4)gem(z,i,206,1,n?brass:oak);
      if(n===2){produce(z,-10,197,red,flax);loaves(z,10,200)}
      if(n===1)loaves(z,0,200)
    }
    pottery(z,-34,200,n>0);
    if(n){
      produce(z,33,197,n===2?'#ff872b':red,n===2?brass:flax);
      if(n===2){loaves(z,bell?33:18,213);produce(z,bell?-32:-25,211,red,flax)}
    }else{
      // Stacked, empty bowls and a single spoon.
      for(let i=0;i<3;i++){
        const y=198-i*3;
        oval(z,edge,35,y,6,3);oval(z,linen,35,y,5,2);oval(z,plum,35,y-1,4,1)
      }
      line(z,oak,24,200,30,197,2)
    }
    rect(z,edge,-41,207,15,6);rect(z,red,-39,209,11,3);
    rect(z,flax,-38,210,5);rect(z,brass,-31,209,2)
  }
  function market(c,t,v,bell){
    const supply=v.scarce?0:v.plenty?2:1,fire=v.poor?.25:v.bright?1:.63;
    stamp(c,'market'+supply+Number(bell),565,50,145,z=>kitchen(z,supply,bell));
    glow(c,531,208,19,'#ff641c',fire*(.83+.11*sin(8*t)));
    if(v.bright&&!v.poor)glow(c,566,165,29,'#ffb54c',.34);
    for(let i=0;i<3;i++){
      const f=(i*.37+t*.84)%1,x=527+i*4,y=211-f*(v.poor?3:6);
      rect(c,i%2?brass:flax,x,y,2,2)
    }
    for(let j=0;j<(supply?3:1);j++)for(let k=0;k<3;k++){
      const f=(t*.65+j*.31+k*.045)%1,x=530+4*(j-1)+sin(t*4+f*6+j)*2;
      rect(c,f<.5?'#fff4bc9b':'#fff4d963',x,190-f*(supply===2?22:15),1,2)
    }
  }
  function pipes(z,x,y,col){
    for(let i=0;i<5;i++){
      const u=x-6+i*3,h=15-2*i;
      rect(z,edge,u-1,y-h-1,4,h+2);rect(z,oak,u,y-h,2,h);rect(z,col,u,y-h,1,h-2);
      rect(z,ivory,u-1,y-h,3)
    }
    rect(z,wood,x-7,y-5,15,3);rect(z,flax,x-7,y-4,14)
  }
  function crest(z,id){
    const [deep,cloth,tip]=dye[id];
    // The loom, roof profile and wares all have a home port.
    for(const s of sides){
      post(z,s*21,166,43);gem(z,s*21,165,4,edge);gem(z,s*21,165,2,tip)
    }
    if(id===1){
      // A foundry beam and a little cast bell with the shift ribbon.
      rect(z,edge,-24,161,49,6);rect(z,oak,-23,162,47,3);rect(z,brass,-21,162,43);
      for(const x of [-17,14]){
        rect(z,deep,x,164,4,21);rect(z,cloth,x,164,2,18);rect(z,tip,x,165,4,2)
      }
      oval(z,edge,0,172,7,7);oval(z,oak,0,172,6,6);
      poly(z,edge,[-7,172,7,172,10,181,-10,181]);
      poly(z,oak,[-6,171,6,171,8,180,-8,180]);
      line(z,tip,-3,168,-5,179,2);rect(z,flax,-6,176,13);
      rect(z,edge,-10,180,21,4);rect(z,tip,-9,181,19);rect(z,flax,-9,182,19);
      oval(z,edge,0,185,3,2);rect(z,tip,-1,184,3,2)
    }else if(id===2){
      // Twin reed finials and a tide mill wheel.
      poly(z,edge,[-26,170,-16,159,0,153,16,159,26,170]);
      poly(z,deep,[-24,169,-15,160,0,155,15,160,24,169]);
      for(const s of sides){
        line(z,tip,0,155,s*14,160);line(z,cloth,s*14,160,s*23,168,2);
        oval(z,cloth,s*20,176,3,6);rect(z,tip,s*20,173,1,6)
      }
      oval(z,edge,0,177,11);oval(z,cloth,0,177,9);oval(z,deep,0,177,7);
      for(let j=0;j<8;j++)line(z,tip,0,177,round(cos(j*PI/4)*9),177+round(sin(j*PI/4)*9));
      gem(z,0,177,3,edge);gem(z,0,177,2,brass)
    }else if(id===3){
      // A ribbed shell with a pearl in its throat.
      for(const s of sides){
        poly(z,edge,[s*25,180,s*22,157,s*11,149,0,175]);
        poly(z,deep,[s*23,178,s*21,158,s*12,152,0,176]);
        line(z,cloth,s*13,154,s*21,174,2);
        line(z,tip,s*12,154,s*17,172)
      }
      oval(z,edge,0,169,12,16);oval(z,cloth,0,169,10,14);oval(z,deep,0,171,8,12);
      oval(z,plum,0,175,6,8);oval(z,tip,0,175,5,7);oval(z,ivory,-1,173,2,4);
      gem(z,0,157,3,brass)
    }else if(id===4){
      // A stepped granary with a gold noon disc.
      for(let j=0;j<3;j++){
        const x=26-j*5,y=166-j*5;
        rect(z,edge,-x,y,x*2+1,7);rect(z,deep,-x+1,y+1,x*2-1,5);
        rect(z,tip,-x+1,y+1,x*2-1)
      }
      for(let i=0;i<12;i++){
        const u=cos(i*PI/6),v=sin(i*PI/6);
        line(z,cloth,u*11,167+v*11,u*14,167+v*14,2)
      }
      oval(z,edge,0,167,11);oval(z,tip,0,167,9);oval(z,cloth,0,167,7);gem(z,0,167,6,ivory)
    }else if(id===5){
      // The upturned prow of a ferry with baskets of silver fish.
      poly(z,edge,[-30,157,-19,163,19,163,30,157,24,172,-24,172]);
      poly(z,deep,[-28,160,-19,165,19,165,28,160,23,171,-23,171]);
      rect(z,tip,-23,169,47);rect(z,cloth,-24,167,49);
      for(let j=-1;j<=1;j++){
        const u=13*j,y=j===0?177:181;
        line(z,edge,u,171,u,y);
        oval(z,edge,u,y,5,6);oval(z,cloth,u,y,4,5);oval(z,tip,u,y,2,4);
        rect(z,ivory,u-1,y-2,1,4);rect(z,flax,u-3,y+5,7)
      }
    }else{
      // A humming organ with a roof like a row of open pipes.
      for(let j=-4;j<=4;j++){
        const y=153+3*abs(j),u=j*4;
        rect(z,edge,u-2,y,5,29-abs(j)*3);rect(z,cloth,u-1,y,3,28-abs(j)*3);
        rect(z,tip,u-1,y,1,28-abs(j)*3);rect(z,ivory,u-2,y,5);
        rect(z,deep,u,y+4,2,5)
      }
      rect(z,edge,-22,178,45,4);rect(z,tip,-21,179,43)
    }
    counter(z,-25,199,51,14);
    rect(z,edge,-14,201,29,13);rect(z,deep,-13,201,27,11);
    for(let i=-10;i<=10;i+=5){gem(z,i,206,2,cloth);rect(z,tip,i,206)}
    rect(z,tip,-13,210,27);
    for(const s of sides){
      const x=12*s;
      if(id===4)loaves(z,x,198);
      else if(id===6)pipes(z,x,197,tip);
      else if(id===5){
        oval(z,edge,x,196,8,3);oval(z,cloth,x,195,7,2);
        rect(z,tip,x-4,194,9);rect(z,edge,x-5,195);
        poly(z,tip,[x+5,195,x+9,191,x+9,199])
      }else for(let j=-1;j<=1;j++){
        const u=x+5*j,y=195+(j%2)*2;
        oval(z,edge,u,y,3,4);oval(z,cloth,u,y,2,3);
        rect(z,tip,u-1,y-2,1,3);rect(z,flax,u-1,y-4,3);rect(z,ivory,u-1,y-1)
      }
    }
  }
  function loft(z,id,roof=false){
    const [deep,cloth,tip]=dye[id];
    if(roof)rect(z,edge,-11,166,48,18);
    else{
      oval(z,'#120d28b0',12,214,28,2);
      rect(z,edge,-12,166,49,48);rect(z,wood,-11,169,47,43);
      for(let j=183;j<212;j+=5){
        rect(z,plum,-11,j,47);rect(z,oak,-11,j+1,47)
      }
      for(const x of [-11,10,35])post(z,x,172,42)
    }
    poly(z,edge,[-17,170,-7,157,30,157,41,170]);
    for(let j=0;j<3;j++){
      const y=159+3*j;
      rect(z,deep,-8-j*3,y,40+j*6,4);
      rect(z,cloth,-8-j*3,y,40+j*6);
      for(let i=0;i<=5+j;i++)rect(z,edge,-8-j*3+i*7+j%2,y,1,3)
    }
    rect(z,edge,-17,168,59,3);rect(z,tip,-16,169,57);
    rect(z,night,-9,172,43,11);rect(z,flax,-9,182,43);
    if(roof)return;
    rect(z,edge,-9,186,19,25);rect(z,night,-8,187,16,23);
    rect(z,flax,-9,186,18);rect(z,tip,-8,187,1,23);
    for(let j=0;j<3;j++){
      rect(z,plum,-12-j,210+j*2,25+2*j,2);rect(z,oak,-11-j,210+j*2,23+2*j)
    }
    rect(z,edge,14,188,19,13);rect(z,deep,15,189,17,11);
    for(let i=0;i<5;i++)rect(z,cloth,16+i*3,189,1,11);
    rect(z,tip,14,200,19);
    if(id===2)for(let y of [199,197,195])rect(z,ivory,9,y,3);
    if(id===4){
      rect(z,wood,27,196,6,4);rect(z,brass,26,196,8);
      rect(z,mint,29,192,1,4);rect(z,mint,27,191,3,2);rect(z,green,30,193,3,2)
    }
  }
  function shelter(z,id,home){
    const [deep,cloth,tip]=dye[id];
    if(home)loft(z,id);
    else{
      oval(z,'#140e27ab',11,214,32,2);
      // A sail tied to a luggage cart, with a memento hung under the flap.
      line(z,edge,3,180,36,211);post(z,1,177,38);
      poly(z,edge,[-28,210,-12,182,1,178,20,210]);
      poly(z,deep,[-25,209,-11,183,0,180,17,209]);
      poly(z,cloth,[-25,209,-11,183,0,180,-12,209]);
      poly(z,edge,[-10,209,1,184,15,209]);
      line(z,tip,-25,209,-11,183);line(z,tip,-11,183,1,179);
      line(z,tip,1,179,19,209);line(z,tip,-12,209,0,181);
      for(let j=0;j<4;j++)rect(z,flax,-19+j*2,198-j*4,4);
      rect(z,night,-26,209,45,4);rect(z,cloth,-24,210,40);
      // A bundle of bedding, a patched valise and a tin cup.
      oval(z,edge,31,201,10,4);rect(z,linen,24,199,14,4);
      oval(z,plum,39,201,3);oval(z,flax,39,201,2);rect(z,night,39,201);
      rect(z,wood,34,199,2,4);
      rect(z,edge,22,204,21,11);rect(z,oak,23,205,19,9);rect(z,wood,23,208,19,5);
      for(let x of [25,37]){rect(z,night,x,204,2,11);rect(z,brass,x,207,2,2)}
      rect(z,flax,29,205,5,3);rect(z,ivory,29,205,5);
      rect(z,night,-1,210,6,5);rect(z,linen,0,211,4,3);rect(z,plum,0,211,4);
    }
    if(id===1){
      // The little coat from Bellwake.
      rect(z,oak,-8,188,18);rect(z,edge,-6,189,13,6);rect(z,edge,-4,189,9,13);
      rect(z,red,-5,190,11,4);rect(z,red,-3,190,7,11);
      rect(z,ivory,-3,199,7);rect(z,ivory,-2,190,5);rect(z,brass,0,193,1,4)
    }else if(id===2){
      for(const s of sides){
        rect(z,wood,s*4-4,195,9,9);rect(z,linen,s*4-3,196,7,7);
        for(let i=0;i<3;i++)rect(z,plum,s*4-2,197+i*2,4)
      }
      rect(z,red,0,195,1,12)
    }else if(id===3){
      oval(z,plum,1,198,6,8);oval(z,tip,1,198,4,6);oval(z,ivory,0,197,2,3)
    }else if(id===4){
      oval(z,wood,1,201,7,8);oval(z,linen,1,201,6,7);
      rect(z,oak,-2,193,7,2);gem(z,1,201,4,wood);gem(z,1,201,2,tip)
    }else if(id===5){
      for(const x of [-3,3,9]){
        rect(z,edge,x-3,200,6,8);rect(z,oak,x-2,201,3,6);
        rect(z,oak,x-3,205,3,2);rect(z,tip,x-2,201,4)
      }
    }else pipes(z,0,205,tip);
    if(!home){
      oval(z,edge,-10,210,7,5);oval(z,deep,-10,210,6,4);rect(z,tip,-14,208,5);
      line(z,tip,-10,207,-6,203,2);rect(z,flax,-10,207,2,6)
    }
  }
  function windows(c,settled,poor,t){
    // Each family keeps one pane. Paint the lights separately so a new
    // combination of neighbors never allocates another building plate.
    for(let id=1;id<=6;id++){
      const x=852+id*7,lit=settled&1<<id;
      rect(c,lit?dye[id][1]:plum,x,173,5,8);
      if(!lit)continue;
      rect(c,poor?oak:brass,x+1,174,3,6);rect(c,poor?flax:ivory,x+2,175,1,5);
      rect(c,wood,x,177,5);
      glow(c,x+2,177,11,'#ff772a',poor?.14:.47+.07*sin(3*t+id))
    }
  }
  function ward(z){
    // Temporary bracing across the gate, with a sling of splints, water
    // and clean dressings to one side of the work.
    for(let i=0;i<3;i++){
      const x=5+i*6;
      line(z,edge,x,211,x+14,175,5);line(z,wood,x+1,211,x+15,176,3);
      line(z,flax,x+1,211,x+15,176)
    }
    for(const y of [183,194]){
      const x=13-(y-183)/3;
      rect(z,edge,x,y,23,5);rect(z,oak,x+1,y+1,21,3);rect(z,flax,x+1,y+1,21);
      for(let i=4;i<22;i+=5)rect(z,night,x+i,y+2)
    }
    post(z,-12,172,42);
    rect(z,edge,-24,175,25,3);rect(z,oak,-23,176,23);
    poly(z,edge,[-22,178,-2,178,-2,193,-12,199,-22,193]);
    poly(z,linen,[-21,178,-3,178,-3,192,-12,197,-21,192]);
    rect(z,green,-21,179,19,2);
    poly(z,jade,[-12,190,-19,188,-19,183,-14,185]);
    poly(z,green,[-12,190,-8,183,-5,182,-6,187]);
    rect(z,jade,-12,188,1,5);
    counter(z,-22,205,38,10);
    rect(z,edge,-21,202,32,4);rect(z,ivory,-20,203,30,2);
    rect(z,linen,-3,203,11,8);rect(z,green,-3,208,11);
    for(const x of [-17,-10]){oval(z,plum,x,199,4);oval(z,linen,x,199,3);oval(z,oak,x,199,1)}
    for(const x of [21,29]){
      rect(z,edge,x,205,7,9);rect(z,green,x+1,206,5,7);rect(z,mint,x+1,206,2,6);
      rect(z,brass,x+2,203,3,3)
    }
  }
  const strings=[[205,94],[370,140],[570,140],[735,98]];
  function garland(z,span){
    for(const side of sides){
      const x=side*span/2;
      rect(z,edge,x-1,102,3,66);rect(z,oak,x,103,1,63);
      for(const y of [107,152]){rect(z,edge,x-2,y,5,3);rect(z,brass,x-1,y+1,3)}
      gem(z,x,102,4,edge);gem(z,x,102,2,brass)
    }
    for(let j=0;j<span;j++){
      const f=j/span,y=102+round(f*(1-f)*71);
      rect(z,edge,j-span/2,y);
      if(j%5<3)rect(z,flax,j-span/2,y+1)
    }
    for(let i=1;i<=7;i++){
      const f=i/8,x=round(span*f)-span/2,y=107+round(f*(1-f)*71)+i%2*6;
      rect(z,night,x,y-5-i%2*6,1,9+i%2*6);
      oval(z,edge,x,y+5,5,7);oval(z,i%2?red:green,x,y+5,4,6);
      oval(z,i%2?brass:mint,x,y+5,2,5);rect(z,ivory,x-1,y+2,2,6);
      rect(z,oak,x-3,y-1,7);rect(z,brass,x-3,y+11,7);rect(z,flax,x,y+12,1,3)
    }
  }
  function party(c,cam,w,t,v){
    // Pairs of wires tied to the taller roofs leave the bell and shop
    // crests visible. Each floating wish follows the wind as it rises.
    for(const [x,span] of strings){
      if(abs(x-cam)>w/2+span/2+12)continue;
      stamp(c,'lights'+span,x,span/2+5,96,z=>garland(z,span));
      for(let i=1;i<=7;i++){
        const f=i/8,u=x+round(span*f)-span/2,y=112+round(f*(1-f)*71)+i%2*6;
        glow(c,u,y,15,i%2?'#ff772a':'#58eccc',.57+.07*sin(t*4+i))
      }
    }
    for(let i=0;i<33;i++){
      const f=(i*.37+t*(.049+i%3*.01))%1,x=43+(i*203)%930+12*sin(i+t*.67),y=197-155*f;
      if(abs(x-cam)>w/2+10||f>.95||f<.04)continue;
      const power=sin(f*PI);
      if(i%4===0&&v.bright){
        rect(c,red,x-2,y-5,6,6);rect(c,brass,x-1,y-4,4,4);rect(c,ivory,x,y-3,2,2);
        rect(c,night,x-1,y+1,4);glow(c,x,y-1,14,'#ff772a',.75*power)
      }else{
        rect(c,brass,x,y);glow(c,x,y,6,'#ffb54c',power*.47)
      }
    }
  }
  // Ione hangs a knot for each record on the western rail. A lantern
  // replaces it when the keeper tells her. Leave space for the seventh.
  function ferryLine(c,t,f,poor){
    for(const x of [-106,-41]){
      rect(c,'#241929',x-2,154,5,61);rect(c,'#7c4636',x-1,156,3,55);
      rect(c,'#cd8450',x-1,157,1,52);rect(c,'#f6c37e',x-2,154,5,2)
    }
    const y=x=>158+Math.round(8*Math.sin((x+106)*Math.PI/65));
    for(let x=-106;x<=-41;x++){
      rect(c,'#382133',x,y(x),1,2);rect(c,'#bb7951',x,y(x),1)
    }
    for(let i=1;i<=7;i++){
      const x=-106+i*8,h=y(x),bit=1<<i;
      if(i===7?f.told!==126:!(f.found&bit))continue;
      const lit=i===7||f.told&bit,dx=Math.round(Math.sin(t*1.6+i));
      rect(c,'#502131',x-1,h,3,6);rect(c,'#fc7552',x,h,1,4);
      rect(c,'#ba3931',x+dx,h+5,2,5);rect(c,'#fdb36f',x+dx,h+6,1,1);
      if(!lit)continue;
      const flame=i===7?'#9bfff0':'#ffcb67';
      rect(c,'#392035',x-3,h+3,7,8);rect(c,'#aa6039',x-2,h+2,5,10);
      rect(c,poor?'#5a3332':flame,x-2,h+4,5,5);
      if(!poor){
        glow(c,x,h+6,11,flame,.29+.06*Math.sin(t*3+i));
        rect(c,'#fffad0',x-1,h+5,2,3)
      }
    }
  }
  function draw(c,cam,w,t,g,v){
    if(!v||v.alarm||g.drop?.raid?.defense)return;
    if(quiet?.matches)t=1.25;
    const show=(x,r)=>abs(x-cam)<w/2+r;
    c.save();c.translate(-cam,0);
    if(v.festival&&!v.poor)party(c,cam,w,t,v);
    if(g.realm?.ferry?.found&&show(-74,38))ferryLine(c,t,g.realm.ferry,v.poor);
    if(v.guest&&dye[v.guest]&&show(368,42)){
      stamp(c,'trade'+v.guest,368,34,145,z=>crest(z,v.guest));
      glow(c,368,178,27,dye[v.guest][2],v.poor?.07:.31+.05*sin(t*2))
    }
    if(g.campaign?.town){
      if(show(534,48))townHall.market(c,t,v)
    }else if(show(565,54))market(c,t,v,!!g.haven?.bell);
    if(v.damage&&show(746,46))stamp(c,'repairs',746,39,169,ward);
    if(v.victory&&!v.damage&&show(755,45)){
      for(const s of sides){
        const x=755+s*25;
        rect(c,edge,x-1,173,3,42);rect(c,oak,x,173,1,41);
        gem(c,x,173,5,edge);gem(c,x,173,3,brass);gem(c,x,173,1,ivory);
        for(let i=0;i<13;i++){
          const y=178+sin(i*.41+t*3)*1.5;
          rect(c,i%2?green:jade,x+s*i,y,1,13-floor(i*.78));rect(c,flax,x+s*i,y)
        }
        if(!v.poor)glow(c,x,173,15,'#ffb54c',.51)
      }
    }
    if(v.refuge&&dye[v.refuge]&&show(866,46)){
      const settled=g.realm?.hearth?.settled,home=!!(settled&1<<v.refuge);
      stamp(c,(home?'loft':'camp')+v.refuge,866,44,home?154:174,z=>shelter(z,v.refuge,home));
      if(settled){
        // An arriving family pitches a tent just below the shared loft.
        if(!home)stamp(c,'roof',866,44,154,z=>loft(z,1,true));
        windows(c,settled,v.poor,t)
      }
      glow(c,866,198,19,'#ff772a',v.poor?.13:.42+.06*sin(t*3))
    }
    c.restore()
  }
  return {draw}
})();
