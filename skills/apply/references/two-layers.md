# What every site needs, and what is only our style

The playbook has two layers. Keep them apart, so it helps a site that looks nothing like ours.

1. **The rules.** True for any site, on any stack, in any style. A site that breaks one has a problem.
2. **Our style.** What we like and use by default. Take it, change it or drop it. A site that does something else is not wrong.

**When they meet:** the rules win over our style. The site's own idea wins over our style too. If the owner has a different idea, test it with the rules, not with our taste. Write the choice and the reason in `DESIGN.md`.

Never report "it is not done our way" as a fault. Report what a visitor would lose.

## The rules, and how to test them

| Rule | A tool checks | A person checks |
| --- | --- | --- |
| **Clear.** A stranger knows what it is, who it is for and what to do | `cold-reader` agent | Read only the big words, from far away |
| **Smooth.** It loads fast and scrolls lightly on a weak phone | `speed.mjs`, `smooth.mjs` | Scroll quickly up and down on a real phone |
| **It works.** The main action works by touch, mouse and keyboard | `audit.mjs`, `blog.mjs`, the project's own tests | Do the whole task once, without help |
| **It answers.** Every control shows on, off, busy, wrong and done | `states.mjs` | Look at its picture: does yes look like yes? |
| **In order.** Edges line up, pairs are the same size, space repeats | `audit.mjs` finds uneven buttons, small targets and sideways scroll | Look at 390 and 1440px, and squint |
| **For everyone.** Contrast, focus, large text, less movement | `audit.mjs` | Use it with a screen reader |
| **Honest.** Claims are true, and policies match what the site does | Nothing can prove this | Trace each claim to a source |
| **Beautiful, and its own.** You would know it without the name | Nothing can prove this | Early visual review, `sixteen-principles` before release, and the owner's eye |
| **Safe to keep working on.** The next person or agent can run it and change it | `repo.mjs` | A fresh session follows only the README |

A tool that passes means "no fault of this kind was found". It never means "good". No tool here can judge balance, taste or truth. Write what nobody looked at as **not tested**.

### How much to test
- **On each change:** the project's tests, and the tool for what you touched.
- **On each pull request:** the build and the tests, by themselves, in the repository's checks.
- **Before a release:** every row above. Compare with the live version, so nothing gets heavier or worse.
- **After a release:** `live.mjs`, and the main action once by hand.

## Our style

These are our defaults, not rules. Each has a page that explains it.

- One menu button at the right, a large closing word in the footer. [Choices](choices.md)
- A design page, a brand kit and a Shots page. [Identity](02-identity.md), [Shots](shots-page.md)
- A blog with search, List and Blocks, and pictures that glide. [Blog](04-blog.md)
- Short headlines with one word in the accent color, and one big moving scene. [One big scene](gsap.md)
- Simple English for policies, help and the blog. [Writing](writing.md)

## A site that doesn't fit
Some sites are a tool, a game, a shop, a map or one long poem. Then:

1. Finish step 1. It is the only step that every site needs in full.
2. Keep every rule. Skip any part of our style that does not help that one main action, and write why.
3. Ask what the best sites **of that kind** do well, and learn from those instead of ours.
4. Test the thing that makes it special first. If it is a map, test the map on a phone before you test the footer.
