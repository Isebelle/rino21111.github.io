'use strict';
// The selected piece hovers over the smith's anvil. Bake the stonework and
// metal once, leaving only the coals, item and strike particles to animate.
const temperBench=(()=>{
  const w=204,h=170,iron='#1b1321';
  let wall,bench;
  function workshop(){
    const z=sheet(w,h),rng=randomSeed(1731);
    rect(z,'#171120',0,0,w,h);
    for(let row=0;row<13;row++){
      for(let x=row%2?-13:0;x<w;x+=25){
        const y=row*10;
        rect(z,ink('#231828','#412935',rng()),x,y,24,9);
        rect(z,'#74505177',x+1,y,20);
        for(let j=0;j<5;j++)rect(z,'#110f202a',x+rng(1,21),y+rng(2,9),2)
      }
    }
    // A deep arch with dark mortar, edged on the inside by reflected fire.
    oval(z,iron,102,75,62,61);rect(z,iron,40,75,125,60);
    for(let j=0;j<15;j++){
      const x=PI+j*PI/15,y=x+PI/15-.018;
      const at=(a,r)=>[102+r*cos(a),75+r*sin(a)];
      poly(z,ink('#382638','#56313a',rng()),[...at(x,45),...at(y,45),...at(y,60),...at(x,60)]);
      line(z,'#805049',...at(x,59),...at(y,59));
      line(z,'#ac5842',...at(x,45),...at(y,45))
    }
    poly(z,'#805048',[93,16,111,16,108,37,96,37]);
    poly(z,'#442432',[94,17,110,17,107,35,97,35]);
    poly(z,'#ffae5b',[102,20,105,26,102,32,99,26]);
    for(const side of [-1,1]){
      const x=side<0?42:147;
      for(let j=0;j<5;j++){
        const y=75+j*11;
        rect(z,j%2?'#5e333b':'#462737',x,y,16,10);
        rect(z,'#b35840',x,y,16);
        rect(z,'#d67345',x+(side<0?14:0),y+1,2,9)
      }
      for(const off of [70,82]){
        const u=102+side*off,end=off===70?57:77;
        for(let y=0;y<end;y+=7){
          rect(z,iron,u-2,y,5,6);
          rect(z,'#68404c',u-side,y+1,1,4);
          rect(z,'#a36758',u,y+4,2);
          rect(z,'#2c192a',u,y+5,1,4)
        }
        line(z,'#704451',u,end,u+side*6,end+24,2);
        line(z,'#321f2e',u,end,u-side*6,end+25,2);
        rect(z,'#c47b51',u,end+4,2,2)
      }
    }
    for(let j=0;j<160;j++){
      const x=floor(rng(9,190)),y=floor(rng(128,161));
      rect(z,j%3?'#342032':'#4f302d',x,y,rng(4,12),2)
    }
    // Cold blue steel and coal blooms catch the last orange light.
    for(let side of [-1,1]){
      const x=102+side*67;
      for(let j=0;j<3;j++){
        const u=x+j*side*3,v=138-j*5;
        rect(z,iron,u-11,v-1,24,7);
        rect(z,'#46435b',u-10,v,22,4);rect(z,'#86626c',u-9,v,20);
        rect(z,'#d9885e',u-side*10,v,3);rect(z,'#94574d',u-side*10,v+1,1,3)
      }
    }
    wall=z.canvas
  }
  function anvil(){
    const z=sheet(w,h),rng=randomSeed(542);
    rect(z,'#8a2e24',57,117,91,9);
    for(let j=0;j<60;j++){
      const x=floor(rng(57,146)),y=floor(rng(114,122));
      rect(z,j%3?'#eb5628':'#7a282d',x,y,3,5);
      rect(z,j%3?'#ffbd57':'#f56e2d',x,y,2)
    }
    rect(z,iron,49,123,107,8);rect(z,'#b95032',50,123,105,1);
    for(let j=0;j<10;j++){
      const x=54+10*j;
      rect(z,'#602d32',x,125,9,4);rect(z,'#9c4435',x,125,6);
      if(j%3)rect(z,'#dc8856',x+2,125,2)
    }
    oval(z,'#100d1cd9',102,145,67,13);
    rect(z,iron,74,122,56,25);oval(z,iron,102,147,28,6);
    for(let x=76;x<129;x+=4){
      const len=23-abs(x-102)*.17;
      rect(z,ink('#512839','#2b1c2a',rng()),x,126,3,len);
      rect(z,'#8c4b3f',x,127,1,rng(4,len))
    }
    oval(z,'#4a2732',102,124,28,6);oval(z,'#c77649',102,123,27,5);
    for(let j=-3;j<=3;j++){
      const y=138-round(j*j*.32);
      rect(z,iron,98+j*8,y,8,6);rect(z,'#865445',98+j*8,y,8,1);rect(z,'#ab755b',101+j*8,y+2,2,2)
    }
    poly(z,iron,[56,99,79,99,79,94,134,94,134,105,117,110,117,115,126,121,126,125,80,125,80,121,88,114,88,110,69,107]);
    poly(z,'#593b52',[60,100,80,100,80,96,132,96,132,104,115,109,115,116,124,122,82,122,90,115,90,108,70,105]);
    poly(z,'#30263d',[73,103,132,102,113,109,113,117,120,121,86,121,93,115,93,109]);
    rect(z,'#f58a54',80,95,53,2);rect(z,'#ffdd99',82,95,43);
    rect(z,'#b46457',81,99,49);rect(z,'#956259',83,121,40);
    line(z,'#e38752',59,100,79,100);line(z,'#b1624e',70,106,88,109);
    line(z,'#b95849',117,109,132,104);
    for(let j=0;j<8;j++)rect(z,'#856475',83+rng(0,44),97,2);
    bench=z.canvas
  }
  return function mount(art,illustrate,pick){
    if(!wall)workshop();
    if(!bench)anvil();
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let start;
    illustrate(art,w,h,(z,t)=>{
      const {tile,color,rank,strike}=pick();
      if(start===undefined)start=t;
      const age=strike?t-start:10;
      if(still)t=0;
      z.drawImage(wall,0,0);
      glow(z,102,27,19,'#ff6d30',.4);
      glow(z,102,105,117,'#e5501c',.57+.07*sin(5*t),86);
      for(let j=0;j<40;j++){
        const x=59+j*2.2,s=2.2*j+t*(6+j%5);
        const size=9+6*sin(s)+14*abs(cos(.08*j))+(j%3)*3;
        poly(z,j%2?'#a43426':'#cf4326',[x-4,119,x+3*sin(s),118-size,x+5,118]);
        rect(z,'#ff812e',x,117-size*.50,3,size*.50+3);
        rect(z,'#ffca58',x,118-size*.18,3,size*.18+2)
      }
      for(let j=0;j<50;j++){
        const x=62+(j*13%81)+3*sin(j+t*2),y=119-(13*j+t*(14+j%8))%80;
        z.globalAlpha=smooth(38,84,y);
        rect(z,j%2?'#fba543':'#ffdec1',x,y,1,j%5?1:2)
      }
      z.globalAlpha=1;z.drawImage(bench,0,0);
      for(let j=0;j<3;j++){
        const x=94+8*j;
        poly(z,j<rank?'#ffdda0':'#73505b',[x,109,x+2,113,x,117,x-2,113]);
        if(j<rank)glow(z,x,113,8,'#ff7b30',.62)
      }
      const lift=still?0:round(2*sin(2*t)+(age<.55?sin(PI*age/.55)*6:0));
      glow(z,102,68,46,color,.4);
      glow(z,102,96,36,'#ff9432',.56,8);
      z.drawImage(tile,86,52-lift,32,32);
      if(!still&&age<.85){
        const life=1-smooth(.17,.85,age);
        glow(z,102,94,76,'#ffb54f',1-smooth(0,.38,age),53);
        for(let j=0;j<42;j++){
          const x=102+age*sin(j*2.4)*(85+j),y=95-age*(31+j*3)+101*age*age;
          z.globalAlpha=life;
          if(j%6===0)speck(z,x,y,life*2);
          else line(z,j%2?'#ff7b3c':'#ffefb3',x,y,x+2*sin(j*2.4),y-1)
        }
        z.globalAlpha=1
      }
    })
  }
})();
