'use strict';
// Animated monsters, painted in side view. Sprites face right in art space.
(()=>{
  const shade='#160f24',pitch='#100c1a',dark='#29192e',bark='#48304a',twig='#694257',
    ochre='#9d5e48',bronze='#c48148',gold='#f6ac53',white='#fff4c3',ice='#fffcec';
  const palettes=[
    {deep:'#213639',mid:'#25555d',ridge:'#3e8e84',rim:'#79d9a0',fire:'#18ebba',eye:'#94ffe2'},
    {deep:'#352044',mid:'#563076',ridge:'#8550a4',rim:'#cc81e9',fire:'#b537ff',eye:'#f592ff'},
    {deep:'#441830',mid:'#852843',ridge:'#ca3f4e',rim:'#ff8558',fire:'#ff451e',eye:'#ffbd53'}
  ];
  const frost={deep:'#202844',mid:'#28588c',ridge:'#4c9dbe',rim:'#9ae4ff',fire:'#4eb9ff',eye:'#bafdff'};
  function colors(kind,tier){
    return kind==='boss'&&tier===2?frost:palettes[tier-1]
  }
  function stamp(c,x,y,inks,rows){
    rows.forEach((row,j)=>{
      for(let i=0;i<row.length;){
        let col=inks[row[i]],k=i+1;while(k<row.length&&row[k]===row[i])k++;
        if(col)rect(c,col,x+i,y+j,k-i);i=k
      }
    })
  }
  function sprig(c,x,y,u,v,a,b){
    poly(c,a,[x,y,u,v+2,u,v,(u+x)*.5,v-1]);line(c,b,x,y,u,v)
  }
  function moss(c,p,k,s,m,a){
    const bounce=m?Math.max(0,s)*5:0;
    let x=round(5*a), y=-round(bounce);
    let lean=round(-k*(m?2:1)-2*a),lift=round((m?1:.65)*s);
    const l=['#304d3d','#43663f','#7d9c3d','#b5d150','#f4ed76'];
    if(p===palettes[1])l.splice(0,5,'#123647','#186059','#219386','#88d6a8','#e8fa8f');
    if(p===palettes[2])l.splice(0,5,'#4d2d32','#84413a','#c46330','#ff9e38','#ffdc66');
    const inks={n:shade,z:pitch,a:l[0],b:l[1],c:l[2],d:l[3],e:l[4],f:'#ffc445',t:white};
    oval(c,shade,x,y-3,11,2);oval(c,l[0],x,y-3,9,2);
    oval(c,shade,x-6+lean,y-2,3,1);oval(c,shade,x+6-lean,y-2,3,1);
    let top=y-16-lift+round(2*a);
    line(c,l[1],x-1,top+2,x-2+lean,top-5,2);
    sprig(c,x-2+lean,top-3,x-8+lean,top-5-k,l[1],l[3]);
    sprig(c,x-2+lean,top-4,x+3+lean,top-7+k,l[2],l[4]);
    rect(c,l[2],x-2+lean,top-5,1,5);
    stamp(c,x-11,top,inks,[
      '       dddd  dd',
      '     dcedeedddedc',
      '    cdeedddcddcdcdn',
      '   caccdcccbccbcddcn',
      '  addbccbbabccbaacbdn',
      '  becbaannaaabnnabcbn',
      ' nccdanzzzznzzzzznabcn',
      ' nabanzzztfzzzzftznban',
      'nbcbnzzzztfzzzzftzncan',
      'nccabnzzzffzzzzffznabn',
      'nbabcanzzzzzzzzzznbban',
      'nababcanzzzzffzznabcan',
      ' nnaabbancbbbbbcabbbn',
      '   naabbbbccccbbbann',
      '      nnaaaaaaaaa'
    ]);
    if(a>.35){
      rect(c,pitch,x-1,top+10,7,3);rect(c,'#b34555',x+1,top+12,3);
      rect(c,white,x,top+10,1,2);rect(c,white,x+4,top+10,1,2)
    }
    if(p!==palettes[0]){
      oval(c,'#8a2435',x-6,top,2,1);rect(c,'#f86742',x-7,top-2,3,2);rect(c,white,x-6,top-2)
    }
  }
  function wisp(c,p,k,s,m,a){
    const y=-25+round(3*s+a*4),x=round(6*a);
    for(let j=5;j>0;j--){
      const u=x-j*(m?4:3),v=y+round(3*sin(j*1.3+s*2)+j*.4);
      oval(c,j%2?p.mid:p.ridge,u,v,8-j,7-j);
      oval(c,p.deep,u+1,v,7-j,6-j);
      rect(c,p.rim,u-4,v-6,1+j%2,1+j%2)
    }
    const eyes={n:pitch,a:p.deep,b:p.mid,c:p.ridge,d:p.rim,e:p.eye,f:ice};
    stamp(c,x-11,y-14,eyes,[
      '   d             d',
      '   cc           cc',
      '   bac         cab',
      '  cnaacd     dcaanc',
      '  cnbnaacccccaanbnd',
      '  cnbbaaaaaaaaabbnc',
      '  bacaccbaaaabcacan',
      '  caananbbabbnanaan',
      ' cbanannnnannnnnanac',
      'cbannnnnnnnnnnnnnnabc',
      'cannnnbnnnnnnnnnnbnac',
      'bannnndefennnnnefdnnc',
      'bannnnneffennneffennc',
      'cannnnnneebnnnbeennnc',
      'cannnnnnnnnnnnnnnnnac',
      ' cannannnnnnnnnnnnanb',
      '  cbanannnnnnnnnanac',
      '   caabannnnnnnabaac',
      '    cbbaabnnnbaabbc',
      '      cbbbaaabbbc',
      '        ccbabcc',
      '           c'
    ]);
    speck(c,x+1,y-7,1,p.eye);
    if(a>.2)line(c,p.eye,x+6,y-2,x+11+7*a,y-4)
  }
  function wolf(c,p,k,s,m,a,phase){
    const jackal=p===palettes[2];
    const n=shade,coat=jackal?'#251633':'#2c2045',fur=jackal?'#643044':'#553773',
      mane=jackal?bronze:'#835390',rim=jackal?gold:p.rim;
    const y=-13+round((m?sin(phase*2)*1.4:s*.6)+2*a),u=round(4*a);
    const tail=y-3+round(k*3);
    poly(c,n,[-7,y-6,-16,y-6,-23,tail-5,-30,tail-1,-25,tail,-30,tail+3,-22,tail+3,-18,tail+7,-11,y+2]);
    poly(c,fur,[-10,y-5,-18,y-5,-23,tail-4,-28,tail-2,-22,tail-1,-17,tail+3,-12,y+2]);
    line(c,mane,-19,tail-3,-25,tail-4);line(c,rim,-29,tail-2,-24,tail-4);
    function limb(x,front,near,off){
      let cycle=phase+off;
      let h=round(m?Math.max(0,sin(cycle))*5:0);
      let step=round(m?cos(cycle)*7:(near?-3:3));
      let kneeX=x+round(step*.6)+(front?-2:3),ankleX=x+step-(front?1:2);
      let v=round((y-h)*.49);
      let base=near?coat:n,light=near?fur:coat;
      line(c,n,x-3,y-2,kneeX-2,v-3,5);line(c,n,kneeX-2,v-3,ankleX-2,-4-h,4);
      line(c,base,x-2,y-1,kneeX-1,v-3,3);line(c,base,kneeX-1,v-3,ankleX-1,-4-h,2);
      line(c,light,x+1,y,kneeX,v-3);
      rect(c,n,ankleX-2,-3-h,6,3);rect(c,light,ankleX,-3-h,3);
      rect(c,rim,ankleX+3,-2-h)
    }
    limb(-10,false,false,0);limb(8,true,false,3.5);
    oval(c,n,0,y,16,7);oval(c,coat,0,y-2,15,5);
    oval(c,fur,-8,y-4,7,3);line(c,mane,-13,y-6,-4,y-7);
    oval(c,coat,-10,y-1,5,4);
    limb(-10,false,true,PI);limb(9,true,true,.35);
    let x=u+9;
    poly(c,n,[x-15,y-11,x,y-14,x+6,y-9,x+5,y+4,x-1,y+8,x-6,y+3,x-12,y+5,x-9,y,x-15,y+1,x-11,y-5,x-16,y-7,x-9,y-7]);
    poly(c,fur,[x-13,y-11,x,y-14,x+3,y-12,x+4,y-2,x-8,y+1,x-5,y-3,x-12,y-4,x-7,y-7]);
    line(c,mane,x-12,y-11,x-4,y-13,2);line(c,rim,x-12,y-11,x-5,y-13);
    line(c,mane,x-8,y-6,x-2,y-8,2);line(c,rim,x-9,y-7,x-5,y-8);
    line(c,coat,x-5,y+3,x+1,y-3,3);
    const chin=y-6+round(a*2);
    line(c,n,x+2,y-4,x+10,chin,3);rect(c,white,x+10,chin-1,1,2);
    let dy=y-18-round(a*2);
    stamp(c,x-3,dy,{n, a:coat,b:fur,c:mane,d:rim,e:p.eye,f:ice,t:white},[
      ' d      d',
      ' dn    nc',
      ' ccn  nba',
      ' cbannbba',
      ' cbbaabbcn',
      ' nbaaabcccn',
      ' naabcaaabcn',
      'nbaabnnnnann',
      'nanandeefnnn',
      'annnnnneefnannnnn',
      ' nabannnnnnnabbnn',
      '  nabanabnnnnnnnn',
      '  ntabaaatntttnt',
      '   nnaant  t   t',
      '    nnan',
      '     nn'
    ]);
  }
  function treant(c,p,k,s,m,a,phase,tier){
    const y=-round(26+2*tier+(m?abs(s)*3:k*1.5)-a*4);
    const step=m?round(k*4):0,x=round(s*1.4+4*a);
    function root(side){
      const lift=m?round(Math.max(0,s*side)*5):0;
      let hip=x+side*6,foot=side*10+side*step,v=-lift;
      poly(c,shade,[hip-6,y,hip+6,y,foot+3,v-7,foot+8,v-3,foot+8,v,foot-6,v,foot-3,v-9]);
      poly(c,bark,[hip-5,y-1,hip+3,y,foot+2,v-5,foot-3,v-2,foot-1,v-10]);
      line(c,twig,hip+1,y+4,foot+1,v-9,2);
      line(c,p.mid,hip-3,y+5,foot-2,v-4,2);line(c,p.ridge,hip-3,y+5,foot-2,v-10);
      for(let j=0;j<3;j++){
        let h=foot-4+4*j;
        line(c,shade,h-1,v-6,h+3,v-3,3);line(c,twig,h,v-6,h+3,v-3);rect(c,bronze,h+3,v-2,2)
      }
      oval(c,shade,foot,v-11,5,4);oval(c,bark,foot,v-12,4,2);rect(c,p.ridge,foot-2,v-13,4)
    }
    function arm(side){
      const u=x+16*side,v=y-4;
      const elbow=u+round(side*(4+sin(phase+side)*2))+round(a*5),middle=v+11;
      const hand=u+round(side*(6-k*2)-s*4+a*(side>0?16:3)),low=y+round(18+s*side*3-a*16);
      line(c,shade,u-4,v-4,elbow-4,middle-4,8);
      line(c,twig,u-2,v-4,elbow-2,middle-4,5);line(c,bark,u,v-3,elbow,middle-3,3);
      line(c,shade,elbow-5,middle-5,hand-5,low-5,10);
      line(c,bark,elbow-4,middle-4,hand-4,low-4,7);
      line(c,twig,elbow-3,middle-4,hand-3,low-3,3);
      line(c,p.ridge,elbow-3,middle-2,hand-3,low-3);
      oval(c,shade,hand,low,6,5);oval(c,bark,hand,low-1,5,4);
      for(let j=-1;j<=1;j++){
        let tip=hand+j*4,down=low+7-abs(j);
        line(c,shade,tip-1,low,tip-1,down-2,3);line(c,twig,tip,low-1,tip,down-3);
        line(c,p.rim,tip,down-1,tip+2,down+1);
      }
      poly(c,shade,[u-9,v+4,u-7,v-6,u+side*10,v-13,u+side*7,v-6,u+side*11,v-7,u+side*7,v+6,u,v+8]);
      if(tier===2){
        for(let j=0;j<3;j++){
          const tip=u+side*(j*4+1),point=v-15+j*3;
          poly(c,p.ridge,[tip-6*side,v,tip,point,tip+side,v-4]);
          line(c,p.eye,tip,point,tip-side*2,v-5)
        }
      }
      oval(c,p.deep,u,v,9,6);oval(c,p.mid,u,v-2,8,5);
      for(let i=-2;i<=2;i++){
        let h=u+i*3,b=v-5+abs(i)*1.4;
        oval(c,p.ridge,h,b,3,2);rect(c,p.rim,h-2,b-2,4);
        rect(c,p.mid,h,b+3,2,4+((i+4)*3%5));
      }
      if(tier>=2)line(c,gold,u-6,v,u+6,v+1);
      if(tier===3){
        line(c,p.eye,u+side*8,v-3,u+side*13,v-13,2);
        for(let j=0;j<3;j++){
          line(c,bronze,hand-4+4*j,low-3,hand-4+4*j,low+2);
          rect(c,p.eye,hand-4+4*j,low,2,2)
        }
      }
    }
    root(-1);root(1);arm(-1);
    poly(c,shade,[x-17,y-12,x+17,y-12,x+13,y+2,x+7,y+13,x+4,y+8,x,y+15,x-5,y+10,x-8,y+12,x-16,y+1]);
    for(let side of [-1,1]){
      let u=x+side*13;
      for(let j=0;j<3;j++){
        let b=y-8+j*5;
        line(c,bark,u,b,x+side*4,b+6,4);line(c,twig,u,b,x+side*4,b+6,2);
        line(c,ochre,u,b,x+side*4,b+6);
        u-=side*2
      }
    }
    let gem=y+1;
    poly(c,bronze,[x,gem-8,x-6,gem,x,gem+9,x+6,gem]);
    poly(c,p.deep,[x,gem-6,x-4,gem,x,gem+7,x+4,gem]);
    poly(c,p.eye,[x,gem-4,x-2,gem,x,gem+4,x+2,gem]);speck(c,x,gem,1,ice);
    const crown=y-22,face=x+2;
    for(let side of [-1,1]){
      let u=face+side*7,w=crown+1;
      const end=face+side*(23+tier*2)+round(k*1.6),peak=crown-9-round(2*s*side)-tier*2;
      for(let [th,col] of [[4,shade],[2,twig],[1,ochre]]){
        line(c,col,u,w,u+side*10,w-1,th);
        line(c,col,u+side*10,w-1,end,peak,th);
        line(c,col,u+side*7,w-1,u+side*6,peak+1,th);
        line(c,col,u+side*6,peak+1,u+side*10,peak-2,th-1||1)
      }
      line(c,bronze,end,peak,end+side*2,peak-4,2);
      line(c,p.eye,end,peak-1,end+side*2,peak-5);
      line(c,twig,end-side*6,peak+7,end+side*3,peak+5,2);
      if(tier>1){
        line(c,gold,end-side*5,peak+4,end-side*6,peak-3,2);
        speck(c,end-side*6,peak-4,1,p.eye);
        line(c,p.mid,end,peak+6,end+round(s*1.5),peak+14);
        rect(c,p.eye,end+round(s*1.5),peak+14,2,3)
      }
    }
    const tones={n:pitch,d:dark,b:bark,t:twig,m:ochre,g:bronze,k:gold,y:white,v:p.ridge,e:p.eye,f:ice};
    stamp(c,face-11,crown-1,tones,[
      '    nnnnnnnnnnnnnnn',
      ' nnnnbbmggtgmgmbbbnnn',
      ' nbbmmgttgbgbgttgmmbbn',
      ' nmtgbbmbttmttbmbbgtmn',
      '  nmtbbnnmtgtmnnnbbtn',
      '  nbnnnnnnmgmnnnnnnbn',
      '  nbnneennngnnneennbn',
      '  nbbneffennneffennbn',
      ' nbmbnnefennneefennmbn',
      ' nmbbnnneeennneennnbmn',
      ' nmbtbnnnntmtnnnnbtbn',
      ' nbbmtbbntkmktnbbtmbn',
      '  nbngmnbtmnttbnmgmn',
      '  nnntbnmnnnnnmnbtbn',
      '    nnbngnmtmngnbnn',
      '     nnnbnbtbnbnn',
      '       nnnbmbnnn',
      '         nnbnn',
      '          nnn'
    ]);
    const top=crown-9-tier;
    for(let i=-2;i<=2;i++){
      const u=face+i*4,v=top+(abs(i)===1?4:0);
      poly(c,bronze,[u-3,crown+1,u,v,u+3,crown+1]);line(c,gold,u,v,u,crown-2,2);
      rect(c,white,u,v,2,2)
    }
    rect(c,bronze,face-9,crown-3,19,4);
    rect(c,white,face-8,crown-3,17);
    for(let i of [-6,0,6])rect(c,p.eye,face+i-1,crown-2,3,2);
    speck(c,face,top-1,2,p.eye);
    arm(1)
  }
  // The lower galleries. Art frames are small enough to stamp directly
  // into the shared pose cache. The moving tips stay on whole pixels.
  function jewel(c,x,y,w,h,p){
    poly(c,shade,[x,y-h-2,x+w+1,y,x,y+h+2,x-w-1,y]);
    poly(c,p.ridge,[x,y-h,x+w,y,x,y+h,x-w,y]);
    poly(c,p.rim,[x,y-h,x,y+h,x-w,y]);
    line(c,p.eye,x-w,y,x,y-h);rect(c,ice,x-1,y-1,2,2)
  }
  function blossom(c,x,y,r){
    for(let j=0;j<5;j++){
      const a=j*tau/5-.36,u=x+r*cos(a),v=y+r*sin(a);
      oval(c,'#64213c',u,v,r,r);
      oval(c,'#e34567',u,v-1,r-.5,r-.6);
      rect(c,'#ff9093',u-1,v-2,2)
    }
    oval(c,'#cd602e',x,y,2);rect(c,'#ffed79',x-1,y-1,3,2);rect(c,white,x-1,y-1)
  }
  function bloom(c,p,k,s,m,a){
    moss(c,p,k,s,m,a);
    const y=-20-round((m?Math.max(0,s)*5:0)+s-a*2),x=round(5*a-k-a*2);
    blossom(c,x-1,y,3);blossom(c,x-7,y+6,1.5);
    sprig(c,x-1,y+2,x+9,y-3,'#20544a','#97d440')
  }
  function cap(c,p,k,s,m,a){
    const y=-10-round((m?Math.max(0,s)*6:0)+s-a*2),x=round(4*a);
    for(const side of [-1,1]){
      const u=x+side*5,h=m?Math.max(0,k*side)*3:0;
      line(c,shade,u-2,y,u-2,-h-5,5);rect(c,bark,u-3,-h-3,6,3);
      rect(c,bronze,u-1,-h-3,4)
    }
    oval(c,shade,x,y,9,8);oval(c,'#ecc495',x,y,8,7);
    oval(c,'#a86447',x-2,y+1,7,6);oval(c,pitch,x+1,y,6,5);
    for(const j of [-1,1]){
      rect(c,'#ff9933',x+1+j*3,y-2,2,4);rect(c,white,x+1+j*3,y-2,2,2)
    }
    const v=y-7+round(a),u=x-round(k*2);
    oval(c,shade,u,v,14,4);oval(c,bronze,u,v,13,3);
    for(let i=-4;i<=4;i++)line(c,white,u+i*2,v-1,u+i*3,v+1);
    stamp(c,u-13,v-10,{n:shade,a:'#88223a',b:'#cf3f2d',c:'#fb7028',d:'#ffbe35',w:white},[
      '          nnnnnn',
      '        ndddddcccn',
      '       nddwwwwdcccn',
      '      ndcwwwwwccwwcn',
      '    nnccccwwwccwwwwcnn',
      '   nccwwcccccbbccwwbcbn',
      '  nbcwwwwcbbbwwbbbccbbcn',
      ' nbccwwwwbbwwwwbbbbccbbbn',
      'nbbccbbbbaabwwbbbaabwwbbbn',
      'naabbbaaaaaaaaaaaaaabbbaan',
      '   nnnnnnnnnnnnnnnnnnnn'
    ])
  }
  function fox(c,p,k,s,m,a,phase){
    wolf(c,p,k,s,m,a,phase);
    const y=-14+round(k*3),u=9+round(a*4);
    for(let j=0;j<3;j++){
      const x=-24+j*6,v=y-j*2;
      sprig(c,x+4,v+2,x-4,v-7,'#276545','#bde477');
      if(j!==1)blossom(c,x,v-3,1.6)
    }
    line(c,'#6e3451',u-9,y-3,u-1,y+3,3);
    blossom(c,u-4,y-3,2.1)
  }
  function moth(c,p,k,s,m,a){
    const x=round(5*a),y=-24+round(2*k+3*a);
    for(const j of [-1,1]){
      const w=round(15+5*s),u=x+j*w,v=y-10-round(6*k);
      // Two pairs of patterned wings pivot independently.
      poly(c,shade,[x,y-3,u,v-5,u+j*3,v+6,x+j*12,y+3,x+j*17,y+10,x+j*8,y+15,x,y+3]);
      poly(c,'#ab582f',[x,y-1,u,v-3,u+j*2,v+6,x+j*9,y+2,x+j*15,y+10,x+j*8,y+13,x,y+1]);
      poly(c,'#ffb73d',[x,y-2,u,v-3,u,v+4,x+j*8,y+2,x+j*12,y+9,x+j*6,y+4]);
      line(c,white,x,y-1,u,v-4);line(c,'#a95047',x,y,u,v+4);
      oval(c,'#672444',u-j*4,v+1,3);oval(c,'#46ddd3',u-j*4,v+1,2);rect(c,ice,u-j*5,v,2);
      rect(c,white,x+j*11,y+8,2,2);
      line(c,pitch,x+j*3,y-5,x+j*7,y-14,2);rect(c,gold,x+j*7,y-14,2,2)
    }
    oval(c,shade,x,y+5,5,9);oval(c,'#e4722d',x,y+6,4,7);
    oval(c,white,x,y+8,2,4);oval(c,'#ffcc45',x,y,7,6);
    oval(c,pitch,x,y-4,6,5);
    for(const j of [-1,1])rect(c,p.eye,x+j*3-1,y-6,2,4)
  }
  function bell(c,p,k,s,m,a){
    const y=-25+round(s*2+4*a),x=round(k*2+4*a);
    for(let i=-2;i<=2;i++){
      const u=x+i*4,v=y+15-abs(i)*2+round(3*sin(k+i));
      line(c,'#134456',u-1,y,u+k*3-2,v,4);
      line(c,'#45bda4',u,y,u+k*3,v,2);
      rect(c,'#b1fac0',u+k*3,v,2,2)
    }
    oval(c,bronze,x,y-13,4,5);oval(c,pitch,x,y-13,2,3);
    stamp(c,x-15,y-12,{n:pitch,b:'#573140',c:'#975030',d:bronze,e:gold,w:white,t:p.eye},[
      '            nnnnnnn',
      '          ndddeeewedn',
      '         nbcdddeeeewdn',
      '        nbcdddddeeewedn',
      '       nbccddccdddeeewdn',
      '       nbcddccccccdeewdn',
      '       ndddeeeeeewweeeen',
      '      nbbbddccddddddddccn',
      '      ncccccnnnnnnnnccddn',
      '     nbbcddnnttnnnttnncddn',
      '     nbbcddnnttnnnttnncden',
      '    nbbcddennttnnnttnnccddn',
      '   nbbcddeednnnnnnnnncddeedn',
      '  nbccddeeeedccccccccddeewedn',
      ' nnnnnbbbbcccccccccccdddddccnn',
      ' ndddeeeddeeeedtttdeeeeddeeedn',
      'nnnbbbcccccccdddddddccccccbbnnn',
      '  nnnnnnnnnnnnnnnnnnnnnnnnnnn'
    ]);
    const u=x+round(5*k);
    line(c,shade,x,y+5,u,y+14,2);oval(c,shade,u,y+14,4);
    oval(c,gold,u,y+13,3);rect(c,white,u-1,y+12,2,2);
    for(let j of [-1,1]){
      const i=x+j*14;
      line(c,bronze,i,y+3,i+s*3,y+10);
      jewel(c,i+round(s*3),y+11,2,3,p)
    }
  }
  function shell(c,p,k,s,m,a,phase,tier,species){
    const crab=species==='crab',x=round(5*a),y=-12+round((m?s*2:k)+a);
    for(const j of [-1,1]){
      for(let i=0;i<3;i++){
        const u=x+j*(8+i*3),v=round(m?Math.min(0,4*sin(i*2+phase)):0);
        line(c,pitch,x,y,u-2,y+2-i,3);line(c,pitch,u-2,y+2-i,u-j*2-2,v-3,3);
        line(c,p.mid,u-1,y+2-i,u-j*2-1,v-3);
        rect(c,crab?p.rim:gold,u-j*2-1,v-3,2,2)
      }
      if(crab){
        const u=x+j*(15+round(3*a)),v=y-2-round(j*s*3+5*a);
        line(c,shade,x+j*6,y,u,v,3);
        oval(c,shade,u,v,6);oval(c,p.mid,u,v-1,5);
        poly(c,p.rim,[u-4,v,u-4,v-8,u,v-3,u+4,v-7,u+4,v,u,v+2]);
        line(c,ice,u-4,v-1,u-4,v-7)
      }else{
        line(c,bronze,x+j*3,y-4,x+j*14,y-14,2);
        rect(c,gold,x+j*14,y-15,2,3)
      }
    }
    oval(c,shade,x,y-1,13,10);oval(c,p.mid,x,y-3,11,8);
    if(crab){
      for(let j=-1;j<=1;j++)jewel(c,x+j*6,y-8+abs(j)*3,4,7-abs(j)*2,p)
    }else{
      for(const j of [-1,1]){
        const u=x+j*8;
        poly(c,bronze,[x,y-10,u,y-9,u+j*4,y+1,x+j*2,y+6]);
        line(c,gold,x,y-10,u,y-9,2);line(c,white,u,y-9,u+j*3,y-4);
        line(c,'#944131',u,y-2,x+j*3,y-6,2);
        line(c,gold,u,y-3,x+j*3,y-7)
      }
      jewel(c,x,y-10,3,4,frost)
    }
    oval(c,pitch,x+1,y,7,5);
    for(const j of [-1,1]){
      rect(c,crab?p.eye:gold,x+j*4,y-2,3,3);rect(c,ice,x+j*4,y-2,2);
      line(c,crab?p.rim:white,x+j*5,y+4,x+j*3,y+6,2)
    }
  }
  function owl(c,p,k,s,m,a){
    const y=-17+round(3*a-abs(k)*4),x=round(5*a);
    for(let j of [-1,1]){
      const u=x+5*j;
      line(c,bronze,u,y+4,u+2,y+12,2);rect(c,gold,u,y+11,5,2);
      for(let i=0;i<5;i++){
        const v=y-3+i*2,w=x+j*(24-i*2),tip=Math.min(-3,v+round(s*12));
        poly(c,shade,[u,v-4,w,tip-5,w-j*3,tip+3,u,v+3]);
        poly(c,'#9acbe4',[u,v-3,w-j,tip-4,w-j*4,tip+2,u,v+1]);
        line(c,ice,u,v-3,w-j,tip-4);rect(c,p.mid,w-j*4,tip,2,2)
      }
    }
    oval(c,shade,x,y+2,10,12);oval(c,p.ridge,x,y+2,9,10);
    oval(c,white,x,y+4,6,7);oval(c,shade,x,y-4,11,9);
    for(let j of [-1,1]){
      const u=x+j*4;
      poly(c,p.rim,[x,y-9,x+j*10,y-16,x+j*8,y-8,x,y-3]);
      oval(c,ice,u,y-4,5);oval(c,shade,u,y-4,4);
      oval(c,'#ffac26',u,y-4,3);oval(c,pitch,u+1,y-4,2);rect(c,ice,u,y-5);
      line(c,p.deep,x,y-6,j*9+x,y-11,2)
    }
    poly(c,bronze,[x-2,y-1,x,y+4,x+3,y-1]);rect(c,gold,x,y-1,2,2)
  }
  function ray(c,p,k,s,m,a){
    const x=round(6*a),y=-24+round(k*4+a*3);
    for(let i=0;i<6;i++){
      const u=x-29+i*4,v=y+round(5*sin(s*2+i*.7));
      jewel(c,u,v,1+floor(i/2),1+floor(i/2),p)
    }
    for(let j of [-1,1]){
      const u=x+j*23,v=y+round(s*11);
      poly(c,pitch,[x,y-5,u,v-9,u-j*5,v+4,x,y+10]);
      poly(c,p.mid,[x,y-5,u-j,v-7,u-j*6,v+4,x,y+8]);
      line(c,p.rim,x,y-5,u-j,v-7,2);line(c,ice,x,y-6,u-j,v-8);
      line(c,p.ridge,x,y-4,u-j*6,v+3,2);
      rect(c,ice,u-j*7,v-3,2,2)
    }
    jewel(c,x,y,10,11,p);
    oval(c,shade,x+1,y-2,7,5);oval(c,p.eye,x+2,y-2,4);
    rect(c,p.deep,x+2,y-5,2,6);rect(c,ice,x,y-4,2,2)
  }
  function book(c,p,k,s,m,a){
    const x=round(4*a),y=-24+round(2*k+3*a);
    for(let j of [-1,1]){
      const u=x+j*17,v=y-6+round(4*s-a*6);
      poly(c,pitch,[x,y-6,u+j*2,v-6,u+j*1,v+14,x,y+11]);
      poly(c,'#a74456',[x,y-6,u+j,v-4,u,v+13,x,y+10]);
      line(c,gold,u,v-4,u,v+13,2);
      for(let i=0;i<3;i++){
        const t=round(v-1-i*(3+s));
        poly(c,i===2?'#ffdf9d':'#af775b',[x,y-5,u-j,t,u-j,t+11,x,y+8]);
        line(c,white,x,y-5,u-j,t)
      }
      for(let i=0;i<4;i++)line(c,'#a56040',x+j*6,y-5+i*2,u-j*4,v-5+i*2);
      const w=x+j*7+round(k*3);
      line(c,'#a73159',x+j*3,y+6,w,y+14+j*3,2);rect(c,gold,w,y+14+j*3,2,2)
    }
    oval(c,pitch,x,y,9,6);jewel(c,x+1,y,4,5,p);
    for(let i=-1;i<=1;i++)speck(c,x+i*7,y-13-abs(i)*2+round(s*3),1,ice)
  }
  function ram(c,p,k,s,m,a,phase){
    const y=-16+round((m?abs(s)*3:k)+4*a);
    for(let i=0;i<4;i++){
      const side=i%2?1:-1,u=side*9,v=round(m?Math.min(0,4*sin(phase+i*1.6)):0),
        w=u+round(m?6*cos(phase+i*1.6):(i>1?4:-2));
      line(c,shade,u-2,y,w-2,v-6,5);line(c,p.mid,u-1,y,w-1,v-5,3);
      rect(c,shade,w-2,v-4,6,4);rect(c,bronze,w-2,v-4,5,2)
    }
    oval(c,pitch,0,y,17,10);oval(c,p.deep,0,y-2,16,8);
    for(let i=0;i<5;i++)jewel(c,-13+i*5,y-6-i%2*3,4,i%2?6:4,p);
    const x=10+round(5*a),v=y-6;
    oval(c,shade,x,v,13);oval(c,p.ridge,x,v-1,12);
    for(let j=0;j<12;j++){
      const u=j*.5+1.3,d=10-j*.5;
      oval(c,p.mid,x+d*cos(u),v+d*sin(u),3);
      line(c,p.rim,x+(d-1)*cos(u),v+(d-1)*sin(u),x+(d+2)*cos(u),v+(d+2)*sin(u))
    }
    jewel(c,x-2,v,2,3,p);
    poly(c,pitch,[x+5,v-7,x+13,v-5,x+18,v+9,x+10,v+9,x+4,v]);
    line(c,p.rim,x+12,v-5,x+17,v+6,2);
    line(c,p.eye,x+7,v-1,x+11,v-3,2);rect(c,ice,x+9,v-2,2,2);
    rect(c,gold,x+11,v+6,6,2)
  }
  function jackal(c,p,k,s,m,a,phase){
    wolf(c,p,k,s,m,a,phase);
    const x=10+round(4*a),y=-14+round((m?sin(phase*2):s)+2*a);
    for(let j=0;j<2;j++){
      const u=x+j*7-4;
      poly(c,pitch,[u-3,y-10,u-4,y-24,u+4,y-10]);
      line(c,gold,u-3,y-21,u,y-13);line(c,bronze,u-2,y-20,u+1,y-13)
    }
    for(let i=0;i<5;i++){
      const u=x-5-i*2,v=y-i*3+2;
      line(c,p.deep,u,v,u-6,v+1,3);line(c,gold,u,v,u-7,v+1);
      rect(c,white,u-6,v+1,2)
    }
    jewel(c,x-2,y,3,4,p)
  }
  function sun(c,p,k,s,m,a){
    const x=round(5*a),y=-25+round(k*3+a*3);
    for(let i=0;i<12;i++){
      const b=i*tau/12,u=cos(b),v=sin(b),d=17+(i%2?0:3)+round(s*2);
      poly(c,'#ae3c3b',[x+u*9-v*4,y+v*9+u*4,x+u*d,y+v*d,x+u*9+v*4,y+v*9-u*4]);
      line(c,gold,x+u*9,y+v*9,x+u*d,y+v*d,2);rect(c,white,x+u*d,y+v*d,2)
    }
    oval(c,pitch,x,y,13);oval(c,bronze,x,y,12);
    oval(c,gold,x,y-1,11);oval(c,p.deep,x,y,9);
    poly(c,'#d64c2d',[x-6,y,x,y+11,x+7,y]);
    for(const j of [-1,1]){
      line(c,white,x+j,y-2,x+j*9,y-6,2);line(c,p.eye,x+3*j,y,x+j*7,y-2,2);
      line(c,bronze,x+j*6,y+5,x+j*2,y+6,2)
    }
    jewel(c,x,y-8,2,3,p)
  }
  function gearEye(c,p,k,s,m,a,phase){
    const x=round(3*a),y=-25+round(k*3+4*a);
    oval(c,shade,x,y,16);
    for(let j=0;j<10;j++){
      const b=phase*.2+j*tau/10,u=x+round(15*cos(b)),v=y+round(15*sin(b));
      rect(c,pitch,u-4,v-4,9,9);rect(c,bronze,u-3,v-3,7,7);rect(c,gold,u-3,v-3,7);
      rect(c,'#6c303c',u-1,v-1,3,3)
    }
    oval(c,gold,x,y,15);oval(c,'#784037',x,y,13);
    for(const j of [-1,1]){
      const u=x+j*11,v=y+round(k*5);
      line(c,shade,x-1,y-2,u-1,v-2,4);line(c,bronze,x,y,u,v,2);
      rect(c,white,u-1,v-1,3,3)
    }
    oval(c,pitch,x+1,y,10);oval(c,bronze,x+1,y,8);
    oval(c,p.deep,x+2,y,7);oval(c,p.eye,x+3,y,5);
    rect(c,pitch,x+3,y-4,2,9);rect(c,ice,x+1,y-3,2,2)
  }
  function imp(c,p,k,s,m,a){
    const x=round(5*a),y=-13+round(s-a*2);
    for(const j of [-1,1]){
      const u=x+j*9,v=y+round(s*j*3)-round(5*a);
      line(c,pitch,x+j*4,y,u,v,4);oval(c,p.deep,u,v,4);oval(c,p.ridge,u,v-1,3);
      line(c,shade,x+j*4-2,y,x+j*5-2,-4,4);
      rect(c,p.mid,x+j*5-2,-4,5,4);rect(c,p.rim,x+j*5,-4,3);
      poly(c,bronze,[x+j*4,y,x+j*11,y-14,x+j*11,y-7]);line(c,gold,x+j*11,y-14,x+6*j,y-6)
    }
    for(let i=0;i<5;i++){
      const u=x+i*3-6,v=y-11+round(sin(k*2+i)*3);
      poly(c,p.fire,[u-4,y,u-1,y-5,u-3,v,u+2,y-7,u+3,y]);
      line(c,gold,u,y-6,u-2,v+3)
    }
    oval(c,shade,x,y,9,8);oval(c,p.deep,x,y,8,7);
    line(c,bronze,x-7,y+3,x+6,y+4,2);
    for(const j of [-1,1]){
      line(c,p.fire,x+j*2,y,x+j*6,y-3,2);
      rect(c,white,x+j*3,y-1,2,2);rect(c,white,x+j*3,y+4,1,2)
    }
    rect(c,p.fire,x-1,y+7,3,3)
  }
  function drake(c,p,k,s,m,a){
    const x=round(a*5),y=-14+round(k+3*a);
    const wing=y-18+round(5*s),tail=y+round(k*4);
    line(c,shade,x-4,y-3,x-20,tail,5);line(c,p.mid,x-5,y-2,x-20,tail+1,3);
    line(c,shade,x-20,tail,x-28,tail-6,3);line(c,gold,x-20,tail+1,x-28,tail-5);
    for(let j of [-1,1]){
      const u=x+j*9,w=u+round(m?7*k*j:1),v=m?Math.min(0,round(s*j*5)):0;
      line(c,shade,u-3,y,w-3,v-6,6);line(c,p.mid,u-1,y,w-1,v-4,3);
      rect(c,shade,w-3,v-3,7,3);rect(c,gold,w+1,v-2,4)
    }
    oval(c,shade,x,y,15,8);oval(c,p.mid,x,y-1,14,6);
    for(let i=0;i<5;i++)rect(c,p.rim,x+i*4-10,y+1,2,3);
    const u=x+11,v=y-5;
    poly(c,pitch,[u-9,v+1,u-11,v-13,u,v-8,u+8,v-8,u+16,v-2,u+16,v+4,u,v+6]);
    line(c,p.rim,u-9,v-12,u,v-5,2);line(c,p.ridge,u+6,v-6,u+14,v-2,2);
    line(c,p.eye,u+1,v-2,u+6,v-4,2);rect(c,white,u+3,v-3,2,2);
    for(let i=0;i<3;i++)rect(c,white,u+i*4+5,v+3,1,3);
    poly(c,shade,[x-13,y,x-26,wing+2,x-14,wing+3,x-8,wing-3,x+2,y-2]);
    poly(c,p.ridge,[x-12,y-2,x-24,wing+3,x-14,wing+5,x-8,wing,x,y-2]);
    line(c,p.rim,x-24,wing+3,x-14,wing+4);
    line(c,p.mid,x-14,wing+4,x-8,y-1,2);line(c,p.eye,x-8,wing-1,x,y-3)
  }
  function serpent(c,p,k,s,m,a,phase){
    const x=round(a*8),y=-26+round(k*3+a*4);
    for(let i=8;i>=0;i--){
      const u=x-i*4,v=y+round(sin(phase+i*.8)*8),r=7-floor(i*.6);
      oval(c,shade,u,v,r+1);oval(c,p.deep,u,v,r);oval(c,p.ridge,u,v-r*.5,r-1,2);
      line(c,gold,u-1,v-r,u-4,v-r-4,2);rect(c,p.eye,u,v+r-1,3,1)
    }
    const v=y+round(s*5);
    for(let i=0;i<3;i++){
      const u=x-i*3,w=v-6+i*3;
      poly(c,p.mid,[u+6,w+5,u-16,w-11,u-7,w-1]);line(c,gold,u-16,w-11,u+4,w+2,2);
      line(c,white,u-16,w-11,u-10,w-7)
    }
    oval(c,pitch,x+3,v,11,9);oval(c,p.deep,x+5,v,9,7);
    line(c,shade,x+7,v-3,x+18,v-1,5);line(c,p.ridge,x+8,v-4,x+18,v-2,2);
    line(c,shade,x+5,v+3,x+17,v+round(a*5)+4,3);
    rect(c,white,x+14,v+2,2,3);
    line(c,p.eye,x+2,v-2,x+8,v-5,2);rect(c,ice,x+6,v-4,2,2);
    for(const j of [-1,1])line(c,gold,x+10,v+2,x-6,v+12+j*3)
  }
  // A hovering, veil-faced priestess. Mantle panels part as she raises
  // both hands, leaving a narrow gap for the cold core of the robe.
  function oracle(c,p,k,s,m,a){
    const y=-46+round(3*s-4*a),x=round(2*k+a*4);
    for(let i=-3;i<=3;i++){
      const u=x+i*5,v=-6-abs(i)*3+round(3*sin(s+i)+2*k);
      poly(c,shade,[x+i*3-5,y,x+i*3+5,y,u+4,v-8,u-3,v]);
      poly(c,i%2?p.deep:p.mid,[x+i*3-3,y,x+i*3+4,y,u+3,v-9,u-2,v-3]);
      line(c,i%2?p.ridge:p.rim,x+i*3,y+2,u,v-8);
      rect(c,p.eye,u-1,v-8,2,4)
    }
    for(const j of [-1,1]){
      const u=x+j*14,v=y+5,h=x+j*26,w=y+19-round(a*22+j*k*3);
      line(c,shade,u-4,v-3,h-4,w-3,8);line(c,p.ridge,u-3,v-2,h-3,w-2,6);
      line(c,p.eye,u-2,v-2,h-2,w-2,2);
      jewel(c,h,w,4,6,p);
      poly(c,pitch,[x,y,u+j*8,y-10,u+j*6,y+5,x,y+16]);
      poly(c,p.mid,[x,y,u+j*6,y-7,u+j*4,y+4,x,y+13]);
      line(c,p.eye,x,y+12,u+j*5,y+3);line(c,p.rim,u+j*4,y+2,u+j*6,y-6);
      for(let i=0;i<3;i++){
        const b=x+j*(13+i*3);
        jewel(c,b,y+4-i*3,2,4+i,p)
      }
    }
    oval(c,shade,x,y-7,13,16);oval(c,p.mid,x,y-8,11,14);
    poly(c,pitch,[x,y-18,x-9,y-9,x-5,y-1,x,y+3,x+6,y-1,x+9,y-9]);
    for(const j of [-1,1]){
      line(c,ice,x+2*j,y-6,x+6*j,y-8,2);
      const u=x+j*10;
      line(c,p.rim,x+j*2,y-18,u,y-8,2);
      line(c,p.ridge,u,y-8,u+j*4,y+15,3);line(c,ice,u,y-8,u+j*4,y+15);
      jewel(c,u+j*4,y+17,2,4,p)
    }
    jewel(c,x,y-15,3,5,p);jewel(c,x,y+12,5,9,p)
  }
  // Sol is a marching suit of gilded armour, with a split flame mantle.
  // The shoulders open, then drive forward when the king starts a rush.
  function king(c,p,k,s,m,a){
    const x=round(5*a+2*s),y=-39+round(5*a+(m?abs(k)*2:s));
    for(const j of [-1,1]){
      for(let i=0;i<4;i++){
        const u=x+j*(15+i*5),v=-2-i*3-round(5*sin(s*3+i)),w=u+round(3*k);
        poly(c,shade,[x+j*6,y-10,w+4,v,w-j*8,v-4,x+j*4,y+6]);
        poly(c,'#952436',[x+j*7,y-8,w+2,v-3,w-j*6,v-8,x+j*4,y+4]);
        line(c,p.ridge,x+j*12,y,w,v-6,2);line(c,gold,w,v-7,w-j*4,v-10)
      }
      const foot=round(j*(11+(m?5*k:0))),h=m?round(5*Math.max(0,s*j)):0;
      line(c,pitch,x+j*7-5,y,foot-5,-h-11,11);line(c,p.deep,x+j*7-3,y,foot-3,-h-11,7);
      rect(c,pitch,foot-5,-h-9,14,9);rect(c,bronze,foot-4,-h-8,11,6);
      rect(c,gold,foot-4,-h-8,11,2);rect(c,white,foot+5,-h-6,3);
      jewel(c,foot,-h-13,5,6,p)
    }
    oval(c,pitch,x,y,20,21);oval(c,p.deep,x,y-1,18,19);
    for(const j of [-1,1]){
      for(let i=0;i<3;i++){
        const u=x+j*(17-i*2),v=y-8+i*7;
        line(c,shade,x-2,v+3,u-2,v-4,5);line(c,bronze,x-1,v+4,u-1,v-3,3);line(c,gold,x,v+4,u,v-3)
      }
      const u=x+j*19,v=y-5,h=u+round(j*(7+s*2)+a*12),w=y+round(19+j*k*3-17*a);
      line(c,pitch,u-6,v-3,h-6,w-6,12);line(c,p.mid,u-4,v-2,h-4,w-5,8);
      line(c,bronze,u-3,v,h-3,w-5,3);line(c,gold,u-3,v,h-3,w-5);
      oval(c,shade,h,w,8,9);oval(c,bronze,h,w,7,8);
      for(let i=-1;i<=1;i++){
        rect(c,p.deep,h+i*4-1,w-2,3,8);rect(c,p.eye,h+i*4-1,w-2,3,2)
      }
      poly(c,pitch,[u-12,v,u-8,v-10,u+j*14,v-15,u+j*10,v+7,u,v+10]);
      oval(c,bronze,u,v,11,8);oval(c,gold,u,v-2,10,5);
      poly(c,'#bb6232',[u-6*j,v+3,u+12*j,v-12,u+8*j,v+2,u,v+7]);
      line(c,white,u-5*j,v+2,u+12*j,v-12,2);jewel(c,u,v,3,4,p)
    }
    jewel(c,x,y+8,7,10,p);
    const v=y-14;
    oval(c,shade,x,v,13,14);oval(c,bronze,x,v-1,11,12);
    poly(c,pitch,[x-10,v-4,x,v-1,x+10,v-4,x+7,v+4,x,v+10,x-7,v+4]);
    for(const j of [-1,1]){
      line(c,p.eye,x+j*2,v+2,x+j*7,v-1,2);rect(c,ice,x+j*5,v,2,2);
      line(c,gold,x+j*11,v-4,x+j*8,v+6,2);line(c,bronze,x+j*8,v+7,x,v+12,2)
    }
    rect(c,gold,x-1,v,3,9);
    for(let i=-2;i<=2;i++){
      const u=x+i*5,h=v-18+(i%2?5:0);
      poly(c,shade,[u-5,v-4,u+i*2,h-3,u+5,v-4]);
      poly(c,bronze,[u-4,v-5,u+i*2,h,u+4,v-5]);
      line(c,gold,u+i*2,h,u,v-6,2);speck(c,u+i*2,h,1,white)
    }
    line(c,white,x-10,v-6,x+10,v-6);jewel(c,x,v-6,3,5,p)
  }
  // The orchard's workers still carry crooked traces of their trades.
  // Feet, branches, aprons and tools all move on their own arcs.
  const rosewood={deep:'#421831',mid:'#793149',ridge:'#c73c57',rim:'#fd8e77',fire:'#fb365e',eye:'#fff396'};
  const grove={deep:'#182b31',mid:'#34534a',ridge:'#69975c',rim:'#badc6d',fire:'#f48637',eye:'#fff4a0'};
  const copper={deep:'#3f2937',mid:'#744137',ridge:'#b46d3a',rim:'#ffbb5a',fire:'#ff623b',eye:'#fff4aa'};
  const fountain={deep:'#1f2444',mid:'#225177',ridge:'#289aa7',rim:'#74edb9',fire:'#2feac3',eye:'#c8fff1'};
  const stained={deep:'#2d1a47',mid:'#5b326d',ridge:'#b25a8d',rim:'#ffe091',fire:'#df6aee',eye:'#ffeda7'};
  const moonstone={deep:'#271943',mid:'#493570',ridge:'#9c5eb9',rim:'#f69fc8',fire:'#e545e8',eye:'#b4fff4'};
  const graftDyes={gleaner:grove,porter:copper,miller:copper,lockkeeper:fountain,glasswright:stained,
    graftmother:rosewood,sluiceking:fountain,prismqueen:moonstone};

  function fruit(c,x,y,k){
    const l=x+round(k*2);
    line(c,shade,x,y,l,y-5,2);
    sprig(c,l,y-4,l+5,y-6,'#5ba04a','#d4ec65');
    oval(c,shade,x,y,5,4);oval(c,'#98263c',x,y,4,4);
    oval(c,'#ed4738',x-1,y-1,3,2);rect(c,'#ffb344',x-3,y-2,3,2);
    rect(c,white,x-2,y-2)
  }
  function boots(c,x,y,k,s,m,a){
    for(const d of [-1,1]){
      const foot=d*(5+round(m?6*k:2))+round(2*a);
      const lift=m?round(Math.max(0,d*s)*4):0;
      line(c,shade,x+d*3-2,y,foot-2,-lift-6,5);
      line(c,d<0?bark:twig,x+d*3-1,y,foot-1,-lift-6,3);
      rect(c,shade,foot-3,-lift-4,8,4);rect(c,bronze,foot-2,-lift-4,5,2);
      rect(c,ochre,foot,-lift-3,4,2);rect(c,gold,foot+3,-lift-3)
    }
  }
  function gleaner(c,p,k,s,m,a){
    const x=round(k+6*a),y=-22+round((m?2*abs(s):s)+4*a);
    boots(c,x,y+7,k,s,m,a);
    const u=x+round(12+a*8),v=y+round(13-10*a+2*k);
    // The transformed hand has taken root through the glove.
    line(c,pitch,x,y+5,u-2,v,5);line(c,p.mid,x,y+6,u-2,v+1,3);
    for(let i=-1;i<=1;i++){
      line(c,pitch,u-1,v+1,u+4,v+3*i-1,3);
      line(c,p.ridge,u-1,v+1,u+4,v+3*i);
      line(c,p.rim,u+4,v+3*i,u+6,v+3*i-2)
    }
    // Hem of a green smock.
    poly(c,shade,[x-6,y,x+4,y,x+10,y+14,x+3,y+12,x,y+16,x-12,y+13]);
    poly(c,p.mid,[x-5,y,x+3,y,x+8,y+12,x,y+12,x-10,y+11]);
    poly(c,p.ridge,[x+1,y+3,x+5,y+5,x+8,y+12,x+3,y+11]);
    line(c,bronze,x-6,y+9,x+6,y+8,2);rect(c,gold,x+1,y+8,3,2);
    // A worn fruit sack trails as the figure gathers speed.
    const h=x-9-round(k*2+a*4);
    oval(c,shade,h,y+7,7,8);oval(c,'#895037',h,y+7,6,7);
    line(c,'#dc9050',h-3,y+3,h-4,y+9,2);
    line(c,bronze,h-2,y+2,h+5,y+4);fruit(c,h-2,y+1,k);
    oval(c,shade,x+1,y-1,9,8);oval(c,pitch,x+3,y-1,7,7);
    line(c,'#af2940',x-5,y+3,x+7,y+5,3);line(c,'#ed4e40',x-3,y+5,x+6,y+6);
    for(const d of [-1,1]){
      rect(c,gold,x+3+d*3,y-3,2,5);rect(c,white,x+3+d*3,y-3,2,2)
    }
    // Broken, bent straw brim.
    const brim=y-4;
    stamp(c,x-15,brim-9,{n:shade,r:'#69374a',b:'#9b5335',d:'#da8434',e:'#f7b64a',w:'#ffe998'},[
      '          nnnnnn',
      '        nbeedebdn',
      '        ndedeeewedn',
      '       nbdeeeeeewdn',
      '      nddeedbedeeedn',
      '      nrrbbbrrrrrrrn',
      '    nbbrbbrrbbrbrrdddn',
      '  nbdeeweeeeeedeeeweeedn',
      'nbddddbbddddeeeddddeewedddn',
      'nrbbrbbbrrrrbbbrrrbbbbbddeddn',
      ' nnnnnn   nnnnnnnnnnnnnnnnnnnn'
    ]);
    sprig(c,x-6,brim-3,x-15,brim-10+s*2,p.mid,p.rim);blossom(c,x-8,brim-5,2)
  }
  function porter(c,p,k,s,m,a,phase){
    const x=round(4*a),y=-13+round((m?s*2:k)+a*2);
    for(let d of [-1,1]){
      for(let j=0;j<3;j++){
        const u=x+d*(8+j*3),h=y+round(k*d*2)+3,v=m?Math.min(0,round(3*sin(phase+j+d))):0;
        line(c,shade,x+4*d,y+3,u-1,h-3,3);line(c,shade,u-1,h-3,u+2*d-1,v-3,3);
        line(c,'#53873d',x+4*d,y+4,u,h-2);line(c,'#b4da5f',u,h-2,u+2*d,v-1);
        rect(c,gold,u+2*d,v-2,3)
      }
    }
    for(const d of [-1,1]){
      line(c,shade,x+10*d-1,y,x+d*4-1,y-12,3);line(c,gold,x+10*d,y,x+d*4,y-11);
      fruit(c,x+d*6,y-4,k)
    }
    line(c,bronze,x-4,y-11,x+4,y-11,2);fruit(c,x+1,y-7,k);
    stamp(c,x-12,y-2,{n:shade,b:'#784534',s:'#542e29',d:'#b97233',g:'#f1ac53',w:'#ffe3a4',p:pitch},[
      'nnnnnnnnnnnnnnnnnnnnnnnnn',
      'ngdwggdwggdwggdwggdwggdgn',
      'nbbdddbbbdddbbbdddbbbddbn',
      ' nsbbbnnnnnnnnnnnnnbbbsn',
      ' ndbbdnpppppppppppndbbdn',
      ' nbbddnpppppppppppnddbbn',
      '  ndddnpppppppppppndddn',
      '  nbdbnpppppppppppnbdbn',
      '  ndggdnpppppppppndggdn',
      '   nbbddnnnnnnnnnddbbn',
      '   nggdggdggdggdggdggn',
      '   nbbdbbdbbdbbdbbdbbn',
      '    nnnnnnnnnnnnnnnnn'
    ]);
    for(const d of [-1,1]){
      rect(c,'#fa5137',x+1+d*3,y+2,2,4);rect(c,p.eye,x+1+d*3,y+2,2,2)
    }
    sprig(c,x-11,y-1,x-19,y-4+k*4,'#28604d','#9ace67')
  }
  function miller(c,p,k,s,m,a,phase){
    const x=round(6*a+k),y=-25+round((m?2*abs(s):s)+4*a);
    boots(c,x,y+10,k,s,m,a);
    const u=x+10+round(a*7),v=y+10-round(a*5);
    // Broken pinwheel pumps the rustwater in place of its missing arm.
    oval(c,pitch,u,v,13);oval(c,p.ridge,u,v,11);oval(c,p.deep,u,v,9);
    for(let i=0;i<8;i++){
      const b=phase*.5+tau*i/8,w=cos(b),q=sin(b);
      line(c,bronze,u,v,u+w*11,v+q*11,2);
      const h=u+w*12,l=v+q*12;
      line(c,pitch,h-q*3-2,l+w*3-2,h+q*3-2,l-w*3-2,4);
      line(c,'#829297',h-q*3-1,l+w*3-1,h+q*3-1,l-w*3-1,2);
      rect(c,'#b9e5dd',h,l,2)
    }
    oval(c,shade,u,v,5);oval(c,p.rim,u,v,4);oval(c,p.mid,u,v,3);
    rect(c,white,u-1,v-1,2,2);
    poly(c,shade,[x-10,y,x+6,y,x+9,y+17,x-11,y+17]);
    poly(c,'#72403e',[x-9,y+1,x+4,y+1,x+7,y+16,x-9,y+15]);
    poly(c,'#b28a6e',[x-4,y+5,x+5,y+3,x+8,y+16,x+4,y+14,x+2,y+17,x-6,y+14]);
    line(c,'#ffe1ae',x-2,y+6,x-4,y+14,2);rect(c,twig,x-1,y+11,7,3);
    oval(c,shade,x-10,y+7,6,8);oval(c,p.mid,x-10,y+7,5,6);
    rect(c,bronze,x-13,y+9,7,3);rect(c,p.rim,x-12,y+10,4);
    const h=x+2;
    stamp(c,h-10,y-12,{n:pitch,b:p.deep,r:'#91383a',t:'#d37147',w:'#edd5a0',e:'#ffc54b',f:ice,a:'#927460'},[
      '      nnnnnnn',
      '    nnwrwwwwwnn',
      '   nawwwwwwwwwwn',
      '  nrwaawwwwaawwwn',
      '  nrrrawwwwwaawwn',
      ' nrrrttttttttttrrn',
      ' nrrrtrrrrrrrrrrrn',
      ' nbbnnnnnnnnnnnnn',
      '  nbnneefnnnfeenn',
      '  nbnneennnnneen',
      '  nbnwwbbbrrbwwn',
      '  nawwwwwbbwwwwwn',
      '   nawawwwwwwwaan',
      '    naawwawwaawn',
      '     nanwwnwann',
      '       nan nan'
    ]);
    line(c,'#815434',h-6,y-5,h-15,y-12,2);
    sprig(c,h-12,y-9,h-9,y-15+k*2,'#616e37','#cdd568')
  }
  function lockkeeper(c,p,k,s,m,a){
    const x=round(5*a),y=-28+round(3*s+a*4);
    // Water threads through the missing hem of the keeper's night coat.
    for(let j=-2;j<=2;j++){
      const u=x+j*4,v=-6-abs(j)*2+round(2*sin(j+s*2)),h=u+round(k*3)-4;
      poly(c,shade,[x+j*2-3,y,u+2,y+3,h+2,v-2,h-3,v]);
      line(c,p.mid,u,y,h,v-2,2);line(c,p.ridge,u+1,y,h+1,v-2);
      rect(c,p.eye,h,v-1,2,2)
    }
    oval(c,shade,x,y+4,10,11);oval(c,p.deep,x,y+6,9,8);
    for(let j of [-1,1]){
      const u=x+j*14,v=y+5-round(10*a-j*k*3);
      line(c,shade,x+j*6-3,y+2,u-3,v-3,7);line(c,p.mid,x+j*6-2,y+2,u-2,v-2,4);
      line(c,p.rim,x+j*6,y+2,u,v);rect(c,bronze,u-3,v-2,6,5);
      // Pendulous gate keys swing behind the hands.
      const h=u+round(k*3);
      line(c,'#618489',u,v+2,h,v+6);
      oval(c,shade,h,v+7,4);oval(c,gold,h,v+7,3);oval(c,p.deep,h,v+7,2);
      line(c,shade,h-1,v+10,h-1,v+16,3);
      line(c,bronze,h,v+10,h,v+15,2);rect(c,gold,h,v+13,4,2);
      rect(c,white,h,v+11)
    }
    const z=x+2;
    stamp(c,z-11,y-14,{n:pitch,d:p.deep,b:p.mid,t:p.ridge,c:p.rim,f:p.eye,r:'#9d6b47',w:'#fac573'},[
      '        nnnnnn',
      '      nnrwwwwrnn',
      '     nrrrnnnnrrrn',
      '    nrrrrnnnnwrrrn',
      '   nbbbttrwwrttbbbn',
      '  ndbbttttttttttbbdn',
      ' ndbbttccctttttcctbdn',
      ' ndbtccbbbtttbtbbctbn',
      ' nrrrrrrrwwwwrrrrrrrn',
      '  nwwwwwrrwwrrwwwwwn',
      '  nddddnnnnnnnnnnndn',
      '  ndbddnffcnnncffndn',
      '  ndbtdnffcnnncffndn',
      '  ndbtdnccnnnnnccndn',
      '   ndttdnnnnnnnnndn',
      '    ndtttttbbttbdn',
      '     nddctccctddn',
      '       nttcttbn',
      '        nctttn'
    ]);
    jewel(c,x+2,y+9,3,4,p)
  }
  function glasswright(c,p,k,s,m,a,phase){
    const x=round(5*a),y=-26+round(k*3+4*a);
    // A kiln halo fractured into floating leaded-glass panes.
    for(const d of [-1,1]){
      for(let i=0;i<3;i++){
        const b=phase+i*2,u=x+d*(15+round(3*cos(b)+4*a)),v=y-12+i*10+round(2*sin(b));
        const h=u+d*(5+2*i),f=v+(i-1)*8;
        poly(c,pitch,[u-d*4,v,h,f-3,h-d*3,f+7,u-d*6,v+10]);
        poly(c,i===1?'#57b2a8':'#a74983',[u-d*3,v,h-d,f,h-d*3,f+6,u-d*4,v+8]);
        line(c,gold,u-d*4,v,h,f-2);line(c,white,h,f-2,h-d*4,f+4)
      }
    }
    const v=y-15;
    oval(c,shade,x,v,7,6);oval(c,gold,x,v,5,5);oval(c,p.deep,x,v,3,4);
    poly(c,shade,[x,v-1,x+14,y-6,x+8,y+11,x,y+16,x-9,y+11,x-13,y-6]);
    poly(c,p.mid,[x,v+1,x+11,y-7,x+7,y+9,x,y+14,x-8,y+9,x-11,y-6]);
    for(let d of [-1,1]){
      poly(c,p.ridge,[x,v+3,x+10*d,y-6,x+6*d,y+7,x,y+11]);
      line(c,'#ce8746',x,v+2,x+d*12,y-6,2);
      line(c,gold,x+d*12,y-6,x+d*7,y+9);
      line(c,gold,x+d*7,y+9,x,y+13);
      rect(c,'#ffdeb2',x+d*7,y-5,2,4)
    }
    oval(c,pitch,x,y-1,8,6);
    for(const d of [-1,1]){
      line(c,p.rim,x+d*2,y,x+d*5,y-3,2);
      rect(c,ice,x+d*4,y-2,2);line(c,p.mid,x+d*5,y+3,x+d*4,y+9)
    }
    jewel(c,x,y-10,3,4,fountain);jewel(c,x,y+12,3,5,fountain)
  }
  function graftmother(c,p,k,s,m,a,phase){
    const x=round(2*k+5*a),y=-53+round(s*2-4*a);
    const stem='#29403d',leaf='#427152',bud='#9bc45d',silk='#f99086';
    // The outer petals unfurl as the hands open, then fold behind the veil.
    for(let i=-3;i<=3;i++){
      const d=i*.45,w=27+round(4*a+2*cos(phase+i)),
        u=x+round(w*sin(d)),v=y-round(w*cos(d));
      const f=round(7*cos(d)),g=round(7*sin(d));
      poly(c,shade,[x,y+6,u-f,v-g+7,u,v-2,u+f,v+g+7]);
      poly(c,p.mid,[x,y+3,u-f,v-g+9,u,v,u+f,v+g+9]);
      poly(c,p.ridge,[x,y+2,u-f,v-g+9,u,v,u+2,v+7]);
      line(c,silk,u-f,v-g+8,u,v);line(c,'#89213f',x,y,u,v+3);
      speck(c,u,v,1,white)
    }
    // Braided root train. The outer lengths sweep across the floor while
    // the middle stalk stays fixed under the torso.
    for(let i=-3;i<=3;i++){
      const u=x+i*3,v=y+20,h=round(10*i+5*sin(phase+i)),w=-5-abs(i)*2;
      const end=h+i*5;
      line(c,shade,u-3,v,h-3,w-8,7);line(c,shade,h-3,w-8,end-2,w-2,6);
      line(c,stem,u-2,v,h-2,w-7,5);line(c,stem,h-2,w-7,end-1,w-1,4);
      line(c,leaf,u,v,h,w-5,2);line(c,leaf,h,w-5,end,w,2);
      line(c,bud,h,w-6,end,w-1);
      line(c,gold,end,w-1,end+Math.sign(i)*3,w-5);
      if(abs(i)===2)blossom(c,end,w-3,2)
    }
    // Lantern fruit suspended from both wrists.
    for(const d of [-1,1]){
      const u=x+d*15,v=y+11,h=x+d*(28+round(k*3)),w=y+24-round(a*12+3*s*d);
      const hand=x+d*(38+round(3*s)),tip=y+13-round(a*15+k*4*d);
      for(const [width,col] of [[8,shade],[5,stem],[3,leaf],[1,bud]]){
        const shift=floor(width/2);
        line(c,col,u-shift,v-shift,h-shift,w-shift,width);
        line(c,col,h-shift,w-shift,hand-shift,tip-shift,width)
      }
      for(let j=-1;j<=1;j++){
        const q=hand+d*(4-j*4),r=tip-7+j*2-round(a*4);
        line(c,shade,hand-1,tip-1,q-1,r-1,3);
        line(c,leaf,hand,tip,q,r);line(c,bud,q,r,q-d,r-3)
      }
      sprig(c,h,w,h+d*9,w-10,leaf,bud);
      const r=hand+round(k*3),t=tip+16+round(s*2);
      line(c,bronze,hand,tip,r,t);jewel(c,r,t,4,7,p);
      for(let i=0;i<2;i++){
        const b=v+6+i*8+round(s*d*3),l=u+d*(5+3*i);
        line(c,stem,u,v,l,b,2);rect(c,bud,l,b,2,4)
      }
    }
    // A split robe of pointed calyx leaves and bruised red silk.
    poly(c,shade,[x-11,y+3,x+11,y+3,x+8,y+20,x+25,-13,x+10,-8,x,-2,x-12,-9,x-24,-12,x-8,y+20]);
    for(let i=-2;i<=2;i++){
      const u=x+i*4,v=y+13,h=x+i*10+round(k*i),w=-5-abs(i)*4;
      poly(c,p.deep,[u-7,v,u+7,v,h+4,w-8,h,w,h-5,w-7]);
      poly(c,i%2?stem:p.mid,[u-5,v,u+4,v,h+3,w-7,h,w-2,h-4,w-7]);
      line(c,i%2?leaf:p.ridge,u,v,h,w-4,2);
      line(c,i%2?bud:silk,h-4,w-7,h,w-2)
    }
    for(let d of [-1,1]){
      const u=x+d*15,v=y+8;
      oval(c,shade,u,v,9,8);oval(c,stem,u,v,8,7);
      sprig(c,u,v,u+d*13,v-12,leaf,bud);blossom(c,u,v-2,4);
      line(c,gold,u,v+5,x,y+25,2);line(c,white,u,v+4,x,y+24)
    }
    jewel(c,x,y+23,6,8,p);
    // A cracked porcelain funerary mask, with petals growing from its seam.
    const h=x+1;
    stamp(c,h-12,y-13,{n:pitch,d:'#493043',b:'#8d555a',r:'#e23954',t:'#dd9a78',w:'#f7ddb0',f:ice,g:gold},[
      '        nnnnnnnnn',
      '     nnnbbbrrbbbnnn',
      '    ndttwwwrttwwttbn',
      '   ndbwwffwrwffwwwwbn',
      '   nbwwffffdwwffffwwbn',
      '  ndtwwfffdwffffffwwtn',
      '  ndtwwwwfdwwwwwwwwttn',
      '  ndbnnntwdwwtnnnnwttn',
      '  ndbnnnnnwwwnnnnnntbn',
      '   ntnnrrnntnnrrrnntn',
      '   nbtnffrnnnrffnnwbn',
      '   nbtwnnntwtnnnnwtbn',
      '    nbtwrwwwwwwrwtbn',
      '    nbtwrwtwwtwrwtbn',
      '     nbtwwwwwwwwtbn',
      '     nbtwwtnnwtwtbn',
      '      nbtwrtttrwbn',
      '       nttwwwwttn',
      '        nbtwwtbn',
      '          nttn',
      '           nn'
    ]);
    for(const d of [-1,1]){
      const u=x+d*10,v=y-4;
      const h=x+d*(21+round(s*2)),w=y-19+round(k*d*3);
      line(c,shade,u-2,v-2,h-2,w-2,5);line(c,stem,u-1,v-1,h-1,w-1,3);line(c,bud,u,v,h,w);
      line(c,gold,h,w,h+d*3,w-7);line(c,bud,h,w,h+d*7,w+1);
      line(c,bronze,h,w,h+round(s*2),w+14);
      rect(c,white,h+round(s*2),w+12,2,3);
      blossom(c,u,y-10,2.5)
    }
    blossom(c,x,y-14,3.7);jewel(c,x,y-10,2,4,p)
  }
  function sluiceking(c,p,k,s,m,a,phase){
    // The king wears the locks of his flooded city. Each pauldron pivots
    // independently on a rusted axle and drips out through the greaves.
    const x=round((m?3:1)*k+5*a),y=-42+round(s*2-4*a);
    const brass='#e79e52',rim='#ffda83',iron='#23314b',tin='#465772',rust='#8e4d3b';
    function axle(u,v,r){
      oval(c,pitch,u,v,r+2);oval(c,rust,u,v,r+1);
      oval(c,brass,u,v-1,r);oval(c,iron,u,v,r-2);
      oval(c,p.mid,u,v,r-3);rect(c,p.eye,u-2,v-2,3,2);rect(c,p.fire,u,v+1,2);
      rect(c,rim,u-3,v-r-1,6)
    }
    for(const d of [-1,1]){
      const u=d*12+round(m?k*d*5:0),v=-5+round(m?Math.min(0,s*d*6):0);
      line(c,pitch,x+d*10-7,y+10,u-7,v-9,15);
      rect(c,pitch,u-8,v-7,19,12);rect(c,iron,u-7,v-7,16,9);
      rect(c,p.mid,u-6,v-5,11,6);rect(c,p.ridge,u-5,v-5,9);
      rect(c,rust,u-7,v-1,16,3);rect(c,brass,u-5,v-1,12);
      axle(u,v-10,5);
      // Worn channels on the outside of each leg.
      for(let j=0;j<4;j++){
        const h=u+d*(7+j*3),w=v-1-round(abs(k*3+j));
        line(c,p.mid,x+d*(14+j),y+10,h,w,2);
        line(c,p.ridge,x+d*(14+j),y+11,h,w);
        rect(c,p.eye,h,w,1,2)
      }
    }
    poly(c,pitch,[x-23,y-4,x+21,y-3,x+18,y+22,x,y+32,x-16,y+23]);
    for(let j=0;j<4;j++){
      const r=19-j*2,v=y+18-j*5;
      poly(c,iron,[x-r,v-4,x+r,v-4,x+r,v+4,x,v+10,x-r,v+4]);
      for(const d of [-1,1]){
        line(c,p.mid,x+d*r,v+1,x,v+7,3);
        line(c,p.ridge,x+d*r,v+2,x,v+8);
        line(c,brass,x+d*r,v+3,x+d*(r-4),v+5)
      }
    }
    for(const d of [-1,1]){
      const h=x+d*20,w=y+2+round(k*d*2);
      const u=x+d*(33+round(a*6)),v=y+23+round(s*d*4-a*(d>0?20:11));
      // Double cuffs and three articulated fingers on the gate pistons.
      line(c,pitch,h-6,w-6,u-6,v-6,13);
      line(c,p.mid,h-4,w-4,u-4,v-4,8);
      line(c,p.ridge,h,w,u,v,2);
      for(let j=-1;j<=1;j++){
        const q=u+4*j,z=v+9+round(k*j*2-a*2);
        line(c,shade,q-2,v+2,q-2,z,5);line(c,tin,q-1,v+3,q-1,z,3);
        rect(c,brass,q-1,z,3,2);rect(c,rim,q-1,z)
      }
      rect(c,pitch,u-9,v-10,19,16);rect(c,rust,u-7,v-9,15,14);
      rect(c,iron,u-6,v-7,13,10);
      rect(c,brass,u-8,v-8,17,2);rect(c,rim,u-7,v-8,12);
      rect(c,brass,u-7,v+3,15,2);axle(u,v-2,4);
      // Each cap is a slice of the waterwheel's old bronze housing.
      const f=h+d*14;
      poly(c,pitch,[h-d*12,w-6,h,w-15,f,w-13,f+d*3,w+2,h+d*7,w+10,h-d*9,w+7]);
      poly(c,iron,[h-d*10,w-5,h,w-13,f-d,w-11,f+d,w+2,h+d*7,w+8,h-d*8,w+5]);
      line(c,rust,h-d*7,w-7,h,w-12,3);
      line(c,brass,h,w-12,f-d*2,w-10,3);line(c,rim,h,w-12,f-d*2,w-10);
      line(c,p.ridge,h+d*9,w-7,h+d*11,w+2,2);
      line(c,brass,h+d*11,w+2,h+d*6,w+6,2);
      axle(h,w-1,7);
      for(let j=0;j<3;j++){
        const q=f-d*j*3,z=w+7+round(5*sin(phase+2*j));
        line(c,p.ridge,q,w+1,q-d,z);rect(c,p.eye,q-d,z+2,1,2)
      }
    }
    axle(x,y+8,10);
    for(let j=0;j<3;j++)rect(c,p.fire,x-4+4*j,y+4,2,9);
    // A narrow luminous grate beneath a corroded, three-pronged crown.
    const hx=x+2,hy=y-16;
    stamp(c,hx-12,hy-9,{n:pitch,d:iron,t:tin,b:rust,g:brass,l:rim,e:p.fire,f:p.eye},[
      '       nnnnnnnnnnn',
      '     nnbbbggggbbbnnn',
      '    nbbgllgggggggbbbn',
      '   nbbgttttttttttggbbn',
      '   nbggddttttttddgggbn',
      '  nbgllggggggggggglggbn',
      '  nbbgggggggggggggggbbn',
      '  nbdnnnnnnnnnnnnnnndbn',
      '  nbdennnffffneffffnebn',
      '  nbdteeeeffeneffeetdbn',
      '  nbddnnnnnnnnnnnnnddbn',
      '  nbttgggggggggggggttbn',
      '   nbddndntntntntnddbn',
      '   nbddneneffenefnddbn',
      '    nbbneneefeneenbbn',
      '     nbgngnggngnggbn',
      '      nbbgggggggbbn',
      '       nnnnbbbnnnn',
      '           nnn'
    ]);
    for(let j=-1;j<=1;j++){
      const u=hx+j*8,v=hy-6,w=hy-20+abs(j)*4;
      poly(c,shade,[u-5,v,u+j*3,w-3,u+5,v]);
      poly(c,rust,[u-4,v,u+j*3,w,u+4,v]);
      line(c,rim,u-3,v,u+j*3,w);line(c,brass,u+j*3,w,u,v);
      rect(c,p.eye,u+j*3-1,w-1,3,2)
    }
    jewel(c,hx,hy-6,3,5,p)
  }
  function prismqueen(c,p,k,s,m,a,phase){
    // Panels of a stained-glass dress separate as the queen rises.
    const x=round(3*k+3*a),y=-53+round(3*s-5*a),azure='#60d5e1',blue='#507dc5';
    for(let j=-3;j<=3;j++){
      const u=x+j*3,v=y+20,h=j*(9+round(3*a))+round(3*sin(phase+j));
      const z=round(-6-abs(j)*4+s*3-a*6);
      poly(c,shade,[u-4,v,u+4,v,h+6,z-10,h,z+1,h-6,z-10]);
      poly(c,p.mid,[u-3,v,u+3,v,h+5,z-10,h,z-1,h-5,z-10]);
      poly(c,j%2?blue:p.ridge,[u,v,h+4,z-10,h,z-2]);
      line(c,j%2?azure:p.rim,h-4,z-10,h,z-1);
      line(c,j%2?p.ridge:azure,u,v,h-4,z-10);
      rect(c,ice,h,z+2,1,2)
    }
    for(const d of [-1,1]){
      const u=x+d*13,v=y+9,h=x+d*(27+round(4*a)),w=y+21+round(2*k*d-a*11);
      const hand=x+d*(35+round(3*s)),tip=y+12+round(s*3-d*2-a*14);
      for(const [size,color] of [[7,pitch],[4,p.mid],[2,p.rim],[1,ice]]){
        const off=floor(size/2);
        line(c,color,u-off,v-off,h-off,w-off,size);line(c,color,h-off,w-off,hand-off,tip-off,size)
      }
      jewel(c,h,w,4,6,p);
      for(let j=-1;j<=1;j++){
        const z=tip-5+j*d,q=hand+j*3;
        line(c,pitch,hand-1,tip-1,q-1,z-1,3);
        line(c,p.eye,hand,tip,q,z);rect(c,ice,q,z-2,1,2)
      }
      jewel(c,hand,tip-18+round(2*k*d),5,9,p);
      const z=hand-d*6;
      line(c,gold,h,w+3,z,w+11);line(c,white,z,w+11,hand,tip+5)
    }
    poly(c,pitch,[x-14,y+3,x+15,y+3,x+9,y+21,x,y+32,x-11,y+20]);
    for(let j=-1;j<=1;j++){
      const u=x+j*5,v=y+12;
      poly(c,j?p.mid:p.deep,[u-6,v-6,u+6,v-6,u+4,v+9,x,v+17,u-4,v+9]);
      line(c,gold,x+j*9,v+5,x,v+15)
    }
    for(const d of [-1,1]){
      const u=x+d*12,v=y+9,h=x+d*(25+round(4*a)),w=y-6-round(a*6);
      poly(c,shade,[x,y+18,u-d*6,v-8,h,w-2,h-d*6,v+4,u,v+9]);
      poly(c,p.ridge,[x,y+17,u-d*5,v-6,h-d,w,h-d*7,v+4,u,v+8]);
      poly(c,p.rim,[u,v-4,h-d,w,u,v+4]);
      line(c,white,x,y+18,h,w);line(c,ice,u,v+6,h,w);
      jewel(c,u,v+1,4,6,p)
    }
    jewel(c,x,y+17,6,10,p);
    stamp(c,x-10,y-11,{n:pitch,d:p.deep,b:p.mid,t:p.ridge,r:p.rim,f:p.eye,w:ice,g:gold},[
      '        nnnnn',
      '     nnngggggnnn',
      '    nngwfffffwgnn',
      '   nbgffwrrrwffgbn',
      '   ngfwwtbbbtwwfgn',
      '  nrgwwtdddddtwwgrn',
      '  nttwrndnnndnrwttn',
      '  nbtgnnnnnnnnngtbn',
      '  ndrnfwwnnnwwfnrdn',
      '  ndrnnfffnfffnnrdn',
      '  nbrgnnnnnnnnngrtn',
      '   ntwgddnnnddgwrn',
      '   nrgwgdddddgwrgn',
      '    ntgwrtdtrwgtn',
      '     nrgwrtrwgrn',
      '      nrgwfwgrn',
      '       ntgfgtn',
      '        nrgrn',
      '         ngn',
      '          n'
    ]);
    // The diadem is a little rose window with a split central spire.
    for(let j=-2;j<=2;j++){
      const u=x+j*4,v=y-7,h=x+j*8,w=y-25+abs(j)*4;
      poly(c,shade,[u-4,v,h,w-2,u+4,v]);poly(c,p.ridge,[u-3,v,h,w,u+3,v]);
      line(c,gold,u-3,v,h,w);line(c,white,h,w,u,v);rect(c,p.eye,h-1,w-2,3,2)
    }
    jewel(c,x,y-16,4,8,p)
  }
  function sigils(c,x,y,species,t,glint){
    // Three bright stones distinguish the final gatekeeper of each region.
    const color=species==='lockkeeper'?'#89fddb':species==='bell'?'#78ffd1':species==='ram'?'#f498ff':'#ffe083';
    for(let i=0;i<3;i++){
      const j=i-1,a=t*2+j*tau/3,d=16+3*glint;
      const u=x+round(cos(a)*d),v=y+round(sin(a)*4);
      line(c,shade,u,v-3,u,v+2,2);rect(c,shade,u-1,v-1,4,3);
      rect(c,color,u,v-2,2,4);rect(c,white,u,v-1,2);
      glow(c,u,v,8,color,.48+glint*.4)
    }
  }
  // Cap resident poses rather than retaining every attack frame from
  // all fifteen floors. When crossing biomes the old cast ages out.
  const frames=new Map();
  const painters={gleaner,porter,miller,lockkeeper,glasswright,graftmother,sluiceking,prismqueen,sprig:moss,cap,bloom,fox,moth,bell,elder:treant,owl,crab:shell,ray,book,ram,
    oracle,jackal,scarab:shell,sun,gear:gearEye,drake,imp,serpent,king,moss,wolf,wisp,boss:treant};
  const sizes={moss:[64,42,10],wisp:[84,62,25],wolf:[84,56,21],boss:[116,99,45]};
  function pose(species,kind,tier,p,index,moving,attack){
    const key=species+':'+tier+':'+index+':'+moving+':'+attack;
    let cached=frames.get(key);if(cached)return cached;
    const [w,base]=sizes[kind],h=species==='prismqueen'?112:base,z=sheet(w,h);
    const phase=index*tau/12;
    z.translate(w/2,h-3);
    painters[species](z,p,cos(phase),sin(phase),moving,attack/3,phase,tier,species);
    cached={art:z.canvas,x:-w/2,y:3-h};
    if(frames.size>=224)frames.delete(frames.keys().next().value);
    frames.set(key,cached);
    return cached
  }
  const stampPose=(c,art,x,y)=>c.drawImage(art,x,y);
  window.drawCreature=function(c,x,y,t,e,opacity=1,rim=null,stamp){
    stamp=stamp||stampPose;
    const kind=e.kind in sizes?e.kind:'wisp',tier=clamp(round(e.tier||1),1,3),moving=!!e.moving;
    const species=painters[e.species]?e.species:kind;
    const p=graftDyes[species]||(tier===2&&species!=='book'&&species!=='ram'?frost:colors(kind,tier)),id=(e.id||0)*1.73;
    const speed=kind==='wisp'?4:moving?(kind==='boss'?5:kind==='moss'?8:12):2.6;
    const phase=(e.phase??t*speed)+id,index=((floor(phase*12/tau)%12)+12)%12;
    const a=round(clamp(e.attack||0)*3),s=pose(species,kind,tier,p,index,moving,a);
    let [, ,height]=sizes[kind];
    c.save();c.translate(round(x),round(y));
    if(e.facing<0)c.scale(-1,1);
    const boss=kind==='boss',ghost=kind==='wisp',canine=kind==='wolf';
    const color=species==='fox'?'#ed5cca':species==='moth'?'#ffb137':p.fire;
    c.globalAlpha=opacity;
    if(!e.gone)oval(c,'#140c2396',0,-1,boss?25:canine?17:10,boss?4:2);
    glow(c,0,-height*.8,boss?65:26,color,(boss?.36:.19)+.05*sin(t*3+id));
    if(ghost||boss){
      for(let j=0;j<(boss?13:5);j++){
        let k=(t*.58+j*.371+id)%1;
        c.globalAlpha=opacity*sin(k*PI)*.86;
        rect(c,p.eye,sin(j*37+id)*(boss?34:14)+sin(k*4+j)*4-(boss?0:8),-k*(boss?60:27)-(boss?5:14),1,2)
      }
      c.globalAlpha=opacity
    }
    // Keep a one-pixel luminous contour on the actual frame silhouette.
    // Cache it with the pose so multiple casters can share the same masks.
    if(rim&&opacity>0){
      const color=rim.color;
      if(!s[color]){
        const z=sheet(s.art.width+2,s.art.height+2);
        z.drawImage(s.art,0,1);z.drawImage(s.art,2,1);
        z.drawImage(s.art,1,0);z.drawImage(s.art,1,2);
        z.globalCompositeOperation='source-in';
        rect(z,color,0,0,z.canvas.width,z.canvas.height);
        s[color]=z.canvas
      }
      c.globalAlpha=opacity*(.5+.5*rim.power);
      stamp(c,s[color],s.x-1,s.y-1);c.globalAlpha=opacity
    }
    stamp(c,s.art,s.x,s.y);
    if(e.elite&&!e.gone)sigils(c,0,canine?-39:-46,species,t,a/3);
    if(e.flash>0&&!globalThis.gameAccess?.soft){
      if(!s.flash){
        let z=sheet(s.art.width,s.art.height);z.drawImage(s.art,0,0);
        z.globalCompositeOperation='source-in';rect(z,'#fff8d6',0,0,s.art.width,s.art.height);s.flash=z.canvas
      }
      c.globalAlpha=opacity*clamp(e.flash/.14)**2*.9;stamp(c,s.flash,s.x,s.y);c.globalAlpha=opacity
    }
    if(boss){
      if(e.hp>0&&e.hp<=e.max/2){
        const intensity=.36+.17*sin(t*6);
        glow(c,0,-height,46,p.fire,intensity);
        for(let j=0;j<12;j++){
          const u=sin(7*j+t*.8)*(28+j%5*2),v=-(t*46+j*19)%62;
          rect(c,p.eye,u,v,1,2+j%3)
        }
      }
      if(species==='graftmother'){
        // The broken mask and the two lantern fruits catch the light as
        // their roots pull taut. Use the pose's snapped attachment points.
        const u=cos(index*tau/12),v=sin(index*tau/12),force=a/3;
        const x=round(2*u+5*force),y=-53+round(v*2-4*force);
        glow(c,x,y+23,15,p.fire,.42+.13*v);
        for(const d of [-1,1]){
          const h=x+d*(38+round(3*v))+round(u*3);
          const w=y+29-round(force*15+u*4*d)+round(v*2);
          glow(c,h,w,10+12*force,p.fire,.4+force*.52);
          if(e.cast){
            const progress=clamp(1-e.cast.left/e.cast.time);
            const q=1-progress;
            for(let i=0;i<3;i++){
              const angle=t*3+i*tau/3;
              rect(c,p.rim,h+cos(angle)*(6+11*q),w+sin(angle)*(4+8*q),2,2)
            }
          }
        }
      }else{
        glow(c,1,-height-2*(tier-1)+a,18,p.fire,.45+.07*sin(phase));
        glow(c,0,-height+13,13,p.fire,.62+.16*cos(phase))
      }
    }else if(e.orchard){
      glow(c,2+a*2,-height+sin(phase)*2,12,color,.34)
    }else if(ghost||canine)glow(c,canine?14:2,-height+sin(phase)*2,12,color,.5);
    c.restore()
  };
})();
