// What loads when: a phone that scans the code gets the page and the one look
// its room wears, and nothing meant for the big screen, so that a hall full
// of phones on one network is in quickly. The look is on before the name is
// typed. And scenery is never needed to play: with every look missing, or
// something else in its place, a game runs from the first screen to the
// podium with words that read, and a look puts itself on as soon as it comes.
const { chromium } = require('playwright');
const { root, files, print } = require('./lib/stamp.js');
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const ok = (c, m) => console.log((c ? 'PASS ' : 'FAIL ') + m);
const MD = '# Light luggage | 60s | read 1s\n\n## Which planet is known as the Red Planet?\n- Venus\n- Mars *\n- Jupiter\n- Saturn\n\n## Tea or coffee? | poll\n- Tea\n- Coffee\n';
const kb = f => zlib.gzipSync(fs.readFileSync(path.join(root, f)), { level: 6 }).length / 1024;
(async () => {
  // ── the files ──
  const page = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), V = Object.fromEntries([...page.slice(page.indexOf('/* ▼ PACK */'), page.indexOf('/* ▲ PACK */')).matchAll(/'([^']+)': '([\w+\/=]+)'/g)].map(m => [m[1], m[2]]));
  const old = files().filter(f => V[f] !== print(f)), gone = Object.keys(V).filter(f => !files().includes(f));
  ok(!old.length && !gone.length, `every file index.html fetches has its own fingerprint there${old.length + gone.length ? ` — ${[...old, ...gone].join(', ')}: run node tests/lib/stamp.js` : ''}`);
  const looks = files().filter(f => /^looks\/\w+\.js$/.test(f)), heavy = looks.map(f => [kb(f), f]).sort((a, b) => b[0] - a[0]);
  ok(kb('index.html') < 125 && heavy[0][0] < 80, `what a phone downloads: the page ${kb('index.html').toFixed(0)} KB, a look ${heavy[heavy.length - 1][0].toFixed(0)} to ${heavy[0][0].toFixed(0)} KB (${heavy[0][1]})`);

  const browser = await chromium.launch({ executablePath: process.env.QD_CHROMIUM || undefined, args: ['--mute-audio'] }), errs = [];
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }); await ctx.route('**/gstatic.com/firebasejs/**', r => r.abort());
  const open = async (url, w, h, who, before) => { const p = await ctx.newPage(), got = []; p.on('pageerror', e => errs.push(who + ': ' + e.message)); p.on('request', r => { const m = r.url().match(/8123\/([^?]*)/); if (m) got.push(m[1]); }); await p.setViewportSize({ width: w, height: h }); if (before) await before(p); await p.goto('http://localhost:8123/index.html' + url); p.got = got; return p; };
  const host = async (theme, before) => {
    const h = await open('', 1280, 720, 'big screen', before); await h.click('#btn-go-host'); await h.waitForSelector('#s-setup.active'); await h.click('#tab-write');
    await h.evaluate(t => { const s = $('theme-sel'); s.value = t; s.onchange(); }, theme); await h.fill('#quiz-input', MD); await h.waitForTimeout(500);
    await h.click('#btn-create'); await h.waitForSelector('.savebox [data-k="skip"], #s-hlobby.active', { timeout: 20000 }); const sb = await h.$('.savebox [data-k="skip"]'); if (sb) await sb.click();
    await h.waitForSelector('#s-hlobby.active', { timeout: 20000 }); h.code = await h.textContent('#hlobby-code'); return h;
  };

  // ── a phone in a room ──
  const big = await host('winter');
  ok(await big.evaluate(() => Pack.has('winter') && LIVE.winter && SKINS.winter.bar && RACE.winter && Band.TUNES.winter && !LIVE.space), 'the big screen has all of the room\'s look, and no look it doesn\'t need');
  const ph = await open('?room=' + big.code, 390, 844, 'phone');
  await ph.waitForFunction(() => Living.w && Living.w.theme === 'winter', null, { timeout: 8000 }).catch(() => {});
  const early = await ph.evaluate(() => ({ theme: currentTheme, scene: Living.w && Living.w.theme, join: $('s-join').classList.contains('active'), host: typeof Host }));
  ok(early.join && early.theme === 'winter' && early.scene === 'winter', `a phone wears the room's look while the name is still being typed (${early.theme}, scene ${early.scene})`);
  await ph.fill('#join-name', 'Kiki'); await ph.click('#btn-join'); await ph.waitForSelector('#s-plobby.active'); await ph.waitForTimeout(500);
  ok(ph.got.sort().join(' ') === 'index.html looks/winter.js' && early.host === 'undefined', `it has fetched the page and that one look, nothing else (${ph.got.join(', ')})`);
  await big.click('#btn-start'); await ph.waitForSelector('#pq-answers .answer'); await ph.click('#pq-answers .answer >> nth=1'); await big.waitForSelector('#hq-reveal:not([hidden])', { timeout: 20000 });
  ok(ph.got.length === 2, `and nothing more while it plays (${ph.got.join(', ')})`); await ph.close(); await big.close();

  // ── the crowd ──
  const hall = await host('classic');
  const crowd = await hall.evaluate(async () => {
    const out = {}, list = () => [...document.querySelectorAll('#hlobby-players .chip')].map(c => c.textContent), wait = ms => new Promise(r => setTimeout(r, ms)); let shows = 0; const show = Host.showCrowd; Host.showCrowd = function(){ shows++; return show.call(this); };
    const join = (id, name) => Sync.update(Host.path('players'), { [id]: { name, emoji: '🦊', score: 0, joined: Date.now() } });
    await join('a1', 'Ana'); await wait(300); await join('b1', 'Ben'); await wait(300); out.two = list(); out.count = $('hlobby-count').textContent;
    await join('b1', 'Benny'); await wait(300); out.renamed = list(); await Sync.set(Host.path('players/a1'), null); await wait(300); out.left = list();
    shows = 0; const t0 = performance.now(), many = {}; for (let i = 0; i < 40; i++){ await join('c' + i, 'Cat ' + i); if (i % 8 === 7) await wait(20); } out.took = performance.now() - t0; await wait(350); out.shows = shows; out.burst = list();
    for (let i = 0; i < 2000; i++) many['d' + i] = { name: 'Dev ' + i, emoji: '🐼', score: 0, joined: Date.now() }; await Sync.update(Host.path('players'), many); await wait(400); const l = list(); out.hall = { count: $('hlobby-count').textContent, chips: l.length, last: l[l.length - 1], first: l[0], cast: Living.game.cast.size };
    let seen = 0; const f = spawnFloat; spawnFloat = () => { seen++; }; const r = {}; for (let i = 0; i < 400; i++) r['r' + i] = i % 6; await Sync.update(Host.path('reactions'), r); await wait(1400); spawnFloat = f; out.floats = seen; return out;
  });
  ok(crowd.two.join() === '🦊 Ben,🦊 Ana' && crowd.count === '2' && crowd.renamed[0] === '🦊 Benny' && crowd.left.join() === '🦊 Benny', `the list of names: newest first, and it follows a change and somebody who leaves (${crowd.two.join(', ')} → ${crowd.left.join(', ')})`);
  ok(crowd.burst.length === 41 && crowd.shows <= Math.ceil(crowd.took / 250) + 2, `40 people in ${crowd.took.toFixed(0)} ms: all of them are there, and the screen caught up ${crowd.shows} times, not 40`);
  ok(crowd.hall.count === '2041' && crowd.hall.chips === 151 && /^\+1,891 more$/.test(crowd.hall.last) && crowd.hall.cast === 2041, `a hall with 2,041 players: all counted, ${crowd.hall.chips - 1} names on the wall and “${crowd.hall.last}”`);
  ok(crowd.floats > 5 && crowd.floats <= 13, `400 reactions at once float up a few at a time (${crowd.floats} in 1.4 seconds)`);
  await hall.close();

  // ── no look at all ──
  let block = true; await ctx.route('**/looks/*.js*', r => block ? /noir/.test(r.request().url()) ? r.fulfill({ status: 200, contentType: 'text/javascript', body: `const n = '${r.request().url().match(/looks\/[\w.]+/)[0]}'; LIVE.noir = {}; SKINS.noir = {}; Pack.here.add(n);` }) : r.abort() : r.continue());
  // words on whatever ground the page itself gives them, and how well they read there
  const plain = pg => pg.evaluate(() => {
    const low = [], n = c => { const m = (c.match(/[\d.]+/g) || []).map(Number), k = /^color\(/.test(c) ? 255 : 1; return [m[0] * k, m[1] * k, m[2] * k, m[3] ?? 1]; }, stage = hexToRgb(getComputedStyle(document.documentElement).getPropertyValue('--c1').trim());
    for (const box of document.querySelectorAll('.screen.active :is(.answer,.ansbig,.pbar,.vccol)')) for (const e of [box, ...box.querySelectorAll('*')]){
      const said = [...e.childNodes].filter(x => x.nodeType === 3).map(x => x.nodeValue.trim()).join(''), st = getComputedStyle(e), r = e.getBoundingClientRect(); if (!/[\p{L}\p{N}]/u.test(said) || !r.width || !r.height || st.visibility === 'hidden') continue;
      const on = []; let op = 1; for (let x = e; x; x = x.parentElement){ const c = getComputedStyle(x); op *= Number(c.opacity); on.push(n(c.backgroundColor)); } if (op < .2) continue;
      const bg = on.reverse().reduce((b, c) => b.map((v, i) => v * (1 - c[3]) + c[i] * c[3]), stage), ink = n(st.color), k = contrastOf(rgbToHex(...bg), rgbToHex(...bg.map((v, i) => v * (1 - ink[3] * op) + ink[i] * ink[3] * op))), px = parseFloat(st.fontSize);
      if (k < (px >= 24 || px >= 18.66 && Number(st.fontWeight) >= 700 ? 3 : 4.5)) low.push(`${said.slice(0, 20)} (${(box.className || box.id).split(' ')[0]}) ${k.toFixed(1)}`);
    }
    return low;
  });
  for (const theme of process.env.QD_THEMES ? process.env.QD_THEMES.split(',') : ['noir', 'candy']){
    block = true; const bad = [], bare = await host(theme), pat = await open('?room=' + bare.code, 390, 844, 'phone');
    await pat.fill('#join-name', 'Pat'); await pat.click('#btn-join'); await pat.waitForSelector('#s-plobby.active'); await bare.evaluate(() => Host.addBots(12));
    ok(await bare.evaluate(() => !Living.w && $('s-hlobby').classList.contains('active')), `${theme} never comes: the room opens without it`);
    await bare.click('#btn-start'); await pat.waitForSelector('#pq-answers .answer', { timeout: 15000 }); await pat.waitForTimeout(400); bad.push(...await plain(pat), ...await plain(bare));
    await pat.click('#pq-answers .answer >> nth=1'); await bare.waitForSelector('#btn-hq-skip:visible'); await bare.waitForTimeout(400); await bare.click('#btn-hq-skip').catch(() => {}); await bare.waitForSelector('#hq-reveal:not([hidden])', { timeout: 30000 }); await bare.waitForTimeout(900); bad.push(...await plain(bare));
    const got = await pat.evaluate(() => $('pr-body').textContent.replace(/\s+/g, ' ').trim().slice(0, 60)); await bare.click('#btn-hq-next'); await bare.waitForSelector('#s-hboard.active'); await bare.waitForTimeout(500); await bare.click('#btn-hb-next');
    await pat.waitForSelector('#s-pquestion.active #pq-answers .answer', { timeout: 15000 }); await pat.click('#pq-answers .answer >> nth=0'); await bare.waitForTimeout(400); await bare.click('#btn-hq-skip').catch(() => {}); await bare.waitForSelector('#btn-hq-next:visible', { timeout: 30000 }); await bare.click('#btn-hq-next');
    await bare.waitForSelector('#s-hpodium.active', { timeout: 20000 }); await bare.waitForFunction(() => getComputedStyle($('pcol-1')).opacity > .9 && $('pcol-1').querySelector('.pname').textContent, null, { timeout: 45000 }); await bare.waitForTimeout(1200); bad.push(...await plain(bare));
    ok(!bad.length, `${theme} never comes: a whole game without it, and every answer, the result and the podium read well${bad.length ? ' — ' + [...new Set(bad)].join('; ') : ''}`);
    block = false; const back = await Promise.all([bare, pat].map(p => p.waitForFunction(t => Living.w && Living.w.theme === t && Pack.has(t), theme, { timeout: 25000 }).then(() => true, () => false)));
    ok(back.every(Boolean), `${theme} comes after all: it puts itself on, on the big screen and on the phone (${back.join(', ')})`); await bare.close(); await pat.close();
  }

  // ── the other half of the game doesn't come ──
  let no = true; await ctx.route('**/big.js*', r => no ? r.abort() : r.continue());
  const small = await open('', 390, 844, 'small screen'); ok(!small.got.includes('big.js'), 'a phone on the front page doesn\'t fetch the big screen\'s half'); await small.click('#btn-go-host'); await small.waitForTimeout(700);
  const told = await small.evaluate(() => [...document.querySelectorAll('.toast, #toast')].map(t => t.textContent).join(' ') + '|' + $('btn-go-host').disabled + '|' + document.querySelector('.screen.active').id);
  ok(/could not be loaded/.test(told) && /\|false\|s-landing$/.test(told), `hosting without a connection: it says so, and the button still works (${told.slice(0, 60)}…)`); no = false;
  await small.click('#btn-go-host'); ok(await small.waitForSelector('#s-setup.active', { timeout: 10000 }).then(() => true, () => false), 'and once the line is back it opens');
  console.log('ERRORS', errs); await browser.close();
})();
