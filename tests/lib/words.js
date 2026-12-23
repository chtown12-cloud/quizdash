// For the page: every line of text you can see on the current screen, with
// its colour, size, and what lies between it and the scenery: how much of
// the scenery shows through (thru: 1 for text straight on it, 0 on a solid
// tile) and the colour added on the way. Used as page.evaluate(words).
module.exports = () => {
  const rgb = c => { const m = c.match(/-?[\d.]+/g); if (!m) return [0, 0, 0, 0]; const k = /^color\(/.test(c) ? 255 : 1; const v = m.map(Number); return [v[0] * k, v[1] * k, v[2] * k, v.length > 3 ? v[3] : 1]; };
  window.wordsOnScreen = () => {
    const out = [], scr = document.querySelector('.screen.active'); if (!scr) return out;
    const walk = document.createTreeWalker(scr, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());){
      const s = n.nodeValue.trim(), el = n.parentElement;
      if (!/[\p{L}\p{N}]/u.test(s) || !el.offsetParent) continue;
      const cs = getComputedStyle(el); if (cs.visibility === 'hidden') continue;
      let op = 1, thru = 1; const add = [0, 0, 0];
      for (let e = el; e && e !== document.body; e = e.parentElement){
        const c = getComputedStyle(e), b = rgb(c.backgroundColor); op *= Number(c.opacity);
        if (e === scr) continue;
        if (c.backgroundImage !== 'none') thru = 0;
        for (let i = 0; i < 3; i++) add[i] += b[i] * b[3] * thru; thru *= 1 - b[3];
      }
      if (op < .2) continue;
      const range = document.createRange(); range.selectNodeContents(n);
      for (const r of range.getClientRects()) if (r.width > 5 && r.height > 5 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth)
        out.push({ s: s.replace(/\s+/g, ' ').slice(0, 26), l: r.left, t: r.top, r: r.right, b: r.bottom, color: rgb(cs.color), op, thru, add, size: parseFloat(cs.fontSize), bold: Number(cs.fontWeight) >= 700, id: el.id });
    }
    return out;
  };
};
