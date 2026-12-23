// Is it easy to read? Checks pages against the writing rules in references/writing.md.
// node words.mjs <page address, .html, .md or folder> ... [--project <folder>] [--all]
// It reads paragraphs and lists, not tables, quotes or code. It only suggests, and it stays quiet when the project has its own style.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
const args = process.argv.slice(2), at = args.indexOf("--project"), project = at < 0 ? "." : args.splice(at, 2)[1] ?? "", all = args.includes("--all"), targets = args.filter((a) => !a.startsWith("--"));
if (!targets.length || !project) { console.error("Usage: node words.mjs <page address, .html, .md or folder> ... [--project <folder>] [--all]"); process.exit(2); }
const record = join(project, "docs/playbook.md"), style = existsSync(record) ? readFileSync(record, "utf8").match(/\*\*Writing style:\*\*[ \t]*(.*)/)?.[1].trim() ?? "" : "";
if (style && !/^simple english\.?$/i.test(style) && !all) { console.log(`This project has its own writing style: ${style}\nNothing to check. Add --all to see the simple English suggestions anyway.`); process.exit(0); }

if (!style) console.log("No writing style is recorded in docs/playbook.md. If this project has a voice of its own, write it there and ignore the rest.");

// Our own list. Long or stiff words that have a short, common twin.
const swaps = { utilize: "use", utilise: "use", leverage: "use", commence: "start", terminate: "end", facilitate: "help", endeavor: "try", endeavour: "try", ascertain: "find out", demonstrate: "show", purchase: "buy", obtain: "get", acquire: "get", assist: "help", assistance: "help", additional: "more", numerous: "many", subsequent: "next", subsequently: "later", prior: "earlier", approximately: "about", sufficient: "enough", insufficient: "not enough", regarding: "about", concerning: "about", pertaining: "about", modification: "change", notify: "tell", initiate: "start", implement: "build", functionality: "feature", methodology: "method", optimal: "best", whilst: "while", thus: "so", hence: "so", therefore: "so", however: "but", furthermore: "also", moreover: "also", nevertheless: "but", hereby: "", herein: "here", thereof: "", aforementioned: "this", seamless: "say what is easy", seamlessly: "say what is easy", robust: "say what it survives", delve: "look", empower: "help", elevate: "improve" };
const phrases = { "in order to": "to", "due to the fact that": "because", "in the event that": "if", "at this point in time": "now", "with regard to": "about", "a number of": "some", "is able to": "can", "are able to": "can", "prior to": "before", "in accordance with": "following", "for the purpose of": "to", "make use of": "use", "on a regular basis": "often", "has the ability to": "can" };
const verbs = "made|sent|given|taken|kept|held|shown|seen|built|written|found|done|known|left|lost|paid|put|read|sold|told|used|set|shared|stored";
const passive = new RegExp(`\\b(?:is|are|was|were|be|been|being)\\s+(?:not\\s+|never\\s+|also\\s+)?(?:\\w{3,}ed|${verbs})\\b(?:\\s+by\\b)?`, "i");

const plain = (html) => html.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&(?:#39|rsquo|apos);/g, "’").replace(/&quot;/g, '"').replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
function blocks(text, html) {
  if (html) {
    const main = text.match(/<main[\s\S]*?<\/main>/i)?.[0] ?? text.match(/<body[\s\S]*<\/body>/i)?.[0] ?? text;
    const clean = main.replace(/<!--[\s\S]*?-->/g, "").replace(/<code\b[\s\S]*?<\/code>/gi, "code").replace(/<(script|style|svg|pre|nav|button|form|template|dialog|noscript|blockquote)\b[\s\S]*?<\/\1>/gi, " ");
    return [...clean.matchAll(/<(p|li|dd|summary|h[1-3])\b[^>]*>([\s\S]*?)<\/\1>/gi)].map(([, tag, body]) => ({ step: tag.toLowerCase() === "li", title: /^h/i.test(tag), text: plain(body) }));
  }
  return text.replace(/^---[\s\S]*?\n---/, "").replace(/(```|~~~)[\s\S]*?\1/g, "").replace(/`[^`\n]+`/g, "code").replace(/^[ \t]*[|>].*$/gm, "").split(/\n\s*\n|\n(?=\s*(?:[-*]|\d+\.)\s)/).filter((b) => !/^\s*</.test(b))
    .map((b) => ({ step: /^\s*(?:[-*]|\d+\.)\s/.test(b), title: /^\s*#/.test(b), text: plain(b.replace(/^\s*(?:[-*#>]+|\d+\.)\s*/gm, "").replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*_`]/g, "")) }));
}
const words = (text) => text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)), short = (text) => text.length > 110 ? text.slice(0, 107) + "…" : text;
function check(name, list) {
  const found = [], sentences = [];
  for (const { text, step, title } of list) {
    if (!text) continue;
    const parts = text.split(/(?<=[.!?]["”’)]?)\s+(?=["“(]?[\p{Lu}\p{N}])/u);
    if (!title) {
      for (const one of parts) {
        const n = words(one).length, most = step ? 20 : 25;
        if (n > 2) sentences.push(n);
        if (n > most) found.push([n - most + 10, `${n} words. Try two sentences`, one]);
        if (one.includes(";")) found.push([4, "A semicolon. A full stop is easier", one]);
        const hit = one.match(passive);
        if (hit) found.push([/ by$/i.test(hit[0]) ? 5 : 2, `“${hit[0]}”. Can you say who does it?`, one]);
      }
      if (parts.length > 6) found.push([6, `${parts.length} sentences in one paragraph. Six is a good limit`, text]);
    }
    for (const [long, use] of Object.entries(phrases)) if (new RegExp(`\\b${long}\\b`, "i").test(text)) found.push([7, `“${long}”. Try “${use}”`, text]);
    for (const w of words(text)) { const key = w.toLowerCase().replace(/[^a-z]/g, ""); if (key in swaps) found.push([6, `“${key}”. ${swaps[key] ? `Try “${swaps[key]}”` : "Leave it out"}`, text]); }
  }
  const count = sentences.reduce((a, b) => a + b, 0);
  if (!sentences.length) return console.log(`\n${name}\n  No sentences found.`);
  console.log(`\n${name}\n  ${count} words, ${sentences.length} sentences, ${(count / sentences.length).toFixed(1)} words in a usual sentence, ${Math.max(...sentences)} in the longest. ${found.length ? found.length + (found.length === 1 ? " suggestion" : " suggestions") : "Nothing to suggest"}`);
  for (const [, why, where] of found.sort((a, b) => b[0] - a[0]).slice(0, all ? 999 : 6)) console.log(`  - ${why}\n      ${short(where)}`);
}
for (const target of targets) {
  if (/^https?:/.test(target)) { const answer = await fetch(target).catch(() => null); if (!answer?.ok) { console.error(`${target} ${answer ? "answered " + answer.status : "could not be reached"}`); process.exitCode = 1; continue; } check(target, blocks(await answer.text(), true)); continue; }
  if (!existsSync(target)) { console.error(`${target} was not found`); process.exitCode = 1; continue; }
  const files = statSync(target).isDirectory() ? readdirSync(target, { recursive: true }).map(String).filter((f) => /\.(html|md)$/.test(f) && !/node_modules/.test(f)).map((f) => join(target, f)) : [target];
  if (!files.length) console.log(`\n${target}\n  No pages found.`);
  for (const file of files) check(file, blocks(readFileSync(file, "utf8"), /\.html$/.test(file)));
}
console.log("\nThese are suggestions. Keep a sentence that is exact, legal or simply better as it is. A person decides.");
