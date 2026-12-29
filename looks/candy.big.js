/* Candy, on the big screen only: the last lap, the tune, the vote chart, the builder's cards */
"use strict";
{
/* Candy: the tallest ice cream. Everybody stands on a cone that keeps growing,
   scoop upon scoop, and the taller it gets the more it sways; whoever has to
   go loses the lot and ends up in their own cone. Between questions they hop
   along the iced road to a sundae */
RACE.candy = {
  show: true, live: true, lively: true, goal: 1.1,
  say: {
    title: { solo: ['The tallest ice cream', 'Just one more scoop', 'Whose tower stays up?', 'Hold still, it wobbles'], pairs: ['Scoop by scoop. They topple in pairs.', 'Two towers topple at a time'], photo: ['Dead level, scoop for scoop', 'Same scoops, same wobble'] },
    sub: { solo: n => [`${n} cones, one winner`, `${n} towers, and every one of them wobbles`, `${n} bears are piling it on`], pairs: n => [`${n} cones. Two topple each round.`, `${n} towers, and soon far fewer`], photo: n => [n > 2 ? `All ${n} at the very same height` : 'Both at the very same height', 'Nobody dares to breathe'] }
  },
  y0: .45, wide: 40, shade: 'rgba(150,60,110,.3)', hitch: [-32, -46], head: [0, -90], name: { h: 1.66, pad: 1.8 },
  lolly(g, x, base, h, R, a, b){ g.strokeStyle = 'rgba(180,110,150,.35)'; g.lineWidth = R * .2; g.beginPath(); g.moveTo(x + 2, base); g.lineTo(x + 2, base - h); g.stroke(); g.strokeStyle = '#fffdf8'; g.lineWidth = R * .16; g.beginPath(); g.moveTo(x, base); g.lineTo(x, base - h); g.stroke(); g.save(); g.translate(x, base - h); SKINS.candy.mint(g, R, a, b); g.restore(); SKINS.candy.gloss(g, x, base - h, R); },
  cane(g, x, base, h, wd, col, flip = 1){ const p = new Path2D(); p.moveTo(x, base); p.lineTo(x, base - h + wd * 1.6); p.arc(x + flip * wd * 1.6, base - h + wd * 1.6, wd * 1.6, flip > 0 ? Math.PI : 0, flip > 0 ? 0 : Math.PI, flip < 0); g.strokeStyle = 'rgba(170,70,110,.45)'; g.lineWidth = wd + 3; g.stroke(p); g.strokeStyle = '#fffdf8'; g.lineWidth = wd; g.stroke(p); g.save(); g.strokeStyle = rgba(col); g.lineCap = 'butt'; g.lineWidth = wd; g.setLineDash([wd * .55, wd * .75]); g.stroke(p); g.restore(); g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = wd * .2; g.save(); g.translate(-wd * .24, 0); g.stroke(p); g.restore(); },
  // ── Ice cream ──
  FLAVOURS: [[255, 156, 188], [140, 222, 188], [130, 76, 52], [156, 136, 238], [240, 172, 92], [255, 242, 210], [242, 88, 128], [255, 222, 116], [134, 208, 250]],
  // one scoop round 0, 0: scraped by the spoon, squeezed out in a frill along its foot
  scoop(g, R, n){
    const q = sceneRand(61 + n), L = LIVE.candy, col = this.FLAVOURS[n], u = R / 46, dk = mixRgb(col, L.SH, .46), lt = mixRgb(col, WHITE, .62), ball = new Path2D(), foot = new Path2D(); for (let i = 0; i < 60; i++){ const a = i / 60 * TAU, r = R * (.99 + (q() - .5) * .022); i ? ball.lineTo(Math.cos(a) * r, Math.sin(a) * r * .95) : ball.moveTo(r, 0); } ball.closePath();
    L.clay(g, ball, col, -R, R, u, { r: 9, drop: .3 }); g.save(); g.clip(ball); g.lineCap = 'round';
    for (let i = 0; i < 74; i++){ const y = (q() * 2 - 1) * R * .92, x = Math.sqrt(Math.max(0, R * R - y * y)), a = -x + q() * x * 1.7, l = (6 + q() * 22) * u, v = q() < .55; g.strokeStyle = v ? rgba(lt, .16 + q() * .3) : rgba(dk, .08 + q() * .16); g.lineWidth = (.8 + q() * 2.4) * u; g.beginPath(); g.moveTo(a, y); g.quadraticCurveTo(a + l * .5, y + (2 + 3 * y / R) * u, a + l, y + q() * 2 * u); g.stroke(); }
    for (let i = 0; i < 30; i++){ const x = (q() * 2 - 1) * R, y = (q() * 2 - 1) * R, s = (.9 + q() * 1.8) * u; g.fillStyle = rgba(lt, .7); g.beginPath(); g.ellipse(x + s * .5, y + s * .6, s * 1.3, s, 0, 0, TAU); g.fill(); g.fillStyle = rgba(dk, .38); g.beginPath(); g.ellipse(x, y, s * 1.2, s * .8, 0, 0, TAU); g.fill(); }
    this.extras(g, R, n, q); g.restore();
    for (let i = 0; i <= 13; i++){ const a = i / 13 * Math.PI, r = R * (.13 + q() * .08), x = Math.cos(a) * R * .98, y = R * .44 + Math.sin(a) * R * .34; foot.moveTo(x + r * 1.25, y); foot.ellipse(x, y, r * 1.25, r, (q() - .5) * .7, 0, TAU); }
    L.clay(g, foot, mixRgb(col, WHITE, .1), R * .3, R, u, { r: 4.5, drop: .34 }); g.save(); g.clip(foot); for (let i = 0; i < 40; i++){ const x = (q() * 2 - 1) * R * 1.1, y = R * (.3 + q() * .66); g.fillStyle = q() < .6 ? rgba(lt, .55) : rgba(dk, .22); g.beginPath(); g.ellipse(x, y, (1 + q() * 3) * u, (.7 + q()) * u, q() * 3, 0, TAU); g.fill(); } g.restore();
    const m = g.createRadialGradient(-R * .4, -R * .5, 0, -R * .4, -R * .5, R * .56); m.addColorStop(0, 'rgba(255,255,255,.62)'); m.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = m; g.fillRect(-R, -R, R * 1.4, R * 1.2);
  },
  // what is in it: chips, a ripple of sauce, vanilla seeds, bubble gum
  extras(g, R, n, q){
    const u = R / 46, at = () => { const a = q() * TAU, d = Math.sqrt(q()) * .86 * R; return [Math.cos(a) * d, Math.sin(a) * d]; }, chips = (k, cols, s) => { for (let i = 0; i < k; i++){ const [x, y] = at(), c = cols[i % cols.length], a = q() * TAU, z = s * (.6 + q() * .8) * u, p = Brush.poly([0, 1, 2, 3].map(j => { const b = a + j * 1.57 + (q() - .5) * .7, r = z * (.7 + q() * .5); return [x + Math.cos(b) * r, y + Math.sin(b) * r * .74]; })); g.save(); g.translate(u * .7, u); g.fillStyle = 'rgba(80,20,60,.3)'; g.fill(p); g.restore(); g.fillStyle = rgba(c); g.fill(p); g.strokeStyle = rgba(mixRgb(c, WHITE, .5), .7); g.lineWidth = u * .8; g.beginPath(); g.moveTo(x - z * .5, y - z * .4); g.lineTo(x + z * .2, y - z * .56); g.stroke(); } };
    const ripple = (c, k) => { for (let i = 0; i < k; i++){ const y = R * (-.66 + i * 1.24 / k + q() * .1), d = q() < .5 ? 1 : -1, p = new Path2D(); p.moveTo(-R * 1.1, y - d * R * .2); p.bezierCurveTo(-R * .4, y - d * R * .5, R * .2, y + d * R * .46, R * 1.1, y + d * R * .06); g.lineCap = 'round'; for (const [w, cl, a] of [[8.4, mixRgb(c, BLACK, .2), .55], [6, c, 1], [1.7, mixRgb(c, WHITE, .66), .75]]){ g.strokeStyle = rgba(cl, a); g.lineWidth = w * u; g.stroke(p); } } };
    if (n === 0) chips(15, [[226, 44, 84], [246, 92, 120]], 5); if (n === 1) chips(17, [[74, 38, 28], [96, 52, 36]], 6); if (n === 2) chips(12, [[196, 134, 88], [84, 44, 30]], 6); if (n === 3) ripple([92, 62, 190], 3); if (n === 4) ripple([168, 86, 30], 3); if (n === 6) ripple([255, 244, 240], 3);
    if (n === 5) for (let i = 0; i < 46; i++){ const [x, y] = at(); g.fillStyle = 'rgba(92,58,34,.75)'; g.fillRect(x, y, 1.4 * u, 1.4 * u); }
    if (n === 7) for (let i = 0; i < 16; i++){ const [x, y] = at(); g.strokeStyle = i % 3 ? 'rgba(240,160,20,.8)' : 'rgba(120,190,80,.85)'; g.lineWidth = 1.7 * u; g.beginPath(); g.arc(x, y, 4 * u, q() * TAU, q() * TAU + 1.4); g.stroke(); }
    if (n === 8) for (let i = 0; i < 13; i++){ const [x, y] = at(); SKINS.candy.ball(g, x, y, (2.6 + q() * 2.4) * u, [[255, 120, 170], [255, 214, 90], [150, 230, 180]][i % 3]); }
  },
  // rolled wafer, chocolate wound round it: from 0, 0 upwards
  wafer(g, l, wd){ const p = Brush.round(-wd / 2, -l, wd, l, wd * .3), L = LIVE.candy; L.clay(g, p, [236, 178, 108], -l, 0, wd / 13, { r: 3, drop: .3 }); g.save(); g.clip(p); g.strokeStyle = 'rgba(116,60,34,.85)'; g.lineWidth = wd * .22; for (let y = -l - wd; y < wd; y += wd * .62){ g.beginPath(); g.moveTo(-wd, y + wd * .5); g.lineTo(wd, y - wd * .5); g.stroke(); } g.fillStyle = Brush.grad(g, -wd / 2, 0, wd / 2, 0, [0, 'rgba(255,255,255,.4)'], [.4, 'rgba(255,255,255,0)'], [1, 'rgba(90,30,30,.4)']); g.fillRect(-wd, -l, wd * 2, l); g.restore(); g.fillStyle = '#7a4326'; g.beginPath(); g.ellipse(0, -l + wd * .12, wd * .4, wd * .15, 0, 0, TAU); g.fill(); g.strokeStyle = '#f6d49c'; g.lineWidth = wd * .11; g.stroke(); },
  // the cone, its mouth round 0, 0: a waffle in a paper sleeve, stuck into a dollop of cream
  cone(g, R, h, col){
    const L = LIVE.candy, u = R / 46, X = R * 1.12, Y = R * .26, p = new Path2D(); p.ellipse(0, 0, X, Y, 0, 0, Math.PI); p.lineTo(-R * .15, h * .95); p.quadraticCurveTo(0, h * 1.05, R * .15, h * .95); p.closePath(); L.clay(g, p, [238, 178, 106], 0, h, u, { r: 7, drop: .4 }); g.save(); g.clip(p);
    for (const [c, wd, o] of [['rgba(150,84,34,.62)', 2.6, 0], ['rgba(255,232,180,.85)', 1.3, -2]]) for (const d of [-1, 1]){ g.strokeStyle = c; g.lineWidth = wd * u; g.beginPath(); for (let i = -7; i < 8; i++){ const x = i * R * .34; g.moveTo(x + o * u, -Y); g.lineTo(x + d * h * .62 + o * u, h); } g.stroke(); }
    // paper, the colour of whoever stands on it
    const f = v => lerp(X, R * .15, v), s = new Path2D(), v0 = .36, x0 = f(v0) + 2.5 * u, y0 = h * v0; s.moveTo(-x0 - 4 * u, y0 - 3 * u); for (let i = 0; i <= 12; i++){ const a = i / 12, x = lerp(-x0, x0, a); s.lineTo(x, y0 + Math.sin(a * Math.PI) * Y * .8 + (i % 2 ? 5 : 0) * u); } s.lineTo(x0 + 4 * u, y0); s.lineTo(R * .3, h * 1.1); s.lineTo(-R * .3, h * 1.1); s.closePath(); g.save(); g.shadowColor = 'rgba(110,50,20,.5)'; g.shadowBlur = 5 * u * g.k; g.shadowOffsetY = -1; g.fillStyle = rgba(mixRgb(col, WHITE, .06)); g.fill(s); g.restore(); g.save(); g.clip(s); g.strokeStyle = rgba(mixRgb(col, WHITE, .72)); g.lineWidth = 6 * u; for (let i = -8; i < 9; i++){ g.beginPath(); g.moveTo(i * R * .4 - h * .2, 0); g.lineTo(i * R * .4 + h * .3, h * 1.1); g.stroke(); } g.restore();
    g.fillStyle = Brush.grad(g, -X, 0, X, 0, [0, 'rgba(255,246,220,.5)'], [.3, 'rgba(255,246,220,0)'], [.55, 'rgba(120,40,50,0)'], [1, 'rgba(110,34,60,.5)']); g.fillRect(-X - 4, -Y, X * 2 + 8, h * 1.2); g.fillStyle = Brush.grad(g, 0, 0, 0, Y * 2.4, [0, 'rgba(120,56,30,.55)'], [1, 'rgba(120,56,30,0)']); g.fillRect(-X, 0, X * 2, Y * 2.4); g.restore();
    // the rolled lip in front
    const lip = new Path2D(); lip.ellipse(0, 0, X, Y, 0, 0, Math.PI); g.lineCap = 'round'; for (const [c, wd, o] of [['rgba(120,60,30,.45)', 10.5, 2], ['#d9964e', 9, 0], ['#f3c485', 6.4, -.6], ['rgba(255,244,214,.95)', 2, -2.2]]){ g.save(); g.translate(0, o * u); g.strokeStyle = c; g.lineWidth = wd * u; g.stroke(lip); g.restore(); }
    L.whip(g, 0, h * 1.03, R * 1.5, R * .58);
  },
  // ── The towers ──
  set(w){
    const { H } = w; w.s = Math.min(w.s, H * .07); w.R = Math.min(w.gap * (w.small ? .4 : .34), H * .064); w.ch = H * .14; w.rim = (w.small ? H * .84 : H * .945) - w.ch; w.rise = w.rim - w.R * 1.2 - w.top - w.s * 2.36; if (!w.small) w.nameY = w.rim + w.ch * .56;
    // every flavour once before the first one comes again
    for (const r of w.riders) r.mix = this.FLAVOURS.map((_, i) => [Race.luck(i, 23 + r.lane * 5), i]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
  },
  foot(r, w){
    const y = w.rim - w.R * 1.2 - r.lv * w.rise, h = w.rim - y; r.bx = lerp(r.hx, w.W / 2, r === w.hero ? sstep(0, 1, w.end) : 0);
    if (!r.out) r.sw = (Math.sin(w.T * 1.15 + r.p) * .6 + Math.sin(w.T * 2.4 + r.p * 2) * .2 - r.lean * .4) * w.R * 1.2 * Math.min(1.5, h / (w.H * .5)) ** 1.5; r.sx = r.bx + r.sw; return y;
  },
  pic(w, n){ const { R } = w, W = R * 2.6; return Race.pic('scoop' + n, W, W, g => { g.translate(W / 2, W / 2); this.scoop(g, R, n); }); },
  // scoop i of somebody's tower, counted from the top: x, y, its angle
  spot(r, w, i, sw = r.sw){ const h0 = Math.max(1, w.rim - r.y), y = r.y + w.R * .84 + i * w.R * 1.1, q = Math.max(0, (w.rim - y) / h0); return [r.bx + sw * q ** 1.7, y, sw / h0 * 1.7 * q ** .7]; },
  many: (r, w) => Math.ceil((w.rim - r.y) / (w.R * 1.1)),
  // everything behind the front of the cone: its mouth, and what is in it
  tower(c, r, w, draw){
    const { R, rim, ch } = w, X = R * 1.12, Y = R * .26, x = r.bx; c.fillStyle = 'rgba(130,50,100,.28)'; c.beginPath(); c.ellipse(x + R * .3, rim + ch * 1.06, R * 1.3, R * .22, 0, 0, TAU); c.fill(); c.fillStyle = '#9a5a2c'; c.beginPath(); c.ellipse(x, rim, X, Y, 0, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.rect(x - w.W, -w.H * 2, w.W * 2, w.H * 2 + rim); c.ellipse(x, rim, X, Y, 0, 0, Math.PI); c.clip(); draw(); c.restore(); const W = R * 3, H = ch * 1.3 + R; c.drawImage(Race.pic('cone' + r.lane, W, H, g => { g.translate(W / 2, R * .5); this.cone(g, R, ch, r.col); }), x - W / 2, rim - R * .5, W, H);
  },
  put(c, w, n, x, y, a, sx = 1, sy = 1){ const W = w.R * 2.6; c.save(); c.translate(x, y); c.scale(sx, sy); c.rotate(a); c.drawImage(this.pic(w, n), -W / 2, -W / 2, W, W); c.restore(); },
  back(c, w){
    Race.dusk(c, w.cols[0], .1, [], .62); const on = w.hero ? sstep(.2, 1, w.end) : 0; if (on < .02) return; const x = w.W / 2, y = w.hero.y - w.s, R = w.H * 1.3; c.globalAlpha = on; c.fillStyle = Brush.ball(c, x, y, R, [0, 'rgba(255,255,255,.75)'], [.5, 'rgba(255,255,255,.3)'], [1, 'rgba(255,255,255,0)']); c.beginPath(); for (let i = 0; i < 14; i++){ const a = i / 14 * TAU + w.T * .16; c.moveTo(x, y); c.arc(x, y, R, a, a + TAU / 28); c.lineTo(x, y); } c.fill();
  },
  act(c, r, w){
    c.translate(0, (1 - r.in) * w.H * .7); const home = r === w.hero && w.crossed, u = home ? w.calm ? 1 : clamp01((w.t - w.crossed) * 2.6) : 0;
    this.tower(c, r, w, () => { for (let i = this.many(r, w); i >= 0; i--){ if (!i && home) this.treats(c, r, w, u); this.put(c, w, r.mix[i % 9], ...this.spot(r, w, i)); } }); const a = Race.person(c, r, r.sx, r.y + w.R * .1, w.s); if (home) Race.crowned(c, a);
  },
  // the best one gets wafers and sparklers
  treats(c, r, w, u){
    const { R } = w, z = 1 - (1 - u) ** 3 * (1 - u * 1.7), l = R * 2, wd = R * .4; for (const d of [-1, 1]){ c.save(); c.translate(r.sx + d * R * .5, r.y + R * .7); c.rotate(d * .72); c.save(); c.strokeStyle = '#8f8aa0'; c.lineWidth = R * .05; c.beginPath(); c.moveTo(d * R * .3, 0); c.lineTo(d * R * .3, -R * 2.5 * z); c.stroke(); c.restore(); c.drawImage(Race.pic('wafer', wd * 2, l + wd, g => { g.translate(wd, l + wd * .5); this.wafer(g, l, wd); }), -wd, -(l + wd * .5) * z, wd * 2, l + wd);
      c.translate(d * R * .3, -R * 2.5 * z); if (z > .8){ const T = w.calm ? 3 : Math.floor(w.T * 24); stamp(c, [255, 246, 190], 0, 0, R * 1.1, .9); c.globalAlpha = 1; c.lineCap = 'round'; for (let i = 0; i < 22; i++){ const a = Race.luck(i, T % 97) * TAU, q = R * (.3 + Race.luck(i, T % 89 + 7) * .75); c.strokeStyle = i % 3 ? '#ffa41c' : '#ff5f7e'; c.lineWidth = R * .05; c.beginPath(); c.moveTo(Math.cos(a) * q * .3, Math.sin(a) * q * .3); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); c.stroke(); } c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, R * .11, 0, TAU); c.fill(); } c.restore(); }
  },
  // too much of a good thing: off they go to the left and right, from the top
  gone(c, r, w, u){
    const { R, s, rim, ch, k } = w, sink = Math.max(0, u - 1.9) ** 2 * w.H * 1.3; if (sink > w.H * .4) return; c.translate(0, sink); const n = this.many(r, w), sw = r.sw + Math.sin(u * 19) * R * .5 * Math.max(0, 1 - u * 2), floor = rim + ch * .98, at = u - .2, y = Math.min(rim + s * .84, r.y + (at > 0 ? 760 * k * at * at : 0)), fell = y >= rim + s * .8, off = [];
    this.tower(c, r, w, () => { for (let i = n; i >= 0; i--) if (at - i * .085 <= 0) this.put(c, w, r.mix[i % 9], ...this.spot(r, w, i, sw)); else if (this.spot(r, w, i)[1] < rim + R * .3) off.push(i); Race.person(c, r, lerp(r.bx + sw, r.bx, clamp01(at * 2)), y + R * .1 - (fell ? Math.abs(Math.sin(u * 7)) * s * .1 : 0), s, { sag: 0, joy: .9, hop: 0 }); });
    for (const i of off){ const t = at - i * .085, [x0, y0] = this.spot(r, w, i, sw), d = i % 2 ? 1 : -1, vx = d * (110 + Race.luck(i, r.lane + 3) * 150) * k, vy = -150 * k, g = 1250 * k, H = floor - R * .3 - y0, tl = (-vy + Math.sqrt(vy * vy + 2 * g * Math.max(0, H))) / g, f = clamp01((t - tl) * 8), q = Math.min(t, tl); c.globalAlpha = clamp01((2 - u) * 3); this.put(c, w, r.mix[i % 9], x0 + vx * q, y0 + vy * q + g * q * q / 2 + f * R * .22, d * q * 2.2, 1 + f * .42, 1 - f * .6); c.globalAlpha = 1; }
  },
  plateAt(r, w){ return [r.bx, w.nameY]; },
  step(w){ if (w.calm) return; for (const r of w.riders) if (!r.out && r.in > .9 && Math.random() < w.f * 60 * Math.max(0, r.vx * 5 + (w.crossed && r === w.hero ? .5 : 0) - .1)) w.bits.push(this.sugar(r.sx + (Math.random() - .5) * w.R * 2, r.y + w.R * .4, (Math.random() - .5) * 60, -40, w)); },
  SWEETS: [[255, 82, 110], [255, 190, 50], [72, 190, 146], [104, 126, 255], [255, 255, 255], [176, 110, 240]],
  sugar(x, z, vx, vy, w){ return { x, z, vx, vy, up: 0, g: 620, r: (2.4 + Math.random() * 1.6) * w.k, life: 0, max: 1.2 + Math.random() * 1.2, col: this.SWEETS[Math.floor(Math.random() * 6)], seed: 0, a: Math.random() * 6, va: (Math.random() - .5) * 16, kind: 1 }; },
  won(w){
    const L = Living.w, h = w.hero; if (w.calm) return; if (L && L.boost !== undefined && !L.calm) L.boost = 1;
    for (let i = 0; i < 150; i++){ const a = -Math.PI / 2 + (Math.random() - .5) * 2.4, v = 300 + Math.random() * 760; w.bits.push(Object.assign(this.sugar(h.sx, h.y - w.s, Math.cos(a) * v, Math.sin(a) * v, w), { drag: .7, under: i % 3 > 0, max: 1.6 + Math.random() * 1.6 })); }
    for (let i = 0; i < 26; i++){ const a = -Math.PI / 2 + (Math.random() - .5) * 2, v = 420 + Math.random() * 560; w.bits.push(Object.assign(this.sugar(h.sx, h.y - w.s, Math.cos(a) * v, Math.sin(a) * v, w), { drag: .5, r: (9 + Math.random() * 8) * w.k, kind: 2, n: i % 4, max: 2.4, under: i % 2 > 0, va: (Math.random() - .5) * 7 })); }
  },
  bit(c, b, w){
    const y = b.z - b.up, v = b.life / b.max; if (b.kind === 2){ c.globalAlpha = Math.min(1, (1 - v) * 4); c.translate(b.x, y); c.rotate(b.a); c.drawImage(Race.pic('sweet' + b.n, 44, 44, g => { g.translate(22, 22); if (b.n === 3) SKINS.candy.drop(g, 0, 15, 17, this.SWEETS[3]); else { SKINS.candy.mint(g, 19, this.SWEETS[b.n], [255, 252, 246]); SKINS.candy.gloss(g, 0, 0, 18); } }), -b.r, -b.r, b.r * 2, b.r * 2); return; }
    if (b.kind === 1){ c.globalAlpha = Math.min(1, (1 - v) * 3); c.translate(b.x, y); c.rotate(b.a); c.lineCap = 'round'; c.strokeStyle = rgba(b.col); c.lineWidth = b.r; c.beginPath(); c.moveTo(-b.r * 1.3, 0); c.lineTo(b.r * 1.3, 0); c.stroke(); return; } stamp(c, b.col, b.x, y, b.r * (1.4 + b.life * 2), .8 * (1 - v));
  },
  // ── Along the iced road ──
  ground(g, L, D, w){
    const q = sceneRand(44), U = w.U / 100, ice = mixRgb([255, 178, 202], w.cols[0], .1), bis = [226, 170, 110]; g.fillStyle = rgba(ice); g.fillRect(0, 0, L, D);
    // the icing was spread with a knife
    for (let i = 0; i < 150; i++){ const x = q() * L, y = q() * D, s = (60 + q() * 160) * U, lt = q() < .55, a = .16 + q() * .22, wd = (4 + q() * 12) * U; Race.round(g, L, x, s * 1.4, g => { g.strokeStyle = lt ? `rgba(255,240,246,${a})` : `rgba(236,120,164,${a * .7})`; g.lineWidth = wd; g.beginPath(); g.moveTo(-s, y + 3); g.quadraticCurveTo(0, y - 7 * U, s, y + 2); g.stroke(); }); }
    // where it has come away there is biscuit
    for (let i = 0; i < 9; i++){ const x = (i + q() * .8) / 9 * L, y = D * (.2 + q() * .75), s = (24 + q() * 36) * U, pts = Array.from({ length: 11 }, (_, j) => { const a = j / 11 * TAU, r = s * (.7 + q() * .5); return [Math.cos(a) * r, y + Math.sin(a) * r * .34]; }); Race.round(g, L, x, s * 1.5, g => { const p = Brush.loop(pts); g.save(); g.translate(0, -2 * U); g.fillStyle = 'rgba(214,96,144,.7)'; g.fill(p); g.restore(); g.fillStyle = rgba(bis); g.fill(p); g.save(); g.clip(p); g.fillStyle = 'rgba(160,96,50,.55)'; for (let k = 0; k < 14; k++){ g.beginPath(); g.ellipse((k * 37 % 20 - 10) / 10 * s, y + (k * 53 % 20 - 10) / 10 * s * .3, 2.4 * U, 1.2 * U, 0, 0, TAU); g.fill(); } g.restore(); }); }
    // swirls, piped by somebody with a steady hand
    for (let i = 0, n = Math.round(L / (150 * U)); i < n; i++){ const x = (i + .5) / n * L, y = D * [.34, .74][i % 2], d = i % 4 < 2 ? 1 : -1; for (const [c, wd, o] of [['rgba(206,90,140,.4)', 9, 2.6], ['#fffdf8', 7.4, 0], ['rgba(255,214,228,.9)', 2, 1.4]]){ g.strokeStyle = c; g.lineWidth = wd * U; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 46 * U, y + (6 * d + o) * U); g.bezierCurveTo(x - 20 * U, y + (-15 * d + o) * U, x + 24 * U, y + (-13 * d + o) * U, x + 22 * U, y + (2 * d + o) * U); g.bezierCurveTo(x + 20 * U, y + (12 * d + o) * U, x - 2 * U, y + (9 * d + o) * U, x + 5 * U, y + o * U); g.stroke(); } }
    const S = [[255, 82, 110], [255, 196, 60], [90, 200, 160], [110, 130, 255], [255, 255, 255], [176, 110, 240]]; for (let i = 0; i < 430; i++){ const x = q() * L, y = D * (.08 + q() * .92), a = q() * Math.PI, l = (4 + q() * 4) * U * (.7 + y / D * .6), dx = Math.cos(a) * l, dy = Math.sin(a) * l * .5; g.strokeStyle = 'rgba(190,70,120,.35)'; g.lineWidth = 3.8 * U; g.beginPath(); g.moveTo(x - dx + 1, y - dy + 2); g.lineTo(x + dx + 1, y + dy + 2); g.stroke(); g.strokeStyle = rgba(S[i % 6]); g.lineWidth = 3.4 * U; g.beginPath(); g.moveTo(x - dx, y - dy); g.lineTo(x + dx, y + dy); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = U; g.beginPath(); g.moveTo(x - dx * .6, y - dy * .6 - U); g.lineTo(x + dx * .5, y + dy * .5 - U); g.stroke(); }
  },
  light(g, w){ const { W, H, y0 } = w; g.fillStyle = Brush.grad(g, 0, y0, 0, H, [0, 'rgba(255,240,246,.7)'], [.15, 'rgba(255,240,246,.2)'], [.5, 'rgba(255,255,255,0)'], [1, 'rgba(214,80,140,.26)']); g.fillRect(0, y0, W, H - y0); g.save(); g.globalCompositeOperation = 'lighter'; g.translate(W * .5, y0 + (H - y0) * .36); g.scale(1, .22); const q = g.createRadialGradient(0, 0, 0, 0, 0, W * .5); q.addColorStop(0, 'rgba(255,230,236,.28)'); q.addColorStop(1, 'rgba(255,230,236,0)'); g.fillStyle = q; g.fillRect(-W, -W, W * 2, W * 2); g.restore(); },
  // a sour belt, sugar and all
  flag(g, r, w, W, H){ const col = r.col, q = sceneRand(r.seed), p = new Path2D(); p.moveTo(W + 2, 1.5); p.lineTo(-4, 1.5); for (let i = 0; i <= 6; i++) p.lineTo(i % 2 ? -6 : -1, 1.5 + (H - 3) * i / 6); p.lineTo(W + 2, H - 1.5); p.closePath(); Brush.drop(g, p, rgba(col), 'rgba(160,50,110,.4)', 4, 0, 2); g.save(); g.clip(p); g.fillStyle = rgba(mixRgb(col, WHITE, .62)); g.fillRect(-8, 1.5, W + 12, 2.4); g.fillRect(-8, H - 3.9, W + 12, 2.4); g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < W * .5; i++) g.fillRect(-6 + q() * (W + 8), q() < .5 ? q() * 5 : H - q() * 5, 1.2, 1.2); g.fillStyle = Brush.grad(g, 0, 0, 0, H, [0, 'rgba(255,255,255,.25)'], [.35, 'rgba(255,255,255,0)'], [1, 'rgba(120,10,80,.14)']); g.fillRect(-8, 0, W + 12, H); g.restore(); return { bg: rgbToHex(...col.map(Math.round)) }; },
  rope(){},
  ride(c, r, w){ const go = r.go; if (go > .05) c.rotate(.05 * go); Race.person(c, r, 0, 0, 45, { hop: Math.abs(Math.sin(r.t * 4.4 + r.p)) * .62 * go }); },
  trail(w, r, dt){ if (Math.random() < dt * 15 * r.go) Race.bit(r, { x: r.sx - 12 * r.s, up: 2, vx: -30 - Math.random() * 60, vy: -70 - Math.random() * 90, g: 340, r: (2.6 + Math.random() * 1.8) * r.s, max: .6 + Math.random() * .5, col: this.SWEETS[Math.floor(Math.random() * 6)], kind: 1, va: (Math.random() - .5) * 20 }); },
  // gumdrops across the road: this far
  line(c, w, X){ const { y0, y1 } = w, n = 7; for (let i = 0; i < n; i++){ const y = lerp(y0 + 7, y1 - 3, (i + .5) / n), s = Race.at(y) * w.k; c.save(); c.translate(Race.sx(X, y), y); c.scale(s, s); c.drawImage(Race.pic('gum' + i % 4, 34, 34, g => { g.fillStyle = 'rgba(150,60,110,.35)'; g.beginPath(); g.ellipse(18, 29, 13, 3.6, 0, 0, TAU); g.fill(); SKINS.candy.drop(g, 17, 29, 12, this.SWEETS[i % 4]); }), -17, -29, 34, 34); c.restore(); } },
  // a sundae for whoever gets there
  post(g, w){
    const L = LIVE.candy; g.save(); g.scale(.68, .68); g.fillStyle = 'rgba(150,60,110,.3)'; g.beginPath(); g.ellipse(6, 0, 96, 11, 0, 0, TAU); g.fill(); for (const [x, y, a, l] of [[62, -128, .3, 84], [80, -120, .5, 78]]){ g.save(); g.translate(x, y); g.rotate(a); this.wafer(g, l, 15); g.restore(); }
    for (const [x, y, n] of [[-46, -132, 1], [46, -130, 0], [0, -170, 5]]){ g.save(); g.translate(x, y); this.scoop(g, 46, n); g.restore(); }
    // sauce, cream and a cherry
    const s = new Path2D(); s.moveTo(-38, -178); s.bezierCurveTo(-40, -212, -18, -222, 0, -222); s.bezierCurveTo(20, -222, 42, -210, 39, -178); for (const [x, y] of [[31, -160], [22, -182], [13, -146], [4, -180], [-7, -156], [-16, -182], [-26, -164], [-38, -178]]) s.quadraticCurveTo(x + 5, y + 2, x, y); s.closePath(); L.clay(g, s, [128, 66, 42], -222, -146, 1, { r: 4, drop: .3 }); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.arc(-2, -186, 28, 3.7, 4.5); g.stroke(); L.whip(g, 0, -220, 40, 20); SKINS.candy.cherry(g, 1, -244, 11);
    // the glass
    const b = new Path2D(); b.moveTo(-96, -124); b.bezierCurveTo(-90, -78, -50, -48, -11, -42); b.lineTo(-8, -18); b.quadraticCurveTo(-14, -8, -50, -3); b.quadraticCurveTo(0, 6, 50, -3); b.quadraticCurveTo(14, -8, 8, -18); b.lineTo(11, -42); b.bezierCurveTo(50, -48, 90, -78, 96, -124); b.quadraticCurveTo(0, -100, -96, -124); b.closePath(); g.save(); g.clip(b); g.fillStyle = Brush.grad(g, 0, -124, 0, -44, [0, mixRgb([255, 150, 184], WHITE, .4)], [.34, [255, 246, 236]], [.36, [240, 92, 132]], [.6, [250, 130, 160]], [.62, [150, 84, 56]], [1, [112, 58, 40]]); g.globalAlpha = .9; g.fillRect(-100, -126, 200, 84); g.globalAlpha = 1; g.fillStyle = Brush.grad(g, -96, 0, 96, 0, [0, 'rgba(255,255,255,.75)'], [.16, 'rgba(255,255,255,.1)'], [.7, 'rgba(255,255,255,0)'], [.9, 'rgba(255,255,255,.5)'], [1, 'rgba(120,40,90,.35)']); g.fillRect(-100, -126, 200, 130); g.fillStyle = 'rgba(240,250,255,.55)'; g.fillRect(-60, -42, 120, 50); g.restore();
    g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 3; g.stroke(b); g.strokeStyle = 'rgba(170,90,140,.4)'; g.lineWidth = 1; g.stroke(b); g.lineWidth = 7; g.strokeStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.moveTo(-80, -108); g.quadraticCurveTo(-70, -80, -46, -64); g.stroke(); g.restore();
  },
  post0(g){ this.lolly(g, 0, 2, 92, 25, [232, 60, 90], [255, 250, 244]); g.fillStyle = Brush.grad(g, -20, 0, 20, 0, [0, '#ffffff'], [1, '#f0c4d6']); g.beginPath(); g.ellipse(0, 0, 22, 8, 0, 0, TAU); g.fill(); },
  // a slice of cake: icing running down over sponge and jam
  slice(g, w){
    const { W, H, y0, y1 } = w, q = sceneRand(25), k = w.U / 50, ice = [255, 178, 202]; Race.cut(g, w, x => y0 + Math.sin(x * .02) * 1.6, () => y1 + 1.5 * k);
    g.globalCompositeOperation = 'destination-over'; const yb = Math.min(H, y1 + 16 * k); g.fillStyle = '#f4cf88'; g.fillRect(0, y1, W, yb - y1); g.fillStyle = '#ffe3a8'; for (let i = 0; i < W / 4; i++){ g.beginPath(); g.ellipse(q() * W, y1 + q() * (yb - y1), 1.6 * k * q() + .6, .9 * k, 0, 0, TAU); g.fill(); } g.globalCompositeOperation = 'source-over'; for (let i = 0; i < W / 5; i++){ g.fillStyle = 'rgba(190,120,50,.35)'; g.beginPath(); g.ellipse(q() * W, y1 + q() * (yb - y1), 1.2 * k, .7 * k, 0, 0, TAU); g.fill(); }
    g.fillStyle = '#d63a5e'; g.fillRect(0, y1 + 9 * k, W, 1.9 * k); g.fillStyle = '#fffaf2'; g.fillRect(0, y1 + 10.9 * k, W, 1.4 * k); g.fillStyle = 'rgba(150,80,30,.35)'; g.fillRect(0, yb - 1.4 * k, W, 1.4 * k);
    const p = new Path2D(); p.moveTo(-4, y1 - 2 * k); p.lineTo(W + 4, y1 - 2 * k); for (let x = W + 4; x > -12;){ const d = (7 + q() * 8) * k, l = (3 + q() * 8) * k; p.lineTo(x, y1 + 2 * k); p.bezierCurveTo(x, y1 + l + 3 * k, x - d, y1 + l + 3 * k, x - d, y1 + 2 * k); p.quadraticCurveTo(x - d - 1.6 * k, y1 + k, x - d - 3 * k, y1 + 2 * k); x -= d + 3 * k; } p.closePath(); Brush.drop(g, p, rgba(ice), 'rgba(170,70,40,.5)', 2 * k, 0, k); Brush.inside(g, p, 'rgba(255,255,255,.8)', 2 * k, 0, 1.4 * k); Brush.inside(g, p, 'rgba(220,80,140,.5)', 2 * k, 0, -1.2 * k);
    for (let x = 6 * k; x < W; x += 15 * k){ SKINS.candy.ball(g, x, y0 - 1.5 * k, 5 * k, [255, 246, 246], .7); }
  }
};
// Candy: the roundabout plays a waltz, and the music box answers
Band.TUNES.candy = {
  bpm: 164, bar: [3, 4], seed: 31, room: [1.3, 2.4, .012], echo: [1.5, .2, 3600], air: 1.5, chime: 'box', chimeAt: 79, gain: 0.873,
  form: 'I A A2 B B2 A2 B2', loop: 1, board: 'A2 B B2', party: 'A2', lead: 'ca', enter: ['tu bx', 'dr.x dr.t', 'rd', 'gl', 'pz dr'],
  band: {
    ca: ['calliope', .759, .06, .16, .06], bx: ['box', .368, .34, .24, .12], gl: ['glock', .534, -.36, .24], rd: ['reeds', .357, -.24, .12, 0, { at: [57, 73] }], tu: ['tuba', .881, 0, .08, 0, { lo: 31 }], pz: ['pizz', .135, .26, .18, 0, { at: [60, 76] }], cl: ['clarinet', 1.12, -.12, .2], st: ['strings', .189, 0, .3, 0, { at: [58, 77] }], pc: ['whistle', .807, .2, .2, .08], tr: ['tremolo', .296, 0, .3, 0, { at: [60, 79] }],
  },
  kit: { k: ['kickSoft', .553], x: ['tock', .887, .2, .12], t: ['triangle', .174, .36, .24], z: ['crash', .203, .1, .2, 1.2], s: ['snare', .812, -.1, .12, 1.2], r: ['tamb', .262, -.36, .1], q: ['cast', .518, .3, .12], b: ['ding', .0971, .3, .2, 1.3], h: ['hatSoft', .2, .3, .08], m: ['wood', .338, .2, .14], n: ['woodLo', .319, -.2, .14], y: ['swell', .435, 0, .1], i: ['tamb', .114, .3, .1] },
  grooves: {
    ride: { k: 'x...........', x: '....x...x...', r: '....g...g...', t: 'x...........|............|............|............' },
    fair: { k: 'x...........', s: '....g...g...|....g...g.gg', r: '....x...x...', x: '....x...x...', t: 'x...........|............|........x...|............' },
    lite: { x: 'x...g...g...', t: 'x...........|............|............|............', q: '............|............|............|....x.x.x...' },
    fill: { k: 'x...x...x...', s: 'x.x.x.x.xxxx', r: 'x...x...x...', m: '....x.x.....', n: '........x.x.' },
    tada: { k: 'x...x...x...', s: 'x.x.x.x.x...', z: '........X...', b: '........x...', t: 'x...x...x...' },
    dash: { k: 'x.....x.....', s: '..x.x...x.x.', r: 'x.x.x.x.x.x.', x: 'x...x...x...' },
    count: { k: 'x...........|x...........|x...........|x...........|x...x...x...|X...........', x: 'X...x...x...|X...x...x...|X...x...x...|X...x...x...|X.x.x.x.x.x.|............', s: '............|............|....g...g...|..g.g.g.g.g.|xxxxxxxxxxXX|............', z: '............|............|............|............|............|X...........', b: '............|............|............|............|............|X...........' },
  },
  parts: {
    I: { ch: 'C | % | G7 | %', tu: '=1---5---5---|5---1---1---', bx: 'g5.2 c6 e g c7 g6 | e6.2 g c7 e g6 c7 | g5.2 b d6 f b f | d6.2 f b d7 g6.4', dr: 'ride' },
    A: { ch: 'C | % | G7 | % | G7 | % | C | % | C | C7 | F | % | F#o | C/G | D7 | G7', ca: 'e5.4 g c6 | b5.4\' c6\' b5\' | a5.4 f d | f5.12 | d5.4 f b | a5.4\' b\' a\' | g5.4 e c | e5.12 | e5.4 g c6 | e6.4 d c | a5.4 c6 f | f6.8 e.4 | eb6.4 c a5 | g5.4 c6 e | d6.4 a5 f# | g5.8 -.4', tu: '=1---........|5---........', rd: '#....x-..x-..', dr: 'fair', crash: 1 },
    A2: { of: 'A', ch: 'C | % | G7 | % | G7 | % | C | % | C | C7 | F | % | Dm7 | G7 | C | %', ca: 'e5.4 g c6 | b5.4\' c6\' b5\' | a5.4 f d | f5.12 | d5.4 f b | a5.4\' b\' a\' | g5.4 e c | e5.12 | e5.4 g c6 | e6.4 d c | a5.4 c6 f | f6.8 e.4 | f6.4 d a5 | b5.4 d6 g5 | c6.8 g5.4 | c6.4\' -.8', bx: '-.12 | g6.2 a g e c.4 | -.12 | d6.2 e f g b.4 | -.12 | d6.2 b5 d6 f b5.4 | -.12 | g6.2 e c e g.4 | -.12 | bb6.2 g e c e.4 | -.12 | a6.2 f c a5 c6.4 | -.12 | -.12 | e6.2 g c7 g6 e c | c7.4\' -.8', gl: 'c7.4 -.8 | -.12 | f6.4 -.8 | -.12 | b6.4 -.8 | -.12 | c7.4 -.8 | -.12 | c7.4 -.8 | -.12 | f7.4 -.8 | -.12 | d7.4 -.8 | b6.4 -.8 | c7.4 -.8 | g6.4\' -.8', st: '%', dr: 'fair', fill: 'fill' },
    B: { ch: 'F | % | C7 | % | C7 | % | F | % | F | F7 | Bb | Bbm | F/C | D7 | Gm7 | C7', cl: 'c5.8 a4.4 | f4.8 a.4 | g4.8 bb.4 | e4.12 | bb4.8 g.4 | e4.8 g.4 | a4.8 c5.4 | f4.12 | c5.8 a4.4 | eb5.8 c.4 | d5.8 bb4.4 | db5.8 bb4.4 | c5.8 a4.4 | f#4.4 a c5 | bb4.4 g d | e4.4 g bb', bx: 'a5.2 c6 f a f c | a5.2 c6 f a f c | g5.2 bb c6 e c bb5 | g5.2 bb c6 e c bb5 | bb5.2 c6 e g e c | bb5.2 c6 e g e c | a5.2 c6 f a f c | a5.2 c6 f a f c | a5.2 c6 f a f c | a5.2 c6 eb a eb c | bb5.2 d6 f bb f d | bb5.2 db6 f bb f db | c6.2 f a c7 a6 f | c6.2 d f# a f# d | bb5.2 d6 g bb g d | bb5.2 c6 e g e c', tu: '=1---........|5---........', pz: '#....x...x...', st: '%', dr: 'ride' },
    B2: { of: 'B', pc: 'c6.8 a5.4 | f5.8 a.4 | g5.8 bb.4 | e5.12 | bb5.8 g.4 | e5.8 g.4 | a5.8 c6.4 | f5.12 | c6.8 a5.4 | eb6.8 c.4 | d6.8 bb5.4 | db6.8 bb5.4 | c6.8 a5.4 | f#5.4 a c6 | bb5.4 g d | e5.4 g bb', cl: 'a4.12 | c5.8 f.4 | e5.8 c.4 | bb4.12 | g4.8 bb.4 | c5.8 bb4.4 | f4.8 a.4 | c5.12 | a4.8 f.4 | a4.8 eb5.4 | bb4.8 f.4 | f4.8 db5.4 | a4.8 f.4 | d4.4 f# a | g4.4 bb g | g4.4 bb e', rd: '#....x-..x-..', dr: 'fair', fill: 'fill' },
    T: { ch: 'Am | Am/C | Dm | Dm/F | E7 | E7/G# | Am | A7 | Dm | Dm/F | Am/E | Am | F7 | % | E7 | %', tu: '=1---........|1---....5---', bx: 'a5.2 c6 e c e c | a5.2 c6 e c e c | a5.2 d6 f d f d | a5.2 d6 f d f d | g#5.2 b e6 b5 e6 b5 | g#5.2 b e6 b5 e6 b5 | a5.2 c6 e c e c | a5.2 c#6 g c# g c# | a5.2 d6 f d f d | a5.2 d6 f d f d | a5.2 c6 e c e c | a5.2 c6 e c e c | a5.2 c6 eb c eb c | a5.2 c6 eb c eb c | g#5.2 b e6 b5 e6 b5 | g#5.2 b d6 e g# b', rd: '#....x...x...', gl: 'e6.4 -.8 | -.12 | f6.4 -.8 | -.12 | e6.4 -.8 | -.12 | c7.4 -.8 | -.8 a6.4 | f6.4 -.8 | -.12 | e6.4 -.8 | -.12 | eb6.4 -.8 | -.8 a6.4 | g#6.4 -.8 | b6.4 g# e', pz: '#x.....x.....', dr: 'lite' },
    K: { bar: [3, 4], ch: 'C | Dm | Em | F | G7 | G7', ca: 'e5.4\' g\' c6\' | f5.4\' a\' d6\' | g5.4\' b\' e6\' | a5.4\' c6\' f\' | b5.2 d6 g f d b5 | g6.12', bx: 'c6.2 e g c7 g6 e | d6.2 f a d7 a6 f | e6.2 g b e7 b6 g | f6.2 a c7 f c a6 | g6.2 b d7 f d b6 | b6.12', rd: '#X...x...x...', tu: '=1---5---5---|1---5---5---|1---5---5---|1---5---5---|1---1---1---|1-----------', dr: 'count' },
    H: { bar: [4, 8], ch: 'G7b9', bx: '@01230123012301230123012301230123', tr: '#x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-', tu: '=1.......1.......1...1...1...1...', dr: 'roll' },
    R: { ch: 'F:1 G:1 C:1 | C', ca: 'a5.2\' c6\' b5\' d6\' e.4 | ~.8 -.4', rd: '#X.x.X.x.X---|----........', bx: 'f6.1 a c7 a6 g6 b d7 b6 c7 e g e | c7.4 -.8', gl: 'f6.4 g.4 c7.4 | ~.8 -.4', tu: '=1---1---1---|----........', dr: 'tada2' },
    O: { bar: [3, 4], ch: 'C | F#o | G7 | C', ca: 'g5.2 f# f e eb d | c#5.12^ | -.12 | -.12', cl: '-.12 | -.12 | g4.4\' f#4\' f4\' | e4.8 -.4', tu: '=............|............|5...........|1---........' },
    P: { bar: [2, 1], ch: 'F:1 G7:1', rd: '#XX', tu: '=11', gl: 'f6.1 g', dr: 'steps' },
    W: { ch: 'C | % | F | % | G7 | % | C | G7', ca: 'g5.4 c6 e | g6.8 e.4 | f6.4 e d | c6.8 a5.4 | b5.4 d6 f | g6.4 f d | e6.8 c.4 | g5.2 a b c6 d f', bx: 'e6.2 g c7 e c g6 | e6.2 g c7 e c g6 | f6.2 a c7 f c a6 | f6.2 a c7 f c a6 | f6.2 g b d7 b6 g | f6.2 g b d7 b6 g | e6.2 g c7 e c g6 | -.12', gl: 'c7.4 -.8 | g6.4 -.8 | f6.4 -.8 | a6.4 -.8 | b6.4 -.8 | d7.4 -.8 | c7.4 -.8 | b6.4 -.8', tu: '=1---5---5---', rd: '#X...x...x...', st: '%', dr: 'fair', crash: 1, fill: 'fill' },
    X: { bar: [4, 3], ch: 'C | Am | F | G7', ca: 'c6.2 g5.1 e.2 g.1 c6.3 e.3 | c6.2 a5.1 e.2 a.1 c6.3 e.3 | c6.2 a5.1 f.2 a.1 c6.3 f.3 | d6.2 b5.1 g.2 b.1 d6.3 g.3', rd: '#x.xx.xx.xx.x', tu: '=1..5..1..5..', bx: 'e6.1 g c7 e6 g c7 e6 g c7 e6 g c7 | e6.1 a c7 e6 a c7 e6 a c7 e6 a c7 | f6.1 a c7 f6 a c7 f6 a c7 f6 a c7 | f6.1 g b f6 g b f6 g b d7 b6 g', dr: 'gal' },
  },
};
Band.TUNES.candy.grooves.tada2 = { k: 'x...x...x...|............', s: 'x.x.x.x.x...|............', z: '........X...|............', b: '........x...|............', t: 'x...x...x...|............' };
Band.TUNES.candy.grooves.gal = { k: 'x..x..x..x..', s: '..xx..x.xx.x', r: 'x..x..x..x..', x: 'x.xx.xx.xx.x' };
// the vote chart
Object.assign(SKINS.candy, {
  // a tower of macarons
  bar(g, s){
    const B = Brush, q = sceneRand(s.seed + 6), { w, h, u } = s, dim = s.state === 'dim', c = dim ? mixRgb(s.c, [214, 190, 170], .55) : mixRgb(s.c, [255, 255, 255], .12), W = 58 * u, b = h + 10, n = Math.max(1, Math.round(b / (17 * u))), t = b / n;
    for (let i = 0; i < n; i++){ const y = b - (i + 1) * t, x = w / 2 - W / 2 + (q() - .5) * 4 * u, k = Math.min(t * .4, 7 * u); for (const [y0, up] of [[y + t - k * 1.02, 0], [y, 1]]){ if (up){ const cr = B.round(x + 3 * u, y + k * .8, W - 6 * u, t - k * 1.6, 3 * u); g.fillStyle = B.grad(g, x, 0, x + W, 0, [0, '#fff8ee'], [.6, '#ffeeda'], [1, '#e6c5a2']); g.fill(cr); }
      const sh = B.round(x, y0, W, k, up ? [k, k, k * .35, k * .35] : [k * .35, k * .35, k * .8, k * .8]); B.drop(g, sh, rgba(c), 'rgba(90,40,30,.3)', 2.5 * u, 0, 1.2 * u); g.fillStyle = B.grad(g, x, 0, x + W, 0, [0, B.shade(c, .2)], [.25, B.shade(c, .34)], [.6, c], [1, B.shade(c, -.24)]); g.fill(sh); g.fillStyle = rgba(B.shade(c, .3), .9); const e = up ? y0 + k * .96 : y0 + k * .06; for (let j = 0; j < 19; j++){ g.beginPath(); g.arc(x + (j + .5) * W / 19, e, 1.7 * u * (.7 + q() * .6), 0, TAU); g.fill(); } if (up){ g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = 1.6 * u; g.beginPath(); g.moveTo(x + 8 * u, y0 + k * .34); g.lineTo(x + W * .42, y0 + k * .28); g.stroke(); } } }
    if (s.state === 'win') this.cherry(g, w / 2, -5 * u, 6.4 * u);
  },
  foot(g, s){
    const B = Brush, { w, u, fh } = s, dim = s.state === 'dim', c = dim ? mixRgb(s.c, [214, 190, 170], .55) : s.c, W = 88 * u, pts = [], n = 11; g.fillStyle = 'rgba(80,50,60,.22)'; g.beginPath(); g.ellipse(w / 2, fh, W * .4, 3.4 * u, 0, 0, TAU); g.fill();
    // a paper case with the shape on it
    const p = new Path2D(); p.moveTo(w / 2 - W / 2 + 6 * u, 0); for (let i = 0; i <= n; i++) pts.push([w / 2 - W / 2 + 6 * u + i / n * (W - 12 * u), i % 2 ? -2.4 * u : .8 * u]); pts.forEach(([x, y]) => p.lineTo(x, y)); p.lineTo(w / 2 + W / 2 - 15 * u, fh); p.lineTo(w / 2 - W / 2 + 15 * u, fh); p.closePath(); B.drop(g, p, '#fff', 'rgba(90,40,60,.3)', 4 * u, 0, 1.6 * u); g.fillStyle = B.grad(g, w / 2 - W / 2, 0, w / 2 + W / 2, 0, [0, B.shade(c, .5)], [.4, B.shade(c, .72)], [1, B.shade(c, .2)]); g.fill(p); g.save(); g.clip(p); for (let i = 0; i <= n * 2; i++){ const k = i / (n * 2); g.strokeStyle = i % 2 ? 'rgba(255,255,255,.7)' : rgba(B.shade(c, -.2), .28); g.lineWidth = 1.6 * u; g.beginPath(); g.moveTo(w / 2 - W / 2 + 6 * u + k * (W - 12 * u), -2 * u); g.lineTo(w / 2 - W / 2 + 15 * u + k * (W - 30 * u), fh); g.stroke(); } g.restore();
    const r = fh * .4, y = fh * .5; g.fillStyle = 'rgba(90,40,60,.25)'; g.beginPath(); g.arc(w / 2, y + 1.4 * u, r, 0, TAU); g.fill(); g.fillStyle = B.ball(g, w / 2, y, r, [0, B.shade(c, .4)], [.7, c], [1, B.shade(c, -.14)]); g.beginPath(); g.arc(w / 2, y, r, 0, TAU); g.fill(); B.mark(g, s, m => { g.save(); g.translate(0, 1.6); g.fillStyle = rgba(B.shade(c, -.5), .4); g.fill(m); g.restore(); g.fillStyle = '#fffaf4'; g.fill(m); }, w / 2, y, r * .62);
  }
});
// a question in the builder's row
Object.assign(SKINS.candy, {
  // a biscuit iced in white, the number a boiled sweet
  card(g, s){
    const B = Brush, q = sceneRand(s.seed + 4), { w, h, u, c } = s, bis = this.biscuit(1.5 * u, 1.5 * u, w - 3 * u, h - 6 * u, u), warm = [226, 164, 88], m = 9 * u; if (s.here){ g.save(); g.shadowColor = rgba(B.shade(c, .3)); g.shadowBlur = 14 * u * g.k; g.fillStyle = rgba(c); g.fill(bis); g.restore(); }
    g.save(); g.translate(0, 3.4 * u); B.drop(g, bis, rgba(B.shade(warm, -.52)), 'rgba(86,34,44,.45)', 8 * u, 0, 4 * u); g.restore(); g.fillStyle = B.grad(g, 0, 0, 0, h, [0, B.shade(warm, .32)], [.5, warm], [1, B.shade(warm, -.14)]); g.fill(bis); B.inside(g, bis, 'rgba(122,56,10,.62)', 7 * u); B.rub(g, bis, 'speck', .5, 'overlay', 1.3);
    const ice = B.loop(B.around(m, m - .5 * u, w - 2 * m, h - 2 * m - 3 * u, 12 * u, 15 * u, () => (q() - .5) * 2.4 * u)); g.save(); g.translate(0, 1.8 * u); B.drop(g, ice, '#d9c2c6', 'rgba(96,36,20,.5)', 3 * u, 0, 1.4 * u); g.restore(); g.fillStyle = B.grad(g, 0, m, 0, h - m, [0, '#ffffff'], [1, '#fbf0ee']); g.fill(ice); B.inside(g, ice, 'rgba(206,150,170,.55)', 4 * u, 0, -1.6 * u);
    // a string of sugar pearls round the rim
    for (const [x, y] of B.around(m + 2.6 * u, m + 2.2 * u, w - 2 * m - 5.2 * u, h - 2 * m - 8 * u, 10 * u, 6.6 * u)){ g.fillStyle = 'rgba(120,50,70,.22)'; g.beginPath(); g.arc(x + .3 * u, y + .9 * u, 2 * u, 0, TAU); g.fill(); g.fillStyle = B.ball(g, x, y, 2.2 * u, [0, B.shade(c, .7)], [.5, B.shade(c, .12)], [1, B.shade(c, -.2)]); g.beginPath(); g.arc(x, y, 1.9 * u, 0, TAU); g.fill(); }
    for (let i = 0; i < 7; i++) this.sprinkle(g, w - (18 + q() * 30) * u, h - (21 + q() * 9) * u, q() * 3.2, u, [s.cols[1], s.cols[2], s.cols[3], [255, 122, 176], [120, 214, 190]][i % 5]);
    const x = 23 * u, y = 25 * u, r = 13.5 * u; B.drop(g, B.circle(x, y, r), rgba(B.shade(c, -.3)), 'rgba(90,30,50,.5)', 4 * u, 0, 2 * u); g.fillStyle = B.ball(g, x, y, r * 1.1, [0, B.shade(c, .4)], [.6, c], [1, B.shade(c, -.14)]); g.beginPath(); g.arc(x, y, r * .97, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.4 * u; g.beginPath(); g.arc(x, y, r * .8, 3.5, 5); g.stroke(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(x + r * .42, y - r * .66, 1 * u, 0, TAU); g.fill(); if (s.cover) cardStar(g, x, y, 8.6 * u, textOn(rgbToHex(...c)));
    if (s.here){ for (const [X, Y] of B.around(3 * u, 2.6 * u, w - 6 * u, h - 9 * u, 8 * u, 12 * u)) this.dollop(g, X, Y, 5.4 * u); this.cherry(g, w - 13 * u, 6 * u, 7.4 * u); }
  }
});
}
Pack.here.add('looks/candy.big.js');
