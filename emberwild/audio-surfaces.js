'use strict';

// All sounds use the existing effects bus. Movement owns contact timing,
// including the two beats of the mount's stride.
window.createSurfaces = function createSurfaces({tone, rustle, random, harp, reed}) {
  // Heel, floor resonance, friction frequency, friction gain, decay, relative level.
  const floors = {
    earth:   [147, 55,  930, .91, .17, .96],
    stone:   [169, 68, 1630, .79, .12, 1],
    pine:    [136, 87,  620, .59, .16, .82],
    rug:     [121, 59,  890, .67, .09, .63],
    deck:    [120, 74,  495, .63, .22, .89],
    bridge:  [156, 97,  740, .69, .19, .92],
    tile:    [189, 86, 2140, .64, .10, .95],
    brass:   [161, 75, 1910, .76, .12, .96],
    rain:    [170, 70, 1820, .75, .14, .94],
    water:   [135, 56,  850, .97, .20, .92],
    crystal: [182, 89, 2310, .62, .11, .89],
    marrow:  [128, 53,  490, .93, .19, .95]
  };
  const tower = [null, 'earth','earth','stone','water','pine','bridge','crystal',
    'pine','crystal','crystal','tile','brass','brass','stone','crystal'];
  const regions = ['earth','pine','water','marrow','crystal'];

  function material(g, stand = g?.stand) {
    if (!g) return null;
    // Passage coordinates are local to each room. A voyage can still have a
    // suspended island in g.drop while the player is walking on the ship.
    const p = g.passage;
    if (p) {
      if (p.kind === 'deck') return 'deck';
      if (p.kind === 'cabin') return p.x >= -50 && p.x <= 166 ? 'rug' : 'pine';
      if (p.kind === 'room') return p.x >= -69 && p.x <= 92 ? 'rug' : 'pine';
    }
    const mode = g.mode === 'bag' ? g.returnedFrom : g.mode;
    if (mode === 'lodge' || mode === 'create') return 'pine';
    const raid = g.drop?.raid, q = raid?.town;
    const x = (g.x ?? 0) + (raid?.defense ? 755 : 0);
    if(g.mine)return typeof mine!=='undefined'&&mine.at(x)<0?'water':'stone';
    if(g.woods)return typeof woodland!=='undefined'&&woodland.at(x,g)<0?'water':'earth';
    if (raid?.defense || (!g.floor && !g.drop)) {
      // Keep the three little spans aligned with the wakes drawn by tide.js.
      if (Math.abs(x+52)<32 || Math.abs(x-387)<32 || Math.abs(x-754)<32) return 'bridge';
      if (x >= 869) return 'deck';
      const s=g.campaign;
      if(!raid && s && !s.legacy && !s.returns && s.stage<5 && x>=110)return 'rain';
      return x < 110 ? 'earth' : 'stone';
    }
    if (q) {
      const lane = q.lane;
      if (stand > 0 && q.foundry) {
        const span = q.roads?.[lane]?.platforms?.some(([cx,y,w,k]) =>
          k === 'bridge' && y === stand && Math.abs(x-cx) <= w/2+2);
        return span ? 'bridge' : 'brass';
      }
      if (lane === 'below') return stand > 0 ? 'stone' : 'water';
      if (lane === 'spire' || lane === 'forge') return 'brass';
      if (lane === 'vault') return 'stone';
      if (lane === 'roof') return raid.site === 2 ? 'rain' : 'tile';
      // The old quay sounds through gaps in the new bank. Pond landings
      // already have a separate splash, so keep the contact beneath it muted.
      if (!stand && lane === 'street' && typeof terrain !== 'undefined' && terrain.at(g,x)>0) {
        if (terrain.water(g,x)>0 || raid.site===1 || raid.site===2 || raid.site===5) return 'earth';
      }
      if (raid.site === 2 && x < q.gate + 52) {
        return !stand && x > q.west + 29 && x < q.gate - 122 ? 'water' : 'rain';
      }
      if (raid.site === 1 && x < -1200) return 'deck';
      if (raid.site === 3 || raid.site === 6) return 'marrow';
      if (raid.site === 5 && x < q.gate) return 'bridge';
      return 'stone';
    }
    const node = g.drop?.node;
    if (node) {
      if (node.motif === 'wreck') return 'deck';
      if (node.motif === 'boilers') return 'brass';
      return regions[node.region] || 'earth';
    }
    return tower[g.floor] || 'stone';
  }

  // Cloth, leather, metal and glass each have their own response. The outfit
  // repeats the twelve coat families for each cut of accessory.
  const fabrics = ['hide','cloth','metal','hide','cloth','metal',
    'glass','cloth','metal','hide','metal','metal'];
  function fabric(i) { return fabrics[i % fabrics.length] || 'cloth'; }
  function settle(t, kind, v, pan) {
    const light = kind === 'cloth';
    rustle(t, (light ? 1970 : 980)*random(.86,1.14), v, .013, light ? .16 : .107, pan);
    if (kind === 'metal' || kind === 'glass') {
      const f = (kind === 'glass' ? 1620 : 930) * random(.94,1.06);
      tone(t+.018, 'sine', f, v*.39, .002, kind === 'glass' ? .22 : .099, -pan, f*.986);
    } else if (kind === 'hide') {
      tone(t+.008, reed, 298, v*.43, .013, .069, pan, 198);
    }
  }

  let side = -1;
  function wade(t,g,depth,landing) {
    if (!Number.isFinite(depth) || depth<=0) return;
    const fill=Math.min(1,depth/12),speed=Math.min(1,Math.abs(g.v||0)/118);
    const force=landing ? Math.min(1,Math.max(0,g.motion?.land||0)) : speed;
    if (!landing) side*=-1;
    const pan=landing ? -.16 : side*.105;
    const v=(.027+.028*fill)*(landing ? 1+.34*force : .77+.23*force);
    // Each foot pushes a low bow of water ahead of it. A falling heel
    // already has a contact from 'land', so only add the spray on that beat.
    if (!landing) tone(t,reed,random(128,155),.84*v,.004,.124,pan,64);
    rustle(t,random(1160,1430)-510*fill,v,.008,.107+.072*fill,pan);
    rustle(t+.019,random(2260,2810),v*(landing ? .87 : .64),.014,.121+.056*fill,-pan);
    const f=random(510,605)-183*fill;
    tone(t+random(.043,.069),'sine',f,v*.24,.004,.058+.035*fill,pan*.7,f*1.68);
    if (landing) rustle(t+.072,random(1560,1940),v*.52,.019,.172,.13);
  }
  function contact(t, g, mounted, stand, landing, strength) {
    const floor = material(g, stand);
    const [heel,body,grain,friction,tail,level] = floors[floor];
    const wood = floor === 'pine' || floor === 'bridge' || floor === 'deck';
    const load = landing ? Math.max(0, Math.min(1, strength || 0)) : 0;
    const velocity = g.passage?.v ?? (g.mode === 'lodge' ? g.lodge?.vx : g.v);
    const speed = Math.min(1, Math.abs(velocity ?? 0)/(mounted ? 183 : 118));
    const outfit = g.build?.outfit;
    const sole = !mounted && outfit?.boots >= 0 ? fabric(outfit.boots) : null;
    const tread = sole === 'cloth' ? .84 : sole === 'metal' || sole === 'glass' ? 1.15 : 1;
    if (!landing) side *= -1;
    const pan = landing ? 0 : side*.1;
    const v = level*(landing ? .046+.079*load : random(.052,.065)+.015*speed);
    const pitch = random(.95,1.05)*(landing ? 1.08-.34*load : 1+side*.025);
    const f = (mounted ? 177 : heel)*pitch;
    tone(t, mounted || wood ? harp : reed, f, v*(mounted ? 1.1 : 1),
      .003, tail+.105*load, pan, (mounted ? 83 : body)*(1-.26*load));
    rustle(t, grain*tread*random(.85,1.15), v*(friction+.15*load), .004, tail+.073*load, pan);

    // Offsetting the toe (or trailing hoof) keeps quick steps from doubling
    // every time a shallow ledge is crossed.
    if (mounted || !landing) {
      const at = t + (mounted ? .051 : random(.039,.067)-speed*.005);
      tone(at, mounted ? harp : reed, (mounted ? 220 : heel*1.52)*pitch,
        v*(mounted ? .72 : .39), .002, tail*.62, -pan, mounted ? 119 : body*1.82);
    } else if (load > .25) {
      rustle(t+.047, grain*.64, v*.7*load, .014, .22, -.08);
    }

    // A second, loose board, a resonating plate, or displaced water.
    if (floor === 'water' || floor === 'rain') {
      const splash = floor === 'water' ? 1 : .53;
      rustle(t+.019, random(2180,2940), v*.68*splash, .018, .18+.1*load, -.13);
      const bubble = random(385,606);
      tone(t+random(.047,.084), 'sine', bubble, v*.27*splash, .006, .074, .13, bubble*1.78);
    } else if (floor === 'brass' || floor === 'crystal' || floor === 'tile') {
      const ring = (floor === 'brass' ? 587 : floor === 'tile' ? 817 : 1175)*random(.987,1.013);
      tone(t+.005, 'sine', ring, v*(floor === 'tile' ? .16 : .21),
        .002, floor === 'tile' ? .083 : .21, -pan, ring*.979);
    } else if (wood) {
      tone(t+.012, reed, body*3.26*pitch, v*.26, .003, tail*.94, -pan, body*2.57);
    } else if (floor === 'marrow') {
      rustle(t+.031, random(1260,1740), v*.6, .027, .18, -pan);
    }

    // Straps move on the back beat, with a little extra weight on a fall.
    if (landing ? load > .18 : side < 0) {
      const coat = g.armor >= 0 ? g.armor : outfit?.shoulders;
      const kind = mounted ? 'hide' : fabric(coat);
      if (mounted || coat >= 0 || outfit?.cape >= 0)
        settle(t+random(.044,.071), kind, v*(mounted ? .44 : .32), side*.14);
    }
  }

  function ready(t, i, drawn, level = 1) {
    const family = i % 3;
    const f = (family === 1 ? 302 : family === 2 ? 458 : 895)*random(.97,1.03);
    const pan = drawn ? .14 : -.14;
    rustle(t, family === 1 ? 870 : 1830, .056*level, .014, .14, -pan);
    tone(t+.019, family === 1 ? reed : 'sine', f*(drawn ? .76 : 1),
      .025*level, .013, drawn ? .207 : .081, pan, f*(drawn ? 1 : .68));
    tone(t+(drawn ? .009 : .085), harp, family === 2 ? 159 : 244,
      .046*level, .003, .112, pan, family === 2 ? 70 : 122);
  }

  function change(t, slot, i) {
    const off = i < 0, pan = off ? -.16 : .16;
    if (slot === 'weapon') return ready(t, Math.max(i,0), !off, 1.13);
    const jewel = /Ear|Charm|necklace/.test(slot);
    settle(t, jewel ? 'metal' : slot === 'cape' ? 'cloth' : fabric(i), off ? .047 : .064, -pan);
    // Buckle catches on fastening. Removal ends in a softer fold.
    if (off) rustle(t+.074, 603, .059, .017, .129, pan);
    else {
      const f = jewel ? 1190 : slot === 'boots' ? 180 : 368;
      tone(t+.07, harp, f, jewel ? .023 : .046, .002, .102, pan, f*.74);
      rustle(t+.072, 2250, .024, .002, .058, pan);
    }
  }

  const materials = ['pine','glass','metal','cloth','ash'];
  function pack(t, kind, i, shift) {
    const v = (shift ? .028 : .052)*random(.93,1.05);
    const item = kind === 'material' ? materials[i] : kind;
    const pan = random(-.15,.15);
    rustle(t, shift ? 953 : 674, v, .01, .116, -pan);
    const at = t+(shift ? .024 : .048);
    if (item === 'coins' || item === 'cinders' || item === 'glass' || item === 'potion') {
      const f = (item === 'coins' ? 1230 : item === 'cinders' ? 856 : 1440)*random(.96,1.04);
      tone(at, 'sine', f, v*.53, .002, .15, pan, f*.983);
      if (item === 'potion') tone(at+.023, 'sine', 368, v*.54, .008, .09, -pan, 716);
      else if (!shift) tone(at+.025, 'sine', f*1.27, v*.3, .003, .157, -pan);
    } else if (item === 'cloth' || item === 'ash') {
      rustle(at, item === 'ash' ? 3340 : 1620, v*.9, .017, .135, pan);
    } else if (item === 'metal' || item === 'gear') {
      settle(at, 'metal', v*.89, pan);
    } else {
      tone(at, harp, item === 'pine' ? 303 : 218, v*.84, .003, .119, pan, 123);
    }
  }

  function play(name, t, g, a, b, c) {
    switch (name) {
      case 'wade':
        if (!g) return false;
        wade(t,g,a,b);
        break;
      case 'step':
      case 'land':
        if (!g) return false;
        contact(t, g, a, name === 'step' ? b : c, name === 'land', b);
        break;
      case 'kitChange': change(t, a, b); break;
      case 'kitReady': ready(t, a, b); break;
      case 'kitPack': pack(t, a, b, false); break;
      case 'kitShift': pack(t, a, undefined, true); break;
      // Preserve the lift sound, including its aerial and foundry variants.
      case 'jump':
      default: return false;
    }
    return true;
  }

  return {play, material};
};
