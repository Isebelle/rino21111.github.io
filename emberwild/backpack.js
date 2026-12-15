'use strict';
// The floor and the satchel share item identities. An item has one owner at
// a time. Totals are projections of the cells actually carried, never a second
// source of currency. An exit can only settle that projection once.
const cargoShape={
  brand:['###','.#.','.#.'],seal:['##.','.##'],lens:['.#.','###','.#.'],
  seed:['##','#.'],gear:['##','##'],bell:['.#.','###'],heart:['##.','###'],
  relic:['.#','##','#.'],coins:['#'],cinders:['##'],bloom:['.#','##'],
  material:[['###'],['.#','##'],['##','#.'],['##'],['#']],
  gearItem:[['.#.','###','.#.'],['##','##','#.'],['##']],
  clothing:{hat:['.#.','###'],pants:['##','##'],boots:['#.','##'],gloves:['##'],
    shoulders:['###'],cape:['#.','#.','##'],earring:['#'],necklace:['#.#','###']},
  spear:['####'],blade:['##','#.','#.']
};
function fieldItem(kind,key,n=1,k=-1,i=-1){
  const piece=k>=0?treasury.piece(k,i):null;
  let rows=cargoShape[key]||['#'],name=piece?.name||treasures[key],tint='#ffc476';
  if(kind==='coins'){name='Gold';tint='#ffd26c'}
  if(kind==='cinders'){name='Cinders';tint='#ff9455'}
  if(kind==='material'){
    rows=cargoShape.material[i];tint=['#b1d37d','#78dae3','#ffa856','#dcadff','#ffdc7d'][i]
  }
  if(kind==='gear'){
    rows=k===0?[cargoShape.blade,cargoShape.spear,cargoShape.gearItem[0]][gear[i].family]:cargoShape.gearItem[k];
    if(k===1)rows=cargoShape.clothing[piece.slot]||rows;
    tint=piece.tint||'#c9b4ff'
  }
  if(kind==='good')tint=islands.find(j=>j.key===key)?.tint||'#96edd3';
  const cells=[];
  rows.forEach((line,y)=>[...line].forEach((c,x)=>{if(c==='#')cells.push([x,y])}));
  return {kind,key,n,k,i,name,tint,cells,rot:0,x:0,y:0}
}
// A loose resource always joins its existing footprint. Gear and relics keep
// their own identities, even when they have the same name or shape.
function cargoStack(items,item){
  if(items.includes(item))return;
  if(item.kind==='material')return items.find(a=>a.kind==='material'&&a.i===item.i);
  if(item.kind==='coins'||item.kind==='cinders')return items.find(a=>a.kind===item.kind)
}
function createPack(g,emit,modal){
  const rotated=new WeakMap();
  function cells(item,rot=item.rot){
    let forms=rotated.get(item);
    if(!forms){
      forms=[item.cells];
      for(let i=1;i<4;i++){
        const h=Math.max(...forms[i-1].map(p=>p[1]));
        forms.push(forms[i-1].map(([x,y])=>[h-y,x]))
      }
      rotated.set(item,forms)
    }
    return forms[(rot%4+4)%4]
  }
  function start(d,h){
    d.pack={w:6,h,items:[],used:0};d.loose=[];d.nextUid=1;g.packFocus=0;
    d.materials=Array(5).fill(0);d.finds=[]
  }
  function settle(){
    const d=g.drop;
    d.cinders=d.coins=d.pack.used=0;
    d.goods=[];d.materials.fill(0);d.finds=[];
    for(const a of d.pack.items){
      d.pack.used+=a.cells.length;
      if(a.kind==='coins')d.coins+=a.n;
      if(a.kind==='cinders')d.cinders+=a.n;
      if(a.kind==='good')d.goods.push(a.key);
      if(a.kind==='material')d.materials[a.i]+=a.n;
      if(a.kind==='gear')d.finds.push([a.k,a.i])
    }
  }
  function scatter(item,x,y=0){
    const d=g.drop;
    item.uid=d.nextUid++;
    d.loose.push(Object.assign(item,{room:d.room,wx:round(clamp(x,-d.node.half+10,d.node.half-10)),wy:y,born:d.age}));
    return item
  }
  const inReach=a=>a.room===g.drop.room&&abs(a.wx-g.x)<=46&&abs(a.wy-g.lift)<=13;
  const nearby=()=>g.drop?g.drop.loose.filter(inReach):[];
  function resolve(uid){
    return g.drop&&(g.drop.pack.items.find(a=>a.uid===uid)||nearby().find(a=>a.uid===uid))
  }
  // Resolve the destination for preview and commit with the same rules.
  // A merge takes no space, even when the requested cells are occupied.
  function destination(item,x,y,rot){
    if(!item||![x,y,rot].every(Number.isInteger))return null;
    const {items,w,h}=g.drop.pack;
    if(x<0||x>=w||y<0||y>=h)return null;
    const stack=cargoStack(items,item);
    if(stack)return stack;
    for(const [u,v] of cells(item,rot)){
      const left=x+u,top=y+v;
      if(left<0||left>=w||top<0||top>=h)return null;
      for(const other of items){
        if(other===item)continue;
        if(cells(other).some(([col,row])=>left===other.x+col&&top===other.y+row))return null
      }
    }
    return item
  }
  const fits=(uid,x,y,rot=0)=>!!destination(resolve(uid),x,y,rot);
  function arrange(a,x,y,rot){
    const target=destination(a,x,y,rot);
    if(!target)return false;
    const d=g.drop;
    const index=d.loose.indexOf(a);
    if(index!==-1)d.loose.splice(index,1);
    if(target!==a)target.n+=a.n;
    else{
      if(index!==-1)d.pack.items.push(a);
      a.x=x;a.y=y;a.rot=(rot%4+4)%4
    }
    if(editing())emit('sound',index===-1?'kitShift':'kitPack',a.kind,a.i);
    settle();return true
  }
  const editing=()=>!!g.drop&&(g.mode==='pack'||g.mode==='extract');
  function place(uid,x,y,rot=0){
    return editing()&&arrange(resolve(uid),x,y,rot)
  }
  function stow(a,rot=a.rot){
    if(!g.drop||!g.drop.loose.includes(a)||!inReach(a))return false;
    const {w,h,used,items}=g.drop.pack;
    // Holding Z repeats while walking. A full bag can only take a stack,
    // so skip probing every possible position for each remaining piece.
    if(a.cells.length>w*h-used&&!cargoStack(items,a))return false;
    // Use the chosen orientation for a new piece. A matching stack accepts
    // the whole quantity on the first check without moving or turning.
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(arrange(a,x,y,rot))return true;
    return false
  }
  function take(uid,rot){
    const a=editing()&&nearby().find(v=>v.uid===uid);
    return !!a&&stow(a,rot)
  }
  function dropItem(uid){
    if(!editing())return false;
    const d=g.drop,i=d.pack.items.findIndex(a=>a.uid===uid);
    if(i<0)return false;
    const [a]=d.pack.items.splice(i,1);
    // The pause menu can open the bag midway through a jump. Match the
    // landing test so a discarded item never floats above pickup height.
    let wy=round(g.lift);
    if(g.vy||g.lift>g.stand){
      wy=0;
      for(const [x,y,w] of d.node.platforms){
        if(y<=g.lift&&abs(x-g.x)<=w/2+2)wy=Math.max(wy,y)
      }
    }
    d.loose.push(Object.assign(a,{room:d.room,wx:round(g.x),wy,born:d.age,discarded:true}));
    emit('sound','kitShift',a.kind);
    settle();return true
  }
  function openPack(focus=0){
    if(!g.drop||g.drop.arrival>0||!['play','bag'].includes(g.mode))return false;
    if(!focus&&nearby().some(a=>a.uid===g.packFocus))focus=g.packFocus;
    g.packFocus=focus;return modal('pack')
  }
  function gathered(items){
    emit('pickup',items);emit('sound','harvest');return true
  }
  // Walking never chooses a footprint or a rotation. Only add to an
  // existing stack. A stack left behind on purpose still needs a manual pickup.
  function sweep(){
    const d=g.drop;
    if(!d.pack.used)return false;
    let picked;
    for(let i=d.loose.length-1;i>=0;i--){
      const a=d.loose[i];
      if(a.discarded||!inReach(a))continue;
      const target=cargoStack(d.pack.items,a);
      if(!target)continue;
      d.loose.splice(i,1);target.n+=a.n;
      (picked??=[]).push(a)
    }
    if(!picked)return false;
    settle();return gathered(picked)
  }
  function collect(){
    if(!g.drop||g.mode!=='play'||g.drop.arrival>0)return false;
    const here=nearby();
    if(!here.length){g.packFocus=0;return false}
    const picked=[];
    let focus=0;
    for(const a of here){
      if(stow(a))picked.push(a);
      else if(!focus)focus=a.uid
    }
    // A held key must never interrupt movement or repeatedly open the bag.
    if(focus&&focus!==g.packFocus)emit('message','No room for '+here.find(a=>a.uid===focus).name,1.5);
    g.packFocus=focus;
    if(!picked.length)return false;
    return gathered(picked)
  }
  return {start,cells,fits,settle,scatter,nearby,place,take,dropItem,openPack,stow,collect,sweep}
}
