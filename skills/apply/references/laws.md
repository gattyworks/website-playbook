# Interface laws

Forty-two findings and craft rules about how people see, choose and remember. Use them to explain a problem you can see, to pick between two designs and to decide what to test. **They guide a design. They don't replace looking at it.** The [live version](https://website.gattyworks.com/laws) has a working screen for each one, with sources.

Read only the group you need.

## How to use them
1. **Start from the visitor's task.** Name what goes wrong first, then the law. A law without a problem is decoration.
2. **Read the label.** *Strong* means studies support it, though often in a lab. *Mixed* means it depends. *Weak* means the popular version failed. *Craft* means experience. Never call a craft rule science.
3. **Measure what can be measured.** The script below warns. It never fails a build unless you add `--strict`.
4. **Ask a person the last question in each row.** No script can answer it.
5. **Report** the page, the size, what you saw, the law and the retest, as in [step 10](10-reviews.md).

```sh
node "${CLAUDE_SKILL_DIR}/scripts/laws.mjs" http://localhost:4173/contact
```
It measures label spacing, small targets that sit too close, swipe rows that look finished, countdowns that start again and boxes that are already ticked. Rows marked **script** are the ones it covers. The other tests are by hand. The numbers are starting points, except those from WCAG and Google.

## Seeing: how people decide what belongs together

| Law | Rule | Where it goes wrong | Test | Ask a person |
| --- | --- | --- | --- | --- |
| **Proximity**<br>Strong, **script** | Things that sit close together look like they belong together. | “Add more white space” is not the rule. Groups also break when columns stack on a phone. | Measure the gap to the neighbour and divide it by the gap to its own item. Warn below 2, and look closely below 1.5. | Do these things really belong together? |
| **Similarity**<br>Strong | Things that look alike are expected to act alike. | It says “same kind”, not “same group”. It also fails when the only difference is a color some people can’t see. | Look for plain text in the link color, and for more than one filled button in a section. | Does each visible difference mean something? |
| **Common region**<br>Strong | A box or a shared background turns loose things into one group. | When everything has a box, nothing is grouped. Try space first. Use a box when space can’t do it. | Count boxes inside boxes. Warn at three levels, or when a box holds one thing. | Would a visitor call this box one thing? |
| **Connectedness**<br>Strong | A line between things says they are linked. | Lines also divide. A line between things separates them, and a line through them joins them. A line can also suggest an order that isn’t there. | Measure the gap between the open tab and its panel. Warn over 16px, or if a line cuts between them. | Does the line show a real link, or is it decoration? |
| **Closure**<br>Mixed, **script** | We finish a shape in our mind when part of it is missing. | It can hurt. When a first screen looked finished, 6 of 8 people in one test didn’t realize they could scroll. | In a swipe row, 15 to 60% of the cut card should show. On a long page, something should cross the bottom edge. | Does the cut look planned or broken? |
| **Continuity**<br>Mixed | The eye follows a smooth line or a straight edge. | Lining things up makes them easy to scan, but doesn’t say what belongs together. We found no proof that arrows and curves “lead” people to a button. | Count left edges in a section. Warn at more than four, or when two edges differ by 1 to 6px. | Does the line end where the visitor wants to go? |
| **Figure and ground**<br>Strong | We decide at once what is in front and what is behind. | Shadows and dark overlays stop working in dark mode. See-through panels mix the layers. | Measure text against the worst spot behind it: 4.5 to 1, or 3 to 1 for large text. Check light and dark. | At a glance, which part is in front? |
| **Prägnanz**<br>Mixed | We see the simplest, neatest version of what is there. | It doesn’t say simple designs are better, or that you should remove things. It’s about how we read a picture, not what we like. | List every gap, text size and corner. Flag pairs that differ by less than 10%. | What does the page seem to be at first glance? |
| **Common fate**<br>Strong | Things that move or fade together look like one thing. | Movement ends, and some people turn it off, so it can’t be the only clue. Unrelated things that move together look related. | After each press, count the groups that move at once. Warn at more than two. | Did the movement explain something? |
| **Symmetry**<br>Mixed | Matching sides look balanced, and equal parts look equally important. | On websites the evidence is about looks, not ease of use. Equal halves are wrong when one choice matters more. | Compare the space left and right. Flag a difference of 2 to 12px, because it is probably a mistake. | Does equal size mean equal importance here? |

## Choosing: how people find, pick and press

| Law | Rule | Where it goes wrong | Test | Ask a person |
| --- | --- | --- | --- | --- |
| **Hick’s law**<br>Mixed | More choices take longer, but groups and fixed places matter more than the count. | It is not proof for “cut your menu”. Most visitors are new, so they scan. Hiding links behind more levels can be slower. | Warn at more than 12 links in a row with no groups and no order. | Do the group names match the visitor’s own words? |
| **Choice overload**<br>Mixed | Many options hurt only when they are hard to compare. | “Show fewer products” is the wrong lesson. People who know what they want do better with more. | Flag 20 or more similar cards with no filter, sort or search. | Can a newcomer say which one is for them, and why? |
| **Fitts’s law**<br>Strong, **script** | Big, near targets are quicker to hit. | It is about aiming, not finding or deciding. 24px is the accessibility minimum, not comfort. Screen edges help a mouse, but the evidence for fingers is mixed. | Fail under 24px unless there is enough space around it. Warn under 44px for main actions. | Is the big target the thing people want next? |
| **Jakob’s law**<br>Craft | People expect your site to work like the ones they already use. | It is about how things behave, not how they look. Copying a rival also copies their mistakes. | Check that the logo goes home, Escape and Back close a pop-up, and scrolling isn’t blocked. | What do people expect before they press? |
| **Von Restorff effect**<br>Mixed | The odd one out in a set is the one we remember. | It doesn’t prove that a red button sells more. Three highlights are the same as none. Too much difference looks like an ad, and people skip it. | Warn at more than one strong button on a screen. | The next day, what do people remember? |
| **Selective attention**<br>Strong | People look for their task and skip what looks like an ad. | It isn’t total. Many people still remember a banner later. On phones, ads inside the page do catch the eye. | Flag key notices that use ad shapes, bright bars or text inside pictures. | Give people a task, then ask what they saw. |
| **Tesler’s law**<br>Craft | Some difficulty can’t be removed. Someone has to deal with it. | It is not an excuse for a hard screen. Hiding a setting three taps deep doesn’t remove it. If the site guesses, show the guess and let people change it. | Flag required fields the site could work out, such as card type or time zone. | Is the automatic guess right often enough? |
| **Postel’s law**<br>Mixed | Accept what people type in any sensible form. | Be kind to people and strict with machines. Kind doesn’t mean guessing: 03/04 can be two dates, so ask. | On a test copy, type spaces, dashes and capitals. Nothing should be refused. | Is the correction what the person meant? |
| **Active user paradox**<br>Strong | People start right away and don’t read the manual. | “Users are lazy” is wrong. They are busy. A tour isn’t the answer either: in a test of 70 people, those who read one did no better, and found the tasks harder. | Flag a tour that opens by itself, or over 60 words before the first field. | Watch a newcomer for two minutes. What do they try first? |
| **Recognition over recall**<br>Strong | Seeing a thing is easier than remembering it. | It doesn’t mean show everything. An icon with no word is visible, but people may not know it. | Flag fields with no visible label, buttons with only an icon, and desktop pages with a hidden menu. | Show the icon alone. What do people think it does? |
| **Response time**<br>Strong | Show something at once, and progress after one second. | These are limits for an answer to a press, not for a finished job. “Saved” has to be true. | Time from a press to a visible change. Good is 0.2 seconds or less. Poor is over 0.5. | Does the wait feel right for the job? |

## Remembering: what people carry, come back to and feel

| Law | Rule | Where it goes wrong | Test | Ask a person |
| --- | --- | --- | --- | --- |
| **Zeigarnik effect**<br>Weak | People go back to unfinished tasks, so save their place. | Someone who never started has nothing to finish. It’s no excuse for nagging, or for cliffhangers that lead to a sign-up wall. | Fill half the form, reload, and compare. Everything should return, except passwords and card details. | Does the reminder feel like help or guilt? |
| **Goal gradient**<br>Mixed | People speed up near the end, so show how much is really left. | A form isn’t a free coffee. Across 32 web survey tests, ordinary progress bars didn’t clearly stop people leaving. Never fake the progress. | Walk the whole flow. The promised number of steps must match the real one, and the bar never goes back. | Is it the visitor’s goal, or only ours? |
| **Miller’s law**<br>Strong | We can hold only a few things in mind, so don’t make people carry them. | “No more than seven menu items” is false. A menu is on screen, so nobody has to remember it. | Nothing should be asked twice. Flag numbers of more than 6 digits with no gaps. | Do the groups match how visitors think? |
| **Cognitive load**<br>Mixed | Remove the effort your design adds, not the information people need. | “Fewer things on the page” isn’t the rule. Hiding what people need makes it harder. No tool can measure it for you. | Warn at more than 8 visible fields in a checkout, or any optional field that starts open. | Is the remaining difficulty real, or did we add it? |
| **Serial position**<br>Mixed | First and last places are noticed and remembered best. | A menu stays on screen, so it’s weaker there. When people know the word they want, A to Z order is better. | Only advice: check whether the key pages come first or last in the menu. | Which items matter most to visitors? |
| **Peak-end rule**<br>Mixed | We judge an experience by its strongest moment and its end. | The middle still counts. People can leave a website halfway. Tests on screens have given mixed results. | Send each form on a test site. Within a second it should say what happened and what comes next. | What was the worst moment? Ask, or watch their face. |
| **Aesthetic-usability effect**<br>Mixed | Beautiful things look easier to use, until you use them. | Beauty wins the first look, and then use takes over. It can also hide problems, because people praise the pictures while they struggle. | Count text sizes and odd spacing. That measures tidiness. It can’t measure beauty. | Is it beautiful, and does it suit this business? |

## Staying clear: what the popular lists leave out

| Law | Rule | Where it goes wrong | Test | Ask a person |
| --- | --- | --- | --- | --- |
| **Feedback**<br>Craft | Always show what is happening. | Don’t show details nobody can use. A bar for work that isn’t happening is a lie. | On a slow connection, press each control and look for a change. | Is the message clear and calm? |
| **Signifiers**<br>Mixed | Make it obvious what can be pressed. | Flat design isn’t bad by itself. An ad dressed as a Download button is a trick. | Find things shaped like buttons that do nothing, and links that look like plain text. | Does it look pressable to a newcomer? |
| **The two gulfs**<br>Craft | People need to know what state it is in, and how to change it. | It helps you find problems. It isn’t a measured effect. A privacy switch that is unclear on purpose is a trick. | Find switches with no state for screen readers, and labels that start with Hide, Disable or Don’t. | “Is this on or off?” |
| **Undo before warnings**<br>Craft | Let people take it back, instead of asking “Are you sure?” | Some things can’t be undone. Ask first for those, and name the item. Repeated questions when someone cancels are a trick. | Type half a value and look for an early error. Flag boxes with only Yes, No or OK. | How bad would this mistake really be? |
| **Color matches meaning**<br>Weak | Color should agree with the words. | Meaning changes with culture and brand. A red brand button isn’t proven to be harmful. Color can never be the only sign. | Compare button words with their color. Only warn. | Does it feel like a warning in this brand? |
| **Information scent**<br>Strong | A link should smell of what is behind it. | Very long links everywhere add clutter. Clickbait has a strong scent and an empty page. | List vague links, and links with the same words that go to different pages. | Cover the page and show one link. What is behind it? |
| **Change blindness**<br>Strong | People miss a change when they are looking somewhere else. | More movement isn’t the cure, because moving things hide each other. Quietly changing a price is a trick. | Measure how far the change is from the press, and whether it’s on screen. | “What just changed?” |
| **Progressive disclosure**<br>Mixed | Show the common things first and keep the rare ones a step away. | More than two levels usually fails. Fees, renewals and “Reject” must never hide behind “More”. | Search closed panels for price, fee, renew, cancel and refund. | Which things are truly rare? |
| **Repeated interruptions**<br>Mixed | Every extra pop-up makes the next one weaker. | That study was about warnings. Using it for newsletter pop-ups is our own step. Asking again after a “no” is a trick. | Count pop-ups in the first 30 seconds. Close them, open three pages, and flag any that return. | Is this worth stopping someone for? |

## Staying honest: what changes what people buy, with its limit

| Law | Rule | Where it goes wrong | Test | Ask a person |
| --- | --- | --- | --- | --- |
| **Defaults**<br>Mixed, **script** | Most people keep what is already chosen, so choose what is good for them. | A default isn’t consent. A pre-ticked paid extra is a trick. | List every box that is ticked when the page opens. | Would most visitors choose this if you asked them plainly? |
| **Full price early**<br>Strong | Show the whole price from the start. | Honest prices can cost sales in the short term. Say so to the owner, and don’t promise that they sell better. | Go to the last step before payment and compare the total with the first price. | Would a buyer feel tricked? |
| **Social proof**<br>Strong | We follow other people, so what you show must be real. | It shows what is popular, not what is good. The exact sales numbers people quote are weak. Fake reviews are banned in the US. | Find praise with no name or link. Reload, and see whether “12 people viewing” changes at random. | Is it true, and is it from someone like the visitor? |
| **Scarcity**<br>Mixed, **script** | Say it’s running out only when it is. | Any fake timer or stock number is a trick, and one reload can reveal it. | Open the page twice in fresh browsers. Flag timers that restart and stock that jumps. | Can the owner prove it? |
| **Show the real work**<br>Mixed | People value a wait more when they see true effort. | It was tested on pretend sites. It’s no reason to be slow, and a fake “Analyzing…” is a lie. | Find loaders that run for a fixed time while nothing is being fetched. | Is every step shown true? |

## When two laws disagree
- **Group with space first.** Then make different things look different. Add a box only if space can't do it, and a line only for a real link or order. Movement comes last and never alone.
- **Familiar beats clever for behavior.** Be different in how it looks.
- **One thing may stand out.** Make it differ in one way, and keep it in the text, or it looks like an ad.
- **Show the common few and group the rest.** Hiding has a cost too.

## Never do this, even when it works
Fake timers, invented stock, made-up reviews, ticked extras, fees that appear at the end, progress that isn't true and pop-ups that ask again after a no. Studies show some of these do sell more in the short term. Say that to the owner, and refuse anyway.

## Claims to drop
"No more than seven menu items", "everything within three clicks", "people don't scroll", "an attention span of eight seconds" and "the golden ratio looks better" don't hold up as rules for a page. "Unfinished tasks are remembered better" failed a 2025 review. People do go back to them, so save their place.

**Done when** each finding names a task, a size and a law, the script's warnings were each looked at, and nothing in the list above is on the site.
