# Contributing

Thanks for helping. The [GattyWorks guidelines](https://github.com/gattyworks/.github/blob/main/CONTRIBUTING.md) and [Code of Conduct](https://github.com/gattyworks/.github/blob/main/CODE_OF_CONDUCT.md) apply. This page adds what is special here.

## Before editing the playbook

You can fork the playbook and send a patch under the [MIT License](LICENSE). Only submit material you have the right to contribute under those terms. Preserve copyright and permission notices. GattyWorks reviews proposals and decides what to include in the official release.

## Good things to send

- **A mistake that cost you time** and could happen on any site. Add a row to `skills/apply/references/mistakes.md`: what happened, why, and what to do now.
- **A sentence that confused you or your agent.** Quote it and say what you expected.
- **A fault in a tool or the starter**, with the page or steps that show it.

For a new [optical alignment study](skills/apply/optics/teaching.md), include a working comparison and a case where the change would fail.

## Check agent decisions

Run `node evals/check.mjs` from the repository root with Node 22 or later. CI checks the eleven guides and the scorer without a model, network access or API keys.

When instructions change, try them with any coding agent.

1. Run `node evals/check.mjs --prompts`. Give its output to a fresh session with the proposed skill and its references. Keep the answer key out of that session.
2. Save the raw JSON reply outside the repository. Run `node evals/check.mjs path/to/reply.json`.
3. Report the agent, version if known, revision and any missed cases. Inspect the actual diff and test output separately. A correct plan alone cannot prove a fix.

For a regression, add the smallest failing example to the relevant tool test or to [the cases](evals/cases.json). Each case gives a prompt, step number and exact set of actions. Show the failure before the change and the result after it.

## Try your change

You need Node 22 or later and Chrome.

```sh
claude --plugin-dir .          # use your copy for one session
claude plugin validate .
codex plugin marketplace add ./   # to test it in Codex

cd skills/apply/starter
npm test
npm start                      # then, from another terminal:
node ../scripts/audit.mjs http://localhost:4173 --project .
node ../scripts/shots.mjs shots.config.mjs --site http://localhost:4173 && node build.mjs   # makes the link previews
node ../scripts/blog.mjs http://localhost:4173/blog
node ../scripts/checks.test.mjs
node ../scripts/laws.test.mjs
node ../scripts/repo.test.mjs
node ../optics/test.cjs
```

## House rules

- Write plain, short sentences. Every step keeps its **Done when**.
- Keep `SKILL.md` short. Detail belongs in a reference file.
- No packages in the starter or the tools.
- The starter stays plain. It is a base and not a style.
- Keep the MIT-licensed copy in `skills/app-store-screenshots` unchanged. Send fixes upstream. Shift Nudge is available separately under its own terms. See [credits](NOTICE.md).
- No client names, keys, private addresses or invented results.
- Say what you tested, and in which browser.

Security problems go to the address in our [security policy](https://github.com/gattyworks/.github/blob/main/SECURITY.md), not to an issue.

## Releasing

Raise `version` in `.claude-plugin/plugin.json` and `.codex-plugin/plugin.json`, add to `CHANGELOG.md`, merge, then publish a GitHub release tagged `v` and the version. People get an update only when that version changes.
