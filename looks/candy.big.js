/* Candy, on the big screen only: the last lap, the tune, the vote chart, the builder's cards */
"use strict";
{
// Candy: the roundabout plays a waltz, and the music box answers
Band.TUNES.candy = {
  bpm: 164, bar: [3, 4], seed: 31, room: [1.3, 2.4, .012], echo: [1.5, .2, 3600], air: 1.5, chime: 'box', chimeAt: 79, gain: 0.873,
  form: 'I A A2 B B2 A2 B2', loop: 1, board: 'A2 B B2', party: 'A2', lead: 'ca', enter: ['tu bx', 'dr.x dr.t', 'rd', 'gl', 'pz dr'],
  band: {
    ca: ['calliope', .759, .06, .16, .06], bx: ['box', .368, .34, .24, .12], gl: ['glock', .534, -.36, .24], rd: ['reeds', .357, -.24, .12, 0, { at: [57, 73] }], tu: ['tuba', .881, 0, .08, 0, { lo: 31 }], pz: ['pizz', .135, .26, .18, 0, { at: [60, 76] }], cl: ['clarinet', 1.12, -.12, .2], st: ['strings', .189, 0, .3, 0, { at: [58, 77] }], pc: ['whistle', .807, .2, .2, .08], tr: ['tremolo', .296, 0, .3, 0, { at: [60, 79] }],
  },
  kit: { k: ['kickSoft', .553], x: ['tock', .887, .2, .12], t: ['triangle', .174, .36, .24], z: ['crash', .203, .1, .2, 1.2], s: ['snare', .812, -.1, .12, 1.2], r: ['tamb', .262, -.36, .1], q: ['cast', .518, .3, .12], b: ['ding', .0971, .3, .2, 1.3], h: ['hatSoft', .2, .3, .08], m: ['wood', .338, .2, .14], n: ['woodLo', .319, -.2, .14], y: ['swell', .435, 0, .1], i: ['tamb', .114, .3, .1] },
  grooves: {
    ride: { k: 'x...........', x: '....x...x...', r: '....g...g...', t: 'x...........|............|............|............' },
    fair: { k: 'x...........', s: '....g...g...|....g...g.gg', r: '....x...x...', x: '....x...x...', t: 'x...........|............|........x...|............' },
    lite: { x: 'x...g...g...', t: 'x...........|............|............|............', q: '............|............|............|....x.x.x...' },
    fill: { k: 'x...x...x...', s: 'x.x.x.x.xxxx', r: 'x...x...x...', m: '....x.x.....', n: '........x.x.' },
    tada: { k: 'x...x...x...', s: 'x.x.x.x.x...', z: '........X...', b: '........x...', t: 'x...x...x...' },
    dash: { k: 'x.....x.....', s: '..x.x...x.x.', r: 'x.x.x.x.x.x.', x: 'x...x...x...' },
    count: { k: 'x...........|x...........|x...........|x...........|x...x...x...|X...........', x: 'X...x...x...|X...x...x...|X...x...x...|X...x...x...|X.x.x.x.x.x.|............', s: '............|............|....g...g...|..g.g.g.g.g.|xxxxxxxxxxXX|............', z: '............|............|............|............|............|X...........', b: '............|............|............|............|............|X...........' },
  },
  parts: {
    I: { ch: 'C | % | G7 | %', tu: '=1---5---5---|5---1---1---', bx: 'g5.2 c6 e g c7 g6 | e6.2 g c7 e g6 c7 | g5.2 b d6 f b f | d6.2 f b d7 g6.4', dr: 'ride' },
    A: { ch: 'C | % | G7 | % | G7 | % | C | % | C | C7 | F | % | F#o | C/G | D7 | G7', ca: 'e5.4 g c6 | b5.4\' c6\' b5\' | a5.4 f d | f5.12 | d5.4 f b | a5.4\' b\' a\' | g5.4 e c | e5.12 | e5.4 g c6 | e6.4 d c | a5.4 c6 f | f6.8 e.4 | eb6.4 c a5 | g5.4 c6 e | d6.4 a5 f# | g5.8 -.4', tu: '=1---........|5---........', rd: '#....x-..x-..', dr: 'fair', crash: 1 },
    A2: { of: 'A', ch: 'C | % | G7 | % | G7 | % | C | % | C | C7 | F | % | Dm7 | G7 | C | %', ca: 'e5.4 g c6 | b5.4\' c6\' b5\' | a5.4 f d | f5.12 | d5.4 f b | a5.4\' b\' a\' | g5.4 e c | e5.12 | e5.4 g c6 | e6.4 d c | a5.4 c6 f | f6.8 e.4 | f6.4 d a5 | b5.4 d6 g5 | c6.8 g5.4 | c6.4\' -.8', bx: '-.12 | g6.2 a g e c.4 | -.12 | d6.2 e f g b.4 | -.12 | d6.2 b5 d6 f b5.4 | -.12 | g6.2 e c e g.4 | -.12 | bb6.2 g e c e.4 | -.12 | a6.2 f c a5 c6.4 | -.12 | -.12 | e6.2 g c7 g6 e c | c7.4\' -.8', gl: 'c7.4 -.8 | -.12 | f6.4 -.8 | -.12 | b6.4 -.8 | -.12 | c7.4 -.8 | -.12 | c7.4 -.8 | -.12 | f7.4 -.8 | -.12 | d7.4 -.8 | b6.4 -.8 | c7.4 -.8 | g6.4\' -.8', st: '%', dr: 'fair', fill: 'fill' },
    B: { ch: 'F | % | C7 | % | C7 | % | F | % | F | F7 | Bb | Bbm | F/C | D7 | Gm7 | C7', cl: 'c5.8 a4.4 | f4.8 a.4 | g4.8 bb.4 | e4.12 | bb4.8 g.4 | e4.8 g.4 | a4.8 c5.4 | f4.12 | c5.8 a4.4 | eb5.8 c.4 | d5.8 bb4.4 | db5.8 bb4.4 | c5.8 a4.4 | f#4.4 a c5 | bb4.4 g d | e4.4 g bb', bx: 'a5.2 c6 f a f c | a5.2 c6 f a f c | g5.2 bb c6 e c bb5 | g5.2 bb c6 e c bb5 | bb5.2 c6 e g e c | bb5.2 c6 e g e c | a5.2 c6 f a f c | a5.2 c6 f a f c | a5.2 c6 f a f c | a5.2 c6 eb a eb c | bb5.2 d6 f bb f d | bb5.2 db6 f bb f db | c6.2 f a c7 a6 f | c6.2 d f# a f# d | bb5.2 d6 g bb g d | bb5.2 c6 e g e c', tu: '=1---........|5---........', pz: '#....x...x...', st: '%', dr: 'ride' },
    B2: { of: 'B', pc: 'c6.8 a5.4 | f5.8 a.4 | g5.8 bb.4 | e5.12 | bb5.8 g.4 | e5.8 g.4 | a5.8 c6.4 | f5.12 | c6.8 a5.4 | eb6.8 c.4 | d6.8 bb5.4 | db6.8 bb5.4 | c6.8 a5.4 | f#5.4 a c6 | bb5.4 g d | e5.4 g bb', cl: 'a4.12 | c5.8 f.4 | e5.8 c.4 | bb4.12 | g4.8 bb.4 | c5.8 bb4.4 | f4.8 a.4 | c5.12 | a4.8 f.4 | a4.8 eb5.4 | bb4.8 f.4 | f4.8 db5.4 | a4.8 f.4 | d4.4 f# a | g4.4 bb g | g4.4 bb e', rd: '#....x-..x-..', dr: 'fair', fill: 'fill' },
    T: { ch: 'Am | Am/C | Dm | Dm/F | E7 | E7/G# | Am | A7 | Dm | Dm/F | Am/E | Am | F7 | % | E7 | %', tu: '=1---........|1---....5---', bx: 'a5.2 c6 e c e c | a5.2 c6 e c e c | a5.2 d6 f d f d | a5.2 d6 f d f d | g#5.2 b e6 b5 e6 b5 | g#5.2 b e6 b5 e6 b5 | a5.2 c6 e c e c | a5.2 c#6 g c# g c# | a5.2 d6 f d f d | a5.2 d6 f d f d | a5.2 c6 e c e c | a5.2 c6 e c e c | a5.2 c6 eb c eb c | a5.2 c6 eb c eb c | g#5.2 b e6 b5 e6 b5 | g#5.2 b d6 e g# b', rd: '#....x...x...', gl: 'e6.4 -.8 | -.12 | f6.4 -.8 | -.12 | e6.4 -.8 | -.12 | c7.4 -.8 | -.8 a6.4 | f6.4 -.8 | -.12 | e6.4 -.8 | -.12 | eb6.4 -.8 | -.8 a6.4 | g#6.4 -.8 | b6.4 g# e', pz: '#x.....x.....', dr: 'lite' },
    K: { bar: [3, 4], ch: 'C | Dm | Em | F | G7 | G7', ca: 'e5.4\' g\' c6\' | f5.4\' a\' d6\' | g5.4\' b\' e6\' | a5.4\' c6\' f\' | b5.2 d6 g f d b5 | g6.12', bx: 'c6.2 e g c7 g6 e | d6.2 f a d7 a6 f | e6.2 g b e7 b6 g | f6.2 a c7 f c a6 | g6.2 b d7 f d b6 | b6.12', rd: '#X...x...x...', tu: '=1---5---5---|1---5---5---|1---5---5---|1---5---5---|1---1---1---|1-----------', dr: 'count' },
    H: { bar: [4, 8], ch: 'G7b9', bx: '@01230123012301230123012301230123', tr: '#x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-', tu: '=1.......1.......1...1...1...1...', dr: 'roll' },
    R: { ch: 'F:1 G:1 C:1 | C', ca: 'a5.2\' c6\' b5\' d6\' e.4 | ~.8 -.4', rd: '#X.x.X.x.X---|----........', bx: 'f6.1 a c7 a6 g6 b d7 b6 c7 e g e | c7.4 -.8', gl: 'f6.4 g.4 c7.4 | ~.8 -.4', tu: '=1---1---1---|----........', dr: 'tada2' },
    O: { bar: [3, 4], ch: 'C | F#o | G7 | C', ca: 'g5.2 f# f e eb d | c#5.12^ | -.12 | -.12', cl: '-.12 | -.12 | g4.4\' f#4\' f4\' | e4.8 -.4', tu: '=............|............|5...........|1---........' },
    P: { bar: [2, 1], ch: 'F:1 G7:1', rd: '#XX', tu: '=11', gl: 'f6.1 g', dr: 'steps' },
    W: { ch: 'C | % | F | % | G7 | % | C | G7', ca: 'g5.4 c6 e | g6.8 e.4 | f6.4 e d | c6.8 a5.4 | b5.4 d6 f | g6.4 f d | e6.8 c.4 | g5.2 a b c6 d f', bx: 'e6.2 g c7 e c g6 | e6.2 g c7 e c g6 | f6.2 a c7 f c a6 | f6.2 a c7 f c a6 | f6.2 g b d7 b6 g | f6.2 g b d7 b6 g | e6.2 g c7 e c g6 | -.12', gl: 'c7.4 -.8 | g6.4 -.8 | f6.4 -.8 | a6.4 -.8 | b6.4 -.8 | d7.4 -.8 | c7.4 -.8 | b6.4 -.8', tu: '=1---5---5---', rd: '#X...x...x...', st: '%', dr: 'fair', crash: 1, fill: 'fill' },
    X: { bar: [4, 3], ch: 'C | Am | F | G7', ca: 'c6.2 g5.1 e.2 g.1 c6.3 e.3 | c6.2 a5.1 e.2 a.1 c6.3 e.3 | c6.2 a5.1 f.2 a.1 c6.3 f.3 | d6.2 b5.1 g.2 b.1 d6.3 g.3', rd: '#x.xx.xx.xx.x', tu: '=1..5..1..5..', bx: 'e6.1 g c7 e6 g c7 e6 g c7 e6 g c7 | e6.1 a c7 e6 a c7 e6 a c7 e6 a c7 | f6.1 a c7 f6 a c7 f6 a c7 f6 a c7 | f6.1 g b f6 g b f6 g b d7 b6 g', dr: 'gal' },
  },
};
Band.TUNES.candy.grooves.tada2 = { k: 'x...x...x...|............', s: 'x.x.x.x.x...|............', z: '........X...|............', b: '........x...|............', t: 'x...x...x...|............' };
Band.TUNES.candy.grooves.gal = { k: 'x..x..x..x..', s: '..xx..x.xx.x', r: 'x..x..x..x..', x: 'x.xx.xx.xx.x' };
// the vote chart
Object.assign(SKINS.candy, {
  // a tower of macarons
  bar(g, s){
    const B = Brush, q = sceneRand(s.seed + 6), { w, h, u } = s, dim = s.state === 'dim', c = dim ? mixRgb(s.c, [214, 190, 170], .55) : mixRgb(s.c, [255, 255, 255], .12), W = 58 * u, b = h + 10, n = Math.max(1, Math.round(b / (17 * u))), t = b / n;
    for (let i = 0; i < n; i++){ const y = b - (i + 1) * t, x = w / 2 - W / 2 + (q() - .5) * 4 * u, k = Math.min(t * .4, 7 * u); for (const [y0, up] of [[y + t - k * 1.02, 0], [y, 1]]){ if (up){ const cr = B.round(x + 3 * u, y + k * .8, W - 6 * u, t - k * 1.6, 3 * u); g.fillStyle = B.grad(g, x, 0, x + W, 0, [0, '#fff8ee'], [.6, '#ffeeda'], [1, '#e6c5a2']); g.fill(cr); }
      const sh = B.round(x, y0, W, k, up ? [k, k, k * .35, k * .35] : [k * .35, k * .35, k * .8, k * .8]); B.drop(g, sh, rgba(c), 'rgba(90,40,30,.3)', 2.5 * u, 0, 1.2 * u); g.fillStyle = B.grad(g, x, 0, x + W, 0, [0, B.shade(c, .2)], [.25, B.shade(c, .34)], [.6, c], [1, B.shade(c, -.24)]); g.fill(sh); g.fillStyle = rgba(B.shade(c, .3), .9); const e = up ? y0 + k * .96 : y0 + k * .06; for (let j = 0; j < 19; j++){ g.beginPath(); g.arc(x + (j + .5) * W / 19, e, 1.7 * u * (.7 + q() * .6), 0, TAU); g.fill(); } if (up){ g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = 1.6 * u; g.beginPath(); g.moveTo(x + 8 * u, y0 + k * .34); g.lineTo(x + W * .42, y0 + k * .28); g.stroke(); } } }
    if (s.state === 'win') this.cherry(g, w / 2, -5 * u, 6.4 * u);
  },
  foot(g, s){
    const B = Brush, { w, u, fh } = s, dim = s.state === 'dim', c = dim ? mixRgb(s.c, [214, 190, 170], .55) : s.c, W = 88 * u, pts = [], n = 11; g.fillStyle = 'rgba(80,50,60,.22)'; g.beginPath(); g.ellipse(w / 2, fh, W * .4, 3.4 * u, 0, 0, TAU); g.fill();
    // a paper case with the shape on it
    const p = new Path2D(); p.moveTo(w / 2 - W / 2 + 6 * u, 0); for (let i = 0; i <= n; i++) pts.push([w / 2 - W / 2 + 6 * u + i / n * (W - 12 * u), i % 2 ? -2.4 * u : .8 * u]); pts.forEach(([x, y]) => p.lineTo(x, y)); p.lineTo(w / 2 + W / 2 - 15 * u, fh); p.lineTo(w / 2 - W / 2 + 15 * u, fh); p.closePath(); B.drop(g, p, '#fff', 'rgba(90,40,60,.3)', 4 * u, 0, 1.6 * u); g.fillStyle = B.grad(g, w / 2 - W / 2, 0, w / 2 + W / 2, 0, [0, B.shade(c, .5)], [.4, B.shade(c, .72)], [1, B.shade(c, .2)]); g.fill(p); g.save(); g.clip(p); for (let i = 0; i <= n * 2; i++){ const k = i / (n * 2); g.strokeStyle = i % 2 ? 'rgba(255,255,255,.7)' : rgba(B.shade(c, -.2), .28); g.lineWidth = 1.6 * u; g.beginPath(); g.moveTo(w / 2 - W / 2 + 6 * u + k * (W - 12 * u), -2 * u); g.lineTo(w / 2 - W / 2 + 15 * u + k * (W - 30 * u), fh); g.stroke(); } g.restore();
    const r = fh * .4, y = fh * .5; g.fillStyle = 'rgba(90,40,60,.25)'; g.beginPath(); g.arc(w / 2, y + 1.4 * u, r, 0, TAU); g.fill(); g.fillStyle = B.ball(g, w / 2, y, r, [0, B.shade(c, .4)], [.7, c], [1, B.shade(c, -.14)]); g.beginPath(); g.arc(w / 2, y, r, 0, TAU); g.fill(); B.mark(g, s, m => { g.save(); g.translate(0, 1.6); g.fillStyle = rgba(B.shade(c, -.5), .4); g.fill(m); g.restore(); g.fillStyle = '#fffaf4'; g.fill(m); }, w / 2, y, r * .62);
  }
});
// a question in the builder's row
Object.assign(SKINS.candy, {
  // a biscuit iced in white, the number a boiled sweet
  card(g, s){
    const B = Brush, q = sceneRand(s.seed + 4), { w, h, u, c } = s, bis = this.biscuit(1.5 * u, 1.5 * u, w - 3 * u, h - 6 * u, u), warm = [226, 164, 88], m = 9 * u; if (s.here){ g.save(); g.shadowColor = rgba(B.shade(c, .3)); g.shadowBlur = 14 * u * g.k; g.fillStyle = rgba(c); g.fill(bis); g.restore(); }
    g.save(); g.translate(0, 3.4 * u); B.drop(g, bis, rgba(B.shade(warm, -.52)), 'rgba(86,34,44,.45)', 8 * u, 0, 4 * u); g.restore(); g.fillStyle = B.grad(g, 0, 0, 0, h, [0, B.shade(warm, .32)], [.5, warm], [1, B.shade(warm, -.14)]); g.fill(bis); B.inside(g, bis, 'rgba(122,56,10,.62)', 7 * u); B.rub(g, bis, 'speck', .5, 'overlay', 1.3);
    const ice = B.loop(B.around(m, m - .5 * u, w - 2 * m, h - 2 * m - 3 * u, 12 * u, 15 * u, () => (q() - .5) * 2.4 * u)); g.save(); g.translate(0, 1.8 * u); B.drop(g, ice, '#d9c2c6', 'rgba(96,36,20,.5)', 3 * u, 0, 1.4 * u); g.restore(); g.fillStyle = B.grad(g, 0, m, 0, h - m, [0, '#ffffff'], [1, '#fbf0ee']); g.fill(ice); B.inside(g, ice, 'rgba(206,150,170,.55)', 4 * u, 0, -1.6 * u);
    // a string of sugar pearls round the rim
    for (const [x, y] of B.around(m + 2.6 * u, m + 2.2 * u, w - 2 * m - 5.2 * u, h - 2 * m - 8 * u, 10 * u, 6.6 * u)){ g.fillStyle = 'rgba(120,50,70,.22)'; g.beginPath(); g.arc(x + .3 * u, y + .9 * u, 2 * u, 0, TAU); g.fill(); g.fillStyle = B.ball(g, x, y, 2.2 * u, [0, B.shade(c, .7)], [.5, B.shade(c, .12)], [1, B.shade(c, -.2)]); g.beginPath(); g.arc(x, y, 1.9 * u, 0, TAU); g.fill(); }
    for (let i = 0; i < 7; i++) this.sprinkle(g, w - (18 + q() * 30) * u, h - (21 + q() * 9) * u, q() * 3.2, u, [s.cols[1], s.cols[2], s.cols[3], [255, 122, 176], [120, 214, 190]][i % 5]);
    const x = 23 * u, y = 25 * u, r = 13.5 * u; B.drop(g, B.circle(x, y, r), rgba(B.shade(c, -.3)), 'rgba(90,30,50,.5)', 4 * u, 0, 2 * u); g.fillStyle = B.ball(g, x, y, r * 1.1, [0, B.shade(c, .4)], [.6, c], [1, B.shade(c, -.14)]); g.beginPath(); g.arc(x, y, r * .97, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.4 * u; g.beginPath(); g.arc(x, y, r * .8, 3.5, 5); g.stroke(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(x + r * .42, y - r * .66, 1 * u, 0, TAU); g.fill(); if (s.cover) cardStar(g, x, y, 8.6 * u, textOn(rgbToHex(...c)));
    if (s.here){ for (const [X, Y] of B.around(3 * u, 2.6 * u, w - 6 * u, h - 9 * u, 8 * u, 12 * u)) this.dollop(g, X, Y, 5.4 * u); this.cherry(g, w - 13 * u, 6 * u, 7.4 * u); }
  }
});
}
Pack.here.add('looks/candy.big.js');
