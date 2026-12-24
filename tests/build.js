// The builder: a quiz written on the stage itself, by keyboard, mouse and
// finger. The text stays the truth, so nearly everything is checked there.
const { chromium } = require('playwright');
const looks = require('./lib/looks.js');
const ok = (c, m) => console.log((c ? 'PASS ' : 'FAIL ') + m);
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.QD_CHROMIUM || undefined, args: ['--mute-audio'] });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.route('**/gstatic.com/firebasejs/**', r => r.abort());
  const host = await ctx.newPage();
  const errs = []; host.on('pageerror', e => errs.push(e.message));
  await host.goto('http://localhost:8123/index.html'); await looks(host, true);
  await host.click('#btn-go-host');
  // a picture to play with: half red, half blue
  await host.evaluate(() => { window.testPic = async () => { const c = document.createElement('canvas'); c.width = 640; c.height = 400; const g = c.getContext('2d'); g.fillStyle = '#c82828'; g.fillRect(0, 0, 320, 400); g.fillStyle = '#285ac8'; g.fillRect(320, 0, 320, 400); return new Promise(r => c.toBlob(r, 'image/png')); }; });
  const text = () => host.inputValue('#quiz-input'), rest = (ms = 250) => host.waitForTimeout(ms);
  const here = () => host.evaluate(() => { const c = document.querySelector('#qlist .qcard.on'); return c ? Number(c.dataset.q) : null; });
  const texts = () => host.$$eval('#qlist .qcard[data-q]:not(.qcover) .qc-t', ts => ts.map(t => t.textContent));
  const focus = () => host.evaluate(() => { const a = document.activeElement, d = a.dataset; return a.id || Object.keys(d).map(k => d[k] === '' ? k : k + d[k]).join() || a.className; });
  const pick = i => host.click(`#qlist .qcard[data-q="${i}"]`);

  // ── From nothing, without touching the mouse ─────────────────────────
  await host.click('#tab-write'); await host.fill('#quiz-input', ''); await rest(400); await host.click('#tab-build'); await rest();
  ok(await here() === -1 && await host.isVisible('#q-title') && await host.isVisible('#look-wall'), 'an empty quiz opens on its cover: name, timing and looks');
  await host.click('#q-title'); await host.keyboard.type('Friday Quiz'); await host.keyboard.press('Enter'); await rest();
  ok(await here() === 0 && await focus() === 'text', `Enter after the name goes on to question 1, ready to type (${await focus()})`);
  await host.keyboard.type('Which planet is red?');
  for (const a of ['Venus', 'Mars', 'Jupiter', 'Saturn']){ await host.keyboard.press('Enter'); await host.keyboard.type(a); }
  await host.keyboard.press('Enter'); const plus = await focus();
  await host.keyboard.press('Enter'); await rest(); await host.keyboard.type('Best pizza?'); await rest(400);
  ok(plus === 'btn-addq' && await here() === 1 && (await texts()).join('|') === 'Which planet is red?|Best pizza?', `Enter walks through the answers to the +, and once more starts the next question (${plus})`);
  await pick(0); await host.click('#b-q [data-mark="1"]'); await rest(400);
  ok(/^# Friday Quiz/.test(await text()) && /## Which planet is red\?\n- Venus\n- Mars \*\n- Jupiter\n- Saturn/.test(await text()), 'a click on its ring makes an answer the right one, and it all stands in the text');
  ok(await host.evaluate(() => document.querySelector('#b-q .answer.win .echo').textContent === 'Mars' && !!document.querySelector('#b-q .answer.win > .skin')), 'the answers are the same painted things as in the game, the right one lit');
  // Backspace in an empty answer steps back; what stood in between closes up
  await host.fill('#b-q [data-opt="2"]', ''); await host.focus('#b-q [data-opt="2"]'); await host.keyboard.press('Backspace');
  ok(await focus() === 'opt1', `Backspace in an empty answer goes back to the one before (${await focus()})`);
  await pick(1); await pick(0);
  ok(/- Venus\n- Mars \*\n- Saturn\n/.test(await text() + '\n') && await host.inputValue('#b-q [data-opt="2"]') === 'Saturn', 'an answer left empty closes up when you come back');

  // ── Every kind of question ───────────────────────────────────────────
  const kind = async k => { await host.click('#b-q [data-kinds]'); await host.click(`#b-kinds [data-kind="${k}"]`); await rest(200); };
  await kind('multi'); await host.click('#b-q [data-mark="2"]'); await rest(); const t1 = await text();
  await kind('poll'); const t2 = await text();
  ok(/- Mars \*\n- Saturn \*/.test(t1) && /- Venus\n- Mars\n- Saturn\n/.test(t2 + '\n'), 'Pick all that apply takes several right ones, a poll none');
  await host.fill('#b-q [data-opt="3"]', 'Pluto'); await rest(150);
  ok(await host.$$eval('#b-q .answer', a => a.length) === 5, 'a poll offers another place as soon as four are filled');
  await kind('closest'); await host.fill('#b-q [data-target]', '206'); const c1 = (await rest(), await text());
  await host.click('#b-q [data-mode="range"]'); await host.fill('#b-q [data-targethi]', '300'); await rest();
  ok(/= 206\n?$/m.test(c1) && /= 206-300/.test(await text()), 'Closest number: one number, or anything in between');
  await kind('typed'); await host.fill('#b-q [data-acc="0"]', 'Mars'); await host.fill('#b-q [data-acc="1"]', 'Planet Mars'); await host.keyboard.press('Tab'); await rest();
  ok(/= Mars\n= Planet Mars/.test(await text()) && await host.isVisible('#b-q [data-acc="2"]'), 'Type the answer: more spellings, with room for yet another');
  await kind('cloud'); ok(/## Which planet is red\?\s*(##|$)/.test(await text()), 'Word cloud: only the question');
  // a picture, dropped on the stage; then click the spot
  await kind('spot');
  await host.evaluate(async () => { const dt = new DataTransfer(); dt.items.add(new File([await testPic()], 'halves.png', { type: 'image/png' })); const t = document.getElementById('b-q'); for (const k of ['dragover', 'drop']) t.dispatchEvent(new DragEvent(k, { bubbles: true, cancelable: true, dataTransfer: dt })); });
  await host.waitForSelector('#b-q .tapwrap img'); await rest(500);
  const im = await (await host.$('#b-q .tapwrap img')).boundingBox(); await host.mouse.click(im.x + im.width * .25, im.y + im.height * .6); await rest();
  const at = (await text()).match(/= ([\d.]+)%, ([\d.]+)%/) || [];
  ok(Math.abs(at[1] - 25) < 1.5 && Math.abs(at[2] - 60) < 1.5, `Find the spot: drop a picture, click the spot (${at[0]})`);
  await host.click('#b-q [data-ring="16"]'); await rest(); const ring = await text();
  await kind('vote'); await rest();
  ok(/16%/.test(ring) && /\| *vote/.test(await text()) && !/= [\d.]+%/.test(await text()), 'how close is close enough; and a vote on the same picture asks for no spot');
  await kind('quiz'); await host.click('#b-q [data-delimg]'); await rest();
  ok(!/!\[/.test(await text()) && await host.$$eval('#b-q .answer:not(.ghost)', a => a.length) >= 3, 'back to Multiple choice: its answers are still there');

  // ── Time and points ──────────────────────────────────────────────────
  await host.evaluate(() => { const r = document.querySelector('#b-q .bbar input'); r.value = 45; r.dispatchEvent(new Event('input', { bubbles: true })); });
  await host.click('#b-q [data-more]'); await host.click('#b-q [data-x2]'); await rest(); const own = await text();
  ok(/## Which planet is red\? *\|[^\n]*45s/.test(own) && /read 6s/.test(own) && /x2/.test(own), `pull the bar and press +: this question's own time (${(own.match(/## Which.*/) || [])[0]})`);
  await host.click('#b-q [data-own]'); await rest();
  ok(!/45s|read 6s/.test(await text()), '"Like the rest" gives it the quiz\'s time again');
  await pick(-1); await host.click('[data-step="q-timer"][data-d="5"]'); await rest();
  ok(/^# Friday Quiz \| 25s/.test(await text()), `on the cover, everybody's time (${(await text()).split('\n')[0]})`);

  // ── The row: add, copy, move, delete ─────────────────────────────────
  await host.click('#tab-write');
  await host.fill('#quiz-input', `# Build | 20s | read 0s\n\n## First?\n- A *\n- B\n\n## Second?\n- C *\n- D\n\n## Third?\n- E *\n- F\n`);
  await rest(400); await host.click('#tab-build'); await rest(300);
  await pick(0); await host.click('#qlist [data-addbelow]'); await rest(300);
  ok((await texts()).join('|') === 'First?|New question|Second?|Third?' && await here() === 1 && await focus() === 'text', `the + after a question puts a blank one right there, ready to type (${await texts()})`);
  await host.keyboard.type('Inserted?'); await host.fill('#b-q [data-opt="0"]', 'X'); await host.fill('#b-q [data-opt="1"]', 'Y'); await rest(300);
  ok(/## First\?[\s\S]*## Inserted\?[\s\S]*## Second\?/.test(await text()), 'it lands between Q1 and Q2 in the quiz');
  await pick(2); await host.click('#b-q [data-dup]'); await rest(200);
  const glow = await host.evaluate(() => { const c = document.querySelector('#qlist .qcard.on'), r = c.getBoundingClientRect(); return c.classList.contains('fresh') && r.left >= 0 && r.right <= innerWidth; });
  ok((await texts()).join('|') === 'First?|Inserted?|Second?|Second?|Third?' && await here() === 3 && glow, `Duplicate puts the copy right after it, in sight and glowing (${await texts()})`);
  await host.click('#b-q [data-del]'); await rest(300); const gone = (await texts()).join('|');
  await host.click('#toast button, .toast button'); await rest(300);
  ok(gone === 'First?|Inserted?|Second?|Third?' && (await texts()).join('|') === 'First?|Inserted?|Second?|Second?|Third?', 'Delete, and Undo brings it back where it was');
  await host.click('#b-q [data-del]'); await rest(300);
  // drag the first card behind the third
  await pick(0); await rest(400);
  const box = async i => (await host.$(`#qlist .qcard[data-q="${i}"]`)).boundingBox(), a = await box(0), z = await box(2);
  await host.mouse.move(a.x + 60, a.y + 60); await host.mouse.down(); await host.mouse.move(a.x + 80, a.y + 50, { steps: 3 }); await host.mouse.move(z.x + z.width * .75, z.y + 50, { steps: 12 }); await rest(400);
  const flying = await host.$$eval('.qcard.fly', f => f.length); await host.mouse.up(); await rest(300);
  ok(flying === 1 && (await texts()).join('|') === 'Inserted?|Second?|First?|Third?' && await here() === 2 && /## Second\?[\s\S]*## First\?[\s\S]*## Third\?/.test(await text()), `drag a card along the row and the quiz follows (${await texts()}, still on question ${await here() + 1})`);
  await host.focus('#qlist .qcard[data-q="2"] .qc'); await host.keyboard.press('Shift+ArrowLeft'); await host.keyboard.press('Shift+ArrowLeft'); await rest(300);
  ok((await texts()).join('|') === 'First?|Inserted?|Second?|Third?', `Shift and the arrow keys move it too (${await texts()})`);
  await host.click('#btn-all'); await rest(300);
  const spread = await host.evaluate(() => ({ tops: new Set([...document.querySelectorAll('#qlist .qcard')].map(c => Math.round(c.getBoundingClientRect().top))).size, answers: document.querySelector('#qlist .qcard[data-q="0"] .qc-all').offsetHeight > 10 }));
  await pick(3); await rest(300);
  ok(spread.tops > 1 && spread.answers && await here() === 3 && await host.isVisible('#b-q'), 'All spreads the questions out with their answers; click one to go to it');

  // ── Several lines pasted at once ─────────────────────────────────────
  const paste = (sel, t) => host.evaluate(([sel, t]) => { const el = document.querySelector(sel); el.focus(); const dt = new DataTransfer(); dt.setData('text/plain', t); el.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt })); }, [sel, t]);
  await host.click('#btn-addq'); await rest(200); await paste('#b-q [data-text]', 'Which one swims?\nA) Cat\nB) Trout *\nC) Hen'); await rest(300);
  ok(/## Which one swims\?\n- Cat\n- Trout \*\n- Hen/.test(await text()), 'paste a question with its answers: every line finds its place');

  // ── What's missing is said where it's missing ────────────────────────
  await host.click('#btn-addq'); await host.keyboard.type('Half a question?'); await rest(200);
  const quiet = await host.isHidden('#b-q .qwarn'); await pick(0); await host.click('#btn-create'); await rest(500);
  ok(quiet && await here() === 5 && await host.isVisible('#b-q .qwarn') && /2 answers/.test(await host.textContent('#b-q .qwarn')) && await host.$('#s-setup.active') !== null, `Create with an unfinished question goes to it and says what it needs (${await host.textContent('#b-q .qwarn')})`);
  await host.click('#b-q [data-del]'); await rest(200);

  // ── As text ──────────────────────────────────────────────────────────
  await pick(2); await host.click('#tab-write'); await rest(200);
  const line = await host.evaluate(() => { const t = document.getElementById('quiz-input'); return t.value.slice(0, t.selectionStart).split('\n').pop(); });
  await host.keyboard.press('Control+End'); await host.keyboard.type('\n\n## Typed as text?\n- One *\n- Two'); await rest(500);
  ok(/Second\?/.test(line) && (await texts()).slice(-1)[0] === 'Typed as text?' && await here() === 5, `the text opens on the same question (${line}), and the row keeps up with what's typed`);
  await host.click('#tab-build'); await rest(200);
  ok(await here() === 5 && await host.inputValue('#b-q [data-text]') === 'Typed as text?', 'back on the stage: the question the cursor was in');

  // ── The look ─────────────────────────────────────────────────────────
  await pick(-1); await host.click('#look-wall [data-look="winter"]'); await rest(300);
  ok(await host.evaluate(() => document.documentElement.dataset.theme === 'winter' && $('theme-sel').value === 'winter' && document.querySelectorAll('#look-wall .lk').length === THEMES.length), 'a poster for every theme on the cover; click one and the stage changes');
  const rainbow = await host.evaluate(async () => {
    const out = [];
    for (const t of THEMES){
      applyLook(THEME_COLORS[t], t);
      for (const [q, side] of [['#look-wall .lk.on', '::before'], ['#qlist .qcover', '::after']]){
        const cs = () => getComputedStyle(document.querySelector(q), side), a = cs().getPropertyValue('--spin'); await new Promise(r => setTimeout(r, 90)); const b = cs().getPropertyValue('--spin');
        if (!/conic-gradient/.test(cs().backgroundImage) || a === b) out.push(`${t} ${q}: ${cs().backgroundImage.slice(0, 30)} ${a}→${b}`);
      }
    }
    applyLook(THEME_COLORS.classic, 'classic'); return out;
  });
  ok(!rainbow.length, 'the chosen poster and the cover wear a turning rainbow edge in every theme' + (rainbow.length ? ': ' + rainbow.join('; ') : ''));

  // ── Everything stays between the tools and the row ───────────────────
  const tight = await host.evaluate(async () => {
    const pic = await testPic().then(b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); }));
    const out = [], st = document.getElementById('build-pane'), q = Builder.qs[0];
    q.text = 'Which of these very long and rather winding questions would still have to fit on the stage without anything falling off the bottom of it?'; q.options = ['A long answer that needs its second line, too', 'Another long answer with quite a few words in it', 'The third one is no shorter than the others are', 'And the fourth brings it all to an end at last']; q.image = pic; q.x2 = true; Builder.sync(); Builder.go(0);
    for (const t of THEMES){ applyLook(THEME_COLORS[t], t); loadFonts(themeFonts(t)); await document.fonts.ready; await new Promise(r => setTimeout(r, 260)); Builder.fit(); const over = st.scrollHeight - st.clientHeight, row = document.querySelector('.bshelf').getBoundingClientRect().top, low = Math.max(...[...document.querySelectorAll('#b-q .answer')].map(a => a.getBoundingClientRect().bottom)); if (over > 1 || low > row + 1) out.push(`${t}: ${over}px over, answers end at ${Math.round(low)}, row starts at ${Math.round(row)}`); }
    applyLook(THEME_COLORS.classic, 'classic'); return out;
  });
  ok(!tight.length, 'a long question with a picture and four long answers fits in every theme' + (tight.length ? ': ' + tight.join('; ') : ''));
  await host.screenshot({ path: __dirname + '/out/builder-long.png' });

  // ── A test run ends back at the question it reached ──────────────────
  await host.click('#tab-write'); await host.fill('#quiz-input', `# Build | 20s | read 0s\n\n## First?\n- A *\n- B\n\n## Inserted?\n- X *\n- Y\n\n## Third?\n- E *\n- F\n`); await rest(400); await host.click('#tab-build'); await pick(-1);
  await host.click('#btn-test');
  const sb = await host.$('.savebox'); if (sb) await host.click('.savebox [data-k="skip"]');
  await host.waitForSelector('#s-hlobby.active');
  ok((await host.textContent('#s-hlobby .topbar .homebtn')).trim() === 'Back to editing', 'test run lobby: the Home button reads "Back to editing"');
  await host.click('#btn-start');
  await host.waitForSelector('#hq-answers .answer');
  await host.click('#btn-hq-skip'); await host.waitForSelector('#btn-hq-next', { state: 'visible', timeout: 20000 });
  await rest(400); await host.click('#btn-hq-next'); await rest(500);
  if (await host.$('#s-hboard.active')){ await rest(600); await host.click('#btn-hb-next'); }
  await host.waitForSelector('#hq-answers .answer');
  await host.waitForFunction(() => document.getElementById('hq-progress').textContent.startsWith('Q2'));
  const iconTitle = await host.getAttribute('#s-hquestion button.iconly[onclick="goHome()"]', 'title');
  ok(iconTitle === 'Back to editing', 'on a question, the home icon says "Back to editing"');
  // the card glows only for a moment: write down which one it was when it happens
  await host.evaluate(() => { window.__glow = []; new MutationObserver(() => { const c = document.querySelector('#qlist .qcard.fresh'); if (c && !__glow.includes(c)) __glow.push(c); }).observe(document.getElementById('qlist'), { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] }); });
  await host.click('#s-hquestion button.iconly[onclick="goHome()"]');
  await host.waitForSelector('#s-setup.active', { timeout: 5000 }).catch(() => {});
  await rest(700);
  const back = await host.evaluate(() => ({ setup: document.getElementById('s-setup').classList.contains('active'), landing: document.getElementById('s-landing').classList.contains('active'),
    test: Host.testRun, glow: __glow.map(c => c.querySelector('.qc-t').textContent), on: document.querySelector('#b-q [data-text]') && document.querySelector('#b-q [data-text]').value,
    seen: (() => { const c = __glow[0]; if (!c) return false; const r = c.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; })() }));
  ok(back.setup && !back.landing && !back.test, 'ending the test run goes back to the builder, not the home page');
  ok(back.on === 'Inserted?' && back.glow.join() === 'Inserted?' && back.seen, `…with the question it reached on the stage (${back.on}, glowing: ${JSON.stringify(back.glow)})`);
  await host.screenshot({ path: __dirname + '/out/back-to-edit.png' });

  // a test run that reaches the podium
  await host.click('#tab-write'); await host.fill('#quiz-input', `# Short | 20s | read 0s\n\n## Only?\n- A *\n- B\n`); await rest(300); await host.click('#tab-build');
  await host.click('#btn-test');
  const sb2 = await host.$('.savebox'); if (sb2) await host.click('.savebox [data-k="skip"]');
  await host.waitForSelector('#s-hlobby.active'); await host.click('#btn-start');
  await host.waitForSelector('#hq-answers .answer'); await host.click('#btn-hq-skip');
  await host.waitForSelector('#btn-hq-next', { state: 'visible', timeout: 20000 }); await rest(400); await host.click('#btn-hq-next');
  await host.waitForSelector('#btn-hp-home', { state: 'visible', timeout: 40000 });
  ok((await host.textContent('#btn-hp-home')).trim() === 'Back to editing', 'podium after a test run: "Back to editing"');
  await host.click('#btn-hp-home'); await rest(600);
  ok(await host.evaluate(() => document.getElementById('s-setup').classList.contains('active')), '…and it goes back to the questions');

  // a real game still goes home
  // (even in a hurry, while the scenery is still on its way to the question being written)
  await host.evaluate(() => { Builder.go(Builder.qs.length - 1); document.getElementById('btn-create').click(); });
  const sb3 = await host.$('.savebox'); if (sb3) await host.evaluate(() => { Living.scout(Builder.qs.length - 1, Builder.qs.length); document.querySelector('.savebox [data-k="skip"]').click(); });
  await host.waitForSelector('#s-hlobby.active'); await rest(2200);
  const phase = await host.evaluate(() => Living.game.phase);
  ok(phase === 'lobby', `the lobby keeps its own scenery (${phase})`);
  ok((await host.textContent('#s-hlobby .topbar .homebtn')).trim() === 'Home', 'a real room: the button reads "Home" again');
  await host.click('#s-hlobby .topbar .homebtn'); await rest(500);
  ok(await host.evaluate(() => document.getElementById('s-landing').classList.contains('active')), '…and goes to the home page');

  // ── On a phone ───────────────────────────────────────────────────────
  const pctx = await browser.newContext({ viewport: { width: 375, height: 740 }, isMobile: true, hasTouch: true });
  await pctx.route('**/gstatic.com/firebasejs/**', r => r.abort());
  const ph = await pctx.newPage(); ph.on('pageerror', e => errs.push('phone: ' + e.message));
  await ph.goto('http://localhost:8123/index.html'); await ph.tap('#btn-go-host'); await ph.waitForSelector('#s-setup.active'); await looks(ph, true); await ph.waitForTimeout(400);
  const wide = await ph.evaluate(async () => {
    const out = [], look = w => { const s = document.scrollingElement; if (s.scrollWidth > innerWidth + 1 || innerWidth > 376) out.push(`${w}: ${s.scrollWidth}px`); for (const b of document.querySelectorAll('.bhead button')) { const r = b.getBoundingClientRect(); if (r.width && (r.left < 0 || r.right > innerWidth)) out.push(`${w}: ${b.textContent.trim()} sticks out`); } };
    Builder.qs = [{ ...Builder.blank(), text: 'Which planet is known as the Red Planet?', options: ['Venus', 'Mars', 'Jupiter', 'Saturn'], correct: 1 }, { ...Builder.blank(), text: 'How many?', type: 'closest', target: '206' }, { ...Builder.blank(), text: 'Say it', type: 'typed', accepted: ['Constantinople', 'Istanbul'] }]; Builder.sync();
    for (const t of THEMES){ applyLook(THEME_COLORS[t], t); loadFonts(themeFonts(t)); await document.fonts.ready; for (const i of [-1, 0, 1, 2]){ Builder.go(i); await new Promise(r => setTimeout(r, 40)); look(`${t} ${i}`); } }
    return out;
  });
  ok(!wide.length, 'on a phone nothing sticks out sideways, in any theme' + (wide.length ? ': ' + wide.slice(0, 5).join('; ') : ''));
  // hold a card for a moment, then carry it past its neighbour
  await ph.evaluate(() => { applyLook(THEME_COLORS.candy, 'candy'); Builder.go(1); }); await ph.waitForTimeout(600);
  const cdp = await pctx.newCDPSession(ph), p1 = await (await ph.$('#qlist .qcard[data-q="1"]')).boundingBox();
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await touch('touchStart', p1.x + 60, p1.y + 45); await ph.waitForTimeout(450);
  for (let k = 1; k <= 10; k++){ await touch('touchMove', p1.x + 60 - 150 * k / 10, p1.y + 45); await ph.waitForTimeout(25); }
  await ph.waitForTimeout(250); await touch('touchEnd'); await ph.waitForTimeout(300);
  const order = await ph.$$eval('#qlist .qcard[data-q]:not(.qcover) .qc-t', ts => ts.map(t => t.textContent).join('|'));
  ok(/^How many\?\|Which planet.*\|Say it$/.test(order), `hold a card with a finger and carry it along (${order})`);
  await ph.screenshot({ path: __dirname + '/out/builder-phone.png' });
  console.log('ERRORS', errs);
  await browser.close();
})();
