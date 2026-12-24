// How loud each transition is, and whether a page spends too much. Used by the picker and by scripts/joins.mjs.
export const loudness = { plain: 0, blend: 1, curve: 1, slant: 1, tilt: 1, widen: 2, push: 2, grow: 3, travel: 3, journey: 3, dot: 4, takeover: 4, window: 4 };
export const family = { blend: "soft", curve: "edge", slant: "edge", tilt: "edge", widen: "grows", grow: "grows", dot: "grows", takeover: "grows", window: "grows", push: "depth", travel: "same object", journey: "same object" };
const together = [["grows", "edge"], ["soft", "same object"], ["depth", "same object"]], most = { 1: 3, 2: 2, 3: 1, 4: 1 };

/** Give it the lines of a page from top to bottom, such as ["plain", "widen", "plain", "dot"]. Returns warnings in plain words. */
export function budget(lines) {
  const said = [], loud = lines.map((kind) => loudness[kind] ?? 0), used = [...new Set(lines.map((kind) => family[kind]).filter(Boolean))];
  const plain = loud.filter((n) => !n).length;
  if (plain * 2 < lines.length) said.push(`Only ${plain} of ${lines.length} lines are plain. At least half should be.`);
  for (const [level, limit] of Object.entries(most)) { const names = lines.filter((_, i) => loud[i] === +level); if (names.length > limit) said.push(`${names.length} transitions of loudness ${level} (${names.join(", ")}). The most is ${limit}.`); }
  if (loud.filter((n) => n > 2).length > 1) said.push("More than one loud moment on the page. Keep the most important one.");
  loud.forEach((n, i) => { if (n > 2 && loud[i + 1] > 1) said.push(`Lines ${i + 1} and ${i + 2} (${lines[i]}, ${lines[i + 1]}) are both loud, side by side.`); if (n > 1 && loud[i + 1] > 2) said.push(`Lines ${i + 1} and ${i + 2} (${lines[i]}, ${lines[i + 1]}) are both loud, side by side.`); });
  if (used.length > 2) said.push(`${used.length} families on one page: ${used.join(", ")}. Use one, with one helper.`);
  else if (used.length === 2 && !together.some((pair) => used.every((name) => pair.includes(name)))) said.push(`${used.join(" and ")} do not go together.`);
  return [...new Set(said)];
}

/** Reads the lines of the open page. It sees the ones made with joins.js, not transitions somebody wrote another way. */
export function linesOf(root = document) {
  const all = [...root.querySelectorAll("main > :is(section, article, div, header), main > * > section")].filter((el) => !el.matches(".join-blend, .join-line") && el.offsetHeight > 80);
  const parts = all.filter((el) => !all.some((other) => other !== el && el.contains(other)));
  return parts.slice(1).map((el) => el.dataset.join ?? (el.previousElementSibling?.matches(".join-blend") ? "blend" : "plain"));
}
