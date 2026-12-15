'use strict';
// A miniature shipping lane. The cartographer's islands are lit by the
// same sky as the next crossing, with pennants on the near pier.
const harborArt=(()=>{
  const skies=[
    ['#20223f','#684e71','#ef8e64','#ffdf8c','#9be4c6'],
    ['#0d1633','#275477','#4ea8a8','#bfffee','#7af9d1'],
    ['#241642','#453668','#ba5875','#ffc594','#ffb38a'],
    ['#101d43','#365593','#b086ab','#fcd5bf','#8de6ff']
  ];
  function sky(c,x,w,y,h,t,cycle,night=false){
    const p=skies[cycle<=1?0:1+(cycle-2)%3];
    rect(c,vertical(c,y,y+h,[[0,p[0]],[.43,p[1]],[.78,p[2]],[1,p[3]]]),x,y,w,h);
    for(let i=0;i<94;i++){
      const a=x+(i*37%97)*w/97,b=y+(i*i*137%173)*h*.61/173;
      const v=sin(i*129.9+t*2.3);
      if(v>-.53)speck(c,a,b,v>.96?1:0,v>.53?'#fff3cd':'#d8b8dd80')
    }
    if(night||cycle>1)ribbons(c,x,w,t,cycle,0,1);
    return p
  }
  // Thin vertical columns fade to transparent before the skyline. Reuse
  // the tint between positions to avoid allocating a gradient per column.
  function ribbons(c,x,w,t,cycle,cam=0,scale=1){
    const p=skies[1+Math.max(0,cycle-2)%3];
    const step=scale===1?2:4;
    c.save();
    const alpha=c.globalAlpha;
    for(let i=0;i<w;i+=step){
      const u=(i+cam*.025)/w,tint=.5+.4*sin(u*17+t*.34)+.1*sin(i*1.67+t*.31);
      const base=scale*(24+11*sin(u*8+t*.27)+7*sin(u*14-t*.4));
      c.globalAlpha=alpha*(.15+.38*tint);
      rect(c,p[4],x+i,base,step,scale*(8+tint*26));
      c.globalAlpha=alpha*.11;
      rect(c,p[4],x+i,base-scale*12,step,scale*(27+32*tint));
      c.globalAlpha=alpha*.37*tint;
      rect(c,'#fff1c6',x+i,base+scale*(7+26*tint),step,scale)
    }
    c.restore()
  }
  // One signal per port. Housed families light lamps together on the pier.
  function signals(c,r,t){
    const ending=harborTrade.result(r);
    if(!ending)return;
    if(ending==='solitude'){
      const y=83+round(1.2*sin(t));
      for(let i=0;i<4;i++)line(c,'#f4d797b0',110+4*i,y+4*i,143-4*i,y+4*i);
      glow(c,126,y,22,'#ff9e66',.58);
      return
    }
    let housed=0;
    for(let i=1;i<=6;i++){
      const home=!!(r.spent&1<<i);
      const x=home?50+12*housed++:19+(i-1)*39+round(3*sin(i+t*.5));
      const y=home?115:12+round((i*29+55-t*3.5%55)%55);
      const color=home?'#ffbc72':shores[i-1].tint;
      glow(c,x,y,12,color,.44+.11*sin(i+t*2));
      rect(c,'#322034',x-3,y-4,7,8);rect(c,color,x-2,y-3,5,6);
      rect(c,'#fff4c0',x-1,y-2,2,4);
      rect(c,'#c4613e',x-2,y+4,4,1);rect(c,'#ffb961',x,y+5,1,3);
      if(home){
        rect(c,'#2c1b32',x-1,y+5,2,11);
        rect(c,color,x-3,y+17,7,1)
      }
    }
    if(housed)rect(c,'#3b2437',44,130,housed*12,2)
  }
  function scene(c,site,r,t,next,age=2){
    const w=280,h=154,cycle=r.cycle+Number(next),b=1<<site,sunk=!!(r.spent&b);
    const fog=site&&!(r.scouted&b),alive=site&&harborTrade.active(r)&b;
    const p=sky(c,0,w,0,124,t,cycle);
    const x=next?128:72;
    glow(c,x,73,62,p[3],.65);
    oval(c,p[3],x,73,22);oval(c,'#fff5c9',x,73,19);
    const rng=randomSeed(4791+site);
    for(let i=0;i<26;i++){
      const a=rng(-40,290),y=rng(57,108);
      rect(c,'#ffd8a73d',a,y,rng(12,51),1);
      if(i%4===0)rect(c,'#ffdfbe43',a+12,y+2,rng(15,48),2)
    }
    for(let i=0;i<11;i++){
      const a=rng(-8,280),y=rng(75,121),len=rng(10,33);
      oval(c,'#59436777',a,y,len,3);
      for(let j=0;j<9;j++)rect(c,'#4f42624d',a+rng(-len*.7,len*.7),y-3,3,rng(-15,9))
    }
    c.globalAlpha=1;
    const offset=round(1.4*sin(t*1.1));
    c.drawImage(seaArt.isle(site,sunk,!!fog),next?55:97,12+offset);
    if(alive)glow(c,168,72+offset,29,p[4],.31);
    c.drawImage(seaArt.balloon(),round((next?186:46)+5*sin(t*.44)),round((next?27:41)+3*sin(.8*t)));
    for(let i=0;i<7;i++){
      const a=(t*(3+i*.16)+i*79)%305-10,y=25+((i*31)%43)+4*sin(.7*t+i);
      const spread=round(1.5*sin(5*t+i));
      line(c,'#272038',a-2,y-spread,a,y);line(c,'#272038',a,y,a+2,y-spread)
    }
    rect(c,vertical(c,113,154,[[0,'#db968f'],[.27,'#706885'],[1,'#232b4b']]),0,113,w,41);
    for(let i=0;i<106;i++){
      const a=rng(-10,w),y=rng(113,153);
      rect(c,abs(a-x)<23?'#ffdf99a8':'#a19dbf80',a+4*sin(i+1.8*t),y,rng(2,13),1)
    }
    for(let i=0;i<2;i++){
      const a=i?241:14;
      rect(c,'#221932',a,82,5,65);rect(c,'#8f4e39',a+1,82,2,47);
      rect(c,'#f7b062',a,82,5,2);
      for(let j=0;j<4;j++)rect(c,'#df9857',a-1,101+j*2,7,1);
      line(c,'#302438',a,95,a+(i?44:-18),76);
      rect(c,'#27213c',i?211:0,134,i?69:54,20);
      for(let j=0;j<4;j++)rect(c,j?'#76423c':'#ca7950',i?211:0,134+3*j,i?69:54,2);
      rect(c,'#372032',a-4,86,13,15);rect(c,'#dd8948',a-2,88,9,11);
      rect(c,'#ffed99',a,89,5,8);glow(c,a+2,94,18,'#ffb345',.48+.09*sin(4*t))
    }
    for(let j=0;j<3;j++){
      const a=222+j*15,b=120-(j===1?11:0);
      rect(c,'#2d192d',a-1,b-1,16,16);rect(c,'#935137',a,b,14,14);
      for(const i of [0,12])rect(c,'#e59953',a+i,b,2,14);
      line(c,'#e59953',a,b+13,a+13,b,2);rect(c,'#ffcd83',a,b,14,1)
    }
    if(next)signals(c,r,t);
    if(age>=0&&age<1.35){
      const u=smooth(0,1.35,age);
      for(let j=0;j<10;j++){
        const v=clamp(u-j*.014),x=230-162*v,y=117-61*v-50*sin(PI*v);
        if(!j)glow(c,x,y,11,'#ffd06a',.6);
        rect(c,j?'#ffbd5b':'#fffad8',x,y,j?1:3,j?1:3)
      }
    }
    if(sunk||fog){rect(c,'#13172ca3',0,0,w,h)}
    seaArt.rule(c,w,h)
  }
  return {scene,ribbons}
})();
