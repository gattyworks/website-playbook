# Transitions: names, choices and times

**Most sites don't need these. Use them only when the owner asks for a transition.** A plain line between two sections is the normal, finished choice, and our best pages use it. Never add one because this file exists, never list it as missing work in an audit, and never lower a score for it. You may mention once that they exist. This file is a shelf of ideas that already work and that a person has judged, so nobody has to invent one from nothing.

**Goal:** someone says "something cool between these two sections", and you can name it, decide if it fits, and build it the same way every time.

See them all working: open `components/joins.html` through a local server. The code is [joins.js](../components/joins.js) and [joins.css](../components/joins.css), about 5 KB compressed, with no library.

See them on a whole page: open `components/joins-picker.html`. Choose a mood, scroll the sample shop, copy the code.

## Decide in this order
0. **Did the owner ask?** If not, stop here.
1. **Is there a line to cross?** If both sections have the same color, or the next one is a list, a price or a form, use nothing. A plain edge is a choice. On most pages at least half of the lines are plain.
2. **What is the relation?** Pick the family from the table below. One site uses **one lead family**, and at most one quiet helper. Write both in `DESIGN.md`.
3. **How loud may it be?** Spend from the budget.
4. **Set color, not style.** Only colors, sizes and the picture change from line to line. Shape, direction and timing stay the same on the whole site.
5. Build it, look at it on a phone, then try the page without it. If nobody would miss it, take it out.

### The families
| Family | Says | Members | Fits |
| --- | --- | --- | --- |
| **One thing grows** | "Come closer, this is next" | widen, dot, takeover, window, panel | Bold color, big type, food, products, launches |
| **Soft** | "Same story, new chapter" | blend, a color that fades | Photography, travel, wellness, long reading |
| **Depth** | "Leave that behind" | push back | Dark, cinematic, one product at a time |
| **Edge** | "Friendly cut" | curve, slant | Play, children, sport. The best helper for "grows" |
| **Same object** | "This is the one you saw" | [the gliding picture](05-motion.md#the-gliding-picture), between pages only | List to detail |
| **Screen effect** | "Look what we can do" | luma reveal, page cover, line flash, noise dissolve, datamosh, ink, glitch | A picture changing inside its frame, or a whole page change. **Never the line between two sections** |

Families that go together: grows + edge. The gliding picture between pages goes with all of them. Do not mix grows with depth, or edge with soft. They push the eye in opposite ways, and the page looks like a sample book.

### The budget
| Loudness | Which | How many on a page |
| --- | --- | --- |
| 0 | Plain edge | As many as you like. At least half |
| 1 | Blend, curve, slant | Up to 3 |
| 2 | Widen, push back | Up to 2 |
| 3 | Dot, takeover, window, panel | 1, at the most important line |

- **Never loud on both sides of one section.** After a 3, the next line is a 0 or a 1.
- A section with its own scroll scene gets a 0 or a 1 on each side.
- Count them with `node scripts/joins.mjs <page address>`. It lists every line and warns when the page is over the budget.
- Never the same loud one twice in a row. A quiet one may repeat, and should. That is what makes it a style.

## The transitions
"Line" is the border between two sections. 0% is the bottom of the screen and 100% is the top. These times are built in.

| Name | What you see | Moves while the line is | Laptop | Phone | Use it when | Not when | Our call |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Blend** | One color fades into the next | Does not move | 38% of the screen tall | At least 160px | The colors are related, or a photo ends in sky | Yellow to white, red to green: the middle turns to mud | **Yes.** Try it first for quiet sites |
| **Widen** (expanding panel) | The next section opens from the middle to both edges. The opening uncovers its words, and they settle upward one after another | 4 to 56%. Words until 66 to 81% | Starts at half the width, round corners of 3.5rem | Starts at two thirds, 2.25rem | Any words, light or dark | Two in a row. Sharp corners, which look like a mistake | **Yes.** Set the shape with `--join-open`: round corners or an arch |
| **Curve** (animated edge) | One tall hill, **or a shape the brand already has**. It keeps its shape to the middle of the screen, then lies down | 40 to 92% | Hill 13rem, shapes 6rem | Hill 5rem, shapes 2.5rem | As the quiet helper | The section above needs that much free space at its end. No shape in the brand: use the hill, never borrow one | **Yes** |
| **Slant** (animated edge) | One diagonal that lies down | 10 to 85% | Same | Same | Sport, speed | Beside curves | **Yes, instead of curve** |
| **Push back** | The last section gets smaller and darker behind the next | 0 to 100% | To 87%, almost black | Same | One full-screen picture after another | Text that people are still reading | **Yes, over pictures** |
| **Dot** (typography zoom) | A sentence ends, and you go into its full stop. The words grow with it and pass you | Pinned for 1.2 screens. Grows for 6 to 68% of it. The words are gone when they are 14 times as big | One big sentence of 2 to 4 words | Two lines at the most | The most important line of the page | Words people must read again | **Yes, once** |
| **Takeover** (fullscreen) | A picture grows until it is the screen | Pinned for 1 screen. Grows for 0 to 70% | Starts at 45% | Starts at 60%. Check the crop | A picture worth looking at | A stock photo, or a portrait phone that cuts out the subject | **Yes, once** |
| **Window** | A shape from the brand opens until the view behind it is the whole screen. The view stays still | Pinned for 1.2 screens. Opens for 4 to 70% | An arch, a third of the screen wide | 60% wide. Choose which side of the photo shows | A place, a room, a view | The shape means nothing to the brand | **Yes, once** |
| **Panel** | A short message with a tab of the next color right under it. They climb together, then the tab opens to the whole screen | Pinned for 1.2 screens. Climbs until 32%, open at 70% | 16% wide | 38% wide | One new thing, a launch | Beside another loud one. A gap between the message and the tab: 1.25rem is right | **Yes, once** |
| **Small shapes on the edge** (bubbles, pixels) | A still row of small shapes on the line | | 8 to 12 across | 4 or 5 | Never on its own. Use Curve with `data-edge`, so the shapes lie down | The shape is not in the brand | **Only as a Curve** |
| **Tilt, travel, journey, grow** | An edge that stays leaning. One object that moves to the next section. One object that gains details over three steps. A section that starts small and comes closer, words and all | | | | | We built all four. The owner looked at them and said no | **No** |
| **Stacked sheets** | Rounded sheets slide over each other at every line | | | | | The owner of a real site rejected it at once: "the cards fold up into each other" | **No** |

### What the reel really does
Seven of these ideas come from [a reel by kopp](https://www.instagram.com/reel/DhTjvyRBzd3/). We watched it frame by frame and measured the pictures on 24 December 2026. "Line" means the same as above. Everything in it follows the scroll in a straight way, with no easing of its own.

| In the reel | What moves | Measured | Ours |
| --- | --- | --- | --- |
| Animated edges, bubbles | Nothing. A still row of half circles sits on the line | | No |
| Animated edges, pixels | Squares in two blues, closed at the top and more open near the dark side | | No |
| Animated edges, diagonal | The line starts flat and leans more and more. The section above gets darker | One side is higher by 4% of the screen at 20%, 13% at 60% and 18% at 90%. The light falls to a third | Slant does the opposite, so it is flat when people read. We tried this one too, and the owner said no |
| Fullscreen takeover, pinned | A picture grows from the middle under a still title | From 18% of the width | Ours starts at 45%. It is calmer, and the picture can be seen from the start |
| Fullscreen takeover, not pinned | A photo grows while it climbs | 46% wide at 61%, 90% wide at 90%, full at 100% | The same idea without a pinned scene |
| Seamless blend | A pinned photo. Fog rises from the bottom until the screen is white, then the next words fade in | The bottom is white first, the top last | Ours is a strip of color between two sections. Lighter, and quieter |
| Typography zoom | Two words grow until the inside of one letter is the screen | Each step grows by the same share, as ours does | Dot goes into the full stop, so the next screen is one clean color |
| Expanding panel | A dark tab waits at 13 to 15% wide. One starts to grow at 25%, the other only at 70%, and both finish pinned | Full, or 91% with a frame | Panel |
| Push back | The last section shrinks from the first moment and loses its light | At 65%: 91% of its size and 40% of its light | Ours stopped at 93% and half dark. Now 87% and almost black at the end |
| Shared elements | Three cards on a pile open into three columns. A phone grows until its screen is the page | | No. Tried and rejected |

### Screen effects
These need a canvas or WebGL. They change **what is inside a frame**, or cover the whole screen while the page changes. They cannot work on a line between two sections, because both sections stay on the page as you scroll.

| Name | What you see | Time | Use it when | Our call |
| --- | --- | --- | --- | --- |
| **Luma reveal** | The new picture comes through the light parts first, then the dark | 800ms | Two photos swap in one frame, such as before and after | [luma.js](../components/luma.js), 2 KB. **Yes, for pictures only** |
| **Page cover** | Four to six calm columns in the brand's colors come down, the page changes, and they leave | 480ms to cover and 480ms to clear on a laptop, a little less on a phone | Page changes on a site with strong colors | [cover.js](../components/cover.js), 1.5 KB. **Yes** |
| **Line flash** | The new content is there at once. Wavy lines in the old colors flash over it | At its strongest after 200 to 300ms, gone at 480ms | A small card or a cover that changes | No reason yet. [Example, MIT](https://21st.dev/@educalvolpz/components/shader-reveal-luma-transition). Its name says luma reveal, but it does not dissolve one picture into another |
| **Noise dissolve, ink** | The new picture spreads like a stain | 600 to 900ms | Film, music, art | With care |
| **Datamosh** | Columns of flat color, narrow on the left and wide on the right, fall from the top. The right side goes first, both ways | 500ms to cover, 480ms to clear | Page changes on a music, fashion or event site | **No for shops, health, money and tools.** It looks like a fault. [Example, MIT](https://21st.dev/@rama/components/fancy-datamosh-transition) |
| **Glitch, pixel sort** | The picture breaks up | Under 300ms | One moment, never often | Almost never. No flashing: more than 3 flashes in a second can harm people |

Rules for all of them: load the code only when it is first needed, keep the plain picture in the HTML, use a short fade when someone asks for less motion or has no WebGL, and stop the canvas when it is off screen. The two examples were watched and timed in their live previews. Luma reveal and page cover are our own code. Noise, ink, glitch and pixel sort are not built.

## Going out
Coming in gets all the love, and then the way out snaps shut.

| Leaving | How | Time |
| --- | --- | --- |
| A section | The next one arrives. Never also animate the old one, except in push back | With the scroll |
| A dialog or sheet | Back the way it came | 180 to 200ms |
| A page | The shared picture glides and the rest fades | 90ms out, 140ms in |
| A chosen item in a set | Old words fade out first, then new words fade in. Two texts on top of each other can't be read | 120ms, then 200ms |
| Next and Previous | Next comes from the right, Previous from the left. The frame and buttons stay still | 250 to 320ms |
| Up and down between steps | A small move of 24px with a fade. Not a full screen | 250ms |

Easing: things that arrive use `cubic-bezier(.2, .8, .2, 1)`. Things that leave use `cubic-bezier(.4, 0, 1, 1)`. Anything tied to the scroll is **linear**, because the hand is already the easing.

## The first screen
One brand moment while the page opens is fine when the owner wants it.
- Under 2 seconds, and only on arrival. Not when someone comes back from another page of the site.
- Any press, key or scroll ends it at once. The page is ready underneath.
- It must end where the page begins: the shape lands in the logo, the color becomes the background.
- Don't store a note in the browser to remember it, unless the privacy page says so. The way the page was reached is enough.

## Laptop and phone
- **A phone gets the same family with less travel.** Never a different transition.
- Pinned scenes: 1.2 screens of extra scroll at the most on both. People can't tell how long it will last.
- Use `svh`, not `vh`, or the phone's address bar makes the scene jump.
- Check that everything in a pinned scene fits a 360 x 640 screen. If it doesn't, don't pin it. Measure **after the site's font has loaded**, and with CSS transitions fully off.
- Nothing may make the page wider than the screen while it waits. Look for it at every 500px, not only at the top.

## Smooth
- Move only `transform` and `opacity`. Let shapes be stretched, not redrawn.
- Work starts when the line is near the screen and stops when it has left.
- Don't put `will-change` on things that wait. Eighty waiting cards became eighty layers, and every frame got slower.
- Frosted glass: use one small picture that is blurred already, and let it stay still while its pane slides. A live `backdrop-filter` on moving panels is heavy.
- On our first real page, four transitions cost about 0.1ms of work for each frame at 390px. Measure yours with `smooth.mjs`.
- Browsers without scroll timelines get a small listener from the same file. Support changes, so look at MDN and never at a blog post.

## The brand's own shape on an edge
Look at the logo, the icons and the pictures first. A site with round marks can use round shapes, water can use a wave, a paint shop can use paint strokes. A site with none gets the plain hill.

The shape is one filled SVG, wide and low, with a flat bottom and `preserveAspectRatio="none"`. Three examples are in `components/demo/`: `edge-petal.svg`, `edge-wave.svg` and `edge-brush.svg`.
```html
<section data-join="curve" data-edge style="--join: #1f5fd1; --join-edge: url(/edge-petal.svg); --join-tile: max(12.5%, 5rem) 100%; --join-rise: clamp(2.5rem, 6vw, 6rem)">
```
Give the picture's full address from the root. `--join-tile` is the size of one shape: 4 or 5 across a phone, never more than 12 across a laptop. The server must send it as `image/svg+xml`, or no edge shows.

## Build it
```html
<link rel="stylesheet" href="/joins.css">
<section data-join="widen" style="--join: #fff; --join-from: #ffc531">...</section>
<script type="module">import { joins } from "/joins.js"; joins();</script>
```
`--join` is the color of the section that arrives. The start sizes are `--join-open`, `--join-start` and `--join-rise`. `joins.html` shows the extra parts that dot, takeover, window and panel need. A section with a sticky header above it needs its own `top` and height for the pinned stage.

## Ask for it in words
| They say | They mean |
| --- | --- |
| "The next page opens up" | widen, panel |
| "It zooms into the letter" | dot |
| "It comes up from below and opens" | panel |
| "The image takes over" | takeover |
| "It goes behind" | push back |
| "Melts", "fades into" | blend |
| "Like a wave", "not a straight line" | curve |
| "Glitchy", "like broken video" | datamosh |
| "It opens like a door" | window |
| "A curtain between pages" | page cover |
| "The light parts change first" | luma reveal |
| "They fold into each other", said unhappily | stacked sheets. Remove them |

A prompt that works:
> Use the transition guide. The owner asked for transitions. The lead family of this site is **grows**, the helper is **curve**. Between the prices and the questions, nothing. Between the story and the shelf, a **dot** from "833 products." into aubergine. Same timing as the rest of the site.

## Write it down
In `DESIGN.md`, one table: the line, the transition, its loudness, and the reason. The next person follows that table and never adds a new family.

| Line | Transition | Loudness | Why |
| --- | --- | --- | --- |
| Hero to list | Plain, same color | 0 | It is one thought |
| List to marks | Widen | 2 | The paper becomes the page |
| Marks to shelves | Dot | 3 | The big number of the page |
| Shelves to new products | Curve | 1 | A rest after the big one |

## Check
Scroll slowly, stop in the middle, turn back, fling to the end, jump to a link further down. Turn the phone. Ask for less motion. Block the script. Press the last button on the page. Then run `joins.mjs` for the budget and `smooth.mjs` against the old version.

**Done when** the page uses one lead family within the budget, `DESIGN.md` has the table, every stop on the way is readable, and the page is whole with motion off.
