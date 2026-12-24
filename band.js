/* ════════════════ THE BAND ════════════════════════════════════════════════
   Every theme has its own band and its own tunes, and the band plays the
   game: a song while people arrive, a quiet pulse that tightens as the time
   runs out, a hush before the answer, a flourish when it's shown, the song
   again over the standings, a chase for the last lap and a finale for the
   winner.

   The tunes are written out as scores (TUNES, further down): chords, tunes,
   bass lines, rhythms. The instruments are worked out from scratch, like all
   sound here, so there is nothing to download. The band records a few bars
   at a time, much faster than they sound and away from the screen's own
   work, and the recordings are played back to back: nothing that happens on
   the screen can make the music stumble.
   ═══════════════════════════════════════════════════════════════════════ */
"use strict";
// This file is read twice: by the page, and by the tape room (see room), a
// worker that has nothing else, so what little it borrows is repeated here
{
const TAU = Math.PI * 2, clamp01 = x => Math.max(0, Math.min(1, x)), lerp = (a, b, t) => a + (b - a) * t, sceneRand = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;
self.Band = {
  TUNES: {}, GROOVES: {}, PLAY: {}, HIT: {}, CUES: {}, PRE: .04, rate: 44100, bufs: new Map(), get ctx(){ return SFX.ctx; },
  hz: m => 440 * 2 ** ((m - 69) / 12),
  PC: { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 },
  CH: { '': '0 4 7', m: '0 3 7', 5: '0 7', 6: '0 4 7 9', m6: '0 3 7 9', 69: '0 4 7 9 14', 7: '0 4 7 10', M7: '0 4 7 11', m7: '0 3 7 10', mM7: '0 3 7 11', 9: '0 4 7 10 14', M9: '0 4 7 11 14', m9: '0 3 7 10 14', m11: '0 3 7 10 14 17', 13: '0 4 7 10 14 21', '7b9': '0 4 7 10 13', '7#9': '0 4 7 10 15', '7b13': '0 4 7 10 20', alt: '0 4 10 13 20', h: '0 3 6 10', o: '0 3 6 9', dim: '0 3 6', '+': '0 4 8', '7+': '0 4 8 10', sus: '0 5 7', sus2: '0 2 7', '7sus': '0 5 7 10', '9sus': '0 5 7 10 14', add9: '0 4 7 14', madd9: '0 3 7 14', 'M7#11': '0 4 7 11 18', 'add#11': '0 4 7 18' },

  // ── Reading a score ──
  // "e5.4 g.2 a ~.2 | -.4": a pitch, its octave (kept from the note before)
  // and its length in steps (kept too). ~ holds the note on, - is a rest.
  // After it: ' short, > strong, _ slides up from the note before, * a quick
  // step up into it, ^ falls away at the end
  line(str){
    const out = []; let oct = 4, len = 4, t = 0;
    for (const tok of str.replace(/\|/g, ' ').trim().split(/\s+/)){
      const m = /^(?:([a-g])([#b]?)(\d?)|([-~]))(?:\.(\d+)(?:\/(\d))?)?([>'_*^!]*)$/.exec(tok); if (!m){ this.wrong = 'note ' + tok; continue; }
      if (m[5]) len = m[5] / (m[6] || 1);
      if (m[4] === '~'){ if (out.length) out[out.length - 1].d += len; } else if (!m[4]){ if (m[3]) oct = +m[3]; out.push({ t, d: len, m: 12 * (oct + 1) + this.PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0), x: m[7] || '' }); }
      t += len;
    }
    out.len = t; return out;
  },
  chord(s){
    const m = /^([A-G])([#b]?)([^/]*)(?:\/([A-G])([#b]?))?$/.exec(s), pc = (l, a) => (this.PC[l.toLowerCase()] + (a === '#' ? 1 : a === 'b' ? 11 : 0)) % 12, q = m && this.CH[m[3]]; if (!q){ this.wrong = 'chord ' + s; return this.chord('C'); }
    const root = pc(m[1], m[2]); return { sym: s, root, bass: m[4] ? pc(m[4], m[5]) : root, iv: q.split(' ').map(Number) };
  },
  chords([beats, div], str){
    const B = beats * div, bars = str.split('|').map(s => s.trim()), out = []; bars.forEach((b, i) => { if (b === '%') bars[i] = bars[i - 1]; });
    bars.forEach((b, i) => { const c = b.split(/\s+/); let t = i * B; for (const x of c){ const [s, n] = x.split(':'), d = n ? n * div : B / c.length; out.push({ t, d, ...this.chord(s) }); t += d; } });
    out.len = bars.length * B; return out;
  },
  // the notes of a chord, close together and as near as can be to where the hands already are
  hands(c, lo, hi, prev, n = 4, bare, plain){
    let iv = c.iv.slice(); if (plain){ iv = iv.filter(i => i < 12); if (iv.includes(11) || iv.length > 3) iv = iv.filter(i => i !== 0); } else if (bare && iv.length > 3) iv = iv.filter(i => i !== 0); if (iv.length > n) iv = iv.filter(i => i !== 7); while (iv.length > n) iv.splice(iv.indexOf(0) >= 0 ? iv.indexOf(0) : 0, 1);
    const pcs = [...new Set(iv.map(i => (c.root + i) % 12))].sort((a, b) => a - b); let best = null, cost = 1e9;
    for (let p = lo; p < lo + 13; p++){ const k = pcs.indexOf(p % 12); if (k < 0) continue; const v = [p]; for (let j = 1; j < pcs.length; j++){ const w = pcs[(k + j) % pcs.length]; let q = v[j - 1] + 1; while (q % 12 !== w) q++; v.push(q); } const mid = v.reduce((a, b) => a + b) / v.length; let e = prev ? v.reduce((a, q) => a + Math.min(...prev.map(r => Math.abs(r - q))), 0) + Math.abs(mid - (lo + hi) / 2) * .35 : Math.abs(mid - (lo + hi) / 2) * 2; e += Math.max(0, v[v.length - 1] - hi) * 4; for (let j = 1; j < v.length; j++) if (v[j] - v[j - 1] < 2) e += 5; if (e < cost){ cost = e; best = v; } }
    return best;
  },
  LOUD: { X: 1, x: .78, o: .55, g: .3 },
  // One part of a tune, written out note by note, in steps
  part(T, name){
    const memo = T.memo || (T.memo = {}); if (memo[name]) return memo[name];
    let P = T.parts[name]; while (P.of){ const b = T.parts[P.of]; P = { ...b, ...P, of: b.of }; }
    const [beats, div] = P.bar || T.bar, B = beats * div, chs = this.chords(P.bar || T.bar, P.ch), len = chs.len, ev = [], at = t => { let i = 0; while (i < chs.length - 1 && chs[i + 1].t <= t) i++; return i; };
    for (const id in T.band){
      const s = P[id], o = (T.band[id][5] || {}); if (!s) continue; const up = (P.up || 0) + (o.up || 0), kind = s[0], bars = s.slice(1).split('|').map(x => x.trim()), cell = t => { const b = bars[Math.floor(t / B) % bars.length]; return b[t % B] || '.'; };
      if (kind === '='){                       // a bass line: which note of the chord, on which step
        const lo = o.lo || 28; let last = null; const reg = (pc, near) => { let m = lo + ((pc - lo) % 12 + 12) % 12; if (near !== undefined && Math.abs(m + 12 - near) < Math.abs(m - near) && m + 12 < lo + 16) m += 12; return m; };
        for (let t = 0; t < len; t++){ const x = cell(t); if (x === '-'){ if (last) last.d++; continue; } if (x === '.'){ last = null; continue; } const i = at(t), c = chs[i], n = chs[(i + 1) % chs.length], r = reg(c.bass), q = c.iv, has = (...v) => v.find(k => q.includes(k)), to = reg(n.bass, r), big = c.bass === c.root;
          const m = x === 'x' || x === '1' ? r : x === '8' ? r + 12 : x === '3' ? r + (big ? has(4, 3, 5, 2) || 4 : 3) : x === '5' ? r + (big ? has(7, 6, 8) || 7 : 7) : x === '6' ? r + 9 : x === '7' ? r + (big ? has(11, 10, 9) || 10 : 10) : x === '0' ? r + (big ? has(7, 6, 8) || 7 : 7) - 12 : x === '4' ? r + 5 : x === '2' ? r + 2 : x === 'a' ? to - 1 : x === 'A' ? to + 1 : x === 'q' ? to - 2 : x === 'n' ? to : null; if (m === null){ this.wrong = 'bass ' + x; continue; } last = { c: id, t, d: 1, m: m + up, v: x === 'x' ? .3 : t % B === 0 ? .9 : .78, x: x === 'x' ? '!' : '' }; ev.push(last); }
      } else if (kind === 'w'){                // a walking bass, a note a beat
        const lo = o.lo || 28; let prev = null; for (let t = 0; t < len; t += div){ const i = at(t), c = chs[i], n = chs[(i + 1) % chs.length], k = Math.round((t - c.t) / div), left = Math.round((c.t + c.d - t) / div), put = pc => { let m = lo + ((pc - lo) % 12 + 12) % 12; if (prev !== null && Math.abs(m + 12 - prev) < Math.abs(m - prev) && m < lo + 5) m += 12; return m; }; let m; const r = put(c.bass), third = c.iv.includes(3) ? 3 : 4, fifth = c.iv.includes(6) ? 6 : c.iv.includes(8) ? 8 : 7; if (k === 0) m = r; else if (left === 1){ const to = put(n.bass); m = Math.abs(to - 1 - prev) <= Math.abs(to + 1 - prev) && to - 1 !== prev ? to - 1 : to + 1; if (m === prev) m = to + (m < to ? 1 : -1); } else { const seq = (i + Math.floor(t / B)) % 3; m = r + (k === 1 ? [third, fifth, 2][seq] : [fifth, fifth - 12, third][seq]); if (m < lo - 3) m += 12; } prev = m; ev.push({ c: id, t, d: div * .96, m: m + up, v: k === 0 ? .9 : .78, x: '' }); const g = this.dice(T, t * 7 + 3); if (g > .82 && div === 3) ev.push({ c: id, t: t + 2, d: .7, m: m + up, v: .35, x: '!' }); }
      } else if (kind === '#' || kind === '%' || kind === '@'){
        const [lo, hi] = o.at || [55, 74], n = o.n || 4; let prev = null; const vs = chs.map((c, i) => prev = i && c.sym === chs[i - 1].sym ? prev : this.hands(c, lo, hi, prev, n, o.bare !== false, kind === '%' && !o.rich)), all = (i, t, d, v, x) => vs[i].forEach((m, j) => ev.push({ c: id, t, d, m: m + up, v, x: x || '', j, h: kind === '%' ? 2 : 1 }));
        if (o.open) vs.forEach((v, i) => { if (v.length > 3){ const w = v.slice(); w[w.length - 2] -= 12; vs[i] = w.sort((a, b) => a - b); } });
        if (kind === '%'){ for (let i = 0; i < chs.length; i++){ let d = chs[i].d; const i0 = i; while (i + 1 < chs.length && chs[i + 1].sym === chs[i].sym && d < B * 2) d += chs[++i].d; all(i0, chs[i0].t, d * .98, .7); } }
        else if (kind === '#'){ let run = null; for (let t = 0; t <= len; t++){ const x = t < len ? cell(t) : '.'; if (x === '-' && run){ run.d++; continue; } if (run){ all(run.i, run.t, run.d, run.v, run.x); run = null; } if (t < len && x !== '.' && x !== '-') run = { i: at(t + (x === 'n' ? B : 0)), t, d: 1, v: this.LOUD[x] || .7, x: x === 'g' ? '!' : '' }; } }
        else { let last = null; for (let t = 0; t < len; t++){ const x = cell(t); if (x === '-'){ if (last) last.d++; continue; } if (x === '.'){ last = null; continue; } const v = vs[at(t)], k = parseInt(x, 36); last = { c: id, t, d: 1, m: v[k % v.length] + 12 * Math.floor(k / v.length) + up, v: t % B === 0 ? .85 : t % div === 0 ? .72 : .6, x: '' }; ev.push(last); } }
      } else { const l = this.line(s); if (l.len !== len) this.wrong = `${name}.${id}: ${l.len} steps, not ${len}`; let from = null; for (const n of l){ ev.push({ c: id, t: n.t, d: n.x.includes("'") ? Math.min(n.d, div * .5) * .8 : n.d * (o.leg || .94), m: n.m + up, v: n.x.includes('>') ? 1 : n.x.includes('!') ? .4 : n.t % div === 0 ? .82 : .74, x: n.x, h: 0, from: n.x.includes('_') ? from : null }); from = n.m + up; } }
    }
    // nobody may rub: a note of a chord makes way for a tune that lies right beside it, and a held chord for one that is struck
    const rubs = (a, b) => { const d = Math.abs(b.m - a.m); return (d === 1 || (d === 13 && b.m > a.m)) && Math.min(a.t + a.d, b.t + b.d) - Math.max(a.t, b.t) >= 1.5; }, long = ev.filter(e => e.h !== undefined && e.d >= 1.5); for (let i = ev.length - 1; i >= 0; i--) if (ev[i].h && long.some(b => (b.h || 0) < ev[i].h && rubs(ev[i], b))) ev.splice(i, 1);
    // the drums: a line for each thing that is struck; the last bar may be a fill
    if (P.dr){ const G = n => (T.grooves && T.grooves[n]) || this.GROOVES[n]; P.dr.split('+').forEach(n => { const g = G(n), fill = P.fill && n === P.dr.split('+')[0] ? G(P.fill) : null; if (!g){ this.wrong = 'groove ' + n; return; } for (const b of new Set([...Object.keys(g), ...Object.keys(fill || {})])) for (let i = 0; i < len / B; i++){ const src = fill && i === len / B - 1 ? fill : g, bars = src[b] && src[b].split('|'); if (!bars) continue; const p = bars[i % bars.length]; for (let k = 0; k < p.length; k++){ const v = this.LOUD[p[k]]; if (v) ev.push({ c: 'dr', t: i * B + k * B / p.length, d: 1, m: b, v }); } } }); if (P.crash) ev.push({ c: 'dr', t: 0, d: 1, m: 'z', v: .8 }); }
    // some players come up, or fade, in the course of a part
    if (P.swell) for (const e of ev){ const w = P.swell[e.c === 'dr' ? 'dr.' + e.m : e.c]; if (w) e.v *= w[0] + (w[1] - w[0]) * e.t / len; }
    ev.sort((a, b) => a.t - b.t); return memo[name] = { ev, len, B, beats, div, chs, gain: P.gain || {} };
  },
  dice(T, n){ const x = Math.sin(n * 127.1 + (T.seed || 1) * 311.7) * 43758.5453; return x - Math.floor(x); },
  // Some bars of a part, in seconds, played by people: never quite on the grid.
  // only/not: who plays (drums as dr.k), swell: from how loud to how loud
  take(T, name, { from = 0, to, spb = 60 / T.bpm, at = 0, gain = 1, only, not, up = 0, swell, tail } = {}){
    const p = this.part(T, name), { div } = p, st = spb / div, a = from * p.B, b = to === undefined ? p.len : Math.min(p.len, to * p.B), sw = (T.swing || 0) * st, ev = [], in_ = (list, e, id) => list.includes(e.c) || list.includes(id); this.takes = (this.takes || 0) + 1;
    for (const e of p.ev){
      const id = e.c === 'dr' ? 'dr.' + e.m : e.c; if (e.t < a - .001 || e.t >= b - .001 || (only && !in_(only, e, id)) || (not && in_(not, e, id))) continue;
      const conf = T.band[e.c], o = (conf && conf[5]) || {}, k = e.t - a, odd = Number.isInteger(e.t) && e.t % 2 === 1 && div === 4, n = (this.takes * 53 + e.t * 17 + (e.j || 0) * 5) % 9973, off = (this.dice(T, n) - .5) * (e.c === 'dr' ? .004 : (o.loose === undefined ? .009 : o.loose)), g = gain * (swell ? lerp(swell[0], swell[1], k / (b - a)) : 1) * (p.gain[e.c] === undefined ? 1 : p.gain[e.c]);
      ev.push({ ...e, m: e.c === 'dr' ? e.m : e.m + up, t: Math.max(0, k * st + (odd ? sw : 0) + off + (o.lay || 0)), d: Math.max(.03, Math.min(e.d * st, (b - e.t) * st + (tail || T.tail || 2.4) - .4)), v: Math.min(1.1, e.v * (.93 + .14 * this.dice(T, n + 1))) * g, from: e.from === null || e.from === undefined ? null : e.from + up });
    }
    return { at, spb, st: st * div / 4, len: (b - a) * st, tail, ev, chords: p.chs.filter(c => c.t < b && c.t + c.d > a).map(c => ({ t: Math.max(0, c.t - a) * st, d: c.d * st, c })) };
  },

  // ── The studio ──
  smp(key, make){ let d = this.bufs.get(key); if (!d) this.bufs.set(key, d = make()); return d; },
  disc(key, make){ let b = this.bufs.get('disc' + key); if (b) return b; const d = this.smp(key, make), ch = Array.isArray(d) ? d : [d]; b = this.ctx.createBuffer(ch.length, ch[0].length, this.rate); ch.forEach((x, i) => b.getChannelData(i).set(x)); this.bufs.set('disc' + key, b); return b; },
  // the room they play in: a few first echoes off the walls, then a tail that grows dull as it dies
  hall([secs, dull = 2.4, first = .012]){
    return this.disc('hall' + [secs, dull, first], () => [0, 1].map(ch => {
      const R = this.rate, n = Math.ceil(secs * 1.1 * R), d = new Float32Array(n), p = Math.floor(first * R * (1 + ch * .13)); let lp = 0, r = sceneRand(71 + ch * 9);
      for (let i = p; i < n; i++){ const u = (i - p) / R; lp += (r() * 2 - 1 - lp) * (.1 + .8 * Math.exp(-u * dull)); d[i] = lp * Math.exp(-6.9 * u / secs) * Math.min(1, .25 + u * 40); }
      for (let j = 0; j < 8; j++) d[Math.floor((first * .5 + .0031 + j * .0057 * (1 + r() * .5)) * R)] += (r() < .5 ? -1 : 1) * .9 / (1 + j * .6); return d;
    }));
  },
  bend(k){ const key = 'bend' + k; if (this[key]) return this[key]; const c = new Float32Array(1025), n = Math.tanh(k); for (let i = 0; i < 1025; i++) c[i] = Math.tanh(k * (i / 512 - 1)) / n; return this[key] = c; },
  desk(c, T, take, secs){
    const D = { c, T, ch: {}, spb: take.spb || 60 / T.bpm, at: take.at }, out = D.out = c.createGain(), lo = c.createBiquadFilter(), hi = c.createBiquadFilter(), sh = c.createWaveShaper();
    lo.type = 'highpass'; lo.frequency.value = 32; hi.type = 'highshelf'; hi.frequency.value = 6500; hi.gain.value = T.air || 0; sh.curve = this.bend(1.15); out.gain.value = T.gain || 1; out.connect(lo).connect(hi).connect(sh).connect(c.destination);
    // everything that makes way for the bass drum
    D.duck = c.createGain(); D.duck.connect(out); if (T.pump) for (const e of take.ev) if (e.c === 'dr' && e.m === 'k'){ const t = e.t + this.PRE; D.duck.gain.setTargetAtTime(1 - T.pump * e.v, t, .006); D.duck.gain.setTargetAtTime(1, t + .06, .075); }
    const wet = c.createConvolver(), wc = c.createBiquadFilter(), wg = c.createGain(); wet.buffer = this.hall(T.room || [1.6]); wc.type = 'highpass'; wc.frequency.value = 190; wg.gain.value = 1; wc.connect(wet).connect(wg).connect(out); D.wet = wc;
    if (T.echo){ const [beats, fb, top = 3200] = T.echo, a = c.createDelay(2), b = c.createDelay(2), f = c.createBiquadFilter(), g = c.createGain(), mk = v => { const p = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); if (p.pan) p.pan.value = v; return p; }, tm = Math.min(1.9, beats * D.spb); a.delayTime.value = b.delayTime.value = tm; f.type = 'lowpass'; f.frequency.value = top; g.gain.value = fb; D.echo = c.createGain(); D.echo.connect(f).connect(a); a.connect(mk(-.55)).connect(out); a.connect(b); b.connect(mk(.55)).connect(out); b.connect(g).connect(f); a.connect(wc); }
    return D;
  },
  // a slow to and fro that goes on from one recording to the next
  sway(D, rate, to, depth, turn = 0){ const c = D.c, o = c.createOscillator(), g = c.createGain(), ph = TAU * ((rate * (D.at - this.PRE) + turn) % 1), w = c.createPeriodicWave(new Float32Array([0, Math.sin(ph)]), new Float32Array([0, Math.cos(ph)]), { disableNormalization: true }); o.setPeriodicWave(w); o.frequency.value = rate; g.gain.value = depth; o.connect(g).connect(to); o.start(); },
  // a channel on the desk: tone, width, place in the room
  strip(D, id, conf){
    if (D.ch[id]) return D.ch[id]; const { c } = D, [inst, vol = .5, pan = 0, rev = 0, echo = 0, own = {}] = conf, p = this.PLAY[inst] || {}, o = { ...p.strip, ...own }, inp = c.createGain(); let x = inp;
    const to = n => { x.connect(n); return x = n; }, eq = (type, f, q, g) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; if (g) b.gain.value = g; return to(b); };
    if (o.drive){ const pre = c.createGain(), s = c.createWaveShaper(); pre.gain.value = o.drive[0]; s.curve = this.bend(o.drive[1] || 2); to(pre); to(s); }
    for (const [f, g, q = 1] of [...((p.strip || {}).eq || []), ...(own.eq || [])]) eq('peaking', f, q, g);
    if (o.cut) eq('highpass', o.cut, .7); if (o.top) eq('lowpass', o.top, .7);
    if (o.wah){ const [beats, hz, oct, q = 2.2] = o.wah, f = c.createBiquadFilter(), dry = c.createGain(), mix = c.createGain(); f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = q; this.sway(D, 1 / (beats * D.spb), f.detune, oct * 600, -.25); dry.gain.value = .3; x.connect(f).connect(mix); x.connect(dry).connect(mix); x = mix; }
    if (o.sweep){ const [bars, hz, oct, q = 1.2, turn = -.25] = o.sweep, f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = hz; f.Q.value = q; this.sway(D, 1 / (bars * D.T.bar[0] * D.spb), f.detune, oct * 600, turn); to(f); }
    if (o.trem){ const [rate, depth, wide] = o.trem; if (wide && c.createStereoPanner){ const pn = c.createStereoPanner(); this.sway(D, rate, pn.pan, depth); to(pn); } else { const g = c.createGain(); g.gain.value = 1 - depth / 2; this.sway(D, rate, g.gain, depth / 2); to(g); } }
    if (o.wide){ const mix = c.createGain(), dry = c.createGain(); dry.gain.value = 1 - o.wide * .35; x.connect(dry).connect(mix); [[.011, .53, -1], [.0163, .71, 1]].forEach(([dt, rate, side]) => { const d = c.createDelay(.06), g = c.createGain(), pn = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); d.delayTime.value = dt; this.sway(D, rate, d.delayTime, .0021); g.gain.value = o.wide * .7; if (pn.pan) pn.pan.value = side * .95; x.connect(d).connect(g).connect(pn).connect(mix); }); x = mix; }
    const g = c.createGain(); g.gain.value = vol; to(g); if (c.createStereoPanner && pan){ const pn = c.createStereoPanner(); pn.pan.value = pan; to(pn); }
    x.connect(o.duck ? D.duck : D.out); const send = (v, n) => { if (!v || !n) return; const s = c.createGain(); s.gain.value = v; (o.pre ? inp : x).connect(s).connect(n); }; send(rev, D.wet); send(echo, D.echo);
    return D.ch[id] = inp;
  },
  // ── The tape room ──
  // a tape for every player, as long as the take and its echo
  track(D, id, inst){ return D.ch[id] || (D.ch[id] = { inst, p: this.PLAY[inst] || {} }); },
  hiss(){ return this.hissed || (this.hissed = (() => { const n = 1 << 16, d = new Float32Array(n), r = sceneRand(5); for (let i = 0; i < n; i++) d[i] = r() * 2 - 1; return d; })()); },
  // One turn of a wave, with only the overtones that stay below the ceiling
  turn(w, f){
    const oct = Math.max(0, Math.ceil(Math.log2(f / 55))), H = Math.floor(17000 / (55 * 2 ** oct)), key = 'turn' + w + oct; let d = this.bufs.get(key); if (d) return d;
    const N = 2048, duty = typeof w === 'string' && w[0] === 'p' ? w.slice(1) / 100 : 0, a = k => typeof w !== 'string' ? w[k - 1] || 0 : duty ? Math.sin(Math.PI * k * duty) / k : w === 'square' ? (k % 2) / k : w === 'triangle' ? (k % 2) * (k % 4 === 1 ? 1 : -1) / (k * k) : 1 / k; d = new Float32Array(N + 1);
    for (let k = 1; k <= Math.min(H, typeof w === 'string' ? 400 : w.length); k++){ const v = a(k); if (!v) continue; const th = TAU * k / N, c = 2 * Math.cos(th); let y1 = duty ? 1 : 0, y2 = duty ? Math.cos(th) : -Math.sin(th); for (let i = 0; i < N; i++){ d[i] += v * y1; const y = c * y1 - y2; y2 = y1; y1 = y; } }
    let e = 0; for (let i = 0; i < N; i++) e += d[i] * d[i]; e = .5 / Math.sqrt(e / N); for (let i = 0; i < N; i++) d[i] *= e; d[N] = d[0]; this.bufs.set(key, d); return d;
  },
  // The bare tone of an instrument at one pitch, a loop: one player a few
  // turns long, a whole section a second and a half, spread from left to right
  tone(name, p, m){
    const key = 'tone' + name + m; let o = this.bufs.get(key); if (o) return o; const R = this.rate, f = this.hz(m + (p.up || 0)), n = p.n || 1, r = sceneRand(m * 77 + 5), lay = p.w2 ? [[p.w, f, 1], [p.w2, f * 2 ** ((p.w2up || 0) / 12), p.w2v || .5]] : [[p.w, f, 1]];
    if (n === 1){ const lo = Math.min(...lay.map(l => l[1])), P = R / lo; let K = 1, best = 9; for (let k = 2; k < 60; k++){ const x = Math.abs(k * P - Math.round(k * P)) / k; if (k * P > 700 && x < best){ best = x; K = k; } } const N = Math.round(K * P), d = new Float32Array(N + 2); for (const [w, q, v] of lay){ const t = this.turn(w, q), st = Math.round(q / lo) * K / N * 2048; let x = 0; for (let i = 0; i < N; i++){ const j = x | 0; d[i] += (t[j] + (t[j + 1] - t[j]) * (x - j)) * v; x += st; if (x >= 2048) x -= 2048; } } d[N] = d[0]; d[N + 1] = d[1]; o = { ch: [d], N, k: lo * N / (K * R) }; }
    else { const N = Math.floor(R * 1.5), X = Math.floor(R * .16), ch = [new Float32Array(N + X), new Float32Array(N + X)]; for (const [w, q, v] of lay) for (let i = 0; i < n; i++){ const t = this.turn(w, q), st = q * 2 ** (((i / (n - 1) * 2 - 1) * (p.det || 8) + (r() - .5) * 3) / 1200) / R * 2048, u = n === 2 ? (i ? .7 : -.7) : ((i * 2) % n + (i * 2 >= n && n % 2 === 0 ? 1 : 0)) / (n - 1) * 2 - 1, gl = v * Math.sqrt((1 - u * .96) / 2 / n) * 1.41, gr = v * Math.sqrt((1 + u * .96) / 2 / n) * 1.41, [L, Q] = ch; let x = r() * 2048; for (let k = 0; k < N + X; k++){ const j = x | 0, y = t[j] + (t[j + 1] - t[j]) * (x - j); L[k] += y * gl; Q[k] += y * gr; x += st; if (x >= 2048) x -= 2048; } } o = { ch: ch.map(d => { const z = new Float32Array(N + 2); for (let i = 0; i < N; i++) z[i] = d[i]; for (let i = 0; i < X; i++){ const u = i / X; z[i] = d[i] * Math.sin(u * Math.PI / 2) + d[N + i] * Math.cos(u * Math.PI / 2); } z[N] = z[0]; z[N + 1] = z[1]; return z; }), N, k: 1 }; }
    this.bufs.set(key, o); return o;
  },
  // Anything bowed, blown or held: that tone through a filter which opens with
  // the note, with breath, vibrato and the little slides people make
  sing(D, S, e, p){
    const R = this.rate, T = this.tone(S.inst, p, e.m), two = T.ch.length > 1, N = T.N, fall = e.x.includes('^'), rel = fall ? .26 : p.r || .1, i0 = Math.max(0, Math.round((e.t + this.PRE) * R)), len = D.n, n = Math.min(len - i0, Math.ceil((e.d + rel * 1.8) * R)), rnd = this.rnd, B = 32, f = this.hz(e.m + (p.up || 0)), A = Math.min(p.a || .008, e.d * .85), s1 = p.s === undefined ? .8 : p.s, Dc = p.d || .2, V = e.v * (e.x.includes('!') ? .5 : 1) * (p.v || 1);
    if (!S.tape){ S.tape = new Float32Array(len); if (two) S.tape2 = new Float32Array(len); } const outs = two ? [S.tape, S.tape2] : [S.tape], buf = this.scrap || (this.scrap = [new Float32Array(B), new Float32Array(B)]), loud = u => u < A ? u / A : s1 + (1 - s1) * Math.exp((A - u) * 3 / Dc), end = loud(e.d), gl = e.from ? (e.from - e.m) * 100 : 0, gt = Math.min(e.d * .6, p.gl || .08), scoop = e.x.includes('*') ? -100 : p.scoop ? -p.scoop * (.6 + .8 * rnd()) : 0, grace = e.x.includes('*'), vb = p.vib && e.d > p.vib[2] + .1 ? p.vib : null, vr = vb ? TAU * vb[0] * (.94 + .12 * rnd()) : 0, vp = rnd() * .8;
    const L = p.lp, op = .5 + .62 * e.v, cl = L ? x => Math.max(L[5], Math.min(L[6], x)) : null, c0 = L && cl(f * L[0]), c1 = L && cl(f * L[1] * op), c2 = L && cl(f * L[2] * op), Q = L ? 1 / (L[7] || .7) : 1, st = [[0, 0, 0, 0], [0, 0, 0, 0]], air = p.air, hiss = air && this.hiss(), af = air ? Math.min(9000, air[1] < 20 ? f * air[1] : air[1]) : 0, ag = air ? Math.tan(Math.PI * af / R) : 0, ak = air ? 1 / air[2] : 1, a1 = 1 / (1 + ag * (ag + ak)), a2 = ag * a1, a3 = ag * a2; let g0 = 0, pos = two ? rnd() * N : 0, h = Math.floor(rnd() * 60000), n1 = 0, n2 = 0;
    for (let i = 0; i < n; i += B){
      const u = i / R, u1 = (i + B) / R, m = Math.min(B, n - i), vd = vb ? clamp01((u - vb[2]) / .22) * Math.sin(vr * u + vp) : 0; let g = (u1 <= e.d ? loud(u1) : end * Math.exp((e.d - u1) * 4 / rel)) * V; if (vb && vb[3]) g *= 1 + vb[3] * vd;
      let cents = vb ? vb[1] * vd : 0; if (scoop) cents += grace ? (u < .055 ? scoop : u < .085 ? scoop * (1 - (u - .055) / .03) : 0) : u < .055 ? scoop * (1 - u / .055) : 0; if (gl && u < gt) cents += gl * (1 - u / gt); if (fall && u > e.d - .02) cents -= 700 * Math.min(1, (u - e.d + .02) / (rel + .02)); const rate = T.k * (cents ? 2 ** (cents / 1200) : 1); let end1 = pos;
      for (let c = 0; c < outs.length; c++){ const src = T.ch[c], b = buf[c]; let x = pos; for (let k = 0; k < m; k++){ const j = x | 0; b[k] = src[j] + (src[j + 1] - src[j]) * (x - j); x += rate; if (x >= N) x -= N; } end1 = x; } pos = end1;
      if (air){ const lvl = air[0] * (1 + (air[3] || 0) * Math.exp(-u * 32)) * 3; for (let k = 0; k < m; k++){ h = (h + 1) & 65535; const v3 = hiss[h] - n2, v1 = a1 * n1 + a2 * v3, v2 = n2 + a2 * n1 + a3 * v3; n1 = 2 * v1 - n1; n2 = 2 * v2 - n2; const y = v1 * ak * lvl; buf[0][k] += y; if (two) buf[1][k] += y; } }
      if (L){ const fc = u < L[3] ? c0 + (c1 - c0) * u / L[3] : c2 + (c1 - c2) * Math.exp((L[3] - u) * 3 / L[4]); for (let z = 0; z < (p.steep ? 2 : 1); z++){ const q = Math.tan(Math.PI * Math.min(fc * (z ? 1.2 : 1), R * .45) / R), k2 = z ? 1.6 : Q, b1 = 1 / (1 + q * (q + k2)), b2 = q * b1, b3 = q * b2; for (let c = 0; c < outs.length; c++){ const b = buf[c], w = st[c]; let i1 = w[z * 2], i2 = w[z * 2 + 1]; for (let k = 0; k < m; k++){ const v3 = b[k] - i2, v1 = b1 * i1 + b2 * v3, v2 = i2 + b2 * i1 + b3 * v3; i1 = 2 * v1 - i1; i2 = 2 * v2 - i2; b[k] = v2; } w[z * 2] = i1; w[z * 2 + 1] = i2; } } }
      const dg = (g - g0) / B; for (let c = 0; c < outs.length; c++){ const o = outs[c], b = buf[c]; let y = g0; for (let k = 0; k < m; k++){ o[i0 + i + k] += b[k] * y; y += dg; } } g0 = g;
    }
  },
  // Anything plucked or struck: worked out once for each pitch, then laid down
  // note by note on the channel's own strip of tape
  tap(D, S, e, p){
    const near = p.step || 1, m0 = Math.round(e.m / near) * near, b = this.smp(S.inst + m0, () => p.make.call(this, this.hz(m0), m0)), ghost = e.x.includes('!'), rate = 2 ** ((e.m - m0) / 12), d = p.let ? Math.max(e.d, p.let) : ghost ? .035 : e.d, r = ghost ? .02 : p.r || .06, bent = e.from ? 2 ** ((e.from - e.m) / 12) : e.x.includes('*') ? .9439 : 1;
    this.lay1(D, S, b, e.t + (e.j && p.strum ? e.j * p.strum : 0), { v: e.v * (p.v || 1) * (ghost ? .7 : 1), rate, d, r, bent, held: e.from ? 0 : .05, slide: e.from ? Math.min(.09, e.d * .5) : .07, hz: p.soft ? p.soft[0] + p.soft[1] * e.v * e.v * (ghost ? .2 : 1) : 0 });
  },
  // the whole kit shares two strips: one spread from left to right, one for the room
  beat(D, e){
    const k = D.T.kit[e.m]; if (!k) return; const [name, vol = 1, pan = 0, rev = 0, rate = 1, echo = 0] = k, h = this.HIT[name]; if (!h){ this.wrong = 'drum ' + name; return; } const alt = h.alts ? Math.floor(this.rnd() * h.alts) : 0, b = this.smp(name + alt, () => h.make.call(this, alt)), S = this.track(D, 'dr'), n = D.n, o = { rate: rate * (1 + (this.rnd() - .5) * (h.loose === undefined ? .02 : h.loose)), d: 9, r: .02 }, v = (h.curve ? e.v ** h.curve : e.v) * (h.v || 1) * vol, an = (pan + 1) * Math.PI / 4; if (!S.tape2){ S.tape = new Float32Array(n); S.tape2 = new Float32Array(n); }
    this.lay1(D, S, b, e.t, { ...o, v: v * Math.cos(an) * 1.414, v2: v * Math.sin(an) * 1.414 }); if (rev) this.lay1(D, this.track(D, 'drw'), b, e.t, { ...o, v: v * rev }); if (echo) this.lay1(D, this.track(D, 'dre'), b, e.t, { ...o, v: v * echo });
  },
  lay1(D, S, b, t, { v, v2, rate, d, r, bent = 1, held = 0, slide = 0, hz = 0 }){
    const R = this.rate, out = S.tape || (S.tape = new Float32Array(D.n)), two = v2 === undefined ? null : S.tape2, src = b, i0 = Math.max(0, Math.round((t + this.PRE) * R)), n = Math.min(out.length - i0, Math.ceil((d + r * 2.6) * R)), off = Math.floor(d * R), q = Math.exp(-3 / (r * R)), top = src.length - 2, a = hz ? 1 - Math.exp(-TAU * hz / R) : 1, h0 = held * R, h1 = slide * R; let g = 1, p = 0, l = 0, l2 = 0;
    for (let i = 0; i < n; i++){ const k = p | 0; if (k > top) break; let x = src[k]; x += (src[k + 1] - x) * (p - k); if (hz){ l += a * (x - l); l2 += a * (l - l2); x = l2; } if (i > off){ g *= q; x *= g; } out[i0 + i] += x * v; if (two) two[i0 + i] += x * v2; p += bent !== 1 && i < h1 ? rate * (i < h0 ? bent : bent + (1 - bent) * (i - h0) / (h1 - h0)) : rate; }
  },
  DRUMS: { dr: ['', 1], drw: ['', 0, 0, 1, 0, { pre: 1 }], dre: ['', 0, 0, 0, 1, { pre: 1 }] },
  length(T, take){ return Math.ceil((this.PRE + take.len + (take.tail || T.tail || 2.4)) * this.rate); },
  // Everybody plays their notes onto their tape. gone: nobody is waiting for it any more
  async tapes(theme, take, gone, slice = 6){
    const T = this.TUNES[theme] || theme, D = { T, n: this.length(T, take), ch: {} }; let mark = performance.now(); this.rnd = sceneRand(Math.floor((take.at + 1) * 977) + (T.seed || 1));
    for (const e of take.ev){
      if (e.c === 'dr') this.beat(D, e); else { const S = this.track(D, e.c, T.band[e.c][0]), p = S.p; if (p.make) this.tap(D, S, e, p); else if (p.w) this.sing(D, S, e, p); else this.wrong = 'instrument ' + S.inst; }
      if (performance.now() - mark > slice){ await new Promise(r => setTimeout(r)); if (gone && gone()) return null; mark = performance.now(); }
    }
    return Object.entries(D.ch).filter(([, S]) => S.tape).map(([id, S]) => [id, S.tape2 ? [S.tape, S.tape2] : [S.tape]]);
  },
  // The tape room is a worker of its own, so the screen never waits for the
  // music. It works from this very file, and is sent each tune once.
  room(){
    if (this.away !== undefined) return this.away; this.away = null;
    try {
      const w = new Worker('band.js?v=' + Pack.mark('band.js')), jobs = new Map(), told = new Set(); let n = 0;
      w.onmessage = e => { const f = jobs.get(e.data.id); jobs.delete(e.data.id); if (f) f(e.data.tapes); }; w.onerror = e => { e.preventDefault && e.preventDefault(); this.away = null; jobs.forEach(f => f(null)); jobs.clear(); };
      this.away = {
        ask: (theme, take, job) => new Promise(res => {
          const id = ++n, T = told.has(theme) ? null : { ...this.TUNES[theme], memo: undefined }; told.add(theme); jobs.set(id, res); if (job) (job.asked = job.asked || []).push(id);
          w.postMessage({ id, theme, T, rate: this.rate, take: { at: take.at, len: take.len, tail: take.tail, ev: take.ev } });
        }),
        drop: ids => ids.forEach(id => { if (jobs.has(id)) w.postMessage({ drop: id }); })
      };
    } catch (e){}
    return this.away;
  },
  work(){
    const gone = new Set(), list = []; let busy = false;
    const next = async () => { if (busy) return; busy = true; while (list.length){ const { id, theme, rate, take } = list.shift(); this.rate = rate; if (this.kitOf !== theme){ this.kitOf = theme; this.bufs.clear(); } const t = gone.has(id) ? null : await this.tapes(theme, take, () => gone.has(id), 25); gone.delete(id); self.postMessage({ id, tapes: t }, t ? t.flatMap(([, ch]) => ch.map(x => x.buffer)) : []); } busy = false; };
    self.onmessage = e => { const d = e.data; if (d.drop) return gone.add(d.drop); if (d.T) this.TUNES[d.theme] = d.T; list.push(d); next(); };
  },
  // lets the page draw in between (a timer would do, but a tab in the background gets only one a second)
  rest(){ return new Promise(r => { const m = new MessageChannel(); m.port1.onmessage = () => { m.port1.close(); r(); }; m.port2.postMessage(0); }); },
  // Plays a take into a recording
  async roll(T, take, job){
    const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!OC) return null; const theme = Object.keys(this.TUNES).find(k => this.TUNES[k] === T), away = theme && this.room(), dead = () => job && job.dead;
    let tapes = away ? await away.ask(theme, take, job) : null; if (dead()) return null; if (!tapes) tapes = await this.tapes(theme || T, take, dead); if (!tapes || dead()) return null;
    // in small steps, so that the scenery never has to wait for the music
    const R = this.rate, c = new OC(2, this.length(T, take), R), D = this.desk(c, T, take); await this.rest(); let t0 = performance.now();
    for (const [id, ch] of tapes){ if (performance.now() - t0 > 4){ await this.rest(); if (dead()) return null; t0 = performance.now(); } const b = c.createBuffer(ch.length, ch[0].length, R), s = c.createBufferSource(); ch.forEach((x, i) => b.getChannelData(i).set(x)); s.buffer = b; s.connect(this.strip(D, id, this.DRUMS[id] || T.band[id])); s.start(0); }
    return new Promise(res => { c.oncomplete = e => res(e.renderedBuffer); const p = c.startRendering(); if (p && p.then) p.then(res, () => res(null)); });
  },

  // ── Making sounds, sample by sample ──
  // A struck thing rings in a handful of tones, each dying away at its own
  // pace: [how many times the note, loudness, seconds]
  ring(f, secs, tones, into){
    const R = this.rate, n = Math.ceil(secs * R), out = into || new Float32Array(n);
    for (const [r, a, dec, late = 0] of tones){ const w = TAU * f * r / R; if (w > 2.7) continue; const q = Math.exp(-6.9 / (dec * R)), k = 2 * Math.cos(w) * q, q2 = q * q, i0 = Math.floor(late * R), end = Math.min(out.length, i0 + Math.ceil(dec * R * 1.25)); let y1 = 0, y2 = -a * Math.sin(w) / q; for (let i = i0 + 1; i < end; i++){ const y = k * y1 - q2 * y2; out[i] += y; y2 = y1; y1 = y; } }
    return out;
  },
  // A plucked string: a scrap of noise running round a loop as long as the
  // note's wave, losing a little of its edge on every lap
  string(f, secs, { bright = .5, dec = 2, pick = .17, dull = .3, dark = 0, snap = .5, seed = 1, r2 = 0 } = {}){
    const R = this.rate, n = Math.ceil(secs * R), out = new Float32Array(n), P = R / f, late = dull + dark / (1 - dark), L = Math.max(2, Math.floor(P - late - .3)), fr = P - late - L, ap = (1 - fr) / (1 + fr), g = Math.exp(-6.9 * P / (dec * R)), buf = new Float32Array(L), r = sceneRand(Math.round(f * 7) + seed * 131), raw = new Float32Array(L);
    let a = 0, b = 0; const pk = Math.max(1, Math.floor(pick * L)); for (let i = 0; i < L; i++) raw[i] = (r() * 2 - 1) * snap + (i < pk ? i / pk : 1 - (i - pk) / (L - pk)) * (1 - snap) * 1.4;
    for (let j = 0; j < 2; j++) for (let i = 0; i < L; i++){ a += bright * (raw[i] - a); b += Math.min(1, bright * 1.5) * (a - b); buf[i] = b; } const cmb = buf.slice(); let mean = 0, top = 1e-6; for (let i = 0; i < L; i++){ buf[i] = cmb[i] - .85 * cmb[(i - pk + L) % L]; mean += buf[i] / L; } for (let i = 0; i < L; i++){ buf[i] -= mean; top = Math.max(top, Math.abs(buf[i])); } for (let i = 0; i < L; i++) buf[i] /= top;
    let i = 0, x1 = 0, ax = 0, ay = 0, lp = 0; for (let k = 0; k < n; k++){ const x = buf[i]; out[k] = x; const l0 = (1 - dull) * x + dull * x1; x1 = x; lp = dark ? lp * dark + l0 * (1 - dark) : l0; const y = ap * (lp - ay) + ax; ax = lp; ay = y; buf[i] = y * g; if (++i >= L) i = 0; }
    return out;
  },
  shape(d, fn){ const R = this.rate; for (let i = 0; i < d.length; i++) d[i] = fn(d[i], i / R, i); return d; },
  // noise through a pair of one-pole filters: only what lies between lo and hi, fading as env(t) says
  grit(secs, lo, hi, env, seed = 3){ const R = this.rate, n = Math.ceil(secs * R), d = new Float32Array(n), r = sceneRand(seed), a = 1 - Math.exp(-TAU * hi / R), b = 1 - Math.exp(-TAU * lo / R); let l = 0, l2 = 0, h = 0, h2 = 0; for (let i = 0; i < n; i++){ l += a * (r() * 2 - 1 - l); l2 += a * (l - l2); h += b * (l2 - h); const y = l2 - h; h2 += b * (y - h2); d[i] = (y - h2) * env(i / R); } return d; },
  sum(...l){ const n = Math.max(...l.map(x => x.length)), d = new Float32Array(n); for (const x of l) for (let i = 0; i < x.length; i++) d[i] += x[i]; return d; },
  thud(secs, f0, f1, fall, dec, drive = 0){ const R = this.rate, n = Math.ceil(secs * R), d = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++){ const t = i / R; ph += TAU * (f1 + (f0 - f1) * Math.exp(-t / fall)) / R; const e = Math.exp(-6.9 * t / dec) * Math.min(1, t * 900); d[i] = drive ? Math.tanh(Math.sin(ph) * e * drive) / Math.tanh(drive) : Math.sin(ph) * e; } return d; },
  peak(d, to = .9){ let m = 1e-6; for (const x of d) m = Math.max(m, Math.abs(x)); for (let i = 0; i < d.length; i++) d[i] *= to / m; const k = Math.min(d.length, 400); for (let i = 0; i < k; i++) d[d.length - 1 - i] *= i / k; return d; },
};
{
  const B = Band, P = B.PLAY, H = B.HIT, e = (k, d) => t => Math.exp(-6.9 * t / d) * k;
  // ── Held notes ──
  // w: the wave (its overtones, or a pulse p25), n and det: how many play and how far apart, a d s r: loudness, lp: how the tone opens and closes
  Object.assign(P, {
    strings: { w: 'sawtooth', n: 5, det: 13, a: .13, s: .92, d: .6, r: .42, lp: [2.2, 5.5, 4.6, .16, .6, 700, 4600], vib: [5.4, 6, .22], v: 0.202, strip: { cut: 170, eq: [[320, -2.5, .9], [2600, 2, .8]] } },
    violin: { w: 'sawtooth', n: 2, det: 5, a: .07, s: .9, d: .4, r: .2, scoop: 18, lp: [3, 7, 5.6, .09, .4, 1100, 5600], vib: [5.7, 17, .16, .08], v: 0.169, strip: { cut: 220, wide: .3, eq: [[480, 2, 1.2], [1150, -3, 1], [3000, 3, .9]] } },
    cello: { w: 'sawtooth', n: 2, det: 4, a: .08, s: .92, d: .4, r: .24, scoop: 20, lp: [2.4, 8, 6, .1, .5, 500, 2700], vib: [5.2, 14, .2, .06], v: 0.208, strip: { cut: 70, wide: .25, eq: [[230, 2.5, 1], [600, -2, 1], [1500, 2.5, 1]] } },
    spic: { w: 'sawtooth', n: 4, det: 11, a: .006, s: .12, d: .16, r: .09, lp: [6, 8, 3, .01, .12, 900, 5200], v: 0.741, strip: { cut: 170, eq: [[2400, 2, .8]] } },
    tremolo: { w: 'sawtooth', n: 4, det: 13, a: .18, s: 1, r: .4, lp: [2, 5, 5, .4, .6, 700, 4200], v: 0.246, strip: { cut: 170, trem: [11.3, .62] } },
    brass: { w: 'sawtooth', n: 3, det: 9, a: .022, s: .8, d: .22, r: .075, scoop: 40, lp: [1.4, 8.5, 5, .045, .3, 450, 7600, .9], vib: [5.4, 9, .32], v: 0.177, strip: { cut: 160, eq: [[430, -1.5, 1], [1300, 2.5, .8], [3200, 2.5, .8]] } },
    horns: { w: 'sawtooth', n: 3, det: 7, a: .04, s: .85, d: .3, r: .13, scoop: 28, lp: [1.2, 5, 3.4, .07, .4, 300, 3300, .8], vib: [5, 7, .4], v: 0.167, strip: { cut: 110, eq: [[520, 2.5, .9]] } },
    trumpet: { w: 'sawtooth', n: 1, a: .022, s: .86, d: .2, r: .07, scoop: 46, lp: [1.5, 9, 5.6, .04, .25, 700, 7800, .9], vib: [5.5, 17, .26, .05], air: [.018, 3000, .8, 3], v: 0.135, strip: { cut: 240, eq: [[1250, 3.5, .8], [2900, 2.5, .9]] } },
    mute: { w: 'sawtooth', n: 1, a: .032, s: .9, d: .3, r: .09, scoop: 55, lp: [2, 10, 8, .05, .3, 1500, 5200, .8], vib: [5.2, 19, .24, .07], air: [.03, 2600, .9, 2], v: 0.146, strip: { cut: 420, top: 5200, eq: [[640, -7, 1], [1950, 9, 1.5], [3300, 4, 2]] } },
    sax: { w: [1, .78, .86, .5, .42, .3, .26, .2, .15, .12, .1, .08, .06, .05, .04], n: 1, a: .034, s: .9, d: .3, r: .09, scoop: 70, lp: [1.5, 7, 5, .06, .3, 700, 3800, .9], vib: [5.1, 21, .25, .06], air: [.05, 1900, .7, 2], v: 0.0365, strip: { drive: [1.6, 1.8], cut: 130, eq: [[560, 4, 1.4], [1250, 3, 1.4], [2600, 3, 1.3]] } },
    clarinet: { w: [1, .03, .62, .05, .36, .07, .2, .07, .1, .05, .06, .03, .03], n: 1, a: .042, s: .92, d: .3, r: .09, lp: [2, 7, 5.5, .07, .4, 700, 3600], vib: [4.8, 7, .4, .03], air: [.022, 1700, .7, 1], v: 0.16, strip: { cut: 120, eq: [[1500, 2, 1]] } },
    bassoon: { w: [.55, 1, .9, .55, .34, .3, .24, .14, .1, .07, .06, .05], n: 1, a: .03, s: .86, d: .25, r: .08, scoop: 14, lp: [2, 8, 6, .05, .3, 500, 2800], vib: [5, 9, .35], air: [.015, 1500, .7, 1], v: 0.171, strip: { cut: 65, eq: [[470, 5.5, 1.6], [1150, 3, 1.6]] } },
    oboe: { w: [.5, .8, 1, .7, .42, .3, .2, .16, .12, .08, .05], n: 1, a: .04, s: .9, d: .3, r: .09, lp: [2, 6, 5, .06, .3, 900, 4600], vib: [5.3, 13, .24, .05], air: [.012, 2500, .7, 1], v: 0.129, strip: { cut: 220, eq: [[1050, 4, 1.5], [2800, 3, 1.5]] } },
    flute: { w: [1, .32, .13, .04, .02], n: 1, a: .055, s: .92, d: .3, r: .12, vib: [5, 13, .2, .12], air: [.09, 1, 5, 1.6], v: 0.163, strip: { cut: 200 } },
    whistle: { w: [1, .025, .008], n: 1, a: .035, s: .95, d: .3, r: .09, gl: .07, scoop: 60, vib: [5.6, 24, .2, .05], air: [.1, 1, 14, .8], v: 0.155, strip: { cut: 300 } },
    ocarina: { w: [1, .06, .09, .02], n: 1, a: .03, s: .92, d: .3, r: .08, scoop: 30, vib: [5.2, 12, .22, .08], air: [.05, 1, 8, 1.4], v: 0.161, strip: { cut: 200 } },
    choir: { w: 'sawtooth', n: 6, det: 19, a: .34, s: 1, r: .7, lp: [3, 5, 5, .5, 1, 900, 3400], vib: [5.1, 9, .3], v: 0.13, strip: { cut: 190, eq: [[680, 8, 2.4], [1120, 6, 2.6], [1900, -5, 1.2], [2650, 5, 2.4]] } },
    ooh: { w: 'triangle', w2: 'sawtooth', w2v: .22, n: 4, det: 15, a: .3, s: 1, r: .7, lp: [2, 3, 3, .5, 1, 500, 1400], vib: [5, 10, .3], v: 0.112, strip: { cut: 170, eq: [[340, 5, 1.6], [860, 3, 2]] } },
    pad: { w: 'sawtooth', w2: 'p50', w2up: 0, w2v: .4, n: 3, det: 11, a: .55, s: 1, r: 1.1, lp: [1.4, 5, 3.2, 1.3, 2.2, 260, 2600, .9], v: 0.191, strip: { cut: 150 } },
    glass: { w: [1, 0, .22, 0, .1, 0, .05], n: 3, det: 7, a: .4, s: 1, r: 1.2, v: 0.157, vib: [4.4, 5, .3], strip: { cut: 200 } },
    organ: { w: [.62, 1, .7, .62, 0, .3, 0, .28, 0, .04, 0, .05, 0, 0, 0, .05], up: -12, n: 1, a: .006, s: 1, r: .05, v: 0.0888, strip: { cut: 90, drive: [1.4, 1.6], wide: .5, trem: [6.5, .3, 1], top: 5200 } },
    pipes: { w: [1, .55, .42, .3, .2, .14, .1, .1, .05, .06, .03, .04], w2: [.8, .4, .2, .12, .08, .05], w2up: 12, w2v: .5, n: 2, det: 4, a: .05, s: 1, r: .24, air: [.02, 2200, .6, 2], v: 0.14, strip: { cut: 45, wide: .5 } },
    calliope: { w: [1, .3, .12, .05, .02], n: 2, det: 9, a: .018, s: .94, d: .15, r: .055, vib: [6.6, 9, .04, .1], air: [.1, 2, 3, 3], v: 0.163, strip: { cut: 200 } },
    reeds: { w: [1, .85, .7, .52, .44, .36, .3, .22, .18, .14, .1, .08, .06, .05], n: 3, det: 15, a: .035, s: .95, d: .3, r: .08, lp: [3, 6, 5, .06, .4, 900, 4200], v: 0.176, strip: { cut: 160, wide: .3 } },
    kazoo: { w: 'sawtooth', n: 1, a: .03, s: .95, r: .06, scoop: 80, vib: [6, 22, .15], lp: [6, 9, 8, .04, .3, 1200, 5200], v: 0.0194, strip: { drive: [2.6, 2.4], cut: 420, eq: [[1250, 7, 1.6], [2700, 5, 1.8]], top: 5600 } },
    tuba: { w: [1, .75, .5, .3, .18, .11, .07, .04, .03], n: 1, a: .028, s: .75, d: .25, r: .07, scoop: 22, lp: [1.5, 8, 5, .05, .25, 200, 1300], v: 0.198, strip: { cut: 38, eq: [[160, 2, 1], [700, 2, 1]] } },
    theremin: { w: [1, .2, .07, .02], n: 1, a: .09, s: 1, r: .16, gl: .16, vib: [5.7, 34, .1, .1], v: 0.153, strip: { cut: 200 } },
    lead: { w: 'sawtooth', w2: 'p50', w2v: .5, n: 2, det: 7, a: .012, s: .8, d: .35, r: .16, gl: .07, lp: [2, 9, 5, .03, .5, 700, 6200, 1.4], vib: [5.3, 13, .25], v: 0.152, strip: { cut: 180, wide: .35 } },
    soft: { w: 'triangle', w2: 'sawtooth', w2v: .16, n: 2, det: 6, a: .05, s: .9, d: .5, r: .35, gl: .14, lp: [2, 5, 4, .1, .6, 500, 3000], vib: [4.9, 14, .28], v: 0.186, strip: { cut: 160, wide: .4 } },
    saws: { w: 'sawtooth', n: 6, det: 21, a: .012, s: .75, d: .3, r: .16, lp: [3, 9, 6, .03, .4, 900, 7500], v: 0.2, strip: { cut: 170 } },
    p12: { w: 'p12.5', a: .002, s: .62, d: .16, r: .035, vib: [6.2, 13, .16], v: 0.225, strip: {} }, p25: { w: 'p25', a: .002, s: .62, d: .2, r: .035, vib: [6.2, 13, .16], v: 0.24, strip: {} }, p50: { w: 'p50', a: .002, s: .7, d: .2, r: .035, vib: [6.2, 12, .16], v: 0.221, strip: {} },
    tri: { w: 'triangle', w2: [0, 0, .12, 0, .09, 0, .07, 0, .05, 0, .04], w2v: .7, a: .002, s: 1, r: .02, v: 0.128, strip: {} },
    fuzz: { w: 'sawtooth', w2: 'square', w2up: -12, w2v: .55, n: 1, a: .004, s: .85, d: .3, r: .05, lp: [3, 12, 7, .02, .22, 250, 2400, 1.3], v: 0.0151, strip: { drive: [3.2, 3], top: 3600, cut: 34, eq: [[95, 3, 1], [900, 2.5, 1]] } },
    moog: { w: 'sawtooth', w2: 'square', w2up: -12, w2v: .5, n: 1, a: .004, s: .55, d: .24, r: .06, lp: [1.5, 11, 3.2, .012, .24, 110, 2600, 3.4], steep: 1, v: 0.0904, strip: { drive: [1.5, 1.6], cut: 30 } },
    sub: { w: [1, .26, .1, .03], n: 1, a: .012, s: .95, d: .4, r: .09, v: 0.187, strip: { cut: 28 } },
    seq: { w: 'sawtooth', w2: 'p50', w2v: .5, n: 1, a: .003, s: .25, d: .13, r: .06, lp: [2, 10, 2.6, .008, .13, 240, 4800, 3.2], v: 0.336, strip: { cut: 120 } },
    siren: { w: [1, .35, .22, .1, .06], n: 2, det: 6, a: .05, s: 1, r: .2, gl: .22, vib: [5, 18, .1], v: 0.153, strip: { cut: 250 } },
  });
  // ── Plucked and struck notes ──
  // step: one recording serves this many semitones; let: how long it rings by itself; soft: how the tone opens with the force of the stroke
  const add = (n, o, make) => { P[n] = { ...o, make }; };
  add('piano', { step: 2, r: .13, v: 0.879, soft: [900, 9000], strip: { cut: 60, eq: [[260, -2, 1], [2600, 1.5, .8]] } }, function(f){
    const T = [], B0 = .00035 * (f / 262) ** 1.2, d1 = Math.min(7, 3.6 * (262 / f) ** .55); for (let n = 1; n < 26 && n * f < 9500; n++){ const r = n * Math.sqrt(1 + B0 * n * n), a = Math.abs(Math.sin(n * Math.PI * .124)) / n ** 1.06 * (n === 1 ? .8 : 1), dc = d1 / (1 + .26 * (n - 1)) + .08; T.push([r * .99985, a * .62, dc * .5], [r * 1.0003, a * .38, dc]); }
    const s = this.ring(f, 2.8, T), k = this.grit(.05, 120, 1500, t => Math.exp(-t * 130) * .5, 11); for (let i = 0; i < k.length; i++) s[i] += k[i]; return this.peak(s, .8); });
  add('felt', { step: 2, r: .3, v: 0.348, soft: [700, 1700], strip: { cut: 60, eq: [[300, 1.5, 1]] } }, function(f){ const T = []; for (let n = 1; n < 9; n++){ const a = 1 / n ** 1.9, dc = 3 * (262 / f) ** .5 / (1 + .5 * (n - 1)); T.push([n * (1 + .0002 * n * n) * .9997, a * .5, dc], [n * (1 + .0002 * n * n) * 1.0004, a * .5, dc * .7]); } const s = this.ring(f, 2.6, T), k = this.grit(.12, 90, 900, t => Math.exp(-t * 42) * .35, 7); for (let i = 0; i < k.length; i++) s[i] += k[i]; return this.peak(s, .8); });
  add('rhodes', { step: 2, r: .16, v: 0.272, soft: [900, 7000], strip: { drive: [1.25, 1.4], cut: 60, wide: .3, trem: [4.6, .55, 1] } }, function(f){ const w = TAU * f / this.rate, d = new Float32Array(Math.ceil(2.8 * this.rate)), dc = 3.4 * (262 / f) ** .4; return this.peak(this.shape(d, (_, t, i) => { const p = w * i, a = Math.exp(-6.9 * t / dc) * Math.min(1, t * 420); return a * (Math.sin(p + (.32 + 1.15 * Math.exp(-t * 5.5)) * Math.sin(p)) + .2 * Math.exp(-t * 11) * Math.sin(p * 7.03) + .1 * Math.exp(-t * 26) * Math.sin(p * 14.1)); }), .8); });
  add('wurli', { step: 2, r: .1, v: 0.0974, soft: [1000, 6500], strip: { drive: [1.8, 1.8], cut: 90, trem: [5.7, .4], eq: [[850, 3, 1]] } }, function(f){ const w = TAU * f / this.rate, d = new Float32Array(Math.ceil(2 * this.rate)), dc = 2.2 * (262 / f) ** .4; return this.peak(this.shape(d, (_, t, i) => { const p = w * i, a = Math.exp(-6.9 * t / dc) * Math.min(1, t * 500); return a * Math.sin(p + (.5 + 1.5 * Math.exp(-t * 8)) * Math.sin(2 * p) * .7 + .5 * Math.sin(p)); }), .8); });
  add('clav', { r: .03, v: 0.387, strip: { cut: 180, drive: [1.6, 1.7], eq: [[900, 4, 1.4], [2600, 3, 1.4]] } }, function(f){ return this.peak(this.string(f, .8, { bright: .95, dec: 1.1, pick: .08, dull: .12, snap: .35 }), .8); });
  add('harpsi', { r: .05, v: 0.89, strip: { cut: 130 } }, function(f){ const a = this.string(f, 1.8, { bright: 1, dec: 2.2, pick: .1, dull: .06, snap: .5 }), b = this.string(f * 2, 1.4, { bright: 1, dec: 1.6, pick: .12, dull: .06, snap: .5, seed: 4 }); for (let i = 0; i < b.length; i++) a[i] += b[i] * .5; return this.peak(a, .8); });
  add('nylon', { r: .08, v: 0.687, strum: .011, soft: [1400, 5200], strip: { cut: 75, eq: [[120, 2.5, 1.4], [230, 2, 1.4], [420, -2, 1]] } }, function(f){ return this.peak(this.string(f, 2.2, { bright: .42, dec: 2.6 * (196 / f) ** .3, pick: .21, dull: .32, snap: .3 }), .85); });
  add('uke', { r: .06, v: 0.568, strum: .013, soft: [1800, 5200], strip: { cut: 170, eq: [[290, 3, 1.4], [560, 2.5, 1.4], [1800, 2, 1]] } }, function(f){ return this.peak(this.string(f, 1.3, { bright: .5, dec: 1.15 * (330 / f) ** .3, pick: .24, dull: .34, snap: .3 }), .85); });
  add('steel', { r: .07, v: 0.797, strum: .009, soft: [2200, 8000], strip: { cut: 90, eq: [[190, 2, 1.4], [3200, 2.5, 1]] } }, function(f){ return this.peak(this.string(f, 2.4, { bright: .8, dec: 3 * (196 / f) ** .3, pick: .13, dull: .14, snap: .45 }), .85); });
  add('guitar', { r: .035, v: 0.266, strum: .006, strip: { cut: 130, drive: [1.4, 1.6], eq: [[750, 2, 1], [2700, 3, 1]], top: 6500 } }, function(f){ return this.peak(this.string(f, 1.8, { bright: .72, dec: 2.2, pick: .11, dull: .2, snap: .3 }), .85); });
  add('wah', { r: .025, v: 0.247, strum: .005, strip: { cut: 260, drive: [1.7, 1.8], eq: [[1500, 8, 1.8], [2900, 3, 1.5]], top: 6200 } }, function(f){ return this.peak(this.string(f, .7, { bright: .9, dec: .8, pick: .1, dull: .16, snap: .4 }), .85); });
  add('harp', { let: 1.5, r: .5, v: 0.447, soft: [1600, 6000], strip: { cut: 70 } }, function(f){ return this.peak(this.string(f, 2.6, { bright: .5, dec: 2.9 * (262 / f) ** .4, pick: .33, dull: .26, snap: .16 }), .85); });
  add('pizz', { r: .1, let: .22, v: 1.09, soft: [1100, 3800], strip: { cut: 90, wide: .35, eq: [[260, 2.5, 1.2], [1100, 2, 1]] } }, function(f){ const a = this.string(f, .6, { bright: .42, dec: .55 * (262 / f) ** .3, pick: .22, dull: .42, snap: .3 }), b = this.string(f * 1.004, .6, { bright: .36, dec: .5 * (262 / f) ** .3, pick: .27, dull: .42, snap: .3, seed: 9 }); for (let i = 0; i < b.length - 300; i++) a[i + 300] += b[i] * .7; return this.peak(a, .85); });
  add('upright', { r: .07, v: 0.391, strip: { cut: 36, top: 2600, eq: [[85, 2, 1], [240, -1.5, 1], [900, 3, 1]] } }, function(f){ const n = 1.7, a = this.string(f, n, { bright: .16, dec: 1.7, pick: .3, dull: .5, dark: .3, snap: .22 }), s = this.ring(f, n, [[1, .55, 1.3], [2, .2, .8]]), k = this.grit(.06, 60, 700, t => Math.exp(-t * 85) * 1.2, 4); return this.peak(this.sum(this.peak(a, .8), s, k), .9); });
  add('finger', { r: .05, v: 0.17, soft: [500, 2600], strip: { cut: 38, drive: [1.5, 1.7], eq: [[90, 1.5, 1], [800, 2, 1]] } }, function(f){ const a = this.string(f, 1.6, { bright: .3, dec: 2.4, pick: .16, dull: .36, dark: .1, snap: .25 }), s = this.ring(f, 1.6, [[1, .5, 1.9], [2, .22, 1.1]]); return this.peak(this.sum(this.peak(a, .8), s), .9); });
  add('slap', { r: .035, v: 0.162, strip: { cut: 40, drive: [1.6, 1.8], eq: [[85, 2, 1], [500, -2, 1], [2600, 4, 1]] } }, function(f){ const a = this.string(f, 1.4, { bright: .9, dec: 2, pick: .1, dull: .16, snap: .5 }), s = this.ring(f, 1.4, [[1, .55, 1.6]]), k = this.grit(.03, 1500, 6000, t => Math.exp(-t * 260) * .9, 4); return this.peak(this.sum(this.peak(a, .8), s, k), .9); });
  add('marimba', { let: .7, r: .3, v: 0.579, soft: [1500, 5000], strip: { cut: 70 } }, function(f){ const q = (262 / f) ** .35, s = this.ring(f, 1.4, [[1, 1, 1.3 * q], [3.93, .28, .34 * q], [9.2, .1, .12]]), k = this.grit(.02, 300, 2600, t => Math.exp(-t * 320) * .7, 8); return this.peak(this.sum(s, k), .85); });
  add('xylo', { let: .5, r: .2, v: 0.753, strip: { cut: 200 } }, function(f){ return this.peak(this.sum(this.ring(f, .8, [[1, 1, .55], [3, .5, .26], [6.1, .3, .12], [10.3, .14, .06]]), this.grit(.015, 1200, 7000, t => Math.exp(-t * 480) * .8, 8)), .8); });
  add('vibes', { let: .9, r: .45, v: 0.399, soft: [1600, 5600], strip: { cut: 120, trem: [5.3, .42] } }, function(f){ return this.peak(this.ring(f, 2.8, [[1, 1, 3.4 * (262 / f) ** .3], [4, .24, 1.1], [10, .07, .3], [2.01, .02, 1]]), .8); });
  add('glock', { let: 1.2, r: .5, v: 0.435, strip: { cut: 500 } }, function(f){ return this.peak(this.ring(f, 2.2, [[1, 1, 2.1], [2.756, .42, 1.1], [5.404, .24, .5], [8.93, .1, .2]]), .8); });
  add('celesta', { let: .8, r: .35, v: 0.416, strip: { cut: 200 } }, function(f){ return this.peak(this.sum(this.ring(f, 1.8, [[1, 1, 1.5], [2, .16, .8], [4.02, .22, .5], [6.8, .06, .2]]), this.grit(.02, 400, 2400, t => Math.exp(-t * 300) * .3, 2)), .8); });
  add('box', { let: 1.4, r: .5, v: 0.425, strip: { cut: 300 } }, function(f){ return this.peak(this.sum(this.ring(f, 2.2, [[1, 1, 1.9], [2.002, .3, 1.2], [3.01, .12, .7], [5.9, .22, .35], [9.4, .1, .14]]), this.grit(.012, 2000, 9000, t => Math.exp(-t * 700) * .5, 3)), .8); });
  add('toy', { let: .5, r: .2, v: 0.644, strip: { cut: 220, eq: [[1800, 2, 1]] } }, function(f){ return this.peak(this.sum(this.ring(f, 1.1, [[1, 1, .8], [2.7, .34, .5], [3.02, .3, .4], [5.2, .3, .2], [7.7, .12, .1]]), this.grit(.02, 500, 4200, t => Math.exp(-t * 380) * .7, 6)), .8); });
  add('kalimba', { let: .9, r: .4, v: 0.483, strip: { cut: 120 } }, function(f){ return this.peak(this.sum(this.ring(f, 1.6, [[1, 1, 1.25 * (330 / f) ** .3], [2, .09, .6], [5.42, .16, .22], [6.3, .08, .12]]), this.grit(.03, 250, 1800, t => Math.exp(-t * 190) * .5, 6)), .85); });
  add('bell', { step: 2, let: 2.6, r: .8, v: 0.527, strip: { cut: 130 } }, function(f){ return this.peak(this.ring(f, 3.4, [[.5, .3, 3.4], [1, 1, 2.8], [1.19, .32, 2.2], [1.5, .28, 1.8], [2, .55, 1.9], [2.52, .2, 1.1], [3.01, .22, .9], [4.1, .14, .5], [5.4, .08, .3]]), .8); });
  add('pan', { let: .6, r: .25, v: 0.507, strip: { cut: 150 } }, function(f){ return this.peak(this.shape(this.ring(f, 1.6, [[1, 1, 1.3], [2.003, .55, .9], [3.01, .22, .5], [4.03, .16, .3], [5.9, .06, .12]]), (x, t) => x * Math.min(1, .4 + t * 40)), .85); });
  add('timp', { r: .5, let: .9, v: 0.591, strip: { cut: 40 } }, function(f){ return this.peak(this.sum(this.ring(f, 2.2, [[1, 1, 1.9], [1.5, .55, 1.3], [1.98, .32, .9], [2.44, .2, .6], [2.9, .1, .4], [.62, .3, .16]]), this.grit(.05, 60, 900, t => Math.exp(-t * 80) * 1.1, 5)), .9); });
  add('fmbell', { step: 2, let: 1.2, r: .5, v: 0.331, strip: { cut: 200, wide: .3 } }, function(f){ const w = TAU * f / this.rate, d = new Float32Array(Math.ceil(2.2 * this.rate)); return this.peak(this.shape(d, (_, t, i) => Math.exp(-t * 3) * Math.min(1, t * 700) * Math.sin(w * i + 1.9 * Math.exp(-t * 4) * Math.sin(w * 3.501 * i)) + .3 * Math.exp(-t * 6) * Math.sin(w * 2 * i)), .8); });
  add('blip', { r: .02, v: 0.618, strip: { cut: 250 } }, function(f){ const w = TAU * f / this.rate, d = new Float32Array(Math.ceil(.25 * this.rate)); return this.peak(this.shape(d, (_, t, i) => Math.exp(-t * 16) * Math.min(1, t * 1500) * Math.tanh(2.2 * Math.sin(w * i))), .7); });
  // ── Things that are hit, shaken and dropped ──
  // alts: how many different strokes there are of it, curve: how fast it fades with the force
  const hit = (n, o, make) => { H[n] = { ...o, make }; }, TINS = [1, 1.342, 1.2312, 1.6532, 1.9523, 2.1523, 2.71, 3.17];
  // cymbals: a clash of square-ish tones that share no key, and air
  const tin = (b, f, secs, lo, env, mix = .5, seed = 1) => { const R = b.rate, n = Math.ceil(secs * R), d = new Float32Array(n), r = sceneRand(seed), ph = TINS.map(() => r() * 7), w = TINS.map(k => TAU * f * k * (1 + (r() - .5) * .02) / R), a = 1 - Math.exp(-TAU * lo / R); let l = 0, l2 = 0; for (let i = 0; i < n; i++){ let x = 0; for (let j = 0; j < 8; j++) x += Math.sin(w[j] * i + ph[j] + 2.2 * Math.sin(w[(j + 3) % 8] * i)); x = x / 5 * mix + (r() * 2 - 1) * (1 - mix); l += a * (x - l); const y = x - l; l2 += a * (y - l2); d[i] = (y - l2) * env(i / R); } return d; };
  hit('kick', {}, function(){ return this.peak(this.sum(this.thud(.45, 165, 53, .026, .36, 1.6), this.grit(.02, 700, 5200, t => Math.exp(-t * 300) * 1.1))); });
  hit('kickSoft', {}, function(){ return this.peak(this.sum(this.thud(.32, 98, 61, .03, .24), this.grit(.03, 90, 900, t => Math.exp(-t * 150) * .5))); });
  hit('kickBig', {}, function(){ return this.peak(this.sum(this.thud(.7, 210, 47, .034, .6, 2.6), this.grit(.03, 900, 6500, t => Math.exp(-t * 210) * 1.2))); });
  hit('kick808', {}, function(){ return this.peak(this.sum(this.thud(1.1, 120, 46, .045, 1, 1.4), this.grit(.01, 900, 5000, t => Math.exp(-t * 500) * .6))); });
  hit('kickChip', { loose: 0 }, function(){ const d = new Float32Array(Math.ceil(.16 * this.rate)); let ph = 0; return this.shape(d, (_, t) => { ph += (55 + 260 * Math.exp(-t * 42)) / this.rate; const x = ph % 1; return (Math.abs(x * 4 - 2) - 1) * Math.max(0, 1 - t / .15) * .95; }); });
  hit('snare', { alts: 2, curve: 1.2 }, function(k){ return this.peak(this.sum(this.ring(1, .22, [[188, .8, .13], [331, .5, .09], [522, .18, .06]]), this.grit(.28, 1100, 8800, t => 1.9 * Math.exp(-t * 26) * Math.min(1, t * 1200), 13 + k), this.grit(.02, 1800, 9000, t => 1.5 * Math.exp(-t * 330), 3))); });
  hit('snareBig', { alts: 2 }, function(k){ return this.peak(this.sum(this.thud(.3, 260, 172, .03, .2), this.grit(.5, 700, 7600, t => 2.4 * (t < .19 ? Math.exp(-t * 5) : Math.exp(-.95 - (t - .19) * 48)) * Math.min(1, t * 900), 23 + k), this.grit(.02, 1500, 9000, t => 1.6 * Math.exp(-t * 280), 3))); });
  hit('snareChip', { loose: 0 }, function(){ let x = 0, k = 0; const r = sceneRand(8); return this.shape(new Float32Array(Math.ceil(.17 * this.rate)), (_, t, i) => { if (++k >= 4){ k = 0; x = r() < .5 ? -1 : 1; } return x * .62 * Math.max(0, 1 - t / .16) ** 1.6; }); });
  hit('hatChip', { loose: 0 }, function(){ let x = 0; const r = sceneRand(4); return this.shape(new Float32Array(Math.ceil(.05 * this.rate)), (_, t, i) => { if (i % 2 === 0) x = r() < .5 ? -1 : 1; return x * .42 * Math.max(0, 1 - t / .045); }); });
  hit('crashChip', { loose: 0 }, function(){ let x = 0; const r = sceneRand(6); return this.shape(new Float32Array(Math.ceil(.9 * this.rate)), (_, t, i) => { if (i % 3 === 0) x = r() < .5 ? -1 : 1; return x * .5 * Math.max(0, 1 - t / .9) ** 2; }); });
  hit('brush', { alts: 3, curve: 1.1 }, function(k){ return this.peak(this.sum(this.grit(.2, 1700, 7600, t => Math.min(1, t * 160) * Math.exp(-t * 24), 31 + k), this.ring(1, .12, [[210, .14, .09]])), .8); });
  hit('swish', { alts: 2, curve: 1.1 }, function(k){ return this.peak(this.grit(.42, 2100, 6600, t => Math.sin(Math.PI * Math.min(1, t / .4)) ** 1.6 * (.8 + .2 * Math.sin(t * 210)), 41 + k), .7); });
  hit('rim', { alts: 1 }, function(){ return this.peak(this.sum(this.ring(1, .12, [[455, .5, .05], [1690, 1, .05], [2560, .5, .03]]), this.grit(.01, 1500, 8000, t => Math.exp(-t * 600)))); });
  hit('snap', { alts: 2 }, function(k){ return this.peak(this.sum(this.grit(.09, 1400, 5200, t => Math.exp(-t * 70) * (t < .012 ? t / .012 * .5 : 1), 6 + k), this.ring(1, .08, [[2350, .22, .04], [1550, .16, .04]]))); });
  hit('clap', { alts: 2 }, function(k){ const e1 = t => t < 0 ? 0 : Math.exp(-t * 260); return this.peak(this.grit(.3, 850, 4600, t => e1(t) + .9 * e1(t - .0105 - k * .0012) + .95 * e1(t - .0212) + (t > .029 ? Math.exp(-(t - .029) * 27) * .75 : 0), 51 + k * 7)); });
  hit('hat', { alts: 3, curve: 1.15 }, function(k){ return this.peak(tin(this, 640, .075, 6800, t => Math.exp(-t * (74 + k * 12)), .55, 60 + k), .7); });
  hit('hatSoft', { alts: 3, curve: 1.15 }, function(k){ return this.peak(tin(this, 520, .06, 5600, t => Math.exp(-t * (90 + k * 12)) * Math.min(1, t * 1600), .35, 60 + k), .55); });
  hit('open', { alts: 1 }, function(){ return this.peak(tin(this, 640, .42, 6300, t => Math.exp(-t * 9.5) * (t > .3 ? Math.max(0, 1 - (t - .3) / .11) : 1), .55, 66), .7); });
  hit('ride', { alts: 2, curve: 1.1 }, function(k){ return this.peak(this.sum(tin(this, 415, 1.5, 3600, t => .34 * Math.exp(-t * 3.4) + .5 * Math.exp(-t * 34), .72, 71 + k), this.ring(1, .8, [[3120, .05, .6], [4630, .06, .5], [6280, .04, .4]])), .7); });
  hit('crash', {}, function(){ return this.peak(tin(this, 372, 2.4, 3000, t => Math.exp(-t * 2.3) * (1 - .5 * Math.exp(-t * 60)), .5, 77), .85); });
  hit('swell', { loose: 0 }, function(){ return this.peak(tin(this, 372, 2, 3000, t => (t / 2) ** 2.6, .5, 78), .8); });
  hit('shaker', { alts: 3, curve: 1.1 }, function(k){ return this.peak(this.grit(.1, 4800, 11000, t => Math.min(1, t / .022) * Math.exp(-Math.max(0, t - .022) * 62), 81 + k), .6); });
  hit('tamb', { alts: 3, curve: 1.1 }, function(k){ const r = sceneRand(91 + k), T = []; for (let i = 0; i < 26; i++) T.push([5200 + r() * 6800, .1 + r() * .16, .05 + r() * .13, r() * .03]); return this.peak(this.sum(this.ring(1, .24, T), this.grit(.09, 5000, 12000, t => Math.exp(-t * 45) * .7, 9 + k)), .6); });
  hit('sleigh', { alts: 3, curve: 1.1 }, function(k){ const r = sceneRand(101 + k), T = []; for (let i = 0; i < 44; i++){ const f = 2900 + r() * 5200; T.push([f, .06 + r() * .13, .1 + r() * .22, r() ** 2 * .075]); } return this.peak(this.ring(1, .42, T), .6); });
  hit('triangle', {}, function(){ return this.peak(this.ring(1, 2, [[4180, .5, 1.7], [5230, .32, 1.5], [6890, .4, 1.2], [9120, .24, .8], [1340, .1, .9]]), .5); });
  hit('ding', {}, function(){ return this.peak(this.sum(this.ring(1, 1.5, [[2637, 1, 1.2], [5410, .3, .7], [7900, .16, .4]]), this.grit(.01, 2000, 9000, t => Math.exp(-t * 700))), .6); });
  hit('cow', {}, function(){ return this.peak(this.shape(this.ring(1, .36, [[562, 1, .28], [845, .9, .26], [1690, .3, .12], [2535, .2, .08]]), x => Math.tanh(x * 1.6))); });
  hit('conga', { alts: 2 }, function(k){ return this.peak(this.sum(this.thud(.4, 268, 224, .03, .3), this.ring(1, .2, [[430, .2, .12], [690, .1, .07]]), this.grit(.02, 500, 3200, t => Math.exp(-t * 240) * .7, 3 + k))); });
  hit('congaLo', { alts: 2 }, function(k){ return this.peak(this.sum(this.thud(.5, 198, 164, .04, .4), this.ring(1, .2, [[318, .2, .14], [520, .1, .08]]), this.grit(.02, 400, 2600, t => Math.exp(-t * 220) * .7, 3 + k))); });
  hit('slapC', { alts: 2 }, function(k){ return this.peak(this.sum(this.ring(1, .12, [[380, .5, .07], [940, .5, .05], [1480, .3, .04]]), this.grit(.06, 1200, 6200, t => Math.exp(-t * 95) * 1.4, 3 + k))); });
  hit('bongo', { alts: 2 }, function(k){ return this.peak(this.sum(this.thud(.22, 470, 402, .015, .16), this.ring(1, .1, [[790, .2, .06]]), this.grit(.015, 800, 5000, t => Math.exp(-t * 320) * .8, 3 + k))); });
  hit('bongoLo', { alts: 2 }, function(k){ return this.peak(this.sum(this.thud(.28, 330, 286, .02, .21), this.ring(1, .1, [[560, .2, .07]]), this.grit(.015, 700, 4200, t => Math.exp(-t * 300) * .7, 3 + k))); });
  hit('tom', {}, function(){ return this.peak(this.sum(this.thud(.6, 190, 122, .05, .48, 1.2), this.grit(.03, 300, 3000, t => Math.exp(-t * 160) * .8))); });
  hit('tomLo', {}, function(){ return this.peak(this.sum(this.thud(.8, 132, 82, .06, .62, 1.2), this.grit(.03, 250, 2400, t => Math.exp(-t * 150) * .8))); });
  hit('stomp', { alts: 2 }, function(k){ return this.peak(this.sum(this.thud(.3, 104, 58, .03, .22, 1.8), this.grit(.14, 90, 1300, t => 1.6 * Math.exp(-t * 42), 9 + k), this.grit(.05, 700, 3600, t => .5 * Math.exp(-t * 120), 19 + k))); });
  hit('wood', {}, function(){ return this.peak(this.ring(1, .16, [[905, 1, .1], [1440, .5, .06], [2610, .3, .03]])); });
  hit('woodLo', {}, function(){ return this.peak(this.ring(1, .2, [[612, 1, .12], [980, .5, .07], [1830, .25, .035]])); });
  hit('clave', {}, function(){ return this.peak(this.ring(1, .16, [[2480, 1, .1], [4960, .1, .04]]), .7); });
  hit('cast', { alts: 2 }, function(k){ return this.peak(this.sum(this.ring(1, .07, [[2140 + k * 90, .7, .035], [3380, .5, .025], [1250, .3, .03]]), this.grit(.008, 1500, 8000, t => Math.exp(-t * 700)))); });
  hit('tick', { loose: .01 }, function(){ return this.peak(this.sum(this.ring(1, .05, [[3150, .8, .02], [1880, .5, .02], [5600, .3, .012]]), this.grit(.004, 2500, 9000, t => Math.exp(-t * 1200))), .7); });
  hit('tock', { loose: .01 }, function(){ return this.peak(this.sum(this.ring(1, .06, [[2180, .8, .024], [1290, .6, .026], [4100, .2, .012]]), this.grit(.004, 1500, 7000, t => Math.exp(-t * 1200))), .7); });
  hit('key', { alts: 4, loose: .06 }, function(k){ const g = (at, hz, v) => t => t < at ? 0 : v * Math.exp(-(t - at) * hz); return this.peak(this.sum(this.grit(.07, 1700, 7600, t => g(0, 420, .5)(t) + g(.017 + k * .002, 380, 1.4)(t) + g(.044, 300, .3)(t), 13 + k), this.ring(1, .07, [[2230 + k * 140, .3, .03, .017], [3720, .2, .02, .017], [330, .5, .04, .017]]))); });
  hit('carriage', { loose: 0 }, function(){ const d = this.grit(.5, 1500, 6000, t => t < .38 ? Math.exp(-((t * (26 + 30 * t)) % 1) * 9) * (.35 + t) : Math.exp(-(t - .38) * 70) * 1.8, 6); return this.peak(this.sum(d, this.ring(1, .5, [[240, .9, .08, .38], [980, .3, .05, .38]]))); });
  hit('pencil', { alts: 3 }, function(k){ return this.peak(this.ring(1, .08, [[1240 + k * 60, .9, .04], [2310, .5, .03], [3890, .3, .02], [610, .3, .05]])); });
  hit('scrib', { alts: 3 }, function(k){ return this.peak(this.grit(.17, 2600, 7000, t => (.4 + .6 * Math.abs(Math.sin(t * (58 + k * 13)))) * Math.sin(Math.PI * Math.min(1, t / .165)), 17 + k), .6); });
  hit('drop', { alts: 4, loose: .2 }, function(k){ const f = 620 + k * 170, d = new Float32Array(Math.ceil(.16 * this.rate)); let ph = 0; return this.peak(this.shape(d, (_, t) => { ph += TAU * f * (1 + 1.1 * Math.min(1, t / .075)) / this.rate; return Math.sin(ph) * Math.exp(-t * 34) * Math.min(1, t * 500); }), .7); });
  hit('zap', { loose: 0 }, function(){ const d = new Float32Array(Math.ceil(.26 * this.rate)); let ph = 0; return this.shape(d, (_, t) => { ph += (180 + 1900 * Math.exp(-t * 17)) / this.rate; return (ph % 1 < .25 ? 1 : -.33) * .5 * Math.max(0, 1 - t / .25); }); });
  hit('data', { alts: 4, loose: 0 }, function(k){ const r = sceneRand(121 + k); let ph = 0, f = 1200, n = 0; return this.shape(new Float32Array(Math.ceil(.13 * this.rate)), (_, t) => { const j = Math.floor(t / .0125); if (j !== n){ n = j; f = 900 * 2 ** (Math.floor(r() * 5) / 3); } ph += TAU * f / this.rate; return Math.sin(ph) * .5 * (t < .12 ? 1 : 0); }); });
  hit('scratch', { alts: 2 }, function(k){ const R = this.rate, n = Math.ceil(.24 * R), r = sceneRand(131 + k), src = new Float32Array(4096); let l = 0; for (let i = 0; i < 4096; i++){ l += .35 * (r() * 2 - 1 - l); src[i] = l + .5 * Math.sin(i * .19) * (r() < .97 ? 1 : 0); } let pos = 900; return this.peak(this.shape(new Float32Array(n), (_, t) => { const v = k ? 2.6 * Math.sin(t / .24 * TAU) : 3.2 * Math.sin(t / .24 * TAU * 1.5); pos += v; const i = ((Math.floor(pos) % 4096) + 4096) % 4096; return src[i] * Math.min(1, Math.abs(v)) * Math.min(1, t * 300, (.24 - t) * 200); }), .8); });
  hit('boom', { loose: 0 }, function(){ return this.peak(this.sum(this.thud(2.2, 96, 36, .11, 1.9, 1.6), this.grit(1.2, 60, 480, t => Math.exp(-t * 6) * 1.6, 5), this.grit(.4, 900, 5200, t => .5 * Math.exp(-t * 15), 6))); });
  hit('rise', { loose: 0 }, function(){ const R = this.rate, d = new Float32Array(Math.ceil(2 * R)), r = sceneRand(141); let l = 0, h = 0, q = 0; return this.peak(this.shape(d, (_, t) => { const u = t / 2, f = 260 * 2 ** (u * 4.6), w = 2 * Math.sin(Math.PI * Math.min(9000, f) / R); q = r() * 2 - 1 - l - .32 * h; h += w * q; l += w * h; return h * u ** 1.9 * Math.min(1, (2 - t) * 60); }), .8); });
  hit('gong', {}, function(){ const r = sceneRand(151), T = []; for (let i = 0; i < 30; i++) T.push([82 * (1 + i * .57 + r() * .4), .5 / (1 + i * .16), 3.4 / (1 + i * .13), i * .004]); return this.peak(this.ring(1, 3.4, T), .85); });
  hit('bones', { alts: 2 }, function(k){ return this.peak(this.sum(this.ring(1, .1, [[1180 + k * 210, .9, .05], [2090 + k * 160, .6, .035], [3560, .3, .02]]), this.ring(1, .1, [[1420, .6, .05, .012]]))); });
  hit('beep', { alts: 2, loose: 0 }, function(k){ const w = TAU * [1568, 2349][k] / this.rate; return this.shape(new Float32Array(Math.ceil(.09 * this.rate)), (_, t, i) => (Math.sin(w * i) + .12 * Math.sin(3 * w * i)) * .5 * Math.min(1, t * 400) * Math.min(1, Math.exp(-(t - .045) * 90))); });
  hit('sonar', { loose: 0 }, function(){ return this.peak(this.shape(this.ring(1, 2.2, [[1046.5, 1, 2], [2093, .08, .8]]), (x, t) => x * Math.min(1, t * 90)), .6); });
}
/* ── Rhythms: a line for each thing struck, a letter for each step ── */
Object.assign(Band.GROOVES, {
  // the last five seconds, a bar each, and the stroke on which the time is up; the same for swung tunes
  count: { k: 'x...x...|x...x...|x...x...|x...x...|x.x.x.x.|X.......', h: 'xoxoxoxo|xoxoxoxo|xoxoxoxo|xoxoxoxo|xoxoxoxo|........', x: 'X.......|X.......|X.......|X.......|X...X...|........', s: '........|........|....g.g.|g.g.g.o.|oooxxxXX|........', z: '........|........|........|........|........|X.......' },
  count3: { k: 'x..x..|x..x..|x..x..|x..x..|x..x..|X.....', h: 'x.ox.o|x.ox.o|x.ox.o|x.ox.o|x.ox.o|......', x: 'X.....|X.....|X.....|X.....|X..X..|......', s: '......|......|...g.g|g.gg.o|oooxxX|......', z: '......|......|......|......|......|X.....' },
  // the tremble before the answer
  roll: { s: 'gggggggggggggggggggggggggggggggg', i: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx', y: 'x...............................' },
  // third, second …
  steps: { k: 'xx', s: 'xx', m: 'x.', n: '.x', z: '.o' },
});
/* ── Playing along with the game ───────────────────────────────────────────
   A cue is the music for one moment: it hands out takes, one after another,
   and the player keeps a few recorded ahead of what is heard. Cues tied to
   the clock (thinking time, the last lap) are written to the very length of
   what they accompany, so they end when it ends.
   ═══════════════════════════════════════════════════════════════════════ */
Object.assign(Band, {
  now: null, shelf: new Map(), AIR: { song: .3, read: .7, think: .5, hush: .2, tada: .6, race: .2, win: .3 },
  // Where everything comes together: the loud moments are held in check, and small bells have an echo of their own
  bus(){
    const c = SFX.ctx; if (this.main && this.main.c === c) return this.main; const g = c.createGain(), k = c.createDynamicsCompressor(); g.gain.value = SFX.muted ? 0 : this.LEVEL; k.threshold.value = -12; k.knee.value = 9; k.ratio.value = 4; k.attack.value = .004; k.release.value = .17; g.connect(k).connect(c.destination);
    const e = c.createGain(), d = c.createDelay(1), f = c.createGain(), l = c.createBiquadFilter(); d.delayTime.value = .21; f.gain.value = .34; l.type = 'lowpass'; l.frequency.value = 2600; e.gain.value = .5; e.connect(g); e.connect(l).connect(d).connect(f).connect(g); f.connect(l); return this.main = { c, g, bell: e };
  },
  // ── What the game asks for ──
  // on(): the cue for this moment, in the look that is on the screen. False if
  // there is no band here, so the small effects can step in. With the sound
  // off nobody plays; when it comes back on they join in where the game is.
  // LEVEL: loud enough to fill a room, soft enough to talk over
  LEVEL: .6, VOL: { song: .6, board: .58, read: .55, think: .5, hush: .6, tada: .8, race: .7, win: .78 }, want: null,
  on(name, arg = {}, o = {}){ this.want = { theme: o.theme || currentTheme, name, arg, since: performance.now() }; if (this.off || !(window.OfflineAudioContext || window.webkitOfflineAudioContext)) return false; if (SFX.muted) return true; return this.play(this.want.theme, name, arg, { vol: this.VOL[name], ...o }); },
  soon(name, arg = {}, theme = currentTheme){ if (!SFX.muted && (window.OfflineAudioContext || window.webkitOfflineAudioContext)) this.prepare(theme, name, arg); },
  // Waits until a cue could start on the dot, but never long
  async ready(name, most = 700){ const t = performance.now(), k = () => [...this.shelf.values()].find(x => x.name === name); while (k() && !k().q.length && !k().done && performance.now() - t < most) await sleep(25); },
  busy(name){ return !!this.now && (!name || this.now.name === name); },
  mute(on){
    if (this.main) this.main.g.gain.setTargetAtTime(on ? 0 : this.LEVEL, this.main.c.currentTime, .04); if (on){ if (this.now){ this.halt(this.now.over, .15); this.halt(this.now, .15); } return; }
    const w = this.want; if (!w || this.now) return; const gone = (performance.now() - w.since) / 1000, o = { vol: this.VOL[w.name] }; if (w.name === 'think'){ const left = w.arg.secs - gone; if (left > 1) this.play(w.theme, 'think', { ...w.arg, secs: left }, o); } else if (w.name === 'win') this.play(w.theme, 'board', {}, o); else if (['song', 'board', 'read'].includes(w.name)) this.play(w.theme, w.name, w.arg, o);
  },
  // Gets a cue ready: its first bars are recorded, nothing sounds yet
  cue(theme, name, arg = {}){
    const T = this.TUNES[theme] || this.TUNES.classic; if (!T || !SFX.ensure()) return null; const c = SFX.ctx; this.rate = c.sampleRate === 48000 ? 48000 : 44100; if (this.kitOf !== theme){ this.kitOf = theme; this.bufs.clear(); }
    const k = { T, theme, name, key: theme + name + JSON.stringify(arg), gen: this.CUES[name].call(this, T, arg), out: c.createGain(), at: null, end: 0, q: [], src: new Set(), map: [], held: true, dead: false, busy: false, done: false }; k.out.gain.value = 0; k.out.connect(this.bus().g); this.fill(k); return k;
  },
  async fill(k){
    if (k.busy || k.done || k.dead) return; k.busy = true;
    try { while (!k.dead && !k.done && (k.held ? k.q.length < 2 : k.at === null || k.at + k.end - SFX.ctx.currentTime < 8)){ const n = k.gen.next(); if (n.done){ k.done = true; break; } const buf = await this.roll(k.T, n.value, k); if (k.dead) break; if (!buf){ k.done = true; break; } k.end = n.value.at + n.value.len; if (k.held) k.q.push([n.value, buf]); else this.lay(k, n.value, buf); } }
    catch (e){ k.done = true; console.warn('The band stopped:', e); }
    k.busy = false;
  },
  // A recording takes its place in line. What comes too late starts where it should be by now
  lay(k, take, buf){
    const c = SFX.ctx, now = c.currentTime + .012; if (k.at === null) k.at = now + .03 - take.at; if (k.over){ this.halt(k.over, k.fade); k.over = null; } let t = k.at + take.at; if (t < now - .02 && !take.fixed){ k.at += now + .03 - t; t = now + .03; } const from = Math.max(0, now - t); if (from > take.len + 1.5) return;
    const s = c.createBufferSource(); s.buffer = buf; s.connect(k.out); s.start(Math.max(now, t - this.PRE), from ? from + this.PRE : Math.max(0, now - (t - this.PRE))); s.onended = () => { k.src.delete(s); s.disconnect(); }; k.src.add(s); k.map.push(take); if (k.map.length > 6) k.map.shift();
  },
  go(k, vol = 1, at){
    const c = SFX.ctx, t = c.currentTime; k.held = false; if (at !== undefined) k.at = at; k.out.gain.cancelScheduledValues(t); k.out.gain.setValueAtTime(0, t); k.out.gain.linearRampToValueAtTime(vol, t + .02); for (const [tk, b] of k.q.splice(0)) this.lay(k, tk, b); this.fill(k); k.timer = setInterval(() => { if (c.state !== 'running' && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) SFX.ensure(); if (k.done && !k.src.size && !k.busy){ this.halt(k, .05); return; } this.fill(k); }, 300);
  },
  halt(k, fade = .5){
    if (!k || k.dead) return; k.dead = true; clearInterval(k.timer); if (this.now === k) this.now = null; if (this.away && k.asked) this.away.drop(k.asked); const c = SFX.ctx, t = c.currentTime;
    try { const g = k.out.gain; if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t); else { const v = g.value; g.cancelScheduledValues(t); g.setValueAtTime(v, t); } g.linearRampToValueAtTime(0, t + fade); } catch (e){} setTimeout(() => { k.src.forEach(s => { try { s.stop(); } catch (e){} }); k.src.clear(); k.out.disconnect(); }, fade * 1000 + 120);
  },
  // The shelf holds one of each, but both ways an answer can go
  prepare(theme, name, arg = {}){ if (this.off) return null; const key = theme + name + JSON.stringify(arg), slot = name + !!arg.sad, old = this.shelf.get(slot); if (old && old.key === key && !old.dead) return old; if (old) this.halt(old, .05); const k = this.cue(theme, name, arg); if (k) this.shelf.set(slot, k); return k; },
  // One cue gives way to the next, as soon as that one can be heard. at: on the sound clock, for cues that must land on a moment
  play(theme, name, arg = {}, { fade = .35, vol = 1, at } = {}){ const old = this.now, k = this.prepare(theme, name, arg); if (!k) return false; this.shelf.delete(name + !!arg.sad); this.shelf.forEach((x, s) => { if (x.name === name){ this.shelf.delete(s); this.halt(x, .05); } }); this.now = k; k.over = old; k.fade = fade; if (old){ clearInterval(old.timer); setTimeout(() => { if (k.over){ this.halt(k.over, fade); k.over = null; } }, 1500); } this.go(k, vol, at); return true; },
  stop(fade = .5){ this.want = null; if (this.now) this.halt(this.now.over, fade); this.halt(this.now, fade); this.shelf.forEach(k => this.halt(k, .05)); this.shelf.clear(); },
  // The chord that is sounding, and how long until the next step
  hear(){ const k = this.now; if (!k || k.at === null) return null; const t = SFX.ctx.currentTime - k.at, tk = k.map.find(m => t >= m.at && t < m.at + m.len); if (!tk || !tk.chords) return null; const u = t - tk.at, h = tk.chords.find(c => u >= c.t && u < c.t + c.d); if (!h) return null; return { c: h.c, wait: (Math.floor(u / tk.st) + 1) * tk.st - u }; },
  // Where we are in the music, for whoever wants to dance to it: [beats, beats a second], or null when nothing is heard
  pulse(){ const k = this.now; if (!k || k.at === null || SFX.muted || !SFX.ctx) return null; const t = SFX.ctx.currentTime - k.at, m = k.map.find(m => t >= m.at && t < m.at + m.len); return m && m.spb ? [(t - m.at) / m.spb, 1 / m.spb] : null; },
  // Someone arrives, or has answered: a note of that very chord, in time
  chime(i = 0, vol = .5){
    const h = this.hear(); if (!h) return false; if (SFX.muted) return true; const T = this.now.T, inst = T.chime || 'glock', p = this.PLAY[inst], c = SFX.ctx, iv = h.c.iv.filter(x => x < 12), n = i % (iv.length * 2), lo = T.chimeAt || 72, base = lo + ((h.c.root - lo) % 12 + 12) % 12, m = base + iv[n % iv.length] + 12 * Math.floor(n / iv.length), near = p.step || 1, m0 = Math.round(m / near) * near, s = c.createBufferSource(), g = c.createGain(); s.buffer = this.disc(inst + m0, () => p.make.call(this, this.hz(m0), m0)); s.playbackRate.value = 2 ** ((m - m0) / 12); g.gain.value = vol * (p.v || 1); s.connect(g).connect(this.bus().bell); s.start(c.currentTime + h.wait); return true;
  },
});
Object.assign(Band.CUES, {
  // The song: its opening once, then round and round
  *song(T, { from } = {}){
    const form = T.form.split(' '); let i = from ? Math.max(0, form.indexOf(from)) : 0, at = 0;
    while (true){ const bars = this.part(T, form[i]); for (let b = 0, n; b < bars.len / bars.B; b += n){ n = at < 5 ? 2 : 4; const tk = this.take(T, form[i], { from: b, to: b + n, at }); yield tk; at += tk.len; } if (++i >= form.length) i = T.loop || 1; }
  },
  // The standings: the song again, each time from another place
  *board(T, { i = 0 } = {}){ const b = (T.board || 'A').split(' '); yield* this.CUES.song.call(this, T, { from: b[i % b.length] }); },
  // Reading: only the first few of them, and softly
  *read(T){ const P = this.part(T, 'T'); let at = 0; while (true) for (let b = 0; b < P.len / P.B; b += 4){ const tk = this.take(T, 'T', { from: b, to: b + 4, at, only: T.enter[0].split(' '), gain: T.soft || .8 }); yield tk; at += tk.len; } },
  // Thinking: the rest come in one after another; for the last five seconds
  // there is a chord a second, climbing, and the bell on the dot
  *think(T, { secs = 20, x2 }){
    const P = this.part(T, 'T'), beats = P.beats, loop = P.len / P.div, end = Math.min(5, secs), main = secs - end, want = main * T.bpm / 60; let at = 0;
    if (main > .5){
      // a whole number of bars if the tempo allows it, or of half bars, or at least of beats; whatever is left over leads in
      const N = [[beats, .07], [beats / 2, .05], [1, 9]].filter(([u]) => Number.isInteger(u)).map(([u, e]) => [Math.max(1, Math.round(want / u)) * u, e]).find(([n, e]) => Math.abs(n / want - 1) < e)[0], spb = main / N, rows = T.enter.map(r => r.split(' ')), R = rows.length, all = Math.ceil(N / beats), sec = Math.max(2, Math.min(8, Math.round(all / (R - 1)))), last = Math.floor((all - 1) / sec), stage = b => { const s = Math.floor(b / sec); return Math.min(R, (x2 ? 1 : 0) + (s === last && last > 1 ? R : s < R - 1 ? 2 + s : R - 2 + (s - R + 1) % 3)); }, up = x2 ? 2 : 0;
      let left = N, pos = (loop - N % loop) % loop, bar = 0; while (left > 0){ const here = beats - pos % beats, k = stage(bar); let n = Math.min(left, here), m = 1; while (m < 4 && n < left && (pos + n) % loop && stage(bar + m) === k){ n = Math.min(left, n + beats); m++; } const tk = this.take(T, 'T', { from: pos / beats, to: (pos + n) / beats, at, spb, up, only: rows.slice(0, k).flat(), gain: .86 + .14 * (N - left) / N }); yield tk; at += tk.len; left -= n; bar += m; pos = (pos + n) % loop; }
    }
    const K = this.part(T, 'K'); yield { ...this.take(T, 'K', { from: 5 - end, to: 5 + .5 / K.B, at: secs - end, spb: 1 / K.beats, up: x2 ? 2 : 0, swell: [.78, 1.05] }), fixed: true };
  },
  // Just before the answer: everything trembles, louder and louder, until it is shown
  *hush(T){ const H = this.part(T, 'H'), spb = 2.1 / (H.len / H.div); let at = 0; for (let i = 0; i < 6; i++){ const tk = this.take(T, 'H', { at, spb, swell: i ? [1, 1] : [.12, 1], tail: .8 }); yield tk; at += tk.len; } },
  // There it is. Nobody got it: something sadder
  *tada(T, { sad } = {}){ yield this.take(T, sad ? 'O' : 'R', { spb: sad ? 60 / Math.min(T.bpm, 104) : undefined, tail: 3 }); },
  // The last lap keeps time with the riders: two beats to every one of theirs.
  // plan: { beat (s), lead, charge, waits: [...], hold, sprint } counted in the riders' beats
  *race(T, { beat, lead, charge = 0, waits, hold, sprint }){
    const X = this.part(T, 'X'), K = this.part(T, 'K'), spb = beat / 2, half = 2 / X.beats, loop = Math.round(X.len / X.B / half), lp = (T.lead || 'none').split(' '), run = lead + charge, drops = []; let n = run; waits.forEach((w, g) => { n += w; if (g < waits.length - 1) drops.push(n); });
    for (let b = 0; b < n;){
      // at a photo finish time stands still, and only a few of them play
      const still = charge && b >= run, pos = b % loop, m = Math.min(4, n - b, loop - pos, charge && !still ? run - b : 9), tk = this.take(T, 'X', { from: pos * half, to: (pos + m) * half, at: b * beat, spb, ...(still ? { only: T.enter[0].split(' '), gain: .8 } : {}) });
      // whoever drops out gets a sad little phrase, and the leader rests for it
      for (const d of drops) if (d >= b && d < b + m){ const t = (d - b) * beat; tk.ev = tk.ev.filter(e => !lp.includes(e.c) || e.t < t - .03 || e.t > t + beat - .03).map(e => lp.includes(e.c) && e.t < t ? { ...e, d: Math.min(e.d, t - e.t) } : e); tk.ev.push(...this.take(T, 'O', { spb, only: lp }).ev.filter(e => e.t < beat * 1.2).map(e => ({ ...e, t: e.t + t })), { c: 'dr', m: 'z', t, d: 1, v: .9 }); }
      tk.ev.sort((a, b) => a.t - b.t); yield tk; b += m;
    }
    yield this.take(T, 'K', { from: 5 - hold - sprint, to: 5 + .5 / K.B, at: n * beat, spb: beat / K.beats, swell: [.7, 1.1], tail: 3.4 });
  },
  // Third, second… and the winner: three steps up, the fanfare, and the party
  *win(T){ const P = this.part(T, 'P'), p = this.take(T, 'P', { spb: .7 / P.beats, tail: 1 }); yield p; const w = this.take(T, 'W', { at: .7, spb: 60 / (T.parts.W.bpm || T.bpm) }); yield w; const form = T.form.split(' '); let at = .7 + w.len, first = true; for (const tk of this.CUES.song.call(this, T, { from: T.party || form[1] })){ yield { ...tk, at: at + tk.at }; } },
});
if (typeof document === 'undefined') Band.work(); else Pack.here.add('band.js');
}
