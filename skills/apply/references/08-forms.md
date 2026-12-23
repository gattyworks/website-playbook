# 8. Metrics and forms

**Goal:** collect the least that answers a real question, and never tell someone it worked when it didn't.

**While it sends, the button fills.** Sending takes two or three seconds because of the bot check, and a still button feels broken. `fill()` in [components](../components/load.js) moves at that pace, waits near the end if it takes longer, and reaches the end only when the work is done. If it fails, it runs back and the reason appears beside it.

**Then say thank you.** Replace the form with a green check, one warm line, what was sent and where, how long it takes, and what to do if it doesn't come. Say it only after the server confirms. Keep the card the same height, and move focus to the message.

## Decide
Which question will the number answer, and what will you change because of it? No answer means don't collect it. Prefer one event for the main action to recording every page.

## A form that works
Starter: `src/request.html`, `request.js`. Set `request.by` to `form` in `site.json`. Open it with `aria-haspopup="dialog" aria-controls="request"`. The design page has the button already. No service to save to? Set `request.by` to `email` and skip the rest of this section.

### Where it saves
- **GattyWorks Metrics.** Register the project and its exact address there first. Then set `endpoint` to `https://metrics.gattyworks.com/api/event`, `project` to the registered name, `sitekey` to the public Turnstile key and `savedIn` to `GattyWorks Metrics`. The design prompt uses the step name `design_prompt` on every project.
- **Your own service.** Accept the same JSON: `project`, `session`, `type`, `step`, `email`, `landing` and `turnstile`. Answer `{"ok": true}` only after you saved it.

- Ask for one thing. Say why, beside the button, with a link to Privacy.
- Load the bot check only after someone presses send. Nothing outside the site loads before that.
- Show "Got it" only after the server answers that it saved the request. A form of ours said "Counted" while the server refused every sign-up.
- On failure keep what they typed, say what to do and show an email link.
- Give it a time limit. Ignore a second press while sending. Closing the dialog stops it.
- The server checks everything again: bot token, email, length, allowed project and allowed origin. Limit repeats.

## If it sends an email
Follow [emails.md](emails.md). It has the shape every email shares, what mail apps break, the sending limits, the note to the team and ready code. Never design one from scratch.

Clicks and sign-ups need separate rate limits. A form that logs four clicks first can use up a shared limit and lose the sign-up.

## Turnstile
1. Make or reuse a widget. The site key is public. The **secret stays on the server**.
2. **Add the exact live hostname to the widget.** A new subdomain that is missing there fails on the live site only.
3. Allow `https://challenges.cloudflare.com` for scripts and frames in the content security policy, and allow your endpoint in `connect-src`.
4. Register the new project and its origin in the service that stores the request.
5. For local tests use Cloudflare's public test keys, such as `1x00000000000000000000AA`, which always passes. Never commit them as the live key.

## Privacy words
Say what opening the form records, what sending it records, where it goes, what the bot check does and how to be deleted. Match the code exactly. Opening a pop-up that logs an event is recording something.

## Test
Test with a fake endpoint first: success, refusal, no network, closing mid-send, pressing twice. After release, and with the owner's OK, send **one** real request and find it in the records. Until then report the form as untested.

## Done when
All five cases behave, the live request was found and Privacy matches. If it sends an email, that email was seen in a real inbox. Local previews never write to live metrics.

**Skills:** `turnstile-spin`, `accessible-content:form-labelling`, `agent-skills:security-and-hardening`.
