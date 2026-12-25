// Scenery in front of the screen (see Living.paintFront in index.html): it
// may lie on boxes and tiles, but never on words, at any moment, with
// everything it has out at once: time almost up, late in the quiz, snow or
// barnacles fully grown on the answers. And the players who stand along the
// bottom keep clear of words and buttons too.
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
  // In the page: lines of text with scenery over them, and players standing on words or buttons
  const measure = pg => pg.evaluate(async () => {
    const w = Living.w, over = new Set(), stood = new Set(); let drawn = 0, most = 0;
    for (const a of document.getAnimations()) if (a.effect && a.effect.getComputedTiming().endTime !== Infinity) a.finish();
    await new Promise(r => setTimeout(r, 60));
    const list = wordsOnScreen(), btns = [...document.querySelectorAll('.screen.active .btn')].filter(b => b.offsetParent).map(b => b.getBoundingClientRect()).map(r => ({ s: 'a button', l: r.left, r: r.right, t: r.top, b: r.bottom }));
    Living.pause(); Living.zones(); Living.game.dirty = true;
    const look = () => {
      Living.zones(); Living.paint();
      const A = w.fx.getImageData(0, 0, w.front.width, w.front.height), W = A.width, d = A.data; for (let i = 3; i < d.length; i += 4 * 97) if (d[i] > 30) drawn++;
      for (const x of list){
        let n = 0, bad = 0; const air = (x.b - x.t) * .14;      // a line's box has empty space above and below its letters
        for (let y = Math.ceil((x.t + air) * w.dpr); y < (x.b - air) * w.dpr; y += 2) for (let X = Math.ceil((x.l + 1) * w.dpr); X < (x.r - 1) * w.dpr; X += 2){ n++; if (d[(y * W + X) * 4 + 3] > 46) bad++; }
        most = Math.max(most, bad / n); if (bad / n > .02) over.add(x.s + ' ' + Math.round(bad / n * 100) + '%');
      }
      for (const a of w.cast) if (a.show > .7){
        const v = Living.seen({ l: a.x - a.s * .42, r: a.x + a.s * .42, t: a.y - a.s * 1.75, b: a.y - 2 }, 1);
        for (const z of [...list, ...btns]) if (v.l < z.r && v.r > z.l && v.t < z.b && v.b > z.t) stood.add(a.emoji + ' on "' + z.s + '"');
      }
    };
    for (const [, set] of Living.views()){
      Living.force = null; set(); const at = { ...Living.force };
      for (const tense of [0, 1]){ Living.force = { ...at, tense }; for (let i = 0; i < 60; i++) Living.step(1 / 24); for (const m of w.tiles) if (m.mem) m.mem.born = performance.now() - 60000; look(); }
    }
    Living.force = null; Living.play();
    return { texts: list.length, over: [...over], stood: [...stood], drawn, most: Math.round(most * 1000) / 10, cast: w.cast.length };
  });
  const check = async (pg, screen, crowd) => {
    await pg.bringToFront();
    for (const t of THEMES){
      await pg.evaluate(t => applyLook(THEME_COLORS[t], t), t); await pg.waitForTimeout(260);
      const r = await measure(pg);
      ok(r.texts && !r.over.length, `${screen} ${t}: nothing lies over ${r.texts} lines of text (most ${r.most}%)${r.over.length ? ' — ' + r.over.slice(0, 5).join('; ') : ''}`);
      if (crowd) ok(!r.stood.length, `${screen} ${t}: ${r.cast} players stand clear of words and buttons${r.stood.length ? ' — ' + r.stood.slice(0, 5).join('; ') : ''}`);
    }
  };
  await host.waitForTimeout(500); await check(host, 'front page');
  await host.click('#btn-go-host'); await host.click('#tab-write');
  await host.fill('#quiz-input', `# In front | 240s | read 0s\n\n## Which planet is known as the Red Planet?\n- Venus\n- Mars *\n- Jupiter\n- Saturn\n\n## Which of these is a fruit, botanically speaking?\n- Carrot\n- Cucumber *\n`);
  await host.waitForTimeout(400);
  await host.click('#btn-create'); const sb = await host.$('.savebox'); if (sb) await host.click('.savebox [data-k="skip"]');
  await host.waitForSelector('#s-hlobby.active');
  const phone = await ctx.newPage(); await phone.setViewportSize({ width: 390, height: 844 });
  await phone.goto('http://localhost:8123/index.html?room=' + await host.textContent('#hlobby-code')); await looks(phone); await phone.evaluate(words);
  await phone.fill('#join-name', 'Pat'); await phone.click('#btn-join'); await phone.waitForSelector('#s-plobby.active'); await phone.waitForTimeout(500);
  await check(phone, 'phone lobby', true);
  await host.bringToFront(); await host.click('[data-bots="10"]'); await host.waitForTimeout(900); await host.evaluate(() => scrollTo(0, 0)); await host.waitForTimeout(300);
  await check(host, 'lobby', true);
  await host.click('#btn-start'); await phone.waitForSelector('#pq-answers .answer'); await host.waitForTimeout(900);
  await check(host, 'question', true); await check(phone, 'phone question');
  await host.bringToFront(); await host.click('#btn-hq-skip'); await host.waitForSelector('#btn-hq-next', { state: 'visible', timeout: 20000 }); await host.waitForTimeout(700);
  await check(host, 'reveal', true);
  await phone.waitForSelector('#s-presult.active'); await phone.waitForTimeout(500); await check(phone, 'phone result', true);
  await host.bringToFront(); await host.click('#btn-hq-next'); await host.waitForSelector('#s-hboard.active'); await host.waitForTimeout(2500);
  await check(host, 'leaderboard', true);
  console.log('ERRORS', errs);
  await browser.close();
})();
