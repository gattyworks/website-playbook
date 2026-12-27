const fs = require('node:fs');
const path = require('node:path');
const lessons = require('./lessons.js');
const file = path.join(__dirname, '../references/optical-alignment.md');
let text = `# Optical alignment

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
`;
let group;
for (const row of lessons) {
  if(row.group!==group) {
    group=row.group;
    text+='\n## '+group+'\n';
  }
  text+='\n### ['+row.title+'](../optics/index.html#'+row.id+')\n\n'+row.why+'\n\n'+row.tryIt+'\n\n'+row.check+'\n';
}
if(process.argv.includes('--write')) fs.writeFileSync(file,text);
module.exports={file,text};
