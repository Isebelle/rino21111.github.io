'use strict';
// Each pair is the same person on either side of the hearth decision.
// Let the objects they carried do most of the talking.
function createHomeStories(g,emit,progress,modal){
  const r=g.realm;
  const tale=typeof ferryTale!=='undefined'?ferryTale:null;
  const visitors=[
    null,
    ['Bell mender',2,'The evening bell rang again on Tuesday. You could hear the children counting the strokes all the way down the hill.',
      'I kept my thumb on the clapper so the bell wouldn’t wake her. There was no need. It never rang again.',
      'Leave that hook by the door. My daughter hangs her red coat there.'],
    ['Millwright',1,'The tide mill turns on the ebb now. We polished these in the wheel pit. Hold them up to the sun.',
      'I chalked a line on the mill wall every spring as my boy grew. I wish I’d taken that plank.',
      'Can I mark this doorpost? He’s a finger taller since the crossing.'],
    ['Choir weaver',3,'Three of us threaded the loom. Four, if you count the little one who kept singing the shuttle back.',
      'When the last light went out, the voices stopped. I heard my own breath for the first time in forty years.',
      'I sing while I sew now. Sometimes the people next door join in.'],
    ['Granary clerk',0,'Those six sacks from the valley? We took them down from the palace. Every village got seed this year.',
      'We sent the grain up to the palace. I signed for every sack. When you took the fire, I was still counting.',
      'I’ve put a little seed by the sill. If it takes, we’ll have enough for two loaves.'],
    ['Ferry hand',0,'The ferry brought seventeen children to school this morning. One of them left a whole fish in my boot.',
      'My last fare was a pair of boots. I found them on the quay. Do you know who was meant to come back for them?',
      'The boots can stay by the stove. I’ll keep the lamp in the window a while longer.'],
    ['Pipe maker',1,'We made a new pipe for the well. It gives you back your own voice, a little higher and much braver.',
      'I thought you’d leave a spark. I told them you would. This pipe is all I have left of the well.',
      'The rafters have a good echo here. I tried my sister’s name. It came back twice.']
  ];
  function story(actor){
    const {role,site,name}=actor,h=r.hearth,v=homeLife.view(g),bit=1<<site;
    const words=(title,line,note='')=>({actor,name,title,line,note});
    const choice=(title,line,note,offer,key,disabled=false)=>({...words(title,line,note),offer,key,disabled});
    if(g.campaign&&!g.campaign.legacy&&!g.campaign.returns){
      const opening=lastMorning.story(g,role,words);
      if(opening)return opening
    }
    if(g.campaign?.lantern===2&&(role==='child'||role==='friend')&&g.reception>0)
      return words('Dock runners',role==='child'?'We hung the lantern high so you could see it from the ship. Did you see it?':'Pip kept watch last night. I took over when he fell asleep.');
    if(role==='refugee'||role==='visitor'){
      const [job,i,hello,lost,moved]=visitors[site],place=shores[site-1].name;
      const recollection=tale&&r.ferry?.found&bit?tale.witness(r,site):null;
      if(role==='refugee'){
        if(h.settled&bit)return words('Neighbor from '+place,recollection||moved,'A window is lit for this household.');
        return choice('From '+place,recollection||lost,'The loft needs two planks. You have '+r.wood+' wood.',
          'Make a room  ·  2 wood','shelter',r.wood<2)
      }
      const title=job+' of '+place;
      if(h.gifts&bit)return words(title,recollection||hello,'The next shipment keeps our route open.');
      return choice(title,recollection||hello,'A thank you for keeping the supply line open.',
        'Accept 2 '+treasury.materials[i].name,'gift')
    }
    const chapter=tale?.talk(r,role);
    // Offers stay available at any hour. Between discoveries the residents
    // still comment on shortages, homecomings and the lantern dance.
    if(chapter&&(chapter.offer||!v.damage&&!v.poor&&!v.scarce&&v.hour<15))
      return {actor,name,...chapter};
    if(role==='elder'){
      if(v.damage)return words('Keeper of names','Bo has the beams laid out at the gate. You can hear him working from here, even in the rain.','Take two wood to Bo, just west of the gate.');
      if(v.poor)return words('Keeper of names','I told them to keep one lamp at the pier. If we go dark, how will you find us?','Bring home embers. Eight will relight the street.');
      if(v.scarce)return words('Keeper of names','Nell keeps the last roots under straw. Go before the ground freezes.','Look for Nell between the lodge and the furnace.');
      if(h.families)return words('Keeper of names',h.families===1?'One family from the last shift made it to shelter. We kept a place in the book for them.':'I’ve written down the names of the '+h.families+' families you sheltered on the last shift. The little girl signed for herself.');
      if(v.refuge)return words('Keeper of names','The people on the pier arrived with what they could carry. I’ve left a few pages blank for new names.','Talk to the arrivals beside the Sky dock.');
      if(v.guest)return words('Keeper of names','There’s a boat from '+shores[v.guest-1].name+' at the pier. Its colors are flying over the west market.','Meet the visitor between the smith and the armory.');
      return words('Keeper of names','When the ships go out I count the dark windows. When they come home, I count the ones that light up.','At 22 embers and 10 food we light the festival lanterns.')
    }
    if(role==='gardener'){
      if(v.scarce&&!h.picked)return choice('Kitchen garden','I saved the crooked roots for seed. With a little salt they’ll do us more good in Mina’s pot.',
        'One harvest until the next safe return.','Bring 3 food to the kitchen','harvest');
      if(h.picked)return words('Kitchen garden','I’ll start another row while you’re away. Leave the straw where it is, will you?');
      return words('Kitchen garden',v.hour>=21||v.hour<6?'Listen. The night bees are in the beans.':'I plant peas along the fence. Pip thinks I haven’t noticed the ones that go missing on the way to the kitchen.')
    }
    if(role==='merchant'){
      if(h.meal)return words('Street kitchen','It’s wrapped in two layers. Keep it upright this time.','Supper packed. One extra draught on your next island.');
      if(v.scarce)return words('Street kitchen','Two ladles of water for every handful of grain. We’ll eat in turns tonight.',h.picked?'Look for provisions on the islands.':'Nell may have roots left in the garden.');
      if(v.plenty)return choice('Street kitchen','There’s a heel of bread left and enough stew for the road. Shall I wrap some up?',
        'One extra draught on the next island voyage.','Pack supper  ·  2 food','meal');
      return words('Street kitchen','I keep a pot going until the last ship is in. There’s always one more mouth than I counted.',
        'Bring the stores to 10 food and I can pack a supper.')
    }
    if(role==='carpenter'){
      if(v.damage)return choice('Gate carpenter','Tavi held the post until the children were through. Help me brace it so he can go home.',
        'Two planks will patch the gate. You have '+r.wood+' wood.','Repair the gate  ·  2 wood','repair',r.wood<2);
      if(g.campaign?.beacon&&g.campaign.returns===1&&!g.campaign.hearths)
        return words('Gate carpenter','I saw two green lights on the far side of the clouds. Haven’t seen that since my father made the crossing.',
          'I left the anvil ready, just past the furnace.');
      return words('Gate carpenter',v.victory?'Did you hear them cheering? I thought the whole rail was going to go over. Tavi’s got his boots up for the evening.':'Run your fingers over this beam. Each little nick is a ship we saw coming in time.',g.campaign&&!campaign.has(g,'defense')?'':'Open the map at the gate to fortify the Sanctuary.')
    }
    if(role==='musician'){
      if(v.poor||v.damage)return words('Street musician',v.damage?'Tonight I’ll take my turn on the wall. Keep the strings dry for me.':'I’ll play again when we can spare a candle. I keep losing the frets in the dark.');
      if(v.festival)return words('Street musician','May knows the steps better than I do. Watch her feet if you get lost.','The lantern dance lasts as long as the food and fire hold.');
      return words('Street musician',actor.action==='rest'?'The babies over the forge are finally asleep. Come back in the morning.':'The old tune goes around twice. The first time is for the ship. The second is for the one waiting on the pier.')
    }
    if(g.reception>0)return words('Dock runners',v.victory?'We saw your light at the gate! Did you hear us ringing the little bell?':'I called it first. I saw the stripe on your sail before Jun even got up on the rail.');
    return words('Dock runners',v.scarce?'My brother’s still in line. Can I keep a place for him?':v.festival?'Three steps to the left. Then you turn. Then Lio gets it wrong and we all start again.':'If you run fast enough you can get from the bell to the ferry before your shadow catches you.')
  }
  function begin(actor){
    if(g.mode!=='play'||g.hall||g.mine||g.woods||g.floor||g.drop||!r.hearth)return false;
    g.talk=story(actor);return modal('talk')
  }
  function reply(){
    if(g.mode!=='talk'||g.floor||g.drop||!g.talk?.key)return false;
    const {actor,key}=g.talk,h=r.hearth,bit=1<<actor.site;
    // Read shared stocks again at commitment, including keyboard activation.
    const current=story(actor);
    if(current.key!==key||current.disabled)return false;
    if(key==='remember'||key==='song'){
      if(current.site!==g.talk.site)return false;
      const a=tale.answer(r,current);
      if(!a)return false;
      g.talk={actor:{...actor,action:'wave'},name:actor.name,title:current.title,line:a.line,note:a.note};
      if(key==='remember'&&tale.pending(r)){
        const next=tale.talk(r,'elder');
        Object.assign(g.talk,{key:next.key,site:next.site,offer:next.offer,note:'Next record from '+shores[next.site-1].name+'.'})
      }
      emit('sound',a.cue,a.site);progress();return true
    }
    let line,note='',sound='guestGift';
    switch(key){
      case 'repair':
        r.wood-=2;h.damage=false;sound='mended';
        line='That’ll take the weight. Ada, you can get him home now. I’ll stand the last watch.';
        note='Gate repaired. The watch has returned to its post.';break;
      case 'meal':
        r.food-=2;h.meal=true;sound='supper';
        line='Mind the knot. Pull the short end first and the whole thing opens like a flower.';
        note='Supper packed. One extra draught on the next island.';break;
      case 'harvest':
        r.food+=3;h.picked=true;sound='supper';
        line='There. Two for the pot and one for whoever washes the bowls.';note='3 food added to the stores.';break;
      case 'shelter':
        if(!(r.spent&bit))return false;
        r.wood-=2;h.settled|=bit;sound='mended';
        line=visitors[actor.site][4];note='A new household from '+shores[actor.site-1].name+' has moved in.';break;
      case 'gift':{
        if(!(r.links&~r.starved&bit))return false;
        const i=visitors[actor.site][1];g.build.materials[i]+=2;h.gifts|=bit;
        line='Take these to your workshop. The next time one of your ships comes in, we’ll be there to meet it.';
        note='2 '+treasury.materials[i].name+' added to your materials.';break
      }
      default:return false
    }
    g.talk={actor:{...actor,action:'wave'},name:actor.name,title:current.title,line,note};
    emit('sound',sound,actor.site);progress();return true
  }
  return {begin,reply}
}
