/* Under the Sea: its world and its painted answers (see Pack in index.html) */
"use strict";
{
/* Under the Sea: open water seen from the side. Shafts of light from the
   surface and drifting specks give it depth; a humpback and her calf pass
   far off, their bodies bending as their flukes beat; jellyfish pulse at
   the sides; kelp sways at both edges, blade by blade; and the reef sits
   on a sandy floor with light rippling over it. The reveal sends up a
   burst of bubbles and a school of silver fish darting past.
   The players are divers on the sea floor. Question by question the dive
   goes deeper: the light goes, their headlamps come on, plankton glows, an
   anglerfish noses out of the dark and a wreck looms up, its chest of gold
   open by the last question. Barnacles and starfish settle on the answers,
   a crab patrols them, and the dark closes in as time runs out. */
// a humpback's outline above and below its spine, nose (0) to tail (1), in body lengths
const WHALE_TOP = [0, .01, .025, .034, .06, .054, .12, .074, .2, .09, .3, .1, .42, .103, .54, .096, .63, .086, .67, .096, .695, .114, .71, .09, .74, .07, .82, .05, .9, .036, .96, .026, 1, .02];
const WHALE_BOT = [0, .004, .02, .026, .06, .052, .12, .084, .2, .108, .3, .12, .4, .118, .5, .104, .6, .086, .7, .066, .8, .048, .9, .033, .96, .024, 1, .018];
const profile = (P, s) => {
  for (let i = 2; i < P.length; i += 2) if (s <= P[i]){ const f = (s - P[i - 2]) / (P[i] - P[i - 2]); return lerp(P[i - 1], P[i + 1], (1 - Math.cos(f * Math.PI)) / 2); }
  return P[P.length - 1];
};
LIVE.deepsea = {
  init(w){
    const r = sceneRand(41);
    w.whale = { x: NaN, y: 0, dir: -1, phase: 0, beat: 1, alpha: 0, wait: 0, scale: 1, P: new Float32Array(44), U: new Float32Array(44) };
    w.calf = { x: NaN, y: 0, dir: -1, phase: 1.7, beat: 1.5, alpha: 0, scale: 1, P: new Float32Array(44), U: new Float32Array(44) };
    w.jellies = [52, 34, 26].map((s, i) => ({ i, s, phase: r() * TAU, x: NaN, y: 0, vy: 0, alpha: 0, home: null, strands: [] }));
    w.snow = Array.from({ length: 150 }, () => ({ x: r(), y: r(), z: r(), p: r() * TAU }));
    w.bubbles = []; w.school = []; w.boost = 0;
    w.vents = [{ x: .045, every: .75, t: 0 }, { x: .955, every: 1.15, t: .5 }, { x: .29, every: 2.6, t: 1.3 }, { x: .73, every: 3.1, t: 2.2 }];
    w.reef = [0, 1, 2, 3, 4].map(i => ({ kind: ['tang', 'blue', 'clown', 'tang', 'clown'][i], home: [.16, .3, .7, .83, .22][i], x: NaN, y: 0, tx: 0, ty: 0, vx: 0, vy: 0, next: r() * 3, face: 1, p: r() * TAU, alpha: 0, len: 15 + r() * 9 }));
    w.rays = [[.08, .16, .1], [.27, .1, .16], [.45, .18, -.04], [.63, .12, .12], [.8, .15, .06], [.95, .09, .14]].map(([x, wd, lean], i) => ({ x, wd, lean, p: i * 1.9, sp: .11 + i * .023 }));
    w.rnd = sceneRand(977);
    w.angler = { x: NaN, y: 0, dir: -1, alpha: 0, p: 0, wait: 3 };
    w.big = Array.from({ length: 9 }, (_, i) => ({ x: i % 2 ? .9 + r() * .1 : r() * .1, y: r() * 1.3, r: 7 + r() * r() * 26, p: r() * TAU, v: .05 + r() * .05, a: 0 }));
    w.foam = Array.from({ length: 210 }, () => ({ x: r(), e: r(), r: 5 + r() * r() * 44, p: r() * TAU, o: r() }));
    w.gleam = Array.from({ length: 90 }, () => ({ x: r(), y: .1 + r() * .85, p: r() * TAU, s: r(), c: r() }));
  },
  layout(w){
    const { W, H, c } = w, r = sceneRand(73);
    w.bedH = Math.round(Math.max(84, Math.min(190, H * .19)));
    w.bedY = H - w.bedH;
    // the water: the same gradient the stage paints in CSS, lit from above
    w.top = mixRgb(c[0], [63, 182, 217], .28); w.mid = c[0]; w.deep = mixRgb(c[0], [0, 0, 0], .45);
    w.light = [214, 250, 255];
    w.fogAt = y => { const t = Math.min(1, Math.max(0, y / H)); return t < .48 ? mixRgb(w.top, w.mid, t / .48) : mixRgb(w.mid, w.deep, (t - .48) / .52); };
    let g;
    [w.bg, g] = layer(w.bg, W, H, .5);
    let gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, rgba(w.top)); gr.addColorStop(.48, rgba(w.mid)); gr.addColorStop(1, rgba(w.deep));
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // the bright window of the surface overhead
    gr = g.createRadialGradient(W * .5, -H * .25, 0, W * .5, -H * .25, H * .95);
    gr.addColorStop(0, rgba(w.light, .2)); gr.addColorStop(1, rgba(w.light, 0));
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // a far reef wall, lost in the blue
    g.fillStyle = rgba(mixRgb(w.mid, w.deep, .55), .55);
    g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W; x += 16) g.lineTo(x, w.bedY - H * .05 + Math.sin(x * .0042 + 1.3) * H * .035 + Math.sin(x * .013) * H * .012);
    g.lineTo(W, H); g.fill();
    // corners fall away into the deep
    gr = g.createRadialGradient(W / 2, H * .42, Math.min(W, H) * .35, W / 2, H * .42, Math.max(W, H) * .8);
    gr.addColorStop(0, rgba(w.deep, 0)); gr.addColorStop(1, rgba(w.deep, .5));
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    this.seabed(w, r);
    // kelp at both edges: the back stalks paler with distance
    w.kelp = [];
    const per = w.small ? 3 : 4;
    for (let side = 0; side < 2; side++) for (let i = 0; i < per; i++){
      const x = W * (.012 + i * (w.small ? .05 : .028)) + (r() - .5) * 8;
      w.kelp.push({ x: side ? W - x : x, h: H * (w.small ? .2 + r() * .1 : .38 + r() * .24), hh: 0, ph: r() * TAU, back: i % 2 === 1,
        blades: Array.from({ length: 12 }, (_, k) => ({ side: k % 2 ? 1 : -1, len: .8 + r() * .45, ang: .5 + r() * .3 })) });
    }
    // caustics: a small texture, recomputed every other frame, stretched over the sand
    const cw = w.small ? 84 : 150;
    w.cz = { cw, ch: Math.max(14, Math.round(cw * w.bedH * 2.4 / W)) };
    [w.cz.cv, w.cz.g] = layer(w.cz.cv, w.cz.cw, w.cz.ch, 1);
    w.cz.g.setTransform(1, 0, 0, 1, 0, 0);
    w.cz.img = w.cz.g.createImageData(w.cz.cw, w.cz.ch);
    for (let i = 0; i < w.cz.img.data.length; i += 4){ w.cz.img.data[i] = 235; w.cz.img.data[i + 1] = 255; w.cz.img.data[i + 2] = 248; }
    this.caustics(w, w.t * .35 + 3);
    // the whale: off on phones, sized to the screen on anything bigger
    w.L = w.small ? 0 : Math.max(240, Math.min(520, W * .3));
    if (w.L && isNaN(w.whale.x)){ w.whale.x = W * .74; w.whale.y = H * .66; w.calf.x = w.whale.x + w.L * .3; w.calf.y = w.whale.y - w.L * .2; }
    w.jellies.forEach(j => { j.home = null; });
    w.reef.forEach(f => { f.x = NaN; });
    this.wreck(w);
    w.angler.x = NaN;
    w.chest = { x: W * (w.small ? .74 : .7), y: w.bedY + w.bedH * .36, s: w.small ? .8 : Math.max(.8, Math.min(1.5, H / 720)) };
  },
  // The wreck on the sea floor: a galleon lying over on her side, ribs
  // showing through the hull, one mast up with its sail in rags
  wreck(w){
    const { W, H } = w, L = w.wl = Math.max(230, Math.min(560, W * .4)), r = sceneRand(17), ww = L * 1.2, hh = L * .86;
    let g; [w.wreckCv, g] = layer(w.wreckCv, ww, hh, Math.min(1.25, w.dpr));
    const fog = w.fogAt(w.bedY - H * .1), dark = mixRgb([30, 26, 28], fog, .3), wood = mixRgb([92, 70, 52], fog, .36), pale = mixRgb([140, 120, 92], fog, .4);
    g.translate(ww * .5, hh * .93); g.rotate(.13); g.lineCap = 'round'; g.lineJoin = 'round';
    const u = v => v * L;
    // masts, yards and rigging behind the hull
    g.strokeStyle = rgba(dark); g.lineWidth = u(.02); g.beginPath(); g.moveTo(u(-.08), u(-.16)); g.lineTo(u(-.13), u(-.74)); g.stroke();
    g.lineWidth = u(.018); g.beginPath(); g.moveTo(u(.2), u(-.18)); g.lineTo(u(.24), u(-.42)); g.lineTo(u(.31), u(-.45)); g.stroke();
    g.lineWidth = u(.012); g.beginPath(); g.moveTo(u(-.33), u(-.6)); g.lineTo(u(.08), u(-.55)); g.moveTo(u(-.26), u(-.4)); g.lineTo(u(.1), u(-.36)); g.stroke();
    g.fillStyle = rgba(dark); g.fillRect(u(-.158), u(-.68), u(.06), u(.03));                       // the crow's nest
    // what's left of the sails
    for (const [x0, x1, y, h, n] of [[-.32, .07, -.6, .17, 9], [-.25, .09, -.4, .13, 8]]){
      const sg = g.createLinearGradient(0, u(y), 0, u(y + h)); sg.addColorStop(0, rgba(mixRgb([176, 168, 150], fog, .45), .85)); sg.addColorStop(1, rgba(mixRgb([120, 116, 108], fog, .6), .5));
      g.fillStyle = sg; g.beginPath(); g.moveTo(u(x0), u(y)); g.lineTo(u(x1), u(y + .045));
      for (let i = 0; i <= n; i++){ const x = lerp(x1 - .012, x0 + .02, i / n); g.lineTo(u(x), u(y + .03 + h * (i % 2 ? .35 + r() * .3 : .75 + r() * .3))); }
      g.closePath(); g.fill();
    }
    g.strokeStyle = rgba(dark, .75); g.lineWidth = 1.1; g.beginPath();
    for (const [x, y] of [[-.46, -.16], [-.36, -.14], [.14, -.2], [.26, -.22]]){ g.moveTo(u(-.13), u(-.7)); g.quadraticCurveTo(u((x - .13) / 2), u((y - .7) / 2 + .05), u(x), u(y)); }
    g.stroke();
    // the hull: bow to the left, the stern castle standing up on the right
    const hull = new Path2D(`M${u(-.56)} ${u(-.2)}Q${u(-.5)} ${u(-.03)} ${u(-.3)} ${u(.05)}L${u(.36)} ${u(.06)}Q${u(.47)} ${u(-.02)} ${u(.49)} ${u(-.34)}L${u(.27)} ${u(-.31)}L${u(.25)} ${u(-.19)}L${u(-.2)} ${u(-.15)}Q${u(-.42)} ${u(-.16)} ${u(-.56)} ${u(-.2)}Z`);
    let gr = g.createLinearGradient(0, u(-.34), 0, u(.06)); gr.addColorStop(0, rgba(pale)); gr.addColorStop(.35, rgba(wood)); gr.addColorStop(1, rgba(dark));
    g.fillStyle = gr; g.fill(hull);
    g.save(); g.clip(hull);
    g.strokeStyle = rgba(dark, .6); g.lineWidth = Math.max(1, u(.004));
    for (let i = 0; i < 9; i++){ const y = -.3 + i * .042; g.beginPath(); g.moveTo(u(-.6), u(y - .02)); g.quadraticCurveTo(u(-.1), u(y + .065), u(.5), u(y - .01)); g.stroke(); }
    for (let i = 0; i < 40; i++){ const x = -.5 + r(), y = -.3 + r() * .34; g.beginPath(); g.moveTo(u(x), u(y)); g.lineTo(u(x), u(y + .04)); g.stroke(); }
    // stove in amidships: black inside, ribs across it
    const hole = new Path2D(); hole.moveTo(u(-.2), u(-.07)); for (let i = 0; i < 16; i++){ const a = Math.PI + i / 16 * TAU, q = .75 + r() * .4; hole.lineTo(u(-.06) + Math.cos(a) * u(.14) * q, u(-.045) + Math.sin(a) * u(.065) * q); } hole.closePath();
    g.fillStyle = rgba(mixRgb([4, 8, 12], fog, .12)); g.fill(hole);
    g.save(); g.clip(hole); g.strokeStyle = rgba(wood, .9); g.lineWidth = u(.011); for (let i = 0; i < 6; i++){ const x = -.19 + i * .048; g.beginPath(); g.moveTo(u(x), u(-.14)); g.quadraticCurveTo(u(x + .02), u(-.04), u(x - .005), u(.04)); g.stroke(); } g.restore();
    // weed and rust down her side
    for (let i = 0; i < 26; i++){ const x = -.5 + r() * .98, y = -.24 + r() * .1, ln = .03 + r() * .1; g.strokeStyle = rgba(mixRgb([74, 104, 66], fog, .4), .6); g.lineWidth = 1.4 + r() * 2; g.beginPath(); g.moveTo(u(x), u(y)); g.quadraticCurveTo(u(x + .01), u(y + ln * .5), u(x - .004), u(y + ln)); g.stroke(); }
    g.restore();
    g.strokeStyle = rgba(pale, .8); g.lineWidth = u(.012); g.beginPath(); g.moveTo(u(-.57), u(-.205)); g.quadraticCurveTo(u(-.42), u(-.165), u(-.2), u(-.155)); g.lineTo(u(.25), u(-.195)); g.lineTo(u(.27), u(-.315)); g.lineTo(u(.5), u(-.345)); g.stroke();
    g.lineWidth = u(.014); g.strokeStyle = rgba(wood); g.beginPath(); g.moveTo(u(-.55), u(-.2)); g.lineTo(u(-.73), u(-.29)); g.stroke();       // the bowsprit
    // her stern windows, and portholes: something still glimmers inside
    w.ports = [[.31, -.25], [.365, -.255], [.42, -.26], [.2, -.1], [.28, -.105], [.36, -.11], [-.32, -.11], [-.4, -.13]];
    const m = g.getTransform(), k = Math.min(1.25, w.dpr);
    w.ports = w.ports.map(([x, y], i) => { g.fillStyle = 'rgba(4,10,14,.9)'; g.beginPath(); i < 3 ? g.roundRect(u(x - .018), u(y - .026), u(.036), u(.05), u(.008)) : g.arc(u(x), u(y), u(.015), 0, TAU); g.fill(); const q = m.transformPoint({ x: u(x), y: u(y) }); return { x: q.x / k, y: q.y / k, p: r() * TAU, big: i < 3 }; });
    w.wreckBox = { x: W * (w.small ? .08 : .33) - ww * .5 + (w.small ? ww * .4 : 0), y: w.bedY + w.bedH * .2 - hh * .93, w: ww, h: hh };
  },
  seabed(w, r){
    const { W, H } = w, top = w.bedY - H * .16;
    let g;
    [w.bed, g] = layer(w.bed, W, H - top, Math.min(1.5, w.dpr));
    w.bedTop = top;
    g.translate(0, -top);
    const sandAt = x => w.bedY + w.bedH * .2 + Math.sin(x * .004 + 1) * w.bedH * .07 + Math.sin(x * .011 + 2) * w.bedH * .035;
    const fogged = (col, f) => mixRgb(col, w.deep, f);
    // a dune behind, then the floor
    g.fillStyle = rgba(fogged([196, 172, 120], .55));
    g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W; x += 12) g.lineTo(x, w.bedY + Math.sin(x * .0031 + 2.2) * w.bedH * .08 + w.bedH * .04);
    g.lineTo(W, H); g.fill();
    const sand = new Path2D(); sand.moveTo(0, H);
    for (let x = 0; x <= W; x += 10) sand.lineTo(x, sandAt(x));
    sand.lineTo(W, H); sand.closePath();
    w.sand = sand;
    let gr = g.createLinearGradient(0, w.bedY, 0, H);
    gr.addColorStop(0, rgba(fogged([226, 202, 146], .38))); gr.addColorStop(1, rgba(fogged([240, 219, 170], .2)));
    g.fillStyle = gr; g.fill(sand);
    // ripples and grains in the sand
    g.save(); g.clip(sand);
    g.lineCap = 'round';
    for (let i = 0; i < W / 14; i++){
      const x = r() * W, y = sandAt(x) + 6 + r() * (H - sandAt(x)), len = 14 + r() * 38;
      g.strokeStyle = r() > .5 ? 'rgba(255,250,235,.16)' : rgba(w.deep, .12); g.lineWidth = 1.2 + r();
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + len / 2, y - 3 - r() * 3, x + len, y); g.stroke();
    }
    for (let i = 0; i < W * w.bedH / 70; i++){
      const x = r() * W, y = w.bedY + r() * w.bedH;
      g.fillStyle = r() > .5 ? 'rgba(255,255,240,.18)' : rgba(w.deep, .16);
      g.fillRect(x, y, 1.2, 1.2);
    }
    g.restore();
    // rocks, lit from above
    const rock = (x, y, rx, ry) => {
      const p = [];
      for (let k = 0; k < 10; k++){ const a = Math.PI + k / 9 * Math.PI; p.push(x + Math.cos(a) * rx * (.85 + r() * .25), y + Math.sin(a) * ry * (.8 + r() * .3)); }
      p.push(x + rx * .9, y + ry * .15, x - rx * .9, y + ry * .15);
      g.fillStyle = rgba(w.deep, .35);
      g.beginPath(); g.ellipse(x, y + ry * .12, rx * 1.1, ry * .22, 0, 0, TAU); g.fill();
      const rg = g.createRadialGradient(x - rx * .35, y - ry * .8, 2, x, y - ry * .3, rx * 1.2);
      rg.addColorStop(0, rgba(fogged([150, 160, 158], .25))); rg.addColorStop(1, rgba(fogged([52, 64, 70], .2)));
      g.fillStyle = rg; g.beginPath(); smoothPath(g, p); g.fill();
      for (let k = 0; k < rx / 3; k++){
        g.fillStyle = r() > .5 ? rgba(fogged([92, 150, 86], .3), .7) : rgba(fogged([200, 120, 160], .3), .55);
        g.beginPath(); g.arc(x + (r() - .5) * rx * 1.4, y - r() * ry * .9, 1 + r() * 2.2, 0, TAU); g.fill();
      }
    };
    // staghorn coral: branches that fork and thin, brighter at the tips
    const coral = (x, y, col, size) => {
      const branch = (x0, y0, a, len, wd, d) => {
        const x1 = x0 + Math.sin(a) * len, y1 = y0 - Math.cos(a) * len;
        g.strokeStyle = rgba(col); g.lineWidth = wd;
        g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + Math.sin(a) * len * .4 + (r() - .5) * 6, y0 - Math.cos(a) * len * .6, x1, y1); g.stroke();
        if (d > 0){ branch(x1, y1, a - .35 - r() * .3, len * .72, wd * .72, d - 1); branch(x1, y1, a + .35 + r() * .3, len * .72, wd * .72, d - 1); if (r() > .6) branch(x1, y1, a, len * .6, wd * .7, d - 1); }
        else { g.fillStyle = rgba(mixRgb(col, [255, 245, 235], .45)); g.beginPath(); g.arc(x1, y1, wd * .62, 0, TAU); g.fill(); }
      };
      g.lineCap = 'round';
      for (let k = -2; k <= 2; k++) branch(x + k * size * .16, y, k * .32 + (r() - .5) * .2, size * (.42 + r() * .14), size * .085, 2);
    };
    const fan = (x, y, rad, col) => {
      g.strokeStyle = rgba(col, .7); g.lineWidth = 1.1;
      for (let k = 0; k <= 26; k++){
        const a = -1.05 + k / 26 * 2.1, len = rad * (.82 + r() * .18);
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.sin(a) * len * .5, y - Math.cos(a) * len * .55, x + Math.sin(a) * len, y - Math.cos(a) * len); g.stroke();
      }
      g.strokeStyle = rgba(col, .4);
      for (let k = 1; k <= 4; k++){ g.beginPath(); g.arc(x, y, rad * k / 4.4, -Math.PI / 2 - 1.05, -Math.PI / 2 + 1.05); g.stroke(); }
      g.strokeStyle = rgba(col); g.lineWidth = 3; g.beginPath(); g.moveTo(x, y + 4); g.lineTo(x, y - rad * .15); g.stroke();
    };
    const brain = (x, y, rx, col) => {
      const ry = rx * .62, bg = g.createRadialGradient(x - rx * .3, y - ry * .9, 2, x, y - ry * .3, rx * 1.1);
      bg.addColorStop(0, rgba(mixRgb(col, [255, 250, 230], .35))); bg.addColorStop(1, rgba(mixRgb(col, w.deep, .35)));
      g.fillStyle = bg; g.beginPath(); g.ellipse(x, y, rx, ry, 0, Math.PI, TAU); g.fill();
      g.save(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, Math.PI, TAU); g.clip();
      g.strokeStyle = rgba(mixRgb(col, w.deep, .5), .45); g.lineWidth = 1.4;
      for (let k = 0; k < 7; k++){
        const yy = y - ry * (k + .5) / 7;
        g.beginPath(); g.moveTo(x - rx, yy);
        for (let xx = -rx; xx <= rx; xx += 5) g.lineTo(x + xx, yy + Math.sin(xx * .25 + k * 1.7) * 2.2);
        g.stroke();
      }
      g.restore();
    };
    const tubes = (x, y, h, col) => {
      for (let k = 0; k < 3; k++){
        const tx = x + (k - 1) * h * .26, th = h * (.6 + r() * .45), tw = h * .17;
        const tg = g.createLinearGradient(tx - tw / 2, 0, tx + tw / 2, 0);
        tg.addColorStop(0, rgba(mixRgb(col, w.deep, .35))); tg.addColorStop(.4, rgba(mixRgb(col, [255, 240, 220], .2))); tg.addColorStop(1, rgba(mixRgb(col, w.deep, .45)));
        g.fillStyle = tg; g.beginPath(); g.roundRect(tx - tw / 2, y - th, tw, th, [tw / 2, tw / 2, 2, 2]); g.fill();
        g.fillStyle = rgba(mixRgb(col, [20, 10, 20], .6)); g.beginPath(); g.ellipse(tx, y - th + tw * .28, tw * .36, tw * .16, 0, 0, TAU); g.fill();
      }
    };
    const star = (x, y, rad, col, rot) => {
      g.fillStyle = rgba(col); g.beginPath();
      for (let k = 0; k < 10; k++){ const a = rot + k / 10 * TAU, rr = k % 2 ? rad * .42 : rad; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * .55); }
      g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,240,220,.5)'; for (let k = 0; k < 5; k++){ const a = rot + k / 5 * TAU; g.beginPath(); g.arc(x + Math.cos(a) * rad * .5, y + Math.sin(a) * rad * .28, 1, 0, TAU); g.fill(); }
    };
    const grass = (x, y, h, col) => {
      g.strokeStyle = rgba(col, .8); g.lineWidth = 1.6; g.lineCap = 'round';
      for (let k = 0; k < 9; k++){ const a = (k - 4) * .13 + (r() - .5) * .1, len = h * (.55 + r() * .5); g.beginPath(); g.moveTo(x + (k - 4) * 1.5, y); g.quadraticCurveTo(x + Math.sin(a) * len * .5, y - len * .6, x + Math.sin(a * 2.4) * len, y - len); g.stroke(); }
    };
    const s = Math.max(.75, Math.min(1.35, w.bedH / 140));
    const coralA = mixRgb([255, 118, 98], w.c[2], .25), coralB = mixRgb([255, 168, 76], w.c[3], .2), fanCol = mixRgb([186, 92, 214], w.deep, .2);
    const ground = x => sandAt(x) + 4;
    // the reef keeps to both sides of the floor, so nothing stands up in the middle
    fan(W * .11, ground(W * .11), 62 * s, fanCol);
    rock(W * .2, ground(W * .2), 46 * s, 28 * s);
    coral(W * .155, ground(W * .155), coralA, 58 * s);
    brain(W * .265, ground(W * .265), 30 * s, mixRgb([214, 168, 96], w.deep, .15));
    tubes(W * .325, ground(W * .325), 46 * s, mixRgb([240, 130, 70], w.c[3], .2));
    grass(W * .37, ground(W * .37), 26 * s, mixRgb([110, 170, 90], w.deep, .3));
    star(W * .43, ground(W * .43) + w.bedH * .3, 9 * s, [255, 128, 70], .3);
    grass(W * .58, ground(W * .58), 22 * s, mixRgb([110, 170, 90], w.deep, .3));
    rock(W * .66, ground(W * .66), 38 * s, 22 * s);
    coral(W * .705, ground(W * .705), coralB, 50 * s);
    tubes(W * .77, ground(W * .77), 40 * s, mixRgb([200, 90, 170], w.c[2], .2));
    rock(W * .84, ground(W * .84), 54 * s, 32 * s);
    coral(W * .875, ground(W * .875), coralA, 46 * s);
    fan(W * .93, ground(W * .93), 54 * s, fanCol);
    brain(W * .79, ground(W * .79) + 2, 22 * s, mixRgb([170, 196, 120], w.deep, .15));
    star(W * .6, ground(W * .6) + w.bedH * .42, 8 * s, [236, 96, 120], 1.1);
    // anemones, swaying on the rocks
    w.anemones = [[W * .2, ground(W * .2) - 26 * s, 1], [W * .84, ground(W * .84) - 30 * s, 1.15]].map(([x, y, k]) => ({ x, y, k }));
  },
  // the light net on the sand: a small texture, recomputed as the surface moves
  caustics(w, time){
    const { cw, ch, img, g } = w.cz, d = img.data, sc = TAU * 2.3 / cw;
    let q = 3;
    for (let y = 0; y < ch; y++){
      const py = y * sc - 250;
      for (let x = 0; x < cw; x++){
        const px = x * sc - 250;
        let ix = px, iy = py, c = 1;
        for (let n = 0; n < 3; n++){
          const t = time * (1 - 3.5 / (n + 1));
          const nx = px + Math.cos(t - ix) + Math.sin(t + iy), ny = py + Math.sin(t - iy) + Math.cos(t + ix);
          ix = nx; iy = ny;
          const a = px / (Math.sin(ix + t) / .005), b = py / (Math.cos(iy + t) / .005);
          c += 1 / Math.sqrt(a * a + b * b);
        }
        c = 1.17 - Math.pow(c / 3, 1.4);
        let v = c * c; v *= v; v *= v;
        d[q] = Math.min(1, v) * 255; q += 4;
      }
    }
    g.putImageData(img, 0, 0);
  },
  update(w, dt){
    const { W, H } = w, rnd = w.rnd, t = w.t;
    w.boost = Math.max(0, w.boost - dt * .45);
    // marine snow drifts down and with the current
    for (const s of w.snow){
      s.y += (.004 + s.z * .01) * dt; s.x += (Math.sin(t * .3 + s.p) * .002 + .0016 * s.z) * dt;
      if (s.y > 1.02) { s.y = -.02; s.x = rnd(); } if (s.x > 1.02) s.x = -.02;
    }
    if (w.L) this.swim(w, dt);
    this.lurk(w, dt);
    for (const b of w.big){
      b.y -= b.v * dt * (1 + w.tense * 1.6 + w.boost * 3); b.p += dt * 1.7;
      if (b.y < -.1){ b.y = 1.08; b.x = rnd() < .5 ? rnd() * .13 : .87 + rnd() * .13; b.r = 7 + rnd() * rnd() * 26; }
      const x = b.x * W, y = b.y * H; b.a = Math.max(0, Math.min(1, b.a + (Living.overWords({ l: x - b.r, r: x + b.r, t: y - b.r, b: y + b.r }, 10) ? -dt * 6 : dt * 2)));
    }
    for (const j of w.jellies) this.jelly(w, j, dt);
    for (const f of w.reef) this.fish(w, f, dt);
    // bubbles from vents on the floor; any that would reach a word pop first
    for (const v of w.vents){
      v.t -= dt;
      if (v.t <= 0 && dt){
        v.t = v.every * (.5 + rnd());
        const x = v.x * W;
        w.bubbles.push({ x, x0: x, y: w.bedY + w.bedH * .25, r: 1.6 + rnd() * rnd() * 5, vy: 0, p: rnd() * TAU, a: 1 });
      }
    }
    w.bubbles = w.bubbles.filter(b => {
      b.vy = -(26 + b.r * 9) * (b.fast || 1);
      b.y += b.vy * dt; b.p += dt * 2.6;
      b.x = b.x0 + Math.sin(b.p) * b.r * 1.1;
      if (b.y < b.stop) return false;
      const m = b.r + 6;
      return b.y > H * .01 && !Living.hits({ l: b.x - m, r: b.x + m, t: b.y - m - 8, b: b.y + m }, 1);
    });
    // the reveal's school of silver fish
    if (w.school.length){
      w.schoolT += dt;
      const u = w.schoolT / 3.4, lead = w.schoolDir > 0 ? -W * .25 + u * W * 1.5 : W * 1.25 - u * W * 1.5;
      for (const f of w.school){
        f.x = lead + f.ox + Math.sin(t * 3 + f.p) * 6; f.y = w.schoolY + f.oy + Math.sin(t * 2.2 + f.p * 2) * 5;
        f.a = Math.min(1, f.a + dt * 3);
        if (Living.hits({ l: f.x - 12, r: f.x + 12, t: f.y - 6, b: f.y + 6 })) f.a = 0;
      }
      if (u > 1.05) w.school = [];
    }
    // caustics follow the surface (every third frame is plenty)
    if (dt && !w.calm && !w.auditing && (w.cframe = (w.cframe || 0) + 1) % (w.lite ? 4 : 3) === 0) this.caustics(w, t * .35 + 3);
  },
  // Far down, an anglerfish noses about in whatever water is clear of words
  lurk(w, dt){
    const a = w.angler, { W, H } = w, L = a.L = Math.max(70, Math.min(130, H * .14)), deep = sstep(.45, .62, w.prog) * (1 - w.party);
    if (!deep || w.small){ a.alpha = Math.max(0, a.alpha - dt); a.box = a.alpha ? a.box : null; if (!a.alpha) a.x = NaN; return; }
    if (isNaN(a.x)){ a.dir = -a.dir; a.x = a.dir > 0 ? -L : W + L; a.y = H * (.3 + w.rnd() * .3); a.alpha = 0; }
    a.p += dt * 5; a.x += a.dir * L * .28 * dt * (1 + .5 * Math.sin(w.t * .6));
    const band = Living.band(H * .16, w.bedY - 6, L * .7); if (band) a.y += (lerp(band[0] + L * .4, band[1] - L * .4, .5 + .3 * Math.sin(w.t * .13)) - a.y) * Math.min(1, dt * .25);
    a.box = { l: a.x - L * .72, r: a.x + L * .72, t: a.y - L * .62, b: a.y + L * .44 };
    Living.ease(a, a.box, dt, 26); a.alpha = Math.min(a.alpha, deep);
    if (a.x < -L * 1.6 || a.x > W + L * 1.6) a.x = NaN;
  },
  // answered: a breath of bubbles from the diver's helmet
  answer(w, a){
    if (!a) return;
    for (let i = 0; i < 6; i++) w.bubbles.push({ x: a.x, x0: a.x + (w.rnd() - .5) * a.s * .5, y: a.y - a.s * (1.5 + w.rnd() * .3), r: 1.6 + w.rnd() * 3.6, vy: 0, p: w.rnd() * TAU, a: 1, fast: 1.5 + w.rnd() });
  },
  // The whale keeps to a depth no word crosses and fades away when a new
  // screen puts one in her path; her calf keeps close above her flipper
  swim(w, dt){
    const { W, H, L } = w, wh = w.whale, cf = w.calf;
    // mother and calf together stand about .3 L above her spine and .33 L below
    const UP = .31, DOWN = .33, floor = w.bedY + w.bedH * .3;
    const band = Living.band(H * .06, floor, L * (UP + DOWN) * .42);
    const pace = 1 + w.boost * 1.6;
    wh.phase += dt * (.62 + w.boost * 1.1); cf.phase += dt * (.95 + w.boost * 1.4);
    const place = () => {
      const sc = Math.min(1, (band[1] - band[0]) / (L * (UP + DOWN)));
      return [sc, lerp(band[0] + L * UP * sc, Math.max(band[0] + L * UP * sc, band[1] - L * DOWN * sc), .5 + .4 * Math.sin(w.t * .07))];
    };
    if (wh.wait > 0){
      wh.wait -= dt;
      if (wh.wait <= 0 && band){
        wh.dir = -wh.dir; wh.x = wh.dir < 0 ? W + L * .3 : -L * .3;
        [wh.scale, wh.y] = place();
        cf.x = wh.x - wh.dir * L * .3; cf.y = wh.y - L * .19 * wh.scale;
      } else if (wh.wait <= 0) wh.wait = 2;
      wh.alpha = cf.alpha = 0; wh.box = cf.box = null;
      return;
    }
    wh.x += wh.dir * L * .055 * pace * dt;
    if (band){
      const [sc, ty] = place();
      // out of sight she takes her new size and depth at once; in sight, gently
      const k = wh.alpha < .02 ? 1 : Math.min(1, dt * .4);
      wh.scale += (sc - wh.scale) * k; wh.y += (ty - wh.y) * k;
    }
    const tail = wh.x - wh.dir * L * 1.3;
    if ((wh.dir < 0 && tail < -L * .1) || (wh.dir > 0 && tail > W + L * .1)){ wh.wait = 7 + w.rnd() * 12; wh.sung = false; return; }
    // the calf rides above her flipper, a little behind her head
    cf.dir = wh.dir; cf.scale = wh.scale;
    const tx = wh.x - wh.dir * L * .3 * wh.scale + Math.sin(w.t * .21) * L * .03 * wh.scale, ty2 = wh.y - L * .19 * wh.scale + Math.sin(w.t * .17 + 1) * L * .015 * wh.scale;
    const ck = wh.alpha < .02 ? 1 : Math.min(1, dt * .6);
    cf.x += (tx - cf.x) * ck; cf.y += (ty2 - cf.y) * ck;
    this.pose(wh, L * wh.scale); this.pose(cf, L * .42 * wh.scale);
    const box = { l: Math.min(wh.box.l, cf.box.l), r: Math.max(wh.box.r, cf.box.r), t: Math.min(wh.box.t, cf.box.t), b: Math.max(wh.box.b, cf.box.b) };
    const want = band && !Living.hits(box, .35) ? 1 : 0;
    if (wh.alpha > .3 && !wh.sung){ wh.sung = true; Living.say('whale'); }
    wh.alpha = Math.max(0, Math.min(1, wh.alpha + (want ? dt * .5 : -dt * 4)));
    cf.alpha = wh.alpha;
  },
  // the spine: nose at (x,y), tail behind; the flukes beat up and down
  pose(o, L){
    const N = 22, P = o.P, U = o.U;
    for (let i = 0; i < N; i++){
      const s = i / (N - 1);
      P[i * 2] = o.x - o.dir * s * L;
      P[i * 2 + 1] = o.y + L * (.005 + .052 * Math.pow(s, 2.6)) * Math.sin(o.phase - s * 3.1) - L * .012 * Math.sin(Math.PI * s);
    }
    for (let i = 0; i < N; i++){
      const a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1);
      let tx = P[b * 2] - P[a * 2], ty = P[b * 2 + 1] - P[a * 2 + 1];
      const d = Math.hypot(tx, ty) || 1; tx /= d; ty /= d;
      let ux = ty, uy = -tx; if (uy > 0){ ux = -ux; uy = -uy; }
      U[i * 2] = ux; U[i * 2 + 1] = uy;
    }
    o.L = L;
    // outline: over the back from the nose, then back along the belly
    const out = o.out || (o.out = []); out.length = 0;
    const at = this.at;
    let [x, y] = at(o, 0);
    out.push(x + o.dir * L * .012, y + L * .003);
    for (let k = 1; k <= 24; k++){ const s = k / 24, [px, py, ux, uy] = at(o, s), h = profile(WHALE_TOP, s) * L; out.push(px + ux * h, py + uy * h); }
    for (let k = 24; k >= 1; k--){ const s = k / 24, [px, py, ux, uy] = at(o, s), h = profile(WHALE_BOT, s) * L; out.push(px - ux * h, py - uy * h); }
    let l = 1e9, r = -1e9, t = 1e9, b = -1e9;
    for (let i = 0; i < out.length; i += 2){ l = Math.min(l, out[i]); r = Math.max(r, out[i]); t = Math.min(t, out[i + 1]); b = Math.max(b, out[i + 1]); }
    // room for the flukes behind and the flipper below
    o.box = { l: l - L * .22, r: r + L * .22, t: t - L * .1, b: b + L * .2 };
  },
  at(o, s){
    const f = s * 21, i = Math.min(20, Math.floor(f)), k = f - i, P = o.P, U = o.U;
    return [lerp(P[i * 2], P[i * 2 + 2], k), lerp(P[i * 2 + 1], P[i * 2 + 3], k), lerp(U[i * 2], U[i * 2 + 2], k), lerp(U[i * 2 + 1], U[i * 2 + 3], k)];
  },
  // a pectoral flipper: long, pale, knobbly along its leading edge
  flipper(g, o, near){
    const L = o.L, [x, y, ux, uy] = this.at(o, .26), b = profile(WHALE_BOT, .26) * L;
    const ax = x - ux * b * (near ? .42 : .2) + (near ? 0 : o.dir * L * .02), ay = y - uy * b * (near ? .42 : .2) - (near ? 0 : L * .02);
    const ang = (near ? .82 : .62) + .14 * Math.sin(o.phase * .8 + (near ? 0 : 1.2));
    const dx = -o.dir * Math.cos(ang), dy = Math.sin(ang);
    let qx = -dy, qy = dx; if (qx * o.dir < 0){ qx = -qx; qy = -qy; }   // towards the head: the leading edge
    const len = L * (near ? .31 : .25), lead = [], trail = [];
    for (let j = 0; j <= 12; j++){
      const u = j / 12, cx = ax + dx * len * u, cy = ay + dy * len * u + Math.sin(u * 2.4) * L * .02;
      const hw = L * (.034 * Math.pow(1 - u, .7) + .005);
      const knob = near ? L * .0045 * Math.max(0, Math.sin(u * Math.PI * 7)) * (1 - u * .3) : 0;
      lead.push(cx + qx * (hw + knob), cy + qy * (hw + knob)); trail.push(cx - qx * hw * .8, cy - qy * hw * .8);
    }
    const pts = [...lead];
    for (let j = trail.length - 2; j >= 0; j -= 2) pts.push(trail[j], trail[j + 1]);
    g.beginPath(); smoothPath(g, pts);
    if (near){
      const fg = g.createLinearGradient(ax, ay, ax + dx * len, ay + dy * len);
      fg.addColorStop(0, '#7f8d99'); fg.addColorStop(.35, '#d9e1e6'); fg.addColorStop(1, '#eef3f5');
      g.fillStyle = fg; g.fill();
      g.strokeStyle = 'rgba(28,38,48,.3)'; g.lineWidth = Math.max(.8, L * .003); g.stroke();
    } else { g.fillStyle = '#46525e'; g.fill(); }
  },
  flukes(g, o){
    const L = o.L, [tx, ty, ux, uy] = this.at(o, 1), [px, py] = this.at(o, .93);
    let dx = tx - px, dy = ty - py; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const pitch = .5 * Math.cos(o.phase - 3.1) * -o.dir, c = Math.cos(pitch), s = Math.sin(pitch);
    const Dx = dx * c - dy * s, Dy = dx * s + dy * c;
    let Vx = Dy, Vy = -Dx; if (Vy > 0){ Vx = -Vx; Vy = -Vy; }
    // seen a little from above: both lobes show, sweeping back from the notch
    const lf = L * .2, sp = L * (.085 + .04 * Math.abs(Math.sin(o.phase - 3.1)));
    const P = (a, b) => [tx + Dx * lf * a + Vx * sp * b, ty + Dy * lf * a + Vy * sp * b];
    const r1 = [tx + ux * L * .02, ty + uy * L * .02], r2 = [tx - ux * L * .02, ty - uy * L * .02];
    const pts = [...r1, ...P(.25, .55), ...P(.62, 1.02), ...P(1.02, 1.18)];
    // the trailing edge, scalloped like a humpback's
    for (let k = 1; k <= 5; k++){ const u = k / 6; pts.push(...P(1.02 - u * .38 + (k % 2 ? .035 : 0), 1.18 - u * 1.18)); }
    pts.push(...P(.66, 0));
    for (let k = 1; k <= 5; k++){ const u = k / 6; pts.push(...P(.66 + u * .32 + (k % 2 ? .035 : 0), -u * 1.08)); }
    pts.push(...P(.98, -1.08), ...P(.58, -.94), ...P(.22, -.5), ...r2);
    g.beginPath(); g.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length - 2; i += 2) g.quadraticCurveTo(pts[i], pts[i + 1], (pts[i] + pts[i + 2]) / 2, (pts[i + 1] + pts[i + 3]) / 2);
    g.lineTo(pts[pts.length - 2], pts[pts.length - 1]); g.closePath();
    const fg = g.createLinearGradient(...P(0, 1.1), ...P(0, -1.1));
    fg.addColorStop(0, '#2a3642'); fg.addColorStop(.55, '#3b4855'); fg.addColorStop(1, '#8996a1');
    g.fillStyle = fg; g.fill();
    g.strokeStyle = 'rgba(220,235,240,.22)'; g.lineWidth = Math.max(.7, L * .0025); g.stroke();
  },
  // Paints a whale into its own small canvas, then fogs it with the water
  // between it and us
  paintWhale(w, o, fog){
    const L = o.L, bx = o.box, k = 1, W2 = bx.r - bx.l, H2 = bx.b - bx.t;
    let g;
    [o.cv, g] = layer(o.cv, W2, H2, k);
    g.translate(-bx.l, -bx.t);
    const out = o.out;
    let top = 1e9, bot = -1e9;
    for (let i = 1; i < out.length; i += 2){ top = Math.min(top, out[i]); bot = Math.max(bot, out[i]); }
    this.flipper(g, o, false);
    this.flukes(g, o);
    g.beginPath(); smoothPath(g, out);
    let gr = g.createLinearGradient(0, top, 0, bot);
    gr.addColorStop(0, '#26323e'); gr.addColorStop(.45, '#36434f'); gr.addColorStop(.72, '#5d6a76'); gr.addColorStop(1, '#a9b4bc');
    g.fillStyle = gr; g.fill();
    g.save(); g.clip();
    // the pale throat, with its pleats
    const at = (s, f) => { const [x, y, ux, uy] = this.at(o, s), h = profile(WHALE_BOT, s) * L * f; return [x - ux * h, y - uy * h]; };
    const belly = [];
    for (let k2 = 0; k2 <= 12; k2++) belly.push(...at(.01 + k2 / 12 * .56, 1.2));
    for (let k2 = 12; k2 >= 0; k2--) belly.push(...at(.01 + k2 / 12 * .56, .32 + .3 * (k2 / 12)));
    g.fillStyle = 'rgba(214,224,230,.82)'; g.beginPath(); smoothPath(g, belly); g.fill();
    g.strokeStyle = 'rgba(48,60,72,.32)'; g.lineWidth = Math.max(.6, L * .0028);
    for (let p = 1; p <= 8; p++){
      const f = .38 + p / 9 * .6;
      g.beginPath();
      for (let k2 = 0; k2 <= 10; k2++){ const [x, y] = at(.03 + k2 / 10 * (.36 + p * .022), f); k2 ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
    }
    // scars and pale patches on the flank
    const mr = sceneRand(o === w.whale ? 5 : 9);
    g.strokeStyle = 'rgba(226,236,240,.1)'; g.lineCap = 'round';
    for (let m = 0; m < 10; m++){
      const s = .18 + mr() * .62, [x, y, ux, uy] = this.at(o, s), h = (mr() * .8 - .1) * profile(WHALE_TOP, s) * L, len = L * (.015 + mr() * .035);
      g.lineWidth = Math.max(.6, L * (.002 + mr() * .004));
      g.beginPath(); g.moveTo(x + ux * h, y + uy * h); g.lineTo(x + ux * h - o.dir * len, y + uy * h + (mr() - .5) * len * .4); g.stroke();
    }
    // a soft sheen along the upper flank: the body is round, not flat
    g.strokeStyle = rgba(w.light, .07); g.lineWidth = L * .04;
    g.beginPath(); for (let k2 = 0; k2 <= 12; k2++){ const s = .08 + k2 / 12 * .7, [x, y, ux, uy] = this.at(o, s), h = profile(WHALE_TOP, s) * L * .45; k2 ? g.lineTo(x + ux * h, y + uy * h) : g.moveTo(x + ux * h, y + uy * h); } g.stroke();
    // light from above, shadow below, and the sea's light net on her back
    gr = g.createLinearGradient(0, top, 0, bot);
    gr.addColorStop(0, rgba(w.light, .2)); gr.addColorStop(.4, rgba(w.light, 0)); gr.addColorStop(.75, 'rgba(0,12,28,0)'); gr.addColorStop(1, 'rgba(0,12,28,.32)');
    g.fillStyle = gr; g.fillRect(bx.l, top, W2, bot - top);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = .2;
    g.drawImage(w.cz.cv, bx.l - (w.t * 6) % 40, top - L * .05, W2 + 40, (bot - top) * .7);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.restore();
    // a rim of light along the back
    g.strokeStyle = rgba(w.light, .32); g.lineWidth = Math.max(1, L * .007); g.lineCap = 'round';
    g.beginPath(); for (let i = 2; i < 46; i += 2) i === 2 ? g.moveTo(out[i], out[i + 1]) : g.lineTo(out[i], out[i + 1]); g.stroke();
    // knobs on the head, the mouth line, the eye
    g.fillStyle = 'rgba(18,26,34,.45)';
    for (let s = .02; s < .13; s += .016){ const [x, y, ux, uy] = this.at(o, s), h = profile(WHALE_TOP, s) * L * .78; g.beginPath(); g.arc(x + ux * h, y + uy * h, Math.max(.7, L * .0042), 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(16,22,30,.55)'; g.lineWidth = Math.max(.7, L * .0035);
    g.beginPath(); for (let k2 = 0; k2 <= 8; k2++){ const s = k2 / 8 * .2, [x, y, ux, uy] = this.at(o, s), h = -L * (.004 + .05 * Math.sin(s / .2 * Math.PI * .5) * .7); k2 ? g.lineTo(x + ux * h, y + uy * h) : g.moveTo(x + ux * h, y + uy * h); } g.stroke();
    const [ex, ey, eux, euy] = this.at(o, .2), eh = -L * .012;
    g.fillStyle = '#0d141b'; g.beginPath(); g.ellipse(ex + eux * eh, ey + euy * eh, L * .0085, L * .006, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(ex + eux * eh - o.dir * L * .002, ey + euy * eh - L * .002, Math.max(.6, L * .0022), 0, TAU); g.fill();
    this.flipper(g, o, true);
    // the water between: far things take on its colour
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = rgba(w.fogAt(o.y), fog); g.fillRect(bx.l, bx.t, W2, H2);
    g.globalCompositeOperation = 'source-over';
  },
  jelly(w, j, dt){
    const { W, H } = w, rnd = w.rnd;
    if (!j.home || isNaN(j.x)){
      // a home at one side, clear of the words
      for (let tries = 0; tries < 12; tries++){
        const side = (j.i + tries) % 2, x = side ? W * (.86 + rnd() * .09) : W * (.05 + rnd() * .09), y = H * (.18 + rnd() * .42);
        if (!Living.hits({ l: x - j.s * 1.4 - 40, r: x + j.s * 1.4 + 40, t: y - j.s * 2.4 - 40, b: y + j.s * 3.4 + 40 })){ j.home = { x, y }; break; }
      }
      if (!j.home) j.home = { x: j.i % 2 ? W * .92 : W * .08, y: H * .3 };
      j.x = j.home.x; j.y = j.home.y; j.vy = 0; j.alpha = 0;
      j.strands = Array.from({ length: 7 }, (_, k) => ({ a: (k / 6 - .5) * 1.5, pts: Array.from({ length: 11 }, (_, n) => [j.x, j.y + n * j.s * .2]) }));
    }
    j.phase += dt * (1.5 + j.i * .25);
    const thrust = Math.max(0, Math.sin(j.phase)) ** 2;
    j.vy += (-thrust * 70 * (j.s / 50) + 9 + (j.home.y - j.y) * .04) * dt;
    j.vy *= Math.max(0, 1 - dt * 1.6);
    j.y += j.vy * dt;
    j.x += ((j.home.x - j.x) * .05 + Math.sin(w.t * .13 + j.i * 2) * 4) * dt;
    const pulse = (1 - Math.cos(j.phase)) / 2;
    j.bw = j.s * (1 - .16 * pulse); j.bh = j.s * .7 * (1 + .14 * pulse);
    // trailing tentacles: each point follows the one above it, lagging
    const seg = j.s * .2;
    for (const st of j.strands){
      const p = st.pts;
      p[0][0] = j.x + Math.sin(st.a) * j.bw * .45; p[0][1] = j.y + j.bh * .08;
      for (let n = 1; n < p.length; n++){
        const sway = Math.sin(w.t * 1.4 + n * .55 + st.a * 3) * seg * .35;
        const tx = p[n - 1][0] + sway * .3, ty = p[n - 1][1] + seg;
        p[n][0] += (tx - p[n][0]) * Math.min(1, dt * 4); p[n][1] += (ty - p[n][1]) * Math.min(1, dt * 4);
        const dx = p[n][0] - p[n - 1][0], dy = p[n][1] - p[n - 1][1], d = Math.hypot(dx, dy) || 1;
        if (d > seg * 1.15){ p[n][0] = p[n - 1][0] + dx / d * seg * 1.15; p[n][1] = p[n - 1][1] + dy / d * seg * 1.15; }
      }
    }
    let l = j.x - j.bw * .7, r = j.x + j.bw * .7, b = j.y;
    for (const st of j.strands) for (const [x, y] of st.pts){ l = Math.min(l, x - 2); r = Math.max(r, x + 2); b = Math.max(b, y); }
    j.box = { l, r, t: j.y - j.bh - 4, b: b + 2 };
    Living.ease(j, j.box, dt, 28);
    // faded out beside a word: find a new home rather than wait there unseen
    if (!j.alpha && Living.hits({ l: j.box.l - 28, r: j.box.r + 28, t: j.box.t - 28, b: j.box.b + 28 })) j.home = null;
  },
  fish(w, f, dt){
    const { W } = w, rnd = w.rnd;
    if (isNaN(f.x)){ f.x = f.tx = W * f.home; f.y = f.ty = w.bedY + w.bedH * .1 - rnd() * w.H * .06; f.alpha = 0; }
    f.next -= dt;
    if (f.next <= 0){
      f.next = 1.2 + rnd() * 3.2;
      f.tx = W * f.home + (rnd() - .5) * 120; f.ty = w.bedY - rnd() * w.H * .09 + w.bedH * .12;
    }
    const ax = (f.tx - f.x) * 1.4 - f.vx * 1.8, ay = (f.ty - f.y) * 1.4 - f.vy * 1.8;
    f.vx += ax * dt; f.vy += ay * dt; f.x += f.vx * dt; f.y += f.vy * dt;
    if (Math.abs(f.vx) > 4) f.face = Math.sign(f.vx);
    f.p += dt * (5 + Math.abs(f.vx) * .15);
    f.box = { l: f.x - f.len * .7, r: f.x + f.len * .7, t: f.y - f.len * .4, b: f.y + f.len * .4 };
    Living.ease(f, f.box, dt, 22, .9);
    if (f.alpha < 1) f.ty = w.bedY + w.bedH * .2;
  },
  flare(w){
    const { W } = w, rnd = w.rnd;
    w.boost = 1;
    // a curtain of bubbles from the floor, stopping well short of the question
    const stop = w.clear.length ? Math.max(...w.clear.filter(z => z.b < w.bedY).map(z => z.b), 0) + 10 : 0;
    for (let i = 0; i < (w.small ? 22 : 46); i++){
      const x = W * (.16 + rnd() * .68);
      w.bubbles.push({ x, x0: x, y: w.bedY + w.bedH * (.15 + rnd() * .3), r: 2.5 + rnd() * 7, vy: 0, p: rnd() * TAU, a: 1, fast: 4 + rnd() * 3, stop });
    }
    // and a school of silver fish darting past, in the open water below the words
    const band = Living.band(w.H * .1, w.bedY + w.bedH * .2, 70, true);
    if (band){
      w.school = []; w.schoolT = 0; w.schoolDir = rnd() > .5 ? 1 : -1;
      w.schoolY = band[0] + (band[1] - band[0]) * .5;
      const spread = Math.min(70, (band[1] - band[0]) * .35);
      for (let i = 0; i < (w.small ? 14 : 30); i++) w.school.push({ ox: (rnd() - .5) * W * .26, oy: (rnd() - .5) * 2 * spread, p: rnd() * TAU, len: 10 + rnd() * 7, a: 0, x: 0, y: 0 });
    }
  },
  boxes(w){
    const out = [];
    if (w.L && w.whale.box && !(w.whale.wait > 0)){ out.push({ name: 'whale', ...w.whale.box, a: w.whale.alpha, d: .35 }, { name: 'whale calf', ...w.calf.box, a: w.calf.alpha, d: .35 }); }
    if (w.angler.box) out.push({ name: 'anglerfish', ...w.angler.box, a: w.angler.alpha });
    for (const j of w.jellies) if (j.box) out.push({ name: 'jellyfish', ...j.box, a: j.alpha });
    for (const f of w.reef) if (f.box) out.push({ name: 'reef fish', ...f.box, a: f.alpha, d: .9 });
    for (const b of w.bubbles) out.push({ name: b.fast ? 'reveal bubbles' : 'bubbles', l: b.x - b.r, r: b.x + b.r, t: b.y - b.r, b: b.y + b.r, a: 1, d: 1 });
    for (const f of w.school) out.push({ name: 'school of fish', l: f.x - f.len, r: f.x + f.len, t: f.y - f.len * .35, b: f.y + f.len * .35, a: f.a });
    return out;
  },
  draw(w){
    const { ctx: c, W, H, t } = w, V = Living, P = w.prog, day = 1 - .86 * sstep(.05, .85, P) * (1 - w.party), night = 1 - day;
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    V.at(0); c.drawImage(w.bg, 0, 0, W, H);
    // deeper, question by question: the blue goes out of the water
    if (night > .01){ const dk = c.createLinearGradient(0, 0, 0, H); dk.addColorStop(0, rgba([3, 16, 38], .62 * night)); dk.addColorStop(1, rgba([1, 5, 16], .9 * night)); c.fillStyle = dk; c.fillRect(-20, -20, W + 40, H + 40); }
    V.at(.25); this.drawSnow(w, false);
    // the wreck looms up out of the dark
    const loom = sstep(.3, .75, P);
    if (loom > .01){
      const b = w.wreckBox; V.at(.45); c.globalAlpha = loom * .95; c.drawImage(w.wreckCv, b.x, b.y, b.w, b.h);
      c.globalAlpha = loom * .42 * night; c.globalCompositeOperation = 'source-over';
      c.globalCompositeOperation = 'lighter';
      for (const q of w.ports) stamp(c, q.big ? [255, 196, 96] : [96, 255, 190], b.x + q.x, b.y + q.y, b.w * (q.big ? .035 : .028), loom * (.4 + .25 * Math.sin(t * 1.1 + q.p) + w.boost * .4));
      c.globalCompositeOperation = 'source-over';
    }
    // the whales, far off
    if (w.L && w.whale.alpha > .01 && w.whale.box){
      V.at(.35);
      for (const o of [w.whale, w.calf]){
        this.paintWhale(w, o, (o === w.calf ? .3 : .36) + night * .22);
        c.globalAlpha = o.alpha * .92;
        c.drawImage(o.cv, o.box.l, o.box.t, o.box.r - o.box.l, o.box.b - o.box.t);
      }
    }
    c.globalAlpha = 1;
    // shafts of light from the surface: soft, so painted small every few frames
    if (!w.rayCv || (w.rayN = (w.rayN || 0) + 1) % 4 === 0 || w.calm){
      let g;
      [w.rayCv, g] = layer(w.rayCv, W, H, .25);
      g.clearRect(0, 0, W, H);
      for (const r of w.rays){
        const a = (.036 + .026 * Math.sin(t * r.sp + r.p)) * (1 + w.boost * .7 + w.party), x = r.x * W + Math.sin(t * r.sp * .7 + r.p) * W * .015, wd = r.wd * W;
        const gr = g.createLinearGradient(0, 0, 0, H * .9);
        gr.addColorStop(0, rgba(w.light, a * 1.6)); gr.addColorStop(.5, rgba(w.light, a * .55)); gr.addColorStop(1, rgba(w.light, 0));
        g.fillStyle = gr;
        g.beginPath(); g.moveTo(x - wd * .18, -2); g.lineTo(x + wd * .18, -2); g.lineTo(x + r.lean * H + wd * .5, H * .9); g.lineTo(x + r.lean * H - wd * .5, H * .9); g.fill();
      }
    }
    V.at(.2);
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, day + w.boost * .5);
    c.drawImage(w.rayCv, 0, 0, W, H);
    // the surface overhead, shimmering
    c.globalAlpha = .3 * day; c.drawImage(w.cz.cv, -(t * 9) % 60, 0, W + 60, H * .07);
    // the words keep a little shade of their own, more of it while the light pours in
    V.quiet(mixRgb(w.c[0], w.deep, .6), .26 * day + .3 * Math.min(1, w.boost * 1.6));
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    // the reveal's school
    V.at(.6);
    for (const f of w.school){
      if (f.a < .02) continue;
      const flash = .55 + .45 * Math.sin(t * 7 + f.p);
      c.globalAlpha = f.a;
      this.smallFish(c, f.x, f.y, f.len, w.schoolDir, f.p + t * 14, rgba(mixRgb([150, 176, 196], [240, 250, 255], flash)), rgba(mixRgb([90, 110, 130], w.deep, .3)));
    }
    c.globalAlpha = 1;
    V.at(.75);
    for (const k of w.kelp) if (k.back) this.drawKelp(w, k);
    // the reef, then light rippling over the sand
    V.at(.9);
    c.drawImage(w.bed, 0, w.bedTop, W, H - w.bedTop);
    c.save(); c.clip(w.sand);
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = .5 * day;
    c.drawImage(w.cz.cv, 0, w.bedY, W, w.bedH);
    c.restore();
    this.drawAnemones(w);
    for (const f of w.reef) this.drawReefFish(w, f);
    if (night > .02){       // the dark lies over the reef too
      const dk = c.createLinearGradient(0, w.bedTop, 0, H); dk.addColorStop(0, rgba([2, 8, 24], 0)); dk.addColorStop(.45, rgba([2, 8, 24], .66 * night)); dk.addColorStop(1, rgba([2, 8, 24], .5 * night));
      c.fillStyle = dk; c.fillRect(-20, w.bedTop, W + 40, H - w.bedTop + 20);
    }
    if (!w.stage) this.drawChest(w, loom);      // (in the finale they dive for one of their own)
    V.at(.6);
    for (const j of w.jellies) this.drawJelly(w, j, night);
    this.drawAngler(w);
    // plankton that lights up when something stirs it
    if (night > .1){
      c.globalCompositeOperation = 'lighter';
      for (const q of w.gleam){ const v = Math.max(0, Math.sin(t * (.5 + q.s) + q.p)) ** 3 * night * (1 + w.boost); if (v > .04) stamp(c, q.c < .6 ? [70, 220, 255] : q.c < .85 ? [120, 255, 190] : [190, 140, 255], ((q.x + t * .003 * q.s) % 1) * W, q.y * H, 3 + 5 * q.s, Math.min(1, v * .8)); }
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    }
    w.lamp = sstep(.12, .4, night);
    V.people();
    V.at(1.1);
    for (const k of w.kelp) if (!k.back) this.drawKelp(w, k);
    V.at(1);
    this.drawBubbles(w);
    V.at(1.2); this.drawSnow(w, true);
  },
  // a chest on the sand: shut at first, a glow at the lid, wide open by the end
  drawChest(w, loom){
    if (loom < .02) return;
    const c = w.ctx, h = w.chest, t = w.t, open = Math.min(1, sstep(.7, 1, w.prog) * .8 + w.party * .4 + w.boost * .15), s = h.s;
    c.save(); c.translate(h.x, h.y); c.rotate(-.06); c.scale(s, s); c.globalAlpha = Math.min(1, loom * 1.4);
    c.fillStyle = 'rgba(0,4,12,.4)'; c.beginPath(); c.ellipse(0, 2, 44, 7, 0, 0, TAU); c.fill();
    if (open > .02){
      c.globalCompositeOperation = 'lighter';
      stamp(c, [255, 206, 90], 0, -34, 70 + 60 * w.party, .55 * open * (1 + .12 * Math.sin(t * 3)));
      if (w.party > .05){ const rg = c.createRadialGradient(0, -30, 10, 0, -30, 430); rg.addColorStop(0, 'rgba(255,223,138,.34)'); rg.addColorStop(1, 'rgba(255,223,138,0)'); c.globalAlpha = w.party; c.fillStyle = rg; for (let i = 0; i < 7; i++){ const a = -Math.PI / 2 + (i - 3) * .28 + Math.sin(t * .4 + i) * .05; c.beginPath(); c.moveTo(-6, -30); c.lineTo(Math.cos(a - .06) * 420, -30 + Math.sin(a - .06) * 420); c.lineTo(Math.cos(a + .06) * 420, -30 + Math.sin(a + .06) * 420); c.fill(); } }
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = Math.min(1, loom * 1.4);
    }
    const lid = Living.sprite('lid', 80, 34, g => {
      const gr = g.createLinearGradient(0, 2, 0, 32); gr.addColorStop(0, '#9a6a3c'); gr.addColorStop(1, '#4a2d18'); g.fillStyle = gr; g.beginPath(); g.moveTo(4, 32); g.quadraticCurveTo(4, 4, 40, 4); g.quadraticCurveTo(76, 4, 76, 32); g.fill();
      g.strokeStyle = 'rgba(30,16,8,.5)'; g.lineWidth = 1; for (const y of [14, 23]){ g.beginPath(); g.moveTo(6, y); g.quadraticCurveTo(40, y - 7, 74, y); g.stroke(); }
      g.strokeStyle = '#d8a544'; g.lineWidth = 4; for (const x of [15, 65]){ g.beginPath(); g.moveTo(x, 32); g.lineTo(x + (x < 40 ? 3 : -3), 9); g.stroke(); } g.lineWidth = 3; g.beginPath(); g.moveTo(4, 31); g.lineTo(76, 31); g.stroke();
    }, 4);
    c.save(); c.translate(0, -30); c.scale(1, 1 - open * .55); c.translate(0, -open * 30); c.drawImage(lid, -40, -32, 80, 34); c.restore();
    if (open > .05){       // gold, heaped to the rim
      const heap = Living.sprite('heap', 72, 26, g => { const r = sceneRand(8); for (let i = 0; i < 90; i++){ const x = 6 + r() * 60, y = 24 - (1 - ((x - 36) / 34) ** 2) * 18 * r(); g.fillStyle = ['#ffd75e', '#f3b833', '#ffe9a0', '#c98a1c'][i % 4]; g.beginPath(); g.ellipse(x, y, 3.6, 2, (r() - .5), 0, TAU); g.fill(); g.strokeStyle = 'rgba(120,70,0,.45)'; g.lineWidth = .5; g.stroke(); } g.fillStyle = '#e0405a'; g.beginPath(); g.arc(24, 13, 3, 0, TAU); g.fill(); g.fillStyle = '#46d3a0'; g.beginPath(); g.arc(47, 10, 2.8, 0, TAU); g.fill(); }, 4);
      c.drawImage(heap, -36, -34 - open * 9, 72, 26);
    }
    c.drawImage(Living.sprite('box', 80, 34, g => {
      const gr = g.createLinearGradient(0, 0, 0, 34); gr.addColorStop(0, '#8a5b32'); gr.addColorStop(1, '#3a2212'); g.fillStyle = gr; g.beginPath(); g.roundRect(4, 0, 72, 33, 3); g.fill();
      g.strokeStyle = 'rgba(30,16,8,.5)'; g.lineWidth = 1; for (const y of [11, 22]){ g.beginPath(); g.moveTo(5, y); g.lineTo(75, y); g.stroke(); }
      g.fillStyle = '#d8a544'; for (const x of [13, 62]) g.fillRect(x, 0, 5, 33); g.fillRect(4, 0, 72, 3.4); g.fillStyle = '#f2ca6a'; g.beginPath(); g.roundRect(34, -2, 12, 14, 3); g.fill(); g.fillStyle = '#3a2212'; g.beginPath(); g.arc(40, 5, 1.8, 0, TAU); g.fill(); g.fillRect(39.2, 5, 1.6, 4);
    }, 4), -40, -32, 80, 34);
    c.globalCompositeOperation = 'lighter'; c.fillStyle = '#fff';
    for (let i = 0; i < 5; i++){ const v = Math.max(0, Math.sin(t * 1.7 + i * 2.1)) ** 10 * open; if (v > .05){ const x = -24 + i * 12, y = -40 - (i % 2) * 6; c.globalAlpha = v; c.fillRect(x - 6 * v, y - .5, 12 * v, 1); c.fillRect(x - .5, y - 6 * v, 1, 12 * v); } }
    c.restore(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  },
  // all mouth and teeth, with a light of its own on a stalk
  drawAngler(w){
    const a = w.angler; if (!(a.alpha > .02) || !a.box) return;
    const c = w.ctx, L = a.L, t = w.t, jaw = .1 + .06 * Math.sin(t * 1.3), lit = .75 + .25 * Math.sin(t * 2.1);
    c.save(); c.translate(a.x, a.y + Math.sin(t * .9) * 4); c.scale(a.dir * L / 100, L / 100); c.globalAlpha = a.alpha;
    const body = c.createRadialGradient(34, -30, 4, 6, 0, 66); body.addColorStop(0, '#6d6a78'); body.addColorStop(.45, '#2c2f42'); body.addColorStop(1, '#0c1020');
    // tail and fins
    const sw = Math.sin(a.p) * 7; c.fillStyle = '#1b2134';
    c.beginPath(); c.moveTo(-40, -4); c.quadraticCurveTo(-54, -10 + sw * .4, -70, -22 + sw); c.quadraticCurveTo(-62, 0 + sw * .6, -68, 20 + sw); c.quadraticCurveTo(-52, 10 + sw * .4, -40, 6); c.fill();
    c.beginPath(); c.moveTo(-14, -30); c.quadraticCurveTo(-24, -48, -38, -42); c.lineTo(-32, -20); c.fill();
    // the gape first, then the body with its jaw dropped
    c.fillStyle = '#1a0710'; c.beginPath(); c.moveTo(50, -8); c.quadraticCurveTo(24, 2, 14, 8); c.quadraticCurveTo(28, 26 + jaw * 80, 46, 22 + jaw * 110); c.fill();
    c.fillStyle = body; c.beginPath(); c.moveTo(52, -9); c.bezierCurveTo(42, -34, 10, -42, -14, -32); c.bezierCurveTo(-34, -24, -44, -8, -44, 1); c.bezierCurveTo(-42, 18, -22, 32, 4, 32); c.bezierCurveTo(20, 34, 36, 32 + jaw * 60, 47, 22 + jaw * 110); c.quadraticCurveTo(28, 20 + jaw * 40, 12, 7); c.quadraticCurveTo(30, 0, 52, -9); c.fill();
    c.fillStyle = '#e9f0e6'; c.beginPath();
    for (let i = 0; i < 6; i++){ const u = i / 6, x = lerp(48, 18, u), y = lerp(-7, 5, u); c.moveTo(x, y); c.lineTo(x - 3.4, y + 1.4); c.lineTo(x - 2, y + 11 - u * 5); }
    for (let i = 0; i < 5; i++){ const u = i / 5, x = lerp(44, 20, u), y = lerp(20 + jaw * 100, 12, u); c.moveTo(x, y); c.lineTo(x - 4, y - 1.6); c.lineTo(x - 1, y - 12 + u * 5); }
    c.fill();
    c.fillStyle = '#e8f7d8'; c.beginPath(); c.arc(25, -19, 5, 0, TAU); c.fill(); c.fillStyle = '#0a0d14'; c.beginPath(); c.arc(26.4, -18.6, 2.5, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.05)'; for (const [x, y, r] of [[-6, -14, 4], [-20, -2, 3], [2, 14, 3.5], [-10, 16, 2.6], [8, -26, 2.4]]){ c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
    c.fillStyle = '#232a40'; c.beginPath(); c.moveTo(-8, 8); c.quadraticCurveTo(-26, 12 + sw * .5, -22, 24 + sw * .5); c.quadraticCurveTo(-8, 24, 0, 15); c.fill();
    // the lure
    const lx = 60 + Math.sin(t * 1.1) * 3, ly = -44 + Math.sin(t * 1.7) * 3;
    c.strokeStyle = '#3a4058'; c.lineWidth = 2; c.beginPath(); c.moveTo(14, -36); c.quadraticCurveTo(34, -66, lx, ly); c.stroke();
    c.globalCompositeOperation = 'lighter'; stamp(c, [120, 255, 226], lx, ly, 34 * lit, .75 * a.alpha); stamp(c, [235, 255, 250], lx, ly, 9, a.alpha);
    stamp(c, [90, 220, 210], 40, -14, 34, .2 * a.alpha * lit);
    c.restore(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  },

  // ── The players: divers standing on the sea floor ──
  actor(w, c, a){
    const s = a.s, t = w.t, k = s / 50, side = a.seed % 2 ? 1 : -1, bob = Math.sin(t * 1.2 + a.p) * 1.2, col = a.col, i = w.team.indexOf(col);
    c.translate(a.x, a.y - a.hop * s); c.scale(k, k);
    if (a.hop < .02){ c.fillStyle = 'rgba(0,10,24,.28)'; c.beginPath(); c.ellipse(0, 1, 27, 4.5, 0, 0, TAU); c.fill(); }
    c.rotate(Math.sin(t * .8 + a.p) * .035 + a.sag * .14 * side + a.joy * Math.sin(t * 9 + a.p) * .07);
    // tank, legs and fins, the suit: painted once per colour
    c.drawImage(Living.sprite('suit' + i, 70, 56, g => {
      g.translate(35, 54); g.lineCap = 'round';
      const dark = mixRgb(col, [6, 20, 38], .72), mid = mixRgb(col, [10, 30, 50], .42);
      g.fillStyle = '#c9a23c'; g.beginPath(); g.roundRect(-19, -48, 9, 24, 4.5); g.roundRect(10, -48, 9, 24, 4.5); g.fill(); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(-19, -36, 38, 2);
      g.fillStyle = rgba(mixRgb(col, [255, 255, 255], .12)); for (const d of [-1, 1]){ g.beginPath(); g.moveTo(d * 4, -5); g.quadraticCurveTo(d * 16, -7, d * 25, -1); g.quadraticCurveTo(d * 16, 2, d * 4, 1); g.fill(); }
      g.strokeStyle = rgba(dark); g.lineWidth = 10; g.beginPath(); g.moveTo(-7, -6); g.lineTo(-6, -20); g.moveTo(7, -6); g.lineTo(6, -20); g.stroke();
      const gr = g.createLinearGradient(-16, 0, 16, 0); gr.addColorStop(0, rgba(mixRgb(mid, [255, 255, 255], .3))); gr.addColorStop(.45, rgba(mid)); gr.addColorStop(1, rgba(dark));
      g.fillStyle = gr; g.beginPath(); g.roundRect(-15, -46, 30, 32, [9, 9, 11, 11]); g.fill();
      g.fillStyle = rgba(mixRgb(col, [255, 255, 255], .1)); g.beginPath(); g.moveTo(-8, -46); g.lineTo(8, -46); g.lineTo(3, -30); g.lineTo(-3, -30); g.fill();
      g.fillStyle = '#20242e'; g.fillRect(-15, -22, 30, 5); g.fillStyle = '#d9dee6'; g.beginPath(); g.roundRect(-4, -23, 8, 7, 1.5); g.fill();
    }, 3), -35, -54, 70, 56);
    // arms: easy at rest, thrown up for a right answer, hanging for a wrong one
    const arm = d => { const wv = Math.sin(t * 1.5 + a.p + d) * 2, ex = lerp(lerp(24, 20, a.sag), 26, a.joy), ey = lerp(lerp(-30 + wv, -24, a.sag), -52, a.joy), hx = lerp(lerp(22, 21, a.sag), 25 + Math.sin(t * 10 + a.p + d) * 5, a.joy), hy = lerp(lerp(-17 + wv, -12, a.sag), -72, a.joy); c.beginPath(); c.moveTo(d * 13, -41); c.quadraticCurveTo(d * ex, ey, d * hx, hy); c.stroke(); c.beginPath(); c.arc(d * hx, hy, 4, 0, TAU); c.fill(); };
    c.lineCap = 'round'; c.lineWidth = 7.5; c.strokeStyle = rgba(mixRgb(col, [8, 24, 44], .5)); c.fillStyle = '#f0c14a'; arm(-1); arm(1);
    // the helmet: brass collar, glass dome, whoever is inside
    const hy = -68 + bob + a.sag * 5, R = 29;
    c.fillStyle = '#0d2c40'; c.globalAlpha = a.show * .55; c.beginPath(); c.arc(0, hy, R, 0, TAU); c.fill(); c.globalAlpha = a.show;
    Living.face(c, a, 0, hy + a.sag * 2, 42, a.sag * .2 * side);
    c.drawImage(Living.sprite('dome', 72, 76, g => {
      g.translate(36, 34);
      const gl = g.createRadialGradient(-10, -14, 2, 0, 0, 30); gl.addColorStop(0, 'rgba(255,255,255,.34)'); gl.addColorStop(.35, 'rgba(190,240,255,.08)'); gl.addColorStop(.8, 'rgba(150,225,250,.1)'); gl.addColorStop(1, 'rgba(200,245,255,.42)');
      g.fillStyle = gl; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, R - 6, Math.PI * 1.12, Math.PI * 1.42); g.stroke(); g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, R - 6, Math.PI * .1, Math.PI * .3); g.stroke();
      const br = g.createLinearGradient(-24, 0, 24, 0); br.addColorStop(0, '#ffe39a'); br.addColorStop(.4, '#d79f35'); br.addColorStop(1, '#7a5216');
      g.strokeStyle = br; g.lineWidth = 3.4; g.beginPath(); g.arc(0, 0, R + .6, 0, TAU); g.stroke();
      g.fillStyle = br; g.beginPath(); g.roundRect(-20, R - 6, 40, 11, 5); g.fill(); g.fillStyle = 'rgba(90,56,8,.8)'; for (const x of [-14, -5, 5, 14]){ g.beginPath(); g.arc(x, R - .5, 1.5, 0, TAU); g.fill(); }
      g.fillStyle = br; g.beginPath(); g.roundRect(-7, -R - 5, 14, 7, 2.5); g.fill();
    }, 3), -36, hy - 34, 72, 76);
    a.fx = a.x; a.fy = a.y - a.hop * s + hy * k; a.fs = s * .92; a.cap = 1.02;
    // the headlamp, once it's dark enough to need one
    if (w.lamp > .02){
      const on = w.lamp * a.show * (1 - a.sag * .8) * (a.inn || a.joy > .3 ? 1.25 : .8), lean = side * .5 + Math.sin(t * .5 + a.p) * .3;
      c.globalCompositeOperation = 'lighter'; c.save(); c.translate(0, hy - R - 2); c.rotate(lean);
      const lg = c.createLinearGradient(0, 0, 0, -120); lg.addColorStop(0, `rgba(255,246,206,${(.34 * on).toFixed(3)})`); lg.addColorStop(1, 'rgba(255,246,206,0)');
      c.globalAlpha = 1; c.fillStyle = lg; c.beginPath(); c.moveTo(-3, 0); c.lineTo(-26, -120); c.lineTo(26, -120); c.lineTo(3, 0); c.fill(); c.restore();
      stamp(c, [255, 244, 200], 0, hy - R - 2, 13, Math.min(1, .8 * on)); c.globalCompositeOperation = 'source-over';
    }
  },

  // ── In front of the screen ──
  bubble(){
    return Living.sprite('bubble', 64, 64, g => {
      const gr = g.createRadialGradient(32, 32, 18, 32, 32, 30); gr.addColorStop(0, 'rgba(190,240,255,.03)'); gr.addColorStop(.75, 'rgba(180,236,255,.16)'); gr.addColorStop(.94, 'rgba(226,250,255,.62)'); gr.addColorStop(1, 'rgba(226,250,255,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(32, 32, 30, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(21, 19, 6.5, 3.6, -.75, 0, TAU); g.fill(); g.beginPath(); g.arc(44, 46, 2.2, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.arc(32, 32, 23, .3, 1.3); g.stroke();
    }, 2);
  },
  front(w, f){
    const { W, H, t } = w, V = Living;
    // fronds of kelp right by the lens, out of focus, in the bottom corners
    if (!w.small){
    let g; [w.nearCv, g] = layer(w.nearCv, W, H * .56, .13);
    g.clearRect(0, 0, W, H); g.lineCap = 'round';
    const shade = mixRgb(mixRgb([34, 58, 30], w.deep, .5), [0, 4, 12], .3 + w.prog * .4);
    for (const [bx, h, d, ph] of [[-.012, .5, 1, 0], [.034, .32, 1, 1.4], [1.012, .46, -1, 2.2], [.966, .3, -1, 3.6]]){
      const x0 = W * bx, y0 = H * .57, hh = H * h * (w.small ? .5 : 1); g.fillStyle = g.strokeStyle = rgba(shade, .92);
      for (let i = 0; i < 9; i++){
        const u = i / 8, sway = Math.sin(t * .5 + ph - u * 2) * 26 * u, x = x0 + d * u * u * hh * .2 + sway, y = y0 - u * hh, a = d * (i % 2 ? 1.1 : -.7) + sway * .012, len = hh * .3 * (1.1 - u * .5);
        g.lineWidth = 12 * (1 - u * .6); g.beginPath(); g.moveTo(x, y); g.lineTo(x0 + d * (u + .125) ** 2 * hh * .2 + Math.sin(t * .5 + ph - (u + .125) * 2) * 26 * (u + .125), y - hh / 8); g.stroke();
        g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * .2, -len * .5, 0, -len); g.quadraticCurveTo(-len * .2, -len * .5, 0, 0); g.fill(); g.restore();
      }
    }
    V.at(1.7, f); f.globalAlpha = .85; f.drawImage(w.nearCv, 0, H * .46, W, H * .56);
    }
    // and big slow bubbles drifting up past it
    V.at(1.5, f);
    for (const b of w.big){ if (b.a < .02) continue; const x = b.x * W + Math.sin(b.p) * b.r * .5, q = b.r * (1 + .05 * Math.sin(b.p * 2.3)); f.globalAlpha = b.a * .85; f.drawImage(this.bubble(), x - q, b.y * H - b.r * b.r / q, q * 2, b.r * b.r / q * 2); }
    f.globalAlpha = 1;
  },
  // What settles on an answer: barnacles at one corner, a starfish or a
  // sprig of coral on another, light playing along its top
  decor(w, f, t){
    const r = sceneRand(t.seed * 13 + 5), grow = d => { const v = clamp01((t.age - d) / .9); return v * (1.35 - .35 * v) * (v < 1 ? 1 : 1); };
    const k = Math.min(1.15, t.h / 74) * (w.small ? .82 : 1), T = w.t;
    f.save(); f.beginPath(); f.roundRect(t.l, t.t, t.w, t.h, 14); f.clip(); f.globalCompositeOperation = 'lighter';
    f.globalAlpha *= .1; f.drawImage(w.cz.cv, t.l - 60 + (T * 7 + t.seed) % 50, t.t - 10, t.w + 110, t.h + 20); f.restore();
    const put = (cv, x, y, W, H, rot, g) => { if (g <= 0) return; f.save(); f.translate(x, y); f.rotate(rot); f.scale(g, g); f.drawImage(cv, -W / 2, -H, W, H); f.restore(); };
    const barn = Living.sprite('barn', 60, 34, g => {
      const q = sceneRand(12);
      for (const [x, y, s, tint] of [[9, 31, 6, 1], [51, 31, 6, 0], [19, 29, 8.5, 0], [41, 29, 8, 1], [30, 27, 10.5, 0], [14, 33, 4.5, 0], [47, 33.4, 4, 1], [35, 33, 5.5, 1], [25, 33.4, 4.6, 0]]){
        const base = tint ? [226, 190, 200] : [238, 228, 206], gr = g.createLinearGradient(x - s, y - s, x + s, y); gr.addColorStop(0, rgba(mixRgb(base, [255, 255, 255], .7))); gr.addColorStop(.5, rgba(base)); gr.addColorStop(1, rgba(mixRgb(base, [84, 60, 96], .55))); g.fillStyle = gr;
        g.beginPath(); g.moveTo(x - s, y + 2);
        for (let i = 0; i <= 6; i++){ const u = i / 6; g.lineTo(x - s * .5 + s * u, y - s * (1.02 + (i % 2 ? .2 : 0) + q() * .06)); }
        g.lineTo(x + s, y + 2); g.quadraticCurveTo(x, y + 4.4, x - s, y + 2); g.fill();
        g.strokeStyle = 'rgba(96,66,96,.5)'; g.lineWidth = .7; for (let i = 0; i < 5; i++){ const u = -.8 + i * .4; g.beginPath(); g.moveTo(x + u * s * .5, y - s); g.quadraticCurveTo(x + u * s * .7, y - s * .4, x + u * s, y + 1.4); g.stroke(); }
        g.fillStyle = '#3d3348'; g.beginPath(); g.ellipse(x, y - s * .99, s * .42, s * .2, 0, 0, TAU); g.fill();
        g.fillStyle = '#efe2cc'; g.beginPath(); g.moveTo(x - s * .16, y - s * .92); g.lineTo(x, y - s * 1.2); g.lineTo(x + s * .16, y - s * .92); g.fill();
      }
    }, 3);
    const star = Living.sprite('star' + t.seed % 3, 44, 44, g => {
      const col = [[255, 138, 76], [240, 98, 132], [250, 196, 92]][t.seed % 3], p = []; for (let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i / 10 * TAU, q = i % 2 ? 9 : 20; p.push(22 + Math.cos(a) * q, 22 + Math.sin(a) * q); }
      const gr = g.createRadialGradient(17, 15, 2, 22, 22, 21); gr.addColorStop(0, rgba(mixRgb(col, [255, 255, 255], .5))); gr.addColorStop(.6, rgba(col)); gr.addColorStop(1, rgba(mixRgb(col, [90, 20, 40], .4)));
      g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = g.fillStyle = gr; g.beginPath(); for (let i = 0; i < 20; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,250,235,.75)'; for (let a = 0; a < 5; a++) for (const d of [5, 9.5, 14]){ const an = -Math.PI / 2 + a / 5 * TAU; g.beginPath(); g.arc(22 + Math.cos(an) * d, 22 + Math.sin(an) * d, 1.4 - d * .04, 0, TAU); g.fill(); }
    }, 3);
    const sprig = Living.sprite('sprig' + t.seed % 2, 56, 50, g => {
      const col = t.seed % 2 ? mixRgb([255, 118, 98], w.c[2], .25) : [226, 104, 190], q = sceneRand(31 + t.seed % 2); g.lineCap = 'round';
      const br = (x, y, a, l, wd, n) => { const x1 = x + Math.sin(a) * l, y1 = y - Math.cos(a) * l; g.strokeStyle = rgba(mixRgb(col, [70, 14, 40], .22)); g.lineWidth = wd + 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = rgba(col); g.lineWidth = wd; g.stroke(); if (n){ br(x1, y1, a - .42 - q() * .25, l * .74, wd * .76, n - 1); br(x1, y1, a + .42 + q() * .25, l * .74, wd * .76, n - 1); } else { g.fillStyle = 'rgba(255,240,236,.9)'; g.beginPath(); g.arc(x1, y1, wd * .7, 0, TAU); g.fill(); } };
      br(28, 50, 0, 14, 5, 3);
    }, 3);
    const out = v => t.side < 0 ? t.l + v : t.r - v, inn = v => t.side < 0 ? t.r - v : t.l + v, tight = t.room < 30;
    put(barn, out((tight ? 20 : 25) * k), t.t + 5, 52 * k * (tight ? .76 : 1), 30 * k * (tight ? .76 : 1), 0, grow(.1));
    const sx = inn(34 * k); if (!tight && t.seed % 4 && !Living.overWords({ l: sx - 24 * k, r: sx + 24 * k, t: t.t - 40 * k, b: t.t - 3 })) put(sprig, sx, t.t + 3, 50 * k, 44 * k, Math.sin(T * .9 + t.seed) * .04, grow(.4));
    if (t.seed % 3){ f.save(); f.translate(t.seed % 3 === 1 ? out(4 * k) : inn(40 * k), t.b - 3 * k); f.rotate(t.seed % 7 * .2 + Math.sin(T * .3 + t.seed) * .06); const sg = grow(.7) * k * .9; f.scale(sg, sg); f.drawImage(star, -20, -20, 40, 40); f.restore(); }
    if (t.win){       // the right one fizzes
      for (let i = 0; i < 16; i++){ const u = (T * (.5 + r() * .5) + r()) % 1, x = t.l + r() * t.w, q = 3 + r() * 7; f.globalAlpha = (1 - u) * .9; f.drawImage(this.bubble(), x - q + Math.sin(T * 3 + i) * 4, t.t - u * 44 - q, q * 2, q * 2); }
    }
  },
  critter(w, f, k, s){       // a crab
    const u = s / 26, st = k.moving ? Math.sin(k.p) : 0, up = k.joy > 0 || k.hop ? 1 : Math.max(0, Math.sin(w.T * .8)) ** 8;
    f.translate(k.x, k.y - (k.joy ? Math.abs(Math.sin(k.p)) * 5 : 0)); f.scale(u, u); f.lineCap = 'round'; f.lineJoin = 'round';
    f.strokeStyle = '#b5371c'; f.lineWidth = 2;
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++){ const q = Math.sin(k.p + i * 2.1 + (d > 0 ? 1.5 : 0)) * (k.moving ? 1.7 : 0); f.beginPath(); f.moveTo(d * 6, -6); f.lineTo(d * (11.5 + i * 1.4), -8.5 + i * 1.6 - Math.abs(q)); f.lineTo(d * (12.5 + i * 2) + q, 0); f.stroke(); }
    f.fillStyle = '#e8572f'; f.strokeStyle = '#8f2a14'; f.lineWidth = 1;
    for (const d of [-1, 1]){ const cy = lerp(-10, -19, up); f.save(); f.translate(d * 13, cy); f.rotate(d * lerp(.2, -.5, up)); f.beginPath(); f.moveTo(-4, 1); f.quadraticCurveTo(-5.5, -7, 0, -7.5); f.lineTo(.6, -3); f.lineTo(3, -7); f.quadraticCurveTo(6, -2, 3, 2.4); f.quadraticCurveTo(-1, 4, -4, 1); f.fill(); f.stroke(); f.restore(); f.lineWidth = 2.6; f.strokeStyle = '#cf4524'; f.beginPath(); f.moveTo(d * 8, -8); f.lineTo(d * 12, cy + 2); f.stroke(); f.strokeStyle = '#8f2a14'; f.lineWidth = 1; }
    const gr = f.createRadialGradient(-3, -12, 1, 0, -8, 11); gr.addColorStop(0, '#ffab7e'); gr.addColorStop(.5, '#f0663a'); gr.addColorStop(1, '#b8391d'); f.fillStyle = gr;
    f.beginPath(); f.ellipse(0, -8 + st * .4, 10.5, 6.4, 0, 0, TAU); f.fill(); f.stroke();
    f.strokeStyle = '#cf4524'; f.lineWidth = 1.4; f.beginPath(); f.moveTo(-3, -13); f.lineTo(-3.6, -17); f.moveTo(3, -13); f.lineTo(3.6, -17); f.stroke();
    f.fillStyle = '#fff'; f.beginPath(); f.arc(-3.7, -18, 2.3, 0, TAU); f.arc(3.7, -18, 2.3, 0, TAU); f.fill(); f.fillStyle = '#1a0c08'; f.beginPath(); f.arc(-3.7 + k.dir * .8, -18, 1.1, 0, TAU); f.arc(3.7 + k.dir * .8, -18, 1.1, 0, TAU); f.fill();
    f.strokeStyle = '#7c2411'; f.lineWidth = 1; f.beginPath(); f.arc(0, -7.6, 2.8, .3, Math.PI - .3); f.stroke();
  },
  // the dark closes in, and what air is left goes up faster
  tension(w, f, k){
    const { W, H } = w, R = Math.hypot(W, H) / 2, beat = 1 + .05 * Math.sin(w.T * (4 + k * 3));
    const gr = f.createRadialGradient(W / 2, H * .46, R * lerp(.95, .5, k) * beat, W / 2, H * .46, R * lerp(1.5, 1.02, k));
    gr.addColorStop(0, 'rgba(0,6,20,0)'); gr.addColorStop(1, `rgba(0,6,20,${(.88 * k).toFixed(3)})`);
    f.fillStyle = gr; f.fillRect(0, 0, W, H);
    for (let i = 0; i < 26 * k; i++){ const o = w.foam[i], u = (w.T * (.22 + o.o * .2) + o.p) % 1, x = (i % 2 ? .015 + o.x * .1 : .985 - o.x * .1) * W, q = 3 + o.r * .22; f.globalAlpha = Math.min(1, u * 5) * (1 - u) * k; f.drawImage(this.bubble(), x + Math.sin(w.T * 2 + o.p) * 8 - q, H * (1.02 - u) - q, q * 2, q * 2); }
  },
  // between questions a wall of white water comes up from below
  SWEEP: [.5, .62],
  sweep(w, f, u){
    const { W, H } = w, y = v => lerp(H * 1.16, -H * .16, v * v * (3 - 2 * v)), y0 = y(Math.min(1, u * 2)), y1 = y(Math.max(0, u * 2 - 1)), edge = (x, s) => Math.sin(x * .013 + s + u * 9) * H * .03 + Math.sin(x * .031 + s * 2 - u * 14) * H * .016;
    const gr = f.createLinearGradient(0, y0, 0, Math.max(y1, y0 + 1)); gr.addColorStop(0, 'rgb(236,253,255)'); gr.addColorStop(.18, 'rgb(150,226,240)'); gr.addColorStop(.6, rgba(mixRgb(w.top, [90, 190, 214], .4))); gr.addColorStop(1, 'rgb(210,248,255)');
    f.fillStyle = gr; f.beginPath(); f.moveTo(-10, y1 + edge(0, 4)); f.lineTo(-10, y0);
    for (let x = 0; x <= W + 20; x += 20) f.lineTo(x, y0 + edge(x, 1)); for (let x = W + 20; x >= -20; x -= 20) f.lineTo(x, y1 + edge(x, 4)); f.fill();
    const cv = this.bubble();
    for (const o of w.foam){
      const x = o.x * W + Math.sin(u * 8 + o.p) * 14, at = o.e < .5 ? y0 + edge(x, 1) + (o.o - .45) * H * .13 : o.e < .78 ? y1 + edge(x, 4) + (o.o - .45) * H * .13 : lerp(y0, y1, o.o), q = o.r * (.8 + H / 1800);
      if (at < -60 || at > H + 60) continue;
      f.globalAlpha = .95; f.drawImage(cv, x - q, at - q, q * 2, q * 2); if (o.r < 16 && o.e < .78){ f.globalAlpha = .55; f.fillStyle = '#f2fdff'; f.beginPath(); f.arc(x, at, q * .8, 0, TAU); f.fill(); }
    }
  },
  drawSnow(w, near){
    const c = w.ctx, { W, H } = w;
    c.fillStyle = rgba(w.light, near ? .55 : .3);
    for (const s of w.snow){
      if ((s.z > .6) !== near) continue;
      const sz = near ? 1.2 + s.z * 1.3 : .8 + s.z;
      c.globalAlpha = .35 + .65 * Math.abs(Math.sin(w.t * .6 + s.p));
      if (near){ c.beginPath(); c.arc(s.x * W, s.y * H, sz * .56, 0, TAU); c.fill(); } else c.fillRect(s.x * W, s.y * H, sz, sz);
    }
    c.globalAlpha = 1;
  },
  drawKelp(w, k){
    const c = w.ctx, t = w.t, H = w.H, base = w.bedY + w.bedH * .3;
    // no taller than the words above it allow
    let cap = k.h;
    for (const z of w.clear) if (z.l < k.x + 70 && z.r > k.x - 70 && z.b < base) cap = Math.min(cap, base - z.b - 18);
    k.hh += ((Math.max(k.h * .3, cap)) - k.hh) * Math.min(1, (w.calm ? 1 : .03) + (k.hh ? 0 : 1));
    const h = k.hh, N = 14, xs = [], ys = [];
    for (let n = 0; n < N; n++){
      const s = n / (N - 1);
      xs.push(k.x + Math.pow(s, 1.5) * (h * .05 * Math.sin(t * .55 + k.ph - s * 2) + h * .025 * Math.sin(t * .23 + k.ph * 2.1 - s * 3.1) + h * .04));
      ys.push(base - s * h);
    }
    const col = k.back ? mixRgb(mixRgb([150, 128, 48], w.mid, .55), w.deep, .2) : mixRgb([166, 142, 52], w.mid, .2);
    const dark = mixRgb(col, [20, 30, 10], .4);
    c.strokeStyle = rgba(dark, .9); c.lineWidth = k.back ? 2 : 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(xs[0], ys[0]);
    for (let n = 1; n < N - 1; n++) c.quadraticCurveTo(xs[n], ys[n], (xs[n] + xs[n + 1]) / 2, (ys[n] + ys[n + 1]) / 2);
    c.lineTo(xs[N - 1], ys[N - 1]); c.stroke();
    // all the blades in one path, their midribs in another, the floats in a third
    const blades = new Path2D(), ribs = new Path2D(), floats = new Path2D(), fr = k.back ? 1.6 : 2.3;
    k.blades.forEach((b, i) => {
      const n = i + 2; if (n >= N) return;
      const s = n / (N - 1), len = h * .13 * b.len * (1 - .3 * s), a = b.side * (b.ang + .28 * Math.sin(t * .7 + k.ph + i)) + .25 * Math.sin(t * .55 + k.ph - s * 2);
      const x = xs[n], y = ys[n], dx = Math.sin(a), dy = -Math.cos(a), px = -dy, py = dx, wd = len * .3;
      blades.moveTo(x, y);
      blades.quadraticCurveTo(x + dx * len * .4 + px * wd, y + dy * len * .4 + py * wd, x + dx * len, y + dy * len);
      blades.quadraticCurveTo(x + dx * len * .55 - px * wd * .75, y + dy * len * .55 - py * wd * .75, x, y);
      ribs.moveTo(x, y); ribs.lineTo(x + dx * len * .85, y + dy * len * .85);
      floats.moveTo(x + dx * 2.5 + fr, y + dy * 2.5); floats.arc(x + dx * 2.5, y + dy * 2.5, fr, 0, TAU);
    });
    c.fillStyle = rgba(col, k.back ? .75 : .88); c.fill(blades);
    c.strokeStyle = rgba(dark, .45); c.lineWidth = .8; c.stroke(ribs);
    c.fillStyle = rgba(mixRgb(col, [230, 210, 120], .35), .9); c.fill(floats);
  },
  drawJelly(w, j, night = 0){
    if (!j.home || j.alpha < .02) return;
    const c = w.ctx, { x, y, bw, bh } = j;
    c.globalAlpha = j.alpha;
    if (!w.glow){
      const [cv, g] = layer(null, 64, 64, 1), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,130,220,.2)'); gr.addColorStop(1, 'rgba(255,130,220,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64); w.glow = cv;
    }
    c.globalCompositeOperation = 'lighter';
    const gs = j.s * (1.6 + night * .8);
    c.drawImage(w.glow, x - gs, y - bh * .4 - gs, gs * 2, gs * 2); if (night > .05){ c.globalAlpha = j.alpha * night; c.drawImage(w.glow, x - gs, y - bh * .4 - gs, gs * 2, gs * 2); c.globalAlpha = j.alpha; }
    c.globalCompositeOperation = 'source-over';
    // tentacles, then the frilled oral arms
    c.lineCap = 'round';
    c.strokeStyle = 'rgba(255,196,238,.42)'; c.lineWidth = 1;
    c.beginPath();
    for (const st of j.strands) st.pts.forEach(([px, py], n) => n ? c.lineTo(px, py) : c.moveTo(px, py));
    c.stroke();
    c.strokeStyle = 'rgba(255,150,222,.5)'; c.lineWidth = Math.max(2, j.s * .07);
    c.beginPath();
    for (let a = 0; a < 4; a++){
      const ox = (a - 1.5) * bw * .12;
      c.moveTo(x + ox, y);
      for (let n = 1; n <= 8; n++) c.lineTo(x + ox + Math.sin(w.t * 1.8 + n * .9 + a) * j.s * .07, y + n * j.s * .085);
    }
    c.stroke();
    let gr;
    // the bell
    c.beginPath(); c.moveTo(x - bw / 2, y);
    c.bezierCurveTo(x - bw / 2, y - bh * 1.15, x + bw / 2, y - bh * 1.15, x + bw / 2, y);
    for (let s = 1; s <= 8; s++) c.quadraticCurveTo(x + bw / 2 - (s - .5) * bw / 8, y + bh * .1, x + bw / 2 - s * bw / 8, y);
    c.closePath();
    gr = c.createRadialGradient(x, y - bh * .75, 1, x, y - bh * .3, bw * .7);
    gr.addColorStop(0, 'rgba(255,238,250,.62)'); gr.addColorStop(.6, 'rgba(255,128,214,.36)'); gr.addColorStop(1, 'rgba(176,92,255,.24)');
    c.fillStyle = gr; c.fill();
    c.strokeStyle = 'rgba(255,255,255,.38)'; c.lineWidth = 1.2; c.stroke();
    c.fillStyle = 'rgba(255,118,200,.38)'; c.beginPath();
    for (let a = 0; a < 4; a++){ const gx = x + (a - 1.5) * bw * .15; c.moveTo(gx + bw * .07, y - bh * .32); c.ellipse(gx, y - bh * .32, bw * .07, bh * .16, (a - 1.5) * .3, 0, TAU); }
    c.fill();
    c.globalAlpha = 1;
  },
  drawAnemones(w){
    const c = w.ctx;
    c.lineCap = 'round';
    for (const a of w.anemones){
      for (let k = 0; k < 17; k++){
        const ang = (k / 16 - .5) * 2.3 + Math.sin(w.t * 1.1 + k * .5) * .16, len = 22 * a.k * (.7 + .3 * Math.sin(k * 2.3));
        const tx = a.x + Math.sin(ang) * len, ty = a.y - Math.cos(ang) * len * .9;
        c.strokeStyle = rgba(mixRgb([238, 104, 150], w.deep, .15)); c.lineWidth = 3.4 * a.k;
        c.beginPath(); c.moveTo(a.x + (k - 8) * .8, a.y + 4); c.quadraticCurveTo(a.x + Math.sin(ang) * len * .4, a.y - len * .5, tx, ty); c.stroke();
        c.fillStyle = 'rgba(255,214,232,.9)'; c.beginPath(); c.arc(tx, ty, 1.9 * a.k, 0, TAU); c.fill();
      }
    }
  },
  // a little fish side on: body, tail, a fin, an eye
  smallFish(c, x, y, len, face, p, body, fin){
    const tail = Math.sin(p) * len * .14;
    c.fillStyle = fin;
    c.beginPath(); c.moveTo(x - face * len * .38, y); c.lineTo(x - face * len * .62, y - len * .2 + tail); c.lineTo(x - face * len * .62, y + len * .2 + tail); c.closePath(); c.fill();
    c.fillStyle = body;
    c.beginPath(); c.ellipse(x, y, len * .45, len * .2, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(10,16,24,.8)'; c.beginPath(); c.arc(x + face * len * .27, y - len * .04, Math.max(.9, len * .045), 0, TAU); c.fill();
  },
  drawReefFish(w, f){
    if (f.alpha < .02) return;
    const c = w.ctx, L = f.len, x = f.x, y = f.y, d = f.face, tail = Math.sin(f.p) * L * .16;
    c.globalAlpha = f.alpha;
    const col = { tang: [255, 210, 63], blue: [52, 104, 255], clown: [255, 122, 36] }[f.kind];
    // tail and fins
    c.fillStyle = rgba(f.kind === 'blue' ? [255, 214, 70] : mixRgb(col, [0, 0, 0], .1));
    c.beginPath(); c.moveTo(x - d * L * .38, y); c.quadraticCurveTo(x - d * L * .6, y - L * .3 + tail, x - d * L * .72, y - L * .26 + tail); c.lineTo(x - d * L * .66, y + tail * .5); c.lineTo(x - d * L * .72, y + L * .26 + tail); c.quadraticCurveTo(x - d * L * .6, y + L * .3 + tail, x - d * L * .38, y); c.fill();
    c.beginPath(); c.moveTo(x - d * L * .2, y - L * .2); c.quadraticCurveTo(x, y - L * (f.kind === 'tang' ? .48 : .36), x + d * L * .12, y - L * .22); c.fill();
    // body, lit from above
    const gr = c.createLinearGradient(0, y - L * .3, 0, y + L * .3);
    gr.addColorStop(0, rgba(mixRgb(col, [255, 255, 240], .25))); gr.addColorStop(1, rgba(mixRgb(col, [0, 0, 0], .25)));
    c.fillStyle = gr;
    c.beginPath(); c.ellipse(x, y, L * .44, L * (f.kind === 'tang' ? .3 : .22), 0, 0, TAU); c.fill();
    if (f.kind === 'clown'){
      c.save(); c.beginPath(); c.ellipse(x, y, L * .44, L * .22, 0, 0, TAU); c.clip();
      c.fillStyle = 'rgba(255,255,255,.92)';
      for (const o of [.2, -.08, -.32]) c.fillRect(x + d * L * o - L * .05, y - L * .3, L * .1, L * .6);
      c.restore();
    }
    if (f.kind === 'blue'){ c.strokeStyle = 'rgba(10,20,60,.7)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x + d * L * .25, y - L * .08); c.quadraticCurveTo(x - d * L * .05, y - L * .2, x - d * L * .3, y + L * .02); c.stroke(); }
    c.fillStyle = '#0b1218'; c.beginPath(); c.arc(x + d * L * .25, y - L * .05, Math.max(1, L * .05), 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(x + d * L * .26, y - L * .065, Math.max(.5, L * .018), 0, TAU); c.fill();
    c.globalAlpha = 1;
  },
  drawBubbles(w){
    const c = w.ctx;
    for (const b of w.bubbles){
      c.strokeStyle = 'rgba(222,250,255,.62)'; c.lineWidth = b.r > 5 ? 1.3 : 1;
      c.fillStyle = 'rgba(200,240,255,.1)';
      c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.75)';
      c.beginPath(); c.arc(b.x - b.r * .35, b.y - b.r * .35, Math.max(.6, b.r * .28), 0, TAU); c.fill();
    }
  }
};
/* Under the Sea: planks of a painted boat, each with a porthole in it, and
   the pedestals of a sunken temple */
SKINS.deepsea = {
  // a plank: sawn along the grain, splintered at the ends
  plank(w, h, u, q, big){
    const p = new Path2D(), jag = (x, y0, y1, d) => { const L = Math.abs(y1 - y0), e = Math.sign(y1 - y0); for (let y = (2 + q() * 4) * u; y < L - 3 * u; y += (2.5 + q() * 8) * u){ p.lineTo(x - d * (1 + q() * 4) * u, y0 + e * y); y += (1 + q() * 3) * u; if (y < L - 2 * u) p.lineTo(x + d * (q() < .3 ? 5 + q() * 7 : q() * 3) * u, y0 + e * y); } p.lineTo(x, y1); }, wav = (x0, x1, y) => { const n = Math.max(4, Math.round(Math.abs(x1 - x0) / 46)); for (let i = 1; i <= n; i++) p.quadraticCurveTo(lerp(x0, x1, (i - .5) / n), y + (q() - .5) * 2.4 * u, lerp(x0, x1, i / n), y + (i < n ? (q() - .5) * 1.4 * u : 0)); };
    p.moveTo(1, 1 * u); wav(1, w - 1, 1 * u); jag(w - 1, 1 * u, h - 5 * u, 1); wav(w - 1, 1, h - 5 * u); jag(1, h - 5 * u, 1 * u, -1); p.closePath(); return p;
  },
  rope(g, x, y0, y1, wd, u, turns = 3){
    for (let t = 0; t < turns; t++){
      const X = x + t * wd * .92, p = Brush.round(X - wd / 2, y0, wd, y1 - y0, wd / 2); g.save(); g.translate(0, 0);
      Brush.drop(g, p, Brush.grad(g, X - wd / 2, 0, X + wd / 2, 0, [0, '#8a6a3c'], [.35, '#efd9a4'], [.7, '#c39c5c'], [1, '#6d4f28']), 'rgba(0,12,26,.55)', 3 * u, 1.5 * u, 2 * u);
      g.clip(p); g.strokeStyle = 'rgba(82,54,20,.62)'; g.lineWidth = 1.3 * u; g.beginPath(); for (let y = y0 - wd; y < y1 + wd; y += 4.4 * u){ g.moveTo(X - wd / 2, y + wd * .55); g.lineTo(X + wd / 2, y); } g.stroke(); g.strokeStyle = 'rgba(255,246,214,.4)'; g.lineWidth = .8 * u; g.beginPath(); for (let y = y0 - wd; y < y1 + wd; y += 4.4 * u){ g.moveTo(X - wd / 2, y + wd * .55 + 1.5 * u); g.lineTo(X + wd / 2, y + 1.5 * u); } g.stroke(); g.restore();
    }
  },
  rivet(g, x, y, r, a = '#fff0bd', b = '#8a5a1a'){ g.fillStyle = 'rgba(40,20,0,.4)'; g.beginPath(); g.arc(x, y + r * .3, r * 1.15, 0, TAU); g.fill(); g.fillStyle = Brush.ball(g, x, y, r, [0, a], [1, b]); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); },
  weed(g, x, y, L, u, col, q){ g.strokeStyle = rgba(col); g.lineWidth = (1.6 + q() * 1.6) * u; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + (q() - .5) * 7 * u, y + L * .3, x + (q() - .5) * 10 * u, y + L * .7, x + (q() - .5) * 7 * u, y + L); g.stroke(); },
  tile(g, s){
    const B = Brush, q = sceneRand(s.seed), { w, h, u, c } = s, win = s.state === 'win', dim = s.state === 'dim', big = s.kind === 'banner', p = this.plank(w, h, u, q), paint = s.on(dim ? mixRgb(c, [16, 40, 56], .74) : c), wood = dim ? [70, 76, 78] : [150, 128, 104], bare = B.shade(wood, .18);
    g.save(); g.translate(0, 5 * u); B.drop(g, p, rgba(B.shade(mixRgb(paint, wood, .6), -.5)), 'rgba(0,14,32,.6)', 10 * u, 0, 5 * u); g.restore();
    g.fillStyle = B.grad(g, 0, 0, 0, h, [0, B.shade(paint, .13)], [.3, paint], [1, B.shade(paint, -.07)]); g.fill(p);
    // the grain under the paint, with a knot or two where nothing is written
    B.rub(g, p, 'wood', dim ? .5 : .62, 'soft-light', 1.5, .8, q() * 200, q() * 200); B.rub(g, p, 'wood', .16, 'multiply', 2.4, 1.3, q() * 99, 0);
    // worn to the wood at the ends and along the edges
    g.save(); g.clip(p); const top = u, bot = h - 5 * u, worn = (pts, dx, dy) => {      // a ragged patch, open to the edge it starts from
      const z = B.poly(pts); g.fillStyle = rgba(bare); g.fill(z); B.rub(g, z, 'wood', .95, 'multiply', 1.1, .7, q() * 90, q() * 90); B.inside(g, z, 'rgba(24,16,12,.55)', 1.6 * u, dx * u, dy * u); g.save(); g.translate(-dx * .8 * u, -dy * .8 * u); g.strokeStyle = rgba(B.shade(paint, .5), .75); g.lineWidth = .8 * u; g.beginPath(); pts.slice(1, -1).forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.restore(); };
    for (const [x, d, m] of [[-9 * u, 1, 8], [w + 9 * u, -1, 13]]){ const pts = [[x, top - 4]]; for (let y = top - 4; y < bot + 4 * u; y += (1.6 + q() * 5) * u) pts.push([x + d * (9 + 3 + q() * m + (q() < .2 ? q() * 12 : 0)) * u, y]); pts.push([x, bot + 4 * u]); worn(pts, d * .9, .5); }
    for (let i = 0; i < Math.max(3, w / 90); i++){ const up = q() < .5, y = up ? top - 3 : bot + 3, x0 = q() * w, L = (14 + q() * 46) * u, pts = [[x0, y]], n = Math.round(L / (5 * u)); for (let j = 0; j <= n; j++) pts.push([x0 + j / n * L, y + (up ? 1 : -1) * (3 + (1 + q() * 4.2) * u * Math.sin(Math.PI * (j + .4) / (n + .8)))]); pts.push([x0 + L, y]); worn(pts, .3, up ? .9 : -.9); }
    for (let i = 0; i < 5; i++){ const e = i % 2, L = (18 + q() * 40) * u, y = lerp(top + 8 * u, bot - 8 * u, q()), x = e ? w : 0, d = e ? -1 : 1; if (Math.abs(y - h / 2) < 9 * u && !e) continue; g.strokeStyle = 'rgba(18,14,16,.62)'; g.lineWidth = 1.5 * u; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + d * L * .5, y + (q() - .5) * 5 * u, x + d * L, y + (q() - .5) * 4 * u); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = .8 * u; g.translate(0, 1.2 * u); g.stroke(); g.translate(0, -1.2 * u); }
    g.fillStyle = B.grad(g, 0, 0, 0, h, [0, 'rgba(0,30,50,0)'], [.72, 'rgba(0,40,46,0)'], [1, dim ? 'rgba(10,60,44,.6)' : 'rgba(6,62,58,.34)']); g.fillRect(0, 0, w, h);
    g.restore();
    B.inside(g, p, 'rgba(255,255,255,.55)', 1.6 * u, 0, 1.3 * u); B.inside(g, p, 'rgba(0,16,30,.4)', 5 * u, 0, -1.6 * u);
    // weed hanging from the underside
    for (let i = 0; i < w / (dim ? 70 : 150); i++){ const x = 14 * u + q() * (w - 60 * u); for (let j = 0; j < 7; j++) this.weed(g, x + (j + q()) * 3.2 * u, h - 5 * u, (6 + (dim ? 5 : 1) + 8 * Math.sin((j + .5) / 7 * Math.PI) * q()) * u, u * .85, mixRgb([34, 104, 76], [142, 160, 74], q()), q); }
    this.rope(g, w - 25 * u, -3 * u, h - 1 * u, 7.4 * u, u); if (big) this.rope(g, 12 * u, -3 * u, h - 1 * u, 7.4 * u, u);
    if (s.mark && s.mark.r){       // the porthole
      const { x, y } = s.mark, r = s.mark.r * 1.05, R = r * 1.36, lit = win || s.state === 'picked';
      B.drop(g, B.circle(x, y, R), B.grad(g, x - R, y - R, x + R, y + R, [0, '#fff3c4'], [.3, '#e0ad4c'], [.62, '#a9731f'], [1, '#5c3a0e']), 'rgba(0,14,28,.6)', 5 * u, 0, 3 * u);
      g.strokeStyle = B.grad(g, x - r, y - r, x + r, y + r, [0, '#5c3a0e'], [.5, '#a9731f'], [1, '#ffeeb4']); g.lineWidth = 2.2 * u; g.beginPath(); g.arc(x, y, r + 1 * u, 0, TAU); g.stroke();
      g.fillStyle = B.ball(g, x, y, r, [0, lit ? '#fff6cf' : '#2b7f94'], [.7, lit ? '#ffc94d' : '#0d4760'], [1, lit ? '#d9852a' : '#052a3e']); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
      if (lit){ g.save(); g.globalCompositeOperation = 'lighter'; stamp(g, [255, 206, 110], x, y, R * 1.9, .55); g.restore(); }
      B.mark(g, s, m => { g.fillStyle = lit ? '#4a2408' : dim ? 'rgba(206,232,236,.6)' : '#f2fdff'; if (!lit && !dim){ g.shadowColor = 'rgba(120,240,255,.8)'; g.shadowBlur = 5 * g.k * u; } g.fill(m); }, x, y, r * .64);
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.8 * u; g.beginPath(); g.arc(x, y, r * .8, Math.PI * 1.08, Math.PI * 1.42); g.stroke();
      for (let i = 0; i < 8; i++){ const a = (i + .5) / 8 * TAU; this.rivet(g, x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r * 1.2, 1.7 * u); }
    }
    if (s.state === 'picked'){ g.strokeStyle = '#fff'; g.lineWidth = 3.4 * u; g.stroke(p); }
    if (win) this.pearl(g, s.tick.x - 4 * u, 15 * u, 13 * u);
  },
  // an open scallop with a pearl in it
  pearl(g, x, y, r){
    const B = Brush, fan = d => { const p = new Path2D(); p.moveTo(x, y + r * .5); for (let i = 0; i <= 6; i++){ const a = Math.PI + (i / 6) * Math.PI, a1 = Math.PI + ((i + .5) / 6) * Math.PI; p.lineTo(x + Math.cos(a) * r * 1.25, y + d * Math.sin(a) * r * 1.05); if (i < 6) p.quadraticCurveTo(x + Math.cos(a1) * r * 1.52, y + d * Math.sin(a1) * r * 1.3, x + Math.cos(a1 + .26) * r * 1.25, y + d * Math.sin(a1 + .26) * r * 1.05); } p.closePath(); return p; };
    const up = fan(1); B.drop(g, up, B.grad(g, 0, y - r * 1.2, 0, y + r * .5, [0, '#fff1e6'], [.6, '#ffc3b0'], [1, '#d9787a']), 'rgba(0,14,30,.55)', 4, 0, 2); g.strokeStyle = 'rgba(176,74,88,.5)'; g.lineWidth = r * .07; g.beginPath(); for (let i = 1; i < 6; i++){ const a = Math.PI + i / 6 * Math.PI; g.moveTo(x, y + r * .45); g.lineTo(x + Math.cos(a) * r * 1.22, y + Math.sin(a) * r * 1.02); } g.stroke();
    g.fillStyle = B.grad(g, 0, y + r * .1, 0, y + r * .8, [0, '#ffe0d2'], [1, '#c9626c']); g.beginPath(); g.ellipse(x, y + r * .38, r * 1.18, r * .42, 0, 0, TAU); g.fill();
    g.save(); g.globalCompositeOperation = 'lighter'; stamp(g, [255, 250, 230], x, y, r * 1.5, .6); g.restore(); g.fillStyle = B.ball(g, x, y + r * .02, r * .5, [0, '#ffffff'], [.5, '#fbf1f4'], [1, '#b7a3c0']); g.beginPath(); g.arc(x, y + r * .02, r * .46, 0, TAU); g.fill();
  },
  step(g, s){
    const B = Brush, q = sceneRand(s.seed * 7 + 3), { w, h, u, cols } = s, base = [150, 176, 168], lite = B.shade(base, .42), dark = [34, 66, 78], box = (x0, y0, x1, y1, r = 2 * u) => B.round(x0, y0, x1 - x0, y1 - y0, r), side = B.grad(g, 0, 0, w, 0, [0, B.shade(base, -.06)], [.22, lite], [.6, base], [1, mixRgb(base, dark, .72)]);
    const slab = (p, y, sh = .6) => { B.drop(g, p, side, `rgba(0,20,34,${sh})`, 6 * u, 0, 4 * u); B.rub(g, p, 'stone', .7, 'soft-light', 1.2, 1.2, q() * 200, q() * 200); B.rub(g, p, 'stone', .3, 'multiply', 2.2, 2.2, q() * 99); B.inside(g, p, 'rgba(255,255,255,.6)', 1.6 * u, 0, 1.5 * u); B.inside(g, p, 'rgba(8,34,46,.55)', 4 * u, -1 * u, -2.4 * u); };
    g.fillStyle = 'rgba(0,16,28,.45)'; g.beginPath(); g.ellipse(w / 2, h - 2 * u, w * .53, 11 * u, 0, 0, TAU); g.fill();
    // fluted body between a plinth and a cornice
    const bx0 = 17 * u, bx1 = w - 17 * u, body = box(bx0, 20 * u, bx1, h - 14 * u, 0); slab(body);
    g.save(); g.clip(body); const n = 11, fw = (bx1 - bx0) / n;
    for (let i = 0; i < n; i++){ const x = bx0 + i * fw; g.fillStyle = B.grad(g, x, 0, x + fw, 0, [0, 'rgba(8,34,46,.62)'], [.34, 'rgba(8,34,46,.2)'], [.7, 'rgba(255,255,255,.16)'], [.86, 'rgba(255,255,255,.5)'], [1, 'rgba(255,255,255,.05)']); g.beginPath(); g.roundRect(x + fw * .08, 31 * u, fw * .84, h - 56 * u, [fw * .42, fw * .42, fw * .3, fw * .3]); g.fill(); }
    g.fillStyle = B.grad(g, 0, 20 * u, 0, 44 * u, [0, 'rgba(0,24,38,.6)'], [1, 'rgba(0,24,38,0)']); g.fillRect(0, 20 * u, w, 26 * u); g.restore();
    slab(box(9 * u, h - 27 * u, w - 9 * u, h - 14 * u, 4 * u)); slab(box(2 * u, h - 17 * u, w - 2 * u, h, 3 * u));
    slab(box(11 * u, 15 * u, w - 11 * u, 26 * u, 5 * u)); slab(box(3 * u, 0, w - 3 * u, 18 * u, 3 * u), 0, .75);
    g.fillStyle = 'rgba(20,52,62,.5)'; for (let i = 0; i < 17; i++){ g.fillRect(11 * u + i * (w - 22 * u) / 17, 12.5 * u, (w - 22 * u) / 34, 3.6 * u); }
    // the top of it, where they stand
    const top = B.poly([[16 * u, -11 * u], [w - 16 * u, -11 * u], [w - 3 * u, 1 * u], [3 * u, 1 * u]]); g.fillStyle = B.grad(g, 0, 0, w, 0, [0, B.shade(base, .3)], [.3, B.shade(base, .62)], [1, B.shade(base, -.1)]); g.fill(top); B.rub(g, top, 'stone', .7, 'soft-light', 1.6, .8, q() * 99);
    // cracks and a bite out of the corner of the cornice
    g.save(); g.clip(B.poly([[3 * u, 0], [w - 3 * u, 0], [w - 3 * u, 20 * u], [bx1, 20 * u], [bx1, h], [bx0, h], [bx0, 20 * u], [3 * u, 20 * u]]));
    for (let i = 0; i < 3; i++){ let x = bx0 + q() * (bx1 - bx0), y = (i ? 30 + q() * (h / u - 70) : 2) * u, d = q() < .5 ? -1 : 1; if (s.words && y > s.words.y - 30 * u && y < s.words.y + s.words.h) x = q() < .5 ? bx0 + 5 * u : bx1 - 5 * u; const c = new Path2D(); c.moveTo(x, y); for (let j = 0; j < 5; j++){ x += d * q() * 7 * u; y += (3 + q() * 7) * u; c.lineTo(x, y); } g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1 * u; g.save(); g.translate(1 * u, .8 * u); g.stroke(c); g.restore(); g.strokeStyle = 'rgba(6,30,40,.8)'; g.lineWidth = 1.5 * u; g.stroke(c); }
    g.globalCompositeOperation = 'lighter'; g.shadowColor = 'rgba(190,255,240,.9)'; g.shadowBlur = 5 * u * g.k; g.strokeStyle = 'rgba(190,255,240,.1)'; g.lineWidth = 3 * u;
    for (let i = 0; i < 7; i++){ const y = q() * h * .7, x = q() * w; g.beginPath(); g.moveTo(x - 50 * u, y); g.bezierCurveTo(x - 20 * u, y - 14 * u, x, y + 14 * u, x + 20 * u, y - 4 * u); g.bezierCurveTo(x + 30 * u, y - 12 * u, x + 44 * u, y + 10 * u, x + 70 * u, y); g.stroke(); } g.restore();
    // weed and slime, thicker lower down, and light from the surface playing over the stone
    g.save(); g.clip(B.poly([[3 * u, 0], [w - 3 * u, 0], [w - 3 * u, 18 * u], [bx1, 20 * u], [bx1, h - 27 * u], [w - 9 * u, h - 27 * u], [w - 2 * u, h - 17 * u], [w - 2 * u, h], [2 * u, h], [2 * u, h - 17 * u], [9 * u, h - 27 * u], [bx0, h - 27 * u], [bx0, 20 * u], [3 * u, 18 * u]])); g.fillStyle = B.grad(g, 0, h * .35, 0, h, [0, 'rgba(24,84,70,0)'], [1, 'rgba(20,86,64,.62)']); g.fillRect(0, 0, w, h);
    g.restore();
    for (const [x, n] of [[8 + q() * 12, 9], [70 + q() * 30, 5], [196 + q() * 14, 8]]) for (let i = 0; i < n; i++) this.weed(g, (x + (i + q()) * 3) * u, 16 * u, (6 + q() * 17) * u, u, mixRgb([40, 116, 80], [136, 156, 66], q()), q);
    // coral grown up the corners
    const cor = (x, col, k, d) => { const br = (x, y, a, l, wd, m) => { const x1 = x + Math.sin(a) * l, y1 = y - Math.cos(a) * l; g.lineWidth = wd + 1.6 * u; g.strokeStyle = rgba(mixRgb(col, [60, 10, 40], .4)); g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke(); g.lineWidth = wd; g.strokeStyle = rgba(col); g.stroke(); if (m){ br(x1, y1, a - .46 - q() * .2, l * .78, wd * .74, m - 1); br(x1, y1, a + .4 + q() * .2, l * .78, wd * .74, m - 1); } else { g.fillStyle = rgba(B.shade(col, .55)); g.beginPath(); g.arc(x1, y1, wd * .62, 0, TAU); g.fill(); } }; br(x, h + 1 * u, d * .16, 14 * k * u, 5.4 * k * u, 3); };
    cor(8 * u, mixRgb([255, 122, 104], cols[2], .3), 1.05, -1); cor(w - 12 * u, [206, 104, 200], .92, 1); cor(24 * u, [252, 190, 92], .56, 1);
    // the name on a brass plate gone a little green, the number cut deep and gilded
    if (s.words){ const z = s.words, x0 = Math.max(24 * u, z.x - 13 * u), p = B.round(x0, z.y - 6 * u, w - 2 * x0, z.h + 12 * u, 4 * u); B.drop(g, p, B.grad(g, x0, z.y - 6 * u, w - x0, z.y + z.h, [0, '#fbe7a6'], [.3, '#e2b860'], [.55, '#f6dc94'], [1, '#c08e3c']), 'rgba(0,18,30,.65)', 5 * u, 0, 3 * u); B.rub(g, p, 'metal', .5, 'overlay'); B.inside(g, p, 'rgba(40,120,104,.65)', 5 * u); B.inside(g, p, 'rgba(255,255,255,.8)', 1 * u, 0, 1 * u); for (const x of [x0 + 6 * u, w - x0 - 6 * u]) for (const y of [z.y, z.y + z.h]) this.rivet(g, x, y, 2.1 * u); }
    B.figure(g, s, (t, x, y) => { const k = s.num.h / 60; g.fillStyle = side; g.strokeStyle = side; g.lineWidth = 20 * k; g.save(); g.shadowColor = 'rgba(0,24,38,.55)'; g.shadowBlur = 8 * u * g.k; g.beginPath(); g.roundRect(x - s.num.h * .52, s.num.y - s.num.h * .56, s.num.h * 1.04, s.num.h * 1.12, 8 * k); g.fill(); g.restore(); const pl = B.round(x - s.num.h * .52, s.num.y - s.num.h * .56, s.num.h * 1.04, s.num.h * 1.12, 8 * k); B.rub(g, pl, 'stone', .7, 'soft-light', 1.2); B.inside(g, pl, 'rgba(6,34,46,.6)', 4 * u, 0, -2 * u); B.inside(g, pl, 'rgba(255,255,255,.6)', 1.4 * u, 0, 1.4 * u);
      g.fillStyle = 'rgba(255,255,255,.75)'; g.fillText(t, x + 1.4 * k, y + 1.8 * k); g.fillStyle = '#0d3642'; g.fillText(t, x, y); g.fillStyle = B.grad(g, 0, y - s.num.h * .7, 0, y, [0, '#8a5d1c'], [.4, '#e7b64e'], [1, '#ffe9a6']); g.fillText(t, x + .9 * k, y + 1.6 * k); });
  }
};
}
Pack.here.add('looks/deepsea.js');
