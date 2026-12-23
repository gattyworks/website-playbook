# Smooth first

**This comes before how it looks.** A beautiful page that stutters feels cheap, and most people arrive on a phone that is slower than yours. If a movement can't be smooth on a weak phone, make it simpler or leave it out.

```sh
node "${CLAUDE_SKILL_DIR}/scripts/speed.mjs" http://localhost:4173     # is it light?
node "${CLAUDE_SKILL_DIR}/scripts/smooth.mjs" http://localhost:4173    # is it smooth, and what is in the way?
```
Run both after step 5, after step 6 and before release. When you change a page that is already live, build the old version too and give `smooth.mjs` both. **A new version may not be heavier than the one it replaces.** Compare two local builds. A host can add its own scripts to the live page.

| What | Limit |
| --- | --- |
| Work for each frame while scrolling | 4 milliseconds on a computer. A phone can need four times as long, and has 16 |
| Slowest frames while scrolling, slowed four times | 20 milliseconds |
| Main thing shown | 2.5 seconds |
| Jumping while it loads | 0.1 |
| First view | 500 KB |
| Whole page after scrolling | 1,500 KB |
| Scripts | 100 KB |
| One picture | 200 KB |

## What makes scrolling heavy
From the worst to the smallest. Each one was in our own pages.

1. **Asking the page where things are, on every scroll.** `scrollY`, `getBoundingClientRect` and `offsetHeight` make the browser stop and work everything out again. One line that gave our header its shadow cost more than a whole animation library. Use an `IntersectionObserver`: the browser tells you when something arrives, and nothing runs in between. `smooth.mjs` names the function that asks.
2. **Moving parts inside one big drawing.** When one shape in an SVG moves, the whole SVG is drawn again. Give each moving part an element of its own with `will-change: transform`. The graphics chip then slides it.
3. **Animating anything except `transform` and `opacity`.** Blur, shadow, size, position and stroke are drawn again on every frame. For a glowing edge, draw it once and fade it in.
4. **Drawing what nobody sees.** `content-visibility: auto` skips far sections. Measure each one first and set `contain-intrinsic-size`, or the page jumps. Put a scene's layers away with `display: none` when it leaves the screen.
5. **See-through blur on phones.** `backdrop-filter` behind a fixed bar works on every frame. Use a nearly solid color there.
6. **Too many small things at once.** Move a line of text, not fifteen words. Remove sparks when they finish.

## Let weak devices have less
Count late frames while a scene plays. If a quarter of them are late, switch off the extras and keep the main movement: no sparks, no pushes, no change of shape. People on a slow phone get a simpler scene that is still smooth, and nobody has to choose.

## Measure honestly
- Your own computer hides the problem. Test slowed down.
- **One run proves nothing.** Clock speed and other programs can double a result. Let the versions take turns, use a fresh browser each time, and compare the middle run.
- **A page that isn't drawn looks wonderfully fast.** Chrome skips windows behind other windows. Check that the page scrolled and was drawn before you believe a number.
- If the runs differ by a third, say "no clear difference". The tool does this too.

## Pictures and clips
- Save at the largest size it is shown, and no larger. WebP at about 60 is right for most pictures.
- A soft or blurred background can be tiny. Ours went from 128 KB to 4 KB and looks the same.
- Set `width` and `height`, so nothing jumps. Use `loading="lazy"` for everything below the first screen, and never for the main picture.
- A clip: silent, short, at most 960px wide, in two file types. Name the codec in the type, because some phones accept a file and then can't play it. Put the lighter one first, and load nothing until it is near the screen. Play it only while it can be seen.
- Shapes and icons are SVG.

## Fonts and scripts
- One or two font files, WOFF2, only the letters you need. The `preload` address must match the one in the CSS exactly, or the font loads twice.
- Add `defer` to scripts. Load a bot check, map, chat or animation library only when someone is about to need it.

## When it is too heavy
Fix the biggest cause first and measure again. Then remove the movement that explains the least. If a page breaks a limit on purpose, write down why in `docs/playbook.md`.
