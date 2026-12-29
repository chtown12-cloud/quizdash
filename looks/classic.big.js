/* Classic, on the big screen only: the last lap, the tune, the vote chart, the builder's cards */
"use strict";
{
/* Classic: the applause decides. Five contestants behind their desks, behind
   each of them a tower of lamps that climbs with the cheering, and under each
   of them a trapdoor. Between questions they run across the studio floor to a
   golden cup */
RACE.classic = {
  show: true, live: true, lively: true, goal: 1.06,
  say: {
    title: { solo: ['The applause decides', 'Make some noise!', 'Who gets the loudest cheer?', 'Mind the trapdoor'], pairs: ['The applause decides. Two go at a time.', 'Two trapdoors open at a time'], photo: ['Too loud to call', 'The same applause for everyone'] },
    sub: { solo: n => [`${n} contestants, ${n} trapdoors`, `${n} on stage, only one stays`, `${n} left, and the floor cannot be trusted`], pairs: n => [`${n} on stage. Two trapdoors each round.`, `${n} on stage, and it empties fast`], photo: n => [n > 2 ? `The same cheer for all ${n}` : 'The same cheer for both', 'Not a decibel between them'] }
  },
  y0: .45, wide: 40, shade: 'rgba(2,6,40,.45)', hitch: [-32, -44], head: [0, -88], name: { h: 1.6, pad: 1.7, k: 1.1, wave: 0 },
  bulb(g, x, y, r, on = 1){ if (on > .05){ stamp(g, [255, 214, 120], x, y, r * 3.6, .75 * on); g.globalAlpha = 1; } g.fillStyle = on > .5 ? '#fffdf0' : '#d9a441'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); },
  gold: (g, y0, y1) => Brush.grad(g, 0, y0, 0, y1, [0, '#fff1b8'], [.35, '#ffcf52'], [.55, '#c98718'], [.75, '#ffd76a'], [1, '#9c5f0c']),
  // they stand behind their desks, unless there is somewhere to run to
  ON_FOOT: { name: 'carpet' },
  world(P, w){ P.here = w.strip || w.legs ? this.ON_FOOT : Object.getPrototypeOf(P).here; },
  onFoot(c, r, w, ...a){ w.legs = true; const q = Race.person(c, r, ...a); w.legs = false; return q; },
  // ── The studio ──
  set(w){
    const { H } = w; w.s = Math.min(w.s, H * .068); w.R = Math.min(w.gap * (w.small ? .43 : .37), H * .115); w.base = H * (w.small ? .8 : .895); w.foot0 = w.base - H * .012; w.tall = w.foot0 - w.top * 1.06; w.u = w.R / 76; w.night = w.dark ? mixRgb(w.cols[0], [2, 4, 40], .5) : mixRgb(w.cols[0], [30, 40, 110], .72);
    // where the lamps along its edge are: up one side, round the top, down the other
    const { R, tall: T, u } = w, b = R * .76, y1 = -T * .5, y2 = -T + b, e = 6.5 * u, L = [], go = (x0, y0, x, y) => { const n = Math.max(1, Math.round(Math.hypot(x - x0, y - y0) / (15 * u))); for (let i = 0; i < n; i++) L.push([lerp(x0, x, (i + .5) / n), lerp(y0, y, (i + .5) / n)]); }; go(-R + e, -4 * u, -R + e, y1); go(-b + e, y1, -b + e, y2); for (let i = 0, n = Math.round(Math.PI * b / (15 * u)); i < n; i++){ const a = Math.PI + (i + .5) / n * Math.PI; L.push([Math.cos(a) * (b - e), y2 + Math.sin(a) * (b - e)]); } go(b - e, y2, b - e, y1); go(R - e, y1, R - e, -4 * u); w.bulbs = L;
    // the glass in the middle: twelve lamps, the first just above their heads
    w.tube = { x: R * .3, y0: -w.s * 2.36, y1: y2 + b * .5 }; w.lampH = (w.tube.y0 - w.tube.y1) / 12;
  },
  foot(r, w){ r.sx = lerp(r.hx, w.W / 2, r === w.hero ? sstep(0, 1, w.end) : 0); r.lift = r === w.hero && w.crossed ? w.H * .15 * (w.calm ? 1 : 1 - (1 - clamp01((w.t - w.crossed) * 2.6)) ** 3) : 0; return w.base - r.lift; },
  tower(w, r){
    const { R, tall: T, u, tube: q, lampH: h } = w, W = R * 2 + 24 * u, H = T + 26 * u; return Race.pic('tower' + r.lane, W, H, g => {
      g.translate(W / 2, H - 6 * u); const b = R * .76, y1 = -T * .5, y2 = -T + b, p = new Path2D(), body = mixRgb(w.night, r.col, .2); p.moveTo(-R, 0); p.lineTo(-R, y1 + 12 * u); p.quadraticCurveTo(-R, y1, -b, y1 - 2 * u); p.lineTo(-b, y2); p.arc(0, y2, b, Math.PI, 0); p.lineTo(b, y1 - 2 * u); p.quadraticCurveTo(R, y1, R, y1 + 12 * u); p.lineTo(R, 0); p.closePath();
      g.save(); g.shadowColor = 'rgba(0,0,20,.6)'; g.shadowBlur = 14 * u * g.k; g.shadowOffsetY = 4 * u * g.k; g.fillStyle = Brush.grad(g, -R, 0, R, 0, [0, mixRgb(body, BLACK, .4)], [.24, mixRgb(body, WHITE, .2)], [.5, body], [1, mixRgb(body, BLACK, .5)]); g.fill(p); g.restore(); g.save(); g.clip(p);
      // rays from the lamp on top, thin gold fillets
      for (let i = 0; i < 16; i += 2){ const a = Math.PI * .08 + i / 16 * Math.PI * .84; g.fillStyle = 'rgba(255,255,255,.06)'; g.beginPath(); g.moveTo(0, y2); g.lineTo(Math.cos(a) * T * 1.2, y2 + Math.sin(a) * T * 1.2); g.lineTo(Math.cos(a + .17) * T * 1.2, y2 + Math.sin(a + .17) * T * 1.2); g.fill(); }
      g.strokeStyle = this.gold(g, -T, 0); g.lineWidth = 2 * u; for (const d of [-1, 1]) for (const x of [.5, .62]){ g.beginPath(); g.moveTo(d * R * x, 0); g.lineTo(d * R * x, y2 + b * .6); g.stroke(); } g.restore();
      g.strokeStyle = this.gold(g, -T, 0); g.lineWidth = 13 * u; g.save(); g.clip(p); g.stroke(p); g.restore(); g.strokeStyle = 'rgba(70,36,0,.5)'; g.lineWidth = u; g.stroke(p); for (const [x, y] of w.bulbs) this.bulb(g, x, y, 2.7 * u, 0);
      // the glass, all its lamps out
      const t = Brush.round(-q.x - 5 * u, q.y1 - 5 * u, q.x * 2 + 10 * u, T + q.y1 < 0 ? 1 : q.y0 - q.y1 + 60 * u, 7 * u); g.fillStyle = this.gold(g, q.y1, q.y0); g.fill(t); g.fillStyle = '#060818'; g.fill(Brush.round(-q.x - 1.5 * u, q.y1 - 1.5 * u, q.x * 2 + 3 * u, q.y0 - q.y1 + 60 * u, 5 * u)); for (let i = 0; i < 12; i++) this.lamp(g, q.x, h, q.y0 - (i + 1) * h, mixRgb([12, 16, 44], this.tone(r.col, i), .2), 0, u);
      // a round one on top, for the hands
      g.fillStyle = this.gold(g, y2 - b * .5, y2 + b * .4); g.beginPath(); g.arc(0, y2 - b * .14, b * .5, 0, TAU); g.fill(); g.fillStyle = Brush.ball(g, 0, y2 - b * .14, b * .43, [0, mixRgb(body, WHITE, .3)], [1, mixRgb(body, BLACK, .5)]); g.beginPath(); g.arc(0, y2 - b * .14, b * .42, 0, TAU); g.fill();
    });
  },
  tone: (col, i) => i > 9 ? [255, 250, 226] : i > 6 ? mixRgb([255, 206, 84], WHITE, (i - 7) * .14) : mixRgb(col, WHITE, .06 + i * .05),
  lamp(g, x, h, y, c, on, u){ const p = Brush.round(-x + 2 * u, y + 1.4 * u, x * 2 - 4 * u, h - 2.8 * u, 3 * u); g.fillStyle = on ? Brush.grad(g, -x, 0, x, 0, [0, c], [.5, mixRgb(c, WHITE, .66)], [1, c]) : rgba(c); g.fill(p); g.fillStyle = `rgba(255,255,255,${on ? .55 : .1})`; g.fillRect(-x + 5 * u, y + 2.6 * u, x * 2 - 10 * u, 1.5 * u); },
  meter(c, r, w, y, lv, end = 0){
    const { R, tall: T, u, tube: q, lampH: h } = w, W = R * 2 + 24 * u, H = T + 26 * u, b = R * .76, cy = -T + b * .86; c.save(); c.translate(r.sx, y); c.drawImage(this.tower(w, r), -W / 2, -H + 6 * u, W, H);
    const n = clamp01(.07 + lv * .93) * 12 + (end ? 0 : w.kick * .5), low = r.lift / (w.H * .15) || 0; for (let i = 0; i < 12; i++){ const a = clamp01(n - i); if (a < .02) break; c.globalAlpha = a * (i < 7 ? 1 - .8 * low : 1); c.drawImage(Race.pic('lamp' + r.lane + '_' + i, q.x * 2 + 40 * u, h + 40 * u, g => { g.translate(q.x + 20 * u, 20 * u); const col = this.tone(r.col, i); g.save(); g.scale(1, .34); stamp(g, col, 0, h * 1.5, q.x * 1.9, .55); g.restore(); g.globalAlpha = 1; this.lamp(g, q.x, h, 0, col, 1, u); }), -q.x - 20 * u, q.y0 - (i + 1) * h - 20 * u, q.x * 2 + 40 * u, h + 40 * u); } c.globalAlpha = 1;
    if (!end){ const f = Math.floor(w.calm ? 0 : w.beat * 3) % 3; c.drawImage(Race.pic('chase' + f, W, H, g => { g.translate(W / 2, H - 6 * u); w.bulbs.forEach(([x, y], i) => { if ((i + 3 - f) % 3 === 0) this.bulb(g, x, y, 2.9 * u, 1); }); }), -W / 2, -H + 6 * u, W, H); }
    const e = b * .56, on = end ? 1 : clamp01(.2 + r.joy * .8); if (on > .02){ stamp(c, end ? [255, 40, 60] : r.col, 0, cy, b * 1.1, .7 * on); c.globalAlpha = 1; } if (end) c.drawImage(Race.pic('cross', b, b, g => { g.translate(b / 2, b / 2); g.fillStyle = Brush.ball(g, 0, 0, b * .42, [0, '#ff8c8c'], [.5, '#f0283c'], [1, '#8e0a22']); g.beginPath(); g.arc(0, 0, b * .42, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = b * .13; g.beginPath(); for (const d of [-1, 1]){ g.moveTo(-b * .17, d * b * .17); g.lineTo(b * .17, -d * b * .17); } g.stroke(); }), -b / 2, cy - b / 2, b, b); else { const z = e * (1 + (w.calm ? 0 : .13 * w.kick * (.3 + r.joy))); c.globalAlpha = .75 + .25 * on; c.drawImage(Living.emo('👏'), -z / 2, cy - z / 2, z, z); c.globalAlpha = 1; } c.restore();
  },
  // a lid in two halves with a gold rim; open: 0…1
  hatch(c, w, x, open){
    const { R, u } = w, X = R * .92, Y = X * .2, y = w.base + 1; c.save(); c.translate(x, y); c.fillStyle = this.gold(c, -Y * 1.2, Y * 1.2); c.beginPath(); c.ellipse(0, 0, X * 1.07, Y * 1.2, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(0, 0, X, Y, 0, 0, TAU); c.clip(); c.fillStyle = Brush.grad(c, 0, -Y, 0, Y, [0, '#01020c'], [1, '#141a4c']); c.fillRect(-X, -Y, X * 2, Y * 2);
    const l = X * (1 - open); if (l > .5) for (const d of [-1, 1]){ c.fillStyle = Brush.grad(c, d * X, 0, d * (X - l), 0, [0, mixRgb(w.night, WHITE, .3)], [1, mixRgb(w.night, WHITE, .12)]); c.fillRect(d > 0 ? X - l : -X, -Y, l, Y * 2); c.fillStyle = 'rgba(0,2,24,.7)'; c.fillRect(d * (X - l) - u, -Y, 2 * u, Y * 2); } c.restore();
  },
  // everything that is still above the floor
  above(c, w, x){ const X = w.R * .92; c.beginPath(); c.moveTo(-w.W, -w.H); c.lineTo(w.W * 2, -w.H); c.lineTo(w.W * 2, w.base); c.lineTo(x + X, w.base); c.ellipse(x, w.base + 1, X, X * .2, 0, 0, Math.PI); c.lineTo(-w.W, w.base); c.closePath(); c.clip(); },
  back(c, w){
    Race.dusk(c, w.dark ? w.night : w.cols[0], .1, [], .72); const h = w.hero, on = h ? sstep(.3, 1, w.end) : 0; if (on < .02) return; const x = h.sx, y = w.foot0 - w.tall * .8; c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 12; i++) Stage.beam(c, x, y, -Math.PI / 2 + (i - 5.5) * .29 + Math.sin(w.T * .6 + i * 1.3) * .05, w.H * 1.05, w.H * (.05 + (i % 3) * .02), i % 2 ? [255, 220, 130] : mixRgb(h.col, WHITE, .4), on * (.34 + (w.calm ? 0 : .12 * Math.sin(w.T * 2.4 + i * 2)))); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  },
  act(c, r, w){
    const d = (1 - r.in) * w.H * .8, x = r.sx, home = r === w.hero && w.crossed, u = home ? w.calm ? 1 : clamp01((w.t - w.crossed) * 3) : 0; this.hatch(c, w, x, 0); c.save(); this.above(c, w, x); this.meter(c, r, w, w.foot0 + d, r.lv); c.restore(); c.save(); if (r.in < 1) this.above(c, w, x);
    if (!home){ Race.person(c, r, x, w.base + d, w.s, { hop: r.hop * .5 }); return c.restore(); }
    // the desk goes down, a drum comes up, and there is the cup
    if (u < 1){ c.save(); this.above(c, w, x); this.desk(c, r, w, x, w.base + u * u * w.s * 2); c.restore(); } this.drum(c, w, x, r.y, r.lift); const a = this.onFoot(c, r, w, x, r.y, w.s, { place: 1, hop: 0 }); c.restore(); Race.crowned(c, a);
  },
  desk(c, r, w, x, y){ const L = Living.w, k = w.s / 50; if (L && LIVE.classic.desk && L.night) c.drawImage(LIVE.classic.desk(L, LIVE.classic.tint(L, { col: r.a ? r.a.col : r.col, seed: r.a ? r.a.seed : 0 }), 0), x - 46 * k, y - 66 * k, 92 * k, 72 * k); },
  drum(c, w, x, y, h){
    if (h < 2) return; const X = w.R * .8, Y = X * .2, b = w.base, red = w.cols[2]; c.save(); c.translate(x, 0); const p = new Path2D(); p.ellipse(0, y, X, Y, 0, Math.PI, 0, true); p.lineTo(X, b); p.ellipse(0, b, X, Y, 0, 0, Math.PI); p.closePath(); c.fillStyle = Brush.grad(c, -X, 0, X, 0, [0, mixRgb(red, [40, 0, 30], .6)], [.3, mixRgb(red, WHITE, .24)], [.55, red], [1, mixRgb(red, [40, 0, 30], .66)]); c.fill(p); c.save(); c.clip(p);
    for (let i = -2; i < 3; i++){ const a = i * .56, q = Math.cos(a), sx = Math.sin(a) * X; c.save(); c.translate(sx, (y + b) / 2 + q * Y); c.scale(q, 1); c.fillStyle = '#fff3c4'; c.fill(Race.star(0, 0, X * .16)); c.restore(); } for (const [y1, wd] of [[y, X * .1], [b, X * .12]]){ c.strokeStyle = this.gold(c, y1, y1 + Y); c.lineWidth = wd; c.beginPath(); c.ellipse(0, y1 + wd * .5, X, Y, 0, 0, Math.PI); c.stroke(); } c.restore();
    c.fillStyle = Brush.grad(c, -X, 0, X, 0, [0, '#c98718'], [.4, '#fff1b8'], [1, '#b57512']); c.beginPath(); c.ellipse(0, y, X, Y, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,250,220,.6)'; c.beginPath(); c.ellipse(0, y, X * .8, Y * .74, 0, 0, TAU); c.fill(); c.restore();
  },
  // the floor manager has a lever
  gone(c, r, w, u){
    const { s, base: b, k } = w, x = r.sx, open = sstep(.34, .46, u) * (1 - sstep(1.42, 1.56, u)), sink = Math.max(0, u - 1.62) ** 2 * w.H * 2.2, shut = 1 - sstep(2.2, 2.5, u); if (u > 2.6) return;
    if (sink < w.tall * 1.1){ c.save(); this.above(c, w, x); this.meter(c, r, w, w.foot0 + sink, r.lv * (1 - sstep(0, .3, u)) - .08, 1); c.restore(); } c.globalAlpha = shut; this.hatch(c, w, x, open); c.globalAlpha = 1; if (u > 1.42) return;
    c.save(); this.above(c, w, x); if (u < .4) Race.person(c, r, x, b, s, { sag: 0, joy: 0, hop: 0 });
    else {      // the desk goes first; for a moment they haven't noticed
      const d = u - .4, e = Math.max(0, u - .82); this.desk(c, r, w, x, b + 1500 * k * d * d); this.onFoot(c, r, w, x, b - s * .28 * (1 - Math.min(1, e * 9)) + 1700 * k * e * e, s, { sag: 0, joy: e > 0 ? 1 : 0, hop: 0 }); if (u > .52 && u < .9){ c.fillStyle = '#fff'; c.strokeStyle = '#14205a'; c.lineWidth = s * .14; c.font = `800 ${s * .9}px ${w.font}`; c.textAlign = 'center'; c.strokeText('!', x + s * .8, b - s * 2); c.fillText('!', x + s * .8, b - s * 2); }
    } c.restore();
  },
  plateAt(r, w){ return [r.sx, w.small ? w.nameY : w.H * .952]; },
  won(w){
    const L = Living.w, h = w.hero; if (w.calm) return; if (L && L.wheel !== undefined || L && LIVE.classic.flare && L.gH) LIVE.classic.flare(L);
    for (let i = 0; i < 90; i++){ const a = -Math.PI / 2 + (Math.random() - .5) * 2.6, v = 260 + Math.random() * 700; w.bits.push({ x: h.sx, z: w.foot0 - w.tall * .8, vx: Math.cos(a) * v, vy: Math.sin(a) * v, up: 0, g: 520, drag: .8, r: (1.6 + Math.random() * 1.8) * w.k, life: 0, max: .8 + Math.random() * .8, col: i % 3 ? [255, 214, 110] : [255, 255, 255], seed: 0, a: 0, va: 0, kind: 1, under: true }); }
  },
  bit(c, b, w){ if (b.kind !== 1) return Race.fleck(c, b); const y = b.z - b.up, v = b.life / b.max; c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - v; c.strokeStyle = rgba(b.col); c.lineWidth = b.r; c.beginPath(); c.moveTo(b.x, y); c.lineTo(b.x - (b.vx - (w.strip ? 200 : 0)) * w.k * .03, y - b.vy * w.k * .03); c.stroke(); },
  // ── Across the studio floor ──
  ground(g, L, D, w){
    const q = sceneRand(8), U = w.U / 100, b = w.cols[0], lac = mixRgb(b, [90, 130, 255], .34); g.fillStyle = Brush.grad(g, 0, 0, 0, D, [0, mixRgb(lac, WHITE, .1)], [1, lac]); g.fillRect(0, 0, L, D);
    // lacquer, with the way ahead painted on it
    const n = Math.round(L / (300 * U)); for (let i = 0; i < n; i++){ const x = i / n * L, d = L / n; Race.round(g, L, x + d * .3, d, g => { g.fillStyle = rgba(mixRgb(lac, WHITE, .16)); g.beginPath(); g.moveTo(-d * .3, 0); g.lineTo(d * .12, 0); g.lineTo(d * .42, D * .55); g.lineTo(d * .12, D); g.lineTo(-d * .3, D); g.lineTo(0, D * .55); g.fill(); }); }
    for (let i = 0; i < n * 2; i++){ const x = i / n / 2 * L; g.fillStyle = 'rgba(6,12,70,.3)'; g.fillRect(x, 0, 1.6 * U, D); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 1.6 * U, 0, U, D); }
    // brass let into the floor at the back and at the front, a lamp in every plate
    for (const [v, hh] of [[.115, 9], [.985, 13]]){ g.fillStyle = 'rgba(0,4,50,.4)'; g.fillRect(0, D * v + hh * U * .4, L, 4 * U); g.fillStyle = this.gold(g, D * v - hh * U / 2, D * v + hh * U / 2); g.fillRect(0, D * v - hh * U / 2, L, hh * U); for (let i = 0, m = Math.round(L / (58 * U)); i < m; i++) this.bulb(g, (i + .5) * L / m, D * v, hh * U * .24); }
    // stars, inlaid
    for (let i = 0, m = Math.round(L / (300 * U)); i < m; i++){ const x = (i + .16) / m * L; g.save(); g.translate(x, D * (i % 2 ? .38 : .72)); g.scale(1, .42); g.fillStyle = rgba(mixRgb(w.cols[1], lac, .3)); g.fill(Race.star(0, 0, 40 * U)); g.strokeStyle = 'rgba(255,240,190,.5)'; g.lineWidth = 2.4 * U; g.stroke(Race.star(0, 0, 40 * U)); g.restore(); }
    // confetti from an earlier winner
    for (let i = 0; i < 130; i++){ g.save(); g.translate(q() * L, D * (.16 + q() * .8)); g.rotate(q() * TAU); g.scale(1, .55); g.fillStyle = rgba([w.cols[1], w.cols[2], w.cols[3], [255, 255, 255]][i % 4], .85); g.fillRect(-4 * U, -2.4 * U, 8 * U, 4.8 * U); g.restore(); }
  },
  // pools of light, and the shine of a floor that has just been polished
  light(g, w){ const { W, H, y0, cols } = w, b = cols[0]; g.save(); g.globalCompositeOperation = 'lighter'; for (const [x, y, r, c, a] of [[.2, .3, .3, [120, 160, 255], .34], [.55, .5, .36, [255, 232, 180], .3], [.86, .34, .28, [120, 160, 255], .3]]){ g.save(); g.translate(W * x, y0 + (H - y0) * y); g.scale(1, .26); stamp(g, c, 0, 0, W * r, a); g.restore(); } g.globalAlpha = 1; for (let i = 0; i < 12; i++){ g.fillStyle = Brush.grad(g, 0, y0, 0, y0 + (H - y0) * .34, [0, 'rgba(255,214,120,.3)'], [1, 'rgba(255,214,120,0)']); const x = (i + .5) / 12 * W, d = W * .012; g.fillRect(x - d, y0, d * 2, (H - y0) * .34); } g.restore(); g.fillStyle = Brush.grad(g, 0, y0, 0, H, [0, rgba(mixRgb(b, BLACK, .2), .4)], [.14, rgba(b, .06)], [.6, rgba(b, 0)], [1, rgba(mixRgb(b, BLACK, .5), .46)]); g.fillRect(0, y0, W, H - y0); const q = g.createRadialGradient(W * .5, H * .7, W * .26, W * .5, H * .7, W * .68); q.addColorStop(0, rgba(b, 0)); q.addColorStop(1, rgba(mixRgb(b, BLACK, .55), .66)); g.fillStyle = q; g.fillRect(0, y0, W, H - y0); },
  // satin with a gold hem
  flag(g, r, w, W, H){ const col = r.col, p = Brush.poly([[W + 2, 2], [-6, 2], [5, H / 2], [-6, H - 2], [W + 2, H - 2]]); Brush.drop(g, p, rgba(col), 'rgba(2,6,40,.5)', 5, 0, 2); g.save(); g.clip(p); g.fillStyle = Brush.grad(g, 0, 0, W, 0, [0, 'rgba(0,0,60,.24)'], [.2, 'rgba(255,255,255,.22)'], [.42, 'rgba(0,0,60,.08)'], [.64, 'rgba(255,255,255,.18)'], [.84, 'rgba(0,0,60,.1)'], [1, 'rgba(0,0,60,.24)']); g.fillRect(-8, 0, W + 12, H); g.restore(); g.strokeStyle = this.gold(g, 0, H); g.lineWidth = 2.6; g.beginPath(); g.moveTo(W + 2, 2); g.lineTo(-6, 2); g.lineTo(5, H / 2); g.lineTo(-6, H - 2); g.lineTo(W + 2, H - 2); g.stroke(); return { bg: rgbToHex(...col.map(Math.round)) }; },
  rope(){},
  ride(c, r, w){ const go = r.go; if (go > .05) c.rotate(.05 * go); Race.person(c, r, 0, 0, 46, { hop: Math.abs(Math.sin(r.t * 4.8 + r.p)) * .42 * go, joy: 0 }); },
  trail(w, r, dt){ if (Math.random() < dt * 10 * r.go) Race.bit(r, { x: r.sx - 14 * r.s, up: 3 * r.s, vx: -40 - Math.random() * 90, vy: -70 - Math.random() * 90, g: 230, r: (3 + Math.random() * 2) * r.s, max: .9, col: [w.cols[1], w.cols[2], w.cols[3], [255, 255, 255]][Math.floor(Math.random() * 4)], paper: true, va: (Math.random() - .5) * 14 }); },
  line(c, w, X){ const { y0, y1, t } = w, n = 8; for (let i = 0; i < n; i++){ const y = lerp(y0 + 7, y1 - 5, (i + .5) / n), s = Race.at(y) * w.k; c.save(); c.translate(Race.sx(X, y), y); c.scale(1, .56); this.bulb(c, 0, 0, 5.4 * s, w.calm ? 1 : .3 + .7 * Math.max(0, Math.sin(t * 4 - i * .9))); c.restore(); } },
  // the cup, in the light
  post(g, w){
    const red = w.cols[2], gold = (a, b) => Brush.grad(g, a, 0, b, 0, [0, '#a5670e'], [.2, '#ffd45e'], [.38, '#fff6cf'], [.6, '#eeb02e'], [1, '#8a5208']); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = Brush.grad(g, 0, -230, 0, 0, [0, 'rgba(255,240,190,.5)'], [1, 'rgba(255,230,150,.12)']); g.beginPath(); g.moveTo(-34, -232); g.lineTo(34, -232); g.lineTo(112, 0); g.lineTo(-112, 0); g.fill(); g.scale(1, .16); stamp(g, [255, 232, 160], 0, 0, 130, .8); g.restore(); g.globalAlpha = 1;
    const d = new Path2D(); d.ellipse(0, -52, 58, 10, 0, Math.PI, 0, true); d.lineTo(58, -3); d.ellipse(0, -3, 58, 10, 0, 0, Math.PI); d.closePath(); g.fillStyle = Brush.grad(g, -58, 0, 58, 0, [0, mixRgb(red, [40, 0, 30], .6)], [.3, mixRgb(red, WHITE, .24)], [.55, red], [1, mixRgb(red, [40, 0, 30], .66)]); g.fill(d); for (const [x, q] of [[-36, .7], [0, 1], [36, .7]]){ g.save(); g.translate(x, -20 - (1 - q) * 8); g.scale(q, 1); g.fillStyle = '#fff3c4'; g.fill(Race.star(0, 0, 11)); g.restore(); } g.fillStyle = gold(-58, 58); g.beginPath(); g.ellipse(0, -52, 58, 10, 0, 0, TAU); g.fill(); g.strokeStyle = gold(-58, 58); g.lineWidth = 6; g.beginPath(); g.ellipse(0, -5, 57, 10, 0, 0, Math.PI); g.stroke();
    g.fillStyle = gold(-26, 26); g.beginPath(); g.moveTo(-26, -54); g.lineTo(-20, -66); g.lineTo(20, -66); g.lineTo(26, -54); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-12, -66); g.quadraticCurveTo(-6, -80, -9, -92); g.lineTo(9, -92); g.quadraticCurveTo(6, -80, 12, -66); g.closePath(); g.fill();
    g.strokeStyle = gold(-60, 60); g.lineWidth = 7.4; for (const s of [-1, 1]){ g.beginPath(); g.moveTo(s * 34, -148); g.bezierCurveTo(s * 66, -152, s * 62, -112, s * 24, -108); g.stroke(); } const p = new Path2D(); p.moveTo(-40, -164); p.bezierCurveTo(-40, -118, -26, -92, 0, -90); p.bezierCurveTo(26, -92, 40, -118, 40, -164); p.closePath(); g.fillStyle = gold(-40, 40); g.fill(p); Brush.inside(g, p, 'rgba(120,60,0,.5)', 6, -3, -2); g.fillStyle = '#8a5208'; g.beginPath(); g.ellipse(0, -164, 40, 7, 0, 0, TAU); g.fill(); g.strokeStyle = '#ffe9a0'; g.lineWidth = 3; g.stroke(); g.fillStyle = 'rgba(150,84,8,.7)'; g.fill(Race.star(1, -130, 14)); g.fillStyle = '#fff6cf'; g.fill(Race.star(0, -131, 13)); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(-27, -140, 3.4, 13, .12, 0, TAU); g.fill();
  },
  post0(g, w){ g.fillStyle = Brush.grad(g, -7, 0, 7, 0, [0, '#fff1b8'], [.4, '#eeb02e'], [1, '#8a5208']); g.fillRect(-5, -78, 10, 78); g.fillStyle = this.gold(g, -6, 6); g.beginPath(); g.ellipse(0, 1, 22, 6, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(0, -84, 11, 0, TAU); g.fill(); g.strokeStyle = rgba(w.cols[2]); g.lineWidth = 8; g.beginPath(); g.moveTo(-4, -72); g.quadraticCurveTo(-34, -40, -56, -60); g.stroke(); },
  // the edge of the stage: footlights over a velvet skirt
  slice(g, w){
    const { W, H, y0, y1 } = w, k = w.U / 50, red = w.cols[2]; Race.cut(g, w, () => y0, () => y1 + 2 * k); g.fillStyle = this.gold(g, y0 - 1.6 * k, y0 + 1.6 * k); g.fillRect(0, y0 - 1.6 * k, W, 3 * k);
    const top = y1 + 5 * k, yb = Math.min(H - 1, top + 11 * k), d = 9 * k, p = new Path2D(); p.moveTo(-4, top - 2); p.lineTo(W + 4, top - 2); for (let x = W + 4; x > -d; x -= d) p.quadraticCurveTo(x - d / 2, yb + 2 * k, x - d, yb - 2.4 * k); p.closePath(); g.fillStyle = Brush.grad(g, 0, top, 0, yb, [0, mixRgb(red, [50, 0, 20], .5)], [.4, red], [1, mixRgb(red, [60, 0, 20], .25)]); g.fill(p); g.save(); g.clip(p); for (let x = 0; x < W; x += d){ g.fillStyle = Brush.grad(g, x, 0, x + d, 0, [0, 'rgba(40,0,16,.6)'], [.45, 'rgba(255,190,190,.28)'], [1, 'rgba(40,0,16,.6)']); g.fillRect(x, top - 2, d, yb - top + 6 * k); } g.restore();
    g.fillStyle = this.gold(g, y1 + k, y1 + 6 * k); g.fillRect(0, y1 + k, W, 5 * k); const n = Math.round(W / (17 * k)); for (let i = 0; i < n; i++) this.bulb(g, (i + .5) * W / n, y1 + 3.5 * k, 1.5 * k);
  }
};
// Classic: opening night at the studio, with a big band
Band.TUNES.classic = {
  bpm: 132, bar: [4, 4], swing: .08, seed: 5, room: [1.3, 2.6, .012], echo: [.75, .22, 3000], pump: .15, air: 1, chime: 'glock', chimeAt: 77, gain: 0.833,
  form: 'I A A2 B A2 C B2', loop: 1, board: 'A2 B C B2', party: 'A2', lead: 'tp sx', enter: ['bs og', 'dr.q dr.w dr.h', 'cv dr.x', 'gl dr.k', 'br dr'],
  band: {
    tp: ['trumpet', 1.01, .1, .2, .1], sx: ['sax', 1.01, -.12, .2, .08], br: ['brass', .397, -.2, .2, 0, { at: [57, 77] }], og: ['organ', .257, -.4, .14, 0, { at: [55, 74] }], cv: ['clav', .251, .42, .08, 0, { at: [57, 74], loose: .005 }],
    bs: ['finger', .607, 0, .02, 0, { lo: 29, loose: .004, duck: 1 }], gl: ['glock', .58, .32, .28, .1], pn: ['piano', .246, .22, .16, 0, { at: [57, 76] }], tr: ['tremolo', .313, 0, .3, 0, { at: [60, 80] }], ti: ['timp', .264, 0, .25],
  },
  kit: { k: ['kick', .425], s: ['snare', .56, .04, .12], h: ['hat', .272, .32], o: ['open', .163, .3], t: ['tamb', .321, -.35, .08], q: ['bongo', .22, -.42, .12], w: ['bongoLo', .221, -.34, .12], x: ['rim', .49, .18, .14], z: ['crash', .218, .22, .18], r: ['ride', .134, .36, .1], m: ['tom', .21, .18, .14], n: ['tomLo', .183, -.18, .14], y: ['swell', .205, 0, .1], i: ['tamb', .131, .3, .1] },
  grooves: {
    show: { k: 'x.....x...x.....|x.....x.x.......', s: '....x..g.g..x...|....x..g.g..x.g.', h: 'x.xgx.xgx.xgx.x.', o: '..............x.|................' },
    bong: { q: 'x.gx..x.x.gx.x..|x.gx..x.x.g.xx.x', w: '....x..x....x..x|....x..x..x.....' },
    ride: { r: 'x..xx..xx..xx..x', k: 'x.......x.....x.', s: '....x.......x..g', t: '....x.......x...' },
    lite: { x: '....x.......x...', h: 'x.g.x.g.x.g.x.g.', k: 'x.....x.........' },
    fill: { k: 'x...x...x...x...', s: '..x.x..xx.xxXXXX', m: '........x.x.....', n: '............x.x.', h: 'x.x.x...........' },
    tada: { k: 'x...x...x.......', s: '..x...x.X.......', z: 'x.......X.......', t: 'x.x.x.x.x.......' },
    dash: { k: 'x..x..x.x..x..x.', s: '....x..x.x..x.xx', h: 'xgxgxgxgxgxgxgxg', t: 'x.x.x.x.x.x.x.x.' },
  },
  parts: {
    I: { ch: 'F6 | Eb9 | DbM7 | C13', br: '#X..x..X.........|X..x..X.........|X..x..X.........|X..x..X.X.X.X...', tp: '-.8 c5.2 f a.4 | -.8 bb4.2 eb5 g.4 | -.8 ab4.2 db5 f.4 | g5.2\' -.4 g5.2\' a\' -.2 bb5.4', gl: '-.16 | -.16 | -.16 | g5.1 a bb c6 d e f g a bb.7', bs: '=1..1..1.....5.a.|1..1..1.....5.a.|1..1..1.....5.a.|1..1..1.1.1.1...', ti: '-.16 | -.16 | -.16 | c3.2 -.4 c3.2 -.2 c3.2 g2.2 c3.2', dr: 'show+bong', crash: 1, fill: 'fill' },
    A: { ch: 'F6 | % | Eb9 | F6 | BbM7 | Bo | F/C D7 | Gm7 C9sus', tp: 'c5.2 d f.4 -.2 a5.4 g.2 | f5.4\' -.2 c5.2 d c -.4 | bb4.2 c5 eb.4 -.2 g5.4 f.2 | f5.6 -.2 c5.2 a4 c5.4 | d5.2 f a.4 -.2 c6.4 a5.2 | ab5.4 f.2 d -.2 b4.2 d5 f | a5.4 -.2 g5.2 f#.4 d.4 | g5.2 a bb.4 -.2 c6.6',
      bs: '=1..1.5.6.6.5.3..|1..1.5.8.7.6.5.|1..1.5.6.8.6.5.|1..1.5.6.5.3.a.|1..1.5.8.5.3.a.|1..1.3.5.7.5.a.|1...5...1...5.a.|1...5...1...3.a.', og: '#..x-..x-....x-..|..x-..x-..x-....', cv: '#..x.g.xg..x.g.xg', dr: 'show', crash: 1 },
    A2: { of: 'A', br: '#..........x..X..|......x..X......|..........x..X..|......x..X......|..........x..X..|x..x....x..x....|........X...X...|x..x..X.........', gl: '-.10 a6.2 -.2 g6.2 | f6.2 -.14 | -.10 g6.2 -.2 f6.2 | f6.2 -.14 | -.10 c7.2 -.2 a6.2 | ab6.2 -.14 | a6.2 -.6 f#6.2 -.6 | g6.2 a bb.2 -.4 c7.4 ~.2', dr: 'show+bong', fill: 'fill' },
    B: { ch: 'Dm9 | G13 | Cm9 | F13 | BbM9 | Eb13 | Am7 D7b9 | Gm7 C13', sx: 'a5.8 f.4 e.4 | e5.6 f.2 e.4 d.4 | g5.8 eb.4 d.4 | d5.6 eb.2 d.4 c.4 | f5.4 d.4 a.6 bb.2 | g5.4 eb.4 c6.8 | c6.4 a5.4 f#.4 eb.4 | d5.4 f.4 a.4 -.4',
      br: '#................|..x...x...X.....|................|..x...x...X.....|................|..x...x...X.....|x...x...x...x...|x...x...X.......', bs: '=1.1.5.5.6.6.5.a.|1.1.5.5.7.7.5.a.', pn: '#x--..x-..x-..x..|..x-..x-..x-....', og: '%', dr: 'ride', crash: 1 },
    B2: { of: 'B', tp: '-.16 | -.8 b4.2\' d5\' g.4 | -.16 | -.8 a4.2\' c5\' f.4 | -.16 | -.8 bb4.2\' eb5\' g.4 | -.16 | a5.2 bb c6 d e.4 -.4', gl: '-.16 | e6.2 -.14 | -.16 | d6.2 -.14 | -.16 | c6.2 -.14 | -.16 | -.8 a6.2 -.6', dr: 'ride+bong', fill: 'fill' },
    C: { ch: 'F7 | % | F7 | % | Bb7 | % | Gb7 | C7#9', og: 'f4.2 ab.1 a.3 c5.2 d -.2 c5.4 | eb5.2 d c a4 -.8 | f4.2 ab.1 a.3 c5.2 d -.2 f5.4 | eb5.2 d c a4 -.8 | bb4.2 db5.1 d.3 f.2 g -.2 f5.4 | ab5.2 g f d -.8 | gb4.2 bb db5 fb.4 -.2 db5.4 | c5.2 e g bb.4 -.2 d#6.4',
      br: '#................|........X..x..X.|................|........X..x..X.|................|........X..x..X.|X.....X.........|X..x..X...x.X...', bs: '=1..1..8...7.5.a.|1..1..8.1.7.5.a.', cv: '#x..xg.xg..x.g.xg', dr: 'show+bong', crash: 1, fill: 'fill' },
    T: { ch: 'Dm7 | Bb7 | Gm7 | A7+ | Dm7 | F7/C | Bb7 | A7#9', bs: '=1..1....1.5.7.a.|1..1....1.5.8.a.', og: '%', cv: '#g..xg..x.g.x.g.g', gl: 'd6.2 -.2 f6.2 -.2 a5.2 -.6 | d6.2 -.2 f6.2 -.2 ab5.2 -.6 | bb5.2 -.2 d6.2 -.2 f6.2 -.6 | c#6.2 -.2 f6.2 -.2 a6.2 -.6 | f6.2 -.2 a6.2 -.2 d6.2 -.6 | eb6.2 -.2 a6.2 -.2 c6.2 -.6 | d6.2 -.2 ab6.2 -.2 f6.2 -.6 | g6.2 -.2 c#6.2 -.2 a6.2 -.2 c7.2 -.2',
      br: '#................|..............x.|................|..............x.|x...............|..............x.|x...............|x..x..........x.', dr: 'lite+bong', gain: { og: .8 } },
    K: { bar: [2, 4], ch: 'F6 | Gm7 | Am7 | BbM7 | C13 | C13', tp: 'c5.2\' f\' a.4 | d5.2\' g\' bb.4 | e5.2\' a\' c6.4 | f5.2\' bb\' d6.4 | g5.2\' c6\' e.4 | c6.8', br: '#X.......|X.......|X.......|X...x...|X.x.X.x.|X-------', bs: '=1.1.1.1.', og: '#x-------', ti: '-.8 | -.8 | -.8 | -.8 | c3.1 c c c c c c c | c3.8', dr: 'count' },
    H: { bar: [4, 8], ch: 'C7b9', tr: '#x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-', ti: 'c3.1 c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c', dr: 'roll' },
    R: { ch: 'Db:1 Eb:1 F69:2', br: '#X.x.X.x.X-------', tp: 'ab5.2\' ab\' bb.2\' bb\' c6.6 -.2', gl: '-.8 c6.1 d f g a c7 d f', bs: '=1.1.1.1.1-------', og: '#x---x---x-------', dr: 'tada' },
    O: { bar: [2, 4], ch: 'Bb7 A7 | Ab7 G7 | G7 | %', tp: 'f5.3 -.1 e.3 -.1 | eb5.3 -.1 d.4^ | -.8 | -.8', sx: 'd4.3 -.1 c#.3 -.1 | c4.3 -.1 b3.4^ | -.8 | -.8', bs: '=........|........|........|1---....', ti: '-.8 | -.8 | -.8 | g2.8' },
    P: { bar: [2, 1], ch: 'Gm7:1 C9sus:1', br: '#XX', bs: '=11', ti: 'g2.1 c3.1', dr: 'steps' },
    W: { ch: 'F69 | Dm9 | Gm9 C13 | F6 C9sus', tp: 'c6.4 a5.2\' c6\' f.4 d.4 | e6.4 d.2 c a5.4 c6.4 | d6.4 bb5.2 d6 e.4 c.4 | f6.6 -.2 g5.2 a bb c6', br: '#X..x..X...X.....|X..x..X...X.....|X..x..X.X..x..X.|X..x..X.....X...', gl: 'f6.2 a c7 f.2 -.8 | -.16 | -.16 | f6.1 a c7 f.1 -.12', bs: '=1.1.5.5.6.6.5.a.', og: '%', pn: '#x..x..x...x.x...', dr: 'show+bong', crash: 1, fill: 'fill' },
    X: { ch: 'Fm7 | Ab | Bb7 | C7#9', bs: '=1.1.8.1.1.1.8.7.', tp: 'c6.2\' c\' -.2 ab5.2 bb.4 c6.2 eb | c6.2\' c\' -.2 ab5.2 eb6.4 c.2 ab5 | d6.2\' d\' -.2 bb5.2 f6.4 d.2 bb5 | c6.2 e g5 bb c6.4 eb6.4', br: '#x..x..x.........|x..x..x.........|x..x..x.........|x..x..x...X.X...', og: '#x-x-x-x-x-x-x-x-', cv: '#..x.g.xg..x.g.xg', dr: 'dash+bong', fill: 'fill' },
  },
};
// the vote chart
Object.assign(SKINS.classic, {
  // lit acrylic between two rows of bulbs
  bar(g, s){
    const B = Brush, { w, h, u } = s, dim = s.state === 'dim', c = dim ? mixRgb(s.c, [44, 44, 76], .6) : s.c, W = 44 * u, x = w / 2 - W / 2, p = B.round(x, 0, W, h + 9, 3 * u);
    if (!dim){ g.save(); g.shadowColor = rgba(s.c, .9); g.shadowBlur = 15 * u * g.k; g.fillStyle = rgba(c); g.fill(p); g.restore(); }
    g.fillStyle = B.grad(g, x, 0, x + W, 0, [0, B.shade(c, -.3)], [.3, B.shade(c, dim ? .08 : .5)], [.55, c], [1, B.shade(c, -.42)]); g.fill(p); g.save(); g.clip(p); for (let y = h - 13 * u; y > 4 * u; y -= 13 * u){ g.fillStyle = 'rgba(20,6,10,.34)'; g.fillRect(x, y, W, 1.6 * u); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x, y + 1.6 * u, W, 1 * u); } g.restore();
    for (const d of [-1, 1]){ const X = w / 2 + d * (W / 2 + 4 * u); g.fillStyle = this.brass(g, X - 4 * u, 0, X + 4 * u, 0, dim); g.fillRect(X - 4 * u, -1 * u, 8 * u, h + 9); for (let y = h - 6 * u; y > 7 * u; y -= 12 * u) this.bulb(g, X, y, 2.7 * u, !dim); }
    const top = B.round(x - 11 * u, -5 * u, W + 22 * u, 8.5 * u, 3 * u); B.drop(g, top, '#7a5418', 'rgba(0,0,10,.5)', 4 * u, 0, 2 * u); g.fillStyle = this.brass(g, 0, -5 * u, 0, 4 * u, dim); g.fill(top); if (s.state === 'win') this.star(g, w / 2, -4 * u, 12 * u);
  },
  foot(g, s){
    const B = Brush, { w, u, fh } = s, dim = s.state === 'dim', W = 82 * u, x = w / 2 - W / 2, p = B.poly([[x + 5 * u, 0], [x + W - 5 * u, 0], [x + W - 3 * u, fh - 8 * u], [x + W + 3 * u, fh - 5 * u], [x + W + 3 * u, fh], [x - 3 * u, fh], [x - 3 * u, fh - 5 * u], [x + 3 * u, fh - 8 * u]]); B.drop(g, p, '#5c3f12', 'rgba(0,0,10,.55)', 7 * u, 0, 3 * u); g.fillStyle = this.brass(g, 0, 0, 0, fh, dim); g.fill(p); g.strokeStyle = 'rgba(255,246,210,.7)'; g.lineWidth = 1 * u; g.beginPath(); g.moveTo(x + 6 * u, 1 * u); g.lineTo(x + W - 6 * u, 1 * u); g.stroke();
    const y = (fh - 6 * u) / 2 + 1 * u, r = Math.min(12 * u, fh * .36), c = dim ? mixRgb(s.c, [44, 44, 76], .5) : s.c; g.fillStyle = '#2a1a06'; g.beginPath(); g.arc(w / 2, y, r * 1.14, 0, TAU); g.fill(); g.fillStyle = B.ball(g, w / 2, y, r, [0, B.shade(c, .5)], [.6, c], [1, B.shade(c, -.4)]); g.beginPath(); g.arc(w / 2, y, r, 0, TAU); g.fill(); B.mark(g, s, m => { g.fillStyle = textOn(rgbToHex(...c)); g.fill(m); }, w / 2, y, r * .62);
  }
});
// a question in the builder's row
Object.assign(SKINS.classic, {
  // an admission ticket: a stub in colour, a line of holes to tear along
  card(g, s){
    const B = Brush, q = sceneRand(s.seed + 9), { w, h, u, c } = s, H = h - 3 * u, X = 36 * u, r = 7.5 * u, n = 5.5 * u, PI = Math.PI, on = textOn(rgbToHex(...c)), stock = [252, 243, 218], p = new Path2D();
    p.moveTo(r, 0); p.lineTo(X - n, 0); p.arc(X, 0, n, PI, 0, true); p.lineTo(w - r, 0); p.arc(w, 0, r, PI, PI / 2, true); p.lineTo(w, H - r); p.arc(w, H, r, -PI / 2, -PI, true); p.lineTo(X + n, H); p.arc(X, H, n, 0, -PI, true); p.lineTo(r, H); p.arc(0, H, r, 0, -PI / 2, true); p.lineTo(0, r); p.arc(0, 0, r, PI / 2, 0, true); p.closePath();
    if (s.here){ g.save(); g.shadowColor = 'rgba(255,200,90,.95)'; g.shadowBlur = 15 * u * g.k; g.fillStyle = '#ffd27a'; g.fill(p); g.fill(p); g.restore(); }
    g.save(); g.translate(0, 2 * u); B.drop(g, p, '#9c7a45', 'rgba(0,2,22,.65)', 7 * u, 0, 4 * u); g.restore();
    g.fillStyle = B.grad(g, 0, 0, 0, H, [0, B.shade(stock, .4)], [.5, stock], [1, B.shade(stock, -.07)]); g.fill(p); B.rub(g, p, 'paper', .34, 'multiply', 1, 1, q() * 99, q() * 99);
    g.save(); g.clip(p); g.fillStyle = B.grad(g, 0, 0, 0, H, [0, B.shade(c, .14)], [.5, c], [1, B.shade(c, -.16)]); g.fillRect(-2, -2, X + 2, H + 4);
    // the engraver's wavy lines, so nobody prints their own
    g.lineWidth = .7 * u; for (let k = 0; k < 9; k++){ g.strokeStyle = `rgba(255,255,255,${k % 2 ? .3 : .16})`; g.beginPath(); for (let y = -3 * u; y <= H + 4 * u; y += 2.4 * u) g.lineTo(X * .5 + Math.sin(y / (8.5 * u) + k * .7) * X * .43, y); g.stroke(); }
    g.lineWidth = .8 * u; g.strokeStyle = 'rgba(166,116,48,.42)'; for (let k = 0; k < 3; k++){ g.beginPath(); for (let x = X + 8 * u; x <= w - 9 * u; x += 2 * u) g.lineTo(x, H - 7.5 * u + Math.sin(x / (3.2 * u) + k * 2.1) * 1.7 * u); g.stroke(); } g.restore();
    g.strokeStyle = 'rgba(160,108,40,.8)'; g.lineWidth = 1 * u; g.stroke(B.round(X + 5.5 * u, 4.5 * u, w - X - 13 * u, H - 9 * u, 3 * u)); B.inside(g, p, 'rgba(255,255,255,.9)', 1.2 * u, 0, 1.2 * u); B.inside(g, p, 'rgba(96,54,10,.5)', 2.6 * u, 0, -1.4 * u);
    g.fillStyle = on; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${8.2 * u}px ${s.font}`; g.globalAlpha = .85; if (!s.cover){ g.fillText('ADMIT', X * .47, H * .17); g.fillText('ONE', X * .47, H * .84); } g.globalAlpha = 1; if (s.cover) for (const [y, k] of [[.5, 11], [.2, 4.5], [.8, 4.5]]) cardStar(g, X * .47, H * y, k * u, on);
    g.save(); g.globalCompositeOperation = 'destination-out'; for (let y = n + 3.4 * u; y < H - n; y += 4.7 * u){ g.beginPath(); g.arc(X, y, 1.2 * u, 0, TAU); g.fill(); } g.restore();
  }
});
}
Pack.here.add('looks/classic.big.js');
