# The Shots page

A page of pictures people can save and share. It is a way for the site to travel. **Someone who gets one picture in a chat, with no other words, should know what it is, want it, and know where to find it.**

This is the standard for every site. Ads Manager, Fidgets and the playbook's own site follow it.

## Every picture
- **Says what it is.** A headline of two to five words with one benefit, and one short line that names the thing: "A free AI skill that fixes how your website looks and works."
- **Says who and where.** The logo with the name of this site, not only the company, and the web address. Put them bottom left, or at the top when something is in the way.
- **Shows the real thing,** or a part of it. Draw a made-up example when you need a bad one. Never show your own site, or anyone else's, as the bad one.
- **Is true.** No invented numbers, users or logos.
- **Uses the site's own colors, shapes, type and glow.** The style changes from picture to picture. The brand doesn't.

## How many
Make **one picture in every style** of the `app-store-screenshots` skill. There are 18. Take the structure of a style and leave its colors behind. Where a style needs a mascot or a person and you have none, use the brand's own shape.

## The page
1. **Tabs at the top: Landscape, Portrait, Square, Carousel.** People see each picture in the shape they will get. Never hide the shape behind a download button.
2. **Under each picture: its name and one Save button.** It opens a list of sizes for that shape only. One press saves.
3. **Several sizes for each shape.**

| Shape | Sizes |
| --- | --- |
| Landscape | 1920 × 1080, 3840 × 2160, 2560 × 1440, 1600 × 900, 1280 × 720, and 1200 × 630 for links |
| Portrait | 1080 × 1920, 2160 × 3840, 720 × 1280, and a feed post drawn on its own at 1080 × 1350 and 2160 × 2700 |
| Square | 1080, 2160, 1600 and 640 |

Draw each picture once at double size and let the browser make the rest. A shape that is very different, such as 4:5, needs its own drawing. Cutting it from a story loses the words.

## Carousels
At least **two designs, each in landscape, portrait and square.**
- **One long picture, cut into slides.** Draw it as one page and move the camera along it. A line, a road or a window then leaves one slide exactly where it enters the next.
- Show it on the page as one strip with no gaps, to scroll sideways.
- Save one slide, or all of them as one file.
- Every slide has its own message and makes sense alone. The first asks, the middle ones teach, and the last says what to do.
- One size for every headline, and the logo in the same place on each slide.

## Before you publish
The drawing tool should stop for each of these:
- Words that touch a picture, another word or the edge.
- Words that are too faint. Measure them against the real pixels behind them: 3 to 1 for headlines and the logo, 4.5 to 1 for the small line.
- Slides that don't meet.

Then look at every picture yourself, small and large. The tool can't tell you that a card covers the best part of a screen, or that a caption says something odd.

**Ask someone who doesn't know the site** to look at three pictures and say what it is and where to get it. If they can't, change the words and not the design.

## Ready code
[`components/shots.js`](../components/shots.js) and [`shots.css`](../components/shots.css) have the tabs, the size list, the resizing and the zip. The top of the script shows the HTML it needs.
