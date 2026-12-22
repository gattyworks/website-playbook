# 9. Search and answer engines

**Goal:** each page says clearly what it is, to people, search engines and AI assistants.

## Each public page
- One `h1` and one title that names the thing first and the brand last. No two pages share a title or description.
- One canonical address, without `.html` or a final slash, used the same way in links and the sitemap.
- Preview tags from step 6.
- JSON-LD that repeats only what is visible: `BlogPosting` with the real publish date, `Organization`, `LocalBusiness`, `Product` or `WebApplication` with real values. Never add ratings that are not real.

## The site
- `sitemap.xml` with only public pages. `robots.txt` that points to it. A feed for the blog.
- `llms.txt`: one line on what this is, then the pages with a sentence each. It is optional and cheap.
- A made up address returns a real **404**, not the home page with 200.
- Old addresses redirect once, straight to the new one.

## For answers
Put the answer in the first two sentences under a heading that is a real question. State facts with units, dates and places. Keep the business name, address and phone the same everywhere. Important words must be in the HTML and not appear only after a script runs. Pictures of text do not count.

Never promise a ranking or a mention. Metadata makes a page eligible and nothing more.

## Done when
The audit shows nothing above low for step 9. A test opens every sitemap address and follows every inside link. After release, the owner submits the sitemap in Search Console, since that is their account.

**Skills:** `searchfit-seo:on-page-seo`, `searchfit-seo:schema-markup`, `searchfit-seo:ai-visibility`, `accessible-content:link-text-design`.
