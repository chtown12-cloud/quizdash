// The countdown: the bar starts full and runs down with the number, on the big
// screen and on a phone; a phone that was away in another app comes back to
// the time that is really left; with "reduce motion" the bar goes in steps
const { chromium } = require('playwright');
const ok = (c, m) => console.log((c ? 'PASS ' : 'FAIL ') + m);
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.QD_CHROMIUM || undefined, args: ['--mute-audio'] });
  const errs = [], MD = '# Timer | 20s | read 0s\n\n## Which planet is red?\n- Venus\n- Mars *\n\n## Pick the fruit\n- Apple *\n- Brick\n';
  const game = async calm => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: calm ? 'reduce' : 'no-preference' });
    await ctx.route('**/gstatic.com/firebasejs/**', r => r.abort());
    const host = await ctx.newPage(); host.on('pageerror', e => errs.push(e.message));
    await host.goto('http://localhost:8123/index.html'); await host.click('#btn-go-host'); await host.click('#tab-write'); await host.fill('#quiz-input', MD); await host.waitForTimeout(500);
    await host.click('#btn-create'); const sb = await host.$('.savebox'); if (sb) await host.click('.savebox [data-k="skip"]');
    await host.waitForSelector('#s-hlobby.active');
    const phone = await ctx.newPage(); phone.on('pageerror', e => errs.push('phone: ' + e.message)); await phone.setViewportSize({ width: 390, height: 844 });
    await phone.goto('http://localhost:8123/index.html?room=' + await host.textContent('#hlobby-code')); await phone.fill('#join-name', 'Pat'); await phone.click('#btn-join'); await phone.waitForSelector('#s-plobby.active');
    await host.click('#btn-start'); await phone.waitForSelector('#s-pquestion.active button.answer');
    return { ctx, host, phone };
  };
  // the number, and how much of the bar is left in seconds
  const read = (p, id) => p.evaluate(id => { const b = $(id + '-timerbar'); return { n: Number($(id + '-timer').textContent), bar: b.getBoundingClientRect().width / b.parentElement.getBoundingClientRect().width * 20 }; }, id);
  const say = v => `${v.n} s, bar ${v.bar.toFixed(1)} of 20`;
  const both = async (g, near, what) => { for (const [p, id, who] of [[g.phone, 'pq', 'the phone'], [g.host, 'hq', 'the big screen']]){ const v = await read(p, id); ok(Math.abs(v.n - v.bar) <= near && v.n > 3 && v.n <= 20, `${what} on ${who}: ${say(v)}`); } };
  const [a, b] = await Promise.all([game(false), game(true)]);
  await a.phone.waitForTimeout(1500); await both(a, 1.3, 'bar and number agree'); await both(b, 1.3, 'reduced motion: bar and number agree');
  const was = await read(a.phone, 'pq'); await a.phone.waitForTimeout(3000); const now = await read(a.phone, 'pq');
  ok(now.bar < was.bar - 2 && now.n < was.n, `both run down: ${say(was)} → ${say(now)}`);
  // six seconds in another app, where nothing ticks
  const gap = p => p.evaluate(() => { const real = Date.now; Date.now = () => real() + 6000; document.dispatchEvent(new Event('visibilitychange')); });
  for (const [g, what] of [[a, 'back from another app'], [b, 'the same with reduced motion']]){ const x = await read(g.phone, 'pq'); await gap(g.phone); const y = await read(g.phone, 'pq'); ok(x.n - y.n >= 5 && x.n - y.n <= 8 && Math.abs(y.n - y.bar) <= 1.3, `${what}: ${say(x)} → ${say(y)}`); }
  // the next question starts from the top again
  await a.host.evaluate(() => $('btn-hq-skip').click()); await a.phone.waitForSelector('#s-presult.active'); await a.host.waitForSelector('#btn-hq-next', { state: 'visible' }); await a.host.evaluate(() => $('btn-hq-next').click()); await a.host.waitForSelector('#s-hboard.active'); await a.host.waitForSelector('#btn-hb-next', { state: 'visible' }); await a.host.evaluate(() => $('btn-hb-next').click());
  await a.phone.waitForSelector('#s-pquestion.active button.answer'); await a.phone.waitForTimeout(400); const fresh = await read(a.phone, 'pq'); ok(fresh.n >= 18 && fresh.bar > 18, `next question starts full: ${say(fresh)}`);
  console.log(errs.length ? 'FAIL errors: ' + errs.join(' | ') : 'PASS no errors');
  await browser.close();
})();
