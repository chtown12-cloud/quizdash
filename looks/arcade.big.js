/* Arcade, on the big screen only: the last lap, the tune, the vote chart, the builder's cards */
"use strict";
{
/* Arcade: motocross in sixteen bits, past the cabinets, for one more coin */
RACE.arcade = {
  pixel: true, room: .8, y0: .45, wide: 58, shade: 'rgba(4,2,18,.6)', hitch: [-62, -46], head: [2, -80], name: { h: 1.75, pad: 1.7, wave: 0, snap: 8 }, chequer: ['#f4f4ff', '#14102e'],
  edge: key => /^[BH]\d/.test(key) ? [12, 8, 30] : null,
  // words in blocks, s pixels each
  text(g, t, x, y, s, col){ g.fillStyle = col; for (const ch of t){ const f = PIXELS.BIG[ch]; if (f) for (let r = 0; r < 7; r++){ const b = parseInt(f.substr(r * 2, 2), 16); for (let i = 0; i < 5; i++) if (b >> (4 - i) & 1) g.fillRect(x + i * s, y + r * s, s, s); } x += 6 * s; } },
  // two colours make a third: v from 0 to 1, in a 4 × 4 weave
  weave(x, y){ return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + .5) / 16; },
  sky(g, w){
    Race.grid(g, w.W, w.H, (W, H, k) => {
      const Y = Math.round(w.y0 * k), [b, , p] = w.cols, S = [mixRgb(b, BLACK, .3), b, mixRgb(b, [70, 34, 150], .4), mixRgb(b, [96, 36, 160], .62), mixRgb(mixRgb(b, [150, 40, 150], .7), p, .2), mixRgb([190, 50, 150], p, .5), mixRgb(p, [255, 190, 120], .42)], im = g.createImageData(W, Y + 2), D = im.data; for (let y = 0; y < Y + 2; y++) for (let x = 0; x < W; x++){ const v = (y / Y) ** 1.5 * (S.length - 1), i = Math.min(S.length - 2, Math.floor(v)), c = S[i + (v - i > this.weave(x, y) ? 1 : 0)], o = (y * W + x) * 4; D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = 255; }
      const px = (x, y, c) => { if (x < 0 || y < 0 || x >= W || y >= Y) return; const o = (y * W + x) * 4; [D[o], D[o + 1], D[o + 2]] = c; }, q = sceneRand(16); for (let i = 0; i < W * Y / 330; i++){ const x = Math.floor(q() * W), y = Math.floor(q() ** 1.4 * Y * .8), c = [[255, 255, 255], [150, 140, 230], [120, 226, 255]][Math.floor(q() * 3)]; px(x, y, c); if (q() < .08) for (const [a, e] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a, y + e, [150, 140, 230]); }
      // the moon, in five shades
      const R = Math.round(Math.min(W * .06, Y * .18)), cx = Math.round(W * .915), cy = Math.round(Y * .54), M = [[96, 70, 150], [150, 116, 186], [206, 176, 214], [250, 232, 226], [255, 255, 244]], holes = [[-.3, -.2, .24], [.24, .32, .2], [.36, -.36, .13], [-.42, .4, .15], [.02, .02, .11], [-.05, -.62, .12]]; for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) if (x * x + y * y <= R * R){ let v = 2.9 - (x * .62 + y * .5) / R * 2; for (const [a, e, r] of holes){ const d = Math.hypot(x / R - a, (y / R - e) * 1.05); if (d < r) v -= 1.1; else if (d < r + .07) v += .5; } v = Math.max(0, Math.min(3.99, v)); const i = Math.floor(v); px(cx + x, cy + y, M[i + (v - i > this.weave(x + 64, y + 64) ? 1 : 0)]); }
      g.putImageData(im, 0, 0); g.fillStyle = rgba(S[6]); g.fillRect(0, Y, W, H);
    });
  },
  // now and then something crosses the sky
  back(c, w){ const T = w.calm ? 4 : w.t % 19; if (T > 9) return; const x = Math.round((T / 9 * 1.2 - .1) * w.W / w.px) * w.px, y = Math.round((w.H * .27 + Math.sin(T * 3) * 9) / w.px) * w.px, s = w.px; const R = (a, b, W, H, col) => { c.fillStyle = col; c.fillRect(x + a * s, y + b * s, W * s, H * s); }; R(-3, -5, 6, 2, '#8ff2ff'); R(-4, -3, 8, 2, '#29e3ff'); R(-8, -1, 16, 2, '#c8c8e6'); R(-10, 1, 20, 2, '#8a86b8'); R(-6, 3, 12, 1, '#4a4478'); for (let i = 0; i < 4; i++) R(-8 + i * 5, 1, 2, 1, (Math.floor(T * 6) + i) % 4 ? '#ff3d7f' : '#ffe14d'); },
  hills(w){
    const [b, y, p, c] = w.cols, T = this, col = v => rgba(v), town = (seed, n, lo, hi, body, side, win, signs) => (g, L, H) => { const o = g.getTransform().e; if (Math.abs(o) > 1) return; Race.grid(g, L, H, (W, HH, k) => { const q = sceneRand(seed); let x = 0; while (x < W){ const bw = Math.min(W - x, Math.round((q() * 26 + 30) * k)), h = Math.round((lo + q() ** 1.6 * (hi - lo)) * k), t = HH - h, st = q(); g.fillStyle = col(body); g.fillRect(x, t, bw, h); g.fillStyle = col(side); g.fillRect(x + bw - Math.max(1, Math.round(4 * k)), t, Math.max(1, Math.round(4 * k)), h); if (st < .3){ g.fillStyle = col(body); g.fillRect(x + Math.round(bw * .25), t - Math.round(7 * k), Math.round(bw * .5), Math.round(7 * k)); g.fillRect(x + (bw >> 1), t - Math.round(18 * k), 1, Math.round(12 * k)); g.fillStyle = col(p); g.fillRect(x + (bw >> 1), t - Math.round(18 * k) - 1, 1, 1); } for (let Y = t + 3; Y < HH - 3; Y += 4) for (let X = x + 2; X < x + bw - 3; X += 3) if (q() < win){ g.fillStyle = col(q() < .7 ? mixRgb(y, body, .1) : mixRgb(c, body, .1)); g.fillRect(X, Y, 1, 2); } if (signs && bw > 27 && h > 26 && signs.length){ const s = signs.shift(), sw = s.length * 6 + 5, X = x + ((bw - sw) >> 1), Y = t + 5; if (sw < bw + 6){ const cc = [p, c, y][signs.length % 3]; g.fillStyle = '#07051a'; g.fillRect(X, Y, sw, 13); g.fillStyle = col(cc); g.fillRect(X, Y, sw, 1); g.fillRect(X, Y + 12, sw, 1); g.fillRect(X, Y, 1, 13); g.fillRect(X + sw - 1, Y, 1, 13); T.text(g, s, X + 3, Y + 3, 1, col(mixRgb(cc, WHITE, .4))); } } x += bw; } }); };
    return [ { len: 2300, h: 126, v: .045, draw: town(3, 40, 30, 104, mixRgb(b, [90, 44, 160], .62), mixRgb(b, [140, 60, 180], .66), .16) }, { len: 1900, h: 104, v: .22, y: w => w.y0 + 2, draw: town(9, 30, 26, 88, mixRgb(b, [40, 24, 92], .7), mixRgb(b, [74, 40, 140], .7), .2, ['COIN', 'PUNK', 'ZOOM', 'CAFE', '1UP', 'MOTOR']) } ];
  },
  ground(g, L, D, w){
    Race.grid(g, L, D, (W, H, k) => {
      const q = sceneRand(12), U = w.U / 100, u = v => Math.max(1, Math.round(v * U * k)), [b, y, p, c] = w.cols, road = [mixRgb(b, [66, 56, 116], .62), mixRgb(b, [76, 66, 130], .66), mixRgb(b, [56, 46, 100], .62)], R = (x, Y, a, h, col) => { g.fillStyle = col; g.fillRect(x, Y, a, h); if (x + a > W) g.fillRect(x - W, Y, a, h); };
      g.fillStyle = rgba(road[0]); g.fillRect(0, 0, W, H); for (let i = 0; i < W * H / 26; i++) R(Math.floor(q() * W), Math.floor(q() * H), 1 + (q() < .4 ? 1 : 0), 1, rgba(road[1 + (q() < .5 ? 1 : 0)]));
      // pavement in two tones, then kerbs
      const kb = Math.round(H * .125), n = Math.round(W / u(60)), pv = [mixRgb(b, [90, 66, 170], .6), mixRgb(b, [70, 48, 140], .6)]; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) R(Math.round(i / n * W), Math.round(j * kb / 2), Math.ceil(W / n), Math.ceil(kb / 2), rgba(pv[(i + j) % 2])); const kerb = (Y, h) => { const m = Math.round(W / u(74)) * 2; for (let i = 0; i < m; i++){ const x = Math.round(i / m * W), a = Math.round((i + 1) / m * W) - x; R(x, Y, a, h, i % 2 ? '#f4f4ff' : rgba(p)); R(x, Y + h - 1, a, 1, i % 2 ? '#b0aedc' : rgba(mixRgb(p, BLACK, .4))); } R(0, Y + h, W, 1, 'rgba(6,3,24,.6)'); }; kerb(kb, Math.max(2, u(9))); kerb(Math.round(H * .965), Math.max(3, u(16)));
      for (const [v, col] of [[.36, y], [.55, c], [.75, y]]){ const m = Math.round(W / u(150)), Y = Math.round(H * v), h = Math.max(1, u(5)); for (let i = 0; i < m; i++){ const x = Math.round(i / m * W), a = Math.round(W / m * .46); R(x, Y, a, h, rgba(mixRgb(col, road[0], .12))); R(x, Y + h, a, 1, 'rgba(6,3,24,.5)'); } }
      // cracks, oil, and arrows that mean: faster
      for (let i = 0; i < 5; i++){ const x0 = Math.round((i + q() * .5) / 5 * W), Y0 = Math.round(H * [.24, .62, .42, .84, .3][i]), s = u(8); for (let a = 0; a < 3; a++) for (let j = -3; j <= 3; j++) R(((x0 + a * s * 3 + (3 - Math.abs(j)) * s) % W + W) % W, Y0 + j * Math.max(1, s >> 1), s * 2, Math.max(1, s >> 1), rgba(mixRgb(a === 2 ? y : p, road[0], .3 + (2 - a) * .16))); }
      for (let i = 0; i < 9; i++){ const x = Math.floor(q() * W), Y = Math.round(H * (.2 + q() * .7)), a = u(18 + q() * 26); for (let j = 0; j < 4; j++) R(((x + j * 2 - 3) % W + W) % W, Y + j, Math.max(2, a - Math.abs(j * 2 - 3) * 3), 1, rgba(mixRgb(b, BLACK, .4))); }
    });
  },
  light(g, w){ Race.grid(g, w.W, w.H, (W, H, k) => { const Y = Math.round(w.y0 * k), h = H - Y, b = mixRgb(w.cols[0], BLACK, .4); for (let y = 0; y < h; y++) for (let x = 0; x < W; x++){ const far = Math.max(0, 1 - y / (h * .1)) * .6, side = clamp01((Math.abs(x / W - .5) - .34) * 3) * .6, low = clamp01((y / h - .74) * 2.4) * .5; if (far > this.weave(x, y)){ g.fillStyle = rgba(mixRgb(w.cols[0], w.cols[2], .55), .5); g.fillRect(x, Y + y, 1, 1); } else if (Math.max(side, low) > this.weave(x + 1, y + 2)){ g.fillStyle = rgba(b, .55); g.fillRect(x, Y + y, 1, 1); } } }); },
  far: [
    { key: 'cab', gap: 236, odds: .8, jit: .5, n: 5, y: w => w.y0 + 15, W: 80, H: 122, foot: 6, draw(g, n, w){
      const [b, y, p, c] = w.cols, A = [p, c, y, [130, 100, 255], [90, 220, 120]][n], B = [y, p, c, p, y][n], dk = mixRgb(A, [10, 4, 40], .5), R = (x, Y, W, H, col) => { g.fillStyle = typeof col === 'string' ? col : rgba(col); g.fillRect(x, Y, W, H); }; R(-34, -3, 70, 6, 'rgba(4,2,18,1)'); R(-28, -108, 56, 108, dk); R(-28, -108, 8, 108, A); R(20, -108, 8, 108, mixRgb(dk, BLACK, .3)); R(-24, -112, 48, 5, A); R(-22, -106, 44, 16, B); R(-18, -101, 36, 6, mixRgb(B, WHITE, .62)); R(-20, -86, 40, 34, '#050312'); R(-17, -83, 34, 28, mixRgb(c, BLACK, .72));
      if (n % 2){ for (let i = 0; i < 4; i++) R(-14 + i * 8, -80 + i % 2 * 5, 5, 4, [p, y, c, [120, 255, 140]][i]); R(-4, -61, 8, 3, '#fff'); R(-1, -70, 2, 5, y); } else { R(-13, -60, 26, 3, [120, 255, 140]); R(-13, -72, 11, 3, p); R(3, -77, 11, 3, p); R(-10, -67, 5, 7, y); R(6, -84, 4, 4, '#fff'); } R(-26, -50, 52, 8, mixRgb(A, WHITE, .3)); R(-16, -56, 3, 7, '#e8e8ff'); R(-18, -60, 7, 5, p); for (let i = 0; i < 3; i++) R(0 + i * 7, -48, 4, 3, [y, c, p][i]); R(-10, -34, 20, 26, mixRgb(dk, BLACK, .45)); R(-6, -28, 4, 7, y); R(3, -28, 4, 7, y);
    } },
    { key: 'kid', hop: 13, beat: 6.3, gap: 104, odds: .5, jit: .8, n: 6, salt: 12, y: w => w.y0 + 18, W: 60, H: 92, foot: 4, draw(g, n, w){
      const A = w.team[n % 5], skin = [[255, 206, 160], [156, 98, 66], [226, 166, 118], [255, 220, 186], [106, 66, 48], [226, 166, 118]][n], hair = [[90, 50, 30], [30, 20, 40], [255, 90, 150], [255, 214, 90], [40, 26, 40], [90, 200, 255]][n], R = (x, Y, W, H, col) => { g.fillStyle = typeof col === 'string' ? col : rgba(col); g.fillRect(x, Y, W, H); }, dk = c => mixRgb(c, [10, 4, 40], .38); R(-18, -2, 36, 5, '#04020f'); R(-11, -22, 9, 20, '#3a3a86'); R(3, -22, 9, 20, '#2b2b6a'); R(-13, -4, 11, 5, '#f4f4ff'); R(3, -4, 11, 5, '#d0d0ec'); R(-13, -46, 26, 25, A); R(6, -46, 7, 25, dk(A)); R(-7, -38, 10, 7, mixRgb(A, WHITE, .55)); const up = n % 3; R(-20, up ? -66 : -46, 7, up ? 24 : 18, dk(A)); R(-20, up ? -73 : -28, 7, 7, skin); R(13, -66, 7, 24, A); R(13, -73, 7, 7, skin); R(-11, -68, 22, 22, skin); R(6, -68, 5, 22, dk(skin)); R(-13, -74, 26, 9, hair); R(-13, -68, 5, 12, hair); R(-5, -61, 4, 5, '#1a1030'); R(4, -61, 4, 5, '#1a1030'); R(-3, -53, 8, 4, '#a03050');
    } }
  ],
  near: [{ key: 'joy', gap: 880, jit: .8, n: 2, y: w => w.H * 1.07, s: 1.2, W: 130, H: 120, draw(g, n, w){ const [, y, p, c] = w.cols, A = n ? c : p, R = (x, Y, W, H, col) => { g.fillStyle = typeof col === 'string' ? col : rgba(col); g.fillRect(x, Y, W, H); }; R(-48, -24, 96, 24, '#1c1440'); R(-42, -32, 84, 10, '#352a6e'); R(-48, -24, 96, 5, '#4a3c92'); R(-6, -74, 12, 44, '#c8c8e6'); R(2, -74, 4, 44, '#8a86b8'); for (const [y0, h, x] of [[-104, 6, 12], [-98, 6, 18], [-92, 14, 22], [-78, 6, 18], [-72, 5, 12]]) R(-x, y0, x * 2, h, A); R(4, -98, 14, 24, mixRgb(A, [20, 0, 50], .3)); R(-13, -97, 8, 8, '#ffffff'); R(22, -38, 16, 7, y); } }],
  ANG: [0, -.1, -.24],
  frame(r, w){ return r === w.hero && !w.crossed ? 2 : r.out ? 0 : r.lean > .42 ? 2 : r.lean > .14 || r.hop > .25 ? 1 : 0; },
  bike(g, r, f, step){
    const col = r.col, dk = mixRgb(col, [20, 4, 60], .5), lt = mixRgb(col, WHITE, .5), P = (c, ...p) => { g.fillStyle = typeof c === 'string' ? c : rgba(c); g.beginPath(); p.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill(); }, L = (c, lw, ...p) => { g.lineCap = 'butt'; g.lineJoin = 'miter'; g.strokeStyle = typeof c === 'string' ? c : rgba(c); g.lineWidth = lw; g.beginPath(); p.forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); };
    g.translate(-36, 0); g.rotate(this.ANG[f]); g.translate(36, 0);
    const wheel = x => { g.fillStyle = '#1b1638'; g.beginPath(); g.arc(x, -17, 17, 0, TAU); g.fill(); g.fillStyle = '#4d4680'; g.beginPath(); g.arc(x, -17, 11.5, 0, TAU); g.fill(); g.fillStyle = '#15112c'; g.beginPath(); g.arc(x, -17, 9, 0, TAU); g.fill(); for (let i = 0; i < 4; i++){ const a = (i + step / 3) / 4 * TAU; L('#d8d6f4', 3, [x, -17], [x + Math.cos(a) * 11, -17 + Math.sin(a) * 11]); } g.fillStyle = '#ffffff'; g.fillRect(x - 3, -20, 6, 6); }; wheel(-36); wheel(40);
    L('#c8c8e6', 5, [40, -17], [25, -52]); L('#8a86b8', 6, [-36, -17], [-8, -24]); P('#3a3468', [-14, -36], [14, -36], [18, -18], [-10, -16]); P('#8a86b8', [-6, -33], [8, -33], [9, -28], [-6, -28]); L('#ffb03d', 6, [2, -20], [-24, -24], [-50, -34]); P('#fff0b0', [-54, -38], [-46, -38], [-44, -30], [-52, -30]);
    P(col, [-52, -50], [-8, -46], [6, -52], [24, -52], [30, -42], [8, -34], [-14, -36], [-50, -45]); P(lt, [-50, -50], [-8, -46], [6, -52], [22, -52], [23, -49], [6, -48], [-8, -43]); P(dk, [8, -34], [30, -42], [27, -39], [6, -31], [-14, -33], [-14, -36]); P('#1b1638', [-40, -53], [-4, -51], [4, -55], [-2, -58], [-38, -57]); P(col, [22, -34], [44, -40], [60, -34], [44, -35], [28, -31]); P('#ffffff', [28, -52], [36, -50], [35, -42], [30, -42]); L('#c8c8e6', 4, [24, -52], [19, -63], [12, -64]);
    // the rider, less a head
    P('#2a2560', [-14, -58], [2, -60], [16, -44], [10, -26], [2, -28], [6, -41], [-8, -47]); P('#ffffff', [0, -30], [11, -28], [18, -20], [2, -19]); P(dk, [-16, -78], [-2, -78], [4, -56], [-14, -54]); P(col, [-10, -79], [4, -78], [8, -58], [-4, -55]); P(lt, [-9, -79], [3, -78], [4, -74], [-8, -75]); L(col, 8, [-1, -73], [8, -62], [18, -62]); P('#ffffff', [14, -67], [22, -66], [22, -58], [14, -58]);
  },
  ride(c, r, w){
    const big = Race.at(r.y) * (r.big || 1), f = this.frame(r, w), step = Math.floor(r.roll / 9) % 3, a = this.ANG[f], ca = Math.cos(a), sa = Math.sin(a), hx = -36 + 38 * ca + 82 * sa, hy = 38 * sa - 82 * ca; Race.snap(c);
    if (r.go > .2 && !w.strip && Math.floor(r.t * 14 + r.i) % 2){ const s = 1 / (r.s * w.dpr); c.fillStyle = '#ffe14d'; c.fillRect(-60 - 4 * s, -38, 5 * s, 2 * s); c.fillStyle = '#ff7a2d'; c.fillRect(-60 - 8 * s, -38, 4 * s, 2 * s); }
    Race.part(c, `B${r.i}${f}${(step + 3) % 3}`, 66, 104, 132, 110, g => this.bike(g, r, f, (step + 3) % 3), big); if (!w.strip) this.bust(c, r, hx, hy, big);
  },
  bust(c, r, x, y, big){ Race.part({ drawImage: (i, a, b, W, H) => c.drawImage(i, x + a, y + b, W, H) }, 'H' + r.i, 32, 32, 64, 64, g => { g.imageSmoothingQuality = 'high'; g.drawImage(Living.emo(r.emoji), -28, -28, 56, 56); }, big); },
  // the standings are small: there everybody keeps a face you can make out
  over(o, r, w){ o.imageSmoothingEnabled = true; const b = r.big || 1, d = 70 * b; o.drawImage(Living.emo(r.emoji), 1 * b - d / 2, (-r.lift - 88) * b - d / 2 + (b > 1 ? 5 : 0), d, d); },
  flag(g, r, w, W, H){ const col = r.col, s = 2, R = (x, y, a, b, c) => { g.fillStyle = c; g.fillRect(x, y, a, b); }; W = Math.round(W); H = Math.round(H); R(s * 2, H, W - s * 2, s * 2, 'rgba(4,2,18,.6)'); R(s, 0, W - s * 2, H, rgba(col)); R(0, s, W, H - s * 2, rgba(col)); R(s, s, W - s * 2, H - s * 2, '#0c081e'); R(s, s, W - s * 2, s, rgba(mixRgb(col, WHITE, .3), .4)); return { bg: '#0c081e', fg: '#ffffff' }; },
  trail(w, r, dt){ if (Math.random() < dt * 34 * r.go) Race.bit(r, { x: r.sx - (40 + Math.random() * 10) * r.s, up: 3 * r.s, vx: -60 - Math.random() * 140, vy: -40 - Math.random() * 150, g: 420, r: (2.4 + Math.random() * 4) * r.s, max: .3 + Math.random() * .4, col: Math.random() < .3 ? [255, 176, 61] : [150, 140, 200] }); },
  bit(c, b, w){ const p = w.px, s = Math.max(1, Math.round(b.r * (1 - .6 * b.life / b.max) * 1.4 / p)) * p; c.fillStyle = rgba(b.col); c.fillRect(Math.round((b.x - s / 2) / p) * p, Math.round((b.z - b.up - s / 2) / p) * p, s, s); },
  won(w){ for (let k = 0; k < 4; k++){ const x = Race.sx(w.gateX, w.mid) + (k - 1.5) * w.U * 1.3, up = w.U * (1.2 + k % 2 * .7), col = w.cols[1 + k % 3]; for (let i = 0; i < 20; i++){ const a = i / 20 * TAU, v = i % 2 ? 250 : 420; Race.bit(null, { x, z: w.mid, up, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 260, r: 4.6 * w.k, deep: 1, max: .7 + k * .12, col, r0: null }); } } },
  post(g, w){
    const [b, y, p] = w.cols, u = Math.max(1, Math.round(5 * g.k)) / g.k, R = (x, Y, W, H, col) => { g.fillStyle = typeof col === 'string' ? col : rgba(col); g.fillRect(x, Y, W, H); }; for (const x of [-126, 126]) for (let i = 0; i < 9; i++){ const Y = -17 * (i + 1) + 4, c = i % 2 ? [244, 244, 255] : p; R(x - 12, Y, 24, 17, c); R(x - 12, Y, 24, 3, mixRgb(c, WHITE, .5)); R(x + 6, Y, 6, 17, mixRgb(c, [20, 4, 60], .4)); R(x - 12, Y + 15, 24, 2, mixRgb(c, [20, 4, 60], .55)); }
    R(-118, -152, 236, 68, y); R(-118, -88, 236, 4, mixRgb(y, [80, 20, 0], .45)); R(-111, -145, 222, 54, '#0c081e'); if (g.k < .16 * 1.4){ for (let i = 0; i < 22; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) R(-110 + i * 10, -144 + j * 10.6, 10, 10.6, '#f4f4ff'); return; } const at = v => Math.round(v * g.k) / g.k, X = at(-17.5 * u), Y = at(-118 - 3.5 * u); this.text(g, 'FINISH', X + 1 / g.k, Y + 1 / g.k, u, rgba(mixRgb(p, BLACK, .25))); this.text(g, 'FINISH', X, Y, u, '#ffffff');
  },
  signLive(c, w){ const f = Math.floor(w.calm ? 0 : w.t * 4); for (let i = 0; i < 16; i++) for (const y of [-150, -90]){ c.fillStyle = (i + f) % 2 ? '#ffffff' : rgba(w.cols[2]); c.fillRect(-113 + i * 14.7, y, 5, 5); } },
  post0(g, w){ const p = w.cols[2], R = (x, Y, W, H, col) => { g.fillStyle = typeof col === 'string' ? col : rgba(col); g.fillRect(x, Y, W, H); }; for (let i = 0; i < 6; i++){ const Y = -17 * (i + 1) + 3, c = i % 2 ? [244, 244, 255] : p; R(-13, Y, 26, 17, c); R(-13, Y, 26, 3, mixRgb(c, WHITE, .5)); R(6, Y, 7, 17, mixRgb(c, [20, 4, 60], .4)); R(-13, Y + 15, 26, 2, mixRgb(c, [20, 4, 60], .55)); } R(-17, -112, 34, 14, w.cols[1]); R(-17, -112, 34, 4, '#fff6b0'); },
  // to pieces; and the rider hops, and is gone
  lost(c, r, w, u){
    const big = Race.at(r.y) * (r.big || 1), s = Race.keep(`B${r.i}00`, 66, 104, 132, 110, g => this.bike(g, r, 0, 0), big), z = c.getTransform(); if (!r.px){ const { width: W, height: H } = s.cv, D = s.cv.getContext('2d').getImageData(0, 0, W, H).data, q = sceneRand(r.seed); r.px = []; for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2){ const i = (y * W + x) * 4; if (D[i + 3]) r.px.push([x - s.ox * r.s * w.dpr, y - s.oy * r.s * w.dpr, `rgb(${D[i]},${D[i + 1]},${D[i + 2]})`, (q() - .5) * 90 + x * 1.2 - W * .6, -30 - q() * 120, .5 + q() * 1.1, q() < .3 ? 3 : 2]); } }
    const k = z.a / (r.s * w.dpr), fl = Math.round(z.f / k); c.save(); c.setTransform(k, 0, 0, k, z.e, z.f); for (const [x, y, col, vx, vy, max, d] of r.px) if (u < max){ let Y = y + vy * u + 190 * u * u; if (Y > 0) Y = -Math.abs(Math.sin(u * 9)) * 3 * (max - u); c.fillStyle = col; c.fillRect(Math.round(x + vx * u), Math.round(Y), d, d); } c.restore();
    const y = -82 - 330 * u + 640 * u * u; if (y < 560){ c.save(); Race.snap(c); this.bust(c, r, 2, Math.round(y), big); c.restore(); }
    if (u > .2 && u < 1.7){ const t = 1 / (r.s * w.dpr), W = 53 * t, X = -26 * t, Y = Math.round(-76 / t) * t; c.save(); Race.snap(c); c.fillStyle = '#0c081e'; c.fillRect(X - 3 * t, Y, W + 5 * t, 13 * t); this.text(c, 'GAME OVER', X, Y + 3 * t, t, Math.floor(u * 3) % 2 ? '#ffffff' : rgba(w.cols[1])); c.restore(); }
  },
  crash(w, r){ for (let i = 0; i < 14; i++) Race.bit(r, { vx: (Math.random() - .5) * 420, vy: -80 - Math.random() * 260, up: 30 * r.s, r: (4 + Math.random() * 5) * r.s, max: .3 + Math.random() * .4, col: i % 2 ? [255, 225, 77] : [255, 122, 45], over: true }); },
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
