<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="design/banner-dark.png">
  <img src="design/banner-light.png" alt="Website playbook. Eleven steps from idea to live." width="100%">
</picture>

<br><br>

[![Release](https://img.shields.io/github/v/release/gattyworks/website-playbook?color=2457d6&label=release)](https://github.com/gattyworks/website-playbook/releases)
[![Tests](https://github.com/gattyworks/website-playbook/actions/workflows/test.yml/badge.svg)](https://github.com/gattyworks/website-playbook/actions/workflows/test.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-16181d)](LICENSE)

**A [Claude Code](https://claude.com/claude-code) plugin that builds and checks websites the way we do at [GattyWorks](https://gattyworks.com).**

[Install](#install) · [Use](#use) · [The steps](#the-steps) · [Tools](#tools) · [Starter site](#starter-site) · [Limits](#limits)

</div>

Open a website project and say **"apply the playbook"**. Claude looks at the site, lists what it needs with a reason for each step, and asks only what it can't find out. Then it works through the list and shows you before anything goes public.

It comes from two sites we finished: [Fidgets](https://fidgets.abhiigatty.com), which is dark and playful, and [GattyWorks Ads Manager](https://ads.gattyworks.com), which is white and calm. They share a way of working and look nothing alike. Yours should look like neither.

## Install

You need Claude Code, [Node 22](https://nodejs.org) or later and Chrome.

```sh
claude plugin marketplace add gattyworks/website-playbook
claude plugin install website-playbook@website-playbook
```

Start a new session, and it is there in every project.

<details>
<summary>Update, remove or try it without installing</summary>

```sh
# Update
claude plugin marketplace update website-playbook
claude plugin update website-playbook@website-playbook

# Remove
claude plugin uninstall website-playbook@website-playbook

# Try a downloaded copy for one session
claude --plugin-dir path/to/website-playbook
```

</details>

## Use

Say any of these in a website project:

| Say | What happens |
| --- | --- |
| "Apply the playbook." | The full run, from the first look to release |
| "What does this site still need?" | A check and a list |
| "Apply the playbook, step 4 only." | Only the blog |
| `/website-playbook:apply http://localhost:4173` | The same, by command |

Claude keeps a record in `docs/playbook.md` in your project, so the next session carries on where this one stopped.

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

## Tools

They work without Claude too, and install nothing.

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
| `blog.mjs` | Uses a blog like a reader: search, layouts, Back and section links |
| `shots.mjs` | Makes pictures from the real site, and reports anything that covers a word |
| `live.mjs` | Compares the live site with the approved build, page by page |

## Starter site

<img src="design/starter.png" alt="The starter site's blog on a computer, and an article on a phone" width="100%">

A small working site to copy, in plain HTML, CSS and JavaScript. It has a blog with search, a design guide, contact choices, size downloads, an email form and scheduled posts that stay private until their time.

```sh
cd skills/apply/starter
npm start
```

It is plain on purpose. Its tests fail if you give it a real address and leave the starter's name and color in.

## Limits

- The tools can't judge looks or truth. A person still has to look.
- Everything was tested in Chrome. Safari, Firefox, real phones and screen readers are untested.
- Policy pages are careful writing and not legal advice.
- Scheduled posts are built for Cloudflare Workers. Another host needs its own version.

## Help and contributing

Found a mistake that could happen on any site? That is the best thing to send. See [CONTRIBUTING.md](CONTRIBUTING.md), [open an issue](https://github.com/gattyworks/website-playbook/issues), or read the [changelog](CHANGELOG.md). Report security problems [privately](https://github.com/gattyworks/website-playbook/security/policy).

## Credits

- The picture process follows [aso-shots](https://github.com/ceorkm/aso-shots) (MIT) by ceorkm.
- The 16 review principle names come from the public [Shift Nudge](https://shiftnudge.com/skill) list. The tests are ours.
- Some steps suggest skills by other people, such as [jakubkrehel/skills](https://github.com/jakubkrehel/skills). They are optional.

None of their files are included.

[MIT](LICENSE) © 2026 [GattyWorks](https://gattyworks.com)
