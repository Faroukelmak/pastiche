#!/usr/bin/env node
// node geometry.mjs --ref ref.boxes.json --clone clone.boxes.json     each file: { "section id": "<output of __rs.boxes(root)>" }
// Pairs every reference box with the best clone box of the same role (text and box may stand for each other: a badge is either) and reports, per section:
// mean IoU, mean centre error and mean size error in px, and the worst pairs.
import fs from 'node:fs';
const arg = k => process.argv[process.argv.indexOf('--' + k) + 1], A = JSON.parse(fs.readFileSync(arg('ref'))), B = JSON.parse(fs.readFileSync(arg('clone')));
const parse = s => { const [size, ...r] = s.split(';'); return { size: size.split('x').map(Number), list: r.map(v => { const [k, ...n] = v.split(' '); return [k, ...n.map(Number)]; }) }; };
const iou = (a, b) => { const w = Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]), h = Math.min(a[2] + a[4], b[2] + b[4]) - Math.max(a[2], b[2]); if (w <= 0 || h <= 0) return 0; return w * h / (a[3] * a[4] + b[3] * b[4] - w * h); };
let total = [], bad = 0; for (const id in A) { if (!B[id]) { console.log(`${id}: missing in clone`); bad++; continue; } const a = parse(A[id]), b = parse(B[id]), pairs = [], used = new Set(), cand = [];
  a.list.forEach((x, i) => b.list.forEach((y, j) => { if (x[0] === y[0] || (x[0] + y[0]).match(/^(tb|bt|is|si)$/)) { const d = Math.hypot(x[1] + x[3] / 2 - y[1] - y[3] / 2, x[2] + x[4] / 2 - y[2] - y[4] / 2); if (d < 160) cand.push([iou(x, y) - d / 1000 - (x[0] === y[0] ? 0 : .05), i, j, d]); } })); cand.sort((p, q) => q[0] - p[0]); const done = new Set();
  for (const [, i, j, d] of cand) if (!done.has(i) && !used.has(j)) { done.add(i); used.add(j); const x = a.list[i], y = b.list[j]; pairs.push({ i, iou: iou(x, y), d, s: Math.abs(x[3] - y[3]) + Math.abs(x[4] - y[4]), x, y }); }
  const m = f => pairs.reduce((s, p) => s + f(p), 0) / (pairs.length || 1), v = { cover: pairs.length / a.list.length, iou: m(p => p.iou), d: m(p => p.d), s: m(p => p.s) }; total.push(v);
  console.log(`${id}: size ${a.size.join('x')} -> ${b.size.join('x')} | paired ${pairs.length}/${a.list.length} | IoU ${v.iou.toFixed(2)} | centre ${v.d.toFixed(1)}px | size ${v.s.toFixed(1)}px`);
  if (process.argv.includes('--worst')) { pairs.sort((p, q) => p.iou - q.iou).slice(0, 5).forEach(p => console.log('   ', p.x.join(' '), '->', p.y.join(' '))); a.list.forEach((x, i) => done.has(i) || console.log('    unpaired', x.join(' '))); } }
const M = k => total.reduce((s, v) => s + v[k], 0) / total.length; console.log(`ALL: paired ${(M('cover') * 100).toFixed(0)}% | IoU ${M('iou').toFixed(2)} | centre ${M('d').toFixed(1)}px | size ${M('s').toFixed(1)}px`); process.exit(bad ? 1 : 0);
