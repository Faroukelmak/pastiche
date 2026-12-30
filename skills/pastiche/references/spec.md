# spec.json

```json
{ "reference": "https://ref.site", "measured": "date, browser, viewport",
  "tolerance": { "time": 80, "travel": 0.1, "layout": 0.05, "curve": 0.1 },
  "motion": [
    { "id": "panel slides in", "run": "sweep", "clone": "^div.panel", "prop": "x", "from": 300, "to": 0, "s0": 240, "s1": 1020 },
    { "id": "tab fade out", "run": "tab", "clone": "tab-grid", "prop": "opacity", "from": 1, "to": 0, "start": 14, "dur": 195, "ease": "ease-in-out" } ],
  "layout": [ { "id": "card", "clone": ".card", "nth": 0, "1440": { "w": 344, "h": 102, "radius": 24 }, "390": { "w": 358 } } ] }
```

- `run` is a scenario id. `clone` in `motion` is a regular expression on the probe's element name, `tag#id.class1.class2.class3 "first 24 characters of text"`. In `layout` it is a CSS selector.
- `prop`: opacity, x, y, scale, rotate, w, h, blur, radius, text. Scroll rows use `s0`/`s1` in pixels; timed rows use `start`/`dur` in ms.
- A scroll row passes within one sweep step at each end (`slack` overrides it, with a reason). A timed row passes within 80 ms on start and duration, 10 % on travel, and the same easing family.
- Choose ids or a first class on the clone's moving elements that make the expression unambiguous.
- `x` and `y` include translate only, from `transform`. The separate CSS `translate` property is not read: animate `transform` in the clone, or measure that row with reanimate.
