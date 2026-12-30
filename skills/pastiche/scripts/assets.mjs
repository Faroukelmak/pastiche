#!/usr/bin/env node
// node assets.mjs --capture DIR/capture.json
// Which fonts and icons of the reference can be used as they are? Fonts: looked up on Fontsource (open licences only).
// Icons: path data matched against open icon libraries, installed once in ./.icons next to this script.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), cap = process.argv[process.argv.indexOf('--capture') + 1], A = JSON.parse(fs.readFileSync(cap)).assets;
const npm = (...a) => execFileSync('npm', a, { encoding: 'utf8', shell: process.platform === 'win32', stdio: ['ignore', 'pipe', 'ignore'] }).trim(), out = { fonts: [], icons: [] };
const SYSTEM = /^(-apple-system|system-ui|ui-|blinkmac|arial|helvetica|georgia|times|segoe|sans-serif|serif|monospace|menlo|consolas|courier)/i;
for (const f of A.fonts) { const base = f.family.replace(/^__/, '').replace(/_[0-9a-f]{6}$/i, '').replace(/\s+(variable|vf)$/i, ''), slug = base.replace(/([a-z])([A-Z])/g, '$1-$2').replace(/[_\s]+/g, '-').toLowerCase();
  let hit = SYSTEM.test(base) ? 'system font' : ''; for (const s of new Set([slug, base.replace(/[_\s]+/g, '-').toLowerCase()])) { if (hit) break; for (const scope of ['@fontsource-variable', '@fontsource']) if (!hit) try { hit = `${scope}/${s} (${npm('view', `${scope}/${s}`, 'license')})`; } catch {} }
  out.fonts.push({ family: base, weights: f.weights, chars: f.chars, status: hit ? 'same' : 'check', use: hit || 'licence unknown: look it up' }); }
const LIBS = ['lucide-static', 'heroicons', '@tabler/icons', '@phosphor-icons/core', 'bootstrap-icons', 'remixicon'], dir = path.join(here, '.icons');
if (A.icons.length && !fs.existsSync(path.join(dir, 'node_modules'))) { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'package.json'), '{"private":true}'); execFileSync('npm', ['i', '--silent', '--ignore-scripts', ...LIBS], { cwd: dir, stdio: 'ignore', shell: process.platform === 'win32' }); }
const norm = d => d.replace(/[\s,]+/g, ' ').replace(/ ?([a-zA-Z-]) ?/g, '$1').toLowerCase(), index = new Map();
const ATTR = ['d', 'points', 'x', 'y', 'width', 'height', 'rx', 'cx', 'cy', 'r', 'x1', 'y1', 'x2', 'y2'], real = d => !/m0 ?0h24v24h0z/.test(d);
const shapes = t => [...t.matchAll(/<(path|rect|circle|ellipse|line|polyline|polygon)\b([^>]*)>/g)].map(([, tag, a]) => tag + ' ' + ATTR.map(k => a.match(new RegExp(`\\s${k}="([^"]*)"`))?.[1]).filter(Boolean).join(';'));
const walk = (p, lib) => { for (const e of fs.readdirSync(p, { withFileTypes: true })) { const q = path.join(p, e.name); if (e.isDirectory()) walk(q, lib); else if (e.name.endsWith('.svg')) { const t = fs.readFileSync(q, 'utf8'), ds = shapes(t).map(norm).filter(real); if (!ds.length) continue; const k = ds.join('|'); if (!index.has(k)) index.set(k, `${lib}: ${path.relative(path.join(dir, 'node_modules', lib), q)}`); } } };
if (A.icons.length) for (const l of LIBS) { const p = path.join(dir, 'node_modules', l); if (fs.existsSync(p)) walk(p, l); }
for (const i of A.icons) { const hit = i.d.length && index.get(i.d.map(norm).filter(real).join('|')); out.icons.push({ near: i.near, size: i.size, cls: i.cls.slice(0, 40), status: hit ? 'same' : 'custom', use: hit || 'draw an original one' }); }
if (A.iconFonts.length) out.iconFonts = A.iconFonts;
fs.writeFileSync(path.join(path.dirname(cap), 'assets.json'), JSON.stringify(out, null, 1));
for (const k of ['fonts', 'icons']) console.log(`${k}: ${out[k].filter(x => x.status === 'same').length}/${out[k].length} usable as they are\n` + out[k].map(x => `  ${x.status.padEnd(6)} ${x.family || x.near || x.cls || 'icon'} → ${x.use}`).join('\n'));
