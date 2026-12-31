# Halfpast

The site that [pastiche](../../README.md) built from cal.com, for a scheduling tool that does not exist. Every name, sentence, booking and figure is a sample.

```sh
npm install
npm run dev      # work on it
npm run build    # writes one self-contained page to docs/index.html
```

Pages: home, `#/pricing`, `#/sign-in`, `#/sign-up`. The two forms are inert: nothing typed there is read, kept or sent.

To change the main color, edit `--color-ink` in `src/cal.css`. The demos are in `src/cal-demos.tsx`, and each one is a function of a single time `t`.

Photos keep their own license: see [`src/photos/CREDITS.md`](src/photos/CREDITS.md). They are not covered by the MIT license.
