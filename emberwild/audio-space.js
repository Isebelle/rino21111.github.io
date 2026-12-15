'use strict';
// Close sounds live on the action bus. These voices and small rooms belong
// to the scenery, so a perfect dodge opens the same pocket of quiet as music.
window.createSoundscape=({ctx,gain,panTo,filter,scenery,tone,rustle,random,harp,reed})=>{
  const rate=16000,pi=Math.PI,cache=new Map();
  const still=typeof matchMedia==='function'&&(globalThis.gameAccess?.motion||matchMedia('(prefers-reduced-motion: reduce)'));
  // Formant centres for open, rounded, nasal and smiling vowels. Each
  // voice has a different register and vocal tract length. No speech assets.
  const vowels=[[715,1220,2500],[465,885,2450],[300,1030,2180],[490,1800,2490],[335,2130,2720]];
  const voices={
    carpenter:[114,.92],elder:[149,.96],gardener:[178,1.05],merchant:[203,1.08],
    child:[263,1.26],friend:[235,1.22],dancer:[249,1.27],visitor:[135,.95],
    refugee:[171,1.04],nurse:[185,1.08],parent:[157,1],little:[228,1.2]
  };
  // Duration, vowel, start and end pitch ratios, stress. A question, a
  // short reply, and a more animated pattern for the kitchen and children.
  const contours=[
    [[.15,2,.88,.98,.6],[.22,0,1.08,.98,1],[.12,3,.92,.92,.56],[.28,1,.99,1.22,.88]],
    [[.22,3,1.08,1.17,.94],[.12,4,1.11,1.02,.61],[.24,1,.98,.79,.81]],
    [[.12,3,.94,1.03,.65],[.16,4,1.16,1.06,.83],[.13,0,1.21,1.17,.94],[.22,3,1.12,.9,.78]]
  ];
  function murmur(role,id){
    const key=role+id;
    if(cache.has(key))return cache.get(key);
    const [fundamental,size]=voices[role],line=contours[id];
    const n=Math.round(rate*line.reduce((s,x)=>s+x[0],0));
    const sound=ctx.createBuffer(1,n,rate),samples=sound.getChannelData(0);
    // A glottal pulse, a little breath, and three resonators. Update their
    // centres every millisecond while the mouth changes shape. A private
    // seed keeps voice synthesis independent of the combat and loot streams.
    let phase=0,seed=n+fundamental,peak=0,offset=0;
    const bands=[90,130,195].map(b=>({r:Math.exp(-pi*b/rate),a:0,b:0,c:0}));
    let previous=vowels[2];
    for(const [duration,vowel,start,end,stress] of line){
      const length=Math.round(duration*rate),target=vowels[vowel];
      for(let i=0;i<length;i++){
        const u=i/length;
        const pitch=fundamental*(start+(end-start)*u+.041*Math.sin(pi*u));
        seed=(Math.imul(1664525,seed)+1013904223)>>>0;
        const breath=seed/2147483648-1;
        phase=(phase+pitch*(1+.012*breath)/rate)%1;
        const throat=phase<.46?Math.sin(pi*phase/.46):phase<.65?-2.4*Math.sin(pi*(phase-.46)/.19):0;
        const input=throat+breath*(.085+.46*Math.max(0,1-5*u));
        const envelope=stress*Math.min(1,u*8,(1-u)*4);
        let out=0;
        for(let k=0;k<3;k++){
          const b=bands[k];
          if(!(i%16)){
            const v=Math.min(1,u*3);
            const center=(previous[k]*(1-v)+target[k]*v)*size;
            b.c=2*b.r*Math.cos(2*pi*center/rate)
          }
          const next=(1-b.r)*input+b.c*b.a-b.r*b.r*b.b;
          b.b=b.a;b.a=next;out+=next*(k===0?1:k===1?.64:.36)
        }
        samples[offset++]=out*envelope;
        peak=Math.max(peak,Math.abs(out*envelope))
      }
      previous=target
    }
    for(let j=0;j<n;j++)samples[j]/=peak||1;
    cache.set(key,sound);return sound
  }
  let bus=null,room='',nextVoice=0,nextAccent=0,reply=null,last=0;
  const pan=dx=>Math.max(-.78,Math.min(.78,dx/230));
  const near=(dx,r=325)=>Math.max(0,1-Math.abs(dx)/r);
  function speak(t,who,listener,line,volume){
    const dx=who.x-listener,weight=near(dx);
    if(weight<=0||!ctx.createBufferSource)return;
    const source=ctx.createBufferSource();
    source.buffer=murmur(who.role,line);
    source.playbackRate.value=random(.94,1.04);
    // Windows and distance roll off the upper consonants first.
    const cutoff=(who.indoor?670:910)+weight*(who.indoor?490:1480);
    const screen=filter(source,'lowpass',cutoff,.63);
    screen.connect(gain(panTo(bus,pan(dx)),volume*weight));
    source.start(t)
  }
  function cast(g,listener){
    if(g.drop){
      // On Bellwake's waterfront the families face the stalls from the
      // upper storeys. Shut windows admit only a breath of their exchange.
      const a=g.drop.raid,b=a.town.foundry;
      if(a.site!==1||a.town.lane!=='street'||!b)return;
      const x=listener<-1470?-1610:-1333;
      const open=b.lit&1?1:still?.matches?0:Math.max(0,Math.min(1,(Math.abs(listener-x)-55)/56));
      return {actors:[{role:'parent',x,indoor:true},{role:'little',x:x+18,indoor:true}],volume:.008+.013*open}
    }
    if(typeof homeLife==='undefined'||!g.realm)return;
    const v=homeLife.view(g);
    if(!v.festival&&!g.reception&&(v.hour<6||v.hour>=21))return;
    const actors=homeLife.cast(g,v).filter(a=>voices[a.role]&&a.action!=='rest'&&a.action!=='shelter');
    return {actors,volume:v.scarce||v.damage||v.poor?.022:v.festival||g.reception?.044:.034}
  }
  function chatter(t,g,x){
    const crowd=cast(g,x);
    if(reply){
      // Look again before the answer. A child may have run to the far
      // end of the street, or the household may have gone indoors.
      const who=crowd?.actors.find(a=>a.role===reply.role&&Math.abs(a.x-reply.x)<112);
      if(who)speak(t,who,x,1,crowd.volume*.86);
      reply=null;return
    }
    if(!crowd)return;
    const {actors,volume}=crowd;
    let best=0,pair;
    for(let i=0;i<actors.length;i++)for(let j=0;j<i;j++){
      const a=actors[i],b=actors[j];
      const weight=near(a.x-b.x,205)*near(a.x-x)*near(b.x-x)*random(.67,1.25);
      if(weight>best){best=weight;pair=[a,b]}
    }
    if(!pair||best<.035){nextVoice=t+2;return}
    if(random(0,1)<.5)pair.reverse();
    const [ask,answer]=pair;
    const lively=g.reception||ask.action==='play'||ask.action==='dance'||random(0,1)<.28;
    speak(t,ask,x,lively?2:0,volume);
    reply={role:answer.role,x:answer.x,at:t+random(.87,1.18)};
    nextVoice=t+random(6.3,12.6)
  }
  // Pick the source in world coordinates, even for movable furniture. A
  // listener walking past a scene hears its remaining details on that side.
  function detail(g,x){
    if(room==='lodge'){
      const upstairs=g.lodge.y<=140,kind=upstairs?'books':'hearth';
      const item=g.lodge.items?.find(i=>i.kind===kind);
      return [upstairs?'pages':'pots',item?.x??(upstairs?281:107)]
    }
    if(g.mode==='passage'){
      const s=g.passage;
      if(s.kind==='room')return [['anvil','chain','pots','coals','pulley'][s.id],-24];
      if(s.kind==='deck')return ['canvas',106];
      const materials={3:'bubbles',5:'pages',6:'pots',8:'clock'};
      const furniture=s.furniture?.filter(i=>materials[i.id]);
      if(!furniture?.length)return ['beam',-98];
      const item=furniture[Math.floor(random(0,furniture.length))];
      return [materials[item.id],item.x]
    }
    if(room==='home'){
      const v=homeLife.view(g);
      if(!v.festival&&!g.reception&&(v.hour<6||v.hour>=21))return;
      let best=['pulley',960];
      for(const a of homeLife.cast(g,v)){
        const kind=a.action==='mend'?'mend':a.role==='refugee'&&a.action==='carry'?'clasp':
          a.role==='gardener'&&a.action==='tend'?'water':a.role==='merchant'?(v.scarce?'scrape':'pots'):null;
        if(kind&&Math.abs(x-a.x)<Math.abs(x-best[1]))best=[kind,a.x]
      }
      return best
    }
    const {town,site}=g.drop.raid;
    const lane={below:'drip',roof:'canvas',forge:'quench',spire:'pulley',vault:'chain'};
    const land=['','shuttle','mill','hollow','wire','reeds','well'];
    if(site===1&&town.lane==='street'&&x<-1730)return ['water',-1951];
    // Local details repeat along the facades, never attached to the hero.
    const base=town.from||0;
    return [lane[town.lane]||land[site],base+224*Math.floor((x-base)/224)+112]
  }
  function accent(g,t,x){
    const source=detail(g,x);
    if(!source)return;
    const [kind,at]=source,p=pan(at-x),w=near(at-x);
    if(w<.08)return;
    const f=random(.94,1.06);
    const noise=(dt,hz,v,a,d)=>rustle(t+dt,hz*f,w*v,a,d,p,bus);
    const note=(dt,hz,v,a,d,end=hz,wave='sine')=>tone(t+dt,wave,hz*f,w*v,a,d,p,end*f,bus);
    switch(kind){
      case 'water':
        noise(0,615,.048,.14,.7);noise(.18,1660,.023,.08,.62);note(.42,370,.007,.012,.12,470);break;
      case 'mend':
        for(const dt of [0,.23,.55]){
          noise(dt,1090,.047,.003,.12);note(dt,219,.016,.004,.12,144,harp)
        }break;
      case 'pots':
        noise(0,840,.028,.032,.24);note(.14,936,.012,.002,.22);note(.22,1374,.007,.004,.27);break;
      case 'scrape':
        noise(0,1600,.035,.08,.4);note(.3,466,.007,.015,.27,411,reed);break;
      case 'clasp':
      case 'chain':
        noise(0,kind==='clasp'?960:2400,.036,.055,.32);
        for(const dt of [.05,.11,.21])note(dt,random(1240,1680),.007,.002,.12);break;
      case 'pages':
      case 'reeds':
        noise(0,2100,.028,.12,.34);noise(.18,1280,.034,.068,kind==='pages'?.22:.93);break;
      case 'anvil':
        noise(0,2090,.04,.003,.14);note(0,618,.016,.003,.6);note(.003,1642,.008,.002,.41);break;
      case 'coals':
      case 'quench':
        noise(0,kind==='coals'?460:1950,.058,.07,1.25);noise(.13,2740,.024,.03,.54);break;
      case 'pulley':
        noise(0,720,.036,.095,.42);note(.05,347,.012,.07,.31,271,reed);note(.4,163,.009,.004,.12,116,harp);break;
      case 'beam':
        noise(0,392,.044,.1,.62);note(.09,193,.013,.12,.52,146,reed);break;
      case 'canvas':
        for(const dt of [0,.14,.36])noise(dt,random(480,900),.051,.028,.26);break;
      case 'clock':
      case 'shuttle':
        for(const dt of [0,kind==='clock'?.5:.19]){
          noise(dt,1540,.027,.002,.06);note(dt,dt?462:570,.011,.002,.084,310,harp)
        }break;
      case 'drip':
      case 'bubbles':
        note(0,467,.013,.006,.144,770);note(.21,490,.008,.01,.23,kind==='drip'?769:1110);break;
      case 'mill':
        noise(0,521,.054,.25,1.16);note(.35,155,.014,.13,.51,113,reed);noise(.62,980,.032,.07,.55);break;
      case 'hollow':
        noise(0,297,.039,.44,1.3);note(.13,188,.011,.48,1.15,169,reed);break;
      case 'wire':
        noise(0,940,.033,.13,.63);note(.09,582,.008,.04,.69,638);break;
      case 'well':
        noise(0,404,.038,.36,.98);note(.17,438,.009,.29,1.03,445);note(.38,883,.004,.18,.72)
    }
  }
  function reset(){
    // Cancel the reply as well as fading already-started one-shots. The
    // finite sources then release their old graph; no extra timer or loop.
    if(bus)bus.gain.setTargetAtTime(0,ctx.currentTime,.023);
    room='';bus=reply=null;last=nextVoice=nextAccent=0
  }
  function location(g,phase){
    if(!g||g.realm?.watch||g.realm?.embers===0||g.heardDemo!=null&&g.heardDemo>=0)return;
    if(phase!=null&&phase!=='home'&&phase!=='explore')return;
    if(g.mode==='passage'&&g.passage)return g.passage.kind+(g.passage.id??'');
    if(g.mode==='lodge'&&g.lodge)return 'lodge';
    if(g.mode!=='play')return;
    if(!g.drop&&phase==='home'&&g.realm&&typeof homeLife!=='undefined')return 'home';
    const a=g.drop?.raid;
    if(phase==='explore'&&a?.town&&!a.defense&&!a.defeated&&!a.drained&&!a.town.duel)return a.site+'/'+a.town.lane
  }
  function tick(g,t,phase){
    const key=location(g,phase);
    if(!key||!Number.isFinite(t))return reset();
    const x=g.mode==='passage'?g.passage.x:g.mode==='lodge'?g.lodge.x:g.x===-9999?g.cam:g.x;
    if(!Number.isFinite(x))return reset();
    if(room!==key||t<last||t-last>.85){
      reset();room=key;bus=gain(scenery,1);
      nextVoice=t+random(.88,1.6);
      nextAccent=t+(room==='home'||key==='1/street'?random(2.8,3.4):random(.68,1.3))
    }
    last=t;
    if((room==='home'||key==='1/street')&&t>=(reply?.at??nextVoice)){
      if(!reply)nextVoice=t+2;
      chatter(t+.014,g,x)
    }
    if(t>=nextAccent){accent(g,t+.02,x);nextAccent=t+random(4.3,8.1)}
  }
  return {tick,reset}
};
