// Draws pool balls with the game's own ball pictures wrapped round real spheres (WebGL 2).
// Every ball is lit by the same long lamp over the table.

const VERT = `#version 300 es
in vec2 at; out vec2 p; uniform vec2 size, mid; uniform float rad;
void main() { p = at * (1. + 1.5 / rad); vec2 q = (mid + p * rad) / size * 2. - 1.; gl_Position = vec4(q.x, -q.y, 0, 1); p.y = -p.y; }`;
const FRAG = `#version 300 es
precision highp float;
in vec2 p; out vec4 o;
uniform sampler2D atlas; uniform vec2 cell; uniform float shift, lod, rad, dim; uniform mat3 rot; uniform vec3 cloth;
void main() {
  float d = length(p), edge = 1. - smoothstep(1. - 1.2 / rad, 1. + .4 / rad, d);
  if (edge <= 0.) discard;
  vec3 n = vec3(p, sqrt(max(0., 1. - min(1., d * d)))), m = transpose(rot) * n;
  vec2 uv = vec2(fract(atan(m.x, m.z) / 6.2831853 + .5 + shift), .5 - asin(clamp(m.y, -1., 1.)) / 3.14159265);
  float in1 = .5 * exp2(ceil(lod)) ; uv = clamp(uv, vec2(in1 / 512., in1 / 256.), 1. - vec2(in1 / 512., in1 / 256.));
  vec3 c = pow(textureLod(atlas, (cell + uv) / 4., lod).rgb, vec3(2.2));
  float up = max(0., dot(n, normalize(vec3(-.28, .42, .86))));
  vec3 col = c * (.05 + .95 * pow(up, 1.25)) * vec3(1.05, .97, .86);
  float rim = pow(1. - n.z, 2.4);
  col += c * pow(cloth, vec3(2.2)) * rim * 1.6 + pow(cloth, vec3(2.2)) * rim * .22;
  vec3 r = vec3(2. * n.z * n.xy, 2. * n.z * n.z - 1.);
  vec2 l = r.xy / max(.05, r.z + .35) - vec2(-.36, .56);
  float lamp = smoothstep(.40, .33, abs(l.x)) * smoothstep(.135, .085, abs(l.y)) * step(0., r.z + .1);
  col += vec3(1., .9, .72) * lamp * .85 + vec3(1., .85, .65) * pow(max(0., dot(r, normalize(vec3(-.36, .56, .9)))), 26.) * .16;
  col += vec3(.5, .32, .2) * pow(1. - n.z, 5.) * .35;
  col = pow(col * dim, vec3(1. / 2.2));
  o = vec4(col, 1) * edge;
}`;

export function ballPainter(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog); gl.useProgram(prog);
  const at = gl.getAttribLocation(prog, 'at'), u = Object.fromEntries(['size', 'mid', 'rad', 'atlas', 'cell', 'shift', 'lod', 'rot', 'cloth', 'dim'].map(n => [n, gl.getUniformLocation(prog, n)]));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const sheets = new Map(); let ratio = 1;

  return {
    async load(src) {
      if (sheets.has(src)) return;
      const i = new Image(); i.src = src; await i.decode();
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      sheets.set(src, t);
    },
    fit() { ratio = Math.min(devicePixelRatio || 1, 2); canvas.width = Math.round(canvas.clientWidth * ratio); canvas.height = Math.round(canvas.clientHeight * ratio); gl.viewport(0, 0, canvas.width, canvas.height); },
    clear() { if (Math.round(canvas.clientWidth * ratio) !== canvas.width || Math.round(canvas.clientHeight * ratio) !== canvas.height) this.fit(); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); },
    // x, y and r in CSS pixels. cell: which ball of the sheet. shift: turns the picture so its number faces front.
    draw({ sheet, cell, x, y, r, rot, shift = 0, cloth = [.1, .1, .1], dim = 1 }) {
      if (!sheets.has(sheet)) return;
      gl.bindTexture(gl.TEXTURE_2D, sheets.get(sheet));
      gl.uniform2f(u.size, canvas.width, canvas.height); gl.uniform2f(u.mid, x * ratio, y * ratio); gl.uniform1f(u.rad, r * ratio);
      gl.uniform2f(u.cell, cell % 4, Math.floor(cell / 4)); gl.uniform1f(u.shift, shift); gl.uniform1f(u.dim, dim);
      gl.uniform1f(u.lod, Math.min(3, Math.max(0, Math.log2(512 / (6.283 * r * ratio)) - .35)));
      gl.uniformMatrix3fv(u.rot, false, rot); gl.uniform3f(u.cloth, ...cloth);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  };
}
