# 11. Release

**Goal:** the thing the owner approved is exactly what is live, and there is a way back.

Run `states.mjs` on each page with a form, a menu or a filter, and look at its picture. Run `speed.mjs` on the build, and `smooth.mjs` on the new build and a build of the live version, before you ask for the yes. The new version may not be heavier. Limits are in [speed.md](speed.md).

## Before
1. Show the owner a local preview or screenshots on phone and desktop. **Wait for a clear yes.** An earlier yes covers only what they saw.
2. Fetch, bring in the latest main and test again. Someone else may have released.
3. If the project has a repository, run `repo.mjs` on it. Before you make one public, read [repository.md](repository.md).
4. Read the whole diff. Look for keys, private names, test values and files that should not be public.
5. Write down the commit that is live now. That is your way back.

## Pull request
Three parts, short: what changed in visitor words, **what was checked and what was not**, and how to undo it. Merge only with the owner's OK, and use the project's own deploy path.

## Deploy
Find out how it deploys before doing anything. If merging to main deploys by itself, do not also deploy by hand. Check that the build ran for the merge commit, for the right project and branch.

## Check live
Use the live site like a visitor: search, open a page, go back, and watch the movements. A real network and the host's own scripts change the order in which files arrive. For the first minutes a visitor can get a mix of old and new files, so check again after a few minutes before you call it a fault.

Run the same commit locally, then:
```sh
node "${CLAUDE_SKILL_DIR}/scripts/live.mjs" http://localhost:4173 https://example.com --commit <merge sha>
```
It compares every page in the sitemap and every file they use, plus `version.json`, 404 and https. It ignores the scripts Cloudflare adds. Both sides must be able to see the same posts at that moment.

Then, by hand on the live address:
- The main action, the menu and one dialog, on phone and desktop sizes.
- A shared link's preview in a real chat, if the owner wants it checked.
- The form with one real request, if the owner said yes.
- `/version.json` shows the merge commit.

## Way back
Undo by reverting the merge using its first parent, then release again. If the site is broken for visitors, restore the last good version in the host first and revert after. Never undo a database change this way.

## Done when
`live.mjs` passes, you used the live site yourself, and `docs/playbook.md` has the commit, date, what is untested and how to undo it. Tell the owner in three lines: what is live, what to try, what nobody has tested.

**Skills:** `agent-skills:shipping-and-launch`, `engineering:deploy-checklist`, `wrangler`.
