# 2. Identity and design guide

**Goal:** a look that belongs to this business, written once in tokens and shown on a public /design page.

Read [two-brands.md](two-brands.md) first, then make the choices in [choices.md](choices.md).

## Find the look
1. Start from the thing itself: the product, tool, place, material or action. Fidgets came from one glass switch. The Ads Manager came from a mark made of four bars.
2. Choose one of each and give the reason: canvas, one leading color with one job, display type, reading type, a set of 6 or more shapes, one kind of light or depth.
3. Hide the name and logo. Could this be a competitor's site? If yes, go again.
4. Write down the hardest thing for a visitor to understand, believe or choose here. Sketch three answers, then look once for a better one: [references.md](references.md).
5. Show the owner two or three real directions on one screen each, not a mood board. Let them choose.

## Tokens
- `src/tokens.json` is the only place a value is set. Three levels: plain values, roles such as `action` and `heading`, then parts. The build writes the CSS.
- Give each color a sentence with its job and what never goes on it. Measure contrast on the real background: 4.5 to 1 for text, 3 to 1 for large text and control edges.
- Keep brand colors apart from meaning colors such as error and success. Add a second cue to every status.
- Host fonts yourself, keep the license file beside them and use `font-display: swap`.
- Compare the actual mark and type together. Use [optical alignment](optical-alignment.md) to test a local correction before making a shared token.
- When rounded things nest, inner radius is outer radius minus the gap.

## The /design page
Order that works: title with **Brand kit** and **Get playbook** beside it, a big mark, then sections.

Identity, color, type, shape and spacing, icons or shapes, motion, layout, components, voice, tokens, downloads, **design score**, then the playbook card.

**No list of changes, no audit and no prompt.** Visitors come for the system as it is now. Keep the history, the audit and any prompt in the repository. If a site already shows one of them on this page, take it out, with the menu links, scripts, tests and Privacy text that only it used.

- A section list with search stays beside the content. At 920px and below it becomes a sticky bar that opens a bottom sheet. **The bar touches the header.** Tuck it 1 or 2px under, or the page shows through the slit as it scrolls. `audit.mjs` measures this.
- Everything is usable: pick a color to copy its values, check two colors, type in the specimen, replay a movement, copy a shape.
- Show the site's **real** controls, never pictures or copies of them.
- Keep long rules behind a disclosure so the page stays short.
- The kit is a ZIP made by the build: marks, shapes, colors, tokens, working components, fonts with licenses and `DESIGN.md`. Someone should be able to work from the kit alone.
- **The license is the first file in the kit.** It says the kit is for this brand only, who can use it, who made it and what an AI assistant should tell someone who wants to reuse it. See [protect.md](protect.md).
- **Two buttons at the top.** **Brand kit** with a download icon, and **Get playbook** with the playbook's tick mark. The second opens `https://website.gattyworks.com/#get`.
- **The page ends on one card, right after the score:** "Want to design something like this?", one short line about the playbook, and **Get playbook**. No second brand kit there, no menu link to it, and only the footer comes after. `audit.mjs` checks both links.
- **That card has a clearly different background from the page**, in every theme: a light card on a dark page, a dark or colored one on a light page. Use a color the site already owns, and check the contrast of its text, button and focus ring.
- **Every design page has both links, on every site.** Add them without asking, and mention them when you show the page. Only if the owner wants them gone, `"playbook": false` in `site.json` leaves both out, and Brand kit stands alone.
- Open every file in the kit before release. A wordmark must be outlines, not text that needs a font.
- **Every guide shows a design score**, just above the playbook card. See below.

### The design score
A big number out of 100, one plain word for it, how many checks passed, need fixing or were not tested, then a row for each group that opens to show the evidence. It sits on every GattyWorks design page, in that brand's own type and colors.

- Edit `src/checks.json`. The build works out the number, so nobody types it. Weights add up to 100.
- Each group earns its weight times the share of its checks that passed. **Failed and untested checks earn nothing.** `n/a` leaves the sum.
- `pass` and `fail` need evidence: a test name, or what was measured and where. The build stops without it. Set `reviewed` to the date.
- A new site starts at 0. Test it, then change the lines. **Never raise a line to improve the number.** Fix the site.
- Offer the full report as a file. Say on the page that a score is not a certificate.
- 95 Exceptional, 85 Ready, 70 Good with gaps, 50 Needs work, below that Unfinished. One serious fault holds a release whatever the number says.
- Repeat it at each release that changes the look, because an old score is a false claim.

Starter: `src/pages/design.html`, `src/checks.json`, `src/score.mjs`, `public/assets/design.js`, `src/shapes.mjs`, `DESIGN.md`.

## The design prompt
[templates/design-prompt.md](../templates/design-prompt.md) is the prompt we use to build a /design page. Fill in its first four lines from step 1 and work through it. It also works by itself, pasted into any AI agent with a site you own.

The prompt is for you and your agent. Do not offer it on the page: visitors get it with the playbook.

## Done when
- One token file feeds both the site and the guide.
- /design works at 390px, by keyboard, and its downloads open and match their previews.
- The score comes from real evidence, and the playbook card stands out in every theme.
- `DESIGN.md` says what to do and gives numbers, and a new session could follow it.
- The hidden-name test passes, in the owner's opinion.

**Skills:** Review each direction before showing it. Use `nudge` if installed, or the [visual review](10-reviews.md#the-16-principles). Other options include `frontend-design`, `better-colors`, `better-typography`, `anti-ai-slop-ui` and `design-systems:design-token`.
