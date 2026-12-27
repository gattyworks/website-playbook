# Teach one detail

Open [the viewer](index.html) from a local checkout. Choose one study. Its address ends in a stable name such as `#pill`.
The percentage controls how much of the suggested change you see. It does not score the design.

## Record a short demonstration

1. Start with Change at zero and Guides off. Read the question above the drawings.
2. Give the viewer a moment to predict which edge or centre will move.
3. Turn on Guides. Explain one measurement in the drawing’s own units. Move Change to 100%.
4. Hide the guides. Switch states where available. Say when you would keep the original.
5. Show the equivalent change on a real component you may share. Leave out any claim you did not test.

For a still post, use both views and the check as a caption. Give the two images the same scale.
For a lesson, ask someone to draw the missing guide first. Try their prediction against the drawing.
For a regression test, measure what must stay fixed. Record a screenshot for judgement calls.

## Three scripts to try

### [The play triangle](index.html#play)

“Both sides have the same gap. Where would you put the centre of this triangle?
The flat end carries more of the shape. The box puts its centre at 15. The triangle balances at 10.
Move it five units towards the tip. Now hide the line. Which version would you use at toolbar size?”

Show the left-facing version too. Credit [Ariakit’s triangle demonstration](https://www.instagram.com/reel/DhOccjqCYGy/).

### [The round end](index.html#pill)

“Look at the ring around the tick. Is the space beside it the same as the space above it?
The button is 48 high. The icon is 28. That leaves ten on either side.
The word has a different neighbour. Give the last letter a little more space, then swap the icon and label.”

Show both orders. Credit [Ariakit’s pill demonstration](https://www.instagram.com/reel/DgQdaYhCFeA/).

### [The moving Cancel button](index.html#loading)

“Watch Cancel while the file saves. The spinner needs less room than the words it replaces.
When the first button shrinks, the second one moves. Put the spinner and label in the same grid cell.
Now switch between them. Where did Cancel land?”

Keep the guide on the end of Save. Show the before and after without moving the camera.

## Add another study

Keep the ID stable. Add one entry in `lessons.js` and a matching case in `draw.js`.
Use original artwork and credit the source of the idea. Include a counterexample or a condition that changes the answer.
Run `node guide.cjs --write` and `node test.cjs` from this folder. Inspect both endpoints and the midpoint in a browser.
Check narrow screens and keyboard controls. Review the change with a real component before making it a project rule.
