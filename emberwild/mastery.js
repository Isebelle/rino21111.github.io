'use strict';
// The game stays in the existing paused character mode throughout a tab
// change. Browsing never mutates the build. Only the separate action buys.
function masteryView({open,el,btn,illustrate}){
  const {nodes,width,height}=masteryArt,remember=new WeakMap();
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
  return function mastery(run){
    const g=run.state,api=run.growth;
    const [sky,side,refreshTabs]=open(run,'Mastery','mastery');
    const heads=el('div','pathNames'),board=el('div','starMap'),tip=el('span','starTip');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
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
      button.append(text(path.name,'pathTitle'),total);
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
        hover=id;tip.textContent=node.name;
        tip.style.left=clamp(x/width*100,14,86)+'%';
        tip.style.top=(y+(y<39?33:-32))/height*100+'%';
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
        const count=api.points(j);
        label.textContent=count+' / '+cap[j];
        button.setAttribute('aria-label',paths[j].name+' · '+count+' invested'+(g.build.art===j?' · Attuned':''))
      }
      for(const skill of nodes){
        const {id,art,p,need,max,name,desc}=skill,b=buttons[id],chosen=id===selected;
        const state=api.points(p)<need?'Needs '+need+' ranks in '+paths[p].name:
          art?(g.build.art===p?'Attuned':'Unlocked'):'Rank '+api.rank(id)+' of '+max;
        b.setAttribute('aria-label',name+' · '+state+'. '+desc);
        b.setAttribute('aria-pressed',String(chosen));
        b.tabIndex=chosen?0:-1
      }
      side.style.setProperty('--tint',title.tint);
      const kind=n.art?'Field art':n.i===5?'Capstone':'Rank '+rank+' / '+n.max;
      const heading=el('div','talentHeading');
      heading.append(el('div','talentMeta',title.name+'  ·  '+kind),el('h3','talentName',n.name));
      const art=el('div','talentMedal');art.append(masteryArt.emblem(n));
      const summary=el('p','talentDesc',n.desc);
      info.replaceChildren(art,heading,summary);
      const missing=n.need-total;
      const gate=locked?'Invest '+missing+' more '+(missing===1?'rank':'ranks')+' in '+title.name+'.':
        n.art?(attuned?'Cast with X at full focus.':api.safe()?'One field art can be active.':'Attune at the Sanctuary.'):
        maxed?'':g.points?'Costs 1 skill point.':'Gain a level for a skill point.';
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
