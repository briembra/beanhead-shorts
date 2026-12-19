// Our own flat 2D cartoon cast (riflemen, officer, townsfolk, kid, parent) + 2D effects, drawn on a canvas.
// Construction v2 (characters.md, our own cast): superellipse heads (pointed crown 1.75 / full jaw 2.3, chin taper,
// seeded side bulge + tilt), bean torsos, single-stroke limbs with ink-dot hands, a thick-thin plum outline weighted
// away from the light, soft painted crescents, deadpan lidded eyes, no blush, no catchlights.
// Design space 600 x 1000 units (soles at y = 975); the canvas transform scales it.
export const INK = "#241726";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
                                   
const SH_SKIN     = [0.96, 0.86, 0.84]; // measured shadow/lit ratio on skin heads
const SH_CLOTH     = [0.64, 0.66, 0.74]; // torsos: lit side -> far side ~0.65
const SH_FELT     = [0.62, 0.62, 0.7];

                                              
                      
                                                                                                                             
                                                                                                                                
                
  
                           

const rad = (d        ) => (d * Math.PI) / 180;
const clamp = (x        , a        , b        ) => Math.max(a, Math.min(b, x));
export const mul = (c        , m    ) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v        , k        ) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c        , k        ) => mul(c, [k, k, k]);
export const mix = (a        , b        , t        ) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s        ) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
/** deterministic per-character random in [0, 1) */
const rnd = (seed        , k        ) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rotPts = (pts      , a        , cx        , cy        )       =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const rotAbout = (q    , a        , c    )     => rotPts([q], a, c[0], c[1])[0];
const lerp2 = (a    , b    , t        )     => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** smooth curve from a through (near) k to b, as a polyline */
const curve = (a    , k    , b    , n = 10)       => {
  const c     = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out       = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

export const RIFLEMAN         = { jacket: "#357650", pants: "#3d4440", boots: INK, hat: "shako", belt: "#f1efe6", buttons: "#d9dde0", rifle: true };
export const OFFICER         = { ...RIFLEMAN, hat: "shako_tall", buttons: "#e8c45a", sash: "#c0353a", sword: true, moustache: "#4a3020", rifle: false, belt: null, build: "stout" };
export const KID         = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid" };
export const PARENT         = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a" };
export const SKINS = [SKIN, "#f5c9a0", "#ecd0b6", "#c99067"];

export const soldier = (v = 0, extra                  = {})         => {
  const o         = { ...RIFLEMAN, skin: SKINS[v % 4] };
  if (v % 4 === 1) o.moustache = "#4a3426";
  if (v % 4 === 3) o.moustache = "#2a201a";
  return { ...o, ...extra };
};

export const townsfolk = (v = 0)         => {
  const coats = ["#3f6fb5", "#8c3b4a", "#5d7a3a", "#b5653f", "#2f5f6a", "#7b5ac9"];
  const o         = { jacket: coats[v % 6], pants: "#3b3f52", boots: "#4a3426", skin: SKINS[v % 4] };
  return v % 2 ? { ...o, hat: "bonnet", dress: ["#d9a441", "#c25a7a", "#5a8fc2"][v % 3] } : { ...o, hat: "tophat" };
};

export class Pen {
  g                          ;
  ol = 12;
  /** [angle, cx, cy] rotation about (cx, cy), optional post-translation [.., dx, dy] */
  rot                  = null;
  constructor(g                          ) { this.g = g; }
  P(x        , y        )     {
    if (!this.rot) return [x, y];
    const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts      , close         ) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = this.P(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (close) g.closePath();
  }
  /** filled shape with an ink outline; fill=null draws the outline only */
  poly(pts      , fill               , ol         ) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx        , cy        , rx        , ry        , fill               , ol         , a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  /** thick round-capped limb with an ink rim (effects, rope) */
  line(pts      , fill        , w        , ink = true) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    if (ink) { this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * this.ol * 0.9; g.stroke(); }
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  stroke(pts      , w        , fill = INK) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  arc(cx        , cy        , rx        , ry        , a0        , a1        , w        , fill = INK) {
    const pts       = [];
    for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    this.stroke(pts, w, fill);
  }
  dot(cx        , cy        , r        , fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fillStyle = fill; this.g.fill();
  }
  /** draw with a closed shape as clip */
  clip(pts      , fn            ) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  /** flat fill + soft crescent on the side away from the light (light = canvas angle the light comes FROM).
   *  Radial ramp centred `shift` R toward the light: flat out to ~0.6 R on the far side, full shadow by ~0.8 R. */
  shadedFill(pts      , base        , shadow        , light        , R        , shift = 0.45, r0 = 1.05, r1 = 1.25) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base); gr.addColorStop(r0 / r1, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** broad gradient across a shape along the light: lit edge = base, far edge = shadow (torsos, coats) */
  gradFill(pts      , base        , shadow        , light        , flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base); gr.addColorStop(flat, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** thick-thin ink ring: w(θ) = w0 (1 + k cos(θ − thick)), θ from the contour centroid (canvas angles) */
  inkRing(pts      , w0        , thick        , k = 0.45, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out       = [], inn       = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0]; // outward normal for clockwise-on-screen contours
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r      ) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
  }
  /** flat strap with a thin ink rim (cross belts, sash, rifle, handles) */
  band(pts      , fill        , w        , rim        , cap                = "butt") {
    const g = this.g; g.lineCap = cap; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * rim; g.stroke();
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    g.lineCap = "round";
  }
}

const ellPts = (cx        , cy        , rx        , ry        , a0 = 0, a1 = 360, rot = 0, n = 48)       => {
  const r = rad(rot), pts       = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};

const rrect = (x0        , y0        , x1        , y1        , r        , n = 8)       => {
  const pts       = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) pts.push([cx + r * Math.cos(rad(a + (90 * i) / n)), cy + r * Math.sin(rad(a + (90 * i) / n))]);
  return pts;
};

/** tapered stroke, thick end at a: brows, moustache halves */
const taper = (p     , a    , b    , wa        , wb        , col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

// ---------------- contours ----------------
                                                                                                                                             

/** superellipse "bean": separate crown / jaw exponents, egg taper (neg = narrower chin), one-side bulge, soft noise.
 *  Points run right -> down -> left -> up (clockwise on screen). */
export const blobPts = (cx        , cy        , B      , n = 72)       => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts       = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};

/** measured head: H/W 0.94, slightly pointed crown (1.75), fuller jaw (2.3), chin taper -0.12, 8 % bulge to the facing side */
export const headBlob = (seed        , a = 118, facing = 0)       => ({
  a, b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
  nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5), nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
  egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
  asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
  rot: rad(8 * (rnd(seed, 7) - 0.5)), noise: 0.008, seed,
});

/** thickest outline direction: away from the light, pulled toward the ground (64 deg measured for upper-left light) */
export const thickAngle = (light        ) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);

// ---------------- faces ----------------
                                                                                                                                
                                                 
                                                                                                               
                                                                                                                            
/** eyes [back, front], brows [inner, outer] offsets in u (+ = down), mouth kind */
const FACE                                                                             = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  stern: { eye: ["lid", "lid"], brow: [3, -2], mouth: "frown" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  whistle: { eye: ["dash", "dash"], brow: [-2, -4], mouth: "o" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  relief: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" },
  relief_open: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "grin" },
  dazed: { eye: ["spiral", "spiral"], brow: [-3, 2], mouth: "wave" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
  lick: { eye: ["dot", "dot"], brow: [0, -1], mouth: "lick" },
};
const halfLid = (k      )       => (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k);
const eyeKind = (k      , lid        )       =>
  lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b                              ) => (b === true ? 1 : Number(b) || 0);

const eye = (p     , kind      , x        , ey        , u        , side        , look        , skin        ) => {
  const lx = x + look * 3 * u, lw = 3.8 * u;
  switch (kind) {
    case "dot": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); break;
    case "small": p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0); break;
    case "lid": p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw); break;
    case "slit": p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "dash": p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    case "shock": case "shockHalf":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u); p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
      if (kind === "shockHalf") { p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360); p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.6 * u); }
      break;
    default: {
      const s       = [];
      for (let t = 1; t < 15; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]);
      p.stroke(s, 2.4 * u);
    }
  }
};

/** open "D" mouth with a white teeth band (+ tongue) */
const dmouth = (p     , mx        , y        , rx        , ry        , u        , tongue = false) => {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};

const mouth = (p     , kind        , mx        , my        , u        , k = 1) => {
  const mw = 4 * u;
  switch (kind) {
    case "dash": p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u * k, 8 * u, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u * k, 11 * u, u, true); break;
    case "o": p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u); break;
    case "wave": { const s       = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3)]); p.stroke(s, 3 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u);
      break;
    case "lick": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u); break;
  }
};

/** face v2 (front / 3-4). u = 1 % of the head path width W. Eyes 26u apart on the centre line, brows 20u up, mouth 20u
 *  down, everything slid toward the facing side. No blush, no catchlights. */
const faceFront = (p     , cx        , cy        , W        , expr      , facing        , look        , lid        , brim         ,
  skin        , moustache         , stout = false) => {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing;
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
    eye(p, kind, x, ey, u, side, look, skin);
    const [dI, dO] = F.brow, by = ey - (brim ? 17 : 20) * u;
    if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 5 * u, 2.5 * u);
  }
  const mx = cx + 8 * u * facing, my = cy + 20 * u;
  mouth(p, F.mouth, mx, my, u);
  if (moustache) for (const s of [-1, 1])
    taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * (stout ? 19 : 15) * u, cy + (stout ? 10.5 : 15) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous") p.ell(cx + 40 * u * (facing || 1), cy - 22 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

/** profile face (facing screen-right): one eye, brow, nose tick, mouth near the front edge; no skin bump nose, no ear */
const faceSide = (p     , hx        , hy        , W        , expr      , lid        , brim         , skin        , moustache         , stout = false) => {
  const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
  const kind = eyeKind(F.eye[1], lid);
  eye(p, kind, ex, ey, u, 1, 0.6, skin);
  const by = ey - (brim ? 17 : 20) * u, [dI, dO] = F.brow;
  if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
  else taper(p, [ex + 8 * u, by + dI * u], [ex - 7 * u, by - u + dO * u], 5 * u, 2.5 * u);
  p.stroke([[hx + 44 * u, hy + 4 * u], [hx + 47.5 * u, hy + 9 * u], [hx + 43 * u, hy + 10 * u]], 3 * u);
  mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
  if (moustache) taper(p, [hx + 41 * u, hy + 13.5 * u], [hx + 25 * u, hy + (stout ? 11.5 : 16) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous") p.ell(hx - 30 * u, hy - 24 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

// ---------------- hats ----------------
const BONNET = "#e9cf8f", BONNET_BRIM = "#d6b46a";
/** parts of a hat that sit behind the head (bonnet) */
const hatBehind = (p     , o        , H      , cx        , hc        , light        , thick        , ow        , side         ) => {
  if (o.hat !== "bonnet") return;
  const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, { ...H, a: H.a * 1.17, b: H.b * 1.13, asym: 0, egg: 0.04, seed: H.seed + 3 });
  p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
  p.inkRing(bb, ow * 0.85, thick);
};

const hatOn = (p     , o        , hp      , H      , cx        , hc        , light        , seed        , facing        , side         ) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
  const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5)); // tilt with the head, +-2 deg extra
  const R = (pts      ) => rotPts(pts, a, cx, hc);
  const sag = (yb        , wb        )       => {
    const base       = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; base.push([cx + wb * (2 * t - 1), yb + 3 * u * (1 - (2 * t - 1) ** 2)]); }
    return base;
  };
  if (o.hat === "shako" || o.hat === "shako_tall") {
    const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
    if (tall) p.clip(body, () => p.band(R([[cx - wt - 5 * u, yb - ht + 0.07 * HH], [cx + wt + 5 * u, yb - ht + 0.07 * HH]]), "#e8c45a", 0.06 * HH, 1.5 * u));
    p.poly(body, null, ow);
    const deg = (a * 180) / Math.PI;
    if (side) {
      p.poly(R([[cx + 36 * u, yb - 1 * u], [cx + 60 * u, yb + 8 * u], [cx + 34 * u, yb + 6 * u]]), "#16171b", 2.5 * u);
      const [tx, ty] = R([[cx + 24 * u, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
    } else {
      const [px, py] = R([[cx + 3 * u * facing, yb + 3 * u]])[0];
      p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, deg); // peak
      const [bx, by] = R([[cx, yb - 0.45 * ht]])[0];
      p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg); // badge plate
      p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
      const [tx, ty] = R([[cx, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u); // green tuft
    }
  } else if (o.hat === "cap" || o.hat === "hair") {
    const cut = crown + (o.hat === "cap" ? 0.3 : 0.42) * HH;
    const keep = (x        , y        ) => y < cut || (side && o.hat === "hair" && x < cx - 6 * u && y < hc + 0.42 * H.b);
    // start the arc at the first kept point after a dropped one, so the kept run is contiguous and the cut closes it
    const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
      .map(([x, y]) => [cx + (x - cx) * 1.03, hc + (y - hc) * 1.03]      );
    if (arc.length < 3) return;
    if (o.hat === "hair") { // scalloped lower edge
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
      for (let i = 1; i < 6; i++) arc.push([x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6 + (i % 2 ? 4 * u : 0)]);
    }
    const col = o.hat === "cap" ? o.cap  : o.hair ;
    p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
    p.poly(arc, null, ow);
    if (o.hat === "hair") {
      const s = side ? -1 : facing || 1;
      p.stroke([[cx + s * 10 * u, cut - 30 * u], [cx + s * 2 * u, cut - 12 * u]], 1.2 * u);
    }
    if (o.hat === "cap") {
      const deg = (a * 180) / Math.PI;
      if (side) p.poly(R([[cx + 40 * u, cut - 2 * u], [cx + 74 * u, cut + 4 * u], [cx + 40 * u, cut + 6 * u]]), shade(col, 0.8), ow);
      else {
        const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([[cx + s * 4 * u, cut + 1.5 * u]])[0];
        p.ell(px, py, 32 * u, 0.06 * HH, shade(col, 0.8), ow, 0, 180, deg);
      }
    }
  } else if (o.hat === "tophat") {
    const yb = crown + 0.22 * HH, ht = 0.8 * HH, wb = 0.31 * W, wt = 0.33 * W, col = "#2e2a36";
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[cx - wt - 4 * u, yb - 0.13 * HH], [cx + wt + 4 * u, yb - 0.13 * HH]]), shade(o.jacket, 0.9), 0.14 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.45 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "bonnet") {
    const [bx, by] = R([[cx + (side ? 6 * u : 0), crown + 0.16 * HH]])[0];
    p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
    p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
    const cy = hc + H.b * 0.98;
    p.stroke([[cx - 14 * u, cy - 4 * u], [cx, cy + 2 * u], [cx + 14 * u, cy - 4 * u]], 2 * u, BONNET_BRIM);
  }
};

// ---------------- bodies ----------------
                                
/** held prop; for the hammer the number is the strike 0 (raised) .. 1 (struck) */
                                                                    

const BUILD                                                                        = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 },
  kid: { a: 112, torso: 0.85, legs: 1.0, tw: 0.72 },
};

                         
                                                                                                                                            
                                                               
                                                                                      
                                                     
  

const footStroke = (p     , a    , b    , w        , col        ) => {
  if (col !== INK) p.stroke([a, b], w + 3, INK);
  p.stroke([a, b], w, col);
};

export const bodyFront = (p     , o        , opts           ) => {
  const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave,
    light = DEF_LIGHT, facing = 0, seed = 1 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  // body bob 5 % (march) / 3 % (stroll) of the height, lowest at contact (phase 0 and 0.5)
  const bob = mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase) : 0;
  const torsoBot = mode === "sit" ? sole - 0.2 * HH : sole - Bd.legs * HH + bob;
  const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u;
  const legCol = mix(o.pants, INK, 0.55), armCol = mix(o.jacket, INK, 0.5), footCol = o.boots;
  const legW = 5.8 * u, footW = 7.5 * u;
  // ---- legs + feet (not rotated) ----
  p.rot = null;
  if (mode === "sit") {
    for (const side of [-1, 1]) {
      const h     = [300 + side * 15 * u, hipY], k     = [300 + side * 36 * u, hipY + 0.2 * HH], f     = [300 + side * 44 * u, sole - 8 * u];
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, [f[0] - side * 2 * u, f[1]], [f[0] + side * 12 * u, f[1] - 5 * u], footW, footCol);
    }
  } else if (mode === "fall") {
    const legs                 = [
      [[300 - 15 * u, hipY], [300 - 46 * u, hipY + 0.5 * HH], [300 - 70 * u, hipY + 0.72 * HH]],
      [[300 + 15 * u, hipY], [300 + 50 * u, hipY + 0.45 * HH], [300 + 76 * u, hipY + 0.22 * HH]],
    ];
    legs.forEach(([h, k, f], i) => {
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, f, [f[0] + (i ? 14 : -14) * u, f[1] + (i ? -6 : 4) * u], footW, footCol);
    });
  } else if (o.dress) {
    for (const side of [-1, 1]) {
      const fx = 300 + side * 12 * u, fy = sole - 4 * u;
      p.stroke([[fx, sole - 0.4 * HH], [fx + side * u, fy]], legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 12 * u, fy + u], footW, footCol);
    }
  } else {
    const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]]         ) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
      const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;
      const k     = [(hx + fx) / 2 + side * (1.5 * u + up * 0.16), (hipY + fy) / 2 - up * 0.08];
      p.stroke(curve([hx, hipY], k, [fx, fy]), legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u], footW, footCol);
    }
  }
  // ---- upper body: rotates about the hips (tilt + a small weight-shift sway on every step) ----
  const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const dress = !!o.dress && mode !== "sit" && mode !== "fall";
  const T       = { a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: o.build === "stout" ? 0.17 : 0.12,
    asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side        )     => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const hang = (side        , fwd        )               => {
    const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
    const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
    return [S, [ex, S[1] + 0.48 * HH], [hx, chin + 1.04 * HH - Math.abs(fwd) * 9 * u]];
  };
  const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
  // rifle at the order: butt by the right hip, held by the hanging right hand, muzzle past the crown
  const R0     = [300 + 47 * u, torsoBot + 0.12 * HH], R1     = [300 + 64 * u, crown - 0.32 * HH];
  const rifle = !!o.rifle && (mode === "march" || mode === "stand" || mode === "stroll");
                                                   
  const arms        = [];
  if (mode === "sit") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.1 * T.a + 6 * u), sh(side)[1] + 0.4 * HH], [tcx + side * (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH]], front: false });
  else if (mode === "fall") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.15 * T.a + 12 * u), sh(side)[1] - 0.25 * HH], [tcx + side * (1.3 * T.a + 24 * u), sh(side)[1] - 0.68 * HH]], front: false });
  else {
    arms.push({ pts: prop === "shako" ? hang(-1, 0) : hang(-1, -sw), front: false });
    if (rifle) {
      const G = lerp2(R0, R1, 0.1);
      arms.push({ pts: [sh(1), [tcx + 1.12 * T.a + 5 * u, sh(1)[1] + 0.45 * HH], G], front: false });
    } else if (wave !== undefined) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.6 * HH]], front: false });
    } else if (prop === "icecream") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.05 * T.a + 4 * u, S[1] + 0.45 * HH], [tcx + 0.5 * T.a, S[1] + 0.4 * HH]], front: true });
    } else if (Array.isArray(prop)) {
      const S = sh(1), k = clamp(prop[1], 0, 1);
      const E = lerp2([tcx + 1.1 * T.a + 10 * u, S[1] - 0.15 * HH], [tcx + 1.2 * T.a + 10 * u, S[1] + 0.3 * HH], k);
      const Hd = lerp2([tcx + 1.15 * T.a + 14 * u, S[1] - 0.55 * HH], [tcx + 1.45 * T.a + 22 * u, S[1] + 0.35 * HH], k);
      arms.push({ pts: [S, E, Hd], front: true });
    } else arms.push({ pts: hang(1, sw), front: false });
  }
  const drawArm = (a     ) => { p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol); p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u); };
  // behind the body: rifle, sword, arms
  if (rifle) {
    p.band([R0, R1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(R0, R1, 0.6), R1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  if (o.sword && mode !== "sit") {
    const s0     = [tcx - 0.75 * T.a, torsoBot - 0.2 * HH];
    p.band([s0, [s0[0] - Math.sin(rad(25)) * 0.8 * HH, s0[1] + Math.cos(rad(25)) * 0.8 * HH]], "#c9ccd2", 3 * u, 1.2 * u, "round");
  }
  for (const a of arms) if (!a.front) drawArm(a);
  // torso / dress: shaded fill -> clothing clipped to it -> thick-thin ink ring
  if (dress) {
    const D       = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0.03 * facing, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, o.dress , mul(o.dress , SH_CLOTH), light);
    p.inkRing(dp, ow, thick);
    const Sw       = { a: 0.37 * W, b: 0.3 * HH, nTop: 2.2, nBot: 2.4, egg: 0.1, asym: 0, rot: 0, noise: 0.006, seed: seed + 8 };
    const sp = blobPts(300, chin + 0.12 * HH, Sw);
    p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.inkRing(sp, ow * 0.9, thick);
  } else {
    p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.clip(tp, () => {
      if (o.belt) {
        for (const s of [-1, 1]) p.band([[tcx - s * 0.75 * T.a, chin - 0.05 * HH], [tcx + s * 0.8 * T.a, torsoBot - 0.1 * HH]], o.belt , 5.5 * u, 1.8 * u);
        const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
        p.poly([[xc - 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc + 3.5 * u], [xc - 3.5 * u, yc + 3.5 * u]], "#d9dde0", 1.5 * u);
      }
      if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
      for (let i = 0; i < 4; i++) {
        const y = chin + 0.12 * HH + i * 0.2 * HH;
        if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
        p.dot(tcx + 2 * u * facing, y, 2.2 * u + 0.8 * u, INK); p.dot(tcx + 2 * u * facing, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
      }
    });
    if (o.sash) { const s = facing || 1; p.poly([[tcx + s * 0.55 * T.a, torsoBot - 0.3 * HH], [tcx + s * 0.75 * T.a, torsoBot + 0.05 * HH], [tcx + s * 0.45 * T.a, torsoBot + 0.02 * HH]], o.sash, 1.6 * u); }
    p.inkRing(tp, ow, thick);
  }
  // in front of the body: hands holding props
  for (const a of arms) if (a.front) {
    drawArm(a);
    const [hx, hy] = a.pts[2];
    if (prop === "icecream") {
      p.poly([[hx - 8 * u, hy - 12 * u], [hx + 8 * u, hy - 12 * u], [hx, hy + 7 * u]], "#e0a35a", 1.8 * u);
      p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop)) {
      const ang = rad(-70 + 105 * clamp(prop[1], 0, 1));
      const Rh = (pts      ) => rotPts(pts, ang, hx, hy);
      p.band(Rh([[hx, hy + 12 * u], [hx, hy - 44 * u]]), "#8a5a34", 5 * u, 1.5 * u, "round");
      p.poly(Rh([[hx - 12 * u, hy - 58 * u], [hx + 20 * u, hy - 58 * u], [hx + 20 * u, hy - 42 * u], [hx - 12 * u, hy - 42 * u]]), "#7d848c", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    }
  }
  if (prop === "shako") { // carried by the left hand
    const [hx, hy] = arms[0].pts[2];
    p.poly([[hx - 14 * u, hy + 3 * u], [hx + 14 * u, hy + 3 * u], [hx + 16 * u, hy + 30 * u], [hx - 16 * u, hy + 30 * u]], "#3a3d47", 2.2 * u);
    p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
    p.dot(hx, hy, 5.5 * u);
  }
  // ---- head: rotates with the body, plus its own tilt about the chin ----
  const Ah = A + headTilt, [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  hatBehind(p, o, H, 300, hc, light, thick, ow, false);
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
  faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout");
  p.rot = null;
};

                        
                                                                                                                                    
                                                                                                                         
                                                 
                                                                                                     
                          
  

/** two-bone leg, knee bending forward (+x) */
const ik = (hip    , ank    , l1        , l2        )     => {
  const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
  return [hip[0] + l1 * Math.cos(k), hip[1] + l1 * Math.sin(k)];
};

/** hip height of the seated kid in `swing` mode (design units); swingKid seats the torso bottom on the plank */
const SWING_HIP = 733;

/** side view facing screen-right; march footfalls land at phase 0 (near foot) and 0.5 (far foot), like the front view.
 *  The stance foot is planted: it slides back at exactly the walking speed while the hip rises and falls over it. */
export const bodySide = (p     , o        , opts          ) => {
  const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, pose = 0, stride = 1, light = DEF_LIGHT, seed = 1 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H       = { ...headBlob(seed, Bd.a, 1), asym: 0.12, rot: rad(3 + 3 * (rnd(seed, 7) - 0.5)) };
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
  const thick = thickAngle(light), ow = 5 * u;
  const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
  const nearCol = mix(o.pants, INK, 0.55), farCol = mix(o.pants, INK, 0.75), footCol = o.boots;
                                                        
  const legs         = [];
  let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
  if (mode === "march") {
    const S = 370 * stride, liftH = Math.max(22, 40 + 70 * (stomp - 1));
    const st = (ph        ) => {
      const c = (((phase + ph) % 1) + 1) % 1;
      if (c < 0.5) { const s = c / 0.5; return { x: S / 2 - S * s, h: 0, stance: true, s }; }
      const s = (c - 0.5) / 0.5; // swing: cycloid in world space, so the foot leaves and lands at zero ground speed
      return { x: -S / 2 + S * s - (S / Math.PI) * Math.sin(2 * Math.PI * s), h: liftH * Math.sin(Math.PI * s), stance: false, s };
    };
    const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
    const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s));
    hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
    for (const [L, near] of [[fL, false], [nL, true]]         )
      legs.push({ ank: [300 + L.x, ankY - L.h], pitch: L.stance ? 0 : rad(35 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)), near });
    lean = 4 + 3 * Math.cos(2 * two * phase); // 7 deg at contact, 1 deg at passing
    nearFwd = nL.x / (S / 2);
  } else if (mode === "push") {
    hipY = ankY - 0.87 * legLen;
    legs.push({ ank: [300 - 0.5 * legLen, ankY], pitch: rad(-8), near: false }, { ank: [300 + 0.32 * legLen, ankY], pitch: 0, near: true });
    lean = 14 * pose;
  } else if (mode === "swing") {
    hipY = SWING_HIP;
    const a = rad(60 * pose);
    for (const [dx, near] of [[-6, false], [0, true]]         ) {
      const knee     = [300 + l1 * 0.98 + dx * u, hipY + 6 * u];
      legs.push({ ank: [knee[0] + l2 * Math.sin(a), knee[1] + l2 * Math.cos(a)], pitch: -a * 0.5, near });
    }
  } else {
    legs.push({ ank: [300 - 4 * u, ankY], pitch: 0, near: false }, { ank: [300 + 4 * u, ankY], pitch: 0, near: true });
  }
  const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hip     = [300, hipY];
  p.rot = null;
  for (const L of legs) {
    const knee = mode === "swing" ? ([300 + l1 * 0.98 + (L.near ? 0 : -6 * u), hipY + 6 * u]      ) : ik(hip, L.ank, l1, l2);
    const hp0     = [300 + (L.near ? 0 : -5 * u), hipY];
    p.stroke([hp0, knee, L.ank], 5.8 * u, L.near ? nearCol : farCol);
    const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
    footStroke(p, [L.ank[0] - 3 * u * c, L.ank[1] - 3 * u * s], [L.ank[0] + 13 * u * c, L.ank[1] + 13 * u * s + 0.5 * u],
      7.5 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
  }
  // ---- upper body leans about the hip ----
  p.rot = lean ? [rad(lean), 300, hipY] : null;
  const T       = { a: (o.build === "stout" ? 0.36 : 0.31) * W, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.5, egg: 0.1, asym: 0.06,
    rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const armCol = mix(o.jacket, INK, 0.5), farArm = mix(o.jacket, INK, 0.68);
  const S     = [tcx + 0.05 * T.a, chin + 0.14 * HH], aLen = 0.95 * HH;
  const swingArm = (ang        )               => {
    const e     = [S[0] + Math.sin(ang) * aLen * 0.5, S[1] + Math.cos(ang) * aLen * 0.5], a2 = ang + rad(16) * Math.sign(ang || 1);
    return [S, e, [e[0] + Math.sin(a2) * aLen * 0.5, e[1] + Math.cos(a2) * aLen * 0.5]];
  };
  const rifle = !!o.rifle && (mode === "march" || mode === "stand");
  const B0     = [tcx + 0.72 * T.a, chin + 0.58 * HH], B1     = [tcx - 0.95 * T.a - 22 * u, crown - 0.4 * HH];
  let near              , far                     ;
  if (mode === "swing") { near = [S, [S[0] + 12 * u, S[1] - 0.16 * HH], [300 + 6 * u, chin - 0.3 * HH]]; far = [S, [S[0] + 8 * u, S[1] - 0.18 * HH], [300 + 2 * u, chin - 0.36 * HH]]; }
  else if (mode === "push") {
    const reach = 0.55 * HH + 0.45 * HH * pose;
    let hN     = [S[0] + reach, S[1] + 0.06 * HH];
    if (opts.hand) {
      // target is in final canvas units; the arm is drawn inside the lean rotation, so undo it
      const th = -rad(lean), dx = opts.hand[0] - 300, dy = opts.hand[1] - hipY;
      const tg     = [300 + dx * Math.cos(th) - dy * Math.sin(th), hipY + dx * Math.sin(th) + dy * Math.cos(th)];
      hN = [hN[0] + (tg[0] - hN[0]) * pose, hN[1] + (tg[1] - hN[1]) * pose];
    }
    near = [S, [(S[0] + hN[0]) / 2, (S[1] + hN[1]) / 2 + 0.06 * HH], hN];
    far = [S, [(S[0] + hN[0]) / 2 - 4 * u, (S[1] + hN[1]) / 2 - 0.02 * HH], [hN[0] - 6 * u, hN[1] - 0.08 * HH]];
  } else if (rifle) { near = [S, [S[0] - 4 * u, S[1] + 0.42 * HH], B0]; far = mode === "march" ? swingArm(rad(30) * nearFwd) : swingArm(0); }
  else { near = swingArm(rad(-30) * nearFwd); far = mode === "march" ? swingArm(rad(30) * nearFwd) : null; }
  if (far) { p.stroke(curve(far[0], far[1], far[2]), 5.2 * u, farArm); p.dot(far[2][0], far[2][1], 5.5 * u); }
  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (o.belt) p.band([[tcx - 0.65 * T.a, chin - 0.05 * HH], [tcx + 0.75 * T.a, torsoBot - 0.1 * HH]], o.belt , 5.5 * u, 1.8 * u);
    if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
    if (!o.dress) for (let i = 0; i < 3; i++) { const y = chin + 0.16 * HH + i * 0.24 * HH; p.dot(tcx + 0.8 * T.a, y, 3 * u, INK); p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7)); }
  });
  p.inkRing(tp, ow, thick);
  if (rifle) {
    p.band([B0, B1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(B0, B1, 0.6), B1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  p.stroke(curve(near[0], near[1], near[2]), 5.2 * u, armCol); p.dot(near[2][0], near[2][1], 5.5 * u);
  // ---- head ----
  const hx = 300 + 4 * u;
  hatBehind(p, o, H, hx, hc, light, thick, ow, true);
  const hp = blobPts(hx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
  faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout");
  p.rot = null;
};

/** rope + seat + seated kid on a 700 x 2300 canvas; the pivot is design (350, 20); kid drawn at 0.92 scale */
export const swingKid = (p     , o        , kick        , expr      , light = DEF_LIGHT, blink         = 0) => {
  const rope = 1830, k = 1.1, HH = 2 * headBlob(5, BUILD[o.build ?? "adult"].a, 1).b;
  // two ropes from the pivot to the ends of a wide plank, the kid framed between them: a single rope behind the kid
  // ended at the cap and read as a hanging. Far rope behind the kid, near rope drawn over (clear of the face).
  const seat = rope + 18, x0 = 150, x1 = 550;
  p.line([[350, 20], [x0 + 16, seat + 4]], "#a07a4c", 10);
  p.poly(rrect(x0, seat, x1, seat + 36, 10), "#b5653f", 9);
  const g = p.g;
  g.save();
  g.translate(350 - 300 * k, rope + 18 - (SWING_HIP + 0.12 * HH) * k);
  g.scale(k, k);
  bodySide(new Pen(g), o, { expr, mode: "swing", pose: kick, light, seed: 5, blink });
  g.restore();
  p.line([[350, 20], [x1 - 16, seat + 4]], "#a07a4c", 10);
};

// ---------------- effects ----------------
export const fxNote = (p     , kind        , col = "#1f2a44") => {
  p.ell(70, 200, 46, 34, col, 8, 0, 360, -20);
  p.stroke([[110, 190], [110, 40]], 14);
  if (kind === 0) p.poly([[110, 40], [170, 70], [170, 110], [110, 82]], col, 8);
  else {
    p.ell(150, 170, 40, 30, col, 8, 0, 360, -20);
    p.stroke([[186, 160], [186, 20]], 14);
    p.poly([[110, 40], [186, 20], [186, 50], [110, 70]], col, 8);
  }
};

/** spark / impact star on a 500 x 500 canvas; t in 0..1 */
export const fxBurst = (p     , t        , col = "#fff3b0", rays = 10, r0 = 40, r1 = 230) => {
  const c = 250, e = 1 - (1 - t) ** 3;
  for (let i = 0; i < rays; i++) {
    const a = rad((i * 360) / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
    p.poly([[c + r0 * 0.5 * Math.cos(a + 0.18), c + r0 * 0.5 * Math.sin(a + 0.18)], [c + ra * Math.cos(a), c + ra * Math.sin(a)],
      [c + r0 * 0.5 * Math.cos(a - 0.18), c + r0 * 0.5 * Math.sin(a - 0.18)]], col, Math.max(3, 8 * (1 - t)));
  }
  if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};

/** water splash crown on an 800 x 800 canvas; t in 0..1 */
export const fxSplash = (p     , t        ) => {
  const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
  const blue = "#bfe8ff", deep = "#6cc0f0";
  if (rise > 0.02) {
    const pts       = [];
    for (let i = 0; i < 19; i++) {
      const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
      pts.push([c - 330 + (660 * i) / 18, size - 120 - h]);
    }
    p.poly([...pts, [c + 330, size - 90], [c - 330, size - 90]], blue, 10);
    p.ell(c, size - 100, 360, 46, deep, 10);
  }
  for (let i = 0; i < 8; i++) {
    const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
    if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
  }
};

/** dust puff on a 300 x 300 canvas; t in 0..1 */
export const fxPuff = (p     , t        ) => {
  for (let i = 0; i < 5; i++) {
    const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
    p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${(1 - t).toFixed(3)})`, 0);
  }
};

/** circling stars on a 420 x 210 canvas */
export const fxStars = (p     , t        ) => {
  for (let i = 0; i < 4; i++) {
    const a = t * Math.PI * 2 + (i * Math.PI) / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts       = [];
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90); pts.push([x + r * Math.cos(b), y + r * Math.sin(b)]); }
    p.poly(pts, "#ffd84a", 6);
  }
};

/** three jittering strain ticks on a 300 x 300 canvas */
export const fxCreak = (p     , t        ) => {
  const j = 6 * Math.sin(t * 40);
  for (const a of [-30, 0, 30]) {
    const b = rad(a - 90);
    p.stroke([[150 + 70 * Math.cos(b) + j, 230 + 70 * Math.sin(b)], [150 + 100 * Math.cos(b) + 10 + j, 230 + 100 * Math.sin(b)],
      [150 + 130 * Math.cos(b) + j, 230 + 130 * Math.sin(b)]], 10);
  }
};

/** flat water ring (drawn top-down) on a 600 x 600 canvas; t in 0..1 */
export const fxRing = (p     , t        ) => {
  // thin light water rings (white crest, pale blue trailing rings), thinning as they spread
  const g = p.g;
  for (let k = 0; k < 3; k++) {
    const u = t - k * 0.22;
    if (u <= 0 || u >= 1) continue;
    g.beginPath(); g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
    g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa"; g.lineWidth = 9 * (1 - u) + 3; g.stroke();
  }
};

/** text-free sign on a 700 x 520 canvas: "no marching in step on the bridge". A bridge (deck + arch + piers), four
 *  identical pairs of marching legs in the same stride (in step), a bold red X over all of it. */
export const fxSign = (p     ) => {
  const g = p.g, RED = "#d42f2f";
  p.poly(rrect(14, 14, 686, 506, 40), "#f6ecd2", 0);
  p.poly(rrect(14, 14, 686, 506, 40), null, 14);
  // bridge: deck, stone arch underneath, two piers
  p.poly(rrect(70, 352, 630, 384, 8), "#8a5a3a", 9);
  g.beginPath(); g.moveTo(112, 470); g.quadraticCurveTo(350, 300, 588, 470);
  g.strokeStyle = INK; g.lineWidth = 16; g.lineCap = "round"; g.stroke();
  for (const x of [88, 612]) p.poly(rrect(x - 16, 384, x + 16, 470, 4), "#8a5a3a", 9);
  // four identical soldiers' legs mid-stride: same leg forward on every one = in step
  for (const x of [150, 278, 406, 534]) {
    p.poly(rrect(x - 30, 150, x + 30, 214, 14), "#357650", 9);                  // coat hem
    p.stroke([[x - 8, 210], [x + 34, 262], [x + 46, 338]], 15, INK);           // front leg
    p.stroke([[x + 6, 210], [x - 12, 274], [x - 36, 336]], 15, INK);           // back leg
    p.poly(rrect(x + 30, 330, x + 74, 350, 9), INK, 0);                          // boots point forward
    p.poly(rrect(x - 52, 328, x - 8, 348, 9), INK, 0);
  }
  // big red X
  for (const [a, b] of [[[96, 70], [604, 452]], [[604, 70], [96, 452]]]                                          ) {
    p.stroke([a, b], 58, "#ffffff");
    p.stroke([a, b], 42, RED);
  }
};

/** soft cartoon cloud on a 600 x 300 canvas */
export const fxCloud = (p     , seed        ) => {
  const blobs                             = [[150, 190, 80], [250, 150, 105], [360, 160, 95], [450, 195, 70], [300, 210, 90]];
  for (const [x, y, r] of blobs) p.ell(x + ((seed * 37) % 20) - 10, y, r, r * 0.8, "#ffffff", 0);
  p.ell(300, 235, 230, 40, "#ffffff", 0);
};

/** cast shadow on a 128 x 256 canvas: dark soft contact pool at the feet (y 205) and a softer tail that runs up the
 *  canvas = away from the sun, fading with distance; multiply colour (sRGB-encoded linear ratio), white = no change */
export const fxShadow = (p     , col        ) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 256);
  g.save(); g.filter = "blur(9px)";
  const lg = g.createLinearGradient(0, 205, 0, 22);
  lg.addColorStop(0, mix(col, WHITE, 0.08)); lg.addColorStop(0.55, mix(col, WHITE, 0.3)); lg.addColorStop(1, mix(col, WHITE, 0.85));
  g.fillStyle = lg;
  g.beginPath(); g.moveTo(40, 205); g.bezierCurveTo(36, 120, 46, 50, 64, 30); g.bezierCurveTo(82, 50, 92, 120, 88, 205); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2); g.fill();
  g.restore();
};

/** tight contact shadow right under the feet on a 128 x 128 canvas: dark core, short fall-off (multiply colour) */
export const fxContact = (p     , col        ) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.32, 0.02], [0.5, 0.22], [0.66, 0.58], [0.82, 0.88], [1, 1]]         ) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

/** floating wooden plank, side-on, on a 320 x 110 canvas */
export const fxPlank = (p     ) => {
  p.poly(rrect(14, 30, 306, 78, 10), "#a8744a", 9);
  p.line([[40, 46], [150, 44], [270, 50]], "#7d5234", 4);
  p.line([[60, 62], [200, 64], [284, 60]], "#7d5234", 4);
  p.dot(36, 54, 5, INK); p.dot(284, 54, 5, INK);
};

/** floating marching drum (no text) on a 260 x 240 canvas: white shell, red hoops, ink zig-zag cord */
export const fxDrum = (p     ) => {
  p.poly(rrect(40, 70, 220, 190, 16), "#f1ece0", 9);
  p.poly(rrect(32, 58, 228, 86, 12), "#c9373a", 8);
  p.poly(rrect(32, 176, 228, 204, 12), "#c9373a", 8);
  p.line([[52, 88], [82, 172], [112, 88], [142, 172], [172, 88], [202, 172]], INK, 6);
  p.ell(130, 58, 98, 18, "#f7f3ea", 8);
};

/** soft ground contact blob on a 128 x 128 canvas, multiply colour (sRGB-encoded linear ratio) in the centre */
export const fxBlob = (p     , col        ) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  // soft contact shadow: flat core, then a long smooth (roughly gaussian) fall-off to white = no change
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.5, 0.04], [0.64, 0.18], [0.76, 0.42], [0.87, 0.72], [0.95, 0.92], [1, 1]]         ) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};
FACE.snore = { eye: ["dash", "dash"], brow: [0, -1], mouth: "o" };
FACE.stubborn = { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.squint = { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };

// ---------------- Roman-era cast (our own designs), built on the Pen / blob / face helpers above ----------------
const STEEL = "#aeb6bf", BRASS = "#d9a845", LEATHER = "#7a4a2a";
export const OUTFITS = {
  legion: { tunic: "#b8322f", cape: "#8f2228", skin: SKIN, helmet: true, armor: true, spear: true, shield: true },
  old: { tunic: "#9c4a3c", cape: "#6e3330", skin: "#f3d6bb", helmet: "old", armor: true, spear: true, shield: false, beard: "#f4f1ea", brows: "#f4f1ea" },
  toga: { tunic: "#f1ead8", skin: "#f5c9a0", toga: "#6b3c8f", hair: "#3b2a20", stout: true },
  civA: { tunic: "#4f7fb8", skin: "#f5c9a0", hair: "#5a3b2a" },
  civB: { tunic: "#d9a441", skin: SKIN, hair: "#2b211c", dress: "#c25a7a" },
  civC: { tunic: "#5d8a3a", skin: "#c99067", hair: "#1e1714", stout: true },
  workA: { tunic: "#8a5d3b", skin: "#f5c9a0", cap: "#c2733a", apron: "#d8c9a6" },
  workB: { tunic: "#3f6a6f", skin: "#ecd0b6", cap: "#5b4a8a", moustache: "#4a3020" },
};

/** galea: iron bowl, brass brow band, cheek guards, transverse red crest */
const galea = (p, H, cx, hc, light, thick, ow, old, u) => {
  const crest = old ? "#8d4b3f" : "#d2372f", bowl = old ? "#8f8a7e" : STEEL;
  // crest (behind the bowl top)
  const cy0 = hc - H.b * 0.98;
  const cr = ellPts(cx, cy0, 0.66 * 2 * H.a, 0.42 * 2 * H.b, 180, 360, 0, 40);
  cr.push([cx + 0.66 * 2 * H.a * 0.98, cy0 + 4 * u], [cx - 0.66 * 2 * H.a * 0.98, cy0 + 4 * u]);
  const crP = [...ellPts(cx, cy0 + 2 * u, 0.62 * 2 * H.a, 0.36 * 2 * H.b, 180, 360, 0, 40)];
  p.shadedFill(crP, crest, mul(crest, [0.7, 0.62, 0.7]), light, 0.62 * 2 * H.a, 0.3);
  p.clip(crP, () => { for (let i = -9; i <= 9; i++) p.stroke([[cx + i * 7.4 * u, cy0], [cx + i * 9.4 * u, cy0 - 0.62 * H.b * Math.cos(i / 11)]], 1.4 * u, mul(crest, [0.62, 0.55, 0.62])); });
  if (old) p.clip(crP, () => { for (let i = 0; i < 6; i++) p.ell(cx + (i - 3) * 22 * u, cy0 - 18 * u - (i % 2) * 10 * u, 9 * u, 5 * u, "#6f6a5e", 0); });
  p.inkRing(crP, ow * 0.85, thick);
  p.poly(rrect(cx - 10 * u, cy0 - 6 * u, cx + 10 * u, cy0 + 6 * u, 3 * u), BRASS, 2 * u);
  // bowl: upper head cap
  const bandY = hc - H.b * 0.42;
  const bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  p.shadedFill(bp, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => {
    p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 4 * u, "#ffffff55");
    if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (3 + (i % 3) * 2) * u, (2 + (i % 2)) * u, "#8a4b22", 0);
  });
  p.inkRing(bp, ow * 0.9, thick);
  p.band([[cx - H.a * 1.04, bandY], [cx + H.a * 1.04, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
  for (const s of [-1, 1]) p.dot(cx + s * 0.55 * H.a, bandY, 2.2 * u, "#fff3c4");
};
const cheeks = (p, H, cx, hc, light, ow, old, u) => {
  const bowl = old ? "#8f8a7e" : STEEL;
  for (const s of [-1, 1]) {
    const x0 = cx + s * 0.78 * H.a, x1 = cx + s * 1.07 * H.a, y0 = hc - H.b * 0.42, y1 = hc + H.b * 0.48;
    const pts = [[x0, y0], [x1, y0], [x1 - s * 0.04 * H.a, y1 - 0.1 * H.b], [x0 + s * 0.06 * H.a, y1], [x0 - s * 0.05 * H.a, (y0 + y1) / 2]];
    p.shadedFill(pts, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, 0.2 * H.a, 0.3);
    p.poly(pts, null, ow * 0.8);
    p.dot((x0 + x1) / 2, (y0 + y1) / 2 - 0.05 * H.b, 2.2 * u, BRASS);
  }
};
const cobweb = (p, cx, cy, r, u) => {
  const g = p.g; g.save(); g.globalAlpha = 0.8;
  for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); p.stroke([[cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]], 1.1 * u, "#f2f2f2"); }
  for (let k = 1; k <= 4; k++) { const rr = r * k / 4.3, pts = []; for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } p.stroke(pts, 1 * u, "#f2f2f2"); }
  g.restore();
};

/** front-facing Roman-era character. opts: expr, blink, look, facing, seed, L/R arm poses, tilt, headTilt, bob, nohelmet, light */
export const romanFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? OUTFITS[key] : key;
  const { expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3, L = "hang", R = O.spear ? "spear" : "hang", tilt = 0, headTilt = 0,
    bob = 0, nohelmet = false, light = rad(-120), web = false, step = 0 } = opts;
  const lid = lidOf(blink), skin = O.skin ?? SKIN;
  const H = headBlob(seed, 118, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.stout ? 1.12 : 1.08, legsL = 1.38, sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const legCol = mix(O.tunic, INK, 0.62), armCol = mix(O.tunic, INK, 0.5);
  const helmet = !!O.helmet && !nohelmet, old = O.helmet === "old";
  p.rot = null;
  // ---- cape behind everything ----
  if (O.cape) {
    const cp = [[cx - 0.48 * W, chin + 0.08 * HH], [cx + 0.48 * W, chin + 0.08 * HH], [cx + 0.62 * W, sole - 0.55 * HH], [cx + 0.2 * W, sole - 0.45 * HH], [cx - 0.2 * W, sole - 0.5 * HH], [cx - 0.62 * W, sole - 0.55 * HH]];
    p.gradFill(cp, O.cape, mul(O.cape, [0.6, 0.6, 0.7]), light); p.inkRing(cp, ow * 0.8, thick);
  }
  // ---- legs ----
  const dress = !!O.dress;
  for (const side of [-1, 1]) {
    const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 30 * (step ? 1 : 0);
    const hx = cx + side * 16 * u, fx = cx + side * 22 * u, fy = sole - 4 * u - up;
    p.stroke(curve([hx, hipY], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2], [fx, fy]), 5.8 * u, legCol);
    const sandal = O.helmet ? LEATHER : "#5a3b2a";
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u + 3, INK);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u, sandal);
    if (O.helmet) for (let k = 1; k <= 3; k++) p.stroke([[fx - 4 * u, fy - k * 0.07 * HH], [fx + 4 * u, fy - k * 0.07 * HH - 2 * u]], 2 * u, LEATHER);
  }
  // ---- upper body ----
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = { a: (0.4 * W) / 1.06 * (O.stout ? 1.12 : 1), b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.17 : 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const S = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.1 + k * u);
    switch (pose) {
      case "spear": return { pts: [s, [X(6), s[1] + 0.42 * HH], [X(10), s[1] + 0.2 * HH]], front: false };
      case "point": return { pts: [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.1 * HH]], front: false, finger: true };
      case "up": return { pts: [s, [X(14), s[1] - 0.3 * HH], [X(22), s[1] - 0.75 * HH]], front: false };
      case "wave": return { pts: [s, [X(16), s[1] - 0.2 * HH], [X(30 + 10 * Math.sin(opts.wv || 0)), s[1] - 0.62 * HH]], front: false };
      case "hip": return { pts: [s, [X(22), s[1] + 0.3 * HH], [tcx + side * T.a * 0.95, torsoBot - 0.3 * HH]], front: false };
      case "belly": return { pts: [s, [X(8), s[1] + 0.45 * HH], [tcx + side * 0.25 * T.a, torsoBot - 0.35 * HH]], front: true };
      case "temple": return { pts: [s, [X(26), s[1] + 0.05 * HH], [cx + side * (H.a + 16 * u), hc - 0.1 * HH]], front: false, swirl: true };
      case "lift": return { pts: [s, [X(20), s[1] - 0.25 * HH], [X(4), s[1] - 0.82 * HH]], front: false };
      case "shield": return { pts: [s, [X(4), s[1] + 0.4 * HH], [tcx + side * 0.6 * T.a, torsoBot - 0.1 * HH]], front: true };
      case "cross": return { pts: [s, [X(2), s[1] + 0.38 * HH], [tcx - side * 0.45 * T.a, s[1] + 0.32 * HH]], front: true };
      case "reach": { const lf = (opts.lift || 0) * 0.62 * HH; return { pts: [s, [X(42), s[1] - 0.12 * HH - lf * 0.6], [X(82), s[1] - 0.5 * HH - lf]], front: false }; }
      case "cheek": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]], front: false };
      case "thumb": return { pts: [s, [X(20), s[1] + 0.12 * HH], [X(44), s[1] - 0.12 * HH]], front: false, thumb: true };
      default: return { pts: [s, [X(4), s[1] + 0.48 * HH], [X(3), chin + 1.04 * HH]], front: false };
    }
  };
  const arms = [arm(-1, L), arm(1, R)];
  const drawArm = (a) => {
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol);
    const [hx, hy] = a.pts[2];
    p.dot(hx, hy, 5.5 * u);
    if (a.finger) { const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy); p.stroke([[hx, hy], [hx + dx / l * 14 * u, hy + dy / l * 14 * u]], 2.6 * u); }
    if (a.thumb) p.stroke([[hx, hy], [hx + Math.sign(hx - cx) * 6 * u, hy - 12 * u]], 2.6 * u);
  };
  // spear behind
  if (O.spear && R === "spear") {
    const [hx, hy] = arms[1].pts[2], s0 = [hx + 2 * u, sole - 2 * u], s1 = [hx - 3 * u, 70];
    p.band([s0, s1], old ? "#6d5236" : "#8a5a34", 4.2 * u, 1.4 * u, "round");
    const tip = [[s1[0] - 7 * u, s1[1] + 6 * u], [s1[0], s1[1] - 34 * u], [s1[0] + 7 * u, s1[1] + 6 * u], [s1[0], s1[1] + 14 * u]];
    p.poly(tip, old ? "#8b7c6a" : "#c9cfd6", 2 * u);
    if (web) cobweb(p, s1[0] - 2 * u, s1[1] + 60 * u, 70 * u, u);
  }
  for (const a of arms) if (!a.front) drawArm(a);
  // torso
  if (dress) {
    const D = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(cx, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, O.dress, mul(O.dress, SH_CLOTH), light); p.inkRing(dp, ow, thick);
  }
  // skirt / pteruges below the torso
  if (!dress) {
    const sk = [[tcx - 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 1.0 * T.a, torsoBot + 0.3 * HH], [tcx - 1.0 * T.a, torsoBot + 0.3 * HH]];
    p.gradFill(sk, O.tunic, mul(O.tunic, SH_CLOTH), light); p.poly(sk, null, ow * 0.8);
    if (O.armor) for (let i = -3; i <= 3; i++) { const x = tcx + i * 0.27 * T.a, st = [[x - 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot + 0.22 * HH], [x - 9 * u, torsoBot + 0.22 * HH]]; p.poly(st, old ? "#5e4632" : LEATHER, 1.6 * u); }
  }
  p.gradFill(tp, O.tunic, mul(O.tunic, SH_CLOTH), light);
  p.clip(tp, () => {
    if (O.armor) {
      const top = chin - 0.1 * HH, bot = torsoBot - 0.25 * HH, n = 5;
      for (let i = 0; i < n; i++) {
        const y0 = top + (bot - top) * i / n, y1 = top + (bot - top) * (i + 1) / n;
        const c = old ? (i % 2 ? "#8d8679" : "#9a9384") : (i % 2 ? "#a7b0ba" : "#bcc4cc");
        p.poly([[tcx - 1.5 * T.a, y0], [tcx + 1.5 * T.a, y0 + 3 * u], [tcx + 1.5 * T.a, y1 + 3 * u], [tcx - 1.5 * T.a, y1]], c, 1.8 * u);
      }
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.2 * HH], [tcx + 1.4 * T.a, torsoBot - 0.2 * HH]], LEATHER, 0.08 * HH, 1.5 * u);
      for (let i = -2; i <= 2; i++) p.dot(tcx + i * 0.3 * T.a, torsoBot - 0.2 * HH, 2.4 * u, BRASS);
      if (old) for (let i = 0; i < 5; i++) p.ell(tcx + Math.sin(i * 1.7) * 0.7 * T.a, top + (bot - top) * ((i * 0.31) % 1), 6 * u, 3 * u, "#8a4b22", 0);
    } else {
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.24 * HH], [tcx + 1.4 * T.a, torsoBot - 0.24 * HH]], O.apron ? "#5a3b2a" : "#e2c27a", 0.05 * HH, 1.2 * u);
      if (O.toga) p.band([[tcx - 1.0 * T.a, chin - 0.1 * HH], [tcx + 1.1 * T.a, torsoBot - 0.1 * HH]], O.toga, 0.16 * HH, 1.6 * u);
      if (O.apron) p.poly([[tcx - 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.6 * T.a, torsoBot + 0.2 * HH], [tcx - 0.6 * T.a, torsoBot + 0.2 * HH]], O.apron, 1.6 * u);
      p.stroke([[tcx - 0.2 * T.a, chin + 0.02 * HH], [tcx, chin + 0.16 * HH], [tcx + 0.2 * T.a, chin + 0.02 * HH]], 2 * u);
    }
  });
  p.inkRing(tp, ow, thick);
  if (O.armor) for (const s of [-1, 1]) { // shoulder plates
    const sp = ellPts(tcx + s * 0.72 * T.a, chin + 0.1 * HH, 0.42 * T.a, 0.13 * HH, 180, 360, s * 8, 20);
    p.poly(sp, old ? "#9a9384" : "#c5ccd3", 1.8 * u);
  }
  if (O.moss) {/* reserved */}
  for (const a of arms) if (a.front) drawArm(a);
  // shield in front, held by the left hand
  if (O.shield && L === "shield") {
    const sx = tcx - 0.55 * T.a, sy = torsoBot + 0.05 * HH, sw = 0.36 * W, sh = 0.78 * HH;
    const sp = rrect(sx - sw, sy - sh, sx + sw, sy + sh, 8 * u);
    p.gradFill(sp, "#c0302c", "#7d1d22", light);
    p.clip(sp, () => {
      p.band([[sx - sw, sy], [sx + sw, sy]], BRASS, 6 * u, 1.2 * u);
      p.band([[sx, sy - sh], [sx, sy + sh]], BRASS, 6 * u, 1.2 * u);
      for (const s of [-1, 1]) { p.stroke([[sx + s * 12 * u, sy - 14 * u], [sx + s * 34 * u, sy - 46 * u], [sx + s * 22 * u, sy - 44 * u], [sx + s * 46 * u, sy - 74 * u]], 3.5 * u, BRASS); p.stroke([[sx + s * 12 * u, sy + 14 * u], [sx + s * 34 * u, sy + 46 * u], [sx + s * 22 * u, sy + 44 * u], [sx + s * 46 * u, sy + 74 * u]], 3.5 * u, BRASS); }
      p.stroke(ellPts(sx - sw * 0.5, sy - sh * 0.7, sw * 0.3, sh * 0.1, 200, 320, 0, 10), 3 * u, "#ffffff44");
    });
    p.ell(sx, sy, 13 * u, 13 * u, "#e6c068", 2.2 * u);
    p.inkRing(sp, ow, thick);
  }
  // ---- head ----
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  const Ah = tilt + headTilt;
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  if (helmet) galea(p, H, cx, hc, light, thick, ow, old, u);
  const hp = blobPts(cx, hc, H);
  if (O.hair && !helmet) { const hb = blobPts(cx, hc - 0.03 * HH, { ...H, a: H.a * 1.04, b: H.b * 1.05 }); p.poly(hb, O.hair, 0); }
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (helmet) {
    const bandY = hc - H.b * 0.42, bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
    p.shadedFill(bp, old ? "#8f8a7e" : STEEL, mul(old ? "#8f8a7e" : STEEL, [0.62, 0.64, 0.72]), light, H.a, 0.4);
    p.clip(bp, () => { p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 5 * u, "#ffffff66");
      if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
    p.poly(bp, null, ow * 0.9);
    p.band([[cx - H.a * 1.05, bandY], [cx + H.a * 1.05, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
    p.poly(rrect(cx - 4 * u, bandY - 0.55 * H.b, cx + 4 * u, bandY - 3 * u, 2 * u), old ? "#a88a4a" : BRASS, 1.5 * u);
    cheeks(p, H, cx, hc, light, ow, old, u);
  } else if (O.cap) hatOn(p, { hat: "cap", cap: O.cap, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.hair) hatOn(p, { hat: "hair", hair: O.hair, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.helmet && nohelmet) { // bald old head with white side tufts
    for (const s of [-1, 1]) p.ell(cx + s * 0.9 * H.a, hc - 0.1 * H.b, 0.22 * H.a, 0.3 * H.b, "#f4f1ea", 3 * u);
  }
  if (O.beard) {
    const bd = blobPts(cx + 6 * u * facing, hc + 0.85 * H.b, { a: 0.62 * H.a, b: 0.75 * H.b, nTop: 2.4, nBot: 1.6, egg: -0.35, asym: 0, rot: 0, noise: 0.02, seed: seed + 4 });
    p.shadedFill(bd, O.beard, mul(O.beard, [0.86, 0.86, 0.92]), light, 0.6 * H.a, 0.3);
    p.clip(bd, () => { for (let i = -3; i <= 3; i++) p.stroke([[cx + i * 9 * u, hc + 0.45 * H.b], [cx + i * 7 * u, hc + 1.35 * H.b]], 1.2 * u, "#c9c4bb"); });
    p.inkRing(bd, ow * 0.8, thick);
  }
  faceFront(p, cx, hc, W, expr, facing, look, lid, helmet, skin, O.beard ? O.beard : O.moustache, !!O.stout);
  if (O.brows) for (const s of [-1, 1]) p.ell(cx + 7 * u * facing + s * 14 * u, hc - 20 * u, 11 * u, 5 * u, O.brows, 2 * u);
  if (O.beard) { // re-draw the mouth over the beard for open mouths
    if (expr === "shock" || expr === "snore") p.ell(cx + 8 * u * facing, hc + 22 * u, 6 * u, 7 * u, "#5a1e28", 2 * u);
  }
  p.rot = null;
  if (arms.some((a) => a.swirl)) { // cuckoo swirl next to the temple
    const a = arms.find((x) => x.swirl), [hx, hy] = a.pts[2], ph = opts.swirl || 0, pts = [];
    for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 4 + ph, r = (4 + i * 0.7) * u; pts.push([hx + Math.cos(t) * r, hy - 40 * u + Math.sin(t) * r]); }
    p.stroke(pts, 3 * u, "#ffffff"); p.stroke(pts, 1.4 * u, INK);
  }
};

/** loose helmet prop card (lifted off the old soldier) */
export const helmetCard = (p) => {
  const H = headBlob(3, 118, 0), u = 2 * H.a / 100, hc = 560, light = rad(-120), thick = thickAngle(light), ow = 5 * u;
  galea(p, H, 300, hc, light, thick, ow, true, u);
  const bandY = hc - H.b * 0.42, bp = ellPts(300, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  // dark inside visible from below
  p.ell(300, bandY, H.a * 1.05, 0.12 * H.b, "#2a221e", 0);
  p.shadedFill(bp, "#8f8a7e", mul("#8f8a7e", [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => { for (let i = 0; i < 9; i++) p.ell(300 + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
  p.poly(bp, null, ow * 0.9);
  p.band([[300 - H.a * 1.05, bandY], [300 + H.a * 1.05, bandY]], "#a88a4a", 7 * u, 1.8 * u, "round");
  cheeks(p, H, 300, hc, light, ow, true, u);
};

/** ZZZ for the sleeping guard */
export const fxZ = (p, t) => {
  const g = p.g; g.save(); g.font = "900 120px Arial Black, Arial"; g.lineJoin = "round";
  for (let i = 0; i < 3; i++) {
    const k = (t + i / 3) % 1, x = 220 + i * 70 + Math.sin(k * 6) * 20, y = 700 - k * 500, s = 0.5 + k * 0.7;
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = Math.min(1, (1 - k) * 2.5);
    g.lineWidth = 16; g.strokeStyle = INK; g.strokeText("Z", 0, 0); g.fillStyle = "#ffffff"; g.fillText("Z", 0, 0); g.restore();
  }
  g.restore();
};
/** falling leaf */
export const fxLeaf = (p, col) => { p.poly([[300, 380], [420, 470], [300, 620], [180, 470]], col, 14); p.stroke([[300, 400], [300, 600]], 8); };
/** dust cloud puff (k 0..1 growth) */
export const fxDust = (p, k, col = "#e8dcc4") => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = 90 + 150 * k; p.ell(300 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.6, 120 + 60 * k, 100 + 50 * k, col, 12); }
  p.ell(300, 520, 170 + 110 * k, 140 + 80 * k, col, 0);
  g.restore();
};
export const fxDrip = (p) => p.ell(300, 500, 40, 64, "#9fd4ff", 10);
export const fxWood = (p, seed) => { p.poly([[200, 420], [400, 400], [420, 560], [230, 600]], "#5b3d22", 14); p.stroke([[240, 450], [380, 440]], 6, "#3a2614"); p.ell(330, 520, 26, 18, "#4d7a32", 0); };

export const headCenter = (seed = 3) => { const H = headBlob(seed, 118, 0), HH = 2 * H.b; return 975 - 1.38 * HH - 1.08 * HH - H.b; };
// ---------------- 1971 London cast, built on the Pen / blob / face helpers ----------------
const L_pound = (p, x, y, s, col = "#5a3b1e") => {
  const w = Math.max(1.6, s * 0.2);
  p.stroke([[x + 0.34 * s, y - 0.52 * s], [x - 0.02 * s, y - 0.58 * s], [x - 0.3 * s, y - 0.34 * s], [x - 0.16 * s, y - 0.02 * s], [x - 0.42 * s, y + 0.44 * s], [x + 0.36 * s, y + 0.44 * s]], w, col);
  p.stroke([[x - 0.36 * s, y + 0.06 * s], [x + 0.3 * s, y + 0.06 * s]], w, col);
};
const L_turn = (pts, deg, cx, cy) => pts.map((q) => rotAbout(q, rad(deg), [cx, cy]));
const L_btn = (p, x, y, r, col, u, ink = 1.5) => {
  p.ell(x, y, r, r, col, ink * u);
  p.dot(x - r * 0.28, y - r * 0.3, r * 0.3, "#ffffff66");
};

export const LONDON = {
  boss: { label: "crime boss", skin: "#f0c9a4", style: "trench", coat: "#c8a26a", shirt: "#262327", tie: "#7a2530", beltC: "#7d5230", trs: "#34303a", shoe: "#5a3b2a", shoeStyle: "platform", hair: "#2b211c", hairStyle: "slick", sideburn: "#2b211c", moustache: "#2b211c", stout: false },
  signer: { label: "the signer", skin: "#f5c9a0", style: "plaid", coat: "#c56a2e", plaid: "#8d4520", plaidHi: "#f3d7a4", shirt: "#f3ead6", tie: "#e0a527", trs: "#6d4a2e", shoe: "#4b2f20", hair: "#4a3020", hairStyle: "perm", sideburn: "#4a3020", moustache: "#4a3020", stout: true, build: 1.03 },
  muscle: { label: "the muscle", skin: "#e8b890", style: "jumper", coat: "#2b3a5c", trs: "#2a2a33", shoe: "#2b1c17", hair: "#3a2a20", hairStyle: "short", sideburn: "#3a2a20", hat: "flatcap", cap: "#77787f", stout: true, build: 1.1 },
  cockney: { label: "the cockney", skin: "#f5c9a0", style: "leather", coat: "#22201f", shirt: "#efe3c8", trs: "#2c3a5e", shoe: "#2b1c17", hair: "#1d1815", hairStyle: "curly", sideburn: "#1d1815", moustache: "#1d1815", stout: false },
  rowlands: { label: "Mr Rowlands", skin: "#f5c9a0", style: "cardigan", coat: "#7a5232", cuff: "#96693f", shirt: "#f1e8d2", tie: "#4d5c3b", trs: "#4a3a2c", shoe: "#6b4a35", shoeStyle: "slipper", hair: "#5a4433", hairStyle: "thin", sideburn: "#5a4433", glasses: true, stout: false, build: 0.98 },
  bobby: { label: "the bobby", skin: "#f0c9a4", style: "tunic", coat: "#1f2c4c", shirt: "#f3efe2", tie: "#1b1f2e", metal: "#c9ced6", trs: "#1c1d26", shoe: "#1a1818", hair: "#3a2a20", hairStyle: "short", sideburn: "#3a2a20", hat: "custodian", cap: "#1d2742", stout: true, build: 1.08 },
  sherlock: { label: "the detective", skin: "#f0c9a4", style: "cape", coat: "#7b7266", cape: "#8b8478", vest: "#6b4a35", shirt: "#f1e8d2", tie: "#3c4a3a", trs: "#4a443c", shoe: "#3a2a20", hair: "#4a3a2a", hairStyle: "short", sideburn: "#4a3a2a", hat: "deerstalker", cap: "#a58a5c", stout: false, build: 0.98 },
  landlord: { label: "the landlord", skin: "#f0c9a4", style: "waistcoat", coat: "#6b2f2a", shirt: "#f1e8d2", sleeve: "#efe4cc", trs: "#2f2c33", shoe: "#3a2a20", hair: "#6a5a4a", hairStyle: "bald", moustache: "#6a5a4a", stout: true, build: 1.08 },
  lady: { label: "the lady", skin: "#f5c9a0", style: "lady", coat: "#d64f7a", collar: "#f3e2b8", trs: "#3a2a33", shoe: "#4a2f22", shoeStyle: "boot", hair: "#e8c264", hairStyle: "bouffant", stout: false, build: 0.9 },
};

export const londonFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? LONDON[key] : key;
  if (!O) return;
  const { expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3, L = "hang", R = "hang", tilt = 0, headTilt = 0,
    bob = 0, light = rad(-120), step = 0, acc = null, wv = 0, dirt = 0 } = opts;
  const lid = lidOf(blink), skin = O.skin ?? SKIN;
  const H = headBlob(seed, 118, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const build = O.build ?? 1, torsoL = O.stout ? 1.12 : 1.08, legsL = 1.38, sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300, style = O.style;
  const isWoman = style === "lady";
  p.rot = null;

  // ---- legs: flares + platforms ----
  for (const side of [-1, 1]) {
    const ph = Math.PI * 2 * (step + (side > 0 ? 0.5 : 0));
    const lift = step ? Math.max(0, Math.sin(ph)) * 30 : 0;
    const swing = step ? Math.cos(ph) * 7 * u : 0;
    const hx = cx + side * (isWoman ? 13 : 16) * u, fx = cx + side * (isWoman ? 15 : 21) * u + swing, fy = sole - 12 * u - lift;
    const my = (hipY + fy) / 2 + 4 * u, mx = (hx + fx) / 2 + side * (style === "leather" ? 3 : 1) * u;
    const wk = isWoman ? 1 : style === "jumper" || style === "tunic" ? 1.16 : O.stout ? 1.1 : 1;
    const fl = isWoman ? 0 : style === "leather" ? 1.5 : 1.15;
    if (isWoman) {
      p.stroke(curve([hx, hipY - 4 * u], [mx, my], [fx, fy - 8 * u]), 8.4 * u, INK);
      p.stroke(curve([hx, hipY - 4 * u], [mx, my], [fx, fy - 8 * u]), 5.3 * u, O.trs);
      const topY = my + 4 * u, botY = fy - 4 * u;
      p.poly([[fx - 10.5 * u, topY], [fx + 10.5 * u, topY], [fx + 9.5 * u, botY], [fx - 9.5 * u, botY]], O.shoe, 2.6 * u);
      p.stroke([[fx - 7.4 * u, topY + 3 * u], [fx - 6.8 * u, botY - 14 * u]], 1.8 * u, "#8a6a52");
    } else {
      const outer = curve([hx + side * 17 * u * wk, hipY - 6 * u], [mx + side * (13 + fl) * u * wk, my - 6 * u], [fx + side * (14 + fl * 5) * u, fy - 10 * u], 8);
      const inner = curve([fx - side * (13 + fl * 2.5) * u, fy - 10 * u], [mx - side * 3 * u, my], [hx - side * 2 * u, hipY - 6 * u], 8);
      const legPts = [...outer, ...inner], trsCol = O.trs ?? "#34303a";
      p.gradFill(legPts, trsCol, mul(trsCol, [0.58, 0.6, 0.72]), light);
      p.poly(legPts, null, ow * 0.9);
      p.stroke(curve([hx + side * 5 * u, hipY + 8 * u], [mx + side * 4 * u, my], [fx + side * 2 * u, fy - 16 * u]), 1.4 * u, shade(trsCol, 1.38));
      p.stroke([[fx - side * 8 * u, fy - 16 * u], [fx + side * 20 * u, fy - 15 * u]], 2.2 * u, shade(trsCol, 0.68));
    }
    const sx = fx + (isWoman ? 0 : side * 3 * u);
    if (O.shoeStyle === "slipper") {
      const sp = [[sx - 22 * u, fy + 8 * u], [sx - 12 * u, fy - 8 * u], [sx + 4 * u, fy - 12 * u], [sx + 20 * u, fy - 4 * u], [sx + 24 * u, fy + 8 * u]];
      p.poly(sp, O.shoe, ow * 0.8);
      p.stroke([[sx - 8 * u, fy - 6 * u], [sx + 8 * u, fy - 8 * u]], 2.4 * u, shade(O.shoe, 0.6));
    } else {
      p.poly([[sx - 18 * u, fy - 4 * u], [sx - 14 * u, fy - 13 * u], [sx + 2 * u, fy - 15 * u], [sx + 17 * u, fy - 8 * u], [sx + 20 * u, fy + 2 * u], [sx - 18 * u, fy + 2 * u]], O.shoe, ow * 0.75);
      if (isWoman) {
        p.poly(rrect(sx - 16 * u, fy + 1 * u, sx + 21 * u, fy + 12 * u, 4 * u), "#2a1a14", ow * 0.65);
        p.poly([[sx - 15 * u, fy + 5 * u], [sx - 8 * u, fy + 5 * u], [sx - 9 * u, fy + 12 * u], [sx - 15 * u, fy + 12 * u]], "#1c110e", 0);
      } else {
        p.poly(rrect(sx - 21 * u, fy + 2 * u, sx + 23 * u, fy + 12 * u, 4.2 * u), shade(O.shoe, 0.72), ow * 0.7);
        p.stroke([[sx - 18 * u, fy + 5.2 * u], [sx + 20 * u, fy + 5.2 * u]], 1.6 * u, shade(O.shoe, 0.45));
      }
      p.stroke(ellPts(sx + side * 3 * u, fy - 7 * u, 8 * u, 2.6 * u, 200, 320, 0, 10), 1.6 * u, "#ffffff55");
    }
  }
  // ---- upper body ----
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = { a: ((0.4 * W) / 1.06) * (O.stout ? 1.12 : 1) * build, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.17 : isWoman ? 0.07 : 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const wtY = torsoBot - 0.3 * HH, botY = torsoBot + 0.04 * HH;
  const clothSh = mul(O.coat, SH_CLOTH);

  // ---- long hems / tails behind the torso and legs ----
  if (style === "trench" || style === "plaid" || style === "cape") {
    const kBot = style === "cape" ? 1.2 : style === "plaid" ? 1.14 : 1.12, tailBot = torsoBot + (style === "cape" ? 0.56 : 0.5) * HH;
    const hem = [[tcx - 0.92 * T.a, wtY], [tcx + 0.92 * T.a, wtY], [tcx + kBot * T.a, tailBot - 8 * u], [tcx + 0.52 * T.a, tailBot + 4 * u], [tcx + 0.04 * T.a, tailBot - 6 * u], [tcx - 0.52 * T.a, tailBot + 4 * u], [tcx - kBot * T.a, tailBot - 8 * u]];
    p.gradFill(hem, O.coat, clothSh, light);
    p.clip(hem, () => {
      if (style === "plaid") {
        const dk = O.plaid || shade(O.coat, 0.72), hi = O.plaidHi || shade(O.coat, 1.5);
        for (let i = -6; i <= 6; i++) {
          p.stroke([[tcx + i * 0.19 * T.a, wtY], [tcx + i * 0.24 * T.a, tailBot + 6 * u]], 2.6 * u, dk);
          p.stroke([[tcx + i * 0.19 * T.a + 9 * u, wtY], [tcx + i * 0.24 * T.a + 10 * u, tailBot + 6 * u]], 1.1 * u, hi);
        }
        for (let j = 0; j < 5; j++) { const yy = wtY + (tailBot - wtY) * (0.18 + j * 0.19); p.stroke([[tcx - 1.4 * T.a, yy], [tcx + 1.4 * T.a, yy]], 2.4 * u, dk); p.stroke([[tcx - 1.4 * T.a, yy + 5 * u], [tcx + 1.4 * T.a, yy + 5 * u]], 1 * u, hi); }
      } else if (style === "cape") {
        for (let i = -3; i <= 3; i++) p.stroke([[tcx + i * 0.3 * T.a, wtY], [tcx + i * 0.36 * T.a, tailBot + 4 * u]], 1.3 * u, shade(O.coat, 0.62));
      } else {
        p.stroke([[tcx, wtY], [tcx + 0.02 * T.a, tailBot]], 2.4 * u, shade(O.coat, 0.66));
        for (const s of [-1, 1]) p.stroke([[tcx + s * 0.42 * T.a, wtY + 0.1 * HH], [tcx + s * 0.62 * T.a, tailBot - 12 * u]], 1.6 * u, shade(O.coat, 0.78));
        p.stroke([[tcx - 0.5 * T.a, wtY + 0.13 * HH], [tcx - 0.56 * T.a, wtY + 0.13 * HH + 0.08 * HH]], 2.6 * u, shade(O.coat, 0.7));
        p.stroke([[tcx + 0.5 * T.a, wtY + 0.13 * HH], [tcx + 0.56 * T.a, wtY + 0.13 * HH + 0.08 * HH]], 2.6 * u, shade(O.coat, 0.7));
      }
    });
    p.inkRing(hem, ow * 0.92, thick);
  } else if (style === "tunic") {
    const sk = [[tcx - 0.93 * T.a, wtY], [tcx + 0.93 * T.a, wtY], [tcx + 1.0 * T.a, torsoBot + 0.2 * HH], [tcx + 0.03 * T.a, torsoBot + 0.25 * HH], [tcx - 1.0 * T.a, torsoBot + 0.2 * HH]];
    p.gradFill(sk, O.coat, clothSh, light);
    p.clip(sk, () => { p.stroke([[tcx, torsoBot - 0.05 * HH], [tcx + 0.02 * T.a, torsoBot + 0.25 * HH]], 2.2 * u, shade(O.coat, 0.6)); p.stroke([[tcx - 1.05 * T.a, torsoBot + 0.13 * HH], [tcx + 1.05 * T.a, torsoBot + 0.13 * HH]], 1.6 * u, shade(O.coat, 0.66)); });
    p.inkRing(sk, ow * 0.9, thick);
  } else if (style === "lady") {
    const hemY = torsoBot + 0.4 * HH, sk = [[tcx - 0.8 * T.a, wtY], [tcx + 0.8 * T.a, wtY], [tcx + 0.86 * T.a, (wtY + hemY) / 2], [tcx + 1.32 * T.a, hemY - 8 * u], [tcx + 0.6 * T.a, hemY + 5 * u], [tcx - 0.6 * T.a, hemY + 5 * u], [tcx - 1.32 * T.a, hemY - 8 * u], [tcx - 0.86 * T.a, (wtY + hemY) / 2]];
    p.gradFill(sk, O.coat, clothSh, light);
    p.clip(sk, () => {
      p.stroke([[tcx, wtY], [tcx, hemY + 4 * u]], 2.2 * u, shade(O.coat, 0.74));
      for (const s of [-1, 1]) for (let k = 1; k <= 2; k++) p.stroke([[tcx + s * 0.32 * k * T.a, wtY + 10 * u], [tcx + s * (0.38 + 0.24 * k) * T.a, hemY - 2 * u]], 1.6 * u, shade(O.coat, 0.8));
      p.stroke([[tcx - 1.3 * T.a, hemY - 12 * u], [tcx + 1.3 * T.a, hemY - 12 * u]], 2.2 * u, O.collar || "#f3e2b8");
    });
    p.inkRing(sk, ow * 0.95, thick);
  }

  // ---- arm rig ----
  const armCol = O.sleeve ?? O.coat;
  const S = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.1 + k * u);
    switch (pose) {
      case "hip": return { pts: [s, [X(24), s[1] + 0.3 * HH], [tcx + side * T.a * 0.92, torsoBot - 0.28 * HH]], front: false };
      case "up": return { pts: [s, [X(16), s[1] - 0.3 * HH], [X(22), s[1] - 0.74 * HH]], front: false };
      case "point": return { pts: [s, [X(26), s[1] - 0.06 * HH], [X(60), s[1] - 0.14 * HH]], front: false, finger: true };
      case "reach": return { pts: [s, [X(40), s[1] - 0.1 * HH], [X(78), s[1] - 0.3 * HH]], front: false };
      case "cheek": return { pts: [s, [X(18), s[1] + 0.08 * HH], [cx + side * 0.86 * H.a, hc + 0.34 * H.b]], front: true };
      case "scoopA": return { pts: [s, [X(26), s[1] + 0.04 * HH], [X(52), s[1] - 0.26 * HH]], front: true, shovel: side > 0 ? 1 : 0 };
      case "scoopB": return { pts: [s, [X(26), s[1] + 0.10 * HH], [X(50), s[1] + 0.34 * HH]], front: true, shovel: side > 0 ? 2 : 0 };
      case "temple": return { pts: [s, [X(28), s[1] - 0.02 * HH], [cx + side * (H.a + 12 * u), hc - 0.16 * HH]], front: true };
      case "wave": return { pts: [s, [X(16), s[1] - 0.24 * HH], [X(30 + 9 * Math.sin(wv)), s[1] - 0.66 * HH]], front: false };
      case "belly": return { pts: [s, [X(8), s[1] + 0.44 * HH], [tcx + side * 0.26 * T.a, torsoBot - 0.36 * HH]], front: true };
      case "cross": return { pts: [s, [X(4), s[1] + 0.38 * HH], [tcx - side * 0.44 * T.a, s[1] + 0.32 * HH]], front: true };
      case "hold": return { pts: [s, [X(10), s[1] + 0.46 * HH], [tcx + side * 0.32 * T.a, s[1] + 0.22 * HH]], front: true };
      case "phone": return { pts: [s, [X(24), s[1] + 0.06 * HH], [cx + side * 0.92 * H.a, hc + 0.38 * H.b]], front: true, phone: true };
      case "cuffs": return { pts: [s, [X(10), s[1] + 0.5 * HH], [tcx + side * 0.08 * T.a, s[1] + 0.4 * HH]], front: true };
      case "pick": return { pts: [s, [X(12), s[1] + 0.44 * HH], [tcx + side * 0.14 * T.a, torsoBot - 0.58 * HH]], front: true, finger: true };
      case "dig": return { pts: [s, [X(12), s[1] + 0.44 * HH], [tcx + side * 0.14 * T.a, torsoBot - 0.6 * HH]], front: true, finger: true };
      default: return { pts: [s, [X(5), s[1] + 0.48 * HH], [X(4), chin + 1.06 * HH]], front: false };
    }
  };
  // accessories that must be held raise a hand automatically when both arms hang
  const need = { walkie: ["cheek", "phone", "up", "point", "hold"], lease: ["hold", "up", "point", "cheek"] }[acc];
  let eL = L, eR = R;
  if (need && !need.includes(L) && !need.includes(R)) eR = acc === "walkie" ? "cheek" : "hold";
  const arms = [arm(-1, eL), arm(1, eR)];
  const drawArm = (a) => {
    const pts = a.pts, path = curve(pts[0], pts[1], pts[2]), [hx, hy] = pts[2];
    p.stroke(path, 8.8 * u, INK);
    p.stroke(path, 6.2 * u, armCol);
    if (style !== "tunic" && style !== "cape") {
      const dx = hx - pts[1][0], dy = hy - pts[1][1], dl = Math.hypot(dx, dy) || 1, kx = (dx / dl) * 6 * u, ky = (dy / dl) * 6 * u;
      p.stroke([[hx - kx - ky * 0.75, hy - ky + kx * 0.75], [hx - kx + ky * 0.75, hy - ky - kx * 0.75]], 6.2 * u, shade(armCol, 0.72));
      if (style === "leather" || style === "jumper" || style === "waistcoat") for (let k = -1; k <= 1; k++) p.stroke([[hx - kx + ky * 0.25 * k, hy - ky - kx * 0.25 * k], [hx - kx + ky * 0.25 * k - (dx / dl) * 4.5 * u, hy - ky - kx * 0.25 * k - (dy / dl) * 4.5 * u]], 1.1 * u, shade(armCol, 0.5));
    }
    p.dot(hx, hy, 5.5 * u);
    if (a.finger) { const dx = hx - pts[1][0], dy = hy - pts[1][1], l = Math.hypot(dx, dy) || 1; p.stroke([[hx, hy], [hx + (dx / l) * 15 * u, hy + (dy / l) * 15 * u]], 2.8 * u); p.stroke([[hx + (dx / l) * 13 * u, hy + (dy / l) * 13 * u], [hx + (dx / l) * 15 * u, hy + (dy / l) * 15 * u]], 1.4 * u, "#ffffff44"); }
    if (a.shovel) {
      // spade shaft through the leading hand, iron blade at the end
      const up = a.shovel === 2, [gx, gy] = pts[2];
      const top = [gx - 8 * u, gy - (up ? 34 : 26) * u], bot = [gx + (up ? 6 : 16) * u, gy + (up ? 78 : 92) * u];
      p.stroke([top, bot], 8.4 * u, INK);
      p.stroke([top, bot], 4.6 * u, "#9a6a3a");
      p.stroke([[top[0] - 8 * u, top[1] - 2 * u], [top[0] + 8 * u, top[1] + 2 * u]], 5.2 * u, "#3a2718");
      const bs = [bot[0], bot[1]], bl = [[bs[0] - 15 * u, bs[1] - 4 * u], [bs[0] + 15 * u, bs[1] + 2 * u], [bs[0] + 10 * u, bs[1] + 30 * u], [bs[0] - 6 * u, bs[1] + 30 * u]];
      p.poly(bl, "#8e969e", 3 * u);
      p.stroke([[bs[0] - 4 * u, bs[1] + 4 * u], [bs[0] - 3 * u, bs[1] + 24 * u]], 1.6 * u, "#c8ced4");
      if (!up) p.ell(bs[0] - 4 * u, bs[1] + 8 * u, 14 * u, 8 * u, "#5a4326", 0);
      p.dot(gx, gy, 5.5 * u);
      if (a.finger) { const dx = gx - pts[1][0], dy = gy - pts[1][1], l = Math.hypot(dx, dy) || 1; p.stroke([[gx, gy], [gx + (dx / l) * 15 * u, gy + (dy / l) * 15 * u]], 2.8 * u); p.stroke([[gx + (dx / l) * 13 * u, gy + (dy / l) * 13 * u], [gx + (dx / l) * 15 * u, gy + (dy / l) * 15 * u]], 1.4 * u, "#ffffff44"); }
    }
    if (a.phone) {
      const dir = hx < cx ? 1 : -1, hs = L_turn(rrect(hx - 5 * u, hy - 21 * u, hx + 5 * u, hy + 19 * u, 4 * u), 12 * dir, hx, hy);
      p.poly(hs, "#17161b", 2.6 * u);
      p.stroke([[hx - 2 * u, hy - 12 * u], [hx + 2 * u, hy + 10 * u]], 1.2 * u, "#4a4852");
      p.ell(hx + 1.2 * dir * u, hy - 18 * u, 6.5 * u, 4 * u, "#26242c", 1.8 * u, 0, 360, -18 * dir);
      p.ell(hx + 1.2 * dir * u, hy + 17 * u, 6.5 * u, 4 * u, "#26242c", 1.8 * u, 0, 360, -18 * dir);
    }
  };
  for (const a of arms) if (!a.front) drawArm(a);

  // ---- torso ----
  p.gradFill(tp, O.coat, clothSh, light);
  p.clip(tp, () => {
    const ta = T.a, xL = tcx - ta, xR = tcx + ta, y0 = chin - 0.02 * HH;
    if (style === "trench") {
      // dark shirt + tie in the open collar
      const vp = [[tcx - 0.17 * ta, y0 + 6 * u], [tcx + 0.17 * ta, y0 + 6 * u], [tcx + 0.04 * ta, chin + 0.52 * HH], [tcx - 0.04 * ta, chin + 0.52 * HH]];
      p.poly(vp, O.shirt, 2.6 * u);
      p.band([[tcx, y0 + 16 * u], [tcx + u, chin + 0.48 * HH]], O.tie, 5.4 * u, 1.4 * u);
      p.poly([[tcx - 6 * u, y0 + 12 * u], [tcx + 6 * u, y0 + 12 * u], [tcx, y0 + 26 * u]], O.tie, 2 * u);
      // wide trench lapels
      for (const s of [-1, 1]) {
        const lp = [[tcx + s * 0.66 * ta, y0 + 0.02 * HH], [tcx + s * 0.14 * ta, y0 + 0.14 * HH], [tcx + s * 0.035 * ta, chin + 0.5 * HH], [tcx + s * 0.4 * ta, chin + 0.37 * HH], [tcx + s * 0.58 * ta, chin + 0.17 * HH]];
        p.poly(lp, shade(O.coat, 1.06), 2.6 * u);
        p.stroke([[tcx + s * 0.56 * ta, chin + 0.17 * HH], [tcx + s * 0.42 * ta, chin + 0.25 * HH], [tcx + s * 0.5 * ta, chin + 0.33 * HH]], 1.8 * u, shade(O.coat, 0.72));
      }
      // storm flap, epaulettes
      p.poly([[tcx + 0.16 * ta, y0 + 0.06 * HH], [tcx + 0.8 * ta, y0 + 0.22 * HH], [tcx + 0.7 * ta, y0 + 0.43 * HH], [tcx + 0.18 * ta, y0 + 0.34 * HH]], shade(O.coat, 0.93), 2.2 * u);
      for (const s of [-1, 1]) { p.poly([[tcx + s * 0.86 * ta, y0 + 0.09 * HH], [tcx + s * 0.5 * ta, y0 + 0.12 * HH], [tcx + s * 0.52 * ta, y0 + 0.17 * HH], [tcx + s * 0.86 * ta, y0 + 0.14 * HH]], shade(O.coat, 0.86), 2 * u); p.dot(tcx + s * 0.56 * ta, y0 + 0.145 * HH, 2 * u, shade(O.coat, 0.5)); }
      // double-breasted buttons
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) L_btn(p, tcx + s * 0.18 * ta, chin + (0.68 + k * 0.21) * HH, 5.2 * u, O.beltC, u);
      // belt + buckle
      p.band([[xL - 4 * u, wtY], [xR + 4 * u, wtY]], O.beltC, 0.095 * HH, 1.9 * u);
      for (const s of [-1, 1]) p.poly(rrect(tcx + s * 0.4 * ta - 4 * u, wtY - 0.075 * HH, tcx + s * 0.4 * ta + 4 * u, wtY + 0.075 * HH, 2 * u), shade(O.beltC, 0.8), 1.8 * u);
      p.poly(rrect(tcx - 13 * u, wtY - 0.075 * HH, tcx + 13 * u, wtY + 0.075 * HH, 3.5 * u), "#d9a845", 2.6 * u);
      p.poly(rrect(tcx - 6 * u, wtY - 0.04 * HH, tcx + 6 * u, wtY + 0.04 * HH, 2 * u), O.beltC, 1.6 * u);
      // hip pocket flaps + front seam
      for (const s of [-1, 1]) { p.poly([[tcx + s * 0.44 * ta, wtY + 0.13 * HH], [tcx + s * 0.8 * ta, wtY + 0.1 * HH], [tcx + s * 0.8 * ta, wtY + 0.22 * HH], [tcx + s * 0.46 * ta, wtY + 0.25 * HH]], shade(O.coat, 0.88), 2.2 * u); p.dot(tcx + s * 0.62 * ta, wtY + 0.185 * HH, 2.4 * u, O.beltC); }
      p.stroke([[tcx, chin + 0.52 * HH], [tcx + 2 * u, torsoBot + 4 * u]], 1.8 * u, shade(O.coat, 0.68));
    } else if (style === "plaid") {
      const dk = O.plaid, hi = O.plaidHi;
      for (let i = -8; i <= 8; i++) { p.stroke([[tcx + i * 0.14 * ta, y0 - 10 * u], [tcx + i * 0.16 * ta, torsoBot + 6 * u]], 3 * u, dk); p.stroke([[tcx + i * 0.14 * ta + 8 * u, y0 - 10 * u], [tcx + i * 0.16 * ta + 8 * u, torsoBot + 6 * u]], 1.2 * u, hi); }
      for (let j = 0; j < 9; j++) { const yy = chin - 0.06 * HH + j * 0.16 * HH; p.stroke([[xL - 6 * u, yy], [xR + 6 * u, yy]], 2.8 * u, dk); p.stroke([[xL - 6 * u, yy + 6 * u], [xR + 6 * u, yy + 6 * u]], 1.1 * u, hi); }
      // shirt + big 70s collar + yellow tie
      p.poly([[tcx - 0.2 * ta, y0 + 4 * u], [tcx + 0.2 * ta, y0 + 4 * u], [tcx + 0.035 * ta, chin + 0.5 * HH], [tcx - 0.035 * ta, chin + 0.5 * HH]], O.shirt, 2.6 * u);
      p.band([[tcx, y0 + 14 * u], [tcx + 2 * u, chin + 0.46 * HH]], O.tie, 7 * u, 1.5 * u);
      p.stroke([[tcx - 3 * u, y0 + 0.2 * HH], [tcx + 4 * u, y0 + 0.34 * HH]], 1.6 * u, "#a37313");
      p.poly([[tcx - 7 * u, y0 + 10 * u], [tcx + 7 * u, y0 + 10 * u], [tcx + u, y0 + 28 * u]], shade(O.tie, 0.86), 2 * u);
      for (const s of [-1, 1]) p.poly([[tcx + s * 0.02 * ta, y0 + 8 * u], [tcx + s * 0.32 * ta, y0 + 0.03 * HH], [tcx + s * 0.3 * ta, chin + 0.24 * HH], [tcx + s * 0.07 * ta, chin + 0.12 * HH]], O.shirt, 2.4 * u);
      // broad plaid lapels
      for (const s of [-1, 1]) {
        const lp = [[tcx + s * 0.7 * ta, y0 + 0.03 * HH], [tcx + s * 0.21 * ta, y0 + 0.15 * HH], [tcx + s * 0.04 * ta, chin + 0.5 * HH], [tcx + s * 0.48 * ta, chin + 0.37 * HH], [tcx + s * 0.63 * ta, chin + 0.15 * HH]];
        p.poly(lp, shade(dk, 0.95), 2.8 * u);
        p.stroke([[tcx + s * 0.6 * ta, chin + 0.16 * HH], [tcx + s * 0.44 * ta, chin + 0.26 * HH]], 1.6 * u, hi);
      }
      for (const s of [-1, 1]) L_btn(p, tcx + s * 0.14 * ta, chin + 0.68 * HH, 5 * u, hi, u);
      L_btn(p, tcx, chin + 0.92 * HH, 5 * u, hi, u);
      // pocket flap + pocket square + belly fold
      for (const s of [-1, 1]) { p.poly(rrect(tcx + s * 0.58 * ta - 0.15 * ta, wtY + 0.1 * HH, tcx + s * 0.58 * ta + 0.15 * ta, wtY + 0.2 * HH, 3 * u), shade(O.coat, 0.86), 2.2 * u); p.dot(tcx + s * 0.58 * ta, wtY + 0.15 * HH, 2.4 * u, hi); }
      p.poly([[tcx - 0.56 * ta, chin + 0.33 * HH], [tcx - 0.38 * ta, chin + 0.26 * HH], [tcx - 0.44 * ta, chin + 0.36 * HH]], hi, 1.8 * u);
      p.arc(tcx, wtY - 0.08 * HH, 0.32 * ta, 0.07 * HH, 25, 155, 1.8 * u, shade(O.coat, 0.66));
    } else if (style === "jumper") {
      for (let i = -11; i <= 11; i++) {
        p.stroke([[tcx + i * 0.095 * ta, y0 - 10 * u], [tcx + i * 0.105 * ta, torsoBot + 8 * u]], 1.6 * u, shade(O.coat, i % 2 ? 1.22 : 0.82));
      }
      // thick cable braid down centre
      for (let k = 0; k < 8; k++) {
        const yy = chin + 0.24 * HH + k * 0.15 * HH;
        p.stroke([[tcx - 9 * u, yy], [tcx, yy + 8 * u], [tcx + 9 * u, yy]], 2.6 * u, shade(O.coat, 1.42));
        p.stroke([[tcx - 9 * u, yy + 12 * u], [tcx, yy + 4 * u], [tcx + 9 * u, yy + 12 * u]], 1.8 * u, shade(O.coat, 0.7));
      }
      // shoulder seams
      for (const s of [-1, 1]) p.arc(tcx + s * 0.6 * ta, y0 + 0.16 * HH, 0.34 * ta, 0.12 * HH, s > 0 ? 190 : 250, s > 0 ? 290 : 350, 2 * u, shade(O.coat, 0.66));
      // ribbed hem
      p.poly([[xL - 6 * u, torsoBot - 0.12 * HH], [xR + 6 * u, torsoBot - 0.12 * HH], [xR + 6 * u, torsoBot + 10 * u], [xL - 6 * u, torsoBot + 10 * u]], shade(O.coat, 0.8), 0);
      p.stroke([[xL - 4 * u, torsoBot - 0.12 * HH], [xR + 4 * u, torsoBot - 0.12 * HH]], 2.4 * u);
      for (let i = -14; i <= 14; i++) p.stroke([[tcx + i * 0.07 * ta, torsoBot - 0.115 * HH], [tcx + i * 0.072 * ta, torsoBot + 8 * u]], 1.6 * u, shade(O.coat, 0.56));
      // ribbed crew neck
      p.ell(tcx, y0 + 0.1 * HH, 0.3 * ta, 0.115 * HH, shade(O.coat, 0.72), 3.4 * u);
      p.ell(tcx, y0 + 0.085 * HH, 0.2 * ta, 0.065 * HH, skin, 2.4 * u);
      p.arc(tcx, y0 + 0.1 * HH, 0.26 * ta, 0.09 * HH, 200, 340, 1.6 * u, shade(O.coat, 1.28));
    } else if (style === "leather") {
      // shirt + collar
      p.poly([[tcx - 0.17 * ta, y0 + 4 * u], [tcx + 0.17 * ta, y0 + 4 * u], [tcx + 0.04 * ta, chin + 0.46 * HH], [tcx - 0.04 * ta, chin + 0.46 * HH]], O.shirt, 2.6 * u);
      for (const s of [-1, 1]) p.poly([[tcx + s * 0.02 * ta, y0 + 8 * u], [tcx + s * 0.26 * ta, y0 + 0.04 * HH], [tcx + s * 0.17 * ta, chin + 0.2 * HH], [tcx + s * 0.04 * ta, chin + 0.1 * HH]], O.shirt, 2.2 * u);
      p.band([[tcx, y0 + 20 * u], [tcx, chin + 0.42 * HH]], "#2b2523", 2.2 * u, 1.2 * u);
      for (let k = 0; k < 3; k++) p.dot(tcx, y0 + 0.2 * HH + k * 9 * u, 2.6 * u, "#1a1615");
      // biker lapels with snaps
      for (const s of [-1, 1]) {
        const lp = [[tcx + s * 0.64 * ta, y0 + 0.02 * HH], [tcx + s * 0.14 * ta, y0 + 0.12 * HH], [tcx + s * 0.03 * ta, chin + 0.42 * HH], [tcx + s * 0.34 * ta, chin + 0.36 * HH], [tcx + s * 0.58 * ta, chin + 0.2 * HH]];
        p.poly(lp, "#37322f", 2.8 * u);
        p.stroke([[tcx + s * 0.56 * ta, chin + 0.2 * HH], [tcx + s * 0.36 * ta, chin + 0.3 * HH]], 1.8 * u, "#5c5652");
        p.dot(tcx + s * 0.56 * ta, chin + 0.21 * HH, 3 * u, "#c9ced6");
      }
      // asymmetric zip + diagonal chest zip
      p.band([[tcx + 0.2 * ta, chin + 0.44 * HH], [tcx - 0.12 * ta, torsoBot - 0.13 * HH]], "#b9bec6", 3 * u, 1.5 * u);
      for (let k = 0; k < 7; k++) { const t = k / 7, zx = tcx + 0.2 * ta - 0.32 * ta * t, zy = chin + 0.44 * HH + (torsoBot - 0.57 * HH) * t; p.stroke([[zx - 4 * u, zy - 2 * u], [zx + 4 * u, zy + 2 * u]], 1.3 * u, "#5f646c"); }
      p.dot(tcx + 0.2 * ta, chin + 0.46 * HH, 3.6 * u, "#e2e6ea");
      p.band([[tcx - 0.58 * ta, chin + 0.5 * HH], [tcx - 0.32 * ta, chin + 0.58 * HH]], "#b9bec6", 2.4 * u, 1.4 * u);
      // sheen creases
      p.stroke([[tcx - 0.68 * ta, chin + 0.34 * HH], [tcx - 0.5 * ta, chin + 0.46 * HH]], 2.4 * u, "#4a4541");
      p.stroke([[tcx + 0.5 * ta, chin + 0.7 * HH], [tcx + 0.58 * ta, chin + 0.86 * HH]], 2.2 * u, "#4a4541");
      // ribbed hem
      p.poly([[xL - 6 * u, torsoBot - 0.11 * HH], [xR + 6 * u, torsoBot - 0.11 * HH], [xR + 6 * u, torsoBot + 10 * u], [xL - 6 * u, torsoBot + 10 * u]], "#3a3532", 0);
      p.stroke([[xL - 4 * u, torsoBot - 0.11 * HH], [xR + 4 * u, torsoBot - 0.11 * HH]], 2.2 * u);
      for (let i = -14; i <= 14; i++) p.stroke([[tcx + i * 0.07 * ta, torsoBot - 0.105 * HH], [tcx + i * 0.072 * ta, torsoBot + 8 * u]], 1.5 * u, "#1b1817");
    } else if (style === "cardigan") {
      for (let i = -12; i <= 12; i++) p.stroke([[tcx + i * 0.085 * ta, y0 - 10 * u], [tcx + i * 0.092 * ta, torsoBot + 8 * u]], 1.3 * u, shade(O.coat, i % 2 ? 1.16 : 0.84));
      // V opening with shirt + tie
      const vp = [[tcx - 0.3 * ta, y0 + 2 * u], [tcx + 0.3 * ta, y0 + 2 * u], [tcx + 0.04 * ta, chin + 0.56 * HH], [tcx - 0.04 * ta, chin + 0.56 * HH]];
      p.poly(vp, O.shirt, 2.8 * u);
      for (const s of [-1, 1]) p.poly([[tcx + s * 0.02 * ta, y0 + 8 * u], [tcx + s * 0.3 * ta, y0 + 0.04 * HH], [tcx + s * 0.2 * ta, chin + 0.24 * HH], [tcx + s * 0.05 * ta, chin + 0.12 * HH]], O.shirt, 2.2 * u);
      p.band([[tcx, y0 + 16 * u], [tcx + u, chin + 0.5 * HH]], O.tie, 5.4 * u, 1.4 * u);
      p.poly([[tcx - 6 * u, y0 + 12 * u], [tcx + 6 * u, y0 + 12 * u], [tcx, y0 + 26 * u]], shade(O.tie, 0.8), 2 * u);
      p.poly([[tcx - 6 * u, chin + 0.5 * HH], [tcx + 6 * u, chin + 0.5 * HH], [tcx, chin + 0.6 * HH]], O.tie, 1.8 * u);
      // button band + buttons
      p.band([[tcx, chin + 0.56 * HH], [tcx + 2 * u, torsoBot + 4 * u]], shade(O.coat, 0.8), 9 * u, 1.8 * u);
      for (let k = 0; k < 4; k++) L_btn(p, tcx + u, chin + (0.64 + k * 0.2) * HH, 4.8 * u, "#4a2f1c", u);
      // patch pockets
      for (const s of [-1, 1]) {
        const px = tcx + s * 0.48 * ta, pw = 0.25 * ta, py = wtY + 0.1 * HH;
        p.poly(rrect(px - pw, py, px + pw, py + 0.24 * HH, 4 * u), shade(O.coat, 0.9), 2.4 * u);
        p.stroke([[px - pw, py + 0.05 * HH], [px + pw, py + 0.05 * HH]], 2 * u, shade(O.coat, 0.62));
      }
      // ribbed hem
      p.poly([[xL - 6 * u, torsoBot - 0.1 * HH], [xR + 6 * u, torsoBot - 0.1 * HH], [xR + 6 * u, torsoBot + 10 * u], [xL - 6 * u, torsoBot + 10 * u]], shade(O.coat, 0.78), 0);
      p.stroke([[xL - 4 * u, torsoBot - 0.1 * HH], [xR + 4 * u, torsoBot - 0.1 * HH]], 2.2 * u);
      for (let i = -15; i <= 15; i++) p.stroke([[tcx + i * 0.066 * ta, torsoBot - 0.095 * HH], [tcx + i * 0.068 * ta, torsoBot + 8 * u]], 1.4 * u, shade(O.coat, 0.55));
    }
    if (style === "tunic") {
      const metal = O.metal || "#c9ced6";
      // high collar + shirt peaks + tie
      p.poly(rrect(tcx - 0.26 * ta, y0 + 2 * u, tcx + 0.26 * ta, y0 + 0.12 * HH, 4 * u), shade(O.coat, 0.76), 2.8 * u);
      for (const s of [-1, 1]) p.poly([[tcx + s * 0.01 * ta, y0 + 4 * u], [tcx + s * 0.12 * ta, y0 + 2 * u], [tcx + s * 0.06 * ta, y0 + 0.12 * HH]], O.shirt, 2 * u);
      p.poly([[tcx - 5 * u, y0 + 10 * u], [tcx + 5 * u, y0 + 10 * u], [tcx, y0 + 22 * u]], O.tie, 1.8 * u);
      p.band([[tcx, y0 + 18 * u], [tcx, chin + 0.26 * HH]], O.tie, 4.6 * u, 1.3 * u);
      // front seam + silver buttons
      p.stroke([[tcx, chin + 0.28 * HH], [tcx + 2 * u, torsoBot + 6 * u]], 1.8 * u, shade(O.coat, 0.6));
      for (let k = 0; k < 5; k++) {
        const by = chin + (0.34 + k * 0.19) * HH, bx = tcx + 12 * u;
        p.ell(bx, by, 4.8 * u, 4.8 * u, metal, 1.8 * u);
        p.dot(bx - 1.4 * u, by - 1.4 * u, 1.4 * u, "#ffffffcc");
      }
      // breast pockets
      for (const s of [-1, 1]) {
        const px = tcx + s * 0.46 * ta, py = chin + 0.44 * HH, pw = 0.18 * ta;
        p.poly(rrect(px - pw, py, px + pw, py + 0.16 * HH, 3 * u), shade(O.coat, 0.86), 2.2 * u);
        p.poly([[px - pw - 2 * u, py], [px - pw - 2 * u, py - 6 * u], [px + pw + 2 * u, py - 6 * u], [px + pw + 2 * u, py], [px, py + 7 * u]], shade(O.coat, 1.04), 2.2 * u);
        p.dot(px, py, 2.8 * u, metal);
      }
      // epaulettes
      for (const s of [-1, 1]) { p.poly([[tcx + s * 0.86 * ta, y0 + 0.07 * HH], [tcx + s * 0.5 * ta, y0 + 0.1 * HH], [tcx + s * 0.52 * ta, y0 + 0.15 * HH], [tcx + s * 0.86 * ta, y0 + 0.12 * HH]], shade(O.coat, 0.8), 2 * u); p.dot(tcx + s * 0.56 * ta, y0 + 0.125 * HH, 2.4 * u, metal); }
      // white belt with silver snake buckle
      p.band([[xL - 4 * u, wtY], [xR + 4 * u, wtY]], "#eeeade", 0.1 * HH, 1.9 * u);
      for (const s of [-1, 1]) p.poly(rrect(tcx + s * 0.42 * ta - 4 * u, wtY - 0.08 * HH, tcx + s * 0.42 * ta + 4 * u, wtY + 0.08 * HH, 2 * u), "#cfc9b8", 1.6 * u);
      p.poly(rrect(tcx - 15 * u, wtY - 0.085 * HH, tcx + 15 * u, wtY + 0.085 * HH, 4 * u), metal, 2.6 * u);
      p.stroke(ellPts(tcx, wtY, 8 * u, 4.5 * u, 0, 300, 0, 14), 2.2 * u, "#6b727c");
      // side seams
      for (const s of [-1, 1]) p.stroke([[tcx + s * 0.8 * ta, chin + 0.2 * HH], [tcx + s * 0.74 * ta, wtY - 0.12 * HH]], 1.8 * u, shade(O.coat, 0.62));
    } else if (style === "cape") {
      // waistcoat + shirt + tie beneath the cape
      p.poly([[tcx - 0.34 * ta, chin + 0.04 * HH], [tcx + 0.34 * ta, chin + 0.04 * HH], [tcx + 0.38 * ta, torsoBot + 4 * u], [tcx - 0.38 * ta, torsoBot + 4 * u]], O.vest, 2.8 * u);
      p.poly([[tcx - 0.16 * ta, y0 + 4 * u], [tcx + 0.16 * ta, y0 + 4 * u], [tcx + 0.03 * ta, chin + 0.52 * HH], [tcx - 0.03 * ta, chin + 0.52 * HH]], O.shirt, 2.6 * u);
      p.band([[tcx, y0 + 14 * u], [tcx, chin + 0.5 * HH]], O.tie, 5.4 * u, 1.4 * u);
      p.poly([[tcx - 6 * u, y0 + 10 * u], [tcx + 6 * u, y0 + 10 * u], [tcx, y0 + 24 * u]], shade(O.tie, 0.82), 2 * u);
      for (let k = 0; k < 4; k++) { p.dot(tcx, chin + (0.66 + k * 0.15) * HH, 3.4 * u, "#d9a845"); p.dot(tcx - u, chin + (0.66 + k * 0.15) * HH - u, 1.2 * u, "#fff0b8"); }
      // watch chain across the waistcoat
      p.stroke(ellPts(tcx + 0.04 * ta, chin + 0.86 * HH, 0.2 * ta, 0.12 * HH, 15, 150, 0, 22), 2.2 * u, "#e0b74a");
      // inverness cape halves over the shoulders
      for (const s of [-1, 1]) {
        const cp = [[tcx + s * 0.98 * ta, y0 + 0.06 * HH], [tcx + s * 0.1 * ta, y0 + 0.03 * HH], [tcx + s * 0.07 * ta, chin + 0.54 * HH], [tcx + s * 0.3 * ta, chin + 0.6 * HH], [tcx + s * 0.44 * ta, chin + 0.52 * HH], [tcx + s * 0.6 * ta, chin + 0.59 * HH], [tcx + s * 0.76 * ta, chin + 0.51 * HH], [tcx + s * 0.9 * ta, chin + 0.55 * HH], [tcx + s * 0.98 * ta, chin + 0.42 * HH]];
        p.gradFill(cp, O.cape, mul(O.cape, SH_CLOTH), light);
        p.clip(cp, () => {
          for (let i = -9; i <= 9; i++) {
            const bx = tcx + s * 0.55 * ta + i * 0.12 * ta;
            p.stroke([[bx, y0], [bx + 0.06 * ta, chin + 0.64 * HH]], 1.4 * u, shade(O.cape, 0.8));
            p.stroke([[bx + 5 * u, y0], [bx + 0.06 * ta + 5 * u, chin + 0.64 * HH]], 1.1 * u, shade(O.cape, 1.16));
          }
          for (let j = 0; j < 5; j++) p.stroke([[tcx - 1.1 * ta, chin + (0.1 + j * 0.12) * HH], [tcx + 1.1 * ta, chin + (0.1 + j * 0.12) * HH + 3 * u]], 1.2 * u, shade(O.cape, 0.78));
        });
        p.poly(cp, null, 2.8 * u);
        // cape collar fold
        const cl = [[tcx + s * 0.04 * ta, y0 + 4 * u], [tcx + s * 0.34 * ta, y0 + 0.02 * HH], [tcx + s * 0.5 * ta, chin + 0.2 * HH], [tcx + s * 0.16 * ta, chin + 0.14 * HH]];
        p.poly(cl, shade(O.cape, 1.1), 2.4 * u);
        p.stroke([[tcx + s * 0.46 * ta, chin + 0.18 * HH], [tcx + s * 0.2 * ta, chin + 0.06 * HH]], 1.6 * u, shade(O.cape, 0.7));
      }
      // coat buttons below the cape
      for (const s of [-1, 1]) L_btn(p, tcx + s * 0.12 * ta, torsoBot - 0.18 * HH, 4.6 * u, "#4a3a2a", u);
      p.stroke([[tcx, chin + 0.62 * HH], [tcx + u, torsoBot + 6 * u]], 1.8 * u, shade(O.coat, 0.64));
    } else if (style === "waistcoat") {
      const ta2 = ta;
      p.gradFill(tp, O.shirt, mul(O.shirt, SH_CLOTH), light);
      // folded collar points
      for (const s of [-1, 1]) p.poly([[tcx + s * 0.02 * ta2, y0 + 6 * u], [tcx + s * 0.34 * ta2, y0 + 0.04 * HH], [tcx + s * 0.24 * ta2, chin + 0.26 * HH], [tcx + s * 0.05 * ta2, chin + 0.14 * HH]], shade(O.shirt, 1.02), 2.4 * u);
      // waistcoat panels either side of the V
      for (const s of [-1, 1]) {
        const wc = [[tcx + s * 0.68 * ta2, y0 + 0.01 * HH], [tcx + s * 0.34 * ta2, y0 + 0.02 * HH], [tcx + s * 0.17 * ta2, chin + 0.3 * HH], [tcx + s * 0.03 * ta2, chin + 0.56 * HH], [tcx + s * 0.03 * ta2, torsoBot + 8 * u], [tcx + s * 1.04 * ta2, torsoBot + 8 * u], [tcx + s * 1.04 * ta2, chin + 0.12 * HH]];
        p.gradFill(wc, O.coat, mul(O.coat, SH_CLOTH), light);
        p.clip(wc, () => {
          for (let i = 0; i < 6; i++) p.stroke([[tcx + s * 0.16 * ta2, chin + (0.34 + i * 0.16) * HH], [tcx + s * 1.05 * ta2, chin + (0.28 + i * 0.16) * HH]], 1.4 * u, shade(O.coat, 0.76));
          p.stroke([[tcx + s * 0.78 * ta2, y0], [tcx + s * 0.7 * ta2, torsoBot]], 1.8 * u, shade(O.coat, 0.64));
        });
        p.poly(wc, null, 2.8 * u);
        // armhole trim
        p.stroke(ellPts(tcx + s * 0.72 * ta2, y0 + 0.2 * HH, 0.16 * ta2, 0.2 * HH, s > 0 ? 260 : 100, s > 0 ? 460 : 300, 0, 14), 2.2 * u, shade(O.coat, 0.55));
      }
      // buttons + pocket welts + watch chain
      for (let k = 0; k < 5; k++) L_btn(p, tcx + 1 * u, chin + (0.6 + k * 0.17) * HH, 4.6 * u, "#d9a845", u);
      for (const s of [-1, 1]) p.band([[tcx + s * 0.28 * ta2, wtY + 0.08 * HH], [tcx + s * 0.62 * ta2, wtY + 0.16 * HH]], shade(O.coat, 0.66), 4 * u, 1.4 * u);
      p.stroke(ellPts(tcx, wtY + 0.02 * HH, 0.28 * ta2, 0.16 * HH, 20, 160, 0, 22), 2.4 * u, "#e6bd4e");
      p.stroke(ellPts(tcx, wtY + 0.02 * HH, 0.28 * ta2, 0.16 * HH + 3 * u, 28, 152, 0, 22), 1 * u, "#8a6a1e");
      // pointed waistcoat hem
      for (const s of [-1, 1]) p.poly([[tcx, torsoBot - 6 * u], [tcx + s * 0.2 * ta2, torsoBot + 4 * u], [tcx + s * 0.03 * ta2, torsoBot + 8 * u]], shade(O.coat, 0.86), 2.2 * u);
    } else if (style === "lady") {
      // big cream collar
      for (const s of [-1, 1]) {
        const cl = [[tcx + s * 0.66 * ta, y0 + 0.02 * HH], [tcx + s * 0.12 * ta, y0 + 0.07 * HH], [tcx + s * 0.02 * ta, chin + 0.34 * HH], [tcx + s * 0.36 * ta, chin + 0.32 * HH], [tcx + s * 0.66 * ta, chin + 0.14 * HH]];
        p.gradFill(cl, O.collar, mul(O.collar, [0.86, 0.84, 0.8]), light);
        p.poly(cl, null, 2.8 * u);
        p.stroke([[tcx + s * 0.6 * ta, chin + 0.14 * HH], [tcx + s * 0.32 * ta, chin + 0.24 * HH]], 1.8 * u, shade(O.collar, 0.74));
      }
      // soft bust seams
      for (const s of [-1, 1]) p.arc(tcx + s * 0.36 * ta, chin + 0.46 * HH, 0.3 * ta, 0.15 * HH, s > 0 ? 200 : 260, s > 0 ? 280 : 340, 2 * u, shade(O.coat, 0.82));
      // double-breasted cream buttons
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) L_btn(p, tcx + s * 0.2 * ta, chin + (0.54 + k * 0.18) * HH, 4.8 * u, O.collar, u);
      p.stroke([[tcx, chin + 0.36 * HH], [tcx + 1 * u, torsoBot + 8 * u]], 1.8 * u, shade(O.coat, 0.72));
      // waist belt + buckle
      p.band([[xL - 4 * u, wtY], [xR + 4 * u, wtY]], shade(O.coat, 0.6), 0.085 * HH, 1.8 * u);
      p.poly(rrect(tcx - 12 * u, wtY - 0.065 * HH, tcx + 12 * u, wtY + 0.065 * HH, 3 * u), "#f0d488", 2.4 * u);
      p.poly(rrect(tcx - 5 * u, wtY - 0.03 * HH, tcx + 5 * u, wtY + 0.03 * HH, 1.5 * u), shade(O.coat, 0.6), 1.5 * u);
      // hip pocket welts
      for (const s of [-1, 1]) p.band([[tcx + s * 0.34 * ta, wtY + 0.14 * HH], [tcx + s * 0.66 * ta, wtY + 0.1 * HH]], O.collar, 3.4 * u, 1.4 * u);
    }
  });
  p.inkRing(tp, ow, thick);
  // ---- arms that pass in front of the torso ----
  for (const a of arms) if (a.front) drawArm(a);

  // ---- held accessories (torso frame) ----
  const poses = [eL, eR];
  const pickHand = (pref) => { for (const name of pref) { const i = poses.indexOf(name); if (i >= 0) return i; } return 1; };
  const held = (pref) => { const i = pickHand(pref); return { s: i ? 1 : -1, hx: arms[i].pts[2][0], hy: arms[i].pts[2][1], pose: poses[i] }; };
  if (acc === "walkie") {
    const { s, hx, hy } = held(["cheek", "phone", "up", "hold", "point"]);
    const bx = hx + s * 6 * u, by = hy - 12 * u, R = (pts) => L_turn(pts, -10 * s, hx, hy);
    // antenna + knob
    const ab = R([[bx + s * 8 * u, by - 22 * u], [bx + s * 11 * u, by - 62 * u]]);
    p.stroke(ab, 6.4 * u, INK); p.stroke(ab, 3.2 * u, "#1a1b20");
    p.dot(ab[1][0], ab[1][1], 4.4 * u, INK); p.dot(ab[1][0], ab[1][1], 2.6 * u, "#4a4c55");
    const body = R(rrect(bx - 13 * u, by - 26 * u, bx + 13 * u, by + 24 * u, 5 * u));
    p.gradFill(body, "#3a3c44", "#1e1f25", light, 0.2);
    p.clip(body, () => {
      p.poly(R([[bx - 14 * u, by - 27 * u], [bx + 14 * u, by - 27 * u], [bx + 14 * u, by - 15 * u], [bx - 14 * u, by - 15 * u]]), "#26282e", 0);
      for (let k = 0; k < 5; k++) p.stroke(R([[bx - 7 * u, by - 17 * u + k * 5 * u], [bx + 7 * u, by - 18 * u + k * 5 * u]]), 2 * u, "#7c7f88");
      p.poly(R(rrect(bx - 6 * u, by + 10 * u, bx + 6 * u, by + 18 * u, 2 * u)), "#8a1f24", 0);
    });
    p.inkRing(body, ow * 0.72, thick);
    // side push-to-talk + dial
    p.poly(R(rrect(bx + s * 11 * u, by - 4 * u, bx + s * 17 * u, by + 6 * u, 2 * u)), "#55575f", 2 * u);
    const dial = R([[bx, by + 1 * u]])[0];
    p.ell(dial[0], dial[1], 5.5 * u, 5.5 * u, "#202127", 2 * u);
    p.dot(dial[0] + (s < 0 ? 2 * u : -2 * u), dial[1] - 2.5 * u, 1.6 * u, "#ff5a4a");
    p.dot(hx + s * 2 * u, hy + 2 * u, 5.5 * u);
  } else if (acc === "sack" || acc === "bottle") {
    const { s, hx, hy } = held(["hold", "cuffs", "belly", "hang"]);
    const bx = hx + s * 2 * u, by = hy + 34 * u;
    const body = blobPts(bx, by, { a: 23 * u, b: 24 * u, nTop: 2.1, nBot: 2.2, egg: 0.14, asym: 0, rot: rad(s * 8), noise: 0.03, seed: 21 });
    p.shadedFill(body, "#cda764", mul("#cda764", [0.66, 0.62, 0.6]), light, 23 * u);
    p.clip(body, () => {
      for (const k of [-1, 0, 1]) p.stroke([[bx + k * 9 * u - s * 4 * u, by - 20 * u], [bx + k * 9 * u + s * 3 * u, by - 8 * u]], 2.2 * u, "#8a6a3a");
      p.stroke([[bx - 18 * u, by + 10 * u], [bx + 16 * u, by + 13 * u]], 1.8 * u, "#a07d45");
    });
    p.inkRing(body, ow * 0.9, thick);
    // gathered neck under the fist
    p.poly([[bx - 8 * u, hy + 16 * u], [bx + 8 * u, hy + 16 * u], [bx + 5 * u, hy + 5 * u], [bx - 5 * u, hy + 5 * u]], "#b8914f", 2.4 * u);
    p.stroke([[bx - 9.5 * u, hy + 8 * u], [bx + 9.5 * u, hy + 8 * u]], 3.4 * u, "#6b4a24");
    p.stroke([[bx - 9.5 * u, hy + 8 * u], [bx + 9.5 * u, hy + 8 * u]], 1.4 * u, "#e6c98a");
    L_pound(p, bx, by + 2 * u, 10.5 * u, "#4f3318");
    p.dot(hx, hy, 5.5 * u);
  } else if (acc === "umbrella") {
    const { s, hx, hy } = held(["hold", "belly", "hang"]);
    const ux = hx + s * 1 * u, top = hy - 20 * u, tip = Math.min(sole - 8 * u, hy + 0.7 * HH + 150 * u), L = tip - top, wmax = 10.5 * u;
    // crook handle
    const crook = [[ux, top], [ux, top - 16 * u], [ux + s * 4 * u, top - 27 * u], [ux + s * 14 * u, top - 30 * u], [ux + s * 21 * u, top - 22 * u]];
    p.stroke(crook, 8.4 * u, INK); p.stroke(crook, 4.8 * u, "#6b4528"); p.stroke(crook, 1.6 * u, "#9a6c44");
    // folded canopy
    const can = [[ux - 3 * u, top], [ux + 3 * u, top], [ux + wmax, top + 0.2 * L], [ux + wmax * 0.72, top + 0.72 * L], [ux + 4 * u, tip], [ux - 4 * u, tip], [ux - wmax * 0.72, top + 0.72 * L], [ux - wmax, top + 0.2 * L]];
    p.gradFill(can, "#24222a", "#0f0e12", light);
    p.clip(can, () => {
      p.stroke([[ux, top + 4 * u], [ux, tip]], 1.8 * u, "#45424e");
      p.stroke([[ux - wmax * 0.5, top + 0.24 * L], [ux - 3 * u, tip - 8 * u]], 1.5 * u, "#3a3742");
      p.stroke([[ux + wmax * 0.5, top + 0.24 * L], [ux + 3 * u, tip - 8 * u]], 1.5 * u, "#3a3742");
      p.stroke([[ux - wmax, top + 0.2 * L], [ux + wmax, top + 0.2 * L]], 3 * u, "#4b4854");
    });
    p.inkRing(can, ow * 0.85, thick);
    p.stroke([[ux, tip - 2 * u], [ux, tip + 12 * u]], 4.4 * u, INK); p.stroke([[ux, tip - 2 * u], [ux, tip + 10 * u]], 2.2 * u, "#b9bec6");
    p.dot(hx, hy, 5.5 * u);
  } else if (acc === "keys") {
    const { s, hx, hy } = held(["hold", "belly", "cuffs", "hang"]);
    p.stroke(ellPts(hx, hy + 14 * u, 6.5 * u, 8 * u, 0, 360, 0, 20), 3 * u, INK);
    p.stroke(ellPts(hx, hy + 14 * u, 6.5 * u, 8 * u, 0, 360, 0, 20), 1.6 * u, "#c9ced6");
    for (const [dx, dy, kr] of [[-7, 36, -14], [1, 42, -3], [8, 38, 12]]) {
      const k0 = [hx + dx * 0.5 * u, hy + 20 * u], k1 = [hx + dx * u, hy + dy * u], kp = L_turn([k1], kr * s, k1[0], k1[1])[0];
      for (const [col, w] of [[INK, 4.6 * u], ["#c9a83f", 2.6 * u]]) { p.stroke([k0, k1], w, col); }
      const dir = [k1[0] - k0[0], k1[1] - k0[1]], dl = Math.hypot(dir[0], dir[1]) || 1, nx = -dir[1] / dl, ny = dir[0] / dl;
      for (const k of [0.7, 0.86]) {
        const bx = k0[0] + dir[0] * k, by = k0[1] + dir[1] * k, bd = 5.5 * u * s;
        p.stroke([[bx, by], [bx + nx * bd + dir[0] * 2 * u, by + ny * bd + dir[1] * 2 * u]], 3.6 * u, INK);
        p.stroke([[bx, by], [bx + nx * bd - dir[0] * 0.5 * u, by + ny * bd - dir[1] * 0.5 * u]], 2 * u, "#c9a83f");
      }
    }
    p.dot(hx, hy, 5.5 * u);
  } else if (acc === "lease") {
    const { s, hx, hy } = held(["hold", "up", "point", "cheek"]);
    const rot = -7 * s, P2 = (pts) => L_turn(pts, rot, hx, hy);
    const paper = P2(rrect(hx - 16 * u, hy - 56 * u, hx + 16 * u, hy + 8 * u, 3 * u));
    p.gradFill(paper, "#f7f2e4", "#cfc6b2", light);
    p.clip(paper, () => {
      for (let k = 0; k < 6; k++) { const yy = hy - 46 * u + k * 7 * u, x1 = k === 0 ? 6 : k === 5 ? 2 : 11; p.stroke(P2([[hx - 10 * u, yy], [hx + x1 * u, yy]]), 2.4 * u, "#6d675e"); }
      p.stroke(P2([[hx - 16 * u, hy - 33 * u], [hx + 16 * u, hy - 33 * u]]), 1.6 * u, "#b9b1a0");
    });
    p.poly(paper, null, 2.8 * u);
    // rolled top with a red ribbon and wax seal
    const roll = P2(ellPts(hx, hy - 56 * u, 16 * u, 5.5 * u, 0, 360, 0, 26));
    p.poly(roll, "#efe9d8", 2.6 * u);
    p.stroke(P2(ellPts(hx, hy - 56 * u, 7 * u, 2.4 * u, 0, 300, 0, 16)), 1.6 * u, "#8e8778");
    p.band(P2([[hx - 16 * u, hy - 49 * u], [hx + 16 * u, hy - 49 * u]]), "#a8282e", 5 * u, 1.4 * u);
    const seal = P2([[hx + 6 * u, hy - 12 * u]])[0];
    p.ell(seal[0], seal[1], 7 * u, 7 * u, "#b02a30", 2 * u); p.dot(seal[0] - 2 * u, seal[1] - 2 * u, 1.8 * u, "#e07a80");
    p.dot(hx, hy + 2 * u, 5.5 * u);
  }

  // ---- head ----
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  const Ah = tilt + headTilt;
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  // ---- head: ears, hair mass, face, hats, glasses ----
  const crown = hc - H.b, hairC = O.hair || "#2b211c", hairS = O.hairStyle || "short";
  const arcPts = (ax, ay, rx2, ry2, a0, a1, n = 24) => {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = rad(a0 + ((a1 - a0) * i) / n); out.push([ax + Math.cos(a) * rx2, ay + Math.sin(a) * ry2]); }
    return out;
  };
  if (!isWoman) for (const s of [-1, 1]) {
    p.ell(cx + s * H.a * 0.99, hc + 0.12 * HH, 6.2 * u, 10.5 * u, shade(skin, 0.94), 3 * u);
    p.arc(cx + s * H.a * 0.99, hc + 0.12 * HH, 3 * u, 5 * u, s > 0 ? 250 : 290, s > 0 ? 470 : 430, 1.6 * u, shade(skin, 0.8));
  }
  if (hairS === "bouffant") {
    const bf = blobPts(cx, crown + 0.34 * HH, { a: H.a * 1.26, b: H.b * 1.0, nTop: 2.1, nBot: 2.5, egg: 0.1, asym: 0.06 * facing, rot: 0, noise: 0.02, seed: seed + 31 });
    p.shadedFill(bf, hairC, mul(hairC, SH_CLOTH), light, H.a * 1.2);
    p.poly(bf, null, 3.4 * u);
  } else if (hairS === "perm" || hairS === "curly") {
    const halo = blobPts(cx, hc - 0.02 * HH, { a: H.a * 1.1, b: H.b * 1.06, nTop: 2.1, nBot: 2.4, egg: 0.06, asym: 0.03 * facing, rot: 0, noise: 0.03, seed: seed + 9 });
    p.poly(halo, hairC, 3.4 * u);
  }
  const hp = blobPts(cx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  {
    const hairline = hairS === "slick" ? 0.30 : hairS === "short" ? 0.36 : hairS === "thin" ? 0.42 : hairS === "bald" ? 0.5 : 0.28;
    const hl = hc - hairline * HH;
    if (hairS !== "bald" && hairS !== "bouffant") {
      const top = arcPts(cx, hc, H.a * 1.02, H.b * 1.03, 178, 362, 22);
      const edge = [];
      for (let i = 0; i <= 9; i++) {
        const t = i / 9, x = cx + H.a * 1.02 * (1 - 2 * t);
        const wav = (hairS === "curly" || hairS === "perm" ? 3.2 : 1.6) * u * Math.sin(t * Math.PI * (hairS === "curly" ? 7 : 3));
        edge.push([x, hl + wav + (hairS === "slick" ? 3 * u * t : 0)]);
      }
      const shape = [...top, ...edge];
      p.shadedFill(shape, hairC, mul(hairC, SH_CLOTH), light, H.a);
      p.poly(shape, null, 3.2 * u);
      if (hairS === "slick") {
        p.stroke([[cx - H.a * 0.5, hc - 0.42 * HH], [cx - H.a * 0.1, hc - 0.55 * HH], [cx + H.a * 0.42, hc - 0.46 * HH]], 4.2 * u, shade(hairC, 1.9));
        p.stroke([[cx - H.a * 0.72, hc - 0.16 * HH], [cx - H.a * 0.94, hc + 0.02 * HH]], 2.6 * u, shade(hairC, 1.4));
        p.stroke([[cx - H.a * 0.2, hc - 0.62 * HH], [cx + H.a * 0.2, hc - 0.63 * HH]], 2.2 * u, shade(hairC, 1.7));
      } else if (hairS === "perm" || hairS === "curly") {
        for (let k = 0; k < 14; k++) {
          const a = rad(188 + k * 12.6), rr = 0.62 + rnd(seed + 17, k) * 0.4;
          p.ell(cx + Math.cos(a) * H.a * rr, hc + Math.sin(a) * H.b * rr, 4.6 * u, 4.2 * u, shade(hairC, 1.25 + rnd(seed + 19, k) * 0.5), 1.4 * u);
        }
      } else if (hairS === "short") {
        for (let k = -3; k <= 3; k++) p.stroke([[cx + k * 9 * u, hc - 0.5 * HH], [cx + k * 11 * u, hc - 0.36 * HH]], 1.6 * u, shade(hairC, 1.5));
      } else if (hairS === "thin") {
        p.stroke([[cx - H.a * 0.6, hc - 0.42 * HH], [cx - H.a * 0.2, hc - 0.5 * HH]], 2.4 * u, shade(hairC, 1.5));
        p.stroke([[cx + H.a * 0.2, hc - 0.5 * HH], [cx + H.a * 0.62, hc - 0.44 * HH]], 2.2 * u, shade(hairC, 1.5));
        p.ell(cx + H.a * 0.1, hc - 0.62 * HH, 12 * u, 5 * u, "#ffffff55", 0);
      }
    } else if (hairS === "bald") {
      p.ell(cx - H.a * 0.16, hc - 0.5 * HH, 14 * u, 6 * u, "#ffffff66", 0);
      for (const s of [-1, 1]) p.poly([[cx + s * H.a * 0.9, hc - 0.08 * HH], [cx + s * H.a * 1.02, hc - 0.3 * HH], [cx + s * H.a * 1.02, hc + 0.18 * HH], [cx + s * H.a * 0.88, hc + 0.2 * HH]], hairC, 2.4 * u);
    } else if (hairS === "bouffant") {
      const sweep = [[cx - H.a * 1.12, hc + 0.02 * HH], [cx - H.a * 0.96, hc - 0.5 * HH], [cx - H.a * 0.2, hc - 0.78 * HH], [cx + H.a * 0.72, hc - 0.66 * HH], [cx + H.a * 1.06, hc - 0.2 * HH], [cx + H.a * 0.96, hc + 0.06 * HH], [cx + H.a * 0.5, hc - 0.34 * HH], [cx - H.a * 0.3, hc - 0.42 * HH], [cx - H.a * 0.8, hc - 0.14 * HH]];
      p.shadedFill(sweep, hairC, mul(hairC, SH_CLOTH), light, H.a);
      p.poly(sweep, null, 3.2 * u);
      p.stroke([[cx - H.a * 0.5, hc - 0.6 * HH], [cx + H.a * 0.1, hc - 0.7 * HH], [cx + H.a * 0.62, hc - 0.52 * HH]], 3.6 * u, shade(hairC, 1.6));
    }
  }
  if (O.sideburn && hairS !== "bald") for (const s of [-1, 1]) {
    p.poly([[cx + s * H.a * 0.94, hc - 0.16 * HH], [cx + s * H.a * 1.0, hc - 0.02 * HH], [cx + s * H.a * 0.9, hc + 0.2 * HH], [cx + s * H.a * 0.84, hc + 0.06 * HH]], O.sideburn, 2 * u);
  }
  if (O.hat === "flatcap") {
    const capC = O.cap || "#77787f";
    const cap = [[cx - H.a * 1.06, hc - 0.24 * HH], [cx - H.a * 0.98, hc - 0.62 * HH], [cx - H.a * 0.2, hc - 0.82 * HH], [cx + H.a * 0.7, hc - 0.7 * HH], [cx + H.a * 1.04, hc - 0.36 * HH], [cx + H.a * 1.16, hc - 0.24 * HH]];
    p.shadedFill(cap, capC, mul(capC, SH_CLOTH), light, H.a);
    p.poly(cap, null, 3.4 * u);
    p.poly([[cx - H.a * 1.18, hc - 0.22 * HH], [cx + H.a * 1.2, hc - 0.24 * HH], [cx + H.a * 1.1, hc - 0.08 * HH], [cx - H.a * 1.1, hc - 0.06 * HH]], shade(capC, 0.82), 3 * u);
    p.stroke([[cx - H.a * 0.5, hc - 0.62 * HH], [cx + H.a * 0.2, hc - 0.72 * HH]], 3 * u, shade(capC, 1.4));
    p.dot(cx, hc - 0.7 * HH, 4 * u, shade(capC, 0.7));
  } else if (O.hat === "custodian") {
    const dome = [[cx - H.a * 1.04, hc - 0.1 * HH], [cx - H.a * 0.94, hc - 0.86 * HH], [cx - H.a * 0.2, hc - 1.1 * HH], [cx + H.a * 0.66, hc - 0.96 * HH], [cx + H.a * 0.96, hc - 0.28 * HH], [cx + H.a * 1.02, hc - 0.1 * HH]];
    p.shadedFill(dome, "#2b3a5c", "#151d2e", light, H.a);
    p.poly(dome, null, 3.6 * u);
    p.poly([[cx - H.a * 0.12, hc - 1.12 * HH], [cx + H.a * 0.12, hc - 1.12 * HH], [cx + H.a * 0.14, hc - 0.2 * HH], [cx - H.a * 0.14, hc - 0.2 * HH]], "#202c46", 2.4 * u);
    p.poly([[cx - H.a * 1.1, hc - 0.12 * HH], [cx + H.a * 1.1, hc - 0.14 * HH], [cx + H.a * 1.02, hc + 0.06 * HH], [cx - H.a * 1.02, hc + 0.08 * HH]], "#141a28", 3 * u);
    p.ell(cx, hc - 0.62 * HH, 11 * u, 12 * u, "#c9ced6", 2.4 * u);
    p.dot(cx, hc - 0.62 * HH, 5 * u, "#c9a24a");
    p.stroke([[cx - H.a * 0.72, hc - 0.42 * HH], [cx + H.a * 0.7, hc - 0.46 * HH]], 2.2 * u, "#c9ced6");
  } else if (O.hat === "deerstalker") {
    const cap = [[cx - H.a * 1.08, hc - 0.18 * HH], [cx - H.a * 0.92, hc - 0.72 * HH], [cx - H.a * 0.1, hc - 0.92 * HH], [cx + H.a * 0.74, hc - 0.76 * HH], [cx + H.a * 1.06, hc - 0.3 * HH], [cx + H.a * 1.1, hc - 0.18 * HH]];
    p.shadedFill(cap, "#9a7f5c", "#6b5640", light, H.a);
    p.poly(cap, null, 3.4 * u);
    for (let k = -2; k <= 2; k++) p.stroke([[cx + k * 16 * u, hc - 0.86 * HH], [cx + k * 20 * u, hc - 0.24 * HH]], 1.8 * u, "#6b5640");
    p.poly([[cx - H.a * 1.16, hc - 0.2 * HH], [cx + H.a * 1.18, hc - 0.22 * HH], [cx + H.a * 1.06, hc - 0.06 * HH], [cx - H.a * 1.04, hc - 0.04 * HH]], "#8a6f4e", 3 * u);
    for (const s of [-1, 1]) {
      p.poly([[cx + s * H.a * 0.94, hc - 0.34 * HH], [cx + s * H.a * 1.2, hc - 0.5 * HH], [cx + s * H.a * 1.16, hc + 0.18 * HH], [cx + s * H.a * 0.94, hc + 0.06 * HH]], "#8a6f4e", 2.6 * u);
      p.stroke([[cx + s * H.a * 1.02, hc - 0.46 * HH], [cx + s * H.a * 1.06, hc + 0.16 * HH]], 1.8 * u, "#6b5640");
    }
    p.poly([[cx - 14 * u, hc - 0.96 * HH], [cx + 14 * u, hc - 0.96 * HH], [cx + 10 * u, hc - 0.72 * HH], [cx - 10 * u, hc - 0.72 * HH]], "#6b5640", 2.4 * u);
  }
  const brim = !!O.hat;
  faceFront(p, cx, hc, W, expr, facing, look, lid, brim, skin, O.moustache, O.stout);
  if (O.glasses) {
    const fx = cx + 7 * u * facing, ex = 13 * u;
    for (const s of [-1, 1]) {
      p.poly(rrect(fx + s * ex - 10 * u, hc - 10 * u, fx + s * ex + 10 * u, hc + 9 * u, 4 * u), "#dfe8ee44", 2.4 * u);
      p.stroke([[fx + s * ex - 9 * u, hc - 6 * u], [fx + s * ex + 2 * u, hc - 8 * u]], 1.4 * u, "#ffffff88");
    }
    p.stroke([[fx - 3 * u, hc - 2 * u], [fx + 3 * u, hc - 2 * u]], 2.2 * u, "#2b2f36");
    for (const s of [-1, 1]) p.stroke([[fx + s * 23 * u, hc - 3 * u], [cx + s * H.a * 0.96, hc - 1 * u]], 2 * u, "#2b2f36");
  }
  // ---- grime: mud on cheeks, brow, hands and coat (diggers, haulers) ----
  if (dirt > 0) {
    const d = Math.min(1, dirt), rnd = (i) => Math.abs(Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453) % 1;
    const face = [[-0.52, 0.16, 15, 8], [0.56, 0.3, 12, 7], [-0.1, -0.62, 17, 6], [0.34, 0.62, 11, 6], [-0.7, -0.28, 9, 5]];
    face.forEach(([fx, fy, rx, ry], i) => {
      p.g.save(); p.g.globalAlpha = 0.42 * d;
      p.ell(cx + fx * H.a + (rnd(i) - 0.5) * 8 * u, hc + fy * HH, rx * u * (0.8 + rnd(i + 9) * 0.5), ry * u, "#5a4326", 0);
      p.g.restore();
    });
    const cloth = [[-0.46, 0.5, 22, 11], [0.34, 0.9, 16, 9], [0.6, 0.24, 20, 10], [-0.16, 1.16, 13, 8], [0.02, 0.36, 15, 7]];
    cloth.forEach(([fx, fy, rx, ry], i) => {
      p.g.save(); p.g.globalAlpha = 0.38 * d;
      p.ell(tcx + fx * T.a, torsoBot - fy * HH, rx * u, ry * u, "#4a3620", 0);
      p.g.restore();
    });
    for (const a of arms) {
      const [ax, ay] = a.pts[2];
      p.g.save(); p.g.globalAlpha = 0.5 * d; p.dot(ax, ay, 6 * u, "#513b22"); p.g.restore();
    }
  }
  p.rot = null;
};
