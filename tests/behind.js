// Themes painted on a canvas (see Living in index.html): what the scene
// paints behind the words must leave them readable. The contrast test only
// sees CSS colours, so here the canvas itself is read back under every line
// of text that lies loose on the scenery (not in a box of its own), in
// every place and at every hour the scene can show, as time runs out and at
// the height of a reveal. Pills and buttons you can see through count, with
// what they add. Each text's colour is compared with the tenth of
// the picture behind it that is closest to it in brightness. The question
// needs 4.5:1, like all small print; other large headings need 3:1.
const { chromium } = require('playwright');
const looks = require('./lib/looks.js');
const words = require('./lib/words.js');
const ok = (c, m) => console.log((c ? 'PASS ' : 'FAIL ') + m);
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.QD_CHROMIUM || undefined, args: ['--mute-audio'] });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.route('**/gstatic.com/firebasejs/**', r => r.abort());
  const host = await ctx.newPage();
  const errs = []; host.on('pageerror', e => errs.push(e.message));
  await host.goto('http://localhost:8123/index.html'); await looks(host, true); await host.evaluate(words);
  const THEMES = await host.evaluate(() => THEMES.filter(t => LIVE[t])).then(all => process.env.QD_THEMES ? all.filter(t => process.env.QD_THEMES.split(',').includes(t)) : all);
  // In the page: the least readable line of text, over the moments that can
  // happen on this screen: 'still' ones before a game, 'write' (every place
  // and hour), 'ask' (the same, and time running out), 'flash' (every reveal), 'end' (the win)
  const measure = (pg, kind) => pg.evaluate(kind => {
    const w = Living.w, lum = (r, g, b) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
    for (const a of document.getAnimations()) if (a.effect && a.effect.getComputedTiming().endTime !== Infinity) a.finish();
    const list = wordsOnScreen().filter(x => x.thru > .04);
    Living.pause(); Living.zones();
    let worst = null;
    const look = (when, flash) => {
      Living.paint();
      for (const x of list){
        const d = w.ctx.getImageData(Math.round(x.l * w.dpr), Math.round(x.t * w.dpr), Math.max(1, Math.round((x.r - x.l) * w.dpr)), Math.max(1, Math.round((x.b - x.t) * w.dpr))).data, ls = [], a = x.op * x.color[3];
        let R = 0, G = 0, B = 0, k = 0;
        for (let i = 0; i < d.length; i += 12){ const r = d[i] * x.thru + x.add[0], g = d[i + 1] * x.thru + x.add[1], b = d[i + 2] * x.thru + x.add[2]; ls.push(lum(r, g, b)); R += r; G += g; B += b; k++; }
        ls.sort((p, q) => p - q);
        // faded text is seen through to what lies behind
        const c = x.color, text = lum(c[0] * a + R / k * (1 - a), c[1] * a + G / k * (1 - a), c[2] * a + B / k * (1 - a)), mid = ls[ls.length >> 1];
        const near = text > mid ? ls[Math.floor(ls.length * .9)] : ls[Math.floor(ls.length * .1)], r = (Math.max(text, near) + .05) / (Math.min(text, near) + .05);
        // small print may dip for the second a flash lasts; the question may not
        const need = /^[hp]q-text$/.test(x.id) || x.id === 'b-q' ? 4.5 : flash || x.size >= 24 || (x.size >= 18.66 && x.bold) ? 3 : 4.5;
        if (!worst || r / need < worst.r / worst.need) worst = { r: Math.round(r * 100) / 100, need, s: x.s, when };
      }
    };
    const run = s => { for (let i = 0; i < s * 30; i++) Living.step(1 / 30); };
    const all = Living.views(), views = kind === 'still' ? all.slice(0, 1) : kind === 'end' ? all.slice(-1) : all;
    for (const [name, set] of views){
      Living.force = null; set(); const at = { ...Living.force }, f = o => { Living.force = { ...at, ...o }; };
      if (kind === 'end') f({ party: 1 });
      for (let k = 0; k < (views.length > 1 ? 2 : 5); k++){ run(1.9); look(name); }
      if (kind === 'ask'){ f({ tense: 1 }); run(1.2); look(name + ', time running out'); f({ tense: 0 }); run(.3); }
      if (kind === 'flash' || kind === 'end'){ w.mod.flare(w); for (let k = 0; k < 4; k++){ run(.17); look(name + ', reveal', true); } }
    }
    Living.force = null; Living.play();
    return { texts: list.length, worst, cut: document.querySelectorAll('.screen.active .cut').length };
  }, kind);
  const check = async (pg, screen, kind) => {
    await pg.bringToFront();
    for (const t of THEMES){
      await pg.evaluate(t => applyLook(THEME_COLORS[t], t), t); await pg.waitForTimeout(220);
      const { texts, worst: x, cut } = await measure(pg, kind);
      if (!texts && cut){ ok(true, `${screen} ${t}: every word is cut out of paper (tests/contrast.js reads those)`); continue; }
      ok(x && x.r >= x.need, `${screen} ${t}: ${texts} lines of text read over the painted scene (lowest "${x && x.s}" ${x && x.r}:1 at ${x && x.when}, needs ${x && x.need})`);
    }
  };
  await check(host, 'front page', 'still');
  await host.click('#btn-go-host'); await host.click('#tab-write');
  await host.fill('#quiz-input', `# Behind | 240s | read 0s\n\n## Here's a picture of New England in the USA. Where is Salem, Massachusetts?\n- Here\n- There *\n- Nowhere\n- Everywhere\n`);
  await host.waitForTimeout(400);
  // the builder: the cover, and a question with an answer still to be written
  await host.click('#tab-build'); await host.evaluate(() => { $('save-nudge').hidden = true; Builder.go(-1); }); await host.waitForTimeout(600);
  await check(host, 'builder, cover', 'still');
  await host.evaluate(() => { Builder.go(0); Builder.qs[0].options[3] = ''; Builder.stage(); }); await host.waitForTimeout(600);
  await check(host, 'builder, question', 'write');
  await host.evaluate(() => { Builder.qs[0].options[3] = 'Everywhere'; Builder.changed(); }); await host.waitForTimeout(500);
  await host.click('#btn-create'); const sb = await host.$('.savebox'); if (sb) await host.click('.savebox [data-k="skip"]');
  await host.waitForSelector('#s-hlobby.active');
  const phone = await ctx.newPage(); await phone.setViewportSize({ width: 390, height: 844 });
  await phone.goto('http://localhost:8123/index.html?room=' + await host.textContent('#hlobby-code')); await looks(phone); await phone.evaluate(words);
  await phone.fill('#join-name', 'Pat'); await phone.click('#btn-join'); await phone.waitForSelector('#s-plobby.active'); await phone.waitForTimeout(500);
  await check(phone, 'phone lobby', 'still');
  await host.bringToFront(); await host.click('[data-bots="10"]'); await host.waitForTimeout(700); await host.evaluate(() => scrollTo(0, 0));
  await host.setViewportSize({ width: 1920, height: 1080 }); await host.waitForTimeout(500);
  await check(host, 'lobby', 'still');
  await host.setViewportSize({ width: 1280, height: 720 }); await host.evaluate(() => scrollTo(0, 1e5)); await host.waitForTimeout(400);
  await check(host, 'lobby, scrolled to the join address', 'still');
  await host.evaluate(() => scrollTo(0, 0)); await host.click('#btn-start');
  await phone.waitForSelector('#pq-answers .answer'); await host.waitForTimeout(900);
  await check(host, 'question', 'ask'); await check(phone, 'phone question', 'ask');
  await host.bringToFront(); await host.click('#btn-hq-skip'); await host.waitForSelector('#btn-hq-next', { state: 'visible', timeout: 20000 }); await host.waitForTimeout(600);
  await check(host, 'reveal', 'flash');
  await phone.waitForSelector('#s-presult.active'); await phone.waitForTimeout(500);
  await check(phone, 'phone result', 'flash');
  await host.bringToFront(); await host.click('#btn-hq-next'); await host.waitForSelector('#pcol-1.shown', { timeout: 40000 }); await host.waitForTimeout(1500);
  await check(host, 'podium', 'end');
  console.log('ERRORS', errs);
  await browser.close();
})();
