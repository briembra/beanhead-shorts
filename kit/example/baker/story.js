// The Baker Street Job — shot plan for voice.mp3 (58.27 s, 30 fps, 1748 frames).
// Word timings live in work/words.json; this file is the only timing authority for cameras,
// actors and FX. Sets sit 100 m apart on x: street 0, shop 100, vault 200, tunnel 300, radio 400.
export const FPS = 30, TOTAL = 1748, DECK = 6;
export const SHOTS = [
  { id: 'hook',     a: 0,    b: 77,   light: 'day',     set: 'street' },
  { id: 'plan',     a: 77,   b: 105,  light: 'shopD',   set: 'shop' },
  { id: 'tunnel40', a: 105,  b: 163,  light: 'tunnel',  set: 'tunnel' },
  { id: 'vault268', a: 163,  b: 252,  light: 'vault',   set: 'vault' },
  { id: 'nobody',   a: 252,  b: 326,  light: 'vault',   set: 'vault' },
  { id: 'ham',      a: 326,  b: 401,  light: 'radioW',  set: 'radio' },
  { id: 'walkie',   a: 401,  b: 473,  light: 'radioW',  set: 'radio' },
  { id: 'sept',     a: 473,  b: 521,  light: 'day',     set: 'street' },
  { id: 'lloyds',   a: 521,  b: 590,  light: 'day',     set: 'street' },
  { id: 'sherlock', a: 590,  b: 642,  light: 'shopD',   set: 'shop' },
  { id: 'tunnelup', a: 642,  b: 712,  light: 'tunnel',  set: 'tunnel' },
  { id: 'dig',      a: 712,  b: 812,  light: 'vault',   set: 'vault' },
  { id: 'measure',  a: 812,  b: 880,  light: 'vault',   set: 'vault' },
  { id: 'wrong',    a: 880,  b: 944,  light: 'vaultR',  set: 'vault' },
  { id: 'jack',     a: 944,  b: 1006, light: 'vaultR',  set: 'vault' },
  { id: 'blast',    a: 1006, b: 1068, light: 'vaultR',  set: 'vault' },
  { id: 'night',    a: 1068, b: 1133, light: 'vaultN',  set: 'vault' },
  { id: 'lookout',  a: 1133, b: 1191, light: 'night',   set: 'street' },
  { id: 'rowlands', a: 1191, b: 1277, light: 'radioN',  set: 'radio' },
  { id: 'callyard', a: 1277, b: 1318, light: 'radioN',  set: 'radio' },
  { id: 'tapes',    a: 1318, b: 1368, light: 'radioN',  set: 'radio' },
  { id: 'caught',   a: 1368, b: 1405, light: 'day',     set: 'street' },
  { id: 'stupid',   a: 1405, b: 1447, light: 'shopD',   set: 'shop' },
  { id: 'lease',    a: 1447, b: 1526, light: 'shopD',   set: 'shop' },
  { id: 'haul',     a: 1526, b: 1604, light: 'vault',   set: 'vault' },
  { id: 'recover',  a: 1604, b: 1688, light: 'day',     set: 'street' },
  { id: 'missing',  a: 1688, b: 1748, light: 'vaultN',  set: 'vault' },
];
export const shotAt = (f) => {
  const n = SHOTS.length;
  if (f <= 0) return SHOTS[0];
  for (let i = 0; i < n; i++) if (f < SHOTS[i].b) return SHOTS[i];
  return SHOTS[n - 1];
};

// ---------- maths ----------
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (f, a, b) => clamp((f - a) / Math.max(1e-6, b - a));
const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const smoother = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 40, el: 42, sky: '#c6d8f4', ground: '#8f8466', hemi: 0.95, sun: '#fff2dc', sunI: 2.7,
    fog: '#cfdff2', fogNear: 30, fogFar: 190, skyTop: '#3d7fd6', skyHor: '#cbe0f5', sat: 1.08, gain: '#fff8ee',
    lift: '#0a0a12', vig: 0.2, shadowExt: 18 },
  dusk: { az: 4, el: 8, sky: '#a58ec4', ground: '#6a4a3e', hemi: 0.95, sun: '#ffb570', sunI: 2.9,
    fog: '#f0b489', fogNear: 30, fogFar: 210, skyTop: '#6a6aae', skyHor: '#ffc88a', sunDisc: '#fff2d0', sunSize: 0.0034,
    sat: 1.12, gain: '#fff1e2', lift: '#0d0a12', vig: 0.26, shadowExt: 18 },
  night: { az: 212, el: 38, sky: '#1b2742', ground: '#12141c', hemi: 0.55, sun: '#9fc0ff', sunI: 1.35,
    fog: '#1b2438', fogNear: 26, fogFar: 160, skyTop: '#070d20', skyHor: '#25324c', sat: 0.82, gain: '#cfe0ff',
    lift: '#0b1226', vig: 0.34, shadowExt: 16 },
  vault: { az: 168, el: 58, sky: '#d6e0e8', ground: '#58564f', hemi: 1.42, sun: '#f2f6ff', sunI: 1.5,
    fog: '#9aa4ac', fogNear: 14, fogFar: 46, skyTop: '#8c98a4', skyHor: '#c6d0d8', sat: 0.9, gain: '#f2f6ff',
    lift: '#12161c', vig: 0.24, shadowExt: 9 },
  vaultN: { az: 196, el: 44, sky: '#3a4660', ground: '#1e212b', hemi: 0.98, sun: '#8ea9e2', sunI: 1.3,
    fog: '#232a3a', fogNear: 10, fogFar: 40, skyTop: '#11182a', skyHor: '#33405a', sat: 0.86, gain: '#d4e0ff',
    lift: '#0e1628', vig: 0.3, shadowExt: 8 },
  vaultR: { az: 178, el: 52, sky: '#d0947c', ground: '#52322b', hemi: 1.24, sun: '#ff9c72', sunI: 2.25,
    fog: '#a8634c', fogNear: 11, fogFar: 42, skyTop: '#6e3a2c', skyHor: '#d9a184', sat: 1.08, gain: '#ffe0c8',
    lift: '#1c0e0c', vig: 0.3, shadowExt: 8 },
  shopD: { az: 150, el: 40, sky: '#e0c9a2', ground: '#4a3c2a', hemi: 1.02, sun: '#ffe4b0', sunI: 1.8,
    fog: '#a58a62', fogNear: 8, fogFar: 34, skyTop: '#6a5236', skyHor: '#dcc09a', sat: 1.02, gain: '#fff0d8',
    lift: '#140f0a', vig: 0.28, shadowExt: 6 },
  tunnel: { az: 92, el: 22, sky: '#86674a', ground: '#44342a', hemi: 0.98, sun: '#ffcf92', sunI: 1.25,
    fog: '#3a2c1e', fogNear: 9, fogFar: 32, skyTop: '#20170f', skyHor: '#5c452e', sat: 1.04, gain: '#ffe8c8',
    lift: '#120d08', vig: 0.32, shadowExt: 5 },
  radioW: { az: 138, el: 34, sky: '#e6cfa8', ground: '#4a3a28', hemi: 1.22, sun: '#ffe1ac', sunI: 2.0,
    fog: '#a08a64', fogNear: 8, fogFar: 32, skyTop: '#6a5438', skyHor: '#e0c49e', sat: 1.0, gain: '#fff2dc',
    lift: '#140f0b', vig: 0.26, shadowExt: 6 },
  radioN: { az: 186, el: 36, sky: '#3d4c6a', ground: '#1c212d', hemi: 0.92, sun: '#96aee0', sunI: 1.2,
    fog: '#2a3448', fogNear: 8, fogFar: 30, skyTop: '#141c2e', skyHor: '#3c4a64', sat: 0.9, gain: '#dbe6ff',
    lift: '#101a2e', vig: 0.3, shadowExt: 6 },
};
export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light], waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff' };
  if (S.id === 'hook') { L.shadowExt = lerp(10, 26, smooth(ramp(f, 6, 70))); L.sat = lerp(0.98, 1.1, ramp(f, 0, 30)); }
  if (S.id === 'sept') L.hemi = 1.12;
  if (S.id === 'nobody') { const k = smooth(ramp(f, 252, 300)); L.hemi = lerp(1.4, 1.02, k); L.sunI = lerp(1.45, 0.95, k); L.vig = lerp(0.26, 0.36, k); }
  if (S.id === 'wrong') { const k = ramp(f, 880, 944); L.hemi = lerp(1.42, 1.05, k); L.sun = k > 0.5 ? '#ff9c78' : L.sun; }
  if (S.id === 'jack') { L.hemi = lerp(1.12, 0.96, ramp(f, 944, 990)); }
  if (S.id === 'blast') { const k = ramp(f, 1006, 1021); if (f >= 1015 && f < 1021) { L.hemi = 1.3; L.sunI = 2.4; L.gain = '#fff3dc'; } else if (k > 0) { L.hemi = lerp(1.3, 1.12, ramp(f, 1021, 1056)); L.sunI = lerp(2.4, 1.95, ramp(f, 1021, 1056)); } }
  if (S.id === 'night') L.hemi = lerp(0.86, 0.98, smooth(ramp(f, 1068, 1130)));
  if (S.id === 'lookout') L.hemi = 0.88;
  if (S.id === 'rowlands') { const k = smooth(ramp(f, 1191, 1240)); L.hemi = lerp(0.86, 1.05, k); }
  if (S.id === 'tunnelup') { L.hemi = 1.1; L.sunI = 1.5; }
  if (S.id === 'missing') { L.hemi = lerp(0.92, 0.8, smooth(ramp(f, 1688, 1748))); L.vig = lerp(0.3, 0.36, ramp(f, 1688, 1748)); }
  return L;
};

// ---------- cameras ----------
// One static framing per shot (camAt locks to the first key); wide enough to read the set,
// the props and what every pair of hands is doing. No dolly, no push-in.
const V = (x, y, z) => [x, y, z];
const CAMS = {
  hook: [
    { f: 0, pos: V(0.75, 1.42, 11.0), look: V(0.35, 2.30, -4.9), fov: 44 },
  ],
  plan: [
    { f: 77, pos: V(100.95, 1.62, 2.35), look: V(99.60, 1.05, -2.15), fov: 46 },
  ],
  tunnel40: [
    { f: 105, pos: V(300.10, 1.30, 3.05), look: V(300.05, 1.00, -2.45), fov: 50 },
  ],
  vault268: [
    { f: 163, pos: V(198.60, 1.62, 4.35), look: V(198.75, 1.95, -3.00), fov: 45 },
  ],
  nobody: [
    { f: 252, pos: V(200.60, 1.86, 5.45), look: V(200.10, 1.50, -1.85), fov: 48 },
  ],
  ham: [
    { f: 326, pos: V(400.45, 1.62, 3.45), look: V(399.55, 1.40, -2.10), fov: 47 },
  ],
  walkie: [
    { f: 401, pos: V(399.55, 1.56, 3.35), look: V(399.10, 1.60, -1.90), fov: 44 },
  ],
  sept: [
    { f: 473, pos: V(1.2, 4.6, 11.4), look: V(0.75, 9.2, -5.0), fov: 52 },
  ],
  lloyds: [
    { f: 521, pos: V(0.70, 1.62, 8.10), look: V(0.25, 2.55, -4.60), fov: 44 },
  ],
  sherlock: [
    { f: 590, pos: V(99.55, 1.60, 4.55), look: V(99.62, 1.24, -2.15), fov: 43 },
  ],
  tunnelup: [
    { f: 642, pos: V(299.95, 1.28, -4.35), look: V(300.05, 1.42, -9.15), fov: 55 },
  ],
  dig: [
    { f: 712, pos: V(200.55, 1.52, 4.55), look: V(200.75, 1.00, -1.55), fov: 47 },
  ],
  measure: [
    { f: 812, pos: V(200.55, 1.50, 4.30), look: V(200.88, 1.55, -2.30), fov: 45 },
  ],
  wrong: [
    { f: 880, pos: V(200.95, 1.58, 4.95), look: V(201.30, 1.25, -1.15), fov: 47 },
  ],
  jack: [
    { f: 944, pos: V(201.35, 0.95, 4.10), look: V(201.80, 0.92, -0.70), fov: 46 },
  ],
  blast: [
    { f: 1006, pos: V(201.10, 1.56, 5.55), look: V(201.30, 1.02, -0.90), fov: 48 },
  ],
  night: [
    { f: 1068, pos: V(200.90, 1.66, 5.10), look: V(200.50, 1.35, -1.70), fov: 46 },
  ],
  lookout: [
    { f: 1133, pos: V(6.35, 1.55, 8.55), look: V(8.10, 1.50, 1.55), fov: 42 },
  ],
  rowlands: [
    { f: 1191, pos: V(399.85, 1.56, 2.70), look: V(399.45, 1.48, -1.65), fov: 45 },
  ],
  callyard: [
    { f: 1277, pos: V(398.80, 1.54, 3.55), look: V(398.50, 1.50, -1.80), fov: 44 },
  ],
  tapes: [
    { f: 1318, pos: V(400.55, 1.46, 1.70), look: V(401.25, 1.20, -1.85), fov: 46 },
  ],
  caught: [
    { f: 1368, pos: V(-0.05, 1.54, 8.35), look: V(0.35, 1.28, -2.25), fov: 47 },
  ],
  stupid: [
    { f: 1405, pos: V(99.45, 1.55, 2.55), look: V(99.78, 1.40, -2.20), fov: 45 },
  ],
  lease: [
    { f: 1447, pos: V(99.82, 1.48, 2.90), look: V(99.83, 1.34, -1.00), fov: 40 },
  ],
  haul: [
    { f: 1526, pos: V(200.85, 1.54, 4.70), look: V(200.55, 1.18, -1.35), fov: 50 },
  ],
  recover: [
    { f: 1604, pos: V(1.05, 1.56, 9.10), look: V(0.35, 1.14, -2.85), fov: 47 },
  ],
  missing: [
    { f: 1688, pos: V(200.55, 1.72, 4.15), look: V(200.40, 1.95, -3.00), fov: 45 },
  ],
};
// camera kicks: a short 7-frame shake that sells impacts
const KICKS = {
  hook: [[58, 0.5]],
  tunnel40: [[124, 0.35], [146, 0.4]],
  vault268: [[196, 0.3]],
  nobody: [[292, 0.25]],
  sept: [[501, 0.3]],
  tunnelup: [[659, 0.3]],
  dig: [[763, 0.8], [781, 0.9], [802, 0.7]],
  wrong: [[936, 0.5]],
  jack: [[984, 1.0], [998, 0.7]],
  blast: [[1015, 1.0]],
  night: [[1114, 0.25]],
  lookout: [[1150, 0.2]],
  caught: [[1389, 0.5]],
  stupid: [[1419, 0.25]],
  haul: [[1535, 0.4]],
  recover: [[1627, 0.3]],
};
export const camAt = (f) => {
  const S = shotAt(f);
  const keys = CAMS[S.id];
  const k0 = keys[0];
  const pos = [...k0.pos];
  const look = [...k0.look];
  const fov = k0.fov;
  let roll = k0.roll || 0;
  // hand-held creep so holds never freeze
  const creep = Math.sin(f * 0.11) * 0.012 + Math.sin(f * 0.037 + 1.3) * 0.018;
  pos[1] += creep; look[0] += Math.sin(f * 0.05 + 0.7) * 0.006;
  // impact jitter
  const ks = KICKS[S.id];
  if (ks) for (const [kf, amp] of ks) {
    const d = f - kf;
    if (d >= 0 && d < 7) {
      const s = (1 - d / 7) ** 2 * amp;
      look[1] += Math.sin(d * 2.7) * 0.05 * s;
      look[2] += Math.sin(d * 3.4 + 1.1) * 0.04 * s;
      roll += Math.sin(d * 3.9 + 0.4) * 3.2 * s;
      pos[1] += Math.sin(d * 4.2) * 0.035 * s;
    }
  }
  let flash = 0;
  if (S.id === 'blast') flash = clamp(1 - Math.abs(f - 1015) / 3.0) * 0.3;
  return { pos, look, fov, roll, flash, shadowAt: look };
};
export const dofAt = (f) => {
  const S = shotAt(f);
  const C = camAt(f);
  const focus = dist(C.pos, C.look);
  const near = 1;
  // everything stays crisp for legibility; cinf < .5 switches the blur pass off
  const cinf = 0.2;
  return { focus, cinf, near };
};

// dynamite charge: red sticks taped in a bundle with a clock + wires (lies on the floor, 600x1000 card)
const drawDyn = (p, lit = 0) => {
  const g = p.g; g.save(); g.translate(300, 640);
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < 4; i++) {
    const y = -58 + i * 30, tilt = (i - 1.5) * 0.03;
    g.save(); g.rotate(tilt);
    g.fillStyle = '#c8302a'; g.strokeStyle = INK; g.lineWidth = 10;
    g.beginPath(); g.roundRect(-150, y - 16, 300, 32, 14); g.fill(); g.stroke();
    g.fillStyle = '#9a1f1a'; g.fillRect(-150, y + 4, 300, 8);
    g.fillStyle = '#f1e6c8'; g.fillRect(-40, y - 16, 78, 32);
    g.fillStyle = INK; g.font = '900 22px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TNT', 0, y + 1);
    g.restore();
  }
  g.fillStyle = '#d8b25a'; g.strokeStyle = INK; g.lineWidth = 7;
  g.beginPath(); g.rect(-18, -76, 36, 148); g.fill(); g.stroke();
  g.fillStyle = '#f7f1e2'; g.strokeStyle = INK; g.lineWidth = 8;
  g.beginPath(); g.arc(58, -66, 42, 0, 6.3); g.fill(); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(58, -66); g.lineTo(lit ? 86 : 78, lit ? -92 : -38); g.stroke();
  g.beginPath(); g.moveTo(58, -66); g.lineTo(58, -94); g.stroke();
  g.fillStyle = '#ffd84a'; g.beginPath(); g.arc(58, -66, 8, 0, 6.3); g.fill();
  // fuse wire curling out
  g.strokeStyle = lit ? '#ffb02e' : '#2a2118'; g.lineWidth = 8;
  g.beginPath(); g.moveTo(92, -36); g.bezierCurveTo(150, -30, 150, 18, 190, 6); g.stroke();
  if (lit) { g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(190, 6, 13, 0, 6.3); g.fill(); g.fillStyle = '#ff7a1e'; g.beginPath(); g.arc(190, 6, 7, 0, 6.3); g.fill(); }
  g.restore();
};
const dynFX = (key, lit, pos, s, extra = {}) => FX(key, (p) => drawDyn(p, lit), pos, s, extra);

// plunger detonator: wooden box with a T-bar the boss shoves down
const drawPlunger = (p, down = 0) => {
  const g = p.g; g.save(); g.translate(300, 660); g.lineJoin = 'round'; g.lineCap = 'round';
  // box
  g.fillStyle = '#8a5a30'; g.strokeStyle = INK; g.lineWidth = 12;
  g.beginPath(); g.roundRect(-130, -70, 260, 170, 16); g.fill(); g.stroke();
  g.fillStyle = '#6e4522'; g.fillRect(-118, -56, 236, 40);
  g.fillStyle = '#c9a24a'; g.strokeStyle = INK; g.lineWidth = 6;
  for (const [bx, by] of [[-96, -46], [96, -46], [-96, 62], [96, 62]]) { g.beginPath(); g.arc(bx, by, 9, 0, 6.3); g.fill(); g.stroke(); }
  // red warning plate
  g.fillStyle = '#c8302a'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(-56, 4, 112, 52, 8); g.fill(); g.stroke();
  g.fillStyle = '#fff1c8'; g.font = '900 34px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FIRE', 0, 31);
  // T-bar plunger: shaft slides down into the box by `down`
  const dy = 150 * down;
  g.strokeStyle = INK; g.lineWidth = 34; g.beginPath(); g.moveTo(0, -60 + dy * 0.4); g.lineTo(0, -208 + dy); g.stroke();
  g.strokeStyle = '#b8875a'; g.lineWidth = 20; g.beginPath(); g.moveTo(0, -60 + dy * 0.4); g.lineTo(0, -208 + dy); g.stroke();
  g.fillStyle = '#c9a24a'; g.strokeStyle = INK; g.lineWidth = 12;
  g.beginPath(); g.roundRect(-128, -246 + dy, 256, 50, 22); g.fill(); g.stroke();
  g.restore();
};
const plungerFX = (key, down, pos, s, extra = {}) => FX(key, (p) => drawPlunger(p, down), pos, s, extra);

// big cartoon explosion: layered shock rings, orange fireball, yellow core, debris spikes
const drawBoom = (p, k, seed = 1) => {
  const g = p.g; g.save(); g.translate(300, 560);
  const rnd = (i) => Math.abs(Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453) % 1;
  const grow = 1 - Math.pow(1 - clamp(k), 2.2), fade = k > 0.72 ? 1 - (k - 0.72) / 0.28 : 1;
  // shock rings
  g.strokeStyle = 'rgba(255,225,150,1)'; g.lineWidth = 26 * (1 - k) + 6;
  for (let r = 0; r < 2; r++) { const rr = 90 + grow * (r ? 420 : 330); g.globalAlpha = 0.75 * (1 - k) * fade; g.beginPath(); g.arc(0, 0, rr, 0, 6.3); g.stroke(); }
  // outer fireball spikes
  g.globalAlpha = fade;
  const spikes = 18;
  g.fillStyle = '#ff5a1e'; g.strokeStyle = INK; g.lineWidth = 10; g.lineJoin = 'round';
  g.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i / (spikes * 2)) * Math.PI * 2 + seed * 0.7, R = (i % 2 ? 0.62 : 1.05) * (150 + grow * 290) * (0.82 + rnd(i) * 0.36);
    const x = Math.cos(a) * R, y = Math.sin(a) * R * 0.82; i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.closePath(); g.fill(); g.stroke();
  // mid orange ball
  g.fillStyle = '#ff9a2e'; g.strokeStyle = 'rgba(90,30,10,.55)'; g.lineWidth = 8;
  g.beginPath();
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.3, R = (120 + grow * 210) * (0.86 + rnd(i + 40) * 0.26);
    const x = Math.cos(a) * R, y = Math.sin(a) * R * 0.85; i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.closePath(); g.fill(); g.stroke();
  // yellow core + white centre
  g.fillStyle = '#ffe45c'; g.beginPath(); g.arc(0, -10, (70 + grow * 130) * (0.9 + 0.1 * rnd(7)), 0, 6.3); g.fill();
  g.fillStyle = '#fffbe8'; g.beginPath(); g.arc(0, -16, (34 + grow * 70), 0, 6.3); g.fill();
  // flying embers
  for (let i = 0; i < 14; i++) {
    const a = rnd(i + 90) * 6.3, d = (120 + rnd(i + 120) * 260) * (0.4 + grow), sz = 8 + rnd(i + 150) * 16;
    g.fillStyle = i % 2 ? '#ffd84a' : '#ff7a1e'; g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d * 0.8, sz * (1 - k * 0.6), 0, 6.3); g.fill();
  }
  g.restore();
};
const boomFX = (key, k, pos, s, seed = 1, extra = {}) => FX(key, (p) => drawBoom(p, k, seed), pos, s, extra);
// red dynamite stick flying through the air (chunk style)
const drawStick = (p, col = '#c8302a') => {
  const g = p.g; g.save(); g.translate(300, 500); g.rotate(-0.5);
  g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.roundRect(-150, -34, 300, 68, 22); g.fill(); g.stroke();
  g.fillStyle = '#f1e6c8'; g.fillRect(-36, -34, 72, 68);
  g.fillStyle = INK; g.font = '900 34px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TNT', 0, 2);
  g.restore();
};

// ---------- world state ----------
export const worldAt = (f) => {
  const S = shotAt(f);
  const W_ = { set: S.set, open: 0, empty: false, heap: 0, hole: false, reels: 0, doors: 0, pw: {}, jack: false };
  switch (S.id) {
    case 'hook': W_.pw.street = 1; W_.doors = f < 40 ? 0 : clamp((f - 40) / 22) * 0.08; break;
    case 'sept': W_.pw.street = 1; break;
    case 'lloyds': W_.pw.street = 1; break;
    case 'caught': W_.pw.street = 1; break;
    case 'recover': W_.pw.street = 1; W_.doors = 1; break;
    case 'lookout': W_.pw.street = 0.42; break;
    case 'vault268':
      W_.open = Math.round(lerp(6, 112, Math.pow(ramp(f, 163, 245), 0.9))); W_.pw.vault = 1; break;
    case 'nobody':
      W_.open = 96; W_.pw.vault = lerp(1, 0.74, smooth(ramp(f, 252, 300))); break;
    case 'tunnelup': W_.pw.tunnel = 1.1; break;
    case 'dig':
      W_.heap = 0.55 + 0.35 * smooth(ramp(f, 712, 790)); W_.pw.vault = 1; break;
    case 'measure':
      W_.heap = 0.9; W_.pw.vault = 1; break;
    case 'wrong':
      W_.heap = 0.72; W_.pw.vault = 0.95; break;
    case 'jack':
      W_.heap = 0.62; W_.pw.vault = 0.92; W_.jack = true; break;
    case 'blast':
      W_.heap = f >= 1015 ? 0.26 : 0.62; W_.hole = f >= 1015; W_.pw.vault = f >= 1015 ? 1.35 : 0.92; break;
    case 'night':
      W_.open = 96; W_.heap = 0.4; W_.hole = true; W_.pw.vault = 0.26; break;
    case 'haul':
      W_.pw.vault = 1; W_.heap = 0.32; W_.hole = true; break;
    case 'missing':
      W_.open = 96; W_.empty = true; W_.heap = 0.3; W_.hole = true; W_.pw.vault = 0.34; break;
    case 'ham': case 'walkie': W_.pw.radio = 1; break;
    case 'tapes': {
      const sp = (f - 1318) * 0.06;
      W_.pw.radio = 1.0; W_.reels = sp; break;
    }
    case 'rowlands': W_.pw.radio = lerp(0.55, 0.8, smooth(ramp(f, 1191, 1240))); break;
    case 'callyard': W_.pw.radio = 0.85; W_.reels = Math.max(0, (f - 1290) * 0.55); break;
    default: break;
  }
  return W_;
};

// ---------- cards + FX helpers ----------
const R = (T, who, o, pos, extra = {}) => ({
  key: who + JSON.stringify(o), draw: (p) => T.londonFront(p, who, o),
  x: pos[0], y: pos[1], z: pos[2], ...extra,
});
const FX = (key, draw, pos, s, extra = {}) => ({
  key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra,
});
const blinkAt = (f, seed) => { const per = 38 + (seed * 17) % 31, ph = (f + seed * 13) % per; return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };
const INK = '#1a1713';

// --- bespoke FX drawings (design space 600 x 1000) ---
const drawNote = (p, rot = 0, tone = 0) => {
  const g = p.g, fill = tone ? '#8fb878' : '#7fae6a', edge = '#3f6b3c';
  g.save(); g.translate(300, 500); g.rotate(rot);
  const w = 190, h = 96;
  g.fillStyle = fill; g.strokeStyle = edge; g.lineWidth = 7; g.lineJoin = 'round';
  g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 12); g.fill(); g.stroke();
  g.lineWidth = 3; g.beginPath(); g.roundRect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 7); g.stroke();
  g.fillStyle = '#d8e7bd'; g.beginPath(); g.ellipse(0, 0, 26, 34, 0, 0, 6.3); g.fill(); g.stroke();
  g.fillStyle = edge; g.beginPath(); g.ellipse(0, -8, 9, 11, 0, 0, 6.3); g.fill();
  g.beginPath(); g.ellipse(0, 16, 14, 12, 0, 0, 6.3); g.fill();
  g.font = '900 34px Georgia'; g.fillStyle = edge; g.textAlign = 'center'; g.fillText('£', -62, 13); g.fillText('1', 64, 14);
  g.restore();
};
const noteFX = (key, rot, tone, pos, s) => FX(key, (p) => drawNote(p, rot, tone), pos, s);

const drawArc = (p, t, col = '#ffd86a', n = 4) => {
  const g = p.g;
  g.save(); g.strokeStyle = INK; g.lineWidth = 14; g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const k = (t + i / n) % 1, r = 40 + k * 230;
    g.globalAlpha = Math.min(1, (1 - k) * 2.2);
    for (let d = 0; d < 2; d++) {
      g.beginPath(); g.arc(d ? 430 : 170, 500, r * 0.55, d ? -0.85 : Math.PI - 0.85, d ? 0.85 : Math.PI + 0.85); g.stroke();
    }
  }
  g.globalAlpha = 1; g.strokeStyle = col; g.lineWidth = 7;
  for (let i = 0; i < n; i++) {
    const k = (t + i / n) % 1, r = 40 + k * 230;
    g.globalAlpha = Math.min(1, (1 - k) * 2.2);
    for (let d = 0; d < 2; d++) {
      g.beginPath(); g.arc(d ? 430 : 170, 500, r * 0.55, d ? -0.85 : Math.PI - 0.85, d ? 0.85 : Math.PI + 0.85); g.stroke();
    }
  }
  g.restore();
};
const arcFX = (key, t, pos, s, col = '#ffd86a') => FX(key, (p) => drawArc(p, t, col), pos, s);

const drawWaves = (p, t, col = '#8dffb0', count = 4) => {
  const g = p.g; g.save(); g.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const y = 380 + i * 70, k = (t + i * 0.2) % 1, amp = 46 * Math.sin(k * Math.PI);
    g.beginPath();
    for (let x = 190; x <= 410; x += 10) {
      const yy = y + Math.sin((x - 190) * 0.06 + t * 12) * amp;
      x === 190 ? g.moveTo(x, yy) : g.lineTo(x, yy);
    }
    g.globalAlpha = 0.35 + 0.65 * Math.sin(k * Math.PI);
    g.strokeStyle = INK; g.lineWidth = 15; g.stroke();
    g.strokeStyle = col; g.lineWidth = 7; g.stroke();
  }
  g.restore();
};
const waveFX = (key, t, pos, s, col = '#8dffb0') => FX(key, (p) => drawWaves(p, t, col), pos, s);

const drawStamp = (p, label, col = '#c62f2f', wob = -0.18) => {
  const g = p.g;
  g.save(); g.translate(300, 500); g.rotate(wob);
  g.strokeStyle = col; g.lineWidth = 22;
  g.beginPath(); g.ellipse(0, 0, 218, 218, 0, 0, 6.3); g.stroke();
  g.lineWidth = 6; g.beginPath(); g.ellipse(0, 0, 178, 178, 0, 0, 6.3); g.stroke();
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 ' + (label.length > 13 ? 54 : label.length > 9 ? 68 : label.length > 7 ? 84 : 108) + 'px Impact, Arial Black, Arial';
  g.fillText(label, 0, 8, 300);
  g.restore();
};
const stampFX = (key, label, pos, s, extra = {}) => FX(key, (p) => drawStamp(p, label, extra.col || '#c62f2f', extra.wob ?? -0.18), pos, s, extra);

const drawCal = (p, top, big) => {
  const g = p.g;
  g.save(); g.translate(300, 500); g.rotate(-0.06);
  g.fillStyle = '#f7f1e2'; g.strokeStyle = INK; g.lineWidth = 14; g.lineJoin = 'round';
  g.beginPath(); g.roundRect(-210, -250, 420, 500, 26); g.fill(); g.stroke();
  g.fillStyle = '#c63a34'; g.beginPath(); g.roundRect(-210, -250, 420, 142, 26); g.fill(); g.stroke();
  g.fillStyle = '#f7f1e2'; g.fillRect(-204, -140, 408, 36);
  g.fillStyle = '#f7f1e2'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 82px Georgia'; g.fillText(top, 0, -176);
  g.fillStyle = INK; g.font = '900 205px Georgia'; g.fillText(big, 0, 88);
  g.restore();
};
const calFX = (key, top, big, pos, s) => FX(key, (p) => drawCal(p, top, big), pos, s);

const drawQuestion = (p, n = 3) => {
  const g = p.g;
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  for (let i = 0; i < n; i++) {
    const x = [300, 190, 420][i], y = [500, 380, 640][i], sc = [1, 0.55, 0.45][i];
    g.save(); g.translate(x, y); g.scale(sc, sc); g.rotate([-0.1, -0.3, 0.25][i]);
    g.font = '900 300px Georgia'; g.strokeStyle = INK; g.lineWidth = 30; g.strokeText('?', 0, 0);
    g.fillStyle = ['#ffd84a', '#ffd84a', '#f7f1e2'][i]; g.fillText('?', 0, 0); g.restore();
  }
  g.restore();
};
const questionFX = (key, pos, s) => FX(key, (p) => drawQuestion(p), pos, s);

const drawRuler = (p, t = 0) => {
  const g = p.g; g.save(); g.translate(300, 500); g.rotate(0.36);
  g.strokeStyle = INK; g.lineWidth = 16; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-240, 0); g.lineTo(240, 0); g.stroke();
  g.strokeStyle = '#ffd84a'; g.lineWidth = 8;
  g.beginPath(); g.moveTo(-240, 0); g.lineTo(240, 0); g.stroke();
  for (let i = -10; i <= 10; i++) {
    g.beginPath(); g.moveTo(i * 24, 0); g.lineTo(i * 24, i % 5 === 0 ? -48 : -26); g.strokeStyle = INK; g.lineWidth = i % 5 === 0 ? 8 : 5; g.stroke();
  }
  for (const sx of [-240, 240]) { g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx + (sx < 0 ? 30 : -30), -22); g.lineTo(sx + (sx < 0 ? 30 : -30), 22); g.closePath(); g.fillStyle = '#ffd84a'; g.fill(); g.strokeStyle = INK; g.lineWidth = 8; g.stroke(); }
  g.restore();
};
const rulerFX = (key, pos, s) => FX(key, (p) => drawRuler(p), pos, s);

const drawLabel = (p, lines, bg = '#f7f1e2', fg = INK, border = INK) => {
  const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = bg; g.strokeStyle = border; g.lineWidth = 16; g.lineJoin = 'round';
  g.beginPath(); g.roundRect(-275, -150, 550, 300, 34); g.fill(); g.stroke();
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  const size = lines.length > 1 ? 86 : 104;
  g.font = '900 ' + size + 'px Georgia';
  lines.forEach((ln, i) => g.fillText(ln, 0, (i - (lines.length - 1) / 2) * (size + 14) + 4, 490));
  g.restore();
};
const labelFX = (key, lines, pos, s, extra = {}) => FX(key, (p) => drawLabel(p, lines, extra.bg, extra.fg), pos, s, extra);

const drawPlaque = (p) => {
  const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = '#2f4a3c'; g.strokeStyle = '#c9a24a'; g.lineWidth = 16; g.lineJoin = 'round';
  g.beginPath(); g.roundRect(-265, -170, 530, 340, 26); g.fill(); g.stroke();
  g.fillStyle = '#f2e6c4'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 132px Georgia'; g.fillText('221B', 0, -58);
  g.font = '900 62px Georgia'; g.fillText('BAKER STREET', 0, 44);
  g.font = '700 44px Georgia'; g.fillText('SHERLOCK HOLMES', 0, 118);
  g.restore();
};
const plaqueFX = (key, pos, s) => FX(key, (p) => drawPlaque(p), pos, s);

const drawMap = (p, t) => {
  const g = p.g; g.save(); g.translate(300, 500); g.rotate(-0.05);
  g.fillStyle = '#e9dcb8'; g.strokeStyle = INK; g.lineWidth = 12; g.lineJoin = 'round';
  g.beginPath(); g.roundRect(-270, -190, 540, 380, 18); g.fill(); g.stroke();
  // street grid
  g.strokeStyle = '#9c8f72'; g.lineWidth = 5;
  for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-250, -140 + i * 56); g.lineTo(250, -140 + i * 56); g.stroke(); }
  for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(-230 + i * 62, -175); g.lineTo(-230 + i * 62, 175); g.stroke(); }
  // bank + shop blocks
  g.fillStyle = '#5d7a56'; g.strokeStyle = INK; g.lineWidth = 8;
  g.beginPath(); g.roundRect(-190, -110, 150, 96, 8); g.fill(); g.stroke();
  g.beginPath(); g.roundRect(70, 12, 130, 86, 8); g.fill(); g.stroke();
  // dotted tunnel line growing
  const n = Math.floor(24 * clamp(t));
  g.strokeStyle = '#c62f2f'; g.lineWidth = 12; g.lineCap = 'round'; g.setLineDash([16, 16]);
  g.beginPath(); g.moveTo(70, 60); g.lineTo(-40, -62); g.stroke(); g.setLineDash([]);
  if (t > 0.05) { g.fillStyle = '#c62f2f'; g.beginPath(); g.arc(-40 + 110 * (1 - clamp(t)), -62 + 122 * (1 - clamp(t)), 14, 0, 6.3); g.fill(); }
  g.fillStyle = '#c62f2f'; g.font = '900 40px Georgia'; g.textAlign = 'center'; g.fillText('X', -115, 12);
  g.restore();
};
const mapFX = (key, t, pos, s) => FX(key, (p) => drawMap(p, t), pos, s);

const drawDoc = (p, signed) => {
  const g = p.g; g.save(); g.translate(300, 500); g.rotate(0.04);
  g.fillStyle = '#f8f2e2'; g.strokeStyle = INK; g.lineWidth = 12; g.lineJoin = 'round';
  g.beginPath(); g.roundRect(-190, -250, 380, 500, 14); g.fill(); g.stroke();
  g.fillStyle = '#8c8676';
  for (let i = 0; i < 9; i++) { g.beginPath(); g.roundRect(-140, -205 + i * 42, i % 3 === 2 ? 190 : 280, 12, 6); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(-150, 160); g.lineTo(150, 160); g.stroke();
  if (signed) {
    g.strokeStyle = '#1b2a6b'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath();
    g.moveTo(-130, 132); g.bezierCurveTo(-90, 40, -60, 180, -20, 110); g.bezierCurveTo(10, 60, 30, 160, 70, 112);
    g.bezierCurveTo(95, 84, 110, 150, 148, 96); g.stroke();
    g.fillStyle = '#c62f2f'; g.font = '900 58px Georgia'; g.textAlign = 'left'; g.fillText('SIGNED', -150, -92);
  }
  g.restore();
};
const docFX = (key, signed, pos, s) => FX(key, (p) => drawDoc(p, signed), pos, s);

const drawTick = (p, x, y, col = '#ffd84a') => {
  const g = p.g; g.save(); g.strokeStyle = INK; g.lineWidth = 20; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x - 55, y); g.lineTo(x - 12, y + 46); g.lineTo(x + 66, y - 50); g.stroke();
  g.strokeStyle = col; g.lineWidth = 10; g.beginPath(); g.moveTo(x - 55, y); g.lineTo(x - 12, y + 46); g.lineTo(x + 66, y - 50); g.stroke();
  g.restore();
};
const tickFX = (key, x, y, pos, s, col) => FX(key + x + y, (p) => drawTick(p, x, y, col), pos, s);

const drawChunk = (p, x, y, r, col = '#8a7a62') => {
  const g = p.g; g.save(); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 10; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x - r, y); g.lineTo(x - r * 0.3, y - r); g.lineTo(x + r * 0.8, y - r * 0.6); g.lineTo(x + r, y + r * 0.5); g.lineTo(x - r * 0.4, y + r * 0.9); g.closePath(); g.fill(); g.stroke(); g.restore();
};
const chunkFX = (key, x, y, r, col, pos, s, extra = {}) => FX(key, (p) => drawChunk(p, x, y, r, col), pos, s, extra);

const drawRubbleBurst = (p, t, seed = 1) => {
  const g = p.g; g.save(); g.translate(300, 560);
  for (let i = 0; i < 14; i++) {
    const a = -Math.PI * (0.1 + 0.8 * ((i + seed) / 14)), sp = 180 + ((i * 53 + seed * 31) % 170);
    const x = Math.cos(a) * sp * t * 2.2, y = Math.sin(a) * sp * t * 2.2 + 420 * t * t, r = 16 + (i % 4) * 6;
    g.globalAlpha = Math.max(0, 1 - t * 1.1);
    g.fillStyle = i % 3 ? '#8a7a62' : '#a89274'; g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.rect(x - r, y - r * 0.8, r * 2, r * 1.6); g.fill(); g.stroke();
  }
  g.restore();
};
const rubbleFX = (key, t, pos, s, seed = 1, extra = {}) => FX(key, (p) => drawRubbleBurst(p, t, seed), pos, s, extra);

const drawTape = (p, t) => {
  const g = p.g; g.save(); g.translate(300, 500);
  g.strokeStyle = INK; g.lineWidth = 18; g.lineCap = 'round';
  g.beginPath(); g.arc(0, 0, 190, 0.4, 4.9); g.stroke();
  g.strokeStyle = '#6a4a2c'; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 190, 0.4, 4.9); g.stroke();
  for (let i = 0; i < 3; i++) { g.save(); g.rotate(t * 3 + i * 2.1); g.fillStyle = '#ffd84a'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.arc(0, -190, 16, 0, 6.3); g.fill(); g.stroke(); g.restore(); }
  g.fillStyle = '#3a3f48'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.arc(0, 0, 66, 0, 6.3); g.fill(); g.stroke();
  g.fillStyle = '#d9dde2'; g.beginPath(); g.arc(0, 0, 22, 0, 6.3); g.fill(); g.stroke();
  g.restore();
};
const tapeFX = (key, t, pos, s) => FX(key, (p) => drawTape(p, t), pos, s);

const drawGlint = (p, t) => {
  const g = p.g; g.save(); g.translate(300, 500);
  for (let i = 0; i < 2; i++) {
    const k = (t + i * 0.5) % 1, r = 30 + 150 * k;
    g.globalAlpha = 1 - k;
    for (const a of [0, Math.PI / 2]) {
      g.save(); g.rotate(a + i * 0.5); g.strokeStyle = INK; g.lineWidth = 19; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.stroke();
      g.strokeStyle = '#fff3b0'; g.lineWidth = 9; g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.stroke(); g.restore();
    }
  }
  g.restore();
};
const glintFX = (key, t, pos, s, extra = {}) => FX(key, (p) => drawGlint(p, t), pos, s, extra);

// ---------- cast per shot ----------
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const G = S.set === 'street' ? 0.02 : S.set === 'tunnel' ? 0.01 : 0;
  const A = (who, o, pos, extra = {}) => out.push(R(T, who, { seed: (who.length * 7 + (pos[0] * 3 | 0)) % 11, blink: blinkAt(f, who.length), ...o }, pos, { ground: G, ...extra }));
  switch (S.id) {
    case 'hook': {
      if (f >= 56) {
        const t = f - 56;
        const sw = (phase) => Math.sin(t * 0.42 + phase);
        A('boss',   { expr: 'grin',    L: 'swing', R: 'swing', step: q((t / 13) % 1), bob: 0.03 * Math.abs(sw(0)), look: 0.55, facing: 0.4 }, [-1.05 + t * 0.075, G, 0.55], { s: 1.02 });
        A('signer', { expr: 'smile',   L: 'hold',  R: 'swing', step: q(((t + 5) / 13) % 1), bob: 0.025 * Math.abs(sw(1.2)), look: 0.5, facing: 0.4, acc: 'lease' }, [-0.25 + t * 0.07, G, 0.25], { s: 0.96 });
        A('muscle', { expr: 'stern',   L: 'cross', R: 'swing', step: q(((t + 9) / 13) % 1), bob: 0.025 * Math.abs(sw(2.3)), look: 0.45, facing: 0.35 }, [0.55 + t * 0.068, G, 0.05], { s: 0.98 });
        A('cockney',{ expr: 'grin',    L: 'swing', R: 'hold',  step: q(((t + 2) / 13) % 1), bob: 0.025 * Math.abs(sw(3.1)), look: 0.5, facing: 0.35, acc: 'sack' }, [1.3 + t * 0.064, G, -0.25], { s: 0.92 });
      }
      break;
    }
    case 'plan': {
      A('boss',   { expr: 'stern', L: 'hip',  R: 'point', look: 0.2, headTilt: q(0.04 * Math.sin(f * 0.3), 2), bob: 0.012 }, [99.28, G, -1.25], { s: 0.86 });
      A('signer', { expr: 'smile', L: 'hold', R: 'hold', look: -0.15, bob: 0.01 }, [99.68, G, -1.15], { s: 0.84 });
      A('muscle', { expr: 'neutral', L: 'cross', R: 'cross', look: 0.15 }, [100.06, G, -1.05], { s: 0.86 });
      A('cockney',{ expr: 'grin',  L: 'reach', R: 'hip', look: 0.2, acc: 'sack' }, [100.44, G, -1.35], { s: 0.82 });
      break;
    }
    case 'tunnel40': {
      const ph = f * 0.5, up = Math.sin(ph) > 0, up2 = Math.sin(ph + 2.2) > 0;
      A('cockney',{ expr: 'stern', L: up ? 'scoopA' : 'scoopB', R: up ? 'scoopA' : 'scoopB', look: 0.15, tilt: q(0.05 * Math.sin(ph), 2), bob: 0.022, dirt: 0.85 }, [299.5, G, -0.5], { s: 0.9 });
      A('muscle', { expr: 'stern', L: up2 ? 'scoopA' : 'scoopB', R: up2 ? 'scoopA' : 'scoopB', look: -0.15, tilt: q(0.05 * Math.sin(ph + 2.2), 2), bob: 0.022, dirt: 0.8 }, [300.5, G, -1.55], { s: 0.94 });
      break;
    }
    case 'vault268': {
      A('cockney',{ expr: 'grin',   L: 'reach',  R: 'hold',  look: 0.3, tilt: q(0.025 * Math.sin(f * 0.25), 2) }, [197.5, G, -1.85], { s: 0.86 });
      A('signer', { expr: 'smile',  L: 'reach',  R: 'reach', look: 0.25, acc: 'sack' }, [198.05, G, -1.7], { s: 0.88 });
      A('muscle', { expr: 'neutral',L: 'reach', R: 'reach', look: 0.3 }, [198.6, G, -1.55], { s: 0.9 });
      A('boss',   { expr: 'stern',  L: 'cross',  R: 'reach', look: 0.35, acc: 'sack' }, [199.15, G, -1.35], { s: 0.88 });
      break;
    }
    case 'nobody': {
      const frz = f >= 292;
      const sh = frz ? 0 : q(0.02 * Math.sin(f * 0.4), 2);
      A('boss',   { expr: frz ? 'neutral' : 'grin', L: 'cheek', R: 'hip', look: 0.1, tilt: q(0.02, 2), acc: 'sack' }, [200.45, G, -1.15], { s: 0.96 });
      A('cockney',{ expr: frz ? 'neutral' : 'grin', L: 'hold', R: 'cheek', look: -0.15 }, [199.72, G, -1.4], { s: 0.9 });
      A('signer', { expr: frz ? 'nervous' : 'grin', L: 'reach', R: 'hold', look: -0.1, acc: 'sack', tilt: sh }, [200.98, G, -0.95], { s: 0.88 });
      A('muscle', { expr: frz ? 'neutral' : 'stern', L: 'cheek', R: 'hold', look: 0.2 }, [199.15, G, -1.6], { s: 0.88 });
      break;
    }
    case 'ham': {
      const t = q(ramp(f, 326, 366), 2);
      A('rowlands',{ expr: t < 0.6 ? 'neutral' : 'grin', L: 'reach', R: 'reach', look: q(lerp(-0.5, 0.35, t), 2), tilt: q(0.03 * Math.sin(f * 0.22), 2), bob: 0.012, acc: 'walkie' }, [399.85, G, -1.45], { s: 0.92 });
      break;
    }
    case 'walkie': {
      A('rowlands',{ expr: (f % 20) < 10 ? 'grin' : 'smile', L: 'hip', R: 'cheek', look: q(0.25 * Math.sin(f * 0.14), 2), tilt: q(0.045 * Math.sin(f * 0.21), 2), bob: 0.012, acc: 'walkie' }, [399.15, G, -1.2], { s: 0.98 });
      break;
    }
    case 'lloyds': {
      const x = lerp(-1.3, 2.3, ramp(f, 521, 590));
      A('bobby', { expr: 'stern', L: 'swing', R: 'swing', step: q(((f - 521) / 14) % 1), bob: 0.022, look: q(0.3 * Math.sin(f * 0.12), 2), facing: 0.5 }, [x, 0.36, -3.55], { s: 0.86 });
      break;
    }
    case 'sherlock': {
      const det = f >= 612;
      A('signer',  { expr: det ? 'smile' : 'grin', L: 'hold', R: det ? 'point' : 'hold', look: -0.2, acc: 'lease', bob: 0.012 }, [99.62, G, -1.15], { s: 0.94 });
      A('sherlock',{ expr: det ? 'grin' : 'neutral', L: 'hip', R: det ? 'point' : 'hold', look: q(det ? -0.3 : 0.2, 2), tilt: q(det ? -0.04 : 0.02, 2) }, [98.92, G, -1.05], { s: 0.96 });
      A('boss',    { expr: 'neutral', L: 'cross', R: 'cross', look: -0.25, bob: 0.01 }, [100.38, G, -1.12], { s: 0.92 });
      break;
    }
    case 'tunnelup': {
      const cl = q((f % 26) / 26, 2);
      A('muscle', { expr: 'stern', L: 'up', R: 'up', step: q((f / 15) % 1), bob: 0.03, look: 0.15, dirt: 0.55 }, [300.36, 0.66, -9.12], { s: 0.86 });
      A('cockney',{ expr: 'grin', L: 'point', R: q(Math.abs(Math.sin(f * 0.22))) > 0.5 ? 'up' : 'point', look: -0.1, bob: 0.02, dirt: 0.6 }, [299.66, G, -8.35], { s: 0.86 });
      break;
    }
    case 'dig': {
      const phA = f * 0.56, upA = Math.sin(phA) > 0, upB = Math.sin(phA + 2.4) > 0;
      A('cockney',{ expr: 'stern', L: upA ? 'scoopA' : 'scoopB', R: upA ? 'scoopA' : 'scoopB', look: 0.2, tilt: q(0.065 * Math.sin(phA), 2), bob: 0.024, dirt: 0.9 }, [200.30, G, -0.35], { s: 0.9 });
      A('muscle', { expr: 'stern', L: upB ? 'scoopA' : 'scoopB', R: upB ? 'scoopA' : 'scoopB', look: -0.2, tilt: q(0.065 * Math.sin(phA + 2.4), 2), bob: 0.024, dirt: 0.85 }, [201.20, G, -0.30], { s: 0.94 });
      A('boss',   { expr: 'grin', L: 'hip', R: 'point', look: 0.15, bob: 0.012, dirt: 0.4 }, [199.62, G, -0.85], { s: 0.86 });
      A('signer', { expr: 'smile', L: 'hold', R: 'hold', look: -0.15, acc: 'sack', dirt: 0.35 }, [201.95, G, -0.75], { s: 0.84 });
      break;
    }
    case 'measure': {
      const up = f >= 836;
      A('cockney',{ expr: up ? 'grin' : 'stern', L: 'hip', R: 'up', look: q(0.2 * Math.sin(f * 0.15), 2), acc: 'umbrella', tilt: q(0.03 * Math.sin(f * 0.2), 2), dirt: 0.45 }, [200.9, G, -1.30], { s: 0.96 });
      A('boss',   { expr: 'neutral', L: 'cross', R: 'cross', look: 0.2, bob: 0.01, dirt: 0.3 }, [200.05, G, -1.25], { s: 0.9 });
      A('muscle', { expr: 'smile', L: 'hip', R: 'point', look: -0.2, dirt: 0.3 }, [201.68, G, -1.20], { s: 0.9 });
      break;
    }
    case 'wrong': {
      const turn = f >= 904, drag = f >= 926;
      const dx = drag ? -q(0.3 * smooth(ramp(f, 926, 944)), 2) : 0;
      A('boss',   { expr: turn ? 'shock' : 'grin', L: 'hip', R: turn ? 'temple' : 'cross', look: q(turn ? -0.6 : 0.15, 2), tilt: q(turn ? 0.04 : 0, 2), dirt: 0.25 }, [201.02, G, -1.15], { s: 0.92 });
      A('muscle', { expr: drag ? 'pained' : turn ? 'shock' : 'stern', L: 'reach', R: 'dig', look: turn ? 0.5 : 0, tilt: q(0.08 + 0.05 * Math.sin(f * 0.5), 2), bob: 0.02, dirt: 0.7 }, [201.82 + dx, G, -0.85], { s: 0.92 });
      A('signer', { expr: turn ? 'nervous' : 'smile', L: 'hold', R: 'hold', look: turn ? 0.45 : -0.15, acc: 'sack', dirt: 0.25 }, [200.42, G, -1.25], { s: 0.86 });
      A('cockney',{ expr: turn ? 'nervous' : 'grin', L: 'cheek', R: 'hip', look: turn ? 0.5 : 0.2, dirt: 0.75 }, [202.48 + dx, G, -1.05], { s: 0.84 });
      break;
    }
    case 'jack': {
      const pump = q(0.04 * Math.sin(f * 0.6), 2), pop = f >= 984;
      A('muscle', { expr: pop ? 'shock' : 'stern', L: 'dig', R: 'pick', look: 0.35, tilt: pump, bob: 0.015, dirt: 0.75 }, [201.80, G, -0.62], { s: 0.82 });
      A('boss',   { expr: pop ? 'shock' : 'grin', L: 'hip', R: 'hold', look: 0.4, bob: 0.01, dirt: 0.3 }, [201.18, G, -0.95], { s: 0.8 });
      A('cockney',{ expr: pop ? 'shock' : 'grin', L: 'hip', R: 'cheek', look: 0.3, bob: 0.01, dirt: 0.6 }, [202.32, G, -1.02], { s: 0.78 });
      break;
    }
    case 'blast': {
      const hit = f >= 1015, kick = hit ? q(0.12 * Math.exp(-(f - 1015) * 0.12), 2) : 0;
      A('boss',   { expr: hit ? 'laugh' : 'stern', L: hit ? 'up' : 'hip', R: hit ? 'up' : 'point', look: 0.1, tilt: -kick, bob: 0.01, dirt: 0.3 }, [200.72, G, -0.95], { s: 0.9 });
      A('signer', { expr: hit ? 'grin' : 'nervous', L: hit ? 'up' : 'cheek', R: hit ? 'up' : 'hold', look: -0.15, tilt: -kick * 0.8, bob: 0.01, dirt: 0.25 }, [201.42, G, -0.85], { s: 0.88 });
      A('cockney',{ expr: hit ? 'laugh' : 'nervous', L: hit ? 'up' : 'cheek', R: hit ? 'up' : 'hip', look: 0.2, tilt: kick, bob: 0.01, dirt: 0.8 }, [200.05, G, -0.9], { s: 0.84 });
      A('muscle', { expr: hit ? 'grin' : 'stern', L: hit ? 'up' : 'reach', R: hit ? 'up' : 'reach', look: 0, tilt: -kick * 0.6, bob: 0.01, dirt: 0.8 }, [202.12, G, -0.95], { s: 0.88 });
      break;
    }
    case 'night': {
      A('boss',   { expr: 'grin', L: 'hip', R: 'reach', look: 0.1, bob: 0.015, acc: 'sack' }, [200.35, G, -0.85], { s: 0.94 });
      A('cockney',{ expr: 'grin', L: 'reach', R: 'reach', look: -0.1, tilt: q(0.05 * Math.sin(f * 0.3), 2), dirt: 0.5 }, [199.95, G, -0.25], { s: 0.92 });
      A('signer', { expr: 'smile', L: 'reach', R: 'reach', look: 0.15, acc: 'sack' }, [201.05, G, -0.35], { s: 0.9 });
      A('muscle', { expr: 'neutral', L: 'reach', R: 'reach', look: -0.2, bob: 0.012, dirt: 0.45 }, [199.15, G, -0.9], { s: 0.9 });
      break;
    }
    case 'lookout': {
      const say = (f % 26) < 13;
      A('cockney',{ expr: say ? 'grin' : 'nervous', L: 'hip', R: 'cheek', look: q(0.3 * Math.sin(f * 0.15), 2), tilt: q(0.035 * Math.sin(f * 0.19), 2), bob: 0.014, acc: 'walkie' }, [7.78, G, 1.5], { s: 0.95 });
      break;
    }
    case 'rowlands': {
      const both = f >= 1228;
      A('rowlands',{ expr: both ? 'grin' : 'neutral', L: both ? 'cheek' : 'hip', R: 'cheek', look: q(0.25 * Math.sin(f * 0.13), 2), tilt: q(0.04 * (both ? 1 : 0) + 0.02 * Math.sin(f * 0.22), 2), bob: 0.012, acc: 'walkie' }, [399.1, G, -1.35], { s: 0.96 });
      break;
    }
    case 'callyard': {
      const ring = f < 1296, talk = f >= 1296;
      A('rowlands',{ expr: ring ? 'shock' : talk ? 'grin' : 'neutral', L: 'hip', R: 'phone', look: q(0.15 * Math.sin(f * 0.4) * (ring ? 1 : 0.3), 2), tilt: q((ring ? 0.04 : 0.02) * Math.sin(f * (ring ? 0.6 : 0.2)), 2), bob: 0.012 }, [398.42, G, -1.25], { s: 1.04 });
      break;
    }
    case 'tapes': {
      const tap = f >= 1334;
      A('rowlands',{ expr: tap ? 'grin' : 'neutral', L: 'hip', R: tap ? 'point' : 'reach', look: 0.35, tilt: q(tap ? 0.03 : 0.01, 2), bob: 0.014 }, [400.15, G, -1.25], { s: 0.96 });
      break;
    }
    case 'caught': {
      const shuf = q(((f - 1368) / 16) % 1, 2);
      A('bobby',  { expr: 'stern', L: 'hold', R: 'hold', step: q(shuf), bob: 0.02, look: -0.3, facing: 0.35 }, [0.95, G, 0.2], { s: 0.92 });
      A('bobby',  { expr: 'stern', L: 'hold', R: 'hold', step: q((shuf + 0.5) % 1), bob: 0.02, look: 0.3, facing: -0.35, seed: 5 }, [-0.1, G, 0.1], { s: 0.9 });
      A('cockney',{ expr: 'nervous', L: 'cuffs', R: 'cuffs', step: q(shuf), bob: 0.015, look: 0.15, facing: 0.2 }, [-1.0, G, -1.1], { s: 0.84 });
      A('signer', { expr: 'pained', L: 'cuffs', R: 'cuffs', step: q((shuf + 0.5) % 1), bob: 0.015, look: -0.1, facing: -0.2 }, [-0.35, G, -1.25], { s: 0.84 });
      A('muscle', { expr: 'pained', L: 'cuffs', R: 'cuffs', step: q(shuf), bob: 0.015, look: 0.1, facing: 0.2 }, [0.35, G, -1.2], { s: 0.86 });
      A('boss',   { expr: 'neutral', L: 'cuffs', R: 'cuffs', step: q((shuf + 0.5) % 1), bob: 0.015, look: -0.15, facing: -0.15 }, [1.05, G, -1.05], { s: 0.88 });
      break;
    }
    case 'stupid': {
      const palm = f >= 1429;
      A('boss',   { expr: palm ? 'pained' : 'neutral', L: 'cross', R: palm ? 'temple' : 'cross', look: 0.15, tilt: q(palm ? 0.06 + 0.015 * Math.sin(f * 0.35) : 0.0, 2), bob: 0.012 }, [99.68, G, -1.5], { s: 1.0 });
      A('signer', { expr: palm ? 'grin' : 'smile', L: palm ? 'up' : 'hip', R: 'hold', look: -0.2, acc: 'lease', bob: 0.014 }, [100.38, G, -1.35], { s: 0.92 });
      A('muscle', { expr: 'neutral', L: 'cross', R: 'cross', look: 0.2 }, [99.02, G, -1.4], { s: 0.9 });
      A('cockney',{ expr: 'smile_closed', L: 'cheek', R: 'hip', look: -0.1 }, [99.95, G, -0.95], { s: 0.8 });
      break;
    }
    case 'lease': {
      const signed = f >= 1462;
      A('signer', { expr: signed ? 'grin' : 'smile', L: 'hold', R: signed ? 'point' : 'hold', look: 0.05, bob: 0.012, acc: 'lease' }, [99.84, G, -1.45], { s: 0.96 });
      break;
    }
    case 'haul': {
      const jump = (p) => q(0.06 * Math.max(0, Math.sin((f - 1526) * 0.35 + p)), 2);
      A('boss',   { expr: 'laugh', L: 'up', R: 'up', bob: jump(0), look: 0.05, acc: 'sack' }, [200.28, G, -0.55], { s: 0.98 });
      A('cockney',{ expr: 'laugh', L: 'up', R: 'up', bob: jump(1.4), look: -0.1, tilt: q(0.04 * Math.sin(f * 0.4), 2) }, [200.02, G, -0.2], { s: 0.94 });
      A('signer', { expr: 'grin', L: 'up', R: 'hold', bob: jump(2.3), look: 0.1, acc: 'sack' }, [200.95, G, -0.4], { s: 0.92 });
      A('muscle', { expr: 'grin', L: 'point', R: 'hold', bob: jump(0.7), look: 0.15, acc: 'sack' }, [201.42, G, -0.6], { s: 0.9 });
      A('muscle', { expr: 'smile', L: 'hold', R: 'hold', bob: jump(1.9), look: -0.2, acc: 'sack', seed: 9 }, [199.42, G, -0.75], { s: 0.88 });
      break;
    }
    case 'recover': {
      const haul = (p) => 0.02 * Math.abs(Math.sin((f + p) * 0.28));
      A('bobby', { expr: 'stern', L: 'point', R: 'hold', step: q(((f - 1604) / 18) % 1), bob: haul(0) + 0.02, look: -0.15, facing: 0.3, acc: 'sack' }, [0.3, G, -0.15], { s: 0.92 });
      A('bobby', { expr: 'smile', L: 'hold', R: 'hold', step: q(((f - 1604) / 18 + 5) % 1), bob: haul(4) + 0.02, look: 0.2, facing: -0.25, acc: 'sack', seed: 5 }, [1.05, G, -0.55], { s: 0.88 });
      break;
    }
    case 'missing': {
      const sc = f >= 1726;
      A('boss',   { expr: sc ? 'nervous' : 'neutral', L: sc ? 'up' : 'hip', R: sc ? 'up' : 'cross', look: q(0.25 * Math.sin(f * 0.12), 2), tilt: q(0.035 * Math.sin(f * 0.2), 2), bob: 0.012 }, [200.55, G, -1.25], { s: 0.98 });
      A('signer', { expr: 'neutral', L: 'hip', R: 'hold', look: 0.2, bob: 0.01 }, [199.72, G, -1.45], { s: 0.9 });
      A('cockney',{ expr: 'nervous', L: 'cheek', R: 'hip', look: -0.2 }, [201.3, G, -1.4], { s: 0.88 });
      break;
    }
  }
  return out;
};

export const fxAt = (f, T) => {
  const S = shotAt(f), out = [], G = S.set === 'street' ? 0.02 : 0;
  const tq = (x, n = 2) => q(x, n);
  const dust = (tag, k, pos, s, col, extra = {}) => { k = clamp(Math.round(k * 20), 0, 20); if (k >= 20) return; out.push(FX('dust' + tag + k, (p) => T.fxDust(p, k / 20, col || '#f2d6b4'), pos, s, extra)); };
  const puff = (tag, k, pos, s, col, extra = {}) => { k = clamp(Math.round(k * 10), 0, 10); if (k >= 10) return; out.push(FX('puff' + tag + k, (p) => T.fxPuff(p, k / 10), pos, s, { tint: col, ...extra })); };
  const note = (tag, i, pos, s, rot, tone) => { const r = q(rot, 1), tn = tone | 0; out.push(FX('note' + tag + i + r + tn, (p) => drawNote(p, r, tn), pos, s)); };
  switch (S.id) {
    case 'hook': {
      const gt = tq((f % 40) / 40, 2);
      out.push(glintFX('hookg' + gt, gt, [0.2, 6.3, -4.55], 1.8));
      puff('h', ((f % 24) / 24), [0.4, 0.1, 1.2], 0.8);
      for (let i = 0; i < 3; i++) {
        const u = ((f + i * 11) % 36) / 36;
        note('h', i, [lerp(-2.2, 2.6, ((i * 0.37 + f * 0.004) % 1)), 0.7 + 0.5 * Math.sin(f * 0.11 + i * 2), 0.9 + i * 0.35], 0.24, 0.5 * Math.sin(f * 0.08 + i), i % 2);
      }
      break;
    }
    case 'plan': {
      out.push(mapFX('map' + q(f * 0.08, 1), q(f * 0.08, 2), [99.55, 1.42, -1.86], 0.5));
      const k = q(((f - 77) / 28) % 1, 2);
      puff('p', k, [99.75, 1.2, -1.6], 0.55);
      note('p', 0, [99.85, 1.72, -1.5], 0.25, q(0.4 * Math.sin(f * 0.2), 1), 0);
      break;
    }
    case 'tunnel40': {
      for (let i = 0; i < 3; i++) {
        dust('t' + i, ((f - 105) / 18 + i * 0.33) % 1, [299.5 + i * 0.5, 0.14, 0.25 - i * 0.3], 0.22, '#e2cfae', { order: 1.3 });
      }
      out.push(rubbleFX('rub' + q(((f - 105) / 20) % 1, 2), q(((f - 105) / 20) % 1, 2), [300.0, 0.2, -0.15], 0.34, 1, { order: 1.4 }));
      for (let i = 0; i < 6; i++) {
        const k = ((f * 1 + i * 7) % 20) / 20;
        if (k < 0.92) {
          const cx0 = i % 2 ? 299.55 : 300.45, dir = i % 2 ? 1 : -1;
          const x = cx0 + dir * (0.3 + 0.9 * k), y = 0.45 + 1.5 * k - 2.6 * k * k;
          const rk = Math.round(k * 7), rd = Math.round((i - 2.5) * 2);
          out.push(chunkFX('tch' + i + rk + rd, 300, 500, 26 + (i % 3) * 8, i % 2 ? '#8a7a62' : '#a5947a', [x, Math.max(0.1, y), -0.6 - (i % 2) * 0.5 - 0.2 * k], 0.2, { order: 1.6 }));
        }
      }
      break;
    }
    case 'vault268': {
      const pan = ramp(f, 163, 252);
      for (let i = 0; i < 6; i++) {
        const ph = (f - 163) * 0.03 + i * 0.37;
        const x = 198.8 + 2.9 * ((ph * 0.6 + i * 0.19) % 1);
        const y = 1.35 + 0.45 * Math.sin(ph * 3.1 + i);
        note('v', i, [x, y, -0.95 + 0.5 * Math.sin(i * 2.2)], 0.27, 0.6 * Math.sin(ph * 4 + i), i % 2);
      }
      for (let i = 0; i < 4; i++) dust('v' + i, ((f - 163) / 26 + i * 0.25) % 1, [199.2 + i * 0.75, 0.35, -1.3], 0.5);
      const a = q(smooth(ramp(f, 228, 240)), 1);
      if (a > 0) out.push(stampFX('stv' + a, 'EMPTIED', [198.0 + 3.0 * pan, 2.15, -1.35], 0.52, { alpha: a }));
      break;
    }
    case 'nobody': {
      const fr = smooth(ramp(f, 292, 302));
      dust('n0', ((f - 252) / 40) % 1, [200.4, 0.3, -0.85], 0.55);
      if (f >= 300) {
        const a = q(smooth(ramp(f, 300, 310)), 1);
        out.push(glintFX('ng' + q(f * 0.09, 1), q(f * 0.09, 2), [200.45, 1.45, -0.95], 0.55, { alpha: a }));
      }
      if (fr > 0.5) { const a = q(smooth(ramp(f, 302, 318)), 1); out.push(labelFX('nlab' + a, ['SHHH!'], [200.45, 2.42, -1.25], 0.34, { alpha: a })); }
      break;
    }
    case 'ham': {
      const t = q(f * 0.055, 2);
      out.push(arcFX('arcA' + t, t, [399.35, 1.72, -2.05], 0.82, '#ffd86a'));
      out.push(waveFX('wavA' + tq(t + 0.5, 2), tq((t + 0.5) % 1, 2), [400.25, 1.35, -1.85], 0.62, '#8dffb0'));
      out.push(glintFX('hg' + q(f * 0.12, 1), q(f * 0.12, 2), [399.15, 1.32, -2.35], 0.42));
      const a = q(smooth(ramp(f, 368, 378)), 1);
      if (a > 0) out.push(labelFX('hamlab' + a, ['HALF A MILE'], [400.32, 2.08, -1.6], 0.36, { alpha: a, bg: '#ffe9a8' }));
      break;
    }
    case 'walkie': {
      const t = q(f * 0.07, 2);
      out.push(waveFX('wv1' + t, t, [399.3, 1.95, -1.15], 0.52, '#8dffb0'));
      out.push(waveFX('wv2' + tq((t + 0.5) % 1, 2), tq((t + 0.5) % 1, 2), [399.3, 1.95, -1.15], 0.52, '#8dffb0', { alpha: 0.65 }));
      out.push(arcFX('wa' + t, t, [399.15, 1.72, -1.25], 0.5, '#ffd86a'));
      out.push(glintFX('wg' + q(f * 0.11, 1), q(f * 0.11, 2), [399.0, 1.55, -1.35], 0.38));
      break;
    }
    case 'sept': {
      const C = camAt(f), d = [C.look[0] - C.pos[0], C.look[1] - C.pos[1], C.look[2] - C.pos[2]];
      const L = Math.hypot(d[0], d[1], d[2]) || 1, k = 7.4;
      const p = [C.pos[0] + d[0] / L * k, C.pos[1] + d[1] / L * k, C.pos[2] + d[2] / L * k];
      const a = q(smooth(ramp(f, 478, 490)), 1);
      out.push(calFX('cal' + a, 'SEPTEMBER', '1971', p, 1.45, { alpha: a }));
      out.push(glintFX('sg' + q(f * 0.1, 1), q(f * 0.1, 2), [p[0] + 0.5, p[1] + 0.3, p[2]], 0.45, { alpha: a }));
      break;
    }
    case 'lloyds': {
      const g1 = tq(((f - 521) % 34) / 34, 2);
      out.push(glintFX('lg1' + g1, g1, [0.2, 6.4, -4.5], 2.0));
      out.push(glintFX('lg2' + tq((g1 + 0.5) % 1, 2), tq((g1 + 0.5) % 1, 2), [-3.0, 5.6, -4.5], 1.2, { alpha: 0.7 }));
      out.push(glintFX('lg3' + q(f * 0.08, 1), q(f * 0.08, 2), [4.1, 2.35, -4.82], 0.55));
      break;
    }
    case 'sherlock': {
      out.push(glintFX('shg' + q(f * 0.1, 1), q(f * 0.1, 2), [99.62, 1.28, -1.45], 0.45));
      if (f >= 612) { const a = q(smooth(ramp(f, 612, 622)), 1); out.push(labelFX('shlab' + a, ['ELEMENTARY'], [99.55, 2.3, -1.5], 0.34, { alpha: a, bg: '#ffe9a8' })); }
      break;
    }
    case 'tunnelup': {
      const t = q(f * 0.04, 2);
      dust('tu', ((f - 642) / 30) % 1, [300.15, 0.16, -8.35], 0.2, '#e2cfae', { order: 1.3 });
      out.push(rubbleFX('turub' + q(((f - 642) / 22) % 1, 2), q(((f - 642) / 22) % 1, 2), [300.15, 0.2, -8.25], 0.28, 2, { order: 1.4 }));
      break;
    }
    case 'dig': {
      const rt = ((f - 712) / 22) % 1;
      out.push(rubbleFX('drub' + q(rt, 2), q(rt, 2), [200.75, 0.16, 0.25], 0.34, 1, { order: 1.1 }));
      for (let i = 0; i < 3; i++) dust('dg' + i, ((f - 712) / 18 + i * 0.33) % 1, [200.55 + i * 0.22, 0.14, -0.05 + 0.16 * i], 0.2, '#e6d2b4', { order: 1.05 });
      for (let i = 0; i < 7; i++) {
        const k = ((f * 1 + i * 5) % 22) / 22;
        if (k < 0.92) {
          const side = i % 2 ? 1 : -1, x0 = side > 0 ? 201.15 : 200.35;
          const x = x0 + (i % 3 - 1) * 0.22 * k, y = 0.62 + 1.45 * k - 2.5 * k * k;
          const rk = Math.round(k * 6), rd = Math.round((i - 3) * 2);
          out.push(chunkFX('dch' + i + rk + rd, 300, 500, 26 + (i % 3) * 8, i % 2 ? '#8a7a62' : '#a5947a', [x, Math.max(0.12, y), -0.35 + 0.3 * k], 0.17, { order: 1.6 }));
        }
      }
      break;
    }
    case 'measure': {
      out.push(rulerFX('rul', [200.92, 1.88, -1.62], 0.62));
      out.push(glintFX('mg' + q(f * 0.12, 1), q(f * 0.12, 2), [200.86, 1.52, -1.55], 0.42));
      const a = q(smooth(ramp(f, 826, 838)), 1);
      if (a > 0) out.push(labelFX('mlab' + a, ['3 FT 6 IN'], [200.92, 2.64, -1.55], 0.28, { alpha: a }));
      break;
    }
    case 'wrong': {
      const a = q(smooth(ramp(f, 902, 912)), 1);
      if (a > 0) out.push(questionFX('wq' + a, [200.75, 2.38, -1.15], 0.62, { alpha: a }));
      out.push(glintFX('jg' + q(f * 0.13, 1), q(f * 0.13, 2), [202.35, 0.56, -0.45], 0.52));
      const b = q(smooth(ramp(f, 914, 924)), 1);
      if (b > 0) out.push(labelFX('wlab' + b, ['100-TON JACK'], [201.85, 1.95, -1.15], 0.36, { alpha: b, bg: '#ffd0c0' }));
      dust('wd', ((f - 880) / 30) % 1, [201.6, 0.25, -0.85], 0.6);
      break;
    }
    case 'jack': {
      out.push(glintFX('jkg' + q(f * 0.14, 1), q(f * 0.14, 2), [202.35, 0.52, -0.50], 0.42, { order: 3 }));
      if (f >= 984 && f <= 1002) {
        const t = q(ramp(f, 984, 1000), 2);
        out.push(FX('jkburst' + t, (p) => T.fxBurst(p, t, '#ffd84a', 11, 30, 210), [202.35, 0.52, -0.50], 0.36, { order: 3 }));
      }
      if (f >= 986) { const r = ((f - 986) / 18) % 1; out.push(rubbleFX('jk rub'.replace(' ', '') + q(r, 2), q(r, 2), [202.35, 0.30, -0.62], 0.24, 3, { order: 1.2 })); }
      const a = q(smooth(ramp(f, 975, 982)), 1);
      if (a > 0) out.push(labelFX('jklab' + a, ['NOT ENOUGH'], [201.98, 1.70, -0.75], 0.32, { alpha: a, bg: '#ffd0c0' }));
      for (let i = 0; i < 3; i++) dust('jkd' + i, ((f - 944) / 24 + i * 0.33) % 1, [202.0 + i * 0.15, 0.12, -0.55], 0.32, undefined, { order: 1.1 });
      break;
    }
    case 'blast': {
      // the charge sits on the floor in front of the gang, plunger box beside it
      out.push(dynFX('dyn' + (f >= 1015 ? 1 : 0), f >= 1011, [201.05, 0.06, 0.55], 0.5, { order: 1.85 }));
      const down = q(smooth(ramp(f, 1010, 1015)), 2);
      out.push(plungerFX('plg' + down, down, [202.10, 0.0, 0.75], 0.62, { order: 1.9 }));
      if (f < 1015) {
        out.push(glintFX('bg0' + q(f * 0.15, 1), q(f * 0.15, 2), [201.96, 0.72, 0.62], 0.34, { order: 2.1 }));
        dust('bd0', ((f - 1006) / 10) % 1, [201.45, 0.25, -0.1], 0.42, '#e2cfae', { order: 1.3 });
      } else {
        const age = f - 1015, k = clamp(age / 46);
        // main fireball at the floor hole + a smaller secondary burst
        const kb = q(clamp(age / 40), 2);
        const rb = q(clamp(age / 44), 2);
        out.push(boomFX('boom' + rb, rb, [201.42, 0.92, -0.30], 1.0, 1, { order: 1.95 }));
        if (age >= 2) { const k2 = q(clamp((age - 2) / 36), 2); out.push(boomFX('boom2' + k2, k2, [200.72, 0.52, -0.05], 0.58, 4, { order: 1.9 })); }
        if (age >= 4) { const k3 = q(clamp((age - 4) / 34), 2); out.push(boomFX('boom3' + k3, k3, [202.08, 0.5, -0.1], 0.5, 7, { order: 1.9 })); }
        // rolling smoke behind the blast
        const dk = (age / 30) % 1;
        dust('bd', dk, [201.45, 2.6, -0.5], 0.34, '#c9b596', { order: 1.3 });
        dust('bd2', (dk + 0.5) % 1, [200.7, 2.45, -0.45], 0.28, '#d4c0a0', { order: 1.3 });
        dust('bd3', clamp(age / 34), [201.9, 2.55, -0.5], 0.3, '#bfab8c', { order: 1.3 });
        if (age >= 6) puff('bp', clamp((age - 6) / 24), [200.9, 2.7, -0.45], 0.3, '#ffd9a8', { order: 1.4 });
        // rubble bursts out of the hole
        if (age >= 8) { const r = q(((age - 8) / 20) % 1, 2); out.push(rubbleFX('brub' + r, r, [201.45, 0.5, -0.2], 0.62, 3, { order: 1.5 })); }
        // flying clods on arcs
        for (let i = 0; i < 12; i++) {
          const t0 = i * 1.3, kk = (age - t0) / 30;
          if (kk > 0 && kk < 1) {
            const dir = (i - 5.5) / 5.5, x = 201.45 + dir * 1.35 * kk, y = 0.72 + (1.7 + (i % 3) * 0.36) * kk - 2.7 * kk * kk;
            const rk = Math.round(kk * 8), rd = Math.round(dir * 4);
            out.push(chunkFX('bch' + i + rk + rd, 300, 500, 30 + (i % 4) * 9, i % 2 ? '#7a6a52' : '#b09a7e', [x, Math.max(0.1, y), 0.1 - 0.5 * kk + (i % 3) * 0.12], 0.19, { order: 1.85 }));
          }
        }
        // three sticks of dynamite thrown clear, tumbling
        const drawStickAt = (p, rot) => {
          const g = p.g; g.save(); g.translate(300, 500); g.rotate(rot);
          g.fillStyle = '#c8302a'; g.strokeStyle = INK; g.lineWidth = 16; g.lineJoin = 'round';
          g.beginPath(); g.roundRect(-150, -36, 300, 72, 22); g.fill(); g.stroke();
          g.fillStyle = '#f1e6c8'; g.fillRect(-40, -36, 80, 72);
          g.fillStyle = INK; g.font = '900 36px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TNT', 0, 2);
          g.restore();
        };
        for (let i = 0; i < 3; i++) {
          const kk = (age - 4 - i * 3) / 34;
          if (kk > 0 && kk < 1) {
            const dir = i - 1, x = 201.35 + dir * 1.15 * kk, y = 0.7 + (1.5 + i * 0.25) * kk - 2.2 * kk * kk;
            const rot = dir * 0.6 + kk * 6;
            out.push(FX('bstick' + i + Math.round(kk * 10), (p) => drawStickAt(p, rot), [x, Math.max(0.12, y), 0.22 - 0.3 * kk], 0.17, { order: 1.9 }));
          }
        }
      }
      break;
    }
    case 'night': {
      for (let i = 0; i < 4; i++) {
        const ph = (f - 1068) * 0.028 + i * 0.41;
        note('n', i, [199.8 + 2.2 * ((i * 0.27 + ph * 0.4) % 1), 1.3 + 0.4 * Math.sin(ph * 3 + i), -0.8 + 0.4 * Math.sin(i * 2)], 0.26, 0.6 * Math.sin(ph * 4 + i), i % 2);
      }
      out.push(glintFX('ng' + q(f * 0.1, 1), q(f * 0.1, 2), [200.9, 2.4, -2.2], 0.9));
      dust('nd', ((f - 1068) / 30) % 1, [201.2, 0.4, -0.5], 0.65);
      const a = q(smooth(ramp(f, 1101, 1110)), 1);
      if (a > 0) out.push(stampFX('nst' + a, 'EMPTY', [200.55, 2.45, -1.9], 0.5, { alpha: a, col: '#ffd84a', wob: -0.1 }));
      break;
    }
    case 'lookout': {
      const t = q(f * 0.07, 2);
      out.push(waveFX('lw1' + t, t, [8.05, 2.0, 1.15], 0.5, '#8dffb0'));
      out.push(arcFX('la' + t, t, [8.3, 1.9, 1.0], 0.55, '#ffd86a'));
      out.push(arcFX('la2' + tq((t + 0.5) % 1, 2), tq((t + 0.5) % 1, 2), [9.0, 2.3, 0.6], 0.6, '#ffd86a', { alpha: 0.65 }));
      out.push(glintFX('lg' + q(f * 0.1, 1), q(f * 0.1, 2), [8.1, 1.4, 1.45], 0.38));
      dust('ld', ((f - 1133) / 30) % 1, [7.9, 0.2, 1.8], 0.5);
      break;
    }
    case 'rowlands': {
      const t = q(f * 0.07, 2);
      out.push(waveFX('rw1' + t, t, [399.1, 2.0, -1.3], 0.52, '#8dffb0'));
      out.push(arcFX('ra' + t, t, [399.1, 1.85, -1.6], 0.55, '#ffd86a'));
      const a = q(smooth(ramp(f, 1208, 1216)), 1);
      if (a > 0) out.push(labelFX('rlab1' + a, ['HALF A MILE'], [399.7, 2.2, -1.3], 0.36, { alpha: a, bg: '#ffe9a8' }));
      const b = q(smooth(ramp(f, 1238, 1248)), 1);
      if (b > 0) out.push(labelFX('rlab2' + b, ['ROBERT ROWLANDS', 'RADIO HAM'], [400.25, 1.1, -1.2], 0.32, { alpha: b, bg: '#bfe6ff' }));
      break;
    }
    case 'callyard': {
      const t = q((f * 0.14) % 1, 2);
      out.push(arcFX('car' + t, t, [398.0, 1.38, -1.7], 0.5, '#ffd86a'));
      out.push(arcFX('car2' + tq((t + 0.5) % 1, 2), tq((t + 0.5) % 1, 2), [398.0, 1.38, -1.7], 0.56, '#ffd86a', { alpha: 0.6 }));
      const a = q(smooth(ramp(f, 1294, 1302)), 1);
      if (a > 0) out.push(stampFX('cyst' + a, 'SCOTLAND YARD', [398.38, 1.92, -1.05], 0.34, { alpha: a, col: '#1e3a8a' }));
      const b = q(smooth(ramp(f, 1285, 1292)), 1);
      if (b > 0) out.push(labelFX('cylab' + b, ['RING RING'], [398.30, 2.28, -1.4], 0.28, { alpha: b, bg: '#ffe9a8' }));
      break;
    }
    case 'tapes': {
      const t = q((f - 1318) * 0.07, 2);
      out.push(tapeFX('tp' + t, t, [401.52, 1.36, -1.42], 0.24, { alpha: 0.94, order: 2.2 }));
      out.push(glintFX('tpg' + q(f * 0.12, 1), q(f * 0.12, 2), [401.52, 1.20, -1.48], 0.2, { order: 2.3 }));
      out.push(labelFX('tplab', ['REEL-TO-REEL'], [401.28, 1.92, -1.35], 0.26, { bg: '#ffd0c0', order: 2.4 }));
      break;
    }
    case 'caught': {
      dust('cd', ((f - 1368) / 26) % 1, [0.35, 0.2, -0.6], 0.7);
      for (let i = 0; i < 3; i++) dust('cd' + i, ((f - 1368) / 22 + i * 0.33) % 1, [-0.7 + i * 0.8, 0.2, -0.5], 0.5);
      const a = q(smooth(ramp(f, 1386, 1396)), 1);
      if (a > 0) out.push(stampFX('cst' + a, 'CAUGHT!', [0.4, 2.35, -1.1], 0.56, { alpha: a }));
      out.push(glintFX('cg' + q(f * 0.1, 1), q(f * 0.1, 2), [0.6, 1.35, 0.0], 0.42, { alpha: 0.8 }));
      break;
    }
    case 'stupid': {
      out.push(glintFX('sg' + q(f * 0.12, 1), q(f * 0.12, 2), [100.38, 1.28, -1.4], 0.4));
      dust('sd', ((f - 1405) / 26) % 1, [99.7, 0.25, -1.2], 0.5);
      const a = q(smooth(ramp(f, 1419, 1427)), 1);
      if (a > 0) out.push(labelFX('slab' + a, ['WHO SIGNS THAT?'], [99.7, 2.3, -1.35], 0.34, { alpha: a, bg: '#ffe9a8' }));
      break;
    }
    case 'lease': {
      out.push(docFX('doc' + (f >= 1462 ? 'S' : 'B'), f >= 1462, [100.22, 1.28, -0.95], 0.3, { order: 2.3 }));
      const g = tq((f * 0.1) % 1, 2);
      out.push(glintFX('lg' + g, g, [99.84, 1.02, -0.52], 0.42));
      if (f >= 1462) {
        const a = q(smooth(ramp(f, 1462, 1470)), 1);
        out.push(stampFX('lst1' + a, 'SIGNED', [99.84, 1.52, -0.52], 0.3, { alpha: a }));
      }
      if (f >= 1501) {
        const b = q(smooth(ramp(f, 1501, 1509)), 1);
        out.push(stampFX('lst2' + b, 'IN HIS OWN NAME', [99.84, 1.86, -0.5], 0.32, { alpha: b, col: '#b01e1e', wob: 0.14 }));
      }
      break;
    }
    case 'haul': {
      for (let i = 0; i < 7; i++) {
        const ph = (f - 1526) * 0.045 + i * 0.37;
        note('h', i, [199.8 + 2.4 * ((i * 0.23 + ph * 0.45) % 1), 1.25 + 0.75 * ((ph * 0.6 + i * 0.17) % 1), -0.7 + 0.5 * Math.sin(ph * 2 + i)], 0.28, 0.7 * Math.sin(ph * 4 + i), i % 2);
      }
      const a = q(smooth(ramp(f, 1540, 1550)), 1);
      if (a > 0) out.push(stampFX('hst' + a, '£1,000,000+', [200.45, 1.92, -1.35], 0.5, { alpha: a }));
      for (let i = 0; i < 3; i++) dust('hd' + i, ((f - 1526) / 24 + i * 0.33) % 1, [200.4 + (i - 1) * 0.5, 0.45 + 0.1 * i, -0.75], 0.3, '#ffe2a8', { order: 1.2 });
      out.push(glintFX('hg' + q(f * 0.1, 1), q(f * 0.1, 2), [200.9, 1.4, -0.5], 0.6));
      break;
    }
    case 'recover': {
      for (let i = 0; i < 5; i++) {
        const ph = (f - 1604) * 0.035 + i * 0.37;
        note('r', i, [-0.6 + 2.2 * ((i * 0.29 + ph * 0.4) % 1), 1.0 + 0.5 * Math.sin(ph * 3 + i), -0.4 + 0.4 * Math.sin(i * 2)], 0.27, 0.6 * Math.sin(ph * 4 + i), i % 2);
      }
      const a = q(smooth(ramp(f, 1622, 1632)), 1);
      if (a > 0) out.push(stampFX('rst' + a, '£231,000', [0.35, 2.15, -1.05], 0.56, { alpha: a, col: '#1e6a3a' }));
      const b = q(smooth(ramp(f, 1640, 1650)), 1);
      if (b > 0) out.push(labelFX('rlab' + b, ['RECOVERED'], [0.35, 1.48, -0.85], 0.34, { alpha: b, bg: '#bfe6a8' }));
      for (let i = 0; i < 3; i++) dust('rd' + i, ((f - 1604) / 26 + i * 0.33) % 1, [-0.4 + i * 0.7, 0.25, -0.3], 0.55);
      break;
    }
    case 'missing': {
      const r = q(0.55 * Math.sin(f * 0.07), 2), dy = q(0.18 * Math.sin(f * 0.09 + 1), 2), x = 200.4 + q(0.25 * Math.sin(f * 0.05), 2);
      note('miss', 0, [x, 1.62 + dy, -1.05], 0.32, r, 0);
      const a = q(smooth(ramp(f, 1718, 1728)), 1);
      if (a > 0) out.push(questionFX('mq' + a, [200.42, 2.62, -1.75], 0.72, { alpha: a }));
      const b = q(smooth(ramp(f, 1700, 1710)), 1);
      if (b > 0) out.push(labelFX('mlab' + b, ['THE REST', 'STILL MISSING'], [200.4, 1.12, -0.85], 0.42, { alpha: b }));
      break;
    }
  }
  return out;
};
