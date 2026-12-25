// The winners' podium: play a short game to the end and make sure all
// three columns rise into view and stay there. (Two animations once
// shared the name "rise"; the later one won, and the podium's columns
// never appeared.) Also checks no two animations in the file share a name,
// and in every theme: first place stands highest and third lowest, each step
// is painted, its name fits on it and can be read, and somebody stands on it.
const { chromium } = require('playwright');
const looks = require('./lib/looks.js');
const ink = require('./lib/ink.js');
const fs = require('fs'), path = require('path');
const ok = (c, m) => console.log((c ? 'PASS ' : 'FAIL ') + m);
(async () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const names = (src.match(/@keyframes\s+[\w-]+/g) || []).map(s => s.replace(/@keyframes\s+/, ''));
  const dupes = [...new Set(names.filter((n, i) => names.indexOf(n) !== i))];
  ok(!dupes.length, `no two animations share a name${dupes.length ? ' — ' + dupes.join(', ') : ` (${names.length} checked)`}`);
  const browser = await chromium.launch({ executablePath: process.env.QD_CHROMIUM || undefined, args: ['--mute-audio'] });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.route('**/gstatic.com/firebasejs/**', r => r.abort());
  const host = await ctx.newPage();
  const errs = []; host.on('pageerror', e => errs.push(e.message));
  await host.goto('http://localhost:8123/index.html'); await looks(host, true); await host.evaluate(ink);
  await host.click('#btn-go-host'); await host.click('#tab-write');
  await host.fill('#quiz-input', `# Podium | 60s | read 0s\n\n## One?\n- A *\n- B\n`);
  await host.waitForTimeout(400);
  await host.click('#btn-create'); const sb = await host.$('.savebox'); if (sb) await host.click('.savebox [data-k="skip"]');
  await host.waitForSelector('#s-hlobby.active');
  await host.click('[data-bots="10"]'); await host.waitForTimeout(800);
  await host.click('#btn-start');
  await host.waitForSelector('#hq-answers .answer'); await host.waitForTimeout(600);
  await host.click('#btn-hq-skip'); await host.waitForSelector('#btn-hq-next', { state: 'visible', timeout: 20000 });
  await host.waitForTimeout(400); await host.click('#btn-hq-next');
  // on through any leaderboard to the podium
  for (let i = 0; i < 6 && !(await host.$('#s-hpodium.active')); i++){
    const b = await host.$('#s-hboard.active #btn-hb-next'); if (b) await b.click().catch(() => {});
    await host.waitForTimeout(700);
  }
  ok(!!(await host.$('#s-hpodium.active')), 'the game ends on the podium');
  for (const t of ['classic', 'deepsea', 'editorial']){
    await host.evaluate(t => applyLook(THEME_COLORS[t], t), t);
    await host.waitForFunction(() => document.querySelectorAll('#s-hpodium .pcol.shown').length >= 3, null, { timeout: 30000 });
    await host.waitForTimeout(1300);
    const cols = await host.evaluate(() => [...document.querySelectorAll('#s-hpodium .pcol')].map(el => {
      const b = el.getBoundingClientRect(), cs = getComputedStyle(el);
      return { op: Number(cs.opacity), in: b.top >= -2 && b.bottom <= innerHeight + 2 && b.left >= 0 && b.right <= innerWidth, h: Math.round(b.height) };
    }));
    ok(cols.length === 3 && cols.every(c => c.op > .98 && c.in && c.h > 60), `${t}: all three podium columns are in view and fully drawn (${cols.map(c => `opacity ${c.op}${c.in ? '' : ', off screen'}`).join('; ')})`);
  }
  const won = await host.evaluate(() => ({ lead: Living.game.lead, first: document.getElementById('pcol-1').dataset.id, pts: document.querySelector('#pcol-1 .pscore').textContent }));
  ok(won.first && won.lead === won.first, `the scenery knows who has won (with ${won.pts})`);
  // every theme, in its own colours, with an ordinary, a long and a short name
  await host.waitForFunction(() => document.querySelectorAll('#s-hpodium .pcol.shown').length >= 3); await host.waitForTimeout(1500);
  // (Space before each: its astronauts must not be left standing on another theme's podium)
  for (const t of await host.evaluate(() => THEMES)){
    await host.evaluate(() => applyLook(THEME_COLORS.space, 'space')); await host.waitForFunction(() => document.querySelector('#pcol-1.live'));
    await host.evaluate(t => { applyLook(THEME_COLORS[t], t); ['CosmicBanjo88', 'The Unstoppable Quizzers', 'Bo'].forEach((n, i) => { document.querySelector(`#pcol-${i + 1} .pname`).textContent = n; }); Skins.all(true); }, t); await host.waitForTimeout(700);
    // painted characters drop in from above: on a busy machine that takes a little longer
    await host.waitForFunction(() => !(LIVE[currentTheme] && LIVE[currentTheme].actor) || [...document.querySelectorAll('.pcol .champ')].every(cv => { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; for (let j = 3; j < d.length; j += 40) if (d[j] > 100) return true; return false; }), null, { timeout: 8000 }).catch(() => {});
    const r = await host.evaluate(() => {
      const steps = [1, 2, 3].map(i => document.querySelector(`#pcol-${i} .pbar`)), h = steps.map(s => Math.round(s.getBoundingClientRect().height));
      const bare = steps.filter(s => { const c = skinOf(s); if (!c) return true; const d = c.getContext('2d').getImageData(c.width >> 1, 0, 1, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 200) n++; return n < c.height * .4; }).length;
      const out = []; steps.forEach(s => { const b = s.getBoundingClientRect(); for (const q of ['.pname', '.pscore']){ const el = s.querySelector(q), range = document.createRange(); range.selectNodeContents(el); const lines = [...range.getClientRects()]; if (lines.some(r => r.left < b.left + 2 || r.right > b.right - 2 || r.bottom > b.bottom - 2)) out.push(el.textContent); } });
      const alone = [1, 2, 3].filter(i => { const c = document.getElementById('pcol-' + i), vis = q => getComputedStyle(c.querySelector(q)).visibility !== 'hidden', cv = c.querySelector('.champ'); if (vis('.pavatar') === vis('.champ') || vis('.champ') !== !!(LIVE[currentTheme] && LIVE[currentTheme].actor)) return true; if (!vis('.champ')) return false; const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; for (let j = 3; j < d.length; j += 40) if (d[j] > 100) return false; return true; }).length;
      return { h, bare, out, alone, ink: inkOn('#s-hpodium .pbar') };
    });
    const low = r.ink.reduce((a, b) => b.r / b.need < a.r / a.need ? b : a, r.ink[0] || { r: 0, need: 1 });
    ok(r.h[0] > r.h[1] * 1.12 && r.h[1] > r.h[2] * 1.12 && !r.bare && !r.out.length && !r.alone && r.ink.length >= 6 && low.r >= low.need, `${t}: three painted steps (${r.h.join(', ')} high), each with the right one on it${r.alone ? ` (NOT on ${r.alone})` : ''}${r.bare ? `, ${r.bare} NOT PAINTED` : ''}; names fit${r.out.length ? `, except ${r.out.join(', ')}` : ''}, lowest contrast ${low.r}:1 ("${low.text}", needs ${low.need})`);
  }
  console.log('ERRORS', errs);
  await browser.close();
})();
