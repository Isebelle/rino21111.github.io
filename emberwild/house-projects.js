'use strict';
// Bram only ever quotes the next job. Each imported fitting belongs to
// one extension. The first hearth from its island earns it permanently.
const houseProjects=(()=>{
  const plans=[
    {name:'A dry roof',button:'Patch the roof',sticks:2,stone:1,
      detail:'That bucket by your door fills up every time it rains. Let’s put a proper roof on your shack.',
      done:'Hear that? Just the patter of rain on the shingles.'},
    {name:'A hearth of your own',button:'Lay the hearth',sticks:2,stone:2,
      detail:'A small stone hearth will keep the room warm. I’ll take the chimney up through the eaves.',
      done:'You can see the smoke curl up through the branches from here.'},
    {name:'A bigger room',button:'Extend the room',sticks:4,stone:1,
      detail:'We can push a wall out a few paces. Enough for a little more elbow room.',
      done:'I put a window in the new wall. On clear days you can see all the way to the woods.'},
    {name:'A sheltered porch',button:'Build the porch',sticks:3,stone:1,
      detail:'A stout door, a little shelter and a lamp to guide you home after dark.',
      done:'I hung the lantern low so you can reach it. Mind your head!'},
    {name:'Room upstairs',button:'Raise the loft',sticks:5,stone:2,
      detail:'Let’s lift the rafters and fit a ladder. We can use old boards until the new beams are ready.',
      done:'The ladder’s sound. Take a look upstairs while I sort out the last few boards.'},
    {name:'The keeper’s lodge',button:'Finish the lodge',sticks:5,stone:2,
      detail:'Swap those old boards for seasoned beams. Then we can fly the keeper’s pennant again.',
      done:'Look for the red pennant on your way home. Your shack has grown into a fine lodge.'},
    {name:'Glasshouse',button:'Build the glasshouse',sticks:4,stone:2,
      site:1,item:'Bell glass',icon:'glass',detail:'Open the east wall to the morning sun. Nell has cuttings for the new glasshouse.',
      done:'The first cuttings are in. Look for their pink blossoms by the workbench.'},
    {name:'Tide clock',button:'Raise the clock tower',sticks:4,stone:2,
      site:2,item:'Tide brass',icon:'brass',detail:'Raise a clock tower above the lodge, with a brass dial and pendulum in your study.',
      done:'I hung the brass fish up high. Watch the little pendulum in the loft.'},
    {name:'Lantern gallery',button:'Hang the lanterns',sticks:5,stone:3,
      site:3,item:'Echo crystal',icon:'crystal',detail:'Build a gallery above the glasshouse. A sliver of crystal in each lantern will catch the last light.',
      done:'All the little lights glow together. The crews should be able to spot them from the water.'},
    {name:'The royal roof',button:'Crown the lodge',sticks:6,stone:3,
      site:4,item:'Crown slate',icon:'slate',detail:'One last job. Fit the high gable with crown slate and gild the ridge in the old island style.',
      done:'From a leaky shack to the finest roof in Sanctuary. I kept the very first nail.'}
  ];
  const atDesk=g=>g.mode==='projects'&&g.hall&&g.campaign?.town?.built&&!g.woods&&!g.mine&&
    foundations.point(g,g.x)?.kind==='projects';
  function quote(g){
    const q=g.campaign?.town;
    if(!q?.built)return null;
    const plan=plans[q.house];
    if(!plan)return null;
    const {site,item,sticks,stone}=plan;
    const stock=[
      ['sticks','Sticks',q.sticks,sticks,'Cut branches and fell trees in the west woods.'],
      ['stone','Stones',q.stone,stone,'Break silver seams in the forest mine.']
    ];
    if(site){
      const bit=1<<site,earned=!!(g.campaign.hearths&bit),known=!!(g.realm?.scouted&bit);
      const source=earned?'':known?'Bring the hearth home from '+shores[site-1].name+'.':
        g.campaign.flight<3?'Finish the repairs at the pier and chart your first crossing.':
        'Return with a hearth from an island beyond the mist.';
      stock.push([plan.icon,item,Number(earned),1,source])
    }
    return {plan,stock,ready:stock.every(([,,have,need])=>have>=need)}
  }
  function build(g,emit,progress){
    if(!atDesk(g))return false;
    const order=quote(g);
    if(!order?.ready)return false;
    const q=g.campaign.town;
    q.sticks-=order.plan.sticks;q.stone-=order.plan.stone;q.house++;
    emit('sound','build');progress();
    return true
  }

  const dark='#120f24',ink='#261929',shade='#432338',wood='#73353a',oak='#a2563e',copper='#dd8549',
    gold='#ffc567',pale='#fff1af',lake='#154355',mint='#76e4cb',sea='#329f99',white='#d4fff0';
  const quiet=()=>globalThis.gameAccess?.motion?.matches;
  const frames={};
  function stamp(c,id,w,h,x,y,draw){
    if(!frames[id]){
      const u=sheet(w,h);draw(u);frames[id]=u.canvas
    }
    c.drawImage(frames[id],x,y)
  }
  function board(c,x,y,w,h){
    rect(c,dark,x,y,w,h);rect(c,wood,x+1,y+1,w-2,h-2);
    rect(c,oak,x+1,y+1,w-2);rect(c,copper,x+2,y+1,w-4);
    for(let u=x+2;u<x+w-1;u+=10)rect(c,gold,u,y+1,2)
  }
  function plant(c,x,y,n,petals){
    line(c,ink,x,y,x+n,y-10,2);line(c,'#56885d',x,y,x+n,y-10);
    for(let i=0;i<5;i++){
      const dx=i%2?1:-1,u=x+round(n*i/5),v=y-2*i;
      oval(c,'#172a38',u+dx*2,v-1,3,2);oval(c,'#266359',u+dx*2,v-2,2,1);
      line(c,i%2?'#8cbb63':'#55ad73',u,v-1,u+dx*3,v-3)
    }
    if(!petals)return;
    oval(c,'#922f49',x+n,y-11,3,3);
    rect(c,'#ff745f',x+n-3,y-13,6,3);rect(c,'#ff9c6a',x+n-1,y-14,3,5);
    rect(c,pale,x+n,y-13,2,2)
  }
  // A projecting bay on the street, a wider view from the back of the room.
  function glass(c,w,h){
    const mid=w/2,top=round(h*.34);
    rect(c,dark,0,top,w+1,h-top+1);poly(c,dark,[0,top,mid,0,w,top+1]);
    const pane=vertical(c,1,h,[[0,'#cef7d6'],[.25,'#65c8ba'],[.48,'#2f9096'],[.89,'#1a385a'],[1,ink]]);
    poly(c,pane,[2,h-1,2,top+1,mid,2,w-2,top+1,w-2,h-1]);
    for(let i=1;i<4;i++){
      const x=round(i*w/4),y=round(abs(x-mid)*top/mid);
      rect(c,'#d0ffff44',x-4,y+5,3,h-y-6);
      rect(c,lake,x-1,y+1,3,h-y-1);rect(c,copper,x,y+1,1,h-y-1);
      rect(c,pale,x,y+2,1,5)
    }
    for(const side of [0,w]){
      line(c,dark,side-1,top-1,mid-1,-1,3);
      line(c,gold,side,top-1,mid,-1);
      rect(c,wood,side,top,2,h-top)
    }
    for(const y of [top,round((top+h)/2)]){
      rect(c,lake,1,y,w-1,2);rect(c,copper,1,y,w-1)
    }
    for(const s of [-1,1])line(c,'#dbffff84',mid+s*4,top+3,mid+s*9,top+7);
    oval(c,ink,mid,top,4);oval(c,gold,mid,top,3);oval(c,sea,mid,top,2);rect(c,white,mid-1,top-1,2)
  }
  function bay(c){
    board(c,1,32,42,11);rect(c,ink,2,37,40,5);
    for(let j=0;j<6;j++){
      const x=3+j*6;
      rect(c,j%2?'#644253':'#805057',x,37,5,4);rect(c,'#c89372',x,37,4)
    }
    c.translate(2,2);glass(c,40,31);
    for(const d of [0,1])for(let i=0;i<4;i++)plant(c,4+i*10+d*3,31+d*3,2-i,!d&&(i%2===0));
    board(c,-1,30,43,5);glow(c,20,16,26,'#2cf4bb',.22)
  }
  function dial(c,x,y,r){
    oval(c,dark,x,y,r+2);oval(c,gold,x,y,r+1);oval(c,wood,x,y+1,r);
    oval(c,lake,x,y,r-1);oval(c,ink,x,y,r-3);
    for(let i=0;i<12;i++){
      const a=tau*i/12;
      rect(c,i%3===0?pale:gold,x+(r-2)*sin(a),y-(r-2)*cos(a))
    }
  }
  function hands(c,x,y,r,t){
    for(let i=0;i<2;i++){
      const a=tau*t/(i?60:720)+(i?1.17:-1.12),d=i?r-3:r-5;
      line(c,i?pale:mint,x,y,x+sin(a)*d,y-cos(a)*d)
    }
    oval(c,gold,x,y,1);rect(c,pale,x,y)
  }
  function belfry(c){
    // Dark slate eaves, brass cladding and a gilt fish pointing windward.
    c.translate(18,42);
    rect(c,dark,-12,-12,25,38);rect(c,wood,-11,-11,23,35);
    for(let y=3;y<21;y+=4)rect(c,shade,-9,y,19);
    for(const x of [-11,10]){
      rect(c,ink,x-1,-12,4,37);rect(c,oak,x,-11,2,35);rect(c,copper,x,-9,1,32)
    }
    for(let j=0;j<3;j++){
      const y=-28+j*5,w=8+j*4;
      poly(c,dark,[-w,y+9,0,y-3,w,y+9]);
      poly(c,j%2?'#394464':'#414f72',[-w+2,y+7,0,y-1,w-2,y+7]);
      line(c,'#8ca1a4',0,y,w-4,y+5);
      line(c,sea,-w+2,y+6,0,y-1)
    }
    board(c,-16,-12,33,4);board(c,-14,10,29,5);board(c,-13,21,28,5);
    rect(c,ink,-1,-37,3,12);rect(c,gold,0,-37,1,12);
    line(c,dark,-10,-37,9,-37,2);line(c,copper,-10,-37,9,-37);
    poly(c,dark,[-10,-42,-4,-39,3,-41,10,-37,4,-33,-4,-35,-10,-32]);
    poly(c,copper,[-9,-41,-3,-38,3,-40,8,-37,3,-34,-4,-36,-9,-34]);
    rect(c,gold,-4,-38,10,2);rect(c,pale,1,-39,3);rect(c,ink,4,-38);
    dial(c,0,0,9)
  }
  // All the cottages share the lodge threshold. The roof and wall modules
  // grow around it, keeping the front door aligned with the street prompt.
  function cottage(c,stage){
    c.translate(57,68);
    const rough=!stage,west=stage>=3?-47:-22,porch=stage>=4;
    const rand=randomSeed(75),pick=n=>floor(rand(0,n));
    function post(x,y,h){
      rect(c,dark,x-1,y,5,h);rect(c,shade,x,y,3,h-1);rect(c,oak,x+1,y,2,h-2);
      rect(c,copper,x+2,y+4,1,h-9);
      for(const j of [y+4,y+h-5]){rect(c,ink,x-1,j,5,2);rect(c,gold,x+1,j)}
    }
    function panes(x,y,w,h){
      rect(c,dark,x-2,y-2,w+4,h+4);rect(c,oak,x-1,y-1,w+2,h+2);
      rect(c,'#dc562e',x,y,w,h);rect(c,'#ff9b39',x,y+2,w,h-2);
      rect(c,stage>=2?pale:gold,x+1,y+3,w-2,h-4);
      rect(c,shade,x+floor(w/2),y,1,h);rect(c,wood,x,y+floor(h/2),w);
      board(c,x-3,y+h,w+6,4)
    }
    // Fieldstone feet, waney siding, pine rails.
    rect(c,dark,west-1,-34,26-west,34);
    for(let x=west;x<21;x+=7){
      rect(c,'#563a4a',x,-5,6,4);rect(c,'#96655c',x,-5,6);rect(c,'#693e46',x+2,-3,3)
    }
    for(let y=-33;y<=-8;y+=4){
      rect(c,rough?'#533040':wood,west,y,24-west,3);
      rect(c,rough?'#753f3f':oak,west,y,24-west);
      for(let j=0;j<10;j++)rect(c,pick(2)?shade:oak,west+pick(20-west),y+pick(3),2+pick(3))
    }
    for(const x of new Set([west,-22,0,22]))post(x,-32,31);
    panes(-16,-23,11,10);
    if(stage>=3)panes(-40,-23,12,12);
    if(rough){
      line(c,dark,-18,-14,-6,-19,3);line(c,oak,-18,-14,-6,-19,2);rect(c,gold,-17,-14)
    }
    rect(c,dark,4,-28,17,27);
    for(let x=6;x<20;x+=3){
      rect(c,porch?oak:shade,x,-26,2,24);rect(c,porch?copper:wood,x,-24,1,18)
    }
    if(porch)panes(8,-24,9,8);
    else{
      line(c,ink,5,-10,17,-19,3);line(c,oak,5,-10,17,-19,2);
      for(const y of [-7,-24])board(c,5,y,15,3)
    }
    rect(c,ink,15,-13,4,4);rect(c,gold,16,-12,2,2);
    board(c,2,-4,21,4);rect(c,ink,0,-1,25,2);rect(c,oak,1,-1,23);
    // Overlapping shakes. On the shack the ridge sags, and loose pieces
    // of turf are held down with a pair of boards.
    const rows=rough?4:5,top=-30-rows*4,left=west-6;
    for(let j=0;j<rows;j++){
      const inset=(rows-1-j)*2,y=top+j*4;
      for(let x=left+inset;x<29-inset;x+=6){
        const u=rough?y+pick(3):y,w=Math.min(7,31-inset-x);
        rect(c,dark,x-1,u-1,w+2,6);
        rect(c,rough?['#543748','#7d493d','#9f5944'][pick(3)]:['#3f415a','#34374e','#4b4865'][pick(3)],x,u,w-1,4);
        rect(c,rough?'#b3754e':'#65627c',x,u,w-1);rect(c,rough?oak:'#555872',x+1,u+2,2)
      }
    }
    if(rough){
      for(const [x,y,u,v] of [[-24,-34,-6,-44],[-8,-38,16,-34],[18,-42,25,-31]]){
        line(c,dark,x-1,y-1,u-1,v-1,5);line(c,wood,x,y,u,v,3);line(c,copper,x,y,u,v);
        rect(c,gold,x+1,y+1);rect(c,ink,u+1,v+1)
      }
      for(let j=0;j<38;j++){
        const x=pick(29)-26,y=-32+pick(x<-18?10:4);
        rect(c,['#23453f','#455e47','#638547'][pick(3)],x,y,3,2);
        if(j%4===0)rect(c,'#adc660',x+1,y)
      }
    }else{
      board(c,left+6,top-3,16-left,4);board(c,left-1,-32,32-left,4);
      for(const [x,d] of [[left,-1],[28,1]]){
        line(c,ink,x-8*d-1,top-1,x-1,-31,4);line(c,copper,x-8*d,top,x,-31,2);
        line(c,gold,x-8*d,top,x,-31)
      }
    }
    if(stage>=2){
      rect(c,dark,-15,-61,11,18);
      for(let j=0;j<5;j++){
        const y=-60+3*j;
        rect(c,'#794751',-14,y,9,2);rect(c,'#ba7459',-13,y,8);
        rect(c,shade,j%2?-9:-12,y,1,2)
      }
      board(c,-16,-64,13,5)
    }
    if(porch){
      post(37,-31,31);board(c,22,-5,21,5);
      for(let i=0;i<4;i++){
        board(c,-3-i,-41+3*i,37+i*4,4);
        rect(c,'#464666',-1-i,-39+3*i,33+i*4)
      }
      rect(c,ink,29,-28,2,7);board(c,25,-23,10,11);
      rect(c,gold,27,-22,6,8);rect(c,pale,28,-21,4,6)
    }
    plant(c,west-3,0,-2,porch);
    if(stage>=3)plant(c,west+5,0,1,true)
  }
  function cabin(c,stage,t,x,y,heat){
    c.save();c.translate(x,y);
    if(stage>=2)villageArt.smoke(c,-10,-63,t,.72,.86*heat);
    stamp(c,'cottage'+stage,108,70,-57,-68,z=>cottage(z,stage));
    const k=heat*(.62+.07*sin(t*4));
    glow(c,-11,-17,25,'#ff781f',stage>=2?k:k*.38);
    if(stage>=3)glow(c,-34,-17,26,'#ff781f',k);
    if(stage>=4){glow(c,12,-17,22,'#ff791b',k);glow(c,30,-18,29,'#ff8f2a',k)}
    c.restore()
  }
  function gallery(c){
    // A timber balcony over the glasshouse, open to the sky on both ends.
    rect(c,dark,7,42,44,18);
    for(let y=45;y<60;y+=4){
      rect(c,shade,8,y,42,3);rect(c,wood,9,y,40);
      rect(c,oak,44,y,6)
    }
    for(const x of [10,44]){
      rect(c,dark,x,10,5,49);rect(c,oak,x+1,12,3,46);rect(c,copper,x+2,12,1,45)
    }
    for(let j=0;j<4;j++){
      const x=10-j*3,y=1+j*3,w=38+j*6;
      rect(c,dark,x-1,y,w,5);rect(c,'#414863',x,y+1,w-2,3);rect(c,'#7375a0',x+1,y+1,w-4)
    }
    board(c,0,13,56,4);board(c,6,42,46,5);
    for(let x=8;x<=48;x+=5)rect(c,oak,x,36,2,6);
    board(c,6,34,46,4);
    for(const x of [18,28,38]){
      const y=x===28?24:26;
      rect(c,dark,x,17,2,y-16);oval(c,dark,x,y,5,6);oval(c,'#b13364',x,y,4,5);
      rect(c,'#fd7493',x-3,y-3,7,6);rect(c,'#ffead1',x-1,y-3,3,5);
      rect(c,gold,x-2,y+4,5);rect(c,copper,x,y+5,1,3)
    }
  }
  function crown(c){
    c.translate(64,100);
    for(const s of [-1,1]){
      for(let i=0;i<10;i++){
        const x=12+s*(3+round(i*2.3+.18*i*i)),y=-89+i*5;
        rect(c,dark,x-5,y,11,7);rect(c,'#415486',x-4,y+1,9,5);rect(c,'#7598b9',x-4,y+1,9,1);
        rect(c,gold,x-3,y+4,7,1);rect(c,pale,x,y+5)
      }
      for(const [x,y,u,v] of [[12,-89,20,-72],[20,-72,33,-54],[33,-54,47,-43],[47,-43,55,-46]]){
        const a=12+s*(x-12),b=12+s*(u-12);
        line(c,ink,a-2,y-2,b-2,v-2,5);line(c,copper,a-1,y-1,b-1,v-1,3);
        line(c,pale,a,y-1,b,v-1)
      }
    }
    poly(c,ink,[1,-96,8,-92,12,-99,16,-92,23,-96,19,-84,5,-84]);
    poly(c,gold,[3,-94,8,-90,12,-97,16,-90,21,-94,18,-85,6,-85]);
    rect(c,oak,5,-87,15,2);oval(c,lake,12,-89,3);oval(c,mint,12,-89,2);rect(c,white,11,-90,2)
    // Matching pennants hang from the two outside corners.
    for(const [x,y] of [[-56,-52],[79,-68]]){
      poly(c,dark,[x-6,y,x+6,y,x+6,y+22,x,y+28,x-6,y+22]);
      poly(c,'#962238',[x-5,y,x+5,y,x+5,y+21,x,y+26,x-5,y+21]);
      rect(c,'#cf3040',x-3,y+1,5,20);
      board(c,x-7,y-1,15,4);
      for(const s of [-1,1]){
        rect(c,copper,x+4*s,y+3,1,18);
        line(c,gold,x+4*s,y+21,x,y+25);
        line(c,gold,x+3*s,y+13,x,y+8);line(c,gold,x+3*s,y+13,x,y+18)
      }
      speck(c,x,y+13,1,pale);rect(c,gold,x,y+26,1,3)
    }
  }
  function trim(c,t,stage,x,y){
    if(stage<7)return;
    c.save();c.translate(x,y);
    if(quiet())t=0;
    if(stage>=9){
      stamp(c,'gallery',57,61,26,-83,gallery);
      for(const u of [44,54,64])glow(c,u,-58,17,'#ff557d',.58+.16*sin(t*2+u))
    }
    if(stage>=10){
      stamp(c,'crown',152,78,-64,-100,crown);
      glow(c,12,-89,18,'#feaf4b',.4);
      if(sin(t*2)>.82)speck(c,13,-91,2,white)
    }
    stamp(c,'bay',46,44,38,-43,bay);
    const k=(t*.23)%1;
    glow(c,61,-25,28,'#62efbc',.14+.06*sin(3*t));
    if(k<.32)speck(c,58+11*k,-37+18*k,1,white);
    if(stage>=8){
      stamp(c,'tower',38,71,-57,-104,belfry);
      hands(c,-39,-62,9,t);
      glow(c,-39,-62,14,'#f6ae44',.3);
      if(sin(t*1.5)>.92)speck(c,-37,-101,2,pale)
    }
    c.restore()
  }
  // The same renderer drives the street, Bram’s plans and the art guide.
  function exterior(c,stage,t,x,y,heat=1,n=.6,smoke=1,power=1){
    if(quiet())t=0;
    if(stage<5){cabin(c,stage,t,x,y,heat);return}
    c.save();c.translate(x+12,y-214);
    if(stage===5)sanctuaryArt.oldLodge(c,t,heat);
    else if(typeof props!=='undefined')props.lodge(c,-12,t,n,smoke,power);
    else drawLodge(c,-12,214,t,n);
    c.restore();
    trim(c,t,stage,x,y)
  }
  function conservatory(c){
    c.translate(3,2);glass(c,60,51);
    for(const x of [7,20,45,54])plant(c,x,47,x<30?-2:2,true);
    for(const x of [2,13,32,40,52])plant(c,x,52,x<30?2:-1,x===32);
    board(c,-1,50,63,5);
    for(const x of [4,56]){
      rect(c,ink,x-2,54,6,4);rect(c,copper,x-1,54,3,3);rect(c,pale,x,54,1,2)
    }
  }
  function studyClock(c){
    c.translate(25,24);
    rect(c,dark,-10,1,21,28);rect(c,wood,-9,1,19,26);rect(c,ink,-7,3,15,22);
    board(c,-12,25,25,5);
    for(const s of [-1,1]){
      line(c,dark,s*14,-10,s*20,-14,4);
      line(c,copper,s*14,-9,s*21,-13,2);
      board(c,s*16-3,-6,7,16);
      rect(c,gold,s*16-1,-5,2,10)
    }
    poly(c,dark,[-20,-11,0,-23,21,-11,0,0]);
    line(c,copper,-17,-12,0,-22,2);line(c,gold,0,-22,17,-12,2);
    rect(c,gold,-1,-21,3,6);rect(c,pale,0,-22,1,3);
    dial(c,0,0,14)
  }
  function inside(c,g,t){
    const stage=g.campaign?.town?.house;
    if(!stage||stage<7)return;
    if(quiet())t=0;
    c.save();
    // The workbench and the upstairs writing desk retain their original
    // silhouettes, so their position still agrees with the walkable floor.
    const desk=g.lodge.items.find(p=>p.kind==='bench');
    if(desk){
      const {x,y}=desk;
      stamp(c,'window',68,62,x-33,y-99,conservatory);
      glow(c,x,y-71,58,'#4fc99c',.23);
      for(let j=0;j<4;j++){
        const u=(t*.22+j*.273)%1;
        glow(c,x+20*sin(5*u+j),y-55-32*u,6,'#ffe761',.5*sin(PI*u))
      }
    }
    const study=g.lodge.items.find(p=>p.kind==='study');
    if(stage>=8&&study){
      const x=study.x,y=study.y-71,u=round(4*sin(PI*t));
      stamp(c,'study',53,56,x-25,y-24,studyClock);
      line(c,copper,x,y+13,x+u,y+21);
      oval(c,dark,x+u,y+21,4);oval(c,copper,x+u,y+21,3);oval(c,gold,x+u,y+20,2);
      rect(c,pale,x+u-1,y+19,2);
      hands(c,x,y,14,t);
      glow(c,x,y,25,'#ff9f41',.28)
    }
    c.restore()
  }

  // The miniature is a live copy of the keeper's lodge. Set it on a
  // drafting table with a ruled grid, plan fasteners and a cutaway base.
  const width=228,height=164,cx=106,cy=134;
  function paper(c){
    rect(c,vertical(c,0,height,[[0,'#122338'],[.58,'#23435a'],[1,'#172638']]),0,0,width,height);
    for(let x=cx%12;x<width;x+=12)rect(c,'#b8deed14',x,0,1,height);
    for(let y=cy%12;y<height;y+=12)rect(c,'#b8deed14',0,y,width);
    for(let x=25;x<width-24;x+=6){
      const h=x%24===1?5:2;
      rect(c,'#8cc3cb88',x,8,1,h);rect(c,'#8cc3cb88',x,height-8-h,1,h)
    }
    for(const x of [11,width-12])for(const y of [11,height-12]){
      oval(c,dark,x,y,5);oval(c,wood,x,y,4);oval(c,copper,x,y-1,3);oval(c,gold,x,y-2,2);
      line(c,wood,x-2,y,x+1,y-3);rect(c,pale,x-2,y-2)
    }
    for(const x of [17,width-18]){
      rect(c,'#8cc3cb88',x,26,1,114);
      for(let k=0;k<20;k++)rect(c,'#8cc3cb88',x-1,26+6*k,k%4?3:6)
    }
    oval(c,'#060d1c94',116,cy+10,94,7);
    rect(c,dark,28,cy,175,5);rect(c,wood,28,cy,175,4);rect(c,gold,29,cy,173);
    board(c,35,cy+3,161,6);
    for(let i=0;i<22;i++){
      const x=40+i*7;
      rect(c,ink,x,cy+5,5,3);rect(c,i%2?oak:wood,x,cy+5,4,2)
    }
  }
  function model(c,stage,t,age){
    stamp(c,'paper',width,height,0,0,paper);
    glow(c,100,80,90,'#527d90',.34);
    exterior(c,stage,t,cx,cy);
    const [x,y]=[[95,115],[106,92],[96,78],[72,116],[136,116],[118,79],
      [107,30],[167,109],[67,72],[160,77],[118,46]][stage];
    if(age<1){
      for(let j=0;j<23;j++){
        const u=clamp((age-(j%3)*.12)*1.32),v=j*2.4;
        if(!u||u>=1)continue;
        const a=x+cos(v)*u*(24+j%5*5),b=y+sin(v)*u*25+18*u*u-12*u;
        glow(c,a,b,6,'#ff8f24',sin(u*PI)*.72);
        speck(c,a,b,j%3?0:1,j%2?gold:white)
      }
    }else if(stage){
      const flash=(sin(2.8*t)+1)*.5;
      glow(c,x,y,29,stage===7?'#44efbf':'#ffc35b',.12+.13*flash)
    }
  }
  function icon(id){
    const z=sheet(20,20);z.canvas.setAttribute('aria-hidden','true');
    if(id==='sticks'){
      for(let i=0;i<3;i++){
        const x=2+i*2,y=13+i*2;
        line(z,dark,x-1,y-2,x+8,y-11,5);line(z,wood,x,y-1,x+9,y-10,3);
        line(z,copper,x,y,x+8,y-9);oval(z,oak,x+1,y,2);rect(z,gold,x,y-1,2,2)
      }
      line(z,dark,6,7,11,12,3);line(z,mint,7,7,12,12)
    }else if(id==='stone'){
      poly(z,dark,[1,11,7,4,15,3,19,10,16,16,4,17]);
      poly(z,'#60728a',[2,11,7,5,14,4,18,10,15,15,5,16]);
      poly(z,'#acbcca',[2,11,7,5,14,4,11,10,8,12]);
      poly(z,'#3a465f',[11,11,14,6,18,10,15,15,9,15]);
      rect(z,white,7,5,5);rect(z,pale,4,9,2)
    }else if(id==='glass'){
      poly(z,ink,[1,10,5,2,16,2,19,10,10,19]);
      poly(z,lake,[2,10,6,3,15,3,18,10,10,18]);
      poly(z,sea,[2,10,6,3,15,3,10,18]);poly(z,mint,[2,10,6,3,11,4,7,10]);
      line(z,white,6,4,14,4);rect(z,mint,3,10,14);speck(z,6,6,2,white)
    }else if(id==='crystal'){
      poly(z,ink,[1,10,4,4,7,7,11,0,15,9,19,8,18,14,9,19,3,16]);
      poly(z,'#973675',[2,10,4,6,8,11,18,9,17,13,9,18,4,15]);
      poly(z,'#f2759f',[6,10,11,2,15,11,9,17]);
      poly(z,'#ffccd4',[7,10,11,2,10,10,9,17]);speck(z,9,6,2,white)
    }else if(id==='slate'){
      for(const y of [11,7]){
        poly(z,dark,[0,y,10,y-6,20,y,20,y+4,10,y+9,0,y+4]);
        poly(z,'#78699a',[1,y,10,y-5,19,y,10,y+5]);
        poly(z,'#424878',[1,y,10,y-4,10,y+4]);
        line(z,copper,1,y+1,10,y+6);line(z,gold,10,y+6,18,y+2)
      }
      speck(z,11,6,2,pale)
    }else{
      oval(z,dark,10,10,9);oval(z,copper,10,10,8);oval(z,gold,10,9,7);
      oval(z,wood,10,10,5);oval(z,lake,10,10,4);
      for(let i=0;i<8;i++){
        const a=i*PI/4;
        rect(z,oak,9+8*cos(a),8+8*sin(a),3,3);rect(z,pale,9+8*cos(a),8+8*sin(a),2,1)
      }
      speck(z,5,5,2,white)
    }
    return z.canvas
  }
  function el(tag,cls,text){
    const node=document.createElement(tag);node.className=cls;
    if(text!==undefined)node.textContent=text;
    if(tag==='button')node.type='button';
    return node
  }
  let animate;
  function paint(dt=0){animate?.(dt)}
  function show(run){
    const g=run.state;
    if(!atDesk(g))return false;
    const town=g.campaign.town,panel=$('panel'),overlay=$('overlay');
    const header=el('div','panelTop'),title=el('h2','','Bram’s workbench'),leave=el('button','dismiss','x');
    const active=()=>atDesk(g)&&panel.firstElementChild===header;
    function back(){if(active())run.close()}
    title.id='panelTitle';leave.setAttribute('aria-label','Close house plans');leave.onclick=back;
    header.append(title,leave);
    const body=el('div','anvilBody'),art=el('div','planDrawing'),info=el('div','anvilInfo');
    const z=sheet(width,height),toggle=el('div','planToggle'),status=el('p','anvilState');
    const step=el('p','planStep');
    z.canvas.setAttribute('aria-hidden','true');status.setAttribute('role','status');
    art.append(z.canvas,toggle);body.append(art,info);panel.className='anvil houseProjects';
    panel.replaceChildren(header,body);
    overlay.dataset.screen='projects';overlay.dataset.shop='';
    overlay.setAttribute('aria-labelledby','panelTitle');
    $('simple').hidden=true;overlay.hidden=panel.hidden=false;
    let stage=0,age=2,t=0;
    function controls(old,next,finished){
      const before=el('button','',finished?'Before':'Your home');
      const after=el('button','',finished?'Restored':'Bram’s plan');
      function select(n){
        stage=n;before.setAttribute('aria-pressed',String(stage===old));
        after.setAttribute('aria-pressed',String(stage===next));
        model(z,stage,t,stage===next?age:2)
      }
      before.onclick=()=>select(old);after.onclick=()=>select(next);
      toggle.replaceChildren(before,after);select(next)
    }
    function update(justBuilt=false){
      const order=quote(g),level=town.house,complete=level===plans.length,done=justBuilt||complete;
      const plan=done?plans[level-1]:order.plan;
      const name=el('h3','anvilName',complete&&!justBuilt?'Your lodge':plan.name);
      const label=done?(complete?'Back to town hall':'Next plan'):plan.button;
      const action=el('button','anvilAction',label);
      step.textContent='House restoration  ·  '+(done?level:level+1)+' / '+plans.length;
      info.replaceChildren(step,name,status);
      controls(done?(justBuilt?level-1:0):level,done?level:level+1,done);
      if(done){
        status.textContent=complete?'All repairs complete':'Work complete';
        info.append(el('p','anvilSaying',justBuilt?plan.done:'A warm glasshouse, a clock to mark the tides and a row of lanterns to guide you home.'))
      }else{
        status.textContent=plan.detail;
        const list=el('div','anvilStock');
        for(const [id,label,have,need,source] of order.stock){
          const row=el('div','anvilRow');
          row.append(icon(id),el('span','',label),el('span',have>=need?'anvilMet':'anvilNeed',have+' / '+need));
          if(have<need)row.append(el('span','anvilSource',source));
          list.append(row)
        }
        info.append(list);
        action.disabled=!order.ready
      }
      action.onclick=()=>{
        if(!active()||action.disabled||town.house!==level||action.parentElement!==info)return;
        if(done){if(complete)back();else update();return}
        if(!run.buildHouse())return;
        age=quiet()?2:0;update(true)
      };
      info.append(action);
      (action.disabled?leave:action).focus({preventScroll:true})
    }
    update();
    animate=dt=>{
      if(!active()){animate=null;return}
      if(quiet()){if(!t&&age>=1)return;t=0;age=2}
      else{t+=dt;age+=dt}
      model(z,stage,t,age)
    };
    return true
  }
  return {plans,quote,build,show,paint,exterior,inside,icon}
})();
