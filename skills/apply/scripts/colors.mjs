// Can people tell your category colors apart? Measures every pair in OKLab, also as color blind people see them.
// node colors.mjs "#0b2a6f" "#e8590c" "#f5d547"
// It exits with an error when two are too close. A pass is no reason to rely on color alone.
const names = process.argv.slice(2);
if (names.length < 2 || !names.every((c) => /^#[0-9a-f]{6}$/i.test(c))) { console.error('Usage: node colors.mjs "#rrggbb" "#rrggbb" ...'); process.exit(2); }
// Machado, Oliveira and Fernandes, 2009, at full strength. They work on linear light.
const eyes = {
  usual: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  protan: [[.152286, 1.052583, -.204868], [.114503, .786281, .099216], [-.003882, -.048116, 1.051998]],
  deutan: [[.367322, .860646, -.227968], [.280085, .672501, .047413], [-.01182, .04294, .968881]],
  tritan: [[1.255528, -.076749, -.178779], [-.078411, .930809, .147602], [.004733, .691367, .3039]],
};
// Our own floor. The well known Okabe and Ito set of eight passes it. Thin lines and small dots need more.
const least = { usual: .15, protan: .07, deutan: .07, tritan: .07 };
const times = (m, v) => m.map((row) => row.reduce((n, k, i) => n + k * v[i], 0));
const linear = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
const lab = (rgb) => times([[.2104542553, .793617785, -.0040720468], [1.9779984951, -2.428592205, .4505937099], [.0259040371, .7827717662, -.808675766]],
  times([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]], rgb).map(Math.cbrt));
const seen = Object.fromEntries(Object.entries(eyes).map(([eye, m]) => [eye, names.map((c) => lab(times(m, linear(c)).map((v) => Math.min(1, Math.max(0, v)))))]));
let close = 0;
for (let a = 0; a < names.length; a++) for (let b = a + 1; b < names.length; b++) {
  const far = Object.entries(seen).map(([eye, list]) => [eye, Math.hypot(...list[a].map((v, i) => v - list[b][i]))]), bad = far.filter(([eye, d]) => d < least[eye]);
  if (bad.length) { close++; console.log(`too close  ${names[a]} ${names[b]}  ${bad.map(([eye, d]) => `${eye} ${d.toFixed(3)}, needs ${least[eye]}`).join("; ")}`); }
}
const pairs = names.length * (names.length - 1) / 2;
console.log(`${pairs - close} of ${pairs} pairs are far enough apart. Not checked: the background, size on the page, and whether each category also has a shape or a label.`);
process.exitCode = close ? 1 : 0;
