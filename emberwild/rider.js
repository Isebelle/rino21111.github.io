// The ivory courser. Coordinates below are pixels above the trail.
(function () {
  "use strict";
  const inks = {
    N:"#281c35", D:"#462d49", d:"#69506a", u:"#967087", m:"#c29a9b", b:"#e7bfa9",
    c:"#f5d6ad", w:"#ffe9c2", W:"#fff6d6", f:"#ffffec",
    t:"#92402f", g:"#d97731", o:"#ffb63e", l:"#ffe185", F:"#fff8bd",
    r:"#6c1939", s:"#ac1d38", v:"#e13433", e:"#ff572b", p:"#ff9051", i:"#ffcd81"
  };
  // Bake the stationary artwork into tiny sprites, preserving pixel edges.
  function stamp(left,top,rows) {
    const c=document.createElement("canvas");
    c.width=Math.max(...rows.map(a=>a[0]+a[1].length))-left;
    c.height=rows.length;
    const p=c.getContext("2d");
    rows.forEach(([x,row],y)=>{
      for(let i=0; i<row.length; i++) {
        if (row[i]===" ") continue;
        p.fillStyle=inks[row[i]];
        p.fillRect(x-left+i,y,1,1);
      }
    });
    return (ctx,x,h)=>ctx.drawImage(c,x+left,-h-top);
  }

  const trunk=stamp(-21,30,[
    [-16,"bwwwww               wwwWwww"],
    [-18,"uWffffffWWwcbbcccwwwWWwffffWwWWwc"],
    [-19,"WffffffffffffWWfffWWffffWWffffWWWWWw"],
    [-20,"WffffffWWWWWWWWWWWWwwwwwWWWWfffWffWWWw"],
    [-20,"WfffWwWWwWwwwwwwwwwwwwwwwwwwwwWWffWWwc"],
    [-21,"bWfWwWWcwwwwcwccwwwwwwwwwwWWwwwWWfWwwc"],
    [-21,"bWwwWcwwWcccccbbccwwwwwwwWWWWwWffWwwcc"],
    [-21,"mWWwwwwcccbccbbbbccccwwwwwWWWwwwWWwcc"],
    [-21,"uWwwwwwccbcbbbbbbbbbbccccwwwwwwWwwcb"],
    [-21,"dcwwwwcbbmbmmmmmmmbbbbbccccccwwcwbbm"],
    [-20,"mwwwwccbuduuummmmmmmbbbbbbccwcbbbm"],
    [-20,"ubwwcbbmdDDduuuuuuuummmmmbbcbbbm"],
    [-19,"uccbbumd       DDduuuuumbbbumm"],
    [-18,"dbbum                    mbu"]
  ]);

  // The joint at the cheek drops toward the grass. Precompute the small range
  // of head pitches on the same integer grid as the rest of the horse.
  const face=[
    [1,"W     W"],
    [1,"cb   Wc"],
    [1,"wbm wcw"],
    [2,"mmcWwfffW"],
    [1,"mowWffWffwc"],
    [0,"btWfffWWffwcc"],
    [-1,"cgtWWfffWWfc w"],
    [-2,"cctwbwwwWffW"],
    [-3,"wcgwwdNNwWffW"],
    [-3,"wcbtwwNFcWfffw"],
    [-3,"WcbgwwwwwwWWfW"],
    [-3,"ccbtocwwwccWfWW"],
    [-2,"bcbuFgbwwwcDWWf"],
    [-1,"mbbbttgoowtDgWfw"],
    [0,"ummmuDgtoogcmmDD"],
    [2,"udu   oggmcNND"],
    [9,"Ncbmbu"],
    [10,"duduD"],
    [11," Ddd"]
  ];
  function bakeHead(angle,blink){
    const sprite=document.createElement("canvas");
    sprite.width=32;sprite.height=35;
    const g=sprite.getContext("2d"),ca=cos(angle),sa=sin(angle);
    for(let y=-12;y<=22;y++)for(let x=-10;x<22;x++){
      const j=round(9+y*ca-x*sa);
      if(!face[j]) continue;
      const [left,row]=face[j],i=round(2+x*ca+y*sa)-left;
      if(!inks[row[i]])continue;
      const eye=blink&&i>=6&&i<8;
      g.fillStyle=inks[eye&&j===8?'c':eye&&j===9?'d':row[i]];
      g.fillRect(x+10,y+12,1,1);
    }
    return sprite;
  }
  const heads=[];
  const gear=stamp(-11,32,[
    [-10,"oot          loo"],
    [-10,"gttt        ggoD"],
    [-10,"DDNDDDDDDDDDggD"],
    [-11,"dDsrrrrrrrrrrDttD"],
    [-11,"DttggggggggggttDN"],
    [-11,"NogttttttttttttDN"],
    [-11,"DggtrrrrrrrrrgNDN"],
    [-11,"NDgssvvvssssrglD"],
    [-11,"NrgsvvovvvssrgtD"],
    [-11,"NsgsvogooossrgDD"],
    [-11,"DsgsvoFovvssrgDD"],
    [-11,"DrgsvooovvsrrgND"],
    [-11,"DrossvossrrggDD"],
    [-10,"DrogssrrgggD"],
    [-9,"DrgoooggDD"],
    [-8,"DrrggDN"],
    [-7,"  DgN"],
    [-5," o"]
  ]);
  const seated=stamp(-3,32,[
    [-3,"DdddDdDD"],
    [-3,"DNdddudDD"],
    [-2,"DNNDDduddD"],
    [0,"DDDdgogtD"],
    [2,"DgtttD"],
    [2,"DtttD"],
    [2,"DtDDN"],
    [2,"DtDDN"],
    [2,"DtDDNd"],
    [2,"DttDddd"],
    [2,"DNNNNNNN"],
    [2,"Dgooog"]
  ]);
  const {sin,cos,round,abs,PI}=Math, turn=PI*2;
  const mix=(a,b,t)=>a+(b-a)*t;
  const wrap=t=>t-Math.floor(t);
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);

  // Poses are knee/hock, fetlock, hoof. The planted foot moves at trail speed.
  const walkFront=[
    [16,11,18,4,19,1],[14,10,14,4,15,1],[12,10,9,4,10,1],
    [10,10,4,4,5,1],[8,11,0,4,0,1],[10,12,3,7,2,4],
    [16,14,10,9,8,6],[18,13,16,7,15,4]
  ],walkRear=[
    [-12,11,-5,4,-4,1],[-13,10,-10,4,-9,1],[-15,10,-15,4,-14,1],
    [-17,10,-20,4,-19,1],[-19,11,-24,4,-23,1],[-20,11,-23,7,-22,4],
    [-17,12,-17,8,-15,5],[-13,12,-10,7,-8,4]
  ],runFront=[
    [17,11,20,4,21,1],[14,10,14,4,15,1],[11,10,8,4,9,1],
    [8,10,2,4,3,1],[7,11,-2,5,-4,3],[11,13,2,9,0,7],
    [16,15,9,11,6,8],[19,17,12,13,9,10],[20,17,14,12,12,9],
    [20,15,18,9,17,6],[20,13,23,8,24,5],[19,12,25,6,27,4]
  ],runRear=[
    [-22,14,-27,8,-29,6],[-22,14,-25,10,-27,7],[-19,14,-20,9,-21,6],
    [-14,14,-13,9,-12,6],[-10,13,-6,7,-4,4],[-11,11,-4,4,-3,1],
    [-13,10,-10,4,-9,1],[-15,10,-16,4,-15,1],[-19,10,-22,4,-21,1],
    [-21,11,-26,5,-26,2],[-22,12,-28,6,-30,4],[-22,13,-28,7,-30,5]
  ];
  const idle=[
    [-13,10,-9,4,-8,1],[9,10,6,4,7,1],
    [-17,10,-17,4,-16,1],[13,10,13,4,14,1]
  ];
  // The forelegs fold first, then stretch out ahead for contact. The
  // hind hooves trail at the crest and swing under the saddle to land.
  const pushOff=[
    [-18,11,-20,5,-21,2],[14,13,8,8,6,5],
    [-21,12,-26,6,-28,3],[20,17,14,13,12,10]
  ],crest=[
    [-19,13,-22,9,-24,7],[14,14,9,10,7,7],
    [-22,16,-28,13,-30,10],[21,17,16,13,14,10]
  ],reachDown=[
    [-14,12,-9,8,-8,5],[14,11,14,5,15,2],
    [-19,13,-18,7,-17,4],[18,12,21,5,22,1]
  ],brace=[
    [-14,9,-9,4,-8,1],[13,8,10,4,11,1],
    [-18,9,-17,4,-16,1],[17,9,16,4,17,1]
  ];
  const stride=[walkRear,walkFront], leap=[runRear,runFront];
  const offset=[.75,.5,.25,0], lead=[0,.14,.15,0];
  const pose=new Float32Array(6);

  window.drawHorse=function(ctx,x,groundY,seconds,phase,speed,facing=1,mounted=false,look,poseAmount=0,aim=facing,weapon=-1,attack=null,air=null){
    ctx.save();
    ctx.translate(round(x),round(groundY));
    if(facing<0) ctx.scale(-1,1);
    ctx.imageSmoothingEnabled=false;
    const gait=Math.min(1,Math.max(0,(speed-.55)/.37));
    const moving=Math.min(1,speed*4);
    const step=wrap(phase/turn);
    const breath=sin(seconds*2.1);
    // Use vertical motion for the whole arc, even when jumping in place.
    const jumping=mounted&&air?.lift>0, landing=mounted&&air?.landing>0;
    const velocity=jumping?air.vy:0, contact=landing?1-air.landing/.12:0;
    const weight=jumping?(velocity>0?ease(air.lift/14):1):landing?1-ease((contact-.32)/.68):0;
    const rise=jumping?ease(velocity/172):0, fall=landing?1:ease(-velocity/194);
    const settle=landing?ease(contact/.32):0, compression=weight*settle;
    const bob=round((1-weight)*moving*mix(cos(2*phase)*.72,1.42*cos(2*phase+1.1)+cos(phase+.48),gait)-2*compression);
    const lean=round(mix(gait*2,3-fall,weight));
    const nod=round(mix(mix(.64*breath,.65*sin(phase-.7),moving),2*rise-2*fall,weight));
    const lift=round(mix(mix(.58*sin(seconds*2.1-.5),.82*sin(phase*2-.25),moving),2-rise-fall-settle,weight));
    function dot(x,h,c,w=1){
      ctx.fillStyle=inks[c];
      ctx.fillRect(round(x),-round(h),w,1);
    }
    function stroke(x,h,x2,h2,w1,w2,shade,light) {
      const sloped=abs(h-h2)<abs(x-x2);
      const n=Math.max(1,round(Math.max(abs(h-h2),abs(x-x2))));
      for(let k=0;k<=n;k++){
        const t=k/n, w=round(mix(w1,w2,t)), a=round(mix(x,x2,t)-w/2), b=mix(h,h2,t);
        if(sloped && w<4) dot(a,b-1,shade,w);
        dot(a,b,shade,w);
        if(light) dot(a+1,b,light,w-1);
      }
    }
    function leg(i) {
      const front=i%2, near=i>=2, walk=stride[front], run=leap[front];
      const w=wrap(step+offset[i])*walk.length, r=wrap(step-lead[i])*run.length;
      const a=walk[w|0], b=walk[((w|0)+1)%walk.length];
      const c=run[r|0], d=run[((r|0)+1)%run.length];
      for(let j=0;j<6;j++){
        pose[j]=mix(idle[i][j],mix(mix(a[j],b[j],w%1),mix(c[j],d[j],r%1),gait),moving);
        if(weight){
          const tuck=mix(crest[i][j],pushOff[i][j],rise);
          const reach=mix(reachDown[i][j],brace[i][j],settle);
          pose[j]=mix(pose[j],mix(tuck,reach,fall),weight);
        }
      }
      const [kx,kh,ax,ah,hx,hh]=pose;
      const shade=near?"u":"D", light=near?"w":"u";
      const upper=front?10:-14, thigh=front?upper+(kx-upper)*.38:-10+(kx+14)*.63;
      stroke(upper,22+bob,thigh,16+bob,front?7:9,front?4:6,near?"b":"d",near?"w":"m");
      stroke(thigh,16+bob,kx,kh,front?4:6,3,near?"m":"D",near?"c":"u");
      stroke(kx,kh,ax,ah,3,2,shade,light);
      dot(kx-1.5,kh,near?"b":"u",3);
      dot(kx+.5,kh,near?"W":"m");
      stroke(ax,ah,hx,hh+1,3,2,shade,light);
      dot(ax-1,ah,near?"g":"t",3);
      dot(ax+1,ah,near?"l":"g");
      dot(hx-1,hh+1,near?"t":"D",2);
      dot(hx-1,hh,"N",4);
    }
    leg(0); leg(1);
    // Plume of hair. The longer strands follow the wind with a phase delay.
    const plume=sin(seconds*.88)*.53+sin(seconds*3.9)*.22;
    for(let i=0;i<25;i++){
      let u=i/24,w=round(1+5*sin(PI*(u**.72)));
      let wave=cos(seconds*(3+speed*4)-u*7)*u;
      let tx=-17-6*(1-(1-u)**4)-u*(6+speed*9+plume*3)+wave*(1.5+plume);
      let h=28+bob-23*u*(1-.72*speed)+2*sin(3.4*speed*u)+wave*(1+speed*2);
      tx-=weight*u*(1-speed)*8;
      h+=weight*u*u*(10*(1-speed)+6*fall-4*rise);
      let ox=round(w*(.74-speed*.34)),oy=round(w*(.26+speed*.34));
      stroke(tx-ox,h+oy,tx+ox,h-oy,2,2,"u");
      stroke(tx-ox,h+oy,tx+ox-1,h-oy+1,2,1,"b");
      dot(tx-ox+1,h+oy,"w",2);
      dot(tx-ox+1,h+oy+1,"W",2);
      if(i<21)dot(tx,h,"c",2);
      if(u>.34&&u<.89)dot(tx+ox+1,h-oy-1,"m",2);
      if(u>.52&&u<.92)dot(tx-ox+2+wave,h+oy-1,"f",2);
      if(u>.25&&u<.78)dot(tx-ox-1,h+oy+2,"c",2);
      if(u>.43&&u<.92)dot(tx+ox+2,h-oy-2,"b",2)
    }
    trunk(ctx,0,bob);
    leg(2); leg(3);
    // Loose reins and arched neck settle downward as the unmounted horse grazes.
    const reach=round(gait+weight*(3-2*rise-settle));
    const cycle=wrap((seconds+.5)/9.5);
    const graze=mounted?0:(1-moving)*ease((cycle-.29)*9)*ease((.71-cycle)*8);
    const cheekX=round(18+reach+graze*10+sin(graze*PI)*4);
    const cheekH=round(36+bob+nod-graze*20);
    const pitch=round(graze*10)+round(mix(gait*2,1+3*fall,weight));
    const ca=cos(pitch*.053),sa=sin(pitch*.053);
    const bridge=round(7+sin(graze*PI)*1.4);
    const vx=cheekX-11,vy=cheekH-24;
    const invLength=1/Math.max(1,Math.hypot(vx,vy));
    const left=-vy*invLength,up=vx*invLength;
    for(let k=0;k<=20;k++){
      const t=k/20;
      const cx=11+t*vx+left*1.4*sin(t*PI);
      const cy=24+bob*(1-t)+t*vy+up*1.4*sin(t*PI);
      const w=bridge*(1-t)+4.5*t;
      stroke(cx+left*w,cy+up*w,cx-left*w,cy-up*w,2,2,"b");
      stroke(cx+left*(w-1),cy+up*(w-1),cx-left*(w-.5),cy-up*(w-.5),2,2,"w");
      stroke(cx+left*(w-3),cy+up*(w-3),cx-left*(w-1),cy-up*(w-1),2,2,"W");
      dot(cx-left*(w-2),cy-up*(w-2),"f",2);
    }
    // A few irregular locks give the crest a windblown silhouette.
    for(let i=0;i<13;i++){
      const u=i/13,lag=sin(seconds*4+u*8);
      const tx=12+vx*u+left*(6.6-u),h=23+bob*(1-u)+vy*u+up*(6.6-u);
      let f=sin(u*PI);
      let ex=tx-(1+speed*2+(i%3)+2*f+lag);
      let eh=h-3+lag+(speed*3+graze*2)*f;
      stroke(ex,eh,tx,h+1,1,5,"u","b");
      stroke(ex,eh+1,tx,h+2,1,3,"c","w");
      dot(tx-1,h+2,"W",3);
    }
    // Shoulder, gilt breast collar and gemstone.
    stroke(14,25+bob,12,18+bob,6,5,"b","w");
    stroke(11,22+bob,12,16+bob,4,4,"c","W");
    stroke(6,28+bob,14,21+bob,3,2,"t","g");
    stroke(7,29+bob,16,22+bob,1,1,"l");
    dot(13,22+bob,"o",3);dot(13,21+bob,"l",3);dot(14,21+bob,"F");dot(14,20+bob,"g");
    gear(ctx,0,bob);
    const blink=wrap((seconds+1)/4.7)<.026;
    const key=2*pitch+(blink?1:0);
    if(!heads[key])heads[key]=bakeHead(pitch*.053,blink);
    ctx.drawImage(heads[key],cheekX-10,-cheekH-12);
    const sit=bob+lift,handX=mounted?8+lean:5, handY=mounted?32+sit:30+bob;
    const bitX=cheekX+2*ca-3*sa,bitY=cheekH-2*sa-3*ca;
    const sag=mounted?2.9:4+2*(1-graze);
    for(let i=0;i<=28;i++) {
      const f=i/28;
      const h=mix(handY,bitY,f)-sin(f*PI)*sag;
      dot(mix(handX,bitX,f),h,"D");
      dot(mix(handX,bitX,f),h-.9,"t");
    }
    if(mounted){
      seated(ctx,lean,sit);
      const kit=window.regalia?.layers?.(air?.build?.outfit);
      if(kit?.pants)ctx.drawImage(kit.pants.knee,lean+3,-sit-32);
      if(kit?.boots){
        rect(ctx,kit.boots.d[3],lean+3,-sit-28,3,4);
        ctx.drawImage(kit.boots.shoe,lean+4,-sit-25)
      }
      window.drawHeroUpper(ctx,lean,-12-sit,seconds,phase,speed,aim*facing,look,poseAmount,weapon,attack,air?.armor,air?.build);
    }else{
      stroke(1,28+bob,2,22+bob,1,1,"t");
      dot(1,22+bob,"o",3);dot(0,21+bob,"g");dot(4,21+bob,"g");
      dot(0,20+bob,"g");dot(4,20+bob,"g");dot(1,19+bob,"l",3)
    }
    ctx.restore();
  };
})();
