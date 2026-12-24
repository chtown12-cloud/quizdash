// The reveal on the big screen, in every theme, in a small window: the whole
// screen fits, the vote chart is there with a column for each answer, and
// every answer is painted. A vote count never touches the words of its
// answer, however long they are, and nothing lies on top of anything else.
// (Once the fit was worked out while the question was still shrinking, so
// the chart was dropped, or the page grew longer than the window.)
// And for as long as the answer is shown, the scenery knows who was right.
const { chromium } = require('playwright');
const looks = require('./lib/looks.js');
const ink = require('./lib/ink.js');
const ok = (c, m) => console.log((c ? 'PASS ' : 'FAIL ') + m);
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.QD_CHROMIUM || undefined, args: ['--mute-audio'] });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.route('**/gstatic.com/firebasejs/**', r => r.abort());
  const host = await ctx.newPage();
  const errs = []; host.on('pageerror', e => errs.push(e.message));
  await host.goto('http://localhost:8123/index.html'); await looks(host, true); await host.evaluate(ink);
  const THEMES = (await host.evaluate(() => THEMES)).filter(t => !process.env.QD_THEMES || process.env.QD_THEMES.split(',').includes(t));
  await host.click('#btn-go-host'); await host.click('#tab-write');
  await host.fill('#quiz-input', `# Reveal | 60s | read 0s\n\n## Which planet is known as the Red Planet?\n- Venus\n- Mars *\n- Jupiter\n- Saturn\n\n## Which of these is true?\n- A long answer that runs on to a second line because somebody wrote a whole sentence here\n- Mars has two small moons, and they are called Phobos and Deimos *\n- The biggest planet in the solar system, by quite some way\n- Saturn\n`);
  await host.waitForTimeout(400);
  await host.click('#btn-create'); const sb = await host.$('.savebox'); if (sb) await host.click('.savebox [data-k="skip"]');
  await host.waitForSelector('#s-hlobby.active');
  await host.click('[data-bots="10"]'); await host.waitForTimeout(800);
  await host.click('#btn-start');
  const look = () => host.evaluate(() => {
    const scr = document.getElementById('s-hquestion'), chart = document.getElementById('hq-chart'), box = el => el.getBoundingClientRect(), hit = (a, b, by = 1) => a.left < b.right - by && b.left < a.right - by && a.top < b.bottom - by && b.top < a.bottom - by;
    const answers = [...document.querySelectorAll('#hq-answers .answer')], bad = [];
    const blank = answers.filter(a => { const c = skinOf(a); if (!c) return true; const d = c.getContext('2d').getImageData(c.width >> 1, 0, 1, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 100) n++; return n < c.height * .3; }).length;
    // counts and words, first as they are and then with answers of every length,
    // so that their last lines end anywhere they can
    const clear = () => { for (const a of answers){
      const dist = a.querySelector('.dist'), words = [...a.children].find(e => !e.className), range = document.createRange(); range.selectNodeContents(words);
      const lines = [...range.getClientRects()].filter(r => r.width > 4), db = box(dist), h = db.height * .16;
      if (lines.some(r => hit({ left: r.left, right: r.right, top: r.top + r.height * .2, bottom: r.bottom - r.height * .16 }, { left: db.left, right: db.right, top: db.top + h, bottom: db.bottom - h }))) bad.push(`"${dist.textContent}" on "${words.textContent.slice(-16)}"`);
    } };
    clear();
    const texts = answers.map(a => [...a.children].find(e => !e.className).firstChild), was = texts.map(n => n.nodeValue), LONG = 'It is the one with two small moons that go round it so fast that one of them rises in the west and sets in the east twice a day or so they say'.split(' ');
    const parts = ['#hq-reveal', '#hq-answers', '#hq-chart', '#btn-hq-next'].map(q => document.querySelector(q)).filter(e => e.offsetHeight), over = [];
    parts.forEach((a, i) => parts.slice(i + 1).forEach(b => { if (hit(box(a), box(b), 2)) over.push(`${a.id} and ${b.id}`); }));
    const out = { tall: scr.offsetHeight - innerHeight, chart: chart.offsetHeight > 0, cols: [...chart.querySelectorAll('.vccol')].filter(c => { const f = c.querySelector('.sk-foot'); return f && f.width > 1; }).length, blank, bad, over, zoom: Number(scr.querySelector('.center.stack').style.zoom) || 1 };
    for (let n = 3; n < LONG.length; n++){ texts.forEach((t, i) => { t.nodeValue = LONG.slice(i, i + n).join(' '); }); clear(); }
    texts.forEach((t, i) => { t.nodeValue = was[i]; });
    return out;
  });
  for (const [q, what] of ['short answers', 'long answers'].entries()){
    await host.waitForFunction(q => document.getElementById('hq-progress').textContent.replace(/\s/g, '').startsWith('Q' + (q + 1)) && document.querySelector('#hq-answers .answer'), q, { timeout: 30000 });
    await host.waitForTimeout(6000);        // let some of the players answer
    if (await host.isVisible('#btn-hq-skip')) await host.click('#btn-hq-skip').catch(() => {});
    await host.waitForSelector('#btn-hq-next', { state: 'visible', timeout: 70000 }); const shown = Date.now();
    // straight after the reveal, and once everything has settled
    await host.waitForTimeout(1700); const first = await look();
    ok(first.tall <= 1 && (first.chart || q), `${what}: the reveal fits the window as soon as it is shown${first.chart ? ', with its chart' : q ? '' : ', but WITHOUT its chart'} (${first.tall > 1 ? `${first.tall} px TOO TALL` : `scaled to ${first.zoom}`})`);
    // the widest count there can be: every theme's type has to find room for it
    await host.evaluate(() => { for (const d of document.querySelectorAll('#hq-answers .dist')) d.textContent = '10 votes · 100%'; });
    for (const t of THEMES){
      await host.evaluate(t => applyLook(THEME_COLORS[t], t), t); await host.waitForTimeout(650);
      const r = await look();
      ok(r.tall <= 1 && (q || (r.chart && r.cols === 4)) && !r.blank && !r.bad.length && !r.over.length, `${what}, ${t}: fits at ${r.zoom}${r.tall > 1 ? ` but ${r.tall} px TOO TALL` : ''}, ${r.chart ? `chart of ${r.cols}` : q ? 'no room for a chart' : 'NO CHART'}${r.blank ? `, ${r.blank} answers NOT PAINTED` : ''}${r.bad.length ? ', count ON WORDS ' + r.bad.length + ' times: ' + r.bad.slice(0, 2).join('; ') : ', counts clear of the words'}${r.over.length ? ', OVERLAP: ' + r.over.join('; ') : ''}`);
    }
    await host.waitForTimeout(Math.max(0, 5000 - (Date.now() - shown)));
    const know = await host.evaluate(() => { const all = [...Living.game.cast.values()]; return { right: Object.values(Host.players).filter(p => p.answered && p.last > 0).length, up: all.filter(a => a.mood > 0).length, down: all.filter(a => a.mood < 0).length, n: all.length, votes: Living.game.votes }; });
    ok(know.n === 10 && know.up === know.right && know.down === know.n - know.right && know.votes === -1, `${what}: after five seconds the scenery still knows who was right (${know.up} of ${know.n}; the game says ${know.right})`);
    await host.click('#btn-hq-next'); await host.waitForTimeout(600); const b = await host.$('#s-hboard.active #btn-hb-next'); if (b) await b.click().catch(() => {});
  }
  console.log('ERRORS', errs);
  await browser.close();
})();
