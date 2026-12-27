# Contributing

Thanks for helping. The [GattyWorks guidelines](https://github.com/gattyworks/.github/blob/main/CONTRIBUTING.md) and [Code of Conduct](https://github.com/gattyworks/.github/blob/main/CODE_OF_CONDUCT.md) apply. This page adds what is special here.

## Good things to send

- **A mistake that cost you time** and could happen on any site. Add a row to `skills/apply/references/mistakes.md`: what happened, why, and what to do now.
- **A sentence that confused you or your agent.** Quote it and say what you expected.
- **A fault in a tool or the starter**, with the page or steps that show it.

For a new [optical alignment study](skills/apply/optics/teaching.md), include a working comparison and a case where the change would fail.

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
node ../scripts/blog.mjs http://localhost:4173/blog
node ../scripts/repo.test.mjs
node ../optics/test.cjs
```

## House rules

- Write plain, short sentences. Every step keeps its **Done when**.
- Keep `SKILL.md` short. Detail belongs in a reference file.
- No packages in the starter or the tools.
- The starter stays plain. It is a base and not a style.
- `skills/nudge` and `skills/app-store-screenshots` are unchanged copies. Never edit them. Send fixes to their authors.
- No client names, keys, private addresses or invented results.
- Say what you tested, and in which browser.

Security problems go to the address in our [security policy](https://github.com/gattyworks/.github/blob/main/SECURITY.md), not to an issue.

## Releasing

Raise `version` in `.claude-plugin/plugin.json` and `.codex-plugin/plugin.json`, add to `CHANGELOG.md`, merge, then publish a GitHub release tagged `v` and the version. People get an update only when that version changes.
