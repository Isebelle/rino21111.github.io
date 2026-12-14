'use strict';
const $=id=>document.getElementById(id);
const icons={
  chart:['....g.......','.gggjggg....','.gppoggpggg.','.gpgolpppcg.','.gcgolcpcpg.','.gpcclpcppg.','.gccplgppgg.','.ggppoglglg.','.gppgojgggg.','.ggggggpppg.','....lgggggg.','......l.....'],
  mastery:[
    '......g......',
    '.....gjg.....',
    '..c...g...c..',
    '.cjc..l..cjc.',
    '..c.l.g.l.c..',
    '.....gjg.....',
    'ggllgjpjgllgg',
    '.g...gjg...g.',
    '..l...g...l..',
    '...ll.l.ll...',
    '.....cjc.....',
    '......c......'],
  jump:['.....p.....','....pjp....','...pjjjp...','..pppjppp..','.pp..j..pp.','.....j.....','.....g.....','.....g.....','..g.....g..','..ggggggg..'],
  use:['.....gg.....','.....pp.....','....gjjg....','....gppg....','..ggpggpgg..','gpppg..gpppg','gpppg..gpppg','..ggpggpgg..','....gppg....','....gjjg....','.....pp.....','.....gg.....'],
  attack:['.........ppp','........ppgp','.......ppgp.','......ppgp..','.....ppgp...','g...ppgp....','gg.ppgp.....','.ggpgp......','..ggg.......','.mg.gg......','gg...gg.....','g...........'],
  mount:['...p..p.....','...ppppp....','..pgpppppg..','..p#ppppppg.','.ppppggpppp.','ppppgp.gpppg','ppggp..gpppp','pg....gppppp','.....gpppppg','....gpppppg.','...ggggggg..'],
  dodge:['........g...','........gg..','...p....ggg.','..pp...gggg.','.pp...gggggg','pppppppppppp','.pp...gggggg','..pp...gggg.','...p....ggg.','........gg..','........g...'],
  heart:[
    '..###..###..',
    '.#ooo##ooo#.',
    '#ojjjooorrr#',
    '#ojjrrrrrrr#',
    '#orrrrrrrrb#',
    '#rrrrrrrrbb#',
    '.#rrrrrrbb#.',
    '..#rrrrbb#..',
    '...#rrbb#...',
    '....#bb#....',
    '.....##.....'],
  bag:[
    '....####....','...#gllg#...','..########..','.#lgggggll#.','#lglllllllg#','#llmmmmmmll#',
    '#ummlgglmmu#','#umlljjllmu#','#ulu####ulu#','#mugllllgum#','.#mmmmmmmm#.','..########..'],
  potion:[
    '....####....','....#gl#....','...#pccp#...','....#cc#....','...#pccc#...','..#pjrrrc#..',
    '.#pjooorrb#.','.#jooorrrb#.','.#porrrrbb#.','.#crrrbbbc#.','..#cbbbbc#..','...######...'],
  coin:[
    '....####....','..##jggg##..','.#jjgggggo#.','.#jggllggo#.','#jggljglggo#','#jggljglggo#',
    '#gggljglglo#','.#gggjgglo#.','.#oggggllo#.','..##oooo##..','....####....'],
  meal:['...r....r...','....r..r....','...o....o...','..########..','.#ggoggggo#.','#pppppppppp#',
    '.#cddddddc#.','.#ccdddcdc#.','..#ccdddc#..','...#cccc#...','...######...'],
  sound:[
    '......#.....',
    '.....#p#..#.',
    '....#pp#..p#',
    '.###ppp#p..p',
    '#pppppp#.p.p',
    '#pppppp#.p.p',
    '#pppppp#.p.p',
    '#gggppp#p..p',
    '.###gpp#..p#',
    '....#gp#..#.',
    '.....#g#....',
    '......#.....'],
  full:[
    '............',
    '.pppp..pppp.',
    '.pppp..pppp.',
    '.pp##..##pp.',
    '.pp......pp.',
    '.##......##.',
    '............',
    '.pp......pp.',
    '.pp......pp.',
    '.pppp..pppp.',
    '.pppp..pppp.',
    '.####..####.'],
  small:[
    '............',
    '...pp..pp...',
    '...pp..pp...',
    '.pppp..pppp.',
    '.pppp..pppp.',
    '.####..####.',
    '............',
    '.pppp..pppp.',
    '.pppp..pppp.',
    '...pp..pp...',
    '...pp..pp...',
    '...##..##...'],
  pause:[
    '............',
    '..ppp..ppp..',
    '..ppp..ppp..',
    '..ppp..ppp..',
    '..ppp..ppp..',
    '..ppp..ppp..',
    '..ppp..ppp..',
    '..ppp..ppp..',
    '..ppp..ppp..',
    '..ggg..ggg..',
    '..###..###..',
    '............'],
  left:['.....pp..','....ppp..','...ppp...','..ppp....','.ppp.....','..ppp....','...ppp...','....ppp..','.....pp..'],
  fire:['.......o.......','.......oo......','......ooo......','......orro.....','...o.oorroo....','...ooorogoo....','..oooggoogo.o..','..ooggpgggooo..','.roggpppgggoo..','.roggppppggor..','..rogppppgor...','..roogppggor...','...roogggor....','....rroorr.....','......rr.......']
};
icons.right=icons.left.map(s=>s.split('').reverse().join(''));
icons.mute=icons.sound.map((s,i)=>s.slice(0,8)+(['....','....','....','p..p','.pp.','.pp.','p..p','....'][i]||'....'));
icons.lost=icons.heart.map(s=>s.replace(/[jorb]/g,'d'));
function icon(el,name){
  const grid=icons[name],colors={'#':'#1d1226',o:'#ff8036',g:'#ffc05a',l:'#c8753b',m:'#7b3827',u:'#542837',j:'#ffefc3',r:'#fa3c3b',b:'#aa1531',p:'#fff2c6',c:'#8edbf4',d:'#5a3748'};
  const w=el.width=grid[0].length,h=el.height=grid.length,z=el.getContext('2d');
  grid.forEach((s,y)=>[...s].forEach((u,x)=>{if(u!=='.')rect(z,'#251429',x,y+1)}));
  grid.forEach((s,y)=>[...s].forEach((u,x)=>{if(u!=='.')rect(z,colors[u],x,y)}));
}
document.querySelectorAll('[data-icon]').forEach(el=>icon(el,el.dataset.icon));
const ui={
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
      el.margin=Math.min(width/2,el.halfWidth+8)
    }
    const left=(round(clamp(x,el.margin,width-el.margin))-el.halfWidth)+'px',top=round(y)+'px';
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
  floatRewards(dt,cam){
    if(!this.rewards.length)return;
    for(let i=this.rewards.length-1;i>=0;i--){
      const o=this.rewards[i],k=(o.age+=dt)/1.24;
      if(k>=1){o.item.remove?.();this.rewards.splice(i,1);continue}
      const x=(.5+(o.x-cam)/W)*innerWidth;
      const y=(offset+159-19*k-i*10)/H*innerHeight;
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
    box.firstElementChild.focus({preventScroll:true})
  },
  label(id,text,image){
    const el=$(id);el.setAttribute('aria-label',text);
    if(el.dataset.glyph!==image){icon(el.firstElementChild,image);el.dataset.glyph=image}
  }
};
ui.life(3,3);

