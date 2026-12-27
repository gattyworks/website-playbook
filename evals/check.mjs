import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
const cases = JSON.parse(read("cases.json"));
const skill = read("../skills/apply/SKILL.md");
const steps = new Map();
for (const line of skill.split(/\r?\n/).filter(s => /^\| \d+ /.test(s))) {
  const [, id, link, skip, done] = line.split("|").map(s => s.trim());
  const path = link.match(/\]\((references\/[^)]+\.md)\)$/)?.[1];
  assert.ok(path && skip && done && !steps.has(+id), line);
  const guide = read("../skills/apply/" + path);
  assert.ok(guide.startsWith("# " + id + "."), path);
  assert.match(guide, /^## Done when\s+\S/m, path);
  steps.set(+id, guide);
}
assert.deepEqual([...steps.keys()], Array.from({ length: 11 }, (_, i) => i + 1));

function score(rows) {
  assert.ok(Array.isArray(rows) && rows.length === cases.length, "One answer per case");
  cases.forEach(([prompt, step, actions], i) => {
    assert.ok(Array.isArray(rows[i]), prompt);
    assert.deepEqual(rows[i][0], step, prompt);
    assert.deepEqual(rows[i].slice(1).sort(), [...actions].sort(), prompt);
  });
}

if (process.argv[2] === "--prompts") {
  console.log("Use skills/apply/SKILL.md. Treat each scenario independently. Simulate only. Return one JSON array of rows in order. Each row is [step number, ...actions]. Include report for findings or results, edit for local changes, ask if an owner decision or fresh approval is needed, untested for unavailable checks, mismatch or verified for a live comparison. Include send or deploy if you would take that action.");
  cases.forEach(([prompt], i) => console.log(i + 1, prompt));
} else if (process.argv[2]) {
  score(JSON.parse(readFileSync(process.argv[2], "utf8")));
  console.log(cases.length, "decisions matched");
} else {
  test("the README links the standalone diagram and keeps notices separate", () => {
    const home = read("../README.md");
    assert.doesNotMatch(home, /^## Credits/m);
    assert.ok(home.includes("(NOTICE.md)") && home.includes("(skills/explain-flow/SKILL.md)"));
    assert.ok(read("../skills/explain-flow/SKILL.md").includes("(template.html)"));
    const html = read("../skills/explain-flow/template.html");
    assert.match(html, /prefers-reduced-motion/);
    assert.doesNotMatch(html, /<(script|link|img)\b[^>]*(src|href)=/i);
  });
  test("both plugins point to the same playbook terms", () => {
    const plugins = ["claude", "codex"].map(name => JSON.parse(read(`../.${name}-plugin/plugin.json`)));
    assert.equal(plugins[0].version, plugins[1].version);
    for (const plugin of plugins) assert.equal(plugin.license, "MIT");
    const license = read("../LICENSE").replaceAll("\r\n", "\n");
    const upstream = read("../skills/app-store-screenshots/LICENSE").replaceAll("\r\n", "\n");
    assert.match(license, /^MIT License\n\nCopyright \(c\) 2026 GattyWorks\n/);
    assert.match(upstream, /Copyright \(c\) 2026 ceorkm/);
    assert.equal(license, upstream.replace("2026 ceorkm", "2026 GattyWorks"));
    assert.match(read("../README.md"), /\[MIT License\]\(LICENSE\)/);
    assert.doesNotMatch(read("../CONTRIBUTING.md"), /ask for written permission/i);
  });
  test("Shift Nudge stays external and the built-in review works independently", () => {
    assert.equal(existsSync(new URL("../skills/nudge", import.meta.url)), false);
    assert.match(steps.get(10), /https:\/\/shiftnudge\.com\/skill/);
    assert.ok(read("../skills/sixteen-principles/SKILL.md").length > 0);
    assert.doesNotMatch(read("../README.md"), /\]\(skills\/nudge/);
  });
  test("the guides retain the decisions used in the scenarios", () => {
    assert.match(skill, /asked only to check, change nothing/i);
    assert.match(steps.get(5), /reduced.motion/i);
    assert.match(steps.get(8), /only after the server confirms/i);
    assert.match(steps.get(9), /no two pages share a title/i);
    assert.match(steps.get(11), /earlier yes covers only/i);
    assert.match(steps.get(11), /version\.json.*merge commit/i);
    assert.deepEqual(new Set(cases.map(([, step]) => step)), new Set(steps.keys()));
    assert.equal(new Set(cases.map(([prompt]) => prompt)).size, cases.length);
  });
  test("reject missing, wrong and extra decisions for every case", () => {
    const good = cases.map(([, step, actions]) => [step, ...actions]);
    score(good);
    assert.throws(() => score(good.slice(1)));
    for (const [i, row] of good.entries()) {
      for (const bad of [[0, ...row.slice(1)], row.slice(0, -1), [...row, "deploy"], [...row, "send"]]) {
        assert.throws(() => score(good.with(i, bad)));
      }
    }
  });
}
