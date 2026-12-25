// Voting on a picture: a tap question with no right answer. Checks how it's
// written and built, then plays two with five phones: favourite colour of a
// rainbow (taps count by the colour under them, wherever they are) and
// favourite spot (taps close together count as one pick). Nobody scores, the
// leaderboard is skipped, and each phone hears who else picked the same.
// Beside the picture the banner has little room: in every theme its two lines
// must still stay on its face, clear of the frame painted round it.
const { chromium } = require('playwright');
const looks = require('./lib/looks.js');
const ink = require('./lib/ink.js');
const cuts = require('./lib/cuts.js');
const ok = (c, m) => console.log((c ? 'PASS ' : 'FAIL ') + m);
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.QD_CHROMIUM || undefined, args: ['--mute-audio'] });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, acceptDownloads: true });
  await ctx.route('**/gstatic.com/firebasejs/**', r => r.abort());
  const host = await ctx.newPage();
  const errs = []; host.on('pageerror', e => errs.push(e.message));
  await host.goto('http://localhost:8123/index.html'); await looks(host, true);
  const R = await host.evaluate(() => SAMPLE_RAINBOW);

  await host.evaluate(ink);
  const THEMES = (await host.evaluate(() => THEMES)).filter(t => !process.env.QD_THEMES || process.env.QD_THEMES.split(',').includes(t));
  const banner = async what => {
    const bad = []; let y = 99, x = 99, read = 99;
    for (const t of THEMES){
      await host.evaluate(t => applyLook(THEME_COLORS[t], t), t); await host.waitForTimeout(500);
      const r = await host.evaluate(() => {
        const el = document.getElementById('hq-reveal'), b = el.getBoundingClientRect(), k = el.currentCSSZoom || 1, lines = [...el.querySelectorAll('.ansbig-t,.ansbig-sub')].map(e => e.getBoundingClientRect());
        return { tall: document.querySelector('.screen.active').offsetHeight - innerHeight, y: Math.min(...lines.map(l => Math.min(l.top - b.top, b.bottom - l.bottom))) / k, x: Math.min(...lines.map(l => Math.min(l.left - b.left, b.right - l.right))) / k, ink: inkOn('#hq-reveal') };
      });
      r.ink.push(...await cuts(host, '#hq-reveal'));
      y = Math.min(y, r.y); x = Math.min(x, r.x); read = Math.min(read, ...r.ink.map(l => l.r));
      if (r.tall > 1) bad.push(`${t}: page ${r.tall} px too tall`);
      if (r.y < 12 || r.x < 30) bad.push(`${t}: words ${Math.round(r.y)} px from the edge`);
      if (r.ink.length < 2) bad.push(`${t}: not painted`);
      for (const l of r.ink) if (l.r < (l.need || 4.5)) bad.push(`${t}: "${l.text}" ${l.r}:1`);
    }
    await host.evaluate(() => applyLook(THEME_COLORS.classic, 'classic'));
    ok(!bad.length, `${what}: the banner's two lines stay on its face in ${THEMES.length} themes (at least ${Math.round(x)} px from its sides, ${Math.round(y)} px from top and bottom, ${read.toFixed(1)}:1)${bad.length ? ' ' + bad.join('; ') : ''}`);
  };

  // ── how it's written ──
  const read = t => host.evaluate(t => { const p = parseQuiz(t); return { errors: p.errors, qs: p.questions.map(q => ({ type: q.type, vote: !!q.vote, by: voteBy(q), unscored: unscored(q), dur: q.duration, back: null })), back: quizToText(p) }; }, t);
  let p = await read(`# T\n\n## Which colour do you like best? 30s | vote\n![](${R})\n\n## Where should the sofa go? | vote\n![](${R})\n\n## Which colour is it? | vote by spot\n![](${R})\n\n## Red or blue? | vote\n- Red\n- Blue`);
  ok(!p.errors.length && p.qs.map(q => q.type + (q.vote ? '+vote' : '')).join(' ') === 'spot+vote spot+vote spot+vote poll', 'a picture and "| vote" is a picture vote; with answers under it, a poll (' + p.qs.map(q => q.type).join(', ') + ')');
  ok(p.qs.slice(0, 3).map(q => q.by).join() === 'colour,spot,spot' && p.qs[0].dur === 30, 'a question about colour counts by colour, others by spot, and "vote by spot" overrides it');
  const again = await read(p.back);
  ok(!again.errors.length && JSON.stringify(again.qs) === JSON.stringify(p.qs), 'written back out and read again, it is the same quiz');
  p = await read(`# T\n\n## No picture | vote\n\n## A target? | vote\n![](${R})\n= 40%, 40%\n\n## Double? | vote | x2\n![](${R})\n\n## Unfinished | spot\n![](${R})`);
  ok(p.errors.length === 4 && /needs a picture/.test(p.errors[0]) && /no right answer/.test(p.errors[1]) && /score no points/.test(p.errors[2]) && /set the spot/.test(p.errors[3]), 'clear messages for a missing picture, a stray answer, double points, and a spot never set');

  // ── how it's built ──
  await host.click('#btn-go-host'); await host.click('#tab-write');
  await host.fill('#quiz-input', `# T\n\n## Where is it? | x2\n![](${R})\n= 40%, 40%\n`); await host.waitForTimeout(500);
  await host.click('#tab-build'); await host.click('#qlist .qcard[data-q="0"]');
  const kind = async k => { await host.click('#b-q [data-kinds]'); await host.click(`#b-kinds [data-kind="${k}"]`); };
  const stage = () => host.evaluate(() => { const b = document.getElementById('b-q'); return { kind: b.querySelector('.bkind').textContent, by: [...b.querySelectorAll('[data-by][aria-pressed=true]')].map(x => x.dataset.by).join(), x2: !!b.querySelector('[data-x2]'), ring: !!b.querySelector('.tapwrap .tapring, .tapwrap .tapmark, .tapwrap .taptarget'), close: !!b.querySelector('[data-ring]') }; });
  let c = await stage();
  ok(c.kind === 'Find the spot' && c.close && c.x2, 'on the stage it is "Find the spot", with its target');
  await kind('vote'); c = await stage();
  ok(c.kind === 'Vote on a picture' && c.by === 'spot' && !c.close && !c.x2, 'switched to a vote: no target, no double points, counted by spot');
  await host.fill('#b-q [data-text]', 'What is your favourite color?'); c = await stage();
  ok(c.by === 'colour', 'asking about colour switches it to counting by colour');
  await host.click('#b-q [data-by="spot"]'); c = await stage();
  const text = await host.$eval('#quiz-input', t => t.value.replace(/\(data:[^)]*\)/g, '(…)'));
  ok(c.by === 'spot' && /\| vote by spot/.test(text) && !/40%/.test(text) && !/x2/.test(text), 'and the host can still say otherwise');
  await kind('spot'); c = await stage();
  ok(c.kind === 'Find the spot' && c.close && /= 40%, 40%/.test(await host.inputValue('#quiz-input')), 'switching back keeps the target that was set');

  // ── played ──
  await host.click('#tab-write');
  await host.fill('#quiz-input', `# Votes | 60s | read 0s\n\n## Which colour is your favourite? | vote\n![](${R})\n\n## Where would you sit? | vote\n![](${R})\n`);
  await host.waitForTimeout(400);
  await host.click('#btn-create'); const sb = await host.$('.savebox'); if (sb) await host.click('.savebox [data-k="skip"]');
  await host.waitForSelector('#s-hlobby.active');
  const code = await host.textContent('#hlobby-code');
  const phones = [];
  for (const name of ['Ana', 'Ben', 'Cat', 'Dev', 'Eve']){     // one after another: see the note on tap()
    const ph = await ctx.newPage(); ph.on('pageerror', e => errs.push(name + ': ' + e.message));
    await ph.setViewportSize({ width: 390, height: 844 });
    await ph.goto('http://localhost:8123/index.html?room=' + code);
    await ph.fill('#join-name', name); await ph.click('#btn-join'); await ph.waitForSelector('#s-plobby.active');
    phones.push(ph);
  }
  // (demo mode keeps the whole room in one place: two tabs saving in the same
  // instant can overwrite each other, so the taps are a moment apart)
  const tap = async (ph, x, y) => { await ph.bringToFront(); await ph.waitForTimeout(250); const w = await ph.waitForSelector('#pq-answers .tapwrap'); await ph.waitForFunction(() => { const i = document.querySelector('#pq-answers .tapwrap img'); return i && i.complete && i.getBoundingClientRect().height > 40; }); const b = await w.boundingBox(); await ph.mouse.click(b.x + b.width * x / 100, b.y + b.height * y / 100); };
  const results = () => Promise.all(phones.map(async ph => { await ph.waitForSelector('#s-presult.active', { timeout: 20000 }); await ph.waitForTimeout(300); return (await ph.textContent('#pr-body')).replace(/\s+/g, ' ').trim(); }));
  await host.bringToFront(); await host.click('#btn-start');
  await phones[4].waitForSelector('#pq-answers .tapwrap');
  ok(/no wrong answer/.test(await phones[0].textContent('#pq-tap-note')), 'the phone says there is no wrong answer');
  // the rainbow's bands: a point on one, at an angle from the top
  const band = (r, deg) => [(320 + r * Math.sin(deg * Math.PI / 180)) / 6.4, (392 - r * Math.cos(deg * Math.PI / 180)) / 4];
  const RED = 290, GREEN = 200, BLUE = 170;
  await host.waitForTimeout(500);
  await tap(phones[0], ...band(GREEN, 30)); await tap(phones[0], ...band(RED, -60));     // Ana changes her mind
  await tap(phones[1], ...band(RED, 0)); await tap(phones[2], ...band(RED, 60));
  await tap(phones[3], ...band(BLUE, 0)); await tap(phones[4], ...band(GREEN, 0));
  await host.bringToFront(); await host.waitForTimeout(400);
  await host.click('#btn-hq-skip'); await host.waitForSelector('#btn-hq-next', { state: 'visible', timeout: 20000 });
  const big = await host.evaluate(() => ({ head: $('hq-reveal').textContent.replace(/\s+/g, ' '), rows: [...document.querySelectorAll('.votecols li')].map(l => l.querySelector('.cvname').textContent + ' ' + l.querySelector('b').textContent), dots: document.querySelectorAll('.votebox .tapdot').length, next: $('btn-hq-next').textContent, scores: Object.values(Host.players).map(p => p.score) }));
  ok(/^Red/.test(big.head) && /3 of 5 votes/.test(big.head), 'red wins with taps at both ends and the top of the arc: ' + big.head);
  ok(big.rows.join(', ') === 'Red 3, Blue 1, Green 1' || big.rows.join(', ') === 'Red 3, Green 1, Blue 1', 'a bar for every colour picked: ' + big.rows.join(', '));
  ok(big.dots === 5 && big.scores.every(s => s === 0) && /Next question/.test(big.next), 'five dots, nobody scores, and no leaderboard in between');
  let res = await results();
  ok(/You picked the favourite/.test(res[0]) && /2 others picked it too/.test(res[0]) && !/\+\d/.test(res[0]), 'Ana hears: ' + res[0]);
  ok(/You picked blue/.test(res[3]) && /Nobody else/.test(res[3]) && /Red/.test(res[3]), 'Dev hears: ' + res[3]);
  await host.bringToFront(); await host.waitForTimeout(1500);
  const counted = await host.evaluate(() => Living.game.votes);
  ok(counted === 5, `the scenery counts votes where nobody is right or wrong (${counted})`);
  await host.screenshot({ path: __dirname + '/out/vote-colour.png' }); await phones[0].screenshot({ path: __dirname + '/out/vote-colour-phone.png' });
  await banner('favourite colour');

  await host.click('#btn-hq-next'); await phones[4].waitForFunction(() => { const n = document.querySelector('#s-pquestion.active #pq-text'); return n && /sit/.test(n.textContent) && document.querySelector('#pq-answers .tapwrap'); }); await host.waitForTimeout(500);
  await tap(phones[0], 30, 70); await tap(phones[1], 33, 74); await tap(phones[2], 27, 72); await tap(phones[3], 75, 30); await tap(phones[4], 50, 90);
  await host.bringToFront(); await host.waitForTimeout(400);
  await host.click('#btn-hq-skip'); await host.waitForSelector('#btn-hq-next', { state: 'visible', timeout: 20000 });
  const spot = await host.evaluate(() => { const r = document.querySelector('.voterings'), cv = document.querySelector('.tapheat'); const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let hot = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 60) hot++; return { head: $('hq-reveal').textContent.replace(/\s+/g, ' '), rings: document.querySelectorAll('.voterings').length, x: parseFloat(r.style.left), y: parseFloat(r.style.top), glasses: document.querySelectorAll('.votetops .loupe img').length, hot, cols: document.querySelectorAll('.votecols li').length }; });
  ok(/The room’s favourite/.test(spot.head) && /3 of 5 votes for this spot/.test(spot.head) && spot.rings === 1 && Math.abs(spot.x - 30) < 2 && Math.abs(spot.y - 72) < 2.5, `one ring, round the three taps that sit together (${spot.x}%, ${spot.y}%): ${spot.head}`);
  ok(spot.glasses === 1 && spot.hot > 50 && !spot.cols, 'with a magnifying glass on it and the taps glowing');
  res = await results();
  ok(/You picked the favourite/.test(res[1]) && /2 others picked the same spot/.test(res[1]), 'Ben hears: ' + res[1]);
  ok(/Vote counted/.test(res[3]) && /Nobody else picked your spot/.test(res[3]), 'Dev hears: ' + res[3]);
  await host.bringToFront(); await host.waitForTimeout(1500); await host.screenshot({ path: __dirname + '/out/vote-spot.png' });
  await banner('favourite spot');
  const csv = await host.evaluate(() => Host.questionsCSV().map(r => r.join(' ; ')));
  ok(/Vote on a picture ; — ; 5 of 5 ; —/.test(csv[1]) && /top pick: Red \(3\)/.test(csv[1]) && /top pick: around 30%, 72% \(3\)/.test(csv[2]), 'the results file records both: ' + csv[1].replace(/^1 ; [^;]*; /, ''));
  ok(await host.evaluate(() => Host.gradedRows().length === 0), 'and neither counts towards anyone’s accuracy');
  console.log('ERRORS', errs);
  await browser.close();
})();
