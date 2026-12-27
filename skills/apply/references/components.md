# Components

Ready parts in [`components/`](../components). Plain CSS and JavaScript, no library, colors from `tokens.css`. Copy what the page needs and rename it in the project's style. Load these files after the site's main stylesheet. `busy()` needs a `.button` class on the button. To see them all, serve `skills/apply/` from any static server and open `/components/index.html`.

**Use this whenever you make or change a control, a section, a loader or a pop-up.**

## The shared feel
| Rule | Value |
| --- | --- |
| A press gives a little | Scale .97 in about 120ms. A menu button changes color instead |
| Color changes | 140ms |
| Panels, highlights and size changes settle without a bounce | 220 to 280ms, `--settle` |
| A bounce is a reward | Only for a finished step or a landing, `--land`. Never on a menu |
| Things arrive from close by | 4 to 16px, or from .97 of their size. Words move but never change size |
| Leaving is shorter | About half the time and half the distance |
| Things that arrive together follow each other | 55 to 75ms apart, under half a second in total |
| One highlight | It glides between choices. It does not fade out and in |
| **Everything that opens also closes smoothly** | Answers, menus, pop-ups, tabs and lists. 280 to 320ms to open, about 220ms to close. When one closes as another opens, both move together. Check it in Safari too |
| Nothing jumps | Hold the space first: both words in a copy button, a picture's width and height, digits of equal width |
| **Buttons that belong together are the same size** | Beside each other or stacked. See below |
| Corners fit inside each other | Inner radius = outer radius minus the gap |
| Shadows mean floating | Menus, dialogs and messages only. Cards use a color or a thin line |
| It can turn around | Use transitions, so a second press reverses from where it is |
| One entrance for each thing | Seen once, then still |
| Fingers | 44px or more, however small it looks |
| Smooth | Animate `transform` and `opacity`. Small parts may change size. Avoid moving blur and big shadows |

For what each state must look like, read [states.md](states.md).

## Optical alignment
When a centred control still looks uneven, find the matching [study](optical-alignment.md). Check the visible shape inside its box. Keep the hit area stable. Compare [the drawings](../optics/index.html) with the project’s real states.

## Two buttons together
Two choices such as WhatsApp and Email, or Save and Cancel, are one group. Different widths look like nobody checked.

- **Stacked, usually on a phone:** the same width and height, as wide as the space they share. The main one comes first.
- **Beside each other:** the same height always. Give two equal choices the same width too. A main action next to a small quiet one may differ, when it clearly looks planned.
- **Stack only when there is no room.** Two buttons under each other beside an empty half of the page look forgotten. Check a laptop as well as a phone.
- Put only the buttons in the group. A dot or a word written between them takes a place of its own and pushes the second one down.
- Give each its own icon when they do different things.
- Let the group decide, not each button. This is even at every width, and it stacks by itself:
  ```css
  .choices { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 168px), 1fr)); gap: 10px; }
  ```
- A row of many filters or tags is different. Those take the width of their word.
- If you break this on purpose, be able to say why.

The audit finds uneven stacks on the page at five widths. It can't see what appears later, so also **look at the thank-you, the error, the empty state and every pop-up on a phone.**

## Parts
| Part | Use it for | Files |
| --- | --- | --- |
| `joins()` | Transitions between sections. Read [section-transitions.md](section-transitions.md) first | joins.js, joins.css |
| `luma()` | Two photos swap in one frame, light parts first | luma.js |
| `covers()` | Brand colors cover the page while it changes | cover.js |
| `.press` | Any button or card you can press | parts.css |
| `.choice` | One of two to five options that all fit | parts |
| `.answer` | Questions. The answer is its own card, tucked in below. `folds()` makes it open and close smoothly in every browser | parts |
| `.copy` | Code, colors, links | parts |
| `say()` | A short message, with Undo where it helps. It waits while someone reads it | parts.js |
| `.count-up` | One true number that matters. Not a row of them | parts |
| `.arrive` | Lines of a heading or list, once | parts.css |
| `wait()`, `busy()`, `progress()`, `pictures()` | Loading, below | load |

## Something is loading. Which one?
Start at the top and stop at the first yes.

| What is happening | Use |
| --- | --- |
| It takes under about 0.4 seconds | Nothing. A flash is worse. `wait()` does this for you |
| The result is nearly always yes, such as a like or a rename | Show the result at once. Put it back and say so if it fails |
| Content is already on screen and is refreshing | Leave it there. `wait()` only fades it a little |
| You can count it, such as sending five photos | A bar with words, "2 of 5 sent": `progress()`. Add your own Cancel button beside it |
| It takes over 10 seconds and you can't count it | A spinner, words that say what is happening, and Cancel |
| Someone pressed a button, and nothing new appears elsewhere | A spinner inside that button, the same size as before: `busy()` |
| A picture | Its main color or a tiny copy, then the picture: `.picture` and `pictures()` |
| A video | A soft shape, then a still picture, then the video. Add a second file type and a way to play it by hand |
| Content whose layout you know, such as cards, an article or a profile | A placeholder with the real shape: `wait()` with bones |
| Any area whose layout you don't know | A spinner in the accent color |
| The whole app opens for the first time | The logo filling up, or tiles in the site's own shapes. Once, never between pages |

**Color:** a spinner beside words takes the color of the words. One that stands alone takes the accent. Placeholders are a quiet mix of the heading and page colors, so they work in dark mode.
**Pattern:** use the site's own shape before a general one. `.logo-loader` takes any one-color SVG, and `.tile-loader` can take your shapes.
**Always:** tell screen readers once, stop on failure, and say what to do next. With reduced motion, nothing turns or travels.

## Placeholders with the real shape
```sh
node "${CLAUDE_SKILL_DIR}/scripts/bones.mjs" http://localhost:4173/blog ".story" --name story --out public/bones.json
```
1. Open the page with good sample content. The tool measures every line, picture and button at three widths.
2. `await wait(list, load(), { bones: shapes.story, count: 6, label: "Loading stories" })`, then draw the real thing straight after.
3. Run it again when the layout changes. Compare the height before and after. The page must not jump.

Add `data-bone` to make something one block, and `data-no-bone` to leave it out.

## Where the ideas come from
We studied how [Arc](https://uiarc.dev) components behave and wrote down the timings that repeat. We also studied how [boneyard](https://github.com/0xGF/boneyard) by 0xGF measures a page. No code was copied from either. The 1 and 10 second limits come from [Nielsen Norman Group](https://www.nngroup.com/articles/response-times-3-important-limits/).

## Check
Press twice quickly. Use only the keyboard. Try 320px and 200% text. Slow the network, then make it fail. Turn on reduced motion. Watch it slowed down.
