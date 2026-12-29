/* Winter Holidays, on the big screen only: the last lap, the tune, the vote chart, the builder's cards */
"use strict";
{
/* Winter Holidays: sledges downhill, over jumps, by the northern lights */
RACE.winter = {
  say: {
    title: { solo: ['The great sledge run', 'Downhill, and nobody brakes', 'Last run of the day', 'Sledges out, hats on'], pairs: ['Downhill. They tumble in pairs.', 'Last run: two go at a time'], photo: ['The sledge run, neck and neck', 'All of them reach the line together'] },
    sub: { solo: n => [`${n} sledges, one finish`, `${n} still on their sledges`, `${n} left on the hill`], pairs: n => [`${n} on the hill. Two tumble each round.`, `${n} sledges, and soon far fewer`], photo: n => [n > 2 ? `All ${n} level on the last slope` : 'Level on the last slope', 'Not a mitten between them'] }
  },
  tilt: [.15, .02], pace: 8.5, leap: 62,
  ramps: { gap: 15, W: 92, H: 24, col: [240, 246, 255], draw(g, W, H, w, i){
    const top = new Path2D(), side = new Path2D(); top.moveTo(-W, -3); top.quadraticCurveTo(-W * .4, -4, 4, -H - 6); top.lineTo(-4, -H + 3); top.quadraticCurveTo(-W * .4, 3, -W - 6, 4); top.closePath(); side.moveTo(-W - 6, 4); side.quadraticCurveTo(-W * .4, 3, -4, -H + 3); side.quadraticCurveTo(3, -H * .4, 0, 6); side.closePath();
    g.fillStyle = 'rgba(40,70,150,.3)'; g.beginPath(); g.ellipse(-W * .4, 5, W * .72, 7, 0, 0, TAU); g.fill(); g.fillStyle = Brush.grad(g, -W, 0, 0, 0, [0, '#dbe7fc'], [1, '#93abdf']); g.fill(side); g.fillStyle = Brush.grad(g, -W, 0, 4, 0, [0, '#eef4ff'], [1, '#ffffff']); g.fill(top); g.strokeStyle = 'rgba(72,116,214,.75)'; g.lineWidth = 3; g.beginPath(); g.moveTo(1, -H - 4); g.lineTo(-6, -H + 2); g.stroke();
    g.strokeStyle = '#8a5a34'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-2, -H - 4); g.lineTo(-2, -H - 28); g.stroke(); g.fillStyle = i ? '#e23c4a' : '#ffcf4a'; g.beginPath(); g.moveTo(-3, -H - 28); g.lineTo(-20, -H - 23); g.lineTo(-3, -H - 17); g.fill(); } },
  y0: .44, y1: .92, wide: 64, shade: 'rgba(40,70,150,.36)', hitch: [-32, -47], head: [-10, -72], name: { h: 1.62, pad: 2.6 }, chequer: ['#f7faff', '#c02f3e'],
  sky(g, w){
    const { W, y0, cols } = w, b = cols[0], r = sceneRand(5), h = y0 + 30, nz = noiseFn(9);
    g.fillStyle = Brush.grad(g, 0, 0, 0, h, [0, mixRgb(b, [3, 6, 26], .62)], [.55, mixRgb(b, [30, 58, 130], .3)], [1, mixRgb(b, [128, 160, 228], .62)]); g.fillRect(0, 0, W, w.H);
    for (let i = 0; i < W * h / 2600; i++){ const y = r() ** 1.4 * h; g.fillStyle = `rgba(226,236,255,${(.2 + r() * .7) * (1 - y / h * .7)})`; g.beginPath(); g.arc(r() * W, y, .5 + r() ** 4 * 1.5, 0, TAU); g.fill(); }
    // the northern lights hang in folds, low over the mountains
    g.globalCompositeOperation = 'lighter'; const green = mixRgb(cols[3], [90, 255, 180], .55);
    for (const [seed, y, tall, a, col] of [[2.2, .82, .62, .2, green], [7.7, .95, .5, .16, mixRgb(green, [150, 110, 255], .6)]]) for (let x = 0; x < W; x += 3){
      const u = x / W * 3.4, n = nz(u * 2 + seed, 3, 3), top = h * (y + (nz(u + seed, 1, 2) - .5) * .5), len = h * tall * (.35 + n), s = a * sstep(.24, .66, n) * (.55 + .45 * nz(u * 16, seed, 2)), q = g.createLinearGradient(0, top - len, 0, top + 8);
      q.addColorStop(0, rgba(col, 0)); q.addColorStop(.75, rgba(col, s)); q.addColorStop(.96, rgba(mixRgb(col, WHITE, .3), s * 1.5)); q.addColorStop(1, rgba(col, 0)); g.fillStyle = q; g.fillRect(x, top - len, 3.2, len + 8);
    }
    g.globalCompositeOperation = 'source-over';
  },
  hills(w){
    const far = mixRgb(w.cols[0], [120, 150, 222], .55);
    return [
      // the mountains of the winter scene, in the moon (so far off that they never repeat)
      { len: 2300, h: 190, v: .03, flat: true, y: w => w.y0 + w.dip * .25, draw(g, L, H){ if (this.done) return; this.done = true; const S = LIVE.winter, f = { W: L * .62, H: L * .34, small: true, nz: noiseFn(7), gH: H * .66, hor: H * .62 - H * .066 }, R = S.relief(f); for (let i = 0; i < R.h.length; i++) R.h[i] *= .72; g.save(); g.translate(0, H * .24); g.scale(1 / .62, .76 / .62); S.peaks(f, g, R, { dim: mixRgb(far, [56, 84, 160], .6), lit: [226, 236, 255], hz: far }, mixRgb(far, [40, 56, 110], .6)); g.restore(); } },
      { len: 1900, h: 120, v: .14, draw(g, L, H){      // the wood, tree behind tree in the mist
        const r = sceneRand(8), rows = [[.55, 46, mixRgb(far, [40, 70, 120], .55), 60], [.3, 62, mixRgb([20, 58, 72], far, .3), 44]];
        for (const [sn, h, col, n] of rows){ for (let i = 0; i < n; i++) LIVE.winter.pine(g, (i + r()) / n * L, H + 4, h * (.7 + r() * .7), col, sn, r); g.fillStyle = Brush.grad(g, 0, H - 40, 0, H, [0, rgba(far, 0)], [1, rgba(far, .8)]); g.fillRect(0, H - 40, L, 40); }
      } },
      { len: 1700, h: 200, v: .42, y: w => w.y0 + 5, draw(g, L, H, w){      // firs and cabins at the edge of the run
        const r = sceneRand(21); for (let i = 0; i < 17; i++){ const x = (i + r() * .7) / 17 * L; if (i === 4 || i === 12){ const f = { c: w.cols }; LIVE.winter.cabin(f, g, x, H - 6, .78, r); stamp(g, [255, 196, 96], f.cab.win[0], f.cab.win[1], 60, .5); g.globalAlpha = 1; } else LIVE.winter.pine(g, x, H - r() * 5, 70 + r() * 66, [18, 62, 56], .9, r); }
      } }
    ];
  },
  ground(g, L, D, w){
    const r = sceneRand(33), U = w.U / 100; g.fillStyle = '#dde8fc'; g.fillRect(0, 0, L, D);
    // corduroy left by the groomer
    for (let y = D * .12; y < D; y += 5 * U + y * .006){ g.strokeStyle = 'rgba(122,152,220,.2)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(0, y); g.lineTo(L, y); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(0, y + 1.5); g.lineTo(L, y + 1.5); g.stroke(); }
    // blue lines sprayed across the run, and what earlier sledges left
    for (let i = 0; i < 6; i++) Race.round(g, L, (i + .3) / 6 * L, 40, g => { for (let j = 0; j < 90; j++){ const y = j / 90 * D; g.fillStyle = `rgba(58,104,214,${.1 + r() * .16})`; g.beginPath(); g.ellipse((r() - .5) * 7, y, 3 + r() * 3, D / 150 + 1, 0, 0, TAU); g.fill(); } });
    for (let i = 0; i < 9; i++){ const y0 = D * (.16 + r() * .8), n = 1 + Math.floor(r() * 3), a = 3 + r() * 9, p = r() * TAU; for (const o of [0, 11 * U]){ const line = d => { g.beginPath(); for (let x = 0; x < L + 24; x += 24) g.lineTo(x, y0 + o + d + Math.sin(x / L * TAU * n + p) * a); g.stroke(); }; g.strokeStyle = 'rgba(96,128,206,.34)'; g.lineWidth = 2.6 * U; line(0); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1; line(2.2 * U); } }
    // a hare has crossed, twice
    for (const [x, k] of [[L * .2, 1], [L * .66, -1]]) for (let j = 0; j < 11; j++) Race.round(g, L, x + k * j * 13 * U, 20, g => { g.fillStyle = 'rgba(84,116,196,.42)'; for (const [dx, dy, a, b] of [[0, 0, 4, 1.8], [2, 6, 4, 1.8], [-8, 2, 2, 1.5], [-10, 5, 2, 1.5]]){ g.beginPath(); g.ellipse(dx * U * k, D * (.1 + j * .085) + dy * U, a * U, b * U, 0, 0, TAU); g.fill(); } });
    for (let i = 0; i < 130; i++){ const x = r() * L, y = D * (.04 + r() * .94), s = (2 + r() ** 3 * 13) * U * (.6 + y / D * .6); Race.round(g, L, x, s * 2, g => { g.fillStyle = 'rgba(78,112,196,.34)'; g.beginPath(); g.ellipse(s * .3, y + s * .34, s * 1.1, s * .42, 0, 0, TAU); g.fill(); g.fillStyle = Brush.ball(g, 0, y, s, [0, '#ffffff'], [.6, '#eef4ff'], [1, '#a8bdea']); g.beginPath(); g.ellipse(0, y, s, s * .66, 0, 0, TAU); g.fill(); }); }
    for (let i = 0; i < 260; i++){ g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(r() * L, r() * D, 1.4, 1.4); }
    // the far bank
    for (let i = 0; i < 26; i++) Race.round(g, L, (i + r()) / 26 * L, 90 * U, g => { const s = (30 + r() * 46) * U; g.fillStyle = Brush.grad(g, 0, -s * .3, 0, s * .42, [0, '#f6f9ff'], [1, '#aabfec']); g.beginPath(); g.ellipse(0, 0, s * 1.5, s * .36, 0, 0, TAU); g.fill(); });
  },
  light(g, w){
    const { W, y0 } = w, H = y0 + w.D; g.fillStyle = Brush.grad(g, 0, y0, 0, H, [0, 'rgba(96,130,214,.5)'], [.16, 'rgba(110,142,220,.18)'], [.5, 'rgba(120,150,226,.05)'], [1, 'rgba(20,34,104,.36)']); g.fillRect(0, y0, W, H - y0);
    const q = g.createRadialGradient(W / 2, y0 + (H - y0) * .4, W * .25, W / 2, y0 + (H - y0) * .4, W * .7); q.addColorStop(0, 'rgba(18,34,100,0)'); q.addColorStop(1, 'rgba(14,26,86,.42)'); g.fillStyle = q; g.fillRect(0, y0, W, H - y0);
  },
  far: [
    { key: 'lamp', gap: 560, y: w => w.y0 + 7, W: 210, H: 200, foot: 14, draw(g){ stamp(g, [255, 206, 120], 22, -118, 70, .55); g.globalAlpha = 1; g.save(); g.scale(1, .2); stamp(g, [255, 214, 140], 14, 0, 64, .7); g.restore(); g.globalAlpha = 1; g.strokeStyle = '#4a3226'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -146); g.stroke(); g.strokeStyle = '#7a563c'; g.lineWidth = 2; g.beginPath(); g.moveTo(-2, 0); g.lineTo(-2, -146); g.stroke(); g.strokeStyle = '#4a3226'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -138); g.lineTo(24, -138); g.stroke(); g.fillStyle = '#2b1c18'; g.fillRect(14, -134, 16, 4); g.fillStyle = Brush.ball(g, 22, -118, 12, [0, '#fffbe2'], [.6, '#ffd069'], [1, '#e08c2c']); g.fillRect(15, -130, 14, 20); g.strokeStyle = '#2b1c18'; g.lineWidth = 1.6; g.strokeRect(15, -130, 14, 20); g.fillStyle = '#2b1c18'; g.fillRect(13, -110, 18, 4); g.fillStyle = '#f4f8ff'; g.beginPath(); g.ellipse(0, -147, 7, 4, 0, 0, TAU); g.ellipse(22, -136, 10, 3, 0, 0, TAU); g.fill(); } },
    // people made of snow have come out to watch
    { key: 'fan', hop: 5, gap: 118, odds: .62, jit: .7, n: 6, y: w => w.y0 + 12, s: .92, W: 80, H: 96, foot: 6, draw(g, n, w){
      const col = w.team[n % w.team.length], ball = (y, q) => { g.fillStyle = Brush.ball(g, 0, y, q, [0, '#ffffff'], [.55, '#e4ecfc'], [1, '#8ea6da']); g.beginPath(); g.arc(0, y, q, 0, TAU); g.fill(); };
      g.fillStyle = 'rgba(56,86,166,.4)'; g.beginPath(); g.ellipse(4, 0, 24, 5, 0, 0, TAU); g.fill(); g.strokeStyle = '#4a3324'; g.lineWidth = 2.6; g.beginPath(); const up = n % 2 ? -62 : -44; g.moveTo(-12, -36); g.lineTo(-32, up); g.moveTo(12, -36); g.lineTo(32, n % 3 ? -64 : -40); g.stroke();
      if (n === 1 || n === 4){ g.fillStyle = rgba(w.team[(n + 2) % 5]); g.beginPath(); g.moveTo(32, -64); g.lineTo(32, -84); g.lineTo(12, -76); g.lineTo(32, -70); g.fill(); } ball(-16, 18); ball(-41, 14); ball(-61, 11);
      g.fillStyle = '#1b1e2c'; for (const [x, y] of [[-4, -64], [4, -64], [0, -44], [0, -37]]){ g.beginPath(); g.arc(x, y, 1.7, 0, TAU); g.fill(); } g.beginPath(); g.ellipse(0, -55.5, 3.4, 2.6, 0, 0, TAU); g.fill(); g.fillStyle = '#ff8a3d'; g.beginPath(); g.moveTo(0, -62.5); g.lineTo(9, -59.6); g.lineTo(0, -58.4); g.fill();
      g.strokeStyle = rgba(col); g.lineWidth = 6; g.beginPath(); g.moveTo(-10, -51); g.quadraticCurveTo(0, -46, 10, -51); g.stroke(); if (n % 2){ g.fillStyle = rgba(col); g.beginPath(); g.moveTo(-11, -67); g.quadraticCurveTo(-9, -84, 0, -84); g.quadraticCurveTo(9, -84, 11, -67); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-12.5, -70, 25, 5.4, 2.7); g.arc(0, -85, 4.4, 0, TAU); g.fill(); }
    } }
  ],
  near: [{ key: 'pole', gap: 1500, jit: .6, y: w => w.H * 1.2, s: 1.15, W: 130, H: 190, foot: 4, sway: .03, draw(g, n, w){ g.shadowColor = 'rgba(8,16,60,.6)'; g.shadowBlur = 5 * g.k; g.strokeStyle = Brush.grad(g, -4, 0, 4, 0, [0, '#ff6a72'], [1, '#8e1626']); g.lineWidth = 7; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -150); g.stroke(); g.fillStyle = Brush.grad(g, 0, -150, 56, -120, [0, '#d9303f'], [1, '#8c1524']); g.beginPath(); g.moveTo(3, -152); g.bezierCurveTo(24, -162, 34, -134, 56, -146); g.lineTo(52, -106); g.bezierCurveTo(34, -98, 22, -124, 3, -112); g.fill(); g.shadowBlur = 0; g.fillStyle = '#eef4ff'; g.beginPath(); g.ellipse(0, 0, 32, 13, 0, 0, TAU); g.fill(); } }],
  ride(c, r, w){
    const col = r.col, dk = mixRgb(col, [18, 14, 50], .45), lt = mixRgb(col, WHITE, .4), key = r.i, crouch = r.push * 4, bob = Math.sin(r.t * 13 + r.p) * 1.4 * r.go;
    Race.part(c, 'sled' + key, 72, 46, 150, 54, g => {
      const runner = (dx, dy, a, b) => { const p = new Path2D(); p.moveTo(-60 + dx, -4 + dy); p.quadraticCurveTo(-58 + dx, -1 + dy, -50 + dx, -1 + dy); p.lineTo(40 + dx, -1 + dy); p.bezierCurveTo(62 + dx, -1 + dy, 70 + dx, -16 + dy, 62 + dx, -29 + dy); p.bezierCurveTo(57 + dx, -36 + dy, 48 + dx, -30 + dy, 52 + dx, -23 + dy); g.strokeStyle = a; g.lineWidth = 5; g.stroke(p); g.strokeStyle = b; g.lineWidth = 1.6; g.save(); g.translate(-.6, -1.2); g.stroke(p); g.restore(); };
      const leg = (x, dx, dy, a) => { g.strokeStyle = a; g.lineWidth = 4; g.beginPath(); g.moveTo(x + dx, -2 + dy); g.lineTo(x + 3 + dx, -16 + dy); g.stroke(); };
      runner(8, -7, '#6b1722', '#9c2c3a'); for (const x of [-42, -4, 32]) leg(x, 8, -7, '#54311f');
      // slats, seen a little from above
      for (let i = 0; i < 3; i++){ const y = -26 + i * 3.4, x = 8 - i * 3.4; g.fillStyle = ['#a86f3e', '#bd8048', '#cf9054'][i]; g.beginPath(); g.moveTo(-58 + x, y); g.lineTo(46 + x, y); g.lineTo(44 + x - 1, y + 3); g.lineTo(-60 + x - 1, y + 3); g.fill(); }
      g.fillStyle = Brush.grad(g, 0, -17, 0, -12, [0, '#d99c5e'], [1, '#7d4c26']); g.beginPath(); g.roundRect(-61, -17, 106, 5, 2); g.fill(); g.strokeStyle = 'rgba(80,44,20,.6)'; g.lineWidth = .8; g.beginPath(); g.moveTo(-55, -14.6); g.lineTo(-20, -14.2); g.moveTo(-6, -15); g.lineTo(38, -14.6); g.stroke();
      // a blanket hangs over the side
      const bl = new Path2D(); bl.moveTo(-46, -28); bl.lineTo(8, -28); bl.lineTo(2, -8); bl.quadraticCurveTo(-24, -5, -50, -8); bl.closePath(); Brush.drop(g, bl, Brush.grad(g, 0, -28, 0, -6, [0, lt], [.35, col], [1, dk]), 'rgba(20,20,60,.4)', 3, 0, 1.5);
      g.save(); g.clip(bl); g.strokeStyle = rgba(mixRgb(col, WHITE, .75)); g.lineWidth = 1.8; g.beginPath(); for (let x = -54; x < 14; x += 8){ g.lineTo(x, -11); g.lineTo(x + 4, -15); } g.stroke(); g.fillStyle = rgba(mixRgb(col, WHITE, .75)); g.fillRect(-60, -9.4, 80, 1.5); g.restore();
      runner(0, 0, '#c42f3e', '#ff8b90'); for (const x of [-42, -4, 32]) leg(x, 0, 0, '#8a5a34');
      g.strokeStyle = '#dfe8f7'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-50, 1); g.lineTo(42, 1); g.stroke();
    });
    // the reins, then whoever holds them: boots against the front, leaning in
    c.strokeStyle = '#e8d6b0'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(56, -30); c.quadraticCurveTo(36, -22 + bob, 15 + crouch, -37 + bob); c.stroke();
    c.save(); c.translate(crouch, bob * .5);
    Race.part(c, 'body' + key, 40, 58, 90, 64, g => {
      g.strokeStyle = '#232a4e'; g.lineWidth = 12; g.beginPath(); g.moveTo(-16, -25); g.quadraticCurveTo(4, -38, 22, -26); g.stroke(); g.strokeStyle = '#394478'; g.lineWidth = 3; g.beginPath(); g.moveTo(-12, -30); g.quadraticCurveTo(4, -39, 19, -30); g.stroke();
      const boot = Brush.poly([[17, -31], [28, -34], [35, -22], [38, -16], [22, -14]]); g.fillStyle = Brush.grad(g, 0, -34, 0, -14, [0, '#8a5230'], [1, '#4c2816']); g.fill(boot); g.strokeStyle = '#4c2816'; g.lineWidth = 3; g.stroke(boot); g.fillStyle = '#f2f6ff'; g.beginPath(); g.roundRect(14, -36, 13, 6, 3); g.fill();
      const coat = new Path2D(); coat.moveTo(-30, -20); coat.bezierCurveTo(-38, -40, -28, -53, -12, -53); coat.bezierCurveTo(2, -53, 6, -40, 1, -22); coat.quadraticCurveTo(-14, -15, -30, -20); g.fillStyle = Brush.grad(g, -34, -50, 6, -20, [0, lt], [.45, col], [1, dk]); g.fill(coat); Brush.inside(g, coat, 'rgba(10,8,44,.45)', 6, -3, -3);
      g.strokeStyle = rgba(dk, .8); g.lineWidth = 1.3; for (const y of [-43, -34, -26]){ g.beginPath(); g.moveTo(-33, y); g.quadraticCurveTo(-14, y + 5, 3, y); g.stroke(); }
    });
    // the arm, mitten round the rope
    c.strokeStyle = rgba(dk); c.lineWidth = 11; c.beginPath(); c.moveTo(-12, -44); c.quadraticCurveTo(-4, -31, 11, -37 + bob * .5); c.stroke(); c.strokeStyle = rgba(col); c.lineWidth = 8; c.stroke(); c.fillStyle = '#f7f9ff'; c.beginPath(); c.arc(13, -37 + bob * .5, 6, 0, TAU); c.fill(); c.fillStyle = rgba(lt); c.beginPath(); c.arc(14.5, -38 + bob * .5, 4.4, 0, TAU); c.fill();
    c.restore();
    const hx = -12 + crouch * 1.5, hy = -72 + bob; r.face(hx, hy, 48, .03 * r.push);
    if (!w.strip){ c.save(); c.translate(hx, hy); c.rotate(-.1); this.cap(c, r); c.restore(); }
  },
  cap(c, r){ Race.part(c, 'cap' + r.i, 26, 44, 52, 34, g => { const col = r.col, p = new Path2D(); p.moveTo(-18, -18); p.bezierCurveTo(-17, -34, -7, -37, 0, -37); p.bezierCurveTo(8, -37, 17, -34, 18, -18); p.closePath(); g.fillStyle = Brush.grad(g, -18, -36, 18, -18, [0, mixRgb(col, WHITE, .35)], [.5, col], [1, mixRgb(col, [18, 14, 50], .4)]); g.fill(p); g.save(); g.clip(p); g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 1.2; for (let x = -16; x < 18; x += 4){ g.beginPath(); g.moveTo(x, -17); g.quadraticCurveTo(x * .7, -30, 0, -38); g.stroke(); } g.restore(); g.fillStyle = Brush.grad(g, 0, -23, 0, -15, [0, '#ffffff'], [1, '#c6d5f4']); g.beginPath(); g.roundRect(-20.5, -23, 41, 8, 4); g.fill(); g.fillStyle = Brush.ball(g, 0, -38, 5.4, [0, '#ffffff'], [1, '#c6d5f4']); g.beginPath(); g.arc(0, -38, 5.4, 0, TAU); g.fill(); }); },
  // the scarf carries the name
  flag(g, r, w, W, H){
    const col = r.col, dk = mixRgb(col, [18, 14, 50], .35), p = new Path2D(); p.moveTo(3, 1); p.lineTo(W, 2); p.lineTo(W, H - 2); p.lineTo(3, H - 1); p.closePath();
    g.strokeStyle = rgba(col); g.lineWidth = 1.7; for (let y = 2; y < H; y += 3.1){ g.beginPath(); g.moveTo(4, y); g.lineTo(-6 + (y * 7 % 3), y + (y * 5 % 3) - 1); g.stroke(); }
    Brush.drop(g, p, rgba(col), 'rgba(14,20,70,.5)', 4, 0, 2); g.save(); g.clip(p); g.fillStyle = rgba(mixRgb(col, WHITE, .82)); g.fillRect(7, 0, 3.5, H); g.fillRect(13, 0, 2, H); g.fillRect(W - 7, 0, 3, H);
    g.strokeStyle = rgba(dk, .3); g.lineWidth = .8; for (let x = 0; x < W; x += 3.4){ g.beginPath(); for (let y = 0; y < H + 3; y += 3.4){ g.moveTo(x, y); g.lineTo(x + 1.7, y + 1.7); g.lineTo(x + 3.4, y); } g.stroke(); } g.fillStyle = Brush.grad(g, 0, 0, 0, H, [0, 'rgba(255,255,255,.2)'], [.3, 'rgba(255,255,255,0)'], [1, 'rgba(10,10,50,.22)']); g.fillRect(0, 0, W, H); g.restore();
    return { bg: rgbToHex(...col.map(Math.round)) };
  },
  trail(w, r, dt){ if (Math.random() < dt * 46 * r.go && r.hop < .1) Race.bit(r, { x: r.sx + (Math.random() * 90 - 56) * r.s, up: 1, vx: -40 - Math.random() * 90, vy: -50 - Math.random() * 150, g: 480, r: (3 + Math.random() * 6) * w.k, max: .35 + Math.random() * .4, col: [240, 246, 255], over: Math.random() < .6 }); },
  veil(c, w){
    const { W, H, t } = w; c.fillStyle = '#fff'; for (let i = 0; i < (w.small ? 40 : 90); i++){ const d = .5 + Race.luck(i, 1) * 1.6, span = W + 80, x = span - ((Race.luck(i, 2) * span + w.cam * d * .7 + t * 20 * d) % span) - 40, y = (Race.luck(i, 3) * H + t * 34 * d) % H, a = sstep(.2, .34, y / H) * .75; if (a < .02 || !Race.free(x, y)) continue; c.globalAlpha = a; c.beginPath(); c.ellipse(x, y, (.9 + d * .5) * (1 + w.go * 1.6), .9 + d * .5, 0, 0, TAU); c.fill(); } c.globalAlpha = 1;
  },
  post(g, w){
    const log = x => { g.strokeStyle = Brush.grad(g, x - 7, 0, x + 7, 0, [0, '#a5714a'], [.4, '#7c4f30'], [1, '#3a2219']); g.lineWidth = 13; g.lineCap = 'butt'; g.beginPath(); g.moveTo(x, 2); g.lineTo(x, -150); g.stroke(); g.lineCap = 'round'; g.fillStyle = '#eef4ff'; g.beginPath(); g.ellipse(x, 2, 22, 7, 0, 0, TAU); g.ellipse(x, -151, 9, 5, 0, 0, TAU); g.fill(); };
    log(-126); log(126); const b = Brush.round(-138, -146, 276, 62, 7); Brush.drop(g, b, Brush.grad(g, 0, -146, 0, -84, [0, '#a86c40'], [1, '#6b3f25']), 'rgba(8,14,50,.6)', 8, 0, 4); Brush.rub(g, b, 'wood', .5, 'source-over', .8, .4); g.strokeStyle = 'rgba(50,24,14,.7)'; g.lineWidth = 1.6; for (const y of [-125, -105]){ g.beginPath(); g.moveTo(-138, y); g.lineTo(138, y); g.stroke(); }
    Race.sign(g, w, 'FINISH', 0, -113, 230, 50, '#ffe9b8', { line: '#3c1f12', lw: 7 });
    const sn = new Path2D(); sn.moveTo(-142, -142); for (let i = 0; i <= 9; i++){ const x = -142 + i * 31.6; sn.quadraticCurveTo(x - 15, -158 - (i % 3) * 2, x, -146 + (i % 2) * 3); } sn.lineTo(142, -139); for (let i = 9; i >= 0; i--){ const x = -142 + i * 31.6; sn.quadraticCurveTo(x + 15, -134 + (i % 2) * 3, x, -141); } g.fillStyle = Brush.grad(g, 0, -158, 0, -134, [0, '#ffffff'], [1, '#bccdf0']); g.fill(sn);
    g.strokeStyle = '#1d3a30'; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < 6; i++){ const x = -130 + i * 43.4; g.moveTo(x, -84); g.quadraticCurveTo(x + 21.7, -66, x + 43.4, -84); } g.stroke();
  },
  signLive(c, w){ const B = LIVE.winter.BULBS; for (let i = 0; i < 18; i++){ const u = (i % 3 + .5) / 3, x = -130 + (Math.floor(i / 3) + u) * 43.4, y = -84 + 18 * 2 * u * (1 - u) + 3, col = B[i % B.length], on = .55 + .45 * Math.sin(w.t * 2.4 + i * 2.1); stamp(c, col, x, y, 13, .7 * on); c.globalAlpha = 1; c.fillStyle = rgba(mixRgb(col, WHITE, .5 * on)); c.beginPath(); c.arc(x, y, 2.8, 0, TAU); c.fill(); } },
  post0(g){ g.strokeStyle = Brush.grad(g, -7, 0, 7, 0, [0, '#a5714a'], [.4, '#7c4f30'], [1, '#3a2219']); g.lineWidth = 13; g.lineCap = 'butt'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -112); g.stroke(); g.fillStyle = '#eef4ff'; g.beginPath(); g.ellipse(0, 0, 24, 8, 0, 0, TAU); g.ellipse(0, -113, 9, 5, 0, 0, TAU); g.fill(); g.fillStyle = Brush.grad(g, 0, -108, 0, -70, [0, '#e23c4a'], [1, '#8f1a28']); g.beginPath(); g.moveTo(-6, -108); g.bezierCurveTo(-24, -114, -30, -98, -50, -104); g.lineTo(-47, -74); g.bezierCurveTo(-30, -68, -22, -82, -6, -76); g.fill(); },
  // a ledge deep in snow, with icicles under it
  slice(g, w){
    const { W, H, y0, y1 } = w, r = sceneRand(71), k = w.U / 50, lip = x => y1 + 3 * k + Math.sin(x * .017) * 2.4 + Math.sin(x * .049 + 2) * 1.6, top = x => y0 - 1 + Math.sin(x * .013 + 1) * 3 + Math.sin(x * .037) * 2, line = f => { const p = new Path2D(); for (let x = -8; x <= W + 8; x += 4) p.lineTo(x, f(x)); return p; };
    Race.cut(g, w, top, lip); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3 * k; g.stroke(line(x => top(x) + 1.5 * k));
    g.globalCompositeOperation = 'destination-over'; for (let x = -4; x < W; x += (5 + r() * 9) * k){ const len = (3 + r() ** 2 * 15) * k, wd = (2 + r() * 2.2) * k, y = lip(x); g.fillStyle = Brush.grad(g, x - wd, 0, x + wd, 0, [0, 'rgba(236,246,255,.95)'], [.45, 'rgba(178,208,248,.85)'], [1, 'rgba(120,158,226,.9)']); g.beginPath(); g.moveTo(x - wd, y - 1); g.quadraticCurveTo(x - wd * .2, y + len * .4, x, y + 4 * k + len); g.quadraticCurveTo(x + wd * .2, y + len * .4, x + wd, y - 1); g.fill(); }
    g.strokeStyle = 'rgba(92,124,204,.95)'; g.lineWidth = 7 * k; g.stroke(line(x => lip(x) + 1.4 * k)); g.globalCompositeOperation = 'source-over';
    g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 4 * k; g.stroke(line(x => lip(x) - 2 * k)); g.strokeStyle = 'rgba(150,178,238,.5)'; g.lineWidth = 2 * k; g.stroke(line(x => lip(x) + .4 * k));
  },
  // rolled up into a snowball
  lost(c, r, w, u){
    const R = Math.min(43, 22 + u * 42), a = -u * 7 * Math.min(1, u * 3), up = Math.max(0, Math.sin(Math.min(1, u * 2.6) * Math.PI)) * 46;
    c.fillStyle = this.shade; c.beginPath(); c.ellipse(0, 1, R * 1.05, 7, 0, 0, TAU); c.fill(); c.translate(0, -R - up); c.rotate(a);
    if (u < 2) for (const [q, k] of [[.7, 1], [2.9, -1]]){ c.save(); c.rotate(q); c.strokeStyle = '#c42f3e'; c.lineWidth = 5; c.beginPath(); c.moveTo(R * .5, 0); c.lineTo(R + 13, 0); c.quadraticCurveTo(R + 20, 6 * k, R + 15, 12 * k); c.stroke(); c.restore(); }
    Race.part(c, 'ball', 46, 46, 92, 92, g => { g.fillStyle = Brush.ball(g, 0, 0, 44, [0, '#ffffff'], [.6, '#e8f0ff'], [1, '#9fb5e6']); g.beginPath(); g.arc(0, 0, 44, 0, TAU); g.fill(); const q = sceneRand(3); for (let i = 0; i < 36; i++){ const an = q() * TAU, d = q() * 38; g.fillStyle = q() < .5 ? 'rgba(130,156,220,.35)' : 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(Math.cos(an) * d, Math.sin(an) * d, 2 + q() * 6, 1.5 + q() * 3, an, 0, TAU); g.fill(); } });
    r.face(0, 0, Math.min(46, R * 1.2), 0);
    c.fillStyle = '#f3f7ff'; for (let i = 0; i < 9; i++){ const q = i / 9 * TAU + .2, d = Math.min(46, R * 1.2) * .56; c.beginPath(); c.arc(Math.cos(q) * d, Math.sin(q) * d, 6 + (i * 5 % 4), 0, TAU); c.fill(); }
  },
  crash(w, r){ for (let i = 0; i < 34; i++) Race.bit(r, { vx: (Math.random() - .4) * 420, vy: -120 - Math.random() * 330, up: (10 + Math.random() * 40) * w.k, r: (5 + Math.random() * 12) * w.k, g: 620, max: .5 + Math.random() * .7, col: [240, 246, 255], over: true }); }
};
// Winter: a sleigh, a frozen lake, and everyone who can hold a bell
Band.TUNES.winter = {
  bpm: 114, bar: [4, 3], seed: 41, room: [1.8, 2.2, .016], echo: [1, .2, 3600], air: 1.5, tail: 2.6, chime: 'celesta', chimeAt: 79, gain: 0.853,
  form: 'I A A2 B A2 C B2', loop: 1, board: 'A2 B C B2', party: 'A2', lead: 'gl ce', enter: ['bs vo', 'dr.j dr.r', 'pz', 'ce dr.b', 'cl dr'],
  band: {
    gl: ['glock', .785, .18, .24, .08], ce: ['celesta', .48, .3, .24, .06], st: ['strings', .521, 0, .3, 0, { leg: .99 }], sp: ['strings', .3, 0, .32, 0, { at: [58, 77] }], cl: ['clarinet', .996, -.24, .22], hn: ['horns', .161, -.34, .3, 0, { at: [53, 69] }], pz: ['pizz', .141, .3, .18, 0, { at: [59, 76] }],
    bs: ['upright', .645, 0, .05, 0, { lo: 29, loose: .006 }], vo: ['choir', .173, 0, .4, 0, { at: [57, 76] }], hp: ['harp', .273, .24, .26], tr: ['tremolo', .324, 0, .32, 0, { at: [60, 79] }], ti: ['timp', .276, 0, .26],
  },
  kit: { k: ['kickSoft', .591], j: ['sleigh', .219, .24, .16], r: ['sleigh', .202, -.3, .16, .92], b: ['brush', .516, -.08, .14], t: ['triangle', .157, .38, .26], w: ['wood', .397, -.3, .18], v: ['woodLo', .369, -.24, .18], z: ['crash', .199, .1, .26, 1.1], s: ['snare', .552, 0, .16, 1.1], h: ['hatSoft', .483, .3, .1], x: ['wood', .318, .2, .18], m: ['tom', .241, .2, .2], n: ['tomLo', .232, -.2, .2], y: ['swell', .13, 0, .16], i: ['sleigh', .101, 0, .14] },
  grooves: {
    sleigh: { j: 'x.ox.ox.ox.o', b: '...x.g...x.g', k: 'x.....x.....', t: '............|.........x..' },
    trot: { j: 'X.xx.xX.xx.x', r: '..x..x..x..x', w: 'x..x..x..x..', v: '..x..x..x..x', b: '...x.....x..', k: 'x..x..x..x..' },
    soft: { j: 'x..o..x..o..', b: '...g.....g..' },
    tip: { j: 'x.....x.....', r: '...o.....o..', w: '......x.....|......x...x.', b: '...x.....x..' },
    fill: { j: 'x.xx.xx.xx.x', s: '......x.xxxx', k: 'x.....x.....', m: '......x..x..', n: '........x..x' },
    tada: { j: 'x.xx.xx.....', k: 'x..x..x.....', z: '......X.....', t: '......X.....' },
    dash: { j: 'xxxxxxxxxxxx', w: 'x..x..x..x..', v: '..x..x..x..x', k: 'x..x..x..x..', s: '...x.g...x.g' },
    roll: { i: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx', s: 'gggggggggggggggggggggggggggggggg', y: 'x...............................' },
  },
  parts: {
    I: { ch: 'G6 | Em7 | Am7 | D7', ce: 'd6.1 b5 g d6 b5 g d6 b5 g d6 b5 g | e6.1 b5 g e6 b5 g e6 b5 g e6 b5 g | e6.1 c a5 e6 c a5 e6 c a5 e6 c a5 | f#6.1 c a5 f#6 c a5 d.1 f# a c6 d f#', vo: '%', bs: '=1-----5-----', dr: 'soft', fill: 'fill' },
    A: { ch: 'G6 | E7 | Am7 | D7 | G/B Bbo | Am7 D7 | G6 E7 | Am7 D7', gl: 'd5.2 e.1 g.3 b.3 a.2 g.1 | g#5.3 b.2 g#.1 e.6 | a5.2 g.1 e.3 c.3 e.3 | f#5.2 e.1 d.3 a4.6 | d5.2 e.1 g.3 db6.2 bb5.1 g.3 | a5.3 c6.2 a5.1 f#.3 d.3 | b5.2 a.1 g.3 g#.2 b.1 d6.3 | c6.2 a5.1 e.3 d.3 -.3', bs: 'w', pz: '#...x.....x..', dr: 'sleigh', crash: 1 },
    A2: { of: 'A', ce: 'd6.2 e.1 g.3 b.3 a.2 g.1 | g#6.3 b.2 g#.1 e.6 | a6.2 g.1 e.3 c.3 e.3 | f#6.2 e.1 d.3 a5.6 | d6.2 e.1 g.3 db7.2 bb6.1 g.3 | a6.3 c7.2 a6.1 f#.3 d.3 | b6.2 a.1 g.3 g#.2 b.1 d7.3 | c7.2 a6.1 e.3 d.3 -.3', st: '-.6 d5.3 e.3 | e5.6 d.6 | c5.6 g.6 | f#5.6 e.3 d.3 | d5.6 e.6 | c5.6 c.6 | b4.6 d5.6 | c5.6 c.3 -.3', cl: '-.9 b4.2 d5.1 | -.6 b4.2 d5.1 g#.3 | -.9 c5.2 e.1 | -.6 f#4.2 a.1 c5.3 | -.12 | -.9 a4.2 c5.1 | -.12 | -.6 f#4.2 a.1 c5.3', dr: 'trot', fill: 'fill' },
    B: { ch: 'CM7 | Cm6 | Bm7 | E7b9 | Am7 | D9sus | GM7 | Dm7 G7', st: 'e5.6 g.3 b.3 | a5.6 g.3 eb.3 | d5.6 f#.3 a.3 | g#5.6 f.3 d.3 | c5.3 e.3 g.3 b.3 | a5.3 g.3 e.3 d.3 | f#5.9 d.3 | f5.6 b4.3 d5.3', hp: 'c4.1 g b e5 g b g e c b4 g e | c4.1 eb g a c5 eb g eb c a4 g eb | b3.1 f#4 a d5 f# a f# d b4 a f# d | g#3.1 d4 f b d5 f b f d b4 f d | a3.1 e4 g c5 e g e c a4 g e c | d4.1 g a c5 e g e c a4 g e d | g3.1 d4 f# b d5 f# d b4 f# d b3 g | f4.1 a c5 d f a g.1 f d b4 g f', hn: '%', bs: '=1-----5-----', dr: 'soft' },
    B2: { of: 'B', gl: 'e6.6 g.3 b.3 | a6.6 g.3 eb.3 | d6.6 f#.3 a.3 | g#6.6 f.3 d.3 | c6.3 e.3 g.3 b.3 | a6.3 g.3 e.3 d.3 | f#6.9 d.3 | f6.6 b5.3 d6.3', cl: '-.12 | -.6 c5.2 d.1 eb.3 | -.12 | -.6 d5.2 e.1 f.3 | -.12 | -.6 c5.2 d.1 e.3 | -.6 b4.2 d5.1 f#.3 | -.12', vo: '%', bs: 'w', dr: 'sleigh', fill: 'fill' },
    C: { ch: 'G6 | % | C6 | % | A7 | % | D7 | D7+', cl: 'g4.2 b.1 d5.2 b4.1 g.2 b.1 d5.3 | e5.2 d.1 b4.2 d5.1 g.6 | c5.2 e.1 g.2 e.1 c.2 e.1 g.3 | a5.2 g.1 e.2 g.1 c6.6 | c#5.2 e.1 g.2 e.1 a.2 g.1 e.3 | c#5.2 e.1 a.2 g.1 e.6 | d5.2 f#.1 a.2 f#.1 c6.2 a5.1 f#.3 | d5.2 f#.1 a#.2 f#.1 d6.3 -.3', ce: '-.12 | -.6 b6.2 g.1 d.3 | -.12 | -.6 c7.2 g6.1 e.3 | -.12 | -.6 g6.2 e.1 c#.3 | -.12 | -.6 d6.1 f# a# d7 a#6 f#', pz: '#x..x..x..x..', bs: '=1..5..1..5..', dr: 'trot', fill: 'fill' },
    T: { ch: 'Em7 | A7 | Am7 | D7 | Bm7 | E7 | Am7 | D7', bs: '=1..5..8..5..|1..5..1..a..', pz: '#...x.x...x..', vo: '%', ce: 'b5.3 -.3 d6.3 -.3 | c#6.3 -.3 g5.3 -.3 | c6.3 -.3 e6.3 -.3 | d6.3 -.3 a5.3 -.3 | d6.3 -.3 f#6.3 -.3 | e6.3 -.3 b5.3 -.3 | e6.3 -.3 g6.3 -.3 | f#6.3 -.3 c6.2 a5.1 f#.3', cl: '-.12 | -.6 e4.2 g.1 a.3 | -.12 | -.6 f#4.2 a.1 c5.3 | -.12 | -.6 g#4.2 b.1 d5.3 | -.12 | -.6 a4.2 c5.1 d.3', dr: 'tip' },
    K: { bar: [2, 3], ch: 'G | Am | Bm | C | D7 | D7', ce: 'd6.2 g.1 b.3 | e6.2 a.1 c7.3 | f#6.2 b.1 d7.3 | g6.2 c7.1 e.3 | a6.1 d7 f# a6 d7 f# | a7.6', gl: 'g5.3 b.3 | a5.3 c6.3 | b5.3 d6.3 | c6.3 e.3 | d6.3 f#.3 | a6.6', st: 'g5.6 | a5.6 | b5.6 | c6.6 | d6.6 | f#6.6', bs: '=1..1..', hn: '#x-----', ti: '-.6 | -.6 | -.6 | c3.3 c.1 c c | d3.1 d d d d d | d3.6', dr: 'count3' },
    H: { bar: [4, 8], ch: 'D7b9', tr: '#x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-', ce: '@01230123012301230123012301230123', ti: 'd3.1 d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d', dr: 'roll' },
    R: { ch: 'C:1 D:1 G69:2', gl: 'e6.2 g.1 f#.2 a.1 b.6', ce: 'c6.1 e g d f# a g.1 b d7 g b.2', st: 'g5.3 a.3 b.6', hn: '#X--X--X-----', bs: '=1--1--1-----', vo: '#x--x--x-----', ti: 'c3.3 d3.3 g2.6', dr: 'tada' },
    O: { bar: [2, 3], ch: 'G B7 | Bb Am | D7 | G', ce: 'd6.2 b5.1 d#6.2 b5.1 | d6.2 bb5.1 c6.2 a5.1 | -.6 | -.6', gl: 'g5.3 f#.3 | f5.3 e.3 | -.6 | -.6', cl: '-.6 | -.6 | f#4.3\' c4.3\' | b3.5 -.1', bs: '=......|......|1.....|1--...' },
    P: { bar: [2, 1], ch: 'Am7:1 D7:1', hn: '#XX', st: 'g5.1 f#', bs: '=11', ti: 'a2.1 d3', dr: 'steps' },
    W: { ch: 'G | C | G/D D7 | G D7', st: 'b5.3 d6.3 g.4 d.2 | e6.3 c.2 e.1 g.6 | d6.3 b5.3 c6.3 a5.3 | b5.6 a5.3 c6.3', gl: 'g6.2 b.1 d7.3 b6.3 g.3 | c7.2 g6.1 e.3 c.6 | b6.2 g.1 d.3 a.2 f#.1 d.3 | g6.1 b d7 b6 g d -.6', ce: 'd6.1 g b d7 b6 g d g b d7 b6 g | e6.1 g c7 e c g6 e g c7 e c g6 | d6.1 g b d7 b6 g d.1 f# a c7 a6 f# | d6.1 g b d7 b6 g f#.1 a c7 a6 f# d', hn: '%', vo: '%', bs: 'w', ti: 'g2.3 -.9 | c3.3 -.9 | d3.3 -.3 d.3 -.3 | g2.3 -.3 d3.1 d d d d d', dr: 'trot', crash: 1, fill: 'fill' },
    X: { ch: 'G6 | Em7 | C6 | D7', bs: '=1..5..1..5..', gl: 'g5.2 a.1 b.2 d6.1 b5.3 g.3 | g5.2 a.1 b.2 e6.1 b5.3 g.3 | g5.2 a.1 c6.2 e.1 c.3 g5.3 | a5.2 c6.1 d.2 f#.1 a.3 f#.3', ce: 'd6.1 g b d g b d g b d g b | e6.1 g b e g b e g b e g b | e6.1 g c7 e6 g c7 e6 g c7 e6 g c7 | f#6.1 a c7 f#6 a c7 f#6 a c7 f#6 a c7', st: 'd5.12 | e5.12 | g5.12 | f#5.6 a.6', hn: '#x.xx.xx.xx.x', dr: 'dash', fill: 'fill' },
  },
};
// the vote chart
Object.assign(SKINS.winter, {
  // striped poles with a hat of snow
  bar(g, s){
    const B = Brush, { w, h, u } = s, dim = s.state === 'dim', c = dim ? mixRgb(s.c, [120, 134, 170], .6) : s.c, W = 34 * u, x = w / 2 - W / 2, b = h + 12, p = B.round(x, 0, W, b, [9 * u, 9 * u, 0, 0]); B.drop(g, p, '#fff', 'rgba(6,14,50,.5)', 6 * u, 1 * u, 2 * u); g.save(); g.clip(p); g.fillStyle = dim ? '#c3cde4' : '#fdfdff'; g.fillRect(x, 0, W, b); g.fillStyle = rgba(c); for (let y = -30 * u; y < b + 40 * u; y += 22 * u){ g.beginPath(); g.moveTo(x, y + 20 * u); g.quadraticCurveTo(w / 2, y + 14 * u, x + W, y); g.lineTo(x + W, y + 11 * u); g.quadraticCurveTo(w / 2, y + 25 * u, x, y + 31 * u); g.fill(); g.fillRect(0, 0, 0, 0); g.save(); g.globalAlpha = .8; g.lineWidth = 1.8 * u; g.strokeStyle = rgba(c); g.beginPath(); g.moveTo(x, y + 36 * u); g.quadraticCurveTo(w / 2, y + 30 * u, x + W, y + 16 * u); g.stroke(); g.restore(); }
    g.fillStyle = B.grad(g, x, 0, x + W, 0, [0, 'rgba(20,30,80,.3)'], [.22, 'rgba(255,255,255,.45)'], [.42, 'rgba(255,255,255,0)'], [1, 'rgba(10,16,60,.5)']); g.fillRect(x, 0, W, b); g.restore();
    const sn = B.loop([[x - 5 * u, 5 * u], [x - 2 * u, -4 * u], [w / 2 - 7 * u, -9 * u], [w / 2 + 6 * u, -9 * u], [x + W + 2 * u, -4 * u], [x + W + 5 * u, 5 * u], [x + W - 4 * u, 10 * u], [w / 2 + 5 * u, 5 * u], [w / 2 - 4 * u, 9 * u], [x + 5 * u, 5 * u]]); B.drop(g, sn, '#fff', 'rgba(20,40,100,.4)', 3 * u, 0, 1.6 * u); g.fillStyle = B.grad(g, 0, -9 * u, 0, 10 * u, [0, '#ffffff'], [.6, '#eaf3ff'], [1, '#b7cdf0']); g.fill(sn);
    if (s.state === 'win'){ const P = [...Array(10)].map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? 5 : 11) * u; return [w / 2 + Math.cos(a) * r, -17 * u + Math.sin(a) * r]; }); g.save(); g.globalCompositeOperation = 'lighter'; stamp(g, [255, 214, 110], w / 2, -14 * u, 25 * u, .7); g.restore(); g.lineJoin = 'round'; g.fillStyle = B.grad(g, w / 2 - 9 * u, -28 * u, w / 2 + 9 * u, -8 * u, [0, '#fff6c4'], [.5, '#f7c948'], [1, '#c98a18']); g.fill(B.poly(P)); }
  },
  foot(g, s){
    const B = Brush, { w, u, fh } = s, dim = s.state === 'dim', c = dim ? mixRgb(s.c, [120, 134, 170], .5) : s.c, m = new Path2D(); m.moveTo(w / 2 - 46 * u, fh); m.bezierCurveTo(w / 2 - 40 * u, fh * .3, w / 2 - 26 * u, 0, w / 2, 0); m.bezierCurveTo(w / 2 + 26 * u, 0, w / 2 + 40 * u, fh * .3, w / 2 + 46 * u, fh); m.closePath(); B.drop(g, m, '#fff', 'rgba(8,20,70,.45)', 6 * u, 0, 2 * u); g.fillStyle = B.grad(g, 0, 0, 0, fh, [0, '#ffffff'], [.5, '#e6f0ff'], [1, '#a9c3ea']); g.fill(m); B.rub(g, m, 'speck', .3, 'soft-light', 1.5);
    const r = fh * .4, y = fh * .52; g.fillStyle = 'rgba(20,40,100,.35)'; g.beginPath(); g.arc(w / 2 + .6 * u, y + 1.6 * u, r, 0, TAU); g.fill(); g.fillStyle = B.ball(g, w / 2, y, r, [0, B.shade(c, .55)], [.5, c], [1, B.shade(c, -.45)]); g.beginPath(); g.arc(w / 2, y, r, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(w / 2 - r * .42, y - r * .5, r * .26, r * .14, -.7, 0, TAU); g.fill(); B.mark(g, s, k => { g.fillStyle = textOn(rgbToHex(...c)); g.fill(k); }, w / 2, y, r * .58);
  }
});
// a question in the builder's row
Object.assign(SKINS.winter, {
  // a door of the advent calendar, ajar when it is the one you're at
  card(g, s){
    const B = Brush, q = sceneRand(s.seed + 6), { w, h, u, c } = s, H = h - 3 * u, cream = [255, 249, 236], gold = [246, 200, 92], a = s.here ? 9 * u : 0, door = s.here ? B.poly([[0, 1 * u], [w - a, -4 * u], [w - a, H + 4 * u], [0, H - 1 * u]]) : B.round(0, 0, w, H, 3 * u);
    if (s.here){ const hole = B.round(0, 0, w + 1 * u, H, 3 * u); g.save(); g.shadowColor = 'rgba(255,206,104,1)'; g.shadowBlur = 16 * u * g.k; g.fillStyle = '#ffdf8e'; g.fill(hole); g.restore(); g.fillStyle = B.grad(g, w - 24 * u, 0, w, 0, [0, '#a85a12'], [.55, '#ffcf62'], [1, '#fff3c4']); g.fill(hole); }
    B.drop(g, door, rgba(B.shade(c, -.1)), 'rgba(6,12,40,.6)', 7 * u, s.here ? 4 * u : 0, 3.4 * u); g.fillStyle = B.grad(g, 0, 0, w, H * .4, [0, B.shade(c, .12)], [.7, c], [1, B.shade(c, s.here ? -.28 : -.1)]); g.fill(door); B.rub(g, door, 'paper', .26, 'multiply');
    g.save(); g.clip(door); g.strokeStyle = g.fillStyle = 'rgba(255,255,255,.62)'; const k = s.i % 4; for (let x = 6 * u; x < w; x += 13 * u) for (const y of [4.6 * u, H - 4.6 * u]){ if (k === 0){ g.lineWidth = 3 * u; g.beginPath(); g.moveTo(x - 4 * u, y + 5 * u); g.lineTo(x + 4 * u, y - 5 * u); g.stroke(); } else if (k === 1){ g.lineWidth = .9 * u; this.flake(g, x, y, 4 * u, x); } else if (k === 2){ g.beginPath(); g.moveTo(x, y - 4 * u); g.lineTo(x + 3.4 * u, y + 3 * u); g.lineTo(x - 3.4 * u, y + 3 * u); g.fill(); } else { g.beginPath(); g.arc(x, y, 1.9 * u, 0, TAU); g.fill(); } } g.restore();
    // the label
    const L = w - 16 * u - a, lab = B.round(8 * u, 9 * u, L, H - 18 * u, 4 * u); B.drop(g, lab, rgba(cream), 'rgba(40,10,20,.4)', 3 * u, 0, 1.4 * u); B.rub(g, lab, 'paper', .16, 'multiply'); g.strokeStyle = '#d9a94a'; g.lineWidth = 1.1 * u; g.stroke(B.round(10.6 * u, 11.6 * u, L - 5.2 * u, H - 23.2 * u, 2.6 * u));
    if (!s.here){ g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1 * u; g.setLineDash([3 * u, 2.4 * u]); g.stroke(B.round(1.6 * u, 1.6 * u, w - 3.2 * u, H - 3.2 * u, 2 * u)); g.setLineDash([]); g.fillStyle = 'rgba(20,10,30,.42)'; g.beginPath(); g.arc(w - 1 * u, H * .55, 5.4 * u, Math.PI / 2, -Math.PI / 2); g.fill(); }
    // a gold bauble for the number, and snow along the top
    const x = 24 * u, y = 27 * u, r = 13 * u; g.strokeStyle = '#a87420'; g.lineWidth = 1.2 * u; g.beginPath(); g.moveTo(x, 2 * u); g.lineTo(x, y - r); g.stroke(); B.drop(g, B.circle(x, y, r), '#a87420', 'rgba(50,20,10,.45)', 4 * u, 0, 2 * u); g.fillStyle = B.ball(g, x, y, r * 1.08, [0, '#fffbe2'], [.4, rgba(gold)], [1, '#b87d1e']); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = B.grad(g, x - 3 * u, 0, x + 3 * u, 0, [0, '#fff0b4'], [1, '#a26c18']); g.fillRect(x - 3 * u, y - r - 2.6 * u, 6 * u, 3.6 * u); if (s.cover) cardStar(g, x, y, 8.4 * u, '#5a2a10');
    const sn = new Path2D(), X1 = w - a + 2 * u, t = s.here ? -4 * u : 0; sn.moveTo(-3 * u, 3 * u); for (let x = -3 * u; x < X1; ){ const d = (9 + q() * 13) * u, e = Math.min(X1, x + d), z = t * (x / w); sn.quadraticCurveTo((x + e) / 2, z - (5 + q() * 4) * u, e, z + (q() - .5) * 2 * u); x = e; } for (let x = X1; x > -3 * u; ){ const d = (6 + q() * 10) * u, e = Math.max(-3 * u, x - d), z = t * (x / w); sn.quadraticCurveTo((x + e) / 2, z + (6 + q() * 6) * u, e, z + (2 + q() * 2) * u); x = e; } sn.closePath(); B.drop(g, sn, B.grad(g, 0, -6 * u, 0, 8 * u, [0, '#ffffff'], [1, '#c8dcf6']), 'rgba(10,20,60,.5)', 2.5 * u, 0, 1.4 * u);
  }
});
}
Pack.here.add('looks/winter.big.js');
