/* Arcade, on the big screen only: the last lap, the tune, the vote chart, the builder's cards */
"use strict";
{
/* Arcade: the floor is lava. Everybody has a platform of their own, the better
   the higher, and the others lose theirs block by block. Between questions
   they walk across the meadow to the castle, as in the old adventures */
RACE.arcade = {
  show: true, lively: true, goal: 1.02,
  say: {
    title: { solo: ['The floor is lava', 'Last one standing', 'Mind the loose blocks'], pairs: ['Two platforms go at a time', 'The floor is lava, twice as fast'], photo: ['Same height, same lava', 'Nobody dares to jump'] },
    sub: { solo: n => [`${n} players, ${n} loose platforms`, `${n} left with dry feet`, `${n} up there, and it is getting warm`], pairs: n => [`${n} players. Two fall each round.`, `${n} up there, and the blocks are giving way`], photo: n => [n > 2 ? `All ${n} on the same level` : 'Both on the same level', 'One block decides'] }
  },
  pixel: true, room: .8, y0: .45, wide: 38, shade: 'rgba(4,2,18,.6)', hitch: [-32, -44], head: [0, -58], name: { h: 1.75, pad: 1.7, wave: 0, snap: 8 },
  edge: key => /^H\d/.test(key) ? [12, 8, 30] : null,
  // (dots of the same size as in the world outside, or whole ones on the leaderboard)
  HERO: { suit: 'hood' }, world(P, w){ P.here = this.HERO; P.px = w.px; },
  // two colours make a third: v from 0 to 1, in a 4 × 4 weave
  weave(x, y){ return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + .5) / 16; },
  // ── Over the lava ──
  set(w){
    const { H, px: p } = w; w.hot = Math.round(H * (w.small ? .795 : .882) / p) * p; w.b = Math.max(5, Math.min(20, Math.floor(w.gap / p * (w.small ? .8 : .56) / 4))); w.low0 = w.hot - w.b * p - H * .03; w.top1 = H * .285 + w.s * 2.3; w.hi = hexToRgb(readableOn(rgbToHex(...w.cols[1]), '#180838', 4.5)); w.fell = new Set(); w.fire = [[222, 62, 30], [255, 134, 34], [255, 208, 84], [255, 246, 190]];
  },
  foot(r, w){ const p = w.px, v = Math.min(1, r.lv * .9), y = lerp(w.low0, w.top1, v) + (w.calm ? 0 : Math.sin(w.T * 2 + r.lane * 1.9) * w.H * .006); r.sx = Math.round(lerp(r.hx, w.W / 2, r === w.hero ? sstep(0, 1, w.end) : 0) / p) * p; return Math.round(lerp(y, w.H * (w.small ? .6 : .68), r === w.hero ? w.end * .85 : 0) / p) * p; },
  // in dots, from a point of the window
  at(c, w, x, y, f){ c.save(); c.setTransform(1, 0, 0, 1, Math.round(x / w.px), Math.round(y / w.px)); f(c); c.restore(); },
  back(c, w){
    const { W, H, px: p, hot, cols: [b, , q, a], fire } = w; c.drawImage(Race.pic('cave', W, H, g => {
      const u = H / 760, r = sceneRand(41), v = mixRgb(b, [92, 34, 150], .5), top = w.dark ? mixRgb(b, BLACK, .3) : b, far = mixRgb(v, q, .3), rock = mixRgb(b, [38, 14, 66], w.dark ? .66 : .8); g.fillStyle = Brush.grad(g, 0, 0, 0, hot, [0, top], [.3, mixRgb(top, v, .3)], [.58, v], [.8, mixRgb(v, [226, 66, 84], .7)], [1, [255, 158, 74]]); g.fillRect(0, 0, W, H);
      for (let i = 0; i < 90; i++){ g.fillStyle = rgba(w.dark ? WHITE : BLACK, .25 + r() * .5); g.fillRect(Math.floor(r() * W / p) * p, Math.floor(r() ** 1.5 * H * .5 / p) * p, p, p); }
      // a mountain with a temper, and its smoke
      const mx = W * .72, my = H * .46; for (let i = 0; i < 9; i++){ g.fillStyle = rgba(mixRgb(mixRgb(v, q, .36), [255, 140, 90], .5 - i * .06)); g.beginPath(); g.arc(mx + (i * 19 + r() * 16) * u, my - (12 + i * 11 + r() * 8) * u, (13 + i * 3.4) * u, 0, TAU); g.fill(); }
      const ridge = (y0, h, col, n, s) => { const q2 = sceneRand(s); g.fillStyle = rgba(col); g.beginPath(); g.moveTo(-10, H); let X = -10; while (X < W + 40){ g.lineTo(X, y0 - q2() * h * u); X += (W / n) * (.5 + q2()); } g.lineTo(W + 40, H); g.fill(); }; ridge(H * .72, 90, mixRgb(far, [255, 120, 90], .3), 9, 5);
      g.fillStyle = Brush.grad(g, mx - 200 * u, 0, mx + 200 * u, 0, [0, mixRgb(far, rock, .1)], [.45, mixRgb(far, [255, 150, 90], .4)], [.56, mixRgb(far, rock, .4)], [1, mixRgb(far, rock, .75)]); g.beginPath(); g.moveTo(mx - 260 * u, hot); g.quadraticCurveTo(mx - 90 * u, my + 110 * u, mx - 34 * u, my); g.lineTo(mx - 12 * u, my + 8 * u); g.lineTo(mx + 14 * u, my + 4 * u); g.lineTo(mx + 34 * u, my); g.quadraticCurveTo(mx + 96 * u, my + 120 * u, mx + 260 * u, hot); g.fill();
      for (const [c1, l] of [[fire[0], 15], [fire[1], 9], [fire[2], 4]]){ g.strokeStyle = rgba(c1); g.lineWidth = l * u; g.beginPath(); g.moveTo(mx - 2 * u, my + 6 * u); g.bezierCurveTo(mx + 14 * u, my + 60 * u, mx - 26 * u, my + 90 * u, mx - 8 * u, my + 150 * u); g.bezierCurveTo(mx + 10 * u, my + 210 * u, mx - 60 * u, my + 240 * u, mx - 48 * u, hot); g.stroke(); } g.fillStyle = rgba(fire[3]); g.fillRect(mx - 30 * u, my, 60 * u, 4 * u);
      ridge(H * .83, 60, mixRgb(rock, [255, 90, 70], .24), 12, 14);
      // rock on both sides, with teeth
      for (const d of [0, 1]){ g.save(); if (d){ g.translate(W, 0); g.scale(-1, 1); } const w1 = Math.min(W * .09, 120 * u); g.fillStyle = Brush.grad(g, 0, 0, w1 * 1.5, 0, [0, mixRgb(rock, BLACK, .4)], [.7, rock], [1, mixRgb(rock, [255, 110, 80], .5)]); g.beginPath(); g.moveTo(-5, H * .2); for (let i = 0; i <= 12; i++) g.lineTo(w1 * (.5 + .4 * Math.sin(i * 1.7 + d * 2) + .22 * Math.sin(i * 4.1)), lerp(H * .24, hot + 20, i / 12)); g.lineTo(-5, H); g.fill(); g.restore(); }
      g.globalAlpha = 1; const m = g.createLinearGradient(0, hot - H * .26, 0, hot); m.addColorStop(0, 'rgba(255,150,60,0)'); m.addColorStop(1, 'rgba(255,190,90,.55)'); g.fillStyle = m; g.fillRect(0, hot - H * .26, W, H * .26); g.setTransform(1, 0, 0, 1, 0, 0); LIVE.arcade.Dots.crush(g.canvas);
    }), 0, 0, W, H);
    // embers
    const T = w.calm ? 3 : w.T; for (let i = 0; i < 30; i++){ const v = (T * (.07 + Race.luck(i, 3) * .1) + Race.luck(i, 4)) % 1, x = Race.luck(i, 5) * W + Math.sin(T * 1.4 + i) * 14, s = i % 4 ? p : p * 2; c.fillStyle = rgba(fire[1 + i % 3], 1 - v); c.fillRect(Math.round(x / p) * p, Math.round((hot - v * H * .55) / p) * p, s, s); }
    // rails for the platforms to run on
    for (const r of w.riders){ if (r.out && r.u > .5 || r === w.hero && w.end > .2) continue; c.fillStyle = w.dark ? 'rgba(255,255,255,.2)' : 'rgba(20,10,50,.28)'; for (let y = Math.round((w.top1 - 10 * p) / p) * p; y < hot; y += 6 * p) c.fillRect(Math.round(r.hx / p) * p - p, y, p * 2, p * 2); }
  },
  // four blocks and a stripe of its owner's colour; i: only one of them
  block(w, r, i){ const s = w.b, T = LIVE.arcade.Dots.snap(r.col), S = mixRgb([104, 92, 176], w.cols[0], .16); return LIVE.arcade.Dots.get(['fels', s, i, T, S.map(Math.round)].join(), s + 2, s + 2, g => { const R = (x, y, a, b, c) => { g.fillStyle = LIVE.arcade.Dots.col(c); g.fillRect(1 + x, 1 + y, a, b); }, t = Math.max(3, Math.round(s * .3)); R(0, 0, s, s, S); R(0, s - 1, s, 1, mixRgb(S, BLACK, .6)); R(s - 1, t, 1, s - t, mixRgb(S, BLACK, .5)); R(0, t, 1, s - t - 1, mixRgb(S, WHITE, .4)); R(Math.round(s * .3), Math.round(s * .55), Math.max(2, s >> 2), Math.max(1, s >> 3), mixRgb(S, BLACK, .35)); R(Math.round(s * .66), Math.round(s * .74), Math.max(1, s >> 3), 1, mixRgb(S, WHITE, .4)); R(0, 0, s, t, T); R(0, 0, s, 1, mixRgb(T, WHITE, .65)); for (let x = i % 2; x < s; x += 4) R(x, t, 2, 1 + (x + i) % 2, T); }, { edge: LIVE.arcade.Dots.snap(mixRgb(w.cols[0], BLACK, .6)) }); },
  deck(c, w, r, x, y, drop){ const s = w.b, p = w.px; this.at(c, w, x, y, c => { for (let i = 0; i < 4; i++){ const d = drop ? drop(i) : 0; if (d > w.H) continue; c.drawImage(this.block(w, r, i), (i - 2) * s - 1, Math.round(d / p) - 1); } if (!drop && !w.calm){ const f = Math.floor(w.T * 12 + r.lane) & 1; for (const d of [-1, 1]){ const X = Math.round(d * s * 1.2) - 2; c.fillStyle = '#ffd054'; c.fillRect(X, s, 4, 2 + f); c.fillStyle = '#ff8622'; c.fillRect(X + 1, s + 2 + f, 2, 2 + f); } } }); },
  act(c, r, w){
    const d = Math.round((1 - r.in) * w.H * .7 / w.px) * w.px, home = r === w.hero && w.crossed, t = home ? w.calm ? 9 : w.t - w.crossed : 0, z = !home ? 1 : t > .56 ? 1.6 : [1.3, 1, 1.3, 1, 1.6, 1.3, 1.6][Math.floor(t / .08)]; this.deck(c, w, r, r.sx, r.y + d); Race.person(c, r, r.sx, r.y + d, w.s * z, home ? { place: 1, joy: 1 } : { place: 0, hop: r.hop * .5, sag: 0 });
  },
  GHOST: ['...yyyyyy...', '..y......y..', '...yyyyyy...', '............', '....wwww....', '..wwwwwwww..', '.wwwwwwwwww.', '.wwkkwwkkww.', '.wwkkwwkkww.', '.wwwwwwwwww.', '.wwwwkkwwww.', '.wwwwwwwwww.', '.wwwwwwwwwv.', '.wvwwvwwvwv.', '.v..v..v..v.'],
  gone(c, r, w, u){
    const { px: p, H, hot, k } = w, x = r.sx, y = r.y, t = Math.max(0, u - .62), fall = -330 * k * t + 900 * k * t * t, Y = y + fall, sunk = Y - w.s * 1.2 > hot;
    this.deck(c, w, r, x, y, i => { const v = Math.max(0, u - [.06, .3, .42, .18][i]); return v ? 900 * k * v * v : 0; });
    if (!sunk) Race.person(c, r, x, Y, w.s, { place: 0, hop: 0, sag: 0, joy: t > 0 ? 1 : 0 });
    else {
      if (!w.fell.has(r.id)){ w.fell.add(r.id); r.sank = u; if (!w.calm) for (let i = 0; i < 34; i++){ const a = -Math.PI / 2 + (Math.random() - .5) * 1.5, v = 160 + Math.random() * 380; w.bits.push({ x: x + (Math.random() - .5) * w.s, z: hot, vx: Math.cos(a) * v, vy: Math.sin(a) * v, up: 0, g: 760, r: (2 + Math.random() * 5) * k, life: 0, max: .8 + Math.random() * .6, col: w.fire[Math.floor(Math.random() * 4)], a: 0, va: 0 }); } }
      // that is not the end of the world: there goes the next life
      const e = u - r.sank - .1, z = Math.max(1, Math.round(w.s / p / 15)), cv = LIVE.arcade.Dots.rows('geist', this.GHOST, { y: [255, 225, 100], w: [246, 248, 255], v: [176, 190, 240], k: [40, 30, 90] }, { edge: LIVE.arcade.Dots.snap([40, 24, 84]) }); if (e > 0){ const a = 1 - sstep(.9, 1.3, e), X = x + Math.sin(e * 5) * w.s * .3, Y1 = hot - e * H * .2; c.globalAlpha = Math.ceil(a * 5) / 5; this.at(c, w, X, Y1, c => c.drawImage(cv, -7 * z, -17 * z, 14 * z, 17 * z)); this.at(c, w, x, hot - H * .012, c => { const s = Math.max(1, Math.round(z * .8)); ['GAME', 'OVER'].forEach((T, i) => { const X2 = -Math.round(23 * s / 2), Y2 = -(2 - i) * 9 * s; for (const [a1, b1] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) LIVE.arcade.Dots.text(c, T, X2 + a1 * s, Y2 + b1 * s, [20, 10, 44], s); LIVE.arcade.Dots.text(c, T, X2, Y2, i ? w.hi : WHITE, s); }); }); c.globalAlpha = 1; }
    }
  },
  front(c, w){
    const { W, H, px: p, hot, fire } = w, f = Math.floor((w.calm ? 0 : w.T) * 8), Y = Math.round(hot / p), LW = Math.ceil(W / p), LH = Math.ceil(H / p); c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = rgba(fire[0]); c.fillRect(0, Y + 9, LW, LH); c.fillStyle = 'rgba(120,14,40,.55)'; c.fillRect(0, Y + Math.round((LH - Y) * .55), LW, LH); for (let i = 0; i < 26; i++){ const x = Math.round((Race.luck(i, 7) * (LW + 60) + f * (.3 + Race.luck(i, 8) * .5)) % (LW + 60)) - 30, y = Y + 12 + Math.round(Race.luck(i, 9) * (LH - Y - 14)), a = 8 + Math.round(Race.luck(i, 10) * 26); c.fillStyle = i % 3 ? 'rgba(150,20,40,.7)' : rgba(fire[1]); c.fillRect(x, y, a, 2); c.fillRect(x + 3, y - 1, Math.max(1, a - 7), 1); }
    for (let x = 0; x < LW; x += 2){ const h = Math.round(1.7 * Math.sin(x * .09 + f * .5) + 1.3 * Math.sin(x * .037 - f * .3)); c.fillStyle = rgba(fire[1]); c.fillRect(x, Y + h + 3, 2, 9 - h); c.fillStyle = rgba(fire[2]); c.fillRect(x, Y + h + 1, 2, 2 + (x * 7 + f >> 3 & 1)); c.fillStyle = rgba(fire[3]); c.fillRect(x, Y + h, 2, 1); }
    // bubbles
    if (!w.calm) for (let i = 0; i < 7; i++){ const n = w.T * (.5 + i * .06) + i * .37, v = n % 1, x = Math.round(Race.luck(Math.floor(n), 20 + i) * LW), a = Math.round(2 + v * 4); if (v < .8){ c.fillStyle = rgba(fire[1]); c.fillRect(x - a, Y - a + 3, a * 2, a); c.fillRect(x - a + 1, Y - a + 2, a * 2 - 2, 1); c.fillStyle = rgba(fire[3]); c.fillRect(x - a + 1, Y - a + 3, 2, 1); } else { c.fillStyle = rgba(fire[2]); for (const d of [-1, 1]) c.fillRect(x + d * Math.round((v - .5) * 14), Y - 5 - Math.round((v - .8) * 24), 2, 2); } }
    // a new line in the table
    if (w.crossed){ const t = w.t - w.crossed, L = w.small ? ['HIGH', 'SCORE'] : ['HIGH SCORE'], n = Math.max(...L.map(s => s.length)) * 6, s = Math.max(2, Math.floor(Math.min(LW * .8 / n, LH * .017))); L.forEach((row, j) => [...row].forEach((ch, i) => { const v = w.calm ? 1 : clamp01((t - i * .05) * 3.4); if (v <= 0) return; const x = Math.round(LW / 2 - (row.length * 6 - 1) * s / 2) + i * 6 * s, y = Math.round(LH * .09 + j * 9 * s - (1 - v) ** 2 * 50 + (w.calm ? 0 : Math.sin(t * 5 - i * .6) * s)); for (const [a, b] of [[s, s], [0, s], [s, 0]]) LIVE.arcade.Dots.text(c, ch, x + a, y + b, mixRgb(w.cols[2], [30, 0, 60], .45), s); LIVE.arcade.Dots.text(c, ch, x, y, (i + Math.floor(t * 3)) % 5 ? w.hi : WHITE, s); })); }
    c.restore();
  },
  won(w){
    const h = w.hero; w.pops = 0; if (!w.calm) for (let i = 0; i < 34; i++){ const a = -Math.PI / 2 + (Math.random() - .5) * 1.7, v = 300 + Math.random() * 460; w.bits.push({ x: h.sx + (Math.random() - .5) * w.s * 2, z: h.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, up: 0, g: 700, r: 5, life: 0, max: 2.4, a: Math.random() * 9, va: 9, kind: 'coin', col: WHITE }); }
  },
  step(w){
    if (w.calm || !w.crossed || w.pops > 7 || w.t - w.crossed < w.pops * .24 + .1) return; const k = w.pops++, x = w.W * [.18, .82, .3, .7, .1, .9, .24, .76][k], z = w.H * [.36, .3, .52, .5, .56, .42, .3, .38][k], col = w.cols[1 + k % 3]; for (let i = 0; i < 22; i++){ const a = i / 22 * TAU, v = i % 2 ? 210 : 360; w.bits.push({ x, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, up: 0, g: 240, r: 4 * w.k, life: 0, max: .8 + k % 3 * .12, a: 0, va: 0, col: i % 5 ? col : WHITE }); }
  },
  plateAt(r, w){ return [r.sx, w.small ? w.nameY : w.H * .952]; },
  // a coin, or a dot of something
  bit(c, b, w){ const p = w.px; if (b.kind === 'coin') return this.at(c, w, 0, 0, c => LIVE.arcade.coin(w.P, c, Math.round(b.x / p), Math.round((b.z - b.up) / p), b.a, Math.max(1, Math.round(w.s / p / 24)))); const s = Math.max(1, Math.round(b.r * (1 - .6 * b.life / b.max) * 1.4 / p)) * p; c.fillStyle = rgba(b.col); c.fillRect(Math.round((b.x - s / 2) / p) * p, Math.round((b.z - b.up - s / 2) / p) * p, s, s); },
  // ── Across the meadow ──
  ground(g, L, D, w){
    Race.grid(g, L, D, (W, H, k) => {
      const q = sceneRand(12), [b, y, p, c] = w.cols, moss = mixRgb(mixRgb(c, y, .42), [30, 170, 96], .6), G = w.dark ? mixRgb(b, moss, .46) : mixRgb(moss, WHITE, .3), lo = mixRgb(G, w.dark ? b : moss, .4), hi = mixRgb(G, moss, w.dark ? .5 : .8), R = (x, Y, a, h, col) => { x = ((Math.round(x) % W) + W) % W; g.fillStyle = typeof col === 'string' ? col : rgba(col); g.fillRect(x, Math.round(Y), a, h); if (x + a > W) g.fillRect(x - W, Math.round(Y), a, h); };
      g.fillStyle = rgba(G); g.fillRect(0, 0, W, H); const n = Math.round(W / 16); for (let i = 0; i < n; i++) for (let j = 0; j * 12 < H; j++) if ((i + j) % 2) R(i / n * W, j * 12, Math.ceil(W / n), 12, mixRgb(G, lo, .22));
      // a path, trodden by many heroes
      const sand = mixRgb([206, 158, 104], b, w.dark ? .42 : .05); for (let x = 0; x < W; x++){ const m = H * (.56 + .1 * Math.sin(x / W * TAU * 3) + .05 * Math.sin(x / W * TAU * 7)), a = H * .15 + Math.round(1.6 * Math.sin(x / W * TAU * 31)); R(x, m - a, 1, a * 2, sand); R(x, m - a - 1, 1, 1, mixRgb(lo, BLACK, .3)); R(x, m + a, 1, 2, mixRgb(sand, WHITE, .3)); } for (let i = 0; i < W / 9; i++){ const x = q() * W, m = H * (.56 + .1 * Math.sin(x / W * TAU * 3) + .05 * Math.sin(x / W * TAU * 7)); R(x, m + (q() - .5) * H * .24, 2 + (q() < .4 ? 1 : 0), 1, mixRgb(sand, q() < .5 ? BLACK : WHITE, .24)); }
      const off = (x, Y) => Math.abs(Y - H * (.56 + .1 * Math.sin(x / W * TAU * 3) + .05 * Math.sin(x / W * TAU * 7))) > H * .18; for (let i = 0; i < W * H / 95; i++){ const x = q() * W, Y = H * .08 + q() * H * .9; if (!off(x, Y)) continue; R(x, Y, 1, 2, hi); R(x + 1, Y + 1, 1, 1, hi); R(x - 1, Y + 1, 1, 1, lo); }
      for (let i = 0; i < W * H / 520; i++){ const x = q() * W, Y = H * .12 + q() * H * .84; if (!off(x, Y)) continue; const col = [y, p, [250, 250, 255], c][Math.floor(q() * 4)]; R(x, Y + 1, 3, 1, col); R(x + 1, Y, 1, 3, col); R(x + 1, Y + 1, 1, 1, col === y ? [255, 255, 255] : y); }
      // bushes along the back
      for (let i = 0, m = Math.round(W / 26); i < m; i++){ const x = i / m * W + q() * 6, a = 9 + Math.floor(q() * 7); for (let j = 0; j < 7; j++) R(x - a + [4, 2, 1, 0, 0, 0, 1][j], j - 1, (a - [4, 2, 1, 0, 0, 0, 1][j]) * 2, 1, mixRgb(j < 2 ? hi : lo, b, w.dark ? .12 : 0)); R(x - 2, 2, 2, 2, p); }
    });
  },
  // a hero of whole dots, whatever the size of the leaderboard
  ride(c, r, w){ const m = c.getTransform(), k = r.s * (r.big || 1); c.save(); c.setTransform(w.dpr, 0, 0, w.dpr, Math.round(m.e), Math.round(m.f)); Race.person(c, r, 0, 0, 46 * k, { place: 0, inn: false, hop: Math.abs(Math.sin(r.t * 4.8 + r.p)) * .3 * r.go, joy: 0, sag: 0 }); c.restore(); },
  // the standings are small: there everybody keeps a face you can make out
  over(o, r, w){ o.imageSmoothingEnabled = true; const b = r.big || 1, d = 60 * b, up = r.a ? Math.round(r.a.hop * 46 * r.s * b / 2) * 2 / r.s : 0; o.drawImage(Living.emo(r.emoji), -d / 2, -64 * b - up - d / 2, d, d); },
  trail(w, r, dt){ if (Math.random() < dt * 14 * r.go) Race.bit(r, { x: r.sx - (8 + Math.random() * 14) * r.s, up: 2 * r.s, vx: -30 - Math.random() * 70, vy: -30 - Math.random() * 70, g: 260, r: (2 + Math.random() * 3) * r.s, max: .3 + Math.random() * .3, col: Math.random() < .5 ? [214, 176, 128] : [140, 190, 130] }); },
  rope(){},
  // flagstones up to the gate
  line(c, w, X){ const { y0, y1, px: p } = w, n = 8, S = mixRgb([176, 170, 226], w.cols[0], .2); for (let i = 0; i < n; i++){ const y = lerp(y0 + 5, y1 - 5, (i + .5) / n), s = Race.at(y) * w.k, x = Race.sx(X, y) + (i % 2 ? 5 : -5) * s, a = Math.round(17 * s / p) * p, h = Math.max(2, Math.round(9 * s / p)) * p, X0 = Math.round((x - a) / p) * p, Y0 = Math.round((y - h / 2) / p) * p; c.fillStyle = 'rgba(8,4,30,.5)'; c.fillRect(X0, Y0 + p, a * 2, h); c.fillStyle = rgba(S); c.fillRect(X0 + p, Y0, a * 2 - 2 * p, h); c.fillRect(X0, Y0 + p, a * 2, h - 2 * p); c.fillStyle = rgba(mixRgb(S, WHITE, .5)); c.fillRect(X0 + p, Y0, a * 2 - 2 * p, p); } },
  // the castle, with the lights on
  post(g, w){
    const [b, y, p, c] = w.cols, S = mixRgb([150, 142, 214], b, w.dark ? .18 : .04), lo = mixRgb(S, [20, 10, 60], .5), hi = mixRgb(S, WHITE, .45), R = (x, Y, W, H, col) => { g.fillStyle = typeof col === 'string' ? col : rgba(col); g.fillRect(x, Y, W, H); };
    R(-70, -76, 140, 78, S); R(-70, -76, 140, 6, hi); for (let i = 0; i < 6; i++) R(-66 + i * 24, -88, 13, 13, i % 2 ? S : hi); for (let i = 0; i < 9; i++) R(-60 + (i * 37) % 118, -62 + (i * 23) % 48, 14, 3, lo); R(-30, -54, 60, 56, '#140a26'); R(-22, -62, 44, 9, '#140a26'); R(-22, -46, 44, 48, [226, 110, 60]); R(-15, -40, 30, 42, [255, 186, 88]); R(-8, -32, 16, 34, [255, 236, 170]);
    for (const x of [-92, 92]){ R(x - 25, -106, 50, 108, S); R(x - 25, -106, 6, 108, hi); R(x + 14, -106, 11, 108, lo); R(x - 31, -112, 62, 10, hi); R(x - 31, -103, 62, 4, lo); for (let i = 0; i < 3; i++) R(x - 31 + i * 24.5, -125, 13, 14, S); R(x - 6, -86, 12, 22, '#140a26'); R(x - 4, -83, 8, 19, y); for (let i = 0; i < 4; i++) R(x - 16 + (i * 17) % 24, -56 + i * 13, 11, 3, lo); R(x - 2, -152, 4, 30, '#ffffff'); R(x + 2, -152, 26, 7, p); R(x + 2, -145, 20, 6, mixRgb(p, WHITE, .3)); R(x + 2, -139, 12, 4, p); }
  },
  post0(g, w){ const S = mixRgb([150, 142, 214], w.cols[0], w.dark ? .18 : .04), R = (x, Y, W, H, col) => { g.fillStyle = typeof col === 'string' ? col : rgba(col); g.fillRect(x, Y, W, H); }; R(-14, -74, 28, 76, S); R(-14, -74, 5, 76, mixRgb(S, WHITE, .45)); R(6, -74, 8, 76, mixRgb(S, [20, 10, 60], .5)); R(-19, -82, 38, 10, mixRgb(S, WHITE, .3)); R(-12, -92, 24, 10, [120, 60, 40]); R(-10, -106, 20, 15, [255, 122, 45]); R(-6, -112, 12, 16, [255, 186, 61]); R(-3, -104, 6, 9, [255, 246, 190]); },
  light(g, w){ Race.grid(g, w.W, w.H, (W, H, k) => { const Y = Math.round(w.y0 * k), h = H - Y, b = mixRgb(w.cols[0], BLACK, .4); for (let y = 0; y < h; y++) for (let x = 0; x < W; x++){ const far = Math.max(0, 1 - y / (h * .1)) * .6, side = clamp01((Math.abs(x / W - .5) - .34) * 3) * .6, low = clamp01((y / h - .74) * 2.4) * .5; if (far > this.weave(x, y)){ g.fillStyle = rgba(mixRgb(w.cols[0], w.cols[2], .55), .5); g.fillRect(x, Y + y, 1, 1); } else if (Math.max(side, low) > this.weave(x + 1, y + 2)){ g.fillStyle = rgba(b, .55); g.fillRect(x, Y + y, 1, 1); } } }); },
  flag(g, r, w, W, H){ const col = r.col, s = 2, R = (x, y, a, b, c) => { g.fillStyle = c; g.fillRect(x, y, a, b); }; W = Math.round(W); H = Math.round(H); R(s * 2, H, W - s * 2, s * 2, 'rgba(4,2,18,.6)'); R(s, 0, W - s * 2, H, rgba(col)); R(0, s, W, H - s * 2, rgba(col)); R(s, s, W - s * 2, H - s * 2, '#0c081e'); R(s, s, W - s * 2, s, rgba(mixRgb(col, WHITE, .3), .4)); return { bg: '#0c081e', fg: '#ffffff' }; },
  // a ledge of blocks
  slice(g, w){ Race.cut(g, w, () => w.y0, () => w.y1 + 2); Race.grid(g, w.W, w.H, (W, H, k) => { const y1 = Math.round(w.y1 * k), y0 = Math.round(w.y0 * k), [b, y, p, c] = w.cols, s = Math.max(5, Math.min(9, H - y1 - 1)); g.fillStyle = rgba(mixRgb(c, WHITE, .3)); g.fillRect(0, y0 - 1, W, 1); g.fillStyle = rgba(mixRgb(c, b, .4)); g.fillRect(0, y0, W, 1); for (let x = 0, i = 0; x < W; x += s, i++){ const A = i % 9 === 4 ? y : mixRgb(b, [110, 80, 220], .7), sp = i % 9 === 4; g.fillStyle = rgba(A); g.fillRect(x, y1, s, s); g.fillStyle = rgba(mixRgb(A, WHITE, .5)); g.fillRect(x, y1, s - 1, 1); g.fillRect(x, y1, 1, s - 1); g.fillStyle = rgba(mixRgb(A, [10, 4, 40], .6)); g.fillRect(x, y1 + s - 1, s, 1); g.fillRect(x + s - 1, y1, 1, s); if (sp){ g.fillStyle = '#7a3d00'; g.fillRect(x + (s >> 1) - 1, y1 + 2, 2, Math.max(1, s - 6)); g.fillRect(x + (s >> 1) - 1, y1 + s - 3, 2, 1); } } }); }
};
/* ── The tunes ─────────────────────────────────────────────────────────────
   One piece per look, all of it written for this game. The parts: I opening ·
   A, B, C the song · T thinking time · K the last five seconds, one bar each,
   and the stroke at the end · H the tremble before the answer · R the answer ·
   O nobody knew · P third and second place · W the winner · X the race.
   ═══════════════════════════════════════════════════════════════════════ */
// Arcade: four little voices and a box of noise, as fast as the thumbs can go
Band.TUNES.arcade = {
  bpm: 150, bar: [4, 4], seed: 23, room: [.6, 3, .006], echo: [.75, .3, 5000], air: 0, tail: 1.6, chime: 'blip', chimeAt: 76, gain: 0.768,
  form: 'I A A2 B B2 C A2 B2', loop: 1, board: 'A2 B C B2', party: 'B2', lead: 'sq', enter: ['tr', 'dr.h', 'ar dr.k', 'cp', 'sq dr'],
  band: {
    sq: ['p25', .931, .08, .06, .14, { loose: 0 }], cp: ['p12', .767, -.35, .08, .2, { loose: 0 }], ar: ['p50', .468, .4, .06, 0, { at: [60, 78], n: 4, loose: 0 }], tr: ['tri', 1.38, 0, 0, 0, { lo: 33, loose: 0 }], pw: ['p50', .383, -.15, .08, .1, { at: [57, 74], n: 3, loose: 0 }],
  },
  kit: { k: ['kickChip', .318], s: ['snareChip', .131, 0, .08], h: ['hatChip', .117, .24], z: ['crashChip', .114, .1, .1], m: ['kickChip', .265, .2, .06, 1.7], n: ['kickChip', .244, -.2, .06, 1.3], x: ['beep', .174, .2, .1, .841], i: ['hatChip', .0814, 0], y: ['crashChip', .137], c: ['snareChip', .321, .2, .06, 1.5] },
  grooves: {
    run: { k: 'x...x..x..x.x...|x...x..x..x.x.x.', s: '....X.......X...|....X.......X..g', h: 'x.g.x.g.x.g.x.gg' },
    big: { k: 'x..xx..x..x.x...|x..xx..x..x.x.x.', s: '....X.......X...|....X.......X.xx', h: 'xgxgxgxgxgxgxgxg', c: '..............g.|..g.......g.....' },
    half: { k: 'x.......x.......', h: 'x...x...x...x...', c: '....g.......g...' },
    fill: { k: 'x...x...x...x...', s: '....X..xx.xxXXXX', m: '........x.x.....', n: '............x.x.', h: 'x.g.x.g.........' },
    tada: { k: 'x...x...x.......', s: 'x.x.x.x.X.......', z: '........X.......' },
    dash: { k: 'x.x.x.x.x.x.x.x.', s: '....X..x....X.xx', h: 'xxxxxxxxxxxxxxxx' },
  },
  parts: {
    I: { ch: 'Am | F | G | E7', ar: '@0123210301232103', tr: '=1.......1.......|1.......1.......|1.......1.......|1.1.1.1.1.1.1.1.', cp: '-.16 | -.16 | -.16 | e5.1 g# b d6 e5 g# b d6 g#5 b d6 e g#5 b d6 e', dr: 'half', fill: 'fill' },
    A: { ch: 'Am | G | F | E7 | Am | G | Dm F | E7', sq: 'a4.2 c5 e a.4 g.2 e.4 | g5.4 d.2 b4 d5.4 b4.2 d5 | f4.2 a c5 f.4 e.2 c.4 | e5.2 d b4 g#.4 b.2 e5.4 | a4.2 c5 e a.4 b.2 c6.4 | b5.4 g.2 d.2 g.4 d.2 b4 | d5.2 f a.4 c6.2 a5 f a | g#5.2\' g#\' -.2 b5.2 e6.4 -.4',
      ar: '@0123012301230123', tr: '=1.1.8.1.1.1.8.5.', dr: 'run', crash: 1 },
    A2: { of: 'A', cp: '-.8 e6.1 a6 e6 c6 e6.4 | -.8 d6.1 g6 d6 b5 d6.4 | -.8 c6.1 f6 c6 a5 c6.4 | -.8 b5.1 e6 b5 g#5 b5.4 | -.8 e6.1 a6 e6 c6 a6.4 | -.8 d6.1 g6 d6 b5 g6.4 | f5.2 a d6.4 f.2 c a5 c6 | b5.1 d6 e g# b5 d6 e g# b.4 -.4', dr: 'big', fill: 'fill' },
    B: { ch: 'C | G/B | Am | Em | F | C/E | Dm7 | G', sq: 'e5.4 g c6.6 b5.2 | b5.4 g d.6 g.2 | a5.4 c6 e.6 d.2 | b5.8 g.4 e.4 | a5.4 c6 f.4 e.2 d | c6.4 g5 e.4 g | f5.2 a c6 d.4 c.2 a5.4 | b5.2 d6 g.4 d.2 b5 g.4', cp: 'c5.4 e e.6 g.2 | g5.4 d b4.6 d5.2 | e5.4 a c6.6 b5.2 | g5.8 e.4 b4.4 | f5.4 a a.4 c6.2 b5 | g5.4 e c.4 e | d5.2 f a a.4 a.2 f.4 | g5.2 b d6.4 b5.2 g d.4', ar: '@0123012301230123', tr: '=1.1.1.8.1.1.1.8.', dr: 'big', crash: 1 },
    B2: { of: 'B', pw: '#x.xx.x.x.xx.x.x.', fill: 'fill' },
    C: { ch: 'F | G | Am | % | F | G | E7 | %', sq: 'c6.2\' c\' -.4 a5.2\' a\' -.4 | d6.2\' d\' -.4 b5.2\' b\' -.4 | e6.2 d c b5 a.2 g e.4 | a5.8 -.8 | c6.2\' c\' -.4 f6.2\' f\' -.4 | d6.2\' d\' -.4 g6.2\' g\' -.4 | g#6.2 e d b5 g#.2 e d.4 | e5.1 g# b d6 e g# b d7 e.4 -.4', cp: '-.4 f5.1 a c6 f -.4 f5.1 a c6 f | -.4 g5.1 b d6 g -.4 g5.1 b d6 g | -.16 | e5.1 a c6 e a c7 e a -.8 | -.4 f5.1 a c6 f -.4 a5.1 c6 f a | -.4 g5.1 b d6 g -.4 b5.1 d6 g b | -.16 | -.16', pw: '#x..x..x...x.x...', tr: '=1..1..1...1.1...', dr: 'run', fill: 'fill' },
    T: { ch: 'Am | % | F | % | Dm | % | E7 | %', tr: '=1.1.8...1.1.8.5.', ar: '@0.2.1.3.0.2.1.3.', cp: 'e6.1 -.3 e6.1 -.3 c6.1 -.7 | -.8 e6.1 g e c -.4 | f6.1 -.3 f6.1 -.3 c6.1 -.7 | -.8 a5.1 c6 f a -.4 | f6.1 -.3 f6.1 -.3 d6.1 -.7 | -.8 f6.1 a f d -.4 | e6.1 -.3 e6.1 -.3 b5.1 -.7 | g#5.1 b d6 e g# e d b5 g#.4 -.4', sq: '-.16 | a4.2 c5 e.4 -.8 | -.16 | a4.2 c5 f.4 -.8 | -.16 | a4.2 d5 f.4 -.8 | -.16 | b4.2 d5 e g#.6 -.4', dr: 'run' },
    K: { bar: [2, 4], ch: 'Am | Bo | C | Dm | E7 | E7', ar: '@01233210', sq: 'a5.2 -.2 a5.2 -.2 | b5.2 -.2 b5.2 -.2 | c6.2 -.2 c6.2 -.2 | d6.2 -.2 d6.2 -.2 | e6.1 b5 e6 b5 g#6 e6 g#6 e6 | b6.8', cp: 'c6.1 e a e c e a e | d6.1 f b f d f b f | e6.1 g c7 g6 e g c7 g6 | f6.1 a d7 a6 f a d7 a6 | g#5.1 b d6 e g# b d7 e | e6.8', tr: '=1.1.1.1.', dr: 'count' },
    H: { bar: [4, 8], ch: 'E7', ar: '@01230123012301230123012301230123', cp: 'e5.1 f e f e f e f e5.1 f e f e f e f g#5.1 a g# a g# a g# a b5.1 c6 b5 c6 b5 c6 b5 c6', tr: '=1.1.1.1.1.1.1.1.1.1.1.1.1.1.1.1.', dr: 'roll' },
    R: { ch: 'F:1 G:1 C:2', sq: 'a5.2\' a\' b.2\' b\' c6.8', cp: 'f5.1 a c6 f g5 b d6 g c6 e g c7 e.4', pw: '#X.x.X.x.X-------', ar: '@0123012301230123', tr: '=1.1.1.1.1-------', dr: 'tada' },
    O: { bar: [2, 4], ch: 'Am | E7 | Am | %', sq: 'e6.1 d# d c# c b5 a# a | g#5.1 g f# f e d# d c# | c5.4 -.4 | a4.8', tr: '=........|........|1.......|1---....' },
    P: { bar: [2, 1], ch: 'F:1 G:1', pw: '#XX', sq: 'a5.1 b', tr: '=11', dr: 'steps' },
    W: { ch: 'C | F | G | C E7', sq: 'g5.2 g g c6.4 g5.2 c6 e | f6.4 e.2 d c.4 a5.2 c6 | d6.4 c.2 b5 d6.4 g.4 | e6.2 c g5 c6 b5.2 d6 e g#', cp: 'e5.2 e e g.4 e.2 g c6 | a5.4 g.2 f a.4 f.2 a | b5.4 a.2 g b.4 d6.4 | c6.2 g5 e g g#.2 b d6 e', pw: '#x.xx.x.x.xx.x.x.', ar: '@0123012301230123', tr: '=1.1.1.8.1.1.1.8.', dr: 'big', crash: 1, fill: 'fill' },
    X: { ch: 'Am | F | G | E7', tr: '=1.118.111.118.11', ar: '@0123012301230123', sq: 'a5.2 e c5 e a.2 b c6 a5 | a5.2 f c5 f a.2 c6 f.4 | b5.2 g d5 g b.2 d6 g.4 | g#6.2 e d b5 g#.2 b d6 e', pw: '#X..x..x.........|X..x..x.........|X..x..x.........|X..x..x...X.X...', dr: 'dash', fill: 'fill' },
  },
};
// the vote chart
Object.assign(SKINS.arcade, {
  // blocks, one on another
  bar(g, s){ const B = Brush, dim = s.state === 'dim', win = s.state === 'win', c = dim ? mixRgb(s.c, [34, 36, 58], .74) : s.c, hi = B.shade(c, dim ? .25 : .6), lo = B.shade(c, -.4); if (win){ g.save(); g.shadowColor = rgba(s.c); g.shadowBlur = 14 * s.u * g.k; g.fillStyle = rgba(s.c); g.fillRect(s.w / 2 - 26 * s.u, 4, 52 * s.u, Math.max(2, s.h - 4)); g.restore(); }
    this.grid(g, s, 40, ({ box, fade, W, H }) => { const bw = 20, x = Math.round(W / 2 - bw / 2), bh = 8; let y = H + 4; for (let i = 0; y > 0; i++){ const h = Math.min(i ? bh : bh + 4, y), Y = y - h; box(x, Y, bw, h, '#05050f'); if (h > 2){ fade(x + 1, Y + 1, bw - 2, h - 1, B.shade(c, dim ? .06 : .16), B.shade(c, -.1)); box(x + 1, Y + 1, bw - 2, 1, hi); box(x + 1, Y + 1, 1, h - 1, hi); box(x + bw - 2, Y + 2, 1, h - 2, lo); if (h > 5){ box(x + 3, Y + 3, 3, 1, '#ffffff'); box(x + bw - 6, y - 3, 2, 1, lo); } } y = Y; } if (win) for (const [a, b] of [[-3, 3], [bw + 2, 1], [bw + 4, 9]]){ box(x + a - 1, b, 3, 1, '#ffffff'); box(x + a, b - 1, 1, 3, '#ffffff'); } }); },
  foot(g, s){ const B = Brush, dim = s.state === 'dim', c = dim ? mixRgb(s.c, [34, 36, 58], .74) : s.c; this.grid(g, { ...s, h: s.fh }, 12, ({ box, art, W, H }) => { const bw = Math.min(28, W + 6), x = Math.round(W / 2 - bw / 2), y = Math.floor((H - 9) / 2); box(x, 0, bw, H + 1, '#05050f'); box(x + 1, 1, bw - 2, H - 1, [44, 46, 82]); box(x + 1, 1, bw - 2, 1, [150, 154, 200]); box(x + 1, H - 1, bw - 2, 1, [22, 22, 48]); box(Math.round(W / 2) - 7, 0, 14, H + 1, '#05050f'); const ic = this.ICONS[s.i % 10], X = Math.round(W / 2 - 4.5); art(ic, X + 1, y + 1, B.shade(c, -.55)); art(ic, X, y, dim ? [150, 154, 184] : B.shade(s.c, .35)); for (const d of [x + 3, x + bw - 5]) box(d, Math.round(H / 2), 2, 2, s.state === 'win' ? '#ffe14d' : [90, 94, 140]); }); }
});
// a question in the builder's row
Object.assign(SKINS.arcade, {
  // a cartridge: blow on the contacts, push it in
  card(g, s){
    const B = Brush, c = s.c, dark = '#05050f'; if (s.here){ g.save(); g.shadowColor = rgba(B.shade(c, .2)); g.shadowBlur = 14 * s.u * g.k; g.fillStyle = rgba(c); g.fillRect(5, 5, s.w - 10, s.h - 14); g.fillRect(5, 5, s.w - 10, s.h - 14); g.restore(); }
    this.grid(g, s, 16, ({ box, fade, art, W, H }) => {
      const a = [112, 116, 146], hi = [178, 184, 214], lo = [64, 66, 96], h = H - 3, x1 = 15, y0 = 6, y1 = h - 4;
      box(3, 2, W - 4, H - 2, 'rgba(0,0,8,.5)'); box(1, 0, W - 2, h, dark); box(0, 1, W, h - 2, dark); box(1, 1, W - 2, h - 2, a); box(1, 1, W - 3, 1, hi); box(1, 1, 1, h - 3, hi); box(W - 2, 2, 1, h - 3, lo); box(2, h - 2, W - 3, 1, lo);
      for (let x = 5; x < W - 5; x += 3){ box(x, 2, 1, 3, lo); box(x + 1, 2, 1, 3, hi); }
      box(2, y0 - 1, W - 4, y1 - y0 + 2, dark); box(3, y0, W - 6, y1 - y0, [252, 248, 234]); box(3, y1 - 1, W - 6, 1, [214, 206, 190]); fade(3, y0, x1 - 3, y1 - y0, B.shade(c, .24), c); box(3, y0, x1 - 3, 1, B.shade(c, .6)); box(x1, y0, 1, y1 - y0, dark);
      for (let x = 8; x < W - 8; x += 4){ box(x, h, 3, 2, dark); box(x, h - 1, 3, 2, '#f2b81d'); box(x, h - 1, 1, 2, '#ffe98a'); } box(5, h - 1, 2, 1, dark);
      if (s.cover) art(this.ICONS[3], 5, Math.round((y0 + y1) / 2) - 4, textOn(rgbToHex(...c)));
      if (s.here) for (const [x, y, k, l] of [[-1, 1, 1, h - 2], [W, 1, 1, h - 2], [1, -1, W - 2, 1], [0, 0, 1, 1], [W - 1, 0, 1, 1], [0, h - 1, 1, 1], [W - 1, h - 1, 1, 1]]) box(x, y, k, l, '#ffffff');
    });
  }
});
}
Pack.here.add('looks/arcade.big.js');
