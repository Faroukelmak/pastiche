#!/usr/bin/env node
// node snap.mjs --url URL --out DIR [--width 1440] [--height 900] [--name page]
// Measures one page with snap.js: DIR/<name>.snap.json and a full picture DIR/<name>.png
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { createRequire } from 'node:module';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; }, here = path.dirname(fileURLToPath(import.meta.url)), url = arg('url'), out = arg('out', '.rs'), name = arg('name', 'page'); if (!url) { console.error('usage: --url URL --out DIR'); process.exit(1); }
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM ? path.join(process.env.PLAYWRIGHT_FROM, 'x.js') : path.join(here, 'x.js'))('playwright'), target = /^https?:/.test(url) ? url : pathToFileURL(path.resolve(url.split('#')[0])).href + (url.includes('#') ? url.slice(url.indexOf('#')) : '');
fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined }), p = await b.newPage({ viewport: { width: +arg('width', 1440), height: +arg('height', 900) }, bypassCSP: true });
await p.goto(target, { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(1200); await p.evaluate(fs.readFileSync(path.join(here, 'snap.js'), 'utf8')); const s = await p.evaluate(() => __rs.snap()); s.url = target;
fs.writeFileSync(path.join(out, name + '.snap.json'), JSON.stringify(s)); await p.screenshot({ path: path.join(out, name + '.png'), fullPage: true }); await b.close(); console.log(`${name}: ${s.items.split(';').length} parts, ${s.sections.length} sections, ${s.live} moving by themselves, ${s.page.join('x')}`);
