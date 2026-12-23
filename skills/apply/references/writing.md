# Simple English

**Goal:** a tired person, someone reading in their second language and an AI assistant all understand the page the first time.

## The default, and how to say no
New projects start with **simple English**. The rules come from the ideas in [ASD-STE100 Simplified Technical English](https://www.asd-ste100.org), the standard that aircraft manuals use.

1. Read what the project already has: `AGENTS.md`, `DESIGN.md`, a voice guide, its best pages.
2. **It has a style of its own?** That style wins. Write it in the record and raise no faults against it. If simple English would clearly help readers, say so once, with one of their sentences before and after. Then drop it.
3. **It has none, or it is new?** Use simple English and tell the owner in one line.
4. Fill in `**Writing style:**` in `docs/playbook.md`: `Simple English`, or a few words about their own style. The checker reads that line. When the style is theirs, it stays quiet.

## Where it fits
| Text | How strict |
| --- | --- |
| Instructions, help, setup, errors | All the rules |
| Privacy, Terms, Security | All the rules, but **the exact meaning comes first**. Keep a legal word that has no simple twin, and explain it once |
| Blog | Short sentences and common words. Keep the voice, the story and the jokes |
| Headlines, buttons, brand lines | None of the rules. They must be clear alone and sound like the brand |
| Quotes, names, code, law | Never changed |

## The rules
1. One idea in a sentence. Up to **20 words** in an instruction and **25** anywhere else.
2. Up to six sentences in a paragraph. The first one says what it is about.
3. Say who does it. "We delete your message after a year", not "messages are deleted".
4. One word for one thing. If it is a "request" here, it is not an "enquiry" there.
5. The short, common word: use, start, get, help, about, enough.
6. Say it now and directly. "Press Save", not "you should then be able to press Save".
7. Put the condition first. "If the form fails, write to us."
8. Three steps or more become a numbered list.
9. No semicolons, no idioms, and no word that only insiders know. Spell out short forms once.
10. Numbers, dates and names, not "soon", "some" or "various".

## What we changed from the real standard, and why
- **It is not ASD-STE100, so never say that a site complies.** The real one has about 53 rules and a dictionary of approved words, and it belongs to ASD. Ask them for the free copy if a customer requires it, and have a trained person check the work.
- The standard bans contractions. We allow "don't" and "we'll", because a website talks to people.
- The standard was made for manuals. A blog written only from its dictionary sounds like one.
- Search words stay. If people search "privacy policy", do not rename the page to be simpler.

## Check
```sh
node "${CLAUDE_SKILL_DIR}/scripts/words.mjs" dist --project .
```
Don't run it on a project with its own style. It takes pages, folders, addresses and Markdown. It lists long sentences, stiff words, crowded paragraphs and sentences that hide who acts. **They are suggestions, never faults.** It cannot tell whether a sentence is true. Read the page aloud once as well.

## Done when
The record names the writing style. In simple English, no instruction or policy has a sentence that you had to read twice, and one person outside the project told you back what the page says.
