'use strict';
// Preferences belong to this browser, separately from any hero.
// Standalone scenes follow the device and never open the campaign's storage.
window.gameAccess=(()=>{
  const keyName='emberwild-access-v1';
  const defaults={reduced:false,shake:1,soft:false,vivid:false,repeat:true};
  const prefs={...defaults};
  const device=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
  const listeners=new Set();
  const motion={
    get matches(){return prefs.reduced||!!device?.matches},
    addEventListener(event,fn){if(event==='change')listeners.add(fn)},
    removeEventListener(event,fn){if(event==='change')listeners.delete(fn)},
    addListener(fn){listeners.add(fn)},removeListener(fn){listeners.delete(fn)}
  };
  let prior=motion.matches,persist=false,blocked=false,menu=null;
  function sync(){
    const flags=typeof document!=='undefined'&&document.documentElement?.dataset;
    const calm=motion.matches;
    if(flags){
      for(const [name,on] of Object.entries({calm,soft:prefs.soft||calm,vivid:prefs.vivid})){
        if(on)flags[name]='';
        else delete flags[name]
      }
    }
    if(calm!==prior){
      prior=calm;
      for(const fn of listeners)fn.call(motion,{type:'change',matches:calm,target:motion})
    }
    menu?.update()
  }
  if(device?.addEventListener)device.addEventListener('change',sync);
  else device?.addListener?.(sync);
  sync();
  function init(save){
    persist=save===true;
    blocked=false;
    Object.assign(prefs,defaults);
    if(persist){
      let raw;
      try{raw=localStorage.getItem(keyName)}catch{blocked=true}
      if(raw){
        let data;
        try{data=JSON.parse(raw)}catch{}
        if(data)for(const k of Object.keys(defaults)){
          if(k==='shake'?[0,.5,1].includes(data[k]):typeof data[k]==='boolean')prefs[k]=data[k]
        }
      }
    }
    sync()
  }
  function apply(){
    if(persist){
      try{localStorage.setItem(keyName,JSON.stringify(prefs));blocked=false}catch{blocked=true}
    }
    sync()
  }

  // The second layer uses shapes as well as colour. Read the live cast data,
  // not the sprite bounds, so openings in patterns stay in exactly the same place.
  function cues(c,g,cam,width){
    if(!prefs.vivid||!g.floor)return;
    const raid=g.drop?.raid,town=raid?.town;
    const ground=218+(town?.lane==='spire'&&!raid.defense?Math.round(town.foundry?.rise||0):0);
    const floorAt=encounters.road(g,cam,ground);
    const ink='#09071c',paper='#ffffff',low='#65ffed',high='#ff78aa';
    function bar(color,x,y,w,h){
      c.fillStyle=color;c.fillRect(x,y,w,h)
    }
    function arrow(x,y,dir){
      for(const edge of [1,0]){
        const w=2+2*edge,col=edge?ink:paper;
        for(let i=0;i<3;i++){
          const a=2*i;
          for(const side of [-1,1]){
            bar(col,x+(dir?-a*dir:a*side)-edge,y+(dir?a*side:a)-edge,w,w)
          }
        }
      }
    }
    function mark(m){
      const x=Math.round(m.x-cam),r=Math.round(m.r);
      if(Math.abs(x)>width/2+r+24)return;
      if(m.v){
        const d=Math.sign(m.v);
        arrow(x+4*d,floorAt(x)-32,d);arrow(x-2*d,floorAt(x)-32,d);
        return
      }
      const tall=encounters.column(m),color=tall?high:low;
      // Preserve the original windup meter at ground level.
      encounters.bands(floorAt,x-r-1,r*2+3,(u,v,w)=>bar(ink,u,v+2,w,6));
      encounters.bands(floorAt,x-r,r*2+1,(u,v,w)=>bar(color,u,v+3,w,4));
      for(let i=0;i<r*2-1;i+=7)bar(ink,x-r+i,floorAt(x-r+i)+3,2,4);
      if(!tall){arrow(x-1,floorAt(x)-13,0);return}
      for(const d of [-1,1]){
        const edge=x+r*d,base=floorAt(edge),top=base-(m.height||72);
        for(let y=base-5;y>=top;y-=10){
          bar(ink,edge-2,y,5,8);bar(color,edge-1,y+1,3,6)
        }
        arrow(edge+8*d,top+6,d)
      }
    }
    c.save();
    for(const e of g.enemies){
      if(e.gone||e.hp<=0||!e.cast)continue;
      for(const m of e.cast.marks)if(!(e.cast.type==='call'&&m.lag))mark(m)
    }
    for(const h of g.hazards)if(!h.spent&&(h.v||h.age<.19))mark(h);
    const s=town?.royal;
    if(s&&!s.spent){
      const age=s.age-s.time;
      if(s.finale){
        if(age<0)for(const m of s.marks)mark(m)
      }else if(s.echo){
        if(age>=0&&!s.broken)for(const d of [-1,1])mark({x:s.marks[0].x+s.echo.reach*d,r:s.echo.r,v:d})
      }else if(s.id===1){
        if(age<s.hot)for(const d of [-1,1]){
          const x=s.shoal+d*s.safe,end=cam+d*width/2;
          if((end-x)*d>0)mark({style:'dash',x:(x+end)/2,r:Math.abs(x-end)/2})
        }
      }else for(const m of s.marks){
        if((!m.delay||age>=.16)&&age<m.delay+s.hot)mark(m)
      }
    }
    c.restore()
  }

  // At 2x each solid square stays on the same grid as the mixer icons.
  const icons={
    reduced:['...aaa','..abb','..ab...b','.abb..bbb','.abb...b','.aabb','..aabbbbba','...aaaaaa'],
    shake:['...bbbbbb','..b......b','a.b.aa...b.a','a.b.a.aa.b.a','a.b...aa.b.a','..b......b','...bbbbbb'],
    soft:['.....a','....ab','...abb','..abbbbba','.aaabbba','....bba','...bba','...ba','..a'],
    vivid:['....aaaa','..aabbbbaa','.abbb..bbba','abb.a..a.bba','.abb.aa.bba','..aabbbbaa','....aaaa'],
    repeat:['.......a','..bbbbbaa','.ba....aaa','.b.....a','.b........b','...a......b','..aaa....ab','...aabbbbb','....a']
  };
  function icon(parent,id){
    const image=node(parent,'canvas');
    image.width=image.height=14;
    image.setAttribute('aria-hidden','true');
    const pen=image.getContext('2d'),rows=icons[id];
    const dx=Math.floor((14-Math.max(...rows.map(r=>r.length)))/2),dy=Math.floor((14-rows.length)/2);
    rows.forEach((row,y)=>[...row].forEach((p,x)=>{
      if(p==='.'){return}
      pen.fillStyle=p==='b'?'#fff1c1':id==='shake'||id==='soft'?'#ef925a':'#70d1bc';
      pen.fillRect(x+dx,y+dy,1,1)
    }))
  }

  const controls=[
    ['Move','A / D','Stick / D-pad'],
    ['Jump','W','A'],
    ['Descend','S','D-pad down'],
    ['Sprint','Shift','LB'],
    ['Dash','Space','B'],
    ['Attack','J / click','X'],
    ['Art','X','RT','mastery'],
    ['Potion','C','LT','healing'],
    ['Use','E','Y'],
    ['Loot','Z','RB','pack'],
    ['Backpack','Z','Y away from objects','pack'],
    ['Mount','R','L stick press','horse'],
    ['Raid map','V','R stick press','map'],
    ['Journal','L','D-pad up','journal'],
    ['Inventory','I','View','inventory'],
    ['Pause','Esc','Start'],
    ['Skip ride','Enter','Start','map'],
    ['Rotate item','R','X in pack','pack'],
    ['Mastery','K','X in inventory','mastery']
  ];
  function node(parent,tag,name,txt){
    const el=document.createElement(tag);
    if(name)el.className=name;
    if(txt)el.textContent=txt;
    parent.append(el);
    return el
  }
  function button(parent,name,text,fn){
    const b=node(parent,'button',name,text);
    b.type='button';b.onclick=fn;
    return b
  }
  function guide(content,g){
    const knows=id=>!g?.campaign||typeof campaign==='undefined'||campaign.has(g,id);
    const table=node(content,'table');
    const head=node(node(table,'thead'),'tr');
    for(const label of ['Action','Keyboard','Controller'])node(head,'th','',label).scope='col';
    const body=node(table,'tbody');
    for(const [action,code,pad,feature] of controls){
      if(feature&&!knows(feature))continue;
      const tr=node(body,'tr');
      node(tr,'th','',action).scope='row';node(tr,'td','',code);node(tr,'td','',pad)
    }
    node(content,'p','','Use the left stick or D-pad to move, A to choose and B to go back. Cycle with LB / RB. Scroll with the right stick.');
    node(content,'p','','In the lodge, climb with D-pad up or down and press Y at the door to leave.'+
      (knows('pack')?' Hold RB to gather loot.':'')+(knows('inventory')?' B exits shops.':''));
    node(content,'p','',(knows('map')?'M opens the world map. ':'')+(knows('harbor')?'T opens the Harbor at home. ':'')+
      'N toggles sound and F toggles full screen.');
    node(content,'p','','With high contrast, jump over the low stripes. Move outside the tall rails. Paired arrows show which way a shot travels.')
  }

  function hide(){
    if(!menu)return;
    const {el,game,wasInert,from}=menu;
    menu=null;
    el.remove();
    if(game)game.inert=wasInert;
    from?.focus?.({preventScroll:true})
  }
  function open({g,close}={}){
    hide();
    const game=document.getElementById('game'),wasInert=game?.inert,from=document.activeElement;
    const el=node(document.body,'section');
    el.id='accessMenu';
    el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
    el.setAttribute('aria-label','Access and controls');
    if(game)game.inert=true;
    const sheet=node(el,'div','accessSheet');
    const head=node(sheet,'div','accessHead');
    node(head,'h2','','Access & controls');
    const tabs=node(head,'div','accessTabs');
    const settings=button(tabs,'','Settings',()=>show(false));
    const bindings=button(tabs,'','Controls',()=>show(true));
    const choices=node(sheet,'div','accessChoices');
    const rows=[
      ['reduced','Reduced motion','Limit animation and turn off shake.'],
      ['shake','Screen shake','Camera movement on impact.'],
      ['soft','Reduce flashes','Soften hits and screen flashes.'],
      ['vivid','High contrast','Brighten text and mark danger zones.'],
      ['repeat','Hold to attack','Keep attacking while held.']
    ].map(([id,label,hint])=>{
      const b=button(choices,'accessChoice','',()=>adjust(id,1));
      icon(b,id);
      const copy=node(b,'span');
      node(copy,'span','accessLabel',label);
      const note=node(copy,'span','accessHint',hint);
      const value=node(b,'span','accessValue');
      b.dataset.setting=id;
      return {b,id,hint,value,note,label}
    });
    const controlsPage=node(sheet,'div','accessGuide');
    guide(controlsPage,g);
    const foot=node(sheet,'div','accessFoot');
    const reset=button(foot,'accessReset','Reset',()=>{
      if(menu?.el!==el)return;
      Object.assign(prefs,defaults);apply();
      status.textContent='Settings reset. '+status.textContent
    });
    reset.setAttribute('aria-label','Reset access settings');
    const status=node(foot,'span','accessStatus');
    status.setAttribute('role','status');
    const back=button(foot,'accessBack','Back',dismiss);
    function dismiss(){
      if(menu?.el!==el)return;
      hide();close?.()
    }
    function show(help){
      choices.hidden=reset.hidden=help;
      controlsPage.hidden=!help;
      settings.setAttribute('aria-pressed',String(!help));
      bindings.setAttribute('aria-pressed',String(help));
      update()
    }
    function update(){
      for(const {b,id,note,hint,value,label} of rows){
        const driven=motion.matches&&(id==='soft'||id==='shake');
        const v=driven?(id==='soft'?true:0):prefs[id];
        if(driven&&document.activeElement===b)rows[0].b.focus();
        b.disabled=driven;
        note.textContent=driven?'Set by reduced motion.':id==='reduced'&&!v&&device?.matches?'Device requests reduced motion.':hint;
        value.textContent=id==='reduced'&&!v?'System':id==='shake'?v*100+'%':v?'On':'Off';
        b.setAttribute('aria-label',label+', '+value.textContent+'. '+note.textContent);
        if(id!=='shake'&&id!=='reduced')b.setAttribute('aria-pressed',String(v))
      }
      status.textContent=controlsPage.hidden?(!persist||blocked?'This session only':'Saved on this device'):'Scroll with right stick or PgDn'
    }
    function adjust(id,by){
      if(menu?.el!==el)return;
      if(id==='shake')prefs.shake=(prefs.shake+1.5+by*.5)%1.5;
      else prefs[id]=!prefs[id];
      apply()
    }
    function key(ev){
      const code=ev.code||ev.key;
      if(code==='KeyF'||code==='KeyN')return false;
      const focus=document.activeElement;
      const vertical=code==='ArrowUp'||code==='ArrowDown';
      const tabs=vertical?[choices.hidden?bindings:settings]:[settings,bindings];
      const list=[...tabs,...(choices.hidden?[]:[...rows.map(r=>r.b),reset]),back].filter(b=>!b.disabled);
      const i=list.indexOf(focus);
      const scroll=choices.hidden?controlsPage:choices;
      if(code==='Escape'){
        ev.preventDefault();if(!ev.repeat)dismiss()
      }else if(['ArrowUp','ArrowDown','Tab'].includes(code)){
        ev.preventDefault();
        const step=code==='ArrowUp'||code==='Tab'&&ev.shiftKey?-1:1;
        list[(Math.max(0,i)+step+list.length)%list.length].focus()
      }else if(code==='ArrowLeft'||code==='ArrowRight'){
        ev.preventDefault();
        if(!ev.repeat){
          if(focus===settings||focus===bindings){
            const target=code==='ArrowLeft'?settings:bindings;
            target.focus();target.click()
          }else if(focus?.dataset?.setting)adjust(focus.dataset.setting,code==='ArrowRight'?1:-1)
        }
      }else if(['PageUp','PageDown','Home','End'].includes(code)){
        ev.preventDefault();
        const step=Math.max(32,scroll.clientHeight-32);
        scroll.scrollTop=code==='Home'?0:code==='End'?scroll.scrollHeight:scroll.scrollTop+(code==='PageUp'?-step:step)
      }else if(['Enter','NumpadEnter','Space'].includes(code)){
        ev.preventDefault();
        if(!ev.repeat)list[Math.max(0,i)].click()
      }
      return true
    }
    menu={el,game,wasInert,from,key,update};
    show(false);settings.focus()
  }

  return {init,motion,cues,open,hide,key:ev=>menu?.key(ev)??false,
    get shake(){return motion.matches?0:prefs.shake},
    get soft(){return motion.matches||prefs.soft},
    get vivid(){return prefs.vivid},
    get repeat(){return prefs.repeat}}
})();

