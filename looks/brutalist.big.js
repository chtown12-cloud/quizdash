/* Poster, on the big screen only: the last lap, the tune, the vote chart, the builder's cards */
"use strict";
{
/* Poster: who is the strongest? A row of posters on a wall, one for each of
   them, and on every one somebody lifting two iron balls. The better it goes
   the heavier they are and the further the colour comes up. Whoever lets go
   is taken down, and the last poster gets the whole wall. Between questions
   they run across the square to the advertising pillar */
RACE.brutalist = {
  show: true, lively: true, goal: 1.02,
  say: {
    title: { solo: ['Who is the strongest?', 'Heavier. Heavier. Heavier.', 'One lifts more than everybody'], pairs: ['Two let go at a time', 'Too heavy for two at once'], photo: ['The same weight, to the gram', 'Nobody is stronger than anybody'] },
    sub: { solo: n => [`${n} lifters, and it keeps getting heavier`, `${n} still have it in the air`, `${n} posters, one wall`], pairs: n => [`${n} lifters. Two let go each round.`, `${n} posters. Two come down each round.`], photo: n => [n > 2 ? `All ${n} are lifting the same` : 'Both are lifting the same', 'Even the scales don’t know'] }
  },
  y0: .45, wide: 42, shade: 'rgba(14,13,12,.3)', hitch: [-40, -36], head: [0, -80], name: { h: 1.72, pad: 1.5, wave: 0, weight: 400, upper: true, k: .9 },
  K: '#0e0d0c',
  // flat ink, printed a little beside its outline
  ink(g, p, col, o = {}){ g.save(); g.fillStyle = o.under || '#fff'; if (o.under !== 'none') g.fill(p); g.translate(o.dx ?? 1.8, o.dy ?? 1.4); g.fillStyle = typeof col === 'string' ? col : rgba(col); g.fill(p); if (o.dots){ g.clip(p); this.dots(g, ...o.dots); } g.restore(); if (o.lw !== 0){ g.strokeStyle = this.K; g.lineWidth = o.lw || 3.2; g.lineJoin = 'miter'; g.miterLimit = 3; g.stroke(p); } },
  // a screen of dots that grow from one side to the other
  dots(g, x0, y0, x1, y1, d, col, a = 0, b = .62){ g.fillStyle = col; g.beginPath(); for (let j = 0, y = y0; y < y1 + d; y += d * .5, j++) for (let x = x0 + (j % 2) * d * .5; x < x1 + d; x += d){ const r = d * .56 * lerp(a, b, clamp01((y - y0) / (y1 - y0))); if (r > .25){ g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } } g.fill(); },
  // ── The wall ──
  WORDS: ['TOO HEAVY', 'NOPE', 'OOF!', 'THUD', 'NEXT!'],
  set(w){
    const { H } = w; w.u = H / 760; w.s = Math.min(w.small ? 1e3 : w.s, w.gap * (w.small ? .32 : .235), H * .078); w.ball = w.small ? .72 : 1; w.tall = w.small ? Math.min(H * .08, w.W * .165) / w.s : 1.6; w.T0 = H * .245; w.B0 = H * (w.small ? .79 : .9); w.fat = Math.min(w.gap * .4, H * .13); w.wall = w.dark ? mixRgb(w.cols[0], WHITE, .1) : mixRgb(w.cols[0], [196, 192, 182], .62); for (const r of w.riders) r.ink = hexToRgb(textOn(rgbToHex(...r.col.map(Math.round))));
  },
  foot(r, w){ r.sx = lerp(r.hx, w.W / 2, r === w.hero ? sstep(0, 1, w.end) : 0); return w.B0 - w.H * .014; },
  back(c, w){
    const { W, H, u, T0, B0 } = w, K = this.K, T = this; c.drawImage(Race.pic('wand', W, H, g => {
      const q = sceneRand(17), [, or, bl, ye] = w.cols; g.fillStyle = rgba(w.wall); g.fillRect(0, 0, W, H); const lay = (k, a, op) => { g.save(); g.globalAlpha = a; g.globalCompositeOperation = op; g.fillStyle = g.createPattern(Brush.tex(k), 'repeat'); g.fillRect(0, 0, W, H); g.restore(); }; lay('stone', w.dark ? .5 : .85, w.dark ? 'overlay' : 'multiply'); lay('speck', .4, 'multiply');
      // slabs of concrete, and the holes they were lifted by
      g.strokeStyle = 'rgba(14,13,12,.4)'; g.lineWidth = 2 * u; const d = 250 * u; for (let x = W / 2 % d - d; x < W + d; x += d){ g.beginPath(); g.moveTo(x, 0); g.lineTo(x, B0); g.stroke(); for (const y of [H * .1, H * .52]) for (const o of [28 * u, d - 28 * u]){ g.fillStyle = 'rgba(14,13,12,.5)'; g.beginPath(); g.arc(x + o, y, 4.6 * u, 0, TAU); g.fill(); } } g.beginPath(); g.moveTo(0, H * .39); g.lineTo(W, H * .39); g.stroke();
      // what was stuck here before
      for (const r of w.riders){ const x0 = r.hx - w.gap / 2; g.save(); g.beginPath(); g.rect(x0 + 5 * u, T0 + 6 * u, w.gap - 10 * u, B0 - T0 - 6 * u); g.clip(); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(x0, T0, w.gap, H); for (let i = 0; i < 15; i++){ const x = x0 + q() * w.gap, y = lerp(T0, B0, q()), s = (18 + q() * 58) * u, P = []; for (let k = 0; k < 9; k++){ const a = k / 9 * TAU, R = s * (.5 + q() * .6); P.push([x + Math.cos(a) * R, y + Math.sin(a) * R * .8]); } g.fillStyle = q() < .6 ? 'rgba(255,255,255,.75)' : rgba([or, bl, ye][i % 3], .8); g.fill(Brush.poly(P)); } g.restore(); }
      if (!w.small && w.riders.length < 5 || W > w.gap * w.riders.length + 240 * u) for (const s of [-1, 1]){ const x = W / 2 + s * (w.gap * w.riders.length / 2 + (W - w.gap * w.riders.length) / 4), wd = Math.min(150 * u, (W - w.gap * w.riders.length) / 2 * .72); if (wd < 60 * u) break; g.save(); g.translate(x, H * .52); g.rotate(s * .03); g.fillStyle = K; g.font = `400 ${wd * .24}px ${w.font}`; g.textAlign = 'center'; g.globalAlpha = .62; (s < 0 ? ['POST', 'NO', 'BILLS'] : ['NO', 'HEAVY', 'LIFTING']).forEach((t, i) => { g.save(); g.translate(0, (i - 1) * wd * .27); const L = g.measureText(t).width; g.scale(Math.min(1.4, wd / L), 1); g.fillText(t, 0, 0); g.restore(); }); g.restore(); }
      // the pavement
      g.fillStyle = '#5c5953'; g.fillRect(0, B0, W, H); g.fillStyle = g.createPattern(Brush.tex('stone'), 'repeat'); g.globalAlpha = .7; g.globalCompositeOperation = 'multiply'; g.fillRect(0, B0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = K; g.fillRect(0, B0, W, 5 * u); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(0, B0 + 5 * u, W, 2.4 * u); for (let x = 40 * u; x < W; x += 148 * u){ g.fillStyle = 'rgba(14,13,12,.6)'; g.fillRect(x, B0 + 5 * u, 3 * u, H); }
    }), 0, 0, W, H);
  },
  // an iron ball, its light side a screen of dots
  ball(c, w, x, y, R){ c.drawImage(Race.pic('kugel', 212, 212, g => { const T = this; g.translate(106, 106); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 104, 0, TAU); g.fill(); const p = Brush.circle(0, 0, 94); g.fillStyle = T.K; g.fill(p); g.save(); g.clip(p); g.fillStyle = '#fff'; for (let j = 0; j < 40; j++) for (let i = 0; i < 24; i++){ const X = -110 + (i + (j % 2) * .5) * 10, Y = -110 + j * 5, d = clamp01(1 - Math.hypot(X + 40, Y + 44) / 74); if (d > .05){ g.beginPath(); g.arc(X, Y, 6.2 * d, 0, TAU); g.fill(); } } g.restore(); g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 78, .35, 1.2); g.stroke(); }), x - R * 1.13, y - R * 1.13, R * 2.26, R * 2.26); },
  // Somebody under a bar. h: how far up it is, 0…1; R: the balls; half: half its length
  lifter(c, r, w, x, y, s, h, o = {}){
    const L = Living.w, M = LIVE.brutalist, ok = L && M && M.figure && L.nk, u = s / 50, K = this.K, st = o.strain || 0, jit = w.calm ? 0 : Math.sin(w.t * 43 + r.lane * 2) * 1.4 * st, up = -lerp(27, 151, h), q = 1 - sstep(.42, .92, h), off = q * 12, half = o.half / u, R = o.R / u, bend = (2 + st * 9) * Math.min(1, half / 80), flat = o.flat || 0;
    c.save(); c.translate(x, y); c.scale(u, u); c.fillStyle = 'rgba(14,13,12,.28)'; c.beginPath(); c.ellipse(2, 2, 30 + flat * 14, 5, 0, 0, TAU); c.fill(); c.lineCap = 'butt'; const by = up + (o.hop || 0) * -14, bar = () => { for (const [lw, col] of [[11.4, '#fff'], [6, K]]){ c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(-half, by + bend); c.quadraticCurveTo(jit, by - bend * .9, half, by + bend); c.stroke(); } for (const d of [-1, 1]) this.ball(c, w, d * half, Math.min(-R * .96, by + bend + (w.calm ? 0 : Math.sin(w.t * 43 + d) * st * .7)), R); };
    if (!flat) bar(); c.save(); c.translate(0, (o.hop || 0) * -14); c.scale(1 + flat * .34, 1 - flat * .6); c.lineCap = 'round';
    if (ok){
      const hip = -31 + off, P = [], ex = -57 + off; for (const d of [-1, 1]) P.push([d * 5, hip, d * (8 + q * 13), -16 + off * .4, d * (9 + q * 7), -2]); const hx = d => d * Math.min(27, half * .6) + jit; for (const d of [-1, 1]){ const X = hx(d), Y = flat ? -8 : by - (o.hop || 0) * -14, D = Math.hypot(X - d * 12, Y - ex), b = D < 58 ? Math.sqrt(29 * 29 - D * D / 4) : 0, nx = (Y - ex) / (D || 1), ny = -(X - d * 12) / (D || 1), g = nx * d > 0 ? 1 : -1; P.push([d * 12, ex, (d * 12 + X) / 2 + nx * b * g, (ex + Y) / 2 + ny * b * g, X, Y]); }
      M.figure(L, c, P, w.nk || [14, 13, 12], { on: true, n: r.lane % 4 }); if (!flat) for (const d of [-1, 1]){ c.fillStyle = '#fff'; c.beginPath(); c.arc(hx(d), P[d < 0 ? 2 : 3][5], 7.6, 0, TAU); c.fill(); c.fillStyle = K; c.beginPath(); c.arc(hx(d), P[d < 0 ? 2 : 3][5], 5, 0, TAU); c.fill(); }
      c.save(); c.translate(jit * 1.4, -90 + off); c.rotate(w.calm ? 0 : o.home ? Math.sin(w.beat * Math.PI) * .08 : jit * .02); c.drawImage(M.mug(L, av(r.emoji), true, r.col), -46, -46, 92, 92); if (o.home){ const v = w.calm ? 1 : clamp01((w.t - w.crossed) * 2.4); c.globalAlpha = clamp01(v * 4); c.drawImage(M.hat(L, 'krone', r.col, true), -64, -78 - (1 - v) ** 2 * 300, 128, 112); } c.restore();
      // it is harder than it looks
      if (st > .35 && !flat && !w.calm) for (let i = 0; i < 4; i++){ const v = (w.t * 1.5 + i * .27) % 1, d = i % 2 ? 1 : -1, X = d * (34 + v * 20), Y = -112 + off - Math.sin(v * Math.PI) * 13 + i * 5; c.save(); c.globalAlpha = Math.min(1, (1 - v) * 3) * (st - .35) * 1.6; c.translate(X, Y); c.rotate(d * (.9 + v)); c.fillStyle = rgba(w.cols[2]); c.strokeStyle = K; c.lineWidth = 2; const p = new Path2D('M0-7Q5 1 0 4.6Q-5 1 0-7Z'); c.fill(p); c.stroke(p); c.restore(); }
    } else { const d = 74; c.drawImage(Living.emo(r.emoji), -d / 2, -92 + off - d / 2, d, d); }
    c.restore(); if (flat) bar(); c.restore();
  },
  // letters as wide as they may be, as in "THIS SATURDAY"
  big(c, s, x, y, m, f, col, w){ c.font = `400 ${f}px ${w.font}`; const L = c.measureText(s).width; c.save(); c.translate(x, y); c.scale(Math.min(1.12, m / L), 1); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); },
  // One poster: from x0 to x1 and T to B, coloured up to v
  poster(c, r, w, x0, x1, T, B, v, o = {}){
    const W = x1 - x0, K = this.K, tint = mixRgb(r.col, WHITE, .8), e = o.e || 0, lev = lerp(B - w.H * .035, lerp(w.T0 + w.fat * 1.56 + 12 * w.u, T - 2, e), clamp01(v)), X = (x0 + x1) / 2, f = w.fat, S = this, nx = r.sx, ny = w.T0 + f * 1.02 + 7 * w.u, kg = o.kg ?? String(Math.round((25 + v * 215) / 5) * 5); c.fillStyle = rgba(tint); c.fillRect(x0, T, W, B - T);
    // an even screen of dots above, plain colour below
    if (e < 1) c.drawImage(Race.pic('raster' + r.i, w.gap, w.B0 - w.T0, g => { const P = 13 * w.u; g.fillStyle = rgba(r.col, .42); for (let j = 0; j * P * .5 < w.B0 - w.T0 + P; j++) for (let i = 0; i * P < w.gap + P; i++){ g.beginPath(); g.arc((i + (j % 2) * .5) * P, j * P * .5, P * .17, 0, TAU); g.fill(); } }), nx - w.gap / 2, w.T0, w.gap, w.B0 - w.T0);
    const num = col => { if (e >= .6) return; c.globalAlpha = (1 - e / .6) * (o.a ?? 1); S.big(c, kg, nx, ny, w.gap * .84, f, col, w); c.font = `400 ${f * .3}px ${w.font}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = col; c.fillText('KG', nx, ny + f * .36); c.globalAlpha = o.a ?? 1; }; num(K); c.save(); c.beginPath(); c.rect(x0, lev, W, B - lev); c.clip(); c.fillStyle = rgba(r.col); c.fillRect(x0, lev, W, B - lev);
    if (e > 0){ const t = w.calm ? .1 : w.t * .13, cy = w.H * .62, R = Math.hypot(w.W, w.H); c.fillStyle = rgba(mixRgb(r.col, WHITE, .34), e); c.beginPath(); for (let i = 0; i < 12; i++){ const a = i / 12 * TAU + t; c.moveTo(X, cy); c.lineTo(X + Math.cos(a) * R, cy + Math.sin(a) * R); c.lineTo(X + Math.cos(a + TAU / 24) * R, cy + Math.sin(a + TAU / 24) * R); } c.fill(); }
    if (e < 1){ c.globalAlpha = (o.a ?? 1) * (1 - e); c.drawImage(Race.pic('saum' + r.i, w.gap, 44 * w.u, g => { const P = 9 * w.u; g.fillStyle = rgba(tint); for (let j = 0; j < 9; j++) for (let i = 0; i * P < w.gap + P; i++){ g.beginPath(); g.arc((i + (j % 2) * .5) * P, j * P * .5, P * .5 * (1 - j / 9), 0, TAU); g.fill(); } }), nx - w.gap / 2, lev, w.gap, 44 * w.u); c.globalAlpha = o.a ?? 1; } num(rgba(r.ink)); c.restore();
    // the floor of the ring
    c.fillStyle = K; c.fillRect(x0, w.B0 - w.H * .014, W, B - w.B0 + w.H * .014);
  },
  frame(c, w, x0, x1, T, B, a = 1){ c.strokeStyle = this.K; c.lineWidth = 4 * w.u; c.lineJoin = 'miter'; c.strokeRect(x0 + 2 * w.u, T + 2 * w.u, x1 - x0 - 4 * w.u, B - T - 4 * w.u); },
  act(c, r, w){
    const hero = r === w.hero, e = hero ? sstep(0, 1, w.end) : 0, { W, H, gap, T0, B0 } = w, x0 = lerp(r.hx - gap / 2, -3, e), x1 = lerp(r.hx + gap / 2, W + 3, e), T = lerp(T0, -3, e), B = lerp(B0, H + 3, e), home = hero && w.crossed, v = r.lv * .95, st = home ? 0 : clamp01(r.lv * .8 + clamp01(-r.vx * 5) * .5), t = home ? w.t - w.crossed : 0;
    // (pasted on)
    c.globalAlpha = r.in; c.translate(r.sx, H * .56); c.scale(lerp(1.08, 1, r.in), lerp(1.08, 1, r.in)); c.rotate((1 - r.in) * .06 * (r.lane % 2 ? 1 : -1)); c.translate(-r.sx, -H * .56); c.fillStyle = 'rgba(14,13,12,.34)'; c.fillRect(x0 + 5 * w.u, T + 6 * w.u, x1 - x0, B - T - 6 * w.u); c.save(); c.beginPath(); c.rect(x0, T, x1 - x0, B - T); c.clip(); this.poster(c, r, w, x0, x1, T, B, lerp(v, 1.1, e), { e, a: r.in });
    if (home) this.shout(c, r, w, t); const z = lerp(1, w.tall, e), h = home ? 1 + (w.calm ? 0 : Math.abs(Math.sin(w.beat * Math.PI * .5)) * .1) : lerp(clamp01(.12 + v * .98), 1, e * e), R = lerp(gap * lerp(.075, .165, clamp01(v)) * w.ball, Math.min(H * .125, W * .135), e), half = lerp(gap * .5 - R * 1.13 - 5 * w.u, Math.min(W * .34, H * .34), e); this.lifter(c, r, w, r.sx, r.y, w.s * z, h, { R, half, strain: st, hop: home ? r.hop * .8 : 0, home }); c.restore(); this.frame(c, w, x0, x1, T, B);
  },
  // the name, as large as the wall
  shout(c, r, w, t){ const { W, H, u } = w, s = String(r.name || '').toUpperCase() || 'WINNER', v = w.calm ? 1 : clamp01(t / .16), z = 1 + (1 - v) ** 2 * .9, f = Math.min(H * .25, W * .3), y = H * (w.small ? .24 : .29); c.save(); c.translate(W / 2, y); c.scale(z, z); c.globalAlpha = v; c.font = `400 ${f}px ${w.font}`; const L = c.measureText(s).width, k = Math.min(1.25, W * .92 / L), F = L * k > W * .92 ? f : f; for (const [d, col] of [[7 * u, this.K], [0, '#ffffff']]){ c.save(); c.translate(d, d); c.scale(k, 1); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'miter'; c.miterLimit = 3; c.lineWidth = 9 * u; c.strokeStyle = this.K; c.strokeText(s, 0, 0); c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); } c.restore(); },
  // Too much. It comes down, and then so does the poster
  gone(c, r, w, u){
    const { gap, H, T0, B0 } = w, x0 = r.hx - gap / 2, x1 = r.hx + gap / 2, a = w.calm ? clamp01(2 - u * 1.3) : 1, f = clamp01((u - .1) / .24), fall = f * f, v0 = r.lv * .95, bang = w.calm ? 1 : clamp01((u - .34) / .12), fold = w.calm ? T0 : lerp(T0, B0, sstep(1, 1.62, u)), slip = clamp01((u - 1.5) / .55) ** 2 * H * .8, R = gap * lerp(.075, .165, clamp01(v0)) * w.ball; if (a <= 0 || u > 2.1) return; c.globalAlpha = a;
    if (fold < B0 - 2){ c.save(); c.beginPath(); c.rect(x0, fold, gap, B0 - fold); c.clip(); this.poster(c, r, w, x0, x1, T0, B0, v0 * (1 - sstep(.1, .6, u)), { a }); this.lifter(c, r, w, r.sx, r.y, w.s, clamp01(.12 + v0 * .98) * (1 - fall) - (bang ? .1 : 0), { R, half: gap * .5 - R * 1.13 - 5 * w.u, strain: 1 - bang, flat: bang });
      if (bang > 0){ const s = this.WORDS[r.lane % 5], z = w.calm ? 1 : bang + Math.sin(bang * Math.PI) * .3, X = r.hx, Y = w.y1b || lerp(T0, B0, .5), S = gap * .47, p = new Path2D(); for (let i = 0; i < 24; i++){ const k = i / 24 * TAU, d = S * (i % 2 ? .7 : 1 + (i * 7 % 5) * .035); p[i ? 'lineTo' : 'moveTo'](Math.cos(k) * d, Math.sin(k) * d * .74); } p.closePath(); c.save(); c.translate(X, Y); c.rotate(r.lane % 2 ? -.1 : .08); c.scale(z, z); c.translate(4 * w.u, 5 * w.u); c.fillStyle = this.K; c.fill(p); c.translate(-4 * w.u, -5 * w.u); c.fillStyle = rgba(w.cols[3]); c.fill(p); c.strokeStyle = this.K; c.lineWidth = 3.6 * w.u; c.lineJoin = 'miter'; c.stroke(p); this.big(c, s, 0, S * .13, S * 1.24, S * .4, this.K, w); c.restore(); } c.restore(); this.frame(c, w, x0, x1, fold, B0); }
    // the back of it, hanging down
    if (fold > T0 + 1){ const h = (fold - T0) * .96, y = fold + slip; c.fillStyle = 'rgba(14,13,12,.3)'; c.fillRect(x0 + 9 * w.u, y, gap, h + 7 * w.u); c.fillStyle = Brush.grad(c, 0, y, 0, y + h, [0, '#8f8b80'], [Math.min(.4, 16 * w.u / h), '#fdfcf6'], [.6, '#efece2'], [1, '#dcd8cb']); c.fillRect(x0 - 2 * w.u, y, gap + 4 * w.u, h); c.strokeStyle = this.K; c.lineWidth = 2.4 * w.u; c.strokeRect(x0 - 2 * w.u, y, gap + 4 * w.u, h); }
  },
  plateAt(r, w){ return [r.sx, w.small ? w.nameY : w.H * .955]; },
  won(w){ if (w.calm) return; const h = w.hero; for (let i = 0; i < 80; i++){ const d = i % 2 ? 1 : -1; w.bits.push({ x: h.sx + d * w.W * (.2 + Math.random() * .3), z: w.H * (.95 + Math.random() * .08), up: 0, vx: -d * (60 + Math.random() * 420), vy: -520 - Math.random() * 640, g: 760, r: (7 + Math.random() * 8) * w.k, life: 0, max: 1.9 + Math.random() * .9, a: Math.random() * 6, va: (Math.random() - .5) * 13, col: [...w.cols.slice(1), WHITE][i % 4], kind: 2 + i % 3 }); } },
  // ── Across the square ──
  ride(c, r, w){ Race.person(c, r, 0, 0, 40, { place: 0, inn: false, hop: Math.abs(Math.sin(r.t * 4.8 + r.p)) * .3 * r.go, joy: 0, sag: 0 }); },
  // a zebra crossing
  line(c, w, X){ const { y0, y1 } = w, n = 6, d = w.U * .52; for (let i = 0; i < n; i++){ const a = lerp(y0 + 4, y1 - 3, (i + .1) / n), b = lerp(y0 + 4, y1 - 3, (i + .66) / n); c.fillStyle = this.K; c.beginPath(); Race.slab(c, X - d * .52, d * 1.04, a - 1.4 * w.k, b + 1.4 * w.k); c.fill(); c.fillStyle = '#fff'; c.beginPath(); Race.slab(c, X - d / 2, d, a, b); c.fill(); } },
  // an advertising pillar, and what it is advertising
  post(g, w){
    const T = this, K = T.K, P = Brush.poly, [, or, bl, ye] = w.cols; T.ink(g, P([[-66, 6], [-66, -8], [66, -8], [66, 6]]), '#9b978c', { lw: 3 }); const b = P([[-56, -8], [-56, -132], [56, -132], [56, -8]]); T.ink(g, b, '#efece2', { lw: 0 }); g.save(); g.clip(b); T.ink(g, P([[-60, -128], [-22, -128], [-22, -62], [-60, -62]]), bl, { lw: 2.6 }); g.fillStyle = rgba(ye); g.beginPath(); g.arc(-41, -96, 13, 0, TAU); g.fill(); g.strokeStyle = K; g.lineWidth = 2.6; g.stroke(); T.ink(g, P([[-60, -58], [-24, -58], [-24, -12], [-60, -12]]), ye, { lw: 2.6 }); g.fillStyle = K; g.fill(P([[-54, -20], [-42, -50], [-30, -20]])); T.ink(g, P([[-18, -128], [34, -128], [34, -34], [-18, -34]]), or, { lw: 3 }); g.font = `400 84px ${w.font}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = K; g.fillText('1', 10, -48); g.fillStyle = '#fff'; g.fillText('1', 7, -51); T.ink(g, P([[38, -122], [62, -122], [62, -74], [38, -74]]), K, { lw: 2.6 }); T.ink(g, P([[38, -68], [62, -68], [62, -16], [38, -16]]), bl, { lw: 2.6 }); T.dots(g, 24, -132, 58, -8, 6, 'rgba(14,13,12,.5)', .2, .2); g.fillStyle = Brush.grad(g, -56, 0, 56, 0, [0, 'rgba(14,13,12,.34)'], [.2, 'rgba(14,13,12,0)'], [.72, 'rgba(14,13,12,0)'], [1, 'rgba(14,13,12,.5)']); g.fillRect(-56, -132, 112, 124); g.restore(); g.strokeStyle = K; g.lineWidth = 3.4; g.lineJoin = 'miter'; g.stroke(b);
    T.ink(g, P([[-68, -132], [-68, -144], [68, -144], [68, -132]]), or, { lw: 3.2 }); T.ink(g, new Path2D('M-56-144Q-44-164 0-164Q44-164 56-144Z'), K, { lw: 3.2 }); T.ink(g, Brush.circle(0, -167, 5.4), ye, { lw: 2.6 });
  },
  ground(g, L, D, w){
    const U = w.U / 100, q = sceneRand(52), T = this, [, or, bl, ye] = w.cols, K = this.K; g.fillStyle = '#d3cfc4'; g.fillRect(0, 0, L, D); const lay = (k, a, op, s) => { g.save(); g.globalAlpha = a; g.globalCompositeOperation = op; const n = Math.max(1, Math.round(L / (512 * s))), z = L / n / 512; g.scale(z, z); g.fillStyle = g.createPattern(Brush.tex(k), 'repeat'); g.fillRect(0, 0, L / z, D / z); g.restore(); }; lay('stone', .9, 'multiply', 1.1); lay('speck', .55, 'multiply', 1);
    // paving, somewhat trodden
    const a = D * .13, b = D * .95, rows = [.13, .26, .405, .565, .745, .95]; for (let r = 0; r < 5; r++){ const y = D * rows[r], h = D * rows[r + 1] - y, n = 14; for (let i = 0; i < n; i++){ if (q() < .34){ g.fillStyle = `rgba(${q() < .5 ? '255,255,255' : '14,13,12'},${.05 + q() * .08})`; g.fillRect((i + (r % 2) * .5) / n * L, y, L / n, h); } } g.fillStyle = 'rgba(14,13,12,.44)'; g.fillRect(0, y, L, 2.6 * U); for (let i = 0; i < n; i++) g.fillRect((i + (r % 2) * .5) / n * L, y, 2.8 * U, h); }
    // hazard tape along both edges
    for (const [v, h] of [[.085, 15], [.955, 24]]){ const y = D * v, d = h * U, n = Math.round(L / (30 * U)); g.fillStyle = rgba(ye); g.fillRect(0, y, L, d); g.save(); g.beginPath(); g.rect(0, y, L, d); g.clip(); g.fillStyle = K; for (let i = -1; i <= n; i++){ const x = i / n * L; g.beginPath(); g.moveTo(x, y + d); g.lineTo(x + d, y); g.lineTo(x + d + L / n * .5, y); g.lineTo(x + L / n * .5, y + d); g.fill(); } g.restore(); g.fillStyle = K; g.fillRect(0, y - 2.4 * U, L, 3 * U); g.fillRect(0, y + d - .6 * U, L, 3 * U); }
    // spray can and stencil
    const spray = (x, y, s, c, f, half) => Race.round(g, L, x, half, g => { g.save(); g.translate(0, y); g.scale(s * U, s * U * .5); g.fillStyle = g.strokeStyle = rgba(c, .92); g.shadowColor = rgba(c, .85); g.shadowBlur = 5 * g.k; f(g); g.restore(); g.save(); g.fillStyle = rgba(c, .5); const r = sceneRand(Math.round(x + y)); for (let i = 0; i < 40; i++){ const X = (r() - .5) * half * 1.7, Y = y + (r() - .5) * 60 * s * U; g.beginPath(); g.arc(X, Y, (.6 + r() * 1.7) * U, 0, TAU); g.fill(); } g.restore(); });
    const arrow = g => { g.fill(Brush.poly([[-90, -13], [30, -13], [30, -42], [96, 0], [30, 42], [30, 13], [-90, 13]])); }, word = (t, s) => g => { g.font = `400 ${s}px ${w.font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, 0); }; spray(L * .08, D * .34, 1.05, or, arrow, 130 * U); spray(L * .23, D * .82, 1.15, bl, word('GO', 104), 130 * U); spray(L * .4, D * .5, 1, [255, 255, 255], arrow, 130 * U); spray(L * .55, D * .67, 1.1, or, word('RUN', 92), 170 * U); spray(L * .69, D * .33, .95, bl, arrow, 130 * U); spray(L * .82, D * .85, 1.2, ye, arrow, 150 * U); spray(L * .93, D * .56, 1, [255, 255, 255], word('HUP', 88), 150 * U);
    // drains, and what became of the gum
    for (const [u, v] of [[.31, .3], [.63, .9], [.9, .24]]) Race.round(g, L, L * u, 60 * U, g => { g.save(); g.translate(0, D * v); g.scale(U, U * .5); g.fillStyle = '#6f6b63'; g.strokeStyle = K; g.lineWidth = 5; g.beginPath(); g.rect(-34, -30, 68, 60); g.fill(); g.stroke(); g.fillStyle = K; for (let i = 0; i < 6; i++) g.fillRect(-27 + i * 10, -22, 5, 44); g.restore(); }); for (let i = 0; i < 70; i++){ g.fillStyle = q() < .6 ? 'rgba(14,13,12,.3)' : 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(q() * L, lerp(a, b, q()), (2 + q() * 4) * U, (1 + q() * 1.8) * U, 0, 0, TAU); g.fill(); }
  },
  light(g, w){ const { W, H, y0 } = w; g.fillStyle = Brush.grad(g, 0, y0, 0, y0 + (H - y0) * .16, [0, 'rgba(14,13,12,.42)'], [1, 'rgba(14,13,12,0)']); g.fillRect(0, y0, W, (H - y0) * .16); },
  // a sticker, and its printed shadow
  flag(g, r, w, W, H){ g.fillStyle = this.K; g.fillRect(4.4, 4.4, W - 4, H - 4); g.fillStyle = rgba(r.col); g.fillRect(1.4, 1.4, W - 6, H - 6); g.strokeStyle = this.K; g.lineWidth = 2.6; g.lineJoin = 'miter'; g.strokeRect(1.4, 1.4, W - 6, H - 6); const c = textOn(rgbToHex(...r.col.map(Math.round))); return { bg: rgbToHex(...r.col.map(Math.round)), fg: c }; },
  rope(){},
  // white foam, drawn as in the comics
  trail(w, r, dt){ if (Math.random() < dt * (17 + 18 * r.push) * r.go) Race.bit(r, { x: r.sx - (24 + Math.random() * 6) * r.s, up: (15 + Math.random() * 7) * r.s, vx: 40 - Math.random() * 120, vy: -4 - Math.random() * 30, g: 0, r: (4.4 + Math.random() * 4.6) * r.s, deep: 1, max: .3 + Math.random() * .24, col: WHITE, kind: 1 }); },
  bit(c, b, w){ const y = b.z - b.up, v = b.life / b.max; c.translate(b.x, y); if (b.kind === 1){ const R = b.r * 1.5 * Math.sin(Math.min(1, .22 + v * .9) * Math.PI) ** .8, B = [[0, 0, 1], [-R * .9, R * .3, .66], [R * .5, -R * .55, .56]]; if (R < .6) return; for (const [d, col] of [[2, this.K], [0, '#fff']]){ c.fillStyle = col; c.beginPath(); for (const [x, Y, k] of B){ c.moveTo(x + R * k + d, Y); c.arc(x, Y, R * k + d, 0, TAU); } c.fill(); } return; } c.globalAlpha = Math.min(1, (1 - v) * 3); c.rotate(b.a); const s = b.r, p = b.kind === 2 ? Brush.poly([[-s, -s], [s, -s], [s, s], [-s, s]]) : b.kind === 3 ? Brush.circle(0, 0, s) : Brush.poly([[-s, s], [0, -s * 1.1], [s, s]]); c.fillStyle = rgba(b.col); c.fill(p); c.strokeStyle = this.K; c.lineWidth = 2.6; c.lineJoin = 'miter'; c.stroke(p); },
  post0(g, w){ const T = this, K = T.K, P = Brush.poly, [, or, bl, ye] = w.cols; T.ink(g, P([[-30, 4], [-30, -7], [30, -7], [30, 4]]), K, { lw: 0, under: 'none', dx: 0, dy: 0 }); const c = P([[-20, -7], [-6, -104], [6, -104], [20, -7]]); T.ink(g, c, or, { lw: 0 }); g.save(); g.clip(c); g.fillStyle = '#fff'; g.fillRect(-40, -42, 80, 17); g.fillRect(-40, -78, 80, 15); g.restore(); g.strokeStyle = K; g.lineWidth = 3.6; g.stroke(c); },
  // hazard tape below, a rule above
  slice(g, w){
    const { W, H, y0, y1, cols } = w, k = w.U / 50, K = this.K, h = 8 * k, y = Math.min(y1 + 2 * k, H - h - 5); Race.cut(g, w, () => y0 - 1, () => y + 1); g.fillStyle = 'rgba(14,13,12,.3)'; g.fillRect(0, y + 2, W, h + 3 * k); g.fillStyle = rgba(cols[3]); g.fillRect(0, y, W, h); g.save(); g.beginPath(); g.rect(0, y, W, h); g.clip(); g.fillStyle = K; for (let x = -20; x < W + 20; x += 18 * k){ g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + h, y); g.lineTo(x + h + 9 * k, y); g.lineTo(x + 9 * k, y + h); g.fill(); } g.fillStyle = 'rgba(255,255,255,.32)'; g.fillRect(0, y, W, h * .22); g.restore(); g.fillStyle = K; g.fillRect(0, y - 1.6 * k, W, 1.8 * k); g.fillRect(0, y + h - .4 * k, W, 1.8 * k); g.fillRect(0, y0 - 2.6 * k, W, 3.4 * k);
  }
};
// Poster: pasted up at night. Boots, a broken beat and a guitar with a torn speaker
Band.TUNES.brutalist = {
  bpm: 100, bar: [4, 4], swing: .12, seed: 13, room: [.9, 2.8, .01], echo: [.75, .24, 2600], pump: .2, air: 1, tail: 2, chime: 'bell', chimeAt: 71, gain: 0.835,
  form: 'I A A2 B A2 C B2', loop: 1, board: 'A2 B C B2', party: 'B2', lead: 'ld', enter: ['bs', 'dr.p dr.h', 'fz dr.k', 'og dr.x', 'gt dr'],
  band: {
    fz: ['fuzz', 1.05, -.1, .06], bs: ['moog', 1.02, 0, .02, 0, { lo: 28, loose: .004 }], gt: ['fuzz', .325, .4, .12, 0, { at: [52, 66], n: 3 }], ld: ['lead', .672, .12, .16, .16], og: ['organ', .287, -.42, .14, 0, { at: [57, 72] }], sw: ['saws', .223, 0, .22, 0, { at: [59, 78] }],
  },
  kit: { k: ['kickBig', .296], s: ['snareBig', .277, .03, .12], h: ['hat', .308, .3], o: ['open', .158, .3], c: ['clap', .427, -.1, .2], b: ['stomp', .306, 0, .2], x: ['rim', .564, .24, .16], r: ['scratch', .113, -.36, .1, 1, .3], p: ['shaker', .23, -.4, .04], z: ['crash', .225, .2, .16], m: ['tom', .228, .2, .14], n: ['tomLo', .204, -.2, .14], q: ['cow', .138, .36, .1], y: ['swell', .129, 0, .1], i: ['hat', .15, .2] },
  grooves: {
    brk: { k: 'x.x.......x..x..|x.x....x..x.....', s: '....X..g.g..X..g|....X..g.g..X.g.', h: 'x.x.x.x.x.x.x.x.', o: '................|..............x.' },
    big: { k: 'x.x.......x..x..|x.x....x..x.....', s: '....X..g.g..X..g|....X..g.g..X.gx', h: 'xgxgxgxgxgxgxgxg', c: '....x.......x...', b: 'x.......x.......', r: '................|.............x.x' },
    boot: { b: 'X..X....X..X....', c: '....X.......X...', r: '..........x.x...|........x..xx.x.', p: 'x.x.x.x.x.x.x.x.' },
    dry: { p: 'x.gxx.gxx.gxx.gx', h: '..x...x...x...x.', k: 'x.........x.....', x: '....x..g....x...', s: '................' },
    fill: { k: 'x.x.......x.....', s: '....X..xx.xxXXXX', m: '.......x..x.....', n: '...........x..x.', h: 'x.x.x.x.........' },
    tada: { k: 'x..x..x.x.......', b: 'X..X..X.X.......', s: '......x.X.......', z: '........X.......', c: '........X.......' },
    dash: { k: 'x..x..x.x..x..x.', s: '....X.......X..x', h: 'xgxgxgxgxgxgxgxg', q: 'x..x..x...x.x...' },
    boom: { k: 'x.......x.......x...x...x.x.x.x.', b: 'x.......x.......x...x...x.x.x.x.', s: '................gggggggggggggggg', y: 'x...............' },
  },
  parts: {
    I: { ch: 'Em | % | % | B7', fz: 'e2.3 e.1 g.2 e.2 -.2 a2.2 bb.1 a.1 g.2 | e2.3 e.1 d.2 e.2 -.2 b1.2 d2.4 | e2.3 e.1 g.2 e.2 -.2 a2.2 bb.1 a.1 g.2 | b2.2\' b\' -.2 b.2\' a.2 f# d#.4', dr: 'boot', fill: 'fill' },
    A: { ch: 'Em | % | Em | % | C | D | Em | B7', fz: 'e2.3 e.1 g.2 e.2 -.2 a2.2 bb.1 a.1 g.2 | e2.3 e.1 d.2 e.2 -.2 b1.2 d2.4 | e2.3 e.1 g.2 e.2 -.2 a2.2 bb.1 a.1 g.2 | e2.3 e.1 d.2 e.2 -.2 b1.2 d2.4 | c2.3 c.1 e.2 c.2 -.2 g2.2 e.4 | d2.3 d.1 f#.2 d.2 -.2 a2.2 f#.4 | e2.3 e.1 g.2 e.2 -.2 a2.2 bb.1 a.1 g.2 | b1.2\' b\' -.2 b.2\' d#2.2 f# a.4',
      ld: '-.4 e5.2\' e\' g.4 e.2 d | b4.6 -.2 a4.2 b d5.4 | -.4 e5.2\' e\' g.4 a.2 g | e5.6 -.2 d5.2 b4 a.4 | c5.4 e g.6 e.2 | d5.4 f# a.6 f#.2 | e5.2\' e\' g.2 e b4.4 d5.4 | d#5.4 f#.4 b.4 -.4', bs: '=1.1.......1..1..', dr: 'brk', crash: 1 },
    A2: { of: 'A', gt: '#x.....x...x.....|x.....x...x...xx', og: '#....x..x....x..x', dr: 'big', fill: 'fill' },
    B: { ch: 'C5 | D5 | Em | Em/D | C5 | D5 | B7 | %', ld: 'g5.6 e.2 c.8 | a5.6 f#.2 d.8 | b5.6 g.2 e.4 g.4 | b5.4 a.4 g.4 f#.4 | g5.6 e.2 c6.8 | a5.6 f#.2 d6.8 | d#6.6 b5.2 f#.8 | b5.4\' b\' b\' -.4', gt: '#X--.X--.X---X---', sw: '%', bs: '=1.1.1.1.1.1.1.1.', fz: 'c2.4\' c\' c.6 c.2 | d2.4\' d\' d.6 d.2 | e2.4\' e\' e.6 e.2 | d2.4\' d\' d.6 d.2 | c2.4\' c\' c.6 c.2 | d2.4\' d\' d.6 d.2 | b1.4\' b\' b.6 b.2 | b1.2\' b\' d#2\' d#\' f#\' f#\' a.4', dr: 'big', crash: 1 },
    B2: { of: 'B', og: '#x.x.x.x.x.x.x.x.', fill: 'fill' },
    C: { ch: 'Em | % | Em | % | Am | % | C | B7', bs: 'e1.6 -.2 e1.2 g a.2 bb | b1.8 -.8 | e1.6 -.2 e1.2 g a.2 bb | b1.4 d2.4 e.8 | a1.6 -.2 a1.2 c2 d.2 eb | e2.8 -.8 | c2.6 -.2 c2.2 e g.4 | b1.4\' b\' b\' b\'', og: '#x..x............|........x..x..x.|x..x............|........x..x..x.|x..x............|........x..x..x.|x..x..x.........|x...x...x...x...', ld: '-.16 | -.16 | -.16 | -.8 e6.8^ | -.16 | -.16 | -.16 | -.16', dr: 'boot', fill: 'fill' },
    T: { ch: 'Em | % | C | B7 | Em | % | Am | B7', bs: '=1.1.......1..5..|1.1....1..1.7.a.', fz: 'e2.1! -.2 e.1! -.12 | -.10 e2.1! -.1 d.1! -.3 | c2.1! -.2 c.1! -.12 | -.10 b1.1! -.1 d#2.1! -.3 | e2.1! -.2 e.1! -.12 | -.10 e2.1! -.1 g.1! -.3 | a2.1! -.2 a.1! -.12 | -.10 b1.1! -.1 f#2.1! -.3', og: '%', gt: '#..........x.....|..............xx', sw: '%', dr: 'dry', gain: { fz: 2, sw: .7 } },
    K: { bar: [2, 4], ch: 'E5 | F#5 | G5 | A5 | B5 | B5', gt: '#X-..X-..|X-..X-..|X-..X-..|X-..X-..|X.X.X.X.|X-------', fz: 'e2.2\' e\' e\' e\' | f#2.2\' f#\' f#\' f#\' | g2.2\' g\' g\' g\' | a2.2\' a\' a\' a\' | b2.1 b b b b b b b | b1.8', ld: 'e5.8 | f#5.8_ | g5.8_ | a5.8_ | b5.8_ | b6.8', bs: '=1.1.1.1.', dr: 'count' },
    H: { bar: [4, 8], ch: 'B7', sw: '#x---x---x---x---x---x---x---x---', bs: '=1...1...1...1...1.1.1.1.1.1.1.1.', fz: 'b1.16 b1.8 b1.8', dr: 'boom' },
    R: { ch: 'C5:1 D5:1 E5:2', gt: '#X..X..X.X-------', fz: 'c2.3 c.1 d.3 d.1 e.8', ld: 'g5.2 g a.2 a b.8', bs: '=1..11..11-------', sw: '#X---X---X-------', dr: 'tada' },
    O: { bar: [2, 4], ch: 'Em | B7 | Em | %', ld: 'b5.1 a# a g# g f# f e | d#5.8^ | -.8 | -.8', fz: '-.8 | -.8 | e2.3 -.1 d.3 -.1 | e1.4 -.4' , bs: '=........|........|........|1---....' },
    P: { bar: [2, 1], ch: 'C5:1 D5:1', gt: '#XX', fz: 'c2.1 d', bs: '=11', dr: 'steps' },
    W: { ch: 'E5 | G5 | A5 | C5 D5', gt: '#X--.X--.X---X---', fz: 'e2.4\' e\' e.6 e.2 | g2.4\' g\' g.6 g.2 | a2.4\' a\' a.6 a.2 | c2.4\' c\' d.4\' d\'', ld: 'b5.6 g.2 e.8 | d6.6 b5.2 g.8 | e6.6 d.2 c.4 a5.4 | g5.4 c6.4 d6.2 e f#.4', bs: '=1.1.1.1.1.1.1.1.', og: '#x.x.x.x.x.x.x.x.', sw: '%', dr: 'big', crash: 1, fill: 'fill' },
    X: { ch: 'Em | G5 | A5 | C5 B7', fz: 'e2.1 e e.2 g.1 e a.2 e.1 e e.2 bb.1 a g.2 | g2.1 g g.2 bb.1 g d3.2 g2.1 g g.2 a.1 g d.2 | a2.1 a a.2 c3.1 a2 e.2 a.1 a a.2 g.1 e d.2 | c2.1 c c.2 e.1 c g.2 b1.1 b b.2 d#2.1 f# a.2', ld: 'e5.2\' e\' -.2 g5.2 a.4 b.4 | d6.2\' d\' -.2 b5.2 g.4 d.4 | e5.2\' e\' -.2 a5.2 c6.4 e.4 | g6.4 e.4 d#.4 b5.4', gt: '#X..x..x.........|X..x..x.........|X..x..x.........|X...x...X.x.X.x.', bs: '=1.1.1.1.1.1.1.1.', dr: 'dash', fill: 'fill' },
  },
};
// the vote chart
Object.assign(SKINS.brutalist, {
  // strips torn off a bill
  bar(g, s){
    const B = Brush, q = sceneRand(s.seed + 8), { w, h, u } = s, dim = s.state === 'dim', c = dim ? mixRgb([184, 183, 178], s.c, .12) : s.c, W = 62 * u, x = w / 2 - W / 2, b = h + 14;
    { const pts = this.rip(q, x + 9 * u, 5 * u, W - 2 * u, b, u, 1.3), p = B.poly(pts); B.drop(g, p, '#f6f3ea', 'rgba(0,0,0,.4)', 5 * u, 1 * u, 2 * u); g.save(); g.clip(p); g.fillStyle = dim ? '#8a8883' : '#161513'; for (let i = -2; i < b / (13 * u) + 6; i++){ const y = i * 13 * u; g.beginPath(); g.moveTo(x, y + W); g.lineTo(x + W + 20 * u, y - 20 * u); g.lineTo(x + W + 20 * u, y - 13 * u); g.lineTo(x, y + W + 7 * u); g.fill(); } g.restore(); }
    const pts = this.rip(q, x - 3 * u, 0, W, b, u), p = B.poly(pts), i2 = B.poly(this.grow(pts, x - 3 * u, 0, W, b, 2.2 * u)); B.drop(g, p, '#fbf9f2', 'rgba(0,0,0,.45)', 5 * u, 1 * u, 2 * u); g.fillStyle = rgba(c); g.fill(i2); this.ink(g, i2, q, u, dim ? 1.4 : .9); this.creases(g, p, q, x, x + W, 0, h, u, 2 + h / (50 * u), .12); if (h > 16 * u) this.staple(g, w / 2 - 3 * u, 6 * u, -.1, u);
  },
  foot(g, s){ const B = Brush, q = sceneRand(s.seed + 9), { w, u, fh } = s, dim = s.state === 'dim', W = 84 * u, x = w / 2 - W / 2, pts = this.rip(q, x, 0, W, fh, u), p = B.poly(pts); B.drop(g, p, '#fbf9f2', 'rgba(0,0,0,.5)', 5 * u, 1 * u, 2.4 * u); const i2 = B.poly(this.grow(pts, x, 0, W, fh, 2 * u)); g.fillStyle = dim ? '#54524e' : '#0e0d0c'; g.fill(i2); this.ink(g, i2, q, u, .5); B.mark(g, s, m => { g.fillStyle = dim ? '#e9e7e0' : luminance(rgbToHex(...s.c)) < .2 ? rgba(B.shade(s.c, .6)) : rgba(s.c); g.fill(m); }, w / 2, fh / 2, fh * .32); }
});
// a question in the builder's row
Object.assign(SKINS.brutalist, {
  // a notice on a lamp post, with strips to tear off
  card(g, s){
    const B = Brush, q = sceneRand(s.seed + 3), { w, h, u, c } = s, T = 11 * u, H = h - 3 * u, X = 36 * u, n = 11, d = w / n, gone = 4 + Math.floor(q() * 5), on = textOn(rgbToHex(...c)), p = new Path2D(); g.save(); g.translate(w / 2, h / 2); g.rotate((q() - .5) * .026); g.translate(-w / 2, -h / 2);
    p.moveTo(0, 0); p.lineTo(w, 0); p.lineTo(w, H - T); for (let i = n - 1; i >= 0; i--){ const a = (i + 1) * d - .45 * u, b = i * d + .45 * u, k = (q() - .5) * 2 * u, L = H - T + (i === gone ? 1.6 * u : T + (q() - .5) * 1.4 * u); p.lineTo(a, H - T); p.lineTo(a + k, L); if (i === gone) p.lineTo((a + b) / 2, L + 1.4 * u); p.lineTo(b + k, L); p.lineTo(b, H - T); } p.closePath();
    if (s.here){ g.save(); g.translate(5 * u, 5 * u); g.fillStyle = rgba(c); g.fill(p); g.restore(); }
    B.drop(g, p, '#f5f2ea', 'rgba(0,0,0,.55)', 6 * u, 1 * u, 3 * u); B.rub(g, p, 'paper', .3, 'multiply', 1, 1, q() * 99, q() * 99); g.save(); g.clip(p); const bar = new Path2D(); bar.rect(-3, -3, X + 3, H - T + 3); g.fillStyle = rgba(c); g.fill(bar); this.ink(g, bar, q, u, .8); g.fillStyle = '#12110f'; g.fillRect(X - 1 * u, -3, 3.4 * u, H - T + 3); g.fillRect(-3, H - T - 2.4 * u, w + 6, 2.4 * u);
    g.fillStyle = 'rgba(18,17,15,.5)'; for (let i = 0; i < n; i++) if (i !== gone) for (let j = 0; j < 3; j++) g.fillRect(i * d + (3.4 + j * 3) * u, H - T + 2.4 * u, 1.4 * u, (5 + q() * 3) * u); g.restore(); this.creases(g, p, q, X, w, 0, H - T, u, 4, .1);
    if (s.cover) cardStar(g, X * .47, (H - T) / 2, 13 * u, on);
    for (const [x, y, a] of [[4, 3, -.7], [w / u - 5, 3, .66]]){ g.save(); g.translate(x * u, y * u); g.rotate(a); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(-13 * u, -4 * u, 27 * u, 10 * u); g.fillStyle = 'rgba(244,224,164,.86)'; g.beginPath(); g.moveTo(-14 * u, -5 * u); g.lineTo(14 * u, -5 * u); for (let i = 1; i < 6; i++) g.lineTo((14 + (i % 2 ? 1.2 : 0)) * u, (-5 + i * 2) * u); g.lineTo(-14 * u, 5 * u); for (let i = 4; i > 0; i--) g.lineTo((-14 - (i % 2 ? 1.2 : 0)) * u, (-5 + i * 2) * u); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-14 * u, -3.4 * u, 28 * u, 1.6 * u); g.restore(); }
    if (s.here){ g.strokeStyle = '#12110f'; g.lineWidth = 3 * u; g.lineJoin = 'miter'; g.stroke(p); } g.restore();
  }
});
}
Pack.here.add('looks/brutalist.big.js');
