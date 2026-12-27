---
name: explain-flow
description: Explains how a system works, or where it breaks, as a small animated picture with one step at a time. Use when someone asks to see the architecture, asks why something is built this way, wants a decision or a fault explained, or says "show me what is blocking". Skip it when one sentence answers the question.
---
# Explain a flow

People find a fix faster when they can see the request move, and see where it stops. Make one picture of the system and walk through it.

## Get the facts first

Read the code, settings and logs. For each part, write down what it does and why it runs there. For each fault, write down the proof. If you only think something is the cause, the step must say so.

## Build it

Start from [template.html](template.html). It is one file with no packages. Change `NODES`, `LINES` and `STEPS`, and leave the rest.

If your agent can show a drawing in the chat, use the same parts and steps there. Otherwise save the page and open it.

Use this order, and leave out what you don't need:

1. **The whole picture.** All parts, with normal traffic moving.
2. **What each part is for.** One step for each path. Say why it is there.
3. **What works.** Show healthy paths too, so nobody fixes the wrong thing.
4. **Where it stops.** Show the real numbers. The dot turns into a cross at the exact part that blocks it.
5. **What is likely.** Keep it apart from what is proven.
6. **The fix.** Show the same traffic passing. Say if it is only proposed, or live.

## Rules

- The picture stays still and only the light moves. Parts that don't matter in a step fade.
- One idea in each step, in two or three short sentences.
- At most ten parts, with a name and up to five words each. Split a bigger system.
- Lines never cross a part or a word.
- Color is never the only sign. A blocked dot is a cross, and each step has a label in words.
- Keep **Back**, **Next**, **Play** and **Start over**. Next is how most people read it.
- With reduced motion, nothing moves and every step still makes sense.
- No keys, private addresses, client names or invented numbers.

## Done when

- Every part and number comes from something you checked.
- Someone new can say what is blocked, and why, after one pass.
- All buttons work by mouse and keyboard, in light and dark, and at 390 pixels wide.
- Your message gives the answer in one sentence too, for people who don't open the picture.

For a decision that matters later, save the page beside the decision record, with the date.
