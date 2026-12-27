import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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
  test("both plugins point to the same playbook terms", () => {
    const plugins = ["claude", "codex"].map(name => JSON.parse(read(`../.${name}-plugin/plugin.json`)));
    assert.equal(plugins[0].version, plugins[1].version);
    for (const plugin of plugins) assert.equal(plugin.license, "LicenseRef-GattyWorks-Website-Playbook-1.0");
    assert.match(read("../LICENSE"), /personal, business and paid client websites/);
    assert.match(read("../LICENSE"), /prior written permission from GattyWorks/);
    assert.match(read("../README.md"), /Please don’t resell the playbook/);
    assert.doesNotMatch(read("../README.md"), /Commons Clause|remix our steps|## Credits|by_permission/i);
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
