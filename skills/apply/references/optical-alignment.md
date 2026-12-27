# Optical alignment

<!-- Generated from optics/lessons.js and optics/guide.cjs. Run node skills/apply/optics/guide.cjs --write. -->

A perfectly centred box can hold a mark that looks off balance. First decide what the reader needs to see.
A triangle has a measurable centre of area. A comfortable gap beside a letter depends on the typeface and its neighbours.

## Use in a project

1. Find the component in the host repository. Read only the matching study below.
2. Capture the original at its actual size. Measure the visible ink, the layout box and the hit area separately.
3. Check for empty SVG space, borders, font loading and existing corrections before adding another offset.
4. Change one local value using the project’s tokens. Preserve semantics, focus, keyboard use and at least 44 px touch targets.
5. Compare the same task at 390 and 1440 px. Check 200% text, long translations and both directions where relevant.
6. Remove the guides. Keep the change only if it helps. Record the evidence or leave the original in place.

Open [the viewer](../optics/index.html) locally. Drag Change from zero to the proposed adjustment. Turn on Guides to inspect the geometry.
The drawings scale to fit. Their units describe the example, not screen pixels at every width.
Implementation notes show starting points. Keep the viewer outside the production bundle.
For a review request, report the finding before editing anything.

**Done when** the intended edge or centre holds across states and the visitor can still operate the control.
Record the component, state, viewport, measured difference, screenshot and decision in [the review](../templates/review.md).

## Where the numbers come from

- A triangle’s centroid averages the three vertex positions. For x coordinates 0, 0 and w, that gives w/3. The shift is w/2 − w/3.
- A semicircle removes 2r² − πr²/2 from its enclosing rectangle. Divide by 2r to get the mean loss r(1 − π/4).
- Concentric circular arcs share a centre. Moving an edge inward by d reduces its radius by d. Moving outward increases it by d.

The first two examples draw on Ariakit’s [play icon](https://www.instagram.com/reel/DhOccjqCYGy/) and [pill button](https://www.instagram.com/reel/DgQdaYhCFeA/) demonstrations.
The other comparisons are independent examples. See [teaching notes](../optics/teaching.md) for scripts and contribution steps.

## Shape and weight

### [Play triangle](../optics/index.html#play)

A solid triangle carries more area near its flat edge. Its centre of area lies one third of the width from that edge.

Move a 30 px triangle 5 px towards its tip. Reverse the shift when the triangle points left.

Check the painted bounds first. A padded SVG, outline or rounded tip changes the calculation. Judge the result at actual size.

### [Pill button](../optics/index.html#pill)

A round icon can share the centre of a round end. The other curve takes space away from the label.

For a 48 px pill and 28 px icon, start with (48 − 28) / 2 = 10 px. Try adding 24 × (1 − π/4) ≈ 5 px to the other end.

Start from 16 px of label padding. The estimate averages the missing area over the full height. Test the final letter and the reversed order. Measure inside any border.

### [Circle and square](../optics/index.html#circle)

A circle fills about 79% of its square box. Equal widths can give different visual weight.

Try a 52 px disc next to a 48 px square. Equal area would need about 54 px. Compare both at the intended density.

Keep the slots equal. Stop if the disc crowds adjacent marks. An outline changes the comparison.

### [Chevron button](../optics/index.html#chevron)

The two strokes can sit off centre inside an apparently centred SVG.

Measure the visible left and right edges including the stroke. With round caps and joins, the path centreline spans x = 9 to 21 in a 24 unit box.

Move the path centre from 15 to 12. Mirror the entire corrected icon for the previous action. Keep the button still.

### [Icon strokes](../optics/index.html#stroke)

Two paths can use the same stroke value in different coordinate systems. Scaling the drawings also scales the strokes.

Compare strokes at rendered size. Match the effective widths before adjusting more complex icons by eye.

Inspect diagonals and curves at two sizes. Fixed strokes can look too light on large displays.

### [Partner logos](../optics/index.html#logo)

Fitting every mark to the same width can leave a wide mark with very little height.

Give each mark a shared slot. Compare the occupied area and adjust limits for wide and compact marks separately.

Respect each brand’s clear space. Test the longest mark on a phone and keep the original proportions.

## Edges and spacing

### [Nested corners](../optics/index.html#corners)

Two equal radii put the centres of the arcs in different places. The gap changes as the line turns.

Subtract the full inset from the outer radius. A 28 px corner with 10 px of inset gives 18 px.

Count borders and padding. Clamp at zero. Check each axis separately for elliptical corners.

### [Switch thumb](../optics/index.html#switch)

The thumb needs the same clearance beside the curve as it has above and below.

Use a 40 px thumb in a 52 px track. Inset it 6 px at either end. The travel is track width minus track height.

Try both states and both writing directions. Keep the accessible name and checked state on the switch.

### [Focus ring](../optics/index.html#ring)

An outer parallel curve needs a larger radius. Using the control radius for both curves changes the gap.

Add the gap and ring thickness to the button radius. Here 14 + 5 + 3 gives 22 px.

Prefer a native outline when it follows the shape. Check keyboard focus, clipping, contrast and forced colours. Keep a fallback outline.

### [Double borders](../optics/index.html#border)

Adjacent cells each draw an edge. The shared seam gets two strokes while the frame gets one.

Let the group own its frame. Draw one internal border on each following item.

Check the first and last items, selection and keyboard focus. For wrapped groups decide which rows own their edges.

### [Notification badge](../optics/index.html#badge)

A spacious touch target may extend well beyond the envelope. A badge on that target can appear detached.

Anchor the badge to a wrapper around the visible envelope. Let extra digits grow away from the centre.

Compare one digit with two. Check clipping, direction and the accessible count. Keep the full hit area.

### [Speech bubble](../optics/index.html#tail)

A tooltip can move sideways to avoid the viewport edge. Its pointer needs a separate anchor.

Subtract the bubble’s left edge from the trigger centre. Leave 26 px on each side for a 12 px corner and half the 28 px pointer base.

Move the trigger to the opposite edge. If the pointer cannot reach the trigger, reposition the bubble or omit the pointer.

## Type and rhythm

### [Icon and capitals](../optics/index.html#cap)

An inline icon sits on the baseline by default. A tall icon can extend above the capitals beside it.

Compare the icon centre with the midpoint between the baseline and cap height. An inline 1em icon needs its bottom at 0.5cap − 0.5em.

Try mixed case and scripts without capitals. Use the loaded font and check fallback text before keeping the shift.

### [Round letter overshoot](../optics/index.html#overshoot)

Curves touch the baseline at a small point. A flat edge meets it across a longer stretch.

For custom lettering, let round contours extend slightly past both guides. Here the O grows 2 units at each end.

Compare the H and O without guides. Fonts usually contain this adjustment already. Leave ordinary text alone.

### [Changing numbers](../optics/index.html#numbers)

Proportional digits occupy different widths. A centred group shifts as its value changes. The drawing simulates different digit widths.

Enable tabular digits and reserve room for the longest value. Align the numeric end of each row.

Swap 11 and 88. Check that the font supports tabular figures. Include separators, signs and longer local formats.

### [Hanging quotation marks](../optics/index.html#quote)

Opening punctuation can push the first word away from the edge shared by the following lines.

On a pull quote, let the opening mark sit in the margin. Compare the first letters of both lines.

Leave room in the margin. Check narrow screens and different quotation conventions. Avoid clipping punctuation.

### [Decimal alignment](../optics/index.html#decimal)

Right edges tell little about place value when fractional parts have different lengths.

Align the decimal separators. Keep the whole and fractional parts together in reading order.

Use the locale’s separator. Test negative values and large numbers. Fixed precision can make an extra layout unnecessary.

### [Multiline labels](../optics/index.html#wrap)

A control centred against an entire paragraph moves down each time the label wraps.

Align the box with the first line. Subtract its height from one line and divide the remaining space equally.

Add another line and increase text size. Keep the whole label clickable. Centre against the group only when it describes the whole group.

## Controls in motion

### [Progress at low values](../optics/index.html#progress)

A minimum fill as wide as the track height can exaggerate small values. At zero it may still show a dot.

Clip a proportional fill inside a rounded track. For 3% of 180 units, draw 5.4 units.

Try zero and a low value. Keep the exact value available as text and in a native progress element.

### [Loading button](../optics/index.html#loading)

Replacing a long label with a small spinner can shrink a content-sized button.

Stack both states in the same grid cell. Keep the label in layout when it becomes transparent.

Switch repeatedly. Check that the next action stays put. Preserve the name, announce the result and prevent duplicate requests.

### [Dropdown arrow](../optics/index.html#dropdown)

A fixed gap after the text ties the arrow to the word length. In a list the arrows form a ragged column.

Give the label the flexible space. Reserve the end slot for the indicator and set its inset once.

Try a long label and right-to-left text. Keep the native select behaviour or test keyboard operation separately.

### [Play and pause](../optics/index.html#toggle)

The area centre of a triangle differs from the midpoint of two equal bars. The same offset cannot serve both.

Keep a fixed slot. Adjust only the play artwork. Centre the pause bars as a pair.

Switch states with the guide on and off. Check the hit area and update the accessible action name.

### [Active underline](../optics/index.html#tabs)

An underline as wide as a padded tab can look like a divider. A narrower line can point to the word itself.

Compare a line under the label with a line across the target. Keep the full tab clickable in both versions.

Switch tabs. A full-width line may suit segmented controls better. Preserve selected semantics and a visible focus indicator.

### [Slider endpoints](../optics/index.html#slider)

The centre of a thumb can reach the end of a track while half the thumb extends beyond the container.

Inset the travel path by one radius on each side. A 180 px slot and 24 px thumb leave 156 px of travel.

Check both ends. Keep a native range input where possible. Avoid adding an inset twice if the browser already supplies one.
