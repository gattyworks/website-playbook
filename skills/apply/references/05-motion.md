# 5. Motion

**Goal:** motion shows where something came from, then gets out of the way.

**Smooth first.** Read [speed.md](speed.md) before you design a movement. For one big scroll scene, see [gsap.md](gsap.md).

**Between sections, a plain line is the normal choice.** When the owner asks for a transition, read [section-transitions.md](section-transitions.md). It decides which one, how many and how long, so that a site keeps one style.

## Rules
1. **One thing moves.** Decide what never moves. It is usually the main action.
2. **Objects travel, words fade.** Letters that slide and resize are hard to read and look blurry.
3. **It can turn around.** Closing halfway through opening reverses from where it is. Use transitions for this, not keyframes. Page and layout glides are the exception: the browser cannot reverse them, so a second press finishes the first at once and starts the next. The right final state is what matters there.
4. **Leaving is faster than arriving.** And it does leave. Nothing that opens smoothly may snap shut, or the other way round.
5. **Things seen often move least.** No movement on typing, and none on a menu used all day.
6. **Reduced motion keeps the information.** Remove travel, scale and rotation. Keep a short fade, and let people still drag.
7. **Never make people wait for an entrance.** Someone who flings the page must see it, not blank space. Measure the scroll speed over a tenth of a second. Above about two screens a second, show everything here and one screen ahead at once. After a jump, whatever was passed is simply there.
8. **Nothing runs unseen.** Loops stop when hidden and continue without a jump. A loop that lasts over 5 seconds needs a way to pause it.

These values beat a general skill that says something else. A shorter site rule beats these.

Small parts have ready motion in [components.md](components.md).

## Times that worked
| Movement | Time |
| --- | --- |
| Hover and press color | 150ms |
| Menu bars to cross | 220ms |
| Size menu | 160ms in |
| Dialog | 300 to 320ms in, 180 to 200ms out |
| Phone drawer | 410ms in, 240ms out |
| Picture between list and article | 380ms, `cubic-bezier(.22, .75, .18, 1)` |
| List to Blocks | 420ms, `cubic-bezier(.3, .7, .1, 1)`. The switch pill takes 260ms |
| Titles during a page change | Out in 90ms, in over 140ms after a 220ms wait |

## The gliding picture
Cross-document view transitions, with no library. In `blog.css`:
- `@view-transition { navigation: auto; }` stands in a small `<style>` in the head of each blog page, before any stylesheet, so **only blog pages glide**. Do not put it in a stylesheet: Chrome can decide before that file arrives, and then the page just changes. A strict content security policy must allow that `<style>`, by its hash or with `'unsafe-inline'` for styles. Both pages must opt in. If one stylesheet serves the whole site, skip the transition in `pageswap` and `pagereveal` on other pages. Do not rely on the referrer, because a strict policy hides it.
- Each story sets `--art`, `--title` and `--copy` names. The article uses the same `--art` and `--title`.
- The old picture hides at once and the new one fills the moving box with `object-fit: cover`. That avoids a double image.
- Add `<link rel="expect" href="#note-art" blocking="render">` in the head of an article, and the same for the end of the list. Without it a slow page paints before the picture has arrived, and the glide happens only sometimes.
- The header has its own name, so it stays still.
- For List and Blocks, add a class to the root that drops the page's own name. Then only the cards are captured and the page stays usable. Call `skipTransition()` if someone presses again.
- Browsers without support simply change pages.

## Check
Watch at normal speed, then slowed down. Press twice quickly. Press Escape mid-way. Use Back. Turn on reduced motion. Resize during a movement. Do it in a **visible** tab, because hidden tabs slow animation down.

`blog.mjs` (step 4) confirms that the glide happened and that reduced motion stops it. It cannot say whether the glide looks right. The audit looks for movement only as a page loads, so also open the menu, a dialog and any moving part with reduced motion on.

Count every movement on the pages you are checking, including scroll effects and the shared header.

**Then watch it on the live site, five times or more.** On one site the glide ran every time locally and 1 time in 9 live.

Then run `speed.mjs` and `smooth.mjs`. A page full of motion must still be light, and never heavier than the page it replaces.

## Done when
You can say why each movement exists, closing a dialog halfway turns around, quick presses end in the right state, nothing travels with reduced motion on load or after a press, and both speed tools pass.

**Skills:** `better-motion`, `emil-design-eng`, `inclusive-interaction:motion-sensitivity`.
