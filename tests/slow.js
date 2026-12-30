// What slow phones are spared. A look's first picture is painted slice by
// slice and nothing waits for it: whatever happens in the game meanwhile, the
// place hears about once it is there. While somebody types on a phone, the
// scenery holds still. And a phone that can't keep it moving even in the light
// version gets a picture that stands still, but still follows the game.
// A computer that finds the scenery heavy gets a lighter picture: the same one,
// and there at once, without a pause and never empty.
const { chromium } = require('playwright');
const looks = require('./lib/looks.js');
const ok = (c, m) => console.log((c ? 'PASS ' : 'FAIL ') + m);
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.QD_CHROMIUM || undefined, args: ['--mute-audio'] });
  const errs = [], open = async (W, H, big) => {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, isMobile: !big, hasTouch: !big }); await ctx.route('**/gstatic.com/firebasejs/**', r => r.abort());
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto('http://localhost:8123/index.html'); await looks(p, big);
    await p.evaluate(() => {
      Living.atOnce = false; Living.sharp = true;
      // a handful of players, and a question on the screen for the scenery to stand round
      window.stage = () => { show('s-pquestion'); $('pq-text').textContent = 'Which planet is known as the Red Planet?'; fillAnswers($('pq-answers'), ['Venus', 'Mars', 'Jupiter', 'Saturn'], 'button');
        Living.tell('players', { list: Object.fromEntries([...'🦊🐸🦄🐼🤖🐙'].map((e, i) => ['p' + i, { name: 'P' + i, emoji: e, score: i * 100 }])) }); };
      window.ink = () => { const cv = Living.w.cv, d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 3; i < d.length; i += 64) if (d[i] > 200) n++; return n / (d.length / 64); };
      window.shot = () => { const cv = Living.w.cv; return cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data.slice(); };
      window.differ = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 16) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 24) n++; return n * 1600 / a.length; };
    });
    return p;
  };
  const phone = await open(390, 844), wide = await open(1280, 720, true);
  const THEMES = await phone.evaluate(() => THEMES).then(all => process.env.QD_THEMES ? all.filter(t => process.env.QD_THEMES.split(',').includes(t)) : all);
  const come = (p, t) => p.evaluate(async t => {
    stage(); Living.tell('read', { q: 0, n: 5 }); Living.stop(); sceneTheme = ''; loadFonts(themeFonts(t)); applyLook(THEME_COLORS[t], t);
    const w = Living.w, slices = !!w.first, hidden = getComputedStyle(w.cv).opacity === '0', before = w.here;
    // the game goes on without waiting for the picture
    Living.tell('open', { q: 0, n: 5, secs: 20 }); Living.tell('answer', { id: 'p1' }); Living.tell('answer', { id: 'p2' }); Living.tell('reveal', { right: ['p1'] }); const waited = Living.w === w && !!w.first;
    const t0 = performance.now(), ready = async () => { while (w.first && performance.now() - t0 < 12000) await sleep(40); return !w.first; }, clear = () => getComputedStyle(w.cv).opacity === '1', there = await ready(); await sleep(900);
    // (it fades in; a busy machine is late with that)
    const t1 = performance.now(); while (!clear() && performance.now() - t1 < 4000) await sleep(50);
    // The look's own typeface may arrive only now. Then the place is painted once more, and the picture stays up meanwhile
    const shown = clear(), cover = ink(); let kept = true; if (w.first){ kept = clear() && cover > .9; await ready(); await sleep(60); }
    return { slices, hidden, waited, there, frames: w.frame, shown: shown && kept, ink: Math.min(cover, ink()), place: w.here ? w.here.name : '-', right: !w.mod.where || !!w.here && w.here.name === w.mod.where(Living.game) };
  }, t);
  for (const t of THEMES){
    for (const [name, p] of [['phone', phone], ['big screen', wide]]){
      const r = await come(p, t); if (!r.slices) ok(!r.hidden && r.ink > .9, `${t}, ${name}: painted in one go, and there (${Math.round(r.ink * 100)}% covered)`);
      else ok(r.hidden && r.waited && r.there && r.shown && r.right && r.ink > .9, `${t}, ${name}: comes in slices, unseen until it is ready, then in the right place (${r.place}, ${Math.round(r.ink * 100)}% covered${r.hidden ? '' : ', SEEN TOO EARLY'}${r.there ? '' : ', NEVER READY'}${r.shown ? '' : ', STAYS HIDDEN'})`);
    }
    const light = await wide.evaluate(async () => {
      Living.pause(); const w = Living.w; Living.zones(); Living.paint(); const cells = cv => { const a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = 1280; a.height = 720; b.width = 64; b.height = 36; const g = a.getContext('2d'), h = b.getContext('2d'); g.imageSmoothingQuality = h.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, 1280, 720); h.drawImage(a, 0, 0, 64, 36); return h.getImageData(0, 0, 64, 36).data; };
      const all = () => [w.cv, w.front].filter(Boolean).map(cells), a = all(), t0 = performance.now(); Living.lighten(); const took = performance.now() - t0, b = all(); let n = 0; a.forEach((x, i) => { for (let k = 0; k < x.length; k += 4) if (Math.abs(x[k] - b[i][k]) + Math.abs(x[k + 1] - b[i][k + 1]) + Math.abs(x[k + 2] - b[i][k + 2]) + Math.abs(x[k + 3] - b[i][k + 3]) > 90) n++; }); const cover = ink(), lite = w.lite; w.lite = false; Living.size(); Living.paint(); Living.play(); return { n, took, cover, lite };
    });
    ok(light.lite && light.cover > .9 && light.n < 70, `${t}, big screen: a lighter picture is the same one, and there at once (${light.n} of 4608 cells differ, ${Math.round(light.cover * 100)}% covered, ${Math.round(light.took)} ms)`);
    // typing
    const held = await phone.evaluate(async () => {
      const box = $('join-name'), key = () => box.dispatchEvent(new Event('input', { bubbles: true })); key(); await sleep(60); const w = Living.w, a = w.T; for (let i = 0; i < 5; i++){ key(); await sleep(150); } const b = w.T;
      const t0 = performance.now(); while (w.T === b && performance.now() - t0 < 4000) await sleep(50); return { moved: b - a, after: performance.now() - t0, goes: w.T > b }; });
    ok(held.moved === 0 && held.goes && held.after > 350, `${t}, phone: the scenery holds still while somebody types, and goes on afterwards (${(held.after / 1000).toFixed(1)}s after the last key)`);
    // too slow even for the light version
    const rest = await phone.evaluate(async () => {
      Living.sharp = false; const w = Living.w; Living.lighten(); w.slow = 99; w.pace = 400; const t0 = performance.now(); while (!w.calm && performance.now() - t0 < 3000) await sleep(30);
      const calm = w.calm && !w.raf; await sleep(500); const a = shot(); await sleep(500); const own = differ(a, shot()); Living.tell('read', { q: 1, n: 5 }); await sleep(1100); const next = differ(a, shot()), cover = ink();
      return { calm, own, next, cover, tired: Living.tired, place: w.here ? w.here.name : '-' };
    });
    ok(rest.calm && rest.own === 0 && rest.next > .5 && rest.cover > .9, `${t}, phone: too slow even for the light version, so the picture stands still, and changes with the game (${rest.own.toFixed(1)}% by itself, ${rest.next.toFixed(1)}% with the next question)`);
    const again = await phone.evaluate(async t => { const other = THEMES[(THEMES.indexOf(t) + 7) % THEMES.length]; applyLook(THEME_COLORS[other], other); await sleep(300); const still = Living.w.calm && !Living.w.raf && ink() > .9; Living.tired = false; Living.sharp = true; return still; }, t);
    ok(again, `${t}, phone: the next look on that phone stands still from the start`);
  }
  console.log('ERRORS', errs);
  await browser.close();
})();
