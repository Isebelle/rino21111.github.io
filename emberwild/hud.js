'use strict';
const $=id=>document.getElementById(id);
// Sky dock marks. Each stamp has the same one-pixel ink cut and a single
// light source from the upper left. Brass fittings, a jade compass and the
// rolled red watch blanket carry through to the menu tabs.
const iconInks={
  '#':'#0a1120',n:'#192636',d:'#314052',s:'#667576',c:'#abb9a6',
  t:'#225565',v:'#369383',a:'#83dcc2',i:'#dcffdb',
  b:'#563334',l:'#94543b',o:'#c07a44',g:'#ecb867',y:'#ffdb89',p:'#fff1c4',w:'#ffffeb',
  m:'#6e2738',r:'#bc3543',f:'#fd6050',h:'#ff9862'
};
const icons={
  // A waxed leather pack. Twin straps fasten the rolled watch blanket.
  bag:[
    '.....yggl.....',
    '....g#..#l....',
    '.ffgffffffgfr.',
    'hfrpfrfrrryrrm',
    'frrorrrrmmoomm',
    '.mmlmmmmmmlmm.',
    '.gygggggggogl.',
    '.goloooooolol.',
    'glggoyyygooolo',
    'olloooyooolllb',
    'gbblly#ylllbob',
    'lbgllygglllbol',
    '.bogllooolllb.',
    '..bbbbbbbbbb..'
  ],
  // A rolled sea chart, breaking waves and a red destination cross.
  chart:[
    '..........yyy.',
    '..ppppppppgywg',
    '.pwyyyyyyygogl',
    '.pytvvyyygybb.',
    '.pyyyaayryry..',
    '.pyyygyyyrgy..',
    '.yygyyygryry..',
    '.yyygogyyygg..',
    '.yvylyyyvagg..',
    '.yaayvaayygg..',
    '.yyyyygggggg..',
    'gyyyyyyyyyyyo.',
    'poooooooooogo.',
    '.llolooolllb..'
  ],
  // The rose of the Mastery wheel with four ivory points.
  mastery:[
    '.......w.......',
    '.......p.......',
    '..a..ggpgg..a..',
    '...yg..y..og...',
    '...g..wpv..o...',
    '..g..twpvt..o..',
    '..g.wpytypv.o..',
    'wpppyytiwyypppw',
    '..o.vpytygv.o..',
    '..o..tvpgt..o..',
    '...l..vpg..o...',
    '...ol..y..lo...',
    '..v..ooyoo..v..',
    '.......g.......',
    '.......o.......'
  ],
  potion:[
    '.....yygo.....',
    '.....goll.....',
    '....wipayy....',
    '.....atvt.....',
    '....ggyggg....',
    '...pwyattfr...',
    '..piaatttfrt..',
    '.wiihhhffmmtv.',
    '.wphfffrfrfma.',
    '.ihrfffffrrmt.',
    '.affffrrrmmmt.',
    '..vfrrrmmrrv..',
    '...atrrrmvt...',
    '....vaaatv....'
  ],
  heart:[
    '.hhh..hff.',
    'hwwffhfffr',
    'fwpffffrrr',
    'hfffffrrrm',
    'fffffrrrrm',
    '.ffrrrmmm.',
    '..frrrmm..',
    '...rrmm...',
    '....mm....'
  ],
  lost:[
    '.sss..sss.',
    'sdddsdddds',
    'sdnnndnnnd',
    'sdnnnnnnnd',
    'sdnnnnnnnd',
    '.sdnnnnnd.',
    '..sdnnnd..',
    '...sdnd...',
    '....sd....'
  ],
  coin:[
    '...pyyg...',
    '.pwyggggl.',
    '.yglgglog.',
    'pyggllgool',
    'pggl##lgol',
    'yggl##ygol',
    'ggogyyggol',
    '.oggggyyo.',
    '.loooogol.',
    '...lll....'
  ],
  guide:[
    '..ggyyyyyyygo.',
    '.oypappppppyb.',
    '.oovvvvvvvvto.',
    '.gytttaigttto.',
    '.oyvtypypyvtl.',
    '.oyvtgttppvtl.',
    '.oyvtttygtttl.',
    '.oyvttypvtttl.',
    '.gyvttttttttl.',
    '.oyvttypvtttl.',
    '.oytttttttttl.',
    '.gpyyygyggggb.',
    '.oppppprrpgyo.',
    '..llloofroll..'
  ],
  meal:[
    '....p....p....',
    '...y....g.....',
    '....y....g....',
    '...........lg.',
    '....ggg..opy..',
    '..yvofyolpyo..',
    '.gioggvgplool.',
    'pwppppppppppyg',
    'ytavvvvvvvvvyl',
    '.piayppypaayl.',
    '.tvayggogvavt.',
    '..ttaaaaavtt..',
    '....tttttt....',
    '....yggggl....'
  ],
  fire:[
    '.......p......',
    '......yh......',
    '.....yhh......',
    '.....yff..h...',
    '...h.gff..hh..',
    '..hgyyhhffgf..',
    '..fhygppgfhr..',
    '.fghgpppygfff.',
    '.hygppwppygfr.',
    '.hygpwwwpygf..',
    '..fygpwpgyhr..',
    '..rfypppyfr...',
    '...mrggyfm....',
    '.....rrr......'
  ],
  // A brass speaking trumpet and a pair of chiseled toggles.
  sound:[
    '.....y......',
    '....yp...a..',
    '...gyp..a.v.',
    'gyggyp...a.v',
    'pyyypw...a.v',
    'ggggyp...a.v',
    'lllogp..a.v.',
    '...log...v..',
    '....lg......',
    '.....o......'
  ],
  full:[
    'pygg..ggyp',
    'yg......gy',
    'gg......gg',
    'go......og',
    '..........',
    '..........',
    'go......og',
    'gg......gg',
    'yg......gy',
    'pygg..ggyp'
  ],
  pause:[
    '.pyg..pyg.',
    '.pyg..pyg.',
    '.pyg..pyg.',
    '.pyg..pyg.',
    '.pyg..pyg.',
    '.pyg..pyg.',
    '.pyg..pyg.',
    '.pyg..pyg.',
    '.ggg..ggg.',
    '.ooo..ooo.'
  ],
  left:[
    '......yy.',
    '.....ypp.',
    '....yppg.',
    '...yppg..',
    '..yppg...',
    '.yppg....',
    '.gppg....',
    '..gppg...',
    '...gppg..',
    '....gppg.',
    '.....gpp.',
    '......gg.'
  ],
  jump:[
    '......pp......',
    '.....pyyp.....',
    '....pyyyyp....',
    '...pyyyyyyp...',
    '..pyoggggoyp..',
    '.og..gpyo..go.',
    '.....gpyo.....',
    '.....gpyo.....',
    '.....gayo.....',
    '.....vyv......',
    '..av..a...va..',
    '...av....va...',
    '....vaaaav....'
  ],
  use:[
    '.......p......',
    '....pp.pypp...',
    '....py.pygp.p.',
    '....py.pygy.yp',
    '....py.pygy.yp',
    '....pygyygygyp',
    '.pp.pyygyygyyg',
    'pyygpyyyyygygo',
    '.pyygyyyyyyygo',
    '..gyyyyyyyygo.',
    '...ogggggggo..',
    '....ooooooo...',
    '....aaayavv...',
    '....vvvgvtt...'
  ],
  attack:[
    '............wp',
    '...........wpa',
    '..........wpa.',
    '.........wpa..',
    '........wpa...',
    '.p.....wpa....',
    '.yg...wpa.....',
    '..yg.wpa......',
    '...ypga.......',
    '...garo.......',
    '..fggoyo......',
    '.rgr..gyo.....',
    'yg.....ol.....',
    'gl............'
  ],
  mount:[
    '....p...p.....',
    '....yp.yp.....',
    '...ppppyggg...',
    '...pyyyygyyg..',
    '..py#yyogygyg.',
    '.pyyyyor.goyyg',
    'pyyyyog..goygg',
    'gygyoo...ygogg',
    'o#goo...ygoggg',
    'oyo....ygooygo',
    '......ygooygoo',
    '.....gggoygool',
    '....ggooogoool',
    '...ollllllllb.'
  ],
  dodge:[
    '............aa',
    '.........aaai.',
    '......aaippaa.',
    '.....aapppya..',
    '.....apppga...',
    'aa..aapgyaa...',
    '...avpyaa.....',
    '....ayaaa.....',
    'aaaygaa.......',
    '..yo..........',
    '.yo...........',
    'oo............'
  ]
};
icons.right=icons.left.map(s=>[...s].reverse().join(''));
icons.small=[
  '..gy..yg..',
  '..gy..yg..',
  'gggy..yggg',
  'oyyp..pyyo',
  '..........',
  '..........',
  'oyyp..pyyo',
  'gggy..yggg',
  '..gy..yg..',
  '..gy..yg..'
];
icons.mute=icons.sound.map((s,i)=>s.slice(0,7)+(['.....','.....','h...h','.f.f.','..f..','.f.f.','r...r'][i]||'.....'));
function icon(el,name){
  const grid=icons[name];
  el.width=grid[0].length+2;el.height=grid.length+2;
  const z=el.getContext('2d');
  grid.forEach((s,y)=>[...s].forEach((u,x)=>{
    if(u!=='.'){rect(z,iconInks['#'],x,y+1,3,1);rect(z,iconInks['#'],x+1,y,1,3)}
  }));
  grid.forEach((s,y)=>[...s].forEach((u,x)=>{if(u!=='.')rect(z,iconInks[u],x+1,y+1)}));
}
document.querySelectorAll('[data-icon]').forEach(el=>icon(el,el.dataset.icon));
const guideMark=document.createElement('canvas');
icon(guideMark,'guide');$('lodgeGuide').replaceChildren(guideMark);
const ui={
  // Ship and home stores share the same stamps and column order as the
  // chart. Rebuild a row only on changes to that store, even during combat.
  cargo(g,claims,stores){
    const hold=$('emberCount'),home=$('homeStock'),d=g.drop,raid=d?.raid;
    const manifest=(el,source,label)=>{
      const stamp=[source.embers,source.wood,source.food].join('/');
      if(el.dataset.stamp===stamp)return;
      const name=document.createElement('span');name.className='cargoLabel';name.textContent=label;
      el.replaceChildren(name,stores(source));el.dataset.stamp=stamp
    };
    home.hidden=!!g.floor&&!raid||g.campaign?.stage<3;
    if(!home.hidden)manifest(home,g.realm,'Home');
    hold.hidden=!d;
    if(raid)manifest(hold,raid,'Hold');
    else if(d){
      const count=d.cinders+' Cinders  ·  '+d.pack.used+'/'+claims.space(d.kit)+(d.ward?'  ·  Ward':'');
      if(hold.dataset.stamp!==count){
        hold.dataset.stamp=count;hold.textContent=count
      }
    }
  },
  // Coordinates are relative to the scene or lodge containing the text.
  // Cache the width while tracking the object so camera movement never
  // triggers a layout measurement on every frame.
  prompt(id,label,key,x,y,width,available=!!key){
    const el=$(id);
    if(!label){if(!el.hidden)el.hidden=true;return}
    const name=$(id+'Name'),hint=$(id+'Key');
    if(el.hidden||name.textContent!==label||hint.textContent!==key||
        el.disabled===available||el.viewWidth!==width||el.viewHeight!==innerHeight){
      el.hidden=false;name.textContent=label;hint.textContent=key;
      el.disabled=!available;el.classList.toggle('inReach',available);
      if(key)el.setAttribute('aria-keyshortcuts',key);else el.removeAttribute?.('aria-keyshortcuts')
      el.viewWidth=width;el.viewHeight=innerHeight;
      el.halfWidth=round((el.offsetWidth||0)/2);
      el.topMargin=(el.offsetHeight||0)+4;
      el.margin=Math.min(width/2,el.halfWidth+8)
    }
    const left=(round(clamp(x,el.margin,width-el.margin))-el.halfWidth)+'px',top=round(Math.max(el.topMargin,y))+'px';
    if(el.style.left!==left)el.style.left=left;
    if(el.style.top!==top)el.style.top=top
  },
  // Advance rewards with the game clock and snap each frame to the pixel grid.
  rewards:[],
  collect(x,coins,xp,cinder=false,parts=[]){
    const item=document.createElement('span');
    if(coins){
      item.textContent='+'+coins;
      const gold=document.createElement('canvas');icon(gold,cinder?'fire':'coin');item.append(gold)
    }
    if(xp){const blue=document.createElement('i');blue.textContent='+'+xp+' XP';item.append(blue)}
    for(const [id,n] of parts){
      const part=document.createElement('i');part.className='salvage';part.textContent='+'+n;
      part.append(regalia.icon('material',id));item.append(part)
    }
    $('rewards').append(item);
    this.rewards.push({item,x,age:0})
  },
  floatRewards(dt,cam,g){
    if(!this.rewards.length)return;
    for(let i=this.rewards.length-1;i>=0;i--){
      const o=this.rewards[i],k=(o.age+=dt)/1.24;
      if(k>=1){o.item.remove?.();this.rewards.splice(i,1);continue}
      const x=(.5+(o.x-cam)/W)*innerWidth;
      const lift=g&&typeof terrain!=='undefined'?terrain.at(g,o.x):0;
      const y=(offset+159-lift-19*k-i*10)/H*innerHeight;
      o.item.style.transform='translate('+round(x)+'px,'+round(y)+'px)';
      o.item.style.opacity=String(Math.min(1,4*(1-k)))
    }
  },
  life(hp,max){
    const hearts=$('hearts');
    if(hearts.lastHP===hp&&hearts.children.length===max)return;
    while(hearts.children.length>max)hearts.children[hearts.children.length-1].remove();
    for(let i=0;i<max;i++){
      let el=hearts.children[i];
      if(!el){el=document.createElement('canvas');hearts.append(el)}
      const name=i<hp?'heart':'lost';
      if(el.dataset.health!==name){icon(el,name);el.dataset.health=name}
    }
    hearts.lastHP=hp;
    hearts.dataset.critical=String(hp>0&&hp<=Math.max(1,Math.floor(max*.2)));
    hearts.setAttribute('aria-label','Player health '+hp+' of '+max);
  },
  menu(title,description,options){
    $('panel').hidden=true;$('simple').hidden=false;$('overlay').setAttribute('aria-labelledby','heading');
    $('overlay').hidden=false;$('heading').textContent=title;
    $('details').innerHTML=description;
    let box=$('options');box.replaceChildren();
    for(let [label,action,hint] of options){
      let b=document.createElement('button');b.type='button';b.textContent=label;
      if(hint){let p=document.createElement('small');p.textContent=hint;b.append(p)}
      b.onclick=action;box.append(b)
    }
    $('overlay').scrollTop=0;
    if(typeof insignia!=='undefined')insignia.menu(title,box);
    box.firstElementChild.focus({preventScroll:true})
  },
  label(id,text,image){
    const el=$(id);el.setAttribute('aria-label',text);
    if(el.dataset.glyph!==image){icon(el.firstElementChild,image);el.dataset.glyph=image}
  }
};
ui.life(3,3);

