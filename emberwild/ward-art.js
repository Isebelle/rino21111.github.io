'use strict';
// A route is painted from small repeatable spans. The distant city travels
// more slowly than the bridges. Only the current island keeps its artwork.
const wardArt=(()=>{
  const sides=[-1,1],voidInk='#100e21',iron='#211629',gold='#da9652',butter='#fff1ac';
  const calm=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  const places=[
    {sky:['#242048','#99395e','#fa7e60','#ffce78','#fb8e62','#632e58','#221637'],
      sun:'#fff1bb',fire:'#ff782c',light:'#ffd583',rim:'#f1a763',high:'#bf704a',mid:'#75443c',low:'#433041',dark:'#232033',
      deep:'#121123',pool:'#773a41',water:'#ffae59',lamp:'#ff9e31',patina:true},
    {sky:['#070d27','#152451','#146089','#39b7b9','#acfbcb','#286d8c','#17172f'],
      sun:'#e8ffed',fire:'#26ffed',light:'#98fee5',rim:'#65cabf',high:'#408693',mid:'#2c556f',low:'#293652',dark:'#151d3b',
      deep:'#080f22',pool:'#148991',water:'#5defef',lamp:'#2be2fe'},
    {sky:['#1a1735','#46296e','#936bb2','#dfa8de','#f2daa9','#72578a','#2e254b'],
      sun:'#ffebdf',fire:'#69dbff',light:'#c6fff1',rim:'#fbe6d9',high:'#c8b2d5',mid:'#786195',low:'#493564',dark:'#30224c',
      deep:'#140c28',pool:'#493c87',water:'#89ffe3',lamp:'#4fffd3'},
    {other:true,crown:true,day:true,sky:['#2e3963','#446796','#a9b9ca','#ffdeab','#fff0c2','#c48877','#534762'],
      sun:'#fffce0',fire:'#ffc15d',light:'#fff1cd',rim:'#ffeac4',high:'#c2ad94',mid:'#86797d',low:'#50465d',dark:'#38354a',
      deep:'#18162c',pool:'#896456',water:'#fbd09c',lamp:'#ffae3c'},
    {other:true,grain:true,day:true,sky:['#437e9a','#6ca4b7','#b5d3be','#ffdd94','#fff7b6','#c8905d','#554354'],
      sun:'#fffce1',fire:'#ffcf66',light:'#fff3af',rim:'#ffdf91',high:'#cf8b50',mid:'#955c3b',low:'#57373b',dark:'#352537',
      deep:'#17142b',pool:'#497567',water:'#89deab',lamp:'#ffb13d'},
    {other:true,ruin:true,sky:['#06081b','#121239','#27236b','#544992','#9184b6','#363165','#121033'],
      sun:'#fff5ac',fire:'#887de9',light:'#fee7a9',rim:'#aaa8ed',high:'#7876b9',mid:'#464279',low:'#2d2858',dark:'#181539',
      deep:'#0b0b26',pool:'#2f3466',water:'#888aea',lamp:'#ffa947'}
  ];
  const span=224;
  let cache;
  function sag(z,col,x,y,u,v,drop,w=1){
    let a=x,b=y;
    for(let i=1;i<=14;i++){
      const f=i/14,h=lerp(x,u,f),k=lerp(y,v,f)+4*f*(1-f)*drop;
      line(z,col,a,b,h,k,w);a=h;b=k
    }
  }
  function clouds(p,r){
    const z=sheet(910,182);
    for(let i=0;i<54;i++){
      const x=r(72,838),y=r(21,177),u=r(14,62),v=r(4,21);
      const col=p.day?(i%3?'#fff0cda9':'#fff8deb5'):i%3?p.sky[1]+'ab':p.sky[2]+'db';
      for(let k=0;k<8;k++){
        const h=round(r(2,v)),a=round(x+u*r(-.73,.73)),b=round(r(.13,.33)*u);
        oval(z,p.sun+'b4',a,y-h,b,h+1);oval(z,col,a,y-h+1,b,h)
      }
      rect(z,col,x-u,y,2*u,2);
      rect(z,p.sun+'90',x-u*.75,y+2,u*1.5);
      rect(z,p.light,x-u*.9,y+5,u*.5)
    }
    return z.canvas
  }
  function sky(id,p,r){
    const z=sheet(944,470);
    z.translate(472,112);
    const stops=[0,.24,.34,.46,.55,.67,1];
    rect(z,vertical(z,-112,358,p.sky.map((c,i)=>[stops[i],c])),-472,-112,944,470);
    for(let i=0;!p.day&&i<581;i++){
      const x=r(-472,472),v=r(-112,58);
      if(i%27===0){glow(z,x,v,7,p.fire,.46);speck(z,x,v,1,p.sun)}
      else rect(z,i%3?p.sun+'80':p.rim+'9f',x,v)
    }
    const x=p.other?28:0,y=p.other?53:65,R=(p.other?[34,23,33]:[27,31,38])[id];
    if(id===1&&!p.grain){
      const band=sheet(1,72);
      rect(band,vertical(band,0,72,[[0,'#3dfdd100'],[.63,'#3dfde640'],[1,'#50f4ea00']]),0,0,1,72);
      for(let i=-471;i<472;i++){
        const v=34+17*sin(i*.022)+7*sin(i*.046+2.2);
        const b=v-54+17*sin(i*.048);
        z.drawImage(band.canvas,i,round(b),1,round(v-b))
      }
    }
    glow(z,x,y,186,p.fire,p.day?.35:p.ruin?.38:.66);glow(z,x,y,R*2,p.light,p.day?.42:.57);
    oval(z,p.sun,x,y,R);
    if(p.day){
      for(let j=-3;j<=3;j++)poly(z,'#fffce21a',[x,y,x+5,y,x+82*j+37,180,x+75*j,180]);
      for(let i=0;i<31;i++)rect(z,'#fff4c6ac',r(-470,370),r(66,146),r(14,91));
    }else if(p.ruin){
      oval(z,'#23205b',x+10,y-7,R);
      for(let i=0;i<16;i++)rect(z,p.light,x+r(-40,40),y+r(-41,41))
    }else if(id===0){
      for(let j=0;j<9;j++)rect(z,p.rim,x+r(-43,-18),y+9+j*2,r(33,65));
      for(let j=-3;j<=3;j++)poly(z,'#fffbbe0f',[x-3,y,x+6,y,x+63*j+42,185,x+56*j,187])
    }else if(id===1){
      for(let i=0;i<24;i++){
        const a=r(0,tau),d=r(4,26);
        oval(z,'#39c2c34b',x+d*cos(a),y+d*sin(a),r(1,5),r(1,4))
      }
    }else{
      oval(z,p.fire,x,y,R-1);oval(z,p.dark,x+1,y-1,R-3);
      for(let i=0;i<50;i++){
        const a=r(0,tau),d=R+r(2,16);
        line(z,p.light+'99',x+R*cos(a),y+R*sin(a),x+d*cos(a+.07),y+d*sin(a+.07))
      }
      glow(z,x+8,y+R,29,p.light,.78)
    }
    return z.canvas
  }
  function horizon(id,p,r,near){
    const length=914,z=sheet(length,240);
    const body=p.grain?(near?'#8c864c':'#93a473'):near?ink(p.low,p.sky[2],.2):ink(p.low,p.sky[3],.49);
    const light=near?p.rim+'bd':p.light+'82';
    const fog=gradientNoise(r,9);
    for(let i=0;i<length;i++){
      const y=round((near?173:145)+16*fog(i*(p.grain?3:9)/length)+r(-3,3));
      rect(z,body,i,y,1,240-y);rect(z,light,i,y,1,r(0,3))
      if(p.grain){
        const h=y+7+round(7*sin(i*.018));
        rect(z,near?'#e2b04f':'#efd27c',i,h,1,240-h);
        for(let j=0;j<4;j++)rect(z,'#fff3afa1',i,h+r(0,37),1,r(1,4))
      }
    }
    const dense=p.other&&!id,sparse=p.other&&id===1;
    for(let x=39;x<length-39;){
      const w=round(r(18,37)),y=round(r(near?147:89,near?196:135));
      if(!near){
        if(p.grain){
          rect(z,body,x-w-4,y-2,w*2+11,6);
          rect(z,'#e2b04f',x-w-4,y+1,w*2+11,2)
        }
        for(let j=-w;j<=w;j+=4){
          const h=round((w-abs(j))*r(.6,1.7)+4);
          rect(z,body,x+j,y,5,h);rect(z,light,x+j,y+h-1,2);
          if(j%3===0)rect(z,p.sun+'55',x+j,y+h,1,r(6,48))
        }
      }
      for(let j=-w;j<w;j+=9){
        const a=j+x,h=round(r(8,near?65:34)*(1-abs(j)*.52/w)*(dense?1.5:sparse?0.59:1)),b=y-h;
        rect(z,body,a,b,10,near?240-b:h+2);rect(z,light,a,b,1,h+1);
        if(p.ruin||p.crown){
          const rise=p.ruin?round(r(4,12)):4;
          rect(z,body,a,b-rise,9,rise);rect(z,light,a,b-rise,1,rise);
          rect(z,body,a-1,b-rise-2,11,4);rect(z,light,a-1,b-rise-2,11);
          if(p.crown&&h>26){
            rect(z,body,a+2,b-16,5,12);rect(z,light,a+2,b-16,1,12);
            rect(z,'#ac12337a',a+4,b-14,10,3)
          }
        }else if(id===1&&!p.grain&&j%3){
          rect(z,body,a-2,b,14,5);rect(z,light,a-2,b,14);rect(z,body,a+2,b-7,4,7)
        }else{
          const high=b-(id===2?round(h*.88):round(h*.35));
          poly(z,body,[a-2,b,a+5,high,a+11,b]);
          line(z,light,a-2,b,a+5,high);
          if(id===2)line(z,body,a+2,b+8,a-6,b-8,2)
        }
        for(let u=4;u<h;u+=7)if(r()>.38)rect(z,p.light+'b2',a+4,b+u,2,2)
      }
      if(id===2&&!near)for(const d of sides){
        sag(z,body,x,y+8,x+18*d,y+38,12);
        if(p.ruin)rect(z,p.sun,x+17*d,y+36,2,3)
      }
      if(p.grain){
        for(const d of sides){
          const u=x+w*d;
          rect(z,body,u-1,y-23,3,near?52:24);
          oval(z,body,u,y-30,5,23);
          oval(z,'#b6bc71',u-2,y-32,2,15)
        }
      }
      x+=round((near?r(37,72):r(100,181))*(dense?0.77:sparse?1.5:1))
    }
    if(near)rect(z,vertical(z,102,235,[[0,p.sky[4]+'00'],[.48,p.sky[3]+'69'],[1,p.dark+'c8']]),0,100,914,140);
    return z.canvas
  }
  function repeat(z,img,w,shift,y){
    const left=-floor(w/2),u=round(shift);
    for(let x=u+floor((left-u)/img.width)*img.width;x<left+w;x+=img.width)z.drawImage(img,x,y)
  }
  function backdrop(z,w,x,t,id,p,st){
    if(!st.sky){
      const r=randomSeed(73114+id+(p.other?39173:0));
      st.sky=sky(id,p,r);st.haze=clouds(p,r);st.far=horizon(id,p,r,false);st.near=horizon(id,p,r,true)
    }
    z.drawImage(st.sky,-472-clamp(round(x*.034),-45,45),-112);
    z.globalAlpha=p.day?.34:.53;repeat(z,st.haze,w,t*3-x*.055,-95);
    z.globalAlpha=.8;repeat(z,st.far,w,-x*.17,0);
    z.globalAlpha=.84;repeat(z,st.near,w,-x*.43+170,0);
    z.globalAlpha=1;
    for(let j=0;j<8;j++){
      const u=(t*13+9630+j*9-x*.33)%930-465,v=64+j*2+sin(t+j*2)*3;
      if(abs(u)>w/2+5)continue;
      for(const d of sides)line(z,p.low,u,v,u+3*d,v+sin(t*5+j)*2)
    }
  }
  function timber(c,p,x,y,w,h){
    rect(c,voidInk,x-1,y-1,w+2,h+2);rect(c,p.low,x,y,w,h);
    rect(c,p.mid,x,y,w,h-2);rect(c,p.high,x,y,w);
    rect(c,p.rim,x,y,1,h-2)
  }
  function chain(c,p,x,y,h){
    for(let i=0;i<h;i+=5){
      rect(c,iron,x-1,y+i,4,4);rect(c,p.high,x,y+i,2);rect(c,p.mid,x-1,y+i+1,1,2);
      rect(c,p.low,x+2,y+i+1,1,2);rect(c,p.high,x,y+i+3,2);
      rect(c,iron,x,y+i+2,1,4)
    }
  }
  function light(c,p,x,y,live,size=24){
    rect(c,voidInk,x-4,y-5,9,11);
    rect(c,gold,x-3,y-4,7,9);
    rect(c,p.lamp,x-3,y-3,7,7);
    rect(c,butter,x-2,y-3,5,6);
    rect(c,iron,x-4,y-5,9,2);
    rect(c,p.rim,x-2,y+4,5);
    rect(c,p.high,x-3,y-5,7);
    rect(c,p.low,x-1,y+5,3,2);
    live.push(['light',x,y,size])
  }
  function eye(c,p,x,y,R,live){
    for(let j=0;j<3;j++){
      oval(c,[voidInk,p.low,p.mid][j],x,y,R+5-j*2,R*.58+6-j*2)
    }
    oval(c,voidInk,x,y,R,R*.56);
    for(const d of sides){
      sag(c,p.high,x-R-1,y,x+R+1,y,d*R*.66);
      sag(c,p.fire,x-R-3,y,x+R+3,y,d*R*.72);
      for(let i=-2;i<=2;i++)line(c,p.mid,x+i*R*.31,y+d*R*.8,x+i*R*.4,y+d*R*1.24,2)
    }
    live.push(['eye',x,y,R])
  }
  function shingles(c,p,r,x,y,w,h){
    const [shade,face,edge,rim]=p.patina?['#1d353f','#276261','#489a89','#94dab4']:[p.low,p.mid,p.high,p.rim];
    poly(c,voidInk,[x-w-2,y+1,x,y-h-3,x+w+2,y+1]);
    for(let j=0;j<w;j+=4){
      const u=round(h*j/w),k=y-h+u;
      for(const d of sides){
        const a=d<0?x-j-4:x+j;
        rect(c,shade,a,k,5,h-u);
        rect(c,d<0?face:shade,a,k,4,h-u);
        rect(c,d<0?edge:face,a,k,4,round(r(2,6)));
        rect(c,d<0?rim:edge,a,k,4);
        for(let v=k+5;v<y-2;v+=5){
          rect(c,d<0?shade:voidInk,a,v,4);
          if(r()>.46)rect(c,d<0?edge:face,a+1,v-1,2)
        }
      }
    }
    timber(c,p,x-w-3,y,2*w+7,4);
    for(const d of sides)line(c,rim,x,y-h-2,x+d*(w+2),y-1)
  }
  function belfry(c,p,r,id,x,y,w,live){
    const base=y-37;
    rect(c,voidInk,x-w,y,w*2,224-y);
    for(let i=-w+2;i<w-2;i+=7){
      rect(c,i<0?p.mid:p.low,x+i,y,6,224-y);
      for(let j=y+4;j<217;j+=6)rect(c,i<0?p.high:p.mid,x+i,j,4)
    }
    for(const d of sides){
      timber(c,p,x+(w-5)*d-2,base,5,218-base);
      line(c,p.mid,x+(w-4)*d,base+13,x+(w-13)*d,base,2);
      line(c,p.dark,x+(w-4)*d,y-14,x+(w-13)*d,y,2)
    }
    timber(c,p,x-w-4,y,w*2+9,6);timber(c,p,x-w-3,base,w*2+7,4);
    if(p.grain){
      for(const d of sides){
        line(c,p.low,x+14*d,base+1,x-14*d,y,4);
        line(c,p.high,x+14*d,base+1,x-14*d,y)
      }
      live.push(['mill',x,base+17,35])
    }else if(id===1){
      chain(c,p,x,base,10);
      poly(c,voidInk,[x-5,base+10,x+6,base+10,x+8,base+24,x+12,base+27,x-12,base+27,x-8,base+24]);
      poly(c,'#397c7a',[x-4,base+11,x+5,base+11,x+7,base+24,x+11,base+26,x-10,base+26,x-7,base+24]);
      oval(c,p.rim,x,base+12,4,2);rect(c,gold,x-7,base+22,15,2);
      rect(c,butter,x-5,base+14,2,6);oval(c,iron,x,base+28,10,2);oval(c,gold,x,base+29,2);
      live.push(['light',x,base+30,25])
    }else if(id===2){
      for(let d of sides)for(let i=0;i<3;i++){
        const u=x+d*(7+i*5),top=base+8+i*4;
        line(c,voidInk,u,top,u+d*10,top-32,4);
        line(c,p.high,u,top,u+d*10,top-32)
      }
      eye(c,p,x,base+19,11,live)
    }else{
      oval(c,p.low,x,base+21,15,15);
      oval(c,p.high,x,base+21,13,13);
      oval(c,'#ffc584',x,base+21,11,11);
      for(let j=0;j<12;j++)rect(c,iron,x-1+cos(j*PI/6)*9,base+20+sin(j*PI/6)*9,2,2);
      line(c,iron,x,base+21,x+4,base+14);line(c,iron,x-4,base+18,x,base+21);
      glow(c,x,base+19,22,p.lamp,.42)
    }
    shingles(c,p,r,x,base-3,w+4,id===1?17:id===0?32:53);
    const peak=base-(id===1?21:id===0?36:57);
    rect(c,voidInk,x-1,peak-16,3,17);rect(c,p.rim,x-1,peak-15,1,16);
    oval(c,gold,x,peak-16,2);rect(c,butter,x-1,peak-17,2);
    if(id===0||p.grain)live.push(['flag',x+2,peak-14,27])
  }
  function weather(c,p,r,id,x,y,n){
    for(let k=0;k<n;k++){
      const a=x+round(r(-13,12)),h=round(r(4,18));
      if(p.grain){
        const u=a+round(r(-6,3));
        line(c,'#789043',a,y,u,y-h);
        rect(c,k%3?'#f2b34b':'#a76a33',u-1,y-h-3,3,6);
        rect(c,p.rim,u-1,y-h-4,1,5);
        line(c,'#f7cc6e',u,y-h-3,u+1,y-h-7)
      }else if(p.crown||p.ruin){
        rect(c,p.low,a-1,y-h,4,h);
        rect(c,p.mid,a-1,y-h,3,2);
        rect(c,p.rim,a-1,y-h,1,1)
      }else if(!id){
        const u=round(r(-7,7));
        line(c,p.low,a,y,a+u,y-h);
        oval(c,r()>.53?'#9e4c2c':'#cb552b',a+u,y-h,3,2);
        rect(c,p.rim,a+u-1,y-h-2,3);
        if(k%3===0)rect(c,'#d5812e',a+u-3,y-h+2,4,2)
      }else if(id===1){
        line(c,'#143841',a,y,a+2,y+h,2);line(c,'#187771',a,y,a+1,y+h-3);
        if(k%3===0)rect(c,p.light,a,y+h)
      }else{
        const b=a+(k%3===1?-1:1)*round(r(1,12));
        poly(c,p.low,[a-3,y,a+3,y,b,y-h]);
        line(c,p.high,a-3,y,b,y-h);rect(c,p.rim,b,y-h-1)
      }
    }
  }
  // Highcairn's carved spans remain in use. The same stone tradition is
  // broken in Hushwell, where a lantern hangs in each abandoned opening.
  function arcade(c,p,r,v,live){
    const x=v===2?83:v===6?143:112,y=v===4?95:76;
    for(const d of sides){
      const a=x+d*56;
      timber(c,p,a-13,y+11,27,215-y);
      for(let h=y+16;h<207;h+=17){
        rect(c,p.low,a-12,h,25);rect(c,p.high,a-10,h+1,7);
        rect(c,p.low,a+5,h+1,6,16);
        rect(c,p.dark,a+5,h+1,2,16);
        rect(c,p.rim,a-7,h+2,2,r(2,13))
      }
      for(let i=0;i<3;i++)timber(c,p,a-17+i,y+i*6,35-2*i,6);
      const top=p.crown?y-34:y-round(r(14,48));
      timber(c,p,a-10,top,21,y-top);
      if(p.crown){
        timber(c,p,a-14,top,29,5);
        poly(c,p.high,[a-13,top,a,top-22,a+13,top]);
        line(c,p.rim,a-13,top,a,top-22);
        line(c,gold,a,top-31,a,top);oval(c,butter,a,top-31,2);
        live.push(['flag',a,top-29,26])
      }else{
        for(let i=-9;i<10;i+=3){
          const n=r(3,19);rect(c,p.mid,a+i,top-n,3,n);rect(c,p.rim,a+i,top-n,2)
        }
        for(let i=0;i<28;i++)rect(c,p.low,a+r(-10,10),r(top+2,195),2,2)
      }
    }
    for(let j=0;j<14;j++){
      if(p.ruin&&v!==4&&j>=4+v%3&&j<9)continue;
      const a=PI*j/14,b=a+PI/14-.012;
      const u=(rad,angle)=>[x+cos(angle)*rad,y+6-sin(angle)*rad*.72];
      poly(c,j%2?p.mid:p.high,[...u(46,a),...u(66,a),...u(66,b),...u(46,b)]);
      line(c,p.rim,...u(66,a),...u(66,b));
      line(c,p.low,...u(46,a),...u(46,b),3);
      line(c,p.dark,...u(46,a),...u(66,a))
    }
    if(p.crown){
      timber(c,p,x-42,y-14,85,6);
      for(const d of sides)live.push(['pennant',x+25*d,y-9,69]);
      poly(c,p.dark,[x,y-47,x-14,y-36,x,y-21,x+14,y-36]);
      poly(c,p.light,[x,y-45,x-11,y-36,x,y-24,x+11,y-36]);
      poly(c,'#ac1233',[x,y-43,x-6,y-36,x,y-29,x+6,y-36])
    }else{
      sag(c,voidInk,x-56,y-12,x+56,y-12,25,2);
      sag(c,p.high,x-56,y-12,x+56,y-12,25);
      for(let j=-2;j<=2;j++){
        const start=round(y+13-25*(j/3)**2),h=j?23-abs(j)*5:41;
        chain(c,p,x+j*19,start,h);
        light(c,p,x+j*19,start+h+4,live,j?21:36)
      }
    }
  }
  function roof(c,p,r,id,v,live){
    const b=v%4,bridge=b===1||b===3;
    const bgA=round(r(35,75)),bgB=round(r(142,186));
    if(!bridge){
      for(const x of [bgA,bgB]){
        const h=round(r(16,42));
        rect(c,p.dark,x-28,188,56,172);
        shingles(c,p,r,x,188,29,h);
        rect(c,voidInk,x-5,179,11,12);
        rect(c,p.light,x-3,181,7,8);
        rect(c,p.low,x,179,1,11);rect(c,p.low,x-4,185,9)
        for(let j=-2;j<=2;j++)timber(c,p,x+j*11-5,194,10,26);
        timber(c,p,x-29,195,59,6);
        if(id!==1)glow(c,x,185,17,p.fire,.52)
      }
    }
    if((p.ruin||p.crown)&&(b===2||v===4)){
      arcade(c,p,r,v,live)
    }else if(b===2){
      belfry(c,p,r,id,67,147,21,live);
      if(id===0||p.grain){
        poly(c,voidInk,[147,127,175,127,181,204,140,204]);
        poly(c,p.mid,[148,126,174,126,178,204,142,204]);
        poly(c,p.low,[163,126,174,126,178,204,164,204]);
        for(let i=0;i<12;i++){
          const x=round(r(149,170)),y=round(r(136,205));
          rect(c,p.low,x,y,4,2);rect(c,p.high,x-1,y,3)
        }
        shingles(c,p,r,161,125,17,18);
        timber(c,p,141,141,41,5);timber(c,p,139,174,45,6);
        for(let i=0;i<2;i++){
          const x=157+i*6;
          rect(c,voidInk,x-2,153,6,14);rect(c,p.light,x-1,155,4,10)
        }
        glow(c,161,159,17,p.fire,.55);
        if(!p.grain)live.push(['mill',161,131,35])
      }
      else if(id===2){
        for(let i=0;i<4;i++)belfryPipe(c,p,162+i*8,131-i*11)
      }
      weather(c,p,r,id,54,152,9);weather(c,p,r,id,148,206,12)
    }else if(v===4){
      for(let i=0;i<4;i++){
        const u=40+i*47,top=round(125+sin(i*6.3+id)*16+r(-24,24));
        timber(c,p,u-10,top,21,218-top);
        for(const j of [-12,-4,14])timber(c,p,u-14,top+j,29,6);
        if(!id||p.grain)live.push(['smoke',u,top-15,18]);
        else if(id===1){
          weather(c,p,r,id,u,top+20,14);
          live.push(['drip',u,top+18,i])
        }else eye(c,p,u,top+5,8,live)
      }
      for(const d of [24,197]){
        timber(c,p,d-1,84,4,135);oval(c,gold,d+1,82,3);rect(c,p.light,d-1,81,2)
      }
      sag(c,p.mid,24,86,197,86,21,2);sag(c,iron,24,86,197,86,21);
      for(let i=0;i<3;i++){
        const u=64+47*i,f=(u-24)/173,y=round(86+84*f*(1-f));
        chain(c,p,u,y,28);
        light(c,p,u,y+29,live)
      }
    }else if(b===0){
      for(const x of [15,209]){
        const h=x===15?116:104;
        timber(c,p,x-3,h,7,222-h);timber(c,p,x-8,h-4,17,4);
        rect(c,p.rim,x+1,h,1,221-h)
      }
      sag(c,voidInk,15,117,209,106,19,2);
      sag(c,gold,15,117,209,106,19);
      for(let j=0;j<10;j++){
        const f=(j+1)/11,u=round(15+194*f),y=round(117-11*f+76*f*(1-f));
        if(j===0||j===9){chain(c,p,u,y,11);light(c,p,u,y+14,live);continue}
        if(p.crown){
          if(j%2===0)live.push(['pennant',u,y+1,31])
        }else if(p.ruin){
          if(j%2===1){chain(c,p,u,y,14);light(c,p,u,y+17,live,20)}
        }else if(!id||p.grain){
          const col=['#a34648','#ffb87e','#782748','#d6794e','#fff3bc'][j%5],h=round(r(9,21));
          rect(c,p.dark,u-6,y+1,13,h);rect(c,col,u-5,y+1,11,h-1);
          rect(c,p.low+'aa',u+1,y+1,2,h-1);rect(c,p.low+'aa',u-4,y+1,1,h-1);
          if(j%3!==1){rect(c,col,u-8,y+2,3,5);rect(c,col,u+6,y+2,3,5);rect(c,p.low,u-2,y,5,2)}
          else rect(c,p.low,u-5,y+h-3,11)
        }else{
          const h=round(r(7,26));
          chain(c,p,u,y,h);
          if(id===1){
            oval(c,gold,u,y+h+4,4,3);rect(c,p.light,u-4,y+h+6,9);rect(c,p.high,u,y+h+7,1,4)
          }else{
            oval(c,iron,u,y+h+4,5,6);oval(c,p.mid,u,y+h+4,4,5);
            rect(c,p.high,u-1,y+h+1,2,6);rect(c,p.light,u-2,y+h+2,1,2);
            line(c,p.mid,u,y+h+7,u+r(-4,4),y+h+13)
          }
        }
      }
    }else{
      for(const d of sides){
        const u=112+104*d;
        timber(c,p,u-3,158,6,69);
        timber(c,p,u-5,156,11,5);
        timber(c,p,u-6,166,13,3);
        timber(c,p,u-8,203,17,4);
        chain(c,p,u,222,round(r(45,91)))
      }
      if(v===3){
        for(let i=0;i<4;i++){
          const u=36+i*48,h=round(r(12,44));
          const y=142+round(22*sin(PI*i/3));
          rect(c,p.dark,u-11,y,23,218-y);
          shingles(c,p,r,u,y,12,h);
          rect(c,p.low,u-4,y+7,9,15);rect(c,p.light,u-2,y+9,5,11)
        }
      }
      sag(c,voidInk,8,159,216,159,36,2);
      sag(c,p.high,8,159,216,159,36);
      for(let j=0;j<8;j++){
        const f=(j+.5)/8,u=8+208*f;
        const y=round(159+144*f*(1-f));
        rect(c,p.dark,u,y,2,218-y);rect(c,p.high,u+1,y,1,218-y)
      }
      for(const d of sides){
        const u=112+d*104;
        weather(c,p,r,id,u,198,9);
        light(c,p,u,147,live,34);
        line(c,p.low,u+5*d,222,u-36*d,253,5);
        line(c,p.high,u+4*d,222,u-37*d,253)
      }
      sag(c,voidInk,8,228,216,228,39,3);
      sag(c,p.mid,8,228,216,228,39);
      for(let i=0;i<11;i++){
        const f=(i+1)/12,u=round(8+208*f);
        rect(c,voidInk,u,229,2,156*f*(1-f));
        rect(c,p.mid,u,229,1,156*f*(1-f))
      }
      for(let j=0;j<8;j++){
        const a=round(r(14,208)),y=round(r(252,315)),h=round(r(15,41));
        rect(c,p.dark,a,y,21,355-y);
        poly(c,p.dark,[a-3,y,a+11,y-h,a+23,y]);
        line(c,p.high,a-3,y,a+11,y-h);
        for(let k=0;k<3;k++)rect(c,p.rim+'aa',a+8,y+6+k*8,3,4)
      }
    }
    if(!bridge)for(let i=0;i<5;i++)weather(c,p,r,id,22+i*45,215,7);
    if(b===2&&id===1&&!p.grain){
      for(let j=0;j<14;j++){
        const x=47+j*3,a=round(r(8,24));
        rect(c,'#125453',x,136,2,a);rect(c,p.light,x,136+a)
      }
    }
    rect(c,vertical(c,115,226,[[0,voidInk+'00'],[.83,voidInk+'87'],[1,voidInk+'9f']]),0,115,span,111);
    if(!bridge){
      rect(c,voidInk,0,231,span,130);
      for(let i=0;i<16;i++)for(let j=-1;j<19;j++){
        const x=j*12+i%2*6,y=229+i*8;
        const col=r()>.3?p.low:p.dark;
        rect(c,col,x,y,11,7);rect(c,p.mid,x,y,10);rect(c,p.high,x,y,r(1,4))
      }
      for(const x of [37,111,183]){
        rect(c,voidInk,x-22,261,45,68);timber(c,p,x-21,262,43,53);
        rect(c,iron,x-17,266,35,42);
        shingles(c,p,r,x,259,24,17);
        const warm=r()>.26;
        for(let j=0;j<3;j++)for(let i=0;i<3;i++){
          const u=x-14+i*10,a=268+j*13,l=round(r(0,6));
          rect(c,p.mid,u,a,9,12);rect(c,warm?p.fire:p.low,u,a+l,8,11-l);
          rect(c,warm?p.light:p.dark,u+1,a+l,6,10-l)
        }
        if(warm)glow(c,x,279,38,p.fire,.44);
        timber(c,p,x-25,306,51,6)
      }
    }
  }
  function belfryPipe(c,p,x,y){
    rect(c,voidInk,x-4,y,9,219-y);rect(c,p.mid,x-3,y,7,217-y);
    rect(c,p.rim,x-3,y,2,210-y);rect(c,p.low,x+2,y,2,215-y);
    oval(c,iron,x,y,5,3);rect(c,p.high,x-3,y-2,7);rect(c,p.light,x-2,y+2,5)
  }
  function masonry(c,p,r,x,y,w,h){
    rect(c,p.dark,x,y,w,h);
    for(let j=0;j<h;j+=9){
      for(let i=0;i<w;){
        const width=Math.min(w-i,round(r(14,31))),body=r()>.14?p.low:p.mid;
        rect(c,body,x+i,y+j,width-1,8);
        if(r()>.24)rect(c,p.mid,x+i,y+j,r(1,width),1);
        rect(c,p.dark,x+i+2,y+j+7,r(4,9));
        rect(c,p.dark,x+i+4,y+j+5,2);
        i+=width
      }
    }
  }
  function barrel(c,p,x,y,w){
    const h=round(w*2.4);
    oval(c,voidInk,x,y,w+2,3);oval(c,voidInk,x,y-h/2,w+4,h*.88);
    for(let i=-w;i<=w;i+=3){
      const j=abs(i/w);
      rect(c,i<0?p.mid:p.low,x+i,y-h+j*2,3,h-j*4);
      rect(c,i<0?p.high:p.dark,x+i,y-h+j*2,1,h-j*4)
    }
    for(const k of [.13,.53,.88]){
      const v=y-round(h*k),s=w+(k===.53?3:1);
      rect(c,voidInk,x-s,v-1,s*2+3,5);rect(c,p.dark,x-s+1,v,s*2+1,2);
      rect(c,p.high,x-s+1,v,s-1);rect(c,gold,x-4,v,4);rect(c,iron,x+s-3,v)
    }
    oval(c,iron,x,y-h,w,3);oval(c,p.mid,x,y-h,w-2,2);
    rect(c,gold,x-w+3,y-h+2,w)
  }
  function pipe(c,p,r,x,y){
    const bottom=y+round(r(27,49));
    rect(c,voidInk,x-14,0,29,bottom);rect(c,p.mid,x-12,0,25,bottom);rect(c,p.low,x+4,0,9,bottom);
    rect(c,p.high,x-8,0,5,bottom);rect(c,p.rim,x-7,0,1,bottom);
    for(let v=bottom;v>-1;v-=43){
      rect(c,voidInk,x-18,v-5,37,9);rect(c,p.low,x-17,v-4,35,6);
      rect(c,p.high,x-17,v-4,34,1);
      for(let j=-14;j<=14;j+=7){rect(c,p.dark,x+j,v-2,3,3);rect(c,p.rim,x+j,v-2,2)}
    }
    oval(c,voidInk,x,bottom+3,16,4);
    for(let i=-13;i<=13;i+=2){
      const h=round(r(38,73));
      rect(c,p.water+'54',x+i,bottom+4,3,h);
      if(r()>.5)rect(c,p.rim,x+i,bottom+4,1,r(16,44))
    }
    glow(c,x,bottom+4,32,p.fire,.5)
  }
  function grating(c,p,x,y,w,h,live){
    for(let j=4;j>=0;j--){
      const col=[p.pool,p.low,p.mid,p.high,voidInk][j];
      rect(c,col,x-w-j,y,w*2+2*j+1,h);
      oval(c,col,x,y,w+j,w+j)
    }
    glow(c,x,y,2*w,p.lamp,.5);
    for(let i=-w+3;i<w;i+=7){
      const v=y-round(Math.sqrt(w*w-i*i));
      rect(c,p.dark,x+i,v,3,y+h-v);rect(c,p.rim,x+i,v,1,y+h-v)
    }
    for(let j=5;j<h;j+=18)rect(c,p.dark,x-w,y+j,w*2+1,3);
    poly(c,p.light+'14',[x-w*.7,y-w*.7,x+w*.6,y-w*.7,x+97,217,x+9,217]);
    poly(c,p.light+'0d',[x-w*.4,y-w*.7,x+w*.4,y-w*.7,x+84,217,x+47,217]);
    live.push(['light',x,y,48])
  }
  function bone(c,p,x,v,d){
    const tip=x+47*d,y=58+v;
    poly(c,iron,[x,y,x+19*d,y+4,tip,y+28,tip+6*d,y+51,tip-7*d,y+69,tip-6*d,y+44,tip-8*d,y+34,x+3*d,y+24]);
    poly(c,p.high,[x,y+3,x+18*d,y+7,tip-2*d,y+29,tip+4*d,y+51,tip-5*d,y+66,tip-4*d,y+43,tip-7*d,y+32,x+4*d,y+22]);
    line(c,p.rim,x+4*d,y+21,tip-7*d,y+32,2);
    line(c,p.light,tip-7*d,y+32,tip-4*d,y+48);
    line(c,p.mid,x+7*d,y+8,tip-5*d,y+29,2)
  }
  function door(c,p,id,r){
    for(let j=3;j>=0;j--){
      const col=[voidInk,p.mid,p.low,p.high][j],u=34+j*3;
      oval(c,col,112,111,u,u);rect(c,col,112-u,111,u*2+1,108)
    }
    for(let i=0;i<10;i++){
      const x=78+7*i,y=round(113-Math.sqrt(34*34-(x-109)**2));
      rect(c,id?p.mid:p.low,x,y,6,218-y);
      rect(c,id?p.high:p.mid,x,y,2,218-y)
    }
    for(let i=0;i<3;i++){
      const y=112+i*38;
      timber(c,p,78,y,69,6);
      for(let j=0;j<5;j++)rect(c,gold,83+j*14,y+2,2,2)
    }
    for(const d of sides){
      const u=112+d*47;
      chain(c,p,u,68,145);timber(c,p,107+d*45,98,10,9)
    }
    if(id===1){
      for(let i=0;i<12;i++){
        const x=100+i*2,v=r(115,158);
        rect(c,p.water+'80',x,v,3,211-v);
        rect(c,p.light,x,v,1,round(r(12,35)))
      }
      glow(c,112,153,37,p.fire,.59)
    }else{
      for(const d of sides){
        const u=112+d*27,a=112-d*29;
        line(c,voidInk,u-3,118,a-3,171,7);
        line(c,p.mid,u-2,119,a-2,172,5);line(c,p.high,u+3,121,a+3,174);
        rect(c,gold,u,121,2,2)
      }
    }
  }
  function maw(c,p,r,x){
    for(let j=4;j>=0;j--){
      const u=37+j*4,v=58+j*3;
      oval(c,[voidInk,p.low,p.mid,p.high,p.low][j],x,142,u,v)
    }
    for(const d of sides)for(let i=-4;i<=4;i++){
      const a=x+i*7,y=142+d*round(58*Math.sqrt(1-(i/5)**2)),h=y-d*round(r(8,26));
      poly(c,p.high,[a-4,y,a+4,y,a+1,h]);
      line(c,p.light,a-3,y,a+1,h);
      line(c,p.rim,a-4,y,a+4,y);
      if(d===-1&&i%2)rect(c,p.fire+'74',a+1,h,1,23)
    }
    glow(c,x,138,38,p.lamp,.45)
  }
  function granary(c,p,r,v,live){
    // Grain is moved from two oak silos into the neighboring mill.
    const d=v%2===0?1:-1;
    const shaft=112+51*d;
    if(v%4===0||v%4===3){
      timber(c,p,shaft-6,46,13,159);
      timber(c,p,shaft-31,118,63,11);
      live.push(['mill',shaft,122,41])
    }else{
      timber(c,p,shaft-25,201,51,6);
      barrel(c,p,shaft-12,199,11);barrel(c,p,shaft+12,199,11);barrel(c,p,shaft,170,11);
      chain(c,p,shaft,56,56);
      light(c,p,shaft,113,live,27)
    }
    for(let j=0;j<2;j++){
      const x=112-d*(59-29*j),y=100+j*27;
      rect(c,voidInk,x-19,y,39,218-y);
      for(let i=-17;i<17;i+=5){
        rect(c,i<2?p.mid:p.low,x+i,y,4,218-y);
        rect(c,i<2?p.high:p.mid,x+i,y,1,218-y)
      }
      for(let i=y+11;i<204;i+=35)timber(c,p,x-20,i,41,5);
      oval(c,p.dark,x,y,20,6);oval(c,p.high,x,y-1,18,5);
      for(let i=0;i<45;i++){
        const u=r(-16,15);
        rect(c,i%3?'#e8a84d':p.light,x+u,y-4-r(0,12-abs(u)*.5),2,2)
      }
    }
    for(let i=0;i<6;i++)weather(c,p,r,1,47+25*i,204,6)
  }
  function well(c,p,r,v,live){
    for(let j=0;j<4;j++){
      const x=52+40*j;
      timber(c,p,x-12,80,25,130);
      for(let y=87;y<200;y+=18){
        rect(c,p.dark,x-10,y,22,2);rect(c,p.low,x+3,y+2,7,16);
        rect(c,p.high,x-8,y+2,2,13)
      }
    }
    const y=v%2===0?128:106;
    for(const [rad,col] of [[52,p.dark],[49,p.high],[47,p.mid],[41,p.low],[40,p.rim],[39,p.deep]])oval(c,col,112,y,rad);
    for(let j=0;j<20;j++){
      const a=j*PI/10;
      line(c,p.dark,112+41*cos(a),y+41*sin(a),112+49*cos(a),y+49*sin(a));
      if(j%2===0)rect(c,p.light,111+45*cos(a+.14),y-1+45*sin(a+.14),2,2)
    }
    for(let j=-1;j<=1;j++){
      const x=112+j*18,drop=y+(j===0?12:-4);
      if(v%2===0){
        const length=j?16:56;
        chain(c,p,x,y-36,length);
        if(!j)light(c,p,x,y-12,live,31)
      }else{
        chain(c,p,x,y-36,drop-y+34);
        light(c,p,x,drop,live,31)
      }
    }
    for(let j=0;j<9;j++){
      const x=r(31,190),w=r(4,14);
      poly(c,p.dark,[x-w,204,x,204-r(8,35),x+w,204])
    }
  }
  function vault(c,p,r,id,v,live){
    masonry(c,p,r,0,0,span,224);
    rect(c,p.deep+'86',0,0,span,224);
    if(id!==2){
      if(v%3===0)door(c,p,id,r);
      else grating(c,p,112,v%2===0?105:93,v%2?24:37,117,live)
    }
    if(p.crown){
      for(const d of sides){
        const x=112+58*d;
        timber(c,p,x-12,89,25,128);
        for(let j=0;j<3;j++)timber(c,p,x-17,96+48*j,35,8);
        if(v%2===0)live.push(['pennant',x,103,65]);
        else{
          chain(c,p,x,102,29);
          light(c,p,x,133,live,32)
        }
        weather(c,p,r,id,x,203,8)
      }
    }else if(p.grain)granary(c,p,r,v,live);
    else if(p.ruin)well(c,p,r,v,live);
    else if(!id){
      const left=v%2?55:169;
      for(let j=0;j<3;j++)barrel(c,p,left+25*(j-1),202,12);
      if(v%3!==2)for(let j=0;j<2;j++)barrel(c,p,left+25*j-12,169,12);
      if(v%3===1)barrel(c,p,left,137,12);
      for(let j=0;j<3;j++){
        const a=span-left-12+j*12;
        timber(c,p,a,137,10,65);
        for(let i=0;i<3;i++)rect(c,gold,a+1,146+22*i,7,2)
      }
      if(v%3===2){
        const x=span-left;
        timber(c,p,x-17,125,33,8);chain(c,p,x,85,36);
        light(c,p,x,119,live,35);
        sag(c,gold,x-12,92,x+11,85,22,2)
      }
    }else if(id===1){
      const x=v%2?159:65;
      pipe(c,p,r,224-x,79);
      if(v%3===2)pipe(c,p,r,x,67);
      else live.push(['mill',x,134,41]);
      for(let j=0;j<28;j++){
        const u=r(16,210),h=r(11,29);
        rect(c,p.low,u,204-h,2,h);oval(c,p.pool,u+2,201-h,5,2);
        rect(c,p.water,u+2,198-h,4)
      }
    }else{
      for(let j=0;j<24;j++){
        const a=j*9+4,drop=r(9,27);
        sag(c,p.dark,a,7,a+11,178,drop,6);
        oval(c,p.mid,a,75+drop,7,27)
      }
      if(v%3===1)maw(c,p,r,112);
      else eye(c,p,112,114,v%2?28:34,live);
      for(const d of sides)for(let i=0;i<4;i++)bone(c,p,36+(1-d)*76,18+i*19,d)
    }
    rect(c,p.deep+'6f',0,171,span,47);
    // Carved voussoirs around the keystone leave an opening in the vault.
    for(let i=0;i<span;i++){
      const q=(i-112)/96,h=q*q>=1?222:round(133-83*Math.sqrt(1-q*q));
      rect(c,p.deep,i,-112,1,112+h)
    }
    const point=(a,d)=>[112+cos(a)*(96+d),133-sin(a)*(83+d)];
    for(let k=0;k<17;k++){
      const a=PI*k/17,b=PI*(k+1)/17-.012,s=k===8?-3:0;
      const A=point(a,s),B=point(b,s),C=point(a,16),D=point(b,16);
      poly(c,k%3===0?p.mid:p.low,[...A,...B,...D,...C]);
      line(c,p.high,...A,...B,2);line(c,p.mid,...C,...D);
      line(c,p.dark,...A,...C);
      if(k%5===1)line(c,p.rim,...A,...B)
    }
    for(const d of sides){
      const q=112+d*96;
      const u=d===-1?0:208;
      for(let j=132;j<218;j+=12){
        rect(c,p.low,u,j,16,11);rect(c,p.mid,u,j,16,2);rect(c,p.high,q-(d===1?0:2),j,2,11)
      }
      timber(c,p,u-3,128,22,7);timber(c,p,u-5,134,26,4);
      timber(c,p,u-4,197,24,8);
      if(id===0){
        line(c,voidInk,q,134,q-d*35,69,6);line(c,p.mid,q,134,q-d*35,69,4);
        line(c,p.high,q,134,q-d*35,69)
      }
      for(let j=0;j<12;j++){
        const a=round(q-d*r(0,81)),n=round(r(3,id===1?34:12));
        const start=round(133-83*Math.sqrt(1-((a-112)/96)**2));
        rect(c,id===1&&!p.grain?'#174550':p.low,a,start,2,n);
        if(id!==0&&r()>.5)rect(c,p.lamp,a,start+n)
      }
    }
    for(let j=0;j<15;j++){
      const x=r(3,220),h=r(8,39);
      if(!id||p.grain){
        if(j<4)timber(c,p,j*56+24,-112,12,136)
      }else{
        poly(c,p.dark,[x-7,0,x+8,0,x,h]);
        line(c,p.low,x-3,3,x,h,2);
        if(id===1)rect(c,p.high,x,h,1,2)
      }
    }
    if(!id||p.grain)timber(c,p,0,4,224,11);
    sag(c,voidInk,0,11,224,11,31,4);sag(c,p.mid,0,11,224,11,31);
    for(const d of sides){
      const x=112+81*d,y=round(r(103,141));
      chain(c,p,x,20,y-20);light(c,p,x,y+4,live,46)
    }
    if(p.ruin){
      for(let j=-2;j<=2;j++){
        const x=112+j*34,drop=round(7+r(3,14));
        chain(c,p,x,0,drop);
        if(j%2===0)light(c,p,x,drop+3,live,18)
      }
    }else if(id===2){
      const x=112;
      for(let j=0;j<8;j++){
        const w=round(r(11,27));
        oval(c,p.low,x+r(-57,57),32+sin(j)*14,w,w*.46)
      }
      for(const d of sides)for(let j=0;j<3;j++)sag(c,p.mid,x+d*5,41,x+d*84,12+j*13,7,3);
      if(v%3===1)eye(c,p,112,35,13,live)
    }else{
      chain(c,p,112,7,37);
      oval(c,voidInk,112,40,10);oval(c,p.mid,112,40,8);
      for(let j=0;j<4;j++)line(c,p.rim,112+sin(PI*.5*j)*6,40+cos(PI*.5*j)*6,112+sin(PI*.5*(j+1))*6,40+cos(PI*.5*(j+1))*6)
    }
    for(let j=0;j<5;j++){
      const u=round(r(34,187));
      live.push(['drip',u,round(134-83*Math.sqrt(1-((u-112)/96)**2)),u%7])
    }
    rect(c,vertical(c,144,218,[[0,p.deep+'00'],[1,p.deep+'a3']]),0,144,span,74);
    rect(c,vertical(c,218,359,[[0,p.dark],[.28,p.deep],[1,p.pool]]),0,218,span,141);
    for(const d of sides){
      const u=d<0?5:202;
      timber(c,p,u,227,15,85);timber(c,p,u-3,240,21,6);
      line(c,voidInk,u+7,267,u-d*54,229,7);
      line(c,p.low,u+8,267,u-d*54,229,4);line(c,p.mid,u+7,267,u-d*54,229);
      live.push(['light',u+10,270,28])
    }
    rect(c,vertical(c,267,359,[[0,p.pool],[.39,p.dark],[1,p.deep]]),0,267,span,92);
    for(let j=0;j<179;j++){
      const u=r(0,211),a=r(267,325);
      rect(c,j%3?p.low:p.water+'51',u,a,r(3,13))
    }
  }
  function stage(id,p,below,v){
    const z=sheet(span,470),r=randomSeed(12525+id*751+v*6738+(p.other?7659:0)),live=[];
    z.translate(0,112);
    if(below)vault(z,p,r,id,v,live);
    else roof(z,p,r,id,v,live);
    rect(z,voidInk,0,217,span,15);
    rect(z,p.low,0,220,span,8);rect(z,p.high,0,227,span);
    rect(z,p.light,0,217,span);
    for(let j=0;j<span;j+=14){
      rect(z,p.mid,j,218,13,4);
      rect(z,p.high,j+1,218,12);
      rect(z,p.high,j+2,221,r(2,9));
      rect(z,voidInk,j+2,219,2,1);
      if(j%4===0){
        timber(z,p,j+1,221,9,11);rect(z,iron,j+3,224,5,5);
        rect(z,gold,j+4,225,3,3);rect(z,butter,j+4,225)
      }
    }
    rect(z,vertical(z,256,358,[[0,voidInk+'00'],[1,voidInk+'b0']]),0,256,span,102);
    return {img:z.canvas,live,phase:v*4.16}
  }
  function wheel(p,R){
    const c=sheet(86,86);
    c.translate(43,43);
    for(let j=0;j<3;j++){
      const d=R-j*2;
      for(let i=0;i<30;i++){
        const a=tau*i/30,b=tau*(i+1)/30;
        line(c,[p.high,p.low,voidInk][j],cos(a)*d,sin(a)*d,cos(b)*d,sin(b)*d,2)
      }
    }
    return c.canvas
  }
  function spin(c,p,x,y,R,a,below,ring){
    if(below)c.drawImage(ring,x-43,y-43);
    for(let i=0;i<(below?8:4);i++){
      const u=a+i*tau/(below?8:4),h=cos(u),k=sin(u);
      const point=(d,j=0)=>[x+h*d-k*j,y+k*d+h*j];
      line(c,voidInk,x-1,y-1,...point(R-1),3);
      line(c,below?p.mid:iron,x,y,...point(R-1));
      if(below){
        line(c,p.mid,...point(R-5,-3),...point(R-5,4),3);
        line(c,p.high,...point(R-6,-3),...point(R-6,4))
      }else{
        poly(c,p.grain?'#fff1bc':'#c5785b',[...point(10,1),...point(R,1),...point(R,7),...point(10,4)]);
        line(c,p.dark,...point(10,4),...point(R,7));
        for(let j=10;j<=R;j+=5)line(c,p.low,...point(j),...point(j,4+j*.1))
      }
    }
    oval(c,iron,x,y,6);oval(c,p.mid,x,y,5);oval(c,p.rim,x,y,3);oval(c,voidInk,x,y,2)
  }
  const lights=[],pool=[];
  function animate(c,x,t,p,view,below,w,dim){
    for(const [kind,u,y,d] of view.live){
      const a=x+u,F=t+u*.37+view.phase;
      const extent=kind==='eye'?d*2.2:kind==='smoke'?34:kind==='mill'?d+4:Math.max(d,21);
      if(abs(a)>w*.5+extent)continue;
      if(kind==='light'){
          const intensity=(.64+.11*sin(t*4+u)+.051*cos(t*11+u))*(1-dim);
          if(intensity>.01){
            glow(c,a,y,d,p.lamp,intensity);
            if(!below)rect(c,butter,a,y,1);
            const light=pool[lights.length]??={};
            light.x=a;light.y=y;light.color=p.lamp;light.r=d;light.power=intensity;
            lights.push(light)
          }
          if(dim>.01){
            c.globalAlpha=dim;
            rect(c,p.dark,a-3,y-3,7,7);rect(c,p.low,a-1,y-1,2,2);
            c.globalAlpha=1
          }
      }else if(kind==='eye'){
        const v=F%6,open=v<.36?abs(v-.18)/.18:1,H=round(open*d*.42);
        oval(c,p.fire,a,y,d-1,H);
        oval(c,p.light,a,y,d*.7,H);
        const pos=a+round(d*.25*sin(F));
        oval(c,p.mid,pos,y,d*.28,H);
        oval(c,voidInk,pos,y,2,H);
        if(H>1)rect(c,butter,pos-2,y-1,2,2);
        glow(c,a,y,d*1.9,p.lamp,.42+.18*sin(F*2))
      }else if(kind==='pennant'){
        const radius=d>36?10:5;
        // The tops are sewn onto a rigid bar. A gust reaches each end
        // slightly later than the cloth near the seam.
        for(let j=0;j<d;j+=2){
          const b=round(a+4*(j/d)*sin(.15*j-3*t));
          const s=j>d-radius?d-j:radius;
          rect(c,'#73152f',b-s,y+j,2*s+1,2);
          rect(c,'#bd1c3c',b-s+1,y+j,s+1,2);
          rect(c,'#e89367',b-s+1,y+j,1,2);
          if(abs(j-12)<5)rect(c,butter,b-2+floor(abs(j-12)/2),y+j,5-abs(j-12),2)
        }
      }else if(kind==='flag'){
        for(let j=0;j<d;j++){
          const b=y+round((1+j*.1)*sin(.3*j-4*t)),h=10-round(j*.21);
          rect(c,p.crown?'#ac1233':p.mid,a+j,b,1,h);rect(c,p.crown?'#ee7d54':p.rim,a+j,b,1);
          if(j>6&&j<11)rect(c,butter,a+j,b+3,1,2)
        }
      }else if(kind==='smoke'){
        for(let i=0;i<7;i++){
          const k=(t*.26+i/7+d*.3)%1;
          c.globalAlpha=(1-k)*.46;
          const u=a-20*k+4*sin(F+i);
          oval(c,p.sun,u,y-38*k,2+k*7,2+k*4)
        }
        c.globalAlpha=1
      }else if(kind==='drip'){
        const j=(F*.48+d*.67)%1;
        if(j<.57){
          const v=round(lerp(y,218,j*j/.33));
          rect(c,p.water+'bf',a,v,1,3);rect(c,p.light,a,v+3)
        }
      }else if(kind==='mill'){
        const rotor=below?'wheel':'windmill';
        cache[rotor]??=rotatingSprite(below?44:38,below?8:4,below?36:60,
          (z,angle)=>spin(z,p,0,0,d,angle,below,cache.ring));
        cache[rotor](c,a,y,t*.57)
      }
    }
  }
  function draw(z,cam,w,t,g){
    const {index:id,town,site}=g.drop.raid,p=places[id+(site>3?3:0)],below=town.lane==='below';
    const a=g.drop.raid;
    const dim=!a.extinguished?0:calm?.matches||a.drainedAt==null?1:smooth(0,1.8,g.drop.age-a.drainedAt);
    lights.length=0;
    if(!cache||cache.p!==p)cache={p,lo:[],hi:[],ring:null};
    if(calm?.matches)t=0;
    const center=round(cam),left=-floor(w/2),views=below?cache.lo:cache.hi;
    const x=center-round(town.from||0);
    z.save();
    if(!below)backdrop(z,w,x,t,id,p,cache);
    else if(id===1&&!cache.ring)cache.ring=wheel(p,41);
    // Lay every piece of masonry before the live lights. Lamps near a
    // boundary illuminate both sides, including when their tile just left
    // the screen. Adjacent halos need no extra full-size draw.
    const first=floor((x+left)/span),last=floor((x+left+w-1)/span);
    const from=floor((x+left-48)/span),to=floor((x+left+w+47)/span);
    const offset=p.other?4:0;
    for(let i=from;i<=to;i++){
      const v=(i+offset)&7,view=views[v]||(views[v]=stage(id,p,below,v));
      if(i>=first&&i<=last)z.drawImage(view.img,i*span-x,-112)
    }
    for(let i=from;i<=to;i++){
      animate(z,i*span-x,t,p,views[(i+offset)&7],below,w,dim)
    }
    if(below)for(let j=0;j<29;j++){
      const u=round((15354+j*153-x*.87+3*t)%934-467);
      if(abs(u)>w*.5+5)continue;
      const v=round(247-(j*83+t*(5+j%3))%371);
      z.globalAlpha=.42+.32*sin(j+t*2);
      if(j%6===0)glow(z,u,v,8,p.lamp,.8);
      rect(z,j%3?p.rim:p.light,u,v,j%2+1,1)
    }
    if(dim>.01){
      z.globalAlpha=.5*dim;rect(z,'#070a26',left,-112,w,464)
    }
    z.restore()
  }
  return {draw,lights:()=>lights}
})();
