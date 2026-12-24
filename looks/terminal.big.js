/* Terminal, on the big screen only: the last lap, the tune, the vote chart, the builder's cards */
"use strict";
{
/* Terminal: a race in plain text. The wheels are | / - \ */
RACE.terminal = {
  y0: .45, wide: 60, shade: 'rgba(0,6,2,.75)', quiet: true, hitch: [-64, -34], head: [-4, -74], name: { h: 1.36, pad: 1.1, wave: 0, k: 1.32 }, chequer: ['#c9ffd6', '#04140a'],
  CW: 8, CH: 13,
  // lines of text, one character to a cell; the darkness behind them hides the road
  type(g, w, rows, x, y, col, o = {}){ const { CW, CH } = this, k = o.k || 1; g.font = `${700} ${CH * 1.36 * k}px ${w.font}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const put = () => rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== ' ') g.fillText(ch, x + (i + .5) * CW * k, y + (j + .8) * CH * k); })); if (o.glow !== 0){ g.save(); g.shadowColor = rgba(col, .9); g.shadowBlur = (o.glow || 5) * g.k; g.fillStyle = rgba(col); put(); g.restore(); } g.fillStyle = rgba(mixRgb(col, WHITE, o.hot ?? .45)); put(); },
  sky(g, w){
    const { W, H, y0, cols } = w, [b, gr] = cols, q = sceneRand(80), S = ' .:-=+*#%@'; g.fillStyle = Brush.grad(g, 0, 0, 0, y0, [0, mixRgb(b, BLACK, .4)], [.7, mixRgb(b, gr, .03)], [1, mixRgb(b, gr, .2)]); g.fillRect(0, 0, W, H);
    // what the machine is thinking, very quietly
    const fs = Math.max(9, H * .0165); g.font = `400 ${fs}px ${w.body}`; g.textAlign = 'left'; for (let y = fs; y < y0 * .9; y += fs * 1.35){ let t = ''; while (t.length * fs * .6 < W) t += (q() < .5 ? '0x' : '') + Math.floor(q() * 65536).toString(16).padStart(4, '0').toUpperCase() + (q() < .3 ? '    ' : ' '); const f = Brush.grad(g, 0, 0, W, 0, [0, rgba(gr, .17)], [.2, rgba(gr, .05)], [.5, rgba(gr, .02)], [.8, rgba(gr, .05)], [1, rgba(gr, .15)]); g.fillStyle = f; g.fillText(t, 4, y); }
    // the moon, shaded with the ten characters there are for it
    const cs = Math.max(5, H * .0098), R = Math.min(W * .075, y0 * .25), cx = W * .9, cy = y0 * .56; stamp(g, gr, cx, cy, R * 2.1, .3); g.globalAlpha = 1; g.fillStyle = rgba(mixRgb(b, gr, .06)); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill(); g.font = `700 ${cs * 1.75}px ${w.body}`; g.textAlign = 'center'; for (let y = -R; y <= R; y += cs * 1.35) for (let x = -R; x <= R; x += cs){ const d = Math.hypot(x, y) / R; if (d > .98) continue; const z = Math.sqrt(1 - d * d); let v = clamp01((-x / R * .62 - y / R * .45 + z * .62) * .86 + .1); for (const [a, e, r] of [[-.3, -.2, .22], [.2, .3, .2], [.1, -.5, .14], [-.45, .35, .14]]) if (Math.hypot(x / R - a, y / R - e) < r) v *= .5; g.fillStyle = rgba(mixRgb(mixRgb(b, gr, .5), mixRgb(gr, WHITE, .6), v)); g.fillText(S[Math.min(9, Math.floor(v * 10))], cx + x, cy + y + cs * .5); }
  },
  hills(w){
    const [b, gr, am, bl] = w.cols, T = this; return [
      { len: 2300, h: 120, v: .045, draw(g, L, H){      // mountains, by triangulation
        const n = 92, m = 7, P = Race.wavy(4, [[3, .4], [7, .3], [17, .18], [41, .12]]), Y = (i, j) => { const u = i / n, h = Math.max(.06, .5 + P(u)) ** 1.5 * (1 - j / m) ** 1.25; return H - 3 - h * 104 * (1 + .16 * Math.sin(i * 7.3 + j * 5.1)); }, X = (i, j) => (i + (j % 2) * .5) / n * L; for (let j = 0; j < m; j++) for (let i = -1; i <= n; i++) for (const t of j % 2 ? [[[i, j], [i + 1, j], [i + 1, j + 1]], [[i, j], [i + 1, j + 1], [i, j + 1]]] : [[[i, j], [i + 1, j], [i, j + 1]], [[i + 1, j], [i + 1, j + 1], [i, j + 1]]]){ const p = t.map(([a, c]) => [X(a, c), c >= m ? H + 2 : Y(((a % n) + n) % n, c)]); g.beginPath(); p.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = rgba(mixRgb(b, gr, .03 + .05 * (p[1][1] > p[0][1] ? 1 : 0))); g.fill(); g.strokeStyle = rgba(mixRgb(b, gr, .3 + .34 * (1 - j / m))); g.lineWidth = .9; g.stroke(); }
      } },
      { len: 1820, h: 122, v: .24, y: w => w.y0 + 4, draw(g, L, H, w){      // a town with a good view of the race
        const q = sceneRand(28); let x = 0; while (x < L - 40){ const c = 5 + Math.floor(q() * 7), r = 2 + Math.floor(q() ** 1.5 * 6), W = (c + 2) * 8, k = q(), rows = []; if (k < .3) rows.push(' '.repeat(Math.floor(c / 2) + 1) + '|'); if (k < .5) rows.push(' ' + '.' + '-'.repeat(c - 2) + '.'); rows.push('+' + '-'.repeat(c) + '+'); for (let i = 0; i < r; i++) rows.push('|' + Array.from({ length: c }, (_, j) => j % 2 ? ' ' : q() < .4 ? '#' : q() < .5 ? ':' : ' ').join('') + '|'); const y = H - rows.length * 11 - 2; if (x + W > L) break; g.fillStyle = rgba(mixRgb(b, gr, .05)); g.fillRect(x + 3, H - (r + .5) * 11 - 2, W - 6, (r + 1) * 11); const col = mixRgb(b, q() < .16 ? am : gr, .52); g.save(); T.type(g, w, rows, x, y, col, { k: .85, glow: 0, hot: 0 }); g.restore(); x += W * .85 + (q() < .4 ? 16 : 3); }
      } }
    ];
  },
  ground(g, L, D, w){
    const [b, gr, am, bl] = w.cols, U = w.U / 100, q = sceneRand(5); g.fillStyle = Brush.grad(g, 0, 0, 0, D, [0, mixRgb(b, gr, .13)], [1, mixRgb(b, gr, .05)]); g.fillRect(0, 0, L, D);
    // the grid the world is drawn on
    const n = Math.round(L / (90 * U)); g.fillStyle = rgba(gr, .22); for (let i = 0; i < n; i++) g.fillRect(i / n * L, 0, 1.5 * U, D); for (let j = 0, y = 0; j < 14; j++){ g.fillStyle = rgba(gr, .14 + j * .008); g.fillRect(0, y, L, 1.3 * U); y += D * (.036 + j * .0068); }
    const line = (t, v, s, col, a) => { g.font = `700 ${s * U}px ${w.font}`; g.textAlign = 'center'; g.fillStyle = rgba(col, a); const m = Math.round(L / (s * .5 * U)); for (let i = 0; i < m; i++){ const ch = t[i % t.length]; if (ch !== ' ') g.fillText(ch, (i + .5) / m * L, D * v); } };
    // kerbs of #, lanes of -, and arrows of >
    g.fillStyle = rgba(mixRgb(b, am, .16)); g.fillRect(0, D * .09, L, D * .055); line('##==', .132, 27, am, .95); g.fillStyle = rgba(mixRgb(b, am, .16)); g.fillRect(0, D * .955, L, D * .045); line('##==', .992, 40, am, .95); for (const [v, c] of [[.37, gr], [.565, bl], [.76, gr]]) line('------    ', v, 27, c, .75); const m = Math.round(L / (560 * U)); for (let i = 0; i < m; i++) for (const [v, o] of [[.28, 0], [.665, .5]]){ g.font = `700 ${44 * U}px ${w.font}`; g.fillStyle = rgba(gr, .5); g.textAlign = 'left'; const x = (i + o) / m * L; Race.round(g, L, x, 130 * U, g => g.fillText('>>>', 0, D * v)); }
    // comments, for those who read them
    ['// mind the gap', '/* here be dragons */', '// TODO: brakes', '# go left. no, left', '// works on my machine'].forEach((t, i, A) => { g.font = `500 ${17 * U}px ${w.body}`; g.textAlign = 'left'; g.fillStyle = rgba(gr, .42); const x = (i + .3) / A.length * L; Race.round(g, L, x, 330 * U, g => g.fillText(t, 0, D * [.47, .85, .26, .665, .92][i])); });
  },
  light(g, w){ const { W, H, y0, cols } = w, [b, gr] = cols; g.fillStyle = Brush.grad(g, 0, y0, 0, H, [0, rgba(gr, .16)], [.12, rgba(gr, .02)], [.5, rgba(b, 0)], [1, rgba(mixRgb(b, BLACK, .4), .5)]); g.fillRect(0, y0, W, H - y0); },
  far: [
    { key: 'fan', hop: 11, beat: 6.2, gap: 74, odds: .62, jit: .8, n: 6, salt: 5, y: w => w.y0 + 15, W: 60, H: 74, foot: 6, draw(g, n, w){ const A = [w.cols[1], w.cols[2], w.cols[3]][n % 3], F = [['\\o/', ' | ', '/ \\'], [' o/', '/| ', '/ \\'], ['\\o ', ' |\\', '/ \\'], ['\\O/', ' # ', '/ \\'], [' o ', '/|\\', '/ \\'], ['*o*', '\\|/', '/ \\']][n]; g.fillStyle = 'rgba(0,8,3,.7)'; g.beginPath(); g.ellipse(0, 1, 16, 3, 0, 0, TAU); g.fill(); RACE.terminal.type(g, w, F, -19.2, -58, A, { k: 1.6, glow: 6 }); } },
    { key: 'pole', gap: 620, y: w => w.y0 + 13, W: 110, H: 146, foot: 6, draw(g, n, w){ const T = RACE.terminal; T.type(g, w, ['--+-+--', '  |X|  ', '  |X|  ', '  |X|  ', '  |X|  ', ' /|X|\\ ', '/_|X|_\\'], -36.4, -118, w.cols[1], { k: 1.3, glow: 5 }); stamp(g, w.cols[2], 0, -122, 20, .9); g.globalAlpha = 1; T.type(g, w, ['*'], -5.6, -134, w.cols[2], { k: 1.4 }); } }
  ],
  near: [{ key: 'crt', gap: 900, jit: .8, n: 2, y: w => w.H * 1.13, s: 1.2, W: 150, H: 120, draw(g, n, w){ const [b, gr, am] = w.cols, c = n ? am : gr; g.fillStyle = '#0b1a10'; g.beginPath(); g.roundRect(-62, -98, 124, 88, 10); g.fill(); g.strokeStyle = rgba(mixRgb(b, c, .55)); g.lineWidth = 2.4; g.stroke(); g.fillStyle = Brush.ball(g, 0, -56, 80, [0, mixRgb(b, c, .24)], [1, b]); g.beginPath(); g.roundRect(-52, -89, 104, 66, 14); g.fill(); g.stroke(); RACE.terminal.type(g, w, n ? ['> run', '> run!', '> _'] : ['C:\\>', 'go go', 'go _'], -42, -82, c, { k: 1.5 }); g.fillStyle = '#0b1a10'; g.fillRect(-26, -12, 52, 14); } }],
  CART: ['       ____     ', '  ____/    \\___ ', ' |=    ##    =|>', " '-(o)---(o)--' "],
  // the avatar, as well as sixty-four dots can say it
  look(g, cv){ const n = 30, [s, q] = layer(null, n, n, 1); q.imageSmoothingQuality = 'high'; q.drawImage(cv, 0, 0, n, n); const im = q.getImageData(0, 0, n, n), D = im.data, gr = (Race.w || Living.w || { cols: [] }).cols?.[1] || [57, 255, 106]; for (let i = 0; i < D.length; i += 4){ D[i + 3] = D[i + 3] > 110 ? 255 : 0; const l = (D[i] * .3 + D[i + 1] * .59 + D[i + 2] * .11) / 255, t = mixRgb([4, 26, 10], mixRgb(gr, WHITE, .55), l ** .8); for (let j = 0; j < 3; j++) D[i + j] = lerp(D[i + j], t[j], .36); } q.putImageData(im, 0, 0); g.clearRect(0, 0, 96, 96); g.imageSmoothingEnabled = false; g.drawImage(s, 0, 0, 96, 96); g.fillStyle = 'rgba(0,14,4,.3)'; for (let y = 0; y < 96; y += 3.2) g.fillRect(0, y, 96, 1.1); g.globalCompositeOperation = 'destination-in'; g.drawImage(s, 0, 0, 96, 96); g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = true; },
  ride(c, r, w){
    const col = mixRgb(r.col, WHITE, .12), T = this, f = ((Math.floor(r.roll / 16) % 4) + 4) % 4; r.face(-4, -62 + Math.sin(r.t * 9 + r.p) * r.go, 42);
    Race.part(c, 'cart' + r.i, 74, 66, 150, 72, g => { g.fillStyle = 'rgba(2,14,6,.96)'; g.fill(Brush.poly([[-52, -17], [-52, -35], [-24, -35], [-16, -47], [20, -47], [26, -35], [50, -35], [56, -17], [44, -8], [-46, -8]])); T.type(g, w, T.CART.map(x => x.replace(/o/g, ' ')), -64, -54, col, { glow: 6 }); });
    Race.part(c, 'rad' + r.i + f, 74, 24, 150, 30, g => { for (const x of [-64 + 8 * 4, -64 + 8 * 10]){ g.fillStyle = '#021006'; g.beginPath(); g.arc(x + 4, -9, 12, 0, TAU); g.fill(); g.strokeStyle = rgba(mixRgb(col, WHITE, .4)); g.lineWidth = 2.2; g.stroke(); T.type(g, w, ['|/-\\'[f]], x - 1.2, -17.6, col, { k: 1.3 }); } });
  },
  flag(g, r, w, W, H){ const col = mixRgb(r.col, WHITE, .1); g.save(); g.shadowColor = rgba(col); g.shadowBlur = 7 * g.k; g.fillStyle = rgba(col); g.fillRect(0, 2, W, H - 4); g.restore(); g.fillStyle = 'rgba(0,0,0,.1)'; for (let y = 2; y < H - 2; y += 3) g.fillRect(0, y, W, 1); return { bg: rgbToHex(...col.map(Math.round)), fg: luminance(rgbToHex(...col.map(Math.round))) > .2 ? '#031008' : '#ffffff' }; },
  rope(c, r, w, N){ c.fillStyle = rgba(mixRgb(r.col, WHITE, .3)); c.font = `700 ${w.fs}px ${w.font}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('--', -5, 0); },
  trail(w, r, dt){ if (Math.random() < dt * 26 * r.go) Race.bit(r, { x: r.sx - (54 + Math.random() * 14) * r.s, up: (6 + Math.random() * 28) * r.s, vx: -30 - Math.random() * 130, vy: -10 - Math.random() * 60, g: 90, r: (13 + Math.random() * 5) * r.s, deep: 1, max: .4 + Math.random() * .7, col: mixRgb(r.col, WHITE, .2), ch: '*+.~=:01'[Math.floor(Math.random() * 8)] }); },
  bit(c, b, w){ const v = b.life / b.max; c.globalAlpha = 1 - v * v; c.fillStyle = rgba(b.col); c.font = `700 ${b.r}px ${w.font}`; c.textAlign = 'center'; c.fillText(v > .6 && b.ch !== '!' ? '.' : b.ch || '*', b.x, b.z - b.up); },
  // the tube: lines, and a band that rolls down it
  veil(c, w){ if (!w.lines){ const [cv, g] = layer(null, 8, 3, 1); g.fillStyle = 'rgba(0,10,3,.2)'; g.fillRect(0, 0, 8, 1.1); w.lines = c.createPattern(cv, 'repeat'); } c.fillStyle = w.lines; c.fillRect(-20, -20, w.W + 40, w.H + 40); if (w.calm) return; const y = (w.t * .13 % 1.3 - .15) * w.H; c.fillStyle = Brush.grad(c, 0, y - w.H * .1, 0, y + w.H * .03, [0, rgba(w.cols[1], 0)], [.9, rgba(w.cols[1], .055)], [1, rgba(w.cols[1], 0)]); c.fillRect(0, y - w.H * .1, w.W, w.H * .13); },
  won(w){ for (let i = 0; i < 120; i++){ const a = Math.random() * TAU, v = 120 + Math.random() * 520; Race.bit(null, { x: Race.sx(w.gateX, w.mid), z: w.mid, up: w.U * 1.1, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, g: 300, r: (16 + Math.random() * 12) * w.k, deep: 1, max: .9 + Math.random() * 1.1, col: mixRgb([w.cols[1], w.cols[2], w.cols[3]][i % 3], WHITE, .25), ch: '*!10+#YAY'[i % 9], r0: null }); } },
  post(g, w){
    const [b, gr, am] = w.cols, F = PIXELS.BIG, word = 'FINISH', s = 5.6, W = (word.length * 6 - 1) * s; for (const x of [-122, 122]) this.type(g, w, Array.from({ length: 11 }, (_, i) => i % 2 ? '|\\|' : '|/|'), x - 15.6, -142, am, { k: 1, glow: 5 }); g.fillStyle = 'rgba(1,12,4,.96)'; g.fillRect(-114, -146, 228, 66); const edge = '+' + '='.repeat(26) + '+'; this.type(g, w, [edge], -112, -152, gr, { glow: 5 }); this.type(g, w, [edge], -112, -87, gr, { glow: 5 }); for (let i = 1; i < 5; i++) for (const x of [-112, 104]) this.type(g, w, ['|'], x, -152 + i * 13, gr, { glow: 4 });
    g.save(); g.shadowColor = rgba(gr); g.shadowBlur = 6 * g.k; g.fillStyle = rgba(mixRgb(gr, WHITE, .5)); [...word].forEach((ch, i) => { for (let r = 0; r < 7; r++){ const v = parseInt(F[ch].substr(r * 2, 2), 16); for (let k = 0; k < 5; k++) if (v >> (4 - k) & 1) g.fillRect(-W / 2 + (i * 6 + k) * s, -113 - 3.5 * s + r * s, s * .86, s * .86); } }); g.restore();
  },
  post0(g, w){ this.type(g, w, [' _ ', '|#|', '|#|', '|#|', '|#|', '|#|', '|#|', '|#|'], -15.6, -106, w.cols[2], { k: 1.3, glow: 6 }); },
  // the line goes dead
  lost(c, r, w, u){
    const cut = Math.min(1, u * 4), col = mixRgb(r.col, WHITE, .2), a = clamp01((1.85 - u) * 2.4), q = sceneRand(r.seed); c.font = `700 ${this.CH * 1.36}px ${w.font}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; this.CART.forEach((row, j) => [...row].forEach((ch, i) => { const vx = (q() - .5) * 260 + (i - 8) * 14, vy = -60 - q() * 210, k = q(); if (ch === ' ') return; let x = -60 + i * 8 + vx * u, y = -44 + j * 13 + vy * u + 330 * u * u; if (y > 0) y = 0; c.globalAlpha = a; c.fillStyle = rgba(k < .2 ? w.cols[2] : col); c.fillText(u > .12 && k < .6 ? '01#%&?/\\'[Math.floor(k * 99 + u * 12) % 8] : ch, x, y); }));
    // the picture tears before it goes
    const cv = Living.emo(r.emoji, this.look, 'race-terminal'), d = 52, n = 9, go = clamp01((1.1 - u) * 2.2); c.globalAlpha = go; if (go > 0) for (let i = 0; i < n; i++){ const o = Math.sin(i * 12.9 + Math.floor(u * 9) * 4.1) * 26 * cut * (i % 2 ? 1 : .4); c.drawImage(cv, 0, i * 96 / n, 96, 96 / n, -4 - d / 2 + o, -62 - d / 2 + i * d / n, d, d / n + .4); }
    if (u > .3){ c.globalAlpha = a; const k = Math.max(1, 12 / (this.CH * 1.36 * r.s)), t = 'CONNECTION LOST', W = t.length * 8 * k + 12; c.fillStyle = rgba(w.cols[2]); c.fillRect(-W / 2, -92 - 9 * k, W, 18 * k); c.fillStyle = '#140c00'; c.font = `700 ${this.CH * 1.36 * k}px ${w.font}`; [...t].forEach((ch, i) => c.fillText(ch, (i - (t.length - 1) / 2) * 8 * k, -92 + 5.6 * k)); }
  },
  crash(){},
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
