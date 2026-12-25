// For the page: how well the words on painted objects can be read. Answers,
// the reveal and the podium are painted on a canvas (see SKINS in
// index.html), so their background is not in the CSS: here the picture
// itself is read back under every line of text. Each line's colour is
// compared with the tenth of the picture behind it that is closest to it in
// brightness. Used as page.evaluate(ink), then inkOn(selector) in the page
// gives a list of { s, r (contrast), need, sel }.
module.exports = () => {
  const rgb = c => { const m = c.match(/-?[\d.]+/g); if (!m) return [0, 0, 0, 0]; const k = /^color\(/.test(c) ? 255 : 1, v = m.map(Number); return [v[0] * k, v[1] * k, v[2] * k, v.length > 3 ? v[3] : 1]; };
  const lum = (r, g, b) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
  const skin = el => { const c = el.firstElementChild; return c && c.classList.contains('skin') && c.width > 1 ? c : null; };
  // what lies under an object, from the CSS: its card, or the stage
  const under = el => {
    const layers = []; for (let n = el; n; n = n.parentElement){ const c = rgb(getComputedStyle(n).backgroundColor); if (c[3] > 0) layers.push(c); if (c[3] >= 1) break; }
    return layers.reverse().reduce((b, t) => [0, 1, 2].map(i => t[i] * t[3] + b[i] * (1 - t[3])), [0, 0, 0]);
  };
  window.skinOf = skin;
  window.inkOn = sel => {
    const out = [];
    for (const el of document.querySelectorAll(sel)){
      const cv = skin(el); if (!cv || !el.offsetParent) continue;
      const g = cv.getContext('2d'), b = cv.getBoundingClientRect(), kx = cv.width / b.width, ky = cv.height / b.height, base = under(el.parentElement), walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n; (n = walk.nextNode());){
        const p = n.parentElement, s = n.nodeValue.trim(); if (!/[\p{L}\p{N}]/u.test(s) || p.closest('.cut')) continue;      // (those have paper of their own: lib/cuts.js)
        const cs = getComputedStyle(p), color = rgb(cs.color); let op = color[3]; for (let e = p; e && e !== el.parentElement; e = e.parentElement) op *= Number(getComputedStyle(e).opacity);
        if (op < .2 || cs.visibility === 'hidden') continue;
        const range = document.createRange(), size = parseFloat(cs.fontSize), need = size >= 24 || (size >= 18.66 && Number(cs.fontWeight) >= 700) ? 3 : 4.5; range.selectNodeContents(n);
        for (const r of range.getClientRects()){
          if (r.width < 4 || r.height < 4) continue;
          // the whole line, then its two ends: a name can run off its plate
          const end = Math.min(r.width / 2, Math.max(6, r.width * .08)); let worst = Infinity, light = null;
          for (const [x0, wd] of [[r.left, r.width], [r.left, end], [r.right - end, end]]){
            const d = g.getImageData(Math.round((x0 - b.left) * kx), Math.round((r.top + r.height * .12 - b.top) * ky), Math.max(1, Math.round(wd * kx)), Math.max(1, Math.round(r.height * .76 * ky))).data, ls = []; let R = 0, G = 0, B = 0, k = 0;
            for (let i = 0; i < d.length; i += 8){ const a = d[i + 3] / 255, x = d[i] * a + base[0] * (1 - a), y = d[i + 1] * a + base[1] * (1 - a), z = d[i + 2] * a + base[2] * (1 - a); ls.push(lum(x, y, z)); R += x; G += y; B += z; k++; }
            ls.sort((p, q) => p - q);
            const text = lum(color[0] * op + R / k * (1 - op), color[1] * op + G / k * (1 - op), color[2] * op + B / k * (1 - op)); if (light === null) light = text > ls[ls.length >> 1];
            const near = light ? ls[Math.floor(ls.length * .9)] : ls[Math.floor(ls.length * .1)], c = (text + .05) / (near + .05); worst = Math.min(worst, light ? c : 1 / c);
          }
          out.push({ sel: p.className && typeof p.className === 'string' ? '.' + p.className.split(' ')[0] : '.' + el.classList[0], text: s.replace(/\s+/g, ' ').slice(0, 24), r: Math.round(worst * 100) / 100, need });
        }
      }
    }
    return out;
  };
};
