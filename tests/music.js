// The music on the big screen. Every look has a whole score of its own with
// nothing in it that can't be played, and every band can be heard and doesn't
// distort. Every cue fills its moment exactly: thinking time from one second
// to five minutes, with the last five counted out and the bell on the dot, and
// the chase for any race. Then a real game with the sound on: the cues come in
// the right order, each on its moment, the racers drop out on the beat, the
// small effects stay out of the way, and the sound button and Home stop it
// all. A phone plays none of it, and without a band the small effects return.
const { chromium } = require('playwright');
const looks = require('./lib/looks.js');
const ok = (c, m) => console.log((c ? 'PASS ' : 'FAIL ') + m);
const list = (a, n = 4) => a.length ? ': ' + a.slice(0, n).join(' | ') + (a.length > n ? ` … (${a.length})` : '') : '';

// ── The scores, note by note, and the length of every cue ──
const scores = () => {
  const out = { wrong: [], miss: [], think: [], race: [], rest: [], same: [] }, near = (a, b, e = .004) => Math.abs(a - b) < e; let who = '';
  Object.defineProperty(Band, 'wrong', { configurable: true, set(v){ out.wrong.push(`${who} ${v}`); }, get(){ return ''; } });
  const takes = (T, cue, arg, max = 400) => { const r = []; for (const t of Band.CUES[cue].call(Band, T, arg)){ r.push(t); if (r.length >= max) break; } return r; };
  const joined = r => r.every((t, i) => !i || near(t.at, r[i - 1].at + r[i - 1].len));
  const tunes = new Map();
  for (const name of THEMES){
    const T = Band.TUNES[name]; who = name; if (!T){ out.miss.push(name + ' has no music'); continue; }
    const form = T.form.split(' '), asked = [...form, ...(T.board || 'A').split(' '), T.party || form[1], ...'TKHROPWX']; for (const n of asked) if (!T.parts[n]) out.miss.push(`${name} has no part ${n}`);
    for (const id in T.band) if (!Band.PLAY[T.band[id][0]]) out.miss.push(`${name}: no such instrument, ${T.band[id][0]}`); for (const id in T.kit) if (!Band.HIT[T.kit[id][0]]) out.miss.push(`${name}: no such drum, ${T.kit[id][0]}`);
    for (const id of T.enter.join(' ').split(' ')) if (!(id === 'dr' || (id.startsWith('dr.') ? T.kit[id.slice(3)] : T.band[id]))) out.miss.push(`${name}: ${id} comes in, but isn't in the band`); if (!Band.PLAY[T.chime || 'glock']) out.miss.push(`${name}: no such bell`);
    for (const n in T.parts){ const P = Band.part(T, n); for (const e of P.ev) if (e.c === 'dr' ? !T.kit[e.m] : !(e.m > 12 && e.m < 120 && e.d > 0) || !(e.t >= 0 && e.t < P.len) || !(e.v > 0)) out.wrong.push(`${name} ${n}: ${e.c} ${e.m} at ${e.t}`); if (!P.ev.length) out.wrong.push(`${name} ${n} is empty`); }
    const tune = JSON.stringify(Band.part(T, form[1]).ev.filter(e => e.c === T.lead.split(' ')[0]).map(e => e.m)); if (tunes.has(tune)) out.same.push(`${name} and ${tunes.get(tune)}`); tunes.set(tune, name);
    // thinking time
    for (const secs of [1, 2, 3, 5, 6, 7, 9, 10, 12, 15, 20, 25, 30, 45, 60, 90, 120, 180, 300]) for (const x2 of [false, true]){
      const r = takes(T, 'think', { secs, x2 }), last = r[r.length - 1], end = Math.min(5, secs), K = Band.part(T, 'K'), bell = last.at + (end - (5 - K.len / K.B + 1)) + (K.len / K.B - 1 - 5) * 0, say = `${name}, ${secs}s${x2 ? ' ×2' : ''}`;
      if (!near(r[0].at, 0) || !joined(r) || !near(last.at, secs - end)) out.think.push(`${say}: ${r.map(t => `${t.at.toFixed(2)}+${t.len.toFixed(2)}`).slice(-3).join(' ')}`);
      const hit = last.ev.filter(e => near(last.at + e.t, secs, .05)).length; if (!hit) out.think.push(`${say}: nothing sounds as the time runs out`);
      if (secs >= 15){ const f = r[0].spb * T.bpm / 60; if (f < .9 || f > 1.1) out.think.push(`${say}: ${Math.round(100 / f)}% of its own tempo`); }
    }
    // the last lap, in every shape it comes in
    for (const [lead, charge, waits, hold, sprint] of [[1, 0, [2, 4, 3, 2], 1, 2], [1, 0, [5, 3], 1, 2], [1, 3, [1, 1, 1, 1], 1, 1], [1, 2, [1], 1, 1], [1, 0, [4], 1, 2]]) for (const beat of [.64, .75, .86]){
      const r = takes(T, 'race', { beat, lead, charge, waits, hold, sprint }), last = r[r.length - 1], total = (lead + charge + waits.reduce((a, b) => a + b, 0) + hold + sprint) * beat, end = last.at + (hold + sprint) * beat;
      if (!joined(r) || !near(end, total) || !last.ev.some(e => near(last.at + e.t, total, .05))) out.race.push(`${name}, ${waits.join('-')} at ${beat}s: ends at ${end.toFixed(2)} instead of ${total.toFixed(2)}`);
      let n = lead + charge; waits.forEach((w, g) => { n += w; if (g < waits.length - 1){ const t = n * beat; if (!r.some(k => k.ev.some(e => e.c === 'dr' && e.m === 'z' && near(k.at + e.t, t, .02)))) out.race.push(`${name}: nothing falls when racer ${g + 1} does`); } });
    }
    const h = takes(T, 'hush'), w = takes(T, 'win', {}, 5), s = takes(T, 'song', {}, 30), b = [0, 1, 2, 3, 4].map(i => takes(T, 'board', { i }, 2)), rd = takes(T, 'read', {}, 4), song = s.reduce((a, t) => a + t.len, 0);
    if (!near(h[0].len, 2.1) || !joined(h)) out.rest.push(`${name}: the hush takes ${h[0].len.toFixed(2)}s`); if (!near(w[1].at, .7) || !joined(w.slice(1))) out.rest.push(`${name}: the winner's tune starts at ${w[1].at.toFixed(2)}s`); if (!joined(s) || !joined(rd) || b.some(x => !joined(x))) out.rest.push(`${name}: a gap in the song`); if (song < 60) out.rest.push(`${name}: only ${song.toFixed(0)}s of song`);
  }
  delete Band.wrong; return out;
};

// ── What comes out: no silence, nothing that hurts ──
const sounds = async themes => { SFX.ensure(); const out = []; for (const name of themes){ const T = Band.TUNES[name]; for (const [cue, arg] of [['song', { from: 'A' }], ['think', { secs: 5 }], ['tada', { sad: false }], ['race', { beat: .7, lead: 1, waits: [1], hold: 1, sprint: 2 }]]){ const tk = Band.CUES[cue].call(Band, T, arg).next().value, buf = await Band.roll(T, tk); if (!buf){ out.push([name, cue, 0, 0]); continue; } let e = 0, pk = 0, n = 0; for (let c = 0; c < 2; c++){ const d = buf.getChannelData(c); for (let i = 0; i < d.length; i += 3){ const v = Math.abs(d[i]); if (!(v < 9)) pk = 99; if (v > pk) pk = v; e += v * v; n++; } } out.push([name, cue, 10 * Math.log10(e / n + 1e-12), pk * Band.VOL[cue]]); } } return out; };

const open = async (browser, o = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }); await ctx.route('**/gstatic.com/firebasejs/**', r => r.abort());
  const host = await ctx.newPage(), errs = []; host.on('pageerror', e => errs.push(e.message)); host.on('console', m => { if (/refused|violates|band stopped/i.test(m.text())) errs.push(m.text().slice(0, 160)); });
  if (o.bare) await host.addInitScript(() => { delete window.OfflineAudioContext; delete window.webkitOfflineAudioContext; });
  await host.goto('http://localhost:8123/index.html'); await looks(host, true);
  await host.evaluate(() => {
    const S = window.heard = { cues: [], sfx: [], out: [], win: 0, late: [] }, go = Band.go, lay = Band.lay, play = SFX.play, at = () => performance.now() / 1000;
    Band.go = function(k, vol, t){ S.cues.push(k.say = { name: k.name, theme: k.theme, go: at(), from: SFX.ctx.currentTime, arg: k.key }); return go.call(this, k, vol, t); };
    Band.lay = function(k, tk, buf){ const was = k.at, now = SFX.ctx.currentTime; if (was !== null && was + tk.at < now - .02) S.late.push(`${k.name} at ${tk.at.toFixed(1)}s, ${(now - was - tk.at).toFixed(2)}s late`); const r = lay.call(this, k, tk, buf); if (k.say && k.say.wait === undefined) k.say.wait = k.at - k.say.from; return r; };
    SFX.play = function(n){ S.sfx.push([n, at()]); return play.call(this, n); }; const out = Race.out; Race.out = function(r){ S.out.push(at()); return out.call(this, r); }; const tell = Living.tell; Living.tell = function(w, x){ if (w === 'win') S.win = at(); return tell.call(this, w, x); };
  });
  return { ctx, host, errs };
};
const lobby = async (host, theme, md) => {
  await host.click('#btn-go-host'); await host.click('#tab-write'); await host.evaluate(t => { const s = $('theme-sel'); s.value = t; s.dispatchEvent(new Event('change')); }, theme); await host.fill('#quiz-input', md); await host.waitForTimeout(400);
  await host.click('#btn-create'); const sb = await host.$('.savebox'); if (sb) await host.click('.savebox [data-k="skip"]'); await host.waitForSelector('#s-hlobby.active');
};

// ── A game from the lobby to the podium ──
const game = async (browser, theme) => {
  const { ctx, host, errs } = await open(browser); await lobby(host, theme, '# Music | 7s | read 2s\n\n## One?\n- A *\n- B\n- C\n- D\n\n## Two?\n- A\n- B *\n- C\n- D\n');
  const code = await host.textContent('#hlobby-code'), pat = await ctx.newPage(); await pat.setViewportSize({ width: 390, height: 844 }); await pat.goto('http://localhost:8123/index.html?room=' + code); await pat.fill('#join-name', 'Pat'); await pat.click('#btn-join'); await pat.waitForSelector('#s-plobby.active'); await host.bringToFront();
  await host.click('[data-bots="10"]'); await host.waitForFunction(() => heard.cues[0] && heard.cues[0].wait !== undefined, null, { timeout: 15000 }); await host.waitForFunction(() => { const r = [...Band.shelf.values()].find(k => k.name === 'read'); return r && r.q.length; }, null, { timeout: 15000 });
  await host.click('#btn-start');
  const next = async () => { await host.waitForSelector('#btn-hq-next', { state: 'visible', timeout: 25000 }); await host.waitForTimeout(700); await host.click('#btn-hq-next'); };
  await host.waitForFunction(() => Band.busy('think'), null, { timeout: 15000 }); await host.waitForTimeout(2600); const away = await host.evaluate(() => !!Band.away);
  await next(); await host.waitForSelector('#s-hboard.active'); await host.waitForTimeout(900);
  // the sound button: off, and on again where the game is
  const quiet = await host.evaluate(async () => { const n = heard.cues.length; $('btn-mute').click(); await sleep(500); const off = { now: !!Band.now, vol: Band.bus().g.gain.value }; $('btn-mute').click(); await sleep(900); const on = { now: Band.now && Band.now.name, vol: Band.bus().g.gain.value }; heard.cues.splice(n); return { off, on }; });
  ok(!quiet.off.now && quiet.off.vol < .02 && quiet.on.now === 'board' && quiet.on.vol > .5, `${theme}: the sound button stops the band, and brings it back on the standings (${JSON.stringify(quiet)})`);
  await host.click('#btn-hb-next'); await next(); for (let i = 0; i < 8 && !(await host.$('#s-hpodium.active')); i++){ const b = await host.$('#s-hboard.active #btn-hb-next'); if (b) await b.click().catch(() => {}); await host.waitForTimeout(400); }
  await host.waitForFunction(() => heard.win, null, { timeout: 40000 }); await host.waitForTimeout(1500);
  const h = await host.evaluate(() => ({ ...heard, plan: JSON.parse((heard.cues.find(c => c.name === 'race') || { arg: 'race{}' }).arg.replace(/^[a-z]+(?=\{)/, '')) })), names = h.cues.map(c => c.name).join(' ');
  ok(/^song read think hush tada (board )?read think hush tada (board )?race win$/.test(names) && h.cues.every(c => c.theme === theme), `${theme}: the band follows the game (${names})`);
  const slow = h.cues.slice(1).filter(c => !(c.wait < (c.name === 'read' || c.name === 'board' ? .6 : .25))); ok(!slow.length && !h.late.length, `${theme}: every cue starts on its moment (the slowest after ${Math.max(...h.cues.slice(1).map(c => c.wait)).toFixed(2)}s)${list([...slow.map(c => `${c.name} after ${c.wait}s`), ...h.late])}`);
  const from = h.cues[1].go - .05, extra = h.sfx.filter(s => s[1] > from && !['tap', 'join'].includes(s[0])).map(s => s[0]); ok(!extra.length, `${theme}: the small effects make way for the band${list(extra)}`);
  const race = h.cues.find(c => c.name === 'race'), off = [...new Set(h.out.map(t => +(t - race.go).toFixed(2)))].map(t => { const n = t / h.plan.beat; return Math.abs(n - Math.round(n)) * h.plan.beat; }); ok(h.out.length && Math.max(...off) < .09, `${theme}: the racers drop out on the beat (at most ${Math.max(0, ...off).toFixed(3)}s off, a beat takes ${h.plan.beat}s)`);
  const win = h.cues.find(c => c.name === 'win'); ok(Math.abs(h.win - win.go - .7) < .2, `${theme}: the fanfare and the winner come together (${(h.win - win.go - .7).toFixed(2)}s apart)`);
  ok(away, `${theme}: the band records off the screen's own thread`); ok(await pat.evaluate(() => !Band), `${theme}: no music on a phone`);
  await host.click('#btn-hp-home').catch(() => {}); await host.waitForTimeout(400); if (!(await host.$('#s-landing.active'))) await host.evaluate(() => goHome()); await host.waitForTimeout(500);
  ok(await host.evaluate(() => !Band.now && !Band.shelf.size && !Band.want), `${theme}: Home stops the music`);
  // the circle on the front page plays the look it shows
  const peek = await host.evaluate(async () => { ThemePeek.show(); await sleep(900); const a = Band.now && [Band.now.theme, currentTheme]; ThemePeek.show(); await sleep(900); const b = Band.now && [Band.now.theme, currentTheme]; ThemePeek.restore(); await sleep(500); return { a, b, after: !!Band.now }; });
  ok(peek.a && peek.b && peek.a[0] === peek.a[1] && peek.b[0] === peek.b[1] && peek.a[0] !== peek.b[0] && !peek.after, `front page: the circle plays the music of the look it shows (${JSON.stringify(peek)})`);
  await ctx.close(); return errs;
};

// ── No band in this browser ──
const bare = async browser => {
  const { ctx, host, errs } = await open(browser, { bare: true }); await lobby(host, 'classic', '# Quiet | 5s | read 1s\n\n## One?\n- A *\n- B\n'); await host.click('[data-bots="10"]'); await host.waitForTimeout(500); await host.click('#btn-start'); await host.waitForSelector('#btn-hq-next', { state: 'visible', timeout: 25000 });
  const s = await host.evaluate(() => ({ cues: heard.cues.length, sfx: [...new Set(heard.sfx.map(x => x[0]))] })); ok(!s.cues && ['join', 'start', 'board', 'drumroll', 'reveal'].every(n => s.sfx.includes(n)), `without a band the small effects play instead (${s.sfx.join(' ')})`);
  await ctx.close(); return errs;
};

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.QD_CHROMIUM || undefined, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] }), { ctx, host, errs } = await open(browser), THEMES = await host.evaluate(() => THEMES);
  const s = await host.evaluate(scores);
  ok(!s.miss.length, `${THEMES.length} looks, each with a whole score and a band to play it${list(s.miss)}`); ok(!s.wrong.length, `every note can be played${list(s.wrong)}`); ok(!s.same.length, `no two looks share a tune${list(s.same)}`);
  ok(!s.think.length, `thinking time ends when the time does, from 1 to 300 seconds${list(s.think)}`); ok(!s.race.length, `the chase ends at the line, and marks everyone who drops out${list(s.race)}`); ok(!s.rest.length, `the hush, the winner and the song run on without a gap${list(s.rest)}`);
  const [heard, e1, e2] = await Promise.all([host.evaluate(sounds, THEMES), game(browser, 'candy'), bare(browser)]);
  const low = heard.filter(([, , l]) => l < -42), high = heard.filter(([, , , p]) => p > 1.05); ok(!low.length, `every band can be heard (the softest at ${Math.min(...heard.map(h => h[2])).toFixed(0)} dB)${list(low.map(h => h.join(' ')))}`); ok(!high.length, `nothing distorts (the highest peak is ${Math.max(...heard.map(h => h[3])).toFixed(2)})${list(high.map(h => h.join(' ')))}`);
  console.log('ERRORS', JSON.stringify([...errs, ...e1, ...e2])); await ctx.close(); await browser.close();
})();
