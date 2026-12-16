// All sounds are synthesized locally. The game supplies location, pace and light.
(() => {
  'use strict';
  let ctx, master, voices, scenery, music, reflections, noise, reed, harp, wind, brook, hearth, impacts;
  let muted = false, paused = false, unavailable = false;
  // All three stems share the same master mute, pause clock and limiter.
  // The dry impact stays out of the valley reverb and follows Effects.
  const levels={music:100,world:100,effects:100};
  const amplitude=n=>Math.pow(n/100,1.65);
  let dry, orchestra, worldMix, roomGate, background, current, director, islandScore, sanctuary;
  let duckUntil=0,duckLevel=1;
  let steps, warnings, environment, ferry, scenePhase=null, preview, lastEnding=-Infinity;
  let meterChannels, early, roomKey, breathing=true;
  let night = 0, fire = 0, speed = 0;
  let timer, sleepTimer, nextBar = 0, bar = 0, nextBird = 0, nextCricket = 0;
  let nextPop = 0, nextBurb = 0, step = 0;
  const last = Object.create(null);
  const random = (a, b) => a + Math.random() * (b - a);
  const clamp = v => Math.max(0, Math.min(1, +v || 0));
  const hz = note => 440 * 2 ** ((note - 69) / 12);
  const awake = () => ctx && !muted && !paused && !unavailable && ctx.state === 'running';

  // Keep one wind, water and fire bed running. Each space retunes those beds
  // and fades its short, local sounds independently of the score and combat.
  const town  = {cutoff:402, breeze:1,    water:1,   wet:.38, score:1};
  const grove = {cutoff:649, breeze:.72, water:.86, wet:.28, score:.74};
  const cavern={cutoff:191, breeze:.51, water:.78, wet:.68, score:.74};
  const lodge = {cutoff:213, breeze:.38,  water:.07, wet:.19, score:.82};
  const deck  = {cutoff:586, breeze:1.5, water:0, wet:.24, score:.52};
  const roots = {cutoff:284, breeze:1.32, water:.35, wet:.47, score:.74};
  const glass = {cutoff:840, breeze:.84,  water:.13, wet:.56, score:.73};
  const solar = {cutoff:364, breeze:1.55, water:0,   wet:.46, score:.76};
  // Orchard, mill, aqueduct, thorn crown and glasshouse share the same three
  // noise sources. Their resonances and short local phrases fade independently.
  const islands = [
    {cutoff:527, breeze:1.14, water:.19, wet:.41, note:45},
    {cutoff:386, breeze:1.25, water:1.4, wet:.32, note:41},
    {cutoff:710, breeze:1.23, water:1.8, wet:.59, note:43},
    {cutoff:327, breeze:1.62, water:0,   wet:.48, note:38},
    {cutoff:849, breeze:.95,  water:.36, wet:.57, note:50}
  ];
  let area = town, mixed, nextDetail = 0, hammerBeat = -1;
  let distanceToFire = 0, hearthItem, localFire = 0;
  let home, drop, listener = 0, strain = 0, localMusic = false;
  let street, nextPick = 0, pick = 0;
  let nextSong = 0, nextBell = 0, nextWheel = 0, nextGroan = 0, verse = 0;
  const near = (x, reach) => clamp(1 - Math.abs(x - listener) / reach);
  const bearing = x => Math.max(-.77, Math.min(.77, (x - listener) / 318));

  function gain(dest, volume) {
    const g = ctx.createGain();
    g.gain.value = volume;
    g.connect(dest);
    return g;
  }

  function panTo(dest, position) {
    if (!position || !ctx.createStereoPanner) return dest;
    const p = ctx.createStereoPanner();
    p.pan.value = Math.min(1, Math.max(-1, position));
    p.connect(dest);
    return p;
  }

  // A dark stereo decay with a short gap before the first reflections.
  function valley() {
    const n = Math.floor(1.85 * ctx.sampleRate);
    const ir = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const samples = ir.getChannelData(channel);
      let s = 0, amplitude = Math.sqrt(36 / n);
      const fall = Math.exp(-6 / n);
      for (let i = Math.floor(.027 * ctx.sampleRate); i < n; i++) {
        s += .42 * (random(-1, 1) - s);
        samples[i] = s * amplitude;
        amplitude *= fall;
      }
    }
    const reverb = ctx.createConvolver();
    reverb.normalize = false;
    reverb.buffer = ir;
    reflections = gain(master, area.wet);
    reverb.connect(reflections);
    voices.connect(reverb);
    scenery.connect(reverb);
    if(ctx.createDelay){
      // Early masonry reflections are separate from the long air tail.
      // A fixed pair of taps avoids pitch sweeps at a doorway.
      early=[.043,.096].map((delay,i)=>{
        const d=ctx.createDelay(.12);
        d.delayTime.value=delay;
        const tap=gain(panTo(master,i?.52:-.42),0);
        voices.connect(d);filter(d,'lowpass',i?2100:3400).connect(tap);
        return tap.gain
      })
    }
  }

  function filter(input, kind, cutoff, q = .7) {
    const f = ctx.createBiquadFilter();
    f.type = kind;
    f.frequency.value = cutoff;
    f.Q.value = q;
    input.connect(f);
    return f;
  }

  function air(low, high, rate, position) {
    const g = gain(panTo(background, position), 0);
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    src.playbackRate.value = rate;
    const band = filter(filter(src, 'highpass', low), 'lowpass', high);
    band.connect(g);
    src.start(0, random(0, noise.duration));
    return {level:g.gain, cutoff:band.frequency};
  }

  function init() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    const guard = ctx.createDynamicsCompressor();
    guard.threshold.value = -8;
    guard.knee.value = 5;
    guard.ratio.value = 6;
    guard.attack.value = .003;
    guard.release.value = .22;
    guard.connect(ctx.destination);
    master = gain(guard, 0);
    voices = gain(master,amplitude(levels.effects));
    dry = gain(master,amplitude(levels.effects));
    // A perfect dodge can briefly pull the score back. Hostile tells, the
    // dry contacts and the master mute remain independent of that envelope.
    scenery = gain(master, 1);
    orchestra=gain(scenery,amplitude(levels.music));
    worldMix=gain(scenery,amplitude(levels.world));
    roomGate=gain(worldMix,preview||current?.mode==='ashes'?0:1);
    background=gain(roomGate,1);
    breathing=!(preview||current?.mode==='ashes');
    music = gain(orchestra, home || drop ? 0 : area.score);
    for (const room of [town, lodge, deck, roots, glass, solar, grove, cavern, ...islands]) room.bus = gain(background, 0);
    valley();
    const wave = harmonics => ctx.createPeriodicWave(
      new Float32Array(harmonics.length), Float32Array.from(harmonics));
    reed = wave([0, 1, .23, .095, .035, .018]);
    harp = wave([0, 1, .34, .21, .16, .08, .04, .025, .015]);
    noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 5.8), ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = random(-1, 1);
    impacts = materials.map(makeImpact);
    wind = air(63, 402, .82, -.23);
    brook = air(490, 1830, 1.13, .34);
    hearth = air(87, 880, .95, -.12);
    const kit={tone,rustle,pluck,hz,random,harp,reed,gain,panTo,ctx,voices,filter,noise,
      scenery:orchestra,strings,rulerNote,themes};
    director=window.createMusicDirector?.();
    islandScore=window.createIslandScore?.(kit);
    sanctuary=window.createHearthSong?.(kit);
    ferry=window.createFerryMusic?.(kit);
    steps=window.createSurfaces?.(kit);
    warnings=window.createEarshot?.(kit);
    environment=window.createSoundscape?.({...kit,scenery:background});
    if(preview&&ctx.createChannelSplitter&&ctx.createAnalyser){
      const pair=ctx.createChannelSplitter(2);guard.connect(pair);
      meterChannels=[0,1].map(index=>{
        const ear=ctx.createAnalyser();ear.fftSize=1024;
        pair.connect(ear,index);
        return {ear,data:new Float32Array(ear.fftSize)}
      })
    }
    return true;
  }

  function envelope(dest, t, volume, attack, decay) {
    const g = gain(dest, 0);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(volume, t + attack);
    g.gain.exponentialRampToValueAtTime(.00001, t + attack + decay);
    return g;
  }

  function tone(t, wave, f, volume, attack, decay, pan = 0, end = f, dest = voices) {
    const osc = ctx.createOscillator();
    if (typeof wave === 'string') osc.type = wave;
    else osc.setPeriodicWave(wave);
    osc.frequency.setValueAtTime(f, t);
    if (f !== end) osc.frequency.exponentialRampToValueAtTime(end, t + attack + decay * .64);
    osc.connect(envelope(panTo(dest, pan), t, volume, attack, decay));
    osc.start(t);
    osc.stop(t + attack + decay + .01);
  }

  function rustle(t, freq, volume, attack, decay, pan = 0, dest = voices) {
    const s = ctx.createBufferSource();
    s.buffer = noise;
    filter(s, 'bandpass', freq, .95).connect(envelope(panTo(dest, pan), t, volume, attack, decay));
    s.start(t, random(0, 3), attack + decay + .01);
  }

  // Sweep the existing noise bed through a moving band. The fast bright crest
  // precedes contact, leaving the low end open for a separate hit cue.
  function rush(t, start, crest, end, volume, rise, decay, pan) {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const band = filter(src, 'bandpass', start, .86);
    band.frequency.setValueAtTime(start, t);
    band.frequency.exponentialRampToValueAtTime(crest, t + rise);
    band.frequency.exponentialRampToValueAtTime(end, t + rise + decay * .34);
    band.connect(envelope(panTo(voices, pan), t, volume, rise, decay));
    src.start(t, random(0, 3), rise + decay + .01);
  }

  // Let the sound follow the physical stroke. An accelerating series climbs
  // in pitch, an inward rake falls, and only the final beat resolves low.
  const intervals = {
    point:2, rise:3, rake:-2, cut:0, wheel:1, bash:-4, crush:-3, lunge:1,
    split:3, shock:-3, bloom:2, storm:-1, harvest:-2, meteor:2, eclipse:-4
  };
  function stroke(stage, weapon, beat, final, swing) {
    const move = swing?.move || gear[weapon]?.moves[stage];
    const motion = move?.sweep ? 'wheel' : move?.beats?.[beat]?.motion;
    const end = final ?? (move?.finish && beat === (move.beats?.length || 1) - 1);
    const up = motion ? motion === 'rise' : move?.pose === 1;
    const light = !end && (move?.link < .217 || move?.beats?.length > 1);
    const step = intervals[motion] ?? (up ? 2 : 0);
    const semitones = end ? -3 : step + Math.min(3, stage + beat) * (light ? 1 : .42);
    const pitch = 2 ** (semitones / 12) * random(.98, 1.02);
    const pan = (up || (stage + beat) % 2 ? -.12 : .12) * (swing?.dir || 1);
    return {motion, end, light, up, pitch, pan};
  }

  function swish(t, name, stage, weapon, swing) {
    const {motion, end:lastCut, light, up, pitch, pan} = stroke(stage, weapon, 0, undefined, swing);
    const air = swing?.variant === 'air', side = swing?.dir || 1;
    const p = pitch * (air ? 1.14 : swing?.dashOpener ? 1.08 : 1);
    // Short attacks leave a dry pocket for the following beat.
    if (motion === 'bash') {
      rush(t, 510, 830, 180, .24, .011, .14, pan);
    } else if (motion === 'wheel') {
      // The rear of the arc passes through center before it reaches the tip.
      rush(t, 340, 1920 * p, 390, .23, .018, .25, -.24 * side);
      rush(t + .019, 1570 * p, 1120, 215, .21, .026, .31, .24 * side);
    } else if (weapon === 1) {
      // A narrow, forward hiss with a little flex in the shaft. The short
      // flick and the long lunge have the same color at opposite speeds.
      rush(t, 730, 3730 * p, 751, .152, light ? .009 : .016, light ? .109 : .179, .18 * side);
      tone(t, reed, 325 * p, .045, .008, light ? .107 : .169, -.08 * side, 128);
      if (lastCut) rush(t + .016, 1130, 2310, 252, .21, .021, .34, .24 * side);
    } else if (weapon === 0 && swing?.move?.backhand) {
      rush(t, 3210, 1580 * p, 384, .17, .008, .18, -.19 * side);
    } else if (swing?.aerial === 'dive') {
      // The blade can still be high over the target. Let the whistle fall
      // into the landing sound without predicting a time of contact.
      rush(t, 2840, 1420 * p, 214, .22, .033, .58, pan);
      tone(t, reed, 302 * p, .056, .036, .41, -pan, 79);
    } else if (light) {
      const heavy = name === 'greatsword';
      rush(t, heavy ? 246 : 620, (heavy ? 1480 : 2810) * p,
        up ? 2670 : 305, heavy ? .26 : .18, .014, .16, pan);
    } else if (name === 'sword') {
      rush(t, 510, 2600 * p, up ? 3550 : 490, .19, .021, .22, pan);
      rush(t + .006, 175, 680 * p, up ? 1130 : 190, .22, .022, .25, -pan);
      if (lastCut) rush(t + .053, 920, 2960, 320, .20, .023, .32, -.25 * side);
    } else if (name === 'spear') {
      rush(t, 770, 3860 * p, 810, .15, .015, .16, -pan);
      rush(t + .007, 1060 * p, 610, 185, .25, .013, .21, pan);
      if (lastCut) rush(t + .021, 2200, 1430, 250, .21, .024, .38, pan);
    } else {
      rush(t, 215, 1340 * p, up ? 1960 : 180, .29, .031, .33, pan);
      tone(t, reed, 191 * p, .076 + .033 * clamp(swing?.charge), .024, .29, 0, up ? 316 : 52);
      if (lastCut) rush(t + .016, 2050, 620, 92, .34, .037, .46, -pan);
    }
    // Flurry hits are voiced at actual contact. No delayed notes should
    // continue attacking after a dodge cancel or a change in attack speed.
    if (weapon === 3) {
      rustle(t + .008, up ? 570 : 1170, .16, .012, light ? .14 : .31, -pan);
    } else if (weapon === 4) {
      rush(t + .012, 1320, 2860, 4120, .106, .034, lastCut ? .44 : .26, -.25);
    } else if (weapon === 5) {
      rush(t + .018, 105, 520, 155, .29, .032, lastCut ? .52 : .33, -pan);
    } else {
      accents[weapon - 6]?.swing(t, p, pan);
    }
  }

  // Body pitch, edge resonance, edge lifetime, and body lifetime in seconds.
  const materials = [
    [ 91,  960, .025, .035], // steel
    [116,  582, .014, .029], // shaft
    [ 73,  440, .039, .051], // greatsword
    [103,  345, .019, .032], // thorn
    [124, 1640, .032, .026], // frost
    [ 76,  655, .047, .056]  // solar
  ];

  // Keep the six dry samples. Each later piece transposes one of them and
  // adds at most one voice to the swing and one to its first clear contact.
  const accents = [
    { // Quickstep: a brief bronze flick and bright, lightly beating ring
      sample:0, rate:1.19,
      swing(t,p,d) { tone(t, 'sine', 790*p, .027, .006, .17, d, 1140*p); },
      contact(t,v,d) { tone(t+.004, harp, 612, .041*v, .003, .36, -d, 605); }
    },
    { // Hookthorn: barbs dragging back through the air
      sample:3, rate:1.08,
      swing(t,p,d) { rush(t+.014, 3110*p, 1680, 232, .145, .027, .29, -d); },
      contact(t,v,d) { rush(t+.037, 2680, 887, 190, .18*v, .011, .24, d); }
    },
    { // Bastion: dense steel with a broad, sustained rim
      sample:2, rate:.89,
      swing(t,p,d) { tone(t, reed, 131*p, .048, .021, .4, d, 89); },
      contact(t,v,d) { tone(t+.008, harp, 427, .058*v, .003, .52, -d, 422); }
    },
    { // Foxglove: a fine hiss and a wet bead
      sample:1, rate:1.17,
      swing(t,p,d) { rush(t+.012, 2430, 3940*p, 1600, .093, .035, .38, d); },
      contact(t,v,d) { tone(t+.019, 'sine', 495, .059*v, .009, .23, d, 166); }
    },
    { // Prismwake: high glass harmonics
      sample:4, rate:.94,
      swing(t,p,d) { tone(t+.004, 'sine', 933*p, .022, .018, .28, -d, 1568*p); },
      contact(t,v,d) { tone(t, 'sine', 1360, .033*v, .003, .48, d, 1373); }
    },
    { // Millstone: the tooth after the first lands a moment later
      sample:5, rate:.91,
      swing(t,p,d) { tone(t+.037, harp, 236*p, .058, .003, .13, d, 82); },
      contact(t,v,d) { tone(t+.054, harp, 182, .105*v, .003, .23, -d, 63); }
    },
    { // Gloaming: a scooped, disappearing tail
      sample:3, rate:.81,
      swing(t,p,d) { rush(t, 125, 692*p, 95, .223, .041, .38, -d); },
      contact(t,v,d) { tone(t+.025, reed, 271, .051*v, .037, .42, -d, 55); }
    },
    { // Stormcall: two separated electrical snaps
      sample:0, rate:1.09,
      swing(t,p,d) { rush(t, 675, 4430*p, 260, .18, .005, .11, d); },
      contact(t,v,d) { rush(t+.028, 426, 3890, 940, .193*v, .003, .17, -d); }
    },
    { // Bloodoak: falling pulse answered by a rising one
      sample:2, rate:1.13,
      swing(t,p,d) { tone(t+.046, harp, 156*p, .048, .017, .25, d, 83); },
      contact(t,v,d) { tone(t+.061, reed, 105, .073*v, .022, .41, -d, 294); }
    },
    { // Starfall: falling whistle with a scattering tail
      sample:5, rate:1.25,
      swing(t,p,d) { tone(t, 'sine', 1020*p, .036, .026, .31, -d, 218); },
      contact(t,v,d) { rush(t+.018, 750, 2800, 354, .141*v, .023, .51, d); }
    },
    { // Heartstring: flexing wood and a taut plucked string
      sample:1, rate:.88,
      swing(t,p,d) { tone(t, harp, 294*p, .035, .029, .27, d, 470*p); },
      contact(t,v,d) { tone(t+.014, harp, 458, .048*v, .004, .45, -d, 437); }
    },
    { // Eclipse: sub-octave swell and a low, delayed undertone
      sample:2, rate:.76,
      swing(t,p,d) { tone(t, reed, 87*p, .079, .048, .49, -d, 41); },
      contact(t,v,d) { tone(t+.034, reed, 173, .092*v, .019, .67, d, 46); }
    },
    { // Hearthblade carries a short, bright ring from Bo's anvil.
      sample:0, rate:1.09,
      swing(t,p,d) { rush(t, 810, 2700, 465, .069*p, .014, .17, d); },
      contact(t,v,d) { tone(t+.012, harp, 784, .048*v, .002, .31, d, 769); }
    },
    { // Slime Sword. A bubble stretches, then pops in two pitches.
      sample:3, rate:1.14,
      swing(t,p,d) { tone(t, 'sine', 217*p, .033, .008, .11, d, 490*p); },
      contact(t,v,d) {
        tone(t+.018, 'sine', 390, .058*v, .005, .09, d, 131);
        tone(t+.087, 'sine', 617, .027*v, .005, .08, -d, 335)
      }
    },
    { // Rock Sword. Loose grit arrives just after the low stone knock.
      sample:2, rate:.93,
      swing(t,p,d) { rush(t, 460, 1260*p, 212, .083, .022, .21, d); },
      contact(t,v,d) {
        tone(t, reed, 153, .06*v, .002, .15, d, 86);
        rustle(t+.031, 1790, .057*v, .003, .13, -d)
      }
    }
  ];

  // Bake six short dry transients once. A swept low thump anchors the impact.
  // Two unevenly spaced harmonics and a filtered crack carry on small speakers.
  function makeImpact([body, edge, decay, weight]) {
    const rate = ctx.sampleRate, buffer = ctx.createBuffer(1, Math.ceil(rate * weight * 5), rate);
    const samples = buffer.getChannelData(0);
    const fall = seconds => Math.exp(-1 / (rate * seconds));
    const bend = fall(.009), bass = fall(weight), ring = fall(decay), snap = fall(.011);
    const cutoff = 1 - fall(1 / (2 * Math.PI * (1250 + edge)));
    const step = 2 * Math.PI * body / rate, partial = 2 * Math.PI * edge / rate;
    let pitch = 2.9, phase = 0, thud = .74, edgeGain = .18, crack = .82, grit = 0;
    for (let i = 0; i < samples.length; i++) {
      phase += step * (1 + pitch);
      grit += cutoff * (random(-1, 1) - grit);
      const hit = thud * (Math.sin(phase) + .21 * Math.sin(phase * 2.07));
      const bite = edgeGain * (Math.sin(i * partial) + .55 * Math.sin(i * partial * 1.73));
      const mix = hit + bite + crack * grit;
      const taper = Math.min(1, i / (.001 * rate), (samples.length - 1 - i) / (.01 * rate));
      samples[i] = taper * mix / (1 + .43 * Math.abs(mix));
      pitch *= bend; thud *= bass; edgeGain *= ring; crack *= snap;
    }
    return buffer;
  }

  // A thrust can pierce a nearby target before its tip reaches a second
  // one. Only the bright interval belongs to that later point of contact.
  function tip(t, dir, level = 1, counter = false) {
    const pan = .24 * (dir || 1);
    tone(t, 'sine', hz(88), .052 * level, .002, .39, pan);
    if (!counter) tone(t + .008, 'sine', hz(81), .042 * level, .002, .29, -pan);
  }

  function strike(t, stage, weapon, gap, final, beat, hit) {
    const {end, light, pitch} = stroke(stage, weapon, beat, final);
    const heavy = gear[weapon]?.family === 2;
    const side = hit?.dir || 1, pan = side * (hit?.tip ? .24 : .12);
    const force = hit?.dive ? 1 : clamp(hit?.charge);
    const accent = hit?.counter ? .45 : end ? .44 : heavy ? .38 : .33;
    const timbre = accents[weapon - 6];
    const sample = timbre?.sample ?? weapon, rate = timbre?.rate ?? 1;
    const src = ctx.createBufferSource();
    src.buffer = impacts[sample] || impacts[0];
    src.playbackRate.value = rate * pitch * (hit?.tip ? 1.15 : 1 - .14 * force);
    // Reduce overlapping tails, keeping the closer distinct at high haste.
    const level = end ? (gap < .085 ? .86 : 1) :
      (light ? .89 : 1) * (gap < .09 ? .7 : gap < .145 ? .85 : 1);
    // The dry buffer is mono. Equal-power panning would otherwise drop
    // its level by 3 dB compared with direct playback through the master.
    const body = panTo(dry, pan * .6);
    src.connect(gain(body, accent * level * (body === dry ? 1 : Math.SQRT2)));
    src.start(t);
    // Only the brighter material texture goes to the valley reverb.
    const edge = rate * (materials[sample] || materials[0])[1];
    rustle(t, 780 + edge * 1.65 * pitch, (end ? .23 : .17) * level, .001, light ? .065 : .112, pan);
    // A counter answers the dodge's open interval, even on a fast flurry.
    // Keep the little metallic reply separate from elemental aftersounds.
    if (hit?.counter) {
      tone(t, harp, hz(74), .081, .002, .35, pan);
      tone(t + .017, 'sine', hz(86), .045, .003, .49, -pan);
    }
    if (hit?.tip) tip(t, side, level, hit.counter);
    if (!end && gap < .095) return;
    if (timbre) timbre.contact(t, level, pan);
    if (weapon === 0 && !hit?.counter) {
      // A short steel edge with a longer release when the last guard falls.
      tone(t + .006, 'sine', 930 * pitch, .036 * level, .002, hit?.defeated ? .33 : .16, -pan, 868 * pitch);
    }
    if (weapon === 2 && (end || force)) {
      // Let the steel land before the lower stone sound. The second pulse
      // follows the actual release weight rather than the length of the hold.
      tone(t + .021, harp, 172, (.081 + force * .065) * level, .004, .28 + force * .25, pan, 51);
      if (force > .5) rustle(t + .049, 393, .18 * level, .012, .32, -pan);
    }
    if (weapon === 3) rustle(t + .023, 810, .22 * level, .002, .14, -.14);
    if (weapon === 4) rush(t + .011, 1870, 3190, 1960, .12 * level, .005, .19, .2);
    if (weapon === 5) rush(t + .018, 240, 940, 142, .23 * level, .011, .48, -.14);
    if (end) rush(t + .032, 850, heavy ? 456 : 1050, 130, .26 * level, .014, .43, pan);
  }

  function dodge(t, dir, airborne) {
    const p = random(.93, 1.07);
    const side = .28 * (dir || 1);
    // Mirror the cloth wake. No phantom heel skid when dashing in the air.
    rush(t, 190, 850 * p, 105, .33, .022, .39, -side);
    rush(t + .027, 580, (airborne ? 2740 : 1930) * p, airborne ? 1390 : 240,
      .15, .032, .33, side);
    if (airborne) tone(t + .022, 'sine', 314 * p, .032, .024, .26, side, 616);
    else rustle(t + .116, 620 * p, .134, .007, .21, side);
  }

  function evade(t, dir, cut) {
    const side = .18 * (dir || 1);
    if (cut) {
      rush(t, 840, 3960, 530, .151, .006, .21, -side);
    } else {
      if (dir) {
        // Leave a short breath under the perfect dodge only. A passive
        // shield emits the same interval without stealing the foreground.
        scenery.gain.setTargetAtTime(.4, t, .012);
        scenery.gain.setTargetAtTime(1, t + .085, .084);
        tone(t, harp, hz(69), .066, .003, .29, side, hz(57));
      }
      rush(t, 890, 2360, 3950, .076, .012, .23, side);
    }
    // A compact rising fourth means a reply is available.
    tone(t, reed, hz(81), .05, .003, .31, -side);
    tone(t + .039, 'sine', hz(86), .065, .004, cut ? .33 : .55, side);
    tone(t + .041, 'sine', hz(98), .012, .007, .32, -side);
  }

  function brass(stand) {
    return stand > 0 && drop?.raid?.town?.foundry && !drop.raid.defense;
  }

  function jump(t, mounted, stand) {
    rush(t, mounted ? 380 : 612, mounted ? 992 : 1450, 1950, .079, .013, .16, 0);
    tone(t, reed, mounted ? 118 : 155, .046, .004, .112, 0, mounted ? 85 : 107);
    if (brass(stand)) tone(t, 'sine', 592, .019, .003, .18, -.09, 579);
  }

  function footstep(t, mounted, stand) {
    const pan = (++step % 2 ? .1 : -.1);
    const v = random(.052, .071) + speed * .016;
    // Same heel/toe timing on timber, the town path and dressed stone.
    if (mounted) {
      tone(t, harp, random(162, 193), v * 1.14, .002, .13, pan, 87);
      tone(t + .051, harp, random(202, 221), v * .75, .002, .1, -pan, 123);
      rustle(t, 1100, v * .79, .003, .17, pan);
    } else if (brass(stand)) {
      tone(t, reed, random(153, 173), v, .003, .14, pan, 75);
      rustle(t, 1910, v * .82, .004, .116, pan);
      tone(t + .005, 'sine', random(580, 596), v * .23, .003, .17, -pan, 572);
    } else if (area === lodge || area === deck) {
      tone(t, harp, random(116, 138), v * .74, .004, .19, pan, 87);
      rustle(t, random(440, 780), v * .55, .005, .14, pan);
      tone(t + random(.038, .074), reed, random(205, 228), v * .32, .003, .12, -pan, 163);
    } else {
      const stone = area !== town && area !== islands[0];
      tone(t, reed, random(141, 176), v, .004, .144, pan, 59);
      rustle(t, stone ? random(1290, 1880) : random(720, 1330), v * .88, .005, stone ? .13 : .19, pan);
      tone(t + random(.038, .074), reed, random(206, 268), v * .43, .003, .084, -pan, 129);
    }
  }

  function landing(t, mounted, strength, stand) {
    // A short hop is almost all sole. Greater falls add a lower body note
    // and a delayed settling sound, with no second impact on a flat step.
    const load = clamp(strength), plate = brass(stand);
    const dirt = area === town || area === islands[0];
    const pitch = (mounted ? 155 : 193) - load * 55;
    tone(t, reed, pitch, .043 + .077 * load, .003, .122 + .15 * load, 0, 68 - load * 19);
    rustle(t, dirt ? 838 : 1480, .046 + load * .085, .003, .15 + .1 * load);
    if (plate) tone(t + .005, 'sine', 585, .021 + load * .022, .003, .34, .1, 574);
    if (mounted) tone(t + .046, harp, 155, .065, .004, .14, -.12, 67);
    else if (load > .6) rustle(t + .041, 628, .102 * load, .009, .26, -.12);
  }

  function pottery(t, dir) {
    // A dry clay snap, then two small chips after the main strike.
    const pitch = random(.91, 1.08), pan = .14 * (dir || 1);
    rustle(t + .013, 2670 * pitch, .103, .002, .117, pan);
    tone(t + .016, harp, 732 * pitch, .053, .002, .145, pan, 481 * pitch);
    tone(t + .069, harp, 1118 * pitch, .031, .002, .127, pan * 1.4, 931 * pitch);
    tone(t + .137, harp, 1522 * pitch, .018, .002, .113, pan * 2, 1290 * pitch);
  }

  function pluck(t, note, volume, pan = 0, length = 2.8, dest = voices) {
    const f = hz(note);
    tone(t, reed, f, volume, .012, length, pan, f, dest);
    tone(t, harp, f * 2.002, volume * .29, .005, length * .28, pan, f * 2.002, dest);
  }

  function chord(t, notes, length, volume, dest = voices) {
    notes.forEach((note, i) => {
      const f = hz(note);
      const offset = t + i * .09;
      const osc = ctx.createOscillator();
      osc.setPeriodicWave(reed);
      osc.frequency.value = f;
      osc.detune.value = random(-3.5, 3.5);
      const g = gain(panTo(dest, [-.09, .22, -.4, .48][i]), 0);
      g.gain.setValueAtTime(0, offset);
      g.gain.linearRampToValueAtTime(volume * (1 - i * .14), offset + length * .32);
      g.gain.linearRampToValueAtTime(volume * .61, offset + length * .81);
      g.gain.exponentialRampToValueAtTime(.00001, offset + length * 1.45);
      osc.connect(g);
      osc.start(offset);
      osc.stop(offset + length * 1.46);
      if (i === 2) tone(offset, 'sine', f * 1.005, volume * .54, length * .55, length, .36, f * 1.005, dest);
    });
  }

  // Eight two-measure phrases. The high voice answers the first pass on alternate cycles.
  const score = [
    [[38, 45, 53, 64], [0, 62, 1, 69, 2.5, 72, 3, 74, 6, 69], [1, 65, 2, 69, 4, 76, 5, 74]],
    [[34, 41, 53, 62], [0, 65, 2, 62, 5, 60, 6, 62], [0, 69, 2, 65, 3.5, 62, 5, 60]],
    [[41, 48, 57, 64], [0, 60, 2.5, 65, 3, 67, 4, 69], [1, 60, 2, 65, 5, 69, 6, 72]],
    [[36, 43, 52, 62], [0, 67, 2, 64], [0, 76, 1.5, 74, 2, 72, 4, 67, 6, 64]],
    [[38, 45, 53, 60], [0, 57, 1, 62, 2.5, 65, 3, 69, 5.5, 72, 6, 69], [1, 62, 2, 65, 4, 69]],
    [[31, 43, 50, 58], [0, 67, 1.5, 65, 2, 62, 6, 58], [0, 70, 1, 69, 2, 67, 4, 62]],
    [[34, 41, 53, 62], [0, 62, 2, 65, 4, 69, 5, 72, 6, 74], [1, 65, 2, 62, 4, 60, 5, 62]],
    [[36, 43, 52, 62], [0, 72, 2, 67, 4, 64], [0, 60, 2, 64, 3, 67, 5, 62]]
  ];

  function phrase(t) {
    const line = score[bar % score.length];
    const melody = line[1 + (Math.floor(bar / score.length) % 2)];
    const beat = .83 + night * .15;
    chord(t, line[0], 8 * beat, .034, music);
    for (let i = 0; i < melody.length; i += 2) {
      if (night > .6 && i % 4 === 2) continue;
      const note = melody[i + 1] - (night > .6 && melody[i + 1] > 68 ? 12 : 0);
      pluck(t + melody[i] * beat + random(0, .025), note,
        random(.046, .066) * (1 - .28 * night), random(-.29, .29), 3.6, music);
    }
    bar++;
    nextBar = t + 8 * beat;
  }

  // Shape only the room beds and incidental sounds. Keep the Environment
  // fader, the score, and the perfect dodge envelope independent. A close
  // boss or release cue gets up to 3.9 dB of space, a lone onset up to 1.5.
  function duckRoom(t,emphasis){
    if(!emphasis||!levels.effects||!levels.world)return;
    const level=1-.36*emphasis*levels.effects/100;
    duckLevel=t<duckUntil?Math.min(level,duckLevel):level;
    duckUntil=t+.12;
    // Replace the pending release without stepping the gain back to unity.
    // Targets pick up from the running curve even during a second attack.
    const fader=background.gain;
    fader.cancelScheduledValues?.(t);
    fader.setTargetAtTime(duckLevel,t,.008);
    fader.setTargetAtTime(1,duckUntil,.105)
  }
  function restoreRoom(){
    if(!duckUntil)return;
    const t=ctx.currentTime;
    background.gain.cancelScheduledValues?.(t);
    background.gain.setTargetAtTime(1,t,.035);
    duckUntil=0;duckLevel=1
  }

  // The smith follows the render clock. His sparks start at phase .65.
  // A skipped swing or a muted frame never generates a catch-up clang.
  function place(g, clock = g.elapsed || 0) {
    current=g;
    if(awake()&&!preview){
      const t=ctx.currentTime;
      duckRoom(t,warnings?.scan(g,t))
    }
    const mode = g.mode === 'bag' ? g.returnedFrom : g.mode;
    listener = g.x || 0;
    drop = g.drop;
    street = null;
    home = !g.floor && !drop ? g.haven : null;
    if(g.passage){
      const s=g.passage;
      drop=null;home=null;strain=0;listener=s.x;
      area=s.kind==='deck'?deck:lodge;
      distanceToFire=(s.kind==='cabin'?-168:s.id===3?-24:-106)-s.x;
      const warmth=s.kind==='cabin'||s.id===3||s.id===0 ? .82 : .32;
      localFire=area===deck?0:warmth*clamp(1-Math.abs(distanceToFire)/365);
      return
    }
    if (drop) {
      area = islands[drop.node?.region??drop.room] || islands[0];
      strain = 1 - clamp(drop.stability / 100);
      distanceToFire = 0;
      localFire = .1 + .38 * strain * strain;
      return;
    }
    if (mode === 'lodge' || mode === 'create') {
      const p = g.lodge;
      if (area !== lodge) hearthItem = p?.items?.find(item => item.kind === 'hearth');
      area = lodge;
      distanceToFire = (hearthItem?.x ?? 107) - (p?.x ?? 151);
      const height = (hearthItem?.y ?? 224) - (p?.y ?? 112);
      localFire = .24 + .69 * clamp(1 - (Math.abs(distanceToFire) + Math.abs(height)) / 296);
      if (home && !home.lantern && !home.forge) localFire *= home.cinders ? .38 : .08;
      return;
    } else if (g.floor) {
      area = g.floor <= 5 ? roots : g.floor <= 10 ? glass : solar;
      distanceToFire = (g.x < 0 ? -209 : 209) - g.x;
      localFire = .34 * clamp(1 - Math.abs(distanceToFire) / 93);
      return;
    }
    if(g.mine||g.woods){
      area=g.mine?cavern:grove;
      localFire=distanceToFire=0;
      return
    }
    area = town;
    distanceToFire = (home ? 135 : 226) - listener;
    if (home) {
      if (g.realm && (mode === 'play' || mode === 'talk')) street = g;
      localFire = near(135, 205) * (home.forge ? 1 : home.cinders ? .52 : .035);
    }
    const beat = Math.floor(clock * .78 + .35);
    const strike = beat === hammerBeat + 1 && beat > 0;
    hammerBeat = beat;
    if (preview || !strike || mode !== 'play' || (home && !home.forge) || !awake()) return;
    const dx = 297 - listener, strength = near(297, 183);
    if (!strength) return;
    const t = ctx.currentTime + .004, pan = dx / 211;
    const v = random(.012, .025) * strength * strength;
    const f = random(770, 810);
    rustle(t, 1980, v * 1.7, .002, .12, pan, town.bus);
    tone(t, harp, f * .26, v, .002, .16, pan, f * .2, town.bus);
    tone(t, 'sine', f, v * .55, .003, random(.31, .72), pan, f * .996, town.bus);
  }

  function transition(t) {
    if (mixed && mixed !== area) mixed.bus.gain.setTargetAtTime(0, t, .16);
    mixed = area;
    mixed.bus.gain.setTargetAtTime(1, t, .32);
    wind.cutoff.setTargetAtTime(area.cutoff, t, .56);
    roomKey=null;
    localMusic = !!(home || drop);
    music.gain.setTargetAtTime(localMusic ? 0 : area.score, t, localMusic ? .28 : .76);
    nextDetail = t + random(2.1, 5.8);
    if (localMusic) {
      nextSong = t + random(.8, 2.4);
      nextGroan = t + random(4.5, 8);
      nextWheel = t + random(.3, 1.6);
      nextBell = t + random(7, 16);
    }
    if (area === cavern) nextBurb=t+random(.23,.66);
    if (area === grove) {
      nextBird=t+random(1.4,3.8);
      nextBurb=t+random(.26,.91)
    }
    if (area === town) {
      nextPick = t + .36;
      pick = 0;
      nextBird = t + random(1.6, 5.1);
      nextCricket = t + random(1, 3);
    }
  }

  // Short gestures leave long stretches of quiet between them. The glass
  // and solar harmonics share the open fifths of the traveling music.
  function detail(t) {
    const pan = random(-.67, .67), bus = area.bus;
    if(area===deck){
      // Strained timber and a pair of taps from the rigging.
      rustle(t,330,.055,.08,1.2,pan,bus);
      tone(t,reed,132,.012,.21,.6,pan,86,bus);
      tone(t+.21,harp,258,.008,.11,.48,pan,164,bus);
      for(const gap of [.84,.95])tone(t+gap,harp,196,.016,.004,.18,-pan,122,bus);
      nextDetail=t+random(4,9);return
    }
    if (area === lodge) {
      const f = random(154, 218);
      rustle(t, 520, .036, .09, .65, pan, bus);
      tone(t, reed, f, .009, .09, .49, pan, f * .84, bus);
      tone(t + .14, reed, f * .95, .006, .05, .4, pan, f * .79, bus);
    } else if (area === roots) {
      const f = random(350, 548);
      rustle(t, 426, .054, .44, 1.8, -pan, bus);
      tone(t + .37, 'sine', f, .015, .01, .36, pan, f * 1.54, bus);
      tone(t + .59, 'sine', f, .005, .02, .54, -pan, f * 1.54, bus);
    } else if (area === glass) {
      const f = hz(Math.random() < .5 ? 74 : 81);
      tone(t, 'sine', f, .012, .16, 2.8, pan, f * 1.003, bus);
      tone(t + .08, 'sine', f * 2.014, .004, .08, 1.7, -pan, f * 2, bus);
      tone(t + random(.43, .9), 'sine', f * 1.5, .008, .24, 2.6, -pan, f * 1.5, bus);
    } else if (area === solar) {
      const f = hz(Math.random() < .5 ? 38 : 45);
      tone(t, reed, f, .026, 1.38, 4.5, pan, f * 1.012, bus);
      tone(t + .34, 'sine', f * 3.01, .011, 1.5, 4, -pan, f * 3, bus);
      rustle(t + .75, 725, .027, .68, 1.9, -pan, bus);
    }
    nextDetail = t + random(9, 21);
  }

  // The slight mismatch between the upper partials gives the bronze a slow
  // shimmer. A distant peal and a hand-rung bell use the same instrument.
  function peal(t, f, v, pan, dest = voices) {
    tone(t, 'sine', f * .5, v * .51, .028, 4.9, pan, f * .5, dest);
    tone(t, 'sine', f, v, .009, 5.6, pan, f, dest);
    tone(t, 'sine', f * 1.198, v * .31, .012, 2.1, pan, f * 1.198, dest);
    tone(t, 'sine', f * 2.008, v * .42, .005, 3.3, pan, f * 2.008, dest);
    rustle(t, 1450, v * .73, .002, .09, pan, dest);
  }

  // The shift signal climbs A, C, D. Each lantern picks out one note
  // an octave higher. Only the newly cast bell carries the full bass.
  const shiftNotes = [57, 60, 62];
  function shiftCall(t, cue) {
    const full = cue === 'firstPeal', dark = cue === 'lastLight';
    const notes = dark ? [57, 53, 50] : shiftNotes;
    const pan = full ? -.08 : dark ? .04 : .39;
    for (let i = 0; i < 3; i++) {
      const at = t + [0, .43, .68][i] * (dark ? 1.28 : 1);
      const f = hz(notes[i]);
      if (full && i === 2) {
        peal(at, f, .089, pan);
        // A wooden clapper, the hum below the gallery, and the slightly
        // detuned far rim beating against the bell's upper partial.
        tone(at, harp, 131, .072, .004, .22, pan, 57);
        tone(at + .022, 'sine', f / 4, .046, .065, 4);
        tone(at + .054, 'sine', f * 2.014, .021, .04, 2.9, .24);
        continue;
      }
      const v = full ? .055 : dark ? .036 - i * .01 : .032;
      const length = i === 2 ? 3.7 : 2.15;
      tone(at, 'sine', f, v, full ? .008 : .058, length, pan);
      tone(at, 'sine', f * 2.008, v * (full ? .5 : .27), .013, length * .61, pan);
      tone(at, 'sine', f * 1.198, v * .28, .025, 1.16, -pan * .5);
      rustle(at, full ? 1440 : 620, v * .98, .004, .134, pan);
    }
    if (dark) rush(t, 840, 1680, 190, .071, .084, 1.42, .12);
  }

  function waylamp(t, index) {
    const f = hz(shiftNotes[index] + 12);
    // Wick catches, then the tiny glass chimney rings in its brass seat.
    rustle(t, 2430, .072, .002, .088, -.08);
    rush(t + .015, 840, 1380, 360, .065, .077, .38, .09);
    tone(t + .047, 'sine', f, .056, .007, 1.42, .04);
    tone(t + .047, 'sine', f * 2.008, .019, .004, .61, -.12);
    tone(t + .054, 'sine', f * 2.74, .007, .003, .24, .15);
  }

  // Keep the shape and rhythm of each entrance audible in the faster
  // second movement and in the slow, reversed phrase when the hall falls.
  // Roots also supply the low note of the corresponding counter cue.
  const themes = [null,
    {root:50, notes:shiftNotes,        times:[0, .27, .43]},       // Bronze, A C D
    {root:41, notes:[53, 48, 51, 53], times:[0, .23, .32, .49]},  // Undertow
    {root:43, notes:[67, 63, 62, 55], times:[0, .21, .34, .41]},  // Closing jaws
    {root:57, notes:[57, 64, 69, 73], times:[0, .11, .22, .4]},   // Crown
    {root:45, notes:[76, 73, 69],     times:[0, .31, .46]},       // Ferry whistle
    {root:53, notes:[65, 60, 68],     times:[0, .17, .4]}         // Echo
  ];
  let phraseBus;
  function rulerNote(t, site, f, v, span, pan, bus) {
    const note = (wave, pitch, level, attack, decay, end = pitch, delay = 0) =>
      tone(t + delay, wave, pitch, v * level, attack, decay * span, pan, end, bus);
    switch (site) {
      case 1:
        note(harp, f, 1, .005, 1);
        note('sine', f * 2.008, .43, .003, .82);
        break;
      case 2:
        note(reed, f, 1, .065, .94);
        note('sine', f * 1.9, .51, .079, .68, f * 2);
        break;
      case 3:
        note(harp, f, 1, .004, .64);
        note(reed, f * 1.026, .42, .017, .81, f, .024);
        break;
      case 4:
        note(reed, f, 1, .012, .81);
        note(harp, f * 2, .31, .004, .52);
        break;
      case 5:
        note('sine', f, 1, .03, .91, f * .991);
        note(harp, f * .47, .66, .004, .36, f * .24);
        break;
      case 6:
        note(reed, f, .91, .054, .87);
        note('sine', f * 2.01, .45, .034, .65, f * 2, .102);
        break;
    }
  }

  function rulerPhrase(t, site, cue) {
    const theme = themes[site];
    if (!theme) return;
    const {root, notes, times} = theme;
    const turn = cue === 'rulerTurn', fall = cue === 'rulerFall';
    // A fast kill can interrupt the change of phase. Fade just the previous
    // phrase, including its pending notes. Never silence an attack warning.
    if (phraseBus) phraseBus.gain.setTargetAtTime(0, t, .013);
    const bus = phraseBus = gain(orchestra, 1);
    const pace = fall ? 1.48 : turn ? .67 : 1;
    const span = fall ? .72 : turn ? .34 : .48;
    const lastNote = notes.length - 1;
    const pitch = hz(root);
    tone(t, reed, pitch, turn ? .072 : .055, .033, span * 1.76, 0, turn ? pitch * .5 : pitch, bus);
    for (let i = 0; i <= lastNote; i++) {
      const step = fall ? lastNote - i : i;
      const at = t + pace * (fall ? times[lastNote] - times[step] : times[step]);
      const f = hz(notes[step] + (turn && i === lastNote ? 12 : 0));
      const v = fall ? .058 - .006 * i : turn ? .069 : .061;
      const pan = .36 * (step / lastNote - .5);
      rulerNote(at, site, f, v, span, pan, bus);
    }
    if (turn) {
      // The warning remains audible with the score turned all the way down.
      rustle(t, 810, .094, .007, .23, 0, voices);
      tone(t + .39, harp, pitch * 2, .063, .005, .36, 0, pitch, bus);
    }
    if (fall) {
      tone(t + .81, 'sine', pitch, .054, .057, .73, 0, pitch, bus);
      tone(t + .81, reed, pitch * 1.5, .027, .06, .63, .09, pitch * 1.5, bus);
    }
    nextSong = t + 5.6;
  }

  // The breath ends well before the signal resolves. Only a completed
  // call or arriving reserve plays the answering horn.
  function patrol(t, cue, x) {
    const pan = Number.isFinite(x) ? bearing(x) : 0;
    switch (cue) {
      case 'watchCall':
        rush(t, 670, 2160, 1190, .122, .112, .183, pan);
        tone(t + .037, 'sine', hz(76), .048, .083, .21, pan, hz(83));
        break;
      case 'watchAnswer':
        tone(t, reed, hz(55), .076, .017, .29, pan);
        tone(t + .131, reed, hz(62), .071, .023, .4, pan);
        tone(t + .131, harp, hz(50), .044, .006, .28, pan);
        break;
      case 'rally':
        for (const beat of [0, .095]) {
          tone(t + beat, harp, 172, .079, .004, .17, pan, 83);
        }
        tone(t + .105, reed, hz(57), .06, .035, .31, pan, hz(60));
        break;
      case 'shieldCatch':
        rustle(t, 2580, .095, .002, .083, pan);
        tone(t, harp, 347, .068, .003, .14, pan, 171);
        tone(t + .003, 'sine', 1145, .034, .002, .18, pan, 1108);
        break;
      case 'rankBreak':
        rush(t, 1940, 4380, 250, .143, .005, .24, pan);
        tone(t, harp, 896, .056, .004, .24, pan, 395);
        tone(t + .051, harp, 507, .048, .005, .36, pan, 177);
        break;
    }
  }

  // Windup, contact and counter windows come from the simulation. Keep
  // the warning's last note close to its onset so a cancelled spell
  // cannot leave an unscheduled attack sounding over the next move.
  function duel(t, site, cue) {
    if (cue === 'unbound') {
      // The same bright, open fifth always means the keeper can answer.
      // Only the low, falling note beneath it belongs to the caster.
      const root = themes[site]?.root || 50;
      tone(t, harp, hz(root + 12), .072, .004, .28, 0, hz(root));
      rustle(t, 2240, .085, .003, .095);
      tone(t, reed, hz(74), .052, .004, .31, -.08);
      tone(t + .074, 'sine', hz(81), .057, .006, .49, .08);
      return;
    }
    const windup = cue === 'invoke';
    switch (site) {
      case 1: // Orra. Two links draw tight, then the bronze bell rings.
        if (windup) {
          for (const side of [-1, 1]) {
            const at = t + (side + 1) * .075, f = hz(side < 0 ? 62 : 69);
            rustle(at, 2190, .083, .003, .09, side * .16);
            tone(at, harp, f, .067, .004, .35, side * .16);
            tone(at, 'sine', f * 2.41, .027, .002, .22, -side * .11);
          }
        } else {
          rustle(t, 1470, .13, .002, .12);
          tone(t, harp, 213, .097, .005, .29, 0, 65);
          tone(t, 'sine', hz(50), .08, .009, .92);
          tone(t, 'sine', hz(62) * 1.198, .037, .006, .74, -.19);
          tone(t, 'sine', hz(62) * 2.008, .033, .003, .57, .19);
        }
        break;
      case 2: // Hollow King. A rising undertow breaks into spray.
        if (windup) {
          rush(t, 320, 1630, 520, .18, .27, .24, -.19);
          tone(t, reed, 105, .065, .21, .28, 0, 232);
          tone(t + .08, 'sine', 341, .038, .055, .21, .18, 768);
          tone(t + .17, 'sine', 489, .027, .045, .18, -.18, 914);
        } else {
          rush(t, 670, 2610, 172, .26, .013, .67, -.23);
          rush(t + .045, 1440, 3930, 1090, .15, .052, .65, .32);
          tone(t, reed, 164, .105, .012, .47, 0, 57);
        }
        break;
      case 3: // Mother Many. The jaws chatter faster as they close.
        if (windup) {
          [.0, .127, .214, .27].forEach((delay, i) => {
            const pan = i % 2 ? .29 : -.29;
            tone(t + delay, harp, 319 - 38 * i, .063, .003, .14, pan, 92);
            rustle(t + delay, 1130 + 561 * i, .099, .002, .072, pan);
          });
          tone(t, reed, 177, .041, .23, .24, 0, 169);
        } else {
          rush(t, 1990, 4070, 294, .16, .005, .23, -.16);
          rush(t + .052, 810, 1890, 112, .19, .01, .41, .16);
          tone(t, harp, 256, .075, .004, .42, -.13, 63);
          tone(t + .017, harp, 269, .066, .008, .36, .13, 58);
        }
        break;
      case 4: // Vale. A ladder of light gives way to crossing blades.
        if (windup) {
          [69, 76, 81, 85].forEach((note, i) =>
            tone(t + i * .067, reed, hz(note), .049 - .003 * i, .011, .46, i * .16 - .24));
          rush(t, 820, 3450, 2220, .062, .21, .25, 0);
        } else {
          for (const side of [-1, 1]) {
            const at = t + (side + 1) * .024;
            rush(at, 2620, 4720, 310, .127, .016, .35, side * .4);
            tone(at, 'sine', hz(81 + 4 * side), .043, .005, .36, side * .33, hz(57 - 4 * side));
          }
          tone(t, harp, 313, .071, .006, .27, 0, 97);
        }
        break;
      case 5: // Ferryman. A hollow knock and a lantern whistle drifting away.
        if (windup) {
          tone(t, harp, 229, .077, .004, .28, 0, 111);
          rustle(t, 787, .12, .002, .11);
          tone(t + .041, 'sine', 738, .046, .095, .36, -.29, 554);
          tone(t + .148, 'sine', 741, .027, .105, .31, .29, 557);
        } else {
          rush(t, 770, 2210, 480, .18, .015, .47, .23);
          tone(t, reed, 313, .076, .013, .6, -.24, 107);
          tone(t + .039, 'sine', 882, .032, .026, .65, .29, 439);
          tone(t + .131, 'sine', 441, .024, .037, .55, -.27, 220);
        }
        break;
      case 6: // First Voice. Three voices tune to one chord, then answer.
        if (windup) {
          [53, 60, 68].forEach((note, i) => {
            const f = hz(note);
            tone(t + i * .036, reed, f * (1.09 - i * .09), .043, .175, .28, (i - 1) * .26, f);
          });
          rush(t, 549, 1790, 770, .067, .24, .22, 0);
        } else {
          rustle(t, 1770, .09, .004, .12);
          for (const [i, note] of [53, 60, 65].entries()) {
            const f = hz(note);
            tone(t, harp, f, .047, .01, .55, (i - 1) * .21);
            tone(t + .147, 'sine', f * 2.01, .019, .024, .4, (1 - i) * .36);
          }
        }
        break;
    }
  }

  const tunes = [[38, 69, 65, 62], [34, 65, 62, 60], [41, 60, 65, 69], [36, 67, 64, 62]];
  function song(t) {
    const [root, a, b, c] = tunes[verse++ % tunes.length];
    const pan = area === lodge ? .08 : bearing(815) * .44;
    const volume = area === lodge ? .018 : .024;
    const f = hz(root), bus = area.bus;
    tone(t, reed, f, volume, 1.48, 6.8, -.2, f, bus);
    tone(t + .2, 'sine', f * 1.502, volume * .75, 1.73, 6, .2, f * 1.5, bus);
    for (const [delay, note] of [[.8, a], [2.25, b], [3.13, c]]) {
      const pitch = hz(note);
      tone(t + delay, reed, pitch * .992, volume * .86, .24, 3.6, pan, pitch, bus);
      rustle(t + delay, 1830, .009, .16, .8, pan, bus);
    }
    nextSong = t + random(10, 19);
  }

  function wheel(t, strength, pan) {
    // The wooden bearing knocks just before the paddle sheds its load.
    const v = strength * random(.014, .023);
    tone(t, harp, random(111, 138), v, .026, .36, pan, 73, area.bus);
    rustle(t + .09, 870, v * 2.6, .13, .86, pan, area.bus);
    rustle(t + .25, 2310, v * 1.5, .04, .49, pan, area.bus);
    nextWheel = t + random(1.74, 2.35);
  }

  function birds(t, volume, pan) {
    const f = random(1160, 1830), rising = Math.random() < .48;
    const count = Math.floor(random(2, 5));
    for (let i = 0; i < count; i++) {
      const up = (i % 2 === 0) === rising;
      tone(t + i * .17, 'sine', f * (up ? .91 : 1.18), volume / (1 + i * .15),
        .021, .18, pan, f * (up ? 1.37 : .79), area.bus);
    }
    if (Math.random() < .48) {
      tone(t + 1.06, 'sine', f * .83, volume * .6, .04, .32, -pan, f * 1.04, area.bus);
    }
    nextBird = t + random(4.4, 12);
  }

  // A six-eight round for paired strings. The first three notes echo the
  // waylamps. The last two bars leave space for a reply from the market.
  // Bass, six eighth notes, then the pipe's two dotted quarters. Zero rests.
  const round = [
    [50, 57, 60, 62, 69,  0, 67, 74, 77],
    [46, 65,  0, 62, 58,  0, 60, 74, 70],
    [41, 65, 69, 72, 69,  0, 65, 69, 72],
    [48, 67,  0,  0, 64, 62, 60, 76, 79],
    [50, 57, 60, 62, 65, 67, 69, 77, 74],
    [43, 70,  0, 67, 62,  0,  0, 79, 70],
    [48, 64, 67, 60,  0,  0,  0, 67, 72],
    [50, 62,  0,  0,  0,  0,  0, 69, 74]
  ];
  function strings(t, note, v, pan, span, bus) {
    const f = hz(note);
    tone(t, harp, f, v, .004, span, pan, f, bus);
    // The pick crosses the second string a little later. A few cents of
    // tuning drift give the sustained notes a soft tremolo.
    tone(t + .009, reed, f * 1.003, .51 * v, .006, span * .82, pan, f * 1.002, bus);
  }
  function streetSong(t, v) {
    if (v.alarm || (!v.festival && (v.hour < 6 || v.hour >= 21))) return false;
    const rest = v.poor || v.damage, hush = rest || v.scarce;
    const dance = v.festival && !hush;
    const close = near(190, v.bright ? 620 : 418);
    if (!dance && !close && !rest) return false;
    // Schedule only the next pluck. Crossing the street changes the
    // balance without restarting the tune or buffering a whole verse.
    if (nextPick > t + .17) return true;
    const at = Math.max(t + .012, nextPick);
    nextPick = at + (hush ? .39 : dance ? .24 : .3);
    const beat = pick % 6, line = Math.floor(pick / 6) % round.length;
    const reply = pick >= 6 * round.length;
    pick = (pick + 1) % (12 * round.length);
    const bar = round[line], down = beat % 3 === 0, pan = bearing(190);
    const bus = town.bus;
    if (rest) {
      // Lio has set down the lute. The low notes carry on in the wind.
      if (beat === 0) {
        const f = hz(bar[0]);
        tone(at, reed, f, .009, .35, 2.9, -.17, f * .995, bus);
      }
      return true;
    }
    const level = (close * close * .029 + (dance ? .012 : 0)) * (hush ? .58 : 1);
    if (beat === 0 && !hush) {
      const f = hz(bar[0]);
      tone(at, reed, f, level * .63, .032, 1.82, pan * .59, f, bus);
    }
    if (bar[beat + 1] && (down || (!hush && (!reply || dance)))) {
      strings(at + .016, bar[beat + 1], level * (down ? 1 : .68), pan, down ? 1.24 : .66, bus);
    }
    if (dance && down) {
      // Soft footfalls on the two strong beats, and a little reed pipe
      // across the square. The answer carries all the way to the dock.
      const side = bearing(beat ? 350 : 570);
      tone(at, 'sine', beat ? 168 : 132, .018, .006, .14, side, 74, bus);
      rustle(at + .012, beat ? 1250 : 820, .015, .004, .09, side, bus);
      if (reply || line >= 6) {
        const f = hz(bar[beat ? 8 : 7]);
        tone(at + .04, reed, f * .995, .009 + .009 * near(560, 510), .098, .89, bearing(560), f, bus);
      }
    }
    return true;
  }

  // The mill is silent on the first morning. Use its existing water stem
  // for distant rain and let the roof absorb the higher frequencies.
  let nextRain=0,waterCutoff=1830;
  function morning(){
    const s=current?.campaign;
    return area!==cavern && home && s && !s.legacy && !s.returns &&
      (current.mode==='lodge'||current.mode==='talk'||current.mode==='play') ? s.stage : 5
  }
  function showers(t,stage){
    const inside=area===lodge,woods=area===grove;
    const rain=stage<3?1:stage===3?.36:stage===4?.12:0;
    const cutoff=rain?(inside?960:woods?1650:2450):1830;
    if(cutoff!==waterCutoff)brook.cutoff.setTargetAtTime(waterCutoff=cutoff,t,.29);
    if(!rain)return 0;
    if(t>=nextRain){
      // Uneven clusters of taps on the boards, or spatters on the road.
      const pan=random(-.69,.29),weight=rain*(inside?.78:woods?.56:1);
      for(let i=0;i<3;i++){
        const at=t+.01+i*random(.042,.11);
        rustle(at,random(860,1930)*(inside?.57:1),weight*random(.012,.027),
          .004,random(.05,.13),pan+.07*i,area.bus)
      }
      if(inside)tone(t+.02,'sine',random(208,294),weight*.009,.004,.12,pan,154,area.bus);
      nextRain=t+random(.29,.88)/Math.sqrt(rain)
    }
    return rain*(inside?.035:woods?.024:.053)*(1+.12*Math.sin(t*1.1))
  }

  // Under the canopy, drops fall one at a time and an occasional branch
  // flexes overhead. The pond still has a voice on a dry return visit.
  function canopy(t,cold){
    const bus=grove.bus,pond=near(-830,240);
    if(t>=nextDetail){
      const side=random(-.62,.62),f=random(132,172);
      rustle(t,554,.038,.27,1.17,side,bus);
      tone(t+.18,reed,f,.009,.12,.69,side,f*.81,bus);
      tone(t+.32,reed,f*1.53,.005,.07,.52,side,f*1.22,bus);
      rustle(t+.35,1650,.021,.31,.89,-side,bus);
      nextDetail=t+random(6,13)
    }
    if(t>=nextBurb){
      const pan=pond>.3?bearing(-830):random(-.68,.68),f=random(405,610);
      rustle(t,1820,.016,.008,.085,pan,bus);
      tone(t+.008,'sine',f,.008+.005*pond,.005,.121,pan,f*1.62,bus);
      nextBurb=t+random(.56,2.1)*(cold||pond>.3?1:3)
    }
    if(t>=nextBird)birds(t,(cold?.005:.01)*(1-.75*night),random(-.74,.74))
  }

  // The stream is loudest at the flooded rails. Scatter solitary drops
  // through the rest of the tunnels and let their echoes cross the player.
  function tunnels(t,pond){
    const bus=cavern.bus;
    if(t>=nextBurb){
      const pan=pond>.3?bearing(582):random(-.72,.72),f=random(337,692);
      const v=.012+.006*pond;
      rustle(t,1800,.018,.006,.084,pan,bus);
      tone(t,'sine',f,v,.004,.139,pan,f*1.49,bus);
      tone(t+.17,'sine',f,v*.39,.016,.29,-pan,f*1.36,bus);
      nextBurb=t+random(.79,3.42)*(1-.61*pond)
    }
    if(t>=nextDetail){
      // Creak of a timber support and the sympathetic ring of stone.
      const x=listener<489?236:listener<930?742:1118;
      const pan=bearing(x),f=hz(x===236?69:x===742?65:62);
      rustle(t,421,.033,.16,1.07,-pan,bus);
      tone(t+.06,reed,137,.008,.17,.66,-pan,104,bus);
      tone(t+.31,'sine',f,.003+.007*near(x,285),.032,2.86,pan,f*.998,bus);
      nextDetail=t+random(7.2,14)
    }
  }

  function settlement(t) {
    const view = street && typeof homeLife !== 'undefined' && homeLife.view(street);
    const playing = scenePhase==='home'||view&&streetSong(t,view);
    if (!playing && home.cartographer && t > nextSong) song(t);
    if (area === lodge) {
      if (t > nextDetail && home.claims) detail(t);
      return;
    }
    if (home.garden && t > nextBird) {
      birds(t, .011 * (1 - .72 * night) * (.51 + .49 * near(70, 405)), bearing(70) + random(-.2, .2));
    }
    if (home.mill && t > nextWheel) wheel(t, .21 + .79 * near(140, 438), bearing(140));
    if (home.bell && t > nextBell) {
      peal(t, hz(62), .011 + .012 * near(560, 360), bearing(560), area.bus);
      nextBell = t + random(24, 53);
    }
    if (t > nextDetail) {
      const lantern = listener < 475 ? 150 : 800;
      if (!view?.poor && home.lantern && near(lantern, 222) && Math.random() < .68) {
        const f = hz(Math.random() < .5 ? 81 : 86), pan = bearing(lantern);
        tone(t, 'sine', f, .007, .07, 2.2, pan, f, area.bus);
        tone(t + .29, 'sine', f * 1.5, .004, .1, 1.8, pan, f * 1.5, area.bus);
      } else if (!view && home.claims && near(361, 248)) {
        pluck(t, 57, .023 * near(361, 248), bearing(361), 2.7, area.bus);
        pluck(t + .48, 62, .018 * near(361, 248), bearing(361), 2.4, area.bus);
      }
      nextDetail = t + random(7, 17);
    }
  }

  function airborne(t) {
    const bus = area.bus, room = drop.node?.region??drop.room, danger = strain * strain;
    const raid = drop.raid;
    if (raid?.town?.duel && !raid.defense && themes[raid.site]) {
      // Replace ambient birds and wheel knocks with the ruler's low refrain.
      // The last chord dies away into the bare wind and water at the hearth.
      if (!scenePhase && !raid.defeated && t > nextSong) {
        const {notes, times} = themes[raid.site];
        for (let i = 0; i < notes.length; i++) {
          const f = hz(notes[i] - 12);
          tone(t + times[i] * 3, reed, f, .014, .14, 1.22, .08, f, bus);
        }
        nextSong = t + 8.4;
      }
      return;
    }
    if (!scenePhase && t > nextSong) {
      const f = hz(area.note), v = .018 + .018 * danger + (room === 3 ? .014 : 0);
      tone(t, reed, f, v, .82, 5.6, -.17, f * .995, bus);
      tone(t + .32, 'sine', f * 1.51, v * .8, 1.43, 4.8, .17, f * (1.5 - .06 * danger), bus);
      nextSong = t + random(7, 11) - danger * 4;
    }
    if (room === 1 && t > nextWheel) wheel(t, .79, -.44);
    if (t > nextDetail) {
      const pan = random(-.67, .67);
      if (room === 0) {
        rustle(t, 1810, .039, .52, 1.35, pan, bus);
        if (strain < .55) birds(t, .006, -pan);
      } else if (room === 1) {
        tone(t, harp, 255, .017, .023, .48, pan, 178, bus);
        tone(t + .16, 'sine', 662, .009, .017, .86, pan, 647, bus);
      } else if (room === 2) {
        const f = random(310, 556);
        tone(t, 'sine', f, .019, .016, .43, pan, f * 1.4, bus);
        tone(t + .31, 'sine', f, .008, .022, .55, -pan, f * 1.4, bus);
      } else if (room === 3) {
        tone(t, reed, 116, .051, .032, .81, pan, 47, bus);
        tone(t + .38, reed, 99, .034, .032, .67, pan, 42, bus);
      } else {
        peal(t, hz(Math.random() < .5 ? 74 : 81), .012, pan, bus);
      }
      nextDetail = t + random(5, 12);
    }
    // A sudden drop in stability shortens even the current wait. Leave the
    // foreground free for movement, enemy telegraphs and the warning cues.
    nextGroan = Math.min(nextGroan, t + 1.35 + (1 - strain) * 10);
    if (t > nextGroan) {
      const f = random(123, 185), pan = random(-.69, .69), v = .009 + .032 * danger;
      tone(t, reed, f, v, .23, 1.16, pan, f * .51, bus);
      rustle(t + .09, 376, v * 2.6, .24, 1.35, pan, bus);
      tone(t + .29, harp, f * 1.47, v * .65, .072, .89, -pan, f * .71, bus);
      nextGroan = t + random(1.8, 3.5) + (1 - strain) * random(5, 10);
    }
  }

  function level(channel,value){
    if(!Object.hasOwn(levels,channel)||!Number.isFinite(value))return false;
    const n=levels[channel]=Math.round(Math.max(0,Math.min(100,value)));
    const targets=channel==='effects'?[voices,dry]:[channel==='music'?orchestra:worldMix];
    for(const dest of targets)dest?.gain.setTargetAtTime(amplitude(n),ctx.currentTime,.024);
    if(!n&&channel!=='music')restoreRoom();
    return true
  }
  function meter(){
    if(!awake()||!meterChannels)return [0,0];
    return meterChannels.map(({ear,data})=>{
      ear.getFloatTimeDomainData(data);
      let power=0;
      for(const sample of data)power+=sample*sample;
      return clamp(12*Math.sqrt(power/data.length))
    })
  }
  // The folio runs the same instruments on a private, unsaved scene.
  // Only a Play gesture creates a context. Changing a layer keeps its beat.
  function listen(site,index,resume){
    if(!Number.isInteger(site)||site<0||site>6||!Number.isInteger(index)||index<0||index>4||unavailable)return false;
    const replay=index===4&&preview?.site===site&&preview.index===4;
    const t=ctx?.currentTime||0;
    if(index===4&&(!replay||resume===false||resume==null&&t-lastEnding>=13)){
      if(replay)(site?islandScore:sanctuary)?.reset(t);
      lastEnding=t
    }
    if(preview?.story)ferry?.reset(t);
    preview={site,index};
    const feast=index===2,embers=[14,16,36,4,0][index];
    const g={heardDemo:index,x:190,cam:190,active:true,mode:!site&&index===4?'ashes':'play',
      floor:site?1:0,equipped:0,homeTime:24,enemies:[],hazards:[],
      haven:{restored:[0,3,7,7,7][index],cinders:embers,forge:feast,garden:feast,mill:feast,bell:feast},
      realm:{embers,food:[6,7,15,1,0][index],links:feast?2:0,hearth:{}}};
    if(site)g.drop={stability:100,room:0,node:{region:[0,1,4,0,1,4][site-1]},
      raid:{town:{lane:'street'},site,defeated:index===4}};
    place(g);
    muted=paused=false;
    if(!ctx||!timer)start();
    else if(ctx.state!=='running')sync();
    else tick();
    return !!ctx&&!unavailable
  }
  // Page turns are explicit gestures. The book shares the folio's single
  // audio clock, without starting a second performance under the reader.
  function storyCue(site,outcome){
    if(unavailable)return;
    if(outcome==='ashes')return listen(0,4,false);
    preview={story:true,site:-1};
    place({mode:'book',x:0,haven:{},enemies:[]});
    paused=muted=false;
    if(!ctx||!timer)start();
    else if(ctx.state!=='running')sync();
    else tick();
    if(ferry&&!unavailable)ferry.play(site?'remember':'crossing',ctx.currentTime+.018,site||outcome)
  }
  function soundRoom(t){
    const raid=current?.drop?.raid;
    const lane=raid&&!raid.defense&&raid.town?.lane;
    const key=preview?'folio':current?.passage?.kind||lane||(area===lodge?'cabin':'open');
    if(key===roomKey)return;
    roomKey=key;
    const stone=area===cavern||['below','vault','spire'].includes(key);
    const snug=area===lodge||key==='forge';
    const outside=key==='roof'||key==='deck';
    const wet=preview ? .25 : stone ? .68 : snug ? .19 : outside ? .15 : area.wet;
    reflections.gain.setTargetAtTime(wet,t,.28);
    const bounce=stone?.29:snug?.11:outside?0:.042;
    early?.forEach((tap,i)=>tap.setTargetAtTime(bounce*(i?.56:1),t,.12))
  }
  function tick() {
    if (!awake()) return;
    const t = ctx.currentTime;
    if (area !== mixed || localMusic !== !!(home || drop)) transition(t);
    soundRoom(t);
    scenePhase=director?.read(current,t)??null;
    const hush=!!preview||scenePhase==='ashes';
    if(breathing===hush){
      breathing=!hush;
      roomGate.gain.setTargetAtTime(hush?0:1,t,hush?.047:.35);
      if(hush){restoreRoom();environment?.reset()}
    }
    if(scenePhase==='ashes')ferry?.reset(t);
    const stage=morning(),cold=stage<3;
    sanctuary?.tick(current,t,area===grove?'woods':cold?'cold':scenePhase);
    if(current)islandScore?.tick(current,t,scenePhase);
    if(hush)return;
    if(cold)environment?.reset();
    else if(current)environment?.tick(current,t,scenePhase);
    if (!scenePhase && !localMusic && nextBar < t + .24) phrase(Math.max(t + .02, nextBar));
    const warmth = cold ? localFire*.32 : area === town && !home ? fire : localFire;
    const gust = drop ? strain * strain * (.082 + .034 * Math.sin(t * 1.4)) : 0;
    const water = area===cavern ? near(582,263) : area===grove ? near(-830,240) :
      home ? (home.mill ? .24 + .84 * near(140, 497) : 0) : 1;
    wind.level.setTargetAtTime(area.breeze * (.043 + .018 * Math.sin(t * .58) + speed * .042) + gust, t, .52);
    const rain=showers(t,stage);
    const stream=area.water*water*(.029+.006*Math.cos(t*1.3));
    brook.level.setTargetAtTime(area===grove?rain+stream:rain||stream,t,.34);
    hearth.level.setTargetAtTime(.073 * warmth * random(.7, 1.15), t, .16);
    if (warmth > .08 && t > nextPop) {
      const pan = Math.max(-.58, Math.min(.58, distanceToFire / 186)) + random(-.1, .1);
      rustle(t, random(620, 3750), random(.02, .077) * warmth, .002, random(.025, .15), pan, area.bus);
      nextPop = t + (cold?random(1.42,3.4):random(.09,.61));
    }
    if(area===cavern)return tunnels(t,water);
    if(area===grove)return canopy(t,cold);
    if(cold)return;
    if (drop) return airborne(t);
    if (home) return settlement(t);
    if (area !== town) {
      if (t > nextDetail) detail(t);
      return;
    }
    if (t > nextBurb) {
      const f = random(390, 720);
      tone(t, 'sine', f, .004, .019, .16, random(.1, .54), f * 1.44, town.bus);
      nextBurb = t + random(.4, 2.6);
    }
    if (night < .6 && t > nextBird) {
      const pan = random(-.81, .81), f = random(1260, 1810);
      const count = Math.floor(random(2, 5));
      for (let i = 0; i < count; i++) {
        tone(t + .18 * i, 'sine', f * (i % 2 ? 1.17 : .92), .008 * (1 - night),
          .026, .17, pan, f * (i % 2 ? .81 : 1.43), town.bus);
      }
      nextBird = t + random(5, 14);
    }
    if (night > .27 && t > nextCricket) {
      const f = random(2990, 3510), pan = random(-.84, .84);
      for (let i = 0; i < 4; i++)
        tone(t + .068 * i, 'sine', f, .0034 * night, .014, .073, pan, f * 1.055, town.bus);
      nextCricket = t + random(1.5, 4.3);
    }
  }

  const spacing = {
    oreSplit:.13, stoneThump:.12, shellPop:.044, stoneFall:.52, chestOpen:.38, mendHearth:.68,
    slimeLand:.14, slimePop:.035, woodSnap:.105,
    welcomeHome:3, supper:1.1, mended:1.2, guestGift:1.3,
    step:.081, wade:.081, strike:.035, pottery:.164, harvest:.12, crumble:.28, bell:.85, echo:.38,
    airlift:1.1, fogSignal:1.5, fogReply:1.5, forwardMast:1.8,
    shiftBell:1.6, waylamp1:.4, waylamp2:.4, waylamp3:.4, castPour:1, quench:.8, firstPeal:2, lastLight:1.6,
    invoke:.17, unleash:.09, unbound:.22,
    rulerArrival:.8, rulerTurn:.6, rulerFall:.9,
    watchCall:.41, watchAnswer:.47, rally:.43, shieldCatch:.127, rankBreak:.21,
    peal:.31, undertide:.18, briarfall:.14, skybreak:.18, cinderstep:.21, wingbeat:.11,
    rankup:.58, craft:.22, insight:.19, rare:.63, poison:.28, frost:.23, thunder:.34,
    sunbreak:.4, stillwall:.35, slipstream:.27
  };
  function play(name, a = 0, b = 0, c, beat = 0, hit) {
    if (!awake() || preview || current?.mode==='ashes') return;
    const t = ctx.currentTime + .006;
    const gap = t - (last[name] ?? -Infinity);
    if (gap < (name === 'strike' && c ? .018 : spacing[name] ?? .065)) return;
    last[name] = t;
    if(ferry?.play(name,t,a)||steps?.play(name,t,current,a,b,c))return;
    const run = (notes, dt, volume) => notes.forEach((n, i) =>
      pluck(t + i * dt, n, volume, random(-.23, .23)));
    switch (name) {
      case 'oreSplit': {
        const pan=.68*Math.tanh(a/103),f=random(641,749);
        rustle(t,2240,.074,.001,.097,pan);
        tone(t,harp,219,.058,.003,.128,pan,101);
        tone(t+.016,'sine',f,.033,.002,.79,pan,f*.984);
        for(const [dt,m] of [[.062,1.43],[.121,1.77],[.209,1.21]]){
          rustle(t+dt,1750,.022,.002,.06,pan);
          tone(t+dt,'sine',f*m,.013,.004,.195,-pan*.4,f*m*.98)
        }
        break
      }
      case 'stoneThump':
      case 'stoneFall': {
        // One heavy foot or a cascading collapse. Aim the first hit
        // straight at the source, then scatter the smaller fragments.
        const fall=name==='stoneFall',pan=.79*Math.tanh(a/130);
        const v=(fall?.084:.067)*(1-.87*clamp(Math.abs(a)/380));
        tone(t,reed,fall?132:167,v,.005,fall?.78:.38,pan,49);
        tone(t+.018,'sine',91,v*.86,.031,fall?1.2:.44,pan,43);
        rustle(t,460,v,.005,fall?.54:.26,pan);
        for(let i=0;i<(fall?7:2);i++){
          const side=pan*.47+random(-.39,.39),at=t+.046+i*random(.067,.104);
          const w=v*.63/(1+i*.31);
          rustle(at,random(870,2210),w,.003,.13,side);
          tone(at,harp,random(211,352),w*.78,.009,.172,side,114)
        }
        if(fall)tone(t+.41,'sine',hz(62),.022,.11,2.6,-pan,hz(62));
        break
      }
      case 'shellPop': {
        const pan=.7*Math.tanh(a/119),f=random(370,451);
        rustle(t,1640,.063,.002,.078,pan);
        tone(t,harp,f,.05,.002,.102,pan,f*.41);
        tone(t+.053,harp,f*.69,.027,.003,.131,-pan*.65,133);
        rustle(t+.09,2460,.028,.006,.094,pan);
        break
      }
      case 'chestOpen': {
        // Turn the brass catch, lift the lid, then hear two bright notes.
        const pan=.57*Math.tanh(a/120);
        tone(t,harp,727,.027,.002,.086,pan,542);
        rustle(t,2860,.055,.003,.118,pan);
        tone(t+.078,reed,172,.034,.026,.38,pan,248);
        strings(t+.16,69,.037,-.15,1.35,voices);
        strings(t+.29,74,.029,.18,1.93,voices);
        break
      }
      case 'mendHearth': {
        const pan=.52*Math.tanh(a/113);
        tone(t,harp,214,.068,.003,.235,pan,109);
        rustle(t+.083,648,.067,.11,.82,pan);
        for(const [i,n] of shiftNotes.entries())strings(t+.15+i*.143,n,.038,pan*.5+(i-1)*.21,1.8,voices);
        peal(t+.49,hz(62),.024,pan);
        break
      }
      case 'slimeLand':
      case 'slimePop': {
        // A soft falling pitch on compression and a rising bubble as the
        // jelly springs back. Falloff keeps the next clearing quiet.
        const pop=name==='slimePop',pan=.74*Math.tanh(a/92);
        const v=(pop?.068:.033)*clamp(1-Math.abs(a)/225);
        if(!v)break;
        const f=random(162,208);
        tone(t,'sine',f,v,.005,.132,pan,f*.47);
        rustle(t,790,v*.55,.006,.082,pan);
        tone(t+.036,'sine',f*1.27,v*.69,.007,.146,pan,f*(pop?3.12:1.87));
        if(pop)tone(t+.096,'sine',f*2.17,v*.36,.004,.111,pan*.76,f*4.31);
        break
      }
      case 'woodSnap': {
        const pan=.63*Math.tanh(a/115);
        // The splinter cracks first, then the two halves knock together.
        rustle(t,2840,.078,.002,.066,pan);
        tone(t,harp,random(306,341),.062,.002,.092,pan,156);
        rustle(t+.045,1390,.046,.004,.117,pan);
        tone(t+.08,harp,185,.041,.004,.194,-pan,97);
        break
      }
      case 'welcomeHome':
        // The musician plays the street pickup. Two voices answer from
        // either end of the quay as the last note settles.
        shiftNotes.forEach((n, i) => strings(t + i * .153, n, .04, -.27, 1.15, voices));
        tone(t + .48, reed, hz(65), .028, .085, 1.23, .23);
        tone(t + .68, 'sine', hz(69), .027, .027, 1.18, -.19);
        break;
      case 'supper':
        // Spoon against a bowl, then the hollow ring of a second bowl.
        for (const [delay, note, pan] of [[0, 77, -.16], [.164, 81, .12]]) {
          const f = hz(note);
          rustle(t + delay, 2120, .038, .003, .069, pan);
          tone(t + delay, 'sine', f, .038, .003, .45, pan);
          tone(t + delay, 'sine', f * 2.59, .009, .002, .17, pan);
        }
        strings(t + .31, 62, .029, 0, 1, voices);
        break;
      case 'mended':
        for (const delay of [0, .107]) {
          tone(t + delay, harp, 179, .055, .003, .18, -.11, 84);
          rustle(t + delay, 1460, .051, .003, .12, -.11);
        }
        strings(t + .24, 57, .035, .14, .82, voices);
        strings(t + .38, 62, .039, .14, 1.1, voices);
        break;
      case 'guestGift': {
        // An island's own instrument joins the local strings.
        const site = Number.isInteger(a) && themes[a] ? a : 1;
        strings(t, 62, .032, -.18, 1.1, voices);
        rulerNote(t + .113, site, hz(69), .032, .58, .2, voices);
        rulerNote(t + .25, site, hz(74), .031, .9, .2, voices);
        break;
      }
      case 'rulerArrival':
      case 'rulerTurn':
      case 'rulerFall':
        rulerPhrase(t, a, name);
        break;
      case 'watchCall':
      case 'watchAnswer':
      case 'rally':
      case 'shieldCatch':
      case 'rankBreak':
        patrol(t, name, arguments[1]);
        break;
      case 'invoke':
      case 'unleash':
      case 'unbound':
        duel(t, a, name);
        break;
      case 'record':
        if(gap<5)return;
        rustle(t,720,.034,.07,.65,.12);
        [50,45,46,48].forEach((n,i)=>pluck(t+i*1.35,n,.045,-.2,1.65));
        run([62,65,69,72,69,64,65,62,57,60,64,62],.45,.04);
        break;
      case 'songbird':birds(t,.05,.16);break;
      case 'purr':
        tone(t,reed,308,.029,.08,.35,-.16,504);
        tone(t+.15,reed,495,.02,.06,.44,-.16,275);
        rustle(t+.38,170,.04,.17,.69,-.16);break;
      case 'rankup':
        tone(t, reed, hz(50), .067, .036, 1.1);
        run([62, 65, 69, 74], .105, .052);
        tone(t + .34, 'sine', hz(81), .033, .028, 1.65, .19);
        break;
      case 'craft':
        tone(t, harp, 262, .093, .003, .25, -.14, 103);
        rustle(t, 2560, .13, .004, .2, -.14);
        tone(t + .12, harp, 392, .065, .005, .27, .12, 196);
        tone(t + .127, 'sine', 883, .044, .003, .94, .12, 878);
        break;
      case 'insight':
        tone(t, reed, hz(69), .036, .008, .32, -.09);
        tone(t + .072, 'sine', hz(76), .029, .017, .58, .09);
        break;
      // Each coat recalls the ruler who dropped it. Shorten the phrase so
      // the attack and dodge sounds still have room for their own tails.
      case 'peal': {
        const [a, c, d] = themes[1].notes.map(hz);
        tone(t, harp, 2*a, .033, .003, .19, -.14);
        tone(t + .049, harp, 2*c, .031, .004, .21, .14);
        tone(t + .097, 'sine', 2*d, .045, .005, .41);
        tone(t + .097, 'sine', 2*d*2.008, .017, .004, .31, .08);
        break;
      }
      case 'undertide': {
        const [a,b,c,d] = themes[2].notes.map(hz);
        rush(t, 457, 1720, 328, .059, .125, .33, 0);
        tone(t, reed, 2*a, .031, .046, .25, -.17, 2*b);
        tone(t + .112, reed, 2*c, .034, .064, .31, .17, 2*d);
        break;
      }
      case 'briarfall':
        themes[3].notes.forEach((note, i) =>
          tone(t + i*.044, harp, hz(note), .034, .002, .14, i%2 ? .12 : -.12));
        rustle(t + .067, 1370, .041, .009, .2);
        break;
      case 'skybreak': {
        // Turn Vale's ascending fanfare into a single downward stroke.
        const [a,b,c,d] = themes[4].notes.map(hz);
        tone(t, 'sine', 2*d, .034, .006, .18, .12, c);
        tone(t + .05, reed, b, .043, .005, .26, -.12, a*.5);
        rustle(t + .063, 890, .056, .002, .125);
        break;
      }
      case 'cinderstep':
        // Only the ignition crackles, even when several prints catch.
        themes[5].notes.forEach((note, i) => {
          const at = t + .027 + i*.064, f = hz(note), pan = .16*(i-1);
          rustle(at, 2240 + 620*i, .052 - .011*i, .003, .079, pan);
          tone(at, 'sine', f, .028 - .005*i, .004, .143, pan, f*1.5);
        });
        break;
      case 'wingbeat': {
        const [a,b,c] = themes[6].notes.map(hz);
        rush(t, 1090, 3740, 1750, .052, .027, .155, -.16);
        tone(t, 'sine', 2*a, .033, .008, .14, -.1, 4*b);
        tone(t + .07, 'sine', 4*c, .024, .005, .23, .1);
        break;
      }
      case 'sunbreak':
        rush(t, 320, 2510, 211, .26, .035, .85, .19);
        tone(t, reed, 219, .13, .009, .49, 0, 57);
        tone(t + .048, harp, hz(57), .077, .035, .88, -.24, hz(69));
        tone(t + .092, 'sine', hz(74), .041, .048, 1.16, .24);
        break;
      case 'stillwall':
        tone(t, harp, 144, .126, .006, .36, 0, 61);
        rustle(t, 792, .19, .004, .32);
        tone(t + .012, 'sine', 429, .057, .007, .94, -.23);
        tone(t + .024, 'sine', 432, .039, .012, .83, .23);
        break;
      case 'slipstream':
        rush(t, 367, 1980, 381, .21, .026, .31, -.5);
        rush(t + .06, 1320, 740, 182, .184, .031, .45, .5);
        tone(t + .035, 'sine', 407, .035, .026, .36, .24, 1046);
        break;
      case 'rare':
        peal(t, hz(69), .042, -.11);
        pluck(t + .122, 74, .044, .17, 1.6);
        pluck(t + .268, 81, .039, -.16, 1.5);
        break;
      case 'poison':
        rush(t, 870, 3950, 1870, .096, .018, .47, -.14);
        tone(t + .028, 'sine', 292, .038, .01, .25, .14, 139);
        tone(t + .119, 'sine', 444, .027, .012, .18, -.14, 187);
        break;
      case 'frost':
        rustle(t, 3050, .122, .006, .26);
        tone(t + .007, 'sine', 1180, .039, .008, .56, .21, 1170);
        tone(t + .065, 'sine', 1781, .024, .004, .42, -.21, 1715);
        break;
      case 'thunder':
        rush(t, 930, 3920, 161, .235, .003, .22, -.21);
        tone(t + .021, reed, 161, .101, .011, .59, 0, 45);
        rush(t + .074, 791, 346, 98, .255, .034, .82, .24);
        break;
      case 'takeoff':
        rustle(t, 570, .18, .025, .51, -.23);
        rush(t + .03, 110, 1020, 2470, .18, .46, 1.7, .28);
        tone(t + .06, reed, hz(38), .079, .26, 1.8, -.15, hz(50));
        tone(t + .34, reed, hz(57), .05, .35, 1.9, .2, hz(62));
        break;
      case 'harvest': {
        const f = hz(Math.random() < .5 ? 74 : 81), pan = random(-.19, .19);
        rustle(t, random(850, 1790), .15, .004, .22, pan);
        tone(t, harp, 291, .052, .006, .14, pan, 122);
        tone(t + .06, 'sine', f * .76, .042, .008, .48, -pan, f);
        break;
      }
      case 'rescue':
        tone(t, reed, hz(62), .065, .1, 1.8, -.25);
        tone(t + .24, reed, hz(69), .057, .1, 1.6, .24);
        pluck(t + .56, 72, .06, -.11);
        pluck(t + .8, 74, .051, .12);
        break;
      case 'extract':
        rush(t, 2490, 730, 148, .16, .23, 1.2, -.21);
        chord(t, [38, 45, 53, 60], 2.2, .046);
        run([69, 65, 62, 57, 62], .17, .054);
        break;
      case 'shiftBell':
      case 'firstPeal':
      case 'lastLight':
        shiftCall(t, name);
        break;
      case 'airlift':
        rustle(t, 2030, .076, .003, .11, -.1);
        tone(t, 'triangle', 188, .083, .007, .32, -.12);
        rush(t+.05, 210, 1380, 440, .092, .38, 1.34, .14);
        waylamp(t+.71, 1);
        break;
      case 'forwardMast':
        // Ratchet up, cloth catches the wind, then the ship answers.
        for(let i=0;i<3;i++)tone(t+i*.095,harp,155+i*26,.052,.003,.09,-.18,73);
        rustle(t+.17,1620,.049,.08,.42,.12);
        waylamp(t+.27,1);
        tone(t+.79,reed,hz(62),.043,.07,1.1,.32);
        tone(t+.84,'sine',hz(69),.031,.05,1.25,.32);
        break;
      case 'fogSignal':
      case 'fogReply': {
        // The second flash is a fifth above the first. A softer pair
        // answers from the far side of the stereo field on the crossing.
        const aboard=name==='fogReply';
        if(aboard)waylamp(t,0);
        for(let i=0;i<2;i++){
          const start=t+(aboard?.48:0)+i, f=hz(i?74:67);
          tone(start,'sine',f,.046,.034,1.47,aboard?.36:-.14);
          tone(start+.01,'sine',f*2.008,.011,.025,.87,.15)
        }
        break;
      }
      case 'waylamp1':
      case 'waylamp2':
      case 'waylamp3':
        waylamp(t, Number(name.at(-1)) - 1);
        break;
      case 'castPour':
        // The mould latch trips, then bronze rolls down the trough.
        tone(t, harp, 178, .072, .006, .22, -.18, 78);
        rustle(t, 1330, .086, .003, .18, -.18);
        rush(t + .06, 390, 790, 166, .21, .21, 1.72, -.21);
        rush(t + .19, 190, 443, 113, .26, .33, 1.93, .18);
        tone(t + .22, reed, 74, .063, .21, 1.45, .1, 57);
        break;
      case 'quench':
        // Two channels meet in a bright hiss. Drops cool the rim.
        rush(t, 625, 3120, 860, .112, .085, 1.29, -.31);
        rush(t + .069, 885, 4240, 1370, .091, .14, 1.12, .31);
        for (const [delay, f, pan] of [[.32, 716, -.13], [.43, 961, .16], [.66, 812, .08]]) {
          tone(t + delay, 'sine', f, .022, .002, .12, pan, f * 1.46);
        }
        break;
      case 'steamWarn':
        // The two valve clicks lead the vent by 1.2 seconds.
        rustle(t, 1580, .052, .002, .09, -.1);
        rustle(t + .22, 2010, .046, .002, .09, .1);
        rush(t + .1, 920, 2270, 1450, .033, .54, .42, 0);
        break;
      case 'steamJet':
        rush(t, 1230, 3720, 750, .12, .05, .65, 0);
        break;
      case 'crumble':
      case 'collapse': {
        const fall = name === 'collapse', pan = random(-.42, .42);
        rustle(t, 1370, fall ? .27 : .16, .004, .29, pan);
        tone(t, harp, random(144, 183), fall ? .18 : .09, .009, fall ? 1.7 : .64, pan, 44);
        rush(t + .03, 943, 372, 113, fall ? .41 : .21, .08, fall ? 2.42 : .87, -pan);
        for (let i = 1; i <= (fall ? 6 : 3); i++) {
          rustle(t + i * random(.058, .117), random(526, 2090), .19 / i, .005, .38, random(-.63, .63));
        }
        if (fall) {
          tone(t + .26, reed, 89, .12, .29, 2.6, -.15, 35);
          rush(t + .39, 160, 655, 79, .32, .38, 2.26, .31);
        }
        break;
      }
      case 'drip': {
        // The animation sends a single contact as the drop hits the pail.
        if(morning()>=3||area!==lodge)break;
        const pan=Math.max(-.65,Math.min(.65,a/220));
        const weight=1-.72*clamp(Math.abs(a)/300);
        tone(t,'sine',random(449,519),weight*.015,.004,.097,pan,751,lodge.bus);
        tone(t+.014,'sine',302,weight*.008,.008,.34,pan,301,lodge.bus);
        break;
      }
      case 'restore':
        if(morning()===3){
          rush(t,229,915,294,.085,.135,.82,0);
          rustle(t+.045,1560,.043,.014,.21,-.12);
          sanctuary?.kindle?.(t);
          nextPop=t+.24;
          break;
        }
        tone(t, harp, 193, .076, .006, .31, -.17, 103);
        rustle(t, 816, .12, .012, .33, -.17);
        run([50, 57, 65, 69], .137, .058);
        peal(t + .62, hz(74), .037, .13);
        break;
      case 'bell':
        peal(t, hz(62), .091, -.09);
        nextBell = t + random(28, 53);
        break;
      case 'echo':
        rush(t, 360, 1880, 722, .084, .19, .84, .2);
        tone(t, 'sine', hz(69), .047, .23, 1.6, -.36, hz(74));
        tone(t + .33, 'sine', hz(74), .031, .09, 2, .38);
        tone(t + .73, 'sine', hz(81), .018, .08, 1.74, -.22);
        break;
      case 'equip':
        run([62,69,74],.066,.078);rustle(t,2900,.057,.015,.24);break;
      case 'mount':
        tone(t,'sine',530,.05,.03,.22,0,920);run([62,69],.1,.04);break;
      case 'knock': {
        // One knuckle on the door, with the hollow answer of a loose board.
        const f=random(168,181),v=random(.045,.058);
        rustle(t,649,v,.003,.086,-.22);
        tone(t,harp,f,v,.002,.19,-.22,f*.81);
        tone(t+.013,'sine',f*1.63,v*.41,.005,.163,-.15,f*1.53);
        break;
      }
      case 'door':
        rustle(t,560,.105,.03,.25);tone(t,harp,181,.08,.006,.32,0,82);break;
      case 'sword':
      case 'spear':
      case 'greatsword':
        swish(t, name, a, b, c);break;
      case 'strike':
        strike(t, a, b, gap, c, beat, hit);break;
      case 'tip': tip(t, a);break;
      case 'dodge':
        dodge(t, a, b);break;
      case 'spellcut':
      case 'evade':
        evade(t, a, name === 'spellcut');break;
      case 'impact':
        rustle(t,1860,.094,.003,.14);tone(t,reed,240,.076,.006,.20,0,68);break;
      case 'launch':
        tone(t,reed,390,.042,.009,.18,a,830);rustle(t,1240,.061,.01,.18,a);break;
      case 'jump': jump(t, a, c);break;
      case 'land': landing(t, a, b, c);break;
      case 'step': footstep(t, a, b);break;
      case 'pottery': pottery(t, a);break;
      case 'wood':
        rustle(t, 850, .16, .005, .26);
        tone(t, harp, 315, .093, .004, .18, 0, 133);
        run([62, 69], .092, .072);
        break;
      case 'crystal': run([74, 81, 86], .085, .066); break;
      case 'build':
        for (let i = 0; i < 3; i++) {
          tone(t + .174 * i, harp, 155 + i * 29, .12, .008, .265, 0, 78 + i * 20);
          rustle(t + .174 * i, 960, .13, .003, .24);
        }
        run([50, 57, 62, 69, 74], .145, .079);
        break;
      case 'hit':
        tone(t, harp, 163, .15, .004, .47, 0, 39);
        rustle(t, 672, .24, .006, .31);
        break;
      case 'dawn': run([53, 60, 65, 69, 72, 79], .21, .076); break;
      case 'dusk': run([65, 60, 57, 50], .34, .073); break;
      case 'win':
        chord(t, [41, 48, 57, 64], 3, .052);
        run([53, 60, 65, 69, 72, 77, 81], .18, .087);
        break;
      case 'lose':
        chord(t, [38, 45, 53, 60], 3, .062);
        run([62, 57, 53, 50, 38], .43, .081);
        break;
      case 'click': tone(t, reed, 590, .046, .003, .1, 0, 380); break;
    }
  }

  // Fade before suspending. The audio clock and scheduled notes then freeze together.
  function sync() {
    if (!ctx || unavailable || ctx.state === 'closed') return;
    clearTimeout(sleepTimer);
    const asleep = paused || muted;
    // The isolated score has no impacts, wind or dialogue to leave headroom
    // for. Give it 12 dB of listening gain before the stereo limiter.
    master.gain.setTargetAtTime(asleep ? 0 : preview ? 2.44 : .61, ctx.currentTime, asleep ? .028 : .1);
    if (asleep) {
      restoreRoom();
      warnings?.reset();
      environment?.reset();
      clearInterval(timer);
      timer = undefined;
      sleepTimer = setTimeout(() => {
        if ((paused || muted) && ctx.state === 'running') ctx.suspend().catch(() => {});
      }, 225);
    } else {
      if (!timer) timer = setInterval(tick, 145);
      if (ctx.state !== 'running') ctx.resume().then(tick).catch(() => {});
      else tick();
    }
  }

  function start() {
    if (unavailable || paused || muted) return;
    if (ctx && ctx.state === 'running' && timer) return;
    try {
      if (!ctx && !init()) { unavailable = true; return; }
      sync();
    } catch {
      unavailable = true;
      clearInterval(timer);
      if (ctx && ctx.close) ctx.close().catch(() => {});
    }
  }

  window.audioEngine = {
    start, play, place, listen, meter, level, storyCue,
    levels:()=>({...levels}),
    setMuted(value) {
      if (muted === !!value) return;
      muted = !!value;
      if (!muted && !ctx) start();
      else sync();
    },
    pause(value) {
      if (paused === !!value) return;
      paused = !!value;
      sync();
    },
    update(light, proximity, pace) {
      night = clamp(light);
      fire = clamp(proximity);
      speed = clamp(pace);
    }
  };
})();

