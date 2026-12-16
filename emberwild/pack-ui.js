'use strict';
// Loose cargo, the chart and the rucksack share a 16-pixel set of sprites.
function packIcon(z,item){
  if(item.k>=0&&item.i>=0){
    if(item.k===0)arms.mini(z,item.i);
    else z.drawImage(regalia.icon(treasury.kinds[item.k],item.i),0,0);
    return
  }
  const dark='#211427',clay='#a05337',gold='#f6a545',shine='#ffed9d',white='#fff9cf',
    jade='#3aad9b',mint='#a5ffdd',blue='#3878ae',ice='#8be5ff',red='#eb4851';
  const box=(c,...p)=>rect(z,c,...p),gem=(c,...p)=>poly(z,c,p);
  function coin(x,y){
    oval(z,dark,x,y,4,5);oval(z,clay,x,y,3,4);
    oval(z,gold,x,y-1,3,3);line(z,shine,x-2,y-3,x,y-4);
    box(clay,x-1,y-2,2,4);box(shine,x,y-2,1,3)
  }
  switch(item.kind==='good'?item.key:item.kind){
    case 'brand':
      // A furnace mark cast in red iron.
      gem(dark,0,3,9,3,10,1,15,2,15,8,12,10,9,9,5,13,6,15,0,15,1,11,5,7,3,7);
      gem('#b63433',1,4,10,4,11,2,14,3,14,7,12,9,6,6,3,6);
      box(clay,1,12,4,2);line(z,gold,2,12,8,6,2);
      box(shine,2,4,8);box(gold,11,3,2,5);box(white,11,3,3);
      box(white,5,9,2);box(white,2,12);speck(z,6,2,1,shine);break;
    case 'seal':
      gem(dark,4,6,12,6,15,16,11,14,9,16,7,12,5,16,4,14,0,16);
      gem(blue,5,8,11,8,14,15,11,13,10,15,8,10,5,15,4,13,2,14);
      oval(z,dark,8,6,6);oval(z,gold,8,6,5);oval(z,shine,8,5,5,4);
      oval(z,'#3c527f',8,6,4);oval(z,blue,8,6,3);
      gem(mint,5,7,8,2,8,6,11,5,9,9,9,7,6,9);box(white,7,5,2,2);
      box(shine,8,11);box(ice,3,12);break;
    case 'lens':
      for(let i=0;i<8;i++){
        const u=cos(i*PI/4),v=sin(i*PI/4);
        line(z,dark,7+u*3,7+v*3,7+u*7,7+v*7,2);
        line(z,gold,7+u*4,7+v*4,7+u*7,7+v*7)
      }
      oval(z,dark,7,7,6);oval(z,gold,7,7,5);oval(z,shine,7,6,5,4);
      oval(z,'#7e385f',7,7,4);oval(z,'#f06b45',7,7,3);
      speck(z,7,7,3,shine);box(white,6,6,3,3);break;
    case 'gear':
      for(let i=0;i<8;i++){
        const x=6+6*cos(i*PI/4),y=6+6*sin(i*PI/4);
        box(dark,x,y,4,4);box(gold,x+1,y+1,2,2)
      }
      oval(z,clay,8,8,6);oval(z,gold,7,7,5);oval(z,shine,7,6,4);
      oval(z,clay,7,7,3);oval(z,dark,8,8,2);box(white,4,3,3);break;
    case 'seed':
      oval(z,dark,8,11,4,5);oval(z,clay,8,11,3,4);oval(z,gold,7,11,2,3);
      gem(dark,8,8,0,4,0,1,6,2,8,5,10,1,16,0,14,5,9,7,8,10);
      gem(jade,8,8,2,4,1,2,6,3,8,6,11,2,15,1,13,5,9,6,8,9);
      line(z,mint,3,3,7,6);line(z,mint,9,5,14,2);box(white,6,9,1,3);break;
    case 'bell':
      oval(z,dark,8,3,3);oval(z,gold,8,3,2);oval(z,dark,8,3,1);
      oval(z,dark,8,13,3);oval(z,shine,8,13,2);
      gem(dark,1,14,1,11,3,8,3,5,6,3,10,3,13,6,13,9,15,11,15,14);
      gem(gold,2,12,4,9,5,5,8,4,10,5,11,8,13,12);
      box(shine,5,6,2,4);box(white,6,5,2);box(clay,4,10,8);box(shine,2,12,12);break;
    case 'heart':
      gem(dark,1,4,4,1,8,4,12,1,15,4,15,9,8,16,1,9);
      gem(red,2,5,4,2,8,6,12,2,14,5,14,8,8,15,2,9);
      gem('#963157',8,6,13,4,13,9,8,14);
      line(z,shine,7,11,5,6);line(z,shine,7,11,11,7);
      speck(z,6,7,2,white);box(gold,11,4,2);break;
    case 'coins':coin(5,7);coin(10,10);break;
    case 'cinders':
      gem(dark,2,10,3,5,6,7,9,0,12,6,14,5,14,11,11,15,5,15);
      gem('#dc4935',3,11,4,7,6,9,9,2,11,8,13,7,13,11,10,14,5,14);
      gem(gold,5,11,7,7,8,10,10,6,12,11,9,14,7,14);
      gem(white,6,12,8,9,10,12,9,14,7,14);box(shine,3,2,1,2);break;
    default:
      gem(dark,1,5,8,0,15,5,8,16);gem(blue,2,5,8,1,14,5,8,15);
      gem(ice,2,5,8,1,12,5,8,13);gem(mint,6,5,9,1,11,5,8,12);
      line(z,white,3,5,12,5);speck(z,6,4,2,white)
  }
}

// The lining is independent of cargo. Keep a single immutable frame for
// repeated openings, swapping it out when a loadout changes the pack size.
let lastPackLining;
function packLining(w,h){
  const unit=24,left=28,top=36,width=w*unit,height=h*unit,W=width+2*left,H=top+height+19;
  if(lastPackLining?.W===W&&lastPackLining.H===H)return lastPackLining;
  const z=sheet(W,H),rnd=randomSeed(219),mid=W/2;
  const ink='#150f22',coal='#2a192b',dark='#412031',red='#69313b',tan='#984736',
    chestnut='#b96440',sun='#ffde8d',lit='#ed9c53',gold='#d88c40',rust='#884030';
  const box=(c,...r)=>rect(z,c,...r);
  function panel(c,x,y,a,b,r){
    box(c,x+r,y,a-r*2,b);box(c,x,y+r,a,b-r*2);
    if(r>1)box(c,x+1,y+1,a-2,b-2)
  }
  function stud(x,y){
    box(ink,x-2,y-1,5,4);box(coal,x-1,y-2,3,5);
    box(gold,x-1,y-1,3,3);box(sun,x-1,y-1,2);box(rust,x+1,y+1)
  }
  function buckle(x,y){
    panel(ink,x-8,y-5,17,12,2);panel(rust,x-7,y-4,15,10,1);
    panel(gold,x-7,y-4,15,8,1);box(sun,x-6,y-4,12);box(sun,x-7,y-3,1,4);
    box(dark,x-5,y-2,11,4);box(tan,x-4,y-1,8,3);box(gold,x,y-2,2,6);box(sun,x,y-2,1,5)
  }
  function stitches(x0,y0,x1,y1){
    const vertical=x0===x1;
    for(let x=x0,y=y0;x<x1||y<y1;vertical?y+=4:x+=4){
      box(dark,x,y+1,vertical?1:2,vertical?2:1);box('#df9758',x,y,vertical?1:2,vertical?2:1)
    }
  }
  // Carry loop and a roll of weatherproof, blue-green waxed cloth.
  panel(ink,mid-27,0,54,26,3);panel(tan,mid-24,2,48,23,2);box(lit,mid-21,2,42);
  z.clearRect(mid-19,8,38,11);stitches(mid-20,5,mid+20,5);
  panel(ink,9,12,W-18,29,6);panel('#183544',11,14,W-22,24,4);
  panel('#215761',13,15,W-26,21,3);panel('#387b78',15,15,W-30,15,3);
  panel('#65a38c',16,15,W-32,9,3);box('#ace0b2',20,15,W-40);
  for(let i=0;i<65;i++){
    const x=rnd(19,W-24),y=rnd(17,29);
    box(y<21?'#7cb79b':'#2e6568',x,y,rnd(1,6))
  }
  for(const x of [23,57,75,128,160]){
    line(z,'#205466',x,25,x+7,24);line(z,'#79b796',x+4,23,x+11,22);
    line(z,'#b5dfae',x+5,16,x+12,16)
  }
  box('#13384b',19,25,W-38);
  for(const s of [-1,1]){
    const x=s<0?16:W-17;
    oval(z,coal,x,25,7,11);oval(z,'#438679',x,24,6,9);oval(z,'#173347',x,25,4,7);
    oval(z,'#79b69a',x,24,3,5);oval(z,'#255360',x+s,25,2,4);
    line(z,'#bef4b8',x-1,16,x+1,16)
  }
  // Padded leather rim. Straps buckle over both ends of the bedroll.
  panel(ink,9,26,W-18,H-26,4);panel(coal,11,28,W-22,H-30,4);
  panel(red,13,29,W-26,H-33,4);panel(tan,14,29,W-28,H-36,4);
  panel(chestnut,16,29,W-32,H-39,4);box(lit,19,29,W-38);
  panel('#853e37',18,30,W-36,H-41,3);
  for(let i=0;i<340;i++){
    const x=rnd(17,W-19),y=rnd(31,H-11);
    box(i%3?red:'#a1513c',x,y,rnd(1,3))
  }
  stitches(24,31,W-24,31);stitches(21,H-11,W-20,H-11);
  for(const x of [left-6,W-left+5])stitches(x,34,x,H-15);
  for(const x of [47,W-48]){
    panel(ink,x-7,10,15,24,2);box(red,x-5,11,11,21);box(chestnut,x-4,11,9,17);
    box(tan,x-3,13,6,19);box(lit,x-4,11,9);buckle(x,22);stud(x,30);
    box(ink,x-7,H-16,15,16);box(red,x-5,H-16,11,14);box(tan,x-3,H-15,7,12);stud(x,H-7)
  }
  // The embossed clasp has the same wings and hanging bell as the quay.
  for(const s of [-1,1]){
    for(let k=0;k<3;k++){
      const x=mid+s*(19-3*k),y=20+k*4;
      line(z,ink,mid,y+4,x,y,3);line(z,gold,mid,y+3,x,y,2);
      line(z,sun,mid+s*6,y+1,x,y-1)
    }
  }
  oval(z,ink,mid,26,10);oval(z,gold,mid,26,9);oval(z,'#185154',mid,26,8);
  box(gold,mid-4,24,9,6);box(sun,mid-3,23,6,3);
  box(gold,mid-3,22,7,2);box(sun,mid-2,21,3);
  box(lit,mid+2,24,2,5);box(rust,mid-4,28,9);
  box(sun,mid-5,29,11);box(ink,mid-5,30,11);
  oval(z,'#e6573e',mid,31,1);box('#ffe0a1',mid,30);
  for(const s of [-1,1]){
    const x=s<0?0:W-21,y=top+round(height*.34);
    panel(ink,x,y,21,51,4);panel(red,x+2,y+2,17,46,3);panel(tan,x+3,y+3,15,40,2);
    panel(dark,x+1,y+2,19,21,2);panel(chestnut,x+2,y+2,17,17,2);
    box(lit,x+4,y+3,12);box(red,x+6,y+1,9,44);box(tan,x+8,y+1,5,40);
    buckle(x+10,y+20);stud(x+10,y+34);stitches(x+4,y+44,x+16,y+44);
    stud(x+10+s*-6,37);stud(x+10+s*-6,H-14)
  }
  // Double-stitched gussets, edge binding and dark seams along the pockets.
  for(const s of [-1,1]){
    const x=s<0?14:W-15,y=top+round(height*.34);
    const ox=s<0?9:W-12;
    box('#38182b',x-s*5,y+4,2,43);
    line(z,lit,x,y+49,x,H-20);
    box(lit,ox+1,y+24,1,7);box(dark,ox-2,y+24,1,14);
    line(z,coal,x,H-8,x-s*12,H-19,2);
    line(z,tan,x,H-11,x-s*10,H-20,2);
    line(z,lit,x-s*2,H-10,x-s*10,H-18);
    line(z,red,x-s*5,H-7,x-s*12,H-14);
    line(z,gold,x-s*5,H-8,x-s*10,H-13);
    stud(x-s*12,H-13)
  }
  // Small vial in one side pocket and a furled map in the other.
  const y=top+round(height*.34);
  panel(ink,4,y-20,11,20,2);box('#4f85a5',6,y-18,7,17);box('#86c7c7',7,y-18,5,15);
  box('#218187',6,y-10,7,9);box('#a6ffe0',7,y-14,2,10);box(coal,4,y-21,11,5);box(tan,6,y-22,7,4);
  box(lit,6,y-22,7);box(sun,5,y-18,9);speck(z,8,y-8,2,'#eeffcf');
  panel(ink,W-16,y-23,13,23,2);box('#cd8c51',W-14,y-21,9,21);box('#ffd691',W-13,y-21,6,18);
  oval(z,rust,W-10,y-21,6,3);oval(z,sun,W-10,y-22,5,2);box(tan,W-12,y-22,6);
  box(dark,W-15,y-12,11,4);box('#e2633d',W-15,y-12,11,2);box(sun,W-12,y-12,3);
  panel(dark,left-4,top-3,width+8,height+8,3);box(ink,left-2,top-2,width+4,height+4);
  for(let i=0;i<w;i++)for(let j=0;j<h;j++){
    const x=left+unit*i,y=top+unit*j;
    box('#71503e',x,y,unit,unit);box('#06121c',x,y,unit-1,unit-1);
    box((i+j)%2?'#122733':'#122733',x+1,y+2,unit-2,unit-3);
    for(let p=0;p<10;p++)box('#182e38',x+rnd(3,unit-5),y+rnd(4,unit-4),2);
    box('#23404a',x+2,y+2,unit-4);box('#895437',x+unit-2,y+unit-2,2,2);
    box('#955840',x+unit-1,y+unit-1)
  }
  return lastPackLining={unit,left,top,width,height,W,H,art:z.canvas}
}

// Contour the connected shape, leaving a seam only between distinct finds.
function packShape(z,cells,x0,y0,size,tint,selected=false){
  const face=ink('#211529',tint,.35),edge=ink('#211529',tint,.7);
  const light=selected?'#fff6bf':ink('#fff7dd',tint,.78);
  const has=(u,v)=>cells.some(([x,y])=>x===u&&y===v);
  for(const [i,j] of cells){
    const x=x0+i*size,y=y0+j*size;
    const a=+!has(i-1,j),b=+!has(i,j-1),c=+!has(i+1,j),d=+!has(i,j+1);
    const w=size-a-c,h=size-b-d;
    rect(z,face,x+a,y+b,w,h);
    if(a)rect(z,selected?light:edge,x+1,y+b,1,h);
    if(b)rect(z,light,x+a,y+1,w);
    if(c)rect(z,selected?light:edge,x+size-2,y+b,1,h);
    if(d)rect(z,selected?light:edge,x+a,y+size-2,w);
    if(size<14)continue;
    if(b)rect(z,edge,x+a*2,y+2,size-2*(a+c));
    if(d)rect(z,'#170a204d',x+a*2,y+size-4,size-2*(a+c),2);
    if(!c)rect(z,'#ffffff26',x+size-1,y+5,1,size-10);
    if(!d)rect(z,'#ffffff26',x+5,y+size-1,size-10);
    for(const [sx,sy] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const u=x+(sx<0?0:size-1),v=y+(sy<0?0:size-1);
      if(has(i+sx,j)&&has(i,j+sy)&&!has(i+sx,j+sy)){
        rect(z,light,u,v);rect(z,edge,u-sx,v);rect(z,edge,u,v-sy)
      }
    }
    if(a&&b)rect(z,light,x+3,y+3,2);
    if(c&&d)rect(z,edge,x+size-5,y+size-4,2)
  }
}
function packCount(z,n,x,y){
  if(!(n>1))return;
  const digits=['75557','26227','71747','71717','55711','74717','74757','71111','75757','75717'];
  const num=String(n);
  rect(z,'#180d24',x-num.length*4-1,y-6,num.length*4+1,7);
  [...num].forEach((ch,k)=>{
    const u=x-4*(num.length-k);
    [...digits[ch]].forEach((row,j)=>{
      for(let i=0;i<3;i++)if(row&(4>>i))rect(z,'#fff4d8',u+i,y-5+j)
    })
  })
}

// One selected item, one preview. Only place/take/dropItem mutate the haul.
// Cancelled gestures never remove an item from its original location.
function packView(run,{open,el,btn,glyph,artwork}){
  const g=run.state,d=g.drop,api=run.claims,p=d.pack,extract=g.mode==='extract';
  const known=id=>!g.campaign||typeof campaign==='undefined'||campaign.has(g,id);
  const [left,right]=open(run,extract?'Extraction':'Backpack','rucksack');
  const island=islands[d.island],header=$('panel').firstElementChild.children[1];
  const shell=packLining(p.w,p.h),{unit,left:X,top:Y,width,height,W,H}=shell;
  const paper=sheet(W,H),rack=el('div','packRack'),board=btn('',null,'packBoard');
  const meter=el('div','packMeter'),free=el('span'),caption=el('span','packHint');
  const top=el('div','packTop'),floorList=el('div','packGround'),howMany=el('span');
  const origin=el('div','packMaker'),titleRow=el('div','packTitle'),status=el('span','packState');
  const inspect=el('div','packInspection'),effect=el('div','packEffect'),pairing=el('div','packPairing');
  const detail=el('div','packDetail'),itemName=el('div','packName'),description=el('div','packDesc');
  const actions=el('div','packActions'),rotate=btn('Rotate',turn,'packRotate'),action=btn('',change,'packChange');
  const mission=el('div','packMission'),foot=el('div','packFoot');
  const leave=btn(extract?'Extract':'Return',depart,'textAction');
  const floating=el('div','packMoving');floating.hidden=true;
  const pic=el('span','packArt'),text=el('div','packReadout');
  const stamps=new Map(),floorButtons=new Map();
  const stamp=item=>{
    if(!stamps.has(item.uid)){
      let image;
      if(item.k>=0&&item.i>=0)image=artwork(item.k,item.i);
      else{const z=sheet(16,16);packIcon(z,item);image=z.canvas}
      stamps.set(item.uid,image)
    }
    return stamps.get(item.uid)
  };
  function shape(item,rot){
    const cells=api.cells(item,rot);
    return {cells,w:1+Math.max(...cells.map(c=>c[0])),h:1+Math.max(...cells.map(c=>c[1]))}
  }
  function silhouette(item,rot){
    const {w,h,cells}=shape(item,rot),s=sheet(32,32);
    const n=Math.min(12,floor(32/Math.max(w,h)));
    packShape(s,cells,floor((32-w*n)/2),floor((32-h*n)/2),n,item.tint);
    s.canvas.className='packShape';return s.canvas
  }
  function paintItem(item,x,y,rot,active=false,color=item.tint,count=item.n){
    const {w,h,cells}=shape(item,rot);
    const ox=X+x*unit,oy=Y+y*unit;
    packShape(paper,cells,ox,oy,unit,color,active);
    const near=([u,v])=>abs(2*u+1-w)+abs(2*v+1-h);
    const [u,v]=cells.reduce((a,b)=>near(a)<=near(b)?a:b);
    const cx=ox+u*unit,cy=oy+v*unit;
    paper.drawImage(stamp(item),cx+4,cy+3,16,16);
    packCount(paper,count,cx+22,cy+21)
  }
  const onFloor=uid=>api.nearby().find(item=>item.uid===uid);
  const inside=uid=>p.items.find(item=>item.uid===uid);
  const pieceAt=(x,y)=>p.items.find(m=>api.cells(m).some(([i,j])=>i+m.x===x&&j+m.y===y));
  const live=()=>packView.key===onKey&&g.drop===d&&(g.mode==='pack'||g.mode==='extract');
  const restored=()=>!!(g.haven.restored&(1<<d.island));
  const packedKey=()=>p.items.some(m=>m.key===island.key);
  const missedKey=()=>!restored()&&!packedKey()&&d.loose.find(m=>m.key===island.key);
  function depart(){
    if(!live()||press)return;
    if(!extract){run.close();return}
    const missed=missedKey();
    if(missed&&!confirming){
      confirming=true;leave.textContent='Leave it';
      mission.children[1].textContent=treasures[island.key]+' stays in '+(island.nodes[missed.room]?.name||island.name);
      sound();return
    }
    api.extract()
  }
  const sound=()=>audioEngine.play('click');
  const shownName=m=>m.n>1?m.name+' × '+m.n:m.name;
  const meterText=(n)=>n+' / '+(p.w*p.h)+' cells';
  let chosen=null,rot=0,grab=[0,0],pos=null,hover=null,press=null,armed=false,keyCursor=[0,0];
  let notice='',confirming=false;
  const tint=(ok)=>ok?'#91fbd4':'#ff756c';
  function hint(stack){
    const here=hover&&pieceAt(...hover);
    caption.textContent=press?.dropping?'Release to drop':
      notice||(stack?stack.name+' × '+(stack.n+chosen.n):pos?!fits()?'No room':'Place here':here?shownName(here):'');
    caption.classList.toggle('invalid',!!notice||!!pos&&!fits())
  }
  function fits(){return !!(chosen&&pos&&api.fits(chosen.uid,...pos,rot))}
  function draw(){
    paper.clearRect(0,0,W,H);paper.drawImage(shell.art,0,0);
    const stack=pos&&chosen&&cargoStack(p.items,chosen);
    for(const m of p.items){
      if(m===stack){
        // Preview the combined count on the original footprint. Cancellation
        // restores its normal appearance without ever changing the ledger.
        paintItem(m,m.x,m.y,m.rot,true,tint(true),m.n+chosen.n);
        continue
      }
      const sel=m.uid===chosen?.uid;
      const lifted=sel&&(pos||press?.dropping);
      if(lifted)paper.globalAlpha=.25;
      paintItem(m,m.x,m.y,m.rot,sel&&!lifted);
      paper.globalAlpha=1
    }
    if(pos&&chosen&&!stack){
      paper.globalAlpha=.85;paintItem(chosen,...pos,rot,true,tint(fits()));paper.globalAlpha=1
    }else if(hover){
      const x=X+hover[0]*unit,y=Y+hover[1]*unit;
      for(const u of [0,1])for(const v of [0,1]){
        rect(paper,'#fff3b1',x+u*(unit-5),y+v*(unit-1),5);
        rect(paper,'#fff3b1',x+u*(unit-1),y+v*(unit-5),1,5)
      }
    }
    hint(stack)
  }
  function select(m,slot){
    if(confirming){confirming=false;leave.textContent='Extract';showMission()}
    chosen=m||null;rot=m?.rot||0;pos=null;armed=false;notice='';
    if(m){
      const cell=api.cells(m,rot)[0];
      grab=slot?[slot[0]-m.x,slot[1]-m.y]:cell;
      if(inside(m.uid))keyCursor=[m.x+grab[0],m.y+grab[1]]
    }
    show()
  }
  function showMission(){
    if(d.raid){
      const a=d.raid;
      mission.replaceChildren(el('span','',a.embers+' embers  ·  '+a.wood+' wood  ·  '+a.food+' food in the hold'));
      return
    }
    const name=treasures[island.key],missed=missedKey();
    const mark=sheet(16,16);packIcon(mark,{key:island.key,kind:'good'});
    const message=restored()?island.vendor+' restored':packedKey()?name+' packed':
      missed?name+' in '+(island.nodes[missed.room]?.name||island.name):
      extract?name+' missing':name+' for the '+island.vendor;
    mission.replaceChildren(mark.canvas,el('span','',message));
    mission.classList.toggle('lit',packedKey()||restored());
    mission.classList.toggle('alert',!!missed&&extract)
  }
  // Inspect the actual equipment definition before spending any pack space.
  // Packing alone never changes ownership or the keeper's current build.
  function equipped(k,i){
    return k===0?g.equipped===i:k===1?g.armor===i||Object.values(g.build?.outfit||{}).includes(i):
      g.build?.slots?.includes(i)
  }
  function gearRole(m){
    const {k,i}=m,item=treasury.piece(k,i);
    const type=k===0?['sword','spear','greatsword'][item.family]:k===1?item.slot:treasury.kinds[k];
    return treasury.quality[treasury.tier(k,i)]+' '+type
  }
  function describe(m){
    const isGear=m?.kind==='gear';
    status.hidden=!isGear;pairing.hidden=true;pairing.replaceChildren();
    effect.classList.toggle('guidance',!isGear);
    if(!isGear){
      effect.textContent=(d.raid?'Timber and food go straight to the hold. ':'')+
        'Nearby drops top up stacks. Z closes the pack. Stow packs new items.';
      return
    }
    const {k,i}=m,item=treasury.piece(k,i);
    const owned=run.growth?.owned(k,i),active=equipped(k,i);
    status.textContent=active?'Equipped':owned?'Owned':'New find';
    status.classList.toggle('fresh',!owned&&!active);
    const trait=k===0&&treasury.traits[i];
    effect.textContent=trait?trait[0]+'  ·  '+trait[1]:item.summary;
    if(!known('builds'))return;
    const key=['weapon','armor','charm'][k],build=treasury.builds?.find(b=>b[key]===i);
    if(build){
      pairing.hidden=false;
      pairing.append(el('span','packPath',build.name+' build'));
      const pieces=[build.weapon,build.armor,build.charm];
      for(const [j,id] of pieces.entries()){
        if(j===k)continue;
        const name=treasury.piece(j,id).name;
        const link=el('span','packPartner',name);
        if(equipped(j,id)){
          link.classList.toggle('matched',true);
          link.append(el('span','sr',' equipped'))
        }
        pairing.append(link)
      }
    }else if(k===1&&item.set){
      pairing.hidden=false;
      pairing.append(el('span','packPath',treasury.piece(1,item.family).name+' set'),
        el('span','packPartner','3 pieces give '+treasury.describe(item.set)))
    }
  }
  function show(){
    const packed=chosen&&inside(chosen.uid);
    for(const [id,b] of floorButtons)b.setAttribute('aria-pressed',String(id===chosen?.uid));
    action.disabled=rotate.disabled=!chosen;
    const m=chosen;
    itemName.textContent=m?shownName(m):'Empty pack';
    describe(m);
    const craft=m?.kind==='gear'&&known('builds')?treasury.craftMark?.(m.k,m.i):null;
    origin.textContent=craft?.maker||'';origin.hidden=!craft;
    pic.replaceChildren();description.replaceChildren();
    if(m){
      const icon=stamp(m);
      pic.append(icon);pic.style.setProperty('--pack-tint',m.tint);
      const n=api.cells(m,rot).length;
      const role=m.key===island.key?'Restores '+island.vendor:
        m.kind==='gear'?gearRole(m):
        m.kind==='good'?'Sanctuary relic':m.kind==='material'?'Crafting material':m.kind==='coins'?'Trade':'Furnace fuel';
      description.append(silhouette(m,rot),el('span','',n+(n===1?' cell':' cells')+'  ·  '+role));
      action.textContent=packed?'Set down':'Stow';
      action.setAttribute('aria-label',action.textContent+' '+m.name);
      rotate.disabled=n===1
    }else{
      description.textContent='No cargo in reach.';action.textContent='Stow'
    }
    actions.hidden=!m;
    board.setAttribute('aria-label','Backpack grid. '+free.textContent+'. '+(chosen?shownName(chosen)+'. ':'')+
      'Arrow keys to move, Enter to select or place, R to rotate.');
    draw()
  }
  function refresh(preferred){
    const loose=api.nearby(),key=island.key;
    const fuel=d.raid?.embers??d.cinders;
    header.replaceChildren(glyph('fire'),el('span','',String(fuel)),glyph('coin'),el('span','',String(d.coins)));
    header.setAttribute('aria-label',fuel+(d.raid?' embers, ':' Cinders, ')+d.coins+' gold in pack');
    free.textContent=meterText(p.items.reduce((s,m)=>s+api.cells(m).length,0));
    floorList.replaceChildren();floorButtons.clear();
    howMany.textContent=String(loose.length);
    if(!loose.length)floorList.append(el('p','packEmpty','Nothing nearby'));
    for(const item of loose){
      // Pointer selection happens on press. A synthesized click after
      // dragging must not reselect the old floor button.
      const b=btn('',ev=>{if(live()&&!press&&!ev?.detail){select(item);armed=true;sound()}},'packLoose');
      const icon=sheet(16,16);icon.drawImage(stamp(item),0,0,16,16);
      b.append(icon.canvas,el('span','',shownName(item)),silhouette(item,item.rot));
      b.setAttribute('aria-label',shownName(item)+' on the ground');
      floorButtons.set(item.uid,b);floorList.append(b);
      b.onpointerdown=ev=>begin(ev,item,b);moveEvents(b)
    }
    showMission();
    const first=inside(preferred)||onFloor(preferred)||loose.find(m=>m.key===key)||loose.find(m=>m.prize)||
      loose.find(m=>m.kind==='gear')||loose[0]||p.items.at(-1);
    select(first);armed=!!first&&!inside(first.uid)
  }

  function preview(slot,force=false){
    const s=shape(chosen,rot);
    const x=clamp(slot[0]-grab[0],0,p.w-s.w),y=clamp(slot[1]-grab[1],0,p.h-s.h);
    hover=null;keyCursor=slot;
    if(!force&&!notice&&pos&&pos[0]===x&&pos[1]===y)return;
    pos=[x,y];notice='';draw()
  }
  function changed(uid){
    hover=null;floating.hidden=true;sound();refresh(uid)
  }
  function commit(){
    if(!chosen||!pos||!live())return;
    const target=cargoStack(p.items,chosen)||chosen;
    if(api.place(chosen.uid,...pos,rot))changed(target.uid);
    else{notice='No room';pos=null;armed=true;draw()}
  }
  function turn(){
    if(!live()||!chosen||rotate.disabled)return;
    const m=chosen,s=shape(m,rot),original=inside(m.uid),idx=s.cells.findIndex(([u,v])=>u===grab[0]&&v===grab[1]);
    rot=(rot+1)%4;grab=api.cells(m,rot)[Math.max(0,idx)];
    if(press)press.turned=true;
    armed=true;notice='';
    if(press?.offGrid){
      pos=null
    }else if(pos||press){
      preview(keyCursor,true)
    }else if(original){
      const next=shape(m,rot);
      pos=[Math.min(m.x,p.w-next.w),Math.min(m.y,p.h-next.h)];
      if(fits()){commit();return}
    }
    sound();show()
  }
  function change(){
    if(!live()||!chosen||press)return;
    const m=chosen;
    if(inside(m.uid)){
      if(api.dropItem(m.uid)){
        changed(m.uid);
        // Keep Stow available, but don't trail the dropped piece back
        // onto the grid when reaching for another item.
        armed=false;
        floorList.scrollTop=floorList.scrollHeight
      }
      return
    }
    const target=cargoStack(p.items,m)||m;
    if(api.take(m.uid,rot)){changed(target.uid);return}
    notice='No room';draw()
  }
  function destination(ev){
    // Convert the captured pointer to art pixels. The leather rim between
    // the grid and the edges of the canvas is a safe margin for near misses.
    const r=board.getBoundingClientRect();
    const x=(ev.clientX-r.left)*width/r.width,y=(ev.clientY-r.top)*height/r.height;
    const slot=x>=0&&x<width&&y>=0&&y<height?[floor(x/unit),floor(y/unit)]:null;
    return {slot,outside:x+X<0||x+X>=W||y+Y<0||y+Y>=H}
  }
  function moved(ev){
    return press.drag||Math.hypot(ev.clientX-press.startX,ev.clientY-press.startY)>=(ev.pointerType==='touch'?8:4)
  }
  function endPress(){
    press=null;floating.hidden=true;
    floating.classList.remove('dropping');floorList.classList.remove('receiving')
  }
  function begin(ev,m,target,slot){
    if(!live()||press||ev.isPrimary===false||ev.button>0)return;
    // Remember what was actually under the pointer before resolving a
    // potential tap-to-place. An armed drag from an empty cell isn't a grab.
    const fromPack=target===board&&!!m;
    let stackOnTap=null;
    if(slot){
      keyCursor=slot;
      if(armed&&chosen){
        preview(slot);
        // A tap can join a stack, but a drag from the same tile must still
        // move (or set down) the piece that was actually under the pointer.
        if(m&&m===cargoStack(p.items,chosen))stackOnTap=chosen;
        else if(fits()&&(!m||chosen.uid===m.uid&&(rot!==m.rot||pos[0]!==m.x||pos[1]!==m.y)))m=null;
        else pos=null
      }
      if(m)select(m,slot)
    }else if(m)select(m);
    if(!chosen||!m&&!armed)return;
    if(m)armed=true;
    press={id:ev.pointerId,startX:ev.clientX,startY:ev.clientY,target,m,fromPack,stackOnTap,drag:false};
    target.setPointerCapture(ev.pointerId)
  }
  function moving(ev){
    if(!live())return;
    const {slot,outside}=destination(ev);
    if(!press){
      if(ev.pointerType==='touch'||!slot||ev.currentTarget&&ev.currentTarget!==board)return;
      const old=hover;hover=slot;
      if(armed&&chosen){preview(slot);return}
      if(!old||old[0]!==slot[0]||old[1]!==slot[1])draw();
      return
    }
    if(ev.pointerId!==press.id||!moved(ev))return;
    press.drag=true;press.offGrid=!slot;
    const dropping=outside&&press.fromPack,transition=dropping!==press.dropping;
    if(transition){
      press.dropping=dropping;
      floorList.classList.toggle('receiving',dropping);
      floating.classList.toggle('dropping',dropping)
    }
    if(!slot&&floating.hidden){
      const stampCopy=sheet(16,16);stampCopy.drawImage(stamp(chosen),0,0,16,16);
      packCount(stampCopy,chosen.n,16,15);
      floating.replaceChildren(stampCopy.canvas)
    }
    floating.hidden=!!slot;
    if(!slot){
      const offset=ev.pointerType==='touch'?(ev.clientY>80?-80:32):-22;
      const x=clamp(round(ev.clientX)-16,4,innerWidth-36),y=clamp(round(ev.clientY)+offset,4,innerHeight-52);
      floating.style.transform='translate('+x+'px, '+y+'px)'
    }
    if(slot)preview(slot);
    else if(pos||hover||notice||transition){
      pos=null;hover=null;notice='';draw()
    }
  }
  function release(ev){
    if(!live()||!press||ev.pointerId!==press.id)return;
    if(ev.type==='pointercancel'||ev.type==='lostpointercapture'){endPress();select(chosen);return}
    // Use the actual release position. A fast swipe can cross a boundary
    // between the last pointermove and pointerup.
    const {target,turned,m,stackOnTap}=press,{slot,outside}=destination(ev),drag=moved(ev);
    const drop=drag&&outside&&press.fromPack;
    endPress();
    if(slot&&stackOnTap&&!drag&&!turned){
      select(stackOnTap);preview(slot);commit()
    }else if(slot&&(drag||turned||!m&&armed)){
      preview(slot);commit()
    }else if(drop)change();
    else if(drag)select(chosen);
    else if(target===board){notice='';hover=slot;draw();if(m)sound()}
    else sound()
  }
  function moveEvents(b){
    b.onpointermove=moving;
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=release;
    b.oncontextmenu=ev=>{ev.preventDefault();turn()}
  }
  board.onpointerdown=ev=>{
    const {slot}=destination(ev);
    if(slot)begin(ev,pieceAt(...slot),board,slot)
  };
  moveEvents(board);
  board.onpointerleave=()=>{
    if(press)return;
    hover=null;pos=null;draw()
  };
  // Pointer taps use their screen position above. Keyboard and assistive
  // technology can reach the same cells with a single tab stop.
  function activate(){
    const m=pieceAt(...keyCursor);
    // Keep the shortcut for stack merges. An occupied cell otherwise
    // selects its contents for inspection, the same as a pointer tap.
    if(armed&&chosen&&(!m||m===chosen||cargoStack(p.items,chosen))){preview(keyCursor);commit();return}
    if(m){select(m,keyCursor);armed=true;preview(keyCursor)}
  }
  board.onclick=ev=>{if(ev.detail===0&&live()&&!press)activate()};
  function onKey(ev){
    if(!live())return false;
    const code=ev.code;
    if(code==='KeyR'){if(!ev.repeat)turn();return true}
    if(code==='Escape'&&armed&&(pos||press||rot!==chosen.rot)){
      endPress();select(chosen);return true
    }
    if(press)return false;
    if(code==='Delete'&&chosen&&inside(chosen.uid)){if(!ev.repeat)change();return true}
    const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[code];
    if(step){
      board.focus({preventScroll:true});
      keyCursor=[clamp(keyCursor[0]+step[0],0,p.w-1),clamp(keyCursor[1]+step[1],0,p.h-1)];
      if(armed&&chosen)preview(keyCursor);
      else{hover=keyCursor;notice='';draw()}
      return true
    }
    if((code==='Enter'||code==='Space')&&(ev.target===board||ev.target===document.body)){
      if(!ev.repeat)activate();
      return true
    }
    return false
  }
  packView.key=onKey;
  rack.style.maxWidth='min('+W*3+'px, max(264px, calc((100vh - 167px) * '+(W/H).toFixed(4)+')))';
  board.style.left=100*X/W+'%';board.style.top=100*Y/H+'%';
  board.style.width=100*width/W+'%';board.style.height=100*height/H+'%';
  rack.append(paper.canvas,board);meter.append(free,caption);left.append(rack,meter);
  caption.setAttribute('aria-live','polite');
  top.append(el('span','caption','On the ground'),howMany);
  rotate.append(el('span','packKey','R'));actions.append(rotate,action);
  titleRow.append(itemName,status);text.append(titleRow,description,origin);detail.append(pic,text);
  inspect.setAttribute('aria-live','polite');inspect.append(detail,effect,pairing);
  foot.append(mission);
  if(extract)foot.append(btn('Stay',run.close,'packStay'));
  foot.append(leave,floating);
  right.append(top,floorList,inspect,actions,foot);
  refresh(g.packFocus);
  if(g.packFocus&&onFloor(g.packFocus)){notice='No room';draw()}
}
