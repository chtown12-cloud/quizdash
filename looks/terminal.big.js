/* Terminal, on the big screen only: the last lap, the tune, the vote chart, the builder's cards */
"use strict";
{
/* Terminal: one trophy to download, and five who are at it. Everybody pushes
   a progress bar; who falls behind times out and is deleted, character by
   character. Between questions they walk over the grid to a floppy disk */
RACE.terminal = {
  show: true, lively: true, goal: 1.02,
  say: {
    title: { solo: ['Downloading the trophy', 'One trophy, too many downloads', 'Nobody touch the cable'], pairs: ['Two connections drop at a time', 'Two at a time go offline'], photo: ['Stuck at 99 percent', '99% … and waiting'] },
    sub: { solo: n => [`${n} downloads, one trophy`, `${n} connected, and the line is getting thin`, `${n} progress bars, only one will finish`], pairs: n => [`${n} connected. Two time out each round.`, `${n} online, and it empties fast`], photo: n => [n > 2 ? `All ${n} stuck in the same place` : 'Both stuck in the same place', 'Please do not switch anything off'] }
  },
  y0: .45, wide: 44, shade: 'rgba(0,6,2,.75)', quiet: true, hitch: [-36, -36], head: [0, -56], name: { h: 1.36, pad: 1.1, wave: 0, k: 1.32 },
  ERR: ['connection timed out', '404: trophy not found', 'no carrier', 'permission denied', 'disk full'], RED: [255, 74, 96],
  CW: 8, CH: 13, BARE: { name: '' }, world(P){ P.here = this.BARE; },
  // lines of text, one character to a cell; the darkness behind them hides the road
  type(g, w, rows, x, y, col, o = {}){ const { CW, CH } = this, k = o.k || 1; g.font = `${700} ${CH * 1.36 * k}px ${w.font}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const put = () => rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== ' ') g.fillText(ch, x + (i + .5) * CW * k, y + (j + .8) * CH * k); })); if (o.glow !== 0){ g.save(); g.shadowColor = rgba(col, .9); g.shadowBlur = (o.glow || 5) * g.k; g.fillStyle = rgba(col); put(); g.restore(); } g.fillStyle = rgba(mixRgb(col, WHITE, o.hot ?? .45)); put(); },
  // ── One line each ──
  set(w){
    const { W, H } = w, u = H / 760, small = w.small, fp = small ? Math.min(25, H * .031) : H * .048, m = W * (small ? .05 : .045); for (const r of w.riders) Race.tag(r); const nw = Math.max(...w.riders.map(r => r.name1.W)), bh = (small ? 13 : 20) * u, bx = small ? m : m + nw + 24 * u, ex = W - m - (small ? 0 : fp * 2.9), n = Math.max(12, Math.round((ex - bx) / (bh * .64)));
    w.term = { u, fp, m, bh, bx, ex, n, cw: (ex - bx) / n, top: H * .262, end: H * (small ? .885 : .912) }; w.ink = c => w.dark ? mixRgb(c, WHITE, .32) : mixRgb(c, BLACK, .3); for (const r of w.riders) r.rs = 0; this.step(w, 1);
  },
  // a line that is gone closes up, and those who are left get more room
  step(w, dt){
    const q = w.term, L = w.riders.filter(r => !(r.out && r.u > 1.7)).sort((a, b) => a.lane - b.lane), h = Math.min((q.end - q.top) / Math.max(1, L.length), w.H * .3), y0 = (q.top + q.end) / 2 - h * L.length / 2; L.forEach((r, i) => {
      if (r.out) return; let y = y0 + (i + .5) * h, s = Math.min(w.s * 1.2, h * (w.small ? .235 : .33)); if (r === w.hero){ y = lerp(y, w.H * .6, w.end); s = lerp(s, Math.min(w.s * 1.6, w.W * .17), w.end); } const f = r.rs && !w.calm ? 1 - Math.exp(-dt * 6) : 1; r.ry = lerp(r.ry || y, y, f); r.rs = lerp(r.rs || s, s, f); r.y = this.foot(r, w); });
  },
  foot(r, w){
    const q = w.term; if (!q || !r.rs) return w.base; const hero = r === w.hero, e = r.home = hero && w.crossed ? w.calm ? 1 : sstep(0, .55, w.t - w.crossed) : 0; if (!r.out){ let v = Math.max(.03, Math.min(.97, .05 + r.lv * .88)); v = lerp(v, .993, clamp01((1 - w.flow) * 1.15)); r.got = hero ? lerp(v, w.crossed ? 1 : .993, w.end) : v; }
    r.bar = r.ry + r.rs * 1.17 - (w.small ? 15 * q.u : 0); const tip = q.bx + Math.floor(r.got * q.n) * q.cw; r.sx = lerp(Math.max(q.bx + r.rs * .55, tip - r.rs * .6), w.W / 2, e); return r.bar;
  },
  back(c, w){
    const { W, H, cols: [b, gr, am] } = w, q = w.term, u = q.u; c.drawImage(Race.pic('tube', W, H, g => {
      const f = w.dark ? 1 : .5, r = sceneRand(80), fs = Math.max(9, H * .0165), m = g.createRadialGradient(W / 2, H * .52, 0, W / 2, H * .52, Math.hypot(W, H) * .6); m.addColorStop(0, rgba(mixRgb(b, gr, .1 * f))); m.addColorStop(1, rgba(w.dark ? mixRgb(b, BLACK, .5) : mixRgb(b, gr, .2))); g.fillStyle = m; g.fillRect(0, 0, W, H);
      g.font = `400 ${fs}px ${w.body}`; g.textAlign = 'left'; for (let y = fs; y < H; y += fs * 1.35){ let t = ''; while (t.length * fs * .6 < W) t += (r() < .5 ? '0x' : '') + Math.floor(r() * 65536).toString(16).padStart(4, '0').toUpperCase() + (r() < .3 ? '    ' : ' '); const v = y < H * .23 ? 1 : .5; g.fillStyle = Brush.grad(g, 0, 0, W, 0, [0, rgba(gr, .15 * v)], [.18, rgba(gr, .04 * v)], [.5, rgba(gr, .014)], [.82, rgba(gr, .04 * v)], [1, rgba(gr, .13 * v)]); g.fillText(t, 4, y); }
    }), 0, 0, W, H); c.textBaseline = 'middle'; c.textAlign = 'left';
    // 10 PRINT "THE WINNER", 20 GOTO 10
    const h = w.hero, e = h ? h.home : 0; if (e > .01){
      const fs = 21 * u, lh = fs * 1.4, off = w.calm ? 0 : (w.t - w.crossed) * lh * 1.6, s = (h.name + '  ').repeat(Math.ceil(W / (h.name.length + 2) / fs * 1.9) + 1), n = Math.ceil(H / lh) + 1; c.font = `600 ${fs}px ${w.body}`; c.fillStyle = rgba(gr, (w.dark ? .2 : .26) * e); for (let i = 0; i < n; i++){ const j = i + Math.floor(off / lh), y = i * lh - off % lh + lh / 2; if (w.calm || (n - i) * lh < off + H * .1) c.fillText(s, -((j * 7) % (h.name.length + 2)) * fs * .6, y); }
      const g = Race.pic('full', H, H * .32, g => { const F = PIXELS.BIG, T = '100%', z = H * .034; g.translate(H / 2 - (T.length * 6 - 1) * z / 2, H * .04); g.shadowColor = rgba(am); g.shadowBlur = 16 * g.k; g.fillStyle = rgba(w.ink(am)); [...T].forEach((ch, i) => { for (let y = 0; y < 7; y++){ const v = F[ch] ? parseInt(F[ch].substr(y * 2, 2), 16) : [17, 18, 2, 4, 8, 9, 17][y]; for (let x = 0; x < 5; x++) if (v >> (4 - x) & 1) g.fillRect((i * 6 + x) * z, y * z, z * .86, z * .86); } }); }), k = Math.min(1, W * .9 / (H * .8)); c.globalAlpha = e; c.drawImage(g, W / 2 - H * k / 2, H * .13, H * k, H * .32 * k); c.globalAlpha = 1;
    } else { const t = w.small ? '$ fetch trophy.zip' : 'guest@finals:~$ fetch trophy.zip --from everywhere', n = w.calm ? 99 : Math.floor(w.t * 34); c.font = `600 ${(w.small ? 13 : 17) * u}px ${w.body}`; c.fillStyle = rgba(w.ink(gr), .75); c.fillText(t.slice(0, n) + (w.t * 1.6 % 1 < .55 || w.calm ? '█' : ''), q.m, H * .243); }
  },
  // the bar: dots where nothing has arrived yet
  track(c, r, w, col, n, a = 1){
    const { bx, ex, bh, cw, n: all, u } = w.term, L = ex - bx, y = r.bar, P = 12 * u, H = bh + P * 2; c.globalAlpha = a; c.drawImage(Race.pic('dots', L + P * 2, H, g => { g.translate(P, P); g.strokeStyle = rgba(w.ink(w.cols[1]), .7); g.lineWidth = 2 * u; for (const [x, d] of [[-3 * u, 1], [L + 3 * u, -1]]){ g.beginPath(); g.moveTo(x + d * 5 * u, -3 * u); g.lineTo(x, -3 * u); g.lineTo(x, bh + 3 * u); g.lineTo(x + d * 5 * u, bh + 3 * u); g.stroke(); } g.fillStyle = rgba(w.ink(w.cols[1]), .36); for (let i = 0; i < all; i++) g.fillRect((i + .5) * cw - 1.4 * u, bh / 2 - 1.4 * u, 2.8 * u, 2.8 * u); }), bx - P, y - P, L + P * 2, H);
    if (n > 0){ const wd = P + n * cw, d = w.dpr, p = Race.pic('fill' + r.i, L + P * 2, H, g => { g.translate(P, P); g.shadowColor = rgba(col); g.shadowBlur = 9 * u * g.k; for (const f of [1, 0]){ if (!f) g.shadowBlur = 0; g.fillStyle = Brush.grad(g, 0, 0, 0, bh, [0, mixRgb(col, WHITE, .5)], [.24, col], [1, mixRgb(col, BLACK, .22)]); for (let i = 0; i < all; i++) g.fillRect(i * cw + cw * .08, 0, cw * .84, bh); } }); c.drawImage(p, 0, 0, Math.min(p.width, wd * d), p.height, bx - P, y - P, Math.min(p.width / d, wd), H); } c.globalAlpha = 1;
  },
  act(c, r, w){
    const q = w.term, { u, bh, bx, cw, fp } = q, n = Math.floor(r.got * q.n + 1e-6), y = r.bar + bh / 2, ink = rgba(w.ink(r.col)), e = r.home, wide = !w.small; c.globalAlpha = r.in; this.track(c, r, w, r.col, n * (w.calm ? 1 : r.in), r.in); c.textBaseline = 'middle'; c.fillStyle = ink;
    if (n < q.n){ c.font = `700 ${bh * 1.1}px ${w.body}`; c.textAlign = 'center'; c.fillText('|/-\\'[Math.floor(w.calm ? 0 : w.T * 9 + r.lane) % 4], bx + (n + .5) * cw, y); }
    // how much of it is here, and how fast it comes
    const X = w.W - q.m, Y = wide ? y - (e ? 0 : fp * .2) : r.bar + bh + r.name1.H * .8; c.textAlign = 'right'; c.font = `700 ${fp}px ${w.body}`; if (wide || e < .5) c.fillText(Math.min(100, Math.floor(r.got * 100 + 1e-6)) + '%', X, Y); if (wide && !e){ const k = Math.floor(w.T * 2.2 + r.lane * .3), v = w.flow < .5 ? 0 : 1.2 + Race.luck(k, r.i) * 2.4 + Math.max(0, r.vx) * 22; c.globalAlpha = .75 * r.in; c.font = `500 ${fp * .4}px ${w.body}`; c.fillText(v ? v.toFixed(1) + ' MB/s' : '0 kB/s', X, y + fp * .5); } c.globalAlpha = 1;
    if (r.in > .5 || w.calm){ const a = Race.person(c, r, r.sx, r.y + 2 * u, r.rs, { id: 0, col: r.col, place: 0, inn: false, hop: r.hop * .4, joy: r.joy > .55 ? 1 : 0, sag: Math.min(.4, r.sag) }); if (r === w.hero && w.crossed){ a.fs = r.rs * .92; a.fy = r.y - r.rs * 1.62 - (r.hop * .4) * r.rs; a.cap = .72; Race.crowned(c, a); } }
  },
  gone(c, r, w, u){
    const q = w.term, { bh, bx, cw, fp } = q, n = Math.floor(r.got * q.n), y = r.bar + bh / 2, red = this.RED, wipe = clamp01((u - 1.05) / .6), x1 = w.W * (1 - wipe); if (wipe >= 1) return; if (wipe > 0){ c.save(); c.beginPath(); c.rect(0, 0, x1, w.H); c.clip(); }
    this.track(c, r, w, r.col, 0, Math.max(.25, 1 - u * 3)); c.fillStyle = rgba(red); if (!w.calm) for (let i = 0; i < n; i++){ const t = Math.max(0, u - .1 - (n - i) / q.n * .3), X = bx + (i + .5) * cw + (Race.luck(i, r.i) - .5) * 150 * q.u * t, Y = r.bar - Race.luck(i, 5 + r.i) * 90 * q.u * t + 900 * q.u * t * t; if (Y > w.H) continue; c.save(); c.translate(X, Y + bh / 2); c.rotate((Race.luck(i, 9) - .5) * 9 * t); c.fillRect(-cw * .42, -bh / 2, cw * .84, bh); c.restore(); }
    const s = this.ERR[(r.lane * 2 + 3) % 5], t = 'ERR: ' + s, k = Math.floor((u - .28) * 70); c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = `700 ${Math.min(fp * .66, (q.ex - bx) / t.length / .62)}px ${w.body}`; c.fillStyle = rgba(w.dark ? mixRgb(red, WHITE, .25) : mixRgb(red, BLACK, .25)); if (k > 0) c.fillText(t.slice(0, k), bx + 4 * q.u, y); Race.person(c, r, r.sx, r.y + 2 * q.u, r.rs, { id: 0, col: r.col, hop: 0, joy: 0, sag: 1 }); if (wipe > 0){ c.restore(); c.fillStyle = rgba(w.ink(w.cols[1])); c.fillRect(x1, r.bar - bh * .5, bh * .9, bh * 2); }
  },
  front(c, w){ this.veil(c, w); },
  plateAt(r, w){ const N = r.name1, q = w.term, e = r.home || 0, fix = w.small && w.riders.length > 2 ? (r.lane % 2 ? -.6 : .6) * N.H : 0; return [lerp(q.m + N.W / 2, w.W / 2, e), lerp(w.small ? r.bar + q.bh + N.H * .8 : r.bar + q.bh / 2, r.bar + q.bh + N.H * 1.25, e) + fix]; },
  won(w){ const h = w.hero; if (!w.calm) for (let i = 0; i < 120; i++){ const a = Math.random() * TAU, v = 120 + Math.random() * 560; w.bits.push({ x: w.W / 2 + Math.cos(a) * 30, z: h.bar - h.rs, up: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, g: 300, r: (16 + Math.random() * 13) * w.k, life: 0, max: .9 + Math.random() * 1.3, a: 0, va: 0, col: w.ink([w.cols[1], w.cols[2], w.cols[3]][i % 3]), ch: '*!10+#YAY'[i % 9] }); } },
  // ── Over the grid ──
  ground(g, L, D, w){
    const [b, gr, am, bl] = w.cols, U = w.U / 100; g.fillStyle = Brush.grad(g, 0, 0, 0, D, [0, mixRgb(b, gr, .13)], [1, mixRgb(b, gr, .05)]); g.fillRect(0, 0, L, D); const n = Math.round(L / (90 * U)); g.fillStyle = rgba(gr, .22); for (let i = 0; i < n; i++) g.fillRect(i / n * L, 0, 1.5 * U, D); for (let j = 0, y = 0; j < 14; j++){ g.fillStyle = rgba(gr, .14 + j * .008); g.fillRect(0, y, L, 1.3 * U); y += D * (.036 + j * .0068); }
    // ones and noughts run along both edges
    const q = sceneRand(9), line = (v, s, a) => { g.font = `700 ${s * U}px ${w.font}`; g.textAlign = 'center'; const m = Math.round(L / (s * .56 * U)); for (let i = 0; i < m; i++){ const one = q() < .5; g.fillStyle = rgba(one ? am : gr, one ? a : a * .6); g.fillText(one ? '1' : '0', (i + .5) / m * L, D * v); } }; g.fillStyle = rgba(mixRgb(b, am, .1)); g.fillRect(0, D * .085, L, D * .06); line(.134, 24, .9); g.fillRect(0, D * .93, L, D * .07); line(.99, 34, .9);
    const m = Math.round(L / (560 * U)); for (let i = 0; i < m; i++) for (const [v, o] of [[.33, 0], [.72, .5]]){ g.font = `700 ${40 * U}px ${w.font}`; g.fillStyle = rgba(gr, .34); g.textAlign = 'left'; const x = (i + o) / m * L; Race.round(g, L, x, 130 * U, g => g.fillText('>>>', 0, D * v)); }
    ['// mind the gap', '/* here be dragons */', '// TODO: sleep', '# go left. no, left', '// works on my machine'].forEach((t, i, A) => { g.font = `500 ${17 * U}px ${w.body}`; g.textAlign = 'left'; g.fillStyle = rgba(gr, .42); const x = (i + .3) / A.length * L; Race.round(g, L, x, 330 * U, g => g.fillText(t, 0, D * [.47, .85, .26, .665, .92][i])); });
  },
  ride(c, r, w){ const go = r.go; if (go > .05) c.rotate(.05 * go); Race.person(c, r, 0, 0, 42, { id: 0, col: r.col, place: 0, inn: false, hop: Math.abs(Math.sin(r.t * 4.8 + r.p)) * .34 * go, joy: go > .1 ? 1 : 0, sag: 0 }); },
  line(c, w, X){ const { y0, y1, t } = w, col = w.cols[2], n = 6; c.fillStyle = rgba(col, .2); c.beginPath(); Race.slab(c, X - w.U * .16, w.U * .32, y0, y1); c.fill(); c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < n; i++){ const y = lerp(y0 + 4, y1 - 4, (i + .5) / n), on = w.calm || Math.floor(t * 5) % n === i; c.font = `700 ${26 * Race.at(y) * w.k}px ${w.font}`; c.fillStyle = rgba(on ? mixRgb(col, WHITE, .5) : col, on ? 1 : .75); c.fillText('v', Race.sx(X, y), y); } },
  light(g, w){ const { W, H, y0, cols } = w, [b, gr] = cols; g.fillStyle = Brush.grad(g, 0, y0, 0, H, [0, rgba(gr, .16)], [.12, rgba(gr, .02)], [.5, rgba(b, 0)], [1, rgba(mixRgb(b, BLACK, .4), .5)]); g.fillRect(0, y0, W, H - y0); },
  flag(g, r, w, W, H){ const col = mixRgb(r.col, WHITE, .1); g.save(); g.shadowColor = rgba(col); g.shadowBlur = 7 * g.k; g.fillStyle = rgba(col); g.fillRect(0, 2, W, H - 4); g.restore(); g.fillStyle = 'rgba(0,0,0,.1)'; for (let y = 2; y < H - 2; y += 3) g.fillRect(0, y, W, 1); return { bg: rgbToHex(...col.map(Math.round)), fg: luminance(rgbToHex(...col.map(Math.round))) > .2 ? '#031008' : '#ffffff' }; },
  rope(c, r, w, N){ if (w.show) return; c.fillStyle = rgba(mixRgb(r.col, WHITE, .3)); c.font = `700 ${w.fs}px ${w.font}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('--', -5, 0); },
  trail(w, r, dt){ if (Math.random() < dt * 26 * r.go) Race.bit(r, { x: r.sx - (24 + Math.random() * 14) * r.s, up: (6 + Math.random() * 28) * r.s, vx: -30 - Math.random() * 130, vy: -10 - Math.random() * 60, g: 90, r: (13 + Math.random() * 5) * r.s, deep: 1, max: .4 + Math.random() * .7, col: mixRgb(r.col, WHITE, .2), ch: '*+.~=:01'[Math.floor(Math.random() * 8)] }); },
  bit(c, b, w){ const v = b.life / b.max; c.globalAlpha = 1 - v * v; c.fillStyle = rgba(b.col); c.font = `700 ${b.r}px ${w.font}`; c.textAlign = 'center'; c.fillText(v > .6 && b.ch !== '!' ? '.' : b.ch || '*', b.x, b.z - b.up); },
  // the tube: lines, and a band that rolls down it
  veil(c, w){ if (!w.lines){ const [cv, g] = layer(null, 8, 3, 1); g.fillStyle = 'rgba(0,10,3,.2)'; g.fillRect(0, 0, 8, 1.1); w.lines = c.createPattern(cv, 'repeat'); } c.fillStyle = w.lines; c.fillRect(-20, -20, w.W + 40, w.H + 40); if (w.calm) return; const y = (w.t * .13 % 1.3 - .15) * w.H; c.fillStyle = Brush.grad(c, 0, y - w.H * .1, 0, y + w.H * .03, [0, rgba(w.cols[1], 0)], [.9, rgba(w.cols[1], .055)], [1, rgba(w.cols[1], 0)]); c.fillRect(0, y - w.H * .1, w.W, w.H * .13); },
  // where everything gets saved
  post(g, w){
    const [b, gr, am, bl] = w.cols, C = w.dark ? bl : mixRgb(bl, BLACK, .1), S = 74, y0 = -158, glow = (col, n, f) => { g.save(); g.shadowColor = rgba(col); g.shadowBlur = n * g.k; f(); g.restore(); f(); }, p = Brush.poly([[-S, y0], [S - 17, y0], [S, y0 + 17], [S, -8], [-S, -8]]); g.fillStyle = 'rgba(0,10,4,.6)'; g.beginPath(); g.ellipse(4, -2, 92, 9, 0, 0, TAU); g.fill(); stamp(g, C, 0, -4, 130, .3); g.globalAlpha = 1; g.lineJoin = 'round'; g.fillStyle = Brush.grad(g, 0, y0, 0, 0, [0, mixRgb(b, C, .5)], [1, mixRgb(b, C, .24)]); g.strokeStyle = rgba(mixRgb(C, WHITE, .3)); g.lineWidth = 4; glow(C, 9, () => { g.fill(p); g.stroke(p); });
    g.fillStyle = Brush.grad(g, -40, 0, 40, 0, [0, '#8fa3a0'], [.4, '#e9f4ef'], [1, '#7c908d']); g.fillRect(-42, y0 + 3, 78, 48); g.fillStyle = rgba(mixRgb(b, C, .3)); g.fillRect(8, y0 + 9, 17, 35); g.fillStyle = '#eafff0'; g.fill(Brush.round(-56, -92, 112, 82, 4)); g.fillStyle = rgba(am); g.fillRect(-56, -86, 112, 7); g.fillStyle = '#06200f'; g.font = `700 25px ${w.font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TROPHY', 0, -58); g.fillStyle = 'rgba(6,32,15,.35)'; for (const y of [-40, -29, -18]) g.fillRect(-46, y, 92, 2);
  },
  post0(g, w){ this.type(g, w, [' _ ', '|#|', '|#|', '|#|', '|#|', '|#|', '|#|', '|#|'], -15.6, -106, w.cols[2], { k: 1.3, glow: 6 }); },
  slice(g, w){ const { W, H, y0, y1 } = w, k = w.U / 50, [b, gr, am] = w.cols; Race.cut(g, w, () => y0, () => y1 + 9 * k); g.fillStyle = 'rgba(1,10,4,.92)'; g.fillRect(0, y1 + k, W, 9 * k); const cw = 8 * .92, n = Math.floor(W / cw / k); for (const [y, c] of [[y0 - 7 * k, gr], [y1 - 1.5 * k, gr]]){ g.save(); g.scale(k, k); this.type(g, w, ['+' + '-'.repeat(Math.max(1, n - 2)) + '+'], 0, y / k, c, { k: .92, glow: 3 }); g.restore(); } }
};
// Terminal: the machine hums, counts and talks to itself
Band.TUNES.terminal = {
  bpm: 106, bar: [4, 4], seed: 29, room: [2.2, 2, .02], echo: [.75, .42, 2800], pump: .35, air: 1, chime: 'fmbell', chimeAt: 74, gain: 0.862,
  form: 'I A A2 B C A2 B2', loop: 1, board: 'A2 B C B2', party: 'B2', lead: 'ld', enter: ['sb pd', 'dr.d dr.h', 'sq', 'dr.k dr.x', 'fm dr'],
  band: {
    sq: ['seq', .397, -.2, .1, .18, { at: [50, 67], n: 4, loose: 0, sweep: [8, 1500, 2.2] }], s2: ['seq', .308, .45, .12, .2, { at: [62, 79], n: 4, loose: 0, sweep: [6, 2400, 1.6, 1, .25] }], sb: ['sub', .82, 0, 0, 0, { lo: 26, loose: 0, duck: 1 }], mg: ['moog', 1.05, 0, .02, 0, { lo: 26, loose: 0, duck: 1 }], pd: ['pad', .137, 0, .34, 0, { at: [57, 74], duck: 1, sweep: [16, 1800, 1.6, .8] }], sw: ['saws', .171, 0, .3, 0, { at: [57, 76], duck: 1 }], ld: ['lead', .601, .1, .24, .3], fm: ['fmbell', .278, .3, .26, .3], tr: ['tremolo', .3, 0, .3, 0, { at: [57, 76] }],
  },
  kit: { k: ['kick808', .281], s: ['snareBig', .239, 0, .3], h: ['hat', .257, .26], o: ['open', .162, .3], c: ['clap', .459, -.1, .26], d: ['data', .111, .45, .16, 1, .2], x: ['tick', .675, -.36, .1, 1, .2], z: ['crash', .208, .1, .3], b: ['zap', .261, -.3, .2, 1, .3], m: ['tom', .239, .24, .24, .9], n: ['tomLo', .217, -.24, .24, .9], y: ['rise', .176, 0, .1], i: ['data', .1, -.3, .1], q: ['rim', .57, .3, .2, 1, .3] },
  grooves: {
    pulse: { k: 'x...x...x...x...', s: '....x.......x...', h: 'g.x.g.x.g.x.g.xg', x: '......x......x..' },
    full: { k: 'x...x...x...x...|x...x...x..xx...', s: '....X.......X...', h: 'gxxxgxxxgxxxgxxx', o: '..x...x...x...x.', q: '...x..x....x.x..', c: '....x.......x...' },
    talk: { d: '..x....x.x......|x.....x....x..x.', x: 'x...x...x...x...' },
    bare: { k: 'x.........x.....', h: '..g...g...g...g.', x: '....x.......x..x' },
    fill: { k: 'x...x...x...x...', s: '....X...X.X.XXXX', m: '......x...x.....', n: '...........x....', h: 'gxxxgxxx........' },
    tada: { k: 'x...x...x.......', s: '........X.......', z: '........X.......', b: 'x...x...........', d: 'xxxxxxxx........' },
    dash: { k: 'x.x.x.x.x.x.x.x.', s: '....X.......X..x', h: 'xxxxxxxxxxxxxxxx', q: 'x..x..x...x..x..' },
    roll: { d: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx', s: '................ggggggggxxxxxxxx', k: 'x.......x.......x...x...x.x.x.x.', y: 'x...............................' },
  },
  parts: {
    I: { ch: 'Dm9 | % | BbM7 | A7sus', sq: '@0121304121013210', pd: '%', sb: '=1---------------', dr: 'talk' },
    A: { ch: 'Dm9 | % | BbM7 | % | Gm9 | % | A7sus | A', ld: 'a4.8 d5.8_ | f5.6 e.2 d.8 | d5.8 f.8_ | a5.6 g.2 f.8 | bb5.8_ a.4 g.4 | f5.6 d.2 bb4.8 | d5.8 e.8_ | c#5.12 -.4', sq: '@0121304121013210', mg: '=1.x1.x1.1.x1.x15', pd: '%', dr: 'pulse' },
    A2: { of: 'A', s2: '@..3...2...4...3.', fm: 'a6.2 -.6 f6.2 -.6 | -.8 e6.2 d a5.4 | f6.2 -.6 d6.2 -.6 | -.8 c6.2 a5 f.4 | d6.2 -.6 g6.2 -.6 | -.8 a6.2 f d.4 | e6.2 -.6 g6.2 -.6 | -.8 c#6.2 e a.4', dr: 'full+talk', fill: 'fill', crash: 1 },
    B: { ch: 'Bb | C | Dm | F/A | Bb | C | A7sus | A7', ld: 'f5.6 d.2 bb4.8 | g5.6 e.2 c.8 | a5.6 f.2 d.8 | c6.6 a5.2 f.8 | d6.6 bb5.2 f.8 | e6.6 c.2 g5.8 | d6.8 e.8_ | c#6.12 -.4', sw: '%', mg: '=1.1.1.1.1.1.1.8.', sq: '@0121312101213121', dr: 'full', crash: 1 },
    B2: { of: 'B', s2: '@0123210301232103', sw: '#x---x-x---x-x---', fill: 'fill' },
    C: { ch: 'Dm | Eb | Dm | Eb | Dm | Eb | Gm | A7', mg: '=1..1..8.1..1.a..|1..1..8.1..1.a..', sq: '@0.01.0.20.01.030', fm: '-.16 | bb6.1 -.3 g6.1 -.3 eb6.1 -.7 | -.16 | bb6.1 -.3 g6.1 -.3 eb6.1 -.7 | -.16 | g6.1 -.3 bb6.1 -.3 eb7.1 -.7 | d6.2 g bb d7.4 bb6.2 g.4 | c#6.2 e g a.4 g.2 e.4', pd: '%', dr: 'bare+talk', fill: 'fill' },
    T: { ch: 'Dm | % | Eb | Dm | Bb | % | A7sus | A7', sb: '=1-------1---1---', sq: '@0121304121013210', pd: '%', fm: 'd6.1 -.3 a6.1 -.11 | -.8 f6.1 -.3 d6.1 -.3 | eb6.1 -.3 bb6.1 -.11 | -.8 f6.1 -.3 d6.1 -.3 | f6.1 -.3 bb6.1 -.11 | -.8 d6.1 -.3 f6.1 -.3 | e6.1 -.3 a6.1 -.11 | c#6.1 -.3 e6.1 -.3 g6.1 -.3 a6.1 -.3', dr: 'bare+talk' },
    K: { bar: [2, 4], ch: 'Dm | Eb | F | Gm | A7 | A7', sq: '@01230123', s2: '@32103210', mg: '=1.1.1.1.', sw: '#x-------', fm: 'a6.2 -.2 a6.2 -.2 | bb6.2 -.2 bb6.2 -.2 | c7.2 -.2 c7.2 -.2 | d7.2 -.2 d7.2 -.2 | e7.2 e e e | a6.8', dr: 'count' },
    H: { bar: [4, 8], ch: 'A7b9', sw: '#x---x---x---x---x---x---x---x---', sq: '@01230123012301230123012301230123', mg: '=1...1...1...1...1.1.1.1.1.1.1.1.', dr: 'roll' },
    R: { ch: 'Bb:1 C:1 D:2', sw: '#X---X---X-------', fm: 'f6.2 d e c f#6.1 a d7 f# a.4', sq: '@0123012301230123', mg: '=1.1.1.1.1-------', ld: 'd5.4 e.4 f#.6 -.2', dr: 'tada' },
    O: { bar: [2, 4], ch: 'Dm | A7 | Dm | %', ld: 'a5.2_ g#_ g_ f#_ | f5.2_ e_ eb_ d_^ | -.8 | -.8', mg: '=........|........|1.......|1---....', fm: '-.8 | -.8 | -.8 | d5.4 -.4' },
    P: { bar: [2, 1], ch: 'Bb:1 C:1', sw: '#XX', mg: '=11', dr: 'steps' },
    W: { ch: 'D | Bb | Gm9 | A7sus A', ld: 'f#5.6 a.2 d6.8 | f6.6 d.2 bb5.8 | a5.4 bb.4 d6.4 g.4 | e6.8 c#.8', sw: '%', s2: '@0123210301232103', sq: '@0121312101213121', mg: '=1.1.1.1.1.1.1.8.', fm: 'a6.2 -.2 f#.2 -.2 d.4 -.4 | bb6.2 -.2 f.2 -.2 d.4 -.4 | -.16 | -.16', dr: 'full', crash: 1, fill: 'fill' },
    X: { ch: 'Dm | Bb | Gm | A7', mg: '=1.1.1.1.1.1.1.8.', sq: '@0123012301230123', s2: '@3210321032103210', ld: 'd5.2\' d\' -.2 f5.2 a.4 g.2 f | d5.2\' d\' -.2 f5.2 bb.4 a.2 f | d5.2\' d\' -.2 g5.2 bb.4 d6.4 | c#6.4 a5.4 e.4 g.4', sw: '#X..x..x.........|X..x..x.........|X..x..x.........|X..x..x...X.X...', dr: 'dash', fill: 'fill' },
  },
};
// the vote chart
Object.assign(SKINS.terminal, {
  // solid, dark, medium and light shade
  bar(g, s){ const B = Brush, { w, h, u } = s, dim = s.state === 'dim', win = s.state === 'win', back = mixRgb(s.cols[0], [0, 0, 0], .35), c0 = luminance(rgbToHex(...s.c)) < .18 ? B.shade(s.c, .4) : s.c, c = dim ? mixRgb(c0, back, .5) : c0, cw = 9 * u, ch = 12 * u, n = 7, x = w / 2 - n * cw / 2, b = h + 9, t = 1.8 * Math.max(.8, u); g.fillStyle = rgba(back); g.fillRect(x, 0, n * cw, b); const go = () => { for (let j = 0; j * ch < b; j++) for (let i = 0; i < n; i++) this.shade(g, x + i * cw, b - (j + 1) * ch, cw - .6 * u, ch - .8 * u, win ? 1 : [1, .75, .75, .5, .5, .25, .25][i], win && (i + j) % 2 ? B.shade(c, -.12) : c, t); }; g.save(); g.beginPath(); g.rect(x - 20, 0, n * cw + 40, b); g.clip(); win ? this.glow(g, c, 8 * u, go) : go(); g.restore(); this.glow(g, c, dim ? 0 : 6 * u, () => { g.fillStyle = rgba(B.shade(c, dim ? 0 : .35)); g.fillRect(x - 3 * u, -1 * u, n * cw + 6 * u, 3 * u); }); this.scan(g, x, 0, n * cw, b, .14); },
  foot(g, s){ const B = Brush, { w, u, fh } = s, dim = s.state === 'dim', win = s.state === 'win', back = mixRgb(s.cols[0], [0, 0, 0], .35), c0 = luminance(rgbToHex(...s.c)) < .18 ? B.shade(s.c, .4) : s.c, c = dim ? mixRgb(c0, back, .5) : c0, r = fh * .4, y = fh * .54; g.fillStyle = rgba(c); g.fillRect(w / 2 - 42 * u, 0, 84 * u, 1.6 * u); const box = () => { g.fillStyle = rgba(c); g.fillRect(w / 2 - r, y - r, r * 2, r * 2); }; dim ? box() : this.glow(g, c, 6 * u, box); B.mark(g, s, m => { g.fillStyle = rgba(mixRgb(back, [0, 0, 0], .4)); g.fill(m); }, w / 2, y, r * .68); g.font = `600 ${r * 1.7}px 'IBM Plex Mono',monospace`; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = rgba(c); g.fillText('[', w / 2 - r * 1.75, y); g.fillText(']', w / 2 + r * 1.75, y); }
});
// a question in the builder's row
Object.assign(SKINS.terminal, {
  // a window of its own
  card(g, s){
    const { w, h, u, c } = s, H = h - 3 * u, T = 19 * u, lit = luminance(rgbToHex(...c)) < .2 ? Brush.shade(c, .4) : c; this.shade(g, 5 * u, 5 * u, w - 1 * u, H - 1 * u, .5, [0, 0, 0], 1.6 * u); g.fillStyle = rgba(mixRgb([3, 11, 6], c, .07)); g.fillRect(0, 0, w, H);
    g.fillStyle = rgba(lit, s.here ? 1 : .24); g.fillRect(0, 0, w, T); if (!s.here) this.shade(g, 34 * u, 3 * u, w - 64 * u, T - 6 * u, .24, rgba(lit), 1.6 * u); this.scan(g, 0, 0, w, H, .22);
    g.fillStyle = s.here ? textOn(rgbToHex(...lit)) : rgba(lit); g.font = `${15 * u}px 'VT323',monospace`; g.textBaseline = 'middle'; g.textAlign = 'right'; g.fillText('[x]', w - 6 * u, T * .53); g.textAlign = 'left'; g.fillText(s.cover ? 'QUIZ' : 'Q', 7 * u, T * .53);
    const draw = () => { g.strokeStyle = rgba(lit); g.lineJoin = 'miter'; g.lineWidth = 1.5 * u; g.strokeRect(0, 0, w, H); g.beginPath(); g.moveTo(0, T); g.lineTo(w, T); g.stroke(); }; if (s.here) this.glow(g, lit, 13 * u, draw); draw();
  }
});
}
Pack.here.add('looks/terminal.big.js');
