# One big scene with GSAP

Read this only for a scroll story or another scene with many parts that depend on each other. For hovers, menus, dialogs, folds, forms and page changes, use CSS and the ready parts. A library makes those heavier and no better.

## Is it worth it?
| | |
| --- | --- |
| It gives you | One timeline that can stop, turn round and run back from any point. Shapes that turn into other shapes. Text that arrives by line or word. Springs and bounces that agree with each other |
| It costs | About 26 KB for the core, 16 for ScrollTrigger, 9 for MorphSVG and 3 for SplitText, compressed. More work on every frame than CSS |
| It does not give you | Smoothness. A badly built scene is slow with it too |

**Use it when all three are true:** the scene explains something, it has parts that must react to each other, and CSS would need a pile of timers to do it. One scene for each site is plenty.

GSAP is free for commercial sites, with every plugin, under its own [standard license](https://gsap.com/standard-license). It is not open source. It may not be used to build a visual animation tool that competes with Webflow, which owns it. Keep the notices in the files. If the license doesn't suit the owner, use the Web Animations API.

For the commands, load GreenSock's own skills from https://github.com/greensock/gsap-skills if the project has them. The rules here decide how it is used.

## How we build it
1. **The page works without it.** Draw the finished or first state in HTML and CSS. If the file fails, or the visitor asked for less motion, the page is still and complete.
2. **Load it late.** After the page is up, or at the first touch or scroll. Serve it from your own site.
3. **Load only the parts you use.** A few invisible markers and an `IntersectionObserver` can choose the step, and then you don't need ScrollTrigger.
4. **The scroll chooses the step, and the timeline finishes the move.** Tying every pixel of scroll to the movement looks good in a demo. Then people stop halfway and read half a word.
   ```js
   gsap.to(timeline, { time: rests[step], duration: Math.min(2.4, .35 + far * .75), ease: "sine.inOut" });
   ```
   Turning round works by itself, because the same timeline runs back.
5. **Each moving part is its own element** with a layer of its own. Animate `x`, `y`, `scale`, `rotation` and `autoAlpha`, and nothing else.
6. **Let the parts notice each other.** A piece lands, and the ones beside it move a little, less the farther they are. This is what makes a scene feel alive.
7. **Clean up.** Build inside `gsap.context()` and call `revert()` before you build again for a new width.
8. **Extras can go.** Follow "Let weak devices have less" in [speed.md](speed.md).

## Check
Scroll slowly, fling to the end, turn round halfway, go back to the top, turn the phone, switch on reduced motion, and block the library's file. Then compare with what it replaces:
```sh
node "${CLAUDE_SKILL_DIR}/scripts/smooth.mjs" <new address> <old address>
```

## Done when
Nobody can stop the scene in a broken state, the still page has the same information, and the new version is not heavier than the old one.
