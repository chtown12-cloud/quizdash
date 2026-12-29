// What the room answered must be as clear as the question: the number line of
// a closest-number question, its three nearest guesses, the word cloud, what a
// picture vote found, the counts over the vote chart. In every theme each of
// them lies on something solid (nothing of the scenery comes through, whether
// it is black or white behind), every word on it reads (3:1 for large type,
// 4.5:1 for small, the picture itself measured under each line), and on the
// number line the guesses stand in order, inside the sheet, under a flag that
// can be read from the back of the room. The number line and the cloud are also
// looked at in two sets of colours a host might have picked.
const { chromium } = require('playwright');
const looks = require('./lib/looks.js');
const ok = (c, m) => console.log((c ? 'PASS ' : 'FAIL ') + m);
const PIC = 'data:image/svg+xml;base64,' + Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400"><rect width="640" height="400" fill="#8fd0ff"/><circle cx="520" cy="80" r="42" fill="#ffe08a"/><path d="M0 330L170 124L270 250L380 96L640 330V400H0Z" fill="#4f7d57"/><rect y="330" width="640" height="70" fill="#2f6fae"/></svg>').toString('base64');
const PICKED = [['a dark palette', ['#03045E', '#FFD60A', '#F72585', '#00F5D4']], ['a pale palette', ['#F5F6F4', '#D62718', '#1D4ED8', '#0F7B5F']]];
const KINDS = [
  ['a closest number', '## How many bones are in the adult human body?\n= 206', '.scatter, .nearest .boardrow'],
  ['a range', '## How many jelly beans are in the jar?\n= 12000-14500', '.scatter, .nearest .boardrow'],
  ['a word cloud', '## One word for this week?', '.wc-sheet, .wc-w i'],
  ['a vote for a spot', `## Where would you like to live? | vote\n![pic](${PIC})`, '.votetops'],
  ['a vote for a colour', `## Which colour is best? | vote by colour\n![pic](${PIC})`, '.votecols'],
  ['a vote chart', '## Which of these are mammals?\n- Dolphin *\n- Shark\n- Bat *\n- Penguin', '.vccount'],
  ['typed answers', '## What is the capital of Australia?\n= Canberra', '.board .boardrow']
];

// In the page: every line of words inside what sel finds, with its colour and
// size (words that shut in 0×0 boxes or belong to nobody are left out)
const wordsIn = sel => {
  const out = [], seen = new Set();
  for (const box of document.querySelectorAll(sel)){
    if (!box.getClientRects().length) continue;
    const root = box.classList.contains('wc-sheet') ? null : box; if (!root) continue;
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());){
      const s = n.nodeValue.trim(), p = n.parentElement; if (seen.has(n) || !/[\p{L}\p{N}]/u.test(s) || p.closest('.sdot')) continue; seen.add(n);
      const cs = getComputedStyle(p), size = parseFloat(cs.fontSize) * (p.currentCSSZoom || 1), range = document.createRange(); range.selectNodeContents(n);
      let scale = 1; const st = p.closest('.wc-stage'); if (st) scale = new DOMMatrix(getComputedStyle(st).transform).a;
      let op = 1; for (let e = p; e && e !== document.body; e = e.parentElement) op *= Number(getComputedStyle(e).opacity);
      for (const r of range.getClientRects()) if (r.width > 3 && r.height > 3) out.push({ s: s.slice(0, 24), up: /rotate/.test(p.parentElement.style.transform), l: r.left, t: r.top, w: r.width, h: r.height, c: cs.color, op, big: size * scale >= 24 || size * scale >= 18.66 && Number(cs.fontWeight) >= 700 });
    }
  }
  return out;
};
// …and the boxes that have to be solid: x, y, width, height of their inside
const solids = sel => [...document.querySelectorAll(sel)].filter(e => e.getClientRects().length).map(e => { const r = e.getBoundingClientRect(), m = Math.min(26, r.height * .28, r.width * .2); return [r.left + m, r.top + m, r.width - 2 * m, r.height - 2 * m]; });

// Nothing on the page moves or changes its size any more (a new look brings its
// own lettering, and the screen is fitted to the window again)
const still = page => page.evaluate(async () => {
  const where = () => [...document.querySelectorAll('.screen.active .center.stack, .screen.active .center.stack *')].map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join(); }).join('|');
  await document.fonts.ready; let was = '', same = 0;
  for (let i = 0; i < 80 && same < 3; i++){ await new Promise(done => setTimeout(done, 90)); const now = where(); same = now === was ? same + 1 : 0; was = now; }
});

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.QD_CHROMIUM || undefined, args: ['--mute-audio'] });
  // (a window for each game: the one behind another is slowed down)
  const open = async (height = 720) => { const ctx = await browser.newContext({ viewport: { width: 1280, height }, reducedMotion: 'reduce' }); await ctx.route('**/gstatic.com/firebasejs/**', r => r.abort()); return ctx.newPage(); };
  const errs = [], reader = await open();           // (a page that reads the pictures back)
  const read = (a, b, words, boxes) => reader.evaluate(async ([a, b, words, boxes]) => {
    const get = async src => { const im = new Image(); im.src = 'data:image/png;base64,' + src; await im.decode(); const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); return g; };
    const A = await get(a), B = await get(b), lum = (r, g, b) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
    let leak = 0;
    for (const [x, y, w, h] of boxes){
      const at = [Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))], p = A.getImageData(...at).data, q = B.getImageData(...at).data;
      for (let i = 0; i < p.length; i += 4) leak = Math.max(leak, Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2]));
    }
    let worst = null; const bad = [];
    for (const k of words){
      const m = k.c.match(/-?[\d.]+/g).map(Number), f = /^color\(/.test(k.c) ? 255 : 1, up = k.up ? 0 : .2, side = k.up ? .2 : 0, x0 = Math.max(0, Math.round(k.l + k.w * side)), y0 = Math.max(0, Math.round(k.t + k.h * up)), w = Math.max(1, Math.round(k.w * (1 - 2 * side))), h = Math.max(1, Math.round(k.h * (1 - 2 * up))), ls = [], d = A.getImageData(x0, y0, w, h).data;
      let R = 0, G = 0, L = 0, n = 0; for (let i = 0; i < d.length; i += 4){ ls.push(lum(d[i], d[i + 1], d[i + 2])); R += d[i]; G += d[i + 1]; L += d[i + 2]; n++; }
      ls.sort((p, q) => p - q); const o = k.op * (m[3] === undefined ? 1 : m[3]), t = lum(m[0] * f * o + R / n * (1 - o), m[1] * f * o + G / n * (1 - o), m[2] * f * o + L / n * (1 - o)), light = t > ls[ls.length >> 1], near = light ? ls[Math.floor(ls.length * .95)] : ls[Math.floor(ls.length * .05)], c = light ? (t + .05) / (near + .05) : (near + .05) / (t + .05), need = k.big ? 3 : 4.5;
      if (!worst || c / need < worst.c / worst.need) worst = { c, need, s: k.s }; if (c < need) bad.push(`"${k.s}" ${c.toFixed(1)}:1`);
    }
    return { leak, worst, bad };
  }, [a, b, words, boxes]);

  const one = async ([what, quiz, sel]) => {
    const host = await open(/chart/.test(what) ? 900 : 720); host.on('pageerror', e => errs.push(e.message));
    await host.goto('http://localhost:8123/index.html'); await looks(host, true);
    const THEMES = (await host.evaluate(() => THEMES)).filter(t => !process.env.QD_THEMES || process.env.QD_THEMES.split(',').includes(t));
    await host.click('#btn-go-host'); await host.click('#tab-write'); await host.fill('#quiz-input', `# Figures | 10s | read 0s\n\n${quiz}\n`); await host.waitForTimeout(300);
    await host.click('#btn-create'); const sb = await host.$('.savebox'); if (sb) await host.click('.savebox [data-k="skip"]'); await host.waitForSelector('#s-hlobby.active');
    await host.evaluate(() => Host.addBots(24)); await host.click('#btn-start'); await host.waitForSelector('#s-hquestion.active', { timeout: 30000 });
    await host.waitForSelector('#btn-hq-next', { state: 'visible', timeout: 60000 }); await host.waitForTimeout(1300);
    for (const [t, cols, look] of THEMES.flatMap(t => [[t, null, t], ...(/range|cloud/.test(what) ? PICKED.map(([n, c]) => [t, c, `${t} in ${n}`]) : [])])){
      await host.evaluate(async ([t, cols]) => { applyLook(cols || THEME_COLORS[t], t); loadFonts(themeFonts(t)); await document.fonts.ready; }, [t, cols]);
      // (a cloud is laid out once, in the look the game has: here it changes)
      if (what === 'a word cloud') await still(host), await host.evaluate(() => renderWordCloud($('hq-answers'), new Map([...document.querySelectorAll('.wc-w')].map(e => [e.textContent, { display: e.textContent, count: parseInt(e.title) }]))));
      await still(host);
      const got = await host.evaluate(([w, s, sel]) => { for (const a of document.getAnimations()) if (a.effect && a.effect.getComputedTiming().endTime !== Infinity) a.finish(); return { words: (0, eval)('(' + w + ')')(sel), boxes: (0, eval)('(' + s + ')')(sel.replace(', .wc-w i', '')) }; }, [wordsIn.toString(), solids.toString(), t === 'scrapbook' && what === 'a word cloud' ? '.wc-w i' : sel]);
      // the scenery gives way to black, then to white, and the words are gone: what is left is what they lie on
      const shot = async back => { await host.evaluate(back => { let s = document.getElementById('matte'); if (!s){ s = document.createElement('style'); s.id = 'matte'; document.head.append(s); } s.textContent = `html,body,.screen{background:${back}!important}#scene,#scene-front,#hq-reveal{visibility:hidden!important}.sheet *,.boardrow *,.vccount *,.wc-w i{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important}.sheet .sdot{visibility:hidden}*{transition:none!important}`; }, back); return (await host.screenshot()).toString('base64'); };
      const as = process.env.KEEP && `${process.env.KEEP}-${t}-${what.replace(/ /g, '_')}`; if (as) await host.screenshot({ path: as + '.png' });
      const a = await shot('#000'), b = await shot('#fff'); if (as) for (const [n, d] of [['black', a], ['white', b]]) require('fs').writeFileSync(`${as}-${n}.png`, Buffer.from(d, 'base64')); await host.evaluate(() => document.getElementById('matte').remove());
      const r = await read(a, b, got.words, got.boxes);
      ok(got.boxes.length && r.leak <= 3, `${look}, ${what}: lies on something solid${r.leak > 3 ? ` (the scenery shows through, ${r.leak} of 255)` : ''}`);
      ok(got.words.length && !r.bad.length, `${look}, ${what}: ${got.words.length} words read, at least ${r.worst ? r.worst.c.toFixed(1) + ':1 ("' + r.worst.s + '")' : 'none'}${r.bad.length ? ' — ' + r.bad.slice(0, 5).join('; ') : ''}`);
      if (/number|range/.test(what) && !cols){
        // (this is calm mode, where a screen once ended up at half its size)
        const fit = await host.evaluate(() => { const scr = document.querySelector('.screen.active'); return { over: scr.offsetHeight - innerHeight, zoom: Number(scr.querySelector(':scope > .center.stack').style.zoom) || 1 }; });
        ok(fit.over <= 1 && fit.zoom >= .7, `${t}, ${what}: everything fits in the window, at ${Math.round(fit.zoom * 100)}% of its size${fit.over > 1 ? ` (${fit.over} px too tall)` : ''}`);
        const g = await host.evaluate(() => {
          const box = document.querySelector('.scatter').getBoundingClientRect(), z = document.querySelector('.scatter').currentCSSZoom || 1, inn = e => { const r = e.getBoundingClientRect(); return r.left >= box.left - 1 && r.right <= box.right + 1 && r.top >= box.top - 1 && r.bottom <= box.bottom + 1; };
          const dots = [...document.querySelectorAll('.sdot')].map(e => { const r = e.getBoundingClientRect(); return { x: (r.left + r.right) / 2, v: Number(e.title.split(': ').pop().replace(/[^\d.-]/g, '')), pin: e.classList.contains('pin'), e }; }), flag = document.querySelector('.sflag'), f = flag.getBoundingClientRect(), marks = [...document.querySelectorAll('.saxis i')].map(e => e.getBoundingClientRect()).sort((a, b) => a.left - b.left);
          const order = [...dots].filter(d => !d.pin).sort((a, b) => a.v - b.v);
          return { dots: dots.length, out: [...document.querySelectorAll('.sdot,.sflag,.saxis i')].filter(e => !inn(e)).map(e => e.className + ' ' + e.textContent), disorder: order.filter((d, i) => i && d.x < order[i - 1].x - 1).length, flag: Math.round(parseFloat(getComputedStyle(flag).fontSize) * z), under: dots.filter(d => { const r = d.e.getBoundingClientRect(); return r.top < f.bottom - 1 && r.left < f.right && r.right > f.left; }).length, marks: marks.length, tight: marks.filter((m, i) => i && m.left < marks[i - 1].right + 6).length };
        });
        ok(g.dots >= 15 && !g.out.length && !g.disorder && !g.under && g.flag >= 24 && g.marks >= 2 && !g.tight, `${t}, ${what}: ${g.dots} guesses in order on a ruler with ${g.marks} numbers, the answer flagged ${g.flag} px tall${g.out.length ? ' — outside: ' + g.out.slice(0, 3).join(', ') : ''}${g.disorder ? ' — ' + g.disorder + ' out of order' : ''}${g.under ? ' — ' + g.under + ' over the flag' : ''}${g.tight ? ' — numbers on the ruler touch' : ''}`);
      }
    }
    await host.context().close();
  };
  // three games at a time
  const todo = KINDS.filter(k => !process.env.KIND || k[0].includes(process.env.KIND)); await Promise.all([0, 1, 2].map(async () => { while (todo.length) await one(todo.shift()); }));
  const real = errs.filter(e => !/firebase is not defined/.test(e)); console.log('ERRORS', real);
  await browser.close(); process.exit(real.length ? 1 : 0);
})();
