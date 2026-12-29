// For people who have asked their computer for less motion, the painted
// themes stand still: one picture, painted again only when something on the
// page has changed. So in every painted theme, on the front page and with a
// question open: nothing moves by itself, and nothing is painted again just
// because the clock is ticking; what lies on the answers lies where
// they are now, not where they were while the page was still coming in; painted
// twice, it is the same picture (after the reveal too); a new answer shows; and
// none of it raises an error.
const { chromium } = require('playwright');
const looks = require('./lib/looks.js');
const ok = (c, m) => console.log((c ? 'PASS ' : 'FAIL ') + m);
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.QD_CHROMIUM || undefined, args: ['--mute-audio'] });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
  await ctx.route('**/gstatic.com/firebasejs/**', r => r.abort());
  const host = await ctx.newPage(), errs = []; host.on('pageerror', e => errs.push(e.stack.split('\n').slice(0, 3).join(' ')));
  await host.goto('http://localhost:8123/index.html'); await looks(host, true);
  const THEMES = await host.evaluate(() => THEMES.filter(t => LIVE[t])).then(all => process.env.QD_THEMES ? all.filter(t => process.env.QD_THEMES.split(',').includes(t)) : all);
  // the share of points that differ between two moments, on the scene and in front of it
  await host.evaluate(() => {
    const read = cv => cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, both = () => [read(Living.w.cv), read(Living.w.front)];
    window.keep = () => { window.kept = both(); };
    window.changed = () => both().map((d, k) => { const o = kept[k]; if (o.length !== d.length) return 1; let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - o[i]) + Math.abs(d[i + 1] - o[i + 1]) + Math.abs(d[i + 2] - o[i + 2]) + Math.abs(d[i + 3] - o[i + 3]) > 24) n++; return n * 400 / d.length; });
  });
  const pct = a => a.map(v => v.toFixed(2) + '%').join(' and ');
  // (what eases from one state to the next would otherwise be caught halfway, and move on with every repaint)
  // (and Terminal's wall has a real clock on it: for these two pictures its hands are held)
  const twice = async (theme, where) => { const two = await host.evaluate(() => { const own = Date, now = own.now(); window.Date = class extends own { constructor(...a){ super(...(a.length ? a : [now])); } }; Living.still(); keep(); Living.still(); window.Date = own; return changed(); }); ok(two.every(v => v === 0), `${theme}, ${where}: painted twice, it is the same picture (${pct(two)} changed)`); };
  const look = async (theme, where) => {
    const before = errs.length; await host.evaluate(t => { loadFonts(themeFonts(t)); applyLook(THEME_COLORS[t], t); }, theme); await host.waitForTimeout(1300);
    // (lettering is painted again once its typeface has arrived, and the picture within half a second of the
    // question's words changing place, so first let every typeface arrive)
    await host.evaluate(async () => { for (let n = 0; n < 7;){ await new Promise(r => setTimeout(r, 100)); n = document.fonts.status === 'loaded' ? n + 1 : 0; } });
    await host.evaluate(() => { keep(); const L = Living, own = L.paint; window.again = 0; L.paint = function(...a){ again++; return own.apply(this, a); }; window.enough = () => { L.paint = own; return again; }; }); await host.waitForTimeout(1100); const own = await host.evaluate(() => changed()), again = await host.evaluate(() => enough());
    ok(own.every(v => v === 0) && !again, `${theme}, ${where}: nothing moves by itself (${pct(own)} changed${again ? `, but PAINTED ${again} times` : ''})`);
    const late = await host.evaluate(() => { keep(); Living.still(); return changed(); });
    ok(late.every(v => v < .1), `${theme}, ${where}: the picture is up to date (${pct(late)} behind)`);
    await twice(theme, where);
    if (where !== 'question') return;
    const n = await host.evaluate(async () => { keep(); const a = [...Living.game.cast.values()].find(p => p.on); if (!a) return -1; a.inn = !a.inn; await new Promise(r => setTimeout(r, 700)); return changed()[0]; });
    ok(n > 0, `${theme}, ${where}: a player who answers is seen to have done so (${n.toFixed(2)}%)`);
    if (errs.length > before) console.log('  in ' + theme + ': ' + errs[errs.length - 1]);
  };
  for (const t of THEMES) await look(t, 'front page');
  await host.click('#btn-go-host'); await host.click('#tab-write');
  await host.fill('#quiz-input', '# Standing still | 240s | read 0s\n\n## Which planet is known as the Red Planet?\n- Venus\n- Mars *\n- Jupiter\n- Saturn\n'); await host.waitForTimeout(400);
  await host.click('#btn-create'); const sb = await host.$('.savebox'); if (sb) await host.click('.savebox [data-k="skip"]');
  await host.waitForSelector('#s-hlobby.active'); await host.click('[data-bots="10"]'); await host.waitForTimeout(900);
  await host.click('#btn-start'); await host.waitForSelector('#hq-answers .answer'); await host.evaluate(() => Host.stopBotAnswers());      // from here on, nobody answers unless the test says so
  for (const t of THEMES) await look(t, 'question');
  await host.click('#btn-hq-skip'); await host.waitForSelector('#hq-answers .answer.win'); await host.waitForTimeout(3000);
  for (const t of THEMES){ await host.evaluate(t => applyLook(THEME_COLORS[t], t), t); await host.waitForTimeout(500); await twice(t, 'reveal'); }
  console.log('ERRORS', errs);
  await browser.close();
})();
