'use strict';
// The Seventh Seat. Paint the horizon behind the object in the same dusk
// as its island. The archive and the street journal share this small plate.
window.ferryArt=(()=>{
  const W=320,H=164,{round,sin,cos,PI}=Math;
  const sky=[
    ['282246','986394','ffc683','fff0ba','87486d','412e53'],
    ['30204a','b74a64','ff9750','ffdb83','90384a','46233b'],
    ['0d1739','144774','31a8a5','a3f5cb','20607a','122747'],
    ['271942','6e4588','d78fc2','ffe2ae','744985','35224f'],
    ['284675','5e8fb5','ffd397','fff4ce','a26765','473452'],
    ['277083','66aeac','ffcf82','fff2a8','9a5d48','38364a'],
    ['0d0c26','32275f','705690','ffaaae','513973','251f43']
  ];
  const ink='#130f21',iron='#272036',steel='#53405b',rust='#854443',
    brass='#c57442',gold='#f6b95e',cream='#fff1b2',wax='#c93437',red='#e95133',
    umber='#422039',tea='#8d4b37',rye='#f2b55d',paper='#ffdfa0',
    mint='#76e6c1',white='#fff9dc',tau=2*PI;
  function mix(a,b,t){
    t=Math.max(0,Math.min(1,t));
    const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16);
    const ch=i=>round(((x>>i)&255)*(1-t)+((y>>i)&255)*t);
    return '#'+((1<<24)+(ch(16)<<16)+(ch(8)<<8)+ch(0)).toString(16).slice(1)
  }
  function draw(canvas,site,state='open',time=0){
    if(canvas.width!==W)canvas.width=W;
    if(canvas.height!==H)canvas.height=H;
    if(!Number.isInteger(site)||!sky[site])site=0;
    const c=canvas.getContext('2d');
    c.imageSmoothingEnabled=false;
    let seed=(site+1)*1498;
    const rnd=n=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296*n)|0;
    const ashes=state==='ashes',dark=state==='dark'||state==='alone'||ashes,
      dim=state==='dim'||state==='unseen'||state==='harbor',
      radiant=state==='chorus',home=!site;
    let pal=sky[site].map(s=>'#'+s);
    const night=['#0c1025','#17213e','#35375e','#755677','#292845','#18172f'];
    if(dark||dim)pal=pal.map((col,i)=>mix(col,night[i],ashes?1:dark?.89:.54));
    if(radiant)pal=['#164668','#56acb0','#f9ba87','#fff5b5','#a15670','#362a4d'];
    const [zenith,skyline,haze,honey,mesa,shade]=pal;
    const left=site%2===0,xTown=home?258:left?73:245,sun=home?158:left?105:214;
    const rim=dark?'#8694ae':honey;
    const box=(col,x,y,w=1,h=1)=>{
      x=round(x);y=round(y);w=round(w);h=round(h);
      if(w<=0||h<=0||x>=W||y>=H||x+w<=0||y+h<=0)return;
      c.fillStyle=col;c.fillRect(x,y,w,h)
    };
    function oval(col,x,y,w,h=w){
      w=round(w);h=round(h);
      if(!h)return box(col,x-w,y,w*2+1);
      for(let j=-h;j<=h;j++){
        const dx=round(w*Math.sqrt(1-(j/(h+.19))**2));
        box(col,x-dx,y+j,2*dx+1)
      }
    }
    function line(col,x,y,u,v,w=1){
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v))));
      c.fillStyle=col;
      for(let i=0;i<=n;i++)c.fillRect(round(x+(u-x)*i/n),round(y+(v-y)*i/n),w,w)
    }
    function path(col,p,w=1){
      for(let i=2;i<p.length;i+=2)line(col,p[i-2],p[i-1],p[i],p[i+1],w)
    }
    function shape(col,p){
      let lo=H,hi=0;
      for(let i=1;i<p.length;i+=2){lo=Math.min(lo,p[i]);hi=Math.max(hi,p[i])}
      for(let y=Math.ceil(lo);y<hi;y++){
        const tips=[];
        for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
          const a=p[i+1],b=p[j+1];
          if((a>y)!==(b>y))tips.push(round(p[i]+(p[j]-p[i])*(y-a)/(b-a)))
        }
        tips.sort((a,b)=>a-b);
        for(let k=0;k<tips.length;k+=2)box(col,tips[k],y,tips[k+1]-tips[k]+1)
      }
    }
    function star(col,x,y,r=1){
      box(col,x-r,y,1+r*2);box(col,x,y-r,1,2*r+1);box(white,x,y)
    }
    function glint(x,y,phase=0){
      if(ashes)return;
      if(sin(time*2+phase)>.7)star(cream,x,y,2);
      else box(cream,x,y)
    }
    function halo(col,x,y,r){
      const old=c.globalAlpha;
      if(old==null)return;
      for(let i=0;i<5;i++){
        c.globalAlpha=(.036+i*.031)*old;
        oval(col,x,y,round(r*(1-.17*i)))
      }
      c.globalAlpha=old
    }
    function clouds(x,y,n,col,tip){
      for(let j=0;j<n;j++){
        const xx=x+j*8,yy=y+rnd(5),r=2+rnd(5);
        oval(tip,xx,yy,11,r);
        oval(col,xx-1,yy+1,13,r);
        box(col,xx-16,yy+2,28+rnd(19),2);
        box(tip,xx-7,yy+r+3,2+rnd(11))
      }
    }
    function skySea(){
      for(let i=0;i<H;i+=2){
        const col=i<=31?mix(zenith,skyline,i/31):i<=67?mix(skyline,haze,(i-31)/36):
          i<=84?mix(haze,honey,(i-67)/17):mix(honey,mesa,(i-84)/51);
        box(col,0,i,W,2)
      }
      const starInk=mix(honey,white,.28);
      for(let i=0;i<82;i++){
        const x=rnd(W),y=rnd(42);
        if(i%12===0&&!ashes)glint(x,y,i);
        else box(i%3?mix(skyline,starInk,.4):starInk,x,y)
      }
      const cy=home?42:site===4?29:site===6?28:46,r=home?15:11;
      for(let j=-30;j<=30;j++){
        const bg=j+cy<31?mix(zenith,skyline,(j+cy)/31):mix(skyline,haze,(j+cy-31)/36);
        for(let k=32;k>=r;k-=3){
          if(Math.abs(j)>k)continue;
          const span=round(Math.sqrt(k*k-j*j));
          box(mix(bg,honey,(33-k)/24),sun-span,cy+j,span*2+1)
        }
      }
      const disc=ashes?honey:dark?'#f4dcd7':site===2?'#d9ffee':'#fffaca';
      oval(disc,sun,cy,r);
      if(site===6||ashes)oval(mix(skyline,haze,.12),sun-5,cy-5,r-2);
      for(let i=0;i<14;i++){
        let x=rnd(W+16)-15,y=18+rnd(53);
        if(x>=sun-72&&x<sun+19&&Math.abs(cy-y)<14)continue;
        const col=mix(skyline,haze,(y-23)/54);
        clouds(x,y,2+rnd(6),mix(col,mesa,.32),mix(col,honey,.49))
      }
      for(let i=0;i<12;i++)box(mix(haze,honey,.56),sun-47+rnd(77),cy+8+rnd(19),5+rnd(20));
      for(let j=0;j<2;j++){
        const land=mix(mesa,haze,j?.46:.73);
        for(let x=-10;x<334;x+=7){
          const y=70+j*9+round(4*sin(x*.044+j*4));
          shape(land,[x,y,x+rnd(8),y-rnd(12),x+12,y+2,x+14,91,x,91])
        }
      }
      box(mix(haze,honey,.5),0,86,W,2);
      for(let i=0;i<120;i++){
        const x=rnd(W),y=88+rnd(36),col=mix(honey,mesa,(y-84)/51);
        box(mix(col,Math.abs(x-sun)<15?white:i%3?haze:mesa,.48),x,y,2+rnd(17))
      }
      for(let j=0;j<7;j++)clouds(-12+j*54,101+rnd(18),6,mix(mesa,haze,.45),mix(honey,haze,.3));
      for(let j=0;j<4&&!ashes;j++){
        const x=sun+(left?-1:1)*(j*8+22)+round(sin(time*.45)*2),y=22+rnd(11);
        path(shade,[x-2,y,x,y+1,x+2,y])
      }
    }
    function windowLight(x,y,w=1,h=2,lit=!dark){
      box(lit?gold:shade,x,y,w,h);
      if(lit)box(cream,x,y,w)
    }
    function roof(x,y,w,h,col=shade,point=6){
      box(col,x-w,y,w*2+1,h);
      shape(col,[x-w-2,y+1,x,y-point,x+w+2,y+1]);
      line(w>4?rim:mix(rim,col,.5),x-w-2,y,x,y-point);
      box(mesa,x-w,y+2,2*w+1)
    }
    function mill(x,y,r){
      oval(shade,x,y,r);oval(mesa,x,y,r-3);
      for(let i=0;i<10;i++){
        const a=tau*i/10+(dark?0:time*.08),dx=cos(a),dy=sin(a);
        line(shade,x,y,x+dx*(r+1),y+dy*(r+1),2);
        if(dy<.2)box(rim,x+dx*r,y+dy*r,3)
      }
      oval(shade,x,y,4);oval(brass,x,y,2);box(rim,x-1,y-2,2)
    }
    function island(){
      const x=xTown;
      // A tiny profile of each skyline on a shelf of hanging rock.
      for(let i=-49;i<50;i+=3){
        const h=round((1-Math.abs(i)/57)*17)+rnd(8);
        box(mesa,x+i,78,3,h);
        box(shade,x+i,82,3,h-5);
        if(i%4===0)box(mesa,x+i,82,1,h+rnd(8))
      }
      for(let i=-43;i<44;i+=8)roof(x+i,71-rnd(8),3+rnd(3),13,mesa,6+rnd(7));
      if(site===1||home){
        const b=x+4;
        roof(b,46,9,31,shade,16);box(shade,b-1,21,2,11);box(dark?mesa:wax,b+1,21,8,3);
        box(mesa,b-7,47,14,1);box(haze,b-5,48,10,12);
        box(shade,b-6,57,12,2);box(shade,b-2,47,4,3);
        shape(shade,[b-3,51,b+2,51,b+4,56,b-5,56]);
        box(mesa,b-11,59,23,2);box(rim,b-11,59,16);
        for(const d of [-5,0,5])windowLight(b+d,65,2,5,!ashes&&(!dark||home));
        if(home)for(let i=0;i<14;i++){
          const xx=x-23+rnd(22),y=49+rnd(13);
          box(shade,xx,y,2,21);oval(dark?mesa:rust,xx,y,7,4);
          box(dark?shade:brass,xx-4,y-4,7)
        }
      }else if(site===2||site===5){
        roof(x+7,54,12,23,shade,12);
        for(let i=0;i<4;i++)windowLight(x+i*5-1,59,2,4);
        if(site===2)mill(x-11,60,17);
        else{
          box(shade,x-39,49,2,28);line(shade,x-38,49,x-12,69);
          shape(mesa,[x-36,51,x-36,68,x-16,68]);box(rim,x-38,48,8,2);
          for(let j=0;j<9;j++)line(shade,x+22+j*2,76,x+23+j*2,58-rnd(8));
        }
      }else if(site===3||site===6){
        for(let i=-2;i<=2;i++){
          const y=38+Math.abs(i)*9,xx=x+i*10;
          box(shade,xx-5,y,11,36);
          oval(shade,xx,y,5,8);
          line(shade,xx,y-13,xx,y);box(rim,xx-2,y-8,4);
          oval(mesa,xx,y+7,2,6);windowLight(xx,y+5,1,6)
        }
      }else{
        for(let i=-1;i<=1;i++){
          const xx=x+i*17,y=i?51:40;
          roof(xx,y,7,36,shade,15);box(shade,xx,y-20,1,13);box(wax,xx+1,y-20,8,3);
          for(let j=0;j<3;j++)windowLight(xx-5+j*4,y+7,2,9)
        }
      }
      for(let i=-43;i<=42;i+=7){
        const h=site===2&&i>=-25&&i<5?2:rnd(7)+3;
        roof(x+i,78-h,3,h,shade,h>2?3+rnd(4):2);
        windowLight(x+i-1,76,2,2,!ashes&&(home||!dark)&&(!dim||i%3===0))
      }
      box(shade,x-53,78,105,4);box(mesa,x-55,81,110);
      for(let j=-43;j<=42;j+=14){
        const h=2+Math.floor(5*cos(j/17));
        if(h<1)continue;
        box(mesa,x+j,82,2,h);line(shade,x+j+2,81,x+j,81+h)
      }
      for(const d of [-1,1]){
        path(shade,[x+d*33,74,x+d*49,77,x+d*81,58]);box(shade,x+d*46,67,2,13)
      }
      clouds(x-54,97,6,mix(haze,mesa,.45),mix(haze,honey,.55))
      if(state==='lit'){
        // A supply line keeps the watch fire burning.
        const col=[gold,gold,mint,mint,gold,mint,cream][site];
        const xx=x+32,dy=round(sin(time*4));
        box(shade,xx-1,64,3,13);box(shade,xx-4,63,9,3);
        shape(col,[xx-3,63,xx-4,60,xx-2,61,xx+dy,54,xx+3,60,xx+4,63]);
        box(white,xx-1,59,2,4);box(col,xx+2,52+dy);
        glint(xx-3,49,2);halo(col,xx,60,16+dy)
      }
    }
    function dock(){
      const edge=left?313:4;
      for(let y=115;y<164;y+=10){
        const sunward=y===115;
        box(ink,0,y,W,10);box(sunward?tea:umber,0,y,W,9);box(sunward?gold:rust,0,y,W);
        for(let i=0;i<35;i++){
          const x=rnd(W),v=rnd(7)+y+1;
          box(i%3?iron:rust,x,v,3+rnd(29));
          if(i%6===0)box(tea,x+1,v-1,4)
        }
        for(let x=rnd(80);x<W;x+=100){
          line(ink,x,y,x+3,y+9,2);box(brass,x+6,y+4,2);box(ink,x-5,y+5,2)
        }
      }
      const d=left?-1:1;
      // Cropped uprights, ferrules and a lazy hemp line frame the far sky.
      for(const x of [edge,edge+18*d]){
        box(ink,x-6,-4,13,124);box(umber,x-4,0,8,117);
        box(rust,x+d*4,0,1,115);box(tea,x+d*6,0,1,114);
        for(let j=0;j<11;j++)box(iron,x-4+rnd(8),rnd(95),1,6+rnd(18));
        for(const y of [14,87,99]){
          box(ink,x-7,y,16,8);box(steel,x-7,y+1,14,4);box(brass,x-2,y+1,8);
          box(ink,x,y+3,2,2);box(gold,x,y+3)
        }
      }
      for(const y of [2,9]){
        for(let i=0;i<63;i++){
          const x=edge+d*i,h=y+round(7*sin(i/14));
          box(ink,x,h,1,3);box(i%3===0?gold:tea,x,h+1)
        }
      }
      const post=left?4:316;
      box(ink,post-8,94,17,39);box(umber,post-3,96,11,36);
      oval(iron,post,94,9,2);box(brass,post-7,92,13);
      for(let i=0;i<3;i++){
        line(ink,post-8,99+i*4,post+7,103+i*4,4);
        line(brass,post-8,99+i*4,post+7,103+i*4,2)
      }
      // The rope coils at the foot of the far mooring post.
      const knot=left?17:301,s=left?1:-1;
      path(ink,[post,109,knot,127,knot+18*s,139,knot+42*s,130],4);
      path(tea,[post,109,knot,127,knot+18*s,139,knot+42*s,130],2);
      for(let j=0;j<3;j++){
        const y=129-j*4;
        oval(ink,knot,y,15,6);oval(tea,knot,y,14,5);
        oval(ink,knot,y-1,9,2);
        for(let u=-11;u<=9;u+=4)box(brass,knot+u,y+4-round(u*u/45),2,1)
      }
      box(gold,knot-3,116,6)
    }
    function button(x,y,missing=false){
      if(missing){
        oval('#682139',x,y,4);oval('#af2a34',x,y,3);
        path(paper,[x-2,y-1,x+1,y+1,x-1,y+6]);
        line(gold,x+1,y-2,x-1,y+1);box('#511d31',x,y,2);
        return
      }
      oval(umber,x,y+1,5);oval(brass,x,y,4);oval(gold,x-1,y-1,3);
      box(cream,x-3,y-3,4);box(white,x-3,y-2);
      box(tea,x-2,y-1,1,2);box(tea,x+1,y-1,1,2)
    }
    function coat(){
      // The little coat has been hung to dry. Its lowest brass button
      // was torn out, leaving the two ends of a pale thread.
      const wine='#501931',fold='#8f1e33',scarlet='#cc2b31',hot='#fa5234',hem='#ff9760';
      box(ink,96,0,6,15);box(brass,97,0,3,13);
      path(ink,[99,15,93,11,94,7,100,5,105,9,100,17,100,31],3);
      path(gold,[100,16,94,12,95,8,100,6,105,10,101,17,101,30]);
      path(ink,[56,48,98,25,143,47],5);path(brass,[57,48,99,26,144,47],3);
      oval(ink,102,141,61,5);oval(umber,100,140,51,3);
      shape(ink,[78,34,82,20,96,15,115,18,126,34,143,41,152,54,164,99,144,109,134,83,144,132,127,139,101,136,92,140,51,136,63,85,49,108,28,97,43,60,57,42]);
      shape(wine,[62,42,76,37,62,83,48,105,31,96,44,62]);
      shape(fold,[58,45,74,38,59,77,49,92,35,88,46,60]);
      shape(scarlet,[57,48,67,41,58,64,49,76,39,84,48,59]);
      path(hot,[60,44,49,56,36,85],2);
      shape(scarlet,[120,34,142,43,151,58,161,97,145,105,133,78]);
      shape(hot,[133,42,142,45,149,60,155,85,144,79]);
      path(hem,[133,39,143,45,151,62,161,96]);
      for(let i=0;i<2;i++){
        const a=i?141:34,b=i?157:51;
        line(wine,a,i?94:84,b,i?86:93,3);line(gold,a,i?96:86,b,i?88:95);
        line(hem,a,i?101:91,b,i?93:100)
      }
      shape(fold,[67,43,92,35,128,40,133,78,141,131,119,137,99,133,87,137,54,134,66,76]);
      shape(scarlet,[72,48,98,56,93,124,84,134,59,132,65,110,70,69]);
      shape(wine,[69,54,71,70,64,112,54,132,58,111,66,76]);
      shape(hot,[104,56,122,45,128,55,131,93,139,129,108,133]);
      shape(scarlet,[107,69,124,65,124,98,129,122,113,129]);
      path(hem,[125,43,131,69,132,85,141,129],2);
      path(hot,[76,59,78,105,71,128],2);path(hot,[83,63,90,70,87,99]);
      shape(wine,[95,49,106,52,109,125,101,135,92,131,96,119]);
      shape(fold,[96,62,104,58,107,126,99,132,96,128]);
      path(gold,[58,125,84,128,98,125,114,128,138,124]);
      path(hem,[56,129,88,133,97,130,113,132,139,128]);
      for(let y=68;y<122;y+=4)box(hem,104+round((y-66)/25),y,1,2);
      for(const d of [-1,1]){
        const x=d<0?70:125;
        line(wine,x-6,98+d*2,x+6,98-d*2,4);line(hot,x-6,98+d*2,x+6,98-d*2);
        for(let j=0;j<5;j++)box(paper,x-5+j*3,99+round((2-j)*d*.85))
      }
      for(let j=0;j<6;j++){
        const x=99+round(j*.4),y=67+8*j;
        oval(umber,x,y,3);oval(brass,x,y,2);box(gold,x-2,y-2,4,3);
        box(cream,x-1,y-2,2);box(tea,x,y)
      }
      button(101,117,true);
      shape(wine,[64,41,70,32,82,18,98,14,112,16,122,21,128,35,135,42,119,59,97,66,79,58]);
      shape(scarlet,[65,40,77,24,89,18,105,16,118,20,132,40,119,52,98,60,78,52]);
      shape(hot,[76,26,85,20,107,17,117,20,130,35,117,29,97,26,82,30]);
      path(hem,[84,20,99,16,114,18,123,26,131,36],2);
      shape(ink,[77,39,83,31,96,26,111,28,121,36,116,46,101,55,84,49]);
      path(wine,[80,37,98,31,112,33,118,37],2);
      path(cream,[69,42,79,41,93,50,101,58,110,50,120,42,132,39],3);
      line(brass,93,56,105,55,3);box(gold,94,56,11);glint(106,54,1);
      for(let i=0;i<11;i++)box('#dc5533',72+rnd(19),67+rnd(22),2);
      button(176,142);glint(174,139,2);
      path(cream,[180,143,190,146,202,144,206,147])
    }
    function ledger(){
      const rule='#d38d57',mark='#774137',tan='#e1a05a';
      oval(ink,201,141,95,9);
      shape(ink,[97,131,125,63,188,58,203,64,216,57,279,61,299,136,222,141,205,146,193,141,104,140]);
      shape(tea,[101,129,126,65,193,65,205,74,216,59,279,64,295,133,214,139,205,143,191,138,105,136]);
      for(let i=6;i>=0;i-=2){
        const b=i?i>3?tea:brass:paper;
        shape(b,[106,127+i,128,55+i,143,51+i,182,54+i,202,63+i,204,135+i,181,127+i,142,125+i]);
        shape(i?b:'#ffedb3',[204,135+i,202,63+i,219,54+i,253,51+i,272,54+i,290,125+i,257,124+i,221,128+i])
      }
      for(let y=0;y<7;y++){
        const a=67+y*8;
        path(rule,[129-y*2,a,165,a,196,a+4]);
        path(tan,[211,a+5,239,a,269+y*2,a-1])
      }
      path(cream,[107,125,129,55,142,52,181,55,200,63],2);
      shape('#d29558',[186,57,201,64,207,60,211,129,204,135,201,133]);
      line(tea,201,64,204,134,2);
      for(let i=0;i<6;i++){
        const x=125-i*2,y=70+i*8;
        for(let j=0;j<9;j++)box(mark,x+5+j*5,y+rnd(2),1+rnd(4),1+rnd(2));
        box(mark,178,y+2,6);box(mark,187,y+3,rnd(4)+1,2)
      }
      for(let i=0;i<4;i++)box(tea,136+i*12,59,7,3);
      path(wax,[213,68,240,64,267,63],2);
      for(let i=0;i<7;i++){
        const x=218+8*i,y=85-round(sin(i*.48)*4);
        line(tea,x,y-4,x+2,y+12,3);line(umber,x+1,y-3,x+3,y+11);
        box(tea,x-1,y-6,3,2)
      }
      for(let i=0;i<32;i++)box(tan,225+rnd(55),103+rnd(14),1+rnd(4));
      shape(wax,[200,119,206,121,216,152,208,149,202,155]);
      shape(red,[204,126,206,126,214,150,210,147]);box(gold,205,140,6,2);
      oval(rust,131,114,10,8);oval(wax,131,113,8,7);oval(red,130,111,6,4);
      path(gold,[126,112,129,109,132,114,135,108]);
      // Ink, nib and a single gull feather on the plank.
      oval(ink,76,137,21,5);
      shape(ink,[64,105,88,105,88,114,95,120,93,137,59,137,57,120,64,115]);
      box(steel,62,120,28,12);box(iron,66,120,18,12);box(mint,63,121,2,8);
      box(brass,63,108,25,4);box(cream,66,108,18);
      shape(steel,[75,108,98,66,129,27,125,48,113,71,93,86]);
      shape(paper,[79,99,96,63,129,27,122,49,111,68,102,71,107,72,92,84]);
      path(white,[75,109,93,76,128,28],2);
      for(let i=0;i<7;i++)line(brass,98+i*3,72-i*4,111+i*2,66-i*4);
      glint(63,122)
    }
    function roll(){
      oval(ink,119,140,104,8);
      // Two coaxial brass discs trapping a walnut spindle.
      for(const x of [44,158]){
        box(ink,x-4,61,10,71);box(brass,x-2,66,4,62);
        box(iron,x-15,128,32,7);box(brass,x-14,127,30,3);box(gold,x-13,127,26)
      }
      box(ink,22,59,165,14);box(tea,24,61,161,10);box(gold,24,62,161,2);
      for(const x of [47,152]){
        oval(ink,x,67,15,39);oval(brass,x,66,13,36);oval(gold,x-2,65,11,34);oval(tea,x-2,67,9,31)
      }
      box(umber,49,33,101,69);box(paper,50,35,97,64);
      for(let j=0;j<18;j++){
        box(mix(cream,brass,(18-j)/23),50,35+j,97);
        box(mix(paper,rust,j/18),50,65+j,97)
      }
      oval(tea,49,67,11,34);oval(brass,47,66,11,33);
      oval(ink,45,66,10,30);oval(umber,44,66,8,27);
      for(let j=0;j<6;j++)oval(j%2?tea:gold,44,66,7-j,24-j*3);
      box(ink,27,58,16,17);box(brass,28,60,15,12);
      box(cream,28,61,15);oval(iron,28,66,5,8);oval(gold,27,65,4,6);oval(tea,27,65,2,4);
      for(const x of [58,138])box(brass,x,36,2,27);
      // Hand-cut paper drops over the lip, doubles back, then pools.
      shape(umber,[60,61,141,61,153,107,172,123,219,126,222,143,130,146,93,139,75,113]);
      for(let y=58;y<=141;y++){
        const q=(y-58)/83,dx=round(49*q*q*q+5*q),
          b=y<86?mix(cream,paper,(y-58)/28):y<117?mix(paper,'#cf8752',(y-86)/31):mix(brass,paper,(y-117)/24);
        const x=60+dx,w=81+round(q*20);
        box(b,x,y,w);box(rust,x+5,y);box(tea,x+w-5,y);box(cream,x,y,2);
        if((y-58)%7<3){box(tea,x+2,y,2);box(tea,x+w-3,y,2)}
        if((y-58)%8===3)box('#d69559',x+8,y,w-16)
      }
      const tune=[1,3,4,7,6,5,4,2,3,4];
      for(let i=0;i<tune.length;i++){
        const y=61+i*8,q=(y-58)/83,x=69+round(49*q*q*q+5*q);
        const hole=(a,b)=>{box(cream,a,b+2,6,2);box(umber,a,b,6,3)};
        hole(x+7*tune[i],y);
        if(i%3===0)hole(x+3,y);
        if(i===3||i===7)hole(x+18,y)
      }
      shape(gold,[140,138,212,137,212,142,118,143,108,140]);box(cream,117,141,95);
      box(umber,211,129,9,14);box(tea,213,129,8,12);box(paper,220,130,2,10);
      glint(50,33);glint(155,38,1.4);
      for(const [x,y] of [[183,67],[199,46],[212,52]]){
        const dy=round(2*sin(time+x));
        oval(cream,x,y+dy,3,2);box(cream,x+2,y-8+dy,1,9);line(cream,x+3,y-8+dy,x+6,y-6+dy)
      }
    }
    function grain(){
      oval(ink,208,139,77,9);
      // A few full heads lie above the loose kernels.
      for(const [tipX,tipY] of [[132,64],[106,90],[72,108],[77,130]]){
        const angle=Math.atan2(143-tipY,182-tipX),a=cos(angle),b=sin(angle);
        line(umber,tipX,tipY,182,143,4);line(brass,tipX,tipY,182,143,2);
        line(cream,tipX,tipY,182,143);
        for(let n=5;n>=0;n--)for(const v of [-1,1]){
          const x=tipX+a*(n*5+v),y=tipY+b*(n*5+v),
            u=x-6*a-v*6*b,z=y-6*b+v*6*a;
          line(umber,u-1,z-1,x-1,y-1,5);
          line(rye,u,z,x,y,3);line(cream,u,z,x,y);
          line(gold,u-7*a,z-7*b,u,z)
        }
        line(gold,tipX-13*a,tipY-13*b,tipX,tipY,2)
      }
      const wheat='#eeb070',flax='#ffcf80',tan='#c67e4c',deep='#974a3e',dye='#9f392c';
      shape(ink,[176,43,187,36,178,14,194,16,212,11,225,17,245,14,237,37,253,54,263,87,271,125,267,137,238,143,190,145,155,140,144,130,149,108,150,83,162,61]);
      shape(deep,[177,44,190,39,181,16,195,18,210,13,226,19,242,16,234,38,249,54,261,89,268,124,264,135,236,141,195,143,155,138,147,130,152,105,153,83,164,61]);
      shape(tan,[178,45,207,38,232,42,248,62,254,82,252,119,238,136,198,141,159,136,151,125,156,102,157,79,168,61]);
      shape(wheat,[156,104,160,79,170,60,189,45,206,43,221,53,237,70,245,100,241,124,204,134,162,129]);
      shape(flax,[155,94,163,70,185,47,198,41,180,68,170,88,169,113,159,118]);
      path(cream,[148,128,153,104,154,81,165,60,183,44],2);
      path(flax,[153,129,170,123,175,131,199,136],2);
      shape(deep,[167,135,185,136,174,138]);
      shape(deep,[198,45,207,38,214,41,230,67,207,49]);
      shape(tan,[186,49,200,41,187,62,180,66]);
      shape(flax,[184,17,196,20,210,14,224,21,240,17,232,32,193,34]);
      for(let x=188;x<240;x+=9)line(deep,x,19+rnd(5),x+(x<214?4:-3),33,2);
      for(let j=0;j<4;j++){
        const y=31+j*2;
        line(umber,188,y,236,y-2,3);line(j===0?cream:brass,188,y,236,y-2)
      }
      oval(ink,234,34,5);oval(gold,234,33,4);box(brass,234,29,1,7);
      path(umber,[235,34,250,41,264,40,254,32,237,34,249,55,248,64],2);
      path(gold,[235,34,250,41,264,40,254,32,237,34,249,55,248,64]);
      for(let j=0;j<206;j++){
        const x=163+rnd(88),y=70+rnd(59);
        if(y<85&&(x<171||x>245))continue;
        box(j%3?tan:flax,x,y,rnd(2)+1)
      }
      // The noon seal overlaps an uneven impression of a small left hand.
      const x=191,y=88;
      oval(dye,x,y,12);oval(wheat,x,y,9);oval(dye,x,y,7);
      for(let j=0;j<12;j++){
        const a=j*tau/12;
        line(dye,x+13*cos(a),y+13*sin(a),x+17*cos(a),y+17*sin(a),2)
      }
      const mud='#714047';
      shape(mud,[218,106,220,99,232,96,240,100,236,113,230,117,223,115]);
      for(const p of [[222,102,217,90],[225,99,224,85],[231,99,232,87],[236,100,241,92],[236,107,246,100]]){
        line(mud,...p,4);oval(mud,p[2]+1,p[3]+1,2)
      }
      box(tan,227,111,3);box(wheat,221,91);box(wheat,229,105,2);
      path(mud,[171,117,194,120,211,117],2);
      for(let k=0;k<36;k++){
        const x=84+rnd(197),y=x<152?128+rnd(24):143+rnd(12);
        box(ink,x,y+2,5);box(rye,x,y,4,2);box(paper,x+1,y,3)
      }
      glint(233,32)
    }
    function boot(x,y,back){
      const hide=back?'#88402e':'#b6592d',fold=back?'#bc582d':'#e78337',felt='#563045';
      const p=(col,a)=>shape(col,a.map((v,i)=>v+(i%2?y:x)));
      const b=(col,u,v,w,h)=>box(col,u+x,v+y,w,h);
      p(ink,[0,-50,34,-55,37,-45,33,-42,35,-19,49,-15,56,-6,55,0,44,5,0,3,-2,-9,3,-22]);
      p(felt,[3,-44,30,-48,33,-20,48,-13,53,-6,52,-1,35,1,1,0,1,-8,6,-21]);
      p(hide,[7,-42,29,-44,31,-19,47,-12,52,-6,47,-4,11,-4,6,-12,9,-22]);
      p(fold,[24,-44,28,-45,31,-21,28,-19,23,-25]);
      p(fold,[33,-15,47,-13,51,-7,38,-8]);
      p(gold,[38,-14,46,-12,48,-10,37,-11]);
      p(tea,[2,-49,32,-53,35,-46,2,-41]);p(fold,[2,-48,32,-52,33,-47,2,-43]);
      line(cream,x+3,y-48,x+31,y-52);
      line(gold,x+4,y-42,x+32,y-46);
      line(cream,x+5,y-1,x+50,y-1);
      b(ink,13,-34,18,14);b(felt,14,-34,15,14);
      for(let i=0;i<3;i++){
        const a=y-34+i*5;
        line(gold,x+15,a,x+28,a+4);line(gold,x+15,a+4,x+28,a);
        b(cream,14,-34+i*5,2,2);b(cream,28,-34+i*5,2,2)
      }
      b(ink,7,-12,9,6);b(tea,7,-13,8,6);b(gold,9,-11,2,1);
      for(let i=0;i<3;i++)b(brass,5+i*11,1,6,1)
    }
    function boots(){
      const pine='#195058',jade='#358780',aqua='#43d7a9';
      oval(ink,107,137,94,8);
      // Green ferry lamp with a copper hood, handle and two wire guards.
      oval(ink,71,46,19,24);oval(brass,71,45,17,21);oval(ink,71,45,16,20);
      box(steel,62,35,18,14);box(ink,66,36,10,11);box(gold,67,37,2,8);
      shape(ink,[41,65,49,56,57,51,57,44,85,44,85,50,94,57,101,66,97,71,96,121,103,130,102,139,39,139,39,131,46,118,44,69]);
      shape(jade,[45,64,62,49,80,49,97,64]);
      shape(pine,[45,64,60,54,77,51,84,62]);
      box(brass,56,48,30,3);box(gold,58,47,28);
      box(tea,44,62,54,6);box(gold,44,63,52,2);box(cream,46,63,30);
      box(pine,48,70,46,50);
      const glow=dark?'#6fa396':aqua;
      for(let i=0;i<6;i++)box(mix(pine,glow,i/5),49+i*3,71,44-i*6,46);
      box(dark?jade:mint,61,82,20,34);
      if(!dark){
        const shift=round(1.4*sin(time*5));
        shape('#b3ffb0',[59,102,65,96,71+shift,78,76,95,82,100,81,113,61,113]);
        shape(white,[64,108,70-shift,89,77,110,73,113,65,113]);
        glint(71,95);halo(mint,71,94,36+shift)
      }
      for(const d of [-1,1]){
        const x=71+d*19;
        line(iron,x,69,71-d*19,118,2);
        line(jade,x,69,71-d*19,117);box(cream,x-1,70,1,45)
      }
      box(iron,48,116,47,7);box(gold,46,120,50,2);
      box(pine,42,128,57,8);box(jade,43,129,55,3);box(gold,44,129,54);
      box(brass,45,135,52,2);box(cream,78,135,15);oval(ink,71,130,4);oval(gold,70,129,3);
      for(let i=0;i<14;i++)box(dark?jade:mint,46+rnd(41),141+rnd(13),1+rnd(8));
      boot(128,126,true);boot(98,140,false);
      box(cream,101,96,1,2);
      path(mint,[159,118,160,112,162,110,161,106]);glint(168,115,1.8)
    }
    function pipes(){
      oval(ink,203,139,88,9);
      const patina='#287173',shadow='#1c3750';
      for(let j=0;j<7;j++){
        const x=125+j*23,y=76-j*9;
        // Each pipe has a rolled lip with a dark elliptical mouth.
        oval(ink,x,131,13,6);
        box(ink,x-13,y,26,132-y);
        oval(patina,x,130,11,5);
        box(shadow,x-11,y,22,131-y);box(patina,x-10,y,13,131-y);
        box('#64b2a2',x-8,y,3,129-y);box(mint,x-9,y,1,114-y);
        for(const yy of [y+3,y+11,119,127]){
          box(umber,x-12,yy,25,5);box(brass,x-11,yy,23,4);
          box(gold,x-10,yy,15,2);box(cream,x-8,yy,4,3)
        }
        oval(ink,x,y,14,7);oval(brass,x,y-1,13,6);oval(gold,x,y-2,13,5);
        oval(cream,x-1,y-3,11,4);oval(ink,x,y-2,10,4);oval(shadow,x+1,y,8,2);
        oval(ink,x,y+22,3,4);box(gold,x-2,y+26,4);
        if(j%2===0)glint(x-6,y-6,j);
        if(!dark&&j>1){
          for(let i=0;i<=2;i++)box(mint,x-6+rnd(9),y-14-i*7+round(sin(time+j+i)*2),1+i)
        }
      }
      const coil=[251,42,265,49,274,51,252,54,263,58,274,59,252,65,269,72,273,77,270,88,259,98];
      path(umber,coil,3);path(red,coil,2);box(cream,254,54,3);box(gold,257,66,4);
      box(ink,111,132,167,10);box(tea,113,133,162,7);box(brass,114,133,159);
      for(const x of [115,163,211,259]){
        box(ink,x,134,10,11);box(rust,x+1,135,8,6);box(gold,x+1,135,7)
      }
      const loop=[121,106,134,103,159,109,181,103,212,106,241,101,261,102,243,97,219,100,191,98,168,101,140,97,121,101];
      path(umber,loop,4);path(wax,loop,3);path('#fc6041',loop);
      const thread=[233,103,221,94,219,87,231,91,235,103,250,94,263,98,255,104,236,103,243,118,241,136,250,149,276,152,292,146];
      path(ink,thread,3);path(red,thread,2);
      path('#ffb16f',[233,103,221,94,219,87,230,91,234,100]);
      line(ink,234,104,219,124,3);line(wax,234,104,219,124,2);
      oval(ink,218,125,6);oval(gold,218,124,5);oval(rust,218,124,3);box(cream,216,120,4);
      oval(wax,234,102,5);box(red,231,99,5,4);box(cream,232,99,3);
      glint(221,122,.4)
    }
    function sealed(){
      const x=left?140:36;
      oval(ink,x+72,134,78,7);
      box(ink,x-2,51,145,84);box(brass,x,53,141,79);box(paper,x+1,54,139,76);
      for(let j=0;j<48;j++)box('#ebb473',x+4+rnd(130),58+rnd(70),1+rnd(3));
      line(brass,x+1,129,x+65,88,2);line(brass,x+138,129,x+75,88,2);
      shape(tea,[x,54,x+140,54,x+70,106]);
      shape('#efba72',[x,54,x+140,54,x+70,103]);box(cream,x,54,141,2);
      box(tea,x+69,53,4,80);box(gold,x+69,53,2,78);
      oval(tea,x+70,98,15);oval(wax,x+70,96,14);oval(red,x+70,95,11);oval(wax,x+70,96,9);
      shape(gold,[x+63,97,x+77,97,x+73,101,x+67,101]);
      box(gold,x+69,89,2,8);line(gold,x+70,89,x+76,95);glint(x+61,87)
    }
    function crossing(){
      // Six far hearths. The seven hooks and benches tell the rest of
      // the story, with different travellers on the return trip.
      const n=radiant||state==='kept'?6:state==='mixed'?3:0;
      const folk=state==='harbor'?7:radiant?7:state==='mixed'?3:state==='kept'?2:0;
      const lights=ashes?0:state==='open'||state==='alone'?1:state==='mixed'?4:7;
      for(let i=0;i<6;i++){
        const x=14+i*33,y=46+round(11*sin(i*1.19))+i*2;
        const col=mix(shade,haze,.30);
        shape(col,[x-14,y,x+13,y,x+5,y+6,x,y+12,x-6,y+5]);
        for(let j=-1;j<2;j++)roof(x+j*6,y-3-rnd(3),2,6,col,4+rnd(4));
        box(col,x-15,y,30,2);box(col,x,y-15,1,13);
        if(i<n){
          const warm=radiant||i%2===1;
          oval(warm?gold:mint,x,y-15,2);star(warm?cream:white,x,y-15,2);
          for(let j=0;j<4;j++)box(cream,x-9+j*5,y-3)
        }
      }
      island();
      if(!ashes){
        for(let y=46;y<52;y++)box(gold,248,y,17);
        box(cream,249,45,14,4);box(white,250,45,8,2);glint(247,46);
        halo(gold,254,46,21)
      }
      for(let j=0;j<50;j++){
        const col=mix(mesa,zenith,j/36);
        box(col,0,114+j,W);
        for(let i=0;i<11;i++){
          const x=rnd(W),near=Math.abs(sun-x)<30;
          box(mix(col,near?rim:shade,.41),x,114+j,4+rnd(23))
        }
      }
      for(let i=0;i<36&&!ashes;i++){
        const y=117+rnd(46);
        box(i%2?brass:haze,240+rnd(27)+round(2*sin(y+time)),y,2+rnd(9))
      }
      const raw=ashes?'#4c3f53':'#aa5440',gilt=ashes?'#65617a':gold;
      for(const x of [47,229]){
        box(ink,x-3,53,8,63);box(raw,x,54,3,58);box(gilt,x,54,1,38);
        box(ink,x-4,51,10,7);box(raw,x-3,52,8,3);box(gilt,x-3,52,7);
        oval(ink,x+1,48,4);oval(gilt,x+1,47,2);
        if(!ashes){
          const end=round(2*sin(time+x));
          shape(radiant?mint:wax,[x,59,x-17,62,x-25,60+end,x-18,65,x-23,70+end,x,66]);
          path(cream,[x,60,x-16,63,x-21,61+end]);
        }
      }
      for(let i=0;i<183;i++){
        const y=55+round(15*sin(i*PI/182));
        box(ink,47+i,y,1,2);if(!(i%5))box(raw,47+i,y)
      }
      line(ink,47,60,19,111,2);line(ink,229,58,263,99,2);
      shape(ink,[12,95,33,108,67,111,201,111,232,106,264,87,262,111,249,128,229,139,209,143,66,143,35,132,21,115]);
      shape(umber,[18,103,39,111,229,111,259,95,256,112,247,123,227,135,204,140,70,140,38,128]);
      box(tea,44,112,186,15);box(iron,58,126,159,9);
      // Keep the seven divisions readable, even on an empty boat.
      for(let i=0;i<7;i++){
        const x=66+24*i,y=55+round(15*sin((x-47)*PI/182));
        const lit=i<lights;
        if(lit){
          box(ink,x-1,y,3,7);box(ink,x-5,y+5,11,12);box(ink,x-3,y+17,7,2);
          box(brass,x-4,y+6,9,10);box(radiant&&i%2?mint:gold,x-4,y+7,9,7);
          box(cream,x-2,y+7,5,6);box(white,x-1,y+8,3,4);glint(x-1,y+5,i);
          box(tea,x-1,y+17,3,4);halo(gold,x,y+10,18)
        }else{
          line(ink,x,y,x,y+6);path(ink,[x,y+6,x+3,y+6,x+3,y+4]);
        }
        box(ink,x-9,99,19,19);box(raw,x-7,100,15,17);
        box(gilt,x-8,100,17);box(iron,x-5,103,11,11);box(tea,x-4,103,9,11);
        box(ink,x-10,111,21,3);box(raw,x-9,111,19);
        if(i<folk){
          const v=i%3===0?3:0;
          const hood=[rust,'#498083',steel,'#a14848','#4a7d83','#764b73',wax][i];
          const faceLeft=i%3===2;
          shape(ink,[x-10,115,x-8,102+v,x-4,94+v,x+6,94+v,x+9,105+v,x+10,115]);
          oval(ink,x,95+v,7,8);oval(hood,x,94+v,6,7);
          const eye=x+(faceLeft?-6:-2);
          box(ink,eye,94+v,9,5);box(gold,eye+2,95+v,1,2);box(gold,eye+6,95+v,1,2);
          shape(hood,[x-8,113,x-4,102+v,x+5,102+v,x+8,113]);box(brass,x-5,101+v,11,2);
          path(rim,[x-6,93+v,x-3,88+v,x+2,87+v]);box(cream,x-4,101+v,4);
          line(ink,x-3,106+v,x-4,113);box(gold,x+1,106+v,2,1);
          if(i===6)box(cream,x+1,110+v)
        }
      }
      const gunwale=[15,99,35,112,62,116,209,116,233,110,261,93];
      path(ink,gunwale,6);path(raw,gunwale,4);path(gilt,gunwale,1);
      path(raw,[32,119,57,128,98,131,205,131,232,123,251,110],2);
      path(gilt,[39,128,67,136,203,136,224,132,245,121]);
      for(let i=0;i<7;i++){
        const x=66+i*24;
        box(ink,x-5,121,11,8);box(raw,x-3,122,7,6);
        box(i>=lights?iron:gold,x-2,122,5,4);
        if(i<lights)box(cream,x-2,122,5,2)
      }
      for(let i=0;i<72;i++){
        const x=rnd(222)+27,y=140+rnd(24);
        const col=i%3?shade:zenith;
        box(x<185&&x>94&&i%4===2?haze:col,x+round(2*sin(y+time)),y,1+rnd(15))
      }
      for(let i=0;i<lights;i++)for(let j=0;j<6;j++){
        const y=145+j*3+(i%2),x=66+i*24+round(3*sin(time+j*2+i));
        box(mix(gilt,zenith,.45+.08*j),x-rnd(5),y,rnd(8)+2)
      }
      if(radiant){
        const flutter=round(2*sin(time*1.2));
        path(ink,[220,114,214,128,220,140,232,141+flutter],4);
        path(red,[221,113,215,128,221,140,232,141+flutter],2);
        box(gold,217,113,7,2);glint(219,113,2)
      }
      path(ink,[259,99,274,104,289,103,306,81],3);
      path(raw,[259,99,274,104,289,103,306,81]);
      shape(ink,[298,110,320,110,320,164,220,164]);
      for(let i=0;i<7;i++){
        const y=111+i*9,x=299-i*13;
        box(umber,x,y,320-x,7);box(raw,x,y,320-x);
        box(ink,x+3,y+4,17+rnd(32));box(gilt,x,y,3)
      }
      for(const x of [279,301]){
        box(ink,x-5,x===279?103:84,14,x===279?34:36);
        const y=x===279?103:84;
        box(umber,x-4,y+1,9,31);box(raw,x-4,y+2,2,25);oval(raw,x+1,y,6,2);
        box(gilt,x-4,y,9);for(let j=0;j<3;j++)line(raw,x-5,y+7+j*3,x+6,y+9+j*3,2)
      }
      for(let i=0;i<22;i++)box(ink,rnd(50),132+rnd(32),6+rnd(22));
    }
    skySea();
    if(home)crossing();
    else{
      island();dock();
      if(state==='unseen')sealed();
      else [null,coat,ledger,roll,grain,boots,pipes][site]()
    }
    if(!ashes)for(let i=0;i<23;i++){
      const x=rnd(W),y=rnd(126);
      if(!home&&(left?x>121:x<165))continue;
      if(sin(time*1.5+i)>.04)box(dark?rim:cream,x+round(sin(time*.59+i)*2),y+round(3*cos(time*.72+i)),1+(i%9===0))
    }
  }
  return {draw}
})();
