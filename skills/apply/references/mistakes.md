# Mistakes that cost time

Each one happened to us, or came close enough that the code now guards against it. The last column is what we do now.

## Layout and styles
| What happened | Why | Now |
| --- | --- | --- |
| A new page changed how an old one looked | Two parts used one short class name such as `.marks`, `.icon` or `.menu` | Every part has its own prefix. Page styles load only on their pages. Look at other pages after a CSS change |
| The page scrolled sideways on phones | A grid column, long word, code block or menu grew past the screen | `minmax(0, 1fr)`, `min-width: 0`, `overflow-wrap`. Measure at 320px with menus open |
| A form thanked people while every sign-up was refused | It never read the server's answer | Thank them only after the server says it saved it |
| A row of names with nothing under them in Gmail | Gmail kept the tabs' look and dropped the part that opens them | No tabs or hidden parts in email. See [emails.md](emails.md) |
| An address vanished in an email | The mail app made it a blue link on a blue panel | Every address is our own link with its own color |
| Replies had nowhere to go | The reply address was on a domain with no MX records | Look up MX before you print or use an address |
| Text at 320px was cut although 390px was fine | A fixed-width button or caption | Let buttons wrap. Test 320px and 200% text |
| The page jumped when a dialog opened | The scrollbar vanished | `scrollbar-gutter: stable` |
| WhatsApp and Email were stacked on a phone at two widths | Each button took the width of its own word, and nobody looked at the thank-you on a phone | The group sets the width. Look at every state that appears after a press, at 390px |
| Two links were stacked on a laptop beside an empty half | A dot written between them took a cell in the grid | Only the buttons go in the group. Check a laptop too, not only a phone |
| A floating button covered the footer's buttons | It left only when the article was almost gone | It leaves when the last links arrive |
| A ticked box looked the same as an empty one | It was white on or off, with the browser's grey tick | On is solid and in the brand's color. `states.mjs` compares the two |
| A button's words vanished on hover, twice, on two sites | A hover color meant for one background was used on another | Every version of a button has its own hover. `states.mjs` measures the words in each state |
| A black button turned mid grey on hover, and menu links faded | Hover was made by mixing in white or lowering the opacity | Hover adds color or depth. `states.mjs` reports one that is weaker than rest |
| A blog was called done with no art, search or layouts | The list of posts worked, and the check only noted what was missing | `blog.mjs` fails on a missing part. See the list in [step 4](04-blog.md) |
| A menu button never answered a press | Only the main buttons had hover and pressed styles | One rule for everything people can press. `states.mjs` lists the silent ones |
| A section heading hid behind the sticky header | Links land at the very top | `scroll-padding-top`, larger where there is a second bar |
| The page flickered through a thin gap under the header | A second sticky bar stopped 2px below the first | Tuck it 1 or 2px under the header. `audit.mjs` measures it at four widths |
| A new design page ended on a brand kit card | The agent followed an installed copy that was many versions old | Update the playbook first. `audit.mjs` says when a copy is old |
| One wheel step bounced back to the same screen | Scroll snapping judged only the position | Respect the direction, act after scrolling stops, and leave reading pages alone |

## Pictures
| What happened | Why | Now |
| --- | --- | --- |
| A toy covered a word, and all checks passed | The script checked edges and not overlaps | `shots.mjs` reports each overlap, and a person looks at every picture |
| The glow failed on a test server | It has no graphics card | The picture tool turns on software drawing |
| Dark shapes vanished on the dark version | One transparent cutout used on every background | Check each picture on each background |
| Large downloads were blurry | A small file was enlarged | Keep a double-size source. Size an SVG before drawing it |
| An old logo stayed after release | The same file name was cached | The build adds a content hash to each address. The font preload and the CSS must use the same one |

## Motion
| What happened | Why | Now |
| --- | --- | --- |
| Animations looked broken, froze or took seconds in tests | The tab was **hidden**, so the browser slowed it down | Test in a front tab. In headless Chrome use separate windows and turn background throttling off |
| Many animation tests failed together, but each passed alone | Too many at once on one computer | Run timing tests one or two at a time |
| A section link looked wrong in a test and right by eye | It was measured during a smooth scroll | Turn smooth scrolling off, or wait 3 seconds |
| Every page change animated | The transition rule was in the shared stylesheet | Put it only in the pages that should glide |
| The glide worked in every local test and 1 time in 9 on the live site | The rule was in a stylesheet. We think another file arrived first and Chrome had already decided. With the rule in the page itself it ran 9 times in 9 | A small `<style>` in the head, and a look at the live site after release |
| The console showed aborted transitions | A second click interrupted the first | Skip the first one and catch its `ready` promise |
| The glide worked only sometimes | The new page painted before its picture was in the document | `rel="expect"` makes the first paint wait for it |
| Back lost the reader's search | It relied on the browser keeping the page in memory | Keep search and layout in `history.state` |
| A gliding picture showed double | Old and new were both visible | Hide the old one at once and let the new one fill the box |
| The whole page froze while cards moved | The root was captured too | Drop the root's name during a layout change |
| Scrolling was heavy before anything moved | A header asked for `scrollY` on every scroll, and the browser worked out the whole page again each time | An `IntersectionObserver` on one line at the top. `smooth.mjs` names functions like this |
| A new scene cost more than the one it replaced | All the shapes shared one SVG, so each movement drew every shape again | One element and one layer for each shape |
| A speed test said "8% lighter", and it was noise | The versions ran once each, and some pages were never drawn because their window was behind another | Fresh browser, versions in turn, several rounds, and check that the page was drawn |
| Words were cut in half when people stopped scrolling | The movement was tied to every pixel of scroll | The scroll chooses the step and the timeline finishes it |

## Release and testing
| What happened | Why | Now |
| --- | --- | --- |
| Live HTML never matched the build | **Cloudflare adds a script** to HTML, with a new value each time | `live.mjs` takes it out first. `Cache-Control: no-transform` also stops it |
| Nobody could tell which version was live | No version on the site | `/version.json` is made by every build. Delete the old output first, so a stale one cannot survive |
| Our strict security policy blocked the bot check | Its host was missing from the policy | Add script, frame and connect hosts, then test the real form |
| The form worked locally and failed live | The live hostname was missing from the captcha widget | Add the hostname before release and send one real request |
| The host's dashboard showed no branches | An ad blocker blocked its request | Check the browser console before reinstalling anything |
| A second session overwrote work | Two sessions shared a folder | One branch and one worktree each. Fetch again before a merge |
| A held post opened through `..%2F` | The gate compared text before undoing the encoding, and asset addresses skipped it | Undo the encoding fully, settle `..`, and send every request through the gate |
| The worker would not start | `compatibility_date` was newer than the installed tool | Use a date the installed version supports |
| Every small movement stopped in the finished build | The minifier turned an unnamed `animation: .5s` into `none` | Write `animation-duration` and `animation-name` apart, and test the built CSS |
| Pill text was too faint to read | The page's link and small text colors won over the pill's own | Give a button its own text color, and measure it on every page that shows it |
| Wordmark files would not open | A web font address inside the SVG held a bare `&` | Use outlines, and open every kit file before release |
| "Reduced motion passes" was only read in the code | The browser tool could not switch it on | `audit.mjs` switches it on for real |
| Answers snapped open on iPhone and were smooth on a computer | The movement used `::details-content` and `interpolate-size`, which Safari didn't have | Move the height with `element.animate`, as `folds()` does. Look at which browsers have a feature before you rely on it |
| A picture looked fine and its words were too faint | We checked only for words that touch something | Measure every word against the real pixels behind it |
| A link to a form stopped halfway down the page | Smooth scrolling was on while the page loaded, and another change moved the page during the glide | Turn on smooth scrolling after the page has loaded. Wait for `scrollend` before changing any height |
| Labels never showed when pointing at an icon | A part with `opacity: 0` lay on top. It was invisible, but it still caught the mouse and the keyboard | Hide it with `visibility: hidden` too. Ask `document.elementsFromPoint` what is on top |
| A clip never started on some phones | The phone said it could play the first file, and then couldn't | Name the codec in `type`, and switch to the other file on an error or a long wait |
| A style changed something far away | Two parts shared a short class name, such as `next`, `done` or `tick` | Give each part its own prefix |
| Every section had its own transition and the page looked like a sample book | Each one was chosen alone | One family for the site and a budget. See [section-transitions.md](section-transitions.md) |
| After a pop-up closed, no button on the page worked | `overflow-x: clip` on the page's main part confused Chrome's press handling | Never let anything wait outside the screen, and don't clip the whole page |
| A pinned scene was cut off on phones | It was measured with the backup font, and with a 0.01s transition still running | Measure after `document.fonts.ready`, with `transition: none` |
| Going back to the top took eight swipes | A long scroll scene had to be passed again | Shorten it once it is out of sight, without moving what people are reading |
| A slider looked labeled but had no name | Its number sat in an `<output>` before it, and a `<label>` names the first control inside it | Give the slider an `aria-label`, or put the `<output>` after it. Check names in the browser, not in the code |
| Visitors saw a plain fallback font | One font request asked for two families and the service returned only the first | Ask for each family separately. Check `document.fonts` for every family |

## Working with the owner
- They said "more transparent" and we changed the blur. Transparent means less tint. Change one thing, show it, and ask.
- We asked again about things already decided. Keep decisions in `docs/playbook.md`.
- We called something done when only the build had passed. Say what was seen, and where.
