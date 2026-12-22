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

## Rules
- One idea and one colored line in each picture. Three to five words, benefit first.
- Claims are true. No invented ratings, users or logos.
- The object may touch a letter only when the word still reads at a glance. **The script reports every overlap. A person decides.**
- Dark parts disappear on dark backgrounds. Check each picture in each look.
- Leave 40px at the edges. Avoid small text.
- Save JPEG for posting, a small WebP for the page and a double-size WebP for large downloads.

## Tool
Edit `shots.config.mjs`, run the site, then:
```sh
node "${CLAUDE_SKILL_DIR}/scripts/shots.mjs" shots.config.mjs --site http://localhost:4173
```
It photographs parts of the site, fits the words, checks edges, missing pictures and overlaps, and saves one sheet of thumbnails. It exits with an error until problems are fixed. **Open the sheet and look at every picture.** Use `--only story` to redo some.

`${CLAUDE_SKILL_DIR}` is the folder that holds SKILL.md. The starter build picks up `/assets/og/<page>.jpg` for each page and falls back to `index.jpg`. An article uses `/assets/og/blog-<slug>.jpg`.

## Link previews
Use a full `https://` address, 1200 × 630, JPEG or PNG and well under 600KB, with alt text. Apps keep old previews for days, so change the file name when the picture changes. Policy pages can share the home preview.

## Done when
A person has looked at every picture. Sizes are measured, not assumed. Previews load from the live address.

**Skills:** `app-store-screenshots`, included, for app stores and for ideas on headlines and styles.
