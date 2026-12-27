// One entry supplies the offline viewer and the agent reference.
const lessons = [];
function add(id, title, question, why, tryIt, check, code, state) {
  lessons.push({ group, id, title, question, why, tryIt, check, code, state });
}
let group = "Shape and weight";
add("play", "Play triangle", "Why does a centred play icon lean left?",
  "A solid triangle carries more area near its flat edge. Its centre of area lies one third of the width from that edge.",
  "Move a 30 px triangle 5 px towards its tip. Reverse the shift when the triangle points left.",
  "Check the painted bounds first. A padded SVG, outline or rounded tip changes the calculation. Judge the result at actual size.",
  ".play > svg { translate: calc(100% / 6) 0; }", "Point left");
add("pill", "Pill button", "Can unequal padding look more even?",
  "A round icon can share the centre of a round end. The other curve takes space away from the label.",
  "For a 48 px pill and 28 px icon, start with (48 − 28) / 2 = 10 px. Try adding 24 × (1 − π/4) ≈ 5 px to the other end.",
  "Start from 16 px of label padding. The estimate averages the missing area over the full height. Test the final letter and the reversed order. Measure inside any border.",
  ".pill { display: inline-flex; align-items: center; gap: 10px; min-block-size: 48px; padding-inline: 10px 21px; border-radius: 24px; }\n.pill.icon-last { padding-inline: 21px 10px; }", "Icon last");
add("circle", "Circle and square", "Which tile looks smaller at equal width?",
  "A circle fills about 79% of its square box. Equal widths can give different visual weight.",
  "Try a 52 px disc next to a 48 px square. Equal area would need about 54 px. Compare both at the intended density.",
  "Keep the slots equal. Stop if the disc crowds adjacent marks. An outline changes the comparison.",
  ".slot { display: grid; place-items: center; inline-size: 60px; }\n.disc { inline-size: 52px; aspect-ratio: 1; }");
add("chevron", "Chevron button", "Why does the arrow seem to hug one side?",
  "The two strokes can sit off centre inside an apparently centred SVG.",
  "Measure the visible left and right edges including the stroke. With round caps and joins, the path centreline spans x = 9 to 21 in a 24 unit box.",
  "Move the path centre from 15 to 12. Mirror the entire corrected icon for the previous action. Keep the button still.",
  '<svg viewBox="0 0 24 24"><path transform="translate(-3 0)" d="M9 3L21 12L9 21" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg>', "Previous");
add("stroke", "Icon strokes", "Why does one toolbar icon shout?",
  "Two paths can use the same stroke value in different coordinate systems. Scaling the drawings also scales the strokes.",
  "Compare strokes at rendered size. Match the effective widths before adjusting more complex icons by eye.",
  "Inspect diagonals and curves at two sizes. Fixed strokes can look too light on large displays.",
  ".tool path { vector-effect: non-scaling-stroke; stroke-width: 2px; }");
add("logo", "Partner logos", "Why does a wide wordmark disappear in a logo row?",
  "Fitting every mark to the same width can leave a wide mark with very little height.",
  "Give each mark a shared slot. Compare the occupied area and adjust limits for wide and compact marks separately.",
  "Respect each brand’s clear space. Test the longest mark on a phone and keep the original proportions.",
  ".logo-slot { display: grid; place-items: center; inline-size: 108px; block-size: 64px; }\n.logo { width: auto; height: auto; max-width: 100%; max-height: 40px; }\n.logo.compact { max-width: 36px; }\n.logo.wide { max-height: 20px; }");
group = "Edges and spacing";
add("corners", "Nested corners", "Where does the band get thicker?",
  "Two equal radii put the centres of the arcs in different places. The gap changes as the line turns.",
  "Subtract the full inset from the outer radius. A 28 px corner with 10 px of inset gives 18 px.",
  "Count borders and padding. Clamp at zero. Check each axis separately for elliptical corners.",
  ".panel { --r: 28px; --inset: 10px; border-radius: var(--r); padding: var(--inset); }\n.panel > img { border-radius: max(0px, var(--r) - var(--inset)); }");
add("switch", "Switch thumb", "Does the thumb settle into both ends?",
  "The thumb needs the same clearance beside the curve as it has above and below.",
  "Use a 40 px thumb in a 52 px track. Inset it 6 px at either end. The travel is track width minus track height.",
  "Try both states and both writing directions. Keep the accessible name and checked state on the switch.",
  ".track { display: flex; box-sizing: border-box; width: 100px; height: 52px; padding: 6px; border-radius: 26px; }\n.thumb { width: 40px; height: 40px; border-radius: 50%; }\n[aria-checked=true] .track { justify-content: flex-end; }", "Switch on");
add("ring", "Focus ring", "Why does the focus ring pinch at the corners?",
  "An outer parallel curve needs a larger radius. Using the control radius for both curves changes the gap.",
  "Add the gap and ring thickness to the button radius. Here 14 + 5 + 3 gives 22 px.",
  "Prefer a native outline when it follows the shape. Check keyboard focus, clipping, contrast and forced colours. Keep a fallback outline.",
  ".action { position: relative; }\n.action:focus-visible::after { content: ''; position: absolute; pointer-events: none; inset: -8px; border: 3px solid currentColor; border-radius: 22px; }");
add("border", "Double borders", "Why is one divider twice as heavy?",
  "Adjacent cells each draw an edge. The shared seam gets two strokes while the frame gets one.",
  "Let the group own its frame. Draw one internal border on each following item.",
  "Check the first and last items, selection and keyboard focus. For wrapped groups decide which rows own their edges.",
  ".group { display: flex; border: 1px solid; }\n.group > * { border: 0; }\n.group > * + * { border-inline-start: 1px solid; }");
add("badge", "Notification badge", "What should a count attach to?",
  "A spacious touch target may extend well beyond the envelope. A badge on that target can appear detached.",
  "Anchor the badge to a wrapper around the visible envelope. Let extra digits grow away from the centre.",
  "Compare one digit with two. Check clipping, direction and the accessible count. Keep the full hit area.",
  ".mark { position: relative; display: inline-flex; }\n.count { position: absolute; inset-block-start: -9px; inset-inline-start: calc(100% - 16px); min-inline-size: 24px; inline-size: max-content; }", "Two digits");
add("tail", "Speech bubble", "Why does a centred tooltip point at empty space?",
  "A tooltip can move sideways to avoid the viewport edge. Its pointer needs a separate anchor.",
  "Subtract the bubble’s left edge from the trigger centre. Leave 26 px on each side for a 12 px corner and half the 28 px pointer base.",
  "Move the trigger to the opposite edge. If the pointer cannot reach the trigger, reposition the bubble or omit the pointer.",
  ".tip::after { left: clamp(26px, var(--anchor-x), calc(100% - 26px)); translate: -50% 0; }", "Other edge");
group = "Type and rhythm";
add("cap", "Icon and capitals", "Does the icon line up with the word?",
  "An inline icon sits on the baseline by default. A tall icon can extend above the capitals beside it.",
  "Compare the icon centre with the midpoint between the baseline and cap height. An inline 1em icon needs its bottom at 0.5cap − 0.5em.",
  "Try mixed case and scripts without capitals. Use the loaded font and check fallback text before keeping the shift.",
  ".label svg { height: 1em; width: 1em; vertical-align: calc(.5cap - .5em); }", "Mixed case");
add("overshoot", "Round letter overshoot", "Why can a circle look shorter than a flat letter?",
  "Curves touch the baseline at a small point. A flat edge meets it across a longer stretch.",
  "For custom lettering, let round contours extend slightly past both guides. Here the O grows 2 units at each end.",
  "Compare the H and O without guides. Fonts usually contain this adjustment already. Leave ordinary text alone.",
  "Custom artwork only. Extend the O from y=36…92 to y=34…94. Keep the H unchanged.");
add("numbers", "Changing numbers", "Can a timer change without moving its label?",
  "Proportional digits occupy different widths. A centred group shifts as its value changes. The drawing simulates different digit widths.",
  "Enable tabular digits and reserve room for the longest value. Align the numeric end of each row.",
  "Swap 11 and 88. Check that the font supports tabular figures. Include separators, signs and longer local formats.",
  ".time { font-variant-numeric: tabular-nums; display: inline-block; min-inline-size: 2ch; text-align: end; }", "Change value");
add("quote", "Hanging quotation marks", "Which edge does the reader follow?",
  "Opening punctuation can push the first word away from the edge shared by the following lines.",
  "On a pull quote, let the opening mark sit in the margin. Compare the first letters of both lines.",
  "Leave room in the margin. Check narrow screens and different quotation conventions. Avoid clipping punctuation.",
  "blockquote { hanging-punctuation: first; } /* Optional. Keep normal layout if unsupported. */");
add("decimal", "Decimal alignment", "Which column makes prices easier to compare?",
  "Right edges tell little about place value when fractional parts have different lengths.",
  "Align the decimal separators. Keep the whole and fractional parts together in reading order.",
  "Use the locale’s separator. Test negative values and large numbers. Fixed precision can make an extra layout unnecessary.",
  ".price { display: grid; grid-template-columns: 1fr 4ch; font-variant-numeric: tabular-nums; }\n.whole { text-align: end; }");
add("wrap", "Multiline labels", "Which line does the checkbox belong to?",
  "A control centred against an entire paragraph moves down each time the label wraps.",
  "Align the box with the first line. Subtract its height from one line and divide the remaining space equally.",
  "Add another line and increase text size. Keep the whole label clickable. Centre against the group only when it describes the whole group.",
  "label { display: flex; align-items: flex-start; }\nlabel input { inline-size: 1em; block-size: 1em; margin-block: calc((1lh - 1em) / 2) 0; font: inherit; }", "Add a line");
group = "Controls in motion";
add("progress", "Progress at low values", "How much work does a round cap imply?",
  "A minimum fill as wide as the track height can exaggerate small values. At zero it may still show a dot.",
  "Clip a proportional fill inside a rounded track. For 3% of 180 units, draw 5.4 units.",
  "Try zero and a low value. Keep the exact value available as text and in a native progress element.",
  ".track { overflow: hidden; border-radius: 1rem; }\n.fill { width: var(--progress); min-width: 0; }", "Show zero");
add("loading", "Loading button", "Why does the next button move when you save?",
  "Replacing a long label with a small spinner can shrink a content-sized button.",
  "Stack both states in the same grid cell. Keep the label in layout when it becomes transparent.",
  "Switch repeatedly. Check that the next action stays put. Preserve the name, announce the result and prevent duplicate requests.",
  ".save { display: inline-grid; place-items: center; }\n.save > * { grid-area: 1 / 1; }\n.save[aria-busy=true] .label { opacity: 0; }\n.save:not([aria-busy=true]) .spinner { display: none; }", "Saving");
add("dropdown", "Dropdown arrow", "Why does the arrow drift with the label?",
  "A fixed gap after the text ties the arrow to the word length. In a list the arrows form a ragged column.",
  "Give the label the flexible space. Reserve the end slot for the indicator and set its inset once.",
  "Try a long label and right-to-left text. Keep the native select behaviour or test keyboard operation separately.",
  ".trigger { display: grid; grid-template-columns: minmax(0, 1fr) 16px; align-items: center; gap: 8px; padding-inline: 16px; }", "Long label");
add("toggle", "Play and pause", "Does the centre jump when playback starts?",
  "The area centre of a triangle differs from the midpoint of two equal bars. The same offset cannot serve both.",
  "Keep a fixed slot. Adjust only the play artwork. Centre the pause bars as a pair.",
  "Switch states with the guide on and off. Check the hit area and update the accessible action name.",
  ".media { display: grid; place-items: center; }\n.media .triangle { translate: calc(100% / 6) 0; }\n.media .bars { translate: 0; }", "Pause");
add("tabs", "Active underline", "What does the underline select?",
  "An underline as wide as a padded tab can look like a divider. A narrower line can point to the word itself.",
  "Compare a line under the label with a line across the target. Keep the full tab clickable in both versions.",
  "Switch tabs. A full-width line may suit segmented controls better. Preserve selected semantics and a visible focus indicator.",
  "[role=tab][aria-selected=true] > span { text-decoration: underline 3px; text-underline-offset: .45em; }", "Second tab");
add("slider", "Slider endpoints", "Why does the handle get cut in half?",
  "The centre of a thumb can reach the end of a track while half the thumb extends beyond the container.",
  "Inset the travel path by one radius on each side. A 180 px slot and 24 px thumb leave 156 px of travel.",
  "Check both ends. Keep a native range input where possible. Avoid adding an inset twice if the browser already supplies one.",
  ".visual-track { margin-inline: calc(var(--thumb-size) / 2); } /* Decorative track only */", "Maximum");
if (typeof module !== "undefined") module.exports = lessons;
