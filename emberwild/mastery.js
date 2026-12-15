'use strict';
// The game stays in the existing paused character mode throughout a tab
// change. Browsing never mutates the build. Only the separate action buys.
function masteryView({open,el,btn,illustrate}){
  const {nodes,width,height}=masteryArt,remember=new WeakMap();
  // Show the cumulative talent bonus, independent of gear and other buffs.
  // Single-rank effects already describe the complete unlock in the book.
  const bonuses={
    0:['Finisher damage',1],1:['Damage per burn pulse',1],
    2:['Damage against foes below 30% health',1],3:['Focus on a finisher hit',3],
    6:['Perfect counter damage',2],7:['Hearts restored per draught',1],
    8:['Protection after taking a hit',.15,'s'],9:['Focus on a perfect dodge',5],
    12:['Air strike damage',1],13:['Dodge recovery time',-8,'%'],
    14:['Dash attack damage',2],15:['Cinder per seam',1]
  };
  const empowered=[
    'Deal 15 damage and ignite foes within 195 steps.',
    'Raise two shields, stagger nearby foes for 1s, heal two hearts and gain 2s of safety.',
    'Strike up to three foes twice for 7 damage each hit. Gain 5s haste and reset your dodge.'
  ];
  function benefit(n,rank,enhanced){
    const bonus=bonuses[n.id];
    if(!bonus)return el('p','talentDesc',enhanced?empowered[n.p]:n.desc);
    const [stat,step,unit='']=bonus;
    const show=i=>(i&&step>0?'+':'')+Number((step*i).toFixed(2))+unit;
    const summary=el('p','talentDesc',stat),line=el('span','talentGain');
    if(rank<n.max){
      line.append(el('span','gainCurrent',show(rank)),el('span','gainArrow','→'),el('span','gainNext',show(rank+1)));
      line.setAttribute('aria-label','Current bonus '+show(rank)+'. Next rank '+show(rank+1))
    }else line.textContent=show(rank);
    summary.append(line);
    return summary
  }
  function nearest(id,code){
    const [dx,dy]={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[code];
    let best=id,weight=Infinity;
    for(const n of nodes){
      const x=n.x-nodes[id].x,y=n.y-nodes[id].y,along=x*dx+y*dy,across=abs(y*dx-x*dy);
      if(along<=0||across>along*1.25)continue;
      const cost=along+across*1.5;
      if(weight>cost){best=n.id;weight=cost}
    }
    return best
  }
  return function mastery(run,showSkill){
    const g=run.state,api=run.growth;
    const [sky,side,refreshTabs]=open(run,'Mastery','mastery');
    const heads=el('div','pathNames'),board=el('div','starMap'),tip=el('span','starTip');
    const reduced=(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
    if(Number.isInteger(showSkill)&&nodes[showSkill])remember.set(g,showSkill);
    let selected=remember.get(g)??6*Math.max(0,g.build.art);
    let map=masteryArt.poster(g),hover=-1,burst=-1,last=0;
    const text=(s,cls)=>el('span',cls,s);
    const free=p=>nodes.find(n=>n.p===p&&!n.art&&n.need<=api.points(p)&&api.rank(n.id)<n.max)?.id??18+p;
    const cap=paths.map(b=>b.skills.reduce((total,s)=>total+s[1],0));
    const headings=paths.map((path,p)=>{
      const total=text('','pathCount');
      const button=btn('',()=>{
        const id=free(p);select(id);buttons[id].focus({preventScroll:true})
      },'pathName');
      button.style.setProperty('--tint',path.tint);
      const head=el('span','pathHeading');
      head.append(text(path.name,'pathTitle'),total);
      button.append(head,text(['Fire and finishers','Guards and counters','Speed and foraging'][p],'pathRole'));
      heads.append(button);
      return {button,total}
    });
    sky.append(heads,board);
    board.setAttribute('role','group');board.setAttribute('aria-label','Talent paths');
    tip.hidden=true;tip.setAttribute('aria-hidden','true');
    illustrate(board,width,height,(z,t)=>{
      last=t;
      masteryArt.frame(z,t,map,selected,hover,burst<0?-1:t-burst,reduced.matches)
    });
    const buttons=nodes.map(node=>{
      const {id,x,y}=node;
      const button=btn('',()=>select(id),'starNode');
      button.setAttribute('data-talent',String(id));
      button.style.left=x*100/width+'%';button.style.top=y*100/height+'%';
      button.onkeydown=ev=>{
        if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(ev.code))return;
        ev.preventDefault();
        const next=nearest(id,ev.code);
        if(next===id)return;
        select(next);buttons[next].focus({preventScroll:true})
      };
      button.onpointerenter=ev=>{
        if(ev.pointerType==='touch')return;
        hover=id;
        const spent=api.points(node.p),needed=node.need-spent;
        const hint=needed>0?needed+' more '+(needed===1?'rank':'ranks'):node.art?
          (g.build.art===node.p?'Attuned':'Field art'):api.rank(id)+' / '+node.max;
        tip.replaceChildren(text(node.name,'tipName'),text(hint,'tipStatus'));
        tip.style.left=clamp(x/width*100,14,86)+'%';
        tip.style.top=(y+(y<48?39:-39))/height*100+'%';
        tip.style.color=paths[node.p].tint;tip.hidden=false
      };
      button.onpointerleave=button.onpointercancel=()=>{
        if(hover===id){hover=-1;tip.hidden=true}
      };
      board.append(button);return button
    });
    board.append(tip);
    const info=el('div','talentInfo'),order=el('div','talentOrder'),alt=el('div','artLink'),
      footer=el('div','masteryFoot');
    info.setAttribute('aria-live','polite');info.setAttribute('aria-atomic','true');
    side.append(info,order,alt,footer);

    function select(id){
      if(id!==selected)audioEngine.play('click');
      selected=id;remember.set(g,id);hover=-1;tip.hidden=true;burst=-1;sync()
    }
    function update(pulse){
      map=masteryArt.poster(g);burst=pulse?last:-1;
      sync()
    }
    function sync(){
      refreshTabs();
      const n=nodes[selected],p=n.p,title=paths[p],total=api.points(p);
      const attuned=g.build.art===p,unlocked=total>=3;
      const rank=n.art?+unlocked:api.rank(n.id),locked=total<n.need,maxed=rank===n.max;
      for(const [j,{button,total:label}] of headings.entries()){
        button.setAttribute('aria-pressed',String(p===j));
        button.dataset.attuned=String(g.build.art===j);
        const count=api.points(j);
        label.textContent=count+' / '+cap[j];
        button.setAttribute('aria-label',paths[j].name+' · '+count+' invested'+(g.build.art===j?' · Attuned':''))
      }
      for(const skill of nodes){
        const {id,art,p,need,max,name,desc}=skill,b=buttons[id],chosen=id===selected;
        const state=api.points(p)<need?'Needs '+need+' ranks in '+paths[p].name:
          art?(g.build.art===p?'Attuned':'Unlocked'):'Rank '+api.rank(id)+' of '+max;
        const effect=art&&api.rank(p*6+5)?empowered[p]:desc;
        b.setAttribute('aria-label',name+' · '+state+'. '+effect);
        b.setAttribute('aria-pressed',String(chosen));
        b.tabIndex=chosen?0:-1
      }
      side.style.setProperty('--tint',title.tint);
      const enhanced=n.art&&api.rank(p*6+5)>0;
      const kind=enhanced?'Enhanced art':n.art?'Field art':n.i===5?'Capstone':'Rank '+rank+' / '+n.max;
      const heading=el('div','talentHeading');
      heading.append(el('div','talentMeta',title.name+'  ·  '+kind),el('h3','talentName',n.name));
      const art=el('div','talentMedal');art.append(masteryArt.emblem(n));
      const summary=benefit(n,rank,enhanced);
      info.replaceChildren(art,heading,summary);
      const missing=n.need-total;
      const gate=locked?'Invest '+missing+' more '+(missing===1?'rank':'ranks')+' in '+title.name+'.':
        n.art?(attuned?'Cast with X at full focus.':api.safe()?'One field art can be active.':'Attune at the Sanctuary.'):
        maxed?'':g.points?'1 skill point':'Gain a level for 1 skill point.';
      const label=locked?'Locked':n.art?(attuned?'Attuned':'Attune'):maxed?'Max rank':rank?'Rank up':'Learn';
      const action=btn(label,()=>{
        if(selected!==n.id||g.mode!=='bag')return;
        if(n.art?api.attune(p):api.rank(n.id)===rank&&api.train(n.id)){
          update(true);
          (order.firstElementChild.disabled?buttons[n.id]:order.firstElementChild).focus({preventScroll:true})
        }
      },'textAction talentBuy');
      action.disabled=locked||(n.art?attuned||!api.safe():maxed||!g.points);
      action.setAttribute('aria-label',label+' · '+n.name+(gate?' · '+gate:''));
      order.replaceChildren(action,text(gate,'talentCost'));
      if(!n.art){
        const link=btn('',()=>{select(18+p);buttons[18+p].focus({preventScroll:true})},'fieldChoice');
        const icon=sheet(24,24);drawMasteryIcon(icon,18+p);
        icon.canvas.setAttribute('aria-hidden','true');
        const copy=el('span','fieldCopy');
        copy.append(text(title.art,'fieldTitle'),text(attuned?'Attuned  ·  X':unlocked?'Field art unlocked':'Field art  ·  '+total+' / 3 ranks','fieldState'));
        if(!unlocked){
          const marks=el('span','fieldRanks');
          marks.setAttribute('aria-hidden','true');
          for(let i=0;i<3;i++)marks.append(el('i',total>i?'filled':''));
          copy.append(marks)
        }
        link.append(icon.canvas,copy,text('→','fieldArrow'));
        link.setAttribute('aria-label','Inspect '+title.art+' field art');
        alt.replaceChildren(link)
      }else{
        alt.replaceChildren(el('p','focusNote','Strikes and perfect dodges build focus.'))
      }
      const reset=btn('Reset points',()=>{
        if(!reset.dataset.armed){
          reset.dataset.armed='1';reset.textContent='Refund all?';
          status.textContent='Stats and talents';return
        }
        if(api.refund()){
          selected=p*6;remember.set(g,selected);update(false);buttons[selected].focus({preventScroll:true})
        }
      },'vLink resetMastery');
      const status=text('Level '+g.level,'masteryLevel');
      footer.replaceChildren(status);
      if(api.safe()&&g.points<g.level-1)footer.append(reset)
    }
    sync();
    buttons[selected].focus({preventScroll:true})
  }
}
