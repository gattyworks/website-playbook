# Emails

Part of step 8. Read it whenever a form should send something back, on any project.

**Someone who opens the email on a phone, for three seconds, should know who it is from, what they got and the one thing to do next.** It should look like the website they just left.

Ready code: [`components/email.mjs`](../components/email.mjs) builds the email and its plain text. [`components/email-marks.mjs`](../components/email-marks.mjs) draws the social icons, the GitHub mark and the heart. Give both your own brand.

## The shape
Every email has the same five parts, in this order. The colors, picture and voice come from the website.

1. **The picture.** The logo with the site's name, a headline of two short lines with one accent, one line under it, and the real product breaking out of the bottom. Draw it the way the `app-store-screenshots` skill draws a store picture, 1200 wide for 600 shown. The headline must work alone.
2. **What they came for.** One heading, then the thing itself. Put anything they will copy in one big box in the accent color.
3. **What happens next.** Up to three numbered cards, one short sentence each.
4. **One button.** Never in the color of the cards, or it reads as another step. A link to GitHub is a black button with the GitHub mark.
5. **The ending.** A solid panel with, in order: "Best,", the signature, the name and role; "Stay in touch" with social icons in their own colors; "Crafted with ❤ by" the maker; and one or two plain sentences on why they got this and how to be deleted.

A thank-you email drops parts 3 and 4. Say what was saved, what happens now, and that they can reply.

- **White around the card,** with rounded corners and a hairline, so a pale design keeps its edge.
- **Whose socials?** A company project shows the company's accounts. A personal project shows the person's own. A brand with its own account shows that one first. Never link an account you have not opened.
- **One main thing to do.** If there are two buttons, one of them is wrong.

## Words
- The subject says what is inside: "Your website playbook". No visitor's words in it, ever.
- Long prompts and guides live at an address. The email carries one short message that sends the reader's AI there.
- Say what is true: "We'll write when the facts change", not a schedule nobody keeps.
- End with: "You got this because you asked for it at **site**. It's the only email this form sends. Want your address deleted? Just reply."

## Mail apps are not browsers
Each of these has already gone wrong for us.

| What happens | So |
| --- | --- |
| Gmail keeps half of a tab design and hides the text under it | No tabs, no hidden parts. Everything important is always visible |
| Mail apps turn any bare address blue, even on a blue panel | Write every address as your own link, with its own color |
| Styles in `<style>`, web fonts and negative margins get dropped | Put every style on the element. The style block is only for extras |
| Pictures are blocked until the reader allows them | Real words for everything people need. Give each picture words. A picture whose words already stand beside it gets `alt=""` |
| SVG doesn't show | Use JPG for the picture and PNG for icons, drawn two or three times larger |
| Gmail cuts an email over 102 KB | Keep the HTML under 90 KB |
| A moving picture plays forever, or never | GIF that plays once. Its first frame is the finished picture. A still one for reduced motion |

Buttons, links and one moving picture are the interaction an email can have. A copy button can't work, because no mail app runs scripts.

## Sending
- **One service sends for every site.** The site passes data. The sender picks a fixed template by project and form. The request supplies only the address.
- **Never put a visitor's words in the email.** An answer can switch a fixed sentence on. That is all.
- Save first, then send. Say "sent" on the page only when the sender confirms it.
- **Limits, checked in one step that also takes the slot,** so two requests at once can't both send: once per person, form and day; a few per person across all sites; a ceiling for each site, each connection and the whole service. Different spellings of one inbox are one person.
- Sign-ups have their own rate limit. Clicks must never use it up.
- A switch turns sending off for one site without losing sign-ups.
- Each site sends from its own domain. Set up SPF, DKIM and DMARC first, and look at what is already there. **Check that the reply address really receives mail.** A domain without MX records does not.
- Picture addresses are the same for every reader. Nothing in them can show who opened the email.
- Privacy and the form say that an email is sent. Search the site for "no automatic email" before you switch it on.

## Tell the team
New sign-ups reach the team as **one plain email, at most every 15 minutes,** however many there are. White, a small colored header with the service's name, then for each person: the address, which site and how they found it, when, and what we did in three or four words, such as "Sent guide and prompt". Put a request for help in bold on the same line, because it is a lead. A button opens the records. If nothing was sent, say "No email sent". No email when nobody signed up.

Send it only to addresses the mail service knows are yours. On Cloudflare those are free and don't use the visitors' limits.

## Before you show it
1. `node components/email.test.mjs` passes. It checks contrast on every color, size, words for pictures and bare addresses.
2. Look at it at 390, 720 and 320 pixels, with the style block removed, and with pictures blocked.
3. Run `sixteen-principles` on it.
4. **Show the owner every email in one picture,** side by side at phone width. That is the easiest thing to approve.
5. After release, with the owner's OK, sign up once with a real address. Find the email in the inbox, not only in the records, and look at it in the real mail app.

## Done when
A real sign-up arrived in a real inbox and looks right there, the team got its line, the page's words match what is sent, and turning the switch off stops it.
