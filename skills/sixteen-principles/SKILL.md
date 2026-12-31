---
name: sixteen-principles
description: Reviews an interface against 16 design principles, on phone and desktop, with evidence for each. Use for a design review, before and after a visual change, or when someone says "use the 16 principles". Skip changes a visitor cannot see.
---
# Interface review

Use the [public principle names](https://shiftnudge.com/skill). These tests are local interpretations. The site's own design guide and the user's permissions come first.

Identify the user, task and consequence of failure. List routes, roles and component states before sampling. Include empty, loading, error and success states when present. Use safe fixtures for writes. Keep personal data, credentials and private screenshots out of reports.

Test each affected flow before and after changes at 390 by 844 and 1440 by 900. Stress narrow layouts at 320 CSS pixels and text at 200%. Check both themes where available. Use a keyboard as well as a pointer. Label emulation clearly.

1. **Typography**. Inspect loaded fonts, line breaks, text size and line height. Enlarge text and check clipping in controls and tables.
2. **Grids**. Compare container edges and gutters. Check page overflow, sticky headers and local table scrolling.
3. **Color**. Measure foreground against the rendered surface in each state. Require a second cue for status.
4. **Communication**. Read actions in isolation. Verify errors explain recovery and success identifies what changed.
5. **Proportion**. Compare the space given to the task, navigation and decoration on both screens. Keep the next step reachable.
6. **Clarity**. Identify the main action and current state without hovering. Check unfamiliar icons and ambiguous labels.
7. **Precision**. Inspect baselines, icon alignment, borders, focus rings and truncation at different zoom levels.
8. **Order**. Compare reading, visual and tab order. Confirm headings and focus follow the task.
9. **Affordance**. Distinguish interactive elements from labels. Check pressed, disabled, selected, hover and focus feedback. Aim for 44px touch targets.
10. **Motion**. Enable reduced motion. Remove unnecessary movement and preserve feedback. Interrupt transitions and check final focus.
11. **Efficiency**. Count steps for the common task. Check repeated use, retained filters and duplicate submissions.
12. **Restraint**. Identify competing calls to action and repeated content. Preserve necessary guidance and warnings.
13. **Visuals**. Check imagery, icons, aspect ratios and accessible alternatives. Test missing media.
14. **Universal**. Try long names, unfamiliar formats, touch without hover, landscape and slow loading.
15. **Accessibility**. Check names, roles, state, keyboard escape and visible focus. Require contrast of 4.5:1 for normal text, 3:1 for large text and essential graphics. Check accessible names in the browser tree.
16. **Responsibility**. Check privacy, consent, reversibility and truthful status. Never perform a destructive action on production to test it.

To say why something fails, use the matching group in the [interface laws](../apply/references/laws.md), with its evidence label. Copy the label. Never call a craft rule science.

Record one row per principle with route, state, dimensions, observed evidence, result and retest. Use pass, fail, blocked or inapplicable with reasons. Missing evidence cannot pass. A successful build alone proves no visual result.

When changes are requested, fix reproducible issues at the shared source. For a review alone, report findings without editing or publishing. Run project checks and repeat the affected tasks. When release is authorized, verify the deployed revision or changed asset and repeat mobile and desktop tests on production. Report remaining gaps and rollback options.
