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
3. Write each page in plain English for someone who came to do <the main action>.
   Lead with the answer. Say what happens, who receives what and what the visitor can do.
   State only what step 1 proves. Never add a promise, response time, certification or
   governing law that the owner has not confirmed.
4. End each page with a real contact address and the date it was updated.
5. Report any choice the owner needs to confirm before release.
```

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
A table of fact, source and page is in the project. The owner confirmed deletion, reuse rights, contact address and rewards. Every page has a real date, and the footer links to all of them.
