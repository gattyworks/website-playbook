# Changelog

Versions follow [semantic versioning](https://semver.org).

## 3.4.1 - 31 December 2026

- The [interface laws](skills/apply/references/laws.md) are now 40. Social proof and showing the real work are out. The rule against made-up reviews and progress that isn't true stays.

## 3.4.0 - 31 December 2026

- **42 interface laws, with how sure each one is.** A [new guide](skills/apply/references/laws.md) covers how people see, choose and remember, what keeps a page clear and what keeps it honest. Each law says where it goes wrong, what a tool can test and what only a person can tell you. Try them on the [Interface Laws page](https://website.gattyworks.com/laws).
- **`laws.mjs` measures five of them.** Label spacing, small targets that sit too close, swipe rows that look finished, countdowns that start again and boxes that are already ticked. It only warns, unless you add `--strict`. Each check is tested on a broken page and a good one.
- The 16-point review and step 10 now point to the matching laws.

## 3.3.0 - 30 December 2026

- **Hover never looks switched off.** `states.mjs` reports a hover that is paler, greyer or closer to the page than rest. It now tries menu links too. The starter had this fault, and its buttons now turn to the brand color.
- **A blog is done only when every part exists.** Step 4 has a list to tick. `blog.mjs` now fails on a missing part, and checks that each story has its own art and link preview.
- **Colors for categories.** A [short guide](skills/apply/references/category-colors.md) and `colors.mjs`, which measures every pair, also as color blind people see it.
- In the starter's blog, quick presses on List and Blocks now always end on the last one.
- `states.mjs` skips a control that the page takes away, names it and carries on.
- `audit.mjs` reports a link preview without a full address. Before, it stopped with an error.
- `audit.mjs` no longer guesses the contrast of words on a separate moving part, such as a sliding switch. It counts them as not checked.

## 3.2.0 - 28 December 2026

- **The audit checks the design page.** It says when the page has no Get playbook button beside its title, or does not end on the "Want to design something like this?" card. `"playbook": false` still turns this off.
- **No gap under the header.** The audit measures a second sticky bar, such as the section list on a phone, and reports the slit where the page shows through. The starter had one too. Its bar now touches the header.
- **An old copy says so.** The audit compares its version with the public one and prints the update command. `SKILL.md` asks agents to check first. It reads one public file and sends nothing about your project.

## 3.1.0 - 28 December 2026

- Trace a request with [Explain a flow](skills/explain-flow/SKILL.md). The diagram works offline and respects reduced motion.
- The mobile audit flags scrollable rows with controls outside the visible area. Check that people can reach the last choice without swiping.

## 3.0.0 - 28 December 2026

- The playbook now uses the [MIT License](LICENSE). You can modify, redistribute and sell copies. Include the copyright and permission notices in copies or substantial portions. Earlier releases retain their original terms.
- **Upgrade note.** The plugin no longer bundles Shift Nudge. If you use `/nudge`, get it separately from [Studio MDS](https://shiftnudge.com/skill) under its own terms. The built-in sixteen-principles review and ASO Shots remain available.

## 2.0.0 - 27 December 2026

- The [license](LICENSE) now requires written permission to change, redistribute or sell the playbook. Older releases keep their original terms.
- Start from a URL or a local copy. Check all eleven guides and score agent decisions with [the evaluation cases](evals/cases.json).

## 1.18.0 - 27 December 2026

- Explore 24 [optical alignment studies](skills/apply/references/optical-alignment.md). Compare the drawings, adjust the geometry and test the idea in your own component. Includes teaching notes and automated geometry checks.

## 1.17.1 - 27 December 2026

- **Every design page links to the playbook, on every site.** The agent adds Get playbook at the top and the card below the score without asking first, and mentions them when it shows the page. `"playbook": false` in `site.json` still removes both if the owner wants that.

## 1.17.0 - 26 December 2026

- **The /design page leads to the playbook.** Two buttons at the top, Brand kit and Get playbook, and one card after the score: "Want to design something like this?". The card has a clearly different background from the page.
- **No prompt and no audit on the page.** Copy prompt, its card and its button are gone from the starter. The pop-up for a form stays for step 8, with plain words.
- `"playbook": false` in `site.json` leaves both links out. Ask the owner on a site that is not ours.

## 1.16.1 - 25 December 2026

- **A safer glide between list and article.** The rule that allows it now stands in the page itself and not in a stylesheet. On one live site it ran 1 time in 9 before and 9 times in 9 after, although every local test had passed. If you built a blog with the starter, move the rule the same way. The guide shows how.
- **Two buttons stack only when there is no room.** On a laptop they stand side by side. Each gets an icon for what it does, and nothing else goes between them.
- A guide that floats over the page on a phone leaves before it covers the last links or the footer.
- New rule: a header that is clear at the top stays solid when a page has no script.
- After a release, use the live site like a visitor: search, open a page, go back.
- `blog.mjs` also sees a glide when the frame around the picture carries the name.

## 1.16.0 - 24 December 2026

- **Ideas when you build, eyes when you judge.** One new page, `references.md`, points to [Design references](https://github.com/AbhiiGatty/design-references), a small public library on the internet: what works, what fails, and questions with visible answers. Each entry leads to the exact picture and video it came from.
- **Nothing is downloaded with the playbook.** An agent reads one index of about 20 KB and at most three entries, once in step 2 and again when it judges. Offline, it carries on without them.
- The library gives ideas. It holds no rules and no style, so the rules here, the owner's words and the site's own idea always win.
- **Tested with a benchmark.** Two sites built with it scored 81.1 of 100 on average, and two built with 1.13.0 scored 74.1, with blind judges. The first try lost, 75.9 to 79.8, because the library made drawings flat. That was fixed. One brief only.

## 1.15.1 - 24 December 2026

- **The /design page has no list of changes.** It shows the system as it is now. History stays in the project's record, Git or a changelog file. The starter page, its score check and the prompt match.

## 1.15.0 - 24 December 2026

- **Transitions have names, and a site keeps one style.** Nine ways to go from one section to the next, and the screen effects, each with a clear yes or no, when it fits, and times for laptop and phone.
- **A budget for the page:** one lead family, one quiet helper, at least half of the lines plain, and never two loud ones side by side.
- **Ready code:** `joins.js` and `joins.css` with widen, curve, slant, push back, dot, takeover, window, panel and blend. No library, about 5 KB. `joins.html` shows them all.
- **New pieces:** window, panel, a luma reveal for before and after photos, and a calm page cover. The dot now takes you into the full stop. `joins-picker.html` shows a sample shop in seven moods with the code to copy.
- **`joins.mjs`** counts the transitions on a page and warns when it goes over the budget.
- The times now come from watching the reel and both live examples frame by frame. Push back is stronger. Tested in Chrome, Firefox and Safari's engine.
- **Only when the owner asks.** A plain line between sections is the normal, finished choice. The audit and the score never ask for a transition.
- A curve can take a shape the brand already has. Three examples are included.
- Helpers for working in small steps: `ponytail` for code and `i-have-adhd` for reports, with a clear limit, so they never make a design plainer.
- Ways out, an opening screen that does not make people wait, a list of what people say and what they mean, and a prompt that works.
- Three new mistakes, from the first site that used it.

## 1.14.0 - 24 December 2026

- **Two layers.** The rules every site needs, with the tool and the person that test each one, are now apart from our own style. A site that looks nothing like ours can use the first and drop the second.
- **Which pages a site needs.** One table: always, only when a fact needs it, and our own habit. The audit prints which ones it found.
- **A standard for the repository,** for any framework. The files for people, AI agents, security, contributing and licensing, for private and public projects, with short templates to copy.
- **`repo.mjs`** checks a repository: a README that helps, an `AGENTS.md` that a `CLAUDE.md` hides, commands that no longer exist, missing tests, workflows that may do too much, and keys left in git. With `--public` it reads all of history too. It never prints a key.
- A list to go through before you make a repository public.
- The playbook has its own `AGENTS.md` now.

## 1.13.0 - 24 December 2026

- **Every state says what it means.** One color for each meaning, the states each control needs, the situations each page can get into, and how to move between them.
- **`states.mjs`** puts every kind of control through its states, saves one picture of all of them and reports the ones that look alike: focus you can't see, on that looks like off, a mistake that looks fine, and buttons that never answer.
- **Buttons that belong together are the same size,** beside each other or stacked. A rule, one line of CSS that does it, and an audit check that finds uneven stacks at five widths.
- Look at every state that appears after a press on a phone: the thank-you, errors, empty states and pop-ups.

## 1.12.1 - 24 December 2026

- The email to the team says what was sent in three or four words, with requests for help in bold.

## 1.12.0 - 24 December 2026

- **Smooth comes first.** It is now the first rule: a site must be smooth on a weak phone before it may look impressive, and a new version may not be heavier than the one it replaces.
- **A tool that measures smoothness.** `smooth.mjs` counts the work for each frame while a page scrolls, compares two versions fairly and names the function that slows it down.
- **What makes scrolling heavy,** from our own pages, and how a scene can switch off its extras on a slow device.
- **One big scene with GSAP.** When the library is worth its weight, what it costs, its license, and how to build a scene that nobody can stop halfway.
- **Simple English by default** for policies, help and the blog, based on the ideas in ASD-STE100. A project's own writing style always wins. `words.mjs` gives suggestions and never fails.
- Policies: a short answer to "what do I need?".

## 1.11.1 - 24 December 2026

- Emails show social icons in their own colors, with a faint light edge so the dark ones stay clear on dark panels.

## 1.11.0 - 23 December 2026

- **A standard for emails.** One shape for every email a site sends: a picture with a huge headline, the thing they came for, what happens next, one button, and an ending with a signature, socials and a plain reason. The look comes from each website.
- **What mail apps break,** from real inboxes: hidden tabs, blue links on blue, dropped styles and blocked pictures.
- **Sending rules:** fixed templates, limits that hold when two requests arrive at once, and one short email to the team about new sign-ups.
- Ready code: an email builder that refuses faint words, a checker, and a tool that draws the social icons, the GitHub mark and a glowing heart.
- Forms: sign-ups get their own rate limit, so clicks can't use it up.

## 1.10.0 - 23 December 2026

- **A headline must work alone.** Someone who sees only the big words, from far away, should know what it is. Clear and unclear examples side by side in the Shots standard.
- **Light behind some pictures.** When and how to use the shader in shared pictures and store screenshots.
- **A fuller starter site:** Terms, Security with `security.txt`, questions that fold smoothly, an ending on every note, parts that arrive as you scroll and never leave blank space, a way back to the top, and the phone browser's color.
- The speed check no longer calls two different font requests the same file.

## 1.9.0 - 23 December 2026

- **A button that fills while it sends,** at the pace people really wait, and a thank-you with a green check. In the components and the starter.
- **Links to other services open in a new tab.** The starter's build does it and tells screen readers.
- **Fast scrolling never shows blank space.** A new motion rule, with the speed to use.
- The README shows eight pictures made with the playbook’s rules, in landscape and portrait.

## 1.8.0 - 23 December 2026

- **A standard for the Shots page.** Tabs for landscape, portrait, square and carousel, several sizes for each, one picture in every style, and at least two carousels in three shapes.
- **Every picture explains itself:** what it is, who made it and where to find it.
- Ready code for the page: tabs, sizes, resizing in the browser, and one file for a whole carousel.
- **Answers open and close smoothly in every browser,** iPhone too, and turn around when pressed halfway.
- The Chrome helper tries again when a busy computer refuses a capture.

## 1.7.0 - 23 December 2026

- **Design score.** Every design page now shows a score out of 100 with its evidence. The build works it out from `src/checks.json`. Untested checks earn nothing, and a check can't pass without evidence.
- **The closing card stands out.** "Build your own design system" sits on a card one shade away from the page in every theme, so the button is easy to find.
- Two new entries in the list of mistakes: a slider that looks labeled but has no name, and a joined font request that loads only one font.

## 1.6.0 - 23 December 2026

- **Cold reader.** A new agent reads a live site with no background, like an AI assistant given only the link, and reports what it understood. Step 9 now ends with this test.
- Step 9 has the four things it found on our own site.

## 1.5.2 - 23 December 2026

- The design guide checks now include Adobe, Atlassian and Shopify.

## 1.5.1 - 23 December 2026

- The design guide checks now include Figma's best practices.
- New entry in the list of mistakes: a hidden button that can still be pressed.

## 1.5.0 - 23 December 2026

- **The do-not-copy notice is for machines by default.** Visitors no longer see it. It stays in the page source, `llms.txt`, `robots.txt`, structured data and the brand kit. Set `protect.show` to `true` to show it to people as well.
- **The license is now MIT with the Commons Clause.** It is still free to use, change and share, for client work too. It can't be sold. Websites made with it can. Versions 1.4.0 and earlier stay under plain MIT.
- **Components.** Ready parts that share one feel: choices, answers, copy, messages and arriving lines. No library.
- **Loading.** One table picks the right loader. `bones.mjs` measures the real page and makes a placeholder of the same shape.
- **Speed.** `speed.mjs` loads a page like a cheap phone, scrolls it and compares weight and smoothness with clear limits.
- **Design guides.** Checks from the public guides of Apple, Google, IBM and Microsoft.
- Policy pages have a layout, a fuller list of topics and kinder words for people who report a security problem.

## 1.4.0 - 23 December 2026

- **Copy prompt** is an optional pop-up on the design page. Turn it off, let it open an email draft, or save requests with a form. GattyWorks projects use the form with Metrics.
- A preview of the form never writes to live records.
- **The brand kit carries its own license** as the first file, with who can use it, who to ask and a note for AI assistants.
- The design page ends on one prompt card, and Brand kit is the muted button beside Copy prompt.
## 1.3.1 - 23 December 2026

- The audit no longer raises an alarm when text scrolls under a part that is pinned in place.

## 1.3.0 - 23 December 2026

- **Glow.** Pictures can have a still, silky, grainy light behind the object, drawn by our own small shader in your colors.
- **Carousels** are one wide strip cut into slides. A line, the glow and any object run from slide to slide, and the tool checks that they meet.
- The picture tool now stops when words are too faint on a glow or when the line runs through them.

## 1.2.0 - 23 December 2026

- **Nudge**, the original Shift Nudge skill by MDS, is included unchanged under its own license.
- **Reviews** now use Nudge while designing, and our tested sixteen principles before release.
- **The design prompt** we use to build a /design page is included.
- `NOTICE.md` lists other people's work and its terms.

## 1.1.0 - 23 December 2026

- **Works in Codex** and other agents, as well as Claude Code.
- **Sixteen principles** is now a full skill, with a separate reviewer in Claude Code.
- **App store screenshots** is included, copied from aso-shots by ceorkm under its MIT license.
- **Choices.** One skeleton, and a page of choices for the header, menu, first screen and more.
- **Do not copy.** The starter can tell people and AI tools, in plain sight, that a site is not licensed for copying. The playbook also tells agents not to clone other people's sites.
- The README has no badges.

## 1.0.0 - 23 December 2026

First public release.

- **Playbook.** Eleven steps from understanding the business to release. Each has a reason to skip it, a done-when and its own reference file.
- **Starter site.** Pages, menus and dialogs, contact drafts, a blog with search and two layouts, a design guide, size downloads, an email form and scheduled posts. No packages to install.
- **Tools.** `audit.mjs` checks a site at five widths. `blog.mjs` uses a blog like a reader. `shots.mjs` makes pictures from the real site. `live.mjs` compares a live site with its build.
- **Lessons.** A list of mistakes that cost us time, and what we do now.

Tested in Chrome only. Safari, Firefox, real phones and screen readers are untested.
