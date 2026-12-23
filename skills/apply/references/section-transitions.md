# Between sections and cards

Imagine a camera story. The last photo shows a landscape. The next section explains how the photographer cropped it. Keep the horizon in place as the frame narrows. The reader can see exactly what the crop removed.

If the next section lists prices, let the photo end. People need to compare numbers there.

## Review the boundary first

Before adding motion, name the two views and what the reader should follow between them. Check both sides on a phone.

- If either section already animates as you scroll, leave the boundary alone. A pinned scene, a moving card stack or a scrubbed video already directs the eye.
- If the layout alone makes the connection clear, keep it. Try matching the image edges or carrying a background colour across the gap.
- Otherwise choose one change below. Keep the main action still. Use the site's existing scroll behaviour and timing.

## Seven ideas from [@kopp's reel](https://www.instagram.com/reel/DhTjvyRBzd3/)

These are our adaptations. The last column gives the first design review for this playbook.

| Pattern | What the reader sees | Where it fits |
| --- | --- | --- |
| Seamless blend | The sky at the foot of a photo fades into the next section's background. The heading sits on solid colour. | Try first for two chapters of one story. A fixed gradient can do the whole job as the page scrolls. |
| Shared elements | A selected photo keeps its focal point as its frame opens into the next view. Back takes it home. | Try first when both views show the same item. Reuse [the gliding picture](05-motion.md#the-gliding-picture) for page changes. |
| Animated edges | A row of circles rises along the dividing line and settles into a scalloped edge. | Use a shape already in the artwork. Keep it in the margin. Try a static diagonal if the circles compete with the heading. |
| Expanding panel | A strip of the next background widens from the content column to both edges. The text stays at reading width. | Try for a change of subject. Expand a decorative layer behind the text so line breaks stay fixed. |
| Fullscreen takeover | A small landscape fills the viewport. Its bottom edge leads into the next chapter. | Reserve for a photograph worth inspecting. Drop the zoom if a portrait screen cuts out the subject. |
| Push-back | The outgoing picture shrinks slightly as the next section scrolls up normally. | Reserve for a change of depth, such as leaving a close-up. Skip the reel's dimming if any copy remains over the picture. |
| Typography zoom | One letter grows until its interior fills the next background. | Skip for live headings. Readers lose the word. A static crop of a decorative brand mark can give the same shape. |

## From one card to the next

A shared image implies the same item. When the item changes, choose a different cue.

| Relationship | What stays still | What changes |
| --- | --- | --- |
| Two versions of one photo | Frame, horizon and controls | Match the crops. Dissolve the image from original to edit. For precise comparisons, switch instantly. |
| Ordered steps | Step label position and buttons | On Next, bring the new illustration a short distance from the next side of the sequence. Reverse on Previous. Follow the layout's reading direction. |
| Different products in one collection | Card frame and selection controls | Move a single underline to the selected thumbnail. Replace the product details immediately. |
| Independent cards in a grid | The whole grid | Keep normal scrolling. A travelling image would suggest a link that does not exist. |

For a swipe, let the card follow the finger. Skip a second entrance after release. Keep focus on the control the reader used. Update the accessible selection and visible count together.

## Review before adoption

Claude or the next reviewer should compare the proposed change with the plain version on the target site. Record **keep, adapt or skip**, the boundary, the visual cue and the reason. Leave untested ideas pending.

Example review for a proposed gallery: **Adapt**. Between steps 2 and 3, keep the frame fixed and move only the illustration. Moving the whole card would move the Next button under the reader's thumb.

1. Stop halfway, reverse, then fling past. Jump directly to the next heading. All text must remain readable.
2. Press Next twice, then Previous. From card 1, finish on card 2 with the correct label and focus.
3. Check a narrow screen and keyboard navigation. With reduced motion, show the final layout immediately and keep the selection clear.
4. Run the existing [speed and smoothness checks](speed.md). Remove the effect if it adds weight or fails the checks.

**Done when** the reviewer can explain what the reader follows and show the result with motion off. A plain boundary is a valid outcome.

Further reading: [Chrome's directional navigation examples](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/directional-navigation-transitions) show how direction communicates order.
