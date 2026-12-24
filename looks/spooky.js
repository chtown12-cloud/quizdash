/* Halloween: its world and its painted answers (see Pack in index.html) */
"use strict";
{
/* Halloween: a walk through the night. Everyone gathers in a graveyard,
   where a wolf sits on the crest against the moon and lifts its head to
   howl. The first question is asked in a wood full of eyes, the next
   outside a crooked manor with a storm behind it, someone passing its
   windows. The last is asked in a ring of standing stones under a blood
   moon, where the witch stirs her cauldron, and the winner is named back
   among the graves, with pumpkins in the sky. The players are ghosts: each
   lights a candle on answering, the right ones soar and the wrong ones
   sink into the ground. Candles burn down on the answers, webs grow in
   their corners, and as time runs out eyes open in the dark. */
LIVE.spooky = {
  ...Places,
  TOUR: ['wood', 'manor', 'yard'], LAST: 'stones', HOME: 'yard',
  init(w){
    const r = sceneRand(13);
    w.rnd = sceneRand(431); w.nz = noiseFn(43);
    w.stars = Array.from({ length: 60 }, () => ({ x: r(), y: r() * .7, p: r() * TAU, sp: .5 + r() * 2, s: .7 + r() * 1.1 }));
    w.bats = Array.from({ length: 6 }, () => ({ a: r() * TAU, rx: .7 + r() * 1.1, ry: .5 + r() * .8, sp: .3 + r() * .3, p: r() * TAU, s: .75 + r() * .7, alpha: 0 }));
    w.flock = []; w.embers = []; w.bursts = []; w.burstT = .4; w.mist = []; w.steam = []; w.bubbles = [];
    w.witch = { u: .55, alpha: 0 };
    w.clouds = Array.from({ length: 3 }, (_, i) => ({ u: i / 3 + r() * .2, y: r(), s: .8 + r() * .7, v: .006 + r() * .006, alpha: 0 }));
    w.howl = 0; w.howlT = 6; w.howlS = 0; w.boost = 0; w.flash = 0; w.flashT = 3; w.bolt = null; w.owlT = 5;
    w.wisps = Array.from({ length: 8 }, () => ({ x: r(), y: r(), p: r() * TAU, sp: .35 + r() * .5, alpha: 0, s: .7 + r() * .7 }));
    // eyes that open round the edges as time runs out, and the swarm that sweeps across between questions
    w.peek = Array.from({ length: 30 }, (_, i) => { const a = r() * TAU, q = .84 + r() * .2; return { x: .5 + Math.cos(a) * .56 * q, y: .5 + Math.sin(a) * .54 * q, s: .7 + r() * .9, at: (i + .5) / 30 * .8, p: r() * TAU, tilt: .1 + r() * .3 }; }).filter(e => e.x > .02 && e.x < .98 && e.y > .05 && e.y < .97);
    w.swarm = Array.from({ length: 150 }, () => ({ x: r(), y: r(), s: 1 + r() * 2.6, p: r() * TAU, o: r() }));
    w.thread = { y: .1, to: .2, wait: 3 };
  },
  layout(w){
    const { W, H, c } = w, nz = w.nz;
    w.gH = w.small ? 92 : Math.max(96, Math.min(190, H * .165)); w.k = Math.max(.72, Math.min(1.7, H / 760));
    w.sil = mixRgb(c[0], [0, 0, 0], .66); w.haze = mixRgb(c[0], [168, 140, 220], .4);
    w.witchW = w.small ? 64 : Math.max(84, Math.min(170, W * .1));
    // drifting cloud and creeping fog: noise, cut to soft shapes
    const puff = (cw, ch, col, thr, seed, wrap) => {
      const [cv, cg] = layer(null, cw, ch, 1), img = cg.createImageData(cw, ch), d = img.data;
      for (let y = 0, i = 0; y < ch; y++) for (let x = 0; x < cw; x++, i += 4){
        // fog wraps left to right, so it can scroll for ever; a cloud fades out at both ends
        const a = x / cw * TAU, n = wrap ? nz(Math.cos(a) * 1.6 + seed, Math.sin(a) * 1.6 + y / ch * 2.2 + seed, 4) : nz(x / cw * 3.4 + seed, y / ch * 2 + seed, 4);
        const edge = Math.sin(Math.PI * y / ch) ** 1.2 * (wrap ? 1 : Math.sin(Math.PI * x / cw) ** .9);
        d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = sstep(thr, thr + .28, n * (.4 + .6 * edge) + edge * .22) * 255;
      }
      cg.putImageData(img, 0, 0); return cv;
    };
    w.fogCv = puff(256, 48, mixRgb(c[0], [214, 204, 240], .62), .42, 7, true);
    w.cloudCv = puff(192, 64, mixRgb(c[0], [16, 8, 30], .5), .46, 21, false);
    this.settle(w);
  },

  // ── The places ──
  // A night sky: stars, and torn cloud lit by the moon behind it
  *sky(w, sc, o){
    const { W, H } = w, r = sceneRand(o.seed), nz = w.nz, m = sc.moon; let g;
    [sc.sky, g] = layer(null, W, H, Math.min(1.25, w.dpr));
    const gr = g.createLinearGradient(0, 0, 0, H); o.sky.forEach(([s, col]) => gr.addColorStop(s, rgba(col)));
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let i = 0; i < W * H / 2600 * o.stars; i++){ const q = r() * r(); g.fillStyle = `rgba(240,232,255,${(.16 + q * .6).toFixed(2)})`; g.fillRect(r() * W, r() * H * .8, .7 + q, .7 + q); }
    sc.shade = mixRgb(o.sky[0][1], o.dark, .5);
    const q = 5, cw = Math.ceil(W / q), ch = Math.ceil(H / q), [cv, cg] = layer(null, cw, ch, 1), img = cg.createImageData(cw, ch), d = img.data, s = 4.6 / Math.max(cw, ch * 1.6), R = m.r / q;
    for (let y = 0, i = 0; y < ch; y++){
      for (let x = 0; x < cw; x++, i += 4){
        const u = x * s, v = y * s * 2.3, wp = nz(u * 1.4 + 2, v + o.seed, 3), n = nz(u + wp * 1.6 + o.seed, v + wp * .7, 5);
        const den = sstep(o.from, o.from + .24, n), near = Math.exp(-Math.hypot(x - m.x / q, (y - m.y / q) * 1.15) / (R * (o.reach || 2.4)));
        const a = clamp01(near * (.5 + 3.4 * den * (1 - den))), B = o.dark, L = o.lit;
        d[i] = lerp(B[0], L[0], a); d[i + 1] = lerp(B[1], L[1], a); d[i + 2] = lerp(B[2], L[2], a); d[i + 3] = den * 215 * (.5 + .5 * Math.sin(Math.PI * Math.min(1, .15 + y / ch)));
      }
      if (y % 6 === 5) yield;
    }
    cg.putImageData(img, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, W, H);
    [sc.gold, sc.blood] = yield* moons(m.r, [[255, 238, 196], o.blood || [214, 66, 38]], 13, nz, true); yield;
    if (m.limb){          // close to the ground it is dim at the foot, and streaked with cloud
      const b = sc.blood, q = b.getContext('2d'), S = b.width; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop';
      let e = q.createRadialGradient(S * .44, S * .3, S * .06, S * .5, S * .46, S * .56); e.addColorStop(0, 'rgba(255,150,96,.34)'); e.addColorStop(.5, 'rgba(120,20,16,0)'); e.addColorStop(1, 'rgba(34,2,10,.72)'); q.fillStyle = e; q.fillRect(0, 0, S, S);
      e = q.createLinearGradient(0, S * .42, 0, S); e.addColorStop(0, rgba(o.dark, 0)); e.addColorStop(1, rgba(o.dark, .82)); q.fillStyle = e; q.fillRect(0, 0, S, S);
      const [st, sg] = layer(null, 160, 100, 1), im = sg.createImageData(160, 100), D = im.data; for (let y = 0, i = 0; y < 100; y++) for (let x = 0; x < 160; x++, i += 4){ const v = sstep(.52, .74, nz(x * .022 + 3, y * .1 + 40, 4)); D[i] = o.dark[0]; D[i + 1] = o.dark[1]; D[i + 2] = o.dark[2]; D[i + 3] = v * 170; } sg.putImageData(im, 0, 0); q.imageSmoothingQuality = 'high'; q.drawImage(st, 0, 0, S, S); q.globalCompositeOperation = 'source-over'; yield;
    }
  },
  // a bare tree, limb by limb, the moon catching one side of it
  tree(g, x, y, a, len, wd, d, r, o){
    const b = (r() - .5) * .55, x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len, mx = x + Math.cos(a + b) * len * .5, my = y + Math.sin(a + b) * len * .5, e = wd * .66, nx = -Math.sin(a), ny = Math.cos(a), h = wd / 2;
    g.fillStyle = o.col; g.beginPath(); g.moveTo(x + nx * h, y + ny * h); g.quadraticCurveTo(mx + nx * h * .8, my + ny * h * .8, x1 + nx * e / 2, y1 + ny * e / 2); g.lineTo(x1 - nx * e / 2, y1 - ny * e / 2); g.quadraticCurveTo(mx - nx * h * .8, my - ny * h * .8, x - nx * h, y - ny * h); g.fill();
    g.beginPath(); g.arc(x1, y1, e / 2, 0, TAU); g.fill();
    if (wd > 1.4){ const s = nx * o.lit > 0 ? 1 : -1; g.strokeStyle = o.rim; g.lineWidth = Math.max(.6, wd * .13); g.beginPath(); g.moveTo(x + nx * s * h * .84, y + ny * s * h * .84); g.quadraticCurveTo(mx + nx * s * h * .7, my + ny * s * h * .7, x1 + nx * s * e * .42, y1 + ny * s * e * .42); g.stroke(); }
    if (d > 0) for (let i = 0, n = r() < .28 ? 3 : 2; i < n; i++) this.tree(g, x1, y1, a + (i - (n - 1) / 2) * (.72 + r() * .42) + (r() - .5) * .34, len * (.6 + r() * .22), e * (i ? .8 : 1), d - 1, r, o);
  },
  // a slab of rough stone cut to a path: lit from one side, speckled, cracked, mossy at the foot
  slab(g, p, s, h, r, o){
    g.save(); g.translate(-o.lit * s * .1, 0); g.fillStyle = rgba(mixRgb(o.stone, [0, 0, 0], .62)); g.fill(p); g.restore();
    const gr = g.createLinearGradient(-s * .6 * o.lit, -h * .1, s * .6 * o.lit, -h * .5); gr.addColorStop(0, rgba(mixRgb(o.stone, [4, 0, 14], .55))); gr.addColorStop(.7, rgba(o.stone)); gr.addColorStop(1, rgba(mixRgb(o.stone, o.light, .34)));
    g.fillStyle = gr; g.fill(p); g.save(); g.clip(p);
    for (let i = 0; i < 46 + s * 1.4; i++){ g.fillStyle = r() < .5 ? `rgba(255,250,255,${(.02 + r() * .07).toFixed(3)})` : `rgba(4,0,16,${(.05 + r() * .13).toFixed(3)})`; const q = 1 + r() * s * .07; g.fillRect((r() - .5) * s * 1.7, -r() * h * 1.05, q * (1 + r()), q); }
    g.strokeStyle = 'rgba(6,0,18,.55)'; g.lineWidth = Math.max(.8, s * .018); for (let i = 0; i < 2; i++){ let x = (r() - .5) * s * .7, y = -h * (.3 + r() * .7); g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 5; j++){ x += (r() - .5) * s * .24; y += h * (.04 + r() * .08); g.lineTo(x, y); } g.stroke(); }
    for (let i = 0; i < 16; i++){ const x = (r() - .5) * s * 1.6, y = -r() * r() * h * .42; g.fillStyle = rgba(mixRgb(mixRgb(o.stone, [70, 120, 60], .55), [0, 0, 0], r() * .4), .4); g.beginPath(); g.ellipse(x, y, s * (.05 + r() * .13), s * (.03 + r() * .06), 0, 0, TAU); g.fill(); }
    g.restore();
    // the edge the moon catches
    const rg = g.createLinearGradient(-s * .5 * o.lit, 0, s * .55 * o.lit, 0); rg.addColorStop(.35, rgba(o.light, 0)); rg.addColorStop(1, rgba(o.light, .8)); g.strokeStyle = rg; g.lineWidth = Math.max(1, s * .024); g.stroke(p);
  },
  grave(g, x, y, s, kind, tilt, r, o){
    g.save(); g.translate(x, y); g.rotate(tilt); const p = new Path2D(); let h = s;
    if (kind === 0){ h = s * 1.4; p.moveTo(-s * .5, 6); p.lineTo(-s * .5, -s * .9); p.arc(0, -s * .9, s * .5, Math.PI, 0); p.lineTo(s * .5, 6); p.closePath(); }
    else if (kind === 1){ h = s * 1.75; const a = s * .13; p.moveTo(-a * 1.3, 6); p.lineTo(-a, -s * .95); p.lineTo(-s * .44, -s * .98); p.lineTo(-s * .46, -s * 1.26); p.lineTo(-a, -s * 1.24); p.lineTo(-a * 1.15, -s * 1.74); p.lineTo(a * 1.15, -s * 1.74); p.lineTo(a, -s * 1.24); p.lineTo(s * .46, -s * 1.26); p.lineTo(s * .44, -s * .98); p.lineTo(a, -s * .95); p.lineTo(a * 1.3, 6); p.closePath(); }
    else if (kind === 2){ h = s * 1.4; p.moveTo(-s * .46, 6); p.lineTo(-s * .46, -s); p.lineTo(-s * .56, -s * 1.02); p.lineTo(0, -s * 1.42); p.lineTo(s * .56, -s * 1.02); p.lineTo(s * .46, -s); p.lineTo(s * .46, 6); p.closePath(); }
    else { h = s * 1.1; p.moveTo(-s * .5, 6); p.lineTo(-s * .5, -s * .66); p.lineTo(-s * .24, -s * .92); p.lineTo(-s * .08, -s * .78); p.lineTo(s * .18, -s * 1.12); p.lineTo(s * .5, -s * .98); p.lineTo(s * .5, 6); p.closePath(); }
    this.slab(g, p, s, h, r, o);
    if (kind !== 1){ g.fillStyle = 'rgba(8,2,22,.62)'; g.textAlign = 'center'; g.font = `700 ${s * .24}px Georgia,"Times New Roman",serif`; g.fillText('R.I.P.', 0, -s * (kind === 3 ? .42 : .74)); g.fillRect(-s * .3, -s * (kind === 3 ? .3 : .58), s * .6, s * .03); g.fillRect(-s * .22, -s * (kind === 3 ? .2 : .46), s * .44, s * .03); }
    else { g.strokeStyle = 'rgba(8,2,22,.4)'; g.lineWidth = s * .04; g.beginPath(); g.arc(0, -s * 1.12, s * .27, 0, TAU); g.stroke(); }
    g.restore();
  },
  // grass and weeds along a line of ground
  tufts(g, W, y, r, o, n){ for (let i = 0; i < n; i++){ const x = r() * W, q = (3 + r() * 11) * o.k, y0 = y(x) + 2; g.strokeStyle = rgba(mixRgb(o.dark, o.light, r() * .22)); g.lineWidth = .8 + r() * 1.2; g.beginPath(); for (let j = 0; j < 5; j++){ const a = (r() - .5) * 1.5; g.moveTo(x + j * 1.4, y0); g.quadraticCurveTo(x + j * 1.4 + a * q * .3, y0 - q * .6, x + j * 1.4 + a * q, y0 - q * (.7 + r() * .5)); } g.stroke(); } },
  ground(g, w, y, top, low, rim){ const p = new Path2D(); p.moveTo(-9, w.H + 9); for (let x = -9; x <= w.W + 9; x += 6) p.lineTo(x, y(x)); p.lineTo(w.W + 9, w.H + 9); p.closePath(); let m = 1e9; for (let x = 0; x < w.W; x += 40) m = Math.min(m, y(x)); const gr = g.createLinearGradient(0, m, 0, w.H); gr.addColorStop(0, rgba(top)); gr.addColorStop(1, rgba(low)); g.fillStyle = gr; g.fill(p); if (rim){ g.strokeStyle = rim; g.lineWidth = 1.5; g.beginPath(); for (let x = 0; x <= w.W; x += 6) x ? g.lineTo(x, y(x)) : g.moveTo(x, y(x)); g.stroke(); } return p; },
  // a jack-o'-lantern's body; its candle is lit every frame
  lantern(g, x, y, R, r, bare){
    const cy = y - R * .8; if (!bare){ g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(x, y, R * 1.25, R * .2, 0, 0, TAU); g.fill(); }
    for (const [dx, rx] of [[-.64, .5], [.64, .5], [-.34, .56], [.34, .56], [0, .62]]){ const pg = g.createRadialGradient(x + dx * R - R * .16, cy - R * .42, R * .05, x + dx * R, cy, R * .9); pg.addColorStop(0, '#ffb758'); pg.addColorStop(.45, '#ee7a1c'); pg.addColorStop(1, '#7e3006'); g.fillStyle = pg; g.beginPath(); g.ellipse(x + dx * R, cy, rx * R, R * .82, 0, 0, TAU); g.fill(); }
    g.strokeStyle = '#4b5a24'; g.lineWidth = R * .16; g.beginPath(); g.moveTo(x, cy - R * .78); g.quadraticCurveTo(x + R * .04, cy - R * 1.05, x + R * .22, cy - R * 1.12); g.stroke(); g.lineWidth = R * .05; g.beginPath(); g.moveTo(x + R * .1, cy - R * .95); g.bezierCurveTo(x + R * .5, cy - R * 1.2, x + R * .5, cy - R * .7, x + R * .8, cy - R * .95); g.stroke();
    // the carved face: slanted eyes, a nose, a jagged grin
    const face = new Path2D(), poly = pts => { pts.forEach(([u, v], i) => { const X = x + u * R * .98, Y = cy + v * R * .8; i ? face.lineTo(X, Y) : face.moveTo(X, Y); }); face.closePath(); };
    poly([[-.58, -.36], [-.14, -.12], [-.5, -.04]]); poly([[.58, -.36], [.14, -.12], [.5, -.04]]); poly([[-.08, .1], [.08, .1], [0, -.06]]);
    poly([[-.62, .2], [-.44, .32], [-.3, .22], [-.15, .36], [0, .26], [.15, .36], [.3, .22], [.44, .32], [.62, .2], [.46, .5], [.3, .42], [.15, .6], [0, .5], [-.15, .6], [-.3, .42], [-.46, .5]]);
    g.fillStyle = '#2a0e00'; g.fill(face); return { x, y: cy, R, face, p: r() * TAU };
  },

  // The graveyard: a ruined chapel far off, the wolf's hill, old stones close by
  *paint_yard(w, sc){
    const { W, H, c, gH, nz, k, small } = w, r = sceneRand(71), mr = small ? 46 : Math.max(56, Math.min(158, H * .152));
    sc.moon = { x: small ? W - mr - 14 : W * .905, y: H - gH * 1.32 - mr * .72, r: mr }; sc.roost = { ...sc.moon }; sc.witchY = sc.moon.y - mr * .56;
    yield* this.sky(w, sc, { seed: 7, stars: 1, from: .5, sky: [[0, mixRgb(c[0], [0, 0, 0], .4)], [.55, c[0]], [1, mixRgb(c[0], c[2], .42)]], dark: mixRgb(c[0], [0, 0, 0], .35), lit: mixRgb(c[0], [255, 226, 176], .62) });
    const light = [255, 232, 188], far = mixRgb(w.sil, mixRgb(c[0], c[2], .4), .62), nr = (x, s, a) => nz(x * .005 + s, s, 3) * a;
    let g = this.pane(w, sc, .12, gH * 3);
    const y0 = x => H - gH * 1.24 - nr(x, 4, gH * .5); this.ground(g, w, y0, far, mixRgb(far, w.haze, .3));
    if (!small){          // the chapel: a roofless nave with a great window, a stump of a tower
      const x = W * .205, y = y0(x) + 8, q = gH * .86; g.save(); g.translate(x, y); g.scale(q, q); g.fillStyle = rgba(mixRgb(far, [0, 0, 0], .3));
      g.beginPath(); g.moveTo(-.95, .1); g.lineTo(-.95, -.62); g.lineTo(-.8, -.7); g.lineTo(-.72, -.56); g.lineTo(-.5, -.78); g.lineTo(-.42, -.7); g.lineTo(.02, -1.34); g.lineTo(.12, -1.22); g.lineTo(.16, -1.3); g.lineTo(.56, -.74); g.lineTo(.6, -.4); g.lineTo(.7, -.36); g.lineTo(.72, .1); g.closePath();
      g.moveTo(-.16, -.3); g.lineTo(-.16, -.72); g.quadraticCurveTo(-.12, -.98, .06, -1.08); g.quadraticCurveTo(.24, -.98, .28, -.72); g.lineTo(.28, -.3); g.closePath(); for (const wx of [-.78, -.5]){ g.moveTo(wx, -.18); g.lineTo(wx, -.4); g.quadraticCurveTo(wx + .06, -.52, wx + .12, -.4); g.lineTo(wx + .12, -.18); g.closePath(); } g.fill('evenodd');
      g.beginPath(); g.moveTo(-1.42, .1); g.lineTo(-1.38, -1.32); g.lineTo(-1.24, -1.24); g.lineTo(-1.16, -1.42); g.lineTo(-1.02, -1.2); g.lineTo(-.94, -1.26); g.lineTo(-.9, .1); g.closePath(); g.moveTo(-1.26, -.7); g.lineTo(-1.26, -.94); g.quadraticCurveTo(-1.16, -1.1, -1.06, -.94); g.lineTo(-1.06, -.7); g.closePath(); g.fill('evenodd');
      g.strokeStyle = rgba(mixRgb(far, [0, 0, 0], .3)); g.lineWidth = .035; g.beginPath(); g.moveTo(.06, -.3); g.lineTo(.06, -1.06); g.moveTo(-.16, -.66); g.lineTo(.28, -.66); g.arc(.06, -.74, .12, 0, TAU); g.stroke(); g.restore();
      for (let i = 0; i < 9; i++){ const X = W * (.05 + r() * .62), s = gH * (.12 + r() * .1); g.fillStyle = rgba(mixRgb(far, [0, 0, 0], .12)); const Y = y0(X) + 3; g.fillRect(X - s * .14, Y - s * 1.5, s * .28, s * 1.6); g.fillRect(X - s * .5, Y - s * 1.15, s, s * .26); }
      for (let i = 0; i < 3; i++) this.tree(g, W * [.075, .34, .62][i], y0(W * [.075, .34, .62][i]) + 6, -Math.PI / 2 + (r() - .5) * .3, gH * .32, gH * .06, 4, r, { col: rgba(mixRgb(far, [0, 0, 0], .16)), rim: rgba(light, .07), lit: 1 });
    }
    yield;
    // the hill, with the dead tree leaning in over the moon
    const m = sc.moon, hx = small ? W * .8 : W * .915, hw = small ? W * .5 : W * .26, y1 = x => { const u = Math.abs(x - hx) / hw; return H - gH * .72 - (u < 1 ? gH * .64 * Math.cos(u * Math.PI / 2) ** 2 : 0) - gH * .12 * (nz(x * .006 + 3, 1, 3) - .5); };
    g = this.pane(w, sc, .38, Math.max(gH * 1.8, mr * 3.7), ctx => this.yardLife(w, ctx));
    const rim = g.createRadialGradient(m.x, m.y, mr, m.x, m.y, mr * 4.2); rim.addColorStop(0, 'rgba(255,236,190,.8)'); rim.addColorStop(1, 'rgba(255,236,190,.04)');
    const mid = mixRgb(w.sil, w.haze, .1), tx = small ? W - 6 : W * 1.004, th = mr * 2.7;
    this.tree(g, tx, y1(tx) + 8, -Math.PI / 2 - .22, th * .36, th * .085, 5, r, { col: rgba(w.sil), rim: rgba(light, .4), lit: -1 });
    sc.owl = { x: tx - th * .045, y: y1(tx) - th * .25, s: Math.max(1.4, th * .012) }; g.fillStyle = 'rgba(0,0,0,.7)'; g.beginPath(); g.ellipse(sc.owl.x, sc.owl.y, sc.owl.s * 4.2, sc.owl.s * 3.2, 0, 0, TAU); g.fill();
    const o1 = { stone: mixRgb(w.sil, [120, 108, 156], .3), light, lit: 1 };
    this.ground(g, w, y1, mid, w.sil, rim);
    for (const [x, kind, s, tilt] of small ? [[.3, 0, .24, -.06], [.46, 1, .22, .05]] : [[.42, 2, .26, .06], [.545, 1, .3, -.04], [.6, 0, .24, .1], [.655, 3, .2, -.05], [.71, 1, .22, .07]]) this.grave(g, W * x, y1(W * x) + 5, gH * s, kind, tilt, r, o1);
    if (!small){ // a crypt
      const X = W * .487, Y = y1(X) + 5, s = gH * .34; g.save(); g.translate(X, Y); const p = new Path2D(); p.moveTo(-s, 0); p.lineTo(-s, -s * 1.1); p.lineTo(-s * 1.15, -s * 1.12); p.lineTo(0, -s * 1.78); p.lineTo(s * 1.15, -s * 1.12); p.lineTo(s, -s * 1.1); p.lineTo(s, 0); p.closePath(); this.slab(g, p, s * 1.7, s * 1.7, r, o1); g.fillStyle = 'rgba(2,0,10,.8)'; g.beginPath(); g.roundRect(-s * .3, -s * .8, s * .6, s * .8, [s * .3, s * .3, 0, 0]); g.fill(); g.restore(); }
    g.strokeStyle = rgba(w.sil); g.lineWidth = 1.8 * k; g.beginPath(); const f0 = small ? W * .62 : W * .775, f1 = small ? W * .98 : W * .995, st = 10 * k;       // an iron fence along the hill
    for (let x = f0; x <= f1; x += st){ const y = y1(x); g.moveTo(x, y + 2); g.lineTo(x, y - gH * .19); g.lineTo(x - 1.8 * k, y - gH * .16); g.moveTo(x, y - gH * .19); g.lineTo(x + 1.8 * k, y - gH * .16); }
    for (const q of [.05, .14]) for (let x = f0; x <= f1; x += st) x === f0 ? g.moveTo(x, y1(x) - gH * q) : g.lineTo(x, y1(x) - gH * q); g.stroke();
    this.tufts(g, W, y1, r, { dark: w.sil, light, k: k * .8 }, small ? 30 : 90);
    const wx = m.x + (small ? -mr * .1 : mr * .12); sc.wolf = { x: wx, y: y1(wx) + 2, h: mr * 1.1 }; w.wolf = { ...sc.wolf, ang: 0 };
    yield;
    // close by: earth with a path worn through it, stones you can read
    const y2 = x => H - gH * .5 - gH * .16 * (nz(x * .004 + 8, 5, 3) - .5) - gH * .16 * Math.pow(Math.abs(x / W * 2 - 1), 3), o2 = { stone: mixRgb(w.sil, [138, 126, 176], .46), light, lit: 1 };
    g = this.pane(w, sc, .72, gH * 1.75);
    const body = this.ground(g, w, y2, mixRgb(w.sil, w.haze, .2), mixRgb(w.sil, [0, 0, 0], .3), 'rgba(255,236,190,.16)');
    g.save(); g.clip(body); const pg = g.createLinearGradient(0, H - gH * .6, 0, H); pg.addColorStop(0, rgba(w.haze, .4)); pg.addColorStop(1, rgba(w.haze, .1)); g.fillStyle = pg; g.beginPath(); g.moveTo(W * .5, H - gH * .7); g.bezierCurveTo(W * .42, H - gH * .4, W * .6, H - gH * .3, W * .36, H + 4); g.lineTo(W * .62, H + 4); g.bezierCurveTo(W * .7, H - gH * .3, W * .5, H - gH * .36, W * .53, H - gH * .7); g.fill();
    for (let i = 0; i < W / 5; i++){ g.fillStyle = r() < .4 ? rgba(light, .05 + r() * .06) : 'rgba(0,0,8,.2)'; g.beginPath(); g.ellipse(r() * W, H - r() * gH * .55, 1 + r() * 5, .8 + r() * 1.6, 0, 0, TAU); g.fill(); } g.restore();
    for (const [x, kind, s, tilt] of small ? [[.1, 0, .5, -.08], [.93, 2, .44, .07]] : [[.034, 0, .66, -.07], [.125, 1, .56, .06], [.225, 3, .5, -.05], [.32, 2, .42, .05], [.745, 0, .48, -.06], [.955, 2, .64, .05]]) this.grave(g, W * x, y2(W * x) + 9, gH * s, kind, tilt, r, o2);
    this.tufts(g, W, y2, r, { dark: w.sil, light, k: k * 1.2 }, small ? 34 : 110);
    yield;
    g = this.pane(w, sc, 1, gH * .9, ctx => this.candles(w, ctx));
    sc.pumps = (small ? [[.2, 20], [.52, 15]] : [[.075, 30], [.172, 20], [.292, 27], [.42, 17], [.64, 20], [.83, 24], [.978, 31]]).map(([x, R]) => this.lantern(g, W * x, H - gH * .13 - (R % 3) * 3, R * k, r));
  },

  // The wood: trunks like pillars, moonlight falling between them, and company
  *paint_wood(w, sc){
    const { W, H, c, gH, nz, k, small } = w, r = sceneRand(207), mr = small ? 40 : Math.max(50, Math.min(130, H * .12));
    const teal = mixRgb(c[0], [40, 110, 130], .5), light = [214, 236, 255], fog = mixRgb(c[0], [96, 150, 176], .5);
    sc.moon = { x: W * (small ? .74 : .705), y: H * (small ? .2 : .235), r: mr }; sc.roost = { x: sc.moon.x, y: sc.moon.y + mr, r: mr * .9 };
    yield* this.sky(w, sc, { seed: 23, stars: .5, from: .46, reach: 3.6, sky: [[0, mixRgb(teal, [0, 0, 0], .62)], [.5, mixRgb(teal, [0, 0, 0], .3)], [1, fog]], dark: mixRgb(teal, [0, 0, 0], .5), lit: mixRgb(teal, light, .6) });
    const sil = mixRgb(mixRgb(c[0], teal, .4), [0, 0, 0], .72), o = { lit: 1, light };
    const pole = (g, x, wd, y, col, rim, lean) => { g.fillStyle = col; g.beginPath(); g.moveTo(x - wd * .5 + lean, -20); for (let v = 0; v <= 8; v++){ const u = v / 8, q = wd * (.36 + .16 * u + .5 * u ** 9); g.lineTo(x - q + lean * (1 - u) + (nz(x + v, v, 2) - .5) * wd * .24, u * y); } for (let v = 8; v >= 0; v--){ const u = v / 8, q = wd * (.36 + .16 * u + .5 * u ** 9); g.lineTo(x + q + lean * (1 - u) + (nz(x + v * 2, v + 9, 2) - .5) * wd * .24, u * y); } g.fill(); g.strokeStyle = rim; g.lineWidth = Math.max(.8, wd * .07); const s = x < sc.moon.x ? 1 : -1; g.beginPath(); for (let v = 0; v <= 8; v++){ const u = v / 8, X = x + s * wd * (.33 + .16 * u + .46 * u ** 9) + lean * (1 - u) + (nz(x + (s > 0 ? v * 2 : v), s > 0 ? v + 9 : v, 2) - .5) * wd * .24; v ? g.lineTo(X, u * y) : g.moveTo(X, -20); } g.stroke(); };
    let g = this.pane(w, sc, .1, H);
    const y0 = x => H - gH * 1.5 - nz(x * .005, 4, 3) * gH * .5;
    for (let i = 0, n = small ? 12 : 34; i < n; i++){ const x = (i + r()) / n * W, q = r(), col = mixRgb(fog, sil, .3 + q * .2); pole(g, x, (5 + q * 9) * k, y0(x) + 8, rgba(col), rgba(light, .05), (r() - .5) * 16); if (q > .45) for (let j = 0; j < 3; j++) this.tree(g, x, H * (.06 + r() * .4), r() < .5 ? -.5 : -2.6, 26 * k, 3.4 * k, 2, r, { col: rgba(col), rim: 'rgba(0,0,0,0)', lit: 1 }); }
    this.ground(g, w, y0, mixRgb(fog, sil, .36), mixRgb(fog, sil, .5)); yield;
    // the moon's light, falling through
    const m = sc.moon; g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 15; i++){ const a = .35 + i / 15 * 2.5 + (r() - .5) * .1, sp = .022 + r() * .045, L = H * 1.3, bg = g.createRadialGradient(m.x, m.y, mr * .6, m.x, m.y, L); bg.addColorStop(0, rgba(light, .15 + r() * .1)); bg.addColorStop(.55, rgba(light, .04)); bg.addColorStop(1, rgba(light, 0)); g.fillStyle = bg; g.beginPath(); g.moveTo(m.x + Math.cos(a) * mr * .5, m.y + Math.sin(a) * mr * .5); g.lineTo(m.x + Math.cos(a - sp) * L, m.y + Math.sin(a - sp) * L); g.lineTo(m.x + Math.cos(a + sp) * L, m.y + Math.sin(a + sp) * L); g.fill(); }
    yield;
    g = this.pane(w, sc, .42, H, ctx => this.woodEyes(w, ctx));
    const y1 = x => H - gH * .95 - nz(x * .006 + 7, 2, 3) * gH * .42, col1 = mixRgb(sil, fog, .16);
    for (const x of small ? [.12, .5, .9] : [.115, .2, .3, .735, .815, .9]){ const X = W * x + (r() - .5) * 20, wd = (17 + r() * 15) * k; pole(g, X, wd, y1(X) + 12, rgba(col1), rgba(light, .16), (r() - .5) * 30); for (let j = 0; j < 4; j++) this.tree(g, X, H * (.03 + j * .11 + r() * .06), (j % 2 ? -.35 : -2.8) + (r() - .5) * .5, (30 + r() * 22) * k, wd * .3, 3, r, { col: rgba(col1), rim: rgba(light, .12), lit: X < m.x ? 1 : -1 }); }
    const b1 = this.ground(g, w, y1, col1, sil, rgba(light, .12));
    g.save(); g.clip(b1); for (let i = 0; i < W / 3; i++){ g.fillStyle = r() < .5 ? rgba(mixRgb(c[1], sil, .55 + r() * .3), .5) : 'rgba(0,6,12,.35)'; g.beginPath(); g.ellipse(r() * W, H - r() * gH * 1.3, 2 + r() * 4, 1 + r() * 1.4, r() * 3, 0, TAU); g.fill(); } g.restore();
    sc.eyes = Array.from({ length: small ? 7 : 17 }, () => ({ x: r() < .5 ? r() * .3 : .7 + r() * .3, y: small ? .72 + r() * .12 : .34 + r() * .44, s: .6 + r() * .9, p: r() * TAU, sp: .25 + r() * .3, c: r() < .3 ? [255, 96, 60] : r() < .5 ? [190, 255, 110] : [255, 214, 90] }));
    yield;
    // the two old ones that frame the way, with a face each
    g = this.pane(w, sc, .85, H, ctx => this.treeFaces(w, ctx)); sc.faces = [];
    const old = (x, wd, s) => {
      const base = H - gH * .28, L = v => wd * (.42 + .1 * Math.sin(v * 7 + x) * .3 + .14 * v + .95 * v ** 7), p = new Path2D(); p.moveTo(x - L(0), -20); for (let i = 0; i <= 24; i++){ const v = i / 24; p.lineTo(x - L(v) - (nz(v * 6, x * .01, 3) - .5) * wd * .22, v * base); } p.quadraticCurveTo(x - wd * .7, base - wd * .1, x - wd * .3, base + wd * .1); p.quadraticCurveTo(x, base - wd * .16, x + wd * .3, base + wd * .1); p.quadraticCurveTo(x + wd * .7, base - wd * .1, x + L(1), base); for (let i = 24; i >= 0; i--){ const v = i / 24; p.lineTo(x + L(v) + (nz(v * 6 + 4, x * .01 + 7, 3) - .5) * wd * .22, v * base); } p.closePath();
      const gr = g.createLinearGradient(x - wd * .6 * s, 0, x + wd * .6 * s, 0); gr.addColorStop(0, rgba(mixRgb(sil, [0, 0, 0], .5))); gr.addColorStop(.6, rgba(sil)); gr.addColorStop(1, rgba(mixRgb(sil, light, .26))); g.fillStyle = gr; g.fill(p); g.save(); g.clip(p);
      for (let i = 0; i < 46; i++){ const u = (r() * 2 - 1) * .95, v0 = r() * .8, a = r() < .55; g.strokeStyle = a ? 'rgba(0,3,8,.5)' : rgba(light, (.03 + r() * .09) * (u * s > 0 ? 1.5 : .5)); g.lineWidth = 1 + r() * wd * .03; g.beginPath(); for (let j = 0; j <= 10; j++){ const v = Math.min(1, v0 + j * .03), X = x + u * L(v) + (nz(v * 9 + i, i * .7, 2) - .5) * wd * .16; j ? g.lineTo(X, v * base) : g.moveTo(X, v * base); } g.stroke(); }
      g.restore(); g.strokeStyle = rgba(light, .3); g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i <= 24; i++){ const v = i / 24, X = x + s * (L(v) - 1) + s * (nz(v * 6 + (s > 0 ? 4 : 0), x * .01 + (s > 0 ? 7 : 0), 3) - .5) * wd * .22; i ? g.lineTo(X, v * base) : g.moveTo(X, -20); } g.stroke();
      for (let j = 0; j < 3; j++) this.tree(g, x + s * wd * .34, H * (.05 + j * .1), s > 0 ? -.2 + j * .25 : Math.PI + .2 - j * .25, wd * (.62 + r() * .2), wd * .17, 4, r, { col: rgba(sil), rim: rgba(light, .16), lit: s });
      // the face: a scowl, a long nose of bark, a mouth that hangs open
      x += s * wd * .2; const fy = H * .47, q = wd * .36, f = new Path2D(), Q = (pts) => { pts.forEach(([u, v], i) => i ? f.lineTo(x + u * q, fy + v * q) : f.moveTo(x + u * q, fy + v * q)); f.closePath(); };
      Q([[-.62, -.42], [-.36, -.32], [-.13, -.06], [-.36, .02], [-.6, -.1]]); Q([[.62, -.42], [.36, -.32], [.13, -.06], [.36, .02], [.6, -.1]]); Q([[-.44, .52], [-.2, .42], [.02, .5], [.22, .4], [.46, .54], [.38, .92], [.2, 1.04], [.12, .88], [-.02, 1.2], [-.16, .94], [-.3, 1.02]]);
      g.fillStyle = rgba(mixRgb(sil, [0, 0, 0], .7)); g.fill(f); g.strokeStyle = rgba(light, .16); g.lineWidth = 1.4; g.stroke(f); g.strokeStyle = 'rgba(0,3,8,.6)'; g.lineWidth = q * .07; g.beginPath(); g.moveTo(x - q * .7, fy - q * .62); g.quadraticCurveTo(x - q * .3, fy - q * .56, x - q * .06, fy - q * .16); g.moveTo(x + q * .7, fy - q * .62); g.quadraticCurveTo(x + q * .3, fy - q * .56, x + q * .06, fy - q * .16); g.moveTo(x - q * .1, fy); g.quadraticCurveTo(x - q * .16, fy + q * .3, x, fy + q * .32); g.stroke();
      sc.faces.push({ x, y: fy + q * .2, q, f, p: r() * TAU });
    };
    if (small){ old(W * -.03, 62, 1); old(W * 1.03, 66, -1); } else { old(W * .03, W * .125, 1); old(W * .972, W * .135, -1); }
    yield;
    const y2 = x => H - gH * .4 - nz(x * .005 + 2, 9, 3) * gH * .2; g = this.pane(w, sc, 1, gH * 1.1, ctx => this.candles(w, ctx));
    this.ground(g, w, y2, mixRgb(sil, fog, .1), mixRgb(sil, [0, 0, 0], .4), rgba(light, .12)); this.tufts(g, W, y2, r, { dark: sil, light, k: k * 1.4 }, small ? 34 : 120);
    // toadstools that glow a little
    sc.caps = []; for (let i = 0; i < (small ? 6 : 17); i++){ const x = r() * W, y = y2(x) + 4 + r() * gH * .22, s = (4 + r() * 7) * k; g.fillStyle = rgba(mixRgb(light, sil, .3)); g.beginPath(); g.moveTo(x - s * .22, y); g.lineTo(x - s * .14, y - s * 1.2); g.lineTo(x + s * .14, y - s * 1.2); g.lineTo(x + s * .22, y); g.fill(); const cg = g.createLinearGradient(0, y - s * 2.1, 0, y - s); cg.addColorStop(0, rgba(mixRgb([120, 240, 214], [255, 255, 255], .3))); cg.addColorStop(1, rgba([40, 130, 150])); g.fillStyle = cg; g.beginPath(); g.ellipse(x, y - s * 1.1, s, s * .95, 0, Math.PI, 0); g.fill(); sc.caps.push({ x, y: y - s * 1.3, s, p: r() * TAU }); }
    sc.pumps = (small ? [[.3, 16]] : [[.16, 21], [.56, 17], [.86, 24]]).map(([x, R]) => this.lantern(g, W * x, H - gH * .12, R * k, r));
  },
  // The manor: three storeys of bad carpentry, a storm at its back
  *paint_manor(w, sc){
    const { W, H, c, gH, nz, k, small } = w, r = sceneRand(311), mr = small ? 30 : Math.max(38, Math.min(92, H * .088)), light = [226, 220, 255];
    sc.moon = { x: W * (small ? .2 : .125), y: H * (small ? .17 : .25), r: mr };
    const slate = mixRgb(c[0], [70, 78, 112], .4);
    yield* this.sky(w, sc, { seed: 41, stars: .25, from: .4, reach: 4.4, sky: [[0, mixRgb(slate, [0, 0, 0], .62)], [.55, mixRgb(slate, [0, 0, 0], .28)], [1, mixRgb(slate, c[1], .24)]], dark: mixRgb(slate, [0, 0, 0], .58), lit: mixRgb(slate, light, .62) });
    const sil = mixRgb(w.sil, [0, 0, 10], .2), far = mixRgb(sil, slate, .55);
    let g = this.pane(w, sc, .12, gH * 2.6); const y0 = x => H - gH * 1.3 - nz(x * .004 + 5, 3, 3) * gH * .8; this.ground(g, w, y0, far, mixRgb(far, slate, .3)); for (let i = 0; i < W / 26; i++){ const x = r() * W, y = y0(x) + 4, h = gH * (.12 + r() * .16); g.fillStyle = rgba(mixRgb(far, [0, 0, 0], .1)); g.beginPath(); g.moveTo(x - h * .24, y); g.lineTo(x, y - h); g.lineTo(x + h * .24, y); g.fill(); } yield;
    // the house, in units of u, standing on (bx, by)
    const u = small ? H * .058 : Math.min(H * .102, W * .064), bx = W * (small ? .66 : .848), hill = x => { const v = Math.abs(x - bx) / (u * 5.4); return H - gH * .82 - (v < 1 ? gH * .46 * Math.cos(v * Math.PI / 2) ** 2 : 0) - nz(x * .006 + 1, 4, 3) * gH * .16; }, by = hill(bx) + u * .08;
    g = this.pane(w, sc, .36, H - by + u * 6.4, ctx => this.manorLife(w, ctx)); sc.wins = []; sc.tower = null;
    const wall = mixRgb(sil, [104, 90, 150], .3), roof = mixRgb(sil, [58, 44, 96], .32), trim = mixRgb(sil, [168, 150, 214], .36), rim = rgba(light, .42);
    const part = (ox, oy, rot, draw) => { g.save(); g.translate(bx + ox * u, by + oy * u); g.rotate(rot); draw((x, y) => { const s = Math.sin(rot), q = Math.cos(rot); return [bx + ox * u + (x * q - y * s) * u, by + oy * u + (x * s + y * q) * u]; }); g.restore(); };
    const poly = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x * u, y * u) : g.moveTo(x * u, y * u)); g.closePath(); g.fill(); };
    const line = (pts, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x * u, y * u) : g.moveTo(x * u, y * u)); g.stroke(); };
    const wood = (x0, y0, x1, y1) => { const gr = g.createLinearGradient(x0 * u, 0, x1 * u, 0); gr.addColorStop(0, rgba(mixRgb(wall, light, .16))); gr.addColorStop(.3, rgba(wall)); gr.addColorStop(1, rgba(mixRgb(wall, [0, 0, 0], .42))); g.fillStyle = gr; g.fillRect(x0 * u, y0 * u, (x1 - x0) * u, (y1 - y0) * u); g.strokeStyle = 'rgba(0,0,8,.3)'; g.lineWidth = Math.max(.6, u * .012); g.beginPath(); for (let y = y0 + .1; y < y1; y += .105){ g.moveTo(x0 * u, y * u); g.lineTo(x1 * u, (y + (r() - .5) * .02) * u); } g.stroke(); for (let i = 0; i < 5; i++){ g.fillStyle = 'rgba(0,0,8,.3)'; g.fillRect((x0 + r() * (x1 - x0 - .3)) * u, (y0 + Math.floor(r() * (y1 - y0) / .105) * .105) * u, (.12 + r() * .2) * u, .1 * u); } };
    const tiles = (pts, y0, y1) => { poly(pts, rgba(roof)); g.save(); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x * u, y * u) : g.moveTo(x * u, y * u)); g.clip(); g.strokeStyle = 'rgba(0,0,8,.4)'; g.lineWidth = Math.max(.6, u * .013); g.beginPath(); for (let y = y0, j = 0; y < y1; y += .1, j++) for (let x = -3; x < 3; x += .13){ const X = x + (j % 2) * .065; g.moveTo(X * u, y * u); g.quadraticCurveTo((X + .065) * u, (y + .07) * u, (X + .13) * u, y * u); } g.stroke(); g.restore(); };
    const pane4 = (at, x, y, ww, h, lit, kind) => { g.fillStyle = rgba(trim); const arch = kind === 'arch'; const shape = q => { g.beginPath(); if (kind === 'round') g.arc(x * u, y * u, (ww / 2 + q) * u, 0, TAU); else g.roundRect((x - ww / 2 - q) * u, (y - h - q) * u, (ww + q * 2) * u, (h + q * 1.4) * u, arch ? [(ww / 2 + q) * u, (ww / 2 + q) * u, 0, 0] : 0); }; shape(.05); g.fill(); shape(0); g.fillStyle = lit ? '#4a1c06' : rgba(mixRgb(sil, light, .1)); g.fill(); g.strokeStyle = rgba(mixRgb(sil, [0, 0, 0], .3)); g.lineWidth = u * .028; g.beginPath(); if (kind === 'round'){ g.moveTo((x - ww / 2) * u, y * u); g.lineTo((x + ww / 2) * u, y * u); g.moveTo(x * u, (y - ww / 2) * u); g.lineTo(x * u, (y + ww / 2) * u); } else { g.moveTo(x * u, (y - h) * u); g.lineTo(x * u, y * u); g.moveTo((x - ww / 2) * u, (y - h * .52) * u); g.lineTo((x + ww / 2) * u, (y - h * .52) * u); } g.stroke();
      if (kind !== 'round' && r() < .7){ g.save(); g.translate((x + ww / 2 + .02) * u, (y - h) * u); g.rotate((r() - .3) * .22); g.fillStyle = rgba(mixRgb(sil, trim, .5)); g.fillRect(0, 0, ww * .42 * u, h * u); g.strokeStyle = 'rgba(0,0,8,.4)'; g.lineWidth = u * .01; g.beginPath(); for (let i = 1; i < 6; i++){ g.moveTo(0, h * i / 6 * u); g.lineTo(ww * .42 * u, h * i / 6 * u); } g.stroke(); g.restore(); }
      const [X, Y] = at(x, kind === 'round' ? y : y - h / 2); sc.wins.push({ x: X, y: Y, w: ww * u, h: (kind === 'round' ? ww : h) * u, kind, lit, p: r() * TAU, who: false }); };
    const cap = (x0, x1, y) => { g.fillStyle = rgba(trim); g.fillRect((x0 - .06) * u, (y - .05) * u, (x1 - x0 + .12) * u, .07 * u); };
    part(-2.02, -2.4, -.07, () => { poly([[-.14, 0], [-.12, -.72], [.12, -.72], [.14, 0]], rgba(mixRgb(wall, light, .06))); line([[-.13, 0], [-.12, -.72]], rim, k); cap(-.12, .12, -.72); });
    part(-1.4, 0, -.018, at => { wood(-.84, -1.98, .86, .1); cap(-.84, .86, -1); tiles([[-1, -1.95], [-.66, -2.74], [.66, -2.74], [1, -1.95]], -2.74, -1.9); line([[-1, -1.95], [-.66, -2.74], [.66, -2.74]], rim, 1.4 * k); cap(-.98, .98, -1.92); for (let x = -.6; x <= .62; x += .1) line([[x, -2.74], [x, -2.9]], rgba(trim), u * .018); line([[-.62, -2.88], [.64, -2.88]], rgba(trim), u * .02);
      poly([[-.32, -2.02], [-.32, -2.4], [0, -2.68], [.32, -2.4], [.32, -2.02]], rgba(wall)); pane4(at, 0, -2.08, .26, .32, true, 'arch'); for (const [x, y, l] of [[-.5, -.28, 1], [.04, -.28, 0], [.54, -.28, 1], [-.5, -1.22, 0], [.04, -1.22, 1], [.54, -1.22, 1]]) pane4(at, x, y, .26, .46, !!l); });
    part(.72, -3, .06, () => { poly([[-.12, 0], [-.1, -.95], [.12, -.95], [.14, 0]], rgba(mixRgb(wall, light, .04))); line([[-.12, 0], [-.1, -.95]], rim, k); cap(-.1, .12, -.95); });
    part(.2, 0, .012, at => { wood(-.8, -2.42, .82, .1); poly([[-.8, -2.4], [.02, -3.62], [.84, -2.4]], rgba(mixRgb(wall, [0, 0, 0], .1))); tiles([[-1, -2.28], [-.88, -2.52], [.02, -3.86], [.92, -2.52], [1.02, -2.28], [.78, -2.4], [.02, -3.5], [-.76, -2.4]], -3.9, -2.2); line([[-1, -2.28], [.02, -3.86]], rim, 1.6 * k); pane4(at, .02, -2.88, .42, .42, true, 'round'); cap(-.8, .82, -1.3); for (const [x, y, l] of [[-.46, -1.52, 1], [.02, -1.52, 1], [.5, -1.52, 0]]) pane4(at, x, y, .28, .56, !!l, 'arch');
      poly([[-.62, -.98], [-.5, -1.2], [.54, -1.2], [.66, -.98]], rgba(roof)); for (const x of [-.52, -.26, .3, .56]){ g.fillStyle = rgba(trim); g.fillRect((x - .03) * u, -.98 * u, .06 * u, 1.06 * u); } g.fillStyle = '#4a1c06'; g.beginPath(); g.roundRect(-.13 * u, -.74 * u, .3 * u, .8 * u, [.15 * u, .15 * u, 0, 0]); g.fill(); const [dx, dy] = at(.02, -.36); sc.wins.push({ x: dx, y: dy, w: .3 * u, h: .78 * u, kind: 'arch', lit: true, p: 1, door: true }); for (let i = 0; i < 3; i++){ g.fillStyle = rgba(mixRgb(trim, [0, 0, 0], .2 + i * .16)); g.fillRect((-.34 - i * .08) * u, (.02 + i * .07) * u, (.72 + i * .16) * u, .07 * u); } });
    part(1.46, 0, .034, at => { wood(-.46, -3.42, .46, .12); g.fillStyle = 'rgba(0,0,10,.26)'; g.fillRect(.12 * u, -3.42 * u, .34 * u, 3.54 * u); for (const y of [-1.18, -2.3]) cap(-.46, .46, y); const lean = .2; tiles([[-.66, -3.36], [-.36, -4.1], [lean, -5.32], [.42, -4.06], [.68, -3.36]], -5.4, -3.3); line([[-.66, -3.36], [-.36, -4.1], [lean, -5.32]], rim, 1.7 * k); cap(-.6, .62, -3.34); line([[lean, -5.3], [lean + .02, -5.74]], rgba(trim), u * .03); line([[lean - .16, -5.52], [lean + .2, -5.48]], rgba(trim), u * .024); poly([[lean + .2, -5.56], [lean + .34, -5.47], [lean + .19, -5.4]], rgba(trim)); for (const [y, l] of [[-.36, 1], [-1.5, 0], [-2.56, 1]]) pane4(at, 0, y, .3, .6, !!l, 'arch'); const [tx, ty] = at(0, -3.6); sc.tower = { x: tx, y: ty }; });
    sc.roost = { x: sc.tower.x, y: sc.tower.y - u * .6, r: u * .9 };
    const body = this.ground(g, w, hill, mixRgb(sil, w.haze, .14), sil, rgba(light, .14));
    // the drive winds up to the door, lamps along it
    g.save(); g.clip(body); const X = bx + .2 * u, Y = by + u * .1, pg = g.createLinearGradient(0, Y, 0, H); pg.addColorStop(0, rgba(mixRgb(w.haze, c[1], .3), .55)); pg.addColorStop(1, rgba(w.haze, .22)); g.fillStyle = pg; g.beginPath(); g.moveTo(X - u * .3, Y); g.bezierCurveTo(X - u * .4, Y + gH * .36, X - u * 3.8, Y + gH * .28, W * .52, H + 6); g.lineTo(W * .7, H + 6); g.bezierCurveTo(X - u * 1.6, Y + gH * .5, X + u * .7, Y + gH * .34, X + u * .3, Y); g.fill(); g.restore();
    sc.lamps = []; const lamp = (x, y, s) => { g.strokeStyle = rgba(mixRgb(sil, [0, 0, 0], .3)); g.lineWidth = s * .08; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - s); g.stroke(); g.fillStyle = g.strokeStyle; g.beginPath(); g.moveTo(x - s * .17, y - s * 1.3); g.lineTo(x, y - s * 1.5); g.lineTo(x + s * .17, y - s * 1.3); g.fill(); g.fillRect(x - s * .12, y - s, s * .24, s * .05); g.lineWidth = s * .03; g.strokeRect(x - s * .1, y - s * 1.3, s * .2, s * .3); sc.lamps.push({ x, y: y - s * 1.15, s, p: r() * TAU }); };
    if (!small){ lamp(W * .655, hill(W * .655) + 6, gH * .5); lamp(W * .745, hill(W * .745) + 3, gH * .34); } this.tufts(g, W, hill, r, { dark: sil, light, k: k * .8 }, small ? 30 : 90);
    yield;
    // on the left the gate, and an oak that has seen hangings
    const y2 = x => H - gH * .46 - nz(x * .005 + 8, 6, 3) * gH * .16; g = this.pane(w, sc, .78, H, ctx => this.gateLife(w, ctx)); const o = { stone: mixRgb(sil, [128, 122, 168], .4), light, lit: -1 };
    if (!small){ this.tree(g, W * -.008, y2(0) + 20, -Math.PI / 2 + .24, H * .17, W * .034, 5, r, { col: rgba(mixRgb(sil, [0, 0, 0], .15)), rim: rgba(light, .3), lit: 1 }); }
    this.ground(g, w, y2, mixRgb(sil, w.haze, .1), mixRgb(sil, [0, 0, 0], .4), rgba(light, .14));
    const post = (x, s) => { const p = new Path2D(), y = y2(x) + 10; g.save(); g.translate(x, y); p.rect(-s * .2, -s * 1.5, s * .4, s * 1.5); p.rect(-s * .27, -s * 1.62, s * .54, s * .13); p.rect(-s * .27, -s * .16, s * .54, s * .16); this.slab(g, p, s * .5, s * 1.5, r, o); g.strokeStyle = 'rgba(4,0,16,.4)'; g.lineWidth = s * .014; g.beginPath(); for (let i = 1; i < 7; i++){ g.moveTo(-s * .2, -s * i * .21); g.lineTo(s * .2, -s * i * .21); g.moveTo((i % 2 ? -.04 : .06) * s, -s * i * .21); g.lineTo((i % 2 ? -.04 : .06) * s, -s * (i + 1) * .21 + s * .02); } g.stroke(); g.restore(); return [x, y - s * 1.62]; };
    const gs = small ? gH * .8 : gH * 1.02, [ax, ay] = post(W * (small ? .1 : .075), gs), [bx2, by2] = post(W * (small ? .42 : .235), gs);
    g.strokeStyle = rgba(mixRgb(sil, [0, 0, 0], .4)); const leaf = (x, d, q) => { const y = y2(x) + 6; g.lineWidth = gs * .026; g.beginPath(); for (let i = 0; i <= 5; i++){ const X = x + d * i * gs * .1 * q, h = gs * (1.02 + .2 * Math.sin(i / 5 * Math.PI / 2)); g.moveTo(X, y); g.lineTo(X, y - h); } for (const v of [.12, .92]){ g.moveTo(x, y - gs * v); g.lineTo(x + d * gs * .5 * q, y - gs * (v + (v > .5 ? .14 : 0))); } g.stroke(); g.lineWidth = gs * .02; g.beginPath(); for (let i = 0; i < 2; i++){ const X = x + d * gs * (.14 + i * .22) * q; g.moveTo(X + 6, y - gs * .55); g.arc(X, y - gs * .55, gs * .07, 0, TAU); } g.stroke(); }; leaf(ax + gs * .24, 1, 1); leaf(bx2 - gs * .24, -1, .55);
    sc.gate = { x: bx2, y: by2, s: gs, crow: { x: ax, y: ay } }; g.fillStyle = rgba(mixRgb(sil, [0, 0, 0], .3)); g.fillRect(bx2 - gs * .1, by2 - gs * .3, gs * .2, gs * .04); g.fillRect(bx2 - gs * .1, by2 - gs * .03, gs * .2, gs * .04); g.lineWidth = gs * .02; g.strokeRect(bx2 - gs * .08, by2 - gs * .28, gs * .16, gs * .27); g.beginPath(); g.moveTo(bx2 - gs * .13, by2 - gs * .29); g.lineTo(bx2, by2 - gs * .42); g.lineTo(bx2 + gs * .13, by2 - gs * .29); g.fill();
    this.tufts(g, W, y2, r, { dark: mixRgb(sil, [0, 0, 0], .3), light, k: k * 1.2 }, small ? 34 : 110);
    yield;
    g = this.pane(w, sc, 1, gH * .9, ctx => this.candles(w, ctx)); sc.pumps = (small ? [[.24, 18], [.62, 14]] : [[.045, 26], [.3, 19], [.41, 24], [.73, 17], [.93, 28]]).map(([x, R]) => this.lantern(g, W * x, H - gH * .13 - (R % 3) * 3, R * k, r));
  },

  // The witching hour: a blood moon behind the stones, something in the pot
  *paint_stones(w, sc){
    const { W, H, c, gH, nz, k, small } = w, r = sceneRand(509), mr = small ? W * .4 : Math.min(H * .35, W * .22), light = [255, 170, 120];
    sc.moon = { x: W * .5, y: H * (small ? .52 : .53), r: mr, big: true }; sc.roost = { x: W * .5, y: H * .3, r: mr * .62 };
    const red = mixRgb(c[0], [96, 14, 24], .6);
    sc.moon.limb = true;
    yield* this.sky(w, sc, { seed: 63, stars: .6, from: .45, reach: 1.7, blood: [150, 34, 24], sky: [[0, mixRgb(c[0], [0, 0, 0], .5)], [.6, mixRgb(red, [0, 0, 0], .3)], [1, mixRgb(red, [170, 46, 30], .35)]], dark: mixRgb(red, [0, 0, 0], .7), lit: mixRgb(red, [255, 120, 70], .5) });
    const sil = mixRgb(mixRgb(c[0], [40, 6, 14], .5), [0, 0, 0], .72), far = mixRgb(sil, red, .5), M = sc.moon, S = sc.sky.getContext('2d');
    S.globalCompositeOperation = 'lighter'; stamp(S, [170, 40, 24], M.x, M.y, M.r * 2, .5); stamp(S, [210, 70, 40], M.x, M.y, M.r * 1.3, .34); S.globalCompositeOperation = 'source-over'; S.globalAlpha = 1; S.drawImage(sc.blood, M.x - M.r - 1, M.y - M.r - 1, M.r * 2 + 2, M.r * 2 + 2); sc.gold = sc.blood = null;
    let g = this.pane(w, sc, .14, gH * 2.7); const y0 = x => H - gH * 1.36 - nz(x * .004 + 2, 8, 3) * gH * .4; this.ground(g, w, y0, far, mixRgb(far, red, .3));
    for (let i = 0; i < W / 9; i++){ const x = r() * W, y = y0(x) + 5, h = gH * (.16 + r() * .3); g.fillStyle = rgba(mixRgb(far, [0, 0, 0], r() * .2)); g.beginPath(); g.moveTo(x - h * .16, y); g.lineTo(x - h * .05, y - h * .6); g.lineTo(x, y - h); g.lineTo(x + h * .06, y - h * .55); g.lineTo(x + h * .17, y); g.fill(); } yield;
    g = this.pane(w, sc, .4, gH * 3.6, ctx => this.runes(w, ctx)); const y1 = x => H - gH * .84 - nz(x * .005 + 4, 6, 3) * gH * .2, o = { stone: mixRgb(sil, [150, 104, 118], .36), light, lit: 1 }; sc.runes = [];
    const rock = (x, h, wd, tilt) => { const y = y1(x) + 8, p = new Path2D(), n = 5; o.lit = x < W / 2 ? 1 : -1; g.save(); g.translate(x, y); g.rotate(tilt); p.moveTo(-wd * .54, 4); for (let i = 1; i <= n; i++) p.lineTo(-wd * (.52 - .1 * i / n) + (r() - .5) * wd * .12, -h * i / n * .97); p.lineTo(-wd * .1, -h * (1 + r() * .05)); p.lineTo(wd * (.3 + r() * .1), -h * (.95 + r() * .06)); for (let i = n - 1; i >= 1; i--) p.lineTo(wd * (.52 - .1 * i / n) + (r() - .5) * wd * .12, -h * i / n); p.lineTo(wd * .54, 4); p.closePath(); this.slab(g, p, wd, h, r, o); g.restore(); if (h > gH * .9 || small) for (let i = 0; i < 3; i++) sc.runes.push({ x: x + Math.sin(tilt) * h * (.38 + i * .2), y: y - h * (.38 + i * .2), s: wd * .24, kind: Math.floor(r() * 5), p: r() * TAU, tilt }); return y - h; };
    if (small){ rock(W * .1, gH * 1.6, 34, -.05); rock(W * .92, gH * 1.8, 38, .04); rock(W * .34, gH * .9, 22, .03); rock(W * .66, gH, 24, -.04); }
    else {
      rock(W * .435, gH * .74, gH * .24, -.05); rock(W * .5, gH * .86, gH * .26, .02); rock(W * .566, gH * .76, gH * .24, .05); rock(W * .345, gH * 1.02, gH * .32, -.06); rock(W * .652, gH * 1.06, gH * .33, .05);
      for (const [a, b] of [[.045, .118], [.838, .915]]){ const t0 = rock(W * a, gH * 1.62, gH * .4, -.02), t1 = rock(W * b, gH * 1.58, gH * .4, .02), y = Math.min(t0, t1) + gH * .03, p = new Path2D(), wd = W * (b - a) + gH * .62; o.lit = a < .5 ? 1 : -1; g.save(); g.translate(W * (a + b) / 2, y); g.rotate(a < .5 ? -.02 : .03); p.moveTo(-wd * .5, 0); p.lineTo(-wd * .49, -gH * .3); p.lineTo(-wd * .1, -gH * .35); p.lineTo(wd * .47, -gH * .31); p.lineTo(wd * .5, 0); p.closePath(); this.slab(g, p, wd * .6, gH * .34, r, o); g.restore(); }
      rock(W * .755, gH * 1.2, gH * .34, .09); rock(W * .985, gH * 1.24, gH * .36, .1);
    }
    this.ground(g, w, y1, mixRgb(sil, red, .3), sil, rgba(light, .3)); this.tufts(g, W, y1, r, { dark: sil, light, k }, small ? 30 : 100); yield;
    // the fire and the pot, up on the rise where everyone can see
    sc.pot = { x: W * (small ? .24 : .232), y: H - gH * .74, r: gH * (small ? .36 : .4) }; g = this.pane(w, sc, .62, gH * 2.4, ctx => this.brew(w, ctx)); const P = sc.pot, R = P.r, y2 = x => H - gH * .56 - nz(x * .005 + 1, 3, 3) * gH * .14;
    this.ground(g, w, y2, mixRgb(sil, red, .2), mixRgb(sil, [0, 0, 0], .4), rgba(light, .2)); g.fillStyle = rgba(sil); for (const [dx, a] of [[-.7, .3], [.7, -.3], [-.2, .1], [.3, -.16]]){ g.save(); g.translate(P.x + dx * R, P.y + R * .3); g.rotate(a); g.beginPath(); g.roundRect(-R * .6, -R * .09, R * 1.2, R * .18, R * .08); g.fill(); g.restore(); }
    const ir = g.createRadialGradient(P.x - R * .3, P.y - R * .9, R * .1, P.x, P.y - R * .5, R * 1.1); ir.addColorStop(0, '#4b4a5c'); ir.addColorStop(.5, '#22202e'); ir.addColorStop(1, '#08070d'); g.fillStyle = ir; g.beginPath(); g.moveTo(P.x - R * .82, P.y - R * 1.06); g.bezierCurveTo(P.x - R * 1.3, P.y - R * .4, P.x - R * .8, P.y + R * .24, P.x, P.y + R * .24); g.bezierCurveTo(P.x + R * .8, P.y + R * .24, P.x + R * 1.3, P.y - R * .4, P.x + R * .82, P.y - R * 1.06); g.fill(); g.strokeStyle = '#2c2a38'; g.lineWidth = R * .1; for (const d of [-1, 1]){ g.beginPath(); g.arc(P.x + d * R * 1.06, P.y - R * .62, R * .17, 0, TAU); g.stroke(); } g.fillStyle = '#17151f'; for (const d of [-.5, .5]){ g.beginPath(); g.moveTo(P.x + d * R - R * .1, P.y + R * .1); g.lineTo(P.x + d * R * 1.3, P.y + R * .44); g.lineTo(P.x + d * R + R * .1, P.y + R * .1); g.fill(); }
    if (!small){          // a stone table with candles, a skull and the book
      const x = W * .775, y = y2(x) + 6, s = gH * .5; g.save(); g.translate(x, y); o.lit = -1; const p = new Path2D(); p.rect(-s * .8, -s * .62, s * .26, s * .66); p.rect(s * .54, -s * .62, s * .26, s * .66); p.rect(-s * 1.05, -s * .82, s * 2.1, s * .22); this.slab(g, p, s * 1.6, s * .82, r, o); sc.wicks = [];
      for (const [dx, h] of [[-.86, .34], [-.68, .2], [.52, .26], [.7, .42], [.88, .22]]){ const cg = g.createLinearGradient(dx * s - 5, 0, dx * s + 5, 0); cg.addColorStop(0, '#f4e6c4'); cg.addColorStop(1, '#a88c62'); g.fillStyle = cg; g.beginPath(); g.roundRect((dx - .055) * s, -(.82 + h) * s, .11 * s, h * s, 2); g.fill(); g.beginPath(); g.ellipse(dx * s, -.82 * s, .1 * s, .03 * s, 0, 0, TAU); g.fill(); sc.wicks.push({ x: x + dx * s, y: y - (.84 + h) * s, s: s * .1, p: r() * TAU }); }
      g.fillStyle = '#d9ccb0'; g.beginPath(); g.arc(-s * .3, -s * 1.02, s * .17, 0, TAU); g.fill(); g.fillRect(-s * .4, -s * .94, s * .2, s * .12); g.fillStyle = '#1a0f14'; for (const d of [-.07, .07]){ g.beginPath(); g.arc(-s * .3 + d * s, -s * 1.02, s * .045, 0, TAU); g.fill(); } g.fillRect(-s * .32, -s * .95, s * .04, s * .04);
      g.fillStyle = '#5a2430'; g.beginPath(); g.moveTo(-s * .08, -s * .83); g.lineTo(s * .4, -s * .83); g.lineTo(s * .36, -s * .9); g.lineTo(-s * .04, -s * .9); g.fill(); g.fillStyle = '#e8dcc0'; g.beginPath(); g.moveTo(-s * .03, -s * .9); g.quadraticCurveTo(s * .07, -s * 1.02, s * .16, -s * .92); g.quadraticCurveTo(s * .25, -s * 1.02, s * .35, -s * .9); g.fill(); g.restore(); }
    this.tufts(g, W, y2, r, { dark: mixRgb(sil, [0, 0, 0], .3), light, k: k * 1.2 }, small ? 30 : 90); yield;
    g = this.pane(w, sc, 1, gH * .8, ctx => this.candles(w, ctx)); this.ground(g, w, x => H - gH * .24 - nz(x * .006 + 6, 2, 3) * gH * .14, mixRgb(sil, red, .12), mixRgb(sil, [0, 0, 0], .5), rgba(light, .14)); sc.pumps = (small ? [[.5, 17]] : [[.03, 28], [.105, 18], [.36, 20], [.63, 23], [.9, 19], [.97, 29]]).map(([x, R]) => this.lantern(g, W * x, H - gH * .11, R * k, r));
  },
  arrive(w, sc){ if (sc.wolf) w.wolf = { ...sc.wolf, ang: 0 }; w.mist.length = w.steam.length = w.bubbles.length = 0; w.bolt = null; w.flashT = 2.2; w.guest = null; for (const b of w.bats) b.alpha = 0; for (const s of w.wisps) s.alpha = 0; },
  update(w, dt){
    this.travel(w, dt);
    const { W, H } = w, rnd = w.rnd, t = w.t, sc = w.here, m = sc.moon, at = sc.name;
    w.boost = Math.max(0, w.boost - dt * .4); w.flash = Math.max(0, w.flash - dt * 1.3);
    if (at === 'yard'){
      // the wolf howls now and then: head back, hold, and down again
      w.howlT -= dt;
      if (w.howlT <= 0){ w.howlS = 3.6; w.howlT = 14 + rnd() * 12; Living.say('howl', .8); }
      if (w.howlS > 0){
        w.howlS -= dt;
        const e = 3.6 - w.howlS; w.howl = e < .6 ? e / .6 : e < 2.8 ? 1 : Math.max(0, 1 - (e - 2.8) / .8);
        if (w.howl > .85 && dt && rnd() < dt * 9){ const [mx, my, dx, dy] = this.wolfMouth(w), k = w.wolf.h / 106; w.mist.push({ x: mx, y: my, vx: dx * 20 + (rnd() - .5) * 8, vy: dy * 20 - 4, r: 2.4 * k + 1.5, life: 0, max: 1.4 + rnd() }); }
      } else w.howl = 0;
      // between howls it looks about, nose never quite still
      w.wolf.ang = (.07 * Math.sin(t * .37) + .05 * Math.sin(t * .93 + 1)) * (1 - w.howl) + w.howl * w.howl * (3 - 2 * w.howl) * .9;
    }
    w.mist = w.mist.filter(p => { p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += 7 * dt; return p.life < p.max && !Living.hits({ l: p.x - p.r, r: p.x + p.r, t: p.y - p.r, b: p.y + p.r }, .38); });
    if (at === 'wood'){ w.owlT -= dt; if (w.owlT <= 0){ w.owlT = 13 + rnd() * 12; Living.say('owl', .7); } }
    // little lights that wander between the trees
    if (at === 'wood') for (const s of w.wisps){ s.X = (.08 + .84 * (.5 + .5 * Math.sin(t * .05 * s.sp + s.p * 3))) * W + Math.sin(t * s.sp + s.p) * 34; s.Y = (.3 + .5 * (.5 + .5 * Math.sin(t * .07 * s.sp + s.p))) * H + Math.sin(t * s.sp * 1.7 + s.p) * 20; s.box = { l: s.X - 16, r: s.X + 16, t: s.Y - 16, b: s.Y + 16 }; Living.ease(s, s.box, dt, 34, .6); } else for (const s of w.wisps) s.box = null;
    // the storm: one slow flash at a time, thunder some way behind it
    if (at === 'manor' && dt){
      w.flashT -= dt; if (w.flashT <= 0) this.strike(w);
      if (w.rumble !== undefined && (w.rumble -= dt) <= 0){ w.rumble = undefined; Living.say('thunder', .8); }
      // somebody walks past a lit window
      const g = w.guest || (w.guest = { u: 9, wait: 2 });
      if (g.u > 1){ g.wait -= dt; if (g.wait <= 0){ const lit = sc.wins.filter(v => v.lit && !v.door && v.kind !== 'round'); g.win = lit[Math.floor(rnd() * lit.length)]; g.u = -.2; g.dir = rnd() < .5 ? 1 : -1; g.wait = 3 + rnd() * 6; } } else g.u += dt * .34;
    }
    // the pot: it bubbles, it steams, and more so as the clock runs down
    if (at === 'stones' && dt){
      const P = sc.pot, hot = 1 + w.tense * 2 + w.boost * 5;
      if (rnd() < dt * 7 * hot) w.bubbles.push({ x: P.x + (rnd() - .5) * P.r * 1.4, y: P.y - P.r * 1.04, r: P.r * (.04 + rnd() * .1), life: 0, max: .5 + rnd() * .7 });
      if (rnd() < dt * 3.4 * hot) w.steam.push({ x: P.x + (rnd() - .5) * P.r, y: P.y - P.r * 1.1, vy: -(24 + rnd() * 26) * w.k * (1 + w.boost), r: P.r * .24, life: 0, max: 2.6 + rnd() * 1.6, p: rnd() * TAU });
    }
    w.bubbles = w.bubbles.filter(p => { p.life += dt; p.y -= dt * 5; return p.life < p.max; });
    w.steam = w.steam.filter(p => { p.life += dt; p.y += p.vy * dt; p.x += Math.sin(t * .9 + p.p) * 12 * dt; p.r += 13 * w.k * dt; return p.life < p.max && !Living.hits({ l: p.x - p.r, r: p.x + p.r, t: p.y - p.r, b: p.y + p.r }, .62); });
    // bats loop round the moon, or the tower
    const Q = sc.roost;
    for (const b of w.bats){
      b.a += dt * b.sp;
      b.x = Q.x + Math.cos(b.a) * Q.r * 1.5 * b.rx + Math.sin(t * .7 + b.p) * 10; b.y = Q.y - Q.r * .7 + Math.sin(b.a * 1.7 + b.p) * Q.r * .9 * b.ry;
      b.box = { l: b.x - 15 * b.s, r: b.x + 15 * b.s, t: b.y - 10 * b.s, b: b.y + 8 * b.s };
      Living.ease(b, b.box, dt, 46, .3);
    }
    // the reveal's flock, in whatever sky is clear of words
    w.flock = w.flock.filter(b => {
      b.x += b.vx * dt; b.y += (b.vy + Math.sin(t * 3 + b.p) * 26) * dt;
      b.box = { l: b.x - 13 * b.s, r: b.x + 13 * b.s, t: b.y - 9 * b.s, b: b.y + 7 * b.s };
      b.alpha = Living.hits(b.box, .3) ? 0 : Math.min(1, b.alpha + dt * 4);
      return b.x > -40;
    });
    // the witch crosses the sky when her lane is clear
    const wi = w.witch, ww = w.witchW;
    wi.u += dt / 46; if (wi.u > 1) wi.u = 0;
    const lane = sc.witchY && wi.u < .55 ? wi.u / .55 : -1;       // she is away for the rest of the time
    if (lane >= 0){
      wi.x = lerp(-ww, W + ww, lane); wi.y = sc.witchY + Math.sin(lane * TAU * 1.5) * H * .012; wi.tilt = Math.cos(lane * TAU * 1.5) * .09;
      wi.box = { l: wi.x - ww * .7, r: wi.x + ww * .5, t: wi.y - ww * .62, b: wi.y + ww * .22 };
      Living.ease(wi, wi.box, dt, 34, .3);
    } else { wi.alpha = 0; wi.box = null; }
    for (const k of w.clouds){
      k.u -= k.v * dt; if (k.u < -.25) k.u = 1.1;
      const R = Math.min(m.r, H * .16), cw = R * 4.2 * k.s, x = m.big ? lerp(-cw * .3, W, k.u) : m.x + lerp(-R * 4.4, R * 2.4, k.u), y = m.y - R * 1.5 + k.y * R * 1.5;
      k.x = x; k.yy = y; k.w = cw; k.h = cw * .33;
      k.box = { l: x, r: x + cw, t: y + k.h * .2, b: y + k.h * .8 };
      Living.ease(k, k.box, dt, 24, .08);
      k.alpha = Math.min(k.alpha, sstep(-.25, -.1, k.u) * sstep(1.1, .95, k.u));
    }
    w.embers = w.embers.filter(p => { p.life += dt; p.x += (p.vx + Math.sin(t * 5 + p.p) * 10) * dt; p.y += p.vy * dt; return p.life < p.max && !Living.hits({ l: p.x - 3, r: p.x + 3, t: p.y - 3, b: p.y + 3 }, 1); });
    if (w.party > .4 && dt && rnd() < dt * 14 && sc.pumps.length){ const p = sc.pumps[Math.floor(rnd() * sc.pumps.length)]; this.spit(w, p, 1); }
    if (w.party > .3 && dt && (w.burstT -= dt) <= 0){ w.burstT = .8 + rnd() * .8; this.burst(w); }
    w.bursts = w.bursts.filter(b => (b.t += dt) < 2.8);
    // the spider at the edge of the screen lets itself down, thinks, and climbs back
    const th = w.thread; th.wait -= dt; if (th.wait <= 0){ th.to = .1 + rnd() * .26; th.wait = 3 + rnd() * 6; } th.y += (th.to - th.y) * Math.min(1, dt * (w.boost > .3 ? 5 : .7)); th.leg = (th.leg || 0) + Math.abs(th.to - th.y) * dt * 60;
  },
  // For the winner the sky fills with faces: a rocket's worth of sparks flies
  // out to the shape of a pumpkin, a ghost or a bat, hangs there and falls
  SHAPES: null,
  shapes(){
    if (this.SHAPES) return this.SHAPES;
    const along = (pts, n) => { const out = []; let L = 0; const seg = pts.slice(1).map((p, i) => { const d = Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]); L += d; return d; }); for (let i = 0; i < n; i++){ let d = L * i / n, j = 0; while (d > seg[j]){ d -= seg[j]; j++; } const u = d / seg[j]; out.push([lerp(pts[j][0], pts[j + 1][0], u), lerp(pts[j][1], pts[j + 1][1], u)]); } return out; };
    const ring = (rx, ry, n, y = 0) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * TAU) * rx, y + Math.sin(i / n * TAU) * ry]), tri = (x, y, s) => along([[x - s, y - s], [x + s, y - s * .2], [x - s * .4, y + s * .7], [x - s, y - s]], 7);
    return this.SHAPES = [
      { c: [255, 140, 40], p: [...ring(1, .8, 34), ...ring(.42, .8, 22), ...tri(-.42, -.18, .17), ...tri(.42, -.18, .17).map(([x, y]) => [.84 - x, y]), ...along([[-.55, .2], [-.34, .42], [-.17, .28], [0, .48], [.17, .28], [.34, .42], [.55, .2]], 20), ...along([[0, -.8], [.05, -1.02], [.22, -1.1]], 5)] },
      { c: [222, 214, 255], p: [...along([[-.6, .9], [-.6, -.2], [-.42, -.72], [0, -.92], [.42, -.72], [.6, -.2], [.6, .9], [.36, .68], [.18, .92], [0, .7], [-.18, .92], [-.36, .68], [-.6, .9]], 46), ...ring(.1, .15, 7, -.28).map(([x, y]) => [x - .22, y]), ...ring(.1, .15, 7, -.28).map(([x, y]) => [x + .22, y]), ...ring(.12, .1, 7, .1)] },
      { c: [170, 110, 255], p: [-1, 1].flatMap(d => along([[0, -.16], [d * .1, -.36], [d * .2, -.14], [d * .62, -.5], [d * 1.2, -.1], [d * .86, -.06], [d * .74, .22], [d * .5, .06], [d * .28, .34], [0, .5]], 30)) }
    ];
  },
  burst(w){
    const { W, H, rnd, k } = w, S = this.shapes(), R = (w.small ? 46 : 74 + rnd() * 34) * k;
    for (let n = 0; n < 8; n++){ const x = W * (.1 + rnd() * .8), y = H * (.14 + rnd() * .4), box = { l: x - R * 1.3, r: x + R * 1.3, t: y - R * 1.2, b: y + R * 1.5 }; if (Living.hits(box, .1) || Living.overWords(box, 8) || w.bursts.some(b => Math.abs(b.x - x) < R * 1.6 && b.t < 1.4)) continue; const o = S[Math.floor(rnd() * S.length)]; w.bursts.push({ x, y, R, o, t: -.5, box, tilt: (rnd() - .5) * .3 }); return; }
  },
  strike(w){
    const { W, H, rnd } = w; w.flash = 1; w.flashT = 9 + rnd() * 11; w.rumble = .7 + rnd() * .8; w.bolt = null;
    for (let n = 0; n < 6; n++){       // somewhere in the sky no word is
      let x = W * (rnd() < .5 ? .2 + rnd() * .14 : .6 + rnd() * .36), y = -8; const pts = [[x, y]], twig = [], end = H * (.42 + rnd() * .16);
      while (y < end){ y += 16 + rnd() * 26; x += (rnd() - .5) * 44; pts.push([x, y]); if (rnd() < .3){ let a = x, b = y; const q = [[a, b]], d = rnd() < .5 ? -1 : 1; for (let i = 0; i < 4; i++){ a += d * (8 + rnd() * 20); b += 8 + rnd() * 18; q.push([a, b]); } twig.push(q); } }
      const all = [...pts, ...twig.flat()], box = { l: Math.min(...all.map(p => p[0])) - 6, r: Math.max(...all.map(p => p[0])) + 6, t: 0, b: end };
      if (!Living.hits(box, .1)){ w.bolt = { pts, twig, box }; break; }
    }
  },
  spit(w, p, n, col){ const rnd = w.rnd; for (let i = 0; i < n; i++) w.embers.push({ x: p.x + (rnd() - .5) * p.R, y: p.y - p.R * .5, vx: (rnd() - .5) * 24, vy: -30 - rnd() * 60, p: rnd() * TAU, life: 0, max: .8 + rnd() * 1.1, c: col || [255, 170, 60] }); },
  flare(w){
    const { W, H, rnd } = w, sc = w.here; w.boost = 1; w.thread.to = .44; w.thread.wait = 1.4;
    if (sc.name === 'yard' && w.howlS <= 0){ w.howlS = 3.6; w.howlT = 16; Living.say('howl', 1); }
    if (sc.name === 'manor') this.strike(w);
    if (sc.name === 'wood') for (const s of w.wisps) if (s.box && s.alpha > .3) this.spit(w, { x: s.X, y: s.Y, R: 20 }, 5, [150, 255, 200]);
    if (sc.name === 'stones') this.spit(w, { x: sc.pot.x, y: sc.pot.y - sc.pot.r, R: sc.pot.r }, 30, w.c[3]);
    for (const p of sc.pumps) this.spit(w, p, 8);
    Living.say('bats', .8);
    const band = Living.band(H * .03, H - w.gH, 70);
    if (band) for (let i = 0; i < (w.small ? 10 : 24); i++) w.flock.push({ x: W + 20 + rnd() * W * .3, y: lerp(band[0] + 22, band[1] - 22, rnd()), vx: -W * (.34 + rnd() * .22), vy: (rnd() - .5) * 16, p: rnd() * TAU, s: .6 + rnd() * 1.1, alpha: 0 });
  },
  boxes(w){
    const out = [];
    for (const b of w.bats) if (b.box) out.push({ name: 'bat', ...b.box, a: b.alpha, d: .3 });
    for (const b of w.flock) if (b.box) out.push({ name: 'flock of bats', ...b.box, a: b.alpha, d: .3 });
    if (w.witch.box) out.push({ name: 'witch', ...w.witch.box, a: w.witch.alpha, d: .3 });
    for (const k of w.clouds) if (k.box) out.push({ name: 'cloud', ...k.box, a: k.alpha, d: .08 });
    for (const p of w.mist) out.push({ name: 'breath', l: p.x - p.r, r: p.x + p.r, t: p.y - p.r, b: p.y + p.r, a: 1, d: .38 });
    for (const p of w.steam) out.push({ name: 'steam', l: p.x - p.r, r: p.x + p.r, t: p.y - p.r, b: p.y + p.r, a: 1, d: .62 });
    for (const p of w.embers) out.push({ name: 'embers', l: p.x - 3, r: p.x + 3, t: p.y - 3, b: p.y + 3, a: 1, d: 1 });
    for (const s of w.wisps) if (s.box) out.push({ name: 'will-o’-the-wisp', ...s.box, a: s.alpha, d: .6 });
    for (const b of w.bursts) if (b.t > 0) out.push({ name: 'fireworks', ...b.box, a: 1 - b.t / 2.8, d: .1 });
    if (w.bolt && w.flash > .05) out.push({ name: 'lightning', ...w.bolt.box, a: w.flash, d: .1 });
    return out;
  },
  draw(w){
    const { ctx: c, W, H, t } = w, V = Living, sc = w.here, m = sc.moon, red = clamp01((w.prog - .35) * .5 + w.tense * .75) * (1 - w.party);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    V.at(.02); c.drawImage(sc.sky, 0, 0, W, H);
    c.fillStyle = '#f2ecff'; for (const s of w.stars){ c.globalAlpha = (.12 + .65 * (.5 + .5 * Math.sin(t * s.sp + s.p))) * (sc.name === 'manor' ? .3 : 1); c.fillRect(s.x * W, s.y * H, s.s, s.s); }
    if (w.flash > .01){       // the storm lights the clouds from inside
      V.at(.05); const f = Math.sin(Math.min(1, w.flash * 1.15) * Math.PI / 2), g = c.createRadialGradient(W * .66, H * .1, 0, W * .66, H * .1, W * .7); g.addColorStop(0, `rgba(196,206,255,${(.42 * f).toFixed(3)})`); g.addColorStop(1, 'rgba(150,160,230,0)'); c.globalAlpha = 1; c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(-20, -20, W + 40, H + 40);
      if (w.bolt){ c.lineJoin = c.lineCap = 'round'; for (const [lw, col] of [[9, `rgba(150,170,255,${(.3 * f).toFixed(3)})`], [2.6, `rgba(246,248,255,${f.toFixed(3)})`]]){ c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); w.bolt.pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.lineWidth = lw * .5; c.beginPath(); for (const q of w.bolt.twig) q.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); } } c.globalCompositeOperation = 'source-over'; }
    if (w.bursts.length){
      V.at(.1); c.globalCompositeOperation = 'lighter';
      for (const b of w.bursts){
        if (b.t < 0){ const u = 1 + b.t / .5; stamp(c, b.o.c, b.x + Math.sin(u * 5) * 6, lerp(H * .8, b.y, 1 - (1 - u) ** 2), 9, .8); continue; }
        const u = 1 - Math.exp(-b.t * 5), fall = Math.max(0, b.t - 1) ** 2 * 26, a = Math.min(1, (2.8 - b.t) / 1.5), cs = Math.cos(b.tilt), sn = Math.sin(b.tilt); if (b.t < .3) stamp(c, b.o.c, b.x, b.y, b.R * 2.4, .5 * (1 - b.t / .3));
        b.o.p.forEach(([x, y], i) => { const X = (x * cs - y * sn) * b.R * u, Y = (x * sn + y * cs) * b.R * u + fall * (.7 + (i * 7 % 10) * .06); stamp(c, b.o.c, b.x + X, b.y + Y, 7.5 * w.k, a * (.6 + .4 * Math.sin(t * 13 + i * 2.1))); stamp(c, [255, 255, 240], b.x + X, b.y + Y, 2.8 * w.k, a); });
      }
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    }
    // the moon, which reddens as the night wears on and as time runs out
    V.at(.08); const R = m.r; c.globalCompositeOperation = 'lighter';
    if (!m.big){
      const gc = mixRgb([255, 226, 170], [255, 90, 50], Math.round(red * 8) / 8); stamp(c, gc, m.x, m.y, R * 3.3, .3); stamp(c, gc, m.x, m.y, R * 1.6, .32); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      c.drawImage(V.blend('moon' + sc.name, sc.gold, sc.blood, red), m.x - R - 1, m.y - R - 1, R * 2 + 2, R * 2 + 2);
    }
    c.globalCompositeOperation = 'source-over';
    for (const k of w.clouds){ if (k.alpha < .02) continue; c.globalAlpha = k.alpha * .8; c.drawImage(w.cloudCv, k.x, k.yy, k.w, k.h); }
    this.panes(w, 0, .3);
    // where words cross the moon, a wisp of cloud comes between them
    V.quiet(sc.shade, .24 + .6 * w.flash); if (!m.big) V.quiet(sc.shade, .86, V.seen({ l: m.x - R * 1.4, r: m.x + R * 1.4, t: m.y - R * 1.2, b: m.y + R * 1.2 }, .08));
    V.at(.3); this.rider(w);
    for (const b of w.bats) this.bat(c, b.x, b.y, b.s, t * 11 + b.p, b.alpha, w.sil);
    for (const b of w.flock) this.bat(c, b.x, b.y, b.s, t * 14 + b.p, b.alpha, w.sil);
    V.at(.34); this.fog(w, c, .3, 9, 1.5, H - w.gH * 1.7);
    this.panes(w, .3, .6);
    for (const p of w.mist) stamp(c, [226, 220, 244], p.x, p.y, p.r, .3 * (1 - p.life / p.max));
    V.at(.6); this.fog(w, c, .26, -11, 1.8, H - w.gH * 1.35);
    if (sc.name === 'wood'){ c.globalCompositeOperation = 'lighter'; for (const s of w.wisps) if (s.box && s.alpha > .02){ const q = .7 + .3 * Math.sin(t * 3 * s.sp + s.p); stamp(c, [110, 255, 190], s.X, s.Y, 26 * s.s, .4 * s.alpha * q); stamp(c, [226, 255, 240], s.X, s.Y, 8 * s.s, .95 * s.alpha); } c.globalCompositeOperation = 'source-over'; }
    this.panes(w, .6, 1.05);
    V.at(1); c.globalCompositeOperation = 'lighter'; for (const p of w.embers) stamp(c, p.c, p.x, p.y, 4.5, 1 - p.life / p.max); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    this.dim(w, [6, 2, 16]);
    V.people();
    V.at(1.15); this.fog(w, c, .3, -17, 2.2, H - w.gH * .8);
  },
  // a bank of fog: one wrapping tile, scrolled
  fog(w, c, alpha, speed, scale, y){
    const tw = 256 * scale * (w.gH / 48) * .9, th = w.gH * 1.15, off = ((w.t * speed) % tw + tw) % tw;
    c.globalAlpha = alpha; for (let x = -off - 30; x < w.W + 30; x += tw) c.drawImage(w.fogCv, x, y, tw + 1, th); c.globalAlpha = 1;
  },
  flame(c, x, y, h, a, green){
    const f = .86 + .1 * Math.sin(a * 11) + .08 * Math.sin(a * 17.3), H = h * f, sw = Math.sin(a * 6) * h * .1, out = green ? [120, 255, 130] : [255, 150, 40], q = c.globalAlpha;
    c.save(); c.globalCompositeOperation = 'lighter'; stamp(c, out, x, y - H * .45, h * 1.9, q * .55 * f); c.restore(); c.globalAlpha = q;
    c.fillStyle = rgba(out); c.beginPath(); c.moveTo(x + sw, y - H); c.quadraticCurveTo(x + h * .34, y - H * .34, x, y); c.quadraticCurveTo(x - h * .34, y - H * .34, x + sw, y - H); c.fill();
    c.fillStyle = green ? '#eaffd8' : '#fff3bd'; c.beginPath(); c.moveTo(x + sw * .6, y - H * .68); c.quadraticCurveTo(x + h * .18, y - H * .24, x, y - H * .03); c.quadraticCurveTo(x - h * .18, y - H * .24, x + sw * .6, y - H * .68); c.fill();
  },
  // candlelight: every lantern flickers to itself
  candles(w, c){
    const t = w.t, on = w.boost, sc = w.here;
    for (const p of sc.pumps){
      const fl = Math.min(1, .62 + .2 * Math.sin(t * 9 + p.p) + .14 * Math.sin(t * 15.3 + p.p * 2) + on * .5 + w.party * .4), pg = c.createRadialGradient(p.x, p.y + p.R * .3, p.R * .05, p.x, p.y + p.R * .1, p.R * .9);
      pg.addColorStop(0, '#fff6c0'); pg.addColorStop(.5, '#ffb934'); pg.addColorStop(1, '#e86a00'); c.globalAlpha = .55 + .45 * fl; c.fillStyle = pg; c.fill(p.face);
      c.globalCompositeOperation = 'lighter'; stamp(c, [255, 150, 40], p.x, p.y, p.R * (2.2 + on * 1.4), .3 * fl + on * .25);
      c.save(); c.translate(p.x, p.y + p.R * .86); c.scale(1, .22); stamp(c, [255, 160, 50], 0, 0, p.R * 2.8, .42 * fl); c.restore(); c.globalCompositeOperation = 'source-over';
    }
    c.globalCompositeOperation = 'lighter'; for (const s of sc.caps || []) stamp(c, [90, 240, 210], s.x, s.y, s.s * 3.4, .22 + .14 * Math.sin(t * 1.3 + s.p) + on * .4); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  },
  yardLife(w, c){
    const t = w.t, o = w.here.owl; this.wolf(w);
    // the owl blinks
    if (Math.sin(t * .7) < .96){ c.fillStyle = '#ffd24a'; for (const dx of [-1.6, 1.6]){ c.beginPath(); c.arc(o.x + dx * o.s, o.y, o.s * .9, 0, TAU); c.fill(); } c.fillStyle = '#1a0d00'; const l = Math.sin(t * .23) * o.s * .3; for (const dx of [-1.6, 1.6]){ c.beginPath(); c.arc(o.x + dx * o.s + l, o.y, o.s * .42, 0, TAU); c.fill(); } }
  },
  // a pair of eyes in the dark: open o (0…1), looking l
  eyes(c, x, y, s, o, col, l = 0, tilt = .2){
    if (o < .04) return; const q = c.globalAlpha; c.save(); c.globalCompositeOperation = 'lighter'; stamp(c, col, x, y, s * 15, q * .34 * o); c.restore(); c.globalAlpha = q;
    for (const d of [-1, 1]){ c.save(); c.translate(x + d * s * 5, y); c.rotate(d * tilt); c.fillStyle = rgba(mixRgb(col, [255, 255, 230], .25)); c.beginPath(); c.moveTo(-3.7 * s, 0); c.quadraticCurveTo(0, -3.4 * s * o, 3.7 * s, 0); c.quadraticCurveTo(0, 2.6 * s * o, -3.7 * s, 0); c.fill(); c.fillStyle = '#120604'; c.beginPath(); c.ellipse(l * s * 1.3, -.2 * s * o, .75 * s, 2.3 * s * o, 0, 0, TAU); c.fill(); c.restore(); }
  },
  woodEyes(w, c){ const t = w.t; for (const e of w.here.eyes){ const b = Math.sin(t * e.sp + e.p), o = sstep(-.25, .05, b + w.tense * .8 + w.boost) * (Math.sin(t * 1.9 + e.p * 5) > .96 ? .1 : 1); c.globalAlpha = 1; this.eyes(c, e.x * w.W, e.y * w.H, e.s * w.k, o, e.c, Math.sin(t * .4 + e.p)); } c.globalAlpha = 1; },
  treeFaces(w, c){
    const t = w.t; for (const f of w.here.faces){ const g = clamp01(.16 + .1 * Math.sin(t * .8 + f.p) + w.tense * .5 + w.boost) * (.88 + .12 * Math.sin(t * 9 + f.p)), gr = c.createRadialGradient(f.x, f.y, 1, f.x, f.y, f.q * 1.2); gr.addColorStop(0, '#ffe08a'); gr.addColorStop(.5, '#ff8c1e'); gr.addColorStop(1, '#a52c00'); c.globalAlpha = g; c.fillStyle = gr; c.fill(f.f); c.globalCompositeOperation = 'lighter'; stamp(c, [255, 130, 40], f.x, f.y, f.q * 2.1, g * .4); c.globalCompositeOperation = 'source-over'; } c.globalAlpha = 1;
  },
  manorLife(w, c){
    const t = w.t, sc = w.here, g = w.guest;
    for (const v of sc.wins){ if (!v.lit) continue;
      const fl = .8 + .1 * Math.sin(t * 5.3 + v.p * 3) + .1 * Math.sin(t * 8.7 + v.p), off = Math.sin(t * .11 + v.p * 2) > .82 && !v.door ? .2 : 1, a = Math.min(1, (fl * .86 + w.boost * .3) * off), x = v.x - v.w / 2, y = v.y - v.h / 2;
      c.save(); c.beginPath(); if (v.kind === 'round') c.arc(v.x, v.y, v.w / 2, 0, TAU); else c.roundRect(x, y, v.w, v.h, v.kind === 'arch' ? [v.w / 2, v.w / 2, 0, 0] : 0); c.clip(); const gr = c.createLinearGradient(0, y + v.h, 0, y); gr.addColorStop(0, '#fff0b0'); gr.addColorStop(.5, '#ffb03a'); gr.addColorStop(1, '#c65a10'); c.globalAlpha = a; c.fillStyle = gr; c.fillRect(x, y, v.w, v.h);
      if (g && g.win === v && g.u >= -.2 && g.u <= 1.2){ const X = g.dir > 0 ? lerp(x - v.w * .5, x + v.w * 1.5, g.u) : lerp(x + v.w * 1.5, x - v.w * .5, g.u); c.globalAlpha = .92; c.fillStyle = '#1a0a06'; c.beginPath(); c.arc(X, y + v.h * .42, v.w * .2, 0, TAU); c.fill(); c.beginPath(); c.moveTo(X - v.w * .34, y + v.h); c.quadraticCurveTo(X - v.w * .3, y + v.h * .58, X, y + v.h * .56); c.quadraticCurveTo(X + v.w * .3, y + v.h * .58, X + v.w * .34, y + v.h); c.fill(); }
      c.globalAlpha = 1; c.strokeStyle = 'rgba(20,8,6,.85)'; c.lineWidth = Math.max(1, v.w * .09); c.beginPath(); c.moveTo(v.x, y); c.lineTo(v.x, y + v.h); c.moveTo(x, y + v.h * .48); c.lineTo(x + v.w, y + v.h * .48); if (!v.door) c.stroke(); c.restore();
      c.globalCompositeOperation = 'lighter'; stamp(c, [255, 160, 60], v.x, v.y, v.h * 1.25, .26 * a); c.globalCompositeOperation = 'source-over'; }
    c.globalCompositeOperation = 'lighter'; for (const l of sc.lamps){ const fl = .8 + .14 * Math.sin(t * 7 + l.p); stamp(c, [255, 190, 90], l.x, l.y, l.s * .16, fl); stamp(c, [255, 160, 60], l.x, l.y, l.s * .9, .4 * fl); } c.globalCompositeOperation = 'source-over';
    if (w.flash > .02){ c.globalAlpha = w.flash * .16; c.fillStyle = '#c8d0ff'; c.globalCompositeOperation = 'overlay'; c.fillRect(-20, 0, w.W + 40, w.H); c.globalCompositeOperation = 'source-over'; } c.globalAlpha = 1;
  },
  gateLife(w, c){
    const t = w.t, g = w.here.gate, fl = .8 + .14 * Math.sin(t * 7.7) + w.boost * .3, q = g.crow, s = g.s * .2, turn = Math.sin(t * .6) > .2 ? 1 : -1, bob = Math.max(0, Math.sin(t * .9)) ** 8 * .3;
    c.globalCompositeOperation = 'lighter'; stamp(c, [255, 210, 120], g.x, g.y - g.s * .15, g.s * .16, Math.min(1, fl)); stamp(c, [255, 160, 60], g.x, g.y - g.s * .15, g.s * .95, .42 * fl); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    // a raven keeps the other post
    c.save(); c.translate(q.x, q.y); c.scale(s / 20, s / 20); c.fillStyle = '#07060e'; c.strokeStyle = 'rgba(200,205,255,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-turn * 24, -5); c.quadraticCurveTo(-turn * 8, -16, 0, -22); c.quadraticCurveTo(turn * 10, -20, turn * 10, -10); c.quadraticCurveTo(turn * 8, -2, 0, -1); c.quadraticCurveTo(-turn * 10, -1, -turn * 24, -5); c.fill(); c.stroke(); c.save(); c.translate(turn * 5, -21); c.rotate(turn * bob); c.beginPath(); c.arc(0, -3, 6.4, 0, TAU); c.fill(); c.beginPath(); c.moveTo(turn * 4, -6); c.quadraticCurveTo(turn * 13, -5, turn * 17, -.4); c.lineTo(turn * 4, .4); c.fill(); c.fillStyle = '#ffd24a'; c.beginPath(); c.arc(turn * 2.4, -4, 1.4, 0, TAU); c.fill(); c.restore(); c.restore();
  },
  // marks cut in the stones, which light up as the hour comes near
  runes(w, c){
    const t = w.t, col = w.c[3], K = [[[-1, -1, 1, 1], [1, -1, -1, 1]], [[0, -1.3, 0, 1.3], [0, -1.3, .9, -.4], [0, -.2, .9, .6]], [[-.8, 1, 0, -1.2], [0, -1.2, .8, 1], [-.4, .1, .4, .1]], [[-.7, -1.1, -.7, 1.1], [.7, -1.1, .7, 1.1], [-.7, -.3, .7, .3]], [[0, -1.3, 0, 1.3], [-.8, -.6, 0, .1], [.8, -.6, 0, .1]]];
    c.lineCap = 'round'; for (const r of w.here.runes){ const a = clamp01(.14 + .12 * Math.sin(t * .9 + r.p) + w.tense * 1.1 - (r.p % 1) * .3 * (1 - w.tense) + w.boost); if (a < .03) continue; c.save(); c.translate(r.x, r.y); c.rotate(r.tilt); c.globalCompositeOperation = 'lighter'; stamp(c, col, 0, 0, r.s * 2.6, a * .4); c.globalAlpha = a; c.strokeStyle = rgba(mixRgb(col, [255, 255, 255], .35)); c.lineWidth = r.s * .2; c.beginPath(); for (const [x0, y0, x1, y1] of K[r.kind]){ c.moveTo(x0 * r.s * .6, y0 * r.s * .6); c.lineTo(x1 * r.s * .6, y1 * r.s * .6); } c.stroke(); c.restore(); } c.globalAlpha = 1;
  },
  brew(w, c){
    const t = w.t, P = w.here.pot, R = P.r, g = w.c[3], on = w.boost, hi = mixRgb(g, [255, 255, 255], .5);
    // fire under it
    for (let i = 0; i < 7; i++) this.flame(c, P.x + (i - 3) * R * .24, P.y + R * .36, R * (.42 + .16 * Math.sin(i * 2.1)), t + i * 1.7);
    c.globalCompositeOperation = 'lighter'; stamp(c, [255, 120, 30], P.x, P.y + R * .3, R * 2.4, .4); stamp(c, g, P.x, P.y - R * 1.2, R * (2.8 + on * 1.4), .34 + on * .4 + .06 * Math.sin(t * 3)); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    this.stirrer(w, c, P);
    c.fillStyle = '#0d0c13'; c.beginPath(); c.ellipse(P.x, P.y - R * 1.06, R * .92, R * .22, 0, 0, TAU); c.fill(); const s = c.createLinearGradient(0, P.y - R * 1.24, 0, P.y - R * .9); s.addColorStop(0, rgba(mixRgb(g, [0, 40, 0], .4))); s.addColorStop(1, rgba(hi)); c.fillStyle = s; c.beginPath(); c.ellipse(P.x, P.y - R * 1.05, R * .8, R * .17, 0, 0, TAU); c.fill();
    for (const b of w.bubbles){ const u = b.life / b.max; c.globalAlpha = u < .85 ? .95 : .4; c.fillStyle = rgba(hi); c.beginPath(); c.arc(b.x, b.y, b.r * (u < .85 ? .5 + u * .6 : 1.4), 0, TAU); c.fill(); }
    // it has boiled over before
    c.globalAlpha = 1; c.fillStyle = rgba(mixRgb(g, [0, 30, 0], .1)); c.beginPath(); c.moveTo(P.x + R * .2, P.y - R * .9); c.quadraticCurveTo(P.x + R * .24, P.y - R * .5, P.x + R * .3, P.y - R * (.42 + .05 * Math.sin(t))); c.quadraticCurveTo(P.x + R * .38, P.y - R * .5, P.x + R * .42, P.y - R * .94); c.fill();
    for (const p of w.steam){ const u = p.life / p.max; stamp(c, mixRgb(g, [230, 240, 230], .4), p.x, p.y, p.r * 1.7, Math.sin(Math.min(1, u * 5) * Math.PI / 2) * (1 - u) * .32); }
    if (w.here.wicks) for (const q of w.here.wicks){ c.globalAlpha = 1; this.flame(c, q.x, q.y, q.s * 2.2, t + q.p); } c.globalAlpha = 1;
  },
  // the witch at her pot, lit green from its side
  stirrer(w, c, P){
    const t = w.t, k = P.r / 34, a = t * (1.5 + w.tense * 2), hx = 30 + Math.cos(a) * 7, hy = -58 + Math.sin(a) * 2.4, g = w.c[3], glow = .75 + .12 * Math.sin(t * 5) + w.boost * .25;
    c.save(); c.translate(P.x - P.r * 1.95, P.y + P.r * .34); c.scale(k, k); c.rotate(Math.sin(a) * .03); c.lineCap = c.lineJoin = 'round';
    const lit = (x0, x1, dark, amt) => { const q = c.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, rgba(dark)); q.addColorStop(.55, rgba(mixRgb(dark, g, amt * .16 * glow))); q.addColorStop(1, rgba(mixRgb(dark, g, amt * glow))); return q; }, rim = c.createLinearGradient(-6, 0, 28, 0); rim.addColorStop(0, rgba(g, 0)); rim.addColorStop(1, rgba(mixRgb(g, [255, 255, 255], .3), .9 * glow));
    c.strokeStyle = '#7a5532'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(hx, hy); c.lineTo(66 + Math.cos(a) * 9, -34); c.stroke();
    // hair down her back, then the cloak in folds
    c.fillStyle = '#2b2438'; c.beginPath(); c.moveTo(4, -82); c.quadraticCurveTo(-12, -74, -14, -52); c.lineTo(-9, -55); c.lineTo(-7, -47); c.lineTo(-2, -56); c.lineTo(8, -72); c.fill();
    const cloak = new Path2D(); cloak.moveTo(-26, 2); cloak.quadraticCurveTo(-22, -34, -11, -60); cloak.quadraticCurveTo(-3, -72, 8, -69); cloak.quadraticCurveTo(20, -60, 17, -30); cloak.quadraticCurveTo(20, -10, 25, 2); cloak.quadraticCurveTo(16, -3, 9, 3); cloak.quadraticCurveTo(0, -3, -8, 3); cloak.quadraticCurveTo(-17, -3, -26, 2);
    c.fillStyle = lit(-24, 24, [16, 9, 28], .34); c.fill(cloak); c.strokeStyle = rim; c.lineWidth = 1.5; c.stroke(cloak);
    c.strokeStyle = 'rgba(2,0,8,.6)'; c.lineWidth = 1.6; c.beginPath(); for (const [x0, y0, x1] of [[-8, -50, -18], [0, -46, -6], [8, -48, 8], [13, -40, 17]]){ c.moveTo(x0, y0); c.quadraticCurveTo(x0 + (x1 - x0) * .3, -22, x1, -2); } c.stroke();
    // her face: a chin that means it, and a nose to match
    const head = new Path2D(); head.moveTo(3, -84); head.quadraticCurveTo(13, -86, 15, -80); head.quadraticCurveTo(23, -79, 25, -73); head.quadraticCurveTo(20, -74, 16, -73.5); head.lineTo(15.5, -71.6); head.lineTo(18, -70.6); head.lineTo(15, -69.4); head.quadraticCurveTo(20, -65, 17, -62.6); head.quadraticCurveTo(8, -63, 3, -70); head.closePath();
    c.fillStyle = lit(2, 22, [58, 84, 44], .62); c.fill(head); c.fillStyle = '#1a0f0a'; c.beginPath(); c.moveTo(16, -70.4); c.lineTo(10.4, -69.6); c.lineTo(15, -68.8); c.fill(); c.fillStyle = '#ffe27a'; c.beginPath(); c.ellipse(13.4, -79, 1.9, 1.3, .2, 0, TAU); c.fill(); c.fillStyle = '#120804'; c.beginPath(); c.arc(14, -79, .75, 0, TAU); c.fill(); c.strokeStyle = '#120804'; c.lineWidth = 1; c.beginPath(); c.moveTo(10.6, -82); c.lineTo(15.8, -80.6); c.stroke(); c.fillStyle = '#2f4a22'; c.beginPath(); c.arc(22, -75.6, 1, 0, TAU); c.fill();
    // the hat
    const hat = new Path2D(); hat.moveTo(-10, -81); hat.quadraticCurveTo(8, -91, 29, -85.6); hat.quadraticCurveTo(9, -79, -10, -81); hat.moveTo(-3, -84); hat.quadraticCurveTo(3, -101, -10, -115 + Math.sin(t * 1.2) * 1.4); hat.quadraticCurveTo(14, -106, 20, -86.6); hat.quadraticCurveTo(8, -90, -3, -84); c.fillStyle = lit(-10, 26, [14, 8, 24], .3); c.fill(hat); c.strokeStyle = rim; c.lineWidth = 1.3; c.stroke(hat); c.strokeStyle = rgba(w.c[2]); c.lineWidth = 3.4; c.beginPath(); c.moveTo(-1.4, -87); c.quadraticCurveTo(9, -92, 19, -89.4); c.stroke(); c.strokeStyle = '#ffd24a'; c.lineWidth = 1.2; c.strokeRect(8, -93, 4.4, 3.8);
    c.strokeStyle = rgba(mixRgb([16, 9, 28], g, .12)); c.lineWidth = 8; c.beginPath(); c.moveTo(6, -59); c.quadraticCurveTo(15, -46, hx - 3, hy + 1); c.stroke(); c.fillStyle = rgba(mixRgb([88, 124, 62], g, .4)); c.beginPath(); c.arc(hx, hy, 3.4, 0, TAU); c.fill(); c.strokeStyle = c.fillStyle; c.lineWidth = 1.3; c.beginPath(); for (const d of [-1, 0, 1]){ c.moveTo(hx + 2, hy + d * 1.6); c.lineTo(hx + 5.4, hy + d * 2 + 2); } c.stroke(); c.restore();
  },
  bat(c, x, y, s, ph, alpha, sil){
    if (alpha < .02) return;
    const f = Math.sin(ph);
    c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = alpha; c.fillStyle = rgba(sil);
    c.beginPath();
    for (const d of [-1, 1]){
      c.moveTo(0, -1.5); c.lineTo(d * 7, -5 - f * 5); c.lineTo(d * 14, -1 - f * 8);
      c.quadraticCurveTo(d * 10.5, 1 - f * 3.5, d * 8.5, 3.5 - f * 4.5); c.quadraticCurveTo(d * 6, 1 - f * 2, d * 4.5, 4.5 - f * 2.5); c.quadraticCurveTo(d * 2.4, 1.6, 0, 3.4);
    }
    c.ellipse(0, .6, 2.1, 3.3, 0, 0, TAU);
    c.moveTo(-1.9, -2); c.lineTo(-1.4, -5.4); c.lineTo(-.2, -2.4); c.moveTo(1.9, -2); c.lineTo(1.4, -5.4); c.lineTo(.2, -2.4);
    c.fill(); c.restore();
  },
  // The wolf, side on and facing left, in units of a hundredth of its
  // height: paws at 0, withers at -70. Body and tail are fixed; the head
  // and neck turn about the shoulders.
  WOLF: {
    body: [-27, 0, -27.5, -2.4, -24, -4.6, -20.6, -6.4, -19.6, -14, -19.4, -24, -20.4, -32, -24, -37.5, -22, -40.5, -26, -45.5, -23.4, -49, -26.6, -54.5, -23.8, -58, -24.4, -63, -20, -69.5, -10, -76, -1, -75, 6, -69.5, 14, -60, 22, -48, 29, -36.5, 35, -25, 39, -14, 38.4, -5.4, 34, -.4, 30, 0, 10, 0, 4, 0, 3.6, -2.8, 9, -5.4, 13, -9.4, 9.4, -17, 7.6, -24, 2, -28.6, -5, -31, -9.2, -30, -10.4, -21, -10.8, -10, -10, -3.6, -10.6, 0],
    leg: [-18, -32, -22.4, -20, -23.6, -8, -24.6, -5, -30.4, -3, -31.4, 0, -20, 0, -17, -14, -14, -28],
    tail: [33, -12, 41, -10.4, 45, -12.4, 50, -10.2, 55, -11.6, 60, -9, 66, -10.6, 63.4, -5, 57, -1.2, 47, .4, 35, 0],
    neck: [-11, -72], corner: [-22.4, -7.5]
  },
  wolfTurn(w, x, y){ const [px, py] = this.WOLF.neck, c = Math.cos(w.wolf.ang), s = Math.sin(w.wolf.ang); return [px + x * c - y * s, py + x * s + y * c]; },
  wolfMouth(w){
    const k = w.wolf.h / 106, a = this.wolfTurn(w, -34, -9), b = this.wolfTurn(w, -20, -8), d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    return [w.wolf.x + a[0] * k, w.wolf.y + a[1] * k, (a[0] - b[0]) / d, (a[1] - b[1]) / d];
  },
  wolf(w){
    const c = w.ctx, W = this.WOLF, k = w.wolf.h / 106, h = w.howl, open = Math.max(0, h - .55) / .45 * (.86 + .14 * Math.sin(w.t * 9)), P = (x, y) => this.wolfTurn(w, x, y);
    // the lower jaw drops about its corner; the ears fold back for the howl
    const jaw = (x, y) => { const a = -.3 * open, dx = x - W.corner[0], dy = y - W.corner[1]; return P(W.corner[0] + dx * Math.cos(a) - dy * Math.sin(a), W.corner[1] + dx * Math.sin(a) + dy * Math.cos(a)); };
    const tw = Math.max(0, Math.sin(w.t * .8 + 2) - .985) * 90 * Math.sin(w.t * 34) * (1 - h);     // an ear flicks now and then
    const fluff = (x, x2) => x + (x2 - x) * h;      // the throat's ruff smooths out as the neck stretches
    const head = [P(fluff(-13, -7), 9), P(fluff(-16.4, -11), 3.6), P(fluff(-13.8, -13.6), .6), P(fluff(-18, -15.6), -2.6), P(fluff(-16.4, -18.4), -4.7), jaw(-23, -4.6), jaw(-28.6, -5.6), jaw(-31.6, -6.9), ...(open > .02 ? [P(...W.corner)] : []),
      P(-32.6, -8.8), P(-35, -10), P(-34.8, -12.3), P(-29, -13.6), P(-21.8, -15.5), P(-17.6, -18.8), P(-13.8, -21.6), P(-12.4, -22.2),
      P(-12 + h * 8 + tw, -34 + h * 3.6), P(-6.6, -23.6), P(-5.2, -24), P(-2.6 + h * 9, -34.4 + h * 5), P(1, -21.8), P(3.6, -17.6), P(4.4, -13), P(8, -11.8), P(6.8, -7.8), P(11, -5.2), P(10.2, -1), P(14.6, 3), P(12, 9), P(0, 13)];
    const all = new Path2D(), poly = p => { p.forEach(([x, y], i) => i ? all.lineTo(x, y) : all.moveTo(x, y)); all.closePath(); };
    smoothPath(all, W.body); smoothPath(all, W.leg); smoothPath(all, W.tail); poly(head);
    // the neck stretches between shoulders and skull however far the head is back
    poly([[-24, -57], [-24.2, -62], P(fluff(-14.6, -11), 3), P(-17, -4.6), P(4, -13), [6, -68], [-6, -58]]);
    c.save(); c.translate(w.wolf.x, w.wolf.y); c.scale(k, k * (1 + .008 * Math.sin(w.t * 1.7) + h * .012));
    c.lineJoin = 'round';
    // the moon behind it lights the fur's edge: a pale outline, with the dark shape laid over its inner half
    c.strokeStyle = 'rgba(255,240,200,.75)'; c.lineWidth = 2.4 / k; c.stroke(all);
    c.fillStyle = rgba(w.sil); c.fill(all);
    if (h < .3){ const [ex, ey] = P(-20.4, -15.4); c.globalAlpha = 1 - h / .3; c.fillStyle = '#ffd24a'; c.beginPath(); c.ellipse(ex, ey, 1.15, .8, w.wolf.ang, 0, TAU); c.fill(); }
    c.restore();
  },
  // the one on the broom
  rider(w){
    const wi = w.witch; if (wi.alpha < .02 || !wi.box) return;
    const c = w.ctx, k = w.witchW / 100, fl = Math.sin(w.t * 6) * 3, fl2 = Math.sin(w.t * 6 + 1.3) * 3;
    c.save(); c.translate(wi.x, wi.y); c.rotate(wi.tilt); c.scale(k, k); c.globalAlpha = wi.alpha;
    c.fillStyle = c.strokeStyle = rgba(w.sil); c.lineCap = c.lineJoin = 'round';
    // the broom: a long handle, a bundle of twigs streaming behind
    c.lineWidth = 2.6; c.beginPath(); c.moveTo(-46, 7); c.lineTo(42, -3); c.stroke();
    c.beginPath(); c.moveTo(-44, 4); c.lineTo(-72, -5 + fl * .5); c.lineTo(-66, 2); c.lineTo(-76, 7 + fl2 * .5); c.lineTo(-67, 10); c.lineTo(-72, 17 + fl * .5); c.lineTo(-44, 10); c.fill();
    // cloak streaming out, the rider hunched forward, hands on the handle
    c.beginPath(); c.moveTo(-10, -24); c.quadraticCurveTo(-30, -24 + fl, -50, -12 + fl2); c.quadraticCurveTo(-36, -8 + fl, -42, 3 + fl2); c.quadraticCurveTo(-24, -2, -6, 5); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-9, 5); c.quadraticCurveTo(-16, -14, -9, -27); c.quadraticCurveTo(0, -32, 7, -24); c.quadraticCurveTo(13, -10, 8, 5); c.closePath(); c.fill();
    c.lineWidth = 4; c.beginPath(); c.moveTo(3, -19); c.lineTo(15, -7); c.lineTo(20, -1); c.stroke();
    c.lineWidth = 4.4; c.beginPath(); c.moveTo(2, 3); c.lineTo(13, 11); c.lineTo(22, 7); c.stroke();
    c.beginPath(); c.moveTo(20, 5); c.lineTo(29, 3.5); c.lineTo(22, 10); c.fill();                       // a pointed shoe
    // head, hooked nose and chin, a crooked hat
    c.beginPath(); c.arc(5, -32, 6, 0, TAU); c.moveTo(9, -34); c.lineTo(17, -30); c.lineTo(10, -29); c.moveTo(8, -28); c.lineTo(13, -25); c.lineTo(7, -26); c.fill();
    c.lineWidth = 3; c.beginPath(); c.moveTo(-7, -36); c.lineTo(17, -39); c.stroke();
    c.beginPath(); c.moveTo(-3, -37); c.quadraticCurveTo(0, -52, -8, -62 + fl * .4); c.quadraticCurveTo(8, -54, 12, -38.5); c.fill();
    c.restore(); c.globalAlpha = 1;
  },
  // ── The players: ghosts, in the best sheets ──
  stage(w){ const s = w.small ? 46 : Math.max(28, Math.min(76, w.H * .064)); return { s, y: w.H - s * .46, x0: w.small ? 58 : Math.max(88, w.W * .072), tall: 2.15 }; },
  actor(w, c, a){
    const s = a.s, t = w.t, k = s / 50, side = a.seed % 2 ? 1 : -1, col = a.col, gone = a.sag, joy = a.joy, sunk = gone * 52;
    const bob = (Math.sin(t * 1.7 + a.p) * 3 - 5 - joy * (11 + 6 * Math.sin(t * 5 + a.p))) * (1 - gone), lean = Math.sin(t * 1.1 + a.p) * .05 + joy * Math.sin(t * 7 + a.p) * .13 + gone * .12 * side;
    c.translate(a.x, a.y - a.hop * s); c.scale(k, k); const low = a.hop * 50;
    c.fillStyle = 'rgba(4,0,12,.42)'; c.beginPath(); c.ellipse(0, low + 1, 25 + gone * 8, 4.8 + gone * 2, 0, 0, TAU); c.fill();
    c.globalCompositeOperation = 'lighter'; stamp(c, mixRgb(col, [214, 214, 255], .45), 0, -46 + sunk * .6, 66, (.2 + joy * .28 + (a.inn ? .08 : 0)) * a.show); c.globalCompositeOperation = 'source-over'; c.globalAlpha = a.show * (1 - gone * .22);
    // the wrong ones sink into the ground, up to the eyes
    if (gone > .01){ c.fillStyle = 'rgba(8,3,16,.9)'; c.beginPath(); c.ellipse(0, low + 1, 29 * gone, 5.4 * gone, 0, 0, TAU); c.fill(); }
    c.save(); if (gone > .01){ c.beginPath(); c.moveTo(-90, -220); c.lineTo(90, -220); c.lineTo(90, low + 1); c.lineTo(29, low + 1); c.ellipse(0, low + 1, 29, 5, 0, 0, Math.PI); c.lineTo(-90, low + 1); c.closePath(); c.clip(); }
    c.translate(0, bob + sunk); c.rotate(lean);
    const G = w.sheets || (w.sheets = new Map()); let fill = G.get(col);
    if (!fill){ fill = c.createLinearGradient(0, -100, 0, 4); fill.addColorStop(0, '#ffffff'); fill.addColorStop(.42, '#ece8fc'); fill.addColorStop(.74, rgba(mixRgb(col, [240, 238, 255], .5))); fill.addColorStop(1, rgba(mixRgb(col, [200, 196, 240], .25), .5)); G.set(col, fill); }
    // sleeves first, then the sheet with its hem in the draught
    const hand = d => [d * (30 + joy * 4), lerp(-44 + Math.sin(t * 2 + a.p + d) * 2.4, -84, joy) + gone * 6]; c.lineCap = 'round'; c.strokeStyle = '#dcd5f4'; c.lineWidth = 12.5;
    for (const d of [-1, 1]){ const [x, y] = hand(d); c.beginPath(); c.moveTo(d * 13, -47); c.quadraticCurveTo(d * 25, lerp(-40, -54, joy), x, y); c.stroke(); }
    const hem = i => -3 + Math.sin(t * 3.1 + a.p + i * 1.25) * 2.6; c.fillStyle = fill; c.beginPath(); c.moveTo(-25, hem(0)); c.bezierCurveTo(-24, -32, -30, -98, 0, -99); c.bezierCurveTo(30, -98, 24, -32, 25, hem(5));
    for (let i = 4; i >= 0; i--){ const x = -25 + i * 10; c.quadraticCurveTo(x + 5, (hem(i) + hem(i + 1)) / 2 + 9, x, hem(i)); } c.fill();
    c.strokeStyle = 'rgba(120,104,190,.34)'; c.lineWidth = 1.8; c.beginPath(); for (const [x0, x1, y0] of [[-11, -15, -34], [1, 0, -30], [12, 16, -36]]){ c.moveTo(x0, y0); c.quadraticCurveTo(x0 + (x1 - x0) * .2, -18, x1, hem((x1 + 25) / 10) - 1); } c.stroke();
    // a hole cut for the face
    c.fillStyle = '#1a1030'; c.beginPath(); c.arc(0, -68, 20.6, 0, TAU); c.fill(); Living.face(c, a, 0, -68, 37, gone * .2 * side); c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = 2.2; c.beginPath(); c.arc(0, -68, 20.6, 0, TAU); c.stroke();
    c.fillStyle = rgba(col); c.beginPath(); c.moveTo(0, -42.5); c.lineTo(-13, -49); c.lineTo(-13, -36); c.lineTo(0, -42.5); c.lineTo(13, -49); c.lineTo(13, -36); c.closePath(); c.fill(); c.fillStyle = rgba(mixRgb(col, [20, 0, 40], .35)); c.beginPath(); c.arc(0, -42.5, 3.4, 0, TAU); c.fill();
    // a candle, lit once they have answered
    const [cx, cy] = hand(side), lit = a.inn || joy > .3; c.fillStyle = '#b98a3a'; c.beginPath(); c.ellipse(cx, cy, 7, 2.6, 0, 0, TAU); c.fill(); c.fillStyle = '#fbf1d6'; c.fillRect(cx - 2.6, cy - 14, 5.2, 14); c.fillStyle = '#e2cfa0'; c.fillRect(cx + .8, cy - 14, 1.8, 14); c.strokeStyle = '#2a1a12'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(cx, cy - 14); c.lineTo(cx, cy - 16.4); c.stroke();
    if (lit) this.flame(c, cx, cy - 15, 12.5, t + a.p);
    c.restore();
    if (gone > .05){ c.fillStyle = rgba(mixRgb(w.sil, w.haze, .16), gone); c.beginPath(); for (let i = 0; i < 9; i++){ const u = i / 8 * 2 - 1, x = u * 31, y = low + 2 + 4.6 * Math.sqrt(1 - u * u * .96), q = 3.4 + ((a.seed + i * 5) % 4); c.moveTo(x + q, y); c.ellipse(x, y, q * 1.3, q * .8, 0, 0, TAU); } c.fill(); }
    a.fx = a.x; a.fy = a.y - a.hop * s + (bob + sunk - 68) * k; a.fs = s * .8; a.cap = 1.42;
  },
  answer(w){ const sc = w.here, p = sc.pumps[Math.floor(w.rnd() * sc.pumps.length)]; if (p) this.spit(w, p, 5); if (sc.pot && w.bubbles.length < 40) for (let i = 0; i < 4; i++) w.bubbles.push({ x: sc.pot.x + (w.rnd() - .5) * sc.pot.r * 1.4, y: sc.pot.y - sc.pot.r * 1.04, r: sc.pot.r * (.08 + w.rnd() * .1), life: 0, max: .5 + w.rnd() * .5 }); },

  // ── In front of the screen ──
  web(g, x, y, dx, dy, R, r, n = 5, rings = 4){ const rays = []; g.beginPath(); for (let i = 0; i < n; i++){ const a = i / (n - 1) * Math.PI / 2, L = R * (i && i < n - 1 ? .82 + r() * .3 : 1); rays.push([a, L]); g.moveTo(x, y); g.lineTo(x + dx * Math.cos(a) * L, y + dy * Math.sin(a) * L); } for (let j = 1; j <= rings; j++){ const q = (j - .1) / rings * .92; rays.forEach(([a, L], i) => { const X = x + dx * Math.cos(a) * L * q, Y = y + dy * Math.sin(a) * L * q; if (!i) g.moveTo(X, Y); else { const [b, M] = rays[i - 1], m = (a + b) / 2, l = (L + M) / 2 * q * .84; g.quadraticCurveTo(x + dx * Math.cos(m) * l, y + dy * Math.sin(m) * l, X, Y); } }); } g.stroke(); },
  spider(f, x, y, s, leg, up){
    f.save(); f.translate(x, y); f.scale(s, s); f.strokeStyle = '#0a0512'; f.lineCap = 'round'; f.lineWidth = 1.7;
    f.beginPath(); for (const d of [-1, 1]) for (let i = 0; i < 4; i++){ const a = -.75 + i * .5 + Math.sin(leg * 1.4 + i * 1.7 + d) * .16, kx = d * (9 + i % 2) * Math.cos(a), ky = 10 * Math.sin(a) - 4; f.moveTo(d * 3, 0); f.lineTo(kx, ky); f.lineTo(kx * 1.55, ky + (up ? 3 : 9)); } f.stroke();
    f.fillStyle = '#0d0718'; f.beginPath(); f.ellipse(0, -6, 6.4, 7.6, 0, 0, TAU); f.fill(); f.beginPath(); f.arc(0, 3.4, 4.4, 0, TAU); f.fill(); f.fillStyle = 'rgba(190,170,255,.35)'; f.beginPath(); f.ellipse(-2, -9, 2, 2.8, .5, 0, TAU); f.fill();
    f.fillStyle = rgba(Living.w.c[1]); f.beginPath(); f.moveTo(-2.4, -8); f.lineTo(2.4, -8); f.lineTo(-2.4, -3.4); f.lineTo(2.4, -3.4); f.closePath(); f.fill(); f.fillStyle = '#ffe27a'; for (const d of [-1.6, 1.6]){ f.beginPath(); f.arc(d, 5, 1.05, 0, TAU); f.fill(); } f.restore();
  },
  front(w, f){
    const { W, H, t } = w, V = Living, q = Math.max(.7, Math.min(1.5, H / 760)), dark = rgba(mixRgb(w.sil, [0, 0, 0], .45));
    // long grass by the corners, stirring
    const grass = V.sprite('grass', 360, 150, g => { const r = sceneRand(77); g.lineCap = 'round'; for (let i = 0; i < 210; i++){ const u = r() ** 1.7, x = u * 350, h = (20 + r() * 96) * (1 - u * .82), b = (r() - .4) * 42; g.strokeStyle = r() < .16 ? 'rgba(150,130,214,.42)' : dark; g.lineWidth = 1.4 + r() * 3; g.beginPath(); g.moveTo(x, 152); g.quadraticCurveTo(x + b * .15, 152 - h * .6, x + b, 152 - h); g.stroke(); } }, 1.2);
    V.at(1.45, f); f.globalAlpha = 1; const gs = w.small ? .42 : q;
    for (const d of [1, -1]){ f.save(); f.translate(d > 0 ? -16 : W + 16, H + 14); f.transform(d * gs, 0, Math.sin(t * .9 + d) * .05 - d * w.boost * .05, gs, 0, 0); f.drawImage(grass, 0, -150, 360, 150); f.restore(); }
    // webs in the top corners, a little larger with every question
    const web = V.sprite('bigweb', 170, 170, g => { g.strokeStyle = 'rgba(232,226,255,.62)'; g.lineWidth = 1.1; this.web(g, 0, 0, 1, 1, 160, sceneRand(12), 7, 8); }, 1.5), ws = (w.small ? 74 : 150 * q) * (.72 + .5 * w.prog);
    V.at(1.35, f); f.drawImage(web, -14, -12, ws, ws); f.save(); f.translate(W + 14, -12); f.scale(-1, 1); f.drawImage(web, 0, 0, ws * .8, ws * .8); f.restore();
    if (w.small) return;
    // bare branches reach in over the top, with a lantern on one of them
    const limb = V.sprite('limb', 330, 200, g => { const r = sceneRand(24), o = { col: dark, rim: 'rgba(214,200,255,.34)', lit: -1 }; g.lineCap = 'round'; this.tree(g, -14, 40, .2, 92, 17, 5, r, o); this.tree(g, -10, 8, .1, 70, 12, 4, r, o); }, 1.3);
    const lamp = V.sprite('lamp', 80, 92, g => { g.strokeStyle = '#1a1024'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(40, 0); g.lineTo(40, 32); g.stroke(); const p = this.lantern(g, 40, 84, 27, sceneRand(3), true); const m = g.createRadialGradient(40, p.y + 8, 2, 40, p.y, 26); m.addColorStop(0, '#fff6c0'); m.addColorStop(.5, '#ffb934'); m.addColorStop(1, '#e86a00'); g.fillStyle = m; g.fill(p.face); }, 1.6);
    for (const d of [1, -1]){ V.at(1.6, f); f.save(); if (d < 0){ f.translate(W, 0); f.scale(-1, 1); } f.scale(q, q); f.rotate(Math.sin(t * .6 + d) * .014 - w.boost * .03 * Math.sin(t * 15)); f.drawImage(limb, -20, -18, 330, 200); if (d < 0){ f.translate(97, 48); f.rotate(Math.sin(t * 1.1) * .09 + w.boost * .3 * Math.sin(t * 6)); f.drawImage(lamp, -29, -2, 58, 67); f.globalCompositeOperation = 'lighter'; stamp(f, [255, 150, 40], 0, 44, 62, .34 + .1 * Math.sin(t * 9) + w.boost * .2); f.globalCompositeOperation = 'source-over'; } f.restore(); }
    // and somebody on a thread
    const x = W * .052, y = H * w.thread.y; V.at(1.5, f); f.globalAlpha = 1; f.strokeStyle = 'rgba(232,226,255,.6)'; f.lineWidth = 1.1; f.beginPath(); f.moveTo(x, -20); f.lineTo(x, y - 12 * q); f.stroke(); this.spider(f, x, y, 1.05 * q, w.thread.leg || 0, w.thread.to < w.thread.y);
  },
  // Candles burn down on the answers, wax runs over the edge, and webs
  // grow in the corners. The wrong ones are snuffed out at the reveal.
  decor(w, f, t){
    const T = w.t, r = sceneRand(t.seed), z = w.small ? .74 : 1, grow = 1 - Math.exp(-t.age / 6), sd = t.side, m = t.mem, R = Math.min(t.h * .82, 58 * z);
    m.burn = Math.min(m.burn ?? 1, isFinite(w.left) ? .28 + .72 * clamp01(w.left / Math.max(1, Living.game.secs)) : 1);
    f.strokeStyle = 'rgba(244,240,255,.62)'; f.lineWidth = 1; this.web(f, sd < 0 ? t.l + 3 : t.r - 3, t.b - 3, -sd, -1, R * (.3 + .7 * grow), r); if (t.w > 200 && t.h > 40) this.web(f, sd < 0 ? t.r - 3 : t.l + 3, t.t + 3, sd, 1, R * .6 * (.2 + .8 * grow), r, 4, 3);
    const at = sd < 0 ? t.l + 17 * z : t.r - 17 * z, n = t.kind === 'card' || t.w > 230 ? 3 : 2;
    for (let i = 0; i < n; i++){
      const x = at - sd * [0, 14, 27][i] * z, H = Math.min(Living.air(x - 7, x + 7, t.t) - 13 * z, [23, 14, 18][i] * z), h = H * m.burn, b = [4.2, 3.6, 3.2][i] * z; if (H < 5) continue;
      f.fillStyle = '#efe0b8'; f.beginPath(); f.moveTo(x - b * 1.9, t.t + 1.5); for (let j = 0; j < 4; j++){ const X = x - b * 1.9 + (j + .5) * b * .95, L = (3 + ((t.seed + i * 5 + j * 3) % 7) * 1.5) * z * (1.15 - m.burn * .8 + .2 * grow); f.lineTo(X - b * .42, t.t + 1.5); f.quadraticCurveTo(X - b * .5, t.t + L, X, t.t + L + 2); f.quadraticCurveTo(X + b * .5, t.t + L, X + b * .42, t.t + 1.5); } f.lineTo(x + b * 1.9, t.t + 1.5); f.quadraticCurveTo(x + b, t.t - 3 * z, x - b, t.t - 3 * z); f.closePath(); f.fill();
      const cg = f.createLinearGradient(x - b, 0, x + b, 0); cg.addColorStop(0, '#fffaf0'); cg.addColorStop(.55, '#f3e4bd'); cg.addColorStop(1, '#b99b62'); f.fillStyle = cg; f.fillRect(x - b, t.t - h, b * 2, h + 1); f.fillStyle = '#fff6da'; f.beginPath(); f.ellipse(x, t.t - h, b, b * .34, 0, 0, TAU); f.fill(); f.strokeStyle = '#2a1a12'; f.lineWidth = 1.2; f.beginPath(); f.moveTo(x, t.t - h); f.lineTo(x, t.t - h - 2.5 * z); f.stroke();
      if (!t.dim) this.flame(f, x, t.t - h - 1.6 * z, (t.win ? 14 : 10) * z, T + i * 2.3 + t.seed); else { f.save(); for (let j = 0; j < 3; j++){ const v = (T * .5 + j / 3 + i * .2) % 1; stamp(f, [214, 208, 236], x + Math.sin(T * 2 + v * 6 + i) * 4 * v, t.t - h - 4 - v * 16 * z, (2 + v * 5) * z, .3 * (1 - v)); } f.restore(); }
    }
    if (t.win){ f.save(); f.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++){ const u = (i + .5) / 9; stamp(f, i % 2 ? w.c[1] : w.c[3], lerp(t.l, t.r, u), i % 2 ? t.t : t.b, 26 * z, .3 + .22 * Math.sin(T * 6 + i * 1.7)); } f.restore(); }
  },
  critter(w, f, k, s){       // a very small pumpkin with somewhere to be
    const u = s / 26, st = k.moving ? Math.sin(k.p) : 0, fly = k.hop > 0, up = fly ? 1 : Math.abs(st) * 1.6 + k.joy * 6 * Math.abs(Math.sin(k.p * .7)), T = w.T;
    f.translate(k.x, k.y); f.scale(u * k.dir, u); f.lineCap = 'round'; f.lineWidth = 2.6;
    for (const d of [-1, 1]){ f.strokeStyle = '#efe6ff'; const kx = d * 3.6 + (fly ? d * 3 : st * d * 4.4), ky = -1.4 - Math.max(0, st * d) * 2.6 - (fly ? 2 : 0); f.beginPath(); f.moveTo(d * 3, -8 - up); f.lineTo(kx, ky); f.stroke(); f.setLineDash([1.7, 1.7]); f.strokeStyle = rgba(w.c[2]); f.stroke(); f.setLineDash([]); f.fillStyle = '#140a1e'; f.strokeStyle = 'rgba(239,230,255,.8)'; f.lineWidth = .8; f.beginPath(); f.ellipse(kx + 1.5, ky, 3.6, 2, 0, 0, TAU); f.fill(); f.stroke(); f.strokeStyle = '#efe6ff'; const ay = -14 - up - (k.joy + (fly ? 1 : 0)) * 7; f.lineWidth = 1.7; f.beginPath(); f.moveTo(d * 9, -13 - up); f.lineTo(d * 14, ay + Math.sin(T * 9 + d) * k.joy * 2); f.stroke(); f.lineWidth = 2.6; }
    const pic = Living.sprite('pumpkid', 34, 36, g => { const p = this.lantern(g, 17, 31, 10.6, sceneRand(8), true); const m = g.createRadialGradient(17, p.y + 2, 1, 17, p.y, 11); m.addColorStop(0, '#fff6c0'); m.addColorStop(1, '#ffa21e'); g.fillStyle = m; g.fill(p.face); }, 4); f.save(); f.translate(0, -5 - up); f.rotate(st * .07); f.drawImage(pic, -17, -31, 34, 36); f.restore();
    f.globalCompositeOperation = 'lighter'; stamp(f, [255, 150, 40], 0, -14 - up, 20, .22 + .08 * Math.sin(T * 9) + k.joy * .2); f.globalCompositeOperation = 'source-over';
  },
  // the dark comes in from the edges, and it is looking at you
  tension(w, f, k){
    const { W, H, T } = w, dark = Living.sprite('dark', 128, 128, g => { const m = g.createRadialGradient(64, 64, 34, 64, 64, 88); m.addColorStop(0, 'rgba(8,2,20,0)'); m.addColorStop(.5, 'rgba(8,2,20,.5)'); m.addColorStop(1, 'rgba(6,0,16,.97)'); g.fillStyle = m; g.fillRect(0, 0, 128, 128); }, 1), z = (w.small ? 1.1 : 1.75) * Math.max(.8, Math.min(1.4, H / 760));
    f.globalAlpha = Math.min(1, k * 1.1); f.drawImage(dark, 0, 0, W, H); f.globalAlpha = 1;
    w.peek.forEach((e, i) => { const o = sstep(e.at, e.at + .13, k) * (Math.sin(T * 1.1 + e.p * 7) > .97 ? .08 : 1); if (o > .03) this.eyes(f, e.x * W, e.y * H, e.s * z, o, i % 3 ? [255, 206, 84] : i % 2 ? [255, 92, 60] : [186, 255, 110], (.5 - e.x) * 1.8, e.tilt); });
  },
  // every bat there is, all at once
  SWEEP: [.58, .62],
  sweep(w, f, u){
    const { W, H, T } = w, V = Living, e = v => v * v * (3 - 2 * v), x1 = lerp(-W * .34, W * 1.36, e(Math.min(1, u * 2))), x0 = lerp(-W * .36, W * 1.38, e(Math.max(0, u * 2 - 1))), P = Math.max(W, H) * .19, night = mixRgb(w.c[0], [0, 0, 0], .72);
    const g = f.createLinearGradient(0, 0, 0, H); g.addColorStop(0, rgba(mixRgb(w.c[0], [0, 0, 0], .5))); g.addColorStop(1, rgba(night)); f.fillStyle = g; f.fillRect(x0, 0, Math.max(0, x1 - x0), H);
    const puff = V.sprite('gloom', 96, 96, q => { const m = q.createRadialGradient(48, 48, 6, 48, 48, 47); m.addColorStop(0, rgba(night)); m.addColorStop(.6, rgba(night, .82)); m.addColorStop(1, rgba(night, 0)); q.fillStyle = m; q.fillRect(0, 0, 96, 96); }, 1), wing = (n, near) => V.sprite('wing' + n + near, 44, 34, q => this.bat(q, 22, 19, 1.4, n / 6 * TAU, 1, near ? mixRgb(night, [0, 0, 0], .5) : mixRgb(w.c[0], w.c[2], .3)), 4);
    w.swarm.forEach((b, i) => { if (i < 46) for (const [x, d] of [[x1, 1], [x0, -1]]){ if (d < 0 && u < .5) continue; const R = P * (.5 + b.o * .6); f.drawImage(puff, x + d * (b.x - .5) * P * 1.1 - R, b.y * H * 1.1 - H * .05 - R, R * 2, R * 2); } });
    w.swarm.forEach((b, i) => { const n = Math.floor(T * 15 * (.8 + b.o * .5) + b.p * 6) % 6, S = 22 * b.s * Math.max(.7, Math.min(1.4, H / 760)) * (w.small ? .62 : 1), y = b.y * H * 1.08 - H * .04 + Math.sin(u * 9 + b.p) * 24;
      if (i % 5 < 2){ if (x1 - x0 < W * .1) return; const x = x0 + ((b.o * 1.7 + u * 2.4 * (.7 + b.x)) % 1.2 - .1) * (x1 - x0); f.globalAlpha = .5 + .4 * b.x; f.drawImage(wing(n, 0), x - S, y - S * .77, S * 2, S * 1.54); f.globalAlpha = 1; }
      else for (const [x, d] of [[x1, 1], [x0, -1]]){ if (d < 0 && u < .5) continue; f.drawImage(wing(n, 1), x + d * (b.x * 1.5 - .55) * P * 1.5 - S, y - S * .77, S * 2, S * 1.54); } });
  }
};
/* Halloween: coffin lids with something glowing underneath, and gravestones */
SKINS.spooky = {
  // how far the top edge of a lid lies below its box at x (0…1 along it)
  edge(w, h, x){ const { a, b, sh } = this.cut(w, h); return x < sh ? a * (1 - x / sh) : b * (x - sh) / (w - sh); },
  cut(w, h){ const u = Math.min(1, h / 74); return { a: Math.min(13 * u, h * .2), b: Math.min(9 * u, h * .16), sh: Math.min(w * .17, 66 * u) }; },
  lid(w, h, m = 0){ const { a, b, sh } = this.cut(w, h), k = m * .5; return Brush.poly([[m, a + k], [sh, m], [w - m, b + k], [w - m, h - b - k], [sh, h - m], [m, h - a - k]]); },
  chain(g, x0, y0, x1, y1, r){
    const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), n = Math.round(L / (r * 1.55)); g.save(); g.translate(x0, y0); g.rotate(a);
    for (const pass of [0, 1]) for (let i = 0; i <= n; i++){ if (i % 2 !== pass) continue; const x = i / n * L; g.strokeStyle = 'rgba(6,2,14,.7)'; g.lineWidth = r * .66; g.beginPath(); if (pass) g.ellipse(x, r * .12, r * 1.05, r * .2, 0, 0, TAU); else g.ellipse(x, r * .16, r * 1.05, r * .62, 0, 0, TAU); g.stroke(); g.strokeStyle = Brush.grad(g, 0, -r, 0, r, [0, '#c9c4da'], [.4, '#7f7896'], [1, '#2e2840']); g.lineWidth = r * .42; g.beginPath(); if (pass) g.ellipse(x, 0, r * 1.05, r * .16, 0, 0, TAU); else g.ellipse(x, 0, r * 1.05, r * .6, 0, 0, TAU); g.stroke(); }
    g.restore();
  },
  tile(g, s){
    const B = Brush, q = sceneRand(s.seed), { w, h, u, c } = s, win = s.state === 'win', dim = s.state === 'dim', big = s.kind === 'banner', hot = win || big, lid = this.lid(w, h), glow = B.shade(c, .22), wood = dim ? [44, 38, 54] : s.on(mixRgb([70, 44, 48], c, hot ? .2 : .13));
    // light creeping out from under the lid
    if (!dim){ g.save(); g.shadowColor = rgba(glow, hot ? 1 : .85); g.shadowBlur = (hot ? 17 : 9) * u * g.k; g.fillStyle = rgba(glow); g.fill(lid); if (hot) g.fill(lid); g.restore(); }
    g.save(); g.translate(0, 4 * u); B.drop(g, lid, rgba(B.shade(wood, -.62)), 'rgba(4,0,14,.75)', 7 * u, 0, 4 * u); g.restore();
    if (!dim){ g.save(); g.strokeStyle = rgba(B.shade(c, .5)); g.lineWidth = (hot ? 2.6 : 1.7) * u; g.stroke(lid); g.restore(); }
    // boards, dark with age
    g.fillStyle = B.grad(g, 0, 0, 0, h, [0, B.shade(wood, .1)], [.5, wood], [1, B.shade(wood, -.3)]); g.fill(lid); B.rub(g, lid, 'wood', .8, 'soft-light', 1.5, .9, q() * 200, q() * 200); B.rub(g, lid, 'wood', .55, 'multiply', 2.6, 1.6, q() * 200, q() * 99); B.rub(g, lid, 'stone', .4, 'soft-light', 1.5);
    // a raised moulding, and an inlay that glows in the answer's colour
    const m = 7.5 * u, inn = this.lid(w, h, m); g.save(); g.clip(lid); const o = new Path2D(); o.addPath(lid); o.addPath(inn); g.fillStyle = B.grad(g, 0, 0, 0, h, [0, B.shade(wood, .28)], [1, B.shade(wood, -.16)]); g.fill(o, 'evenodd'); g.restore(); B.inside(g, lid, `rgba(255,236,214,${dim ? .2 : .42})`, 1.4 * u, 0, 1.4 * u); B.inside(g, lid, 'rgba(6,0,14,.6)', 3 * u, 0, -2 * u);
    B.inside(g, inn, 'rgba(4,0,12,.85)', 6 * u, 0, 2.4 * u); g.strokeStyle = dim ? 'rgba(150,140,170,.26)' : rgba(B.shade(c, .25)); g.lineWidth = 1.5 * u; if (!dim){ g.save(); g.shadowColor = rgba(glow); g.shadowBlur = 6 * u * g.k; g.stroke(inn); g.restore(); } g.stroke(inn);
    if (hot){ g.save(); g.clip(inn); g.fillStyle = B.grad(g, 0, h, 0, h * .3, [0, rgba(c, .34 - .2 * luminance(rgbToHex(...c)))], [1, rgba(c, 0)]); g.fillRect(0, 0, w, h); g.restore(); }
    for (let i = 0; i < 4; i++){ const e = i % 2, y = lerp(h * .28, h * .74, q()), x = e ? w - m : m, L = (14 + q() * 34) * u; if (!e && Math.abs(y - h / 2) < 12 * u) continue; g.strokeStyle = 'rgba(4,0,10,.7)'; g.lineWidth = 1.3 * u; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (e ? -L : L) * .5, y + (q() - .5) * 5 * u, x + (e ? -L : L), y + (q() - .5) * 5 * u); g.stroke(); }
    // coffin nails
    const { a, b, sh } = this.cut(w, h), nail = (x, y) => { const r = 2.3 * u; g.fillStyle = 'rgba(4,0,10,.7)'; g.beginPath(); g.arc(x, y + .8 * u, r * 1.1, 0, TAU); g.fill(); g.fillStyle = B.ball(g, x, y, r, [0, dim ? '#a19bb4' : '#f3dfb4'], [.5, dim ? '#5c5670' : '#a07a48'], [1, '#22141a']); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
    for (let x = sh; x < w - 6 * u; x += Math.max(40 * u, (w - sh) / 7)){ const y = m * .5 + this.edge(w, h, x); nail(x, y); nail(x, h - y); } nail(m * .55, a + m * .5); nail(m * .55, h - a - m * .5);
    if (!big && !dim){             // a bat in tarnished brass at the foot end
      const x = w - s.fit * .52, y = h / 2, r = (s.small ? 9.5 : 12.5) * u, bat = () => { const p = new Path2D(); p.moveTo(x, y + r * .5); for (const d of [1, -1]){ if (d < 0) p.moveTo(x, y + r * .5); p.quadraticCurveTo(x + d * r * .24, y + r * .1, x + d * r * .5, y + r * .34); p.quadraticCurveTo(x + d * r * .72, y, x + d * r * 1.2, y + r * .12); p.quadraticCurveTo(x + d * r * 1.02, y - r * .46, x + d * r * .5, y - r * .5); p.quadraticCurveTo(x + d * r * .36, y - r * .2, x + d * r * .18, y - r * .26); p.lineTo(x + d * r * .15, y - r * .56); p.lineTo(x, y - r * .36); p.closePath(); } return p; };
      const p = bat(); B.drop(g, p, B.grad(g, 0, y - r * .6, 0, y + r * .5, [0, dim ? '#7d7790' : '#f0d592'], [.5, dim ? '#57516a' : '#a87f3e'], [1, dim ? '#2f2a40' : '#5a3c1a']), 'rgba(4,0,10,.85)', 2.5 * u, 0, 1.6 * u);
    }
    if (s.mark && s.mark.r){       // an iron plate with the shape cut out of it, and light behind
      const { x, y } = s.mark, r = s.mark.r * 1.22, hex = B.poly([...Array(8)].map((_, i) => { const t = (i + .5) / 8 * TAU; return [x + Math.cos(t) * r, y + Math.sin(t) * r]; }));
      if (!dim){ g.save(); g.globalCompositeOperation = 'lighter'; stamp(g, glow, x, y, r * 2, hot ? .8 : .5); g.restore(); }
      B.drop(g, hex, B.grad(g, x - r, y - r, x + r, y + r, [0, '#6d6680'], [.5, '#3c3550'], [1, '#1b1529']), 'rgba(4,0,12,.8)', 4 * u, 0, 2 * u); B.rub(g, hex, 'speck', .3, 'overlay'); B.inside(g, hex, 'rgba(255,255,255,.45)', 1.2 * u, .8 * u, 1.2 * u);
      B.mark(g, s, p => { if (!dim){ g.shadowColor = rgba(glow); g.shadowBlur = 8 * u * g.k; } g.fillStyle = dim ? 'rgba(190,182,210,.42)' : rgba(B.shade(c, .42)); g.fill(p); if (!dim){ g.fill(p); g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,240,.6)'; g.translate(16, 16); g.scale(.62, .62); g.translate(-16, -16); g.fill(p); } }, x, y, r * .62);
      for (let i = 0; i < 4; i++){ const t = (i + .5) / 4 * TAU; g.fillStyle = '#12091c'; g.beginPath(); g.arc(x + Math.cos(t) * r * .8, y + Math.sin(t) * r * .8, 1.5 * u, 0, TAU); g.fill(); }
    }
    if (dim && !big){              // these stay shut
      const x = w - s.fit * .5, d = 11 * u, y0 = this.edge(w, h, x), y = h / 2, r = 7.4 * u; for (const e of [-1, 1]) this.chain(g, x - e * d, y0 - 2 * u, x + e * d, h - y0 + 2 * u, 4 * u);
      g.strokeStyle = 'rgba(4,0,12,.8)'; g.lineWidth = 5 * u; g.beginPath(); g.arc(x, y - r * .6, r * .62, Math.PI, 0); g.stroke(); g.strokeStyle = B.grad(g, x - r, 0, x + r, 0, [0, '#7f7896'], [.4, '#d6d1e6'], [1, '#5b5470']); g.lineWidth = 2.6 * u; g.stroke();
      const lock = B.round(x - r, y - r * .5, r * 2, r * 1.7, 2.4 * u); B.drop(g, lock, B.grad(g, x - r, y - r, x + r, y + r, [0, '#c8b27c'], [.5, '#8d7340'], [1, '#4a3818']), 'rgba(4,0,12,.9)', 4 * u, 0, 2 * u); B.inside(g, lock, 'rgba(255,246,214,.6)', 1.1 * u, .7 * u, 1 * u); g.fillStyle = '#160c06'; g.beginPath(); g.arc(x, y + r * .22, r * .26, 0, TAU); g.fill(); g.fillRect(x - r * .1, y + r * .25, r * .2, r * .52);
    }
    if (s.state === 'picked'){ g.strokeStyle = '#fff6e2'; g.lineWidth = 3.4 * u; g.lineJoin = 'miter'; g.stroke(lid); }
    if (win){                      // somebody is glad to be let out
      const X = s.tick.x - 52 * u, Y = this.edge(w, h, X); for (let i = 0; i < 4; i++){ const x = X + i * 9.6 * u, L = [12, 16, 15, 11][i] * u, r = 3.1 * u; g.save(); g.shadowColor = 'rgba(4,0,12,.9)'; g.shadowBlur = 4 * u * g.k; g.shadowOffsetY = 2 * u * g.k; g.fillStyle = B.grad(g, x - r, 0, x + r, 0, [0, '#fffaf0'], [.6, '#e9dcc4'], [1, '#a2917c']); for (const [y0, y1] of [[-8 * u, L * .24], [L * .3, L * .66], [L * .72, L]]){ g.beginPath(); g.roundRect(x - r * .72, Y + y0, r * 1.44, y1 - y0, r * .6); g.fill(); } for (const y of [L * .27, L * .69]){ g.beginPath(); g.ellipse(x, Y + y, r, r * .72, 0, 0, TAU); g.fill(); } g.restore(); }
    }
  },
  step(g, s){
    const B = Brush, q = sceneRand(s.seed * 17 + 1), { w, h, u, cols } = s, stone = [140, 136, 160], foot = h - 18 * u, x0 = 20 * u, x1 = w - 20 * u, cx = w / 2, P = s.place, shape = m => {
      const p = new Path2D(), a = x0 + m, b = x1 - m, t = m, f = foot; p.moveTo(a, f);
      if (P === 1){ p.lineTo(a, 52 * u + t * .4); p.lineTo(a + 13 * u, 52 * u + t * .4); p.bezierCurveTo(a + 13 * u, 26 * u + t, cx - 40 * u, 2 * u + t, cx, t); p.bezierCurveTo(cx + 40 * u, 2 * u + t, b - 13 * u, 26 * u + t, b - 13 * u, 52 * u + t * .4); p.lineTo(b, 52 * u + t * .4); }
      else if (P === 2){ p.lineTo(a, 34 * u + t * .4); p.bezierCurveTo(a, 10 * u + t, cx - 64 * u, t, cx, t); p.bezierCurveTo(cx + 64 * u, t, b, 10 * u + t, b, 34 * u + t * .4); }
      else { p.lineTo(a, 22 * u + t); p.quadraticCurveTo(a + 20 * u, 22 * u + t, a + 20 * u, t); p.lineTo(b - 20 * u, t); p.quadraticCurveTo(b - 20 * u, 22 * u + t, b, 22 * u + t); }
      p.lineTo(b, f); p.closePath(); return p;
    }, slab = shape(0), lit = B.grad(g, x0, 0, x1, 0, [0, B.shade(stone, -.42)], [.35, stone], [.78, B.shade(stone, .24)], [1, B.shade(stone, .4)]);
    g.fillStyle = 'rgba(4,0,14,.6)'; g.beginPath(); g.ellipse(cx, h - 2 * u, w * .5, 11 * u, 0, 0, TAU); g.fill();
    // the thickness of the stone, then its face
    g.save(); g.translate(-7 * u, 3 * u); B.drop(g, slab, rgba(B.shade(stone, -.66)), 'rgba(4,0,14,.7)', 9 * u, 0, 3 * u); g.restore();
    g.fillStyle = lit; g.fill(slab); B.rub(g, slab, 'stone', .95, 'soft-light', 1.3, 1.3, q() * 200, q() * 200); B.rub(g, slab, 'stone', .4, 'multiply', 2.7, 2.7, q() * 99, q() * 99); B.rub(g, slab, 'speck', .3, 'overlay', 2);
    B.inside(g, slab, 'rgba(236,232,255,.85)', 1.8 * u, -1.6 * u, 1.6 * u); B.inside(g, slab, 'rgba(12,4,28,.6)', 9 * u, 3 * u, -2 * u);
    const rim = shape(11 * u); g.save(); g.clip(slab); g.lineWidth = 3 * u; g.strokeStyle = 'rgba(16,8,32,.62)'; g.stroke(rim); g.translate(-.9 * u, 1.2 * u); g.lineWidth = 1 * u; g.strokeStyle = 'rgba(244,240,255,.5)'; g.stroke(rim); g.restore();
    g.save(); g.clip(slab);
    // cracks, moss, lichen
    for (let i = 0; i < 3; i++){ let x = i ? (q() < .5 ? x0 : x1) : lerp(x0, x1, .2 + q() * .6), y = i ? h * (.3 + q() * .5) : 0, dx = x === x0 ? 1 : x === x1 ? -1 : q() - .5; const p = new Path2D(); p.moveTo(x, y); for (let j = 0; j < 6; j++){ x += dx * q() * 9 * u; y += (i ? (q() - .4) * 10 : 5 + q() * 6) * u; p.lineTo(x, y); } g.strokeStyle = 'rgba(240,236,255,.4)'; g.lineWidth = 1 * u; g.save(); g.translate(-.9 * u, .9 * u); g.stroke(p); g.restore(); g.strokeStyle = 'rgba(10,2,22,.85)'; g.lineWidth = 1.5 * u; g.stroke(p); }
    for (let i = 0; i < 60; i++){ const e = q() < .5, x = e ? x0 + q() ** 2 * 34 * u : x1 - q() ** 2 * 26 * u, y = foot - q() ** 1.6 * h * .55, r = (2 + q() * 6) * u; g.fillStyle = rgba(mixRgb([62, 92, 50], [128, 146, 66], q()), .5); g.beginPath(); g.ellipse(x, y, r * 1.3, r, q() * 3, 0, TAU); g.fill(); }
    for (let i = 0; i < 7; i++){ const x = lerp(x0, x1, q()), y = lerp(10 * u, foot, q()); if (s.words && y > s.words.y - 40 * u && y < s.words.y + s.words.h + 6 * u && Math.abs(x - cx) < w * .36) continue; g.strokeStyle = rgba([214, 206, 150], .4); g.lineWidth = 1.6 * u; g.beginPath(); g.arc(x, y, (3 + q() * 6) * u, 0, TAU); g.stroke(); }
    g.fillStyle = B.grad(g, 0, foot - 40 * u, 0, foot, [0, 'rgba(10,4,24,0)'], [1, 'rgba(10,4,24,.6)']); g.fillRect(0, foot - 40 * u, w, 40 * u); g.restore();
    // a smooth, pale field for the name
    if (s.words){ const a = Math.max(x0 + 14 * u, Math.min(s.words.x - 14 * u, cx - 62 * u)), f = B.round(a, s.words.y - 5 * u, 2 * (cx - a), s.words.h + 9 * u, 4 * u); g.fillStyle = B.grad(g, a, 0, 2 * cx - a, 0, [0, rgba(B.shade(stone, .2), .9)], [.5, rgba(B.shade(stone, .42), .92)], [1, rgba(B.shade(stone, .5), .9)]); g.fill(f); B.rub(g, f, 'stone', .7, 'soft-light', 1.3, 1.3, q() * 90, 9); B.inside(g, f, 'rgba(16,8,32,.75)', 3 * u, 1 * u, 1.4 * u); }
    // the plinth
    const pl = B.round(6 * u, foot - 3 * u, w - 12 * u, 19 * u, 3 * u); B.drop(g, pl, lit, 'rgba(4,0,14,.7)', 6 * u, 0, 3 * u); B.rub(g, pl, 'stone', .9, 'soft-light', 1.4, 1.4, 40); B.inside(g, pl, 'rgba(236,232,255,.8)', 1.6 * u, 0, 1.6 * u); B.inside(g, pl, 'rgba(12,4,28,.7)', 5 * u, 0, -3 * u);
    // ivy up one side
    const d = P === 2 ? 1 : -1, bx = d < 0 ? x0 + 3 * u : x1 - 3 * u, n = Math.round(h / (13 * u)), leaf = (x, y, r, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = rgba(mixRgb([38, 74, 46], [104, 138, 60], q())); g.beginPath(); g.moveTo(0, r); g.bezierCurveTo(-r * 1.3, r * .6, -r * 1.1, -r * .5, -r * .5, -r * .3); g.quadraticCurveTo(-r * .3, -r * 1.1, 0, -r * 1.2); g.quadraticCurveTo(r * .3, -r * 1.1, r * .5, -r * .3); g.bezierCurveTo(r * 1.1, -r * .5, r * 1.3, r * .6, 0, r); g.fill(); g.strokeStyle = 'rgba(214,232,160,.45)'; g.lineWidth = r * .12; g.beginPath(); g.moveTo(0, r * .9); g.lineTo(0, -r * .9); g.stroke(); g.restore(); };
    for (let i = 0; i < n; i++){ const y = foot + 6 * u - i * 11 * u, k = 1 - i / n * .5; if (y < 40 * u) break; for (let j = 0; j < 2; j++) leaf(bx + (q() - .5) * 17 * k * u + d * 4 * u, y + q() * 7 * u, (4 + q() * 3.4) * k * u, (q() - .5) * 2.4); }
    // grass, and a small pumpkin with a light in it
    g.lineWidth = 1.7 * u; for (let i = 0; i < 46; i++){ const x = (4 + q() * 232) * u, L = (6 + q() * 13) * u; g.strokeStyle = rgba(mixRgb([22, 32, 30], [78, 104, 52], q())); g.beginPath(); g.moveTo(x, h + 1 * u); g.quadraticCurveTo(x + (q() - .5) * 4 * u, h - L * .6, x + (q() - .5) * 13 * u, h - L); g.stroke(); }
    { const x = d < 0 ? w - 24 * u : 24 * u, y = h - 13 * u, r = 13 * u; g.save(); g.globalCompositeOperation = 'lighter'; stamp(g, [255, 150, 40], x, y, r * 2.6, .5); g.restore(); for (const [o, k] of [[-.62, .62], [.62, .62], [-.3, .8], [.3, .8], [0, .8]]){ g.fillStyle = B.grad(g, x, y - r, x, y + r, [0, '#ffb050'], [.5, '#ee7420'], [1, '#8a3410']); g.beginPath(); g.ellipse(x + o * r, y, r * .52, r * k, 0, 0, TAU); g.fill(); } g.fillStyle = '#4d6a2c'; g.beginPath(); g.roundRect(x - 2 * u, y - r * 1.05, 4 * u, 6 * u, 1.4 * u); g.fill(); g.fillStyle = '#ffe98a'; for (const e of [-1, 1]){ g.beginPath(); g.moveTo(x + e * r * .5, y - r * .02); g.lineTo(x + e * r * .16, y - r * .02); g.lineTo(x + e * r * .34, y - r * .4); g.fill(); } g.beginPath(); g.moveTo(x - r * .56, y + r * .2); g.lineTo(x + r * .56, y + r * .2); g.quadraticCurveTo(x, y + r * .8, x - r * .56, y + r * .2); g.fill(); }
    // the number, cut into the stone
    B.figure(g, s, (t, x, y) => { const k = s.num.h / 60; g.fillStyle = 'rgba(246,242,255,.7)'; g.fillText(t, x - 1.2 * k, y + 1.8 * k); g.fillStyle = '#150a24'; g.fillText(t, x, y); g.fillStyle = B.grad(g, 0, y - s.num.h * .75, 0, y, [0, B.shade(cols[1], -.45)], [.5, cols[1]], [1, B.shade(cols[1], .45)]); g.save(); g.shadowColor = rgba(cols[1]); g.shadowBlur = 11 * k * g.k; g.fillText(t, x + .5 * k, y + 1.4 * k); g.restore(); });
  }
};
}
Pack.here.add('looks/spooky.js');
