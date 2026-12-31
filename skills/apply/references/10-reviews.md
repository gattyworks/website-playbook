# 10. Reviews

**Goal:** find what is wrong before a visitor does, with evidence for each claim.

For which tool answers which question, see [two-layers.md](two-layers.md). With the 16 principles, go through [design-guides.md](design-guides.md) once more.

## Check the first screen and the last choice
Compare the same task before and after at the same phone size, text size and scroll position. Record the first useful item and the taps to start. Check that pinned tools leave room to work in landscape. Keep targets at least 44px as you save space.

A page can fit while choices inside a row stay hidden. Fill each strip until it overflows. Can someone discover and reach the last choice without swiping? Try a pointer, touch and keyboard. For a pair of scroll buttons, check both ends and the middle. Show which direction is available. Moving the view must keep the selection. Resize until everything fits, then shrink it again. Check focus, selection and reduced motion. Repeat with enlarged text.

## How much
| Change | Do |
| --- | --- |
| Words or one color | The affected page at 390 and 1440px, and the tests |
| A component or page | Audit script, plus the 16 principles on the affected task |
| Checking a part that already exists | The step's own check, plus the 16 principles on that part's main task. Report, and change nothing unless asked |
| Anything people press or fill in | `states.mjs`, and the situations in [states.md](states.md) by hand |
| Forms, menus, prices and offers | `laws.mjs`, and the matching group in [laws.md](laws.md) |
| New site or redesign | All of the above, plus the skills below, the 15 criteria and the five viewpoints |

Compare the same task, state and screen size before and after. Put results in [templates/review.md](../templates/review.md).

## The 16 principles
Review the design twice. The first pass needs only a screenshot and the project brief.

1. **While designing.** Look at a screenshot early and after each big change. Identify the first thing you notice, what competes with the main task and one change to try. If the owner has [Shift Nudge](https://shiftnudge.com/skill) installed separately, you can use `nudge` here.
2. **`sixteen-principles` before release.** Ours. It tests each principle and records what was seen, at which size, and the result after a fix.

Taste and proof are different. A page can pass every test and still look wrong, so do not skip the first.

**For `sixteen-principles`:** For a new site or a release, let a fresh reviewer do it: in Claude Code use the `design-reviewer` agent, and elsewhere start a new session with only that skill and the address. The names come from the public [Shift Nudge list](https://shiftnudge.com/skill). The tests are ours. In short:

1. **Typography.** The right font loaded, line breaks read well, and text at 200% does not clip. The audit doubles the text size at 390px. Sizes set in `px` ignore a reader's browser setting, so use `rem`.
2. **Grids.** Edges line up. No sideways scroll at any width.
3. **Color.** Measured contrast in each state. Never color alone.
4. **Communication.** Each label makes sense by itself. Errors say how to recover.
5. **Proportion.** The task gets more room than the decoration.
6. **Clarity.** The main action and current state are clear without hovering.
7. **Precision.** Icons, baselines, borders and focus rings line up. When equal boxes look uneven, check [optical alignment](optical-alignment.md) with guides on and off. Record what stayed fixed across states.
8. **Order.** Reading order, visual order and Tab order agree.
9. **Affordance.** Buttons look pressable, with hover, focus, pressed and disabled states. On looks like yes. 44px for touch. Run `states.mjs` and look at its picture. See [states.md](states.md).
10. **Motion.** It has a reason, can be interrupted and respects reduced motion.
11. **Efficiency.** Few steps for the common task, and nothing sends twice.
12. **Restraint.** One main call to action. Remove what repeats.
13. **Visuals.** Sharp, relevant, right shape, with alt text. Survives a missing file.
14. **Universal.** Long names, touch without hover, landscape, slow network.
15. **Accessibility.** Names, roles, states, Escape and visible focus.
16. **Responsibility.** Honest status, privacy, and nothing that cannot be undone without a warning.

Then go through the questions of the library's judging page. [references.md](references.md) says where it is.

## The 15 criteria
Score each from 0 to 10 with evidence.

Visitor purpose. Hierarchy. Reading comfort. Contrast. Navigation. Controls and states. Keyboard. Screen reader. Responsive layout. Touch targets. Motion. Imagery and originality. Color and brand fit. Speed and failure. Trust and accuracy.

9 or more needs direct evidence and no real problem. A missing check is **not tested**, never a pass. An average cannot hide an open problem. The target is above 9.5.

## Five viewpoints
Use a separate agent for each on the same commit, and do not share scores between them. They are **viewpoints and not real people**, so never present them as customer reviews.

- **Backend engineer.** What happens when a font, picture or request fails?
- **Product designer.** Would I know whose site this is without the name?
- **UI engineer.** Every state, by keyboard and touch, including halfway through.
- **Security reviewer.** Forms, headers, outside scripts and secrets. Findings only, with no taste score.
- **Business owner.** Do I understand the offer, and does the main action really work?

## Skills
`sixteen-principles` is included. The ones below are made by other people and installed separately. `better-*` is in [jakubkrehel/skills](https://github.com/jakubkrehel/skills). `anti-ai-slop-ui` is in [rwcod/anti-ai-slop-ui](https://github.com/rwcod/anti-ai-slop-ui). Names with a colon, such as `design-systems:design-token`, come from Claude Code plugins. The playbook works without them and says what was not reviewed.

| Skill | Use it for | Keep as evidence |
| --- | --- | --- |
| `better-interface` | One ranked review. It runs the other `better-*` skills | Its report, with anything not reviewed |
| `better-motion` | Values and interruption | What changed, by movement |
| `anti-ai-slop-ui` | Generic signals (4 or less) and distinctiveness (above 9.5) | Both numbers and the reasons |
| `design-slop` | Patterns that look machine made | Severity and place. It has no score |
| `web-perf` | Load speed on the live site | Numbers with device and network |
| `security-review` | Forms, workers and sign-in | Findings and what was out of reach |

Severity: **high** blocks a task, hides content, misleads or shuts someone out. **Medium** makes the task slower or less clear. **Low** is polish.

Each finding ends as fixed and rechecked, rejected with a reason, or open. A tool's warning is a lead, not a verdict. Do not weaken a deliberate brand choice just to please a tool.

## Done when
For a check only: every finding is written with evidence. Otherwise no high or medium finding is open unless the owner accepted it by name. Fixes were rechecked on the final commit. The untested list is written down.

## Helpers for small steps
Optional, made by other people, and installed by the owner. The playbook works without them.

| Skill | Use it for | Never for |
| --- | --- | --- |
| `ponytail` ([DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail)) | Writing or changing code. It looks for what exists before adding, and keeps each change small | How many directions to show, how rich a page looks, pictures, motion, words |
| `ponytail-review` (same place) | After a change works: what can be deleted from the code | Removing something visitors see. That is a design decision, so ask |
| `i-have-adhd` ([ayghri/i-have-adhd](https://github.com/ayghri/i-have-adhd)) | Reports to the owner: the next action first, short numbered steps, one question | Text on the site. [writing.md](writing.md) decides that |

**The limit.** Explore widely first: directions, sketches, motion. Choose with the owner. Then build the chosen one in small steps, with the least code that gives exactly that result. If a helper says "simpler" and the page gets plainer, keep the design and simplify the code behind it. Accessibility, checks and error messages are never "extra".
