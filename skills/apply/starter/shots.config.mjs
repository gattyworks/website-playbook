// Pictures for stories, posts, slides and link previews. Made by the playbook's shots.mjs.
// Words come first: agree the lines before you place anything.
// A box is [left, top, width, largest letter size]. A picture is [name, centre x, centre y, width, turn].
export default {
  out: "public/assets",
  // Photograph the real thing. Never redraw it. Each one is a page address and a part of that page.
  capture: { mark: ["/design", ".guide-show img"], tiles: ["/blog", ".blog-head .tiles"] },
  // Add fonts with @font-face here. The files load from the site itself.
  css: "body { font-family: system-ui, sans-serif } h1 { font-weight: 750; letter-spacing: -.045em; line-height: 1 } .sub { font-size: 38px }",
  looks: {
    light: { background: "#ffffff", color: "#16181d", accent: "#2457d6" },
    // A glow is a still, flowing, grainy light drawn by the playbook. Change seed until the folds suit the words.
    // Colors run from the bottom to the top: calm, deep, brand, light, deep, calm. Words go on the calm parts.
    glow: { background: "#10131a", color: "#ffffff", accent: "#b9c9f3", glow: { colors: ["#10131a", "#2457d6", "#8fb0ff", "#2457d6", "#141d38", "#10131a"], seed: 8, bend: 0.3 } },
    tint: { background: "#eef0f3", color: "#16181d", accent: "#2457d6" },
  },
  // One wide strip cut into slides. The line, the glow and any picture placed across a join run on into the next slide.
  // Picture places here are measured from the left of the whole strip: slide 2 starts at 1080.
  carousels: [
    { name: "shots/tour", look: "glow", size: "square",
      // level is how far down the line sits. loops are the slides, from 0, where it turns a circle.
      thread: { color: "#ffffff", weight: 14, level: 0.8, loops: [1, 3], seed: 1 },
      pictures: [["tiles", 1080, 560, 300, -8], ["tiles", 3240, 560, 300, 9]],
      slides: [
        { lines: ["Follow", "the line"], accent: 1, text: [72, 110, 560, 170] },
        { lines: ["One idea"], text: [240, 110, 760, 170] },
        { lines: ["Keep", "going"], accent: 1, text: [72, 110, 720, 210] },
        { lines: ["Nearly"], text: [240, 110, 760, 200] },
        { lines: ["Say hello"], text: [72, 110, 900, 190], sub: "example.com", subAt: [72, 340] },
      ] },
  ],
  shots: [
    // One idea a picture. `accent` is the number of the one colored line, counting from 0.
    { name: "og/index", look: "light", lines: ["Say what", "you do"], accent: 1, sub: "example.com",
      sizes: { preview: { text: [70, 90, 620, 130], sub: [70, 530], pictures: [["tiles", 950, 315, 330, 0]] } } },
    { name: "og/blog", look: "tint", lines: ["What we", "learned"], accent: 1, sub: "example.com/blog",
      sizes: { preview: { text: [70, 90, 620, 130], sub: [70, 530], pictures: [["tiles", 950, 315, 330, 0]] } } },
    // Keep story words between 270 and 1540 from the top, clear of the app's own buttons.
    { name: "shots/glow", look: "glow", lines: ["Let it", "shine"], sub: "example.com",
      sizes: { square: { text: [72, 110, 700, 190], sub: [72, 960], pictures: [["tiles", 830, 690, 340, 0]] } } },
    { name: "shots/hello", look: "light", lines: ["One idea", "a picture"], accent: 1, sub: "example.com",
      sizes: {
        story: { text: [80, 300, 920, 200], sub: [80, 1480], pictures: [["tiles", 720, 1160, 460, 0]] },
        square: { text: [72, 120, 900, 150], sub: [72, 960], pictures: [["tiles", 830, 710, 340, 0]] },
        wide: { text: [110, 270, 900, 210], sub: [110, 940], pictures: [["tiles", 1450, 540, 560, 0]] },
      } },
  ],
};
