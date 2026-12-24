/* Winter Holidays: its world and its painted answers (see Pack in index.html) */
"use strict";
{
/* Winter Holidays: an evening in the mountains, from the last sun on the
   peaks into deep night. Question by question the moon climbs, an aurora
   comes up and more windows light in the village across the valley, where
   a train goes by. On the left a tall pine wears lights, baubles and a
   star; on the right a log cabin glows, smoke curling from its chimney.
   The players are snow-people, and whoever is slow to answer slowly
   disappears under the snow. It settles on the answers too, a robin hops
   about in it, and frost closes in over the glass as time runs out. At
   the reveal a gust goes through and a sleigh crosses the valley. */
// A pine with snow on its boughs. Tiers are drawn from the bottom up so
// each overlaps the one below; light comes from the left.
function drawPine(g, x, base, h, col, snow, r){
  const tiers = Math.max(3, Math.round(h / 24)), step = h * .94 / ((tiers - 1) * .86 + 1.7), tip = base - h;
  g.fillStyle = rgba(mixRgb(col, [40, 26, 20], .6)); g.fillRect(x - h * .026, base - h * .1, h * .052, h * .1);
  for (let i = tiers - 1; i >= 0; i--){
    const yt = tip + i * step * .86, th = step * 1.7, yb = yt + th, hw = h * .25 * (i + 1.25) / tiers + h * .03;
    const sc = 4 + Math.round(hw / 14), path = new Path2D();
    path.moveTo(x, yt);
    path.quadraticCurveTo(x + hw * .3, yt + th * .62, x + hw, yb);
    for (let k = 1; k <= sc; k++){        // a ragged skirt of branch tips
      const x1 = x + hw - (k - .5) * 2 * hw / sc, x2 = x + hw - k * 2 * hw / sc;
      path.quadraticCurveTo(x1, yb - th * (.16 + r() * .1), x2, yb - (k < sc ? r() * th * .06 : 0));
    }
    path.quadraticCurveTo(x - hw * .3, yt + th * .62, x, yt);
    const gr = g.createLinearGradient(x - hw, 0, x + hw, 0);
    gr.addColorStop(0, rgba(mixRgb(col, [190, 220, 255], .16))); gr.addColorStop(.5, rgba(col)); gr.addColorStop(1, rgba(mixRgb(col, [0, 4, 16], .45)));
    g.fillStyle = gr; g.fill(path);
    if (snow > 0){
      // snow lies along the top of each bough, thicker towards its tip
      const sp = new Path2D(), lip = th * (.16 + snow * .12);
      sp.moveTo(x, yt - 1);
      sp.quadraticCurveTo(x + hw * .32, yt + th * .58, x + hw * .93, yb - th * .06);
      sp.quadraticCurveTo(x + hw * .74, yb - th * .02 + lip * .2, x + hw * .52, yb - th * .22);
      sp.quadraticCurveTo(x + hw * .3, yt + th * .62 + lip, x, yt + lip * 1.5);
      sp.quadraticCurveTo(x - hw * .3, yt + th * .62 + lip, x - hw * .52, yb - th * .22);
      sp.quadraticCurveTo(x - hw * .74, yb - th * .02 + lip * .2, x - hw * .93, yb - th * .06);
      sp.quadraticCurveTo(x - hw * .32, yt + th * .58, x, yt - 1);
      const sg = g.createLinearGradient(x - hw, 0, x + hw, 0);
      sg.addColorStop(0, `rgba(240,246,255,${.95 * snow})`); sg.addColorStop(.55, `rgba(206,220,246,${.92 * snow})`); sg.addColorStop(1, `rgba(140,164,214,${.9 * snow})`);
      g.fillStyle = sg; g.fill(sp);
    }
  }
}
LIVE.winter = {
  pine: drawPine,
  BULBS: [[255, 212, 94], [255, 90, 95], [91, 227, 138], [111, 195, 255]],
  init(w){
    const r = sceneRand(23);
    w.rnd = sceneRand(881);
    w.flakes = Array.from({ length: 300 }, () => ({ x: r(), y: r(), z: r(), p: r() * TAU, f: .6 + r() * 1.6 }));
    w.stars = Array.from({ length: 60 }, () => ({ x: r(), y: r() * .62, p: r() * TAU, sp: .5 + r() * 2 }));
    w.smoke = []; w.smokeT = 0; w.sparks = []; w.boost = 0; w.gust = 0; w.powder = []; w.fw = []; w.fwT = .4;
    w.train = { x: NaN, wait: 5, alpha: 0, steam: [] }; w.sleigh = null;
    w.puffs = Array.from({ length: 84 }, () => ({ x: r(), y: r(), r: .5 + r(), o: r() }));
    w.nz = noiseFn(29);
  },
  layout(w){
    const { W, H, c } = w, r = sceneRand(57), nz = w.nz;
    const gH = w.small ? 120 : Math.max(120, Math.min(290, H * .27));
    w.gH = gH; w.hor = H - gH * .74;
    const sky = c[0]; let g, gr;
    // the same evening twice: the last of the sun on the peaks, then night
    w.sky = w.sky || []; w.far = w.far || [];
    const top = w.farTop = Math.floor(w.hor - gH * 1.05), farH = Math.ceil(gH * 1.5), seedR = 57;
    const EVE = [
      { hz: mixRgb(sky, [246, 160, 132], .8), sky: [[0, mixRgb(sky, [26, 22, 74], .55)], [.4, mixRgb(sky, [72, 58, 128], .7)], [.72, mixRgb(sky, [196, 104, 134], .78)], [1, mixRgb(sky, [255, 190, 138], .86)]], lit: [255, 206, 176], dim: [136, 112, 176], stars: .35 },
      { hz: mixRgb(sky, [92, 128, 206], .34), sky: [[0, mixRgb(sky, [0, 0, 0], .36)], [.6, sky], [1, mixRgb(sky, [92, 128, 206], .34)]], lit: [232, 241, 255], dim: [112, 138, 200], stars: 1 }
    ];
    const relief = this.relief(w);
    for (const [n, E] of EVE.entries()){
      const rr = sceneRand(seedR);
      [w.sky[n], g] = layer(w.sky[n], W, H, Math.min(1.25, w.dpr));
      gr = g.createLinearGradient(0, 0, 0, w.hor); for (const [s, col] of E.sky) gr.addColorStop(s, rgba(col));
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      for (let i = 0; i < W * H / 3600; i++){ const y = rr() * rr() * w.hor, m = rr() * rr(); g.fillStyle = `rgba(232,240,255,${((.18 + m * .6) * E.stars * (n ? 1 : 1 - y / w.hor)).toFixed(2)})`; g.fillRect(rr() * W, y, .7 + m * 1.1, .7 + m * 1.1); }
      if (!n) for (let i = 0; i < 26; i++){       // long thin clouds, lit from below
        const x = rr() * W, y = w.hor * (.5 + rr() * .46), L = W * (.08 + rr() * .2), cg = g.createLinearGradient(0, y - 5, 0, y + 6), a = .1 + rr() * .2;
        cg.addColorStop(0, `rgba(120,84,150,${a})`); cg.addColorStop(1, `rgba(255,198,150,${a * 1.5})`); g.fillStyle = cg; g.beginPath(); g.ellipse(x, y, L, 2 + rr() * 5, 0, 0, TAU); g.fill();
      }
      // the mountains, then haze lying at their feet
      const fr = sceneRand(91); let f; [w.far[n], f] = layer(w.far[n], W, farH, Math.min(1.25, w.dpr)); f.translate(0, -top);
      this.peaks(w, f, relief, E, mixRgb(sky, [34, 40, 66], .6));
      gr = f.createLinearGradient(0, w.hor - gH * .55, 0, w.hor + 6); gr.addColorStop(0, rgba(E.hz, 0)); gr.addColorStop(1, rgba(E.hz, .5));
      f.fillStyle = gr; f.fillRect(0, w.hor - gH * .55, W, gH * .55 + 6); f.fillStyle = rgba(mixRgb(E.hz, E.dim, .5)); f.fillRect(0, w.hor + 4, W, gH);
      // the far rank of pines, half lost in haze
      for (let x = -10; x < W + 10; x += 13 + fr() * 16) drawPine(f, x, w.hor + gH * .06 + fr() * 4, gH * (.17 + fr() * .13), mixRgb(n ? [22, 54, 60] : [52, 44, 78], E.hz, .42), .5, fr);
    }
    w.moon = moonSprite(Math.round(Math.max(20, H * .046)), [240, 236, 222], 19, nz, true); w.moonR = Math.max(20, H * .046);
    // the valley: a line of snow, a village on it, the railway along the front
    const snowLit = mixRgb([236, 243, 255], sky, .06), snowDim = mixRgb([150, 174, 226], sky, .12), k = Math.min(1.5, w.dpr), mk = (key, h) => { let q; [w[key], q] = layer(w[key], W, h, k); w[key + 'Top'] = H - h; w[key + 'H'] = h; q.translate(0, -(H - h)); return q; };
    const drift = (f, y0, amp, seed, c1, c2, below = H) => {
      const p = new Path2D(), y = x => y0 + amp * (nz(x * .0034 + seed, seed, 3) - .5) * 2; p.moveTo(0, below + 2);
      for (let x = 0; x <= W; x += 8) p.lineTo(x, y(x)); p.lineTo(W, below + 2); p.closePath();
      const dg = f.createLinearGradient(0, y0 - amp, 0, below); dg.addColorStop(0, rgba(c1)); dg.addColorStop(1, rgba(c2)); f.fillStyle = dg; f.fill(p);
      f.strokeStyle = 'rgba(255,255,255,.35)'; f.lineWidth = 1.2; f.beginPath(); for (let x = 0; x <= W; x += 8) x ? f.lineTo(x, y(x)) : f.moveTo(x, y(x)); f.stroke(); return y;
    };
    let f = mk('val', Math.ceil(gH * .95)); w.rail = w.hor + gH * .135;
    const vy = drift(f, w.hor + gH * .07, gH * .035, 3, mixRgb(snowDim, [120, 146, 206], .4), mixRgb(snowDim, [120, 146, 206], .2));
    w.town = [];
    const homes = w.small ? 7 : 17, hs = Math.max(.65, Math.min(1.5, H / 620));
    for (let i = 0; i < homes; i++){
      const x = W * (w.small ? .2 + .6 * i / homes : .23 + .5 * ((i + r() * .7) / homes)), y = vy(x) + 3 + (i % 3) * 4 * hs, wd = (15 + r() * 9) * hs, ht = (9 + r() * 4) * hs, wall = [[92, 66, 62], [78, 74, 92], [104, 82, 66]][i % 3];
      f.fillStyle = rgba(wall); f.fillRect(x - wd / 2, y - ht, wd, ht); f.fillStyle = 'rgba(8,10,30,.35)'; f.fillRect(x, y - ht, wd / 2, ht);
      f.fillStyle = '#eef3ff'; f.beginPath(); f.moveTo(x - wd * .62, y - ht + 1); f.lineTo(x, y - ht - wd * .46); f.lineTo(x + wd * .62, y - ht + 1); f.fill(); f.fillStyle = 'rgba(120,146,206,.5)'; f.beginPath(); f.moveTo(x, y - ht - wd * .46); f.lineTo(x + wd * .62, y - ht + 1); f.lineTo(x, y - ht + 1); f.fill();
      for (const d of [-.26, .2]){ f.fillStyle = '#1b1c30'; f.fillRect(x + d * wd - 1.4 * hs, y - ht * .68, 3 * hs, 3.4 * hs); w.town.push({ x: x + d * wd, y: y - ht * .68 + 1.6 * hs, at: ((i * 7 + (d > 0 ? 3 : 0)) % (homes * 2)) / (homes * 2), p: r() * TAU, s: hs }); }
    }
    if (!w.small){ const x = W * .47, y = vy(x) + 2, u = hs; f.fillStyle = '#6d6680'; f.fillRect(x - 5 * u, y - 26 * u, 10 * u, 26 * u); f.fillStyle = 'rgba(8,10,30,.35)'; f.fillRect(x, y - 26 * u, 5 * u, 26 * u); f.fillStyle = '#eef3ff'; f.beginPath(); f.moveTo(x - 7 * u, y - 25 * u); f.lineTo(x, y - 48 * u); f.lineTo(x + 7 * u, y - 25 * u); f.fill(); w.town.push({ x, y: y - 18 * u, at: .02, p: 1, s: u * 1.2 }); }
    drift(f, w.hor + gH * .15, gH * .02, 5, mixRgb(snowDim, snowLit, .12), snowDim);
    f.fillStyle = 'rgba(52,58,96,.75)'; f.fillRect(0, w.rail, W, 1.6); for (let x = 0; x < W; x += 9) f.fillRect(x, w.rail + 1.6, 4, 2);
    // the pines on the near side of the valley
    f = mk('mid', Math.ceil(gH * 1.05));
    drift(f, w.hor + gH * .24, gH * .06, 13, mixRgb(snowDim, snowLit, .35), snowDim);
    for (let x = -20; x < W + 20; x += 34 + r() * 46){
      if (!w.small && x > W * .24 && x < W * .76 && r() < .72) continue;      // thinner in the middle, where the village is
      drawPine(f, x, w.hor + gH * .27 + r() * gH * .06, gH * (.36 + r() * .27), [20, 58, 52], .9, r);
    }
    // the near snow, the cabin and the tree
    f = mk('near', Math.ceil(gH * 2.5));
    drift(f, w.hor + gH * .39, gH * .05, 9, mixRgb(snowLit, snowDim, .35), mixRgb(snowLit, snowDim, .15));
    drift(f, w.hor + gH * .6, gH * .04, 17, snowLit, mixRgb(snowLit, snowDim, .3));
    for (let i = 0; i < W / 60; i++){             // blue hollows in the snow
      const x = r() * W, y = w.hor + gH * (.46 + r() * .46), rx = 30 + r() * 80;
      const hg = f.createRadialGradient(x, y, 0, x, y, rx); hg.addColorStop(0, rgba(snowDim, .22)); hg.addColorStop(1, rgba(snowDim, 0));
      f.fillStyle = hg; f.save(); f.translate(x, y); f.scale(1, .22); f.translate(-x, -y); f.fillRect(x - rx, y - rx, rx * 2, rx * 2); f.restore();
    }
    const s = w.small ? .5 : Math.max(.72, Math.min(1.3, H / 740));
    w.s = s;
    this.cabin(w, f, w.small ? W * .8 : W * .872, w.hor + gH * .54, s, r);
    this.tree(w, f, w.small ? W * .13 : W * .09, w.hor + gH * .62, (w.small ? H * .15 : Math.max(150, Math.min(300, H * .32))), r);
    // sparkles lying on the snow
    w.glints = Array.from({ length: w.small ? 14 : 40 }, () => ({ x: r() * W, y: w.hor + gH * (.42 + r() * .55), p: r() * TAU, sp: 1 + r() * 2.5 }));
    // fairy lights along the top: a wire sagging between hooks, three bulbs to a span
    const span = Math.max(88, Math.min(132, W / 12)), sag = Math.max(22, Math.min(38, H * .045)), topH = sag + 30;
    let t;
    [w.top, t] = layer(w.top, W + 80, topH, Math.min(1.5, w.dpr)); t.translate(40, 0);
    w.topH = topH; w.lights = [];
    t.strokeStyle = '#141a28'; t.lineWidth = 2.2; t.beginPath(); t.moveTo(-span * .4, 5);
    let n = 0;
    for (let x = -span * .4; x < W + span; x += span){
      t.quadraticCurveTo(x + span / 2, 5 + sag * 2, x + span, 5);
      for (const u of [.2, .5, .8]) w.lights.push({ x: x + span * u, y: 5 + sag * 4 * u * (1 - u) + 11, col: this.BULBS[n % 4], p: r() * TAU, i: n++ });
    }
    t.stroke();
    for (const b of w.lights){
      t.fillStyle = '#28303f'; t.fillRect(b.x - 2.6, b.y - 10, 5.2, 5);
      const bg = t.createRadialGradient(b.x - 1.5, b.y - 2.5, .5, b.x, b.y, 7); bg.addColorStop(0, '#fff'); bg.addColorStop(.35, rgba(b.col)); bg.addColorStop(1, rgba(mixRgb(b.col, [0, 0, 0], .35)));
      t.fillStyle = bg; t.beginPath(); t.ellipse(b.x, b.y, 4.6, 6.4, 0, 0, TAU); t.fill();
    }
    // the aurora is painted small and stretched: it is all soft edges
    w.au = w.au || {};
    w.au.w = w.small ? 60 : 128; w.au.h = 40;
    [w.au.cv, w.au.g] = layer(w.au.cv, w.au.w, w.au.h, 1);
    w.au.img = w.au.g.createImageData(w.au.w, w.au.h);
    this.aurora(w);
    w.frost = null; Living.slowly(this.freeze(w));
    w.train.x = NaN; w.train.box = null; w.sleigh = null;
  },
  // The mountains are a small landscape: heights from folded noise, tallest
  // at the back and to the sides, falling away to the valley
  relief(w){
    const N = w.small ? 90 : 150, C = Math.ceil(w.W / 1.25), h = new Float32Array(N * C), nz = w.nz, asp = w.W / w.H * 2.1;
    for (let j = 0; j < N; j++){
      const z = j / (N - 1), persp = lerp(1.5, 1, z), amp = Math.pow(1 - z, .8) * .86 + .1;
      for (let i = 0; i < C; i++){
        const x = i / C - .5, u = x * persp * asp + 7, r1 = 1 - Math.abs(2 * nz(u * .95, z * 1.5 + 2, 3) - 1), r2 = 1 - Math.abs(2 * nz(u * 2.7 + 11, z * 4.1 + 5, 5) - 1);
        h[j * C + i] = Math.pow(r1, 2.1) * (.5 + .62 * Math.pow(r2, 1.5)) * amp * (.7 + .85 * Math.abs(x)) + .05 * nz(u * 9, z * 12, 3) * amp;
      }
    }
    return { N, C, h };
  },
  // seen from the front: each column is filled from the nearest slice back,
  // lit from the left, rock showing where the snow can't hold
  peaks(w, f, { N, C, h }, E, stone){
    const gH = w.gH, k = C / w.W, R = Math.ceil(gH * 1.2 * k), y0 = w.hor + gH * .1, img = f.createImageData(C, R), d = img.data, Y = v => R - 1 - v * k, at = (j, i) => h[j * C + Math.max(0, Math.min(C - 1, i))];
    const tone = (j, i) => {
      const dx = (at(j, i + 2) - at(j, i - 2)) * 9, dz = (at(Math.min(N - 1, j + 2), i) - at(Math.max(0, j - 2), i)) * 13, H0 = at(j, i), steep = Math.hypot(dx, dz * .8), light = clamp01(.5 + dx * 1.5 - dz * .32);
      const snow = clamp01(1.5 - steep * 1.35 + (H0 - .3) * 1.1 + (w.nz(i * .09, j * .3, 2) - .5) * .9), sn = mixRgb(E.dim, E.lit, light * light * (3 - 2 * light)), rk = mixRgb(stone, E.lit, light * .28), m = mixRgb(rk, sn, snow);
      return mixRgb(m, E.hz, .16 + .46 * Math.pow(1 - j / (N - 1), 1.3));
    };
    for (let i = 0; i < C; i++){
      let low = R, below = null;
      for (let j = N - 1; j >= 0; j--){
        const y = Math.max(0, Math.round(Y(gH * (.1 * (1 - j / (N - 1)) + h[j * C + i] * 1.12)))); if (y >= low) continue;
        const a = tone(j, i), b = below || a;
        for (let v = y; v < low; v++){ const u = (v - y) / (low - y), q = (v * C + i) * 4; d[q] = lerp(a[0], b[0], u); d[q + 1] = lerp(a[1], b[1], u); d[q + 2] = lerp(a[2], b[2], u); d[q + 3] = 255; }
        low = y; below = a;
      }
    }
    const [cv, g] = layer(null, C, R, 1); g.putImageData(img, 0, 0); f.imageSmoothingQuality = 'high'; f.drawImage(cv, 0, y0 - R / k, w.W, R / k);
  },
  // Frost ferns for the glass: stems grow in from the edges, each with
  // branches at sixty degrees and needles on those
  *freeze(w){
    const { W, H } = w, k = .6, [cv, g] = layer(null, W, H, k), r = sceneRand(404), n = Math.round((W + H) / 15);
    g.lineCap = 'round';
    const edge = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .46, W / 2, H / 2, Math.hypot(W, H) * .53); edge.addColorStop(0, 'rgba(214,232,255,0)'); edge.addColorStop(1, 'rgba(224,238,255,.62)'); g.fillStyle = edge; g.fillRect(0, 0, W, H);
    for (let i = 0; i < n; i++){
      // more, and longer, towards the corners
      const side = Math.floor(r() * 4), v = r() < .7 ? (r() < .5 ? r() * .24 : 1 - r() * .24) : r(), [x0, y0, a0] = side === 0 ? [v * W, 0, Math.PI / 2] : side === 1 ? [v * W, H, -Math.PI / 2] : side === 2 ? [0, v * H, 0] : [W, v * H, Math.PI];
      const L = Math.min(W, H) * (.07 + r() * .2) * (.5 + 1.1 * Math.abs(v - .5) * 2), bend = (r() - .5) * 1.1, aim = a0 + (r() - .5) * .9; let x = x0, y = y0, a = aim; const N = Math.max(8, Math.round(L / 6));
      for (let j = 0; j < N; j++){
        const u = j / N, st = L / N, x1 = x + Math.cos(a) * st, y1 = y + Math.sin(a) * st; a += bend / N;
        g.strokeStyle = `rgba(236,246,255,${(.75 * (1 - u) + .06).toFixed(2)})`; g.lineWidth = 2.2 * (1 - u) + .5; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke();
        for (const d of [-1, 1]){
          const bl = L * .3 * Math.sin(Math.PI * (u * .8 + .16)) * (.6 + r() * .6), ba = a + d * 1.02, bx = x1 + Math.cos(ba) * bl, by = y1 + Math.sin(ba) * bl; g.lineWidth = .9; g.strokeStyle = `rgba(230,242,255,${(.5 * (1 - u) + .05).toFixed(2)})`; g.beginPath(); g.moveTo(x1, y1); g.lineTo(bx, by);
          for (let q = 1; q < 5; q++){ const e = q / 5, nx = lerp(x1, bx, e), ny = lerp(y1, by, e), nl = bl * .26 * (1 - e * .5); g.moveTo(nx, ny); g.lineTo(nx + Math.cos(a) * nl, ny + Math.sin(a) * nl); g.moveTo(nx, ny); g.lineTo(nx + Math.cos(ba + d * 1.02) * nl, ny + Math.sin(ba + d * 1.02) * nl); } g.stroke();
        }
        x = x1; y = y1;
      }
      if (i % 3 === 2) yield;
    }
    w.frost = cv;
  },
  cabin(w, g, x, base, s, r){
    const u = v => v * s, wall = [74, 48, 36], dark = [36, 24, 22];
    w.cab = { x, base, s, chim: [x + u(43), base - u(146)], win: [x - u(28), base - u(33)] };
    g.save(); g.translate(x, base);
    // its shadow on the snow
    let gr = g.createRadialGradient(u(20), u(4), 0, u(20), u(4), u(130)); gr.addColorStop(0, 'rgba(70,96,160,.4)'); gr.addColorStop(1, 'rgba(70,96,160,0)');
    g.save(); g.scale(1, .16); g.fillStyle = gr; g.fillRect(u(-120), u(-100), u(280), u(240)); g.restore();
    // log walls, each log rounded by its own light and shade
    for (let i = 0; i < 6; i++){
      const y = -u(62) + i * u(10.4);
      gr = g.createLinearGradient(0, y, 0, y + u(10.4)); gr.addColorStop(0, rgba(mixRgb(wall, [150, 110, 80], .3))); gr.addColorStop(.45, rgba(wall)); gr.addColorStop(1, rgba(dark));
      g.fillStyle = gr; g.fillRect(-u(75), y, u(150), u(10.4));
      for (const ex of [-u(79), u(75)]){ g.fillStyle = rgba(mixRgb(wall, [170, 130, 96], .35)); g.beginPath(); g.ellipse(ex + u(2), y + u(5.2), u(4.6), u(5), 0, 0, TAU); g.fill(); g.strokeStyle = rgba(dark, .6); g.lineWidth = .8; g.beginPath(); g.arc(ex + u(2), y + u(5.2), u(2.2), 0, TAU); g.stroke(); }
    }
    // the gable, the roof under a slab of snow, icicles at the eaves
    g.fillStyle = rgba(mixRgb(wall, dark, .5)); g.beginPath(); g.moveTo(-u(80), -u(62)); g.lineTo(0, -u(116)); g.lineTo(u(80), -u(62)); g.fill();
    g.strokeStyle = rgba(dark, .7); g.lineWidth = 1; for (let i = 1; i < 5; i++){ g.beginPath(); g.moveTo(-u(80) + i * u(16) * 1.02, -u(62) - i * u(10.8) + u(10.8)); g.lineTo(u(80) - i * u(16) * 1.02, -u(62) - i * u(10.8) + u(10.8)); g.stroke(); }
    // chimney first, so the snow laps round its foot
    g.fillStyle = rgba([92, 58, 52]); g.fillRect(u(34), -u(142), u(18), u(52));
    g.strokeStyle = 'rgba(20,12,12,.5)'; g.lineWidth = .8; for (let i = 0; i < 6; i++){ g.beginPath(); g.moveTo(u(34), -u(142) + i * u(8)); g.lineTo(u(52), -u(142) + i * u(8)); g.stroke(); }
    g.fillStyle = 'rgba(0,0,10,.3)'; g.fillRect(u(46), -u(142), u(6), u(52));
    const snow = new Path2D();
    snow.moveTo(-u(96), -u(56));
    snow.quadraticCurveTo(-u(50), -u(92), 0, -u(128));
    snow.quadraticCurveTo(u(50), -u(92), u(96), -u(56));
    snow.quadraticCurveTo(u(100), -u(48), u(90), -u(48));
    for (let i = 0; i < 9; i++) snow.quadraticCurveTo(u(86) - i * u(9.6), -u(48) - (i + .2) * u(6.6) - u(3 + r() * 5) + u(9), u(80) - (i + 1) * u(8.9), -u(55) - (i + 1) * u(6.2) + u(4));
    for (let i = 8; i >= 0; i--) snow.quadraticCurveTo(-u(86) + i * u(9.6), -u(48) - (i + .2) * u(6.6) - u(3 + r() * 5) + u(9), -u(80) + i * u(8.9) - (i ? 0 : u(10)), -u(55) - i * u(6.2) + u(4) + (i ? 0 : u(3)));
    snow.closePath();
    gr = g.createLinearGradient(-u(96), 0, u(96), 0); gr.addColorStop(0, '#f4f8ff'); gr.addColorStop(.5, '#dbe6fa'); gr.addColorStop(1, '#9fb4dc');
    g.fillStyle = gr; g.fill(snow);
    g.fillStyle = 'rgba(214,232,255,.85)';
    for (let i = 0; i < 13; i++){ const ix = -u(88) + i * u(14.6) + r() * u(4), il = u(5 + r() * 12), side = ix < 0 ? -1 : 1, iy = -u(50) - Math.max(0, u(80) - Math.abs(ix)) * 0; if (Math.abs(ix) < u(66)) continue; g.beginPath(); g.moveTo(ix - u(1.6), -u(49)); g.lineTo(ix + u(1.6), -u(49)); g.lineTo(ix, -u(49) + il); g.fill(); }
    gr = g.createLinearGradient(0, -u(150), 0, -u(140)); gr.addColorStop(0, '#f4f8ff'); gr.addColorStop(1, '#b9c9e8');
    g.fillStyle = gr; g.beginPath(); g.roundRect(u(31), -u(149), u(24), u(8), u(4)); g.fill();
    // the window: firelight behind four panes, frost in the corners
    gr = g.createRadialGradient(-u(28), -u(30), u(2), -u(28), -u(33), u(26)); gr.addColorStop(0, '#fff3c4'); gr.addColorStop(.5, '#ffc45e'); gr.addColorStop(1, '#e8862e');
    g.fillStyle = '#2a1a16'; g.fillRect(-u(48), -u(49), u(40), u(32));
    g.fillStyle = gr; g.fillRect(-u(45), -u(46), u(34), u(26));
    g.fillStyle = 'rgba(255,255,255,.4)'; for (const [cx, cy] of [[-45, -46], [-11, -46], [-45, -20], [-11, -20]]){ g.beginPath(); g.arc(u(cx), u(cy), u(5), 0, TAU); g.fill(); }
    g.strokeStyle = '#2a1a16'; g.lineWidth = u(2.4); g.beginPath(); g.moveTo(-u(28), -u(46)); g.lineTo(-u(28), -u(20)); g.moveTo(-u(45), -u(33)); g.lineTo(-u(11), -u(33)); g.stroke();
    g.fillStyle = '#eef4ff'; g.beginPath(); g.roundRect(-u(50), -u(18), u(44), u(4.5), u(2)); g.fill();
    // the door, with a wreath
    gr = g.createLinearGradient(u(18), 0, u(46), 0); gr.addColorStop(0, '#5a2f22'); gr.addColorStop(1, '#2c1712');
    g.fillStyle = gr; g.beginPath(); g.roundRect(u(18), -u(44), u(28), u(44), [u(3), u(3), 0, 0]); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = .8; for (const dx of [25, 32, 39]){ g.beginPath(); g.moveTo(u(dx), -u(42)); g.lineTo(u(dx), 0); g.stroke(); }
    g.strokeStyle = '#2f7a4a'; g.lineWidth = u(4); g.beginPath(); g.arc(u(32), -u(29), u(7), 0, TAU); g.stroke();
    g.fillStyle = '#e8424e'; for (let i = 0; i < 5; i++){ const a = i / 5 * TAU + .4; g.beginPath(); g.arc(u(32) + Math.cos(a) * u(7), -u(29) + Math.sin(a) * u(7), u(1.5), 0, TAU); g.fill(); }
    g.fillStyle = '#f0c060'; g.beginPath(); g.arc(u(42), -u(20), u(1.5), 0, TAU); g.fill();
    // snow banked against the wall
    g.fillStyle = '#eaf1ff'; g.beginPath(); g.moveTo(-u(96), u(4)); g.quadraticCurveTo(-u(70), -u(12), -u(40), -u(3)); g.quadraticCurveTo(u(10), -u(9), u(60), -u(2)); g.quadraticCurveTo(u(84), -u(10), u(100), u(4)); g.fill();
    // a snowman at the door
    const mx = -u(118), sb = (cy, rad) => { const sg = g.createRadialGradient(mx - rad * .4, cy - rad * .45, rad * .1, mx, cy, rad * 1.05); sg.addColorStop(0, '#ffffff'); sg.addColorStop(.6, '#dfe9fb'); sg.addColorStop(1, '#93a9d6'); g.fillStyle = sg; g.beginPath(); g.arc(mx, cy, rad, 0, TAU); g.fill(); };
    g.fillStyle = 'rgba(70,96,160,.3)'; g.beginPath(); g.ellipse(mx + u(8), u(2), u(20), u(4), 0, 0, TAU); g.fill();
    sb(-u(13), u(14)); sb(-u(33), u(10.5)); sb(-u(49), u(7.5));
    g.strokeStyle = '#3a2a20'; g.lineWidth = u(1.3); g.lineCap = 'round'; g.beginPath(); g.moveTo(mx - u(9), -u(35)); g.lineTo(mx - u(22), -u(46)); g.moveTo(mx + u(9), -u(35)); g.lineTo(mx + u(22), -u(43)); g.moveTo(mx + u(17), -u(39)); g.lineTo(mx + u(22), -u(36)); g.stroke();
    g.fillStyle = rgba(w.c[2]); g.beginPath(); g.roundRect(mx - u(8), -u(43.5), u(16), u(4), u(2)); g.fill(); g.fillRect(mx + u(3), -u(42), u(4), u(11));
    g.fillStyle = '#16181f'; for (const [ex, ey] of [[-2.6, -51], [2.6, -51], [0, -36], [0, -30], [0, -15]]){ g.beginPath(); g.arc(mx + u(ex), u(ey), u(1.1), 0, TAU); g.fill(); }
    g.fillStyle = '#ff8a3d'; g.beginPath(); g.moveTo(mx, -u(49.5)); g.lineTo(mx + u(7), -u(48)); g.lineTo(mx, -u(47)); g.fill();
    g.fillStyle = '#1b1e28'; g.fillRect(mx - u(8), -u(57.5), u(16), u(2.4)); g.fillRect(mx - u(5.5), -u(67), u(11), u(10)); g.fillStyle = rgba(w.c[2]); g.fillRect(mx - u(5.5), -u(60.5), u(11), u(2.6));
    g.restore();
  },
  tree(w, g, x, base, h, r){
    g.fillStyle = 'rgba(70,96,160,.34)'; g.beginPath(); g.ellipse(x + h * .1, base + 2, h * .36, h * .045, 0, 0, TAU); g.fill();
    drawPine(g, x, base, h, [18, 70, 54], 1, r);
    // baubles, and lights strung from bough to bough
    const tiers = Math.max(3, Math.round(h / 24)), step = h * .94 / ((tiers - 1) * .86 + 1.7), tip = base - h, cols = [w.c[1], w.c[2], [111, 195, 255], w.c[3]];
    w.treeLights = []; w.star = { x, y: tip - h * .035, r: h * .055 };
    let k = 0;
    for (let i = 1; i < tiers; i++){
      const yt = tip + i * step * .86 + step * 1.1, hw = (h * .25 * (i + 1.25) / tiers + h * .03) * .82, n = 2 + Math.round(i * .8);
      for (let j = 0; j < n; j++){
        const u = (j + .5) / n * 2 - 1, lx = x + u * hw, ly = yt + (1 - u * u) * step * .34 + (r() - .5) * 3;
        if ((i + j) % 2){ w.treeLights.push({ x: lx, y: ly, col: this.BULBS[k % 4], p: r() * TAU, i: k++ }); g.fillStyle = rgba(this.BULBS[(k - 1) % 4]); g.beginPath(); g.arc(lx, ly, Math.max(1.6, h * .011), 0, TAU); g.fill(); }
        else {
          const col = cols[(i + j) % 4], rad = Math.max(2.4, h * .019), bg = g.createRadialGradient(lx - rad * .4, ly - rad * .4, rad * .1, lx, ly, rad);
          bg.addColorStop(0, '#ffffff'); bg.addColorStop(.3, rgba(col)); bg.addColorStop(1, rgba(mixRgb(col, [0, 0, 0], .5)));
          g.fillStyle = bg; g.beginPath(); g.arc(lx, ly, rad, 0, TAU); g.fill();
        }
      }
    }
    // the star
    const sr = w.star.r, sg = g.createRadialGradient(x, w.star.y, 0, x, w.star.y, sr); sg.addColorStop(0, '#fffbe0'); sg.addColorStop(1, '#f3bd3c');
    g.fillStyle = sg; g.beginPath();
    for (let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i / 10 * TAU, rr = i % 2 ? sr * .44 : sr; g.lineTo(x + Math.cos(a) * rr, w.star.y + Math.sin(a) * rr); }
    g.closePath(); g.fill();
  },
  // curtains of light: a bright lower hem, rays fading upward, drifting sideways
  aurora(w){
    const { w: aw, h: ah, img, g } = w.au, d = img.data, nz = w.nz, t = w.t;
    for (let x = 0; x < aw; x++){
      const u = x / aw * 6, hem = ah * (.5 + .22 * Math.sin(u * 1.3 + t * .11) + .2 * (nz(u * .7 + t * .04, 3, 2) - .5));
      const power = Math.max(0, nz(u * .9 - t * .05, 8, 3) - .3) * 1.9, ray = .55 + .45 * nz(u * 9 + t * .2, 1, 2);
      for (let y = 0; y < ah; y++){
        const dy = y - hem, v = (dy > 0 ? Math.exp(-dy / 1.6) : Math.exp(dy / (ah * .34))) * power * ray, up = Math.min(1, Math.max(0, -dy / (ah * .5)));
        const i = (y * aw + x) * 4;
        d[i] = 90 + 110 * up; d[i + 1] = 255 - 110 * up; d[i + 2] = 170 + 70 * up; d[i + 3] = Math.min(1, v) * 120;
      }
    }
    g.putImageData(img, 0, 0);
  },
  update(w, dt){
    const { W, H } = w, rnd = w.rnd, t = w.t, g = Living.game;
    w.boost = Math.max(0, w.boost - dt * .4); w.gust = Math.max(0, w.gust - dt * .55);
    const wind = w.wind = 16 * Math.sin(t * .13) + 10 * Math.sin(t * .31 + 1) + w.gust * 420 + w.tense * 90, fall = 1 + w.prog * .7;
    for (const f of w.flakes){
      const sp = (16 + f.z * 62) * fall;
      f.y += sp * dt / H; f.x += (wind * (.25 + f.z * .9) + Math.sin(t * f.f + f.p) * 14 * f.z) * dt / W;
      if (f.y > 1.02){ f.y = -.02; f.x = rnd(); }
      if (f.x > 1.03) f.x -= 1.06; else if (f.x < -.03) f.x += 1.06;
    }
    // smoke from the chimney: puffs that rise, swell, lean with the wind and thin out
    w.smokeT -= dt;
    if (w.smokeT <= 0 && dt){ w.smokeT = .5; w.smoke.push({ x: w.cab.chim[0] + (rnd() - .5) * 4 * w.s, y: w.cab.chim[1], r: 5 * w.s, life: 0, max: 4.2 + rnd() * 1.4, p: rnd() * TAU }); }
    w.smoke = w.smoke.filter(p => {
      p.life += dt; p.y -= (20 - p.life * 2.6) * w.s * dt; p.x += (wind * .16 + Math.sin(t + p.p) * 3) * dt; p.r += 4.4 * w.s * dt;
      return p.life < p.max && !Living.hits({ l: p.x - p.r, r: p.x + p.r, t: p.y - p.r, b: p.y + p.r }, .85);
    });
    w.sparks = w.sparks.filter(p => {
      p.life += dt; p.vy += 90 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      return p.life < p.max && !Living.hits({ l: p.x - 3, r: p.x + 3, t: p.y - 3, b: p.y + 3 }, .85);
    });
    w.powder = w.powder.filter(p => { p.life += dt; p.vy += 150 * dt; p.x += p.vx * dt; p.y += p.vy * dt; return p.life < p.max; });
    // the evening train
    const tr = w.train, L = tr.L = (w.small ? .62 : 1) * 190 * Math.max(.7, Math.min(1.2, H / 760));
    if (isNaN(tr.x)){ tr.wait -= dt; if (tr.wait <= 0){ tr.x = -L * .1; tr.wait = 16 + rnd() * 20; } tr.box = null; }
    else {
      tr.x += dt * L * .24; tr.box = { l: tr.x - L, r: tr.x + 4, t: w.rail - L * .11, b: w.rail + 3 };
      if (Math.floor(tr.x / 9) !== tr.last && dt){ tr.last = Math.floor(tr.x / 9); tr.steam.push({ x: tr.x - L * .035, y: w.rail - L * .1, life: 0, r: L * .013 }); }
      Living.ease(tr, tr.box, dt, 20, .42); if (tr.x > W + L * 1.1){ tr.x = NaN; tr.box = null; }
    }
    tr.steam = tr.steam.filter(p => { p.life += dt; p.y -= 7 * dt; p.x -= 3 * dt; p.r += 5 * dt; return p.life < 2.6; });
    // the reveal's visitor, away over the valley
    const sl = w.sleigh;
    if (sl){
      sl.u += dt / 3.6; const e = sl.u; sl.x = lerp(-W * .16, W * 1.2, e); sl.y = lerp(sl.y0, sl.y1, e) - Math.sin(Math.PI * e) * sl.arc; sl.rot = Math.atan2((sl.y1 - sl.y0) - Math.PI * Math.cos(Math.PI * e) * sl.arc, W * 1.36);
      sl.box = { l: sl.x - sl.L, r: sl.x + 6, t: sl.y - sl.L * .2, b: sl.y + sl.L * .12 };
      if (dt) for (let i = 0; i < 3; i++) w.sparks.push({ x: sl.x - sl.L * (.75 + rnd() * .25), y: sl.y + (rnd() - .3) * sl.L * .1, vx: -30 + rnd() * 20, vy: -30 + rnd() * 30, life: 0, max: .6 + rnd() * 1.1 });
      if (sl.u >= 1 || Living.hits(sl.box, .7)) w.sleigh = null;
    }
    // fireworks for the winner
    if (w.party > .3 && dt){ w.fwT -= dt; if (w.fwT <= 0){ w.fwT = .5 + rnd() * .8; for (let k = 0; k < 8; k++){ const R = H * (.09 + rnd() * .08), x = W * rnd(), y = H * (.08 + rnd() * .45); if (Living.hits({ l: x - R, r: x + R, t: y - R, b: y + R * 1.3 }, .3)) continue; const col = this.BULBS[Math.floor(rnd() * 4)], n = 34; w.fw.push({ x, y, R, col, life: 0, max: 1.7, bits: Array.from({ length: n }, (_, i) => [i / n * TAU + rnd() * .1, .72 + rnd() * .3]) }); Living.say('boom', .25); break; } } }
    w.fw = w.fw.filter(f => (f.life += dt) < f.max);
    // whoever hasn't answered yet slowly disappears under the snow
    for (const a of w.cast){ const on = (g.phase === 'open' || g.phase === 'read') && !a.inn; a.snow = clamp01((a.snow || 0) + (on ? dt * .055 * fall : g.phase === 'lobby' ? dt * .02 : -dt * .5)); if (g.phase === 'lobby') a.snow = Math.min(a.snow, .45); }
    if (dt && !w.calm && !w.auditing && (w.af = (w.af || 0) + 1) % 3 === 0) this.aurora(w);
  },
  answer(w, a){
    if (!a) return;
    const n = 8 + Math.round((a.snow || 0) * 22); a.snow = 0;
    for (let i = 0; i < n; i++) w.powder.push({ x: a.x + (w.rnd() - .5) * a.s * .8, y: a.y - a.s * (1.3 + w.rnd() * .7), vx: (w.rnd() - .5) * 120, vy: -20 - w.rnd() * 90, life: 0, max: .5 + w.rnd() * .6, s: 2 + w.rnd() * 4 });
  },
  flare(w){
    w.boost = 1; w.gust = 1;
    const rnd = w.rnd, s = w.star, { W, H } = w;
    for (let i = 0; i < 26; i++){ const a = rnd() * TAU, v = 40 + rnd() * 110; w.sparks.push({ x: s.x, y: s.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, life: 0, max: .7 + rnd() * .8 }); }
    // a sleigh across the valley, in the lowest lane clear of words (the last page has buttons there)
    if (['podium', 'win'].includes(Living.game.phase)) return;
    const L = Math.max(150, Math.min(290, W * .17)), band = Living.band(H * .4, w.hor + w.gH * .37, L * .3, true);
    if (band){ const y0 = band[1] - L * .1, y1 = Math.max(band[0] + L * .2, y0 - H * .16); w.sleigh = { u: 0, L, y0, y1, arc: Math.min(H * .05, Math.max(0, y1 - band[0] - L * .22)), x: -999, y: y0 }; Living.say('sleigh', 1.2); }
  },
  boxes(w){
    const out = [];
    for (const p of w.smoke) out.push({ name: 'chimney smoke', l: p.x - p.r, r: p.x + p.r, t: p.y - p.r, b: p.y + p.r, a: 1, d: .85 });
    for (const p of w.sparks) out.push({ name: 'star sparks', l: p.x - 3, r: p.x + 3, t: p.y - 3, b: p.y + 3, a: 1, d: .85 });
    if (w.train.box) out.push({ name: 'train', ...w.train.box, a: w.train.alpha, d: .42 });
    if (w.sleigh && w.sleigh.box) out.push({ name: 'sleigh', ...w.sleigh.box, a: 1, d: .7 });
    return out;
  },
  draw(w){
    const { ctx: c, W, H, t } = w, on = w.boost, V = Living, night = sstep(.0, .55, w.prog) * (1 - w.party * .0), dark = .45 + .55 * night;
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    V.at(0); c.drawImage(V.blend('sky', w.sky[0], w.sky[1], night), 0, 0, W, H);
    c.globalCompositeOperation = 'lighter';
    V.at(.04); c.globalAlpha = (.08 + .5 * night) * (1 + on * .5); c.drawImage(w.au.cv, 0, 0, W, w.hor * .8);
    c.fillStyle = '#eef4ff';
    for (const s of w.stars){ c.globalAlpha = (.2 + .7 * (.5 + .5 * Math.sin(t * s.sp + s.p))) * (.3 + .7 * night) * (1 - s.y * (1 - night)); c.fillRect(s.x * W, s.y * w.hor, 1.6, 1.6); }
    // the moon comes up behind the mountains as the evening goes on
    const mr = w.moonR, mx = W * (w.small ? .8 : .905), my = lerp(w.hor - w.gH * .1, H * .27, sstep(.1, .9, w.prog));
    V.at(.08); stamp(c, [190, 206, 255], mx, my, mr * 5.5, .3 * night); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.drawImage(w.moon, mx - mr - 1, my - mr - 1, mr * 2 + 2, mr * 2 + 2);
    V.at(.18); c.drawImage(V.blend('far', w.far[0], w.far[1], night), 0, w.farTop, W, w.far[0].height / w.far[0].width * W);
    this.bursts(w);
    c.globalCompositeOperation = 'source-over';
    V.at(.3); this.snow(w, c, 0, .34); c.globalAlpha = 1;
    V.at(.42); c.drawImage(w.val, 0, w.valTop, W, w.valH);
    // windows come on across the village, a few more each question
    c.globalCompositeOperation = 'lighter';
    const lit = .22 + .8 * w.prog; for (const h of w.town){ const v = sstep(h.at - .05, h.at + .02, lit) * (.82 + .18 * Math.sin(t * 2.3 + h.p)); if (v > .02){ c.globalAlpha = v; c.fillStyle = '#ffd27a'; c.fillRect(h.x - 1.4 * h.s, h.y - 1.6 * h.s, 3 * h.s, 3.4 * h.s); stamp(c, [255, 190, 96], h.x, h.y, 13 * h.s, .7 * v * dark); } }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    this.drawTrain(w, dark);
    V.at(.62); c.globalAlpha = 1; c.drawImage(w.mid, 0, w.midTop, W, w.midH);
    this.drawSleigh(w);
    V.at(.85); c.drawImage(w.near, 0, w.nearTop, W, w.nearH);
    // smoke
    for (const p of w.smoke){ const f = p.life / p.max; stamp(c, mixRgb([255, 206, 196], [206, 216, 240], night), p.x, p.y, p.r * 1.7, Math.sin(Math.min(1, f * 4) * Math.PI / 2) * (1 - f) * .34); }
    c.globalAlpha = 1;
    // what's left of the sun lies pink on the snow; later the whole valley goes blue
    if (night < .99){ V.at(.6); c.globalCompositeOperation = 'soft-light'; const gl = c.createLinearGradient(0, w.hor - w.gH * .8, 0, H); gl.addColorStop(0, 'rgba(255,120,90,0)'); gl.addColorStop(.42, `rgba(255,120,90,${(.7 * (1 - night)).toFixed(3)})`); gl.addColorStop(1, `rgba(196,96,190,${(.6 * (1 - night)).toFixed(3)})`); c.fillStyle = gl; c.fillRect(-20, w.hor - w.gH * .8, W + 40, H); c.globalCompositeOperation = 'source-over'; }
    if (night > .01){ V.at(.6); c.globalCompositeOperation = 'multiply'; const dk = c.createLinearGradient(0, w.hor - w.gH * .2, 0, w.hor + w.gH * .15); dk.addColorStop(0, '#ffffff'); dk.addColorStop(1, rgba(mixRgb([255, 255, 255], [124, 150, 226], night * .36))); c.fillStyle = dk; c.fillRect(-20, w.hor - w.gH * .2, W + 40, H); c.globalCompositeOperation = 'source-over'; }
    // light: the window on the snow, the tree's lights and star, the string overhead
    V.at(.85); c.globalCompositeOperation = 'lighter';
    const cab = w.cab, fl = (.82 + .1 * Math.sin(t * 7.3) + .08 * Math.sin(t * 12.1 + 1)) * dark;
    stamp(c, [255, 190, 96], cab.win[0], cab.win[1], 64 * cab.s, (.5 + on * .4) * fl);
    c.save(); c.translate(cab.win[0] - 6 * cab.s, cab.base + 12 * cab.s); c.scale(1.5, .3); stamp(c, [255, 184, 90], 0, 0, 70 * cab.s, (.5 + on * .3) * fl); c.restore();
    for (const b of w.treeLights){ const tw = Math.min(1, .45 + .4 * Math.sin(t * 1.7 + b.p) + .25 * Math.sin(t * .6 + b.i) + on); stamp(c, b.col, b.x, b.y, 9 + 5 * tw, .75 * tw); }
    stamp(c, [255, 226, 130], w.star.x, w.star.y, w.star.r * (3.4 + Math.sin(t * 2.3) * .5 + on * 3), .6 + on * .4);
    for (const p of w.sparks) stamp(c, [255, 232, 150], p.x, p.y, 5, 1 - p.life / p.max);
    for (const g of w.glints){ const v = Math.max(0, Math.sin(t * g.sp + g.p)) ** 6; if (v > .03){ c.globalAlpha = v; c.fillStyle = '#ffffff'; c.fillRect(g.x - 2.5, g.y - .4, 5, .8); c.fillRect(g.x - .4, g.y - 2.5, .8, 5); } }
    c.globalCompositeOperation = 'source-over';
    V.at(.8); this.snow(w, c, .34, .78);
    c.globalAlpha = 1;
    V.people();
    V.at(1); c.fillStyle = '#f7faff'; for (const p of w.powder){ c.globalAlpha = 1 - p.life / p.max; c.beginPath(); c.arc(p.x, p.y, p.s, 0, TAU); c.fill(); }
    V.at(1.1); c.globalAlpha = 1;
    c.drawImage(w.top, -40, -6, W + 80, w.topH);
    c.globalCompositeOperation = 'lighter';
    for (const b of w.lights){
      // a slow chase along the wire, each bulb with a flicker of its own
      const tw = Math.min(1, .5 + .32 * Math.sin(t * 1.3 - b.i * .9) + .16 * Math.sin(t * 3.1 + b.p) + on + w.party);
      stamp(c, b.col, b.x, b.y - 6, 12 + 10 * tw + on * 10, .2 + .6 * tw);
    }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  },
  bursts(w){
    const c = w.ctx; if (!w.fw.length) return; c.globalCompositeOperation = 'lighter';
    for (const f of w.fw){
      const u = f.life / f.max, e = 1 - Math.pow(1 - Math.min(1, u * 1.5), 3), a = Math.pow(1 - u, 1.2); stamp(c, f.col, f.x, f.y, f.R * 1.5, .35 * a);
      for (const [an, sp] of f.bits){ const x = f.x + Math.cos(an) * f.R * e * sp, y = f.y + Math.sin(an) * f.R * e * sp + u * u * f.R * .5, x0 = f.x + Math.cos(an) * f.R * e * sp * .74, y0 = f.y + Math.sin(an) * f.R * e * sp * .74 + u * u * f.R * .3; c.globalAlpha = a * .8; c.strokeStyle = rgba(mixRgb(f.col, [255, 255, 255], .4)); c.lineWidth = 1.5; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x, y); c.stroke(); stamp(c, f.col, x, y, 6, a); }
    }
    c.globalAlpha = 1;
  },
  drawTrain(w, dark){
    const tr = w.train, c = w.ctx; Living.at(.42);
    for (const p of tr.steam){ const f = p.life / 2.6; stamp(c, [232, 236, 250], p.x, p.y, p.r * 1.8, (1 - f) * .5 * (tr.box ? tr.alpha : 1 - f)); }
    if (!tr.box || tr.alpha < .02) { c.globalAlpha = 1; return; }
    const u = tr.L / 190, y = w.rail; c.globalAlpha = tr.alpha; c.save(); c.translate(tr.x, y); c.scale(u, u);
    for (let i = 0; i < 6; i++){
      const x = -36 - i * 26; c.fillStyle = ['#7a2436', '#2f4f6e'][i % 2]; c.beginPath(); c.roundRect(x, -14, 24, 12, 2); c.fill(); c.fillStyle = '#eef3ff'; c.beginPath(); c.roundRect(x - .5, -15.6, 25, 2.8, 1.4); c.fill(); c.fillStyle = '#171a2c'; c.fillRect(x + 23, -5, 4, 1.6); c.fillRect(x + 3, -2, 5, 2); c.fillRect(x + 16, -2, 5, 2);
      c.fillStyle = '#ffd88a'; for (let j = 0; j < 4; j++) c.fillRect(x + 2.4 + j * 5.2, -11, 3.6, 4);
    }
    c.fillStyle = '#1f2338'; c.beginPath(); c.roundRect(-10 - 22, -17, 11, 15, 1.5); c.fill(); c.beginPath(); c.roundRect(-24, -12, 22, 10, 3); c.fill(); c.fillRect(-9, -18, 4, 7); c.fillRect(-10.4, -19, 6.8, 2); c.fillStyle = '#eef3ff'; c.fillRect(-33, -18.4, 13, 2.2); c.fillStyle = '#ffd88a'; c.fillRect(-29.5, -14, 5.5, 4.4); c.fillStyle = '#0c0e1c'; for (const x of [-28, -20, -13, -6]){ c.beginPath(); c.arc(x, -1.6, 2.6, 0, TAU); c.fill(); }
    c.restore(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) stamp(c, [255, 196, 110], tr.x - (24 + 26 * i) * u, y - 7 * u, 22 * u, .34 * dark * tr.alpha);
    c.globalAlpha = .34 * dark * tr.alpha; const bm = c.createLinearGradient(tr.x, 0, tr.x + 90 * u, 0); bm.addColorStop(0, 'rgba(255,240,196,.9)'); bm.addColorStop(1, 'rgba(255,240,196,0)'); c.fillStyle = bm; c.beginPath(); c.moveTo(tr.x - 2, y - 9 * u); c.lineTo(tr.x + 90 * u, y - 19 * u); c.lineTo(tr.x + 90 * u, y + 5 * u); c.fill();
    stamp(c, [255, 244, 210], tr.x - 1, y - 8 * u, 9 * u, .9 * tr.alpha); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  },
  drawSleigh(w){
    const s = w.sleigh, c = w.ctx; if (!s || !s.box) return; Living.at(.7);
    c.save(); c.translate(s.x, s.y); c.rotate(s.rot); c.scale(s.L / 200, s.L / 200); c.lineCap = c.lineJoin = 'round';
    const ink = '#1a1730', rim = 'rgba(255,226,180,.75)';
    // reindeer two by two, galloping
    for (let i = 0; i < 3; i++) for (const back of [1, 0]){
      const x = -14 - i * 34 - back * 5, y = -8 - back * 2.4, p = w.t * 11 + i * 1.1 + back * .7; c.globalAlpha = back ? .75 : 1; c.save(); c.translate(x, y); c.rotate(Math.sin(p) * .05);
      c.strokeStyle = ink; c.lineWidth = 2; for (const [lx, q] of [[7, 0], [5, .8], [-7, Math.PI], [-9, Math.PI + .8]]){ const a = Math.sin(p + q) * .95; c.beginPath(); c.moveTo(lx, 3); c.lineTo(lx + Math.sin(a) * 6, 8); c.lineTo(lx + Math.sin(a) * 6 + Math.sin(a * 1.3 - .5) * 6, 13); c.stroke(); }
      c.fillStyle = ink; c.beginPath(); c.ellipse(-1, 0, 11, 5, -.06, 0, TAU); c.fill(); c.beginPath(); c.moveTo(6, -3); c.quadraticCurveTo(10, -8, 11, -13); c.lineTo(16, -11.5); c.quadraticCurveTo(14, -4, 9, 3); c.fill(); c.beginPath(); c.ellipse(16, -13, 5, 2.6, .28, 0, TAU); c.fill();
      c.lineWidth = 1.1; c.beginPath(); c.moveTo(12, -14); c.quadraticCurveTo(9, -20, 5, -21); c.moveTo(10.4, -17.6); c.lineTo(12.4, -22); c.moveTo(12.6, -14.6); c.quadraticCurveTo(13, -20, 17, -23); c.moveTo(13.6, -19); c.lineTo(11.6, -24); c.stroke(); c.beginPath(); c.moveTo(-11, -3); c.lineTo(-14, -6); c.stroke();
      c.strokeStyle = rim; c.lineWidth = .9; c.beginPath(); c.moveTo(-10, -4); c.quadraticCurveTo(0, -6.4, 7, -4); c.stroke(); if (!i && !back){ c.fillStyle = '#ff5548'; c.beginPath(); c.arc(21, -12, 1.8, 0, TAU); c.fill(); c.globalCompositeOperation = 'lighter'; stamp(c, [255, 80, 64], 21, -12, 11, .8); c.globalCompositeOperation = 'source-over'; } c.restore();
    }
    c.globalAlpha = 1; c.strokeStyle = 'rgba(255,214,130,.8)'; c.lineWidth = .9; c.beginPath(); c.moveTo(-6, -9); c.quadraticCurveTo(-70, -2, -132, -7); c.stroke();
    // the sleigh, its driver and a sack
    c.fillStyle = '#5c3d2a'; c.beginPath(); c.arc(-180, -15, 10, 0, TAU); c.fill(); c.fillStyle = '#7a5236'; c.beginPath(); c.arc(-176, -20, 6, 0, TAU); c.fill();
    c.fillStyle = '#c62f3a'; c.beginPath(); c.moveTo(-160, -8); c.quadraticCurveTo(-164, -24, -154, -26); c.quadraticCurveTo(-144, -24, -145, -8); c.fill(); c.strokeStyle = '#c62f3a'; c.lineWidth = 4; c.beginPath(); c.moveTo(-151, -20); c.lineTo(-139, -16); c.stroke(); c.fillStyle = '#f3d3bd'; c.beginPath(); c.arc(-152, -29, 4, 0, TAU); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(-151, -26.4, 3.6, 0, Math.PI); c.fill(); c.fillStyle = '#c62f3a'; c.beginPath(); c.moveTo(-156.4, -31); c.quadraticCurveTo(-155, -39, -163, -37); c.lineTo(-147.6, -31.6); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-163, -36.6, 1.8, 0, TAU); c.fill(); c.fillRect(-157, -32.4, 10, 2.2);
    const b = c.createLinearGradient(0, -20, 0, 2); b.addColorStop(0, '#d8483f'); b.addColorStop(1, '#6d1826'); c.fillStyle = b; c.beginPath(); c.moveTo(-194, -22); c.quadraticCurveTo(-198, 0, -182, 0); c.lineTo(-146, 0); c.quadraticCurveTo(-132, -1, -130, -14); c.quadraticCurveTo(-138, -8, -148, -9); c.lineTo(-182, -9); c.quadraticCurveTo(-190, -10, -194, -22); c.fill();
    c.strokeStyle = '#ffd06a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-194, -22); c.quadraticCurveTo(-190, -10, -182, -9); c.lineTo(-148, -9); c.quadraticCurveTo(-138, -8, -130, -14); c.moveTo(-194, 6); c.lineTo(-138, 6); c.quadraticCurveTo(-124, 5, -128, -4); c.moveTo(-184, 0); c.lineTo(-184, 6); c.moveTo(-152, 0); c.lineTo(-152, 6); c.stroke();
    c.restore(); c.globalAlpha = 1;
  },
  // flakes between two depths: far ones are specks, near ones soft and large
  snow(w, c, z0, z1){
    const { W, H } = w, near = z0 > .7, streak = w.gust * 26 + w.tense * 8;
    if (near){
      for (const f of w.flakes) if (f.z >= z0 && f.z < z1 && (!w.small || f.p > 2)) stamp(c, [244, 249, 255], f.x * W, f.y * H, 3.4 + (f.z - .78) * 40, .5);
      return;
    }
    c.fillStyle = '#f2f6ff'; c.globalAlpha = z0 ? .85 : .55;
    c.beginPath();
    for (const f of w.flakes){
      if (f.z < z0 || f.z >= z1) continue;
      const s = .9 + f.z * 2.6, x = f.x * W, y = f.y * H;
      if (streak > 1){ c.moveTo(x, y); c.lineTo(x + s, y + s * .4); c.lineTo(x - streak * f.z, y - streak * .12 * f.z); }
      else { c.moveTo(x + s / 2, y); c.arc(x, y, s / 2, 0, TAU); }
    }
    c.fill();
  },

  // ── The players: snow-people ──
  stage(w){ const s = w.small ? 46 : Math.max(28, Math.min(76, w.H * .064)); return { s, y: w.H - s * .4, x0: w.small ? 60 : Math.max(96, w.W * .085), tall: 1.95 }; },
  actor(w, c, a){
    const s = a.s, t = w.t, k = s / 50, side = a.seed % 2 ? 1 : -1, i = w.team.indexOf(a.col), col = a.col, melt = a.sag, sq = 1 - .46 * melt, wd = 1 + .22 * melt, sway = Math.sin(t * 1.3 + a.p) * .025 + a.joy * Math.sin(t * 9 + a.p) * .06, land = a.hop < .02 && a.hv < 0 ? .06 : 0;
    c.translate(a.x, a.y - a.hop * s); c.scale(k, k);
    c.fillStyle = 'rgba(70,96,170,.34)'; c.beginPath(); c.ellipse(4, a.hop * 50 + 1, 25 * wd, 5, 0, 0, TAU); c.fill();
    if (melt > .03){ c.globalAlpha = a.show * melt; const pd = c.createRadialGradient(0, 1, 4, 0, 1, 40); pd.addColorStop(0, 'rgba(196,224,255,.95)'); pd.addColorStop(1, 'rgba(150,196,250,.15)'); c.fillStyle = pd; c.beginPath(); c.ellipse(side * 3, 2, 38 * melt, 6.5, 0, 0, TAU); c.fill(); c.globalAlpha = a.show; }
    c.rotate(sway + melt * .1 * side);
    c.save(); c.scale(wd, sq - land);
    c.drawImage(Living.sprite('snowbody', 60, 66, g => {
      g.translate(30, 62); const ball = (y, r) => { const q = g.createRadialGradient(-r * .4, y - r * .45, r * .08, 0, y, r * 1.06); q.addColorStop(0, '#ffffff'); q.addColorStop(.55, '#e6eefc'); q.addColorStop(1, '#8fa8da'); g.fillStyle = q; g.beginPath(); g.arc(0, y, r, 0, TAU); g.fill(); };
      ball(-18.5, 21); g.fillStyle = 'rgba(120,146,210,.35)'; g.beginPath(); g.ellipse(0, -34, 12, 3, 0, 0, TAU); g.fill(); ball(-43, 15.5);
      g.fillStyle = '#1d2030'; for (const y of [-47, -39.6, -25]){ g.beginPath(); g.arc(1, y, 2, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(.4, y - .7, .6, 0, TAU); g.fill(); g.fillStyle = '#1d2030'; }
    }, 3), -30, -62, 60, 66);
    c.restore();
    // twig arms and mittens
    const base = -43 * sq; c.lineCap = 'round';
    for (const d of [-1, 1]){
      const wv = Math.sin(t * 1.4 + a.p + d) * 2, hx = d * lerp(lerp(30, 27 + Math.sin(t * 10 + d + a.p) * 4, a.joy), 27, melt), hy = base + lerp(lerp(-8 + wv, -33, a.joy), 12, melt), sx = d * 13;
      c.strokeStyle = '#4a3324'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(sx, base - 1); c.quadraticCurveTo(lerp(sx, hx, .6), lerp(base, hy, .4) + 2, hx, hy); c.stroke(); c.lineWidth = 1.7; c.beginPath(); c.moveTo(lerp(sx, hx, .66), lerp(base, hy, .55)); c.lineTo(lerp(sx, hx, .66) + d * 3, lerp(base, hy, .55) - 6); c.stroke();
      c.fillStyle = rgba(col); c.beginPath(); c.arc(hx, hy, 5, 0, TAU); c.fill(); c.fillStyle = rgba(mixRgb(col, [255, 255, 255], .55)); c.beginPath(); c.arc(hx - d * 2.4, hy + 3, 2.4, 0, TAU); c.fill();
    }
    // the head, then the scarf round the neck with its end in the wind
    const hy = lerp(-74, -50, melt), blow = clamp01(.35 + w.wind / 120) * 1.2;
    Living.face(c, a, 0, hy, 43, melt * .22 * side + sway);
    const sc = rgba(col), sh = rgba(mixRgb(col, [20, 16, 50], .32)); c.strokeStyle = sh; c.lineWidth = 8.6; c.beginPath(); c.moveTo(-13, hy + 19); c.quadraticCurveTo(0, hy + 26, 13, hy + 19); c.stroke(); c.strokeStyle = sc; c.lineWidth = 7; c.stroke();
    const fx = 12 + 19 * blow, fy = hy + 34 - 15 * blow + Math.sin(t * 6 + a.p) * 2.4 * blow; c.strokeStyle = sh; c.lineWidth = 8; c.lineCap = 'butt'; c.beginPath(); c.moveTo(8, hy + 21); c.quadraticCurveTo(14 + 5 * blow, hy + 30 - 5 * blow + Math.sin(t * 5 + a.p) * 2, fx, fy); c.stroke(); c.strokeStyle = sc; c.lineWidth = 6.4; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.7; c.beginPath(); for (const u of [.42, .7]){ const x = lerp(8, fx, u), y = lerp(hy + 21, fy, u) + (1 - blow) * 2; c.moveTo(x - 3 * (1 - blow), y - 3.4); c.lineTo(x + 3 * (1 - blow), y + 3.4); } c.stroke();
    // the snow that has settled while they think
    if (a.snow > .04){ const v = a.snow, w0 = 15 + 5 * v, h = 3 + 11 * v; c.save(); c.translate(0, hy - 17); c.fillStyle = '#c3d3f2'; c.beginPath(); c.moveTo(-w0, 5); c.bezierCurveTo(-w0, -h * .6 + 1.5, -w0 * .5, -h + 1.5, 1, -h + 1.5); c.bezierCurveTo(w0 * .6, -h + 1.5, w0, -h * .5, w0, 5); c.quadraticCurveTo(w0 * .5, 1, 0, 4.6); c.quadraticCurveTo(-w0 * .5, 1, -w0, 5); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-w0, 3.4); c.bezierCurveTo(-w0, -h * .6, -w0 * .5, -h, 0, -h); c.bezierCurveTo(w0 * .5, -h, w0 * .9, -h * .6, w0 * .92, 2); c.quadraticCurveTo(w0 * .4, -2, -1, 2.4); c.quadraticCurveTo(-w0 * .5, -1, -w0, 3.4); c.fill(); c.restore(); }
    a.fx = a.x; a.fy = a.y - a.hop * s + hy * k; a.fs = s * .9; a.cap = .8 + (a.snow || 0) * .3;
  },

  // ── In front of the screen ──
  front(w, f){
    const { W, H, t } = w, V = Living;
    // snow banked up against the glass, a little higher every question
    const q = Math.max(.7, Math.min(1.5, H / 760)), up = (w.small ? 9 : 13 + 20 * w.prog) * q, bank = (o, h, col) => { f.fillStyle = col; f.beginPath(); f.moveTo(-40, H + 40); for (let x = -40; x <= W + 40; x += 24) f.lineTo(x, H - h * (.3 + .75 * w.nz(x * .006 + o, o, 2) + .9 * Math.pow(Math.abs(x / W * 2 - 1), 4))); f.lineTo(W + 40, H + 40); f.fill(); };
    V.at(1.2, f); f.globalAlpha = 1; bank(3, up * 1.5, 'rgba(170,192,236,.85)'); bank(11, up, '#eef4ff');
    if (!w.small){
      // a snowy bough across each top corner, and what hangs from it
      const bough = Living.sprite('bough', 260, 190, g => {
        const r = sceneRand(66); g.lineCap = 'round';
        const br = (x0, y0, x1, y1, n) => { for (let i = 0; i < n; i++){ const u = i / n, x = lerp(x0, x1, u) + Math.sin(u * 3) * 6, y = lerp(y0, y1, u) + u * u * 14, a = Math.atan2(y1 - y0, x1 - x0), L = 24 * (1 - u * .55) + r() * 7; for (const d of [-1, 1]){ const b = a + d * (.75 + r() * .4); g.strokeStyle = rgba(mixRgb([16, 58, 48], [52, 118, 88], r())); g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b) * L, y + Math.sin(b) * L); g.stroke(); } } g.strokeStyle = 'rgba(238,244,255,.95)'; g.lineWidth = 7; g.beginPath(); for (let i = 1; i < 12; i++){ const u = i / 13, x = lerp(x0, x1, u) + Math.sin(u * 3) * 6, y = lerp(y0, y1, u) + u * u * 14 - 6; if (r() < .8){ g.moveTo(x - 6, y); g.lineTo(x + 5 + r() * 5, y + 2 - r() * 3); } } g.stroke(); };
        br(-10, 34, 214, 62, 46); br(-10, 70, 150, 128, 34); br(-10, 96, 74, 168, 22); br(20, -6, 246, 14, 40);
      }, .9), ball = Living.sprite('bauble', 60, 84, g => { const b = Living.w.c[2]; g.strokeStyle = '#e9d9a8'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(30, 0); g.lineTo(30, 24); g.stroke(); g.fillStyle = '#d9b75c'; g.fillRect(25, 22, 10, 7); const m = g.createRadialGradient(20, 42, 3, 30, 52, 27); m.addColorStop(0, '#ffffff'); m.addColorStop(.25, rgba(mixRgb(b, [255, 255, 255], .3))); m.addColorStop(.7, rgba(b)); m.addColorStop(1, rgba(mixRgb(b, [20, 0, 30], .6))); g.fillStyle = m; g.beginPath(); g.arc(30, 54, 25, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,240,200,.75)'; g.lineWidth = 2.4; g.beginPath(); g.ellipse(30, 54, 24.6, 7, 0, .1, Math.PI - .1); g.stroke(); g.fillStyle = 'rgba(255,214,120,.8)'; g.fillRect(16, 40, 6, 8); }, 1.4);
      for (const d of [1, -1]){
        const dp = 1.55, s0 = w.cam; V.at(dp, f); f.save(); if (d < 0){ f.translate(W, 0); f.scale(-1, 1); } f.scale(q, q); f.rotate(Math.sin(t * .5 + d) * .012 + w.gust * .05 * Math.sin(t * 17)); f.globalAlpha = 1; f.drawImage(bough, -22, -20, 260, 190);
        f.save(); f.translate(d > 0 ? 96 : 128, d > 0 ? 92 : 46); f.rotate(Math.sin(t * .9 + d) * .07 + w.gust * .25 * Math.sin(t * 6)); f.drawImage(ball, -22, -2, 44, 62); f.restore(); f.restore();
      }
    }
    // and snow right in front of your nose
    V.at(1.7, f); this.snow(w, f, .78, 1.01);
    if (w.frost && w.prog > .05){ f.setTransform(w.dpr, 0, 0, w.dpr, 0, 0); f.globalAlpha = .3 * w.prog; f.drawImage(w.frost, 0, 0, W, H); }
    f.globalAlpha = 1;
  },
  // Snow builds along the top of an answer while people think, icicles
  // grow beneath it, and the right one lights up
  decor(w, f, t){
    const T = w.t, r = sceneRand(t.seed), grow = 1 - Math.exp(-t.age / 7), z = w.small ? .75 : 1, room = Math.max(5, Math.min(t.room - 1, 22 * z)), th = Math.min(room, (5 + 13 * grow + 5 * w.prog) * z), n = Math.max(6, Math.round(t.w / 34));
    const y = u => { const e = Math.min(1, Math.min(u, 1 - u) * n * .8); return t.t - th * (.42 + .58 * Math.abs(Math.sin(u * 9.1 + t.seed) * .5 + Math.sin(u * 23 + t.seed * 2) * .28 + .3)) * Math.sqrt(e); };
    const cap = (dy, under) => { f.beginPath(); f.moveTo(t.l - 2, t.t + 4 + dy); for (let i = 0; i <= n * 3; i++){ const u = i / (n * 3); f.lineTo(lerp(t.l - 2, t.r + 2, u), y(u) + dy); } f.quadraticCurveTo(t.r + 4, t.t + 5 + dy, t.r - 3, t.t + 5 + dy); for (let i = n; i > 0; i--){ const x1 = lerp(t.l, t.r, (i - 1) / n), x0 = lerp(t.l, t.r, i / n), dip = under * (3 + 5 * ((i * 7 + t.seed) % 5) / 5) * z; f.quadraticCurveTo((x0 + x1) / 2, t.t + 1 + dip + dy, i === 1 ? t.l - 1 : x1, t.t + 2 + dy); } f.closePath(); };
    f.fillStyle = 'rgba(94,122,190,.5)'; cap(2.4, 1.2); f.fill();
    const g = f.createLinearGradient(0, t.t - th, 0, t.t + 6); g.addColorStop(0, '#ffffff'); g.addColorStop(.7, '#e8f0ff'); g.addColorStop(1, '#b7cbf0'); f.fillStyle = g; cap(0, 1); f.fill();
    // icicles
    const m = Math.round(t.w / 62), ig = f.createLinearGradient(0, t.b - 2, 0, t.b + 16 * z); ig.addColorStop(0, 'rgba(244,250,255,.95)'); ig.addColorStop(1, 'rgba(150,196,255,.35)'); f.fillStyle = ig; f.beginPath();
    for (let i = 0; i < m; i++){ const x = lerp(t.l + 16, t.r - 16, (i + r() * .8) / m), L = (3 + r() * 13) * grow * z, b = (1.6 + r() * 1.8) * z; f.moveTo(x - b, t.b - 1); f.lineTo(x + b, t.b - 1); f.lineTo(x + .4, t.b - 1 + L); f.closePath(); } f.fill();
    if (t.win || t.kind === 'card'){          // a string of lights
      const k = Math.round(t.w / 30); f.strokeStyle = 'rgba(20,30,44,.8)'; f.lineWidth = 1.4; f.beginPath(); for (let i = 0; i <= k; i++){ const x = lerp(t.l + 4, t.r - 4, i / k); i ? f.quadraticCurveTo(x - t.w / k / 2, t.b + 9, x, t.b + 1) : f.moveTo(x, t.b + 1); } f.stroke();
      for (let i = 0; i < k; i++){ const x = lerp(t.l + 4, t.r - 4, (i + .5) / k), col = this.BULBS[i % 4], v = .5 + .5 * Math.sin(T * 5 - i * .9); f.fillStyle = rgba(mixRgb(col, [255, 255, 255], .3)); f.beginPath(); f.ellipse(x, t.b + 8, 3, 4, 0, 0, TAU); f.fill(); f.save(); f.globalCompositeOperation = 'lighter'; stamp(f, col, x, t.b + 8, 9 + 8 * v, .35 + .55 * v); f.restore(); }
    }
  },
  critter(w, f, k, s){       // a robin
    const u = s / 26, T = w.T, fly = k.hop > 0, hop = k.moving && !fly ? Math.abs(Math.sin(k.p * .9)) * 4 : k.joy ? Math.abs(Math.sin(k.p)) * 7 : 0, peck = !k.moving && Math.sin(T * 1.7) > .8 ? .5 : 0;
    f.translate(k.x, k.y - 4 - hop); f.scale(u * k.dir, u); f.rotate(peck - (fly ? .2 : 0)); f.lineCap = 'round';
    f.strokeStyle = '#5b3a24'; f.lineWidth = 1.3; if (!fly){ f.beginPath(); f.moveTo(-1.5, -5); f.lineTo(-2, 0); f.lineTo(1, 0); f.moveTo(2.4, -5); f.lineTo(2, 0); f.lineTo(5, 0); f.stroke(); }
    f.fillStyle = '#6b4a34'; f.beginPath(); f.moveTo(-7, -12); f.lineTo(-17, -10 - (fly ? 3 : 0)); f.lineTo(-16, -7); f.lineTo(-6, -7); f.fill();
    const b = f.createLinearGradient(0, -22, 0, -3); b.addColorStop(0, '#8a6248'); b.addColorStop(1, '#5f4230'); f.fillStyle = b; f.beginPath(); f.ellipse(0, -11, 9.4, 7.8, -.25, 0, TAU); f.fill(); f.beginPath(); f.arc(5.4, -18, 6, 0, TAU); f.fill();
    f.fillStyle = '#f5efe6'; f.beginPath(); f.ellipse(1.4, -6.6, 6.4, 3.6, -.2, 0, TAU); f.fill(); f.fillStyle = '#f0662c'; f.beginPath(); f.ellipse(5.4, -12.4, 5.6, 6.2, -.3, 0, TAU); f.fill(); f.beginPath(); f.ellipse(8.2, -17.4, 3.4, 3.6, 0, 0, TAU); f.fill();
    f.fillStyle = '#f2b13c'; f.beginPath(); f.moveTo(11, -19.4); f.lineTo(15.4, -17.8); f.lineTo(11, -16.6); f.fill(); f.fillStyle = '#120c0a'; f.beginPath(); f.arc(7.6, -19.4, 1.25, 0, TAU); f.fill(); f.fillStyle = '#fff'; f.beginPath(); f.arc(8, -19.8, .45, 0, TAU); f.fill();
    f.fillStyle = '#4d3423'; if (fly){ const fl = Math.sin(T * 38); f.beginPath(); f.moveTo(2, -14); f.quadraticCurveTo(-6, -14 - fl * 16, -13, -13 - fl * 13); f.quadraticCurveTo(-6, -8, 1, -9); f.fill(); } else { f.beginPath(); f.ellipse(-3.4, -11, 6.4, 3.8, .35, 0, TAU); f.fill(); }
  },
  // the cold comes in at the edges of the glass
  tension(w, f, k){
    const { W, H } = w; if (!w.frost) return;
    const s = lerp(1.5, 1.0, sstep(0, 1, k)); f.globalAlpha = clamp01(k * 1.15); f.translate(W / 2, H / 2); f.scale(s, s); f.drawImage(w.frost, -W / 2, -H / 2, W, H);
  },
  // a blizzard goes through
  SWEEP: [.6, .7],
  sweep(w, f, u){
    const { W, H } = w, e = v => v * v * (3 - 2 * v), x1 = lerp(-W * .32, W * 1.34, e(Math.min(1, u * 2))), x0 = lerp(-W * .34, W * 1.36, e(Math.max(0, u * 2 - 1))), P = Math.max(W, H) * .17;
    const g = f.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#c9d8f6'); g.addColorStop(.6, '#eaf1ff'); g.addColorStop(1, '#ffffff');
    f.fillStyle = g; f.fillRect(x0, 0, Math.max(0, x1 - x0), H);
    const puff = Living.sprite('gale', 96, 96, q => { const m = q.createRadialGradient(48, 48, 6, 48, 48, 47); m.addColorStop(0, 'rgba(246,250,255,1)'); m.addColorStop(.55, 'rgba(236,244,255,.85)'); m.addColorStop(1, 'rgba(226,238,255,0)'); q.fillStyle = m; q.fillRect(0, 0, 96, 96); }, 1);
    for (const p of w.puffs){ const R = P * p.r; for (const [x, d] of [[x1, 1], [x0, -1]]){ if (d < 0 && u < .5) continue; const px = x + d * (p.x - .42) * P * 1.5, py = p.y * H * 1.1 - H * .05 + Math.sin(u * 7 + p.o * 9) * 20; f.drawImage(puff, px - R, py - R, R * 2, R * 2); } }
    f.strokeStyle = 'rgba(255,255,255,.75)'; f.lineCap = 'round';
    for (const p of w.puffs){ const x = x0 + ((p.o * 1.7 + u * 3.1) % 1.25 - .12) * (x1 - x0 + W * .3), y = p.y * H; f.lineWidth = 1 + p.r * 2; f.beginPath(); f.moveTo(x, y); f.lineTo(x - 70 - p.r * 90, y - 18 * p.r); f.stroke(); }
    f.fillStyle = 'rgba(126,152,214,.4)'; for (const p of w.puffs){ const x = x0 + ((p.x * 1.3 + u * 2.4 + p.o) % 1.1 - .05) * (x1 - x0), y = ((p.o * 7) % 1) * H; f.beginPath(); f.arc(x, y, 1.5 + p.r * 2, 0, TAU); f.fill(); }
  }
};
/* Winter: presents under the tree, and a podium sawn out of the frozen lake */
SKINS.winter = {
  // a satin ribbon tied in a bow, r wide each way
  bow(g, x, y, r, col, loose){
    const B = Brush, lo = B.shade(col, -.42), hi = B.shade(col, .42);
    const tail = d => { const p = new Path2D(); p.moveTo(x, y); p.quadraticCurveTo(x + d * r * .35, y + r * .35, x + d * r * .62, y + r * (loose ? 1.2 : .95)); p.lineTo(x + d * r * .74, y + r * (loose ? .95 : .74)); p.lineTo(x + d * r * .98, y + r * (loose ? 1.02 : .78)); p.quadraticCurveTo(x + d * r * .62, y + r * .2, x, y - r * .06); p.closePath(); return p; };
    for (const d of [-1, 1]) B.drop(g, tail(d), B.grad(g, x, y, x + d * r, y + r, [0, lo], [.4, col], [.7, hi], [1, col]), 'rgba(10,10,40,.45)', r * .14, 0, r * .08);
    if (!loose) for (const d of [-1, 1]){
      const p = new Path2D(); p.moveTo(x, y); p.bezierCurveTo(x + d * r * .3, y - r * .82, x + d * r * 1.18, y - r * .86, x + d * r * 1.1, y - r * .1); p.bezierCurveTo(x + d * r * 1.06, y + r * .4, x + d * r * .4, y + r * .24, x, y); p.closePath();
      B.drop(g, p, B.grad(g, x, y - r * .6, x + d * r * .6, y + r * .4, [0, hi], [.4, col], [1, lo]), 'rgba(10,10,40,.45)', r * .16, 0, r * .1);
      const inn = new Path2D(); inn.moveTo(x + d * r * .2, y - r * .1); inn.bezierCurveTo(x + d * r * .42, y - r * .56, x + d * r * .92, y - r * .56, x + d * r * .88, y - r * .14); inn.bezierCurveTo(x + d * r * .8, y + r * .16, x + d * r * .42, y + r * .06, x + d * r * .2, y - r * .1); g.fillStyle = B.grad(g, x + d * r * .2, y, x + d * r, y, [0, B.shade(col, -.66)], [1, B.shade(col, -.2)]); g.fill(inn);
      g.strokeStyle = rgba(hi, .8); g.lineWidth = r * .05; g.beginPath(); g.moveTo(x + d * r * .18, y - r * .3); g.quadraticCurveTo(x + d * r * .6, y - r * .82, x + d * r * 1, y - r * .42); g.stroke();
    }
    B.drop(g, B.round(x - r * .2, y - r * .2, r * .4, r * .38, r * .13), B.grad(g, x - r * .2, 0, x + r * .2, 0, [0, lo], [.4, hi], [1, lo]), 'rgba(10,10,40,.5)', r * .1, 0, r * .05);
  },
  flake(g, x, y, r, rot = 0){ g.beginPath(); for (let i = 0; i < 6; i++){ const a = rot + i * Math.PI / 3, c = Math.cos(a), n = Math.sin(a); g.moveTo(x, y); g.lineTo(x + c * r, y + n * r); for (const k of [.5, .78]) for (const d of [-1, 1]){ g.moveTo(x + c * r * k, y + n * r * k); g.lineTo(x + c * r * k + Math.cos(a + d * .95) * r * .3, y + n * r * k + Math.sin(a + d * .95) * r * .3); } } g.stroke(); },
  tile(g, s){
    const B = Brush, q = sceneRand(s.seed), { w, h, u, c, cols } = s, win = s.state === 'win', dim = s.state === 'dim', big = s.kind === 'banner', paper = s.on(dim ? mixRgb(c, [17, 26, 52], .72) : c, big ? 9 : 7), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), gold = [246, 200, 92];
    let rib = far(c, gold) > 130 ? gold : [206, 48, 62]; if (dim) rib = mixRgb(rib, [24, 30, 56], .66);
    const L = 15 * u, bx = B.round(2.5 * u, L - 3 * u, w - 5 * u, h - L + 1 * u, [1 * u, 1 * u, 4 * u, 4 * u]), up = win ? 2.5 * u : 0, lid = B.round(-1.5 * u, 0, w + 3 * u, L, 3.4 * u), rx = big ? w / 2 : w - s.fit * .52, rw = (s.small ? 13 : 16) * u;
    B.drop(g, bx, rgba(B.shade(paper, -.3)), 'rgba(8,14,44,.55)', 11 * u, 0, 6 * u);
    const print = (p, y0, y1, a) => {        // what is printed on the paper
      g.save(); g.clip(p); g.strokeStyle = g.fillStyle = dim ? `rgba(200,214,255,${a * .5})` : `rgba(255,255,255,${a})`; g.lineCap = 'round';
      if (s.i % 4 === 0){ g.lineWidth = 7 * u; g.beginPath(); for (let x = -h; x < w + h; x += 21 * u){ g.moveTo(x, y1 + 4); g.lineTo(x + (y1 - y0) * .7, y0 - 4); } g.stroke(); }
      else for (let j = 0, y = y0 + 9 * u; y < y1 + 9 * u; y += 17 * u, j++) for (let x = (j % 2) * 15 * u + 6 * u; x < w + 9 * u; x += 30 * u){
        if (s.i % 4 === 1){ g.lineWidth = 1.2 * u; this.flake(g, x, y, 6.4 * u, x); }
        else if (s.i % 4 === 2){ g.beginPath(); for (let k = 0; k < 3; k++){ const Y = y - 6 * u + k * 4 * u, W = (3 + k * 1.5) * u; g.moveTo(x, Y - 2.4 * u); g.lineTo(x + W, Y + 3 * u); g.lineTo(x - W, Y + 3 * u); } g.fill(); }
        else { g.beginPath(); g.arc(x, y, (j % 3 ? 2.6 : 4) * u, 0, TAU); g.fill(); } }
      g.restore();
    };
    g.fillStyle = B.grad(g, 0, L, 0, h, [0, B.shade(paper, -.03)], [.5, B.shade(paper, .03)], [1, B.shade(paper, -.15)]); g.fill(bx); print(bx, L, h, .15); B.rub(g, bx, 'paper', .5, 'soft-light', 1.6);
    // the sheen of the paper, and its creases near the ends
    g.save(); g.clip(bx); for (const [x, wd, a] of [[w * .2, 46, .1], [w * .56, 70, .08]]){ g.fillStyle = B.grad(g, x, 0, x + wd * u, 0, [0, 'rgba(255,255,255,0)'], [.5, `rgba(255,255,255,${dim ? a * .4 : a})`], [1, 'rgba(255,255,255,0)']); g.beginPath(); g.moveTo(x + 14 * u, 0); g.lineTo(x + (wd + 14) * u, 0); g.lineTo(x + (wd - 14) * u, h); g.lineTo(x - 14 * u, h); g.fill(); }
    for (const d of [0, 1]){ const X = d ? w - 2.5 * u : 2.5 * u, k = d ? -1 : 1; g.fillStyle = 'rgba(0,0,30,.13)'; g.beginPath(); g.moveTo(X, L); g.lineTo(X + k * 13 * u, (L + h) / 2); g.lineTo(X, h); g.fill(); g.strokeStyle = 'rgba(255,255,255,.24)'; g.lineWidth = .9 * u; g.beginPath(); g.moveTo(X, L); g.lineTo(X + k * 13 * u, (L + h) / 2); g.lineTo(X, h); g.stroke(); }
    const band = (x, y, W, H, v) => { g.fillStyle = v ? B.grad(g, x, 0, x + W, 0, [0, B.shade(rib, -.3)], [.18, rib], [.45, B.shade(rib, .4)], [.62, rib], [1, B.shade(rib, -.34)]) : B.grad(g, 0, y, 0, y + H, [0, B.shade(rib, -.1)], [.4, B.shade(rib, .4)], [1, B.shade(rib, -.3)]); g.fillRect(x, y, W, H); g.fillStyle = 'rgba(255,255,255,.35)'; if (v){ g.fillRect(x + 1.6 * u, y, .8 * u, H); g.fillRect(x + W - 2.4 * u, y, .8 * u, H); } };
    if (!big){ g.fillStyle = 'rgba(8,8,40,.24)'; g.fillRect(rx - rw / 2 + 2 * u, L - 3 * u, rw + 2 * u, h); band(rx - rw / 2, L - 3 * u, rw, h, 1); }
    g.fillStyle = B.grad(g, 0, L - 3 * u, 0, L + 8 * u, [0, 'rgba(6,8,40,.55)'], [1, 'rgba(6,8,40,0)']); g.fillRect(0, L - 3 * u, w, 11 * u); g.restore();
    B.inside(g, bx, 'rgba(8,8,44,.34)', 5 * u, 0, -2 * u);
    // the lid; lifted, with the light coming out, on the right one
    g.save(); if (win){ g.save(); g.globalCompositeOperation = 'lighter'; for (let x = 0; x <= w; x += 26 * u) stamp(g, [255, 214, 120], x, L - 2 * u, 26 * u, .5); g.restore(); g.fillStyle = '#fff6cf'; g.fillRect(3 * u, L - 6 * u, w - 6 * u, 5 * u); g.translate(0, -up); }
    B.drop(g, lid, B.grad(g, 0, 0, 0, L, [0, B.shade(paper, dim ? .14 : .26)], [.4, B.shade(paper, .08)], [1, B.shade(paper, -.08)]), 'rgba(6,8,40,.6)', 5 * u, 0, 3 * u); print(lid, 0, L, .2); B.rub(g, lid, 'paper', .5, 'soft-light', 1.6); B.inside(g, lid, 'rgba(255,255,255,.6)', 1.2 * u, 0, 1.2 * u);
    if (!big){ g.save(); g.clip(lid); band(rx - rw / 2, 0, rw, L, 1); g.restore(); this.bow(g, rx, 15 * u, (dim ? 19 : 22) * u, rib, dim); }
    else for (const x of [0, w]) { g.save(); g.translate(x ? w - 30 : 30, 0); g.fillStyle = B.grad(g, -9, 0, 9, 0, [0, B.shade(rib, -.3)], [.45, B.shade(rib, .4)], [1, B.shade(rib, -.34)]); g.fillRect(-9, 0, 18, h - 1); this.bow(g, 0, 17, 25, rib); g.restore(); }
    g.restore();
    if (s.mark && s.mark.r){        // a gift tag on a string
      const { x, y } = s.mark, r = s.mark.r * 1.22, card = dim ? [150, 158, 178] : [255, 248, 230]; g.save(); g.translate(x + 1 * u, y + 3 * u); g.rotate(-.1 + s.i % 3 * .06);
      g.strokeStyle = rgba(B.shade(rib, .1)); g.lineWidth = 1.5 * u; g.beginPath(); g.moveTo(0, -r * 1.02); g.bezierCurveTo(-r * .5, -r * 1.7, r * .4, -r * 1.8, r * .5, -r * 2.2); g.stroke();
      const t = B.poly([[-r * .5, -r * 1.24], [r * .5, -r * 1.24], [r * .94, -r * .72], [r * .94, r * .92], [-r * .94, r * .92], [-r * .94, -r * .72]]); g.lineJoin = 'round'; B.drop(g, t, B.grad(g, 0, -r, 0, r, [0, B.shade(card, .1)], [1, B.shade(card, -.08)]), 'rgba(6,8,40,.55)', 4 * u, 0, 2.4 * u); B.rub(g, t, 'paper', .5, 'multiply', 1);
      g.strokeStyle = rgba(mixRgb(c, [80, 20, 30], .3), .6); g.lineWidth = .9 * u; g.save(); g.scale(.86, .86); g.stroke(t); g.restore(); g.fillStyle = '#5a4630'; g.beginPath(); g.arc(0, -r * .9, 1.7 * u, 0, TAU); g.fill();
      B.mark(g, s, p => { g.fillStyle = rgba(mixRgb(c, [30, 10, 40], .42)); g.fill(p); }, 0, r * .1, r * .66); g.restore();
    }
    if (s.state === 'picked'){ g.strokeStyle = '#fff'; g.lineWidth = 3.6 * u; g.stroke(B.round(-1 * u, -1 * u, w + 2 * u, h + 2 * u, 5 * u)); }
    if (win){ const x = s.tick.x - 18 * u, y = 13 * u; for (const [dx, dy, r] of [[0, 0, 11], [20, 9, 4], [-19, 7, 5]]){ g.save(); g.globalCompositeOperation = 'lighter'; stamp(g, [255, 224, 140], x + dx * u, y + dy * u, r * 2 * u, .8); g.restore(); g.fillStyle = '#fffbe6'; g.beginPath(); for (let i = 0; i < 8; i++){ const a = i * Math.PI / 4, R = (i % 2 ? .26 : 1) * r * u; g.lineTo(x + dx * u + Math.cos(a) * R, y + dy * u + Math.sin(a) * R); } g.fill(); } }
  },
  step(g, s){
    const B = Brush, q = sceneRand(s.seed * 11 + 9), { w, h, u } = s, x0 = 7 * u, x1 = w - 7 * u, D = 15 * u, bit = v => (q() - .5) * v * u;
    g.fillStyle = 'rgba(20,36,96,.4)'; g.beginPath(); g.ellipse(w / 2, h - 1 * u, w * .52, 11 * u, 0, 0, TAU); g.fill();
    // sawn block: not quite straight
    const pts = [[x0 + bit(3), 0]]; for (let i = 1; i < 6; i++) pts.push([lerp(x0, x1, i / 6), bit(2)]); pts.push([x1 + bit(3), 0]); for (let i = 1; i < 5; i++) pts.push([x1 + bit(4), h * i / 5]); pts.push([x1 - 1 * u, h - 3 * u]); for (let i = 5; i > 0; i--) pts.push([lerp(x0, x1, i / 6), h - 3 * u + bit(2)]); pts.push([x0 + 1 * u, h - 3 * u]); for (let i = 4; i > 0; i--) pts.push([x0 + bit(4), h * i / 5]);
    const face = B.poly(pts); g.fillStyle = B.grad(g, x0, 0, x1, h, [0, '#dff4ff'], [.28, '#9fd3f3'], [.62, '#5aa3d8'], [1, '#2f6fb0']); g.fill(face);
    g.save(); g.clip(face);
    // the far side of the block, seen through it
    g.fillStyle = B.grad(g, 0, 0, 0, h, [0, 'rgba(255,255,255,.38)'], [.5, 'rgba(190,230,255,.12)'], [1, 'rgba(16,60,130,.35)']); g.fillRect(x0 + 20 * u, 12 * u, x1 - x0 - 40 * u, h - 32 * u); g.strokeStyle = 'rgba(255,255,255,.42)'; g.lineWidth = 1.6 * u; g.strokeRect(x0 + 20 * u, 12 * u, x1 - x0 - 40 * u, h - 32 * u); g.beginPath(); for (const [a, b, c, d] of [[x0, h, x0 + 20 * u, h - 20 * u], [x1, h, x1 - 20 * u, h - 20 * u], [x0, 0, x0 + 20 * u, 12 * u], [x1, 0, x1 - 20 * u, 12 * u]]){ g.moveTo(a, b); g.lineTo(c, d); } g.stroke();
    // planes of light where it has cracked, with a haze of trapped air
    for (let i = 0; i < 7; i++){ let x = lerp(x0, x1, q()), y = h * q(); const p = [[x, y]]; for (let j = 0; j < 4; j++) p.push([x + (q() - .5) * 110 * u, y + (q() - .5) * 90 * u]); const f = B.poly(p); g.fillStyle = `rgba(255,255,255,${.05 + q() * .13})`; g.fill(f); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = .9 * u; g.beginPath(); g.moveTo(...p[0]); g.lineTo(...p[1]); g.lineTo(...p[2]); g.stroke(); }
    for (let i = 0; i < 70; i++){ const a = q() * TAU, d = q() ** .7, x = w / 2 + Math.cos(a) * d * w * .36, y = h * .55 + Math.sin(a) * d * h * .42, r = (.7 + q() * 2.4) * u; g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.ellipse(x, y, r, r * 1.5, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(x - r * .3, y - r * .5, r * .28, 0, TAU); g.fill(); }
    if (h > 170 * u){ const y = Math.min(h - 40 * u, s.words ? s.words.y + s.words.h + 34 * u : h * .8); g.globalAlpha = .5; g.strokeStyle = '#ffffff'; g.lineWidth = 2.6 * u; this.flake(g, w / 2, y, 19 * u, .3); g.globalAlpha = 1; }
    g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.moveTo(x0 + 30 * u, 0); g.lineTo(x0 + 66 * u, 0); g.lineTo(x0 + 8 * u, h); g.lineTo(x0 - 28 * u, h); g.fill(); g.beginPath(); g.moveTo(x0 + 78 * u, 0); g.lineTo(x0 + 88 * u, 0); g.lineTo(x0 + 30 * u, h); g.lineTo(x0 + 20 * u, h); g.fill(); g.restore();
    B.inside(g, face, 'rgba(255,255,255,.95)', 9 * u); B.inside(g, face, 'rgba(255,255,255,.9)', 2 * u, 1.4 * u, 1.4 * u); B.inside(g, face, 'rgba(12,46,112,.6)', 6 * u, -3 * u, -3 * u);
    // snow on top, drooping over the edge, and what hangs from it
    const ic = B.grad(g, 0, 4 * u, 0, 44 * u, [0, 'rgba(255,255,255,.98)'], [.4, 'rgba(206,236,255,.85)'], [1, 'rgba(120,184,236,.5)']); for (let i = 0; i < 13; i++){ const x = lerp(x0 + 5 * u, x1 - 5 * u, (i + q() * .8) / 13), L = (10 + q() * 30) * u * (Math.abs(x - w / 2) < 34 * u ? .4 : 1), b = (2.4 + q() * 2.4) * u; g.fillStyle = ic; g.beginPath(); g.moveTo(x - b, 4 * u); g.quadraticCurveTo(x - b * .4, 4 * u + L * .6, x, 6 * u + L); g.quadraticCurveTo(x + b * .4, 4 * u + L * .6, x + b, 4 * u); g.fill(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = .7 * u; g.beginPath(); g.moveTo(x - b * .3, 6 * u); g.lineTo(x - .3 * u, L); g.stroke(); }
    const n = 11, snow = new Path2D(); snow.moveTo(x0 - 5 * u, 5 * u); snow.bezierCurveTo(x0 - 7 * u, -6 * u, x0 + 8 * u, -D + 1 * u, x0 + 26 * u, -D); for (let i = 1; i < 6; i++) snow.quadraticCurveTo(lerp(x0 + 26 * u, x1 - 26 * u, (i - .5) / 5), -D + bit(4), lerp(x0 + 26 * u, x1 - 26 * u, i / 5), -D); snow.bezierCurveTo(x1 - 8 * u, -D + 1 * u, x1 + 7 * u, -6 * u, x1 + 5 * u, 5 * u);
    for (let i = n; i > 0; i--){ const a = lerp(x0 - 5 * u, x1 + 5 * u, i / n), b = lerp(x0 - 5 * u, x1 + 5 * u, (i - 1) / n), dd = (4 + q() * 9) * u; snow.bezierCurveTo(a, 5 * u + dd, b, 5 * u + dd, b, 5 * u); } snow.closePath();
    B.drop(g, snow, B.grad(g, 0, -D, 0, 14 * u, [0, '#ffffff'], [.6, '#eef5ff'], [1, '#a9c3ee']), 'rgba(20,50,120,.5)', 5 * u, 0, 3 * u); B.inside(g, snow, 'rgba(130,164,226,.75)', 5 * u, 0, -3 * u); g.fillStyle = '#fff'; for (let i = 0; i < 14; i++){ g.beginPath(); g.arc(lerp(x0, x1, q()), -D + 4 * u + q() * 10 * u, .9 * u, 0, TAU); g.fill(); }
    // the name on a patch rubbed white with frost, the number carved
    if (s.words){ const z = s.words, W = Math.min(x1 - x0 - 12 * u, z.w + 34 * u), p = B.loop(B.around(w / 2 - W / 2, z.y - 6 * u, W, z.h + 12 * u, 14 * u, 13 * u, () => (q() - .5) * 5 * u)); g.save(); g.shadowColor = 'rgba(255,255,255,.95)'; g.shadowBlur = 9 * u * g.k; g.fillStyle = 'rgba(246,251,255,.93)'; g.fill(p); g.restore(); B.rub(g, p, 'speck', .22, 'multiply', 1.4); g.strokeStyle = 'rgba(150,196,238,.9)'; g.lineWidth = .8 * u; for (let i = 0; i < 5; i++) this.flake(g, w / 2 + (i % 2 ? 1 : -1) * (W / 2 - (3 + q() * 5) * u), z.y + q() * z.h, (5 + q() * 4) * u, q()); }
    B.figure(g, s, (t, x, y) => { const k = s.num.h / 60; g.save(); g.shadowColor = 'rgba(12,50,120,.75)'; g.shadowBlur = 9 * k * g.k; g.shadowOffsetY = 3 * k * g.k; g.strokeStyle = '#2a6cb0'; g.lineWidth = 9 * k; g.strokeText(t, x, y); g.restore(); g.strokeStyle = 'rgba(214,240,255,.95)'; g.lineWidth = 5 * k; g.strokeText(t, x + .8 * k, y + 1.2 * k); g.fillStyle = '#1c579c'; g.fillText(t, x, y); g.fillStyle = B.grad(g, 0, y - s.num.h * .75, 0, y, [0, '#dff2ff'], [.5, '#ffffff'], [1, '#a5d4f7']); g.fillText(t, x + .9 * k, y + 1.8 * k); });
  }
};
}
Pack.here.add('looks/winter.js');
