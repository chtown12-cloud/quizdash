/* Under the Sea, on the big screen only: the last lap, the tune, the vote chart, the builder's cards */
"use strict";
{
/* Under the Sea: a treasure dive. The divers are let down on their lines to
   a chest on the sea bed, whoever does better goes deeper, and whoever has to
   leave is hauled back up to the boat. The lid opens for the last one, and the
   crown was inside all along. Between questions they walk to that same chest */
RACE.deepsea = {
  show: true, live: true, lively: true, goal: 1.1,
  say: {
    title: { solo: ['The treasure dive', 'There is gold down there', 'Last dive of the day', 'Deep, deeper, treasure'], pairs: ['Treasure dive, two up at a time', 'The dive. They surface in pairs.'], photo: ['Every hand on the treasure', 'They reach the chest together'] },
    sub: { solo: n => [`${n} divers, one treasure chest`, `${n} left in the deep`, `${n} divers and not much air`], pairs: n => [`${n} down there. Two come up each round.`, `${n} divers, and soon far fewer`], photo: n => [n > 2 ? `All ${n} at the chest at once` : 'Both at the chest at once', 'Nobody lets go of the lid'] }
  },
  y0: .44, wide: 40, shade: 'rgba(0,24,44,.4)', hitch: [-32, -44], head: [0, -88], name: { h: 1.66, pad: 2.1 },
  // ── The dive ──
  set(w){ const { W, H } = w; w.s = Math.min(w.s, H * .08); w.d0 = w.top + w.s * 2.3; w.d1 = H * (w.small ? .8 : .88); w.ark = { x: W / 2, y: H * .955, s: Math.min(H / 390, W / 300) }; w.night = w.dark ? mixRgb(w.cols[0], [2, 10, 30], .6) : w.cols[0]; },
  foot(r, w){ const on = r === w.hero ? sstep(0, 1, w.end) : 0; r.sx = lerp(r.hx, w.ark.x, on); return lerp(lerp(w.d0, w.d1, Math.min(1, r.lv)) + Math.sin(w.T * 1.3 + r.p) * w.s * .09, w.ark.y - 31 * w.ark.s, on); },
  world(P, w){ if (w.show) P.lamp = 0; },      // (they hold their lamps in their hands)
  // the line goes up to the boat, out of sight long before it gets to the words
  hose(c, r, w, x, y, pull){
    const k = w.k, top = y - w.s * 2.04, x0 = r.hx + (w.W / 2 - r.hx) * .14, p = new Path2D(), n = 20; if (top < w.H * .2) return; for (let i = 0; i <= n; i++){ const v = i / n, Y = lerp(top, w.H * .12, v); p.lineTo(lerp(x, x0, v) + (Math.sin(Y / k * .017 + w.T * 1.3 + r.p) * 12 + Math.sin(Y / k * .041 - w.T * .9) * 4) * k * Math.sin(v * Math.PI) * (1 - pull), Y); }
    const fade = (q, a) => Brush.grad(c, 0, w.H * .2, 0, w.H * .36, [0, rgba(q, 0)], [1, rgba(q, a)]), col = mixRgb(r.col, [120, 70, 30], .3); for (const [q, wd, a, o] of [[mixRgb(col, [0, 8, 24], .75), 6.4, .8, 0], [col, 4.2, 1, 0], [mixRgb(col, WHITE, .6), 1.2, .8, -1.1]]){ c.save(); c.translate(o * k, 0); c.strokeStyle = fade(q, a); c.lineWidth = wd * k; c.stroke(p); c.restore(); }
  },
  diver(c, r, w, x, y, show = 1, o = {}){
    const s = w.s, h = s * 2.04, won = r === w.hero ? w.end : 0, tilt = (Math.sin(w.T * .9 + r.p) * .06 + r.lean * (r.lane % 2 ? -.16 : .16)) * (1 - won); c.save(); c.translate(x, y - h); c.rotate(tilt); if (show < 1) c.globalAlpha = show;
    const a = Race.person(c, r, 0, h, s, { hop: .03, leap: 0, show, ...o }); c.restore(); return { fx: x + a.fx, fy: y - h + a.fy, fs: a.fs, cap: a.cap };
  },
  // a torch each, on the chest
  torch(c, r, w, x, y, v){ if (v < .02) return; const X = w.ark.x, Y = w.ark.y - 34 * w.ark.s, x0 = x, y0 = y - w.s * .8; c.globalCompositeOperation = 'lighter'; Stage.beam(c, x0, y0, Math.atan2(Y - y0, X - x0), Math.max(w.s, Math.hypot(X - x0, Y - y0)) * 1.04, w.s * 1.05, mixRgb([255, 240, 190], r.col, .22), v); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; },
  chest(c, box, t, open, party){ const S = LIVE.deepsea; if (S) S.drawChest({ ctx: c, chest: box, t, prog: .7 + .3 * open, party, boost: 0 }, 1); },
  back(c, w){
    const b = w.ark, on = w.crossed ? w.calm ? 1 : sstep(0, .55, w.t - w.crossed) : 0; Race.dusk(c, w.night, .1, [], .74); Race.lay(c); c.globalCompositeOperation = 'lighter'; stamp(c, [255, 200, 90], b.x, b.y - 36 * b.s, (105 + 60 * w.end + 14 * w.kick) * b.s, .34 + .1 * w.kick + .2 * w.end); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    for (const r of w.riders) if (!r.out) this.torch(c, r, w, r.sx, r.y - (1 - r.in) * w.H * .5, .34 * r.in * (r === w.hero ? 1 - w.end : 1));
    if (on > 0){ c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) Stage.beam(c, b.x, b.y - 30 * b.s, -Math.PI / 2 + (i - 4) * .3 + Math.sin(w.T * .5 + i * 1.7) * .06, w.H * (.95 - Math.abs(i - 4) * .05), w.H * (.05 + (i % 3) * .022), [255, 214, 120], on * (.3 + .12 * Math.sin(w.T * 1.7 + i * 2.4))); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
    this.chest(c, b, w.T, lerp(.16 + .1 * w.kick, 1, on), .04 * on);
  },
  act(c, r, w){
    const x = r.sx, y = r.y - (1 - r.in) * w.H * .55, a = sstep(w.H * .16, w.H * .34, y - w.s * 1.2); if (a < .01) return; this.hose(c, r, w, x, y, 0); const q = this.diver(c, r, w, x, y, a); if (r !== w.hero || !w.crossed) return;
    // the crown comes up out of the gold
    const u = w.calm ? 1 : sstep(.1, .75, w.t - w.crossed), e = q.fs * .62, X = lerp(w.ark.x - 26 * w.ark.s, q.fx, u), Y = lerp(w.ark.y - 40 * w.ark.s, q.fy - q.fs * .5 - e * (q.cap || .74), u) - Math.sin(u * Math.PI) * w.s * .9; c.save(); c.globalAlpha = clamp01(u * 5); c.translate(X, Y + e / 2); c.rotate((1 - u) * -1.1); c.drawImage(Living.emo('👑'), -e / 2, -e / 2, e, e); c.restore();
  },
  // a tug at the line, and up they go
  gone(c, r, w, u){ const v = Math.max(0, u - .2), y = r.y + Math.sin(Math.min(1, u / .2) * Math.PI) * 9 * w.k - (260 * v + 1500 * v * v) * w.k, a = sstep(w.H * .16, w.H * .34, y - w.s * 1.2); if (a < .01) return; this.hose(c, r, w, r.sx, y, sstep(0, .2, u)); this.diver(c, r, w, r.sx, y, a, { sag: .55, joy: .35 }); },
  // whoever stands in the treasure stands behind the front of the box
  front(c, w){ if (!w.hero || w.end < .5) return; const b = w.ark; c.save(); c.globalAlpha = sstep(.5, .8, w.end); c.translate(b.x, b.y); c.rotate(-.06); c.scale(b.s, b.s); c.drawImage(Living.sprite('box', 80, 34, () => {}), -40, -32, 80, 34); c.restore(); },
  // (where there is little room the names hang on the lines, clear of everybody)
  plateAt(r, w){ const on = r === w.hero ? sstep(0, 1, w.end) : 0; return [lerp(w.small ? r.hx : r.sx, r.sx, on), lerp(w.small ? w.H * .245 : r.y + w.fs * 1.45, w.ark.y + w.fs * .5, on)]; },
  air(w, x, z, n, o = {}){ for (let i = 0; i < n && w.bits.length < 360; i++) w.bits.push({ x: x + (Math.random() - .5) * w.s * .7, z: z + (Math.random() - .5) * w.s * .5, vx: (Math.random() - .5) * 40, vy: -50 - Math.random() * 70, up: 0, g: -70, r: (1.6 + Math.random() ** 2 * 6) * w.k, life: 0, max: .9 + Math.random() * 1.3, seed: Math.random(), a: 0, va: 0, ...o }); },
  step(w){ if (w.calm) return; for (const r of w.riders){ if (r.in < .6 || r.out && r.u > .9) continue; if (Math.random() < w.f * (r.out ? 60 : 5 + Math.abs(r.vx) * 60)) this.air(w, r.sx + (r.lane % 2 ? .62 : -.62) * w.s, r.y - w.s * 1.7 - (r.out ? 1500 * Math.max(0, r.u - .2) ** 2 * w.k : 0), r.out ? 2 : 1); } if (Math.random() < w.f * 4) this.air(w, w.ark.x + (Math.random() - .5) * 60 * w.ark.s, w.ark.y - 32 * w.ark.s, 1); },
  sent(w, r){ if (!w.calm) this.air(w, r.sx, r.y - w.s, 26, { vy: -40 }); },
  won(w){
    const L = Living.w, b = w.ark; if (w.calm || !L || L.calm) return; if (LIVE.deepsea.flare && L.bubbles) LIVE.deepsea.flare(L); this.air(w, b.x, b.y - 40 * b.s, 40, { g: -160, under: true });
    for (let i = 0; i < 100; i++){ const a = -Math.PI / 2 + (Math.random() - .5) * 2.5, v = 240 + Math.random() * 900; w.bits.push({ x: b.x + (Math.random() - .5) * 56 * b.s, z: b.y - 34 * b.s, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 1.9, up: 0, g: 330, r: (3.6 + Math.random() * 3.4) * w.k, life: 0, max: 1.8 + Math.random() * 1.6, seed: Math.random(), a: Math.random() * TAU, va: 4 + Math.random() * 8, coin: i % 8 ? 1 : 2, under: i % 4 > 0 }); }
  },
  coin(c, x, y, r, a, pearl){
    if (pearl){ c.drawImage(Living.sprite('pearl', 24, 24, g => { g.fillStyle = Brush.ball(g, 12, 12, 11, [0, '#ffffff'], [.5, '#f3e9ee'], [1, '#a99ab8']); g.beginPath(); g.arc(12, 12, 10.6, 0, TAU); g.fill(); }), x - r, y - r, r * 2, r * 2); return; }
    const q = Math.max(.16, Math.abs(Math.cos(a))); c.fillStyle = '#a86a10'; c.beginPath(); c.ellipse(x + r * .2 * (1 - q), y + r * .1, r * q, r, 0, 0, TAU); c.fill(); c.fillStyle = Math.cos(a) > 0 ? '#ffd75e' : '#f3b833'; c.beginPath(); c.ellipse(x, y, r * q * .94, r * .94, 0, 0, TAU); c.fill(); c.strokeStyle = '#fff0ae'; c.lineWidth = r * .16; c.beginPath(); c.ellipse(x, y, r * q * .62, r * .62, 0, 0, TAU); c.stroke();
  },
  // ── Over the sand to the chest ──
  weed(g, x, base, h, col, q, bend = 1){ const n = 3 + Math.floor(q() * 3); for (let i = 0; i < n; i++){ const l = h * (.5 + q() * .5), b = (q() - .5) * h * .4 * bend, wd = 3 + h * .05, x0 = x + (i - n / 2) * wd * 1.2; g.fillStyle = Brush.grad(g, 0, base, 0, base - l, [0, mixRgb(col, BLACK, .45)], [1, col]); g.beginPath(); g.moveTo(x0 - wd / 2, base); g.bezierCurveTo(x0 - wd + b * .2, base - l * .4, x0 + b * 1.4 - wd * .4, base - l * .7, x0 + b, base - l); g.bezierCurveTo(x0 + b * 1.4 + wd * .6, base - l * .7, x0 + wd + b * .2, base - l * .4, x0 + wd / 2, base); g.fill(); } },
  coral(g, x, base, s, col, kind, q){
    const dk = mixRgb(col, [20, 8, 60], .5), lt = mixRgb(col, WHITE, .35);
    if (kind === 0){ const twig = (x, y, a, l, wd) => { const x1 = x + Math.cos(a) * l, y1 = y + Math.sin(a) * l; g.strokeStyle = rgba(dk); g.lineWidth = wd + 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = rgba(col); g.lineWidth = wd; g.stroke(); g.strokeStyle = rgba(lt, .7); g.lineWidth = wd * .25; g.beginPath(); g.moveTo(x - wd * .2, y); g.lineTo(x1 - wd * .2, y1); g.stroke(); if (l > s * .13) for (const d of [-.55, .5]) twig(x1, y1, a + d * (.7 + q() * .6), l * .72, wd * .74); }; twig(x, base + 2, -Math.PI / 2, s * .34, s * .12); }
    else if (kind === 1){ for (let i = 0; i < 6; i++){ const h = s * (.4 + q() * .6), x0 = x + (i - 2.5) * s * .19, wd = s * .15; g.fillStyle = Brush.grad(g, x0 - wd / 2, 0, x0 + wd / 2, 0, [0, lt], [.4, col], [1, dk]); g.beginPath(); g.roundRect(x0 - wd / 2, base - h, wd, h + 3, wd / 2); g.fill(); g.fillStyle = rgba(dk); g.beginPath(); g.ellipse(x0, base - h + wd * .32, wd * .3, wd * .18, 0, 0, TAU); g.fill(); } }
    else { g.fillStyle = Brush.ball(g, x, base - s * .3, s * .5, [0, lt], [.5, col], [1, dk]); g.beginPath(); g.ellipse(x, base, s * .5, s * .52, 0, Math.PI, 0); g.fill(); g.strokeStyle = rgba(dk, .55); g.lineWidth = s * .035; for (let i = 0; i < 9; i++){ g.beginPath(); const a = Math.PI * (1.08 + i / 9 * .86); for (let j = 0; j < 7; j++) g.lineTo(x + Math.cos(a + Math.sin(j * 2.2 + i) * .06) * s * .5 * j / 6.4, base + Math.sin(a) * s * .52 * j / 6.4); g.stroke(); } }
  },
  ground(g, L, D, w){
    const q = sceneRand(9), U = w.U / 100, sand = mixRgb([226, 200, 142], w.cols[0], .14), dk = mixRgb(sand, w.cols[0], .5), lt = mixRgb(sand, [255, 250, 220], .5); g.fillStyle = rgba(sand); g.fillRect(0, 0, L, D);
    // ripples left by the current
    for (let y = -10; y < D + 10; y += (7 + y / D * 6) * U){ const a = 3 * U + q() * 3, n = 9 + Math.floor(q() * 9), p = q() * TAU, line = d => { g.beginPath(); for (let x = 0; x < L + 14; x += 14) g.lineTo(x, y + d + Math.sin(x / L * TAU * n + p) * a + Math.sin(x / L * TAU * 31 + p * 2) * a * .3); g.stroke(); }; g.lineWidth = 2.6 * U; g.strokeStyle = rgba(dk, .3); line(0); g.strokeStyle = rgba(lt, .5); g.lineWidth = 1.6 * U; line(-2.6 * U); }
    // light through the waves
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 230; i++){ const x = q() * L, y = q() * D, s = (12 + q() * 26) * U; Race.round(g, L, x, s * 2, g => { g.strokeStyle = `rgba(170,240,230,${.05 + q() * .1})`; g.lineWidth = 1.5 + q() * 2.5; g.beginPath(); g.ellipse(0, y, s, s * .42, (q() - .5) * .6, q() * 6, q() * 6 + 3); g.stroke(); }); } g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 150; i++){ const x = q() * L, y = D * (.06 + q() * .92), s = (2 + q() ** 3 * 10) * U; Race.round(g, L, x, s * 2, g => { g.fillStyle = rgba(dk, .5); g.beginPath(); g.ellipse(s * .3, y + s * .4, s * 1.1, s * .45, 0, 0, TAU); g.fill(); const c = mixRgb(sand, i % 3 ? [120, 110, 120] : [250, 236, 214], .5); g.fillStyle = Brush.ball(g, 0, y, s, [0, mixRgb(c, WHITE, .5)], [1, mixRgb(c, BLACK, .35)]); g.beginPath(); g.ellipse(0, y, s, s * .62, 0, 0, TAU); g.fill(); }); }
    for (let i = 0; i < 16; i++){ const x = (i + q() * .8) / 16 * L, y = D * (.12 + q() * .84), s = (9 + q() * 8) * U, col = [[255, 122, 92], [255, 212, 94], [244, 170, 190], [240, 232, 220]][i % 4], rot = q() * TAU; Race.round(g, L, x, s * 2, g => { g.save(); g.translate(0, y); g.scale(1, .62); g.rotate(rot); g.fillStyle = 'rgba(0,30,50,.3)'; g.strokeStyle = rgba(mixRgb(col, [60, 20, 40], .45)); g.lineWidth = 1.4; if (i % 2){ const p = Brush.loop(Array.from({ length: 10 }, (_, j) => { const a = j / 10 * TAU, r = j % 2 ? s * .42 : s * 1.15; return [Math.cos(a) * r, Math.sin(a) * r]; })); g.save(); g.translate(2, 4); g.fill(p); g.restore(); g.fillStyle = Brush.ball(g, 0, 0, s, [0, mixRgb(col, WHITE, .45)], [1, col]); g.fill(p); g.stroke(p); } else { g.fillStyle = Brush.ball(g, 0, 0, s, [0, mixRgb(col, WHITE, .6)], [1, col]); g.beginPath(); g.moveTo(0, s * .6); for (let j = 0; j <= 8; j++){ const a = Math.PI * (1 + j / 8); g.lineTo(Math.cos(a) * s * (j % 2 ? 1 : .9), Math.sin(a) * s * (j % 2 ? .95 : .85)); } g.closePath(); g.fill(); g.stroke(); g.beginPath(); for (let j = 1; j < 8; j++){ const a = Math.PI * (1 + j / 8); g.moveTo(0, s * .5); g.lineTo(Math.cos(a) * s * .85, Math.sin(a) * s * .8); } g.stroke(); } g.restore(); }); }
  },
  light(g, w){ const { W, H, y0, cols } = w, b = cols[0]; g.fillStyle = Brush.grad(g, 0, y0, 0, H, [0, rgba(mixRgb(b, [40, 160, 186], .38), .92)], [.1, rgba(mixRgb(b, [30, 130, 160], .3), .5)], [.4, rgba(b, .06)], [1, rgba(mixRgb(b, [0, 12, 40], .5), .38)]); g.fillRect(0, y0, W, H - y0); const q = g.createRadialGradient(W / 2, H * .7, W * .2, W / 2, H * .7, W * .66); q.addColorStop(0, rgba(b, 0)); q.addColorStop(1, rgba(mixRgb(b, [0, 10, 36], .6), .5)); g.fillStyle = q; g.fillRect(0, y0, W, H - y0); },
  flag(g, r, w, W, H){
    const col = r.col, p = w.show ? Brush.poly([[0, 1], [W, 1], [W - 7, H / 2], [W, H - 1], [0, H - 1], [7, H / 2]]) : Brush.poly([[W + 2, 1], [-4, 2], [6, H / 2], [-4, H - 2], [W + 2, H - 1]]); Brush.drop(g, p, rgba(col), 'rgba(0,20,44,.5)', 4, 0, 2); g.save(); g.clip(p); Brush.rub(g, p, 'paper', .25, 'multiply'); g.fillStyle = 'rgba(255,250,232,.92)'; g.fillRect(-6, 0, W + 9, 2.6); g.fillRect(-6, H - 2.6, W + 9, 2.6); g.fillRect(W - 5, 0, 8, H); g.fillStyle = Brush.grad(g, 0, 0, W, 0, [0, 'rgba(0,20,50,.18)'], [.3, 'rgba(255,255,255,.1)'], [.6, 'rgba(0,20,50,.12)'], [1, 'rgba(255,255,255,.08)']); g.fillRect(-6, 0, W + 9, H); g.restore(); return { bg: rgbToHex(...col.map(Math.round)) };
  },
  rope(c, r, w, N){ if (w.show) return; c.strokeStyle = '#d9a441'; c.lineWidth = 3; c.beginPath(); c.moveTo(1, -N.H * .75); c.lineTo(3, N.H * .9); c.stroke(); c.fillStyle = '#ffe7a6'; c.beginPath(); c.arc(1, -N.H * .75, 3, 0, TAU); c.fill(); },
  ride(c, r, w){ const go = r.go; if (go > .05) c.rotate(.12 * go); Race.person(c, r, 0, 0, 43, { hop: .03 + Math.abs(Math.sin(r.t * 5.4 + r.p)) * .34 * go }); },
  trail(w, r, dt){ if (Math.random() < dt * (3 + 22 * r.go)) Race.bit(r, { x: r.sx + (Math.random() - .5) * 30 * r.s, up: (62 + Math.random() * 30) * r.s, vx: -10 - Math.random() * 30 * r.go, vy: -20 - Math.random() * 30, g: -80, r: (1.6 + Math.random() * 4) * r.s, deep: 1, max: .5 + Math.random() * .6, over: true }); if (Math.random() < dt * 9 * r.go) Race.bit(r, { x: r.sx - 10 * r.s, up: 1, vx: -20, vy: -16 - Math.random() * 20, g: 14, r: (8 + Math.random() * 10) * r.s, max: .9, col: mixRgb([226, 200, 142], w.cols[0], .3), dust: true }); },
  bit(c, b){
    const y = b.z - b.up; if (b.dust) return stamp(c, b.col, b.x, y, b.r * (1 + b.life * 1.6), .42 * (1 - b.life / b.max)); const a = Math.min(1, (b.max - b.life) * 4); if (b.coin){ c.globalAlpha = a; return this.coin(c, b.x, y, b.r, b.a, b.coin === 2); }
    const x = b.x + Math.sin(b.life * 6 + b.seed * 20) * b.r * .9; c.globalAlpha = a * .32; c.fillStyle = '#c8f4ff'; c.beginPath(); c.arc(x, y, b.r, 0, TAU); c.fill(); c.globalAlpha = a * .9; c.strokeStyle = '#e8fcff'; c.lineWidth = Math.max(.8, b.r * .2); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - b.r * .35, y - b.r * .35, b.r * .24, 0, TAU); c.fill();
  },
  // what has rolled out of it lies right across the way
  line(c, w, X){ const { y0, y1 } = w; for (let i = 0; i < 46; i++){ const v = (i + Race.luck(i, 31) * .9) / 46, y = lerp(y0 + 4, y1 - 2, v), s = Race.at(y) * w.k, x = Race.sx(X, y) + (Race.luck(i, 32) - .5) * w.U * (.5 + .5 * v), p = i % 9 === 4; c.save(); c.translate(x, y); c.scale(1, .56); c.fillStyle = 'rgba(0,20,44,.3)'; c.beginPath(); c.ellipse(1.6 * s, 4 * s, 9 * s, 8 * s, 0, 0, TAU); c.fill(); this.coin(c, 0, 0, (p ? 6 : 8.4) * s, Race.luck(i, 33) * .9, p); c.restore(); } },
  post(g){ const q = sceneRand(4); stamp(g, [255, 206, 90], 0, -70, 150, .5); g.globalAlpha = 1; this.weed(g, -104, 4, 74, [46, 150, 96], q); this.weed(g, 112, 4, 60, [46, 150, 96], q); this.coral(g, 92, 5, 46, [255, 122, 110], 1, q); this.chest(g, { x: 0, y: 2, s: 2.05 }, .9, 1, .04); for (let i = 0; i < 16; i++) this.coin(g, -84 + q() * 168, 2 + q() * 8, 6.6, q() * .9, i % 6 === 0); },
  signLive(c, w){ const t = w.calm ? .6 : w.t; c.fillStyle = '#fff'; c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++){ const v = Math.max(0, Math.sin(t * 1.9 + i * 2.3)) ** 9, x = -56 + i * 23, y = -84 - (i % 3) * 9; if (v < .05) continue; stamp(c, [255, 232, 160], x, y, 20 * v, .8 * v); c.globalAlpha = v; c.fillRect(x - 10 * v, y - .8, 20 * v, 1.6); c.fillRect(x - .8, y - 10 * v, 1.6, 20 * v); } c.restore(); c.globalAlpha = 1; },
  // an anchor somebody once lost
  post0(g){
    const q = sceneRand(14); g.fillStyle = 'rgba(0,20,40,.35)'; g.beginPath(); g.ellipse(6, 0, 40, 8, 0, 0, TAU); g.fill(); g.save(); g.translate(0, -4); g.rotate(.2); const iron = (wd, col, o) => { g.strokeStyle = col; g.lineWidth = wd; g.save(); g.translate(o, o); g.beginPath(); g.moveTo(0, -6); g.lineTo(0, -92); g.moveTo(-22, -78); g.lineTo(22, -78); g.moveTo(-36, -34); g.quadraticCurveTo(-30, -4, 0, -4); g.quadraticCurveTo(30, -4, 36, -34); g.moveTo(10, -101); g.arc(0, -101, 10, 0, TAU); g.stroke(); g.fillStyle = col; for (const d of [-1, 1]){ g.beginPath(); g.moveTo(d * 45, -30); g.lineTo(d * 35, -52); g.lineTo(d * 24, -34); g.fill(); } g.restore(); };
    iron(12, '#1c2c3a', 1); iron(9, '#6d8794', 0); iron(2.4, 'rgba(226,246,250,.75)', -2); g.fillStyle = '#c9743c'; for (let i = 0; i < 16; i++){ g.globalAlpha = .5; g.beginPath(); g.arc((q() - .5) * 8, -q() * 90, 1 + q() * 2.4, 0, TAU); g.fill(); } g.globalAlpha = 1; g.restore(); this.weed(g, 18, 3, 42, [46, 150, 96], q); this.coral(g, -26, 4, 24, [255, 170, 120], 2, q);
  },
  slice(g, w){
    const { W, H, y0, y1 } = w, q = sceneRand(5), k = w.U / 50, b = w.cols[0], lip = x => y1 + 3 * k + Math.sin(x * .013) * 3 + Math.sin(x * .041 + 1) * 1.8, top = x => y0 + Math.sin(x * .011 + 2) * 3 + Math.sin(x * .034) * 2, sand = mixRgb([226, 200, 142], b, .2);
    Race.cut(g, w, top, lip); g.globalCompositeOperation = 'destination-over';
    for (let x = 8; x < W; x += (16 + q() * 34) * k){ const s = (6 + q() * 9) * k; if (q() < .55){ g.save(); g.translate(x, lip(x)); g.scale(1, -1); this.weed(g, 0, 0, s * 1.5, [40, 140, 100], q, .5); g.restore(); } }
    const f = new Path2D(); f.moveTo(-8, y1 - 6); for (let x = -8; x <= W + 8; x += 6) f.lineTo(x, lip(x) + (7 + Math.sin(x * .09) * 1.6 + Math.sin(x * .031) * 2.4) * k); f.lineTo(W + 8, y1 - 6); f.closePath(); g.fillStyle = Brush.grad(g, 0, y1, 0, y1 + 14 * k, [0, mixRgb(sand, b, .35)], [1, mixRgb(sand, [10, 20, 50], .72)]); g.fill(f); g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < W / 16; i++){ const x = q() * W; g.fillStyle = `rgba(20,30,60,${.2 + q() * .3})`; g.beginPath(); g.ellipse(x, lip(x) + (2 + q() * 4) * k, 1.6 * k, k, 0, 0, TAU); g.fill(); }
    for (let i = 0; i < W / 120; i++){ const x = (i + q()) * 120; this.coral(g, x, top(x) + 4, (9 + q() * 8) * k, w.team[i % 5], i % 3, q); }
  }
};
// Under the Sea: slow light from above, and something large that hums
Band.TUNES.deepsea = {
  bpm: 80, bar: [4, 4], swing: .1, seed: 43, room: [3.4, 1.7, .03], echo: [.75, .4, 2400], pump: .15, air: .5, tail: 3.6, chime: 'kalimba', chimeAt: 74, gain: 0.765,
  form: 'I A A2 B A3 B2', loop: 1, board: 'A2 B A3 B2', party: 'B2', lead: 'ld oc', enter: ['bs pd', 'dr.p dr.d', 'rh', 'ka dr.k', 'hp dr'],
  band: {
    ld: ['soft', .628, .08, .32, .24], oc: ['ocarina', 1.11, -.14, .34, .16], rh: ['rhodes', .199, -.26, .2, .1, { at: [54, 72], loose: .01, trem: [1.1, .5, 1] }], hp: ['harp', .421, .3, .34, .1, { at: [59, 78] }], ka: ['kalimba', .414, .4, .24, .26, { at: [66, 83] }], pd: ['pad', .136, 0, .4, 0, { at: [57, 75], sweep: [8, 1700, 1.4, .8] }], bs: ['sub', .835, 0, .02, 0, { lo: 28, loose: .008 }], wh: ['theremin', .365, -.4, .5, .3], tr: ['glass', .297, 0, .4, 0, { at: [58, 78] }],
  },
  kit: { k: ['kick808', .313], r: ['rim', .847, .24, .3, .9, .4], p: ['shaker', .29, -.36, .1], d: ['drop', .44, .34, .3, 1, .4], e: ['drop', .439, -.3, .3, .75, .4], h: ['hatSoft', .511, .26, .14], q: ['congaLo', .2, -.3, .24, .9], w: ['conga', .212, -.24, .24, .9], z: ['crash', .24, 0, .4, .7], n: ['tomLo', .224, -.2, .3, .8], m: ['tom', .274, .2, .3, .8], s: ['swish', .121, 0, .3], y: ['swell', .158, 0, .3], x: ['drop', .3, .1, .2, 1.3], i: ['shaker', .15, 0, .1], g: ['sonar', .146, 0, .4, 1, .3] },
  grooves: {
    drift: { k: 'x.....x...x.....', r: '........x.......', p: 'x.g.x.g.x.g.x.g.', q: '..............x.|............x..x', w: '................|..........x.....' },
    swim: { k: 'x.....x...x.....|x.....x...x..x..', r: '....x.......x...', p: 'x.gxx.gxx.gxx.gx', q: '..x.......x...x.|..x.......x..x.x', w: '......x.........|......x.....x...', h: '..x...x...x...x.' },
    bub: { d: 'x..............o|......x.........|..........x.o...|................', e: '................|x...........o...|................|....x.....o.....' },
    fill: { k: 'x.....x...x.....', r: '....x.......x...', q: '..x.x.......x.x.', w: '......x.x.x.....', p: 'x.gxx.gxx.gxx.gx' },
    tada: { k: 'x...x...x.......', z: '........x.......', d: 'x.x.x.x.........', e: '.x.x.x.x........', q: 'x...x...x.......' },
    dash: { k: 'x...x...x...x...', p: 'xgxgxgxgxgxgxgxg', q: '..x..x..x..x..xx', w: 'x..x..x..x..x...', r: '....x.......x...' },
    roll: { n: 'gggggggggggggggggggggggggggggggg', d: 'x..x..x..x..x..x.x.x.x.x.x.x.x.x', y: 'x...............................' },
    count: { k: 'x.......|x.......|x.......|x.......|x...x...|X.......', g: 'X.......|X.......|X.......|X.......|X.......|X.......', p: 'xoxoxoxo|xoxoxoxo|xoxoxoxo|xoxoxoxo|xxxxxxxx|........', q: '........|........|....g.g.|g.g.g.o.|oooxxxXX|........', z: '........|........|........|........|........|x.......' },
  },
  parts: {
    I: { ch: 'DM9 | E/D | DM9 | GM9', pd: '%', hp: '@0.2.1.3.2.4.3.5.', dr: 'bub', wh: '-.16 | -.16 | a4.8 e5.8_ | d5.12_ -.4' },
    A: { ch: 'DM9 | E/D | Bm11 | GM9 | DM9 | E/D | F#m7 | GM9 A', ld: 'a4.4 c#5.4 f#.8 | e5.6 g#.2 b.8 | a5.6 f#.2 e.8 | d5.4 f#.4 b4.8 | a4.4 c#5.4 f#.4 a.4 | g#5.6 e.2 b4.8 | c#5.6 e.2 a.8 | b5.4 a.4 e.8', rh: '#x-----x---------', bs: '=1-----x.5---1---', hp: '@0.2.1.3.2.4.3.5.', dr: 'drift+bub' },
    A2: { of: 'A', oc: '-.16 | -.8 b4.2 e5 g#.4 | -.16 | -.8 d5.2 f# a.4 | -.16 | -.8 g#4.2 b e5.4 | -.16 | -.8 c#5.2 e a.4', ka: '@..3...5...4...3.', pd: '%', dr: 'swim+bub', fill: 'fill' },
    B: { ch: 'BbM9 | C/Bb | Am7 | D9 | Gm9 | C13 | FM9 | A7sus', oc: 'c6.6 a5.2 f.8 | e5.6 g.2 c6.8 | c6.4 b5.4 g.8 | f#5.6 e.2 a.8 | a5.6 f.2 d.8 | e5.4 a.4 d.8 | g5.6 e.2 c.8 | d5.8 e.8', rh: '#x-----x---x-----', pd: '%', bs: '=1-----5.8---5---', ka: '@0.2.4.2.1.3.5.3.', dr: 'swim' },
    A3: { of: 'A', ld: 'a4.4 c#5.4 f#.8 | e5.6 g#.2 b.8 | a5.6 f#.2 e.8 | d5.4 f#.4 b4.8 | a4.4 c#5.4 f#.4 a.4 | g#5.6 e.2 b4.8 | c#5.6 e.2 a.8 | b5.4 a.4 e.8', ka: '@0.3.2.4.1.3.2.5.', pd: '%', wh: '-.16 | -.16 | a4.8 e5.8_ | d5.16_ | -.16 | -.16 | a4.8 c#5.8_ | b4.12_ -.4', dr: 'swim+bub', fill: 'fill' },
    B2: { of: 'B', ld: '-.8 f4.4 a.4 | -.8 g4.4 e.4 | -.8 e4.4 g.4 | -.8 a4.4 c5.4 | -.8 bb4.4 d5.4 | -.8 bb4.4 a.4 | -.8 a4.4 g.4 | g4.8 b4.8', hp: '@0.2.4.3.5.3.4.2.', dr: 'swim+bub', fill: 'fill' },
    T: { ch: 'Bm9 | % | GM9 | % | Em9 | % | F#7sus | F#7', bs: '=1-----x.1---5---', pd: '%', rh: '#..x---....x-....', ka: '@....3...2...4...', hp: '@0...2...1...3...', wh: '-.16 | -.16 | -.16 | -.16 | b4.8 e5.8_ | d5.12_ -.4 | -.16 | -.16', dr: 'drift+bub' },
    K: { bar: [2, 4], ch: 'Bm | C#h | D | Em | F#7 | F#7', oc: 'f#5.8 | g5.8 | a5.8 | b5.8 | c#6.8 | f#6.8', ka: '@01230123', hp: '@02130213', rh: '#X-------', bs: '=1---1---', dr: 'count' },
    H: { bar: [4, 8], ch: 'F#7', tr: '#x---x---x---x---x---x---x---x---', ka: '@01230123012301230123012301230123', bs: '=1.......1.......1...1...1...1...', dr: 'roll' },
    R: { ch: 'G:1 A:1 DM9:2', hp: 'b4.1 d5 g b a4 c#5 e a d5 f# a c#6 d.4', ka: 'g5.1 b d6 g a5 c#6 e a f#6 a c#7 d.5', rh: '#X---X---X-------', ld: 'b5.4 c#6.4 f#.6 -.2', pd: '#X---X---X-------', bs: '=1---1---1-------', dr: 'tada' },
    O: { bar: [2, 4], ch: 'DM7 | Bb7 | A7 | D', ld: 'c#6.4 bb5.4_ | ab5.4_ g.4_^ | -.8 | -.8', oc: '-.8 | -.8 | e5.3 -.1 c#.3 -.1 | d5.6 -.2', bs: '=........|........|........|1---....' },
    P: { bar: [2, 1], ch: 'G:1 A7sus:1', rh: '#XX', pd: '#XX', hp: 'b5.1 d6', bs: '=11', dr: 'steps' },
    W: { ch: 'DM9 | GM9 | Em9 | A7sus A', oc: 'f#6.6 e.2 d.4 a5.4 | b5.6 d6.2 f#.8 | g6.4 f#.2 d e.4 b5.4 | d6.8 c#.8', ld: 'f#5.8 c#5.8 | d5.8 a5.8 | b5.8 g.8 | g5.8 e.8', ka: '@0.2.4.2.1.3.5.3.', hp: '@0123454321234543', rh: '#x-----x---x-----', pd: '%', bs: '=1-----5.8---5---', dr: 'swim+bub', crash: 1, fill: 'fill' },
    X: { ch: 'Bm7 | GM7 | Em7 | F#7', bs: '=1.1.5.1.1.1.5.1.', rh: '#x.xx.xx.x.xx.xx.', ka: '@0123210301232103', ld: 'f#5.2\' f#\' -.2 a5.2 b.4 a.2 f# | g5.2\' g\' -.2 b5.2 d6.4 b5.2 g | g5.2\' g\' -.2 b5.2 e6.4 d.2 b5 | c#6.4 a#5.4 f#.4 e.4', pd: '%', dr: 'dash', fill: 'fill' },
  },
};
// the vote chart
Object.assign(SKINS.deepsea, {
  // tube sponges
  bar(g, s){
    const B = Brush, q = sceneRand(s.seed + 17), { w, h, u } = s, dim = s.state === 'dim', win = s.state === 'win', c = dim ? mixRgb(s.c, [40, 74, 92], .62) : s.c, b = h + 12, tube = (cx, y, r, a) => { const L = b - y, p = new Path2D(), e = r * .32; p.moveTo(cx - r * 1.08, y); p.bezierCurveTo(cx - r * .84, y + L * .3, cx - r * .8, y + L * .6, cx - r * .72, b); p.lineTo(cx + r * .72, b); p.bezierCurveTo(cx + r * .8, y + L * .6, cx + r * .84, y + L * .3, cx + r * 1.08, y); p.closePath(); const k = B.shade(c, a); B.drop(g, p, rgba(k), 'rgba(0,14,34,.5)', 4 * u, 1 * u, 1 * u); g.fillStyle = B.grad(g, cx - r, 0, cx + r, 0, [0, B.shade(k, -.22)], [.28, B.shade(k, .38)], [.55, k], [1, B.shade(k, -.5)]); g.fill(p); g.save(); g.clip(p); for (let i = 0; i < L * r / (30 * u * u); i++){ g.fillStyle = q() < .6 ? rgba(B.shade(k, -.5), .3) : 'rgba(255,255,255,.22)'; g.beginPath(); g.ellipse(cx + (q() - .5) * r * 2, y + q() * L, (.7 + q()) * u, (1 + q() * 1.6) * u, 0, 0, TAU); g.fill(); } g.restore(); g.fillStyle = rgba(B.shade(k, .34)); g.beginPath(); g.ellipse(cx, y, r * 1.12, e * 1.25, 0, 0, TAU); g.fill(); g.fillStyle = rgba(B.shade(k, -.72)); g.beginPath(); g.ellipse(cx, y + .8 * u, r * .74, e * .78, 0, 0, TAU); g.fill(); };
    if (win){ g.save(); g.globalCompositeOperation = 'lighter'; stamp(g, s.c, w / 2, h * .3, 38 * u, .4); g.restore(); } if (h > 14 * u){ tube(w / 2 - 25 * u, h * .5, 9.5 * u, -.16); tube(w / 2 + 25 * u, h * .34, 10.5 * u, -.1); } tube(w / 2, 5 * u, 17 * u, .04);
    if (win) for (const [x, y, r] of [[-3, -8, 4.6], [7, -19, 3], [-7, -25, 2.2], [27, h / u * .34 - 14, 2.6]]){ const X = w / 2 + x * u, Y = y * u, R = r * u; g.fillStyle = 'rgba(210,250,255,.18)'; g.strokeStyle = 'rgba(230,252,255,.85)'; g.lineWidth = .9 * u; g.beginPath(); g.arc(X, Y, R, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(X - R * .35, Y - R * .35, R * .24, 0, TAU); g.fill(); }
  },
  foot(g, s){
    const B = Brush, q = sceneRand(s.seed + 19), { w, u, fh } = s, dim = s.state === 'dim', c = dim ? mixRgb(s.c, [40, 74, 92], .5) : s.c, p = B.loop(B.around(w / 2 - 45 * u, 0, 90 * u, fh, 10 * u, 11 * u, () => (q() - .5) * 5 * u)); B.drop(g, p, '#223c46', 'rgba(0,10,26,.55)', 6 * u, 0, 2.4 * u); g.fillStyle = B.grad(g, 0, 0, 0, fh, [0, dim ? '#5d7a7e' : '#86a4a0'], [.5, '#4b6a70'], [1, '#22404c']); g.fill(p); B.rub(g, p, 'stone', .9, 'multiply', 1.2, 1.2, q() * 90, q() * 90); B.inside(g, p, 'rgba(235,255,245,.45)', 4 * u, 0, 2 * u);
    const r = fh * .4, y = fh * .5; g.fillStyle = B.grad(g, w / 2 - r, y - r, w / 2 + r, y + r, [0, '#ffe9a6'], [.4, '#c9973a'], [.7, '#8a5f1c'], [1, '#e0b65a']); g.beginPath(); g.arc(w / 2, y, r * 1.14, 0, TAU); g.fill(); g.fillStyle = B.ball(g, w / 2, y, r * .84, [0, B.shade(c, .3)], [1, B.shade(c, -.5)]); g.beginPath(); g.arc(w / 2, y, r * .84, 0, TAU); g.fill(); B.mark(g, s, k => { g.fillStyle = dim ? '#cfe2e2' : '#fff'; g.fill(k); }, w / 2, y, r * .56);
  }
});
// a question in the builder's row
Object.assign(SKINS.deepsea, {
  // a window in the submarine
  card(g, s){
    const B = Brush, q = sceneRand(s.seed + 12), { w, h, u, c } = s, H = h - 3 * u, p = B.round(0, 0, w, H, 17 * u), z = 8.5 * u, gl = B.round(z, z, w - 2 * z, H - 2 * z, 10 * u), brass = B.grad(g, 0, 0, w * .3, H, [0, '#ffedb2'], [.2, '#d6a244'], [.45, '#f4d17a'], [.7, '#ac7622'], [1, '#6c4412']);
    if (s.here){ g.save(); g.shadowColor = 'rgba(255,226,140,.95)'; g.shadowBlur = 16 * u * g.k; g.fillStyle = '#ffe9a8'; g.fill(p); g.restore(); }
    B.drop(g, p, brass, 'rgba(0,14,32,.65)', 8 * u, 0, 4 * u); B.rub(g, p, 'metal', .5, 'soft-light'); B.inside(g, p, 'rgba(255,250,214,.95)', 1.5 * u, .8 * u, 1.3 * u); B.inside(g, p, 'rgba(70,34,0,.65)', 3 * u, 0, -2 * u);
    g.fillStyle = s.here ? B.grad(g, 0, z, 0, H, [0, '#fffbe8'], [1, '#ffe7ac']) : B.grad(g, 0, z, 0, H, [0, '#ecfbf8'], [1, '#b4e2e0']); g.fill(gl); g.save(); g.clip(gl); g.strokeStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 4; i++){ g.lineWidth = (.8 + q() * 1.2) * u; g.beginPath(); const y = (H * (.2 + i * .2)); g.moveTo(0, y); for (let x = 0; x < w; x += 22 * u) g.quadraticCurveTo(x + 11 * u, y + (q() - .5) * 13 * u, x + 22 * u, y + (q() - .5) * 5 * u); g.stroke(); }
    for (let i = 0; i < 5; i++) this.weed(g, w - (12 + i * 5) * u, H + 3 * u, -(20 + q() * 15) * u, u * .9, mixRgb([30, 122, 108], [64, 150, 96], q()), q);
    if (s.here){ const x = w - 37 * u, y = H - 19 * u, f = [255, 128, 62]; g.fillStyle = rgba(B.shade(f, -.12)); g.beginPath(); g.moveTo(x + 7 * u, y); g.quadraticCurveTo(x + 15 * u, y - 9 * u, x + 16 * u, y - 5 * u); g.quadraticCurveTo(x + 13 * u, y, x + 16 * u, y + 5 * u); g.quadraticCurveTo(x + 14 * u, y + 8 * u, x + 7 * u, y); g.fill(); g.fillStyle = B.ball(g, x, y, 11 * u, [0, '#ffc79a'], [.5, rgba(f)], [1, '#c4491a']); g.beginPath(); g.ellipse(x, y, 10.5 * u, 7 * u, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 5 * u, y - 1.6 * u, 2.7 * u, 0, TAU); g.fill(); g.fillStyle = '#10202c'; g.beginPath(); g.arc(x - 5.6 * u, y - 1.6 * u, 1.4 * u, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.7 * u; g.beginPath(); g.arc(x - 2 * u, y, 6.4 * u, -.8, .8); g.stroke(); }
    else for (let i = 0; i < 6; i++){ const x = w - (15 + q() * 24) * u, y = H - (16 + q() * 26) * u, r = (1.2 + q() * 2) * u; g.strokeStyle = 'rgba(40,130,150,.6)'; g.lineWidth = .8 * u; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(x - r * .3, y - r * .3, r * .3, 0, TAU); g.fill(); }
    g.restore(); B.inside(g, gl, 'rgba(0,44,62,.62)', 6 * u, 1 * u, 3 * u); g.strokeStyle = 'rgba(80,44,4,.75)'; g.lineWidth = 1.2 * u; g.stroke(gl);
    for (const [x, y] of [[14, 4.6], [w / 2 / u, 4.3], [w / u - 14, 4.6], [14, H / u - 4.6], [w / 2 / u, H / u - 4.3], [w / u - 14, H / u - 4.6], [4.4, H / 2 / u], [w / u - 4.4, H / 2 / u]]) this.rivet(g, x * u, y * u, 2.1 * u);
    const pl = B.round(13 * u, 14 * u, 27 * u, 22 * u, 5 * u); B.drop(g, pl, B.grad(g, 0, 14 * u, 0, 36 * u, [0, B.shade(c, .2)], [.5, c], [1, B.shade(c, -.18)]), 'rgba(0,30,50,.5)', 3 * u, 0, 1.6 * u); B.inside(g, pl, 'rgba(255,255,255,.7)', 1 * u, 0, 1.2 * u); if (s.cover) cardStar(g, 26.5 * u, 25 * u, 8.6 * u, textOn(rgbToHex(...c)));
  }
});
}
Pack.here.add('looks/deepsea.big.js');
