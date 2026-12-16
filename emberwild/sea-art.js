'use strict';
// The cloud sea. A cropped, fixed atlas underneath the animated mist makes
// a long drag cost the same as holding the camera on one destination.
const seaArt=(()=>{
  const sites=[{x:475,y:370},{x:641,y:306},{x:302,y:437},{x:782,y:488},
    {x:778,y:157},{x:313,y:259},{x:613,y:546}];
  const W=1100,H=700,sky='#091520',dark='#08101b',night='#102536',
    basalt='#223346',stone='#536175',clay='#c88b6a',cream='#f8edce',gold='#edbd74',
    hues=['#84d8c2','#ffac51','#8bcf9b','#f56552','#ffd58a','#9adcff','#f4a7b1'],sides=[-1,1];
  const motion=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  const bankColors=[
    ['#233f51','#2d5060','#466c78','#618590','#8daaa5'],
    ['#304859','#435d66','#767979','#b08c75','#f6c986'],
    ['#1d3446','#364d5a','#516872','#788482','#bd9e80'],
    ['#132b3c','#203d50','#36586a','#496a74','#709491'],
    ['#0d202f','#122c3c','#204054','#325061','#477582'],
    ['#08151f','#0b1e2c','#122d3d','#234451','#3c5961']
  ];
  const clouds=[],rim=[],isles=new Map(),air=[];
  let atlas,rose,ship;
  function diamond(c,x,y,r,col){
    poly(c,col,[x,y-r,x+r,y,x,y+r+1,x-r,y])
  }
  // The cabinet and the chart share one little enamel portrait per ruler.
  const portraits=[];
  function portrait(id){
    if(portraits[id])return portraits[id];
    const c=sheet(23,23),brass='#ac673e',red='#e35348',ice='#acfff3';
    oval(c,dark,11,11,11);oval(c,brass,11,11,10);oval(c,gold,11,10,10,9);
    oval(c,night,11,11,9);oval(c,'#183145',10,10,7);
    if(id===1){ // Bellwake's shift bell
      oval(c,gold,11,17,1);oval(c,brass,11,11,4,5);oval(c,gold,10,11,3,5);
      rect(c,cream,8,10,1,3);rect(c,brass,6,14,11,2);rect(c,cream,6,14,9);
      for(const d of sides){
        line(c,red,11,6,11+4*d,4,2);line(c,red,11,6,11+5*d,8)
      }
      rect(c,'#ffab84',10,5,3,2)
    }else if(id===2){ // A bead of tide beneath the crown
      poly(c,'#46b4ac',[4,6,8,10,11,4,14,10,18,6,16,14,6,14]);
      for(const x of [5,11,17])diamond(c,x,x===11?5:7,1,ice);
      rect(c,gold,6,13,11);rect(c,ice,7,11,9);diamond(c,11,10,2,night);
      diamond(c,11,10,1,gold);diamond(c,11,17,1,ice)
    }else if(id===3){
      oval(c,'#ae414f',11,12,5,6);oval(c,'#f37d78',11,10,4,6);
      oval(c,'#ffc298',10,9,3,4);rect(c,cream,9,6,2,2);
      for(const [x,y] of [[8,12],[11,10],[14,12],[11,15]]){
        oval(c,'#892e46',x,y,1);rect(c,cream,x,y)
      }
    }else if(id===4){
      for(const x of [7,13])rect(c,red,x,10,3,8);
      oval(c,brass,11,10,6);oval(c,gold,11,9,6);oval(c,'#aa3935',11,9,5);
      for(let i=0;i<8;i++)rect(c,gold,11+4*cos(PI*i/4),9+4*sin(PI*i/4));
      oval(c,gold,11,9,2);rect(c,cream,10,8,2,2)
    }else if(id===5){
      oval(c,gold,11,6,2);oval(c,night,11,6,1);
      rect(c,'#4e96b1',7,8,9,9);rect(c,'#7ffcff',8,9,7,7);
      oval(c,cream,11,13,2,3);rect(c,gold,6,8,11);rect(c,gold,6,16,11);
      rect(c,brass,8,17,7)
    }else{
      for(let i=0;i<4;i++){
        const x=5+i*3,y=5+i;
        rect(c,'#a36aa3',x,y,3,14-2*i);rect(c,'#ffb4c8',x,y,1,13-2*i);
        rect(c,cream,x,y,3);rect(c,night,x+2,y+1,1,13-2*i)
      }
      rect(c,gold,5,10,12);diamond(c,16,5,1,cream)
    }
    return portraits[id]=c.canvas
  }
  function keepsake(id){
    const stamp=portrait(id),copy=sheet(stamp.width,stamp.height);
    copy.drawImage(stamp,0,0);copy.canvas.setAttribute('aria-hidden','true');
    return copy.canvas
  }
  // Locals mark their routes in thread. The same charge appears on the
  // route index and the larger standard beside each town's name.
  function flare(z,x,y,r,col){
    const a=round(r*.32);
    poly(z,col,[x,y-r,x+a,y-a,x+r,y,x+a,y+a,x,y+r,x-a,y+a,x-r,y,x-a,y-a])
  }
  function badge(id,large=false,signal=false){
    const z=large?sheet(29,36):sheet(19,19);
    const cloth=signal?'#254a60':['#277169','#aa4031','#345d60','#842b36','#9e5126','#2a526b','#65374d'][id];
    const pale=['#adedd5','#ffcd75','#b1dbc1','#ff9981','#ffd981','#b1dce0','#ffc3bb'][id];
    const thread=large?cream:pale,trim=large?pale:'#b8875a';
    z.canvas.className=large?'standard':'charge';
    z.canvas.setAttribute('aria-hidden','true');
    if(large){
      for(let y=3;y<35;y++){
        const half=11-Math.max(0,y-24);
        rect(z,dark,13-half,y+1,half*2+3);
        rect(z,y>24?'#ce8c49':'#855433',14-half,y,half*2+1);
        rect(z,cloth,15-half,y,half*2-1);
        rect(z,'#09152038',15-half,y,2);
        if(y%2)rect(z,'#07121524',14,y,half)
      }
      for(const x of [5,23])for(let y=7;y<23;y+=3)rect(z,pale+'9c',x,y,1,2);
      rect(z,dark,0,1,29,4);rect(z,'#99603f',1,2,27,2);rect(z,trim,1,2,27);
      for(const x of [2,26]){diamond(z,x,2,2,gold);rect(z,cream,x-1,1)}
      for(const x of [7,19]){rect(z,cloth,x,0,3,5);rect(z,pale,x,0,1,5)}
      diamond(z,14,28,2,trim);rect(z,cream,14,28);
      z.translate(14,15)
    }else z.translate(9,9);
    if(signal){
      // A bearing in gold thread, with no island crest yet.
      flare(z,0,-2,7,'#ffad4f');flare(z,0,-2,4,'#ffffcf');
      for(const d of sides){
        rect(z,thread,5*d,-7);
        line(z,'#83bac2',d*8,3,d*3,3);
        line(z,'#83bac2',d*6,5,d*2,5)
      }
      rect(z,trim,-2,7,5)
    }else if(id<2){
      // Sanctuary's bell is winged. Orra's is bound in a heavy yoke.
      if(id===0)for(const d of sides){
        for(let j=0;j<3;j++)line(z,trim,d*5,-3+j*3,d*(9-j),-5+j*4,1);
        for(let j=0;j<3;j++)line(z,thread,d*5,-2+j*3,d*(8-j),-3+j*4)
      }
      if(id===1){
        rect(z,trim,-7,-6,15);rect(z,thread,-6,-5,13);
        for(const d of sides)rect(z,trim,d*7,-5,1,3)
      }
      rect(z,thread,-1,-8,3,2);
      const r=id?5:3;
      oval(z,thread,0,-1,r,r);
      rect(z,thread,-r,-1,r*2+1,4);
      rect(z,trim,-r-1,3,r*2+3,2);
      rect(z,thread,-r-2,5,r*2+5);
      rect(z,cloth,-r+1,-1,1,4);
      rect(z,trim,-1,7,3,2)
    }else if(id===2){
      // The king's crown is almost submerged.
      poly(z,thread,[-8,-5,-3,-1,0,-8,3,-1,8,-5,5,2,-5,2]);
      diamond(z,0,-1,2,cloth);
      for(let j=0;j<2;j++)for(let x=-8;x<=8;x++)rect(z,j?trim:thread,x,4+j*3+round(sin(x*.74)));
    }else if(id===3){
      // A watching eye between two rows of teeth.
      for(const d of sides)for(const x of [-5,0,5]){
        const y=d*(x?5:8);
        poly(z,trim,[x-2,y,x+2,y,x,y-4*d])
      }
      diamond(z,0,0,5,thread);rect(z,thread,-6,0,13);oval(z,cloth,0,0,2,3);rect(z,trim,0,-1,1,3)
    }else if(id===4){
      for(let j=0;j<8;j++){
        const a=j*tau/8;
        line(z,trim,5*cos(a),5*sin(a),8*cos(a),8*sin(a))
      }
      oval(z,thread,0,0,4);oval(z,cloth,0,0,2);rect(z,trim,0,0)
    }else if(id===5){
      // A skiff under a single sail.
      rect(z,thread,-1,-8,1,12);poly(z,trim,[0,-7,7,1,0,1]);
      poly(z,thread,[-3,-5,-7,1,-3,1]);poly(z,thread,[-9,3,9,3,5,6,-5,6]);
      rect(z,trim,-3,7,7)
    }else{
      for(const x of [-6,-3,0,3,6]){
        const y=abs(x)-8;
        rect(z,x%2?trim:thread,x-1,y,2,13-abs(x)*1.5);
        rect(z,cloth,x-1,y+1,2)
      }
      for(const d of sides)line(z,trim,d*8,1,0,8)
    }
    return z.canvas
  }
  // Bevels, corner hinges and a graduated rule. World ticks track the
  // camera. The raid sections use their own scale with a fixed origin.
  function rule(z,w,h,left=0,top=0){
    const ink='#0a1724d9',brass='#cb9a60',pale='#f4d790';
    for(const d of sides){
      const u=d<0?0:w-1,v=d<0?0:h-1;
      rect(z,ink,0,d<0?0:h-4,w,4);rect(z,ink,d<0?0:w-4,0,4,h);
      rect(z,brass,0,v-d*2,w);rect(z,brass,u-d*2,0,1,h);
      for(let i=8-(left%8);i<w;i+=8){
        const m=(left+i)%80===0?5:(left+i)%40===0?3:1;
        rect(z,m===5?pale:'#c6a26aa1',i,d>0?h-3-m:3,1,m)
      }
      for(let i=8-(top%8);i<h;i+=8){
        const m=(top+i)%80===0?5:(top+i)%40===0?3:1;
        rect(z,m===5?pale:'#c6a26aa1',d>0?w-3-m:3,i,m,1)
      }
    }
    for(const d of sides)for(const f of sides){
      const x=d<0?2:w-3,y=f<0?2:h-3;
      for(let j=0;j<11;j++)rect(z,'#76482f',x-j*d,y,1,(11-j)*-f);
      line(z,pale,x-14*d,y,x,y);line(z,pale,x,y,x,y-14*f);
      line(z,brass,x-11*d,y,x,y-11*f);
      diamond(z,x-d*3,y-f*3,2,dark);diamond(z,x-d*3,y-f*3,1,pale)
    }
  }
  // Each bank has three scalloped ridges. The thin lights along their upper
  // surfaces are broken into patches, picked out by the slanting moonlight.
  function mist(seed,pal,w,h){
    const r=randomSeed(seed),z=sheet(w,h+20),c=bankColors[pal];
    const high=gradientNoise(r,w),small=gradientNoise(r,w);
    for(let k=0;k<3;k++){
      const puffs=[];
      for(let i=0;i<18+6*k;i++){
        const x=r(.04,.96),rx=r(.04,.16)/(1+.34*k);
        const shape=Math.pow(sin(PI*x),.75);
        puffs.push([x,r(.56,.94)*shape*(1-.27*k),rx,r(.3,.75)])
      }
      for(let i=1;i<w-1;i++){
        const x=i/w,base=h+round(1.5*small(x*10)+.5*high(x*81));
        let y=0,light=0;
        for(const [u,v,a,b] of puffs){
          const d=(x-u)/a;if(abs(d)>=1)continue;
          const surf=v*(1-b+b*Math.sqrt(1-d*d));
          if(surf>y){y=surf;light=1-d}
        }
        const n=high(x*26+5*k),m=small(x*71+5*k);
        const dy=round(y*h*(1-abs(x-.5)**5)+1.45*n+.7*m);
        if(dy<=0)continue;
        const t=base-dy,l=round(clamp(2*light+1.6*n+m,0,dy));
        rect(z,c[k===0?1:0],i,t,1,dy);
        rect(z,c[k===0?3:2],i,t,1,l);
        if(light+2*n>.8)rect(z,c[k===0?4:3],i,t,1,Math.min(2,dy));
        if(dy>l+3)rect(z,c[2]+'a2',i,t+l,1,round((dy-l)*clamp(.105*light+.042*n)));
        if(k===0&&dy>4)rim.push([i,t,dy])
      }
      for(let j=0;j<w*.32&&rim.length;j++){
        const [x,y,v]=rim[floor(r(0,rim.length))];
        const b=y+round(v*r(.35,1));
        rect(z,c[j%3]+'77',x,b,round(r(1,12)))
      }
    }
    rim.length=0;
    for(let i=0;i<42;i++)rect(z,c[i%3]+(i%4?'84':'ad'),r(0,w),h+r(-3,4),r(1,17));
    return z.canvas
  }
  function moon(z,x,y,r){
    glow(z,x,y,r*6,'#6fa2a2',.52);
    glow(z,x,y,r*2,'#f2b787',.4);
    oval(z,'#f2e0c5',x,y,r);oval(z,'#ffeecb',x,y-1,r-1);
    for(const [u,v,m] of [[-7,-4,3],[-4,-2,2],[3,7,3],[5,3,1],[-5,-10,1],[8,-6,2]])oval(z,'#eed0ae',x+u,y+v,m);
    glow(z,x,y,58,'#ffecc2',.24);
    for(const [u,v,w] of [[-20,4,23],[-25,6,32],[-65,10,76],[7,8,42],[24,6,7]])rect(z,'#fff0cb9d',x+u,y+v,w)
  }
  function remnant(z,x,y,w,r){
    z.save();z.translate(x,y);z.globalAlpha=.44;
    for(let i=-w;i<w;i+=4){
      const d=round((w-abs(i))*.85*r(.4,1));
      poly(z,'#262344',[i-1,0,i+4,-2,i+3,d*.5,i,d])
    }
    for(let i=-w+3;i<w-3;i+=6){
      const h=round(r(.1,.95)*(w-abs(i)+4));
      rect(z,'#262344',i,-h,5,h);
      rect(z,'#835979',i,-h,1,h);
      poly(z,'#2b2448',[i-1,-h,i+2,-h-6,i+5,-h])
    }
    rect(z,'#423157',-w,-2,w*2,3);
    z.restore()
  }
  function bake(){
    const z=sheet(W,H),r=randomSeed(918293);
    rect(z,vertical(z,0,H,[[0,'#07131f'],[.24,'#0b2534'],[.39,'#234c5c'],[.5,'#627e80'],
      [.59,'#cd956a'],[.7,'#2d485c'],[.9,'#142e3e'],[1,sky]]),0,0,W,H);
    for(let i=0;i<1740;i++){
      const x=r(0,W),y=r(0,510);
      if(i%86===0){speck(z,x,y,1,'#ffe8b4');glow(z,x,y,6,'#ffd391',.36)}
      else rect(z,['#fff2c655','#ccddff55','#ffd4a487','#fff6dc33'][i%4],x,y)
    }
    for(let j=0;j<3;j++)for(let x=0;x<W;x++){
      const y=142+j*102-x*.14+sin(x*.013+j)*19+sin(x*.021)*7;
      rect(z,'#756cbe08',x,y,1,r(5,50))
    }
    for(let p=0;p<bankColors.length;p++){
      const variants=[];
      for(let i=0;i<3;i++)variants.push(mist(1397+89*p+57*i,p,[165,218,184][i],[39,69,53][i]));
      clouds.push(variants)
    }
    // Long celestial streamers and archipelagos disappearing behind cloud.
    moon(z,490,238,17);
    for(const [x,y,w] of [[146,219,42],[835,218,20],[570,126,44],[953,319,39],[449,295,15],[223,340,27],[514,302,16],[91,506,28]])remnant(z,x,y,w,r);
    for(let j=0;j<96;j++){
      const x=r(0,W),y=r(218,417),w=r(10,66);
      rect(z,j%5?'#ffc6be14':'#ffd8bf51',x,y,w,r(.2,1.8))
    }
    for(const [p,y,alpha] of [[3,51,.26],[3,127,.47],[0,173,.42],[0,214,.3],[0,327,.64],[1,378,.82],[2,427,1],[3,476,1],[4,529,1],[4,589,1],[5,645,1],[5,711,1]]){
      z.globalAlpha=alpha;
      for(let x=-202;x<W;x+=round(r(70,123))){
        const w=floor(r(0,3)),img=clouds[p][w];
        const v=round(y+14*sin(x*.025+p*13)+r(-10,10));
        z.drawImage(img,x,v-img.height+20)
      }
      z.globalAlpha=1
    }
    glow(z,490,239,166,'#ffe2a3',.145,140);
    for(let j=0;j<105;j++){
      const x=r(0,W),y=r(0,H),w=r(7,34);
      rect(z,'#fff2c214',x,y,w);rect(z,'#fff2c211',x+w*.35,y+2,w*.5)
    }
    glow(z,749,453,91,'#ff6666',.15);
    for(let i=0;i<95;i++)air.push([r(-160,W+130),r(5,H+30),floor(r(0,3)),floor(r(2,6)),r(0,tau),r(.6,1.35)]);
    for(let i=0;i<sites.length;i++)shadeBank(z,sites[i],i);
    // Rhumb lines and sighting marks are inked on the chart itself.
    // Their ticks stay aligned to the moving brass scales at its edges.
    for(let x=0;x<W;x+=80)rect(z,'#d1dfc018',x,0,1,H);
    for(let y=0;y<H;y+=80)rect(z,'#d1dfc018',0,y,W);
    for(let x=0;x<W;x+=80)for(let y=0;y<H;y+=80)speck(z,x,y,2,'#e4ddad55');
    for(let i=1;i<16;i++)if(i%4!==0){
      const {x,y}=sites[0],a=i*tau/16;
      line(z,'#f6d59619',x,y,x+1060*cos(a),y+1060*sin(a))
    }
    atlas=z.canvas
  }
  function shadeBank(z,site,i){
    const {x,y}=site;
    z.save();z.globalAlpha=.58;
    z.drawImage(clouds[i===1?0:3][0],x-98,y-54);
    z.drawImage(clouds[i===1?2:4][2],x-61,y-24);
    z.restore()
  }
  function isle(id,spent,fog){
    const key=id*4+2*Number(spent)+Number(fog);
    if(isles.has(key))return isles.get(key);
    const z=sheet(142,120),r=randomSeed(75981+id*673),c=hues[id];
    const pale=fog?'#44606e':spent?'#776170':gold;
    const body=fog?'#233e50':spent?'#504558':stone;
    const edge=fog?'#365064':spent?'#665768':clay;
    const wall=fog?'#122838':spent?'#292039':basalt;
    const shade=fog?'#0f2230':dark,light=fog?'#334c58':spent?'#2f2639':cream;
    const width=[41,35,43,52,54,32,44][id];
    z.translate(71,75);
    // Hanging basalt galleries and small outliers around the broken ledge.
    for(let j=0;j<6;j++){
      const x=(width+r(5,13))*sides[j%2],y=r(-3,16),w=r(1,3);
      poly(z,shade,[x-w,y,x+w,y,x,y+2*w+2]);rect(z,body,x-w,y,w*2)
    }
    for(let x=-width;x<width;x+=3){
      const h=round(r(5,12)+r(.15,.50)*(width-abs(x))),w=round(r(3,7));
      const v=round(r(-4,0));
      poly(z,shade,[x-2,v,x+w,v,x+w-2,h*.6,x+2,h,x-1,h*.65]);
      poly(z,wall,[x-1,v,x+2,v,x+2,h*.82]);
      if(r()>.45)line(z,body,x,v,x+1,h*.48);
      if(!fog&&r()>.63)line(z,id===3?'#82313e':'#375267',x+1,v,x+2,h*.68)
    }
    rect(z,shade,-width,-6,width*2,8);
    function lantern(x,y,w=1,h=3){
      rect(z,shade,x-1,y-1,w+2,h+2);rect(z,pale,x,y,w,h);
      if(!spent&&!fog)rect(z,light,x,y,w,round(h*.6))
    }
    function block(x,b,w,h){
      const y=b-h;
      rect(z,shade,x-w-1,y-1,w*2+3,h+2);
      rect(z,wall,x-w,y,w*2+1,h);
      rect(z,body,x-w,y,w+1,h);rect(z,edge,x-w,y,1,h);
      rect(z,shade,x-w-1,y,w*2+3,2);rect(z,edge,x-w-1,y,w*2+2);
      for(let j=0;j<h*.25;j++)rect(z,wall,x+r(-w,0),y+r(2,h),2)
    }
    function tower(x,b,w,h,roof,red=false){
      const y=b-h;
      block(x,b,w,h);
      for(let j=5;j<h-3;j+=7){
        if(w<5)lantern(x,y+j);
        else for(const u of [-3,0,3])lantern(x+u,y+j)
      }
      if(roof){
        for(let k=0;k<roof;k++){
          const a=round((w+1)*Math.pow(1-k/roof,1.5));
          rect(z,shade,x-a-1,y-k,a*2+3);
          rect(z,fog||spent?wall:red?'#8e3643':'#22505a',x-a,y-k,a*2+1);
          rect(z,fog||spent?body:red?'#dc5940':'#4d9d98',x-a,y-k,Math.max(1,a));
          if(k%4===0)rect(z,shade,x-a,y-k,a*2+1);
          rect(z,k%4===0?pale:edge,x-a,y-k)
        }
        rect(z,shade,x,y-roof-4,1,5);rect(z,pale,x,y-roof-4)
      }else{
        for(let k=-w-1;k<=w;k+=3){rect(z,shade,x+k,y-3,2,4);rect(z,edge,x+k,y-3,2)}
      }
    }
    function pine(x,b,h){
      const v=b-h;
      for(let j=0;j<4;j++){
        const w=2+j,y=v+j*h*.2;
        poly(z,shade,[x,y-2,x-w,y+h*.41,x+w,y+h*.41]);
        poly(z,fog?wall:spent?'#353146':'#27515a',[x,y,x-w+1,y+h*.33,x+1,y+h*.33]);
        if(!fog&&!spent)rect(z,'#6ca58d',x-w+1,y+h*.33,2)
      }
    }
    for(let j=0;j<16;j++)pine(round(r(12,width-4))*sides[j%2],-4,round(r(5,18)));
    if(id===0){
      // Observatory, chapel and terraced cottages of the Sanctuary.
      tower(-10,-7,4,24,12);tower(12,-8,4,20,13);
      tower(2,-6,6,33,19);
      rect(z,edge,1,-43,3,7);rect(z,light,2,-43,1,6);
      tower(-4,-6,8,17,9,true);
      for(const [x,h] of [[-23,11],[-15,7],[14,12],[24,9]])tower(x,-5,4,h,6,true);
      for(let j=0;j<6;j++){
        const x=-16+6*j;
        block(x,-4,3,7);
        poly(z,shade,[x-5,-10,x,-16,x+5,-10]);
        line(z,edge,x-4,-11,x,-15);lantern(x,-9,2)
      }
    }else if(id===1){
      // Bellwake's fortified bridge and four crenelated watchtowers.
      tower(9,-9,6,21,15,true);tower(-4,-11,4,21,0);
      tower(-15,-7,5,29,12,true);tower(-3,-6,6,20,7,true);
      for(const x of [-28,26])tower(x,-4,5,19,11,true);
      // The arch of the belfry is legible from the first glimpse through fog.
      block(-3,-16,7,30);
      for(const d of sides){
        line(z,shade,-3,-63,-3+10*d,-45,2);
        line(z,pale,-3,-60,-3+9*d,-45);
      }
      poly(z,shade,[-11,-46,-3,-61,5,-46]);
      rect(z,pale,-11,-46,17);
      oval(z,shade,-3,-37,5);rect(z,shade,-8,-37,11,9);
      const bronze=fog?'#947556':pale;
      oval(z,bronze,-3,-37,3);rect(z,bronze,-6,-37,7,4);
      rect(z,bronze,-7,-33,9,2);rect(z,light,-5,-38,1,5);rect(z,bronze,-4,-30,3,2);
      block(0,-4,26,10);
      for(let x=-26;x<=26;x+=4){rect(z,shade,x,-16,2,4);rect(z,pale,x,-16,2)}
      for(let x=-20;x<=20;x+=5)lantern(x,-10,1,2);
      for(const x of [-9,9])tower(x,-3,4,14,0);
      block(0,-3,4,8);oval(z,shade,0,-7,3);rect(z,shade,-3,-7,7,5);
      oval(z,pale,0,-7,2);rect(z,light,-2,-7,5,4)
    }else if(id===2){
      // A cut-through broken aqueduct, charred posts and an empty nave.
      for(const [x,v] of [[-29,15],[-18,29],[-6,21],[6,10],[18,18],[29,12]]){
        block(x,-5,2,v);
        for(let n=-2;n<3;n++)rect(z,body,x+n,-5-v,1,-r(0,5));
        if(!fog)line(z,'#496463',x-2,-5-v,x-2,-v+3)
      }
      for(const u of [-12,12,23]){
        const h=u<0?-23:-13;
        for(let n=-6;n<=6;n++){
          const y=h-round(Math.sqrt(36-n*n));
          rect(z,shade,u+n,y,1,4);rect(z,body,u+n,y)
        }
      }
      for(let k=0;k<12;k++){
        const x=r(-width+1,width-4),b=-5;
        line(z,shade,x,b,x+1,b-r(4,20));
        line(z,shade,x,b-5,x-3,b-12);line(z,body,x+1,b-9,x+4,b-15)
      }
      if(!fog&&!spent){
        for(const x of [-19,4,28]){glow(z,x,-12,13,c,.42);speck(z,x,-12,1,'#b4ffba')}
      }
    }else if(id===4){
      // Stacked ramparts and the gold spire of the regency.
      for(const s of sides){
        for(const [a,h] of [[38,10],[29,18],[20,32],[10,25]])tower(a*s,-6,5,h,9,true);
        block(s*19,-4,18,7);
        for(let j=6;j<=36;j+=6)lantern(s*j,-10,2)
      }
      tower(0,-8,8,39,16,true);block(0,-5,8,14);
      oval(z,shade,0,-10,4,6);lantern(0,-15,2,9)
    }else if(id===5){
      for(const [x,h] of [[-19,11],[-10,8],[16,10]])tower(x,-5,5,h,5);
      block(2,-6,5,18);line(z,shade,1,-24,1,-42,2);
      poly(z,edge,[2,-41,13,-34,2,-33]);
      line(z,body,-28,-4,31,-4,3);lantern(1,-17);
      if(!fog&&!spent)glow(z,2,-16,15,c,.65)
    }else if(id===6){
      for(let j=-3;j<=3;j++){
        const x=j*9,h=19+(3-abs(j))*6;
        block(x,-5,4,h);oval(z,shade,x,-5-h,4,8);
        line(z,body,x-2,-4-h,x-2,-9-h,1);lantern(x,-4-h)
      }
      for(let i=0;i<4;i++)line(z,edge,-23,-7-i*3,22,-5-i*4);
      diamond(z,0,-19,9,wall);diamond(z,0,-19,5,pale);diamond(z,0,-19,3,shade)
    }else{
      // Choir spines encircle the heart that swallowed the nave.
      for(let n=0;n<7;n++){
        const x=round(r(-30,30)),h=round(r(15,32));
        poly(z,shade,[x-4,-4,x+1,-h,x+4,-h-9,x+4,-5]);
        line(z,fog?body:'#883747',x-3,-5,x+1,-h)
      }
      for(const s of sides){
        for(let j=0;j<3;j++){
          const a=10*s+s*j*7,b=-9,h=round(r(26,42));
          poly(z,shade,[a-5*s,b,a+s,-h,a-3*s,-h-7,a+6*s,-h+5,a+4*s,b]);
          line(z,fog?body:'#bd434f',a+s,-h,a+3*s,-h+23)
        }
        for(let j=0;j<4;j++){
          const u=-22+j*5;
          line(z,shade,3*s,u,s*(16+j*4),u-9,3);
          line(z,fog?body:'#a0374d',3*s,u,s*(16+j*4),u-9)
        }
      }
      oval(z,shade,0,-24,14,16);diamond(z,0,-24,13,fog?body:'#832b49');
      diamond(z,0,-24,10,shade);
      if(!fog&&!spent){
        oval(z,'#fd4447',0,-24,8,4);oval(z,'#ffb062',0,-24,4,4);
        oval(z,dark,0,-24,2,6);rect(z,cream,-3,-26,2,2);glow(z,0,-24,26,c,.53)
      }
    }
    for(let x=-width;x<width;x+=3){
      const v=r(-6,-3);
      rect(z,shade,x,v,4,4);rect(z,edge,x,v,4);rect(z,body,x,v+1,2,2);
      if(x%2)rect(z,fog||spent?wall:id===3?'#872533':'#295362',x,v+2,2,r(1,12))
    }
    if(!fog&&!spent){
      for(const a of [-17,-13,12,23]){
        const h=round(r(6,16));
        rect(z,c+'66',a,0,1,h);rect(z,c,a,h)
      }
      diamond(z,0,7,6,shade);diamond(z,0,7,4,c);diamond(z,0,7,2,'#fff4d1');
      glow(z,0,7,20,c,.78,15);
      if(id<2)for(const x of [-18,2,20])glow(z,x,-13,16,'#ff6d21',.43)
    }
    isles.set(key,z.canvas);
    return z.canvas
  }
  function balloon(){
    if(ship)return ship;
    const z=sheet(53,38);
    z.translate(26,17);
    for(const x of [-13,-7,4,12])line(z,dark,x,2,x*.5,13);
    poly(z,dark,[-19,0,-25,-9,-19,-7,-14,1,-19,7,-25,8]);
    rect(z,'#b04a36',-23,-6,5,2);rect(z,'#b04a36',-23,5,5,2);
    oval(z,dark,0,-1,21,11);
    for(let x=-19;x<=19;x++){
      const h=round(9*Math.sqrt(1-x*x/389)),u=abs(x);
      const band=u===6||u===7||u===15||u===16;
      rect(z,band?'#623346':'#b34221',x,-h-1,1,h*2+1);
      rect(z,band?'#a65842':'#eb802a',x,-h-1,1,h);
      rect(z,band?'#a66b45':gold,x,-h-1,1,round(h*.4));rect(z,cream,x,-h-1)
    }
    rect(z,'#7f342d',-19,0,39);rect(z,gold,-19,-1,39);
    diamond(z,0,-1,6,dark);diamond(z,0,-1,5,gold);diamond(z,0,-1,3,'#1b515c');speck(z,0,-1,1,'#a5ffff');
    rect(z,dark,-9,11,19,4);rect(z,dark,-7,15,14,2);rect(z,'#aa5635',-7,12,15,3);
    for(let x=-6;x<7;x+=3)rect(z,cream,x,12,2,2);
    rect(z,dark,8,9,3,3);rect(z,cream,9,9);
    ship=z.canvas;return ship
  }
  function compass(){
    if(rose)return rose;
    const z=sheet(68,68);
    z.translate(34,34);
    oval(z,'#091520a9',0,0,24);
    for(let i=0;i<160;i++){
      const a=tau*i/160,l=i%5?22:20;
      line(z,'#e6bd7388',cos(a)*l,sin(a)*l,cos(a)*22,sin(a)*22);
      if(i%10===0)rect(z,cream,cos(a)*25,sin(a)*25)
    }
    for(let i=7;i>=0;i--){
      const a=tau*i/8,x=cos(a),y=sin(a),l=i%2?16:27;
      poly(z,i===6?'#993531':'#223846',[4*y,-4*x,x*l,y*l,-4*y,4*x,-x*4,-y*4]);
      poly(z,i===6?'#ff7552':i%2?'#af8250':cream,[3*y,-3*x,x*l,y*l,0,0]);
      line(z,i===6?'#ffb672':gold,x*l,y*l,-3*y,3*x)
    }
    diamond(z,0,0,6,night);diamond(z,0,0,4,gold);diamond(z,0,0,3,'#206071');speck(z,0,0,1,cream);
    rose=z.canvas;return rose
  }
  // Courses do not change when dragging the chart. Precompute the dot
  // centers once per direction, leaving only the pulse to animate.
  const courses=new Map();
  function course(a,b){
    const from=sites.indexOf(a),to=sites.indexOf(b),key=from*sites.length+to;
    if(courses.has(key))return courses.get(key);
    const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy);
    // Highcairn lies directly behind Bellwake. Keep its course in the
    // clear sky above the village and its lower freight crossing.
    const lift=(!from&&to===4||!to&&from===4)?82:clamp(l*.14,19,42);
    const n=round(l/6),dots=[];
    for(let j=1;j<n;j++){
      const u=j/n,x=round(lerp(a.x,b.x,u)),y=round(lerp(a.y,b.y,u)-sin(PI*u)*lift);
      if(Math.hypot(x-a.x,y-a.y)<35||Math.hypot(x-b.x,y-b.y)<42)continue;
      dots.push({x,y,j})
    }
    courses.set(key,dots);return dots
  }
  function route(z,a,b,t,pick){
    const phase=floor(t*5)%16;
    for(const {x,y,j} of course(a,b)){
      const lit=pick&&(j+16-phase)%16<2;
      if(pick)diamond(z,x,y,2,'#22182e');
      else rect(z,'#22182eaa',x-1,y,2,2);
      rect(z,pick?gold:'#f8dbafbf',x-1,y-1,2,pick?2:1);
      if(lit){glow(z,x,y,7,'#ffb655',.68);rect(z,cream,x-1,y-1,2,2)}
    }
  }
  // Freight follows its own low crossing. It always runs from the Sanctuary,
  // even when the player is far away and the gold course points elsewhere.
  const crossings=new Map(),borders=new Map(),carriers=new Map();
  function territory(z,x,y,cut){
    let pic=borders.get(cut);
    if(!pic){
      const c=sheet(152,54);
      c.translate(76,26);
      const tint=cut?'#fa7058':'#53f4d2';
      for(let j=0;j<4;j++)oval(c,tint+(cut?'0a':'11'),0,1,68-j*6,22-j*3);
      for(let i=0;i<432;i++){
        const a=tau*i/432,u=69*cos(a),v=1+22*sin(a);
        if(cut&&i%18>7)continue;
        rect(c,dark+'87',u,v+1);
        rect(c,tint+(cut?'91':'ac'),u,v);
        if(!cut&&i%9===0)rect(c,'#adffedb5',73*cos(a),1+24*sin(a))
      }
      for(const d of sides){
        diamond(c,d*69,1,3,dark);diamond(c,d*69,1,2,tint);
        rect(c,cream,d*69,1)
      }
      pic=c.canvas;borders.set(cut,pic)
    }
    z.drawImage(pic,x-76,y-26)
  }
  function carrier(d){
    if(carriers.has(d))return carriers.get(d);
    const c=sheet(21,16);
    c.translate(10,8);
    // A tiny rudder, teal gas bag and twin panniers, with a lit pilot window.
    line(c,dark,-5,-1,-3,4);line(c,dark,5,-1,3,4);
    rect(c,dark,-9*d-1,-5,3,5);rect(c,gold,-9*d,-4,1,2);
    oval(c,dark,0,-3,8,5);oval(c,'#176675',0,-3,7,4);
    rect(c,'#53f4d2',-6,-4,13,2);rect(c,'#92fff0',-5,-5,11);
    rect(c,'#cbfff6',-3,-6,7);
    for(const a of sides){
      rect(c,'#242740',a*3,-6,1,7);rect(c,gold,a*3,-6,1,4);
      rect(c,dark,2*a-2,3,5,4);rect(c,'#c05a31',2*a-1,4,3,2);
      rect(c,gold,2*a-1,4,3)
    }
    rect(c,cream,d*3,4,1,2);
    carriers.set(d,c.canvas);return c.canvas
  }
  function crossing(i,cut){
    const key=i*2+Number(cut);
    if(crossings.has(key))return crossings.get(key);
    const a=sites[0],b=sites[i],d=b.x>a.x?1:-1;
    const x=a.x+d*34,n=abs(b.x-a.x)-68,first=a.y+(i===3?10:2),last=b.y+3;
    const left=Math.min(x,x+n*d)-12,top=Math.min(first,last)-20;
    const c=sheet(n+25,abs(first-last)+58),path=[];
    c.translate(-left,-top);
    const arc=i===4?-43:i===1?2:12;
    for(let j=0;j<=n;j++){
      const u=j/n;path.push([x+j*d,round(lerp(first,last,u)+sin(PI*u)*arc)])
    }
    const tint=cut?'#ff7157':'#61f4d4',middle=round(n/2);
    for(const [radius,col] of [[5,tint+'26'],[2,'#130f2be8'],[1,cut?'#962f38':'#167275'],[0,tint]]){
      for(let j=0;j<n;j++){
        if(cut&&(abs(j-middle)<13||j%12>=7))continue;
        const [x,y]=path[j],dy=path[j+1][1]-y;
        rect(c,col,x,y-radius+Math.min(0,dy),1,2*radius+1+abs(dy))
      }
    }
    if(cut){
      const [u,v]=path[middle];
      diamond(c,u,v,8,dark);diamond(c,u,v,7,tint);diamond(c,u,v,6,'#682237');
      rect(c,cream,u,v-3,1,4);rect(c,cream,u,v+2)
    }else{
      for(let j=15;j<n-12;j+=21){
        const [u,v]=path[j];
        diamond(c,u,v,3,dark);diamond(c,u,v,2,gold);rect(c,cream,u,v)
      }
    }
    const result={pic:c.canvas,path,left,top,middle,d};
    crossings.set(key,result);return result
  }
  function supply(z,i,t,cut){
    const {pic,path,left,top,middle,d}=crossing(i,cut);
    z.drawImage(pic,left,top);
    if(cut){
      const [x,y]=path[middle];
      glow(z,x,y,18,'#ff563c',.42+.18*sin(t*2.8));return
    }
    // Fade into each port at the ends so the looping journey never pops.
    const n=path.length-1,count=i===3?2:1;
    for(let j=0;j<count;j++){
      const p=(t*15/n+.28+.06*i+j/count)%1;
      const [x,y]=path[round(p*n)],v=y-6+round(sin(2.8*t+i+j));
      z.globalAlpha=smooth(4,21,n*Math.min(p,1-p));
      for(let k=1;k<=6;k++)rect(z,'#ffde8fc9',x-d*(8+2*k),v+2*sin(5*t+k),k<3?2:1);
      glow(z,x,v,15,'#ffb357',.66);z.drawImage(carrier(d),x-10,v-8);
      z.globalAlpha=1
    }
  }
  function target(z,t,col){
    for(let i=0;i<210;i++){
      const u=i*tau/210;
      if(i%7<5)rect(z,col,54*cos(u),14*sin(u)+3)
    }
    for(const d of sides){
      const x=(54+round(sin(2*t)))*d;
      diamond(z,x,3,5,dark);diamond(z,x,3,4,col);diamond(z,x,3,2,cream);
      line(z,col,x+5*d,3,x+12*d,3);glow(z,x,3,10,col,.52)
    }
  }
  function signalLight(z,t,picked){
    // Two long glints through the moving banks, with a steady pilot light.
    // Keep the bearing visible even between pulses and with motion disabled.
    const beat=t%3,flash=Math.max(0,1-abs(beat-.5)*2,1-abs(beat-1.5)*2);
    const pulse=smooth(0,1,flash),drift=round(9*sin(t*.31));
    z.drawImage(clouds[3][0],-80+drift,-48);
    glow(z,0,-14,81,'#ff7f32',.26+.27*pulse,48);
    z.drawImage(clouds[2][0],-86-drift,-28);
    z.drawImage(clouds[4][0],-66+drift,-7);
    if(picked)target(z,t,gold);
    const y=-19;
    glow(z,0,y,57,'#ff8031',.43+.34*pulse,35);
    glow(z,0,y,37+14*pulse,'#ffc767',.48+.36*pulse,6);
    glow(z,0,y,6,'#ffae51',.43+.32*pulse,29);
    for(let j=0;j<8;j++){
      const x=(j%2?1:-1)*(12+3*j)+drift*.4;
      rect(z,'#ffe6a394',x,y-8+(j*3)%16,2+j%5)
    }
    flare(z,0,y,10+3*pulse,'#bf5222');
    flare(z,0,y,9+3*pulse,'#ffbc54');
    flare(z,0,y,6+3*pulse,'#fff9cb');
    speck(z,0,y,3,'#ffffff')
  }
  function draw(z,width,height,t,state){
    if(!atlas)bake();
    if(motion?.matches)t=0;
    const {cx,cy,seen,scouted,spent,selected,at}=state;
    const left=round(cx-width/2),top=round(cy-height/2),right=left+width,bottom=top+height;
    const x0=Math.max(0,left),y0=Math.max(0,top),w=Math.min(W,right)-x0,h=Math.min(H,bottom)-y0;
    z.save();
    if(w<width||h<height)rect(z,sky,0,0,width,height);
    z.translate(-left,-top);
    if(w>0&&h>0)z.drawImage(atlas,x0,y0,w,h,x0,y0,w,h);
    // Extra drift at the front edge of the cloud banks. The phase and
    // opacity depend only on time, never on panning or the number of draws.
    for(const [x,y,v,p,a,s] of air){
      if(x<left-270||x>right+42||y<top-92||y>bottom+14)continue;
      z.globalAlpha=.25+.1*sin(.27*t+a);
      z.drawImage(clouds[p][v],round(x+31*sin(a+.088*t*s)),round(y+4*sin(.23*t*s)))
    }
    z.globalAlpha=1;
    const start=sites[at]||sites[0];
    const links=state.links&seen&scouted&~spent&126,cut=links&state.starved;
    if(links)for(const [i,q] of sites.entries()){
      if(!i||(links&(1<<i)))territory(z,q.x,q.y,!!(cut&(1<<i)))
    }
    for(const [i,q] of sites.entries()){
      // A supplied pair only needs a second dotted line when targeted.
      if(selected!==i&&(!at||!i)&&(links&(1<<(i||at))))continue;
      if(q!==start&&(i===0||seen&(1<<i)))route(z,start,q,t,selected===i)
    }
    for(let i=1;i<sites.length;i++)if(links&(1<<i))supply(z,i,t,!!(cut&(1<<i)));
    for(const [i,q] of sites.entries()){
      const {x,y}=q;
      if(x<left-130||x>right+130||y<top-62||y>bottom+120)continue;
      const known=i===0||!!(seen&(1<<i)),fog=i!==0&&!(scouted&(1<<i)),gone=!!(spent&(1<<i));
      z.save();z.translate(x,y);
      if(i===1&&state.signal){
        signalLight(z,t,selected===i);
        z.restore();continue
      }
      if(!known){
        z.drawImage(clouds[3][1],-102,-64);z.drawImage(clouds[4][2],-89,-18);
        z.restore();continue
      }
      const light=fog?'#d4c2ec':gone?'#b28d9c':hues[i];
      glow(z,0,-10,89,light,fog?.14:gone?.07:.29,63);
      if(!fog&&selected===i)target(z,t,gold);
      const bob=round(1.5*sin(.93*t+1.24*i));
      z.translate(0,bob);
      z.drawImage(isle(i,gone,fog),-71,-75);
      if(fog){
        z.globalAlpha=.82;
        z.drawImage(clouds[i===1?2:3][0],-88+round(sin(t*.31)*11),-32);
        z.globalAlpha=.83;z.drawImage(clouds[4][0],-58-round(8*sin(.4*t)),-9);
        z.globalAlpha=1;
        if(selected===i)target(z,t,gold);
        glow(z,0,-15,14,'#ffbe83',.52+.2*sin(2*t));
        diamond(z,0,-15,5,night);diamond(z,0,-15,4,gold);diamond(z,0,-15,2,cream)
      }else if(!gone){
        const pulse=.54+.18*sin(t*3+i);
        glow(z,0,9,18,light,pulse,18);
        if(i===0){
          glow(z,2,-61,15,light,pulse);speck(z,2,-61,2,'#c3ffff')
        }
        if(i===1)for(const [x,y] of [[-15,-52],[9,-48]]){
          for(let k=0;k<11;k++)rect(z,k<3?gold:'#ee5739',x+k,y+sin(k*.65+t*3),1,k>6?2:4)
        }
        if(i===3)glow(z,0,-24,23,light,pulse*.65);
        for(let j=0;j<8;j++){
          const u=(t*.26+j*.371)%1,v=13+u*11;
          rect(z,light+'b0',17*sin(71*j+.34*t),v)
        }
      }
      if(i&&!fog&&(state.keepsakes&1<<i))z.drawImage(portrait(i),26,-55);
      if(i===at&&!state.flight){
        const u=-46,v=-55+round(2*sin(1.4*t));
        z.drawImage(balloon(),u-26,v-17);
        glow(z,u,v+13,11,'#ffad4e',.62+.09*sin(t*4));
        rect(z,cream,u-10,v+11,round(3+sin(6*t)),1)
      }
      z.restore()
    }
    if(state.flight){
      const {to,k}=state.flight,dest=sites[to],u=smooth(0,1,k);
      const x=round(lerp(start.x,dest.x,u)-46),y=round(lerp(start.y,dest.y,u)-55-36*sin(PI*u));
      for(let j=1;j<10;j++){
        const v=Math.max(0,u-j*.012);
        rect(z,'#ffe9ba94',lerp(start.x,dest.x,v)-46,lerp(start.y,dest.y,v)-45-36*sin(PI*v)+sin(t*7+j)*3,2,1)
      }
      z.drawImage(balloon(),x-26,y-17);glow(z,x,y+12,14,'#ff9426',.74)
    }
    z.restore();
    z.save();
    if(selected>=0){
      z.drawImage(compass(),5,5);
      rule(z,width,height,left,top)
    }
    z.restore()
  }
  return {sites,draw,badge,keepsake,portrait,rule,isle,balloon}
})();

