// The screenshot button: what it saves looks like the screen. A picture made
// from a page can't fetch fonts or copy canvases by itself, so the painted
// answers and podium steps, the characters and the theme's lettering all have
// to be carried along. The names on the podium are compared letter for letter.
const { chromium } = require('playwright');
const looks = require('./lib/looks.js');
const fs = require('fs');
const ok = (c, m) => console.log((c ? 'PASS ' : 'FAIL ') + m);
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.QD_CHROMIUM || undefined, args: ['--mute-audio'] });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, acceptDownloads: true });
  await ctx.route('**/gstatic.com/firebasejs/**', r => r.abort());
  const host = await ctx.newPage(), errs = []; host.on('pageerror', e => errs.push(e.message));
  await host.goto('http://localhost:8123/index.html'); await looks(host, true);
  await host.click('#btn-go-host'); await host.click('#tab-write');
  await host.fill('#quiz-input', `# Snap | 60s | read 0s\n\n## Which planet is known as the Red Planet?\n- Venus\n- Mars *\n- Jupiter\n- Saturn\n`); await host.waitForTimeout(400);
  await host.click('#btn-create'); const sb = await host.$('.savebox'); if (sb) await host.click('.savebox [data-k="skip"]');
  await host.waitForSelector('#s-hlobby.active'); await host.click('[data-bots="10"]'); await host.waitForTimeout(800); await host.click('#btn-start'); await host.waitForTimeout(6000);
  if (await host.isVisible('#btn-hq-skip')) await host.click('#btn-hq-skip').catch(() => {});
  await host.waitForSelector('#btn-hq-next', { state: 'visible', timeout: 70000 }); await host.waitForTimeout(1500);
  // how alike two pictures are inside some boxes: 1 is the same, 0 is unrelated
  const alike = async (theme, sel) => {
    await host.evaluate(t => { applyLook(THEME_COLORS[t], t); loadFonts(themeFonts(t)); }, theme); await host.waitForTimeout(400); await host.evaluate(() => document.fonts.ready); await host.waitForTimeout(1400);
    const real = (await host.screenshot()).toString('base64');
    const [d] = await Promise.all([host.waitForEvent('download', { timeout: 20000 }), host.click('#btn-snap')]);
    const file = await d.path(), snap = fs.readFileSync(file).toString('base64');
    return host.evaluate(async ([a, b, sel]) => {
      const read = async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = innerWidth; c.height = innerHeight; const g = c.getContext('2d'); g.drawImage(i, 0, 0, innerWidth, i.height * innerWidth / i.width); return g; };
      const A = await read(a), B = await read(b), font = getComputedStyle(document.documentElement).getPropertyValue('--font-display').split(',')[0].replace(/"/g, '');
      const each = [...document.querySelectorAll(sel)].filter(e => e.offsetHeight).map(e => {
        const range = document.createRange(); range.selectNodeContents(e); const r = range.getBoundingClientRect(), grab = g => { const d = g.getImageData(Math.round(r.left), Math.round(r.top), Math.max(1, Math.round(r.width)), Math.max(1, Math.round(r.height))).data, v = []; for (let i = 0; i < d.length; i += 4) v.push(d[i] * .3 + d[i + 1] * .6 + d[i + 2] * .1); const m = v.reduce((x, y) => x + y, 0) / v.length; return v.map(x => x - m); };
        const x = grab(A), y = grab(B); let xy = 0, xx = 0, yy = 0; for (let i = 0; i < x.length; i++){ xy += x[i] * y[i]; xx += x[i] * x[i]; yy += y[i] * y[i]; } return xy / Math.sqrt(xx * yy || 1);
      });
      return { low: Math.min(...each), n: each.length, font, loaded: [...document.fonts].some(f => f.status === 'loaded' && f.family.replace(/"/g, '') === font) };
    }, [real, snap, sel]);
  };
  // the app gives its lettering three seconds and then saves the picture in a
  // stand-in font, so on a slow connection a difference has to show twice
  const twice = async (theme, sel) => { const r = await alike(theme, sel); return r.low > .85 || !r.loaded ? r : alike(theme, sel); };
  for (const t of ['classic', 'winter']){
    const r = await twice(t, '#hq-reveal .ansbig-t, #hq-answers .answer>span:not([class])');
    ok(r.n === 5 && r.low > .85, `${t}, reveal: the banner and four answers (${r.n} texts) are saved as they look (${r.low.toFixed(2)} alike, in ${r.font}${r.loaded ? '' : ', which is not loaded here'})`);
  }
  await host.click('#btn-hq-next'); await host.waitForFunction(() => document.querySelectorAll('#s-hpodium .pcol.shown').length >= 3, null, { timeout: 40000 }); await host.waitForTimeout(1500);
  for (const t of ['classic', 'arcade', 'doodle', 'space']){
    const r = await twice(t, '#s-hpodium .pbar .pname');
    ok(r.n === 3 && r.low > .85, `${t}, podium: the three names are saved as they look (${r.low.toFixed(2)} alike, in ${r.font}${r.loaded ? '' : ', which is not loaded here'})`);
  }
  console.log('ERRORS', errs);
  await browser.close();
})();
