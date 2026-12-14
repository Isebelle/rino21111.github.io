'use strict';
// Hand-shaped ridgelines and layered, wind-sheared clouds.
const skyArt=(()=>{
  const r=randomSeed(87193);
  const stars=Array.from({length:230},()=>[r(-500,500),r(-100,155),r(0,10),r()]);
  const clouds=[];
  function cloud(x,y,w,h){
    let z=sheet(w+24,h+12);z.translate(12,h);
    const cells=[];
    for(let i=0;i<28;i++){
      const a=r(.05,.94),power=1-Math.pow((a-.5)*2,2);
      cells.push([a*w,r(-.08,.05)*h,r(.03,.16)*w,r(.18,1)*h*power]);
    }
    let limit=[];
    for(let i=0;i<w;i++){
      let high=0;
      for(const [cx,cy,rx,ry] of cells){
        let dx=(i-cx)/rx;
        if(abs(dx)<1)high=Math.max(high,cy+Math.sqrt(1-dx*dx)*ry)
      }
      limit.push(round(high+r(-.8,.8)))
    }
    const noise=gradientNoise(r,128);
    for(let i=0;i<w;i++){
      let a=limit[i]+1,base=round(1.6*noise(i/19)+noise(i/6));
      let bottom=round(base+2+2*noise(i/14+1)+r(-.6,.6));
      let s=round(a*.43+2*noise(i/7));
      rect(z,'#ffdc86',i,-a,1,a+bottom);
      rect(z,'#ff9c6b',i,-a-1,1,a+base+1);
      rect(z,'#e67079',i,-a-1,1,a-s+base-1);
      if(a>5)rect(z,'#b96083',i,-a-1,1,round((a-5)*.42+noise(i/8)*2))
    }
    for(let i=0;i<32;i++){
      let dx=r(-10,w),y=r(-2,9);
      rect(z,i%3?'#ffcd83':'#ff9769',dx,y,r(3,22))
    }
    clouds.push({x,y,w,h,art:z.canvas})
  }
  for(let p of [[-310,41,181,32],[-180,50,65,8],[-241,92,154,21],[-137,95,99,12],[-90,100,58,5],[-106,26,84,7],[38,63,186,31],[91,69,70,10],[12,102,85,5],[131,95,117,22],[239,52,188,29],[-493,59,160,25],[-323,-22,220,32],[-48,-8,114,12],[65,-31,216,23]])cloud(...p)
  function mountain(points,palette,seed){
    const w=1232,c=sheet(w,284);c.translate(w/2,38);
    let q=randomSeed(seed),n=gradientNoise(q,500),arr=[],p=0;
    for(let x=-w/2;x<w/2;x++){
      if(x>points[p+1][0])p++;
      const [x0,y0]=points[p],[x1,y1]=points[p+1];
      let t=(x-x0)/(x1-x0);
      let y=lerp(y0,y1,t)+n(x/15)*3+n(x/6)*2+n(x/2)*1.5+q(-.7,.7);
      arr.push(round(y));
    }
    for(let i=0;i<w;i++){
      let x=i-w/2,y=arr[i];
      rect(c,palette[0],x,y,1,260-y)
    }
    // Project fractured faces down the slope, alternating shade, sunlight and snow.
    for(let i=2;i<w-3;i++){
      let x=i-w/2,y=arr[i],dir=x<36?1:-1;
      let slope=(arr[i+2]-arr[i-2])*dir;
      if(slope<0 && q()<.64)continue;
      const dist=6+11*(n(x/13)+1)+q(1,5);
      for(let j=0;j<dist;j++){
        const a=x+dir*(j*.48+n((x+j*1.6)/13)*j*.51);
        let top=y+j;
        if(top<arr[round(a)+w/2])continue;
        let k=n(x/6+j/17)+.4*n((x+j)*.51);
        if(k<j/dist-.62 && j>2)continue;
        let col=slope>=0?palette[1]:palette[0];
        if(j<Math.max(1,Math.min(13,105-y+k*7)) && slope>=1)col=palette[2];
        rect(c,col,a,top,q(1,3),1)
      }
    }
    c.globalCompositeOperation='source-atop';
    rect(c,vertical(c,97,174,[[0,'#ffbe9500'],[1,palette[3]]]),-w/2,50,w,200);
    return c.canvas
  }
  const mountains=[
    mountain([[-660,70],[-300,89],[-236,67],[-188,95],[-156,78],[-121,105],[-70,75],[-46,94],[-34,91],[-6,111],[24,119],[56,112],[83,88],[92,96],[118,69],[137,87],[152,82],[189,112],[292,66],[371,103],[456,79],[642,115]],['#b4728c','#ee9180','#ffce96','#ffc18f'],121),
    mountain([[-660,90],[-322,112],[-245,80],[-184,110],[-114,86],[-86,112],[-72,109],[-52,120],[-25,114],[22,141],[50,134],[74,119],[90,118],[108,105],[130,117],[186,83],[211,98],[239,82],[315,124],[459,85],[670,97]],['#875c83','#b96e85','#fda282','#ffa08a'],293)
  ];
  function birds(c,t,cam,night){
    let u=(t*10+224)%748-374;
    for(let i=0;i<7;i++){
      let x=round(43+u+i*11-cam*.17),y=round(69+sin(i*9+u*.026)*6+abs(i-3)*3+sin(t*2+i)*1.4);
      let flap=sin(t*5.7+i*1.66),v=flap<-.55?1:flap>.1?-2:-1;
      let col=night>.55?'#201831':'#553553';
      line(c,col,x-3,y+v,x-1,y);line(c,col,x,y,x+2,y+v);if(v<0)rect(c,col,x+3,y+v)
    }
  }
  function paint(c,w,cam,t,night,progress){
    const day=['#334284','#75539a','#cc6584','#fa8668','#ffbf74','#ffc484','#ee8f77'];
    const dark=['#090e2f','#101443','#1c245c','#313677','#4055a0','#5c85b3','#679ac2'];
    let stops=[0,.25,.5,.64,.79,.89,1].map((p,i)=>[p,ink(day[i],dark[i],night)]);
    rect(c,vertical(c,-92,153,stops),-w,-200,w*2,432);
    c.globalAlpha=night;
    for(let [x,y,a,b] of stars){
      let s=x-cam*.035;
      c.globalAlpha=night*(.73+sin(a+t*2.7)*.27);rect(c,b>.65?'#b8dfff':'#fff5c6',s,y);
      if(b>.93&&sin(t*1.6+a*4)>.78)speck(c,s,y,1,'#b8dfff')
    }
    c.globalAlpha=1;
    let sx=29-cam*.058+progress*42;
    let sy=83+progress*32+night*33;
    let mx=13-cam*.052-28*progress,my=125-58*night+sin(progress*PI)*7;
    glow(c,sx,sy,142,'#ff6321',.58*(1-night));
    glow(c,sx,sy,65,'#ff9732',.44*(1-night));
    if(night<1){
      c.globalAlpha=1-smooth(.3,1,night);oval(c,'#fff7bd',sx,sy,19);oval(c,'#fffed6',sx,sy,18);
      c.globalAlpha=1;
    }
    if(night>0){
      c.globalAlpha=night;glow(c,mx,my,73,'#598bff',.8);glow(c,mx,my,32,'#80efff',.5);
      oval(c,'#b7edff',mx,my,15);oval(c,'#effffa',mx,my,14);
      for(let p of [[-6,-4,3],[-9,1,2],[5,8,3],[0,10,1],[3,-9,2],[-4,5,1]])oval(c,'#d6f6ff',mx+p[0],my+p[1],p[2])
    }
    for(let i=0;i<clouds.length;i++){
      const b=clouds[i];let x=(b.x+600+t*(.44+i%4*.13))%1100-600-round(cam*.073);
      if(x>w/2+16 || x+b.w<-w/2-16) continue;
      c.globalAlpha=(.67+(i%3)*.08)*(1-.84*night);
      c.drawImage(b.art,round(x)-12,b.y-b.h);
    }
    c.globalAlpha=1;
    for(let i=0;i<2;i++){
      let offset=round(cam*(.095+.06*i));
      c.drawImage(mountains[i],-616-offset,-38);
      if(!i)glow(c,sx,sy+19,108,'#ff8330',.39*(1-night),52)
    }
    birds(c,t,cam,night);
    if(night>.002){
      c.globalAlpha=night;
      rect(c,vertical(c,60,165,[[0,'#17175500'],[.35,'#221f64ba'],[1,'#334680ff']]),-w,20,w*2,200);
      c.globalAlpha=1;
    }
    return [lerp(sx,mx,night),lerp(sy,my,night)]
  }
  return paint
})();

