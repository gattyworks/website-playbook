# Keep it light

A lot can move on a page and it can still be light. Our own [website](https://website.gattyworks.com) has a scroll scene, a chat, two clips and a moving footer. Its first view is under 200 KB.

```sh
node "${CLAUDE_SKILL_DIR}/scripts/speed.mjs" http://localhost:4173
```
Run it after step 5, after step 6 and before release. It loads the page like a cheap phone, scrolls through it and compares it with these limits. It says when this computer is too busy for the times to mean anything.

| What | Limit |
| --- | --- |
| First view | 500 KB |
| Whole page after scrolling | 1,500 KB |
| Scripts | 100 KB |
| One picture | 200 KB |
| Main thing shown | 2.5 seconds |
| Jumping while it loads | 0.1 |
| Slowest frames while scrolling | 20 milliseconds |

## Moving things
- Move `transform` and `opacity`. Moving blur, large shadows, size and position make a phone work much harder.
- Let the scroll choose a step, and let CSS play it. Don't move things a little on every scroll event.
- Play a clip only while it can be seen. Stop loops when they leave the screen.
- Remove sparkles and other small bits once they finish.
- A library for one animation is too much. Try CSS first.

## Pictures and clips
- Save at the largest size it is shown, and no larger. WebP at about 60 is right for most pictures.
- A soft or blurred background can be tiny. Ours went from 128 KB to 4 KB and looks the same.
- Set `width` and `height`, so nothing jumps. Use `loading="lazy"` for everything below the first screen, and never for the main picture.
- A clip: silent, short, at most 960px wide, in two file types. Name the codec in the type, because some phones accept a file and then can't play it. Put the lighter one first, and load nothing until it is near the screen.
- Shapes and icons are SVG.

## Fonts and scripts
- One or two font files, WOFF2, only the letters you need. The `preload` address must match the one in the CSS exactly, or the font loads twice.
- Add `defer` to scripts. Load a bot check, map or chat only when someone asks for it.

## When it is too heavy
Fix the heaviest file first. Then remove the movement that explains the least. If a page breaks a limit on purpose, write down why in `docs/playbook.md`.
