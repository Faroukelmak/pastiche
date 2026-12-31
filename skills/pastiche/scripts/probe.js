/* pastiche in-page probe. Works in Playwright (addScriptTag) or any browser tool (paste as JS).
   __rs.map()                      sections, tokens, repeated components
   await __rs.record(fn, ms, root) run fn, sample every frame for ms, return fitted motions
   await __rs.sweep(a, b, step)    step the scroll, return scroll-linked motions (value vs scroll position)
   __rs.jump(y)                    scroll the real scroller (window or inner container) */
window.__rs = (() => {
  const r1 = v => Math.round(v * 10) / 10;
  const scroller = () => { const d = document.scrollingElement; if (d.scrollHeight > innerHeight + 40) return d;
    return [...document.querySelectorAll('body *')].filter(e => e.scrollHeight > e.clientHeight + 200 && /auto|scroll/.test(getComputedStyle(e).overflowY)).sort((a, b) => b.clientHeight * b.clientWidth - a.clientHeight * a.clientWidth)[0] || d; };
  const name = e => { const c = (e.getAttribute('class') || '').split(/\s+/).filter(Boolean).slice(0, 3).join('.'); const t = (e.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 24); return e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (c ? '.' + c : '') + (t ? ' "' + t + '"' : ''); };
  const seen = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; };

  function map() {
    const s = scroller(), top = s === document.scrollingElement ? 0 : s.getBoundingClientRect().top, tally = {};
    const add = (k, v, n = 1) => { if (!v || v === 'none' || v === 'normal' || v === '0px' || v === 'rgba(0, 0, 0, 0)') return; (tally[k] ??= {})[v] = (tally[k][v] || 0) + n; };
    const groups = {};
    for (const e of document.querySelectorAll('body *')) { if (!seen(e)) continue; const c = getComputedStyle(e), r = e.getBoundingClientRect();
      const txt = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join('');
      if (txt) { add('color', c.color, txt.length); add('type', [c.fontFamily.split(',')[0].replace(/["']/g, ''), c.fontSize, c.lineHeight, c.fontWeight, c.letterSpacing].join(' / '), txt.length); }
      add('background', c.backgroundColor, Math.round(r.width * r.height / 1e3)); add('radius', c.borderRadius); add('shadow', c.boxShadow); if (c.display.includes('flex') || c.display.includes('grid')) add('gap', c.gap);
      if (e.children.length && e.parentElement) { const sig = x => x.tagName + (x.children.length ? '(' + [...x.children].slice(0, 6).map(sig).join() + ')' : ''); const same = [...e.parentElement.children].filter(x => x.tagName === e.tagName && sig(x) === sig(e)).length; if (same > 1 && r.height > 24) { const k = name(e.parentElement); groups[k] ??= { count: same, item: name(e), size: [Math.round(r.width), Math.round(r.height)] }; } }
    }
    const topN = (o, n) => Object.entries(o || {}).sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0]);
    const main = document.querySelector('main') || document.body, sections = [];
    const walk = e => { for (const c of e.children) { const r = c.getBoundingClientRect(); if (r.height < 60) continue; if (r.height > innerHeight * 4 && c.children.length) walk(c); else sections.push({ el: name(c), y: Math.round(r.top - top + s.scrollTop), h: Math.round(r.height), w: Math.round(r.width) }); } };
    walk(main);
    return { viewport: [innerWidth, innerHeight], scroller: s === document.scrollingElement ? 'window' : name(s).slice(0, 60), height: s.scrollHeight, sections,
      tokens: { color: topN(tally.color, 8), background: topN(tally.background, 8), type: topN(tally.type, 14), radius: topN(tally.radius, 8), shadow: topN(tally.shadow, 5), gap: topN(tally.gap, 8) },
      components: Object.entries(groups).map(([parent, g]) => ({ parent, ...g })).slice(0, 14),
      sensitive: document.querySelector('input[autocomplete*="cc-"],input[name*="cardnumber" i],iframe[src*="stripe.com"],iframe[src*="paypal.com"],iframe[src*="adyen.com"],iframe[src*="braintree"]') ? 'payment' : document.querySelector('input[type=password]') ? 'password' : false };
  }

  const bez = (a, b, c, d) => x => { if (x <= 0) return 0; if (x >= 1) return 1; let lo = 0, hi = 1, t = x; for (let i = 0; i < 22; i++) { const v = 3 * a * t * (1 - t) ** 2 + 3 * c * t * t * (1 - t) + t ** 3; v < x ? lo = t : hi = t; t = (lo + hi) / 2; } return 3 * b * t * (1 - t) ** 2 + 3 * d * t * t * (1 - t) + t ** 3; };
  const EASE = { linear: [0, 0, 1, 1], ease: [.25, .1, .25, 1], 'ease-out': [0, 0, .58, 1], 'ease-in': [.42, 0, 1, 1], 'ease-in-out': [.42, 0, .58, 1], standard: [.4, 0, .2, 1], 'tw-out': [0, 0, .2, 1], outCubic: [.33, 1, .68, 1], outQuart: [.25, 1, .5, 1], outExpo: [.16, 1, .3, 1], outExpoSoft: [.19, 1, .22, 1], inOutCubic: [.65, 0, .35, 1] };
  const LUT = Object.fromEntries(Object.entries(EASE).map(([k, v]) => { const f = bez(...v); return [k, Array.from({ length: 101 }, (_, i) => f(i / 100))]; }));
  const at = (l, x) => { if (x <= 0) return 0; if (x >= 1) return 1; const i = x * 100 | 0; return l[i] + (l[i + 1] - l[i]) * (x * 100 - i); };
  function fit(T, V) {
    const a = V[0], b = V[V.length - 1], n = V.map(v => (v - a) / (b - a)), over = Math.max(...n) - 1, t0 = T[0], len = T[T.length - 1] - t0; let best = { rmse: 9 };
    for (const k in LUT) { let c = { rmse: 9, start: t0, dur: len }; for (const st of [len / 8, len / 24, 4]) { const p = c; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 6; j++) { const s = p.start + i * st, d = p.dur + j * st; if (d < 16) continue; let q = 0; for (let m = 0; m < T.length; m++) q += (at(LUT[k], (T[m] - s) / d) - n[m]) ** 2; q = Math.sqrt(q / T.length); if (q < c.rmse) c = { rmse: q, start: s, dur: d, ease: k }; } } if (c.rmse < best.rmse) best = c; }
    return { ease: over > .02 ? 'spring(+' + Math.round(over * 100) + '%)' : best.ease, start: Math.round(best.start), dur: Math.round(best.dur), rmse: +best.rmse.toFixed(3) };
  }

  async function record(fn, ms = 2000, root = 'body', max = 900) {
    const s = scroller(), R0 = typeof root === 'string' ? document.querySelector(root) : root;
    // on a long page keep the elements nearest to the screen, not the first ones in the document
    const near = () => { const l = [...R0.querySelectorAll('*')].filter(e => !e.closest('svg') || e.tagName === 'svg'); if (l.length <= max) return l; const d = new Map(l.map(e => { const r = e.getBoundingClientRect(); return [e, Math.max(0, r.top - innerHeight, -r.bottom)]; })), keep = new Set([...l].sort((x, y) => d.get(x) - d.get(y)).slice(0, max)); return l.filter(e => keep.has(e)); };
    const all = near(), ser = new Map(), T = [];
    const read = e => { const c = getComputedStyle(e), m = c.transform === 'none' ? new DOMMatrix() : new DOMMatrix(c.transform), blur = /blur\(([\d.]+)/.exec(c.filter);
      return { opacity: +c.opacity, x: m.e, y: m.f, scale: Math.hypot(m.a, m.b), rotate: Math.atan2(m.b, m.a) * 57.3, w: e.offsetWidth || 0, h: e.offsetHeight || 0, blur: blur ? +blur[1] : 0, radius: parseFloat(c.borderTopLeftRadius) || 0, text: e.children.length ? 0 : (e.textContent || '').length }; };
    const t0 = performance.now(); const take = () => { T.push(performance.now() - t0); for (const e of all) { let l = ser.get(e); l || ser.set(e, l = { i: T.length - 1, v: [] }); if (l.dead) continue; if (!e.isConnected || !e.getClientRects().length) { if (l.v.length) l.dead = true; else l.i = T.length; continue; } l.v.push(read(e)); } };
    const mo = new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1 && all.length < max * 1.5) for (const e of [n, ...n.querySelectorAll('*')]) if (!e.closest('svg') && !all.includes(e)) all.push(e); }))); mo.observe(typeof root === 'string' ? document.querySelector(root) : root, { childList: true, subtree: true });
    take(); await fn?.(); { const have = new Set(all); for (const e of near()) have.has(e) || all.push(e); } await new Promise(ok => { const f = () => { take(); performance.now() - t0 < ms ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); }); mo.disconnect();
    const EPS = { opacity: .02, x: .6, y: .6, scale: .004, rotate: .5, w: 1.5, h: 1.5, blur: .2, radius: .5, text: 1 }, out = [];
    for (const [e, l] of ser) for (const p in EPS) { const V = l.v.map(o => o[p]), Tl = T.slice(l.i, l.i + V.length); if (V.length < 3) continue; if (Math.max(...V) - Math.min(...V) <= EPS[p]) continue;
      const emit = (i0, i1) => { const a = V[i0], b = V[i1]; let k = i0; for (let m = i0; m <= i1; m++) if (Math.abs(V[m] - a) > Math.abs(V[k] - a) + 1e-6) k = m;
        // there-and-back (fade out, swap, fade in): split at the turning point; small overshoots stay whole (springs)
        if (k > i0 && k < i1 && Math.abs(V[k] - a) > EPS[p] && Math.abs(V[k] - b) > .3 * Math.abs(V[k] - a)) { let k2 = k; while (k2 < i1 && Math.abs(V[k2 + 1] - V[k]) < 1e-4) k2++; emit(i0, k); emit(k2, i1); return; }
        if (Math.abs(b - a) <= EPS[p]) return; const o = { el: e, prop: p, from: +a.toFixed(2), to: +b.toFixed(2) };
        if (Tl[i1] - Tl[i0] < 45 || i1 - i0 < 3) Object.assign(o, { ease: 'instant', start: Math.round(Tl[i0 + 1]), dur: 0, rmse: 0 }); else Object.assign(o, p === 'text' ? { ease: 'typing', start: Math.round(Tl[i0]), dur: Math.round(Tl[i1] - Tl[i0]), rmse: 0 } : fit(Tl.slice(i0, i1 + 1), V.slice(i0, i1 + 1))); out.push(o); };
      let i = 1; while (i < V.length) { if (Math.abs(V[i] - V[i - 1]) < 1e-4) { i++; continue; } let j = i, still = 0; while (j < V.length - 1 && still < 7) { j++; still = Math.abs(V[j] - V[j - 1]) < 1e-4 ? still + 1 : 0; } emit(i - 1, j - still); i = j + 1; } }
    // width/height ripple through ancestors and children: keep the outermost element of each identical window
    const keep = out.filter(o => !(/^[wh]$/.test(o.prop) && out.some(q => q !== o && q.prop === o.prop && q.el !== o.el && q.el.contains(o.el) && Math.abs(q.start - o.start) < 60)));
    return { frames: T.length, fps: Math.round(T.length / T[T.length - 1] * 1000), scrollTop: Math.round(s.scrollTop), motions: keep.sort((a, b) => a.start - b.start).map(o => ({ ...o, el: name(o.el) })) };
  }
  async function sweep(from, to, step = 20, root = 'body', max = 700) {
    const all = [...document.querySelector(root).querySelectorAll('*')].filter(e => !e.closest('svg') && e.getClientRects().length).slice(0, max), S = [], ser = new Map(all.map(e => [e, []])), raf = () => new Promise(r => requestAnimationFrame(r));
    for (let y = from; y <= to; y += step) { jump(y); await raf(); await raf(); S.push(y);
      for (const e of all) { const c = getComputedStyle(e), m = c.transform === 'none' ? new DOMMatrix() : new DOMMatrix(c.transform); ser.get(e).push({ opacity: +c.opacity, x: m.e, y: m.f, scale: Math.hypot(m.a, m.b), w: e.offsetWidth || 0, h: e.offsetHeight || 0 }); } }
    const EPS = { opacity: .02, x: 1, y: 1, scale: .004, w: 2, h: 2 }, out = [];
    for (const [e, l] of ser) for (const p in EPS) { const V = l.map(o => o[p]); let i = 1; while (i < V.length) { if (Math.abs(V[i] - V[i - 1]) < 1e-3) { i++; continue; } let j = i; while (j < V.length - 1 && Math.abs(V[j + 1] - V[j]) >= 1e-3) j++;
      const a = V[i - 1], b = V[j], n = j - i + 1; if (Math.abs(b - a) > EPS[p]) { let q = 0; for (let k = i - 1; k <= j; k++) q += (a + (b - a) * (k - i + 1) / n - V[k]) ** 2; out.push({ el: e, prop: p, from: +a.toFixed(2), to: +b.toFixed(2), s0: S[i - 1], s1: S[j], nonlinear: +(Math.sqrt(q / (n + 1)) / Math.abs(b - a)).toFixed(3) }); } i = j + 1; } }
    return { sweep: true, step, motions: out.filter(o => !(/^[wh]$/.test(o.prop) && out.some(q => q !== o && q.prop === o.prop && q.el !== o.el && q.el.contains(o.el) && Math.abs(q.s0 - o.s0) <= step))).map(o => ({ ...o, el: name(o.el) })) };
  }
  // fonts really used by visible text, and the shapes of every small svg icon
  function assets() {
    const fonts = {}, icons = new Map(), clean = f => f.split(',')[0].replace(/["']/g, '').trim();
    for (const e of document.querySelectorAll('body *')) { if (!seen(e)) continue; const n = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join('').length; if (n) { const c = getComputedStyle(e), f = clean(c.fontFamily); (fonts[f] ??= { chars: 0, weights: new Set() }).chars += n; fonts[f].weights.add(c.fontWeight); } }
    for (const s of document.querySelectorAll('svg')) { const r = s.getBoundingClientRect(); if (!r.width || r.width > 64 || r.height > 64) continue; const d = [...s.querySelectorAll('path,rect,circle,ellipse,line,polyline,polygon')].map(p => p.tagName + ' ' + ['d', 'points', 'x', 'y', 'width', 'height', 'rx', 'cx', 'cy', 'r', 'x1', 'y1', 'x2', 'y2'].map(a => p.getAttribute(a)).filter(Boolean).join(';')); const k = d.join('|') || s.innerHTML.slice(0, 200); if (!icons.has(k)) icons.set(k, { cls: s.getAttribute('class') || '', viewBox: s.getAttribute('viewBox'), size: Math.round(r.width), d, near: (s.parentElement?.innerText || s.parentElement?.getAttribute('aria-label') || '').trim().slice(0, 24) }); }
    return { fonts: Object.entries(fonts).sort((a, b) => b[1].chars - a[1].chars).map(([family, f]) => ({ family, chars: f.chars, weights: [...f.weights].sort() })), icons: [...icons.values()].slice(0, 120), iconFonts: [...document.querySelectorAll('i[class*="fa-"],[class*="material-symbols"],[class*="material-icons"]')].map(e => e.className + ' ' + e.textContent.trim()).filter((v, i, a) => a.indexOf(v) === i).slice(0, 60) };
  }
  // film: storyboard of a scripted UI demo (fake cursor, typing, dialogs). Returns events with times, relative to root.
  async function film(root, ms = 20000, every = 80) {
    const R = typeof root === 'string' ? document.querySelector(root) : root, live = new Map(), ev = [], t0 = performance.now(), sec = t => (t / 1000).toFixed(2);
    const shot = () => { const b = R.getBoundingClientRect(), op = new Map([[R, 1]]), o = e => { if (op.has(e)) return op.get(e); const c = getComputedStyle(e), v = c.visibility === 'hidden' || c.display === 'none' ? 0 : +c.opacity * (e.parentElement ? o(e.parentElement) : 1); op.set(e, v); return v; }, now = new Map();
      for (const e of R.querySelectorAll('*')) { const svg = e.tagName === 'svg'; if (!svg && e.closest('svg')) continue; const t = svg ? '' : [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim().replace(/\s+/g, ' '), cur = /cursor|pointer(?!-events)/i.test(e.getAttribute('class') || '') && !/cursor-(pointer|default|text)/.test(e.getAttribute('class')); if (!t && !cur && !/IMG|INPUT|TEXTAREA|VIDEO|CANVAS/.test(e.tagName) && !svg) continue;
        const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || o(e) < .3 || r.bottom < b.top || r.top > b.bottom) continue; now.set(e, { t: t || e.value || (cur ? '[cursor]' : '[' + e.tagName.toLowerCase() + ']'), x: Math.round(r.x - b.x), y: Math.round(r.y - b.y), w: Math.round(r.width), h: Math.round(r.height), bg: getComputedStyle(e).backgroundColor }); }
      return now; };
    let first = true; while (performance.now() - t0 < ms) { const T = performance.now() - t0, now = shot();
      for (const [e, n] of now) { const p = live.get(e); if (!p) { if (!first) ev.push({ k: '+', T, end: T, e, n }); live.set(e, { ...n }); continue; }
        if (p.t !== n.t) { const l = ev.findLast(v => v.e === e && v.k === 'text' && T - v.end < 500); if (l) { l.end = T; l.to = n.t; l.c++; } else ev.push({ k: 'text', T, end: T, e, from: p.t, to: n.t, c: 1, n }); }
        if (Math.hypot(p.x - n.x, p.y - n.y) > 3) { const l = ev.findLast(v => v.e === e && v.k === 'move' && T - v.end < 300); if (l) { l.end = T; l.b = [n.x, n.y]; } else ev.push({ k: 'move', T, end: T, e, a: [p.x, p.y], b: [n.x, n.y], n }); }
        if (p.bg !== n.bg) ev.push({ k: 'bg', T, end: T, e, n, from: p.bg, to: n.bg });
        live.set(e, { ...n }); }
      for (const [e, p] of live) if (!now.has(e)) { ev.push({ k: '-', T, end: T, e, n: p }); live.delete(e); }
      first = false; await new Promise(r => setTimeout(r, every)); }
    const S = R.getBoundingClientRect(), lines = [`film ${Math.round(S.width)}x${Math.round(S.height)}, ${ms / 1000}s`], q = s => JSON.stringify(s.slice(0, 60)); let last = null;
    for (const v of ev.sort((a, b) => a.T - b.T)) { const at = `${v.n.x},${v.n.y} ${v.n.w}x${v.n.h}`;
      if ((v.k === '+' || v.k === '-') && last && last.k === v.k && v.T - last.T < 60) { lines[lines.length - 1] += ` | ${q(v.n.t)}${v.k === '+' ? ' @' + at : ''}`; continue; }
      lines.push(v.k === '+' ? `${sec(v.T)} + ${q(v.n.t)} @${at}` : v.k === '-' ? `${sec(v.T)} - ${q(v.n.t)}` : v.k === 'text' ? `${sec(v.T)}-${sec(v.end)} ${v.c > 3 ? 'types' : 'text'} ${q(v.from)} -> ${q(v.to)} (${v.c} steps)` : v.k === 'move' ? `${sec(v.T)}-${sec(v.end)} move ${q(v.n.t)} ${v.a} -> ${v.b}` : `${sec(v.T)} bg ${q(v.n.t)} ${v.from} -> ${v.to}`); last = v; }
    return lines.join('\n');
  }
  // boxes: geometry of everything visible, for the numeric layout comparison. role x y w h font
  function boxes(root, max = 160) {
    const R = typeof root === 'string' ? document.querySelector(root) : root || document.body, b = R.getBoundingClientRect(), out = [];
    for (const e of R.querySelectorAll('*')) { if (e.closest('svg') && e.tagName !== 'svg') continue; const r = e.getBoundingClientRect(), c = getComputedStyle(e); if (r.width < 8 || r.height < 8 || c.visibility === 'hidden') continue; const text = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()), box = c.boxShadow.replace(/rgba\(0, 0, 0, 0\)[^,]*,?/g, '').trim().length > 6 || c.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(c.borderTopWidth) > 0;
      const role = text ? 't' : /IMG|VIDEO|CANVAS/.test(e.tagName) ? 'i' : e.tagName === 'svg' ? 's' : box ? 'b' : ''; if (role) out.push([role, Math.round(r.x - b.x), Math.round(r.y - b.y), Math.round(r.width), Math.round(r.height), role === 't' ? parseFloat(c.fontSize) : parseFloat(c.borderTopLeftRadius) || 0]); if (out.length >= max) break; }
    return `${Math.round(b.width)}x${Math.round(b.height)};` + out.map(o => o.join(' ')).join(';');
  }
  // instant: a page with smooth scrolling would otherwise delay every measured start
  const jump = y => { scroller().scrollTo({ top: y, behavior: 'instant' }); };
  const brief = r => (r.sweep ? 'scroll sweep' : r.frames + 'f ' + r.fps + 'fps @' + r.scrollTop) + '\n' + r.motions.map(m => r.sweep ? `${m.el} | ${m.prop} ${m.from}→${m.to} | scroll ${m.s0}→${m.s1} nl${m.nonlinear}` : `${m.el} | ${m.prop} ${m.from}→${m.to} | ${m.start}+${m.dur} ${m.ease} r${m.rmse}`).join('\n');
  // browser tools truncate long strings: return slices, without url queries that some tools block
  const cut = v => { const s = (typeof v === 'string' ? v : v.motions ? brief(v) : JSON.stringify(v)).replace(/\?[^\s"')]*=[^\s"')]*/g, ''), o = []; for (let i = 0; i < s.length; i += 900) o.push(s.slice(i, i + 900)); return o; };
  return { cut, film, boxes, map, assets, record, sweep, jump, brief, scroller, name, fit };
})();
