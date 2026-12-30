# 4. Blog

**Goal:** the same reading experience on every site, dressed in that site's own identity.

Ask first: who writes, how often, and what do they know that others don't? No answer means no blog yet.

## The list page
From top to bottom:
1. Small label, then a large title with one phrase in the brand color, then one sentence.
2. The brand's side shapes, beside the title on wide screens and in one row above it on phones.
3. Search on the left. **List** and **Blocks** on the right, in one sliding switch. Icons only on phones.
4. A result count that appears only while searching. "No articles match" repeats what was typed.
5. Stories. Each has wide art, topic and date, title, one sentence and "Read the note".

Blocks are 3 columns, 2 at 900px, 1 at 560px. List puts art beside text, and becomes short rows with a square crop on phones. Search and the switch stay hidden until the script is ready. Without a script every story still shows.

## The article page
- **Back** pill above the title, in a tint of the brand color. If the reader came from the list, it goes back to it with their search and layout. Otherwise it opens the list.
- **On this page** on the left, built from the headings. It marks where you are, and folds up under 1200px.
- **Side shapes** on the right. Both stay in place while the text scrolls. Reaching a section makes one shape do its own small movement, and so does a tap.
- Topic and date, title, the same wide art as the list, then text about 60 to 75 real characters wide. CSS `ch` runs wider than a real letter, so `65ch` is too long. Use about `58ch` and count.
- End with one or two useful links. **Two stand side by side where there is room and stack only on a phone.** Both have the same size. Each has an icon for what it does, such as a hand lens for reading and a camera for trying a photo. The same arrow twice says nothing.
- A guide that floats over the page on a phone leaves when those links arrive, so it never covers them or the footer.

## Side shapes belong to the brand
This is where sites must differ. Fidgets uses six tiles with its toys' icons, and each moves the way its toy does. The Ads Manager uses its flat geometric shapes in six colors. For a bakery, use its tins or cuts. Never reuse another site's shapes.

## Art
One picture per story, 1200 by 480, with a symmetrical composition (left and right match around one middle object), made from the brand's own parts. Reuse it at the top of the article. The starter draws it from `src/shapes.mjs`, which is a placeholder for art that says something about the story. Make a 1200 by 630 preview for each article in step 6.

## Writing
Use [simple English](writing.md) unless the project has its own voice. Open with something that happened. Show the thing. Use headings a reader would ask about. State what you did not test. Leave out private data and client names. Answer the question in the title within the first two paragraphs, because that part is what search engines and assistants quote. Follow any writing skill the project names.

## Scheduled posts
- Set `publishAt` with date, time **and timezone**: `2026-12-24T10:00:00+05:30`. No `publishAt` means draft.
- The **server** checks the clock on every request. Until then the article is a 404 and is missing from the list, home page, sitemap, feed and `llms.txt`. Hiding it with a script would still send it to everyone.
- Add **`?sh=a`** to the blog address to see everything, with Scheduled and Draft labels. It carries through links, is never cached and asks search engines to stay away.
- `?sh=a` is a shortcut and **not a password**. Anyone who guesses it can read held posts. Use a sign-in for anything secret. Art and preview pictures of held posts can also be opened by direct address.
- Test every odd spelling of an address: `.html`, a final slash, `%62log`, `%2F`, `..%2F`. One of those got past our gate while we built the starter.

Starter: `worker.mjs`, `test.mjs`. It needs a host that runs code. On a static-only host, leave held posts out of the build, rebuild on a timer and preview locally. The test then is that the build has no trace of the held post.
- If the owner publishes by hand and does not want scheduling, write that in the record and skip this part.

## Check
```sh
node "${CLAUDE_SKILL_DIR}/scripts/blog.mjs" http://localhost:4173/blog
```
It searches, switches layouts, opens an article, goes back, follows every section link and counts letters in a line. It also checks that each story has its own art and its own link preview. `look` means watch it yourself. `MISSING` means the part is not there, and the blog is not done. Then break one picture on purpose and see that the space holds.

## Done when
**A list of posts is not a blog yet.** Every line here is true, and you saw it in the browser:
- [ ] Each story has its own art, on the list and at the top of the article.
- [ ] Each story has its own link preview. If step 6 comes later, this step stays open until then.
- [ ] Search works.
- [ ] List and Blocks both work.
- [ ] The Back pill is on every article.
- [ ] On this page is on every article with headings.
- [ ] The picture glides from the list to the article, and stays still with reduced motion.
- [ ] `blog.mjs` passes, with no `FAIL` and no `MISSING`.

One part missing means the step is **not done**. Write "do" in `docs/playbook.md` and name the part. Only the owner can leave a part out. Then write their reason there.

Everything above works at 390 and 1440px. The Back pill and the browser's Back both keep a search. Every "On this page" link lands below the header. If posts are scheduled, a test proves a held post is 404 one millisecond early and 200 on time.

**Skills:** `better-typography`, `accessible-content:heading-structure`, the project's writing skill.
