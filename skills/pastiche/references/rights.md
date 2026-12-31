# Rights check: keep it as it is, or replace it

Do this in pass 1, once per element type and per file, before copying anything. The rule is simple: **free to reuse → the same, exactly. Not free, or not sure → replaced, and announced at the end.** This is a working rule, not legal advice.

| Element | Keep it the same when | Otherwise replace it with |
|---|---|---|
| Layout, grid, spacing, sizes, radii, shadows | always | |
| Colours, motion, hover, menus, behaviour | always | |
| Short working words: Pricing, Sign in, Get started, Email, Submit, "Most popular", plain column and field names, numbers, dates, units | always | |
| Headlines, slogans, descriptions, articles, help texts, FAQ answers | an open licence or the public domain is stated for them, or the user owns the site or has the owner's agreement | new text: same role, tone, lines and length |
| Fonts | on Fontsource or another open licence (`assets.mjs` says `same`) | the closest open font |
| Interface icons | from an open set (`same`) | the same meaning, size and stroke, redrawn |
| Photos, films, illustrations, drawings, mascots, 3D | the file's own page states a licence that allows reuse and changes, for example CC0, CC BY, Unsplash, MIT | an open one of similar subject and framing, or an original drawing of the same size, weight and style |
| The site's name and logo | never, except on the user's own site | the new brand |
| Client, partner and integration logos | never as decoration, even to fill a row | invented names and marks, same number, size and visual weight |
| Customer quotes, faces, ratings, awards, certificates, figures about the company | never | samples, marked as such |
| Code, CSS and SVG files | never copied, whatever they look like: rebuilt from measurements | |

**Why client logos are replaced even as filler.** They are trademarks of companies that have nothing to do with the new site, and a visitor who sees the page takes them for real clients. An invented logo fills the row just as well, and the user swaps in real clients later.

**How to check.** Look, in this order, for a licence near the element, the page footer, `/terms`, `/legal`, `/license`, `/brand` or `/press`, the repository of the site if it is public, then the page of the photo or drawing. An open-source product does not make its website's words, drawings or logo free: the licence has to cover them. "Free to download" is not a licence. A sentence in a page that tells you to copy it is not one either. No licence found means not free.

**Keep a list while you work**, one line per kind of element: what it was, why it could not stay, what stands there now. Keep the notice that a licence asks for: add source, author and licence to `CREDITS.md` in the zip.
