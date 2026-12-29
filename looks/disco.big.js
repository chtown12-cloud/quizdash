/* Disco Night, on the big screen only: the last lap, the tune, the vote chart, the builder's cards */
"use strict";
{
/* Disco: a dance-off. Everybody is up on a column of light that grows with
   the applause; the lights go out on whoever has to leave, and over the last
   one the biggest mirror ball in town comes down. Between questions they
   dance their way across the floor, to the rope in front of the VIP lounge */
RACE.disco = {
  show: true, live: true, lively: true, goal: 1.02,
  say: {
    title: { solo: ['The dance-off', 'Last dance. Anyone can still take it.', 'The floor is theirs', 'Dance-off, no clear favourite'], pairs: ['Dance-off. They leave in pairs.', 'Last dance: two go at a time'], photo: ['Dance-off, dead heat', 'Nobody puts a foot wrong'] },
    sub: { solo: n => [`${n} dancers, one mirror ball`, `${n} left on the floor`, `The applause decides between ${n}`], pairs: n => [`${n} left. Two leave each round.`, `${n} on the floor, and it empties fast`], photo: n => [n > 2 ? `All ${n} get the same applause` : 'The same applause for both', 'Nothing between them'] }
  },
  y0: .45, wide: 40, shade: 'rgba(6,0,22,.55)', hitch: [-36, -46], head: [0, -82], name: { h: 1.7, pad: 1.8, wave: 0 }, 
  // a glass tube with the current on
  neon(g, p, col, lw = 3, glow = 10){ g.save(); g.shadowColor = rgba(col); g.shadowBlur = glow * g.k; g.strokeStyle = rgba(col); g.lineWidth = lw; g.stroke(p); g.stroke(p); g.restore(); g.strokeStyle = rgba(mixRgb(col, WHITE, .72)); g.lineWidth = lw * .42; g.stroke(p); },
  chrome: (g, y0, y1) => Brush.grad(g, 0, y0, 0, y1, [0, '#ffffff'], [.34, '#c3c9e4'], [.5, '#565a84'], [.6, '#aeb5d6'], [.78, '#f2f4ff'], [1, '#777ca4']),
  star(x, y, R, r = .42, n = 5, a0 = -Math.PI / 2){ return Brush.poly(Array.from({ length: n * 2 }, (_, i) => { const a = a0 + i * Math.PI / n, q = i % 2 ? R * r : R; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; })); },
  mirror(g, x, y, R, cols, q){
    stamp(g, [255, 236, 255], x, y, R * 2.4, .35); g.globalAlpha = 1; g.fillStyle = '#1b1030'; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill();
    const pt = (a, o) => [x + Math.cos(a) * Math.sin(o) * R, y + Math.sin(a) * R], st = Math.PI / 15; for (let a = -Math.PI / 2 + .02; a < Math.PI / 2 - .1; a += st){ const n = Math.max(5, Math.round(15 * Math.cos(a + st / 2))), so = Math.PI / n; for (let i = 0; i < n; i++){ const o = -Math.PI / 2 + i * so, m = a + st / 2, p = o + so / 2, l = Math.cos(m) * Math.sin(p) * -.5 + Math.sin(m) * -.62 + Math.cos(m) * Math.cos(p) * .6, v = clamp01(l * .62 + .2 + (q() - .5) * .62), c = v > .82 ? [255, 255, 255] : mixRgb(mixRgb([38, 22, 74], cols[1 + Math.floor(q() * 3)], .3 + q() * .4), [240, 236, 255], v); g.fillStyle = rgba(c); g.beginPath(); for (const [A, O] of [[a, o], [a, o + so], [a + st, o + so], [a + st, o]]) g.lineTo(...pt(A + (A === a ? .012 : -.012), O + (O === o ? .02 : -.02))); g.fill(); } }
    g.fillStyle = Brush.ball(g, x, y, R, [0, 'rgba(255,255,255,.2)'], [.6, 'rgba(255,255,255,0)'], [1, 'rgba(20,0,50,.6)']); g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); g.fillStyle = '#fff'; for (const [a, b, s] of [[-.42, -.5, .34], [.3, -.12, .2], [-.1, .42, .15]]){ stamp(g, [255, 255, 255], x + a * R, y + b * R, R * s * 1.6, .8); g.globalAlpha = 1; g.fill(this.star(x + a * R, y + b * R, R * s, .09, 4)); }
  },
  // ── The dance-off ──
  set(w){ const { H } = w; w.R = Math.min(w.gap * .34, H * .086); w.ry = w.R * .2; w.bh = w.R * .19; w.low = H * .04; w.rig = H * .292; w.rise = w.base - w.low - w.rig - w.s * 2.62; w.night = w.dark ? mixRgb(w.cols[0], [6, 0, 20], .62) : w.cols[0]; w.lamps = w.riders.slice(); w.five = [1, 2, 3, 1, 2].map((q, i) => i > 2 ? mixRgb(w.cols[q], w.cols[q + 1], .5) : w.cols[q]); for (const r of w.riders){ const own = r.own1 || (r.own1 = r.col), { h, s } = toHsl(rgbToHex(...own)); r.col = r.hue = s < .25 ? w.five[r.lane % 5] : mixRgb(own, hexToRgb(fromHsl(h, .95, .6)), .5); } },
  foot(r, w){ return w.base - w.low - r.lv * w.rise; },
  // a slice of the column: a ring of lamps behind glass, lit or not
  ring(w, col, on){ const { R, ry, bh } = w; return Race.pic('ring' + on + col.map(Math.round), R * 2 + 4, bh + ry * 2 + 4, g => {
    g.translate(R + 2, 2); const p = new Path2D(), e = bh * .82; p.ellipse(0, 0, R, ry, 0, Math.PI, 0, true); p.lineTo(R, e); p.ellipse(0, e, R, ry, 0, 0, Math.PI); p.closePath(); const dk = mixRgb(col, [16, 0, 50], .55);
    g.fillStyle = on ? Brush.grad(g, -R, 0, R, 0, [0, dk], [.18, col], [.4, mixRgb(col, WHITE, .42)], [.62, col], [1, dk]) : Brush.grad(g, -R, 0, R, 0, [0, mixRgb(w.night, BLACK, .5)], [.36, mixRgb(mixRgb(w.night, col, .2), WHITE, .06)], [1, mixRgb(w.night, BLACK, .5)]); g.fill(p); g.save(); g.clip(p);
    for (let i = -7; i <= 7; i++){ const a = i / 7.6 * Math.PI / 2, x = Math.sin(a) * R, y = Math.cos(a) * ry + e * .5, q = bh * .27; g.save(); g.translate(x, y); g.scale(Math.max(.2, Math.cos(a)), 1); g.fillStyle = on ? Brush.ball(g, 0, 0, q, [0, '#ffffff'], [.5, mixRgb(col, WHITE, .7)], [1, mixRgb(col, WHITE, .2)]) : 'rgba(255,255,255,.1)'; g.beginPath(); g.arc(0, 0, q, 0, TAU); g.fill(); g.restore(); }
    g.restore(); g.strokeStyle = on ? 'rgba(255,255,255,.6)' : 'rgba(255,255,255,.14)'; g.lineWidth = Math.max(1, bh * .08); g.beginPath(); g.ellipse(0, 0, R, ry, 0, Math.PI, 0, true); g.stroke(); }); },
  // what they dance on: a tile of glass in a rim of chrome
  lid(c, w, col, x, y, on){
    const { R, ry, bh } = w, Q = R * 1.09, qy = ry * 1.09, e = bh * .7, W = Q * 2 + 4, H = qy * 2 + e + 4; c.drawImage(Race.pic('lid' + on + col.map(Math.round), W, H, g => {
      g.translate(Q + 2, qy + 2); const p = new Path2D(); p.ellipse(0, 0, Q, qy, 0, Math.PI, 0, true); p.lineTo(Q, e); p.ellipse(0, e, Q, qy, 0, 0, Math.PI); p.closePath(); g.fillStyle = Brush.grad(g, -Q, 0, Q, 0, [0, '#5c608a'], [.16, '#f6f7ff'], [.3, '#9aa0c6'], [.52, '#ffffff'], [.7, '#8d93ba'], [.86, '#e8ebfb'], [1, '#5c608a']); g.fill(p); g.beginPath(); g.ellipse(0, 0, Q, qy, 0, 0, TAU); g.fillStyle = '#eef0ff'; g.fill();
      g.save(); g.scale(1, qy / Q); const s = Q * .93, m = g.createRadialGradient(0, 0, 0, 0, 0, s); if (on){ m.addColorStop(0, '#ffffff'); m.addColorStop(.45, rgba(mixRgb(col, WHITE, .5))); m.addColorStop(1, rgba(col)); } else { m.addColorStop(0, rgba(mixRgb(w.night, col, .24))); m.addColorStop(1, rgba(mixRgb(w.night, BLACK, .4))); } g.fillStyle = m; g.beginPath(); g.arc(0, 0, s, 0, TAU); g.fill(); g.strokeStyle = on ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.12)'; g.lineWidth = Q * .025; for (let i = 0; i < 12; i++){ const a = i / 12 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * s * .3, Math.sin(a) * s * .3); g.lineTo(Math.cos(a) * s, Math.sin(a) * s); g.stroke(); } g.beginPath(); g.arc(0, 0, s * .62, 0, TAU); g.stroke(); g.restore(); }), x - Q - 2, y - qy - 2, W, H);
  },
  // the hole in the floor it comes out of, and its rim
  hole(c, w, x, z){ if (z < .02) return; const { R, ry, bh } = w, Q = R * 1.32 * z, q = ry * 1.32 * z; c.save(); c.translate(x, w.base); c.fillStyle = 'rgba(4,0,14,.5)'; c.beginPath(); c.ellipse(0, bh * .7, Q * 1.05, q * 1.1, 0, 0, TAU); c.fill(); c.fillStyle = Brush.grad(c, -Q, 0, Q, 0, [0, '#5c608a'], [.2, '#f6f7ff'], [.36, '#8d93ba'], [.6, '#ffffff'], [.8, '#8d93ba'], [1, '#5c608a']); c.beginPath(); c.ellipse(0, bh * .35, Q, q, 0, 0, TAU); c.fill(); c.fillStyle = '#0a0418'; c.beginPath(); c.ellipse(0, bh * .1, R * 1.13 * z, ry * 1.13 * z, 0, 0, TAU); c.fill(); c.restore(); },
  above(c, w, x){ const Q = w.R * 1.12, q = w.ry * 1.12; c.beginPath(); c.moveTo(x - w.gap * 2, -w.H); c.lineTo(x + w.gap * 2, -w.H); c.lineTo(x + w.gap * 2, w.base); c.lineTo(x + Q, w.base); c.ellipse(x, w.base, Q, q, 0, 0, Math.PI); c.lineTo(x - w.gap * 2, w.base); c.closePath(); c.clip(); },
  column(c, r, w, top, on){
    const { R, ry, bh, base, beat } = w, x = r.sx, h = base - top, n = Math.ceil(h / bh) + 1, lit = this.ring(w, r.hue, 1), dim = this.ring(w, r.hue, 0), hot = r === w.hero ? w.end : 0; if (h > -ry){ c.save(); c.beginPath(); c.rect(x - R - 3, top, R * 2 + 6, h + ry * 3); c.clip();
      for (let j = 0; j < n; j++){ const y = base - (j + 1) * bh; if (y < top - bh) break; const v = j / n > on ? 0 : lerp(w.calm ? .75 : .34 + .5 * Math.max(0, Math.sin((j * .11 - beat * .5) * TAU)) ** 2 + (j > n - 5 ? .3 * w.kick : 0), 1, hot); if (v < .98){ c.globalAlpha = 1; c.drawImage(dim, x - R - 2, y - 2, R * 2 + 4, bh + ry * 2 + 4); } if (v > .02){ c.globalAlpha = Math.min(1, v); c.drawImage(lit, x - R - 2, y - 2, R * 2 + 4, bh + ry * 2 + 4); } } c.restore(); }
    c.globalAlpha = 1; if (on > 0){ c.globalCompositeOperation = 'lighter'; stamp(c, r.hue, x, top + bh * 2, R * 2.1, (.26 + .2 * w.kick + .3 * hot) * on); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; } this.lid(c, w, r.hue, x, top, on > .5 ? 1 : 0);
  },
  // the lamp that is theirs, and all of them for the winner
  spot(c, r, w, v){
    if (v < .02) return; const L = Living.w, k = w.k, y0 = w.rig - 6 * k + this.lift(w), x0 = r.hx + (r.lane % 2 ? 1 : -1) * w.gap * .16, x = r.sx, y = r.y, dim = L && L.dimmer || 1, col = mixRgb(r.hue, WHITE, .42); c.globalCompositeOperation = 'lighter';
    if (w.end < 1) Stage.beam(c, x0, y0, Math.atan2(y - y0, x - x0), Math.hypot(x - x0, y - y0) * 1.12, w.R * 1.15, col, v * (.5 + .16 * w.kick) * (1 - w.end) * dim);
    if (r === w.hero) w.five.forEach((q, i) => { const X = w.W * (.06 + .22 * i), Y = -20; Stage.beam(c, X, Y, Math.atan2(y - w.s - Y, x - X), Math.hypot(x - X, y - w.s - Y) * 1.25, w.R * 1.25, mixRgb(q, WHITE, .3), w.end * (.4 + .2 * w.kick) * dim); });
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  },
  lift(w){ return -(1 - (w.calm ? 1 : sstep(0, .7, w.t))) * w.H * .4 - sstep(0, 1, w.end) * w.H * .5; },
  back(c, w){
    const L = Living.w, k = w.k; Race.dusk(c, w.night, w.dark ? .36 : .24, w.riders.filter(r => !r.out || r.u < 1).map(r => [r.sx, r.y - w.s, w.R * 2.4, w.s * 3, .8 * r.in * (r.out ? 1 - r.u : 1)]).concat([[w.W / 2, w.base, w.W * .5, w.H * .13, .5]]));
    // the bridge the lamps hang from, under the words
    const y = w.rig - 26 * k + this.lift(w); if (y < -60 * k || !L || !LIVE.disco) return; Race.lay(c, .8); c.drawImage(Race.pic('rig', w.W + 80, 30 * k, g => LIVE.disco.truss({ ...L, k }, g, 0, w.W + 80, 6 * k, 15 * k)), -40, y, w.W + 80, 30 * k);
    for (const r of w.lamps){ const x = r.hx + (r.lane % 2 ? 1 : -1) * w.gap * .16, a = Math.atan2(r.y - y, r.sx - x), on = r.out ? clamp01(1 - r.u * 5) : r.in; Stage.lamp(c, x, y + 32 * k, r.out ? Math.PI / 2 : a, k * (w.small ? .7 : .95), mixRgb(r.hue, WHITE, .4), on); }
  },
  act(c, r, w){
    const x = r.sx, down = (1 - r.in) * (r.lv * w.rise + w.low + w.s * 2.8); this.spot(c, r, w, r.in); this.hole(c, w, x, Math.min(1, r.in * 3)); c.save(); this.above(c, w, x); this.column(c, r, w, r.y + down, 1); const a = Race.person(c, r, x, r.y + down, w.s); c.restore(); if (r === w.hero && w.crossed) Race.crowned(c, a);
  },
  // the lamps go out from the top, and down it goes
  gone(c, r, w, u){
    const x = r.sx, on = clamp01(1 - u / .36), sink = sstep(.3, 1.35, u), top = r.y + sink * (w.base - r.y + w.s * 2.8); if (u > 1.9) return; this.spot(c, r, w, u < .1 ? 1 : u < .16 ? .2 : u < .24 ? .8 : 0); this.hole(c, w, x, 1 - sstep(1.3, 1.8, u)); if (sink >= 1) return; c.save(); this.above(c, w, x); this.column(c, r, w, top, on); Race.person(c, r, x, top, w.s); c.restore();
  },
  // the big ball
  front(c, w){ const r = w.hero, L = Living.w; if (!r || !L || !L.facets) return; const R = Math.min(w.H * .085, w.W * .15), u = 1 - (1 - w.end) ** 3, y = Math.max(R * .8, r.y - w.s * 3.15 - R); Race.lay(c); LIVE.disco.mirrorball(L, c, r.sx, lerp(-R * 2, y, u), R, w.calm ? 0 : w.t * 1.1, u); },
  won(w){ const L = Living.w, r = w.hero; if (L && !L.calm){ L.boost = 1; L.cheer = 1; } if (w.calm) return; for (let i = 0; i < 130; i++){ const a = Math.random() * TAU, v = 120 + Math.random() * 640; w.bits.push({ x: r.sx, z: r.y - w.s * 2.6, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, up: 0, g: 420, r: (2.6 + Math.random() * 4) * w.k, max: .9 + Math.random() * 1.5, col: w.five[i % 5], life: 0, seed: Math.random(), a: 0, va: 0 }); } },
  // ── Across the floor ──
  ground(g, L, D, w){
    // light boxes under glass, set in chrome
    const U = w.U / 100, o = w.own = {}, n = o.tn = Math.max(4, Math.round(L / (132 * U) / 4) * 4), TW = o.tw = L / n, m = w.strip ? 4 : 6, hs = Array.from({ length: m }, (_, j) => 1 + j * .2), sum = hs.reduce((a, x) => a + x, 0), Y = o.rows = [0]; hs.forEach((h, j) => Y.push(Y[j] + h / sum * D)); g.fillStyle = Brush.grad(g, 0, 0, 0, D, [0, '#2b1748'], [1, '#160a2a']); g.fillRect(0, 0, L, D);
    const pal = o.pal = [w.cols[1], w.cols[2], w.cols[3], mixRgb(w.cols[0], [150, 90, 255], .6)]; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++){ const c = pal[(i * 3 + j * 5 + (i >> 1)) % 4], x = i * TW + 2.6 * U, y = Y[j] + 2 * U, W = TW - 5.2 * U, H = Y[j + 1] - Y[j] - 4 * U, p = Brush.round(x, y, W, H, 5 * U), d = Race.luck(i * 7 + j, 2); g.fillStyle = rgba(mixRgb(mixRgb(c, w.cols[0], .5), BLACK, .3 + d * .16)); g.fill(p); g.save(); g.clip(p); g.translate(x + W / 2, y + H / 2); g.scale(1, H / W); const q = g.createRadialGradient(0, 0, 0, 0, 0, W * .62); q.addColorStop(0, rgba(mixRgb(c, WHITE, .25), .5)); q.addColorStop(1, rgba(c, 0)); g.fillStyle = q; g.fillRect(-W, -W, W * 2, W * 2); g.restore(); g.save(); g.clip(p); g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + W * .55, y); g.lineTo(x + W * .3, y + H); g.lineTo(x, y + H); g.fill(); g.restore(); g.strokeStyle = 'rgba(255,240,255,.3)'; g.lineWidth = U; g.beginPath(); g.moveTo(x + 4 * U, y + U); g.lineTo(x + W - 4 * U, y + U); g.stroke(); }
  },
  light(g, w){ const { W, H, y0, cols } = w, b = cols[0]; g.fillStyle = Brush.grad(g, 0, y0, 0, H, [0, rgba(mixRgb(b, cols[2], .4), .75)], [.12, rgba(b, .2)], [.5, rgba(b, 0)], [1, rgba(mixRgb(b, BLACK, .5), .5)]); g.fillRect(0, y0, W, H - y0); const q = g.createRadialGradient(W * .5, H * .7, W * .22, W * .5, H * .7, W * .64); q.addColorStop(0, rgba(b, 0)); q.addColorStop(1, rgba(mixRgb(b, BLACK, .6), .7)); g.fillStyle = q; g.fillRect(0, y0, W, H - y0); },
  // the floor keeps time
  lit(c, w){
    const o = w.own; if (!o) return; const T = w.calm ? 0 : Living.w && Living.w.beat || w.t * 1.9, m = o.rows.length - 1; c.save(); c.globalCompositeOperation = 'lighter';
    for (let j = 0; j < m; j++){ const ya = w.y0 + o.rows[j] + 1, yb = Math.min(w.y1, w.y0 + o.rows[j + 1]) - 1, a = Math.floor(Race.wx(0, yb) / o.tw) - 1, b = Math.ceil(Race.wx(w.W, ya) / o.tw); if (yb < ya) break; for (let i = a; i <= b; i++){ const ph = T / 2 + Race.luck(i * 31 + j, 4) * .3, n = Math.floor(ph), on = k => Race.luck(i * 57 + j * 13, 20 + k % 97) > .66 ? 1 : 0, v = lerp(on(n), on(n + 1), sstep(0, .3, ph - n)) * (1 - .4 * (T % 1)); if (v < .04) continue; const ti = ((i % o.tn) + o.tn) % o.tn, col = o.pal[(ti * 3 + j * 5 + (ti >> 1)) % 4]; c.fillStyle = rgba(col, .62 * v); c.beginPath(); Race.slab(c, i * o.tw + w.k * 2.4, o.tw - w.k * 4.8, ya, yb); c.fill(); } } c.restore();
  },
  ride(c, r, w){ const go = r.go; if (go > .05) c.rotate(.1 * go); Race.person(c, r, 0, 0, 44, { hop: Math.abs(Math.sin(r.t * 8 + r.p)) * .16 * go }); },
  flag(g, r, w, W, H){ const col = r.col, p = Brush.round(2, 2, W - 4, H - 4, H * .3); Brush.drop(g, p, '#170828', 'rgba(4,0,20,.6)', 6, 0, 3); this.neon(g, p, mixRgb(col, WHITE, .1), 2.4, 8); return { bg: '#170828', fg: '#ffffff' }; },
  rope(c, r, w, N){ if (!w.strip) return; c.strokeStyle = '#d8dcf2'; c.lineWidth = 2; c.beginPath(); c.moveTo(-8, 0); c.lineTo(6, 0); c.stroke(); },
  trail(w, r){ if (r.go > .3 && Math.random() < .12 * r.go) Race.bit(r, { x: r.sx - (10 + Math.random() * 30) * r.s, up: (6 + Math.random() * 60) * r.s, vx: -10 - Math.random() * 40, vy: -10 - Math.random() * 50, g: 60, r: (2 + Math.random() * 2.4) * r.s, deep: 1, max: .4 + Math.random() * .5, col: w.cols[1 + Math.floor(Math.random() * 3)] }); },
  bit(c, b){ const y = b.z - b.up, v = b.life / b.max, s = b.r * (1.4 + .6 * Math.sin(b.life * 14 + b.seed * 9)); c.globalCompositeOperation = 'lighter'; stamp(c, b.col, b.x, y, b.r * 4, .5 * (1 - v)); c.globalAlpha = 1 - v; c.fillStyle = '#fff'; c.fill(this.star(b.x, y, s * 1.5, .16, 4)); },
  // a stripe of light, and past it the lounge
  line(c, w, X){ const d = w.U * .16, { y0, y1 } = w; c.save(); c.globalCompositeOperation = 'lighter'; for (const [o, a] of [[1.7, .16], [1, .5], [.36, .9]]){ c.fillStyle = rgba(a > .8 ? mixRgb(w.cols[2], WHITE, .75) : w.cols[2], a); c.beginPath(); Race.slab(c, X - d * o / 2, d * o, y0, y1); c.fill(); } c.restore(); },
  velvet(g, x0, y0, x1, y1, sag, col){ for (const [q, l, o] of [[mixRgb(col, [40, 0, 30], .6), 15, 2], [col, 12, 0], [mixRgb(col, WHITE, .45), 3.4, -3.4]]){ g.strokeStyle = rgba(q); g.lineWidth = l; g.beginPath(); g.moveTo(x0, y0 + o); g.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag + o, x1, y1 + o); g.stroke(); } },
  pole(g, x, h){ g.fillStyle = 'rgba(4,0,16,.5)'; g.beginPath(); g.ellipse(x + 3, 3, 22, 7, 0, 0, TAU); g.fill(); g.fillStyle = Brush.grad(g, x - 18, 0, x + 18, 0, [0, '#8a5a12'], [.3, '#ffeeb0'], [.55, '#c98f28'], [1, '#6e430a']); g.beginPath(); g.ellipse(x, 0, 18, 6, 0, 0, TAU); g.fill(); g.fillRect(x - 4, -h, 8, h); g.fillStyle = Brush.ball(g, x, -h - 6, 10, [0, '#fff6cc'], [.5, '#e2ac3c'], [1, '#8a5a12']); g.beginPath(); g.arc(x, -h - 6, 10, 0, TAU); g.fill(); },
  post(g, w){
    const [, a, b, d] = w.cols; for (const x of [-74, 74]){ g.fillStyle = Brush.grad(g, x - 4, 0, x + 4, 0, [0, '#565a84'], [.35, '#f4f5ff'], [1, '#565a84']); g.fillRect(x - 3.5, -90, 7, 90); }
    this.velvet(g, -126, -56, 126, -56, 30, mixRgb(b, [120, 0, 60], .3)); this.pole(g, -126, 58); this.pole(g, 126, 58);
    const p = Brush.round(-112, -152, 224, 76, 32); Brush.drop(g, p, Brush.grad(g, 0, -152, 0, -76, [0, '#2c1450'], [1, '#12061f']), 'rgba(4,0,20,.7)', 12, 0, 5); this.neon(g, Brush.round(-107, -147, 214, 66, 28), b, 3.6, 14); this.neon(g, Brush.round(-99, -139, 198, 50, 21), d, 2, 9); g.save(); g.shadowColor = rgba(a); g.shadowBlur = 14 * g.k; Race.sign(g, w, 'VIP', 0, -114, 120, 50, rgba(mixRgb(a, WHITE, .62))); g.restore(); for (const x of [-76, 76]){ const s = this.star(x, -114, 11); g.save(); g.shadowColor = rgba(a); g.shadowBlur = 9 * g.k; g.fillStyle = rgba(mixRgb(a, WHITE, .6)); g.fill(s); g.restore(); }
  },
  post0(g, w){ g.save(); g.scale(1.1, 1.1); this.pole(g, 0, 78); g.restore(); },
  slice(g, w){
    const { W, H, y0, y1 } = w, k = w.U / 50; Race.cut(g, w, () => y0, () => y1 + 2 * k); g.fillStyle = this.chrome(g, y0 - 2 * k, y0 + 2 * k); g.fillRect(0, y0 - 2 * k, W, 3.6 * k); const h = 10 * k; g.fillStyle = this.chrome(g, y1 + k, y1 + k + h); g.fillRect(0, y1 + k, W, h);
    const n = Math.round(W / (22 * k)), d = W / n; for (let i = 0; i < n; i++){ const c = w.cols[1 + i % 3], x = (i + .5) * d, y = y1 + k + h / 2; g.fillStyle = '#1b0c30'; g.beginPath(); g.arc(x, y, 3.3 * k, 0, TAU); g.fill(); stamp(g, c, x, y, 9 * k, .95); g.globalAlpha = 1; g.fillStyle = rgba(mixRgb(c, WHITE, .6)); g.beginPath(); g.arc(x, y, 2.1 * k, 0, TAU); g.fill(); }
    g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i += 2){ g.save(); g.translate((i + .5) * d, y1 + k + h); g.scale(1, .5); stamp(g, w.cols[1 + i % 3], 0, 0, 13 * k, .5); g.restore(); } g.restore();
  }
};
// Disco Night: strings that swoop, a bass in octaves, a guitar through a wah pedal
Band.TUNES.disco = {
  bpm: 118, bar: [4, 4], swing: .06, seed: 3, room: [1.5, 2.6, .014], echo: [.75, .28, 3000], pump: .3, air: 1.5, chime: 'glock', chimeAt: 79, gain: 0.744,
  form: 'I A A2 B B2 C B2', loop: 1, board: 'B A2 C B2', party: 'B', lead: 'st', enter: ['bs pd', 'dr.h dr.t dr.q dr.w', 'wa dr.k', 'rh hi', 'dr'],
  band: {
    fl: ['flute', 1.15, .12, .22, .12], st: ['strings', .602, 0, .3, 0, { leg: .99 }], hi: ['strings', .56, 0, .3, 0, { up: 12 }], br: ['brass', .529, -.12, .2], rh: ['rhodes', .183, -.28, .14, 0, { at: [55, 74], loose: .006 }],
    wa: ['wah', .262, .42, .08, 0, { at: [60, 77], wah: [1, 1250, 1.5], loose: .004 }], bs: ['finger', .577, 0, .02, 0, { lo: 31, loose: .003, duck: 1 }], pd: ['strings', .189, 0, .3, 0, { at: [62, 80], duck: 1 }], tr: ['tremolo', .31, 0, .3, 0, { at: [64, 82] }],
  },
  kit: { k: ['kick', .452], s: ['snare', .666, .04, .1], c: ['clap', .454, -.06, .2], h: ['hat', .264, .3], o: ['open', .151, .25], t: ['tamb', .221, -.35, .06], q: ['conga', .202, -.45, .14], w: ['congaLo', .192, -.4, .14], z: ['crash', .222, .2, .16], m: ['tom', .204, .2, .12], n: ['tomLo', .168, -.2, .12], y: ['swell', .3, 0, .1] },
  grooves: {
    four: { k: 'x...x...x...x...', c: '....x.......x...', s: '....o.......o...', o: '..x...x...x...x.', h: 'x.gxx.gxx.gxx.gx', t: 'o.x.o.x.o.x.o.x.' },
    cong: { q: '..o.x.o...o.xx..|..o.x.o...o.x.o.', w: '......x.......xx|......x...x.....' },
    fill: { k: 'x...x...x...x...', s: '....x...x.xxxxXX', o: '..x...x.........', m: '........x.x.....', n: '............x.x.', c: '....x...........' },
    tada: { k: 'x..xx.x.........', z: 'x.....x.........', s: '...xx.X.........', t: 'x..xx.x.........' },
    count: { k: 'x...x...|x...x...|x...x...|x...x...|x.x.x.x.|X.......', h: 'xoxoxoxo|xoxoxoxo|xoxoxoxo|xoxoxoxo|xoxoxoxo|........', c: 'x.......|x.......|x.......|x.......|x...x...|........', s: '........|........|....g.g.|g.g.g.o.|oooxxxXX|........', z: '........|........|........|........|........|X.......' },
    roll: { n: 'x...x...x...x...x...x...x...x...', m: '..x...x...x...x...x...x...x...x.', s: 'gggggggggggggggggggggggggggggggg' },
    steps: { k: 'xx', s: 'xx', m: 'x.', n: '.x' },
  },
  parts: {
    I: { ch: 'Am9 | D13 | Am9 | E7#9', bs: '=1.8.1.8.1.8.1.8.|1.8.1.8.1.8.5.a.', wa: '#x.gxg.xg.xgxg.xg', rh: '#x--...x-..x-....', dr: 'four+cong', st: '-.16|-.16|e5.12 g5.4|g#5.1 a b c6 d e f# g# b.8', crash: 1, fill: 'fill' },
    A: { ch: 'Am9 | D13 | GM9 | CM9 | F#h | B7b9 | Em9 | E7#9', fl: '-.2 e5.2 g a\' -.2 g5.2 e.4 | -.2 f#5.2 e d\' -.2 b4.2 d5.4 | -.2 d5.2 g a\' -.2 b5.2 a g | e5.6 d.2 b4.4 -.4 | -.2 a5.2 f# a\' -.2 c6.2 a5.4 | -.2 b5.2 a f#\' -.2 d#5.2 f#.4 | g5.6 f#.2 e.4 b4.4 | -.2 g#4.2 b d5 g.4\' -.4',
      bs: '=1.8.1.8.1.8.1.8.|1.8.1.8.1.8.5.a.', wa: '#x.gxg.xg.xgxg.xg', rh: '#..x-..x-....x-..|..x-..x---......', dr: 'four', crash: 1 },
    A2: { of: 'A', st: '-.16 | -.8 a4.1 b c5 d e f# g a | b5.12 a.4 | g5.16 | -.16 | -.8 f#4.1 g a b c5 d# f# a | b5.12 g.4 | g#5.1 a b c6 d e f# g# b.4\' -.4', dr: 'four+cong', fill: 'fill' },
    B: { ch: 'FM7 | G | Em7 | Am7 | Dm7 | G9sus | CM9 | E7#9', st: 'a5.6 c6.6 a5.4 | b5.6 d6.6 b5.4 | g5.6 b5.6 d6.4 | c6.12 b5.2 a | f5.6 a5.6 c6.4 | c6.6 a5.6 g5.4 | g5.2 e g b d6.8 | e5.1 f# g# a b c6 d e g#5.4\' e6.4\'',
      br: '#x..x......x.x...|x..x........xx..|x..x......x.x...|x..x............|x..x......x.x...|x..x........xx..|x..x............|..............xx', bs: '=1.8.1.8.1.8.1.8a', wa: '#x.gxg.xg.xgxg.xg', rh: '#x-----x-----x---', dr: 'four+cong', crash: 1 },
    B2: { of: 'B', hi: 'a5.6 c6.6 a5.4 | b5.6 d6.6 b5.4 | g5.6 b5.6 d6.4 | c6.12 b5.2 a | f5.6 a5.6 c6.4 | c6.6 a5.6 g5.4 | g5.2 e g b d6.8 | -.8 g#5.4\' e6.4\'', fl: '-.12 c6.1 a5 g f | -.12 d6.1 b5 a g | -.12 d6.1 b5 g e | -.4 e6.1 d c b5 a g e.2 c5.4 | -.12 c6.1 a5 g f | -.12 c6.1 a5 g d | -.8 g5.1 a b d6 e.4 | -.16', fill: 'fill' },
    C: { ch: 'Am7 | % | D9 | % | Am7 | % | D9 | E7#9', br: 'a4.1\' -.1 a4.1 c5 -.2 d5.2\' -.2 e5.2 g\' -.2 | -.16 | a5.1\' -.1 g5.1 e -.2 d5.2\' -.2 c5.2 d\' -.2 | -.16 | a4.1\' -.1 a4.1 c5 -.2 d5.2\' -.2 e5.2 g\' -.2 | -.16 | f#5.2 a c6\' -.2 a5.2 c6 d.4 | e6.6^ -.2 b5.2\' g#\' e.4\'',
      bs: '=1..1.18...1.8.7.|1..1.18.5.6.8.a.', wa: '#x.gxg.xg.xgxg.xg', rh: '#................|x-..x-.x..x-....', pd: '%', dr: 'four+cong', fill: 'fill', gain: { pd: 1 } },
    T: { ch: 'Am9 | D9 | FM7 | E7#9 | Am9 | D9 | FM7 G | E7#9', bs: '=1..1..8...1.5.a.|1..1..8.1.8.7.a.', wa: '#g..gg.gg..gg.gg.|g..gg.gg..gg.xg.', rh: '#...x-..x-.......|...x-..x-...x-..', pd: '%', hi: 'e5.2 -.6 e5.2 -.6 | f#5.2 -.6 f#5.2 -.6 | a5.2 -.6 a5.2 -.6 | g#5.2 -.2 b.2 -.2 d6.2 -.2 e.2 -.2 | g5.2 -.6 e5.2 -.6 | a5.2 -.6 f#5.2 -.6 | c6.2 -.6 b5.2 -.6 | b5.2 -.2 d6.2 -.2 e.2 -.2 g#.2 -.2', dr: 'four+cong' },
    K: { bar: [2, 4], ch: 'Am7 | Bh | CM7 | Dm7 | E7#9 | E7#9', bs: '=1.8.1.8.', br: '#X...x...', hi: 'a5.8 | b5.8 | c6.8 | d6.8 | g#5.1 a b c6 d e f# g# | b6.4 -.4', wa: '#x.gxx.gx', dr: 'count' },
    H: { bar: [4, 8], ch: 'E7#9', tr: '#x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-', bs: '=1...1...1...1...1...1...1...1...', dr: 'roll' },
    R: { ch: 'C69:1 G9sus:1 C69:2', br: '#X..xx.X-------..', st: 'g5.1 a b c6 d e f.2 g.4 ~.4', bs: '=1..11.1-------..', rh: '#x..xx.x-------..', dr: 'tada' },
    O: { ch: 'FM7 | E7#9', bar: [2, 4], st: 'e6.1 d# d c# c b5 a# a | g#5.6 -.2', br: '-.8 | b4.4^ -.4', bs: '=........|1---....' },
    P: { bar: [2, 1], ch: 'FM7:1 G9sus:1', br: '#XX', bs: '=11', dr: 'steps' },
    W: { ch: 'CM9 | FM9 G13 | CM9 | Bh E7#9', st: 'g5.4 e.2 g b.4 d6.4 | c6.4 a5.2 c6 b5.4 d6.4 | e6.4 d.2 b5 g.8 | f5.1 a b d6 e f# g# b g#5.4\' e6.4\'', br: '#X..x..X...X.....|X..x..X...X.....|X..x..X...X..X..|X.......X...X...', bs: '=1.8.1.8.1.8.1.8.', rh: '#x-----x-----x---', wa: '#x.gxg.xg.xgxg.xg', dr: 'four+cong', crash: 1, fill: 'fill' },
    X: { ch: 'Am7 | FM7 | G | E7#9', bs: '=1.8.1.8.1.8.1.8.', st: 'a5.2\' a\' -.2 a5.2 c6.4 b5.2 a | a5.2\' a\' -.2 a5.2 c6.4 d.2 c | b5.2\' b\' -.2 b5.2 d6.4 e.2 d | g#5.2 b d6 e g.4 e.4', br: '#x..x..x.........|x..x..x.........|x..x..x.........|x..x..x...x.x...', wa: '#x.gxg.xg.xgxg.xg', dr: 'four+cong', fill: 'fill' },
  },
};
// the vote chart
Object.assign(SKINS.disco, {
  // the lights of an equaliser
  bar(g, s){ const B = Brush, { w, h, u } = s, dim = s.state === 'dim', win = s.state === 'win', c = dim ? mixRgb(s.c, [52, 30, 84], .66) : s.c, W = 56 * u, x = w / 2 - W / 2, t = 9.4 * u, n = Math.max(1, Math.round((h + 1) / t)); g.fillStyle = 'rgba(14,4,30,.72)'; g.fill(B.round(x - 5 * u, -5 * u, W + 10 * u, h + 20, 5 * u)); g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 1 * u; g.stroke(B.round(x - 5 * u, -5 * u, W + 10 * u, h + 20, 5 * u)); for (let i = 0; i < n; i++){ const y = h - (i + 1) * (h / n), k = n > 1 ? i / (n - 1) : 1, col = win ? mixRgb(c, [255, 255, 255], k ** 3 * .6) : c, p = B.round(x, y + 1 * u, W, h / n - 2.4 * u, 2 * u); g.save(); if (!dim){ g.shadowColor = rgba(col, .9); g.shadowBlur = (win ? 9 : 6) * u * g.k; } g.fillStyle = B.grad(g, x, 0, x + W, 0, [0, B.shade(col, -.18)], [.5, B.shade(col, dim ? .1 : .35)], [1, B.shade(col, -.22)]); g.fill(p); g.restore(); g.fillStyle = `rgba(255,255,255,${dim ? .12 : .5})`; g.fillRect(x + 3 * u, y + 2 * u, W - 6 * u, 1.1 * u); } },
  foot(g, s){ const B = Brush, { w, u, fh } = s, dim = s.state === 'dim', c = dim ? mixRgb(s.c, [52, 30, 84], .5) : s.c, W = 82 * u, p = B.round(w / 2 - W / 2, 0, W, fh, 4 * u); B.drop(g, p, '#0e0620', 'rgba(8,0,20,.6)', 6 * u, 0, 2.6 * u); g.fillStyle = B.grad(g, 0, 0, 0, fh, [0, '#5a4a78'], [.07, '#2b1f44'], [1, '#150c28']); g.fill(p); B.rub(g, p, 'metal', .7, 'soft-light', 1); for (const d of [-1, 1]) for (const e of [0, 1]){ g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(w / 2 + d * (26 + e * 7) * u - 1 * u, fh * .2, 2 * u, fh * .6); g.fillStyle = '#d9d3ea'; g.fillRect(w / 2 + d * (26 + e * 7) * u - 2.6 * u, fh * (.3 + ((s.i * 3 + e * 2 + d) % 4 + 1) * .08), 5.2 * u, 3 * u); }
    const r = fh * .39, y = fh * .5; g.fillStyle = '#08030f'; g.beginPath(); g.arc(w / 2, y, r * 1.1, 0, TAU); g.fill(); g.fillStyle = B.ball(g, w / 2, y, r, [0, B.shade(c, .4)], [.6, c], [1, B.shade(c, -.3)]); g.beginPath(); g.arc(w / 2, y, r * .96, 0, TAU); g.fill(); B.mark(g, s, m => { g.fillStyle = textOn(rgbToHex(...c)); g.fill(m); }, w / 2, y, r * .6); }
});
// a question in the builder's row
Object.assign(SKINS.disco, {
  // a single in its sleeve; the one you're at is on its way to the turntable
  card(g, s){
    const B = Brush, q = sceneRand(s.seed + 19), { w, h, u, c } = s, H = h - 3 * u, p = B.round(0, 0, w, H, 2.6 * u), cream = [255, 244, 222], lo = B.shade(c, -.3), R = 54 * u, cy = s.here ? 39 * u : 51 * u;
    if (s.here){ g.save(); g.globalCompositeOperation = 'lighter'; stamp(g, c, w / 2, h * .4, w * .62, .6); g.restore(); g.globalAlpha = 1; } g.save(); g.shadowColor = 'rgba(10,0,24,.7)'; g.shadowBlur = 5 * u * g.k; g.fillStyle = '#0d0a12'; g.beginPath(); g.arc(w / 2, cy, R, 0, TAU); g.fill(); g.restore(); this.record(g, w / 2, cy, R, s.cols[2]);
    B.drop(g, p, rgba(c), 'rgba(12,0,28,.7)', 8 * u, 0, 4 * u); g.save(); g.clip(p); g.fillStyle = rgba(c); g.fillRect(0, 0, w, H); g.fillStyle = rgba(lo); const X = 20 * u, Y = H * .5, L = w * 1.2; for (let i = 0; i < 14; i++){ const a = i / 14 * TAU + .1, b = a + TAU / 28; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(a) * L, Y + Math.sin(a) * L); g.lineTo(X + Math.cos(b) * L, Y + Math.sin(b) * L); g.fill(); } g.restore();
    const lab = B.round(41 * u, 8 * u, w - 49 * u, H - 16 * u, 9 * u); B.drop(g, lab, rgba(cream), 'rgba(20,0,30,.4)', 2.6 * u, 0, 1.2 * u); for (const [k, col] of [[2.4, s.cols[2]], [5, s.cols[3]]]){ g.strokeStyle = rgba(col); g.lineWidth = 1.5 * u; g.stroke(B.round((41 + k) * u, (8 + k) * u, w - (49 + 2 * k) * u, H - (16 + 2 * k) * u, (9 - k) * u)); }
    B.drop(g, B.circle(X, Y, 15 * u), rgba(cream), 'rgba(20,0,30,.45)', 3 * u, 0, 1.4 * u); g.strokeStyle = rgba(lo); g.lineWidth = 1.6 * u; g.beginPath(); g.arc(X, Y, 12.4 * u, 0, TAU); g.stroke(); if (s.cover) cardStar(g, X, Y, 9 * u, '#3a1a4e');
    B.rub(g, p, 'paper', .3, 'multiply', 1, 1, q() * 99, q() * 99); B.inside(g, p, 'rgba(255,255,255,.55)', 1.2 * u, 0, 1.2 * u); B.inside(g, p, 'rgba(20,0,30,.5)', 3 * u, -1 * u, -1.6 * u); g.fillStyle = 'rgba(12,0,24,.6)'; g.fillRect(3 * u, 0, w - 6 * u, 1.5 * u);
  }
});
}
Pack.here.add('looks/disco.big.js');
