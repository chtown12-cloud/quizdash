/* Film Noir, on the big screen only: the last lap, the tune, the vote chart, the builder's cards */
"use strict";
{
/* Film Noir: the line-up. Five suspects against the wall with the lines on it.
   Whoever knows more has to step forward, into the light; the others get a
   stamp and may go. Between questions they walk through the rain to the late
   show */
RACE.noir = {
  show: true, lively: true, goal: 1.02,
  say: {
    title: { solo: ['The line-up', 'Somebody here knew everything', 'Step into the light'], pairs: ['The line-up. Two may go at a time.', 'Two at a time, and mind the step'], photo: ['The witness can’t decide', 'Nobody is above suspicion'] },
    sub: { solo: n => [`${n} suspects, and one who knew it all`, `${n} in the line-up, and ${n - 1} may go`, `${n} long coats, one bright mind`], pairs: n => [`${n} suspects. Two walk free each round.`, `${n} in the line-up, and it thins out fast`], photo: n => [n > 2 ? `All ${n} have the same story` : 'Both have the same story', 'And nobody says a word'] }
  },
  y0: .45, wide: 38, shade: 'rgba(0,0,0,.6)', hitch: [-32, -46], head: [0, -78], brim: .285, name: { h: 1.62, pad: 1.5, wave: 0 },
  STAMPS: ['Released', 'Has an alibi', 'Free to go', 'Wrong person', 'Not guilty'], BULB: [255, 252, 232],
  grey: v => [v, v, v + 4],
  ROOM: { name: 'room' }, ROAD: { name: 'road', wet: true },
  world(P, w){ P.here = w.strip && !w.dry ? this.ROAD : this.ROOM; },
  // ── The room ──
  set(w){
    const { W, H } = w; w.s = Math.min(w.s, H * .08, w.gap * (w.small ? .42 : .3)); w.yb = H * (w.small ? .635 : .672); w.yf = H * (w.small ? .8 : .888); w.foot0 = w.yb - H * .022; w.pipe = H * .252; w.hang = H * .335; w.sill = H * (w.small ? .845 : .921); w.u = H / 760; w.bright = [];
    // (in a light look it is day outside)
    w.ink = v => { const q = w.dark ? this.grey(v) : mixRgb(this.grey(Math.min(255, v + 40)), w.cols[0], .3); return mixRgb(q, w.cols[0], .06); };
  },
  foot(r, w){ const d = r.d = Math.min(1, r.lv * .92), m = w.W / 2; r.big = lerp(lerp(.8, 1.4, d), w.small ? 1.6 : 1.85, r === w.hero ? sstep(0, 1, w.end) : 0); r.sx = lerp(m + (r.hx - m) * lerp(.86, 1, d), m, r === w.hero ? sstep(0, 1, w.end) : 0); return lerp(w.yb, w.yf, d); },
  // the wall and the boards in front of it, as the lamps show them and as they are without
  wall(w, lit){
    const { W, H, yb, yf, foot0: y, u, ink } = w; return Race.pic(lit ? 'lit' : 'dim', W, H, g => {
      const f = lit ? 1 : w.dark ? .27 : .74, G = (v, a = 1) => rgba(ink(v * f), a), q = sceneRand(12), m = W / 2;
      g.fillStyle = Brush.grad(g, 0, H * .2, 0, y, [0, G(lit ? 150 : 70)], [.35, G(204)], [1, G(166)]); g.fillRect(0, 0, W, y); g.globalAlpha = lit ? .5 : .3; g.fillStyle = g.createPattern(Brush.tex('speck'), 'repeat'); g.fillRect(0, 0, W, y); g.globalAlpha = 1;
      for (let i = 0; i < 7; i++){ let X = q() * W, Y = H * (.3 + q() * .2); g.strokeStyle = G(90, .5); g.lineWidth = u; g.beginPath(); g.moveTo(X, Y); for (let j = 0; j < 5; j++) g.lineTo(X += (q() - .5) * 26 * u, Y += q() * 20 * u); g.stroke(); }
      // half a foot from line to line, and somebody has painted the numbers by hand
      g.textBaseline = 'middle'; for (let i = 0; i < 12; i++){ const Y = H * .366 + i * H * .0235, main = i % 2 === 0; if (Y > y - 12 * u) break; g.fillStyle = G(main ? 34 : 70, main ? .92 : .6); g.fillRect(0, Y - (main ? 1.5 : .6) * u, W, (main ? 3 : 1.2) * u); if (main){ const t = 13 - i / 2, s = `${t >> 1}′${t % 2 ? 6 : 0}″`; g.font = `700 ${17 * u}px "Libre Franklin",Arial,sans-serif`; for (const [X, al] of [[15 * u, 'left'], [W - 15 * u, 'right']]){ g.textAlign = al; const wd = g.measureText(s).width + 10 * u; g.fillStyle = G(198); g.fillRect(al === 'left' ? X - 5 * u : X - wd + 5 * u, Y - 10 * u, wd, 20 * u); g.fillStyle = G(24); g.fillText(s, X, Y + u); } } }
      // a street lamp outside, through the blind
      if (!lit){ g.save(); g.transform(1, .2, -.12, 1, W * .56, H * .335); g.fillStyle = w.dark ? 'rgba(236,238,250,.15)' : 'rgba(255,255,255,.4)'; for (let i = 0; i < 9; i++) if (i !== 4) g.fillRect(0, i * H * .031, W * .2, H * .017); g.restore(); }
      // skirting, boards, tape for every step
      g.fillStyle = Brush.grad(g, 0, y - 15 * u, 0, y, [0, G(120)], [.25, G(46)], [1, G(24)]); g.fillRect(0, y - 15 * u, W, 15 * u); g.fillStyle = Brush.grad(g, 0, y, 0, H, [0, G(74)], [.2, G(118)], [1, G(146)]); g.fillRect(0, y, W, H - y); g.save(); g.beginPath(); g.rect(0, y, W, H - y); g.clip(); g.globalAlpha = .6; g.fillStyle = g.createPattern(Brush.tex('speck'), 'repeat'); g.fillRect(0, y, W, H - y); g.globalAlpha = 1;
      const vy = H * .1, n = 26; for (let i = -n; i <= n; i++){ const a = i * W * .034, x = Y => m + a * (Y - vy) / (y - vy); g.fillStyle = G(20 + q() * 50, .12 + q() * .16); g.beginPath(); g.moveTo(x(y), y); g.lineTo(x(y) + W * .034, y); g.lineTo(m + (a + W * .034) * (H - vy) / (y - vy), H); g.lineTo(x(H), H); g.fill(); g.strokeStyle = G(14, .7); g.lineWidth = 1.4 * u; g.beginPath(); g.moveTo(x(y), y); g.lineTo(x(H), H); g.stroke(); }
      for (let i = 0; i < 6; i++){ const Y = lerp(yb, yf, i / 5) + 3 * u, h = lerp(2, 4.6, i / 5) * u; g.fillStyle = G(i ? 214 : 160, .8); g.fillRect(0, Y, W, h); g.fillStyle = G(10, .4); g.fillRect(0, Y + h, W, 1.2 * u); } g.fillStyle = Brush.grad(g, 0, y, 0, y + 26 * u, [0, 'rgba(0,0,0,.6)'], [1, 'rgba(0,0,0,0)']); g.fillRect(0, y, W, 26 * u); g.restore();
      // up there nobody sees anything but what is written
      const top = w.dark ? mixRgb(w.cols[0], BLACK, .35) : w.cols[0]; g.fillStyle = Brush.grad(g, 0, 0, 0, H * .37, [0, rgba(top)], [.6, rgba(top, .97)], [1, rgba(top, 0)]); g.fillRect(0, 0, W, H * .37);
    });
  },
  // one lamp's share of it
  share(w, key, x){ const { W, H, yf, hang } = w, a = Math.min(w.gap * .72, H * .26), cy = lerp(hang, yf, .57), b = (yf - hang) * .66; return { a, p: Race.pic(key, a * 2, H, g => { g.drawImage(this.wall(w, true), a - x, 0, W, H); g.globalCompositeOperation = 'destination-in'; g.translate(a, cy); g.scale(1, b / a); const v = g.createRadialGradient(0, 0, 0, 0, 0, a); v.addColorStop(0, '#000'); v.addColorStop(.6, 'rgba(0,0,0,.9)'); v.addColorStop(.84, 'rgba(0,0,0,.4)'); v.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = v; g.fillRect(-a, -H * 3, a * 2, H * 6); }) }; },
  pool(c, w, key, x, v){ if (v < .02) return; const { a, p } = this.share(w, key, x); c.globalAlpha = Math.min(1, v); c.drawImage(p, x - a, 0, a * 2, w.H); c.globalAlpha = 1; },
  lamp(c, w, x, v, swing, z = 1){
    const { u, pipe, hang, H } = w, L = hang - pipe, W2 = 62 * u; c.save(); c.translate(x, pipe); c.rotate(swing); c.strokeStyle = '#08080a'; c.lineWidth = 2.6 * u; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, L - 30 * u); c.stroke();
    if (v > .02){ c.globalCompositeOperation = 'lighter'; Stage.beam(c, 0, L - 4 * u, Math.PI / 2, w.yf - hang + 10 * u, w.gap * .3 * z, this.BULB, .5 * v); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
    c.drawImage(Race.pic('shade', W2 * 2, 60 * u, g => { g.translate(W2, 46 * u); g.fillStyle = Brush.grad(g, -46 * u, 0, 46 * u, 0, [0, '#050506'], [.28, '#8d8d93'], [.42, '#3c3c41'], [1, '#060607']); g.beginPath(); g.moveTo(-7 * u, -36 * u); g.lineTo(7 * u, -36 * u); g.lineTo(10 * u, -25 * u); g.bezierCurveTo(26 * u, -23 * u, 42 * u, -12 * u, 48 * u, 0); g.lineTo(-48 * u, 0); g.bezierCurveTo(-42 * u, -12 * u, -26 * u, -23 * u, -10 * u, -25 * u); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1.2 * u; g.beginPath(); g.moveTo(-40 * u, -8 * u); g.quadraticCurveTo(-28 * u, -21 * u, -9 * u, -23 * u); g.stroke(); g.fillStyle = '#26262a'; g.beginPath(); g.ellipse(0, 0, 48 * u, 8 * u, 0, 0, TAU); g.fill(); }), -W2, L - 46 * u, W2 * 2, 60 * u);
    c.globalAlpha = .2 + .8 * v; c.fillStyle = '#fffdf0'; c.beginPath(); c.ellipse(0, L, 45 * u, 6.6 * u, 0, 0, TAU); c.fill(); c.globalAlpha = 1; if (v > .02){ c.globalCompositeOperation = 'lighter'; stamp(c, this.BULB, 0, L + 3 * u, 74 * u, .8 * v); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; } c.restore();
  },
  // what they throw on the wall behind them
  cast(c, w, x, y, s, a){ if (a < .02) return; c.save(); c.beginPath(); c.rect(0, 0, w.W, w.foot0); c.clip(); c.translate(x, y); c.scale(s / 50, s / 50); c.fillStyle = `rgba(0,0,0,${a})`; c.beginPath(); c.moveTo(-11, 0); c.lineTo(-17, -16); c.lineTo(-12, -40); c.lineTo(-16, -57); c.quadraticCurveTo(-8, -64, 0, -63); c.quadraticCurveTo(8, -64, 16, -57); c.lineTo(12, -40); c.lineTo(17, -16); c.lineTo(11, 0); c.fill(); c.beginPath(); c.arc(0, -76, 17, 0, TAU); c.moveTo(27, -89); c.ellipse(0, -89, 27, 5.4, 0, 0, TAU); c.moveTo(-14, -90); c.bezierCurveTo(-14, -112, -4, -108, 0, -105); c.bezierCurveTo(4, -108, 14, -112, 14, -90); c.closePath(); c.fill(); c.restore(); },
  floor(c, x, y, s, a){ c.save(); c.translate(x, y + s * .04); c.scale(1, .2); stamp(c, BLACK, 0, 0, s * 1.05, a); c.restore(); c.globalAlpha = 1; },
  back(c, w){
    const { W, H, u, pipe } = w; c.drawImage(this.wall(w, false), 0, 0, W, H); const h = w.hero; if (h && w.end > .02) this.pool(c, w, 'mid', W / 2, w.end);
    c.fillStyle = '#060607'; c.fillRect(0, pipe - 4 * u, W, 8 * u); c.fillStyle = w.dark ? 'rgba(255,255,255,.2)' : 'rgba(255,255,255,.5)'; c.fillRect(0, pipe - 2.4 * u, W, 1.3 * u);
    if (h && w.crossed) this.stamp(c, w, 'Case closed', W / 2, H * .134, Math.min(W * .84, H * .68), -.04, w.t - w.crossed - .45);
  },
  // a rubber stamp comes down
  stamp(c, w, text, x, y, wd, a, t){
    if (t < 0) return; const z = w.calm ? 1 : 1 + (1 - clamp01(t / .13)) ** 2 * 1.5, p = Race.pic('st' + text, wd * 1.1, wd * .4, g => {
      const red = w.dark ? mixRgb(w.cols[1], [255, 40, 50], .3) : mixRgb(w.cols[1], BLACK, .12), q = sceneRand(text.length * 7), T = text.toUpperCase(); g.translate(wd * .55, wd * .2); let f = wd * .2; g.font = `900 ${f}px ${w.font}`; f *= Math.min(1.15, wd * .84 / g.measureText(T).width); g.font = `900 ${f}px ${w.font}`; const h = f * 1.42;
      g.fillStyle = 'rgba(248,246,238,.93)'; g.fill(Brush.round(-wd / 2, -h / 2, wd, h, wd * .02)); g.strokeStyle = g.fillStyle = rgba(red); g.lineWidth = wd * .02; g.stroke(Brush.round(-wd * .482, -h * .5 + wd * .018, wd * .964, h - wd * .036, wd * .016)); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(T, 0, f * .06);
      g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(248,246,238,.8)'; for (let i = 0; i < 90; i++){ g.beginPath(); g.arc((q() - .5) * wd, (q() - .5) * h, wd * (.001 + q() * q() * .006), 0, TAU); g.fill(); } g.globalCompositeOperation = 'source-over';
    }); c.save(); c.translate(x, y); c.rotate(a); c.scale(z, z); c.globalAlpha = clamp01(t / .08) * (c.fade ?? 1); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 8 * w.dpr; c.shadowOffsetY = 3 * w.dpr; c.drawImage(p, -wd * .55, -wd * .2, wd * 1.1, wd * .4); c.restore();
  },
  place(w, r){ const m = w.W / 2; return m + (r.hx - m) * .93; },
  act(c, r, w){
    const hero = r === w.hero, home = hero && w.crossed, end = hero ? w.end : 0, X = this.place(w, r), v = (.24 + .76 * r.d ** .8) * r.in, sw = w.calm ? 0 : Math.sin(w.T * 1.1 + r.lane * 2) * .016, s = w.s * r.big, x = r.sx, y = r.y, m = w.W / 2, side = (r.hx < m - 1 || Math.abs(r.hx - m) < 2 && r.lane % 2 ? -1 : 1);
    if (end < 1){ this.pool(c, w, 'l' + r.lane, X, v * (1 - end)); this.lamp(c, w, X, v * (1 - end), sw); } if (end > 0) this.lamp(c, w, m, end, 0, 1.5);
    this.cast(c, w, lerp(x + side * s * (.5 + r.d * .5), m + s * 1.1, end), w.yb + s * .1, s * 1.16, .5 * Math.max(v, end) * r.in); this.floor(c, x, y, s, .75); c.globalAlpha = r.in; const a = Race.person(c, r, x, y, s, home ? { place: 1, extra: false, show: 1 } : { extra: true, hop: r.hop * .35, joy: r.joy * .5 }); if (home) Race.crowned(c, a);
  },
  gone(c, r, w, u){
    if (u > 1.9) return; const X = this.place(w, r), on = u < 1.15 ? 1 : u < 1.24 ? .1 : u < 1.36 ? .7 : 0, v = (.3 + .7 * r.d) * on, s = w.s * r.big, f = 1 - sstep(1.36, 1.7, u); this.pool(c, w, 'l' + r.lane, X, v); this.lamp(c, w, X, v, w.calm ? 0 : Math.sin(u * 7) * .05 * Math.exp(-u * 1.5)); if (f < .02) return;
    this.floor(c, r.sx, r.y, s, .75 * f); c.globalAlpha = f; Race.person(c, r, r.sx, r.y, s, { extra: true, sag: 0, joy: sstep(.4, .6, u), hop: u > .45 && !w.calm ? Math.abs(Math.sin((u - .45) * 6)) * .16 : 0 }); c.fade = f; this.stamp(c, w, this.STAMPS[(r.lane * 2 + 1) % 5], r.sx, r.y - s * 1.02, Math.min(w.gap * (w.small ? 1.3 : .8), s * 3.6), -.17 + r.lane * .05, u); c.fade = 1;
  },
  front(c, w){
    // the press is here
    if (w.crossed && !w.calm){ const t = w.t - w.crossed; c.globalCompositeOperation = 'lighter'; for (const [t0, x, y] of [[.05, .13, .8], [.5, .88, .77], [1.05, .27, .84], [1.7, .76, .83], [2.5, .1, .78]]){ const v = (t - t0) * 2.6; if (v < 0 || v > 1) continue; stamp(c, WHITE, w.W * x, w.H * y, w.H * .36, .7 * (1 - v) ** 2); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
    // they can't see us through this
    c.drawImage(Race.pic('glass', w.W, w.H, g => { const { W, H, u, sill } = w; g.fillStyle = 'rgba(255,255,255,.035)'; for (const [a, b] of [[.05, .12], [.2, .03], [.74, .1]]){ g.beginPath(); g.moveTo(W * a + H * .3, H * .25); g.lineTo(W * (a + b) + H * .3, H * .25); g.lineTo(W * (a + b), sill); g.lineTo(W * a, sill); g.fill(); }
      const G = (v, a) => rgba(w.dark ? w.ink(v) : mixRgb(w.ink(v), BLACK, .3), a), e = 9 * u; for (const x of [0, W - e]){ g.fillStyle = Brush.grad(g, x, 0, x + e, 0, [0, G(8)], [.5, G(56)], [1, G(4)]); g.fillRect(x, H * .25, e, H); } g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, sill - 9 * u, W, 9 * u); g.fillStyle = Brush.grad(g, 0, sill, 0, H, [0, G(128)], [.05, G(74)], [.12, G(40)], [1, G(16)]); g.fillRect(0, sill, W, H - sill); for (let x = 26 * u; x < W; x += 92 * u){ g.fillStyle = G(16); g.beginPath(); g.arc(x, sill + 7 * u, 2.6 * u, 0, TAU); g.fill(); }
      const v = g.createRadialGradient(W / 2, H * .55, H * .45, W / 2, H * .55, Math.max(W, H) * .72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${w.dark ? .55 : .2})`); g.fillStyle = v; g.fillRect(0, H * .24, W, H); }), 0, 0, w.W, w.H);
  },
  plateAt(r, w){ return [lerp(r.hx, w.W / 2, r === w.hero ? w.end : 0), w.small ? w.nameY : w.H * .961]; },
  won(w){ if (!w.calm) for (let i = 0; i < 46; i++) w.bits.push({ x: Math.random() * w.W, z: w.H * (.22 - Math.random() * .5), vx: (Math.random() - .5) * 60, vy: 60 + Math.random() * 70, up: 0, g: 16, r: (9 + Math.random() * 6) * w.k, life: 0, max: 5 + Math.random() * 2, col: WHITE, seed: i, a: Math.random() * TAU, va: (Math.random() - .5) * 3, kind: 1, under: true }); },
  // a page of somebody's file, or a splash
  bit(c, b, w){ const y = b.z - b.up; if (b.kind === 1){ c.globalAlpha = Math.min(1, (b.max - b.life) * 1.5, b.life * 6); c.translate(b.x + Math.sin(b.a * 1.3) * b.r, y); c.rotate(Math.sin(b.a) * .5); c.scale(1, .3 + .7 * Math.abs(Math.cos(b.a * .9))); c.fillStyle = '#efede4'; c.fillRect(-b.r * .7, -b.r, b.r * 1.4, b.r * 2); c.fillStyle = 'rgba(20,20,24,.5)'; for (let i = 0; i < 4; i++) c.fillRect(-b.r * .5, -b.r * (.7 - i * .36), b.r * (i % 2 ? .7 : 1), b.r * .1); return; } c.globalAlpha = .8 * (1 - b.life / b.max); c.fillStyle = 'rgb(236,238,250)'; c.beginPath(); c.arc(b.x, y, b.r, 0, TAU); c.fill(); },
  // letters on black felt
  flag(g, r, w, W, H){ const p = Brush.round(1, 1, W - 2, H - 2, 3), k = H / 30; Brush.drop(g, p, Brush.grad(g, 0, 0, 0, H, [0, '#f4f3ee'], [.5, '#a5a4a2'], [1, '#6b6a69']), 'rgba(0,0,0,.75)', 6, 0, 3); const q = Brush.round(1 + 2.4 * k, 1 + 2.4 * k, W - 2 - 4.8 * k, H - 2 - 4.8 * k, 1.5); g.fillStyle = '#121214'; g.fill(q); g.save(); g.clip(q); g.fillStyle = 'rgba(255,255,255,.07)'; for (let y = 0; y < H; y += 3.1 * k) g.fillRect(0, y, W, k); g.restore(); return { bg: '#121214', fg: '#f6f3e8' }; },
  rope(){},
  // ── Through the rain ──
  ground(g, L, D, w){
    const q = sceneRand(71), U = w.U / 100, tar = 40; g.fillStyle = Brush.grad(g, 0, 0, 0, D, [0, this.grey(66)], [.12, this.grey(tar + 14)], [1, this.grey(tar)]); g.fillRect(0, 0, L, D); g.globalAlpha = .55; g.fillStyle = g.createPattern(Brush.tex('speck'), 'repeat'); g.fillRect(0, 0, L, D); g.globalAlpha = 1;
    // pavement and kerb
    const kb = D * .115; g.fillStyle = Brush.grad(g, 0, 0, 0, kb, [0, this.grey(112)], [1, this.grey(86)]); g.fillRect(0, 0, L, kb); const m = Math.round(L / (74 * U)); g.fillStyle = 'rgba(0,0,0,.4)'; for (let i = 0; i < m; i++) g.fillRect(i / m * L, 0, 1.4 * U, kb); g.fillStyle = '#c9c9ce'; g.fillRect(0, kb, L, 2.2 * U); g.fillStyle = '#0a0a0c'; g.fillRect(0, kb + 2.2 * U, L, 6 * U);
    // wet: long soft streaks of light
    for (let i = 0; i < 70; i++){ const x = q() * L, y = D * (.14 + q() * .86), s = (50 + q() * 190) * U, a = .05 + q() * .13; Race.round(g, L, x, s, g => { g.save(); g.scale(1, .1); stamp(g, [236, 236, 244], 0, y / .1, s, a); g.restore(); g.globalAlpha = 1; }); }
    for (const v of [.44, .7]) for (const d of [0, 15]){ const y = D * v + d * U; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, y - 1.4 * U, L, 4.8 * U); g.fillStyle = Brush.grad(g, 0, y, 0, y + 2.4 * U, [0, '#f2f2f5'], [1, '#77777d']); g.fillRect(0, y, L, 1.9 * U); }
    const n = Math.round(L / (190 * U)); for (let i = 0; i < n; i++){ g.fillStyle = 'rgba(226,224,214,.72)'; g.beginPath(); g.roundRect(i / n * L, D * .575, L / n * .46, 5.6 * U, 2 * U); g.fill(); }
    // puddles, each with some sky in it, and rain going in
    for (let i = 0; i < 17; i++){ const x = (i + q() * .9) / 17 * L, y = D * (.2 + q() * .76), s = (34 + q() * 62) * U, pts = Array.from({ length: 12 }, (_, j) => { const a = j / 12 * TAU, r = s * (.7 + q() * .45); return [Math.cos(a) * r, y + Math.sin(a) * r * .2]; }), rings = Array.from({ length: 4 }, () => [(q() - .5) * s * 1.1, (q() - .5) * s * .18, (3 + q() * 8) * U]); Race.round(g, L, x, s * 1.4, g => { const p = Brush.loop(pts); g.fillStyle = Brush.grad(g, 0, y - s * .22, 0, y + s * .22, [0, '#d2d2d9'], [.45, '#7c7c85'], [1, '#2a2a30']); g.fill(p); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1.2 * U; g.stroke(p); g.lineWidth = U; for (const [a, b, r] of rings){ g.beginPath(); g.ellipse(a, y + b, r, r * .3, 0, 0, TAU); g.stroke(); } }); }
    for (let i = 0; i < 3; i++){ const x = (i + .4) / 3 * L, y = D * [.3, .82, .54][i], R = 26 * U; Race.round(g, L, x, R * 2, g => { g.fillStyle = '#0b0b0d'; g.beginPath(); g.ellipse(0, y, R, R * .3, 0, 0, TAU); g.fill(); g.strokeStyle = '#8b8b92'; g.lineWidth = 1.6 * U; g.beginPath(); g.ellipse(0, y, R * .9, R * .26, 0, 0, TAU); g.ellipse(0, y, R * .5, R * .15, 0, 0, TAU); g.stroke(); }); }
  },
  light(g, w){ const { W, H, y0 } = w; g.fillStyle = Brush.grad(g, 0, y0, 0, H, [0, 'rgba(180,180,190,.36)'], [.14, 'rgba(120,120,130,.06)'], [.5, 'rgba(0,0,0,.04)'], [1, 'rgba(0,0,0,.56)']); g.fillRect(0, y0, W, H - y0); const q = g.createRadialGradient(W * .5, H * .7, W * .2, W * .5, H * .7, W * .62); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.74)'); g.fillStyle = q; g.fillRect(0, y0, W, H - y0); },
  // it goes on raining
  veil(c, w){ const T = w.calm ? 0 : w.t, k = w.k; c.strokeStyle = 'rgba(232,234,244,.2)'; for (const [n, lw, len, sp] of [[70, 1, 26, 1.5], [34, 1.7, 46, 2.1]]){ c.lineWidth = lw; c.beginPath(); for (let i = 0; i < n; i++){ const x = ((Race.luck(i, 61 + n) * 1.3 - T * .55 * sp * .3) % 1.3 + 1.3) % 1.3 * w.W, y = ((Race.luck(i, 62 + n) + T * sp) % 1.1) * w.H * 1.1 - 40; c.moveTo(x, y); c.lineTo(x - len * k * .34, y + len * k); } c.stroke(); } },
  ride(c, r, w){ const go = r.go; if (go > .05) c.rotate(.04 * go); w.dry = !!r.crown; Race.person(c, r, 0, 0, 43, { hop: Math.abs(Math.sin(r.t * 4.4 + r.p)) * .26 * go, joy: 0, extra: true }); w.dry = false; },
  trail(w, r, dt){ if (Math.random() < dt * 22 * r.go) Race.bit(r, { x: r.sx + (Math.random() - .5) * 24 * r.s, up: 1, vx: (Math.random() - .5) * 110, vy: -50 - Math.random() * 70, g: 380, r: (1 + Math.random() * 1.3) * r.s, max: .35 }); },
  // one red thing in every picture
  line(c, w, X){ const { y0, y1 } = w, d = w.U * .44, red = mixRgb(w.cols[1], [150, 0, 20], .3); c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); Race.slab(c, X - d * .56, d * 1.12, y0, y1); c.fill(); c.fillStyle = Brush.grad(c, 0, y0, 0, y1, [0, mixRgb(red, BLACK, .4)], [1, red]); c.beginPath(); Race.slab(c, X - d / 2, d, y0, y1); c.fill(); c.fillStyle = 'rgba(255,220,190,.34)'; c.beginPath(); for (const o of [-.44, .4]) Race.slab(c, X + d * o, d * .04, y0, y1); c.fill(); },
  // Tonight, at the Rialto
  post(g, w){
    const red = w.cols[1]; for (const x of [-122, 122]){ g.fillStyle = Brush.grad(g, x - 9, 0, x + 9, 0, [0, '#d9d9df'], [.35, '#5b5b62'], [1, '#101012']); g.fillRect(x - 7, -146, 14, 148); g.fillRect(x - 13, -6, 26, 9); g.fillStyle = 'rgba(0,0,0,.4)'; for (let y = -132; y < -12; y += 14) g.fillRect(x - 7, y, 14, 2); }
    const p = Brush.poly([[-128, -146], [128, -146], [134, -82], [-134, -82]]); Brush.drop(g, p, Brush.grad(g, 0, -146, 0, -82, [0, '#3a3a40'], [1, '#0d0d0f']), 'rgba(0,0,0,.8)', 12, 0, 6); g.save(); g.shadowColor = 'rgba(255,253,236,.7)'; g.shadowBlur = 14 * g.k; g.fillStyle = Brush.grad(g, 0, -136, 0, -93, [0, '#fffef6'], [1, '#dcdad0']); g.fillRect(-112, -136, 224, 43); g.restore(); g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1; for (let i = 1; i < 4; i++){ g.beginPath(); g.moveTo(-112, -136 + i * 10.7); g.lineTo(112, -136 + i * 10.7); g.stroke(); } Race.sign(g, w, 'FINISH', 0, -114.5, 190, 40, '#0c0c0e');
    g.save(); g.shadowColor = rgba(red); g.shadowBlur = 9 * g.k; g.strokeStyle = rgba(mixRgb(red, WHITE, .3)); g.lineWidth = 2.2; for (const y of [-141.4, -87]){ g.beginPath(); g.moveTo(-124, y); g.lineTo(124, y); g.stroke(); } g.restore();
  },
  signLive(c, w){ const f = Math.floor(w.calm ? 0 : w.t * 5); for (let i = 0; i < 17; i++) for (const y of [-146, -82]){ const x = -124 + i * 15.5, on = (i + f) % 3 === 0; if (on){ stamp(c, [255, 253, 236], x, y, 10, .7); c.globalAlpha = 1; } c.fillStyle = on ? '#fffef4' : '#8b8b93'; c.beginPath(); c.arc(x, y, 2.5, 0, TAU); c.fill(); } },
  post0(g){ g.strokeStyle = '#070708'; g.lineWidth = 9; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -92); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-2.6, -8); g.lineTo(-2.6, -90); g.stroke(); g.fillStyle = '#070708'; g.beginPath(); g.moveTo(-15, 2); g.lineTo(-7, -18); g.lineTo(7, -18); g.lineTo(15, 2); g.fill(); stamp(g, [255, 253, 236], 0, -112, 50, .9); g.globalAlpha = 1; g.fillStyle = Brush.ball(g, 0, -112, 17, [0, '#ffffff'], [.8, '#f0eee2'], [1, '#b9b7ae']); g.beginPath(); g.arc(0, -112, 16, 0, TAU); g.fill(); g.fillStyle = '#070708'; g.fillRect(-9, -98, 18, 5); g.fillRect(-6, -132, 12, 5); },
  // a length of film
  slice(g, w){
    const { W, H, y0, y1 } = w, k = w.U / 50, hole = (y, h) => { g.save(); g.globalCompositeOperation = 'destination-out'; const n = Math.round(W / (13 * k)); for (let i = 0; i < n; i++){ g.beginPath(); g.roundRect((i + .28) * W / n, y, 6 * k, h, 1.5 * k); g.fill(); } g.restore(); }; Race.cut(g, w, () => y0 - 9 * k, () => y1 + 12 * k); for (const [y, s] of [[y0 - 9 * k, 1], [y1 + 1.5 * k, -1]]){ g.fillStyle = Brush.grad(g, 0, y, 0, y + 10.5 * k, [0, '#1d1d21'], [.5, '#0a0a0c'], [1, '#1d1d21']); g.fillRect(0, y, W, 10.5 * k); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, s > 0 ? y : y + 10 * k, W, .6 * k); hole(y + 3 * k, 4.6 * k); }
  }
};
// Film Noir: a small band in a basement, long after midnight
Band.TUNES.noir = {
  bpm: 84, bar: [4, 3], seed: 19, room: [1.9, 2.2, .016], echo: [1, .22, 2200], air: 0, tail: 2.8, chime: 'vibes', chimeAt: 72, gain: 0.967, soft: .9,
  form: 'I A A2 B A2 C', loop: 1, board: 'A2 B C A', party: 'B', lead: 'mt', enter: ['bs', 'dr.s dr.b dr.w', 'vb', 'pn dr.r', 'sx dr'],
  band: {
    mt: ['mute', .808, .1, .28, .1, { lay: .012 }], sx: ['sax', 1.02, -.16, .28, .06, { lay: .014 }], pn: ['piano', .288, -.32, .2, 0, { at: [55, 72], loose: .01 }], vb: ['vibes', .7, .34, .26, 0, { let: 1, at: [62, 79] }], bs: ['upright', .711, 0, .06, 0, { lo: 28, loose: .006 }], br: ['brass', .306, .2, .24, 0, { at: [58, 77] }], st: ['strings', .202, 0, .36, 0, { at: [57, 76] }], tr: ['tremolo', .324, 0, .34, 0, { at: [58, 78] }],
  },
  kit: { k: ['kickSoft', .782], b: ['brush', .561, .08, .16], w: ['swish', .106, -.08, .14], s: ['snap', .669, .3, .24], r: ['ride', .196, .34, .14], h: ['hatSoft', .56, -.3, .1], z: ['crash', .212, .24, .24, .9], x: ['tock', .783, -.24, .2], m: ['tom', .236, .2, .18, .9], n: ['tomLo', .216, -.2, .18, .9], y: ['swell', .165, 0, .16], i: ['brush', .2, .1, .1], q: ['rim', .3, .16, .2] },
  grooves: {
    club: { w: 'x..x..x..x..', b: '...x.g...x.g', r: 'x..x.xx..x.x', h: '...x.....x..', k: 'g.....g.....' },
    snap: { s: '...x.....x..', w: 'x..x..x..x..', b: '.....g.....g' },
    fill: { w: 'x..x..x.....', b: '...x.x.xxxxx', r: 'x..x.x......', m: '......x..x..', n: '........x..x', k: 'x.....x.....' },
    tada: { k: 'x..x..x.....', b: 'x..x..X.....', z: '......X.....', r: 'x..x..X.....' },
    fast: { r: 'x..x.xx..x.x', w: 'x..x..x..x..', b: '...x.g...x.g', h: '...x.....x..', k: 'x..x..x..x..' },
    roll: { b: 'gggggggggggggggggggggggggggggggg', w: 'x...x...x...x...x...x...x...x...', y: 'x...............................', x: 'x.......x.......x.......x.......' },
  },
  parts: {
    I: { ch: 'Cm6 | Ab7 | Dh | Galt', bs: 'w', vb: '-.3 g5.9 | -.3 gb5.9 | -.3 f5.9 | -.3 b5.3 ab.3 eb.3', pn: '#............|...x-.......', dr: 'snap' },
    A: { ch: 'Cm6 | % | Ab7 | Galt | Cm9 | Dh G7b9 | Cm6 | Dh Galt', mt: '-.3 g4.2 c5.1 eb.3 d.2 c.1 | a4.6 g.3 -.3 | -.3 ab4.2 c5.1 eb.3 gb.3 | f5.3 eb.2 d.1 b4.3 ab.3 | -.3 g4.2 c5.1 eb.3 g.3 | f5.6 d.2 b4.1 ab.3 | g4.2 c5.1 d.3 eb.2 d.1 c.3 | ab4.3 f.3 g.6', bs: 'w', pn: '#......x....x|...x-.......x', dr: 'club' },
    A2: { of: 'A', vb: '#..x........x|............', sx: '-.12 | -.6 eb5.2 d.1 c.3 | -.12 | -.12 | -.12 | -.12 | -.12 | c5.3 ab4.3 b.6', st: '%', dr: 'club+snap', fill: 'fill' },
    B: { ch: 'Fm9 | Bb13 | EbM9 | AbM7 | Dh | G7b9 | Cm9 | Galt', sx: 'ab5.6 g.3 eb.3 | d5.6 c.2 bb4.1 g5.3 | g5.6 f.3 d.3 | eb5.6 c.2 bb4.1 g.3 | f5.3 ab.6 eb.2 d.1 | b4.3 d5.3 f.3 ab.3 | g5.6 eb.3 d.3 | c5.2 b4.1 ab.3 g.6', bs: 'w', pn: '#x--..x-..x..|...x-....x..', st: '%', br: '#............|......x..x..|............|......x..x..|............|x..x..x.....|............|......X.....', dr: 'club' },
    C: { ch: 'Cm6 | % | Fm6 | % | Ab7 | G7b9 | Cm6 | Galt', vb: 'c6.2 eb.1 d.2 c.1 a5.2 g.1 eb.2 d.1 | c5.3 -.3 eb5.2 g.1 a.3 | c6.2 d.1 c.2 ab5.1 f.2 d.1 c.3 | -.3 f5.2 ab.1 c6.3 d.3 | gb6.3 eb.2 c.1 ab5.3 gb.3 | f5.2 ab.1 b.2 d6.1 f.3 ab5.3 | g5.2 c6.1 eb.3 d.2 c.1 a5.3 | b5.3 eb6.3 g5.6', bs: 'w', pn: '#x.....x.....|..........x-.', mt: '-.12 | -.6 g4.2\' g.1\' -.3 | -.12 | -.6 ab4.2\' ab.1\' -.3 | -.12 | -.12 | -.12 | -.12', dr: 'snap+club', fill: 'fill' },
    T: { ch: 'Cm6 | Cm/Bb | Ab7 | G7b9 | Cm6 | Ebo | Dh | Galt', bs: 'w', vb: '-.3 eb5.3 -.3 g5.3 | -.3 eb5.3 -.3 c5.3 | -.3 eb5.3 -.3 gb5.3 | -.3 f5.3 -.3 b4.3 | -.3 g5.3 -.3 a5.3 | -.3 gb5.3 -.3 a5.3 | -.3 ab5.3 -.3 f5.3 | -.3 ab5.3 b5.3 d6.3', pn: '#x..........x|.....x......', sx: '-.12 | -.9 g4.2 c5.1 | eb5.9 -.3 | -.12 | -.12 | -.9 a4.2 c5.1 | d5.9 -.3 | -.12', dr: 'snap+club' },
    K: { bar: [2, 3], ch: 'Cm | Dh | Ebo | Fm6 | G7b9 | G7b9', mt: 'g4.6 | ab4.6 | a4.6 | c5.6 | d5.6 | g5.6', br: '#X.....|X.....|X.....|X.....|X..X.x|X-----', bs: '=1..1..', vb: 'c6.2 g5.1 eb.3 | d6.2 ab5.1 f.3 | eb6.2 c.1 gb5.3 | f6.2 d.1 ab5.3 | g6.1 f d b5 d6 f | ab6.6', dr: 'count3' },
    H: { bar: [4, 8], ch: 'G7b9', tr: '#x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-', bs: '=1.......1.......1...1...1...1...', dr: 'roll' },
    R: { ch: 'Dh:1 G7b9:1 C69:2', br: '#X..X..X-----', mt: 'f5.2 ab.1 b.2 d6.1 e.6', pn: '#X..X..X-----', vb: '-.6 g5.1 a d6 e g a', bs: '=1..1..1-----', dr: 'tada' },
    O: { bar: [2, 3], ch: 'Cm B | Bbm A | Ab7 | G7', mt: 'eb5.2 -.1 d#.2 -.1 | db5.2 -.1 c#.2^ -.1 | c5.5^ -.1 | -.6', bs: '=1..1..|1..1..|1-----|1-----', pn: '#......|......|......|x-----' },
    P: { bar: [2, 1], ch: 'Dm7:1 G13:1', br: '#XX', bs: '=11', dr: 'steps' },
    W: { bpm: 160, ch: 'C69 | A7b9 | Dm9 | G13 | C69 | A7b9 | Dm9 G13 | C69', br: '#X..x.X...x..|x.....X..x..|X..x.X...x..|x.....X..x..|X..x.X...x..|x.....X..x..|X..X..X..X..|X..X........', mt: 'g5.3 e.2 g.1 c6.6 | bb5.3 g.2 bb.1 c#6.6 | a5.3 f.2 a.1 d6.3 e.3 | f6.3 e.2 d.1 b5.6 | g5.3 e.2 g.1 c6.6 | e6.3 c#.2 bb5.1 g.6 | f5.2 a.1 c6.3 b5.2 d6.1 f.3 | e6.3 c6.3\' -.6', bs: 'w', pn: '#x....x...x..|...x....x...', dr: 'fast', crash: 1, fill: 'fill' },
    X: { ch: 'Cm6 | % | Ab7 | G7b9', bs: 'w', br: '#X....x......|............|X....x......|X..X..X.....', mt: '-.6 g5.2 c6.1 eb.3 | d6.2 c.1 a5.2 g.1 c6.3 g5.3 | gb5.2 ab.1 c6.3 eb.2 c.1 gb5.3 | f5.2 ab.1 b.2 d6.1 f.3 -.3', pn: '#...x....x...|x....x...x..', dr: 'fast', fill: 'fill' },
  },
};
// the vote chart
Object.assign(SKINS.noir, {
  // a tower block, more windows lit the better it did
  bar(g, s){
    const B = Brush, q = sceneRand(s.seed + 21), { w, h, u } = s, dim = s.state === 'dim', win = s.state === 'win', red = s.cols[1], W = 60 * u, b = h + 12, st = h > 40 * u ? [[.42, 0], [.7, 8 * u], [1, 18 * u]] : h > 20 * u ? [[.6, 0], [1, 8 * u]] : [[1, 0]], tone = dim ? -.42 : 0;
    if (win){ g.save(); g.globalCompositeOperation = 'lighter'; stamp(g, [255, 236, 190], w / 2, h * .4, Math.min(56 * u, 40 * u + h * .2), .34); g.restore(); g.strokeStyle = '#3a3a40'; g.lineWidth = 1.6 * u; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, -16 * u); g.stroke(); g.save(); g.globalCompositeOperation = 'lighter'; stamp(g, red, w / 2, -16 * u, 12 * u, .9); g.restore(); g.fillStyle = rgba(B.shade(red, .5)); g.beginPath(); g.arc(w / 2, -16 * u, 2.2 * u, 0, TAU); g.fill(); }
    for (const [k, y] of st){ const X = w / 2 - W * k / 2, p = B.poly([[X, y], [X + W * k, y], [X + W * k, b], [X, b]]); B.drop(g, p, '#2a2a2f', 'rgba(0,0,0,.6)', 4 * u); g.fillStyle = B.grad(g, X, 0, X + W * k, 0, [0, B.shade([150, 150, 156], tone)], [.3, B.shade([104, 104, 110], tone)], [1, B.shade([40, 40, 46], tone * .6)]); g.fill(p); B.rub(g, p, 'stone', .7, 'multiply', 1.1); g.fillStyle = `rgba(255,255,255,${dim ? .25 : .6})`; g.fillRect(X, y, W * k, 1.2 * u); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(X, y + 1.2 * u, W * k, 1.6 * u); }
    const n = 5, d = W / n; for (let y = b - 12 - 11 * u, j = 0; y > 3 * u; y -= 12 * u, j++) for (let i = 0; i < n; i++){ const X = w / 2 - W / 2 + (i + .5) * d, k = [...st].reverse().find(z => Math.abs(X - w / 2) < W * z[0] / 2 - 2 * u && y > z[1] + 4 * u); if (!k) continue; const on = q() < (win ? .86 : dim ? .1 : .5); g.fillStyle = on ? rgba([255, 240, 200], .8 + q() * .2) : 'rgba(8,8,12,.75)'; g.fillRect(X - 2.6 * u, y, 5.2 * u, 7 * u); if (on && win){ g.save(); g.globalCompositeOperation = 'lighter'; stamp(g, [255, 226, 160], X, y + 3.5 * u, 8 * u, .3); g.restore(); } }
  },
  foot(g, s){
    const B = Brush, { w, u, fh } = s, dim = s.state === 'dim', win = s.state === 'win', red = B.shade(s.cols[1], .25), W = 80 * u, x = w / 2 - W / 2, p = B.poly([[x, 0], [x + W, 0], [x + W, fh], [x, fh]]); B.drop(g, p, '#0c0c0f', 'rgba(0,0,0,.7)', 6 * u, 0, 2 * u); g.fillStyle = B.grad(g, 0, 0, 0, fh, [0, '#3c3c42'], [.12, '#1d1d21'], [1, '#0d0d10']); g.fill(p); g.fillStyle = dim ? '#55555b' : '#a5a5a8'; g.fillRect(x - 3 * u, -1 * u, W + 6 * u, 3 * u);
    const c = win ? red : dim ? [150, 150, 156] : [240, 238, 230]; g.save(); if (!dim){ g.shadowColor = rgba(c); g.shadowBlur = 8 * u * g.k; } B.mark(g, s, m => { g.strokeStyle = rgba(c); g.lineWidth = 3.4; g.stroke(m); if (!dim){ g.shadowBlur = 0; g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.2; g.stroke(m); } }, w / 2, fh * .54, fh * .3); g.restore();
    for (const d of [-1, 1]){ g.fillStyle = win ? '#fff0c8' : dim ? '#2c2c31' : '#8d8877'; g.fillRect(w / 2 + d * 29 * u - 5 * u, 7 * u, 10 * u, fh - 7 * u); g.fillStyle = '#0c0c0f'; g.fillRect(w / 2 + d * 29 * u - .7 * u, 7 * u, 1.4 * u, fh); }
  }
});
// a question in the builder's row
Object.assign(SKINS.noir, {
  // frames of one long strip of film; the one in the projector is lit
  card(g, s){
    const B = Brush, q = sceneRand(s.seed + 2), { w, h, u } = s, e = s.here ? 2 * u : 7.2 * u, strip = B.round(-e, 0, w + 2 * e, h, s.here ? 3 * u : 0), n = Math.round((w / u + 14) / 9.4), d = (w + 14 * u) / n, fr = B.round(5 * u, 14 * u, w - 10 * u, h - 28 * u, 4 * u);
    if (s.here){ g.save(); g.shadowColor = 'rgba(255,250,230,.9)'; g.shadowBlur = 15 * u * g.k; g.fillStyle = '#fff'; g.fill(strip); g.restore(); }
    B.drop(g, strip, B.grad(g, 0, 0, 0, h, [0, '#2a2826'], [.08, '#151413'], [.92, '#121110'], [1, '#232120']), 'rgba(0,0,0,.6)', 5 * u, 0, 3 * u); g.fillStyle = B.grad(g, 0, 0, w, 0, [0, 'rgba(255,255,255,0)'], [.3, 'rgba(255,255,255,.1)'], [.42, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,.04)']); g.fill(strip);
    g.save(); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < n; i++){ const x = -7 * u + (i + .5) * d; if (s.here && (x < 2 * u || x > w - 2 * u)) continue; for (const y of [3.6 * u, h - 9.4 * u]) if (y > 9 * u || s.cover || x > 30 * u || x < 2 * u) g.fill(B.round(x - 2.5 * u, y, 5 * u, 5.8 * u, 1.3 * u)); } g.restore();
    g.fillStyle = B.grad(g, 0, 14 * u, 0, h - 14 * u, [0, s.here ? '#fffdf4' : '#e6e3da'], [1, s.here ? '#efeadb' : '#cbc7bc']); g.fill(fr); g.save(); g.clip(fr);
    if (s.cover){ const x = w - 30 * u, y = h / 2, r = 27 * u; g.strokeStyle = 'rgba(40,36,30,.42)'; g.lineWidth = 1 * u; g.beginPath(); g.moveTo(x - 60 * u, y); g.lineTo(w, y); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.fillStyle = 'rgba(40,36,30,.16)'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, -Math.PI / 2, .7); g.fill(); for (const k of [1, .84]){ g.beginPath(); g.arc(x, y, r * k, 0, TAU); g.stroke(); } }
    for (let i = 0; i < 3; i++){ const x = (18 + q() * 128) * u; g.strokeStyle = q() < .5 ? 'rgba(255,255,255,.6)' : 'rgba(40,36,30,.24)'; g.lineWidth = (.4 + q() * .5) * u; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + (q() - .5) * 5 * u, h / 2, x + (q() - .5) * 4 * u, h); g.stroke(); } g.restore(); B.rub(g, fr, 'speck', .22, 'multiply', 1.1); B.inside(g, fr, `rgba(20,16,10,${s.here ? .34 : .62})`, 11 * u);
    if (s.here){ g.strokeStyle = '#d5243c'; g.lineWidth = 2.6 * u; g.stroke(B.round(3.4 * u, 12.4 * u, w - 6.8 * u, h - 24.8 * u, 5 * u)); }
  }
});
}
Pack.here.add('looks/noir.big.js');
