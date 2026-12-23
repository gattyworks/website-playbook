// node email.test.mjs. No network, no browser and no real email.
import assert from "node:assert/strict";
import { checkEmail, contrast, renderEmail } from "./email.mjs";

const files = "https://example.com/email/";
const sample = {
  brand: { top: "#1d3b2a", topText: "#ffffff", panel: "#f3efe4", text: "#1f2420", accent: "#1d3b2a", onAccent: "#ffffff", card: "#ffffff", cardText: "#1f2420", end: "#1f2420", endText: "#ffffff" },
  picture: { src: files + "hero.gif", still: files + "hero.jpg", title: "Your guide is here.", line: "One message. A plan first." },
  url: "https://example.com",
  blocks: [{ heading: "Paste this into your AI" }, { say: "Read https://guides.example.com/email/start.txt, then ask me about <my> site." }, { steps: ["It reads the guide.", "It shows you a plan."] }, { button: "See it on GitHub", url: "https://github.com/example/guide", github: true }],
  ending: { name: "Sam Lee", role: "Founder, Example", socials: [{ name: "GitHub", icon: files + "github.png", url: "https://github.com/example" }], maker: { name: "Example", url: "https://example.com", heart: files + "heart.png" }, why: "You got this because you asked for it at", site: "example.com", then: "Want your address deleted? Just reply." },
  githubMark: files + "githubmark.png",
};
const made = renderEmail(sample);
assert.deepEqual(checkEmail(made), []);
assert.ok(made.html.includes("&lt;my&gt;") && !made.html.includes("<my>"), "words are made safe");
assert.match(made.html, /<a href="https:\/\/guides\.example\.com\/email\/start\.txt" style="color:#ffffff/, "the address in the message has our own color");
assert.ok(made.html.indexOf("Best,") < made.html.indexOf("Stay in touch") && made.html.indexOf("Stay in touch") < made.html.indexOf("Crafted with"), "the ending keeps its order");
assert.match(made.text, /1\. It reads the guide\.\n2\. It shows you a plan\./);
assert.equal(contrast("#000000", "#ffffff"), 21);
assert.throws(() => renderEmail({ ...sample, brand: { ...sample.brand, endText: "#2f5a41" } }), /4\.5/, "faint words stop it");
assert.throws(() => renderEmail({ ...sample, blocks: [{ button: "A", url: "https://a.example" }, { button: "B", url: "https://b.example" }] }), /One button/);
for (const [bad, why] of [["<input type=radio>", /inputs/], ['<img src="https://a.example/x.png">', /no words/], ["Visit example.com", /bare address/], ['<a href="https://a.example">x</a>', /no color/], ['<img alt="" src="https://a.example/x.png?reader=1">', /question mark/], ["a".repeat(91_000), /90 KB/]])
  assert.ok(checkEmail({ html: bad, text: "x" }).some((fault) => why.test(fault)), String(why));
console.log("Emails are ready to look at");
