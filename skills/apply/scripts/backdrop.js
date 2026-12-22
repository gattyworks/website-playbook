// A still, flowing, grainy glow for the back of a picture. Runs in the browser, with no library.
// drawBackdrop(canvas, { colors: ["#101014", "#ff6915"], seed, scale, bend, angle, grain, total, offset })
// colors  two to six, from the bottom of the picture to the top. Start and end calm, with the bright ones in the middle.
// total and offset (in pixels) let several pictures share one wide flow, so neighbors join without a seam.
window.drawBackdrop = (canvas, { colors, seed = 1, scale = 0.9, bend = 0.5, angle = 90, grain = 0.05, total = canvas.width, offset = 0 }) => {
  const gl = canvas.getContext("webgl", { preserveDrawingBuffer: true });
  if (!gl) throw Error("This browser cannot draw the backdrop");
  const list = colors.slice(0, 6);
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, "attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }"], [gl.FRAGMENT_SHADER, `
    precision highp float;
    uniform vec3 colors[6]; uniform int count; uniform vec2 size; uniform float seed, scale, bend, angle, grain, total, offset;
    float rnd(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    float soft(vec2 p) {
      vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
      return mix(mix(rnd(i), rnd(i + vec2(1, 0)), f.x), mix(rnd(i + vec2(0, 1)), rnd(i + vec2(1, 1)), f.x), f.y);
    }
    float cloud(vec2 p) { return soft(p) * .72 + soft(p * 1.9 + 7.3) * .28; }
    void main() {
      vec2 at = vec2(gl_FragCoord.x + offset, gl_FragCoord.y) / size.y;
      vec2 middle = vec2(total / size.y, 1.) * .5, dir = vec2(cos(angle), sin(angle));
      // Bend the page with one slow cloud, then bend it again with another. That makes folds instead of stripes.
      vec2 q = at * scale + seed * 11.7;
      vec2 fold = vec2(cloud(q), cloud(q + 41.2)) - .5;
      vec2 fold2 = vec2(cloud(q + fold * 1.5 + 13.1), cloud(q + fold * 1.5 + 71.9)) - .5;
      float reach = abs(dir.x) * middle.x + abs(dir.y) * middle.y;
      float along = dot(at - middle + (fold + fold2) * bend, dir) / (2. * reach) + .5;
      // Long, slow waves along the flow give it the look of cloth.
      float side = dot(at, vec2(-dir.y, dir.x));
      along += sin(side * 2.6 + seed + fold.y * 5.) * .07 + sin(side * 5.3 + fold.x * 6.) * .025;
      float step = clamp(along, 0., 1.) * float(count - 1);
      vec3 c = colors[0];
      for (int i = 1; i < 6; i++) if (i < count) c = mix(c, colors[i], smoothstep(0., 1., clamp(step - float(i - 1), 0., 1.)));
      c = pow(c, vec3(1. / 2.2)) + (rnd(gl_FragCoord.xy + vec2(offset, seed * 17.)) - .5) * grain * 2.;
      gl_FragColor = vec4(clamp(c, 0., 1.), 1.);
    }`]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, "p");
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const at = (name) => gl.getUniformLocation(program, name);
  // Mix light the way eyes see it, so orange into black never turns to mud.
  gl.uniform3fv(at("colors"), Array.from({ length: 6 }, (_, i) => list[Math.min(i, list.length - 1)]).flatMap((hex) => [1, 3, 5].map((n) => (parseInt(hex.slice(n, n + 2), 16) / 255) ** 2.2)));
  gl.uniform1i(at("count"), list.length);
  gl.uniform2f(at("size"), canvas.width, canvas.height);
  for (const [name, value] of Object.entries({ seed, scale, bend, angle: angle * Math.PI / 180, grain, total, offset })) gl.uniform1f(at(name), value);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
};

// One line that wanders across every slide of a carousel, with a loop here and there.
// Returns SVG path data in the coordinates of the whole strip.
window.drawThread = ({ width, height, slides, level = 0.8, swing = 0.05, loops = [1, 3], loop = 0.09, seed = 1 }) => {
  const long = width * slides, base = (x) => height * (level + swing * (Math.sin(x / width * 2.1 + seed) + .5 * Math.sin(x / width * 4.7 + seed * 2.3)));
  const points = [], r = height * loop;
  const stops = loops.map((slide) => (slide + .5) * width);
  for (let x = -60; x <= long + 60; x += 6) {
    points.push([x, base(x)]);
    if (stops.length && x >= stops[0]) {
      stops.shift();
      // Start in the direction the line is already going, and keep moving forward while turning, as a hand does.
      x += 6;
      const lean = Math.atan2(base(x + 1) - base(x - 1), 2);
      const drift = r * .95;
      for (let a = 0; a <= Math.PI * 2; a += .06) {
        const on = x + drift * a / (Math.PI * 2), cx = Math.sin(a) * r, cy = -(1 - Math.cos(a)) * r;
        points.push([on + cx * Math.cos(lean) - cy * Math.sin(lean), base(on) + cx * Math.sin(lean) + cy * Math.cos(lean)]);
      }
      x += drift;
    }
  }
  return "M" + points.map(([x, y]) => x.toFixed(1) + " " + y.toFixed(1)).join("L");
};
