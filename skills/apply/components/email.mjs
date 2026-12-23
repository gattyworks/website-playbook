// Builds one email: HTML for mail apps, and plain text. No packages. Read ../references/emails.md first.
// The words, colors, picture and socials are yours. The order of the parts is the standard.
//
// renderEmail({
//   brand: { top, topText, panel, text, accent, onAccent, card, cardText, end, endText },   // colors as #rrggbb
//   picture: { src, still, title, line },      // src 1200 wide. still: a JPG for people who asked for less motion
//   url: "https://example.com",
//   blocks: ["A paragraph", { heading }, { say }, { steps: [] }, { button, url, github: true }],
//   ending: { name, role, signature, socials: [{ name, icon, url }], maker: { name, url, heart }, why, site, then },
//   githubMark: "https://.../githubmark.png",
// })
const FONT = "'Segoe UI',-apple-system,Helvetica,Arial,sans-serif";
export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const light = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
export const contrast = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);

// A link with its own color. Mail apps turn a bare address blue, whatever is behind it.
const link = (url, words, color, more = "") => `<a href="${esc(url)}" style="color:${color};${more}">${words}</a>`;
// Long addresses may break after a slash or a dot, never in the middle of a word.
const address = (url, color) => link(url, esc(url).replace(/(?<!\/)[/.](?=\w{4})/g, "$&<wbr>"), color, "text-decoration:none");

export function renderEmail({ brand, picture, url, blocks, ending, githubMark }) {
  for (const [ink, back] of [["topText", "top"], ["text", "panel"], ["onAccent", "accent"], ["cardText", "card"], ["endText", "end"]])
    if (!(contrast(brand[ink], brand[back]) >= 4.5)) throw Error(`${ink} on ${back} is ${contrast(brand[ink], brand[back]).toFixed(1)} to 1. Words need 4.5.`);
  if (blocks.filter((b) => b.button).length > 1) throw Error("One button. Two means one of them is wrong.");
  const card = `background:${brand.card};color:${brand.cardText};border-radius:26px`;
  const block = (b) => {
    if (typeof b === "string") return `<p style="margin:0 0 22px;font-size:19px;line-height:1.5">${esc(b)}</p>`;
    if (b.heading) return `<h2 style="margin:14px 0 18px;font:800 32px/1.08 ${FONT};letter-spacing:-.03em">${esc(b.heading)}</h2>`;
    if (b.say) return `<div style="margin:0 0 28px;padding:28px 30px;background:${brand.accent};color:${brand.onAccent};border-radius:34px 34px 34px 10px;font-weight:700;font-size:22px;line-height:1.4;overflow-wrap:anywhere">${b.say.split(/(https:\/\/[^\s]+?(?=[.,]?(?:\s|$)))/).map((part, i) => (i % 2 ? address(part, brand.onAccent) : esc(part))).join("")}</div>`;
    if (b.steps) return b.steps.map((s, i) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 10px;${card}"><tr><td width="46" valign="middle" style="padding:18px 0 18px 20px"><div style="width:46px;height:46px;border-radius:15px;background:${brand.accent};color:${brand.onAccent};font:800 22px/46px ${FONT};text-align:center">${i + 1}</div></td><td valign="middle" style="padding:18px 22px 18px 18px;font-weight:700;font-size:19px;line-height:1.3">${esc(s)}</td></tr></table>`).join("") + `<div style="height:20px;font-size:0;line-height:0">&nbsp;</div>`;
    const [back, ink] = b.github ? ["#0d1117", "#ffffff"] : [brand.accent, brand.onAccent];
    const mark = b.github && githubMark ? `<img src="${esc(githubMark)}" width="26" height="26" alt="" style="vertical-align:-6px;border:0">&nbsp;&nbsp;` : "";
    return `<p style="margin:0 0 30px"><a href="${esc(b.url)}" style="display:block;padding:21px 24px;border-radius:22px;background:${back};color:${ink};font-weight:800;font-size:20px;line-height:1.3;text-align:center;text-decoration:none">${mark}${esc(b.button)}</a></p>`;
  };
  const e = ending, ink = brand.endText;
  const end = [
    `<p style="margin:0">Best,</p>`,
    e.signature ? `<img src="${esc(e.signature)}" width="190" height="58" alt="" style="display:block;margin:8px 0 6px;border:0">` : "",
    `<p style="margin:0"><b>${esc(e.name)}</b><br>${esc(e.role)}</p>`,
    e.socials?.length ? `<p style="margin:34px 0 12px;font-weight:700">Stay in touch</p><table role="presentation" cellpadding="0" cellspacing="0"><tr>${e.socials.map((s) => `<td style="padding:0 12px 0 0"><a href="${esc(s.url)}"><img src="${esc(s.icon)}" width="46" height="46" alt="${esc(s.name)}" style="display:block;border:0;border-radius:14px;color:${ink};font:700 10px/46px Arial,sans-serif;text-align:center"></a></td>`).join("")}</tr></table>` : "",
    e.maker ? `<p style="margin:34px 0 0;font-weight:700;line-height:32px">Crafted with${e.maker.heart ? `<img src="${esc(e.maker.heart)}" width="32" height="32" alt=" love " style="vertical-align:-10px;border:0">` : " love "}by ${link(e.maker.url, esc(e.maker.name), ink)}</p>` : "",
    `<p style="margin:10px 0 0;font-size:15px;line-height:1.5">${esc(e.why)} ${link("https://" + e.site, esc(e.site), ink)}. ${esc(e.then)}</p>`,
  ].join("");
  const still = picture.still ? `<source media="(prefers-reduced-motion: reduce)" srcset="${esc(picture.still)}">` : "";
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(picture.title)}</title><style>@media (max-width:480px){.in{padding-left:20px!important;padding-right:20px!important}}</style></head><body style="margin:0;background:#ffffff"><div style="display:none;max-height:0;overflow:hidden">${esc(picture.line)}</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#ffffff"><tr><td align="center" style="padding:20px 10px 36px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;border:1px solid #dfe2e8;border-radius:36px;overflow:hidden">
<tr><td bgcolor="${brand.top}" style="font-size:0;line-height:0"><h1 style="margin:0"><a href="${esc(url)}"><picture>${still}<img src="${esc(picture.src)}" width="600" alt="${esc(picture.title + " " + picture.line)}" style="display:block;width:100%;height:auto;border:0;background:${brand.top};color:${brand.topText};font:800 32px/1.15 ${FONT}"></picture></a></h1></td></tr>
<tr><td class="in" bgcolor="${brand.panel}" style="padding:40px 36px 12px;color:${brand.text};font-family:${FONT}">${blocks.map(block).join("\n")}</td></tr>
<tr><td class="in" bgcolor="${brand.end}" style="padding:40px 36px;color:${ink};font:500 17px/1.5 ${FONT}">${end}</td></tr>
</table></td></tr></table></body></html>`;
  const plain = (b) => (typeof b === "string" ? b : b.heading ?? b.say ?? b.steps?.map((s, i) => `${i + 1}. ${s}`).join("\n") ?? `${b.button}: ${b.url}`);
  const text = [picture.title, picture.line, ...blocks.map(plain), `Best,\n${e.name}\n${e.role}`, e.socials?.map((s) => `${s.name}: ${s.url}`).join("\n"), e.maker && `Crafted with love by ${e.maker.name}: ${e.maker.url}`, `${e.why} ${e.site}. ${e.then}`].filter(Boolean).join("\n\n") + "\n";
  return { html, text };
}

// What would go wrong in a real mail app. Returns a list of faults, empty when it is ready to look at.
export function checkEmail({ html, text }) {
  const faults = [];
  if (html.length > 90_000) faults.push("Over 90 KB. Gmail cuts long emails short");
  if (/<script|<form|<svg|<input/i.test(html)) faults.push("Scripts, forms, inputs and SVG do not work in mail apps");
  for (const [tag] of html.matchAll(/<img[^>]*>/g)) if (!/\salt="/.test(tag)) faults.push("A picture has no words: " + tag.slice(0, 80));
  for (const [tag] of html.matchAll(/<a [^>]*>(?!<picture|<img)/g)) if (!/color:#/.test(tag)) faults.push("A link has no color of its own: " + tag.slice(0, 80));
  for (const [, src] of html.matchAll(/(?:src|srcset)="([^"]*)"/g)) if (!/^https:\/\/[^?]+$/.test(src)) faults.push("Pictures need a full https address with nothing after a question mark: " + src.slice(0, 80));
  const words = html.replace(/<style>.*?<\/style>|<a [^>]*>.*?<\/a>/gs, "").replace(/<[^>]*>/g, "");
  if (/https?:\/\/|\b[a-z0-9-]+\.(com|org|net|in|dev|io|app)\b/i.test(words)) faults.push("A bare address. Mail apps turn it blue");
  if (!text?.trim()) faults.push("No plain text version");
  return faults;
}
