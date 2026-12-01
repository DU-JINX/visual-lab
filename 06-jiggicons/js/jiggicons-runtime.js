/**
 * Jiggicons 0.1.2 浏览器经典运行时封装（零依赖，原生支持 file:// 与 GitHub Pages）。
 * 包含官方弹簧物理动画引擎（Web Animations API）、实时物理拟音与双声道空间声场合成（Web Audio API），
 * 并在此基础上扩展 Tonal 双调变体渲染支持。
 *
 * Upstream Runtime License: MIT License, Copyright (c) 2026 Adrian Abelarde (https://jiggicons.com)
 * Upstream Icon Assets License: Jiggicons Terms (https://jiggicons.com/terms)
 */
(function initJiggiconsRuntime(globalScope) {
  'use strict';

  // 1. 物理打击拟音模块（library-sfx）
  const modSfx = (function createSfxModule() {
// Physically modelled UI foley for the library: each strike excites a few
// decaying resonant modes of a small real object, plus a short contact noise.
// The palette is tuned like a polished interface rather than a toy box:
//
//   - a crisp, short contact on top of a tonal body, the way designed UI
//     clicks and pops are built;
//   - mid registers: every material's body sits between about 150 Hz and
//     1.6 kHz, and nothing rings above about 2.7 kHz;
//   - soft onsets (1 to 3 ms) and short decays (a few tens of milliseconds;
//     only bells and glass ring on, and quietly);
//   - no sweeps: any glide (a drop, a bubble, a pop) moves less than a
//     semitone, so nothing reads as a laser, a zap or a riser;
//   - a touch of room (a few very short reflections) for polish.
//
// Cues are quiet; stereo-stage places them between the speakers.
const TAU = 2 * Math.PI;

function modes(t, list) {
  let sum = 0;
  for (const [hz, gain, decay] of list) sum += gain * Math.exp(-t / decay) * Math.sin(TAU * hz * t);
  return sum;
}

// A tone that glides gently from `from` to `to` Hz over `time` seconds (an
// exponential approach, so the change is front-loaded and settles).
function glide(t, from, to, time) {
  return TAU * (to * t + (from - to) * time * (1 - Math.exp(-t / time)));
}

// Each model: (t seconds, contact noise, pitch) -> sample. `attack` softens the
// onset, `texture` smooths the contact noise (lower is darker), `tail` bounds
// the render, and `level` balances loudness between materials.
const SFX = {
  // A knock on a small wooden block: a warm, round "tok".
  wood: { attack: .0015, texture: .55, tail: .2, level: 1, voice: (t, n, p) => modes(t * p, [
    [392, .75, .045], [655, .4, .03], [1046, .22, .018], [1580, .09, .011]]) + .32 * n * Math.exp(-t / .003) },
  // A small desk bell, struck softly: two close rim modes beat gently.
  brass: { attack: .002, texture: .4, tail: 1, level: .68, voice: (t, n, p) => modes(t * p, [
    [620, .42, .3], [623, .26, .26], [1240, .22, .2], [1612, .17, .14], [2050, .07, .085]]) + .12 * n * Math.exp(-t / .004) },
  // A glass tile tapped: a clear, short "tink" that rings only a moment.
  glass: { attack: .0012, texture: .55, tail: .4, level: .55, voice: (t, n, p) => modes(t * p, [
    [1180, .5, .09], [1188, .2, .075], [2620, .12, .04]]) + .14 * n * Math.exp(-t / .0015) },
  // A latch, clasp or switch settling home: a solid, low click.
  metal: { attack: .0008, texture: .65, tail: .13, level: .8, voice: (t, n, p) => modes(t * p, [
    [420, .28, .028], [740, .45, .02], [1180, .28, .012], [1890, .1, .007]]) + .32 * n * Math.exp(-t / .002) },
  // A plastic button or casing: a short, slightly hollow tap.
  plastic: { attack: .001, texture: .65, tail: .12, level: .95, voice: (t, n, p) => modes(t * p, [
    [660, .55, .022], [1190, .27, .013], [1880, .09, .007]]) + .36 * n * Math.exp(-t / .0025) },
  // Paper or card: a soft fingertip pat on a page.
  paper: { attack: .001, texture: .45, tail: .08, level: .85, voice: (t, n, p) => modes(t * p, [
    [520, .35, .012], [980, .17, .007]]) + .3 * n * Math.exp(-t / .004) },
  // A hollow box, folder or lid landing: a dull, roomy thud.
  cardboard: { attack: .003, texture: .38, tail: .2, level: 1, voice: (t, n, p) => modes(t * p, [
    [210, .65, .04], [470, .3, .028], [880, .14, .014]]) + .34 * n * Math.exp(-t / .01) },
  // Fabric, a cushion or a soft body: a short, muted pat.
  cloth: { attack: .002, texture: .24, tail: .1, level: 1, voice: (t, n, p) =>
    Math.exp(-t / .032) * Math.sin(TAU * 170 * p * t) + modes(t * p, [[380, .12, .015]]) + .12 * n * Math.exp(-t / .004) },
  // A bubble or a chat pop: a round, tonal pop that lifts a touch as it opens.
  bubble: { attack: .002, texture: .55, tail: .18, level: .8, voice: (t, n, p) => {
    const phase = glide(t, 530 * p, 560 * p, .02);
    return Math.exp(-t / .045) * (Math.sin(phase) + .25 * Math.sin(2 * phase)) + .14 * n * Math.exp(-t / .002);
  } },
  // A water droplet: a soft "plip" that lifts slightly as it lands.
  water: { attack: .002, texture: .3, tail: .18, level: .75, voice: (t, n, p) => {
    const phase = glide(t, 600 * p, 640 * p, .02);
    return Math.exp(-t / .04) * Math.sin(phase) + .08 * n * Math.exp(-t / .003);
  } },
  // Anything that travels (arrows, planes, sends): a soft, round puff.
  air: { attack: .002, texture: .22, tail: .12, level: .75, voice: (t, n, p) => {
    const phase = glide(t, 330 * p, 300 * p, .025);
    return Math.exp(-t / .03) * (Math.sin(phase) + .1 * Math.sin(2 * phase)) + .12 * n * Math.exp(-t / .01);
  } },
  // A low membrane thump, for hearts, pulses and soft bodies.
  heartbeat: { attack: .006, texture: .09, tail: .3, level: 1, voice: (t, n, p) => {
    const phase = glide(t, 96 * p, 88 * p, .033);
    return .83 * Math.exp(-t / .052) * Math.sin(phase) + .37 * Math.exp(-t / .039) * Math.sin(phase * 2.06) +
      .18 * Math.exp(-t / .027) * Math.sin(phase * 3.45) + .2 * n * Math.exp(-t / .025);
  } },
  // Rubber or a ball bouncing: a dull, springy thump.
  rubber: { attack: .002, texture: .32, tail: .2, level: 1, voice: (t, n, p) =>
    Math.exp(-t / .04) * Math.sin(glide(t, 205 * p, 190 * p, .02)) +
    modes(t * p, [[520, .15, .02]]) + .25 * n * Math.exp(-t / .01) },
  // A clock escapement: a tiny, dry, wooden "tic".
  tick: { attack: .0006, texture: .7, tail: .06, level: .7, voice: (t, n, p) => modes(t * p, [
    [640, .25, .01], [880, .45, .012], [1320, .2, .006]]) + .34 * n * Math.exp(-t / .0015) },
  // A coin or small key: a soft metallic "ting" that rings briefly.
  coin: { attack: .001, texture: .4, tail: .45, level: .5, voice: (t, n, p) => modes(t * p, [
    [1320, .45, .13], [1328, .2, .11], [1980, .2, .08]]) + .12 * n * Math.exp(-t / .002) },
  // A camera shutter: two soft mechanical clicks around a brief blade brush.
  shutter: { attack: .0008, texture: .28, tail: .14, level: .8, voice: (t, n, p) => {
    const click = u => u < 0 ? 0 : modes(u * p, [[860, .4, .008], [1450, .24, .005]]) + .25 * n * Math.exp(-u / .0025);
    return click(t) + .7 * click(t - .048) + .08 * n * Math.exp(-(((t - .024) / .016) ** 2));
  } },
  // A soft spring: a short, gentle "doink" with a slight wobble.
  spring: { attack: .002, texture: .25, tail: .3, level: .65, voice: (t, n, p) =>
    Math.exp(-t / .09) * Math.sin(TAU * 260 * p * t + .25 * Math.sin(TAU * 14 * t) * Math.exp(-t / .08)) +
    .08 * n * Math.exp(-t / .005) },
  // Screens and digital things: a clean tonal click, a short pitched body
  // under a crisp key contact, never a beep.
  blip: { attack: .002, texture: .7, tail: .12, level: .55, voice: (t, n, p) =>
    Math.exp(-t / .03) * (Math.sin(TAU * 780 * p * t) + .22 * Math.sin(TAU * 1560 * p * t)) +
    .16 * n * Math.exp(-t / .0015) },
  // A pebble, brick or ceramic knock: dense and low.
  stone: { attack: .001, texture: .4, tail: .13, level: 1, voice: (t, n, p) => modes(t * p, [
    [290, .6, .03], [690, .3, .015], [1380, .13, .008]]) + .38 * n * Math.exp(-t / .004) },
  // Leaves, grass or feathers: a light, soft flick.
  leaf: { attack: .0008, texture: .45, tail: .05, level: .55, voice: (t, n, p) => modes(t * p, [
    [760, .22, .009], [1150, .3, .006], [1720, .16, .004]]) + .22 * n * Math.exp(-t / .0015) },
};

function mulberry(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let x = state;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return (((x ^ (x >>> 14)) >>> 0) / 4294967296) * 2 - 1;
  };
}

// Authored pitches range from half to double; heard as they are, the top of
// that range turns small objects shrill. They are kept in proportion but drawn
// in towards the material's own register (an octave up is heard as about a
// fifth up), and kept within a sixth either side.
function pitchOf(p = 1) {
  return Math.min(1.26, Math.max(.8, Math.pow(p, .55)));
}

// Render the strikes of one icon. Each icon's seed nudges pitch by up to 3%
// so neighbours made of the same material still sound like different objects.
function renderStrikes(strikes, seed, rate) {
  const detune = .97 + ((seed >>> 3) & 255) / 255 * .06;
  const end = Math.max(...strikes.map(strike => strike.t + SFX[strike.m].tail));
  const samples = new Float32Array(Math.ceil((end + .06) * rate));
  for (const [number, strike] of strikes.entries()) {
    const model = SFX[strike.m];
    const random = mulberry(seed + 4821 * (number + 1));
    const pitch = pitchOf(strike.p) * detune;
    const level = (strike.v ?? 1) * model.level;
    const start = Math.round(strike.t * rate);
    const stop = Math.min(samples.length, start + Math.ceil(model.tail * rate));
    let contact = 0;
    for (let index = start; index < stop; index++) {
      const t = (index - start) / rate;
      contact += model.texture * (random() - contact);
      // Fade the last 15 ms so a truncated tail never clicks.
      const fade = Math.min(1, (stop - index) / (.015 * rate));
      samples[index] += level * (1 - Math.exp(-t / model.attack)) * model.voice(t, contact, pitch) * fade;
    }
  }
  // Two gentle one-pole low-passes round off anything harsh, so every cue
  // stays smooth on laptop speakers and earbuds alike.
  const smoothing = Math.exp(-TAU * 6000 / rate);
  for (let pass = 0; pass < 2; pass++) {
    let previous = 0;
    for (let i = 0; i < samples.length; i++) previous = samples[i] = samples[i] * (1 - smoothing) + previous * smoothing;
  }
  // A touch of room: four short, darker reflections, as if the object sat on
  // a desk in a quiet room.
  const dry = samples.slice();
  const dark = Math.exp(-TAU * 2500 / rate);
  for (const [ms, gain] of [[9, .16], [15, .11], [23, .07], [31, .04]]) {
    const offset = Math.round(ms / 1000 * rate);
    let previous = 0;
    for (let i = offset; i < samples.length; i++) {
      previous = dry[i - offset] * (1 - dark) + previous * dark;
      samples[i] += gain * previous;
    }
  }
  // The render ends in silence (its last 60 ms are padding): end on a clean zero.
  samples[samples.length - 1] = 0;
  return samples;
}

return { SFX, pitchOf, renderStrikes };
  }());

  // 2. 音频响度归一化与采样率模块（library-foley）
  const modFoley = (function createFoleyModule(renderStrikes) {

// A dry, intimate mallet palette for browsing. The landing sampler keeps its
// own recordings. The main note reaches its attack at the visible gesture.
const soundRate = 44100;

const timbres = {
  felt:    { harmonics: [1,.12,.035], attack: .016, decay: .036, bend: .014 },
  wood:    { harmonics: [1,.18,.085], attack: .012, decay: .031, bend: .024 },
  round:   { harmonics: [1,.085,.024], attack: .019, decay: .044, bend: .075 },
  pluck:   { harmonics: [1,.22,.055], attack: .014, decay: .049, bend: .009 },
  bell:    { harmonics: [1,.24,.075], attack: .020, decay: .055, bend: .002 },
  breath:  { harmonics: [1,.065,.028], attack: .026, decay: .051, bend: -.038 },
  drop:    { harmonics: [1,.13,.028], attack: .018, decay: .042, bend: -.083 },
};

// The pickup has a related pitch and a light touch. There are at most two
// notes in a cue, even for an icon with several modifiers.
const voices = {
  tap:      { timbre:'felt',  root:246.94, interval:1,     pickup:.13 },
  shutter:  { timbre:'wood',  root:293.66, interval:.75,   pickup:.22 },
  clock:    { timbre:'wood',  root:329.63, interval:1,     pickup:.15 },
  latch:    { timbre:'wood',  root:220,    interval:1.125, pickup:.18 },
  chime:    { timbre:'bell',  root:349.23, interval:.75,   pickup:.12 },
  clink:    { timbre:'bell',  root:392,    interval:.8,    pickup:.13 },
  heartbeat:{ timbre:'round', root:146.83, interval:.89,   pickup:.33 },
  land:     { timbre:'round', root:185,    interval:1.125, pickup:.16 },
  bounce:   { timbre:'round', root:246.94, interval:.75,   pickup:.23 },
  paper:    { timbre:'felt',  root:261.63, interval:.89,   pickup:.22 },
  stroke:   { timbre:'breath',root:293.66, interval:.89,   pickup:.18 },
  breeze:   { timbre:'breath',root:329.63, interval:.8,    pickup:.17 },
  roll:     { timbre:'wood',  root:196,    interval:.89,   pickup:.21 },
  slide:    { timbre:'drop',  root:261.63, interval:.75,   pickup:.19 },
  tone:     { timbre:'pluck', root:329.63, interval:.8,    pickup:.15 },
  string:   { timbre:'pluck', root:293.66, interval:.667,  pickup:.24 },
  bubble:   { timbre:'drop',  root:311.13, interval:.75,   pickup:.2 },
  hinge:    { timbre:'felt',  root:220,    interval:.8,    pickup:.22 },
};

const originalVoices = {
  saved:'tap', bell:'chime', heart:'heartbeat', message:'bubble', upload:'slide',
  gift:'hinge', cart:'roll', download:'land', confetti:'string',
};
const subjectVoices = [
  [/^(security-camera|camera|aperture|image|photo|screenshot|film)/, 'shutter'],
  [/^(clock|timer|stopwatch|hourglass|access-time)/, 'clock'],
  [/^(lock|unlock|vault|key|shield|wrench|scissors|keyboard|calculator|joystick|switch|toggle)/, 'latch'],
  [/^(coin|cash|money|currency|medal|trophy|star|sparkle|crystal|glass|beaker|drink|bottle|beer|cup|cheers)/, 'clink'],
  [/^(alert|alarm|call|lightbulb|notification)/, 'chime'],
  [/^(heart|pulse|stethoscope|health)/, 'heartbeat'],
  [/^(water|drop|rain|weather-(rain|shower|drizzle)|swim|bubble|chat|comment|emoji)/, 'bubble'],
  [/^(book|paper|document|mail|note|receipt|newspaper|calendar|clipboard|playing-card)/, 'paper'],
  [/^(paint|pen|pencil|ink|draw|chalk|brush|eraser|text|font|marker|highlight)/, 'stroke'],
  [/^(globe|planet|leaf|flower|tree|plant|feather|butterfly|airplane|rocket|wind|weather|fan|cloud)/, 'breeze'],
  [/^(wheel|vehicle|car-|train|truck|bicycle|scooter|tractor|cart|gear|settings)/, 'roll'],
  [/^(guitar|music|piano|headphone|speaker|mic-|mic$|metronome|vinyl)/, 'string'],
  [/^(folder|box|package|briefcase|gift|archive|door|backpack)/, 'hinge'],
  [/^(sport|ball-|baseball|golf|tennis|animal|foot|boot|sneaker)/, 'bounce'],
  [/^(arrow|caret|chevron|swipe|navigation|slide)/, 'slide'],
];
const categoryVoices = {
  'Time & status':'clock', 'People & health':'land', Nature:'breeze', Interface:'tap',
  Travel:'roll', Media:'string', Communication:'bubble', 'Art & design':'stroke',
  Technology:'tone', 'Files & office':'paper', 'Home & objects':'land', 'Arrows & navigation':'slide',
  'Sports & games':'bounce', Commerce:'clink', 'Food & drink':'tap', 'Data & charts':'tone', Security:'latch',
};

function addNote(samples, time, hz, level, timbre, attack, decay, overtone) {
  const start = Math.round(Math.max(0,time) * soundRate);
  const count = Math.min(samples.length - start, Math.ceil((attack + 5 * decay) * soundRate));
  let phase = 0;
  const step = 2 * Math.PI * hz / soundRate;
  const release = Math.exp(-1 / (decay * soundRate));
  const settle = Math.exp(-1 / (.024 * soundRate));
  let amplitude = 1;
  let bend = timbre.bend;
  const rise = Math.ceil(attack * soundRate);
  for (let i = 0; i < count; i++) {
    const attackEnvelope = i < rise ? .5 - .5 * Math.cos(Math.PI * i / rise) : 1;
    const tail = Math.min(1, (count - i - 1) / (.012 * soundRate));
    const second = overtone * timbre.harmonics[1] * amplitude;
    const third = overtone * timbre.harmonics[2] * amplitude * amplitude;
    const wave = Math.sin(phase) + second * Math.sin(2 * phase) + third * Math.sin(3 * phase);
    samples[start+i] += level * attackEnvelope * amplitude * tail * wave;
    phase += step * (1 + bend);
    bend *= settle;
    if (i >= rise) amplitude *= release;
  }
}

function normalizeCue(samples) {
  // Preserve some dynamic range between subjects. A separate short-window RMS
  // ceiling prevents sustained tones from sounding louder than a felt tap.
  const window = Math.round(.025 * soundRate);
  let peak = 0, rollingEnergy = 0, maxEnergy = 0;
  for (let i = 0; i < samples.length; i++) {
    const value = samples[i];
    peak = Math.max(peak, Math.abs(value));
    rollingEnergy += value*value;
    if (i >= window) rollingEnergy -= samples[i-window] ** 2;
    maxEnergy = Math.max(maxEnergy, rollingEnergy);
  }
  const gain = Math.min(.145 / peak, .078 / Math.sqrt(maxEnergy / window));
  for (let i = 0; i < samples.length; i++) samples[i] *= gain;
  return samples;
}

function renderLibraryCue(icon, gesture) {
  // Authored choreography names the materials and the moments they sound.
  if (gesture.sound?.length) return normalizeCue(renderStrikes(gesture.sound, gesture.seed >>> 0, soundRate));
  const key = originalVoices[icon.id] ?? subjectVoices.find(([pattern]) => pattern.test(icon.id))?.[1]
    ?? categoryVoices[icon.category] ?? 'tap';
  const voice = voices[key];
  const timbre = timbres[voice.timbre];
  const seed = gesture.seed >>> 0;
  const register = [.89, 1, 1.125, 1.25][seed % 4];
  const detune = .982 + ((seed >>> 2) & 255) / 255 * .036;
  const overtone = .72 + ((seed >>> 10) & 255) / 255 * .35;
  const lift = /-(add|up|open|checkmark|sparkles?)$/.test(icon.id);
  const settle = /-(off|down|dismiss|close|lock|error)$/.test(icon.id);
  const hz = Math.min(465, Math.max(128, voice.root * register * detune * (lift ? 1.125 : settle ? .89 : 1)));
  const attack = timbre.attack * (.94 + ((seed >>> 18) & 127) / 127 * .14);
  const decay = timbre.decay * (.86 + ((seed >>> 25) & 127) / 127 * .23);
  const accent = gesture.accent / 1000;
  const samples = new Float32Array(Math.ceil((accent + decay * 5 + .012) * soundRate) + 1);
  const pickupTime = Math.min(.027, accent * .13);
  const pickup = /-(clock|timer|settings|sync)$/.test(icon.id) ? timbres.wood
    : /-(edit|search|text|brush)$/.test(icon.id) ? timbres.breath : timbre;
  addNote(samples, pickupTime, hz * voice.interval, voice.pickup, pickup, pickup.attack, pickup.decay * .65, overtone);
  addNote(samples, accent - attack, hz, 1, timbre, attack, decay, overtone);
  return normalizeCue(samples);
}

return { soundRate, normalizeCue, renderLibraryCue };
  }(modSfx.renderStrikes));

  // 3. 弹簧与骨骼动作烘焙引擎（motion-spec）
  const modMotion = (function createMotionModule() {
// Per-icon choreography, built from the same physics as the landing sampler:
// smooth impulses drive damped springs, and parts can follow other parts with
// their own spring so they lag, overshoot and settle naturally.
//
// Authors write one spec per icon in motion-specs/*.json; tools/motion-lab.mjs
// validates, previews and compiles them. Units are the 24-unit artboard.
//
// {
//   "idea": "The bell swings from its crown; the clapper lags and strikes the rim.",
//   "ms": 1200, "dir": [-1, 0],
//   "sound": [{ "m": "brass", "t": 0.105, "v": 1 }, { "m": "brass", "t": 0.28, "v": 0.45, "p": 1.001 }],
//   "body": { "origin": [12, 3], "r": { "push": [[-22, 0, 0.13], [8, 0.17, 0.3]], "spring": [3.6, 0.25] } },
//   "parts": [{ "name": "clapper", "pick": [[8,18],[16,18],[16,23],[8,23]], "parent": "body", "origin": [12, 18.6],
//               "r": { "follow": "body.r", "spring": [3.2, 0.28], "relative": true } }],
//   "solid": { "body": {...}, "parts": [...] }   // optional override for solid and glass
// }
//
// For a hand-drawn icon (icon-sources/), a part names the layers it moves
// instead: "parts": [{ "name": "clapper", "layers": ["clapper"], ... }].
//
// A track moves one layer about its origin with channels:
//   x, y  translation in units      r  rotation in degrees
//   sq    squash: scaleX = 1 + v, scaleY = 1 - v (negative stretches tall)
//   s     uniform scale offset: scale = 1 + v      o  opacity offset: opacity = 1 + v
// A channel is { push, hold, turn, spring } or { follow, gain, relative, spring }:
//   push  [[amount, start, end], ...]  smooth sin² bumps that rise and return to 0
//   hold  [[amount, start, end, ramp], ...]  ease up over ramp seconds, stay,
//         then ease back down over ramp seconds before end (a lid held open)
//   turn  [[amount, start, end], ...]  smooth steps that stay (r only). The total
//         must be a whole turn, or 360/n for an n-fold symmetric shape such as a
//         gear (n up to 12), so the end pose looks identical to the rest pose
//   follow "layer.channel"  drive from another layer's channel times gain;
//          relative: true subtracts that leader, for a part nested in it.
//          A layer may follow its own earlier channel (order x, y, r, sq, s, o),
//          e.g. a lid's r following its own y to tilt as it lifts.
//   spring [frequency Hz, damping ratio]  position chases the drive like a mass
// Times are in seconds from the tap.

const RATE = 120;
const CHANNELS = ['x', 'y', 'r', 'sq', 's', 'o'];
const MATERIALS = ['wood', 'brass', 'glass', 'metal', 'plastic', 'paper', 'cardboard', 'cloth', 'bubble',
  'water', 'air', 'heartbeat', 'rubber', 'tick', 'coin', 'shutter', 'spring', 'blip', 'stone', 'leaf'];

const TRACK_FIELDS = new Set(['origin', ...CHANNELS]);
const CHANNEL_FIELDS = new Set(['push', 'hold', 'turn', 'spring', 'follow', 'gain', 'relative']);
const LIMITS = { x: 26, y: 26, r: 720, sq: .6, s: 1.5, o: 1 };

function check(condition, message) {
  if (!condition) throw new Error(message);
}

function point(value, where) {
  check(Array.isArray(value) && value.length === 2 && value.every(Number.isFinite), where + ' must be [x, y]');
  check(value.every(v => v >= -12 && v <= 36), where + ' is far outside the 24-unit artboard');
}

function validateChannel(channel, name, where, seconds, layers, own) {
  check(channel && typeof channel === 'object', where + ' must be an object');
  for (const key of Object.keys(channel)) check(CHANNEL_FIELDS.has(key), `${where}: unknown field "${key}"`);
  const driven = channel.push || channel.turn || channel.hold;
  check(Boolean(driven) !== Boolean(channel.follow), where + ' needs either push/hold/turn or follow');
  for (const kind of ['push', 'hold', 'turn']) {
    if (!channel[kind]) continue;
    if (kind === 'turn') check(name === 'r', where + '.turn is only for rotation');
    check(Array.isArray(channel[kind]) && channel[kind].length >= 1 && channel[kind].length <= 8, `${where}.${kind} needs 1 to 8 entries`);
    for (const [index, entry] of channel[kind].entries()) {
      const at = `${where}.${kind}[${index}]`;
      const size = kind === 'hold' ? 4 : 3;
      check(Array.isArray(entry) && entry.length === size && entry.every(Number.isFinite),
        at + (kind === 'hold' ? ' must be [amount, start, end, ramp]' : ' must be [amount, start, end]'));
      const [amount, start, end, ramp] = entry;
      if (kind === 'hold') check(ramp > 0 && ramp * 2 <= end - start + 1e-9, at + ' ramp must be positive and at most half of end - start');
      check(Math.abs(amount) <= LIMITS[name] * (kind === 'turn' ? 1 : 1.5), at + ' amount is out of range');
      check(start >= -0.5 && end > start && end <= seconds, at + ' must satisfy start < end <= duration');
    }
  }
  if (channel.turn) {
    const total = channel.turn.reduce((sum, [amount]) => sum + amount, 0);
    const symmetric = Array.from({ length: 12 }, (_, k) => 360 / (k + 1)).some(unit => Math.abs(total / unit - Math.round(total / unit)) < 1e-6);
    check(total !== 0 && symmetric, where + '.turn amounts must add up to a whole turn or 360/n for an n-fold symmetric shape');
  }
  if (channel.follow !== undefined) {
    check(typeof channel.follow === 'string' && /^[a-z][\w-]*\.(x|y|r|sq|s|o)$/.test(channel.follow), where + '.follow must look like "body.r"');
    const [layer, leaderChannel] = channel.follow.split('.');
    if (layer === own) check(CHANNELS.indexOf(leaderChannel) < CHANNELS.indexOf(name), `${where}.follow may only use this layer's earlier channels (order x, y, r, sq, s, o)`);
    else check(layers.has(layer), `${where}.follow refers to "${layer}", which must be body, an earlier part or this layer`);
    if (channel.gain !== undefined) check(Number.isFinite(channel.gain) && Math.abs(channel.gain) <= 20, where + '.gain is out of range');
    if (channel.relative !== undefined) check(typeof channel.relative === 'boolean', where + '.relative must be true or false');
  } else {
    check(channel.gain === undefined && channel.relative === undefined, where + ': gain and relative only apply to follow');
  }
  if (channel.spring !== undefined) {
    check(Array.isArray(channel.spring) && channel.spring.length === 2 && channel.spring.every(Number.isFinite), where + '.spring must be [frequency, damping]');
    const [frequency, damping] = channel.spring;
    check(frequency >= 0.8 && frequency <= 16, where + '.spring frequency must be 0.8 to 16 Hz');
    check(damping >= 0.08 && damping <= 2, where + '.spring damping must be 0.08 to 2');
  }
}

function validateTrack(track, where, seconds, layers, own) {
  check(track && typeof track === 'object', where + ' must be an object');
  for (const key of Object.keys(track)) check(TRACK_FIELDS.has(key) || ['name', 'pick', 'islands', 'layers', 'cut', 'parent'].includes(key), `${where}: unknown field "${key}"`);
  if (track.origin !== undefined) point(track.origin, where + '.origin');
  for (const name of CHANNELS) if (track[name] !== undefined) validateChannel(track[name], name, `${where}.${name}`, seconds, layers, own);
}

function validateRig(rig, where, seconds) {
  for (const key of Object.keys(rig)) check(['body', 'parts'].includes(key), `${where}: unknown field "${key}"`);
  const layers = new Set(['body']);
  if (rig.body !== undefined) validateTrack(rig.body, where + '.body', seconds, new Set(), 'body');
  const parts = rig.parts ?? [];
  check(Array.isArray(parts), where + '.parts must be an array');
  check(parts.length <= 8, where + ' has more than 8 parts');
  for (const [index, part] of parts.entries()) {
    const at = `${where}.parts[${index}]`;
    check(typeof part.name === 'string' && /^[a-z][\w-]*$/.test(part.name) && part.name !== 'body', at + '.name must be a lowercase word');
    check(!layers.has(part.name), `${at}: duplicate name ${part.name}`);
    const picks = ['pick', 'islands', 'layers'].filter(key => part[key] !== undefined);
    check(picks.length === 1, at + ' needs exactly one of layers (names), pick (polygon) or islands (indices)');
    if (part.layers !== undefined) {
      check(Array.isArray(part.layers) && part.layers.length >= 1 && part.layers.every(name => typeof name === 'string' && /^[a-z][a-z0-9-]*$/.test(name)),
        at + '.layers must list layer names from the icon source');
      check(!part.cut, at + ': cut needs a pick polygon');
    } else if (part.pick !== undefined) {
      check(Array.isArray(part.pick) && part.pick.length >= 3, at + '.pick must be a polygon of at least 3 points');
      part.pick.forEach((value, k) => point(value, `${at}.pick[${k}]`));
    } else {
      check(Array.isArray(part.islands) && part.islands.length >= 1 && part.islands.every(n => Number.isInteger(n) && n >= 0),
        at + '.islands must list island numbers from the grid');
      check(!part.cut, at + ': cut needs a pick polygon');
    }
    if (part.cut !== undefined) check(typeof part.cut === 'boolean', at + '.cut must be true or false');
    if (part.parent !== undefined) check(layers.has(part.parent), `${at}.parent must be "body" or an earlier part`);
    validateTrack(part, at, seconds, layers, part.name);
    layers.add(part.name);
  }
}

function validateSpec(spec, id = 'spec') {
  check(spec && typeof spec === 'object', id + ' must be an object');
  for (const key of Object.keys(spec)) check(['idea', 'ms', 'sound', 'dir', 'body', 'parts', 'solid'].includes(key), `${id}: unknown field "${key}"`);
  check(typeof spec.idea === 'string' && spec.idea.trim().length >= 12, id + '.idea must describe the motion');
  check(Number.isInteger(spec.ms) && spec.ms >= 400 && spec.ms <= 1800, id + '.ms must be an integer from 400 to 1800');
  const seconds = spec.ms / 1000;
  check(Array.isArray(spec.sound) && spec.sound.length >= 1 && spec.sound.length <= 6, id + '.sound needs 1 to 6 strikes');
  for (const [index, strike] of spec.sound.entries()) {
    const at = `${id}.sound[${index}]`;
    for (const key of Object.keys(strike)) check(['m', 't', 'v', 'p'].includes(key), `${at}: unknown field "${key}"`);
    check(MATERIALS.includes(strike.m), `${at}.m must be one of ${MATERIALS.join(', ')}`);
    check(Number.isFinite(strike.t) && strike.t >= 0 && strike.t < seconds, at + '.t must fall within the motion');
    check(strike.v === undefined || (Number.isFinite(strike.v) && strike.v > 0 && strike.v <= 1), at + '.v must be within 0..1');
    check(strike.p === undefined || (Number.isFinite(strike.p) && strike.p >= 0.5 && strike.p <= 2), at + '.p must be within 0.5..2');
  }
  if (spec.dir !== undefined) check(Array.isArray(spec.dir) && spec.dir.length === 2 && spec.dir.every(v => [-1, 0, 1].includes(v)), id + '.dir must be [x, y] with -1, 0 or 1');
  validateRig({ body: spec.body, parts: spec.parts }, id, seconds);
  if (spec.solid !== undefined) validateRig(spec.solid, id + '.solid', seconds);
  // Island numbers and cut polygons are specific to one drawing, so the solid
  // drawing must state its own parts whenever the outline uses either.
  if ((spec.parts ?? []).some(part => (part.islands || part.cut) && !part.layers)) {
    check(Array.isArray(spec.solid?.parts), id + ': parts using islands or cut need an explicit solid.parts (use [] for a body-only solid motion)');
  }
  const moving = [spec.body, ...(spec.parts ?? []), spec.solid?.body, ...(spec.solid?.parts ?? [])]
    .some(track => track && CHANNELS.some(name => track[name]));
  check(moving, id + ' has no motion');
  return spec;
}

// Compiled tracks keep the authored channels; the client bakes them on play.
function compileRig(rig) {
  const parts = rig.parts ?? [];
  const names = ['body', ...parts.map(part => part.name)];
  const index = name => names.indexOf(name);
  const track = (source, parent, self) => {
    const channels = {};
    for (const name of CHANNELS) {
      const channel = source?.[name];
      if (!channel) continue;
      const [leader, leaderChannel] = channel.follow?.split('.') ?? [];
      channels[name] = channel.follow
        ? { ...channel, follow: [leader === (source.name ?? 'body') ? self : index(leader), leaderChannel] }
        : channel;
    }
    return [parent, ...(source?.origin ?? [12, 12]), channels];
  };
  return [track(rig.body, -1, 0), ...parts.map((part, k) => track(part, part.parent ? index(part.parent) : -1, k + 1))];
}

function compileSpec(spec) {
  const result = { ms: spec.ms, sound: spec.sound, outline: compileRig(spec) };
  if (spec.solid) result.solid = compileRig({ body: spec.solid.body ?? spec.body, parts: spec.solid.parts ?? spec.parts });
  if (spec.dir) result.dir = spec.dir;
  return result;
}

function rigOf(spec) {
  const strip = parts => (parts ?? []).map(({ pick, islands, cut, layers }) => layers ? { layers } : islands ? { islands } : cut ? { pick, cut } : { pick });
  const result = { parts: strip(spec.parts) };
  if (spec.solid) result.solid = { parts: strip(spec.solid.parts ?? spec.parts) };
  return result;
}

// ---- Baking ---------------------------------------------------------------

function bump(time, start, end) {
  if (time <= start || time >= end) return 0;
  return Math.sin(Math.PI * (time - start) / (end - start)) ** 2;
}

function plateau(time, start, end, ramp) {
  if (time <= start || time >= end) return 0;
  if (time < start + ramp) return Math.sin(Math.PI / 2 * (time - start) / ramp) ** 2;
  if (time > end - ramp) return Math.sin(Math.PI / 2 * (end - time) / ramp) ** 2;
  return 1;
}

function step(time, start, end) {
  if (time <= start) return 0;
  if (time >= end) return 1;
  const u = (time - start) / (end - start);
  return u * u * (3 - 2 * u);
}

function spring(target, frequency, damping) {
  const result = new Float64Array(target.length);
  let position = 0, velocity = 0;
  const omega = 2 * Math.PI * frequency;
  // Substeps keep stiff springs stable at the 120 Hz bake rate.
  const substeps = 4, dt = 1 / (RATE * substeps);
  for (let i = 0; i < target.length; i++) {
    for (let k = 0; k < substeps; k++) {
      const acceleration = omega ** 2 * (target[i] - position) - 2 * damping * omega * velocity;
      velocity += acceleration * dt;
      position += velocity * dt;
    }
    result[i] = position;
  }
  return result;
}

// Bake every channel of every layer: { [layer]: { [channel]: Float64Array } }.
// Samples run from 0 to ms inclusive at 120 Hz.
function bake(layers, ms) {
  const count = Math.round(ms / 1000 * RATE) + 1;
  const time = Array.from({ length: count }, (_, i) => i / RATE);
  const result = layers.map(() => ({}));
  layers.forEach(([, , , channels], index) => {
    for (const name of CHANNELS) {
      const channel = channels[name];
      if (!channel) continue;
      let drive;
      if (channel.follow) {
        const [leader, leaderChannel] = channel.follow;
        const source = result[leader]?.[leaderChannel] ?? new Float64Array(count);
        drive = Float64Array.from(source, value => value * (channel.gain ?? 1));
      } else {
        drive = Float64Array.from(time, t =>
          (channel.push ?? []).reduce((sum, [amount, start, end]) => sum + amount * bump(t, start, end), 0) +
          (channel.hold ?? []).reduce((sum, [amount, start, end, ramp]) => sum + amount * plateau(t, start, end, ramp), 0) +
          (channel.turn ?? []).reduce((sum, [amount, start, end]) => sum + amount * step(t, start, end), 0));
      }
      let values = channel.spring ? spring(drive, ...channel.spring) : drive;
      let rest = (channel.turn ?? []).reduce((sum, [amount]) => sum + amount, 0) * (channel.follow ? 0 : 1);
      if (channel.follow) {
        // A follower settles where its leader settles, scaled by its gain.
        const leader = result[channel.follow[0]]?.[channel.follow[1]];
        rest = (leader?.rest ?? 0) * (channel.gain ?? 1);
        if (channel.relative && leader) {
          values = values.map((value, i) => value - leader[i]);
          rest -= leader.rest ?? 0;
        }
      }
      values.rest = rest;
      result[index][name] = values;
    }
  });
  return result;
}

// How far each channel still is from rest when the motion ends.
function residue(baked) {
  let worst = 0;
  for (const channels of baked) {
    for (const [name, values] of Object.entries(channels)) {
      const end = values.at(-1) - (values.rest ?? 0);
      const scale = { x: 1, y: 1, r: 1 / 6, sq: 12, s: 12, o: 4 }[name];
      worst = Math.max(worst, Math.abs(end) * scale);
    }
  }
  return worst;
}

function poseOf(channels, i) {
  const at = name => channels[name]?.[i] ?? 0;
  const sq = at('sq'), s = 1 + at('s');
  return { x: at('x'), y: at('y'), r: at('r'), sx: s * (1 + sq), sy: s * (1 - sq), o: Math.max(0, Math.min(1, 1 + at('o'))) };
}

// Web Animations keyframes for one layer, sampled at 60 Hz with the final
// frame snapped to rest (whole turns count as rest).
function keyframesOf(channels, ms) {
  const names = Object.keys(channels);
  if (!names.length) return null;
  const count = channels[names[0]].length;
  const frames = [];
  for (let i = 0; i < count; i += 2) {
    const last = i + 2 >= count;
    const pose = last ? { x: 0, y: 0, r: channels.r?.rest ?? 0, sx: 1, sy: 1, o: 1 } : poseOf(channels, i);
    frames.push({
      offset: last ? 1 : i / (count - 1),
      transform: `translate(${pose.x / 24 * 100}%, ${pose.y / 24 * 100}%) rotate(${pose.r}deg) scale(${pose.sx}, ${pose.sy})`,
      opacity: pose.o,
    });
    if (last) break;
  }
  return frames;
}

return { RATE, CHANNELS, MATERIALS, validateSpec, compileSpec, rigOf, bake, residue, poseOf, keyframesOf };
  }());

  // 4. 3D 质心空间轨迹计算模块（sound-space）
  const modSpace = (function createSpaceModule(bake, poseOf, RATE) {
// Where an icon's sound is in 3D space while it plays. The source starts
// straight ahead of the listener and travels with the icon's own moving mass,
// so a rocket that blasts up and right is heard rising to the right, a bell
// swinging is heard swaying, and a heart that swells comes closer. Where the
// icon sits on screen plays no part.

const STEP = 2; // 120 Hz motion, 60 Hz sound path
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

// A layer's transform about its origin, in the order CSS applies it:
// translate, rotate, scale. Affine [a, b, c, d, e, f].
function local(pose, ox, oy) {
  const angle = pose.r * Math.PI / 180;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const a = cos * pose.sx, b = sin * pose.sx, c = -sin * pose.sy, d = cos * pose.sy;
  return [a, b, c, d, ox + pose.x - (a * ox + c * oy), oy + pose.y - (b * ox + d * oy)];
}

const compose = ([a1, b1, c1, d1, e1, f1], [a2, b2, c2, d2, e2, f2]) => [
  a1 * a2 + c1 * b2, b1 * a2 + d1 * b2, a1 * c2 + c1 * d2, b1 * c2 + d1 * d2,
  a1 * e2 + c1 * f2 + e1, b1 * e2 + d1 * f2 + f1,
];

// How the icon's mass moves, frame by frame at 60 Hz: its displacement on the
// 24-unit grid and how much bigger or smaller it is drawn.
// `mass` lists each layer's [x, y, area]; without it, origins stand in.
function soundPath(motion, material = 'outline', mass) {
  const parts = motion[material] ?? motion.outline;
  const baked = bake(parts, motion.ms);
  const count = Math.round(motion.ms / 1000 * RATE) + 1;
  const points = parts.map(([, ox, oy], index) => mass?.[index] ?? (index === 0 ? [12, 12, 100] : [ox, oy, 5]));
  const frames = [];
  for (let i = 0; i < count; i += STEP) frames.push(i);
  if (frames.at(-1) !== count - 1) frames.push(count - 1);

  const tracks = parts.map(() => []);
  for (const i of frames) {
    const matrices = [];
    const matrixOf = index => {
      if (matrices[index]) return matrices[index];
      const [parent, ox, oy] = parts[index];
      const own = local(poseOf(baked[index], i), ox, oy);
      return (matrices[index] = parent >= 0 ? compose(matrixOf(parent), own) : own);
    };
    parts.forEach((_, index) => {
      const [a, b, c, d, e, f] = matrixOf(index);
      const [x, y] = points[index];
      tracks[index].push([a * x + c * y + e, b * x + d * y + f, Math.sqrt(Math.abs(a * d - b * c))]);
    });
  }

  // Parts that travel count for more than their ink alone, so a swinging
  // clapper or a launched streamer still steers the sound.
  const travel = tracks.map(track => Math.max(...track.map(([x, y, size]) =>
    Math.hypot(x - track[0][0], y - track[0][1]) + 6 * Math.abs(size - 1))));
  const most = Math.max(1e-6, ...travel);
  const weights = points.map(([, , area], index) => Math.max(area, 1) * (1 + 3 * travel[index] / most));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  return {
    step: STEP / RATE,
    times: frames.map(i => i / RATE),
    dx: frames.map((_, n) => tracks.reduce((sum, track, k) => sum + weights[k] * (track[n][0] - track[0][0]), 0) / total),
    dy: frames.map((_, n) => tracks.reduce((sum, track, k) => sum + weights[k] * (track[n][1] - track[0][1]), 0) / total),
    grow: frames.map((_, n) => tracks.reduce((sum, track, k) => sum + weights[k] * track[n][2], 0) / total),
  };
}

// Listener coordinates for the path (metres; x right, y up, -z ahead). The
// sideways and vertical travel turn into azimuth and elevation, scaled so even
// a small nudge is audible and a big launch stays within a comfortable arc;
// growing brings the source closer.
function spatialCurve(path) {
  const peak = Math.max(...path.dx.map((x, i) => Math.hypot(x, path.dy[i])));
  const gain = peak < .05 ? 0 : Math.min(Math.max(9, 8 / peak), 45 / peak); // degrees per unit
  const x = [], y = [], z = [];
  for (let i = 0; i < path.dx.length; i++) {
    const azimuth = clamp(path.dx[i] * gain, -50, 50) * Math.PI / 180;
    const elevation = clamp(-path.dy[i] * gain * .8, -35, 35) * Math.PI / 180;
    const distance = clamp(1 / path.grow[i] ** 2.2, .5, 1.8);
    x.push(Math.sin(azimuth) * Math.cos(elevation) * distance);
    y.push(Math.sin(elevation) * distance);
    z.push(-Math.cos(azimuth) * Math.cos(elevation) * distance);
  }
  return { step: path.step, x, y, z };
}

// The position at a moment in the cue; after the motion ends the source rests
// straight ahead.
function positionAt(curve, seconds) {
  const index = seconds / curve.step;
  const last = curve.x.length - 1;
  if (!(index < last)) return [curve.x[last], curve.y[last], curve.z[last]];
  const low = Math.max(0, Math.floor(index)), mix = index - low;
  return [0, 1, 2].map(axis => {
    const values = [curve.x, curve.y, curve.z][axis];
    return values[low] + (values[low + 1] - values[low]) * mix;
  });
}

return { soundPath, spatialCurve, positionAt };
  }(modMotion.bake, modMotion.poseOf, modMotion.RATE));

  // 5. 双声道声像定位与立体声舞台模块（stereo-stage）
  const modStereo = (function createStereoModule(positionAt) {
// Turns an icon's mono cue into a stereo pair for two speakers. The sound sits
// where the icon's moving mass is (sound-space.mjs): as the icon swings, flies
// or drops, the cue moves between the left and right speakers with it, a
// little quieter and duller when it is farther away. What the icon is made of
// sets how wide it sounds: a ringing bell or a glass ping spreads out, a
// knock on wood or a heartbeat stays tight in its spot.

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

// How far each material's sound spreads between the speakers, 0 (a point) to
// about .6 (a wide shimmer).
const WIDTH = {
  brass: .55, glass: .5, coin: .45, water: .4, spring: .35, bubble: .35, air: .3, metal: .3, leaf: .25, blip: .25,
  paper: .2, shutter: .2, plastic: .2, cardboard: .2, cloth: .15, wood: .15, rubber: .15, stone: .1, tick: .1,
  heartbeat: 0,
};

// The stereo width of a cue: its strikes' materials, weighted by how loud
// each one is.
function widthOf(sound = []) {
  const total = sound.reduce((sum, strike) => sum + (strike.v ?? 1), 0);
  if (!total) return .2;
  return sound.reduce((sum, strike) => sum + (WIDTH[strike.m] ?? .2) * (strike.v ?? 1), 0) / total;
}

// Where the cue is between the speakers at a moment: -1 hard left, 1 hard
// right. The path's angle is widened so even a modest swing is clear on two
// speakers, without ever collapsing into one of them.
function panAt(curve, seconds) {
  if (!curve) return [0, 1];
  const [x, y, z] = positionAt(curve, seconds);
  const distance = Math.max(.3, Math.hypot(x, y, z));
  return [clamp(1.6 * x / distance, -.92, .92), distance];
}

// A travel pop (the `air` material) marks an icon setting off, so it is heard
// where the icon is headed: the furthest point of its sideways travel in the
// next 0.4 s. Contact sounds stay where the hit happens.
const travelLead = .4, travelHold = .12;
function travelTargets(curve, strikes) {
  if (!curve) return [];
  return strikes.filter(strike => strike.m === 'air').map(strike => {
    let best = strike.t, farthest = -1;
    for (let t = strike.t; t <= strike.t + travelLead; t += curve.step) {
      const [pan] = panAt(curve, t);
      if (Math.abs(pan) > farthest) { farthest = Math.abs(pan); best = t; }
    }
    return { from: strike.t, to: strike.t + travelHold, at: best };
  });
}

function stereoize(samples, curve, width = .2, rate = 44100, strikes = []) {
  const targets = travelTargets(curve, strikes);
  const itd = .00045 * rate; // the far speaker hears it up to ~0.45 ms later
  const echoLeft = Math.round(.011 * rate), echoRight = Math.round(.017 * rate);
  const length = samples.length + echoRight + Math.ceil(itd) + 1;
  const left = new Float32Array(length), right = new Float32Array(length);
  const at = index => index >= 0 && index < samples.length ? samples[index] : 0;
  const between = position => {
    const index = Math.floor(position), mix = position - index;
    return at(index) * (1 - mix) + at(index + 1) * mix;
  };
  let softLeft = 0, softRight = 0;
  for (let i = 0; i < length; i++) {
    const time = i / rate;
    const target = targets.find(entry => time >= entry.from && time < entry.to);
    const [pan, distance] = panAt(curve, target ? target.at : time);
    const angle = (pan + 1) * Math.PI / 4;
    const near = clamp(distance ** -.7, .65, 1.25);
    const leftGain = Math.cos(angle) * 1.15 * near, rightGain = Math.sin(angle) * 1.15 * near;
    const delay = Math.abs(pan) * itd;
    const direct = [between(i - (pan > 0 ? delay : 0)), between(i - (pan < 0 ? delay : 0))];
    // Each speaker also carries its own short echo of the source, so the two
    // channels differ slightly and the sound has width; less when panned hard.
    const spread = width * .5 * near * (1 - .5 * Math.abs(pan));
    let l = leftGain * direct[0] + spread * at(i - echoLeft);
    let r = rightGain * direct[1] + spread * at(i - echoRight);
    // Farther away, the top end softens.
    const open = clamp(1 - (distance - .8) * .55, .35, 1);
    softLeft += open * (l - softLeft);
    softRight += open * (r - softRight);
    left[i] = softLeft;
    right[i] = softRight;
  }
  // Settle both channels to silence at the very end.
  const fade = Math.min(length, Math.round(.006 * rate));
  for (let k = 0; k < fade; k++) {
    const gain = k / fade;
    left[length - 1 - k] *= gain;
    right[length - 1 - k] *= gain;
  }
  return { left, right };
}

return { WIDTH, widthOf, panAt, stereoize };
  }(modSpace.positionAt));

  // 6. Web Audio 空间音频播放控制器（audio）
  const modAudio = (function createAudioModule(normalizeCue, soundRate, renderStrikes, soundPath, spatialCurve, stereoize, widthOf) {
// Each icon's sound, made on the spot from its choreography: the materials it
// strikes and when (motion.sound), placed between the two speakers along the
// path its moving mass travels. The same synthesis as the Jiggicons library.




const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const releaseSeconds = .022;
const materialOf = (variant, icon) => variant === 'tonal' ? (icon?.svg?.tonal?.motionMaterial || 'solid') : variant === 'glass' ? 'solid' : variant === 'duotone' ? 'outline' : variant;

// The seed the library uses for an icon, so it sounds the same everywhere.
function seedOf(id) {
  let hash = 2166136261;
  for (const character of id) hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);
  return hash >>> 0;
}

// Mono samples for an icon's cue, levelled like every library cue.
function renderCue(icon) {
  return normalizeCue(renderStrikes(icon.motion.sound, seedOf(icon.id), soundRate));
}

// The cue in stereo for one variant: { left, right } Float32Arrays.
function renderStereo(icon, variant = 'outline') {
  const material = materialOf(variant, icon);
  const mass = icon.svg?.[variant]?.mass;
  const curve = spatialCurve(soundPath(icon.motion, material, mass));
  return stereoize(renderCue(icon), curve, widthOf(icon.motion.sound), soundRate, icon.motion.sound);
}

let engine = null;
let master = 1;
let current = null;
let lastTap = -Infinity;
const cues = new Map();

function context() {
  if (engine !== null) return engine;
  engine = undefined;
  const Context = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  if (!Context) return engine;
  try {
    const audio = new Context({ latencyHint: 'interactive' });
    // One gentle limiter, so overlapping cues never clip.
    let output = audio.destination;
    if (audio.createDynamicsCompressor) {
      output = audio.createDynamicsCompressor();
      output.threshold.value = -14;
      output.knee.value = 8;
      output.ratio.value = 4;
      output.attack.value = .002;
      output.release.value = .16;
      output.connect(audio.destination);
    }
    engine = { audio, output };
  } catch {
    engine = undefined;
  }
  return engine;
}

// Quick repeated taps play softer, so a burst of clicks never shouts.
function gainForInterval(seconds) {
  const t = clamp((seconds - .075) / .48, 0, 1);
  return .42 + .58 * t * t * (3 - 2 * t);
}

function stereoFor(icon, variant) {
  const key = icon.id + '/' + variant;
  let stereo = cues.get(key);
  if (stereo) cues.delete(key);
  else {
    stereo = renderStereo(icon, variant);
    if (cues.size >= 64) cues.delete(cues.keys().next().value);
  }
  cues.set(key, stereo);
  return stereo;
}

// Sets the volume for every icon sound, 0 to 1.
function setVolume(value) {
  master = clamp(Number(value) || 0, 0, 1);
}

// Fades out the sound that is playing.
function stopSound() {
  const voice = current;
  current = null;
  voice?.release();
}

// Plays an icon's sound. It starts only once the visitor has interacted with
// the page (a browser rule); before that it is silent. With `overlap` it
// plays beside a sound still ringing instead of cutting it off.
function playSound(icon, { variant = 'outline', volume = 1, overlap = false } = {}) {
  if (!icon?.motion?.sound?.length || master <= 0 || volume <= 0) return Promise.resolve();
  const live = context();
  if (!live) return Promise.resolve();
  const { audio } = live;
  // A context the page may not start yet (no click or key press so far)
  // starts nothing: a sound that waited would play late, out of the blue.
  const asked = performance.now();
  const ready = audio.state === 'running' ? Promise.resolve() : audio.resume();
  return ready.then(() => {
    if (audio.state !== 'running' || performance.now() - asked > 250) return;
    if (!overlap) stopSound();
    start(icon, variant, volume, live);
  }).catch(() => {});
}

function start(icon, variant, volume, { audio, output }) {
  const now = audio.currentTime;
  const level = gainForInterval(now - lastTap) * master * clamp(volume, 0, 1);
  lastTap = now;
  const stereo = stereoFor(icon, variant);
  const buffer = audio.createBuffer(2, stereo.left.length, soundRate);
  buffer.copyToChannel(stereo.left, 0);
  buffer.copyToChannel(stereo.right, 1);
  const source = audio.createBufferSource();
  const envelope = audio.createGain();
  envelope.gain.value = level;
  source.buffer = buffer;
  source.connect(envelope);
  envelope.connect(output);
  const voice = {
    release() {
      const at = audio.currentTime;
      envelope.gain.setValueAtTime(level, at);
      envelope.gain.linearRampToValueAtTime(0, at + releaseSeconds);
      try { source.stop(at + releaseSeconds); } catch { /* already stopped */ }
    },
  };
  source.onended = () => {
    source.disconnect();
    envelope.disconnect();
    if (current === voice) current = null;
  };
  current = voice;
  source.start();
}

return { seedOf, renderCue, renderStereo, setVolume, stopSound, playSound };
  }(
    modFoley.normalizeCue,
    modFoley.soundRate,
    modSfx.renderStrikes,
    modSpace.soundPath,
    modSpace.spatialCurve,
    modStereo.stereoize,
    modStereo.widthOf
  ));

  // 7. 对外公开的 SVG 渲染与动画播放 API（兼容 tonal / duotone / outline / solid / glass 五种风格）
  const VARIANTS = Object.freeze(['tonal', 'duotone', 'outline', 'solid', 'glass']);
  const running = new WeakMap();

  /**
   * 映射视觉风格对应的物理骨骼动效材质轨道。
   *
   * @param {string} variant - 风格名称
   * @param {object} [icon] - 图标数据对象
   * @returns {'outline'|'solid'} 动效材质标识
   */
  function materialOf(variant, icon) {
    if (variant === 'tonal') {
      return icon?.svg?.tonal?.motionMaterial || 'solid';
    }
    if (variant === 'glass') return 'solid';
    if (variant === 'duotone') return 'outline';
    return variant === 'solid' ? 'solid' : 'outline';
  }

  /**
   * 解析图标可用的实际变体名称，若缺失则安全回退至首个可用变体。
   *
   * @param {object} icon - 图标数据对象
   * @param {string} variant - 目标变体名称
   * @returns {string} 生效的变体名称
   */
  function pick(icon, variant) {
    if (!icon || !icon.svg) {
      throw new TypeError('无效的 Jiggicons 图标数据结构');
    }
    if (icon.svg[variant]) return variant;
    return VARIANTS.find((name) => icon.svg[name]) ?? Object.keys(icon.svg)[0];
  }

  /**
   * 转义 SVG 属性文本中的特殊字符。
   *
   * @param {string} value - 原始字符串
   * @returns {string} 安全属性字符串
   */
  function escapeAttribute(value) {
    return String(value)
      .replaceAll('&', '&amp;')
      .replaceAll('"', '&quot;')
      .replaceAll('<', '&lt;');
  }

  /**
   * 获取指定变体的内部 SVG 节点片段，并为渐变/遮罩 ID 注入实例唯一前缀防止冲突。
   *
   * @param {object} icon - 图标数据对象
   * @param {string} [variant='tonal'] - 变体名称
   * @param {string} [uid=''] - 实例唯一后缀
   * @returns {string} SVG 内部标记
   */
  function markupOf(icon, variant = 'tonal', uid = '') {
    const name = pick(icon, variant);
    const markup = icon.svg[name].markup;
    if (!uid) return markup;
    const prefix = 'jigg-' + icon.id + '-' + name;
    return markup.replaceAll(prefix + '-', prefix + '-' + String(uid).replace(/[^a-zA-Z0-9_-]/g, '') + '-');
  }

  /**
   * 生成完整的独立 <svg> 字符串（可直接挂载到 DOM、复制源码或导出 .svg 文件）。
   *
   * @param {object} icon - 图标数据对象
   * @param {object} [options] - 渲染参数
   * @param {string} [options.variant='tonal'] - 变体名称
   * @param {number|string} [options.size=24] - 宽高像素值
   * @param {string} [options.color] - 可选固定前景色（导出文件时传入以保留配色）
   * @param {string} [options.title] - 无障碍标题
   * @param {string} [options.className] - 自定义 class
   * @param {string} [options.uid=''] - 实例唯一 ID
   * @returns {string} 完整 <svg> 源码
   */
  function toSvg(icon, { variant = 'tonal', size = 24, color, title, className, uid = '' } = {}) {
    const resolvedVariant = pick(icon, variant);
    const label = title ? ` role="img" aria-label="${escapeAttribute(title)}"` : ' aria-hidden="true"';
    const cls = className ? ` class="${escapeAttribute(className)}"` : '';
    const styleAttr = color ? ` style="color:${escapeAttribute(color)}"` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" data-jiggicon="${icon.id}" data-variant="${resolvedVariant}"${styleAttr}${label}${cls}>${markupOf(icon, resolvedVariant, uid)}</svg>`;
  }

  /**
   * 停止指定 DOM 节点上正在播放的图标动效并复位。
   *
   * @param {Element} root - 图标容器或 <svg> 元素
   * @returns {void}
   */
  function stop(root) {
    running.get(root)?.();
  }

  /**
   * 检测用户是否开启系统级减少动态效果偏好。
   *
   * @returns {boolean} 是否减少动画
   */
  function isReducedMotion() {
    return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /**
   * 在指定容器内播放图标弹簧物理动效及可选的空间立体声音效。
   *
   * @param {Element} root - 图标容器或 <svg> 元素
   * @param {object} icon - 图标数据对象
   * @param {object} [options] - 播放参数
   * @param {string} [options.variant] - 变体名称
   * @param {boolean} [options.sound=false] - 是否播放空间音效
   * @param {number} [options.volume] - 音量倍率 0~1
   * @param {boolean} [options.overlap=false] - 是否允许与上一音效叠音
   * @returns {function(): void} 手动停止回调
   */
  function play(root, icon, { variant, sound = false, volume, overlap = false } = {}) {
    if (!root || !icon?.motion) return () => {};
    const svg = root.matches?.('svg') ? root : root.querySelector?.('svg');
    const drawn = svg?.dataset?.variant ?? variant ?? 'tonal';
    const name = pick(icon, variant ?? drawn);
    if (sound) {
      modAudio.playSound(icon, { variant: name, volume, overlap });
    }
    stop(root);
    if (isReducedMotion() || typeof root.querySelectorAll !== 'function') {
      return () => {};
    }
    const { motion } = icon;
    const layers = motion[materialOf(name, icon)] ?? motion.outline;
    const baked = modMotion.bake(layers, motion.ms);
    const animations = [];
    for (const element of root.querySelectorAll('[data-rig-layer]')) {
      if (typeof element.animate !== 'function') continue;
      const frames = modMotion.keyframesOf(baked[Number(element.dataset.rigLayer)] ?? {}, motion.ms);
      if (frames) {
        animations.push(element.animate(frames, { duration: motion.ms }));
      }
    }
    if (!animations.length) return () => {};
    const halt = () => {
      if (running.get(root) !== halt) return;
      for (const animation of animations) animation.cancel();
      running.delete(root);
    };
    animations.at(-1).onfinish = () => {
      if (running.get(root) === halt) running.delete(root);
    };
    running.set(root, halt);
    return halt;
  }

  globalScope.JiggiconsRuntime = Object.freeze({
    VERSION: '0.1.2',
    VARIANTS,
    materialOf,
    markupOf,
    toSvg,
    play,
    stop,
    playSound: modAudio.playSound,
    stopSound: modAudio.stopSound,
    setVolume: modAudio.setVolume,
    bake: modMotion.bake,
    poseOf: modMotion.poseOf,
    keyframesOf: modMotion.keyframesOf,
    RATE: modMotion.RATE,
  });
}(window));
