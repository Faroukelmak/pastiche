#!/usr/bin/env node
// node capture.mjs --url URL --out DIR [--scenarios file.json] [--widths 1440,820,390] [--height 900]
//                 [--sign-in]  (password fields accepted: layout only, never on payment or banking pages)
// Runs probe.js on a page: map + screenshots per width, then every scenario at the first width.
// scenario: { id, y, wait, click: "css" | "text=…", jump: 1700, ms, root }  or  { id, sweep: [from, to, step] }
// find: "css" scrolls to that element: before a click, or as the measured jump itself (entrance reveals)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { createRequire } from 'node:module';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const here = path.dirname(fileURLToPath(import.meta.url)), url = arg('url'), out = arg('out');
if (!url || !out) { console.error('usage: --url URL --out DIR'); process.exit(1); }
const req = createRequire(process.env.PLAYWRIGHT_FROM ? path.join(process.env.PLAYWRIGHT_FROM, 'x.js') : path.join(here, 'x.js')), { chromium } = req('playwright');
const target = /^https?:/.test(url) ? url : pathToFileURL(path.resolve(url.split('#')[0])).href + (url.includes('#') ? url.slice(url.indexOf('#')) : ''), H = +arg('height', 900), widths = arg('widths', '1440,820,390').split(',').map(Number);
const probe = fs.readFileSync(path.join(here, 'probe.js'), 'utf8'), scen = arg('scenarios') ? JSON.parse(fs.readFileSync(arg('scenarios'), 'utf8')) : [];
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined }), res = { url: target, maps: {}, layout: {}, runs: {}, errors: [] };
const sel = arg('layout') ? JSON.parse(fs.readFileSync(arg('layout'), 'utf8')) : null;   // spec.json: also measure its layout selectors
const open = async w => { const p = await b.newPage({ viewport: { width: w, height: H }, bypassCSP: true }); p.on('pageerror', e => res.errors.push(e.message)); await p.goto(target, { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(1500); await p.evaluate(probe); return p; };
for (const w of widths) { const p = await open(w); const m = await p.evaluate(() => __rs.map()); res.maps[w] = m; res.assets ??= await p.evaluate(() => __rs.assets());
  if (m.sensitive === 'payment' || m.sensitive && !process.argv.includes('--sign-in')) { console.error(m.sensitive === 'payment' ? 'STOP: payment fields on this page. Do not rebuild it.' : 'STOP: password field. For the sign-in or sign-up page of the site being copied, read "Sign-in and sign-up pages" in SKILL.md, then add --sign-in.'); process.exit(2); }
  res.overflow = { ...res.overflow, [w]: await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) };
  // text cut at the screen edge: invisible to scrollWidth when a parent clips it
  res.cut = { ...res.cut, [w]: await p.evaluate(() => [...document.querySelectorAll('body *')].filter(e => { const t = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()), r = e.getBoundingClientRect(); if (!t || !r.width || (r.right <= innerWidth + 2 && r.left >= -2)) return false; for (let a = e; a && a !== document.body; a = a.parentElement) { const c = getComputedStyle(a); if (/auto|scroll/.test(c.overflowX) || a.getAttribute('aria-hidden') === 'true' || c.opacity === '0' || c.position === 'fixed' || a.getAnimations().some(x => x.effect.getTiming().iterations === Infinity)) return false; } return true; }).slice(0, 12).map(e => __rs.name(e)))  };
  if (sel) res.layout[w] = await p.evaluate(L => L.map(s => { const e = document.querySelectorAll(s.clone)[s.nth || 0]; if (!e) return null; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return { w: Math.round(r.width), h: Math.round(r.height), font: parseFloat(c.fontSize), radius: parseFloat(c.borderTopLeftRadius) }; }), sel.layout || []);
  for (let y = 0, i = 0; y < m.height && i < 14; y += H - 100, i++) { await p.evaluate(y => __rs.jump(y), y); await p.waitForTimeout(900); await p.screenshot({ path: path.join(out, `${w}-${String(i).padStart(2, '0')}.png`) }); }
  await p.close(); }
for (const s of scen) { const p = await open(widths[0]); const at = s.find ? await p.evaluate(q => { const e = document.querySelector(q), S = __rs.scroller(); return Math.max(0, e.getBoundingClientRect().top + S.scrollTop - innerHeight * .3); }, s.find) : 0;
  await p.evaluate(y => __rs.jump(y), s.find ? (s.click ? at : 0) : s.y || 0); await p.waitForTimeout(s.wait ?? 1200); if (s.find && !s.click) s.jump = at;
  if (s.click) await p.evaluate(c => { window.__t = c.startsWith('text=') ? [...document.querySelectorAll('button,a,[role=button]')].find(e => e.textContent.includes(c.slice(5))) : document.querySelector(c); }, s.click);
  const r = await p.evaluate(s => s.sweep ? __rs.sweep(...s.sweep) : __rs.record(() => { s.click && window.__t.click(); s.jump != null && __rs.jump(s.jump); }, s.ms || 2000, s.root || 'body'), s);
  res.runs[s.id] = r; console.log(`${s.id}: ${r.motions.length} motions` + (r.fps ? ` at ${r.fps} fps` : '')); await p.close(); }
fs.writeFileSync(path.join(out, 'capture.json'), JSON.stringify(res, null, 1)); await b.close();
for (const [w, l] of Object.entries(res.cut)) if (l.length) console.log(`CUT TEXT at ${w}px:`, l.slice(0, 5).join(' | '));
console.log('overflow', JSON.stringify(res.overflow), 'errors', res.errors.length, '→', path.join(out, 'capture.json'));
