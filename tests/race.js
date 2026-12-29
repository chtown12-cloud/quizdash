// The finale at the end of a game (a race, or whatever contest suits the theme),
// and the track on the standings.
// A real game is played to the end, once per part of this test, each in
// another of the three formats: the finalists drop out in the order of the
// final scores, last place first, and only once they're announced; the winner
// gets there; the podium comes when the phones were told it would; and
// nothing keeps running afterwards, not even when the host leaves halfway.
// Then in every theme: the title and the longest status line stand on one
// line and can be read, in the theme's own colours and in others; each racer
// is painted, with a name that can be read and stays on a narrow screen;
// whoever drops out is gone after three seconds, also when the world stands
// still (reduced motion); the picture has no holes on a whole lap; it is the
// same picture on a screen with twice as many points, only sharper; and the
// standings show the first fifteen in the order of the scores, each with a name
// nobody sits in front of, and fit the screen.
const { chromium } = require('playwright');
const looks = require('./lib/looks.js');
const cuts = require('./lib/cuts.js');
const ok = (c, m) => console.log((c ? 'PASS ' : 'FAIL ') + m);
const LONG = ['Final lap. They drop out in pairs.', '5th & 4th: 🤖 Unstoppable Lena  &  🍕 Maximilian Ottos'];

// in the page: the tools for the checks per theme
const tools = () => {
  const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }, lum = c => .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]);
  const flat = c => { const q = document.createElement('canvas'); q.width = q.height = 1; const g = q.getContext('2d'); g.fillStyle = c; g.fillRect(0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3); };
  // what there is to see: a contest is painted over the theme's own world
  const view = () => { const w = Race.w; if (!w.live) return w.cv; const q = document.createElement('canvas'); q.width = w.cv.width; q.height = w.cv.height; const g = q.getContext('2d'); g.drawImage(Living.w.cv, 0, 0, q.width, q.height); g.drawImage(w.cv, 0, 0); return q; };
  const box = (x, y, W, H) => { const w = Race.w, a = Math.max(0, Math.round(x * w.out)), b = Math.max(0, Math.round(y * w.out)); return view().getContext('2d').getImageData(a, b, Math.max(1, Math.min(w.cv.width - a, Math.round(W * w.out))), Math.max(1, Math.min(w.cv.height - b, Math.round(H * w.out)))).data; };
  window.T = {
    open(n = 5, o = {}){ const s = $('s-hpodium'); if (!s.classList.contains('active')) show('s-hpodium'); s.classList.add('racing'); s.classList.remove('sprint'); s.querySelector('.podium').style.display = 'none'; $('hp-drum').style.display = '';
      const N = ['Unstoppable Lena', 'QuizWizard', 'Björn', 'Maximilian Ottos', 'Bo']; return Race.open($('hp-race'), N.slice(0, n).map((name, i) => ({ id: 'x' + i, emoji: [...'🦊🐸🦄🍕🤖'][i], name, score: 9, rank: i, lane: (i * 2) % n, col: i, x: o.x ?? -.2 })), { still: true }); },
    go(s){ for (let i = 0; i < s * 40; i++) Race.step(.025); },
    close(){ Race.close(); $('s-hpodium').classList.remove('racing', 'sprint'); $('s-hpodium').querySelector('.podium').style.display = ''; },
    // the text's colour against the few parts of the picture behind it that are closest to it
    ink(el){ const r = document.createRange(); r.selectNodeContents(el); const col = lum(flat(getComputedStyle(el).color)); let worst = 99; for (const q of r.getClientRects()) if (q.width > 5){ const d = box(q.left, q.top, q.width, q.height), l = []; for (let i = 0; i < d.length; i += 8) l.push(lum([d[i], d[i + 1], d[i + 2]])); l.sort((a, b) => a - b); const light = col > l[l.length >> 1], n = l[Math.floor(l.length * (light ? .96 : .04))], c = (col + .05) / (n + .05); worst = Math.min(worst, light ? c : 1 / c); } return worst; },
    name(r){ const N = r.name1, a = lum(flat(N.fg)) + .05, b = lum(flat(N.bg)) + .05; return Math.max(a / b, b / a); },
    // how much of the picture changes when one racer isn't there
    parts(r){ const w = Race.w, all = w.riders, g = w.cv.getContext('2d'); const rnd = Math.random; Math.random = () => .5; Race.draw(); const a = g.getImageData(0, 0, w.cv.width, w.cv.height).data; w.riders = all.filter(q => q !== r); Race.draw(); const b = g.getImageData(0, 0, w.cv.width, w.cv.height).data; w.riders = all; Math.random = rnd; let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 24) n++; return n / w.out ** 2; },
    // the picture in cells of ten by ten points, however sharp the screen
    cells(){ const a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = 1280; a.height = 720; b.width = 128; b.height = 72; const g = a.getContext('2d'), h = b.getContext('2d'); g.imageSmoothingQuality = h.imageSmoothingQuality = 'high'; g.drawImage(view(), 0, 0, 1280, 720); h.drawImage(a, 0, 0, 128, 72); return [...h.getImageData(0, 0, 128, 72).data]; },
    holes(){ const w = Race.w; let n = 0; for (let k = 0; k < 7; k++){ w.show ? T.go(.4) : w.cam += w.L * .143; Race.draw(); const d = view().getContext('2d').getImageData(0, 0, w.cv.width, w.cv.height).data; for (let i = 3; i < d.length; i += 68) if (d[i] < 250) n++; } return n; }
  };
};

const play = async (browser, theme, mode, leave) => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }); await ctx.route('**/gstatic.com/firebasejs/**', r => r.abort());
  const host = await ctx.newPage(), errs = []; host.on('pageerror', e => errs.push(e.message)); await host.goto('http://localhost:8123/index.html'); await looks(host, true);
  // the finale draws its format from a hat; here it's told which one comes out
  await host.evaluate(m => { const own = Math.random; let next = null; Math.random = () => { if (next !== null){ const v = next; next = null; return v; } return own(); }; const ranks = Host.standings; Host.standings = function(){ const r = ranks.call(this); if (window.finale) next = (m + .5) / 3; return r; }; }, mode);
  await host.click('#btn-go-host'); await host.click('#tab-write'); await host.fill('#quiz-input', '# Race | 60s | read 0s\n\n## One?\n- A *\n- B\n- C\n- D\n'); await host.waitForTimeout(300);
  await host.click('#btn-create'); const sb = await host.$('.savebox'); if (sb) await host.click('.savebox [data-k="skip"]'); await host.waitForSelector('#s-hlobby.active');
  await host.evaluate(t => applyLook(THEME_COLORS[t], t), theme); await host.click('[data-bots="10"]'); await host.waitForTimeout(700); await host.click('#btn-start'); await host.waitForSelector('#hq-answers .answer'); await host.waitForTimeout(2500); if (await host.isVisible('#btn-hq-skip')) await host.click('#btn-hq-skip').catch(() => {});
  await host.waitForSelector('#btn-hq-next', { state: 'visible', timeout: 20000 }); await host.waitForTimeout(300);
  await host.evaluate(() => {
    window.finale = true; const S = window.seen = { said: [], early: 0, bare: 0, frames: 0, front: 0 }, up = Sync.update; Sync.update = function(p, v){ if (v && v.raceMs !== undefined){ S.at = performance.now(); S.ms = v.raceMs; S.order = v.standings.map(s => s.name); } return up.apply(this, arguments); };
    let was = ''; const look = () => {
      requestAnimationFrame(look); const s = $('s-hpodium'), w = Race.w; if (!s.classList.contains('active') || S.podium) return;
      if (s.classList.contains('racing') && w && !w.strip){
        S.frames++; const t = $('hp-drum').textContent; if (t !== was){ was = t; if (/^\d/.test(t) && t.includes(':')) S.said.push(t); }
        const out = w.riders.filter(r => r.out).map(r => r.rank), told = (S.order || []).filter(n => S.said.some(t => t.includes(n))).length; if (out.length > told || out.includes(0)) S.early++;
        const b = w.cv.getBoundingClientRect(); if (getComputedStyle(s).opacity === '1' && (b.left > .5 || b.top > .5 || b.right < innerWidth - .5 || b.bottom < innerHeight - .5)){ S.bare++; S.where = `${[b.left, b.top, b.right, b.bottom].map(v => v.toFixed(2)).join(' ')} at picture ${S.frames}`; }
        if (w.crossed && w.hero && (w.show || w.hero.sx > Race.sx(w.gateX, w.hero.y))) S.front = w.hero.name;
      }
      if (document.querySelectorAll('#s-hpodium .pcol.shown').length){ S.podium = performance.now() - S.at; S.left = s.classList.contains('racing'); }
    }; look();
  });
  await host.click('#btn-hq-next'); for (let i = 0; i < 8 && !(await host.$('#s-hpodium.active')); i++){ const b = await host.$('#s-hboard.active #btn-hb-next'); if (b) await b.click().catch(() => {}); await host.waitForTimeout(400); }
  await host.waitForFunction(() => document.querySelectorAll('#s-hpodium .pcol.shown').length >= 3, null, { timeout: 40000 }); await host.waitForTimeout(900);
  const r = await host.evaluate(() => ({ ...seen, w: !!Race.w, size: document.querySelector('#hp-race canvas').width, vis: getComputedStyle($('hp-race')).visibility, title: $('hp-title').textContent }));
  const kind = ['one by one', 'in pairs', 'photo finish'][mode], told = r.order.slice(1, 5).reverse(), text = r.said.join(' | '), at = told.map(n => text.indexOf(n));
  ok(at.every((p, i) => p >= 0 && (!i || p > at[i - 1])) && !r.early && r.said.length === (mode === 1 ? 2 : 4) && !text.includes(r.order[0]), `${theme}, ${kind}: out in the order of the scores, and only when announced (${text})`);
  ok(r.front === r.order[0] && r.title.includes(r.order[0]), `${theme}, ${kind}: the winner crosses the line (${r.front || 'NOBODY'}), then the podium says so ("${r.title}")`);
  ok(r.frames > 30 && !r.bare, `${theme}, ${kind}: the race covers the whole window (${r.frames} pictures${r.bare ? `, ${r.bare} DON'T: ${r.where}` : ''})`);
  ok(r.podium > r.ms - 60 && r.podium < r.ms + 1500, `${theme}, ${kind}: the podium comes after ${(r.podium / 1000).toFixed(1)}s; the phones were told ${(r.ms / 1000).toFixed(1)}s`);
  ok(!r.w && r.size <= 1 && r.vis === 'hidden' && !r.left, `${theme}, ${kind}: nothing is left running behind the podium`);
  // once more, but the host goes home halfway
  await host.evaluate(() => { finale = false; seen.podium = 1; Host.showPodium(); }); await host.waitForFunction(() => $('s-hpodium').classList.contains('racing') && Race.w, null, { timeout: 15000 }); await host.waitForTimeout(700);
  await host.evaluate(() => show('s-landing')); await host.waitForTimeout(500); const l = await host.evaluate(() => ({ w: !!Race.w, racing: $('s-hpodium').classList.contains('racing') })); await host.waitForTimeout(1500);
  ok(!l.w && !l.racing && await host.evaluate(() => $('s-landing').classList.contains('active')), `${theme}: leaving halfway stops the race`);
  await ctx.close(); return errs;
};

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.QD_CHROMIUM || undefined, args: ['--mute-audio'] }), errs = [];
  const page = async o => { const ctx = await browser.newContext(o); await ctx.route('**/gstatic.com/firebasejs/**', r => r.abort()); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto('http://localhost:8123/index.html'); await looks(p, true); await p.evaluate(tools); return p; };
  const wide = await page({ viewport: { width: 1280, height: 720 } }), all = await wide.evaluate(() => THEMES), themes = process.env.QD_THEMES ? process.env.QD_THEMES.split(',') : all;
  const calm = await page({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  // (an ordinary and a sharp screen, both held still, with the same luck)
  const twins = await Promise.all([1, 2].map(k => page({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: k, reducedMotion: 'reduce' }))); for (const p of twins) await p.evaluate(() => { let s = 7; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; window.deal = () => { s = 7; }; });
  const game = play(browser, themes[0], all.indexOf(themes[0]) % 3).then(e => errs.push(...e));
  for (const t of themes){
    const look = c1 => wide.evaluate(async ([t, c1]) => { const C = [...THEME_COLORS[t]]; if (c1) C[0] = c1; applyLook(C, t); if (!c1){ loadFonts(themeFonts(t)); await new Promise(r => setTimeout(r, 250)); await Promise.all([...document.fonts].map(f => f.load().catch(() => 0))); } }, [t, c1]);
    const words = async () => { const got = await wide.evaluate(async L => { const w = T.open(), el = [$('hp-title'), $('hp-drum')]; el.forEach((e, i) => { e.textContent = L[i]; }); Race.words(); T.go(3); Race.draw(); await new Promise(r => setTimeout(r, 330)); const at = el.map(e => { const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(), n = [...r.getClientRects()].filter(q => q.width > 5).sort((a, b) => a.top - b.top).reduce((o, q) => q.top + q.height / 2 > o.b ? { n: o.n + 1, b: q.bottom } : o, { n: 0, b: -1e9 }).n; return { l: b.left, r: innerWidth - b.right, b: b.bottom, n, size: parseFloat(getComputedStyle(e).fontSize) }; }); let ink = [99, 99]; for (let k = 0; k < 4; k++){ T.go(.7); Race.draw(); ink = el.map((e, i) => Math.min(ink[i], T.ink(e))); } return { at, ink, y0: w.show ? w.top / .62 : w.y0, cut: !!document.querySelector('#hp-title .cut') }; }, LONG);
      // (words cut out of paper are held against that paper; 3 is what large ones need, small ones need more)
      if (got.cut){ got.ink = []; for (const id of ['#hp-title', '#hp-drum']) got.ink.push(Math.min(...(await cuts(wide, id)).map(c => c.r * 3 / c.need))); }
      await wide.evaluate(() => T.close()); return got; };
    await look(''); const own = await words(), low = {}; for (const c of ['#FFFFFF', '#1F6E4F', '#9ED3F5']){ await look(c); low[c] = (await words()).ink; } await look('');
    ok(own.at.every(a => a.l >= 8 && a.r >= 8 && a.n <= 2 && a.size >= 14 && a.b < own.y0 * .62), `${t}: title and status fit above the track (${own.at.map(a => Math.round(a.size) + 'px').join(', ')}, down to ${Math.round(own.at[1].b)} of ${own.y0})`);
    const worst = Math.min(...own.ink, ...Object.values(low).flat()); ok(worst >= 3, `${t}: and can be read there (${own.ink.map(v => v.toFixed(1)).join(', ')}:1; recoloured ${Object.entries(low).map(([c, v]) => c + ' ' + Math.min(...v).toFixed(1)).join(', ')})`);
    const way = await wide.evaluate(async () => { T.open(); Race.words(); $('s-hpodium').classList.add('sprint'); await new Promise(r => setTimeout(r, 420)); const v = [$('hp-title'), $('hp-drum')].map(e => +getComputedStyle(e).opacity); T.close(); return v; });
    ok(Math.max(...way) === 0, `${t}: and both make way for the winner${Math.max(...way) ? ` (STILL THERE: ${way.join(', ')})` : ''}`);
    const r = await wide.evaluate(() => { const w = T.open(), tr = Race.w.mod.trail; for (const q of w.riders) Race.to(q.rank, .2 + q.lane * .15, 4); T.go(3); w.bits = []; const parts = w.riders.map(q => Math.round(T.parts(q))), names = Math.min(...w.riders.map(q => T.name(q))), holes = T.holes(); Race.out(4); Race.out(3); T.go(3); w.bits = []; const left = [3, 4].map(k => Math.round(T.parts(Race.rider(k)))); T.close(); return { parts, names, holes, left }; });
    ok(Math.min(...r.parts) > 900 && r.names >= 4 && !r.holes, `${t}: five racers painted (${r.parts.join(', ')} pixels each), names ${r.names.toFixed(1)}:1${r.holes ? `, ${r.holes} HOLES in the picture` : ''}`);
    // a phone as the big screen, and somebody who asked for less motion: the world stands still
    const c = await calm.evaluate(async t => { applyLook(THEME_COLORS[t], t); loadFonts(themeFonts(t)); await new Promise(r => setTimeout(r, 250)); await Promise.all([...document.fonts].map(f => f.load().catch(() => 0))); const w = T.open(), cam = w.cam; Race.draw(); for (const q of w.riders) Race.to(q.rank, .1, 4); T.go(3); Race.draw(); const off = w.riders.filter(q => q.tag.x < 2 || q.tag.x + q.tag.w > innerWidth).map(q => q.name), moved = w.cam !== cam; Race.out(4); Race.out(3); T.go(3); w.bits = []; const left = [3, 4].map(k => Math.round(T.parts(Race.rider(k)))), still = w.cv.width; T.close(); return { off, left, moved, bits: w.bits.length }; }, t);
    ok(!r.left.some(n => n > 40) && !c.left.some(n => n > 40), `${t}: whoever dropped out is gone three seconds later${[...r.left, ...c.left].some(n => n > 40) ? ` (LEFT: ${[...r.left, ...c.left].join(', ')} pixels)` : ''}`);
    ok(!c.off.length && !c.moved, `${t}: on a narrow screen every name stays in view${c.off.length ? `, except ${c.off.join(', ')}` : ''}; with less motion the world stands still`);
    const [one, two] = await Promise.all(twins.map(p => p.evaluate(async t => { deal(); applyLook(THEME_COLORS[t], t); loadFonts(themeFonts(t)); await new Promise(r => setTimeout(r, 250)); await Promise.all([...document.fonts].map(f => f.load().catch(() => 0))); await new Promise(r => setTimeout(r, 450)); const X = [.5, .34, .72, .22, .6], out = [], shot = s => { T.go(s); Race.draw(); out.push(T.cells()); }; deal(); T.open(); for (const q of Race.w.riders) Race.to(q.rank, X[q.rank], 2.4); shot(4); Race.out(4); shot(.6); for (const k of [3, 2, 1]) Race.out(k); T.go(1.5); Race.sprint(0, 1500); shot(4); T.close(); return out; }, t)));
    const slip = one.map((a, i) => { let n = 0; for (let k = 0; k < a.length; k += 4) if (Math.abs(a[k] - two[i][k]) + Math.abs(a[k + 1] - two[i][k + 1]) + Math.abs(a[k + 2] - two[i][k + 2]) > 60) n++; return n; });
    ok(Math.max(...slip) <= 24, `${t}: a sharper screen shows the same picture (${slip.join(', ')} of 9216 cells differ: under way, one out, the winner)`);
    // the standings, from a handful to a full room
    const b = await wide.evaluate(async () => { const out = []; for (const n of [3, 24, 70]){ const st = Array.from({ length: n }, (_, i) => ({ id: 'p' + i, emoji: [...'🦊🐸🦄🍕🤖🐙🐼'][i % 7], name: 'Player ' + i, score: 9000 - i * 120, last: 100 }));
      Host.room = 'ABCD'; $('hb-rows').dataset.all = ''; $('hb-rows').innerHTML = st.slice(0, 8).map((p, r) => `<div class="boardrow"><span class="rank">${r + 1}</span><span class="bname">${p.emoji} ${p.name}</span><span class="bscore">${p.score}</span></div>`).join(''); show('s-hboard'); Race.close(); Host.renderRace(st); await new Promise(r => { const t0 = performance.now(), f = () => Race.w || performance.now() - t0 > 3000 ? r() : requestAnimationFrame(f); f(); }); const w = Race.w; if (!w) { out.push({ n, none: 1 }); continue; } cancelAnimationFrame(w.raf); for (let i = 0; i < 260; i++) Race.step(.034); await new Promise(r => setTimeout(r, 60)); for (let i = 0; i < 20; i++) Race.step(.034); Race.draw(); const tag = r => r.tag, hid = w.riders.filter(r => !tag(r) || tag(r).x < 0 || w.riders.some(q => q.y > r.y + 4 && Math.max(0, Math.min(tag(r).x + tag(r).w, q.sx + w.U * .3) - Math.max(tag(r).x, q.sx - w.U * .3)) * Math.max(0, Math.min(tag(r).y + tag(r).h, q.y - w.U * .4) - Math.max(tag(r).y, q.y - w.U * .9)) > tag(r).w * tag(r).h * .3)).map(r => r.name), x = w.riders.map(r => r.sx), d = w.cv.getContext('2d').getImageData(0, 0, w.cv.width, w.cv.height).data; let ink = 0; for (let i = 3; i < d.length; i += 16) if (d[i] > 200) ink++;
      out.push({ n, hid, on: x.filter(v => v > 0 && v < w.W).length, sorted: x.every((v, i) => !i || v <= x[i - 1] + .5), gate: Race.sx(w.gateX, w.mid) > x[0], over: $('s-hboard').offsetHeight - innerHeight, ink: ink / (d.length / 16), rows: [...document.querySelectorAll('#hb-rows .boardrow')].filter(e => e.offsetHeight).length }); } Race.close(); return out; });
    ok(b.every(q => !q.none && q.on === Math.min(15, q.n) && !q.hid.length && q.sorted && q.gate && q.over <= 1 && q.ink > .5 && q.rows >= 3), `${t}: the standings' track shows the first fifteen by name, in order, and fits (${b.map(q => q.none ? `${q.n} players: NO TRACK` : `${q.n} players: ${q.on} on it, ${q.rows} rows${q.sorted ? '' : ', NOT IN ORDER'}${q.hid.length ? ', HIDDEN: ' + q.hid.join(' ') : ''}${q.over > 1 ? `, ${q.over}px TOO HIGH` : ''}`).join('; ')})`);
    // and it closes, once everybody on the track has come to rest
    const shut = await Promise.race([new Promise(r => setTimeout(() => r(null), 9000)), wide.evaluate(async () => { show('s-hboard'); Host.renderRace([0, 1, 2].map(i => ({ id: 'p' + i, emoji: '🦊', name: 'P' + i, score: 900 - i * 100, last: 100 }))); for (let i = 0; i < 160 && !Race.w; i++) await new Promise(r => setTimeout(r, 25)); const w = Race.w; cancelAnimationFrame(w.raf); w.raf = 0; show('s-hquestion'); await new Promise(r => setTimeout(r, 300)); return !Race.w; })]);
    ok(shut, `${t}: the leaderboard closes without a hitch${shut === null ? ' — THE PAGE HANGS' : ''}`); if (shut === null){ console.log('ERRORS', errs); process.exit(1); }
  }
  await game; console.log('ERRORS', errs); await browser.close();
})();
