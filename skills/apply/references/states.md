# Every state says what it means

**Goal:** with the words hidden, a person can still tell what is on, what is off, what went wrong and what just worked.

Most sites design the resting state and leave the rest to the browser. Ours did too. A ticked box on a blue card had a dull grey tick, so saying "yes, I'd like help" looked like nothing.

## A color has one meaning
Give each meaning a token in `tokens.css`, and never use it for anything else.

| Meaning | How it looks | Never |
| --- | --- | --- |
| **Yes, on, selected** | The brand's leading color, solid and strong. On a panel of that color, turn it round: a solid light shape with a tick in the brand color | Grey, or the browser's own color |
| **Off, not chosen** | An empty outline. It invites and doesn't look broken | A faded version of "on" |
| **It worked** | Green, with a tick and a sentence | A color alone |
| **Careful** | Amber, with a sign and what will happen | For decoration |
| **Wrong, or it can't be undone** | Red, beside the thing, with how to put it right | For a sale, or an ordinary button |
| **Good to know** | A quiet tint | Louder than the task |
| **Not possible now** | Paler, no shadow, `not-allowed` or no pointer, and a reason nearby | The same as ready. Also never too faint to read when the words matter |
| **Busy** | Same size, same place, moving a little, with a word such as "Sending" | A frozen button |

**Hover looks more alive than rest.** Never paler, greyer or see-through, because that is how "switched off" looks. A black button turns to the brand color, not to mid grey. A colored one gets deeper. A quiet one gets a tint. A white one on a dark panel can take the brand color or a ring. The words stay as easy to read as before.

**Pointing at something and being on that page are two different colors.** In a menu, give "you are here" its own color and a second sign such as a line or a dot. With one color for both, nobody can tell where they are while the pointer is on the menu.

Colors for kinds of things, such as chart lines and tags, have their own rules in [category-colors.md](category-colors.md).

Color is never the only sign. Add a shape, an icon, a word or a weight. A brand whose leading color is red or green needs a second sign even more.

## Every control, every state
| Control | It must have |
| --- | --- |
| Button | Rest, hover, pressed, focus, busy, done, failed. Disabled only if you use it |
| Link | Rest, hover, focus, "you are here" |
| Checkbox, switch, radio, chip | Off, **on**, hover, focus. Pressing the words works too, and a chosen row may light up |
| Text field | Empty, focus, filled, **wrong with the reason**, fixed, read-only. The error goes as soon as they fix it |
| Tabs, filters | Chosen, not chosen, focus, how many match, nothing matches |
| Menu, answer, pop-up | Closed, opening, open, closing. The sign turns too: a plus, an arrow, a cross |
| Upload | Waiting, file over it, how far, finished, refused with the reason |
| Copy, save, like | Before, and **after**: the word changes to "Copied" for about two seconds |

## Every situation
The page has states too. Look for each one: **first visit, loading, slow, empty, one thing, too many, some failed, all failed, offline, not allowed, finished.** Each says what happened, why if you know, and the next step. An empty list says how to fill it. A finished form says what comes next, and says it on a phone as well.

## Moving from one state to the next
- The answer starts at once, in under 100ms, even when the work takes longer.
- **Yes gets a small reward.** A tick that lands in about 250ms. "No" and "undo" are quieter and quicker.
- Wrong doesn't shake or flash. It appears beside the field, and focus goes there.
- Nothing changes size between states. A bolder word can push a line over, so change the color and not the weight.
- Turned round halfway, it goes back from there. With reduced motion the state still changes, without the travel.
- Say it to screen readers too: `aria-checked`, `aria-expanded`, `aria-invalid`, `aria-busy`, or a real input that does this by itself.

## Check
```sh
node "${CLAUDE_SKILL_DIR}/scripts/states.mjs" http://localhost:4173 --out <scratch folder>
node "${CLAUDE_SKILL_DIR}/scripts/states.mjs" http://localhost:4173 --out <scratch folder> --open "<menu or pop-up button>"
```
It puts one of each kind of control through its states and saves `states.png`. It reports focus you can't see, on and off that look alike, a wrong field that looks fine, words that vanish on hover, a hover that is weaker than rest, and buttons that never answer. If the page takes a control away while the tool looks at it, the tool lists it under `SKIPPED` and carries on. Try those by hand.

It can't tell whether hover and "you are here" have different colors. Point at another menu item and look.

**Then look at the picture.** Cover the words and ask of each one: is this on? Is this wrong? Did it hear me? Last, use the page on a phone and reach the situations by hand: send the form wrong, then right, search for nonsense, and turn the network off.

## Done when
`states.mjs --strict` passes on the pages with controls, each meaning has one color, hover and "you are here" look different, and someone has seen every situation that this site can get into.
