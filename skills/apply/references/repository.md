# The repository

**Goal:** someone who has never seen the project, a person or an AI agent, can run it, change it safely and know what they may do with it.

This is the same for Astro, React, Vue, Svelte or plain HTML. Keep the names your framework expects and add what is missing.

```sh
node "${CLAUDE_SKILL_DIR}/scripts/repo.mjs" .            # a private repository
node "${CLAUDE_SKILL_DIR}/scripts/repo.mjs" . --public   # one that is public, or will be
```

It reads files and git history. It changes nothing, sends nothing and never prints a key it finds.

## The files
Ready ones are in [templates/repository](../templates/repository). Copy only what the table asks for. Replace every `TODO:` with a fact. **An empty or wrong file is worse than none.**

| File | Private | Public | What it is for |
| --- | --- | --- | --- |
| `README.md` | Yes | Yes | What it is, a picture, how to run it, how it goes live, who to ask |
| `AGENTS.md` | Yes | Yes | What an AI agent can't guess. See below |
| `CLAUDE.md` | One line | One line | `@AGENTS.md`, so there is one source |
| `DESIGN.md` | Yes | Yes | Tokens and choices, with the reasons |
| `docs/playbook.md` | Yes | If you like | Where each playbook step stands |
| `.gitignore` | Yes | Yes | Keeps keys, builds and packages out |
| `.env.example` | If it uses keys | If it uses keys | The names of the settings, with no values |
| `.github/workflows/` | Yes | Yes | Builds and tests each pull request |
| Pull request template | Yes | Yes | What changed, what was checked, what was not, how to undo it |
| `LICENSE` | A line in the README about who owns it | **Yes** | What others may do. See below |
| `SECURITY.md` | If others have access | **Yes** | How to report a problem in private |
| `CONTRIBUTING.md` | If others help | **Yes** | How to help, and what you will not accept |
| `CODE_OF_CONDUCT.md` | No | If you want others to join in | How people treat each other, and who to tell |
| Issue templates, `SUPPORT.md` | No | When questions start to repeat | |
| `CHANGELOG.md` | No | If people install or update it | What changed, in the reader's words |
| `NOTICE.md` | If you use others' work | If you use others' work | Whose work, and its license |

**Several repositories?** GitHub can share the contributing guide, code of conduct, security policy, support page and templates from one public repository named `.github`. A file in the project replaces the shared one. **A license can't be shared.** Each repository needs its own.

## The folders
Put things where the framework expects them. If it does not say, use this:

```text
README.md  AGENTS.md  CLAUDE.md  DESIGN.md  LICENSE
.github/          checks and templates
docs/             playbook.md, decisions, how it goes live
public/           files served as they are: icons, robots.txt, fonts
src/
  pages/          one file for each address
  parts/          header, footer, buttons, dialogs
  content/        posts and other words, away from code
  styles/         tokens first, then the rest
  lib/            code with no pictures in it
tests/            what must never break
scripts/          things people run by hand
```

| Framework | Pages live in | Leave the rest |
| --- | --- | --- |
| Astro | `src/pages` | `src/components`, `src/content`, `src/layouts` |
| Next.js | `app` or `src/app` | `components`, `lib` |
| Nuxt | `app/pages` | `app/components`, `server` |
| SvelteKit | `src/routes` | `src/lib` |
| React or Vue with Vite | Your router says. Often `src/pages` | `src/components` |

Do not move the folders of a working project only to match this. Three things matter in any layout: **one place for tokens, words apart from code, and one source for each shared part.**

## Files for AI agents
`AGENTS.md` is [an open format](https://agents.md) that many tools read. Keep it short. In [one study](https://arxiv.org/abs/2602.11988), files like this raised the cost of a task by over 20% and did not help agents finish more of them. The authors advise writing only what is needed.

**Put in** what an agent would get wrong without it:
- The exact commands to install, run, test and build.
- What makes this project unusual: "merging to main puts it live".
- What must never change, and what needs a yes from the owner.
- Where the truth lives: the token file, the content folder, `DESIGN.md`.
- How to prove a change works.

**Leave out** advice that is true everywhere, such as "write clean code", a list of all folders, and anything a test or formatter already checks. Test each line: would an agent make a mistake without it?

- Stay under 200 lines, which is [what Claude Code's guide advises](https://code.claude.com/docs/en/memory). Ours are often under 40.
- **One source.** Claude Code reads `AGENTS.md` by itself from version 2.1.277, but when a `CLAUDE.md` exists too, it reads only that one. So either have no `CLAUDE.md`, or start it with the line `@AGENTS.md`.
- In a large repository, put a second `AGENTS.md` in the folder it is about. The nearest one wins.
- It is advice, not a lock. A rule that must hold needs a test, a check on the pull request or a permission.
- Long steps belong in a skill or in `docs/`, where they are read only when needed.
- Fix a line the day it becomes wrong. `repo.mjs` finds commands that no longer exist.
- It is not a place for secrets. In a public repository, everyone reads it.

`llms.txt` is something else. It is on the **website** and helps assistants that visit. See [step 9](09-search.md).

## Private or public?
**Keep it private** unless you can say who gains from it being public. The website can be public while its code is not.

Before you make one public, in this order. **The owner says yes to that exact step.**

1. Run `repo.mjs . --public`, then a full scanner such as [gitleaks](https://github.com/gitleaks/gitleaks). Our tool knows only common kinds of keys.
2. **All of history becomes public**, with every old version of every file. A key that was ever in it must be replaced where it was made. Deleting the file is not enough.
3. Old runs of GitHub Actions and their logs become visible to everyone too. Read them or delete them.
4. Look for client names, private addresses, people's emails, prices, and plans in issues and pull requests.
5. Check that you may share every font, photo, icon and copied file.
6. Choose the license. With none, people may look but have [no permission to use it](https://choosealicense.com/no-permission/). MIT lets people do nearly anything. "All rights reserved" in the README is an honest choice as well. Fonts, pictures and names often need their own line. Ask a lawyer if money depends on it.
7. If history can't be cleaned, start a new repository from the current files.

Going public and back again is not a way to undo it. Copies stay out there.

## Settings on GitHub
The owner changes these, or says yes first.

- Protect the main branch: changes arrive by pull request, and the checks must pass.
- Turn on secret scanning and push protection where your plan has them. They stop a key before it arrives.
- Turn on Dependabot alerts.
- Two-step sign-in for everyone with access. Remove people who have left.
- Give workflows `permissions: contents: read`, and more only to the job that needs it.
- Pin actions made by others to a full commit, not a tag. A tag can be moved.
- Avoid `pull_request_target`. If you must use it, never run code from the pull request in it.

## Done when
`repo.mjs` shows nothing high or medium that the owner has not accepted. A fresh session, with only the README and `AGENTS.md`, ran the site and its tests. If it is public, the owner said yes to that by name.
