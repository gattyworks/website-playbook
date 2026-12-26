# 3. Core pages and components

**Goal:** the main action is obvious, and every shared part works everywhere.

## Which pages
"Always" is a rule. "Ours" is [our style](two-layers.md): do it unless this site has a reason not to. Write each page you leave out, and why, in `docs/playbook.md`. An empty page is worse than a missing one.

| Page or file | | When |
| --- | --- | --- |
| Main page | Always | It says what this is and lets people do the main action |
| A real 404 page | Always | It has the menu and one way back |
| A way to reach a person | Always | A page, a dialog or a footer link |
| Icon, link preview, title and description | Always | On every public page |
| `robots.txt` and `sitemap.xml` | Always | On a public site |
| Privacy | Nearly always | [Step 7](07-policies.md) says when each policy page is needed |
| Security, with `security.txt` | Public site | |
| Terms, Credits, Accessibility | When a fact needs it | |
| A page for each thing you sell or explain | When there is more than one | People search for one thing at a time |
| About | When people buy from a person, or trust matters | |
| Design, with a brand kit | Ours | [Step 2](02-identity.md) |
| Blog | Ours | Only if someone will write. [Step 4](04-blog.md) |
| Shots | Ours | Pictures that people can share. [Shots](shots-page.md) |
| `llms.txt`, `version.json` | Ours | Cheap, and they help assistants and releases |

**Where they go:** the menu holds what visitors came for. The footer holds everything. Policies are in both, as one quiet line. The audit prints which of these it found.

## First screen
- The main action is visible without scrolling and does not move while things load.
- One idea, one line that only this business could write, one action. No row of three generic cards.
- At 320px wide and in short landscape the action is still reachable.

## Shared parts
| Part | What good looks like |
| --- | --- |
| Header | Mark on the left, one menu button on the right. Clear at the top on every page and size, frosted after a few pixels of scroll. Without a script it stays solid, or words run behind it. The name is written with the same capitals as everywhere else |
| Menu | Opens as a panel. Two bars turn into a cross **under the same finger**. Main links are large, policy links are one quiet line. The current page is marked |
| Footer | As tall as its content. A line with some character, page links, one contact button, policies, a small credit |
| Contact | Asks what brings the person here, two or three choices, then WhatsApp or email. Each choice writes a matching message. The two buttons are [the same size](components.md#two-buttons-together). Say "You choose when to send it" |
| Dialog | Native `<dialog>`. Closes with X, Escape and a tap outside. Focus goes in and comes back. The page behind does not scroll |
| Size menu | Each picture offers named sizes with pixels, plus a custom width. Flips up when there is no room. Arrow keys work. A tap outside only closes it |
| Message | One short toast at a time. Errors stay on the page beside the control and say what to do next |

For small parts and loaders, use [components.md](components.md). Then go through the checks in [design-guides.md](design-guides.md).

Starter: `src/layout.html`, `site.css`, `ui.js`, `size-menu.js`. Set choices, links and contacts in `site.json`.

## Links that leave
A link to another service, such as GitHub or WhatsApp, opens in a new tab, so people don't lose their place. Links between the owner's own sites stay in the same tab. The starter's build does this, and tells screen readers. List the owner's other sites in `site.json` as `ours`.

## Large downloads
Resizing up makes a blurry picture. Save a double-size file beside each picture and use that for the large choices. Give an SVG its final width before drawing it to PNG. Keep the longest side to 4096px.

## Widths
Check 320, 390, 768, 1024, 1440 and 2560px, plus 844 by 390. No sideways scroll. Touch targets are 44px. Enlarge text to 200%. Try a very long name.

Give every component its own class prefix. See [mistakes.md](mistakes.md) for why.

## Make the main task easy to find
Use realistic lengths and enough sample items to fill the page. On a phone, can someone see where to start? Give frequent actions more space than account controls. Keep an exit easy to recognise and away from repeat taps. If it uses a warning colour, check whether it competes with the main action.

Use the same shape for the same action. For example, a chevron can show that a row opens. Check the project’s icon rules. Keep text for unfamiliar actions and give every icon button an accessible name.

## Done when
The audit shows nothing high for step 3, you have pressed every control yourself with a mouse and a keyboard, and long words, no results, slow loading and failed loading all look intended.

**Skills:** `better-layout`, `better-ui`, `better-writing`, `better-accessibility`.
