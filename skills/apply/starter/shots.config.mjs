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
    tint: { background: "#eef0f3", color: "#16181d", accent: "#2457d6" },
  },
  shots: [
    // One idea a picture. `accent` is the number of the one colored line, counting from 0.
    { name: "og/index", look: "light", lines: ["Say what", "you do"], accent: 1, sub: "example.com",
      sizes: { preview: { text: [70, 90, 620, 130], sub: [70, 530], pictures: [["tiles", 950, 315, 330, 0]] } } },
    { name: "og/blog", look: "tint", lines: ["What we", "learned"], accent: 1, sub: "example.com/blog",
      sizes: { preview: { text: [70, 90, 620, 130], sub: [70, 530], pictures: [["tiles", 950, 315, 330, 0]] } } },
    // Keep story words between 270 and 1540 from the top, clear of the app's own buttons.
    { name: "shots/hello", look: "light", lines: ["One idea", "a picture"], accent: 1, sub: "example.com",
      sizes: {
        story: { text: [80, 300, 920, 200], sub: [80, 1480], pictures: [["tiles", 720, 1160, 460, 0]] },
        square: { text: [72, 120, 900, 150], sub: [72, 960], pictures: [["tiles", 830, 710, 340, 0]] },
        wide: { text: [110, 270, 900, 210], sub: [110, 940], pictures: [["tiles", 1450, 540, 560, 0]] },
      } },
  ],
};
