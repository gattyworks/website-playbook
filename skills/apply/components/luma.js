// Two photos swap in one frame, and the new one comes through its light parts first. No library, WebGL only while it runs.
// <figure class="luma"><img src="before.webp" alt="..."><img src="after.webp" alt="..." hidden></figure>
// const swap = luma(figure); button.onclick = swap;   Pressing again halfway turns it around.
// Without WebGL, or with less motion asked for, it is a short fade.
const less = matchMedia("(prefers-reduced-motion: reduce)");
const vertex = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}";
const pixel = `precision mediump float;varying vec2 v;uniform sampler2D a,b;uniform vec2 sa,sb;uniform float t;
vec2 fit(vec2 s){return (vec2(v.x,1.-v.y)-.5)*s+.5;}
void main(){vec3 x=texture2D(a,fit(sa)).rgb,y=texture2D(b,fit(sb)).rgb;float dark=1.-dot(y,vec3(.299,.587,.114));gl_FragColor=vec4(mix(x,y,smoothstep(dark-.16,dark+.16,t*1.32-.16)),1.);}`;

function painter(frame, [one, two]) {
  const canvas = document.createElement("canvas"), gl = canvas.getContext("webgl", { alpha: false });
  if (!gl) return;
  const box = frame.getBoundingClientRect(), dense = Math.min(devicePixelRatio, 2);
  canvas.width = box.width * dense; canvas.height = box.height * dense; canvas.className = "luma-canvas"; canvas.setAttribute("aria-hidden", "true");
  const program = gl.createProgram();
  for (const [kind, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, pixel]]) { const shader = gl.createShader(kind); gl.shaderSource(shader, code); gl.compileShader(shader); gl.attachShader(program, shader); }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program); gl.viewport(0, 0, canvas.width, canvas.height);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(program, 0, "p"); gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
  const place = (name) => gl.getUniformLocation(program, name);
  [one, two].forEach((img, i) => {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    // The same crop as object-fit: cover.
    const shape = img.naturalWidth / img.naturalHeight / (box.width / box.height);
    gl.uniform1i(place("ab"[i]), i); gl.uniform2f(place("s" + "ab"[i]), shape > 1 ? 1 / shape : 1, shape > 1 ? 1 : shape);
  });
  const time = place("t");
  return { canvas, draw(t) { gl.uniform1f(time, t); gl.drawArrays(gl.TRIANGLES, 0, 3); }, end() { canvas.remove(); gl.getExtension("WEBGL_lose_context")?.loseContext(); } };
}

/** Returns a function that swaps the two pictures. It answers with true while the second one is showing. */
export function luma(frame, { time = 800 } = {}) {
  const pictures = [...frame.querySelectorAll("img")].slice(0, 2);
  let second = false, at = 0, last = 0, running, paint;
  const settle = () => { pictures.forEach((img, i) => { img.hidden = (i === 1) !== second; }); paint?.end(); paint = running = undefined; };
  const step = (now) => {
    at = Math.max(0, Math.min(1, at + (second ? 1 : -1) * Math.min(50, now - last) / time)); last = now;
    paint.draw(at < .5 ? 2 * at * at : 1 - 2 * (1 - at) ** 2);
    (second ? at < 1 : at > 0) ? running = requestAnimationFrame(step) : settle();
  };
  return function swap() {
    second = !second;
    if (running) return second;
    Promise.all(pictures.map((img) => { img.loading = "eager"; return img.decode(); })).then(() => {
      if (running) return;
      if (!less.matches) { try { paint = painter(frame, pictures); } catch { paint = undefined; } }
      if (!paint) { at = +second; settle(); pictures[+second].animate({ opacity: [0, 1] }, 180); return; }
      paint.draw(at); frame.append(paint.canvas); last = performance.now(); running = requestAnimationFrame(step);
    }, () => { at = +second; settle(); });
    return second;
  };
}
