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
    bob = 0, light = rad(-120), step = 0, acc = null, wv = 0 } = opts;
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
  p.rot = null;
};
