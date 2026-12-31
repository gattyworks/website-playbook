---
name: apply
description: Runs the GattyWorks website playbook on a site, step by step - business, identity and /design guide, core pages, blog, motion, images, policy pages, forms, search, reviews and release. Use when someone says "apply the playbook", starts or relaunches a website, asks what a site still needs, wants to know which pages or repository files a site needs (README, AGENTS.md, security, contributing, license), wants a blog, design page, link previews, policy pages, a form, an email to visitors or a launch check done the usual way, asks about optical alignment or visual symmetry, asks which interface laws apply (closure, Hick, Fitts, Zeigarnik and others), asks for a loader, skeleton, spinner or a small component done well, or asks to match the quality of Fidgets or GattyWorks Ads Manager.
argument-hint: "[site address or project folder] [step number]"
---

# Website playbook

Work through eleven steps. Each has a reason to skip it, a done-when and a reference file. Read a reference only when you reach its step.

`${CLAUDE_SKILL_DIR}` below means **the folder that holds this file**. Claude Code fills it in. In Codex or another agent, use the real path of that folder.

When reading by URL, resolve links relative to the current file. Fetch only what the task needs. Use a local checkout for scripts. If files or tools are unavailable, say what you could not check. A public URL alone gives you no permission to edit, submit or publish.

The standard comes from two finished sites, [Fidgets](https://fidgets.abhiigatty.com) and [GattyWorks Ads Manager](https://ads.gattyworks.com). They share a philosophy and look nothing alike. Read [two-brands.md](references/two-brands.md) and [choices.md](references/choices.md) when you reach step 2, not before. **Use the thinking and never the look.** Both sites are protected work. Do not rebuild them or take their text, code, art or marks.

**It has two layers.** Rules that hold for any site, and our own style, which any site may change or drop. The site's own idea beats our style, and the rules test both. Read [two-layers.md](references/two-layers.md) when a site doesn't fit our template, or when you plan what to test.

## Start here

**Use the newest copy.** An installed plugin doesn't always update itself. Compare `version` in this copy's `.claude-plugin/plugin.json` with [the public one](https://raw.githubusercontent.com/gattyworks/website-playbook/main/.claude-plugin/plugin.json). If yours is older, tell the owner, give the update command from the README, and read the newer files by URL meanwhile.

1. Read the project's own `AGENTS.md`, `CLAUDE.md`, `DESIGN.md` and `docs/playbook.md`. A written decision there beats this playbook. If someone named a step, do only that step and what it needs. **If they asked only to check, change nothing in the project**, skip the record and report.
2. Check for other work in the folder: `git status`, open branches and worktrees. Use a branch of your own. If the folder is not a git repository, say so and offer to start one.
3. If a site exists, run it locally and audit it:
   ```sh
   node "${CLAUDE_SKILL_DIR}/scripts/audit.mjs" http://localhost:4173 --project . --shots <scratch folder>
   ```
   It needs Node 22 and Chrome, and installs nothing. It reads pages and opens dialogs. It never sends a form. For a site with no local copy, give it the live address.
   With a project folder, check the repository too. It covers the README, `AGENTS.md`, license, tests, checks and keys left in git. Add `--public` if strangers can read it, or will:
   ```sh
   node "${CLAUDE_SKILL_DIR}/scripts/repo.mjs" <project folder>
   ```
4. **Look at the screenshots it saved**, one phone and one desktop size for each page. The script cannot judge looks.
5. Copy [templates/playbook.md](templates/playbook.md) to `docs/playbook.md` in the project. Mark each step do, check, skip or ask, with the reason. Fill the lines at the top with your best guess and write "not confirmed" beside each. This file is how the next session knows where things stand.
6. Show the list to the owner in a few plain lines. Ask only what the site cannot tell you, in one message. Wait for the answers to step 1. Work that no answer could change, such as a broken picture, can start now.

The audit's verdict is a first guess. `do` means work was found. `check` means it looks done, so confirm the done-when. `ask` means the owner decides. `skip` means nothing on the site needs it. When only the owner can know, such as whether anyone will write a blog or whether this is going live, use `ask`.

## The steps

| # | Step | Skip when | Done when |
| --- | --- | --- | --- |
| 1 | [Understand](references/01-understand.md) | Never. It can be five lines | The owner agreed one sentence each for who it is for, what they can do here and the one main action |
| 2 | [Identity and design guide](references/02-identity.md) | The brand is fixed and written down. Then only check it | Tokens live in one file, /design works on a phone, the kit downloads, and the site is still recognizable with its name hidden |
| 3 | [Core pages and components](references/03-pages.md) | Never | The main action works by touch and keyboard at 320 to 2560px, every dialog closes with Escape and gives focus back, and `states.mjs` passes |
| 4 | [Blog](references/04-blog.md) | Nobody will write. An empty blog looks abandoned | Each story has its own art and link preview. Search, List and Blocks, Back, On this page, side shapes and the gliding picture all exist. `blog.mjs` passes, and a scheduled post is 404 until its time. One missing part means not done |
| 5 | [Motion](references/05-motion.md) | Never skip the reduced motion check | Each movement has a reason, can be interrupted, stops with reduced motion, and `smooth.mjs` passes |
| 6 | [Images](references/06-images.md) | Never skip link previews. Story and square sizes are optional | A person looked at every picture, no picture covers a word, and each main page has its own preview |
| 7 | [Policy pages](references/07-policies.md) | Keep Privacy if anything is recorded or sent. Skip pages no fact needs | Every sentence traces to a file, header or the owner's word, and AI tools can read whether the site may be copied |
| 8 | [Metrics and forms](references/08-forms.md) | No form and no analytics | One real request was sent on the live site and found in the records, with the owner's OK |
| 9 | [Search and answer engines](references/09-search.md) | The site is private | Every public page has its own title, description, address and data, and a made up address returns 404 |
| 10 | [Reviews](references/10-reviews.md) | Never. Scale it to the change | Each of the 16 principles has evidence, a result and a retest. Untested is written as untested |
| 11 | [Release](references/11-release.md) | Nothing is going live | The owner said yes, the live commit is the merged commit, and live matches the build |

Order matters for 1, 2, 10 and 11. Steps 3 to 9 can move around. For a site of a few pages, steps 1, 2, 3, 6, 9, 10 and 11 are usually enough, plus 7 and 8 if it has a form.

## Starting from nothing

Copy `${CLAUDE_SKILL_DIR}/starter/` into the project, then `npm start` and open http://localhost:4173. It has no packages to install. It includes the shell, dialogs, contact drafts, blog, design guide, questions that fold smoothly, policy pages with a private security contact, size menu, email request form, scheduled posts, parts that arrive as you scroll, tests and a Cloudflare Worker.

It has no Shots page. Add one with [shots-page.md](references/shots-page.md) when the site has something to share.

It is plain on purpose. **If the finished site still looks like the starter, step 2 is not done.** `npm test` fails on leftover starter words and color once `site.json` has a real address.

For a site on another stack, keep that stack. Take the pieces you need from the starter and rename them in the project's style.

## The repository
When you start a project, set up its files for people and AI agents, or someone asks to make a repository public, read [repository.md](references/repository.md) first. It works for any framework and has files to copy. Making a repository public always needs the owner's yes for that exact step.

## Making or changing a part of a page

For optical alignment, visual symmetry or uneven spacing, read the matching [study](references/optical-alignment.md). Offer the [interactive viewer](optics/index.html) for teaching.

For any control, section, pop-up or loader, read [components.md](references/components.md) first. This also applies when someone asks only for that, on any project: "add a loader", "we need skeletons", "make this smoother". It has ready parts, one shared feel and a table that picks the right loader. If the site already has its own parts, keep them and bring over the rules.

## Why people miss it

When something looks fine and people still get it wrong, or someone names a law such as closure or Hick, read one group in [laws.md](references/laws.md). It has 42 laws with how sure each one is, how it gets misused and how to test it. `laws.mjs` measures five of them.

## One big moving scene

When someone asks for a scroll story, or for GSAP, read [gsap.md](references/gsap.md) first. It says when a library is worth its weight, and how to keep it smooth.

## Ideas, and a second pair of eyes

Once in step 2, after you wrote down the site's own idea, and again when you judge the first real page, read [references.md](references/references.md). It points to a small library on the internet: what works, what fails, and questions that show whether yours works. At most three entries each time, and never for the look. Offline, carry on without it.

## Between two sections

Leave the line plain. That is the normal choice, and most good sites need nothing more. **Only when the owner asks** for a transition, a cooler scroll, or names an effect such as a zoom, a wipe or a glitch, read [section-transitions.md](references/section-transitions.md) first. It has the names, one decision for each, a budget for the page, times for laptop and phone, and ready code. Never invent a new one for each section.

## Sending an email

When a form should answer by email, or someone asks for an email design on any project, read [emails.md](references/emails.md) first. One shape for every email, ready code, and the sending rules.

## Rules for every step

- **Smooth comes first.** The site must feel light and smooth on a weak phone before it may look impressive. Read [speed.md](references/speed.md) before you add movement, and never replace a page with a heavier one.
- **Every state says what it means.** On, off, busy, wrong and done must be clear without reading. Read [states.md](references/states.md) when you make or check anything people press or fill in. For colors that mean categories, such as chart lines and tags, read [category-colors.md](references/category-colors.md).
- **Simple English by default** for policies, help and the blog. A project's own style wins, without argument. See [writing.md](references/writing.md).
- If the owner asks you to copy someone else's site, read [protect.md](references/protect.md) first.
- Show work before it goes public. Building, testing and committing to a branch are fine. Ask before a merge, a deploy, a public repository, a real message or a real form entry, unless the owner already said yes to that exact thing.
- Write to the owner in short plain sentences. Name the thing they will see, not the technique.
- Use the owner's words when they describe a visual problem. Turn them into one visible change and check it with them.
- Claims must be true. Never invent a number, review, client, deadline or legal promise.
- Never put keys, account ids, private numbers or client names in the code, pages, pictures or reports.
- Fix the shared source, not the one page where you noticed it.
- "Checked" means you saw it in a browser or in test output. Say what you could not check: usually real phones, Safari and screen readers.
- Read [mistakes.md](references/mistakes.md) before steps 4, 5, 6 and 11. Each one already cost us time.

## Working in small steps

Make one change, look at it, show it, then make the next. Two skills by other people help, if the owner has them: `ponytail` keeps code small and `ponytail-review` finds code to delete; `i-have-adhd` puts the answer and the next action first. [10-reviews.md](references/10-reviews.md#helpers-for-small-steps) has the links and the limit: **they work on code and on how you report, never on ideas, art, motion or words on the page.**

## Finding the skills a step names

1. If the skill is in this session's list, load it.
2. `sixteen-principles` and `app-store-screenshots` come with this playbook, in the folders beside this one. `nudge` is an optional external skill.
3. For any other, look for `<name>/SKILL.md` under `.agents/skills` or `.claude/skills` in the project, and read that file.
4. If it is nowhere, tell the owner once where to get it ([10-reviews.md](references/10-reviews.md) has the links). Do not install it yourself. Carry on, use the checklist in the step's reference and write "not reviewed with <name>". Do not make up what the skill would have said.

## After each step

Update its row in `docs/playbook.md` with the result, the evidence and what is still open. If you hit a new mistake that any site could repeat, tell the owner. They can suggest it at https://github.com/gattyworks/website-playbook/issues.
