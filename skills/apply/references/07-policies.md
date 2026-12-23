# 7. Policy pages

**Goal:** short, true pages that exist because of something the site does.

This is careful writing and not legal advice. Say so to the owner, and suggest a lawyer before payments, health data, children or paid client work.

## Use this prompt
```text
You are writing the policy pages for <site>, <what it is>.

1. Collect facts first. Read the code, the live response headers and the live HTML.
   List every network request, cookie, stored value, device permission, third party,
   form, download, licensed asset and contact route. Quote the file or header for each.
2. Choose pages. Keep a page only if a fact from step 1 needs it, or a visitor would
   reasonably look for it. Fold thin topics into another page. List what you left out and why.
3. Write each page in simple English, following references/writing.md, unless the project
   has its own style. The reader came to do <the main action>.
   Lead with the answer. Say what happens, who receives what and what the visitor can do.
   State only what step 1 proves. Never add a promise, response time, certification or
   governing law that the owner has not confirmed.
4. End each page with a real contact address and the date it was updated.
5. Report any choice the owner needs to confirm before release.
```

## If the owner asks "what do I need?"
Most small sites need three pages and one file, in this order: **Privacy**, **Security** with `security.txt`, **Terms**, and Credits if you use other people's work. Sites made quickly with AI often have none, and their owners don't know what the site records. So start with the facts, not with a template.

## Which page needs which fact
| Page | Keep it when |
| --- | --- |
| Privacy | Anything is recorded, stored or sent, or there is a contact route. Nearly always |
| Terms | People download marks, fonts or files, make an account, pay, or use AI features |
| Security, with `/.well-known/security.txt` | The site is public and has no private way to report a problem |
| Accessibility | There is unusual interaction, sound or motion. List what is untested |
| Credits | You use other people's fonts, sounds, icons or pictures |
| Cookies | Only with several cookies. Otherwise use one paragraph in Privacy |
| Refunds, data processing agreement | Only when you sell something, or handle customer data for others |

## What each page covers
Go through the list. Write a short section for each line that is true for this site, and leave out the rest. Cover a lot, in few words.

- **Privacy:** who runs the site, what is recorded and when, why, contact drafts, visiting, cookies, who else sees it, other countries, how long, people's choices, children, safety, changes.
- **Terms:** agreeing, what people get, parts made by others, what they make is theirs, tools they bring, no promises, responsibility, reuse, other names, forms, links out, paid work, changes, questions.
- **Security:** a word to the finder, how to report, what to include, rules while looking, what it covers, what happens next, before going public, rewards.

Ask the owner before you add a governing law, a time to reply, a delete date, or a promise not to take legal action.

**Layout:** the title in the accent color. The updated date right under it, not at the end. A few of the site's own shapes beside it. "On this page" beside the text on a wide screen, folded above it on a phone.

## A kind word to whoever finds a problem
The person reading Security may be deciding what to do with what they found. Respect them, and remind them who gets hurt. This is ours:

> If you got this far, you're good at this. You may well be the strongest one out there. The people who use our sites may not be. Right now they can't protect themselves from what you've found, and we're trying to do that for them. Tell us quietly, give us time to fix it, and you've helped protect every one of them.

Be honest about rewards. If there is no program, say so and say why: "We can't promise one. We're a small team. If your report helps, we'll thank you, and we'll see if there's something we can offer." Use the owner's real reason.

## May people copy it?
Most owners want the site found and quoted, but not cloned. Read [protect.md](protect.md) and set it up unless the owner says no.

## Easy to miss
- The host: IP address, bot checks, cookies it may set and error reports (`nel` and `report-to` headers).
- Analytics added by the host's dashboard and not by your code.
- The bot check on a form, and where the form's records go.
- Values in `localStorage` and `sessionStorage`.
- WhatsApp and email drafts, which the other app can see once opened.
- `security.txt` needs an `Expires` date. Add a test that fails when it passes.

Add a test for each promise. The starter's test fails if any script starts storing something, until Privacy says so.

## Done when
A table of fact, source and page is in the project. The owner confirmed deletion, reuse rights, contact address and rewards. Every page has a real date, the footer links to all of them, and `words.mjs` has nothing left that you would change.
