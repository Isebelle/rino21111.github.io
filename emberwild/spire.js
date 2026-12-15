// The same brass astrolabe marks the town entrance and the upper landings.
// All masonry, distant summits and clouds are painted once per landing.
'use strict';
const spireArt=(()=>{
  const night='#130f24',soot='#211a32',slate='#352743',edge='#70516a',
    copper='#a45745',brass='#e89449',sun='#ffd77c',cream='#fff2be';
  const sides=[-1,1];
  const facadeDye={cloth:'#8f2f46',trim:'#f87349',flame:'#ff9c49'};
  const banners=['#8f2f46','#165073','#542577'];
  let facade,room;
  const plate=(w,h,x,y,fn)=>{
    const c=sheet(w,h);c.translate(x,y);fn(c);return c.canvas
  };
  function jewel(c,x,y,w,h,tint){
    poly(c,night,[x,y-h-2,x+w+2,y,x,y+h+2,x-w-2,y]);
    poly(c,copper,[x,y-h-1,x+w+1,y,x,y+h+1,x-w-1,y]);
    poly(c,tint,[x,y-h,x+w,y,x,y+h,x-w,y]);
    line(c,cream,x-w,y,x,y-h);rect(c,cream,x,y-1,1,3)
  }
  function ring(c,x,y,r,col){
    for(let i=0;i<=r*.7072;i++){
      const j=round(Math.sqrt(r*r-i*i));
      for(const sx of sides)for(const sy of sides){
        rect(c,col,x+i*sx,y+j*sy);rect(c,col,x+j*sx,y+i*sy)
      }
    }
  }
  function dial(c,x,y,r,tint){
    oval(c,night,x,y,r+3);ring(c,x,y,r+2,edge);ring(c,x,y,r+1,copper);
    ring(c,x,y,r,sun);ring(c,x,y,r-4,brass);
    for(let i=0;i<32;i++){
      const a=tau*i/32,u=cos(a),v=sin(a),w=r-(i%4===0?7:i%2===0?4:2);
      line(c,i%4===0?sun:copper,x+(r-1)*u,y+(r-1)*v,x+w*u,y+w*v);
      if(i%4===0)line(c,edge,x+w*u,y+w*v,x-v*(r-4),y+u*(r-4))
    }
    const d=r-5;
    for(const s of sides){
      line(c,brass,x+s*d,y,x,y-3);
      line(c,brass,x+s*d,y,x,y+3)
    }
    jewel(c,x,y,4,d,tint);
    glow(c,x,y,r+9,tint,.7)
  }
  function cornice(c,x,y,w,lit=false){
    rect(c,night,x-2,y,w+4,8);
    rect(c,lit?brass:edge,x-2,y,w+4);
    rect(c,lit?copper:slate,x-2,y+1,w+4,2);
    rect(c,lit?edge:slate,x,y+4,w,2);
    for(let i=1;i<w-1;i+=5){
      rect(c,night,x+i,y+2,2,2);rect(c,lit?brass:edge,x+i,y+4,2)
    }
  }
  function blocks(c,x,y,w,h,r,lit){
    const colors=lit?['#674155','#5e3e56','#553952','#754956']:['#342844','#2b223c','#282137','#32233f'];
    rect(c,soot,x-1,y,w+2,h);
    for(let b=y;b<y+h;b+=7){
      for(let a=x;a<x+w;){
        const n=Math.min(x+w-a,floor(r(8,21))),d=Math.min(6,y+h-b);
        rect(c,colors[floor(r(0,4))],a,b,n,d);
        rect(c,lit?'#93595b':'#45314b',a,b,n);
        if(n>=5)rect(c,lit?'#a8645d':'#4b3852',a+r(0,n-3),b+r(1,d-1),2);
        a+=n+1
      }
    }
  }
  function pillar(c,x,y,end,lit){
    const h=end-y;
    rect(c,night,x-11,y,23,h);
    rect(c,lit?'#4d3449':'#2c203a',x-9,y,18,h);
    for(const s of sides){
      const a=x+6*s;
      rect(c,night,a-1,y,4,h);rect(c,lit?edge:slate,a,y,2,h);
      rect(c,lit?brass:edge,a-1,y,1,h)
    }
    rect(c,lit?edge:'#3c304c',x-2,y,4,h);
    rect(c,night,x-1,y+6,2,h-21);
    for(const b of [y,y+9,end-24,end-10])cornice(c,x-12,b,25,lit);
    for(let b=y+32;b<end-27;b+=33){
      rect(c,night,x-9,b,18);rect(c,edge,x-9,b+1,18);jewel(c,x,b,1,3,brass)
    }
    rect(c,night,x-14,end-6,29,6);rect(c,lit?copper:slate,x-12,end-5,25,2)
  }
  // Lancets have a narrow brass perimeter. The stepped outline is kept on the
  // same pixel grid as the character, including at the base of the doors.
  function arch(c,x,y,r,h,col){
    for(let i=-r;i<=r;i++){
      const rise=h+round(r*1.25*Math.sqrt(1-abs(i)/r));
      rect(c,col,x+i,y-rise,1,rise)
    }
  }
  function windowPane(c,x,y){
    arch(c,x,y,8,19,night);arch(c,x,y,6,18,copper);
    arch(c,x,y,5,18,'#c13b36');arch(c,x,y,4,17,brass);
    arch(c,x,y,3,14,sun);
    rect(c,soot,x,y-23,1,23);rect(c,soot,x-5,y-10,11);
    rect(c,cream,x-3,y-8,2,6);cornice(c,x-9,y,19);
    glow(c,x,y-9,29,'#ff671f',.64)
  }
  function standard(c,x,y,length,p){
    rect(c,night,x-11,y-2,23,4);rect(c,brass,x-11,y-1,23);
    for(let i=-8;i<=8;i++){
      const k=abs(i),h=length+8-k;
      rect(c,k===8?night:k===6?brass:k<4?p.cloth:ink(p.cloth,night,.28),x+i,y,1,h);
      rect(c,k===7?sun:brass,x+i,y+h,1,2)
    }
    rect(c,copper,x-8,y+3,17,2);rect(c,sun,x-8,y+3,17);
    line(c,brass,x,y+9,x,y+length);
    jewel(c,x,y+23,4,9,p.trim)
  }
  function bowl(c,x,y){
    rect(c,night,x-3,y,7,16);rect(c,copper,x-2,y,2,16);
    rect(c,brass,x-4,y+12,9,2);
    poly(c,night,[x-9,y-1,x+9,y-1,x+4,y+6,x-4,y+6]);
    rect(c,brass,x-8,y,17);rect(c,copper,x-5,y+2,11,2);rect(c,sun,x-6,y+1,4)
  }
  function fire(c,x,y,t,p,phase){
    const age=floor(14*t)+phase,a=sin(age*.89),b=cos(age*.54),color=p.flame;
    glow(c,x,y-6,46,color,.56+.1*a);
    for(let j=-2;j<=2;j++){
      const u=x+2*j,h=14-4*abs(j)+round(2*sin(j+age*.9));
      for(let k=0;k<h;k++){
        const d=k/h;
        rect(c,k<3?cream:color,u-1+round(sin(a+d*5+j+age*.3)*d*2),y-1-k,d<.5?3:2)
      }
    }
    oval(c,cream,x,y-4,3,3);glow(c,x,y-5,17,color,.68+b*.1);
    for(let i=0;i<4;i++){
      const k=(t*.63+i*.25)%1;
      rect(c,i%2?cream:color,x+sin(i*13+t*2)*4,y-9-18*k)
    }
  }
  function cap(c,x,y,r,h){
    const q=randomSeed(369+x);
    for(let i=0;i<h;i++){
      const w=round(r*(i/h)**1.34);
      rect(c,night,x-w-2,y-h+i,2*w+5);
      rect(c,i%6?'#343958':'#15192e',x-w,y-h+i,2*w+1);
      rect(c,i%6?'#4c5e7c':'#a67167',x-w,y-h+i,w*.72+1);
      rect(c,'#24243e',x+w*.45,y-h+i,w*.58+1);
      if(i%6===1)rect(c,edge,x+q(-w,0),y-h+i,3);
      rect(c,i%3?brass:sun,x-w-1,y-h+i)
    }
    rect(c,night,x-1,y-h-15,3,19);rect(c,brass,x,y-h-14,1,16);
    jewel(c,x,y-h-12,2,4,sun);cornice(c,x-r-3,y,2*r+7,true)
  }
  function gate(c,x,y,lit){
    arch(c,x,y,35,48,night);arch(c,x,y,33,48,lit?brass:edge);
    arch(c,x,y,32,47,slate);arch(c,x,y,28,47,night);
    arch(c,x,y,26,46,lit?sun:copper);arch(c,x,y,25,46,night);
    for(const d of sides){
      for(let i=0;i<5;i++){
        rect(c,night,x+30*d-2,y-9-i*9,5,2);rect(c,edge,x+30*d-2,y-7-i*9,5)
      }
      jewel(c,x+d*30,y-46,3,5,brass)
    }
    jewel(c,x,y-86,5,9,sun)
  }
  function passage(c,x,y,col,lit){
    arch(c,x,y,23,45,vertical(c,y-75,y,[[0,soot],[.68,col],[1,night]]));
    for(let i=0;i<10;i++){
      const w=22-i,h=i*3;
      rect(c,night,x-w,y-h-2,2*w+1,2);
      rect(c,i===0||i===9||lit?cream:col,x-w,y-h-3,2*w+1)
    }
    for(const d of sides)line(c,col,x+d*22,y-4,x+d*13,y-31);
    glow(c,x,y-35,32,col,.64,47)
  }
  function buildFacade(){
    const r=randomSeed(1388);
    return plate(336,372,168,150,c=>{
      oval(c,'#17142799',0,214,146,5);
      // The central keep continues past the top of the frame. Side roofs
      // establish its scale against the town's lower eaves.
      blocks(c,-75,-147,151,352,r,false);blocks(c,-73,-147,32,352,r,true);
      for(const k of [-156,-42,68]){
        cornice(c,-79,k,159,true);cornice(c,-77,k+7,155);
        for(let x=-48;x<=48;x+=24)windowPane(c,x,k+60);
        cornice(c,-76,k+67,153)
      }
      for(const d of sides){
        let x=d*83;
        blocks(c,x-18,55,37,150,r,false);blocks(c,x-18,55,11,146,r,true);
        windowPane(c,x,93);windowPane(c,x,136);
        cap(c,x,51,24,81);
        cornice(c,x-21,106,43,true);
        pillar(c,d*60,-145,210,true);
        standard(c,d*60,62,64,facadeDye);
        // Flying buttress, sloping down from the gallery to the foot.
        poly(c,night,[d*91,108,d*124,158,d*124,199,d*91,185]);
        poly(c,slate,[d*91,114,d*121,159,d*121,193,d*91,176]);
        line(c,copper,d*92,111,d*122,158,2);
        line(c,brass,d*92,111,d*122,158);
        pillar(c,d*121,158,210,d<0);cap(c,d*121,154,14,25);
        for(let j=0;j<10;j++){
          const x=d*83+r(-18,17),length=r(6,28);
          for(let k=0;k<length;k++){
            rect(c,night,x,111+k,2,2);rect(c,k%5?'#295047':'#7d8a50',x+sin(k*.6)*2,111+k,3)
          }
        }
      }
      blocks(c,-105,149,211,60,r,false);
      for(const d of sides){
        pillar(c,d*88,146,210,true);
        standard(c,d*67,144,43,facadeDye);
        pillar(c,d*43,117,210,d<0);
        cap(c,d*43,116,14,27)
      }
      cornice(c,-137,205,275);rect(c,slate,-145,211,291,4);rect(c,edge,-145,211,291);
      arch(c,0,209,42,57,night);arch(c,0,208,41,56,copper);
      arch(c,0,208,39,55,slate);gate(c,0,208,true);passage(c,0,208,'#43cdde',true);
      for(let i=0;i<4;i++){
        rect(c,night,-28-4*i,207+2*i,57+8*i,3);
        rect(c,i===0?sun:edge,-27-4*i,207+2*i,55+8*i)
      }
      oval(c,night,0,78,35);
      for(let i=0;i<16;i++){
        const u=cos(i*PI/8),v=sin(i*PI/8);
        line(c,brass,30*u,78+30*v,41*u,78+41*v,2)
      }
      dial(c,0,78,30,'#7bf5ef');
      for(const d of sides){
        bowl(c,43*d,193);bowl(c,121*d,193)
      }
    })
  }
  function outside(c,cam,w,t,n){
    const x=round(960-cam);
    if(abs(x)>w*.5+180)return;
    if(!facade)facade=buildFacade();
    c.drawImage(facade,x-168,-150);
    for(const d of sides)for(const k of [43,121])fire(c,x+d*k,193,t,facadeDye,d*k);
    glow(c,x,175,82,'#3cc8ff',.48+.11*sin(t*2)+n*.22);
    glow(c,x,78,54,'#40bbef',.4+.15*sin(t*2));
    for(let i=0;i<3;i++){
      const a=i*tau/3+t*.5;
      speck(c,x+round(cos(a)*26),78+round(sin(a)*26),2)
    }
    for(let i=0;i<12;i++){
      const k=(i*.27+t*.38)%1;
      rect(c,i%2?'#90ffff':cream,x+sin(i*5+t*.8)*15,204-52*k,1,2)
    }
  }
  // A single room is resident at a time. The authored vistas have their own
  // palette, horizon and framing. Pixels move only on integer parallax planes.
  const names=[
    'Sunvine Gallery','The Hanging Gardens','Mothlight Grotto','The Drowned Belfry','Heartwood',
    'The Wind Bridge','Mirrorfall','The Star Library','The Crystal Choir','The Frozen Eye',
    'Gilded Terrace','The Brazen Orrery','Ashen Foundry','The Broken Sky','The Last Eclipse'
  ];
  // Zenith, mid sky, horizon, distant stone, local light, glints, celestial disc.
  const views=[
    ['#321a42','#d54e5e','#ffc078','#9a4765','#ff913f','#fff6b4',-38,78,21],
    ['#163547','#429589','#ffda95','#396f70','#ffd958','#fff8d6',39,63,16],
    ['#110f32','#1a2953','#2f999f','#1a3457','#4cfcd7','#ddffda',0,80,0],
    ['#11122e','#273954','#9bafbd','#3f5169','#68dfef','#dce7fe',-61,72,20],
    ['#241c42','#9c3646','#ffcb55','#742b4d','#ff8136','#fff5ad',0,96,78],
    ['#345486','#80cce5','#fff9dc','#4a80ad','#87ebfc','#eefbff',-62,48,13],
    ['#121344','#214e86','#75fff9','#246690','#35eccb','#f0ffff',48,72,26],
    ['#080d27','#281e60','#b768a2','#5e4389','#f7aa58','#fff2de',-31,72,22],
    ['#18133d','#773f92','#f698bd','#784887','#c471ff','#ffe1fc',0,75,39],
    ['#070e2c','#153f69','#3bdfdc','#146082','#4fe5f4','#e2ffff',0,79,42],
    ['#652959','#df527b','#ffca87','#aa4263','#ff973c','#fffbb0',62,74,28],
    ['#101330','#30216c','#ec7f7b','#544185','#ef9e46','#fff7c7',0,80,0],
    ['#230f22','#721d2c','#ff8e1a','#852229','#ff6331','#ffdc75',0,91,0],
    ['#181337','#713587','#f994b6','#753e76','#cc70f2','#ffcffa',-49,64,28],
    ['#0a0a1c','#4a1136','#f4643b','#671539','#ff6421','#fff7bd',0,80,52]
  ];
  function rays(c,x,y,r,count,tint){
    for(let i=0;i<count;i++){
      const a=i*tau/count,u=cos(a),v=sin(a),h=r*(i%4?1.28:i%8?1.5:1.8);
      poly(c,tint,[x+r*u*.6-3*v,y+r*v*.6+3*u,x+h*u,y+h*v,x+r*u*.6+3*v,y+r*v*.6-3*u])
    }
  }
  function horizon(c,p,f){
    const {sky:[top,mid,end],disc,flame}=p,r=randomSeed(771+f);
    const [x,y,w]=views[f-1].slice(6);
    rect(c,vertical(c,-28,157,[[0,top],[.47,mid],[1,end]]),-500,-150,1000,380);
    for(let i=0;i<450;i++){
      const a=r(-490,490),b=r(-105,107);
      if(i%17===0)speck(c,a,b,1,disc+'95');
      else rect(c,disc+'65',a,b)
    }
    if(f===7||f===10){
      for(let u=-500;u<500;u++){
        const a=sin(u/88)+.32*sin(u/22),b=round(70+a*28+sin(u/12)*2);
        const h=round(53+a*8+9*sin(u*.29)+r(0,20));
        rect(c,vertical(c,b-h,b+5,[[0,'#35ffea00'],[.85,'#63ffc65e'],[1,'#3efde900']]),u,b-h,1,h+6)
      }
    }
    if(f===5||f===9||f===15)rays(c,x,y,w+10,48,disc+'21');
    glow(c,x,y,206,flame,.57);
    glow(c,x,y,1.6*w+53,flame,.83);
    if(w){
      if(f===8||f===7||f===14){
        for(let i=-w;i<=w;i++){
          const a=round(Math.sqrt(w*w-i*i)),j=i+w*.27;
          const b=j>=w?a+1:round(w*.35-Math.sqrt(w*w-j*j));
          rect(c,disc,x-a,y+i,clamp(b+a,0,2*a+1))
        }
      }else oval(c,disc,x,y,w);
      if(f===5||f===9||f===10||f===15){
        ring(c,x,y,w+4,disc+'b0');ring(c,x,y,w+12,disc+'65');
        for(let i=0;i<48;i++){
          const a=i*PI/24,v=w+(i%3?8:15);
          line(c,disc+'9a',x+(w+5)*sin(a),y+(w+5)*cos(a),x+v*sin(a),y+v*cos(a))
        }
      }
      if(f===10||f===15){
        oval(c,f===10?'#101e42':'#1a0d22',x,y-1,w-2);
        ring(c,x,y-1,w-3,flame+'6b');
        glow(c,x,y+w,99,flame,.84,43)
      }
    }
    // Thin bands of high cloud, with a lit lower rim.
    for(let i=0;i<76;i++){
      const u=r(-520,450),v=r(13,173),h=r(19,92);
      if(abs(u-x+h*.66)<w+h*.55&&abs(v-y)<w-3)continue;
      for(let j=0;j<9;j++){
        const a=u+r(0,h),b=v-j*.83+sin(a*.073)*3;
        rect(c,j<2?disc+'54':mid+'82',a,b,r(6,h*.77))
      }
    }
    if(f===8||f===12||f===14){
      // Hand-placed constellations.
      for(const d of sides)for(let i=0;i<3;i++){
        let u=(75+i*143)*d,v=round(r(50,96));
        for(let j=0;j<7;j++){
          const a=u+d*round(r(6,21)),b=v+round(r(-19,17));
          line(c,disc+'73',u,v,a,b);speck(c,u,v,1,disc);u=a;v=b
        }
      }
    }
  }
  function peaks(c,p,f){
    const r=randomSeed(603+f*17),noise=gradientNoise(r,511);
    const snow=f===6||f===7||f===10,open=f===12||f===14;
    for(let z=0;z<3;z++){
      const col=ink(p.cliff,night,.23+z*.27),face=ink(p.cliff,p.disc,.28-z*.09);
      let prev=0;
      for(let x=-570;x<570;x++){
        const h=open?176:snow?92:132;
        let y=round(h+z*(snow?37:20)+noise(x/57+z*8)*(snow?47:25)+noise(x/13)*6+noise(x/2)*2);
        // Leave enough room for the bosses' celestial halos as the camera moves.
        if(f===10||f===15)y=Math.max(y,round(178+noise(x/31)*12+noise(x/3)*3+9*z-.39*abs(x)));
        const tilt=y-prev;
        if(y<=226)rect(c,col,x,y,1,227-y);
        if(tilt<0){
          rect(c,face,x,y,1,round(r(1,5)+abs(tilt)*3));
          if(snow&&z!==2){
            const l=round(r(3,12)-tilt*4);
            line(c,p.disc+'b0',x,y,x+round(l*.33),y+l)
          }
        }
        if(f<=5&&z>0&&x%4===0){
          const h=r(5,22);
          poly(c,col,[x-4,y+3,x,y-h,x+5,y+3])
        }
        prev=y
      }
      if(z===1&&(f===1||f===4||f===11||f===13||f===15)){
        for(let x=-530;x<530;x+=round(r(65,126))){
          if(f===15&&abs(x)<96)continue;
          for(let j=0;j<4;j++){
            const u=x+round(r(-15,16)),b=round(r(100,155)),w=floor(r(3,7));
            rect(c,col,u-w,b,w*2+1,207-b);
            if(f!==13)poly(c,col,[u-w-2,b,u,b-w*3,u+w+2,b]);
            rect(c,face,u-w,b,1,180-b);
            for(let k=0;k<7;k++)rect(c,k%3?face:p.disc,u+r(-w+1,w-1),b+k*4,1,2)
          }
          poly(c,col,[x-70,210,x-12,145,x+14,139,x+49,210])
        }
      }
      rect(c,vertical(c,121+z*20,177+z*17,[[0,p.sky[2]+'00'],[1,p.sky[2]+'88']]),-570,120+z*20,1140,108)
    }
  }
  function chain(c,x,a,b){
    rect(c,night,x-1,a,3,b-a);
    for(let i=a;i<b;i+=5){
      rect(c,edge,x-1,i,3,3);rect(c,soot,x,i+1);rect(c,brass,x+1,i)
    }
  }
  // A bank of leaves with a scattered rim, blossom clusters and trailing vines.
  function ivy(c,r,x,y,w,drop,gold=false){
    const colors=gold?['#552238','#9f3642','#ea6638','#ffaf47','#fff198']:
      ['#13233a','#205052','#36705a','#9eac59','#ffe090'];
    for(let i=-w;i<=w;){
      const u=x+i,b=y+round(r(-4,4)+4*sin(i*.11)),l=round(drop*r(.1,1));
      if(drop){
        rect(c,colors[0],u,b,1,l);
        for(let j=0;j<l;j+=4){
          const v=u+(j%8?1:-2);
          rect(c,colors[j%8?1:2],v,b+j,2,3);rect(c,colors[3],v,b+j)
        }
        if(r()<.35){rect(c,'#fa7198',u-1,b+l,3,3);rect(c,'#ffeac5',u,b+l+1)}
      }
      oval(c,colors[0],u,b+2,6,6);oval(c,colors[1],u,b,5,4);
      for(let j=0;j<11;j++){
        const h=r(-7,2);
        rect(c,colors[h<-4?3:j%3?2:1],u+r(-5,5),b+h,r(1,4),r(1,4))
      }
      if(r()<.5)rect(c,colors[4],u,b-5,2);
      i+=round(r(4,8))
    }
  }
  function vines(c,p,f,r){
    if(f===1){
      cloister(c,p);
      for(let x=-617;x<=618;x+=247){
        ivy(c,r,x,80,14,49);ivy(c,r,x,26,43,44);
        for(const d of sides)ivy(c,r,x+d*51,9,24,27)
      }
    }else{
      // Hanging baskets, terraced one behind the other.
      for(let x=-560;x<610;x+=86){
        const a=round(61+32*sin(x/43)),w=round(r(19,31));
        for(const d of sides){
          line(c,soot,x,-150,x+d*w,a);
          for(let j=0;j<12;j++)rect(c,brass,x+d*w*(1-j*.08),a-(a+150)*j*.08)
        }
        poly(c,soot,[x-w,a,x+w,a,x+w*.6,a+17,x,a+26,x-w*.6,a+17]);
        for(const d of sides){
          line(c,copper,x+d*w,a,x+d*13,a+17);
          line(c,brass,x+d*13,a+17,x,a+24)
        }
        jewel(c,x,a+17,2,4,p.flame);ivy(c,r,x,a,w,24);
        for(let j=0;j<7;j++){
          const u=x+r(-w,w),b=a-r(9,30);
          line(c,'#2d6353',u,a-4,u+2,b);
          rect(c,'#639056',u-2,b+7,4,2);
          oval(c,j%2?'#df4b74':'#fe9261',u+2,b,3,2);rect(c,cream,u+1,b-2,2,2)
        }
      }
      for(let x=-600;x<630;x+=164){
        column(c,x,141);ivy(c,r,x,137,25,39)
      }
      ivy(c,r,0,-2,618,40)
    }
  }
  function column(c,x,y){
    pillar(c,x,y,213,false);
    cornice(c,x-18,y-3,37,true);cornice(c,x-13,y+4,27);
    for(let i=0;i<4;i++){
      rect(c,copper,x-5,y+19+i*8,1,6);rect(c,slate,x+4,y+19+i*8,2,5)
    }
  }
  function grotto(c,p,r){
    const rock=gradientNoise(r,104);
    for(let x=-630;x<630;x++){
      const y=round(28+rock(x/63)*22+rock(x/11)*7+r(-2,2));
      rect(c,night,x,-150,1,y+150);rect(c,slate,x,y-9,1,r(5,14));
      if(r()<.16){
        const h=round(r(12,48));
        poly(c,soot,[x-6,y-8,x+5,y-8,x,y+h]);
        line(c,'#216475',x+5,y-6,x,y+h)
      }
    }
    for(let i=0;i<190;i++){
      const x=r(-620,620),y=r(-124,6);
      const w=round(r(8,51)),h=round(r(9,21));
      poly(c,i%2?'#18152a':'#201932',[x,y-h,x+w,y-h*2,x+w*.77,y,x+w*.41,y+h*.52]);
      line(c,'#292240',x,y-h,x+w*.41,y+h*.52)
    }
    for(let x=-601;x<625;x+=25){
      const y=round(28+rock(x/63)*22+rock(x/11)*7),h=r(26,65);
      rect(c,'#39908799',x,y,1,h);
      for(let j=6;j<h;j+=9)rect(c,'#56cfae',x-1,y+j,3,2);
      if(r()>.45){oval(c,p.flame,x,y+h,2,2);glow(c,x,y+h,16,p.flame,.58)}
    }
    for(let i=0;i<70;i++){
      const x=round(r(-610,610)),h=round(r(27,112)),w=round(h*.23);
      const col=i%4?'#32e2bc':'#bf85ff',edge=i%4?'#215b78':'#663688',u=x+round(r(-22,22)),y=197-h;
      line(c,night,u,208,x-w*.17,y,w*.36);
      line(c,edge,u+w*.06,208,x,y,2);
      oval(c,night,x,y,w,round(w*.3));oval(c,col,x,y,w*.84,w*.19);
      for(let j=-w;j<=w;j++){
        const v=round(.69*w*Math.sqrt(1-(j/w)**2));
        rect(c,edge,x+j,y-v,1,v+1);rect(c,col,x+j,y-v,1,r(1,3))
      }
      for(let j=0;j<w*.34;j++)rect(c,col,x+r(-w*.66,w*.66),y-r(2,.45*w),2,2);
      glow(c,x,y,w*1.8,col,.43)
    }
  }
  function belfry(c,p,r){
    for(let x=-620;x<620;x+=154){
      const y=round(r(4,27)),s=x<-5?-1:1;
      pillar(c,x+77,-113,213,false);
      chain(c,x-21,-113,y);chain(c,x+21,-113,y);
      for(const d of sides)line(c,soot,x+77*d,y-81,x+21*d,y,5)
      for(const d of sides){
        line(c,soot,x+77*d,y+52,x+12*d,y-3,6);
        line(c,edge,x+77*d,y+52,x+12*d,y-3)
      }
      cornice(c,x-77,y,155);chain(c,x,y+6,y+37);
      // Iron bell and weathered copper lip, split down one side.
      oval(c,soot,x,y+91,6);oval(c,edge,x-1,y+94,4);
      oval(c,night,x,y+87,31,5);
      for(let j=0;j<56;j++){
        const w=round(16*Math.min(1,Math.sqrt(j/13))+13*(j/56)**6);
        rect(c,night,x-w-2,y+31+j,2*w+5);
        rect(c,'#28505b',x-w,y+31+j,2*w+1);
        rect(c,'#457778',x-w,y+31+j,w*.62);
        rect(c,soot,x+w*.34,y+31+j,w*.66);
        if(j>28)rect(c,night,x+s*(round(3*sin(j*.43))+floor(j/4)),y+j+31,2)
      }
      for(const j of [47,51,77,81,86]){
        const w=j===86?30:j>72?21:17;
        rect(c,copper,x-w,y+j,w*2+1,2);rect(c,'#a5ad89',x-w+1,y+j,w+2)
      }
      jewel(c,x-4,y+64,3,7,p.flame);glow(c,x-4,y+64,23,p.flame,.42);
      ivy(c,r,x+71,y,16,71)
    }
    rect(c,vertical(c,151,204,[[0,'#81dfeb21'],[1,'#0d1d35']]),-630,151,1260,55);
    for(let i=0;i<250;i++)rect(c,'#d6ffff6b',r(-615,615),r(151,187),r(1,26))
  }
  function heartwood(c,p,r){
    function branch(x,y,a,len,w,n){
      const u=round(x+cos(a)*len),v=round(y+sin(a)*len);
      const dx=sin(a)*w,dy=-cos(a)*w;
      poly(c,'#37182b',[x-dx,y-dy,x+dx,y+dy,u+dx*.78,v+dy*.78,u-dx*.78,v-dy*.78]);
      oval(c,'#37182b',x,y,w);
      for(let j=0;j<6;j++){
        const k=r(-.9,.9);
        line(c,j%2?'#612031':'#8f3331',x+k*dx,y+k*dy,u+k*dx*.76,v+k*dy*.76)
      }
      if(n){
        branch(u,v,a-r(.19,.77),len*r(.72,.91),w*.68,n-1);
        branch(u,v,a+r(.16,.65),len*r(.76,.92),w*.69,n-1)
      }else ivy(c,r,u,v,round(r(7,21)),round(r(0,29)),true)
    }
    for(const d of sides){
      for(let i=0;i<4;i++){
        const x=d*(221+i*129);
        branch(x,210,-PI*.5+r(-.22,.22),r(51,79),18,4)
      }
      for(let i=0;i<7;i++){
        const a=d*(27+i*17);
        line(c,'#2a1932',-d*4,135,a,202,13);line(c,'#953433',-d*3,135,a,202,2)
      }
    }
    branch(0,192,-1.65,57,28,5);
    branch(1,145,-1.28,42,19,4);
    for(const d of sides){
      branch(0,114,-PI*.5+d*1.14,51,12,3);
      for(let i=0;i<3;i++){
        const x=d*(42+i*30),y=round(r(104,136));
        chain(c,x,55,y);jewel(c,x,y,2,5,p.flame)
      }
    }
    for(const h of [31,24,15]){
      poly(c,h===31?night:h===24?copper:p.flame,[0,117-h,h*.55,117,0,117+h,-h*.55,117]);
    }
    jewel(c,0,117,5,12,cream);glow(c,0,117,64,p.flame,.83)
  }
  function span(c,x,y,w,sag,color,height=0){
    let prev=y;
    for(let i=0;i<=w;i++){
      const v=y+round(sag*sin(PI*i/w)+i*height/w);
      line(c,soot,x+i-1,prev,x+i,v,2);prev=v;
      if(i%14===0){
        const k=x+i,n=floor(i/14)%3,h=n===0?27:18;
        const col=n===0?color:n===1?'#d85256':'#4b6995';
        poly(c,col,[k-4,v,k+5,v,k+3,v+h]);
        rect(c,sun,k-4,v,9);
        line(c,cream,k-2,v+4,k+3,v+6)
      }
    }
  }
  function bridge(c,p,r){
    for(let x=-581;x<630;x+=166){
      const y=round(41+27*(.5+.5*sin(x*.027)));
      column(c,x,y);cap(c,x,y-7,16,39);
      standard(c,x,y+15,60,p);
      for(const d of sides){
        line(c,slate,x+d*7,133,x+d*64,192,4);
        line(c,edge,x+d*8,133,x+d*65,192)
      }
      span(c,x,y+5,166,28,'#d89941',round(41+27*(.5+.5*sin((x+166)*.027)))-y)
    }
  }
  function cascade(c,p,r,falls,x,y,w,hot=false){
    const [deep,mid,rim]=hot?['#952138','#fa5022','#ffdc69']:['#284988','#31cfcf','#ceffff'];
    rect(c,deep,x-w,y,w*2,208-y);
    for(let j=-w;j<w;j++){
      const col=r()>.59?mid:r()>.5?deep:rim;
      rect(c,col,x+j,y,1,r(64,205-y));
      rect(c,mid,x+j,y,1,r(3,16));rect(c,rim,x+j,y,1,r(1,6))
    }
    glow(c,x,y+43,w*3,p.flame,.46,72);
    glow(c,x,182,w*4,p.flame,.62,24);falls.push({x,y,w,rim})
  }
  function mirror(c,p,r,falls){
    for(let x=-565;x<=565;x+=113){
      const y=round(r(24,114)),w=round(r(9,21));
      blocks(c,x-30,y,60,202-y,r,false);
      for(const d of sides){
        column(c,x+29*d,y-21);
        arch(c,x+29*d,y-21,9,11,slate);
        jewel(c,x+29*d,y-36,3,7,p.flame)
      }
      cornice(c,x-33,y,66);
      rect(c,'#a0e4f0',x-31,y-2,63,3);
      for(let i=0;i<15;i++){
        const u=x+r(-32,31);
        poly(c,'#57acd1',[u-3,y,u+2,y,u,y+r(13,43)])
      }
      cascade(c,p,r,falls,x,y,w)
    }
  }
  function library(c,p,r){
    const jackets=['#56254a','#2f416a','#7e3939','#305672','#482840','#624355'];
    for(let x=-564;x<630;x+=188){
      for(const d of sides){
        const u=x+d*74;
        rect(c,night,u-26,-150,53,366);
        for(let y=-107;y<187;y+=21){
          let a=u-20;
          while(a<u+17){
            const w=round(r(2,5)),h=round(r(9,17));
            rect(c,jackets[floor(r(0,jackets.length))],a,y-h,w,h);
            rect(c,r()>.55?copper:edge,a,y-h+1,w);
            rect(c,brass,a+1,y-3,w-1);a+=w+1
          }
          rect(c,edge,u-22,y,46);rect(c,slate,u-23,y+1,47,2)
        }
        pillar(c,x+d*51,-90,210,false);standard(c,x+d*51,-7,44,p)
      }
      // Radial fanlight and an inlaid brass sill.
      for(let j=-51;j<=51;j++){
        const y=64-round(Math.sqrt(51**2-j**2));
        rect(c,night,x+j,-150,1,y+150);rect(c,copper,x+j,y,1,2);rect(c,brass,x+j,y-7)
      }
      for(let i=0;i<3;i++)dial(c,x,-89+37*i,12,p.flame);
      for(let i=0;i<=10;i++){
        const a=i*PI/10;
        line(c,copper,x,64,x+cos(a)*51,64-sin(a)*51)
      }
      dial(c,x,64,10,p.flame);
      rect(c,slate,x-51,64,103,3);cornice(c,x-49,157,99,true);
      for(const d of sides){
        chain(c,x+d*33,24,97);
        jewel(c,x+d*33,99,4,9,p.flame);glow(c,x+d*33,99,29,p.flame,.7)
      }
    }
  }
  // Three transparent facets meet at a bright, chipped tip.
  function prism(c,x,y,w,h,dx,col,light){
    const a=x+dx,b=y-h,l=x+dx*.77-w,r=x+dx*.77+w,d=y-h*.74;
    poly(c,'#241c4c',[x-w,y,l,d,a,b,r,d,x+w,y]);
    poly(c,col,[x-w,y,l,d,a,b,x+dx*.7,d,x,y]);
    poly(c,light+'8f',[l,d,a,b,r,d,x+dx*.7,d+h*.11]);
    line(c,light,l,d,a,b);line(c,light,a,b,r,d);line(c,col,r,d,x+w,y);
    line(c,light+'a6',a,b,x,y)
  }
  function choir(c,p,r){
    for(let x=-579;x<=630;x+=193){
      const y=76;
      for(let j=-93;j<=93;j++){
        const h=round(82-78*Math.sqrt(1-abs(j/93)));
        rect(c,night,x+j,-150,1,h+150);
        rect(c,'#402451',x+j,h-13,1,12);rect(c,copper,x+j,h-11);rect(c,brass,x+j,h)
      }
      for(let i=0;i<4;i++){
        const v=i*44+1;
        for(const d of sides)line(c,soot,x+d*v*.71,y-v*.71,x+d*v*.71,182,3)
      }
      for(const d of sides){
        line(c,copper,x+40*d,y+37,x,153);
        line(c,soot,x+43*d,y+37,x,157,2)
      }
      jewel(c,x,153,3,6,p.flame);
      oval(c,'#291f57',x,y,54);
      for(let i=0;i<12;i++){
        const a=i*PI/6,dx=cos(a),dy=sin(a),u=x+dx*24,v=y+dy*24;
        poly(c,i%2?'#7c2e89':'#41459e',[x+dx*8,y+dy*8,u-5*dy,v+5*dx,x+dx*49,y+dy*49,u+5*dy,v-5*dx]);
        line(c,i%2?'#e986d3':'#97b8ff',u-5*dy,v+5*dx,x+dx*49,y+dy*49);
        speck(c,u,v,1,cream)
      }
      for(const w of [11,30,51,54])ring(c,x,y,w,w===51?sun:copper);
      jewel(c,x,y,6,10,cream);glow(c,x,y,51,p.flame,.67);
      for(let i=0;i<11;i++){
        const u=x+96+r(-24,24),h=r(40,157);
        prism(c,u,189,round(r(6,15)),h,r(-28,28),i%2?'#3c478e':'#743394',i%2?'#78e6fa':p.disc)
      }
    }
  }
  function frozen(c,p,r){
    rect(c,'#122448',-630,-150,1260,111);
    for(let x=-606;x<=606;x+=9){
      const h=clamp((abs(x)-43)/77)*r(20,121)+36;
      prism(c,x,-56,round(r(7,17)),-h,r(-8,8),'#193762','#5cb6de');
      if(abs(x)>107&&r()>.25)prism(c,x,204,round(r(7,22)),r(40,143),r(-18,18),'#1a4479','#71f1fe')
    }
    for(const d of sides)for(const x of [99,207,363,511]){
      column(c,x*d,116);prism(c,x*d,106,12,66,0,'#267bab','#dbffff');
      glow(c,x*d,94,41,p.flame,.5)
    }
  }
  function palace(c,x,y,n){
    for(let j=0;j<n;j++){
      const w=15+3*j,h=y+j*22;
      rect(c,soot,x-w,h,w*2,208-h);
      for(let i=-w+4;i<w-2;i+=6){
        rect(c,copper,x+i,h+5,4,12);rect(c,sun,x+i,h+7,2,8)
      }
      for(let i=-w-9;i<=w+9;i++){
        const a=abs(i)/(w+10),b=h-round(20*(1-a)**2+7*a**8);
        rect(c,'#5a294a',x+i,b,1,h-b+4);
        rect(c,brass,x+i,b,1,2);rect(c,cream,x+i,b);
        if(i%5===0)rect(c,copper,x+i,b+2,1,h-b)
      }
      rect(c,brass,x-w-7,h+2,2*w+15)
    }
    rect(c,edge,x,y-34,1,19);jewel(c,x,y-29,2,5,sun)
  }
  function terrace(c,p,r){
    for(let x=-546;x<608;x+=91)palace(c,x,round(r(70,134)),3);
    for(let x=-610;x<630;x+=175){
      pillar(c,x,-120,205,false);
      for(const d of sides){
        standard(c,x+18*d,-34,99,p);
        line(c,soot,x,54,x+d*52,1,6);line(c,copper,x,54,x+d*52,1);
        for(let i=0;i<4;i++)cornice(c,x+(13+i*11)*d-9,37-i*11,19,true)
      }
      span(c,x,-13,175,45,'#d9844b');
      chain(c,x+52,24,67);jewel(c,x+52,70,5,12,p.flame);glow(c,x+52,70,35,p.flame,.72)
    }
  }
  function orrery(c,p){
    for(let x=-540;x<=540;x+=180){
      const r=x?58:77,y=81;
      oval(c,'#100d28bb',x,y,r);
      for(const w of [r-39,r-24,r-9,r-4,r,r+3,r+6])ring(c,x,y,w,w%2?brass:copper);
      for(let j=0;j<72;j++){
        const a=j*PI/36,u=sin(a),v=cos(a),b=r-(j%3?6:13);
        line(c,j%3?copper:sun,x+u*r,y+v*r,x+u*b,y+v*b);
        if(j%6===0){
          jewel(c,x+round(u*(r-24)),y+round(v*(r-24)),1,3,sun);
          line(c,copper,x+u*10,y+v*10,x+u*(r-24),y+v*(r-24))
        }
      }
      dial(c,x,y,15,p.flame);glow(c,x,y,33,p.flame,.84);
      for(const d of sides){
        chain(c,x+d*(r+4),-120,152);
        column(c,x+d*(r+4),152)
      }
    }
  }
  function foundry(c,p,r,falls){
    for(let x=-570;x<=570;x+=114){
      const y=round(96+31*sin(x/48));
      pillar(c,x+57,-110,204,false);
      for(const d of sides){
        line(c,night,x+57*d,y-69,x,y,8);line(c,copper,x+57*d,y-69,x,y);
        chain(c,x+34*d,-121,y+48);
        jewel(c,x+34*d,y+48,3,8,brass)
      }
      blocks(c,x-27,-116,55,116+y,r,false);cornice(c,x-30,y-5,61,true);
      dial(c,x,y-41,18,p.flame);
      arch(c,x,y,17,10,night);arch(c,x,y,13,8,p.flame);
      for(let i=-2;i<=2;i++)rect(c,soot,x+i*4-1,y-19,3,17);
      cascade(c,p,r,falls,x,y-2,13,true)
    }
  }
  function broken(c,p,r){
    for(let x=-588;x<610;x+=98){
      const y=round(r(41,118)),w=round(r(20,38));
      poly(c,'#291e48',[x-w,y,x+w,y,x+w-7,y+15,x+9,y+39,x-4,y+45,x-w+4,y+20]);
      for(let i=-w;i<w;i+=5){
        const n=round((1-abs(i/w))*r(25,61));
        rect(c,i%2?slate:'#44315f',x+i,y,5,n);rect(c,edge,x+i,y,1,n);
        if(i%4===0)rect(c,p.disc,x+i,y+n+9,2,2)
      }
      for(let i=0;i<6;i++){
        const a=x+r(-w-14,w+11),b=y+r(28,56);
        poly(c,slate,[a,b,a+5,b+2,a+2,b+r(6,16)]);
        rect(c,edge,a,b,4)
      }
      cornice(c,x-w,y,2*w);
      for(const d of sides){
        const a=x+round(d*w*.62),h=round(r(12,53));
        rect(c,night,a-5,y-h,11,h);rect(c,edge,a-4,y-h,3,h);
        rect(c,sun,a-6,y-h,13);rect(c,copper,a-5,y-6,11,2)
      }
      if(x%3){
        chain(c,x+4,y+9,y+39);jewel(c,x+4,y+42,2,6,p.flame);
        jewel(c,x,y-12,2,9,p.flame);glow(c,x,y-12,27,p.flame,.57)
      }else{
        dial(c,x,y-16,14,p.flame);
        line(c,brass,x-21,y-25,x-15,y-17);
        line(c,brass,x+21,y-25,x+15,y-17)
      }
    }
  }
  function eclipse(c,p,r){
    for(const d of sides)for(let j=0;j<9;j++){
      const x=d*(124+j*62),y=round(69+32*sin(j*4+1));
      column(c,x,y);prism(c,x,y-3,12,r(37,72),0,'#321127','#fc6547');
      standard(c,x,y+10,47,p);glow(c,x,y,46,p.flame,.47)
    }
    for(let i=0;i<145;i++){
      const x=r(-615,615),y=r(74,190);
      if(abs(x)>82)poly(c,soot,[x,y,x+r(-4,5),y+7,x+4,y+2])
    }
  }
  // A pointed vault is made from two cut arches above each pillar. The
  // stepped keystones frame a broad window without obscuring enemy silhouettes.
  function cloister(c,p){
    const r=randomSeed(4098);
    for(let x=-494;x<=494;x+=247){
      const half=123;
      for(let i=-half;i<=half;i++){
        const curve=Math.sqrt(1-(abs(i)/half)**1.6),h=round(122-108*curve);
        rect(c,night,x+i,-150,1,h+150);
        rect(c,slate,x+i,h-24,1,18);
        rect(c,edge,x+i,h-23,1,2);
        rect(c,copper,x+i,h-6);
        if(abs(i)%9<4)rect(c,brass,x+i,h);
        if(i%19===0)rect(c,night,x+i,h-22,1,21)
      }
      for(const d of sides){
        for(const u of [69,92]){
          const y=round(128-108*Math.sqrt(1-(u/half)**1.6));
          const h=round(r(14,32));
          line(c,soot,x+d*u,y-10,x+d*u,y+h);
          for(let j=0;j<h;j+=6)rect(c,brass,x+d*u,y+j);
          jewel(c,x+d*u,y+h,2,4,p.flame)
        }
      }
    }
    // Upper gallery visible on taller displays.
    blocks(c,-630,-150,1260,133,r,false);
    rect(c,night+'72',-630,-150,1260,133);
    cornice(c,-630,-21,1260);
    for(let u=-617;u<=618;u+=247){
      for(const d of sides)windowPane(c,u+40*d,-39);
      pillar(c,u,-150,-16,false);
      dial(c,u,31,19,p.trim);
      pillar(c,u,88,211,false);
      cornice(c,u-19,85,39,true);cornice(c,u-16,93,33);
      standard(c,u,75,65,p);
      for(const d of sides){
        let x0=u+d*13;
        for(let j=0;j<5;j++){
          const x1=x0+d*j*2,y=80-j*4;
          rect(c,slate,x1-4,y,9,6);rect(c,copper,x1-3,y,7);
        }
      }
    }
    rect(c,night,-630,199,1260,22);
    for(let x=-630;x<630;x+=15){
      rect(c,soot,x,183,5,20);rect(c,edge,x,183,1,18);rect(c,slate,x-1,185,7,4)
    }
    rect(c,night,-630,181,1260,4);rect(c,edge,-630,181,1260);
    cornice(c,-630,196,1260);
    // The final wash sets the combatants against a quiet, cool shadow.
    rect(c,vertical(c,110,204,[[0,night+'00'],[.72,night+'88'],[1,night+'ad']]),-630,110,1260,100);
  }
  function landing(c,p,f){
    const r=randomSeed(9209+f);
    for(const d of sides){
      const x=d*277,a=d<0?-750:320;
      // Keep the vista visible beyond the doors, including on approach.
      const outer=round(155+21*sin(f));
      blocks(c,a,outer,430,215-outer,r,false);
      cornice(c,a,outer,430);
      for(let k=0;k<5;k++){
        const u=d*(361+87*k);
        if(f%3===0){column(c,u,86);standard(c,u,94,53,p)}
        else if(f%3===1){column(c,u,41);cap(c,u,41,17,39)}
        else{column(c,u,131);bowl(c,u,118)}
      }
      blocks(c,x-40,99,81,114,r,false);
      poly(c,night,[x-43,106,x,77,x+43,106,x+43,116,x-43,116]);
      for(const s of sides){
        line(c,edge,x,77,x+s*43,106,2);line(c,copper,x,80,x+s*43,109);
        pillar(c,x+s*38,106,214,false)
      }
      if(f===1||f===2||f===5)ivy(c,r,x,89,21,f===2?48:23,f===5);
      else if(f===3){
        for(const v of sides)for(let j=0;j<4;j++){
          const a=x+v*(j*8+14),b=88+j*6;
          rect(c,'#226985',a,b,2,10);
          oval(c,'#227388',a,b,7,5);rect(c,p.flame,a-6,b,12);
          glow(c,a,b,13,p.flame,.56)
        }
      }else if(f===4||f===8||f===12)for(const v of sides){
        chain(c,x+v*43,105,152);
        jewel(c,x+v*43,154,3,6,p.flame)
      }else if(f===6)cap(c,x,93,23,54);
      else if(f<=10)for(const v of sides)prism(c,x+v*32,104,6,32,v*5,p.cloth,p.disc);
      else for(const v of sides)standard(c,x+v*42,79,52,p);
      gate(c,x,212,d<0);cornice(c,x-36,211,73);
      dial(c,x,104,13,d<0?brass:p.flame);
      if(d<0)passage(c,x,212,'#ff8846',false);
      else{
        for(let i=-3;i<=3;i++){
          const top=round(149+abs(i)*5);
          rect(c,slate,x+6*i-1,top,3,212-top);rect(c,edge,x+6*i-1,top,1,212-top)
        }
        for(let y of [176,199])rect(c,edge,x-22,y,45,2);
        dial(c,x,178,12,edge)
      }
      for(let k=0;k<5;k++){
        const u=d*202-k*d*4;
        rect(c,slate,u-2,188+k*4,5,20-4*k);
        rect(c,edge,u-2,188+k*4,5)
      }
      rect(c,night,d*209-8,190,17,24);rect(c,slate,d*209-6,191,13,22);
      bowl(c,d*209,184)
    }
    // Keep the path's highlight at the keeper's boots, above the reflection.
    rect(c,night,-750,207,1500,95);
    for(let x=-750;x<750;x+=24){
      rect(c,slate,x,208,23,7);rect(c,edge,x+1,208,22);
      rect(c,soot,x+2,211,20,4);
      line(c,night,x,208,x+5,214);
      rect(c,p.cloth,x,214,24,3);rect(c,p.trim,x+1,216,22);
      rect(c,p.trim,x,217,24);rect(c,p.disc,x+2,217,11);
      rect(c,slate,x+5,219,22,6);rect(c,edge,x+5,219,21);
      rect(c,soot,x+5,223,21,2);rect(c,edge,x+r(6,18),221,3);
      if(f===1||f===2||f===3||f===5){
        const leaf=f===5?'#bd5230':f===3?'#286978':'#59744a';
        const h=round(3+sin(x*.04)*2);
        for(let j=0;j<11;j++){
          const u=x+r(0,24),v=round(r(1,h+2));
          rect(c,j%2?leaf:night,u,209-v,2,v);
          if(j%4===0)rect(c,f===2?'#f58291':p.flame,u,208-v,2,1)
        }
        rect(c,leaf,x+3,219,r(4,19),2)
      }else if(f===4||f===7||f===10){
        for(let j=0;j<4;j++)rect(c,p.flame+'62',x+r(0,14),r(209,215),r(3,12));
        if(f!==4)for(let j=0;j<4;j++){
          const u=x+r(1,23);
          poly(c,'#4d92ae',[u-2,218,u+2,218,u,218+r(4,14)]);
          rect(c,p.disc,u-1,219)
        }
      }else if(f===6){
        rect(c,'#704650',x+4,209,18,6);
        for(let j=0;j<3;j++)rect(c,copper,x+4,210+j*2,r(6,16));
        rect(c,brass,x+1,213,2,2)
      }else if(f===13){
        for(let j=1;j<6;j++)rect(c,j%2?brass:p.flame,x+j*4,220,2,r(3,6));
        line(c,copper,x,212,x+6,212);line(c,copper,x+6,212,x+9,215)
      }else{
        for(const d of sides)line(c,d===1?edge:slate,x+12,223,x+12+d*10,219);
        rect(c,f===11?brass:p.trim,x,209,23)
      }
      if(x%72===0)jewel(c,x,221,3,4,p.flame)
    }
  }
  function gallery(c,p,f,falls){
    const r=randomSeed(8125+f*47);
    switch(f){
      case 1:case 2:vines(c,p,f,r);break;
      case 3:grotto(c,p,r);break;
      case 4:belfry(c,p,r);break;
      case 5:heartwood(c,p,r);break;
      case 6:bridge(c,p,r);break;
      case 7:mirror(c,p,r,falls);break;
      case 8:library(c,p,r);break;
      case 9:choir(c,p,r);break;
      case 10:frozen(c,p,r);break;
      case 11:terrace(c,p,r);break;
      case 12:orrery(c,p);break;
      case 13:foundry(c,p,r,falls);break;
      case 14:broken(c,p,r);break;
      case 15:eclipse(c,p,r);break;
    }
    // Keep the active strip quiet and separate silhouettes from the scenery.
    rect(c,vertical(c,123,203,[[0,night+'00'],[.69,night+'91'],[1,night+'d3']]),-630,123,1260,87);
    if(f!==1&&f!==4&&f!==14){
      for(let x=-630;x<630;x+=17){
        rect(c,soot,x,185,5,20);rect(c,edge,x,185,1,18);rect(c,slate,x-1,186,7,4)
      }
      rect(c,night,-630,181,1260,4);rect(c,edge,-630,181,1260);
      cornice(c,-630,196,1260)
    }
  }
  function buildRoom(f){
    const [top,mid,end,cliff,flame,disc]=views[f-1],falls=[];
    const p={cloth:banners[floor((f-1)/5)],sky:[top,mid,end],cliff,flame,disc,trim:flame};
    return {f,p,falls,
      sky:plate(1000,380,500,150,c=>horizon(c,p,f)),
      peaks:plate(1140,230,570,0,c=>peaks(c,p,f)),
      arcade:plate(1260,378,630,150,c=>gallery(c,p,f,falls)),
      floor:plate(1500,452,750,150,c=>landing(c,p,f))}
  }
  function orbit(c,x,y,r,t,n,p){
    for(let i=0;i<n;i++){
      const a=t+i*tau/n;
      jewel(c,x+round(r*cos(a)),y+round(r*sin(a)),1,3,p.flame)
    }
  }
  function movement(c,cam,w,t){
    const {p,f,falls}=room,shift=round(cam*.59),sky=round(cam*.08);
    if(f===5){
      glow(c,-shift,117,67,p.flame,.42+.2*sin(t*1.8));
      for(let i=0;i<7;i++){
        const a=i*tau/7+t*.31;
        speck(c,-shift+39*sin(a),117+26*cos(a),1,cream)
      }
    }
    if(f===10||f===15){
      const [,y,r]=views[f-1].slice(6);
      orbit(c,-sky,y,r+13,t*.13,12,p);
      glow(c,-sky,y+r,77,p.flame,.47+.17*sin(t*2));
      if(f===10){
        const k=5+2*sin(t*1.6);
        poly(c,p.disc,[-sky-k,y,-sky,y-23,-sky+k,y,-sky,y+23]);
        glow(c,-sky,y,46,p.flame,.89)
      }
    }
    if(f===12)for(let i=-3;i<=3;i++){
      const x=i*180-shift;
      if(abs(x)>w/2+95)continue;
      const r=i?58:77,a=t*.22+i;
      orbit(c,x,81,r-8,-a,8,p);orbit(c,x,81,r-28,a*.77,5,p);
      line(c,sun,x,81,x+cos(a)*r,81+sin(a)*r);
      glow(c,x+cos(a)*r,81+sin(a)*r,27,p.flame,.87)
    }
    for(const {x,y,w:width,rim} of falls){
      if(abs(x-shift)>w/2+width)continue;
      for(let i=0;i<12;i++){
        const u=x-shift+(i*17%width)*2-width,v=y+(t*(f===13?62:106)+i*43)%(163-y);
        rect(c,rim+'9a',u,v,1,2+i%8)
      }
    }
  }
  function inside(c,cam,w,t,g){
    const f=g.floor;
    if(!room||room.f!==f)room=buildRoom(f);
    const {p}=room;
    c.drawImage(room.sky,-500-round(cam*.08),-150);
    c.drawImage(room.peaks,-570-round(cam*.31),0);
    glow(c,-round(cam*.2),146,231,p.flame,.29,46);
    const depth=(f===10||f===15)?.16:.59;
    c.drawImage(room.arcade,-630-round(cam*depth),-150);
    movement(c,cam,w,t);
    c.drawImage(room.floor,-750-round(cam),-150);
    for(const d of sides){
      const u=d*209-round(cam),v=d*277-round(cam);
      if(abs(u)<w*.5+54){
        glow(c,u,210,40,p.flame,.28,8);fire(c,u,184,t,p,d*209)
      }
      if(abs(v)>w*.5+85)continue;
      if(d===1&&g.cleared&&!g.trial){
        passage(c,v,212,'#42dbc4',true);
        for(let i=0;i<9;i++){
          const k=(t*.48+i*.381)%1;
          const a=v+sin(i*4+t)*17,b=204-59*k;
          speck(c,a,b,1,p.disc)
        }
        glow(c,v,175,97,'#42ead7',.46+.14*sin(t*3));
        glow(c,v,211,47,'#73fff2',.46,11);
        for(let i=0;i<2;i++){
          const h=150+8*i+round(2*sin(t*3));
          for(const sign of sides)line(c,cream,v,h,v+sign*6,h+5,2)
        }
      }else if(d===-1){
        glow(c,v,178,77,'#ff8737',.27+.08*sin(t*2))
      }else glow(c,v,178,28,p.trim,.35+.13*sin(t*2))
    }
    // Local drafts, snow, embers and rain use world time, independent of frame rate.
    const rain=f===4,snow=f===6||f===7||f===10,leaf=f===1||f===2||f===5;
    for(let i=0;i<(rain?146:78);i++){
      const drift=t*(rain?-35:f===6?37:leaf?11:0);
      const u=round((i*157+1960-round(cam*.78)+sin(t+i)*7+drift%980)%980-490);
      if(abs(u)>w*.5+2)continue;
      const speed=rain?124+i%29:snow?15+i%13:leaf?10+i%6:4+i%9;
      const b=round((i*53+t*speed)%196),v=rain||snow||leaf?b:202-b;
      c.globalAlpha=.36+.3*sin(i+t*2);
      if(rain)line(c,p.disc,u,v,u-2,v+8);
      else if(f===6&&i%5===0)rect(c,p.disc,u,v,13+i%18);
      else if(f===3&&i%4===0){
        const m=round(2+sin(t*12+i));
        rect(c,p.disc,u-m,v,2*m+1);rect(c,p.flame,u,v,1,3);glow(c,u,v,12,p.flame,.72)
      }else if(f===11&&i%6===0&&v<152){
        rect(c,'#ff5517',u-2,v-3,5,7);rect(c,sun,u-1,v-1,3,5);glow(c,u,v,27,p.flame,.75)
      }else if(leaf){
        rect(c,i%3?p.disc:'#ff9e78',u,v,round(2+sin(i+t*4)),2)
      }else rect(c,i%3?p.disc:p.flame,u,v,i%5?1:2)
    }
    c.globalAlpha=1
  }
  return {outside,inside,names}
})();
