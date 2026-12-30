# Colors that mean categories

**Goal:** people can tell the kinds apart, on any screen, with any eyes, and without a guess.

Use this for chart lines, instruments, teams, tags and map areas: any place where a color says "this is that kind". For on, off and wrong, see [states.md](states.md).

## Rules
1. **Never color alone.** Give each category a shape, a line style, an icon or its name beside it. About 1 man in 12 is color blind, and some people print in grey.
2. **Change the lightness too, not only the hue.** Red and green of the same lightness look alike to many people. A dark one and a light one don't.
3. **Measure every pair**, not only neighbors in the list. Any two can meet on the page.
4. **One category, one color, everywhere.** The chart, the filter, the tag and the text use the same one from `tokens.css`. A filter must not change the colors of what stays.
5. **Keep them apart from state colors.** If red means wrong on this site, no category is that red.
6. **Six is plenty.** With more, group the small ones as "Other", or show names and color only the chosen one.
7. Lines, dots and icons need 3 to 1 against the background, in each theme. Words need 4.5 to 1, so write the name in the text color and put a colored mark beside it.

## Check
```sh
node "${CLAUDE_SKILL_DIR}/scripts/colors.mjs" "#0b2a6f" "#e8590c" "#f5d547"
```
It measures the distance between every pair in OKLab, where equal steps look about equal. It does this for usual sight and for the three kinds of full color blindness: **protan** (no red), **deutan** (no green) and **tritan** (no blue). It needs 0.15 for usual sight and 0.07 for the others. These limits are ours. A well known safe set of eight colors, by Okabe and Ito, passes them.

If a pair is too close, make one lighter or darker before you change its hue. The example above passes the check, but the yellow is too pale for a thin line on white. The tool does not know your background.

Then look at the real page in grey. In Chrome, open the developer tools, then Rendering, then "Emulate vision deficiencies", and choose "Achromatopsia". Can you still name each category?

## Done when
`colors.mjs` passes, each category has a second sign, and someone named every category on the page in grey.
