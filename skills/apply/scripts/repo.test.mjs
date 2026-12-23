// node repo.test.mjs. Builds small repositories in a scratch folder and checks what repo.mjs says about them.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const folder = mkdtempSync(join(tmpdir(), "repo-check-"));
const git = (...rest) => execFileSync("git", ["-C", folder, "-c", "user.name=Test", "-c", "user.email=test@example.com", "-c", "commit.gpgsign=false", ...rest], { stdio: "ignore" });
const put = (files) => { for (const [path, body] of Object.entries(files)) { mkdirSync(dirname(join(folder, path)), { recursive: true }); writeFileSync(join(folder, path), body); } git("add", "-A"); git("commit", "-qm", "step"); };
const check = (...flags) => { const r = spawnSync(process.execPath, [join(import.meta.dirname, "repo.mjs"), folder, ...flags], { encoding: "utf8" }); assert.equal(r.stderr, ""); return r; };
try {
  git("init", "-q");
  // Built from two parts, so this file does not look like it holds a key.
  const key = "AKIA" + "ABCDEFGHIJKLMNOP";
  put({ "AGENTS.md": "Run `npm run nothing`.\n", "CLAUDE.md": "See `@AGENTS.md`.\n", ".env": "A=1\n", ".env.example": "A=\n", "src/a.js": `// one\nconst k = "${key}";\n`,
    "package.json": JSON.stringify({ scripts: { start: "x" }, dependencies: { a: "1" } }), ".github/workflows/t.yml": "on: pull_request_target\njobs:\n  a:\n    steps:\n      - uses: actions/checkout@v4\n      - uses: someone/thing@v1\n" });
  const bad = check("--strict");
  assert.equal(bad.status, 1);
  for (const words of ["no README", "CLAUDE.md hides AGENTS.md", "run nothing", "often holds keys is in git\n        .env\n", "src/a.js:2", "no lock file", "are no tests", "someone/thing@v1", "pull_request_target", "does not limit", "no .gitignore"]) assert.ok(bad.stdout.includes(words), "should say: " + words);
  assert.ok(!bad.stdout.includes(key), "a key is never printed");
  assert.ok(!bad.stdout.includes("actions/checkout"), "GitHub's own actions may use a tag");

  git("rm", "-q", "--cached", ".env");
  put({ "README.md": "# Small site\n\nAll rights reserved by the test bakery.\n\n```sh\nnpm start\n```\n" + "It sells bread. ".repeat(30), "AGENTS.md": "Run `npm run test`.\n", "CLAUDE.md": "@AGENTS.md\n", "DESIGN.md": "Why.\n", "docs/playbook.md": "Done.\n", ".gitignore": ".env\n",
    "src/a.js": "const k = process.env.A;\n", "root.pem": "-----BEGIN CERTIFICATE-----\n", "package.json": JSON.stringify({ scripts: { test: "x" }, dependencies: { a: "1" } }), "package-lock.json": "{}", ".github/pull_request_template.md": "What changed\n",
    ".github/workflows/t.yml": "on: pull_request\npermissions:\n  contents: read\njobs:\n  a:\n    steps:\n      - uses: someone/thing@" + "a".repeat(40) + "\n" });
  git("rm", "-q", "--cached", "--ignore-unmatch", ".env"); 
  const good = check("--strict");
  assert.equal(good.status, 0);
  assert.match(good.stdout, /Nothing found\./);
  const share = check("--public", "--strict");
  assert.equal(share.status, 1, "old keys stop a public repository");
  assert.ok(share.stdout.includes("history has a file that often holds keys\n        .env"));
  assert.match(share.stdout, /looks like a key\n {8}src\/a\.js in [0-9a-f]+/);
  assert.ok(!share.stdout.includes(key));
  assert.match(share.stdout, /\[low\] No LICENSE, and the README says all rights reserved/);
  put({ "README.md": "TODO: name" });
  assert.match(check().stdout, /README\.md still has blanks/);
} finally { rmSync(folder, { recursive: true, force: true, maxRetries: 5 }); }
console.log("repo.mjs: all checks passed");
