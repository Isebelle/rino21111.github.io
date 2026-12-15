'use strict';
// The old ferry made one trip. The record of it travels with the keeper.
// Cargo, supply lines and the fate of a hearth remain owned by the realm.
const ferryTale=(()=>{
  const mask=126,sites=[1,2,3,4,5,6];
  const bits=n=>Number.isSafeInteger(n)&&n>=0&&n<=mask?n&mask:0;
  const count=n=>sites.reduce((a,i)=>a+((n>>i)&1),0);
  const first=n=>sites.find(i=>n&1<<i)||0;
  const records=[null,
    {title:'The empty buttonhole',by:'Ves',item:'Red coat',pair:5,
      text:'A school coat hangs from the end of a crane. The wool has faded to pink except under the collar. Six brass buttons. Below them, a seventh circle of bright red wool.',
      clue:'My mother used to say the price of a crossing was whatever you could pull off your coat.',
      echo:'The ferry boy took a button in place of a fare. My mother kept the coat. She thought the girl would come back for it.',
      memory:'That was my good coat. I told the boy he could have a button if he turned around for one more passenger.',
      lit:'My girl found the old pattern. Seven buttons down the front, even on the tiny ones.',
      dark:'I cut up the last bolt before we ran. Six little coats. I only had thread for five.',
      after:'We hung a hook at her height. Every night she puts her coat there herself.'},
    {title:'An extra bowl',by:'Osa',item:'Mill ledger',pair:4,
      text:'On the day the mill flooded, six measures of grain left for Highcairn. In the margin someone drew seven bowls. The last is no bigger than a thumbprint.',
      clue:'The miller was my grandfather. He never used ink for a child he had to hide.',
      echo:'The seal paid for six sacks. He slipped a handful from each into his sleeve and fed seven children on the quay.',
      memory:'We passed one bowl down the bench. The last girl licked her thumb and pressed it here. The ink is blackberry.',
      lit:'We left that page open in the mill. There is a bowl beside it for anyone between boats.',
      dark:'I can hear the paddle turning some nights. We took it off the axle before we left.',
      after:'The boy marked his height here. See that little cross on the doorpost?'},
    {title:'A hole out of time',by:'Rill',item:'Song roll',pair:6,
      text:'A strip of punched paper turns on a brass spool. Six neat slots let the air through. Someone added a crooked one with the tip of a pin. It comes in a beat late.',
      clue:'We taught the mill children a counting song. You could tell in the dark if anyone was missing.',
      echo:'That little catch in the pipe at Hushwell is here on the paper. Another child was singing from under the seat.',
      memory:'I was meant to count them on. I heard one more note after I closed the gate. I held it open with my foot.',
      lit:'Now we wait for the late note. The children take turns singing it as late as they dare.',
      dark:'I remember every part. When I try to sing them all at once, I run out of breath.',
      after:'You can hear the neighbors through this wall. Last night they sang the high part.'},
    {title:'The noon seal',by:'Nemi',item:'Stamped sack',pair:2,
      text:'A sun stamped on a grain sack covers a much older mark. Six names, each in a different hand. A small palm print in flour overlaps the last one.',
      clue:'By noon the palace had bought every seat on the ferry. Grain went first. Children were told to wait.',
      echo:'The mill ledger and this seal carry the same date. The sacks arrived by road. Nobody told the palace who rode the boat.',
      memory:'We tipped the grain into the handcart. You should have seen six children trying to push that thing up a hill.',
      lit:'I have to count out seed by hand these days. They melted the seal down for a set of weights.',
      dark:'Those sacks would have fed a village for a winter. I signed them through the gate.',
      after:'The first wheat came up in a window box. Pip checks it before school.'},
    {title:'The price of passage',by:'Pell',item:'Ferry boots',pair:1,
      text:'Two small boots stand beside a green lamp. Something rattles in the left one. A brass button, polished on one side, with a scrap of red wool caught in the shank.',
      clue:'The ferryman kept every fare in this boot. Most of them were pennies. This one bought a whole extra crossing.',
      echo:'We laid it over the bare patch on the Bellwake coat. Even the two broken stitches lined up.',
      memory:'The boat was already clear of the pier when I saw her boots. I paid the boy to go back. She came aboard barefoot.',
      lit:'The boat comes back after the last crossing now. Just in case.',
      dark:'I set the lamp on the water. For a little while you could still see where the pier had been.',
      after:'A pair of wet boots by the stove this morning. It felt like opening day at the ferry.'},
    {title:'The answering pipe',by:'Siv',item:'Echo pipe',pair:3,
      text:'Red thread repairs a split in the smallest pipe. Blow across it and six notes come back at once. A seventh follows, soft and stubborn, after you lower the pipe.',
      clue:'This one carried voices across the fog. Parents put an ear here and waited for a name.',
      echo:'Run the paper roll through it and the seventh note comes through clear. Someone wanted proof that she made it across.',
      memory:'I kept calling into the well until a woman answered from the far shore. She said they had counted seven heads.',
      lit:'Sailors hold this pipe up to the wind. Children on the next island shout what they had for tea.',
      dark:'When the well went quiet I was halfway through telling my sister how to find me.',
      after:'The rafters give back two of every sound. I called my sister again this morning.'}
  ];
  const endings={
    open:['The Seventh Seat','Ione has a list of six children who crossed the sea the night the tide mills broke. The ferryman drew seven little faces on the back. One has no name.','Ione','I used to fold the paper along that crease. See how neatly the last face disappears?'],
    chorus:['The Seventh Voice','At dawn six island crews take up the counting song. Lio leaves a space at the end. Ione steps to the rail and sings her own name. Six harbors sing it back.','Lio','All this time I thought we were meant to finish the tune. She just needed us to wait.'],
    kept:['The Long Route','Six lamps answer the pilot. On the first morning of the new route, the ferry brings a box of letters, four sleepy passengers and a single wet chicken.','Pell','I could get used to this. Give me a minute to find the right hat.'],
    mixed:['Lights Apart','The ferry sails by the lights that still answer. At every gap, Ione reads out a place and leaves a little time for someone to say who used to live there.','Ione','Keep those stops on the timetable. A boat ought to slow down where a town was.'],
    harbor:['Room for Seven','Beyond the quay there is only fog. Bo hauls the ferry onto the street and fits a stove between the benches. On the first night a child complains that her room no longer rocks.','Bo','She was right. We put the whole thing on springs.'],
    alone:['One Light','All six islands have gone under. A crowd waits at the dock with rolled blankets. The ferry lights its lamp, crosses the black water and comes back to the same pier.','Ves','When you said we could come here, I thought there would be a door.'],
    ashes:['Cold Water','The last ember falls between the boards. For a moment there are seven orange points in the water. Then the ripples reach the edge of the world.','The last entry','Six names in ink. Room for one more.']
  };
  function restore(r,old){
    const found=bits(old?.found)|(old?bits(r.spent):bits(r.keepsakes));
    const told=bits(old?.told)&found;
    r.ferry={found,told,last:sites.includes(old?.last)&&found&1<<old.last?old.last:first(found),
      song:old?.song===true&&count(told)>=3}
  }
  function discover(g,site){
    const f=g.realm.ferry;
    if(!sites.includes(site)||f.found&1<<site)return false;
    f.found|=1<<site;f.last=site;return true
  }
  function pending(r){
    const f=r.ferry,unheard=f.found&~f.told;
    return unheard&1<<f.last?f.last:first(unheard)
  }
  function fate(r,site){
    const bit=1<<site;
    return r.spent&bit?'dark':r.starved&bit?'dim':r.links&bit?'lit':'open'
  }
  // These are living epilogues. Shipping relief or making room for an
  // arrival can still change the last page after the sixth safe return.
  function ending(r){
    if(!r.embers)return 'ashes';
    if(((r.links|r.spent)&mask)!==mask)return 'open';
    if((r.spent&mask)===mask)return r.hearth?.settled&mask?'harbor':'alone';
    if((r.links&~r.starved&mask)!==mask)return 'mixed';
    return r.ferry?.told===mask&&r.ferry.song?'chorus':'kept'
  }
  function witness(r,site){
    const rec=records[site],f=r.ferry,state=fate(r,site);
    if(state==='dark')return r.hearth?.settled&1<<site?rec.after:rec.dark;
    if(state==='lit')return rec.lit;
    if(state==='dim')return 'We waited on the quay until the lanterns went out. Is there room for a parcel on your next boat?';
    return f.found&1<<rec.pair?rec.echo:rec.clue
  }  function prompt(r){
    if(pending(r))return 'Show a record to Ione, west of the lodge.';
    if(count(r.ferry.told)>=3&&!r.ferry.song)return 'Ask Lio by the hearth to play the ferry call.';
    if(r.starved)return 'Send relief from the map to restore a silent route.';
    if((r.spent&~r.hearth?.settled)&mask)return 'Offer a room to a family at the Sky dock.';
    if(r.ferry.found!==mask)return 'Watch for a red ribbon on each island road.';
    if(ending(r)==='open')return 'Bring back a hearth decision from each island.';
    return 'The last page changes with the people and lights you keep.'
  }
  const truth='I put my sister Mara on the list in my place. Then I hid under her seat. You can write the seventh name now. Ione.';
  function page(g,site){
    const r=g.realm,f=r.ferry;
    if(!site){
      const state=ending(r),[title,text,speaker,line]=endings[state],known=true;
      const resolved=count(r.spent|r.links);
      const spoken=f.told===mask&&state==='open';
      const sheltered=count(r.hearth?.settled&r.spent);
      const note=state==='ashes'?count(f.found)+' records survived in the log.':
        state==='open'?resolved+' of 6 crossings settled. '+(g.readingCopy?'All six records are open to read.':count(f.told)+' shared with Ione.'):
        count(r.links&~r.starved)+' supplied   /   '+count(r.spent)+' dark   /   '+sheltered+' household'+(sheltered===1?'':'s')+' sheltered';
      const foot=g.readingCopy?'Choose a fate for each island or try an ending.':
        state==='ashes'?'End of this crossing.':prompt(r);
      return {site:0,state,title,place:'The Crossing',known,text,note,by:spoken?'Ione':speaker,voice:spoken?truth:line,foot,
        kicker:state==='open'?'A ferry manifest':'Epilogue'}
    }
    const rec=records[site],bit=1<<site,place=shores[site-1].name,known=!!(f.found&bit);
    const shown=r.seen&bit||known;
    if(!known)return {site,state:'unseen',known,title:shown?'The red ribbon':'Beyond the fog',
      place:shown?place:'Shore '+site,kicker:'Missing record',
      text:shown?'Somebody tied a strip of red cloth here. Pass close to the knot and you will remember what you saw.':'This shore has yet to appear on your chart.',
      note:shown&&typeof ferryMarks!=='undefined'?ferryMarks.hint(site):'Follow the blimp routes on the map.',
      by:'Ione',voice:'A scrap of paper will do. Even a name with half the letters washed away.',
      foot:'Records travel with you, even if you lose your pack.'};
    const state=fate(r,site),heard=!!(f.told&bit);
    const paired=!!(f.found&1<<rec.pair);
    const foot=g.readingCopy?'Change the fire to hear from '+rec.by+'.':
      !heard?'Bring this memory to Ione, west of the lodge.':prompt(r);
    const note=heard?'Ione recalled, "'+rec.memory+'"':
      paired?(state==='open'?'From '+shores[rec.pair-1].name+' comes the other half of this story.':rec.echo):
      'There is another piece of this story across the sea.';
    return {site,state,title:rec.title,place,known,text:rec.text,by:rec.by,voice:witness(r,site),foot,note,
      kicker:({open:'Field record',dark:'Fire taken',lit:'Fire kept',dim:'Waiting for relief'})[state]}
  }
  function talk(r,role){
    const f=r.ferry;
    if(!f?.found)return;
    if(role==='elder'){
      const site=pending(r);
      if(site)return {key:'remember',site,title:'Keeper of names',line:!f.told?'Seven faces on the back of a list of six. You found something in '+shores[site-1].name+' that might explain it?':
        f.told===(mask&~(1<<site))?'Just one face left. Put the record from '+shores[site-1].name+' beside the others. I think I can tell you now.':
        'You have something from '+shores[site-1].name+'. Let me put my glasses on. What did you find?',
        note:count(f.told)+' of 6 records shared.',offer:'Show '+records[site].item.toLowerCase()};
      return {title:'Keeper of names',line:f.told===mask?truth:'Six names and seven little faces. For years I folded the paper so the last one was hidden.',note:prompt(r)}
    }
    if(role==='musician'){
      if(f.song)return {title:'The ferry call',line:f.told===mask?'Ione sang the last note herself. Pip asked her to do it again. I think he liked hearing her laugh.':'Someone on the far shore has started whistling back. Even the old pilots turn their heads.',
        note:'A meal comes home with every safe hearth crossing.'};
      if(count(f.told)>=3)return {key:'song',title:'Street musician',line:'Ione tapped the rhythm on my wrist. The kitchen boats used to answer it. Shall we see if anyone still knows the call?',
        note:'Bring back a hearth decision safely to receive 1 extra food.',offer:'Play the ferry call'};
      return {title:'Street musician',line:'Three notes are enough to call the boat. If Ione can remember how they went, I can find them on here.',note:'Show Ione three records. She lives west of the lodge.'}
    }
  }
  function answer(r,choice){
    const f=r.ferry;
    if(choice.key==='remember'&&choice.site===pending(r)&&choice.site){
      const i=choice.site;
      f.told|=1<<i;
      return {line:f.told===mask?truth:records[i].memory,note:prompt(r),cue:'remember',site:i}
    }
    if(choice.key==='song'&&!f.song&&count(f.told)>=3){
      f.song=true;
      return {line:'There! That whistle from the water. I know that boat. Old Nan will have the kettle on before we even tie up.',
        note:'One extra food on each safe return with a hearth decision.',cue:'crossing',site:ending(r)}
    }
  }
  // The guide owns a separate copy, with no keeper, clock or storage.
  function preview(){
    const realm={embers:20,hearth:{settled:0},seen:mask,links:0,spent:0,starved:0,
      ferry:{found:mask,told:0,last:1,song:false}};
    const g={realm,readingCopy:true};
    function choose(site,state){
      const r=realm,b=1<<site;
      if(!site){
        if(!Object.hasOwn(endings,state))return;
        r.embers=state==='ashes'?0:20;
        r.links=state==='mixed'?14:state==='kept'||state==='chorus'?mask:0;
        r.spent=state==='mixed'?112:state==='harbor'||state==='alone'?mask:0;
        r.hearth.settled=state==='harbor'?mask:0;
        r.ferry.told=state==='chorus'?mask:0;r.ferry.song=state==='chorus'
      }else if(sites.includes(site)&&['lit','dark'].includes(state)){
        r.embers=20;
        r.links=(r.links&~b)|(state==='lit'?b:0);
        r.spent=(r.spent&~b)|(state==='dark'?b:0);
        r.hearth.settled&=r.spent
      }
    }
    return {g,choose}
  }
  return {restore,discover,pending,fate,ending,page,prompt,talk,answer,preview,witness,records}
})();
if(typeof window!=='undefined')window.ferryTale=ferryTale;
