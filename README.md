<h1 align="center">pastiche</h1>

<p align="center"><b>Any landing page's design. Your brand.</b><br>A Claude skill that measures a page you like, rebuilds it with a new brand, and checks the result with numbers.</p>

<p align="center">
  <a href="#install"><img src="https://img.shields.io/badge/Claude-skill-171717?style=flat-square&logo=claude&logoColor=white" alt="Claude skill"></a>
  <a href="https://agentskills.io"><img src="https://img.shields.io/badge/Agent_Skills-compatible-171717?style=flat-square" alt="Agent Skills compatible"></a>
  <a href="examples/halfpast"><img src="https://img.shields.io/badge/output-React_+_Tailwind-171717?style=flat-square&logo=react&logoColor=white" alt="Output: React and Tailwind"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-171717?style=flat-square" alt="MIT license"></a>
</p>

<p align="center">
  <a href=".github/assets/pastiche.mp4"><img src=".github/assets/video.webp" width="760" alt="The film: a website you love that is not yours; one command, /pastiche cal.com; its components burst out with their sizes; the page is rebuilt with a new name, new words and new photos; one line of the generated React changes the color of a component; every demo plays; the install command appears."></a>
</p>
<p align="center"><sub>The film, in 24 seconds. <a href=".github/assets/pastiche.mp4">Watch it with sound</a>.</sub></p>

> *Pastiche* (noun): a work that openly imitates the style of another.

Ask an agent to rebuild a page from a link and it makes one pass from a screenshot. The spacing is close, the motion is a guess, and the "video" in the hero is missing.

pastiche reads the real geometry, records the real motion and films the scripted demos. Then it builds, measures its own copy the same way, and compares the two.

## Install

```sh
npx skills add Faroukelmak/pastiche -g
```

In the Claude app, download `pastiche.skill` from the [releases](https://github.com/Faroukelmak/pastiche/releases) and add it in your skills settings, if your plan allows custom skills. Connect Claude in Chrome so it can measure the reference.

Then say what you want:

```text
/pastiche https://example.com for my brand, a bakery called Levain
/pastiche https://example.com, hero and pricing only
```

It has been tested in the Claude app. Other agents that read `SKILL.md` can install it, but they are untested.

## What it can do

The page below was rebuilt from cal.com for Halfpast, a brand that does not exist: 14 sections and six scripted demos, with a new logo, new copy and new photos. [Open the page](https://faroukelmak.github.io/pastiche/) or [read its code](examples/halfpast).

**The hero demo.** Four scenes, 22.9 seconds, a cursor that clicks at the measured moments. It is live HTML, not a video.

<p align="center"><img src=".github/assets/demo.webp" width="760" alt="A scripted product demo: a cursor books a time in a calendar, an assistant answers a question about it, a chat books a meeting, and a week view closes the loop."></p>

**Original and copy.** Same frame, same grid, same table. Different brand and words.

<p align="center"><img src=".github/assets/compare.webp" width="860" alt="Two pairs of screenshots, cal.com on the left and the copy on the right: an assistant window with a table of weeks, and part of the feature card grid. Positions and sizes match; names, texts, avatars and logos differ."></p>
<p align="center"><sub>Left: cal.com. Right: the copy.</sub></p>

**One line changed.** The result is React you can edit. Here only `--color-ink` changes, from `#242424` to `#ff4d1c`.

<p align="center"><img src=".github/assets/edit.webp" width="860" alt="The same booking demo playing twice, side by side. On the left the text and buttons are black, on the right they are orange. A time is picked and the booking is confirmed at the same moment in both."></p>

## What it takes, what it leaves

| Rebuilt from measurements | Replaced |
|---|---|
| sections, components, layout, spacing | brand and logo |
| type scale, colors, radii, shadows | every sentence |
| open fonts and icons | photos |
| scroll, entrance and hover motion | other companies' logos |
| scripted product demos | quotes and figures, marked as samples |

## How it works

1. **Study.** Every section, component and demo on the page.
2. **Layout.** The position and size of each box, then the grid behind them.
3. **Text.** New copy in the page's language, with the same role, length and line count.
4. **Page and title motion.** Reveals, stagger and scroll effects, each fitted to an easing curve.
5. **Component motion and demos.** A demo is filmed into a storyboard, then replayed from one clock.
6. **Verify.** The copy is measured with the same probe. Whatever still fails is listed in the report.

## Measured results

One full landing page, 14 sections, rebuilt at 1920 px from cal.com:

| Check | Result |
|---|---|
| Section heights, 13 sections compared | within 2 px |
| Box position | 9.6 px from the reference on average, 89 % overlap |
| Motion and size rows | 19 or 20 of 20 pass, depending on the run |
| Horizontal overflow at 1920, 820 and 390 px | none |

Part of the position error comes from the new text, which never has quite the same width. The phone layout, menus and footer details were designed, not measured.

## Limits

- It does not promise a pixel-perfect copy, and it says which rows failed.
- Canvas, WebGL, video and Lottie need the [reanimate](https://github.com/NiazMorshed2007/reanimate) skill. For a single animation, use reanimate directly.
- Phone layouts are only as good as what could be measured at that width.
- It stops on sign-in, payment, banking and government pages.
- Copy a design to learn from it or to start your own site, not to pass for someone else. Check the licenses of the fonts, icons and photos you ship.

## Repository

Only `skills/pastiche/` is installed. [`examples/halfpast/`](examples/halfpast) is the source of the page above, and `docs/` is its built version.

<details>
<summary>What's in the skill</summary>

| Path | What it is |
|---|---|
| `SKILL.md` | The six passes and their rules |
| `scripts/probe.js` | Runs in the page: geometry, fonts, icons, motion, easing fit, demo storyboard |
| `scripts/capture.mjs` | Runs the probe on the copy at several widths |
| `scripts/compare.mjs` | Checks motion and sizes. A curve passes if it stays within 10 % of the reference |
| `scripts/geometry.mjs` | Pairs boxes and reports overlap and distance |
| `scripts/assets.mjs` | Finds which fonts and icons are open |
| `templates/demo.tsx` | One-clock engine for scripted demos |

</details>

## Credits

Inspired by [reanimate](https://github.com/NiazMorshed2007/reanimate) by Niaz Morshed, and made to work next to it. No code from it is included.

## License

[MIT](LICENSE), except the example's photos, which keep [their own license](examples/halfpast/src/photos/CREDITS.md). The demo is a study of the technique. This project is not affiliated with or endorsed by Cal.com. Trademarks belong to their owners.
