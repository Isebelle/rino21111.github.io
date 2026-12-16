'use strict';
// Sanctuary workshop. All the relief work uses the same dark bronze,
// bright cut edge and red sailcloth as the keeper's first three tools.
const insignia=(()=>{
  const deep='#08131e',dark='#192538',warm='#884837',bronze='#c78547',brass='#f3bc69',cream='#fff0bd',
    silver='#c3e5da',jade='#5fb4a8',aqua='#346466',cord='#a73231',wax='#ee6343';
  let owner;
  const keeper=g=>{owner=g};
  const art=(z,name)=>{const c=z.canvas;c.className=name;c.setAttribute('aria-hidden','true');return c};
  function wing(z,x,y,s){
    for(let i=0;i<3;i++){
      const l=26-6*i,a=y-6+i*4,b=y+i*3;
      poly(z,deep,[x,a+1,x+s*l,a-3,x+s*(l-6),a+3,x+s*4,b+3,x,b+5]);
      poly(z,i===2?bronze:brass,[x,b-3,x+s*l,a-4,x+s*(l-6),a+1,x+s*2,b+1,x,b+2]);
      line(z,cream,x,b-3,x+s*l,a-4);line(z,warm,x+s*4,b+1,x+s*(l-6),a+1);
      if(i===0)line(z,bronze,x+s*9,b-2,x+s*21,a-1)
    }
    const a=x+s*4;
    line(z,brass,a,y+8,a,y+12);rect(z,cream,a,y+13);
    for(const k of [-1,1])line(z,brass,x,y+3+k,x+s*3,y+k)
  }
  function crest(){
    const z=sheet(111,36);
    for(const s of [-1,1]){
      const X=i=>55+s*i;
      line(z,bronze,X(31),17,X(51),17);rect(z,brass,X(54),17);
      for(const i of [37,45])speck(z,X(i),17,i===37?2:1,brass);
      line(z,bronze,X(29),20,X(39),20);
      wing(z,X(8),17,s);
      poly(z,cord,[55,24,X(5),21,X(13),34,X(8),32,X(7),35]);
      line(z,wax,X(5),24,X(12),33)
    }
    oval(z,bronze,55,16,13);oval(z,deep,55,16,12);
    oval(z,aqua,55,16,11);oval(z,'#16434c',55,16,10);
    for(const s of [-1,1])speck(z,55+s*13,17,2,cream);
    // Bell mouth, contrasting arched shadow and the glowing clapper
    oval(z,cream,55,9,2);rect(z,cord,54,9,3,2);
    poly(z,bronze,[46,23,49,19,50,13,53,10,57,10,60,13,61,19,64,23]);
    poly(z,brass,[48,21,50,19,51,13,54,11,56,11,58,14,58,20]);
    rect(z,cream,52,13,2,6);rect(z,warm,59,15,1,5);
    rect(z,warm,48,20,15);rect(z,cream,48,21,15);
    oval(z,deep,55,23,9,2);line(z,brass,47,22,63,22);
    oval(z,wax,55,24,2);rect(z,cream,54,23,2,2);
    speck(z,55,3,3,brass);speck(z,55,3,1,cream);
    return art(z,'bellSeal')
  }
  // Custom small capitals. Taller first and final letters frame the name.
  const letters=[
    '11111111 01100001 01100000 01100010 01111110 01100010 01100000 01100001 11111111',
    '110000011 111000111 011101110 011111110 011010110 011000110 011000110 011000110 111000111',
    '11111100 01100110 01100110 01100110 01111100 01100110 01100110 01100110 11111100',
    '11111111 01100001 01100000 01100010 01111110 01100010 01100000 01100001 11111111',
    '11111100 01100110 01100110 01100110 01111100 01111000 01101100 01100110 11100111',
    '111010111 011010110 011010110 011010110 011111110 011111110 001101100 001101100 001000100',
    '1111 0110 0110 0110 0110 0110 0110 0110 1111',
    '11110000 01100000 01100000 01100000 01100000 01100000 01100001 01100011 11111111',
    '11111100 01100110 01100011 01100011 01100011 01100011 01100011 01100110 11111100'
  ].map(a=>a.split(' '));
  function nameplate(){
    const z=sheet(165,32);
    let x=4;
    for(const [i,rows] of letters.entries()){
      const root=i===0||i===8,top=root?2:6;
      const rise=root?26:19;
      for(const [dx,dy,c] of [[1,4,deep],[0,3,warm],[0,2,bronze],[0,0,null]]){
        for(let j=0;j<rise;j++){
          const row=rows[floor(j*9/rise)];
          for(let k=0;k<row.length;k++){
            if(row[k]==='0')continue;
            rect(z,c||((j===0||row[k-1]!=='1')?cream:j<rise*.5?'#ffedc0':j<rise*.82?'#ffe1a0':'#ffd383'),x+dx+k*2,top+dy+j,2,1)
          }
        }
      }
      if(i===0||i===3){line(z,cream,x+rowWidth(rows)-1,top,x+rowWidth(rows)-1,top-2)}
      x+=rowWidth(rows)+2
    }
    function rowWidth(rows){return rows[0].length*2}
    return art(z,'cutType')
  }
  const stamps={
    compass:'....#.... ....#.... .#..#..#. ...###... ###.#.### ...###... .#..#..#. ....#.... ....#....',
    book:'......... ###...### #..#.#..# #..#.#..# #..#.#..# #..#.#..# #..#.#..# ###.#.### ...###...',
    smith:'....##... ...####.. ..######. ...####.# ....##... ...#..#.. ..#...... .#....... #........',
    armor:'#.......# ##.###.## #.#####.# .##.#.##. .#######. ..#####.. ..#.#.#.. ..#####.. .##...##.',
    pack:'...###... ..#...#.. .#######. .#.....#. #.#####.# ##..#..## ##.###.## ##.....## .#######.',
    bottle:'...###... ...#.#... ...#.#... ..#...#.. .#..#..#. .#######. .##.####. ..#####.. ...###...',
    tower:'.#..#..#. .#######. ..#####.. ..##.##.. ..##.##.. ..#####.. ..#...#.. .##...##. ###...###',
    fire:'.....#... ....##... .#..###.. .##.###.. .######.. ###..###. ##..#.##. .##.#.#.. ..####...',
    helm:'....#.... .#.###.#. ..#...#.. .#..#..#. ##.###.## .#..#..#. ..#...#.. .#.###.#. ....#....',
    sail:'....#.... ...##.... ..###.#.. ..###.##. .####.##. ....#.... ######### .#######. ...###...',
    key:'...###... ..#...#.. ..#.#.#.. ..#...#.. ...###... ....#.... ....###.. ....#.... ....###..',
    flag:'..#...... ..####... ..####### ..######. ..###..## ..#...... ..#...... ..#...... .###.....'
  };
  function hoist(h,mode,name){
    const face=mode==='trade'?({'Armory':'armor','Blacksmith':'smith'})[name]||'bottle':
      ({atlas:'tower',rucksack:'pack',handbook:'book',seaChart:'compass',carpentry:'helm',raidPlan:'flag',
        fireChoice:'fire',seaReturn:'sail','voyage projects':'fire','voyage logbook':'book'})[mode]||'sail';
    const z=sheet(23,29),teal=['compass','book','helm','sail','pack','armor'].includes(face);
    const cloth=teal?'#24655f':'#a43830',shine=teal?'#4faca0':'#e65c42';
    poly(z,deep,[2,3,20,3,20,29,11,24,2,29]);
    poly(z,cloth,[3,3,19,3,19,27,11,22,3,27]);
    rect(z,shine,3,3,3,21);rect(z,'#351d2861',16,3,3,21);
    for(const s of [-1,1]){
      line(z,brass,11,21,11+8*s,26);rect(z,brass,11+7*s,4,1,20);
      oval(z,bronze,11+10*s,3,1);rect(z,cream,11+10*s,2)
    }
    rect(z,bronze,1,3,21,2);rect(z,cream,1,2,21);
    for(const [y,row] of stamps[face].split(' ').entries())for(let x=0;x<9;x++)if(row[x]==='#')rect(z,cream,x+7,y+8);
    const title=h.textContent;
    h.replaceChildren(art(z,'guildFlag'),title)
  }
  function creator(){
    const h=$('nameplate');
    if(h.dataset.cut)return;
    h.dataset.cut='true';h.setAttribute('aria-label','Emberwild');
    h.replaceChildren(nameplate());
    for(const el of document.querySelectorAll('.emblem'))el.replaceChildren(crest())
  }
  function sample(button,kind,color){
    if(button.dataset.sample===kind+color)return;
    button.dataset.sample=kind+color;
    const z=sheet(20,20);
    const hi=ink(color,'#fff7d0',.4),lo=ink(color,'#0e1320',.52);
    const marks={
      eyes:'...000000... .00hhhhh000. 00hh####ll00 0hh#***##ll0 0h##***##ll0 0h##***##ll0 0lh#####lll0 .0ll###lll0. ..00llll00.. ....0000....',
      skin:'....0000.... ..00hhhh00.. .0h#######0. .0h######l0. 0h###*###ll0 0h##***##ll0 .0###*##ll0. .0l#####ll0. ..00llll00.. ....0000....',
      tunic:'...00..00... .0h#0000hl0. 0hh######ll0 0h########l0 0hl######ll0 .00h####l00. ..0h####l0.. ..0bbbbbb0.. ..0h####l0.. ..00000000..',
      cloak:'....0000.... ...0hhhh0... ..0h####l0.. ..0bb*bbb0.. ..0h####l0.. .0hh##l#ll0. .0h###l#ll0. .0h##ll#ll0. 0h##ll##lll0 000000000000',
      hair:'.....00..00. .0000hh00h0. .0hhhh##hl0. 0hh######ll0 0h#####l##l0 0h###llll#l0 0h##ll0ll#l0 0l#ll0.0ll0. .0ll0...00.. ..00........'
    };
    const pattern=marks[kind==='shadeCloth'?'cloak':kind==='mask'?'skin':kind==='charms'?'eyes':kind]||marks.skin;
    const inks={'0':deep,h:hi,'#':color,l:lo,'*':cream,b:bronze};
    for(const [y,row] of pattern.split(' ').entries())for(let x=0;x<row.length;x++)if(inks[row[x]])rect(z,inks[row[x]],x+4,y+5);
    button.replaceChildren(art(z,'dyeSample'))
  }
  // The western quay, seen from the high mooring. The keeper and their
  // outfit are composited anew for every visit, the evening sky is cached.
  let vista;
  function evening(){
    const z=sheet(400,224),r=randomSeed(31415);
    const fill=(c,...p)=>rect(z,c,...p),path=(c,...p)=>poly(z,c,p),stroke=(c,...p)=>line(z,c,...p);
    fill(vertical(z,0,224,[[0,'#081828'],[.32,'#1b414c'],[.54,'#608781'],[.68,'#ebb273'],[.82,'#6d6168'],[1,'#132936']]),0,0,400,224);
    for(let i=0;i<166;i++)fill(i%2?'#ffe6b864':'#85d6d7ae',r(0,400),r(0,110));
    for(const [x,y] of [[36,32],[103,45],[205,32],[132,18],[257,85],[310,42],[80,88],[356,71]]){
      speck(z,x,y,1,'#86c1be');fill(cream,x,y);glow(z,x,y,6,'#54c2cb',.3)
    }
    const arc=(x,y,R,c)=>{
      for(let i=0;i<R*7;i++)fill(c,x+cos(i/R)*R,y+sin(i/R)*R)
    };
    arc(135,104,68,'#f0ca842f');arc(135,104,70,'#f0ca8419');
    arc(135,104,29,'#ffd37e8c');arc(135,104,25,'#fffab643');
    for(const x of [67,106,164,203])speck(z,x,104,2,cream);
    glow(z,135,104,83,'#ffa85e',.45);oval(z,'#ffe3a4',135,104,21);
    oval(z,'#fff4c3',135,102,20,19);glow(z,135,104,36,'#ffe79a',.33);
    fill('#ffebac',124,74,23);speck(z,135,74,3,cream);fill(cream,135,68,1,10);
    for(let i=0;i<33;i++)fill('#ffe4a23d',r(10,270),r(83,137),r(5,45));
    // Distinct cloud banks with a fine rim along the sunset side.
    function clouds(base,pale,shadow,peak){
      const lobes=[];
      for(let x=-9;x<428;){
        const f=r(10,32),y=round(base+r(-6,9)+sin(x*.031-2)*peak);
        lobes.push([x,y,f,r(4,11)]);x+=f*.81
      }
      for(const [x,y,rx,ry] of lobes)oval(z,pale,x,y-1,rx+1,ry);
      for(const [x,y,rx,ry] of lobes){
        oval(z,shadow,x,y,rx+1,ry);fill(shadow,x-rx,y,rx*2+1,224-y);
        for(let k=0;k<4;k++)fill(pale+'59',x+r(-rx,rx),y+r(1,6),r(2,12),1)
      }
    }
    clouds(135,'#ffc980','#947874',7);
    clouds(151,'#ecae77','#576873',13);
    clouds(164,'#cf9768','#354957',10);
    // Chapel island. A lower bell house sits to the west of the beacon.
    function haven(x,y,w,dim){
      const stone=dim?'#465660':'#132b39',edge=dim?'#806664':'#32515a',spire=dim?'#5f5e60':'#0b1c2b';
      path(stone,x-w,y,x+w,y,x+w*.3,y+10,x,y+w*.66,x-w*.41,y+9);
      for(let i=-w;i<w;i+=3){
        const h=round(r(2,6)+r(.2,.72)*(w-abs(i)));
        fill(stone,x+i,y,3,h);if(i%2)fill(edge,x+i,y,1,h*.6)
      }
      function roof(X,W,H,T){
        fill(stone,X-W,y-H,2*W+1,H);fill(edge,X+W-1,y-H,2,H);fill(spire,X-W,y-H,2,H);
        path(spire,X-W-2,y-H,X,y-H-T,X+W+2,y-H);
        stroke(edge,X,y-H-T,X+W+2,y-H);fill(edge,X-W-1,y-H,2*W+3);
        fill(spire,X,y-H-T-4,1,5);
        for(let k=-W+2;k<W;k+=3)for(let j=3;j<H-2;j+=5)fill(r()<.6?brass:edge,X+k,y-j-1,1,2)
      }
      roof(x+9,4,21,11);roof(x-8,5,13,6);roof(x,6,27,14);
      roof(x-15,3,9,7);roof(x+17,4,10,6);roof(x+1,8,9,10);
      fill(spire,x-w-2,y,w*2+4,2);fill(edge,x-w-2,y-1,w*2+4);
      for(let i=-w;i<=w;i+=7)fill(cream,x+i,y-1);
      speck(z,x,y-44,2,cream);glow(z,x,y-44,10,'#66fcf6',.8);
      glow(z,x,y+8,19,'#5acfd6',.55);speck(z,x,y+8,2,silver)
    }
    haven(54,133,22,true);haven(195,139,27,false);haven(340,135,32,true);
    clouds(189,'#958076','#203846',17);
    clouds(208,'#46646b','#0e2232',8);
    for(const [x,y] of [[110,104],[101,99],[114,96],[123,109],[99,103],[149,125],[157,122]]){
      stroke('#352b35',x-2,y-1,x,y);stroke('#352b35',x,y,x+2,y-2)
    }
    // The expedition balloon tracks the beacon.
    const ship=(x,y)=>{
      path(deep,x-22,y-5,x-21,y+5,x-10,y+3,x-9,y-6);
      oval(z,deep,x,y,18,8);oval(z,'#94382d',x,y,17,7);
      oval(z,'#dc6440',x+1,y-2,15,5);oval(z,'#ffa454',x+2,y-4,12,3);
      stroke(cream,x-7,y-6,x+8,y-6);
      for(let k=-1;k<=1;k++){
        stroke(deep,x+k*8,y-6,x+k*11,y);stroke(deep,x+k*11,y,x+k*8,y+6);
        stroke(deep,x+k*9,y+5,x+k*5,y+12)
      }
      fill(deep,x-7,y+10,15,4);fill(bronze,x-6,y+10,12);
      for(let k=-4;k<=5;k+=3)fill(cream,x+k,y+11,2,1);
      fill(deep,x-4,y+14,9);speck(z,x,y,2,cream);glow(z,x,y,7,'#ff8c2a',.7)
    };
    ship(63,67);
    // The walkway, support chains, harbour flags and a lantern.
    function lineSag(a,y,b,v,sag,col){
      for(let j=a;j<=b;j++){const t=(j-a)/(b-a);fill(col,j,lerp(y,v,t)+4*t*(1-t)*sag,1,2)}
    }
    lineSag(-1,0,26,19,5,deep);lineSag(26,19,149,-4,18,deep);
    for(let i=0;i<10;i++){
      const x=32+i*9,t=(x-26)/123,y=round(19-23*t+72*t*(1-t));
      path([cord,bronze,aqua][i%3],x-3,y+1,x+3,y+1,x+1,y+8,x,y+6,x-2,y+9);
      fill(brass,x-2,y+2,5)
    }
    fill(deep,21,5,10,189);fill('#613438',28,8,2,164);fill(bronze,30,23,1,98);
    for(const y of [17,20,70,73,108,130,152]){
      fill('#2e2c37',19,y,14,3);fill('#bb7848',28,y,5)
    }
    path(deep,27,106,51,88,47,85,26,98);
    fill(deep,6,83,53,5);fill(bronze,30,83,27);fill(warm,31,87,22);
    fill(deep,51,86,1,13);fill(deep,48,96,7,3);
    fill(deep,46,99,11,12);fill(deep,45,99,13,2);fill(deep,45,110,13,2);
    fill(wax,47,101,9,8);fill('#ffcf67',48,101,7,7);fill(cream,49,102,5,5);fill(warm,51,101,1,9);
    glow(z,51,105,28,'#ff8632',.7);glow(z,51,105,11,'#ffb83b',.68);
    lineSag(-1,135,68,152,13,deep);lineSag(68,152,120,158,9,deep);
    for(const [x,y] of [[68,148],[120,154]]){
      fill(deep,x-3,y,7,42);fill(warm,x+2,y,1,24);fill(bronze,x-3,y,7);
      fill(bronze,x-2,y+4,5);fill(bronze,x-2,y+6,5)
    }
    for(let x=0;x<142;x+=15){
      fill(deep,x,177,14,7);fill(bronze,x,177,14);fill(warm,x,178,14,2)
    }
    fill(deep,0,182,136,6);fill('#442b33',0,184,131);
    fill(deep,0,188,86,36);fill(deep,110,187,9,37);
    stroke(deep,90,214,118,188,5);
    path(cord,15,88,38,88,38,136,27,125,15,143);
    fill(wax,37,90,1,42);fill('#7f2832',16,89,6,40);
    stroke(brass,16,136,27,121);stroke(brass,27,121,37,131);
    for(const s of [-1,1]){
      stroke(brass,27,96,27+6*s,106);stroke(brass,27+6*s,106,27,116)
    }
    speck(z,27,106,3,cream);
    for(let j=0;j<68;j++){
      const x=r(0,139),h=r(1,11);
      if(x>68&&x<111)continue;
      stroke(j%3?'#16353a':'#3d6353',x,177,x+r(-6,5),177-h);
      if(j%4===0)fill(brass,x,177-h,2)
    }
    return z.canvas
  }
  let liveSky,lastTick;
  // The UI runs its own small ambient loop. A paused claim stays frozen.
  function paint(now){
    if(!liveSky||now-lastTick<80)return;
    lastTick=now;
    const z=liveSky,t=now*.001;
    z.drawImage(vista,0,0);
    if(owner?.look){
      oval(z,deep,96,177,16,2);
      drawHero(z,96,177,t,0,0,1,owner.look,0,owner.equipped,null,{armor:owner.armor,build:owner.build})
    }
    glow(z,51,105,21,'#ff9635',.13+.06*sin(t*4)+.05*sin(t*11));
    for(let j=0;j<17;j++){
      const u=(j*.317+t*(.046+j%4*.01))%1;
      z.globalAlpha=.88*sin(PI*u);
      rect(z,j%3?brass:cream,16+j*7+u*9+sin(t*1.3+j)*4,178-u*70)
    }
    z.globalAlpha=1
  }
  function horizon(full){
    vista??=evening();
    const host=$('horizon');
    if(full){
      liveSky=sheet(400,224);lastTick=-100;
      host.replaceChildren(art(liveSky,'westernSky'));paint(0)
    }else{
      liveSky=null;
      if(host.firstElementChild!==vista)host.replaceChildren(vista)
    }
  }
  function open(mode,name){
    $('overlay').dataset.screen=mode.split(' ')[0];horizon(false);
    $('overlay').dataset.shop=mode==='trade'?name:''
  }
  const shortcuts={'Resume':'Esc','Quest book':'Q','Inventory':'I','Mastery':'K','Field guide':'/','World map':'M','Raid map':'V','Backpack':'Z','Field chart':'V','Journal':'L','Harbor':'T'};
  const signs={'Resume':'right','Continue':'right','Inventory':'bag','Mastery':'mastery','Field guide':'guide','World map':'chart','Raid map':'chart','Field chart':'chart','Backpack':'bag',
    'Sound mix':'sound','Journal':'guide','New keeper':'fire','Abandon claim':'left','Return to town':'left'};
  function waymark(c,label){
    if(label==='Quest book'){c.width=c.height=20;return questBook.icon(c)}
    if(label!=='Harbor'&&label!=='Access & controls')return icon(c,signs[label]||'right');
    c.width=c.height=12;
    const z=c.getContext('2d');
    if(label==='Harbor'){
      rect(z,brass,4,0,4,4);rect(z,deep,5,1,2,2);
      rect(z,brass,5,3,2,9);rect(z,cream,3,4,6,1);
      for(const x of [0,9]){
        rect(z,brass,x,7,3,1);rect(z,cream,x+1,6);
        rect(z,brass,x+1,8,1,2);rect(z,brass,x?7:2,9,3,2)
      }
    }else{
      for(const [x,y] of [[2,1],[7,5],[4,9]]){
        rect(z,bronze,0,y,12,1);rect(z,y===5?jade:brass,x,y-1,3,3);rect(z,cream,x,y-1,2,1)
      }
    }
  }
  function menu(title,box){
    creator();
    $('overlay').dataset.screen='quay';
    horizon(true);
    const h=$('heading');
    if(title==='Emberwild'){
      h.setAttribute('aria-label',title);h.replaceChildren(nameplate())
    }else h.setAttribute('aria-label',title);
    for(const b of box.children){
      const label=b.firstChild?.textContent||b.textContent;
      b.dataset.danger=String(/^(Abandon|Start over|New keeper)/.test(label));
      b.dataset.key=shortcuts[label]||'';
      const c=document.createElement('canvas');c.className='waymark';c.setAttribute('aria-hidden','true');
      waymark(c,label);b.append(c)
    }
  }
  function navigate(e){
    const items=[...$('options').children].filter(el=>!el.disabled);
    if(!items.length)return false;
    if(window.emberPresentation?.navigate(e,items))return true;
    const delta=({ArrowDown:1,ArrowUp:-1,KeyW:-1,KeyS:1})[e.code];
    const key=({KeyI:'I',KeyK:'K',KeyM:'M',KeyV:'V',KeyZ:'Z',Slash:'/',KeyL:'L',KeyT:'T'})[e.code];
    const action=key&&items.find(b=>b.dataset.key===key);
    if(!delta&&!action)return false;
    e.preventDefault();
    if(delta){
      const n=items.indexOf(document.activeElement);
      items[((n<0&&delta<0?0:n)+delta+items.length)%items.length].focus()
    }else if(!e.repeat)action.click();
    return true
  }
  return {keeper,creator,hoist,sample,open,menu,navigate,paint}
})();
