// How well words cut out of paper can be read (.cut, see Letters in
// index.html). Their paper is a pattern in the CSS, so a photograph of the
// page without the letters shows what is behind each of them: its colour is
// compared with the tenth of that picture closest to it in brightness.
// cuts(page) gives a list of { sel, text, r (contrast), need }; cuts(page, '#id')
// only those inside that element.
module.exports = async function cuts(page, where = '.screen.active', again = 3){
  // (between two questions the change of scene has the whole window for two seconds)
  await page.evaluate(async () => { for (let i = 0; i < 40 && Living.w && (Living.w.sweep || Living.w.dip); i++) await new Promise(r => setTimeout(r, 100)); });
  const n = await page.evaluate(where => {
    for (const a of document.getAnimations()) if (a.effect && a.effect.getComputedTiming().endTime !== Infinity) a.finish();
    const rgb = c => { const m = c.match(/-?[\d.]+/g), k = /^color\(/.test(c) ? 255 : 1; return m.slice(0, 3).map(v => Number(v) * k); };
    window.cutList = [];
    for (const el of document.querySelectorAll(`:is(${where}) .cut`)){
      if (!el.offsetParent || !/[\p{L}\p{N}]/u.test(el.textContent) || getComputedStyle(el).visibility === 'hidden') continue;
      const cs = getComputedStyle(el), size = parseFloat(cs.fontSize), range = document.createRange(); range.selectNodeContents(el);
      for (const r of range.getClientRects()) if (r.width > 3 && r.height > 5 && r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth) { const e = el.classList.contains('one') ? r.width * .18 : 0; cutList.push({ el, x: el.getBoundingClientRect().left, y: el.getBoundingClientRect().top, text: el.textContent.trim().slice(0, 24), ink: rgb(cs.color), need: size >= 24 || (size >= 18.66 && Number(cs.fontWeight) >= 700) ? 3 : 4.5, l: r.left + e, t: r.top, w: r.width - e * 2, h: r.height }); }      // (neighbours may lie over the edge of a single letter's paper)
    }
    if (cutList.length){ const s = document.createElement('style'); s.id = 'no-letters'; s.textContent = '.cut{color:transparent!important;transition:none!important}'; document.head.append(s); }
    return cutList.length;
  }, where);
  if (!n) return [];
  const png = (await page.screenshot({ scale: 'css' })).toString('base64');
  // (if something moved meanwhile, the photograph is of no use)
  const still = await page.evaluate(() => { document.getElementById('no-letters').remove(); return cutList.every(c => { const r = c.el.getBoundingClientRect(); return c.el.isConnected && Math.abs(r.left - c.x) < 1 && Math.abs(r.top - c.y) < 1; }); });
  if (!still && again){ await page.waitForTimeout(400); return cuts(page, where, again - 1); }
  return page.evaluate(async png => {
    const im = await createImageBitmap(new Blob([Uint8Array.from(atob(png), c => c.charCodeAt(0))])), cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
    const lum = (r, g, b) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
    return cutList.map(c => {
      const d = g.getImageData(Math.round(c.l), Math.round(c.t + c.h * .14), Math.max(1, Math.round(c.w)), Math.max(1, Math.round(c.h * .72))).data, ls = []; for (let i = 0; i < d.length; i += 4) ls.push(lum(d[i], d[i + 1], d[i + 2])); ls.sort((a, b) => a - b);
      const ink = lum(...c.ink), near = ink > ls[ls.length >> 1] ? ls[Math.floor(ls.length * .9)] : ls[Math.floor(ls.length * .1)];
      return { sel: '.cut', text: c.text, need: c.need, r: Math.round((Math.max(ink, near) + .05) / (Math.min(ink, near) + .05) * 100) / 100 };
    });
  }, png);
};
