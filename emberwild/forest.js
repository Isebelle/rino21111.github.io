'use strict';
const land=(()=>{
  const r=randomSeed(7125319), noise=gradientNoise(r,1024);
  const layers=[];
  function layer(parallax,skyColor,fog,draw){
    let width=2*Math.ceil(510+930*parallax),top=parallax>=1?140:-112;
    const c=sheet(width,232-top);
    c.translate(width/2,-top);
    draw(c,width/2);
    if(fog){
      c.globalCompositeOperation='source-atop';
      rect(c,vertical(c,fog[0],fog[1],[[0,fog[2]+'00'],[1,fog[2]]]),-width/2,-112,width,350);
    }
    // Tint the night plate once, without a per-frame readback.
    const dark=sheet(width,232-top);
    dark.drawImage(c.canvas,0,0);
    dark.globalCompositeOperation='source-atop';
    rect(dark,skyColor,0,0,width,232-top);
    layers.push({day:c.canvas,night:dark.canvas,parallax,top})
  }
  function pine(c,x,y,height,width,col,lit){
    x=round(x);y=round(y);height=round(height);
    let top=y-height,w=Math.max(1,round(height*.019));
    rect(c,col,x-floor(w/2),top,w,height);
    let count=round(height*.18)+4;
    for(let i=0;i<count;i++){
      let t=(i+1)/(count+2),a=round(top+height*(.83*t)),b=(.07+Math.pow(t,.78)*.93)*width;
      for(let s of [-1,1]){
        let p=round(b*r(.54,1.16)),h=round((height*.035+b*.24)*r(.5,1.35)),z=round(a+r(-1,2));
        let k=x+p*s;
        line(c,col,x,z-h*.46,k,z+h);
        for(let j=0;j<p;j++){
          let f=j/p,m=x+j*s,v=round(z+h*(f*f*.15+f*1.2-.41));
          let ht=round((.5+.54*(1-f))*h*r(.48,1.17))+1;
          rect(c,col,m,v-1,1,ht);
          if(lit&&s*x<0&&r()<.45)rect(c,lit,m,v-r(1,3),1,r(1,3));
          if(r()<.35)rect(c,col,m+s,v+ht+1,1,r(1,3))
        }
      }
    }
  }
  function needles(c,x,y,w,h,shades,side=1){
    // Banks of foliage with a serrated edge and broken rim highlights.
    let [deep,mid,top,edge]=shades;
    for(let k=0;k<14;k++){
      let u=r(-1,1),v=r(-1,1);
      let cx=round(x+u*w*.69),cy=round(y+(v*.6+u*side*.38)*h);
      let rx=round(r(.21,.6)*w),ry=round(r(.26,.66)*h);
      let base=v>.15?deep:mid;
      for(let j=-rx;j<=rx;j++){
        let arc=Math.sqrt(1-j*j/(rx+.5)/(rx+.5));
        let a=round(arc*ry*r(.55,1.16)),b=round(arc*ry*r(.5,1.35)),sy=cy+round(j*.33*side);
        rect(c,base,cx+j,sy-a,1,a+b+1);
        if(r()<.48)rect(c,base,cx+j,sy+b+1,1,r(1,3));
        if(r()<.28)rect(c,base,cx+j+side,sy+b+4,1,1);
        if(v<-.05&&r()<.78)rect(c,top,cx+j,sy-a-1,1,r(1,4));
        if(edge&&r()<.14)rect(c,edge,cx+j,sy-a-2,r(1,3));
      }
    }
  }
  function cedar(c,x,base,h,w,colors,detail){
    const [bark,shadow,wood,edge]=colors;
    let lean=r(-.06,.06),thick=round(h*.039);
    let center=t=>round(x+t*h*lean+noise(x+t*3)*t*4);
    for(let j=0;j<h;j++){
      let f=j/h,a=center(f),k=Math.max(1,round(thick*(1-f*.91+Math.pow(1-f,20)*1.7)));
      let y=base-j;
      rect(c,bark,a-k,y,2*k+1);
      let d=x>0?-1:1;
      if(k>2){
        rect(c,shadow,a+d*(k-2)-1,y,3);
        if(noise(x+j/13)>.05)rect(c,wood,a+d*k,y);
        if(noise(x+j/27)>.31)rect(c,edge,a+d*(k+1),y);
        if(noise(j/9)>.2)rect(c,shadow,a-round(d*k*.3),y,1)
      }
    }
    let sets=round(h/12);
    for(let i=0;i<sets;i++){
      let t=(i+.6)/sets,f=1-(t*(detail?.81:.83));
      let x0=center(f),y=round(base-h*f),p=w*(.1+.88*Math.pow(t,.71));
      for(let s of [-1,1]){
        if(t>.65&&r()<.25)continue;
        let length=p*r(.53,1.2);
        let depth=round(r(.05,.32)*length);
        let k=Math.max(1,round(t*h*.012));
        let a=round(x0+s*length),b=round(y+depth);
        let u=round(x0+s*length*.41),v=round(y+depth*.71);
        line(c,bark,x0,y,u,v,k+1);line(c,bark,u,v,a,b,k);
        line(c,shadow,x0,y-1,u,v-1);
        line(c,bark,u,v,u+s*length*.19,v-r(1,9));
        if(i>sets*.66&&r()<.32) continue;
        let count=round(length/12)+1;
        for(let j=0;j<count;j++){
          let g=(j+1)/count,bx=x0+g*(a-x0),by=y+(b-y)*g;
          let tint=(s*x<0&&r()<.56);
          const sh=tint?[colors[4],colors[5],colors[6],detail?colors[7]:null]:[colors[4],colors[4],colors[5],null];
          needles(c,bx,by,Math.min(16,length*.43),Math.min(8,2+length*.21),sh,s)
        }
      }
    }
  }
  const midTree=['#372c4d','#4d3453','#6e3c52','#cc7159','#342f50','#453653','#754055','#ab5560'];
  const tallTree=['#1f1a31','#332337','#67313d','#b0533e','#181d32','#22273d','#373049','#92414a'];
  const nearTree=['#140f20','#241628','#512835','#a64337','#101523','#151e29','#202934','#92503e'];
  // Rolling forested valley.
  layer(.21,'#34467edb',[118,175,'#ffb48a'],(c,d)=>{
    for(let x=-d;x<d;x+=2){
      let y=round(135+12*cos(x*.022)+6*noise(x/31));
      rect(c,'#965e7b',x,y,2,110);
      pine(c,x,y,r(5,19),r(1,4),'#965e7b')
    }
  });
  layer(.32,'#213865dc',[116,186,'#f89586'],(c,d)=>{
    for(let x=-d;x<d;x+=4){
      let y=round(145+11*cos((x-35)*.021)+noise(x/44)*6);
      rect(c,'#67456a',x,y,4,110);
      pine(c,x,y+3,r(11,34),r(2,6),'#67456a')
    }
  });
  layer(.46,'#192e60d8',[129,204,'#ed8180'],(c,d)=>{
    for(let x=-d;x<d;x+=7){
      let y=round(182+10*cos((x-14)*.026)+noise(x/45)*5);
      rect(c,'#443657',x,y,7,100);
      let h=r(22,63)+Math.max(0,abs(x-26)<95?-11:10);
      pine(c,x,y+1,h,h*r(.1,.19),'#49365b','#86516a')
    }
  });
  layer(.62,'#17234dbc',[109,214,'#a35b72'],(c,d)=>{
    for(let x=-d;x<d;x+=14){
      let height=r(32,95)*(abs(x-16)<82?.55:1);
      pine(c,x,210,height,height*r(.1,.21),'#332b4e','#5b3752')
    }
    for(let x=-d;x<d;x+=r(41,83)){
      let h=r(96,185);
      if(abs(x)<115)continue;
      cedar(c,x,214,h,h*r(.12,.19),midTree,false)
    }
    cedar(c,117,219,136,22,midTree,false);
    cedar(c,-106,216,114,20,midTree,false);
    for(let x=-d;x<d;x+=16)needles(c,x,206+r(-5,4),19,18,['#2e2943','#3c2e4d','#583751','#a15858'])
  });
  layer(.81,'#131b40aa',[93,222,'#583953'],(c,d)=>{
    for(let x=-d;x<d;x+=r(39,83)){
      if(abs(x)<225)continue;
      const h=r(110,272);
      cedar(c,x,219,h,h*r(.09,.2),tallTree,true)
    }
    for(let [x,h,w] of [[-243,285,49],[-169,203,37],[-79,118,21],[88,92,18],[153,174,35],[190,226,35],[265,240,45]])cedar(c,x,216,h,w,tallTree,true);
    for(let x=-d;x<d;x+=13){
      const y=200+noise(x/48)*15+Math.max(0,19-abs(x)*.17);
      needles(c,x,y,14,12,['#2a243b','#332a41','#4a3042','#8e4846']);
      rect(c,'#2a243b',x-6,y+4,14,38)
    }
  });
  layer(.94,'#0a163578',null,(c,d)=>{
    for(let x of [-1064,-945,-841,-719,-673,-504,-442,-402,-244,-199,209,261,397,483,566,746,875,982,1089]){
      let h=r(255,389);
      cedar(c,x,216,h,h*r(.12,.21),nearTree,true)
    }
    for(let x=-d;x<d;x+=8){
      let y=212+noise(x/47)*7;
      needles(c,x,y,12,8,['#131a29','#192637','#393443','#a2563f']);
      if(abs(x)>180&&noise(x/32)>.05)needles(c,x,y-10,17,14,['#171b2c','#212939','#374046','#8e493d'])
    }
    const rnd=randomSeed(19174);
    // Hanging lichen and fine twigs break up the silhouettes of the oldest trees.
    for(let side of [-1,1]){
      for(let [u,z] of [[213,55],[177,28],[241,103],[414,88],[637,61],[779,141],[938,50]]){
        let x=side*u,y=z+round(rnd(-9,7)),length=round(rnd(26,53));
        line(c,'#151527',x,y,x-side*length,y-8,2);
        line(c,'#24182c',x-side*length*.56,y-4,x-side*(length-4),y-15);
        for(let j=0;j<length;j+=round(rnd(1,6))){
          let b=y-j*8/length,h=rnd(4,32)*(1-j/length*.6),a=x-side*j;
          let color=rnd()<.5?'#141726':'#1d2130';
          for(let k=0;k<h;k++){
            let edge=a+sin(k*.28+j);
            rect(c,color,edge,b+k);
            if(rnd()<.42)rect(c,k<h*.3?'#101626':color,edge+rnd(-1.3,1.3),b+k,rnd(1,2),rnd(2,4));
            if(rnd()<.04)rect(c,'#876044',edge-side,b+k)
          }
        }
      }
    }
    for(let x=-d;x<d;x+=rnd(18,46)){
      if(abs(x)<67)continue;
      let y=round(rnd(201,211)),len=rnd(5,17);
      for(let j=0;j<7;j++){
        const spread=lerp(-1,1,j/6),height=len*(1-.55*abs(spread));
        for(let k=0;k<height;k++){
          const p=k/height,u=x+spread*p*17,v=y-k*(1.55-.6*p);
          rect(c,'#263939',u,v,2,2);
          if(k%2===0)rect(c,p>.62?'#9c6533':'#555031',u-1,v,4,1);
          if(p>.81)rect(c,'#c17c39',u-1,v-1,2)
        }
      }
    }
  });
  // The embankment is layered in front of the distance haze.
  layer(1,'#10183299',null,(c,d)=>{
    rect(c,'#1a1325',-d,211,d*2,24);
    for(let x=-d;x<d;x++){
      let y=round(211+2*noise(x/25)+r(-.7,.7));
      rect(c,'#514030',x,y,1,12);
      rect(c,'#9d6437',x,y,1,3);
      rect(c,'#735037',x,y+3,1,5);
      rect(c,'#3b2930',x,y+8,1,4);
      const k=r()<.27?'#f29c3f':r()<.72?'#be6d28':'#77412e';
      let h=r(1,7);
      line(c,k,x,y,x+r(-2,2),y-h);
      if(r()<.54)rect(c,'#ffce68',x,y-h,r(1,2));
      if(r()<.08)rect(c,'#fee6ac',x,y-h-2,1,2)
    }
    for(let i=0;i<d*3;i++){
      let x=r(-d,d),y=r(213,220);
      rect(c,r()<.25?'#e59750':r()<.5?'#855235':'#563335',x,y,r(1,6))
    }
    for(let i=0;i<d*.67;i++){
      let x=r(-d,d),a=r(2,7),b=r(2,4),y=r(221,226);
      oval(c,'#100f20',x,y,a,b);
      oval(c,'#2b2332',x,y-1,a-1,b-1);
      rect(c,'#563342',x-a*.3,y-b,r(1,4))
    }
    for(let x=-d;x<d;x++){
      const y=round(220+noise(x/28)*2+r(-1,1));
      rect(c,'#121421',x,y+2,1,round(r(2,6)));
      if(noise(x/19)+r(-.43,.4)>.04){
        let col=r()<.5?'#293438':'#1c272d',h=r(1,6);
        line(c,col,x,y+2,x+r(-3,3),y-h);
        rect(c,r()<.5?'#cd7137':'#835232',x-1,y-h,2);
        if(r()<.1)rect(c,'#fec759',x,y-h-1,1,2)
      }
    }
    let q=randomSeed(342);
    for(let x=-d;x<d;x+=q(42,90)){
      if(abs(x)<66)continue;
      for(let j=0;j<q(2,7);j++){
        let a=round(x+q(-12,12)),y=round(221-q(3,9));
        line(c,'#424431',a,222,a+1,y);
        rect(c,'#bc3924',a-1,y,4,2);rect(c,'#e96025',a,y-1,3,2);
        rect(c,'#ffb238',a+1,y-1,1);
      }
    }
  });
  const reeds=[];
  for(let x=-1420;x<1420;x+=r(35,105)){
    if(abs(x)<134) continue;
    for(let j=0;j<r(6,22);j++){
      let a=x+r(-17,17),h=r(3,23),y=r(266,313);
      reeds.push([round(a),round(y),round(h),r(0,6),r()<.16])
    }
  }
  function fringe(c,cam,w,t){
    const col='#090f1b';
    for(let [x,y,h,p,head] of reeds){
      x-=round(cam*1.19);if(abs(x)>w*.5+27)continue;
      let u=round(x+sin(p)*5+sin(t*1.8+p)*1.6),v=y-h;
      if(y<294){
        rect(c,'#110f22',x-6,y,13,1);
        rect(c,'#1f1b34',x-7,y+2,9,1);
      }
      line(c,col,x,y,u,v,h>12?2:1);line(c,col,u+1,v+1,u+sin(p)*4,v-4);
      if(head){rect(c,col,u-1,v-6,3,7);rect(c,'#593441',u-1,v-6,1,4)}
    }
  }
  function scene(c,w,cam,t,night,sun){
    for(let i=0;i<layers.length;i++){
      const b=layers[i],dx=-round(cam*b.parallax)-b.day.width/2;
      let x=round(-w/2)-2,sw=w+4;
      if(night<1)c.drawImage(b.day,x-dx,0,sw,b.day.height,x,b.top,sw,b.day.height);
      if(night>.001){
        c.globalAlpha=night;
        c.drawImage(b.night,x-dx,0,sw,b.day.height,x,b.top,sw,b.day.height);c.globalAlpha=1
      }
      if(i===1||i===3||i===4){
        const y=i===1?147:i===3?181:197;
        glow(c,sun[0],y,195,'#ff9145',(.54-(i*.06))*(1-night),76);
        glow(c,sun[0],y,153,'#427bba',night*.34,58)
      }
      if(i===4){
        let [x,y]=sun;
        let a=x+sin(t*.17)*5;
        c.globalCompositeOperation='lighter';
        for(let j of [-155,-126,-113,-59,92,119,152,199]){
          let v=sin(j*67+t*.36),q=j+(j<0?-13:13)*(1.4+v);
          c.globalAlpha=(.048+.021*v)*(1-night*.53);
          poly(c,night<.6?'#ffb45c':'#6aabf3',[a+j*.24,y+9,a+q*.24,y+9,a+q,215,a+j,215])
        }
        c.globalCompositeOperation='source-over';c.globalAlpha=1
      }
    }
  }
  return {scene,fringe}
})();

