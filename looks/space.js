/* Outer Space: its world and its painted answers (see Pack in index.html) */
"use strict";
{
/* Outer Space: the view from a starship's cockpit, under way. Every
   question is asked somewhere else: by a ringed giant with its little
   moon, beside a shattered world whose molten heart shows, in a nursery
   of stars, low over a blue planet where day is turning to night. The
   last one is asked at the edge of a black hole, its light bent the way
   the equations bend it, and the winner sees the sun come up over home.
   Between them the ship jumps. The players float outside on their
   lines. A satellite crosses along the top, shooting stars fall in the
   corners, and at the reveal a rocket blasts across below the words. */
LIVE.space = {
  TOUR: ['giant', 'ember', 'cradle', 'shore'],
  where(g){
    if (g.phase === 'idle' || g.phase === 'lobby') return 'giant';
    if (g.phase === 'podium' || g.phase === 'win') return 'home';
    return g.n > 1 && g.q >= g.n - 1 ? 'hole' : this.TOUR[g.q % 4];
  },
  init(w){
    const r = sceneRand(61);
    w.rnd = sceneRand(1213);
    w.stars = Array.from({ length: 110 }, () => ({ x: r(), y: r(), z: .25 + r() * .75, p: r() * TAU, sp: .5 + r() * 2.4, tint: r() }));
    w.sat = { u: .12, x: 0, y: 0, rot: 0, alpha: 0 };
    w.shoots = []; w.shootT = 3;
    w.rocket = null; w.sparks = []; w.puffs = []; w.boost = 0;
    w.moonlet = { a: 2.2, alpha: 1 };
    w.charts = new Map(); w.here = null; w.dip = null;
    w.warp = Array.from({ length: 170 }, () => ({ a: r() * TAU, o: r(), w: r(), c: r() }));
    w.fall = Array.from({ length: 64 }, () => ({ a: r() * TAU, r: 2.4 + r() * 9, s: r() }));
    w.loose = [['mug', .055, .3, .16], ['pen', .945, .62, -.21], ['wrench', .93, .16, .13]].map(([kind, x, y, vr], i) => ({ kind, x, y, vy: i % 2 ? .012 : -.009, rot: i * 2, vr, a: 0 }));
  },
  layout(w){
    const { W, H } = w, name = w.here ? w.here.name : this.where(Living.game);
    w.charts.clear(); w.jobs = []; w.here = null; w.dip = null;
    w.nz = w.nz || noiseFn(11);
    w.satSize = w.small ? 0 : Math.max(52, Math.min(86, W * .058));
    w.rocketSize = Math.max(70, Math.min(128, W * .085));
    this.go(w, name);
  },
  // ── Where the ship is ──
  phase(w, what){
    const g = Living.game;
    this.go(w, this.where(g));
    // paint the next place while this one is on the screen
    if (what === 'open') this.chart(w, g.q >= g.n - 1 ? 'home' : this.where({ phase: 'read', q: g.q + 1, n: g.n }));
    if (what === 'lobby') this.chart(w, 'ember');
  },
  chart(w, name){
    let sc = w.charts.get(name); if (sc) return sc;
    for (const k of [...w.charts.keys()]) if (w.charts.size > 2 && !(w.here && w.here.name === k)) w.charts.delete(k);
    w.charts.set(name, sc = { name });
    sc.job = Living.slowly(this['paint_' + name](w, sc));
    return sc;
  },
  go(w, name){
    if (w.dip ? w.dip.to.name === name : w.here && w.here.name === name) return;
    const sc = this.chart(w, name);
    if (!w.here && w.soft && !w.sweep) return Living.later(w, sc);
    // the jump between questions hides the change; without one, the lights dip
    if (!w.here || w.sweep || w.calm){ Living.finish(sc.job); w.here = sc; w.dip = null; }
    else { w.dip = { u: 0, to: sc }; w.boost = Math.max(w.boost, .8); }
  },

  views(w){ return [...this.TOUR, 'hole', 'home'].map(n => [n, () => { const sc = this.chart(w, n); Living.finish(sc.job); w.here = sc; w.dip = null; }]); },

  // ── The places, painted a few rows at a time ──
  // A sky: a nebula of warped noise, coloured by where the warp pushed it
  // and calmer in the middle where the words are, and thousands of stars
  *sky(w, sc, o){
    const { W, H } = w, r = sceneRand(o.seed), nz = o.nz || noiseFn(o.seed % 89 + 5);
    let g; [sc.bg, g] = layer(null, W, H, w.dpr);
    let gr = g.createLinearGradient(0, 0, W * .35, H);
    gr.addColorStop(0, rgba(o.top)); gr.addColorStop(1, rgba(o.low));
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const q = 5, nw = Math.ceil(W / q), nh = Math.ceil(H / q), amt = o.amt ?? 1;
    let ng; [sc.neb, ng] = layer(null, nw, nh, 1);
    const img = ng.createImageData(nw, nh), d = img.data, sc1 = 3.4 / Math.max(W, H) * q, { A, B, C } = o;
    for (let y = 0, i = 0; y < nh; y++){
      for (let x = 0; x < nw; x++, i += 4){
        const u = x * sc1, v = y * sc1, qx = nz(u + 5.2, v + 1.3, 3), qy = nz(u + 9.1, v + 4.7, 3);
        const n = nz(u + 2.4 * qx, v + 2.4 * qy, 5);
        const den = sstep(.42, .72, n), edge = Math.min(1, Math.hypot((x / nw - .5) * 1.5, (y / nh - .5) * 1.9) * 1.7);
        const col = qx < .5 ? mixRgb(A, B, Math.min(1, (.5 - qx) * 5)) : mixRgb(A, C, Math.min(1, (qx - .5) * 5));
        const hot = Math.max(0, n - .64) * 2.2;
        d[i] = col[0] + (255 - col[0]) * hot; d[i + 1] = col[1] + (255 - col[1]) * hot; d[i + 2] = col[2] + (255 - col[2]) * hot;
        d[i + 3] = Math.min(255, den * (.12 + .4 * edge * edge) * 255 * amt);
      }
      if (y % 5 === 4) yield;
    }
    ng.putImageData(img, 0, 0);
    g.imageSmoothingQuality = 'high';
    g.drawImage(sc.neb, 0, 0, W, H);
    yield;
    // the far stars: most of them faint, a few warm or blue
    const count = Math.round(W * H / 1300 * (o.stars ?? 1));
    for (let i = 0; i < count; i++){
      const x = r() * W, y = r() * H, m = r() * r() * r(), tint = r(), s = .6 + m * 1.2;
      g.fillStyle = rgba(tint < .6 ? [255, 255, 255] : tint < .8 ? [198, 212, 255] : tint < .93 ? [255, 232, 200] : [255, 188, 150], .22 + m * .78);
      g.fillRect(x, y, s, s);
      if (i % 400 === 399) yield;
    }
    gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .45, W / 2, H / 2, Math.max(W, H) * .75);
    gr.addColorStop(0, 'rgba(0,0,8,0)'); gr.addColorStop(1, 'rgba(0,0,8,.5)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    yield;
  },
  *paint_giant(w, sc){
    const { W, H, c } = w, base = c[0], nz = w.nz;
    yield* this.sky(w, sc, { seed: 97, nz, top: mixRgb(base, [60, 40, 120], .14), low: mixRgb(base, [0, 0, 0], .5), A: mixRgb(c[2], base, .2), B: mixRgb([255, 95, 180], base, .25), C: mixRgb(c[3], base, .3) });
    yield* this.planet(w, sc, nz);
    // a moon upper left, and rocks lower left, on anything wider than a phone
    sc.rocks = [];
    if (!w.small){
      const mr = Math.max(17, Math.min(34, H * .036)), rs = Math.max(.75, Math.min(1.3, W / 1280)), x0 = W * .02, y0 = H * .87;
      sc.moon = { cv: moonSprite(mr, [207, 210, 230], 17, nz), r: mr, x: W * .1 + mr, y: H * .16 + mr };
      yield;
      sc.rocks = [[26, -34, 20], [108, -22, 12], [170, -52, 24], [76, -66, 9], [226, -20, 7]].map(([x, y, s], i) => ({ cv: this.rockSprite(300 + i * 17, Math.round(s * rs), w), x: x0 + x * rs, y: y0 + y * rs, s: s * rs, p: i * 1.7, va: .13 + i * .04 }));
    }
    sc.moonletCv = moonSprite(Math.max(4, sc.pl.R * .075), [226, 214, 232], 5, nz);
  },
  // The ringed planet, shaded pixel by pixel: cloud bands along its tilted
  // latitude, a storm, a soft terminator, the rings' shadow on the clouds
  // and the planet's shadow across the rings
  *planet(w, sc, nz){
    const { W, H, c } = w, R = w.small ? 70 : Math.max(100, Math.min(280, H * .215));
    const k = Math.min(1.5, w.dpr, 250 / R), Rp = Math.round(R * k), EXT = 2.3, S = Math.ceil(Rp * EXT) * 2;
    const [cv, g] = layer(null, S, S, 1), img = g.createImageData(S, S), d = img.data;
    const inc = Math.asin(.24), ci = Math.cos(inc), si = Math.sin(inc);
    const Ax = -.309 * ci, Ay = -.951 * ci, Az = si, Bx = .951, By = -.309, Cx = .309 * si, Cy = .951 * si, Cz = ci;
    const det = Bx * Cy - Cx * By;
    let Lx = -.62, Ly = -.5, Lz = .6; { const l = Math.hypot(Lx, Ly, Lz); Lx /= l; Ly /= l; Lz /= l; }
    const LA = Lx * Ax + Ly * Ay + Lz * Az, RIN = 1.3, ROUT = 2.2;
    const ring = rq => {
      if (rq < RIN || rq > ROUT) return 0;
      const t = (rq - RIN) / (ROUT - RIN);
      let o = Math.min(1, Math.max(0, (nz(rq * 15, 3.3, 3) - .22) * 2.1)) * (.4 + .6 * Math.sqrt(Math.sin(Math.PI * t)));
      if (Math.abs(rq - 1.88) < .03) o *= .08;          // the dark gap
      return o * Math.min(1, t * 14) * Math.min(1, (1 - t) * 14);
    };
    const peach = mixRgb([255, 192, 138], c[1], .25), rose = [208, 96, 122], cream = [248, 226, 196], plum = [112, 54, 112], tan = [232, 150, 110];
    const bands = [rose, peach, cream, peach, tan, rose, plum, rose, peach, cream, tan, rose, peach, plum, rose];
    const NB = bands.length - 1;
    for (let py = 0, i = 0; py < S; py++){
      const Y = (py - S / 2 + .5) / Rp;
      for (let px = 0; px < S; px++, i += 4){
        const X = (px - S / 2 + .5) / Rp, rr = X * X + Y * Y;
        let cr = 0, cg = 0, cb = 0, ca = 0, Z = -9;
        if (rr < 1.02){
          const rad = Math.sqrt(rr);
          Z = Math.sqrt(Math.max(0, 1 - rr));
          const lat = X * Ax + Y * Ay + Z * Az, lon = Math.atan2(X * Cx + Y * Cy + Z * Cz, X * Bx + Y * By);
          const lat2 = lat + .07 * (nz(lon * 1.5 + 7, lat * 9 + 3, 4) - .5) + .01 * Math.sin(lon * 7 + lat * 44);
          const f = Math.min(NB - .001, Math.max(0, (lat2 * .5 + .5) * NB)), bi = Math.floor(f), bt = sstep(.25, .75, f - bi);
          let col = mixRgb(bands[bi], bands[bi + 1], bt);
          const e = ((lon - .95) / .34) ** 2 + ((lat + .26) / .075) ** 2;
          if (e < 1) col = mixRgb(col, cream, (1 - e) * .85);
          const ndl = X * Lx + Y * Ly + Z * Lz, lit = sstep(-.14, .55, ndl);
          let shade = (.045 + .955 * lit) * (.6 + .4 * Z);
          // the rings' shadow across the clouds
          const t = -lat / LA;
          if (t > 0) shade *= 1 - .62 * ring(Math.hypot(X + t * Lx, Y + t * Ly, Z + t * Lz));
          const rim = Math.pow(1 - Z, 2.6) * lit * .6;
          cr = col[0] * shade + 255 * rim; cg = col[1] * shade + 170 * rim; cb = col[2] * shade + 205 * rim + 10 * (1 - lit);
          ca = Math.min(1, Math.max(0, (1 - rad) * Rp + .5));
        }
        // the rings, in front of the planet below its middle and behind above
        const a = (X * Cy - Y * Cx) / det, b = (Bx * Y - By * X) / det, rq = Math.hypot(a, b);
        if (rq > RIN && rq < ROUT && b * Cz > Z){
          let o = ring(rq);
          if (o > .004){
            const qx = a * Bx + b * Cx, qy = a * By + b * Cy, qz = b * Cz, t0 = -(qx * Lx + qy * Ly + qz * Lz);
            let lum = .92;
            if (t0 > 0){ const dd = Math.sqrt(Math.max(0, rq * rq - t0 * t0)); lum *= .16 + .84 * sstep(.94, 1.04, dd); }   // the planet's shadow
            const tone = nz(rq * 15, 3.3, 3), rc = mixRgb([188, 168, 236], [244, 234, 255], tone);
            o *= .9;
            cr = cr * ca * (1 - o) + rc[0] * lum * o; cg = cg * ca * (1 - o) + rc[1] * lum * o; cb = cb * ca * (1 - o) + rc[2] * lum * o;
            const na = ca * (1 - o) + o; cr /= na || 1; cg /= na || 1; cb /= na || 1; ca = na;
          }
        }
        d[i] = cr; d[i + 1] = cg; d[i + 2] = cb; d[i + 3] = ca * 255;
      }
      if (py % 6 === 5) yield;
    }
    g.putImageData(img, 0, 0);
    sc.pl = { cv, R, size: S / k, x: w.small ? W - 52 : W - R * .74, y: w.small ? H - 40 : H - R * .86, B: [Bx, By], C: [Cx, Cy, Cz] };
  },
  // A world that didn't make it: a crust of basalt with fire in its
  // cracks, a bite out of one side down to the white-hot core, and the
  // pieces hanging where they were thrown
  *paint_ember(w, sc){
    const { W, H, c } = w, base = c[0], nz = noiseFn(23);
    yield* this.sky(w, sc, { seed: 211, top: mixRgb(base, [84, 26, 38], .34), low: mixRgb(base, [0, 0, 0], .55), A: [214, 74, 52], B: mixRgb([150, 40, 96], c[2], .2), C: [255, 168, 84], amt: .8 });
    const R = w.small ? 82 : Math.max(110, Math.min(320, H * .25)), k = Math.min(1.5, w.dpr, 270 / R), Rp = Math.round(R * k), S = Math.ceil(Rp * 1.06) * 2;
    const [cv, g] = layer(null, S, S, 1), img = g.createImageData(S, S), d = img.data, L = [-.6, -.52, .6], ln = Math.hypot(...L), [Lx, Ly, Lz] = L.map(v => v / ln);
    const bx = .74, by = -.5, bz = .5, rb = .66;
    for (let py = 0, i = 0; py < S; py++){
      const Y = (py - S / 2 + .5) / Rp;
      for (let px = 0; px < S; px++, i += 4){
        const X = (px - S / 2 + .5) / Rp, rr = X * X + Y * Y; if (rr >= 1.02) continue;
        const Z = Math.sqrt(Math.max(0, 1 - rr)), u = Math.atan2(X, Z + .001), v = Math.asin(Math.max(-1, Math.min(1, Y)));
        const n1 = nz(u * 2.6 + 9, v * 2.6 + 4, 5), n2 = nz(u * 5 + 31, v * 5 + 17, 4), rag = (nz(u * 6 + 3, v * 6 + 8, 4) - .5) * .24;
        const db = Math.hypot(X - bx, Y - by, Z - bz) + rag; let r = 0, gg = 0, b = 0, a = Math.min(1, Math.max(0, (1 - Math.sqrt(rr)) * Rp + .5));
        if (db > rb){
          // the crust, and the fire under it: hotter towards the wound
          const near = sstep(1.15, rb, db), ridge = 1 - Math.abs(2 * nz(u * 3.1 + n2 * .7, v * 3.1 + n1 * .7, 4) - 1), cr = sstep(.93 - near * .1, .995, ridge) * (.28 + near) * sstep(.32, .5, nz(u * 1.7 + 50, v * 1.7 + 2, 2) + near * .4);
          const ndl = X * Lx + Y * Ly + Z * Lz, bump = (n1 - nz(u * 2.6 + 9.05, v * 2.6 + 4.06, 5)) * 5, lit = .05 + .95 * sstep(-.12, .75, ndl + bump * .5), sh = lit * (.6 + .4 * Z);
          const rock = mixRgb([64, 54, 62], [134, 108, 104], sstep(.3, .7, n1)); r = rock[0] * sh; gg = rock[1] * sh; b = rock[2] * sh;
          const rim = sstep(rb + .07, rb, db); r += 90 * rim; gg += 40 * rim; b += 16 * rim;         // the lip, lit from inside
          const e = Math.min(1, cr * 1.3); r += (255 - r) * e; gg += ((90 + 150 * e) - gg) * e; b += ((20 + 80 * e * e) - b) * e;
          const at = Math.pow(1 - Z, 3) * sstep(-.2, .6, ndl); r += 120 * at; gg += 50 * at; b += 40 * at;
        } else {
          // inside: the core if the eye reaches it, else the far wall of the wound
          const s2 = rb * rb - (X - bx) ** 2 - (Y - by) ** 2, zf = s2 > 0 ? bz - Math.sqrt(s2) : Z, rc = .47;
          const zc = rr < rc * rc ? Math.sqrt(rc * rc - rr) : -9;
          if (zc > zf){ const f = nz(X * 7 + 3, Y * 7 + 8, 4), hot = .55 + .45 * zc / rc; r = 255; gg = 190 + 60 * f * hot; b = 70 + 170 * f * hot * hot; }
          else {
            const q = Math.min(1.05, Math.hypot(X, Y, zf)), ang = Math.atan2(Y - by, X - bx), n = nz(q * 13 + ang, ang * 2.4 + 6, 4), tq = clamp01((q - rc) / (1 - rc) + (n - .5) * .16);
            const m = tq < .3 ? mixRgb([255, 226, 130], [255, 138, 40], tq / .3) : tq < .62 ? mixRgb([255, 138, 40], [186, 34, 26], (tq - .3) / .32) : tq < .86 ? mixRgb([186, 34, 26], [70, 20, 30], (tq - .62) / .24) : mixRgb([70, 20, 30], [40, 30, 38], (tq - .86) / .14);
            const sh = .66 + .6 * n; r = m[0] * sh; gg = m[1] * sh; b = m[2] * sh;
            if (zf < -Math.sqrt(Math.max(0, 1 - rr))) a = 0;      // right through and out the other side
          }
        }
        d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = a * 255;
      }
      if (py % 4 === 3) yield;
    }
    g.putImageData(img, 0, 0);
    sc.em = { cv, R, size: S / k, x: w.small ? 44 : R * .74, y: w.small ? H - 76 : H - R * .92 };
    // what came off it, thinning out along the way it went
    const r = sceneRand(88), n = w.small ? 9 : 26; sc.bits = [];
    for (let i = 0; i < n; i++){
      const f = (i + .5) / n, a = -.6 + (r() - .5) * (.7 + f * .5), far = R * (.86 + f * 2.2 + r() * .2), s = Math.max(2.5, R * (.13 * (1 - f) ** 1.5 + .02) * (.35 + r() * r() * 1.6));
      sc.bits.push({ cv: this.rockSprite(500 + i * 13, Math.round(s), w, [92, 74, 82], 1 - f), x: sc.em.x + Math.cos(a) * far, y: sc.em.y + Math.sin(a) * far, s, p: r() * TAU, va: .1 + r() * .25, d: .36 + f * .3, heat: 1 - f, alpha: 0 });
      yield;
    }
    sc.dust = Array.from({ length: 70 }, () => { const f = r(), a = -.6 + (r() - .5) * 1.1, far = R * (.8 + f * 2.6); return { x: Math.cos(a) * far, y: Math.sin(a) * far, s: .6 + r() * 1.7, p: r() * TAU }; });
  },
  // Where stars are made: pillars of gas and dust, lit along their edges
  // by the young stars that are wearing them away
  *paint_cradle(w, sc){
    const { W, H, c } = w, nz = noiseFn(41), asp = W / H;
    yield* this.sky(w, sc, { seed: 409, top: mixRgb([14, 44, 74], c[0], .3), low: mixRgb([4, 14, 34], c[0], .3), A: [46, 142, 164], B: [84, 96, 206], C: [240, 186, 120], amt: 1.35, stars: 1.3 });
    const cols = w.small ? [[.02, .4, .15, .5], [.97, .3, .14, 2.6]] : [[.078, .27, .074, .5], [.178, .6, .034, 1.7], [.925, .13, .086, 2.6], [.835, .56, .036, .9], [.02, .46, .06, 3.3], [.985, .4, .05, 4.4]];
    const den = (u, v) => {
      const wu = u * asp, wx = nz(wu * 3.1 + 11, v * 2.4 + 4, 3) - .5, wy = nz(wu * 3.1 + 3, v * 3.1 + 15, 3) - .5, fine = nz(wu * 10 + wx * 6, v * 6.5 + wy * 6, 6) - .5;
      const bank = v - 1.0 + .2 * Math.min(1, Math.abs(u - .5) * 2.1) + fine * .5 + wy * .24; let m = Math.max(sstep(0, .2, bank), .2 * sstep(-.14, .1, bank));
      for (const [x, top, hw, ph] of cols){
        const dn = v - top + wy * .1 + fine * .1; if (dn < -.03) continue;
        // a finger of gas: narrow at the tip, with a skirt of thin stuff boiling off it
        const wd = hw * (.16 + .84 * Math.sqrt(clamp01(dn / .24)) + .7 * Math.max(0, v - top - .2)), e = Math.abs(u + wx * .06 - x - Math.sin(v * 5 + ph) * .012) / wd; if (e > 3) continue;
        const tip = sstep(-.03, .06, dn); m = Math.max(m, tip * sstep(1.2, .5, e + fine * 1.15), .3 * tip * sstep(2.3, .7, e + fine * 2));
      }
      return m;
    };
    const q = 2.2, nw = Math.ceil(W / q), nh = Math.ceil(H / q), [cv, g] = layer(null, nw, nh, 1), img = g.createImageData(nw, nh), d = img.data, D = new Float32Array(nw * nh);
    for (let y = 0; y < nh; y++){ for (let x = 0; x < nw; x++) D[y * nw + x] = den(x / nw, y / nh); if (y % 2) yield; }
    for (let y = 0, i = 0; y < nh; y++){
      for (let x = 0; x < nw; x++, i += 4){
        const m = D[y * nw + x]; if (m < .008) continue;
        // the light comes from the young stars, above and towards the middle
        let lx = nw * .5 - x, ly = -nh * .25 - y; const ll = Math.hypot(lx, ly); lx /= ll; ly /= ll;
        let s = 0; for (let n = 1; n < 14; n++){ const e = n * (1 + n * .2), xx = Math.round(x + lx * e), yy = Math.round(y + ly * e); if (yy < 0 || xx < 0 || xx >= nw) break; s += D[yy * nw + xx]; }
        const u = x / nw * asp, v = y / nh, n = nz(u * 17 + 3, v * 8 + 9, 5), n2 = nz(u * 5 + 30, v * 3.4 + 9, 4), T = Math.exp(-s * .34), thin = 1 - sstep(.12, .7, m);
        const dust = mixRgb([32, 18, 40], [120, 66, 70], clamp01(n * .75 + n2 * .7 - .42)), l = T * (.45 + .9 * n) * (1 - thin * .35), glow = mixRgb([214, 112, 104], [255, 224, 176], T);
        d[i] = dust[0] + glow[0] * l; d[i + 1] = dust[1] + glow[1] * l; d[i + 2] = dust[2] + glow[2] * l; d[i + 3] = 255 * (1 - Math.exp(-m * 3));
      }
      if (y % 2) yield;
    }
    g.putImageData(img, 0, 0); sc.pillars = cv;
    const r = sceneRand(7); sc.young = Array.from({ length: w.small ? 9 : 17 }, (_, i) => ({ x: (i % 2 ? .7 + r() * .22 : .1 + r() * .2) * W, y: H * (.05 + r() * .3), s: 1 + r() * r() * 2.6, p: r() * TAU }));
  },
  // A blue world from low orbit: only its curve fills the bottom of the
  // view. Day on one side, the lights of cities on the other
  *limb(w, sc, o){
    const { W, H } = w, R = Math.max(W, H * 1.2) * 1.22, y0 = H * o.top, cx = W * o.cx, cy = y0 + R, air = Math.max(40, H * .1), nz = noiseFn(o.seed);
    const k = Math.min(w.dpr, 1.25, 1450 / W), yT = Math.floor(y0 - air), hh = H + 24 - yT, S = Math.ceil(W * k), T = Math.ceil(hh * k);
    const [cv, g] = layer(null, S, T, 1), img = g.createImageData(S, T), d = img.data, ln = Math.hypot(...o.sun), [Lx, Ly, Lz] = o.sun.map(v => v / ln);
    for (let py = 0, i = 0; py < T; py++){
      const Y = ((py + .5) / k + yT - cy) / R;
      for (let px = 0; px < S; px++, i += 4){
        const X = ((px + .5) / k - cx) / R, rr = X * X + Y * Y, rad = Math.sqrt(rr);
        const out = (rad - 1) * R; let r, gg, b, a;
        const side = X * Lx + Y * Ly, sunny = sstep(-.3, .34, side + .12);
        const h = Math.max(0, out / air); if (h > 1) continue;
        // the air above the edge: white against it, then blue, orange where the sun is low
        const v = Math.exp(-h * 5.4) * (1 - h), white = Math.exp(-h * 26), dusk = Math.exp(-(((side - o.dusk) / .13) ** 2));
        const ar = 70 + 150 * white + 170 * dusk * (1 - h), ag = 150 + 90 * white - 20 * dusk, ab = 255 - 120 * dusk * (1 - h * .5), aa = v * (.07 + .93 * sunny) * .95;
        if (out >= .5){ r = ar; gg = ag; b = ab; a = aa; }
        else {
          const Z = Math.sqrt(Math.max(0, 1 - rr)), lat = -Math.asin(Z), lon = Math.atan2(X, -Y), ndl = side + Z * Lz, day = sstep(-.05, .24, ndl);
          const land = nz(lon * 8.4 + o.at, lat * 8.4 + 7, 6), coast = sstep(.5, .512, land), q1 = nz(lon * 5 + 20 + o.at, lat * 8, 3), q2 = nz(lon * 5 + 3, lat * 8 + 30 + o.at, 3);
          const cl = nz(lon * 9 + q1 * 5, lat * 17 + q2 * 5 + 11, 6), cloud = Math.min(1, sstep(.5, .62, cl) * .92 + sstep(.36, .56, cl) * .16);
          r = gg = b = 0;
          if (day > .004){
            const sea = mixRgb([4, 26, 76], [26, 112, 150], sstep(.44, .505, land)); let m = sea;
            if (coast > 0){ const n = nz(lon * 30 + 5, lat * 30, 4), up = nz(lon * 30 + 5.22, lat * 30 - .16, 4), dry = mixRgb([38, 74, 44], [150, 126, 88], sstep(.4, .62, n * .6 + land * .4)), sh = clamp01(1 + (n - up) * 5.5); m = mixRgb(sea, [dry[0] * sh, dry[1] * sh, dry[2] * sh], coast); }
            const shade = 1 - .4 * sstep(.5, .62, nz(lon * 9 + q1 * 5 + .05, lat * 17 + q2 * 5 + 10.9, 4)); m = mixRgb([m[0] * shade, m[1] * shade, m[2] * shade], [246, 249, 255], cloud);
            const warm = 1 - sstep(.0, .34, ndl), l = day * (.36 + .64 * sstep(0, .7, ndl)); r = m[0] * l * (1 + warm * .7); gg = m[1] * l * (1 - warm * .16); b = m[2] * l * (1 - warm * .5);
          }
          if (day < .98){
            const nt = 1 - day; let e = 0;
            if (coast > 0){
              const town = sstep(.44, .68, nz(lon * 19 + 9, lat * 19 + 2, 3)), road = sstep(.93, .995, 1 - Math.abs(2 * nz(lon * 34 + 2, lat * 34 + 8, 3) - 1)), dot = sstep(.6, .86, nz(lon * 400 + 1, lat * 400 + 5, 1));
              e = (town * town * (.2 + 1.5 * dot) + road * (.16 + .8 * dot) * (.25 + town)) * coast + sstep(.014, 0, Math.abs(land - .508)) * dot * .7;
            }
            e = Math.min(1.5, e * 1.3) * (1 - cloud * .8) * nt; const lum = .7 + .6 * cloud;
            r += (6 * lum + 10 * coast) * nt + 255 * e; gg += (12 * lum + 10 * coast) * nt + 186 * e; b += (30 * lum + 8 * coast) * nt + 98 * e;
          }
          const f = Math.pow(1 - Z, 6), hz = f * (.12 + .88 * sunny); r += ar * hz * .75; gg += ag * hz * .85; b += ab * hz;
          // one edge, no seam: the ground hands over to the air
          const k0 = clamp01(.5 - out); a = lerp(aa, 1, k0); r = lerp(ar, Math.min(255, r), k0); gg = lerp(ag, Math.min(255, gg), k0); b = lerp(ab, Math.min(255, b), k0);
        }
        d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = 255 * a;
      }
      if (py % 2) yield;
    }
    g.putImageData(img, 0, 0);
    sc.limb = { cv, y: yT, h: hh, R, cx, cy, edge: x => cy - Math.sqrt(Math.max(0, R * R - (x - cx) ** 2)) };
  },
  *paint_shore(w, sc){
    const { W, H, c } = w, base = c[0];
    yield* this.sky(w, sc, { seed: 733, top: mixRgb(base, [10, 20, 60], .5), low: [2, 5, 20], A: [58, 80, 190], B: mixRgb(c[2], base, .3), C: [60, 160, 190], amt: .55, stars: 1.5 });
    yield* this.limb(w, sc, { top: .755, cx: .42, sun: [-.95, -.12, -.1], dusk: .02, seed: 57, at: 3.1 });
    if (!w.small){ const mr = Math.min(64, H * .062); sc.moon = { cv: moonSprite(mr, [222, 224, 236], 23, w.nz), r: mr, x: W * .895, y: H * .3 }; }
    const r = sceneRand(9); sc.storms = Array.from({ length: 7 }, () => ({ x: W * (.62 + r() * .36), y: H * (.86 + r() * .13), s: H * (.02 + r() * .035), t: r() * 9, p: r() * 5 }));
  },
  *paint_home(w, sc){
    const { W, c } = w, base = c[0];
    yield* this.sky(w, sc, { seed: 97, nz: w.nz, top: mixRgb(base, [24, 30, 90], .3), low: [3, 6, 24], A: mixRgb(c[2], base, .2), B: [70, 110, 220], C: mixRgb(c[3], base, .3), amt: .8 });
    yield* this.limb(w, sc, { top: .75, cx: .5, sun: [-.12, -.3, -.95], dusk: .1, seed: 71, at: 8.4 });
    const L = sc.limb, x = W * (w.small ? .2 : .16); sc.sun = { x, y: L.edge(x) };
  },
  // A black hole, worked out rather than drawn: each pixel's ray is
  // followed as gravity bends it, and where it crosses the disc of
  // falling gas is written down. After that the disc can turn for free.
  *paint_hole(w, sc){
    const { W, H, c } = w, nz = noiseFn(67), base = c[0];
    yield* this.sky(w, sc, { seed: 613, top: mixRgb(base, [6, 6, 26], .72), low: [1, 1, 8], A: [62, 48, 150], B: [120, 40, 90], C: [30, 80, 150], amt: .6, stars: 1.2 });
    const nx = w.small ? 300 : 620, ny = Math.round(nx * .56), span = 11, D = 18, inc = .17, si = Math.sin(inc), co = Math.cos(inc), R0 = 2.75, R1 = 9.4, NR = 150, NP = 512, mid = .53;
    const [mask, mg] = layer(null, nx, ny, 1), mi = mg.createImageData(nx, ny), P = [], RB = [], PH = [], C = [], P2 = [], RB2 = [], PH2 = [], C2 = [], accent = mixRgb([255, 178, 92], c[1], .22);
    for (let py = 0; py < ny; py++){
      for (let px = 0; px < nx; px++){
        const X = (px + .5 - nx / 2) / (nx / 2) * span, Y = (ny * mid - py - .5) / (nx / 2) * span;
        let x = X, y = Y * co + D * si, z = Y * si - D * co, vx = 0, vy = -si, vz = co, n = 0, fell = false;
        const hx = y * vz - z * vy, hy = z * vx - x * vz, hz = x * vy - y * vx, h2 = hx * hx + hy * hy + hz * hz;
        for (let s = 0; s < 260; s++){
          const r2 = x * x + y * y + z * z, r = Math.sqrt(r2);
          if (r < 1.03){ fell = true; break; }
          if (r > D + 1 && s > 12) break;
          const st = Math.min(.8, Math.max(.03, (r - .92) * .1)), q = -1.5 * h2 / (r2 * r2 * r) * st, x0 = x, y0 = y, z0 = z;
          vx += x * q; vy += y * q; vz += z * q; x += vx * st; y += vy * st; z += vz * st;
          if ((y0 > 0) !== (y > 0) && n < 2){
            if (n && Math.abs(Math.hypot(X, Y) - 2.62) < .16) break;
            const f = y0 / (y0 - y), ix = x0 + (x - x0) * f, iz = z0 + (z - z0) * f, rr = Math.hypot(ix, iz);
            if (rr > R0 && rr < R1){
              // hotter and brighter inwards; the side coming towards us brighter still
              const v = Math.sqrt(.5 / rr), vl = Math.hypot(vx, vy, vz), cs = ((iz * vx - ix * vz) / rr) / vl, dop = Math.pow(Math.sqrt(1 - v * v) / (1 - v * cs), 2.1);
              const heat = Math.pow(R0 / rr, .9), raw = sstep(R0, R0 + .35, rr) * Math.pow(R0 / rr, 1.35) * sstep(R1, R1 - 4.6, rr) * dop * 1.55 * (n ? .5 : 1), I = raw / (1 + raw * .28), hot = clamp01(heat * (.55 + .45 * dop));
              const col = hot > .72 ? mixRgb(accent, [255, 248, 236], (hot - .72) / .28) : mixRgb([196, 52, 30], accent, clamp01((hot - .2) / .52));
              const pa = n ? P2 : P; pa.push((py * nx + px) * 4); (n ? RB2 : RB).push(Math.min(NR - 1, Math.floor((rr - R0) / (R1 - R0) * NR)) * NP); (n ? PH2 : PH).push(Math.floor((Math.atan2(iz, ix) / TAU + 1) * NP) % NP);
              (n ? C2 : C).push(col[0] * I / 255, col[1] * I / 255, col[2] * I / 255); n++;
            }
          }
        }
        if (fell) mi.data[(py * nx + px) * 4 + 3] = 255;
      }
      yield;
    }
    mg.putImageData(mi, 0, 0);
    // the gas: rings of streaks, each turning at its own speed
    const tex = new Uint8ClampedArray(NR * NP);
    for (let i = 0; i < NR; i++){ const ring = .5 + .6 * nz(i * .21, 3.7, 3); for (let j = 0; j < NP; j++){ const a = j / NP * TAU, n = nz(Math.cos(a) * 3.4 + 40, Math.sin(a) * 3.4 + 20 + i * .31, 4); tex[i * NP + j] = 255 * clamp01(ring * (.2 + 1.35 * sstep(.28, .78, n))); } if (i % 6 === 5) yield; }
    const [light, lg] = layer(null, nx, ny, 1), img = lg.createImageData(nx, ny), hits = (p, rb, ph, col) => ({ n: p.length, p: Uint32Array.from(p), rb: Uint32Array.from(rb), ph: Uint16Array.from(ph), c: Float32Array.from(col) });
    const one = hits(P, RB, PH, C), two = hits(P2, RB2, PH2, C2); for (const q of one.p) img.data[q + 3] = 255; for (const q of two.p) img.data[q + 3] = 255;
    const unit = w.small ? W * .086 : Math.min(H * .072, W * .042);     // a screen's worth of one Schwarzschild radius
    sc.bh = { mask, light, lg, img, one, two, tex, NR, NP, R0, R1, off: new Float32Array(NR), w: unit * span * 2, h: unit * span * 2 * ny / nx, x: W * .5, y: H * (w.small ? .83 : .87), mid, unit, spun: false };
  },
  spin(w, b, dt){
    const { one, two, tex, NR, NP, img, off } = b, d = img.data, fast = 1 + w.tense * 1.6 + w.boost * 2 + w.hush, sh = new Uint16Array(NR);
    for (let i = 0; i < NR; i++){ const r = b.R0 + (b.R1 - b.R0) * i / NR; off[i] = (off[i] + dt * fast * 62 * Math.pow(b.R0 / r, 1.5)) % NP; sh[i] = Math.floor(off[i]); }
    for (let i = 0, j = 0; i < one.n; i++, j += 3){ const v = tex[one.rb[i] + ((one.ph[i] + sh[one.rb[i] / NP]) & 511)], o = one.p[i]; d[o] = v * one.c[j]; d[o + 1] = v * one.c[j + 1]; d[o + 2] = v * one.c[j + 2]; }
    for (let i = 0, j = 0, last = -1; i < two.n; i++, j += 3){ const v = tex[two.rb[i] + ((two.ph[i] + sh[two.rb[i] / NP]) & 511)], o = two.p[i]; d[o] += v * two.c[j]; d[o + 1] += v * two.c[j + 1]; d[o + 2] += v * two.c[j + 2]; }
    b.lg.putImageData(img, 0, 0); b.spun = true;
  },
  // a tumbling rock: an uneven outline, planes meeting at a peak, lit from upper left
  rockSprite(seed, size, w, tone, hot = 0){
    const r = sceneRand(seed), n = 9, pts = [];
    for (let i = 0; i < n; i++){ const a = i / n * TAU, rr = size * (.62 + r() * .38); pts.push(size + Math.cos(a) * rr, size + Math.sin(a) * rr * .84); }
    const [cv, g] = layer(null, size * 2, size * 2, 2), poly = new Path2D();
    poly.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) poly.lineTo(pts[i], pts[i + 1]); poly.closePath();
    const base = tone || mixRgb(w.c[0], [152, 148, 178], .6), gr = g.createLinearGradient(size * .3, size * .2, size * 1.7, size * 1.8);
    gr.addColorStop(0, rgba(mixRgb(base, [255, 255, 255], .3))); gr.addColorStop(.5, rgba(base)); gr.addColorStop(1, rgba(mixRgb(base, [0, 0, 0], .72)));
    g.fillStyle = gr; g.fill(poly);
    g.save(); g.clip(poly);
    const px = size * (.82 + r() * .3), py = size * (.78 + r() * .3);
    for (let i = 0; i < n; i++){
      const j = (i + 1) % n, lit = (-((pts[i * 2] + pts[j * 2]) / 2 - size) * .62 - ((pts[i * 2 + 1] + pts[j * 2 + 1]) / 2 - size) * .5) / size;
      g.fillStyle = lit > 0 ? `rgba(255,255,255,${(lit * .2).toFixed(3)})` : `rgba(0,0,12,${(-lit * .4).toFixed(3)})`;
      g.beginPath(); g.moveTo(px, py); g.lineTo(pts[i * 2], pts[i * 2 + 1]); g.lineTo(pts[j * 2], pts[j * 2 + 1]); g.fill();
    }
    for (let i = 0; i < 4; i++){
      const x = size * (.55 + r() * .9), y = size * (.55 + r() * .9), cr = size * (.05 + r() * .08);
      g.fillStyle = 'rgba(0,0,14,.32)'; g.beginPath(); g.ellipse(x, y, cr, cr * .7, 0, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = .7; g.beginPath(); g.ellipse(x, y, cr, cr * .7, 0, .4, 2.3); g.stroke();
    }
    if (hot > .1){      // still glowing along its breaks
      g.lineCap = 'round'; for (const [lw, col] of [[size * .16, `rgba(255,90,20,${(.4 * hot).toFixed(3)})`], [size * .06, `rgba(255,214,120,${(.95 * hot).toFixed(3)})`]]){ g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); const jr = sceneRand(seed + 5); for (let i = 0; i < 2; i++){ const a = i * 2 + jr(), e0 = Math.floor(jr() * n), e1 = (e0 + 4) % n; for (let j = 0; j <= 6; j++){ const u = j / 6, x = lerp(pts[e0 * 2], pts[e1 * 2], u) + (jr() - .5) * size * .34, y = lerp(pts[e0 * 2 + 1], pts[e1 * 2 + 1], u) + (jr() - .5) * size * .34; j ? g.lineTo(x, y) : g.moveTo(x, y); } } g.stroke(); }
    }
    g.restore();
    g.strokeStyle = 'rgba(214,218,255,.28)'; g.lineWidth = .9; g.stroke(poly);
    return cv;
  },
  update(w, dt){
    const { W, H } = w, rnd = w.rnd;
    w.boost = Math.max(0, w.boost - dt * .5);
    if (w.dip){ const d = w.dip; d.u += dt / .9; if (d.u >= .5 && w.here !== d.to){ Living.finish(d.to.job); w.here = d.to; } if (d.u >= 1) w.dip = null; }
    const sc = w.here;
    for (const s of w.stars){ s.x -= s.z * (.0016 + w.boost * .05) * dt; if (s.x < -.01) s.x += 1.02; }
    const ml = w.moonlet, pl = sc.pl; ml.box = null;
    if (pl){
      const orb = pl.R * 2.5; ml.a += dt * .11;
      const ca = Math.cos(ml.a) * orb, sa = Math.sin(ml.a) * orb;
      ml.x = pl.x + ca * pl.B[0] + sa * pl.C[0] * 1.6; ml.y = pl.y + ca * pl.B[1] + sa * pl.C[1] * 1.6; ml.front = sa > 0; ml.r = Math.max(4, pl.R * .075);
      ml.box = { l: ml.x - ml.r, r: ml.x + ml.r, t: ml.y - ml.r, b: ml.y + ml.r };
      ml.alpha = Living.hits(ml.box, .35) ? 0 : 1;
    }
    for (const b of sc.bits || []){ const x = b.x + Math.sin(w.t * .13 + b.p) * 6, y = b.y + Math.sin(w.t * .17 + b.p * 2) * 5; b.box = { l: x - b.s, r: x + b.s, t: y - b.s, b: y + b.s }; Living.ease(b, b.box, dt, 14, b.d); }
    for (const s of sc.storms || []){ s.t -= dt; s.f = Math.max(0, (s.f || 0) - dt * 2.6); if (s.t < 0){ s.t = 2.5 + rnd() * 8; s.f = 1; } }
    if (sc.bh) for (const f of w.fall){ f.r -= dt * (.12 + 1.3 / (f.r * f.r)) * (1 + w.tense * 2.4); f.a += dt * 6.5 / Math.pow(f.r, 1.5); if (f.r < 2.3){ f.r = 8 + rnd() * 3.4; f.a = rnd() * TAU; } }
    // the satellite keeps to the top, above the timer
    if (w.satSize){
      const s = w.sat;
      s.u += dt / 80; if (s.u > 1.16) s.u = -.14;
      s.x = s.u * W; s.y = Math.max(28, Math.min(46, H * .044)) + Math.sin(w.t * .3) * 2; s.rot = -.1 + Math.sin(w.t * .21) * .07;
      s.box = { l: s.x - w.satSize * .56, r: s.x + w.satSize * .56, t: s.y - w.satSize * .3, b: s.y + w.satSize * .34 };
      Living.ease(s, s.box, dt, 24);
    }
    // a shooting star now and then, only where its whole path is clear of
    // words; a shower of them for the winner
    w.shootT -= dt * (1 + w.party * 7);
    if (w.shootT <= 0 && dt){
      w.shootT = 4 + rnd() * 7;
      for (let tries = 0; tries < 8; tries++){
        const dir = rnd() > .5 ? 1 : -1, ang = .3 + rnd() * .3, len = W * (.1 + rnd() * .12);
        const x = rnd() * W, y = H * (.02 + rnd() * .3), ex = x + dir * Math.cos(ang) * len, ey = y + Math.sin(ang) * len;
        if (ex < 0 || ex > W || Living.hits({ l: Math.min(x, ex) - 60, r: Math.max(x, ex) + 60, t: y - 8, b: ey + 8 })) continue;
        w.shoots.push({ x, y, vx: dir * Math.cos(ang), vy: Math.sin(ang), len, d: 0, tail: Math.min(110, len * .55) });
        break;
      }
    }
    w.shoots = w.shoots.filter(s => {
      s.d += W * .55 * dt;
      s.box = { l: s.x + s.vx * s.d - s.tail, r: s.x + s.vx * s.d + s.tail, t: s.y + s.vy * s.d - s.tail * .6, b: s.y + s.vy * s.d + 4 };
      return s.d < s.len + s.tail && !Living.hits({ l: s.box.l + s.tail * .5, r: s.box.r - s.tail * .5, t: s.box.t, b: s.box.b });
    });
    // the reveal's rocket and its fire
    const k = w.rocket;
    if (k){
      k.u += dt / 2.1;
      const e = k.u * k.u * (1.6 - .6 * k.u);     // gathering speed
      k.x = lerp(k.x0, k.x1, e); k.y = lerp(k.y0, k.y1, e);
      const L = w.rocketSize;
      k.box = { l: k.x - L * .75, r: k.x + L * .45, t: k.y - L * .2, b: k.y + L * .2 };
      for (let i = 0; i < (dt ? 5 : 0); i++){
        const back = L * (.55 + rnd() * .1), sp = 40 + rnd() * 90;
        w.sparks.push({ x: k.x - Math.cos(k.ang) * back, y: k.y - Math.sin(k.ang) * back + (rnd() - .5) * 5, vx: -Math.cos(k.ang) * sp, vy: -Math.sin(k.ang) * sp + (rnd() - .5) * 26, life: 0, max: .5 + rnd() * .9, s: 3 + rnd() * 5 });
      }
      if (k.u >= 1 || Living.hits(k.box)) w.rocket = null;
    }
    w.sparks = w.sparks.filter(p => {
      p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 1.5; p.vy *= 1 - dt * 1.5;
      return p.life < p.max && !Living.hits({ l: p.x - p.s, r: p.x + p.s, t: p.y - p.s, b: p.y + p.s });
    });
    w.puffs = w.puffs.filter(p => { p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 2.4; p.vy *= 1 - dt * 2.4; return p.life < p.max; });
    for (const o of w.loose){
      o.y += o.vy * dt; o.rot += o.vr * dt; if (o.y < -.14) o.y = 1.12; if (o.y > 1.14) o.y = -.12;
      const x = o.x * W, y = o.y * H; o.a = clamp01(o.a + (Living.overWords({ l: x - 46, r: x + 46, t: y - 46, b: y + 46 }, 12) ? -dt * 4 : dt * 1.5));
    }
  },
  flare(w){
    w.boost = 1;
    // a clear lane low on the screen, below the words
    const { W, H } = w, band = Living.band(H * .5, H * .97, w.rocketSize * .6 + 30, true);
    if (!band) return;
    const pad = w.rocketSize * .3 + 12, y0 = band[1] - pad, y1 = Math.max(band[0] + pad, y0 - H * .22);
    w.rocket = { u: 0, x0: -W * .12, y0, x1: W * 1.14, y1, ang: Math.atan2(y1 - y0, W * 1.26) };
    w.rocket.x = w.rocket.x0; w.rocket.y = y0;
    Living.say('whoosh', .8);
  },
  // an answer in: a kick from the jetpack
  answer(w, a){
    if (!a) return;
    for (let i = 0; i < 12; i++) w.puffs.push({ x: a.x + (w.rnd() - .5) * a.s * .4, y: a.y - a.s * .5, vx: (w.rnd() - .5) * 40, vy: 40 + w.rnd() * 60, life: 0, max: .5 + w.rnd() * .7, s: a.s * (.08 + w.rnd() * .12) });
  },
  boxes(w){
    const out = [], sc = w.here;
    if (w.satSize && w.sat.box) out.push({ name: 'satellite', ...w.sat.box, a: w.sat.alpha });
    for (const s of w.shoots) if (s.box) out.push({ name: 'shooting star', l: s.box.l + s.tail * .5, r: s.box.r - s.tail * .5, t: s.box.t, b: s.box.b, a: 1 });
    if (w.rocket && w.rocket.box) out.push({ name: 'rocket', ...w.rocket.box, a: 1 });
    for (const p of w.sparks) out.push({ name: 'rocket fire', l: p.x - p.s, r: p.x + p.s, t: p.y - p.s, b: p.y + p.s, a: 1 });
    if (w.moonlet.box) out.push({ name: 'little moon', ...w.moonlet.box, a: w.moonlet.alpha, d: .35 });
    for (const b of sc.bits || []) if (b.box) out.push({ name: 'a piece of the planet', ...b.box, a: b.alpha, d: b.d });
    return out;
  },
  draw(w){
    const { ctx: c, W, H, t } = w, V = Living, sc = w.here;
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    V.at(.04); c.drawImage(sc.bg, 0, 0, W, H);
    // the nebula breathes, and flushes at the reveal
    V.at(.1); c.globalCompositeOperation = 'lighter';
    c.globalAlpha = .1 + .07 * Math.sin(t * .23) + w.boost * .3;
    c.drawImage(sc.neb, 0, 0, W, H);
    // nearer stars: they twinkle, drift, and streak when the ship jumps
    for (const far of [true, false]){
      V.at(far ? .1 : .28);
      for (const s of w.stars){
        if (s.z < .62 !== far) continue;
        const x = s.x * W, y = s.y * H, tw = .5 + .5 * Math.sin(t * s.sp + s.p), sz = .9 + s.z * 1.5;
        const col = s.tint < .55 ? [255, 255, 255] : s.tint < .8 ? [200, 214, 255] : [255, 226, 196];
        c.globalAlpha = .3 + .7 * tw * s.z;
        c.fillStyle = rgba(col);
        if (w.boost > .05) c.fillRect(x, y, sz + w.boost * w.boost * s.z * 26, sz);
        else c.fillRect(x, y, sz, sz);
        if (s.z > .78){
          stamp(c, col, x + sz / 2, y + sz / 2, 7 + tw * 5, .32 * tw);
          c.globalAlpha = .5 * tw; const sp = 5 + tw * 6;
          c.fillRect(x + sz / 2 - sp, y + sz / 2 - .3, sp * 2, .6); c.fillRect(x + sz / 2 - .3, y + sz / 2 - sp, .6, sp * 2);
        }
      }
    }
    // shooting stars
    V.at(.6);
    for (const s of w.shoots){
      const hx = s.x + s.vx * s.d, hy = s.y + s.vy * s.d, fade = Math.min(1, s.d / 30) * Math.min(1, (s.len + s.tail - s.d) / s.tail);
      const tx = hx - s.vx * s.tail, ty = hy - s.vy * s.tail, gr = c.createLinearGradient(tx, ty, hx, hy);
      gr.addColorStop(0, 'rgba(160,190,255,0)'); gr.addColorStop(1, `rgba(255,255,255,${(.9 * fade).toFixed(3)})`);
      c.globalAlpha = 1; c.fillStyle = gr;
      c.beginPath(); c.moveTo(tx, ty); c.lineTo(hx - s.vy * 1.3, hy + s.vx * 1.3); c.lineTo(hx + s.vy * 1.3, hy - s.vx * 1.3); c.fill();
      stamp(c, [220, 232, 255], hx, hy, 9, .8 * fade);
    }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    if (sc.moon){
      const m = sc.moon; V.at(.2);
      c.globalCompositeOperation = 'lighter'; stamp(c, [150, 160, 220], m.x, m.y, m.r * 2.4, .22);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      c.drawImage(m.cv, m.x - m.r - 1, m.y - m.r - 1, m.r * 2 + 2, m.r * 2 + 2);
    }
    this['show_' + sc.name](w, sc, c);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    if (w.dip){ V.at(0); c.globalAlpha = Math.sin(Math.PI * Math.min(1, w.dip.u)) ** .6; c.fillStyle = rgba(mixRgb(w.c[0], [0, 0, 10], .5)); c.fillRect(-30, -30, W + 60, H + 60); c.globalAlpha = 1; }
    V.at(.6);
    this.drawSat(w);
    this.drawRocket(w);
    // the lines that hold the players, then the players
    V.at(1); c.globalCompositeOperation = 'source-over'; c.lineCap = 'round';
    for (const a of w.cast){
      const y = a.y - a.hop * a.s - a.s * .66, sw = Math.sin(t * .7 + a.p) * a.s * .5, side = a.seed % 2 ? 1 : -1; c.globalAlpha = a.show;
      for (const [lw, col] of [[a.s * .085, 'rgba(6,8,22,.55)'], [a.s * .05, rgba(mixRgb(a.col, [255, 255, 255], .35))]]){ c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(a.x + side * a.s * .3, y); c.bezierCurveTo(a.x + side * a.s * .9 + sw, y + a.s * .5, a.x - side * a.s * .2 - sw, y + a.s * .9, a.x + side * a.s * .35, H + a.s); c.stroke(); }
    }
    for (const p of w.puffs){ const f = p.life / p.max; stamp(c, [224, 236, 255], p.x, p.y, p.s * (1 + f * 2.4), (1 - f) * .75); }
    c.globalAlpha = 1;
    V.people();
  },
  show_giant(w, sc, c){
    // the giant, with its little moon passing behind and then in front
    const ml = w.moonlet, pl = sc.pl, V = Living, t = w.t;
    const moonlet = () => { if (ml.alpha && ml.box) c.drawImage(sc.moonletCv, ml.x - ml.r - 1, ml.y - ml.r - 1, ml.r * 2 + 2, ml.r * 2 + 2); };
    V.at(.35);
    c.globalCompositeOperation = 'lighter'; stamp(c, [255, 122, 176], pl.x, pl.y, pl.R * 1.75, .26 + w.boost * .2);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    if (!ml.front) moonlet();
    c.drawImage(pl.cv, pl.x - pl.size / 2, pl.y - pl.size / 2, pl.size, pl.size); V.quiet([6, 5, 30], .42 + .16 * w.boost);
    if (ml.front) moonlet();
    V.at(.75);
    for (const k of sc.rocks){
      c.save(); c.translate(k.x, k.y + Math.sin(t * .4 + k.p) * 3); c.rotate(Math.sin(t * k.va + k.p) * .4);
      c.drawImage(k.cv, -k.s, -k.s, k.s * 2, k.s * 2); c.restore();
    }
  },
  show_ember(w, sc, c){
    const e = sc.em, V = Living, t = w.t, beat = .5 + .5 * Math.sin(t * .8);
    V.at(.35);
    c.globalCompositeOperation = 'lighter'; stamp(c, [255, 96, 40], e.x + e.R * .45, e.y - e.R * .3, e.R * 2.1, .3 + .06 * beat + w.boost * .2);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    c.drawImage(e.cv, e.x - e.size / 2, e.y - e.size / 2, e.size, e.size);
    c.globalCompositeOperation = 'lighter'; stamp(c, [255, 170, 80], e.x + e.R * .28, e.y - e.R * .2, e.R * .9, .32 + .14 * beat);
    V.at(.45);
    for (const d of sc.dust){ const x = e.x + d.x + Math.sin(t * .1 + d.p) * 5, y = e.y + d.y + Math.cos(t * .12 + d.p) * 4; c.globalAlpha = .35 + .35 * Math.sin(t + d.p); c.fillStyle = d.s > 1.6 ? '#ffb070' : '#cdb4b0'; c.fillRect(x, y, d.s, d.s); }
    c.globalCompositeOperation = 'source-over';
    for (const b of sc.bits){
      if (b.alpha < .02 || !b.box) continue; V.at(b.d); const x = (b.box.l + b.box.r) / 2, y = (b.box.t + b.box.b) / 2;
      if (b.heat > .25){ c.globalCompositeOperation = 'lighter'; stamp(c, [255, 100, 40], x, y, b.s * 2, .3 * b.heat * b.alpha); c.globalCompositeOperation = 'source-over'; }
      c.globalAlpha = b.alpha; c.save(); c.translate(x, y); c.rotate(t * b.va * .4 + b.p); c.drawImage(b.cv, -b.s, -b.s, b.s * 2, b.s * 2); c.restore();
    }
  },
  show_cradle(w, sc, c){
    const { W, H, t } = w, V = Living;
    V.at(.14); c.globalCompositeOperation = 'lighter';
    for (const s of sc.young){
      const tw = .75 + .25 * Math.sin(t * 1.3 + s.p), R = s.s * 13;
      stamp(c, [120, 180, 255], s.x, s.y, R * 1.7, .3 * tw); stamp(c, [240, 248, 255], s.x, s.y, R * .42, .95);
      c.globalAlpha = .5 * tw; const g = glowSprite([200, 224, 255]); c.drawImage(g, s.x - R * 1.7, s.y - .8, R * 3.4, 1.6); c.drawImage(g, s.x - .8, s.y - R * 1.7, 1.6, R * 3.4);
    }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.imageSmoothingQuality = 'high';
    V.at(.42); c.drawImage(sc.pillars, 0, 0, W, H);
    V.quiet(mixRgb(w.c[0], [2, 8, 26], .6), .5);
  },
  show_shore(w, sc, c){
    const { W, t } = w, V = Living, L = sc.limb;
    V.at(.3); c.drawImage(L.cv, 0, L.y, W, L.h);
    c.globalCompositeOperation = 'lighter';
    // storms over the dark side, and curtains of aurora above it
    for (const s of sc.storms) if (s.f > .02) stamp(c, [190, 210, 255], s.x, s.y, s.s * (1.4 + .5 * Math.sin(t * 9 + s.p)), .5 * s.f * s.f);
    const veil = Living.sprite('veil', 10, 60, g => { const gr = g.createLinearGradient(0, 0, 0, 60); gr.addColorStop(0, 'rgba(150,80,255,0)'); gr.addColorStop(.45, 'rgba(120,110,255,.35)'); gr.addColorStop(.8, 'rgba(70,255,170,.8)'); gr.addColorStop(1, 'rgba(120,255,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, 10, 60); }, 1);
    const n = w.small ? 22 : 64;
    for (let i = 0; i < n; i++){ const u = i / n, x = W * (.6 + .44 * u) + Math.sin(t * .22 + u * 9) * 14, h = L.R * .035 * (.55 + .45 * Math.sin(u * 21 + t * .5)) * (.6 + .4 * Math.sin(u * 47 - t * .9)), y = L.edge(x) - 3; c.globalAlpha = .34 * Math.sin(Math.PI * u) * (.55 + .45 * Math.sin(u * 33 + t * 1.1)); c.drawImage(veil, x - W * .008, y - h, W * .016, h * 1.04); }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    V.quiet([2, 6, 22], .35);
  },
  show_home(w, sc, c){
    const { W, H, t } = w, V = Living, L = sc.limb, s = sc.sun, up = w.party, R = Math.max(14, H * .03), y = s.y + R * (1 - 1.7 * up);
    V.at(.3); c.globalCompositeOperation = 'lighter';
    stamp(c, [255, 176, 96], s.x, y, H * (.42 + .5 * up), .3 + .34 * up); stamp(c, [255, 236, 200], s.x, y, H * (.13 + .16 * up), .5 + .5 * up);
    c.globalAlpha = up; c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(s.x, y, R, 0, TAU); c.fill();
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    c.drawImage(L.cv, 0, L.y, W, L.h);
    c.globalCompositeOperation = 'lighter';
    // light catching the air along the edge, and in the lens
    c.globalAlpha = .5 + .5 * up; c.drawImage(glowSprite([255, 200, 140]), s.x - W * (.2 + .3 * up), s.y - 7, W * (.4 + .6 * up), 12);
    stamp(c, [255, 226, 180], s.x, s.y - R * .5 * up, H * (.06 + .06 * up), .8);
    for (const [f, r, col] of [[.35, .035, [255, 160, 90]], [.62, .02, [120, 220, 255]], [1.25, .06, [255, 120, 160]], [1.6, .028, [140, 160, 255]]]) stamp(c, col, lerp(s.x, W / 2, f), lerp(y, H * .46, f), H * r * 2, .13 * up);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    V.quiet([4, 6, 24], .3);
  },
  show_hole(w, sc, c){
    const { H, t } = w, V = Living, b = sc.bh, dt = Math.min(.08, Math.max(0, t - (b.t ?? t))); b.t = t;
    if (!b.spun || !w.lite || (b.n = (b.n || 0) + 1) % 2) this.spin(w, b, w.lite ? dt * 2 : dt);
    let g; [b.haze, g] = layer(b.haze, 78, 44, 1); g.clearRect(0, 0, 78, 44); g.imageSmoothingQuality = 'high'; g.drawImage(b.light, 0, 0, 78, 44);
    const x = b.x - b.w / 2, y = b.y - b.h * b.mid; c.imageSmoothingQuality = 'high';
    V.at(.3); c.globalCompositeOperation = 'lighter';
    stamp(c, [110, 70, 220], b.x, b.y, b.w * .62, .2); stamp(c, [255, 120, 60], b.x - b.unit * 2, b.y, b.w * .42, .16 + .1 * w.tense);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.drawImage(b.mask, x, y, b.w, b.h);
    c.globalCompositeOperation = 'lighter'; c.drawImage(b.light, x, y, b.w, b.h);
    c.globalAlpha = .5 + .3 * w.tense; c.drawImage(b.haze, x - b.w * .01, y - b.h * .01, b.w * 1.02, b.h * 1.02);
    // light that went right round before it got away
    c.globalAlpha = .9; for (const [lw, a] of [[b.unit * .16, .16], [b.unit * .05, .75]]){ const gr = c.createLinearGradient(b.x - b.unit * 2.7, 0, b.x + b.unit * 2.7, 0); gr.addColorStop(0, `rgba(255,244,226,${a})`); gr.addColorStop(1, `rgba(255,170,100,${a * .4})`); c.strokeStyle = gr; c.lineWidth = lw; c.beginPath(); c.arc(b.x, b.y, b.unit * 2.63, 0, TAU); c.stroke(); }
    // dust going round and in
    c.lineCap = 'round';
    for (const f of w.fall){
      const s = Math.sin(f.a), k = b.unit; if (s < 0 && f.r < 5.4 && Math.abs(Math.cos(f.a) * f.r) < 2.9) continue;
      const px = b.x + Math.cos(f.a) * f.r * k, py = b.y + s * f.r * k * .17, l = .05 + .3 / f.r;
      c.globalAlpha = (.25 + .6 * f.s) * Math.min(1, (11 - f.r) * .5); c.strokeStyle = f.r < 5 ? '#ffe2b8' : '#ff9a5a'; c.lineWidth = .8 + f.s * 1.4;
      c.beginPath(); c.moveTo(px, py); c.lineTo(b.x + Math.cos(f.a - l) * f.r * k, b.y + Math.sin(f.a - l) * f.r * k * .17); c.stroke();
    }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    V.quiet([2, 2, 14], .3);
  },

  // ── The players: astronauts on their lines ──
  stage(w){ const s = w.small ? 46 : Math.max(28, Math.min(76, w.H * .064)); return { s, y: w.H - s * .5, x0: w.small ? 60 : Math.max(150, w.W * .155) }; },
  actor(w, c, a){
    const s = a.s, t = w.t, k = s / 50, side = a.seed % 2 ? 1 : -1, col = a.col, i = w.team.indexOf(col), drift = Math.sin(t * .8 + a.p * 2);
    // weightless: a slow roll, and for a right answer a somersault
    if (a.joy > .2){ if (!a.up) a.up = w.T; } else a.up = 0;
    const u = a.up ? (w.T - a.up) - (a.seed % 5) * .12 : 0, flip = u > 0 && (!a.place || a.place === 1) ? side * TAU * sstep(0, 1.15, u % (a.place ? 5.4 : 2.6)) : 0;
    const rot = Math.sin(t * .55 + a.p) * .09 + flip + a.sag * side * (.62 + .2 * Math.sin(t * .8 + a.p)), x = a.x, y = a.y - a.hop * s - 37 * k + drift * 2.6 * k + a.sag * 6 * k;
    c.translate(x, y); c.rotate(rot); c.scale(k, k * (1 + .1 * w.hush));
    // the jets: a puff to hold still, a proper burn on the way up
    const jet = Math.max(a.hv > .2 ? 1 : 0, a.joy * .7, Math.max(0, Math.sin(t * 1.1 + a.p)) ** 14 * .7);
    if (jet > .04){ c.globalCompositeOperation = 'lighter'; for (const d of [-1, 1]){ const l = 13 + 20 * jet * (.8 + .2 * Math.sin(t * 41 + d)), g = c.createLinearGradient(0, 14, 0, 14 + l); g.addColorStop(0, `rgba(214,240,255,${(.95 * jet).toFixed(3)})`); g.addColorStop(1, 'rgba(90,150,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(d * 13 - 3.4, 14); c.lineTo(d * 13 + 3.4, 14); c.lineTo(d * 13, 14 + l); c.fill(); } c.globalCompositeOperation = 'source-over'; }
    c.drawImage(Living.sprite('suit' + i, 84, 84, g => {
      g.translate(42, 42); g.lineCap = g.lineJoin = 'round';
      const lit = (x0, x1, a0 = '#ffffff', a1 = '#c3cbe0', a2 = '#7a83a6') => { const q = g.createLinearGradient(x0, -10, x1, 10); q.addColorStop(0, a0); q.addColorStop(.55, a1); q.addColorStop(1, a2); return q; }, hue = rgba(mixRgb(col, [255, 255, 255], .08)), dark = rgba(mixRgb(col, [16, 18, 44], .45));
      // the pack
      g.fillStyle = lit(-22, 22, '#d6dbec', '#9aa2c0', '#565d7e'); g.beginPath(); g.roundRect(-21, -22, 42, 34, 7); g.fill(); g.fillStyle = '#4a5072'; for (const d of [-1, 1]){ g.beginPath(); g.moveTo(d * 13 - 3, 10); g.lineTo(d * 13 + 3, 10); g.lineTo(d * 13 + 5, 16); g.lineTo(d * 13 - 5, 16); g.fill(); }
      // legs, a little bent, and boots
      for (const d of [-1, 1]){
        g.strokeStyle = '#69718f'; g.lineWidth = 14; g.beginPath(); g.moveTo(d * 7, 10); g.quadraticCurveTo(d * 12, 20, d * 9, 29); g.stroke();
        g.strokeStyle = lit(d * 9 - 7, d * 9 + 8); g.lineWidth = 12; g.stroke();
        g.strokeStyle = hue; g.lineWidth = 12.4; g.lineCap = 'butt'; g.beginPath(); g.moveTo(d * 10.4, 18); g.lineTo(d * 10.8, 21); g.stroke(); g.lineCap = 'round';
        g.fillStyle = dark; g.beginPath(); g.roundRect(d * 9 - 8, 27, 16, 9, [4, 4, 5, 5]); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(d * 9 - 6, 28.4, 12, 1.4);
      }
      // the body
      g.fillStyle = lit(-17, 19); g.beginPath(); g.roundRect(-17, -19, 34, 33, [10, 10, 12, 12]); g.fill();
      g.strokeStyle = 'rgba(70,78,112,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-15, 3); g.quadraticCurveTo(0, 7, 15, 3); g.moveTo(0, 6); g.lineTo(0, 13); g.stroke();
      g.fillStyle = hue; g.beginPath(); g.roundRect(-17, -13, 5.5, 13, 2); g.roundRect(11.5, -13, 5.5, 13, 2); g.fill();
      g.fillStyle = '#2a3050'; g.beginPath(); g.roundRect(-9, -9, 18, 11, 2.5); g.fill(); g.fillStyle = '#59e3a0'; g.fillRect(-6.6, -6.8, 6, 3.4); g.fillStyle = '#ff6a5a'; g.beginPath(); g.arc(3.2, -5.2, 1.5, 0, TAU); g.fill(); g.fillStyle = '#ffc94a'; g.beginPath(); g.arc(6.4, -5.2, 1.5, 0, TAU); g.fill(); g.fillStyle = '#7f88ad'; g.fillRect(-6.6, -1.6, 13, 1.3);
      g.strokeStyle = '#8d95b6'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-8, -1); g.bezierCurveTo(-15, 5, -13, 11, -17, 8); g.stroke();
    }, 3), -42, -42, 84, 84);
    // arms, adrift; up in the air for a right answer
    const arm = d => { const wv = Math.sin(t * 1.1 + a.p + d * 1.3) * 3, ex = lerp(lerp(24, 25, a.joy), 24, a.sag), ey = lerp(lerp(-7 + wv * .5, -25, a.joy), 1, a.sag), hx = lerp(lerp(28, 24 + Math.sin(t * 9 + a.p + d) * 4, a.joy), 34, a.sag), hy = lerp(lerp(-20 + wv, -47, a.joy), 5 + wv, a.sag);
      for (const [lw, cl] of [[12, '#69718f'], [10, '#e8ecf8']]){ c.strokeStyle = cl; c.lineWidth = lw; c.beginPath(); c.moveTo(d * 15, -12); c.quadraticCurveTo(d * ex, ey, d * hx, hy); c.stroke(); } c.fillStyle = rgba(mixRgb(col, [16, 18, 44], .3)); c.beginPath(); c.arc(d * hx, hy, 5.4, 0, TAU); c.fill(); };
    c.lineCap = 'round'; arm(-1); arm(1);
    // the helmet, and who's in it
    const hy = -33, R = 28;
    c.drawImage(Living.sprite('shell' + i, 76, 76, g => {
      g.translate(38, 38); const q = g.createRadialGradient(-11, -13, 3, 0, 0, 32); q.addColorStop(0, '#ffffff'); q.addColorStop(.6, '#d8deee'); q.addColorStop(1, '#7c86aa');
      g.fillStyle = rgba(mixRgb(col, [20, 22, 50], .12)); for (const d of [-1, 1]){ g.beginPath(); g.roundRect(d * 30 - 4, -9, 8, 18, 4); g.fill(); }
      g.fillStyle = q; g.beginPath(); g.arc(0, 0, 30, 0, TAU); g.fill();
      const v = g.createRadialGradient(-6, -8, 2, 0, 0, 25); v.addColorStop(0, '#33427e'); v.addColorStop(1, '#0b1030'); g.fillStyle = v; g.beginPath(); g.ellipse(0, 1, 25, 24.4, 0, 0, TAU); g.fill();
    }, 3), -38, hy - 38, 76, 76);
    Living.face(c, a, 0, hy + 1, 37.5, 0);
    c.drawImage(Living.sprite('visor' + i, 76, 76, g => {
      g.translate(38, 38); const q = g.createLinearGradient(-20, -24, 16, 22); q.addColorStop(0, 'rgba(255,255,255,.42)'); q.addColorStop(.32, 'rgba(170,200,255,.07)'); q.addColorStop(.75, 'rgba(120,160,255,.04)'); q.addColorStop(1, 'rgba(255,190,220,.3)');
      g.fillStyle = q; g.beginPath(); g.ellipse(0, 1, 25, 24.4, 0, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.arc(0, 1, 20.5, Math.PI * 1.1, Math.PI * 1.36); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-6.6, -18.4, 1.3, 0, TAU); g.fill();
      const b = g.createLinearGradient(-22, -20, 22, 20); b.addColorStop(0, '#ffe9b0'); b.addColorStop(.5, '#d59b3c'); b.addColorStop(1, '#7c531c'); g.strokeStyle = b; g.lineWidth = 2.6; g.beginPath(); g.ellipse(0, 1, 25.4, 24.8, 0, 0, TAU); g.stroke();
      g.fillStyle = rgba(mixRgb(col, [255, 255, 255], .05)); g.beginPath(); g.roundRect(-5, -30.5, 10, 5, 2); g.fill();
    }, 3), -38, hy - 38, 76, 76);
    // a beacon: red when things have gone wrong
    c.strokeStyle = '#aab2cf'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(side * 26, hy - 14); c.lineTo(side * 31, hy - 29); c.stroke();
    const on = a.sag > .4 ? Math.sin(t * 5 + a.p) > 0 : Math.sin(t * 1.8 + a.p) > .7, bc = a.sag > .4 ? [255, 70, 60] : [110, 255, 190]; c.fillStyle = on ? rgba(bc) : '#5a6184'; c.beginPath(); c.arc(side * 31, hy - 30, 2.4, 0, TAU); c.fill();
    if (on){ c.globalCompositeOperation = 'lighter'; stamp(c, bc, side * 31, hy - 30, 10, .8 * a.show); c.globalCompositeOperation = 'source-over'; }
    a.fx = x + Math.sin(rot) * 33 * k; a.fy = y - Math.cos(rot) * 33 * k; a.fs = s * .94; a.cap = 1;
  },

  // ── In front of the screen: the cockpit ──
  front(w, f){
    if (w.small) return;
    const { W, H, t } = w, V = Living, q = Math.max(.8, Math.min(1.7, H / 720)), k = w.cam, ox = k.x * w.lean * 1.5 + k.sx, oy = k.y * w.lean * .75 + k.sy, red = w.tense;
    // things nobody strapped down
    V.at(1.35, f);
    for (const o of w.loose) if (o.a > .02){ const [cv, a, b] = this.odd(o.kind), z = q * 1.05; f.save(); f.globalAlpha = o.a * .92; f.translate(o.x * W + Math.sin(t * .23 + o.vr * 40) * 9, o.y * H); f.rotate(o.rot); f.drawImage(cv, -a / 2 * z, -b / 2 * z, a * z, b * z); if (o.kind === 'mug'){ const s = Math.sin(t * 2.1), p = f.createRadialGradient(-4 * z, -56 * z, 1, 0, -50 * z, 15 * z); p.addColorStop(0, '#d79a62'); p.addColorStop(.5, '#6d3f20'); p.addColorStop(1, '#3a1d0c'); f.fillStyle = p; f.beginPath(); f.ellipse(3 * z, -52 * z, (12 + s) * z, (11 - s) * z, s * .4, 0, TAU); f.fill(); f.beginPath(); f.arc(-15 * z, -(66 + s * 2) * z, 4.2 * z, 0, TAU); f.fill(); } f.restore(); }
    // the frame: struts across the top corners, rails between, a strip of light all the way round
    const M = 40 * q, X0 = ox - M, Y0 = oy - M, strut = Living.sprite('strut', 280, 260, g => {
      const p = new Path2D('M0 0H280V47C240 48 214 50 178 62C120 84 84 116 64 172C54 200 50 226 50 260H0Z'), m = g.createLinearGradient(20, 20, 130, 130);
      m.addColorStop(0, '#0b0e1c'); m.addColorStop(.6, '#1d2238'); m.addColorStop(1, '#3a4160'); g.fillStyle = m; g.fill(p); g.save(); g.clip(p);
      g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 2; g.stroke(new Path2D('M280 32C224 33 200 36 166 48C106 72 70 108 50 164C41 190 38 224 38 260')); g.strokeStyle = 'rgba(160,180,240,.13)'; g.lineWidth = 1; g.stroke(new Path2D('M280 34C225 35 201 38 167 50C107 74 71 110 51 166C42 192 39 226 39 260'));
      g.fillStyle = 'rgba(0,0,0,.45)'; for (let i = 0; i < 4; i++){ g.save(); g.translate(74 + i * 8, 74); g.rotate(-.78); g.beginPath(); g.roundRect(-2, -12, 4, 24, 2); g.fill(); g.restore(); } g.restore();
      for (const [x, y] of [[214, 30], [168, 38], [126, 58], [90, 90], [60, 134], [44, 184]]){ g.fillStyle = '#0a0d1a'; g.beginPath(); g.arc(x, y + .8, 3.6, 0, TAU); g.fill(); g.fillStyle = '#59628a'; g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(x - .8, y - .9, 1.1, 0, TAU); g.fill(); }
    }, 1.5 * q);
    const glow = red > .02 ? [255, 60, 50] : w.c[1], ga = red > .02 ? .35 + .65 * red * (.6 + .4 * Math.sin(w.T * 4.6)) : .3 + .08 * Math.sin(t * .8);
    f.setTransform(w.dpr, 0, 0, w.dpr, 0, 0); f.globalAlpha = 1;
    let m = f.createLinearGradient(0, Y0, 0, Y0 + 47 * q); m.addColorStop(0, '#0b0e1c'); m.addColorStop(1, '#272d46'); f.fillStyle = m; f.fillRect(X0 + 279 * q, Y0, W + 2 * M - 558 * q, 47 * q);
    for (const d of [0, 1]){ const x = d ? W + ox + M - 50 * q : X0; m = f.createLinearGradient(d ? x + 50 * q : x, 0, d ? x : x + 50 * q, 0); m.addColorStop(0, '#0b0e1c'); m.addColorStop(1, '#2a3049'); f.fillStyle = m; f.fillRect(x, Y0 + 259 * q, 50 * q, H + 2 * M - 260 * q); }
    for (const d of [1, -1]){ f.setTransform(w.dpr * d * q, 0, 0, w.dpr * q, w.dpr * (d > 0 ? X0 : W + ox + M), w.dpr * Y0); f.drawImage(strut, 0, 0, 280, 260); }
    // the console: its two ends rise at the bottom corners, round the buttons that live there
    const end = m => Living.sprite('console' + m, 330, 200, g => {
      const p = new Path2D('M0 20H50C50 44 56 54 82 58C118 63 138 84 168 104C202 126 244 132 300 136L322 200H0Z'), a = g.createLinearGradient(70, 30, 100, 190); a.addColorStop(0, '#4a5278'); a.addColorStop(.2, '#272d47'); a.addColorStop(1, '#0c0f1d'); g.fillStyle = a; g.fill(p);
      g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1.5; g.stroke(new Path2D('M38 20C39 52 52 66 80 70C112 75 130 95 160 115C196 138 240 144 304 148'));
      if (!m){ g.fillStyle = '#050a12'; g.beginPath(); g.arc(136, 136, 21, 0, TAU); g.fill(); g.strokeStyle = '#59628a'; g.lineWidth = 2.2; g.stroke(); g.strokeStyle = 'rgba(80,255,190,.28)'; g.lineWidth = .8; for (const r of [7, 14]){ g.beginPath(); g.arc(136, 136, r, 0, TAU); g.stroke(); } g.beginPath(); g.moveTo(117, 136); g.lineTo(155, 136); g.moveTo(136, 117); g.lineTo(136, 155); g.stroke(); }
      else { g.fillStyle = '#050a12'; g.beginPath(); g.roundRect(108, 116, 58, 38, 5); g.fill(); g.strokeStyle = '#59628a'; g.lineWidth = 2; g.stroke(); }
    }, 1.5 * q), edge = this.edge || (this.edge = new Path2D('M50 20C50 44 56 54 82 58C118 63 138 84 168 104C202 126 244 132 300 136')), arch = this.arch || (this.arch = new Path2D('M280 47C240 48 214 50 178 62C120 84 84 116 64 172C54 200 50 226 50 260'));
    for (const d of [1, -1]){
      const B = w.dpr * (H + oy - 160 * q), X = w.dpr * (d > 0 ? X0 : W + ox + M);
      f.setTransform(w.dpr * d * q, 0, 0, w.dpr * q, X, B);
      f.globalAlpha = 1; f.drawImage(end(d < 0 ? 1 : 0), 0, 0, 330, 200);
      f.globalCompositeOperation = 'lighter';
      if (d > 0){         // the radar goes round
        const a = t * 1.5; for (let i = 0; i < 14; i++){ f.globalAlpha = .3 * (1 - i / 14); f.fillStyle = '#5affc0'; f.beginPath(); f.moveTo(136, 136); f.arc(136, 136, 19, a - (i + 1) * .09, a - i * .09); f.fill(); }
        for (const [x, y, p] of [[144, 127, .4], [128, 145, 2.6], [126, 128, 4.1]]){ const v = 1 - (((a - p) % TAU) + TAU) % TAU / TAU; f.globalAlpha = v * v; f.fillStyle = red > .4 ? '#ff6a5a' : '#c8ffe8'; f.beginPath(); f.arc(x, y, 1.8, 0, TAU); f.fill(); }
      } else for (let i = 0; i < 7; i++){ const v = .25 + .7 * Math.abs(Math.sin(t * (1.1 + i * .23) + i * 1.9)) * (.6 + .4 * Math.max(w.boost, red)); f.globalAlpha = .85; f.fillStyle = red > .4 ? '#ff6a5a' : i > 4 ? '#ffc94a' : '#5affc0'; for (let j = 0; j < 6; j++) if (j / 6 < v) f.fillRect(113 + i * 7.1, 147 - j * 5, 5, 3.4); }
      for (let i = 0; i < 6; i++){ const on = Math.sin(t * (.9 + i * .37) + i * 2.3 + d) > -.1, x = 186 + i * 17, y = 142 + i * 1.6; f.globalAlpha = on ? .95 : .2; const cl = red > .4 ? [255, 80, 66] : [[90, 255, 190], [255, 201, 74], [120, 170, 255]][i % 3]; f.fillStyle = rgba(cl); f.beginPath(); f.arc(x, y, 2.5, 0, TAU); f.fill(); if (on) stamp(f, cl, x, y, 9, .4); }
      // the strip of light, round the whole window
      f.globalAlpha = 1; f.lineCap = 'butt';
      for (const [lw, a] of [[12, .1], [5, .2], [1.8, .85]]){
        f.strokeStyle = rgba(glow, a * ga); f.lineWidth = lw; f.setTransform(w.dpr * d * q, 0, 0, w.dpr * q, X, B); f.stroke(edge);
        f.setTransform(w.dpr * d * q, 0, 0, w.dpr * q, X, w.dpr * Y0); f.stroke(arch);
        f.beginPath(); f.moveTo(50, 260); f.lineTo(50, (H - 100 * q + 0 * oy) / q); if (d > 0){ f.moveTo(280, 47); f.lineTo((W + 2 * M) / q - 280, 47); } f.stroke();
      }
      f.globalCompositeOperation = 'source-over';
    }
    f.globalAlpha = 1;
  },
  // what floats about the cabin, painted small so it looks out of focus
  odd(kind){
    if (kind === 'mug') return [Living.sprite('mug', 100, 90, g => { g.lineCap = 'round'; g.strokeStyle = '#a9b1cf'; g.lineWidth = 8; g.beginPath(); g.arc(72, 48, 14, -1.2, 1.3); g.stroke(); const m = g.createLinearGradient(20, 0, 72, 0); m.addColorStop(0, '#ffffff'); m.addColorStop(.6, '#ccd3ea'); m.addColorStop(1, '#8a93b8'); g.fillStyle = m; g.beginPath(); g.roundRect(20, 18, 52, 60, [4, 4, 12, 12]); g.fill(); g.fillStyle = '#4a2a14'; g.beginPath(); g.ellipse(46, 20, 25, 5.4, 0, 0, TAU); g.fill(); g.fillStyle = rgba(Living.w.c[1]); g.beginPath(); g.arc(44, 50, 10, 0, TAU); g.fill(); g.strokeStyle = rgba(Living.w.c[2]); g.lineWidth = 3; g.beginPath(); g.ellipse(44, 50, 17, 4.6, -.35, 0, TAU); g.stroke(); }, .7), 100, 90];
    if (kind === 'pen') return [Living.sprite('pen', 120, 20, g => { const m = g.createLinearGradient(0, 4, 0, 16); m.addColorStop(0, '#ffffff'); m.addColorStop(.5, rgba(Living.w.c[1])); m.addColorStop(1, '#20254a'); g.fillStyle = m; g.beginPath(); g.roundRect(16, 4, 88, 12, 5); g.fill(); g.fillStyle = '#c9d0e6'; g.beginPath(); g.moveTo(16, 5); g.lineTo(2, 10); g.lineTo(16, 15); g.fill(); g.fillStyle = '#e9edf8'; g.fillRect(72, 2, 28, 3); g.fillRect(98, 6, 14, 8); }, .7), 120, 20];
    return [Living.sprite('wrench', 120, 44, g => { const m = g.createLinearGradient(0, 8, 0, 36); m.addColorStop(0, '#eef1fb'); m.addColorStop(.5, '#9aa3c4'); m.addColorStop(1, '#4b5376'); g.fillStyle = m; g.beginPath(); g.roundRect(24, 15, 74, 14, 5); g.fill(); g.beginPath(); g.arc(100, 22, 16, 0, TAU); g.arc(100, 22, 7.5, 0, TAU, true); g.fill('evenodd'); g.beginPath(); g.arc(18, 22, 17, .6, TAU - .6); g.lineTo(18, 22); g.fill(); }, .7), 120, 44];
  },
  // Each answer is a little ship: plates bolted on, brackets that lock on
  // as it arrives, and a thruster on its outer end that burns for the
  // right one and dies on the others
  decor(w, f, t){
    const T = w.t, z = Math.min(1.25, t.h / 74) * (w.small ? .72 : 1), d = t.side, mid = (t.t + t.b) / 2;
    f.lineCap = 'round';
    if (t.kind === 'answer'){
      const x = d < 0 ? t.l : t.r, gap = (d < 0 ? t.l : w.W - t.r) - 3, fire = t.win ? 1 : t.dim ? 0 : .42 + .1 * Math.sin(T * 1.3 + t.seed), L = Math.min(gap - 12 * z, (t.win ? 92 : 40) * z * (.86 + .1 * Math.sin(T * 37 + t.seed) + .06 * Math.sin(T * 61))), grow = sstep(0, .5, t.age);
      if (fire && L > 3) for (const y of [mid - 13 * z, mid + 13 * z]){
        const x0 = x + d * 11 * z, g = f.createLinearGradient(x0, 0, x0 + d * L, 0); g.addColorStop(0, `rgba(226,244,255,${(.95 * grow).toFixed(2)})`); g.addColorStop(.3, rgba([96, 168, 255], .7 * grow)); g.addColorStop(1, 'rgba(70,110,255,0)');
        f.globalCompositeOperation = 'lighter'; f.fillStyle = g; f.beginPath(); f.moveTo(x0, y - 5 * z * (1 + fire * .4)); f.quadraticCurveTo(x0 + d * L * .45, y - 6 * z * (1 + fire * .5), x0 + d * L, y); f.quadraticCurveTo(x0 + d * L * .45, y + 6 * z * (1 + fire * .5), x0, y + 5 * z * (1 + fire * .4)); f.fill(); stamp(f, [130, 190, 255], x0 + d * 5, y, 18 * z * (1 + fire), .5 * fire * grow); f.globalAlpha = 1; f.globalCompositeOperation = 'source-over';
      } else if (t.dim){ for (let i = 0; i < 3; i++){ const u = (T * .5 + i / 3) % 1; stamp(f, [150, 156, 190], x + d * (12 + u * 26) * z, mid - u * 16 * z, (4 + 9 * u) * z, .3 * (1 - u)); } f.globalAlpha = .55; }
      f.drawImage(Living.sprite('nozzle' + d, 18, 64, g => { if (d > 0){ g.translate(18, 0); g.scale(-1, 1); } const m = g.createLinearGradient(0, 0, 18, 0); m.addColorStop(0, '#8b94ba'); m.addColorStop(1, '#2e3452'); g.fillStyle = m; for (const y of [19, 45]){ g.beginPath(); g.moveTo(18, y - 5); g.lineTo(18, y + 5); g.lineTo(4, y + 8.5); g.lineTo(4, y - 8.5); g.fill(); g.fillStyle = '#10142a'; g.fillRect(4, y - 8.5, 2, 17); g.fillStyle = m; } g.fillStyle = '#3a4163'; g.beginPath(); g.roundRect(13, 8, 5, 48, 2); g.fill(); }, 3), d < 0 ? x - 14 * z : x - 4 * z, mid - 32 * z, 18 * z, 64 * z);
    }
    // the lock
    const inn = sstep(.05, .5, t.age), o = lerp(30, t.win ? 4 + 2 * Math.sin(T * 5) : 3.5, inn), l = 15 * z, va = t.win ? 1 : Math.max(.32, 1.4 - t.age * .5) * inn;
    f.globalAlpha *= clamp01(va); f.strokeStyle = t.win ? '#ffffff' : rgba(w.c[1]); f.lineWidth = t.win ? 3 : 2; f.lineJoin = 'round'; f.beginPath();
    for (const [x, y, sx, sy] of [[t.l - o, t.t - o, 1, 1], [t.r + o, t.t - o, -1, 1], [t.l - o, t.b + o, 1, -1], [t.r + o, t.b + o, -1, -1]]){ f.moveTo(x, y + sy * l); f.lineTo(x, y + sy * 4); f.quadraticCurveTo(x, y, x + sx * 4, y); f.lineTo(x + sx * l, y); } f.stroke();
  },
  critter(w, f, k, s){       // a small rover, very pleased to be here
    const u = s / 26, T = w.T, up = k.joy > 0 ? 5 : 0, eye = k.moving ? k.dir * 2.4 : Math.sin(T * 1.2) * 2.6;
    f.translate(k.x, k.y - (k.joy ? Math.abs(Math.sin(k.p)) * 6 : 0)); f.scale(u, u); f.lineCap = 'round'; f.lineJoin = 'round';
    f.fillStyle = '#262c48'; f.beginPath(); f.roundRect(-13, -8, 26, 8, 4); f.fill();
    for (let i = -1; i < 2; i++){ f.fillStyle = '#8f98bd'; f.beginPath(); f.arc(i * 8, -4, 3, 0, TAU); f.fill(); f.strokeStyle = '#3a4163'; f.lineWidth = 1; f.beginPath(); f.moveTo(i * 8 + Math.cos(k.p) * 2.4, -4 + Math.sin(k.p) * 2.4); f.lineTo(i * 8 - Math.cos(k.p) * 2.4, -4 - Math.sin(k.p) * 2.4); f.stroke(); }
    const b = f.createLinearGradient(0, -19, 0, -7); b.addColorStop(0, '#ffffff'); b.addColorStop(1, '#a8b1d0'); f.fillStyle = b; f.beginPath(); f.roundRect(-11, -18, 22, 11, 3.5); f.fill(); f.fillStyle = rgba(w.c[1]); f.fillRect(-11, -12, 22, 2.4);
    f.strokeStyle = '#8f98bd'; f.lineWidth = 2.4; f.beginPath(); f.moveTo(0, -18); f.lineTo(0, -22 - up); f.stroke(); f.lineWidth = 1.2; f.beginPath(); f.moveTo(-8, -18); f.lineTo(-10, -26); f.stroke(); f.fillStyle = Math.sin(T * 4) > 0 ? '#ff6a5a' : '#7a3a4a'; f.beginPath(); f.arc(-10, -27, 1.7, 0, TAU); f.fill();
    f.fillStyle = '#e9edf8'; f.beginPath(); f.roundRect(-8.5, -32 - up, 17, 11, 4.5); f.fill(); f.fillStyle = '#0c1130'; f.beginPath(); f.roundRect(-6.5, -30.5 - up, 13, 8, 3.4); f.fill();
    f.strokeStyle = f.fillStyle = '#7dffd8'; f.lineWidth = 1.7; if (k.joy > 0){ f.beginPath(); f.arc(-2.8, -25.4 - up, 1.8, Math.PI, TAU); f.stroke(); f.beginPath(); f.arc(2.8, -25.4 - up, 1.8, Math.PI, TAU); f.stroke(); } else { const bl = Math.sin(T * .9) > .985 ? .3 : 1; f.beginPath(); f.ellipse(-2.6 + eye * .6, -26.5 - up, 1.5, 2 * bl, 0, 0, TAU); f.ellipse(2.6 + eye * .6, -26.5 - up, 1.5, 2 * bl, 0, 0, TAU); f.fill(); }
  },
  // red alert, slow enough to be a warning and not a strobe
  tension(w, f, k){
    const { W, H } = w, R = Math.hypot(W, H) / 2, v = k * (.62 + .38 * Math.sin(w.T * 4.6)), gr = f.createRadialGradient(W / 2, H * .46, R * .62, W / 2, H * .46, R * 1.06);
    gr.addColorStop(0, 'rgba(255,30,40,0)'); gr.addColorStop(1, `rgba(255,30,40,${(.5 * v).toFixed(3)})`); f.fillStyle = gr; f.fillRect(0, 0, W, H);
  },
  // the jump: stars run out into lines, the lines into light, and the
  // light opens on somewhere else
  SWEEP: [.55, .7],
  sweep(w, f, u){
    const { W, H } = w, cx = W / 2, cy = H * .46, R = Math.hypot(W, H) * .6, into = Math.min(1, u * 2), out = Math.max(0, u * 2 - 1), hole = out * out * (3 - 2 * out) * R * 1.1, full = sstep(.35, .92, into);
    f.save(); f.beginPath(); f.rect(0, 0, W, H); if (hole > 0) f.arc(cx, cy, hole, 0, TAU, true); f.clip();
    const g = f.createRadialGradient(cx, cy, 0, cx, cy, R * 1.05); g.addColorStop(0, '#cfe2ff'); g.addColorStop(.22, '#7fa8ff'); g.addColorStop(.6, '#3549c8'); g.addColorStop(1, '#141a5c'); f.globalAlpha = full; f.fillStyle = g; f.fillRect(0, 0, W, H);
    f.globalCompositeOperation = 'lighter';
    for (let q = 0; q < 3; q++){
      f.beginPath();
      for (const s of w.warp){
        if (Math.floor(s.c * 3) !== q) continue;
        const go = Math.max(0, into * 1.35 - s.o * .35), r1 = R * (.05 + go * go * 1.15) + hole, r0 = r1 * (1 - Math.min(.85, go * 1.1)), wd = (1 + s.w * 3.4) * (.4 + go * 1.7), ca = Math.cos(s.a), sa = Math.sin(s.a);
        f.moveTo(cx + ca * r0, cy + sa * r0); f.lineTo(cx + ca * r1 - sa * wd, cy + sa * r1 + ca * wd); f.lineTo(cx + ca * (r1 + wd * 2), cy + sa * (r1 + wd * 2)); f.lineTo(cx + ca * r1 + sa * wd, cy + sa * r1 - ca * wd); f.closePath();
      }
      f.globalAlpha = (.4 + .5 * into) * (1 - out * .5); f.fillStyle = ['#ffffff', '#a9c8ff', rgba(mixRgb(w.c[2], [255, 255, 255], .3))][q]; f.fill();
    }
    f.restore();
    if (hole > 0 && out < .96){ f.globalCompositeOperation = 'lighter'; for (const [lw, a] of [[34, .16], [14, .3], [4, .8]]){ f.globalAlpha = a * (1 - out); f.strokeStyle = '#bcd4ff'; f.lineWidth = lw; f.beginPath(); f.arc(cx, cy, hole, 0, TAU); f.stroke(); } }
  },
  drawSat(w){
    const s = w.sat; if (!w.satSize || s.alpha < .02) return;
    const c = w.ctx, t = w.t;
    c.save(); c.translate(s.x, s.y); c.rotate(s.rot); c.scale(w.satSize / 84, w.satSize / 84); c.globalAlpha = s.alpha;
    c.strokeStyle = '#b4bace'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-41, 0); c.lineTo(41, 0); c.stroke();
    // two wings of three panels; the sun slides across them
    for (const side of [-1, 1]) for (let p = 0; p < 3; p++){
      const x0 = side > 0 ? 12.5 + p * 9.8 : -12.5 - p * 9.8 - 9, pg = c.createLinearGradient(x0, -8.5, x0 + 9, 8.5);
      pg.addColorStop(0, '#3157c8'); pg.addColorStop(1, '#152568');
      c.fillStyle = pg; c.fillRect(x0, -8.5, 9, 17);
      c.fillStyle = `rgba(255,255,255,${(Math.max(0, Math.sin(t * .9 - x0 * .07)) ** 10 * .75).toFixed(3)})`; c.fillRect(x0, -8.5, 9, 17);
      c.strokeStyle = 'rgba(160,190,255,.55)'; c.lineWidth = .5;
      c.beginPath(); c.rect(x0, -8.5, 9, 17); c.moveTo(x0 + 4.5, -8.5); c.lineTo(x0 + 4.5, 8.5);
      for (const y of [-4.2, 0, 4.2]){ c.moveTo(x0, y); c.lineTo(x0 + 9, y); }
      c.stroke();
    }
    // the dish, the gold-foil body, an antenna with a beacon
    c.strokeStyle = '#c8cde0'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, 7); c.lineTo(0, 13); c.stroke();
    c.fillStyle = '#e4e8f4'; c.beginPath(); c.ellipse(0, 14.5, 7.5, 2.8, 0, 0, Math.PI); c.fill();
    c.fillStyle = '#8f96b0'; c.beginPath(); c.ellipse(0, 14.5, 7.5, 1.1, 0, 0, TAU); c.fill();
    const bg = c.createLinearGradient(-8, -8, 8, 8); bg.addColorStop(0, '#ffe7a0'); bg.addColorStop(.5, '#e0aa3e'); bg.addColorStop(1, '#8d6420');
    c.fillStyle = bg; c.beginPath(); c.roundRect(-8, -8, 16, 16, 2.5); c.fill();
    c.strokeStyle = 'rgba(255,244,200,.55)'; c.lineWidth = .6; c.beginPath(); c.moveTo(-6, -3); c.lineTo(-1, -6); c.lineTo(3, -2); c.lineTo(6, -5); c.moveTo(-5, 4); c.lineTo(0, 1); c.lineTo(5, 5); c.stroke();
    c.fillStyle = '#1b2440'; c.fillRect(-4, -1.5, 8, 4);
    c.strokeStyle = '#d6dbea'; c.lineWidth = 1; c.beginPath(); c.moveTo(3, -8); c.lineTo(5, -15); c.stroke();
    const on = Math.sin(t * 3.6) > .55;
    c.fillStyle = on ? '#ff5a4a' : '#7a2b28'; c.beginPath(); c.arc(5, -15.5, 1.5, 0, TAU); c.fill();
    if (on){ c.globalCompositeOperation = 'lighter'; stamp(c, [255, 90, 70], 5, -15.5, 7, .7 * s.alpha); }
    c.restore(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  },
  drawRocket(w){
    const c = w.ctx, k = w.rocket, acc = w.c[1];
    // the fire first: hot at the nozzle, cooling to smoke behind
    c.globalCompositeOperation = 'lighter';
    for (const p of w.sparks){
      const f = p.life / p.max, col = f < .25 ? [255, 244, 214] : f < .55 ? mixRgb([255, 206, 110], acc, .3) : mixRgb([255, 120, 60], acc, .4);
      stamp(c, col, p.x, p.y, p.s * (1 + f * 2.2), (1 - f) * .55);
    }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    if (!k) return;
    const s = w.rocketSize / 122, fl = 34 * (.82 + .2 * Math.sin(w.t * 43) + .12 * Math.sin(w.t * 71));
    c.save(); c.translate(k.x, k.y); c.rotate(k.ang); c.scale(s, s); c.translate(-78, 0);
    c.globalCompositeOperation = 'lighter'; stamp(c, mixRgb([255, 150, 70], acc, .4), 22, 0, 34, .7);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    let gr = c.createLinearGradient(36 - fl, 0, 36, 0); gr.addColorStop(0, 'rgba(255,120,40,0)'); gr.addColorStop(1, rgba(mixRgb([255, 176, 70], acc, .35)));
    c.fillStyle = gr; c.beginPath(); c.moveTo(36, -7); c.quadraticCurveTo(36 - fl * .55, -10, 36 - fl, 0); c.quadraticCurveTo(36 - fl * .55, 10, 36, 7); c.fill();
    c.fillStyle = '#fff6c8'; c.beginPath(); c.moveTo(36, -4); c.quadraticCurveTo(36 - fl * .35, -5, 36 - fl * .6, 0); c.quadraticCurveTo(36 - fl * .35, 5, 36, 4); c.fill();
    // fins, the bell, the hull, its nose and its window
    c.fillStyle = rgba(mixRgb(acc, [0, 0, 0], .12)); c.beginPath(); c.moveTo(40, -9); c.lineTo(29, -23); c.lineTo(49, -23); c.lineTo(59, -9); c.fill();
    c.fillStyle = rgba(mixRgb(acc, [0, 0, 0], .38)); c.beginPath(); c.moveTo(40, 9); c.lineTo(29, 23); c.lineTo(49, 23); c.lineTo(59, 9); c.fill();
    c.fillStyle = '#4a4e66'; c.beginPath(); c.moveTo(35, -6); c.lineTo(29, -8); c.lineTo(29, 8); c.lineTo(35, 6); c.fill();
    gr = c.createLinearGradient(0, -10, 0, 10); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.42, '#eceefb'); gr.addColorStop(1, '#8d92ba');
    const hull = new Path2D('M34 -10H86C102 -10 114 -4 120 0C114 4 102 10 86 10H34Z');
    c.fillStyle = gr; c.fill(hull);
    c.save(); c.clip(hull);
    c.fillStyle = rgba(acc); c.fillRect(100, -12, 24, 24); c.fillRect(42, -12, 5, 24);
    c.fillStyle = 'rgba(20,16,60,.28)'; c.fillRect(30, 4, 96, 8);
    c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(30, -8.6, 96, 1.8);
    c.restore();
    gr = c.createRadialGradient(82.5, -1.5, .5, 84, 0, 5.5); gr.addColorStop(0, '#d9fbff'); gr.addColorStop(1, '#2aa8c8');
    c.fillStyle = gr; c.beginPath(); c.arc(84, 0, 5.2, 0, TAU); c.fill();
    c.strokeStyle = rgba(mixRgb(w.c[2], [40, 40, 90], .3)); c.lineWidth = 2.2; c.stroke();
    c.restore();
  }};
/* Outer Space: lit push-buttons on the flight deck, and launch pads that
   hover on their own thrusters */
SKINS.space = {
  plate(x, y, w, h, a, b = a * .45){ return Brush.poly([[x + a, y], [x + w - b, y], [x + w, y + b], [x + w, y + h - a], [x + w - a, y + h], [x + b, y + h], [x, y + h - b], [x, y + a]]); },
  screw(g, x, y, r, a = .6){ g.fillStyle = 'rgba(0,2,14,.65)'; g.beginPath(); g.arc(x, y + r * .22, r * 1.22, 0, TAU); g.fill(); g.fillStyle = Brush.grad(g, x - r, y - r, x + r, y + r, [0, '#eef2ff'], [.5, '#8d97b8'], [1, '#3d4562']); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = '#1b2036'; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(x + Math.cos(a + i * Math.PI / 3) * r * .52, y + Math.sin(a + i * Math.PI / 3) * r * .52); g.fill(); },
  led(g, x, y, r, c, on){ g.fillStyle = '#080b18'; g.beginPath(); g.arc(x, y, r * 1.5, 0, TAU); g.fill(); if (on){ g.save(); g.globalCompositeOperation = 'lighter'; stamp(g, c, x, y, r * 5, .75); g.restore(); } g.fillStyle = Brush.ball(g, x, y, r, [0, on ? '#ffffff' : Brush.shade(c, -.35)], [.5, on ? Brush.shade(c, .25) : Brush.shade(c, -.6)], [1, Brush.shade(c, on ? -.25 : -.8)]); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); },
  hazard(g, p, x0, x1, y0, y1, n, a = [255, 196, 40], b = [26, 28, 40]){ g.save(); g.clip(p); g.fillStyle = rgba(a); g.fillRect(x0, y0, x1 - x0, y1 - y0); g.fillStyle = rgba(b); const d = (x1 - x0) / n, H = y1 - y0; for (let i = -1; i <= n; i++){ g.beginPath(); g.moveTo(x0 + i * d, y1); g.lineTo(x0 + i * d + H, y0); g.lineTo(x0 + i * d + H + d * .5, y0); g.lineTo(x0 + i * d + d * .5, y1); g.fill(); } g.restore(); },
  // a machined plate: anodised, bevelled, with a seam or two
  metal(g, p, w, h, u, q, sh = .7){
    const B = Brush; B.drop(g, p, B.grad(g, 0, 0, w * .2, h, [0, '#5a6484'], [.35, '#3b4361'], [1, '#1e2338']), `rgba(0,2,18,${sh})`, 9 * u, 0, 5 * u); B.rub(g, p, 'metal', .7, 'soft-light', 1, 1, q() * 99, q() * 99); B.rub(g, p, 'speck', .16, 'overlay');
    B.inside(g, p, 'rgba(210,224,255,.7)', 1.5 * u, 1 * u, 1.3 * u); B.inside(g, p, 'rgba(0,2,16,.75)', 3 * u, -1 * u, -2 * u);
  },
  // a cap of tinted plastic with lamps behind it
  cap(g, x, y, w, h, r, u, c, lit, q, lamps, k = 1){
    const B = Brush, well = B.round(x - 3 * u, y - 3 * u, w + 6 * u, h + 6 * u, r + 2.5 * u), p = B.round(x, y, w, h, r);
    g.fillStyle = '#04060f'; g.fill(well); B.inside(g, well, 'rgba(0,0,0,1)', 4 * u, 0, 2 * u); g.strokeStyle = 'rgba(176,194,240,.4)'; g.lineWidth = 1 * u; g.stroke(well);
    if (lit > .5){ g.save(); g.globalCompositeOperation = 'lighter'; g.shadowColor = rgba(c); g.shadowBlur = (lit > 1 ? 20 : 8) * u * g.k; g.fillStyle = rgba(c, lit > 1 ? .9 : .5); g.fill(p); g.restore(); }
    const base = lit > .5 ? c : mixRgb(c, [16, 20, 38], .84); g.fillStyle = lit > .5 ? B.grad(g, 0, y, 0, y + h, [0, B.shade(base, .12)], [.55, base], [1, B.shade(base, -.13)]) : B.grad(g, 0, y, 0, y + h, [0, B.shade(base, .06)], [1, B.shade(base, -.3)]); g.fill(p);
    g.save(); g.clip(p);
    if (lit > .5) for (let i = 0; i < lamps; i++){ const X = x + w * (i + .5) / lamps, Y = y + h * .52, R = Math.max(h * .95, w / lamps * .62), gr = g.createRadialGradient(X, Y, 0, X, Y, R); gr.addColorStop(0, rgba(B.shade(c, (lit > 1 ? .72 : .42) * k), .85)); gr.addColorStop(.5, rgba(B.shade(c, .3 * k), lit > 1 ? .6 : .32)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.fillRect(x, y, w, h); }
    // the ribs that spread the light
    g.lineWidth = .7 * u; g.strokeStyle = lit > .5 ? `rgba(255,255,255,${.17 * k})` : 'rgba(160,178,230,.06)'; g.beginPath(); for (let X = x + 1.5 * u; X < x + w; X += 3 * u){ g.moveTo(X, y); g.lineTo(X, y + h); } g.stroke(); g.strokeStyle = lit > .5 ? rgba(B.shade(c, -.5), .1) : 'rgba(0,0,0,.25)'; g.beginPath(); for (let X = x + 3 * u; X < x + w; X += 3 * u){ g.moveTo(X, y); g.lineTo(X, y + h); } g.stroke();
    g.fillStyle = B.grad(g, 0, y, 0, y + h * .5, [0, `rgba(255,255,255,${lit > .5 ? (k < 1 ? .15 : .5) : .13})`], [1, 'rgba(255,255,255,0)']); g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w, y + h * .16); g.bezierCurveTo(x + w * .7, y + h * .34, x + w * .3, y + h * .16, x, y + h * .4); g.fill(); g.restore();
    B.inside(g, p, `rgba(255,255,255,${lit > .5 ? .8 : .22})`, 1.4 * u, 0, 1.4 * u); B.inside(g, p, rgba(B.shade(base, -.72), .75), 5 * u, 0, -2 * u);
    return p;
  },
  tile(g, s){
    const B = Brush, q = sceneRand(s.seed), { w, h, u, c } = s, win = s.state === 'win', dim = s.state === 'dim', pick = s.state === 'picked', big = s.kind === 'banner', lit = dim ? 0 : win || big ? 1.4 : pick ? 1.2 : 1, body = this.plate(0, 0, w, h - 3 * u, 11 * u);
    g.save(); g.translate(0, 3 * u); B.drop(g, body, '#0a0d1b', 'rgba(0,2,18,.7)', 10 * u, 0, 6 * u); g.restore(); this.metal(g, body, w, h, u, q, 0);
    if (!dim){ g.save(); g.clip(body); g.globalCompositeOperation = 'lighter'; g.shadowColor = rgba(c); g.shadowBlur = 16 * u * g.k; g.fillStyle = rgba(c, .12); g.fillRect(6 * u, 6 * u, w - 12 * u, h - 14 * u); g.restore(); }
    const m = 8 * u, x0 = big ? m : s.lead - 8 * u, x1 = w - (big ? m : s.fit), H = h - 3 * u; this.cap(g, x0, m, x1 - x0, H - 2 * m, 4.5 * u, u, dim ? c : s.on(c), lit, q, Math.max(2, Math.round((x1 - x0) / (120 * u))), s.pale ? .2 : 1);
    // the key with the shape on it
    if (s.mark && s.mark.r){
      const y = H / 2, r = Math.min(s.mark.r * 1.26, H / 2 - m, x0 - m * .7 - s.mark.r * .1), x = Math.max(m * .75 + r, Math.min(s.mark.x, x0 - 6 * u - r)), key = B.round(x - r, y - r, r * 2, r * 2, r * .26), well = B.round(x - r - 2.4 * u, y - r - 2.4 * u, r * 2 + 4.8 * u, r * 2 + 4.8 * u, r * .32);
      g.fillStyle = '#04060f'; g.fill(well); g.strokeStyle = 'rgba(176,194,240,.4)'; g.lineWidth = 1 * u; g.stroke(well);
      B.drop(g, key, B.grad(g, 0, y - r, 0, y + r, [0, '#4a5375'], [.5, '#262c45'], [1, '#141829']), 'rgba(0,0,10,.9)', 3 * u, 0, 1.6 * u); const dish = B.circle(x, y, r * .86); g.fillStyle = B.grad(g, 0, y - r, 0, y + r, [0, '#0e1222'], [1, '#2f3754']); g.fill(dish); B.inside(g, key, 'rgba(220,230,255,.6)', 1.2 * u, 0, 1.2 * u);
      if (!dim){ g.save(); g.globalCompositeOperation = 'lighter'; stamp(g, c, x, y, r * 1.9, lit > 1 ? .75 : .45); g.restore(); }
      B.mark(g, s, p => { if (!dim){ g.shadowColor = rgba(c); g.shadowBlur = 7 * u * g.k; } g.fillStyle = dim ? 'rgba(170,182,216,.5)' : rgba(B.shade(c, lit > 1 ? .62 : .34)); g.fill(p); if (lit > 1){ g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,.7)'; g.translate(16, 16); g.scale(.66, .66); g.translate(-16, -16); g.fill(p); } }, x, y, r * .62);
    }
    // a switch at the end of the row, with its lamp
    if (!big){
      const x = w - s.fit * .5 + 1 * u, up = win || pick, lamp = win ? [80, 255, 140] : dim ? [255, 70, 70] : pick ? c : [255, 190, 70];
      if (s.small && s.fit < 34 || H < 52 * u) this.led(g, x, H / 2, 3.4 * u, lamp, true);
      else {
        const y = H * .57, r = 7.6 * u; this.led(g, x, 14.5 * u, 3 * u, lamp, true); g.fillStyle = 'rgba(0,2,14,.6)'; g.beginPath(); g.arc(x, y + 1.4 * u, r * 1.1, 0, TAU); g.fill(); g.fillStyle = B.grad(g, x - r, y - r, x + r, y + r, [0, '#e7ecff'], [.5, '#7d88ab'], [1, '#343c58']); g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(x + Math.cos(i * Math.PI / 3 + .3) * r, y + Math.sin(i * Math.PI / 3 + .3) * r); g.fill(); g.fillStyle = '#0c1020'; g.beginPath(); g.arc(x, y, r * .5, 0, TAU); g.fill();
        const L = (up ? -1 : 1) * 15 * u, lev = new Path2D(); lev.moveTo(x - 2.1 * u, y); lev.lineTo(x - 3.6 * u, y + L * .82); lev.arc(x, y + L * .82, 3.6 * u, Math.PI, 0, L > 0); lev.lineTo(x + 2.1 * u, y); lev.closePath(); B.drop(g, lev, B.grad(g, x - 3.6 * u, 0, x + 3.6 * u, 0, [0, '#8b96ba'], [.35, '#ffffff'], [1, '#626c90']), 'rgba(0,2,14,.8)', 4 * u, 1 * u, 2.4 * u);
      }
    }
    for (const [x, y] of big ? [[m * .5 + 1, H - 6], [w - m * .5 - 1, 6]] : [[6.4 * u, H - 6.4 * u], [w - 6.4 * u, 6.4 * u]]) this.screw(g, x, y, 2.5 * u, q() * 3);
    if (pick){ g.strokeStyle = '#fff'; g.lineWidth = 3 * u; g.lineJoin = 'miter'; g.stroke(this.plate(-1 * u, -1 * u, w + 2 * u, h - 1 * u, 11 * u)); }
    if (big) for (const d of [0, 1]){ const x = d ? w - 1 : 1; g.fillStyle = B.grad(g, x - 7, 0, x + 7, 0, [0, '#9aa5c9'], [.4, '#e8edff'], [1, '#454e6e']); g.beginPath(); g.roundRect(x - 5, h * .28, 10, h * .4, 5); g.fill(); g.strokeStyle = 'rgba(0,2,16,.6)'; g.lineWidth = 1; g.stroke(); }
  },
  step(g, s){
    const B = Brush, q = sceneRand(s.seed * 19 + 3), { w, h, u, cols } = s, col = [cols[1], cols[2], cols[3]][s.place - 1], cx = w / 2, base = h - 27 * u, x0 = 14 * u, x1 = w - 14 * u, hull = [222, 228, 242];
    // thrusters, and what they do to the air below
    g.save(); g.globalCompositeOperation = 'lighter'; stamp(g, [90, 160, 255], cx, h + 6 * u, 110 * u, .55); for (const x of [56 * u, w - 56 * u]){ stamp(g, [120, 190, 255], x, base + 20 * u, 44 * u, .9); const f = B.grad(g, 0, base + 14 * u, 0, h + 36 * u, [0, 'rgba(255,255,255,.98)'], [.25, 'rgba(150,214,255,.9)'], [.6, 'rgba(80,140,255,.5)'], [1, 'rgba(60,90,255,0)']); g.fillStyle = f; g.beginPath(); g.moveTo(x - 15 * u, base + 14 * u); g.quadraticCurveTo(x - 13 * u, h + 8 * u, x, h + 38 * u); g.quadraticCurveTo(x + 13 * u, h + 8 * u, x + 15 * u, base + 14 * u); g.fill(); } g.restore();
    for (const x of [56 * u, w - 56 * u]){ const z = B.poly([[x - 11 * u, base - 4 * u], [x + 11 * u, base - 4 * u], [x + 19 * u, base + 17 * u], [x - 19 * u, base + 17 * u]]); B.drop(g, z, B.grad(g, x - 19 * u, 0, x + 19 * u, 0, [0, '#2a304a'], [.3, '#aab4d4'], [.55, '#5b6486'], [1, '#161a2c']), 'rgba(0,2,18,.6)', 5 * u, 0, 2 * u); g.strokeStyle = 'rgba(0,2,18,.55)'; g.lineWidth = 1.2 * u; for (let i = 1; i < 4; i++){ const y = base + i * 4.6 * u, e = 11 * u + (y - base) * .38 + 2 * u; g.beginPath(); g.moveTo(x - e, y); g.lineTo(x + e, y); g.stroke(); } g.fillStyle = '#dff1ff'; g.fillRect(x - 18 * u, base + 15 * u, 36 * u, 2.4 * u); }
    // fins
    for (const d of [-1, 1]){ const X = d < 0 ? x0 : x1, f = B.poly([[X - d * 4 * u, base - 74 * u], [X + d * 15 * u, base - 34 * u], [X + d * 17 * u, base + 6 * u], [X - d * 4 * u, base - 8 * u]]); B.drop(g, f, B.grad(g, X, 0, X + d * 17 * u, 0, [0, B.shade(col, .1)], [1, B.shade(col, -.42)]), 'rgba(0,2,18,.6)', 5 * u, 0, 2 * u); B.inside(g, f, 'rgba(255,255,255,.6)', 1.4 * u, 0, 1.4 * u); }
    // the hull: white ceramic tiles, lit from the left
    const body = this.plate(x0, 13 * u, x1 - x0, base - 13 * u, 13 * u, 13 * u); B.drop(g, body, B.grad(g, x0, 0, x1, 0, [0, B.shade(hull, -.1)], [.24, '#ffffff'], [.62, B.shade(hull, -.1)], [1, B.shade(hull, -.52)]), 'rgba(0,2,18,.7)', 10 * u, 0, 5 * u); B.rub(g, body, 'metal', .3, 'multiply', 1.4); B.rub(g, body, 'speck', .22, 'overlay', 1.6);
    g.save(); g.clip(body); const seam = (a, b, x, y) => { g.strokeStyle = 'rgba(20,28,66,.5)'; g.lineWidth = 1.3 * u; g.beginPath(); g.moveTo(a, b); g.lineTo(x, y); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = .9 * u; g.beginPath(); g.moveTo(a + 1.1 * u, b + 1.1 * u); g.lineTo(x + 1.1 * u, y + 1.1 * u); g.stroke(); };
    seam(x0 + 34 * u, 0, x0 + 34 * u, base); seam(x1 - 34 * u, 0, x1 - 34 * u, base); for (let y = 58 * u; y < base - 20 * u; y += 46 * u){ seam(x0, y, x0 + 34 * u, y); seam(x1 - 34 * u, y + 14 * u, x1, y + 14 * u); }
    for (let i = 0; i < 9; i++){ const x = x0 + q() * (x1 - x0), y = 30 * u + q() * (base - 50 * u), L = (14 + q() * 30) * u, k = B.grad(g, 0, y, 0, y + L, [0, 'rgba(50,58,96,0)'], [.2, 'rgba(50,58,96,.3)'], [1, 'rgba(50,58,96,0)']); g.strokeStyle = k; g.lineWidth = (.7 + q() * 1.6) * u; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + L); g.stroke(); }
    // a stripe of the squad's colour, and the warning strip along the bottom
    g.fillStyle = B.grad(g, x0, 0, x1, 0, [0, B.shade(col, -.12)], [.24, B.shade(col, .16)], [1, B.shade(col, -.45)]); g.fillRect(x0, 22 * u, x1 - x0, 9 * u); g.fillRect(x0, 34 * u, x1 - x0, 2.6 * u);
    this.hazard(g, B.poly([[x0, base - 13 * u], [x1, base - 13 * u], [x1, base - 3 * u], [x0, base - 3 * u]]), x0, x1, base - 13 * u, base - 3 * u, 13); g.fillStyle = B.grad(g, x0, 0, x1, 0, [0, 'rgba(0,4,30,.2)'], [.24, 'rgba(0,4,30,0)'], [.62, 'rgba(0,4,30,.12)'], [1, 'rgba(0,4,30,.6)']); g.fillRect(x0, base - 13 * u, x1 - x0, 10 * u); g.restore();
    B.inside(g, body, 'rgba(255,255,255,.95)', 1.8 * u, 1 * u, 1.4 * u); B.inside(g, body, 'rgba(10,16,54,.6)', 6 * u, -2 * u, -3 * u);
    for (const x of [x0 + 7 * u, x1 - 7 * u]) for (const y of [46 * u, base - 21 * u]) this.screw(g, x, y, 2.4 * u, q() * 3);
    // the pad they land on, lamps all round it
    const rim = new Path2D(); rim.ellipse(cx, 6 * u, w / 2 - 3 * u, 12 * u, 0, 0, Math.PI); rim.lineTo(3 * u, -4 * u); rim.ellipse(cx, -4 * u, w / 2 - 3 * u, 12 * u, 0, Math.PI, 0, true); rim.closePath(); B.drop(g, rim, B.grad(g, 0, 0, w, 0, [0, '#3f4866'], [.25, '#a4aed0'], [.6, '#5b6486'], [1, '#1f2439']), 'rgba(0,2,18,.75)', 7 * u, 0, 4 * u);
    const top = new Path2D(); top.ellipse(cx, -4 * u, w / 2 - 3 * u, 12 * u, 0, 0, TAU); g.fillStyle = B.grad(g, 0, -16 * u, w, 8 * u, [0, '#69739a'], [.4, '#454e70'], [1, '#262c46']); g.fill(top); B.rub(g, top, 'metal', .6, 'soft-light'); g.strokeStyle = 'rgba(224,234,255,.85)'; g.lineWidth = 1.3 * u; g.stroke(top); g.strokeStyle = rgba(col); g.lineWidth = 2.6 * u; g.beginPath(); g.ellipse(cx, -4 * u, w * .3, 6.6 * u, 0, 0, TAU); g.stroke(); g.setLineDash([9 * u, 7 * u]); g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = 1.3 * u; g.beginPath(); g.ellipse(cx, -4 * u, w * .4, 9 * u, 0, 0, TAU); g.stroke(); g.setLineDash([]);
    for (let i = 0; i <= 12; i++){ const a = Math.PI * (.06 + .88 * i / 12), x = cx + Math.cos(a) * (w / 2 - 3 * u), y = 1.4 * u + Math.sin(a) * 12 * u; g.save(); g.globalCompositeOperation = 'lighter'; stamp(g, i % 2 ? col : [255, 240, 210], x, y, 9 * u, .8); g.restore(); g.fillStyle = i % 2 ? rgba(B.shade(col, .55)) : '#fffbe8'; g.beginPath(); g.arc(x, y, 2 * u, 0, TAU); g.fill(); }
    // the name in lights, the number stencilled on
    if (s.words){ const z = s.words, X = x0 + 13 * u, p = B.round(X, z.y - 7 * u, w - 2 * X, z.h + 14 * u, 5 * u); B.drop(g, p, '#05070f', 'rgba(8,14,46,.7)', 4 * u, 0, 1.6 * u); g.strokeStyle = B.grad(g, 0, z.y - 7 * u, 0, z.y + z.h + 7 * u, [0, '#39415e'], [1, '#dfe6fb']); g.lineWidth = 2.6 * u; g.stroke(p); g.save(); g.clip(p); g.globalCompositeOperation = 'lighter'; g.fillStyle = B.grad(g, 0, z.y, 0, z.y + z.h, [0, rgba(col, .2)], [1, rgba(col, .07)]); g.fillRect(0, z.y - 9 * u, w, z.h + 20 * u); g.fillStyle = rgba(col, .15); for (let y = z.y - 5 * u; y < z.y + z.h + 6 * u; y += 3.4 * u) for (let x = X + 3 * u; x < w - X; x += 3.4 * u) g.fillRect(x, y, 1.3 * u, 1.3 * u); g.restore(); B.inside(g, p, 'rgba(0,0,0,.95)', 6 * u, 0, 2 * u); }
    B.figure(g, s, (t, x, y) => { const k = s.num.h / 60; g.fillStyle = B.grad(g, 0, y - s.num.h * .8, 0, y, [0, '#3a4263'], [1, '#141930']); g.fillText(t, x, y); g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillText(t, x + 1.1 * k, y + 1.3 * k); g.restore(); g.fillStyle = B.grad(g, 0, y - s.num.h * .8, 0, y, [0, '#3f486c'], [1, '#12162a']); g.fillText(t, x, y); const L = s.num.h * .62; g.strokeStyle = 'rgba(24,30,58,.6)'; g.lineWidth = 2 * k; for (const d of [-1, 1]){ g.beginPath(); g.moveTo(x + d * (L + 8 * k), s.num.y - L * .62); g.lineTo(x + d * L, s.num.y - L * .62); g.moveTo(x + d * (L + 8 * k), s.num.y - L * .62); g.lineTo(x + d * (L + 8 * k), s.num.y - L * .3); g.moveTo(x + d * (L + 8 * k), s.num.y + L * .3); g.lineTo(x + d * (L + 8 * k), s.num.y + L * .62); g.lineTo(x + d * L, s.num.y + L * .62); g.stroke(); } });
  }
};
}
Pack.here.add('looks/space.js');
