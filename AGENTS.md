# Working on the website playbook

A set of skills that other people's AI agents install. What you write here is instructions for them.

## Commands

- Check the step guides and evaluation cases: `node evals/check.mjs` (see CONTRIBUTING.md for agent runs).
- Test the starter: `cd skills/apply/starter && npm test`
- Test the tools: `node skills/apply/scripts/repo.test.mjs` and `node skills/apply/components/email.test.mjs`
- Test the browser tools on small faulty pages: `node skills/apply/scripts/checks.test.mjs`. Needs Chrome and takes about two minutes.
- Test the law checks the same way: `node skills/apply/scripts/laws.test.mjs`. Also about two minutes.
- The browser checks are in `.github/workflows/test.yml`. They need Chrome.

## What is unusual here

- This repository is **public**. No client names, keys, private addresses or invented results.
- People get an update only when `version` changes, in both `.claude-plugin/plugin.json` and `.codex-plugin/plugin.json`.
- Merging does not update the playbook's website. That is another project.

## Keep

- Keep `skills/app-store-screenshots` unchanged with its own MIT notice. Link to Shift Nudge separately. Its terms differ from MIT, so keep it out of the distribution.
- No packages in the starter or the tools.
- The starter stays plain.
- `SKILL.md` stays short. Detail goes in `references/`, and each step keeps its **Done when**.
- Short, plain sentences. A rule needs a reason or a test. Our taste goes under "our style" in `references/two-layers.md`.

## Ask the owner first

Merging, releasing, and anything that reaches people outside.
