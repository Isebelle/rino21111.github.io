// All sounds are synthesized locally. The game supplies location, pace and light.
(() => {
  'use strict';
  let ctx, master, voices, music, reflections, noise, reed, harp, wind, brook, hearth, impacts;
  let muted = false, paused = false, unavailable = false;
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
    const g = gain(panTo(master, position), 0);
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
    voices = gain(master, 1);
    music = gain(voices, home || drop ? 0 : area.score);
    for (const room of [town, lodge, deck, roots, glass, solar, ...islands]) room.bus = gain(voices, 0);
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
  function stroke(stage, weapon, beat, final) {
    const move = gear[weapon]?.moves[stage];
    const motion = move?.sweep ? 'wheel' : move?.beats?.[beat]?.motion;
    const end = final ?? (move?.finish && beat === (move.beats?.length || 1) - 1);
    const up = motion ? motion === 'rise' : move?.pose === 1;
    const light = !end && (move?.link < .217 || move?.beats?.length > 1);
    const step = intervals[motion] ?? (up ? 2 : 0);
    const semitones = end ? -3 : step + Math.min(3, stage + beat) * (light ? 1 : .42);
    const pitch = 2 ** (semitones / 12) * random(.98, 1.02);
    const pan = up || (stage + beat) % 2 ? -.12 : .12;
    return {motion, end, light, up, pitch, pan};
  }

  function swish(t, name, stage, weapon) {
    const {motion, end:lastCut, light, up, pitch:p, pan} = stroke(stage, weapon, 0);
    // Short attacks leave a dry pocket for the following beat.
    if (motion === 'bash') {
      rush(t, 510, 830, 180, .24, .011, .14, pan);
    } else if (light) {
      const heavy = name === 'greatsword';
      rush(t, heavy ? 246 : 620, (heavy ? 1480 : 2810) * p,
        up ? 2670 : 305, heavy ? .26 : .18, .014, .16, pan);
    } else if (motion === 'wheel') {
      // A side-to-side arc instead of the straight crest of a thrust.
      rush(t, 340, 1920 * p, 390, .23, .018, .25, -.24);
      rush(t + .019, 1570 * p, 1120, 215, .21, .026, .31, .24);
    } else if (name === 'sword') {
      rush(t, 510, 2600 * p, up ? 3550 : 490, .19, .021, .22, pan);
      rush(t + .006, 175, 680 * p, up ? 1130 : 190, .22, .022, .25, -pan);
      if (lastCut) rush(t + .053, 920, 2960, 320, .20, .023, .32, -.25);
    } else if (name === 'spear') {
      rush(t, 770, 3860 * p, 810, .15, .015, .16, -pan);
      rush(t + .007, 1060 * p, 610, 185, .25, .013, .21, pan);
      if (lastCut) rush(t + .021, 2200, 1430, 250, .21, .024, .38, pan);
    } else {
      rush(t, 215, 1340 * p, up ? 1960 : 180, .29, .031, .33, pan);
      tone(t, reed, 191 * p, .076, .024, .29, 0, up ? 316 : 52);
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

  function strike(t, stage, weapon, gap, final, beat) {
    const {end, light, pitch, pan} = stroke(stage, weapon, beat, final);
    const heavy = gear[weapon]?.family === 2;
    const accent = end ? .44 : heavy ? .38 : .33;
    const timbre = accents[weapon - 6];
    const sample = timbre?.sample ?? weapon, rate = timbre?.rate ?? 1;
    const src = ctx.createBufferSource();
    src.buffer = impacts[sample] || impacts[0];
    src.playbackRate.value = rate * pitch;
    // Reduce overlapping tails, keeping the closer distinct at high haste.
    const level = end ? (gap < .085 ? .86 : 1) :
      (light ? .89 : 1) * (gap < .09 ? .7 : gap < .145 ? .85 : 1);
    src.connect(gain(master, accent * level));
    src.start(t);
    // Only the brighter material texture goes to the valley reverb.
    const edge = rate * (materials[sample] || materials[0])[1];
    rustle(t, 780 + edge * 1.65 * pitch, (end ? .23 : .17) * level, .001, light ? .065 : .112, pan);
    if (!end && gap < .095) return;
    if (timbre) timbre.contact(t, level, pan);
    if (weapon === 3) rustle(t + .023, 810, .22 * level, .002, .14, -.14);
    if (weapon === 4) rush(t + .011, 1870, 3190, 1960, .12 * level, .005, .19, .2);
    if (weapon === 5) rush(t + .018, 240, 940, 142, .23 * level, .011, .48, -.14);
    if (end) rush(t + .032, 850, heavy ? 456 : 1050, 130, .26 * level, .014, .43, .12);
  }

  function dodge(t) {
    const p = random(.93, 1.07);
    // Cloth across the stereo field, followed by a soft heel skid.
    rush(t, 190, 850 * p, 105, .33, .022, .39, -.27);
    rush(t + .035, 580, 1930 * p, 240, .15, .032, .37, .27);
    rustle(t + .172, 620 * p, .16, .007, .25);
  }

  function evade(t) {
    // A short rising fourth resolves in the same key as the ambient score.
    rush(t, 890, 2360, 3950, .076, .012, .23, .08);
    tone(t, reed, hz(81), .044, .005, .34, -.11);
    tone(t + .044, 'sine', hz(86), .053, .006, .56, .13);
    tone(t + .046, 'sine', hz(98), .012, .008, .36, -.13);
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

  // Only the smith follows the render clock. His sparks start at phase .65.
  // A skipped swing or a muted frame never generates a catch-up clang.
  function place(g, clock = g.elapsed || 0) {
    const mode = g.mode === 'bag' ? g.returnedFrom : g.mode;
    listener = g.x || 0;
    drop = g.drop;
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
    area = town;
    distanceToFire = (home ? 135 : 226) - listener;
    if (home) {
      localFire = near(135, 205) * (home.forge ? 1 : home.cinders ? .52 : .035);
    }
    const beat = Math.floor(clock * .78 + .35);
    const strike = beat === hammerBeat + 1 && beat > 0;
    hammerBeat = beat;
    if (!strike || mode !== 'play' || (home && !home.forge) || !awake()) return;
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
    reflections.gain.setTargetAtTime(area.wet, t, .48);
    localMusic = !!(home || drop);
    music.gain.setTargetAtTime(localMusic ? 0 : area.score, t, localMusic ? .28 : .76);
    nextDetail = t + random(2.1, 5.8);
    if (localMusic) {
      nextSong = t + random(.8, 2.4);
      nextGroan = t + random(4.5, 8);
      nextWheel = t + random(.3, 1.6);
      nextBell = t + random(7, 16);
    }
    if (area === town) {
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

  function settlement(t) {
    if (home.cartographer && t > nextSong) song(t);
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
      if (home.lantern && near(lantern, 222) && Math.random() < .68) {
        const f = hz(Math.random() < .5 ? 81 : 86), pan = bearing(lantern);
        tone(t, 'sine', f, .007, .07, 2.2, pan, f, area.bus);
        tone(t + .29, 'sine', f * 1.5, .004, .1, 1.8, pan, f * 1.5, area.bus);
      } else if (home.claims && near(361, 248)) {
        pluck(t, 57, .023 * near(361, 248), bearing(361), 2.7, area.bus);
        pluck(t + .48, 62, .018 * near(361, 248), bearing(361), 2.4, area.bus);
      }
      nextDetail = t + random(7, 17);
    }
  }

  function airborne(t) {
    const bus = area.bus, room = drop.node?.region??drop.room, danger = strain * strain;
    if (t > nextSong) {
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

  function tick() {
    if (!awake()) return;
    const t = ctx.currentTime;
    if (area !== mixed || localMusic !== !!(home || drop)) transition(t);
    if (!localMusic && nextBar < t + .24) phrase(Math.max(t + .02, nextBar));
    const warmth = area === town && !home ? fire : localFire;
    const gust = drop ? strain * strain * (.082 + .034 * Math.sin(t * 1.4)) : 0;
    const water = home ? (home.mill ? .24 + .84 * near(140, 497) : 0) : 1;
    wind.level.setTargetAtTime(area.breeze * (.043 + .018 * Math.sin(t * .58) + speed * .042) + gust, t, .52);
    brook.level.setTargetAtTime(area.water * water * (.029 + .006 * Math.cos(t * 1.3)), t, .34);
    hearth.level.setTargetAtTime(.073 * warmth * random(.7, 1.15), t, .16);
    if (warmth > .08 && t > nextPop) {
      const pan = Math.max(-.58, Math.min(.58, distanceToFire / 186)) + random(-.1, .1);
      rustle(t, random(620, 3750), random(.02, .077) * warmth, .002, random(.025, .15), pan, area.bus);
      nextPop = t + random(.09, .61);
    }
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
    step:.081, strike:.035, harvest:.12, crumble:.28, bell:.85, echo:.38,
    rankup:.58, craft:.22, insight:.19, rare:.63, poison:.28, frost:.23, thunder:.34,
    sunbreak:.4, stillwall:.35, slipstream:.27
  };
  function play(name, stage = 0, weapon = 0, final, beat = 0) {
    if (!awake()) return;
    const t = ctx.currentTime + .006;
    const gap = t - (last[name] ?? -Infinity);
    if (gap < (name === 'strike' && final ? .018 : spacing[name] ?? .065)) return;
    last[name] = t;
    const run = (notes, dt, volume) => notes.forEach((n, i) =>
      pluck(t + i * dt, n, volume, random(-.23, .23)));
    switch (name) {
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
      case 'restore':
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
        case 'door':
          rustle(t,560,.105,.03,.25);tone(t,harp,181,.08,.006,.32,0,82);break;
        case 'sword':
        case 'spear':
        case 'greatsword':
          swish(t, name, stage, weapon);break;
        case 'strike':
          strike(t, stage, weapon, gap, final, beat);break;
        case 'dodge':
          dodge(t);break;
        case 'evade':
          evade(t);break;
        case 'impact':
          rustle(t,1860,.094,.003,.14);tone(t,reed,240,.076,.006,.20,0,68);break;
        case 'launch':
          tone(t,reed,390,.042,.009,.18,0,830);rustle(t,1240,.061,.01,.18);break;
      case 'jump':
        rustle(t, stage?720:1070, .055, .012, .15);
        tone(t, reed, stage?118:155, .041, .004, .1, 0, stage?85:107);
        break;
      case 'land':
        tone(t, reed, stage?135:178, stage?.082:.06, .003, .17, 0, 51);
        rustle(t, 760, .072, .004, .22);
        if(stage)tone(t+.046, reed, 155, .054, .004, .13, -.12, 67);
        break;
      case 'step': {
        const pan = (++step % 2 ? .1 : -.1);
        const v = random(.052, .071) + speed * .016;
        // Same heel/toe timing on timber, the town path and dressed stone.
        if (area === lodge || area === deck) {
          tone(t, harp, random(116, 138), v * .74, .004, .19, pan, 87);
          rustle(t, random(440, 780), v * .55, .005, .14, pan);
          tone(t + random(.038, .074), reed, random(205, 228), v * .32, .003, .12, -pan, 163);
        } else {
          const stone = area !== town;
          tone(t, reed, random(141, 176), v, .004, .144, pan, 59);
          rustle(t, stone ? random(1290, 1880) : random(720, 1330), v * .88, .005, stone ? .13 : .19, pan);
          tone(t + random(.038, .074), reed, random(206, 268), v * .43, .003, .084, -pan, 129);
        }
        break;
      }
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
    master.gain.setTargetAtTime(asleep ? 0 : .61, ctx.currentTime, asleep ? .028 : .1);
    if (asleep) {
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
    start, play, place,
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

