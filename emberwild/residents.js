'use strict';
// The street company. Origins are at the soles. Dress and props use the
// same shoulder and wrist points as the stride, even on the smaller actors.
window.residents=(()=>{
  const still=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  const ink='#1b142b',shade='#36223c',boot='#663344',leather='#ad5135',brass='#e88d44',
    gold='#ffd377',ivory='#fff4c7',linen='#d9b596',iron='#577186',steel='#a0ced2',
    silk='#d3fff0',rose='#e94952',ruby='#902546',sea='#167576',leaf='#85d354';
  // Shadow, cloth, light, collar, hair, hair light, face, face shadow.
  const dyes={
    gardener:['#184447','#267a5c','#7db851',gold,'#66253d','#cf4a29','#edac63','#bc6146'],
    child:['#8f2839','#e44b31','#ff9c44',ivory,'#562638','#963134','#ffca83','#ea7d52'],
    friend:['#25487b','#348ec1','#73dbdc',gold,'#38213e','#784160','#d28353','#8d3d30'],
    dancer:['#25525a','#32a581','#bde39c',gold,'#813536','#f88434','#ffbe79','#c66744'],
    merchant:['#5c2746','#ae374d','#f96d4d',gold,'#461b31','#8c3940','#c8754c','#843b38'],
    elder:['#383261','#6361a0','#a38cc9',gold,'#84768b','#ddccc1','#e8a064','#aa5144'],
    musician:['#5e2155','#b33e75','#fb79a0',gold,'#432134','#864137','#ffc58b','#cf6950'],
    carpenter:['#7c362d','#c4612c','#ffb445',steel,'#442439','#733344','#cf7b4c','#914332'],
    patient:['#303459','#536092','#81a5c2',linen,'#562738','#af4a30','#ecac69','#bb5f4a'],
    nurse:['#16515e','#18908c','#7bd2be',ivory,'#38233c','#604150','#d68658','#904333']
  };
  // A ribbon, a reed fan, a crest of three plumes, a sun pin, a ferryman's
  // hood and a pair of tuning pipes travel with the people of the six shores.
  const shores=[
    ['#5f2338','#a73c37','#ef6640','#ffcd7e'],['#13364b','#21717c','#45b9ac','#9dfddb'],
    ['#662745','#ba4456','#fa7183','#ffcdab'],['#6e372f','#bc6734','#f3a646','#ffe999'],
    ['#182e61','#315992','#5598be','#a1edff'],['#452352','#833b83','#d266ad','#ffc5e6']
  ].map((d,i)=>d.concat([shade,boot,i%2?'#d3835b':'#ffbf81',i%2?'#934138':'#c9654d']));
  function stroke(c,x,y,u,v,m,h){
    line(c,ink,x-2,y-2,u-2,v-2,5);
    line(c,m,x-1,y-1,u-1,v-1,3);
    if(h)line(c,h,x-1,y-1,u-1,v-1)
  }
  function grip(c,x,y,d){
    rect(c,ink,x-2,y-2,5,5);rect(c,d[7],x-1,y-1,3,3);rect(c,d[6],x-1,y-1,3,2)
  }
  function head(c,role,d,site,small,blink,t){
    const [lo,mid,hi,trim,hair,shine,skin,shadow]=d,r=small?4:5;
    // Three-quarter profile, a lit cheek and a single pixel of reflected
    // light at the hairline. The eyes stay visible under the different hats.
    oval(c,ink,0,0,r,r);
    oval(c,hair,0,0,r-1,r-1);rect(c,shine,-r+1,-2,3,2);
    rect(c,shadow,-2,-2,r+2,r+1);
    rect(c,skin,0,-2,r,r);rect(c,skin,1,r-2,r-2);
    rect(c,shadow,-3,1,2);rect(c,skin,-3,0);
    rect(c,ink,0,0,1,blink?1:2);rect(c,ink,r-2,0,1,blink?1:2);
    if(blink){rect(c,ink,1,0);rect(c,ink,r-1,0)}
    rect(c,ivory,r-1,1);
    rect(c,hair,-3,-3,3,2);rect(c,hair,-2,-1);
    switch(role){
      case 'gardener':
        rect(c,ink,-5,-7,10,5);rect(c,brass,-4,-6,8,4);rect(c,gold,-2,-6,5,2);
        rect(c,sea,-5,-4,10,2);rect(c,leaf,-1,-4,4);
        rect(c,ink,-9,-3,18,3);rect(c,brass,-8,-2,16);rect(c,gold,0,-2,8);
        speck(c,-5,-4,2,rose);speck(c,-5,-4,1,gold);rect(c,ivory,-5,-4);
        break;
      case 'child':
        oval(c,ink,-2,-4,4,3);oval(c,mid,-2,-4,3,2);
        rect(c,hi,-3,-6,3);rect(c,mid,-2,-5,5,3);
        rect(c,ink,-5,-3,10,2);rect(c,trim,-4,-3,8);
        rect(c,gold,-6,-5,2,2);
        break;
      case 'friend':
        for(const [x,y] of [[-4,-2],[-2,-4],[1,-4],[3,-3]]){
          oval(c,ink,x,y,2);rect(c,shine,x-1,y-1,3,2)
        }
        rect(c,hi,-5,-2,10);rect(c,trim,-4,-2,3);
        rect(c,mid,-5,0,2,3);rect(c,gold,-5,2,2);
        break;
      case 'dancer':
        oval(c,ink,-4,-4,3);oval(c,hair,-4,-4,2);
        rect(c,shine,-5,-6,3,2);rect(c,shine,-1,-4,4,2);
        rect(c,trim,-3,-4,2,3);rect(c,ivory,-4,-4,2);
        rect(c,hi,-5,-2,2,2);rect(c,trim,-4,1);
        break;
      case 'merchant':
        oval(c,ink,-1,-5,6,3);oval(c,lo,-1,-5,5,2);
        rect(c,mid,-3,-7,5,2);rect(c,hi,-2,-7,3);rect(c,trim,-5,-4,10);
        rect(c,ivory,1,-5,2,2);rect(c,hair,-1,2,6,2);rect(c,shine,1,2,2);
        rect(c,gold,-4,2,2,2);rect(c,ivory,-3,2);
        break;
      case 'elder':
        oval(c,ink,-3,-4,3,3);oval(c,shine,-3,-4,2);
        rect(c,ivory,-4,-6,3);rect(c,shine,-5,-3,3,3);rect(c,ivory,-5,-2);
        rect(c,shine,-1,-2,6);rect(c,gold,-2,0,7);rect(c,ink,0,0);rect(c,ink,3,0);
        rect(c,shine,-2,2,7,3);rect(c,hair,-2,3,2,2);rect(c,ivory,0,2,4);
        rect(c,shine,0,5,4,2);rect(c,ivory,2,4,2,2);rect(c,hair,1,3,2);
        break;
      case 'musician':
        oval(c,ink,-2,-5,6,3);oval(c,mid,-2,-5,5,2);
        rect(c,hi,-5,-7,5);rect(c,trim,-4,-4,9);rect(c,ivory,-4,-4,2);
        line(c,ink,-5,-4,-9,-10,2);line(c,leaf,-4,-4,-8,-10);
        rect(c,trim,-9,-10,3);rect(c,ivory,-9,-11,2);rect(c,hi,-8,-9,2);
        rect(c,trim,-3,2,1,3);
        break;
      case 'carpenter':
        rect(c,hair,-4,-4,8,3);rect(c,shine,-1,-5,3,2);
        rect(c,ruby,-5,-3,11,2);rect(c,rose,-4,-3,9);rect(c,ivory,1,-3,2);
        line(c,rose,-5,-3,-8,round(sin(t*3)),2);
        rect(c,hair,-2,2,2,2);rect(c,hair,-1,4,5);break;
      case 'nurse':
        rect(c,ink,-6,-6,11,5);rect(c,linen,-5,-5,9,3);
        rect(c,ivory,-4,-6,9,4);rect(c,rose,0,-5,3);rect(c,rose,1,-6,1,3);
        rect(c,ivory,-5,-1,2,2);rect(c,linen,-6,1,2,3);break;
      case 'patient':
        rect(c,linen,-5,-3,10,2);rect(c,ivory,-1,-3,6,2);
        rect(c,linen,-5,-1,2,3);rect(c,boot,-4,-2,2);rect(c,shadow,2,2);
        break;
      default:
        oval(c,ink,-1,-4,6,4);oval(c,lo,-1,-4,5,3);
        rect(c,mid,-5,-5,9,3);rect(c,hi,-4,-6,6);
        rect(c,trim,-4,-3,9);rect(c,hi,-5,-3,2,6);
        switch(site){
          case 1:
            line(c,ruby,-4,-4,-9,-1,2);line(c,rose,-4,-4,-8,0);
            rect(c,trim,-5,-4,2,2);break;
          case 2:
            for(let j=0;j<4;j++)line(c,j%2?trim:hi,-4,-4,j*3-9,-8-j%2*2);
            break;
          case 3:
            for(let j=0;j<3;j++){rect(c,hi,-4+j*3,-9-j%2,2,3);rect(c,trim,-4+j*3,-9-j%2,2)}
            break;
          case 4:speck(c,1,-6,3,hi);speck(c,1,-6,2,trim);rect(c,ivory,1,-6);break;
          case 5:rect(c,hi,-7,-4,15,2);rect(c,trim,-7,-4,15);rect(c,lo,-6,0,3,6);break;
          case 6:rect(c,trim,-5,-8,2,5);rect(c,trim,-2,-10,2,7);rect(c,ivory,-1,-10,1,5)
        }
    }
  }
  // Shoulder-local tools. The near wrist crosses the instrument and the
  // far hand frets the neck, leaving enough space to see a bowed head.
  function lute(c,d,t,play){
    const strum=play?round(2*sin(t*tau*1.25)):0;
    stroke(c,3,4,10,-1,boot,brass);
    rect(c,ink,9,-4,5,5);rect(c,brass,10,-3,3,3);rect(c,ivory,10,-4,2);
    oval(c,ink,2,4,6,5);oval(c,leather,2,4,5,4);oval(c,gold,3,3,4,3);
    oval(c,brass,3,4,3,2);oval(c,ink,4,3,1,2);
    line(c,ivory,0,6,11,-2);rect(c,boot,-1,4,2,3);grip(c,8,2,d);
    stroke(c,-4,1,0,4+strum,d[1],d[2]);grip(c,1,4+strum,d)
  }
  function can(c,t,y){
    const tip=y-2+round(sin(3*t));
    stroke(c,9,y+2,16,tip,iron,steel);
    rect(c,ink,4,y-2,9,10);rect(c,steel,5,y-1,7,8);
    rect(c,iron,5,y,7,6);rect(c,sea,6,y,5,5);rect(c,silk,10,y,1,4);
    rect(c,steel,16,tip-1,2,4);rect(c,ivory,16,tip-1,2);
    rect(c,ink,4,y-5,7,4);rect(c,steel,5,y-4,5,2);
    for(let j=0;j<4;j++){
      const f=(t*1.75+j*.25)%1;
      rect(c,j%2?silk:'#72cbff',17+round(f*4),tip+1+round(9*f*f),1,2)
    }
  }
  function bowl(c,d,t,y,full){
    oval(c,ink,6,y+1,5,3);oval(c,boot,6,y+1,4,2);
    rect(c,iron,2,y,9,2);rect(c,steel,2,y,9);rect(c,ivory,8,y,2);
    if(full){
      rect(c,gold,3,y-1,7);rect(c,leaf,4,y-2,2);
      const lift=round(4*(.5+.5*sin(3*t)));
      line(c,ink,3,y+1-lift,7,y-lift,2);rect(c,gold,5,y-lift,3);
      grip(c,2,y+1-lift,d);
      for(let j=0;j<2;j++){
        const u=(t*.85+j*.5)%1;
        rect(c,'#fff5d1a0',9+round(sin(8*u))+(j?2:0),y-3-6*u,1,2)
      }
    }else grip(c,2,y+1,d)
  }
  function draw(c,actor,time){
    const {role,dir,action:a}=actor,site=clamp(floor(actor.site||1),1,6),d=dyes[role]||shores[site-1];
    const [lo,mid,hi,trim]=d,small=role==='child'||role==='friend'||role==='dancer',
      crouch=a==='shelter',sit=crouch||a==='rest',dance=a==='dance',chase=small&&a==='play',
      walk=chase||a==='walk',busy=a==='mend'||a==='tend',
      t=still?.matches ? .4 : (Number.isFinite(time)?time:0)+(Number.isFinite(actor.phase)?actor.phase:0);
    const step=t*(chase?12:dance?8:7),stride=walk||dance?sin(step):0,
      hop=dance||chase?round(3*Math.max(0,-cos(step*2))):0,
      sway=round((walk?1-abs(stride):.55*sin(2.4*t)))+hop,
      bend=busy?1+round(sin(4*t)):0,
      x=crouch?2:walk?1:dance?round(stride*2):busy?2:0,
      y=(small?-10:-15)+(sit?(small?3:6):0)+bend-sway,
      arm=small?3:5;
    c.save();if(dir===-1)c.scale(-1,1);
    oval(c,'#130d2588',1,0,small?6:sit?11:8,1);
    // The planted foot stays at the sole line during the passing pose.
    for(let i=-1;i<2;i+=2){
      const shoe=sit?(i===1?8:4):walk||dance?round(i*stride*(small?4:5)):i*(small?2:3);
      const up=(walk||dance?round(Math.max(0,cos(step)*i)*(small?2:3)):0)+hop;
      const sole=-up-2,knee=sit?shoe-1:round(shoe*.5)+1;
      const ky=sit?-5:round((y+arm+sole)/2)-1;
      stroke(c,i,y+arm,knee,ky,shade);
      stroke(c,knee,ky,shoe,sole,i===-1?boot:leather);
      rect(c,ink,shoe-2,sole,5,3);rect(c,boot,shoe-1,sole,3,2);rect(c,brass,shoe+1,sole,1)
    }
    c.translate(x,y);
    if(role==='refugee'||role==='visitor'){
      // A packed bedroll or a satchel of sealed letters.
      const h=role==='refugee'?12:8;
      rect(c,ink,-10,-2,9,h);rect(c,boot,-9,-1,7,h-2);
      rect(c,leather,-9,-1,6,3);rect(c,brass,-8,1,2,h-4);
      rect(c,trim,-8,2,2,2);rect(c,ivory,-8,2);
      if(role==='refugee'){
        oval(c,ink,-7,-2,4,3);oval(c,linen,-7,-2,3,2);
        rect(c,leather,-8,-4,2,5);rect(c,ivory,-6,-4,2)
      }
    }
    if(role==='musician'||small){
      const end=-arm-5-(walk?2:0),tail=(walk?1:4)+round(sin(5*t));
      line(c,lo,-2,0,end,tail,3);line(c,trim,-2,0,end,tail);rect(c,hi,end+1,tail+2,2)
    }
    const backX=arm+1+round(stride*3),backY=arm-(dance?5:0);
    if(!sit){
      stroke(c,arm-2,0,backX,backY,lo,mid);
      grip(c,backX,backY,d)
    }
    const hem=small?5:sit?6:role==='elder'||role==='nurse'?11:9,w=small?3:4;
    rect(c,ink,-w-1,-2,2*w+3,hem+2);rect(c,lo,-w,-1,2*w+1,hem);
    rect(c,mid,-w+2,-1,2*w-2,hem-1);rect(c,hi,2,0,1,hem-2);
    rect(c,trim,-w+1,hem-2,w*2-1);rect(c,boot,-w,arm-1,w*2+1,2);
    rect(c,gold,0,arm-1,2,2);rect(c,ivory,1,arm-1);
    if(role==='merchant'||role==='nurse'){
      rect(c,linen,0,0,4,hem-1);rect(c,ivory,1,1,3,hem-3);
      rect(c,trim,0,arm,4);rect(c,lo,2,arm+1)
    }
    if(role==='carpenter'){
      line(c,boot,-3,-1,3,6,2);rect(c,steel,-4,5,3,3);rect(c,ivory,-4,5,3)
    }
    if(role==='patient'){
      line(c,linen,-3,-2,4,5,2);rect(c,ivory,-3,3,7,3);rect(c,linen,-1,5,5)
    }
    rect(c,trim,-w,-2,w*2+1,2);rect(c,ivory,0,-2,3);
    c.save();c.translate(crouch?2:busy?1:0,(small?-5:-7)+(crouch?2:a==='eat'?1:0));
    head(c,role,d,site,small,crouch||a==='rest'||t%3.75<.12,t);
    c.restore();
    const wrist=(u,v)=>{
      stroke(c,-arm+2,0,u,v,mid,hi);grip(c,u,v,d)
    };
    if(crouch){
      wrist(-arm+1,-3);grip(c,arm+2,-1,d)
    }else if(a==='wave'||dance){
      const salute=round(2*sin(t*9));
      stroke(c,-arm+1,0,-arm-2,0,mid,hi);
      stroke(c,-arm-2,0,-arm-3+salute,-arm-1,mid,hi);grip(c,-arm-3+salute,-arm-1,d)
    }else if(a==='eat'||a==='wait'){
      stroke(c,-arm+2,0,2,arm,mid,hi);bowl(c,d,t,arm-1,a==='eat')
    }else if(a==='tend'&&role==='nurse'){
      const h=arm-1+round(sin(t*4));
      rect(c,ink,4,h-3,8,6);rect(c,ivory,5,h-2,6,4);
      rect(c,linen,6,h+1,5);rect(c,ivory,10,h+1,2,5-h+arm);
      rect(c,rose,8,h-2,1,3);rect(c,rose,7,h-1,3);
      wrist(3,h)
    }else if(a==='tend'){
      const pour=arm-1+round(sin(3*t));can(c,t,pour);wrist(4,pour-2)
    }else if(a==='sell'){
      const h=1+round(sin(t*4));
      oval(c,ink,6,h+1,6,4);oval(c,brass,6,h,5,3);rect(c,gold,3,h-2,7,2);
      for(let j=0;j<3;j++)line(c,ivory,4+j*2,h-2,5+j*2,h);
      wrist(3,h+3)
    }else if(a==='mend'){
      const strike=clamp(1.1+1.35*sin(t*4)),u=7+round(7*strike),v=-5+round(11*strike);
      stroke(c,3,4,u,v,leather,brass);
      rect(c,ink,u-3,v-3,7,7);rect(c,iron,u-2,v-2,5,5);rect(c,steel,u-2,v-2,5,2);
      rect(c,ivory,u,v-2,3);wrist(4,4);
      if(strike===1&&cos(t*4)>.88)speck(c,u+4,v+2,1,gold)
    }else if(a==='carry'){
      // At the landing the traveler waits with a valise in one hand.
      const lift=round(.6*sin(t*2));
      rect(c,ink,-10,4+lift,10,8);rect(c,leather,-9,5+lift,8,6);
      rect(c,boot,-8,6+lift,6,5);rect(c,brass,-6,5+lift,2,6);
      rect(c,trim,-6,7+lift,2,2);wrist(-5,3+lift)
    }else if(role==='musician'&&!sit){
      lute(c,d,t,a==='play')
    }else if(role==='elder'&&!sit){
      const u=8+round(stride*2);
      stroke(c,u,1,u+1,-y-2,leather,brass);
      oval(c,ink,u,0,2);rect(c,gold,u-1,-1,3,2);rect(c,ivory,u,-1);
      wrist(-arm,arm);grip(c,u,2,d)
    }else if(sit){
      wrist(1,4)
    }else{
      if(chase){
        const h=round(sin(t*12)),v=round(cos(t*12)),reach=9;
        stroke(c,2,1,reach,0,lo,mid);
        line(c,boot,reach,1,reach,-6);
        for(const i of [-1,1]){
          line(c,rose,reach,-6,reach+i*3*h,-6+i*3*v,2);
          line(c,ivory,reach,-6,reach-i*3*v,-6+i*3*h,2)
        }
        rect(c,gold,reach,-6,2,2);grip(c,reach,0,d)
      }
      wrist(-arm-round(stride*3),arm-round(abs(stride)*2))
    }
    c.restore()
  }
  return {draw}
})();
