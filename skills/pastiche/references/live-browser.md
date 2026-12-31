# Measuring in a browser tool (default in the Claude app)

Works with any tool that runs JavaScript in a page. Tab must stay visible: hidden tabs stop animation frames.

1. Open the URL, wait 3 s, take a screenshot, then scroll and take one per screen.
2. Read `scripts/probe.min.js` and paste it whole as one JavaScript call. It defines `window.__rs` and changes nothing visible. It is lost on reload or navigation, so paste it once only: wrap it as `window.__mk = () => { ... }`, run `window.__rs = __mk(); window.name = __mk.toString()`, and on the next page restore it with `window.__rs = (0, eval)('(' + window.name + ')')()`. Clear `window.name` at the end. If a site's security policy blocks eval, paste again.
3. Results over about 1,000 characters are cut, so always wrap them in `__rs.cut(...)`:

| Need | Call |
|---|---|
| Map. If `sensitive` is true, stop | `__rs.cut(__rs.map())` |
| Fonts and icons. Save as `{"assets": ...}` in `capture.json`, then run `assets.mjs` | `__rs.cut(__rs.assets())` |
| Scroll-linked motion | `__rs.cut(await __rs.sweep(0, 3700, 20))` |
| Timed motion after a scroll | `__rs.cut(await __rs.record(() => __rs.jump(1700), 1500, '#section'))` |
| Timed motion after a click | `__rs.cut(await __rs.record(() => el.click(), 1200, '#section'))` |
| Geometry of a section | `__rs.cut(__rs.boxes('#section'))`, saved in `ref.boxes.json` |
| Storyboard of a scripted demo | `__rs.cut(await __rs.film(root, 30000))`, the demo must be on screen |

A sweep of 200 steps takes about 10 s. If a call times out (heavy pages do), split the range or pass a smaller root as the fourth argument. Variables declared in one call may not exist in the next: use `window.x`.

## Reactions (hover, press, click)

`:hover` answers only to the real pointer, so events sent from JavaScript show nothing.

1. Paste `scripts/touch.min.js` whole (it contains what it needs, `probe.min.js` is not required) and run `__rs.watch()`. From now on links and forms do not leave the page.
2. `__rs.cut(__rs.missed())` lists what to test, with positions in CSS pixels. A screenshot often has another scale: multiply by `screenshot width / innerWidth` before giving coordinates to the mouse.
3. In one batch: hover the item, wait 1 s, hover an empty place, wait 1 s, next item. Go through all openers in a row too, to see how the panel changes from one to the next.
4. With a panel open, take a screenshot, read its boxes, and hover its items without leaving it.
5. Click only what is safe: tabs, switches, accordions, menus. Never submit, buy, sign in or send.
6. `__rs.cut(__rs.told())` gives one text line per reaction. Save `__rs.touched()` for the comparison. Repeat until `__rs.missed()` is empty.

## Snapshot for the heat maps

Paste `scripts/snap.min.js` whole, then `window.S = await __rs.snap(); __rs.cut(S)`. It scrolls once through the page and returns no words, only shapes and styles. A long page gives 40,000 characters or more, so choose:

- **through screenshots, the default when the browser tool saves its pictures as files:** `await __rs.tiles(S)` tells how many pages, then for each page `__rs.tile(0)`, `__rs.tile(1)`... and one screenshot at full scale, then `__rs.tile()`. Read them back with `node untile.mjs --view 1920x959 --out ref.snap.json shot1.jpg shot2.jpg`. 40,000 characters fit in two pictures, checked by a sum. It works for any long result: words with their lengths, a storyboard, `__rs.touched()`.
- one section at a time, `await __rs.snap('#section')`, compared with `--ref` and `--clone` taken on the same section, or
- `__rs.save(S, 'home.snap.json')`, which offers the result as a file download. Ask the user first, then ask them to attach the file. On a computer linked to the conversation, read it from their folder instead.

For the clone, `snap.mjs` does the same thing. Both sides need the same width.

**Pages of the site:** `__rs.cut(__rs.siteText(await __rs.site()))`, after opening each menu once.

**Consent banners:** decline optional cookies. **Lazy content:** scroll the whole page once before `map()`.

**Exact values for the build:** read computed styles and rects of the main elements directly (font, size, line height, colour, gradient, radius, shadow, padding), a few selectors per call.

**Mobile without resizing the window:** add a same-origin iframe, `position:fixed;width:390px;height:844px`, `src` set to the page, wait for load, and read rects from `iframe.contentDocument`. If the site forbids framing (the frame stays grey), ask the user for a narrow window, or design the phone layout and say so in the report. A scrollbar takes about 15 px, so widths read 343 instead of 358.

Write the numbers into `spec.json` as you get them, with `innerWidth` x `innerHeight`, and capture the clone at that same size. When done, remove the iframe and close the tab you opened.
