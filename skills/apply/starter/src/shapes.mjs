// The side shapes and the article art come from this one list.
// Replace these with forms that belong to the business: its product, its tools, a cut of its mark.
// Each shape is drawn on a 100 unit square. `moved` is the small thing it does when touched.
export const shapes = {
  disc: { path: "M50 0a50 50 0 1 0 0 100a50 50 0 1 0 0-100Z", moved: "scale(.72)" },
  quarter: { path: "M0 0A100 100 0 0 1 100 100H0Z", moved: "rotate(90deg)" },
  steps: { path: "M0 100V67H33V33H67V0H100V100Z", moved: "rotate(180deg)" },
  ring: { path: "M50 0a50 50 0 1 0 0 100a50 50 0 1 0 0-100ZM50 28a22 22 0 1 1 0 44a22 22 0 1 1 0-44Z", moved: "scale(.8)" },
  bar: { path: "M32 0H68V100H32Z", moved: "rotate(90deg)" },
  half: { path: "M0 50A50 50 0 0 1 100 50Z", moved: "translateY(50%)" },
};
const paints = ["var(--mark)", "var(--ink)", "color-mix(in srgb, var(--mark) 32%, white)"];
const names = Object.keys(shapes);

export const tiles = () => names.map((name, i) =>
  `<span style="--moved:${shapes[name].moved};color:${paints[i % 3]}"><svg viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${shapes[name].path}"/></svg></span>`).join("");

// Mirrored art, 1200 by 480. The slug picks the arrangement, so a rebuild never changes it.
export function art(slug, color) {
  let seed = [...slug].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) >>> 0, 7);
  const pick = (size) => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let mix = Math.imul(seed ^ (seed >>> 15), seed | 1);
    mix ^= mix + Math.imul(mix ^ (mix >>> 7), mix | 61);
    return ((mix ^ (mix >>> 14)) >>> 0) % size;
  };
  const fill = [color.mark, color.ink, color.paper];
  const draw = (x, y, size, name, paint, flip) =>
    `<path fill="${paint}" fill-rule="evenodd" transform="translate(${flip ? x + size : x} ${y}) scale(${(flip ? -size : size) / 100} ${size / 100})" d="${shapes[name].path}"/>`;
  let out = "";
  for (let column = 0; column < 3; column++)
    for (let row = 0; row < 3; row++) {
      const name = names[pick(names.length)], paint = fill[pick(3)];
      const x = 90 + column * 130, y = 60 + row * 125;
      out += draw(x, y, 100, name, paint) + draw(1100 - x, y, 100, name, paint, true);
    }
  out += draw(490, 130, 220, names[pick(names.length)], color.mark);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 480" width="1200" height="480"><rect width="1200" height="480" fill="${color.mist}"/>${out}</svg>`;
}
