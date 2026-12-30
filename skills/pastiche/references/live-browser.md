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

**Consent banners:** decline optional cookies. **Lazy content:** scroll the whole page once before `map()`.

**Exact values for the build:** read computed styles and rects of the main elements directly (font, size, line height, colour, gradient, radius, shadow, padding), a few selectors per call.

**Mobile without resizing the window:** add a same-origin iframe, `position:fixed;width:390px;height:844px`, `src` set to the page, wait for load, and read rects from `iframe.contentDocument`. If the site forbids framing, ask the user for a narrow window. A scrollbar takes about 15 px, so widths read 343 instead of 358.

Write the numbers into `spec.json` as you get them, with `innerWidth` x `innerHeight`, and capture the clone at that same size. When done, remove the iframe and close the tab you opened.
