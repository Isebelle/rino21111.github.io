'use strict';
// Read from the same campaign snapshot as the road signs. Nothing in the
// book writes progress or keeps an independent log in the save.
const questBook=(()=>{
  let open;
  const el=(tag,cls,text)=>{
    const n=document.createElement(tag);
    n.className=cls;
    if(text!==undefined)n.textContent=text;
    if(tag==='button')n.type='button';
    return n
  };
  const quiet=()=>!!(globalThis.gameAccess?.motion?.matches??globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  function icon(canvas){
    const c=canvas.getContext('2d');
    c.clearRect(0,0,20,20);
    rect(c,'#211929',2,2,16,16);rect(c,'#211929',3,1,14,18);
    rect(c,'#a65340',3,2,14,16);rect(c,'#fbd887',4,14,13,3);
    rect(c,'#fff5ce',5,15,12);rect(c,'#442236',3,2,14,12);
    rect(c,'#ae4e45',4,2,13,11);rect(c,'#d97850',4,2,12);
    rect(c,'#773742',6,3,1,10);rect(c,'#ffc771',4,3,1,10);
    for(const y of [4,10])rect(c,'#ffe49e',2,y,4);
    poly(c,'#ffce6c',[8,8,11,6,12,3,13,6,16,8,13,9,12,12,11,9]);
    rect(c,'#fff8b8',11,7,3,2);
    rect(c,'#3e2832',9,15,5,4);rect(c,'#46a69d',10,15,3,4);rect(c,'#8ce3be',10,15,1,4);
    rect(c,'#211929',11,18)
  }
  // Tiny woodcuts for the right leaf, rendered once per selection. Keep
  // the moving pollen and the lights separate from the landscape.
  function miniature(id){
    const c=sheet(228,54),r=randomSeed(439),house=id.startsWith('house');
    const sea=id==='ship'||id==='flight'||id.startsWith('island');
    const cave=id==='stone',king=id==='king',bridge=id==='bridge',pip=id==='pip';
    const sky=pip?['#253553','#685379','#d48262']:sea?['#497094','#eba28b','#ffdf9e']:cave?['#332941','#96635e','#f0a763']:
      king?['#433859','#8a7598','#e5a07d']:['#649ba7','#b3d6b1','#fff1b0'];
    rect(c,vertical(c,0,39,[[0,sky[0]],[.56,sky[1]],[1,sky[2]]]),0,0,228,54);
    const sun=king?73:144;
    oval(c,'#ffdd9660',sun,16,14);oval(c,'#ffefad',sun,16,9);oval(c,'#fff5c4',sun,16,7);
    for(let i=0;i<32;i++)rect(c,'#fff9ce65',r(0,223),r(4,35),r(3,25),r(1,2));
    // Broken cliff profiles, with a continuous cloud bank below them.
    for(let a=0;a<2;a++){
      const col=sea?['#9c7280','#6b536d']:king||cave?['#785c72','#493e5b']:['#7caa93','#477e7c'];
      for(let x=-20;x<250;x+=r(13,33)){
        const h=r(6,22)+a*5;
        poly(c,col[a],[x-10,44,x+5,h+7,x+13,h,x+19,h,x+36,44]);
        line(c,'#ffc47b55',x+13,h,x+6,h+7)
      }
      rect(c,'#ffde8d68',0,33+a*4,228,8)
    }
    for(let i=0;i<60;i++){
      const x=r(0,228),y=r(39,54);
      oval(c,sky[i%2+1],x,y,r(4,20),r(2,6))
    }
    function pine(x,y,h,col,light){
      rect(c,col,x-1,y-h,2,h);
      for(let i=0;i<3;i++){
        const top=y-h+i*h*.21,w=(.14+i*.04)*h,b=top+h*.42;
        poly(c,col,[x,top,x-w,b,x,b-2,x+w,b]);
        const side=x<114?1:-1;
        poly(c,light,[x,top,x+side*w,b,x+side*w*.36,b-3,x+side*w*.26,b,x,b-5]);
        line(c,'#f8e69b44',x,top,x+side*w,b-1)
      }
    }
    function island(x,y,w){
      poly(c,'#3e344d',[x-w,y,x+w,y,x+w*.7,y+w*.37,x+w*.26,y+w*.49,x,y+w*.91,x-w*.76,y+w*.49]);
      for(let i=-w;i<w;i+=3)rect(c,'#6b4853',x+i,y,2,r(1,3+(w-abs(i))*.44));
      rect(c,'#d6a659',x-w,y-2,w*2,2);
      rect(c,'#ffe09b',x-w,y-2,w*2);
      for(let i=-w;i<w;i+=4){
        const h=r(3,8);rect(c,'#433552',x+i,y-h-2,4,h);rect(c,'#f0b976',x+i+1,y-h,1,2)
      }
    }
    if(sea){
      for(const [x,y,w] of [[30,24,16],[185,28,22],[56,37,11],[145,39,9]]){
        island(x,y,w);rect(c,'#44324c',x,y-w*.72,4,w*.65);
        poly(c,'#3d2d48',[x-2,y-w*.71,x+2,y-w,x+6,y-w*.71])
      }
      const ship=sheet(220,160);
      ship.translate(110,154);
      sanctuaryArt.airship(ship,r);
      c.drawImage(ship.canvas,81,3,66,48)
    }else{
      for(let x=0;x<235;x+=r(4,10))pine(x,r(34,45),r(12,27),king?'#4a4a62':'#35665f','#e1b97456');
      const dark=cave?'#312637':king?'#252a42':'#1c4145',moss=cave?'#9b7358':king?'#805b78':'#6f9856';
      for(let x=0;x<228;x++){
        if(bridge&&x>72&&x<155)continue;
        const y=41-((x-114)/35)**2+sin(x*.14)*1.5;
        rect(c,dark,x,y,1,22);rect(c,moss,x,y,1,r(2,6));
        rect(c,king?'#eba15f':'#e4c467',x,y-r(0,3),1,r(1,4))
      }
      for(let i=0;i<20;i++){
        const edge=r(0,64),x=i%2?228-edge:edge;
        pine(x,42,r(28,66)-edge*.35,dark,moss)
      }
      if(cave){
        for(let i=0;i<28;i++){
          const x=r(-40,40);oval(c,i%3===1?'#443951':'#59465c',114+x,39,r(7,15),r(8,38-abs(x)*.54))
        }
        oval(c,'#211e32',114,38,16,21);
        for(const x of [95,128]){
          rect(c,'#47252f',x,17,6,25);rect(c,'#a46141',x,17,4,25);
          rect(c,'#e2a455',x,17,1,25);rect(c,'#60353b',x-1,31,7,3)
        }
        rect(c,'#61353a',91,13,46,6);rect(c,'#d28343',91,13,46,3);rect(c,'#ffda78',91,13,46);
        for(let i=0;i<6;i++)rect(c,'#a76145',105-i*2,37+i*i*.6,18+i*4,2);
        for(const x of [109,118])line(c,'#bfa997',x,36,x+(x<114?-11:11),53,2);
        for(const x of [105,122]){
          rect(c,'#ef7341',x,27,3,5);rect(c,'#fff6aa',x+1,26,1,5);glow(c,x+1,29,15,'#ff8436',.76)
        }
      }else if(bridge){
        for(let x=69;x<=159;x+=4){
          const y=34-((x-114)/16)**2;
          rect(c,'#452737',x,y,4,4);rect(c,'#e8a354',x,y,3,2);
          rect(c,'#795043',x,y-8,4);
          if((x-69)%12===0)rect(c,'#5d3334',x,y-9,2,11)
        }
        for(const x of [69,157]){
          rect(c,'#492932',x,14,4,26);rect(c,'#d48a42',x,14,1,25);
          rect(c,'#ffb55b',x-1,11,6,4);rect(c,'#fff39e',x,10,4,4)
        }
      }else if(king){
        oval(c,'#28243d',114,43,26,3);oval(c,'#36264c',114,33,19,12);
        oval(c,'#1baaaf',114,32,17,11);oval(c,'#58ecd7',113,30,15,9);
        oval(c,'#b4fae6',106,26,4,2);oval(c,'#efe7a2',123,32,1);
        for(const x of [108,118]){
          rect(c,'#302748',x,31,2,4);line(c,'#302748',x-1,29+(x>110),x+2,29+(x<110),2)
        }
        poly(c,'#bc5f36',[102,10,109,16,114,6,119,16,126,10,123,24,105,24]);
        poly(c,'#ffd062',[102,10,110,17,114,8,118,17,126,10,122,22,106,22]);
        rect(c,'#ffeba1',105,21,18);oval(c,'#bf4546',114,18,2,3);rect(c,'#ffed9a',113,16,2)
      }else if(pip){
        for(const x of [75,111,146]){
          const y=x===111?20:9;
          line(c,'#532837',x,0,x,y);
          glow(c,x,y+8,26,'#f65443',.65);
          rect(c,'#613437',x-5,y-1,11,20);rect(c,'#e99755',x,y+20,1,8);
          oval(c,'#db4730',x,y+8,9,8);oval(c,'#f98d39',x,y+8,7,8);
          oval(c,'#ffe277',x,y+8,4,8);
          for(const j of [3,8,13])rect(c,'#b350315e',x-7,y+j,15)
        }
      }else if(house){
        const level=Number(id.slice(5));
        const wide=level>=3,h=level>=5?18:11,w=wide?19:13;
        rect(c,'#503239',114-w,40-h,w*2,h);rect(c,'#bf8350',116-w,40-h,w*2-4,h);
        if(level>=2){
          rect(c,'#6e3a33',121,23-h,5,19);
          rect(c,'#ad5244',120,22-h,7,2)
        }
        for(let y=42-h;y<40;y+=3)rect(c,'#9c623f',115-w,y,w*2-2);
        for(const x of [103,121]){
          rect(c,'#663737',x,33,5,6);rect(c,'#ffcf60',x+1,34,3,4)
        }
        rect(c,'#613535',111,31,6,10);
        poly(c,'#532735',[109-w,42-h,114,26-h,119+w,42-h]);
        poly(c,level===10?'#596789':'#b24937',[109-w,40-h,114,25-h,119+w,40-h]);
        line(c,'#ffd775',109-w,40-h,114,25-h);line(c,'#ffae58',114,25-h,119+w,40-h);
        if(level>=4){
          rect(c,'#87442a',108,30,12,2);rect(c,'#f3ae49',108,29,12);
          rect(c,'#ffdd75',115,36);rect(c,'#442935',107,39,14,2)
        }
        if(level>=5)oval(c,'#ffcd65',114,34-h,2);
        if(level>=6){
          rect(c,'#4e3132',114,1,1,8);
          poly(c,'#bb3a37',[114,1,103,1,106,3,103,5,114,5])
        }
        if(level>=7){
          rect(c,'#43313b',133,29,15,12);rect(c,'#7dbbac',134,29,13,10);
          for(let x=136;x<148;x+=4)rect(c,'#34615b',x,29,1,11);
          line(c,'#fff5b3',133,28,148,31,2)
        }
        if(level>=8){
          rect(c,'#583333',86,16,12,25);poly(c,'#732a2c',[83,16,92,6,101,16]);
          oval(c,'#f4ae4f',92,21,4);line(c,'#563138',92,21,92,18);rect(c,'#563138',92,21,3)
        }
        if(level>=9)for(let x=134;x<149;x+=5){
          rect(c,'#734234',x,23,1,6);oval(c,'#ffb125',x,26,1,2);rect(c,'#fffdeb',x,26)
        }
      }else{
        // A pollarded willow, twigs and a little trail through the ferns.
        poly(c,'#b28852',[95,54,137,39,146,39,130,54]);
        for(let i=0;i<15;i++)rect(c,'#ffe593',r(120,136),r(42,52),r(1,5));
        for(const x of [68,85,165]){
          const col='#553a32';
          poly(c,col,[x-11,43,x-4,36,x-2,10,x+4,10,x+6,36,x+13,43]);
          line(c,'#a46f45',x+3,14,x+4,38,2);
          for(let i=0;i<8;i++){
            const dx=r(-21,21),y=r(-3,18);
            line(c,col,x,25,x+dx,y,2);oval(c,'#365e40',x+dx,y,12,8);
            oval(c,i%2?'#6e974c':'#98af52',x+dx,y-3,11,6);
            oval(c,'#caca64',x+dx+4,y-7,7,2)
          }
        }
        rect(c,'#633f32',98,36,13,8);oval(c,'#cd8748',104,36,7,2);oval(c,'#edc270',104,36,5,1);
        line(c,'#412b2b',107,47,122,43,2);line(c,'#b7793b',107,47,122,43);
        line(c,'#714437',114,45,117,41)
      }
      for(let i=0;i<45;i++){
        const x=r(0,bridge?64:83),y=r(40,53);oval(c,i%3?dark:moss,i%2?x:228-x,y,r(2,8),r(2,6))
      }
      for(let i=0;i<90;i++){
        const dx=r(0,bridge?65:84),x=i%2?dx:228-dx,y=r(40,54);
        line(c,moss+'99',x,y,x+2,y-2);
        if(i%4===0)rect(c,king?'#f45d68':'#ffce63',x,y-3,2,2)
      }
    }
    return c.canvas
  }

  // A little pen-and-ink drawing in the unused space under a short index.
  function sketch(){
    const c=sheet(133,70),ink='#77412b',r=randomSeed(535);
    oval(c,'#bb642a',79,21,13);
    for(let i=0;i<27;i++)rect(c,'#baa16a',r(6,120),r(13,32),r(4,21));
    for(let i=0;i<2;i++){
      const x=34-i*7,y=10+i*5;
      line(c,ink,x-4,y-2,x,y);line(c,ink,x,y,x+4,y-3)
    }
    for(const x of [26,35,41,47,83,91,99,104]){
      const h=r(12,28);
      rect(c,ink,x,34-h,1,h);
      for(let i=0;i<4;i++){
        const y=34-h+i*h*.18;
        line(c,ink,x,y,x-i-2,y+5);line(c,ink,x,y,x+i+2,y+5)
      }
    }
    rect(c,ink,54,24,21,10);rect(c,'#f3d599',56,26,17,7);
    poly(c,ink,[49,25,64,13,79,25,70,24]);
    for(let x=56;x<=70;x+=7)rect(c,ink,x,27,3,4);
    rect(c,ink,63,29,3,5);rect(c,ink,69,14,3,7);
    for(let x=16;x<=114;x++){
      const h=1+sin((x-16)*PI/98)*(13+5*sin(x*.32)+r(0,3));
      rect(c,ink,x,33+sin(x*.2),1,r(2,4));
      const root=x+(65-x)*.18;
      if(x%3||x%5===0)line(c,ink,x,36,root,h+36);
      if(x%5===0)line(c,ink,root,36+h,root+1,36+h+r(3,8))
    }
    for(const x of [11,115])for(const y of [20,40]){
      rect(c,ink,x,y,7);rect(c,ink,x+3,y-3,1,7)
    }
    c.canvas.setAttribute('aria-hidden','true');
    return c.canvas
  }

  function show(run){
    const g=run.state;
    if(g.mode!=='quests')return false;
    const entries=foundations.journal(g);
    const pages=[entries.filter(q=>!q.done),entries.filter(q=>q.done)];
    const panel=$('panel'),overlay=$('overlay');
    const index=el('div','qbIndex'),leaf=el('div','qbLeaf'),header=el('div','qbHead');
    const cover=sheet(20,20).canvas,title=el('h2','','Quest book');
    cover.setAttribute('aria-hidden','true');icon(cover);title.id='panelTitle';
    header.append(cover,title);
    const tabs=el('div','qbTabs'),list=el('div','qbList'),leave=el('button','qbClose dismiss','x');
    leave.setAttribute('aria-label','Close quest book (Q)');
    const active=()=>g.mode==='quests'&&panel.firstElementChild===index;
    leave.onclick=()=>{if(active()){open=null;run.close()}};
    const bookmarks=['Current','Completed'].map((name,i)=>{
      const b=el('button','qbTab',name);
      b.append(el('span','',pages[i].length));
      b.onclick=()=>{if(active())turn(i)};
      tabs.append(b);
      return b
    });
    index.append(header,tabs,list,sketch());
    const landscape=sheet(228,54),notes=el('div','qbNotes');
    landscape.canvas.setAttribute('aria-hidden','true');
    notes.setAttribute('aria-live','polite');notes.setAttribute('aria-atomic','true');
    leaf.append(landscape.canvas,notes);
    panel.className='questBook';panel.replaceChildren(index,leaf,leave);
    overlay.dataset.screen='quests';overlay.dataset.shop='';
    overlay.setAttribute('aria-labelledby','panelTitle');
    $('simple').hidden=true;overlay.hidden=panel.hidden=false;
    let tab,rows,image,frame,time;
    const pos=[0,0];
    function paint(dt){
      if(!image||!active())return;
      const next=quiet()?0:floor((time+=dt)*8);
      if(frame===next)return;
      frame=next;
      landscape.drawImage(image,0,0);
      for(let i=0;i<19;i++){
        const x=7+(i*89+frame*.23)%215,y=6+(i*59)%40+3*sin(i+frame*.11);
        if(sin(i+frame*.16)<-.45)continue;
        rect(landscape,'#ffcf5b88',x-1,y-1,3,3);
        rect(landscape,'#fff7bb',x,y)
      }
    }
    function read(i,focus){
      pos[tab]=i;
      const q=pages[tab][i];
      for(let j=0;j<rows.length;j++)rows[j].setAttribute('aria-pressed',String(j===i));
      if(focus&&rows[i]){
        rows[i].focus({preventScroll:true});
        rows[i].scrollIntoView?.({block:'nearest'})
      }
      leaf.scrollTop=0;
      const meta=el('div','qbMeta'),steps=el('ol','qbSteps');
      if(q){
        meta.append(el('span','',q.from),el('span','',q.location));
        for(const s of q.steps){
          const row=el('li',s.done?'qbDone':'');
          row.append(el('span','sr',s.done?'Complete. ':'Open. '),el('span','',s.text));
          steps.append(row)
        }
        notes.replaceChildren(el('h3','',q.title),meta,el('p','',q.story),steps)
      }else{
        notes.replaceChildren(el('h3','',tab?'Pages yet to fill':'A quiet moment'),
          el('p','',tab?'Finish a request and it will be recorded here.':'There are no open requests.'))
      }
      image=miniature(q?.picture||q?.id||'sticks');time=0;frame=-1;paint(0)
    }
    function turn(i){
      tab=i;
      bookmarks.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
      rows=pages[tab].map((q,j)=>{
        const row=el('button','qbEntry');
        const count=q.steps.filter(s=>s.done).length;
        row.append(el('span','qbName',q.title),el('span','qbFrom',q.from),
          el('span','qbCount',q.done?'Done':count+' / '+q.steps.length));
        row.onclick=()=>{if(active()&&rows[j]===row)read(j,false)};
        return row
      });
      list.replaceChildren(...rows);
      if(!rows.length)list.append(el('p','qbBlank',tab?'No completed quests':'No current quests'));
      read(pos[tab],false);
      const target=rows[pos[tab]]||bookmarks[tab];
      target.focus({preventScroll:true});
      target.scrollIntoView?.({block:'nearest'})
    }
    function key(ev){
      if(!active())return false;
      const code=ev.code;
      switch(code){
        case 'Escape':case 'KeyQ':
          if(!ev.repeat)leave.onclick();
          break;
        case 'ArrowLeft':case 'KeyA':case 'ArrowRight':case 'KeyD':
          if(!ev.repeat)turn(1-tab);
          break;
        case 'ArrowUp':case 'KeyW':case 'ArrowDown':case 'KeyS':
          if(rows.length)read((pos[tab]+rows.length+(code==='ArrowUp'||code==='KeyW'?-1:1))%rows.length,true);
          break;
        case 'PageUp':case 'PageDown':
          leaf.scrollTop+=(code==='PageUp'?-1:1)*leaf.clientHeight*.8;
          break;
        default:return false
      }
      ev.preventDefault?.();return true
    }
    open={paint,key};
    turn(!pages[0].length&&pages[1].length?1:0);
    return true
  }
  return {show,icon,key:ev=>open?.key(ev)||false,paint:dt=>open?.paint(dt)}
})();
