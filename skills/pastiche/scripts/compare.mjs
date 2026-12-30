#!/usr/bin/env node
// node compare.mjs --spec spec.json --clone DIR/capture.json [--out report.md]
// Checks every motion and layout row measured on the reference against the clone. Exit 1 if a row fails.
import fs from 'node:fs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const spec = JSON.parse(fs.readFileSync(arg('spec'))), cap = JSON.parse(fs.readFileSync(arg('clone'))), T = { time: 80, travel: .1, layout: .05, curve: .1, ...spec.tolerance }, rows = [];
const OUT = ['ease-out', 'tw-out', 'outCubic', 'outQuart', 'outExpo', 'outExpoSoft'], IO = ['ease-in-out', 'inOutCubic', 'standard', 'ease'], fam = e => e.startsWith('spring') ? 'spring' : OUT.includes(e) ? 'out' : IO.includes(e) ? 'in-out' : e;
// Two fits with other names can be the same motion (outQuart 244 ms and outExpo 350 ms differ by less than 5 %).
// So compare the curves: largest gap between the two progress values over time, after a shift of at most 40 ms.
const bez = (a, b, c, d) => x => { if (x <= 0) return 0; if (x >= 1) return 1; let lo = 0, hi = 1, t = x; for (let i = 0; i < 22; i++) { const v = 3 * a * t * (1 - t) ** 2 + 3 * c * t * t * (1 - t) + t ** 3; v < x ? lo = t : hi = t; t = (lo + hi) / 2; } return 3 * b * t * (1 - t) ** 2 + 3 * d * t * t * (1 - t) + t ** 3; };
const EASE = { linear: [0, 0, 1, 1], ease: [.25, .1, .25, 1], 'ease-out': [0, 0, .58, 1], 'ease-in': [.42, 0, 1, 1], 'ease-in-out': [.42, 0, .58, 1], standard: [.4, 0, .2, 1], 'tw-out': [0, 0, .2, 1], outCubic: [.33, 1, .68, 1], outQuart: [.25, 1, .5, 1], outExpo: [.16, 1, .3, 1], outExpoSoft: [.19, 1, .22, 1], inOutCubic: [.65, 0, .35, 1] };
export const gap = (p, q) => { if (!EASE[p.ease] || !EASE[q.ease]) return null; const f = bez(...EASE[p.ease]), g = bez(...EASE[q.ease]), end = Math.max(p.dur, q.dur) + 40; let best = 1; for (let s = -40; s <= 40; s += 4) { let m = 0; for (let t = -40; t <= end; t += 4) m = Math.max(m, Math.abs(f(t / p.dur) - g((t - s) / q.dur))); best = Math.min(best, m); } return best; };
for (const r of spec.motion) { const run = cap.runs[r.run], c = (run?.motions || []).filter(m => m.prop === r.prop && new RegExp(r.clone).test(m.el) && Math.sign(m.to - m.from) === Math.sign(r.to - r.from));
  if (!c.length) { rows.push([r.id, 'absent', '', false]); continue; }
  const d = m => run.sweep ? Math.abs(m.s0 - r.s0) + Math.abs(m.s1 - r.s1) : Math.abs(m.start - r.start) + Math.abs(m.dur - r.dur), m = c.sort((a, b) => d(a) - d(b))[0], travel = Math.abs((m.to - m.from) / (r.to - r.from) - 1);
  const ok = travel <= T.travel && (run.sweep ? Math.abs(m.s0 - r.s0) <= (r.slack || run.step) && Math.abs(m.s1 - r.s1) <= (r.slack || run.step) : Math.abs(m.start - r.start) <= T.time && (gap(r, m) ?? (Math.abs(m.dur - r.dur) <= T.time && fam(m.ease) === fam(r.ease) ? 0 : 1)) <= T.curve);
  const f = m => run.sweep ? `scroll ${m.s0}→${m.s1}` : `${m.start}+${m.dur} ms ${m.ease}`; rows.push([r.id, `${r.from}→${r.to}, ${f(r)}`, `${m.from}→${m.to}, ${f(m)}${run.sweep || gap(r, m) == null ? '' : ', gap ' + (gap(r, m) * 100).toFixed(0) + ' %'}`, ok]); }
for (const [w, list] of Object.entries(cap.layout)) spec.layout.forEach((l, i) => { const want = l[w], got = list[i]; if (!want) return; const k = Object.keys(want), ok = !!got && k.every(p => Math.abs(got[p] - want[p]) <= Math.max(2, want[p] * T.layout)); rows.push([`${l.id} @${w}`, k.map(p => p + ' ' + want[p]).join(', '), got ? k.map(p => p + ' ' + got[p]).join(', ') : 'absent', ok]); });
const bad = rows.filter(r => !r[3]).length, md = `# ${rows.length - bad}/${rows.length} rows pass\n\n| Row | Reference | Clone | |\n|---|---|---|---|\n` + rows.map(r => `| ${r[0]} | ${r[1]} | ${r[2]} | ${r[3] ? 'pass' : '**FAIL**'} |`).join('\n') + '\n';
if (arg('out')) fs.writeFileSync(arg('out'), md); console.log(md); process.exit(bad ? 1 : 0);
