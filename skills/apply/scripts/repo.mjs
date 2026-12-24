// Checks that a repository is ready for the next person or AI agent, and safe to share.
// node repo.mjs [folder] [--public] [--strict]
// --public also checks what matters before strangers can read it, with all of git history.
// It only reads. It never prints a key it finds, only the file and line.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, join } from "node:path";

const args = process.argv.slice(2), open = args.includes("--public"), strict = args.includes("--strict");
const root = args.find((a) => !a.startsWith("--")) ?? ".";
const git = (...rest) => execFileSync("git", ["-C", root, ...rest], { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"], timeout: 120000 });
let files;
try { files = git("ls-files", "-z").split("\0").filter(Boolean); } catch { console.error(`${root} is not a git repository.`); process.exit(2); }
const top = git("rev-parse", "--show-cdup").trim();
if (top) { console.error("Give the top folder of the repository."); process.exit(2); }

const findings = [], add = (level, what, why = "") => findings.push({ level, what, why });
const read = (path) => { try { return readFileSync(join(root, path), "utf8"); } catch { return ""; } };
// GitHub finds these in .github, then the top folder, then docs.
const find = (name) => [".github/", "", "docs/"].map((place) => files.find((f) => f.toLowerCase() === (place + name).toLowerCase())).find(Boolean);
const shared = "Fine if your public .github repository shares one";
const run = (work, fallback = "") => { try { return work(); } catch { return fallback; } };

// 1. People.
const readme = files.find((f) => /^readme(\.\w+)?$/i.test(f)), readmeText = readme ? read(readme) : "";
if (!readme) add("high", "There is no README", "Nobody can tell what this is or how to run it");
else {
  if (readmeText.length < 300) add("medium", "The README says very little", `${readmeText.length} characters`);
  if (!/```|^ {4}\S/m.test(readmeText)) add("low", "The README shows no command to run it");
}
const license = files.find((f) => /^(licen[cs]e|copying|unlicense)(\.\w+)?$/i.test(f));
if (!license) open ? add("high", "There is no LICENSE", "People may look but have no permission to use it. Add one, or write 'All rights reserved' in the README if you mean that")
  : /rights reserved|licen[cs]e|proprietary/i.test(readmeText) || add("low", "Nothing says who owns this", "One line in the README is enough");
if (open && !license && /all rights reserved/i.test(readmeText)) Object.assign(findings.at(-1), { level: "low", what: "No LICENSE, and the README says all rights reserved", why: "Fine if you mean it" });
if (open) for (const [name, why] of [["SECURITY.md", "Finders have no private way to tell you"], ["CONTRIBUTING.md", "People don't know what help you want"]]) if (!find(name)) add("medium", `There is no ${name}`, `${why}. ${shared}`);
if (![".github/", "", "docs/"].some((place) => files.some((f) => f.toLowerCase().startsWith(place + "pull_request_template")))) add("low", "There is no pull request template", shared);

// 2. AI agents.
const agents = files.filter((f) => /(^|\/)AGENTS\.md$/.test(f)), claude = files.filter((f) => /^(\.claude\/)?CLAUDE\.md$/.test(f));
const scripts = new Set(), packages = files.filter((f) => /(^|\/)package\.json$/.test(f) && !f.includes("node_modules/"));
for (const path of packages) for (const name of Object.keys(run(() => JSON.parse(read(path)).scripts, {}) ?? {})) scripts.add(name);
if (!agents.length && !claude.length) add("medium", "There is no AGENTS.md", "Each agent has to guess the commands and the rules");
if (!agents.includes("AGENTS.md") && claude.length) add("low", "Only Claude has instructions here", "Move them to AGENTS.md, and leave the line @AGENTS.md in CLAUDE.md");
// An import inside code marks does not count.
const plain = (path) => read(path).replace(/```[\s\S]*?```|`[^`\n]*`/g, "");
if (agents.includes("AGENTS.md") && claude.length && !claude.some((f) => /(^|\s)@(\.\.?\/)*AGENTS\.md\b/.test(plain(f)))) claude.some((f) => read(f).trim() === read("AGENTS.md").trim())
  ? add("low", "CLAUDE.md is a copy of AGENTS.md", "One will change and the other won't. Replace it with the line @AGENTS.md")
  : add("medium", "CLAUDE.md hides AGENTS.md", "When both exist, Claude Code reads only CLAUDE.md. Start it with the line @AGENTS.md");
for (const path of [...agents, ...claude]) {
  const body = read(path), lines = body.split("\n").length;
  if (lines > 200) add("medium", `${path} is long`, `${lines} lines. Aim for under 200, and keep only what an agent would get wrong`);
  if (packages.length) for (const [, name] of body.matchAll(/\b(?:npm|pnpm|yarn|bun) run ([\w:.-]+)/g)) if (!scripts.has(name.replace(/[.:]+$/, ""))) add("medium", `${path} names a command that does not exist`, `run ${name}`);
}
for (const path of files.filter((f) => /^(\.github\/)?[^/]+\.md$/.test(f))) { const left = (read(path).match(/\bTODO:/g) ?? []).length; if (left) add("medium", `${path} still has blanks to fill`, `${left} TODO`); }
if (!files.some((f) => /(^|\/)(DESIGN|BRAND)\.md$/i.test(f))) add("low", "There is no DESIGN.md", "See step 2");
if (!files.some((f) => /(^|\/)docs\/playbook\.md$/i.test(f))) add("low", "There is no docs/playbook.md", "The next session can't see where the playbook stands");

// 3. Working on it.
if (packages.length) {
  const tests = files.some((f) => /(^|\/)(test_[^/]+\.py|[^/]+(_test\.(py|go|rb)|[._-](test|spec)\.[mc]?[jt]sx?)|tests?\/[^/]+\.(py|rs|php|java|[mc]?[jt]s))$/.test(f));
  if (!tests && !["test", "check"].some((s) => [...scripts].some((name) => name === s || name.startsWith(s + ":")))) add("medium", "There are no tests", "Nothing says when a change breaks something");
  for (const path of packages) if (Object.keys(run(() => { const p = JSON.parse(read(path)); return { ...p.dependencies, ...p.devDependencies }; }, {})).length) {
    let folder = dirname(path), locks = [];
    for (;; folder = dirname(folder)) { locks = files.filter((f) => dirname(f) === folder && /^(package-lock\.json|npm-shrinkwrap\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?|deno\.lock)$/.test(basename(f))); if (locks.length || folder === ".") break; }
    if (!locks.length) add("medium", "Packages have no lock file", path);
    if (locks.length > 1) add("medium", "Two package managers are in use", locks.join(", "));
  }
}
const flows = files.filter((f) => /^\.github\/workflows\/.+\.ya?ml$/.test(f));
if (!flows.length && !files.some((f) => /^(\.gitlab-ci\.yml|\.circleci\/|azure-pipelines\.yml|bitbucket-pipelines\.yml)/.test(f))) add("medium", "No checks run on a pull request", "Add a workflow that builds and tests");
for (const path of flows) {
  const body = read(path).replace(/^\s*#.*$/gm, "");
  if (!/^\s*permissions:/m.test(body)) add("medium", "A workflow does not limit what it may do", `${path}. Add permissions: contents: read`);
  if (/\bpull_request_target\b/.test(body)) add("medium", "A workflow uses pull_request_target", `${path}. It must never run code from the pull request`);
  for (const [, name, version] of body.matchAll(/uses:\s*["']?([\w.-]+\/[^@\s"']+)@([^\s"'#]+)/g)) if (!/^(actions|github)\//.test(name) && !/^[0-9a-f]{40}$/.test(version)) add("medium", "An action made by others is not pinned to a commit", `${path}: ${name}@${version}`);
}

// 4. What should not be here.
if (!files.some((f) => basename(f) === ".gitignore")) add("medium", "There is no .gitignore", "Keys and builds can slip in");
if (files.some((f) => /(^|\/)node_modules\//.test(f))) add("medium", "Installed packages are in git");
const secretFile = /(^|\/)(\.env(\.(?!example$|sample$|template$|defaults$)[\w.-]+)?|\.dev\.vars|id_(rsa|ed25519|ecdsa)|credentials\.json|service-account[\w-]*\.json|[^/]+\.(p12|pfx|keystore))$/i; // A .pem may be a public certificate. The words inside decide.
const keys = "-----BEGIN [A-Z ]*PRIVATE KEY-----|AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{60}|sk-ant-[A-Za-z0-9_-]{24}|sk-proj-[A-Za-z0-9_-]{24}|sk_live_[A-Za-z0-9]{20}|xox[abprs]-[A-Za-z0-9-]{20}|AIza[A-Za-z0-9_-]{35}";
const held = files.filter((f) => secretFile.test(f));
for (const path of held) add("high", "A file that often holds keys is in git", path);
// git grep leaves with 1 when it finds nothing.
const found = run(() => git("grep", "-IlE", "-z", "-e", keys), "").split("\0").filter(Boolean);
for (const path of found) {
  const line = read(path).split("\n").findIndex((l) => new RegExp(keys).test(l)) + 1;
  add("high", "This looks like a real key", `${path}:${line}. If it is, replace it where it was made`);
}
const heavy = files.filter((f) => { try { return statSync(join(root, f)).size > 5e6; } catch { return false; } });
if (heavy.length) add("low", "Large files are in git", heavy.slice(0, 3).join(", ") + (heavy.length > 3 ? ` and ${heavy.length - 3} more` : ""));
let past = "Git history was not read. Use --public before you share it.";
if (open) {
  if (existsSync(join(root, git("rev-parse", "--git-path", "shallow").trim()))) add("high", "Only part of git history is here", "Run git fetch --unshallow, then check again");
  try {
    const old = new Set(git("log", "--all", "--diff-filter=A", "--name-only", "--format=", "-z").split("\0").map((f) => f.trim()).filter((f) => secretFile.test(f) && !held.includes(f)));
    for (const path of old) add("high", "Git history has a file that often holds keys", path);
    const lines = git("log", "--all", "--no-textconv", "--name-only", "--format=>%h", "-G" + keys).split("\n").filter(Boolean);
    const seen = new Map(); let commit = "";
    for (const line of lines) if (line[0] === ">") commit = line.slice(1); else if (!found.includes(line)) seen.set(line, commit);
    for (const [path, at] of seen) add("high", "Git history has something that looks like a key", `${path} in ${at}`);
    past = "Git history was read for common kinds of keys only. Run a full scanner such as gitleaks too.";
  } catch { add("high", "Git history could not be read in time", "Run a scanner such as gitleaks before you share this"); past = "Git history was not fully read."; }
}

const order = { high: 0, medium: 1, low: 2 }, unique = [...new Map(findings.map((f) => [f.what + f.why, f])).values()].sort((a, b) => order[a.level] - order[b.level]);
console.log(`\nRepository check, as a ${open ? "public" : "private"} repository. ${files.length} files.\n`);
console.log(unique.length ? unique.map((f) => `[${f.level}] ${f.what}${f.why ? "\n        " + f.why : ""}`).join("\n") : "Nothing found.");
console.log(`\nNOT CHECKED  Whether the words are true, client names and personal details, settings on GitHub, old issues and logs, and the rights to fonts and pictures. ${past}`);
if (strict && unique.some((f) => f.level === "high")) process.exitCode = 1;
