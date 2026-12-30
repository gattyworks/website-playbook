# 6. Images

**Goal:** pictures of the real thing that make sense at thumbnail size.

The process follows [aso-shots](https://github.com/ceorkm/aso-shots) (MIT, by ceorkm), adapted from app stores to websites. **For App Store or Google Play pictures, use the full skill**, which comes with this playbook as `app-store-screenshots`. It has 18 styles, copy rules and exact store sizes.

## Process
1. **Words first.** Write a table: picture, one idea, headline, small line. Agree it with the owner before designing.
2. **One look, three ways.** Make the first picture in up to three looks. Let the owner choose.
3. **Use the real thing.** Photograph the running site or product. Never redraw it or fake a screen. Use invented data in place of customer data.
4. **Make the set** in the sizes that will be used.
5. **Check as a thumbnail**, then at full size.

| Size | Pixels | For |
| --- | --- | --- |
| Preview | 1200 × 630 | Link previews. Every main page and article |
| Square | 1080 × 1080 | Posts and carousels |
| Story | 1080 × 1920 | Stories. Keep words between 270 and 1540 from the top |
| Wide | 1920 × 1080 | Slides and headers |
| Article art | 1200 × 480 | Blog list and article |

For a page where people can save pictures, follow [shots-page.md](shots-page.md). It has the tabs, sizes, styles and carousels every site should have.

## Rules
- The preview address in the page is a full one, starting with `https://`. Apps show no picture for `/og/home.jpg`. `audit.mjs` reports it.
- One idea and one colored line in each picture. Three to five words, benefit first.
- Claims are true. No invented ratings, users or logos.
- The object may touch a letter only when the word still reads at a glance. **The script reports every overlap. A person decides.**
- Dark parts disappear on dark backgrounds. Check each picture in each look.
- Leave 40px at the edges. Avoid small text.
- Save JPEG for posting, a small WebP for the page and a double-size WebP for large downloads.

## The glow behind the object
The part of the Fidgets pictures people remember is the light: a slow, silky band of color with a little grain, and one real object sitting in it. `backdrop.js` draws it. It is a still picture made with a small shader, so there is nothing to download and it is sharp at any size.

Add `glow` to a look:
```js
glow: { colors: ["#10131a", "#2457d6", "#8fb0ff", "#2457d6", "#141d38", "#10131a"], seed: 8, bend: 0.3 }
```
- **Colors go from the bottom to the top: calm, deep, brand, light, deep, calm.** The calm ends hold the words. One bright band crosses the middle, behind the object. Use the site's own brand color.
- On a light site do the same from paper: paper, pale, brand, brand, pale, paper.
- **Try ten seeds.** Keep the one where the bright band passes behind the object and away from the words. `bend` makes deeper folds, `scale` makes more of them, `angle` turns the flow.
- The light should seem to come from the object. Match its color to something lit on it.
- Use it for one look out of three to five. If every picture glows, none does.
- The script measures the words against the real pixels and stops when they are too faint.

## Carousels: one line through every slide
A carousel is **one wide picture cut into slides**, not five separate ones. People swipe to see where the line goes. Add `carousels` to `shots.config.mjs`.

- **One line wanders through every slide**, a little playful, with a loop on one or two of them. It enters each slide exactly where it left the last. It never goes through words.
- **The glow runs on too**, so the whole strip shares one flow of light.
- **Put an object across a join.** Half a toy at the edge is the best reason to swipe.
- The line should mean something for this brand: a wire, a thread, a road, icing, a pen stroke. Change its color and weight to suit.
- One to three words a slide. The first asks, the middle ones show, the last says what to do. Five slides is plenty.
- The script checks that neighboring slides meet, and that the line stays clear of the words. Still look at the whole strip side by side.

For App Store sets, the same idea is in `app-store-screenshots`, in the panorama styles.

## Tool
Edit `shots.config.mjs`, run the site, then:
```sh
node "${CLAUDE_SKILL_DIR}/scripts/shots.mjs" shots.config.mjs --site http://localhost:4173
```
It photographs parts of the site, fits the words, checks edges, missing pictures and overlaps, and saves one sheet of thumbnails. It exits with an error until problems are fixed. **Open the sheet and look at every picture.** Use `--only story` to redo some.

`${CLAUDE_SKILL_DIR}` is the folder that holds SKILL.md. The starter build picks up `/assets/og/<page>.jpg` for each page and falls back to `index.jpg`. An article uses `/assets/og/blog-<slug>.jpg`.

## Link previews
Use a full `https://` address, 1200 × 630, JPEG or PNG and well under 600KB, with alt text. Apps keep old previews for days, so change the file name when the picture changes. Policy pages can share the home preview.

Check the weight with [speed.md](speed.md).

## Done when
A person has looked at every picture. Sizes are measured, not assumed. Previews load from the live address.

**Skills:** `app-store-screenshots`, included, for app stores and for ideas on headlines and styles.
