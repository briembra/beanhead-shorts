// Baker Street world: five sets 100 m apart on x (street 0, shop 100, vault 200, tunnel 300, radio 400).
// Hero props come from Blender (models.js); everything else is toon-shaded boxes + canvas textures.
import { MODELS } from './models.js';

export function buildWorld(ctx) {
  const { THREE, scene, toon, add, box, tbox, P, T } = ctx;
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const rng = (seed) => { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  const cm = (c, rx = 1, ry = 1, color = '#ffffff') => toon({ map: P.tex(c, rx, ry), color });
  const em = (c, rx = 1, ry = 1, color = '#ffffff') => new THREE.MeshBasicMaterial({ map: P.tex(c, rx, ry), color, fog: false });
  const g = { models: {}, anim: {}, OX: { street: 0, shop: 100, vault: 200, tunnel: 300, radio: 400 } };
  const clouds = [];

  // ---------- shared painters ----------
  const brickC = (seed = 1, hue = 12, sat = 38, lig = 36, mort = '#c7bba6', bw = 46, bh = 18, w = 512, h = 512) => {
    const [c, x] = cv(w, h), r = rng(seed);
    x.fillStyle = mort; x.fillRect(0, 0, w, h);
    for (let j = 0; j < h / bh; j++) {
      const off = (j % 2) * bw / 2;
      for (let i = -1; i < w / bw + 1; i++) {
        x.fillStyle = `hsl(${hue + (r() - .5) * 12},${sat + (r() - .5) * 14}%,${lig + (r() - .5) * 12}%)`;
        x.fillRect(i * bw + off + 1, j * bh + 1, bw - 2, bh - 2);
        if (r() < .25) { x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(i * bw + off + 2, j * bh + 2, bw - 4, 4); }
      }
    }
    return cm(c);
  };
  const signC = (lines, opt = {}) => {
    const { w = 1024, h = 256, bg = '#e9dfc8', fg = '#2a221c', font = 'bold 110px Georgia', border = null, sub = null, lines2 = [] } = opt;
    const [c, x] = cv(w, h);
    if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); }
    if (border) { x.strokeStyle = border; x.lineWidth = 14; x.strokeRect(12, 12, w - 24, h - 24); }
    x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font;
    const arr = Array.isArray(lines) ? lines : [lines];
    arr.forEach((s, i) => x.fillText(s, w / 2, h / 2 + (i - (arr.length - 1) / 2) * (opt.lh || h * 0.5)));
    if (sub) { x.font = opt.subFont || 'bold 44px Georgia'; x.fillText(sub, w / 2, h * 0.82); }
    if (lines2.length) { x.font = opt.subFont || 'bold 38px Georgia'; lines2.forEach((s, i) => x.fillText(s, w / 2, h * 0.5 + 70 + i * 44)); }
    return c;
  };
  const winC = (cols = 3, rows = 4, lit = 0.5, seed = 1, frame = '#2a2622', glass = '#ffd27a', dark = '#1d2433') => {
    const [c, x] = cv(256, 320), r = rng(seed);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const ww = 256 / cols, hh = 320 / rows, px = i * ww + 8, py = j * hh + 10, pw = ww - 16, ph = hh - 20;
      x.fillStyle = frame; x.fillRect(px - 5, py - 5, pw + 10, ph + 10);
      const on = r() < lit;
      const gr = x.createLinearGradient(px, py, px, py + ph);
      gr.addColorStop(0, on ? glass : dark); gr.addColorStop(1, on ? '#e08a3a' : '#141a26');
      x.fillStyle = gr; x.fillRect(px, py, pw, ph);
      x.strokeStyle = frame; x.lineWidth = 5; x.beginPath(); x.moveTo(px + pw / 2, py); x.lineTo(px + pw / 2, py + ph); x.moveTo(px, py + ph / 2); x.lineTo(px + pw, py + ph / 2); x.stroke();
      if (!on) { x.fillStyle = 'rgba(130,160,200,.14)'; x.beginPath(); x.moveTo(px, py + ph); x.lineTo(px + pw * .55, py); x.lineTo(px + pw * .8, py); x.lineTo(px + pw * .25, py + ph); x.fill(); }
    }
    return cm(c);
  };
  const asphaltC = () => {
    const [c, x] = cv(256, 256), r = rng(77); x.fillStyle = '#3a3d44'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1400; i++) { x.fillStyle = r() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.12)'; x.fillRect(r() * 256, r() * 256, 2, 2); }
    return cm(c, 12, 12);
  };
  const woodC = (seed = 1, hue = 30, lig = 40) => {
    const [c, x] = cv(256, 256), r = rng(seed);
    for (let j = 0; j < 8; j++) { x.fillStyle = `hsl(${hue + (r() - .5) * 8},42%,${lig + (r() - .5) * 12}%)`; x.fillRect(0, j * 32, 256, 31); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, j * 32 + 30, 256, 2); }
    return cm(c, 1, 2);
  };

  // ---------- model loader ----------
  const model = (name, opts = {}) => {
    const grp = new THREE.Group();
    for (const part of MODELS[name].parts) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(part.p, 3));
      const n = part.nx.length, nr = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { nr[i * 3] = part.nx[i]; nr[i * 3 + 1] = part.ny[i]; nr[i * 3 + 2] = part.nz[i]; }
      geo.setAttribute('normal', new THREE.BufferAttribute(nr, 3));
      geo.setIndex(part.i);
      const mat = toon({ color: part.c, emissive: part.c, emissiveIntensity: opts.glow && part.c === '#f2e4a8' ? 0.9 : 0 });
      const m = new THREE.Mesh(geo, mat); m.castShadow = opts.cast !== false; m.receiveShadow = true; grp.add(m);
    }
    return grp;
  };
  const pointLight = (parent, x, y, z, col, inten, dist = 14) => { const l = new THREE.PointLight(col, inten, dist, 1.6); l.position.set(x, y, z); parent.add(l); return l; };

  // =====================================================================
  // 1. STREET (x = 0)  — Lloyd's Bank, Baker Street, 1971
  // =====================================================================
  const st = new THREE.Group(); st.position.x = g.OX.street; scene.add(st); g.street = st;
  const stM = {
    road: asphaltC(), pave: cm(P.stone(31, 38, 8, 72, 96, 48)), kerb: toon({ color: '#8d8779' }),
    stone: cm(P.stone(41, 38, 16, 74, 128, 64)), stoneD: cm(P.stone(42, 36, 14, 60, 128, 64)),
    brickA: brickC(11, 12, 40, 38, '#c9bda8'), brickB: brickC(12, 8, 34, 33, '#c4b8a4'), brickC1: brickC(13, 16, 42, 36, '#cfc3ad'),
    slate: toon({ color: '#39414c' }), wooden: toon({ color: '#d6c7a4' }), iron: toon({ color: '#22262c' }),
    doorG: toon({ color: '#1f4a3a' }), brass: toon({ color: '#c9a24a', emissive: '#6a4a10', emissiveIntensity: .25 }),
    trim: toon({ color: '#e8dfcb' }), dark: toon({ color: '#1a1d22' }), roofB: toon({ color: '#4a433c' }),
    warm: new THREE.MeshBasicMaterial({ color: '#ffd68a', fog: false }),
  };
  // ground
  { const road = add(new THREE.PlaneGeometry(90, 34), stM.road, 0, 0, 5, st, { cast: false }); road.rotation.x = -Math.PI / 2;
    add(tbox(90, .16, 6.4, 2.2), stM.pave, 0, .08, -1.9, st, { cast: false });
    add(tbox(90, .24, .34, 1), stM.kerb, 0, .1, 1.42, st, { cast: false });
    add(tbox(90, .02, 5.6, 2), toon({ color: '#c9c2b2' }), 0, .165, -1.9, st, { cast: false });
  }
  // hero bank facade centred x=0, front z=-5
  { const FZ = -5;
    add(tbox(13.4, 9.2, .5, 2.6), stM.stone, 0, 4.6, FZ - .25, st);
    add(tbox(14.2, .5, 1.1, 2), stM.trim, 0, 9.3, FZ + .05, st);
    add(tbox(14.8, .28, 1.5, 2), stM.trim, 0, 9.66, FZ + .1, st);
    add(tbox(11.6, 1.9, .8, 2), stM.stone, 0, 10.6, FZ - .3, st);
    add(tbox(12.2, .24, 1.0, 2), stM.trim, 0, 11.62, FZ - .3, st);
    // roof + chimneys
    add(tbox(11, 2.4, 3.4, 2), stM.slate, 0, 11.0, FZ - 2.0, st).rotation.x = 0.28;
    for (const sx of [-4.5, 4.4]) { add(box(.8, 2.2, .8), stM.brickB, sx, 12.2, FZ - 2.6, st); for (const dx of [-.2, .2]) add(new THREE.CylinderGeometry(.11, .13, .55, 10), toon({ color: '#b0603e' }), sx + dx, 13.5, FZ - 2.6, st); }
    // frieze + signs
    add(tbox(12.6, .95, .14, 1.5), stM.trim, 0, 6.45, FZ + .06, st);
    const bankSign = add(new THREE.PlaneGeometry(10.6, .78), cm(signC('LLOYD’S BANK', { w: 1400, h: 130, bg: '#e2d8c2', fg: '#2b2620', font: 'bold 92px Georgia' })), 0, 6.45, FZ + .14, st, { cast: false });
    bankSign.userData.ndSkip = false;
    // pilasters
    for (const px of [-6.1, -3.1, 3.1, 6.1]) { add(tbox(.72, 5.75, .42, 2), stM.stone, px, 3.25, FZ + .16, st); add(tbox(1.0, .34, .62, 1.5), stM.trim, px, 6.05, FZ + .22, st); add(tbox(1.0, .32, .62, 1.5), stM.stoneD, px, .62, FZ + .22, st); }
    add(tbox(8.6, .34, .6, 2), stM.trim, 0, 6.02, FZ + .22, st); // lintel over doors
    // door recess (dark) + arch
    add(tbox(2.7, 3.5, .3, 1), stM.dark, 0, 2.35, FZ + .07, st);
    const arch = add(new THREE.TorusGeometry(1.32, .24, 10, 22, Math.PI), stM.trim, 0, 3.95, FZ + .26, st); arch.castShadow = true;
    // two green doors
    for (const s of [-1, 1]) {
      const dx = s * .64, dg = new THREE.Group(); dg.position.set(dx, 2.05, FZ + .2); dg.rotation.y = s * -0.06; st.add(dg);
      add(box(1.22, 3.5, .14), stM.doorG, 0, 0, 0, dg);
      for (const py of [-1.02, .12, 1.02]) for (const px of [-.3, .3]) add(box(.44, py === .12 ? .62 : .74, .05), toon({ color: '#17382c' }), px, py, .085, dg);
      add(box(.1, .3, .07), stM.brass, -s * .46, -.05, .1, dg); add(new THREE.SphereGeometry(.075, 12, 10), stM.brass, -s * .46, .0, .14, dg);
      add(box(1.06, .2, .04), stM.brass, 0, -1.52, .085, dg);
      g.anim['door' + (s < 0 ? 'L' : 'R')] = dg;
    }
    // steps
    for (let i = 0; i < 3; i++) add(tbox(4.6 - i * .2, .13, .5 + i * .01, 1.5), stM.stone, 0, .09 + i * .13 - .13, FZ + .75 - i * .45, st, { cast: false });
    // brass plaque right of door + street sign
    add(new THREE.PlaneGeometry(1.15, .62), cm(signC(['BAKER STREET', 'W1'], { w: 520, h: 280, bg: '#f0ece2', fg: '#1c1c1c', border: '#1c1c1c', font: 'bold 74px Arial', subFont: 'bold 64px Arial' })), 4.35, 2.3, FZ + .085, st, { cast: false });
    // ground-floor windows
    for (const wx of [-4.6, 4.6]) { add(tbox(1.5, 2.5, .14, 1), stM.trim, wx, 2.5, FZ + .07, st); add(new THREE.PlaneGeometry(1.14, 2.1), em(winC(2, 2, 1, wx, '#2a2622', '#ffdf9c', '#26303c'), 1, 1), wx, 2.5, FZ + .15, st, { cast: false }); add(tbox(1.8, .2, .5, 1), stM.trim, wx, 1.18, FZ + .2, st); }
    // first-floor windows + pediments
    for (const wx of [-4.4, -1.55, 1.55, 4.4]) { add(tbox(1.32, 1.95, .16, 1), stM.trim, wx, 8.15, FZ + .08, st); add(new THREE.PlaneGeometry(1.0, 1.6), em(winC(2, 2, .9, wx + 3, '#efe5d0', '#ffe3a8', '#33404e'), 1, 1), wx, 8.15, FZ + .17, st, { cast: false }); add(tbox(1.6, .22, .5, 1), stM.trim, wx, 9.25, FZ + .2, st); }
    // lamps flanking door
    for (const sx of [-1.95, 1.95]) { add(new THREE.SphereGeometry(.17, 14, 10), stM.warm, sx, 3.45, FZ + .35, st, { cast: false }); add(box(.07, .5, .07), stM.iron, sx, 3.45, FZ + .22, st); }
    const pl = pointLight(st, 0, 3.1, -3.4, '#ffd9a0', 2.2, 12); g.anim.stLight = pl;
  }
  // neighbouring terrace blocks with shops
  const neighbours = [
    { x: -12.6, w: 10.4, h: 8.7, mat: stM.brickA, shop: 'ANTIQUES', sc: '#31503e', sf: '#f1e3b6' },
    { x: -21.4, w: 7.0, h: 9.6, mat: stM.brickB, shop: 'BOOKS', sc: '#5a2e2a', sf: '#f3e5c4' },
    { x: 12.4, w: 10.2, h: 9.2, mat: stM.brickC1, shop: 'FISH & CHIPS', sc: '#28506a', sf: '#f6e8bf' },
    { x: 20.9, w: 6.8, h: 8.4, mat: stM.brickB, shop: 'TAILOR', sc: '#3f3548', sf: '#efe2c8' },
  ];
  for (const b of neighbours) {
    const FZ = -5;
    add(tbox(b.w - .25, b.h, 4, 2.2), b.mat, b.x, b.h / 2, FZ - 2, st);
    add(tbox(b.w, .4, .7, 2), stM.trim, b.x, b.h + .2, FZ - .2, st);
    add(tbox(b.w - .8, 1.6, 3, 2), stM.slate, b.x, b.h + 1.0, FZ - 1.8, st).rotation.x = 0.3;
    add(box(1.0, 1.8, .9), stM.roofB, b.x + b.w * .28, b.h + 1.6, FZ - 2.2, st); add(new THREE.CylinderGeometry(.14, .16, .6, 10), stM.roofB, b.x + b.w * .28, b.h + 2.7, FZ - 2.2, st);
    // upper windows
    for (let row = 0; row < 2; row++) for (let i = 0; i < 3; i++) {
      const wx = b.x + (i - 1) * (b.w * .28), wy = 5.1 + row * 2.3;
      add(tbox(1.1, 1.6, .14, 1), stM.trim, wx, wy, FZ + .04, st);
      add(new THREE.PlaneGeometry(.86, 1.3), em(winC(2, 2, .55, b.x * 3 + i + row * 5, '#efe5d0', '#ffd993', '#2b3644')), wx, wy, FZ + .12, st, { cast: false });
    }
    // shopfront
    add(tbox(b.w - .5, 2.9, .22, 1.5), toon({ color: b.sc }), b.x, 1.7, FZ + .08, st);
    add(new THREE.PlaneGeometry(b.w - 1.5, .62), cm(signC(b.shop, { w: 800, h: 120, bg: b.sc, fg: b.sf, font: 'bold 76px Georgia' })), b.x, 2.82, FZ + .2, st, { cast: false });
    add(new THREE.PlaneGeometry(b.w - 1.7, 1.6), em(winC(3, 1, .92, b.x, '#33261c', '#ffcf82', '#2c3644'), 1, 1), b.x, 1.45, FZ + .2, st, { cast: false });
    // awning stripes
    const aw = add(box(b.w - 1.0, .1, 1.1), toon({ color: b.sc }), b.x, 3.28, FZ + .45, st); aw.rotation.x = 0.34;
  }
  // distant skyline blocks down the street
  { const far = toon({ color: '#8f97a8' }), far2 = toon({ color: '#7c8597' });
    for (const [x, h, w] of [[-31, 15, 12], [-18, 18, 9], [18, 16, 10], [31, 14, 11], [-42, 21, 10], [43, 22, 12]]) {
      add(box(w, h, 7), x < 0 ? far : far2, x, h / 2, -9 - (Math.abs(x) > 30 ? 8 : 2), st, { cast: false });
      add(box(w * .9, 1.2, 6), stM.slate, x, h + .5, -9 - (Math.abs(x) > 30 ? 8 : 2), st, { cast: false });
    } }
  // street furniture
  for (const [lx, lz, sc] of [[-4.6, -1.4, 1], [5.6, -1.0, 1], [-13.5, -1.6, 1], [13.8, -1.5, 1]]) {
    const lp = model('lamppost'); lp.position.set(lx, .16, lz); lp.scale.setScalar(sc); st.add(lp); g.anim['lamp_' + lx] = lp;
    if (Math.abs(lx) < 7) pointLight(st, lx, 3.25, lz, '#ffdfa2', 0.8, 9);
  }
  // red phone box
  { const pb = new THREE.Group(); pb.position.set(-8.6, .16, -1.3); st.add(pb);
    add(box(1.05, 2.5, 1.05), toon({ color: '#b0262a' }), 0, 1.25, 0, pb);
    add(box(1.16, .2, 1.16), toon({ color: '#8c1c20' }), 0, 2.55, 0, pb);
    add(new THREE.SphereGeometry(.3, 12, 8), toon({ color: '#8c1c20' }), 0, 2.68, 0, pb).scale.y = .5;
    for (const [px, pz, ry] of [[0, .535, 0], [.535, 0, Math.PI / 2], [-.535, 0, -Math.PI / 2]]) add(new THREE.PlaneGeometry(.78, 1.5), em(winC(3, 5, .9, px * 9 + 4, '#b0262a', '#ffe2a0', '#3d4656')), px, 1.45, pz, pb, { cast: false }).rotation.y = ry;
    add(new THREE.PlaneGeometry(.5, .24), cm(signC('TELEPHONE', { w: 512, h: 128, bg: '#f4eddc', fg: '#111', font: 'bold 74px Arial' })), 0, 2.3, .54, pb, { cast: false });
    add(box(.05, .16, .1), toon({ color: '#d6d9dc' }), .5, 1.35, .2, pb);
  }
  // pillar box
  { add(new THREE.CylinderGeometry(.34, .36, 1.3, 16), toon({ color: '#b0262a' }), 7.6, .81, -1.2, st);
    add(new THREE.CylinderGeometry(.4, .38, .16, 16), toon({ color: '#8c1c20' }), 7.6, 1.52, -1.2, st);
    add(box(.34, .07, .1), toon({ color: '#1a1a1a' }), 7.6, 1.12, -0.86, st); }
  // gang car (Blender) parked right foreground; second car far left for life
  const stCar = model('car'); stCar.position.set(9.4, 0.0, 3.3); stCar.rotation.y = Math.PI * 1.0; stCar.scale.setScalar(1.0); st.add(stCar); g.anim.car = stCar;
  const stCar2 = model('car'); stCar2.position.set(-14.5, 0.0, 3.2); stCar2.rotation.y = Math.PI; stCar2.scale.setScalar(1.0); st.add(stCar2);
  // soft night lamp points (used at night shots)
  g.streetLamps = [];
  // =====================================================================
  // 2. SHOP (x = 100) — the rented shop the gang tunnels from
  // =====================================================================
  const sh = new THREE.Group(); sh.position.x = g.OX.shop; scene.add(sh); g.shop = sh;
  const shM = {
    floor: woodC(21, 28, 34), wall: cm(P.plaster(22, 36)), wallD: cm(P.plaster(23, 30)), ceil: toon({ color: '#3a3026' }),
    counter: woodC(24, 26, 26), counterTop: toon({ color: '#5a3a22' }), shelf: woodC(25, 24, 22),
    tin: toon({ color: '#8a9aa6' }), red: toon({ color: '#b73a2e' }), green: toon({ color: '#3f6a4f' }), paper: toon({ color: '#efe3c4' }),
    iron: toon({ color: '#24282e' }), brass: toon({ color: '#c9a24a' }),
  };
  { const W = 9.6, D = 8.2, H = 3.7;
    const fl = add(new THREE.PlaneGeometry(W, D), shM.floor, 0, 0, -1.2, sh, { cast: false }); fl.rotation.x = -Math.PI / 2;
    add(tbox(W, H, .3, 2.4), shM.wall, 0, H / 2, -4.3, sh);             // back wall
    add(tbox(.3, H, D, 2.4), shM.wallD, -W / 2, H / 2, -1.2, sh);      // left wall
    add(tbox(.3, H, D, 2.4), shM.wallD, W / 2, H / 2, -1.2, sh);       // right wall
    add(tbox(W, .25, D, 2), shM.ceil, 0, H + .1, -1.2, sh, { cast: false });
    for (const bz of [-3.6, -2.1, -.6, .9, 2.4]) add(tbox(W, .2, .26, 1), shM.counter, 0, H - .16, bz, sh, { cast: false }); // joists
    // skirting + dado rail
    add(tbox(W, .22, .1, 1), shM.counter, 0, .11, -4.12, sh); add(tbox(W, .08, .1, 1), shM.counter, 0, 1.15, -4.12, sh);
    // back-wall shelves with tins + jars
    for (const sy of [1.72, 2.35, 2.98]) { add(tbox(4.4, .09, .4, 1), shM.shelf, -2.3, sy, -4.0, sh);
      for (let i = 0; i < 8; i++) { const r = rng(200 + i * 7 + Math.round(sy * 10) * 13), hh = .18 + r() * .2, ww = .2 + r() * .16; const cols = [shM.tin, shM.red, shM.green, shM.paper, shM.brass]; add(new THREE.CylinderGeometry(ww / 2, ww / 2, hh, 10), cols[Math.floor(r() * 5)], -4.25 + i * .52 + r() * .12, sy + .045 + hh / 2, -3.98 + r() * .12, sh); } }
    // back wall feature: TO LET / lease sign + framed calendar
    add(new THREE.PlaneGeometry(2.1, .78), cm(signC(['SHOP TO LET'], { w: 720, h: 260, bg: '#e9dcc0', fg: '#8a1f1f', font: 'bold 100px Georgia', border: '#8a1f1f' })), 2.5, 2.75, -4.13, sh, { cast: false });
    add(new THREE.PlaneGeometry(.62, .86), cm(signC(['DEC', '1971'], { w: 260, h: 360, bg: '#f1ead8', fg: '#222', font: 'bold 58px Georgia' })), 3.45, 2.25, -4.13, sh, { cast: false });
    // counter (front of camera), cabinets + top
    add(tbox(5.4, 1.02, 1.3, 1.6), shM.counter, -0.4, .51, -2.3, sh); add(tbox(5.7, .12, 1.55, 1.6), shM.counterTop, -0.4, 1.08, -2.3, sh);
    for (let i = 0; i < 5; i++) add(tbox(.86, .72, .06, 1), woodC(30 + i, 26, 30), -2.6 + i * 1.1, .52, -1.62, sh);
    // rolled blueprint + lamp + cash tin + cups on counter
    add(tbox(1.5, .02, .95, 1), shM.paper, -1.0, 1.155, -2.35, sh).rotation.y = .18;
    add(new THREE.CylinderGeometry(.06, .06, .9, 10), toon({ color: '#2f5d8e' }), -2.2, 1.22, -2.05, sh).rotation.z = Math.PI / 2;
    add(new THREE.CylinderGeometry(.12, .16, .2, 12), shM.iron, 1.25, 1.24, -2.6, sh); add(new THREE.CylinderGeometry(.05, .05, .34, 8), shM.brass, 1.25, 1.46, -2.6, sh); add(new THREE.ConeGeometry(.3, .32, 14, 1, true), toon({ color: '#2f6a55', side: THREE.DoubleSide }), 1.25, 1.82, -2.6, sh);
    add(box(.5, .22, .34), shM.green, .35, 1.25, -2.4, sh).rotation.y = -.2; add(box(.5, .04, .34), shM.brass, .35, 1.37, -2.4, sh).rotation.y = -.2;
    add(new THREE.CylinderGeometry(.06, .05, .12, 10), shM.paper, 2.05, 1.2, -2.0, sh);
    // right side: crates, paint pots, ladder
    for (const [cx, cz, s] of [[3.5, -1.2, 1.0], [3.4, -.2, .82], [3.55, .7, .95]]) { add(tbox(.9 * s, .8 * s, .9 * s, 1), woodC(41 + Math.round(cx * 3 + cz * 5), 30, 36), cx, .4 * s, cz, sh); add(tbox(.94 * s, .07 * s, .94 * s, 1), shM.counterTop, cx, .8 * s, cz, sh); }
    for (const [px, pz, col] of [[3.2, -2.4, shM.red], [3.55, -2.7, shM.tin], [3.85, -2.35, shM.green]]) { add(new THREE.CylinderGeometry(.17, .17, .3, 14), col, px, .15, pz, sh); add(new THREE.TorusGeometry(.16, .025, 6, 14), shM.tin, px, .31, pz, sh).rotation.x = Math.PI / 2; }
    const lad = new THREE.Group(); lad.position.set(4.1, 0, -3.4); lad.rotation.z = -0.22; sh.add(lad); for (const sx of [-.24, .24]) add(tbox(.08, 3.1, .1, 1), shM.counter, sx, 1.55, 0, lad); for (let i = 0; i < 8; i++) add(tbox(.5, .06, .08, 1), shM.counter, 0, .35 + i * .36, 0, lad);
    // hanging pendant lamps
    for (const lx of [-2.2, 1.4]) { add(new THREE.CylinderGeometry(.015, .015, 1.1, 6), shM.iron, lx, H - .35, -1.7, sh); add(new THREE.ConeGeometry(.34, .3, 16, 1, true), toon({ color: '#2f6a55', side: THREE.DoubleSide }), lx, H - .95, -1.7, sh); add(new THREE.SphereGeometry(.11, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffe9b0', fog: false }), lx, H - 1.06, -1.7, sh); }
    // election/political poster + corkboard left wall
    add(new THREE.PlaneGeometry(1.5, 1.1), cm(signC(['KEEP', 'BRITAIN', 'TIDY'], { w: 500, h: 360, bg: '#e8d7b0', fg: '#3b5d3a', font: 'bold 72px Georgia' })), -4.73, 2.1, -1.4, sh, { cast: false }).rotation.y = Math.PI / 2;
    const shL = pointLight(sh, 0, 2.5, -1.5, '#ffd9a0', 2.4, 12); g.anim.shLight = shL;
  }

  // =====================================================================
  // 3. VAULT (x = 200) — deposit-box wall, open round door, dug floor
  // =====================================================================
  const vt = new THREE.Group(); vt.position.x = g.OX.vault; scene.add(vt); g.vault = vt;
  const boxRng = rng(301), boxCv = (() => {
    const [c, x] = cv(64, 48); x.fillStyle = '#b8934a'; x.fillRect(0, 0, 64, 48);
    x.fillStyle = 'rgba(255,240,190,.5)'; x.fillRect(3, 3, 58, 6); x.fillStyle = 'rgba(60,40,10,.45)'; x.fillRect(3, 40, 58, 5);
    x.fillStyle = '#e8c76a'; x.fillRect(26, 22, 12, 8); x.fillStyle = '#3a2a12'; x.fillRect(30, 25, 4, 4);
    x.strokeStyle = 'rgba(40,24,8,.5)'; x.lineWidth = 2; x.strokeRect(1, 1, 62, 46); return c; })();
  const vtM = { paper: toon({ color: '#efe6cf' }),
    box: toon({ map: P.tex(boxCv, 1, 1) }), boxDark: toon({ color: '#17140f' }), boxFrame: toon({ color: '#5d666e' }), boxFrameD: toon({ color: '#3d444a' }),
    wall: cm(P.stone(51, 38, 8, 55, 128, 64)), wallD: cm(P.stone(52, 38, 8, 44, 128, 64)), floor: cm(P.stone(53, 36, 8, 48, 128, 64)),
    steel: toon({ color: '#626b73' }), steelD: toon({ color: '#333a40' }), brass: toon({ color: '#c9a24a' }), ceiling: toon({ color: '#2b2f34' }),
    canvas: toon({ color: '#6e7a4a' }), canvas2: toon({ color: '#465a3a' }), wood: woodC(61, 28, 34), rock: toon({ color: '#7c7468' }), rock2: toon({ color: '#5d574e' }),
    plank: woodC(62, 32, 28), lamp: new THREE.MeshBasicMaterial({ color: '#fff1c8', fog: false }),
  };
  const doors = [], openSlots = [];
  { const W = 10, D = 7, H = 3.9, BZ = -3.2;
    const fl = add(new THREE.PlaneGeometry(W, D), vtM.floor, 0, 0, -.6, vt, { cast: false }); fl.rotation.x = -Math.PI / 2;
    add(tbox(W, H, .3, 2.6), vtM.wall, 0, H / 2, BZ - .15, vt);
    add(tbox(.3, H, D + 1, 2.6), vtM.wallD, -W / 2, H / 2, -.6, vt);
    add(tbox(.3, H, D + 1, 2.6), vtM.wallD, W / 2, H / 2, -.6, vt);
    add(tbox(W, .25, D + 1, 2), vtM.ceiling, 0, H + .1, -.6, vt, { cast: false });
    // steel deposit-box frame, 12 x 8 = 96 visible (268 claimed)
    const cols = 12, rows = 8, gw = 6.4, gh = 3.05, bw = gw / cols, bh = gh / rows, x0 = -gw / 2, y0 = .72;
    add(tbox(gw + .34, gh + .34, .12, 1), vtM.boxFrameD, 0, y0 + gh / 2, BZ + .02, vt);
    const paperM = toon({ color: '#efe6cf' });
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const bx = x0 + (i + .5) * bw, by = y0 + (j + .5) * bh;
      // dark recess + contents behind the door
      add(box(bw - .05, bh - .05, .06), vtM.boxDark, bx, by, BZ + .1, vt, { cast: false });
      for (let k = 0; k < 3; k++) add(box(bw * (.5 - k * .07), bh * (.3 - k * .05), .035), k === 1 ? paperM : vtM.brass, bx + (k - 1) * .012, by - bh * .06, BZ + .155, vt, { cast: false });
      // hinged brass deposit-box door (pivot on its left edge)
      const hx = bx - (bw - .055) / 2;
      const hinge = new THREE.Group(); hinge.position.set(hx, by, BZ + .2); vt.add(hinge);
      add(box(bw - .055, bh - .055, .04), vtM.box, (bw - .055) / 2, 0, 0, hinge);
      add(box(bw * .3, bh * .22, .03), vtM.brass, (bw - .055) * .66, 0, .03, hinge);
      doors.push({ hinge, order: i * 1.0 + (rows - j) * 0.62 + ((i * 7 + j * 3) % 5) * .35 });
    }
    doors.sort((a, b) => a.order - b.order);
    // side doorway with vault door (Blender) hinged open on the left
    add(tbox(.5, 3.0, 3.6, 2), vtM.steelD, -4.5, 1.5, -1.3, vt);
    add(tbox(1.9, .42, .5, 1.5), vtM.steel, -3.55, 3.05, -.9, vt);
    add(box(.3, 3.1, .5), vtM.steel, -4.25, 1.55, -.9, vt); add(box(.3, 3.1, .5), vtM.steel, -2.85, 1.55, -.9, vt);
    add(new THREE.PlaneGeometry(1.2, 2.7), toon({ color: '#0e1014' }), -3.55, 1.42, -1.05, vt, { cast: false });
    const vd = model('vaultdoor'); vd.position.set(-4.0, 1.55, -.55); vd.rotation.y = -1.05; vd.scale.setScalar(1.42); vt.add(vd); g.vaultDoor = vd;
    // Blender hydraulic jack (the one that fails) — shown only when the story calls for it
    const jk = model('jack'); jk.position.set(2.35, .02, -.55); jk.rotation.y = -.5; jk.scale.setScalar(1.5); vt.add(jk); jk.visible = false; g.jack = jk;
    // ceiling lamps: two bare bulbs
    for (const lx of [-2.0, 1.9]) { add(new THREE.CylinderGeometry(.012, .012, .55, 6), vtM.steelD, lx, H - .2, -1.2, vt); add(new THREE.SphereGeometry(.11, 12, 8), vtM.lamp, lx, H - .5, -1.2, vt, { cast: false }); }
    // floor rubble heap + hole (shown/hidden by state) — at x .8, z .1
    const heap = new THREE.Group(); heap.position.set(1.9, 0, -0.45); vt.add(heap); g.heap = heap;
    { const r = rng(88); for (let i = 0; i < 46; i++) { const a = r() * 6.28, rr = Math.pow(r(), .6) * 1.5, s = .16 + r() * .34; const m = add(new THREE.IcosahedronGeometry(s, 0), r() < .5 ? vtM.rock : vtM.rock2, Math.cos(a) * rr, .1 + (1 - rr / 1.6) * .55 + r() * .1, Math.sin(a) * rr * .68, heap); m.rotation.set(r() * 3, r() * 3, r() * 3); } }
    // floor hole rim + dark interior
    const hole = new THREE.Group(); hole.position.set(1.45, .02, -.35); vt.add(hole); g.hole = hole;
    add(box(1.7, .06, 1.2), vtM.boxDark, 0, 0, 0, hole, { cast: false });
    for (const [px, pz, rw, rd] of [[0, -.64, 1.9, .14], [0, .64, 1.9, .14], [-.9, 0, .14, 1.3], [.9, 0, .14, 1.3]]) add(box(rw, .1, rd), vtM.wood, px, .04, pz, hole, { cast: false });
    hole.visible = false;
    // stacked duffel bags + crate at right
    for (const [bx, by, bz, ry] of [[2.9, .22, -1.9, .2], [3.3, .62, -1.8, -.3], [2.7, .22, -.9, .5]]) { const bg = add(new THREE.CapsuleGeometry(.3, .8, 4, 10), vtM.canvas, bx, by, bz, vt); bg.rotation.z = Math.PI / 2; bg.rotation.y = ry; }
    add(tbox(1.0, .7, .8, 1), vtM.wood, -2.2, .35, -2.1, vt); add(tbox(1.1, .08, .9, 1), vtM.plank, -2.2, .74, -2.1, vt);
    // wooden strongroom bench along back under boxes? small table left with lamp
    add(tbox(1.5, .08, .8, 1), vtM.plank, -2.95, .86, -.9, vt); for (const sx of [-.65, .65]) add(box(.08, .86, .08), vtM.wood, -2.95 + sx, .43, -.9, vt);
    g.vaultLights = { a: pointLight(vt, 0, 3.0, -1.0, '#fff0d8', 2.6, 16), b: pointLight(vt, 0, 1.2, -2.0, '#ffd9a0', 1.1, 9) };
    add(new THREE.PlaneGeometry(1.4, .42), cm(signC('268 SAFE DEPOSIT BOXES', { w: 760, h: 220, bg: '#e9dfc8', fg: '#2a221c', font: 'bold 58px Georgia', border: '#2a221c' })), 0, 3.98, BZ + .05, vt, { cast: false });
  }
  // =====================================================================
  // 4. TUNNEL (x = 300) — 40 ft timbered tunnel, shaft + ladder at the far end
  // =====================================================================
  const tn = new THREE.Group(); tn.position.x = g.OX.tunnel; scene.add(tn); g.tunnel = tn;
  const tnM = { post: woodC(71, 26, 30), beam: woodC(72, 24, 26), plank: woodC(73, 28, 35), dirt: cm(P.dirt(74), 1, 3), clod: cm(P.dirt(75), 4, 4), glow: new THREE.MeshBasicMaterial({ color: '#ffe9b8', fog: false }) };
  { const LEN = 13, Z0 = 3.2, Z1 = -9.8, HW = 1.35, HH = 2.25;
    const fl = add(new THREE.PlaneGeometry(HW * 2, LEN + 2), tnM.dirt, 0, 0.01, (Z0 + Z1) / 2, tn, { cast: false }); fl.rotation.x = -Math.PI / 2;
    for (const sx of [-1, 1]) add(tbox(.3, LEN + 2, HH + .5, 2.4), tnM.clod, sx * (HW + .2), HH / 2, (Z0 + Z1) / 2, tn).rotation.y = Math.PI / 2;
    add(tbox(HW * 2 + .5, .3, LEN + 2, 2.4), tnM.clod, 0, HH + .3, (Z0 + Z1) / 2, tn);
    // planks lining walls + roof
    for (const sx of [-1, 1]) for (let i = 0; i < 12; i++) { const p = add(box(.09, HH - .1, 1.02), tnM.plank, sx * (HW - .05), HH / 2 - .02, Z0 - .55 - i * 1.2 + 1.1, tn); p.rotation.y = 0; p.rotation.x = (i % 3 - 1) * .015; }
    // timber frames every 1.1 m
    for (let i = 0; i < 14; i++) {
      const z = Z0 - i * 1.05 + .3;
      for (const sx of [-1, 1]) { const p = add(box(.2, HH + .25, .2), tnM.post, sx * (HW - .14), (HH + .25) / 2, z, tn); p.rotation.z = sx * .035; p.castShadow = true; }
      const b = add(box(HW * 2 + .3, .22, .22), tnM.beam, 0, HH + .06, z, tn); b.castShadow = true;
      // diagonal braces on some
      if (i % 2 === 0) for (const sx of [-1, 1]) { const d = add(box(.11, .72, .12), tnM.beam, sx * (HW - .42), HH - .3, z, tn); d.rotation.z = sx * -0.72; }
      // small ceiling lantern every 3rd frame
      if (i % 3 === 1) { add(new THREE.CylinderGeometry(.008, .008, .22, 5), toon({ color: '#1c1c1c' }), 0, HH - .07, z); add(new THREE.SphereGeometry(.075, 10, 8), tnM.glow, 0, HH - .2, z, tn, { cast: false }); }
    }
    // shaft at far end: bright hole above, ladder
    add(new THREE.PlaneGeometry(1.5, 1.3), tnM.glow, 0, 2.75, Z1 + .35, tn, { cast: false });
    add(new THREE.CylinderGeometry(.03, .03, 3.5, 6), toon({ color: '#2a2118' }), .38, 1.75, Z1 + .55, tn); add(new THREE.CylinderGeometry(.03, .03, 3.5, 6), toon({ color: '#2a2118' }), .8, 1.75, Z1 + .55, tn);
    for (let i = 0; i < 10; i++) add(new THREE.CylinderGeometry(.022, .022, .44, 6), toon({ color: '#3a2c1c' }), .59, .35 + i * .34, Z1 + .55, tn).rotation.z = Math.PI / 2;
    g.tunnelLights = { a: pointLight(tn, 0, 2.0, -1.0, '#ffcf8a', 1.4, 12), b: pointLight(tn, 0, 2.0, -6.2, '#ffdca6', 1.6, 13) };
  }

  // =====================================================================
  // 5. RADIO ROOM (x = 400) — Rowlands' shack: rig, desk, cassette, phone
  // =====================================================================
  const rd = new THREE.Group(); rd.position.x = g.OX.radio; scene.add(rd); g.radio = rd;
  const panelC = (seed, label, dials = 5, glowCol = '#ffcf6a') => {
    const [c, x] = cv(512, 256), r = rng(seed);
    x.fillStyle = '#20242a'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#2b3038'; x.fillRect(8, 8, 496, 240);
    x.fillStyle = '#d8d2c0'; x.font = 'bold 30px Arial'; x.textAlign = 'center'; x.fillText(label, 256, 42);
    for (let i = 0; i < dials; i++) {
      const cx = 58 + i * (396 / Math.max(1, dials - 1)), cy = 118, rr = 30;
      x.fillStyle = '#111316'; x.beginPath(); x.arc(cx, cy, rr, 0, 6.3); x.fill(); x.strokeStyle = '#8b949c'; x.lineWidth = 5; x.stroke();
      x.strokeStyle = glowCol; x.lineWidth = 6; x.beginPath(); x.arc(cx, cy, rr - 8, 3.5, 3.5 + Math.PI * (.5 + r() * .9)); x.stroke();
    }
    for (let i = 0; i < 3; i++) { const mx = 70 + i * 60; x.fillStyle = '#0b2f18'; x.fillRect(mx, 176, 44, 40); x.fillStyle = '#8dff9a'; x.fillRect(mx + 6, 176 + 10 + r() * 16, 32, 6); }
    for (let i = 0; i < 5; i++) { x.fillStyle = '#16191d'; x.beginPath(); x.arc(240 + i * 46, 196, 15, 0, 6.3); x.fill(); x.fillStyle = '#c9a24a'; x.fillRect(239 + i * 46, 184, 3, 12); }
    return cm(c);
  };
  const rdM = {
    wall: cm(P.plaster(81, 34)), wallD: cm(P.plaster(82, 28)), floor: woodC(83, 26, 26), desk: woodC(84, 24, 24), deskTop: toon({ color: '#4a2f1c' }),
    metal: toon({ color: '#3a4048' }), dark: toon({ color: '#1b1e23' }), wood: woodC(85, 28, 30), cloth: toon({ color: '#5a4a3a' }), green: toon({ color: '#2f4a3c' }),
    glow: new THREE.MeshBasicMaterial({ color: '#ffd68a', fog: false }), mint: new THREE.MeshBasicMaterial({ color: '#8dffb0', fog: false }), red: new THREE.MeshBasicMaterial({ color: '#ff5a4a', fog: false }),
    reel: toon({ color: '#d6d9dc' }), gold: toon({ color: '#c9a24a' }),
  };
  { const W = 9.4, D = 7.6, H = 3.7, BZ = -3.1;
    const fl = add(new THREE.PlaneGeometry(W, D), rdM.floor, 0, 0, -1.2, rd, { cast: false }); fl.rotation.x = -Math.PI / 2;
    add(tbox(W, H, .3, 2.4), rdM.wall, 0, H / 2, BZ - .1, rd);
    add(tbox(.3, H, D, 2.4), rdM.wallD, -W / 2, H / 2, -1.2, rd); add(tbox(.3, H, D, 2.4), rdM.wallD, W / 2, H / 2, -1.2, rd);
    add(tbox(W, .22, D, 2), toon({ color: '#2e241c' }), 0, H + .08, -1.2, rd, { cast: false });
    // wainscot + picture rail
    add(tbox(W, .95, .08, 1.4), rdM.desk, 0, .48, BZ + .12, rd); add(tbox(W, .1, .12, 1), rdM.wood, 0, 1.0, BZ + .14, rd);
    // window (left) with night sky + moon + roofline
    const [wc, wx] = cv(256, 300); { const gr = wx.createLinearGradient(0, 0, 0, 300); gr.addColorStop(0, '#14213f'); gr.addColorStop(1, '#2b4a7a'); wx.fillStyle = gr; wx.fillRect(0, 0, 256, 300); wx.fillStyle = '#f3e9c4'; wx.beginPath(); wx.arc(190, 66, 26, 0, 6.3); wx.fill(); wx.fillStyle = '#101826'; for (let i = 0; i < 6; i++) wx.fillRect(i * 44, 190 + (i % 3) * 18, 46, 120); wx.fillStyle = '#ffd98a'; for (let i = 0; i < 5; i++) wx.fillRect(14 + i * 44, 214 + (i % 3) * 14, 8, 10); }
    add(tbox(1.8, 2.0, .12, 1), rdM.wood, -2.9, 2.15, BZ + .08, rd);
    add(new THREE.PlaneGeometry(1.5, 1.7), em(wc), -2.9, 2.15, BZ + .16, rd, { cast: false });
    add(box(.07, 1.7, .05), rdM.wood, -2.9, 2.15, BZ + .18, rd); add(box(1.5, .07, .05), rdM.wood, -2.9, 2.15, BZ + .18, rd);
    add(tbox(1.0, .12, .26, 1), rdM.wood, -2.9, 1.1, BZ + .2, rd);
    // wall: framed ham licence + QSL cards
    add(new THREE.PlaneGeometry(1.1, .78), cm(signC(['AMATEUR RADIO', 'LICENCE'], { w: 520, h: 360, bg: '#efe4c8', fg: '#2b2a22', font: 'bold 54px Georgia', border: '#5a4a2a' })), 2.4, 2.5, BZ + .06, rd, { cast: false });
    for (let i = 0; i < 4; i++) add(new THREE.PlaneGeometry(.52, .36), cm(signC(['QSL', 'G3' + (200 + i * 7)], { w: 260, h: 180, bg: ['#d9c9a0', '#a9c4d6', '#e0b7a0', '#bfd6b0'][i], fg: '#1c1c1c', font: 'bold 52px Georgia' })), 1.05 + (i % 2) * .62, 2.86 - Math.floor(i / 2) * .46, BZ + .06, rd, { cast: false });
    // desk
    add(tbox(4.6, .1, 1.25, 1.6), rdM.deskTop, 0, .92, -2.35, rd); add(tbox(4.3, .82, 1.05, 1.4), rdM.desk, 0, .44, -2.35, rd);
    for (let i = 0; i < 4; i++) add(tbox(.92, .6, .06, 1), woodC(90 + i, 24, 26), -1.5 + i * 1.0, .42, -1.7, rd);
    // main rig: two stacked boxes + speaker
    add(tbox(1.55, .62, .62, 1), rdM.metal, -.85, 1.3, -2.55, rd); add(new THREE.PlaneGeometry(1.42, .5), em(panelC(1, 'RX  ·  1971', 5)), -.85, 1.3, -2.23, rd, { cast: false });
    add(tbox(1.55, .5, .56, 1), rdM.dark, -.85, 1.87, -2.55, rd); add(new THREE.PlaneGeometry(1.42, .38), em(panelC(2, 'TRANSMIT', 4, '#8dffb0')), -.85, 1.87, -2.26, rd, { cast: false });
    add(tbox(.62, .86, .4, 1), rdM.dark, .52, 1.42, -2.6, rd);
    { const [sc, sx] = cv(128, 128); const gr = sx.createRadialGradient(64, 64, 6, 64, 64, 64); gr.addColorStop(0, '#5a5344'); gr.addColorStop(1, '#16140f'); sx.fillStyle = gr; sx.fillRect(0, 0, 128, 128); sx.strokeStyle = '#3a3024'; sx.lineWidth = 7; for (let r of [16, 30, 44, 58]) { sx.beginPath(); sx.arc(64, 64, r, 0, 6.3); sx.stroke(); } add(new THREE.PlaneGeometry(.5, .74), cm(sc), .52, 1.44, -2.39, rd, { cast: false }); }
    // VU meter + knobs
    add(new THREE.PlaneGeometry(.34, .16), em(signC('VU', { w: 260, h: 128, bg: '#e9e0b8', fg: '#222', font: 'bold 78px Georgia' })), 1.15, 1.82, -2.26, rd, { cast: false });
    // microphone on stand + desk lamp + mug + logbook
    add(new THREE.CylinderGeometry(.035, .045, .7, 8), rdM.dark, .15, 1.32, -2.12, rd); add(new THREE.CylinderGeometry(.07, .09, .2, 10), rdM.metal, .15, 1.74, -2.12, rd); add(new THREE.CylinderGeometry(.09, .09, .2, 10), rdM.dark, .15, 1.88, -2.12, rd).rotation.x = .4;
    add(new THREE.CylinderGeometry(.03, .03, .38, 8), rdM.dark, -1.95, 1.15, -2.72, rd); add(new THREE.CylinderGeometry(.03, .03, .38, 8), rdM.dark, -1.95, 1.32, -2.72, rd); add(new THREE.ConeGeometry(.2, .24, 14, 1, true), toon({ color: '#3b6a55', side: THREE.DoubleSide }), -1.95, 1.52, -2.72, rd); add(new THREE.SphereGeometry(.08, 10, 8), rdM.glow, -1.95, 1.4, -2.72, rd, { cast: false });
    add(new THREE.CylinderGeometry(.07, .06, .14, 12), toon({ color: '#e8e2d2' }), 1.9, 1.04, -2.1, rd);
    add(tbox(.62, .045, .42, 1), toon({ color: '#e8dcc0' }), -1.45, .995, -1.62, rd).rotation.y = .3;
    // cassette deck (Blender-less boxes + rotating reels) front right of desk
    const deck = new THREE.Group(); deck.position.set(1.55, .97, -1.55); deck.rotation.y = -0.42; rd.add(deck); g.deck = deck;
    add(tbox(.72, .16, .5, 1), rdM.metal, 0, .08, 0, deck); add(tbox(.74, .05, .52, 1), rdM.dark, 0, .185, 0, deck).rotation.x = -0.32;
    const reels = []; for (const rx of [-.17, .17]) { const rl = add(new THREE.CylinderGeometry(.115, .115, .035, 18), rdM.reel, rx, .17, -.02, deck); rl.rotation.x = Math.PI / 2 - .32; rl.rotation.z = 0; reels.push(rl); add(new THREE.CylinderGeometry(.04, .04, .06, 10), rdM.dark, rx, .2, 0, deck); }
    g.reels = reels;
    add(new THREE.SphereGeometry(.025, 8, 6), rdM.red, .31, .13, .26, deck);
    // rotary phone on desk left
    const ph = new THREE.Group(); ph.position.set(-2.0, .97, -2.0); ph.rotation.y = .5; rd.add(ph); g.phone = ph;
    add(tbox(.36, .1, .26, 1), rdM.dark, 0, .05, 0, ph); add(tbox(.32, .07, .12, 1), rdM.dark, 0, .15, -.06, ph); for (const sx of [-.13, .13]) add(new THREE.SphereGeometry(.07, 12, 8), rdM.dark, sx, .11, -.03, ph).scale.set(1, .8, 1.6);
    { const [dc, dx] = cv(128, 128); dx.fillStyle = '#e9e4d6'; dx.beginPath(); dx.arc(64, 64, 56, 0, 6.3); dx.fill(); for (let i = 0; i < 10; i++) { const a = i * .628 - 1.2; dx.fillStyle = '#222'; dx.beginPath(); dx.arc(64 + Math.cos(a) * 38, 64 + Math.sin(a) * 38, 12, 0, 6.3); dx.fill(); } add(new THREE.CircleGeometry(.115, 20), cm(dc), 0, .11, .132, ph).rotation.x = -.5; }
    // armchair behind right, bookshelf left, rug
    add(tbox(1.05, .5, .95, 1.5), rdM.green, 2.55, .25, -.85, rd); add(tbox(1.05, .95, .24, 1.5), rdM.green, 2.55, .78, -1.25, rd).rotation.x = -.13; for (const sx of [-.5, .5]) add(tbox(.2, .68, .95, 1.5), toon({ color: '#263f33' }), 2.55 + sx, .44, -.85, rd);
    add(tbox(1.3, 2.2, .42, 1.5), rdM.wood, 4.0, 1.1, -2.3, rd).rotation.y = -0.5; for (let i = 0; i < 4; i++) for (let k = 0; k < 7; k++) add(box(.06, .26, .26), toon({ color: ['#8a3a2e', '#31506a', '#7a6a34', '#4a3a5a', '#3a6a4a'][(i + k) % 5] }), 3.82 + k * .055 - i * .09, .35 + i * .5, -2.35 + k * .025 + i * .08, rd).rotation.y = -0.5;
    add(new THREE.CylinderGeometry(.014, .014, 1.0, 6), rdM.dark, 0, H - .42, -1.1, rd); add(new THREE.ConeGeometry(.36, .32, 16, 1, true), toon({ color: '#7a2e2a', side: THREE.DoubleSide }), 0, H - .95, -1.1, rd); add(new THREE.SphereGeometry(.1, 12, 8), rdM.glow, 0, H - 1.07, -1.1, rd, { cast: false });
    g.radioLights = { desk: pointLight(rd, 0, 1.9, -1.7, '#ffd8a0', 2.4, 12), win: pointLight(rd, -2.6, 2.2, -1.2, '#6f9bff', 1.4, 10) };
  }

  // ---------- sky clouds (reuse engine fx) ----------
  { const r = rng(90); for (let i = 0; i < 12; i++) { const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0; pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1); const m = new THREE.Mesh(new THREE.PlaneGeometry(1, .667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false })); const a = r() * 6.28, d = 150 + r() * 80; m.position.set(Math.cos(a) * d, 70 + r() * 50, -60 - Math.abs(Math.sin(a)) * 120); m.scale.setScalar(90 + r() * 60); m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m); } }

  // ---------- state wiring (called each frame) ----------
  g.state = (S, f) => {
    // deposit-box doors: swing open in a diagonal wave as the gang empties them
    const openN = S.open ?? 0;
    const frac = Math.min(1, openN / Math.max(1, doors.length));
    for (let i = 0; i < doors.length; i++) {
      const rank = i / doors.length;
      const amt = Math.min(1, Math.max(0, (frac - rank) / 0.075));
      doors[i].hinge.rotation.y = -1.95 * amt;
    }
    for (const o of openSlots) o.visible = false;
    if (g.heap) { const h = S.heap ?? 0; g.heap.visible = h > 0; g.heap.scale.set(0.4 + h * 0.3, Math.max(0.05, h * 0.5), 0.4 + h * 0.28); }
    if (g.hole) g.hole.visible = !!S.hole;
    if (g.jack) g.jack.visible = !!S.jack;
    if (g.street) g.street.visible = S.set === 'street';
    if (g.shop) g.shop.visible = S.set === 'shop';
    if (g.vault) g.vault.visible = S.set === 'vault';
    if (g.tunnel) g.tunnel.visible = S.set === 'tunnel';
    if (g.radio) g.radio.visible = S.set === 'radio';
    // reels spin in cassette shot
    if (g.reels) { const sp = S.reels ?? 0; for (const r of g.reels) r.rotation.y = sp; }
    // street doors: 0 closed, 1 wide open
    const dOpen = S.doors ?? 0;
    if (g.anim.doorL) g.anim.doorL.rotation.y = -0.06 - dOpen * 1.25;
    if (g.anim.doorR) g.anim.doorR.rotation.y = 0.06 + dOpen * 1.25;
    // practical lights, scaled by story state (defaults 1)
    const pw = S.pw ?? {};
    if (g.vaultLights) { g.vaultLights.a.intensity = 2.6 * (pw.vault ?? 1); g.vaultLights.b.intensity = 1.1 * (pw.vault ?? 1); }
    if (g.tunnelLights) { g.tunnelLights.a.intensity = 2.4 * (pw.tunnel ?? 1); g.tunnelLights.b.intensity = 2.6 * (pw.tunnel ?? 1); }
    if (g.radioLights) { g.radioLights.desk.intensity = 2.4 * (pw.radio ?? 1); g.radioLights.win.intensity = 1.4 * (pw.radio ?? 1); }
    if (g.anim.stLight) g.anim.stLight.intensity = 2.2 * (pw.street ?? 1);
    return null;
  };

  //__PART3__
  //__END__
  return {
    clouds,
    waterU: { t: { value: 0 }, deep: { value: new THREE.Color('#2f6f8f') }, shal: { value: new THREE.Color('#5fa8bf') }, glint: { value: new THREE.Color('#e9f6ff') } },
    state(S, f) { return g.state ? g.state(S, f) : null; },
  };
}
