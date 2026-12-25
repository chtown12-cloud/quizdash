// For the page: every line of text you can see on the current screen, with
// its colour, size, and what lies between it and the scenery: how much of
// the scenery shows through (thru: 1 for text straight on it, 0 on a solid
// tile) and the colour added on the way. Words on a painted object (an
// answer, the reveal, a step of the podium) have its picture behind them;
// where letters have an edge of their own (two or more shadows in one
// colour), little of the scenery touches them.
// Words being typed (the builder's stage) are found in the hidden copy that
// lies under every field (.echo) and look like the field.
// Words cut out of paper (.cut) bring their own background: see lib/cuts.js.
// Used as page.evaluate(words).
module.exports = () => {
  const rgb = c => { const m = c.match(/-?[\d.]+/g); if (!m) return [0, 0, 0, 0]; const k = /^color\(/.test(c) ? 255 : 1; const v = m.map(Number); return [v[0] * k, v[1] * k, v[2] * k, v.length > 3 ? v[3] : 1]; };
  window.wordsOnScreen = () => {
    const out = [], scr = document.querySelector('.screen.active'); if (!scr) return out;
    const walk = document.createTreeWalker(scr, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());){
      const s = n.nodeValue.trim(), copy = n.parentElement, el = copy.classList.contains('echo') ? copy.nextElementSibling : copy;
      if (!/[\p{L}\p{N}]/u.test(s) || !el.offsetParent) continue;
      const cs = getComputedStyle(el); if (cs.visibility === 'hidden') continue;
      let op = el === copy || el.value ? 1 : Number(getComputedStyle(el, '::placeholder').opacity), thru = 1; const add = [0, 0, 0];
      for (let e = el; e && e !== document.body; e = e.parentElement){
        const c = getComputedStyle(e), b = rgb(c.backgroundColor); op *= Number(c.opacity);
        if (e === scr) continue;
        const edge = c.filter.match(/drop-shadow\((rgba?\([^)]*\)|color\([^)]*\))/g);
        if (edge && edge.length > 1){ const h = rgb(edge[0].slice(12)); for (let i = 0; i < 3; i++) add[i] += h[i] * h[3] * .6 * thru; thru *= 1 - .6 * h[3]; }
        if (c.backgroundImage !== 'none' || e.classList.contains('cut')) thru = 0;
        for (let i = 0; i < 3; i++) add[i] += b[i] * b[3] * thru; thru *= 1 - b[3];
      }
      if (op < .2) continue;
      const obj = el.closest('.answer,.ansbig,.pbar'), cv = obj && obj.firstElementChild, cr = cv && cv.classList.contains('skin') && cv.width > 1 && cv.getBoundingClientRect();
      const range = document.createRange(); range.selectNodeContents(n);
      for (const r of range.getClientRects()) if (r.width > 5 && r.height > 5 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth){
        let t = thru, plus = add;
        if (cr){
          const k = cv.width / cr.width, d = cv.getContext('2d').getImageData(Math.round((r.left - cr.left) * k), Math.round((r.top - cr.top) * k), Math.max(1, Math.round(r.width * k)), Math.max(1, Math.round(r.height * k))).data, m = [0, 0, 0, 0];
          for (let i = 0; i < d.length; i += 4){ const a = d[i + 3] / 255; m[0] += d[i] * a; m[1] += d[i + 1] * a; m[2] += d[i + 2] * a; m[3] += a; }
          const n = d.length / 4, a = m[3] / n; plus = add.map((v, i) => v + m[i] / n * thru); t = thru * (1 - a);
        }
        out.push({ s: s.replace(/\s+/g, ' ').slice(0, 26), l: r.left, t: r.top, r: r.right, b: r.bottom, color: rgb(cs.color), op, thru: t, add: plus, size: parseFloat(cs.fontSize), bold: Number(cs.fontWeight) >= 700, id: el.id });
      }
    }
    return out;
  };
};
