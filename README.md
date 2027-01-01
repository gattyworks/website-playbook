<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://website.gattyworks.com/assets/github/v2/banner-dark.png">
  <img src="https://website.gattyworks.com/assets/github/v2/banner-light.png" alt="Pip holding Website Playbook beside the eleven step symbols. Eleven steps from idea to live." width="100%">
</picture>

<br>

**Build websites the way we do at [GattyWorks](https://gattyworks.com).**<br>
A set of skills for Claude Code, Codex and other AI agents.

[![MIT License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Tests](https://github.com/gattyworks/website-playbook/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/gattyworks/website-playbook/actions/workflows/test.yml)
[![Contributions welcome](https://img.shields.io/badge/contributions-welcome-2463eb)](CONTRIBUTING.md)

[Quick start](#quick-start) · [Install](#install) · [Use](#use) · [The steps](#the-steps) · [The skills](#the-skills) · [Tools](#tools) · [Starter site](#starter-site) · [Limits](#limits)

</div>

Website Playbook is open source under the [MIT License](LICENSE). Use it for personal projects or paid client work. You can modify, share and sell copies. Include the copyright and permission notices in copies or substantial portions. See [third-party notices](NOTICE.md).

Open a website project and say **"apply the playbook"**. Your agent looks at the site, lists what it needs with a reason for each step, and asks only what it can't find out. Then it works through the list and shows you before anything goes public.

It comes from two sites we finished: [Fidgets](https://fidgets.abhiigatty.com), which is dark and playful, and [GattyWorks Ads Manager](https://ads.gattyworks.com), which is white and calm. They share a way of working and look nothing alike. Yours should look like neither.

> [!NOTE]
> The playbook and its starter are free to use. Those two sites are not. Please learn from them and don't copy them. If you want something like them, [ask us to build it](mailto:hello@gattyworks.com).

## Quick start

Open your project in a local or cloud coding agent. Give it this prompt and replace the task with yours.

> Read https://raw.githubusercontent.com/gattyworks/website-playbook/main/skills/apply/SKILL.md and follow my project rules. Fix duplicate page titles in this project. Read only step 9 and the files it needs. Test the fix, show the diff and list any checks you could not run. Do not publish.

Resolve relative links against the file you read. For a review, say “check only” to keep the project unchanged. An agent with only a public site URL can report problems. It needs project access to edit files.

For offline use, clone once beside your project. Point the agent at [skills/apply/SKILL.md](skills/apply/SKILL.md) in that copy. The browser tools need Node 22 or later and Chrome.

```sh
git clone --depth 1 https://github.com/gattyworks/website-playbook.git
```

## What it can make

We made these for the playbook’s own site, following its rules. Your agent can make a set like this for yours, in every shape and with carousels.

<p align="center">
  <img src="https://website.gattyworks.com/assets/github/v1/shots/irresistible-landscape.webp" alt="Make your site irresistible. A phone with a finished page on a blue glow." width="49%">
  <img src="https://website.gattyworks.com/assets/github/v1/shots/eleven-landscape.webp" alt="A great website in eleven steps. The step names float around a phone." width="49%">
  <img src="https://website.gattyworks.com/assets/github/v1/shots/written-down-landscape.webp" alt="Your brand, on every page. Cards with colors, type, shapes and spacing." width="49%">
  <img src="https://website.gattyworks.com/assets/github/v1/shots/details-landscape.webp" alt="Big clients notice small details. Solid blue and white shapes on black." width="49%">
</p>

<p align="center">
  <img src="https://website.gattyworks.com/assets/github/v1/shots/three-words-portrait.webp" alt="One AI skill. A better website. A speech bubble says: Apply the playbook." width="24%">
  <img src="https://website.gattyworks.com/assets/github/v1/shots/launch-portrait.webp" alt="Launching a site? Check this first. A list of five checks." width="24%">
  <img src="https://website.gattyworks.com/assets/github/v1/shots/motion-portrait.webp" alt="Website motion that means something. Shapes inside glass panels." width="24%">
  <img src="https://website.gattyworks.com/assets/github/v1/shots/free-portrait.webp" alt="A free playbook for better websites. A pile of shape stickers." width="24%">
</p>

[See all of them](https://website.gattyworks.com/shots), in landscape, portrait and square.

## Emails too

When a form answers by email, the playbook has one shape for it and ready code. Each email looks like its own website. These four are live.

<p align="center">
  <img src="https://website.gattyworks.com/assets/github/v1/emails.webp" alt="Four emails side by side on a phone, in blue, yellow, black and green. Each has a huge headline, a picture of the product and one message to copy or read." width="100%">
</p>

## Install

You need an AI agent, [Node 22](https://nodejs.org) or later and Chrome.

**Claude Code**

```sh
claude plugin marketplace add gattyworks/website-playbook
claude plugin install website-playbook@website-playbook
```

**Codex**

```sh
codex plugin marketplace add gattyworks/website-playbook
codex plugin add website-playbook@website-playbook
```

**Cursor, Gemini CLI and others**

```sh
npx skills add gattyworks/website-playbook
```

Start a new session, and it is there.

<details>
<summary>Update, remove or try it without installing</summary>

```sh
# Claude Code: update, then remove
claude plugin marketplace update website-playbook
claude plugin update website-playbook@website-playbook
claude plugin uninstall website-playbook@website-playbook

# Codex: update, then remove
codex plugin marketplace upgrade website-playbook
codex plugin remove website-playbook@website-playbook

# Claude Code: try a downloaded copy for one session
claude --plugin-dir path/to/website-playbook
```

</details>

## Use

Explore [optical alignment](skills/apply/references/optical-alignment.md). Open [the interactive studies](skills/apply/optics/index.html) in a local checkout. No build or packages required. Each example includes an adjustment, guides and a check for your own project.

Say any of these in a website project:

| Say | What happens |
| --- | --- |
| "Apply the playbook." | The full run, from the first look to release |
| "What does this site still need?" | A check and a list |
| "Apply the playbook, step 4 only." | Only the blog |
| "Is this repository ready for others?" | A check of its files, tests and keys, for people and AI agents |
| "Check the optical alignment of our buttons." | Compare visible shapes and spacing across states. Explain any proposed correction |
| "What looks off on this page?" | Design feedback, while you are still designing |
| "Show me where this request stops." | A step-by-step diagram of the request and the fault |
| "Review this page with the 16 principles." | A tested review, before release |
| "Make our Shots page." | Pictures in 18 styles and three shapes, with carousels, to save and share |
| "This page needs a loader." | The right one for the job: a placeholder, a spinner, a bar or nothing |
| "Make App Store screenshots for my app." | Only the pictures |

Your agent keeps a record in `docs/playbook.md` in your project, so the next session carries on where this one stopped.

## The steps

| | Step | You end up with |
| --- | --- | --- |
| 1 | [Understand](skills/apply/references/01-understand.md) | Who it is for, and the one main action |
| 2 | [Identity](skills/apply/references/02-identity.md) | Tokens, a brand kit and a design page people can use |
| 3 | [Core pages](skills/apply/references/03-pages.md) | Menus, footer, contact and dialogs that work everywhere |
| 4 | [Blog](skills/apply/references/04-blog.md) | Search, two layouts, art and scheduled posts |
| 5 | [Motion](skills/apply/references/05-motion.md) | Movement with a reason, that stops when asked |
| 6 | [Images](skills/apply/references/06-images.md) | Link previews, stories, squares and slides |
| 7 | [Policies](skills/apply/references/07-policies.md) | Plain pages based on what the site really does |
| 8 | [Forms](skills/apply/references/08-forms.md) | Requests that arrive, and honest messages when they don't |
| 9 | [Search](skills/apply/references/09-search.md) | Pages that people, search engines and assistants understand |
| 10 | [Reviews](skills/apply/references/10-reviews.md) | Evidence for each claim, and a list of what is untested |
| 11 | [Release](skills/apply/references/11-release.md) | The approved version live, and a way back |

Every step says **when to skip it** and **when it is done**. There is also a list of [mistakes that cost us time](skills/apply/references/mistakes.md).

**Your site doesn't look like ours? Good.** The playbook has [two layers](skills/apply/references/two-layers.md): rules that hold for any site, each with a way to test it, and our own style, which you can drop. There is also a [standard for the repository](skills/apply/references/repository.md) itself, for any framework.

Every site shares one skeleton. The header, menu, first screen, shapes and movement are [choices you make each time](skills/apply/references/choices.md), so no two sites look alike. There are no finished looks to copy, on purpose.

Only want a design page? Paste the [design prompt](skills/apply/templates/design-prompt.md) into any AI agent.

## The skills

| Skill | What it does |
| --- | --- |
| [Website playbook](skills/apply/SKILL.md) | The eleven steps |
| [Sixteen principles](skills/sixteen-principles/SKILL.md) | Our tests for 16 design principles, with evidence for each. In Claude Code it can also run as a separate reviewer |
| [Explain a flow](skills/explain-flow/SKILL.md) | Trace a request through a system and see where it stops |
| [App store screenshots](skills/app-store-screenshots/SKILL.md) | Prepare copy and screenshots in 18 styles at the correct store sizes |

If you use `/nudge`, [install it separately](https://shiftnudge.com/skill). The built-in review works without it.

## Tools

They work without an agent too, and install nothing. `repo.mjs` needs git and no browser.

```sh
node skills/apply/scripts/audit.mjs https://example.com
```

Part of the result for a small test bakery with faults added on purpose:

```text
 4. Blog                        ask    no blog found. Skip unless the owner has things to say every month
 7. Policy pages                do     policy pages: none. Saved in the browser: "last". Other hosts: forms.example.net (receives a form)

[high] step 3  Something is painted over words
        - div.icon over “Fresh bread every morning in I”
[high] step 2  Text contrast is too low
        - p.pale “Sourdough, buns and cake” 1.92 to 1
```

| Tool | What it does |
| --- | --- |
| `audit.mjs` | Checks a site at five widths and says which steps apply |
| `repo.mjs` | Checks a repository: README, `AGENTS.md`, license, tests, workflows and keys left in git. `--public` reads all of history before you share it |
| `blog.mjs` | Uses a blog like a reader: search, layouts, Back and section links. Fails when a part, a story's art or its link preview is missing |
| `shots.mjs` | Makes pictures from the real site: glowing backgrounds, and carousels with one line running through every slide. Reports anything that covers a word |
| `live.mjs` | Compares the live site with the approved build, page by page |
| `speed.mjs` | Loads a page like a cheap phone and checks its weight and its slowest frames |
| `smooth.mjs` | Counts the work for each frame while a page scrolls, compares two versions, and names the function that slows it down |
| `laws.mjs` | Measures five [interface laws](skills/apply/references/laws.md): label spacing, targets that are too close, swipe rows that look finished, countdowns that restart and boxes that are already ticked |
| `states.mjs` | Puts each control through its states, saves one picture of all of them, and reports states that look alike and a hover that looks switched off |
| `colors.mjs` | Measures whether people can tell your category colors apart, color blind people too |
| `words.mjs` | Suggests simpler English for policies, help and blog posts. It never fails, and a project's own style wins |

<img src="https://website.gattyworks.com/assets/github/v1/carousel.png" alt="Five carousel slides side by side. One white line and one band of blue light run through all of them." width="100%">

A carousel made by `shots.mjs`. One line and one glow run through every slide.

## Starter site

<img src="https://website.gattyworks.com/assets/github/v1/starter.png" alt="The starter site's blog on a computer, and an article on a phone" width="100%">

A small working site to copy, in plain HTML, CSS and JavaScript. It has a blog with search, a design guide, contact choices, size downloads, an email form and scheduled posts that stay private until their time. It can also tell AI tools that your site [is not for copying](skills/apply/references/protect.md).

```sh
cd skills/apply/starter
npm start
```

It is plain on purpose. Its tests fail if you give it a real address and leave the starter's name and color in.

## Limits

- The tools can't judge looks or truth. A person still has to look.
- Everything was tested in Chrome. Safari, Firefox, real phones and screen readers are untested.
- A do-not-copy notice asks. Nothing can stop a screenshot.
- Policy pages are careful writing and not legal advice.
- Scheduled posts are built for Cloudflare Workers. Another host needs its own version.

## Help and contributing

Found a mistake that could happen on any site? That is the best thing to send. See [CONTRIBUTING.md](CONTRIBUTING.md), [open an issue](https://github.com/gattyworks/website-playbook/issues), or read the [changelog](CHANGELOG.md). Report security problems [privately](https://github.com/gattyworks/website-playbook/security/policy).
