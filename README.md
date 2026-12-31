<h1 align="center">pastiche</h1>

<p align="center"><b>Any website's design. Your brand.</b><br>A Claude skill that measures a site you like, rebuilds it with a new brand, and checks the result with numbers.</p>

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

If you do not say what to copy, it lists the page designs it found and asks once: only the landing page, the whole site, the whole site and the inside of the app, or your own choice.

You get one zip and nothing else: a React project with real pages, sample content and scripted demos. No server, no API, no key.

It has been tested in the Claude app. Other agents that read `SKILL.md` can install it, but they are untested.

## What it can do

The page below was rebuilt from cal.com for Halfpast, a brand that does not exist: 14 sections and six scripted demos, then pricing, sign-in and sign-up, with a new logo, new copy and new photos. [Open the page](https://faroukelmak.github.io/pastiche/) or [read its code](examples/halfpast).

**The hero demo.** Four scenes, 22.9 seconds, a cursor that clicks at the measured moments. It is live HTML, not a video.

<p align="center"><img src=".github/assets/demo.webp" width="760" alt="A scripted product demo: a cursor books a time in a calendar, an assistant answers a question about it, a chat books a meeting, and a week view closes the loop."></p>

**Original and copy.** Same frame, same grid, same table. Different brand and words.

<p align="center"><img src=".github/assets/compare.webp" width="860" alt="Two pairs of screenshots, cal.com on the left and the copy on the right: an assistant window with a table of weeks, and part of the feature card grid. Positions and sizes match; names, texts, avatars and logos differ."></p>
<p align="center"><sub>Left: cal.com. Right: the copy.</sub></p>

**It answers the mouse.** Every component is hovered, pressed and clicked, and the timing comes from the browser itself. This panel opens from "Talk to us" in 200 ms, like the original.

<p align="center"><img src=".github/assets/hover.webp" width="860" alt="The pointer goes along the menu of the copy. The Product, Uses and Resources panels open and resize, then a small panel asks for the size of the group."></p>

**More pages.** Pricing with its yearly switch and its hints, sign-in and sign-up. The forms are inert: they show a layout and send nothing.

<p align="center"><img src=".github/assets/pages.webp" width="860" alt="Three pages of the copy: pricing with four plans, sign-in over a dotted world map, and sign-up next to a wall of printed photos."></p>

**One line changed.** The result is React you can edit. Here only `--color-ink` changes, from `#242424` to `#ff4d1c`.

<p align="center"><img src=".github/assets/edit.webp" width="860" alt="The same booking demo playing twice, side by side. On the left the text and buttons are black, on the right they are orange. A time is picked and the booking is confirmed at the same moment in both."></p>

## A whole site

- **Every design, once.** A site with thousands of pages has a few dozen designs. pastiche groups them, rebuilds each one, and makes pages from a content file.
- **The chatbot too.** Its button, window, typing dots and pace, playing a written conversation.
- **The inside of the app.** You sign in, it looks. Requests that would change something are refused, no private word is read out, and the copy uses sample data. Use a demo account, and a product whose design you may copy.
- **A checked delivery.** Every link is followed, every page opened at three widths, and any trace of a backend is an error.

## Heat maps for what the eye misses

After each page, the copy is compared with the original part by part, and the differences are drawn as heat: layout, spacing, style and motion. Words and photos are ignored, since they are new on purpose.

<p align="center"><img src=".github/assets/heat.webp" width="860" alt="Two heat maps over a pricing page. On the left, layout: a missing line glows orange and a list pushed down by one pixel per row glows blue. On the right, style: a title with wider letters, a slightly different gray and a rounder card are marked."></p>
<p align="center"><sub>A test page with 12 planted defects, from one pixel to a missing line. All 12 were found, and none on two identical pages.</sub></p>

## What it takes, what it leaves

| Rebuilt from measurements | Replaced |
|---|---|
| sections, components, layout, spacing | brand and logo |
| type scale, colors, radii, shadows, short labels | texts, unless their license allows reuse |
| open fonts and icons | photos and drawings, unless their license allows reuse |
| scroll and entrance motion | other companies' logos |
| hover, press and click reactions, menus and pop-ups | prices, plans and certificates, marked as samples |
| scripted product demos | quotes and figures, marked as samples |

**Every element gets a rights check first.** What is free to reuse stays exactly the same: layout, colors, motion, open fonts and icons, button labels, and texts or images under an open license. The rest is replaced by an equivalent, and the final message lists what was replaced and by what. This is a working rule, not legal advice.

## How it works

0. **Scope.** It lists the site's page designs and asks what you want.
1. **Study.** Every section, component and demo on the page.
2. **Layout.** The position and size of each box, then the grid behind them.
3. **Text.** Short labels stay. The rest is new copy in the page's language, with the same role, length and line count.
4. **Page and title motion.** Reveals, stagger and scroll effects, each fitted to an easing curve.
5. **Reactions and demos.** A real mouse goes over every component. A demo is filmed into a storyboard, then replayed from one clock.
6. **Verify.** The copy is measured with the same probe. Heat maps show Claude what is left to correct. They stay behind the scenes: you only receive the zip.

## Measured results

One full landing page, 14 sections, rebuilt at 1920 px from cal.com:

| Check | Result |
|---|---|
| Section heights, 13 sections compared | within 2 px |
| Box position | 9.6 px from the reference on average, 89 % overlap |
| Motion and size rows | 19 or 20 of 20 pass, depending on the run |
| Menu bar reactions compared with the original | 11 of 11 pass |
| Kinds of component tried with a mouse on the copy, 4 pages | 81, none left out |
| Horizontal overflow, 4 pages, at 1920, 820 and 390 px | none |

Part of the position error comes from the new text, which never has quite the same width. The phone layout, the Resources menu and the footer details were designed, not measured. Two of the original's five menus were left out, and so was most of its long plan table.

## Limits

- It does not promise a pixel-perfect copy, and it tells you what is missing.
- Canvas, WebGL, video and Lottie need the [reanimate](https://github.com/NiazMorshed2007/reanimate) skill. For a single animation, use reanimate directly.
- Phone layouts are only as good as what could be measured at that width.
- It stops on payment, banking, health and government pages. Sign-in and sign-up pages are rebuilt as a layout only, and their forms do nothing.
- A site can have thousands of pages. It copies every design it lists, not every page.
- The whole-site mode, the chatbot and the signed-in mode are new. The landing page mode was tested on two live sites, these three on local pages only.
- The guard for signed-in pages cannot see everything an app does. Use a demo account.
- Copy a design to learn from it or to start your own site, not to pass for someone else. Check the licenses of the fonts, icons and photos you ship.

## Repository

Only `skills/pastiche/` is installed. [`examples/halfpast/`](examples/halfpast) is the source of the page above, and `docs/` is its built version.

<details>
<summary>What's in the skill</summary>

| Path | What it is |
|---|---|
| `SKILL.md` | The six passes and their rules |
| `references/rights.md` | What may stay the same, what is replaced, and by what |
| `scripts/probe.js` | Runs in the page: geometry, fonts, icons, motion, easing fit, demo storyboard |
| `scripts/touch.js` | Runs in the page: what each component does under the pointer, and the list of the site's pages |
| `scripts/touch.mjs` | Moves a real mouse over every component of a page |
| `scripts/touch-compare.mjs` | Compares the reactions of the original and the copy |
| `scripts/snap.js`, `snap.mjs` | Every part of a page with its place and style, without its words. Also the guard for signed-in pages |
| `scripts/untile.mjs` | Reads long measurements back from screenshots |
| `scripts/heat.mjs` | Compares two snapshots and draws the heat maps |
| `scripts/check-site.mjs` | Opens every page, follows every link, and refuses a backend |
| `templates/site/` | Starter: real addresses, content file, chatbot, sign-in, app shell |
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
